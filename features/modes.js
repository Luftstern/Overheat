/* Modi: Anstieg (Spiele in Folge gegen die steigende Front), Gegen dich (zwei von drei gegen den eigenen Rekord), Prüfung (Durchlauf je Fähigkeit mit Note).
   Baut auf CK.series aus daily.js auf. Eigene Daten: CK.S.data.modes = {runs, runBest, runPoints, duels, duelWins, duelBest, trialsDone, trials:{gebiet:{grade, score, at}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const data = () => { const d = P.store('modes'); for (const k of ['runs', 'runBest', 'runPoints', 'duels', 'duelWins', 'duelBest', 'trialsDone']) if (!(Number.isFinite(d[k]) && d[k] > 0)) d[k] = 0; if (!isObj(d.trials)) d.trials = {}; return d; };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const done = xp => { if (xp) CK.addXp(xp); CK.checkAch(); CK.save(); CK.header(); };
  const nextBox = (g, extra = '') => CK.spielVor(g, { titel: T('Als Nächstes', 'Up next'), extra });

  // Elemente der Reihe nach aufdecken (Auswertung in Runde, Chaos, Herausforderung). Gibt die Dauer zurück, bei „Ruhe“ 0.
  CK.nacheinander = (l, abstand = 320, ab = 0) => { l = [...l]; if (CK.calm() || document.hidden) return 0; l.forEach((e, i) => e.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0' }], { duration: 160, delay: ab + i * abstand, easing: 'ease-out', fill: 'backwards' })); return ab + l.length * abstand; };
  // Abstand zweier Werte in Worten: a ist deiner
  CK.abstand = (g, a, b, v) => { const x = CK.ratio(g, a, v), y = CK.ratio(g, b, v), p = y > 0 ? Math.abs(x / y - 1) * 100 : 0; if (!p || p > 999) return ''; const t = num(p, p < 1 ? 1 : 0); return x > y ? T(`${t} % besser`, `${t} % better`) : T(`${t} % dahinter`, `${t} % behind`); };

  /* ---------- Einsatz: eine ferngesteuerte Runde mit Rückweg ----------
     Für Kerne, Runde, Herausforderung und Chaos. CK.einsatz(id, {opts, seed, bar, frei, zurueck, beiBuehne(stage, ctx), start(), fertig({ok, score, q, text}) → Text, abbruch(gestartet)}).
     Nach der Runde steht kurz das Ergebnis auf der Bühne, dann geht es zur Adresse „zurueck“. Sie ersetzt die Adresse des Spiels, deshalb führt „Zurück“ im Browser nie in eine alte Runde. Kam die Runde von dieser Adresse, geht es im Verlauf zurück, sonst stünde sie dort nach jeder Runde einmal mehr.
     frei: die Runde zählt nicht für Rekorde, Rangliste, Aufgaben. Der Mantel um mount meldet sie dem Kern als ungültig und merkt sich den echten Wert.
     Jede normale Runde bekommt außerdem einen eigenen Startwert (CK.cur.saat), damit man sie als Herausforderung verschicken kann. */
  const saat = () => { let s = ''; while (s.length < 8) s += Math.floor(Math.random() * 36).toString(36); return s; };
  CK.saat = saat;
  CK.on('boot', () => {
    for (const g of CK.games) {
      const mount = g.mount; g.quelle = mount; g.mount = function (ctx) {
        const c = CK.cur, p = c && c.play; if (c) { if (p && p.seed !== undefined && p.seed !== null) c.saat = String(p.seed); else CK.seedRand(c.saat = saat()); }
        if (p && p.frei) { const ende = ctx.finish; ctx.finish = r => { p.roh = { ok: r.valid !== false && Number.isFinite(r.score), score: r.score }; ende({ ...r, valid: false }); }; }
        const x = mount.call(g, ctx); if (p && p.beiBuehne) try { p.beiBuehne(ctx.el.closest('.stage'), ctx); } catch (e) { console.error(e); } return x;
      };
    }
  });
  // Neu geladen mitten in einer solchen Runde: zurück zum Modus statt ins nackte Spiel.
  CK.on('boot', () => {
    const d = P.store('modes'), o = d.offen; delete d.offen; let neu = false; try { neu = performance.getEntriesByType('navigation')[0].type === 'reload'; } catch { }
    if (neu && isObj(o) && location.hash === '#' + o.id && /^#[a-z]+[\w./%~-]*$/i.test(o.zurueck)) try { history.replaceState(null, '', o.zurueck); } catch { }
  });
  // Solange ein Lauf offen ist, warten Aufstiegs-Fenster (siehe calmNow in progress.js).
  let seite = null; const halt = () => { const me = { stop() { if (CK.runActive === me) CK.runActive = null; P.flush(); } }; if (CK.runActive) CK.runActive.stop(); CK.runActive = me; return me; };
  CK.haltSeite = id => { seite = { id, me: halt() }; };
  CK.on('route', ({ id }) => { if (seite && seite.id !== id) { const s = seite; seite = null; s.me.stop(); } });
  CK.einsatz = (id, o) => {
    const g = CK.byId[id]; if (!g) return false; if (seite) { const s = seite; seite = null; s.me.stop(); } const me = halt(), vonDort = location.hash === o.zurueck; let st = 0; // 0 wartet, 1 läuft, 2 fertig
    const merke = x => { const d = P.store('modes'); if (x) d.offen = x; else delete d.offen; }; merke({ id, zurueck: o.zurueck });
    return CK.play(id, {
      opts: o.opts, seed: o.seed, noRestart: true, bar: o.bar, frei: !!o.frei, beiBuehne: o.beiBuehne,
      onStart() { if (st) return; st = 1; if (o.start) o.start(); },
      onFinish(r) {
        if (st === 2) return true; st = 2; merke(); CK.save(); const roh = r.play && r.play.roh || { ok: r.valid, score: r.score }, q = roh.ok ? CK.ratio(g, roh.score, r.variant) : 0, text = roh.ok ? CK.fmt(g, roh.score) : T('Zählt nicht', 'Does not count');
        const sub = o.fertig({ ok: roh.ok, score: roh.score, q, text, variant: r.variant, opts: r.opts }) || '', el = h(`<div class="f-kurz" role="status"><b class="zahl">${esc(text)}</b><span>${esc(sub)}</span></div>`);
        r.stage.append(el); document.body.classList.remove('playing');
        const heim = () => { if (el.isConnected) location.replace(o.zurueck); };
        setTimeout(() => { if (!el.isConnected) return; if (!vonDort) return heim(); history.back(); setTimeout(heim, 600); }, 1500); return true;
      },
      onQuit() { me.stop(); merke(); if (st < 2 && o.abbruch) o.abbruch(st === 1); }
    });
  };

  /* ---------- Anstieg ---------- */
  const TOP = 100, goalAt = i => .3 + .04 * i;              // Anteil am Richtwert: 30 %, 34 %, 38 % …
  // Geschafft: +5, dafür fällt die Front, je weiter du über dem Ziel liegst. Verfehlt: 25 bis 65.
  const riseOf = (hit, q, need) => hit ? 5 - Math.min(15, Math.max(0, Math.round((q / need - 1) * 30))) : 25 + Math.round(40 * (1 - Math.min(1, q / need)));
  // Verlauf der Front: eine Säule je Spiel, oben die Grenze. Die letzte läuft vom alten zum neuen Stand.
  const frontBild = (from, wege) => { const to = wege[wege.length - 1], l = wege.slice(-12), leer = Math.max(0, 8 - l.length); return `<div class="f-front${to >= 75 ? ' eng' : ''}"><div class="f-top"><span>${T('Front', 'Front')}</span><b><span class="f-hoehe">${to}</span> ${T('von', 'of')} ${TOP}</b></div><div class="f-saeulen" role="img" aria-label="${T(`Front nach jedem Spiel: ${l.join(', ')}`, `Front after each game: ${l.join(', ')}`)}">${l.map((v, i) => `<i${i === l.length - 1 ? ` class="jetzt" style="--a:${from}%;height:${v}%"` : ` style="height:${v}%"`}></i>`).join('')}${'<i></i>'.repeat(leer)}</div></div>`; };
  // Wie weit darf es danebengehen? Verfehlt kostet 25 bis 65.
  const gefahr = front => front + 25 >= TOP ? T('Verfehlst du dieses Ziel, ist der Lauf vorbei.', 'Miss this goal and the run is over.') : front + 65 >= TOP ? T('Ein klarer Fehlschlag beendet den Lauf.', 'A clear miss ends the run.') : '';
  const run = () => {
    const pool = CK.quickGames(); if (pool.length < 2) return; const list = [], wege = []; let front = 0, n = 0, points = 0, paid = false;
    const oldBest = data().runBest, oldPts = data().runPoints;
    const gameAt = i => { while (list.length <= i) { const m = mix(pool); if (list.length && m[0] === list[list.length - 1]) m.push(m.shift()); list.push(...m); } return list[i]; };
    const goal = i => { const g = gameAt(i), o = CK.fixedOpts(g); return { g, o, ...CK.goalOf(g, CK.variant(g, o), goalAt(i)) }; };
    const close = () => { if (paid) return 0; paid = true; const xp = Math.min(200, n * 10); done(xp); return xp; }; // genau eine Auszahlung je Lauf
    data().runs++; CK.save();
    CK.series({
      step: i => { const x = goal(i); return { id: x.g.id, opts: x.o }; },
      bar: i => h(`<div class="f-bar f-rb${front >= 75 ? ' eng' : ''}"><strong>${T('Anstieg', 'Climb')}</strong><span class="f-ziel">${T('Spiel', 'Game')} ${i + 1}<b>${T('Ziel', 'Goal')}: ${esc(goal(i).text)}</b></span>${CK.modusSkala(front / TOP, T(`Front bei ${front} von ${TOP}`, `Front at ${front} of ${TOP}`))}</div>`),
      result: (i, r) => {
        const x = goal(i), hit = r.valid && x.hit(r.score), before = front, q = r.valid ? r.ratio : 0; front = Math.max(0, Math.min(TOP, front + riseOf(hit, q, goalAt(i)))); wege.push(front);
        const last = front >= TOP; points += Math.round(100 * Math.min(1.5, q));
        const d = data(); if (!last) n++; d.runBest = Math.max(d.runBest, n); d.runPoints = Math.max(d.runPoints, points); P.bump('run', n, undefined, true);
        const xp = last ? close() : (CK.checkAch(), CK.save(), 0), y = last ? null : goal(i + 1), diff = front - before;
        const word = last ? T('Die Front hat dich', 'The front got you') : hit ? T('Geschafft', 'Made it') : T('Verfehlt', 'Missed');
        const move = diff > 0 ? T(`Die Front steigt um ${diff}.`, `The front rises by ${diff}.`) : diff < 0 ? T(`Die Front fällt um ${-diff}.`, `The front drops by ${-diff}.`) : T('Die Front bleibt stehen.', 'The front holds.');
        const warn = last ? '' : gefahr(front), jagd = last || !oldBest ? '' : n > oldBest ? T(`Neuer Rekord: ${num(n)} Spiele.`, `New record: ${num(n)} games.`) : oldBest - n < 3 ? T(`Noch ${oldBest - n + 1} bis zum neuen Rekord.`, `${oldBest - n + 1} more for a new record.`) : '';
        const rec = last && n > oldBest && oldBest ? T('Neuer Rekord', 'New record') : last && points > oldPts && oldPts ? T('So viele Punkte hattest du noch nie', 'Your most points ever') : '';
        const el = h(`<div class="f-mid f-run"><h2>${word}</h2><p>${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}, ${T('Ziel war', 'goal was')} ${esc(x.text)}. ${move}</p>${frontBild(before, wege)}${warn || jagd ? `<p>${jagd ? `<strong${n > oldBest ? ' class="f-neu"' : ''}>${jagd}</strong> ` : ''}${warn ? `<strong class="f-warn">${warn}</strong>` : ''}</p>` : ''}
          ${last ? `<table class="table f-bilanz"><thead><tr><th></th><th class="n">${T('Dieser Lauf', 'This run')}</th><th class="n">${T('Rekord', 'Record')}</th></tr></thead><tbody><tr><td>${T('Spiele überstanden', 'Games survived')}</td><td class="n">${num(n)}</td><td class="n">${num(data().runBest)}</td></tr><tr><td>${T('Punkte', 'Points')}</td><td class="n">${num(points)}</td><td class="n">${num(data().runPoints)}</td></tr></tbody></table>${rec || xp ? `<p class="mute">${rec ? `<strong class="f-neu">${rec}.</strong> ` : ''}${xp ? `+${xp} ${HEAT}` : ''}</p>` : ''}` : nextBox(y.g, `<strong>${T('Ziel', 'Goal')}: ${esc(y.text)}</strong>`)}
          <div class="acts">${last ? `<button class="btn go" data-again>${T('Neuer Lauf', 'New run')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a>` : `<button class="btn go" data-next>${T('Weiter', 'Next')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = run; requestAnimationFrame(() => CK.fx.count(el.querySelector('.f-hoehe'), before, front, 500, Math.round)); if (last) CK.sound('erupt', .8); else CK.sound(hit ? 'win' : 'error');
        return { el, last };
      },
      quit: () => { const xp = close(); if (n) CK.toast(T(`Anstieg beendet: ${num(n)} ${n === 1 ? 'Spiel' : 'Spiele'} überstanden (+${xp} ${HEAT})`, `Climb over: ${num(n)} ${n === 1 ? 'game' : 'games'} survived (+${xp} ${HEAT})`)); }
    });
  };

  /* ---------- Gegen dich ---------- */
  // Der Gegner spielt einen festen Anteil deines Rekords, vorher sichtbar. Der dritte ist der Rekord selbst.
  const GHOSTS = [
    { id: 'muede', name: T('Schwacher Tag', 'Off day'), f: [.72, .78, .75], xp: 30, what: T('etwa drei Viertel deines Rekords', 'about three quarters of your record') },
    { id: 'wach', name: T('Guter Tag', 'Good day'), f: [.87, .93, .9], xp: 45, what: T('knapp unter deinem Rekord', 'just below your record') },
    { id: 'best', name: T('Dein Rekord', 'Your record'), f: [1, 1, 1], xp: 70, what: T('genau dein bester Wert', 'exactly your best score') },
    { id: 'insel', name: T('Bester der Rangliste', 'Leaderboard best'), f: [1, 1, 1], xp: 90, what: T('der beste Wert der Rangliste', 'the best score on the leaderboard') }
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
  const duel = (g, kind, foe) => {
    const G = GHOSTS[kind], F = foe || mineOf(g); if (!F) return CK.go(g.id); let me = 0, it = 0, paid = false; const siege = [], stiche = () => `<ol class="f-stiche" aria-hidden="true">${[0, 1, 2].map(k => `<li class="${k >= siege.length ? '' : siege[k] ? 'du' : 'er'}"></li>`).join('')}</ol>`, vals = G.f.map(f => ghostVal(g, F.best, f)), name = foe && foe.name ? foe.name : G.name;
    CK.series({
      step: () => ({ id: g.id, opts: F.o }),
      bar: i => h(`<div class="f-bar"><strong>${T('Gegen dich', 'Against yourself')}</strong><span class="f-ziel">${T('Runde', 'Round')} ${i + 1}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(g, vals[i]))}</b></span><span class="f-duell">${T('Du', 'You')} <b>${me} : ${it}</b> ${esc(name)}</span></div>`),
      result: (i, r) => {
        // Einstellen reicht nicht: Gleichstand geht an den Gegner.
        const win = r.valid && CK.better(g, r.score, vals[i]); win ? me++ : it++; const last = me === 2 || it === 2, won = me === 2; let xp = 0;
        if (last && !paid) { paid = true; const d = data(); d.duels++; if (won) { d.duelWins++; if (kind >= 2) d.duelBest++; xp = G.xp; } done(xp); }
        siege.push(win); const weit = r.valid ? CK.abstand(g, r.score, vals[i], r.variant) : ''; const paar = [r.valid ? r.score : 0, vals[i]], q = paar.map((v, k) => k || r.valid ? CK.ratio(g, v, r.variant) : 0), max = Math.max(...q, 1e-6), bk = (k, wer, t) => `<li class="${(k ? !win : win) ? 'sieg' : ''}"><span>${wer}</span><i class="bar"><i style="--a:0%;width:${(q[k] / max * 100).toFixed(1)}%"></i></i><b>${t}</b></li>`;
        const el = h(`<div class="f-mid">${stiche()}<h2>${last ? won ? T('Gewonnen', 'You win') : T(`${esc(name)} gewinnt`, `${esc(name)} wins`) : win ? T('Runde für dich', 'Round to you') : T('Runde verloren', 'Round lost')}, ${me} : ${it}</h2>
          <ul class="f-gegen">${bk(0, T('Du', 'You'), r.valid ? esc(CK.fmt(g, r.score)) : '–')}${bk(1, esc(name), esc(CK.fmt(g, vals[i])))}</ul>${weit ? `<p>${T(`Diese Runde: ${weit}.`, `This round: ${weit}.`)}</p>` : ''}
          ${last ? xp ? `<p class="mute">+${xp} ${HEAT}</p>` : '' : `<p>${T('Nächste Runde zu schlagen', 'To beat next round')}: <b>${esc(CK.fmt(g, vals[i + 1]))}</b></p>`}
          <div class="acts">${last ? `<button class="btn go" data-again>${T('Noch einmal', 'Try again')}</button><a class="btn ghost" href="#modi/${g.id}">${T('Anderer Gegner', 'Another opponent')}</a>` : `<button class="btn go" data-next>${T('Nächste Runde', 'Next round')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => duel(g, kind, foe); CK.sound(win ? 'win' : 'end');
        return { el, last };
      },
      quit: () => { if (me + it) CK.toast(T('Duell abgebrochen, es zählt nicht.', 'Duel left, it does not count.')); }
    });
  };

  /* ---------- Prüfung ---------- */
  const GRADES = [[0, 'E'], [.25, 'D'], [.5, 'C'], [.75, 'B'], [1, 'A'], [1.25, 'S']], gradeOf = q => { let i = 0; while (GRADES[i + 1] && q >= GRADES[i + 1][0] - 1e-9) i++; return i; };
  // Notenleiter E bis S, erreicht ist gefüllt; der Strich zeigt, wie weit es zur nächsten Note ist
  const leiter = q => { const k = gradeOf(q); return `<ol class="f-leiter" aria-hidden="true">${GRADES.map(([ab, n], i) => { const bis = GRADES[i + 1] ? GRADES[i + 1][0] : 1.5, v = Math.max(0, Math.min(1, (q - ab) / (bis - ab))); return `<li class="${i === k ? 'jetzt' : i < k ? 'da' : ''}"><i class="bar"><i style="--a:0%;width:${(v * 100).toFixed(0)}%"></i></i><span>${n}</span></li>`; }).join('')}</ol>`; };
  const trialGames = z => CK.games.filter(g => g.par && g.group === z).sort((a, b) => (CK.quickGames().includes(b) - CK.quickGames().includes(a)) || (a.id < b.id ? -1 : 1)).slice(0, 5);
  const trial = z => {
    const list = trialGames(z), qs = []; if (!list.length) return; let paid = false;
    CK.series({
      step: i => list[i] && { id: list[i].id, opts: CK.fixedOpts(list[i]) },
      bar: i => h(`<div class="f-bar"><strong>${T('Prüfung', 'Trial')}: ${esc(CK.zones[z])}</strong><ol class="f-dots">${list.map((g, k) => `<li class="${k < qs.length ? 'done' : k === i ? 'now' : ''}"><b>${esc(g.name)}</b><small>${k < qs.length ? `${T('Note', 'Grade')} ${GRADES[gradeOf(qs[k])][1]}` : k === i ? T('Jetzt', 'Now') : T('Kommt noch', 'To come')}</small></li>`).join('')}</ol></div>`),
      result: (i, r) => {
        const q = r.valid ? Math.min(1.5, r.ratio) : 0; qs.push(q); const last = i === list.length - 1, k = gradeOf(q); let note = q, foot = '', big = GRADES[k][1], better = false;
        if (last) {
          const avg = qs.reduce((a, b) => a + b, 0) / qs.length, all = gradeOf(avg), d = data(), old = isObj(d.trials[z]) ? d.trials[z] : null, was = old ? Number(old.grade) || 0 : -1; big = GRADES[all][1]; let xp = 0;
          if (!paid) { paid = true; better = all > was; d.trialsDone++; if (!old || avg > (Number(old.score) || 0)) d.trials[z] = { grade: all, score: +avg.toFixed(3), at: Date.now() }; xp = 30 + (better ? 25 * (all - Math.max(0, was)) : 0); done(xp); }
          const nx = GRADES[all + 1], tief = qs.indexOf(Math.min(...qs)); note = avg;
          foot = `<table class="table f-bilanz"><thead><tr><th>${T('Spiel', 'Game')}</th><th class="n">${T('Vom Richtwert', 'Of the target')}</th><th class="n">${T('Note', 'Grade')}</th></tr></thead><tbody>${list.map((g, j) => `<tr><td>${esc(g.name)}</td><td class="n">${num(qs[j] * 100)} %</td><td class="n">${GRADES[gradeOf(qs[j])][1]}</td></tr>`).join('')}</tbody></table><p class="mute">${T(`Im Schnitt ${num(avg * 100)} % vom Richtwert.`, `${num(avg * 100)} % of the target on average.`)} ${nx ? T(`Note ${nx[1]} gibt es ab ${num(nx[0] * 100)} %.`, `Grade ${nx[1]} starts at ${num(nx[0] * 100)} %.`) : T('Das ist die höchste Note.', 'That is the top grade.')} ${nx ? T(`Am meisten fehlt dir in ${esc(list[tief].name)}.`, `You are furthest off in ${esc(list[tief].name)}.`) : ''} +${xp} ${HEAT}</p>${better && was >= 0 ? `<p class="f-neu"><b>${T(`Besser als deine alte Note ${GRADES[was][1]}.`, `Better than your old grade ${GRADES[was][1]}.`)}</b></p>` : ''}`;
        }
        const el = h(`<div class="f-mid"><h2>${last ? `${T('Prüfung', 'Trial')} ${esc(CK.zones[z])}` : `${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}`}</h2>${CK.modusWert(big, last ? T('Gesamtnote', 'Overall grade') : T(`Note, ${num(q * 100)} % vom Richtwert`, `grade, ${num(q * 100)} % of the target`))}${leiter(note)}${last ? foot : nextBox(list[i + 1])}
          <div class="acts">${last ? `<button class="btn go" data-again>${T('Noch einmal', 'Try again')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a>` : `<button class="btn go" data-next>${T('Weiter', 'Next')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => trial(z); CK.sound(k > 2 ? 'win' : 'end');
        return { el, last };
      },
      quit: () => { if (qs.length) CK.toast(T('Prüfung abgebrochen. Eine Note gibt es nur für einen ganzen Durchlauf.', 'Trial left. You only get a grade for a full run.')); }
    });
  };

  /* ---------- Seite ---------- */
  const duelBox = want => {
    const all = CK.games.filter(g => g.par).sort((a, b) => a.name.localeCompare(b.name, CK.lang)), recent = CK.recentGames ? CK.recentGames().find(g => g.par && mineOf(g)) : null;
    let g = CK.byId[want] && CK.byId[want].par ? CK.byId[want] : recent || all.find(x => mineOf(x)) || all[0], nr = 0;
    const el = h(`<section class="f-db"><h2>${T('Gegen dich', 'Against yourself')}</h2><p class="mute">${T('Bis zu drei Runden gegen deine eigenen Werte. Wer zwei gewinnt, gewinnt.', 'Up to three rounds against your own scores. Whoever takes two wins.')}</p><label class="f-wahl"><span>${T('Spiel', 'Game')}</span><select class="txt">${CK.gruppen().map(x => `<optgroup label="${esc(x.name)}">${x.games.filter(g => g.par).map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select><span class="f-erst"></span></label>
      <table class="table f-gegner"><thead><tr><th>${T('Gegner', 'Opponent')}</th><th>${T('Er spielt', 'Plays at')}</th><th>${T('Zu schlagen', 'To beat')}</th><th></th></tr></thead><tbody></tbody></table></section>`), sel = el.querySelector('select'), box = el.querySelector('tbody'), erst = el.querySelector('.f-erst');
    const draw = () => {
      const m = mineOf(g), my = ++nr; sel.value = g.id;
      const kann = i => m && i < 3; erst.innerHTML = m ? T(`Dein Rekord: ${esc(CK.fmt(g, m.best))}`, `Your record: ${esc(CK.fmt(g, m.best))}`) : `${T('Hier hast du noch keinen Rekord.', 'You have no record here yet.')} <a href="#${g.id}">${T(`${esc(g.name)} spielen`, `Play ${esc(g.name)}`)}</a>`;
      box.innerHTML = GHOSTS.map((G, i) => `<tr><td>${G.name}</td><td class="mute">${G.what}</td><td data-wert>${kann(i) ? esc(CK.fmt(g, ghostVal(g, m.best, G.f[1]))) : i < 3 ? '–' : `<span class="mute">${T('ohne Verbindung', 'no connection')}</span>`}</td><td class="n"><button class="btn small"${kann(i) ? '' : ' disabled'} aria-label="${T(`Gegen ${G.name} spielen`, `Play against ${G.name}`)}">${T('Starten', 'Start')}</button></td></tr>`).join('');
      box.querySelectorAll('button').forEach((b, i) => { if (i < 3) b.onclick = () => duel(g, i); });
      const B = CK.board; if (B && B.top) (async () => {
        try { if (!await B.ready || !B.online) return; const o = m ? m.o : CK.optsOf(g), l = await B.top(g.id, CK.variant(g, o), 5); if (my !== nr || !el.isConnected) return; const b = box.lastElementChild.querySelector('button'), sm = box.lastElementChild.querySelector('[data-wert]'), x = Array.isArray(l) && l.find(r => !r.me && Number(r.score) > 0);
          if (!x) { sm.textContent = T('noch niemand', 'nobody yet'); return; }
          sm.textContent = `${CK.fmt(g, Number(x.score))}, ${x.name || T('Ohne Namen', 'No name')}`; b.disabled = false; b.onclick = () => duel(g, 3, { o, best: Number(x.score), name: x.name }); } catch { /* ohne Netz bleibt der Knopf gesperrt */ }
      })();
    };
    sel.onchange = () => { g = CK.byId[sel.value]; draw(); }; draw(); return el;
  };
  CK.pages.modi = param => {
    const d = data(), W = CK.waechter, w = W && W.data(), k = w && w.kampf && !w.kampf.ende ? w.kampf : null, siege = W ? W.BOSSE.filter(b => W.sieg(b.id)).length : 0, C = CK.chaos, cd = C && C.data(), pd = CK.party && CK.party.data(), pr = pd && pd.p && pd.p.zeig !== 'podest', cl = cd && cd.c && !cd.c.ende;
    const D = CK.daily, tag = D && D.entry(CK.day()), noten = Object.values(d.trials).filter(isObj).length, zonen = Object.keys(CK.zones).filter(z => trialGames(z).length), start = T('Starten', 'Start'), weiter = T('Weiter', 'Continue'), wahl = T('Auswählen', 'Choose'), keiner = T('noch kein Lauf', 'no run yet');
    const link = (ziel, text, an) => `<a class="btn small${an ? ' go' : ''}" href="#${ziel}">${text}</a>`;
    // Eine Zeile je Modus: Name, was passiert, dein Stand, Knopf, offen (heute noch offen oder angefangen: steht oben), Fortschritt 0..1. Läuft etwas, trägt der Knopf die Akzentfarbe.
    const zeilen = [
      D && ['tag', T('Tageslauf', 'Daily Run'), T('Drei Spiele am Tag, für alle dieselben. Ein Versuch, eigene Rangliste.', 'Three games a day, the same for everyone. One attempt, its own leaderboard.'), tag && tag.done ? T(`heute ${num(tag.total)} Punkte`, `${num(tag.total)} points today`) : tag && tag.p.length ? T(`heute ${tag.p.length} von 3 Spielen`, `${tag.p.length} of 3 games today`) : T('heute offen', 'open today'), link('daily', tag && tag.p.length && !tag.done ? weiter : T('Ansehen', 'View'), tag && tag.p.length && !tag.done), !(tag && tag.done), tag && tag.p.length ? tag.p.length / 3 : 0],
      ['anstieg', T('Anstieg', 'Climb'), T('Ein kurzes Spiel nach dem anderen, die Ziele werden höher. Verfehlst du sie, steigt die Front. Bei 100 ist Schluss.', 'One short game after another with rising goals. Miss them and the front rises. At 100 it is over.'), d.runBest || d.runPoints ? T(`${num(d.runBest)} ${d.runBest === 1 ? 'Spiel' : 'Spiele'} überstanden`, `${num(d.runBest)} ${d.runBest === 1 ? 'game' : 'games'} survived`) : keiner, `<button class="btn small" data-run>${start}</button>`],
      W && ['kerne', T('Fünf Kerne', 'Five Cores'), T('Fünf Gegner nacheinander. Du wählst Aufgaben und besiegst sie mit erreichten Zielen, jeder hat eine eigene Regel.', 'Five opponents in a row. You pick tasks and beat them by reaching goals, and each has its own rule.'), k ? T(`${esc(W.boss(k.b).name)}: ${k.max - k.hp} von ${k.max}`, `${esc(W.boss(k.b).name)}: ${k.max - k.hp} of ${k.max}`) : T(`${siege} von 5 besiegt`, `${siege} of 5 beaten`), link(`waechter${k ? '/kampf' : ''}`, k ? weiter : T('Ansehen', 'View'), k), !!k, k ? 1 - k.hp / k.max : siege / 5],
      C && ['chaos', T('Chaos', 'Chaos'), T('Fünf Runden, jede mit einer Störung: gespiegelt, kopfüber, fast dunkel.', 'Five rounds, each with a disturbance: mirrored, upside down, almost dark.'), cl ? T(`Runde ${cd.c.punkte.length + 1} von 5`, `Round ${cd.c.punkte.length + 1} of 5`) : cd.best ? T(`${num(cd.best)} Punkte`, `${num(cd.best)} points`) : keiner, link('chaos', cl ? weiter : T('Ansehen', 'View'), cl), !!cl, cl ? cd.c.punkte.length / 5 : 0],
      ['pruefung', T('Prüfungen', 'Trials'), T('Fünf Spiele zu einer Fähigkeit, am Ende eine Note von E bis S.', 'Five games on one skill, with a grade from E to S at the end.'), T(`${noten} von ${zonen.length} abgelegt`, `${noten} of ${zonen.length} taken`), `<button class="btn small" data-zu=".f-pruef">${wahl}</button>`, false, noten / zonen.length],
      ['gegen', T('Gegen dich', 'Against yourself'), T('Ein Duell gegen deinen eigenen Rekord, bis zu drei Runden.', 'A duel against your own record, up to three rounds.'), d.duels ? T(`${num(d.duelWins)} von ${num(d.duels)} gewonnen`, `${num(d.duelWins)} of ${num(d.duels)} won`) : T('noch kein Duell', 'no duel yet'), `<button class="btn small" data-zu=".f-db">${wahl}</button>`],
      CK.party && ['party', T('Runde', 'Party'), T('Zwei bis vier Leute an einem Gerät spielen nacheinander dieselben Aufgaben.', 'Two to four people on one device take turns at the same tasks.'), pr ? T(`Spiel ${pd.p.rund + 1} von ${pd.p.spiele.length}`, `Game ${pd.p.rund + 1} of ${pd.p.spiele.length}`) : pd.gespielt ? T(`${num(pd.gespielt)} gespielt`, `${num(pd.gespielt)} played`) : T('noch nie gespielt', 'never played'), link('party', pr ? weiter : T('Ansehen', 'View'), pr), !!pr, pr ? pd.p.rund / pd.p.spiele.length : 0],
      CK.duellLink && ['link', T('Herausforderung', 'Challenge'), T('Schick einem Freund genau deine Aufgabe. Den Link gibt es nach jeder Runde im Ergebnis.', 'Send a friend exactly your task. You get the link in the result of every round.'), T(`${num(CK.S.data.duell && CK.S.data.duell.gesendet || 0)} verschickt`, `${num(CK.S.data.duell && CK.S.data.duell.gesendet || 0)} sent`), link('spiele', T('Spiel wählen', 'Pick a game'))]
    ].filter(Boolean), offen = zeilen.filter(z => z[5]);
    const liste = l => `<table class="table m-liste"><thead><tr><th>${T('Modus', 'Mode')}</th><th>${T('Was passiert', 'What happens')}</th><th>${T('Dein Stand', 'Your progress')}</th><th></th></tr></thead><tbody>${l.map(([id, name, was, stand, knopf, , teil]) => `<tr class="m-${id}"><td>${name}</td><td>${was}</td><td>${stand}${teil ? `<div class="bar"><i style="width:${(teil * 100).toFixed(0)}%"></i></div>` : ''}</td><td class="n">${knopf}</td></tr>`).join('')}</tbody></table>`;
    const el = h(`<section class="page f-modi"><h1>${T('Modi', 'Modes')}</h1>
      ${offen.length ? `<h2>${T('Gerade offen', 'Open right now')}</h2>${liste(offen)}<h2>${T('Neu anfangen', 'Start something new')}</h2>` : ''}${liste(zeilen.filter(z => !z[5]))}
      <section class="f-pruef"><h2>${T('Prüfungen', 'Trials')}</h2><p class="mute">${T('Jede Prüfung misst eine Fähigkeit mit fünf Spielen am Stück. Die Note richtet sich nach dem Durchschnitt: C ab 50 % vom Richtwert, A ab 100 %, S ab 125 %.', 'Each trial measures one skill with five games in a row. The grade follows the average: C from 50 % of the target, A from 100 %, S from 125 %.')}</p>
      <table class="table f-gebiete"><thead><tr><th>${T('Fähigkeit', 'Skill')}</th><th>${T('Spiele', 'Games')}</th><th class="n">${T('Schnitt', 'Average')}</th><th class="n">${T('Note', 'Grade')}</th><th></th></tr></thead><tbody>${zonen.map(z => { const t = isObj(d.trials[z]) ? d.trials[z] : null, n = t ? Math.min(5, Math.max(0, Number(t.grade) || 0)) : 0;
        return `<tr data-zone="${z}"><td>${esc(CK.zones[z])}</td><td>${trialGames(z).map(g => esc(g.name)).join(', ')}</td><td class="n">${t ? `${num(t.score * 100)} %` : ''}</td><td class="n f-stempel">${t ? GRADES[n][1] : '–'}</td><td class="n"><button class="btn small" aria-label="${T('Prüfung', 'Trial')} ${esc(CK.zones[z])}">${t ? T('Noch einmal', 'Again') : start}</button></td></tr>`; }).join('')}</tbody></table></section></section>`);
    el.append(duelBox(param)); el.querySelector('[data-run]').onclick = run; el.querySelectorAll('.f-gebiete [data-zone] button').forEach(b => { b.onclick = () => trial(b.closest('tr').dataset.zone); });
    const zu = q => { const x = el.querySelector(q), f = x.querySelector('select,button:enabled'); x.scrollIntoView({ block: 'start', behavior: CK.calm() ? 'auto' : 'smooth' }); if (f) f.focus({ preventScroll: true }); };
    el.querySelectorAll('[data-zu]').forEach(b => { b.onclick = () => zu(b.dataset.zu); }); if (CK.byId[param]) requestAnimationFrame(() => { if (el.isConnected) el.querySelector('.f-db').scrollIntoView({ block: 'start' }); });
    return el;
  };
  CK.nav.push({ id: 'modi', name: T('Modi', 'Modes'), icon: 'swords', order: 15 });
  CK.modes = { run, duel, trial, trialGames, goalAt, riseOf, ghostVal, gradeOf, mineOf };

  CK.css(`
.f-kurz{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px;background:var(--bg);animation:blende .12s}.f-kurz span{font-size:17px;color:var(--mute)}
.f-ziel{display:flex;flex-wrap:wrap;gap:0 14px;color:var(--mute)}.f-ziel b{color:var(--ink)}.f-duell{margin-left:auto;color:var(--mute)}.f-duell b{color:var(--ink);margin:0 6px;font-variant-numeric:tabular-nums}
.f-front{width:100%;display:grid;gap:8px;font-variant-numeric:tabular-nums}.f-saeulen{display:flex;align-items:flex-end;gap:4px;height:120px;border-top:2px solid var(--ink);background:var(--feld)}.f-saeulen i{flex:1;background:var(--mute)}.f-saeulen [style]{min-height:3px}.f-saeulen .jetzt{background:var(--acc);animation:f-hoch .5s ease-out}@keyframes f-hoch{from{height:var(--a)}}.eng .f-hoehe,.f-rb.eng small{color:var(--acc)}.f-rb .bar{height:10px}
@keyframes f-fuell{from{width:var(--a)}}.f-neu{color:var(--acc)}.f-warn{color:var(--ink)}
.f-stiche{list-style:none;margin:0;padding:0;display:flex;gap:6px}.f-stiche li{width:36px;height:8px;border-radius:2px;background:var(--line)}.f-stiche .du{background:var(--acc)}.f-stiche .er{background:var(--mute)}.f-gegen .bar i{animation:f-fuell .4s ease-out}
.f-leiter{list-style:none;margin:0;padding:0;width:100%;display:grid;grid-template-columns:repeat(6,1fr);gap:4px;color:var(--mute)}.f-leiter li{display:grid;gap:6px}.f-leiter .bar{height:10px}.f-leiter .jetzt{color:var(--acc);font-weight:500}.f-leiter .jetzt .bar i{animation:f-fuell .4s ease-out}.f-leiter .da{color:var(--ink)}
.f-bilanz td:first-child{color:var(--mute)}
.f-gegen{list-style:none;margin:0;padding:0;width:100%;display:grid;gap:10px}.f-gegen li{display:grid;grid-template-columns:minmax(80px,170px) minmax(0,1fr) auto;gap:6px 18px;align-items:center;color:var(--mute)}.f-gegen li>span{overflow-wrap:anywhere}.f-gegen .bar{height:8px}.f-gegen b{font-size:18px;min-width:5ch;text-align:right;font-variant-numeric:tabular-nums}.f-gegen .sieg{color:var(--ink)}.f-gegen li:not(.sieg) .bar i{background:var(--mute)}
.f-modi>section{scroll-margin-top:16px}.f-modi .table{margin-top:14px}.f-modi .table td{color:var(--mute);vertical-align:middle}.f-modi .table td:first-child,.f-modi .f-stempel{color:var(--ink);font-weight:500}.f-modi .f-stempel{font-size:18px}.f-modi>section>p{max-width:76ch}.f-modi .table .n{white-space:nowrap}
.m-liste td:first-child{width:17%}.m-liste td:nth-child(2){width:48%}.m-liste .bar{max-width:180px;margin-top:8px;height:6px}.m-liste+h2{margin-top:36px}.m-liste td:nth-child(3){width:21%;color:var(--ink)!important}.f-gebiete td:first-child{width:17%}.f-gegner td:first-child{width:24%}.f-gegner [data-wert]{color:var(--ink)!important;font-variant-numeric:tabular-nums}
.f-wahl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:8px;color:var(--mute)}.f-wahl select{min-width:200px}.f-erst a{color:var(--acc)}
@media(max-width:760px){.f-modi thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.f-modi .table,.f-modi tbody{display:block}.f-modi tbody tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.f-modi .table td{display:block;width:auto;padding:0;border:0;font-size:15px}.f-modi .table td:first-child{grid-row:1;grid-column:1;font-size:16px}.f-modi .table td:last-child{grid-row:1/4;grid-column:2;align-self:start}
.m-liste td:nth-child(2),.m-liste td:nth-child(3),.f-gebiete td:nth-child(2),.f-gegner td:nth-child(2),.f-gegner td:nth-child(3){grid-column:1}.f-gebiete tbody tr{grid-template-columns:minmax(0,1fr) auto auto}.f-gebiete td:nth-child(2){grid-row:2;grid-column:1/3}.f-gebiete td:nth-child(3){display:none!important}.f-gebiete .f-stempel{grid-row:1;grid-column:2}.f-gebiete td:last-child{grid-row:1/3!important;grid-column:3!important}.f-wahl select{flex:1}.f-erst{flex-basis:100%}}
@media(max-width:560px){.f-gegen li{grid-template-columns:minmax(0,1fr) auto}.f-gegen .bar{grid-row:2;grid-column:1/-1}.f-duell{margin-left:0}}
`);
}
