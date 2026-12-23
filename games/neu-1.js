/* Neue Spiele 1: gemeinsame Helfer (CK.neu), Basaltturm, Geysir, Golem, Vulkanbrecher.
   Muss vor neu-2.js bis neu-4.js geladen werden. */
{
  const { T, h, num, $ } = CK;
  const N = CK.neu = {};
  const klemm = N.klemm = (v, a, b) => Math.max(a, Math.min(b, v));
  // Spielrelevanter Zufall läuft über CK.rand (Seeds!), Math.random nur für Funken und anderen Schmuck.
  const rand = N.rand = () => (CK.rand ? CK.rand() : Math.random());
  const zw = N.zw = (a, b) => a + rand() * (b - a);
  const schmuck = N.schmuck = (a, b) => a + Math.random() * (b - a);

  N.stufe = (def = 'mittel') => ({ id: 'stufe', label: T('Stufe', 'Level'), values: [['leicht', T('Leicht', 'Easy')], ['mittel', T('Mittel', 'Medium')], ['schwer', T('Schwer', 'Hard')]], def });
  N.par = (l, m, s) => v => ({ leicht: l, mittel: m, schwer: s }[v] || m);
  N.hud = teile => `<div class="hud nx-hud">${teile.map(([k, v, l]) => `<div><b data-${k}>${v}</b>${l}</div>`).join('')}</div>`;
  N.setzer = ctx => { const alt = {}; return (k, v) => { if (alt[k] === v) return; alt[k] = v; const e = $(`[data-${k}]`, ctx.el); if (e) e.textContent = v; }; };
  // Zustand als data-Attribute am Feld, damit Tests (und Hilfsmittel) ihn lesen können.
  N.daten = (el, o) => { for (const k in o) { const v = String(o[k]); if (el.dataset[k] !== v) el.dataset[k] = v; } };
  N.zeig = ctx => ctx.frame(() => { const s = ctx.el.parentElement; if (s) s.scrollIntoView({ block: 'nearest', behavior: 'instant' }); return false; });
  N.mitte = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  N.burst = (el, n = 10, color) => { const [x, y] = N.mitte(el); CK.fx?.burst?.(x, y, { n, color }); };
  N.ruettel = (el, p = 1) => CK.fx?.shake?.(el, p);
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
  N.leiter = i => 262 * Math.pow(2, (PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  N.gut = i => { CK.hitze?.gut(); N.ton(N.leiter(Math.min(i, 14)), .16, 'triangle', .35); };

  /* ---------- Farben ---------- */
  const ERSATZ = N.ERSATZ = { '--sky1': '#e8485f', '--sky2': '#ff9d6c', '--sun': '#ffe08a', '--rock': '#3a1732', '--rock2': '#5d2647', '--sea': '#1aa6a1', '--lava': '#ffb21a', '--type': '#22b8b0', '--typei': '#04292a', '--click': '#ff5a36', '--clicki': '#2b0b04', '--reflex': '#46a85a', '--reflexi': '#06230d', '--mind': '#f7bd3a', '--mindi': '#332200' };
  CK.css(`:where(html){${Object.entries(ERSATZ).map(([k, v]) => `--nx${k.slice(1)}:var(${k},${v})`).join(';')}}`);
  const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  px.canvas.width = px.canvas.height = 1;
  N.farben = (host = document.body) => {
    const roh = {}, cache = {}, probe = h('<i style="display:none"></i>'); host.append(probe);
    const lies = n => { probe.style.color = `var(${n},${ERSATZ[n] || '#888'})`; px.clearRect(0, 0, 1, 1); px.fillStyle = '#888'; px.fillStyle = getComputedStyle(probe).color; px.fillRect(0, 0, 1, 1); return [...px.getImageData(0, 0, 1, 1).data].slice(0, 3); };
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

  /* Zeichenfläche, die das Feld füllt. V.pw/ph = Größe in CSS-Pixeln, V.c(token, hell) = Farbe. */
  N.canvas = (ctx, host, neu = () => { }) => {
    const cv = h('<canvas class="nx-cv" aria-hidden="true"></canvas>'), g = cv.getContext('2d'), V = { cv, g, pw: 1, ph: 1, c: N.farben(host) };
    host.prepend(cv);
    V.passe = () => { V.d = Math.min(2, window.devicePixelRatio || 1); V.pw = Math.max(1, host.clientWidth); V.ph = Math.max(1, host.clientHeight); cv.width = Math.round(V.pw * V.d); cv.height = Math.round(V.ph * V.d); };
    V.los = () => g.setTransform(V.d, 0, 0, V.d, 0, 0);
    V.fest = (lw, lh) => { V.lw = lw; V.lh = lh; }; // logische Größe: gleiche Welt auf jedem Bildschirm
    V.welt = () => { V.s = Math.min(V.pw / V.lw, V.ph / V.lh); V.ox = (V.pw - V.lw * V.s) / 2; V.oy = (V.ph - V.lh * V.s) / 2; g.setTransform(V.d * V.s, 0, 0, V.d * V.s, V.d * V.ox, V.d * V.oy); };
    V.flaeche = (flaeche, min, max) => { const a = klemm(V.pw / V.ph, min, max), lw = Math.sqrt(flaeche * a); V.fest(lw, flaeche / lw); };
    V.text = (t, x, y, gr, farbe, o = {}) => { g.font = `${o.w || 700} ${gr}px ${V.c.schrift(o.display ? '--display' : '--ui')}, system-ui`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; if (o.rand) { g.strokeStyle = o.rand; g.lineWidth = gr * .22; g.lineJoin = 'round'; g.strokeText(t, x, y); } g.fillStyle = farbe; g.fillText(t, x, y); };
    V.rund = (x, y, b, ho, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, b, ho, Math.max(0, Math.min(r, b / 2, ho / 2))); else g.rect(x, y, b, ho); };
    V.passe();
    const ro = new ResizeObserver(() => { if (Math.abs(host.clientWidth - V.pw) + Math.abs(host.clientHeight - V.ph) > .5) { V.passe(); neu(V); } }); ro.observe(host); ctx.clean(() => ro.disconnect());
    const mo = new MutationObserver(() => { V.c.neu(); neu(V); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-set'] }); ctx.clean(() => mo.disconnect());
    return V;
  };
  /* Funken und aufsteigende Texte in Weltkoordinaten */
  N.funken = ctx => {
    let p = [], tx = [];
    return {
      add(x, y, n, col, o = {}) { if (ctx.reduced) return; n = Math.min(n, 160 - p.length); for (let i = 0; i < n; i++) { const a = schmuck(o.a0 ?? 0, o.a1 ?? Math.PI * 2), v = schmuck(.3, 1) * (o.v || 160); p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: schmuck(1.5, o.r || 4), l: 1, k: 1 / schmuck(.3, o.t || .7), g: o.g ?? 420, col: Array.isArray(col) ? col[i % col.length] : col }); } },
      text(x, y, t, col, gr = 18) { tx.push({ x, y, t, col, gr, l: 1 }); if (tx.length > 8) tx.shift(); },
      step(t) { for (const q of p) { q.x += q.vx * t; q.y += q.vy * t; q.vy += q.g * t; q.l -= q.k * t; } p = p.filter(q => q.l > 0); for (const q of tx) { q.y -= 42 * t; q.l -= t * 1.25; } tx = tx.filter(q => q.l > 0); },
      draw(V) { const g = V.g; for (const q of p) { g.globalAlpha = Math.min(1, q.l * 1.6); g.fillStyle = q.col; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); } for (const q of tx) { g.globalAlpha = Math.min(1, q.l * 2); V.text(q.t, q.x, q.y, q.gr, q.col, { rand: V.c('--rock', -.3) }); } g.globalAlpha = 1; }
    };
  };

  /* Gemalter Vulkan für Hintergründe: m = Mitte, y = Kraterrand, u = Fuß, k = halbe Kraterbreite, b = halbe Fußbreite. Licht kommt von rechts oben. */
  N.vulkan = (g, c, m, y, u, k, b, o = {}) => {
    const H = u - y, d = o.dunkel || 0, seite = s => { g.quadraticCurveTo(m + s * (k + b * .16), y + H * .62, m + s * b, u); };
    g.fillStyle = c('--rock', -.12 - d); g.beginPath(); g.moveTo(m + b, u); g.quadraticCurveTo(m + k + b * .16, y + H * .62, m + k, y); g.lineTo(m - k, y); seite(-1); g.fill();
    g.fillStyle = c('--rock2', -.3 - d); g.beginPath(); g.moveTo(m + k, y); seite(1); g.lineTo(m + b * .5, u); g.lineTo(m + b * .34, y + H * .7); g.lineTo(m + k * 1.1, y + H * .5); g.lineTo(m + k * .55, y + H * .2); g.fill();
    g.fillStyle = c('--click', -.12 - d); g.beginPath(); g.moveTo(m - k, y); g.lineTo(m + k, y); g.lineTo(m + k * .8, y + H * .2); g.lineTo(m + k * .46, y + H * .1); g.lineTo(m + k * .2, y + H * .42); g.lineTo(m - k * .06, y + H * .13); g.lineTo(m - k * .4, y + H * .3); g.lineTo(m - k * .66, y + H * .08); g.fill();
    g.fillStyle = c('--lava', -.1 - d); g.beginPath(); g.moveTo(m - k * .82, y); g.lineTo(m + k * .82, y); g.lineTo(m + k * .3, y + H * .07); g.lineTo(m + k * .16, y + H * .25); g.lineTo(m, y + H * .07); g.lineTo(m - k * .38, y + H * .15); g.fill();
  };
  // Bergkamm quer durchs Bild, feste Form je Startzahl
  N.kamm = (g, l, r, y, hoch, u, farbe, saat, w = 90) => { g.fillStyle = farbe; g.beginPath(); g.moveTo(l - 5, u); g.lineTo(l - 5, y); const n = Math.ceil((r - l) / w); for (let i = 0; i <= n; i++) { const x = l + i * w; g.lineTo(x + w * .3, y - hoch * (.35 + .65 * N.streu(saat + i))); g.lineTo(x + w * .62, y - hoch * .22 * N.streu(saat + i + 50)); } g.lineTo(r + 5, u); g.fill(); };

  /* Startabdeckung: ein Tipp, Leertaste oder Enter startet. zu:true verdeckt das Rätsel ganz. */
  N.los = (ctx, feld, { icon, text, zu, fn }) => {
    const e = h(`<div class="nx-los${zu ? ' zu' : ''}" data-los><div><svg viewBox="0 0 48 48" aria-hidden="true">${icon}</svg><p>${text}</p><button class="btn go" type="button">${T('Los', 'Go')}</button></div></div>`);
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
  N.uhr = ms => { const s = Math.max(0, ms) / 1000; return s < 60 ? num(s, 1) + ' s' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} min`; };

  CK.css(`
  .nx-feld{flex:1;position:relative;margin:0 12px 12px;min-height:340px;border-radius:18px;overflow:hidden;background:var(--deep);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .nx-spiel{touch-action:none}
  .nx-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
  .nx-hud{align-items:end}
  .nx-hud .nx-r{margin-left:auto}
  .nx-los{position:absolute;inset:0;z-index:8;display:grid;place-items:center;text-align:center;padding:16px;cursor:pointer}
  .nx-los>div{display:grid;justify-items:center;gap:12px;max-width:min(100%,360px);padding:18px 24px 22px;border-radius:22px;background:var(--case);color:var(--ink);box-shadow:0 6px 0 color-mix(in srgb,var(--case),#000 35%)}
  .nx-los.zu{background:var(--deep)}
  .nx-los svg{width:64px;height:64px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .nx-los p{font-size:16px;line-height:1.4;font-weight:500;text-wrap:balance}
  .nx-los .btn{min-width:150px;font-size:19px}
  .nx-zeit{height:10px;border-radius:9px;background:color-mix(in srgb,var(--deep),#000 20%);overflow:hidden;margin:0 16px 12px}
  .nx-zeit i{display:block;height:100%;border-radius:9px;background:var(--acc);transform-origin:left}
  @media(max-width:480px){.nx-hud{padding:12px 14px 10px;gap:8px 18px}.nx-hud b{font-size:23px}.nx-feld{margin:0 6px 6px}}`);

  /* ================= Basaltturm ================= */
  const I_TURM = '<path d="M8 42h32v-8H8zM11 34h26v-8H11zM15 26h22v-8H15zM20 14h20V6H20z"/><path d="M4 10h10M4 10l4-4M4 10l4 4"/>';
  CK.game({
    id: 'turm', key: '', name: T('Basaltturm', 'Basalt Tower'), group: 'click', desc: T('Platten genau stapeln', 'Stack slabs precisely'), scoreLabel: T('Gestapelte Platten', 'Slabs stacked'),
    how: T('Lass die Platte im richtigen Moment fallen. Was übersteht, bricht ab. Drei genaue Treffer in Folge machen sie wieder breiter.', 'Drop the slab at the right moment. Whatever hangs over breaks off. Three perfect drops in a row make it wider again.'),
    icon: I_TURM, isNew: true, quick: true, tags: ['timing', 'action'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(24, 18, 13), format: v => num(v) + ' ' + (v === 1 ? T('Platte', 'slab') : T('Platten', 'slabs')),
    mount(ctx) {
      const K = { leicht: { v: 150, k: 4, max: 300, tol: 7, b: 170 }, mittel: { v: 190, k: 6, max: 400, tol: 5.5, b: 150 }, schwer: { v: 245, k: 8, max: 500, tol: 4.5, b: 125 } }[ctx.opts.stufe];
      const HO = 27, A = 165, FARB = ['--c1', '--mind', '--click', '--type', '--reflex', '--c2'];
      ctx.el.innerHTML = N.hud([['n', 0, T('Platten', 'Slabs')], ['k', 0, T('genau in Folge', 'perfect in a row')], ['r', ctx.best() ? num(ctx.best()) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Turm: Leertaste oder Tippen lässt die Platte fallen', 'Tower: space or tap drops the slab')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx);
      const tuerme = [{ x: 0, b: K.b, f: FARB[0] }], teile = []; let lauf = false, ende = false, seite = -1, x = -A, dir = 1, cam = 0, ruck = 0, folge = 0, best = 0, genau = 0, zeit = 0, blitz = 0;
      const oben = () => tuerme[tuerme.length - 1], breite = () => oben().b, tempo = () => Math.min(K.max, K.v + (tuerme.length - 1) * K.k);
      const zeichne = V => {
        const g = V.g, c = V.c, s = Math.min(V.ph / 420, V.pw / 390), n = tuerme.length - 1; V.los();
        // Himmel: vom Abendrot bis in die Nacht, je höher der Turm.
        const nacht = klemm(cam / 1100, 0, 1), him = g.createLinearGradient(0, 0, 0, V.ph); him.addColorStop(0, c('--sky1', -.15 - .6 * nacht)); him.addColorStop(1, c('--sky2', -.62 * nacht)); g.fillStyle = him; g.fillRect(0, 0, V.pw, V.ph);
        if (nacht > .15) { g.fillStyle = c('--sun', .4); for (let i = 0; i < 46; i++) { const sx = (i * 137.5) % V.pw, sy = ((i * 71.3 + cam * .12 * s) % V.ph + V.ph) % V.ph; g.globalAlpha = (nacht - .15) * (.4 + (i % 5) * .14); g.beginPath(); g.arc(sx, sy, 1 + i % 3 * .6, 0, 7); g.fill(); } g.globalAlpha = 1; }
        const par = f => V.ph - 40 * s + cam * f * s;
        g.fillStyle = c('--sun'); g.beginPath(); g.arc(V.pw * .77, par(.35) - 175 * s, 48 * s, 0, 7); g.fill();
        g.fillStyle = c('--rock2'); g.beginPath(); const vx = V.pw * .2, vy = par(.55); g.moveTo(vx - 270 * s, vy + 60); g.quadraticCurveTo(vx - 90 * s, vy - 60 * s, vx - 34 * s, vy - 195 * s); g.lineTo(vx + 30 * s, vy - 195 * s); g.quadraticCurveTo(vx + 100 * s, vy - 50 * s, vx + 300 * s, vy + 60); g.fill();
        g.fillStyle = c('--lava'); g.beginPath(); g.moveTo(vx - 34 * s, vy - 195 * s); g.lineTo(vx + 30 * s, vy - 195 * s); g.quadraticCurveTo(vx + 24 * s, vy - 150 * s, vx + 12 * s, vy - 172 * s); g.quadraticCurveTo(vx + 2 * s, vy - 100 * s, vx - 8 * s, vy - 166 * s); g.quadraticCurveTo(vx - 20 * s, vy - 140 * s, vx - 34 * s, vy - 195 * s); g.fill();
        const my = par(.85); g.fillStyle = c('--sea'); g.fillRect(0, my - 12 * s, V.pw, V.ph); g.fillStyle = c('--sea', .3); for (let i = 0; i < 9; i++) { const wx = (i * 211) % V.pw; V.rund(wx, my + (i % 4) * 9 * s, 54 * s, 3 * s, 2); g.fill(); }
        // Welt: x von der Mitte, y nach oben
        const wk = ruck > 0 ? Math.sin(zeit * 90) * ruck * 5 : 0; g.setTransform(V.d * s, 0, 0, V.d * s, V.d * (V.pw / 2 + wk * s), V.d * (V.ph - 62 * s + cam * s));
        const platte = (px, py, b, f, dunkel) => { g.fillStyle = c(f, -.34); V.rund(px - b / 2, -py - HO, b, HO + 1, 5); g.fill(); g.fillStyle = c(f, dunkel ? -.12 : 0); V.rund(px - b / 2, -py - HO, b, HO - 7, 5); g.fill(); g.fillStyle = c(f, .35); if (b > 14) { V.rund(px - b / 2 + 5, -py - HO + 3, b - 10, 2.5, 1); g.fill(); } };
        g.fillStyle = c('--rock'); g.beginPath(); g.moveTo(-K.b / 2 - 16, 0); g.lineTo(K.b / 2 + 16, 0); g.lineTo(K.b / 2 + 62, 80); g.lineTo(-K.b / 2 - 58, 80); g.fill(); g.fillStyle = c('--rock', .16); V.rund(-K.b / 2 - 20, -3, K.b + 40, 9, 4); g.fill();
        for (let i = Math.max(0, n - 18); i <= n; i++) { const p = tuerme[i]; platte(p.x, i * HO, p.b, p.f); }
        if (blitz > 0) { const o = oben(); g.globalAlpha = blitz; g.fillStyle = '#fff'; V.rund(o.x - o.b / 2 - 4, -(n + 1) * HO - 4, o.b + 8, HO + 8, 8); g.fill(); g.globalAlpha = 1; }
        for (const t of teile) { g.save(); g.translate(t.x, -t.y - HO / 2); g.rotate(t.w); g.translate(-t.x, t.y + HO / 2); platte(t.x, t.y, t.b, t.f, true); g.restore(); }
        if (!ende) { const f = FARB[tuerme.length % FARB.length]; platte(x, (n + 1) * HO + 4, breite(), f); }
        F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne), melde = () => N.daten(feld, { zustand: ende ? 'ende' : lauf ? 'spiel' : 'start', x: Math.round(x), ziel: Math.round(oben().x), breite: Math.round(breite()), toleranz: K.tol, platten: tuerme.length - 1 });
      const fallen = () => {
        if (!lauf || ende) return; const o = oben(), d = x - o.x, f = FARB[tuerme.length % FARB.length], n = tuerme.length;
        if (Math.abs(d) >= o.b) { ende = true; teile.push({ x, y: n * HO, b: o.b, f, vy: 0, w: 0, dw: dir * 1.6 }); ruck = 1; CK.sound('error'); N.puff(.5, .4, 700); melde(); return ctx.after(() => ctx.finish({ score: n - 1, facts: [[T('Höhe', 'Height'), num((n - 1) * 3) + ' m'], [T('Genaue Treffer', 'Perfect drops'), num(genau)], [T('Beste Serie', 'Best streak'), num(best)], [T('Breite am Ende', 'Final width'), num(o.b / K.b * 100) + ' %']] }), 950); }
        if (Math.abs(d) <= K.tol) {
          folge++; genau++; best = Math.max(best, folge); const b = folge >= 3 ? Math.min(K.b, o.b + 9) : o.b; tuerme.push({ x: o.x, b, f }); blitz = .8; N.gut(folge + 2);
          F.text(o.x, -(n + 1) * HO - 22, folge > 2 ? T(`Genau ×${folge}`, `Perfect ×${folge}`) : T('Genau', 'Perfect'), V.c('--sun', .4), 19); F.add(o.x, -n * HO, 8 + folge * 2, [V.c('--lava'), V.c('--sun')], { v: 190 });
        } else {
          folge = 0; const b = o.b - Math.abs(d), nx = o.x + d / 2, weg = Math.abs(d), sx = d > 0 ? nx + b / 2 + weg / 2 : nx - b / 2 - weg / 2;
          tuerme.push({ x: nx, b, f }); teile.push({ x: sx, y: n * HO, b: weg, f, vy: 0, w: 0, dw: Math.sign(d) * 2.4 }); if (teile.length > 6) teile.shift(); ruck = Math.min(1, weg / 40); CK.sound('click'); N.ton(120, .12, 'square', .12, 70);
        }
        set('n', num(n)); set('k', num(folge)); seite = -seite; x = seite * A; dir = -seite; melde();
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; blitz = Math.max(0, blitz - t * 4); ruck = Math.max(0, ruck - t * 4);
        if (!ende) { x += dir * tempo() * t; if (x > A) { x = 2 * A - x; dir = -1; } if (x < -A) { x = -2 * A - x; dir = 1; } }
        const ziel = Math.max(0, (tuerme.length - 5) * HO); cam += (ziel - cam) * (1 - Math.exp(-7 * t));
        for (const q of teile) { q.vy -= 900 * t; q.y += q.vy * t; q.w += q.dw * t; }
        F.step(t); melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_TURM, text: T('Tippen, klicken oder Leertaste: Die Platte fällt.', 'Tap, click or press space to drop the slab.'), fn() {
        lauf = true; ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (!e.button) fallen(); });
        ctx.on(document, 'keydown', e => { if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'ArrowDown') return; e.preventDefault(); if (!e.repeat) fallen(); });
      } });
    }
  });

  /* ================= Geysir ================= */
  const I_GEYSIR = '<path d="M6 42h13l3-8h4l3 8h13"/><path d="M24 34V12M24 12c-7 0-9 5-13 4M24 12c7 0 9 5 13 4M24 18c-4 0-5 4-8 5M24 18c4 0 5 4 8 5"/><path d="M20 5h8"/>';
  CK.game({
    id: 'geysir', key: '', name: T('Geysir', 'Geyser'), group: 'click', desc: T('Halten und loslassen', 'Hold and let go'), scoreLabel: T('Punkte aus 10 Geysiren', 'Points from 10 geysers'),
    how: T('Halte gedrückt, bis der Druck in der hellen Zone steht, und lass dann los. Über 100 % platzt der Geysir.', 'Hold down until the pressure is inside the bright zone, then let go. Above 100 % the geyser bursts.'),
    icon: I_GEYSIR, isNew: true, quick: true, tags: ['timing'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(850, 750, 620), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { t0: 1.9, t1: 1.25, z0: 13, z1: 8, nebel: 200 }, mittel: { t0: 1.5, t1: .9, z0: 11, z1: 6, nebel: 200 }, schwer: { t0: 1.3, t1: .75, z0: 11, z1: 6.5, nebel: 45 } }[ctx.opts.stufe], ANZ = 10;
      const plan = Array.from({ length: ANZ }, (_, i) => { const f = i / (ANZ - 1); return { T: (K.t0 + (K.t1 - K.t0) * f) * zw(.88, 1.12), hw: K.z0 + (K.z1 - K.z0) * f, c: zw(48, 87) }; });
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Geysir', 'Geyser')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('perfekt', 'perfect')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Geysir: gedrückt halten und in der Zone loslassen', 'Geyser: hold down and release inside the zone')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), erg = [];
      let i = 0, z = 'start', p = 0, halt = 0, punkte = 0, perfekt = 0, serie = 0, strahl = 0, stark = 0, zeit = 0, cam = 0, ruck = 0, geplatzt = 0, tonT = 0;
      const melde = () => N.daten(feld, { zustand: z, druck: p.toFixed(1), mitte: plan[Math.min(i, ANZ - 1)].c.toFixed(1), zone: plan[Math.min(i, ANZ - 1)].hw.toFixed(1), nr: i + 1 });
      const LW = 420;
      const zeichne = V => {
        const g = V.g, c = V.c; V.los(); const s = Math.min(V.ph / 400, V.pw / 340), mx = V.pw / 2, bo = V.ph * .46;
        g.fillStyle = c('--type', -.1); const him = g.createLinearGradient(0, 0, 0, bo); him.addColorStop(0, c('--sea', -.1)); him.addColorStop(1, c('--sky2', .25)); g.fillStyle = him; g.fillRect(0, 0, V.pw, bo + 4);
        g.fillStyle = c('--sea', -.35); g.beginPath(); g.moveTo(0, bo); for (let k = 0; k <= 14; k++) { const x = k / 14 * V.pw; g.lineTo(x, bo - (28 + 34 * Math.sin(k * 1.7 + 1 + Math.floor(cam * .25)) * Math.sin(k * .9)) * s); } g.lineTo(V.pw, bo); g.fill();
        g.fillStyle = c('--rock2'); g.fillRect(0, bo, V.pw, V.ph - bo); g.fillStyle = c('--reflex'); g.fillRect(0, bo, V.pw, 9 * s); g.fillStyle = c('--reflex', -.3); g.fillRect(0, bo + 9 * s, V.pw, 4 * s);
        g.fillStyle = c('--rock2', -.28); for (let k = 0; k < 12; k++) { const x = ((k * 173 - cam * LW * s) % (V.pw + 80) + V.pw + 80) % (V.pw + 80) - 40, y = bo + (40 + (k * 61) % 130) * s; g.beginPath(); g.ellipse(x, y, (12 + k % 4 * 6) * s, (7 + k % 3 * 3) * s, k, 0, 7); g.fill(); }
        for (let k = Math.max(0, Math.floor(cam) - 1); k <= Math.min(ANZ - 1, Math.ceil(cam) + 1); k++) {
          const x0 = mx + (k - cam) * LW * s + (k === i && ruck > 0 ? Math.sin(zeit * 80) * ruck * 5 : 0), P = plan[k], rh = V.ph - bo - 34 * s, ry = bo + 14 * s, rb = 74 * s, fuell = k === i ? p : k < i ? 0 : 0;
          g.fillStyle = c('--rock'); g.beginPath(); g.moveTo(x0 - 74 * s, bo + 3); g.quadraticCurveTo(x0 - 40 * s, bo - 6 * s, x0 - 26 * s, bo - 26 * s); g.lineTo(x0 + 26 * s, bo - 26 * s); g.quadraticCurveTo(x0 + 40 * s, bo - 6 * s, x0 + 74 * s, bo + 3); g.fill();
          g.fillStyle = c('--rock', -.45); V.rund(x0 - rb / 2 - 7 * s, ry - 12 * s, rb + 14 * s, rh + 19 * s, 20 * s); g.fill();
          g.save(); V.rund(x0 - rb / 2, ry, rb, rh, 14 * s); g.clip(); g.fillStyle = c('--sea', -.72); g.fillRect(x0 - rb / 2, ry, rb, rh);
          const yv = v => ry + rh * (1 - v / 100);
          const fh = yv(Math.min(100, fuell)); const heiss = fuell > P.c + P.hw; g.fillStyle = heiss ? c('--click') : c('--sea', .1); g.fillRect(x0 - rb / 2, fh, rb, ry + rh - fh + 2); if (fuell > 1) { g.fillStyle = heiss ? c('--lava') : c('--sea', .55); g.fillRect(x0 - rb / 2, fh, rb, 5 * s); for (let b = 0; b < 6; b++) { const by = ry + rh - ((zeit * (60 + b * 23) + b * 40) * s) % Math.max(1, ry + rh - fh); if (by > fh) { g.globalAlpha = .5; g.beginPath(); g.arc(x0 + Math.sin(b * 2 + zeit * 3) * rb * .32, by, (2 + b % 3) * s, 0, 7); g.fill(); g.globalAlpha = 1; } } }
          if (K.nebel < 100 && k === i && z !== 'zeigen') { const ny = yv(K.nebel); g.fillStyle = c('--c1', -.05); g.fillRect(x0 - rb / 2, ry, rb, ny - ry); g.fillStyle = c('--c1', -.16); for (let b = 0; b < 7; b++) { g.beginPath(); g.arc(x0 + ((b * 37) % 70 - 35) * s, ry + (ny - ry) * ((b * .19 + .06) % 1), 13 * s, 0, 7); g.fill(); } }
          g.restore();
          // Zone
          const za = yv(Math.min(100, P.c + P.hw)), zb = yv(P.c - P.hw); g.fillStyle = c('--sun', .1, .32); g.fillRect(x0 - rb / 2, za, rb, zb - za); g.strokeStyle = c('--sun'); g.lineWidth = 3 * s; g.strokeRect(x0 - rb / 2 - 7 * s, za, rb + 14 * s, zb - za); g.fillStyle = c('--sun'); const zm = yv(P.c); for (const r of [-1, 1]) { g.beginPath(); g.moveTo(x0 + r * (rb / 2 + 4 * s), zm); g.lineTo(x0 + r * (rb / 2 + 19 * s), zm - 9 * s); g.lineTo(x0 + r * (rb / 2 + 19 * s), zm + 9 * s); g.fill(); }
          if (k === i && strahl > 0) { const ho = (bo - 26 * s) * (.25 + .75 * stark) * Math.min(1, (1 - strahl) * 7) * Math.min(1, strahl * 3), kopf = bo - 24 * s - ho; g.fillStyle = geplatzt ? c('--click') : c('--c1'); g.beginPath(); g.moveTo(x0 - 18 * s, bo - 22 * s); g.quadraticCurveTo(x0 - 9 * s, kopf + ho * .5, x0 - 16 * s, kopf); g.lineTo(x0 + 16 * s, kopf); g.quadraticCurveTo(x0 + 9 * s, kopf + ho * .5, x0 + 18 * s, bo - 22 * s); g.fill(); for (let b = 0; b < 7; b++) { g.beginPath(); g.arc(x0 + Math.sin(b * 2.4 + zeit * 6) * 28 * s, kopf + Math.cos(b * 1.7) * 11 * s, (11 + b % 3 * 4) * s * Math.min(1, ho / 40), 0, 7); g.fill(); } }
        }
        // Verlauf der zehn Geysire
        const r = Math.min(9, V.pw / 44); for (let k = 0; k < ANZ; k++) { const x = mx + (k - (ANZ - 1) / 2) * r * 3, y = r + 10; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = k < erg.length ? erg[k] >= 100 ? c('--sun') : erg[k] > 0 ? c('--c1') : c('--click') : c('--rock', 0, .4); g.fill(); if (k === i) { g.strokeStyle = c('--c1'); g.lineWidth = 3; g.stroke(); } }
        F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne);
      const ab = (pkt, platz) => {
        z = 'zeigen'; geplatzt = platz; strahl = 1; stark = platz ? .5 : Math.max(.12, pkt / 100); erg.push(pkt); const perf = pkt >= 100; let text;
        if (perf) { perfekt++; serie++; punkte += pkt + (serie - 1) * 10; N.gut(5 + serie); text = serie > 1 ? T(`Perfekt +${100 + (serie - 1) * 10}`, `Perfect +${100 + (serie - 1) * 10}`) : T('Perfekt +100', 'Perfect +100'); }
        else { serie = 0; punkte += pkt; text = platz ? T('Geplatzt', 'Burst') : pkt ? '+' + pkt : p < plan[i].c ? T('Zu früh', 'Too early') : T('Zu spät', 'Too late'); if (pkt) CK.sound('hit'); else CK.sound('error'); }
        N.puff(.7, .15 + stark * .3, platz ? 700 : 2600); if (platz || perf) ruck = 1;
        F.text(V.pw / 2, V.ph * .3, text, perf ? V.c('--sun') : V.c('--c1', .3), 26); F.add(V.pw / 2, V.ph * .4, 10 + stark * 26, platz ? [V.c('--click'), V.c('--lava')] : [V.c('--c1'), V.c('--sea', .5)], { a0: -2.4, a1: -.7, v: 420, r: 6, t: 1 });
        set('p', num(punkte)); set('k', num(perfekt)); melde();
        ctx.after(() => {
          if (i === ANZ - 1) return ctx.finish({ score: Math.round(punkte), facts: [[T('Perfekt', 'Perfect'), num(perfekt)], [T('Getroffen', 'In the zone'), `${erg.filter(x => x > 0).length}/${ANZ}`], [T('Geplatzt', 'Burst'), num(erg.filter(x => x < 0).length)], [T('Schnitt je Geysir', 'Average per geyser'), num(punkte / ANZ)]] });
          i++; p = 0; halt = 0; strahl = 0; geplatzt = 0; z = 'warten'; set('n', `${i + 1}/${ANZ}`); melde();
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
        const t = dt / 1000; zeit += t; cam += (i - cam) * (1 - Math.exp(-11 * t)); if (Math.abs(i - cam) < .002) cam = i; ruck = Math.max(0, ruck - t * 3); if (strahl > 0) strahl = Math.max(.0001, strahl - t * 1.15);
        if (z === 'halten') { p = wert(); tonT -= t; if (tonT <= 0 && p < 100) { tonT = .07; N.ton(150 + p * 6, .06, 'sine', .14); } if (p >= 100) platzt(); melde(); } else if (z === 'zeigen') p = Math.max(0, p - 160 * t);
        F.step(t); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_GEYSIR, text: T('Finger, Maus oder Leertaste halten und in der Zone loslassen.', 'Hold your finger, the mouse or space and let go inside the zone.'), fn() {
        z = 'warten'; melde(); ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) druck(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) los(); }); ctx.on(feld, 'contextmenu', e => e.preventDefault());
        ctx.on(document, 'keydown', e => { if (e.key !== ' ') return; e.preventDefault(); if (!e.repeat) druck(); }); ctx.on(document, 'keyup', e => { if (e.key === ' ') los(); }); ctx.on(window, 'blur', los);
      } });
    }
  });

  /* ================= Golem ================= */
  const I_GOLEM = '<path d="M12 20l4-12h16l4 12v12l-6 10H18l-6-10z"/><path d="M12 22l-8 4v10h6M36 22l8 4v10h-6"/><path d="M18 20l5 3M30 20l-5 3M19 32l3-2 2 2 2-2 3 2"/>';
  const RUNEN = T(['GLUT', 'FELS', 'RAUCH', 'ASCHE', 'FUNKE', 'STEIN', 'INSEL', 'HITZE', 'FEUER', 'KRATER', 'VULKAN', 'SCHLOT', 'BASALT', 'BRODEL'], ['LAVA', 'ROCK', 'SMOKE', 'EMBER', 'SPARK', 'STONE', 'BLAZE', 'FLAME', 'QUAKE', 'CRATER', 'BASALT', 'ISLAND', 'MOLTEN', 'GEYSER']);
  CK.css(`
  .g-golem .nx-feld{min-height:430px;background:linear-gradient(var(--nx-sky1),var(--nx-sky2) 62%);display:flex;flex-direction:column;touch-action:manipulation}
  .g-golem .lp{position:relative;z-index:2;display:flex;align-items:center;gap:12px;padding:12px 14px 0;color:var(--c1i)}
  .g-golem .lp .leben{flex:1;height:24px;border-radius:12px;background:var(--nx-rock);padding:4px;overflow:hidden}
  .g-golem .lp .leben i{display:block;height:100%;border-radius:8px;background:var(--nx-lava);transform-origin:left;transition:transform .25s}
  .g-golem .herz{display:flex;gap:3px}.g-golem .herz svg{width:24px;height:24px;fill:var(--c1);stroke:var(--nx-rock);stroke-width:2.5}.g-golem .herz .weg{fill:none;opacity:.55}
  .g-golem .buehne{position:relative;flex:1;min-height:220px}
  .g-golem .buehne::before{content:'';position:absolute;inset:18% 0 0;background:var(--nx-rock2);opacity:.38;clip-path:polygon(0 0,9% 8%,16% 38%,24% 52%,30% 78%,40% 92%,60% 92%,69% 74%,77% 58%,84% 30%,92% 14%,100% 4%,100% 100%,0 100%)}
  .g-golem .buehne>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .g-golem .arm{transition:transform .28s cubic-bezier(.3,1.5,.5,1);transform-box:fill-box}
  .g-golem .arm.l{transform-origin:85% 10%}.g-golem .arm.r{transform-origin:15% 10%}
  .g-golem .holt .arm.r{transform:rotate(-132deg)}.g-golem .haut .arm.r{transform:rotate(38deg);transition-duration:.09s}
  .g-golem .auge{fill:var(--nx-lava)}.g-golem .blitz .auge{fill:#fff}
  .g-golem .punkte{position:absolute;left:50%;top:50%;width:min(100%,440px);aspect-ratio:400/300;max-height:100%;transform:translate(-50%,-50%)}
  .g-golem .punkt{position:absolute;width:66px;height:66px;margin:-33px;border:0;border-radius:50%;padding:0;background:radial-gradient(circle,#fff 0 18%,var(--nx-lava) 20% 48%,var(--nx-click) 50% 68%,transparent 70%);cursor:pointer}
  .g-golem .punkt i{position:absolute;inset:0;border-radius:50%;border:4px solid var(--c1);animation:golemring linear forwards}
  @keyframes golemring{from{transform:scale(1.5)}to{transform:scale(.55)}}
  .g-golem .unten{position:relative;z-index:2;min-height:132px;display:grid;align-content:center;justify-items:center;gap:8px;padding:8px 10px 14px;background:var(--nx-rock);color:#fff;text-align:center}
  .g-golem .ansage{font-weight:600;font-size:17px;line-height:1.3;color:#fff}
  .g-golem .wort{display:flex;gap:5px;font:400 26px/1 var(--display,var(--ui));letter-spacing:.02em}.g-golem .wort span{opacity:.95;padding:2px 3px;border-bottom:4px solid #fff5}.g-golem .wort .ok{color:var(--nx-lava);border-color:var(--nx-lava)}
  .g-golem .runen{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}
  .g-golem .runen button{width:48px;height:52px;border:0;border-radius:12px;padding:0 0 6px;background:var(--c1);color:var(--c1i);font-weight:700;font-size:21px;box-shadow:inset 0 -6px 0 color-mix(in srgb,var(--c1),#000 24%)}
  .g-golem .runen button.weg{opacity:.25}
  .g-golem .schild{min-width:200px;min-height:62px;border:0;border-radius:16px;font-weight:700;font-size:21px;background:var(--c2);color:var(--c2i);box-shadow:inset 0 -7px 0 color-mix(in srgb,var(--c2),#000 28%)}
  .g-golem .schild.jetzt{background:var(--nx-lava);color:#2b1400;box-shadow:inset 0 -7px 0 color-mix(in srgb,var(--nx-lava),#000 28%)}
  .g-golem .frist{position:absolute;left:0;right:0;top:0;height:6px;background:#0004}.g-golem .frist i{display:block;height:100%;background:var(--nx-lava);transform-origin:left}`);
  const GOLEM = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><ellipse cx="200" cy="290" rx="190" ry="26" fill="var(--nx-rock)"/><g class="koerper">
    <g class="arm l"><path d="M98 118l-44 22-22 62 12 40 40 4 18-30-10-34 22-26z" fill="var(--nx-rock2)"/><path d="M32 202l12 40 40 4 18-30-34-2z" fill="var(--nx-rock)"/><path d="M62 156l8 18-10 16" stroke="var(--nx-lava)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="arm r"><path d="M302 118l44 22 22 62-12 40-40 4-18-30 10-34-22-26z" fill="var(--nx-rock2)"/><path d="M368 202l-12 40-40 4-18-30 34-2z" fill="var(--nx-rock)"/><path d="M338 156l-8 18 10 16" stroke="var(--nx-lava)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    <path d="M142 226l-12 62h58l6-50zM258 226l12 62h-58l-6-50z" fill="var(--nx-rock)"/>
    <path d="M96 116l46-34h116l46 34-14 92-38 38H148l-38-38z" fill="var(--nx-rock2)"/><path d="M96 116l46-34 30 40-24 124-38-38z" fill="var(--nx-rock)" opacity=".55"/>
    <path d="M176 160l24-14 24 14-6 28h-36z" fill="var(--nx-lava)"/><path d="M200 188l-8 22 14 12-6 22M224 160l28 8 10-14M176 160l-26 12-4 22" stroke="var(--nx-lava)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M140 84l8-48 34-22h40l32 22 6 48-26 26h-66z" fill="var(--nx-rock2)"/><path d="M140 84l8-48 34-22 4 60-18 36z" fill="var(--nx-rock)" opacity=".55"/>
    <path d="M150 50l38 14-6 14-30-6zM250 50l-38 14 6 14 30-6z" fill="var(--nx-rock)"/><path class="auge" d="M158 60l24 8-4 7-18-4zM242 60l-24 8 4 7 18-4z"/>
    <path d="M170 92l10-6 10 6 10-6 10 6 10-6 10 6-6 10h-48z" fill="var(--nx-lava)"/><path d="M182 14l8-14 10 12 8-14 12 16z" fill="var(--nx-reflex)"/></g></svg>`;
  CK.game({
    id: 'golem', key: '', name: 'Golem', group: 'click', desc: T('Bosskampf im Krater', 'Boss fight in the crater'), scoreLabel: T('Punkte im Kampf', 'Battle points'),
    how: T('Triff die glühenden Stellen, tippe das Runenwort und heb den Schild erst, wenn der Golem zuschlägt.', 'Hit the glowing spots, type the rune word and raise your shield only when the golem strikes.'),
    icon: I_GOLEM, isNew: true, tags: ['boss', 'action', 'mix'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1500, 1400, 1250), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { h: 5, frist: 1900, wort: 9000, schlag: 900, sp: 8, dm: 21 }, mittel: { h: 4, frist: 1450, wort: 6500, schlag: 680, sp: 9, dm: 18 }, schwer: { h: 3, frist: 1100, wort: 4800, schlag: 520, sp: 10, dm: 16 } }[ctx.opts.stufe], MAX = 1000;
      const HERZ = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7-10 13z"/></svg>';
      ctx.el.innerHTML = `<div class="nx-feld"><div class="lp"><div class="leben" role="img" aria-label="${T('Leben des Golems', 'Golem health')}"><i></i></div><div class="herz" aria-label="${T('Deine Herzen', 'Your hearts')}">${HERZ.repeat(K.h)}</div></div><div class="buehne">${GOLEM}<div class="punkte"></div></div><div class="unten"><div class="frist" hidden><i></i></div><div class="inhalt"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), buehne = $('.buehne', feld), punkte = $('.punkte', feld), inhalt = $('.inhalt', feld), balken = $('.leben i', feld), frist = $('.frist', feld), koerper = $('.koerper', feld);
      inhalt.style.cssText = 'display:grid;justify-items:center;gap:8px'; inhalt.innerHTML = `<p class="ansage">${T('Der Golem ist wach.', 'The golem is awake.')}</p>`;
      let lp = MAX, herz = K.h, phase = 'start', runde = 0, t0 = 0, ende = false, treffer = 0, daneben = 0, pariert = 0, worte = 0, frame = null, gegen = [];
      const melde = o => N.daten(feld, { zustand: ende ? 'ende' : phase, lp, herzen: herz, ...o }), tempo = () => Math.pow(.88, Math.floor(runde / 3));
      const uhrAn = (ms, fn) => { if (frame) frame(); frist.hidden = false; const i = $('i', frist), a = performance.now(); frame = ctx.frame(() => { const r = 1 - (performance.now() - a) / ms; i.style.transform = `scaleX(${Math.max(0, r)})`; if (r <= 0) { frist.hidden = true; fn(); return false; } }); };
      const uhrAus = () => { if (frame) frame(); frame = null; frist.hidden = true; };
      const schluss = sieg => {
        ende = true; uhrAus(); punkte.replaceChildren(); phase = 'ende'; const s = (performance.now() - t0) / 1000, bonus = sieg ? herz * 100 + Math.max(0, Math.round((75 - s) * 6)) : 0; melde();
        inhalt.innerHTML = `<p class="ansage">${sieg ? T('Der Golem zerfällt.', 'The golem crumbles.') : T('Der Golem hat dich erwischt.', 'The golem got you.')}</p>`;
        if (sieg) { N.anim(ctx, koerper, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(90px) rotate(4deg)', opacity: 0 }], 1000, { fill: 'forwards', easing: 'ease-in' }); N.burst(buehne, 50); CK.fx?.erupt?.(1); CK.sound('win'); N.puff(1, .5, 500); } else { N.ruettel(feld, 1); CK.sound('error'); }
        ctx.after(() => ctx.finish({ score: MAX - lp + bonus, note: sieg ? T('Golem besiegt.', 'Golem defeated.') : T(`Dem Golem blieben ${num(lp / 10)} % Leben.`, `The golem had ${num(lp / 10)} % health left.`), facts: [[T('Schwachstellen', 'Weak spots'), num(treffer)], [T('Runenwörter', 'Rune words'), num(worte)], [T('Schläge abgewehrt', 'Strikes blocked'), num(pariert)], [T('Kampfzeit', 'Battle time'), num(s, 1) + ' s'], [T('Herzen übrig', 'Hearts left'), num(herz)]] }), 1300);
      };
      const schaden = (n, el) => { lp = Math.max(0, lp - n); balken.style.transform = `scaleX(${lp / MAX})`; N.anim(ctx, koerper, [{ transform: 'translate(0,0)' }, { transform: 'translate(-9px,3px)' }, { transform: 'translate(7px,-2px)' }, { transform: 'none' }], 180); if (el) N.burst(el, 12); melde(); if (!lp) { schluss(true); return true; } return false; };
      const autsch = () => { herz--; daneben++; feld.querySelectorAll('.herz svg')[herz]?.classList.add('weg'); CK.sound('error'); N.puff(.35, .45, 500); N.ruettel(feld, .8); melde(); if (herz <= 0) { schluss(false); return true; } return false; };
      const weiter = ms => { uhrAus(); phase = 'pause'; buehne.classList.remove('holt', 'haut', 'blitz'); melde(); ctx.after(() => { if (!ende) [klick, runen, schild][runde++ % 3](); }, ms); };

      const ORTE = [[50, 22], [26, 46], [74, 46], [50, 57], [13, 74], [87, 74], [38, 88], [62, 88], [37, 60], [63, 60]];
      const klick = () => {
        phase = 'klick'; let n = 0, weg = 0, letzt = -1; inhalt.innerHTML = `<p class="ansage">${T('Triff die Schwachstellen!', 'Hit the weak spots!')}</p><p class="ansage" data-rest></p>`; melde();
        const neu = () => {
          if (ende || phase !== 'klick') return; if (n >= K.sp) return weiter(500);
          n++; $('[data-rest]', inhalt).textContent = `${n}/${K.sp}`; let i; do i = CK.rnd(0, ORTE.length - 1); while (i === letzt); letzt = i;
          const ms = K.frist * tempo(), b = h(`<button class="punkt" type="button" aria-label="${T('Schwachstelle', 'Weak spot')}" style="left:${ORTE[i][0]}%;top:${ORTE[i][1]}%"><i style="animation-duration:${ms}ms"></i></button>`); let ab = false; punkte.append(b); if (N.isTouch() === false && document.activeElement?.closest?.('.punkte')) b.focus();
          const tr = () => { if (ab || ende) return; ab = true; treffer++; CK.sound('hit'); N.gut(n); const tot = schaden(K.dm, b); b.remove(); if (!tot) ctx.after(neu, 130); };
          ctx.on(b, 'pointerdown', e => { if (!e.button) tr(); }); ctx.on(b, 'click', e => { if (e.detail === 0) tr(); });
          ctx.after(() => { if (ab || ende) return; ab = true; b.remove(); weg++; CK.sound('click'); if (weg === 3 && autsch()) return; neu(); }, ms);
        }; neu();
      };
      const runen = () => {
        phase = 'runen'; let k = 0, fehler = 0; if (!gegen.length) gegen = CK.shuffle(RUNEN.filter(w => runde > 2 ? w.length > 4 : w.length < 6)); const wort = gegen.pop();
        inhalt.innerHTML = `<div class="wort" aria-label="${wort}">${[...wort].map(c => `<span>${c}</span>`).join('')}</div><div class="runen">${CK.shuffle([...wort]).map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div>`; melde({ wort });
        const z = [...inhalt.querySelectorAll('.wort span')], box = $('.runen', inhalt);
        const c = (t, b) => {
          if (phase !== 'runen' || ende) return; if (t !== wort[k]) { fehler++; CK.sound('error'); N.ruettel(box, .4); return; }
          z[k].classList.add('ok'); (b || box.querySelector(`[data-c="${t}"]:not(.weg)`))?.classList.add('weg'); k++; N.gut(k + 2); if (k < wort.length) return;
          worte++; if (!schaden(K.dm * 6 + (fehler ? 0 : 20), $('.wort', inhalt))) weiter(600);
        };
        N.druck(ctx, box, b => { if (!b.classList.contains('weg')) c(b.dataset.c, b); }); tippe = c;
        uhrAn(K.wort * tempo(), () => { if (phase === 'runen' && !ende && !autsch()) weiter(600); });
      };
      let tippe = () => { }, wehr = () => { };
      const schild = () => {
        phase = 'schild'; let noch = 2, ph = ''; inhalt.innerHTML = `<p class="ansage"></p><button class="schild" type="button">${T('Schild', 'Shield')}</button>`; const an = $('.ansage', inhalt), kn = $('.schild', inhalt);
        const neu = () => {
          if (ende || phase !== 'schild') return; if (!noch--) return weiter(500); const nr = noch; ph = 'warten'; an.textContent = T('Warte auf den Schlag …', 'Wait for the strike …'); buehne.classList.remove('haut', 'blitz'); buehne.classList.add('holt'); kn.classList.remove('jetzt'); melde({ schlag: 'warten' }); N.ton(90, .5, 'sawtooth', .1, 140);
          ctx.after(() => { if (ende || phase !== 'schild' || nr !== noch || ph !== 'warten') return; ph = 'jetzt'; an.textContent = T('Jetzt!', 'Now!'); buehne.classList.add('blitz'); kn.classList.add('jetzt'); melde({ schlag: 'jetzt' }); CK.sound('go');
            ctx.after(() => { if (ende || nr !== noch || ph !== 'jetzt') return; ph = 'aus'; an.textContent = T('Zu spät.', 'Too late.'); buehne.classList.remove('holt'); buehne.classList.add('haut'); melde({ schlag: 'aus' }); if (!autsch()) ctx.after(neu, 800); }, K.schlag * tempo()); }, zw(850, 2300));
        };
        wehr = () => {
          if (ende || phase !== 'schild') return;
          if (ph === 'warten') { ph = 'aus'; an.textContent = T('Zu früh.', 'Too early.'); buehne.classList.remove('holt'); buehne.classList.add('haut'); melde({ schlag: 'aus' }); if (!autsch()) ctx.after(neu, 800); }
          else if (ph === 'jetzt') { ph = 'aus'; pariert++; an.textContent = T('Abgewehrt!', 'Blocked!'); buehne.classList.remove('holt', 'blitz'); buehne.classList.add('haut'); kn.classList.remove('jetzt'); melde({ schlag: 'aus' }); N.ton(900, .3, 'triangle', .3, 1500); if (!schaden(K.dm * 4, kn)) ctx.after(neu, 700); }
        }; neu();
      };
      melde();
      ctx.on(feld, 'pointerdown', e => { if (phase === 'schild' && !e.button) wehr(); });
      ctx.on(feld, 'click', e => { if (phase === 'schild' && e.detail === 0 && e.target.closest('.schild')) wehr(); });
      ctx.on(document, 'keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || phase === 'start') return;
        if (phase === 'schild' && e.key === ' ') { e.preventDefault(); if (!e.repeat) wehr(); } else if (e.key === ' ') { if (!e.target.closest?.('button')) e.preventDefault(); }
        else if (phase === 'runen' && !e.repeat && /^\p{L}$/u.test(e.key)) tippe(e.key.toUpperCase());
      });
      N.los(ctx, feld, { icon: I_GOLEM, text: T('Klicken, tippen, abwehren. Der Golem wechselt den Angriff.', 'Click, type, block. The golem keeps switching attacks.'), fn() { t0 = performance.now(); weiter(500); } });
    }
  });

  /* ================= Vulkanbrecher ================= */
  const I_BRECHER = '<path d="M5 8h11v7H5zM19 8h11v7H19zM33 8h10v7H33zM12 18h11v7H12zM26 18h11v7H26z"/><circle cx="28" cy="32" r="3"/><path d="M12 41h22"/>';
  // . leer, 1 Stein, 2 Basalt (zwei Treffer), g Glutstein (sprengt Nachbarn), b Breiter, m Mehr Bälle
  const KARTEN = [
    ['....gg....', '...1mm1...', '..112211..', '.11g11g11.', '1112112111', '11b1111b11'],
    ['1.1.1.1.1.', '.1m1.1.1b1', '2.g.2.g.2.', '.1.1g1.1.1', '1.1.1.1m1.', '.2.2.2.2.2'],
    ['2222222222', '21g1mm1g12', '2122112212', '21g1bb1g12', '2.111111.2', '..22gg22..']
  ];
  CK.game({
    id: 'brecher', key: '', name: T('Vulkanbrecher', 'Volcano Breaker'), group: 'reflex', desc: T('Steine mit der Glut brechen', 'Break rocks with an ember'), scoreLabel: T('Punkte', 'Points'),
    how: T('Halt die Glutkugel mit dem Brett oben. Glühende Steine sprengen ihre Nachbarn. Viele Steine zwischen zwei Abprallern geben mehr Punkte.', 'Keep the ember in the air with your board. Glowing rocks blow up their neighbours. Many rocks between two bounces give more points.'),
    icon: I_BRECHER, isNew: true, tags: ['action', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2800, 2300, 1700), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 330, b: 108, h: 4 }, mittel: { v: 420, b: 90, h: 3 }, schwer: { v: 510, b: 76, h: 3 } }[ctx.opts.stufe], SP = 10;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Kugeln', 'Embers')], ['w', '1/3', T('Wand', 'Wall')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Brett mit Maus, Finger oder Pfeiltasten bewegen', 'Move the board with mouse, finger or arrow keys')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx); let steine = [], baelle = [], gaben = [], wand = 0, leben = K.h, punkte = 0, kombo = 0, maxK = 0, weg = 0, zeit = 0, still = 0, breitBis = 0, ruck = 0, z = 'start', px, taste = 0, LW, LH, BW, BH, warte = 0;
      const brettB = () => K.b * (zeit < breitBis ? 1.45 : 1), PY = () => LH - 26;
      const bau = () => { BW = (LW - 16) / SP; BH = Math.min(26, LH * .055); steine = []; KARTEN[wand].forEach((r, y) => [...r].forEach((t, x) => { if (t !== '.') steine.push({ x: 8 + x * BW, y: 34 + y * BH, t, hp: t === '2' ? 2 : 1, wackel: 0 }); })); };
      // Ein Kessel im Fels: Basaltsäulen sind die Wände, an denen die Kugel abprallt. Hinter den Steinen bleibt es dunkel und ruhig.
      const kessel = g => {
        const c = V.c, { l, r, o, u } = N.sicht(V), st = N.streu; g.fillStyle = N.verlauf(g, 0, o, 0, u, c('--rock', -.38), c('--rock', -.12), c('--rock2', -.05), c('--sky1', -.12)); g.fillRect(l, o, r - l, u - o);
        for (let i = 0; i < 46; i++) N.kreis(g, l + st(i) * (r - l), o + st(i + 70) * (u - o) * .5, .7 + st(i + 140) * 1.1, c('--sun', 0, .16 + st(i + 9) * .3));
        N.schein(g, LW / 2, LH * .56, LH * .4, c('--click', 0, .3), c('--click', 0, 0)); N.kamm(g, 0, LW, LH * .86, LH * .16, u, c('--rock', .04), 7, 74); N.vulkan(g, c, LW / 2, LH * .57, u, LW * .075, LW * .4, { dunkel: .14 });
        for (const s of [-1, 1]) { // Säulen von der Wand nach außen, je weiter draußen, desto dunkler und niedriger
          const X = d => s < 0 ? -d : LW + d; let d = 0, i = s < 0 ? 0 : 40; const weit = s < 0 ? -l : r - LW;
          while (d < weit) {
            const b = 24 + st(i) * 16, y = o + (i % 40 ? (.04 + .34 * st(i + 3)) * (u - o) : 0), t = Math.min(.42, d / 900), x = Math.min(X(d), X(d + b));
            if (i % 40 && st(i + 21) > .84) { g.fillStyle = N.verlauf(g, 0, y, 0, u, c('--lava', -.12 - t), c('--click', -.2 - t)); g.fillRect(x, y + 8, b, u - y); g.fillStyle = c('--sun', -.1 - t, .55); g.fillRect(x + b * .4, y + 8, b * .16, u - y); }
            else { g.fillStyle = c('--rock2', -.16 - t); g.fillRect(x, y, b + .5, u - y); g.fillStyle = c('--rock2', .1 - t); g.fillRect(s < 0 ? x + b - 5 : x, y, 5, u - y); g.fillStyle = c('--rock', -.18 - t); g.fillRect(s < 0 ? x : x + b - 7, y, 7.5, u - y); g.fillStyle = c('--rock2', .24 - t); g.beginPath(); g.moveTo(x, y); g.lineTo(x + b * .22, y - 7); g.lineTo(x + b * .78, y - 7); g.lineTo(x + b, y); g.fill(); for (let k = 0; k < 3; k++) { g.fillStyle = c('--rock', -.25 - t); g.fillRect(x, y + (u - y) * (.2 + .27 * k + .1 * st(i + k * 7)), b, 2.5); } }
            d += b; i++;
          }
        }
        g.fillStyle = c('--rock2', .34); g.fillRect(-3, o, 3, u - o); g.fillRect(LW, o, 3, u - o); g.fillRect(0, 0, LW, 2.5);
      };
      const zeichne = V => {
        const g = V.g, c = V.c; V.welt(); (V.schicht = V.schicht || N.schicht(V))('kessel', 1, kessel);
        if (ruck > 0) g.translate(Math.sin(zeit * 90) * ruck * 5, Math.cos(zeit * 70) * ruck * 3);
        g.fillStyle = c('--sea'); g.fillRect(-LW, LH - 12, LW * 3, 400); g.fillStyle = c('--sea', .35); for (let i = 0; i < 9; i++) { V.rund((i * LW / 8 + Math.sin(zeit + i) * 8) - 14, LH - 8 + i % 2 * 3, 30, 2.5, 1); g.fill(); }
        const FB = { 1: ['--click', '--sky2', '--mind'], 2: ['--c3'], g: ['--lava'], b: ['--c2'], m: ['--c1'] };
        for (const s of steine) {
          const f = FB[s.t][s.t === '1' ? Math.round(s.y / BH) % 3 : 0], x = s.x + 1.5 + (s.wackel > 0 ? Math.sin(zeit * 80) * 2 : 0), y = s.y + 1.5, b = BW - 3, ho = BH - 3; g.fillStyle = c(f, -.32); V.rund(x, y, b, ho, 5); g.fill(); g.fillStyle = c(f, s.t === '2' && s.hp === 1 ? -.15 : 0); V.rund(x, y, b, ho - 5, 5); g.fill();
          const mx = x + b / 2, my = y + ho / 2 - 2; if (s.t === '2') { g.strokeStyle = c(f, s.hp === 2 ? .3 : -.6); g.lineWidth = 2; g.beginPath(); if (s.hp === 2) { g.moveTo(x + 6, y + 4); g.lineTo(x + b - 6, y + 4); } else { g.moveTo(mx - 9, y + 2); g.lineTo(mx - 1, my); g.lineTo(mx - 5, my + 3); g.lineTo(mx + 7, y + ho - 6); } g.stroke(); }
          else if (s.t === 'g') { g.fillStyle = '#fff'; g.beginPath(); g.arc(mx, my, 3.6 + Math.sin(zeit * 5 + s.x), 0, 7); g.fill(); }
          else if (s.t === 'b') { g.strokeStyle = c('--c2i'); g.lineWidth = 2.5; g.beginPath(); g.moveTo(mx - 9, my); g.lineTo(mx + 9, my); g.moveTo(mx - 5, my - 4); g.lineTo(mx - 9, my); g.lineTo(mx - 5, my + 4); g.moveTo(mx + 5, my - 4); g.lineTo(mx + 9, my); g.lineTo(mx + 5, my + 4); g.stroke(); }
          else if (s.t === 'm') { g.fillStyle = c('--click'); for (const d of [-8, 0, 8]) { g.beginPath(); g.arc(mx + d, my, 3, 0, 7); g.fill(); } }
        }
        for (const q of gaben) { const f = q.t === 'b' ? '--c2' : '--c1'; g.fillStyle = c(f, -.3); V.rund(q.x - 17, q.y - 10, 34, 21, 10); g.fill(); g.fillStyle = c(f); V.rund(q.x - 17, q.y - 10, 34, 17, 9); g.fill(); g.fillStyle = q.t === 'b' ? c('--c2i') : c('--click'); if (q.t === 'b') g.fillRect(q.x - 10, q.y - 3, 20, 3.5); else for (const d of [-8, 0, 8]) { g.beginPath(); g.arc(q.x + d, q.y - 1.5, 3, 0, 7); g.fill(); } }
        const b = brettB(); g.fillStyle = c('--c1', -.35); V.rund(px - b / 2, PY(), b, 13, 7); g.fill(); g.fillStyle = zeit < breitBis ? c('--c2') : c('--c1'); V.rund(px - b / 2, PY(), b, 9, 5); g.fill(); g.fillStyle = c('--acc'); V.rund(px - 13, PY(), 26, 9, 3); g.fill();
        for (const k of baelle) { for (let i = 1; i < 5; i++) { g.globalAlpha = .32 - i * .06; g.fillStyle = c('--lava'); g.beginPath(); g.arc(k.x - k.vx * i * .009, k.y - k.vy * i * .009, 7 - i, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = c('--lava'); g.beginPath(); g.arc(k.x, k.y, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(k.x - 1.5, k.y - 1.5, 3.4, 0, 7); g.fill(); }
        if (kombo > 3 && z === 'spiel') V.text('×' + mult(), LW - 24, LH - 50, 22, c('--sun'), { rand: c('--rock', -.4), display: 1 }); F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne); V.flaeche(230000, .72, 1.35); LW = V.lw; LH = V.lh; px = LW / 2; bau();
      const mult = () => 1 + Math.floor(kombo / 5), melde = () => N.daten(feld, { zustand: z, brett: (px / LW).toFixed(3), ball: baelle.length ? (baelle.reduce((a, k) => k.vy > 0 && k.y > a.y ? k : a, { y: -1, x: baelle[0].x }).x / LW).toFixed(3) : '', steine: steine.length, leben, wand: wand + 1, punkte });
      const neuBall = () => { warte = .7; kombo = 0; baelle = [{ x: px, y: PY() - 9, vx: 0, vy: 0, v: K.v * (1 + wand * .08), klebt: true, w: zw(-.45, .45) }]; };
      const treffer = (s, tief = 0) => {
        if (s.weg) return; s.hp--; still = 0; const mx = s.x + BW / 2, my = s.y + BH / 2;
        if (s.hp > 0) { s.wackel = .2; N.ton(210, .08, 'square', .14, 150); punkte += 5; set('p', num(punkte)); return; }
        s.weg = true; weg++; kombo++; CK.hitze?.gut(); maxK = Math.max(maxK, kombo); const p = 10 * mult(); punkte += p; set('p', num(punkte)); N.ton(N.leiter(Math.min(2 + kombo, 16)), .1, 'triangle', .28); F.add(mx, my, 7, [V.c('--lava'), V.c('--click'), V.c('--rock2', .2)], { v: 170 }); if (kombo % 5 === 0) F.text(mx, my, '×' + mult(), V.c('--sun'), 20);
        if (s.t === 'g') { ruck = Math.min(1, ruck + .6); N.puff(.4, .35, 800); F.add(mx, my, 22, [V.c('--lava'), '#ffffff'], { v: 330, r: 6 }); ctx.after(() => { for (const n of steine.slice()) if (!n.weg && Math.abs(n.x - s.x) < BW * 1.5 && Math.abs(n.y - s.y) < BH * 1.5) treffer(n, tief + 1); steine = steine.filter(q => !q.weg); }, 90); }
        if (s.t === 'b' || s.t === 'm') gaben.push({ x: mx, y: my, t: s.t });
      };
      const fertig = sieg => { z = 'ende'; melde(); if (sieg) { punkte += 300 + leben * 200; CK.sound('win'); CK.fx?.erupt?.(1); } ctx.after(() => ctx.finish({ score: punkte, note: sieg ? T(`Alle drei Wände gebrochen. ${leben} übrige Kugeln geben ${num(leben * 200)} Punkte.`, `All three walls broken. ${leben} spare embers give ${num(leben * 200)} points.`) : '', facts: [[T('Steine', 'Rocks'), num(weg)], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Wände', 'Walls'), `${sieg ? 3 : wand}/3`], [T('Spielzeit', 'Time'), num(zeit) + ' s']] }), 900); };
      const teil = t => {
        const b2 = brettB() / 2;
        for (const k of baelle) {
          if (k.klebt) { k.x = px; k.y = PY() - 9; if (warte <= 0) { k.klebt = false; k.vx = Math.sin(k.w) * k.v; k.vy = -Math.cos(k.w) * k.v; CK.sound('click'); } continue; }
          k.x += k.vx * t; k.y += k.vy * t;
          if (k.x < 8) { k.x = 8; k.vx = Math.abs(k.vx); } if (k.x > LW - 8) { k.x = LW - 8; k.vx = -Math.abs(k.vx); } if (k.y < 8) { k.y = 8; k.vy = Math.abs(k.vy); }
          if (k.vy > 0 && k.y > PY() - 7 && k.y < PY() + 12 && Math.abs(k.x - px) < b2 + 7) { const w = klemm((k.x - px) / b2, -1, 1) * 1.05; k.v = Math.min(K.v * 1.6, k.v * 1.012); k.vx = Math.sin(w) * k.v; k.vy = -Math.cos(w) * k.v; k.y = PY() - 7; kombo = kombo >> 1; N.ton(330, .07, 'sine', .25, 240); }
          for (const s of steine) { if (s.weg) continue; const nx = klemm(k.x, s.x, s.x + BW), ny = klemm(k.y, s.y, s.y + BH), dx = k.x - nx, dy = k.y - ny; if (dx * dx + dy * dy > 49) continue; const ux = BW / 2 + 7 - Math.abs(k.x - s.x - BW / 2), uy = BH / 2 + 7 - Math.abs(k.y - s.y - BH / 2); if (ux < uy) k.vx = Math.abs(k.vx) * Math.sign(k.x - s.x - BW / 2 || 1); else k.vy = Math.abs(k.vy) * Math.sign(k.y - s.y - BH / 2 || 1); if (Math.abs(k.vy) < k.v * .18) { k.vy = k.v * .18 * (Math.sign(k.vy) || 1); } treffer(s); break; }
        }
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; ruck = Math.max(0, ruck - t * 3.5); warte -= t; F.step(t); for (const s of steine) s.wackel -= t;
        if (taste) px += taste * 520 * t; px = klemm(px, brettB() / 2, LW - brettB() / 2);
        if (z === 'spiel') {
          const n = Math.ceil(dt / 6); for (let i = 0; i < n; i++) teil(t / n); steine = steine.filter(s => !s.weg); still += t;
          if (still > 4.5 && steine.length && steine.length < 7 && !baelle[0]?.klebt) { still = 2.5; treffer({ ...steine[0] }); steine[0].hp = 0; steine[0].weg = true; } // Letzte Steine zerfallen, damit keine Leerlaufzeit entsteht.
          for (const q of gaben) { q.y += 130 * t; if (q.y > PY() - 10 && q.y < PY() + 14 && Math.abs(q.x - px) < brettB() / 2 + 14) { q.weg = true; CK.sound('hit'); punkte += 25; set('p', num(punkte)); if (q.t === 'b') { breitBis = zeit + 9; F.text(px, PY() - 24, T('Breites Brett', 'Wide board'), V.c('--c2'), 17); } else { F.text(px, PY() - 24, T('Drei Kugeln', 'Triple ember'), V.c('--sun'), 17); const k = baelle.find(x => !x.klebt); if (k) for (const w of [-.45, .45]) { const a = Math.atan2(k.vy, k.vx) + w; baelle.push({ ...k, vx: Math.cos(a) * k.v, vy: Math.sin(a) * k.v }); } } } }
          gaben = gaben.filter(q => !q.weg && q.y < LH + 20); baelle = baelle.filter(k => k.y < LH + 8);
          if (!steine.length) { wand++; gaben = []; if (wand > 2) { wand = 2; fertig(true); } else { punkte += 300; set('p', num(punkte)); CK.sound('win'); N.burst(feld, 24); set('w', `${wand + 1}/3`); bau(); neuBall(); F.text(LW / 2, LH * .6, T(`Wand ${wand + 1}, +300`, `Wall ${wand + 1}, +300`), V.c('--sun'), 30); } }
          else if (!baelle.length) { leben--; set('l', leben); ruck = 1; CK.sound('error'); N.puff(.3, .3, 1500); F.add(px, LH - 10, 14, [V.c('--sea', .5), V.c('--c1')], { a0: -2.6, a1: -.5, v: 260 }); if (leben) neuBall(); else fertig(false); }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); let finger = null;
      N.los(ctx, feld, { icon: I_BRECHER, text: T('Maus, Finger oder Pfeiltasten bewegen das Brett.', 'Move the board with mouse, finger or arrow keys.'), fn() {
        z = 'spiel'; neuBall(); ctx.frame(schritt);
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') px = (e.clientX - r.left - V.ox) / V.s; else if (finger !== null) { px += (e.clientX - finger) / V.s * 1.25; finger = e.clientX; } px = klemm(px, brettB() / 2, LW - brettB() / 2); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) finger = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) finger = null; });
        const ri = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }; ctx.on(document, 'keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (ri[e.key]) { e.preventDefault(); taste = ri[e.key]; } else if (e.key === ' ') e.preventDefault(); }); ctx.on(document, 'keyup', e => { if (ri[e.key] === taste) taste = 0; }); ctx.on(window, 'blur', () => { taste = 0; });
      } });
    }
  });
}
