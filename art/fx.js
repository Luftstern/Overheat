/* Rückmeldung für alle Spiele, flach und kurz. Bei „Ruhe“ (CK.calm) passiert nichts davon, außer dass Zahlen gleich fertig dastehen.
   CK.fx.count(el, von, bis, ms, fmt)   Zahl läuft hoch
   CK.fx.pop(el, stärke = 1)            Element federt kurz auf (Treffer, neuer Wert)
   CK.fx.nein(el)                       Element ruckt kurz zur Seite (Fehler)
   CK.fx.rein(liste, abstand = 24)      Elemente erscheinen nacheinander
   CK.fx.leinwand()                     Rückmeldungen für ein Canvas-Spiel, in mount anlegen:
     f.ring(x, y, r, farbe)   Kreislinie, die sich öffnet    f.text(x, y, '+3', farbe)   Zahl, die aufsteigt
     f.rest(x, y, w, h, farbe, vx = 0)   abgetrenntes Stück, das wegfällt    f.male(x2d, dt)   in jedem Bild zuletzt rufen (dt in ms) */
{
  const CK = window.CK, ruhig = () => CK.calm ? CK.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const runs = new WeakMap(), EASE = 'cubic-bezier(.2,.7,.3,1)';
  const count = (el, from, to, ms = 700, fmt = v => CK.num ? CK.num(Math.round(v)) : Math.round(v)) => {
    if (!el) return; cancelAnimationFrame(runs.get(el)); if (ruhig() || document.hidden || from === to || !(ms > 0)) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), f = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = fmt(k === 1 ? to : from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) runs.set(el, requestAnimationFrame(f)); };
    el.textContent = fmt(from); runs.set(el, requestAnimationFrame(f));
  };
  const spiel = (el, bilder, o) => { if (el && el.animate && !ruhig()) el.animate(bilder, { easing: EASE, ...o }); };
  const pop = (el, k = 1) => spiel(el, [{ scale: 1 + .08 * k }, { scale: 1 }], { duration: 160 });
  const nein = el => spiel(el, [{ translate: '0' }, { translate: '-5px' }, { translate: '4px' }, { translate: '0' }], { duration: 150 });
  const rein = (l, d = 24) => [...l].forEach((el, i) => spiel(el, [{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0' }], { duration: 160, delay: Math.min(i * d, 400), fill: 'backwards' }));
  const leinwand = () => {
    let l = []; const add = e => { if (!ruhig() && l.length < 60) l.push({ t: 0, ...e }); };
    return {
      ring: (x, y, r, farbe) => add({ a: 'ring', x, y, r, farbe, d: 260 }), text: (x, y, text, farbe) => add({ a: 'text', x, y, text, farbe, d: 620 }), rest: (x, y, w, h, farbe, vx = 0) => add({ a: 'rest', x, y, w, h, farbe, vx, d: 700 }),
      male(c, dt) {
        if (!l.length) return; c.save();
        l = l.filter(e => {
          e.t += dt; const k = e.t / e.d; if (k >= 1) return false; const aus = 1 - (1 - k) ** 3; c.globalAlpha = 1 - k; const f = e.farbe || CK.farbe('acc');
          if (e.a === 'ring') { c.strokeStyle = f; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, e.r * (1 + .7 * aus), 0, 7); c.stroke(); }
          else if (e.a === 'text') { c.fillStyle = f; c.font = '500 18px Rubik,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.text, e.x, e.y - 34 * aus); }
          else { const s = e.t / 1000; c.fillStyle = f; c.fillRect(e.x + e.vx * s, e.y + 700 * s * s, e.w, e.h); }
          return true;
        }); c.restore();
      }
    };
  };
  CK.fx = { count, pop, nein, rein, leinwand };
}
