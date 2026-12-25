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
  /* ---------- Bühne und Wucht für die Arcade-Spiele (neu-1.js, neu-2.js) ----------
     N.satz()  Farben der Szene, dazu k = dunkler Körper, der auf dem Grund immer zu sehen ist, und f = drei klar verschiedene Figurenfarben
     N.grund(V, t)  Szenenfarbe mit ziehenden schrägen Streifen bis an den Rand · N.wort, N.platte, N.dreieck, N.scheibe  Formen ohne Zwischenobjekte
     N.wucht(ctx)   Splitter, Stoßringe, Rufe, Ruck, Aufblitzen und Schlussband; alles aus einem festen Vorrat, damit pro Bild nichts neu entsteht */
  const SCHR = 'Archivo,"Arial Black",Arial,sans-serif', KIPP = .1405, hs = n => { n = Math.sin(n * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); };
  const kanal = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, hell = f => .2126 * kanal(parseInt(f.slice(1, 3), 16)) + .7152 * kanal(parseInt(f.slice(3, 5), 16)) + .0722 * kanal(parseInt(f.slice(5, 7), 16));
  const abstand = N.abstand = (a, b) => { const p = hell(a), q = hell(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); }, fern = (a, b) => [1, 3, 5].reduce((s, i) => s + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0);
  let satz = null, satzBg, satzAcc, satzZwei;
  N.satz = () => {
    const C = CK.farbe, bg = C('bg'), acc = C('acc'), zwei = C('zwei'); if (satz && bg === satzBg && acc === satzAcc && zwei === satzZwei) return satz; satzBg = bg; satzAcc = acc; satzZwei = zwei;
    const ink = C('ink'), dunkel = C('dunkel'), k = abstand(dunkel, bg) >= 1.6 ? dunkel : CK.mix(bg, ink, .24), auf = f => hell(f) > .2 ? '#120A08' : '#FFFFFF', f = [];
    for (const x of [acc, zwei, ink, k, C('mute'), CK.mix(bg, ink, .5)]) if (f.length < 3 && abstand(x, bg) >= 1.8 && f.every(y => fern(x, y) > 90)) f.push(x);
    while (f.length < 3) f.push(CK.mix(ink, bg, .2 * f.length));
    return satz = { bg, deep: C('deep'), ink, a: acc, ai: auf(acc), b: zwei, bi: auf(zwei), d: dunkel, k, err: C('err'), tief: CK.mix(bg, C('deep'), .55), mitte: CK.mix(bg, ink, .5), fa: fern(acc, ink) > 90 ? ink : zwei, f, fi: f.map(auf), da: abstand(acc, dunkel) >= 3 ? acc : '#FFFFFF' }; // da = Akzent, der auf Dunkel lesbar bleibt
  };
  N.wort = (g, f, t, x, y, gr, al = 'center', rand) => { g.font = `italic 900 ${gr}px ${SCHR}`; g.textAlign = al; g.textBaseline = 'middle'; if (rand) { g.strokeStyle = rand; g.lineWidth = gr * .26; g.lineJoin = 'miter'; g.miterLimit = 2; g.strokeText(t, x, y + gr * .05); } g.fillStyle = f; g.fillText(t, x, y + gr * .05); };
  N.platte = (g, f, x, y, b, ho, k = ho * KIPP) => { g.fillStyle = f; g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + b + k, y); g.lineTo(x + b, y + ho); g.lineTo(x, y + ho); g.fill(); };
  N.dreieck = (g, f, a, b, c, d, e, i) => { g.fillStyle = f; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, i); g.fill(); };
  N.scheibe = (g, f, x, y, r) => { if (r <= 0) return; g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  N.kranz = (g, f, x, y, r, w) => { if (r <= 0 || w <= 0) return; g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  N.hs = hs;
  N.grund = (V, t, tempo = 1) => { // in Bildpunkten der Bühne
    const g = V.g, S = N.satz(), w = V.pw, ho = V.ph, W = w + 700; V.los(); g.fillStyle = S.bg; g.fillRect(0, 0, w, ho);
    for (let i = 0; i < 6; i++) N.platte(g, S.tief, ((hs(i * 7) * W + t * (14 + 26 * hs(i)) * tempo) % W + W) % W - 400, 0, 50 + hs(i * 3) * Math.min(230, w * .24), ho);
  };
  N.wucht = ctx => {
    const ruhig = ctx.reduced, P = Array.from({ length: 150 }, () => ({ z: 1, d: 0, x: 0, y: 0, vx: 0, vy: 0, g: 0, w: 0, dw: 0, f: '', art: 0, fall: 0 })), R = Array.from({ length: 8 }, () => ({ z: 1, d: 0, x: 0, y: 0, r: 0, w: 0, f: '' })), X = Array.from({ length: 6 }, () => ({ l: 0, x: 0, y: 0, t: '', gr: 0, f: '' }));
    let p = 0, r = 0, x = 0, stark = 0, uhr = 0, blitz = 0, blitzF = '', band = null; const W = { dx: 0, dy: 0, t: 0, puls: 0 };
    // Splitter in den Einheiten der gerade gesetzten Welt; m streckt Tempo und Größe, wenn die Welt gröber oder feiner ist
    W.splitter = (X0, Y0, n = 10, m = 1, f1, f2 = f1, f3 = f1, fall = 700, hoch = 90) => {
      if (ruhig) return; for (let i = 0; i < n; i++) { const q = P[p = (p + 1) % P.length], a = Math.random() * 6.283, v = (90 + Math.random() * 330) * m; q.z = 0; q.d = .32 + Math.random() * .4; q.x = X0; q.y = Y0; q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v - hoch * m; q.g = (4 + Math.random() * 8) * m; q.w = a; q.dw = (Math.random() - .5) * 15; q.f = i % 3 === 0 ? f1 : i % 3 === 1 ? f2 : f3; q.art = i % 3; q.fall = fall * m; }
    };
    W.ring = (X0, Y0, rad, f, dick = rad * .28, d = .3) => { if (ruhig) return; const q = R[r = (r + 1) % R.length]; q.z = 0; q.d = d; q.x = X0; q.y = Y0; q.r = rad; q.w = dick; q.f = f; };
    W.ruf = (X0, Y0, t, gr = 24, f) => { const q = X[x = (x + 1) % X.length]; q.l = 1; q.x = X0; q.y = Y0; q.t = t; q.gr = gr; q.f = f; };
    W.ruck = k => { if (!ruhig) stark = Math.max(stark, k); };
    W.blitz = (f, k = .55) => { if (!ruhig) { blitz = k; blitzF = f; } };
    W.stoss = () => { if (!ruhig) W.puls = 1; }; // Serienzahl federt
    W.schluss = (text, sieg) => { band = { text, sieg, z: 0 }; };
    W.weg = () => { band = null; };
    W.step = t => {
      W.t += t; uhr += t; W.puls = Math.max(0, W.puls - t * 6); blitz = Math.max(0, blitz - t * 4.5); if (band) band.z += t;
      stark *= Math.exp(-11 * t); if (stark < .15) stark = 0; W.dx = Math.sin(uhr * 83) * stark; W.dy = Math.cos(uhr * 97) * stark * .7;
      const br = 1 - Math.min(.9, 2.4 * t); for (const q of P) if (q.z < q.d) { q.z += t; q.vx *= br; q.vy = q.vy * br + q.fall * t; q.x += q.vx * t; q.y += q.vy * t; } for (const q of R) if (q.z < q.d) q.z += t; for (const q of X) if (q.l > 0) { q.l -= t * 1.35; if (!ruhig) q.y -= q.gr * 1.3 * t; }
    };
    // Bewegtes in Weltkoordinaten; vorher V.welt() oder die eigene Umrechnung setzen. l und re begrenzen Rufe auf den sichtbaren Teil.
    W.draw = (V, l = -1e9, re = 1e9, oben = -1e9) => {
      const g = V.g;
      for (const q of R) if (q.z < q.d) { const e = q.z / q.d; N.kranz(g, q.f, q.x, q.y, q.r * (.35 + .65 * (1 - (1 - e) ** 3)), q.w * (1 - e)); }
      for (const q of P) if (q.z < q.d) { const G = q.g * (1 - (q.z / q.d) ** 3), a = q.w + q.dw * q.z, c = Math.cos(a) * G, s = Math.sin(a) * G; g.fillStyle = q.f; g.beginPath(); if (q.art === 0) { g.moveTo(q.x + c, q.y + s); g.lineTo(q.x - c - s * .6, q.y - s + c * .6); g.lineTo(q.x - c + s * .6, q.y - s - c * .6); } else { const k = q.art === 1 ? .3 : .85; g.moveTo(q.x + c - s * k, q.y + s + c * k); g.lineTo(q.x - c - s * k, q.y - s + c * k); g.lineTo(q.x - c + s * k, q.y - s - c * k); g.lineTo(q.x + c + s * k, q.y + s - c * k); } g.fill(); }
      const S = N.satz(); for (const q of X) if (q.l > 0) { const k = ruhig ? 1 : 1 + .5 * Math.max(0, (q.l - .86) / .14), gr = q.gr * k, halb = Math.min((re - l) / 2, q.t.length * gr * .34); g.globalAlpha = Math.min(1, q.l * 4); N.wort(g, q.f || '#FFFFFF', q.t, klemm(q.x, l + halb, re - halb), Math.max(oben + gr * .7, q.y), gr, 'center', S.d); } g.globalAlpha = 1;
    };
    // Aufblitzen und Schlussband liegen über allem, in Bildpunkten
    W.drueber = V => {
      const g = V.g, S = N.satz(); if (blitz > 0) { V.los(); g.globalAlpha = blitz; g.fillStyle = blitzF; g.fillRect(0, 0, V.pw, V.ph); g.globalAlpha = 1; } if (!band) return;
      V.los(); const e = ruhig ? 1 : 1 - (1 - klemm(band.z / .2, 0, 1)) ** 3, ho = Math.min(V.ph * .34, 170, V.pw * .32), y = V.ph * .46 - ho / 2, w = V.pw + ho, nach = ruhig ? 0 : band.z * 26, f = band.sieg ? S.a : S.d; let gr = ho * .62; g.font = `italic 900 100px ${SCHR}`; gr = Math.min(gr, V.pw * .84 / g.measureText(band.text).width * 100);
      N.platte(g, band.sieg ? S.d : S.a, w * (1 - e) - ho * .3, y + ho * .12, w, ho); N.platte(g, f, -w * (1 - e) - ho * .3, y, w, ho); N.wort(g, band.sieg ? S.ai : '#FFFFFF', band.text, V.pw / 2 - V.pw * (1 - e) + nach, y + ho / 2, gr);
    };
    return W;
  };
  /* Neben einem Feld mit festen Wänden: Flügel in der Flächenfarbe bis an den Bühnenrand, dazwischen die dunkle Wand. fn(x Mitte, Breite, Höhe) malt hinein, wenn Platz ist. */
  N.fluegel = (V, links, rechts) => { const g = V.g, S = N.satz(), b = V.ox; V.los(); if (b < 1) return; g.fillStyle = S.deep; g.fillRect(0, 0, b, V.ph); g.fillRect(V.pw - b, 0, b, V.ph); const w = Math.min(14, b); g.fillStyle = S.k; g.fillRect(b - w, 0, w, V.ph); g.fillRect(V.pw - b, 0, w, V.ph); if (b < 130) return; const m = (b - w) / 2; links(m, b, V.ph); rechts(V.pw - m, b, V.ph); };
  N.leise = () => { const S = N.satz(); return CK.mix(S.deep, S.ink, .28); }; // leere Plätze auf einem Flügel

  /* Eigener Rekord im Spielfeld. In freien Runden (Party, Chaos, Herausforderung) spielt er keine Rolle: 0. */
  N.best = ctx => (CK.cur?.play?.frei ? 0 : ctx.best() || 0);
  // Gibt eine Funktion zurück, die beim ersten Wert über dem Rekord einmal fn ruft.
  N.rekord = (ctx, fn) => { const b = N.best(ctx); let da = !b; return v => { if (da || v <= b) return; da = true; N.ton(660, .16, 'sine', .22, 0, .08); N.ton(990, .26, 'sine', .18, 0, .18); fn(); }; };
  // Schräger Balken: Punkte bis jetzt, die Marke ist der Rekord. In den Einheiten der Zeichnung.
  N.strecke = (V, x, y, b, dick, wert, best) => { if (!best) return; const g = V.g, S = N.satz(), f = b / Math.max(best * 1.15, wert); N.platte(g, S.k, x, y, b, dick); if (wert > 0) N.platte(g, wert > best ? S.b : S.a, x, y, wert * f, dick); N.platte(g, S.d, x + best * f - 4, y - dick * .5, 8, dick * 2); N.platte(g, '#FFFFFF', x + best * f - 2, y - dick * .5, 4, dick * 2); };
  N.hop = (ctx, k, stark) => CK.fx.pop($(`[data-${k}]`, ctx.el), stark);
  N.ueber = () => T('Über deinem Rekord', 'Past your record');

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

  const VOLL = ':is(.g-turm,.g-geysir,.g-golem,.g-brecher,.g-lavasprung,.g-takt,.g-asche,.g-torwache)'; // Bühne bis an den Fensterrand, unten schließt die dunkle Leiste ab
  CK.css(`
  .nx-feld{flex:1;position:relative;min-height:340px;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .nx-spiel{touch-action:none}
  .nx-spiel{background:var(--feld);border-radius:var(--r3)}
  .play>.stage:has(>${VOLL}){margin-inline:calc(var(--pad)*-1);padding-top:0}
  .stage>${VOLL} .hud{margin:0 -12px;padding-inline:calc(var(--pad) + 12px)}.stage>${VOLL} .hud>div:first-child:has(>b){margin-left:calc(var(--pad)*-1 - 12px);padding-left:calc(var(--pad) + 12px)}
  .stage>${VOLL} .nx-feld{background:var(--bg)}
  @media(max-height:480px) and (orientation:landscape){.play>.stage:has(>${VOLL}){min-height:calc(100dvh - var(--kopf) - 4px)}.play .stage .g-torwache .regel{margin-top:0}}
  .play:has(>.stage>${VOLL})>.foot{margin-inline:calc(var(--pad)*-1);padding:8px var(--pad);background:var(--dunkel);color:#fff}body.playing .play:has(>.stage>${VOLL})>.foot{opacity:1}.play:has(>.stage>${VOLL})>.foot kbd{background:#ffffff33}
  .nx-cv{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
  .nx-hud{align-items:end}
  .nx-hud .nx-r{margin-left:auto}
  .nx-los{position:absolute;inset:0;z-index:8;display:grid;place-items:center;text-align:center;padding:16px;cursor:pointer;border-radius:inherit;background:color-mix(in srgb,var(--feld),transparent 8%)}
  .nx-feld:not(.nx-spiel)>.nx-los{background:color-mix(in srgb,var(--bg),transparent 8%)}
  .nx-los>div{display:grid;justify-items:center;gap:18px;max-width:min(100%,400px);color:var(--ink)}
  .nx-los.zu,.nx-feld:not(.nx-spiel)>.nx-los.zu{background:var(--bg)}
  .nx-los p{font-size:16px;line-height:1.5;text-wrap:balance}
  .nx-los .btn{min-width:140px}
  .nx-zeit{height:3px;background:var(--line);overflow:hidden;margin:0 0 12px}
  .nx-zeit i{display:block;height:100%;background:var(--acc);transform-origin:left}
  @media(max-width:480px){.nx-hud{gap:8px 20px}.stage>.root.g-geysir .hud>div:has(>b:first-child){display:grid;gap:1px;justify-items:start;align-content:center}.stage>.root.g-geysir .hud>div>b:first-child{font-size:21px}}`);

  /* ================= Stapel ================= */
  const I_TURM = '<path d="M8 42h32v-8H8zM11 32h26v-8H11zM15 22h22v-8H15zM4 6h20"/>';
  CK.game({
    id: 'turm', key: '', name: T('Stapel', 'Stack'), group: 'click', desc: T('Platten genau stapeln', 'Stack slabs precisely'), scoreLabel: T('Gestapelte Platten', 'Slabs stacked'),
    how: T('Lass die Platte im richtigen Moment fallen. Was übersteht, wird abgeschnitten. Ab drei genauen Treffern in Folge wird sie wieder breiter.', 'Drop the slab at the right moment. Whatever hangs over is cut off. From three perfect drops in a row it gets wider again.'),
    icon: I_TURM, isNew: true, quick: true, tags: ['timing', 'action'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(24, 18, 13), format: v => num(v) + ' ' + (v === 1 ? T('Platte', 'slab') : T('Platten', 'slabs')),
    mount(ctx) {
      const K = { leicht: { v: 150, k: 4, max: 300, tol: 7, b: 170 }, mittel: { v: 190, k: 6, max: 400, tol: 5.5, b: 150 }, schwer: { v: 245, k: 8, max: 500, tol: 4.5, b: 125 } }[ctx.opts.stufe];
      const HO = 34, A = 165;
      ctx.el.innerHTML = N.hud([['n', 0, T('Platten', 'Slabs')], ['k', 0, T('genau in Folge', 'perfect in a row')], ['r', N.best(ctx) ? num(N.best(ctx)) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Stapel: Leertaste oder Tippen lässt die Platte fallen', 'Stack: space or tap drops the slab')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), W = N.wucht(ctx), rek = N.best(ctx);
      const tuerme = [{ x: 0, b: K.b, w: 0, z: 1 }], teile = []; let lauf = false, ende = false, seite = -1, x = -A, dir = 1, cam = 0, folge = 0, best = 0, genau = 0, abw = 0, zoom = 1;
      const oben = () => tuerme[tuerme.length - 1], breite = () => oben().b, tempo = () => Math.min(K.max, K.v + (tuerme.length - 1) * K.k);
      const drueber = N.rekord(ctx, () => W.ruf(oben().x, -(tuerme.length + 1) * HO - 80, N.ueber(), 26, N.satz().a));
      const mass = V => Math.min(V.ph / 318, V.pw / 420), extra = V => Math.max(0, V.ph / mass(V) - 330) / HO * .55; // auf hohen Bildschirmen bleibt mehr vom Turm zu sehen
      const platte = (g, S, f, px, py, b, sx = 1, sy = 1) => { const B = b * sx, H = (HO - 1) * sy; g.fillStyle = f; g.fillRect(px - B / 2, -py - H, B, H); g.fillStyle = S.d; g.fillRect(px - B / 2, -py - H * .24, B, H * .24); };
      const zeichne = V => {
        const g = V.g, S = N.satz(), s = mass(V) * zoom, n = tuerme.length - 1, halb = V.pw / s / 2, hz = halb * zoom, je = s * HO * 5 < 60 ? 20 : 5, u = 50, oben = -(V.ph / s - u + cam), breitB = hz > 330, k = V.d * s; N.grund(V, W.t);
        g.setTransform(k, 0, 0, k, V.d * (V.pw / 2 + W.dx * s), V.d * (V.ph + (cam - u + W.dy) * s)); // Welt: x von der Mitte, y nach oben
        // Höhenmarken alle fünf Platten, die Rekordhöhe als Platte
        const von = Math.max(je, Math.floor(cam / HO / je) * je), bis = (cam - oben - cam) / HO;
        for (let i = von; i < bis; i += je) if (!rek || Math.abs(i - rek) > (breitB ? 1 : 0)) { const y = -(i + 1) * HO; g.fillStyle = S.deep; g.fillRect(-halb, y, halb * 2, 5); if (breitB) { N.wort(g, S.deep, num(i), halb - 26, y - 26, 48, 'right'); } }
        if (rek) { const y = -(rek + 1) * HO; g.fillStyle = S.k; g.fillRect(-halb, y, halb * 2, 5); N.platte(g, S.k, halb - 128, y - 24, 150, 26); N.wort(g, S.k === S.d ? '#FFFFFF' : S.bg, T(`Rekord ${num(rek)}`, `Best ${num(rek)}`), halb - 62, y - 11, 17); }
        // Zahl der Platten riesig hinter dem Turm, Serie daneben
        const zg = (breitB ? Math.min(230, (hz - 190) * .86) : 150) / zoom; if (lauf || ende) N.wort(g, S.deep, num(n), breitB ? (-hz + (hz - 150) * .52) / zoom : 0, breitB ? oben + V.ph / s * .5 : oben + 92 / zoom, zg * (1 + W.puls * .08));
        g.fillStyle = S.k; g.fillRect(-halb - 30, -1, halb * 2 + 60, 90); g.fillStyle = S.f[1]; g.fillRect(-halb - 30, 9, halb * 2 + 60, 6);
        for (let i = Math.max(0, Math.floor(cam / HO) - 4); i <= n; i++) {
          const p = tuerme[i], fall = p.z < .05 ? (1 - p.z / .05) * 24 : 0, q = p.z >= .05 && p.z < .2 ? 1 - (p.z - .05) / .15 : 0, unter = n - i < 4 && i < n && tuerme[n].z >= .05 && tuerme[n].z < .2 ? (1 - (tuerme[n].z - .05) / .15) * (4 - n + i) : 0;
          platte(g, S, p.w > .5 ? '#FFFFFF' : S.f[i % 2], p.x, i * HO + fall - (ctx.reduced ? 0 : unter), p.b, 1 + q * .1, 1 - q * .28);
          if (p.genau && p.b > 40) N.platte(g, S.d, p.x - 11, -i * HO - fall - HO * .72, 22, 6); // Kerbe: genau gesetzt
        }
        for (const t of teile) { const y = -t.y - HO / 2; g.save(); g.translate(t.x, y); g.rotate(t.r); platte(g, S, S.f[t.f], 0, -HO / 2, t.b); g.restore(); }
        if (!ende) platte(g, S, S.f[(n + 1) % 2], x, (n + 1) * HO + 24, breite(), 1 - Math.max(0, W.puls - .4) * .2);
        if (folge > 1 && !ende) { const gr = (breitB ? 84 : 56) + Math.min(folge, 8) * 4, X = breitB ? halb - (halb - 150) * .52 : halb - 16; N.wort(g, S.f[0], '×' + num(folge), X, breitB ? oben + V.ph / s * .46 : oben + 40, gr * (1 + W.puls * .3), breitB ? 'center' : 'right', S.d); if (breitB) N.wort(g, S.ink, T('genau', 'perfect'), X, oben + V.ph / s * .46 + gr * .72, 24); }
        W.draw(V, -halb + 6, halb - 6); W.drueber(V);
      };
      const V = N.canvas(ctx, feld, zeichne), melde = () => N.daten(feld, { zustand: ende ? 'ende' : lauf ? 'spiel' : 'start', x: Math.round(x), ziel: Math.round(oben().x), breite: Math.round(breite()), toleranz: K.tol, platten: tuerme.length - 1 });
      const fallen = () => {
        if (!lauf || ende) return; const o = oben(), d = x - o.x, n = tuerme.length;
        const spaet = d * dir > 0; if (Math.abs(d) >= o.b) { ende = true; teile.push({ x, y: n * HO + 24, b: o.b, vy: 0, r: 0, dw: dir * 1.6, f: n % 2 }); W.ruck(13); W.blitz(N.satz().d, .5); W.splitter(o.x + Math.sign(d) * o.b / 2, -n * HO, 26, 1, N.satz().f[0], N.satz().f[1], N.satz().d); W.schluss(spaet ? T('Zu spät', 'Too late') : T('Zu früh', 'Too early')); CK.sound('error'); N.puff(.5, .4, 700); melde(); return ctx.after(() => ctx.finish({ score: n - 1, note: T(`Die letzte Platte fiel zu ${spaet ? 'spät' : 'früh'} und lag ganz neben dem Stapel.`, `The last slab dropped too ${spaet ? 'late' : 'early'} and missed the stack completely.`), facts: [[T('Höhe', 'Height'), num((n - 1) * 3) + ' m'], [T('Genaue Treffer', 'Perfect drops'), num(genau)], [T('Beste Serie', 'Best streak'), num(best)], [T('Breite am Ende', 'Final width'), num(o.b / K.b * 100) + ' %'], ...(n > 1 ? [[T('Versatz im Schnitt', 'Average offset'), num(abw / (n - 1) / K.b * 100, 1) + ' %']] : [])] }), 950); }
        abw += Math.abs(d);
        if (Math.abs(d) <= K.tol) {
          folge++; genau++; best = Math.max(best, folge); const b = folge >= 3 ? Math.min(K.b, o.b + 9) : o.b; tuerme.push({ x: o.x, b, w: 1, genau: true, z: ctx.reduced ? 1 : 0 }); N.gut(folge + 2); N.hop(ctx, 'k', Math.min(3, folge)); W.stoss(); W.ruck(2 + Math.min(folge, 6) * .6);
          for (const q of [-1, 1]) W.splitter(o.x + q * b / 2, -n * HO - HO / 2, 5 + Math.min(folge, 8), .8, '#FFFFFF', N.satz().f[0], N.satz().d); W.ring(o.x, -n * HO - HO / 2, b * .62, '#FFFFFF', 20);
          W.ruf(o.x, -(n + 2) * HO - 40, folge > 2 && b > o.b ? T('Genau, breiter', 'Perfect, wider') : T('Genau', 'Perfect'), 26);
        } else {
          folge = 0; const b = o.b - Math.abs(d), nx = o.x + d / 2, weg = Math.abs(d), sx = d > 0 ? nx + b / 2 + weg / 2 : nx - b / 2 - weg / 2;
          tuerme.push({ x: nx, b, w: 0, z: ctx.reduced ? 1 : 0 }); teile.push({ x: sx, y: n * HO, b: weg, vy: 0, r: 0, dw: Math.sign(d) * 2.4, f: n % 2 }); W.ruck(2.5); W.splitter(d > 0 ? nx + b / 2 : nx - b / 2, -n * HO - HO / 2, 7, .75, N.satz().f[n % 2], N.satz().d); if (teile.length > 6) teile.shift(); CK.sound('click'); N.ton(120, .12, 'square', .12, 70);
          if (Math.abs(d) < K.tol * 3) W.ruf(nx, -(n + 2) * HO - 40, spaet ? T('Knapp zu spät', 'Just too late') : T('Knapp zu früh', 'Just too early'), 22);
        }
        drueber(n); if (rek && n > rek) set('r', num(n));
        set('n', num(n)); set('k', num(folge)); seite = -seite; x = seite * A; dir = -seite; melde();
      };
      const schritt = dt => {
        const t = dt / 1000, ab = t * 3; for (let i = Math.max(0, tuerme.length - 6); i < tuerme.length; i++) { const p = tuerme[i]; p.w = Math.max(0, p.w - ab * 2.2); p.z += t; }
        if (!ende) { x += dir * tempo() * t; if (x > A) { x = 2 * A - x; dir = -1; } if (x < -A) { x = -2 * A - x; dir = 1; } }
        // Am Ende fährt die Kamera zurück, bis der ganze Stapel zu sehen ist
        const e = 1 - Math.exp(-7 * t), ziel = ende ? 0 : Math.max(0, (tuerme.length - 5 - extra(V)) * HO), nah = ende ? klemm(V.ph / mass(V) / ((tuerme.length + 2) * HO + 50), .12, 1) : 1; cam += (ziel - cam) * e; zoom = ctx.reduced ? nah : zoom + (nah - zoom) * e; if (ctx.reduced && ende) cam = 0;
        for (const q of teile) { q.vy -= 900 * t; q.y += q.vy * t; q.r += q.dw * t; }
        W.step(t); melde(); zeichne(V);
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
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Kammer', 'Chamber')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('perfekt', 'perfect')], ['r', N.best(ctx) ? num(N.best(ctx)) : '–', T('Rekord', 'Best')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Gedrückt halten und in der Zone loslassen', 'Hold down and release inside the zone')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), W = N.wucht(ctx), erg = [], pegel = [], rek = N.best(ctx), drueber = N.rekord(ctx, () => W.ruf(V.pw / 2, V.ph * .62, N.ueber(), V.pw < 560 ? 24 : 38, N.satz().a));
      let i = 0, z = 'start', p = 0, halt = 0, punkte = 0, perfekt = 0, serie = 0, cam = 0, tonT = 0, laengste = 0, frueh = 0, spaet = 0;
      const melde = () => N.daten(feld, { zustand: z, druck: p.toFixed(1), mitte: plan[Math.min(i, ANZ - 1)].c.toFixed(1), zone: plan[Math.min(i, ANZ - 1)].hw.toFixed(1), nr: i + 1 });
      // Zehn Kammern über die ganze Bühne, die aktuelle ist ein breiter Kessel. Der Pegel zeigt den Druck, zwei helle Balken die Zone.
      const lage = { x: 0, b: 0, o: 0, h: 0 }, kammer = (V, k) => { const eng = V.pw < 560, br = eng ? 4 : 5.5, w = j => 1 + br * Math.max(0, 1 - Math.abs(j - cam)), ges = V.pw - (eng ? 24 : 72), lk = eng ? 5 : 13, e = (ges - lk * (ANZ - 1)) / (ANZ + br); let x = (V.pw - ges) / 2; for (let j = 0; j < k; j++) x += w(j) * e + lk; lage.x = x; lage.b = w(k) * e; lage.o = eng ? 34 : 30; lage.h = V.ph - lage.o - (eng ? 44 : 58); return lage; };
      const zeichne = V => {
        const g = V.g, S = N.satz(), ink = S.ink, eng = V.pw < 560; N.grund(V, W.t); g.setTransform(V.d, 0, 0, V.d, V.d * W.dx, V.d * W.dy);
        for (let k = 0; k < ANZ; k++) {
          const L = kammer(V, k), b = L.b, o = L.o, h = L.h, P = plan[k], jetzt = k === i, war = k < erg.length, stand = Math.min(100, war ? pegel[k] : jetzt ? p : 0), tot = war && erg[k] < 0, voll = war && erg[k] >= 100, za = o + h * (1 - Math.min(100, P.c + P.hw) / 100), zb = o + h * (1 - (P.c - P.hw) / 100), ys = o + h * (1 - stand / 100), rand = jetzt ? (eng ? 6 : 12) : eng ? 2 : 5;
          const eile = jetzt && z === 'halten' && !ctx.reduced ? Math.max(0, p - 45) / 55 : 0, x = L.x + Math.sin(W.t * 75) * eile * 4;
          g.fillStyle = S.d; g.fillRect(x - rand, o - rand, b + 2 * rand, h + 2 * rand); g.fillStyle = tot ? S.d : S.deep; g.fillRect(x, o, b, h);
          if (tot) { const r = Math.min(b * .3, 60), my = o + h / 2; g.strokeStyle = S.err; g.lineWidth = r * .42; g.beginPath(); g.moveTo(x + b / 2 - r, my - r); g.lineTo(x + b / 2 + r, my + r); g.moveTo(x + b / 2 + r, my - r); g.lineTo(x + b / 2 - r, my + r); g.stroke(); }
          else if (stand > 0) {
            g.save(); g.beginPath(); g.rect(x, o, b, h); g.clip(); g.fillStyle = voll ? S.b : war && !erg[k] ? CK.mix(S.deep, S.a, .35) : S.a; g.fillRect(x, ys, b, h);
            if (jetzt && z !== 'zeigen' && !ctx.reduced) { const bl = g.fillStyle === S.b ? S.a : S.b; for (let j = 0; j < 12; j++) { const f = (W.t * (.4 + N.hs(j) * .6 + eile) + N.hs(j + 9)) % 1, Y = o + h - f * (o + h - ys); N.scheibe(g, bl, x + b * (.06 + .88 * N.hs(j * 3)), Y, Math.min((3 + 8 * N.hs(j + 4)) * (eng ? .6 : 1), Y - ys)); } }
            g.fillStyle = '#FFFFFF'; if (jetzt) g.fillRect(x, ys, b, 4); g.restore(); // glatte Kante: sie zählt
          }
          if (K.nebel < 100 && jetzt && z !== 'zeigen') { const nh = h * (1 - K.nebel / 100); g.save(); g.beginPath(); g.rect(x, o, b, nh); g.clip(); g.fillStyle = S.d; g.fillRect(x, o, b, nh); for (let j = -2; j < 14; j++) N.platte(g, S.k === S.d ? CK.mix(S.d, S.deep, .6) : S.k, x + j * 60, o, 26, nh, nh * .5); g.restore(); } // Schwer: der obere Teil ist verdeckt
          if (!tot) {
            g.globalAlpha = jetzt ? .3 : war ? .16 : 0; g.fillStyle = ink; if (g.globalAlpha) g.fillRect(x, za, b, zb - za); g.globalAlpha = 1;
            if (jetzt) { const v = eng ? 12 : 30; g.fillStyle = S.d; g.fillRect(x - v, za - 6, b + 2 * v, 10); g.fillRect(x - v, zb - 2, b + 2 * v, 10); g.fillStyle = ink === S.d ? '#FFFFFF' : ink; g.fillRect(x - v, za - 3, b + 2 * v, 5); g.fillRect(x - v, zb - 2, b + 2 * v, 5); } else if (war) { g.fillStyle = ink; g.fillRect(x, za - 1, b, 3); g.fillRect(x, zb - 1, b, 3); } if (jetzt && war) { const pa = o + h * (1 - (P.c + P.hw * .28) / 100); g.globalAlpha = .6; g.fillStyle = ink === S.d ? '#FFFFFF' : ink; g.fillRect(x, pa, b, h * P.hw * .56 / 100); g.globalAlpha = 1; g.fillStyle = S.d; g.fillRect(x, ys - 3, b, 6); } // nach dem Loslassen: wo „perfekt“ gelegen hätte
          }
          const uy = o + h + rand + (eng ? 18 : 24); if (war) N.wort(g, tot ? S.err : ink, tot ? '0' : num(erg[k]), x + b / 2, uy, jetzt ? (eng ? 24 : 34) : eng ? 14 : 24); else if (!jetzt) N.wort(g, CK.mix(S.deep, ink, .3), num(k + 1), x + b / 2, o + h - (eng ? 16 : 34), Math.min(b * .62, 50));
        }
        if (serie > 1 && z !== 'zeigen') { const L = kammer(V, i); N.wort(g, S.b, '×' + num(serie), L.x + L.b / 2, L.o + L.h + (eng ? 24 : 34), eng ? 24 : 34, 'center', S.d); }
        if (z !== 'start') N.strecke(V, eng ? 12 : 36, V.ph - 10, V.pw - (eng ? 24 : 72), 6, punkte, rek);
        W.draw(V, 8, V.pw - 8, 4); W.drueber(V);
      };
      const V = N.canvas(ctx, feld, zeichne);
      const ab = (pkt, platz) => {
        z = 'zeigen'; erg.push(pkt); pegel.push(p); const stark = platz ? .5 : Math.max(.12, pkt / 100), perf = pkt >= 100, zf = p < plan[i].c, richt = zf ? T('zu früh', 'too early') : T('zu spät', 'too late'); let text; if (!perf) zf ? frueh++ : spaet++;
        if (perf) { perfekt++; serie++; laengste = Math.max(laengste, serie); N.hop(ctx, 'k', Math.min(3, serie)); punkte += pkt + (serie - 1) * 10; N.gut(5 + serie); text = serie > 1 ? T(`Perfekt +${100 + (serie - 1) * 10}`, `Perfect +${100 + (serie - 1) * 10}`) : T('Perfekt +100', 'Perfect +100'); }
        else { serie = 0; punkte += pkt; text = platz ? T('Geplatzt', 'Burst') : pkt ? `+${pkt}, ${richt}` : richt[0].toUpperCase() + richt.slice(1); if (pkt) CK.sound('hit'); else CK.sound('error'); }
        N.puff(.7, .15 + stark * .3, platz ? 700 : 2600);
        const L = kammer(V, i), S = N.satz(), mx = L.x + L.b / 2, eng = V.pw < 560, ys = L.o + L.h * (1 - p / 100);
        W.ruf(mx, Math.max(L.o + L.h * .24, ys - 40), text, perf ? (eng ? 38 : 64) : eng ? 32 : 52, perf ? S.b : platz || !pkt ? S.err : '#FFFFFF');
        if (platz) { W.ruck(20); W.blitz(S.a, .7); for (let j = 0; j < 4; j++) W.splitter(L.x + L.b * (j + .5) / 4, L.o + L.h * .4, 16, eng ? 1 : 1.7, S.a, S.d, S.ink); }
        else if (pkt) { W.ruck(perf ? 7 : 3); W.splitter(mx, ys, perf ? 34 : 14, eng ? .9 : 1.4, S.a, S.b, S.ink, 700, 260); if (perf) W.ring(mx, ys, Math.min(L.b * .55, 210), S.b, 44, .32); }
        else { W.ruck(5); W.splitter(mx, ys, 6, 1, S.a, S.d); }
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
        const t = dt / 1000; cam += (i - cam) * (1 - Math.exp(-14 * t)); if (Math.abs(i - cam) < .002) cam = i;
        if (z === 'halten') { p = wert(); tonT -= t; if (tonT <= 0 && p < 100) { tonT = .07; N.ton(150 + p * 6, .06, 'sine', .14); } if (p >= 100) platzt(); melde(); }
        W.step(t); zeichne(V);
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
  const RUNEN = T(['KERN', 'ROHR', 'DRUCK', 'DRAHT', 'FUNKE', 'STAHL', 'HEBEL', 'NADEL', 'FEDER', 'BOLZEN', 'KOLBEN', 'VENTIL', 'MAGNET', 'KUPFER'], ['CORE', 'PIPE', 'STEEL', 'WHEEL', 'SPARK', 'VALVE', 'LATCH', 'CABLE', 'LEVER', 'COPPER', 'PISTON', 'MAGNET', 'WASHER', 'SOCKET']);
  CK.css(`
  .g-golem .nx-feld{min-height:430px;display:flex;flex-direction:column;touch-action:manipulation}
  .g-golem .lp{position:relative;z-index:1;display:flex;align-items:center;gap:14px;min-height:56px;padding:6px var(--pad);background:var(--dunkel);color:#fff;font:italic 800 17px/1 var(--ui)}
  .g-golem .leben{position:relative;flex:1;height:30px;margin-right:22px;background:#ffffff2b;transform:skewX(var(--s));overflow:hidden}
  .g-golem .leben i{display:block;height:100%;background:var(--acc);transform-origin:left;transition:transform .14s ease-out}.g-golem .leben s{position:absolute;top:0;bottom:0;width:4px;background:#fff;box-shadow:0 0 0 2px var(--dunkel)}
  .g-golem .herz{display:flex;gap:6px;transform:skewX(var(--s))}.g-golem .herz i{width:22px;height:30px;background:var(--acc);transition:scale .12s}.g-golem .herz .weg{background:#ffffff2b;scale:1 .4}
  .g-golem .buehne{position:relative;flex:1;min-height:240px;overflow:hidden}
  .g-golem .punkte{position:absolute;left:50%;top:50%;width:min(76%,440px);aspect-ratio:400/300;max-height:100%;transform:translate(-50%,-50%)}
  .g-golem .punkt{position:absolute;width:66px;height:66px;margin:-33px;border:9px solid #fff;border-radius:50%;padding:0;background:var(--dunkel);cursor:pointer;box-shadow:0 0 0 5px var(--dunkel);animation:golemda .12s cubic-bezier(.1,.9,.2,1)}
  .g-golem .punkt::before{content:"";position:absolute;inset:12px;background:var(--acc);transform:rotate(45deg)}
  .g-golem .punkt i{position:absolute;inset:-9px;border-radius:50%;border:5px solid #fff;box-shadow:0 0 0 3px var(--dunkel),inset 0 0 0 3px var(--dunkel);animation:golemring linear forwards}
  html:is([data-set=obsidian],[data-set=krakatau]) .g-golem .punkt{box-shadow:0 0 0 5px var(--dunkel),0 0 0 9px var(--zwei)}
  @keyframes golemda{from{scale:1.7;opacity:0}}
  @keyframes golemring{from{transform:scale(1.7)}to{transform:scale(.55)}}
  .g-golem .unten{position:relative;min-height:164px;display:grid;align-content:center;justify-items:center;gap:10px;padding:20px 12px 14px;text-align:center;background:var(--dunkel);color:#fff}
  .g-golem .ansage{font:italic 900 clamp(24px,2.6vw,36px)/1.15 var(--ui);font-stretch:108%;letter-spacing:-.02em}.g-golem .ansage[data-rest]{font-size:20px;font-weight:800;font-stretch:100%;letter-spacing:0}
  .g-golem .wort{display:flex;gap:6px;transform:skewX(var(--s));font:italic 900 34px/1 var(--ui)}.g-golem .wort span{display:grid;place-items:center;width:44px;height:46px;background:#ffffff2b;color:#fff;padding:0}.g-golem .wort .ok{background:var(--acc);color:var(--acci);margin:0;min-height:0;animation:golemda .1s}
  .g-golem .runen{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}
  .g-golem .runen button{width:56px;height:52px;background:#fff;color:#120A08;font-size:25px;font-weight:900;transform:skewX(var(--s))}.g-golem .runen button:not(.weg):hover{background:var(--acc);color:var(--acci)}
  .g-golem .runen button.weg{opacity:.22;scale:.86}
  .g-golem .unten .schild{min-width:min(320px,80vw);min-height:68px;font-size:26px;font-weight:900;background:#ffffff2b;color:#fff;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}.g-golem .unten .schild.an{background:var(--acc);color:var(--acci)}
  .g-golem .frist{position:absolute;left:0;right:0;top:0;height:10px;overflow:hidden;background:#ffffff2b}.g-golem .frist i{display:block;height:100%;background:var(--acc);transform-origin:left}
  @media(max-width:480px){.g-golem .lp{gap:9px;font-size:15px}.g-golem .leben{margin-right:6px}.g-golem .herz{gap:4px}.g-golem .herz i{width:15px}.g-golem .wort span{width:38px}}
  @media(max-height:480px){.g-golem .nx-feld{min-height:min(300px,calc(100dvh - 80px))}.g-golem .lp{min-height:34px;padding-block:2px}.g-golem :is(.leben,.herz i){height:18px}.g-golem .buehne{min-height:110px}.g-golem .unten{min-height:104px;gap:4px;padding:12px 6px 4px}.g-golem .wort{font-size:22px}.g-golem .wort span{height:28px;width:30px}.g-golem .runen button{height:44px}.g-golem .unten .schild{min-height:46px;font-size:20px}}`);
  // Ein Block aus 5 × 4 Steinen vor einem Kern. Abgebaut wird von der Mitte nach außen, so liegt der Kern immer weiter frei.
  const TEILE = [7, 12, 6, 13, 11, 8, 2, 17, 5, 14, 16, 3, 10, 9, 1, 18, 15, 4, 0, 19], ZE = 66, OX = 35, OY = 18; // Reihenfolge, Größe, Lage in 400 × 300
  CK.game({
    id: 'golem', key: '', name: T('Zerlegen', 'Dismantle'), group: 'click', desc: T('Drei Angriffe, ein Gegner', 'Three attacks, one opponent'), scoreLabel: T('Punkte', 'Points'),
    how: T('Triff die markierten Stellen, tippe das Kennwort und schirm dich erst ab, wenn die Backen die Farbe wechseln. So zerlegst du den Block Stück für Stück.', 'Hit the marked spots, type the code word and shield yourself only when the jaws change colour. That takes the block apart piece by piece.'),
    icon: I_GOLEM, isNew: true, tags: ['boss', 'action', 'mix'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1500, 1400, 1250), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { h: 5, frist: 1900, wort: 9000, schlag: 900, sp: 8, dm: 21 }, mittel: { h: 4, frist: 1450, wort: 6500, schlag: 680, sp: 9, dm: 18 }, schwer: { h: 3, frist: 1100, wort: 4800, schlag: 520, sp: 10, dm: 16 } }[ctx.opts.stufe], MAX = 1000;
      ctx.el.innerHTML = `<div class="nx-feld"><div class="lp"><span>${T('Block', 'Block')}</span><div class="leben" role="img" aria-label="${T('Rest des Blocks', 'Block left')}"><i></i></div><span>${T('Leben', 'Lives')}</span><div class="herz" role="img" aria-label="${T('Deine Leben', 'Your lives')}">${'<i></i>'.repeat(K.h)}</div></div><div class="buehne"><div class="punkte"></div></div><div class="unten"><div class="frist" hidden><i></i></div><div class="inhalt"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), buehne = $('.buehne', feld), punkte = $('.punkte', feld), inhalt = $('.inhalt', feld), balken = $('.leben i', feld), frist = $('.frist', feld), W = N.wucht(ctx), rek = N.best(ctx);
      if (rek && rek < 1000) balken.after(h(`<s style="left:${100 - rek / 10}%"></s>`)); // Marke: so weit kam dein Rekord
      const drueber = N.rekord(ctx, () => W.ruf(200, 60, N.ueber(), 30, N.satz().a));
      inhalt.style.cssText = 'display:grid;justify-items:center;gap:8px'; inhalt.innerHTML = `<p class="ansage">${T('Gleich geht es los.', 'Starting now.')}</p>`;
      let lp = MAX, herz = K.h, phase = 'start', runde = 0, t0 = 0, ende = false, treffer = 0, daneben = 0, pariert = 0, worte = 0, frame = null, vorrat = [], lange = false;
      const melde = o => N.daten(feld, { zustand: ende ? 'ende' : phase, lp, herzen: herz, ...o }), tempo = () => Math.pow(.88, Math.floor(runde / 3));
      const uhrAn = (ms, fn) => { if (frame) frame(); frist.hidden = false; const i = $('i', frist); let l = performance.now(), weg = 0; frame = ctx.frame(() => { const n = performance.now(); if (n - l < 400) weg += n - l; l = n; const r = 1 - weg / ms; i.style.transform = `scaleX(${Math.max(0, r)})`; if (r <= 0) { frist.hidden = true; fn(); return false; } }); };
      const uhrAus = () => { if (frame) frame(); frame = null; frist.hidden = true; };
      const wuerfel = TEILE.map((n, i) => ({ s: n % 5, z: n / 5 | 0, i, f: [0, 1, 0, 2][(n % 5 + (n / 5 | 0) * 3) % 4], w: 0, ab: false, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, a: 1 })); let backe = 0, serie = 0, besteS = 0, schnell = 0, grund = '';
      const male = (V, dt) => {
        const g = V.g, t = dt / 1000, S = N.satz(); W.step(t); N.grund(V, W.t); const mb = Math.min(V.pw * .76, 440, V.ph * 4 / 3) / 400; V.s = mb; V.ox = V.pw / 2 - 200 * mb; V.oy = V.ph / 2 - 150 * mb; const k = V.d * mb; g.setTransform(k, 0, 0, k, V.d * (V.ox + W.dx), V.d * (V.oy + W.dy));
        const kl = buehne.classList, zu = kl.contains('haut') ? 1 : kl.contains('holt') ? -1 : 0; backe += (zu - backe) * Math.min(1, dt / (zu > 0 ? 45 : 110));
        const an = kl.contains('blitz'), links = -V.ox / mb - 30, o = -V.oy / mb - 20, u = 300 - o, zahn = (u - o) / 7, zitter = backe < -.3 && !ctx.reduced ? Math.sin(W.t * 70) * 2.4 : 0;
        // Backen mit Zähnen: sie füllen die Bühne von beiden Seiten und wechseln vor dem Schlag die Farbe
        for (let s = -1; s < 2; s += 2) {
          const rein = backe * (backe > 0 ? 24 : 26) + zitter, spitze = s < 0 ? -6 + rein : 406 - rein, tief = spitze + s * 30, aussen = V.ox > 150 ? tief + s * 118 : s < 0 ? links : 400 - links;
          for (let e = 1; e >= 0; e--) { const v = e ? -s * 9 : 0; g.fillStyle = e ? (an ? S.d : S.k === S.d ? S.da : S.a) : an ? S.a : S.k; g.beginPath(); g.moveTo(aussen, o); g.lineTo(tief + v, o); for (let i = 0; i < 7; i++) { g.lineTo(spitze + v, o + zahn * (i + .5)); g.lineTo(tief + v, o + zahn * (i + 1)); } g.lineTo(aussen, u); g.fill(); }
          if (V.ox > 150) for (let i = 0; i < 2; i++) { const X = tief + s * (52 + i * 36); g.fillStyle = an ? S.d : CK.mix(S.k, S.bg, .22); g.fillRect(X - 7, o, 14, u - o); }
        }
        // Kern: liegt frei, sobald vorne Steine fehlen, und schlägt schneller, je weniger übrig ist
        if (!(ende && !lp)) { const q = ctx.reduced ? 0 : Math.max(0, Math.sin(W.t * (4 + 8 * (1 - lp / MAX)))) * 7, r = 56 + q; g.fillStyle = S.d; g.fillRect(OX, OY, ZE * 5, ZE * 4); g.fillStyle = S.a; g.beginPath(); g.moveTo(200, 150 - r); g.lineTo(200 + r, 150); g.lineTo(200, 150 + r); g.lineTo(200 - r, 150); g.fill(); g.fillStyle = S.d; g.beginPath(); g.moveTo(200, 150 - r * .55); g.lineTo(200 + r * .55, 150); g.lineTo(200, 150 + r * .55); g.lineTo(200 - r * .55, 150); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(193, 143, 14, 14); }
        for (const w of wuerfel) if (!w.ab) { const st = ctx.reduced ? 0 : w.w * 6, X = OX + w.s * ZE + st, Y = OY + w.z * ZE + st, G = ZE - 2 - st * 2; g.fillStyle = CK.mix(S.f[w.f], '#FFFFFF', w.w * .85); g.fillRect(X + 1, Y + 1, G, G); g.fillStyle = S.d; g.fillRect(X + 1, Y + 1 + G * .82, G, G * .18); if (S.f[w.f] === S.d) { g.fillStyle = CK.mix(S.d, S.bg, .35); g.fillRect(X + 1, Y + 1 + G * .82, G, G * .18); } w.w = Math.max(0, w.w - dt / 220); }
        for (const w of wuerfel) if (w.ab && w.a > 0) { w.vy += 900 * t; w.x += w.vx * t; w.y += w.vy * t; w.r += w.vr * t; w.a = Math.max(0, w.a - t * 1.1); g.save(); g.translate(w.x, w.y); g.rotate(w.r); const G = ZE - 4; g.fillStyle = S.f[w.f]; g.fillRect(-G / 2, -G / 2, G, G); g.fillStyle = S.d; g.fillRect(-G / 2, G * .32, G, G * .18); g.restore(); }
        if (serie > 2 && !ende) { const gr = V.ox > 150 ? 84 : 44; N.wort(g, S.a, '×' + num(serie), V.ox > 150 ? (links - 130) / 2 : 200, V.ox > 150 ? 150 : o + 52, gr * (1 + W.puls * .3), 'center', S.d); }
        W.draw(V, links + 40, 360 - links, o + 24); 
        // Rekord mit Zeitbonus: wie lange du mit deinen jetzigen Leben noch Zeit hast, um ihn zu schlagen
        const not = rek - 1000 - herz * 100, frei = 75 - not / 6 - (performance.now() - t0) / 1000; if (not > 0 && frei > 0 && !ende && phase !== 'start') { V.los(); N.wort(g, '#FFFFFF', T(`Rekord: noch ${num(Math.ceil(frei))} s`, `Record: ${num(Math.ceil(frei))} s left`), 16, 22, V.pw < 560 ? 16 : 20, 'left', S.d); }
        W.drueber(V); return true;
      };
      const Z = N.tisch(ctx, buehne, male); Z.weck();
      // Trifft ein Element: die nächsten Steine werden kurz hell.
      const treffen = el => { const r = el.getBoundingClientRect(), a = buehne.getBoundingClientRect(), V = Z.V, x = (r.left + r.width / 2 - a.left - V.ox) / V.s, y = Math.min(270, (r.top + r.height / 2 - a.top - V.oy) / V.s); for (const w of wuerfel) { const d = Math.hypot(OX + (w.s + .5) * ZE - x, OY + (w.z + .5) * ZE - y); w.w = Math.max(w.w, Math.min(1, 1.1 - d / 95)); } W.splitter(x, y, 14, 1.1, N.satz().a, '#FFFFFF', N.satz().d); W.ring(x, y, 74, '#FFFFFF', 22); };
      // Serie: Stellen, fehlerfreie Kennwörter und Schläge ohne Patzer dazwischen
      const reihe = () => { serie++; besteS = Math.max(besteS, serie); W.stoss(); if (serie % 5 === 0) N.ton(N.leiter(Math.min(16, 7 + serie / 5)), .2, 'sine', .25, 0, .06); };
      const abbau = () => wuerfel.forEach((w, n) => { if (w.ab || n >= Math.floor((1 - lp / MAX) * wuerfel.length + 1e-6)) return; w.ab = true; w.x = OX + (w.s + .5) * ZE; w.y = OY + (w.z + .5) * ZE; w.vx = (w.s - 2) * 60 + schmuck(-40, 40); w.vy = schmuck(-240, -140); w.vr = schmuck(-5, 5); if (ctx.reduced) w.a = 0; else W.splitter(w.x, w.y, 8, 1, N.satz().f[w.f], N.satz().d); });
      const schluss = sieg => {
        ende = true; uhrAus(); punkte.replaceChildren(); phase = 'ende'; const s = (performance.now() - t0) / 1000, bonus = sieg ? herz * 100 + Math.max(0, Math.round((75 - s) * 6)) : 0; melde();
        inhalt.innerHTML = `<p class="ansage">${sieg ? T(`Zerlegt. +${num(bonus)} Bonus`, `Taken apart. +${num(bonus)} bonus`) : T('Kein Leben mehr übrig.', 'No lives left.')}</p>${sieg ? '' : `<p class="ansage" data-rest>${grund[0].toUpperCase() + grund.slice(1)}</p>`}`;
        W.schluss(sieg ? T('Zerlegt', 'Dismantled') : T('Zerquetscht', 'Crushed'), sieg); W.ruck(18); if (sieg) for (let j = 0; j < 5; j++) W.splitter(60 + j * 70, 150, 22, 1.5, N.satz().f[0], N.satz().f[1], N.satz().d);
        if (sieg) { CK.sound('win'); N.puff(1, .5, 500); } else CK.sound('error');
        ctx.after(() => ctx.finish({ score: MAX - lp + bonus, note: sieg ? T(`Ganz zerlegt. Bonus: ${num(herz * 100)} für Leben, ${num(bonus - herz * 100)} für Tempo.`, `Fully dismantled. Bonus: ${num(herz * 100)} for lives, ${num(bonus - herz * 100)} for speed.`) : T(`Letztes Leben verloren: ${grund} ${num(lp / 10)} % des Blocks blieben übrig.`, `Last life lost: ${grund} ${num(lp / 10)} % of the block was left.`), facts: [[T('Stellen getroffen', 'Spots hit'), num(treffer)], [T('Kennwörter', 'Code words'), num(worte)], [T('Schläge abgeschirmt', 'Strikes shielded'), num(pariert)], [T('Zeit', 'Time'), num(s, 1) + ' s'], [T('Beste Serie', 'Best streak'), num(besteS)], ...(schnell ? [[T('Schnellste Abschirmung', 'Fastest shield'), num(schnell) + ' ms']] : [])] }), 1300);
      };
      const schaden = (n, el) => { const vor = lp; lp = Math.max(0, lp - n); W.ruck(Math.min(11, 2 + n / 12)); if (el) { const r = el.getBoundingClientRect(), a = buehne.getBoundingClientRect(), V = Z.V; W.ruf((r.left + r.width / 2 - a.left - V.ox) / V.s, Math.min(230, (r.top + r.height / 2 - a.top - V.oy) / V.s - 20), '+' + num(vor - lp), n > 40 ? 54 : 32); } balken.style.transform = `scaleX(${lp / MAX})`; if (el) treffen(el); abbau(); melde(); drueber(MAX - lp); if (!lp) { schluss(true); return true; } return false; };
      const autsch = g => { grund = g; herz--; daneben++; const hz = feld.querySelectorAll('.herz i')[herz]; hz?.classList.add('weg'); CK.fx.pop(hz, 6); serie = 0; W.ruck(16); W.blitz(N.satz().d, .75); CK.sound('error'); N.puff(.35, .45, 500); melde(); if (herz <= 0) { schluss(false); return true; } return false; };
      const weiter = ms => { uhrAus(); phase = 'pause'; buehne.classList.remove('holt', 'haut', 'blitz'); melde(); N.warte(ctx, () => { if (!ende) [klick, runen, schild][runde++ % 3](); }, ms); };

      const ORTE = [[50, 22], [26, 46], [74, 46], [50, 57], [13, 74], [87, 74], [38, 88], [62, 88], [37, 60], [63, 60]];
      const klick = () => {
        phase = 'klick'; let n = 0, weg = 0, letzt = -1; inhalt.innerHTML = `<p class="ansage">${T('Triff die markierten Stellen', 'Hit the marked spots')}</p><p class="ansage" data-rest></p>`; melde();
        const neu = () => {
          if (ende || phase !== 'klick') return; if (n >= K.sp) return weiter(500);
          n++; $('[data-rest]', inhalt).textContent = `${n}/${K.sp}` + (weg ? T(`, ${weg} verpasst`, `, ${weg} missed`) : ''); let i; do i = CK.rnd(0, ORTE.length - 1); while (i === letzt); letzt = i;
          const ms = K.frist * tempo(), b = h(`<button class="punkt" type="button" aria-label="${T('Stelle', 'Spot')}" style="left:${ORTE[i][0]}%;top:${ORTE[i][1]}%"><i style="animation-duration:${ms}ms"></i></button>`); let ab = false; punkte.append(b); if (N.isTouch() === false && document.activeElement?.closest?.('.punkte')) b.focus();
          const tr = () => { if (ab || ende) return; ab = true; treffer++; CK.sound('hit'); N.gut(n); reihe(); const tot = schaden(K.dm, b); b.remove(); if (!tot) N.warte(ctx, neu, 130); };
          ctx.on(b, 'pointerdown', e => { if (!e.button) tr(); }); ctx.on(b, 'click', e => { if (e.detail === 0) tr(); });
          N.warte(ctx, () => { if (ab || ende) return; ab = true; const r = b.getBoundingClientRect(), a = buehne.getBoundingClientRect(), v = Z.V; b.remove(); weg++; serie = 0; W.ruf((r.left + r.width / 2 - a.left - v.ox) / v.s, Math.min(250, (r.top + r.height / 2 - a.top - v.oy) / v.s), weg < 3 ? T(`Verpasst ${weg}/3`, `Missed ${weg}/3`) : weg > 3 ? T('Verpasst', 'Missed') : T('Dritte verpasst, −1 Leben', 'Third miss, −1 life'), 24); CK.sound('click'); if (weg === 3 && autsch(T('drei Stellen verpasst.', 'three spots missed.'))) return; neu(); }, ms);
        }; neu();
      };
      const runen = () => {
        phase = 'runen'; let k = 0, fehler = 0; if (!vorrat.length || lange !== runde > 2) vorrat = CK.shuffle(RUNEN.filter(w => (lange = runde > 2) ? w.length > 4 : w.length < 6)); const wort = vorrat.pop();
        inhalt.innerHTML = `<div class="wort" aria-label="${wort}">${[...wort].map(c => `<span>${c}</span>`).join('')}</div><div class="runen">${CK.shuffle([...wort]).map(c => `<button type="button" class="taste" data-c="${c}">${c}</button>`).join('')}</div>`; melde({ wort });
        const z = [...inhalt.querySelectorAll('.wort span')], box = $('.runen', inhalt);
        const c = (t, b) => {
          if (phase !== 'runen' || ende) return; if (t !== wort[k]) { fehler++; serie = 0; CK.sound('error'); W.ruck(4); CK.fx.nein(b || box); return; }
          z[k].classList.add('ok'); CK.fx.pop(z[k], 2); (b || box.querySelector(`[data-c="${t}"]:not(.weg)`))?.classList.add('weg'); k++; N.gut(k + 2); if (k < wort.length) return;
          worte++; if (!fehler) reihe(); if (!schaden(K.dm * 6 + (fehler ? 0 : 20), $('.wort', inhalt))) weiter(600);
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
          else if (ph === 'jetzt') { ph = 'aus'; pariert++; const ms = Math.round(performance.now() - seit); schnell = Math.min(schnell || ms, ms); reihe(); an.textContent = T(`Abgeschirmt nach ${num(ms)} ms`, `Shielded after ${num(ms)} ms`); buehne.classList.remove('holt', 'blitz'); buehne.classList.add('haut'); kn.classList.remove('jetzt', 'an'); melde({ schlag: 'aus' }); N.ton(900, .3, 'triangle', .3, 1500); if (!schaden(K.dm * 4, kn)) N.warte(ctx, neu, 700); }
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
      N.los(ctx, feld, { icon: I_GOLEM, text: T('Klicken, tippen, abschirmen. Die Aufgabe wechselt laufend.', 'Click, type, shield. The task keeps changing.'), fn() { t0 = performance.now(); weiter(500); } });
    }
  });

  /* ================= Abpraller ================= */
  const I_BRECHER = '<path d="M5 8h11v7H5zM19 8h11v7H19zM33 8h10v7H33zM12 18h11v7H12z"/><circle cx="30" cy="30" r="3"/><path d="M12 41h22"/>';
  // . leer, 1 Block, 2 harter Block (zwei Treffer), g Block mit Punkt (reißt Nachbarn mit), b Breiter, m Mehr Bälle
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
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), W = N.wucht(ctx), spur = Array.from({ length: 48 }, () => ({ x: 0, y: 0, l: 0 })); let sp = 0, fl = 0, steine = [], baelle = [], gaben = [], wand = 0, leben = K.h, punkte = 0, kombo = 0, maxK = 0, weg = 0, zeit = 0, still = 0, breitBis = 0, z = 'start', px, taste = 0, LW, LH, BW, BH, warte = 0, zugaben = 0, grund = ''; const rek = N.best(ctx), drueber = N.rekord(ctx, () => W.ruf(LW / 2, LH * .5, N.ueber(), 32, N.satz().a)), zaehle = n => { punkte += n; set('p', num(punkte)); drueber(punkte); if (rek && punkte > rek) set('r', num(punkte)); };
      const brettB = () => K.b * (zeit < breitBis ? 1.45 : 1), PY = () => LH - 26;
      const bau = () => { BW = (LW - 16) / SP; BH = Math.min(26, LH * .055); steine = []; KARTEN[wand].forEach((r, y) => [...r].forEach((t, x) => { if (t !== '.') steine.push({ x: 8 + x * BW, y: 34 + y * BH, t, r: y, hp: t === '2' ? 2 : 1, z: 0 }); })); };
      const breiter = (g, x, y) => { g.fillRect(x - 11, y - 2, 22, 4); g.fillRect(x - 11, y - 6, 4, 12); g.fillRect(x + 7, y - 6, 4, 12); }, mehr = (g, f, x, y) => { for (let d = -9; d < 10; d += 9) N.scheibe(g, f, x + d, y, 3.4); };
      const kugeln = (x, b, ho) => { const g = V.g, S = N.satz(), n = Math.max(K.h, leben), r = Math.min(b * .1, ho * .3 / n, 20), gr = Math.min(b * .1, 24); for (let i = 0; i < n; i++) { const y = ho * .3 + (i - (n - 1) / 2) * r * 2.6; if (i < leben) N.scheibe(g, S.ink, x, y, r); else N.kranz(g, N.leise(), x, y, r - 2, 4); }
        for (let i = 0; i < 3; i++) { const B = Math.min(b * .5, 150), y = ho * .74 + (1 - i) * 30; N.platte(g, i < wand ? S.a : i === wand ? S.ink : N.leise(), x - B / 2, y, B, 22); } N.wort(g, S.ink, T(`Wand ${wand + 1}`, `Wall ${wand + 1}`), x, ho * .74 + 78, gr); };
      const faktor = (x, b, ho) => { const g = V.g, S = N.satz(), m = mult(), gr = Math.min(b * .42, 150); N.wort(g, m > 1 ? S.a : S.ink, '×' + m, x, ho * .42, gr * (1 + W.puls * .16), 'center', m > 1 ? S.d : ''); const B = Math.min(b * .62, 180), e = B / 5; for (let i = 0; i < 5; i++) N.platte(g, i < kombo % 5 ? S.a : N.leise(), x - B / 2 + i * e, ho * .42 + gr * .62, e - 5, 20); N.wort(g, S.ink, T('Faktor', 'multiplier'), x, ho * .42 + gr * .62 + 46, Math.min(b * .1, 24)); };
      const zeichne = V => {
        const g = V.g, S = N.satz(); N.grund(V, W.t); V.welt(); g.translate(W.dx, W.dy);
        if (V.ox < 130 && z !== 'start') N.wort(g, S.deep, '×' + mult(), LW / 2, LH * .62, 150 * (1 + W.puls * .1));
        // Reihen in kräftigen Farben. Zeichen sagen, was ein Block kann: Punkt reißt Nachbarn mit, dicker Rahmen hält zwei Treffer aus, Pfeil und drei Kugeln geben etwas ab
        for (const s of steine) {
          const c = s.r % 3, f = S.f[c], fi = S.fi[c], st = s.z * 2.4, x = s.x + 1.5 + st, y = s.y + 1.5 + st - s.z * 3, b = BW - 3 - 2 * st, ho = BH - 3 - 2 * st, mx = s.x + BW / 2, my = s.y + BH / 2; g.fillStyle = s.z > .4 ? '#FFFFFF' : f; g.fillRect(x, y, b, ho);
          if (s.t === '2') { if (s.hp === 2) { g.strokeStyle = CK.mix(f, fi, .8); g.lineWidth = 4; g.strokeRect(x + 4.5, y + 4.5, b - 9, ho - 9); } else { g.strokeStyle = fi; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + b * .2, y); g.lineTo(x + b * .42, y + ho * .55); g.lineTo(x + b * .34, y + ho); g.moveTo(x + b * .42, y + ho * .55); g.lineTo(x + b * .74, y + ho * .3); g.lineTo(x + b * .86, y + ho); g.stroke(); } }
          else if (s.t === 'g') N.scheibe(g, fi, mx, my, BH * .24); else if (s.t !== '1') { g.fillStyle = fi; s.t === 'b' ? breiter(g, mx, my) : mehr(g, fi, mx, my); }
        }
        for (const q of gaben) { N.platte(g, S.d, q.x - 25, q.y - 9, 46, 24); N.platte(g, '#FFFFFF', q.x - 23, q.y - 13, 46, 24); g.fillStyle = '#120A08'; q.t === 'b' ? breiter(g, q.x, q.y - 1) : mehr(g, '#120A08', q.x, q.y - 1); }
        for (const q of spur) if (q.l > 0) N.scheibe(g, S.a, q.x, q.y, 7 * q.l);
        const b = brettB(), tief = fl * 5, bx = px - b / 2, by = PY() + tief; N.platte(g, S.k, bx - 6, by + 5, b, 12, 5); N.platte(g, fl > .5 ? '#FFFFFF' : S.f[1], bx - 2, by, b, 12, 5); if (zeit < breitBis) { g.fillStyle = S.a; g.fillRect(bx, by + 19, b * Math.min(1, (breitBis - zeit) / 9), 4); }
        for (const k of baelle) { N.scheibe(g, S.d, k.x, k.y, 8.5); if (S.d !== S.ink) N.scheibe(g, S.ink, k.x, k.y, 7); }
        if (z !== 'start') N.strecke(V, 6, LH - 6, LW - 12, 4, punkte, rek);
        W.draw(V, 6, LW - 6, 4); N.fluegel(V, faktor, kugeln); W.drueber(V);
      };
      const V = N.canvas(ctx, feld, zeichne); V.flaeche(230000, .72, 1.35); LW = V.lw; LH = V.lh; px = LW / 2; bau();
      const mult = () => 1 + Math.floor(kombo / 5), melde = () => N.daten(feld, { zustand: z, brett: (px / LW).toFixed(3), ball: baelle.length ? (baelle.reduce((a, k) => k.vy > 0 && k.y > a.y ? k : a, { y: -1, x: baelle[0].x }).x / LW).toFixed(3) : '', steine: steine.length, leben, wand: wand + 1, punkte });
      const neuBall = () => { warte = .7; kombo = 0; baelle = [{ x: px, y: PY() - 9, vx: 0, vy: 0, v: K.v * (1 + wand * .08), klebt: true, w: zw(-.45, .45) }]; };
      const treffer = (s, tief = 0) => {
        if (s.weg) return; s.hp--; still = 0; const mx = s.x + BW / 2, my = s.y + BH / 2;
        if (s.hp > 0) { s.z = 1; W.ruck(1.6); W.splitter(mx, my, 4, .6, N.satz().f[s.r % 3], N.satz().d); N.ton(210, .08, 'square', .14, 150); zaehle(5); return; }
        const m0 = mult(), S = N.satz(); s.weg = true; weg++; kombo++; W.splitter(mx, my, s.t === 'g' ? 16 : 7, s.t === 'g' ? 1.1 : .8, S.f[s.r % 3], S.f[s.r % 3], s.t === 'g' ? '#FFFFFF' : S.f[s.r % 3]); W.ruck(s.t === 'g' ? 6 : 1.8); if (s.t === 'g') W.ring(mx, my, BW * 1.7, '#FFFFFF', 26); if (mult() > m0) { N.hop(ctx, 'p', 2); W.stoss(); W.ruf(mx, my + 20, '×' + mult(), 40, S.a); } CK.hitze?.gut(); maxK = Math.max(maxK, kombo); zaehle(10 * mult()); N.ton(N.leiter(Math.min(2 + kombo, 16)), .1, 'triangle', .28);
        if (s.t === 'g') { N.puff(.4, .35, 800); const hier = wand; ctx.after(() => { if (wand !== hier) return; for (const n of steine.slice()) if (!n.weg && Math.abs(n.x - s.x) < BW * 1.5 && Math.abs(n.y - s.y) < BH * 1.5) treffer(n, tief + 1); steine = steine.filter(q => !q.weg); }, 90); }
        if (s.t === 'b' || s.t === 'm') gaben.push({ x: mx, y: my, t: s.t });
      };
      const fertig = sieg => { const uebrig = steine.length; z = 'ende'; W.schluss(sieg ? T('Alles weg', 'All clear') : grund, sieg); if (sieg) for (let j = 1; j < 5; j++) W.splitter(LW * j / 5, LH * .4, 24, 1.4, N.satz().a, '#FFFFFF', N.satz().d); melde(); if (sieg) { zaehle(300 + leben * 200); CK.sound('win'); } ctx.after(() => ctx.finish({ score: punkte, note: sieg ? T(`Alle drei Wände abgeräumt. Übrige Kugeln: ${leben}, das gibt ${num(leben * 200)} Punkte.`, `All three walls cleared. Balls left: ${leben}, worth ${num(leben * 200)} points.`) : `${grund}. ${uebrig === 1 ? T('Ein Block stand noch.', 'One block was left.') : T(`In Wand ${wand + 1} standen noch ${num(uebrig)} Blöcke.`, `${num(uebrig)} blocks were left in wall ${wand + 1}.`)}`, facts: [[T('Blöcke', 'Blocks'), num(weg)], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Wände', 'Walls'), `${sieg ? 3 : wand}/3`], [T('Zugaben gefangen', 'Extras caught'), num(zugaben)], [T('Spielzeit', 'Time'), num(zeit) + ' s']] }), 900); };
      const teil = t => {
        const b2 = brettB() / 2;
        for (const k of baelle) {
          if (k.klebt) { k.x = px; k.y = PY() - 9; if (warte <= 0) { k.klebt = false; k.vx = Math.sin(k.w) * k.v; k.vy = -Math.cos(k.w) * k.v; CK.sound('click'); } continue; }
          k.x += k.vx * t; k.y += k.vy * t;
          if (k.x < 8) { k.x = 8; k.vx = Math.abs(k.vx); } if (k.x > LW - 8) { k.x = LW - 8; k.vx = -Math.abs(k.vx); } if (k.y < 8) { k.y = 8; k.vy = Math.abs(k.vy); }
          if (k.vy > 0 && k.y > PY() - 7 && k.y < PY() + 12 && Math.abs(k.x - px) < b2 + 7) { const w = klemm((k.x - px) / b2, -1, 1) * 1.05; k.v = Math.min(K.v * 1.6, k.v * 1.012); k.vx = Math.sin(w) * k.v; k.vy = -Math.cos(w) * k.v; k.y = PY() - 7; fl = 1; W.splitter(k.x, PY(), 3, .5, N.satz().a, '#FFFFFF'); kombo = kombo >> 1; N.ton(330, .07, 'sine', .25, 240); }
          for (const s of steine) { if (s.weg) continue; const nx = klemm(k.x, s.x, s.x + BW), ny = klemm(k.y, s.y, s.y + BH), dx = k.x - nx, dy = k.y - ny; if (dx * dx + dy * dy > 49) continue; const ux = BW / 2 + 7 - Math.abs(k.x - s.x - BW / 2), uy = BH / 2 + 7 - Math.abs(k.y - s.y - BH / 2); if (ux < uy) k.vx = Math.abs(k.vx) * Math.sign(k.x - s.x - BW / 2 || 1); else k.vy = Math.abs(k.vy) * Math.sign(k.y - s.y - BH / 2 || 1); if (Math.abs(k.vy) < k.v * .18) { k.vy = k.v * .18 * (Math.sign(k.vy) || 1); } treffer(s); break; }
        }
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; warte -= t; W.step(t); fl = Math.max(0, fl - t * 9); for (const s of steine) if (s.z > 0) s.z = Math.max(0, s.z - t * 7);
        for (const q of spur) q.l -= t * 4.5; if (z === 'spiel') for (const k of baelle) if (!k.klebt) { const q = spur[sp = (sp + 1) % spur.length]; q.x = k.x; q.y = k.y; q.l = 1; }
        if (taste) px += taste * 520 * t; px = klemm(px, brettB() / 2, LW - brettB() / 2);
        if (z === 'spiel') {
          const n = Math.ceil(dt / 6); for (let i = 0; i < n; i++) teil(t / n); steine = steine.filter(s => !s.weg); still += t;
          if (still > 4.5 && steine.length && steine.length < 7 && !baelle[0]?.klebt) { still = 2.5; steine[0].hp = 1; treffer(steine[0]); } // Letzte Steine zerfallen, damit keine Leerlaufzeit entsteht.
          for (const q of gaben) { q.y += 130 * t; if (q.y > PY() - 10 && q.y < PY() + 14 && Math.abs(q.x - px) < brettB() / 2 + 14) { q.weg = true; CK.sound('hit'); zugaben++; W.ring(q.x, q.y, 40, '#FFFFFF', 12); zaehle(25); if (q.t === 'b') { breitBis = zeit + 9; W.ruf(px, PY() - 34, T('Breiter', 'Wider'), 30); } else { W.ruf(px, PY() - 34, T('Drei Kugeln', 'Three balls'), 30); const k = baelle.find(x => !x.klebt); if (k) for (const w of [-.45, .45]) { const a = Math.atan2(k.vy, k.vx) + w; baelle.push({ ...k, vx: Math.cos(a) * k.v, vy: Math.sin(a) * k.v }); } } } }
          gaben = gaben.filter(q => !q.weg && q.y < LH + 20); const raus = baelle.find(k => k.y >= LH + 8); baelle = baelle.filter(k => k.y < LH + 8);
          if (!steine.length) { wand++; gaben = []; if (wand > 2) { wand = 2; fertig(true); } else { zaehle(300); CK.sound('win'); set('w', `${wand + 1}/3`); bau(); neuBall(); W.ruck(9); W.ruf(LW / 2, LH * .62, T(`Wand ${wand + 1}, +300`, `Wall ${wand + 1}, +300`), 44, N.satz().a); } }
          else if (!baelle.length) { leben--; set('l', leben); N.hop(ctx, 'l', 3); if (raus) W.ring(raus.x, LH - 8, 60, N.satz().err, 16); W.ruck(13); W.blitz(N.satz().d, .6); W.splitter(px, LH - 6, 26, 1.2, N.satz().ink, N.satz().a, '#FFFFFF', 700, 260); if (leben) W.ruf(LW / 2, LH * .62, leben === 1 ? T('Letzte Kugel', 'Last ball') : T(`Noch ${leben} Kugeln`, `${leben} balls left`), 40); CK.sound('error'); N.puff(.3, .3, 700); if (leben) neuBall(); else { grund = raus && raus.x < px ? T('Links am Balken vorbei', 'Past the left of the bar') : T('Rechts am Balken vorbei', 'Past the right of the bar'); fertig(false); } }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); let finger = null;
      N.los(ctx, feld, { icon: I_BRECHER, text: T('Maus, Finger oder Pfeiltasten bewegen den Balken.', 'Move the bar with mouse, finger or arrow keys.'), fn() {
        z = 'spiel'; neuBall(); ctx.frame(schritt);
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') px = (e.clientX - r.left - V.ox) / V.s; else if (finger !== null && e.isPrimary) { px += (e.clientX - finger) / V.s * 1.25; finger = e.clientX; } px = klemm(px, brettB() / 2, LW - brettB() / 2); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) finger = e.clientX; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) finger = null; });
        const ri = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }; const unten = [], neu = () => { taste = ri[unten[unten.length - 1]] || 0; }, los = k => { const i = unten.indexOf(k.toLowerCase()); if (i >= 0) unten.splice(i, 1); }; // die zuletzt gedrückte Taste gilt, danach wieder die noch gehaltene
        ctx.on(document, 'keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (ri[k]) { e.preventDefault(); if (!unten.includes(k)) { unten.push(k); neu(); } } else if (e.key === ' ') e.preventDefault(); }); ctx.on(document, 'keyup', e => { los(e.key); neu(); }); ctx.on(window, 'blur', () => { unten.length = 0; neu(); });
      } });
    }
  });
}
