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
  const nextBox = (g, extra = '') => `<div class="f-next"><p class="mute">${T('Als Nächstes', 'Up next')}</p><b>${esc(g.name)}</b><span>${esc(g.how)}</span>${extra}</div>`;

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
      for (let i = 0; i < W; i++) { const u = i / W, w = h0 + .022 * Math.sin(u * 7 + t / 520) + .016 * Math.sin(u * 17 - t / 310) + .01 * Math.sin(u * 31 + t / 190); for (let j = 0; j < H; j++) { const y = 1 - j / H, d = w - y, v = h0 <= 0 && d < .02 ? 0 : d > 0 ? Math.min(1, .5 + d * 1.15 + .05 * Math.sin(u * 9 + y * 14 - t / 260)) : .5 * Math.exp(d * 13), c = CK.heatRGB(v), n = (j * W + i) * 4; im.data[n] = c[0]; im.data[n + 1] = c[1]; im.data[n + 2] = c[2]; im.data[n + 3] = Math.min(255, v * 900); } }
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
    const el = h(`<div class="f-db"><h2>${T('Gegen dich', 'Against yourself')}</h2><p class="mute">${T('Drei Runden gegen deine eigenen Werte. Wer zwei gewinnt, gewinnt.', 'Three rounds against your own scores. Whoever takes two wins.')}</p><label class="f-wahl"><span>${T('Spiel', 'Game')}</span><select class="txt">${all.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><div class="f-gegner"></div></div>`), sel = el.querySelector('select'), box = el.querySelector('.f-gegner');
    const draw = () => {
      const m = mineOf(g), my = ++nr; sel.value = g.id;
      box.replaceChildren(...GHOSTS.map((G, i) => { const b = h(`<button${m && i < 3 ? '' : ' disabled'}><b>${G.name}</b><i class="bar"><i style="width:${m && i < 3 ? G.f[1] * 100 : 0}%"></i></i><small>${i < 3 ? m ? `${esc(CK.fmt(g, ghostVal(g, m.best, G.f[1])))}, ${G.what}` : G.what : T('Nur mit Verbindung zur Rangliste', 'Needs a connection to the leaderboard')}</small></button>`); if (i < 3) b.onclick = () => duel(g, i); return b; }));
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
    const zeile = (cls, name, text, wert, knopf) => `<div class="m-zeile ${cls}"><h2>${name}</h2><p>${text}</p><p class="m-best">${wert}</p>${knopf}</div>`;
    const el = h(`<section class="page f-modi">
      ${W ? `<div class="m-kern"><div class="m-bild" aria-hidden="true">${W.figur(B, k ? 'p' + W.phase(k) : siege === 5 ? 'p3' : 'p1', k ? W.waerme(k) : siege === 5 ? .9 : .12)}</div><div class="m-text"><h1>${T('Fünf Kerne', 'Five Cores')}</h1><p>${T('Heiz sie mit kurzen Spielen auf, bis sie schmelzen. Jeder verhält sich anders und wird in drei Phasen schneller.', 'Heat them with short games until they melt. Each behaves differently and gets faster over three phases.')}</p><p class="m-best">${k ? T(`Gegen ${esc(B.name)} stehst du bei <b>${k.max - k.hp} von ${k.max} Grad</b>`, `You are at <b>${k.max - k.hp} of ${k.max} degrees</b> against ${esc(B.name)}`) : siege === 5 ? T('Alle fünf geschmolzen', 'All five melted') : T(`${siege} von 5 geschmolzen, als Nächstes <b>${esc(B.name)}</b>`, `${siege} of 5 melted, next up <b>${esc(B.name)}</b>`)}</p><div class="acts"><a class="btn go" href="#waechter${k ? '/kampf' : ''}">${k ? T('Weiterkämpfen', 'Keep fighting') : T('Zu den Kernen', 'To the cores')}</a></div></div></div>` : ''}
      <div class="m-liste">${zeile('m-anstieg', T('Anstieg', 'Climb'), T('Ein kurzes Spiel nach dem anderen, unter dir steigt die Hitze. Jedes verfehlte Ziel bringt sie näher.', 'One short game after another while the heat rises below you. Every missed goal brings it closer.'), d.runBest || d.runPoints ? T(`<b>${num(d.runBest)}</b> ${d.runBest === 1 ? 'Spiel' : 'Spiele'} überstanden`, `<b>${num(d.runBest)}</b> ${d.runBest === 1 ? 'game' : 'games'} survived`) : T('noch kein Lauf', 'no run yet'), `<button class="btn" data-run>${T('Starten', 'Start')}</button>`)}
        ${C ? zeile('m-chaos', T('Chaos', 'Chaos'), T('Fünf Runden, jede mit einer Regel, die das Bild stört: gespiegelt, kopfüber, fast dunkel.', 'Five rounds, each with a rule that disturbs the picture: mirrored, upside down, almost dark.'), cd.best ? T(`<b>${num(cd.best)}</b> Punkte`, `<b>${num(cd.best)}</b> points`) : T('noch kein Lauf', 'no run yet'), `<a class="btn" href="#chaos">${cl ? weiter : T('Starten', 'Start')}</a>`) : ''}
        ${CK.party ? zeile('m-party', T('Runde', 'Party'), T('Zwei bis vier Leute an einem Gerät. Alle bekommen dieselbe Aufgabe.', 'Two to four people on one device. Everyone gets the same task.'), pr ? T('läuft gerade', 'in progress') : pd.gespielt ? T(`<b>${num(pd.gespielt)}</b> gespielt`, `<b>${num(pd.gespielt)}</b> played`) : T('noch nie gespielt', 'never played'), `<a class="btn" href="#party">${pr ? weiter : T('Starten', 'Start')}</a>`) : ''}
        ${CK.duellLink ? zeile('m-link', T('Herausforderung', 'Challenge'), T('Spiel eine Runde und wähl im Ergebnis „Freund herausfordern“. Der Link enthält genau deine Aufgabe und deinen Wert.', 'Play a round and choose “Challenge a friend” in the result. The link holds exactly your task and your score.'), T('per Link', 'by link'), `<a class="btn" href="#spiele">${T('Spiel wählen', 'Pick a game')}</a>`) : ''}</div>
      <div class="m-unten"><div><h2>${T('Prüfungen', 'Trials')}</h2><p class="mute">${T('Fünf Spiele eines Bereichs am Stück, am Ende eine Note von E bis S.', 'Five games from one area in a row, with a grade from E to S at the end.')}</p><div class="f-gebiete"></div></div></div></section>`);
    el.querySelector('[data-run]').onclick = run; el.querySelector('.m-unten').append(duelBox(param)); if (W) requestAnimationFrame(() => W.wecke(el));
    el.querySelector('.f-gebiete').append(...Object.keys(CK.zones).filter(z => trialGames(z).length).map(z => { const t = isObj(d.trials[z]) ? d.trials[z] : null, n = t ? Math.min(5, Math.max(0, Number(t.grade) || 0)) : 0, l = trialGames(z), b = h(`<button data-zone="${z}"><span class="f-stempel"${t ? ` style="color:${CK.heatText(n / 5)}"` : ''}>${t ? GRADES[n][1] : '–'}</span><span><b>${esc(CK.zones[z])}</b><small>${l.map(g => esc(g.name)).join(', ')}</small></span><em>${t ? `${num(t.score * 100)} %` : T('offen', 'open')}</em></button>`); b.onclick = () => trial(z); return b; }));
    if (CK.byId[param]) requestAnimationFrame(() => { const x = el.querySelector('.f-db'); if (x) x.scrollIntoView({ block: 'center' }); });
    return el;
  };
  CK.nav.push({ id: 'modi', name: T('Modi', 'Modes'), icon: 'swords', order: 15 });
  CK.modes = { run, duel, trial, trialGames, goalAt, riseOf, ghostVal, gradeOf, mineOf };

  CK.css(`
.f-kurz{position:absolute;inset:0;z-index:8;display:grid;place-items:center;text-align:center;padding:20px;background:color-mix(in srgb,var(--bg),transparent 12%);animation:blende .12s}.f-kurz>div{display:grid;gap:16px;justify-items:center}.f-kurz .zahl{line-height:1}.f-kurz span{font-size:19px}
.f-ziel{display:grid;line-height:1.3;color:var(--mute);font-size:14px}.f-ziel b{color:var(--ink);font-size:17px}.f-duell{display:flex;gap:8px 26px;flex-wrap:wrap;color:var(--mute);margin-left:auto}.f-duell>span{display:flex;gap:9px;align-items:center}.f-punkte{display:flex;gap:4px}.f-punkte i{width:18px;height:4px;background:var(--line)}.f-punkte .an{background:var(--acc)}
.f-front{position:relative;height:min(100%,420px);min-height:300px;border-bottom:1px solid var(--line);border-top:1px solid var(--line)}.f-front canvas{position:absolute;inset:0;width:100%;height:100%}.f-hoehe{position:absolute;right:calc(100% + 12px);transform:translateY(50%);font-weight:700;font-size:22px;font-stretch:var(--breit);font-variant-numeric:tabular-nums}
.f-run{display:grid!important;grid-template-columns:minmax(150px,300px) minmax(0,1fr);gap:clamp(20px,5vw,80px);align-items:center;padding-left:64px!important}.f-run>div:last-child{display:grid;gap:14px;justify-items:start}.f-run .nums{margin:6px 0}.f-neu{color:var(--acc)}
.f-gegen{list-style:none;margin:6px 0;padding:0;width:min(100%,720px);display:grid;gap:14px}.f-gegen li{display:grid;grid-template-columns:minmax(80px,170px) minmax(0,1fr) auto;gap:6px 18px;align-items:center;color:var(--mute)}.f-gegen li>span{overflow-wrap:anywhere}.f-gegen .bar{height:12px}.f-gegen b{font-size:22px;font-weight:700;font-stretch:var(--breit);letter-spacing:-.02em;min-width:5ch;text-align:right}.f-gegen .sieg{color:var(--ink)}.f-gegen li:not(.sieg) .bar{opacity:.55}
.f-note{font-size:clamp(100px,17vw,200px)!important}.f-noten{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 30px}.f-noten li{display:flex;gap:9px;align-items:baseline;color:var(--mute)}.f-noten b{font-size:20px;font-weight:700}
.m-kern{position:relative;display:grid;align-items:center;min-height:clamp(330px,34vw,460px)}.m-bild{position:absolute;right:-3%;top:-54px;bottom:-34px;width:62%;display:grid;justify-items:center;pointer-events:none}.m-bild .w-figur{width:auto;max-width:100%;aspect-ratio:440/374}.m-text{position:relative;display:grid;gap:16px;max-width:430px}.m-text h1{margin:0!important;font-size:clamp(40px,6vw,84px);line-height:.95;letter-spacing:-.045em}.m-text p{color:var(--mute);font-size:17px}.m-text .acts{margin-top:6px}
.m-best b{color:var(--acc)}.m-text .m-best{color:var(--ink)}.m-text .m-best b{color:inherit}
.m-liste{border-top:1px solid var(--line)}.m-zeile{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,2.4fr) minmax(0,1fr) 140px;gap:6px 28px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}.m-zeile h2{margin:0!important}.m-zeile p{color:var(--mute);font-size:15px;line-height:1.45}.m-zeile .btn{justify-self:end;width:100%}.m-zeile:hover h2{color:var(--weiss)}
.m-unten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(30px,6vw,96px)}.f-gebiete,.f-gegner{display:grid;margin-top:14px;border-top:1px solid var(--line)}
.f-gebiete button{border:0;background:none;color:var(--ink);text-align:left;display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:14px;align-items:center;min-height:76px;padding:10px 0;border-bottom:1px solid var(--line)}.f-stempel{font-weight:700;font-size:44px;line-height:1;font-stretch:var(--breit);color:var(--mute)}.f-gebiete b,.f-gegner b{display:block;font-size:17px}.f-gebiete small,.f-gegner small{display:block;color:var(--mute);font-size:14px;line-height:1.35}.f-gebiete em{font-style:normal;color:var(--mute);font-variant-numeric:tabular-nums}.f-gebiete button:hover,.f-gegner button:hover:enabled{border-bottom-color:var(--mute);color:var(--weiss)}
.f-wahl{display:flex;gap:14px;align-items:center;margin-top:8px;color:var(--mute)}.f-wahl select{flex:1}.f-db .f-gegner{margin-top:16px}.f-gegner button{border:0;background:none;color:var(--ink);text-align:left;display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,38%);gap:2px 18px;align-items:center;min-height:62px;padding:10px 0;border-bottom:1px solid var(--line)}.f-gegner small{grid-row:2;grid-column:1/-1}.f-gegner button:disabled{cursor:default}.f-gegner button:disabled b{color:var(--mute);font-weight:500}.f-erst{padding:14px 0 10px;color:var(--mute)}.f-gegner>.btn{justify-self:start;margin-bottom:12px}
@media(max-width:900px){.m-unten{grid-template-columns:minmax(0,1fr)}.m-zeile{grid-template-columns:minmax(0,1fr) 140px}.m-zeile p{grid-column:1/-1;grid-row:2}.m-zeile .m-best{grid-row:3}}
@media(max-width:620px){.m-kern{display:block;min-height:0;padding-bottom:26px}.m-bild{position:relative;inset:auto;width:100%;height:min(74vw,300px);margin:-14px 0 -28px}.m-bild .w-figur{height:100%}.m-text h1{font-size:clamp(38px,12vw,56px)}.m-zeile{grid-template-columns:minmax(0,1fr) auto}.m-zeile .btn{width:auto}.f-run{grid-template-columns:minmax(0,1fr);padding-left:0!important;gap:18px}.f-front{height:130px;min-height:0}.f-hoehe{right:0;transform:none;bottom:4px!important}.f-gegen li{grid-template-columns:minmax(0,1fr) auto}.f-gegen .bar{grid-row:2;grid-column:1/-1}.f-gebiete button{grid-template-columns:44px minmax(0,1fr) auto}.f-stempel{font-size:36px}}
`);
}
