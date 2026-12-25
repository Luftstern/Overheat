/* Neue Spiele 5: Helfer zum flachen Zeichnen, Aufträge, Aufstieg, Morse, Fallkörper, Greifer. Braucht CK.neu aus neu-1.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm, zw } = N, C = n => CK.farbe(n);
  const frei = N.frei = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  const TAU = Math.PI * 2;

  /* Sichtbarer Ausschnitt in Weltkoordinaten (die Bühne ist fast nie genau so breit wie die Welt). */
  N.sicht = V => ({ l: -V.ox / V.s, r: V.lw + V.ox / V.s, o: -V.oy / V.s, u: V.lh + V.oy / V.s });
  // Neues Bild anfangen: leeren, Weltkoordinaten setzen, Ausschnitt zurückgeben
  N.bild = V => { V.leer(); V.welt(); return N.sicht(V); };
  N.vieleck = (g, pts, f) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); };
  N.kreis = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
  N.ring = (g, x, y, r, f, w = 2) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); };
  N.strich = (g, f, w, ...p) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  N.raute = (g, x, y, r, f, b = .74) => N.vieleck(g, [[x, y - r], [x + r * b, y], [x, y + r], [x - r * b, y]], f);
  N.kasten = (g, x, y, b, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, b, h, Math.max(0, Math.min(r, b / 2, h / 2))); g.fill(); };
  N.rahmen = (g, x, y, b, h, r, f, w = 2) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.roundRect(x, y, b, h, r); g.stroke(); };
  N.kreuz = (g, x, y, r, f, w) => { N.strich(g, f, w, [x - r, y - r], [x + r, y + r]); N.strich(g, f, w, [x + r, y - r], [x - r, y + r]); };
  // Ruhige Körper: k = 0 eben sichtbar bis 1 leise Schrift
  N.grau = (k = .3) => CK.mix(C('line'), C('mute'), k);
  N.gr = (V, n) => Math.max(n, 13 / V.s); // Schrift nie unter 13 px
  /* Kurze Meldungen wie „+20“ in Weltkoordinaten, immer ganz im Bild. */
  N.rufe = ctx => {
    let l = [];
    return {
      text(x, y, t, gr = 18) { l.push({ x, y, t, gr, l: 1 }); if (l.length > 4) l.shift(); },
      schieb(dx, dy) { for (const p of l) { p.x += dx; p.y += dy; } },
      step(t) { for (const p of l) { if (!ctx.reduced) p.y -= 16 * t; p.l -= t * 1.35; } l = l.filter(p => p.l > 0); },
      draw(V) {
        const S = N.sicht(V), g = V.g, da = [];
        for (const p of l) {
          const gr = N.gr(V, p.gr); g.font = `500 ${gr}px ${V.c.schrift('--ui')}`; const b = g.measureText(p.t).width / 2 + 8, x = klemm(p.x, S.l + b, Math.max(S.l + b, S.r - b)); let y = Math.max(S.o + gr, p.y);
          // Neue Meldungen weichen älteren aus: nach oben, am oberen Rand nach unten
          const trifft = y => da.find(q => Math.abs(q.x - x) < q.b + b && Math.abs(q.y - y) < (q.gr + gr) * .65); let q, d = -1;
          for (let i = 0; i < 8 && (q = trifft(y)); i++) { let n = q.y + d * (q.gr + gr) * .66; if (n < S.o + gr) { d = 1; n = q.y + (q.gr + gr) * .66; } y = n; }
          p.y = y; da.push({ x, y, b, gr }); g.globalAlpha = Math.min(1, p.l * 3); V.text(p.t, x, y, gr, C('ink'), { rand: C('feld') });
        }
        g.globalAlpha = 1;
      }
    };
  };
  // Startbild in Bewegung: fn(Sekunden) malt, solange die Startabdeckung liegt. Was fn verstellt, setzt der Start wieder zurück.
  const wach = (ctx, feld, fn) => { if (ctx.reduced) return; let s = 0; ctx.frame(dt => { if (!$('.nx-los', feld)) return false; fn(s += dt / 1000); }); };
  const hupf = (ctx, k) => CK.fx.pop($(`[data-${k}]`, ctx.el), 2);
  // Schluss im Feld: warum es vorbei ist, darunter was gefehlt hat
  const schluss = (V, x, y, a, b) => { const g = V.g, w = Math.max(...[[500, 26, a], [400, 17, b]].map(([d, gr, t]) => { g.font = `${d} ${gr}px ${V.c.schrift('--ui')}`; return g.measureText(t).width; })) + 36; N.kasten(g, x - w / 2, y - 26, w, b ? 78 : 52, 8, C('feld')); V.text(a, x, y, 26, C('ink')); if (b) V.text(b, x, y + 32, 17, C('ink'), { w: 400 }); };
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
  .nx-los .nx-auf{font-size:15px;color:var(--mute)}.nx-los .nx-auf b{font-weight:500;color:var(--ink);margin-right:.35em}
  .nx-auftr h3{margin-bottom:6px}.nx-auftr h3 small{font-weight:500;color:var(--mute);margin-left:.4em}
  .nx-auftr ul{list-style:none;margin:0;padding:0}
  .nx-auftr li{display:flex;align-items:baseline;gap:11px;padding:9px 0;border-top:1px solid var(--line);font-size:15px;color:var(--mute)}
  .nx-auftr li span{flex:1}.nx-auftr li b{font-size:14px;font-weight:500}
  .nx-auftr li i{flex:none;width:9px;height:9px;border:1px solid var(--mute)}
  .nx-auftr li.ja{color:var(--ink)}.nx-auftr li.ja b{color:var(--acc)}.nx-auftr li.ja i{border-color:var(--acc);background:var(--acc)}
  .nx-hud b.knapp{color:var(--acc)}
  :is(.g-kletterwand,.g-leuchtturm,.g-kristallfall,.g-haken) .nx-los{background:color-mix(in srgb,var(--feld),transparent 28%)}
  :is(.g-kletterwand,.g-leuchtturm,.g-kristallfall,.g-haken) .nx-los>div{padding:14px 18px;border-radius:var(--r3);background:color-mix(in srgb,var(--feld),transparent 15%)}
  .nx-mo{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;margin:0 12px 0 6px}.nx-mo b{width:7px;height:7px;border-radius:4px;background:currentColor}.nx-mo b.l{width:20px}
  .nx-auftr h3+ul+h3,.nx-auftr p+h3{margin-top:24px}`);

  /* ================= Aufstieg: die Fläche steigt von unten nach ================= */
  const I_KLETTER = '<circle cx="14" cy="10" r="5"/><circle cx="34" cy="10" r="5"/><circle cx="24" cy="25" r="5"/><path d="M26.500 20.500l5-6M4 39h40M10 44h28"/>';
  CK.game({
    id: 'kletterwand', key: '', name: T('Aufstieg', 'Ascent'), group: 'type', desc: T('Buchstabe für Buchstabe nach oben', 'Letter by letter to the top'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tipp einen Buchstaben der nächsten Reihe, um aufzusteigen, bevor dich die Kante von unten einholt. Griffe mit zwei Buchstaben geben mehr Punkte, durchgestrichene kosten Zeit. Am Handy tippst du die Griffe an.', 'Type a letter from the next row to climb before the edge from below catches you. Holds with two letters score more, crossed-out ones cost time. On a phone you tap the holds.'),
    icon: I_KLETTER, isNew: true, tags: ['buchstaben', 'tempo', 'arcade', 'letters'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 700), unit: T('Punkte', 'points'), limit: [0, 40000],
    mount(ctx) {
      const K = { leicht: { v: .5, k: .016, max: 2, igel: 0, abc: 'asdfjklewionrt', kombi: .3 }, mittel: { v: .65, k: .022, max: 2, igel: .22, abc: 'abcdefghijklmnoprstuvwz', kombi: .42 }, schwer: { v: 1, k: .034, max: 3, igel: .4, abc: 'abcdefghijklmnopqrstuvwxyz', kombi: .55 } }[ctx.opts.stufe], RH = 62;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Höhe', 'Height')], ['x', '×1', T('Serie', 'Streak')]], T('Tippe die Buchstaben der nächsten Reihe', 'Type the letters of the next row'));
      const set = N.setzer(ctx), F = N.rufe(ctx), auf = N.auftrag(ctx, [
        ['h40', T('Klettere 40 m hoch', 'Climb 40 m'), w => w.m >= 40], ['p5', T('Nimm 5 Doppelgriffe in einer Runde', 'Take 5 double holds in one round'), w => w.perlen >= 5], ['s30', T('30 Griffe ohne Fehler', '30 holds without a mistake'), w => w.serie >= 30],
        ['v1', T('Nimm einen Aufzug', 'Take a lift'), w => w.moewe > 0], ['p20', T('Nimm 20 Doppelgriffe in einer Runde', 'Take 20 double holds in one round'), w => w.perlen >= 20], ['h120', T('Klettere 120 m hoch', 'Climb 120 m'), w => w.m >= 120]]);
      let z = 'start', zeit = 0, reihe = 0, flut = -2.6, schub = 0, naechsteWelle = 17, warnung = 0, punkte = 0, serie = 0, maxS = 0, perlen = 0, moewe = 0, fehler = 0, griffe = 0, sperre = 0, cam = -.7, buf = '', ziel = null, flug = 0, von = [0, 0], ort = [0, 0], sprung = 1, hub = 1, ruck = 0, LW, LH, B;
      const f0 = ctx.data.hoch, hoch = ctx.data.hoch = f0 && typeof f0 === 'object' && !Array.isArray(f0) ? f0 : {}, rek = hoch[ctx.opts.stufe] > 0 ? Math.round(+hoch[ctx.opts.stufe]) : 0, weg = [];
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
      const breit = q => q.t.length > 2 ? 86 : q.t.length > 1 ? 70 : 54;
      // ort: wo die Kugel gerade zu sehen ist (x, Reihe). Ein neuer Griff startet von dort, auch mitten im Sprung.
      const sitz = () => { const e = 1 - (1 - hub) ** 3, r = reihe + (jetzt.y || 0); ort = [von[0] + (px(jetzt) - von[0]) * e, von[1] + (r - von[1]) * e + (ctx.reduced ? 0 : Math.sin(Math.PI * hub) * .3)]; };
      const zeichne = V => {
        const g = V.g, ink = C('ink'), S = N.bild(V), b = S.r - S.l, wy = py(flut) + 6, e = ctx.reduced ? 1 : 1 - (1 - hub) ** 3, kx = ort[0], ky = py(ort[1]), knapp = z === 'spiel' && reihe - flut < 1.1, schild = [], i1 = Math.ceil(cam + LH / RH + 1);
        // Höhenlinie alle 10 m
        for (let i = Math.max(0, Math.floor((cam - 2) / 10) * 10); i <= i1; i += 10) if (i) { const y = py(i) + RH / 2; g.fillStyle = N.grau(.35); g.fillRect(S.l, y, b, 1); schild.push([num(i) + ' m', S.l + 12, y, 'mute', 'left']); }
        if (rek) { const y = py(rek + 1) + RH / 2; g.fillStyle = C(reihe > rek ? 'mute' : 'acc'); g.fillRect(S.l, y - 1, b, 2); schild.push([T(`Rekord ${num(rek)} m`, `Record ${num(rek)} m`), S.r - 12, y, reihe > rek ? 'mute' : 'ink', 'right']); }
        for (let i = Math.min(reihen.length - 1, i1); i >= Math.max(0, reihe - 3); i--) for (const q of reihen[i]) {
          const dran = i === reihe + 1, x = px(q) + (dran && ruck > 0 && !ctx.reduced ? Math.sin(ruck * 42) * 5 : 0), y = py(i, q), gross = .86 + .14 * e, an = q === ziel; if (y < S.o - 40 || y > S.u + 40) continue; const w = i ? breit(q) * (dran ? gross : .86) : 104, h = dran ? 48 * gross : 40, L = x - w / 2, O = y - h / 2;
          if (i <= reihe) { N.kasten(g, L, O, w, h, 6, weg[i] === q ? CK.mix(C('line'), C('acc'), .3) : C('line')); if (q === jetzt && hub < 1 && !ctx.reduced) { g.globalAlpha = 1 - hub; N.rahmen(g, L - 10 * e, O - 10 * e, w + 20 * e, h + 20 * e, 6 + 8 * e, C('acc')); g.globalAlpha = 1; } continue; }
          // Akzent: Doppelgriff. Hell: Aufzug. Gestrichelt und durchgestrichen: gesperrt. Die Reihe, die dran ist, hat einen hellen Rand.
          const perle = q.art === 'perle', lift = q.art === 'moewe', igel = q.art === 'igel', F1 = igel ? C('mute') : lift ? C('case') : perle && dran ? C('acci') : ink;
          if (igel) { g.setLineDash([5, 4]); N.rahmen(g, L + 1, O + 1, w - 2, h - 2, 6, C('mute'), 1.5); g.setLineDash([]); N.strich(g, C('mute'), 2, [L + 5, O + h - 5], [L + w - 5, O + 5]); } else { N.kasten(g, L, O, w, h, 6, lift ? ink : perle ? CK.mix(C('feld'), C('acc'), dran ? 1 : .45) : N.grau(dran ? .4 : .12)); if (dran) N.rahmen(g, L - 3, O - 3, w + 6, h + 6, 8, ink, 2); }
          if (z === 'start') continue; // Buchstaben erst nach dem Start, sonst ließe sich vorab lesen
          const n = q.t.length, gr = dran ? 27 - (n - 1) * 2 : 20, bw = gr * .72; [...q.t.toUpperCase()].forEach((z, k) => { g.globalAlpha = an && k < buf.length ? .4 : dran ? 1 : .8; V.text(z, x + (k - (n - 1) / 2) * bw, y + 1, gr, F1, igel ? { rand: C('feld') } : {}); }); g.globalAlpha = 1;
          if (lift) N.strich(g, ink, 3, [x - 8, O - 9], [x, O - 16], [x + 8, O - 9]);
        }
        for (const [t, x, y, f, al] of schild) V.text(t, x, y, N.gr(V, 14), C(f), { al, w: 400, rand: C('feld') });
        // Der gekletterte Weg
        { const p = []; for (let i = Math.max(0, reihe - 4); i < reihe; i++) { const q = i ? weg[i] : reihen[0][0]; p.push([px(q), py(i, q)]); } if (p.length) { g.lineJoin = 'round'; N.strich(g, CK.mix(C('feld'), C('acc'), .6), 3, ...p, [kx, ky]); g.lineJoin = 'miter'; } }
        if (z !== 'ende' || flut < reihe + .6) { N.kreis(g, kx, ky, 12, sperre > 0 ? C('err') : C('acc')); N.ring(g, kx, ky, 12, C('feld'), 2); }
        g.fillStyle = C('case'); g.fillRect(S.l, wy, b, Math.max(0, S.u - wy)); g.fillStyle = knapp ? C('err') : ink; g.fillRect(S.l, wy - 2, b, warnung > 0 || knapp ? 8 : 4);
        F.draw(V); if (z === 'ende') return schluss(V, LW / 2, S.o + LH * .2, T(`Eingeholt bei ${num(reihe)} m`, `Caught at ${num(reihe)} m`), rek && reihe > rek ? T(`Neue Rekordhöhe, vorher ${num(rek)} m`, `New record height, was ${num(rek)} m`) : ''); if (warnung > 0) V.text(T('Schub von unten', 'Surge from below'), LW / 2, S.o + 24, N.gr(V, 18), ink, { rand: C('feld') });
      };
      const mass = V => { V.flaeche(250000, .66, 1.95); LW = V.lw; LH = V.lh; B = Math.min(LW - 24, 430); }, V = N.canvas(ctx, feld, V => { mass(V); if (hub >= 1) sitz(); zeichne(V); }); mass(V); von = [px(jetzt), 0]; sitz();
      const ueber = () => { if (rek && reihe === rek + 1) { F.text(LW / 2, LH * .36, T('Höher als dein Rekord', 'Higher than your record'), 22); N.ton(N.leiter(12), .3, 'sine', .22, N.leiter(14)); hupf(ctx, 'm'); } };
      const melde = () => { const r = reihen[reihe + 1] || [], q = ziel || r.find(q => q.art === 'perle' || q.art === 'moewe') || r.find(q => q.art === 'norm'), i = r.find(q => q.art === 'igel'); N.daten(feld, { zustand: z, frei: sperre > 0 ? 0 : 1, taste: q ? q.t[ziel ? buf.length : 0] : '', kurz: (r.find(q => q.art === 'norm') || { t: '' }).t, igel: i ? i.t : '', reihe, vorsprung: (reihe - flut).toFixed(1), punkte }); };
      const patzer = (igel, q) => { fehler++; ruck = .15; serie = 0; buf = ''; ziel = null; sperre = igel ? .75 : .28; schub += igel ? .9 : .3; ctx.sound('error'); set('x', '×1'); if (igel) { F.text(px(q), py(reihe + 1, q) - 40, T('Gesperrt', 'Blocked'), 16); } };
      const greif = q => {
        const m0 = mult(), x = px(q), y = py(reihe + 1, q); von = ort; sprung = hub = 0; jetzt = q; weg[++reihe] = q; griffe++; serie++; maxS = Math.max(maxS, serie); buf = ''; ziel = null; let p = 2 * mult();
        if (q.art === 'perle') { perlen++; p = 6 * q.t.length * mult(); F.text(x + 62, y + 4, '+' + p, 18); N.ton(N.leiter(9), .2, 'sine', .25, N.leiter(12)); }
        if (q.art === 'moewe') { moewe++; p = 25 * mult(); flug = 5; F.text(x + 74, y + 4, T('Aufzug', 'Lift'), 18); ctx.sound('win'); }
        punkte += p; ctx.sound('combo', 1 + serie % 15); set('p', num(punkte)); set('m', num(reihe) + ' m'); set('x', '×' + mult()); if (mult() > m0) { F.text(LW / 2, LH * .3, '×' + mult(), 40); hupf(ctx, 'x'); } ueber(); bau();
      };
      const tippe = b => {
        if (z !== 'spiel' || sperre > 0 || flug > 0) return; const r = reihen[reihe + 1];
        if (!ziel) { const q = r.find(q => q.t[0] === b); if (!q) return patzer(false); if (q.art === 'igel') return patzer(true, q); ziel = q; buf = b; } else if (ziel.t[buf.length] === b) buf += b; else return patzer(false);
        if (buf === ziel.t) greif(ziel); else CK.sound('key');
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; sperre -= t; sprung = Math.min(1, sprung + t * 8); hub = Math.min(1, hub + t * 6); ruck -= t; F.step(t); warnung -= t;
        if (z === 'spiel') {
          if (flug > 0 && sprung >= 1) { flug--; const r = reihen[reihe + 1], q = r.find(q => q.art !== 'igel'); von = ort; sprung = hub = 0; jetzt = q; weg[++reihe] = q; ueber(); punkte += 2 * mult(); set('p', num(punkte)); set('m', num(reihe) + ' m'); bau(); }
          const v = K.v + K.k * zeit, s = Math.min(schub, t * 2.2); schub -= s; flut += v * t + s; if (reihe - flut > 3.6) flut += (reihe - 3.6 - flut) * Math.min(1, t * 1.6);
          if (zeit > naechsteWelle) { naechsteWelle = zeit + 18; warnung = 1.5; N.puff(1.4, .3, 500); ctx.after(() => { schub += 1.3; }, 1500); }
          if (flut > reihe + .15) { z = 'ende'; ctx.sound('error'); N.puff(.8, .4, 900); if (reihe > rek && !CK.cur.play?.frei) { hoch[ctx.opts.stufe] = reihe; ctx.save(); } ctx.after(() => ctx.finish({ score: punkte, note: rek && reihe > rek ? T(`Neue Rekordhöhe, vorher ${num(rek)} m.`, `New record height, was ${num(rek)} m.`) : '', extra: auf.nach({ m: reihe, perlen, serie: maxS, moewe }), facts: [[T('Höhe', 'Height'), num(reihe) + ' m'], [T('Doppelgriffe', 'Double holds'), num(perlen)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Griffe pro Minute', 'Holds per minute'), num(griffe / Math.max(1, zeit) * 60)], [T('Fehler', 'Mistakes'), num(fehler)], ...(rek ? [[T('Rekordhöhe', 'Record height'), num(Math.max(rek, reihe)) + ' m']] : [])] }), 1100); }
        }
        else flut = Math.min(reihe + .9, flut + t * 1.4);
        sitz(); { const alt = cam; cam += (Math.max(reihe - .7, -.7) - cam) * (1 - Math.exp(-7 * t)); F.schieb(0, (cam - alt) * RH); } melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_KLETTER, text: N.isTouch() ? T('Tippe die Griffe der nächsten Reihe an. Zwei Buchstaben heißt zweimal tippen.', 'Tap the holds in the next row. Two letters means two taps.') : T('Tippe die Buchstaben der nächsten Reihe, bevor dich die Kante einholt.', 'Type the letters of the next row before the edge catches you.'), fn() {
        z = 'spiel'; flut = -2.6; sitz(); ctx.frame(schritt);
        ctx.on(document, 'keydown', e => { if (!frei(e) || e.repeat) return; if (e.key === 'Backspace') { buf = ''; ziel = null; return; } if (e.key === ' ') return e.preventDefault(); const b = e.key.toLowerCase(); if (/^[a-z]$/.test(b)) { e.preventDefault(); tippe(b); } });
        ctx.on(feld, 'pointerdown', e => {
          if (e.pointerType === 'mouse') { if (performance.now() - (feld._hin || 0) < 1500) return; feld._hin = performance.now(); F.text(LW / 2, N.sicht(V).u - 18, T('Mit der Tastatur tippen', 'Use the keyboard'), 18); return; } const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s, y = (e.clientY - r.top - V.oy) / V.s; let best = null, d0 = 62;
          for (const q of reihen[reihe + 1]) { const d = Math.hypot(px(q) - x, py(reihe + 1, q) - y); if (d < d0) { d0 = d; best = q; } } if (!best) return; if (ziel && best !== ziel) { ziel = null; buf = ''; } tippe(best.t[ziel ? buf.length : 0]);
        });
      } }); auf.vor(feld);
      // Startbild: die Kugel probiert die Griffe der ersten Reihe, die Kante atmet
      wach(ctx, feld, s => { const r = reihen[1], q = r[Math.floor(s / 2) % r.length], k = s % 2, e = k < 1.2 ? klemm(k * 4, 0, 1) : klemm(1 - (k - 1.2) * 4, 0, 1), w = e * e * (3 - 2 * e); ort = [LW / 2 + (px(q) - LW / 2) * w, (1 + q.y) * w + Math.sin(Math.PI * e) * .2]; flut = -.35 - Math.cos(s * 1.3) * .12; cam = 1.1; zeichne(V); });
    }
  });

  /* ================= Morse ================= */
  const I_LEUCHT = '<path d="M6 8v32"/><path d="M14 16h4M24 16h12M14 32h12M32 32h4"/><path d="M14 24h28" stroke-dasharray="1 5"/>';
  const mo = c => `<span class="nx-mo" role="img" aria-label="${[...c].map(q => q === '.' ? T('kurz', 'short') : T('lang', 'long')).join(' ')}">${[...c].map(q => q === '.' ? '<b></b>' : '<b class="l"></b>').join('')}</span>`;
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
  CK.game({
    id: 'leuchtturm', key: '', name: T('Morse', 'Morse'), group: 'type', desc: T('Signale mit einer Taste beantworten', 'Answer signals with one key'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jedes Signal trägt einen Buchstaben. Morse ihn mit einer Taste, bevor er links ankommt: kurz drücken ist ein Punkt, halten ein Strich. Nach 75 Sekunden ist es geschafft.', 'Every signal carries a letter. Send it in Morse with one key before it arrives on the left: a short press is a dot, holding is a dash. Last 75 seconds.'),
    icon: I_LEUCHT, isNew: true, tags: ['morsen', 'buchstaben', 'rhythmus', 'morse'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1000, 1200, 1200), unit: T('Punkte', 'points'), limit: [0, 12000],
    mount(ctx) {
      const K = { leicht: { t0: 15, t1: 10, i0: 4.2, i1: 2.3, abc: 'etaimnosurdkgw', h: 4, zeig: 9 }, mittel: { t0: 13, t1: 8, i0: 3.4, i1: 1.75, abc: 'etaimnosurdkgwhlfbvc', h: 3, zeig: 9 }, schwer: { t0: 12, t1: 7, i0: 3, i1: 1.5, abc: 'aimnosurdkgwhlfbvcpxqyjz', h: 3, zeig: 2 } }[ctx.opts.stufe], NACHT = 75, STRICH = .19;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Leben', 'Lives')], ['x', '×1', T('Serie', 'Streak')], ['z', '', T('noch', 'left')]], T('Morse: Leertaste kurz für Punkt, halten für Strich', 'Morse: tap space for a dot, hold for a dash'));
      const set = N.setzer(ctx), F = N.rufe(ctx), auf = N.auftrag(ctx, [
        ['g10', T('Beantworte 10 Signale', 'Answer 10 signals'), w => w.gut >= 10], ['s8', T('8 Signale in Folge ohne Fehler', '8 signals in a row without a mistake'), w => w.serie >= 8], ['fr', T('Beantworte ein Dreiersignal', 'Answer a triple signal'), w => w.fracht > 0],
        ['mo', T('Halte bis zum Ende durch', 'Last until the end'), w => w.morgen], ['vl', T('Erreiche das Ende mit allen Leben', 'Reach the end with every life left'), w => w.voll], ['g35', T('Beantworte 35 Signale', 'Answer 35 signals'), w => w.gut >= 35]]);
      let z = 'start', zeit = 0, schiffe = [], leben = K.h, punkte = 0, serie = 0, maxS = 0, gut = 0, fracht = 0, fehler = 0, buf = '', druck = 0, druckAb = 0, lang = false, runter = false, ruhe = 0, naechst = .4, nr = 0, rot = 0, wetter = 11, kennt = {}, tipp = '', LW, LH;
      // Je Buchstabe: n richtig, f falsch, w verpasst. Die schwierigen merkt sich ctx.data.ueb bis sie einmal fehlerfrei klappen.
      const fx = CK.fx.leinwand(), stat = {}, merk = (b, k) => { (stat[b] = stat[b] || { n: 0, f: 0, w: 0 })[k]++; }, u0 = ctx.data.ueb, ueb = ctx.data.ueb = u0 && typeof u0 === 'object' && !Array.isArray(u0) ? u0 : {}, schwer = Object.keys(ueb).filter(b => MORSE[b]).sort((a, b) => ueb[b] - ueb[a]).slice(0, 4);
      const mult = () => Math.min(4, 1 + Math.floor(serie / 6)), code = s => MORSE[s.wort[s.i]];
      let RA = 0, LI = 0; const EX = () => LI + (LW < 480 ? 40 : 84), bahnY = b => LH * (.2 + b * .235), bahnS = () => LW < 480 ? .86 : 1;
      const sx = s => { const a = EX() + 22 * bahnS(), b = RA + 70; return b + (a - b) * s.t; };
      const neu = () => {
        const freiB = CK.shuffle([0, 1, 2].filter(b => !schiffe.some(s => s.b === b && s.t < .34 && !s.weg))); if (!freiB.length || schiffe.filter(s => !s.weg).length > 4) return false; nr++;
        const da = schiffe.filter(s => !s.weg).map(s => s.wort[s.i]), voll = klemm(5 + zeit * .4, 5, 99), abc = [...K.abc].slice(0, voll), w = l => { let r = ''; for (let i = 0; i < l; i++) { let b, m = 0; do b = CK.pick(abc); while ((da.includes(b) || r.includes(b)) && ++m < 40); r += b; } return r; }, gross = nr % 9 === 0;
        const f = klemm(zeit / NACHT, 0, 1), T0 = K.t0 + (K.t1 - K.t0) * f; schiffe.push({ b: freiB[0], t: 0, v: 1 / (gross ? T0 * 1.5 : T0), wort: w(gross ? 3 : 1), i: 0, gross, nr, weg: 0 }); CK.rand(); /* ein Wurf zu viel, damit gleiche Startzahlen gleiche Runden geben */ if (gross) { N.ton(98, .9, 'sawtooth', .12, 92); }
        return true;
      };
      const zeigt = s => { const b = s.wort[s.i]; return (kennt[b] || 0) < K.zeig || s.t > .5; };
      const breite = (cd, gr) => [...cd].reduce((s, q) => s + (q === '.' ? gr : gr * 3) + gr * .7, -gr * .7);
      // Punkte und Striche ab x nach rechts, die ersten bis Zeichen im Akzent
      const zeichen = (g, x, y, cd, gr, bis, f = C('ink')) => [...cd].forEach((q, i) => { const b = q === '.' ? gr : gr * 3; N.kasten(g, x, y - gr / 2, b, gr, gr / 2, i < bis ? C('acc') : f); x += b + gr * .7; });
      const signal = (V, s) => {
        const g = V.g, x = sx(s), y = bahnY(s.b), k = bahnS(), an = s === ziel(), q = 23 * k, n = s.wort.length, mx = i => x + (i - (n - 1) / 2) * (q * 2 + 4); if (s.weg) g.globalAlpha = Math.max(0, 1 - s.weg * 3);
        [...s.wort].forEach((b, i) => { const dran = i === s.i, hell = s.weg ? s.gut : an && dran; N.kasten(g, mx(i) - q, y - q, q * 2, q * 2, 6, hell ? C('acc') : i < s.i ? C('line') : N.grau(.4)); V.text(b.toUpperCase(), mx(i), y + 1, 26 * k, hell ? C('acci') : i < s.i ? C('mute') : C('ink')); });
        g.globalAlpha = 1; if (s.weg) return; if (s.t > .8) N.rahmen(g, mx(0) - q - 6, y - q - 6, (mx(n - 1) - mx(0)) + q * 2 + 12, q * 2 + 12, 10, C('err'), 2); const cx = mx(s.i), cy = y + q + 13; if (n > 1) N.rahmen(g, cx - q - 3, y - q - 3, q * 2 + 6, q * 2 + 6, 8, C('ink'), 2);
        if (zeigt(s)) { const cd = code(s); zeichen(g, cx - breite(cd, 8) / 2, cy, cd, 8, an ? buf.length : 0); } else V.text('?', cx, cy, N.gr(V, 17), C('mute'));
      };
      const passt = b => schiffe.filter(s => !s.weg && code(s).startsWith(b)).sort((a, b) => b.t - a.t), ziel = () => buf ? passt(buf)[0] : null;
      const zeichne = (V, dt = 0) => {
        const g = V.g, S = N.bild(V), ink = C('ink'), zi = ziel(), ex = EX(), y0 = bahnY(0) - 36, y1 = bahnY(2) + 46;
        g.fillStyle = N.grau(.35); for (const b of [0, 1, 2]) g.fillRect(ex, bahnY(b) - .5, S.r - ex, 1);
        if (zi) { g.fillStyle = C('acc'); g.fillRect(ex, bahnY(zi.b) - (runter ? 1.5 : .5), sx(zi) - ex, runter ? 3 : 1); }
        // Grenze links: ein Stück je Leben
        const l = (y1 - y0) / K.h; for (let i = 0; i < K.h; i++) N.kasten(g, ex - 10, y1 - (i + 1) * l + 2, 8, l - 4, 3, i < leben ? ink : C('line'));
        for (const s of schiffe) signal(V, s);
        // Taste: füllt sich beim Halten, der Strich in der Mitte ist die Grenze zwischen Punkt und Strich
        const b = Math.min(200, LW * .36), kh = 34, kx = LW / 2 - b - 10, ky = Math.min(LH - kh - 14, (y1 + LH) / 2 - kh / 2 + 4), q = klemm(druck / STRICH / 2, 0, 1), tx = LW / 2 + 14, gr = N.gr(V, 14), cd = buf + (runter && !lang ? '.' : '');
        N.kasten(g, kx, ky, b, kh, 6, N.grau(runter ? .35 : .12)); if (runter) { g.save(); g.beginPath(); g.roundRect(kx, ky, b, kh, 6); g.clip(); g.fillStyle = C('acc'); g.fillRect(kx, ky, Math.max(b * q, 10), kh); g.restore(); } g.fillStyle = ink; g.fillRect(kx + b / 2 - 1, ky, 2, kh);
        N.kasten(g, kx + b * .25 - 5, ky + kh / 2 - 5, 10, 10, 5, ink); N.kasten(g, kx + b * .75 - 15, ky + kh / 2 - 5, 30, 10, 5, ink);
        if (cd) {
          const vor = z === 'start' ? 28 : 0; if (vor) V.text(schiffe[0].wort.toUpperCase(), tx, ky + kh / 2 + 1, 22, ink, { al: 'left' }); zeichen(g, tx + vor, ky + kh / 2, cd, 13, buf.length, ink);
          // Pause läuft: im Akzent zählt der Buchstabe gleich, leise wird die Eingabe gleich verworfen
          if (!runter && buf && z === 'spiel') { const ganz = passt(buf).some(s => code(s) === buf), k = klemm(1 - ruhe / (ganz ? .55 : 1.8), 0, 1); g.fillStyle = C(ganz ? 'acc' : 'mute'); g.fillRect(tx, ky + kh - 3, 90 * k, 3); }
        } else if (rot > 0 && tipp) { V.text(tipp.toUpperCase(), tx, ky + kh / 2 + 1, 22, ink, { al: 'left' }); zeichen(g, tx + 28, ky + kh / 2, MORSE[tipp], 11, 0, ink); } else { V.text(rot > 0 ? T('Passt zu keinem Signal', 'Matches no signal') : T('kurz: Punkt', 'short: dot'), tx, ky + kh / 2 - (rot > 0 ? 0 : gr * .7), gr, rot > 0 ? ink : C('mute'), { al: 'left', w: 400 }); if (rot <= 0) V.text(T('halten: Strich', 'hold: dash'), tx, ky + kh / 2 + gr * .7, gr, C('mute'), { al: 'left', w: 400 }); }
        fx.male(g, dt); F.draw(V); if (z === 'ende') leben ? schluss(V, LW / 2, LH * .4, T('Durchgehalten', 'You made it'), T(`${leben} Leben geben ${num(leben * 50)} Punkte`, `${num(leben * 50)} points for lives left: ${leben}`)) : schluss(V, LW / 2, LH * .4, T('Keine Leben mehr', 'No lives left'), T(`Noch ${num(Math.ceil(NACHT - zeit))} Sekunden bis zum Ende`, `${num(Math.ceil(NACHT - zeit))} seconds short of the end`));
      };
      const mass = V => { V.flaeche(215000, .74, 2.6); LW = V.lw; LH = V.lh; V.welt(); const S = N.sicht(V); RA = S.r; LI = S.l; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const melde = () => { const s = ziel() || schiffe.filter(s => !s.weg).sort((a, b) => b.t - a.t)[0]; N.daten(feld, { zustand: z, code: s ? code(s) : '', getippt: buf, schiff: s ? s.nr + '.' + s.i : '', schiffe: schiffe.filter(s => !s.weg).length, leben, punkte }); };
      const fertig = s => {
        const b = s.wort[s.i], m0 = mult(); kennt[b] = (kennt[b] || 0) + 1; merk(b, 'n'); fx.ring(sx(s) + (s.i - (s.wort.length - 1) / 2) * (46 * bahnS() + 4), bahnY(s.b), 26 * bahnS()); const x = sx(s), y = bahnY(s.b) - 40, l = code(s).length; let p = (6 + 3 * l + Math.round(8 * (1 - s.t))) * mult(); buf = ''; s.i++; ctx.sound('combo', 1 + serie % 15);
        if (s.i >= s.wort.length) { s.i = s.wort.length - 1; s.weg = .001; s.gut = true; gut++; serie++; maxS = Math.max(maxS, serie); if (s.gross) { fracht++; p += 40 * mult(); ctx.sound('win'); } N.ton(s.gross ? 131 : 196, .45, 'sawtooth', .1, s.gross ? 131 : 196, .08); }
        punkte += p; set('p', num(punkte)); set('x', '×' + mult()); F.text(x, y, '+' + p, 22); if (mult() > m0) { F.text(LW / 2, LH * .3, '×' + mult(), 38); hupf(ctx, 'x'); }
      };
      // Gemeint war das Signal, zu dem es bis eben noch passte. Sein Zeichen steht nur da, wenn das Feld es auch zeigt.
      const falsch = () => { const s = passt(buf.slice(0, -1))[0]; if (s) merk(s.wort[s.i], 'f'); tipp = s && zeigt(s) ? s.wort[s.i] : ''; fehler++; serie = 0; buf = ''; rot = tipp ? 1.6 : .9; ctx.sound('error'); set('x', '×1'); };
      const pruefe = (fest = false) => { const p = passt(buf); if (!p.length) return falsch(); const e = p.find(s => code(s) === buf); if (e && (fest || p.every(s => code(s) === buf))) fertig(e); };
      const symbol = s => { buf += s; ruhe = 0; pruefe(); };
      // Der Ton klingt so lange, wie die Taste unten ist, höchstens .45 s
      const summ = () => {
        const a = N.laut() && N.audio() && CK.audio(); if (!a) return () => { }; const o = a.ac.createOscillator(), v = a.ac.createGain(), n = a.ac.currentTime;
        o.frequency.value = 620; v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(.15, n + .008); v.gain.setValueAtTime(.15, n + .42); v.gain.linearRampToValueAtTime(0, n + .45); o.connect(v).connect(a.out); o.start(n); o.stop(n + .46);
        return () => { const m = a.ac.currentTime; if (m < n + .42) { v.gain.cancelScheduledValues(m); v.gain.setTargetAtTime(0, m, .008); } };
      }; let ton = () => { };
      const ab = () => { if (z !== 'spiel' || runter) return; runter = true; lang = false; druck = 0; druckAb = performance.now(); ton = summ(); }, los = () => { if (!runter) return; runter = false; ton(); if (!lang && z === 'spiel') symbol(performance.now() - druckAb >= STRICH * 1000 ? '-' : '.'); }; // die echte Zeit zählt, auch wenn Bilder fehlen
      const uebung = e => {
        for (const b in stat) { const q = stat[b]; if (q.f + q.w) ueb[b] = q.f + q.w; else if (q.n) delete ueb[b]; }
        const l = Object.entries(stat).filter(([, q]) => q.f + q.w).sort((a, b) => b[1].f + b[1].w - a[1].f - a[1].w).slice(0, 5); if (!l.length) return e;
        e.append(h(`<h3>${T('Schwierige Buchstaben', 'Tricky letters')}</h3>`), h(`<ul>${l.map(([b, q]) => `<li><span>${b.toUpperCase()}${mo(MORSE[b])}</span><b>${[q.f && T(`${q.f} falsch`, `${q.f} wrong`), q.w && T(`${q.w} verpasst`, `${q.w} missed`)].filter(Boolean).join(', ')}</b></li>`).join('')}</ul>`)); return e;
      };
      const ende = morgen => { z = 'ende'; runter = false; ton(); melde(); if (morgen) { const p = leben * 50; punkte += p; set('p', num(punkte)); ctx.sound('win'); } ctx.after(() => ctx.finish({ score: punkte, note: morgen ? T(`Bis zum Ende durchgehalten. ${leben} Leben geben ${num(leben * 50)} Punkte.`, `You lasted to the end. ${leben} lives give ${num(leben * 50)} points.`) : T(`Keine Leben mehr nach ${num(zeit)} von ${NACHT} Sekunden.`, `Out of lives after ${num(zeit)} of ${NACHT} seconds.`), extra: uebung(auf.nach({ gut, serie: maxS, fracht, morgen, voll: morgen && leben === K.h })), facts: [[T('Beantwortete Signale', 'Signals answered'), num(gut)], [T('Dreiersignale', 'Triple signals'), num(fracht)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Gelernte Zeichen', 'Letters used'), num(Object.keys(kennt).length)], [T('Zeichen pro Minute', 'Letters per minute'), num(Object.values(stat).reduce((a, q) => a + q.n, 0) / Math.max(1, zeit) * 60)], [T('Fehler', 'Mistakes'), num(fehler)]] }), morgen ? 1600 : 1000); };
      const schritt = dt => {
        const t = dt / 1000; if (z === 'spiel') zeit += t; F.step(t); rot -= t;
        if (runter) { druck += t; if (!lang && druck >= STRICH) { lang = true; CK.sound('tick'); if (z === 'spiel') symbol('-'); } } else if (buf) { ruhe += t; const p = passt(buf); if (ruhe > .55 && p.some(s => code(s) === buf)) pruefe(true); else if (ruhe > 1.8 || !p.length) { buf = ''; } }
        for (const s of schiffe) { if (s.weg) { s.weg += t; continue; } if (z !== 'spiel') continue; s.t += s.v * t; if (s.t >= 1) { s.weg = .001; leben--; merk(s.wort[s.i], 'w'); { const y0 = bahnY(0) - 36, y1 = bahnY(2) + 46, l = (y1 - y0) / K.h; fx.rest(EX() - 10, y1 - (leben + 1) * l + 2, 8, l - 4, C('ink'), -30); } hupf(ctx, 'l'); serie = 0; buf = ''; set('x', '×1'); set('l', leben); ctx.sound('error'); N.puff(.5, .4, 600); if (leben <= 0) { ende(false); break; } } }
        schiffe = schiffe.filter(s => s.weg < 1.2);
        if (z === 'spiel') { const f = klemm(zeit / NACHT, 0, 1); naechst -= t; if (naechst <= 0 || (!schiffe.some(s => !s.weg) && naechst > .5 && (naechst = .5))) if (naechst <= 0) naechst = zeit > NACHT - 4 ? 99 : neu() ? K.i0 + (K.i1 - K.i0) * f : .4; if (zeit > wetter) wetter = zeit + zw(9, 16); // würfelt weiter mit, damit gleiche Startzahlen gleiche Runden geben
          set('z', num(Math.max(0, Math.ceil(NACHT - zeit))) + ' s'); if (zeit >= NACHT) ende(true); }
        melde(); zeichne(V, dt);
      };
      zeichne(V); melde(); set('z', NACHT + ' s');
      N.los(ctx, feld, { icon: I_LEUCHT, text: N.isTouch() ? T('Kurz tippen ist ein Punkt, halten ein Strich.', 'A short tap is a dot, holding is a dash.') : T('Leertaste oder Maus: kurz ist ein Punkt, halten ein Strich.', 'Space or mouse: short is a dot, holding is a dash.'), fn() {
        schiffe = []; buf = ''; druck = 0; runter = lang = false; z = 'spiel'; ctx.frame(schritt); ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) ab(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, los); ctx.on(window, 'blur', () => { runter = false; ton(); });
        const ist = e => [' ', 'Enter', 'ArrowDown'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !frei(e)) return; e.preventDefault(); if (!e.repeat) ab(); }); ctx.on(document, 'keyup', e => { if (ist(e)) los(); });
      } }); auf.vor(feld);
      if (schwer.length) $('.nx-los .btn', feld).before(h(`<p class="nx-auf"><b>${T('Zuletzt schwierig', 'Tricky last time')}</b><br>${schwer.map(b => `<span style="white-space:nowrap">${b.toUpperCase()}${mo(MORSE[b])}</span>`).join(' ')}</p>`));
      // Startbild: ein Signal morst sich selbst, schwierige Buchstaben zuerst
      const probe = [...schwer, ...'etanimso']; let nrD = 0, seit = 0;
      wach(ctx, feld, s => {
        const c = MORSE[probe[nrD % probe.length]], t = s - seit, d = { b: 0, t: .1 + t * .1, wort: probe[nrD % probe.length], i: 0, weg: 0, gut: true }; let u = .7; buf = ''; runter = lang = false; druck = 0; schiffe = [d];
        for (const q of c) { const l = q === '.' ? .12 : .36; if (t < u) break; if (t < u + l) { runter = true; druck = t - u; if (druck >= STRICH) { lang = true; buf += '-'; } break; } buf += q; u += l + .24; }
        if (buf === c && !runter) { d.weg = Math.max(.001, t - u + .2); if (t > u + .6) { nrD++; seit = s; } } zeichne(V);
      });
    }
  });

  /* ================= Fallkörper ================= */
  const I_KRISTALL = '<path d="M24 4v9"/><circle cx="24" cy="18" r="2.500"/><circle cx="12" cy="27" r="4"/><circle cx="30" cy="29" r="4"/><circle cx="20" cy="37" r="4"/><circle cx="39" cy="37" r="4"/><path d="M8 42v3h12v-3"/>';
  CK.game({
    id: 'kristallfall', key: '', name: T('Fallkörper', 'Drop'), group: 'click', desc: T('Zielen, schießen, abprallen lassen', 'Aim, shoot, let it bounce'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieß die Kugel ins Feld und triff alle roten Ziele. Fällt sie in den Fänger am Boden, bekommst du sie zurück. Quadrate sprengen ihre Nachbarn, Doppelringe geben eine zweite Kugel.', 'Shoot the ball into the field and hit every red target. If it lands in the catcher at the bottom, you get it back. Squares blast their neighbours, double rings add a second ball.'),
    icon: I_KRISTALL, isNew: true, tags: ['zielen', 'physik', 'arcade', 'kugel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(4000, 3500, 3200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { k: 10, glut: 14, vor: 2, lore: 92 }, mittel: { k: 9, glut: 17, vor: 1, lore: 76 }, schwer: { k: 8, glut: 21, vor: 0, lore: 62 } }[ctx.opts.stufe], G = 560, V0 = 470, KR = 7, PR = 11;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['k', K.k, T('Kugeln', 'Balls')], ['g', K.glut, T('rote Ziele übrig', 'red targets left')], ['h', '1/3', T('Feld', 'Stage')]], T('Zielen mit Maus, Finger oder Pfeiltasten, schießen mit Loslassen oder Leertaste', 'Aim with mouse, finger or arrow keys, shoot by releasing or with space'));
      const set = N.setzer(ctx), F = N.rufe(ctx), auf = N.auftrag(ctx, [
        ['t10', T('10 Treffer mit einer Kugel', '10 hits with one ball'), w => w.kette >= 10], ['lo', T('Triff den Fänger', 'Land in the catcher'), w => w.lore > 0], ['bo', T('Zünde 3 Ladungen', 'Set off 3 charges'), w => w.bomben >= 3],
        ['h2', T('Räum das erste Feld', 'Clear the first stage'), w => w.hoehle > 0], ['t25', T('25 Treffer mit einer Kugel', '25 hits with one ball'), w => w.kette >= 25], ['h3', T('Räum alle drei Felder', 'Clear all three stages'), w => w.hoehle > 2]]);
      let z = 'start', zeit = 0, steine = [], baelle = [], kugeln = K.k, hoehle = 0, punkte = 0, schuss = 0, schussP = 0, winkel = .35, taste = 0, loreX = 0, loreD = 1, maxK = 0, loren = 0, bomben = 0, schuesse = 0, warten = 0, lahm = 1, zeigeT = 0, maxP = 0, ruckM = 0, fest = null, LW, LH; const fx = CK.fx.leinwand();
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
        steine = CK.shuffle(ps).map((p, i) => ({ ...p, a: i < K.glut ? 'glut' : i < K.glut + 2 + hoehle ? 'bombe' : i < K.glut + 4 + hoehle ? 'stern' : 'blau', an: false, t: 0 })); baelle = []; set('g', rest()); set('h', hoehle + 1 + '/3');
      };
      const muend = () => [LW / 2 + Math.sin(winkel) * 34, 22 + Math.cos(winkel) * 34];
      const flug = (n, fn) => { const [x, y] = muend(), b = { x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0 }; let treff = 0; for (let i = 0; i < 220; i++) { const s = stoss(b, 1 / 120, true); if (i % 7 === 0) fn(b.x, b.y, i); if (s && ++treff > n) { fn(b.x, b.y, -1); break; } if (b.y > LH * .9 || (n < 0 && i > 34)) break; } };
      // ein kleiner Schritt; gibt den getroffenen Stein zurück
      const stoss = (b, t, probe) => {
        b.vy += G * t; b.x += b.vx * t; b.y += b.vy * t; const wl = Math.max(KR + 4, LW / 2 - 330), wr = LW - wl; if (b.x < wl) { b.x = wl; b.vx = Math.abs(b.vx) * .86; } if (b.x > wr) { b.x = wr; b.vx = -Math.abs(b.vx) * .86; } if (b.y < KR && b.vy < 0) { b.y = KR; b.vy = -b.vy * .7; }
        for (const s of steine) { if (s.weg) continue; const dx = b.x - s.x, dy = b.y - s.y, q = dx * dx + dy * dy, m = PR + KR; if (q >= m * m || !q) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = s.x + nx * m; b.y = s.y + ny * m; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; if (Math.abs(vn) < 40) { b.vx += nx * 26; b.vy += ny * 26; } } return s; } return null;
      };
      // Ziel, Ladung, Doppelring und Hindernis haben je eigene Form und Farbe. Getroffene sind nur noch ein Umriss.
      const koerper = (g, s) => {
        const { x, y, an } = s, r = PR + (an ? Math.max(0, s.t) * 5 : 0), f = s.a === 'blau' ? N.grau(.6) : C({ glut: 'b1', bombe: 'b2', stern: 'b4' }[s.a]);
        if (s.a === 'bombe') { if (an) N.rahmen(g, x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2, 4, f, 2.5); else N.kasten(g, x - r, y - r, r * 2, r * 2, 4, f); N.kreuz(g, x, y, 4.5, an ? f : C('case'), 2.5); }
        else if (s.a === 'stern') { N.ring(g, x, y, r - 1.5, f, 3); if (!an) N.kreis(g, x, y, 5, f); }
        else if (an) N.ring(g, x, y, r - 1.5, f, 3); else N.kreis(g, x, y, s.a === 'blau' ? r - 2 : r, f);
      };
      const zeichne = (V, dt = 0) => {
        const g = V.g, S = N.bild(V), ink = C('ink'), wl = Math.max(4, LW / 2 - 337), wr = LW - wl, lb = K.lore, ly = LH - 20 + (fest && !ctx.reduced ? Math.sin(fest.t / .22 * Math.PI) * 5 : 0), zielt = z === 'ziel' || z === 'start';
        g.fillStyle = C('case'); g.fillRect(S.l - 1, S.o - 1, wl - S.l + 1, S.u - S.o + 2); g.fillRect(wr, S.o - 1, S.r - wr + 1, S.u - S.o + 2);
        if (zielt) { flug(K.vor - 1, (x, y, i) => { if (i < 0) N.ring(g, x, y, KR + 1, ink, 2); else { g.globalAlpha = Math.max(.35, 1 - i / 220); N.kreis(g, x, y, 2.2, ink); } g.globalAlpha = 1; }); }
        for (const s of steine) if (!s.weg) koerper(g, s);
        N.vieleck(g, [[loreX - lb / 2 - 5, ly - 11], [loreX + lb / 2 + 5, ly - 11], [loreX + lb / 2 - 5, ly + 13], [loreX - lb / 2 + 5, ly + 13]], C('acc')); V.text(T('+1 Kugel', '+1 ball'), loreX, ly + 1.5, Math.min(N.gr(V, 13), lb / 4.6), C('acci'));
        for (const b of baelle) { // kurze Spur hinter der Kugel
          if (b.spur) { b.spur.forEach((p, i) => { if (i) { g.globalAlpha = i / b.spur.length * .5; N.strich(g, ink, 3, b.spur[i - 1], p); } }); g.globalAlpha = 1; } N.kreis(g, b.x, b.y, KR + .5, ink); }
        if (fest) { const k = 1 - fest.t / .22; N.kreis(g, loreX + fest.dx * (1 - k), ly - 16 + 12 * k, (KR + .5) * (1 - k * .5), ink); }
        g.save(); g.translate(LW / 2, 22); g.rotate(-winkel); N.kasten(g, -10, -4, 20, 40, 4, C('acc')); g.restore(); N.kreis(g, LW / 2, 16, 18, C('acc')); if (zielt && kugeln) N.kreis(g, LW / 2 + Math.sin(winkel) * 38, 22 + Math.cos(winkel) * 38, KR + .5, ink);
        for (let i = 0; i < kugeln - (zielt ? 1 : 0); i++) N.kreis(g, wl + 18 + (i % 6) * 16, 18 + Math.floor(i / 6) * 16, 5.5, ink);
        const m = mult(); V.text('×' + m, wr - 16, 22, 26 + (ctx.reduced ? 0 : Math.max(0, ruckM) * 40), m > 1 ? ink : C('mute'), { al: 'right' });
        // Kette: zehn Striche bis zum nächsten Bonus
        if (schuss > 1 && (baelle.length || z === 'pause')) { const v = schuss % 10 || 10; V.text(T(`${schuss} Treffer`, `${schuss} hits`), wr - 16, 48, N.gr(V, 15), ink, { al: 'right', w: 400 }); for (let i = 0; i < 10; i++) { g.fillStyle = C(i < v ? 'acc' : 'line'); g.fillRect(wr - 16 - (10 - i) * 9 + 3, 60, 6, 6); } }
        fx.male(g, dt); F.draw(V); if (z === 'ende' && rest()) schluss(V, LW / 2, LH * .4, T('Keine Kugeln mehr', 'No balls left'), uebrig());
      };
      const mass = V => { V.flaeche(245000, .74, 1.62); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)); mass(V); loreX = LW / 2; bau();
      const melde = () => N.daten(feld, { zustand: z, winkel: winkel.toFixed(3), glut: rest(), kugeln, hoehle: hoehle + 1, punkte, ziele: z === 'ziel' ? steine.filter(s => s.a === 'glut' && !s.weg).map(s => Math.atan2(s.x - LW / 2, s.y - 22).toFixed(2)).join() : '' });
      const uebrig = () => { const n = rest(); return n === 1 ? T('Noch 1 rotes Ziel übrig', '1 red target left') : T(`Noch ${n} rote Ziele übrig`, `${n} red targets left`); };
      const treffer = s => {
        if (s.an || s.weg) return; const m0 = mult(); s.an = true; fx.ring(s.x, s.y, s.a === 'bombe' ? 44 : PR + 3, s.a === 'blau' ? C('mute') : C({ glut: 'b1', bombe: 'b2', stern: 'b4' }[s.a])); if (mult() > m0) ruckM = .25; s.t = .35; schuss++; maxK = Math.max(maxK, schuss); const m = mult(), p = { glut: 50, bombe: 20, stern: 20, blau: 10 }[s.a] * m; schussP += p; punkte += p; set('p', num(punkte)); N.ton(N.leiter(Math.min(2 + schuss, 19)), .13, 'triangle', .28); if (schuss % 6 === 0) CK.hitze?.gut?.();
        if (schuss % 10 === 0) { const b = schuss * 10; punkte += b; schussP += b; set('p', num(punkte)); F.text(s.x, s.y - 16, T(`${schuss} Treffer, +${b}`, `${schuss} hits, +${b}`), 19); }
        if (s.a === 'glut') { set('g', rest()); hupf(ctx, 'g'); if (!rest()) { lahm = .25; ctx.sound('win'); } }
        if (s.a === 'bombe') { bomben++; N.puff(.4, .4, 900); ctx.after(() => { for (const n of steine) if (!n.an && Math.hypot(n.x - s.x, n.y - s.y) < 74) treffer(n); }, 80); }
        if (s.a === 'stern') { F.text(s.x, s.y - 14, T('Zweite Kugel', 'Second ball'), 17); const b = baelle[0]; if (b && baelle.length < 4) baelle.push({ x: b.x, y: b.y, vx: -b.vx - 60, vy: b.vy - 60, still: 0 }); }
      };
      const schiess = () => { if (z !== 'ziel' || !kugeln || warten > 0) return; kugeln--; schuesse++; set('k', kugeln); const [x, y] = muend(); z = 'flug'; schuss = 0; schussP = 0; baelle = [{ x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0, still: 0 }]; ctx.sound('click'); N.puff(.14, .35, 1800); };
      const danach = () => {
        lahm = 1; maxP = Math.max(maxP, schussP); const l = steine.filter(s => s.an && !s.weg); l.forEach((s, i) => ctx.after(() => { s.weg = true; fx.ring(s.x, s.y, PR - 3, C('mute')); if (i % 3 === 0) CK.sound('tick'); }, Math.min(700, i * 34))); if (schussP) F.text(LW / 2, LH * .5, '+' + num(schussP), 32); else F.text(LW / 2, LH * .5, T('Daneben', 'Missed'), 24); z = 'pause';
        ctx.after(() => {
          if (!rest()) { hoehle++; const b = kugeln * 150; punkte += 500 + b; set('p', num(punkte)); if (hoehle > 2) { hoehle = 2; return fertig(3); } F.text(LW / 2, LH * .42, T(`Feld geräumt, +${num(500 + b)}`, `Stage cleared, +${num(500 + b)}`), 26); kugeln = Math.min(12, kugeln + (K.k >> 1)); set('k', kugeln); bau(); z = 'ziel'; warten = .5; }
          else if (!kugeln) fertig(hoehle); else { z = 'ziel'; warten = .1; } melde();
        }, Math.min(800, l.length * 34) + 350);
      };
      const fertig = h => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte, note: h > 2 ? T('Alle drei Felder geräumt.', 'All three stages cleared.') : T('Keine Kugeln mehr. ', 'No balls left. ') + uebrig() + '.', extra: auf.nach({ kette: maxK, lore: loren, bomben, hoehle: h }), facts: [[T('Geräumte Felder', 'Stages cleared'), num(h)], [T('Schüsse', 'Shots'), num(schuesse)], [T('Beste Kugel', 'Best ball'), num(maxK) + ' ' + T('Treffer', maxK === 1 ? 'hit' : 'hits')], [T('Bester Schuss', 'Best shot'), T(`${num(maxP)} Punkte`, `${num(maxP)} points`)], [T('In den Fänger', 'Into the catcher'), num(loren)]] }), 700); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; warten -= t; ruckM -= t; if (fest && (fest.t -= t) <= 0) fest = null; F.step(t); if (taste) winkel = klemm(winkel + taste * t * (zeigeT = Math.min(1.5, zeigeT + t * 1.6)), -1.42, 1.42); else zeigeT = .25; for (const s of steine) s.t -= t * 2;
        const wl = Math.max(4, LW / 2 - 337) + K.lore / 2 + 8; loreX += loreD * (95 + hoehle * 25) * t; if (loreX > LW - wl) { loreX = LW - wl; loreD = -1; } if (loreX < wl) { loreX = wl; loreD = 1; }
        if (z === 'flug') {
          const tt = t * lahm, n = Math.ceil(tt * 1000 / 4); for (const b of baelle.slice()) { for (let i = 0; i < n && !b.aus; i++) { const s = stoss(b, tt / n); if (s) treffer(s); if (b.y > LH - 40 && b.y < LH - 24 && b.vy > 0 && Math.abs(b.x - loreX) < K.lore / 2 + 3) { b.aus = true; loren++; kugeln = Math.min(12, kugeln + 1); set('k', kugeln); ctx.sound('hit'); fest = { dx: b.x - loreX, t: .22 }; fx.ring(loreX, LH - 20, 34); hupf(ctx, 'k'); F.text(loreX, LH - 56, T('Kugel zurück', 'Ball back'), 19); } else if (b.y > LH + 12) b.aus = true; }
            if (!ctx.reduced) { b.spur = b.spur || []; b.spur.push([b.x, b.y]); if (b.spur.length > 9) b.spur.shift(); }
            b.still = Math.hypot(b.vx, b.vy) < 70 ? b.still + t : Math.max(0, b.still - t * .5); b.alt = (b.alt || 0) + t;
            if (b.still > .5 || b.alt > 9) { for (const s of steine) if (s.an && !s.weg && Math.hypot(s.x - b.x, s.y - b.y) < (b.alt > 9 ? 90 : 34)) { s.weg = true; } b.still = 0; b.vx += b.vx < 0 ? -30 : 30; if (b.alt > 9) b.alt = 7; } }
          baelle = baelle.filter(b => !b.aus); if (!baelle.length) danach();
        }
        melde(); zeichne(V, dt);
      };
      zeichne(V); melde(); let ziehen = false;
      N.los(ctx, feld, { icon: I_KRISTALL, text: N.isTouch() ? T('Ziehen zum Zielen, loslassen zum Schießen.', 'Drag to aim, let go to shoot.') : T('Mit der Maus zielen und klicken. Oder Pfeiltasten und Leertaste.', 'Aim with the mouse and click. Or use arrow keys and space.'), fn() {
        winkel = .35; loreX = LW / 2; z = 'ziel'; warten = .25; ctx.frame(schritt); const ziele = e => { const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s - LW / 2, y = (e.clientY - r.top - V.oy) / V.s - 22; winkel = klemm(Math.atan2(x, Math.max(y, 4)), -1.42, 1.42); };
        ctx.on(feld, 'pointermove', e => { if (e.pointerType === 'mouse' || ziehen) ziele(e); }); ctx.on(feld, 'pointerdown', e => { if (e.button || !e.isPrimary) return; ziehen = true; ziele(e); try { feld.setPointerCapture(e.pointerId); } catch { } }); ctx.on(feld, 'pointerup', e => { if (!ziehen || !e.isPrimary) return; ziehen = false; ziele(e); schiess(); }); ctx.on(feld, 'pointercancel', () => { ziehen = false; });
        const ri = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }; ctx.on(document, 'keydown', e => { if (!frei(e)) return; if (ri[e.key]) { e.preventDefault(); taste = ri[e.key]; } else if ([' ', 'Enter', 'ArrowDown'].includes(e.key)) { e.preventDefault(); if (!e.repeat) schiess(); } }); ctx.on(document, 'keyup', e => { if (ri[e.key] === taste) taste = 0; }); ctx.on(window, 'blur', () => { taste = 0; });
      } }); auf.vor(feld);
      wach(ctx, feld, s => { winkel = .35 + Math.sin(s * .6) * .6; loreX = LW / 2 + Math.sin(s * .7) * LW * .25; zeichne(V); }); // Startbild: die Kanone sucht, der Fänger fährt
    }
  });

  /* ================= Greifer ================= */
  const I_HAKEN = '<path d="M6 7h36M24 7l-7 19M12 24l5 2-1 6M22 28l-5-2"/><circle cx="13" cy="39" r="4"/><path d="M31 30l5 6-5 6-5-6zM40 21h4v4h-4z"/>';
  CK.game({
    id: 'haken', key: '', name: T('Greifer', 'Grabber'), group: 'click', desc: T('Stücke aus der Tiefe holen', 'Pull pieces up from below'), scoreLabel: T('Punkte', 'Points'),
    how: T('Der Greifer pendelt, ein Klick schießt ihn ab. Farbige Stücke bringen Punkte, Rauten besonders viele, große kommen langsam hoch. Graue Blöcke lohnen kaum, Dreiecke kosten Zeit. Genug Punkte bringen dich eine Schicht tiefer.', 'The grabber swings, a click fires it. Coloured pieces score, diamonds most of all, and large ones come up slowly. Grey blocks are hardly worth it, triangles cost time. Enough points take you one layer deeper.'),
    icon: I_HAKEN, isNew: true, tags: ['timing', 'zielen', 'schatz', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2600, 2400, 2100), unit: T('Punkte', 'points'), limit: [0, 60000],
    mount(ctx) {
      const K = { leicht: { w: 1.35, t: 45, plus: 13, q: .45, tnt: 4, lava: 0 }, mittel: { w: 1.75, t: 42, plus: 11.5, q: .52, tnt: 3, lava: 1 }, schwer: { w: 2.25, t: 40, plus: 10.5, q: .58, tnt: 2, lava: 2 } }[ctx.opts.stufe], OBEN = 74, AMAX = 1.22;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['q', '', T('fehlen noch', 'still needed')], ['z', K.t + ' s', T('Zeit', 'Time')], ['d', K.tnt, T('Ladungen', 'Charges')]], T('Greifer: Leertaste oder Tippen schießt ihn ab, beim Ziehen sprengt die Pfeiltaste nach oben den Fang weg', 'Grabber: space or tap fires it, up arrow blasts the catch away while reeling'));
      const set = N.setzer(ctx), F = N.rufe(ctx), auf = N.auftrag(ctx, [
        ['s2', T('Erreiche Schicht 2', 'Reach layer 2'), w => w.schicht >= 2], ['k3', T('Hol 3 Rauten in einer Runde', 'Pull up 3 diamonds in one round'), w => w.kristall >= 3], ['m1', T('Fang einen Läufer', 'Catch a runner'), w => w.maulwurf > 0],
        ['s4', T('Erreiche Schicht 4', 'Reach layer 4'), w => w.schicht >= 4], ['r6', T('6 Fänge in Folge ohne Leerzug', '6 catches in a row without a miss'), w => w.serie >= 6], ['g5', T('Hol 5.000 Punkte in einer Runde', 'Score 5,000 in one round'), w => w.punkte >= 5000]]);
      const ART = { gold1: { r: 11, w: 60, g: 1.25 }, gold2: { r: 17, w: 130, g: 2 }, gold3: { r: 27, w: 320, g: 3.6 }, stein: { r: 20, w: 12, g: 3 }, fels: { r: 28, w: 25, g: 4.6 }, kristall: { r: 11, w: 280, g: 1 }, fossil: { r: 16, w: 170, g: 1.7 }, sack: { r: 14, w: 0, g: 1.5 }, fass: { r: 16, w: 5, g: 1 }, maulwurf: { r: 14, w: 220, g: 1.3 }, lava: { r: 17, w: 0, g: 1 } };
      let z = 'start', zeit = 0, uhr = K.t, schicht = 1, dinge = [], punkte = 0, gesamt = 0, quote = 0, phase = 0, winkel = 0, haken = 'pendel', len = 26, fang = null, tnt = K.tnt, fahrt = 0, heiss = 0, serie = 0, maxS = 0, zahl = {}, zuege = 0, wurf = null, warn = 11, zupf = 0, faenge = 0, bester = 0, LW, LH; const fx = CK.fx.leinwand();
      const spitze = () => [LW / 2 + Math.sin(winkel) * len, OBEN - 12 + Math.cos(winkel) * len];
      const bau = () => {
        dinge = []; gesamt = 0; const s = schicht, l = ['gold3', 'gold2', 'gold2', 'gold2', 'gold1', 'gold1', 'gold1', 'gold1', 'kristall', 'fossil', 'sack', 'stein', 'stein', 'maulwurf'];
        for (let i = 0; i < Math.min(5, s - 1); i++) l.push(CK.pick(['stein', 'fels'])); if (s > 1) l.push('kristall', 'fass', 'fels'); if (s > 2) l.push('maulwurf', 'fass'); for (let i = 0; i < Math.min(4, K.lava * (s - 1)); i++) l.push('lava');
        l.sort((a, b) => ART[b].r - ART[a].r); const b = Math.min(LW * .5 - 26, 330);
        for (const a of l) { const A = ART[a]; for (let k = 0; k < 50; k++) { const tief = a === 'kristall' || a === 'gold3' ? zw(.5, 1) : zw(.12, 1), x = LW / 2 + zw(-1, 1) * b, y = OBEN + 54 + tief * (LH - OBEN - 54 - A.r - 14); if (Math.abs(Math.atan2(x - LW / 2, y - OBEN)) > AMAX - .06 || dinge.some(d => Math.hypot(d.x - x, d.y - y) < d.r + A.r + 7)) continue; dinge.push({ a, x, y, x0: x, r: A.r, n: dinge.length + s * 20, d: CK.rand() < .5 ? -1 : 1 }); gesamt += A.w; break; } }
        quote = punkte + Math.round(gesamt * Math.min(.8, K.q + s * .03) / 10) * 10; set('q', num(quote - punkte));
      };
      const ding = (V, d) => {
        const g = V.g, { x, y, r, a } = d, acc = C('acc'), ink = C('ink');
        if (a.startsWith('gold')) N.vieleck(g, Array.from({ length: 6 }, (_, i) => [x + Math.cos(i / 6 * TAU + d.n) * r * 1.06, y + Math.sin(i / 6 * TAU + d.n) * r * 1.06]), acc);
        else if (a === 'stein' || a === 'fels') N.kasten(g, x - r * .92, y - r * .92, r * 1.84, r * 1.84, 5, N.grau(.4));
        else if (a === 'kristall') { N.raute(g, x, y, r * 1.5, acc); N.raute(g, x, y, r * .6, C('acci')); }
        else if (a === 'fossil') N.ring(g, x, y, r - 4, acc, 7);
        else if (a === 'sack') { N.kasten(g, x - r, y - r, r * 2, r * 2, 5, C('case')); N.rahmen(g, x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2, 4, acc, 2); V.text('?', x, y + 1, 19, acc); }
        else if (a === 'fass') { N.kasten(g, x - 15, y - 15, 30, 30, 5, ink); N.kreuz(g, x, y, 7, C('case'), 3); }
        else if (a === 'maulwurf') { N.kasten(g, x - 17, y - 10, 34, 20, 10, acc); N.kreis(g, x + d.d * 8, y, 3.5, C('acci')); }
        else if (a === 'lava') { N.vieleck(g, [[x, y - r * 1.1], [x + r * 1.1, y + r * .85], [x - r * 1.1, y + r * .85]], ink); N.strich(g, C('case'), 3, [x, y - r * .35], [x, y + r * .25]); N.kreis(g, x, y + r * .55, 2, C('case')); }
      };
      const zeichne = (V, dt = 0) => {
        const g = V.g, S = N.bild(V), ink = C('ink'), dy = fahrt > 0 ? (fahrt > .5 ? -(1 - fahrt) * 2 : fahrt * 2) * LH : 0, wx = LW / 2, wy = OBEN - 12, [hx, hy] = spitze();
        if (fang) { fang.x = hx + Math.sin(winkel) * (fang.r + 5); fang.y = hy + Math.cos(winkel) * (fang.r + 5); }
        g.save(); g.beginPath(); g.rect(S.l, wy, S.r - S.l, S.u - wy); g.clip(); g.translate(0, dy); if (dy) g.globalAlpha = Math.max(0, 1 - Math.abs(dy) / LH); for (const d of dinge) if (d !== fang) ding(V, d); g.restore();
        g.fillStyle = C('case'); g.fillRect(S.l - 1, S.o - 1, S.r - S.l + 2, wy - S.o + 1); g.fillStyle = N.grau(.6); g.fillRect(S.l, wy - 1, S.r - S.l, 2);
        if (haken === 'pendel' && z !== 'ende') for (let i = 1; i < 12; i++) { const l = 54 + i * 13; N.kreis(g, wx + Math.sin(winkel) * l, wy + Math.cos(winkel) * l, 1.8, C('mute')); }
        // Seil: straff, unter schwerer Last dicker; beim Zupacken schwingt es kurz nach. Die Winde dreht mit.
        const schwer = fang && ART[fang.a].g >= 2, bauch = ctx.reduced || zupf <= 0 ? 0 : Math.sin(zupf * 50) * zupf * 22; g.strokeStyle = ink; g.lineWidth = schwer ? 3.5 : 2; g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo((wx + hx) / 2 + Math.cos(winkel) * bauch, (wy + hy) / 2 - Math.sin(winkel) * bauch, hx, hy); g.stroke();
        N.kasten(g, wx - 24, wy - 16, 48, 18, 4, N.grau(.6)); N.kreis(g, wx, wy - 7, 6.5, C('case')); { const a = len / 9; N.strich(g, ink, 2, [wx - Math.cos(a) * 5, wy - 7 - Math.sin(a) * 5], [wx + Math.cos(a) * 5, wy - 7 + Math.sin(a) * 5]); } if (fang) ding(V, fang);
        // Zange: geöffnet beim Suchen, um den Fang gelegt beim Ziehen
        const o = fang ? klemm(fang.r / 13, .75, 1.9) : haken === 'pendel' ? .85 : 1.3; g.save(); g.translate(hx, hy); g.rotate(-winkel); g.globalAlpha = heiss > 0 ? .45 : 1; g.lineCap = g.lineJoin = 'round'; for (const s of [-1, 1]) N.strich(g, ink, 4, [0, 0], [s * o * 14, 9], [s * o * 11, 6 + 17 * Math.max(1, o * .85)]); g.lineCap = 'butt'; g.lineJoin = 'miter'; N.kreis(g, 0, 0, 5.5, ink); g.restore();
        if (wurf) N.kreis(g, wurf.x, wurf.y, 6, ink);
        // Kopfzeile: Schicht und wie viel bis zur nächsten fehlt
        const gr = N.gr(V, 16), q = klemm(1 - (quote - punkte) / Math.max(1, quote - start), 0, 1), bw = Math.min(170, LW * .3), bx = S.r - bw - 16, by = S.o + 24; V.text(T(`Schicht ${schicht}`, `Layer ${schicht}`), S.l + 16, by + 2, gr, ink, { al: 'left' }); g.fillStyle = C('line'); g.fillRect(bx, by, bw, 4); g.fillStyle = C('acc'); g.fillRect(bx, by, bw * q, 4);
        if (serie > 2) V.text(T(`Serie ${serie}, +${bonus()} %`, `Streak ${serie}, +${bonus()}%`), S.r - 16, by + 20, N.gr(V, 14), ink, { al: 'right', w: 400 });
        fx.male(g, dt); F.draw(V); if (z === 'ende') schluss(V, wx, LH * .5, T('Zeit um', 'Time is up'), fehlt());
      }; let start = 0; const bonus = () => Math.min(5, serie - 2) * 10, fehlt = () => T(`Bis Schicht ${schicht + 1} fehlten ${num(quote - punkte)} Punkte`, `${num(quote - punkte)} points short of layer ${schicht + 1}`);
      const mass = V => { V.flaeche(245000, .78, 1.95); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)); mass(V); bau();
      const melde = () => { const zi = dinge.filter(d => d !== fang).map(d => `${d.a}:${Math.atan2(d.x - LW / 2, d.y - OBEN + 12).toFixed(3)}:${(Math.asin(Math.min(1, d.r / Math.hypot(d.x - LW / 2, d.y - OBEN + 12)))).toFixed(3)}:${Math.round(Math.hypot(d.x - LW / 2, d.y - OBEN + 12))}`).join(); N.daten(feld, { zustand: z, haken, winkel: winkel.toFixed(3), fang: fang ? fang.a : '', dinge: zi, schicht, punkte, tnt }); };
      const spreng = d => { N.puff(.5, .45, 900); fx.ring(d.x, d.y, 52, C('ink')); dinge = dinge.filter(o => o === fang || o === d || Math.hypot(o.x - d.x, o.y - d.y) > 88 + o.r * .5); dinge = dinge.filter(o => o !== d); };
      const schiess = () => { if (z !== 'spiel' || haken !== 'pendel' || fahrt > 0 || heiss > 0) return; haken = 'raus'; zuege++; ctx.sound('click'); N.ton(300, .25, 'sawtooth', .07, 90); };
      const sprengen = () => { if (z !== 'spiel' || haken !== 'rein' || !fang || !tnt || wurf) return; tnt--; set('d', tnt); wurf = { x: LW / 2, y: OBEN - 20 }; N.ton(500, .2, 'triangle', .2, 900); };
      const einholen = () => {
        const d = fang; fang = null; haken = 'pendel'; len = 26; if (!d) { serie = 0; return; } faenge++; dinge = dinge.filter(o => o !== d); zahl[d.a] = (zahl[d.a] || 0) + 1; let w = ART[d.a].w * (d.a === 'stein' || d.a === 'fels' ? 1 : 1 + (schicht - 1) * .1); const x = LW / 2 - 70, y = OBEN - 34;
        if (d.a === 'stein' || d.a === 'fels' || d.a === 'fass') serie = 0; else { serie++; maxS = Math.max(maxS, serie); if (serie >= 3) w *= 1 + Math.min(5, serie - 2) * .1; }
        if (d.a === 'sack') { const g = CK.rand(); if (g < .35) { uhr += 6; F.text(x, y, '+6 s', 24); } else if (g < .6) { tnt += 2; set('d', tnt); F.text(x, y, T('+2 Ladungen', '+2 charges'), 19); } else w = CK.pick([90, 200, 400]); }
        w = Math.round(w / 5) * 5; bester = Math.max(bester, w); if (w) { fx.ring(LW / 2, OBEN - 19, 16); hupf(ctx, 'p'); } punkte += w; set('p', num(punkte)); set('q', num(Math.max(0, quote - punkte))); if (w) F.text(x, y, '+' + num(w), 18 + Math.min(12, w / 30)); if (w >= 55) { ctx.sound('combo', Math.min(14, 2 + Math.round(w / 40))); } else CK.sound('tick');
        if (punkte >= quote) tiefer();
      };
      const tiefer = () => { fahrt = 1; const p = Math.max(2, Math.round(K.plus - (schicht - 1) * 1.6)); uhr += p; ctx.sound('win'); N.puff(1, .3, 500); F.text(LW / 2, LH * .45, T(`Schicht ${schicht + 1}, +${num(p)} s`, `Layer ${schicht + 1}, +${num(p)} s`), 30); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); heiss -= t; zupf -= t;
        if (z === 'spiel') {
          if (fahrt > 0) { const a = fahrt; fahrt = Math.max(0, fahrt - t * 1.05); if (a > .5 && fahrt <= .5) { schicht++; start = punkte; haken = 'pendel'; fang = null; len = 26; bau(); } }
          else { uhr -= t; const tempo = K.w * (1 + (schicht - 1) * .07); if (haken === 'pendel') { phase += t * tempo; winkel = Math.sin(phase) * AMAX; } }
          for (const d of dinge) if (d.a === 'maulwurf' && d !== fang) { d.x += d.d * (34 + schicht * 5) * t; const gr = Math.min(120, LW * .2); if (Math.abs(d.x - d.x0) > gr || Math.abs(d.x - LW / 2) > LW / 2 - 24) d.d = d.x > d.x0 ? -1 : 1; }
          if (haken === 'raus') {
            len += 460 * t; const [x, y] = spitze(), tx = x + Math.sin(winkel) * 12, ty = y + Math.cos(winkel) * 12, d = dinge.find(d => Math.hypot(d.x - tx, d.y - ty) < d.r + 9);
            if (d) { if (d.a === 'lava') { heiss = 1.1; haken = 'rein'; serie = 0; ctx.sound('error'); N.puff(.5, .35, 2400); uhr -= 1; F.text(d.x, d.y - 26, T('Gesperrt, −1 s', 'Blocked, −1 s'), 18); } else if (d.a === 'fass') { spreng(d); haken = 'rein'; } else { fang = d; haken = 'rein'; zupf = .3; fx.ring(d.x, d.y, d.r + 4, C(d.a === 'stein' || d.a === 'fels' ? 'mute' : 'acc')); ctx.sound('hit'); } }
            else if (y > LH - 8 || Math.abs(x - LW / 2) > LW / 2 - 6) { haken = 'rein'; F.text(x, y - 24, T('Daneben', 'Missed'), 16); N.ton(120, .1, 'square', .1, 70); }
          } else if (haken === 'rein') { const v = 420 / (fang ? ART[fang.a].g : 1); len -= v * t; if (fang && Math.floor(zeit * 7) !== Math.floor((zeit - t) * 7)) N.ton(130 + v * .3, .03, 'square', .04); if (len <= 26) einholen(); }
          if (wurf) { const [x, y] = spitze(), d = Math.hypot(x - wurf.x, y - wurf.y), v = 720 * t; if (d < v + 8 || !fang) { wurf = null; if (fang) { const f = fang; fang = null; fx.ring(x, y, f.r + 14, C('ink')); N.puff(.35, .4, 900); dinge = dinge.filter(o => o !== f); } } else { wurf.x += (x - wurf.x) / d * v; wurf.y += (y - wurf.y) / d * v; } }
          set('z', num(Math.max(0, Math.ceil(uhr))) + ' s'); const s = Math.ceil(uhr); if (uhr < 10 && s !== warn) { warn = s; if (s > 0) { CK.sound('tick'); hupf(ctx, 'z'); } } $('[data-z]', ctx.el).classList.toggle('knapp', uhr < 10);
          if (uhr <= 0) { z = 'ende'; ctx.after(() => ctx.finish({ score: punkte, note: fehlt() + '.', extra: auf.nach({ schicht, kristall: zahl.kristall || 0, maulwurf: zahl.maulwurf || 0, serie: maxS, punkte }), facts: [[T('Schicht', 'Layer'), num(schicht)], [T('Züge', 'Throws'), num(zuege)], [T('Trefferquote', 'Hit rate'), num(faenge / Math.max(1, zuege) * 100) + ' %'], [T('Bester Fang', 'Best catch'), num(bester)], [T('Rauten', 'Diamonds'), num(zahl.kristall || 0)], [T('Läufer', 'Runners'), num(zahl.maulwurf || 0)], [T('Beste Serie', 'Best streak'), num(maxS)]] }), 700); }
        }
        melde(); zeichne(V, dt);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_HAKEN, text: N.isTouch() ? T('Tippen schießt den Greifer. Tippst du beim Ziehen, sprengst du den Fang weg.', 'Tap to fire the grabber. Tap while reeling to blast the catch away.') : T('Klick oder Leertaste schießt den Greifer. Pfeil hoch oder Rechtsklick sprengt schweren Fang weg.', 'Click or space fires the grabber. Up arrow or right click blasts a heavy catch away.'), fn() {
        winkel = 0; z = 'spiel'; ctx.frame(schritt); let zuletzt = 0; ctx.on(feld, 'contextmenu', e => e.preventDefault());
        ctx.on(feld, 'pointerdown', e => { if (e.button === 2) return sprengen(); if (e.button || !e.isPrimary) return; if (haken === 'pendel') { zuletzt = zeit; schiess(); } else if (e.pointerType !== 'mouse' && fang && ART[fang.a].g >= 2 && zeit - zuletzt > .5) sprengen(); });
        ctx.on(document, 'keydown', e => { if (!frei(e)) return; if ([' ', 'Enter', 'ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); if (!e.repeat) schiess(); } else if (['ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); if (!e.repeat) sprengen(); } });
      } }); auf.vor(feld);
      wach(ctx, feld, s => { winkel = Math.sin(s * K.w) * AMAX; zeichne(V); }); // Startbild: der Greifer pendelt schon
    }
  });
}
