/* CK.series (mehrere Runden hintereinander, auch für features/modes.js) und den Tageslauf (Seite „Heute“). Kennung in Rangliste und Spielstand bleibt eruption.
   Eigene Daten: CK.S.data.daily = {n, best, days: {tag: {p:[punkte], s:[werte], g:[ids], open, done, total}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, { dayNo, dayStr, weekday, dateText } = P;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Balken mit Text, für die Leiste über dem Spiel
  CK.modusSkala = (v, text) => `<span class="f-stand"><span class="bar"><i style="width:${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%"></i></span><small>${text}</small></span>`;

  /* Bausteine aller Modi, danach immer CK.beleben(el):
     CK.spielVor(g, {titel, extra, klasse})  Ansage des nächsten Spiels in seinen Farben: laufende Vorschau, darunter dunkle Platte mit Name, Anleitung und extra (HTML)
     CK.modusWert(zahl, dazu)                riesige Zahl, passt sich ihrer Länge an
     CK.balken([[name, wert, anteil 0..1, klasse]])  schräge Balken, die Länge ist der Anteil (name und wert sind HTML) */
  CK.spielVor = (g, { titel = '', extra = '', klasse = '' } = {}) => `<section class="f-next ${klasse}" data-szene="${CK.szenenName(g.id)}"><div class="f-nb">${CK.vorschau(g.id)}</div><div class="f-nt">${titel ? `<p class="f-ruf"><span>${titel}</span></p>` : ''}<h3>${esc(g.name)}</h3><p>${esc(g.how)}</p>${extra}</div></section>`;
  CK.modusWert = (zahl, dazu = '') => `<p class="f-wert" style="--l:${Math.max(2, String(zahl).length)}"><b>${zahl}</b><span>${dazu}</span></p>`;
  CK.balken = (l, cls = '') => `<ol class="f-balken ${cls}">${l.map(([n, w, q, k = '']) => `<li class="${k}" style="--w:${(Math.max(0, Math.min(1, q || 0)) * 100).toFixed(1)}%"><i></i><span>${n}</span><b>${w}</b></li>`).join('')}</ol>`;

  /* ---------- Kurze Spiele für Mix-Läufe ---------- */
  const OLD = ['cps', 'leertaste', 'doppelklick', 'aim', 'reaktion', 'schulte', 'farbfalle', 'alphabet'];
  CK.quickGames = zone => CK.games.filter(g => g.par && (g.quick || OLD.includes(g.id)) && (!zone || g.group === zone)).sort((a, b) => a.id < b.id ? -1 : 1);
  CK.fixedOpts = g => { const o = {}; for (const d of g.opts || []) o[d.id] = d.id === 'stufe' && d.values.some(v => v[0] === 'mittel') ? 'mittel' : d.def; return o; };
  // Ziel als echter Spielwert: ratio .5 = halber Richtwert. Gerundet auf das, was das Spiel auch anzeigen kann.
  CK.goalOf = (g, variant, ratio) => {
    const p = CK.parOf(g, variant), low = g.better === 'low', x = low ? p / ratio : p * ratio, step = Number.isInteger(p) && (!low || p >= 60) ? 1 : .1;
    const v = Math.max(step, +((low ? Math.floor(x / step + 1e-6) : Math.ceil(x / step - 1e-6)) * step).toFixed(1));
    return { v, text: CK.fmt(g, v), hit: s => low ? s <= v : s >= v };
  };

  /* ---------- Mehrere Runden hintereinander ----------
     o = {step(i) → {id, opts, seed}, bar(i) → Element, start(i), result(i, r) → {el, last}, quit(i, playing)}.
     result zeigt sein Element auf der Bühne; der Knopf mit [data-next] geht weiter, bei last endet die Reihe.
     quit kommt genau einmal, wenn der Spieler die Reihe vorher verlässt. */
  CK.series = o => {
    let at = -1, playing = false, over = false; if (CK.runActive) CK.runActive.stop();
    const me = { stop() { if (over) return; over = true; if (CK.runActive === me) CK.runActive = null; P.flush(); } };
    const go = i => {
      const s = o.step(i); if (!s || !CK.byId[s.id]) { me.stop(); return false; } at = i; playing = false;
      return CK.play(s.id, {
        opts: s.opts, seed: s.seed, noRestart: true, ersetzen: i > 0, bar: o.bar && o.bar(i),
        onStart() { if (over || at !== i || playing) return; playing = true; if (o.start) o.start(i); },
        onFinish(r) {
          if (over || at !== i) return true; playing = false; const { el, last } = o.result(i, r); if (last) me.stop();
          r.stage.replaceChildren(CK.beleben(el)); const sec = r.stage.closest('.play'); if (sec) { sec.classList.add('f-pause'); const alt = sec.querySelector('.f-bar'), neu = alt && o.bar(i); if (neu) alt.replaceWith(neu); } // Leiste zeigt sofort den neuen Stand
          if (r.stage.getBoundingClientRect().top < 0) r.stage.scrollIntoView();
          const bs = [...el.querySelectorAll('button')], next = el.querySelector('[data-next]'); bs.forEach(b => b.disabled = true);
          if (next) next.addEventListener('click', () => { if (at === i && !over) go(i + 1); }, { once: true });
          setTimeout(() => { if (!el.isConnected) return; bs.forEach(b => b.disabled = false); const f = el.querySelector('.btn.go'); if (f && !document.querySelector('.modal')) f.focus({ preventScroll: true }); }, 900); // Weiterhämmern löst nichts aus
          return true;
        },
        onQuit() { if (over || at !== i) return; const was = playing; me.stop(); if (o.quit) o.quit(i, was); }
      });
    };
    CK.runActive = me; if (go(0) === false) return null; return me;
  };
  CK.on('start', ({ play }) => { if (play && play.onStart) play.onStart(); });

  /* ---------- Spiele des Tages ---------- */
  const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Drei von vier Gebieten, jedes Gebiet geht seine Spiele reihum durch: Wiederholungen liegen so weit wie möglich auseinander.
  const gamesOf = day => {
    const n = dayNo(day), zones = Object.keys(CK.zones).filter(z => CK.quickGames(z).length), skip = zones.length > 3 ? n % zones.length : -1, out = [];
    zones.forEach((z, i) => { if (i === skip) return; const l = CK.quickGames(z), round = Math.floor(n / l.length), order = mix(l, CK.seeded(`${z}-${round}`)); out.push(order[n % l.length]); });
    for (const g of CK.quickGames()) if (out.length < 3 && !out.includes(g)) out.push(g);
    return mix(out, CK.seeded('mix-' + day)).slice(0, 3);
  };
  const data = () => { const d = P.store('daily'); if (!isObj(d.days)) d.days = {}; for (const k of ['n', 'best']) if (!(d[k] > 0)) d[k] = 0; return d; };
  const entry = (day, make) => { const d = data().days; let e = d[day]; if (!isObj(e) || !Array.isArray(e.p) || !Array.isArray(e.s) || !Array.isArray(e.g)) { if (!make) return null; e = d[day] = { p: [], s: [], g: gamesOf(day).map(g => g.id), open: -1, done: 0, total: 0 }; } return e; };
  const pts = r => r.valid ? Math.round(1000 * Math.min(1.5, r.ratio)) : 0;
  const flames = p => { const n = Math.min(5, Math.round(p / 260)); return '▮'.repeat(n) + '▯'.repeat(5 - n); };

  // Trägt Spiel i genau einmal ein. Der Lauf gehört zum Tag, an dem er begann, auch wenn es zwischendurch Mitternacht wird.
  const book = (day, i, p, score) => {
    const e = entry(day, true); if (e.done || e.p.length !== i) return e; e.p.push(p); e.s.push(Number.isFinite(score) ? score : null); e.open = -1;
    if (e.p.length === 3) {
      const d = data(); e.done = 1; e.total = e.p.reduce((a, b) => a + b, 0); d.n++; d.best = Math.max(d.best, e.total);
      const xp = 40 + Math.round(e.total / 50); CK.addXp(xp); CK.toast(T(`Tageslauf beendet: ${num(e.total)} Punkte (+${xp} ${HEAT})`, `Daily Run finished: ${num(e.total)} points (+${xp} ${HEAT})`));
      P.bump('daily'); CK.checkAch();
      try { if (CK.board && CK.board.daily && e.total) CK.board.daily.submit({ gameId: 'eruption', variant: 'std', score: e.total, date: day }); } catch (x) { console.error(x); }
    }
    CK.save(); CK.header(); return e;
  };
  // Eine begonnene, aber nie beendete Runde (Seite neu geladen) zählt 0 Punkte.
  const settleOpen = day => { const e = entry(day); if (e && !e.done && e.open === e.p.length) book(day, e.open, 0, null); };
  // Die Gesamtwertung braucht für Rangliste und Plausibilität ein „Spiel“. Es steht nicht in CK.games, taucht also nirgends auf.
  CK.byId.eruption = { id: 'eruption', name: T('Tageslauf', 'Daily Run'), group: 'click', how: '', icon: '', opts: [], better: 'high', par: 3000, limit: [0, 4500], format: v => `${num(v)} ${T('Punkte', 'points')}`, mount() { setTimeout(() => CK.go('daily'), 0); } };

  // Der letzte beendete Lauf vor diesem Tag: an ihm misst sich der heutige
  const vorher = day => {
    const n = dayNo(day), l = data().days, k = Object.keys(l).filter(d => { const e = l[d]; return dayNo(d) < n && isObj(e) && e.done && Array.isArray(e.p) && e.p.length === 3 && e.p.every(Number.isFinite); }).sort().pop();
    return k ? { p: l[k].p, total: summe(l[k].p), wann: dayNo(k) === n - 1 ? T('gestern', 'yesterday') : T('am ', 'on ') + dateText(dayNo(k), { day: 'numeric', month: 'long' }) } : null;
  };
  const summe = p => p.reduce((a, b) => a + b, 0);
  // „Nach zwei Spielen 140 Punkte mehr als gestern.“ Leer ohne früheren Lauf.
  const vergleich = (day, p) => {
    const v = p.length ? vorher(day) : null; if (!v) return ''; const k = p.length, d = summe(p) - summe(v.p.slice(0, k)), x = num(Math.abs(d)), eins = Math.abs(d) === 1;
    const de = d ? `${x} ${eins ? 'Punkt' : 'Punkte'} ${d > 0 ? 'mehr' : 'weniger'} als ${v.wann}` : `genauso viele Punkte wie ${v.wann}`, en = d ? `${x} ${eins ? 'point' : 'points'} ${d > 0 ? 'more' : 'fewer'} than ${v.wann}` : `the same number of points as ${v.wann}`;
    const satz = T(k < 3 ? `Nach ${k === 1 ? 'einem Spiel' : 'zwei Spielen'} ${de}.` : de + '.', k < 3 ? `After ${k === 1 ? 'one game' : 'two games'}, ${en}.` : en + '.'); return satz[0].toUpperCase() + satz.slice(1);
  };
  let frisch = false; // gerade beendet: die Seite Heute zählt das Ergebnis einmal hoch
  const steps = (list, p, at) => `<ol class="f-dots">${list.map((g, i) => `<li class="${i < p.length ? 'done' : i === at ? 'now' : ''}"${i === at && i >= p.length ? ' aria-current="step"' : ''} style="--w:${i < p.length ? Math.min(100, p[i] / 15).toFixed(1) : 0}%"><b>${esc(g.name)}</b><small>${i < p.length ? num(p[i]) : i === at ? T('Jetzt', 'Now') : ''}</small></li>`).join('')}</ol>`;
  const start = training => {
    const day = CK.day(); if (!training) settleOpen(day);
    const e = training ? { p: [], s: [], g: gamesOf(day).map(g => g.id) } : entry(day, true); if (e.done) return CK.go('daily');
    const list = e.g.map(id => CK.byId[id]).filter(Boolean); if (list.length < 3) { delete data().days[day]; CK.save(); return CK.go('daily'); }
    const from = e.p.length, salt = Math.floor(Math.random() * 1e9);
    CK.series({
      step: i => { const g = list[from + i]; return g && { id: g.id, opts: CK.fixedOpts(g), seed: training ? `${salt}-${i}` : `eruption-${day}-${from + i}` }; },
      bar: i => h(`<div class="f-bar"><strong>${training ? T('Übungslauf', 'Practice run') : T('Tageslauf', 'Daily Run')}</strong>${steps(list, (training ? e : entry(day, true)).p, from + i)}${training ? '' : `<p>${T('Zählt nur einmal. Brichst du eine laufende Runde ab, gibt es dafür 0 Punkte.', 'Counts only once. If you leave a running round, it scores 0 points.')}</p>`}</div>`),
      start: i => { if (!training) { entry(day, true).open = from + i; CK.save(); } },
      result: (i, r) => {
        const k = from + i, p = pts(r), last = k === 2; let now = e;
        if (training) { e.p.push(p); e.s.push(r.score); } else now = book(day, k, p, r.score);
        const sum = now.p.reduce((a, b) => a + b, 0), nx = list[k + 1];
        const satz = `${!last && k ? T(`Bisher zusammen ${num(sum)} Punkte.`, `${num(sum)} points so far.`) : ''} ${training ? '' : vergleich(day, now.p)}`.trim();
        const wert = `<div class="f-jetzt"><p class="f-ruf"><span>${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}</span></p>${CK.modusWert(num(p), T('von 1.500 Punkten', 'of 1,500 points'))}<div class="f-lang"><i style="width:${(p / 15).toFixed(1)}%"></i></div>${!last && satz ? `<p>${satz}</p>` : ''}</div>`;
        const el = h(`<div class="f-mid">${wert}${last ? `<section class="f-aus"><h2>${T('Alle drei gespielt', 'All three played')}</h2>${CK.modusWert(num(sum), T('von 4.500 Punkten', 'of 4,500 points'))}${CK.balken(list.map((g, j) => [esc(g.name), num(now.p[j]), now.p[j] / 1500]))}${satz ? `<p>${satz}</p>` : ''}<div class="acts"><button class="btn go" data-end>${training ? T('Zum Tageslauf', 'To the Daily Run') : T('Zum Ergebnis', 'See result')}</button>${training ? `<button class="btn" data-train>${T('Noch ein Übungslauf', 'Another practice run')}</button>` : ''}</div></section>` : CK.spielVor(nx, { titel: T(`Spiel ${k + 2} von 3`, `Game ${k + 2} of 3`), extra: `<div class="acts"><button class="btn go" data-next>${T('Weiter', 'Next')}</button></div>` })}</div>`);
        CK.fx.count(el.querySelector('.f-jetzt .f-wert b'), 0, p, 500); if (last && !training) frisch = true;
        const b = el.querySelector('[data-end]'); if (b) b.onclick = () => CK.go('daily'); const u = el.querySelector('[data-train]'); if (u) u.onclick = () => start(true);
        return { el, last };
      },
      quit: (i, playing) => {
        if (training) return; if (playing) book(day, from + i, 0, null); const x = entry(day);
        if (x && !x.done && x.p.length && day === CK.day()) CK.toast(T('Tageslauf angehalten. Bis Mitternacht kannst du weiterspielen.', 'Daily Run paused. You can continue until midnight.'));
      }
    });
  };

  /* ---------- Teilen ---------- */
  const shareText = (day, e) => [`Overheat · ${T('Tageslauf', 'Daily Run')} ${dateText(dayNo(day), { day: 'numeric', month: 'numeric', year: 'numeric' })}`, ...e.g.map((id, i) => `${flames(e.p[i])} ${CK.byId[id] ? CK.byId[id].name : id} ${num(e.p[i])}`), T(`Gesamt ${num(e.total)} von 4.500`, `Total ${num(e.total)} of 4,500`), vergleich(day, e.p), CK.streak() > 1 ? T(`${num(CK.streak())} Tage in Folge gespielt`, `Played ${num(CK.streak())} days in a row`) : ''].filter(Boolean).join('\n');
  CK.copyText = async (text, box) => { try { await navigator.clipboard.writeText(text); CK.toast(T('Kopiert', 'Copied')); } catch { if (!box) return CK.toast(T('Kopieren klappt in diesem Browser nicht.', 'Copying does not work in this browser.')); box.hidden = false; box.value = text; box.focus(); box.select(); CK.toast(T('Markiert. Kopier den Text mit Strg+C.', 'Selected. Copy the text with Ctrl+C.')); } };
  // Drei Abschnitte bis 4.500, einer je Spiel, dazu ein Strich für den letzten Lauf
  const leiter = (day, p) => { const v = vorher(day), w = v ? Math.min(100, v.total / 45) : 0; return `<div class="t-leiter"><div aria-hidden="true">${p.map(x => `<i style="width:${Math.min(100, x / 45).toFixed(2)}%"></i>`).join('')}${v ? `<s style="left:${w.toFixed(2)}%"></s>` : ''}</div>${v ? `<p style="${w > 60 ? `right:${(100 - w).toFixed(2)}%` : `left:${w.toFixed(2)}%`}">${v.wann} ${num(v.total)}</p>` : ''}</div>`; };
  const card = (day, e) => {
    const vgl = vergleich(day, e.p), best = data().n > 1 ? data().best > e.total ? T(`Dein bester Tag: ${num(data().best)}.`, `Your best day: ${num(data().best)}.`) : T('Das ist dein bester Tag.', 'This is your best day.') : '';
    const el = h(`<div class="t-boden fertig">${CK.modusWert(num(e.total), T('von 4.500 Punkten', 'of 4,500 points'))}<div class="t-mitte">${leiter(day, e.p)}<p>${vgl} ${best} ${T('Neue Spiele in', 'New games in')} <span data-uhr>${left()}</span></p></div><div class="acts"><button class="btn" data-train>${T('Übungslauf', 'Practice run')}</button><button class="btn go" data-copy>${T('Ergebnis kopieren', 'Copy result')}</button></div><textarea class="txt" readonly hidden aria-label="${T('Ergebnis als Text', 'Result as text')}"></textarea></div>`);
    if (frisch) { frisch = false; CK.fx.count(el.querySelector('.f-wert b'), 0, e.total, 900); el.querySelector('.t-leiter').classList.add('neu'); }
    el.querySelector('[data-copy]').onclick = () => CK.copyText(shareText(day, e), el.querySelector('textarea')); el.querySelector('[data-train]').onclick = () => start(true);
    return el;
  };

  /* ---------- Kalender ---------- */
  const calendar = () => {
    const today = dayNo(); let [y, m] = CK.day().split('-').map(Number); const el = h('<div class="f-cal"></div>');
    const draw = () => {
      const p2 = x => String(x).padStart(2, '0'), a = dayNo(`${y}-${p2(m)}-01`), b = dayNo(m === 12 ? `${y + 1}-01-01` : `${y}-${p2(m + 1)}-01`), days = data().days, cells = [];
      for (let i = 0; i < weekday(a); i++) cells.push('<li class="leer" aria-hidden="true"></li>');
      for (let d = a; d < b; d++) { // gespielte Tage tragen einen Balken: je länger, desto mehr Punkte
        const e = days[dayStr(d)], on = isObj(e) && e.done, p = on ? Number(e.total) || 0 : 0, t = T(`${num(p)} Punkte`, `${num(p)} points`);
        cells.push(`<li class="${on ? 'an' : ''}${d === today ? ' jetzt' : ''}"${d === today ? ' aria-current="date"' : ''}>${on ? `<button data-tag="${d}" title="${t}">${d - a + 1}<span class="sr">, ${t}</span><i style="width:${Math.max(12, Math.min(100, p / 45)).toFixed(0)}%"></i></button>` : d - a + 1}</li>`);
      }
      const n = Object.values(days).filter(e => isObj(e) && e.done).length, now = CK.day().slice(0, 7) === `${y}-${p2(m)}`;
      el.innerHTML = `<div class="f-top"><h2>${dateText(a, { month: 'long', year: 'numeric' })}</h2><div class="acts"><button class="btn icon ghost" data-p aria-label="${T('Voriger Monat', 'Previous month')}">‹</button><button class="btn icon ghost" data-n aria-label="${T('Nächster Monat', 'Next month')}"${now ? ' disabled' : ''}>›</button></div></div>
        <ol class="f-wd" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<li>${dateText(4 + i, { weekday: 'short' }).replace('.', '')}</li>`).join('')}</ol><ol class="f-days">${cells.join('')}</ol><p class="mute">${n ? T(`${num(n)} ${n === 1 ? 'Tag' : 'Tage'} gespielt, bestes Ergebnis ${num(data().best)} Punkte. Je länger der Strich, desto mehr Punkte.`, `${num(n)} ${n === 1 ? 'day' : 'days'} played, best result ${num(data().best)} points. The longer the line, the more points.`) : T('Tage mit beendetem Tageslauf bekommen einen Strich.', 'Days with a finished Daily Run get a line.')}</p><div class="f-tag" role="status"></div>`;
      el.querySelectorAll('[data-tag]').forEach(b => { b.onclick = () => { const t = +b.dataset.tag, e = days[dayStr(t)]; el.querySelector('.f-tag').innerHTML = `<h3>${dateText(t, { weekday: 'long', day: 'numeric', month: 'long' })}: ${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}</h3>${(Array.isArray(e.g) ? e.g : []).map((id, i) => `<span>${esc(CK.byId[id] ? CK.byId[id].name : id)} <b>${num(Number((e.p || [])[i]) || 0)}</b></span>`).join('')}`; }; });
      const mv = (k, q) => { m += k; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } draw(); const f = el.querySelector(q); (f.disabled ? el.querySelector('[data-p]') : f).focus(); };
      el.querySelector('[data-p]').onclick = () => mv(-1, '[data-p]'); el.querySelector('[data-n]').onclick = () => mv(1, '[data-n]');
    };
    draw(); return el;
  };

  const left = () => { const n = new Date(), s = Math.max(0, Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 1000)), z = x => String(x).padStart(2, '0'); return `${Math.floor(s / 3600)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`; };
  const board = day => {
    const el = h(`<section class="f-board"><h2>${T('Rangliste heute', 'Leaderboard today')}</h2><div></div></section>`), box = el.lastElementChild;
    const fill = async () => {
      if (!CK.board || !CK.board.daily) return el.remove(); let l = []; try { l = await CK.board.daily.top({ date: day, gameId: 'eruption', variant: 'std', limit: 10 }); } catch { }
      if (!Array.isArray(l)) l = [];
      const on = CK.board.online; const top = Math.max(1, ...l.map(r => Number(r.score) || 0)); box.replaceChildren(l.length ? h('<ol class="f-top10 f-balken"></ol>') : h(`<p class="mute">${on ? T('Heute hat noch niemand eine Wertung.', 'Nobody has a score yet today.') : T('Die Rangliste ist gerade nicht erreichbar.', 'The leaderboard cannot be reached right now.')}</p>`)); if (!l.length) box.append(h(CK.balken([1, 2, 3].map(i => [on ? T('Noch frei', 'Still free') : '–', '', 1 - i * .18, 'leer'])))); if (!l.length) box.querySelectorAll('.leer>i').forEach((x, i) => x.after(h(`<em>${i + 1}</em>`)));
      if (l.length) box.firstElementChild.append(...l.map((r, i) => { const x = h('<li><i></i><em></em><span></span><b></b></li>'); x.style.setProperty('--w', `${(Number(r.score) || 0) / top * 100}%`); x.children[1].textContent = r.rank || (on ? i + 1 : '–'); x.children[2].textContent = r.name || T('Ohne Namen', 'No name'); x.children[3].textContent = num(Number(r.score) || 0); if (r.me) x.className = 'me'; return x; }));
      if (l.length && !on) box.append(h(`<p class="mute">${T('Ohne Verbindung siehst du nur deinen eigenen Wert.', 'Without a connection you only see your own score.')}</p>`));
    };
    fill(); if (CK.board && CK.board.onChange) { const off = CK.board.onChange(() => { if (el.isConnected) fill(); }); const q = CK.on('route', () => { if (!el.isConnected) { off && off(); q(); } }); }
    return el;
  };
  // Die drei Spiele des Tages, jedes in seinen Farben; ein Klick führt zum freien Üben ins Spiel
  const drei = (list, e) => `<div class="f-drei">${list.map((g, i) => {
    const n = e ? e.p.length : 0, da = i < n, wert = da && e.s[i] !== null && e.s[i] !== undefined ? CK.fmt(g, e.s[i]) : '', jetzt = !(e && e.done) && i === n;
    return `<a class="t-spiel${da ? ' da' : ''}${jetzt && n ? ' jetzt' : ''}" href="#${g.id}" data-szene="${CK.szenenName(g.id)}" title="${T(`${esc(g.name)} frei üben`, `Practise ${esc(g.name)} freely`)}">${CK.vorschau(g.id)}<em>${i + 1}</em><small>${T('Frei üben', 'Free practice')}</small><div class="t-fuss"><b>${esc(g.name)}</b><span>${da ? esc(wert) || T('abgebrochen', 'left early') : jetzt && n ? T('Als Nächstes', 'Up next') : esc(g.desc)}</span>${da ? `<strong>${num(e.p[i])}</strong>` : ''}</div>${da ? `<i class="t-voll" style="width:${(e.p[i] / 15).toFixed(1)}%"></i>` : ''}</a>`; }).join('')}</div>`;
  const aufgaben = () => { // Tagesaufgaben des Kerns
    const l = CK.tasks ? CK.tasks() : []; if (!l.length) return null; const n = l.filter(CK.taskDone).length;
    return h(`<section class="f-tasks"><h2>${T('Aufgaben für heute', 'Tasks for today')} <small>${T(`${n} von ${l.length}`, `${n} of ${l.length}`)}</small></h2><div class="tasks">${l.map(t => { const ok = CK.taskDone(t); return `<a class="task${ok ? ' done' : ''}" href="#${esc(t.id || 'spiele')}" style="--w:${ok ? 100 : Math.min(100, t.n / t.goal * 100)}%"><i></i><b>${esc(CK.taskText(t))}</b><span>${ok ? T('Geschafft', 'Done') : `${num(t.n)} ${T('von', 'of')} ${num(t.goal)}`}</span></a>`; }).join('')}</div><p>${T(`Jede Aufgabe bringt 40 ${HEAT}. Um Mitternacht kommen neue.`, `Each task gives 40 ${HEAT}. New ones arrive at midnight.`)}</p></section>`);
  };

  CK.pages.daily = () => {
    const day = CK.day(), e = entry(day), list = (e ? e.g.map(id => CK.byId[id]).filter(Boolean) : gamesOf(day)), begun = e && (e.p.length || e.open >= 0);
    const el = h(`<section class="page f-daily"><header class="t-kopf"><h1>${T('Heute', 'Today')}</h1><p>${dateText(dayNo(day), { weekday: 'long', day: 'numeric', month: 'long' })}</p>${e && e.done ? '' : `<p class="t-uhr"><span>${T(`noch <span data-uhr>${left()}</span>`, `<span data-uhr>${left()}</span> left`)}</span></p>`}</header><section class="f-heute" aria-label="${T('Tageslauf', 'Daily Run')}">${drei(list, e)}</section><div class="f-two"><div class="f-main"></div><div class="f-side"></div></div><div class="t-rueck" data-szene="m3"></div></section>`), spalte = el.querySelector('.f-main'), main = el.querySelector('.f-heute');
    if (e && e.done) main.append(card(day, e));
    else {
      const lost = e && e.open === e.p.length, v = vorher(day), stand = e && e.p.length ? `${T(`Bisher ${num(summe(e.p))} Punkte.`, `${num(summe(e.p))} points so far.`)} ${vergleich(day, e.p)}` : v ? T(`Zu schlagen: ${num(v.total)} Punkte, dein Lauf ${v.wann === 'gestern' ? 'von gestern' : v.wann}.`, `To beat: ${num(v.total)} points, your run ${v.wann === 'yesterday' ? 'from yesterday' : v.wann}.`) : '', x = h(`<div class="t-boden"><h2>${T('Tageslauf', 'Daily Run')}</h2><p>${lost ? T(`Die Runde ${esc(list[e.open].name)} wurde abgebrochen und zählt 0 Punkte.`, `The ${esc(list[e.open].name)} round was left early and scores 0 points.`) : T('Für alle dieselben Aufgaben, ein Versuch. Der Richtwert eines Spiels bringt 1.000 Punkte, höchstens gibt es 1.500. Abbrechen zählt 0 Punkte.', 'The same tasks for everyone, one attempt. A game’s target gives 1,000 points, 1,500 is the maximum. Leaving a round scores 0 points.')}${stand ? ` <b class="t-ziel">${stand}</b>` : ''}</p><div class="acts"><button class="btn" data-train title="${T('Beliebig oft, mit anderen Aufgaben', 'As often as you like, with different tasks')}">${T('Erst üben', 'Practise first')}</button><button class="btn go">${begun ? T('Weiterspielen', 'Continue') : T('Wertung starten', 'Start scored run')}</button></div></div>`);
      x.querySelector('.go').onclick = () => start(false); x.querySelector('[data-train]').onclick = () => start(true); main.append(x);
    }
    const uhren = el.querySelectorAll('[data-uhr]'), takt = setInterval(() => { if (!el.isConnected) return clearInterval(takt); uhren.forEach(u => { u.textContent = left(); }); }, 1000);
    // Links, was heute zu tun ist, rechts die Woche, darunter Rückblick und Rangliste. Blöcke anderer Dateien ordnen sich über order ein (unter 25 rechts).
    const seite = el.querySelector('.f-side'); el.querySelector('.t-rueck').append(calendar(), board(day));
    for (const b of [{ order: 25, el: aufgaben }, ...CK.homeBlocks].sort((a, b) => (a.order || 0) - (b.order || 0))) try { const x = b.el(); if (x) ((b.order || 0) < 25 ? seite : spalte).append(x); } catch (x) { console.error(x); }
    return CK.beleben(el);
  };
  CK.nav.push({ id: 'daily', name: T('Heute', 'Today'), icon: 'calendar', order: 20 });

  CK.daily = { today: () => ({ gameId: 'eruption', variant: 'std' }), gamesOf, start, shareText, entry };

  CK.css(`
.page .lead{max-width:68ch;color:var(--mute)}
/* Leiste über dem Spiel: dunkel, der Modus steht auf Akzent */
.f-bar{position:relative;z-index:9;display:flex;align-items:stretch;gap:0 30px;min-height:48px;margin:0 calc(var(--pad)*-1);padding:0 var(--pad);background:var(--dunkel);color:#fff;font:italic 700 17px/1.2 var(--ui)}
.f-bar>*{align-self:center}.f-bar>strong{align-self:stretch;position:relative;isolation:isolate;display:flex;align-items:center;margin-left:calc(var(--pad)*-1);padding:0 26px 0 var(--pad);color:var(--acci);font-size:21px;font-weight:900}.f-bar>strong::before{content:"";position:absolute;z-index:-1;inset:0 0 0 -40px;background:var(--acc);transform:skewX(var(--s))}
.f-ziel{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 20px}.f-ziel b{font-size:21px;font-weight:900}.f-duell{margin-left:auto}.f-duell b{font-size:27px;font-weight:900;margin:0 8px;font-variant-numeric:tabular-nums}
.f-stand{flex:0 1 400px;margin-left:auto;display:flex;align-items:center;gap:14px}.f-stand .bar{height:22px;background:#ffffff33}.f-stand small{font-size:16px;white-space:nowrap}
.f-dots{list-style:none;flex:1;align-self:stretch!important;margin:0;padding:0;display:flex;gap:5px}.f-dots li{position:relative;isolation:isolate;flex:1 1 0;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 18px;white-space:nowrap}.f-dots li::before{content:"";position:absolute;z-index:-1;inset:6px 0;background:#ffffff26;transform:skewX(var(--s))}.f-dots b{font-weight:800;overflow:hidden;text-overflow:ellipsis;padding-block:3px}.f-dots small{font-size:17px;font-weight:900;font-variant-numeric:tabular-nums}.f-dots .now{color:#120A08}.f-dots .now::before{background:#fff}
.f-bar>p{display:none}.play:has(>.f-bar)>.ghead{padding-top:4px}.play:has(>.f-bar)>.foot{display:none}.play:has(>.f-bar)>.ghead h1{font-size:34px}
/* Ansage zwischen zwei Spielen: links, was war, rechts schiebt sich das nächste Spiel in seinen Farben herein */
.f-pause :is(.ghead,.opts,.foot){display:none}.play.f-pause>.stage{padding:0;overflow:visible;min-height:0}
.f-mid{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);margin:0 calc(var(--pad)*-1);overflow:clip;min-height:min(560px,70svh)}
.f-jetzt{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:clamp(12px,2.6vh,24px);padding:24px 60px 24px var(--pad);font:italic 700 19px/1.35 var(--ui);animation:f-links .22s cubic-bezier(.1,.9,.2,1)}@keyframes f-links{from{transform:translateX(-90px);opacity:0}}
.f-ruf{margin:0;padding:9px 22px;background:var(--dunkel);color:#fff;transform:skewX(var(--s));font:italic 900 clamp(21px,2vw,29px)/1.1 var(--ui);font-stretch:108%;justify-self:start;align-self:flex-start}.f-ruf span{display:block;transform:skewX(8deg)}.f-ruf.gut{background:var(--acc);color:var(--acci)}
.f-wert{margin:0;max-width:100%;font:italic 800 clamp(18px,1.6vw,23px)/1.2 var(--ui)}.f-wert b{display:block;margin:0 0 .05em -.03em;font-size:min(clamp(96px,14vw,210px),calc(60vw/var(--l)));font-weight:900;font-stretch:112%;letter-spacing:-.05em;line-height:.88;white-space:nowrap;font-variant-numeric:tabular-nums}
.f-lang{align-self:stretch;height:26px;margin:0 6px;background:var(--deep);transform:skewX(var(--s))}.f-lang i{display:block;height:100%;background:var(--acc);animation:f-voll .6s cubic-bezier(.1,.8,.2,1)}@keyframes f-voll{from{width:var(--a,0)}}
.f-next{position:relative;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);--weiss:#fff;overflow:clip}.f-nb{overflow:hidden;position:relative;flex:1;min-height:150px}.f-nb .demo{position:absolute;inset:0;width:100%;height:100%}
.f-nt{position:relative;display:grid;justify-items:start;gap:9px;padding:20px 28px 26px;background:var(--dunkel);color:#fff;border-top:12px solid var(--acc)}.f-nt h3{margin:0;font-size:clamp(42px,4.6vw,68px);font-stretch:116%;letter-spacing:-.04em;line-height:.95;overflow-wrap:anywhere}.f-nt>p{margin:0;font:italic 700 18px/1.35 var(--ui);max-width:56ch}.f-nt>.f-ruf{position:absolute;left:30px;bottom:calc(100% + 12px);background:var(--acc);color:var(--acci);padding:8px 20px;font-size:21px;font-weight:900}.f-nt>.f-ziele{font-size:26px;font-weight:900;color:color-mix(in srgb,var(--acc),#fff 76%)}
.f-nt .acts{margin-top:8px}.f-mid .btn.go,.f-nt .btn.go{min-height:76px;min-width:230px;padding-inline:40px;font-size:40px;font-stretch:112%;letter-spacing:-.03em;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}.f-mid .btn.go:disabled{opacity:1}.f-nt .btn.go:hover,.f-aus .btn.go:hover{background:#fff;color:#120A08}.f-nt .btn:not(.go),.f-aus .btn:not(.go),.t-boden .btn:not(.go){background:#ffffff2e;color:#fff}:is(.f-nt,.f-aus,.t-boden) .btn:not(.go):hover{background:#fff;color:#120A08}
.f-mid>:is(.f-next,.f-aus){margin-left:-70px;clip-path:polygon(90px 0,100% 0,100% 100%,0 100%);animation:f-rein .26s cubic-bezier(.1,.9,.2,1)}@keyframes f-rein{from{transform:translateX(70%)}}.f-mid .f-nt{padding-left:74px}.f-next:is(.f-mid>*,.ch-lauf>*,.p-uebergabe>*) .f-nt>.f-ruf{left:92px}
.f-aus{display:flex;flex-direction:column;justify-content:center;gap:clamp(12px,2.4vh,22px);padding:26px var(--pad) 26px 100px;background:var(--dunkel);color:#fff;--bf:#ffffff30;font:italic 700 18px/1.35 var(--ui)}.page .f-aus h2,.f-aus h2{margin:0;font-size:clamp(36px,3.9vw,58px);font-stretch:116%;letter-spacing:-.04em;line-height:1}.f-aus .f-wert b{font-size:min(clamp(84px,9vw,136px),calc(46vw/var(--l)))}.f-aus .btn.go{font-size:30px;min-height:68px}
/* Balkenliste */
.f-balken{list-style:none;margin:0;padding:0 7px;display:grid;gap:5px;width:100%}.f-balken li{position:relative;isolation:isolate;display:flex;align-items:center;gap:14px;min-height:48px;padding:6px 18px;font:italic 800 19px/1.15 var(--ui)}.f-balken li>i{position:absolute;z-index:-1;inset:0;transform:skewX(var(--s));background:color-mix(in srgb,var(--bf,var(--deep)),transparent 62%)}.f-balken li>i::before{content:"";position:absolute;inset:0 auto 0 0;width:var(--w);background:var(--bf,var(--deep))}.f-balken span{flex:1;overflow-wrap:anywhere}.f-balken em{min-width:1.1em;font-size:24px;font-weight:900}.f-balken b{font-size:25px;font-weight:900;font-variant-numeric:tabular-nums;white-space:nowrap}.f-balken .sieg{color:var(--acci)}.f-balken .sieg>i,.f-balken .sieg>i::before{background:var(--acc)}.f-balken .leer>i{opacity:.6}
/* Heute */
.t-kopf{display:flex;align-items:baseline;gap:4px 28px;flex-wrap:wrap;padding:14px 0 12px}.page .t-kopf h1{margin:0;font-size:clamp(52px,5.9vw,82px)}.t-kopf p{font:italic 800 clamp(19px,1.8vw,25px)/1.2 var(--ui)}.t-uhr{margin-left:auto;padding:8px 20px;background:var(--dunkel);color:#fff;transform:skewX(var(--s))}.t-uhr span{display:block;transform:skewX(8deg);font-variant-numeric:tabular-nums}
.f-heute{margin:0 calc(var(--pad)*-1)}.f-drei{display:flex;gap:8px;height:clamp(300px,calc(100svh - var(--kopf) - 262px),620px);margin:0 28px;padding:8px;background:var(--dunkel);transform:skewX(-5deg)}
.t-spiel{position:relative;flex:1 1 0;overflow:hidden;background:var(--bg);color:var(--ink);text-decoration:none;transition:flex-grow .2s cubic-bezier(.1,.9,.2,1)}.t-spiel>.demo{position:absolute;top:0;left:-30px;width:calc(100% + 60px);height:calc(100% - 92px);transform:skewX(5deg)}.t-spiel.jetzt{flex-grow:1.6}@media(hover:hover){.t-spiel:hover{flex-grow:1.35}.t-spiel.jetzt:hover{flex-grow:1.7}}
.t-spiel>em{position:absolute;top:0;left:-20px;padding:8px 22px 8px 42px;background:var(--dunkel);color:#fff;font:italic 900 42px/1 var(--ui)}.t-spiel>small{position:absolute;top:0;right:0;padding:10px 16px;background:var(--dunkel);color:#fff;font:italic 700 15px/1.2 var(--ui)}
.t-fuss{position:absolute;inset:auto 0 0;height:92px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:center;gap:3px 14px;padding:0 26px 0 30px;background:var(--dunkel);color:#fff}.t-fuss>*{transform:skewX(5deg)}.t-fuss b{font:italic 900 clamp(24px,2.25vw,36px)/1 var(--ui);font-stretch:104%;letter-spacing:-.03em;overflow-wrap:anywhere}.t-fuss span{grid-row:2;font:italic 700 17px/1.2 var(--ui)}.t-fuss strong{grid-column:2;grid-row:1/3;align-self:center;font:italic 900 clamp(38px,3.8vw,56px)/1 var(--ui);letter-spacing:-.04em;font-variant-numeric:tabular-nums}.t-spiel.jetzt .t-fuss,.t-spiel:is(:hover,:focus-visible) .t-fuss{background:var(--acc);color:var(--acci)}.t-voll{position:absolute;left:0;bottom:92px;height:14px;background:var(--acc)}.t-spiel:focus-visible{outline:5px solid #fff;outline-offset:-5px}
.t-boden{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px 34px;margin-top:-1px;padding:20px var(--pad) 24px;background:var(--dunkel);color:#fff;--weiss:#fff}.page .t-boden h2{margin:0;font-size:clamp(32px,3.2vw,46px);letter-spacing:-.04em;font-stretch:116%}.t-boden p{font:italic 700 17px/1.35 var(--ui);max-width:58ch}.t-boden .btn{min-height:64px}.t-boden .btn.go{min-height:84px;font-size:32px;padding-inline:38px}.t-boden .btn.go:hover{background:#fff;color:#120A08}.t-boden .f-wert{display:flex;align-items:baseline;gap:12px}.t-boden .f-wert b{font-size:clamp(66px,7vw,98px);margin:0}.t-boden textarea{grid-column:1/-1;color:#fff}
.f-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:44px clamp(32px,5vw,72px);padding:44px 0 56px;align-items:start}.f-main,.f-side{display:grid;gap:44px}.page.f-daily h2{margin:0}.f-two h2,.t-rueck h2{font-size:clamp(32px,3.4vw,46px);font-stretch:116%;letter-spacing:-.04em}
.f-tasks h2{flex-wrap:wrap;display:flex;align-items:baseline;justify-content:space-between;gap:16px}.f-tasks h2 small{white-space:nowrap;font-size:22px;letter-spacing:0}.f-tasks .tasks{display:grid;gap:6px;margin:16px 6px 0}.f-tasks .task{position:relative;isolation:isolate;display:flex;align-items:center;gap:16px;min-height:66px;padding:8px 24px;border:0;font:italic 800 20px/1.2 var(--ui)}.f-tasks .task>i{position:absolute;z-index:-1;inset:0;transform:skewX(var(--s));background:var(--deep)}.f-tasks .task>i::before{content:"";position:absolute;left:0;bottom:0;height:9px;width:var(--w);background:var(--acc)}.f-tasks .task>b{flex:1;font-weight:800}.f-tasks .task>span{font-size:22px;font-weight:900;white-space:nowrap;font-variant-numeric:tabular-nums}.f-tasks .task.done{color:var(--acci)}.f-tasks .task.done>i{background:var(--acc)}.f-tasks .task:hover{color:#fff}.f-tasks .task:hover>i{background:var(--dunkel)}
.t-rueck{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:44px clamp(32px,5vw,72px);align-items:start;margin:0 calc(var(--pad)*-1) -24px;padding:44px var(--pad) 60px;background:var(--bg);color:var(--ink);--weiss:var(--ink)}
.f-top{display:flex;align-items:center;justify-content:space-between;gap:4px 20px}.f-cal .acts{flex-wrap:nowrap;gap:4px}.f-cal .btn{font-size:26px;flex:none;min-width:44px;padding-inline:0}@media(max-width:360px){.f-cal .f-top h2{font-size:24px;min-width:0}.f-cal .btn{min-width:40px}}
.f-cal ol{list-style:none;margin:0;padding:0 5px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;text-align:center}.f-cal .f-wd{margin:16px 0 7px;font:italic 700 15px/1 var(--ui)}
.f-days li{position:relative;display:grid;place-items:center;height:54px;background:var(--deep);transform:skewX(var(--s));font:italic 800 19px/1 var(--ui);font-variant-numeric:tabular-nums}.f-days .leer{background:none}.f-days .jetzt{box-shadow:inset 0 0 0 4px var(--ink)}.f-days button{position:absolute;inset:0;border:0;padding:0;background:none;color:inherit;font-weight:900}.f-days button:hover{background:var(--dunkel);color:#fff}.f-days button i{position:absolute;left:0;bottom:0;height:12px;background:var(--acc)}
.f-cal>.mute{color:var(--ink);font:italic 700 16px/1.35 var(--ui);margin-top:14px}.f-tag:not(:empty){margin:14px 5px 0;padding:14px 22px;background:var(--dunkel);color:#fff;transform:skewX(-3deg)}.f-tag h3{margin-bottom:6px}.f-tag span{display:flex;justify-content:space-between;font:italic 700 17px/1.7 var(--ui)}
.f-board>div{margin-top:16px}.f-board .mute{color:var(--ink);font:italic 700 18px/1.35 var(--ui)}.f-top10+p,.f-board p+ol{margin-top:12px}.f-top10 .me{color:var(--acci)}.f-top10 .me>i,.f-top10 .me>i::before{background:var(--acc)}
@media(max-width:1180px){.f-dots small{display:none}.f-dots .done small{display:block}.t-boden{grid-template-columns:minmax(0,1fr) auto}.t-boden>p{grid-column:1;grid-row:2}.t-boden .acts{grid-column:2;grid-row:1/3}}
@media(max-width:900px){.f-two,.t-rueck{grid-template-columns:minmax(0,1fr)}.f-bar{min-height:42px;gap:0 14px;font-size:15px}.f-bar>strong{font-size:16px;padding-right:16px}.f-ziel{gap:0 12px}.f-ziel b{font-size:16px}.f-stand small{display:none}.f-stand{flex:1 1 60px}.f-duell{font-size:15px;text-align:right}.f-duell b{font-size:20px;margin:0 4px}.f-dots li{padding:0 10px;justify-content:center}.f-dots li:not(.now) b{display:none}.f-dots li:not(.done,.now){flex:0 0 26px}.f-dots .now{flex:3 1 0}.f-dots .now small{display:none}.play:has(>.f-bar)>.ghead h1{font-size:27px}
.f-mid{display:flex;flex-direction:column;min-height:calc(100svh - var(--kopf) - var(--tabbar) - 42px)}.f-jetzt{flex:none;padding:16px var(--pad) 20px;gap:11px;font-size:17px}.f-wert b{font-size:min(92px,calc(120vw/var(--l)))}.f-lang{height:18px}.f-mid>:is(.f-next,.f-aus){flex:1;margin:0;clip-path:polygon(0 26px,100% 0,100% 100%,0 100%)}.f-mid .f-nt,.f-nt{padding:14px var(--pad) 18px;border-top-width:9px}.f-next:is(.f-mid>*,.ch-lauf>*,.p-uebergabe>*) .f-nt>.f-ruf{left:18px}.f-nt h3{font-size:40px}.f-nt>p{font-size:16px}.f-nt .acts{width:100%}.f-mid .btn.go,.f-nt .btn.go{flex:1 1 100%;min-height:64px;font-size:32px}.f-aus{padding:44px var(--pad) 20px;justify-content:flex-start}.f-aus .f-wert b{font-size:min(84px,calc(110vw/var(--l)))}.f-aus .acts{margin-top:auto;position:sticky;bottom:calc(var(--tabbar) + 8px);z-index:3}.f-nb{min-height:84px}.f-nt>p{font-size:15.5px;line-height:1.28}.f-nt .acts{position:sticky;bottom:calc(var(--tabbar) + 8px);z-index:3;gap:6px}.f-nt .acts .btn:not(.go){flex:1 1 40%;min-height:44px;font-size:15px;padding-inline:10px;background:color-mix(in srgb,var(--dunkel),#fff 20%)}}
@media(max-width:760px){.t-kopf{padding:10px 0}.t-uhr{margin:0;padding:6px 14px}.t-kopf p{font-size:17px}.page .t-kopf h1{flex-basis:100%;font-size:56px}.f-drei{flex-direction:column;height:auto;margin:0;transform:none;gap:6px;padding:6px 0}.t-spiel,.t-spiel.jetzt{flex:none;height:116px}.t-spiel.jetzt{height:146px}.t-spiel>.demo{left:46%;width:54%;height:100%;transform:none}.t-spiel>small{display:none}.t-fuss{inset:0 auto 0 0;height:auto;width:62%;grid-template-columns:minmax(0,1fr);padding:0 34px 0 56px;clip-path:polygon(0 0,100% 0,calc(100% - 26px) 100%,0 100%)}.t-fuss>*{transform:none}.t-spiel>em{z-index:1;top:50%;left:14px;translate:0 -50%;padding:0;background:none;font-size:40px}.t-spiel:is(.jetzt,:hover,:focus-visible)>em{color:var(--acci)}.t-fuss b{font-size:23px;font-stretch:92%}.t-fuss span{font-size:15px}.t-fuss strong{grid-column:1;grid-row:3;justify-self:start;font-size:30px}.t-voll{bottom:0;height:9px;z-index:1}
.t-boden{display:flex;flex-direction:column;align-items:stretch;gap:12px;padding:16px var(--pad) 20px}.t-boden p{font-size:16px}.t-boden .acts{flex-direction:column-reverse;align-items:stretch}.t-boden .btn.go{min-height:70px}.t-boden .btn{min-height:52px}.f-two,.t-rueck{padding-block:30px 40px;gap:34px}.f-main,.f-side{gap:34px}.f-days li{height:44px}.f-tasks .task{font-size:17px;padding:8px 16px;min-height:58px}.f-tasks .task>span{font-size:18px}.f-tasks .task>b{overflow-wrap:anywhere}.f-balken li{min-height:42px;font-size:17px;padding:5px 14px}.f-balken b{font-size:21px}}
/* Kleine Telefone: die Anleitung zeigt das Spiel selbst, hier zählen Name, Ziel und Knopf */
@media(max-width:360px),(max-width:900px) and (max-height:700px){.f-nt>p:not(.f-ruf,.f-ziele){display:none}.f-nt h3{font-size:34px}.f-fz{gap:8px}.f-fz b{font-size:34px}}
@media(max-width:360px){.f-nt h3{font-size:31px;font-stretch:104%}.f-nt>.f-ruf{font-size:17px;padding:7px 13px;white-space:nowrap}.f-fz small{font-size:15px;white-space:nowrap}.f-fz em{padding:6px 10px}.t-fuss b{font-size:19px;font-stretch:84%}.f-duell{white-space:nowrap}.f-duell b{display:block;margin:0}}

.f-dots li::after{content:"";position:absolute;z-index:-1;left:0;bottom:6px;height:6px;width:var(--w);background:var(--acc);transform:skewX(var(--s))}.t-ziel{white-space:normal}
@media(min-width:901px){.t-boden.fertig .f-wert{display:block}.t-boden.fertig .btn.go{min-height:64px;font-size:24px;padding-inline:28px}}.t-mitte{display:grid;gap:8px;align-content:center;min-width:0}.t-leiter{display:grid;gap:6px}.t-leiter>div{position:relative;display:flex;gap:4px;height:26px;background:#ffffff33;transform:skewX(var(--s))}.t-leiter i{background:var(--acc)}.t-leiter s{position:absolute;top:-6px;bottom:-6px;width:5px;margin-left:-2px;background:#fff}.t-boden .t-leiter p{position:relative;justify-self:start;margin:0;font-size:16px;white-space:nowrap;font-variant-numeric:tabular-nums}.t-boden .t-leiter p[style^=right]{justify-self:end}.t-leiter.neu i{animation:t-wachs .9s cubic-bezier(.1,.8,.2,1) backwards}@keyframes t-wachs{from{width:0}}[data-uhr]{display:inline!important;font-variant-numeric:tabular-nums}.f-tasks>p{margin:12px 0 0;font:italic 600 16px/1.35 var(--ui)}`);
}
