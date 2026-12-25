/* Spiele 1: gemeinsame Helfer (CK.neu), Stapel, Überdruck, Zerlegen, Abpraller.
   Muss vor neu-2.js bis neu-4.js geladen werden. */
{
  const { T, h, num, $ } = CK;
  const N = CK.neu = {};
  const klemm = N.klemm = (v, a, b) => Math.max(a, Math.min(b, v));
  // Spielrelevanter Zufall läuft über CK.rand (Seeds!), Math.random nur für Zierrat.
  const rand = N.rand = () => (CK.rand ? CK.rand() : Math.random());
  const zw = N.zw = (a, b) => a + rand() * (b - a);
  const schmuck = N.schmuck = (a, b) => a + Math.random() * (b - a);

  N.stufe = (def = 'mittel') => ({ id: 'stufe', label: T('Stufe', 'Difficulty'), values: [['leicht', T('Leicht', 'Easy')], ['mittel', T('Mittel', 'Medium')], ['schwer', T('Schwer', 'Hard')]], def });
  N.par = (l, m, s) => v => ({ leicht: l, mittel: m, schwer: s }[v] || m);
  N.hud = teile => `<div class="hud nx-hud">${teile.map(([k, v, l]) => `<div><b data-${k}>${v}</b>${l}</div>`).join('')}</div>`;
  N.setzer = ctx => { const alt = {}; return (k, v) => { if (alt[k] === v) return; alt[k] = v; const e = $(`[data-${k}]`, ctx.el); if (e) e.textContent = v; }; };
  // Zustand als data-Attribute am Feld, damit Tests (und Hilfsmittel) ihn lesen können.
  N.daten = (el, o) => { for (const k in o) { const v = String(o[k]); if (el.dataset[k] !== v) el.dataset[k] = v; } };
  N.zeig = ctx => ctx.frame(() => { const s = ctx.el.parentElement; if (s) s.scrollIntoView({ block: 'nearest', behavior: 'instant' }); return false; });
  N.mitte = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  // Kurze Bewegung (nur transform/opacity). Ohne Wirkung bei reduzierter Bewegung.
  N.anim = (ctx, el, frames, ms, o = {}) => { if (ctx.reduced || !el.animate) return null; return el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', ...o }); };
  N.isTouch = () => matchMedia('(pointer:coarse)').matches;

  /* ---------- Töne ---------- */
  let ac, ziel; // derselbe AudioContext wie der Kern; die Lautstärke steckt schon im Ausgang
  N.audio = () => { const a = CK.audio && CK.audio(); if (!a) return null; ac = a.ac; ziel = a.out; return ac; };
  N.laut = () => (CK.S.cfg.vol ? 1 : 0);
  N.ton = (f, t = .12, type = 'triangle', g = .3, f2, wann = 0) => {
    const v = N.laut(); if (!v || !N.audio()) return;
    try {
      const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + wann;
      o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + t);
      a.gain.setValueAtTime(g * v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(ziel); o.start(n); o.stop(n + t + .02);
    } catch { }
  };
  let rauschen;
  N.puff = (t = .25, g = .3, cut = 900, wann = 0) => {
    const v = N.laut(); if (!v || !N.audio()) return;
    try {
      if (!rauschen) { rauschen = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), a = ac.createGain(), n = ac.currentTime + wann;
      s.buffer = rauschen; s.loop = true; fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, n); fl.frequency.exponentialRampToValueAtTime(80, n + t);
      a.gain.setValueAtTime(g * v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(fl).connect(a).connect(ziel); s.start(n); s.stop(n + t);
    } catch { }
  };
  const PENTA = [0, 2, 4, 7, 9];
  N.leiter = i => 131 * Math.pow(2, (PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  N.gut = i => { CK.hitze?.gut(); N.ton(N.leiter(Math.min(i, 14)), .11, 'triangle', .35); };

  /* ---------- Farben ---------- */
  const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  px.canvas.width = px.canvas.height = 1;
  N.farben = (host = document.body) => {
    const roh = {}, cache = {}, probe = h('<i style="display:none"></i>'); host.append(probe);
    const lies = n => { probe.style.color = `var(${n},#888)`; px.clearRect(0, 0, 1, 1); px.fillStyle = '#888'; px.fillStyle = getComputedStyle(probe).color; px.fillRect(0, 0, 1, 1); return [...px.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const c = (n, hell = 0, a = 1) => {
      const k = n + hell + '/' + a; if (cache[k]) return cache[k];
      if (!roh[n]) { host.append(probe); roh[n] = lies(n); probe.remove(); }
      const z = hell > 0 ? 255 : 0, m = Math.abs(hell), v = roh[n].map(x => Math.round(x + (z - x) * m));
      return cache[k] = `rgba(${v.join(',')},${a})`;
    };
    let schr = {}; c.neu = () => { schr = {}; for (const k in roh) delete roh[k]; for (const k in cache) delete cache[k]; };
    c.schrift = n => schr[n] = schr[n] || getComputedStyle(document.documentElement).getPropertyValue(n).trim() || 'system-ui'; // gemerkt, sonst Stilabfrage je Text und Bild
    return c;
  };

  /* Zeichenfläche, die das Feld füllt. Durchsichtig: V.leer() räumt auf, der Grund ist die Farbe des Feldes. V.pw/ph = Größe in CSS-Pixeln, V.c(token, hell) = Farbe. */
  N.canvas = (ctx, host, neu = () => { }) => {
    const cv = h('<canvas class="nx-cv" aria-hidden="true"></canvas>'), g = cv.getContext('2d'), V = { cv, g, pw: 1, ph: 1, s: 1, ox: 0, oy: 0, c: N.farben(host) };
    host.prepend(cv);
    V.passe = () => { V.d = Math.min(2, window.devicePixelRatio || 1); V.pw = Math.max(1, host.clientWidth); V.ph = Math.max(1, host.clientHeight); cv.width = Math.round(V.pw * V.d); cv.height = Math.round(V.ph * V.d); };
    V.leer = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); };
    V.los = () => g.setTransform(V.d, 0, 0, V.d, 0, 0);
    V.fest = (lw, lh) => { V.lw = lw; V.lh = lh; }; // logische Größe: gleiche Welt auf jedem Bildschirm
    V.welt = () => { V.s = Math.min(V.pw / V.lw, V.ph / V.lh); V.ox = (V.pw - V.lw * V.s) / 2; V.oy = (V.ph - V.lh * V.s) / 2; g.setTransform(V.d * V.s, 0, 0, V.d * V.s, V.d * V.ox, V.d * V.oy); };
    V.flaeche = (flaeche, min, max) => { const a = klemm(V.pw / V.ph, min, max), lw = Math.sqrt(flaeche * a); V.fest(lw, flaeche / lw); };
    // o.al Ausrichtung, o.mono, o.w 400 oder 500, o.rand Farbe eines Rands, damit Text auch über Figuren lesbar bleibt
    V.text = (t, x, y, gr, farbe, o = {}) => { g.font = `${o.w === 400 ? 400 : 500} ${gr}px ${V.c.schrift(o.mono ? '--mono' : '--ui')}, system-ui`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; if (o.rand) { g.strokeStyle = o.rand; g.lineWidth = gr * .28; g.lineJoin = 'round'; g.strokeText(t, x, y); } g.fillStyle = farbe; g.fillText(t, x, y); };
    V.rund = (x, y, b, ho, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, b, ho, Math.max(0, Math.min(r, b / 2, ho / 2))); else g.rect(x, y, b, ho); };
    V.passe();
    const ro = new ResizeObserver(() => { if (Math.abs(host.clientWidth - V.pw) + Math.abs(host.clientHeight - V.ph) > .5) { V.passe(); neu(V); } }); ro.observe(host); ctx.clean(() => ro.disconnect()); ctx.on(window, 'resize', () => neu(V)); // kommt auch, wenn die Schrift fertig geladen ist
    const mo = new MutationObserver(() => { V.c.neu(); neu(V); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-set'] }); ctx.clean(() => mo.disconnect());
    return V;
  };
  /* Kurze Meldungen in Weltkoordinaten, etwa „+20“ an der Stelle, wo es passiert ist. */
  N.funken = ctx => {
    let tx = [];
    return {
      text(x, y, t, col, gr = 18) { tx.push({ x, y, t, gr: Math.min(gr, 20), l: 1 }); if (tx.length > 4) tx.shift(); },
      step(t) { for (const q of tx) { if (!ctx.reduced) q.y -= 16 * t; q.l -= t * 1.6; } tx = tx.filter(q => q.l > 0); },
      draw(V) { for (const q of tx) { V.g.globalAlpha = Math.min(1, q.l * 3); V.text(q.t, q.x, q.y, Math.max(q.gr, 14 / V.s), CK.farbe('ink'), { rand: CK.farbe('feld') }); } V.g.globalAlpha = 1; }
    };
  };

  /* Eigener Rekord im Spielfeld. In freien Runden (Party, Chaos, Herausforderung) spielt er keine Rolle: 0. */
  N.best = ctx => (CK.cur?.play?.frei ? 0 : ctx.best() || 0);
  // Gibt eine Funktion zurück, die beim ersten Wert über dem Rekord einmal fn ruft.
  N.rekord = (ctx, fn) => { const b = N.best(ctx); let da = !b; return v => { if (da || v <= b) return; da = true; N.ton(660, .16, 'sine', .22, 0, .08); N.ton(990, .26, 'sine', .18, 0, .18); fn(); }; };
  // Schmaler Balken: Punkte bis jetzt, der Strich ist der Rekord. dick und Ort in den Einheiten der Zeichnung.
  N.strecke = (V, x, y, b, dick, wert, best) => { if (!best) return; const g = V.g, C = CK.farbe, f = b / Math.max(best * 1.15, wert); g.fillStyle = C('line'); g.fillRect(x, y, b, dick); g.fillStyle = C(wert > best ? 'acc' : 'mute'); g.fillRect(x, y, wert * f, dick); g.fillStyle = C('ink'); g.fillRect(x + best * f - 1, y - dick * 1.5, 2, dick * 2.5); };
  N.hop = (ctx, k, stark) => CK.fx.pop($(`[data-${k}]`, ctx.el), stark);

  /* Zeichenfläche, die nur läuft, solange male(V, dt) true liefert; weck() stößt sie an. Eingaben warten nie darauf. */
  N.tisch = (ctx, host, male) => {
    let an = false, V = null; const T = { weck() { if (an) return; an = true; ctx.frame(dt => { if (!male(V, Math.min(50, dt))) { an = false; return false; } }); } };
    V = T.V = N.canvas(ctx, host, () => male(V, 0)); male(V, 0); document.fonts?.ready.then(() => { if (V.cv.isConnected) male(V, 0); }); return T;
  };

  /* Startabdeckung: ein Tipp, Leertaste oder Enter startet. zu:true verdeckt das Rätsel ganz. */
  N.los = (ctx, feld, { icon, text, zu, fn }) => {
    const e = h(`<div class="nx-los${zu ? ' zu' : ''}" data-los><div><p>${text}</p><button class="btn go" type="button">${T('Los', 'Go')}</button></div></div>`);
    let ab = false; const los = () => { if (ab) return; ab = true; e.remove(); N.audio(); ctx.start(); CK.sound('go'); N.zeig(ctx); fn(); };
    feld.append(e); ctx.on(e, 'click', los);
    ctx.on(document, 'keydown', k => { if (ab || k.repeat || k.ctrlKey || k.metaKey || k.altKey || (k.key !== ' ' && k.key !== 'Enter') || (k.target.closest && k.target.closest('button,a,input,textarea,select,dialog,.modal'))) return; k.preventDefault(); los(); });
    N.zeig(ctx);
  };
  /* Drücken zählt beim Berühren; click mit detail 0 kommt von Tastatur und Vorlesehilfen. */
  N.druck = (ctx, box, fn, sel = 'button') => {
    ctx.on(box, 'pointerdown', e => { const b = e.target.closest(sel); if (b && box.contains(b) && !e.button) fn(b, e); });
    ctx.on(box, 'mousedown', e => { if (e.target.closest(sel)) e.preventDefault(); });
    ctx.on(box, 'click', e => { const b = e.target.closest(sel); if (b && e.detail === 0) fn(b, e); });
  };
  /* Pfeiltasten bewegen den Fokus im Raster. */
  N.raster = (ctx, box, breite) => ctx.on(document, 'keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -breite(), ArrowDown: breite() }[e.key]; if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = [...box.querySelectorAll('button')]; if (!b.length) return; e.preventDefault();
    const i = b.indexOf(document.activeElement); if (i < 0) return b[0].focus();
    const w = breite(), s = i % w; if ((d === -1 && !s) || (d === 1 && s === w - 1)) return; const z = b[i + d]; if (z) z.focus();
  });
  // Wie ctx.after, aber in Spielzeit: Solange der Tab verdeckt ist, steht die Zeit.
  N.warte = (ctx, fn, ms) => { let l = performance.now(), r = ms; return ctx.frame(() => { const n = performance.now(); if (n - l < 400) r -= n - l; l = n; if (r <= 0) { fn(); return false; } }); };
  N.uhr = ms => { const s = Math.max(0, ms) / 1000; return s < 60 ? num(s, 1) + ' s' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} min`; };

  CK.css(`
  .nx-feld{flex:1;position:relative;min-height:340px;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .nx-spiel{touch-action:none}
  .nx-spiel{background:var(--feld);border-radius:var(--r3)}
  .nx-cv{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
  .nx-hud{align-items:end}
  .nx-hud .nx-r{margin-left:auto}
  .nx-los{position:absolute;inset:0;z-index:8;display:grid;place-items:center;text-align:center;padding:16px;cursor:pointer;border-radius:inherit;background:color-mix(in srgb,var(--feld),transparent 8%)}
  .nx-feld:not(.nx-spiel)>.nx-los,:is(.g-brecher,.g-asche) .nx-los{background:color-mix(in srgb,var(--bg),transparent 8%)}
  :is(.g-turm,.g-geysir,.g-golem,.g-brecher) .nx-feld>.nx-los{place-items:start center;padding:18px 16px;background:color-mix(in srgb,var(--feld),transparent 65%)}
  .g-golem .nx-feld>.nx-los{place-items:end center;background:none}.g-brecher .nx-feld>.nx-los{place-items:end center;padding-bottom:max(56px,11%);background:color-mix(in srgb,var(--bg),transparent 55%)}
  :is(.g-turm,.g-geysir,.g-golem,.g-brecher) .nx-los>div{gap:12px}
  @media(max-height:700px){.g-golem .nx-feld>.nx-los{place-items:center;background:color-mix(in srgb,var(--bg),transparent 22%)}}
  .nx-los>div{display:grid;justify-items:center;gap:18px;max-width:min(100%,400px);color:var(--ink)}
  .nx-los.zu,.nx-feld:not(.nx-spiel)>.nx-los.zu{background:var(--bg)}
  .nx-los p{font-size:16px;line-height:1.5;text-wrap:balance}
  .nx-los .btn{min-width:140px}
  .nx-zeit{height:3px;background:var(--line);overflow:hidden;margin:0 0 12px}
  .nx-zeit i{display:block;height:100%;background:var(--acc);transform-origin:left}
  @media(max-width:480px){.nx-hud{gap:8px 20px}}`);

  /* ================= Stapel ================= */
  const I_TURM = '<path d="M8 42h32v-8H8zM11 32h26v-8H11zM15 22h22v-8H15zM4 6h20"/>';
  CK.game({
    id: 'turm', key: '', name: T('Stapel', 'Stack'), group: 'click', desc: T('Platten genau stapeln', 'Stack slabs precisely'), scoreLabel: T('Gestapelte Platten', 'Slabs stacked'),
    how: T('Lass die Platte im richtigen Moment fallen. Was übersteht, wird abgeschnitten. Ab drei genauen Treffern in Folge wird sie wieder breiter.', 'Drop the slab at the right moment. Whatever hangs over is cut off. From three perfect drops in a row it gets wider again.'),
    icon: I_TURM, isNew: true, quick: true, tags: ['timing', 'action'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(24, 18, 13), format: v => num(v) + ' ' + (v === 1 ? T('Platte', 'slab') : T('Platten', 'slabs')),
    mount(ctx) {
      const K = { leicht: { v: 150, k: 4, max: 300, tol: 7, b: 170 }, mittel: { v: 190, k: 6, max: 400, tol: 5.5, b: 150 }, schwer: { v: 245, k: 8, max: 500, tol: 4.5, b: 125 } }[ctx.opts.stufe];
      const HO = 27, A = 165;
      ctx.el.innerHTML = N.hud([['n', 0, T('Platten', 'Slabs')], ['k', 0, T('genau in Folge', 'perfect in a row')], ['r', N.best(ctx) ? num(N.best(ctx)) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Stapel: Leertaste oder Tippen lässt die Platte fallen', 'Stack: space or tap drops the slab')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), R = CK.fx.leinwand(), rek = N.best(ctx);
      const tuerme = [{ x: 0, b: K.b, w: 0 }], teile = []; let lauf = false, ende = false, seite = -1, x = -A, dir = 1, cam = 0, folge = 0, best = 0, genau = 0, abw = 0, zoom = 1, grund = '', bildDt = 0;
      const drueber = N.rekord(ctx, () => F.text(oben().x, -(tuerme.length + 1) * HO - 66, T('Über deinem Rekord', 'Past your record'), '', 16));
      const oben = () => tuerme[tuerme.length - 1], breite = () => oben().b, tempo = () => Math.min(K.max, K.v + (tuerme.length - 1) * K.k);
      const mass = V => Math.min(V.ph / 345, V.pw / 420);
      const zeichne = V => {
        const g = V.g, C = CK.farbe, s = mass(V) * zoom, n = tuerme.length - 1, halb = V.pw / s / 2, gr = 14 / s, reihen = Math.ceil(V.ph / s / HO), je = s * HO * 5 < 22 ? 20 : 5; V.leer();
        g.setTransform(V.d * s, 0, 0, V.d * s, V.d * V.pw / 2, V.d * (V.ph - 62 * s + cam * s)); // Welt: x von der Mitte, y nach oben
        // Höhenlinien alle fünf Platten, die Rekordhöhe heller
        const linie = (i, f) => { g.fillStyle = f; g.fillRect(-halb, -(i + 1) * HO, halb * 2, 1 / s); };
        for (let i = Math.max(je, Math.floor(cam / HO / je) * je); lauf && i < cam / HO + reihen; i += je) if (!rek || Math.abs(i - rek) * HO * s > 18) { linie(i, C('line')); V.text(num(i), halb - 14 / s, -(i + 1) * HO - gr * .8, gr, C('mute'), { al: 'right', w: 400 }); }
        if (rek && lauf) { linie(rek, C('mute')); V.text(T(`Rekord ${num(rek)}`, `Best ${num(rek)}`), halb - 14 / s, -(rek + 1) * HO - gr * .8, gr, C('ink'), { al: 'right', w: 400 }); }
        g.fillStyle = C('line'); g.fillRect(-halb, 1, halb * 2, 90 / zoom);
        // Die eigene Platte im Akzent, genau gesetzte bleiben hell, abgeschnittene leise. Frisch gesetzte Platten blinken kurz auf.
        const platte = (px, py, b, f) => { V.rund(px - b / 2, -py - HO + 2, b, HO - 2, 3); g.fillStyle = f; g.fill(); };
        for (let i = Math.max(0, Math.floor(cam / HO) - 4); i <= n; i++) { const p = tuerme[i]; platte(p.x, i * HO + 24 * (p.fall || 0), p.b, CK.mix(C(p.genau ? 'ink' : 'mute'), C('acc'), p.w)); }
        for (const t of teile) { g.save(); g.translate(t.x, -t.y - HO / 2); g.rotate(t.r); g.translate(-t.x, t.y + HO / 2); platte(t.x, t.y, t.b, C(ende ? 'err' : 'mute')); g.restore(); }
        if (!ende) platte(x, (n + 1) * HO + 24, breite(), C('acc'));
        R.male(g, bildDt); bildDt = 0; F.draw(V); if (grund) { V.los(); V.text(grund, V.pw / 2, 26, 18, C('ink'), { rand: C('feld') }); }
      };
      // Platte ablegen, d = Versatz zur Platte darunter. Gibt zurück, ob sie genau sitzt; fall ist nur Zeichnung.
      const lege = (d, breiter) => {
        const o = oben(), n = tuerme.length, weg = Math.abs(d), da = weg <= K.tol, fall = ctx.reduced ? 0 : 1;
        if (da) tuerme.push({ x: o.x, b: breiter ? Math.min(K.b, o.b + 9) : o.b, w: 1, genau: true, fall });
        else { const b = o.b - weg, nx = o.x + d / 2, sx = d > 0 ? nx + b / 2 + weg / 2 : nx - b / 2 - weg / 2; tuerme.push({ x: nx, b, w: .6, fall }); teile.push({ x: sx, y: n * HO, b: weg, vy: 0, r: 0, dw: Math.sign(d) * 2.4 }); if (teile.length > 6) teile.shift(); }
        seite = -seite; x = seite * A; dir = -seite; return da;
      };
      const boden = () => { tuerme.splice(0, tuerme.length, { x: 0, b: K.b, w: 0 }); seite = -1; x = -A; dir = 1; };
      const V = N.canvas(ctx, feld, zeichne), melde = () => N.daten(feld, { zustand: ende ? 'ende' : lauf ? 'spiel' : 'start', x: Math.round(x), ziel: Math.round(oben().x), breite: Math.round(breite()), toleranz: K.tol, platten: tuerme.length - 1 });
      const fallen = () => {
        if (!lauf || ende) return; const o = oben(), d = x - o.x, n = tuerme.length;
        const spaet = d * dir > 0;
        if (Math.abs(d) >= o.b) {
          ende = true; teile.push({ x, y: n * HO, b: o.b, vy: 0, r: 0, dw: dir * 1.6 }); CK.sound('error'); N.puff(.5, .4, 700); melde(); grund = spaet ? T('Daneben, zu spät', 'Missed, too late') : T('Daneben, zu früh', 'Missed, too early');
          return ctx.after(() => ctx.finish({ score: n - 1, note: T(`Die letzte Platte fiel zu ${spaet ? 'spät' : 'früh'} und lag ganz neben dem Stapel.`, `The last slab dropped too ${spaet ? 'late' : 'early'} and missed the stack completely.`), facts: [[T('Höhe', 'Height'), num((n - 1) * 3) + ' m'], [T('Genaue Treffer', 'Perfect drops'), num(genau)], [T('Beste Serie', 'Best streak'), num(best)], [T('Breite am Ende', 'Final width'), num(o.b / K.b * 100) + ' %'], ...(n > 1 ? [[T('Versatz im Schnitt', 'Average offset'), num(abw / (n - 1) / K.b * 100, 1) + ' %']] : [])] }), 950);
        }
        abw += Math.abs(d); const da = lege(d, folge >= 2), y = -(n + 2) * HO - 44;
        if (da) {
          folge++; genau++; best = Math.max(best, folge); N.gut(folge + 2); N.hop(ctx, 'k', Math.min(3, folge)); R.ring(o.x, -(n + .5) * HO, o.b / 2);
          F.text(o.x, y, folge > 2 ? oben().b > o.b ? T(`Genau ×${folge}, breiter`, `Perfect ×${folge}, wider`) : T(`Genau ×${folge}`, `Perfect ×${folge}`) : folge === 2 ? T('Genau ×2', 'Perfect ×2') : T('Genau', 'Perfect'), '', 16);
        } else {
          folge = 0; CK.sound('click'); N.ton(120, .12, 'square', .12, 70);
          if (Math.abs(d) < K.tol * 3) F.text(oben().x, y, spaet ? T('Knapp zu spät', 'Just too late') : T('Knapp zu früh', 'Just too early'), '', 16);
        }
        drueber(n); if (rek && n > rek) set('r', num(n));
        set('n', num(n)); set('k', num(folge)); melde();
      };
      const schritt = dt => {
        const t = dt / 1000, ab = t * 3; bildDt = dt; for (const p of tuerme.slice(-6)) { p.w = Math.max(0, p.w - ab); p.fall = Math.max(0, (p.fall || 0) - t * 14); }
        if (!ende) { x += dir * tempo() * t; if (x > A) { x = 2 * A - x; dir = -1; } if (x < -A) { x = -2 * A - x; dir = 1; } }
        // Am Ende fährt die Kamera zurück, bis der ganze Stapel zu sehen ist
        const ziel = ende ? 0 : Math.max(0, (tuerme.length - (lauf ? 5 : 3)) * HO), nah = ende ? klemm((V.ph - 50) / mass(V) / ((tuerme.length + 1) * HO + 62), .12, 1) : 1; cam += (ziel - cam) * (1 - Math.exp(-7 * t)); zoom = ctx.reduced ? nah : zoom + (nah - zoom) * (1 - Math.exp(-7 * t));
        for (const q of teile) { q.vy -= 900 * t; q.y += q.vy * t; q.r += q.dw * t; }
        F.step(t); if (lauf) melde(); zeichne(V);
      };
      // Vor dem Start stapelt das Spiel sich selbst vor
      for (const d of [0, 14, 0]) lege(d); teile.length = 0; let vor = 0; for (const p of tuerme) p.w = p.fall = 0;
      const demo = ctx.reduced ? () => { } : ctx.frame(dt => { schritt(dt); if ((x - oben().x - vor) * dir > 0) { lege(vor); vor = Math.random() < .5 ? 0 : schmuck(-16, 16); if (breite() < K.b * .5) { boden(); lege(0); } } });
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_TURM, text: T('Tippen, klicken oder Leertaste lässt die Platte fallen.', 'Tap, click or press space to drop the slab.'), fn() {
        demo(); boden(); teile.length = 0; cam = 0; lauf = true; melde(); ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (!e.button) fallen(); });
        ctx.on(document, 'keydown', e => { if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'ArrowDown') return; e.preventDefault(); if (!e.repeat) fallen(); });
      } });
    }
  });

  /* ================= Überdruck ================= */
  const I_GEYSIR = '<path d="M16 4h16v40H16zM10 16h28M10 23h28M16 30h16M20 35h8M20 39h8"/>';
  CK.game({
    id: 'geysir', key: '', name: T('Überdruck', 'Overpressure'), group: 'click', desc: T('Halten und loslassen', 'Hold and let go'), scoreLabel: T('Punkte aus 10 Kammern', 'Points from 10 chambers'),
    how: T('Halte gedrückt, bis der Druck zwischen den beiden Linien steht, und lass dann los. Bei 100 % platzt die Kammer.', 'Hold down until the pressure is between the two lines, then let go. At 100 % the chamber bursts.'),
    icon: I_GEYSIR, isNew: true, quick: true, tags: ['timing'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(850, 750, 620), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { t0: 1.9, t1: 1.25, z0: 13, z1: 8, nebel: 200 }, mittel: { t0: 1.5, t1: .9, z0: 11, z1: 6, nebel: 200 }, schwer: { t0: 1.3, t1: .75, z0: 11, z1: 6.5, nebel: 45 } }[ctx.opts.stufe], ANZ = 10;
      const echt = Array.from({ length: ANZ }, (_, i) => { const f = i / (ANZ - 1); return { T: (K.t0 + (K.t1 - K.t0) * f) * zw(.88, 1.12), hw: K.z0 + (K.z1 - K.z0) * f, c: zw(48, 87) }; });
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Kammer', 'Chamber')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('perfekt', 'perfect')], ['r', N.best(ctx) ? num(N.best(ctx)) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Gedrückt halten und in der Zone loslassen', 'Hold down and release inside the zone')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), R = CK.fx.leinwand(), rek = N.best(ctx), erg = [], pegel = [];
      let plan = echt.map(q => ({ ...q, c: schmuck(48, 87) })), oben = 150, laengste = 0, frueh = 0, spaet = 0, bildDt = 0; // bis zum Start läuft eine Vorführung mit eigenen Zonen
      const drueber = N.rekord(ctx, () => F.text(V.pw / 2, V.ph / 2, T('Über deinem Rekord', 'Past your record'), '', 18));
      let i = 0, z = 'start', p = 0, halt = 0, punkte = 0, perfekt = 0, serie = 0, cam = 0, tonT = 0;
      const melde = () => N.daten(feld, { zustand: z, druck: p.toFixed(1), mitte: plan[Math.min(i, ANZ - 1)].c.toFixed(1), zone: plan[Math.min(i, ANZ - 1)].hw.toFixed(1), nr: i + 1 });
      // Zehn Kammern nebeneinander, die aktuelle ist breit. Der Pegel zeigt den Druck, zwei helle Linien die Zone.
      const kammer = (V, k) => { const eng = V.pw < 560, br = eng ? 3 : 2.6, w = j => 1 + br * Math.max(0, 1 - Math.abs(j - cam)), ges = Math.min(V.pw - 40, 880), lk = eng ? 5 : 14, e = (ges - lk * (ANZ - 1)) / (ANZ + br); let x = (V.pw - ges) / 2; for (let j = 0; j < k; j++) x += w(j) * e + lk; return { x, b: w(k) * e, o: oben, h: V.ph - 48 - oben }; };
      const zeichne = V => {
        const g = V.g, C = CK.farbe; V.leer(); V.los();
        for (let k = 0; k < ANZ; k++) {
          const { x, b, o, h } = kammer(V, k), P = plan[k], y = v => o + h * (1 - v / 100), jetzt = k === i, war = k < erg.length, stand = Math.min(100, war ? pegel[k] : jetzt ? p : 0), tot = war && erg[k] < 0, za = y(Math.min(100, P.c + P.hw)), zb = y(P.c - P.hw);
          g.save(); V.rund(x, o, b, h, 6); g.clip(); g.fillStyle = C('case'); g.fillRect(x, o, b, h);
          if (jetzt || war) { g.fillStyle = CK.mix(C('case'), C('ink'), jetzt ? .22 : .12); g.fillRect(x, za, b, zb - za); }
          if (stand > 0) { g.fillStyle = tot ? C('err') : jetzt || erg[k] >= 100 ? C('acc') : CK.mix(C('case'), C('mute'), erg[k] ? .85 : .4); g.fillRect(x, y(stand), b, h * stand / 100); }
          if (K.nebel < 100 && jetzt && z !== 'zeigen') { g.fillStyle = C('line'); g.fillRect(x, o, b, y(K.nebel) - o); } // Schwer: der obere Teil ist verdeckt
          if (jetzt && war && !tot) { const pa = y(P.c + P.hw * .28); g.fillStyle = C('ink'); g.fillRect(x, y(stand) - 1, b, 2); g.globalAlpha = .35; g.fillRect(x, pa, b, y(P.c - P.hw * .28) - pa); g.globalAlpha = 1; } // erst nach dem Loslassen: wo „perfekt“ gelegen hätte
          g.restore();
          if (jetzt) { g.fillStyle = C('ink'); for (const l of [za, zb]) g.fillRect(x - 7, l - 1.5, b + 14, 3); } else if (war) { g.fillStyle = C('ink'); for (const l of [za, zb]) g.fillRect(x, l - .5, b, 1); }
          if (war) V.text(tot ? '×' : num(erg[k]), x + b / 2, o + h + 22, V.pw < 560 ? 13 : 16, C(tot ? 'err' : erg[k] >= 100 ? 'acc' : erg[k] ? 'ink' : 'mute'));
        }
        if (z !== 'start') { const ges = Math.min(V.pw - 40, 880); N.strecke(V, (V.pw - ges) / 2, V.ph - 7, ges, 3, punkte, rek); }
        R.male(g, bildDt); bildDt = 0; F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne);
      const ab = (pkt, platz) => {
        z = 'zeigen'; erg.push(pkt); pegel.push(p); const zf = p < plan[i].c, richt = zf ? T('zu früh', 'too early') : T('zu spät', 'too late'); if (pkt < 100) zf ? frueh++ : spaet++; const stark = platz ? .5 : Math.max(.12, pkt / 100), perf = pkt >= 100; let text;
        if (perf) { perfekt++; serie++; laengste = Math.max(laengste, serie); N.hop(ctx, 'k', Math.min(3, serie)); punkte += pkt + (serie - 1) * 10; N.gut(5 + serie); text = serie > 1 ? T(`Perfekt ×${serie}, +${100 + (serie - 1) * 10}`, `Perfect ×${serie}, +${100 + (serie - 1) * 10}`) : T('Perfekt +100', 'Perfect +100'); }
        else { serie = 0; punkte += pkt; text = platz ? T('Geplatzt', 'Burst') : pkt ? `+${pkt}, ${richt}` : richt[0].toUpperCase() + richt.slice(1); if (pkt) CK.sound('hit'); else CK.sound('error'); }
        N.puff(.7, .15 + stark * .3, platz ? 700 : 2600);
        const { x, b, o, h } = kammer(V, i); if (perf) R.ring(x + b / 2, o + h * (1 - p / 100), b * .4);
        if (platz) for (let q = 0; q < 4; q++) R.rest(x + b * q / 4 + 2, o + q % 2 * 16, b / 4 - 4, 22, CK.farbe('err'), (q - 1.5) * 90);
        F.text(klemm(x + b / 2, 70, V.pw - 70), 28, text, '', 18);
        set('p', num(punkte)); if (pkt) N.hop(ctx, 'p'); set('k', num(perfekt)); drueber(punkte); if (rek && punkte > rek) set('r', num(punkte)); melde();
        ctx.after(() => {
          if (i === ANZ - 1) return ctx.finish({ score: Math.round(punkte), note: Math.abs(frueh - spaet) > 2 ? frueh > spaet ? T('Du lässt meist zu früh los.', 'You mostly let go too early.') : T('Du lässt meist zu spät los.', 'You mostly let go too late.') : '', facts: [[T('Perfekt', 'Perfect'), num(perfekt)], [T('Längste Serie', 'Longest streak'), num(laengste)], [T('Zu früh / zu spät', 'Too early / too late'), `${frueh} / ${spaet}`], [T('Getroffen', 'In the zone'), `${erg.filter(x => x > 0).length}/${ANZ}`], [T('Geplatzt', 'Burst'), num(erg.filter(x => x < 0).length)], [T('Schnitt je Kammer', 'Average per chamber'), num(punkte / ANZ)]] });
          i++; p = 0; halt = 0; z = 'warten'; set('n', `${i + 1}/${ANZ}`); melde();
        }, 820);
      };
      const druck = () => { if (z !== 'warten') return; z = 'halten'; halt = performance.now(); p = 0; melde(); };
      const wert = () => 100 * Math.pow((performance.now() - halt) / 1000 / plan[i].T, 1.45);
      const los = () => {
        if (z !== 'halten') return; p = wert(); if (p < 6) { p = 0; z = 'warten'; return melde(); }
        if (p >= 100) return platzt(); const P = plan[i], d = Math.abs(p - P.c); ab(d <= P.hw * .28 ? 100 : d <= P.hw ? Math.round(95 - 45 * d / P.hw) : 0, false);
      };
      const platzt = () => { p = 100; erg.length === i && ab(0, true); erg[i] = -1; };
      const schritt = dt => {
        const t = dt / 1000; cam += (i - cam) * (1 - Math.exp(-14 * t)); if (Math.abs(i - cam) < .002) cam = i; bildDt = dt; if (z !== 'start') oben = ctx.reduced ? 48 : 48 + (oben - 48) * Math.exp(-12 * t);
        if (z === 'halten') { p = wert(); tonT -= t; if (tonT <= 0 && p < 100) { tonT = .07; N.ton(150 + p * 6, .06, 'sine', .14); } if (p >= 100) platzt(); melde(); }
        F.step(t); zeichne(V);
      };
      let pause = 0; const vor = () => { erg.splice(0, 99, 100, 81, 100); pegel.splice(0, 99, plan[0].c, plan[1].c - 6, plan[2].c); i = 3; p = 40; }; vor(); cam = i;
      const demo = ctx.reduced ? () => { } : ctx.frame(dt => { if (pause > 0) { pause -= dt; if (pause <= 0) { i++; p = 0; if (i === ANZ) vor(); } } else if ((p += dt * .06) >= plan[i].c) { const gut = Math.random() < .6; if (!gut) p += 4; erg.push(gut ? 100 : 81); pegel.push(p); pause = 600; } schritt(dt); });
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_GEYSIR, text: T('Finger, Maus oder Leertaste halten und in der Zone loslassen.', 'Hold your finger, the mouse or space and let go inside the zone.'), fn() {
        demo(); plan = echt; erg.length = pegel.length = i = p = 0; z = 'warten'; melde(); ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) druck(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) los(); }); ctx.on(feld, 'contextmenu', e => e.preventDefault());
        ctx.on(document, 'keydown', e => { if (e.key !== ' ') return; e.preventDefault(); if (!e.repeat) druck(); }); ctx.on(document, 'keyup', e => { if (e.key === ' ') los(); }); ctx.on(window, 'blur', los);
      } });
    }
  });

  /* ================= Zerlegen ================= */
  const I_GOLEM = '<path d="M14 14h9v9h-9zM25 14h9v9h-9zM14 25h9v9h-9zM29 29h9v9h-9zM5 8v32M43 8v32"/>';
  const RUNEN = T(['KERN', 'ROHR', 'DRUCK', 'DRAHT', 'FUNKE', 'STAHL', 'HEBEL', 'NADEL', 'FEDER', 'BOLZEN', 'KOLBEN', 'VENTIL', 'MAGNET', 'KUPFER'], ['CORE', 'PIPE', 'STEEL', 'WHEEL', 'SPARK', 'VALVE', 'LATCH', 'CABLE', 'LEVER', 'COPPER', 'PISTON', 'MAGNET', 'WASHER', 'SOCKET']);
  CK.css(`
  .g-golem .nx-feld{min-height:430px;display:flex;flex-direction:column;touch-action:manipulation}
  .g-golem .lp{display:flex;align-items:center;gap:12px;padding:14px 0;color:var(--mute);font-size:14px}
  .g-golem .leben{position:relative;flex:1;height:6px;margin-right:20px;border-radius:3px;background:var(--line)}.g-golem .leben s{position:absolute;top:-4px;width:2px;height:14px;background:var(--ink)}
  .g-golem .leben i{display:block;height:100%;border-radius:3px;background:var(--acc);transform-origin:left;transition:transform .12s ease-out}
  .g-golem .herz{display:flex;gap:6px}.g-golem .herz i{width:12px;height:12px;border-radius:50%;background:var(--ink)}.g-golem .herz .weg{background:var(--line)}
  .g-golem .buehne{position:relative;flex:1;min-height:240px;border-radius:var(--r3);background:var(--feld);overflow:hidden}
  .g-golem .punkte{position:absolute;left:50%;top:50%;width:min(76%,440px);aspect-ratio:400/300;max-height:100%;transform:translate(-50%,-50%)}
  .g-golem .punkt{position:absolute;width:66px;height:66px;margin:-33px;border:13px solid var(--case);border-radius:50%;padding:0;background:var(--acc);cursor:pointer}
  .g-golem .punkt i{position:absolute;inset:-13px;border-radius:50%;border:3px solid var(--ink);animation:golemring linear forwards}
  @keyframes golemring{from{transform:scale(1.5)}to{transform:scale(.55)}}
  .g-golem .unten{position:relative;min-height:136px;display:grid;align-content:center;justify-items:center;gap:8px;padding:16px 10px 12px;text-align:center}
  .g-golem .ansage{font-size:20px;font-weight:500;line-height:1.3}.g-golem .ansage[data-rest]{color:var(--mute);font-weight:400;font-size:16px}
  .g-golem .wort{display:flex;gap:4px;font:400 28px/1.2 var(--mono)}.g-golem .wort span{color:var(--mute);padding:0 2px}.g-golem .wort .ok{color:var(--acc);margin:0;min-height:0}
  .g-golem .runen{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  .g-golem .runen button{width:52px;height:50px}
  .g-golem .runen button.weg{opacity:.3}
  .g-golem .schild{min-width:240px;min-height:58px;font-size:18px}
  .g-golem .frist{position:absolute;left:0;right:0;top:6px;height:4px;border-radius:2px;overflow:hidden;background:var(--line)}.g-golem .frist i{display:block;height:100%;background:var(--acc);transform-origin:left}
  @media(max-height:480px){.g-golem .nx-feld{min-height:min(300px,calc(100dvh - 80px))}.g-golem .buehne{min-height:110px}.g-golem .unten{min-height:104px;gap:4px;padding:6px}}`);
  // Ein Block aus 5 × 4 Steinen vor einem Kern. Abgebaut wird von der Mitte nach außen, so liegt der Kern immer weiter frei.
  const TEILE = [7, 12, 6, 13, 11, 8, 2, 17, 5, 14, 16, 3, 10, 9, 1, 18, 15, 4, 0, 19], ZE = 66, OX = 35, OY = 18; // Reihenfolge, Größe, Lage in 400 × 300
  CK.game({
    id: 'golem', key: '', name: T('Zerlegen', 'Dismantle'), group: 'click', desc: T('Drei Angriffe, ein Gegner', 'Three attacks, one opponent'), scoreLabel: T('Punkte', 'Points'),
    how: T('Triff die markierten Stellen, tippe das Kennwort und schirm dich erst ab, wenn die Backen die Farbe wechseln. So zerlegst du den Block Stück für Stück.', 'Hit the marked spots, type the code word and shield yourself only when the jaws change colour. That takes the block apart piece by piece.'),
    icon: I_GOLEM, isNew: true, tags: ['boss', 'action', 'mix'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1500, 1400, 1250), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { h: 5, frist: 1900, wort: 9000, schlag: 900, sp: 8, dm: 21 }, mittel: { h: 4, frist: 1450, wort: 6500, schlag: 680, sp: 9, dm: 18 }, schwer: { h: 3, frist: 1100, wort: 4800, schlag: 520, sp: 10, dm: 16 } }[ctx.opts.stufe], MAX = 1000;
      ctx.el.innerHTML = `<div class="nx-feld"><div class="lp"><span>${T('Block', 'Block')}</span><div class="leben" role="img" aria-label="${T('Rest des Blocks', 'Block left')}"><i></i></div><span>${T('Leben', 'Lives')}</span><div class="herz" role="img" aria-label="${T('Deine Leben', 'Your lives')}">${'<i></i>'.repeat(K.h)}</div></div><div class="buehne"><div class="punkte"></div></div><div class="unten"><div class="frist" hidden><i></i></div><div class="inhalt"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), buehne = $('.buehne', feld), punkte = $('.punkte', feld), inhalt = $('.inhalt', feld), balken = $('.leben i', feld), frist = $('.frist', feld), F = N.funken(ctx), R = CK.fx.leinwand(), rek = N.best(ctx);
      inhalt.style.cssText = 'display:grid;justify-items:center;gap:8px'; if (rek && rek < 1000) balken.after(h(`<s style="left:${100 - rek / 10}%"></s>`)); // Strich: so weit kam dein Rekord
      const drueber = N.rekord(ctx, () => F.text(200, 40, T('Über deinem Rekord', 'Past your record')));
      let lp = MAX, herz = K.h, phase = 'start', runde = 0, t0 = 0, ende = false, treffer = 0, daneben = 0, pariert = 0, worte = 0, serie = 0, besteS = 0, schnell = 0, grund = '', frame = null, vorrat = [], lange = false;
      const melde = o => N.daten(feld, { zustand: ende ? 'ende' : phase, lp, herzen: herz, ...o }), tempo = () => Math.pow(.88, Math.floor(runde / 3));
      const uhrAn = (ms, fn) => { if (frame) frame(); frist.hidden = false; const i = $('i', frist); let l = performance.now(), weg = 0; frame = ctx.frame(() => { const n = performance.now(); if (n - l < 400) weg += n - l; l = n; const r = 1 - weg / ms; i.style.transform = `scaleX(${Math.max(0, r)})`; if (r <= 0) { frist.hidden = true; fn(); return false; } }); };
      const uhrAus = () => { if (frame) frame(); frame = null; frist.hidden = true; };
      const wuerfel = TEILE.map((n, i) => ({ s: n % 5, z: n / 5 | 0, i, w: 0, ab: false, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, a: 1 })); let backe = 0;
      const male = (V, dt) => {
        const g = V.g, t = dt / 1000, C = CK.farbe; V.leer(); const mb = Math.min(V.pw * .76, 440, V.ph * 4 / 3) / 400; V.s = mb; V.ox = V.pw / 2 - 200 * mb; V.oy = V.ph / 2 - 150 * mb; g.setTransform(V.d * mb, 0, 0, V.d * mb, V.d * V.ox, V.d * V.oy);
        const kl = buehne.classList, zu = kl.contains('haut') ? 1 : kl.contains('holt') ? -1 : 0; backe += (zu - backe) * Math.min(1, dt / (zu > 0 ? 45 : 110));
        const an = kl.contains('blitz'), stein = CK.mix(C('line'), C('mute'), .6);
        g.fillStyle = an ? C('acc') : C('mute');
        for (const s of [-1, 1]) { // Backen mit Zähnen, von beiden Seiten
          const rein = backe * (backe > 0 ? 22 : 14), x = s < 0 ? -10 + rein : 410 - rein; g.beginPath(); g.moveTo(x + s * 30, OY); g.lineTo(x, OY); for (let i = 0; i < 6; i++) { g.lineTo(x - s * 14, OY + 22 + i * 44); g.lineTo(x, OY + 44 + i * 44); } g.lineTo(x + s * 30, OY + 264); g.closePath(); g.fill();
        }
        // Kern: erst sichtbar, wenn vorne Steine fehlen
        if (!(ende && !lp)) { V.rund(OX + 2, OY + 2, ZE * 5 - 4, ZE * 4 - 4, 6); g.fillStyle = C('case'); g.fill(); V.rund(150, 100, 100, 100, 6); g.fillStyle = C('acc'); g.fill(); }
        for (const w of wuerfel) if (!w.ab) { V.rund(OX + w.s * ZE + 1.5, OY + w.z * ZE + 1.5, ZE - 3, ZE - 3, 4); g.fillStyle = CK.mix(stein, C('ink'), w.w); g.fill(); w.w = Math.max(0, w.w - dt / 260); }
        for (const w of wuerfel) if (w.ab && w.a > 0) { w.vy += 900 * t; w.x += w.vx * t; w.y += w.vy * t; w.r += w.vr * t; w.a = Math.max(0, w.a - t * 2.2); g.save(); g.globalAlpha = w.a; g.translate(w.x, w.y); g.rotate(w.r); V.rund(-ZE / 2 + 2, -ZE / 2 + 2, ZE - 4, ZE - 4, 4); g.fillStyle = C('ink'); g.fill(); g.restore(); }
        F.step(t); R.male(g, dt); F.draw(V);
        // Rekord mit Zeitbonus: wie lange du mit deinen jetzigen Leben noch Zeit hast, um ihn zu schlagen
        const not = rek - 1000 - herz * 100, frei = 75 - not / 6 - (performance.now() - t0) / 1000; if (not > 0 && frei > 0 && !ende && phase !== 'start') { V.los(); V.text(T(`Rekord: noch ${num(Math.ceil(frei))} s`, `Record: ${num(Math.ceil(frei))} s left`), 12, 18, 14, C('ink'), { al: 'left', w: 400, rand: C('feld') }); }
        return true;
      };
      const Z = N.tisch(ctx, buehne, male); Z.weck();
      // Trifft ein Element: die nächsten Steine werden kurz hell.
      const ort = el => { const r = el.getBoundingClientRect(), a = buehne.getBoundingClientRect(), V = Z.V; return [(r.left + r.width / 2 - a.left - V.ox) / V.s, Math.min(270, (r.top + r.height / 2 - a.top - V.oy) / V.s)]; };
      const treffen = el => { const [x, y] = ort(el); R.ring(x, y, 34, CK.farbe('ink')); for (const w of wuerfel) { const d = Math.hypot(OX + (w.s + .5) * ZE - x, OY + (w.z + .5) * ZE - y); w.w = Math.max(w.w, Math.min(1, 1.1 - d / 95)); } };
      const abbau = () => wuerfel.forEach((w, n) => { if (w.ab || n >= Math.floor((1 - lp / MAX) * wuerfel.length + 1e-6)) return; w.ab = true; w.x = OX + (w.s + .5) * ZE; w.y = OY + (w.z + .5) * ZE; w.vx = (w.s - 2) * 60 + schmuck(-40, 40); w.vy = schmuck(-240, -140); w.vr = schmuck(-2, 2); if (ctx.reduced) w.a = 0; });
      // Serie: Stellen, fehlerfreie Kennwörter und Schläge ohne Patzer dazwischen
      const reihe = el => { serie++; besteS = Math.max(besteS, serie); if (serie % 5 === 0) { const [x, y] = ort(el); F.text(x, y - 40, T(`${serie} in Folge`, `${serie} in a row`)); N.ton(N.leiter(Math.min(16, 7 + serie / 5)), .2, 'sine', .25, 0, .06); } };
      const schluss = sieg => {
        ende = true; uhrAus(); punkte.replaceChildren(); phase = 'ende'; const s = (performance.now() - t0) / 1000, bonus = sieg ? herz * 100 + Math.max(0, Math.round((75 - s) * 6)) : 0; melde();
        inhalt.innerHTML = `<p class="ansage">${sieg ? T(`Zerlegt. +${num(bonus)} Bonus`, `Taken apart. +${num(bonus)} bonus`) : T('Kein Leben mehr übrig.', 'No lives left.')}</p>${sieg ? '' : `<p class="ansage" data-rest>${grund[0].toUpperCase() + grund.slice(1)}</p>`}`;
        if (sieg) { CK.sound('win'); N.puff(1, .5, 500); } else CK.sound('error');
        ctx.after(() => ctx.finish({ score: MAX - lp + bonus, note: sieg ? T(`Ganz zerlegt. Bonus: ${num(herz * 100)} für Leben, ${num(bonus - herz * 100)} für Tempo.`, `Fully dismantled. Bonus: ${num(herz * 100)} for lives, ${num(bonus - herz * 100)} for speed.`) : T(`Letztes Leben verloren: ${grund} ${num(lp / 10)} % des Blocks blieben übrig.`, `Last life lost: ${grund} ${num(lp / 10)} % of the block was left.`), facts: [[T('Stellen getroffen', 'Spots hit'), num(treffer)], [T('Kennwörter', 'Code words'), num(worte)], [T('Schläge abgeschirmt', 'Strikes shielded'), num(pariert)], [T('Zeit', 'Time'), num(s, 1) + ' s'], [T('Beste Serie', 'Best streak'), num(besteS)], ...(schnell ? [[T('Schnellste Abschirmung', 'Fastest shield'), num(schnell) + ' ms']] : [])] }), 1300);
      };
      const schaden = (n, el) => { lp = Math.max(0, lp - n); balken.style.transform = `scaleX(${lp / MAX})`; if (el) { treffen(el); if (n > K.dm) { const [x, y] = ort(el); F.text(x, y - 16, `−${num(n / 10, 1)} %`, '', 20); } } abbau(); melde(); drueber(MAX - lp); if (!lp) { schluss(true); return true; } return false; };
      const autsch = g => { grund = g; serie = 0; herz--; daneben++; const hz = feld.querySelectorAll('.herz i')[herz]; hz?.classList.add('weg'); CK.fx.pop(hz, 12); CK.sound('error'); N.puff(.35, .45, 500); N.anim(ctx, buehne, [{ opacity: .25 }, { opacity: 1 }], 200); melde(); if (herz <= 0) { schluss(false); return true; } return false; };
      const weiter = ms => { uhrAus(); phase = 'pause'; buehne.classList.remove('holt', 'haut', 'blitz'); melde(); N.warte(ctx, () => { if (!ende) [klick, runen, schild][runde++ % 3](); }, ms); };

      const ORTE = [[50, 22], [26, 46], [74, 46], [50, 57], [13, 74], [87, 74], [38, 88], [62, 88], [37, 60], [63, 60]];
      const klick = () => {
        phase = 'klick'; let n = 0, weg = 0, letzt = -1; inhalt.innerHTML = `<p class="ansage">${T('Triff die markierten Stellen', 'Hit the marked spots')}</p><p class="ansage" data-rest></p>`; melde();
        const neu = () => {
          if (ende || phase !== 'klick') return; if (n >= K.sp) return weiter(500);
          n++; $('[data-rest]', inhalt).textContent = `${n}/${K.sp}` + (weg ? T(`, ${weg} verpasst`, `, ${weg} missed`) : ''); let i; do i = CK.rnd(0, ORTE.length - 1); while (i === letzt); letzt = i;
          const ms = K.frist * tempo(), b = h(`<button class="punkt" type="button" aria-label="${T('Stelle', 'Spot')}" style="left:${ORTE[i][0]}%;top:${ORTE[i][1]}%"><i style="animation-duration:${ms}ms"></i></button>`); let ab = false; punkte.append(b); if (N.isTouch() === false && document.activeElement?.closest?.('.punkte')) b.focus();
          const tr = () => { if (ab || ende) return; ab = true; treffer++; CK.sound('hit'); N.gut(n); reihe(b); const tot = schaden(K.dm, b); b.remove(); if (!tot) N.warte(ctx, neu, 130); };
          ctx.on(b, 'pointerdown', e => { if (!e.button) tr(); }); ctx.on(b, 'click', e => { if (e.detail === 0) tr(); });
          N.warte(ctx, () => { if (ab || ende) return; ab = true; const [x, y] = ort(b); b.remove(); weg++; serie = 0; F.text(x, y, weg < 3 ? T(`Verpasst ${weg}/3`, `Missed ${weg}/3`) : weg > 3 ? T('Verpasst', 'Missed') : T('Dritte verpasst, −1 Leben', 'Third miss, −1 life')); CK.sound('click'); if (weg === 3 && autsch(T('drei Stellen verpasst.', 'three spots missed.'))) return; neu(); }, ms);
        }; neu();
      };
      const runen = () => {
        phase = 'runen'; let k = 0, fehler = 0; if (!vorrat.length || lange !== runde > 2) vorrat = CK.shuffle(RUNEN.filter(w => (lange = runde > 2) ? w.length > 4 : w.length < 6)); const wort = vorrat.pop();
        inhalt.innerHTML = `<div class="wort" aria-label="${wort}">${[...wort].map(c => `<span>${c}</span>`).join('')}</div><div class="runen">${CK.shuffle([...wort]).map(c => `<button type="button" class="taste" data-c="${c}">${c}</button>`).join('')}</div>`; melde({ wort });
        const z = [...inhalt.querySelectorAll('.wort span')], box = $('.runen', inhalt);
        const c = (t, b) => {
          if (phase !== 'runen' || ende) return; if (t !== wort[k]) { fehler++; serie = 0; CK.sound('error'); CK.fx.nein(b || box); return; }
          z[k].classList.add('ok'); CK.fx.pop(z[k], 2); (b || box.querySelector(`[data-c="${t}"]:not(.weg)`))?.classList.add('weg'); k++; N.gut(k + 2); if (k < wort.length) return;
          worte++; if (!fehler) reihe($('.wort', inhalt)); if (!schaden(K.dm * 6 + (fehler ? 0 : 20), $('.wort', inhalt))) weiter(600);
        };
        N.druck(ctx, box, b => { if (!b.classList.contains('weg')) c(b.dataset.c, b); }); tippe = c;
        uhrAn(K.wort * tempo(), () => { if (phase === 'runen' && !ende && !autsch(T('Kennwort nicht rechtzeitig getippt.', 'code word not typed in time.'))) weiter(600); });
      };
      let tippe = () => { }, wehr = () => { };
      const schild = () => {
        phase = 'schild'; let noch = 2, ph = '', seit = 0; inhalt.innerHTML = `<p class="ansage"></p><button class="schild taste" type="button">${T('Abschirmen', 'Shield')}</button>`; const an = $('.ansage', inhalt), kn = $('.schild', inhalt);
        const neu = () => {
          if (ende || phase !== 'schild') return; if (!noch--) return weiter(500); const nr = noch; ph = 'warten'; an.textContent = T('Warte auf den Schlag …', 'Wait for the strike …'); buehne.classList.remove('haut', 'blitz'); buehne.classList.add('holt'); kn.classList.remove('jetzt', 'an'); melde({ schlag: 'warten' }); N.ton(90, .5, 'sawtooth', .1, 140);
          N.warte(ctx, () => { if (ende || phase !== 'schild' || nr !== noch || ph !== 'warten') return; ph = 'jetzt'; seit = performance.now(); an.textContent = T('Jetzt', 'Now'); buehne.classList.add('blitz'); kn.classList.add('jetzt', 'an'); melde({ schlag: 'jetzt' }); CK.sound('go');
            N.warte(ctx, () => { if (ende || nr !== noch || ph !== 'jetzt') return; ph = 'aus'; an.textContent = T('Zu spät.', 'Too late.'); buehne.classList.remove('holt'); buehne.classList.add('haut'); melde({ schlag: 'aus' }); if (!autsch(T('zu spät abgeschirmt.', 'shielded too late.'))) N.warte(ctx, neu, 800); }, K.schlag * tempo()); }, zw(850, 2300));
        };
        wehr = () => {
          if (ende || phase !== 'schild') return;
          if (ph === 'warten') { ph = 'aus'; an.textContent = T('Zu früh.', 'Too early.'); buehne.classList.remove('holt'); buehne.classList.add('haut'); melde({ schlag: 'aus' }); if (!autsch(T('zu früh abgeschirmt.', 'shielded too early.'))) N.warte(ctx, neu, 800); }
          else if (ph === 'jetzt') { ph = 'aus'; pariert++; const ms = Math.round(performance.now() - seit); schnell = Math.min(schnell || ms, ms); reihe(kn); an.textContent = T(`Abgeschirmt nach ${num(ms)} ms`, `Shielded after ${num(ms)} ms`); buehne.classList.remove('holt', 'blitz'); buehne.classList.add('haut'); kn.classList.remove('jetzt', 'an'); melde({ schlag: 'aus' }); N.ton(900, .3, 'triangle', .3, 1500); if (!schaden(K.dm * 4, kn)) N.warte(ctx, neu, 700); }
        }; neu();
      };
      melde(); let fort = 0; // verdeckter Tab: auch die Ringe und die Zeit für den Bonus stehen
      ctx.on(document, 'visibilitychange', () => { if (document.hidden) fort = performance.now(); else if (fort) { t0 += performance.now() - fort; fort = 0; } for (const i of punkte.querySelectorAll('.punkt i')) i.style.animationPlayState = document.hidden ? 'paused' : ''; });
      ctx.on(feld, 'pointerdown', e => { if (phase === 'schild' && !e.button) wehr(); });
      ctx.on(feld, 'click', e => { if (phase === 'schild' && e.detail === 0 && e.target.closest('.schild')) wehr(); });
      ctx.on(document, 'keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || phase === 'start') return;
        if (phase === 'schild' && e.key === ' ') { e.preventDefault(); if (!e.repeat) wehr(); } else if (e.key === ' ') { if (!e.target.closest?.('button')) e.preventDefault(); }
        else if (phase === 'runen' && !e.repeat && /^\p{L}$/u.test(e.key)) tippe(e.key.toUpperCase());
      });
      // Vor dem Start: der Block zerfällt bis auf den Kern und setzt sich wieder zusammen
      const heil = () => wuerfel.forEach(w => { if (w.ab) w.w = 1; w.ab = false; w.a = 1; w.r = 0; }), los = w => { w.ab = true; w.x = OX + (w.s + .5) * ZE; w.y = OY + (w.z + .5) * ZE; w.vx = (w.s - 2) * 60; w.vy = -190; w.vr = schmuck(-2, 2); };
      for (const w of wuerfel.slice(0, 4)) { w.ab = true; w.a = 0; } let vor = 4, uhr = 600;
      const demo = ctx.reduced ? () => { } : ctx.frame(dt => { if ((uhr -= dt) > 0) return; uhr = 600; if (vor < 14) los(wuerfel[vor++]); else { heil(); vor = 0; uhr = 1100; } });
      N.los(ctx, feld, { icon: I_GOLEM, text: T('Klicken, tippen, abschirmen. Die Aufgabe wechselt laufend.', 'Click, type, shield. The task keeps changing.'), fn() { demo(); heil(); inhalt.innerHTML = `<p class="ansage">${T('Gleich geht es los.', 'Starting now.')}</p>`; t0 = performance.now(); weiter(500); } });
    }
  });

  /* ================= Abpraller ================= */
  const I_BRECHER = '<path d="M5 8h11v7H5zM19 8h11v7H19zM33 8h10v7H33zM12 18h11v7H12z"/><circle cx="30" cy="30" r="3"/><path d="M12 41h22"/>';
  // . leer, 1 Block, 2 harter Block (zwei Treffer), g Block mit Punkt (reißt Nachbarn mit), b Breiter, m Mehr Bälle
  CK.css('.g-brecher .nx-feld{background:none}');
  const KARTEN = [
    ['....gg....', '...1mm1...', '..112211..', '.11g11g11.', '1112112111', '11b1111b11'],
    ['1.1.1.1.1.', '.1m1.1.1b1', '2.g.2.g.2.', '.1.1g1.1.1', '1.1.1.1m1.', '.2.2.2.2.2'],
    ['2222222222', '21g1mm1g12', '2122112212', '21g1bb1g12', '2.111111.2', '..22gg22..']
  ];
  CK.game({
    id: 'brecher', key: '', name: T('Abpraller', 'Rebound'), group: 'reflex', desc: T('Blöcke mit der Kugel abräumen', 'Clear blocks with the ball'), scoreLabel: T('Punkte', 'Points'),
    how: T('Halt die Kugel mit dem Balken oben. Blöcke mit Punkt reißen ihre Nachbarn mit. Viele Blöcke zwischen zwei Abprallern geben mehr Punkte.', 'Keep the ball up with your bar. Blocks with a dot take their neighbours with them. Many blocks between two bounces give more points.'),
    icon: I_BRECHER, isNew: true, tags: ['action', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2800, 2300, 1700), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 330, b: 108, h: 4 }, mittel: { v: 420, b: 90, h: 3 }, schwer: { v: 510, b: 76, h: 3 } }[ctx.opts.stufe], SP = 10;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Kugeln', 'Balls')], ['w', '1/3', T('Wand', 'Wall')], ['r', N.best(ctx) ? num(N.best(ctx)) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Balken mit Maus, Finger oder Pfeiltasten bewegen', 'Move the bar with mouse, finger or arrow keys')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), R = CK.fx.leinwand(), rek = N.best(ctx); let steine = [], aus = [], baelle = [], gaben = [], wand = 0, leben = K.h, punkte = 0, kombo = 0, maxK = 0, weg = 0, zeit = 0, still = 0, breitBis = 0, z = 'start', px, taste = 0, LW, LH, BW, BH, warte = 0, druecken = 0, zugaben = 0, grund = '', bildDt = 0;
      const drueber = N.rekord(ctx, () => F.text(LW / 2, LH * .52, T('Über deinem Rekord', 'Past your record'), '', 18)), zaehle = n => { punkte += n; set('p', num(punkte)); drueber(punkte); if (rek && punkte > rek) set('r', num(punkte)); };
      const brettB = () => K.b * (zeit < breitBis ? 1.45 : 1), PY = () => LH - 26;
      const bau = () => { BW = (LW - 16) / SP; BH = Math.min(26, LH * .055); steine = []; KARTEN[wand].forEach((r, y) => [...r].forEach((t, x) => { if (t !== '.') steine.push({ x: 8 + x * BW, y: 34 + y * BH, t, hp: t === '2' ? 2 : 1 }); })); };
      const zeichne = V => {
        const g = V.g, C = CK.farbe; V.leer(); V.welt(); V.rund(0, 0, LW, LH, 8 / V.s); g.fillStyle = C('feld'); g.fill();
        // Farbe und Zeichen sagen, was ein Block kann: Punkt reißt Nachbarn mit, Rand hält zwei Treffer aus, helle geben etwas ab
        const punkt = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, breiter = (x, y) => { g.fillRect(x - 10, y - 1, 20, 2); g.fillRect(x - 10, y - 4, 2, 8); g.fillRect(x + 8, y - 4, 2, 8); }, mehr = (x, y) => { for (const d of [-8, 0, 8]) punkt(x + d, y, 2.4); };
        const hart = CK.mix(C('line'), C('mute'), .3), blockFarbe = s => s.t === 'g' ? C('acc') : s.t === 'b' || s.t === 'm' ? C('ink') : s.t === '2' && s.hp === 2 ? hart : C('mute');
        for (const s of steine) {
          const x = s.x + 1.5, y = s.y + 1.5, b = BW - 3, ho = BH - 3, mx = s.x + BW / 2, my = s.y + BH / 2; g.fillStyle = blockFarbe(s); V.rund(x, y, b, ho, 3); g.fill();
          if (s.t === '2' && s.hp === 2) { g.strokeStyle = C('mute'); g.lineWidth = 3; V.rund(x + 1.5, y + 1.5, b - 3, ho - 3, 2); g.stroke(); }
          g.fillStyle = s.t === 'g' ? C('acci') : C('case'); if (s.t === 'g') punkt(mx, my, 3.4); else if (s.t === 'b') breiter(mx, my); else if (s.t === 'm') mehr(mx, my);
        }
        for (const s of aus) { g.globalAlpha = s.a; g.fillStyle = C('ink'); const q = (1 - s.a) * 5; V.rund(s.x + 1.5 + q, s.y + 1.5 + q, BW - 3 - 2 * q, BH - 3 - 2 * q, 3); g.fill(); } g.globalAlpha = 1; // abgeräumt: kurz hell, dann weg
        for (const q of gaben) { g.fillStyle = C('ink'); V.rund(q.x - 18, q.y - 10, 36, 20, 4); g.fill(); g.fillStyle = C('case'); (q.t === 'b' ? breiter : mehr)(q.x, q.y); }
        const b = brettB(), bx = px - b / 2, by = PY() + 4 * druecken; g.fillStyle = C('acc'); V.rund(bx, by, b, 12, 4); g.fill(); if (zeit < breitBis) { g.fillStyle = C('mute'); g.fillRect(bx, by + 16, b * Math.min(1, (breitBis - zeit) / 9), 3); }
        g.fillStyle = C('ink'); for (const k of baelle) punkt(k.x, k.y, 7.5);
        // Kette: Faktor und fünf Striche bis zum nächsten
        if (kombo && z === 'spiel') { V.text('×' + mult(), LW - 14, LH - 62, 20, C(kombo > 4 ? 'ink' : 'mute'), { al: 'right' }); for (let i = 0; i < 5; i++) { g.fillStyle = C(i < kombo % 5 ? 'acc' : 'line'); g.fillRect(LW - 54 + i * 8, LH - 46, 6, 3); } }
        if (z !== 'start') N.strecke(V, 8, LH - 5, LW - 16, 2, punkte, rek);
        R.male(g, bildDt); bildDt = 0; F.draw(V); if (grund) V.text(grund, LW / 2, LH * .6, 18, C('ink'), { rand: C('feld') });
      };
      const V = N.canvas(ctx, feld, zeichne); V.flaeche(230000, .72, 1.35); LW = V.lw; LH = V.lh; px = LW / 2; bau();
      const mult = () => 1 + Math.floor(kombo / 5), melde = () => N.daten(feld, { zustand: z, brett: (px / LW).toFixed(3), ball: baelle.length ? (baelle.reduce((a, k) => k.vy > 0 && k.y > a.y ? k : a, { y: -1, x: baelle[0].x }).x / LW).toFixed(3) : '', steine: steine.length, leben, wand: wand + 1, punkte });
      const neuBall = () => { warte = .7; kombo = 0; baelle = [{ x: px, y: PY() - 9, vx: 0, vy: 0, v: K.v * (1 + wand * .08), klebt: true, w: zw(-.45, .45) }]; };
      const treffer = (s, tief = 0) => {
        if (s.weg) return; if (z === 'start') { s.weg = true; aus.push({ x: s.x, y: s.y, a: 1 }); return; } s.hp--; still = 0; const mx = s.x + BW / 2, my = s.y + BH / 2;
        if (s.hp > 0) { N.ton(210, .08, 'square', .14, 150); zaehle(5); return; }
        s.weg = true; aus.push({ x: s.x, y: s.y, a: 1 }); weg++; kombo++; CK.hitze?.gut(); maxK = Math.max(maxK, kombo); zaehle(10 * mult()); if (kombo % 5 === 0) { F.text(mx, my, T(`Kette ${kombo}, ×${mult()}`, `Chain ${kombo}, ×${mult()}`), '', 18); N.hop(ctx, 'p', 2); } N.ton(N.leiter(Math.min(2 + kombo, 16)), .1, 'triangle', .28);
        if (s.t === 'g') { N.puff(.4, .35, 800); R.ring(mx, my, BW); const hier = wand; ctx.after(() => { if (wand !== hier) return; for (const n of steine.slice()) if (!n.weg && Math.abs(n.x - s.x) < BW * 1.5 && Math.abs(n.y - s.y) < BH * 1.5) treffer(n, tief + 1); steine = steine.filter(q => !q.weg); }, 90); }
        if (s.t === 'b' || s.t === 'm') gaben.push({ x: mx, y: my, t: s.t });
      };
      const fertig = sieg => { const uebrig = steine.length; z = 'ende'; melde(); if (sieg) { zaehle(300 + leben * 200); CK.sound('win'); F.text(LW / 2, LH * .6, T(`Alle Wände abgeräumt, +${num(300 + leben * 200)}`, `All walls cleared, +${num(300 + leben * 200)}`), '', 20); } ctx.after(() => ctx.finish({ score: punkte, note: sieg ? T(`Alle drei Wände abgeräumt. Übrige Kugeln: ${leben}, das gibt ${num(leben * 200)} Punkte.`, `All three walls cleared. Balls left: ${leben}, worth ${num(leben * 200)} points.`) : `${grund}. ${uebrig === 1 ? T('Ein Block stand noch.', 'One block was left.') : T(`In Wand ${wand + 1} standen noch ${num(uebrig)} Blöcke.`, `${num(uebrig)} blocks were left in wall ${wand + 1}.`)}`, facts: [[T('Blöcke', 'Blocks'), num(weg)], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Wände', 'Walls'), `${sieg ? 3 : wand}/3`], [T('Zugaben gefangen', 'Extras caught'), num(zugaben)], [T('Spielzeit', 'Time'), num(zeit) + ' s']] }), 900); };
      const teil = t => {
        const b2 = brettB() / 2;
        for (const k of baelle) {
          if (k.klebt) { k.x = px; k.y = PY() - 9; if (warte <= 0) { k.klebt = false; k.vx = Math.sin(k.w) * k.v; k.vy = -Math.cos(k.w) * k.v; CK.sound('click'); } continue; }
          k.x += k.vx * t; k.y += k.vy * t;
          if (k.x < 8) { k.x = 8; k.vx = Math.abs(k.vx); } if (k.x > LW - 8) { k.x = LW - 8; k.vx = -Math.abs(k.vx); } if (k.y < 8) { k.y = 8; k.vy = Math.abs(k.vy); }
          if (k.vy > 0 && k.y > PY() - 7 && k.y < PY() + 12 && Math.abs(k.x - px) < b2 + 7) { const w = klemm((k.x - px) / b2, -1, 1) * 1.05; k.v = Math.min(K.v * 1.6, k.v * 1.012); k.vx = Math.sin(w) * k.v; k.vy = -Math.cos(w) * k.v; k.y = PY() - 7; kombo = kombo >> 1; druecken = 1; if (z === 'spiel') N.ton(330, .07, 'sine', .25, 240); }
          for (const s of steine) { if (s.weg) continue; const nx = klemm(k.x, s.x, s.x + BW), ny = klemm(k.y, s.y, s.y + BH), dx = k.x - nx, dy = k.y - ny; if (dx * dx + dy * dy > 49) continue; const ux = BW / 2 + 7 - Math.abs(k.x - s.x - BW / 2), uy = BH / 2 + 7 - Math.abs(k.y - s.y - BH / 2); if (ux < uy) k.vx = Math.abs(k.vx) * Math.sign(k.x - s.x - BW / 2 || 1); else k.vy = Math.abs(k.vy) * Math.sign(k.y - s.y - BH / 2 || 1); if (Math.abs(k.vy) < k.v * .18) { k.vy = k.v * .18 * (Math.sign(k.vy) || 1); } treffer(s); break; }
        }
      };
      const schritt = dt => {
        const t = dt / 1000; bildDt = dt; druecken = Math.max(0, druecken - t * 9); zeit += t; warte -= t; F.step(t); for (const s of aus) s.a -= t * 7; aus = aus.filter(s => s.a > 0);
        if (taste) px += taste * 520 * t; px = klemm(px, brettB() / 2, LW - brettB() / 2);
        if (z === 'spiel') {
          const n = Math.ceil(dt / 6); for (let i = 0; i < n; i++) teil(t / n); steine = steine.filter(s => !s.weg); still += t;
          if (still > 4.5 && steine.length && steine.length < 7 && !baelle[0]?.klebt) { still = 2.5; steine[0].hp = 1; treffer(steine[0]); } // Letzte Steine zerfallen, damit keine Leerlaufzeit entsteht.
          for (const q of gaben) { q.y += 130 * t; if (q.y > PY() - 10 && q.y < PY() + 14 && Math.abs(q.x - px) < brettB() / 2 + 14) { q.weg = true; CK.sound('hit'); zugaben++; R.ring(q.x, q.y, 20, CK.farbe('ink')); zaehle(25); if (q.t === 'b') { breitBis = zeit + 9; F.text(px, PY() - 24, T('Breiter', 'Wider'), '', 16); } else { F.text(px, PY() - 24, T('Drei Kugeln', 'Three balls'), '', 16); const k = baelle.find(x => !x.klebt); if (k) for (const w of [-.45, .45]) { const a = Math.atan2(k.vy, k.vx) + w; baelle.push({ ...k, vx: Math.cos(a) * k.v, vy: Math.sin(a) * k.v }); } } } }
          gaben = gaben.filter(q => !q.weg && q.y < LH + 20); const raus = baelle.find(k => k.y >= LH + 8); baelle = baelle.filter(k => k.y < LH + 8);
          if (!steine.length) { wand++; gaben = []; if (wand > 2) { wand = 2; fertig(true); } else { zaehle(300); CK.sound('win'); set('w', `${wand + 1}/3`); bau(); neuBall(); F.text(LW / 2, LH * .6, T(`Wand ${wand + 1}, +300`, `Wall ${wand + 1}, +300`), '', 20); } }
          else if (!baelle.length) {
            leben--; set('l', leben); N.hop(ctx, 'l', 3); CK.sound('error'); N.puff(.3, .3, 700); if (raus) R.ring(raus.x, LH - 8, 26, CK.farbe('err'));
            if (leben) { F.text(LW / 2, LH * .6, leben === 1 ? T('Letzte Kugel', 'Last ball') : T(`Noch ${leben} Kugeln`, `${leben} balls left`), '', 18); neuBall(); }
            else { grund = raus && raus.x < px ? T('Links am Balken vorbei', 'Past the left of the bar') : T('Rechts am Balken vorbei', 'Past the right of the bar'); fertig(false); }
          }
        }
        melde(); zeichne(V);
      };
      // Vor dem Start spielt der Balken selbst
      const wurf = () => { baelle = [{ x: px, y: PY() - 9, vx: K.v * .45, vy: -K.v * .7, v: K.v * .83 }]; }; wurf(); Object.assign(baelle[0], { x: LW * .7, y: LH * .55 }); let ab = 0;
      const demo = ctx.reduced ? () => { } : ctx.frame(dt => {
        const t = dt / 1000, k = baelle[0], n = Math.ceil(dt / 6); druecken = Math.max(0, druecken - t * 9); for (const s of aus) s.a -= t * 7; aus = aus.filter(s => s.a > 0); for (let i = 0; i < n; i++) teil(t / n);
        if (druecken === 1) ab = schmuck(-.4, .4) * K.b; k.v = K.v * .83; px = klemm(px + klemm(k.x + ab - px, -420 * t, 420 * t), K.b / 2, LW - K.b / 2); steine = steine.filter(s => !s.weg); if (steine.length < 12) bau(); if (k.y > LH + 8) wurf(); zeichne(V);
      });
      zeichne(V); melde(); let finger = null;
      N.los(ctx, feld, { icon: I_BRECHER, text: T('Maus, Finger oder Pfeiltasten bewegen den Balken.', 'Move the bar with mouse, finger or arrow keys.'), fn() {
        demo(); z = 'spiel'; px = LW / 2; aus = []; kombo = 0; bau(); neuBall(); ctx.frame(schritt);
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') px = (e.clientX - r.left - V.ox) / V.s; else if (finger !== null && e.isPrimary) { px += (e.clientX - finger) / V.s * 1.25; finger = e.clientX; } px = klemm(px, brettB() / 2, LW - brettB() / 2); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) finger = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) finger = null; });
        const ri = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }; const unten = [], neu = () => { taste = ri[unten[unten.length - 1]] || 0; }, los = k => { const i = unten.indexOf(k.toLowerCase()); if (i >= 0) unten.splice(i, 1); }; // die zuletzt gedrückte Taste gilt, danach wieder die noch gehaltene
        ctx.on(document, 'keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (ri[k]) { e.preventDefault(); if (!unten.includes(k)) { unten.push(k); neu(); } } else if (e.key === ' ') e.preventDefault(); }); ctx.on(document, 'keyup', e => { los(e.key); neu(); }); ctx.on(window, 'blur', () => { unten.length = 0; neu(); });
      } });
    }
  });
}
