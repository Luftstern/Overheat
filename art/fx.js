/* CK.fx.count(el, von, bis, ms, fmt): Zahl läuft hoch. */
{
  const CK = window.CK, ruhig = () => CK.calm ? CK.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const runs = new WeakMap();
  const count = (el, from, to, ms = 700, fmt = v => CK.num ? CK.num(Math.round(v)) : Math.round(v)) => {
    if (!el) return; cancelAnimationFrame(runs.get(el)); if (ruhig() || document.hidden || from === to || !(ms > 0)) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), f = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = fmt(k === 1 ? to : from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) runs.set(el, requestAnimationFrame(f)); };
    el.textContent = fmt(from); runs.set(el, requestAnimationFrame(f));
  };
  CK.fx = { count };
}
