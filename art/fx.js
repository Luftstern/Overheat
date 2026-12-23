/* Overheat – Effekte. Alles ist Wärme im Feld hinter der Seite (CK.feld, core/waerme.js).
   CK.fx.heiss(x, y, kraft 0..1, radius)  Fleck an einer Stelle des Bildschirms, kühlt aus
   CK.fx.burst / erupt                    alte Namen: kurzer bzw. großer Wärmeimpuls · shake / confetti tun nichts mehr
   CK.fx.count(el, von, bis, ms, fmt)     Zahl läuft hoch */
{
  const CK = window.CK, ruhig = () => CK.calm ? CK.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heiss = (x, y, kraft = .5, radius = 40) => { if (CK.feld && !document.hidden && isFinite(x + y)) CK.feld.add(x, y, kraft, radius); };
  const burst = (x, y, { n = 14, power = 1 } = {}) => heiss(x, y, Math.min(.8, .2 + n * .012 * power), Math.min(90, 22 + n));
  const erupt = (power = .5, x, y) => { power = Math.max(.05, Math.min(1, power)); if (x === undefined) { x = innerWidth / 2; y = innerHeight; } heiss(x, y, .35 + power * .6, 60 + power * 160); };
  const runs = new WeakMap();
  const count = (el, from, to, ms = 700, fmt = v => CK.num ? CK.num(Math.round(v)) : Math.round(v)) => {
    if (!el) return; cancelAnimationFrame(runs.get(el)); if (ruhig() || document.hidden || from === to || !(ms > 0)) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), f = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = fmt(k === 1 ? to : from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) runs.set(el, requestAnimationFrame(f)); };
    el.textContent = fmt(from); runs.set(el, requestAnimationFrame(f));
  };
  CK.fx = { heiss, burst, erupt, shake() { }, confetti() { }, count, get active() { return CK.feld && CK.feld.aktiv ? 1 : 0; } };
}
