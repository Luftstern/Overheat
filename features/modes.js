/* Modi: Lava Run (Spiele in Folge gegen die steigende Lava), Ghost Duel (Best of 3), Zone Trials (Durchlauf je Gebiet mit Note).
   Baut auf CK.series aus daily.js auf. Eigene Daten: CK.S.data.modes = {runs, runBest, runPoints, duels, duelWins, duelBest, trialsDone, trials:{gebiet:{grade, score, at}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const glyph = g => `<svg viewBox="0 0 48 48" aria-hidden="true">${g.icon || ''}</svg>`;
  const data = () => { const d = P.store('modes'); for (const k of ['runs', 'runBest', 'runPoints', 'duels', 'duelWins', 'duelBest', 'trialsDone']) if (!(Number.isFinite(d[k]) && d[k] > 0)) d[k] = 0; if (!isObj(d.trials)) d.trials = {}; return d; };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const face = () => { try { return CK.avatar ? CK.avatar(CK.me ? CK.me().avatar : 'krabbe') : ''; } catch { return ''; } };
  const done = xp => { if (xp) CK.addXp(xp); CK.checkAch(); CK.save(); CK.header(); };
  const nextBox = (g, extra = '') => `<div class="f-next">${glyph(g)}<div><b>${esc(g.name)}</b><span>${esc(g.how)}</span>${extra}</div></div>`;

  /* ---------- Lava Run ---------- */
  const TOP = 100, goalAt = i => .3 + .04 * i;              // Anteil am Richtwert: 30 %, 34 %, 38 % …
  // Geschafft: +5 m, dafür sinkt die Lava, je weiter du über dem Ziel liegst. Verfehlt: 25 bis 65 m.
  const riseOf = (hit, q, need) => hit ? 5 - Math.min(15, Math.max(0, Math.round((q / need - 1) * 30))) : 25 + Math.round(40 * (1 - Math.min(1, q / need)));
  const lavaPic = (from, to) => `<div class="f-lava" role="img" aria-label="${T(`Lava bei ${to} von ${TOP} Metern`, `Lava at ${to} of ${TOP} metres`)}"><svg class="f-fels" viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true"><path d="M58 60h84l10 60 16 46 10 94H22l12-84 18-52z"/><path class="kante" d="M50 48h100l-8 18H58z"/></svg><div class="f-ich">${face()}</div><div class="f-flut" style="--a:${100 - from}%;--b:${100 - to}%"><svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v12H0z"/></svg></div><b>${to} m</b></div>`;
  const run = () => {
    const pool = CK.quickGames(); if (pool.length < 2) return; const list = []; let lava = 0, n = 0, points = 0, paid = false;
    const oldBest = data().runBest, oldPts = data().runPoints;
    const gameAt = i => { while (list.length <= i) { const m = mix(pool); if (list.length && m[0] === list[list.length - 1]) m.push(m.shift()); list.push(...m); } return list[i]; };
    const goal = i => { const g = gameAt(i), o = CK.fixedOpts(g); return { g, o, ...CK.goalOf(g, CK.variant(g, o), goalAt(i)) }; };
    const close = () => { if (paid) return 0; paid = true; const xp = Math.min(200, n * 10); done(xp); return xp; }; // genau eine Auszahlung je Lauf
    data().runs++; CK.save();
    CK.series({
      step: i => { const x = goal(i); return { id: x.g.id, opts: x.o }; },
      bar: i => h(`<div class="f-bar f-rb"><strong>${T('Lavalauf', 'Lava Run')}</strong><span class="f-ziel">${T('Spiel', 'Game')} ${i + 1}<b>${T('Ziel', 'Goal')}: ${esc(goal(i).text)}</b></span><span class="f-stand"><small>${T(`Lava bei ${lava} von ${TOP} m`, `Lava at ${lava} of ${TOP} m`)}</small><span class="bar"><i style="width:${lava}%"></i></span></span></div>`),
      result: (i, r) => {
        const x = goal(i), hit = r.valid && x.hit(r.score), before = lava, q = r.valid ? r.ratio : 0; lava = Math.max(0, Math.min(TOP, lava + riseOf(hit, q, goalAt(i))));
        const last = lava >= TOP; points += Math.round(100 * Math.min(1.5, q));
        const d = data(); if (!last) n++; d.runBest = Math.max(d.runBest, n); d.runPoints = Math.max(d.runPoints, points); P.bump('run', n, undefined, true);
        const xp = last ? close() : (CK.checkAch(), CK.save(), 0), y = last ? null : goal(i + 1), diff = lava - before;
        const word = last ? T('Die Lava hat dich', 'The lava got you') : hit ? T('Geschafft', 'Made it') : T('Verfehlt', 'Missed');
        const move = diff > 0 ? T(`Die Lava steigt um ${diff}\u00a0m.`, `The lava rises ${diff}\u00a0m.`) : diff < 0 ? T(`Die Lava sinkt um ${-diff}\u00a0m.`, `The lava drops ${-diff}\u00a0m.`) : T('Die Lava hält still.', 'The lava stays put.');
        const rec = last && n > oldBest && oldBest ? T('Neuer Rekord', 'New record') : last && points > oldPts && oldPts ? T('So viele Punkte hattest du noch nie', 'Your most points ever') : '';
        const el = h(`<div class="f-mid f-run">${lavaPic(before, lava)}<div><h2>${word}</h2><p>${r.valid ? esc(CK.fmt(r.g, r.score)) : T('Zählt nicht', 'Does not count')}, ${T('Ziel war', 'goal was')} ${esc(x.text)}. ${move}</p>
          ${last ? `<div class="f-zahlen"><div><b>${num(n)}</b>${n === 1 ? T('Spiel überstanden', 'game survived') : T('Spiele überstanden', 'games survived')}</div><div><b>${num(points)}</b>${T('Punkte', 'points')}</div></div><p>${rec ? `<strong class="f-neu">${rec}.</strong> ` : T(`Rekord: ${num(data().runBest)} Spiele, ${num(data().runPoints)} Punkte. `, `Record: ${num(data().runBest)} games, ${num(data().runPoints)} points. `)}${xp ? `+${xp} ${HEAT}` : ''}</p>` : nextBox(y.g, `<strong>${T('Ziel', 'Goal')}: ${esc(y.text)}</strong>`)}
          <div class="acts">${last ? `<button class="btn go" data-again>${icon('retry')}${T('Neuer Lauf', 'New run')}</button><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a>` : `<button class="btn go" data-next>${T('Weiter', 'Next')}</button>`}</div></div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = run; if (last) CK.sound('erupt', .8), fx('erupt', .7); else CK.sound(hit ? 'win' : 'error'); if (rec) fx('confetti');
        return { el, last };
      },
      quit: () => { const xp = close(); if (n) CK.toast(T(`Lavalauf beendet: ${num(n)} ${n === 1 ? 'Spiel' : 'Spiele'} überstanden (+${xp} ${HEAT})`, `Lava Run over: ${num(n)} ${n === 1 ? 'game' : 'games'} survived (+${xp} ${HEAT})`)); }
    });
  };

  /* ---------- Ghost Duel ---------- */
  // Der Geist spielt einen festen Anteil deines Rekords, vorher sichtbar. „Bestform“ ist der Rekord selbst.
  const GHOSTS = [
    { id: 'muede', name: T('Müder Geist', 'Sleepy ghost'), f: [.72, .78, .75], xp: 30, what: T('etwa drei Viertel deines Rekords', 'about three quarters of your record') },
    { id: 'wach', name: T('Wacher Geist', 'Wide-awake ghost'), f: [.87, .93, .9], xp: 45, what: T('knapp unter deinem Rekord', 'just below your record') },
    { id: 'best', name: T('Geist in Bestform', 'Ghost at its best'), f: [1, 1, 1], xp: 70, what: T('genau dein Rekord', 'exactly your record') },
    { id: 'insel', name: T('Inselrekord', 'Island record'), f: [1, 1, 1], xp: 90, what: T('der beste Wert der Rangliste', 'the best score on the leaderboard') }
  ];
  const optsFor = (g, v) => { // Einstellung zu einer Variante suchen
    const base = CK.optsOf(g); if (CK.variant(g, base) === v) return base; const ds = (g.opts || []).filter(d => d.record !== false); let left = 2000;
    const walk = (i, o) => { if (left-- < 0) return null; if (i === ds.length) return CK.variant(g, o) === v ? o : null; for (const [x] of ds[i].values) { const r = walk(i + 1, { ...o, [ds[i].id]: x }); if (r) return r; } return null; };
    return walk(0, base);
  };
  const mineOf = g => { // zuerst die gerade eingestellte Variante, sonst die beste gespielte
    const all = CK.S.games[g.id] || {}, cur = CK.variant(g, CK.optsOf(g)); if (all[cur] && all[cur].best > 0) return { o: CK.optsOf(g), v: cur, best: all[cur].best };
    for (const [v, r] of Object.entries(all).filter(x => x[1].best > 0).sort((a, b) => CK.ratio(g, b[1].best, b[0]) - CK.ratio(g, a[1].best, a[0]))) { const o = optsFor(g, v); if (o) return { o, v, best: r.best }; } return null;
  };
  const ghostVal = (g, best, f) => { if (f === 1) return best; const x = g.better === 'low' ? best / f : best * f; const ganz = Number.isInteger(best) && !/[.,]\d\d?(?!\d)/.test(CK.fmt(g, best)); /* 5,0 CPS ist kein ganzer Wert */ return ganz && best >= 10 ? Math.round(x) : ganz ? (g.better === 'low' ? Math.ceil(x) : Math.max(1, Math.floor(x))) : +x.toFixed(best >= 100 ? 0 : 2); };
  const ghostSvg = i => `<svg class="f-geist g${i}" viewBox="0 0 80 88" aria-hidden="true"><path d="M8 84V40a32 34 0 0 1 64 0v44l-11-9-10 9-11-9-11 9-10-9z" fill="var(--c1)"/>${i === 0 ? '<path d="M22 40q7 7 14 0M46 40q7 7 14 0" fill="none" stroke="var(--c1i)" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="57" r="5" fill="var(--c1i)"/>' : `<circle cx="29" cy="38" r="6" fill="var(--c1i)"/><circle cx="53" cy="38" r="6" fill="var(--c1i)"/>${i > 1 ? '<path d="M19 26l15 6M63 26l-15 6" stroke="var(--c1i)" stroke-width="4" stroke-linecap="round"/>' : ''}<path d="M29 54q12 12 24 0" fill="none" stroke="var(--c1i)" stroke-width="4" stroke-linecap="round"/>`}${i === 3 ? '<path d="M22 12l3-13 10 8 6-10 6 10 10-8 3 13z" fill="var(--sun)"/>' : ''}</svg>`;
  const duel = (g, kind, foe) => {
    const G = GHOSTS[kind], F = foe || mineOf(g); if (!F) return CK.go(g.id); let me = 0, it = 0, paid = false; const vals = G.f.map(f => ghostVal(g, F.best, f)), name = foe && foe.name ? foe.name : G.name;
    data().duels++; CK.save(); const dots = n => '●'.repeat(n) + '○'.repeat(2 - n);
    CK.series({
      step: () => ({ id: g.id, opts: F.o }),
      bar: i => h(`<div class="f-bar"><strong>${T('Geisterduell', 'Ghost Duel')}</strong><span class="f-ziel">${T('Runde', 'Round')} ${i + 1}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(g, vals[i]))}</b></span><span class="f-duell"><span>${T('Du', 'You')} <i>${dots(me)}</i></span><span><i>${dots(it)}</i> ${esc(name)}</span></span></div>`),
      result: (i, r) => {
        // Auf Bestform reicht Einstellen nicht: Gleichstand geht an den Geist.
        const win = r.valid && CK.better(g, r.score, vals[i]); win ? me++ : it++; const last = me === 2 || it === 2, won = me === 2; let xp = 0;
        if (last && !paid) { paid = true; const d = data(); if (won) { d.duelWins++; if (kind >= 2) d.duelBest++; xp = G.xp; } done(xp); }
        const el = h(`<div class="f-mid"><h2>${last ? won ? T('Duell gewonnen', 'Duel won') : T('Der Geist gewinnt', 'The ghost wins') : win ? T('Runde für dich', 'Round to you') : T('Runde für den Geist', 'Round to the ghost')}</h2>
          <div class="f-gegen"><div class="${win ? 'sieg' : ''}"><div class="f-kopf">${face()}</div><b>${r.valid ? esc(CK.fmt(g, r.score)) : '–'}</b><span>${T('Du', 'You')}</span></div><strong>${me} : ${it}</strong><div class="${win ? '' : 'sieg'}"><div class="f-kopf">${ghostSvg(kind)}</div><b>${esc(CK.fmt(g, vals[i]))}</b><span>${esc(name)}</span></div></div>
          ${last ? xp ? `<p>+${xp} ${HEAT}</p>` : '' : `<p>${T('Nächste Runde zu schlagen', 'To beat next round')}: <b>${esc(CK.fmt(g, vals[i + 1]))}</b></p>`}
          <div class="acts">${last ? `<button class="btn go" data-again>${icon('retry')}${T('Revanche', 'Rematch')}</button><a class="btn" href="#modi/${g.id}">${T('Anderer Gegner', 'Another opponent')}</a>` : `<button class="btn go" data-next>${T('Nächste Runde', 'Next round')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => duel(g, kind, foe); CK.sound(win ? 'win' : 'end'); if (last && won) { fx('confetti'); fx('erupt', .5); }
        return { el, last };
      },
      quit: () => { if (me + it) CK.toast(T('Duell abgebrochen, es zählt nicht.', 'Duel left, it does not count.')); }
    });
  };

  /* ---------- Zone Trials ---------- */
  const GRADES = [[0, 'E'], [.25, 'D'], [.5, 'C'], [.75, 'B'], [1, 'A'], [1.25, 'S']], gradeOf = q => { let i = 0; while (GRADES[i + 1] && q >= GRADES[i + 1][0] - 1e-9) i++; return i; };
  const trialGames = z => CK.games.filter(g => g.par && g.group === z).sort((a, b) => (CK.quickGames().includes(b) - CK.quickGames().includes(a)) || (a.id < b.id ? -1 : 1)).slice(0, 5);
  const trial = z => {
    const list = trialGames(z), qs = []; if (!list.length) return; let paid = false;
    CK.series({
      step: i => list[i] && { id: list[i].id, opts: CK.fixedOpts(list[i]) },
      bar: i => h(`<div class="f-bar"><strong>${T('Gebietsprüfung', 'Zone Trial')}: ${esc(CK.zones[z])}</strong><ol class="f-dots">${list.map((g, k) => `<li class="${k < qs.length ? 'done' : k === i ? 'now' : ''}"><span>${glyph(g)}</span><b>${esc(g.name)}</b><small>${k < qs.length ? `${T('Note', 'Grade')} ${GRADES[gradeOf(qs[k])][1]}` : k === i ? T('Jetzt', 'Now') : T('Kommt noch', 'To come')}</small></li>`).join('')}</ol></div>`),
      result: (i, r) => {
        const q = r.valid ? Math.min(1.5, r.ratio) : 0; qs.push(q); const last = i === list.length - 1, k = gradeOf(q); let foot = '', big = GRADES[k][1], better = false;
        if (last) {
          const avg = qs.reduce((a, b) => a + b, 0) / qs.length, all = gradeOf(avg), d = data(), old = isObj(d.trials[z]) ? d.trials[z] : null, was = old ? Number(old.grade) || 0 : -1; big = GRADES[all][1]; let xp = 0;
          if (!paid) { paid = true; better = all > was; d.trialsDone++; if (!old || avg > (Number(old.score) || 0)) d.trials[z] = { grade: all, score: +avg.toFixed(3), at: Date.now() }; xp = 30 + (better ? 25 * (all - Math.max(0, was)) : 0); done(xp); }
          const nx = GRADES[all + 1];
          foot = `<ul class="f-noten">${list.map((g, j) => `<li><span>${esc(g.name)}</span><b>${GRADES[gradeOf(qs[j])][1]}</b></li>`).join('')}</ul><p>${T(`Im Schnitt ${num(avg * 100)} % vom Richtwert.`, `${num(avg * 100)} % of the target on average.`)} ${nx ? T(`Note ${nx[1]} gibt es ab ${num(nx[0] * 100)} %.`, `Grade ${nx[1]} starts at ${num(nx[0] * 100)} %.`) : T('Besser geht es nicht.', 'It does not get better.')} +${xp} ${HEAT}</p>`;
        }
        const el = h(`<div class="f-mid"><p class="mute">${last ? T(`Gesamtnote ${esc(CK.zones[z])}`, `Overall grade ${esc(CK.zones[z])}`) : `${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}`}</p><div class="huge f-note">${big}</div>${last ? foot : nextBox(list[i + 1])}
          <div class="acts">${last ? `<button class="btn go" data-again>${icon('retry')}${T('Noch einmal', 'Try again')}</button><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a>` : `<button class="btn go" data-next>${T('Weiter', 'Next')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => trial(z); CK.sound(k > 2 ? 'win' : 'end'); if (last && better) { fx('erupt', .6); if (gradeOf(qs.reduce((a, c) => a + c, 0) / qs.length) > 2) fx('confetti'); }
        return { el, last };
      },
      quit: () => { if (qs.length) CK.toast(T('Gebietsprüfung abgebrochen. Eine Note gibt es nur für einen ganzen Durchlauf.', 'Zone Trial left. You only get a grade for a full run.')); }
    });
  };

  /* ---------- Seite ---------- */
  const duelBox = want => {
    const all = CK.games.filter(g => g.par).sort((a, b) => a.name.localeCompare(b.name, CK.lang)), recent = CK.recentGames ? CK.recentGames().find(g => g.par && mineOf(g)) : null;
    let g = CK.byId[want] && CK.byId[want].par ? CK.byId[want] : recent || all.find(x => mineOf(x)) || all[0], nr = 0;
    const el = h(`<div class="panel f-db"><h2>${T('Geisterduell', 'Ghost Duel')}</h2><p>${T('Drei Runden gegen dich selbst. Wer zwei gewinnt, gewinnt das Duell.', 'Three rounds against yourself. Whoever wins two takes the duel.')}</p><label class="f-wahl"><span>${T('Spiel', 'Game')}</span><select class="txt">${all.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><div class="f-gegner"></div></div>`), sel = el.querySelector('select'), box = el.querySelector('.f-gegner');
    const draw = () => {
      const m = mineOf(g), my = ++nr; sel.value = g.id;
      box.replaceChildren(...GHOSTS.map((G, i) => { const b = h(`<button${m && i < 3 ? '' : ' disabled'}>${ghostSvg(i)}<span><b>${G.name}</b><small>${i < 3 ? m ? `${esc(CK.fmt(g, ghostVal(g, m.best, G.f[1])))}, ${G.what}` : T('Spiel erst eine Runde, dann gibt es deinen Geist.', 'Play one round first to get your ghost.') : T('Nur mit Verbindung zur Rangliste', 'Needs a connection to the leaderboard')}</small></span></button>`); if (i < 3) b.onclick = () => duel(g, i); return b; }));
      if (!m) box.prepend(h(`<a class="btn go" href="#${g.id}">${T(`${esc(g.name)} spielen`, `Play ${esc(g.name)}`)}</a>`));
      const B = CK.board; if (B && B.top) (async () => {
        try { if (!await B.ready || !B.online) return; const o = m ? m.o : CK.optsOf(g), l = await B.top(g.id, CK.variant(g, o), 5); if (my !== nr || !el.isConnected) return; const b = box.lastElementChild, sm = b.querySelector('small'), x = Array.isArray(l) && l.find(r => !r.me && Number(r.score) > 0);
          if (!x) { sm.textContent = T('Hier hat noch niemand anders einen Wert.', 'Nobody else has a score here yet.'); return; }
          sm.textContent = `${CK.fmt(g, Number(x.score))}, ${x.name || T('Ohne Namen', 'No name')}`; b.disabled = false; b.onclick = () => duel(g, 3, { o, best: Number(x.score), name: x.name }); } catch { /* ohne Netz bleibt der Knopf gesperrt */ }
      })();
    };
    sel.onchange = () => { g = CK.byId[sel.value]; draw(); }; draw(); return el;
  };
  CK.pages.modi = param => {
    const d = data(), el = h(`<section class="page f-modi"><h1>${T('Modi', 'Modes')}</h1><div class="f-two"><div class="panel night f-lr"><div><h2>${T('Lavalauf', 'Lava Run')}</h2><p>${T('Kurze Spiele am Stück, und unter dir steigt die Lava. Jedes Ziel liegt etwas höher als das davor. Schaffst du es deutlich, sinkt die Lava, verfehlst du es, steigt sie schnell. Bei 100 Metern ist Schluss.', 'Short games in a row while the lava rises below you. Every goal is a little higher than the last. Beat it clearly and the lava drops, miss it and the lava shoots up. At 100 metres it is over.')}</p>
      ${d.runBest || d.runPoints ? `<div class="f-zahlen"><div><b>${num(d.runBest)}</b>${T('Spiele, dein Rekord', 'games, your record')}</div><div><b>${num(d.runPoints)}</b>${T('Punkte, dein Rekord', 'points, your record')}</div></div>` : ''}<div class="acts"><button class="btn go big" data-run>${T('Loslaufen', 'Start running')}</button></div></div>${lavaPic(12, 34)}</div></div>
      <h2>${T('Gebietsprüfungen', 'Zone Trials')}</h2><p class="lead">${T('Bis zu fünf Spiele eines Gebiets hintereinander, am Ende steht eine Gesamtnote von E bis S.', 'Up to five games from one zone in a row, with an overall grade from E to S at the end.')}</p><div class="f-gebiete"></div></section>`);
    el.querySelector('[data-run]').onclick = run; el.querySelector('.f-two').append(duelBox(param));
    el.querySelector('.f-gebiete').append(...Object.keys(CK.zones).filter(z => trialGames(z).length).map(z => { const t = isObj(d.trials[z]) ? d.trials[z] : null, l = trialGames(z), b = h(`<button data-zone="${z}"><span class="f-stempel">${t ? GRADES[Math.min(5, Math.max(0, Number(t.grade) || 0))][1] : '?'}</span><b>${esc(CK.zones[z])}</b><small>${l.map(g => esc(g.name)).join(', ')}</small><em>${t ? T(`Bestes Ergebnis ${num(t.score * 100)} %`, `Best result ${num(t.score * 100)} %`) : T('Noch keine Note', 'No grade yet')}</em></button>`); b.onclick = () => trial(z); return b; }));
    if (CK.byId[param]) requestAnimationFrame(() => { const x = el.querySelector('.f-db'); if (x) x.scrollIntoView({ block: 'center' }); });
    return el;
  };
  CK.nav.push({ id: 'modi', name: T('Modi', 'Modes'), icon: 'swords', order: 15 });
  CK.homeBlocks.push({ order: 40, el: () => { const d = data(), e = h(`<div class="panel night f-hm" data-span="12"><div><h2>${T('Lavalauf', 'Lava Run')}</h2><p>${d.runBest ? T(`Kurze Spiele am Stück, die Lava steigt mit. Dein Rekord: ${num(d.runBest)} ${d.runBest === 1 ? 'Spiel' : 'Spiele'}.`, `Short games in a row while the lava rises. Your record: ${num(d.runBest)} ${d.runBest === 1 ? 'game' : 'games'}.`) : T('Kurze Spiele am Stück, die Lava steigt mit. Wie weit kommst du?', 'Short games in a row while the lava rises. How far can you get?')}</p></div><div class="acts"><button class="btn go">${T('Loslaufen', 'Start running')}</button><a class="btn" href="#modi">${T('Duelle und Prüfungen', 'Duels and trials')}</a></div></div>`); e.querySelector('button').onclick = run; return e; } });
  CK.modes = { run, duel, trial, trialGames, goalAt, riseOf, ghostVal, gradeOf, mineOf };

  CK.css(`
.f-ziel{display:grid;line-height:1.25;color:var(--mute);font-size:15px}.f-ziel b{color:var(--ink);font-size:19px}.f-stand{flex:1 1 200px;display:grid;gap:5px}.f-stand small{font-size:15px;color:var(--mute)}.f-duell{display:flex;gap:18px;flex-wrap:wrap}.f-duell i{font-style:normal;color:var(--acc);letter-spacing:3px}
.f-lava{position:relative;overflow:hidden;border-radius:24px 20px 26px 19px;background:linear-gradient(var(--sky1),var(--sky2));min-height:260px;aspect-ratio:10/13}.f-fels{position:absolute;inset:0;width:100%;height:100%;fill:var(--rock2)}.f-fels .kante{fill:var(--rock)}.f-ich{position:absolute;left:50%;top:0;height:20%;aspect-ratio:1;transform:translateX(-50%)}.f-ich svg{width:100%;height:100%;display:block}
.f-flut{position:absolute;inset:0;background:var(--lava);transform:translateY(var(--b));animation:f-steig 1.1s .25s ease-in-out backwards}.f-flut svg{position:absolute;left:0;bottom:calc(100% - 1px);width:200%;height:16px;fill:var(--lava)}@keyframes f-steig{from{transform:translateY(var(--a))}}.f-lava>b{position:absolute;left:12px;bottom:10px;background:var(--bar);color:var(--bari);border-radius:10px;padding:3px 11px;font:400 20px/1.3 var(--display)}
.f-run{display:grid;grid-template-columns:minmax(150px,240px) minmax(0,1fr);gap:clamp(18px,4vw,48px);text-align:left;align-items:center}.f-run>div:last-child{display:grid;gap:14px;justify-items:start}.f-run .acts{justify-content:start}.f-mid h2{font:400 clamp(28px,4.4vw,46px)/1.1 var(--display);margin:0}.f-next strong{display:block;margin-top:6px;color:var(--acc);font-size:18px}.f-neu{color:var(--acc)}
.f-zahlen{display:flex;gap:12px 32px;flex-wrap:wrap}.f-zahlen div{color:var(--mute)}.f-zahlen b{display:block;font:400 44px/1.1 var(--display);color:var(--acc)}
.f-gegen{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px 24px;align-items:center;width:min(100%,560px)}.f-gegen>strong{font:400 clamp(28px,5vw,48px)/1 var(--display);color:var(--acc);white-space:nowrap}.f-gegen>div{display:grid;justify-items:center;gap:4px;opacity:.6}.f-gegen .sieg{opacity:1}.f-gegen .f-kopf{width:104px;height:104px}.f-kopf svg{width:100%;height:100%}.f-gegen .sieg .f-kopf{animation:f-plopp .5s var(--ease)}.f-gegen b{font-size:21px}.f-gegen span{color:var(--mute);overflow-wrap:anywhere}
.f-note{font-size:clamp(90px,17vw,170px)!important;line-height:1!important;animation:f-stoss .6s var(--ease)}.f-noten{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.f-noten li{background:var(--deep);border-radius:13px;padding:8px 15px;display:flex;gap:12px}.f-noten b{color:var(--acc)}
.f-lr{display:grid;grid-template-columns:minmax(0,1fr) minmax(130px,210px);gap:28px;align-items:center}.f-lr>div:first-child{display:grid;gap:18px}.f-modi .panel h2{margin:0;font-size:34px}.f-lr .f-lava{min-height:0}
.f-db{display:grid;gap:14px}.f-wahl{display:flex;gap:12px;align-items:center}.f-wahl select{flex:1}.f-gegner{display:grid;gap:8px}.f-gegner button{border:0;display:flex;gap:14px;align-items:center;text-align:left;background:var(--deep);border-radius:18px 15px 19px 14px;padding:9px 16px;min-height:62px;transition:transform .15s var(--ease)}.f-gegner button:hover:enabled{background:var(--c3);color:var(--c3i);transform:translateX(5px)}.f-gegner button:hover:enabled small{color:inherit}.f-gegner button:disabled{cursor:default}.f-gegner button:disabled .f-geist{opacity:.4}.f-gegner b{display:block;line-height:1.2}.f-gegner small{color:var(--mute);font-size:15px;line-height:1.25;display:block;margin-top:2px}.f-geist{width:40px;height:44px;flex:none;overflow:visible}
.f-gebiete{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:18px}.f-gebiete button{border:0;text-align:left;background:var(--zone);color:var(--zonei);border-radius:26px 21px 28px 20px;padding:20px;display:grid;gap:6px;align-content:start;box-shadow:0 7px 0 var(--side);transition:transform .15s var(--ease)}.f-gebiete button:hover{transform:translateY(-4px)}.f-gebiete button:active{transform:translateY(4px)}.f-stempel{font:400 60px/1 var(--display);margin-bottom:8px}.f-gebiete b{font:400 21px/1.15 var(--display)}.f-gebiete small{font-size:15px;line-height:1.35}.f-gebiete em{font-style:normal;font-weight:700;font-size:15px;margin-top:6px}
.f-hm{display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}.f-hm h2{margin:0 0 4px}
@media(min-width:901px){.f-modi .f-two{align-items:stretch}.f-lr .f-lava{aspect-ratio:auto;height:100%;max-height:440px}}
@media(max-width:1000px){.f-gebiete{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.f-run{grid-template-columns:minmax(0,1fr);gap:16px}.f-run .f-lava{aspect-ratio:auto;height:150px;min-height:0;width:100%}.f-run .f-fels{left:25%;width:50%}.f-lr{grid-template-columns:minmax(0,1fr)}.f-lr .f-lava{display:none}.f-gebiete{gap:10px}.f-gebiete button{padding:15px 13px}.f-stempel{font-size:46px}.f-gebiete b{font-size:clamp(13px,4.1vw,18px);overflow-wrap:anywhere}.f-gegen .f-kopf{width:74px;height:74px}.f-gegen{gap:10px}}`);
}
