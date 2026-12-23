/* CK.series (mehrere Runden hintereinander, auch für features/modes.js) und den Tageslauf (Seite „Heute“). Kennung in Rangliste und Spielstand bleibt eruption.
   Eigene Daten: CK.S.data.daily = {n, best, days: {tag: {p:[punkte], s:[werte], g:[ids], open, done, total}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, { dayNo, dayStr, weekday, dateText } = P;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Dünne Skala mit Text, für die Leiste über dem Spiel
  CK.modusSkala = (v, text) => `<span class="f-stand"><span class="bar"><i style="width:${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%"></i></span><small>${text}</small></span>`;

  // Das nächste Spiel mit Cover, Name und Anleitung (Zwischenstände, Runde, Chaos)
  CK.spielVor = (g, { titel = '', extra = '', klasse = '' } = {}) => `<div class="f-next fl-${g.group} ${klasse}">${CK.cover(g.id)}<div>${titel ? `<p class="mute">${titel}</p>` : ''}<b>${esc(g.name)}</b><span>${esc(g.how)}</span>${extra}</div></div>`;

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
        opts: s.opts, seed: s.seed, noRestart: true, bar: o.bar && o.bar(i),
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

  const steps = (list, p, at) => `<ol class="f-dots">${list.map((g, i) => `<li class="${i < p.length ? 'done' : i === at ? 'now' : ''}"><b>${esc(g.name)}</b><small${i < p.length ? ` style="color:${CK.heatText(p[i] / 1500)}"` : ''}>${i < p.length ? T(`${num(p[i])} Punkte`, `${num(p[i])} points`) : i === at ? T('Jetzt', 'Now') : T('Kommt noch', 'To come')}</small></li>`).join('')}</ol>`;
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
        const el = h(`<div class="f-mid"><p class="mute">${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}</p><div class="huge" style="color:${CK.heatText(p / 1500)}">${num(p)}</div><p>${T('Punkte', 'points')}${last ? '' : `. ${T(`Zusammen bisher ${num(sum)}.`, `${num(sum)} so far.`)}`}</p>
          ${last ? `<p class="f-sum">${T(`Gesamt: <b>${num(sum)}</b> von 4.500`, `Total: <b>${num(sum)}</b> of 4,500`)}</p>` : CK.spielVor(nx, { titel: T('Als Nächstes', 'Up next') })}
          <div class="acts"><button class="btn go" ${last ? 'data-end' : 'data-next'}>${last ? T('Zum Ergebnis', 'See result') : T('Weiter', 'Next')}</button></div></div>`);
        const b = el.querySelector('[data-end]'); if (b) b.onclick = () => CK.go('daily');
        return { el, last };
      },
      quit: (i, playing) => {
        if (training) return; if (playing) book(day, from + i, 0, null); const x = entry(day);
        if (x && !x.done && x.p.length) CK.toast(T('Tageslauf angehalten. Bis Mitternacht kannst du weiterspielen.', 'Daily Run paused. You can continue until midnight.'));
      }
    });
  };

  /* ---------- Teilen ---------- */
  const shareText = (day, e) => [`Overheat · ${T('Tageslauf', 'Daily Run')} ${dateText(dayNo(day), { day: 'numeric', month: 'numeric', year: 'numeric' })}`, ...e.g.map((id, i) => `${flames(e.p[i])} ${CK.byId[id] ? CK.byId[id].name : id} ${num(e.p[i])}`), T(`Gesamt ${num(e.total)} von 4.500`, `Total ${num(e.total)} of 4,500`)].join('\n');
  CK.copyText = async (text, box) => { try { await navigator.clipboard.writeText(text); CK.toast(T('Kopiert', 'Copied')); } catch { if (box) { box.hidden = false; box.value = text; box.focus(); box.select(); } CK.toast(T('Markiert. Kopier den Text mit Strg+C.', 'Selected. Copy the text with Ctrl+C.')); } };
  const card = (day, e) => {
    const el = h(`<div class="f-card"><div class="f-summe"><b class="zahl">${num(e.total)}</b><span>${T('von 4.500 Punkten', 'of 4,500 points')}</span></div><div class="f-glut"><i style="width:${Math.min(100, e.total / 45)}%"></i></div><p class="hmarken" style="position:relative"><span>0</span>${data().best > e.total ? `<span class="f-bester" style="left:${Math.max(24, Math.min(76, data().best / 45))}%">${T(`bester Tag ${num(data().best)}`, `best day ${num(data().best)}`)}</span>` : ''}<span>${num(4500)}</span></p>
      ${drei(e.g.map(id => CK.byId[id]).filter(Boolean), e)}
      <div class="acts"><button class="btn go" data-copy>${T('Ergebnis kopieren', 'Copy result')}</button><button class="btn" data-train>${T('Übungslauf', 'Practice run')}</button></div><textarea class="txt" readonly hidden aria-label="${T('Ergebnis als Text', 'Result as text')}"></textarea></div>`);
    el.querySelector('[data-copy]').onclick = () => CK.copyText(shareText(day, e), el.querySelector('textarea')); el.querySelector('[data-train]').onclick = () => start(true);
    return el;
  };

  /* ---------- Kalender ---------- */
  const hell = v => { return v > .62 ? '#120605' : '#fff'; }; // Schrift auf einer Hitzestufe
  const calendar = () => {
    const today = dayNo(); let [y, m] = CK.day().split('-').map(Number); const el = h('<div class="f-cal"></div>');
    const draw = () => {
      const p2 = x => String(x).padStart(2, '0'), a = dayNo(`${y}-${p2(m)}-01`), b = dayNo(m === 12 ? `${y + 1}-01-01` : `${y}-${p2(m + 1)}-01`), days = data().days, cells = [];
      for (let i = 0; i < weekday(a); i++) cells.push('<li class="leer" aria-hidden="true"></li>');
      for (let d = a; d < b; d++) { const e = days[dayStr(d)], on = isObj(e) && e.done, hz = on ? Math.min(1, .18 + (Number(e.total) || 0) / 4500 * .82) : 0; cells.push(`<li class="${on ? 'an' : ''}${d === today ? ' jetzt' : ''}"${on ? ` style="--g:${(hz * 100).toFixed(0)}%;color:${hell(hz)}" title="${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}"` : ''}>${on ? `<button data-tag="${d}">${d - a + 1}<span class="sr">, ${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}</span></button>` : d - a + 1}</li>`); }
      const n = Object.values(days).filter(e => isObj(e) && e.done).length, now = CK.day().slice(0, 7) === `${y}-${p2(m)}`;
      el.innerHTML = `<div class="f-top"><h2>${dateText(a, { month: 'long', year: 'numeric' })}</h2><div class="acts"><button class="btn small ghost" data-p aria-label="${T('Voriger Monat', 'Previous month')}">‹</button><button class="btn small ghost" data-n aria-label="${T('Nächster Monat', 'Next month')}"${now ? ' disabled' : ''}>›</button></div></div>
        <ol class="f-wd" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<li>${dateText(4 + i, { weekday: 'short' }).replace('.', '')}</li>`).join('')}</ol><ol class="f-days">${cells.join('')}</ol><p class="mute">${n ? T(`${num(n)} ${n === 1 ? 'Tag' : 'Tage'} gespielt, bestes Ergebnis ${num(data().best)} Punkte. Je heißer das Feld, desto mehr Punkte.`, `${num(n)} ${n === 1 ? 'day' : 'days'} played, best result ${num(data().best)} points. The hotter the field, the more points.`) : T('Gespielte Tage werden hier warm.', 'Days you have played turn warm here.')}</p><div class="f-tag" role="status"></div>`;
      el.querySelectorAll('[data-tag]').forEach(b => { b.onclick = () => { const t = +b.dataset.tag, e = days[dayStr(t)]; el.querySelector('.f-tag').innerHTML = `<b>${dateText(t, { weekday: 'long', day: 'numeric', month: 'long' })}: ${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}</b>${(Array.isArray(e.g) ? e.g : []).map((id, i) => `<span>${esc(CK.byId[id] ? CK.byId[id].name : id)} <b>${num(Number((e.p || [])[i]) || 0)}</b></span>`).join('')}`; }; });
      const mv = (k, q) => { m += k; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } draw(); const f = el.querySelector(q); (f.disabled ? el.querySelector('[data-p]') : f).focus(); };
      el.querySelector('[data-p]').onclick = () => mv(-1, '[data-p]'); el.querySelector('[data-n]').onclick = () => mv(1, '[data-n]');
    };
    draw(); return el;
  };

  const left = () => { const n = new Date(), m = Math.max(1, Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4)); return m < 60 ? T(`${m} Min.`, `${m} min`) : T(`${Math.floor(m / 60)} Std. ${m % 60} Min.`, `${Math.floor(m / 60)} h ${m % 60} min`); };
  const board = day => {
    const el = h(`<div class="f-board"><h2>${T('Rangliste heute', 'Leaderboard today')}</h2><div></div></div>`), box = el.lastElementChild;
    const fill = async () => {
      if (!CK.board || !CK.board.daily) return el.remove(); let l = []; try { l = await CK.board.daily.top({ date: day, gameId: 'eruption', variant: 'std', limit: 10 }); } catch { }
      if (!Array.isArray(l)) l = [];
      const on = CK.board.online; box.replaceChildren(l.length ? h('<ol class="f-top10"></ol>') : h(`<p class="mute">${on ? T('Heute hat noch niemand eine Wertung.', 'Nobody has a score yet today.') : T('Die Rangliste ist gerade nicht erreichbar.', 'The leaderboard cannot be reached right now.')}</p>`));
      if (l.length) box.firstElementChild.append(...l.map((r, i) => { const x = h('<li><i></i><em class="f-kappe" aria-hidden="true"></em><span></span><b></b></li>'); try { x.children[1].innerHTML = CK.avatar(r.avatar || r.name); } catch { } x.children[0].textContent = r.rank || (on ? i + 1 : '–'); x.children[2].textContent = r.name || T('Ohne Namen', 'No name'); x.children[3].textContent = num(Number(r.score) || 0); if (r.me) x.className = 'me'; return x; }));
      if (l.length && !on) box.append(h(`<p class="mute">${T('Ohne Verbindung siehst du nur deinen eigenen Wert.', 'Without a connection you only see your own score.')}</p>`));
    };
    fill(); if (CK.board && CK.board.onChange) { const off = CK.board.onChange(() => { if (el.isConnected) fill(); }); const q = CK.on('route', () => { if (!el.isConnected) { off && off(); q(); } }); }
    return el;
  };
  // Die drei Spiele als Cover; ein Klick übt das Spiel frei
  const drei = (list, e) => `<ul class="f-drei">${list.map((g, i) => { const da = e && i < e.p.length, wert = da && e.s[i] !== null && e.s[i] !== undefined ? CK.fmt(g, e.s[i]) : ''; return `<li class="${da ? 'done' : e ? i === e.p.length ? 'jetzt' : '' : ''}">${CK.kachel(g, { info: `<strong>${da ? num(e.p[i]) : i + 1}</strong>${da ? `${esc(wert) || T('Abgebrochen', 'Left early')}` : esc(CK.zones[g.group])}` })}</li>`; }).join('')}</ul>`;
  const aufgaben = () => { // Tagesaufgaben des Kerns
    const l = CK.tasks ? CK.tasks() : []; if (!l.length) return null; const n = l.filter(CK.taskDone).length;
    return h(`<div class="f-tasks"><div class="f-top"><h2>${T('Aufgaben für heute', 'Tasks for today')}</h2><span class="mute">${T(`${n} von ${l.length}`, `${n} of ${l.length}`)}</span></div><div class="tasks">${l.map(t => { const ok = CK.taskDone(t); return `<a class="task${ok ? ' done' : ''}" href="#${esc(t.id || 'spiele')}"><div>${esc(CK.taskText(t))}<div class="bar"><i style="width:${Math.min(100, t.n / t.goal * 100)}%"></i></div></div><span>${ok ? T('Geschafft', 'Done') : `${num(t.n)} ${T('von', 'of')} ${num(t.goal)}`}</span></a>`; }).join('')}</div></div>`);
  };

  CK.pages.daily = () => {
    const day = CK.day(), e = entry(day), list = (e ? e.g.map(id => CK.byId[id]).filter(Boolean) : gamesOf(day)), begun = e && (e.p.length || e.open >= 0);
    const el = h(`<section class="page f-daily"><div class="f-kopf bleed">${CK.modusBild('heute')}<div><h1>${T('Heute', 'Today')}</h1><p>${dateText(dayNo(day), { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div><div class="f-two"><div class="f-main"><div class="f-top"><h2>${T('Tageslauf', 'Daily Run')}</h2><span class="mute">${e && e.done ? T(`neue Spiele in ${left()}`, `new games in ${left()}`) : T(`noch ${left()}`, `${left()} left`)}</span></div></div><div class="f-side"></div></div><div class="f-bloecke"></div></section>`), main = el.querySelector('.f-main');
    if (e && e.done) main.append(card(day, e));
    else {
      const lost = e && e.open === e.p.length, x = h(`<div class="f-lauf"><p class="mute">${T('Drei Spiele, für alle dieselben Aufgaben. Ein Versuch zählt, höchstens 1.500 Punkte je Spiel.', 'Three games, the same tasks for everyone. One attempt counts, up to 1,500 points per game.')}</p>${drei(list, e)}${lost ? `<p>${T(`Die Runde ${esc(list[e.open].name)} wurde abgebrochen und zählt 0 Punkte.`, `The ${esc(list[e.open].name)} round was left early and scores 0 points.`)}</p>` : ''}<div class="acts"><button class="btn go big">${begun ? T('Weiterspielen', 'Continue') : T('Wertung starten', 'Start scored run')}</button><button class="btn" data-train>${T('Erst üben', 'Practise first')}</button></div><p class="mute f-klein">${T('Eine laufende Runde abzubrechen zählt 0 Punkte. Üben geht beliebig oft, mit anderen Aufgaben.', 'Leaving a running round scores 0 points. You can practise as often as you like, with different tasks.')}</p></div>`);
      x.querySelector('.go').onclick = () => start(false); x.querySelector('[data-train]').onclick = () => start(true); main.append(x);
    }
    const seite = el.querySelector('.f-side'); seite.append(calendar(), board(day));
    const bl = []; for (const b of [{ order: 25, el: aufgaben }, ...CK.homeBlocks].sort((a, b) => (a.order || 0) - (b.order || 0))) try { const x = b.el(); if (x) bl.push(x); } catch (x) { console.error(x); }
    el.querySelector('.f-bloecke').append(...bl); return el;
  };
  CK.nav.push({ id: 'daily', name: T('Heute', 'Today'), icon: 'calendar', order: 20 });

  CK.daily = { today: () => ({ gameId: 'eruption', variant: 'std' }), gamesOf, start, shareText, entry };

  CK.css(`
.page .lead{max-width:62ch;color:var(--mute);font-size:17px}
.f-bar{display:flex;align-items:center;gap:10px 28px;flex-wrap:wrap;padding:14px 0 6px}.f-bar>strong{font-size:19px;font-weight:700;font-stretch:var(--breit);letter-spacing:-.02em}.f-bar>p{flex-basis:100%;color:var(--mute);font-size:14px}
.f-stand{flex:1 1 180px;display:grid;gap:7px}.f-stand small{font-size:14px;color:var(--mute)}
.f-dots{list-style:none;margin:0;padding:0;display:flex;gap:6px 30px;flex-wrap:wrap}.f-dots li{display:grid;line-height:1.3;color:var(--mute)}.f-dots b{font-weight:500;font-size:15px}.f-dots small{font-size:14px;font-variant-numeric:tabular-nums}.f-dots .now{color:var(--ink)}.f-dots .now b{font-weight:700}
.f-pause .ghead{display:none}.f-mid{flex:1;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;padding:clamp(20px,3vw,40px) 0;animation:auf .16s var(--ease);position:relative;z-index:1}.stage:has(>.f-mid){overflow:visible}.f-mid h2{margin:0!important;font-size:clamp(44px,6.4vw,92px);line-height:.88}.f-mid .huge{line-height:.9}.f-mid .acts{margin-top:10px}.f-mid>p{max-width:62ch}.f-sum{font-size:19px}
.f-next{display:grid;grid-template-columns:132px minmax(0,1fr);gap:20px;align-items:center;width:min(100%,620px);margin-top:4px;background:linear-gradient(170deg,#242226,#19171a);box-shadow:inset 0 1px 0 #ffffff1f,0 6px 0 #0a090a,0 14px 26px #0008;border-radius:var(--r2);overflow:hidden}.f-next .cover{height:100%;min-height:150px;border-radius:0}.f-next>div{display:grid;gap:4px;padding:16px 18px 16px 0;text-align:left}.f-next p{font-size:14px}.f-next b{font:800 clamp(28px,3vw,38px)/.95 var(--display)}.f-next span{color:var(--mute);line-height:1.4;font-size:15px}.f-next strong{margin-top:6px;color:var(--acc);font-size:18px}
.f-kopf{position:relative;isolation:isolate;overflow:hidden;height:clamp(230px,25vw,350px);display:flex;align-items:flex-end;margin-top:-72px}.f-kopf .modbild{position:absolute;z-index:-1;inset:0 0 0 auto;width:min(100%,1300px);height:100%;aspect-ratio:auto;border-radius:0}.f-kopf::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,var(--bg) 2%,transparent 46%),linear-gradient(90deg,var(--bg) 12%,color-mix(in srgb,var(--bg),transparent 40%) 42%,transparent 70%),linear-gradient(180deg,var(--bg),transparent 34%)}.f-kopf>div{width:100%;max-width:calc(var(--wrap) + 2*var(--pad));margin-inline:auto;padding:0 var(--pad) 10px;display:flex;align-items:baseline;gap:4px 28px;flex-wrap:wrap}.page .f-kopf h1{margin:0;font-size:clamp(84px,13vw,190px);line-height:.84}.f-kopf p{font-size:20px}
.f-two{display:grid;grid-template-columns:minmax(0,1.900fr) minmax(0,1fr);gap:40px clamp(28px,4.500vw,72px);margin-top:26px;align-items:start}.f-main,.f-side{display:grid;gap:18px}.f-side{gap:44px}.f-daily .f-top h2,.f-daily .f-board h2{margin:0}.f-top{display:flex;align-items:baseline;justify-content:space-between;gap:4px 20px;flex-wrap:wrap}
.f-lauf,.f-card{display:grid;gap:20px}.f-klein{font-size:14px}
.f-drei{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.f-drei .kachel{height:100%}.f-drei .kachel b{bottom:44px;font-size:clamp(26px,3vw,44px)}.f-drei .kachel small{font-size:15px}.f-drei strong{position:absolute;left:0;bottom:calc(100% + 300px);display:none}.f-drei .done strong{display:block;position:static;font:900 clamp(44px,5.400vw,80px)/.86 var(--display);color:var(--h4);text-shadow:0 0 34px color-mix(in srgb,var(--h3),transparent 35%)}.f-drei .done .kachel b{bottom:calc(clamp(44px,5.400vw,80px)*.86 + 50px)}.f-drei .jetzt .kachel::before{box-shadow:inset 0 -5px 0 0 var(--h3)}
.f-summe{display:flex;align-items:flex-end;gap:14px;color:var(--mute)}.f-summe .zahl{font-size:clamp(96px,14vw,200px);color:var(--weiss);text-shadow:0 0 70px color-mix(in srgb,var(--h3),transparent 45%)}.f-glut{height:14px;border-radius:var(--r1);background:#0a090a;box-shadow:inset 0 2px 4px #000,0 1px 0 #ffffff1a;overflow:hidden}.f-glut i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--h2),var(--h3) 60%,var(--h4));box-shadow:0 0 20px var(--h3)}.f-bester{position:absolute;transform:translateX(-50%);white-space:nowrap}.f-card .hmarken{margin-top:-12px}
.f-cal ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:9px 5px;text-align:center}.f-cal .f-top{align-items:center}.f-cal .f-top h2{font-size:34px}.f-cal .acts{gap:0;margin-right:-12px}.f-cal .btn{font-size:20px;min-width:44px}.f-wd{font-size:13px;color:var(--mute);margin:8px 0 8px!important}
.f-days li{aspect-ratio:1.180;display:grid;place-items:center;border-radius:6px;color:#b5ada6;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;background:linear-gradient(170deg,#2c292d,#1d1b1e);box-shadow:inset 0 1px 0 #ffffff21,0 4px 0 #0d0c0d}.f-days .leer{background:none;box-shadow:none}.f-days .an{background:color-mix(in srgb,var(--h3) var(--g),#241d1b);box-shadow:inset 0 1px 0 #ffffff66,0 4px 0 color-mix(in srgb,var(--h4) var(--g),#131214),0 5px 14px color-mix(in srgb,var(--h3) var(--g),transparent)}.f-days .jetzt{outline:2px solid var(--ink);outline-offset:2px;color:var(--ink)}.f-cal .mute{font-size:14px;margin-top:16px}.f-days button{width:100%;height:100%;min-height:0;border:0;padding:0;background:none;color:inherit;font:inherit}.f-tag:not(:empty){display:grid;gap:4px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px}.f-tag span{display:flex;justify-content:space-between;color:var(--mute)}
.f-top10{list-style:none;margin:10px 0 0;padding:0}.f-top10 li{display:flex;gap:14px;align-items:center;min-height:48px;border-bottom:1px solid var(--line)}.f-top10 i{font-style:normal;min-width:1.6em;color:var(--mute)}.f-kappe{width:40px;height:40px;flex:none}.f-kappe>*{display:block;width:100%;height:100%;border-radius:var(--r1)}.f-top10 span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.f-top10 b{font:800 24px/1 var(--display);font-variant-numeric:tabular-nums}.f-top10 .me span{color:var(--acc)}
.f-bloecke{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:48px clamp(32px,7vw,120px);margin-top:56px;border-top:1px solid var(--line);padding-top:34px;align-items:start}.f-tasks .tasks{margin-top:12px}.f-tasks .task{position:relative;padding-bottom:16px}.f-tasks .task .bar{position:absolute;left:0;right:0;bottom:6px;margin:0}.f-side .f-cal{margin-top:-8px}.f-tasks .task{border:0;border-top:1px solid var(--line);align-items:flex-start;padding:12px 0}.f-tasks .task>span{color:var(--mute);white-space:nowrap}.f-tasks .task:hover{color:var(--weiss)}.f-tasks .task.done{color:var(--mute)}
@media(max-width:860px){.f-two,.f-bloecke{grid-template-columns:minmax(0,1fr)}.f-two{margin-top:22px}}
@media(max-width:560px){.f-kopf{margin-top:-56px}.f-drei{grid-template-columns:1fr 1fr;gap:10px}.f-drei li:first-child{grid-column:1/-1}.f-drei li:first-child .cover{aspect-ratio:4/3}.f-next{grid-template-columns:92px minmax(0,1fr);gap:14px}.f-dots{gap:4px 18px}}
`);
}
