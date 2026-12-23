/* Neue Spiele 5: Helfer (Wärmefeld in Weltkoordinaten, Aufträge), Aufstieg, Morse, Fallkörper, Greifer. Braucht CK.neu aus neu-1.js. */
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
  N.vieleck = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  N.kreis = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
  const hz = N.hz = (v, a = 1) => { const [r, g, b] = CK.heatRGB(v); return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a < .004 ? 0 : a.toFixed(3)})`; };
  N.auf = v => CK.feel.auf(v); // Schriftfarbe auf hz(v)
  N.ring = (g, x, y, r, f, w = 2) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); };
  N.strich = (g, f, w, ...p) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  N.raute = (g, x, y, r, b = 1) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * b, y); g.lineTo(x, y + r); g.lineTo(x - r * b, y); g.closePath(); };
  /* Wärmefeld in Weltkoordinaten: wie CK.waerme, aber die Quellen wandern mit der Kamera (schieb) und können je Bild frei gesetzt werden.
     heiz(x, y, kraft, radius, dauer): Quelle, die auskühlt. add/text/step wie N.funken, damit Aufprall und Punkte gleich aufgerufen werden.
     draw(V, {punkte: [[x, y, kraft, radius]], grund: (x, y) => v}) leert die Bühne und malt das Feld, texte(V) kommt am Schluss darüber. */
  N.warm = ctx => {
    let q = [], tx = [], w = 0, ho = 0, a, img; const cv = document.createElement('canvas'), g2 = cv.getContext('2d'), Z = 8;
    const F = {
      heiz(x, y, kraft, radius, dauer = .6) { if (ctx.reduced) dauer *= .5; q.push({ x, y, k: kraft, r: radius, l: dauer, d: dauer }); if (q.length > 170) q.shift(); },
      add(x, y, n) { F.heiz(x, y, Math.min(1, .3 + n / 34), 10 + Math.sqrt(n) * 7, .35 + n / 70); },
      text(x, y, t, _, gr = 18) { tx.push({ x, y, t, gr: Math.min(gr, 30), l: 1 }); if (tx.length > 6) tx.shift(); },
      schieb(dx, dy) { for (const p of q) { p.x += dx; p.y += dy; } for (const p of tx) { p.x += dx; p.y += dy; } },
      step(t) { for (const p of q) p.l -= t; q = q.filter(p => p.l > 0); for (const p of tx) { p.y -= 16 * t; p.l -= t * 1.35; } tx = tx.filter(p => p.l > 0); },
      draw(V, { punkte = [], grund } = {}) {
        const g = V.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, V.cv.width, V.cv.height); if (!q.length && !punkte.length && !grund) return;
        const nw = Math.ceil(V.pw / Z) + 1, nh = Math.ceil(V.ph / Z) + 1; if (nw !== w || nh !== ho) { w = cv.width = nw; ho = cv.height = nh; a = new Float32Array(w * ho); img = g2.createImageData(w, ho); } a.fill(0);
        const z = Z / V.s, x0 = -V.ox / V.s + z / 2, y0 = -V.oy / V.s + z / 2, leg = (x, y, k, r) => { if (k < .01) return; const cx = (x - x0) / z, cy = (y - y0) / z, R = Math.max(1, r / z), n = R * 2.2, i1 = Math.min(w - 1, Math.floor(cx + n)), j1 = Math.min(ho - 1, Math.floor(cy + n)); for (let j = Math.max(0, Math.ceil(cy - n)); j <= j1; j++) for (let i = Math.max(0, Math.ceil(cx - n)); i <= i1; i++) a[j * w + i] += k * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (R * R)); };
        for (const p of q) { const f = p.l / p.d; leg(p.x, p.y, p.k * f * f, p.r * (1.35 - .35 * f)); } for (const p of punkte) leg(...p);
        if (grund) for (let j = 0; j < ho; j++) for (let i = 0; i < w; i++) a[j * w + i] += grund(x0 + i * z, y0 + j * z);
        const d = img.data; for (let i = 0, n = w * ho; i < n; i++) { const v = a[i], j = i * 4; if (v < .006) { d[j + 3] = 0; continue; } const c = CK.heatRGB(v > 1 ? 1 : v); d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = Math.min(255, v * 560); }
        g2.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w * Z * V.d, ho * Z * V.d);
      },
      texte(V) { const g = V.g, S = N.sicht(V); for (const p of tx) { g.globalAlpha = Math.min(1, p.l * 2.5); const b = p.t.length * p.gr * .31 + 4; V.text(p.t, klemm(p.x, S.l + b, Math.max(S.l + b, S.r - b)), Math.max(S.o + p.gr * .7, p.y), p.gr, V.c('--ink'), { mono: 1, w: 600 }); } g.globalAlpha = 1; }
    };
    return F;
  };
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
  .nx-los .nx-auf{font-size:15px;color:var(--mute)}.nx-los .nx-auf b{font-weight:600;color:var(--ink);margin-right:.35em}
  .nx-auftr h3{margin-bottom:6px}.nx-auftr h3 small{font-weight:500;color:var(--mute);margin-left:.4em}
  .nx-auftr ul{list-style:none;margin:0;padding:0}
  .nx-auftr li{display:flex;align-items:baseline;gap:11px;padding:9px 0;border-top:1px solid var(--line);font-size:15px;color:var(--mute)}
  .nx-auftr li span{flex:1}.nx-auftr li b{font-size:14px;font-weight:500}
  .nx-auftr li i{flex:none;width:9px;height:9px;border:1px solid var(--mute)}
  .nx-auftr li.ja{color:var(--ink)}.nx-auftr li.ja b{color:var(--acc)}.nx-auftr li.ja i{border-color:var(--acc);background:var(--acc)}
  .nx-hud b.knapp{color:var(--acc)}`);

  /* ================= Aufstieg: die Hitze steigt von unten nach ================= */
  const I_KLETTER = '<circle cx="14" cy="10" r="5"/><circle cx="34" cy="10" r="5"/><circle cx="24" cy="25" r="5"/><path d="M26.500 20.500l5-6M4 39h40M10 44h28"/>';
  CK.game({
    id: 'kletterwand', key: '', name: T('Aufstieg', 'Ascent'), group: 'type', desc: T('Buchstabe für Buchstabe nach oben', 'Letter by letter to the top'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tipp einen Buchstaben der nächsten Reihe, um aufzusteigen, bevor die Hitze dich einholt. Heiße Griffe mit zwei Buchstaben geben mehr Punkte, durchgestrichene kosten Zeit. Am Handy tippst du die Griffe an.', 'Type a letter from the next row to climb before the heat catches you. Hot holds with two letters score more, crossed-out ones cost time. On a phone you tap the holds.'),
    icon: I_KLETTER, isNew: true, tags: ['buchstaben', 'tempo', 'arcade', 'letters'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 700), unit: T('Punkte', 'points'), limit: [0, 40000],
    mount(ctx) {
      const K = { leicht: { v: .5, k: .016, max: 2, igel: 0, abc: 'asdfjklewionrt', kombi: .3 }, mittel: { v: .65, k: .022, max: 2, igel: .22, abc: 'abcdefghijklmnoprstuvwz', kombi: .42 }, schwer: { v: 1, k: .034, max: 3, igel: .4, abc: 'abcdefghijklmnopqrstuvwxyz', kombi: .55 } }[ctx.opts.stufe], RH = 62;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Höhe', 'Height')], ['x', '×1', T('Serie', 'Streak')]], T('Tippe die Buchstaben der nächsten Reihe', 'Type the letters of the next row'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['h40', T('Klettere 40 m hoch', 'Climb 40 m'), w => w.m >= 40], ['p5', T('Nimm 5 heiße Griffe in einer Runde', 'Take 5 hot holds in one round'), w => w.perlen >= 5], ['s30', T('30 Griffe ohne Fehler', '30 holds without a mistake'), w => w.serie >= 30],
        ['v1', T('Nimm einen Aufzug', 'Take a lift'), w => w.moewe > 0], ['p20', T('Nimm 20 heiße Griffe in einer Runde', 'Take 20 hot holds in one round'), w => w.perlen >= 20], ['h120', T('Klettere 120 m hoch', 'Climb 120 m'), w => w.m >= 120]]);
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
      const spur = []; let letzte = 0; // die letzten Griffe mit dem Tempo, in dem sie kamen
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), grau = c('--mute'); V.los(); V.welt(); const S = N.sicht(V), wy = py(flut) + 6, wog = x => ctx.reduced ? 0 : Math.sin(x / 47 + zeit * 1.9) * 7 + Math.sin(x / 19 - zeit * 2.6) * 3;
        const e = 1 - (1 - sprung) ** 2, kx = von[0] + (px(jetzt) - von[0]) * e, ky = py(von[1] + (reihe - von[1]) * e, jetzt);
        // Hitzefront: glüht nach oben voraus, darunter wird es weiß
        F.draw(V, { punkte: [[kx, ky, .22 + .12 * mult(), 26]], grund: (x, y) => { const d = (y - wy - wog(x)) / RH; return d > 0 ? Math.min(1, .5 + d * .3) : d > -2.6 ? .5 * Math.exp(d * 1.9) : 0; } }); V.welt();
        const i1 = Math.ceil(cam + LH / RH + 1), L = LW / 2 - B / 2, R = LW / 2 + B / 2;
        for (let i = Math.max(0, Math.floor((cam - 2) / 10) * 10); i <= i1; i += 10) if (i) { const y = py(i) + RH / 2; N.strich(g, c('--line'), 1, [L, y], [R, y]); V.text(num(i) + ' m', L, y - 9, 12, grau, { mono: 1, al: 'left' }); }
        g.save(); g.beginPath(); g.moveTo(S.l, S.o); g.lineTo(S.r, S.o); for (let x = S.r; x >= S.l - 12; x -= 12) g.lineTo(x, wy + wog(x)); g.closePath(); g.clip();
        g.lineCap = 'round'; for (let i = 1; i < spur.length; i++) { const a = spur[i - 1], b = spur[i]; N.strich(g, hz(b.v), 3, [px(a.q), py(a.i, a.q)], i === spur.length - 1 ? [kx, ky] : [px(b.q), py(b.i, b.q)]); } g.lineCap = 'butt';
        for (let i = Math.max(1, reihe - 2); i < Math.min(reihen.length, i1 + 1); i++) for (const q of reihen[i]) {
          const x = px(q), y = py(i, q), dran = i === reihe + 1, an = q === ziel; if (y < S.o - 40 || y > S.u + 40 || q === jetzt) continue; if (i <= reihe) { N.kreis(g, x, y, 2.5, c('--mute', 0, .5)); continue; }
          g.globalAlpha = dran ? 1 : i === reihe + 2 ? .62 : .34; const r = (dran ? 25 : 21) + (q.t.length > 1 ? 4 : 0), heiss = q.art === 'perle' || q.art === 'moewe', v = q.art === 'moewe' ? 1 : .74; let F1 = dran ? ink : grau;
          if (heiss) { N.kreis(g, x, y, r, hz(v)); F1 = N.auf(v); if (q.art === 'moewe') for (const d of [0, 7]) N.strich(g, hz(1), 2.5, [x - 9, y - r - 5 - d], [x, y - r - 12 - d], [x + 9, y - r - 5 - d]); if (dran) N.ring(g, x, y, r + 4, ink, 1.5); }
          else if (q.art === 'igel') { F1 = grau; g.setLineDash([4, 4]); g.strokeStyle = grau; g.lineWidth = 1.5; g.strokeRect(x - r * .84, y - r * .84, r * 1.68, r * 1.68); g.setLineDash([]); }
          else N.ring(g, x, y, r, F1, dran ? 2 : 1.25);
          const n = q.t.length, gr = (dran ? 27 : 23) - (n - 1) * 3, w = gr * .68; [...q.t.toUpperCase()].forEach((b, k) => { const fertig = an && k < buf.length; V.text(b, x + (k - (n - 1) / 2) * w, y + 1, gr, fertig && !heiss ? hz(1) : F1, { mono: 1, w: 600 }); if (fertig) N.strich(g, F1, 2, [x + (k - (n - 1) / 2) * w - w * .4, y + gr * .56], [x + (k - (n - 1) / 2) * w + w * .4, y + gr * .56]); });
          if (q.art === 'igel') N.strich(g, F1, 2, [x - r * .84, y + r * .84], [x + r * .84, y - r * .84]);
          g.globalAlpha = 1;
        }
        g.restore();
        g.strokeStyle = ink; g.lineWidth = 1.5 + (warnung > 0 ? 2 : 0); g.beginPath(); for (let x = S.l; x <= S.r + 12; x += 12) g.lineTo(x, wy + wog(x)); g.stroke();
        if (z !== 'ende' || flut < reihe + .6) { N.kreis(g, kx, ky, 12, c('--bg')); N.kreis(g, kx, ky, 9.5, sperre > 0 ? grau : ink); if (sperre > 0) N.strich(g, c('--bg'), 2.5, [kx - 6, ky], [kx + 6, ky]); }
        F.texte(V); if (warnung > 0) V.text(T('Schub von unten', 'Surge from below'), LW / 2, S.o + 26, 20, ink, { w: 600 });
      };
      const mass = V => { V.flaeche(250000, .66, 1.95); LW = V.lw; LH = V.lh; B = Math.min(LW - 24, 430); }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); von = [px(jetzt), 0];
      const melde = () => { const r = reihen[reihe + 1] || [], q = ziel || r.find(q => q.art === 'perle' || q.art === 'moewe') || r.find(q => q.art === 'norm'), i = r.find(q => q.art === 'igel'); N.daten(feld, { zustand: z, frei: sperre > 0 ? 0 : 1, taste: q ? q.t[ziel ? buf.length : 0] : '', kurz: (r.find(q => q.art === 'norm') || { t: '' }).t, igel: i ? i.t : '', reihe, vorsprung: (reihe - flut).toFixed(1), punkte }); };
      const patzer = (igel, q) => { fehler++; serie = 0; buf = ''; ziel = null; sperre = igel ? .75 : .28; ruck = igel ? 1 : .5; schub += igel ? .9 : .3; ctx.sound('error'); set('x', '×1'); if (igel) { F.add(px(q), py(reihe + 1, q), 12, '', { v: 200 }); F.text(px(q), py(reihe + 1, q) - 40, T('Gesperrt', 'Blocked'), '', 16); } };
      const greif = q => {
        const m0 = mult(), x = px(q), y = py(reihe + 1, q); von = [px(jetzt), reihe]; sprung = 0; jetzt = q; reihe++; griffe++; spur.push({ q, i: reihe, v: klemm(.42 / Math.max(.05, zeit - letzte) / Math.max(1, q.t.length * .7), .12, 1) }); letzte = zeit; if (spur.length > 9) spur.shift(); serie++; maxS = Math.max(maxS, serie); buf = ''; ziel = null; let p = 2 * mult();
        if (q.art === 'perle') { perlen++; p = 6 * q.t.length * mult(); F.text(x, y - 40, '+' + p, '', 21); F.add(x, y, 12, '', { v: 200 }); N.ton(N.leiter(9), .2, 'sine', .25, N.leiter(12)); }
        if (q.art === 'moewe') { moewe++; p = 25 * mult(); flug = 5; F.text(x, y - 44, T('Aufzug', 'Lift'), '', 18); ctx.sound('win'); }
        punkte += p; ctx.sound('combo', 1 + serie % 15); F.add(x, y + 14, 4, '', { v: 90, a0: .2, a1: 2.9 }); set('p', num(punkte)); set('m', num(reihe) + ' m'); set('x', '×' + mult()); if (mult() > m0) F.text(LW / 2, LH * .3, '×' + mult(), '', 40); bau();
      };
      const tippe = b => {
        if (z !== 'spiel' || sperre > 0 || flug > 0) return; const r = reihen[reihe + 1];
        if (!ziel) { const q = r.find(q => q.t[0] === b); if (!q) return patzer(false); if (q.art === 'igel') return patzer(true, q); ziel = q; buf = b; } else if (ziel.t[buf.length] === b) buf += b; else return patzer(false);
        if (buf === ziel.t) greif(ziel); else CK.sound('key');
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; sperre -= t; ruck = Math.max(0, ruck - t * 4); sprung = Math.min(1, sprung + t * 8); F.step(t); warnung -= t;
        if (z === 'spiel') {
          if (flug > 0 && sprung >= 1) { flug--; const r = reihen[reihe + 1], q = r.find(q => q.art !== 'igel'); von = [px(jetzt), reihe]; sprung = 0; jetzt = q; reihe++; spur.push({ q, i: reihe, v: 1 }); letzte = zeit; if (spur.length > 9) spur.shift(); punkte += 2 * mult(); set('p', num(punkte)); set('m', num(reihe) + ' m'); F.add(px(q), py(reihe, q), 3, '#fff', { v: 80 }); bau(); }
          const v = K.v + K.k * zeit, s = Math.min(schub, t * 2.2); schub -= s; flut += v * t + s; if (reihe - flut > 3.6) flut += (reihe - 3.6 - flut) * Math.min(1, t * 1.6);
          if (zeit > naechsteWelle) { naechsteWelle = zeit + 18; warnung = 1.5; N.puff(1.4, .3, 500); ctx.after(() => { schub += 1.3; }, 1500); }
          if (flut > reihe + .15) { z = 'ende'; ruck = 1; ctx.sound('error'); N.puff(.8, .4, 900); F.add(px(jetzt), py(reihe) - 20, 26, '', { v: 300, a0: -2.8, a1: -.3 }); ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ m: reihe, perlen, serie: maxS, moewe }), facts: [[T('Höhe', 'Height'), num(reihe) + ' m'], [T('Heiße Griffe', 'Hot holds'), num(perlen)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Griffe pro Minute', 'Holds per minute'), num(griffe / Math.max(1, zeit) * 60)], [T('Fehler', 'Mistakes'), num(fehler)]] }), 1100); }
        }
        { const alt = cam; cam += (Math.max(reihe - .7, -.7) - cam) * (1 - Math.exp(-7 * t)); F.schieb(0, (cam - alt) * RH); } melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_KLETTER, text: N.isTouch() ? T('Tippe die Griffe der nächsten Reihe an. Zwei Buchstaben heißt zweimal tippen.', 'Tap the holds in the next row. Two letters means two taps.') : T('Tippe die Buchstaben der nächsten Reihe, bevor die Hitze dich einholt.', 'Type the letters of the next row before the heat catches you.'), fn() {
        z = 'spiel'; ctx.frame(schritt);
        ctx.on(document, 'keydown', e => { if (!frei(e) || e.repeat) return; if (e.key === 'Backspace') { buf = ''; ziel = null; return; } if (e.key === ' ') return e.preventDefault(); const b = e.key.toLowerCase(); if (/^[a-z]$/.test(b)) { e.preventDefault(); tippe(b); } });
        ctx.on(feld, 'pointerdown', e => {
          if (e.pointerType === 'mouse') { if (performance.now() - (feld._hin || 0) < 1500) return; feld._hin = performance.now(); F.text(LW / 2, LH * .5, T('Mit der Tastatur tippen', 'Use the keyboard'), '', 20); return; } const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s, y = (e.clientY - r.top - V.oy) / V.s; let best = null, d0 = 62;
          for (const q of reihen[reihe + 1]) { const d = Math.hypot(px(q) - x, py(reihe + 1, q) - y); if (d < d0) { d0 = d; best = q; } } if (!best) return; if (ziel && best !== ziel) { ziel = null; buf = ''; } tippe(best.t[ziel ? buf.length : 0]);
        });
      } }); auf.vor(feld);
    }
  });

  /* ================= Morse: je näher das Signal, desto heißer ================= */
  const I_LEUCHT = '<path d="M6 8v32"/><path d="M14 16h4M24 16h12M14 32h12M32 32h4"/><path d="M14 24h28" stroke-dasharray="1 5"/>';
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
  CK.game({
    id: 'leuchtturm', key: '', name: T('Morse', 'Morse'), group: 'type', desc: T('Signale mit einer Taste beantworten', 'Answer signals with one key'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jedes Signal trägt einen Buchstaben. Morse ihn mit einer Taste, bevor er links ankommt: kurz drücken ist ein Punkt, halten ein Strich. Nach 75 Sekunden ist es geschafft.', 'Every signal carries a letter. Send it in Morse with one key before it arrives on the left: a short press is a dot, holding is a dash. Last 75 seconds.'),
    icon: I_LEUCHT, isNew: true, tags: ['morsen', 'buchstaben', 'rhythmus', 'morse'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1000, 1200, 1200), unit: T('Punkte', 'points'), limit: [0, 12000],
    mount(ctx) {
      const K = { leicht: { t0: 15, t1: 10, i0: 4.2, i1: 2.3, abc: 'etaimnosurdkgw', h: 4, zeig: 9 }, mittel: { t0: 13, t1: 8, i0: 3.4, i1: 1.75, abc: 'etaimnosurdkgwhlfbvc', h: 3, zeig: 9 }, schwer: { t0: 12, t1: 7, i0: 3, i1: 1.5, abc: 'aimnosurdkgwhlfbvcpxqyjz', h: 3, zeig: 2 } }[ctx.opts.stufe], NACHT = 75, STRICH = .19;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Leben', 'Lives')], ['x', '×1', T('Serie', 'Streak')], ['z', '', T('noch', 'left')]], T('Morse: Leertaste kurz für Punkt, halten für Strich', 'Morse: tap space for a dot, hold for a dash'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['g10', T('Beantworte 10 Signale', 'Answer 10 signals'), w => w.gut >= 10], ['s8', T('8 Signale in Folge ohne Fehler', '8 signals in a row without a mistake'), w => w.serie >= 8], ['fr', T('Beantworte ein Dreiersignal', 'Answer a triple signal'), w => w.fracht > 0],
        ['mo', T('Halte bis zum Ende durch', 'Last until the end'), w => w.morgen], ['vl', T('Erreiche das Ende mit allen Leben', 'Reach the end with every life left'), w => w.voll], ['g35', T('Beantworte 35 Signale', 'Answer 35 signals'), w => w.gut >= 35]]);
      let z = 'start', zeit = 0, schiffe = [], leben = K.h, punkte = 0, serie = 0, maxS = 0, gut = 0, fracht = 0, fehler = 0, buf = '', druck = 0, lang = false, runter = false, ruhe = 0, naechst = .4, nr = 0, hell = 0, rot = 0, ruck = 0, wetter = 11, kennt = {}, LW, LH;
      const mult = () => Math.min(4, 1 + Math.floor(serie / 6)), code = s => MORSE[s.wort[s.i]];
      let RA = 0, LI = 0; const EX = () => LI + (LW < 480 ? 40 : 84), bahnY = b => LH * (.2 + b * .235), bahnS = () => LW < 480 ? .86 : 1;
      const sx = s => { const a = EX() + 22 * bahnS(), b = RA + 70; return b + (a - b) * s.t; };
      const neu = () => {
        const freiB = CK.shuffle([0, 1, 2].filter(b => !schiffe.some(s => s.b === b && s.t < .34 && !s.weg))); if (!freiB.length || schiffe.filter(s => !s.weg).length > 4) return false; nr++;
        const da = schiffe.filter(s => !s.weg).map(s => s.wort[s.i]), voll = klemm(5 + zeit * .4, 5, 99), abc = [...K.abc].slice(0, voll), w = l => { let r = ''; for (let i = 0; i < l; i++) { let b, m = 0; do b = CK.pick(abc); while ((da.includes(b) || r.includes(b)) && ++m < 40); r += b; } return r; }, gross = nr % 9 === 0;
        const f = klemm(zeit / NACHT, 0, 1), T0 = K.t0 + (K.t1 - K.t0) * f; schiffe.push({ b: freiB[0], t: 0, v: 1 / (gross ? T0 * 1.5 : T0), wort: w(gross ? 3 : 1), i: 0, gross, nr, farbe: CK.pick(['--click', '--type', '--mind', '--reflex']), weg: 0 }); if (gross) { N.ton(98, .9, 'sawtooth', .12, 92); }
        return true;
      };
      const zeigt = s => { const b = s.wort[s.i]; return (kennt[b] || 0) < K.zeig || s.t > .5; };
      const zeichen = (g, c, x, y, cd, gr, bis, f, an) => { const br = [...cd].map(q => q === '.' ? gr : gr * 2.7), ges = br.reduce((a, b) => a + b, 0) + (cd.length - 1) * gr * .7; let l = x - ges / 2; [...cd].forEach((q, i) => { V.g.fillStyle = i < bis ? an : f; g.fillRect(l, y - gr / 2, br[i], gr); l += br[i] + gr * .7; }); };
      const signal = (g, c, s) => {
        const x = sx(s), y = bahnY(s.b), k = bahnS(), an = s === ziel(), q = 23 * k, n = s.wort.length, v = s.weg ? (s.gut ? 1 : .05) : .16 + .84 * s.t ** 1.3; if (s.weg) g.globalAlpha = Math.max(0, 1 - s.weg * 3);
        [...s.wort].forEach((b, i) => { const bx = x + (i - (n - 1) / 2) * (q * 2 + 4), fertig = i < s.i; if (fertig) { g.strokeStyle = c('--mute'); g.lineWidth = 1; g.strokeRect(bx - q + .5, y - q + .5, q * 2 - 1, q * 2 - 1); return; } g.fillStyle = c('--bg'); g.fillRect(bx - q, y - q, q * 2, q * 2); g.fillStyle = i > s.i ? hz(v, .35) : hz(v); g.fillRect(bx - q, y - q, q * 2, q * 2); V.text(b.toUpperCase(), bx, y + 1, 30 * k, i > s.i ? c('--mute') : N.auf(v), { mono: 1, w: 600 }); });
        if (an && !s.weg) { const bx = x + (s.i - (n - 1) / 2) * (q * 2 + 4); g.strokeStyle = c('--ink'); g.lineWidth = 2; g.strokeRect(bx - q - 5, y - q - 5, q * 2 + 10, q * 2 + 10); }
        g.globalAlpha = 1; if (s.weg) return; const cx = x + (s.i - (n - 1) / 2) * (q * 2 + 4), cy = y + q + 17; if (zeigt(s)) { const cd = code(s); zeichen(g, c, cx, cy, cd, 7, an && cd.startsWith(buf) ? buf.length : 0, c('--ink'), hz(.72)); } else V.text('?', cx, cy, 15, c('--mute'), { mono: 1 });
      };
      const passt = b => schiffe.filter(s => !s.weg && code(s).startsWith(b)).sort((a, b) => b.t - a.t), ziel = () => buf ? passt(buf)[0] : null;
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), grau = c('--mute'), zi = ziel(), ex = EX(), y0 = bahnY(0) - 40, y1 = bahnY(2) + 46; V.los(); V.welt(); const S = N.sicht(V), sy = zi ? bahnY(zi.b) : LH * .435;
        const pk = schiffe.filter(s => !s.weg).map(s => [sx(s) + 14, bahnY(s.b), .5 * s.t ** 2 + .08, 34 + s.t * 16]); if (hell > .03) pk.push([ex, sy, hell * .75, 30 + hell * 22]);
        F.draw(V, { punkte: pk }); V.welt();
        for (const b of [0, 1, 2]) N.strich(g, c('--line'), 1, [ex, bahnY(b)], [S.r, bahnY(b)]);
        // Zeit läuft oben als Linie aus
        N.strich(g, c('--line'), 1, [ex, S.o + 8], [S.r, S.o + 8]); N.strich(g, ink, 2, [ex, S.o + 8], [ex + (S.r - ex) * klemm(1 - zeit / NACHT, 0, 1), S.o + 8]);
        // Grenze: ein Abschnitt je Leben
        const l = (y1 - y0) / K.h; for (let i = 0; i < K.h; i++) { g.setLineDash(i < leben ? [] : [2, 7]); N.strich(g, i < leben ? ink : grau, i < leben ? 3 : 1.5, [ex, y1 - i * l], [ex, y1 - (i + 1) * l + 5]); } g.setLineDash([]);
        if (hell > .03) { const r = zi ? sx(zi) - 26 : S.r; if (r > ex) N.strich(g, hz(rot > 0 ? .2 : .6 + hell * .4, Math.min(1, hell * 1.4)), 2 + hell * 3, [ex, sy], [r, sy]); }
        for (const s of schiffe) signal(g, c, s);
        // Taste: der Balken läuft bis zur Grenze zwischen Punkt und Strich
        const kx = LW / 2, ky = LH - 22, q = klemm(druck / STRICH, 0, 1), cd = buf + (runter && !lang ? '.' : ''); N.strich(g, c('--line'), 4, [kx - 60, ky + 13], [kx + 60, ky + 13]); if (runter) N.strich(g, hz(.35 + q * .65), 4, [kx - 60, ky + 13], [kx - 60 + 120 * q, ky + 13]);
        if (cd) zeichen(g, c, kx, ky - 6, cd, 11, buf.length, grau, rot > 0 ? grau : hz(.85)); else V.text(T('kurz ist ·  lang ist –', 'short is ·  long is –'), kx, ky - 6, 14, grau, { mono: 1 }); F.texte(V);
      };
      const mass = V => { V.flaeche(215000, .74, 2.6); LW = V.lw; LH = V.lh; V.welt(); const S = N.sicht(V); RA = S.r; LI = S.l; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const melde = () => { const s = ziel() || schiffe.filter(s => !s.weg).sort((a, b) => b.t - a.t)[0]; N.daten(feld, { zustand: z, code: s ? code(s) : '', getippt: buf, schiff: s ? s.nr + '.' + s.i : '', schiffe: schiffe.filter(s => !s.weg).length, leben, punkte }); };
      const fertig = s => {
        const b = s.wort[s.i], m0 = mult(); kennt[b] = (kennt[b] || 0) + 1; const x = sx(s), y = bahnY(s.b) - 40, l = code(s).length; let p = (6 + 3 * l + Math.round(8 * (1 - s.t))) * mult(); buf = ''; s.i++; hell = 1; ctx.sound('combo', 1 + serie % 15);
        if (s.i >= s.wort.length) { s.i = s.wort.length - 1; s.weg = .001; s.gut = true; gut++; serie++; maxS = Math.max(maxS, serie); if (s.gross) { fracht++; p += 40 * mult(); ctx.sound('win'); } N.ton(s.gross ? 131 : 196, .45, 'sawtooth', .1, s.gross ? 131 : 196, .08); F.add(x, y, s.gross ? 24 : 12, '', { v: 190, g: 120 }); }
        punkte += p; set('p', num(punkte)); set('x', '×' + mult()); F.text(x, y, '+' + p, '', 22); if (mult() > m0) F.text(LW / 2, LH * .3, '×' + mult(), '', 38);
      };
      const falsch = () => { fehler++; serie = 0; buf = ''; rot = .4; ctx.sound('error'); set('x', '×1'); };
      const pruefe = (fest = false) => { const p = passt(buf); if (!p.length) return falsch(); const e = p.find(s => code(s) === buf); if (e && (fest || p.every(s => code(s) === buf))) fertig(e); };
      const symbol = s => { buf += s; ruhe = 0; pruefe(); };
      const ab = () => { if (z !== 'spiel' || runter) return; runter = true; lang = false; druck = 0; N.ton(620, .09, 'sine', .22); }, los = () => { if (!runter) return; runter = false; if (!lang && z === 'spiel') symbol('.'); };
      const ende = morgen => { z = 'ende'; runter = false; melde(); if (morgen) { const p = leben * 50; punkte += p; set('p', num(punkte)); F.text(LW / 2, LH * .3, T('Durchgehalten', 'You made it'), '', 28); ctx.sound('win'); } ctx.after(() => ctx.finish({ score: punkte, note: morgen ? T(`Bis zum Ende durchgehalten. ${leben} Leben geben ${num(leben * 50)} Punkte.`, `You lasted to the end. ${leben} lives give ${num(leben * 50)} points.`) : '', extra: auf.nach({ gut, serie: maxS, fracht, morgen, voll: morgen && leben === K.h }), facts: [[T('Beantwortete Signale', 'Signals answered'), num(gut)], [T('Dreiersignale', 'Triple signals'), num(fracht)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Gelernte Zeichen', 'Letters used'), num(Object.keys(kennt).length)], [T('Fehler', 'Mistakes'), num(fehler)]] }), morgen ? 1600 : 1000); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); rot -= t; ruck = Math.max(0, ruck - t * 3); hell += ((runter ? 1 : 0) - hell) * Math.min(1, t * (runter ? 22 : 7));
        if (runter) { druck += t; if (!lang && druck >= STRICH) { lang = true; N.ton(620, .16, 'sine', .22); CK.sound('tick'); if (z === 'spiel') symbol('-'); } } else if (buf) { ruhe += t; const p = passt(buf); if (ruhe > .55 && p.some(s => code(s) === buf)) pruefe(true); else if (ruhe > 1.8 || !p.length) { buf = ''; } }
        for (const s of schiffe) { if (s.weg) { s.weg += t; continue; } s.t += s.v * t; if (z === 'spiel' && s.t >= 1) { s.weg = .001; leben--; serie = 0; buf = ''; set('x', '×1'); set('l', leben); ruck = 1; ctx.sound('error'); N.puff(.5, .4, 600); F.add(sx(s), bahnY(s.b), 20, ['', V.c(s.farbe), ''], { v: 240 }); if (leben <= 0) { ende(false); break; } } }
        schiffe = schiffe.filter(s => s.weg < 1.2);
        if (z === 'spiel') { const f = klemm(zeit / NACHT, 0, 1); naechst -= t; if (naechst <= 0 || (!schiffe.some(s => !s.weg) && naechst > .5 && (naechst = .5))) if (naechst <= 0) naechst = zeit > NACHT - 4 ? 99 : neu() ? K.i0 + (K.i1 - K.i0) * f : .4; if (zeit > wetter) wetter = zeit + zw(9, 16); // würfelt weiter mit, damit gleiche Startzahlen gleiche Runden geben
          set('z', num(Math.max(0, Math.ceil(NACHT - zeit))) + ' s'); if (zeit >= NACHT) ende(true); }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); set('z', NACHT + ' s');
      N.los(ctx, feld, { icon: I_LEUCHT, text: N.isTouch() ? T('Kurz tippen ist ein Punkt, halten ein Strich.', 'A short tap is a dot, holding is a dash.') : T('Leertaste oder Maus: kurz ist ein Punkt, halten ein Strich.', 'Space or mouse: short is a dot, holding is a dash.'), fn() {
        z = 'spiel'; ctx.frame(schritt); ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) ab(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, los); ctx.on(window, 'blur', los);
        const ist = e => [' ', 'Enter', 'ArrowDown'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !frei(e)) return; e.preventDefault(); if (!e.repeat) ab(); }); ctx.on(document, 'keyup', e => { if (ist(e)) los(); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Fallkörper: die Kugel glüht nach Geschwindigkeit ================= */
  const I_KRISTALL = '<path d="M24 4v9"/><circle cx="24" cy="18" r="2.500"/><circle cx="12" cy="27" r="4"/><circle cx="30" cy="29" r="4"/><circle cx="20" cy="37" r="4"/><circle cx="39" cy="37" r="4"/><path d="M8 42v3h12v-3"/>';
  CK.game({
    id: 'kristallfall', key: '', name: T('Fallkörper', 'Drop'), group: 'click', desc: T('Zielen, schießen, abprallen lassen', 'Aim, shoot, let it bounce'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieß die Kugel ins Feld und triff alle gefüllten Ziele. Fällt sie in den Fänger am Boden, bekommst du sie zurück. Quadrate sprengen ihre Nachbarn, Doppelringe geben eine zweite Kugel.', 'Shoot the ball into the field and hit every filled target. If it lands in the catcher at the bottom, you get it back. Squares blast their neighbours, double rings add a second ball.'),
    icon: I_KRISTALL, isNew: true, tags: ['zielen', 'physik', 'arcade', 'kugel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(4000, 3500, 3200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { k: 10, glut: 14, vor: 2, lore: 92 }, mittel: { k: 9, glut: 17, vor: 1, lore: 76 }, schwer: { k: 8, glut: 21, vor: 0, lore: 62 } }[ctx.opts.stufe], G = 560, V0 = 470, KR = 7, PR = 11;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['k', K.k, T('Kugeln', 'Balls')], ['g', K.glut, T('Ziele übrig', 'targets left')], ['h', '1/3', T('Feld', 'Stage')]], T('Zielen mit Maus, Finger oder Pfeiltasten, schießen mit Loslassen oder Leertaste', 'Aim with mouse, finger or arrow keys, shoot by releasing or with space'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['t10', T('10 Treffer mit einer Kugel', '10 hits with one ball'), w => w.kette >= 10], ['lo', T('Triff den Fänger', 'Land in the catcher'), w => w.lore > 0], ['bo', T('Zünde 3 Ladungen', 'Set off 3 charges'), w => w.bomben >= 3],
        ['h2', T('Räum das erste Feld', 'Clear the first stage'), w => w.hoehle > 0], ['t25', T('25 Treffer mit einer Kugel', '25 hits with one ball'), w => w.kette >= 25], ['h3', T('Räum alle drei Felder', 'Clear all three stages'), w => w.hoehle > 2]]);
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
      const koerper = (g, c, s) => {
        const { x, y } = s, an = s.an, v = an ? .55 + klemm(s.t / .35, 0, 1) * .45 : .7, r = PR + (an ? Math.max(0, s.t) * 5 : 0), grau = c('--mute');
        if (s.a === 'glut') { N.kreis(g, x, y, r, hz(v)); if (an) N.kreis(g, x, y, r * .5, c('--bg')); }
        else if (s.a === 'bombe') { g.strokeStyle = an ? hz(v) : c('--ink'); g.lineWidth = 2; g.strokeRect(x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2); g.fillStyle = an ? hz(v) : c('--ink'); g.fillRect(x - 4, y - 4, 8, 8); }
        else if (s.a === 'stern') { const f = an ? hz(v) : c('--ink'); N.ring(g, x, y, r - 1, f, 2); N.ring(g, x, y, r - 6, f, 2); }
        else N.ring(g, x, y, r - 1, an ? hz(v) : grau, 1.5);
      };
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), grau = c('--mute'); V.los(); V.welt(); const S = N.sicht(V), wl = Math.max(4, LW / 2 - 337), wr = LW - wl;
        const pk = steine.filter(s => s.an && !s.weg).map(s => [s.x, s.y, .22 + Math.max(0, s.t) * 1.6, 24]); F.draw(V, { punkte: pk }); V.welt();
        for (const x of [wl, wr]) N.strich(g, c('--line'), 1, [x, S.o], [x, S.u]);
        if (z === 'ziel') { const p = []; flug(K.vor - 1, (x, y, i) => p.push([x, y, i])); p.forEach(([x, y, i], k) => { if (i < 0) N.ring(g, x, y, KR + 1, ink, 1.5); else N.kreis(g, x, y, 1.8, c('--ink', 0, Math.max(.2, .9 - k * .035))); }); }
        for (const s of steine) if (!s.weg) koerper(g, c, s);
        // Fänger
        const ly = LH - 20, lb = K.lore; N.strich(g, ink, 3, [loreX - lb / 2, ly - 12], [loreX - lb / 2, ly + 6], [loreX + lb / 2, ly + 6], [loreX + lb / 2, ly - 12]); V.text('+1', loreX, ly - 4, 12, grau, { mono: 1 });
        for (const b of baelle) { const n = b.spur.length; b.spur.forEach((p, i) => { if (!i) return; const a = b.spur[i - 1]; N.strich(g, hz(klemm(Math.hypot(p[0] - a[0], p[1] - a[1]) / 12, .15, 1), i / n), KR * 1.3 * i / n, a, p); }); N.kreis(g, b.x, b.y, KR, ink); }
        // Rohr
        const [mx, my] = muend(), dx = Math.sin(winkel), dy = Math.cos(winkel); N.strich(g, ink, 2, [LW / 2 + dx * 6 - dy * 10, 22 + dy * 6 + dx * 10], [mx - dy * 10, my + dx * 10]); N.strich(g, ink, 2, [LW / 2 + dx * 6 + dy * 10, 22 + dy * 6 - dx * 10], [mx + dy * 10, my - dx * 10]); if (z === 'ziel' && kugeln) N.kreis(g, LW / 2 + dx * 26, 22 + dy * 26, KR, ink);
        for (let i = 0; i < kugeln - (z === 'ziel' ? 1 : 0); i++) N.kreis(g, wl + 14 + (i % 6) * 14, 14 + Math.floor(i / 6) * 14, 4, ink);
        const m = mult(); V.text('×' + m, wr - 12, 20, 22, m > 1 ? CK.heatText(m / 5) : grau, { display: 1, al: 'right' }); if (schuss > 4 && baelle.length) V.text(num(schuss), wr - 12, 46, 16, ink, { mono: 1, al: 'right' }); F.texte(V);
      };
      const mass = V => { V.flaeche(245000, .74, 1.62); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)); mass(V); loreX = LW / 2; bau();
      const melde = () => N.daten(feld, { zustand: z, winkel: winkel.toFixed(3), glut: rest(), kugeln, hoehle: hoehle + 1, punkte, ziele: z === 'ziel' ? steine.filter(s => s.a === 'glut' && !s.weg).map(s => Math.atan2(s.x - LW / 2, s.y - 22).toFixed(2)).join() : '' });
      const treffer = s => {
        if (s.an || s.weg) return; s.an = true; s.t = .35; schuss++; maxK = Math.max(maxK, schuss); const m = mult(), p = { glut: 50, bombe: 20, stern: 20, blau: 10 }[s.a] * m; schussP += p; punkte += p; set('p', num(punkte)); N.ton(N.leiter(Math.min(2 + schuss, 19)), .13, 'triangle', .28); if (schuss % 6 === 0) CK.hitze?.gut?.();
        F.add(s.x, s.y, s.a === 'glut' ? 8 : 4, '', { v: 150, r: 3 }); if (schuss % 10 === 0) { const b = schuss * 10; punkte += b; F.text(s.x, s.y - 16, T(`${schuss} Treffer, +${b}`, `${schuss} hits, +${b}`), '', 19); }
        if (s.a === 'glut') { set('g', rest()); if (!rest()) { lahm = .25; ruck = .8; ctx.sound('win'); F.add(s.x, s.y, 50, '', { v: 330, r: 6 }); } }
        if (s.a === 'bombe') { bomben++; ruck = .8; N.puff(.4, .4, 900); F.add(s.x, s.y, 26, '', { v: 330, r: 6 }); ctx.after(() => { for (const n of steine) if (!n.an && Math.hypot(n.x - s.x, n.y - s.y) < 74) treffer(n); }, 80); }
        if (s.a === 'stern') { F.text(s.x, s.y - 14, T('Zweite Kugel', 'Second ball'), '', 17); const b = baelle[0]; if (b && baelle.length < 4) baelle.push({ x: b.x, y: b.y, vx: -b.vx - 60, vy: b.vy - 60, spur: [], still: 0 }); }
      };
      const schiess = () => { if (z !== 'ziel' || !kugeln || warten > 0) return; kugeln--; schuesse++; set('k', kugeln); const [x, y] = muend(); z = 'flug'; schuss = 0; schussP = 0; baelle = [{ x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0, spur: [], still: 0 }]; ctx.sound('click'); N.puff(.14, .35, 1800); F.add(x, y, 9, '', { v: 160 }); };
      const danach = () => {
        lahm = 1; const l = steine.filter(s => s.an && !s.weg); l.forEach((s, i) => ctx.after(() => { s.weg = true; F.add(s.x, s.y, 5, '', { v: 120 }); if (i % 3 === 0) CK.sound('tick'); }, Math.min(700, i * 34))); if (schussP) F.text(LW / 2, LH * .5, '+' + num(schussP), '', 32); else F.text(LW / 2, LH * .5, T('Daneben', 'Missed'), '', 24); z = 'pause';
        ctx.after(() => {
          if (!rest()) { hoehle++; const b = kugeln * 150; punkte += 500 + b; set('p', num(punkte)); if (hoehle > 2) { hoehle = 2; return fertig(3); } F.text(LW / 2, LH * .42, T(`Feld geräumt, +${num(500 + b)}`, `Stage cleared, +${num(500 + b)}`), '', 26); kugeln = Math.min(12, kugeln + (K.k >> 1)); set('k', kugeln); bau(); z = 'ziel'; warten = .5; }
          else if (!kugeln) fertig(hoehle); else { z = 'ziel'; warten = .1; } melde();
        }, Math.min(800, l.length * 34) + 350);
      };
      const fertig = h => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte, note: h > 2 ? T('Alle drei Felder geräumt.', 'All three stages cleared.') : '', extra: auf.nach({ kette: maxK, lore: loren, bomben, hoehle: h }), facts: [[T('Geräumte Felder', 'Stages cleared'), num(h)], [T('Schüsse', 'Shots'), num(schuesse)], [T('Beste Kugel', 'Best ball'), num(maxK) + ' ' + T('Treffer', 'hits')], [T('In den Fänger', 'Into the catcher'), num(loren)]] }), 700); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; warten -= t; ruck = Math.max(0, ruck - t * 3.5); F.step(t); if (taste) winkel = klemm(winkel + taste * t * (zeigeT = Math.min(1.5, zeigeT + t * 1.6)), -1.42, 1.42); else zeigeT = .25; for (const s of steine) s.t -= t * 2;
        const wl = Math.max(4, LW / 2 - 337) + K.lore / 2 + 8; loreX += loreD * (95 + hoehle * 25) * t; if (loreX > LW - wl) { loreX = LW - wl; loreD = -1; } if (loreX < wl) { loreX = wl; loreD = 1; }
        if (z === 'flug') {
          const tt = t * lahm, n = Math.ceil(tt * 1000 / 4); for (const b of baelle.slice()) { for (let i = 0; i < n && !b.aus; i++) { const s = stoss(b, tt / n); if (s) treffer(s); if (b.y > LH - 40 && b.y < LH - 24 && b.vy > 0 && Math.abs(b.x - loreX) < K.lore / 2 + 3) { b.aus = true; loren++; kugeln = Math.min(12, kugeln + 1); set('k', kugeln); ctx.sound('hit'); F.text(loreX, LH - 56, T('Kugel zurück', 'Ball back'), '', 19); F.add(loreX, LH - 36, 14, '', { v: 200, a0: -2.6, a1: -.5 }); } else if (b.y > LH + 12) b.aus = true; }
            b.spur.push([b.x, b.y]); if (b.spur.length > 14) b.spur.shift(); { const q = Math.hypot(b.vx, b.vy) / 760; F.heiz(b.x, b.y, .1 + .22 * q * q, 11 + 6 * q, .5); } b.still = Math.hypot(b.vx, b.vy) < 70 ? b.still + t : Math.max(0, b.still - t * .5); b.alt = (b.alt || 0) + t;
            if (b.still > .5 || b.alt > 9) { for (const s of steine) if (s.an && !s.weg && Math.hypot(s.x - b.x, s.y - b.y) < (b.alt > 9 ? 90 : 34)) { s.weg = true; F.add(s.x, s.y, 5, '', { v: 110 }); } b.still = 0; b.vx += b.vx < 0 ? -30 : 30; if (b.alt > 9) b.alt = 7; } }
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

  /* ================= Greifer: je heißer der Körper, desto mehr ist er wert ================= */
  const I_HAKEN = '<path d="M6 7h36M24 7l-7 19M12 24l5 2-1 6M22 28l-5-2"/><circle cx="13" cy="39" r="4"/><path d="M31 30l5 6-5 6-5-6zM40 21h4v4h-4z"/>';
  CK.game({
    id: 'haken', key: '', name: T('Greifer', 'Grabber'), group: 'click', desc: T('Heiße Körper aus der Tiefe holen', 'Pull hot bodies from below'), scoreLabel: T('Punkte', 'Points'),
    how: T('Der Greifer pendelt, ein Klick schießt ihn ab. Je heißer ein Körper, desto mehr ist er wert, große kommen langsam hoch. Graue Blöcke lohnen kaum, Dreiecke kosten Zeit. Genug Punkte bringen dich eine Schicht tiefer.', 'The grabber swings, a click fires it. The hotter a body, the more it is worth, and large ones come up slowly. Grey blocks are hardly worth it, triangles cost time. Enough points take you one layer deeper.'),
    icon: I_HAKEN, isNew: true, tags: ['timing', 'zielen', 'schatz', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2600, 2400, 2100), unit: T('Punkte', 'points'), limit: [0, 60000],
    mount(ctx) {
      const K = { leicht: { w: 1.35, t: 45, plus: 13, q: .45, tnt: 4, lava: 0 }, mittel: { w: 1.75, t: 42, plus: 11.5, q: .52, tnt: 3, lava: 1 }, schwer: { w: 2.25, t: 40, plus: 10.5, q: .58, tnt: 2, lava: 2 } }[ctx.opts.stufe], OBEN = 74, AMAX = 1.22;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['q', '', T('fehlen noch', 'still needed')], ['z', K.t + ' s', T('Zeit', 'Time')], ['d', K.tnt, T('Ladungen', 'Charges')]], T('Greifer: Leertaste oder Tippen schießt ihn ab, beim Ziehen sprengt die Pfeiltaste nach oben den Fang weg', 'Grabber: space or tap fires it, up arrow blasts the catch away while reeling'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['s2', T('Erreiche Schicht 2', 'Reach layer 2'), w => w.schicht >= 2], ['k3', T('Hol 3 Rauten in einer Runde', 'Pull up 3 diamonds in one round'), w => w.kristall >= 3], ['m1', T('Fang einen Läufer', 'Catch a runner'), w => w.maulwurf > 0],
        ['s4', T('Erreiche Schicht 4', 'Reach layer 4'), w => w.schicht >= 4], ['r6', T('6 Fänge in Folge ohne Leerzug', '6 catches in a row without a miss'), w => w.serie >= 6], ['g5', T('Hol 5.000 Punkte in einer Runde', 'Score 5,000 in one round'), w => w.punkte >= 5000]]);
      const ART = { gold1: { r: 11, w: 60, g: 1.25 }, gold2: { r: 17, w: 130, g: 2 }, gold3: { r: 27, w: 320, g: 3.6 }, stein: { r: 20, w: 12, g: 3 }, fels: { r: 28, w: 25, g: 4.6 }, kristall: { r: 11, w: 280, g: 1 }, fossil: { r: 16, w: 170, g: 1.7 }, sack: { r: 14, w: 0, g: 1.5 }, fass: { r: 16, w: 5, g: 1 }, maulwurf: { r: 14, w: 220, g: 1.3 }, lava: { r: 17, w: 0, g: 1 } };
      let z = 'start', zeit = 0, uhr = K.t, schicht = 1, dinge = [], punkte = 0, gesamt = 0, quote = 0, phase = 0, winkel = 0, haken = 'pendel', len = 26, fang = null, tnt = K.tnt, fahrt = 0, ruck = 0, heiss = 0, serie = 0, maxS = 0, zahl = {}, zuege = 0, wurf = null, warn = 11, LW, LH;
      const spitze = () => [LW / 2 + Math.sin(winkel) * len, OBEN - 12 + Math.cos(winkel) * len];
      const bau = () => {
        dinge = []; gesamt = 0; const s = schicht, l = ['gold3', 'gold2', 'gold2', 'gold2', 'gold1', 'gold1', 'gold1', 'gold1', 'kristall', 'fossil', 'sack', 'stein', 'stein', 'maulwurf'];
        for (let i = 0; i < Math.min(5, s - 1); i++) l.push(CK.pick(['stein', 'fels'])); if (s > 1) l.push('kristall', 'fass', 'fels'); if (s > 2) l.push('maulwurf', 'fass'); for (let i = 0; i < Math.min(4, K.lava * (s - 1)); i++) l.push('lava');
        l.sort((a, b) => ART[b].r - ART[a].r); const b = Math.min(LW * .5 - 26, 330);
        for (const a of l) { const A = ART[a]; for (let k = 0; k < 50; k++) { const tief = a === 'kristall' || a === 'gold3' ? zw(.5, 1) : zw(.12, 1), x = LW / 2 + zw(-1, 1) * b, y = OBEN + 54 + tief * (LH - OBEN - 54 - A.r - 14); if (Math.abs(Math.atan2(x - LW / 2, y - OBEN)) > AMAX - .06 || dinge.some(d => Math.hypot(d.x - x, d.y - y) < d.r + A.r + 7)) continue; dinge.push({ a, x, y, x0: x, r: A.r, n: dinge.length + s * 20, d: CK.rand() < .5 ? -1 : 1 }); gesamt += A.w; break; } }
        quote = punkte + Math.round(gesamt * Math.min(.8, K.q + s * .03) / 10) * 10; set('q', num(quote - punkte));
      };
      const WERT = { gold1: .52, gold2: .66, gold3: .82, kristall: 1, fossil: .72, maulwurf: .9 };
      const ding = (g, c, d) => {
        const { x, y, r, a, n } = d, v = WERT[a], ink = c('--ink'), grau = c('--mute');
        if (a.startsWith('gold')) N.kreis(g, x, y, r, hz(v));
        else if (a === 'stein' || a === 'fels') { N.vieleck(g, Array.from({ length: 6 }, (_, i) => { const w = i / 6 * TAU + n, l = r * (.92 + st(n + i) * .12); return [x + Math.cos(w) * l, y + Math.sin(w) * l]; })); g.fillStyle = c('--bg'); g.fill(); g.fillStyle = c('--ink', 0, .2); g.fill(); g.strokeStyle = grau; g.lineWidth = 1.25; g.stroke(); }
        else if (a === 'kristall') { N.raute(g, x, y, r * 1.35, .72); g.fillStyle = hz(v); g.fill(); }
        else if (a === 'fossil') { N.ring(g, x, y, r - 3, hz(v), 6); N.kreis(g, x, y, 3.5, hz(v)); }
        else if (a === 'sack') { g.fillStyle = c('--bg'); g.fillRect(x - r, y - r, r * 2, r * 2); g.strokeStyle = ink; g.lineWidth = 1.5; g.strokeRect(x - r, y - r, r * 2, r * 2); V.text('?', x, y + 1, 17, ink, { mono: 1, w: 600 }); }
        else if (a === 'fass') { const q = 13; g.fillStyle = c('--bg'); g.fillRect(x - q, y - q, q * 2, q * 2); g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(x - q, y - q, q * 2, q * 2); N.strich(g, ink, 2, [x - q, y - q], [x + q, y + q]); N.strich(g, ink, 2, [x + q, y - q], [x - q, y + q]); }
        else if (a === 'maulwurf') { const s = d.d; for (let i = 1; i < 4; i++) N.strich(g, hz(v - i * .2), 9 - i * 2, [x - s * (12 + i * 9 - 9), y], [x - s * (12 + i * 9), y]); g.fillStyle = hz(v); V.rund(x - 15, y - 9, 30, 18, 9); g.fill(); }
        else if (a === 'lava') { N.vieleck(g, [[x, y - r * 1.05], [x + r * 1.05, y + r * .75], [x - r * 1.05, y + r * .75]]); g.fillStyle = c('--bg'); g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke(); N.strich(g, ink, 2, [x, y - r * .35], [x, y + r * .2]); N.kreis(g, x, y + r * .46, 1.6, ink); }
      };
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), grau = c('--mute'); V.los(); V.welt(); const S = N.sicht(V), dy = fahrt > 0 ? (fahrt > .5 ? -(1 - fahrt) * 2 : fahrt * 2) * LH : 0, wx = LW / 2, wy = OBEN - 12, [hx, hy] = spitze();
        if (fang) { fang.x = hx + Math.sin(winkel) * (fang.r + 3); fang.y = hy + Math.cos(winkel) * (fang.r + 3); }
        F.draw(V, { punkte: dinge.filter(d => WERT[d.a]).map(d => [d.x, d.y + (d === fang ? 0 : dy), WERT[d.a] ** 2 * .42 * (dy && d !== fang ? .3 : 1), d.r * 1.9]) }); V.welt();
        for (let i = 1; i < 5; i++) { const y = OBEN + i * (LH - OBEN) / 5 + (dy % ((LH - OBEN) / 5)); N.strich(g, c('--line', 0, .7), 1, [S.l, y], [S.r, y]); }
        N.strich(g, grau, 1, [S.l, wy], [S.r, wy]); g.save(); g.translate(0, dy); if (dy) g.globalAlpha = Math.max(0, 1 - Math.abs(dy) / LH);
        for (const d of dinge) if (d !== fang) ding(g, c, d); g.restore();
        if (haken === 'pendel' && z === 'spiel') { g.setLineDash([2, 8]); N.strich(g, c('--ink', 0, .45), 1.5, [hx, hy], [wx + Math.sin(winkel) * 150, wy + Math.cos(winkel) * 150]); g.setLineDash([]); }
        // Seil: heiß heißt schnell, schwere Last lässt es kalt
        const tempo = haken === 'raus' ? 1 : haken === 'rein' ? klemm(1 / (fang ? ART[fang.a].g : 1), .12, 1) : 0; N.strich(g, tempo ? hz(tempo) : grau, 2.5, [wx, wy], [hx, hy]); g.fillStyle = ink; g.fillRect(wx - 9, wy - 7, 18, 7);
        if (fang) ding(g, c, fang); const o = fang ? klemm(fang.r / 13, .6, 1.7) : haken === 'pendel' ? .8 : 1.15; g.save(); g.translate(hx, hy); g.rotate(-winkel); for (const s of [-1, 1]) N.strich(g, heiss > 0 ? grau : ink, 3, [0, 0], [s * 11 * o, 5], [s * 11 * o, 15]); g.restore();
        if (wurf) { g.fillStyle = ink; g.fillRect(wurf.x - 4, wurf.y - 4, 8, 8); }
        V.text(T(`Schicht ${schicht}`, `Layer ${schicht}`), S.l + 2, S.o + 14, 15, ink, { al: 'left', w: 600 });
        const q = klemm(1 - (quote - punkte) / Math.max(1, quote - start), 0, 1), bw = 150; N.strich(g, c('--line'), 4, [S.r - bw, S.o + 14], [S.r, S.o + 14]); if (q) N.strich(g, hz(.2 + q * .8), 4, [S.r - bw, S.o + 14], [S.r - bw + bw * q, S.o + 14]); F.texte(V);
      }; let start = 0;
      const mass = V => { V.flaeche(245000, .78, 1.95); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)); mass(V); bau();
      const melde = () => { const zi = dinge.filter(d => d !== fang).map(d => `${d.a}:${Math.atan2(d.x - LW / 2, d.y - OBEN + 12).toFixed(3)}:${(Math.asin(Math.min(1, d.r / Math.hypot(d.x - LW / 2, d.y - OBEN + 12)))).toFixed(3)}:${Math.round(Math.hypot(d.x - LW / 2, d.y - OBEN + 12))}`).join(); N.daten(feld, { zustand: z, haken, winkel: winkel.toFixed(3), fang: fang ? fang.a : '', dinge: zi, schicht, punkte, tnt }); };
      const spreng = d => { ruck = 1; N.puff(.5, .45, 900); F.add(d.x, d.y, 34, '', { v: 340, r: 6 }); dinge = dinge.filter(o => o === fang || o === d || Math.hypot(o.x - d.x, o.y - d.y) > 88 + o.r * .5); dinge = dinge.filter(o => o !== d); };
      const schiess = () => { if (z !== 'spiel' || haken !== 'pendel' || fahrt > 0 || heiss > 0) return; haken = 'raus'; zuege++; ctx.sound('click'); N.ton(300, .25, 'sawtooth', .07, 90); };
      const sprengen = () => { if (z !== 'spiel' || haken !== 'rein' || !fang || !tnt || wurf) return; tnt--; set('d', tnt); wurf = { x: LW / 2, y: OBEN - 20 }; N.ton(500, .2, 'triangle', .2, 900); };
      const einholen = () => {
        const d = fang; fang = null; haken = 'pendel'; len = 26; if (!d) { serie = 0; return; } dinge = dinge.filter(o => o !== d); zahl[d.a] = (zahl[d.a] || 0) + 1; let w = ART[d.a].w * (d.a === 'stein' || d.a === 'fels' ? 1 : 1 + (schicht - 1) * .1); const x = LW / 2 - 70, y = OBEN - 34;
        if (d.a === 'stein' || d.a === 'fels' || d.a === 'fass') serie = 0; else { serie++; maxS = Math.max(maxS, serie); if (serie >= 3) w *= 1 + Math.min(5, serie - 2) * .1; }
        if (d.a === 'sack') { const g = CK.rand(); if (g < .35) { uhr += 6; F.text(x, y, '+6 s', '', 24); } else if (g < .6) { tnt += 2; set('d', tnt); F.text(x, y, T('+2 Ladungen', '+2 charges'), '', 19); } else w = CK.pick([90, 200, 400]); }
        w = Math.round(w / 5) * 5; punkte += w; set('p', num(punkte)); set('q', num(Math.max(0, quote - punkte))); if (w) F.text(x, y, '+' + num(w), '', 18 + Math.min(12, w / 30)); if (w >= 55) { ctx.sound('combo', Math.min(14, 2 + Math.round(w / 40))); F.add(LW / 2, OBEN - 10, 8 + w / 20, '', { v: 220, a0: -2.8, a1: -.3 }); } else CK.sound('tick');
        if (punkte >= quote) tiefer();
      };
      const tiefer = () => { fahrt = 1; const p = Math.max(2, Math.round(K.plus - (schicht - 1) * 1.6)); uhr += p; ctx.sound('win'); N.puff(1, .3, 500); F.text(LW / 2, LH * .45, T(`Schicht ${schicht + 1}, +${num(p)} s`, `Layer ${schicht + 1}, +${num(p)} s`), '', 30); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; ruck = Math.max(0, ruck - t * 3.5); F.step(t); heiss -= t;
        if (z === 'spiel') {
          if (fahrt > 0) { const a = fahrt; fahrt = Math.max(0, fahrt - t * 1.05); if (a > .5 && fahrt <= .5) { schicht++; start = punkte; haken = 'pendel'; fang = null; len = 26; bau(); } }
          else { uhr -= t; const tempo = K.w * (1 + (schicht - 1) * .07); if (haken === 'pendel') { phase += t * tempo; winkel = Math.sin(phase) * AMAX; } }
          for (const d of dinge) if (d.a === 'maulwurf' && d !== fang) { d.x += d.d * (34 + schicht * 5) * t; const gr = Math.min(120, LW * .2); if (Math.abs(d.x - d.x0) > gr || Math.abs(d.x - LW / 2) > LW / 2 - 24) d.d = d.x > d.x0 ? -1 : 1; }
          if (haken === 'raus') {
            len += 460 * t; const [x, y] = spitze(), tx = x + Math.sin(winkel) * 12, ty = y + Math.cos(winkel) * 12, d = dinge.find(d => Math.hypot(d.x - tx, d.y - ty) < d.r + 9);
            if (d) { if (d.a === 'lava') { heiss = 1.1; haken = 'rein'; serie = 0; ctx.sound('error'); N.puff(.5, .35, 2400); uhr -= 1; F.text(d.x, d.y - 26, T('Zu heiß, −1 s', 'Too hot, −1 s'), '', 18); F.add(d.x, d.y, 16, '', { v: 220 }); } else if (d.a === 'fass') { spreng(d); haken = 'rein'; } else { fang = d; haken = 'rein'; F.add(d.x, d.y, 6, '', { v: 120 }); ctx.sound('hit'); if (ART[d.a].g > 3) ruck = .4; } }
            else if (y > LH - 8 || Math.abs(x - LW / 2) > LW / 2 - 6) { haken = 'rein'; N.ton(120, .1, 'square', .1, 70); }
          } else if (haken === 'rein') { const v = 420 / (fang ? ART[fang.a].g : 1); len -= v * t; if (fang && Math.floor(zeit * 7) !== Math.floor((zeit - t) * 7)) N.ton(130 + v * .3, .03, 'square', .04); if (len <= 26) einholen(); }
          if (wurf) { const [x, y] = spitze(), d = Math.hypot(x - wurf.x, y - wurf.y), v = 720 * t; if (d < v + 8 || !fang) { wurf = null; if (fang) { const f = fang; fang = null; ruck = .7; N.puff(.35, .4, 900); F.add(f.x, f.y, 24, '', { v: 280 }); dinge = dinge.filter(o => o !== f); } } else { wurf.x += (x - wurf.x) / d * v; wurf.y += (y - wurf.y) / d * v; } }
          set('z', num(Math.max(0, Math.ceil(uhr))) + ' s'); const s = Math.ceil(uhr); if (uhr < 10 && s !== warn) { warn = s; if (s > 0) CK.sound('tick'); } $('[data-z]', ctx.el).classList.toggle('knapp', uhr < 10);
          if (uhr <= 0) { z = 'ende'; ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ schicht, kristall: zahl.kristall || 0, maulwurf: zahl.maulwurf || 0, serie: maxS, punkte }), facts: [[T('Schicht', 'Layer'), num(schicht)], [T('Züge', 'Throws'), num(zuege)], [T('Rauten', 'Diamonds'), num(zahl.kristall || 0)], [T('Läufer', 'Runners'), num(zahl.maulwurf || 0)], [T('Beste Serie', 'Best streak'), num(maxS)]] }), 700); }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_HAKEN, text: N.isTouch() ? T('Tippen schießt den Greifer. Tippst du beim Ziehen, sprengst du den Fang weg.', 'Tap to fire the grabber. Tap while reeling to blast the catch away.') : T('Klick oder Leertaste schießt den Greifer. Pfeil hoch oder Rechtsklick sprengt schweren Fang weg.', 'Click or space fires the grabber. Up arrow or right click blasts a heavy catch away.'), fn() {
        z = 'spiel'; ctx.frame(schritt); let zuletzt = 0; ctx.on(feld, 'contextmenu', e => e.preventDefault());
        ctx.on(feld, 'pointerdown', e => { if (e.button === 2) return sprengen(); if (e.button || !e.isPrimary) return; if (haken === 'pendel') { zuletzt = zeit; schiess(); } else if (e.pointerType !== 'mouse' && fang && ART[fang.a].g >= 2 && zeit - zuletzt > .5) sprengen(); });
        ctx.on(document, 'keydown', e => { if (!frei(e)) return; if ([' ', 'Enter', 'ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); if (!e.repeat) schiess(); } else if (['ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); if (!e.repeat) sprengen(); } });
      } }); auf.vor(feld);
    }
  });
}
