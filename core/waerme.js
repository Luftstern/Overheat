/* Overheat – Wärmebild. Eine einzige Farbskala für alles: Farbe bedeutet Hitze, Hitze bedeutet Leistung.
   CK.heat(v)         Wert 0..1 → 'rgb(…)' der aktuellen Palette (Wärmebildkamera)
   CK.heatRGB(v)      dasselbe als [r,g,b]
   CK.heatText(v)     wie heat, aber immer lesbar auf der Seite (nie dunkler als Kontrast 4,5)
   CK.heatCss(dir)    'linear-gradient(…)' der Skala für Balken
   CK.waerme(canvas, {zelle, kalt, leit})  Wärmefeld: add(x, y, kraft, radius) in CSS-Pixeln, kühlt von selbst ab, schläft ohne Hitze
     .linie(x0, y0, x1, y1, kraft, radius)  lückenlose Spur zwischen zwei Punkten
   CK.feld            das Feld hinter der ganzen Seite: Zeiger hinterlässt eine schwache Spur, Klick einen Fleck */
{
  // Stützfarben von kalt nach heiß, wie bei echten Wärmebildkameras. Schlüssel = Theme-Kennung.
  const P = {
    sunset: ['#14183a', '#4b1d6b', '#b0245c', '#f0592a', '#ffb52e', '#fff6d8'], // Ironbow
    obsidian: ['#1c1c1f', '#45454a', '#77777c', '#a9a9ac', '#d9d9da', '#ffffff'], // White Hot
    asche: ['#d9dad8', '#b4b6b4', '#8b8d8c', '#606263', '#36383a', '#0c0d0f'], // Black Hot (helle Seite)
    gletscher: ['#0d1b3e', '#164a8c', '#1f8bc4', '#6fc7d9', '#f2c14e', '#fff3cf'], // Arctic
    lagune: ['#101a3c', '#1d4f8f', '#1c9a8a', '#8fc93a', '#f6c026', '#f4482f'], // Rainbow
    dschungel: ['#08160d', '#0f3d22', '#1f7a3a', '#5cb82f', '#c3e53a', '#fbffd6'], // Nachtsicht
    magma: ['#1a0a0a', '#54110f', '#a51d12', '#e4481a', '#ffa032', '#fff0c4'], // Rotglut
    mitternacht: ['#0b1030', '#24308a', '#5a3fc0', '#bd4897', '#ff8d6a', '#ffe9cf'], // Fusion
    zucker: ['#17131a', '#5b2140', '#a33a52', '#d97757', '#eec07a', '#fbf1da'], // Sepia
    krakatau: ['#020203', '#2a0508', '#7d0a10', '#ff2b12', '#ffd000', '#ffffff'] // geheim
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), root = document.documentElement;
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  let set = '', lut = null, text = 0;
  const table = () => {
    const s = root.dataset.set || 'sunset'; if (s === set && lut) return lut; set = s;
    const p = (P[s] || P.sunset).map(rgb), l = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) { const x = i / 255 * 5, k = Math.min(4, x | 0), f = x - k; for (let c = 0; c < 3; c++) l[i * 3 + c] = p[k][c] + (p[k + 1][c] - p[k][c]) * f; }
    lut = l; const bg = lum(s === 'asche' ? [231, 232, 230] : [12, 13, 16]);
    text = 0; for (let i = 0; i < 256; i++) { const a = lum([l[i * 3], l[i * 3 + 1], l[i * 3 + 2]]); if ((Math.max(a, bg) + .05) / (Math.min(a, bg) + .05) >= 4.6) { text = i / 255; break; } }
    return l;
  };
  const cl = v => Math.max(0, Math.min(1, +v || 0));
  CK.heatRGB = v => { const l = table(), i = Math.round(cl(v) * 255) * 3; return [l[i], l[i + 1], l[i + 2]]; };
  CK.heat = v => `rgb(${CK.heatRGB(v).join(' ')})`;
  CK.heatText = v => { table(); return CK.heat(text + cl(v) * (1 - text)); };
  CK.heatCss = (dir = '90deg') => `linear-gradient(${dir},${(P[root.dataset.set] || P.sunset).join(',')})`;
  CK.heatPalettes = P;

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

  /* ---------- Feld hinter der Seite ---------- */
  const cv = document.getElementById('feld');
  if (cv) {
    const f = CK.feld = CK.waerme(cv, { zelle: innerWidth > 1700 ? 12 : 9, kalt: .972, leit: .2 }), spielt = () => document.body.classList.contains('playing');
    let lx = 0, ly = 0, lt = 0;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || calm() || spielt()) return; const t = performance.now(), d = Math.hypot(e.clientX - lx, e.clientY - ly); if (d < 6) return;
      if (t - lt < 120) f.linie(lx, ly, e.clientX, e.clientY, Math.min(.05, .012 + d * .0006), 34); lx = e.clientX; ly = e.clientY; lt = t;
    }, { passive: true });
    // Erst im nächsten Bild zeichnen: Klick- und Reaktionsmessungen laufen vorher. Spiele auf der Bühne färben selbst.
    addEventListener('pointerdown', e => { if (!spielt()) { const { clientX: x, clientY: y } = e; requestAnimationFrame(() => f.add(x, y, .62, 40)); } }, { passive: true });
  }
}
