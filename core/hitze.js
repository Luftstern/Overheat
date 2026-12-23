/* Overheat-Leiste: gute Aktionen heizen die Bühne auf, voll heißt OVERHEAT (ein paar Sekunden brennt der Rahmen).
   Nur Schau: ändert nie Punkte, Rekorde oder Regeln. CK.hitze.gut()/schlecht() rechnen nur, gezeichnet wird im eigenen Takt,
   deshalb kosten sie eine Eingabe nichts. CK.on('overheat', ({an}) => …) meldet Anfang und Ende. */
{
  const CK = window.CK, { h, T } = CK;
  // Hier zählen Millisekunden oder Farben: nur Leiste und ruhiger Rand, keine Flammen, kein Schriftzug.
  const LEISE = new Set(['cps', 'reaktion', 'tipptest', 'aim', 'farbton', 'farbfalle', 'blitzwort']);
  const OHNE = new Set(['tastentest']), STILL = new Set(['reaktion', 'takt', 'tastentest', 'fabrik']); // STILL: eigene Klänge sind Teil der Aufgabe
  const TON = { hit: 1, combo: 1, win: 1.6, erupt: 1.6, unlock: 1, click: .45, key: .5 };
  // Kurze Runden heizen schneller, sonst käme Overheat dort nie.
  const TEMPO = { cps: 3, leertaste: 1.8, alphabet: 2, rennen: 2, tipptest: 2, wortregen: 1.2, farbfalle: 1.5, doppelklick: 1.5, reaktion: 1.7, zahlen: 1.8, sequenz: 1.1, schulte: 1.2, fabrik: .6, geysir: 1.4, blitzwort: 1.8, lichter: 2.4, minen: 1.6, rohre: .9, anagramm: .8 };
  const FLAMME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c1 4-5 6.500-5 12.500a5.500 5.500 0 0 0 11 .6c.2-3-1.600-4.600-2-7-1.400.7-2 2-2 3.400C12.200 9 13.500 5 12 1.500z"/><path class="kern" d="M12.300 12.500c-1.800 1.700-2.800 3-2.800 4.600a2.700 2.700 0 0 0 5.400 0c0-1.700-1.400-2.700-2.600-4.600z"/></svg>';
  let r = null; // laufende Runde {g, stage, bar, fuell, rand, wert, an, rest, vor, uhr, leise}
  const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), spielt = () => !!r && !!CK.cur && (CK.cur.state === 'playing' || r.g.id === 'fabrik');

  const gut = (st = 1) => {
    if (!spielt()) return; const t = performance.now(), dt = klemm((t - r.vor) / 1000, 0, 3.2); r.vor = t;
    if (r.an) { r.rest = Math.min(9, r.rest + .22 * st); return; }
    // Zuwachs nach vergangener Zeit: ruhige Denkspiele und schnelle Klickspiele füllen die Leiste ähnlich lang.
    r.wert = Math.min(1, r.wert + klemm(dt * .076, .012, .22) * st * r.k);
  };
  const schlecht = () => { if (!spielt()) return; if (r.an) r.rest -= 1.4; else r.wert = Math.max(0, r.wert - .16); r.zuck = true; };
  const ton = (n, v) => { if (n === 'error') schlecht(); else if (TON[n]) gut(TON[n]); };

  const takt = () => {
    if (!r) return; const t = performance.now(), dt = Math.min(.5, (t - r.takt) / 1000); r.takt = t; if (!spielt()) return;
    if (r.an) { r.rest -= dt; r.wert = klemm(r.rest / 7, 0, 1); if (r.rest <= 0) { r.wert = .22; schalte(false); } }
    else if (r.wert >= 1) schalte(true);
    else if (t - r.vor > 2600) r.wert = Math.max(0, r.wert - .035 * dt);
    zeig();
  };
  const zeig = () => {
    const p = Math.round(r.wert * 250) / 250; if (p !== r.p) { r.p = p; r.fuell.style.transform = `translateX(${(p - 1) * 100}%)`; r.rand.style.opacity = r.an ? 1 : r.leise ? 0 : Math.max(0, p - .35) * .55; r.bar.classList.toggle('warm', p > .62); }
    if (r.zuck) { r.zuck = false; if (!CK.calm() && r.bar.animate) r.bar.animate([0, -4, 4, -2, 0].map(x => ({ transform: `translateX(${x}px)` })), 220); }
  };
  const schalte = an => {
    if (r.an === an) return; r.an = an; r.rest = 7; r.stage.classList.toggle('overheat', an); r.bar.classList.toggle('voll', an); document.body.classList.toggle('overheat', an);
    if (an) { r.mal++; if (r.g.id !== 'reaktion' && r.g.id !== 'takt') CK.sound('overheat'); if (!CK.calm() && !r.leise) { ruf(); feuer(r.stage); } } else loesch();
    CK.emit('overheat', { an, g: r.g });
  };
  const ruf = () => { const e = h(`<div class="ovruf" aria-hidden="true"><b>Overheat</b></div>`); r.stage.before(e); e.style.top = r.stage.offsetTop + 'px'; r.ruf = e; setTimeout(() => e.remove(), 1500); };

  /* ---------- Flammen hinter der Bühne ---------- */
  let F = null;
  const loesch = () => { if (F) F.aus = true; };
  const weg = () => { if (!F) return; cancelAnimationFrame(F.id); F.cv.remove(); F = null; };
  const feuer = stage => {
    weg(); const HO = 74, TI = Math.min(260, stage.offsetHeight), st = getComputedStyle(document.documentElement), farb = ['--click', '--lava', '--sun'].map(n => st.getPropertyValue(n).trim() || '#ffb21f');
    const B = stage.offsetWidth, re = stage.getBoundingClientRect(), SE = Math.floor(klemm(Math.min(re.left, document.documentElement.clientWidth - re.right), 0, 34)), W = B + 2 * SE, H = HO + TI;
    const cv = h('<canvas class="ovfeuer" aria-hidden="true"></canvas>'), g = cv.getContext('2d'), d = Math.min(1.5, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d;
    cv.style.cssText = `width:${W}px;height:${H}px;left:${stage.offsetLeft - SE}px;top:${stage.offsetTop - HO}px`; stage.before(cv);
    const f = F = { cv, aus: false, k: 0, id: 0 }, n = Math.max(8, Math.round(B / 46)), P = Array.from({ length: Math.min(34, 10 + B / 40) }, () => ({ x: Math.random() * B, y: Math.random() * HO, v: 40 + Math.random() * 70, s: 1.5 + Math.random() * 2.8, o: Math.random() * 6 }));
    let last = performance.now(); const t0 = last;
    const lauf = t => {
      if (F !== f) return; if (!cv.isConnected || document.hidden) return weg();
      const dt = Math.min(.05, (t - last) / 1000), z = (t - t0) / 1000; last = t; f.k += ((f.aus ? 0 : 1) - f.k) * Math.min(1, dt * (f.aus ? 5 : 7)); if (f.aus && f.k < .03) return weg();
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      for (let l = 0; l < 3; l++) {
        const gr = [1, .68, .38][l] * f.k, w = B / n; g.fillStyle = farb[l]; g.beginPath(); g.moveTo(SE - 2, HO + 40); g.lineTo(SE - 2, HO);
        for (let i = 0; i < n; i++) { // Zungen auf der Oberkante, jede mit eigenem Flackern
          const a = .5 + .28 * Math.sin(z * 7.3 + i * 2.1 + l) + .22 * Math.sin(z * 11.7 + i * 5.3), hoch = (18 + 46 * a) * gr, x = SE + i * w, sw = Math.sin(z * 4 + i * 1.7) * w * .34;
          g.bezierCurveTo(x - w * .1, HO - hoch * .5, x + w * .42 + sw * .5, HO - hoch * .46, x + w * .5 + sw, HO - hoch); g.bezierCurveTo(x + w * .6 + sw * .5, HO - hoch * .62, x + w * 1.12, HO - hoch * .5, x + w, HO - 3);
        }
        g.lineTo(W - SE + 2, HO + 40); g.fill();
        if (SE > 6) for (const li of [1, 0]) { // Seiten: schmale Zungen, die nach oben lecken
          const m = Math.round(TI / 40), b = SE * .92 * gr; g.beginPath(); const X = q => li ? SE + 3 - q : W - SE - 3 + q; g.moveTo(X(-20), HO + TI); g.lineTo(X(0), HO + TI);
          for (let i = m; i > 0; i--) { const y = HO + i * TI / m, a = (.45 + .55 * Math.abs(Math.sin(z * 5.1 + i * 1.9 + li))) * (1 - i / m * .72); g.quadraticCurveTo(X(b * a * .9), y - 4, X(b * a), y - 38 - 8 * a); g.quadraticCurveTo(X(b * a * .3), y - 34, X(2), y - TI / m); }
          g.lineTo(X(-20), HO); g.fill();
        }
      }
      g.fillStyle = farb[1]; for (const p of P) { p.y -= p.v * dt; if (p.y < -4) { p.y = HO; p.x = Math.random() * B; } const q = p.y / HO; g.globalAlpha = f.k * Math.min(1, q * 2); g.beginPath(); g.arc(SE + p.x + Math.sin(z * 3 + p.o) * 7, p.y, p.s, 0, 7); g.fill(); } g.globalAlpha = 1;
      f.id = requestAnimationFrame(lauf);
    }; f.id = requestAnimationFrame(lauf);
  };

  const ende = () => { if (!r) return; clearInterval(r.uhr); const mal = r.mal; if (r.an) { r.an = false; CK.emit('overheat', { an: false, g: r.g }); } r.stage.classList.remove('overheat'); document.body.classList.remove('overheat'); if (r.ruf) r.ruf.remove(); r.bar.remove(); r.rand.remove(); r = null; weg(); CK.musik && CK.musik.stop(); return mal; };
  // Vom Kern beim Aufbau jeder Runde gerufen
  const mount = (g, stage) => {
    ende(); if (OHNE.has(g.id)) return; const bar = h(`<div class="hitze" aria-hidden="true"><div><i></i></div>${FLAMME}</div>`), rand = h('<div class="glutrand" aria-hidden="true"></div>'), t = performance.now();
    stage.append(rand, bar); r = { g, stage, bar, rand, fuell: bar.querySelector('i'), wert: 0, p: -1, an: false, rest: 0, mal: 0, vor: t, takt: t, k: TEMPO[g.id] || 1, leise: LEISE.has(g.id) }; if (r.leise) rand.classList.add('ruhig');
    r.uhr = setInterval(takt, 100); zeig();
  };
  CK.on('start', ({ g }) => { if (r) r.vor = r.takt = performance.now(); if (!STILL.has(g.id) && CK.musik) CK.musik.start(g.group); });

  CK.hitze = { gut, schlecht, ton, mount, ende, get wert() { return r ? r.wert : 0; }, get an() { return !!r && r.an; }, get mal() { return r ? r.mal : 0; } };

  CK.css(`
  .play{position:relative}
  .stage>.root:not(:last-child){padding-top:8px}
  .hitze{position:absolute;z-index:6;left:26px;right:18px;top:7px;height:10px;display:flex;align-items:center;gap:5px;pointer-events:none}
  .hitze>div{flex:1;height:8px;border-radius:8px;overflow:hidden;background:color-mix(in srgb,var(--deep),#000 18%)}
  .hitze i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,var(--click),var(--lava) 75%,var(--sun));transform:translateX(-100%);transition:transform .16s linear}
  .hitze svg{width:22px;height:22px;flex:none;margin:-7px 0;fill:var(--line);transition:transform .2s}
  .hitze svg .kern{fill:none}.hitze.warm svg{fill:var(--click)}.hitze.voll svg{fill:var(--lava);transform:scale(1.35)}.hitze.voll svg .kern{fill:var(--sun)}
  .glutrand{position:absolute;z-index:5;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;box-shadow:inset 0 0 0 4px var(--lava),inset 0 0 30px 2px color-mix(in srgb,var(--click),transparent 25%)}
  .glutrand.ruhig{box-shadow:inset 0 0 0 4px var(--lava)}
  .stage.overheat{box-shadow:0 8px 0 var(--lava),0 20px 0 var(--click)}
  .ovfeuer{position:absolute;pointer-events:none}
  .ovruf{position:absolute;z-index:7;left:0;right:0;display:grid;place-items:center;height:170px;margin-top:-170px;overflow:hidden;pointer-events:none}
  .ovruf b{position:absolute;bottom:6px;font:400 clamp(38px,6vw,70px)/1 var(--display);color:#2e0c18;background:var(--lava);padding:.06em .34em .16em;border-radius:20px 16px 24px 14px;box-shadow:0 7px 0 var(--click);animation:ovruf 1.5s both}
  @keyframes ovruf{0%{transform:scale(2.1) rotate(5deg);opacity:0}14%{transform:scale(.94) rotate(-3deg);opacity:1}22%{transform:scale(1) rotate(-2deg)}80%{transform:scale(1) rotate(-2deg);opacity:1}to{transform:translateY(-22px) scale(.9) rotate(-2deg);opacity:0}}
  @media(max-width:760px){.hitze{left:18px;right:12px}}`);
}
