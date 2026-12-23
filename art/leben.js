/* Overheat – das Leben auf der Insel.
   CK.zeit: Tageszeit nach der Uhr (oder fest gewählt) und Wetter. CK.leben: zwei Zeichenflächen in der großen Szene
   (fern: Sterne, Vögel, Wal, Rauch · nah: Lava, Glut, Brocken, Glühwürmchen, Wetter). CK.welt: was unter der Insel liegt,
   auf jeder Seite vom Wasser bis zur Magmakammer. Alles pausiert außerhalb des Bildes, im Hintergrund und im Spiel. */
(() => {
  const CK = window.CK, A = CK.art, T = CK.T, { rs, R, n1, pt, line, poly, smooth, P, G, circ, jag, lens, cap, frond, fern, rock, banana, temple } = A.zeug, root = document.documentElement, PI = Math.PI;
  const still = () => root.classList.contains('calm') || (CK.calm ? CK.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hash = n => { n = Math.imul(n + 77 | 0, 0x9E3779B1) ^ 0x6D2B79F5; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const Q = (a, b) => a + Math.random() * (b - a), klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- Tageszeit und Wetter ---------- */
  const PH = ['morgen', 'tag', 'abend', 'nacht'], ZN = { auto: T('Nach der Uhr', 'By the clock'), morgen: T('Morgen', 'Morning'), tag: T('Tag', 'Day'), abend: T('Abend', 'Evening'), nacht: T('Nacht', 'Night') };
  const uhr = (d = new Date()) => { const h = d.getHours(); return h < 5 || h > 20 ? 'nacht' : h < 10 ? 'morgen' : h < 17 ? 'tag' : 'abend'; };
  const wahl = () => PH.includes(CK.S.cfg.zeit) ? CK.S.cfg.zeit : 'auto';
  const wetterJetzt = () => { if (CK.S.cfg.wetter === false) return 'klar'; const d = new Date(), r = hash(d.getFullYear() * 9973 + d.getMonth() * 811 + d.getDate() * 53 + (d.getHours() >> 1)); return r < .5 ? 'klar' : r < .67 ? 'regen' : r < .84 ? 'asche' : 'wind'; };
  let probe2 = ''; // Klick auf Sonne oder Mond: gilt bis zum Neuladen
  const blende = f => { if (document.startViewTransition && !still()) document.startViewTransition(f); else f(); };
  const zeit = CK.zeit = { phase: 'abend', wetter: 'klar', namen: ZN, get wahl() { return wahl(); }, weiter() { probe2 = PH[(PH.indexOf(zeit.phase) + 1) % 4]; blende(() => zeit.neu()); CK.toast(ZN[probe2] + '. ' + T('Fest einstellen geht in den Optionen.', 'You can fix it in the options.')); }, set(w) { probe2 = ''; CK.S.cfg.zeit = PH.includes(w) ? w : 'auto'; CK.save(); zeit.neu(); }, neu() { const p = probe2 || (wahl() === 'auto' ? uhr() : wahl()), w = wetterJetzt(), anders = p !== zeit.phase || w !== zeit.wetter; zeit.phase = p; zeit.wetter = w; root.dataset.zeit = p; if (anders) { if (A.neu) A.neu(); CK.emit('zeit', { phase: p, wetter: w }); } } };
  zeit.neu(); CK.on('boot', () => zeit.neu()); CK.on('sync', () => zeit.neu());
  setInterval(() => { if (!document.hidden) zeit.neu(); }, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) zeit.neu(); });
  CK.settings.push({ order: 5, el: () => {
    const e = CK.h(`<div class="wo-zeit"><h2>${T('Tageszeit und Wetter', 'Time of day and weather')}</h2><div class="tabs" role="group" aria-label="${T('Tageszeit', 'Time of day')}">${['auto', ...PH].map(p => `<button data-p="${p}" aria-pressed="${wahl() === p}">${ZN[p]}</button>`).join('')}</div><label class="field"><span>${T('Wetter auf der Insel', 'Weather on the island')}<small>${T('Schauer, Ascheregen und Wind wechseln alle zwei Stunden.', 'Showers, ash fall and wind change every two hours.')}</small></span><input type="checkbox"${CK.S.cfg.wetter === false ? '' : ' checked'}></label></div>`);
    e.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { blende(() => zeit.set(b.dataset.p)); CK.sound('click'); e.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    e.querySelector('input').onchange = x => { CK.S.cfg.wetter = x.target.checked; CK.save(); zeit.neu(); }; return e;
  } });
  // Wie aktiv der Vulkan ist: Level 1 raucht er, ab etwa 25 tobt er.
  const wut = () => { try { return klemm((CK.level().l - 1) / 24); } catch { return 0; } };

  /* ---------- Bühne der Insel ---------- */
  let akt = null, raf = 0, letzt = 0, uhrzeit = 14, bild = 0, last = 1, stufe = (navigator.hardwareConcurrency || 8) < 4 ? 1 : 0, takt = 16, probe = 0, offen = 0; // uhrzeit = Laufzeit der Szene in s
  const farben = el => { // Theme-Farben der Szene als rgb-Zahlen
    const i = document.createElement('i'); i.hidden = true; el.append(i); const f = x => { i.style.color = ''; i.style.color = x; const s = getComputedStyle(i).color, m = s.match(/[\d.]+/g) || [255, 178, 31], k = /^color/.test(s) ? 255 : 1; return m.slice(0, 3).map(v => Math.round(v * k)); };
    const o = { lava: f('var(--lava)'), click: f('var(--click)'), hell: f('color-mix(in srgb,var(--sun),#fff 35%)'), sun: f('var(--sun)'), rock: f('var(--rock)'), dunkel: f('color-mix(in srgb,var(--rock),#000 34%)'), rock2: f('var(--rock2)'), r1: f('color-mix(in srgb,var(--sky2),var(--sun) 40%)'), r2: f('color-mix(in srgb,var(--rock2),var(--sky1) 42%)'), r3: f('color-mix(in srgb,var(--rock2),var(--sky1) 14%)'), wasser: f('color-mix(in srgb,var(--type),#fff 62%)'), blatt: f('var(--reflex)') };
    i.remove(); return o;
  };
  const c = (f, a = 1) => `rgba(${f[0]},${f[1]},${f[2]},${a})`;
  const neu = el => { akt = { el, L: el._L, fern: el.querySelector('.fern'), nah: el.querySelector('.nah'), wo: el.querySelector('.lw'), schein: el.querySelector('.sz-schein'), tor: el.querySelector('.sz-tor'), lauf: A.lauf(el._L), teile: [], naechst: 1.4, gross: Q(24, 40), stoss: 0, da: false, warten: 0 }; if (!raf) { letzt = 0; raf = requestAnimationFrame(schritt); } };
  const mass = a => { // Auflösung: scharf, aber gedeckelt
    const w = a.br || (a.br = a.nah.clientWidth), k = Math.min(1.5, devicePixelRatio || 1), W = Math.round(Math.min(1400, w * k)), F = Math.round(Math.min(760, w) * (stufe > 1 ? .75 : 1)); if (!w) return false;
    const q = [1, 1, .72, .55][stufe]; if (a.w === w && a.nah.width === Math.round(W * q)) return true; a.w = w; a.fertig = 0; const v = a.L.h / a.L.w; a.nah.width = Math.round(W * q); a.nah.height = Math.round(W * q * v); a.fern.width = F; a.fern.height = Math.round(F * v); a.gn = a.nah.getContext('2d'); a.gf = a.fern.getContext('2d'); return true;
  };
  const schritt = t => {
    raf = 0; const a = akt; if (!a) return; if (!a.el.isConnected) { if (!a.da && a.warten++ < 30) raf = requestAnimationFrame(schritt); else akt = null; return; }
    if (!a.da) { a.da = true; a.satz = root.dataset.set; a.f = farben(a.el); }
    if (a.satz !== root.dataset.set) { a.satz = root.dataset.set; a.f = farben(a.el); }
    if (!mass(a)) { raf = requestAnimationFrame(schritt); return; }
    const ruhe = still(), sicht = a.el.classList.contains('live') && !document.hidden, dt = letzt ? Math.min(.05, (t - letzt) / 1000) : .016; letzt = t;
    if (ruhe) { ferne(a, 14); naehe(a, 14, 0); return; } // ein schönes Standbild
    if (!sicht) { letzt = 0; probe = 0; if (!document.hidden) warte(); return; }
    uhrzeit += dt; offen += dt; bild++; const t0 = performance.now(), jeder = stufe ? 2 : 1;
    if (!a.fertig || bild % (jeder * 2) === 1 % (jeder * 2)) ferne(a, uhrzeit); if (!a.fertig || bild % jeder === 0) { naehe(a, uhrzeit, offen); offen = 0; } a.fertig = 1; last += (performance.now() - t0 - last) * .04;
    if (bild % 4 === 0) { a.wo.style.translate = (Math.sin(uhrzeit * .045) * 46).toFixed(1) + 'px 0'; a.schein.style.opacity = (.86 + .14 * Math.sin(uhrzeit * 1.2) + a.stoss * .1).toFixed(2); a.tor.style.opacity = (.8 + .12 * Math.sin(uhrzeit * 5) + .08 * Math.sin(uhrzeit * 13)).toFixed(2); }
    // Schwache Geräte: erst jedes zweite Bild zeichnen, dann gröber. Gemessen wird der echte Bildabstand.
    takt += (dt * 1000 - takt) * .06; if (++probe > 70) { probe = 0; if (takt > 20 && stufe < 3) { stufe++; takt = 16.7; } }
    raf = requestAnimationFrame(schritt);
  };
  let wid = 0; const warte = () => { clearTimeout(wid); wid = setTimeout(() => { if (akt && !raf) raf = requestAnimationFrame(schritt); }, 250); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && akt && !raf) { letzt = 0; raf = requestAnimationFrame(schritt); } });
  const wach = () => { if (akt) akt.br = 0; if (akt && !raf) { letzt = 0; akt.satz = ''; raf = requestAnimationFrame(schritt); } };
  new MutationObserver(wach).observe(root, { attributes: true, attributeFilter: ['data-set', 'class'] }); addEventListener('resize', wach);

  // Vogel, Wal und Rauch malen in den Einheiten des Bildes (1600×800 oder 750×1000)
  const vogel = (g, x, y, s, k) => { const f = Math.sin(k) * 9 * s, q = Math.cos(k) * 3 * s; g.moveTo(x - 24 * s, y - 6 * s - f); g.quadraticCurveTo(x - 11 * s, y - 13 * s - f * .4, x, y + q); g.quadraticCurveTo(x + 11 * s, y - 13 * s - f * .4, x + 24 * s, y - 6 * s - f); g.quadraticCurveTo(x + 10 * s, y - 5 * s, x, y + 6 * s + q); g.quadraticCurveTo(x - 10 * s, y - 5 * s, x - 24 * s, y - 6 * s - f); };
  const ferne = (a, t) => {
    const g = a.gf, { L, f } = a, k = a.fern.width / L.w, ph = zeit.phase, hoch = L.art === 'tall'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.fern.width, a.fern.height); g.setTransform(k, 0, 0, k, 0, 0);
    if (ph === 'nacht') {
      g.fillStyle = c(f.hell); for (let i = 0; i < 26; i++) { const p = .5 + .5 * Math.sin(t * (.7 + hash(i) * 1.6) + i * 2.1), r = 1.5 + p * 4; g.globalAlpha = p; const x = hash(i + 50) * L.w, y = hash(i + 90) * (L.hor - 130); g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); g.fill(); } g.globalAlpha = 1;
      const n = Math.floor(t / 11), z = (t % 11) / .9; if (z < 1) { const x = L.w * (.2 + hash(n) * .6) + z * 260, y = 30 + hash(n + 7) * 120 + z * 95; g.strokeStyle = c(f.hell, 1 - z); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90 * (1 - z * .4), y - 33 * (1 - z * .4)); g.stroke(); }
    }
    // Glanz auf dem Meer unter Sonne oder Mond
    g.fillStyle = c(f.hell); const mh = L.v.base - L.hor; for (let i = 0; i < 12; i++) { const p = .5 + .5 * Math.sin(t * 1.1 + i * 1.9), y = L.hor + 8 + mh * .85 * (i / 12) ** 1.3, b = L.sun.r * (.35 + p * .75), x = L.sun.x + Math.sin(i * 3.7 + t * .3) * (14 + i * 5); g.globalAlpha = .2 + .5 * p; g.beginPath(); g.moveTo(x - b, y); g.quadraticCurveTo(x, y - 3 - i * .25, x + b, y); g.quadraticCurveTo(x, y + 3 + i * .25, x - b, y); g.fill(); } g.globalAlpha = 1;
    // Wal: taucht auf, bläst, zeigt die Fluke
    const wt = t % 38, wx = L.w * (hoch ? .1 : .075) + Math.floor(t / 38) % 3 * L.w * .06, wy = L.hor + mh * (hoch ? .28 : .3), s = hoch ? .7 : 1; if (wt > 16 && wt < 25) {
      const u = (wt - 16) / 9; g.save(); g.beginPath(); g.rect(0, 0, L.w, wy); g.clip(); g.fillStyle = c(f.rock);
      if (u < .62) { const q = Math.sin(u / .62 * PI); g.beginPath(); g.ellipse(wx + u * 90 * s, wy + 30 * s - q * 26 * s, 62 * s, 30 * s, -.06, 0, 7); g.fill(); g.beginPath(); g.moveTo(wx + (u * 90 - 34) * s, wy - q * 20 * s + 8 * s); g.lineTo(wx + (u * 90 - 48) * s, wy - q * 34 * s + 6 * s); g.lineTo(wx + (u * 90 - 14) * s, wy - q * 24 * s + 8 * s); g.fill();
        if (u > .16 && u < .5) { const b = (u - .16) / .34; g.fillStyle = c(f.wasser, 1 - b); for (let i = 0; i < 9; i++) { const d = (i - 4) * 5 * b; g.beginPath(); g.arc(wx + (u * 90 + 34 + d) * s, wy + (-8 - 52 * Math.sin(Math.min(1, b * 1.4) * PI / 2) * (1 - Math.abs(i - 4) * .13)) * s, (3 + b * 4) * s, 0, 7); g.fill(); } } }
      else { const q = Math.sin((u - .62) / .38 * PI) * 54 * s, x = wx + 40 * s; g.beginPath(); g.moveTo(x - 9 * s, wy + 4); g.quadraticCurveTo(x - 3 * s, wy - q * .5, x - 3 * s, wy - q * .7); g.quadraticCurveTo(x - 26 * s, wy - q * .75, x - 38 * s, wy - q * 1.12); g.quadraticCurveTo(x - 10 * s, wy - q * 1.2, x, wy - q * .92); g.quadraticCurveTo(x + 10 * s, wy - q * 1.2, x + 38 * s, wy - q * 1.12); g.quadraticCurveTo(x + 26 * s, wy - q * .75, x + 3 * s, wy - q * .7); g.quadraticCurveTo(x + 4 * s, wy - q * .5, x + 10 * s, wy + 4); g.fill(); }
      g.restore(); g.fillStyle = c(f.wasser, .8); g.beginPath(); g.ellipse(wx + 40 * s, wy, 74 * s, 3.500, 0, 0, 7); g.fill();
    }
    if (ph !== 'nacht') { g.fillStyle = c(f.rock); g.beginPath(); const z = t * 13 % (L.w + 500) - 250, y = (hoch ? 285 : 300) + Math.sin(t * .22) * 26; for (let i = 0; i < 7; i++) { const r = i ? Math.ceil(i / 2) : 0, m = i % 2 ? 1 : -1; vogel(g, z - r * 36, y + m * r * 17 + Math.sin(t + i) * 4, (hoch ? .62 : .72) * (1 - r * .07), t * 6.5 + i * 1.3 + (Math.sin(t * .8 + i) > .2 ? 0 : Math.sin(t * 2))); } g.fill(); }
    rauch(g, a, t);
  };
  const rauch = (g, a, t) => {
    const { L, f } = a, S = L.v.s || 1, w = wut(), N = 24, P0 = 15 - w * 5 - a.stoss * 3, x0 = L.v.cx, y0 = L.v.top + 8, wind = zeit.wetter === 'wind' ? 1.5 : 1, o = [];
    for (let i = 0; i < N; i++) { const z = t / P0 + i / N, u = z % 1, n = Math.floor(z) * 31 + i, h = hash(n), r = (17 + 78 * Math.pow(u, .8) * (.75 + h * .6)) * S * (1 + w * .45 + a.stoss * .4), x = x0 + (Math.sin(n * 1.7 + t * .5) * 16 * (.3 + u) + 620 * wind * Math.pow(u, 1.45)) * S, y = y0 - (212 * (1 - Math.pow(1 - u, 2.1)) + (h - .5) * 60 * u) * S; o.push([x, y, r * (u > .75 ? 1 - (u - .75) * 2.4 : u < .08 ? u / .08 : 1), u]); }
    o.sort((p, q) => q[3] - p[3]); // Alte Ballen hinten, frische vorn. Je Ballen: Lichtkante, Körper, Schatten.
    const lage = (fa, dx, dy, m) => { g.fillStyle = c(fa); g.beginPath(); for (const [x, y, r] of o) { if (r < 1) continue; g.moveTo(x + dx * r + r * m, y + dy * r); g.arc(x + dx * r, y + dy * r, r * m, 0, 7); } g.fill(); };
    lage(f.r1, 0, 0, 1); lage(f.r2, .09, .1, .95); lage(f.r3, .3, .36, .56);
    // Glut von unten
    const gl = g.createRadialGradient(x0, y0, 4, x0, y0, 150 * S); gl.addColorStop(0, c(f.lava, .85)); gl.addColorStop(.35, c(f.click, .42)); gl.addColorStop(1, c(f.click, 0)); g.fillStyle = gl; g.globalCompositeOperation = 'source-atop'; g.fillRect(x0 - 160 * S, y0 - 160 * S, 320 * S, 320 * S); g.globalCompositeOperation = 'source-over';
    if (zeit.wetter === 'asche' || w > .6) { const n = Math.floor(t / 7), z = t % 7; if (z < .28 && Math.sin(z * 60) > -.3) { g.strokeStyle = c(f.hell); g.lineWidth = 5 * S; g.lineJoin = 'miter'; g.beginPath(); let x = x0 + (60 + hash(n) * 170) * S, y = y0 - 250 * S; g.moveTo(x, y); for (let i = 0; i < 5; i++) { x += (hash(n * 7 + i) - .5) * 56 * S; y += 34 * S; g.lineTo(x, y); } g.stroke(); } }
  };
  // Lavastrom als Band entlang der Punkte
  const band = (g, m, bis, k, fa, dx = 0) => { const n = Math.max(2, Math.floor((m.length - 1) * bis)); g.fillStyle = fa; g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y, w] = m[i]; g.lineTo(x + dx - w * k, y); } for (let i = n; i >= 0; i--) { const [x, y, w] = m[i]; g.lineTo(x + dx + w * k, y); } g.fill(); g.beginPath(); g.arc(m[n][0] + dx, m[n][1], m[n][2] * k, 0, PI); g.fill(); return m[n]; };
  const punkt = (m, u) => { const f = klemm(u) * (m.length - 1), i = Math.min(m.length - 2, f | 0), q = f - i; return [m[i][0] + (m[i + 1][0] - m[i][0]) * q, m[i][1] + (m[i + 1][1] - m[i][1]) * q, m[i][2] + (m[i + 1][2] - m[i][2]) * q]; };
  const arm = (a, us, bis, br) => a.lauf.p && Array.from({ length: 26 }, (_, i) => { const f = i / 25 * (us.length - 1), j = Math.min(us.length - 2, f | 0), q = f - j, e = q * q * (3 - 2 * q), [x, y] = a.lauf.p(us[j] + (us[j + 1] - us[j]) * e, i / 25 * bis); return [x, y, br * (1 - i / 25 * .45) * (.85 + .3 * hash(i + br * 9 | 0))]; });
  const strom = (g, a, m, bis, t, tempo, glut) => {
    const { f } = a; g.globalAlpha = glut; band(g, m, bis, 2.7, c(f.click, .22)); band(g, m, bis, 1.9, c(f.click, .3)); g.globalAlpha = 1; band(g, m, bis, 1.05, c(f.click)); band(g, m, bis, .68, c(f.lava));
    // Schollen und helle Schübe treiben bergab
    for (let i = 0; i < 9; i++) { const u = ((t * tempo + i / 9) % 1) * bis, [x, y, w] = punkt(m, u), [x2, y2] = punkt(m, u + .03), r = Math.atan2(y2 - y, x2 - x); g.fillStyle = c(f.hell, .95); g.beginPath(); g.ellipse(x + Math.sin(i * 5) * w * .18, y, w * (.75 + .5 * hash(i)), w * .3, r, 0, 7); g.fill(); }
    for (let i = 0; i < 8; i++) { const u = ((t * tempo * .72 + i / 8 + .05) % 1) * bis, [x, y, w] = punkt(m, u), [x2, y2] = punkt(m, u + .03), r = Math.atan2(y2 - y, x2 - x), d = (hash(i + 20) - .5) * w * 1.2; g.fillStyle = c(f.dunkel, .75); g.beginPath(); g.ellipse(x + d, y, w * (.3 + .3 * hash(i + 3)), w * (.16 + .1 * hash(i + 8)), r, 0, 7); g.fill(); }
  };
  const dazu = (a, o) => { if (a.teile.length < 150) a.teile.push({ t: 0, r: 4, g: 420, ...o }); };
  const ausbruch = (a, p) => { const S = a.L.v.s || 1, { cx, top, rt } = a.L.v; a.stoss = Math.min(1.4, a.stoss + p); for (let i = 0; i < 8 + p * 34; i++) { const w = -PI / 2 + Q(-.55, .55), v = Q(210, 330 + p * 330) * S; dazu(a, { art: 'brocken', t: -Q(0, .15 + p * .7), x: cx + Q(-.6, .6) * rt, y: top + 4, vx: Math.cos(w) * v, vy: Math.sin(w) * v, r: Q(3, 5 + p * 9) * S, leb: Q(1.7, 3.2) }); } };
  const naehe = (a, t, dt) => {
    const g = a.gn, { L, f } = a, k = a.nah.width / L.w, ph = zeit.phase, S = L.v.s || 1, w = wut(), hoch = L.art === 'tall', bis = a.lauf.bis(), nacht = ph === 'nacht' ? 1 : ph === 'abend' ? .62 : ph === 'morgen' ? .4 : .25; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, a.nah.width, a.nah.height); g.setTransform(k, 0, 0, k, 0, 0);
    if (dt) { a.stoss = Math.max(0, a.stoss - dt * .5); if (t > (a.ab = a.ab || t + 1.1)) { ausbruch(a, a.erst ? .16 + Math.random() * .22 + w * .4 : .75); a.erst = 1; a.ab = t + Q(5, 10) * (1 - w * .55); } if ((a.gross -= dt) < 0) { a.gross = Q(38, 60) * (1 - w * .4); ausbruch(a, .9); } }
    // Ströme: der große reicht so weit, wie das Level gefüllt ist; ab Level 4, 9 und 16 kommen Nebenströme dazu
    a.m = a.m || a.lauf.mitte; a.n = a.n || [arm(a, [.52, .46, .58, .5, .56], .5, 7 * S), arm(a, [-.68, -.72, -.62, -.7, -.66], .42, 6 * S), arm(a, [.8, .68, .86, .72], .36, 6 * S)];
    [.1, .32, .62].forEach((x, i) => { if (w >= x) strom(g, a, a.n[i], 1, t + i * 3, .1, nacht); }); strom(g, a, a.m, bis, t, .085 + a.stoss * .05, nacht);
    // Krater kocht
    const ry = L.v.rt * .2; for (let i = 0; i < 5; i++) { const u = (t * .55 + i * .37) % 1, x = L.v.cx + (hash(i + Math.floor(t * .55 + i * .37) * 5) - .5) * L.v.rt * 1.3; g.fillStyle = c(i % 2 ? f.lava : f.hell, 1 - u); g.beginPath(); g.ellipse(x, L.v.top + ry * .1 - u * 7, 9 * S * Math.sin(u * PI) + 1, 5 * S * Math.sin(u * PI) + 1, 0, 0, 7); g.fill(); }
    // Ende des Stroms: im Wasser zischt es, sonst glimmt die Zunge
    const [ex, ey] = punkt(a.m, bis); if (bis > .93) { for (let i = 0; i < 9; i++) { const u = (t * .3 + i / 9) % 1; g.fillStyle = `rgba(255,255,255,${.5 * (1 - u)})`; g.beginPath(); g.arc(ex + Math.sin(i * 4 + t * .6) * 24 * S * (1 + u), ey - u * 90 * S, (8 + u * 26) * S, 0, 7); g.fill(); } }
    // Funken steigen immer
    for (let i = 0; i < 10 + w * 12; i++) { const P0 = 2.6 + hash(i) * 2.4, z = t / P0 + hash(i + 40), u = z % 1, n = Math.floor(z) * 17 + i, x = L.v.cx + (hash(n) - .5) * L.v.rt * 1.4 + Math.sin(t * 2 + n) * 8 + u * u * 120 * S, y = L.v.top - u * (130 + hash(n + 3) * 170) * S; g.fillStyle = c(u < .4 ? f.hell : f.lava, 1 - u); g.beginPath(); g.arc(x, y, (3.6 - u * 2.4) * S + .6, 0, 7); g.fill(); }
    // Brocken mit Schweif; sie schlagen auf dem Hang auf
    let n = 0; for (const p of a.teile) { p.t += dt; if (p.t < 0) { a.teile[n++] = p; continue; } if (p.t > p.leb) continue; p.vy += p.g * S * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.art === 'brocken' && p.vy > 0) { const h = (p.y - L.v.top) / (L.v.base - L.v.top); if (h > .06 && Math.abs(p.x - L.v.cx) < Math.abs(a.lauf.p(p.x < L.v.cx ? -1 : 1, h)[0] - L.v.cx) * (.35 + p.r % 1 * .5)) { for (let i = 0; i < 3; i++) dazu(a, { art: 'splitter', x: p.x, y: p.y, vx: Q(-60, 60) * S, vy: Q(-110, -30) * S, r: p.r * .4, leb: Q(.3, .6) }); continue; } }
      a.teile[n++] = p; const u = p.t / p.leb, v = Math.hypot(p.vx, p.vy) || 1, l = Math.min(34 * S, v * .07), rr = p.r * (1 - u * .5); g.strokeStyle = c(f.click, .55); g.lineCap = 'round'; g.lineWidth = rr * 1.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx / v * l, p.y - p.vy / v * l); g.stroke(); g.fillStyle = c(f.click); g.beginPath(); g.arc(p.x, p.y, rr, 0, 7); g.fill(); g.fillStyle = c(u < .5 ? f.hell : f.lava); g.beginPath(); g.arc(p.x, p.y, rr * .62, 0, 7); g.fill(); } a.teile.length = n;
    // Glühwürmchen am Dschungel, sobald es dämmert
    if (ph === 'nacht' || ph === 'abend') { const [bx, by, bw, bh] = hoch ? [420, 640, 330, 200] : [1010, 470, 580, 230]; for (let i = 0; i < (ph === 'nacht' ? 26 : 9); i++) { const p = klemm(Math.sin(t * (.9 + hash(i) * .8) + i * 2.4) * 1.4), x = bx + hash(i + 11) * bw + Math.sin(t * .5 + i) * 26, y = by + hash(i + 31) * bh + Math.cos(t * .4 + i * 2) * 18; if (p < .05) continue; g.fillStyle = `rgba(214,255,120,${.22 * p})`; g.beginPath(); g.arc(x, y, 11 * S, 0, 7); g.fill(); g.fillStyle = `rgba(244,255,190,${p})`; g.beginPath(); g.arc(x, y, 3 * S, 0, 7); g.fill(); } }
    // Delfine springen in der Lagune
    const dt2 = t % 17, dz = Math.floor(t / 17); if (dt2 > 5 && dt2 < 7.4) for (let i = 0; i < 2; i++) { const u = (dt2 - 5 - i * .45) / 1.7; if (u <= 0 || u >= 1) continue; const x0 = hoch ? 210 + dz % 2 * 90 : 560 + dz % 3 * 130, d = hoch ? 90 : 130, x = x0 + u * d, y = (hoch ? 912 : 744) - Math.sin(u * PI) * (hoch ? 46 : 62), r = Math.atan2(-Math.cos(u * PI) * PI * (hoch ? 46 : 62), d), s = hoch ? .55 : .75; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.fillStyle = c(f.rock2); g.beginPath(); g.moveTo(44, 2); g.quadraticCurveTo(20, -18, -10, -13); g.quadraticCurveTo(-14, -26, -26, -28); g.quadraticCurveTo(-22, -16, -24, -10); g.quadraticCurveTo(-40, -4, -50, -14); g.quadraticCurveTo(-50, 0, -56, 10); g.quadraticCurveTo(-42, 8, -34, 3); g.quadraticCurveTo(0, 16, 44, 2); g.fill(); g.fillStyle = c(f.wasser); g.beginPath(); g.moveTo(34, 4); g.quadraticCurveTo(4, 14, -20, 5); g.quadraticCurveTo(6, 4, 34, 4); g.fill(); g.restore(); if (u < .2 || u > .8) { g.fillStyle = c(f.wasser, .9); const q = u < .2 ? u / .2 : (u - .8) / .2, X = u < .2 ? x0 : x0 + d; for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(X + (j - 2.5) * 9 * q, (hoch ? 912 : 744) - Math.sin(q * PI) * (18 - Math.abs(j - 2.5) * 4), 3, 0, 7); g.fill(); } } }
    // Wetter
    const we = zeit.wetter; if (we === 'regen') { g.strokeStyle = c(f.wasser, .55); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 80; i++) { const v = 900 + hash(i) * 500, y = (t * v + hash(i + 9) * 3000) % (L.h + 80) - 40, x = (hash(i + 60) * (L.w + 260) - y * .16 + L.w) % (L.w + 100); g.moveTo(x, y); g.lineTo(x - 5, y + 30); } g.stroke(); g.strokeStyle = c(f.wasser, .8); g.beginPath(); for (let i = 0; i < 14; i++) { const z = t * 1.4 + hash(i), u = z % 1, q = Math.floor(z) * 13 + i, x = hash(q) * L.w, y = L.h * (hoch ? .89 : .9) + hash(q + 5) * L.h * .07; g.moveTo(x + 16 * u, y); g.ellipse(x, y, 16 * u, 4 * u, 0, 0, 7); } g.stroke(); }
    else if (we === 'asche') { for (let i = 0; i < 46; i++) { const v = 28 + hash(i) * 40, y = (t * v + hash(i + 9) * 2000) % (L.h + 20) - 10, x = (hash(i + 60) * L.w + Math.sin(t * .6 + i) * 30 + t * 14) % L.w; g.fillStyle = c(i % 5 ? f.r3 : f.lava, .8); g.beginPath(); g.arc(x, y, 1.6 + hash(i + 2) * 2.6, 0, 7); g.fill(); } }
    else if (we === 'wind') { for (let i = 0; i < 16; i++) { const v = 150 + hash(i) * 130, x = (t * v + hash(i + 9) * 3000) % (L.w + 80) - 40, y = L.h * (.25 + hash(i + 60) * .6) + Math.sin(t * 1.5 + i) * 34, r = t * 3 + i; g.fillStyle = c(i % 3 ? f.blatt : f.lava, .95); g.beginPath(); g.ellipse(x, y, 9 * S, Math.abs(Math.sin(r)) * 4 * S + 1, r * .7, 0, 7); g.fill(); } }
  };
  CK.leben = { neu, stoss: p => { if (akt && akt.da && !still()) ausbruch(akt, klemm(p) * .7); }, get last() { return last; }, get stufe() { return stufe; }, get teile() { return akt ? akt.teile.length : 0; } };

  /* ---------- Die Welt unter der Insel ---------- */
  const W1 = 1600, zufall = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const koralle = (x, y, h, cl, w = 9, ang = -PI / 2, t = 0) => { // verzweigt, runde Enden
    const l = h * R(.32, .42), a = ang + R(-.18, .18), X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; let o = `<path class="${cl}" d="M${pt([x, y])}Q${pt([x + Math.cos(ang) * l * .5, y + Math.sin(ang) * l * .5])} ${pt([X, Y])}" stroke-width="${n1(w)}"/>`; if (t < 3) for (const q of t ? [-.45, .5] : [-.55, .05, .6]) o += koralle(X, Y, h * .7, cl, w * .74, a + q + R(-.12, .12), t + 1); return o; };
  const tang = (x, y, h, cl, w = 12) => { const L = [], K = [], n = 9, d = R(-1, 1); for (let i = 0; i <= n; i++) { const t = i / n, m = x + Math.sin(t * 5 + d * 3) * 12 * t + d * 26 * t, q = w * (1 - t) * (i % 2 ? 1.25 : .7) / 2 + .6; L.push([m - q, y - h * t]); K.unshift([m + q, y - h * t]); } return P(cl, smooth([...L, ...K], true)); };
  const fisch = (cl, c2) => P(cl, 'M-34 0q26 -26 58 -2q4 3 4 4q-2 2 -5 4q-32 20 -57 -6z') + P(cl, 'M-28 0L-52 -17q5 17 0 34z') + P(c2, 'M-8 -13q12 13 0 25l9 -1q10 -12 1 -24z') + circ('u9', 16, -4, 3.4);
  const ammonit = (x, y, r, cl, c2) => { let d = ''; for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 5.2, q = r * Math.pow(i / 60, 1.25); d += (i ? 'L' : 'M') + pt([x + Math.cos(a) * q, y + Math.sin(a) * q]); } let o = circ(cl, x, y, r * 1.02) + `<path class="${c2}" d="${d}" fill="none" stroke-width="${n1(r * .1)}"/>`; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; o += `<path class="${c2}" stroke-width="${n1(r * .05)}" d="M${pt([x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66])}L${pt([x + Math.cos(a + .14) * r * .95, y + Math.sin(a + .14) * r * .95])}"/>`; } return o; };
  const kristall = (x, y, h, w, dreh, c1, c2, c3) => G(`translate(${n1(x)} ${n1(y)}) rotate(${n1(dreh)})`, P(c1, `M${n1(-w / 2)} 0V${n1(-h * .78)}L${n1(-w * .1)} ${n1(-h)}L${n1(w / 2)} ${n1(-h * .7)}V0z`) + P(c2, `M${n1(-w / 2)} 0V${n1(-h * .78)}L${n1(-w * .1)} ${n1(-h)}L${n1(-w * .06)} ${n1(-h * .68)}V0z`) + P(c3, `M${n1(-w / 2)} ${n1(-h * .78)}L${n1(-w * .1)} ${n1(-h)}L${n1(w / 2)} ${n1(-h * .7)}L${n1(-w * .06)} ${n1(-h * .68)}z`));
  const druse = (x, y, k, cs) => [[-46, 62, 20, -34], [44, 70, 22, 30], [-24, 96, 26, -14], [24, 118, 30, 12], [0, 142, 34, -2]].map(([a, h, w, d]) => kristall(x + a * k * .6, y, h * k, w * k, d, ...cs)).join('');
  const zapfen = (x, y, w, h, cl) => P(cl, `M${n1(x - w)} ${n1(y)}Q${n1(x - w * .3)} ${n1(y + h * .35)} ${n1(x)} ${n1(y + h)}Q${n1(x + w * .35)} ${n1(y + h * .3)} ${n1(x + w)} ${n1(y)}z`);
  const schaedel = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, P('u5', 'M-150 6Q-150 -42 -96 -60Q-40 -92 20 -80Q84 -70 96 -26Q100 4 74 16L40 20L20 44L-10 26L-70 34L-150 30Q-164 18 -150 6z') + P('u8', 'M-28 -46q26 -14 46 2q8 24 -16 32q-34 0 -30 -34zM-120 -18q18 -10 32 2q0 14 -16 14q-18 0 -16 -16z') + P('u6', 'M-150 30L-70 34L-10 26L-12 34L-70 44L-140 42z') + zufall(9, i => P('u5', `M${-138 + i * 14} ${32}l5 18 6 -17z`)).join('') + P('u5', 'M-128 62L-20 50L30 54L62 26L80 30L46 74L-16 72L-124 82Q-136 72 -128 62z') + zufall(8, i => P('u5', `M${-118 + i * 14} ${n1(62 - i * 1.4)}l5 -16 6 15z`)).join(''));
  const truhe = (x, y, k) => G(`translate(${x} ${y}) rotate(-8) scale(${k})`, P('u8', 'M-52 -34h104v38h-104z') + P('u7', 'M-52 -36q0 -34 34 -36h36q34 2 34 36z', 'transform="rotate(-16 -52 -36)"') + P('gold', 'M-44 -34q8 -14 18 -8q8 -14 22 -6q14 -10 22 2q14 -4 24 12z') + P('u7', 'M-52 -30h104v36h-104z') + P('gold', 'M-52 -30h104v7h-104zM-9 -30h18v20q-9 9 -18 0zM-52 0h104v6h-104z'));
  const stein = (x, y, r, cl) => { const z = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + R(-.2, .2); z.push([x + Math.cos(a) * r * R(.85, 1.2), y + Math.sin(a) * r * R(.6, .85)]); } return P(cl, poly(z)); };
  const boden = (y, a, st, cl, H) => { const ps = []; for (let x = -60; x <= W1 + 80; x += st) ps.push([x, y + R(-a, a)]); return P(cl, smooth(ps) + `V${H}H-60z`); };
  const zack = (y, a, st, cl, H) => { const ps = []; for (let x = -60; x <= W1 + 80; x += st * R(.6, 1.4)) ps.push([x, y + R(-a, a)]); ps.push([W1 + 80, y]); return P(cl, line(ps) + `V${H}H-60z`); };

  const BAND = {
    riff: () => { rs(61); const H = 300; let o = boden(196, 16, 150, 'u3', H);
      o += `<g class="str">${koralle(140, 250, 150, 'ko1', 13) + koralle(520, 236, 92, 'ko3', 9) + koralle(1090, 240, 120, 'ko2', 11) + koralle(1490, 250, 156, 'ko1', 13)}</g>` + tang(250, 260, 150, 'ko4', 20) + tang(284, 262, 110, 'ko4', 16) + tang(1330, 260, 170, 'ko4', 20) + tang(1372, 264, 120, 'ko4', 18) + tang(1010, 250, 90, 'ko4', 14) + tang(640, 246, 76, 'ko4', 13);
      o += G('translate(840 232) rotate(-13) scale(.62)', temple(0, 0, 1), 'class="ruine"') + boden(238, 9, 130, 'u4', H) + truhe(716, 262, .8) + cap(408, 246, 50, -16, 'H', 'k1') + cap(476, 262, 46, 12, 'E', 'kt') + cap(566, 254, 48, -8, 'A', 'k1') + cap(980, 256, 46, 14, 'T', 'kr');
      return [H, o + `<g class="str">${koralle(90, 300, 86, 'ko2', 10) + koralle(1220, 292, 96, 'ko3', 10)}</g>` + stein(330, 286, 30, 'u6') + stein(1160, 284, 36, 'u6') + stein(1560, 280, 44, 'u6') + zack(290, 7, 62, 'fels', H)]; },
    stollen: () => { rs(88); const H = 260, K = ['kr1', 'kr2', 'kr3'], M = ['mi1', 'mi2', 'mi3']; let o = P('u8', smooth([[-60, 60], [120, 38], [360, 52], [620, 30], [900, 48], [1180, 28], [1420, 50], [1660, 36], [1660, 226], [1400, 214], [1150, 232], [860, 214], [560, 230], [280, 212], [-60, 228]], true));
      for (const [x, w, h] of [[70, 26, 74], [130, 16, 44], [330, 30, 88], [388, 16, 50], [720, 20, 56], [1000, 28, 80], [1052, 14, 40], [1300, 24, 66], [1540, 30, 84]]) o += zapfen(x, 34, w, h, 'u7');
      o += druse(214, 224, .95, K) + druse(1190, 236, 1.05, M) + druse(1440, 222, .7, K) + druse(560, 232, .55, M) + schaedel(820, 158, .78) + ammonit(430, 178, 32, 'u6', 'fo') + ammonit(1050, 196, 22, 'u6', 'fo') + ammonit(690, 214, 14, 'u6', 'fo');
      return [H, o + zack(232, 8, 70, 'u7', H) + stein(320, 238, 22, 'u6') + stein(980, 240, 18, 'u6')]; }
  };
  const bandCache = {};
  const svg = (w, h, s, x = '') => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" ${x}>${s}</svg>`;
  const fischZug = [['ko1', 'ko3', 8, 23, 0, .9], ['ko3', 'ko1', 34, 31, -9, .6], ['ko3', 'ko1', 40, 31, -10.5, .5], ['ko3', 'ko1', 28, 31, -11.6, .55], ['ko2', 'ko1', 52, 27, -18, .75]];
  A.schicht = art => {
    const [H, s] = bandCache[art] = bandCache[art] || BAND[art](), e = document.createElement('div'); e.className = 'schicht ' + art; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = svg(W1, H, s) + (art === 'riff' ? fischZug.map(([a, b, y, d, v, k]) => `<i class="fi-zug" style="top:${y}%;animation-duration:${d}s;animation-delay:${v}s"><svg viewBox="-54 -24 90 48" style="width:${n1(70 * k)}px">${fisch(a, b)}</svg></i>`).join('') : `<i class="funkel" style="left:13%;top:30%"></i><i class="funkel" style="left:74%;top:24%;animation-delay:-1.7s"></i><i class="funkel" style="left:35%;top:52%;animation-delay:-3s"></i>`);
    A.sicht(e); return e;
  };
  // Magmakammer: Seitenende auf allen Seiten
  const magma = () => { rs(301); const H = 420; let o = P('g3u', `M-10 0H1610V${H}H-10z`) + P('mg0', smooth([[-60, 150], [160, 96], [420, 120], [700, 60], [960, 84], [1240, 110], [1480, 80], [1660, 130]]) + `V${H}H-60z`);
    o += P('mg1', smooth([[-60, 250], [200, 170], [480, 190], [760, 120], [1000, 150], [1300, 180], [1660, 200]]) + `V${H}H-60z`);
    for (const [x, w, h] of [[60, 46, 150], [150, 26, 80], [330, 34, 104], [470, 22, 60], [640, 30, 76], [930, 24, 66], [1080, 40, 126], [1270, 26, 70], [1420, 48, 160], [1530, 24, 74]]) o += zapfen(x, -4, w, h, 'mr1') + P('mr2', `M${x - w} -4Q${n1(x - w * .3)} ${n1(h * .35)} ${x} ${h}Q${n1(x - w * .1)} ${n1(h * .3)} ${n1(x - w * .1)} -4z`);
    // Säulen am Rand, Lavafall, hinten schläft Krakatau
    o += P('mr2', poly([...jag([330, 330], [430, 210], 4, 7), ...jag([470, 200], [560, 330], 4, 7)])) + P('mr2', poly([...jag([1080, 330], [1190, 190], 4, 7), ...jag([1240, 186], [1330, 330], 5, 7)]));
    o += `<g class="wesen">${P('mr1', smooth([[640, 350], [668, 262], [716, 214], [752, 236], [800, 222], [848, 236], [886, 212], [930, 262], [960, 350]], true)) + P('mr2', 'M716 214l-22 -40 42 24zM886 212l22 -40 -42 24z') + P('mgl', 'M738 268l44 14q-18 18 -40 4zM862 268l-44 14q18 18 40 4z', 'class="auge"')}</g>`;
    return [H, o]; };
  const magmaVorn = () => { rs(77); let v = P('mr1', poly([[-20, 430], [-20, 120], ...jag([40, 110], [150, 330], 7, 12), [230, 430]])) + P('mr1', poly([[1620, 430], [1620, 100], ...jag([1550, 96], [1440, 330], 7, 12), [1350, 430]])) + P('mr2', poly([[-20, 200], ...jag([10, 190], [84, 360], 5, 8), [100, 430], [-20, 430]])) + P('mr2', poly([[1620, 190], ...jag([1590, 180], [1500, 360], 5, 8), [1480, 430], [1620, 430]]));
    return v; };
  const wellen = (y, a, st, cl) => { const n = Math.round(W1 / st), ps = []; for (let i = 0; i <= n * 2; i++) ps.push([i * st, y + (i % 2 ? a : -a)]); return `<svg class="see ${cl}" viewBox="0 0 3200 200" preserveAspectRatio="none"><path d="${smooth(ps)}V200H0z"/></svg>`; };
  const welt = document.createElement('div'); welt.id = 'welt'; welt.setAttribute('aria-hidden', 'true');
  const fuss = document.createElement('div'); fuss.className = 'magma'; fuss.setAttribute('aria-hidden', 'true');
  // Wände links und rechts, Schichtkanten und Lichtbahnen; je Gebiet andere Bausteine
  const ART = { start: 'insel', 'type-shore': 'type', 'click-crater': 'click', 'reflex-jungle': 'reflex', 'mind-temple': 'mind' };
  const malen = (art, W, H, top, grenze) => {
    rs(400 + art.length * 7); const m = Math.max(18, (W - 1240) / 2 + 4), brk = Math.min(m, 420), eng = m < 40; let o = '';
    const tief = f => top + (H - top) * f, wasser = grenze ? klemm((grenze - top) / (H - top), .05, .95) : art === 'type' ? .8 : art === 'insel' ? .4 : art === 'seite' ? .3 : 0, X = (y, a, st, weich) => { const ps = []; for (let x = -40; x <= W + st; x += st) ps.push([x, y + R(-a, a)]); return (weich ? smooth(ps) : line(ps)) + `V${H}H-40z`; };
    // Wasserschichten mit Lichtbahnen, darunter Gesteinsschichten
    if (wasser) { for (let i = 0; i < 3; i++) o += P('e' + (i + 1), X(tief(wasser * (i + .55) / 3), 16, 230, 1)); let l = ''; for (let i = 0; i < 6; i++) { const x = W * (i + R(.1, .8)) / 6, b = R(26, 90), h = Math.min(H * wasser, 900) * R(.6, 1); l += `<path d="M${n1(x)} ${n1(top)}h${n1(b)}l${n1(h * .3 + b * .7)} ${n1(h)}h${n1(-b * 2)}z"/>`; } o += `<defs><linearGradient id="lichtv" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${n1(top)}" y2="${n1(top + Math.min(H * wasser, 900) * .8)}"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><g class="licht">${l}</g>`; }
    const st = 6; for (let i = 0; i < st; i++) { const y = tief(wasser + (1 - wasser) * i / st) + (wasser ? 0 : 90), a = art === 'mind' ? 0 : art === 'reflex' ? 14 : 20; if (!i && !wasser) continue; o += P('f' + (i + 1), X(y, a, art === 'reflex' ? 180 : 120, art === 'reflex')); if (i % 2 && art !== 'mind') o += P('naht', X(y + 10, a * .7, 130).replace(/V.*/, '')); }
    // Wände: hinten breit und matt, vorn schmal und dunkel
    const wand = (s, cl, w0, von, bis, step, amp) => { const ps = [[s < 0 ? -10 : W + 10, von]]; for (let y = von; y < bis; y += step * R(.7, 1.3)) ps.push([s < 0 ? w0 * R(1 - amp, 1) : W - w0 * R(1 - amp, 1), y]); ps.push([s < 0 ? -10 : W + 10, bis]); return art === 'reflex' || cl === 'wk' ? P(cl, smooth(ps, true)) : P(cl, poly(ps)); };
    for (const s of [-1, 1]) { if (art === 'mind') { const w = brk * .74, x = s < 0 ? 0 : W - w; for (let y = top + 20, i = 0; y < H; y += 74, i++) { const e = i % 2 ? w * .14 : 0; o += P(i % 3 ? 'wa' : 'wb', `M${n1(s < 0 ? -4 : x + e)} ${n1(y)}h${n1(w - e)}v68h${n1(-(w - e))}z`); if (!eng && i % 4 === 1) o += G(`translate(${n1(s < 0 ? w * .42 : W - w * .42)} ${n1(y + 34)}) scale(${n1(klemm(w / 90, .5, 1.3))})`, P('wg', i % 8 === 1 ? 'M-22 -20h44v8h-36v24h28v-10h-14v-8h22v26h-44z' : 'M-22 -20h12v40h-12zM10 -20h12v40h-12zM-6 -20h12v14h-12zM-6 2h12v18h-12z')); } }
      else { o += wand(s, 'wa', brk * .98, top - 10, H, 120, .42) + wand(s, 'wb', brk * .62, top - 10, H, 90, .5); } }
    if (!eng) for (let y = top + 160, i = 0; y < H - 260; y += R(210, 330), i++) { const s = i % 2 ? 1 : -1, x = s < 0 ? brk * .52 : W - brk * .52, q = klemm(brk / 110, .5, 1.6), f = (y - top) / (H - top);
      if (art === 'reflex') o += G(`translate(${n1(s < 0 ? 0 : W)} ${n1(y)}) scale(${n1(q)})`, [-.5, -.1, .35, .8].map((a, j) => frond(0, 0, s < 0 ? a : PI - a, 120 + j * 9, j % 2 ? 'bl1' : 'bl2', .4, true, .17, 9)).join(''));
      else if (art === 'click') o += `<path class="ader" d="${line(jag([s < 0 ? 0 : W, y], [x, y + 70], 5, 9))}"/><path class="ader" d="${line(jag([x, y + 70], [x - s * brk * .1, y + 170], 4, 9))}"/>`;
      else if (f < wasser) o += i % 3 === 2 ? `<g class="str">${koralle(x, y + 60, 90 * q, 'ko1', 8 * q, s < 0 ? -.7 : PI + .7)}</g>` : tang(x, y + 90, 130 * q, 'ko4', 14 * q);
      else if (art !== 'mind') o += i % 3 ? G(`translate(${n1(s < 0 ? brk * .36 : W - brk * .36)} ${n1(y)}) rotate(${s < 0 ? 62 : -62})`, druse(0, 0, .5 * q, i % 2 ? ['kr1', 'kr2', 'kr3'] : ['mi1', 'mi2', 'mi3'])) : ammonit(x, y, 24 * q, 'u6', 'fo'); }
    return o;
  };
  let zuletzt = '', ort = 'insel', mt = 0;
  const lege = () => {
    mt = 0; const W = document.documentElement.clientWidth, H = document.body.offsetHeight, sc = document.querySelector('#app .scene'), kopf = sc ? sc.getBoundingClientRect() : null, top = Math.max(0, Math.round((kopf ? kopf.bottom : 60) + scrollY - 6)), ri = document.querySelector('#app .riff'), gr = ri ? Math.round(ri.getBoundingClientRect().bottom + scrollY - 14) : 0, key = [ort, gr >> 3, W, Math.round(H / 24), top >> 3].join();
    if (key === zuletzt || !W) return; zuletzt = key; welt.querySelector('.wbild').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" focusable="false">${malen(ort, W, H, top, gr)}</svg>`;
  };
  const spaeter = () => { if (!mt) mt = requestAnimationFrame(lege); };
  // Eine Wand aus Lava läuft beim Seitenwechsel einmal von unten nach oben durch das Bild
  const wisch = document.createElement('div'); wisch.className = 'wisch'; wisch.setAttribute('aria-hidden', 'true'); wisch.innerHTML = '<svg viewBox="0 0 1600 600" preserveAspectRatio="none"><path class="a" d="M0 90C140 10 260 20 380 80S620 150 780 70 1060 0 1220 70 1480 130 1600 60V540C1460 600 1340 520 1180 550S900 600 740 540 460 510 300 560 90 590 0 540z"/><path class="b" d="M0 150C140 80 260 90 380 140S620 210 780 130 1060 70 1220 130 1480 190 1600 120V480C1460 540 1340 460 1180 490S900 540 740 480 460 450 300 500 90 530 0 480z"/><path class="c" d="M0 220C140 160 260 160 380 210S620 280 780 200 1060 140 1220 200 1480 260 1600 190V410C1460 460 1340 390 1180 420S900 470 740 410 460 380 300 430 90 460 0 410z"/></svg>';
  let vorher = null; CK.on('route', ({ id, game }) => {
    const p = ART[id] || (game ? game.group : 'seite'); ort = p === 'insel' || p === 'seite' ? p : ({ tippen: 'type', klicken: 'click', denken: 'mind' })[p] || p; root.dataset.welt = ort; document.body.classList.toggle('spielt', !!game); zuletzt = ''; spaeter();
    if (vorher !== null && vorher !== id && !(game && CK._fern) && !still() && wisch.animate) { document.body.append(wisch); const an = wisch.animate([{ transform: 'translateY(100vh)' }, { transform: 'translateY(-100%)' }], { duration: 560, easing: 'cubic-bezier(.45,.1,.5,.95)' }); an.onfinish = an.oncancel = () => wisch.remove(); }
    vorher = id;
  });
  CK.on('boot', () => {
    const [H, s] = magma(); fuss.innerHTML = svg(W1, H, s) + '<i class="mg-schein"></i>' + wellen(60, 7, 100, 's1') + '<i class="blase" style="left:24%"></i><i class="blase" style="left:47%;animation-delay:-2.1s"></i><i class="blase" style="left:69%;animation-delay:-3.7s"></i>' + wellen(74, 9, 160, 's2') + wellen(96, 8, 200, 's3') + svg(W1, H, magmaVorn(), 'class="vorn"') + `<i class="glut">${zufall(12, i => `<b style="left:${n1(4 + hash(i + 3) * 92)}%;animation-delay:${n1(-hash(i + 9) * 7)}s;animation-duration:${n1(5 + hash(i) * 5)}s"></b>`).join('')}</i>`;
    welt.innerHTML = '<div class="wbild"></div>'; welt.append(fuss); document.body.prepend(welt); A.sicht(fuss); new ResizeObserver(spaeter).observe(document.body);
  });
})();
