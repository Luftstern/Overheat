/* CK.series (mehrere Runden hintereinander, auch für features/modes.js) und den Tageslauf (Seite „Heute“). Kennung in Rangliste und Spielstand bleibt eruption.
   Eigene Daten: CK.S.data.daily = {n, best, days: {tag: {p:[punkte], s:[werte], g:[ids], open, done, total}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, { dayNo, dayStr, weekday, dateText } = P;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Balken mit Text, für die Leiste über dem Spiel
  CK.modusSkala = (v, text) => `<span class="f-stand"><span class="bar"><i style="width:${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%"></i></span><small>${text}</small></span>`;

  // Das nächste Spiel: Name und Anleitung (Zwischenstände, Runde, Chaos)
  CK.spielVor = (g, { titel = '', extra = '' } = {}) => `<div class="f-next">${titel ? `<p class="mute">${titel}</p>` : ''}<h3>${esc(g.name)}</h3><p>${esc(g.how)}</p>${extra}</div>`;
  // Kopf eines Zwischen- oder Endergebnisses: leise Zeile, Überschrift, große Zahl mit Einheit
  CK.modusWert = (zahl, dazu = '') => `<p class="f-wert"><b class="zahl">${zahl}</b><span>${dazu}</span></p>`;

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
          r.stage.replaceChildren(el); const sec = r.stage.closest('.play'); if (sec) { sec.classList.add('f-pause'); const alt = sec.querySelector('.f-bar'), neu = alt && o.bar(i); if (neu) alt.replaceWith(neu); } // Leiste zeigt sofort den neuen Stand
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

  const steps = (list, p, at) => `<ol class="f-dots">${list.map((g, i) => `<li class="${i < p.length ? 'done' : i === at ? 'now' : ''}"${i === at && i >= p.length ? ' aria-current="step"' : ''}><i><u style="width:${i < p.length ? Math.min(100, p[i] / 15).toFixed(1) : 0}%"></u></i><b>${esc(g.name)}</b><small>${i < p.length ? T(`${num(p[i])} Punkte`, `${num(p[i])} points`) : i === at ? T('Jetzt', 'Now') : T('Kommt noch', 'To come')}</small></li>`).join('')}</ol>`;
  let frisch = false; // gerade beendet: die Seite Heute zählt das Ergebnis einmal hoch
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
        const satz = `${last ? T(`Alle drei Spiele zusammen: <b>${num(sum)}</b> von 4.500 Punkten.`, `All three games together: <b>${num(sum)}</b> of 4,500 points.`) : k ? T(`Bisher zusammen ${num(sum)} Punkte.`, `${num(sum)} points so far.`) : ''} ${training ? '' : vergleich(day, now.p)}`.trim();
        const el = h(`<div class="f-mid"><h2>${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}</h2>${CK.modusWert(num(p), T('von 1.500 Punkten', 'of 1,500 points'))}
          ${satz ? `<p>${satz}</p>` : ''}
          ${last ? '' : CK.spielVor(nx, { titel: T('Als Nächstes', 'Up next') })}
          <div class="acts"><button class="btn go" ${last ? 'data-end' : 'data-next'}>${!last ? T('Weiter', 'Next') : training ? T('Zum Tageslauf', 'To the Daily Run') : T('Zum Ergebnis', 'See result')}</button>${last && training ? `<button class="btn" data-train>${T('Noch ein Übungslauf', 'Another practice run')}</button>` : ''}</div></div>`);
        CK.fx.count(el.querySelector('.zahl'), 0, p, 500); if (last && !training) frisch = true;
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
  const leiter = (day, p) => { const v = vorher(day), w = v ? Math.min(100, v.total / 45) : 0; return `<div class="f-leiter"><div aria-hidden="true">${p.map(x => `<i style="width:${(x / 45).toFixed(2)}%"></i>`).join('')}${v ? `<s style="left:${w.toFixed(2)}%"></s>` : ''}</div>${v ? `<p style="${w > 60 ? `right:${(100 - w).toFixed(2)}%` : `left:${w.toFixed(2)}%`}">${v.wann} ${num(v.total)}</p>` : ''}</div>`; };
  const card = (day, e) => {
    const vgl = vergleich(day, e.p), el = h(`<div class="f-card">${CK.modusWert(num(e.total), T('von 4.500 Punkten', 'of 4,500 points'))}${leiter(day, e.p)}${data().n > 1 ? `<p>${vgl} ${data().best > e.total ? T(`Dein bester Tag: ${num(data().best)} Punkte.`, `Your best day: ${num(data().best)} points.`) : T('Das ist dein bester Tag.', 'This is your best day.')}</p>` : ''}
      ${drei(e.g.map(id => CK.byId[id]).filter(Boolean), e)}
      <div class="acts"><button class="btn go" data-copy>${T('Ergebnis kopieren', 'Copy result')}</button><button class="btn" data-train>${T('Übungslauf', 'Practice run')}</button></div><textarea class="txt" readonly hidden aria-label="${T('Ergebnis als Text', 'Result as text')}"></textarea></div>`);
    if (frisch) { frisch = false; CK.fx.count(el.querySelector('.zahl'), 0, e.total, 900); el.querySelector('.f-leiter').classList.add('neu'); }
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
      const on = CK.board.online; box.replaceChildren(l.length ? h('<ol class="f-top10"></ol>') : h(`<p class="mute">${on ? T('Heute hat noch niemand eine Wertung.', 'Nobody has a score yet today.') : T('Die Rangliste ist gerade nicht erreichbar.', 'The leaderboard cannot be reached right now.')}</p>`));
      if (l.length) box.firstElementChild.append(...l.map((r, i) => { const x = h('<li><i></i><span></span><b></b></li>'); x.children[0].textContent = r.rank || (on ? i + 1 : '–'); x.children[1].textContent = r.name || T('Ohne Namen', 'No name'); x.children[2].textContent = num(Number(r.score) || 0); if (r.me) x.className = 'me'; return x; }));
      if (l.length && !on) box.append(h(`<p class="mute">${T('Ohne Verbindung siehst du nur deinen eigenen Wert.', 'Without a connection you only see your own score.')}</p>`));
    };
    fill(); if (CK.board && CK.board.onChange) { const off = CK.board.onChange(() => { if (el.isConnected) fill(); }); const q = CK.on('route', () => { if (!el.isConnected) { off && off(); q(); } }); }
    return el;
  };
  // Die drei Spiele als Tabelle; der Name führt zum freien Üben ins Spiel
  const drei = (list, e) => { const lief = e && e.p.length > 0; return `<table class="table f-drei"><thead><tr><th>${T('Spiel', 'Game')}</th><th>${lief ? T('Dein Wert', 'Your score') : T('Worum es geht', 'What it is about')}</th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${list.map((g, i) => {
    const da = e && i < e.p.length, wert = da && e.s[i] !== null && e.s[i] !== undefined ? CK.fmt(g, e.s[i]) : '', jetzt = e && !e.done && i === e.p.length;
    return `<tr${jetzt ? ' class="jetzt"' : ''}><td><a href="#${g.id}">${esc(g.name)}</a></td><td>${da ? esc(wert) || T('abgebrochen', 'left early') : lief ? jetzt ? T('als Nächstes', 'up next') : T('offen', 'open') : esc(g.desc)}</td><td class="n">${da ? num(e.p[i]) : '–'}</td></tr>`; }).join('')}</tbody></table>`; };
  const aufgaben = () => { // Tagesaufgaben des Kerns
    const l = CK.tasks ? CK.tasks() : []; if (!l.length) return null; const n = l.filter(CK.taskDone).length;
    return h(`<section class="f-tasks"><div class="f-top"><h2>${T('Aufgaben für heute', 'Tasks for today')}</h2><span class="mute">${T(`${n} von ${l.length}`, `${n} of ${l.length}`)}</span></div><div class="tasks">${l.map(t => { const ok = CK.taskDone(t); return `<a class="task${ok ? ' done' : ''}" href="#${esc(t.id || 'spiele')}"><b>${esc(CK.taskText(t))}</b><span>${ok ? T('Geschafft', 'Done') : `${num(t.n)} ${T('von', 'of')} ${num(t.goal)}`}</span><div class="bar"><i style="width:${Math.min(100, t.n / t.goal * 100)}%"></i></div></a>`; }).join('')}</div><p class="mute">${T(`Jede Aufgabe bringt 40 ${HEAT}. Um Mitternacht kommen neue.`, `Each task gives 40 ${HEAT}. New ones arrive at midnight.`)}</p></section>`);
  };

  CK.pages.daily = () => {
    const day = CK.day(), e = entry(day), list = (e ? e.g.map(id => CK.byId[id]).filter(Boolean) : gamesOf(day)), begun = e && (e.p.length || e.open >= 0);
    const el = h(`<section class="page f-daily"><h1>${T('Heute', 'Today')}</h1><p class="mute">${dateText(dayNo(day), { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="f-two"><div class="f-main"><section class="f-heute"><div class="f-top"><h2>${T('Tageslauf', 'Daily Run')}</h2><span class="mute">${e && e.done ? T('neue Spiele in', 'new games in') : T('endet in', 'ends in')} <span data-uhr>${left()}</span></span></div></section></div><div class="f-side"></div></div></section>`), spalte = el.querySelector('.f-main'), main = el.querySelector('.f-heute');
    if (e && e.done) main.append(card(day, e));
    else {
      const lost = e && e.open === e.p.length, v = vorher(day), stand = e && e.p.length ? `<p>${T(`Bisher ${num(summe(e.p))} Punkte.`, `${num(summe(e.p))} points so far.`)} ${vergleich(day, e.p)}</p>` : v ? `<p>${T(`Zu schlagen: ${num(v.total)} Punkte, dein Lauf ${v.wann === 'gestern' ? 'von gestern' : v.wann}.`, `To beat: ${num(v.total)} points, your run ${v.wann === 'yesterday' ? 'from yesterday' : v.wann}.`)}</p>` : '', x = h(`<div class="f-lauf"><p class="mute">${T('Drei Spiele, für alle dieselben Aufgaben. Du hast einen Versuch. Der Richtwert eines Spiels bringt 1.000 Punkte, mehr als 1.500 gibt es nicht.', 'Three games, the same tasks for everyone. You get one attempt. Reaching a game’s target gives 1,000 points, 1,500 is the maximum.')}</p>${drei(list, e)}${stand}${lost ? `<p>${T(`Die Runde ${esc(list[e.open].name)} wurde abgebrochen und zählt 0 Punkte.`, `The ${esc(list[e.open].name)} round was left early and scores 0 points.`)}</p>` : ''}<div class="acts"><button class="btn go">${begun ? T('Weiterspielen', 'Continue') : T('Wertung starten', 'Start scored run')}</button><button class="btn" data-train>${T('Erst üben', 'Practise first')}</button></div><p class="mute">${T('Eine laufende Runde abzubrechen zählt 0 Punkte. Üben geht beliebig oft, mit anderen Aufgaben.', 'Leaving a running round scores 0 points. You can practise as often as you like, with different tasks.')}</p></div>`);
      x.querySelector('.go').onclick = () => start(false); x.querySelector('[data-train]').onclick = () => start(true); main.append(x);
    }
    const uhr = el.querySelector('[data-uhr]'), takt = setInterval(() => { if (!uhr.isConnected) return clearInterval(takt); uhr.textContent = left(); }, 1000);
    // Links, was heute zu tun ist, rechts, wie es bisher lief. Blöcke anderer Dateien ordnen sich über order ein (unter 25 rechts).
    const seite = el.querySelector('.f-side'); seite.append(calendar(), board(day));
    for (const b of [{ order: 25, el: aufgaben }, ...CK.homeBlocks].sort((a, b) => (a.order || 0) - (b.order || 0))) try { const x = b.el(); if (x) ((b.order || 0) < 25 ? seite : spalte).append(x); } catch (x) { console.error(x); }
    return el;
  };
  CK.nav.push({ id: 'daily', name: T('Heute', 'Today'), icon: 'calendar', order: 20 });

  CK.daily = { today: () => ({ gameId: 'eruption', variant: 'std' }), gamesOf, start, shareText, entry };

  CK.css(`
.page .lead{max-width:68ch;color:var(--mute)}
.f-bar{display:flex;align-items:center;gap:8px 28px;flex-wrap:wrap;margin-top:10px;padding:10px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.35}.f-bar>strong{font-size:16px}.f-bar>p{flex-basis:100%;color:var(--mute);font-size:14px}
.f-stand{flex:1 1 180px;max-width:340px;margin-left:auto;display:grid;gap:7px}.f-stand small{font-size:14px;color:var(--mute)}
.f-dots{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;flex:1 1 300px;max-width:560px}.f-dots li{display:grid;align-content:start;color:var(--mute);overflow-wrap:anywhere}.f-dots i{height:6px;margin-bottom:6px;border-radius:2px;background:var(--line);overflow:hidden}.f-dots u{display:block;height:100%;background:var(--acc)}.f-dots .now i{background:var(--mute)}
.f-leiter{display:grid;gap:6px}.f-leiter>div{position:relative;display:flex;gap:2px;height:10px;border-radius:2px;background:var(--line)}.f-leiter i{background:var(--acc)}.f-leiter i:first-child{border-radius:2px 0 0 2px}.f-leiter s{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:var(--ink)}.f-leiter p{position:relative;justify-self:start;font-size:14px;color:var(--mute);white-space:nowrap;font-variant-numeric:tabular-nums}.f-leiter p[style^=right]{justify-self:end}.f-leiter.neu i{transform-origin:0 0;animation:f-wachs .9s var(--ease) backwards}@keyframes f-wachs{from{width:0}}[data-uhr]{font-variant-numeric:tabular-nums}.f-dots b{font-weight:400}.f-dots small{font-size:14px;font-variant-numeric:tabular-nums}.f-dots .now{color:var(--ink)}.f-dots .now b{font-weight:500}.f-dots .now small{color:var(--acc)}
.f-pause :is(.ghead,.opts,.foot){display:none}.f-mid{display:grid;justify-items:start;align-content:start;gap:16px;width:100%;max-width:720px;padding:28px 0;animation:blende .12s}.stage:has(>.f-mid){overflow:visible}.f-mid .acts{margin-top:6px}.f-mid>p{max-width:62ch}
.f-wert{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;color:var(--mute)}.f-wert .zahl{color:var(--ink)}
.f-next{display:grid;gap:4px;width:100%;border-top:1px solid var(--line);padding-top:16px}.f-next>*{max-width:62ch}.f-next h3+p{color:var(--mute)}.f-next strong{margin-top:4px}
.f-two{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:40px clamp(28px,4.5vw,64px);margin-top:28px;align-items:start}.f-main,.f-side{display:grid;gap:40px}.page.f-daily h2{margin:0}
.f-top{display:flex;align-items:baseline;justify-content:space-between;gap:4px 20px;flex-wrap:wrap}.f-top .mute{font-size:15px}
.f-heute,.f-lauf,.f-card{display:grid;gap:16px}.f-heute{gap:10px}.f-drei td{color:var(--mute)}.f-drei a{display:block;color:var(--ink)}.f-drei a:hover{color:var(--acc)}.f-drei .n{white-space:nowrap}.f-drei td.n{color:var(--ink)}.f-drei .jetzt td:nth-child(2){color:var(--acc)}
.f-cal ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center}.f-cal .f-top{align-items:center;flex-wrap:nowrap}.f-cal .acts{gap:0;margin-right:-12px;flex-wrap:nowrap}.f-cal .btn{font-size:20px}.f-cal .f-wd{margin:4px 0 2px;font-size:14px;color:var(--mute)}
.f-days li{display:grid;place-items:center;height:40px;border-radius:var(--r1);color:var(--mute);font-size:15px;font-variant-numeric:tabular-nums}.f-days .jetzt{outline:1px solid var(--mute);outline-offset:-1px;color:var(--ink)}
.f-days button{position:relative;width:100%;height:100%;border:0;border-radius:inherit;padding:0;background:none;color:var(--ink)}.f-days button:hover{background:var(--deep)}.f-days button i{position:absolute;left:8px;bottom:5px;height:3px;max-width:calc(100% - 16px);border-radius:2px;background:var(--acc)}
.f-cal>.mute{font-size:14px;margin-top:12px}.f-tag:not(:empty){margin-top:12px;border-top:1px solid var(--line);padding-top:12px;font-size:15px}.f-tag h3{margin-bottom:4px}.f-tag span{display:flex;justify-content:space-between;color:var(--mute);line-height:1.8}
.f-board>div{margin-top:8px}.f-top10{list-style:none;margin:0;padding:0}.f-top10 li{display:flex;gap:12px;align-items:center;min-height:42px;border-top:1px solid var(--line);color:var(--mute)}.f-top10+p{border-top:1px solid var(--line);padding-top:10px;font-size:14px}.f-top10 i{font-style:normal;min-width:1.4em}.f-top10 span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}.f-top10 b{color:var(--ink);font-variant-numeric:tabular-nums}.f-top10 .me span{color:var(--acc)}
.f-tasks .tasks{margin-top:8px}.f-tasks .task{border:0;border-top:1px solid var(--line);align-items:baseline;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px 16px;padding:12px 0 14px;min-height:0;line-height:1.35}.f-tasks .task>b{font-weight:400}.f-tasks .task .bar{grid-column:1/-1;margin:0}.f-tasks .task>span{color:var(--mute);white-space:nowrap;font-size:15px;font-variant-numeric:tabular-nums}.f-tasks .task:hover{color:var(--acc)}.f-tasks .task.done{color:var(--mute)}
@media(max-width:1000px){.f-two{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.f-dots{gap:6px;flex-basis:100%;font-size:14px}.f-bar{gap:6px 20px}.f-stand{margin-left:0;max-width:none}.f-mid{padding-top:20px}.f-mid .btn.go{flex:1 1 100%}}
`);
}
