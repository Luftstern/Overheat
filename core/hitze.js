/* Hitzeleiste: dünne Skala über der Bühne. Gute Aktionen heizen sie auf, voll heißt Overheat (ein paar Sekunden Weißglut).
   Nur Schau: ändert nie Punkte, Rekorde oder Regeln. CK.hitze.gut()/schlecht() rechnen nur, gezeichnet wird im eigenen Takt,
   deshalb kosten sie eine Eingabe nichts. CK.on('overheat', ({an}) => …) meldet Anfang und Ende. */
{
  const CK = window.CK, { h } = CK;
  // Hier zählen Millisekunden oder Farben: nur die Leiste, keine Wärme auf der Seite.
  const LEISE = new Set(['cps', 'reaktion', 'tipptest', 'aim', 'farbton', 'farbfalle', 'blitzwort']);
  const OHNE = new Set(['tastentest']), STILL = new Set(['reaktion', 'takt', 'tastentest', 'fabrik']); // STILL: eigene Klänge sind Teil der Aufgabe
  const TON = { hit: 1, combo: 1, win: 1.6, erupt: 1.6, unlock: 1, click: .45, key: .5 };
  // Kurze Runden heizen schneller, sonst käme Overheat dort nie.
  const TEMPO = { cps: 3, leertaste: 1.8, alphabet: 2, rennen: 2, tipptest: 2, wortregen: 1.2, farbfalle: 1.5, doppelklick: 1.5, reaktion: 1.7, zahlen: 1.8, sequenz: 1.1, schulte: 1.2, fabrik: .6, geysir: 1.4, blitzwort: 1.8, lichter: 2.4, minen: 1.6, rohre: .9, anagramm: .8 };
  let r = null; // laufende Runde {g, stage, bar, kalt, wert, an, rest, vor, uhr, leise}
  const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), spielt = () => !!r && !!CK.cur && (CK.cur.state === 'playing' || r.g.id === 'fabrik');

  const gut = (st = 1) => {
    if (!spielt()) return; const t = performance.now(), dt = klemm((t - r.vor) / 1000, 0, 3.2); r.vor = t;
    if (r.an) { r.rest = Math.min(9, r.rest + .22 * st); return; }
    // Zuwachs nach vergangener Zeit: ruhige Denkspiele und schnelle Klickspiele füllen die Leiste ähnlich lang.
    r.wert = Math.min(1, r.wert + klemm(dt * .076, .012, .22) * st * r.k);
  };
  const schlecht = () => { if (!spielt()) return; if (r.an) r.rest -= 1.4; else r.wert = Math.max(0, r.wert - .16); };
  const ton = (n, v) => { if (n === 'error') schlecht(); else if (TON[n]) gut(TON[n]); };

  const takt = () => {
    if (!r) return; const t = performance.now(), dt = Math.min(.5, (t - r.takt) / 1000); r.takt = t; if (!spielt()) return;
    if (r.an) { r.rest -= dt; r.wert = klemm(r.rest / 7, 0, 1); if (r.rest <= 0) { r.wert = .22; schalte(false); } }
    else if (r.wert >= 1) schalte(true);
    else if (t - r.vor > 2600) r.wert = Math.max(0, r.wert - .035 * dt);
    zeig();
  };
  const zeig = () => {
    const p = Math.round(r.wert * 250) / 250; if (p !== r.p) { r.p = p; r.kalt.style.transform = `scaleX(${1 - p})`; r.spitze.style.transform = `translateX(${p * 100}%)`; r.spitze.style.opacity = Math.min(1, p * 4); if (CK.glut && !r.leise) CK.glut(r.an ? 1 : p * .7); }
    // Solange Overheat läuft, strahlt die Leiste Wärme auf die Seite ab
    if (r.an && !r.leise && !CK.calm() && !document.hidden && CK.fx && CK.fx.heiss) { const b = r.bar.getBoundingClientRect(); if (b.top > 0 && b.width) CK.fx.heiss(b.left + Math.random() * b.width, b.top, .22, 34); }
  };
  const schalte = an => {
    if (r.an === an) return; r.an = an; r.rest = 7; r.stage.classList.toggle('overheat', an); r.bar.classList.toggle('voll', an); document.body.classList.toggle('overheat', an);
    if (an) { r.mal++; if (r.g.id !== 'reaktion' && r.g.id !== 'takt') CK.sound('overheat'); }
    CK.emit('overheat', { an, g: r.g });
  };

  const ende = () => { if (!r) return; clearInterval(r.uhr); const mal = r.mal; if (r.an) { r.an = false; CK.emit('overheat', { an: false, g: r.g }); } r.stage.classList.remove('overheat'); document.body.classList.remove('overheat'); r.bar.remove(); r = null; if (CK.glut) CK.glut(0); CK.musik && CK.musik.stop(); return mal; };
  // Vom Kern beim Aufbau jeder Runde gerufen
  const mount = (g, stage) => {
    ende(); if (OHNE.has(g.id)) return; const bar = h('<div class="hitze" aria-hidden="true"><span><i></i></span><b></b></div>'), t = performance.now();
    stage.append(bar); r = { g, stage, bar, kalt: bar.querySelector('i'), spitze: bar.lastElementChild, wert: 0, p: -1, an: false, rest: 0, mal: 0, vor: t, takt: t, k: TEMPO[g.id] || 1, leise: LEISE.has(g.id) };
    r.uhr = setInterval(takt, 100); zeig();
  };
  CK.on('start', ({ g }) => { if (r) r.vor = r.takt = performance.now(); if (!STILL.has(g.id) && CK.musik) CK.musik.start(g.group); });

  CK.hitze = { gut, schlecht, ton, mount, ende, get wert() { return r ? r.wert : 0; }, get an() { return !!r && r.an; }, get mal() { return r ? r.mal : 0; } };

  CK.css(`
  .stage>.root:not(:last-child){padding-top:20px}
  .hitze{position:absolute;z-index:6;left:0;right:0;top:2px;height:8px;pointer-events:none}
  .hitze span{position:absolute;inset:0;overflow:hidden;border-radius:4px;background:linear-gradient(#ffffff38,transparent 45%),linear-gradient(90deg,var(--h1),var(--h2) 35%,var(--h3) 70%,var(--h4) 92%,var(--h5))}
  .hitze i{position:absolute;inset:0;background:linear-gradient(#0f0e10,#232125);transform-origin:right;transition:transform .16s linear}
  .hitze b{position:absolute;inset:0;transition:transform .16s linear,opacity .2s}
  .hitze b::before{content:"";position:absolute;left:-70px;top:-32px;width:100px;height:72px;background:radial-gradient(closest-side,color-mix(in srgb,var(--h3),transparent 45%),transparent)}
  .hitze.voll span{background:linear-gradient(var(--h5),var(--h4));box-shadow:0 0 30px 4px color-mix(in srgb,var(--h3),transparent 35%)}.hitze.voll b{display:none}`);
}
