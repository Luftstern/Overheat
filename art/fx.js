/* CK.fx.count(el, von, bis, ms, fmt)      Zahl läuft hoch
   CK.fx.splitter(x, y, {n, kraft, farben, fall})  flache Splitter von einer Bildschirmstelle (clientX/clientY) · CK.fx.mitte(el, o) von der Mitte eines Elements
   CK.fx.pop(el, stärke) federt auf · nein(el) ruckt bei Fehlern · rein(liste, abstand) Elemente nacheinander · leinwand() → { ring, text, rest, male(x2d, dt in ms) } für Canvas
   CK.fx.stoss(el, k)                       Element staucht kurz. Alles aus bei „Weniger Bewegung“. */
{
  const CK = window.CK, ruhig = () => CK.calm ? CK.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const runs = new WeakMap();
  const count = (el, from, to, ms = 700, fmt = v => CK.num ? CK.num(Math.round(v)) : Math.round(v)) => {
    if (!el) return; cancelAnimationFrame(runs.get(el)); if (ruhig() || document.hidden || from === to || !(ms > 0)) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), f = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = fmt(k === 1 ? to : from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) runs.set(el, requestAnimationFrame(f)); };
    el.textContent = fmt(from); runs.set(el, requestAnimationFrame(f));
  };

  /* Splitter: flache Dreiecke, Balken und Quadrate fliegen von einer Bildschirmstelle weg. Eine Zeichenfläche für alles, sie läuft nur, solange etwas fliegt. */
  let v = null, x = null, an = 0, last = 0; const teile = [];
  const lauf = t => {
    const dt = Math.min(.04, (t - last) / 1e3); last = t; x.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = teile.length; i--;) { const p = teile[i]; p.z += dt; if (p.z >= p.dauer) { teile.splice(i, 1); continue; } p.vx *= 1 - 2.6 * dt; p.vy = p.vy * (1 - 2.6 * dt) + p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; const g = p.g * (1 - (p.z / p.dauer) ** 3); x.save(); x.translate(p.x, p.y); x.rotate(p.w + p.dw * p.z); x.fillStyle = p.f; if (p.art === 0) { x.beginPath(); x.moveTo(-g, -g * .5); x.lineTo(g, 0); x.lineTo(-g, g * .5); x.fill(); } else x.fillRect(-g, -g * (p.art === 1 ? .28 : .8), g * 2, g * (p.art === 1 ? .56 : 1.6)); x.restore(); }
    if (teile.length) an = requestAnimationFrame(lauf); else { an = 0; v.remove(); }
  };
  const splitter = (X, Y, { n = 10, kraft = 1, farben, fall = 700 } = {}) => {
    if (ruhig() || document.hidden) return; const F = farben || [CK.farbe('acc'), CK.farbe('zwei'), CK.farbe('dunkel')];
    if (!v) { v = document.createElement('canvas'); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:85'; x = v.getContext('2d'); }
    if (!v.isConnected) { (document.fullscreenElement || document.body).append(v); const r = Math.min(2, devicePixelRatio || 1); v.width = innerWidth * r; v.height = innerHeight * r; x.setTransform(r, 0, 0, r, 0, 0); }
    for (let i = 0; i < n && teile.length < 240; i++) { const a = Math.random() * 6.283, s = (160 + Math.random() * 420) * kraft; teile.push({ x: X, y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90 * kraft, g: (5 + Math.random() * 9) * Math.sqrt(kraft), w: a, dw: (Math.random() - .5) * 14, f: F[i % F.length], art: i % 3, z: 0, dauer: .35 + Math.random() * .4, fall }); }
    if (!an) { last = performance.now(); an = requestAnimationFrame(lauf); }
  };
  const mitte = (el, o) => { const r = el.getBoundingClientRect(); splitter(r.left + r.width / 2, r.top + r.height / 2, o); };
  // Element kurz stauchen und zurückfedern lassen
  const stoss = (el, k = .06) => { if (!ruhig() && el && el.animate) el.animate([{ scale: `${1 + k} ${1 - k}` }, { scale: `${1 - k * .5} ${1 + k * .5}`, offset: .5 }, { scale: '1 1' }], { duration: 170, easing: 'ease-out' }); };
  const EASE = 'cubic-bezier(.2,.7,.3,1)', spiel = (el, bilder, o) => { if (el && el.animate && !ruhig()) el.animate(bilder, { easing: EASE, ...o }); };
  const pop = (el, k = 1) => spiel(el, [{ scale: 1 + .08 * k }, { scale: 1 }], { duration: 160 });
  const nein = el => spiel(el, [{ translate: '0' }, { translate: '-7px' }, { translate: '5px' }, { translate: '0' }], { duration: 150 });
  const rein = (l, d = 24) => [...l].forEach((el, i) => spiel(el, [{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0' }], { duration: 160, delay: Math.min(i * d, 400), fill: 'backwards' }));
  const leinwand = () => {
    let l = []; const add = e => { if (!ruhig() && l.length < 60) l.push({ t: 0, ...e }); };
    return {
      ring: (x, y, r, farbe) => add({ a: 'ring', x, y, r, farbe, d: 260 }), text: (x, y, text, farbe) => add({ a: 'text', x, y, text, farbe, d: 620 }), rest: (x, y, w, h, farbe, vx = 0) => add({ a: 'rest', x, y, w, h, farbe, vx, d: 700 }),
      male(c, dt) {
        if (!l.length) return; c.save();
        l = l.filter(e => {
          e.t += dt; const k = e.t / e.d; if (k >= 1) return false; const aus = 1 - (1 - k) ** 3; c.globalAlpha = 1 - k; const f = e.farbe || CK.farbe('acc');
          if (e.a === 'ring') { c.strokeStyle = f; c.lineWidth = 5; c.beginPath(); c.arc(e.x, e.y, e.r * (1 + .7 * aus), 0, 7); c.stroke(); }
          else if (e.a === 'text') { c.fillStyle = f; c.font = 'italic 900 24px Archivo,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.text, e.x, e.y - 34 * aus); }
          else { const s = e.t / 1000; c.fillStyle = f; c.fillRect(e.x + e.vx * s, e.y + 700 * s * s, e.w, e.h); }
          return true;
        }); c.restore();
      }
    };
  };
  CK.fx = { count, splitter, mitte, stoss, pop, nein, rein, leinwand };
}
