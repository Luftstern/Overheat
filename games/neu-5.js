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
  /* Wärme und Licht in Weltkoordinaten: heiz(x, y, kraft, radius, dauer) ist ein Schein, der auskühlt, add() dazu ein paar Funken.
     draw(V, {hinten(g), punkte: [[x, y, kraft, radius]]}) leert die Bühne, malt den Hintergrund und legt das Licht darauf, texte(V) kommt am Schluss (Funken und Punkte). */
  N.warm = ctx => {
    let q = [], tx = [], sp = [];
    const F = {
      heiz(x, y, kraft, radius, dauer = .6) { if (ctx.reduced) dauer *= .5; q.push({ x, y, k: kraft, r: radius, l: dauer, d: dauer }); if (q.length > 60) q.shift(); },
      add(x, y, n, _, o = {}) { F.heiz(x, y, Math.min(1, .35 + n / 34), 10 + Math.sqrt(n) * 7, .35 + n / 70); if (ctx.reduced || CK.S.cfg.calm) return; const a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU; for (let i = Math.min(16, Math.ceil(n * .5)); i-- && sp.length < 90;) { const a = a0 + Math.random() * (a1 - a0), v = (o.v || 160) * (.35 + Math.random() * .85); sp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, k: 1.8 + Math.random() * 2 }); } },
      text(x, y, t, _, gr = 18) { tx.push({ x, y, t, gr: Math.min(gr * 1.25, 38), l: 1 }); if (tx.length > 6) tx.shift(); },
      schieb(dx, dy) { for (const l of [q, tx, sp]) for (const p of l) { p.x += dx; p.y += dy; } },
      step(t) { for (const p of q) p.l -= t; q = q.filter(p => p.l > 0); for (const p of sp) { p.x += p.vx * t; p.y += p.vy * t; p.vy += 300 * t; p.vx *= 1 - 1.6 * t; p.l -= p.k * t; } sp = sp.filter(p => p.l > 0); for (const p of tx) { p.y -= 16 * t; p.l -= t * 1.35; } tx = tx.filter(p => p.l > 0); },
      licht(g, punkte) { for (const [x, y, k, r] of punkte) CK.stoff.schein(g, x, y, r * 2.5, Math.min(1, k * 1.15)); },
      draw(V, { punkte = [], hinten } = {}) { const g = V.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, V.cv.width, V.cv.height); V.welt(); hinten && hinten(g); for (const p of q) { const f = p.l / p.d; CK.stoff.schein(g, p.x, p.y, p.r * 2.6, p.k * f * f); } F.licht(g, punkte); },
      texte(V) {
        const g = V.g, S = N.sicht(V), f = CK.flamme(); g.lineCap = 'round'; for (const p of sp) N.strich(g, p.l > .6 ? f[5] : p.l > .3 ? f[4] : f[3], 1 + p.l * 1.3, [p.x, p.y], [p.x - p.vx * .035, p.y - p.vy * .035]); g.lineCap = 'butt';
        for (const p of tx) { const gr = Math.max(p.gr, 15 / V.s); g.globalAlpha = Math.min(1, p.l * 2.5); const b = p.t.length * gr * .24 + 4, x = klemm(p.x, S.l + b, Math.max(S.l + b, S.r - b)), y = Math.max(S.o + gr * .7, p.y); g.font = `800 ${gr}px ${V.c.schrift('--display')}, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgb(10 9 10 / .8)'; g.lineWidth = gr * .2; g.strokeText(p.t, x, y); g.fillStyle = f[5]; g.fillText(p.t, x, y); } g.globalAlpha = 1;
      }
    };
    return F;
  };
  N.feld = (ctx, hud, label) => { ctx.el.innerHTML = N.hud(hud) + `<div class="nx-feld nx-spiel ar-feld" role="application" aria-label="${label}"></div>`; return $('.nx-feld', ctx.el); };

  /* Körper für die acht Arcade-Spiele: schwarzer Lack mit Lichtkante oder glühend in der Flamme des Bereichs. Licht kommt von links oben.
     Gerechnet wird jeder Körper einmal, danach liegt er als Bild bereit (N.stempel), deshalb kosten auch hundert davon kaum Zeit. */
  const lager = new Map();
  N.stempel = (V, key, x, y, hw, hh, malen) => {
    const s = Math.round(V.d * V.s * 20) / 20, d = document.documentElement.dataset, k = key + '|' + s + d.set + d.zone; let c = lager.get(k);
    if (!c) { if (lager.size > 500) lager.clear(); c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(hw * 2 * s)); c.height = Math.max(1, Math.ceil(hh * 2 * s)); const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, hw * s, hh * s); malen(g); lager.set(k, c); }
    V.g.drawImage(c, x - hw, y - hh, hw * 2, hh * 2);
  };
  const mix = (a, b, k) => CK.stoff.mix(a, b, k), warm = (a, b, k) => { const m = CK.flamme()[2]; return k < .5 ? mix(a, m, k * 2) : mix(m, b, k * 2 - 1); }, stufe = v => Math.round(klemm(v, 0, 1) * 10) / 10, rr = (g, x, y, b, h, r) => { g.beginPath(); g.roundRect(x, y, b, h, Math.max(0, Math.min(r, b / 2, h / 2))); };
  const lauf = (g, x0, y0, x1, y1, ...f) => { const v = g.createLinearGradient(x0, y0, x1, y1); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); return v; };
  const rund = (g, x, y, r, dx, dy, ...f) => { const v = g.createRadialGradient(x + dx * r, y + dy * r, r * .04, x, y, r); f.forEach(([p, c]) => v.addColorStop(p, c)); return v; };
  const M = N.mat = { mix, rr, lauf, rund, DUNKEL: '#140806', HELL: '#efe9e2' };
  // weicher Schatten auf dem Boden
  M.schatten = (V, x, y, b, h, a = .55) => { const g = V.g, o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(M.schattenBild(), x - b, y - h, b * 2, h * 2); g.globalAlpha = o; };
  let sb = null; M.schattenBild = () => { if (sb) return sb; sb = document.createElement('canvas'); sb.width = sb.height = 64; const g = sb.getContext('2d'); g.fillStyle = rund(g, 32, 32, 32, 0, 0, [0, 'rgb(0 0 0)'], [.45, 'rgb(0 0 0 / .75)'], [1, 'rgb(0 0 0 / 0)']); g.fillRect(0, 0, 64, 64); return sb; };
  // Tastenkappe von schräg oben, Mitte x/y. heiss 0..1, hell: weiße Kappe
  M.kappe = (V, x, y, b, h, { heiss = 0, hell = false, tiefe = .2 } = {}) => {
    const k = stufe(heiss); if (k > .1) CK.stoff.schein(V.g, x, y, Math.max(b, h) * 1.5, k * .6);
    N.stempel(V, `kap${b}/${h}/${k}/${hell}/${tiefe}`, x, y, b * .5 + 7, h * .5 + 9, g => {
      const f = CK.flamme(), L = -b / 2, O = -h / 2, r = Math.min(b, h) * .2, s = b * .5 > 40 ? 5 : b * .09, u = h * tiefe;
      for (let i = 4; i > 0; i--) { rr(g, L - i, O + 3 + i, b + i * 2, h + i * .6, r + i); g.fillStyle = 'rgb(0 0 0 / .13)'; g.fill(); }
      rr(g, L, O, b, h, r); g.fillStyle = hell ? lauf(g, 0, O, 0, -O, '#d8d0c7', '#8b837b') : lauf(g, 0, O, 0, -O, warm('#3a363b', f[4], k), warm('#100f11', f[4], k)); g.fill();
      if (k) { g.globalAlpha = k * .5; g.fillStyle = lauf(g, 0, -O - u * 1.6, 0, -O, f[4], f[5]); rr(g, L, O, b, h, r); g.fill(); g.globalAlpha = 1; }
      rr(g, L + s, O + h * .035, b - s * 2, h - u - h * .035, r * .85); g.fillStyle = hell ? lauf(g, L, O, b * .1, -O, '#fffaf4', '#d9d1c8') : lauf(g, L, O, b * .1, -O, warm('#645e66', f[4], k), warm('#38343a', f[3], k), warm('#2b282c', f[3], k)); g.fill();
      g.strokeStyle = lauf(g, 0, O, 0, O + h * .45, `rgb(255 255 255 / ${hell ? .9 : .34 + k * .3})`, 'rgb(255 255 255 / 0)'); g.lineWidth = 1.2; rr(g, L + s + .6, O + h * .035 + .6, b - s * 2 - 1.2, h - u - h * .035 - 1.2, r * .8); g.stroke();
    });
  };
  // Kugel: kalt glänzend schwarz, heiß leuchtend, hell weiß
  M.kugel = (V, x, y, r, { heiss = 0, hell = false, schein = .6 } = {}) => {
    const k = stufe(heiss); if (k > .1 && schein) CK.stoff.schein(V.g, x, y, r * 3, k * schein);
    N.stempel(V, `kug${r.toFixed(1)}/${k}/${hell}`, x, y, r + 1.5, r + 1.5, g => {
      const f = CK.flamme(); N.kreis(g, 0, 0, r, hell ? rund(g, 0, 0, r, -.35, -.4, [0, '#ffffff'], [.55, '#ece5dc'], [1, '#958d85']) : rund(g, 0, 0, r, -.3, -.38, [0, mix('#6d6870', f[5], k)], [.4, warm('#312e33', f[4], k)], [1, warm('#0c0b0d', f[3], k)]));
      g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); if (!hell && k < .5) { g.globalAlpha = .55 - k; g.strokeStyle = f[3]; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r * .96, .25, 1.5); g.stroke(); g.globalAlpha = 1; } g.fillStyle = `rgb(255 255 255 / ${hell ? .8 : k > .5 ? .3 : .5})`; g.beginPath(); g.ellipse(-r * .34, -r * .5, r * .26, r * .13, -.6, 0, 7); g.fill(); g.restore();
    });
  };
  // Raute: vier Flächen, wie ein geschliffener Stein
  M.raute = (V, x, y, r, heiss = 1, hell = false) => { const k = stufe(heiss); if (k > .1) CK.stoff.schein(V.g, x, y, r * 2.6, k * .6); N.stempel(V, `rau${r.toFixed(1)}/${k}/${hell}`, x, y, r + 1, r + 1, g => { const f = CK.flamme(), b = r * .72, m = -r * .18; for (const [p, c] of [[[[0, -r], [-b, m], [0, m + r * .28]], hell ? '#fff' : mix('#6b666d', f[5], k)], [[[0, -r], [b, m], [0, m + r * .28]], hell ? '#d8d1c8' : mix('#3b383d', f[4], k)], [[[0, r], [-b, m], [0, m + r * .28]], hell ? '#c4bcb3' : mix('#2a272b', f[4], k * .75)], [[[0, r], [b, m], [0, m + r * .28]], hell ? '#8f8780' : mix('#141315', f[3], k)]]) { N.vieleck(g, p); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = .5; g.stroke(); } }); };
  // Kapsel (Strich beim Morsen, Rinne)
  M.kapsel = (V, x, y, b, h, heiss = 0) => { const k = stufe(heiss); if (k > .1) CK.stoff.schein(V.g, x, y, b * .5 + h * 1.6, k * .4); N.stempel(V, `kps${b.toFixed(1)}/${h.toFixed(1)}/${k}`, x, y, b / 2 + 1, h / 2 + 1, g => { const f = CK.flamme(); rr(g, -b / 2, -h / 2, b, h, h / 2); g.fillStyle = lauf(g, 0, -h / 2, 0, h / 2, mix('#69646b', f[5], k), mix('#39353a', f[4], k), mix('#1a181b', f[3], k)); g.fill(); }); };
  // Ring, liegt oder hängt
  M.ring = (V, x, y, r, w, heiss = 0, hell = false) => { const k = stufe(heiss); if (k > .1) CK.stoff.schein(V.g, x, y, r * 2.4, k * .55); N.stempel(V, `rin${r.toFixed(1)}/${w.toFixed(1)}/${k}/${hell}`, x, y, r + w, r + w, g => { const f = CK.flamme(); N.ring(g, 0, w * .25, r, 'rgb(0 0 0 / .5)', w * 1.15); N.ring(g, 0, 0, r, hell ? '#a8a097' : mix('#1b191c', f[3], k), w); N.ring(g, 0, -w * .1, r, hell ? '#f4eee6' : mix('#4a464c', f[4], k), w * .55); N.ring(g, -w * .08, -w * .2, r, hell ? '#fff' : mix('#8d878f', f[5], k), w * .16); }); };
  // Kantiger Brocken aus Flächen
  M.brocken = (V, x, y, r, n, heiss = 0) => { const k = stufe(heiss); if (k > .1) CK.stoff.schein(V.g, x, y, r * 2.3, k * .6); N.stempel(V, `bro${r}/${n}/${k}`, x, y, r * 1.1, r * 1.1, g => {
    const f = CK.flamme(), p = Array.from({ length: 7 }, (_, i) => { const w = i / 7 * TAU + n, l = r * (.9 + st(n + i) * .16); return [Math.cos(w) * l, Math.sin(w) * l]; }), m = p.map(([a, b], i) => { const w = i / 7 * TAU + n + .45, l = r * (.42 + st(n * 3 + i) * .1); return [Math.cos(w) * l - r * .08, Math.sin(w) * l - r * .1]; });
    const ton = (a, b, v) => { const h = klemm(.5 - (a * .5 + b * .85) / r * .55 + v, 0, 1); return k ? mix(f[2], h > .5 ? f[5] : f[4], .35 + h * .62) : mix('#100f11', '#625d65', h); }, fl = (q, v) => { const a = q.reduce((s, z) => s + z[0], 0) / q.length, b = q.reduce((s, z) => s + z[1], 0) / q.length; N.vieleck(g, q); g.fillStyle = ton(a, b, v); g.fill(); g.strokeStyle = k ? f[1] : 'rgb(0 0 0 / .35)'; g.lineWidth = k ? Math.max(.7, r * .055) : .6; g.stroke(); };
    p.forEach((a, i) => { const b = p[(i + 1) % 7]; fl([a, b, m[i]], 0); fl([b, m[(i + 1) % 7], m[i]], .08); }); fl(m, .16);
  }); };
  // Metallrohr entlang von Punkten
  M.rohr = (g, w, ...p) => { g.lineCap = 'round'; g.lineJoin = 'round'; N.strich(g, '#09080a', w + 1.6, ...p); N.strich(g, '#38343a', w, ...p); g.save(); g.translate(-w * .16, -w * .16); N.strich(g, 'rgb(255 255 255 / .34)', Math.max(.8, w * .2), ...p); g.restore(); g.lineCap = 'butt'; g.lineJoin = 'miter'; };
  // Kasten mit Lichtkante, für Wände, Schienen, Gehäuse
  M.kasten = (g, x, y, b, h, r = 4, a = '#3d393f', z = '#151316') => { rr(g, x, y, b, h, r); g.fillStyle = b > h * 2 || h > b * 2 ? (b > h ? lauf(g, 0, y, 0, y + h, a, z) : lauf(g, x, 0, x + b, 0, a, z)) : lauf(g, x, y, x + b * .4, y + h, a, z); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .16)'; g.lineWidth = 1; rr(g, x + .5, y + .5, b - 1, h - 1, r); g.stroke(); };
  // Hintergrund: Wand hinten, Boden vorn, kühles Licht links oben, Schein des Bereichs. horizont in Weltkoordinaten
  M.raum = (V, g, { horizont, warm = .3, kuehl = 1 } = {}) => {
    const S = N.sicht(V), b = S.r - S.l, h = S.u - S.o, y = horizont ?? S.o; g.fillStyle = lauf(g, 0, S.o, 0, S.u, '#111012', '#19171b'); g.fillRect(S.l, S.o, b, h);
    let v = g.createRadialGradient(S.l + b * .22, S.o, 0, S.l + b * .22, S.o, Math.max(b, h) * .75); v.addColorStop(0, `rgb(108 116 150 / ${.15 * kuehl})`); v.addColorStop(1, 'rgb(108 116 150 / 0)'); g.fillStyle = v; g.fillRect(S.l, S.o, b, h);
    if (horizont !== undefined) { g.fillStyle = lauf(g, 0, y, 0, S.u, '#121113', '#29262b'); g.fillRect(S.l, y, b, S.u - y); g.fillStyle = lauf(g, 0, y - h * .18, 0, y, 'rgb(0 0 0 / 0)', 'rgb(0 0 0 / .55)'); g.fillRect(S.l, y - h * .18, b, h * .18); g.fillStyle = 'rgb(255 255 255 / .07)'; g.fillRect(S.l, y, b, 1); }
    if (warm) CK.stoff.schein(g, S.l + b / 2, S.u + h * .12, Math.max(b, h) * .62, warm);
  };
  M.gr = (V, n) => Math.max(n, 13.2 / V.s); // nie unter 13 px
  M.wort = (V, t, x, y, gr, f, al) => { V.g.font = `800 ${gr}px ${V.c.schrift('--display')}, sans-serif`; V.g.textAlign = al || 'center'; V.g.textBaseline = 'middle'; V.g.fillStyle = f; V.g.fillText(t, x, y); };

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
  .ar-feld{border-radius:10px;background:#151417;box-shadow:inset 0 0 0 1px rgb(255 255 255 / .06)}.ar-feld .nx-los{background:radial-gradient(closest-side,rgb(12 11 12 / .88) 35%,rgb(12 11 12 / .4))}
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
      let altZeit = 0; const breit = q => q.t.length > 2 ? 86 : q.t.length > 1 ? 70 : 54;
      const zeichne = V => {
        const g = V.g, c = V.c, f = CK.flamme(), ink = M.HELL, grau = '#8f8890'; V.los(); V.welt(); const S = N.sicht(V), wy = py(flut) + 6, wog = x => ctx.reduced ? 0 : Math.sin(x / 47 + zeit * 1.9) * 7 + Math.sin(x / 19 - zeit * 2.6) * 3, dz = zeit - altZeit; altZeit = zeit;
        const e = 1 - (1 - sprung) ** 2, kx = von[0] + (px(jetzt) - von[0]) * e, ky = py(von[1] + (reihe - von[1]) * e, jetzt) - 9 - Math.sin(Math.PI * sprung) * 20, b = S.r - S.l, L = LW / 2 - B / 2, i1 = Math.ceil(cam + LH / RH + 1);
        F.draw(V, { hinten(g) {
          // Mauer: eine Lage aus zwei Reihen Steinen, die mit der Höhe wandert
          const h = RH * 2, y0 = py(0) + RH / 2 - Math.floor((py(0) + RH / 2 - S.o) / h) * h - h; for (let y = y0; y < S.u; y += h) N.stempel(V, 'mauer' + Math.round(b), S.l + b / 2, y + h / 2, b / 2, h / 2, g => { g.fillStyle = '#0b0a0b'; g.fillRect(-b / 2, -h / 2, b, h); const sb = 118; for (let r = 0; r < 2; r++) for (let i = -Math.ceil(b / 2 / sb) - 1; i <= b / 2 / sb + 1; i++) { const x = i * sb + r * sb / 2 - sb / 2, y = -h / 2 + r * RH, v = st(i * 7 + r * 31); M.rr(g, x + 1.5, y + 1.5, sb - 3, RH - 3, 5); g.fillStyle = M.lauf(g, 0, y, 0, y + RH, M.mix('#2a272b', '#37333a', v), M.mix('#1a181b', '#232025', v)); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .06)'; g.lineWidth = 1; g.stroke(); } });
          g.fillStyle = M.lauf(g, 0, S.o, 0, S.u, 'rgb(12 11 14 / .5)', 'rgb(12 11 14 / .15)'); g.fillRect(S.l, S.o, b, S.u - S.o);
          // Die Hitze leuchtet die Wand von unten an
          const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = warnung > 0 ? .95 : .6; g.fillStyle = M.lauf(g, 0, wy - RH * 4.4, 0, wy, '#000000', f[0], f[1], M.mix(f[1], f[2], .5), f[3]); g.fillRect(S.l, wy - RH * 4.4, b, RH * 4.4 + 14); g.globalAlpha = 1; g.globalCompositeOperation = o;
        } }); V.welt();
        for (let i = Math.max(0, Math.floor((cam - 2) / 10) * 10); i <= i1; i += 10) if (i) { const y = py(i) + RH / 2; g.fillStyle = 'rgb(0 0 0 / .6)'; g.fillRect(S.l, y - 1, b, 2); g.fillStyle = 'rgb(255 255 255 / .22)'; g.fillRect(S.l, y + 1, b, 1); M.wort(V, num(i) + ' M', Math.max(S.l + 12, L - 60), y - 17, 26, 'rgb(239 233 226 / .5)', 'left'); }
        const l = []; for (let i = Math.max(0, reihe - 3); i < Math.min(reihen.length, i1 + 1); i++) for (const q of reihen[i]) l.push([i, q]);
        for (const [i, q] of l.reverse()) {
          const x = px(q), y0 = py(i, q), dran = i === reihe + 1, an = q === ziel, da = q === jetzt; if (y0 < S.o - 40 || y0 > S.u + 40) continue; if (da) q.h = sprung > .8 || !i ? 1 : 0; else if (q.h) q.h *= Math.exp(-2.2 * dz);
          const heiss = q.art === 'perle', lift = q.art === 'moewe', w = i ? breit(q) * (dran || da ? 1 : .9) : 104, h = dran || da ? 50 : 45, y = y0 + (an ? 3 : da && sprung > .8 ? 4 : 0), v = q.h > .05 ? q.h * .95 : heiss && i > reihe ? (dran ? .85 : .5) : 0;
          g.globalAlpha = i <= reihe && !da ? .8 : 1; if (dran) M.schatten(V, x + 6, y + 14, w * .75, 34, .8); M.kappe(V, x, y, w, h, { heiss: v, hell: lift && i > reihe }); if (i <= reihe) { g.globalAlpha = 1; continue; }
          if (dran) { M.rr(g, x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, 13); g.strokeStyle = q.art === 'igel' ? 'rgb(239 233 226 / .3)' : 'rgb(239 233 226 / .85)'; g.lineWidth = 1.75; g.stroke(); } else { M.rr(g, x - w / 2, y - h / 2, w, h, 9); g.fillStyle = `rgb(12 11 13 / ${i === reihe + 2 ? .3 : .52})`; g.fill(); }
          const F1 = lift || v > .4 ? M.DUNKEL : q.art === 'igel' || !dran ? '#a8a1a6' : '#fffaf4', n = q.t.length, gr = dran ? 31 - (n - 1) * 3 : 25 - (n - 1) * 2, bw = gr * .62;
          [...q.t.toUpperCase()].forEach((z, k) => { const fertig = an && k < buf.length, bx = x + (k - (n - 1) / 2) * bw; g.globalAlpha = fertig ? .45 : 1; M.wort(V, z, bx, y - 4, gr, F1); g.globalAlpha = 1; if (fertig) N.strich(g, F1, 2.5, [bx - 7, y + gr * .4 - 4], [bx + 7, y + gr * .4 - 4]); });
          if (lift) for (const d of [0, 8]) N.strich(g, M.HELL, 3, [x - 9, y - h / 2 - 7 - d], [x, y - h / 2 - 14 - d], [x + 9, y - h / 2 - 7 - d]);
          if (q.art === 'igel') { M.rohr(g, 5, [x - w * .5, y + h * .42], [x + w * .5, y - h * .46]); M.rohr(g, 5, [x - w * .5, y - h * .46], [x + w * .5, y + h * .42]); }
        }
        // Schmelze: heller Rand, darunter Kruste
        g.beginPath(); g.moveTo(S.l, S.u + 5); for (let x = S.l; x <= S.r + 10; x += 10) g.lineTo(x, wy + wog(x)); g.lineTo(S.r, S.u + 5); g.closePath(); g.fillStyle = (() => { const v = g.createLinearGradient(0, wy - 8, 0, wy + 190); [f[5], f[4], f[3], f[3], f[2]].forEach((q, i) => v.addColorStop([0, .05, .16, .32, .8][i], q)); return v; })(); g.fill();
        if (wy < S.u) { g.save(); g.clip(); for (let i = 0; i < 26; i++) { const x = S.l + ((st(i) * b + (ctx.reduced ? 0 : zeit * (4 + st(i + 9) * 7))) % (b + 80)) - 40, y = wy + 26 + st(i + 50) * 170 + wog(x) * .5; const rx = 16 + st(i + 20) * 34, ry = 4 + st(i + 30) * 7; g.globalAlpha = .75; g.fillStyle = f[4]; g.beginPath(); g.ellipse(x, y + 1.6, rx + 1.5, ry + 1.2, .06, 0, 7); g.fill(); g.fillStyle = f[1]; g.beginPath(); g.ellipse(x, y, rx, ry, .06, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore(); g.lineJoin = 'round'; g.strokeStyle = f[5]; g.lineWidth = warnung > 0 ? 5 : 3; g.beginPath(); for (let x = S.l; x <= S.r + 10; x += 10) g.lineTo(x, wy + wog(x)); g.stroke(); }
        if (z !== 'ende' || flut < reihe + .6) { M.schatten(V, kx + 3, ky + 11, 15, 8, .7); M.kugel(V, kx, ky, 12, { hell: sperre <= 0 }); if (sperre > 0) N.strich(g, M.HELL, 3, [kx - 6, ky], [kx + 6, ky]); }
        F.texte(V); if (warnung > 0) M.wort(V, T('SCHUB VON UNTEN', 'SURGE FROM BELOW'), LW / 2, S.o + 30, 32, f[5]);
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
      const zeichen = (V, x, y, cd, gr, bis, an) => { const br = [...cd].map(q => q === '.' ? gr : gr * 2.9), ges = br.reduce((a, b) => a + b, 0) + (cd.length - 1) * gr * .6; let l = x - ges / 2; [...cd].forEach((q, i) => { M.kapsel(V, l + br[i] / 2, y, br[i], gr, i < bis ? .95 : 0); if (i >= bis) { g2(V, l, y, br[i], gr, an); } l += br[i] + gr * .6; }); }, g2 = (V, l, y, b, h, an) => { const g = V.g; M.rr(g, l + .6, y - h / 2 + .6, b - 1.2, h - 1.2, h / 2); g.fillStyle = an ? '#efe9e2' : '#a8a1a6'; g.fill(); };
      const signal = (g, c, s) => {
        const x = sx(s), y = bahnY(s.b), k = bahnS(), an = s === ziel(), q = 24 * k, n = s.wort.length, v = s.weg ? (s.gut ? 1 : 0) : .05 + .9 * s.t ** 1.5; if (s.weg) g.globalAlpha = Math.max(0, 1 - s.weg * 3);
        [...s.wort].forEach((b, i) => { const bx = x + (i - (n - 1) / 2) * (q * 2 + 3), fertig = i < s.i; M.schatten(V, bx + 5, y + 12, q * 1.5, q * 1.1, .7); M.kappe(V, bx, y + (fertig ? 4 : 0), q * 2, q * 2, { heiss: fertig ? 0 : i > s.i ? v * .4 : v }); g.globalAlpha *= fertig ? .4 : 1; M.wort(V, b.toUpperCase(), bx, y - 3 * k + (fertig ? 4 : 0), 33 * k, !fertig && i === s.i && v > .5 ? M.DUNKEL : M.HELL); if (fertig) g.globalAlpha /= .4; });
        if (an && !s.weg) { const bx = x + (s.i - (n - 1) / 2) * (q * 2 + 3); g.strokeStyle = '#fffaf4'; g.lineWidth = 2.5; M.rr(g, bx - q - 4, y - q - 4, q * 2 + 8, q * 2 + 8, 13); g.stroke(); }
        g.globalAlpha = 1; if (s.weg) return; const cx = x + (s.i - (n - 1) / 2) * (q * 2 + 3), cy = y + q + 14; if (zeigt(s)) { const cd = code(s); zeichen(V, cx, cy, cd, 9, an && cd.startsWith(buf) ? buf.length : 0, true); } else M.wort(V, '?', cx, cy, 20, '#a8a1a6');
      };
      const passt = b => schiffe.filter(s => !s.weg && code(s).startsWith(b)).sort((a, b) => b.t - a.t), ziel = () => buf ? passt(buf)[0] : null;
      const zeichne = V => {
        const g = V.g, c = V.c, f = CK.flamme(), grau = '#a8a1a6', zi = ziel(), ex = EX(), y0 = bahnY(0) - 40, y1 = bahnY(2) + 44; V.los(); V.welt(); const S = N.sicht(V), sy = zi ? bahnY(zi.b) : LH * .435;
        F.draw(V, { hinten() { grund('g', '', g => {
          M.raum(V, g, { warm: .22 }); const o = g.globalAlpha; // Pult mit drei Schienen
          M.rr(g, ex - 16, y0 - 14, S.r - ex + 60, y1 - y0 + 24, 14); g.fillStyle = M.lauf(g, 0, y0, 0, y1, '#2b282d', '#1b191c'); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .13)'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = 'rgb(0 0 0 / .45)'; g.fillRect(S.l, y1 + 9, S.r - S.l, 5);
          for (const b of [0, 1, 2]) { const y = bahnY(b); M.rr(g, ex + 4, y - 7, S.r - ex + 20, 16, 8); g.fillStyle = '#0c0b0d'; g.fill(); g.strokeStyle = 'rgb(255 255 255 / .1)'; g.lineWidth = 1; g.stroke(); for (const d of [-3, 5]) { g.fillStyle = 'rgb(255 255 255 / .12)'; g.fillRect(ex + 8, y + d, S.r - ex, 1.2); } }
        }); }, punkte: schiffe.filter(s => !s.weg).map(s => [sx(s) - 8, bahnY(s.b), .75 * s.t ** 2 + .04, 30 + s.t * 22]) }); V.welt();
        // Zeit: eine Lunte, die abbrennt
        const zx = ex + (S.r - 16 - ex) * klemm(1 - zeit / NACHT, 0, 1), zy = S.o + 13; g.lineCap = 'round'; N.strich(g, '#0a090a', 7, [ex, zy], [S.r - 16, zy]); if (zx > ex + 2) { N.strich(g, '#6c666d', 3.5, [ex, zy], [zx, zy]); M.kugel(V, zx, zy, 5, { heiss: 1 }); } g.lineCap = 'butt';
        // Grenze: ein Pfosten je Leben
        const l = (y1 - y0) / K.h; for (let i = 0; i < K.h; i++) { const da = i < leben, o = y1 - (i + 1) * l + 3; M.kasten(g, ex - 13, o, 15, l - 5, 5, da ? '#4c474e' : '#242126', '#131114'); if (da) { CK.stoff.schein(g, ex - 5, o + l / 2, l * .7, .35); M.rr(g, ex - 7.5, o + 7, 4, l - 19, 2); g.fillStyle = f[4]; g.fill(); } else N.strich(g, '#0a090a', 3, [ex - 13, o + l * .55], [ex - 6, o + l * .4], [ex + 2, o + l * .5]); }
        if (hell > .03) { const r = zi ? sx(zi) - 26 : S.r; if (r > ex) { g.globalAlpha = Math.min(1, hell * 1.4); g.lineCap = 'round'; N.strich(g, rot > 0 ? grau : f[3], 3 + hell * 5, [ex + 4, sy], [r, sy]); N.strich(g, rot > 0 ? grau : f[5], 1 + hell * 1.5, [ex + 4, sy], [r, sy]); g.lineCap = 'butt'; g.globalAlpha = 1; CK.stoff.schein(g, ex, sy, 70, hell * .8); CK.stoff.schein(g, r, sy, 60, hell * .7); } }
        for (const s of schiffe) signal(g, c, s);
        // Morsetaste: der Hebel geht wirklich runter, die Leiste füllt sich bis zur Grenze zwischen Punkt und Strich
        const kx = LW / 2 - 62, ky = LH - 13, q = klemm(druck / STRICH, 0, 1), cd = buf + (runter && !lang ? '.' : ''), dr = hell, k = klemm((LH - y1 - 20) / 62, .75, 1.35);
        g.save(); g.translate(kx, ky); g.scale(k, k); M.schatten(V, 6, 5, 96, 16, .8); M.kasten(g, -78, -9, 156, 14, 5, '#454047', '#121013'); M.rr(g, -70, -4, 140, 4, 2); g.fillStyle = '#080708'; g.fill(); if (runter) { M.rr(g, -70, -4, 140 * q, 4, 2); g.fillStyle = hz(.6 + q * .35); g.fill(); }
        CK.stoff.schein(g, -46, -14, 46, dr * .9); M.kasten(g, -51, -14, 10, 6, 2, f[runter ? 5 : 2], f[runter ? 4 : 1]); M.kasten(g, 14, -31, 13, 23, 3, '#5a555c', '#1b191c'); const a = (1 - dr) * .13 - .02; g.translate(20, -26); g.rotate(a); M.rohr(g, 6, [-66, 0], [44, 0]); M.kasten(g, 32, -6, 15, 12, 4, '#6d676f', '#232025'); M.kasten(g, -72, 2, 9, 6, 2, runter ? f[4] : '#6d676f', runter ? f[3] : '#2a272b'); M.kasten(g, -88, -14, 42, 11, 5, runter ? f[4] : '#5a555c', runter ? f[3] : '#1b191c'); g.restore();
        const tx = kx + 88 * k + 14; if (cd) { const br = [...cd].reduce((s, z) => s + (z === '.' ? 14 : 40.6) + 8.4, -8.4); zeichen(V, tx + br / 2, ky - 20, cd, 14, buf.length, rot > 0); } else { const gr = M.gr(V, 15); V.text(T('kurz = Punkt', 'short = dot'), tx, ky - 32, gr, grau, { al: 'left' }); V.text(T('halten = Strich', 'hold = dash'), tx, ky - 32 + gr * 1.35, gr, grau, { al: 'left' }); } F.texte(V);
      };
      const mass = V => { V.flaeche(215000, .74, 2.6); LW = V.lw; LH = V.lh; V.welt(); const S = N.sicht(V); RA = S.r; LI = S.l; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), grund = N.schicht(V); mass(V);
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
        const { x, y } = s, an = s.an, v = an ? .55 + klemm(s.t / .35, 0, 1) * .45 : .7, r = Math.round((PR + (an ? Math.max(0, s.t) * 6 : 0)) * 2) / 2;
        if (s.a === 'glut') { M.kugel(V, x, y, r, { heiss: an ? 1 : .8, schein: an ? .8 : .42 }); if (an) N.ring(g, x, y, r + 3, '#fff', 1.75); }
        else if (s.a === 'bombe') { M.kappe(V, x, y, r * 2 + 2, r * 2 + 2, { heiss: an ? 1 : 0 }); const f = an ? M.DUNKEL : M.HELL; N.strich(g, f, 2.4, [x - 4.500, y - 5.500], [x + 4.500, y + 3.500]); N.strich(g, f, 2.4, [x + 4.500, y - 5.500], [x - 4.500, y + 3.500]); }
        else if (s.a === 'stern') { M.ring(V, x, y, r - 1.5, 3.5, an ? v : 0, !an); M.kugel(V, x, y, 3.5, { heiss: an ? 1 : 0, hell: !an }); }
        else { M.kugel(V, x, y, r - 1, { heiss: an ? v : 0 }); M.ring(V, x, y, r - 3.5, 2, an ? v : 0); }
      };
      const zeichne = V => {
        const g = V.g, c = V.c, f = CK.flamme(); V.los(); V.welt(); const S = N.sicht(V), wl = Math.max(4, LW / 2 - 337), wr = LW - wl, ly = LH - 20, lb = K.lore;
        F.draw(V, { hinten() { grund('g', '', g => { // Brett mit Seitenwänden
          M.raum(V, g, { warm: .2, kuehl: .35 }); g.fillStyle = M.lauf(g, 0, S.o, 0, S.u, '#29262b', '#1d1b1f', '#121113'); g.fillRect(wl, S.o, wr - wl, S.u - S.o); const v = g.createRadialGradient(LW * .35, S.o + 60, 10, LW * .35, S.o + 60, LH * .9); v.addColorStop(0, 'rgb(150 160 200 / .16)'); v.addColorStop(1, 'rgb(150 160 200 / 0)'); g.fillStyle = v; g.fillRect(wl, S.o, wr - wl, S.u - S.o);
          g.fillStyle = M.lauf(g, wl, 0, wl + 26, 0, 'rgb(0 0 0 / .6)', 'rgb(0 0 0 / 0)'); g.fillRect(wl, S.o, 26, S.u); M.kasten(g, wl - 14, S.o - 10, 15, S.u - S.o + 20, 4, '#5b565e', '#1a181b'); M.kasten(g, wr - 1, S.o - 10, 15, S.u - S.o + 20, 4, '#4a454c', '#121013'); CK.stoff.schein(g, LW / 2, S.u, LW * .5, .3);
        }); }, punkte: steine.filter(s => s.an && !s.weg).map(s => [s.x, s.y, .1 + Math.max(0, s.t) * 1.4, 22]) }); V.welt();
        for (const s of steine) if (!s.weg) M.schatten(V, s.x + 5, s.y + 7, PR * 1.6, PR * 1.5, .75);
        if (z === 'ziel') { const p = []; flug(K.vor - 1, (x, y, i) => p.push([x, y, i])); p.forEach(([x, y, i], k) => { if (i < 0) N.ring(g, x, y, KR + 1, '#fff', 2); else N.kreis(g, x, y, 2.3, `rgb(255 255 255 / ${Math.max(.25, .95 - k * .03).toFixed(2)})`); }); }
        for (const s of steine) if (!s.weg) koerper(g, c, s);
        // Fänger: eine Wanne, die von innen leuchtet
        CK.stoff.schein(g, loreX, ly - 8, lb * .9, .75); g.fillStyle = f[4]; g.fillRect(loreX - lb / 2 + 5, ly - 9, lb - 10, 5); N.vieleck(g, [[loreX - lb / 2 - 5, ly - 13], [loreX - lb / 2 + 5, ly - 13], [loreX - lb / 2 + 9, ly - 5], [loreX + lb / 2 - 9, ly - 5], [loreX + lb / 2 - 5, ly - 13], [loreX + lb / 2 + 5, ly - 13], [loreX + lb / 2 - 4, ly + 13], [loreX - lb / 2 + 4, ly + 13]]); g.fillStyle = M.lauf(g, 0, ly - 13, 0, ly + 13, '#69636b', '#2f2b31', '#131114'); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .3)'; g.lineWidth = 1; g.stroke(); M.wort(V, '+1', loreX, ly + 4, 17, M.HELL);
        for (const b of baelle) { const n = b.spur.length; g.lineCap = 'round'; b.spur.forEach((p, i) => { if (!i) return; const a = b.spur[i - 1]; N.strich(g, hz(klemm(.35 + Math.hypot(p[0] - a[0], p[1] - a[1]) / 14, .35, .9), i / n * .8), KR * 1.5 * i / n, a, p); }); g.lineCap = 'butt'; CK.stoff.schein(g, b.x, b.y, 34, .6); M.kugel(V, b.x, b.y, KR + .5, { hell: true }); }
        // Werfer
        const [mx, my] = muend(), dx = Math.sin(winkel), dy = Math.cos(winkel); g.save(); g.translate(LW / 2, 22); g.rotate(-winkel); M.kasten(g, -12, -4, 24, 42, 5, '#625c64', '#1b191c'); g.fillStyle = M.lauf(g, -12, 0, 12, 0, 'rgb(255 255 255 / .12)', 'rgb(255 255 255 / .05)', 'rgb(0 0 0 / .5)'); g.fillRect(-12, -2, 24, 38); g.fillStyle = z === 'ziel' ? f[4] : f[2]; g.fillRect(-12, 31, 24, 3); g.restore(); M.kugel(V, LW / 2, 16, 19, {}); if (z === 'ziel' && kugeln) { CK.stoff.schein(g, mx, my, 26, .5); M.kugel(V, LW / 2 + dx * 33, 22 + dy * 33, KR + .5, { hell: true }); }
        for (let i = 0; i < kugeln - (z === 'ziel' ? 1 : 0); i++) M.kugel(V, wl + 18 + (i % 6) * 16, 16 + Math.floor(i / 6) * 16, 6, { hell: true });
        const m = mult(); M.wort(V, '×' + m, wr - 16, 25, 42, m > 1 ? CK.heatText(m / 5) : '#a8a1a6', 'right'); if (schuss > 4 && baelle.length) M.wort(V, num(schuss), wr - 16, 58, 26, M.HELL, 'right'); F.texte(V);
      };
      const mass = V => { V.flaeche(245000, .74, 1.62); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)), grund = N.schicht(V); mass(V); loreX = LW / 2; bau();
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
        const { x, y, r, a, n } = d, v = WERT[a]; if (d !== fang) M.schatten(V, x + 4, y + r * .85, r * 1.35, r * .6, .7);
        if (a.startsWith('gold')) M.brocken(V, x, y, r * 1.06, n, v);
        else if (a === 'stein' || a === 'fels') M.brocken(V, x, y, r * 1.03, n, 0);
        else if (a === 'kristall') M.raute(V, x, y, r * 1.45, 1);
        else if (a === 'fossil') { M.ring(V, x, y, r - 4, 7, v); M.kugel(V, x, y, 4, { heiss: 1, schein: 0 }); }
        else if (a === 'sack') { M.kappe(V, x, y, r * 2 + 2, r * 2 + 2, { hell: true }); M.wort(V, '?', x, y - 2, 21, '#1b1a1c'); }
        else if (a === 'fass') { M.kappe(V, x, y, 30, 30); N.strich(g, M.HELL, 3, [x - 7, y - 9], [x + 7, y + 4]); N.strich(g, M.HELL, 3, [x + 7, y - 9], [x - 7, y + 4]); }
        else if (a === 'maulwurf') { const s = d.d; g.globalCompositeOperation = 'lighter'; for (let i = 1; i < 5; i++) N.strich(g, hz(.7 - i * .13, .7), 13 - i * 2.4, [x - s * (12 + i * 9 - 9), y], [x - s * (12 + i * 9), y]); g.globalCompositeOperation = 'source-over'; M.kapsel(V, x, y, 32, 19, v); }
        else if (a === 'lava') { N.vieleck(g, [[x, y - r * 1.1], [x + r * 1.1, y + r * .75], [x + r * .2, y + r * .95]]); g.fillStyle = '#18161a'; g.fill(); N.vieleck(g, [[x, y - r * 1.1], [x + r * .2, y + r * .95], [x - r * 1.1, y + r * .75]]); g.fillStyle = M.lauf(g, x - r, y - r, x, y + r, '#7b757d', '#322e33'); g.fill(); N.vieleck(g, [[x, y - r * 1.1], [x + r * 1.1, y + r * .75], [x + r * .2, y + r * .95], [x - r * 1.1, y + r * .75]]); g.strokeStyle = M.HELL; g.lineJoin = 'round'; g.lineWidth = 2; g.stroke(); g.lineJoin = 'miter'; N.strich(g, M.HELL, 3, [x - 1, y - r * .3], [x - 1, y + r * .25]); N.kreis(g, x - 1, y + r * .55, 2, M.HELL); }
      };
      const zeichne = V => {
        const g = V.g, c = V.c, f = CK.flamme(); V.los(); V.welt(); const S = N.sicht(V), dy = fahrt > 0 ? (fahrt > .5 ? -(1 - fahrt) * 2 : fahrt * 2) * LH : 0, wx = LW / 2, wy = OBEN - 12, [hx, hy] = spitze();
        if (fang) { fang.x = hx + Math.sin(winkel) * (fang.r + 5); fang.y = hy + Math.cos(winkel) * (fang.r + 5); }
        F.draw(V, { hinten() { grund('g', schicht, g => { // Schacht: Gesteinslagen, nach unten wärmer
          M.raum(V, g, { warm: 0 }); const b = S.r - S.l, H = S.u - wy; for (let i = 0; i < 5; i++) { const y = wy + i * H / 5, k = i / 4; const rand = x => y + (i ? Math.sin(x / 37 + i * 2 + schicht) * 5 + Math.sin(x / 13 + i * 5) * 2 : 0); g.beginPath(); g.moveTo(S.l, S.u); for (let x = S.l; x <= S.r + 8; x += 8) g.lineTo(x, rand(x)); g.lineTo(S.r, S.u); g.closePath(); g.fillStyle = M.mix(['#29262b', '#242126', '#1f1d21', '#1a181c', '#161417'][i], f[1], k * .3); g.fill(); g.strokeStyle = 'rgb(255 255 255 / .09)'; g.lineWidth = 1.2; g.beginPath(); for (let x = S.l; x <= S.r + 8; x += 8) g.lineTo(x, rand(x)); g.stroke();
            for (let j = 0; j < 9; j++) { const q = j + i * 17 + schicht * 5, x = S.l + st(q) * b, yy = y + 14 + st(q + 3) * (H / 5 - 24), r = 2 + st(q + 6) * 5; N.vieleck(g, [[x - r, yy], [x - r * .2, yy - r * .8], [x + r, yy - r * .1], [x + r * .3, yy + r * .7]]); g.fillStyle = 'rgb(255 255 255 / .045)'; g.fill(); } }
          CK.stoff.schein(g, wx, S.u + 40, b * .5, .26); const v = g.createRadialGradient(wx, wy, 10, wx, wy, LH); v.addColorStop(0, 'rgb(160 170 210 / .2)'); v.addColorStop(1, 'rgb(160 170 210 / 0)'); g.fillStyle = v; g.fillRect(S.l, wy, b, H);
        }); }, punkte: dy ? [] : dinge.filter(d => WERT[d.a] && d !== fang).map(d => [d.x, d.y + dy, WERT[d.a] ** 2 * .3 * (dy ? .3 : 1), d.r * 1.7]) }); V.welt();
        g.save(); g.beginPath(); g.rect(S.l, wy + 1, S.r - S.l, S.u - wy); g.clip(); g.translate(0, dy); if (dy) g.globalAlpha = Math.max(0, 1 - Math.abs(dy) / LH); for (const d of dinge) if (d !== fang) ding(g, c, d); g.restore();
        if (haken === 'pendel' && z === 'spiel') for (let i = 1; i < 12; i++) { const l = 54 + i * 13; N.kreis(g, wx + Math.sin(winkel) * l, wy + Math.cos(winkel) * l, 2, `rgb(255 255 255 / ${(.7 - i * .05).toFixed(2)})`); }
        // Seil: heiß heißt schnell, schwere Last lässt es kalt
        const tempo = haken === 'raus' ? 1 : haken === 'rein' ? klemm(1 / (fang ? ART[fang.a].g : 1), .12, 1) : 0; N.strich(g, '#09080a', 5, [wx, wy], [hx, hy]); N.strich(g, tempo > .3 ? hz(.45 + tempo * .4) : '#8d868e', 2.6, [wx, wy], [hx, hy]);
        // Schiene und Winde
        M.kasten(g, S.l - 4, wy - 20, S.r - S.l + 8, 10, 2, '#4a454c', '#151316'); M.schatten(V, wx, wy + 6, 44, 14, .8); M.kasten(g, wx - 34, wy - 31, 68, 30, 7, '#5b555d', '#1b191c'); M.kugel(V, wx, wy - 15, 9, { heiss: tempo * .9 });
        if (fang) ding(g, c, fang);
        const o = fang ? klemm(fang.r / 13, .75, 1.9) : haken === 'pendel' ? .85 : 1.3; g.save(); g.translate(hx, hy); g.rotate(-winkel); for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 8; i++) { const q = i / 8; p.push([s * o * Math.sin(q * 2.5) * 15, -2 + q * 25 * Math.max(1, o * .85)]); } M.rohr(g, 4.5, ...p); } M.kasten(g, -10, -11, 20, 13, 5, '#6d676f', '#1f1c20'); g.fillStyle = heiss > 0 ? '#59545b' : f[4]; g.fillRect(-6, -1, 12, 2.5); g.restore();
        if (wurf) { M.kugel(V, wurf.x, wurf.y, 6, { heiss: 1 }); }
        M.wort(V, T(`SCHICHT ${schicht}`, `LAYER ${schicht}`), S.l + 14, S.o + 20, 28, M.HELL, 'left');
        const q = klemm(1 - (quote - punkte) / Math.max(1, quote - start), 0, 1), bw = Math.min(170, LW * .32), bx = S.r - bw - 14, by = S.o + 14; M.rr(g, bx, by, bw, 11, 5.5); g.fillStyle = '#080708'; g.fill(); g.strokeStyle = 'rgb(255 255 255 / .22)'; g.lineWidth = 1; g.stroke(); if (q > .03) { CK.stoff.schein(g, bx + bw * q, by + 5, 30, .6); M.rr(g, bx + 1.5, by + 1.5, Math.max(8, (bw - 3) * q), 8, 4); g.fillStyle = M.lauf(g, bx, 0, bx + bw, 0, f[2], f[3], f[4]); g.fill(); } F.texte(V);
      }; let start = 0;
      const mass = V => { V.flaeche(245000, .78, 1.95); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)), grund = N.schicht(V); mass(V); bau();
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
