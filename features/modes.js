/* Modi: Anstieg (Spiele in Folge gegen die steigende Front), Gegen dich (zwei von drei gegen den eigenen Rekord), Prüfung (Durchlauf je Fähigkeit mit Note).
   Baut auf CK.series aus daily.js auf. Eigene Daten: CK.S.data.modes = {runs, runBest, runPoints, duels, duelWins, duelBest, trialsDone, trials:{gebiet:{grade, score, at}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const data = () => { const d = P.store('modes'); for (const k of ['runs', 'runBest', 'runPoints', 'duels', 'duelWins', 'duelBest', 'trialsDone']) if (!(Number.isFinite(d[k]) && d[k] > 0)) d[k] = 0; if (!isObj(d.trials)) d.trials = {}; return d; };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const done = xp => { if (xp) CK.addXp(xp); CK.checkAch(); CK.save(); CK.header(); };
  const nextBox = (g, titel, extra = '') => CK.spielVor(g, { titel, extra: `${extra}<div class="acts"><button class="btn go" data-next>${T('Weiter', 'Next')}</button></div>` });
  // Ein Zwischenbildschirm: links das Ergebnis der Runde, rechts die Ansage (nächstes Spiel oder Schluss)
  const mitte = (ruf, gut, links, rechts, cls = '') => h(`<div class="f-mid ${cls}"><div class="f-jetzt"><p class="f-ruf${gut ? ' gut' : ''}"><span>${ruf}</span></p>${links}</div>${rechts}</div>`);
  const zahlVon = r => r.valid ? esc(CK.fmt(r.g, r.score)) : '–';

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
        const sub = o.fertig({ ok: roh.ok, score: roh.score, q, text, variant: r.variant, opts: r.opts }) || '', el = h(`<div class="f-kurz" role="status" style="--l:${Math.max(3, text.length)}"><b>${esc(text)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`);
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
  const frontBild = (from, wege) => { const to = wege[wege.length - 1], l = wege.slice(-12), leer = Math.max(0, 8 - l.length); return `<div class="f-front"><div class="f-fz"><span>${T('Front', 'Front')}</span><b>${to}</b><small>${T('von', 'of')} ${TOP}</small>${to !== from ? `<em>${to > from ? '+' : '−'}${Math.abs(to - from)}</em>` : ''}</div><div class="f-saeulen" role="img" aria-label="${T(`Front nach jedem Spiel: ${l.join(', ')}`, `Front after each game: ${l.join(', ')}`)}">${l.map((v, i) => `<i${i === l.length - 1 ? ` class="jetzt" style="--a:${from}%;height:${v}%"` : ` style="height:${v}%"`}></i>`).join('')}${'<i></i>'.repeat(leer)}</div></div>`; };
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
        const warn = last ? '' : gefahr(front), jagd = last || !oldBest ? '' : n > oldBest ? T(`Neuer Rekord: ${num(n)} Spiele.`, `New record: ${num(n)} games.`) : oldBest - n < 3 ? T(`Noch ${oldBest - n + 1} bis zum neuen Rekord.`, `${oldBest - n + 1} more for a new record.`) : '';
        const rec = last && n > oldBest && oldBest ? T('Neuer Rekord', 'New record') : last && points > oldPts && oldPts ? T('So viele Punkte hattest du noch nie', 'Your most points ever') : '', bn = Math.max(1, data().runBest), bp = Math.max(1, data().runPoints);
        const el = mitte(hit ? T('Geschafft', 'Made it') : T('Verfehlt', 'Missed'), hit, `${CK.modusWert(zahlVon(r), `${esc(r.g.name)}, ${T('Ziel war', 'goal was')} ${esc(x.text)}${r.valid ? '' : `, ${T('zählt nicht', 'does not count')}`}`)}${frontBild(before, wege)}${jagd ? `<p><strong${n > oldBest ? ' class="f-neu"' : ''}>${jagd}</strong></p>` : ''}`,
          last ? `<section class="f-aus"><h2>${word}</h2>${CK.modusWert(num(n), n === 1 ? T('Spiel überstanden', 'game survived') : T('Spiele überstanden', 'games survived'))}${CK.balken([[T('Dieser Lauf', 'This run'), `${num(points)} ${T('Punkte', 'points')}`, points / bp, 'sieg'], [T('Rekord', 'Record'), `${num(data().runPoints)} ${T('Punkte', 'points')}`, 1], [T('Weitester Lauf', 'Furthest run'), `${num(data().runBest)} ${data().runBest === 1 ? T('Spiel', 'game') : T('Spiele', 'games')}`, n / bn]])}${rec || xp ? `<p>${rec ? `<strong class="f-neu">${rec}</strong> ` : ''}${xp ? `+${xp} ${HEAT}` : ''}</p>` : ''}<div class="acts"><button class="btn go" data-again>${T('Neuer Lauf', 'New run')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>` : nextBox(y.g, T(`Spiel ${i + 2}`, `Game ${i + 2}`), `<p class="f-ziele">${T('Ziel', 'Goal')}: ${esc(y.text)}</p>${warn ? `<p class="f-warn">${warn}</p>` : ''}`), `f-run${front >= 70 ? ' heiss' : ''}`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = run; CK.fx.count(el.querySelector('.f-fz b'), before, front, 500, Math.round); if (last) CK.sound('erupt', .8); else CK.sound(hit ? 'win' : 'error');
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
    const G = GHOSTS[kind], F = foe || mineOf(g); if (!F) return CK.go(g.id); let me = 0, it = 0, paid = false; const verlauf = [], vals = G.f.map(f => ghostVal(g, F.best, f)), name = foe && foe.name ? foe.name : G.name;
    CK.series({
      step: () => ({ id: g.id, opts: F.o }),
      bar: i => h(`<div class="f-bar"><strong>${T('Gegen dich', 'Against yourself')}</strong><span class="f-ziel">${T('Runde', 'Round')} ${i + 1}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(g, vals[i]))}</b></span><span class="f-duell">${T('Du', 'You')} <b>${me} : ${it}</b> ${esc(name)}</span></div>`),
      result: (i, r) => {
        // Einstellen reicht nicht: Gleichstand geht an den Gegner.
        const win = r.valid && CK.better(g, r.score, vals[i]); win ? me++ : it++; verlauf.push([r.valid ? esc(CK.fmt(g, r.score)) : '–', win]); const last = me === 2 || it === 2, won = me === 2; let xp = 0;
        if (last && !paid) { paid = true; const d = data(); d.duels++; if (won) { d.duelWins++; if (kind >= 2) d.duelBest++; xp = G.xp; } done(xp); }
        const weit = r.valid ? CK.abstand(g, r.score, vals[i], r.variant) : '', paar = [r.valid ? r.score : 0, vals[i]], q = paar.map((v, k) => k || r.valid ? CK.ratio(g, v, r.variant) : 0), max = Math.max(...q, 1e-6);
        const el = mitte(win ? T('Runde für dich', 'Round to you') : T('Runde verloren', 'Round lost'), win, `<p class="f-stand2" aria-label="${me} : ${it}"><b class="${me >= it ? 'vorn' : ''}">${me}</b><i>:</i><b class="${it > me ? 'vorn' : ''}">${it}</b></p>${CK.balken([[T('Du', 'You'), r.valid ? esc(CK.fmt(g, r.score)) : '–', q[0] / max, win ? 'sieg' : ''], [esc(name), esc(CK.fmt(g, vals[i])), q[1] / max, win ? '' : 'sieg']], 'f-gegen')}${weit ? `<p>${T(`Diese Runde: ${weit}.`, `This round: ${weit}.`)}</p>` : ''}`,
          last ? `<section class="f-aus ${won ? 'gut' : ''}"><h2>${won ? T('Gewonnen', 'You win') : T(`${esc(name)} gewinnt`, `${esc(name)} wins`)}</h2><p>${esc(g.name)}, ${me} : ${it}${xp ? `, +${xp} ${HEAT}` : ''}</p><ol class="f-runden">${verlauf.map(([w, s], j) => `<li class="${s ? 'du' : ''}"><em>${j + 1}</em><b>${w}</b><i>:</i><b>${esc(CK.fmt(g, vals[j]))}</b></li>`).join('')}</ol><div class="acts"><button class="btn go" data-again>${T('Noch einmal', 'Try again')}</button><a class="btn ghost" href="#modi/${g.id}">${T('Anderer Gegner', 'Another opponent')}</a></div></section>` : CK.spielVor(g, { titel: T(`Runde ${i + 2}`, `Round ${i + 2}`), extra: `<p class="f-ziele">${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(g, vals[i + 1]))}</p><div class="acts"><button class="btn go" data-next>${T('Weiter', 'Next')}</button></div>` }));
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => duel(g, kind, foe); CK.sound(win ? 'win' : 'end');
        return { el, last };
      },
      quit: () => { if (me + it) CK.toast(T('Duell abgebrochen, es zählt nicht.', 'Duel left, it does not count.')); }
    });
  };

  /* ---------- Prüfung ---------- */
  const GRADES = [[0, 'E'], [.25, 'D'], [.5, 'C'], [.75, 'B'], [1, 'A'], [1.25, 'S']], gradeOf = q => { let i = 0; while (GRADES[i + 1] && q >= GRADES[i + 1][0] - 1e-9) i++; return i; };
  // Notenleiter E bis S, erreicht ist gefüllt; der Strich zeigt, wie weit es zur nächsten Note ist
  const leiter = q => { const k = gradeOf(q); return `<ol class="f-noten" aria-hidden="true">${GRADES.map(([ab, n], i) => { const bis = GRADES[i + 1] ? GRADES[i + 1][0] : 1.5, v = Math.max(0, Math.min(1, (q - ab) / (bis - ab))); return `<li class="${i === k ? 'jetzt' : i < k ? 'da' : ''}"><i style="--v:${v.toFixed(2)}"></i><span>${n}</span></li>`; }).join('')}</ol>`; };
  const trialGames = z => CK.games.filter(g => g.par && g.group === z).sort((a, b) => (CK.quickGames().includes(b) - CK.quickGames().includes(a)) || (a.id < b.id ? -1 : 1)).slice(0, 5);
  const trial = z => {
    const list = trialGames(z), qs = []; if (!list.length) return; let paid = false;
    CK.series({
      step: i => list[i] && { id: list[i].id, opts: CK.fixedOpts(list[i]) },
      bar: i => h(`<div class="f-bar"><strong>${T('Prüfung', 'Trial')}: ${esc(CK.zones[z])}</strong><ol class="f-dots">${list.map((g, k) => `<li class="${k < qs.length ? 'done' : k === i ? 'now' : ''}"><b>${esc(g.name)}</b><small>${k < qs.length ? `<span class="sr">${T('Note', 'Grade')} </span>${GRADES[gradeOf(qs[k])][1]}` : k === i ? T('Jetzt', 'Now') : ''}</small></li>`).join('')}</ol></div>`),
      result: (i, r) => {
        const q = r.valid ? Math.min(1.5, r.ratio) : 0; qs.push(q); const last = i === list.length - 1, k = gradeOf(q); let foot = '', big = GRADES[k][1], better = false;
        if (last) {
          const avg = qs.reduce((a, b) => a + b, 0) / qs.length, all = gradeOf(avg), d = data(), old = isObj(d.trials[z]) ? d.trials[z] : null, was = old ? Number(old.grade) || 0 : -1; big = GRADES[all][1]; let xp = 0;
          if (!paid) { paid = true; better = all > was; d.trialsDone++; if (!old || avg > (Number(old.score) || 0)) d.trials[z] = { grade: all, score: +avg.toFixed(3), at: Date.now() }; xp = 30 + (better ? 25 * (all - Math.max(0, was)) : 0); done(xp); }
          const nx = GRADES[all + 1], tief = qs.indexOf(Math.min(...qs));
          foot = `<section class="f-aus f-note"><h2>${T('Prüfung', 'Trial')} ${esc(CK.zones[z])}</h2><div class="f-siegel"><b>${big}</b><p>${T(`Im Schnitt ${num(avg * 100)} % vom Richtwert.`, `${num(avg * 100)} % of the target on average.`)} ${nx ? T(`Note ${nx[1]} gibt es ab ${num(nx[0] * 100)} %.`, `Grade ${nx[1]} starts at ${num(nx[0] * 100)} %.`) : T('Das ist die höchste Note.', 'That is the top grade.')} ${nx ? T(`Am meisten fehlt dir in ${esc(list[tief].name)}.`, `You are furthest off in ${esc(list[tief].name)}.`) : ''} ${better && was >= 0 ? `<b>${T(`Besser als deine alte Note ${GRADES[was][1]}.`, `Better than your old grade ${GRADES[was][1]}.`)}</b> ` : ''}+${xp} ${HEAT}</p></div>${CK.balken(list.map((g, j) => [`${esc(g.name)}, ${num(qs[j] * 100)} %`, GRADES[gradeOf(qs[j])][1], qs[j] / 1.5]))}<div class="acts"><button class="btn go" data-again>${T('Noch einmal', 'Try again')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`;
        }
        const el = mitte(`${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}`, k > 2, `${CK.modusWert(GRADES[k][1], T(`Note, ${num(q * 100)} % vom Richtwert`, `grade, ${num(q * 100)} % of the target`))}${leiter(q)}`, last ? foot : nextBox(list[i + 1], T(`Spiel ${i + 2} von ${list.length}`, `Game ${i + 2} of ${list.length}`)), 'f-notiz');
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
    const el = h(`<section class="f-db" data-szene="p3"><div class="d-links"><h2>${T('Gegen dich', 'Against yourself')}</h2><p>${T('Bis zu drei Runden gegen deine eigenen Werte. Wer zwei gewinnt, gewinnt.', 'Up to three rounds against your own scores. Whoever takes two wins.')}</p><div class="f-bild"></div><label class="f-wahl"><span>${T('Spiel', 'Game')}</span><select>${CK.gruppen().map(x => `<optgroup label="${esc(x.name)}">${x.games.filter(g => g.par).map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></label><p class="f-erst"></p></div>
      <ol class="f-gegner"></ol></section>`), sel = el.querySelector('select'), box = el.querySelector('.f-gegner'), erst = el.querySelector('.f-erst'), bild = el.querySelector('.f-bild');
    const draw = () => {
      const m = mineOf(g), my = ++nr; sel.value = g.id; bild.dataset.szene = CK.szenenName(g.id); bild.innerHTML = CK.vorschau(g.id); CK.beleben(bild);
      const kann = i => m && i < 3; erst.innerHTML = m ? T(`Dein Rekord: ${esc(CK.fmt(g, m.best))}`, `Your record: ${esc(CK.fmt(g, m.best))}`) : `${T('Hier hast du noch keinen Rekord.', 'You have no record here yet.')} <a class="btn go" href="#${g.id}">${T(`${esc(g.name)} spielen`, `Play ${esc(g.name)}`)}</a>`;
      box.innerHTML = GHOSTS.map((G, i) => `<li style="--w:${[74, 88, 97, 100][i]}%"><i></i><div><strong>${G.name}</strong><small>${G.what}</small></div><b data-wert>${kann(i) ? esc(CK.fmt(g, ghostVal(g, m.best, G.f[1]))) : i < 3 ? '–' : `<small>${T('ohne Verbindung', 'no connection')}</small>`}</b><button class="btn${kann(i) ? ' go' : ''}"${kann(i) ? '' : ' disabled'} aria-label="${T(`Gegen ${G.name} spielen`, `Play against ${G.name}`)}">${T('Starten', 'Start')}</button></li>`).join('');
      box.querySelectorAll('button').forEach((b, i) => { if (i < 3) b.onclick = () => duel(g, i); });
      const B = CK.board; if (B && B.top) (async () => {
        try { if (!await B.ready || !B.online) return; const o = m ? m.o : CK.optsOf(g), l = await B.top(g.id, CK.variant(g, o), 5); if (my !== nr || !el.isConnected) return; const b = box.lastElementChild.querySelector('button'), sm = box.lastElementChild.querySelector('[data-wert]'), x = Array.isArray(l) && l.find(r => !r.me && Number(r.score) > 0);
          if (!x) { sm.innerHTML = `<small>${T('noch niemand', 'nobody yet')}</small>`; return; }
          sm.textContent = CK.fmt(g, Number(x.score)); box.lastElementChild.querySelector('strong').textContent = x.name || T('Ohne Namen', 'No name'); b.disabled = false; b.classList.add('go'); b.onclick = () => duel(g, 3, { o, best: Number(x.score), name: x.name }); } catch { /* ohne Netz bleibt der Knopf gesperrt */ }
      })();
    };
    sel.onchange = () => { g = CK.byId[sel.value]; draw(); }; draw(); return el;
  };
  CK.pages.modi = param => {
    const d = data(), W = CK.waechter, w = W && W.data(), k = w && w.kampf && !w.kampf.ende ? w.kampf : null, siege = W ? W.BOSSE.filter(b => W.sieg(b.id)).length : 0, C = CK.chaos, cd = C && C.data(), pd = CK.party && CK.party.data(), pr = pd && pd.p && pd.p.zeig !== 'podest', cl = cd && cd.c && !cd.c.ende;
    const D = CK.daily, tag = D && D.entry(CK.day()), noten = Object.values(d.trials).filter(isObj).length, zonen = Object.keys(CK.zones).filter(z => trialGames(z).length), start = T('Starten', 'Start'), weiter = T('Weiter', 'Continue'), wahl = T('Auswählen', 'Choose'), keiner = T('noch kein Lauf', 'no run yet');
    // Je Modus eine Farbfläche in eigener Szene: laufende Vorschau, Name, was passiert, unten dein Stand. Läuft etwas, trägt die Leiste die Akzentfarbe.
    const SZ = { tag: 'm1', anstieg: 'a1', kerne: 'p2', chaos: 'r2', pruefung: 't1', gegen: 'p3', party: 'a2', link: 'r1' }, NR = Object.keys(SZ);
    const link = ziel => `href="#${ziel}"`, feld = ([id, name, was, stand, tat, text, an, teil]) => { const t = tat.startsWith('href') ? 'a' : 'button'; return `<li class="m-${id}" data-szene="${SZ[id]}"><${t} class="m-feld${an ? ' an' : ''}" ${t === 'button' ? 'type="button" ' : ''}${tat}>${CK.vorschau('modus-' + NR.indexOf(id), { szene: SZ[id] })}<span class="m-text"><strong>${name}</strong><span>${was}</span></span><span class="m-stand"${teil ? ` style="--t:${(teil * 100).toFixed(0)}%"` : ''}><span>${stand}</span><b>${text}</b></span></${t}></li>`; };
    const allein = [
      D && ['tag', T('Tageslauf', 'Daily Run'), T('Drei Spiele am Tag, für alle dieselben. Ein Versuch.', 'Three games a day, the same for everyone. One attempt.'), tag && tag.done ? T(`${num(tag.total)} Punkte`, `${num(tag.total)} points`) : tag && tag.p.length ? T(`${tag.p.length} von 3 Spielen`, `${tag.p.length} of 3 games`) : T('heute offen', 'open today'), link('daily'), tag && tag.p.length && !tag.done ? weiter : T('Ansehen', 'View'), tag && tag.p.length && !tag.done, tag && tag.p.length ? tag.p.length / 3 : 0],
      ['anstieg', T('Anstieg', 'Climb'), T('Die Ziele steigen. Verfehlst du sie, steigt die Front, bei 100 ist Schluss.', 'Goals keep rising. Miss them and the front rises too. At 100 it is over.'), d.runBest || d.runPoints ? T(`${num(d.runBest)} ${d.runBest === 1 ? 'Spiel' : 'Spiele'} weit`, `${num(d.runBest)} ${d.runBest === 1 ? 'game' : 'games'} far`) : keiner, 'data-run', start],
      W && ['kerne', T('Fünf Kerne', 'Five Cores'), T('Fünf Gegner mit eigenen Regeln. Erreichte Ziele besiegen sie.', 'Five opponents with rules of their own. Reached goals beat them.'), k ? T(`${esc(W.boss(k.b).name)}: ${k.max - k.hp} von ${k.max}`, `${esc(W.boss(k.b).name)}: ${k.max - k.hp} of ${k.max}`) : T(`${siege} von 5 besiegt`, `${siege} of 5 beaten`), link(`waechter${k ? '/kampf' : ''}`), k ? weiter : T('Ansehen', 'View'), k, k ? 1 - k.hp / k.max : siege / 5],
      C && ['chaos', T('Chaos', 'Chaos'), T('Fünf Runden, jede gestört: gespiegelt, kopfüber, fast dunkel.', 'Five rounds, each disturbed: mirrored, upside down, almost dark.'), cl ? T(`Runde ${cd.c.punkte.length + 1} von 5`, `Round ${cd.c.punkte.length + 1} of 5`) : cd.best ? T(`${num(cd.best)} Punkte`, `${num(cd.best)} points`) : keiner, link('chaos'), cl ? weiter : T('Ansehen', 'View'), cl, cl ? cd.c.punkte.length / 5 : 0],
      ['pruefung', T('Prüfungen', 'Trials'), T('Fünf Spiele zu einer Fähigkeit, am Ende eine Note von E bis S.', 'Five games on one skill, with a grade from E to S at the end.'), T(`${noten} von ${zonen.length} abgelegt`, `${noten} of ${zonen.length} taken`), 'data-zu=".f-pruef"', wahl, false, noten / zonen.length]
    ].filter(Boolean), duelle = [
      ['gegen', T('Gegen dich', 'Against yourself'), T('Ein Duell gegen deinen eigenen Rekord, bis zu drei Runden.', 'A duel against your own record, up to three rounds.'), d.duels ? T(`${num(d.duelWins)} von ${num(d.duels)} gewonnen`, `${num(d.duelWins)} of ${num(d.duels)} won`) : T('noch kein Duell', 'no duel yet'), 'data-zu=".f-db"', wahl],
      CK.party && ['party', T('Runde', 'Party'), T('Zwei bis vier Leute an einem Gerät, alle mit denselben Aufgaben.', 'Two to four people on one device, all with the same tasks.'), pr ? T(`Spiel ${pd.p.rund + 1} von ${pd.p.spiele.length}`, `Game ${pd.p.rund + 1} of ${pd.p.spiele.length}`) : pd.gespielt ? T(`${num(pd.gespielt)} gespielt`, `${num(pd.gespielt)} played`) : T('noch nie gespielt', 'never played'), link('party'), pr ? weiter : T('Ansehen', 'View'), pr, pr ? pd.p.rund / pd.p.spiele.length : 0],
      CK.duellLink && ['link', T('Herausforderung', 'Challenge'), T('Schick einem Freund genau deine Aufgabe. Den Link gibt es im Ergebnis jeder Runde.', 'Send a friend exactly your task. You get the link in the result of every round.'), T(`${num(CK.S.data.duell && CK.S.data.duell.gesendet || 0)} verschickt`, `${num(CK.S.data.duell && CK.S.data.duell.gesendet || 0)} sent`), link('spiele'), T('Spiel wählen', 'Pick a game')]
    ].filter(Boolean);
    const el = h(`<section class="page f-modi"><h1 class="sr">${T('Modi', 'Modes')}</h1><div class="m-alle">
      <section><h2>${T('Allein', 'Solo')}</h2><ul class="m-reihe" style="--n:${allein.length}">${allein.map(feld).join('')}</ul></section><section><h2>${T('Duelle', 'Duels')}</h2><ul class="m-reihe zwei" style="--n:${duelle.length}">${duelle.map(feld).join('')}</ul></section></div>
      <section class="f-pruef" data-szene="t1"><h2>${T('Prüfungen', 'Trials')}</h2><p>${T('Jede Prüfung misst eine Fähigkeit mit fünf Spielen am Stück. Die Note folgt dem Durchschnitt: C ab 50 % vom Richtwert, A ab 100 %, S ab 125 %.', 'Each trial measures one skill with five games in a row. The grade follows the average: C from 50 % of the target, A from 100 %, S from 125 %.')}</p>
      <ul class="f-gebiete">${zonen.map(z => { const t = isObj(d.trials[z]) ? d.trials[z] : null, n = t ? Math.min(5, Math.max(0, Number(t.grade) || 0)) : 0;
        return `<li data-zone="${z}"><div class="f-gz"><span class="f-stempel${t ? '' : ' leer'}">${t ? GRADES[n][1] : '–'}</span><div><h3>${esc(CK.zones[z])}</h3><p>${t ? T(`Im Schnitt ${num(t.score * 100)} %`, `${num(t.score * 100)} % on average`) : T('Noch keine Note', 'No grade yet')}</p></div></div><div class="f-gs">${trialGames(z).map(g => `<span data-szene="${CK.szenenName(g.id)}">${CK.vorschau(g.id)}<b>${esc(g.name)}</b></span>`).join('')}</div><button class="btn${t ? '' : ' go'}" aria-label="${T('Prüfung', 'Trial')} ${esc(CK.zones[z])}">${t ? T('Noch einmal', 'Again') : start}</button></li>`; }).join('')}</ul></section></section>`);
    el.append(duelBox(param)); el.querySelector('[data-run]').onclick = run; el.querySelectorAll('.f-gebiete [data-zone] button').forEach(b => { b.onclick = () => trial(b.closest('[data-zone]').dataset.zone); });
    const zu = q => { const x = el.querySelector(q), f = x.querySelector('select,button:enabled'); x.scrollIntoView({ block: 'start', behavior: CK.calm() ? 'auto' : 'smooth' }); if (f) f.focus({ preventScroll: true }); };
    el.querySelectorAll('[data-zu]').forEach(b => { b.onclick = () => zu(b.dataset.zu); }); if (CK.byId[param]) requestAnimationFrame(() => { if (el.isConnected) el.querySelector('.f-db').scrollIntoView({ block: 'start' }); });
    return CK.beleben(el);
  };
  CK.nav.push({ id: 'modi', name: T('Modi', 'Modes'), icon: 'swords', order: 15 });
  CK.modes = { run, duel, trial, trialGames, goalAt, riseOf, ghostVal, gradeOf, mineOf };

  CK.css(`
.f-kurz{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center;padding:20px;background:var(--acc);color:var(--acci);overflow:hidden;animation:f-wisch .2s cubic-bezier(.1,.9,.2,1)}@keyframes f-wisch{from{clip-path:polygon(0 0,0 0,-20% 100%,0 100%)}to{clip-path:polygon(0 0,130% 0,110% 100%,0 100%)}}
.f-kurz b{font:italic 900 min(210px,calc(130vw/var(--l)))/.9 var(--ui);font-stretch:112%;letter-spacing:-.05em;white-space:nowrap;font-variant-numeric:tabular-nums;animation:slam .22s cubic-bezier(.1,.9,.2,1)}.f-kurz span{padding:12px 28px;background:var(--dunkel);color:#fff;transform:skewX(var(--s));font:italic 900 clamp(22px,2.4vw,34px)/1.15 var(--ui);overflow-wrap:anywhere;max-width:100%}
.f-front{align-self:stretch;display:grid;gap:8px;margin-top:6px}.f-fz{display:flex;align-items:baseline;gap:12px;font:italic 800 22px/1 var(--ui)}.f-fz b{font-size:46px;font-weight:900;font-variant-numeric:tabular-nums}.f-fz small{font-size:18px}.f-fz em{margin-left:auto;padding:6px 16px;background:var(--dunkel);color:#fff;font-size:24px;font-weight:900;transform:skewX(var(--s))}
.f-saeulen{display:flex;align-items:flex-end;gap:5px;height:104px;margin:0 6px;padding:0 5px;background:var(--deep);border:solid var(--dunkel);border-width:7px 0 0;transform:skewX(var(--s))}.f-saeulen i{flex:1;background:var(--dunkel)}.f-saeulen [style]{min-height:4px}.f-saeulen .jetzt{background:var(--acc);animation:f-hoch .5s cubic-bezier(.1,.8,.2,1)}@keyframes f-hoch{from{height:var(--a)}}.f-warn{padding:6px 14px;background:#fff;color:#120A08;font-weight:800!important}.f-neu{padding:4px 14px;background:var(--acc);color:var(--acci);font-weight:900}
.f-stand2{display:flex;align-items:center;gap:20px;margin:0;font:italic 900 clamp(110px,15vw,210px)/.86 var(--ui);letter-spacing:-.04em}.f-stand2 b{font-weight:900;font-variant-numeric:tabular-nums}.f-stand2 i{font-size:.6em}.f-stand2 .vorn{padding:.02em .16em .06em .1em;background:var(--dunkel);color:#fff;transform:skewX(var(--s))}
.f-runden{list-style:none;margin:0;padding:0 7px;display:grid;gap:5px;width:100%;max-width:560px}.f-runden li{position:relative;isolation:isolate;display:grid;grid-template-columns:34px 1fr 14px 1fr;align-items:center;gap:12px;min-height:48px;padding:4px 20px;font:italic 800 23px/1.1 var(--ui);font-variant-numeric:tabular-nums}.f-runden li::before{content:"";position:absolute;z-index:-1;inset:0;background:var(--dunkel);transform:skewX(var(--s))}.f-runden li{color:#fff}.f-aus:not(.gut) .f-runden li::before{background:#ffffff26}.f-runden li i{font-style:italic}.f-runden b{font-weight:700;justify-self:end}.f-runden b:last-child{justify-self:start}.f-runden .du b:nth-child(2),.f-runden li:not(.du) b:last-child{font-weight:900;font-size:27px;padding:2px 12px;background:#fff;color:#120A08}@media(max-width:900px){.f-mid:has(.f-runden) .f-gegen{display:none}.f-runden li{grid-template-columns:20px 1fr 8px 1fr;gap:6px;padding:4px 10px;font-size:17px;font-stretch:90%;white-space:nowrap}.f-runden li b{font-size:17px!important}.f-runden li:not(.du) b:last-child,.f-runden .du b:nth-child(2){padding:3px 7px!important}}
.f-aus.gut{background:var(--acc);color:var(--acci);--bf:color-mix(in srgb,var(--acc),var(--dunkel) 20%)}.f-aus.gut h2{font-size:clamp(50px,6vw,92px)!important}.f-aus.gut .btn.go{background:var(--dunkel);color:#fff}.f-aus.gut .btn:not(.go){background:#fff;color:#120A08}.f-aus>.f-balken{padding-right:0}
.f-noten{list-style:none;align-self:stretch;margin:0 6px;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:5px;font:italic 900 24px/1 var(--ui)}.f-noten li{position:relative;isolation:isolate;display:grid;place-items:center;height:46px;color:var(--ink)}.f-noten li>i{position:absolute;z-index:-1;inset:0;background:var(--deep);transform:skewX(var(--s))}.f-noten li>i::after{content:"";position:absolute;left:0;bottom:0;height:9px;width:calc(var(--v)*100%);background:var(--acc)}.f-noten .da>i{background:var(--dunkel)}.f-noten .da{color:#fff}.f-noten .jetzt{color:#120A08}.f-noten .jetzt>i{background:#fff}.f-notiz .f-jetzt .f-wert b{font-size:clamp(150px,22vw,320px);line-height:.8}
.f-siegel{display:flex;align-items:center;gap:26px}.f-siegel b{flex:none;padding:6px 34px 10px 24px;background:var(--acc);color:var(--acci);font:italic 900 clamp(90px,10vw,150px)/.9 var(--ui);transform:skewX(var(--s));animation:slam .3s .1s cubic-bezier(.1,.9,.2,1) both}.f-siegel p{margin:0}.f-note{gap:14px}.f-note .f-balken li{min-height:40px;padding-block:3px}
/* Übersicht */
.f-modi{margin-bottom:-24px}.m-alle{margin:0 calc(var(--pad)*-1);padding:12px 0 26px}.page .m-alle h2{margin:8px 0 9px var(--pad);font-size:clamp(34px,3.5vw,50px);font-stretch:120%;letter-spacing:-.045em;line-height:.95}
.m-reihe{list-style:none;margin:0 26px;padding:7px;display:flex;gap:7px;height:clamp(300px,calc((100svh - var(--kopf) - 160px)*.54),440px);background:var(--dunkel);transform:skewX(var(--s))}.m-reihe.zwei{height:clamp(236px,calc((100svh - var(--kopf) - 160px)*.45),360px)}
.m-reihe>li{position:relative;flex:1 1 0;overflow:hidden;background:var(--bg);color:var(--ink);--weiss:#fff;transition:flex-grow .2s cubic-bezier(.1,.9,.2,1)}@media(hover:hover) and (min-width:901px){.m-reihe>li:hover{flex-grow:1.3}}
.m-feld{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;width:100%;padding:0;border:0;background:none;color:inherit;text-align:left;text-decoration:none}.m-feld>.demo{position:absolute;top:0;left:14px;width:100%;height:91%;transform:skewX(8deg)}@media(min-width:901px){.m-reihe.zwei .demo{left:56%;width:44%;height:178%}.zwei .m-text{padding-right:50%;flex:1;align-content:center}}
.m-text{position:relative;display:grid;gap:6px;padding:0 22px 13px 26px}.m-text>*,.m-stand>*{transform:skewX(8deg)}.m-text strong{font:italic 900 clamp(25px,2.45vw,38px)/1 var(--ui);font-stretch:104%;letter-spacing:-.035em}.m-text>span{font:italic 600 16px/1.28 var(--ui);max-width:44ch}.zwei .m-text strong{font-size:clamp(25px,2.45vw,42px)}
.m-stand{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:52px;padding:4px 18px 4px 24px;background:var(--dunkel);color:#fff;font:italic 700 16px/1.15 var(--ui)}.m-stand b{font-size:18px;font-weight:900;text-align:right;color:#fff}.an .m-stand,.m-feld:is(:hover,:focus-visible) .m-stand{background:var(--acc);color:var(--acci)}:is(.an,.m-feld:hover,.m-feld:focus-visible) .m-stand b{color:inherit}.m-feld:focus-visible{outline:5px solid var(--acc);outline-offset:-5px}
.f-modi>:is(.f-pruef,.f-db){margin:0 calc(var(--pad)*-1);padding:40px var(--pad) 58px;background:var(--bg);color:var(--ink);--weiss:var(--ink)}.page.f-modi>section>h2,.page .d-links h2{margin:0;font-size:clamp(44px,5vw,68px);font-stretch:120%;letter-spacing:-.045em;line-height:1}.f-pruef>p{margin:8px 0 22px;font:italic 700 18px/1.35 var(--ui);max-width:80ch}
.f-gebiete{list-style:none;margin:0 10px;padding:0;display:grid;gap:7px}.f-gebiete>li{display:grid;grid-template-columns:minmax(240px,300px) minmax(0,1fr) auto;align-items:stretch;background:var(--dunkel);color:#fff;transform:skewX(var(--s));padding:7px}.f-gz{display:flex;align-items:center;gap:18px;padding:0 20px 0 0}.f-gz>*{transform:skewX(8deg)}.f-gz .f-stempel{transform:none;align-self:stretch;display:grid;place-items:center;min-width:104px;background:var(--acc);color:var(--acci);font:italic 900 78px/1 var(--ui)}.f-gz .leer{background:#ffffff26;color:#fff}.page .f-gz h3{font-size:30px;font-weight:900;letter-spacing:-.03em}.f-gz p{font:italic 700 15px/1.3 var(--ui)}
.f-gs{display:flex;gap:6px}.f-gs>span{position:relative;flex:1 1 0;height:116px;overflow:hidden;background:var(--bg)}.f-gs .demo{position:absolute;top:0;left:-16px;width:calc(100% + 32px);height:86px;transform:skewX(8deg)}.f-gs b{position:absolute;inset:auto 0 0;height:30px;padding:0 10px;display:flex;align-items:center;background:var(--dunkel);color:#fff;font:italic 700 15px/1 var(--ui);font-stretch:82%;white-space:nowrap}
.f-gebiete .btn{clip-path:none;margin-left:7px;min-width:170px}.f-gebiete .btn:not(.go){background:#ffffff26}.f-gebiete .btn:hover{background:#fff;color:#120A08}
.f-db{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.55fr);gap:26px clamp(32px,5vw,72px);align-items:stretch}.d-links{display:flex;flex-direction:column;gap:12px;font:italic 700 18px/1.35 var(--ui)}.d-links p{margin:0}.f-bild{position:relative;flex:1;min-height:170px;margin:6px 12px;overflow:hidden;border:8px solid var(--dunkel);background:var(--bg);transform:skewX(var(--s))}.f-bild .demo{position:absolute;top:0;left:-20px;width:calc(100% + 40px);height:100%;transform:skewX(8deg)}
.f-wahl{display:flex;align-items:center;gap:14px}.f-wahl select{flex:1;min-height:54px;padding:0 16px;border:0;background:var(--deep);color:var(--ink);font:italic 800 21px/1 var(--ui);cursor:pointer}.f-erst{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px}
.f-gegner{list-style:none;margin:0 8px;padding:0;display:grid;gap:7px}.f-gegner li{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:20px;min-height:92px;padding:0 0 0 26px;font:italic 700 16px/1.25 var(--ui)}.f-gegner li>i{position:absolute;z-index:-1;inset:0 auto 0 0;width:var(--w);background:var(--deep);transform:skewX(var(--s))}.f-gegner strong{display:block;font-size:27px;font-weight:900;letter-spacing:-.02em;line-height:1.1;overflow-wrap:anywhere}.f-gegner small{font-size:16px}.f-gegner li>b{font-size:32px;font-weight:900;font-variant-numeric:tabular-nums;white-space:nowrap}.f-gegner .btn{min-width:150px;min-height:62px}.f-gegner .btn:disabled{opacity:1;background:var(--dunkel);color:var(--mute)}
@media(min-width:901px) and (max-width:1180px){.m-reihe{height:372px}.m-reihe.zwei{height:300px}.m-reihe:not(.zwei) .demo{height:58%}.m-stand{flex-direction:column;align-items:flex-start;justify-content:center;gap:3px;min-height:66px;padding-inline:20px 8px}.m-text{padding-inline:20px 12px}.m-text strong{font-size:24px}.m-stand b{text-align:left}}
@media(max-width:1180px){.f-gs>span{height:96px}.f-gs .demo{height:66px}.f-gebiete>li{grid-template-columns:minmax(0,1fr) auto}.f-gs{grid-column:1/-1;grid-row:2;margin-top:7px}.f-gz .f-stempel{min-height:84px;font-size:58px}}
@media(max-width:900px){.f-kurz span{font-size:20px;padding:9px 18px}.f-stand2{font-size:96px}.f-fz b{font-size:34px}.f-saeulen{height:62px}.f-notiz .f-jetzt .f-wert b{font-size:110px}.f-siegel{gap:16px}.f-siegel b{font-size:76px;padding:4px 22px 6px 16px}.f-siegel p{font-size:16px}
.m-alle{padding:6px 0 20px}.m-reihe,.m-reihe.zwei{height:auto;flex-direction:column;margin:0;padding:6px 0;gap:6px;transform:none}.m-reihe>li{flex:none;min-height:148px;display:flex}.m-feld{position:relative;inset:auto;min-height:148px}.m-feld>.demo,.m-reihe.zwei .demo{left:46%;width:58%;height:172%;transform:none}.m-text{padding:14px 50% 10px 16px;flex:1;align-content:center}.m-text>*,.m-stand>*{transform:none}.m-text strong,.zwei .m-text strong{font-size:27px;white-space:nowrap}.m-text>span{font-size:15px;line-height:1.25}.m-stand{min-height:44px;padding-inline:16px}
.f-modi>:is(.f-pruef,.f-db){padding-block:30px 38px}.f-gebiete{margin:0 4px}.f-gebiete>li{transform:none}.f-gz>*,.f-gs .demo{transform:none}.f-gebiete .btn{min-width:0;padding-inline:13px;font-size:17px}.f-db{grid-template-columns:minmax(0,1fr)}.f-gegner{margin:0 4px}.f-gegner li{grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:10px 0 10px 16px}.f-gegner li>i{width:100%}.f-gegner strong{font-size:22px}.f-gegner small{font-size:15px}.f-gegner li>b{grid-column:1;font-size:24px}.f-gegner .btn{grid-column:2;grid-row:1/3;min-width:0;padding-inline:20px;font-size:19px;margin-right:8px}}
@media(max-width:560px){.f-gs{gap:4px}.f-gs b{padding:0 5px;font-size:14px;font-stretch:62%;letter-spacing:-.02em}.f-gs>span{height:88px}.f-gs .demo{height:58px}.f-gz{gap:12px}.f-gz .f-stempel{min-width:74px;min-height:66px;font-size:46px}.page .f-gz h3{font-size:23px}}

.m-stand::before{content:"";position:absolute;left:0;top:-7px;height:7px;width:var(--t,0);background:var(--acc)}
@media(max-width:900px){.f-gegen+p{display:none}.f-mid .f-aus .acts{position:static;order:1;margin:0;flex-wrap:nowrap}.f-mid .f-aus .btn.go{font-size:24px;min-height:60px}.f-mid .f-aus>:is(.f-balken,.f-runden){order:2}.f-nt p:not(.f-ziele):has(~.f-ziele){display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.f-nt p:not(.f-ziele):has(~.f-warn){-webkit-line-clamp:2}}`);
}
