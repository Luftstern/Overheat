/* Overheat – Material. Damit Canvas-Spiele aussehen wie die 3D-Bilder: matte schwarze Körper, Licht von links oben, Heißes glüht in der Flamme des Bereichs.
   Alle Funktionen bekommen den 2D-Kontext zuerst, Maße in den Einheiten des Kontexts. heiss 0 = kalt … 1 = glühend.
   CK.stoff.block(x, X, Y, W, H, {heiss, tiefe, r, hell, text, zone})   Tastenkappe von schräg oben; X/Y/W/H ist die Oberseite, tiefe ragt nach unten
   CK.stoff.quader(x, X, Y, W, H, {heiss, r})                          flacher Körper mit Lichtkante, ohne Seitenfläche (Wände, Balken)
   CK.stoff.kugel(x, X, Y, R, {heiss, hell, zone})                      Kugel mit Glanzlicht
   CK.stoff.schein(x, X, Y, R, kraft, zone)                             weiches Glühen, additiv, aus einem Vorratsbild (billig)
   CK.stoff.boden(x, W, H, {licht:[X, Y, R, kraft], zone})              dunkler Boden, der Licht spiegelt
   CK.stoff.mix(a, b, k)                                                zwei Hexfarben mischen → 'rgb(…)' */
{
  const CK = window.CK, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), cl = v => Math.max(0, Math.min(1, +v || 0));
  const mc = new Map();
  const mix = (a, b, k) => { k = Math.round(cl(k) * 24); const s = a + b + k; let c = mc.get(s); if (!c) { const p = rgb(a), q = rgb(b); c = `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k / 24)).join(' ')})`; if (mc.size > 4000) mc.clear(); mc.set(s, c); } return c; };
  const mix6 = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.roundRect(X, Y, W, H, Math.max(0, Math.min(r, W / 2, H / 2))); };
  const bilder = new Map();
  const lichtbild = farbe => {
    let c = bilder.get(farbe); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64), [r, gg, b] = rgb(farbe);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgb(${r} ${gg} ${b} / ${((1 - i / 8) ** 2.4).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); bilder.set(farbe, c); return c;
  };
  const schein = (x, X, Y, R, kraft = .6, zone) => { if (kraft <= .01) return; const o = x.globalCompositeOperation, a = x.globalAlpha; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * cl(kraft); x.drawImage(lichtbild(CK.flamme(zone)[3]), X - R, Y - R, R * 2, R * 2); x.globalCompositeOperation = o; x.globalAlpha = a; };
  const kante = (x, X, Y, W, r, a) => { x.fillStyle = `rgb(255 255 255 / ${a})`; x.fillRect(X + r * .7, Y, W - r * 1.4, Math.max(1, W * .012)); };
  const block = (x, X, Y, W, H, { heiss = 0, tiefe = H * .18, r = Math.min(W, H) * .16, hell = false, text = '', zone, glanz = true } = {}) => {
    const f = CK.flamme(zone), k = cl(heiss); if (k > .15 && glanz) schein(x, X + W / 2, Y + H / 2 + tiefe, Math.max(W, H) * 1.25, k * .55, zone);
    rr(x, X, Y + tiefe * .4, W, H + tiefe * .6, r); x.fillStyle = hell ? '#9d968e' : mix('#131214', f[4], k); x.fill();
    rr(x, X, Y, W, H, r); const g = x.createLinearGradient(X, Y, X + W * .3, Y + H); if (hell) { g.addColorStop(0, '#fbf6ef'); g.addColorStop(1, '#ddd6cd'); } else { g.addColorStop(0, mix('#353236', f[3], k)); g.addColorStop(1, mix('#1f1d20', mix6(f[3], f[2], .3), k)); } x.fillStyle = g; x.fill();
    kante(x, X, Y, W, r, hell ? .9 : .16 + k * .3);
    if (text !== '') { x.fillStyle = hell ? '#1b1a1c' : k > .55 ? '#140806' : '#efe9e2'; x.font = `800 ${Math.round(Math.min(H * .56, W * 1.1 / Math.max(1, String(text).length * .52)))}px "Big Shoulders","Arial Narrow",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, X + W / 2, Y + H * .53); }
  };
  const quader = (x, X, Y, W, H, { heiss = 0, r = 4, zone } = {}) => { const f = CK.flamme(zone), k = cl(heiss); rr(x, X, Y, W, H, r); const g = x.createLinearGradient(X, Y, X, Y + H); g.addColorStop(0, mix('#312e32', f[4], k)); g.addColorStop(1, mix('#19171a', f[3], k)); x.fillStyle = g; x.fill(); kante(x, X, Y, W, r, .14 + k * .3); };
  const kugel = (x, X, Y, R, { heiss = 0, hell = false, zone } = {}) => {
    const f = CK.flamme(zone), k = cl(heiss); if (k > .1) schein(x, X, Y, R * 3, k * .6, zone);
    const g = x.createRadialGradient(X - R * .35, Y - R * .42, R * .05, X, Y, R * 1.04);
    if (hell) { g.addColorStop(0, '#fff'); g.addColorStop(.55, '#e6dfd6'); g.addColorStop(1, '#8d857d'); } else { g.addColorStop(0, mix('#6a656a', f[5], k)); g.addColorStop(.32, mix('#343135', f[4], k)); g.addColorStop(1, mix('#121113', f[3], k)); }
    x.beginPath(); x.arc(X, Y, R, 0, 7); x.fillStyle = g; x.fill();
  };
  const boden = (x, W, H, { licht, zone } = {}) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#121112'); g.addColorStop(1, '#1b191c'); x.fillStyle = g; x.fillRect(0, 0, W, H); if (licht) schein(x, licht[0], licht[1], licht[2], licht[3] ?? .3, zone); };
  CK.stoff = { block, quader, kugel, schein, boden, mix };
}
