/* Spielfluss: ein Wert von 0 bis 1, den gute Aktionen heben und Fehler senken. Er steuert nur, wie dicht die Musik spielt,
   ist nirgends zu sehen und ändert nie Punkte, Rekorde oder Regeln. CK.on('overheat', ({an}) => …) meldet Anfang und Ende. */
{
  const CK = window.CK;
  const OHNE = new Set(['tastentest']), STILL = new Set(['reaktion', 'takt', 'tastentest', 'fabrik']); // STILL: eigene Klänge sind Teil der Aufgabe
  const TON = { hit: 1, combo: 1, win: 1.6, erupt: 1.6, unlock: 1, click: .45, key: .5 };
  // Kurze Runden steigen schneller, sonst kämen sie nie oben an.
  const TEMPO = { cps: 3, leertaste: 1.8, alphabet: 2, rennen: 2, tipptest: 2, wortregen: 1.2, farbfalle: 1.5, doppelklick: 1.5, reaktion: 1.7, zahlen: 1.8, sequenz: 1.1, schulte: 1.2, fabrik: .6, geysir: 1.4, blitzwort: 1.8, lichter: 2.4, minen: 1.6, rohre: .9, anagramm: .8 };
  let r = null; // laufende Runde {g, wert, an, rest, mal, vor, takt, k, uhr}
  const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), spielt = () => !!r && !!CK.cur && (CK.cur.state === 'playing' || r.g.id === 'fabrik');

  const gut = (st = 1) => {
    if (!spielt()) return; const t = performance.now(), dt = klemm((t - r.vor) / 1000, 0, 3.2); r.vor = t;
    if (r.an) { r.rest = Math.min(9, r.rest + .22 * st); return; }
    // Zuwachs nach vergangener Zeit: ruhige Denkspiele und schnelle Klickspiele brauchen ähnlich lang.
    r.wert = Math.min(1, r.wert + klemm(dt * .076, .012, .22) * st * r.k);
  };
  const schlecht = () => { if (!spielt()) return; if (r.an) r.rest -= 1.4; else r.wert = Math.max(0, r.wert - .16); };
  const ton = (n, v) => { if (n === 'error') schlecht(); else if (TON[n]) gut(TON[n]); };

  const takt = () => {
    if (!r) return; const t = performance.now(), dt = Math.min(.5, (t - r.takt) / 1000); r.takt = t; if (!spielt()) return;
    if (r.an) { r.rest -= dt; r.wert = klemm(r.rest / 7, 0, 1); if (r.rest <= 0) { r.wert = .22; schalte(false); } }
    else if (r.wert >= 1) schalte(true);
    else if (t - r.vor > 2600) r.wert = Math.max(0, r.wert - .035 * dt);
  };
  const schalte = an => {
    if (r.an === an) return; r.an = an; r.rest = 7; if (an) r.mal++;
    CK.emit('overheat', { an, g: r.g });
  };

  const ende = () => { if (!r) return; clearInterval(r.uhr); const mal = r.mal; if (r.an) { r.an = false; CK.emit('overheat', { an: false, g: r.g }); } r = null; CK.musik && CK.musik.stop(); return mal; };
  // Vom Kern beim Aufbau jeder Runde gerufen
  const mount = g => {
    ende(); if (OHNE.has(g.id)) return; const t = performance.now();
    r = { g, wert: 0, an: false, rest: 0, mal: 0, vor: t, takt: t, k: TEMPO[g.id] || 1 };
    r.uhr = setInterval(takt, 100);
  };
  CK.on('start', ({ g }) => { if (r) r.vor = r.takt = performance.now(); if (!STILL.has(g.id) && CK.musik) CK.musik.start(g.group); });

  CK.hitze = { gut, schlecht, ton, mount, ende, get wert() { return r ? r.wert : 0; }, get an() { return !!r && r.an; }, get mal() { return r ? r.mal : 0; } };
}
