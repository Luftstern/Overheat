/* Modi: Anstieg (Spiele in Folge gegen die steigende Hitzefront), Gegen dich (zwei von drei gegen den eigenen Rekord), Prüfung (Durchlauf je Gebiet mit Note).
   Baut auf CK.series aus daily.js auf. Eigene Daten: CK.S.data.modes = {runs, runBest, runPoints, duels, duelWins, duelBest, trialsDone, trials:{gebiet:{grade, score, at}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const data = () => { const d = P.store('modes'); for (const k of ['runs', 'runBest', 'runPoints', 'duels', 'duelWins', 'duelBest', 'trialsDone']) if (!(Number.isFinite(d[k]) && d[k] > 0)) d[k] = 0; if (!isObj(d.trials)) d.trials = {}; return d; };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const face = () => { try { return CK.avatar ? CK.avatar(CK.me ? CK.me().avatar : 'krabbe') : ''; } catch { return ''; } };
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const done = xp => { if (xp) CK.addXp(xp); CK.checkAch(); CK.save(); CK.header(); };
  const nextBox = (g, extra = '') => CK.spielVor(g, { titel: T('Als Nächstes', 'Up next'), extra });

  /* ---------- Einsatz: eine ferngesteuerte Runde mit Rückweg ----------
     Für Kerne, Runde, Herausforderung und Chaos. CK.einsatz(id, {opts, seed, bar, frei, zurueck, beiBuehne(stage, ctx), start(), fertig({ok, score, q, text}) → Text, abbruch(gestartet)}).
     Nach der Runde steht kurz das Ergebnis auf der Bühne, dann geht es zur Adresse „zurueck“. Sie ersetzt die Adresse des Spiels, deshalb führt „Zurück“ im Browser nie in eine alte Runde.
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
    const g = CK.byId[id]; if (!g) return false; if (seite) { const s = seite; seite = null; s.me.stop(); } const me = halt(); let st = 0; // 0 wartet, 1 läuft, 2 fertig
    const merke = x => { const d = P.store('modes'); if (x) d.offen = x; else delete d.offen; }; merke({ id, zurueck: o.zurueck });
    return CK.play(id, {
      opts: o.opts, seed: o.seed, noRestart: true, bar: o.bar, frei: !!o.frei, beiBuehne: o.beiBuehne,
      onStart() { if (st) return; st = 1; if (o.start) o.start(); },
      onFinish(r) {
        if (st === 2) return true; st = 2; merke(); CK.save(); const roh = r.play && r.play.roh || { ok: r.valid, score: r.score }, q = roh.ok ? CK.ratio(g, roh.score, r.variant) : 0, text = roh.ok ? CK.fmt(g, roh.score) : T('Zählt nicht', 'Does not count');
        const sub = o.fertig({ ok: roh.ok, score: roh.score, q, text, variant: r.variant, opts: r.opts }) || '', el = h(`<div class="f-kurz" role="status"><div><b class="zahl" style="color:${CK.heatText(roh.ok ? Math.min(1, q) : 0)}">${esc(text)}</b><span>${esc(sub)}</span></div></div>`);
        r.stage.append(el); document.body.classList.remove('playing');
        setTimeout(() => { if (el.isConnected) location.replace(o.zurueck); }, 1500); return true;
      },
      onQuit() { me.stop(); merke(); if (st < 2 && o.abbruch) o.abbruch(st === 1); }
    });
  };

  /* ---------- Anstieg ---------- */
  const TOP = 100, goalAt = i => .3 + .04 * i;              // Anteil am Richtwert: 30 %, 34 %, 38 % …
  // Geschafft: +5, dafür fällt die Front, je weiter du über dem Ziel liegst. Verfehlt: 25 bis 65.
  const riseOf = (hit, q, need) => hit ? 5 - Math.min(15, Math.max(0, Math.round((q / need - 1) * 30))) : 25 + Math.round(40 * (1 - Math.min(1, q / need)));
  // Säule mit der Hitzefront: unten heiß, oben du. Eigenes kleines Feld, nur solange die Front wandert.
  const frontBild = (from, to) => `<div class="f-front" data-front="${from},${to}" role="img" aria-label="${T(`Front bei ${to} von ${TOP}`, `Front at ${to} of ${TOP}`)}"><canvas width="72" height="96"></canvas><span class="f-hoehe" style="bottom:${Math.min(96, to)}%">${to}</span></div>`;
  const frontAn = el => {
    const box = el.querySelector('[data-front]'); if (!box || !CK.heatRGB) return; const cv = box.firstElementChild, x = cv.getContext('2d'), W = cv.width, H = cv.height, im = x.createImageData(W, H), [a, b] = box.dataset.front.split(',').map(Number), t0 = performance.now(); let raf = 0;
    const mal = t => { // Höhe der Front mit Wellen, darunter wird es nach unten heißer
      const k = Math.min(1, Math.max(0, (t - 250) / 1100)), h0 = (a + (b - a) * (1 - (1 - k) ** 3)) / 100;
      for (let i = 0; i < W; i++) { const u = i / W, w = h0 + .022 * Math.sin(u * 7 + t / 520) + .016 * Math.sin(u * 17 - t / 310) + .01 * Math.sin(u * 31 + t / 190); for (let j = 0; j < H; j++) { const y = 1 - j / H, d = w - y, v = h0 <= 0 && d < .02 ? 0 : d > 0 ? Math.min(1, .46 + d * .62 + .05 * Math.sin(u * 9 + y * 14 - t / 260)) : .5 * Math.exp(d * 13), c = CK.heatRGB(v), n = (j * W + i) * 4; im.data[n] = c[0]; im.data[n + 1] = c[1]; im.data[n + 2] = c[2]; im.data[n + 3] = Math.min(255, v * 900); } }
      x.putImageData(im, 0, 0);
    };
    if (CK.calm()) return mal(1e4); const los = () => { const t = performance.now() - t0; if (!box.isConnected && t > 400) return; if (t < 200 || (raf++ & 1)) mal(t); if (t < 12000) requestAnimationFrame(los); }; los(); // nach zwölf Sekunden Ruhe
  };
  const run = () => {
    const pool = CK.quickGames(); if (pool.length < 2) return; const list = []; let front = 0, n = 0, points = 0, paid = false;
    const oldBest = data().runBest, oldPts = data().runPoints;
    const gameAt = i => { while (list.length <= i) { const m = mix(pool); if (list.length && m[0] === list[list.length - 1]) m.push(m.shift()); list.push(...m); } return list[i]; };
    const goal = i => { const g = gameAt(i), o = CK.fixedOpts(g); return { g, o, ...CK.goalOf(g, CK.variant(g, o), goalAt(i)) }; };
    const close = () => { if (paid) return 0; paid = true; const xp = Math.min(200, n * 10); done(xp); return xp; }; // genau eine Auszahlung je Lauf
    data().runs++; CK.save();
    CK.series({
      step: i => { const x = goal(i); return { id: x.g.id, opts: x.o }; },
      bar: i => h(`<div class="f-bar f-rb"><strong>${T('Anstieg', 'Climb')}</strong><span class="f-ziel">${T('Spiel', 'Game')} ${i + 1}<b>${T('Ziel', 'Goal')}: ${esc(goal(i).text)}</b></span>${CK.modusSkala(front / TOP, T(`Front bei ${front} von ${TOP}`, `Front at ${front} of ${TOP}`))}</div>`),
      result: (i, r) => {
        const x = goal(i), hit = r.valid && x.hit(r.score), before = front, q = r.valid ? r.ratio : 0; front = Math.max(0, Math.min(TOP, front + riseOf(hit, q, goalAt(i))));
        const last = front >= TOP; points += Math.round(100 * Math.min(1.5, q));
        const d = data(); if (!last) n++; d.runBest = Math.max(d.runBest, n); d.runPoints = Math.max(d.runPoints, points); P.bump('run', n, undefined, true);
        const xp = last ? close() : (CK.checkAch(), CK.save(), 0), y = last ? null : goal(i + 1), diff = front - before;
        const word = last ? T('Die Front hat dich', 'The front got you') : hit ? T('Geschafft', 'Made it') : T('Verfehlt', 'Missed');
        const move = diff > 0 ? T(`Die Front steigt um ${diff}.`, `The front rises by ${diff}.`) : diff < 0 ? T(`Die Front fällt um ${-diff}.`, `The front drops by ${-diff}.`) : T('Die Front bleibt stehen.', 'The front holds.');
        const rec = last && n > oldBest && oldBest ? T('Neuer Rekord', 'New record') : last && points > oldPts && oldPts ? T('So viele Punkte hattest du noch nie', 'Your most points ever') : '';
        const el = h(`<div class="f-mid f-run">${frontBild(before, front)}<div><h2>${word}</h2><p>${r.valid ? esc(CK.fmt(r.g, r.score)) : T('Zählt nicht', 'Does not count')}, ${T('Ziel war', 'goal was')} ${esc(x.text)}. ${move}</p>
          ${last ? `<div class="nums"><div><b class="zahl">${num(n)}</b>${n === 1 ? T('Spiel überstanden', 'game survived') : T('Spiele überstanden', 'games survived')}</div><div><b>${num(points)}</b>${T('Punkte', 'points')}</div></div><p class="mute">${rec ? `<strong class="f-neu">${rec}.</strong> ` : T(`Rekord: ${num(data().runBest)} Spiele, ${num(data().runPoints)} Punkte. `, `Record: ${num(data().runBest)} games, ${num(data().runPoints)} points. `)}${xp ? `+${xp} ${HEAT}` : ''}</p>` : nextBox(y.g, `<strong>${T('Ziel', 'Goal')}: ${esc(y.text)}</strong>`)}
          <div class="acts">${last ? `<button class="btn go" data-again>${T('Neuer Lauf', 'New run')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a>` : `<button class="btn go" data-next>${T('Weiter', 'Next')}</button>`}</div></div></div>`); frontAn(el);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = run; if (last) CK.sound('erupt', .8), fx('erupt', .7); else CK.sound(hit ? 'win' : 'error');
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
    const G = GHOSTS[kind], F = foe || mineOf(g); if (!F) return CK.go(g.id); let me = 0, it = 0, paid = false; const vals = G.f.map(f => ghostVal(g, F.best, f)), name = foe && foe.name ? foe.name : G.name;
    data().duels++; CK.save(); const stand = n => `<span class="f-punkte" aria-label="${n}"><i class="${n > 0 ? 'an' : ''}"></i><i class="${n > 1 ? 'an' : ''}"></i></span>`;
    CK.series({
      step: () => ({ id: g.id, opts: F.o }),
      bar: i => h(`<div class="f-bar"><strong>${T('Gegen dich', 'Against yourself')}</strong><span class="f-ziel">${T('Runde', 'Round')} ${i + 1}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(g, vals[i]))}</b></span><span class="f-duell"><span>${T('Du', 'You')} ${stand(me)}</span><span>${stand(it)} ${esc(name)}</span></span></div>`),
      result: (i, r) => {
        // Einstellen reicht nicht: Gleichstand geht an den Gegner.
        const win = r.valid && CK.better(g, r.score, vals[i]); win ? me++ : it++; const last = me === 2 || it === 2, won = me === 2; let xp = 0;
        if (last && !paid) { paid = true; const d = data(); if (won) { d.duelWins++; if (kind >= 2) d.duelBest++; xp = G.xp; } done(xp); }
        const paar = [r.valid ? r.score : 0, vals[i]], q = paar.map((v, k) => k || r.valid ? CK.ratio(g, v, r.variant) : 0), max = Math.max(...q, 1e-6), bk = (k, wer, t) => `<li class="${(k ? !win : win) ? 'sieg' : ''}"><span>${wer}</span><i class="bar"><i style="width:${(q[k] / max * 100).toFixed(1)}%"></i></i><b>${t}</b></li>`;
        const el = h(`<div class="f-mid"><p class="mute">${me} : ${it}</p><h2>${last ? won ? T('Gewonnen', 'You win') : T(`${esc(name)} gewinnt`, `${esc(name)} wins`) : win ? T('Runde für dich', 'Round to you') : T('Runde verloren', 'Round lost')}</h2>
          <ul class="f-gegen">${bk(0, T('Du', 'You'), r.valid ? esc(CK.fmt(g, r.score)) : '–')}${bk(1, esc(name), esc(CK.fmt(g, vals[i])))}</ul>
          ${last ? xp ? `<p class="mute">+${xp} ${HEAT}</p>` : '' : `<p>${T('Nächste Runde zu schlagen', 'To beat next round')}: <b>${esc(CK.fmt(g, vals[i + 1]))}</b></p>`}
          <div class="acts">${last ? `<button class="btn go" data-again>${T('Noch einmal', 'Try again')}</button><a class="btn ghost" href="#modi/${g.id}">${T('Anderer Gegner', 'Another opponent')}</a>` : `<button class="btn go" data-next>${T('Nächste Runde', 'Next round')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => duel(g, kind, foe); CK.sound(win ? 'win' : 'end'); if (last && won) fx('erupt', .5);
        return { el, last };
      },
      quit: () => { if (me + it) CK.toast(T('Duell abgebrochen, es zählt nicht.', 'Duel left, it does not count.')); }
    });
  };

  /* ---------- Prüfung ---------- */
  const GRADES = [[0, 'E'], [.25, 'D'], [.5, 'C'], [.75, 'B'], [1, 'A'], [1.25, 'S']], gradeOf = q => { let i = 0; while (GRADES[i + 1] && q >= GRADES[i + 1][0] - 1e-9) i++; return i; };
  const trialGames = z => CK.games.filter(g => g.par && g.group === z).sort((a, b) => (CK.quickGames().includes(b) - CK.quickGames().includes(a)) || (a.id < b.id ? -1 : 1)).slice(0, 5);
  const trial = z => {
    const list = trialGames(z), qs = []; if (!list.length) return; let paid = false;
    CK.series({
      step: i => list[i] && { id: list[i].id, opts: CK.fixedOpts(list[i]) },
      bar: i => h(`<div class="f-bar"><strong>${T('Prüfung', 'Trial')}: ${esc(CK.zones[z])}</strong><ol class="f-dots">${list.map((g, k) => `<li class="${k < qs.length ? 'done' : k === i ? 'now' : ''}"><b>${esc(g.name)}</b><small>${k < qs.length ? `${T('Note', 'Grade')} ${GRADES[gradeOf(qs[k])][1]}` : k === i ? T('Jetzt', 'Now') : T('Kommt noch', 'To come')}</small></li>`).join('')}</ol></div>`),
      result: (i, r) => {
        const q = r.valid ? Math.min(1.5, r.ratio) : 0; qs.push(q); const last = i === list.length - 1, k = gradeOf(q); let foot = '', big = GRADES[k][1], better = false;
        if (last) {
          const avg = qs.reduce((a, b) => a + b, 0) / qs.length, all = gradeOf(avg), d = data(), old = isObj(d.trials[z]) ? d.trials[z] : null, was = old ? Number(old.grade) || 0 : -1; big = GRADES[all][1]; let xp = 0;
          if (!paid) { paid = true; better = all > was; d.trialsDone++; if (!old || avg > (Number(old.score) || 0)) d.trials[z] = { grade: all, score: +avg.toFixed(3), at: Date.now() }; xp = 30 + (better ? 25 * (all - Math.max(0, was)) : 0); done(xp); }
          const nx = GRADES[all + 1];
          foot = `<ul class="f-noten">${list.map((g, j) => `<li><b style="color:${CK.heatText(gradeOf(qs[j]) / 5)}">${GRADES[gradeOf(qs[j])][1]}</b><span>${esc(g.name)}</span></li>`).join('')}</ul><p>${T(`Im Schnitt ${num(avg * 100)} % vom Richtwert.`, `${num(avg * 100)} % of the target on average.`)} ${nx ? T(`Note ${nx[1]} gibt es ab ${num(nx[0] * 100)} %.`, `Grade ${nx[1]} starts at ${num(nx[0] * 100)} %.`) : T('Das ist die höchste Note.', 'That is the top grade.')} +${xp} ${HEAT}</p>`;
        }
        const el = h(`<div class="f-mid"><p class="mute">${last ? T(`Gesamtnote ${esc(CK.zones[z])}`, `Overall grade ${esc(CK.zones[z])}`) : `${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}`}</p><div class="huge f-note" style="color:${CK.heatText(GRADES.findIndex(x => x[1] === big) / 5)}">${big}</div>${last ? foot : nextBox(list[i + 1])}
          <div class="acts">${last ? `<button class="btn go" data-again>${T('Noch einmal', 'Try again')}</button><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a>` : `<button class="btn go" data-next>${T('Weiter', 'Next')}</button>`}</div></div>`);
        const b = el.querySelector('[data-again]'); if (b) b.onclick = () => trial(z); CK.sound(k > 2 ? 'win' : 'end'); if (last && better) fx('erupt', .6);
        return { el, last };
      },
      quit: () => { if (qs.length) CK.toast(T('Prüfung abgebrochen. Eine Note gibt es nur für einen ganzen Durchlauf.', 'Trial left. You only get a grade for a full run.')); }
    });
  };

  /* ---------- Seite ---------- */
  const duelBox = want => {
    const all = CK.games.filter(g => g.par).sort((a, b) => a.name.localeCompare(b.name, CK.lang)), recent = CK.recentGames ? CK.recentGames().find(g => g.par && mineOf(g)) : null;
    let g = CK.byId[want] && CK.byId[want].par ? CK.byId[want] : recent || all.find(x => mineOf(x)) || all[0], nr = 0;
    const el = h(`<div class="f-db m-teil">${CK.modusBild('gegen-dich')}<h2>${T('Gegen dich', 'Against yourself')}</h2><p class="mute">${T('Drei Runden gegen deine eigenen Werte. Wer zwei gewinnt, gewinnt.', 'Three rounds against your own scores. Whoever takes two wins.')}</p><label class="f-wahl"><span>${T('Spiel', 'Game')}</span><select class="txt">${all.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><div class="f-gegner"></div></div>`), sel = el.querySelector('select'), box = el.querySelector('.f-gegner');
    const draw = () => {
      const m = mineOf(g), my = ++nr; sel.value = g.id;
      box.replaceChildren(...GHOSTS.map((G, i) => { const b = h(`<button class="taste"${m && i < 3 ? '' : ' disabled'}><b>${G.name}</b><i class="bar"><i style="width:${m && i < 3 ? G.f[1] * 100 : 0}%"></i></i><small>${i < 3 ? m ? `${esc(CK.fmt(g, ghostVal(g, m.best, G.f[1])))}, ${G.what}` : G.what : T('Nur mit Verbindung zur Rangliste', 'Needs a connection to the leaderboard')}</small></button>`); if (i < 3) b.onclick = () => duel(g, i); return b; }));
      if (!m) box.prepend(h(`<p class="f-erst">${T('Hier fehlt noch ein Rekord von dir.', 'There is no record of yours here yet.')}</p>`), h(`<a class="btn" href="#${g.id}">${T(`${esc(g.name)} spielen`, `Play ${esc(g.name)}`)}</a>`));
      const B = CK.board; if (B && B.top) (async () => {
        try { if (!await B.ready || !B.online) return; const o = m ? m.o : CK.optsOf(g), l = await B.top(g.id, CK.variant(g, o), 5); if (my !== nr || !el.isConnected) return; const b = box.lastElementChild, sm = b.querySelector('small'), bk = b.querySelector('.bar>i'), x = Array.isArray(l) && l.find(r => !r.me && Number(r.score) > 0);
          if (!x) { sm.textContent = T('Hier hat noch niemand anders einen Wert.', 'Nobody else has a score here yet.'); return; }
          sm.textContent = `${CK.fmt(g, Number(x.score))}, ${x.name || T('Ohne Namen', 'No name')}`; bk.style.width = '100%'; b.disabled = false; b.onclick = () => duel(g, 3, { o, best: Number(x.score), name: x.name }); } catch { /* ohne Netz bleibt der Knopf gesperrt */ }
      })();
    };
    sel.onchange = () => { g = CK.byId[sel.value]; draw(); }; draw(); return el;
  };
  CK.pages.modi = param => {
    const d = data(), W = CK.waechter, w = W && W.data(), k = w && w.kampf && !w.kampf.ende ? w.kampf : null, siege = W ? W.BOSSE.filter(b => W.sieg(b.id)).length : 0, C = CK.chaos, cd = C && C.data(), pd = CK.party && CK.party.data(), weiter = T('Weiter', 'Continue');
    // Der Kern oben ist der, der gerade dran ist: laufender Kampf, sonst der erste, der noch steht.
    const B = W && (k ? W.boss(k.b) : W.BOSSE.find(b => !W.sieg(b.id)) || W.boss('krakatau')), pr = pd && pd.p && pd.p.zeig !== 'podest', cl = cd && cd.c && !cd.c.ende;
    const kachel = (cls, bild, name, text, wert, knopf) => `<article class="m-kachel ${cls}">${CK.modusBild(bild)}<div><h2>${name}</h2><p>${text}</p><div class="m-fuss">${knopf}<span class="m-best">${wert}</span></div></div></article>`, nr = B ? W.BOSSE.indexOf(B) + 1 : 1;
    const el = h(`<section class="page f-modi"><h1 class="sr">${T('Modi', 'Modes')}</h1>
      ${W ? `<div class="m-kern bleed fl-${B.zone === 'alle' ? 'type' : B.zone}">${CK.modusBild('kern-' + nr, 'm-bild')}<div class="m-text"><h2>${T('Fünf Kerne', 'Five Cores')}</h2><p>${T('Heiz sie mit kurzen Spielen auf, bis sie schmelzen. Jeder verhält sich anders und wird in drei Phasen schneller.', 'Heat them with short games until they melt. Each behaves differently and gets faster over three phases.')}</p><p class="m-best">${k ? T(`Gegen ${esc(B.name)} stehst du bei <b>${k.max - k.hp} von ${k.max} Grad</b>`, `You are at <b>${k.max - k.hp} of ${k.max} degrees</b> against ${esc(B.name)}`) : siege === 5 ? T('Alle fünf geschmolzen', 'All five melted') : T(`${siege} von 5 geschmolzen, als Nächstes <b>${esc(B.name)}</b>`, `${siege} of 5 melted, next up <b>${esc(B.name)}</b>`)}</p><div class="acts"><a class="btn go big" href="#waechter${k ? '/kampf' : ''}">${k ? T('Weiterkämpfen', 'Keep fighting') : T('Zu den Kernen', 'To the cores')}</a></div></div></div>` : ''}
      <div class="m-wand">${kachel('m-anstieg fl-type', 'anstieg', T('Anstieg', 'Climb'), T('Ein kurzes Spiel nach dem anderen, unter dir steigt die Hitze. Jedes verfehlte Ziel bringt sie näher.', 'One short game after another while the heat rises below you. Every missed goal brings it closer.'), d.runBest || d.runPoints ? T(`<b>${num(d.runBest)}</b> ${d.runBest === 1 ? 'Spiel' : 'Spiele'} überstanden`, `<b>${num(d.runBest)}</b> ${d.runBest === 1 ? 'game' : 'games'} survived`) : T('Noch kein Lauf', 'No run yet'), `<button class="btn" data-run>${T('Starten', 'Start')}</button>`)}
        ${C ? kachel('m-chaos fl-reflex', 'chaos', T('Chaos', 'Chaos'), T('Fünf Runden, jede mit einer Regel, die das Bild stört: gespiegelt, kopfüber, fast dunkel.', 'Five rounds, each with a rule that disturbs the picture: mirrored, upside down, almost dark.'), cd.best ? T(`<b>${num(cd.best)}</b> Punkte`, `<b>${num(cd.best)}</b> points`) : T('Noch kein Lauf', 'No run yet'), `<a class="btn" href="#chaos">${cl ? weiter : T('Starten', 'Start')}</a>`) : ''}
        ${CK.party ? kachel('m-party fl-mind', 'runde', T('Runde', 'Party'), T('Zwei bis vier Leute an einem Gerät. Alle bekommen dieselbe Aufgabe.', 'Two to four people on one device. Everyone gets the same task.'), pr ? T('Läuft gerade', 'In progress') : pd.gespielt ? T(`<b>${num(pd.gespielt)}</b> gespielt`, `<b>${num(pd.gespielt)}</b> played`) : T('Noch nie gespielt', 'Never played'), `<a class="btn" href="#party">${pr ? weiter : T('Starten', 'Start')}</a>`) : ''}
        ${CK.duellLink ? kachel('m-link fl-click', 'link', T('Herausforderung', 'Challenge'), T('Spiel eine Runde und wähl im Ergebnis „Freund herausfordern“. Der Link enthält genau deine Aufgabe und deinen Wert.', 'Play a round and choose “Challenge a friend” in the result. The link holds exactly your task and your score.'), '', `<a class="btn" href="#spiele">${T('Spiel wählen', 'Pick a game')}</a>`) : ''}</div>
      <div class="m-unten"><div class="m-teil">${CK.modusBild('pruefung')}<h2>${T('Prüfungen', 'Trials')}</h2><p class="mute">${T('Fünf Spiele eines Bereichs am Stück, am Ende eine Note von E bis S.', 'Five games from one area in a row, with a grade from E to S at the end.')}</p><div class="f-gebiete"></div></div></div></section>`);
    el.querySelector('[data-run]').onclick = run; el.querySelector('.m-unten').append(duelBox(param)); 
    el.querySelector('.f-gebiete').append(...Object.keys(CK.zones).filter(z => trialGames(z).length).map(z => { const t = isObj(d.trials[z]) ? d.trials[z] : null, n = t ? Math.min(5, Math.max(0, Number(t.grade) || 0)) : 0, l = trialGames(z), b = h(`<button data-zone="${z}" class="fl-${z}"><span class="f-stempel taste${t ? ' an' : ''}">${t ? GRADES[n][1] : '–'}</span><span><b>${esc(CK.zones[z])}</b><small>${l.map(g => esc(g.name)).join(', ')}</small></span><em>${t ? `${num(t.score * 100)} %` : T('offen', 'open')}</em></button>`); b.onclick = () => trial(z); return b; }));
    if (CK.byId[param]) requestAnimationFrame(() => { const x = el.querySelector('.f-db'); if (x) x.scrollIntoView({ block: 'center' }); });
    return el;
  };
  CK.nav.push({ id: 'modi', name: T('Modi', 'Modes'), icon: 'swords', order: 15 });
  CK.modes = { run, duel, trial, trialGames, goalAt, riseOf, ghostVal, gradeOf, mineOf };

  CK.css(`
.f-kurz{position:absolute;inset:0;z-index:8;display:grid;place-items:center;text-align:center;padding:20px;background:color-mix(in srgb,var(--bg),transparent 12%);animation:blende .12s}.f-kurz>div{display:grid;gap:16px;justify-items:center}.f-kurz .zahl{line-height:1}.f-kurz span{font-size:19px}
.f-ziel{display:grid;line-height:1.3;color:var(--mute);font-size:14px}.f-ziel b{color:var(--ink);font-size:17px}.f-duell{display:flex;gap:8px 26px;flex-wrap:wrap;color:var(--mute);margin-left:auto}.f-duell>span{display:flex;gap:9px;align-items:center}.f-punkte{display:flex;gap:4px}.f-punkte{gap:6px}.f-punkte i{width:24px;height:16px;border-radius:5px;background:linear-gradient(170deg,#353236,#1e1c1f);box-shadow:inset 0 1px 0 #ffffff2e,0 4px 0 #131214}.f-punkte .an{background:var(--h3);box-shadow:inset 0 1px 0 #ffffff66,0 4px 0 var(--h4),0 4px 16px var(--h3)}
.f-front{position:relative;height:min(100%,420px);min-height:300px;border-bottom:1px solid var(--line);border-top:1px solid var(--line)}.f-front canvas{position:absolute;inset:0;width:100%;height:100%}.f-hoehe{position:absolute;right:calc(100% + 12px);transform:translateY(50%);font-weight:700;font-size:22px;font-stretch:var(--breit);font-variant-numeric:tabular-nums}
.f-run{display:grid!important;grid-template-columns:minmax(150px,300px) minmax(0,1fr);gap:clamp(20px,5vw,80px);align-items:center;padding-left:64px!important}.f-run>div:last-child{display:grid;gap:14px;justify-items:start}.f-run .nums{margin:6px 0}.f-neu{color:var(--acc)}
.f-gegen{list-style:none;margin:6px 0;padding:0;width:min(100%,720px);display:grid;gap:14px}.f-gegen li{display:grid;grid-template-columns:minmax(80px,170px) minmax(0,1fr) auto;gap:6px 18px;align-items:center;color:var(--mute)}.f-gegen li>span{overflow-wrap:anywhere}.f-gegen .bar{height:12px}.f-gegen b{font-size:22px;font-weight:700;font-stretch:var(--breit);letter-spacing:-.02em;min-width:5ch;text-align:right}.f-gegen .sieg{color:var(--ink)}.f-gegen li:not(.sieg) .bar{opacity:.55}
.f-note{font-size:clamp(140px,24vw,330px)!important;line-height:.8!important;text-shadow:0 0 90px color-mix(in srgb,var(--h3),transparent 35%)}.f-noten{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 30px}.f-noten li{display:flex;gap:9px;align-items:baseline;color:var(--mute)}.f-noten b{font:900 28px/1 var(--display)}
.m-kern{position:relative;isolation:isolate;overflow:hidden;height:clamp(420px,47vw,680px);display:flex;align-items:flex-end;margin-top:-72px}.m-kern .m-bild{position:absolute;z-index:-1;inset:0 0 0 auto;width:min(100%,1500px);height:100%;aspect-ratio:auto;border-radius:0;object-position:60% 50%}.m-kern::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,var(--bg),transparent 30%),linear-gradient(90deg,var(--bg) 4%,color-mix(in srgb,var(--bg),transparent 40%) 32%,transparent 58%),linear-gradient(180deg,var(--bg),transparent 22%)}
.m-text{width:100%;max-width:calc(var(--wrap) + 2*var(--pad));margin-inline:auto;padding:0 var(--pad) 44px;display:grid;gap:16px;justify-items:start}.page .m-text h2{margin:0;font-size:clamp(72px,12.500vw,190px);line-height:.86;max-width:4.200em}.m-text p{max-width:44ch;font-size:18px;line-height:1.4}.m-text .acts{margin-top:4px}
.m-best{color:#c3bbb3;font-size:15px}.m-best b{color:var(--acc);font-weight:700}.m-text .m-best{color:var(--ink);font-size:16px}
.m-wand{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;margin-top:14px}.m-kachel{position:relative;isolation:isolate;overflow:hidden;border-radius:var(--r1);min-height:clamp(380px,34vw,520px);grid-column:span 5;display:flex;align-items:flex-end}.m-anstieg,.m-link{grid-column:span 7}
.m-kachel .modbild{position:absolute;inset:0 0 auto;z-index:-2;height:80%;aspect-ratio:auto;border-radius:0;transition:transform .35s var(--ease)}.m-kachel::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,#131214 20%,#131214cc 40%,transparent 66%)}@media(hover:hover){.m-kachel:hover .modbild{transform:scale(1.03)}}
.m-kachel>div{display:grid;gap:10px;padding:22px 24px 24px;width:100%}.page .m-kachel h2{margin:0;font-size:clamp(48px,5.400vw,82px);line-height:.84}.m-kachel p{max-width:50ch;font-size:16px;line-height:1.4;color:#d8d0c8}.m-fuss{display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap;margin-top:6px}
.m-unten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px clamp(28px,4vw,64px);margin-top:64px;align-items:start}.m-teil>.modbild{aspect-ratio:21/9;margin-bottom:-34px;-webkit-mask-image:linear-gradient(#000 50%,transparent);mask-image:linear-gradient(#000 50%,transparent)}.page .m-teil h2{position:relative;margin:0 0 6px;font-size:clamp(44px,5vw,72px)}
.f-gebiete,.f-gegner{display:grid;gap:14px;margin-top:22px}
.f-gebiete button{border:0;background:none;color:var(--ink);text-align:left;display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:18px;align-items:center;min-height:84px;padding:0 0 8px}.f-stempel.taste{width:72px;height:68px;font:900 44px/1 var(--display)}.f-gebiete button:hover:not(:active) .f-stempel{filter:brightness(1.25)}.f-gebiete button:active .f-stempel{transform:translateY(6px);box-shadow:inset 0 1px 0 #ffffff1f,0 2px 0 #131214}.f-gebiete b{display:block;font:800 26px/1.05 var(--display)}.f-gebiete small{display:block;color:var(--mute);font-size:14px;line-height:1.35}.f-gebiete em{font-style:normal;color:var(--mute);font-variant-numeric:tabular-nums}
.f-wahl{display:flex;gap:14px;align-items:center;margin-top:8px;color:var(--mute)}.f-wahl select{flex:1}.f-db .f-gegner{margin-top:18px}.f-gegner .taste{--t:6px;font:inherit;line-height:1.35;text-align:left;justify-items:stretch;display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,38%);gap:2px 18px;align-items:center;min-height:66px;padding:10px 16px;margin-bottom:4px}.f-gegner b{font-size:17px}.f-gegner small{display:block;color:#b5ada6;font-size:14px;line-height:1.35;grid-row:2;grid-column:1/-1}.f-gegner .bar{background:#0c0b0c}.f-gegner .taste:disabled{cursor:default;background:#19171a;box-shadow:inset 0 0 0 1px #ffffff0d}.f-gegner .taste:disabled b{color:var(--mute);font-weight:500}.f-erst{color:var(--mute)}.f-gegner>.btn{justify-self:start;margin-bottom:8px}
@media(max-width:900px){.m-unten{grid-template-columns:minmax(0,1fr)}.m-kachel,.m-anstieg,.m-link{grid-column:1/-1}}
@media(max-width:620px){.m-kern{height:560px;margin-top:-56px}.m-kern .m-bild{height:68%;inset:0 0 auto}.m-kern::after{background:linear-gradient(0deg,var(--bg) 36%,transparent 68%),linear-gradient(180deg,var(--bg),transparent 16%)}.m-text{padding-bottom:24px}.page .m-text h2{font-size:clamp(70px,23vw,110px)}.m-kachel{min-height:400px}.page .m-kachel h2{font-size:clamp(44px,14vw,64px);hyphens:auto;overflow-wrap:anywhere}.m-kachel>div{padding:16px}.f-run{grid-template-columns:minmax(0,1fr);padding-left:0!important;gap:18px}.f-front{height:130px;min-height:0}.f-hoehe{right:0;transform:none;bottom:4px!important}.f-gegen li{grid-template-columns:minmax(0,1fr) auto}.f-gegen .bar{grid-row:2;grid-column:1/-1}.f-gebiete button{grid-template-columns:60px minmax(0,1fr) auto;gap:12px}.f-stempel.taste{width:60px;height:58px;font-size:36px}}
`);
}
