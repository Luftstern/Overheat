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
  N.leiter = i => 131 * Math.pow(2, (PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  N.gut = i => { CK.hitze?.gut(); N.ton(N.leiter(Math.min(i, 14)), .11, 'triangle', .35); };

  /* ---------- Farben ---------- */
  // Ersatzwerte für alte Farbnamen: nur Grau und Hitze
  const ERSATZ = N.ERSATZ = { '--sky1': '#0c0d10', '--sky2': '#101116', '--sun': '#fff6d8', '--rock': '#1a1b20', '--rock2': '#2b2c31', '--sea': '#14183a', '--lava': '#ffb52e', '--type': '#8d8c8f', '--typei': '#0c0d10', '--click': '#f0592a', '--clicki': '#0c0d10', '--reflex': '#8d8c8f', '--reflexi': '#0c0d10', '--mind': '#ffb52e', '--mindi': '#0c0d10', '--ink': '#e9e6e1', '--mute': '#8d8c8f', '--line': '#26272c', '--bg': '#0c0d10' };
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

  /* Wärmefeld hinter einem Feld: add(x, y, kraft, radius) in Pixeln des Feldes. Sammelt und schreibt erst im nächsten Bild,
     damit eine Eingabe nie auf das Zeichnen wartet. o wie bei CK.waerme. */
  N.glut = (ctx, host, o) => {
    const cv = h('<canvas class="nx-glut" aria-hidden="true"></canvas>'); host.prepend(cv); const w = CK.waerme ? CK.waerme(cv, o) : null; let q = [], id = 0;
    const leer = () => { id = 0; const l = q; q = []; if (cv.isConnected) for (const a of l) w.add(a[0], a[1], a[2], a[3]); };
    ctx.clean(() => { cancelAnimationFrame(id); q = []; });
    return { cv, add(x, y, kraft = .5, radius = 40) { if (!w || q.length > 80) return; q.push([x, y, kraft, radius]); if (!id) id = requestAnimationFrame(leer); }, clear() { q = []; w && w.clear(); } };
  };

  /* Zeichenfläche, die das Feld füllt. Durchsichtig: V.leer() räumt auf, dahinter liegt das Wärmefeld (V.hitze(x, y, kraft, radius) in Weltkoordinaten). V.pw/ph = Größe in CSS-Pixeln, V.c(token, hell) = Farbe. */
  N.canvas = (ctx, host, neu = () => { }) => {
    const cv = h('<canvas class="nx-cv" aria-hidden="true"></canvas>'), g = cv.getContext('2d'), V = { cv, g, pw: 1, ph: 1, s: 1, ox: 0, oy: 0, c: N.farben(host) }; let glut = null;
    host.prepend(cv);
    V.passe = () => { V.d = Math.min(2, window.devicePixelRatio || 1); V.pw = Math.max(1, host.clientWidth); V.ph = Math.max(1, host.clientHeight); cv.width = Math.round(V.pw * V.d); cv.height = Math.round(V.ph * V.d); };
    V.leer = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); };
    V.hitze = (x, y, kraft, radius = 30) => { if (!glut) glut = N.glut(ctx, host, { zelle: 8 }); glut.add(V.ox + x * V.s, V.oy + y * V.s, kraft, radius * V.s); };
    V.los = () => g.setTransform(V.d, 0, 0, V.d, 0, 0);
    V.fest = (lw, lh) => { V.lw = lw; V.lh = lh; }; // logische Größe: gleiche Welt auf jedem Bildschirm
    V.welt = () => { V.s = Math.min(V.pw / V.lw, V.ph / V.lh); V.ox = (V.pw - V.lw * V.s) / 2; V.oy = (V.ph - V.lh * V.s) / 2; g.setTransform(V.d * V.s, 0, 0, V.d * V.s, V.d * V.ox, V.d * V.oy); };
    V.flaeche = (flaeche, min, max) => { const a = klemm(V.pw / V.ph, min, max), lw = Math.sqrt(flaeche * a); V.fest(lw, flaeche / lw); };
    V.text = (t, x, y, gr, farbe, o = {}) => { g.font = `${o.w || (o.display ? 800 : 500)} ${gr}px ${V.c.schrift(o.display ? '--display' : o.mono ? '--mono' : '--ui')}, system-ui`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.fillStyle = farbe; g.fillText(t, x, y); };
    V.rund = (x, y, b, ho, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, b, ho, Math.max(0, Math.min(r, b / 2, ho / 2))); else g.rect(x, y, b, ho); };
    V.passe();
    const ro = new ResizeObserver(() => { if (Math.abs(host.clientWidth - V.pw) + Math.abs(host.clientHeight - V.ph) > .5) { V.passe(); neu(V); } }); ro.observe(host); ctx.clean(() => ro.disconnect()); ctx.on(window, 'resize', () => neu(V)); // kommt auch, wenn die Schrift fertig geladen ist
    const mo = new MutationObserver(() => { V.c.neu(); neu(V); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-set'] }); ctx.clean(() => mo.disconnect());
    return V;
  };
  /* Aufprall und kurze Meldungen in Weltkoordinaten: wenige feine Striche, die mit ihrer Hitze verlöschen. Eigene Farben gibt es nicht. */
  N.funken = ctx => {
    let p = [], tx = [];
    return {
      add(x, y, n, col, o = {}) { if (ctx.reduced) return; n = Math.min(Math.ceil(n * .6), 90 - p.length); for (let i = 0; i < n; i++) { const a = schmuck(o.a0 ?? 0, o.a1 ?? Math.PI * 2), v = schmuck(.3, 1) * (o.v || 160) * 1.2; p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, k: 1 / (schmuck(.3, o.t || .7) * .6), g: (o.g ?? 420) * .4 }); } },
      text(x, y, t, col, gr = 18) { tx.push({ x, y, t, gr: Math.min(gr, 20), l: 1 }); if (tx.length > 4) tx.shift(); },
      step(t) { for (const q of p) { q.x += q.vx * t; q.y += q.vy * t; q.vx *= 1 - 2 * t; q.vy += q.g * t; q.l -= q.k * t; } p = p.filter(q => q.l > 0); for (const q of tx) { q.y -= 16 * t; q.l -= t * 1.6; } tx = tx.filter(q => q.l > 0); },
      draw(V) { const g = V.g; g.lineWidth = 2; g.lineCap = 'round'; for (const q of p) { g.strokeStyle = CK.heat(.45 + q.l * .5); g.globalAlpha = Math.min(1, q.l * 2); g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx * .035, q.y - q.vy * .035); g.stroke(); } for (const q of tx) { g.globalAlpha = Math.min(1, q.l * 3); V.text(q.t, q.x, q.y, q.gr, V.c('--ink'), { w: 600 }); } g.globalAlpha = 1; }
    };
  };


  /* ---------- Körper ----------
     N.kappe(g, X, Y, w, h, o)   Tastenkappe von schräg oben. X/Y Mitte des Fußes, w/h Fuß; sie ragt um h*.3 nach oben. o: heiss 0..1, druck 0..1, hell, text, d (Pixeldichte), schale: false ohne Fassung
     N.kiste(g, x, y, w, h, dx, dy, o)  Quader: Vorderseite x/y/w/h, Tiefe nach rechts oben um dx/dy. o: heiss, hell
     N.zylinder(g, X, Y, r, h, o)       stehender Zylinder, X Mitte, Y Oberkante; o: ry, heiss, hell
     N.tisch(ctx, host, male)    Zeichenfläche, die nur läuft, solange male(V, dt) true liefert; weck() stößt sie an. Eingaben warten nie darauf. */
  const glueh = (a, b, k) => k < .45 ? CK.stoff.mix(a, CK.flamme()[2], k / .45) : CK.stoff.mix(CK.flamme()[2], b, (k - .45) / .55); // über die satte Farbe statt über Grau
  const bilder = new Map(), hx = (a, b, k) => CK.stoff.mix(a, b, k);
  const kappenbild = (w, h, d, art) => {
    let f = CK.flamme(); const key = [w, h, d, art, f[3]].join(); let c = bilder.get(key); if (c) return c;
    if (bilder.size > 90) bilder.clear();
    c = document.createElement('canvas'); const auf = h * .3, m = Math.min(w, h), ein = m * .12, r = m * .13; c.width = Math.ceil(w * d) + 2; c.height = Math.ceil((h + auf) * d) + 2; const g = c.getContext('2d'); g.scale(d, d); g.translate(1 / d, 1 / d);
    if (art === 'warm') { const v = CK.flamme(), z = i => '#' + CK.stoff.mix(v[i], v[i + 1], .15).match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join(''); f = [z(0), z(0), z(1), z(2), z(2), z(3)]; }
    const heiss = art === 'heiss' || art === 'warm', hell = art === 'hell', n = Math.max(8, Math.ceil((auf + ein * 1.5) * d)), form = t => { g.beginPath(); g.roundRect(ein * t, auf * (1 - t), w - 2 * ein * t, h - ein * 1.5 * t, r * (1 + .15 * t)); };
    for (let i = 0; i <= n; i++) { // Scheibe für Scheibe vom Fuß zur Oberkante, so werden die Flanken rund
      const t = i / n, v = g.createLinearGradient(0, 0, w, 0); let a, b, e;
      if (heiss) { const u = hx(f[5], f[4], .3 + t * .7); a = u; b = u; e = hx(f[4], f[3], .25 + t * .5); } else if (hell) { a = hx('#b9b2a9', '#e9e3da', t); b = hx('#8f8880', '#c9c2b8', t); e = '#7d766f'; } else { a = hx('#1f1d21', '#3a373d', t); b = hx('#0d0c0e', '#232125', t); e = hx('#070607', '#141315', t); }
      v.addColorStop(0, a); v.addColorStop(Math.min(.3, ein * 1.6 / w), b); v.addColorStop(1 - Math.min(.3, ein * 1.1 / w), b); v.addColorStop(1, e); form(t); g.fillStyle = v; g.fill();
    }
    form(1); const o = g.createLinearGradient(ein, 0, w * .7, h); if (heiss) { o.addColorStop(0, f[4]); o.addColorStop(.35, f[3]); o.addColorStop(1, hx(f[3], f[2], .4)); } else if (hell) { o.addColorStop(0, '#fffaf3'); o.addColorStop(1, '#dcd5cb'); } else { o.addColorStop(0, '#49464d'); o.addColorStop(.4, '#2c2a2f'); o.addColorStop(1, '#1e1c20'); } g.fillStyle = o; g.fill();
    g.save(); g.clip(); const mu = g.createLinearGradient(ein, 0, w - ein, 0); mu.addColorStop(0, 'rgb(255 255 255 / .1)'); mu.addColorStop(.25, 'rgb(0 0 0 / .1)'); mu.addColorStop(.6, 'rgb(0 0 0 / .12)'); mu.addColorStop(1, 'rgb(255 255 255 / .07)'); g.fillStyle = mu; g.fillRect(0, 0, w, h); g.restore(); // Mulde
    const l = Math.max(1, m * .012); g.lineWidth = l; const k = g.createLinearGradient(0, 0, w * .5, h); k.addColorStop(0, `rgb(255 255 255 / ${hell ? .9 : heiss ? .75 : .5})`); k.addColorStop(1, `rgb(255 255 255 / ${heiss ? .3 : .07})`); g.strokeStyle = k; g.beginPath(); g.roundRect(ein + l / 2, l / 2, w - 2 * ein - l, h - ein * 1.5 - l, r * 1.1); g.stroke();
    bilder.set(key, c); return c;
  };
  N.kappe = (g, X, Y, w, h, { heiss = 0, druck = 0, hell = false, text = '', d = 2, schale = true, schrift = .5 } = {}) => {
    w = Math.round(w); h = Math.round(h); const auf = h * .3, x = X - w / 2, y = Y - h / 2 - auf, weg = druck * auf * .62, m = Math.min(w, h), k = klemm(heiss, 0, 1);
    if (schale) { const q = m * .045; g.fillStyle = '#050405'; g.beginPath(); g.roundRect(x - q, Y - h * .42, w + 2 * q, h * .92 + q * 1.6, m * .17); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .07)'; g.lineWidth = 1; g.stroke(); if (k > .08) CK.stoff.schein(g, X, Y + h * .4, w * .75, k * .8); }
    g.save(); g.beginPath(); g.roundRect(x - 1, y - 2, w + 2, h + auf + 3, m * .13); g.clip();
    const a = g.globalAlpha, b = w + 2 / d, ho = h + auf + 2 / d; g.drawImage(kappenbild(w, h, d, hell ? 'hell' : 'kalt'), x - 1 / d, y + weg, b, ho); for (const [art, v] of [['warm', k * 2], ['heiss', k * 2 - 1]]) if (v > .01) { g.globalAlpha = a * Math.min(1, v); g.drawImage(kappenbild(w, h, d, art), x - 1 / d, y + weg, b, ho); g.globalAlpha = a; } // schwarz, satte Farbe, Glut
    if (text !== '') { const t = String(text), gr = Math.min(h * schrift, w * .76 / Math.max(1, t.length * .5)); g.font = `800 ${gr}px "Big Shoulders","Arial Narrow",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = hell || k > .74 ? '#140806' : '#efe9e2'; g.fillText(t, X, y + weg + (h - m * .18) / 2 + gr * .05); }
    g.restore();
  };
  N.kiste = (g, x, y, w, h, dx, dy, { heiss = 0, hell = false } = {}) => {
    if (w <= 0) return; const f = CK.flamme(), k = klemm(heiss, 0, 1), po = (...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
    const vo = hell ? '#c9c2b8' : glueh('#201e22', f[4], k), ob = hell ? '#fbf6ef' : glueh('#3d3a40', f[3], k), se = hell ? '#8f8880' : glueh('#100f11', f[2], k * .9);
    po(x + w, y, x + w + dx, y - dy, x + w + dx, y - dy + h, x + w, y + h); g.fillStyle = se; g.fill(); po(x, y, x + dx, y - dy, x + w + dx, y - dy, x + w, y); g.fillStyle = ob; g.fill();
    if (w * h > 900) { const v = g.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, hell ? '#ddd6cc' : glueh('#2c292e', f[4], k)); v.addColorStop(1, hell ? '#b3aca3' : glueh('#151416', k > .5 ? f[5] : f[4], k * .9)); g.fillStyle = v; } else g.fillStyle = vo; g.fillRect(x, y, w, h);
    g.fillStyle = `rgb(255 255 255 / ${hell ? .9 : .2 + k * .4})`; g.fillRect(x, y, w, 1); g.fillRect(x + dx, y - dy, w, .8);
  };
  N.quader = (g, x, y, w, h) => { const f = CK.flamme(), r = h / 2, v = g.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, '#fbf6ef'); v.addColorStop(.35, '#b9b2a9'); v.addColorStop(1, '#4a454a'); g.fillStyle = v; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.fillStyle = f[3]; g.beginPath(); g.roundRect(x + r * 1.6, y + h * .3, Math.max(0, w - r * 3.2), h * .38, h * .2); g.fill(); }; // heller Stab mit glühendem Kern
  N.zylinder = (g, X, Y, r, h, { ry = r * .26, heiss = 0, hell = false } = {}) => {
    const f = CK.flamme(), k = klemm(heiss, 0, 1), v = g.createLinearGradient(X - r, 0, X + r, 0); v.addColorStop(0, hell ? '#a39c93' : hx('#17161a', f[3], k)); v.addColorStop(.22, hell ? '#fbf6ef' : hx('#57535a', f[5], k)); v.addColorStop(.5, hell ? '#d5cec4' : hx('#242226', f[4], k)); v.addColorStop(1, hell ? '#857e76' : hx('#0b0a0c', f[2], k));
    g.fillStyle = v; g.beginPath(); g.ellipse(X, Y, r, ry, 0, Math.PI, 0); g.lineTo(X + r, Y + h); g.ellipse(X, Y + h, r, ry, 0, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = hell ? '#fbf6ef' : hx('#3b383e', f[3], k); g.beginPath(); g.ellipse(X, Y, r, ry, 0, 0, 7); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .22)'; g.lineWidth = 1; g.stroke();
  };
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
  N.uhr = ms => { const s = Math.max(0, ms) / 1000; return s < 60 ? num(s, 1) + ' s' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} min`; };

  CK.css(`
  .nx-feld{flex:1;position:relative;min-height:340px;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .nx-spiel{touch-action:none}
  .nx-cv,.nx-glut{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
  :is(.g-turm,.g-geysir,.g-golem,.g-brecher) .nx-cv{-webkit-mask:linear-gradient(transparent,#000 16px calc(100% - 16px),transparent);mask:linear-gradient(transparent,#000 16px calc(100% - 16px),transparent)}
  .nx-hud{align-items:end}
  .nx-hud .nx-r{margin-left:auto}
  .nx-los{position:absolute;inset:0;z-index:8;display:grid;place-items:center;text-align:center;padding:16px;cursor:pointer;background:radial-gradient(ellipse at center,color-mix(in srgb,var(--bg),transparent 10%),color-mix(in srgb,var(--bg),transparent 55%))}
  .nx-los>div{display:grid;justify-items:center;gap:18px;max-width:min(100%,400px);color:var(--ink)}
  .nx-los.zu{background:var(--bg)}
  .nx-los p{font-size:17px;line-height:1.45;font-weight:500;text-wrap:balance}
  .nx-los .btn{min-width:140px}
  .nx-zeit{height:3px;background:var(--line);overflow:hidden;margin:0 0 12px}
  .nx-zeit i{display:block;height:100%;background:var(--acc);transform-origin:left}
  @media(max-width:480px){.nx-hud{gap:8px 20px}}`);

  /* ================= Stapel ================= */
  const I_TURM = '<path d="M8 42h32v-8H8zM11 32h26v-8H11zM15 22h22v-8H15zM4 6h20"/>';
  CK.game({
    id: 'turm', key: '', name: T('Stapel', 'Stack'), group: 'click', desc: T('Platten genau stapeln', 'Stack slabs precisely'), scoreLabel: T('Gestapelte Platten', 'Slabs stacked'),
    how: T('Lass die Platte im richtigen Moment fallen. Was übersteht, wird abgeschnitten. Ab drei genauen Treffern in Folge wird sie wieder breiter. Je genauer, desto heißer.', 'Drop the slab at the right moment. Whatever hangs over is cut off. From three perfect drops in a row it gets wider again. The more precise, the hotter.'),
    icon: I_TURM, isNew: true, quick: true, tags: ['timing', 'action'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(24, 18, 13), format: v => num(v) + ' ' + (v === 1 ? T('Platte', 'slab') : T('Platten', 'slabs')),
    mount(ctx) {
      const K = { leicht: { v: 150, k: 4, max: 300, tol: 7, b: 170 }, mittel: { v: 190, k: 6, max: 400, tol: 5.5, b: 150 }, schwer: { v: 245, k: 8, max: 500, tol: 4.5, b: 125 } }[ctx.opts.stufe];
      const HO = 27, A = 165;
      ctx.el.innerHTML = N.hud([['n', 0, T('Platten', 'Slabs')], ['k', 0, T('genau in Folge', 'perfect in a row')], ['r', ctx.best() ? num(ctx.best()) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Stapel: Leertaste oder Tippen lässt die Platte fallen', 'Stack: space or tap drops the slab')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx);
      const tuerme = [{ x: 0, b: K.b, w: 0 }], teile = []; let lauf = false, ende = false, seite = -1, x = -A, dir = 1, cam = 0, folge = 0, best = 0, genau = 0;
      const oben = () => tuerme[tuerme.length - 1], breite = () => oben().b, tempo = () => Math.min(K.max, K.v + (tuerme.length - 1) * K.k);
      const mass = V => Math.min(V.ph / 345, V.pw / 420), TX = 38, TY = 21;
      const zeichne = V => {
        const g = V.g, c = V.c, s = mass(V), n = tuerme.length - 1, halb = V.pw / s / 2; V.leer();
        g.setTransform(V.d * s, 0, 0, V.d * s, V.d * V.pw / 2, V.d * (V.ph - 62 * s + cam * s)); // Welt: x von der Mitte, y nach oben
        // Höhenlinien alle fünf Platten, die Rekordhöhe heller
        const rek = ctx.best(), linie = (i, f, d = 1) => { g.fillStyle = f; g.fillRect(-halb, -i * HO - TY - .5, halb * 2, d); }, schein = CK.stoff.schein, warm = Math.max(...tuerme.slice(-3).map(p => p.w));
        for (let i = Math.max(5, Math.floor(cam / HO / 5) * 5); i < cam / HO + 18; i += 5) { linie(i, 'rgb(255 255 255 / .06)'); V.text(num(i), halb - 8, -i * HO - TY - 14, 20, c('--mute'), { al: 'right', display: 1 }); }
        if (rek) { linie(rek, c('--mute')); V.text(T('Rekord', 'Best'), -halb + 8, -rek * HO - TY - 12, 14, c('--ink'), { al: 'left' }); }
        g.save(); g.translate(TX / 2, 6); g.scale(1, .22); schein(g, 0, 0, 330, .3 + warm * .3); g.restore(); // Lichtfleck auf dem Boden
        schein(g, 0, -(n + 1) * HO, 230, .06 + warm * .4);
        // Eine Platte ist ein Quader von schräg oben: kalt schwarz, warm in der Farbe ihrer Temperatur. Der Turm steht um die halbe Tiefe versetzt, damit er mittig wirkt.
        const platte = (px, py, b, w, hell) => N.kiste(g, px - b / 2 - TX / 2, -py - HO + 1, b, HO - 1.5, TX, TY, { heiss: w, hell });
        for (let i = Math.max(0, n - 18); i <= n; i++) { const p = tuerme[i], w = i ? p.w : 0; if (w > .35) schein(g, p.x, -(i + .5) * HO, p.b * .95, w * .3); platte(p.x, i * HO, p.b, w); }
        for (const t of teile) { g.save(); g.translate(t.x, -t.y - HO / 2); g.rotate(t.r); g.translate(-t.x, t.y + HO / 2); schein(g, t.x, -t.y - HO / 2, 60, t.w); platte(t.x, t.y, t.b, t.w); g.restore(); }
        if (!ende) platte(x, (n + 1) * HO + 24, breite(), 0, true);
        F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne), glut = (wx, i, k, rad) => { for (const s of [-1, 1]) F.add(wx + s * rad, -i * HO, Math.round(4 + k * 22), '', { v: 170 + k * 200, t: .7, a0: s < 0 ? Math.PI * .95 : -Math.PI * .35, a1: s < 0 ? Math.PI * 1.35 : Math.PI * .05 }); }, melde = () => N.daten(feld, { zustand: ende ? 'ende' : lauf ? 'spiel' : 'start', x: Math.round(x), ziel: Math.round(oben().x), breite: Math.round(breite()), toleranz: K.tol, platten: tuerme.length - 1 });
      const fallen = () => {
        if (!lauf || ende) return; const o = oben(), d = x - o.x, n = tuerme.length;
        if (Math.abs(d) >= o.b) { ende = true; teile.push({ x, y: n * HO, b: o.b, vy: 0, w: 0, r: 0, dw: dir * 1.6 }); CK.sound('error'); N.puff(.5, .4, 700); melde(); return ctx.after(() => ctx.finish({ score: n - 1, facts: [[T('Höhe', 'Height'), num((n - 1) * 3) + ' m'], [T('Genaue Treffer', 'Perfect drops'), num(genau)], [T('Beste Serie', 'Best streak'), num(best)], [T('Breite am Ende', 'Final width'), num(o.b / K.b * 100) + ' %']] }), 950); }
        if (Math.abs(d) <= K.tol) {
          folge++; genau++; best = Math.max(best, folge); const b = folge >= 3 ? Math.min(K.b, o.b + 9) : o.b; tuerme.push({ x: o.x, b, w: Math.min(1, .8 + folge * .05) }); glut(o.x, n + .5, .28 + Math.min(.3, folge * .05), b * .5); N.gut(folge + 2);
          F.text(o.x, -(n + 2) * HO - 44, folge > 2 ? T(`Genau ×${folge}`, `Perfect ×${folge}`) : T('Genau', 'Perfect'), '', 16);
        } else {
          folge = 0; const b = o.b - Math.abs(d), nx = o.x + d / 2, weg = Math.abs(d), sx = d > 0 ? nx + b / 2 + weg / 2 : nx - b / 2 - weg / 2;
          const w = .75 * Math.max(0, 1 - weg / o.b * 1.6) ** 2; tuerme.push({ x: nx, b, w }); teile.push({ x: sx, y: n * HO, b: weg, vy: 0, w: .85, r: 0, dw: Math.sign(d) * 2.4 }); glut(d > 0 ? nx + b / 2 : nx - b / 2, n + .5, .3, 16); if (teile.length > 6) teile.shift(); CK.sound('click'); N.ton(120, .12, 'square', .12, 70);
        }
        set('n', num(n)); set('k', num(folge)); seite = -seite; x = seite * A; dir = -seite; melde();
      };
      const schritt = dt => {
        const t = dt / 1000, kalt = Math.exp(-.28 * t); for (const p of tuerme) p.w *= kalt;
        if (!ende) { x += dir * tempo() * t; if (x > A) { x = 2 * A - x; dir = -1; } if (x < -A) { x = -2 * A - x; dir = 1; } }
        const ziel = Math.max(0, (tuerme.length - 5) * HO); cam += (ziel - cam) * (1 - Math.exp(-7 * t));
        for (const q of teile) { q.vy -= 900 * t; q.y += q.vy * t; q.r += q.dw * t; q.w *= 1 - .9 * t; }
        F.step(t); melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_TURM, text: T('Tippen, klicken oder Leertaste lässt die Platte fallen.', 'Tap, click or press space to drop the slab.'), fn() {
        lauf = true; ctx.frame(schritt);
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
      const plan = Array.from({ length: ANZ }, (_, i) => { const f = i / (ANZ - 1); return { T: (K.t0 + (K.t1 - K.t0) * f) * zw(.88, 1.12), hw: K.z0 + (K.z1 - K.z0) * f, c: zw(48, 87) }; });
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Kammer', 'Chamber')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('perfekt', 'perfect')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Gedrückt halten und in der Zone loslassen', 'Hold down and release inside the zone')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), erg = [], pegel = [];
      let i = 0, z = 'start', p = 0, halt = 0, punkte = 0, perfekt = 0, serie = 0, cam = 0, tonT = 0;
      const melde = () => N.daten(feld, { zustand: z, druck: p.toFixed(1), mitte: plan[Math.min(i, ANZ - 1)].c.toFixed(1), zone: plan[Math.min(i, ANZ - 1)].hw.toFixed(1), nr: i + 1 });
      // Zehn Glaszylinder nebeneinander, der aktuelle ist breit. Der Pegel zeigt den Druck, zwei helle Ringe die Zone.
      const kammer = (V, k) => { const eng = V.pw < 560, br = eng ? 5.5 : 2.6, w = j => 1 + br * Math.max(0, 1 - Math.abs(j - cam)), ges = Math.min(V.pw - 24, 880), lk = eng ? 5 : 16, e = (ges - lk * (ANZ - 1)) / (ANZ + br); let x = (V.pw - ges) / 2; for (let j = 0; j < k; j++) x += w(j) * e + lk; const gr = klemm((w(k) - 1) / br, 0, 1), voll = V.ph - 128, h = voll * (.5 + .5 * gr); return { x, b: w(k) * e, o: 62 + voll - h, h, gr }; };
      const zeichne = V => {
        const g = V.g, c = V.c, f = CK.flamme(), schein = CK.stoff.schein; V.leer(); V.los();
        for (let k = 0; k < ANZ; k++) {
          const { x, b, o, h, gr } = kammer(V, k), P = plan[k], y = v => o + h * (1 - v / 100), jetzt = k === i, war = k < erg.length, stand = war ? pegel[k] : jetzt ? p : 0, q = Math.min(100, stand), X = x + b / 2, r = b / 2, ry = Math.min(22, r * .24), ri = r * .86, st = war ? .15 + .85 * Math.max(0, erg[k]) / 100 : 1, tot = war && erg[k] < 0;
          if (q > 0 && !tot) schein(g, X, y(q / 2), b * .7 + h * .5, (jetzt ? .25 + q / 220 : st * .3));
          N.zylinder(g, X, o + h, r * 1.08, 16, { ry: ry * 1.1 }); // Sockel
          const wand = g.createLinearGradient(X - ri, 0, X + ri, 0); wand.addColorStop(0, 'rgb(255 255 255 / .16)'); wand.addColorStop(.12, 'rgb(255 255 255 / .03)'); wand.addColorStop(.85, 'rgb(0 0 0 / .3)'); wand.addColorStop(1, 'rgb(255 255 255 / .1)');
          const rohr = (a, z) => { g.beginPath(); g.ellipse(X, a, ri, ry * .86, 0, Math.PI, 0); g.lineTo(X + ri, z); g.ellipse(X, z, ri, ry * .86, 0, 0, Math.PI); g.closePath(); }; rohr(o, o + h); g.fillStyle = '#0a090b'; g.fill();
          const za = y(Math.min(100, P.c + P.hw)), zb = y(P.c - P.hw), zm = y(P.c), ring = (yy, vorn, a) => { g.strokeStyle = c('--weiss', 0, a); g.lineWidth = jetzt ? 4 : 1.5; g.beginPath(); g.ellipse(X, yy, r * 1.06, ry * 1.05, 0, vorn ? 0 : Math.PI, vorn ? Math.PI : Math.PI * 2); g.stroke(); };
          if (jetzt) { ring(za, 0, .4); ring(zb, 0, .4); }
          if (q > 0) { // unten hell, oben dunkler wie im Bild; vergangene Kammern leuchten so stark, wie sie Punkte brachten
            const v = g.createLinearGradient(0, o + h, 0, o); v.addColorStop(0, f[5]); v.addColorStop(.35, f[4]); v.addColorStop(1, f[3]); g.globalAlpha = tot ? .12 : jetzt ? 1 : .15 + .7 * st; rohr(y(q), o + h); g.fillStyle = v; g.fill(); g.fillStyle = CK.stoff.mix(f[3], f[4], .4); g.beginPath(); g.ellipse(X, y(q), ri, ry * .86, 0, 0, 7); g.fill(); g.strokeStyle = f[5]; g.lineWidth = jetzt ? 2 : 1; g.stroke(); g.globalAlpha = 1;
          }
          if (K.nebel < 100 && jetzt && z !== 'zeigen') { const ny = y(K.nebel); g.save(); rohr(o, ny); g.clip(); g.fillStyle = '#222025'; g.fillRect(x, o - 30, b, ny - o + 60); g.strokeStyle = '#0c0b0d'; g.lineWidth = 3; g.beginPath(); for (let d = -h; d < b; d += 14) { g.moveTo(x + d, ny + 20); g.lineTo(x + d + (ny - o), o - 10); } g.stroke(); g.restore(); }
          rohr(o, o + h); g.fillStyle = wand; g.fill();
          if (jetzt) { ring(za, 1, 1); ring(zb, 1, 1); g.fillStyle = c('--weiss', 0, .1); g.beginPath(); g.ellipse(X, za, r * 1.06, ry * 1.05, 0, Math.PI, 0, true); g.lineTo(X + r * 1.06, zb); g.ellipse(X, zb, r * 1.06, ry * 1.05, 0, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = c('--weiss'); for (const s of [-1, 1]) { const mx = X + s * r * 1.12; g.beginPath(); g.moveTo(mx, zm + ry * .3); g.lineTo(mx + s * 12, zm - 7 + ry * .3); g.lineTo(mx + s * 12, zm + 7 + ry * .3); g.fill(); } }
          if (!tot) { N.zylinder(g, X, o - 13, r * 1.06, 12, { ry: ry * 1.08, heiss: jetzt && z === 'halten' ? Math.max(0, p - 60) / 70 : 0 }); if (gr > .5) N.zylinder(g, X, o - 24, r * .36, 10, { ry: ry * .4 }); }
          const ty = o + h + 16 + ry + 15; if (war) V.text(erg[k] < 0 ? '×' : num(erg[k]), X, ty, V.pw < 560 ? 16 : 22, erg[k] > 0 ? CK.heatText(erg[k] / 100) : c('--mute'), { display: 1 }); else if (jetzt) V.text(num(k + 1), X, ty, 22, c('--ink'), { display: 1 });
        }
        F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne);
      const ab = (pkt, platz) => {
        z = 'zeigen'; erg.push(pkt); pegel.push(p); const stark = platz ? .5 : Math.max(.12, pkt / 100); const perf = pkt >= 100; let text;
        if (perf) { perfekt++; serie++; punkte += pkt + (serie - 1) * 10; N.gut(5 + serie); text = serie > 1 ? T(`Perfekt +${100 + (serie - 1) * 10}`, `Perfect +${100 + (serie - 1) * 10}`) : T('Perfekt +100', 'Perfect +100'); }
        else { serie = 0; punkte += pkt; text = platz ? T('Geplatzt', 'Burst') : pkt ? '+' + pkt : p < plan[i].c ? T('Zu früh', 'Too early') : T('Zu spät', 'Too late'); if (pkt) CK.sound('hit'); else CK.sound('error'); }
        N.puff(.7, .15 + stark * .3, platz ? 700 : 2600);
        const { x, b, o, h } = kammer(V, i), hy = o + h * (1 - Math.min(100, p) / 100); F.text(klemm(x + b / 2, 70, V.pw - 70), 20, text, '', 20);
        if (platz) for (let n = 0; n < 4; n++) F.add(x + b / 2, o + h * n / 4, 22, '', { v: 420, t: .8 }); else if (pkt) F.add(x + b / 2, o - 22, perf ? 50 : 22, '', { v: 420, t: .7, a0: -Math.PI * .7, a1: -Math.PI * .3 });
        set('p', num(punkte)); set('k', num(perfekt)); melde();
        ctx.after(() => {
          if (i === ANZ - 1) return ctx.finish({ score: Math.round(punkte), facts: [[T('Perfekt', 'Perfect'), num(perfekt)], [T('Getroffen', 'In the zone'), `${erg.filter(x => x > 0).length}/${ANZ}`], [T('Geplatzt', 'Burst'), num(erg.filter(x => x < 0).length)], [T('Schnitt je Kammer', 'Average per chamber'), num(punkte / ANZ)]] });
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
        const t = dt / 1000; cam += (i - cam) * (1 - Math.exp(-14 * t)); if (Math.abs(i - cam) < .002) cam = i;
        if (z === 'halten') { p = wert(); tonT -= t; if (tonT <= 0 && p < 100) { tonT = .07; N.ton(150 + p * 6, .06, 'sine', .14); } if (p >= 100) platzt(); melde(); }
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

  /* ================= Zerlegen ================= */
  const I_GOLEM = '<path d="M14 14h9v9h-9zM25 14h9v9h-9zM14 25h9v9h-9zM29 29h9v9h-9zM5 8v32M43 8v32"/>';
  const RUNEN = T(['KERN', 'GLUT', 'DRUCK', 'DRAHT', 'FUNKE', 'STAHL', 'HEBEL', 'HITZE', 'FEDER', 'BOLZEN', 'KOLBEN', 'VENTIL', 'MAGNET', 'KUPFER'], ['CORE', 'HEAT', 'STEEL', 'EMBER', 'SPARK', 'VALVE', 'BLAZE', 'FLAME', 'LEVER', 'COPPER', 'PISTON', 'MAGNET', 'MOLTEN', 'SOCKET']);
  CK.css(`
  .g-golem .nx-feld{min-height:430px;display:flex;flex-direction:column;touch-action:manipulation}
  .g-golem .lp{position:relative;z-index:2;display:flex;align-items:center;gap:24px;padding:14px 0 0;color:var(--ink)}
  .g-golem .lp .leben{flex:1;height:12px;border-radius:4px;background:#0d0c0e;box-shadow:0 0 0 3px #0a090a,0 0 0 4px #ffffff14;overflow:hidden}
  .g-golem .lp .leben i{display:block;height:100%;background:linear-gradient(var(--h4),var(--h3));transform-origin:left;transition:transform .15s ease-out}
  .g-golem .herz{display:flex;gap:6px}.g-golem .herz svg{width:18px;height:20px;fill:#f0e9e0;stroke:none;filter:none;border-radius:4px;background:linear-gradient(#fbf6ef,#ddd6cd);box-shadow:0 3px 0 #9d968e}.g-golem .herz svg path{fill:none}.g-golem .herz .weg{background:#19171a;box-shadow:0 1px 0 #2f2c30;transform:translateY(2px)}
  .g-golem .buehne{position:relative;flex:1;min-height:240px}
  .g-golem .punkte{position:absolute;left:50%;top:50%;width:min(76%,440px);aspect-ratio:400/300;max-height:100%;transform:translate(-50%,-50%)}
  .g-golem .punkt{position:absolute;width:66px;height:66px;margin:-33px;border:0;border-radius:50%;padding:0;background:radial-gradient(circle,#fff 0 12%,var(--h5) 24%,var(--h4) 40%,var(--h3) 58%,transparent 70%);cursor:pointer}
  .g-golem .punkt i{position:absolute;inset:0;border-radius:50%;border:3px solid var(--weiss);animation:golemring linear forwards}
  @keyframes golemring{from{transform:scale(1.5)}to{transform:scale(.55)}}
  .g-golem .unten{position:relative;z-index:2;min-height:136px;display:grid;align-content:center;justify-items:center;gap:8px;padding:12px 10px 18px;color:var(--ink);text-align:center}
  .g-golem .ansage{font:800 clamp(24px,2.600vw,34px)/1.1 var(--display)}.g-golem .ansage[data-rest]{color:var(--acc)}
  .g-golem .wort{display:flex;gap:4px;font:400 28px/1.2 var(--mono);font-stretch:87%}.g-golem .wort span{color:var(--mute);padding:0 2px}.g-golem .wort .ok{color:var(--acc);padding:0 2px;margin:0;min-height:0}
  .g-golem .runen{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  .g-golem .runen button{width:52px;height:50px;margin-bottom:8px}
  .g-golem .runen button.weg{opacity:.3}
  .g-golem .schild{min-width:240px;min-height:58px;margin-bottom:8px;font:800 24px var(--display)}
  .g-golem .frist{position:absolute;left:0;right:0;top:-2px;height:6px;border-radius:3px;overflow:hidden;background:#0d0c0e}.g-golem .frist i{display:block;height:100%;background:var(--acc);transform-origin:left}
  @media(max-height:480px){.g-golem .nx-feld{min-height:min(300px,calc(100dvh - 80px))}.g-golem .buehne{min-height:110px}.g-golem .unten{min-height:104px;gap:4px;padding:6px}}`);
  // Ein Block aus 5 × 4 Würfeln vor einem heißen Kern. Abgebaut wird von der Mitte nach außen, so liegt der Kern immer weiter frei.
  const TEILE = [7, 12, 6, 13, 11, 8, 2, 17, 5, 14, 16, 3, 10, 9, 1, 18, 15, 4, 0, 19], ZE = 66, OX = 35, OY = 26, GX = 34, GY = 22; // Reihenfolge, Würfelgröße, Lage in 400 × 300, Tiefe
  CK.game({
    id: 'golem', key: '', name: T('Zerlegen', 'Dismantle'), group: 'click', desc: T('Drei Angriffe, ein Gegner', 'Three attacks, one opponent'), scoreLabel: T('Punkte', 'Points'),
    how: T('Triff die heißen Stellen, tippe das Kennwort und schirm dich erst ab, wenn die Backen aufleuchten. So zerlegst du den Block Stück für Stück.', 'Hit the hot spots, type the code word and shield yourself only when the jaws light up. That takes the block apart piece by piece.'),
    icon: I_GOLEM, isNew: true, tags: ['boss', 'action', 'mix'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1500, 1400, 1250), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { h: 5, frist: 1900, wort: 9000, schlag: 900, sp: 8, dm: 21 }, mittel: { h: 4, frist: 1450, wort: 6500, schlag: 680, sp: 9, dm: 18 }, schwer: { h: 3, frist: 1100, wort: 4800, schlag: 520, sp: 10, dm: 16 } }[ctx.opts.stufe], MAX = 1000;
      const HERZ = '<svg viewBox="0 0 14 14"><path d="M2 2h10v10H2z"/></svg>';
      ctx.el.innerHTML = `<div class="nx-feld"><div class="lp"><div class="leben" role="img" aria-label="${T('Rest des Blocks', 'Block left')}"><i></i></div><div class="herz" aria-label="${T('Deine Leben', 'Your lives')}">${HERZ.repeat(K.h)}</div></div><div class="buehne"><div class="punkte"></div></div><div class="unten"><div class="frist" hidden><i></i></div><div class="inhalt"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), buehne = $('.buehne', feld), punkte = $('.punkte', feld), inhalt = $('.inhalt', feld), balken = $('.leben i', feld), frist = $('.frist', feld), F = N.funken(ctx);
      inhalt.style.cssText = 'display:grid;justify-items:center;gap:8px'; inhalt.innerHTML = `<p class="ansage">${T('Gleich geht es los.', 'Starting now.')}</p>`;
      let lp = MAX, herz = K.h, phase = 'start', runde = 0, t0 = 0, ende = false, treffer = 0, daneben = 0, pariert = 0, worte = 0, frame = null, vorrat = [];
      const melde = o => N.daten(feld, { zustand: ende ? 'ende' : phase, lp, herzen: herz, ...o }), tempo = () => Math.pow(.88, Math.floor(runde / 3));
      const uhrAn = (ms, fn) => { if (frame) frame(); frist.hidden = false; const i = $('i', frist), a = performance.now(); frame = ctx.frame(() => { const r = 1 - (performance.now() - a) / ms; i.style.transform = `scaleX(${Math.max(0, r)})`; if (r <= 0) { frist.hidden = true; fn(); return false; } }); };
      const uhrAus = () => { if (frame) frame(); frame = null; frist.hidden = true; };
      const wuerfel = TEILE.map((n, i) => ({ s: n % 5, z: n / 5 | 0, i, w: 0, ab: false, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, a: 1 })); let backe = 0, zuck = 0;
      const male = (V, dt) => {
        const g = V.g, t = dt / 1000, schein = CK.stoff.schein; V.leer(); const mb = Math.min(V.pw * .76, 440, V.ph * 4 / 3) / 400; V.s = mb; V.ox = V.pw / 2 - 200 * mb; V.oy = V.ph / 2 - 150 * mb; g.setTransform(V.d * mb, 0, 0, V.d * mb, V.d * V.ox, V.d * V.oy);
        const kl = buehne.classList, zu = kl.contains('haut') ? 1 : kl.contains('holt') ? -1 : 0; backe += (zu - backe) * Math.min(1, dt / (zu > 0 ? 45 : 110)); zuck = Math.max(0, zuck - dt / 160);
        const offen = 1 - lp / MAX, kern = Math.min(1, .55 + offen * .45), rut = zuck * 3 * Math.sin(zuck * 20);
        g.save(); g.translate(200, 296); g.scale(1, .2); schein(g, 0, 0, 330, .3 + offen * .4); g.restore();
        for (const s of [-1, 1]) { // Backen
          const an = kl.contains('blitz'), b = 34, rein = backe * (backe > 0 ? 34 : 10), x = s < 0 ? -48 + rein : 414 - rein; if (an) schein(g, x + b / 2, 150, 190, .5); N.kiste(g, x, 48, b, 236, 16, 11, { hell: an }); for (let i = 0; i < 4; i++) N.kiste(g, s < 0 ? x + b : x - 12, 68 + i * 54, 12, 30, s < 0 ? 16 : 0, s < 0 ? 11 : 0, { hell: an });
        }
        g.translate(rut, 0);
        // Rückwand und Kern: erst sichtbar, wenn vorne Würfel fehlen
        if (!(ende && !lp)) { g.fillStyle = '#0a090b'; g.fillRect(OX + 4, OY + 2, ZE * 5 - 8, ZE * 4 - 4); schein(g, 200, 158, 210, .5 + offen * .5); N.kiste(g, 146, 112, 96, 96, 18, 12, { heiss: kern }); }
        for (const w of wuerfel.filter(w => !w.ab).sort((a, b) => b.z - a.z || a.s - b.s)) { const h = Math.max(w.w, offen * .3 * (1 - w.i / 26)); if (w.w > .3) schein(g, OX + (w.s + .5) * ZE, OY + (w.z + .5) * ZE, 80, w.w * .5); N.kiste(g, OX + w.s * ZE + 1, OY + w.z * ZE + 1, ZE - 2, ZE - 2, w.s === 4 || !w.z ? GX * .8 : 9, w.s === 4 || !w.z ? GY * .8 : 6, { heiss: h }); w.w = Math.max(0, w.w - dt / 520); }
        for (const w of wuerfel) if (w.ab && w.a > 0) { w.vy += 900 * t; w.x += w.vx * t; w.y += w.vy * t; w.r += w.vr * t; w.a = Math.max(0, w.a - t * 1.3); const q = ZE * .72; g.save(); g.globalAlpha = Math.min(1, w.a * 2); g.translate(w.x, w.y); g.rotate(w.r); schein(g, 0, 0, 70, w.a * .6); N.kiste(g, -q / 2, -q / 2, q, q, 16, 11, { heiss: w.a }); g.restore(); }
        F.step(t); F.draw(V); return true;
      };
      const Z = N.tisch(ctx, buehne, male); Z.weck();
      // Trifft ein Element: Funken an der Stelle, die nächsten Würfel glühen auf und kühlen aus. Die Lage kommt erst nach der Eingabe an die Reihe.
      const erhitze = (el, k) => { const r = el.getBoundingClientRect(), a = buehne.getBoundingClientRect(), V = Z.V, x = (r.left + r.width / 2 - a.left - V.ox) / V.s, y = Math.min(270, (r.top + r.height / 2 - a.top - V.oy) / V.s); F.add(x, y, Math.round(8 + k * 22), '', { v: 260 + k * 160, t: .6 }); zuck = 1; for (const w of wuerfel) { const d = Math.hypot(OX + (w.s + .5) * ZE - x, OY + (w.z + .5) * ZE - y); w.w = Math.max(w.w, 1.1 - d / 95); } };
      const abbau = () => wuerfel.forEach((w, n) => { if (w.ab || n >= Math.floor((1 - lp / MAX) * wuerfel.length + 1e-6)) return; w.ab = true; w.x = OX + (w.s + .5) * ZE; w.y = OY + (w.z + .5) * ZE; w.vx = (w.s - 2) * 90 + schmuck(-70, 70); w.vy = schmuck(-420, -240); w.vr = schmuck(-5, 5); if (ctx.reduced) w.a = 0; F.add(w.x, w.y, 12, '', { v: 260, t: .7 }); });
      const schluss = sieg => {
        ende = true; uhrAus(); punkte.replaceChildren(); phase = 'ende'; const s = (performance.now() - t0) / 1000, bonus = sieg ? herz * 100 + Math.max(0, Math.round((75 - s) * 6)) : 0; melde();
        inhalt.innerHTML = `<p class="ansage">${sieg ? T('Zerlegt.', 'Taken apart.') : T('Kein Leben mehr übrig.', 'No lives left.')}</p>`;
        if (sieg) { for (let n = 0; n < 5; n++) F.add(200, 160, 30, '', { v: 300 + n * 90, t: 1.2 }); CK.sound('win'); N.puff(1, .5, 500); } else CK.sound('error');
        ctx.after(() => ctx.finish({ score: MAX - lp + bonus, note: sieg ? T('Der Block ist vollständig zerlegt.', 'The block is fully dismantled.') : T(`${num(lp / 10)} % des Blocks blieben übrig.`, `${num(lp / 10)} % of the block was left.`), facts: [[T('Heiße Stellen', 'Hot spots'), num(treffer)], [T('Kennwörter', 'Code words'), num(worte)], [T('Schläge abgeschirmt', 'Strikes shielded'), num(pariert)], [T('Zeit', 'Time'), num(s, 1) + ' s'], [T('Leben übrig', 'Lives left'), num(herz)]] }), 1300);
      };
      const schaden = (n, el) => { lp = Math.max(0, lp - n); balken.style.transform = `scaleX(${lp / MAX})`; if (el) erhitze(el, .3 + Math.min(.6, n / 120)); abbau(); melde(); if (!lp) { schluss(true); return true; } return false; };
      const autsch = () => { herz--; daneben++; feld.querySelectorAll('.herz svg')[herz]?.classList.add('weg'); CK.sound('error'); N.puff(.35, .45, 500); N.anim(ctx, buehne, [{ opacity: .25 }, { opacity: 1 }], 200); melde(); if (herz <= 0) { schluss(false); return true; } return false; };
      const weiter = ms => { uhrAus(); phase = 'pause'; buehne.classList.remove('holt', 'haut', 'blitz'); melde(); ctx.after(() => { if (!ende) [klick, runen, schild][runde++ % 3](); }, ms); };

      const ORTE = [[50, 22], [26, 46], [74, 46], [50, 57], [13, 74], [87, 74], [38, 88], [62, 88], [37, 60], [63, 60]];
      const klick = () => {
        phase = 'klick'; let n = 0, weg = 0, letzt = -1; inhalt.innerHTML = `<p class="ansage">${T('Triff die heißen Stellen', 'Hit the hot spots')}</p><p class="ansage" data-rest></p>`; melde();
        const neu = () => {
          if (ende || phase !== 'klick') return; if (n >= K.sp) return weiter(500);
          n++; $('[data-rest]', inhalt).textContent = `${n}/${K.sp}`; let i; do i = CK.rnd(0, ORTE.length - 1); while (i === letzt); letzt = i;
          const ms = K.frist * tempo(), b = h(`<button class="punkt" type="button" aria-label="${T('Heiße Stelle', 'Hot spot')}" style="left:${ORTE[i][0]}%;top:${ORTE[i][1]}%"><i style="animation-duration:${ms}ms"></i></button>`); let ab = false; punkte.append(b); if (N.isTouch() === false && document.activeElement?.closest?.('.punkte')) b.focus();
          const tr = () => { if (ab || ende) return; ab = true; treffer++; CK.sound('hit'); N.gut(n); const tot = schaden(K.dm, b); b.remove(); if (!tot) ctx.after(neu, 130); };
          ctx.on(b, 'pointerdown', e => { if (!e.button) tr(); }); ctx.on(b, 'click', e => { if (e.detail === 0) tr(); });
          ctx.after(() => { if (ab || ende) return; ab = true; b.remove(); weg++; CK.sound('click'); if (weg === 3 && autsch()) return; neu(); }, ms);
        }; neu();
      };
      const runen = () => {
        phase = 'runen'; let k = 0, fehler = 0; if (!vorrat.length) vorrat = CK.shuffle(RUNEN.filter(w => runde > 2 ? w.length > 4 : w.length < 6)); const wort = vorrat.pop();
        inhalt.innerHTML = `<div class="wort" aria-label="${wort}">${[...wort].map(c => `<span>${c}</span>`).join('')}</div><div class="runen">${CK.shuffle([...wort]).map(c => `<button type="button" class="taste" data-c="${c}">${c}</button>`).join('')}</div>`; melde({ wort });
        const z = [...inhalt.querySelectorAll('.wort span')], box = $('.runen', inhalt);
        const c = (t, b) => {
          if (phase !== 'runen' || ende) return; if (t !== wort[k]) { fehler++; CK.sound('error'); N.anim(ctx, box, [{ opacity: .35 }, { opacity: 1 }], 160); return; }
          z[k].classList.add('ok'); (b || box.querySelector(`[data-c="${t}"]:not(.weg)`))?.classList.add('weg'); k++; N.gut(k + 2); if (k < wort.length) return;
          worte++; if (!schaden(K.dm * 6 + (fehler ? 0 : 20), $('.wort', inhalt))) weiter(600);
        };
        N.druck(ctx, box, b => { if (!b.classList.contains('weg')) c(b.dataset.c, b); }); tippe = c;
        uhrAn(K.wort * tempo(), () => { if (phase === 'runen' && !ende && !autsch()) weiter(600); });
      };
      let tippe = () => { }, wehr = () => { };
      const schild = () => {
        phase = 'schild'; let noch = 2, ph = ''; inhalt.innerHTML = `<p class="ansage"></p><button class="schild taste" type="button">${T('Abschirmen', 'Shield')}</button>`; const an = $('.ansage', inhalt), kn = $('.schild', inhalt);
        const neu = () => {
          if (ende || phase !== 'schild') return; if (!noch--) return weiter(500); const nr = noch; ph = 'warten'; an.textContent = T('Warte auf den Schlag …', 'Wait for the strike …'); buehne.classList.remove('haut', 'blitz'); buehne.classList.add('holt'); kn.classList.remove('jetzt', 'hell'); melde({ schlag: 'warten' }); N.ton(90, .5, 'sawtooth', .1, 140);
          ctx.after(() => { if (ende || phase !== 'schild' || nr !== noch || ph !== 'warten') return; ph = 'jetzt'; an.textContent = T('Jetzt', 'Now'); buehne.classList.add('blitz'); kn.classList.add('jetzt', 'hell'); melde({ schlag: 'jetzt' }); CK.sound('go');
            ctx.after(() => { if (ende || nr !== noch || ph !== 'jetzt') return; ph = 'aus'; an.textContent = T('Zu spät.', 'Too late.'); buehne.classList.remove('holt'); buehne.classList.add('haut'); melde({ schlag: 'aus' }); if (!autsch()) ctx.after(neu, 800); }, K.schlag * tempo()); }, zw(850, 2300));
        };
        wehr = () => {
          if (ende || phase !== 'schild') return;
          if (ph === 'warten') { ph = 'aus'; an.textContent = T('Zu früh.', 'Too early.'); buehne.classList.remove('holt'); buehne.classList.add('haut'); melde({ schlag: 'aus' }); if (!autsch()) ctx.after(neu, 800); }
          else if (ph === 'jetzt') { ph = 'aus'; pariert++; an.textContent = T('Abgeschirmt', 'Shielded'); buehne.classList.remove('holt', 'blitz'); buehne.classList.add('haut'); kn.classList.remove('jetzt', 'hell'); melde({ schlag: 'aus' }); N.ton(900, .3, 'triangle', .3, 1500); if (!schaden(K.dm * 4, kn)) ctx.after(neu, 700); }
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
      N.los(ctx, feld, { icon: I_GOLEM, text: T('Klicken, tippen, abschirmen. Die Aufgabe wechselt laufend.', 'Click, type, shield. The task keeps changing.'), fn() { t0 = performance.now(); weiter(500); } });
    }
  });

  /* ================= Abpraller ================= */
  const I_BRECHER = '<path d="M5 8h11v7H5zM19 8h11v7H19zM33 8h10v7H33zM12 18h11v7H12z"/><circle cx="30" cy="30" r="3"/><path d="M12 41h22"/>';
  // . leer, 1 Block, 2 harter Block (zwei Treffer), g heißer Block (reißt Nachbarn mit), b Breiter, m Mehr Bälle
  const KARTEN = [
    ['....gg....', '...1mm1...', '..112211..', '.11g11g11.', '1112112111', '11b1111b11'],
    ['1.1.1.1.1.', '.1m1.1.1b1', '2.g.2.g.2.', '.1.1g1.1.1', '1.1.1.1m1.', '.2.2.2.2.2'],
    ['2222222222', '21g1mm1g12', '2122112212', '21g1bb1g12', '2.111111.2', '..22gg22..']
  ];
  CK.game({
    id: 'brecher', key: '', name: T('Abpraller', 'Rebound'), group: 'reflex', desc: T('Blöcke mit der Kugel abräumen', 'Clear blocks with the ball'), scoreLabel: T('Punkte', 'Points'),
    how: T('Halt die Kugel mit dem Balken oben. Heiße Blöcke mit Punkt reißen ihre Nachbarn mit. Viele Blöcke zwischen zwei Abprallern geben mehr Punkte.', 'Keep the ball up with your bar. Hot blocks with a dot take their neighbours with them. Many blocks between two bounces give more points.'),
    icon: I_BRECHER, isNew: true, tags: ['action', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2800, 2300, 1700), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 330, b: 108, h: 4 }, mittel: { v: 420, b: 90, h: 3 }, schwer: { v: 510, b: 76, h: 3 } }[ctx.opts.stufe], SP = 10;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Kugeln', 'Balls')], ['w', '1/3', T('Wand', 'Wall')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Balken mit Maus, Finger oder Pfeiltasten bewegen', 'Move the bar with mouse, finger or arrow keys')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx); let steine = [], baelle = [], gaben = [], wand = 0, leben = K.h, punkte = 0, kombo = 0, maxK = 0, weg = 0, zeit = 0, still = 0, breitBis = 0, z = 'start', px, taste = 0, LW, LH, BW, BH, warte = 0;
      const brettB = () => K.b * (zeit < breitBis ? 1.45 : 1), PY = () => LH - 26;
      const bau = () => { BW = (LW - 16) / SP; BH = Math.min(26, LH * .055); steine = []; KARTEN[wand].forEach((r, y) => [...r].forEach((t, x) => { if (t !== '.') steine.push({ x: 8 + x * BW, y: 34 + y * BH, t, hp: t === '2' ? 2 : 1, w: 0 }); })); };
      const zeichne = V => {
        const g = V.g, c = V.c; V.leer(); V.welt();
        const schein = CK.stoff.schein; schein(g, LW / 2, LH, LW * .7, .22);
        for (const [a, b, w, h] of [[-9, -9, 9, LH + 9], [LW, -9, 9, LH + 9], [-9, -9, LW + 18, 9]]) { g.fillStyle = '#1d1b1f'; g.fillRect(a, b, w, h); } g.fillStyle = 'rgb(255 255 255 / .14)'; g.fillRect(-9, -9, LW + 18, 1); g.fillRect(-1, 0, 1, LH); g.fillRect(LW, 0, 1, LH);
        for (const s of steine.slice().sort((a, b) => b.y - a.y || a.x - b.x)) { // Zeichen und Umriss sagen, was ein Block kann; die Farbe nur, wie heiß er ist
          const x = s.x + 1, y = s.y + 1, b = BW - 2, ho = BH - 2, mx = x + b / 2, my = y + ho / 2, w = s.t === 'g' ? Math.max(.88, s.w) : s.w; if (w > .2) schein(g, mx, my, BW * 1.5, w * .4); N.kiste(g, x, y, b - 1, ho - 1, 4, 4, { heiss: w });
          const f = w > .55 ? '#140806' : c('--ink');
          if (s.t === '2') { g.strokeStyle = c('--mute'); g.lineWidth = 2; g.strokeRect(x + 1, y + 1, b - 2, ho - 2); if (s.hp === 1) { g.beginPath(); g.moveTo(x + b * .3, y); g.lineTo(x + b * .7, y + ho); g.stroke(); } }
          else if (s.t === 'g') N.kreis(g, mx, my, 3.2, f);
          else if (s.t === 'b') { g.fillStyle = f; g.fillRect(mx - 10, my - 1, 20, 2); g.fillRect(mx - 10, my - 4, 2, 8); g.fillRect(mx + 8, my - 4, 2, 8); }
          else if (s.t === 'm') for (const d of [-8, 0, 8]) N.kreis(g, mx + d, my, 2.3, f);
        }
        for (const q of gaben) { schein(g, q.x, q.y, 34, .4); N.kiste(g, q.x - 17, q.y - 9, 34, 18, 4, 4); g.strokeStyle = g.fillStyle = c('--ink'); g.lineWidth = 1.5; g.strokeRect(q.x - 17, q.y - 9, 34, 18); if (q.t === 'b') { g.fillRect(q.x - 10, q.y - 1, 20, 2); g.fillRect(q.x - 10, q.y - 4, 2, 8); g.fillRect(q.x + 8, q.y - 4, 2, 8); } else for (const d of [-8, 0, 8]) N.kreis(g, q.x + d, q.y, 2.3, c('--ink')); }
        const b = brettB(), bx = px - b / 2, by = PY(); schein(g, px, by + 6, b * .9, .5); N.quader(g, bx, by, b, 13); if (zeit < breitBis) { g.fillStyle = CK.heat(.75); g.fillRect(bx + 6, by + 17, (b - 12) * Math.min(1, (breitBis - zeit) / 9), 3); }
        for (const k of baelle) { if (z === 'spiel' && !k.klebt) { const l = (k.sp = k.sp || []); l.push(k.x, k.y); if (l.length > 24) l.splice(0, 2); g.lineCap = 'round'; for (let i = 2; i < l.length; i += 2) { g.globalAlpha = i / l.length * .75; g.strokeStyle = CK.heat(.35 + .3 * i / l.length); g.lineWidth = 8 * i / l.length; g.beginPath(); g.moveTo(l[i - 2], l[i - 1]); g.lineTo(l[i], l[i + 1]); g.stroke(); } g.globalAlpha = 1; } schein(g, k.x, k.y, 40, .45); CK.stoff.kugel(g, k.x, k.y, 7.5, { hell: true }); }
        if (kombo > 3 && z === 'spiel') V.text('×' + mult(), LW - 22, LH - 52, 24, CK.heatText(.3 + kombo / 30), { al: 'right', display: 1 }); F.draw(V);
      };
      const V = N.canvas(ctx, feld, zeichne); V.flaeche(230000, .72, 1.35); LW = V.lw; LH = V.lh; px = LW / 2; bau();
      const mult = () => 1 + Math.floor(kombo / 5), melde = () => N.daten(feld, { zustand: z, brett: (px / LW).toFixed(3), ball: baelle.length ? (baelle.reduce((a, k) => k.vy > 0 && k.y > a.y ? k : a, { y: -1, x: baelle[0].x }).x / LW).toFixed(3) : '', steine: steine.length, leben, wand: wand + 1, punkte });
      const neuBall = () => { warte = .7; kombo = 0; baelle = [{ x: px, y: PY() - 9, vx: 0, vy: 0, v: K.v * (1 + wand * .08), klebt: true, w: zw(-.45, .45) }]; };
      const treffer = (s, tief = 0) => {
        if (s.weg) return; s.hp--; still = 0; const mx = s.x + BW / 2, my = s.y + BH / 2; for (const n of steine) if (n !== s && Math.abs(n.x - s.x) < BW * 1.5 && Math.abs(n.y - s.y) < BH * 1.5) n.w = Math.min(.7, n.w + .24);
        if (s.hp > 0) { s.w = Math.min(.8, s.w + .4); N.ton(210, .08, 'square', .14, 150); punkte += 5; set('p', num(punkte)); return; }
        s.weg = true; weg++; kombo++; CK.hitze?.gut(); maxK = Math.max(maxK, kombo); const p = 10 * mult(); punkte += p; set('p', num(punkte)); N.ton(N.leiter(Math.min(2 + kombo, 16)), .1, 'triangle', .28); F.add(mx, my, 6, '', { v: 150 });
        if (s.t === 'g') { N.puff(.4, .35, 800); F.add(mx, my, 30, '', { v: 320 }); ctx.after(() => { for (const n of steine.slice()) if (!n.weg && Math.abs(n.x - s.x) < BW * 1.5 && Math.abs(n.y - s.y) < BH * 1.5) treffer(n, tief + 1); steine = steine.filter(q => !q.weg); }, 90); }
        if (s.t === 'b' || s.t === 'm') gaben.push({ x: mx, y: my, t: s.t });
      };
      const fertig = sieg => { z = 'ende'; melde(); if (sieg) { punkte += 300 + leben * 200; CK.sound('win'); for (let i = 1; i < 5; i++) F.add(LW * i / 5, LH * .4, 26, '', { v: 380, t: 1 }); } ctx.after(() => ctx.finish({ score: punkte, note: sieg ? T(`Alle drei Wände abgeräumt. Übrige Kugeln: ${leben}, das gibt ${num(leben * 200)} Punkte.`, `All three walls cleared. Balls left: ${leben}, worth ${num(leben * 200)} points.`) : '', facts: [[T('Blöcke', 'Blocks'), num(weg)], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Wände', 'Walls'), `${sieg ? 3 : wand}/3`], [T('Spielzeit', 'Time'), num(zeit) + ' s']] }), 900); };
      const teil = t => {
        const b2 = brettB() / 2;
        for (const k of baelle) {
          if (k.klebt) { k.x = px; k.y = PY() - 9; if (warte <= 0) { k.klebt = false; k.vx = Math.sin(k.w) * k.v; k.vy = -Math.cos(k.w) * k.v; CK.sound('click'); } continue; }
          k.x += k.vx * t; k.y += k.vy * t;
          if (k.x < 8) { k.x = 8; k.vx = Math.abs(k.vx); } if (k.x > LW - 8) { k.x = LW - 8; k.vx = -Math.abs(k.vx); } if (k.y < 8) { k.y = 8; k.vy = Math.abs(k.vy); }
          if (k.vy > 0 && k.y > PY() - 7 && k.y < PY() + 12 && Math.abs(k.x - px) < b2 + 7) { const w = klemm((k.x - px) / b2, -1, 1) * 1.05; k.v = Math.min(K.v * 1.6, k.v * 1.012); k.vx = Math.sin(w) * k.v; k.vy = -Math.cos(w) * k.v; k.y = PY() - 7; F.add(k.x, PY(), 5, '', { v: 180, t: .4, a0: -Math.PI, a1: 0 }); kombo = kombo >> 1; N.ton(330, .07, 'sine', .25, 240); }
          for (const s of steine) { if (s.weg) continue; const nx = klemm(k.x, s.x, s.x + BW), ny = klemm(k.y, s.y, s.y + BH), dx = k.x - nx, dy = k.y - ny; if (dx * dx + dy * dy > 49) continue; const ux = BW / 2 + 7 - Math.abs(k.x - s.x - BW / 2), uy = BH / 2 + 7 - Math.abs(k.y - s.y - BH / 2); if (ux < uy) k.vx = Math.abs(k.vx) * Math.sign(k.x - s.x - BW / 2 || 1); else k.vy = Math.abs(k.vy) * Math.sign(k.y - s.y - BH / 2 || 1); if (Math.abs(k.vy) < k.v * .18) { k.vy = k.v * .18 * (Math.sign(k.vy) || 1); } treffer(s); break; }
        }
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; warte -= t; F.step(t); for (const s of steine) s.w *= 1 - .7 * t;
        if (taste) px += taste * 520 * t; px = klemm(px, brettB() / 2, LW - brettB() / 2);
        if (z === 'spiel') {
          const n = Math.ceil(dt / 6); for (let i = 0; i < n; i++) teil(t / n); steine = steine.filter(s => !s.weg); still += t;
          if (still > 4.5 && steine.length && steine.length < 7 && !baelle[0]?.klebt) { still = 2.5; treffer({ ...steine[0] }); steine[0].hp = 0; steine[0].weg = true; } // Letzte Steine zerfallen, damit keine Leerlaufzeit entsteht.
          for (const q of gaben) { q.y += 130 * t; if (q.y > PY() - 10 && q.y < PY() + 14 && Math.abs(q.x - px) < brettB() / 2 + 14) { q.weg = true; CK.sound('hit'); punkte += 25; set('p', num(punkte)); if (q.t === 'b') { breitBis = zeit + 9; F.text(px, PY() - 24, T('Breiter', 'Wider'), '', 16); } else { F.text(px, PY() - 24, T('Drei Kugeln', 'Three balls'), '', 16); const k = baelle.find(x => !x.klebt); if (k) for (const w of [-.45, .45]) { const a = Math.atan2(k.vy, k.vx) + w; baelle.push({ ...k, sp: null, vx: Math.cos(a) * k.v, vy: Math.sin(a) * k.v }); } } } }
          gaben = gaben.filter(q => !q.weg && q.y < LH + 20); baelle = baelle.filter(k => k.y < LH + 8);
          if (!steine.length) { wand++; gaben = []; if (wand > 2) { wand = 2; fertig(true); } else { punkte += 300; set('p', num(punkte)); CK.sound('win'); F.add(LW / 2, LH * .3, 40, '', { v: 380, t: .9 }); set('w', `${wand + 1}/3`); bau(); neuBall(); F.text(LW / 2, LH * .6, T(`Wand ${wand + 1}, +300`, `Wall ${wand + 1}, +300`), '', 20); } }
          else if (!baelle.length) { leben--; set('l', leben); CK.sound('error'); N.puff(.3, .3, 700); if (leben) neuBall(); else fertig(false); }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); let finger = null;
      N.los(ctx, feld, { icon: I_BRECHER, text: T('Maus, Finger oder Pfeiltasten bewegen den Balken.', 'Move the bar with mouse, finger or arrow keys.'), fn() {
        z = 'spiel'; neuBall(); ctx.frame(schritt);
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') px = (e.clientX - r.left - V.ox) / V.s; else if (finger !== null) { px += (e.clientX - finger) / V.s * 1.25; finger = e.clientX; } px = klemm(px, brettB() / 2, LW - brettB() / 2); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) finger = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) finger = null; });
        const ri = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }; ctx.on(document, 'keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (ri[e.key]) { e.preventDefault(); taste = ri[e.key]; } else if (e.key === ' ') e.preventDefault(); }); ctx.on(document, 'keyup', e => { if (ri[e.key] === taste) taste = 0; }); ctx.on(window, 'blur', () => { taste = 0; });
      } });
    }
  });
}
