/* Overheat – Effekte: Funken, Ausbruch, Konfetti, Rütteln, Zählen.
   Ein einziges Canvas über der Seite; es hängt nur im DOM und zeichnet nur, solange Teilchen leben. */
(() => {
  const CK = window.CK = window.CK || {};
  const still = matchMedia('(prefers-reduced-motion: reduce)'), ruhig = () => document.documentElement.classList.contains('calm') || (CK.calm ? CK.calm() : still.matches), MAX = 420;
  let cv, g, W = 0, H = 0, raf = 0, last = 0, P = [];
  let farb = {}, satz; const token = n => { const s = document.documentElement.dataset.set; if (s !== satz) { satz = s; farb = {}; } return farb[n] = farb[n] || getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#ffb21f'; }; // je Theme einmal lesen
  const off = () => ruhig() || document.hidden;
  const size = () => { if (!cv) return; const d = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const end = () => { cancelAnimationFrame(raf); raf = 0; P.length = 0; if (cv) cv.remove(); };
  const wake = () => {
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); g = cv.getContext('2d'); addEventListener('resize', () => raf && size()); document.addEventListener('visibilitychange', () => document.hidden && raf && end()); }
    if (!raf) { document.body.append(cv); size(); last = performance.now(); raf = requestAnimationFrame(loop); }
  };
  const loop = t => {
    const dt = Math.min(.04, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H);
    let n = 0;
    for (const p of P) {
      p.t += dt; if (p.t < 0) { P[n++] = p; continue; } if (p.t >= p.life || p.y > H + 60) continue;
      p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; if (p.vy > p.vmax) p.vy = p.vmax; p.x += p.vx * dt; p.y += p.vy * dt; P[n++] = p;
      const k = p.t / p.life, s = p.r * (p.kind === 'paper' ? 1 : 1 - k * k); if (s < .3) continue;
      g.fillStyle = k < p.cool ? p.c : p.c2; g.globalAlpha = p.kind === 'smoke' ? .55 * (1 - k) : 1;
      if (p.kind === 'paper') { const a = p.rot + p.t * p.spin, c = Math.cos(a), si = Math.sin(a), f = Math.cos(p.t * p.flip) * s, l = s * .62; g.globalAlpha = k > .8 ? (1 - k) * 5 : 1; g.beginPath(); g.moveTo(p.x + c * f - si * l, p.y + si * f + c * l); g.lineTo(p.x - c * f - si * l, p.y - si * f + c * l); g.lineTo(p.x - c * f + si * l, p.y - si * f - c * l); g.lineTo(p.x + c * f + si * l, p.y + si * f - c * l); g.fill(); }
      else if (p.kind === 'smoke') { g.beginPath(); g.arc(p.x, p.y, p.r * (1 + k * 1.6), 0, 7); g.fill(); }
      else { // Lavatropfen: in Flugrichtung gestreckt
        const v = Math.hypot(p.vx, p.vy), q = 1 + Math.min(1.7, v / 420), a = Math.atan2(p.vy, p.vx); g.beginPath(); g.ellipse(p.x, p.y, s * q, s / Math.sqrt(q), a, 0, 7); g.fill();
      }
    }
    P.length = n; g.globalAlpha = 1; raf = 0; if (n) raf = requestAnimationFrame(loop); else end();
  };
  const add = o => { if (P.length < MAX) P.push({ t: 0, g: 900, drag: .6, vmax: 1400, cool: .55, kind: 'drop', ...o }); };
  const R = (a, b) => a + Math.random() * (b - a);

  const burst = (x, y, { n = 14, color, power = 1, up = .5 } = {}) => {
    if (off()) return; const l = color || token('--lava'), h = color || token('--sun'), c2 = color || token('--click');
    for (let i = 0; i < Math.min(80, n); i++) { const a = R(0, 6.283), v = R(90, 380) * power; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220 * up * power, r: R(2.5, 6.5), life: R(.35, .8), c: Math.random() < .35 ? h : l, c2 }); }
    wake();
  };
  // power 0..1. x,y ist der Kraterrand in Fensterkoordinaten; ohne Angabe sucht der Effekt die Szene.
  const erupt = (power = .5, x, y) => {
    power = Math.max(.05, Math.min(1, power)); CK.art && CK.art.pulse && CK.art.pulse(power);
    if (off()) return;
    if (x === undefined) { const c = document.querySelector('.scene [data-krater]'), r = c && c.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < innerHeight) { x = r.left + r.width / 2; y = r.top + r.height / 2; } else { x = innerWidth / 2; y = innerHeight + 10; } }
    const l = token('--lava'), h = token('--sun'), c2 = token('--click'), sm = token('--rock2'), hoch = y > innerHeight ? 1.5 : 1;
    for (let i = 0; i < 20 + power * 190; i++) { const v = R(260, 560 + power * 620) * hoch, a = -Math.PI / 2 + R(-.52, .52) * (1 + power * .3); add({ t: -R(0, .1 + power * .8), x: x + R(-12, 12), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(3, 6 + power * 9), life: R(1, 1.9), c: Math.random() < .3 ? h : l, c2, drag: .25 }); }
    if (power > .3) for (let i = 0; i < 10; i++) add({ t: -R(0, .5), kind: 'smoke', x: x + R(-20, 20), y, vx: R(-60, 60), vy: R(-260, -120), g: 0, r: R(14, 30), life: R(1.2, 2.2), c: sm, c2: sm });
    if (power > .55) shake(document.querySelector('.scene') || document.querySelector('.stage'), power);
    wake();
  };
  const confetti = (n = 120) => {
    if (off()) return; const cs = ['--lava', '--type', '--click', '--reflex', '--mind', '--c1'].map(token);
    for (let i = 0; i < Math.min(200, n); i++) { const c = cs[i % cs.length], li = i % 2; add({ kind: 'paper', t: -R(0, .25), x: li ? -10 : innerWidth + 10, y: innerHeight * R(.55, .8), vx: (li ? 1 : -1) * R(150, innerWidth * .8 + 200), vy: R(-1050, -450), g: 780, drag: 1.1, vmax: 190, r: R(5, 10), life: R(2.2, 3.6), c, c2: c, rot: R(0, 6), spin: R(-5, 5), flip: R(4, 11) }); }
    wake();
  };
  const shake = (el, power = .5) => {
    if (off() || !el || !el.animate) return; const d = 2 + Math.min(1, power) * 9;
    el.animate([0, 1, -.8, .6, -.4, .2, 0].map((k, i) => ({ transform: `translate(${(k * d).toFixed(1)}px,${(k * d * (i % 2 ? -.6 : .5)).toFixed(1)}px)` })), { duration: 180 + 260 * power, easing: 'linear' });
  };
  const runs = new WeakMap();
  const count = (el, from, to, ms = 700, fmt = v => CK.num ? CK.num(Math.round(v)) : Math.round(v)) => {
    if (!el) return; cancelAnimationFrame(runs.get(el)); if (off() || from === to || !(ms > 0)) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), f = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = fmt(k === 1 ? to : from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) runs.set(el, requestAnimationFrame(f)); };
    el.textContent = fmt(from); runs.set(el, requestAnimationFrame(f));
  };
  CK.fx = { burst, erupt, confetti, shake, count, get active() { return P.length; } };
})();
