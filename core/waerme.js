/* Overheat – Flammen. Eine Farbskala je Bereich: Farbe bedeutet Hitze, Hitze bedeutet Leistung.
   CK.flamme(zone)    die sechs Stützfarben (kalt → heiß) des Bereichs, ohne Angabe die der aktuellen Seite
   CK.heat(v)         Wert 0..1 → 'rgb(…)' der aktuellen Palette (Wärmebildkamera)
   CK.heatRGB(v)      dasselbe als [r,g,b]
   CK.heatText(v)     wie heat, aber immer lesbar auf der Seite (nie dunkler als Kontrast 4,5)
   CK.heatCss(dir)    'linear-gradient(…)' der Skala für Balken
   CK.waerme(canvas, {zelle, kalt, leit})  Wärmefeld: add(x, y, kraft, radius) in CSS-Pixeln, kühlt von selbst ab, schläft ohne Hitze
     .linie(x0, y0, x1, y1, kraft, radius)  lückenlose Spur zwischen zwei Punkten
   CK.feld            weiches Licht hinter der ganzen Seite: add(x, y, kraft, radius), Klick macht einen Fleck
   CK.glut(0..1)      Schein von unten über die ganze Seite, folgt im Spiel der Hitzeleiste */
{
  const root = document.documentElement;
  // Stützfarben von kalt nach heiß, wie bei echten Wärmebildkameras. Schlüssel = Theme-Kennung.
  const P = {
    obsidian: ['#161517', '#3c3a3c', '#767274', '#c9c4be', '#e6e1da', '#ffffff'],
    asche: ['#17130f', '#46382a', '#8a6a45', '#d9a566', '#edc795', '#fff1dc'],
    gletscher: ['#07141a', '#0b3c4e', '#12809e', '#3cc8ea', '#8be2f5', '#e2f9ff'],
    lagune: ['#061614', '#0a423b', '#108a7a', '#26d3bb', '#7ce9d9', '#dcfcf7'],
    dschungel: ['#10150a', '#2f420e', '#668c14', '#aede2a', '#cdee75', '#f3fcd9'],
    magma: ['#1a0605', '#560d08', '#ad1a0c', '#ff3b1e', '#ff8064', '#ffe0d6'],
    mitternacht: ['#0f0a1c', '#2e1a63', '#5a31c0', '#8d5cff', '#b396ff', '#ebe2ff'],
    zucker: ['#1a0a15', '#521640', '#a5287c', '#f04fb6', '#f78fd0', '#ffe0f3'],
    krakatau: ['#171204', '#4d3a06', '#a37c08', '#ffcf1c', '#ffe06c', '#fff8d9']
  };
  // Standard „Vier Flammen“ (sunset): jeder Bereich hat seine eigene
  const Z = {
    type: ['#1a0d08', '#4a1408', '#a52a08', '#ff5a1c', '#ff9a4a', '#ffe3c4'],
    click: ['#080d1c', '#0b2358', '#1446b8', '#2a7bff', '#74a9ff', '#dbe8ff'],
    reflex: ['#1a080d', '#500a1c', '#a30c34', '#ff2a50', '#ff7089', '#ffdbe1'],
    mind: ['#07150d', '#0a3a20', '#0f7a41', '#22d07a', '#73e8a9', '#d8fbe6']
  };
  const flamme = z => P[root.dataset.set] || Z[z || root.dataset.zone] || Z.type; // z: type, click, reflex, mind
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  let set = '', lut = null, text = 0;
  const table = () => {
    const s = (root.dataset.set || '') + '/' + (root.dataset.zone || ''); if (s === set && lut) return lut; set = s;
    const p = flamme().map(rgb), l = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) { const x = i / 255 * 5, k = Math.min(4, x | 0), f = x - k; for (let c = 0; c < 3; c++) l[i * 3 + c] = p[k][c] + (p[k + 1][c] - p[k][c]) * f; }
    lut = l; const bg = lum([12, 11, 12]);
    text = 0; for (let i = 0; i < 256; i++) { const a = lum([l[i * 3], l[i * 3 + 1], l[i * 3 + 2]]); if ((Math.max(a, bg) + .05) / (Math.min(a, bg) + .05) >= 4.6) { text = i / 255; break; } }
    return l;
  };
  const cl = v => Math.max(0, Math.min(1, +v || 0));
  CK.heatRGB = v => { const l = table(), i = Math.round(cl(v) * 255) * 3; return [l[i], l[i + 1], l[i + 2]]; };
  CK.heat = v => `rgb(${CK.heatRGB(v).join(' ')})`;
  CK.heatText = v => { table(); return CK.heat(text + cl(v) * (1 - text)); };
  CK.heatCss = (dir = '90deg') => `linear-gradient(${dir},${flamme().join(',')})`;
  CK.heatPalettes = { ...P, sunset: Z.type }; CK.flamme = flamme;

  const calm = () => root.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  CK.waerme = (cv, { zelle = 9, kalt = .965, leit = .16, staerke = 1 } = {}) => {
    const x = cv.getContext('2d'); let w = 0, h = 0, a, b, img, raf = 0, heiss = false, neu = true, alt = 0, rest = 0;
    try { new ResizeObserver(() => { neu = true; }).observe(cv); } catch { }
    const size = () => {
      if (!neu) return; const nb = cv.clientWidth, nho = cv.clientHeight; if (nb && nho) neu = false; // clientWidth: unabhängig von transform
      const nw = Math.max(2, Math.ceil(nb / zelle)), nh = Math.max(2, Math.ceil(nho / zelle)); if (nw === w && nh === h) return;
      w = cv.width = nw; h = cv.height = nh; a = new Float32Array(w * h); b = new Float32Array(w * h); img = x.createImageData(w, h);
    };
    const paint = () => {
      const l = table(), d = img.data; let max = 0;
      for (let i = 0, n = w * h; i < n; i++) { const v = a[i]; if (v > max) max = v; const k = Math.min(255, v * staerke * 255 | 0) * 3, j = i * 4; d[j] = l[k]; d[j + 1] = l[k + 1]; d[j + 2] = l[k + 2]; d[j + 3] = Math.min(255, v * 660); }
      x.putImageData(img, 0, 0); return max;
    };
    const step = () => {
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const k = y * w + i, v = a[k], s = (i ? a[k - 1] : v) + (i < w - 1 ? a[k + 1] : v) + (y ? a[k - w] : v) + (y < h - 1 ? a[k + w] : v); b[k] = (v + (s / 4 - v) * leit * 4 * .25) * kalt; }
      [a, b] = [b, a];
    };
    // Feste Schritte von 1/60 s, damit alles auf 120-Hz-Bildschirmen gleich schnell auskühlt
    const tick = t => {
      raf = 0; if (!cv.isConnected) return; if (document.hidden) { alt = 0; raf = requestAnimationFrame(tick); return; }
      rest = Math.min(50, rest + (alt ? t - alt : 16.7)); alt = t; let n = 0; while (rest >= 16) { rest -= 16.667; step(); n++; }
      if (n) { size(); heiss = paint() > .006; } if (heiss || !n) raf = requestAnimationFrame(tick); else { alt = rest = 0; a.fill(0); x.clearRect(0, 0, w, h); }
    };
    const los = () => { if (!raf) raf = requestAnimationFrame(tick); };
    return {
      add(px, py, kraft = .5, radius = 40, still = false) {
        size(); const cx = px / zelle, cy = py / zelle, r = Math.max(.8, radius / zelle), R = Math.ceil(r * 2.4);
        for (let j = Math.max(0, cy - R | 0); j <= Math.min(h - 1, cy + R); j++) for (let i = Math.max(0, cx - R | 0); i <= Math.min(w - 1, cx + R); i++) { const k = j * w + i; a[k] = Math.min(1.15, a[k] + kraft * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (r * r))); }
        if (still) return; if (calm()) { paint(); clearTimeout(cv._t); cv._t = setTimeout(() => { a.fill(0); x.clearRect(0, 0, w, h); }, 500); } else los();
      },
      linie(x0, y0, x1, y1, kraft = .5, radius = 40) { const n = Math.min(40, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (radius * .7))) || 1; for (let i = 1; i <= n; i++) this.add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, kraft, radius, i < n); },
      clear() { if (a) { a.fill(0); x.clearRect(0, 0, w, h); } }, size, get aktiv() { return !!raf; }
    };
  };

  /* ---------- Licht hinter der Seite ----------
     #feld: weiche Lichtflecken (CK.feld.add), kühlen aus. #glut: Schein des Bereichs von unten, Stärke setzt core/hitze.js über CK.glut(0..1). */
  const cv = document.getElementById('feld');
  if (cv) {
    const T = 8, x = cv.getContext('2d'); let l = [], raf = 0, alt = 0, neu = true; const spielt = () => document.body.classList.contains('playing');
    addEventListener('resize', () => { neu = true; });
    const male = t => {
      raf = 0; const dt = Math.min(60, alt ? t - alt : 16); alt = t; if (neu) { neu = false; cv.width = Math.ceil(innerWidth / T); cv.height = Math.ceil(innerHeight / T); }
      x.clearRect(0, 0, cv.width, cv.height); l = l.filter(p => (p.a += dt) < p.d);
      if (document.hidden) l = []; for (const p of l) { const k = (1 - p.a / p.d) ** 2; CK.stoff.schein(x, p.x / T, p.y / T, p.r / T * (1 + .25 * p.a / p.d), p.k * k); }
      if (l.length) raf = requestAnimationFrame(male); else alt = 0;
    };
    const add = (X, Y, kraft = .5, radius = 40) => { if (!isFinite(X + Y) || !CK.stoff) return; if (l.length > 40) l.shift(); l.push({ x: X, y: Y, k: Math.min(.8, kraft * .8), r: 60 + radius * 4, a: 0, d: calm() ? 260 : 700 }); if (!raf) raf = requestAnimationFrame(male); };
    CK.feld = { add, linie(x0, y0, x1, y1, k, r) { add(x1, y1, k, r); }, clear() { l = []; }, size() { neu = true; }, get aktiv() { return !!raf; } };
    // Erst im nächsten Bild zeichnen: Klick- und Reaktionsmessungen laufen vorher. Spiele auf der Bühne leuchten selbst.
    addEventListener('pointerdown', e => { if (!spielt()) add(e.clientX, e.clientY, .3, 18); }, { passive: true });
    const g = document.createElement('div'); g.id = 'glut'; g.setAttribute('aria-hidden', 'true'); cv.before(g); // davor, damit das Korn des Felds auch diesen Verlauf bricht
    { const n = document.createElement('canvas'), q = n.getContext('2d'); n.width = n.height = 128; const im = q.createImageData(128, 128); for (let i = 0; i < 16384; i++) im.data.set(Math.random() < .5 ? [255, 255, 255, Math.random() * 5 | 0] : [0, 0, 0, Math.random() * 16 | 0], i * 4); q.putImageData(im, 0, 0); cv.style.setProperty('--korn', `url(${n.toDataURL()})`); }
    let war = -1;
    CK.glut = v => { v = Math.round(cl(v) * 50) / 50; if (v !== war) { war = v; g.style.opacity = .22 + v * .78; } }; CK.glut(0);
  }
}
