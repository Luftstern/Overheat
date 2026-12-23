/* Neue Spiele 5: Helfer (Bildschichten, Aufträge), Flutkletterer, Leuchtturm, Kristallfall, Magmahaken. Braucht CK.neu aus neu-1.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm, zw } = N;
  const frei = N.frei = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  const TAU = Math.PI * 2;
  // Fester Streuwert je Zahl: Zierrat, der bei jedem Bild gleich aussieht.
  const st = N.streu = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* Sichtbarer Ausschnitt in Weltkoordinaten (die Bühne ist fast nie genau so breit wie die Welt). */
  N.sicht = V => ({ l: -V.ox / V.s, r: V.lw + V.ox / V.s, o: -V.oy / V.s, u: V.lh + V.oy / V.s });
  /* Ruhige Bildteile nur einmal malen: schicht(name, schlüssel, malen) legt sie auf eine eigene Fläche. */
  N.schicht = V => {
    const m = {};
    return (name, key, malen) => {
      const k = [key, V.cv.width, V.cv.height, document.documentElement.dataset.set, V.lw, V.lh].join(); let e = m[name];
      if (!e) { const cv = document.createElement('canvas'); e = m[name] = { cv, g: cv.getContext('2d') }; }
      if (e.k !== k) { e.k = k; e.cv.width = V.cv.width; e.cv.height = V.cv.height; const alt = V.g; V.g = e.g; e.g.setTransform(V.d * V.s, 0, 0, V.d * V.s, V.d * V.ox, V.d * V.oy); malen(e.g); V.g = alt; }
      const g = V.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(e.cv, 0, 0); g.restore();
    };
  };
  N.verlauf = (g, x0, y0, x1, y1, ...f) => { const v = g.createLinearGradient(x0, y0, x1, y1); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); return v; };
  N.schein = (g, x, y, r, c0, c1) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, c0); v.addColorStop(1, c1); g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  // V.rund malt immer auf die sichtbare Fläche; in einer Schicht deshalb N.rund nehmen.
  N.rund = (g, x, y, b, ho, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, b, ho, Math.max(0, Math.min(r, b / 2, ho / 2))) : g.rect(x, y, b, ho); };
  N.vieleck = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  N.kreis = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
  N.oval = (g, x, y, a, b, w, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, w, 0, 7); g.fill(); };
  N.feld = (ctx, hud, label) => { ctx.el.innerHTML = N.hud(hud) + `<div class="nx-feld nx-spiel" role="application" aria-label="${label}"></div>`; return $('.nx-feld', ctx.el); };

  /* Aufträge: sechs je Spiel, drei sind offen. Nur Ansporn, sie ändern weder Punkte noch Hitze. */
  N.auftrag = (ctx, liste) => {
    const d = ctx.data; if (!Array.isArray(d.auf)) d.auf = [];
    const offen = () => liste.filter(a => !d.auf.includes(a[0])), da = () => liste.length - offen().length;
    return {
      vor(feld) { const a = offen()[0], p = $('.nx-los p', feld); if (a && p) p.after(h(`<p class="nx-auf"><b>${T('Auftrag', 'Task')}</b> ${a[1]}</p>`)); },
      nach(w) {
        const drei = offen().slice(0, 3), neu = drei.filter(a => a[2](w)).map(a => a[0]); d.auf.push(...neu); ctx.save();
        return h(`<div class="nx-auftr"><h3>${T('Aufträge', 'Tasks')} <small>${T(`${da()} von ${liste.length}`, `${da()} of ${liste.length}`)}</small></h3>${drei.length ? `<ul>${drei.map(a => `<li${neu.includes(a[0]) ? ' class="ja"' : ''}><i aria-hidden="true"></i><span>${a[1]}</span><b>${neu.includes(a[0]) ? T('geschafft', 'done') : T('offen', 'open')}</b></li>`).join('')}</ul>` : `<p>${T('Alle geschafft.', 'All done.')}</p>`}</div>`);
      }
    };
  };
  CK.css(`
  .nx-los .nx-auf{font-size:15px;padding:7px 14px;border-radius:12px;background:var(--deep)}
  .nx-auftr h3{margin-bottom:8px}.nx-auftr h3 small{font-weight:500;color:var(--mute);margin-left:.4em}
  .nx-auftr ul{list-style:none;margin:0;padding:0;display:grid;gap:5px}
  .nx-auftr li{display:flex;align-items:center;gap:11px;padding:8px 13px;border-radius:12px;background:var(--deep);font-size:15px}
  .nx-auftr li span{flex:1}.nx-auftr li b{font-size:14px;color:var(--mute)}
  .nx-auftr li i{flex:none;width:18px;height:18px;border-radius:50%;border:3px solid var(--mute)}
  .nx-auftr li.ja{background:var(--zone);color:var(--zonei)}.nx-auftr li.ja b{color:inherit}.nx-auftr li.ja i{border-color:currentColor;background:currentColor}
  .nx-hud b.knapp{color:var(--acc)}`);

  /* ================= Flutkletterer ================= */
  const I_KLETTER = '<path d="M30 4l-6 12 7 9-9 8 4 11h18V4z"/><circle cx="14" cy="17" r="7"/><path d="M9 12L5 7M19 12l3-5M8 21l-4 4M20 21l3 4"/><path d="M3 38c4-4 6 4 10 0s6 4 10 0"/>';
  CK.game({
    id: 'kletterwand', key: '', name: T('Flutkletterer', 'Tide Climber'), group: 'type', desc: T('Buchstabe für Buchstabe nach oben', 'Letter by letter to the top'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tipp einen Buchstaben der nächsten Reihe, dann springt die Krabbe dorthin. Lange Griffe haben Perlen, Seeigel stechen. Am Handy tippst du die Muscheln an.', 'Type a letter from the next row and the crab jumps there. Longer holds carry pearls, urchins sting. On a phone you tap the shells.'),
    icon: I_KLETTER, isNew: true, tags: ['buchstaben', 'tempo', 'arcade', 'letters'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 700), unit: T('Punkte', 'points'), limit: [0, 40000],
    mount(ctx) {
      const K = { leicht: { v: .5, k: .016, max: 2, igel: 0, abc: 'asdfjklewionrt', kombi: .3 }, mittel: { v: .65, k: .022, max: 2, igel: .22, abc: 'abcdefghijklmnoprstuvwz', kombi: .42 }, schwer: { v: 1, k: .034, max: 3, igel: .4, abc: 'abcdefghijklmnopqrstuvwxyz', kombi: .55 } }[ctx.opts.stufe], RH = 62;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Höhe', 'Height')], ['x', '×1', T('Serie', 'Streak')]], T('Kletterwand: Tippe die Buchstaben der nächsten Reihe', 'Climbing wall: type the letters of the next row'));
      const set = N.setzer(ctx), F = N.funken(ctx), auf = N.auftrag(ctx, [
        ['h40', T('Klettere 40 m hoch', 'Climb 40 m'), w => w.m >= 40], ['p5', T('Hol 5 Perlen in einer Runde', 'Get 5 pearls in one round'), w => w.perlen >= 5], ['s30', T('30 Griffe ohne Fehler', '30 holds without a mistake'), w => w.serie >= 30],
        ['v1', T('Flieg mit der Möwe', 'Ride the gull'), w => w.moewe > 0], ['p20', T('Hol 20 Perlen in einer Runde', 'Get 20 pearls in one round'), w => w.perlen >= 20], ['h120', T('Klettere 120 m hoch', 'Climb 120 m'), w => w.m >= 120]]);
      let z = 'start', zeit = 0, reihe = 0, flut = -2.6, schub = 0, naechsteWelle = 17, warnung = 0, punkte = 0, serie = 0, maxS = 0, perlen = 0, moewe = 0, fehler = 0, griffe = 0, sperre = 0, cam = -.7, ruck = 0, buf = '', ziel = null, flug = 0, von = [0, 0], sprung = 1, LW, LH, B;
      const reihen = [[{ x: 0, t: '', art: 'fels' }]];
      const mult = () => Math.min(4, 1 + Math.floor(serie / 15));
      const bau = () => {
        while (reihen.length < reihe + 14) {
          const i = reihen.length, vor = reihen[i - 1].map(q => q.t[0]), n = i < 4 ? 2 : CK.rand() < .55 ? 3 : 2, r = [], erste = new Set(vor);
          const silbe = l => { let s = ''; for (let k = 0; k < l; k++) { let b, m = 0; do b = CK.pick([...K.abc]); while (((k === 0 && erste.has(b)) || s.includes(b)) && ++m < 40); s += b; } erste.add(s[0]); return s; };
          for (let k = 0; k < n; k++) r.push({ x: (k - (n - 1) / 2) / (n === 2 ? 1.35 : 1) + zw(-.08, .08), y: zw(-.1, .1), art: 'norm', t: silbe(1) });
          const w = CK.shuffle([...Array(n).keys()]);
          if (i > 3 && CK.rand() < K.kombi) { const q = r[w[0]]; q.art = 'perle'; q.t = q.t + silbe(CK.rand() < .4 ? K.max - 1 : 1); }
          else if (i > 14 && CK.rand() < .06) { const q = r[w[0]]; q.art = 'moewe'; q.t = q.t + silbe(2); }
          if (i > 9 && n === 3 && CK.rand() < K.igel) r[w[1]].art = 'igel';
          reihen.push(r);
        }
      };
      let jetzt = reihen[0][0]; bau();
      const px = q => LW / 2 + q.x * B * .36, py = (i, q) => LH - 104 - (i + (q ? q.y || 0 : 0) - cam) * RH;
      const muschel = (g, c, x, y, r, f, an) => {
        N.oval(g, x + 3, y + 6, r * 1.02, r * .86, 0, c('--rock', -.45, .55));
        const p = d => { g.beginPath(); g.moveTo(x - r * .34, y + r * .82 + d); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.06 + i * .147), ax = x + Math.cos(a) * r, ay = y + Math.sin(a) * r * .92 + d + r * .1, m = a - .0735; if (!i) g.lineTo(ax, ay); else g.quadraticCurveTo(x + Math.cos(m) * r * 1.2, y + Math.sin(m) * r * 1.12 + d + r * .1, ax, ay); } g.lineTo(x + r * .34, y + r * .82 + d); g.closePath(); g.fill(); };
        g.fillStyle = c(f, -.36); p(4); g.fillStyle = c(f, an ? .18 : 0); p(0); g.strokeStyle = c(f, -.17); g.lineWidth = 2; g.beginPath(); for (let i = 1; i < 6; i++) { const a = Math.PI * (1.06 + i * .147); g.moveTo(x + (i - 3) * r * .09, y + r * .74); g.lineTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .78 + r * .1); } g.stroke();
      };
      const krabbe = (g, c, x, y, w) => {
        g.save(); g.translate(x, y); g.rotate(w); const l = sprung < 1 ? 1 : 0, f = c('--click'), dk = c('--click', -.35); g.strokeStyle = dk; g.lineWidth = 4.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = Math.sin(zeit * 9 + i * 2) * 1.5; g.moveTo(s * 12, 2 + i * 4); g.lineTo(s * (23 + i), (l ? 10 : 2) + i * 5 + k); g.lineTo(s * (25 + i * 1.5), (l ? 20 : 11) + i * 5 + k); } g.stroke();
        for (const s of [-1, 1]) { g.lineWidth = 5; g.beginPath(); g.moveTo(s * 13, -3); g.lineTo(s * 25, l ? -20 : -9); g.stroke(); g.save(); g.translate(s * 27, l ? -28 : -17); g.rotate(s * .35); N.kreis(g, 0, 0, 9, f); g.fillStyle = c('--rock', -.2); N.vieleck(g, [[-2.4, -12], [2.4, -12], [0, -1]]); g.fill(); g.restore(); }
        N.oval(g, 0, 3, 20, 14, 0, dk); N.oval(g, 0, 0, 20, 13, 0, f); N.oval(g, -5, -5, 9, 4, -.25, c('--click', .32));
        for (const s of [-1, 1]) { g.strokeStyle = dk; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 6, -9); g.lineTo(s * 7, -17); g.stroke(); N.kreis(g, s * 7, -20, 5.5, '#fff'); N.kreis(g, s * 7 + 1, -21.5, 2.8, '#1b0b18'); }
        g.strokeStyle = '#1b0b18'; g.lineWidth = 2; g.beginPath(); if (sperre > 0) g.arc(0, 8, 4, Math.PI, TAU); else g.arc(0, 2, 5, .3, 2.8); g.stroke(); g.restore();
      };
      const zeichne = V => {
        const g = V.g, c = V.c, S0 = N.sicht(V); V.los(); V.welt(); const S = N.sicht(V), H = LH - 104 + cam * RH * .16;
        g.fillStyle = N.verlauf(g, 0, S.o, 0, S.u, c('--sky1', -.1), c('--sky2'), c('--sun', .1)); g.fillRect(S.l, S.o, S.r - S.l, S.u - S.o);
        const sx = LW / 2 + B * .72; N.schein(g, sx, H - 150, 150, c('--sun', .3, .75), c('--sun', 0, 0)); N.kreis(g, sx, H - 150, 46, c('--sun', .25));
        for (let i = 0; i < 9; i++) { const y = ((i * 97 + cam * RH * .1) % (LH + 160)) - 80, x = S.l + ((st(i) * 1.2 + zeit * .004 * (1 + i % 3)) % 1.2 - .1) * (S.r - S.l), b = 50 + st(i + 9) * 60; g.fillStyle = c('--sky2', .45, .7); V.rund(x, y, b, 13, 7); g.fill(); V.rund(x + b * .2, y - 9, b * .5, 16, 8); g.fill(); }
        g.fillStyle = c('--sea', -.12); g.fillRect(S.l, H, S.r - S.l, Math.max(0, S.u - H)); g.fillStyle = c('--sun', .2, .5); for (let i = 0; i < 7; i++) { V.rund(sx - 40 + i * 4 + Math.sin(zeit * 1.5 + i) * 6, H + 6 + i * 9, 80 - i * 8, 3, 2); g.fill(); }
        // Felswand mit Schichten, Rissen und Bewuchs
        const L = LW / 2 - B / 2 - 26, R = LW / 2 + B / 2 + 26, i0 = Math.floor(cam - 2), i1 = Math.ceil(cam + LH / RH + 1), kante = (i, s) => (s < 0 ? L : R) + s * (st(i * 3 + s) * 34 - 6);
        const wand = (dx, f) => { g.fillStyle = f; g.beginPath(); for (let i = i0; i <= i1; i++) g.lineTo(kante(i, -1) + dx, py(i)); for (let i = i1; i >= i0; i--) g.lineTo(kante(i, 1) + dx, py(i)); g.lineTo(kante(i0, 1) + dx, S.u + 90); g.lineTo(kante(i0, -1) + dx, S.u + 90); g.fill(); };
        wand(18, c('--rock', -.12)); wand(0, c('--rock2'));
        for (let i = i0; i < i1; i++) { const y = py(i), a = kante(i, -1), b = kante(i, 1); if (i % 2 === 0) { g.fillStyle = c('--rock2', .06); N.vieleck(g, [[a, y], [b, y], [kante(i + 1, 1), y - RH], [kante(i + 1, -1), y - RH]]); g.fill(); }
          for (let k = 0; k < 4; k++) { const n = i * 7 + k, x = L + 20 + st(n) * (R - L - 70), yy = y - st(n + 50) * RH, w = 26 + st(n + 9) * 50; g.fillStyle = k % 2 ? c('--rock', .04, .55) : c('--rock2', .24, .6); N.vieleck(g, [[x, yy], [x + w, yy - 7], [x + w - 9, yy + 5], [x + 8, yy + 8]]); g.fill(); }
          if (st(i + 70) < .5) { const s = st(i + 71) < .5 ? -1 : 1, x = LW / 2 + s * (B * .43 + st(i + 72) * 18), yy = y - RH * .5, rr = 8 + st(i + 73) * 6; g.fillStyle = c(st(i + 74) < .5 ? '--sky2' : '--type', -.05); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + i, l = k % 2 ? rr * .48 : rr * 1.25; g.lineTo(x + Math.cos(a) * l, yy + Math.sin(a) * l); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = g.fillStyle; g.stroke(); g.fill(); }
          else if (st(i + 70) > .8) { const x = LW / 2 + (st(i + 75) - .5) * B * .5, yy = y - RH * .5; N.oval(g, x, yy, 46, 17, .05, c('--rock', -.12, .8)); N.oval(g, x + 3, yy + 4, 38, 11, .05, c('--rock', -.4, .8)); }
          { g.fillStyle = c('--sky2', .1, .5); N.vieleck(g, [[a, y], [a + 13, y - 3], [kante(i + 1, -1) + 9, y - RH], [kante(i + 1, -1), y - RH]]); g.fill(); }
          if (st(i + 400) < .4) { const s = st(i) < .5 ? -1 : 1, x = kante(i, s); g.strokeStyle = c('--reflex', -.1); g.lineWidth = 5; g.lineCap = 'round'; for (let k = -1; k < 2; k++) { g.beginPath(); g.moveTo(x - s * 4, y); g.quadraticCurveTo(x + s * 12, y - 12 + k * 8, x + s * 20 + Math.sin(zeit * 1.4 + i) * 3, y + 6 + k * 12); g.stroke(); } } }
        if (ruck > 0) g.translate(Math.sin(zeit * 90) * ruck * 4, 0);
        const tier = () => {const e = 1 - (1 - sprung) ** 2, kx = von[0] + (px(jetzt) - von[0]) * e, ky = py(von[1] + (reihe - von[1]) * e, jetzt) - 15 - Math.sin(Math.PI * Math.min(1, sprung)) * 24; if (z !== 'ende' || flut < reihe + .6) krabbe(g, c, kx + (sperre > 0 ? Math.sin(zeit * 70) * 3 : 0), ky, (px(jetzt) - von[0]) * (1 - sprung) * .003); };
        for (let i = Math.max(0, reihe - 2); i < Math.min(reihen.length, i1 + 1); i++) { if (i === reihe + 1) tier(); for (const q of reihen[i]) {
          const x = px(q), y = py(i, q), dran = i === reihe + 1, an = q === ziel; if (y < S.o - 40 || y > S.u + 40) continue; g.globalAlpha = i <= reihe ? .55 : dran ? 1 : i === reihe + 2 ? .85 : .6; const r = (dran ? 27 : 23) + (an ? 3 : 0) + (q.t.length > 1 ? 4 : 0);
          if (dran && q.art !== 'igel') { g.strokeStyle = c('--sun', .3, .55 + .3 * Math.sin(zeit * 6)); g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.stroke(); }
          if (q.art === 'fels') { g.fillStyle = c('--rock', .1); V.rund(x - 40, y + 4, 80, 16, 8); g.fill(); g.globalAlpha = 1; continue; }
          if (q.art === 'igel') { g.fillStyle = c('--rock', -.3); g.beginPath(); for (let k = 0; k < 28; k++) { const a = k / 28 * TAU + .1, l = k % 2 ? r * .74 : r * 1.16; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.fill(); N.kreis(g, x, y, r * .74, c('--rock', .16)); }
          else if (q.art === 'moewe') { const w = Math.sin(zeit * 5 + i) * 6; g.fillStyle = c('--rock', .75); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 12, y - 8); g.quadraticCurveTo(x + s * 34, y - 34 - w, x + s * 52, y - 12 - w); g.quadraticCurveTo(x + s * 30, y - 12, x + s * 12, y + 8); g.fill(); } N.oval(g, x, y, r * .95, r * .8, 0, '#fff'); }
          else muschel(g, c, x, y, r, q.art === 'perle' ? '--mind' : '--c1', an);
          const breit = q.t.length, gr = (dran ? 29 : 25) - (breit - 1) * 4, tx = q.t.toUpperCase(), F1 = q.art === 'igel' ? c('--c1') : '#2a0d1c'; g.font = `400 ${gr}px ${c.schrift('--display')}, system-ui`; const br = [...tx].map(b => g.measureText(b).width + 1.5), ges = br.reduce((a, b) => a + b, 0); let lx = x - ges / 2;
          [...tx].forEach((b, k) => { V.text(b, lx + br[k] / 2, y + 2, gr, an && k < buf.length ? c('--click', -.1) : F1, { display: 1, w: 400 }); lx += br[k]; });
          if (q.art === 'perle') { N.kreis(g, x + r * .8, y - r * .72, 9, c('--rock', -.1, .5)); N.kreis(g, x + r * .8, y - r * .8, 8.5, '#fff6ea'); N.kreis(g, x + r * .8 - 2.5, y - r * .8 - 2.5, 2.6, '#fff'); N.oval(g, x + r * .8 + 2, y - r * .8 + 3, 4, 2.5, .5, c('--sky1', .55)); }
          g.globalAlpha = 1;
        } }
        // Flut
        const wy = py(flut) + 6; for (const [d, f, a, sp] of [[0, c('--sea', .25, .75), 7, 1.7], [15, c('--sea', 0, .86), 6, -1.2], [40, c('--sea', -.28, .94), 5, .9]]) { g.fillStyle = f; g.beginPath(); g.moveTo(S.l - 9, S.u + 60); for (let x = S.l - 9; x <= S.r + 16; x += 12) g.lineTo(x, wy + d + Math.sin(x / 34 + zeit * sp * 2) * a + Math.sin(x / 13 - zeit * 2) * 2 - schub * 9); g.lineTo(S.r + 16, S.u + 60); g.fill(); }
        g.strokeStyle = '#ffffffcc'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let x = S.l; x <= S.r; x += 12) { const y = wy + Math.sin(x / 34 + zeit * 3.4) * 7 + Math.sin(x / 13 - zeit * 2) * 2 - schub * 9; (Math.floor(x / 36) % 4) ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        F.draw(V); if (warnung > 0) V.text(T('Große Welle!', 'Big wave!'), LW / 2, S.o + 34, 27, '#fff', { display: 1, w: 400, rand: c('--sea', -.6) });
        if (reihe - flut < 1.6 && z === 'spiel') { g.fillStyle = N.verlauf(g, 0, S.u, 0, S.u - 130, c('--sea', .1, .7), c('--sea', 0, 0)); g.fillRect(S.l, S.u - 130, S.r - S.l, 130); }
      };
      const mass = V => { V.flaeche(250000, .66, 1.95); LW = V.lw; LH = V.lh; B = Math.min(LW - 24, 430); }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); von = [px(jetzt), 0];
      const melde = () => { const r = reihen[reihe + 1] || [], q = ziel || r.find(q => q.art === 'perle' || q.art === 'moewe') || r.find(q => q.art === 'norm'), i = r.find(q => q.art === 'igel'); N.daten(feld, { zustand: z, frei: sperre > 0 ? 0 : 1, taste: q ? q.t[ziel ? buf.length : 0] : '', kurz: (r.find(q => q.art === 'norm') || { t: '' }).t, igel: i ? i.t : '', reihe, vorsprung: (reihe - flut).toFixed(1), punkte }); };
      const patzer = (igel, q) => { fehler++; serie = 0; buf = ''; ziel = null; sperre = igel ? .75 : .28; ruck = igel ? 1 : .5; schub += igel ? .9 : .3; ctx.sound('error'); set('x', '×1'); if (igel) { F.add(px(q), py(reihe + 1, q), 12, [V.c('--rock', .2), V.c('--c1')], { v: 200 }); F.text(px(q), py(reihe + 1, q) - 40, T('Autsch', 'Ouch'), V.c('--c1'), 20); } };
      const greif = q => {
        const m0 = mult(), x = px(q), y = py(reihe + 1, q); von = [px(jetzt), reihe]; sprung = 0; jetzt = q; reihe++; griffe++; serie++; maxS = Math.max(maxS, serie); buf = ''; ziel = null; let p = 2 * mult();
        if (q.art === 'perle') { perlen++; p = 6 * q.t.length * mult(); F.text(x, y - 40, '+' + p, V.c('--sun', .3), 21); F.add(x, y, 12, ['#fff', V.c('--mind')], { v: 200 }); N.ton(N.leiter(9), .2, 'sine', .25, N.leiter(12)); }
        if (q.art === 'moewe') { moewe++; p = 25 * mult(); flug = 5; F.text(x, y - 44, T('Mitflug!', 'Lift!'), '#fff', 24); ctx.sound('win'); }
        punkte += p; ctx.sound('combo', 1 + serie % 15); F.add(x, y + 14, 4, V.c('--rock2', .4), { v: 90, a0: .2, a1: 2.9 }); set('p', num(punkte)); set('m', num(reihe) + ' m'); set('x', '×' + mult()); if (mult() > m0) F.text(LW / 2, LH * .3, '×' + mult(), V.c('--sun', .3), 40); bau();
      };
      const tippe = b => {
        if (z !== 'spiel' || sperre > 0 || flug > 0) return; const r = reihen[reihe + 1];
        if (!ziel) { const q = r.find(q => q.t[0] === b); if (!q) return patzer(false); if (q.art === 'igel') return patzer(true, q); ziel = q; buf = b; } else if (ziel.t[buf.length] === b) buf += b; else return patzer(false);
        if (buf === ziel.t) greif(ziel); else CK.sound('key');
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; sperre -= t; ruck = Math.max(0, ruck - t * 4); sprung = Math.min(1, sprung + t * 8); F.step(t); warnung -= t;
        if (z === 'spiel') {
          if (flug > 0 && sprung >= 1) { flug--; const r = reihen[reihe + 1], q = r.find(q => q.art !== 'igel'); von = [px(jetzt), reihe]; sprung = 0; jetzt = q; reihe++; punkte += 2 * mult(); set('p', num(punkte)); set('m', num(reihe) + ' m'); F.add(px(q), py(reihe, q), 3, '#fff', { v: 80 }); bau(); }
          const v = K.v + K.k * zeit, s = Math.min(schub, t * 2.2); schub -= s; flut += v * t + s; if (reihe - flut > 3.6) flut += (reihe - 3.6 - flut) * Math.min(1, t * 1.6);
          if (zeit > naechsteWelle) { naechsteWelle = zeit + 18; warnung = 1.5; N.puff(1.4, .3, 500); ctx.after(() => { schub += 1.3; }, 1500); }
          if (flut > reihe + .15) { z = 'ende'; ruck = 1; ctx.sound('error'); N.puff(.8, .4, 900); F.add(px(jetzt), py(reihe) - 20, 26, ['#fff', V.c('--sea', .4)], { v: 300, a0: -2.8, a1: -.3 }); ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ m: reihe, perlen, serie: maxS, moewe }), facts: [[T('Höhe', 'Height'), num(reihe) + ' m'], [T('Perlen', 'Pearls'), num(perlen)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Griffe pro Minute', 'Holds per minute'), num(griffe / Math.max(1, zeit) * 60)], [T('Fehler', 'Mistakes'), num(fehler)]] }), 1100); }
        }
        cam += (Math.max(reihe - .7, -.7) - cam) * (1 - Math.exp(-7 * t)); melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_KLETTER, text: N.isTouch() ? T('Tippe die Muscheln der nächsten Reihe an. Zwei Buchstaben heißt zweimal tippen.', 'Tap the shells in the next row. Two letters means two taps.') : T('Tippe die Buchstaben der nächsten Reihe, bevor die Flut kommt.', 'Type the letters of the next row before the tide gets you.'), fn() {
        z = 'spiel'; ctx.frame(schritt);
        ctx.on(document, 'keydown', e => { if (!frei(e) || e.repeat) return; if (e.key === 'Backspace') { buf = ''; ziel = null; return; } if (e.key === ' ') return e.preventDefault(); const b = e.key.toLowerCase(); if (/^[a-z]$/.test(b)) { e.preventDefault(); tippe(b); } });
        ctx.on(feld, 'pointerdown', e => {
          if (e.pointerType === 'mouse') { F.text(LW / 2, LH * .5, T('Mit der Tastatur tippen', 'Use the keyboard'), '#fff', 20); return; } const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s, y = (e.clientY - r.top - V.oy) / V.s; let best = null, d0 = 62;
          for (const q of reihen[reihe + 1]) { const d = Math.hypot(px(q) - x, py(reihe + 1, q) - y); if (d < d0) { d0 = d; best = q; } } if (!best) return; if (ziel && best !== ziel) { ziel = null; buf = ''; } tippe(best.t[ziel ? buf.length : 0]);
        });
      } }); auf.vor(feld);
    }
  });

  /* ================= Leuchtturm ================= */
  const I_LEUCHT = '<path d="M18 42l3-24h8l3 24zM19 18h12M21 18v-7h8v7M21 11l4-5 4 5"/><path d="M33 12l11-4M33 16l11 3M17 14L5 10"/><path d="M4 42h40"/>';
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
  CK.game({
    id: 'leuchtturm', key: '', name: T('Leuchtturm', 'Lighthouse'), group: 'type', desc: T('Schiffe mit Morsezeichen lotsen', 'Guide ships with Morse code'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jedes Schiff trägt einen Buchstaben. Morse ihn mit einer Taste: kurz drücken ist ein Punkt, halten ein Strich. Schaffst du es bis zum Morgen?', 'Every ship carries a letter. Send it in Morse with one key: a short press is a dot, holding is a dash. Can you last until morning?'),
    icon: I_LEUCHT, isNew: true, tags: ['morsen', 'buchstaben', 'rhythmus', 'morse'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1000, 1200, 1200), unit: T('Punkte', 'points'), limit: [0, 12000],
    mount(ctx) {
      const K = { leicht: { t0: 15, t1: 10, i0: 4.2, i1: 2.3, abc: 'etaimnosurdkgw', h: 4, zeig: 9 }, mittel: { t0: 13, t1: 8, i0: 3.4, i1: 1.75, abc: 'etaimnosurdkgwhlfbvc', h: 3, zeig: 9 }, schwer: { t0: 12, t1: 7, i0: 3, i1: 1.5, abc: 'aimnosurdkgwhlfbvcpxqyjz', h: 3, zeig: 2 } }[ctx.opts.stufe], NACHT = 75, STRICH = .19;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Lampen', 'Lamps')], ['x', '×1', T('Serie', 'Streak')], ['z', '', T('bis zum Morgen', 'until morning')]], T('Leuchtturm: Leertaste kurz für Punkt, halten für Strich', 'Lighthouse: tap space for a dot, hold for a dash'));
      const set = N.setzer(ctx), F = N.funken(ctx), auf = N.auftrag(ctx, [
        ['g10', T('Lotse 10 Schiffe', 'Guide 10 ships'), w => w.gut >= 10], ['s8', T('8 Schiffe in Folge ohne Fehler', '8 ships in a row without a mistake'), w => w.serie >= 8], ['fr', T('Lotse einen Frachter', 'Guide a freighter'), w => w.fracht > 0],
        ['mo', T('Halte bis zum Morgen durch', 'Last until morning'), w => w.morgen], ['vl', T('Erreiche den Morgen mit allen Lampen', 'Reach morning with every lamp lit'), w => w.voll], ['g35', T('Lotse 35 Schiffe', 'Guide 35 ships'), w => w.gut >= 35]]);
      let z = 'start', zeit = 0, schiffe = [], leben = K.h, punkte = 0, serie = 0, maxS = 0, gut = 0, fracht = 0, fehler = 0, buf = '', druck = 0, lang = false, runter = false, ruhe = 0, naechst = .4, nr = 0, strahl = -.12, hell = 0, rot = 0, ruck = 0, blitz = 0, wetter = 11, kennt = {}, LW, LH;
      const mult = () => Math.min(4, 1 + Math.floor(serie / 6)), code = s => MORSE[s.wort[s.i]];
      let RA = 0, LI = 0; const BX = () => LI + (LW < 480 ? 62 : 120), bahnY = b => LH * (.47 + b * .165), bahnS = b => (LW < 480 ? .8 : .9) + b * .15, lampe = () => [BX(), LH * .235];
      const sx = s => { const a = BX() + 62, b = RA + 70; return b + (a - b) * s.t; }, schwank = s => Math.sin(zeit * 1.6 + s.nr) * 3;
      const neu = () => {
        const freiB = CK.shuffle([0, 1, 2].filter(b => !schiffe.some(s => s.b === b && s.t < .34 && !s.weg))); if (!freiB.length || schiffe.filter(s => !s.weg).length > 4) return false; nr++;
        const da = schiffe.filter(s => !s.weg).map(s => s.wort[s.i]), voll = klemm(5 + zeit * .4, 5, 99), abc = [...K.abc].slice(0, voll), w = l => { let r = ''; for (let i = 0; i < l; i++) { let b, m = 0; do b = CK.pick(abc); while ((da.includes(b) || r.includes(b)) && ++m < 40); r += b; } return r; }, gross = nr % 9 === 0;
        const f = klemm(zeit / NACHT, 0, 1), T0 = K.t0 + (K.t1 - K.t0) * f; schiffe.push({ b: freiB[0], t: 0, v: 1 / (gross ? T0 * 1.5 : T0), wort: w(gross ? 3 : 1), i: 0, gross, nr, farbe: CK.pick(['--click', '--type', '--mind', '--reflex']), weg: 0 }); if (gross) { N.ton(98, .9, 'sawtooth', .12, 92); }
        return true;
      };
      const zeigt = s => { const b = s.wort[s.i]; return (kennt[b] || 0) < K.zeig || s.t > .5; };
      const zeichen = (g, c, x, y, cd, gr, bis, f, an) => { const br = [...cd].map(q => q === '.' ? gr : gr * 2.7), ges = br.reduce((a, b) => a + b, 0) + (cd.length - 1) * gr * .7; let l = x - ges / 2; [...cd].forEach((q, i) => { V.g.fillStyle = i < bis ? an : f; V.rund(l, y - gr / 2, br[i], gr, gr / 2); g.fill(); l += br[i] + gr * .7; }); };
      const schiff = (g, c, s) => {
        const x = sx(s), y = bahnY(s.b) + schwank(s), k = bahnS(s.b); g.save(); g.translate(x, y); g.scale(k, k); if (s.weg) { g.globalAlpha = Math.max(0, 1 - s.weg * .9); g.translate(s.gut ? s.weg * -30 : 0, s.gut ? -s.weg * 26 : s.weg * 40); if (!s.gut) g.rotate(s.weg * .7); } g.rotate(Math.sin(zeit * 1.3 + s.nr) * .035);
        const L = s.gross ? 66 : 38, an = s === ziel(), li = s.gut ? .35 : an ? .22 : 0; g.fillStyle = c('--sea', -.72, .6); g.beginPath(); g.ellipse(0, 25, L + 10, 6, 0, 0, 7); g.fill();
        g.fillStyle = c('--rock', .08 + li * .4); g.beginPath(); g.moveTo(-L, 4); g.lineTo(L, 4); g.lineTo(L - 13, 25); g.lineTo(-L + 10, 25); g.closePath(); g.fill(); g.fillStyle = c(s.farbe, -.1 + li); g.beginPath(); g.moveTo(-L, 4); g.lineTo(L, 4); g.lineTo(L - 4, 11); g.lineTo(-L + 3, 11); g.closePath(); g.fill();
        if (s.gross) { g.fillStyle = c('--c1', -.12); V.rund(30, -26, 26, 30, 4); g.fill(); g.fillStyle = c(s.farbe, -.2); V.rund(37, -46, 12, 22, 3); g.fill(); g.fillStyle = c('--c1', -.3, .4); for (let i = 0; i < 3; i++) N.kreis(g, 45 + i * 12 + Math.sin(zeit + i) * 3, -54 - i * 9, 6 + i * 3, c('--c1', -.4, .35 - i * .09)); N.kreis(g, 43, -14, 4, c('--lava'));
          [...s.wort].forEach((b, i) => { const bx = -46 + i * 26; g.fillStyle = i < s.i ? c('--lava') : i === s.i ? c('--c1') : c('--c1', -.55); V.rund(bx - 12, -26, 24, 29, 3); g.fill(); V.text(b.toUpperCase(), bx, -11, 20, '#2a0d1c', { display: 1, w: 400 }); }); }
        else { g.fillStyle = c('--rock', .25); g.fillRect(-2, -56, 4, 60); const f = c('--c1', s.gut ? .3 : an ? 0 : -.16); g.fillStyle = c('--c1', -.42); g.beginPath(); g.moveTo(5, -50); g.quadraticCurveTo(34, -32, 30, 1); g.lineTo(5, 1); g.fill(); g.fillStyle = f; g.beginPath(); g.moveTo(-5, -56); g.quadraticCurveTo(-46, -34, -36, 1); g.lineTo(18, 1); g.quadraticCurveTo(22, -34, -5, -56); g.fill(); g.fillStyle = c(s.farbe, -.05); g.beginPath(); g.moveTo(2, -56); g.lineTo(20 + Math.sin(zeit * 7 + s.nr) * 3, -62); g.lineTo(2, -68); g.fill(); V.text(s.wort.toUpperCase(), -8, -19, 31, '#2a0d1c', { display: 1, w: 400 }); }
        N.kreis(g, -L + 4, -3, 4, c('--lava', .2)); g.restore();
        if (!s.weg) { const cy = y + 40 * k, cx = x - (s.gross ? 20 * k : 4); if (zeigt(s)) { const cd = code(s), b = cd.length * 21 + 12; g.fillStyle = c('--rock', -.55, .8); V.rund(cx - b / 2 - 4, cy - 11, b + 8, 22, 11); g.fill(); zeichen(g, c, cx, cy, cd, 9, an && cd.startsWith(buf) ? buf.length : 0, '#ffffff', c('--lava')); } else V.text('?', cx, cy, 20, c('--c1', -.1), { display: 1, w: 400 }); }
      };
      const passt = b => schiffe.filter(s => !s.weg && code(s).startsWith(b)).sort((a, b) => b.t - a.t), ziel = () => buf ? passt(buf)[0] : null;
      const zeichne = V => {
        const g = V.g, c = V.c, mo = klemm((zeit - NACHT * .55) / (NACHT * .45), 0, 1); V.los(); V.welt(); const S = N.sicht(V), HO = LH * .38, B = S.r - S.l, [lx, ly] = lampe();
        g.fillStyle = N.verlauf(g, 0, S.o, 0, HO, c('--rock', -.55), c('--rock2', -.25)); g.fillRect(S.l, S.o, B, HO - S.o + 2); if (mo > 0) { g.globalAlpha = mo; g.fillStyle = N.verlauf(g, 0, S.o, 0, HO, c('--sky1'), c('--sun')); g.fillRect(S.l, S.o, B, HO - S.o + 2); g.globalAlpha = 1; }
        g.fillStyle = c('--sun', .5); for (let i = 0; i < 60; i++) { g.globalAlpha = (1 - mo) * (.35 + .5 * Math.abs(Math.sin(zeit * .7 + i * 2.1))); g.beginPath(); g.arc(S.l + st(i) * B, S.o + st(i + 99) * (HO - S.o), .8 + st(i + 7) * 1.5, 0, 7); g.fill(); } g.globalAlpha = 1;
        const mx = LW * .72, my = HO * .42 + zeit * .7; g.globalAlpha = 1 - mo; N.schein(g, mx, my, 90, c('--c1', 0, .3), c('--c1', 0, 0)); g.fillStyle = c('--c1'); g.beginPath(); g.arc(mx, my, 25, .35, 4.6); g.arc(mx + 13, my - 7, 20, 3.95, 1.05, true); g.fill(); g.globalAlpha = 1; if (mo > .2) { N.schein(g, LW * .62, HO + 40 - mo * 45, 150, c('--sun', .4, .8), c('--sun', .2, 0)); N.kreis(g, LW * .62, HO + 40 - mo * 45, 34, c('--sun', .4)); }
        g.fillStyle = c('--rock', -.25); g.beginPath(); g.moveTo(LW * .3, HO); g.quadraticCurveTo(LW * .42, HO - 14, LW * .47, HO - 58); g.lineTo(LW * .51, HO - 58); g.quadraticCurveTo(LW * .56, HO - 14, LW * .74, HO); g.fill(); g.fillStyle = c('--lava'); g.beginPath(); g.moveTo(LW * .47, HO - 58); g.lineTo(LW * .51, HO - 58); g.lineTo(LW * .5, HO - 45); g.lineTo(LW * .49, HO - 51); g.lineTo(LW * .48, HO - 38); g.fill();
        g.fillStyle = N.verlauf(g, 0, HO, 0, S.u, c('--sea', -.55 + mo * .35), c('--sea', -.8 + mo * .3)); g.fillRect(S.l, HO, B, S.u - HO); if (blitz > 0) { g.globalAlpha = Math.min(.65, blitz); g.fillStyle = '#fff'; g.fillRect(S.l, S.o, B, S.u - S.o); g.globalAlpha = 1; }
        for (let r = 0; r < 9; r++) { const y = HO + 7 + r * r * 3.2, w = 26 + r * 9; g.fillStyle = c('--sea', -.32 + mo * .5, .5); for (let i = 0; i < 9; i++) { const x = S.l + (((st(r * 20 + i) + zeit * .006 * (1 + r * .3)) % 1) * (B + 100)) - 50; V.rund(x, y + Math.sin(zeit * 1.5 + i) * 2, w, 2 + r * .25, 2); g.fill(); } }
        // Lichtkegel
        const an = hell > .02, w = .05 + hell * .055, len = LW * 1.5, kegel = (br, a) => { const v = g.createRadialGradient(lx, ly, 5, lx, ly, len * .8); v.addColorStop(0, c(rot > 0 ? '--click' : '--lava', .4, a)); v.addColorStop(1, c('--lava', .4, 0)); g.fillStyle = v; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + Math.cos(strahl - br) * len, ly + Math.sin(strahl - br) * len); g.lineTo(lx + Math.cos(strahl + br) * len, ly + Math.sin(strahl + br) * len); g.fill(); };
        kegel(w * 1.9, .16 + hell * .25); if (an) kegel(w, .25 + hell * .5);
        for (const b of [0, 1, 2]) { for (const s of schiffe) if (s.b === b) schiff(g, c, s);
          // Riff vor dem Turm
          const rx = BX() + 34, ry = bahnY(b) + 16; for (let i = 0; i < 3; i++) { g.fillStyle = c('--rock', -.3 + i * .05); const x = rx - 30 + i * 23, q = 16 + st(b * 5 + i) * 14; N.vieleck(g, [[x - 13, ry + 9], [x - 3, ry - q], [x + 5, ry - q * .7], [x + 16, ry + 9]]); g.fill(); } g.fillStyle = c('--c1', 0, .55); V.rund(rx - 48 + Math.sin(zeit * 2 + b) * 4, ry + 7, 80, 4, 2); g.fill(); }
        // Klippe und Turm
        g.fillStyle = c('--rock', -.35); g.beginPath(); g.moveTo(S.l, LH * .56); g.quadraticCurveTo(lx - 30, LH * .53, lx + 24, LH * .56); g.quadraticCurveTo(lx + 42, LH * .8, lx + 20, S.u); g.lineTo(S.l, S.u); g.fill(); g.fillStyle = c('--reflex', -.55); g.beginPath(); g.moveTo(S.l, LH * .56); g.quadraticCurveTo(lx - 30, LH * .53, lx + 24, LH * .56); g.quadraticCurveTo(lx - 10, LH * .59, S.l, LH * .61); g.fill();
        const tu = (y0, y1, f) => { const br = y => 13 + (y - ly) / (LH * .56 - ly) * 11; g.fillStyle = c(f, -.12); N.vieleck(g, [[lx - br(y0), y0], [lx + br(y0), y0], [lx + br(y1), y1], [lx - br(y1), y1]]); g.fill(); g.fillStyle = c(f, -.45); N.vieleck(g, [[lx - br(y0), y0], [lx - br(y0) * .1, y0], [lx - br(y1) * .1, y1], [lx - br(y1), y1]]); g.fill(); }, u = LH * .565, o = ly + 13; for (let i = 0; i < 5; i++) tu(o + (u - o) * i / 5, o + (u - o) * (i + 1) / 5, i % 2 ? '--c1' : '--click');
        g.fillStyle = c('--rock', -.2); V.rund(lx - 20, ly + 10, 40, 6, 3); g.fill(); g.fillStyle = c('--lava', .1 + hell * .5); V.rund(lx - 11, ly - 11, 22, 22, 4); g.fill(); g.fillStyle = c('--click', -.25); g.beginPath(); g.moveTo(lx - 17, ly - 11); g.quadraticCurveTo(lx, ly - 33, lx + 17, ly - 11); g.fill(); N.schein(g, lx, ly, 46 + hell * 46, c(rot > 0 ? '--click' : '--sun', .5, .75), c('--sun', .3, 0));
        for (let i = 0; i < K.h; i++) N.kreis(g, lx - (K.h - 1) * 6 + i * 12, LH * .565 + 14, 4.5, i < leben ? c('--lava') : c('--rock', .2));
        // Nebel
        for (let i = 0; i < 5; i++) { const x = S.l + ((st(i + 30) + zeit * .008 * (i % 2 ? 1 : -1) + 9) % 1) * (B + 300) - 150; N.oval(g, x, HO + 20 + i * LH * .11, 150, 13, 0, c('--c1', 0, .07 * (1 - mo * .6))); }
        F.draw(V);
        // Morsetaste
        const kx = LW / 2 + 20, ky = LH - 32, cd = buf + (runter && !lang ? '.' : ''); g.fillStyle = c('--rock', -.5, .85); V.rund(kx - 92, ky - 22, 184, 44, 22); g.fill(); N.kreis(g, kx - 70, ky, 15, c('--lava', runter ? .4 : -.45)); g.strokeStyle = c('--sun', .3); g.lineWidth = 5; g.lineCap = 'round'; if (runter) { g.beginPath(); g.arc(kx - 70, ky, 15, -1.57, -1.57 + TAU * Math.min(1, druck / STRICH)); g.stroke(); }
        if (cd) zeichen(g, c, kx + 18, ky, cd, 13, buf.length, c('--c1', -.3), rot > 0 ? c('--click') : c('--lava')); else V.text(T('kurz · lang –', 'short · long –'), kx + 18, ky + 1, 15, c('--c1', -.12), { w: 600 });
      };
      const mass = V => { V.flaeche(215000, .74, 2.6); LW = V.lw; LH = V.lh; V.welt(); const S = N.sicht(V); RA = S.r; LI = S.l; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const melde = () => { const s = ziel() || schiffe.filter(s => !s.weg).sort((a, b) => b.t - a.t)[0]; N.daten(feld, { zustand: z, code: s ? code(s) : '', getippt: buf, schiff: s ? s.nr + '.' + s.i : '', schiffe: schiffe.filter(s => !s.weg).length, leben, punkte }); };
      const fertig = s => {
        const b = s.wort[s.i], m0 = mult(); kennt[b] = (kennt[b] || 0) + 1; const x = sx(s), y = bahnY(s.b) - 40, l = code(s).length; let p = (6 + 3 * l + Math.round(8 * (1 - s.t))) * mult(); buf = ''; s.i++; hell = 1; ctx.sound('combo', 1 + serie % 15);
        if (s.i >= s.wort.length) { s.i = s.wort.length - 1; s.weg = .001; s.gut = true; gut++; serie++; maxS = Math.max(maxS, serie); if (s.gross) { fracht++; p += 40 * mult(); ctx.sound('win'); } N.ton(s.gross ? 131 : 196, .45, 'sawtooth', .1, s.gross ? 131 : 196, .08); F.add(x, y, s.gross ? 24 : 12, [V.c('--lava'), '#ffffff'], { v: 190, g: 120 }); }
        punkte += p; set('p', num(punkte)); set('x', '×' + mult()); F.text(x, y, '+' + p, V.c('--sun', .3), 22); if (mult() > m0) F.text(LW / 2, LH * .3, '×' + mult(), V.c('--sun', .3), 38);
      };
      const falsch = () => { fehler++; serie = 0; buf = ''; rot = .4; ctx.sound('error'); set('x', '×1'); };
      const pruefe = (fest = false) => { const p = passt(buf); if (!p.length) return falsch(); const e = p.find(s => code(s) === buf); if (e && (fest || p.every(s => code(s) === buf))) fertig(e); };
      const symbol = s => { buf += s; ruhe = 0; pruefe(); };
      const ab = () => { if (z !== 'spiel' || runter) return; runter = true; lang = false; druck = 0; N.ton(620, .09, 'sine', .22); }, los = () => { if (!runter) return; runter = false; if (!lang && z === 'spiel') symbol('.'); };
      const ende = morgen => { z = 'ende'; runter = false; melde(); if (morgen) { const p = leben * 50; punkte += p; set('p', num(punkte)); F.text(LW / 2, LH * .3, T('Guten Morgen', 'Good morning'), '#fff', 38); ctx.sound('win'); } ctx.after(() => ctx.finish({ score: punkte, note: morgen ? T(`Geschafft bis zum Morgen. ${leben} Lampen geben ${num(leben * 50)} Punkte.`, `You made it to morning. ${leben} lamps give ${num(leben * 50)} points.`) : '', extra: auf.nach({ gut, serie: maxS, fracht, morgen, voll: morgen && leben === K.h }), facts: [[T('Gelotste Schiffe', 'Ships guided'), num(gut)], [T('Frachter', 'Freighters'), num(fracht)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Gelernte Zeichen', 'Letters used'), num(Object.keys(kennt).length)], [T('Fehler', 'Mistakes'), num(fehler)]] }), morgen ? 1600 : 1000); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); rot -= t; blitz = Math.max(0, blitz - t * 3); ruck = Math.max(0, ruck - t * 3); hell += ((runter ? 1 : 0) - hell) * Math.min(1, t * (runter ? 22 : 7));
        if (runter) { druck += t; if (!lang && druck >= STRICH) { lang = true; N.ton(620, .16, 'sine', .22); CK.sound('tick'); if (z === 'spiel') symbol('-'); } } else if (buf) { ruhe += t; const p = passt(buf); if (ruhe > .55 && p.some(s => code(s) === buf)) pruefe(true); else if (ruhe > 1.8 || !p.length) { buf = ''; } }
        const s = ziel() || schiffe.filter(s => !s.weg).sort((a, b) => b.t - a.t)[0], [lx, ly] = lampe(), w = s ? Math.atan2(bahnY(s.b) - 15 - ly, sx(s) - lx) : .1 + Math.sin(zeit * .6) * .2; strahl += (w - strahl) * Math.min(1, t * 9);
        for (const s of schiffe) { if (s.weg) { s.weg += t; continue; } s.t += s.v * t; if (z === 'spiel' && s.t >= 1) { s.weg = .001; leben--; serie = 0; buf = ''; set('x', '×1'); set('l', leben); ruck = 1; ctx.sound('error'); N.puff(.5, .4, 600); N.ruettel(feld, .7); F.add(sx(s), bahnY(s.b), 20, [V.c('--c1', -.3), V.c(s.farbe), V.c('--sea', .4)], { v: 240 }); if (leben <= 0) { ende(false); break; } } }
        schiffe = schiffe.filter(s => s.weg < 1.2);
        if (z === 'spiel') { const f = klemm(zeit / NACHT, 0, 1); naechst -= t; if (naechst <= 0 || (!schiffe.some(s => !s.weg) && naechst > .5 && (naechst = .5))) if (naechst <= 0) naechst = zeit > NACHT - 4 ? 99 : neu() ? K.i0 + (K.i1 - K.i0) * f : .4; if (zeit > wetter) { wetter = zeit + zw(9, 16); blitz = .9; N.puff(1.3, .22, 300, .25); } set('z', num(Math.max(0, Math.ceil(NACHT - zeit))) + ' s'); if (zeit >= NACHT) ende(true); }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); set('z', NACHT + ' s');
      N.los(ctx, feld, { icon: I_LEUCHT, text: N.isTouch() ? T('Kurz tippen ist ein Punkt, halten ein Strich.', 'A short tap is a dot, holding is a dash.') : T('Leertaste oder Maus: kurz ist ein Punkt, halten ein Strich.', 'Space or mouse: short is a dot, holding is a dash.'), fn() {
        z = 'spiel'; ctx.frame(schritt); ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) ab(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, los); ctx.on(window, 'blur', los);
        const ist = e => [' ', 'Enter', 'ArrowDown'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !frei(e)) return; e.preventDefault(); if (!e.repeat) ab(); }); ctx.on(document, 'keyup', e => { if (ist(e)) los(); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Kristallfall ================= */
  const I_KRISTALL = '<path d="M17 4h14l-2 9H19z"/><path d="M24 17v5M21 28l-4 5" stroke-dasharray="3 4"/><circle cx="25" cy="26" r="3.500"/><path d="M10 27l5 6-5 8-5-8zM36 24l5 6-5 8-5-8zM23 36l4 4-4 5-4-5z"/>';
  CK.game({
    id: 'kristallfall', key: '', name: T('Kristallfall', 'Crystal Drop'), group: 'click', desc: T('Zielen, schießen, prasseln lassen', 'Aim, shoot, let it bounce'), scoreLabel: T('Punkte', 'Points'),
    how: T('Ziel und schieß die Glutkugel in die Höhle. Räum alle orangen Kristalle ab. Fällt die Kugel in die Lore, bekommst du sie zurück.', 'Aim and shoot the ember into the cave. Clear every orange crystal. If the ember lands in the cart, you get it back.'),
    icon: I_KRISTALL, isNew: true, tags: ['zielen', 'physik', 'arcade', 'kugel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(4000, 3500, 3200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { k: 10, glut: 14, vor: 2, lore: 92 }, mittel: { k: 9, glut: 17, vor: 1, lore: 76 }, schwer: { k: 8, glut: 21, vor: 0, lore: 62 } }[ctx.opts.stufe], G = 560, V0 = 470, KR = 7, PR = 11;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['k', K.k, T('Kugeln', 'Embers')], ['g', K.glut, T('orange übrig', 'orange left')], ['h', '1/3', T('Höhle', 'Cave')]], T('Zielen mit Maus, Finger oder Pfeiltasten, schießen mit Loslassen oder Leertaste', 'Aim with mouse, finger or arrow keys, shoot by releasing or with space'));
      const set = N.setzer(ctx), F = N.funken(ctx), auf = N.auftrag(ctx, [
        ['t10', T('Triff 10 Kristalle mit einer Kugel', 'Hit 10 crystals with one ember'), w => w.kette >= 10], ['lo', T('Triff die Lore', 'Land in the cart'), w => w.lore > 0], ['bo', T('Zünde 3 Sprengkristalle', 'Set off 3 blast crystals'), w => w.bomben >= 3],
        ['h2', T('Räum die erste Höhle', 'Clear the first cave'), w => w.hoehle > 0], ['t25', T('Triff 25 Kristalle mit einer Kugel', 'Hit 25 crystals with one ember'), w => w.kette >= 25], ['h3', T('Räum alle drei Höhlen', 'Clear all three caves'), w => w.hoehle > 2]]);
      let z = 'start', zeit = 0, steine = [], baelle = [], kugeln = K.k, hoehle = 0, punkte = 0, schuss = 0, schussP = 0, winkel = .35, taste = 0, loreX = 0, loreD = 1, ruck = 0, maxK = 0, loren = 0, bomben = 0, schuesse = 0, warten = 0, lahm = 1, zeigeT = 0, LW, LH;
      const rest = () => steine.filter(s => s.a === 'glut' && !s.an).length, mult = () => { const q = rest() / K.glut; return q > .7 ? 1 : q > .45 ? 2 : q > .25 ? 3 : q > .1 ? 4 : 5; };
      // Muster in Anteilen des Feldes: x −1..1, y 0..1
      const MUSTER = [
        () => { const r = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) if (y % 2 === 0 || x < 8) r.push([(x + (y % 2) * .5 - 4) / 4.3, y / 6]); return r; },
        () => { const r = []; for (const [cx, cy, n, q] of [[0, .42, 18, .43], [0, .42, 9, .2], [-.72, .2, 8, .17], [.72, .2, 8, .17], [-.7, .84, 8, .16], [.7, .84, 8, .16]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; r.push([cx + Math.cos(a) * q * .95, cy + Math.sin(a) * q]); } return r; },
        () => { const r = []; for (let b = 0; b < 5; b++) for (let i = 0; i < 12; i++) { const x = -.95 + i / 11 * 1.9; r.push([x, .04 + b * .225 + Math.cos(x * 4.4 + b * 1.4) * .075]); } return r; },
        () => { const r = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { r.push([s * (.12 + i * .15), i * .085]); r.push([s * (.95 - i * .15), .5 + i * .08]); r.push([s * (.93 - i * .05), .06 + i * .07]); } for (let i = 0; i < 9; i++) r.push([(i - 4) * .1, .62 + Math.abs(i - 4) * -.035]); for (let i = 0; i < 7; i++) r.push([(i - 3) * .17, 1]); return r; }
      ]; let folge = null;
      const bau = () => {
        folge = folge || CK.shuffle([0, 1, 2, 3]); const roh = MUSTER[folge[hoehle]](), o = LH * .27, ho = LH * .5, b = Math.min(LW - 46, 620) / 2, ps = []; for (const [x, y] of roh) { const q = { x: LW / 2 + x * b, y: o + y * ho }; if (ps.every(p => Math.hypot(p.x - q.x, p.y - q.y) > PR * 2 + 5)) ps.push(q); }
        steine = CK.shuffle(ps).map((p, i) => ({ ...p, a: i < K.glut ? 'glut' : i < K.glut + 2 + hoehle ? 'bombe' : i < K.glut + 4 + hoehle ? 'stern' : 'blau', an: false, t: 0, w: st(i) * TAU, s: st(i + 40) })); baelle = []; set('g', rest()); set('h', hoehle + 1 + '/3');
      };
      const muend = () => [LW / 2 + Math.sin(winkel) * 34, 22 + Math.cos(winkel) * 34];
      const flug = (n, fn) => { const [x, y] = muend(), b = { x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0 }; let treff = 0; for (let i = 0; i < 220; i++) { const s = stoss(b, 1 / 120, true); if (i % 7 === 0) fn(b.x, b.y, i); if (s && ++treff > n) { fn(b.x, b.y, -1); break; } if (b.y > LH * .9 || (n < 0 && i > 34)) break; } };
      // ein kleiner Schritt; gibt den getroffenen Stein zurück
      const stoss = (b, t, probe) => {
        b.vy += G * t; b.x += b.vx * t; b.y += b.vy * t; const wl = Math.max(KR + 4, LW / 2 - 330), wr = LW - wl; if (b.x < wl) { b.x = wl; b.vx = Math.abs(b.vx) * .86; } if (b.x > wr) { b.x = wr; b.vx = -Math.abs(b.vx) * .86; } if (b.y < KR && b.vy < 0) { b.y = KR; b.vy = -b.vy * .7; }
        for (const s of steine) { if (s.weg) continue; const dx = b.x - s.x, dy = b.y - s.y, q = dx * dx + dy * dy, m = PR + KR; if (q >= m * m || !q) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = s.x + nx * m; b.y = s.y + ny * m; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; if (Math.abs(vn) < 40) { b.vx += nx * 26; b.vy += ny * 26; } } return s; } return null;
      };
      const FA = { glut: '--click', bombe: '--lava', stern: '--mind', blau: '--type' };
      const kristall = (g, c, s) => {
        const f = FA[s.a], r = PR + (s.an ? 2.5 : 0) + Math.max(0, s.t) * 5, x = s.x, y = s.y, e = i => { const a = s.w + i / 6 * TAU, l = r * (i % 2 ? .93 : 1.12); return [x + Math.cos(a) * l, y + Math.sin(a) * l]; }; if (s.an) N.schein(g, x, y, r * 2.6, c(f, .4, .75), c(f, .2, 0)); N.oval(g, x + 3, y + 5, r, r * .9, 0, c('--rock', -.7, .5));
        for (let i = 0; i < 6; i++) { const [ax, ay] = e(i), [bx, by] = e(i + 1), li = ((-(ax + bx) / 2 + x) * .5 + (-(ay + by) / 2 + y) * .85) / r; g.fillStyle = c(f, klemm(li * .42 + (s.an ? .42 : -.02), -.5, .85)); N.vieleck(g, [[x - r * .12, y - r * .14], [ax, ay], [bx, by]]); g.fill(); }
        if (s.a === 'bombe') { g.strokeStyle = c('--rock', -.4); g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.moveTo(x - Math.cos(a) * 5, y - Math.sin(a) * 5); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); } g.stroke(); } else if (s.a === 'stern') { N.kreis(g, x - 3.5, y, 2.8, c('--rock', -.4)); N.kreis(g, x + 3.5, y, 2.8, c('--rock', -.4)); }
      };
      const zeichne = V => {
        const g = V.g, c = V.c; V.los(); V.welt(); const S = N.sicht(V), B = S.r - S.l, WF = ['--click', '--type', '--mind'][hoehle], wl = Math.max(4, LW / 2 - 337), wr = LW - wl;
        hinter('h', hoehle, g => {
          g.fillStyle = N.verlauf(g, 0, S.o, 0, S.u, c('--rock', -.72), c('--rock', -.3), c('--rock2', .02)); g.fillRect(S.l, S.o, B, S.u - S.o); N.schein(g, LW / 2, LH * 1.02, LH * .8, c(WF, .1, .5), c(WF, 0, 0));
          for (let r = 0; r < 3; r++) { g.fillStyle = c('--rock', [-.42, -.2, -.5][r], .75); for (let i = 0; i < 11; i++) { const x = S.l + (i + st(i + r * 31)) / 11 * B, w = 26 + st(i + r * 9) * 40, l = 30 + st(i * 3 + r) * (90 - r * 14); N.vieleck(g, [[x - w, S.o], [x + w, S.o], [x + w * .2, S.o + l * .7], [x, S.o + l]]); g.fill(); N.vieleck(g, [[x - w, S.u], [x + w, S.u], [x + w * .25, S.u - l * .5], [x, S.u - l * .75]]); g.fill(); } }
          for (let k = 0; k < 8; k++) { const s = k % 2 ? 1 : -1, x = s < 0 ? wl - 6 : wr + 6, y = S.o + (.12 + ((k >> 1) + st(k)) / 4.4) * (S.u - S.o), f = [WF, '--type', '--sky2'][k % 3], gr = 1 + st(k + 5) * .9; if ((s < 0 ? wl - S.l : S.r - wr) < 30) continue; N.schein(g, x + s * 26, y, 80 * gr, c(f, .1, .28), c(f, 0, 0)); for (let i = 0; i < 6; i++) { const j = [0, 5, 1, 4, 2, 3][i], l = (26 + (j > 1 && j < 4 ? 34 : st(k * 7 + j) * 22)) * gr; g.save(); g.translate(x, y + (j - 2.5) * 7 * gr); g.rotate(s * Math.PI / 2 + (j - 2.5) * .33 * s); const w = 7.5 * gr; g.fillStyle = c(f, -.42); N.vieleck(g, [[-w, 0], [-w, -l * .72], [0, -l], [0, 0]]); g.fill(); g.fillStyle = c(f, .06); N.vieleck(g, [[0, 0], [0, -l], [w, -l * .66], [w, 0]]); g.fill(); g.restore(); } }
          for (const [x, s] of [[wl, -1], [wr, 1]]) { g.fillStyle = c('--rock', .12); g.beginPath(); g.moveTo(x, S.o); for (let i = 0; i <= 12; i++) g.lineTo(x + s * st(i + (s > 0 ? 7 : 0)) * 9, S.o + (S.u - S.o) * i / 12); g.lineTo(x + s * 26, S.u); g.lineTo(x + s * 26, S.o); g.fill(); }
        });
        for (let i = 0; i < 14; i++) { const q = (st(i) + zeit * .03 * (1 + st(i + 4))) % 1; N.kreis(g, wl + st(i + 20) * (wr - wl) + Math.sin(zeit + i) * 12, LH - q * LH, 1.2 + st(i + 8) * 1.8, c('--lava', .2, .55 * Math.sin(q * Math.PI))); }
        if (ruck > 0) g.translate(Math.sin(zeit * 90) * ruck * 5, 0);
        if (z === 'ziel') { const p = []; flug(K.vor - 1, (x, y, i) => p.push([x, y, i])); p.forEach(([x, y, i], k) => { if (i < 0) { g.strokeStyle = c('--sun', .3, .9); g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, KR + 1, 0, 7); g.stroke(); } else N.kreis(g, x, y, 3.2 - k * .05, c('--sun', .3, Math.max(.25, .95 - k * .035))); }); }
        for (const s of steine) if (!s.weg) kristall(g, c, s);
        // Lore
        const ly = LH - 20, lb = K.lore; g.fillStyle = c('--rock', .32); g.fillRect(wl, LH - 5, wr - wl, 4); for (const s of [-1, 1]) { N.kreis(g, loreX + s * lb * .3, LH - 9, 8, c('--rock', -.6)); N.kreis(g, loreX + s * lb * .3, LH - 9, 3.4, c('--c1', -.2)); } g.fillStyle = c('--c2', -.35); N.vieleck(g, [[loreX - lb / 2, ly - 14], [loreX + lb / 2, ly - 14], [loreX + lb * .4, ly + 6], [loreX - lb * .4, ly + 6]]); g.fill(); g.fillStyle = c('--c2'); V.rund(loreX - lb / 2 - 4, ly - 18, lb + 8, 9, 4); g.fill(); V.text('+1', loreX, ly - 1, 13, c('--c2', .75), { w: 800 });
        // Kugeln
        for (const b of baelle) { b.spur.forEach(([x, y], i) => N.kreis(g, x, y, KR * (i + 2) / (b.spur.length + 2), c('--lava', 0, .09 + i * .05))); N.schein(g, b.x, b.y, 24, c('--sun', .3, .7), c('--lava', 0, 0)); N.kreis(g, b.x, b.y, KR, c('--sun', .2)); N.kreis(g, b.x - 2, b.y - 2, 3, '#fff'); }
        // Kanone
        g.save(); g.translate(LW / 2, 22); g.rotate(-winkel); g.fillStyle = c('--rock', -.45); V.rund(-15, 0, 30, 42, 7); g.fill(); g.fillStyle = c('--c1', -.12); V.rund(-13, 0, 26, 36, 6); g.fill(); g.fillStyle = c('--c1', -.4); g.fillRect(4, 0, 9, 34); g.fillStyle = c('--click'); V.rund(-16, 30, 32, 9, 4); g.fill(); if (z === 'ziel' && kugeln) N.kreis(g, 0, 40, KR, c('--sun', .2)); g.restore(); g.fillStyle = c('--rock', .15); g.beginPath(); g.arc(LW / 2, S.o - 2, 34 + (0 - S.o), 0, Math.PI); g.fill(); N.kreis(g, LW / 2, 14, 17, c('--click', -.25)); N.kreis(g, LW / 2, 13, 10, c('--lava', .1 + .1 * Math.sin(zeit * 5)));
        for (let i = 0; i < kugeln - (z === 'ziel' ? 1 : 0); i++) N.kreis(g, wl + 18 + (i % 6) * 15, 16 + Math.floor(i / 6) * 15, 5.5, c('--lava'));
        const m = mult(); V.text('×' + m, wr - 26, 20, 23, c(m > 1 ? '--sun' : '--c1', m > 1 ? .2 : -.3), { display: 1, w: 400 }); if (schuss > 4 && baelle.length) V.text(num(schuss), wr - 26, 48, 18, c('--c1'), { display: 1, w: 400 }); F.draw(V);
      };
      const mass = V => { V.flaeche(245000, .74, 1.62); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)), hinter = N.schicht(V); mass(V); loreX = LW / 2; bau();
      const melde = () => N.daten(feld, { zustand: z, winkel: winkel.toFixed(3), glut: rest(), kugeln, hoehle: hoehle + 1, punkte, ziele: z === 'ziel' ? steine.filter(s => s.a === 'glut' && !s.weg).map(s => Math.atan2(s.x - LW / 2, s.y - 22).toFixed(2)).join() : '' });
      const treffer = s => {
        if (s.an || s.weg) return; s.an = true; s.t = .35; schuss++; maxK = Math.max(maxK, schuss); const m = mult(), p = { glut: 50, bombe: 20, stern: 20, blau: 10 }[s.a] * m; schussP += p; punkte += p; set('p', num(punkte)); N.ton(N.leiter(Math.min(2 + schuss, 19)), .13, 'triangle', .28); if (schuss % 6 === 0) CK.hitze?.gut?.();
        F.add(s.x, s.y, s.a === 'glut' ? 8 : 4, [V.c(FA[s.a], .3), '#ffffff'], { v: 150, r: 3 }); if (schuss % 10 === 0) { const b = schuss * 10; punkte += b; F.text(s.x, s.y - 16, T(`${schuss} Treffer, +${b}`, `${schuss} hits, +${b}`), V.c('--sun', .3), 19); }
        if (s.a === 'glut') { set('g', rest()); if (!rest()) { lahm = .25; ruck = .8; ctx.sound('win'); F.add(s.x, s.y, 50, [V.c('--lava'), V.c('--sun', .3), '#fff'], { v: 330, r: 6 }); N.burst(feld, 24); } }
        if (s.a === 'bombe') { bomben++; ruck = .8; N.puff(.4, .4, 900); F.add(s.x, s.y, 26, [V.c('--lava'), V.c('--click'), '#fff'], { v: 330, r: 6 }); ctx.after(() => { for (const n of steine) if (!n.an && Math.hypot(n.x - s.x, n.y - s.y) < 74) treffer(n); }, 80); }
        if (s.a === 'stern') { F.text(s.x, s.y - 14, T('Zwei Kugeln', 'Double ember'), V.c('--mind', .3), 17); const b = baelle[0]; if (b && baelle.length < 4) baelle.push({ x: b.x, y: b.y, vx: -b.vx - 60, vy: b.vy - 60, spur: [], still: 0 }); }
      };
      const schiess = () => { if (z !== 'ziel' || !kugeln || warten > 0) return; kugeln--; schuesse++; set('k', kugeln); const [x, y] = muend(); z = 'flug'; schuss = 0; schussP = 0; baelle = [{ x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0, spur: [], still: 0 }]; ctx.sound('click'); N.puff(.14, .35, 1800); F.add(x, y, 9, V.c('--sun'), { v: 160 }); };
      const danach = () => {
        lahm = 1; const l = steine.filter(s => s.an && !s.weg); l.forEach((s, i) => ctx.after(() => { s.weg = true; F.add(s.x, s.y, 5, V.c(FA[s.a], .25), { v: 120 }); if (i % 3 === 0) CK.sound('tick'); }, Math.min(700, i * 34))); if (schussP) F.text(LW / 2, LH * .5, '+' + num(schussP), V.c('--sun', .3), 32); else F.text(LW / 2, LH * .5, T('Daneben', 'Missed'), V.c('--c1'), 24); z = 'pause';
        ctx.after(() => {
          if (!rest()) { hoehle++; const b = kugeln * 150; punkte += 500 + b; set('p', num(punkte)); if (hoehle > 2) { hoehle = 2; return fertig(3); } F.text(LW / 2, LH * .42, T(`Höhle geräumt, +${num(500 + b)}`, `Cave cleared, +${num(500 + b)}`), V.c('--sun', .3), 26); kugeln = Math.min(12, kugeln + (K.k >> 1)); set('k', kugeln); bau(); z = 'ziel'; warten = .5; }
          else if (!kugeln) fertig(hoehle); else { z = 'ziel'; warten = .1; } melde();
        }, Math.min(800, l.length * 34) + 350);
      };
      const fertig = h => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte, note: h > 2 ? T('Alle drei Höhlen geräumt.', 'All three caves cleared.') : '', extra: auf.nach({ kette: maxK, lore: loren, bomben, hoehle: h }), facts: [[T('Geräumte Höhlen', 'Caves cleared'), num(h)], [T('Schüsse', 'Shots'), num(schuesse)], [T('Beste Kugel', 'Best ember'), num(maxK) + ' ' + T('Treffer', 'hits')], [T('In die Lore', 'Into the cart'), num(loren)]] }), 700); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; warten -= t; ruck = Math.max(0, ruck - t * 3.5); F.step(t); if (taste) winkel = klemm(winkel + taste * t * (zeigeT = Math.min(1.5, zeigeT + t * 1.6)), -1.42, 1.42); else zeigeT = .25; for (const s of steine) s.t -= t * 2;
        const wl = Math.max(4, LW / 2 - 337) + K.lore / 2 + 8; loreX += loreD * (95 + hoehle * 25) * t; if (loreX > LW - wl) { loreX = LW - wl; loreD = -1; } if (loreX < wl) { loreX = wl; loreD = 1; }
        if (z === 'flug') {
          const tt = t * lahm, n = Math.ceil(tt * 1000 / 4); for (const b of baelle.slice()) { for (let i = 0; i < n && !b.aus; i++) { const s = stoss(b, tt / n); if (s) treffer(s); if (b.y > LH - 40 && b.y < LH - 24 && b.vy > 0 && Math.abs(b.x - loreX) < K.lore / 2 + 3) { b.aus = true; loren++; kugeln = Math.min(12, kugeln + 1); set('k', kugeln); ctx.sound('hit'); F.text(loreX, LH - 56, T('Kugel zurück', 'Ember back'), V.c('--c2', .4), 19); F.add(loreX, LH - 36, 14, V.c('--sun'), { v: 200, a0: -2.6, a1: -.5 }); } else if (b.y > LH + 12) b.aus = true; }
            b.spur.push([b.x, b.y]); if (b.spur.length > 7) b.spur.shift(); b.still = Math.hypot(b.vx, b.vy) < 70 ? b.still + t : Math.max(0, b.still - t * .5); b.alt = (b.alt || 0) + t;
            if (b.still > .5 || b.alt > 9) { for (const s of steine) if (s.an && !s.weg && Math.hypot(s.x - b.x, s.y - b.y) < (b.alt > 9 ? 90 : 34)) { s.weg = true; F.add(s.x, s.y, 5, V.c(FA[s.a], .2), { v: 110 }); } b.still = 0; b.vx += b.vx < 0 ? -30 : 30; if (b.alt > 9) b.alt = 7; } }
          baelle = baelle.filter(b => !b.aus); if (!baelle.length) danach();
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); let ziehen = false;
      N.los(ctx, feld, { icon: I_KRISTALL, text: N.isTouch() ? T('Ziehen zum Zielen, loslassen zum Schießen.', 'Drag to aim, let go to shoot.') : T('Mit der Maus zielen und klicken. Oder Pfeiltasten und Leertaste.', 'Aim with the mouse and click. Or use arrow keys and space.'), fn() {
        z = 'ziel'; warten = .25; ctx.frame(schritt); const ziele = e => { const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s - LW / 2, y = (e.clientY - r.top - V.oy) / V.s - 22; winkel = klemm(Math.atan2(x, Math.max(y, 4)), -1.42, 1.42); };
        ctx.on(feld, 'pointermove', e => { if (e.pointerType === 'mouse' || ziehen) ziele(e); }); ctx.on(feld, 'pointerdown', e => { if (e.button || !e.isPrimary) return; ziehen = true; ziele(e); try { feld.setPointerCapture(e.pointerId); } catch { } }); ctx.on(feld, 'pointerup', e => { if (!ziehen || !e.isPrimary) return; ziehen = false; ziele(e); schiess(); }); ctx.on(feld, 'pointercancel', () => { ziehen = false; });
        const ri = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }; ctx.on(document, 'keydown', e => { if (!frei(e)) return; if (ri[e.key]) { e.preventDefault(); taste = ri[e.key]; } else if ([' ', 'Enter', 'ArrowDown'].includes(e.key)) { e.preventDefault(); if (!e.repeat) schiess(); } }); ctx.on(document, 'keyup', e => { if (ri[e.key] === taste) taste = 0; }); ctx.on(window, 'blur', () => { taste = 0; });
      } }); auf.vor(feld);
    }
  });

  /* ================= Magmahaken ================= */
  const I_HAKEN = '<path d="M8 8h32M24 8v18"/><circle cx="24" cy="8" r="4"/><path d="M24 26c-9 2-9 12-3 14M24 26c9 2 9 12 3 14"/><path d="M4 32l5-4 4 5-3 6H5zM36 34l4-3 4 4-2 6h-5z"/>';
  CK.game({
    id: 'haken', key: '', name: T('Magmahaken', 'Magma Hook'), group: 'click', desc: T('Schätze aus der Tiefe ziehen', 'Haul treasure from the deep'), scoreLabel: T('Beute', 'Loot'),
    how: T('Der Haken pendelt. Klick, und er schießt hinunter. Schwere Brocken ziehen langsam. Hol genug Beute, dann geht es eine Schicht tiefer und du bekommst Zeit dazu.', 'The hook swings. Click and it shoots down. Heavy lumps come up slowly. Haul enough loot to drop to the next layer and gain time.'),
    icon: I_HAKEN, isNew: true, tags: ['timing', 'zielen', 'schatz', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2600, 2400, 2100), unit: T('Gold', 'gold'), limit: [0, 60000],
    mount(ctx) {
      const K = { leicht: { w: 1.35, t: 45, plus: 13, q: .45, tnt: 4, lava: 0 }, mittel: { w: 1.75, t: 42, plus: 11.5, q: .52, tnt: 3, lava: 1 }, schwer: { w: 2.25, t: 40, plus: 10.5, q: .58, tnt: 2, lava: 2 } }[ctx.opts.stufe], OBEN = 74, AMAX = 1.22;
      const feld = N.feld(ctx, [['p', 0, T('Beute', 'Loot')], ['q', '', T('fehlen noch', 'still needed')], ['z', K.t + ' s', T('Zeit', 'Time')], ['d', K.tnt, T('Sprengstoff', 'Dynamite')]], T('Haken: Leertaste oder Tippen schießt ihn ab, beim Ziehen sprengt die Pfeiltaste nach oben den Fang weg', 'Hook: space or tap fires it, up arrow blasts the catch away while reeling'));
      const set = N.setzer(ctx), F = N.funken(ctx), auf = N.auftrag(ctx, [
        ['s2', T('Erreiche Schicht 2', 'Reach layer 2'), w => w.schicht >= 2], ['k3', T('Hol 3 Kristalle in einer Runde', 'Haul 3 crystals in one round'), w => w.kristall >= 3], ['m1', T('Fang einen Maulwurf', 'Catch a mole'), w => w.maulwurf > 0],
        ['s4', T('Erreiche Schicht 4', 'Reach layer 4'), w => w.schicht >= 4], ['r6', T('6 Fänge in Folge ohne Leerzug', '6 catches in a row without a miss'), w => w.serie >= 6], ['g5', T('Hol 5.000 Gold in einer Runde', 'Haul 5,000 gold in one round'), w => w.punkte >= 5000]]);
      const ART = { gold1: { r: 11, w: 60, g: 1.25 }, gold2: { r: 17, w: 130, g: 2 }, gold3: { r: 27, w: 320, g: 3.6 }, stein: { r: 20, w: 12, g: 3 }, fels: { r: 28, w: 25, g: 4.6 }, kristall: { r: 11, w: 280, g: 1 }, fossil: { r: 16, w: 170, g: 1.7 }, sack: { r: 14, w: 0, g: 1.5 }, fass: { r: 16, w: 5, g: 1 }, maulwurf: { r: 14, w: 220, g: 1.3 }, lava: { r: 17, w: 0, g: 1 } };
      let z = 'start', zeit = 0, uhr = K.t, schicht = 1, dinge = [], punkte = 0, gesamt = 0, quote = 0, phase = 0, winkel = 0, haken = 'pendel', len = 26, fang = null, tnt = K.tnt, fahrt = 0, ruck = 0, heiss = 0, serie = 0, maxS = 0, zahl = {}, zuege = 0, wurf = null, warn = 11, LW, LH;
      const spitze = () => [LW / 2 + Math.sin(winkel) * len, OBEN - 12 + Math.cos(winkel) * len];
      const bau = () => {
        dinge = []; gesamt = 0; const s = schicht, l = ['gold3', 'gold2', 'gold2', 'gold2', 'gold1', 'gold1', 'gold1', 'gold1', 'kristall', 'fossil', 'sack', 'stein', 'stein', 'maulwurf'];
        for (let i = 0; i < Math.min(5, s - 1); i++) l.push(CK.pick(['stein', 'fels'])); if (s > 1) l.push('kristall', 'fass', 'fels'); if (s > 2) l.push('maulwurf', 'fass'); for (let i = 0; i < Math.min(4, K.lava * (s - 1)); i++) l.push('lava');
        l.sort((a, b) => ART[b].r - ART[a].r); const b = Math.min(LW * .5 - 26, 330);
        for (const a of l) { const A = ART[a]; for (let k = 0; k < 50; k++) { const tief = a === 'kristall' || a === 'gold3' ? zw(.5, 1) : zw(.12, 1), x = LW / 2 + zw(-1, 1) * b, y = OBEN + 54 + tief * (LH - OBEN - 54 - A.r - 14); if (Math.abs(Math.atan2(x - LW / 2, y - OBEN)) > AMAX - .06 || dinge.some(d => Math.hypot(d.x - x, d.y - y) < d.r + A.r + 7)) continue; dinge.push({ a, x, y, x0: x, r: A.r, n: dinge.length + s * 20, d: CK.rand() < .5 ? -1 : 1 }); gesamt += A.w; break; } }
        quote = punkte + Math.round(gesamt * Math.min(.8, K.q + s * .03) / 10) * 10; set('q', num(quote - punkte)); zeichneNeu++;
      }; let zeichneNeu = 0;
      const klumpen = (g, c, x, y, r, n, f, ecken = 9) => { const p = q => Array.from({ length: ecken }, (_, i) => { const a = i / ecken * TAU + n, l = r * q * (.86 + st(n + i) * .24); return [x + Math.cos(a) * l, y + Math.sin(a) * l * .92]; }); g.fillStyle = c('--rock', -.6, .45); N.vieleck(g, p(1.02).map(([a, b]) => [a + 3, b + 5])); g.fill(); g.fillStyle = c(f, -.34); N.vieleck(g, p(1)); g.fill(); g.fillStyle = c(f); N.vieleck(g, p(.88).map(([a, b]) => [a - r * .06, b - r * .1])); g.fill(); g.fillStyle = c(f, .4); N.vieleck(g, p(.42).map(([a, b]) => [a - r * .28, b - r * .34])); g.fill(); };
      const ding = (g, c, d) => {
        const { x, y, r, a, n } = d; if (a.startsWith('gold')) { klumpen(g, c, x, y, r, n, '--lava'); const gl = Math.sin(zeit * 2 + n * 1.7); if (gl > .8) { g.fillStyle = '#fff'; const q = (gl - .8) * 26, gx = x - r * .3, gy = y - r * .4; N.vieleck(g, [[gx, gy - q], [gx + 1.5, gy - 1.5], [gx + q, gy], [gx + 1.5, gy + 1.5], [gx, gy + q], [gx - 1.5, gy + 1.5], [gx - q, gy], [gx - 1.5, gy - 1.5]]); g.fill(); } }
        else if (a === 'stein' || a === 'fels') { klumpen(g, c, x, y, r, n, '--c1', 7); g.fillStyle = c('--rock', .1, .62); g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.fill(); g.strokeStyle = c('--rock', -.35); g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * .4, y - r * .2); g.lineTo(x, y + r * .1); g.lineTo(x - r * .1, y + r * .5); g.stroke(); }
        else if (a === 'kristall') { N.schein(g, x, y, r * 2.6, c('--type', .4, .55), c('--type', 0, 0)); const p = [[0, -r * 1.35], [r * .85, -r * .3], [r * .5, r * 1.1], [-r * .5, r * 1.1], [-r * .85, -r * .3]].map(([a, b]) => [x + a, y + b]); g.fillStyle = c('--type', .1); N.vieleck(g, p); g.fill(); g.fillStyle = c('--type', .55); N.vieleck(g, [p[0], [x, y + r * 1.1], p[3], p[4]]); g.fill(); g.fillStyle = c('--type', -.3); N.vieleck(g, [p[1], p[2], [x + r * .15, y - r * .1]]); g.fill(); }
        else if (a === 'fossil') { g.strokeStyle = c('--c1', -.45); g.lineCap = 'round'; for (const [w, f, o] of [[8, -.45, 2], [5.5, 0, 0]]) { g.strokeStyle = c('--c1', f); g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 26; i++) { const q = i / 26, k = q * TAU * 1.6 + n, l = r * (1 - q * .82); g.lineTo(x + Math.cos(k) * l, y + Math.sin(k) * l + o); } g.stroke(); } }
        else if (a === 'sack') { g.fillStyle = c('--sky2', -.5); g.beginPath(); g.moveTo(x - 5, y - r); g.quadraticCurveTo(x - r * 1.4, y + r, x, y + r); g.quadraticCurveTo(x + r * 1.4, y + r, x + 5, y - r); g.fill(); g.fillStyle = c('--sky2', -.25); g.beginPath(); g.moveTo(x - 5, y - r); g.quadraticCurveTo(x - r * 1.3, y + r * .8, x - 2, y + r * .85); g.quadraticCurveTo(x + r, y + r * .7, x + 4, y - r); g.fill(); g.fillStyle = c('--click'); V.rund(x - 7, y - r + 1, 14, 4, 2); g.fill(); V.text('?', x, y + 4, 16, '#2a0d1c', { display: 1, w: 400 }); }
        else if (a === 'fass') { g.fillStyle = c('--click', -.4); V.rund(x - 12, y - 15, 24, 31, 6); g.fill(); g.fillStyle = c('--click'); V.rund(x - 12, y - 15, 17, 31, 6); g.fill(); g.fillStyle = c('--rock', -.3); g.fillRect(x - 12, y - 8, 24, 3); g.fillRect(x - 12, y + 6, 24, 3); g.fillStyle = c('--sun'); g.beginPath(); g.moveTo(x, y - 5); g.quadraticCurveTo(x + 7, y + 1, x, y + 5); g.quadraticCurveTo(x - 7, y + 1, x, y - 5); g.fill(); }
        else if (a === 'maulwurf') { const s = d.d; g.fillStyle = c('--rock', -.55, .5); V.rund(x - s * 30 - 22, y + 2, 44, 12, 6); g.fill(); g.save(); g.translate(x, y); g.scale(s, 1); N.oval(g, 0, 1, 19, 13, 0, c('--rock2', .32)); N.oval(g, -2, -3, 14, 8, 0, c('--rock2', .5)); N.oval(g, 17, 3, 7, 5, .2, c('--sky2')); N.kreis(g, 22, 2, 3, c('--click')); N.kreis(g, 9, -4, 3, '#fff'); N.kreis(g, 10, -4, 1.6, '#1b0b18'); g.fillStyle = c('--lava'); g.beginPath(); g.arc(4, -8, 9, Math.PI, 0); g.fill(); g.fillRect(-6, -9, 23, 3); N.kreis(g, 11, -12, 3, '#fff'); const k = Math.sin(zeit * 12) * 3; N.oval(g, 9 + k, 12, 6, 3.5, .3, c('--sky2')); N.oval(g, -8 - k, 12, 6, 3.5, -.3, c('--sky2')); g.fillStyle = c('--type', .4); N.vieleck(g, [[-20, -9], [-13, -14], [-8, -8], [-14, -1]]); g.fill(); g.restore(); }
        else if (a === 'lava') { N.schein(g, x, y, r * 2, c('--click', .1, .6), c('--click', 0, 0)); N.oval(g, x, y, r * 1.2, r * .9, 0, c('--click', -.35)); N.oval(g, x, y - 1, r, r * .7, 0, c('--click')); N.oval(g, x - 2, y - 2, r * .7, r * .42, 0, c('--lava')); for (let i = 0; i < 3; i++) { const q = (zeit * .8 + i / 3 + n) % 1; N.kreis(g, x + (i - 1) * 7, y - q * 15, 3.5 * (1 - q), c('--lava', .3, 1 - q)); } }
      };
      const zeichne = V => {
        const g = V.g, c = V.c; V.los(); V.welt(); const S = N.sicht(V), B = S.r - S.l, dy = fahrt > 0 ? (fahrt > .5 ? -(1 - fahrt) * 2 : fahrt * 2) * LH : 0, tief = Math.min(1, (schicht - 1) / 6);
        hinter('h', schicht, g => {
          const bo = [['--sky2', -.52], ['--rock2', .08], ['--rock2', -.18], ['--rock', .06], ['--rock', -.25]]; g.fillStyle = c('--rock2'); g.fillRect(S.l, S.o, B, S.u - S.o);
          bo.forEach(([f, k], i) => { const y0 = OBEN - 8 + i * (LH - OBEN) / 4.6; g.fillStyle = c(f, k - tief * .28); g.beginPath(); g.moveTo(S.l, S.u); for (let x = S.l; x <= S.r + 20; x += 20) g.lineTo(x, y0 + (i ? Math.sin(x / 70 + i * 2 + schicht) * 11 + Math.sin(x / 27 + i) * 4 : 0)); g.lineTo(S.r + 20, S.u); g.fill(); });
          for (let i = 0; i < 70; i++) { const x = S.l + st(i + schicht) * B, y = OBEN + 14 + st(i + 90) * (S.u - OBEN), q = 2 + st(i + 5) * 6; g.fillStyle = i % 3 ? c('--rock', -.4, .32) : c('--sky2', 0, .17); N.vieleck(g, [[x - q, y], [x, y - q * .7], [x + q, y + 1], [x + 1, y + q * .6]]); g.fill(); }
          g.strokeStyle = c('--rock', -.4, .5); g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = S.l + st(i + 200) * B; g.beginPath(); g.moveTo(x, OBEN - 8); g.quadraticCurveTo(x + 14, OBEN + 14, x + (st(i) - .5) * 30, OBEN + 18 + st(i + 3) * 26); g.stroke(); }
          N.schein(g, LW / 2, S.u + 120 - tief * 60, 330, c('--click', 0, .3 + tief * .35), c('--click', 0, 0));
        });
        // Himmel oder Schachtdecke
        g.fillStyle = schicht === 1 ? N.verlauf(g, 0, S.o, 0, OBEN, c('--sky1'), c('--sky2')) : N.verlauf(g, 0, S.o, 0, OBEN, c('--rock', -.75), c('--rock', -.4)); g.fillRect(S.l, S.o, B, OBEN - 8 - S.o); if (schicht === 1) { g.fillStyle = c('--sun'); g.beginPath(); g.arc(LW * .78, OBEN - 12, 27, Math.PI, 0); g.fill(); g.fillStyle = c('--rock2'); g.beginPath(); g.moveTo(LW * .1 - 100, OBEN - 8); g.lineTo(LW * .1 - 20, OBEN - 62); g.lineTo(LW * .1 + 18, OBEN - 62); g.lineTo(LW * .1 + 110, OBEN - 8); g.fill(); g.fillStyle = c('--reflex'); V.rund(S.l - 9, OBEN - 14, B + 18, 10, 4); g.fill(); } else { for (let i = 0; i < 7; i++) { const x = S.l + (i + .5) / 7 * B; g.fillStyle = c('--rock', .16); g.fillRect(x - 5, S.o, 10, OBEN - 8 - S.o); N.schein(g, x + 30, S.o + 24, 34, c('--sun', .1, .55), c('--sun', 0, 0)); N.kreis(g, x + 30, S.o + 24, 5, c('--sun')); } g.fillStyle = c('--rock', .2); g.fillRect(S.l, OBEN - 14, B, 7); }
        if (ruck > 0) g.translate(Math.sin(zeit * 90) * ruck * 5, 0); g.save(); g.translate(0, dy); if (dy) g.globalAlpha = Math.max(0, 1 - Math.abs(dy) / LH);
        for (const d of dinge) if (d !== fang) ding(g, c, d); g.restore();
        // Winde
        const wx = LW / 2, wy = OBEN - 12, [hx, hy] = spitze(); g.fillStyle = c('--rock', -.45); for (const s of [-1, 1]) N.kreis(g, wx + s * 26, OBEN - 13, 9, c('--rock', -.6)); g.fillStyle = c('--c2', -.35); V.rund(wx - 42, OBEN - 34, 84, 20, 6); g.fill(); g.fillStyle = c('--c2'); V.rund(wx - 42, OBEN - 34, 84, 13, 6); g.fill(); g.fillStyle = c('--c1'); V.rund(wx + 8, OBEN - 60, 30, 28, 5); g.fill(); g.fillStyle = c('--type', -.4); V.rund(wx + 13, OBEN - 55, 20, 15, 3); g.fill(); N.kreis(g, wx + 23, OBEN - 44, 7, c('--sky2')); g.fillStyle = c('--lava'); g.beginPath(); g.arc(wx + 23, OBEN - 46, 8, Math.PI, 0); g.fill(); g.fillRect(wx + 14, OBEN - 47, 20, 2.5); N.kreis(g, wx + 21, OBEN - 43, 1.4, '#1b0b18'); N.kreis(g, wx + 26, OBEN - 43, 1.4, '#1b0b18');
        N.kreis(g, wx - 14, OBEN - 38, 12, c('--click', -.3)); N.kreis(g, wx - 14, OBEN - 38, 8, c('--click')); g.strokeStyle = c('--c1'); g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 3; i++) { const a = len * .06 + i * 2.1; g.moveTo(wx - 14, OBEN - 38); g.lineTo(wx - 14 + Math.cos(a) * 8, OBEN - 38 + Math.sin(a) * 8); } g.stroke();
        if (haken === 'pendel' && z === 'spiel') { g.strokeStyle = c('--c1', 0, .3); g.lineWidth = 2; g.setLineDash([3, 9]); g.beginPath(); g.moveTo(hx, hy); g.lineTo(wx + Math.sin(winkel) * 130, wy + Math.cos(winkel) * 130); g.stroke(); g.setLineDash([]); }
        g.strokeStyle = c('--rock', -.6); g.lineWidth = 5; g.beginPath(); g.moveTo(wx, wy); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = c('--c1', -.1); g.lineWidth = 2; g.stroke(); if (fang) { const [fx, fy] = [hx + Math.sin(winkel) * (fang.r + 3), hy + Math.cos(winkel) * (fang.r + 3)]; fang.x = fx; fang.y = fy; ding(g, c, fang); }
        g.save(); g.translate(hx, hy); g.rotate(-winkel); const auf1 = fang ? klemm(fang.r / 14, .5, 1.5) : haken === 'pendel' ? .85 : 1.15; g.lineCap = 'round'; for (const [w, f] of [[8, c('--rock', -.6)], [4.5, heiss > 0 ? c('--click', .2) : c('--c1')]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(0, -3); g.quadraticCurveTo(s * 15 * auf1, 1, s * 11 * auf1, 14); g.lineTo(s * 5 * auf1, 18); } g.stroke(); } N.kreis(g, 0, -4, 5, c('--click')); g.restore();
        if (wurf) { N.kreis(g, wurf.x, wurf.y, 5, c('--click')); N.kreis(g, wurf.x + 3, wurf.y - 5, 3, c('--sun')); }
        F.draw(V); g.fillStyle = c('--rock', -.55, .82); V.rund(S.l + 10, S.o + 9, 112, 27, 13); g.fill(); V.text(T(`Schicht ${schicht}`, `Layer ${schicht}`), S.l + 66, S.o + 23, 16, c('--c1'), { w: 700 });
        const q = klemm(1 - (quote - punkte) / Math.max(1, quote - start), 0, 1), bw = 128; g.fillStyle = c('--rock', -.55, .82); V.rund(S.r - bw - 14, S.o + 11, bw, 20, 10); g.fill(); g.fillStyle = c('--lava'); V.rund(S.r - bw - 10, S.o + 15, Math.max(12, (bw - 8) * q), 12, 6); g.fill();
      }; let start = 0;
      const mass = V => { V.flaeche(245000, .78, 1.95); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)), hinter = N.schicht(V); mass(V); bau();
      const melde = () => { const zi = dinge.filter(d => d !== fang).map(d => `${d.a}:${Math.atan2(d.x - LW / 2, d.y - OBEN + 12).toFixed(3)}:${(Math.asin(Math.min(1, d.r / Math.hypot(d.x - LW / 2, d.y - OBEN + 12)))).toFixed(3)}:${Math.round(Math.hypot(d.x - LW / 2, d.y - OBEN + 12))}`).join(); N.daten(feld, { zustand: z, haken, winkel: winkel.toFixed(3), fang: fang ? fang.a : '', dinge: zi, schicht, punkte, tnt }); };
      const spreng = d => { ruck = 1; N.puff(.5, .45, 900); F.add(d.x, d.y, 34, [V.c('--lava'), V.c('--click'), '#fff', V.c('--rock2')], { v: 340, r: 6 }); dinge = dinge.filter(o => o === fang || o === d || Math.hypot(o.x - d.x, o.y - d.y) > 88 + o.r * .5); dinge = dinge.filter(o => o !== d); };
      const schiess = () => { if (z !== 'spiel' || haken !== 'pendel' || fahrt > 0 || heiss > 0) return; haken = 'raus'; zuege++; ctx.sound('click'); N.ton(300, .25, 'sawtooth', .07, 90); };
      const sprengen = () => { if (z !== 'spiel' || haken !== 'rein' || !fang || !tnt || wurf) return; tnt--; set('d', tnt); wurf = { x: LW / 2, y: OBEN - 20 }; N.ton(500, .2, 'triangle', .2, 900); };
      const einholen = () => {
        const d = fang; fang = null; haken = 'pendel'; len = 26; if (!d) { serie = 0; return; } dinge = dinge.filter(o => o !== d); zahl[d.a] = (zahl[d.a] || 0) + 1; let w = ART[d.a].w * (d.a === 'stein' || d.a === 'fels' ? 1 : 1 + (schicht - 1) * .1); const x = LW / 2 - 70, y = OBEN - 34;
        if (d.a === 'stein' || d.a === 'fels' || d.a === 'fass') serie = 0; else { serie++; maxS = Math.max(maxS, serie); if (serie >= 3) w *= 1 + Math.min(5, serie - 2) * .1; }
        if (d.a === 'sack') { const g = CK.rand(); if (g < .35) { uhr += 6; F.text(x, y, '+6 s', V.c('--type', .5), 24); } else if (g < .6) { tnt += 2; set('d', tnt); F.text(x, y, T('+2 Sprengstoff', '+2 dynamite'), V.c('--click', .4), 19); } else w = CK.pick([90, 200, 400]); }
        w = Math.round(w / 5) * 5; punkte += w; set('p', num(punkte)); set('q', num(Math.max(0, quote - punkte))); if (w) F.text(x, y, '+' + num(w), V.c('--sun', .3), 18 + Math.min(12, w / 30)); if (w >= 55) { ctx.sound('combo', Math.min(14, 2 + Math.round(w / 40))); F.add(LW / 2, OBEN - 10, 8 + w / 20, [V.c('--lava'), V.c('--sun', .3)], { v: 220, a0: -2.8, a1: -.3 }); } else CK.sound('tick');
        if (punkte >= quote) tiefer();
      };
      const tiefer = () => { fahrt = 1; const p = Math.max(2, Math.round(K.plus - (schicht - 1) * 1.6)); uhr += p; ctx.sound('win'); N.puff(1, .3, 500); F.text(LW / 2, LH * .45, T(`Schicht ${schicht + 1}, +${num(p)} s`, `Layer ${schicht + 1}, +${num(p)} s`), V.c('--sun', .3), 30); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; ruck = Math.max(0, ruck - t * 3.5); F.step(t); heiss -= t;
        if (z === 'spiel') {
          if (fahrt > 0) { const a = fahrt; fahrt = Math.max(0, fahrt - t * 1.05); if (a > .5 && fahrt <= .5) { schicht++; start = punkte; haken = 'pendel'; fang = null; len = 26; bau(); } }
          else { uhr -= t; const tempo = K.w * (1 + (schicht - 1) * .07); if (haken === 'pendel') { phase += t * tempo; winkel = Math.sin(phase) * AMAX; } }
          for (const d of dinge) if (d.a === 'maulwurf' && d !== fang) { d.x += d.d * (34 + schicht * 5) * t; const gr = Math.min(120, LW * .2); if (Math.abs(d.x - d.x0) > gr || Math.abs(d.x - LW / 2) > LW / 2 - 24) d.d = d.x > d.x0 ? -1 : 1; }
          if (haken === 'raus') {
            len += 460 * t; const [x, y] = spitze(), tx = x + Math.sin(winkel) * 12, ty = y + Math.cos(winkel) * 12, d = dinge.find(d => Math.hypot(d.x - tx, d.y - ty) < d.r + 9);
            if (d) { if (d.a === 'lava') { heiss = 1.1; haken = 'rein'; serie = 0; ctx.sound('error'); N.puff(.5, .35, 2400); uhr -= 1; F.text(d.x, d.y - 26, T('Zu heiß, −1 s', 'Too hot, −1 s'), V.c('--click', .4), 18); F.add(d.x, d.y, 16, V.c('--lava'), { v: 220 }); } else if (d.a === 'fass') { spreng(d); haken = 'rein'; } else { fang = d; haken = 'rein'; F.add(d.x, d.y, 6, V.c('--rock2', .4), { v: 120 }); ctx.sound('hit'); if (ART[d.a].g > 3) ruck = .4; } }
            else if (y > LH - 8 || Math.abs(x - LW / 2) > LW / 2 - 6) { haken = 'rein'; N.ton(120, .1, 'square', .1, 70); }
          } else if (haken === 'rein') { const v = 420 / (fang ? ART[fang.a].g : 1); len -= v * t; if (fang && Math.floor(zeit * 7) !== Math.floor((zeit - t) * 7)) N.ton(130 + v * .3, .03, 'square', .04); if (len <= 26) einholen(); }
          if (wurf) { const [x, y] = spitze(), d = Math.hypot(x - wurf.x, y - wurf.y), v = 720 * t; if (d < v + 8 || !fang) { wurf = null; if (fang) { const f = fang; fang = null; ruck = .7; N.puff(.35, .4, 900); F.add(f.x, f.y, 24, [V.c('--lava'), V.c('--click'), '#fff'], { v: 280 }); dinge = dinge.filter(o => o !== f); } } else { wurf.x += (x - wurf.x) / d * v; wurf.y += (y - wurf.y) / d * v; } }
          set('z', num(Math.max(0, Math.ceil(uhr))) + ' s'); const s = Math.ceil(uhr); if (uhr < 10 && s !== warn) { warn = s; if (s > 0) CK.sound('tick'); } $('[data-z]', ctx.el).classList.toggle('knapp', uhr < 10);
          if (uhr <= 0) { z = 'ende'; ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ schicht, kristall: zahl.kristall || 0, maulwurf: zahl.maulwurf || 0, serie: maxS, punkte }), facts: [[T('Schicht', 'Layer'), num(schicht)], [T('Züge', 'Throws'), num(zuege)], [T('Kristalle', 'Crystals'), num(zahl.kristall || 0)], [T('Maulwürfe', 'Moles'), num(zahl.maulwurf || 0)], [T('Beste Serie', 'Best streak'), num(maxS)]] }), 700); }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_HAKEN, text: N.isTouch() ? T('Tippen schießt den Haken. Tippst du beim Ziehen, sprengst du den Fang weg.', 'Tap to fire the hook. Tap while reeling to blast the catch away.') : T('Klick oder Leertaste schießt den Haken. Pfeil hoch oder Rechtsklick sprengt schweren Fang weg.', 'Click or space fires the hook. Up arrow or right click blasts a heavy catch away.'), fn() {
        z = 'spiel'; ctx.frame(schritt); let zuletzt = 0; ctx.on(feld, 'contextmenu', e => e.preventDefault());
        ctx.on(feld, 'pointerdown', e => { if (e.button === 2) return sprengen(); if (e.button || !e.isPrimary) return; if (haken === 'pendel') { zuletzt = zeit; schiess(); } else if (e.pointerType !== 'mouse' && fang && ART[fang.a].g >= 2 && zeit - zuletzt > .5) sprengen(); });
        ctx.on(document, 'keydown', e => { if (!frei(e)) return; if ([' ', 'Enter', 'ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); if (!e.repeat) schiess(); } else if (['ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); if (!e.repeat) sprengen(); } });
      } }); auf.vor(feld);
    }
  });
}
