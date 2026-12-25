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
  /* ---------- Wucht: schräge Platten, dicke Schrift, Splitter, Ruck, Schlussbild ---------- */
  const licht = f => { const [a, b, c] = [1, 3, 5].map(i => { const q = parseInt(f.slice(i, i + 2), 16) / 255; return q <= .03928 ? q / 12.92 : ((q + .055) / 1.055) ** 2.4; }); return .2126 * a + .7152 * b + .0722 * c; };
  const merk = (fn, m = new Map()) => (...a) => { const k = a.join(); let v = m.get(k); if (v === undefined) m.set(k, v = fn(...a)); return v; };
  const kon = merk((a, b) => { const p = licht(a), q = licht(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); });
  // Die erste Farbe, die auf dem Grund deutlich zu sehen ist
  const wahl = (grund, ...f) => f.find(q => kon(q, grund) >= 3) || f[f.length - 1];
  // Spielfarben kräftiger: Abstand der Kanäle vergrößern
  const satt = merk(f => { const v = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)), m = Math.max(...v); return '#' + v.map(q => Math.round(Math.max(0, m - (m - q) * 1.4)).toString(16).padStart(2, '0')).join(''); }), B5 = n => satt(C('b' + n));
  const auf2 = merk(f => licht(f) > .2 ? '#120A08' : '#FFFFFF');
  // Dunkle Bühne: 0 ganz dunkel bis 1 so hell, wie es unter den Spielfarben noch geht
  const tiefe = merk((d, z) => { let k = 1; while (k > .05 && licht(CK.mix(d, z, k)) > .03) k -= .05; return k; }), tief = k => CK.mix(C('dunkel'), C('deep'), k * tiefe(C('dunkel'), C('deep')));
  // Helle Platten; wo Akzent und Schrift gleich sind, etwas leiser
  const hell = () => C('acc') === C('ink') ? CK.mix(C('ink'), C('bg'), .3) : C('ink'), heller = (f, k = .35) => CK.mix(f, '#ffffff', k), dunkler = (f, k = .3) => CK.mix(f, C('dunkel'), k);
  const pfad = (g, x, y, b, h, s) => { const k = h * s / 2, l = x - b / 2, r = x + b / 2, o = y - h / 2, u = y + h / 2; g.beginPath(); g.moveTo(l + k, o); g.lineTo(r + k, o); g.lineTo(r - k, u); g.lineTo(l - k, u); g.closePath(); };
  const platte = (g, x, y, b, h, f, s = .16) => { pfad(g, x, y, b, h, s); g.fillStyle = f; g.fill(); }; // Mitte x, y
  const kante = (g, x, y, b, h, f, w, s = .16) => { pfad(g, x, y, b, h, s); g.strokeStyle = f; g.lineWidth = w; g.lineJoin = 'miter'; g.stroke(); };
  const satz = (V, t, x, y, gr, f, o = {}) => { const g = V.g; g.font = `italic ${o.w || 900} ${gr}px ${V.c.schrift('--ui')}, system-ui`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; if (o.max) { const b = g.measureText(t).width; if (b > o.max) g.font = `italic ${o.w || 900} ${gr *= o.max / b}px ${V.c.schrift('--ui')}, system-ui`; } if (o.rand) { g.strokeStyle = o.rand; g.lineWidth = gr * .3; g.lineJoin = 'miter'; g.miterLimit = 2; g.strokeText(t, x, y + gr * .05); } g.fillStyle = f; g.fillText(t, x, y + gr * .05); };
  // Breite schräge Streifen im Grund, wandern mit versatz
  const streifen = (g, S, f, weite, versatz, dick = .5) => { const h = S.u - S.o, k = h * .16; g.fillStyle = f; g.beginPath(); for (let x = S.l - weite * 2 + ((versatz % weite) + weite) % weite; x < S.r + weite; x += weite) { g.moveTo(x + k, S.o - 20); g.lineTo(x + k + weite * dick, S.o - 20); g.lineTo(x + weite * dick - k, S.u + 20); g.lineTo(x - k, S.u + 20); } g.fill(); };
  const wucht = ctx => {
    let p = [], ringe = [], ruck = 0, uhr = 0, blitz = 0, bf = '', ende = null; const still = ctx.reduced;
    return {
      splitter(x, y, n, farben, kraft = 1) { if (still) return; for (let i = 0; i < n && p.length < 260; i++) { const a = Math.random() * TAU, v = (90 + Math.random() * 250) * kraft; p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * kraft, g: (4 + Math.random() * 6) * Math.sqrt(kraft), w: a, dw: (Math.random() - .5) * 14, f: farben[i % farben.length], l: 0, d: .35 + Math.random() * .4, k: i % 3 }); } },
      ring(x, y, r, f, w = 7) { if (!still) ringe.push({ x, y, r, f, w, l: 0 }); },
      ruck(k) { if (!still) ruck = Math.max(ruck, k); },
      blitz(f) { if (!still) { blitz = 1; bf = f; } },
      schieb(dx, dy) { for (const q of p) { q.x += dx; q.y += dy; } for (const q of ringe) { q.x += dx; q.y += dy; } },
      schluss(text, unter, gut) { ende = { text, unter, gut, l: 0 }; },
      step(t) { uhr += t; ruck = ruck < .2 ? 0 : ruck * Math.exp(-11 * t); blitz = Math.max(0, blitz - t * 4); if (ende) ende.l += t; const z = 1 - 2.4 * t; for (const q of p) { q.l += t; q.vx *= z; q.vy = q.vy * z + 620 * t; q.x += q.vx * t; q.y += q.vy * t; } if (p.length) p = p.filter(q => q.l < q.d); for (const q of ringe) q.l += t * 2.8; if (ringe.length) ringe = ringe.filter(q => q.l < 1); },
      // Grundfarbe über alles, dann der Ruck; danach wird in Weltkoordinaten gemalt
      grund(V, f) { const S = N.sicht(V), g = V.g; V.los(); g.globalAlpha = 1; g.fillStyle = f; g.fillRect(0, 0, V.pw, V.ph); V.welt(); if (ruck) g.translate(Math.sin(uhr * 78) * ruck, Math.cos(uhr * 61) * ruck * .7); return S; },
      teile(V) {
        const g = V.g; for (const q of ringe) { const e = 1 - (1 - q.l) ** 3; g.strokeStyle = q.f; g.lineWidth = q.w * (1 - q.l); g.beginPath(); g.arc(q.x, q.y, q.r * (.35 + .65 * e), 0, 7); g.stroke(); }
        for (const q of p) { const r = q.g * (1 - (q.l / q.d) ** 3), a = q.w + q.dw * q.l, c = Math.cos(a) * r, s = Math.sin(a) * r, k = q.k === 1 ? .3 : .7; g.fillStyle = q.f; g.beginPath(); if (q.k) { g.moveTo(q.x - c + s * k, q.y - s - c * k); g.lineTo(q.x + c + s * k, q.y + s - c * k); g.lineTo(q.x + c - s * k, q.y + s + c * k); g.lineTo(q.x - c - s * k, q.y - s + c * k); } else { g.moveTo(q.x - c + s * .6, q.y - s - c * .6); g.lineTo(q.x + c, q.y + s); g.lineTo(q.x - c - s * .6, q.y - s + c * .6); } g.fill(); }
      },
      // Blitz und Schlussbild liegen über allem und wackeln nicht mit
      oben(V) {
        const g = V.g; if (!blitz && !ende) return; V.los(); if (blitz) { g.globalAlpha = blitz * .5; g.fillStyle = bf; g.fillRect(0, 0, V.pw, V.ph); g.globalAlpha = 1; } if (!ende) return;
        const e = still ? 1 : 1 - (1 - Math.min(1, ende.l / .17)) ** 3, w = V.pw, h = klemm(V.ph * .34, 104, 200), y = V.ph * .46, x = w / 2 - (1 - e) * w * 1.3, f = ende.gut ? C('acc') : C('dunkel'), t = ende.gut ? C('acci') : C('dki'), gr = Math.min(h * .52, w * .13);
        platte(g, x - 14, y + 12, w * 1.3, h, ende.gut ? C('dunkel') : C('acc')); platte(g, x, y, w * 1.3, h, f); satz(V, ende.text, x, y - (ende.unter ? h * .1 : 0), gr, t, { max: w - 50 }); if (ende.unter) satz(V, ende.unter, x, y + h * .32, klemm(h * .15, 16, 26), t, { w: 800, max: w - 50 }); V.welt();
      }
    };
  };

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
          const gr = N.gr(V, p.gr) * 1.2; g.font = `italic 900 ${gr}px ${V.c.schrift('--ui')}`; const b = g.measureText(p.t).width / 2 + 8, x = klemm(p.x, S.l + b, Math.max(S.l + b, S.r - b)); let y = Math.max(S.o + gr, p.y);
          // Neue Meldungen weichen älteren aus: nach oben, am oberen Rand nach unten
          const trifft = y => da.find(q => Math.abs(q.x - x) < q.b + b && Math.abs(q.y - y) < (q.gr + gr) * .65); let q, d = -1;
          for (let i = 0; i < 8 && (q = trifft(y)); i++) { let n = q.y + d * (q.gr + gr) * .66; if (n < S.o + gr) { d = 1; n = q.y + (q.gr + gr) * .66; } y = n; }
          p.y = y; da.push({ x, y, b, gr }); g.globalAlpha = Math.min(1, p.l * 3); const auf = ctx.reduced ? 1 : 1 + Math.max(0, p.l - .82) * 3.2; satz(V, p.t, x, y, gr * auf, C('dki'), { rand: C('dunkel') });
        }
        g.globalAlpha = 1;
      }
    };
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
  const hupf = (ctx, k) => CK.fx.pop($(`[data-${k}]`, ctx.el), 2);
  // Bühne bis an den Fensterrand, unten schließt eine dunkle Leiste ab
  const VIER = ':is(.g-kletterwand,.g-leuchtturm,.g-kristallfall,.g-haken)';
  CK.css(`
  .play>.stage:has(>${VIER}){margin-inline:calc(var(--pad)*-1)}${VIER} .nx-spiel{border-radius:0;background:var(--bg)}.stage>${VIER} .hud{margin-inline:calc(var(--pad) - 14px) 6px}
  .play:has(>.stage>${VIER})>.foot{margin-inline:calc(var(--pad)*-1);padding:8px var(--pad);background:var(--dunkel);color:#fff;opacity:1}.play:has(>.stage>${VIER})>.foot kbd{background:#ffffff33}
  @media(max-width:900px){.stage>${VIER} .hud{margin-inline:3px}}@media(max-height:480px) and (orientation:landscape){.stage>${VIER} .hud{margin-bottom:0}}
  @media(max-width:480px){.stage>:is(.g-kristallfall,.g-haken) .hud>div:has(>b:first-child){display:grid;gap:1px;align-content:center;justify-items:start}.stage>:is(.g-kristallfall,.g-haken) .hud>div>b:first-child{font-size:22px}}
  .nx-los .nx-auf{font-size:15px;color:var(--mute)}.nx-los .nx-auf b{font-weight:800;color:var(--ink);margin-right:.35em}
  .nx-auftr h3{margin-bottom:6px}.nx-auftr h3 small{font-weight:800;color:var(--mute);margin-left:.4em}
  .nx-auftr ul{list-style:none;margin:0;padding:0}
  .nx-auftr li{display:flex;align-items:baseline;gap:11px;padding:9px 0;border-top:1px solid var(--line);font-size:15px;color:var(--mute)}
  .nx-auftr li span{flex:1}.nx-auftr li b{font-size:14px;font-weight:800}
  .nx-auftr li i{flex:none;width:9px;height:9px;border:1px solid var(--mute)}
  .nx-auftr li.ja{color:var(--ink)}.nx-auftr li.ja b{color:var(--acct)}.nx-auftr li.ja i{border-color:var(--acc);background:var(--acc)}
  .nx-hud b.knapp{color:var(--acct)}
  .nx-mo{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;margin:0 12px 0 8px}.nx-mo b{width:9px;height:9px;background:currentColor;transform:skewX(var(--s))}.nx-mo b.l{width:25px}
  .nx-auftr h3+ul+h3,.nx-auftr p+h3{margin-top:20px}`);

  /* ================= Aufstieg: die Fläche steigt von unten nach ================= */
  const I_KLETTER = '<circle cx="14" cy="10" r="5"/><circle cx="34" cy="10" r="5"/><circle cx="24" cy="25" r="5"/><path d="M26.500 20.500l5-6M4 39h40M10 44h28"/>';
  CK.game({
    id: 'kletterwand', key: '', name: T('Aufstieg', 'Ascent'), group: 'type', desc: T('Buchstabe für Buchstabe nach oben', 'Letter by letter to the top'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tipp einen Buchstaben der nächsten Reihe, um aufzusteigen, bevor dich die Kante von unten einholt. Griffe mit zwei Buchstaben geben mehr Punkte, durchgestrichene kosten Zeit. Am Handy tippst du die Griffe an.', 'Type a letter from the next row to climb before the edge from below catches you. Holds with two letters score more, crossed-out ones cost time. On a phone you tap the holds.'),
    icon: I_KLETTER, isNew: true, tags: ['buchstaben', 'tempo', 'arcade', 'letters'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 700), unit: T('Punkte', 'points'), limit: [0, 40000],
    mount(ctx) {
      const K = { leicht: { v: .5, k: .016, max: 2, igel: 0, abc: 'asdfjklewionrt', kombi: .3 }, mittel: { v: .65, k: .022, max: 2, igel: .22, abc: 'abcdefghijklmnoprstuvwz', kombi: .42 }, schwer: { v: 1, k: .034, max: 3, igel: .4, abc: 'abcdefghijklmnopqrstuvwxyz', kombi: .55 } }[ctx.opts.stufe], RH = 62;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Höhe', 'Height')], ['x', '×1', T('Serie', 'Streak')]], T('Tippe die Buchstaben der nächsten Reihe', 'Type the letters of the next row'));
      const set = N.setzer(ctx), F = N.rufe(ctx), W = wucht(ctx), auf = N.auftrag(ctx, [
        ['h40', T('Klettere 40 m hoch', 'Climb 40 m'), w => w.m >= 40], ['p5', T('Nimm 5 Doppelgriffe in einer Runde', 'Take 5 double holds in one round'), w => w.perlen >= 5], ['s30', T('30 Griffe ohne Fehler', '30 holds without a mistake'), w => w.serie >= 30],
        ['v1', T('Nimm einen Aufzug', 'Take a lift'), w => w.moewe > 0], ['p20', T('Nimm 20 Doppelgriffe in einer Runde', 'Take 20 double holds in one round'), w => w.perlen >= 20], ['h120', T('Klettere 120 m hoch', 'Climb 120 m'), w => w.m >= 120]]);
      let z = 'start', zeit = 0, reihe = 0, flut = -2.6, schub = 0, naechsteWelle = 17, warnung = 0, punkte = 0, serie = 0, maxS = 0, perlen = 0, moewe = 0, fehler = 0, griffe = 0, sperre = 0, cam = -.7, buf = '', ziel = null, flug = 0, von = [0, 0], sprung = 1, LW, LH, B, land = 0, wackel = 0, multP = 0, hoeheP = 0;
      // Rekordhöhe je Stufe, unabhängig von den Punkten
      const f0 = ctx.data.hoch, hoch = ctx.data.hoch = f0 && typeof f0 === 'object' && !Array.isArray(f0) ? f0 : {}, rek = hoch[ctx.opts.stufe] > 0 ? Math.round(+hoch[ctx.opts.stufe]) : 0;
      const ueber = () => { if (rek && reihe === rek + 1) { F.text(LW / 2, LH * .36, T('Höher als dein Rekord', 'Higher than your record'), 24); N.ton(N.leiter(12), .3, 'sine', .22, N.leiter(14)); hupf(ctx, 'm'); } };
      // Wo der Würfel gerade zu sehen ist: ein neuer Griff startet von dort, auch mitten im Sprung
      const wo = () => { const e = 1 - (1 - sprung) ** 2; return [von[0] + (px(jetzt) - von[0]) * e, von[1] + (reihe - von[1]) * e]; };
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
      const GRIFF = [0, 66, 92, 116];
      const zeichne = V => {
        const g = V.g, ink = C('ink'), dk = C('dunkel'), acc = C('acc'), bg = C('bg'), S = W.grund(V, bg), b = S.r - S.l, wy = py(flut) + 6, e = 1 - (1 - sprung) ** 2, kx = von[0] + (px(jetzt) - von[0]) * e, ky = py(von[1] + (reihe - von[1]) * e, jetzt) - Math.sin(Math.PI * sprung) * 26, i1 = Math.ceil(cam + LH / RH + 1), rot = wahl(dk, B5(1), C('dki')), rand = (b - B) / 2;
        // Wand: breite Schrägen, die langsamer mitlaufen, und alle 10 m eine Marke
        { const p = RH * 7, st = b * .22, v = (((cam * RH * .55) % p) + p) % p; g.fillStyle = CK.mix(bg, C('deep'), .5); g.beginPath(); for (let y = S.o - p + v; y < S.u + st + p; y += p) { g.moveTo(S.l - 20, y); g.lineTo(S.r + 20, y - st); g.lineTo(S.r + 20, y - st + p * .45); g.lineTo(S.l - 20, y + p * .45); } g.fill(); }
        for (let i = Math.max(0, Math.floor((cam - 2) / 10) * 10); i <= i1; i += 10) if (i) { const y = py(i) + RH / 2; g.fillStyle = C('deep'); g.fillRect(S.l - 20, y - 2, b + 40, 4); if (rand < 130) satz(V, num(i) + ' m', S.l + 8, y - 13, N.gr(V, 17), C('mute'), { al: 'left' }); }
        if (rek && Math.abs(rek + 1 - cam) < i1) { const y = py(rek + 1) + RH / 2, gr = N.gr(V, 17), neu = reihe > rek, rb = gr * 8.5; platte(g, S.l + b / 2, y, b + 60, 6, dk, 0); platte(g, S.r - rb / 2 + 6, y - gr * .9, rb, gr * 1.7, neu ? acc : dk); satz(V, T(`Rekord ${num(rek)} m`, `Record ${num(rek)} m`), S.r - rb / 2, y - gr * .9, gr, neu ? C('acci') : C('dki'), { max: rb - 20 }); }
        // Außen groß: Höhe und Serie
        if (rand >= 130) {
          const m = mult(), L = S.l + rand * .47, R = S.r - rand * .47, y = LH * .4, f = m > 1 ? wahl(bg, C('zwei'), ink) : ink; satz(V, num(reihe), L, y, 104 * (1 + hoeheP * .1), ink, { max: rand - 40 }); satz(V, T('Meter', 'metres'), L, y + 64, 22, ink, { w: 800 }); satz(V, '×' + m, R, y, 104 * (1 + multP * .5), f, { max: rand - 40 });
          const n = m > 3 ? 15 : serie % 15; for (let i = 0; i < 15; i++) platte(g, R + (i % 5 - 2) * 25, y + 62 + Math.floor(i / 5) * 17, 21, 12, i < n ? f : C('deep'));
        }
        // Der eigene Weg bleibt als Band stehen
        { g.strokeStyle = acc; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); let k = 0; for (let i = Math.max(0, reihe - 6); i < reihe; i++) { const q = reihen[i].find(q => q.ja) || reihen[i][0]; k++ ? g.lineTo(px(q), py(i, q)) : g.moveTo(px(q), py(i, q)); } if (k) { g.lineTo(kx, ky); g.stroke(); } }
        for (let i = Math.min(reihen.length - 1, i1); i >= Math.max(0, reihe - 6); i--) { const r = reihen[i]; for (const q of r) {
          const dran = i === reihe + 1, an = q === ziel, y = py(i, q), x = px(q) + (dran && wackel > 0 && !ctx.reduced ? Math.sin(wackel * 60) * wackel * 22 : 0); if (y < S.o - 40 || y > S.u + 40) continue; let eng = 999; for (const o of r) if (o !== q) eng = Math.min(eng, Math.abs(px(o) - px(q)));
          const h = dran ? 52 : 40, w = Math.min((i ? GRIFF[q.t.length] : 120) * (dran ? 1 : .82), eng - h * .16 - 4);
          if (i <= reihe) { platte(g, x, y, w, h, q.ja || !i ? acc : C('deep')); continue; }
          // Weiß: ein Buchstabe. Zweite Farbe: Doppelgriff, je Buchstabe ein Stück. Akzent mit Pfeil: Aufzug. Dunkel und durchgestrichen: gesperrt.
          const perle = q.art === 'perle', lift = q.art === 'moewe', igel = q.art === 'igel', n = q.t.length, F0 = igel ? dk : !dran ? C('deep') : lift ? acc : perle ? C('zwei') : hell(), F1 = igel ? C('dki') : !dran ? (perle ? wahl(C('deep'), C('zwei'), ink) : ink) : lift ? C('acci') : perle ? C('bi') : bg, gr = Math.min(dran ? 38 : 25, (w - 8) / n / .74), tw = w / n;
          if (dran) platte(g, x - 6, y + 6, w, h, dk);
          if (igel) { platte(g, x, y, w, h, dk); kante(g, x, y, w - 3, h - 3, rot, dran ? 4 : 2.5); }
          for (let k = 0; k < n; k++) { const X = x + (k - (n - 1) / 2) * tw, ja = an && k < buf.length; if (!igel) platte(g, X, y, tw - (n > 1 ? 3 : 0), h, ja ? dk : F0); satz(V, q.t[k].toUpperCase(), X, y, gr, ja ? C('dki') : F1); } if (igel) N.strich(g, rot, dran ? 5 : 3, [x - w / 2 + 5, y + h / 2 - 7], [x + w / 2 - 5, y - h / 2 + 7]);
          if (lift) { const p = ctx.reduced ? 0 : Math.sin(zeit * 9) * 3; for (const k of dran ? [0, 9] : [0]) N.strich(g, wahl(bg, acc, ink), 5, [x - 13, y - h / 2 - 5 - k + p], [x, y - h / 2 - 14 - k + p], [x + 13, y - h / 2 - 5 - k + p]); }
        } }
        // Du: ein Würfel, dreht sich im Sprung und staucht sich beim Landen
        if (z !== 'ende') { const l = ctx.reduced ? 0 : Math.max(0, land), sx = 1 + l * .45, sy = 1 - l * .4; if (!ctx.reduced && sprung < .9) for (let k = 3; k; k--) { const q = Math.max(0, sprung - k * .1), E = 1 - (1 - q) ** 2; g.globalAlpha = .5 - k * .12; platte(g, von[0] + (px(jetzt) - von[0]) * E, py(von[1] + (reihe - von[1]) * E, jetzt) - Math.sin(Math.PI * q) * 26, 26, 26, ink, 0); } g.globalAlpha = 1; g.save(); g.translate(kx, ky + l * 5); g.rotate(ctx.reduced ? 0 : e * Math.PI / 2); g.scale(sprung < 1 ? 1 : sy, sprung < 1 ? 1 : sx); platte(g, 0, 0, 38, 38, dk, 0); platte(g, 0, 0, 29, 29, sperre > 0 ? rot : C('dki'), 0); g.restore(); }
        // Die Kante: dunkle Zacken mit greller Schneide
        { const n = 26, zl = b / n, a = warnung > 0 ? 26 : 15, v = ctx.reduced ? 0 : (zeit * 34) % (zl * 2), pf = () => { g.beginPath(); for (let i = -2; i <= n + 2; i++) g.lineTo(S.l + i * zl + v, wy + (i & 1 ? 0 : -a)); }; pf(); g.lineTo(S.r + 90, Math.max(S.u, wy) + 40); g.lineTo(S.l - 90, Math.max(S.u, wy) + 40); g.closePath(); g.fillStyle = dk; g.fill(); pf(); g.strokeStyle = wahl(bg, B5(1), C('err'), ink); g.lineWidth = warnung > 0 ? 11 : 6; g.lineJoin = 'miter'; g.stroke(); }
        W.teile(V); F.draw(V); if (warnung > 0 && z === 'spiel') { const gr = N.gr(V, 24); platte(g, LW / 2, S.o + 30, gr * 11, gr * 1.9, dk); satz(V, T('Schub von unten', 'Surge from below'), LW / 2, S.o + 30, gr, C('dki')); } W.oben(V);
      };
      const mass = V => { V.flaeche(250000, .66, 1.95); LW = V.lw; LH = V.lh; B = Math.min(LW - 24, 430); }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); von = [px(jetzt), 0];
      const melde = () => { const r = reihen[reihe + 1] || [], q = ziel || r.find(q => q.art === 'perle' || q.art === 'moewe') || r.find(q => q.art === 'norm'), i = r.find(q => q.art === 'igel'); N.daten(feld, { zustand: z, frei: sperre > 0 ? 0 : 1, taste: q ? q.t[ziel ? buf.length : 0] : '', kurz: (r.find(q => q.art === 'norm') || { t: '' }).t, igel: i ? i.t : '', reihe, vorsprung: (reihe - flut).toFixed(1), punkte }); };
      const patzer = (igel, q) => { fehler++; serie = 0; buf = ''; ziel = null; sperre = igel ? .75 : .28; wackel = .3; W.ruck(igel ? 9 : 5); if (igel) W.splitter(px(q), py(reihe + 1, q), 14, [B5(1), C('dki')]); schub += igel ? .9 : .3; ctx.sound('error'); set('x', '×1'); if (igel) { F.text(px(q), py(reihe + 1, q) - 40, T('Gesperrt', 'Blocked'), 16); } };
      const greif = q => {
        const m0 = mult(), x = px(q), y = py(reihe + 1, q); von = wo(); sprung = 0; jetzt = q; q.ja = true; hoeheP = 1; reihe++; griffe++; W.splitter(x, y, q.t.length > 1 ? 16 : 7, [q.art === 'perle' ? C('zwei') : hell(), C('acc')], q.t.length > 1 ? 1.1 : .75); W.ruck(q.t.length > 1 ? 4.5 : 2.2); serie++; maxS = Math.max(maxS, serie); buf = ''; ziel = null; let p = 2 * mult();
        if (q.art === 'perle') { perlen++; p = 6 * q.t.length * mult(); F.text(x + 62, y + 4, '+' + p, 18); N.ton(N.leiter(9), .2, 'sine', .25, N.leiter(12)); }
        if (q.art === 'moewe') { moewe++; p = 25 * mult(); flug = 5; W.ruck(8); F.text(x + 74, y + 4, T('Aufzug', 'Lift'), 18); ctx.sound('win'); }
        punkte += p; ctx.sound('combo', 1 + serie % 15); set('p', num(punkte)); set('m', num(reihe) + ' m'); set('x', '×' + mult()); if (mult() > m0) { multP = 1; hupf(ctx, 'x'); W.ruck(6); F.text(LW / 2, LH * .3, '×' + mult(), 40); } ueber(); bau();
      };
      const tippe = b => {
        if (z !== 'spiel' || sperre > 0 || flug > 0) return; const r = reihen[reihe + 1];
        if (!ziel) { const q = r.find(q => q.t[0] === b); if (!q) return patzer(false); if (q.art === 'igel') return patzer(true, q); ziel = q; buf = b; } else if (ziel.t[buf.length] === b) buf += b; else return patzer(false);
        if (buf === ziel.t) greif(ziel); else CK.sound('key');
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; sperre -= t; { const a = sprung; sprung = Math.min(1, sprung + t * 8); if (a < 1 && sprung >= 1) land = 1; else land -= t * 7; } F.step(t); W.step(t); warnung -= t; wackel -= t; multP = Math.max(0, multP - t * 3); hoeheP = Math.max(0, hoeheP - t * 6);
        if (z === 'spiel') {
          if (flug > 0 && sprung >= 1) { flug--; const r = reihen[reihe + 1], q = r.find(q => q.art !== 'igel'); von = wo(); sprung = 0; jetzt = q; q.ja = true; W.splitter(px(q), py(reihe + 1, q), 6, [C('acc')], .7); reihe++; ueber(); punkte += 2 * mult(); set('p', num(punkte)); set('m', num(reihe) + ' m'); bau(); }
          const v = K.v + K.k * zeit, s = Math.min(schub, t * 2.2); schub -= s; flut += v * t + s; if (reihe - flut > 3.6) flut += (reihe - 3.6 - flut) * Math.min(1, t * 1.6);
          if (zeit > naechsteWelle) { naechsteWelle = zeit + 18; warnung = 1.5; N.puff(1.4, .3, 500); ctx.after(() => { schub += 1.3; }, 1500); }
          if (flut > reihe + .15) { z = 'ende'; ctx.sound('error'); N.puff(.8, .4, 900); W.splitter(px(jetzt), py(reihe, jetzt), 44, [C('dki'), C('acc'), B5(1)], 1.7); W.ruck(18); W.blitz(B5(1)); W.schluss(T('Eingeholt', 'Caught'), rek && reihe > rek ? T(`bei ${num(reihe)} m, neue Rekordhöhe`, `at ${num(reihe)} m, a new record height`) : T(`bei ${num(reihe)} m`, `at ${num(reihe)} m`)); if (reihe > rek && !CK.cur.play?.frei) { hoch[ctx.opts.stufe] = reihe; ctx.save(); } ctx.after(() => ctx.finish({ score: punkte, note: rek && reihe > rek ? T(`Neue Rekordhöhe, vorher ${num(rek)} m.`, `New record height, was ${num(rek)} m.`) : '', extra: auf.nach({ m: reihe, perlen, serie: maxS, moewe }), facts: [[T('Höhe', 'Height'), num(reihe) + ' m'], [T('Doppelgriffe', 'Double holds'), num(perlen)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Griffe pro Minute', 'Holds per minute'), num(griffe / Math.max(1, zeit) * 60)], [T('Fehler', 'Mistakes'), num(fehler)], ...(rek ? [[T('Rekordhöhe', 'Record height'), num(Math.max(rek, reihe)) + ' m']] : [])] }), 1100); }
        }
        { const alt = cam; cam += (Math.max(reihe - .7, -.7) - cam) * (1 - Math.exp(-7 * t)); F.schieb(0, (cam - alt) * RH); W.schieb(0, (cam - alt) * RH); } melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_KLETTER, text: N.isTouch() ? T('Tippe die Griffe der nächsten Reihe an. Zwei Buchstaben heißt zweimal tippen.', 'Tap the holds in the next row. Two letters means two taps.') : T('Tippe die Buchstaben der nächsten Reihe, bevor dich die Kante einholt.', 'Type the letters of the next row before the edge catches you.'), fn() {
        z = 'spiel'; ctx.frame(schritt);
        ctx.on(document, 'keydown', e => { if (!frei(e) || e.repeat) return; if (e.key === 'Backspace') { buf = ''; ziel = null; return; } if (e.key === ' ') return e.preventDefault(); const b = e.key.toLowerCase(); if (/^[a-z]$/.test(b)) { e.preventDefault(); tippe(b); } });
        ctx.on(feld, 'pointerdown', e => {
          if (e.pointerType === 'mouse') { if (performance.now() - (feld._hin || 0) < 1500) return; feld._hin = performance.now(); F.text(LW / 2, N.sicht(V).u - 18, T('Mit der Tastatur tippen', 'Use the keyboard'), 18); return; } const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s, y = (e.clientY - r.top - V.oy) / V.s; let best = null, d0 = 62;
          for (const q of reihen[reihe + 1]) { const d = Math.hypot(px(q) - x, py(reihe + 1, q) - y); if (d < d0) { d0 = d; best = q; } } if (!best) return; if (ziel && best !== ziel) { ziel = null; buf = ''; } tippe(best.t[ziel ? buf.length : 0]);
        });
      } }); auf.vor(feld);
    }
  });

  /* ================= Morse ================= */
  const I_LEUCHT = '<path d="M6 8v32"/><path d="M14 16h4M24 16h12M14 32h12M32 32h4"/><path d="M14 24h28" stroke-dasharray="1 5"/>';
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
  const mo = c => `<span class="nx-mo" role="img" aria-label="${[...c].map(q => q === '.' ? T('kurz', 'short') : T('lang', 'long')).join(' ')}">${[...c].map(q => q === '.' ? '<b></b>' : '<b class="l"></b>').join('')}</span>`;
  CK.game({
    id: 'leuchtturm', key: '', name: T('Morse', 'Morse'), group: 'type', desc: T('Signale mit einer Taste beantworten', 'Answer signals with one key'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jedes Signal trägt einen Buchstaben. Morse ihn mit einer Taste, bevor er links ankommt: kurz drücken ist ein Punkt, halten ein Strich. Nach 75 Sekunden ist es geschafft.', 'Every signal carries a letter. Send it in Morse with one key before it arrives on the left: a short press is a dot, holding is a dash. Last 75 seconds.'),
    icon: I_LEUCHT, isNew: true, tags: ['morsen', 'buchstaben', 'rhythmus', 'morse'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1000, 1200, 1200), unit: T('Punkte', 'points'), limit: [0, 12000],
    mount(ctx) {
      const K = { leicht: { t0: 15, t1: 10, i0: 4.2, i1: 2.3, abc: 'etaimnosurdkgw', h: 4, zeig: 9 }, mittel: { t0: 13, t1: 8, i0: 3.4, i1: 1.75, abc: 'etaimnosurdkgwhlfbvc', h: 3, zeig: 9 }, schwer: { t0: 12, t1: 7, i0: 3, i1: 1.5, abc: 'aimnosurdkgwhlfbvcpxqyjz', h: 3, zeig: 2 } }[ctx.opts.stufe], NACHT = 75, STRICH = .19;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['l', K.h, T('Leben', 'Lives')], ['x', '×1', T('Serie', 'Streak')], ['z', '', T('noch', 'left')]], T('Morse: Leertaste kurz für Punkt, halten für Strich', 'Morse: tap space for a dot, hold for a dash'));
      const set = N.setzer(ctx), F = N.rufe(ctx), W = wucht(ctx), auf = N.auftrag(ctx, [
        ['g10', T('Beantworte 10 Signale', 'Answer 10 signals'), w => w.gut >= 10], ['s8', T('8 Signale in Folge ohne Fehler', '8 signals in a row without a mistake'), w => w.serie >= 8], ['fr', T('Beantworte ein Dreiersignal', 'Answer a triple signal'), w => w.fracht > 0],
        ['mo', T('Halte bis zum Ende durch', 'Last until the end'), w => w.morgen], ['vl', T('Erreiche das Ende mit allen Leben', 'Reach the end with every life left'), w => w.voll], ['g35', T('Beantworte 35 Signale', 'Answer 35 signals'), w => w.gut >= 35]]);
      let z = 'start', zeit = 0, schiffe = [], leben = K.h, punkte = 0, serie = 0, maxS = 0, gut = 0, fracht = 0, fehler = 0, buf = '', druck = 0, druckAb = 0, lang = false, runter = false, ruhe = 0, naechst = .4, nr = 0, rot = 0, wetter = 11, kennt = {}, LW, LH, rotB = [0, 0, 0], strahl = [0, 0, 0], strahlX = [0, 0, 0], tief2 = 0, multP = 0, tipp = '';
      // Je Buchstabe: n richtig, f falsch, w verpasst. Die schwierigen merkt sich ctx.data.ueb bis sie einmal fehlerfrei klappen.
      const stat = {}, notiz = (b, k) => { (stat[b] = stat[b] || { n: 0, f: 0, w: 0 })[k]++; }, u0 = ctx.data.ueb, ueb = ctx.data.ueb = u0 && typeof u0 === 'object' && !Array.isArray(u0) ? u0 : {}, schwer = Object.keys(ueb).filter(b => MORSE[b]).sort((a, b) => ueb[b] - ueb[a]).slice(0, 4);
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
      const zeichen = (g, x, y, cd, gr, bis, f, fan = f) => [...cd].forEach((q, i) => { const b = q === '.' ? gr : gr * 3; platte(g, x + b / 2, y, b, gr, i < bis ? fan : f); x += b + gr * .7; });
      // Ein Signal ist eine Platte: Buchstabe oben, sein Zeichen darunter. Die linke Kante läuft auf die Grenze zu.
      const signal = (V, s) => {
        if (s.weg) return; const g = V.g, eng = LW < 480, an = s === ziel(), k = (eng ? 1.12 : 1) * (an ? 1.1 : 1), y = bahnY(s.b), H = 58 * k, zg = zeigt(s), cd = code(s), zb = zg ? breite(cd, 9 * k) : 0; let x = sx(s) - 20 * bahnS();
        for (let i = s.i; i < s.wort.length; i++) {
          const dran = i === s.i, w = dran ? Math.max(48 * k, zb + 20 * k) : 38, h = dran ? H : 42, f = !dran ? C('dunkel') : an ? C('acc') : s.gross ? C('zwei') : hell(), t = !dran ? C('dki') : an ? C('acci') : s.gross ? C('bi') : C('bg'), m = x + w / 2; platte(g, m - 5, y + 5, w, h, C('dunkel')); platte(g, m, y, w, h, f); if (dran && s.t > .8) kante(g, m, y, w + 5, h + 5, B5(1), 5); if (!dran) kante(g, m, y, w - 3, h - 3, C('zwei'), 3);
          satz(V, s.wort[i].toUpperCase(), dran ? x + 26 * k : m, y - (dran ? 9 * k : 0), dran ? 37 * k : 26, t); if (dran) { if (zg) zeichen(g, x + 9 * k, y + 19 * k, cd, 9 * k, an ? buf.length : 0, an ? CK.mix(f, t, .35) : t, t); else satz(V, '?', x + w - 12 * k, y + 17 * k, 18 * k, t); } x += w + 5;
        }
      };
      const passt = b => schiffe.filter(s => !s.weg && code(s).startsWith(b)).sort((a, b) => b.t - a.t), ziel = () => buf ? passt(buf)[0] : null;
      const zeichne = V => {
        const g = V.g, ink = C('ink'), dk = C('dunkel'), acc = C('acc'), bg = C('bg'), S = W.grund(V, bg), zi = ziel(), ex = EX(), eng = LW < 480, lb = S.r - ex, bh = eng ? 92 : 62, y0 = bahnY(0) - bh / 2, y1 = bahnY(2) + bh / 2;
        streifen(g, S, CK.mix(bg, C('deep'), .55), 190, zeit * -14, .45);
        // Drei Bahnen; die Bahn des gewählten Signals leuchtet beim Drücken, eine durchbrochene wird rot
        for (const b of [0, 1, 2]) { const y = bahnY(b); platte(g, ex + lb / 2 + 20, y, lb + 60, bh, rotB[b] > 0 ? CK.mix(C('deep'), B5(1), Math.min(1, rotB[b] * 2)) : C('deep'), 0); if (runter && zi && zi.b === b) { g.fillStyle = acc; g.fillRect(ex, y - 5, sx(zi) - ex, 10); } if (strahl[b] > 0) { const h = bh * strahl[b]; g.fillStyle = acc; g.fillRect(ex, y - h / 2, strahlX[b] - ex, h); } }
        g.strokeStyle = CK.mix(C('deep'), bg, .8); g.lineWidth = 9; g.lineJoin = 'miter'; g.beginPath(); { const v = ctx.reduced ? 0 : zeit * 34 % 92, k = bh * .2; for (const b of [0, 1, 2]) for (let x = ex + 60 - v + b * 30; x < S.r + 40; x += 92) if (x > ex + 4) { const y = bahnY(b); g.moveTo(x + k, y - k); g.lineTo(x, y); g.lineTo(x + k, y + k); } } g.stroke();
        // Grenze links: dunkle Wand mit einer Platte je Leben
        const wb = ex - S.l, l = (y1 - y0) / K.h; g.fillStyle = dk; g.fillRect(S.l - 30, S.o - 30, wb + 24, S.u - S.o + 60); g.fillStyle = acc === ink ? C('zwei') : acc; g.fillRect(ex - 8, S.o - 30, 8, S.u - S.o + 60);
        for (let i = 0; i < K.h; i++) platte(g, S.l + (wb - 8) / 2, y1 - (i + .5) * l, (wb - 8) * .6, l - 14, i < leben ? wahl(dk, C('zwei'), C('dki')) : tief(1), .1);
        for (const s of schiffe) signal(V, s);
        // Taste: sinkt beim Drücken und füllt sich, die Mitte ist die Grenze zwischen Punkt und Strich
        const b = eng ? LW * .78 : Math.min(230, LW * .36), kh = eng ? 58 : 36, kx = eng ? LW / 2 : LW / 2 - b / 2 - 14, ky = Math.min(LH - kh / 2 - 13, (y1 + LH) / 2 + (eng ? 22 : 2)) + tief2 * 5, q = klemm(druck / STRICH / 2, 0, 1), gr = N.gr(V, eng ? 18 : 15), cd = buf + (runter && !lang ? '.' : ''), kf = C('zwei'), kt = C('bi'), hy = eng ? (y1 + ky - kh / 2) / 2 : ky;
        platte(g, kx - 2, ky + 9 - tief2 * 5, b, kh, dk); platte(g, kx, ky, b, kh, kf); if (runter) { g.save(); pfad(g, kx, ky, b, kh, .16); g.clip(); g.fillStyle = acc; g.fillRect(kx - b / 2 - 6, ky - kh / 2, Math.max((b + 12) * q, 16), kh); g.restore(); } const kz = runter ? C('acci') : kt; platte(g, kx, ky, 4, kh, dk);
        platte(g, kx - b * .25, ky, kh * .36, kh * .36, runter && !lang ? kz : kt); platte(g, kx + b * .25, ky, kh * 1.1, kh * .36, lang && runter ? kz : kt);
        if (cd) { const zg = eng ? 20 : 17; zeichen(g, eng ? LW / 2 - breite(cd, zg) / 2 : LW / 2 + 22, hy, cd, zg, buf.length, ink);
          // Pause läuft: im Akzent zählt der Buchstabe gleich, leise wird die Eingabe gleich verworfen
          if (!runter && buf && z === 'spiel') { const ganz = passt(buf).some(s => code(s) === buf), k = klemm(1 - ruhe / (ganz ? .55 : 1.8), 0, 1), L = eng ? LW / 2 - 60 : LW / 2 + 22; if (k > 0) platte(g, L + 60 * k, hy + zg + 1, 120 * k, 6, ganz ? wahl(bg, acc, ink) : C('mute')); } }
        else if (rot > 0 && tipp) { const zg = eng ? 18 : 15, L = eng ? LW / 2 - breite(MORSE[tipp], zg) / 2 - 16 : LW / 2 + 22; satz(V, tipp.toUpperCase(), L, hy, zg * 2, ink, { al: 'left' }); zeichen(g, L + zg * 2.6, hy, MORSE[tipp], zg, 0, ink); }
        else if (rot > 0) satz(V, T('Passt zu keinem Signal', 'Matches no signal'), eng ? LW / 2 : LW / 2 + 16, hy, gr * 1.1, ink, { al: eng ? 'center' : 'left' });
        else if (eng) satz(V, T('kurz: Punkt, halten: Strich', 'short: dot, hold: dash'), LW / 2, hy, gr, ink, { w: 800, max: LW - 20 }); else { satz(V, T('kurz: Punkt', 'short: dot'), LW / 2 + 16, hy - gr * .68, gr, ink, { al: 'left', w: 800 }); satz(V, T('halten: Strich', 'hold: dash'), LW / 2 + 16, hy + gr * .68, gr, ink, { al: 'left', w: 800 }); }
        if (!eng) { const m = mult(), n = m > 3 ? 6 : serie % 6, f = m > 1 ? wahl(bg, acc, ink) : ink; satz(V, '×' + m, S.r - 24, ky, 42 * (1 + multP * .5), f, { al: 'right' }); for (let i = 0; i < 6; i++) platte(g, S.r - 172 + i * 15, ky, 11, 24, i < n ? f : dk); }
        W.teile(V); F.draw(V); W.oben(V);
      };
      const mass = V => { V.flaeche(215000, .74, 2.6); LW = V.lw; LH = V.lh; V.welt(); const S = N.sicht(V); RA = S.r; LI = S.l; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const melde = () => { const s = ziel() || schiffe.filter(s => !s.weg).sort((a, b) => b.t - a.t)[0]; N.daten(feld, { zustand: z, code: s ? code(s) : '', getippt: buf, schiff: s ? s.nr + '.' + s.i : '', schiffe: schiffe.filter(s => !s.weg).length, leben, punkte }); };
      const fertig = s => {
        const b = s.wort[s.i], m0 = mult(); kennt[b] = (kennt[b] || 0) + 1; notiz(b, 'n'); const x = sx(s), y = bahnY(s.b) - 40, l = code(s).length; let p = (6 + 3 * l + Math.round(8 * (1 - s.t))) * mult(); buf = ''; s.i++; ctx.sound('combo', 1 + serie % 15); strahl[s.b] = 1; strahlX[s.b] = x; W.splitter(x + 14, bahnY(s.b), s.i >= s.wort.length ? 18 : 9, [C('acc'), s.gross ? C('zwei') : hell()], 1.1); W.ring(x + 14, bahnY(s.b), 58, C('acc'), 9); W.ruck(s.gross ? 6 : 3);
        if (s.i >= s.wort.length) { s.i = s.wort.length - 1; s.weg = .001; s.gut = true; gut++; serie++; maxS = Math.max(maxS, serie); if (s.gross) { fracht++; p += 40 * mult(); ctx.sound('win'); } N.ton(s.gross ? 131 : 196, .45, 'sawtooth', .1, s.gross ? 131 : 196, .08); }
        punkte += p; set('p', num(punkte)); set('x', '×' + mult()); F.text(x, y, '+' + p, 22); if (mult() > m0) { multP = 1; hupf(ctx, 'x'); F.text(LW / 2, LH * .3, '×' + mult(), 38); }
      };
      // Gemeint war das Signal, zu dem es bis eben noch passte. Sein Zeichen steht nur da, wenn das Feld es auch zeigt.
      const falsch = () => { const s = passt(buf.slice(0, -1))[0]; if (s) notiz(s.wort[s.i], 'f'); tipp = s && zeigt(s) ? s.wort[s.i] : ''; fehler++; serie = 0; buf = ''; rot = tipp ? 1.6 : .9; W.ruck(4); ctx.sound('error'); set('x', '×1'); };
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
        ctx.save(); const l = Object.entries(stat).filter(([, q]) => q.f + q.w).sort((a, b) => b[1].f + b[1].w - a[1].f - a[1].w).slice(0, 5); if (!l.length) return e;
        e.append(h(`<h3>${T('Schwierige Buchstaben', 'Tricky letters')}</h3>`), h(`<ul>${l.map(([b, q]) => `<li><span>${b.toUpperCase()}${mo(MORSE[b])}</span><b>${[q.f && T(`${q.f} falsch`, `${q.f} wrong`), q.w && T(`${q.w} verpasst`, `${q.w} missed`)].filter(Boolean).join(', ')}</b></li>`).join('')}</ul>`)); return e;
      };
      const ende = morgen => { z = 'ende'; runter = false; ton(); melde(); if (morgen) { const p = leben * 50; punkte += p; set('p', num(punkte)); W.schluss(T('Durchgehalten', 'You made it'), T(`${leben} Leben, +${num(p)}`, `${leben} lives, +${num(p)}`), true); W.splitter(LW / 2, LH * .45, 60, [C('dki'), C('zwei'), C('dunkel')], 1.8); ctx.sound('win'); } else W.schluss(T('Durchgebrochen', 'Broken through'), T(`Noch ${num(Math.ceil(NACHT - zeit))} Sekunden bis zum Ende`, `${num(Math.ceil(NACHT - zeit))} seconds short of the end`)); ctx.after(() => ctx.finish({ score: punkte, note: morgen ? T(`Bis zum Ende durchgehalten. ${leben} Leben geben ${num(leben * 50)} Punkte.`, `You lasted to the end. ${leben} lives give ${num(leben * 50)} points.`) : T(`Keine Leben mehr nach ${num(zeit)} von ${NACHT} Sekunden.`, `Out of lives after ${num(zeit)} of ${NACHT} seconds.`), extra: uebung(auf.nach({ gut, serie: maxS, fracht, morgen, voll: morgen && leben === K.h })), facts: [[T('Beantwortete Signale', 'Signals answered'), num(gut)], [T('Dreiersignale', 'Triple signals'), num(fracht)], [T('Längste Serie', 'Longest streak'), num(maxS)], [T('Gelernte Zeichen', 'Letters used'), num(Object.keys(kennt).length)], [T('Zeichen pro Minute', 'Letters per minute'), num(Object.values(stat).reduce((a, q) => a + q.n, 0) / Math.max(1, zeit) * 60)], [T('Fehler', 'Mistakes'), num(fehler)]] }), morgen ? 1600 : 1000); };
      const schritt = dt => {
        const t = dt / 1000; if (z === 'spiel') zeit += t; F.step(t); W.step(t); rot -= t; multP = Math.max(0, multP - t * 3); tief2 = runter ? 1 : Math.max(0, tief2 - t * 9); for (let i = 0; i < 3; i++) { rotB[i] -= t; strahl[i] -= t * 5; }
        if (runter) { druck += t; if (!lang && druck >= STRICH) { lang = true; CK.sound('tick'); if (z === 'spiel') symbol('-'); } } else if (buf) { ruhe += t; const p = passt(buf); if (ruhe > .55 && p.some(s => code(s) === buf)) pruefe(true); else if (ruhe > 1.8 || !p.length) { buf = ''; } }
        for (const s of schiffe) { if (s.weg) { s.weg += t; continue; } if (z !== 'spiel') continue; s.t += s.v * t; if (z === 'spiel' && s.t >= 1) { s.weg = .001; leben--; notiz(s.wort[s.i], 'w'); hupf(ctx, 'l'); serie = 0; buf = ''; set('x', '×1'); set('l', leben); ctx.sound('error'); N.puff(.5, .4, 600); rotB[s.b] = .7; W.ruck(leben ? 11 : 18); W.splitter(EX(), bahnY(s.b), leben ? 24 : 46, [hell(), C('zwei'), B5(1)], leben ? 1.2 : 1.7); if (!leben) W.blitz(B5(1)); if (leben <= 0) { ende(false); break; } } }
        schiffe = schiffe.filter(s => s.weg < 1.2);
        if (z === 'spiel') { const f = klemm(zeit / NACHT, 0, 1); naechst -= t; if (naechst <= 0 || (!schiffe.some(s => !s.weg) && naechst > .5 && (naechst = .5))) if (naechst <= 0) naechst = zeit > NACHT - 4 ? 99 : neu() ? K.i0 + (K.i1 - K.i0) * f : .4; if (zeit > wetter) wetter = zeit + zw(9, 16); // würfelt weiter mit, damit gleiche Startzahlen gleiche Runden geben
          set('z', num(Math.max(0, Math.ceil(NACHT - zeit))) + ' s'); if (zeit >= NACHT) ende(true); }
        melde(); zeichne(V);
      };
      zeichne(V); melde(); set('z', NACHT + ' s');
      N.los(ctx, feld, { icon: I_LEUCHT, text: N.isTouch() ? T('Kurz tippen ist ein Punkt, halten ein Strich.', 'A short tap is a dot, holding is a dash.') : T('Leertaste oder Maus: kurz ist ein Punkt, halten ein Strich.', 'Space or mouse: short is a dot, holding is a dash.'), fn() {
        z = 'spiel'; ctx.frame(schritt); ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) ab(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, los); ctx.on(window, 'blur', () => { runter = false; ton(); });
        const ist = e => [' ', 'Enter', 'ArrowDown'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !frei(e)) return; e.preventDefault(); if (!e.repeat) ab(); }); ctx.on(document, 'keyup', e => { if (ist(e)) los(); });
      } }); auf.vor(feld);
      if (schwer.length) $('.nx-los .nx-auf, .nx-los p', feld)?.after(h(`<p class="nx-auf"><b>${T('Zuletzt schwierig', 'Tricky last time')}</b> ${schwer.map(b => `<span style="white-space:nowrap">${b.toUpperCase()}${mo(MORSE[b])}</span>`).join(' ')}</p>`));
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
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['k', K.k, T('Kugeln', 'Balls')], ['g', K.glut, T('rote Ziele', 'red targets')], ['h', '1/3', T('Feld', 'Stage')]], T('Zielen mit Maus, Finger oder Pfeiltasten, schießen mit Loslassen oder Leertaste', 'Aim with mouse, finger or arrow keys, shoot by releasing or with space'));
      const set = N.setzer(ctx), F = N.rufe(ctx), W = wucht(ctx), auf = N.auftrag(ctx, [
        ['t10', T('10 Treffer mit einer Kugel', '10 hits with one ball'), w => w.kette >= 10], ['lo', T('Triff den Fänger', 'Land in the catcher'), w => w.lore > 0], ['bo', T('Zünde 3 Ladungen', 'Set off 3 charges'), w => w.bomben >= 3],
        ['h2', T('Räum das erste Feld', 'Clear the first stage'), w => w.hoehle > 0], ['t25', T('25 Treffer mit einer Kugel', '25 hits with one ball'), w => w.kette >= 25], ['h3', T('Räum alle drei Felder', 'Clear all three stages'), w => w.hoehle > 2]]);
      let z = 'start', zeit = 0, steine = [], baelle = [], kugeln = K.k, hoehle = 0, punkte = 0, schuss = 0, schussP = 0, winkel = .35, taste = 0, loreX = 0, loreD = 1, maxK = 0, loren = 0, bomben = 0, schuesse = 0, warten = 0, lahm = 1, zeigeT = 0, LW, LH, rueck = 0, fang = 0, neuT = 1, schussT = 0, multP = 0, multA = 1, maxP = 0;
      const rest = () => steine.filter(s => s.a === 'glut' && !s.an).length, mult = () => { const q = rest() / K.glut; return q > .7 ? 1 : q > .45 ? 2 : q > .25 ? 3 : q > .1 ? 4 : 5; };
      const uebrig = () => { const n = rest(); return n === 1 ? T('Noch 1 rotes Ziel übrig', '1 red target left') : T(`Noch ${n} rote Ziele übrig`, `${n} red targets left`); };
      // Muster in Anteilen des Feldes: x −1..1, y 0..1
      const MUSTER = [
        () => { const r = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) if (y % 2 === 0 || x < 8) r.push([(x + (y % 2) * .5 - 4) / 4.3, y / 6]); return r; },
        () => { const r = []; for (const [cx, cy, n, q] of [[0, .42, 18, .43], [0, .42, 9, .2], [-.72, .2, 8, .17], [.72, .2, 8, .17], [-.7, .84, 8, .16], [.7, .84, 8, .16]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; r.push([cx + Math.cos(a) * q * .95, cy + Math.sin(a) * q]); } return r; },
        () => { const r = []; for (let b = 0; b < 5; b++) for (let i = 0; i < 12; i++) { const x = -.95 + i / 11 * 1.9; r.push([x, .04 + b * .225 + Math.cos(x * 4.4 + b * 1.4) * .075]); } return r; },
        () => { const r = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { r.push([s * (.12 + i * .15), i * .085]); r.push([s * (.95 - i * .15), .5 + i * .08]); r.push([s * (.93 - i * .05), .06 + i * .07]); } for (let i = 0; i < 9; i++) r.push([(i - 4) * .1, .62 + Math.abs(i - 4) * -.035]); for (let i = 0; i < 7; i++) r.push([(i - 3) * .17, 1]); return r; }
      ]; let folge = null;
      const bau = () => {
        folge = folge || CK.shuffle([0, 1, 2, 3]); const roh = MUSTER[folge[hoehle]](), o = LH * .27, ho = LH * .5, b = Math.min(LW - 46, 620) / 2, ps = []; for (const [x, y] of roh) { const q = { x: LW / 2 + x * b, y: o + y * ho }; if (ps.every(p => Math.hypot(p.x - q.x, p.y - q.y) > PR * 2 + 5)) ps.push(q); }
        steine = CK.shuffle(ps).map((p, i) => ({ ...p, a: i < K.glut ? 'glut' : i < K.glut + 2 + hoehle ? 'bombe' : i < K.glut + 4 + hoehle ? 'stern' : 'blau', an: false, t: 0 })); baelle = []; neuT = 0; set('g', rest()); set('h', hoehle + 1 + '/3');
      };
      const muend = () => [LW / 2 + Math.sin(winkel) * 34, 22 + Math.cos(winkel) * 34];
      const flug = (n, fn) => { const [x, y] = muend(), b = { x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0 }; let treff = 0; for (let i = 0; i < 220; i++) { const s = stoss(b, 1 / 120, true); if (i % 7 === 0) fn(b.x, b.y, i); if (s && ++treff > n) { fn(b.x, b.y, -1); break; } if (b.y > LH * .9 || (n < 0 && i > 34)) break; } };
      // ein kleiner Schritt; gibt den getroffenen Stein zurück
      const stoss = (b, t, probe) => {
        b.vy += G * t; b.x += b.vx * t; b.y += b.vy * t; const wl = Math.max(KR + 4, LW / 2 - 330), wr = LW - wl; if (b.x < wl) { b.x = wl; b.vx = Math.abs(b.vx) * .86; } if (b.x > wr) { b.x = wr; b.vx = -Math.abs(b.vx) * .86; } if (b.y < KR && b.vy < 0) { b.y = KR; b.vy = -b.vy * .7; }
        for (const s of steine) { if (s.weg) continue; const dx = b.x - s.x, dy = b.y - s.y, q = dx * dx + dy * dy, m = PR + KR; if (q >= m * m || !q) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = s.x + nx * m; b.y = s.y + ny * m; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; if (Math.abs(vn) < 40) { b.vx += nx * 26; b.vy += ny * 26; } } return s; } return null;
      };
      // Jede Art hat eine eigene Form und Farbe: rotes Sechseck, gelbes Quadrat, blauer Doppelring, violetter Kreis. Getroffene sind nur noch ein Umriss.
      const FARBE = { glut: 1, bombe: 2, stern: 4, blau: 5 }, ECK = Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU + .26), Math.sin(i / 6 * TAU + .26)]);
      const koerper = (g, s, ein) => {
        const { x, y, an } = s, r = (PR + 1.8) * ein * (an && !ctx.reduced ? 1 + Math.max(0, s.t) * 1.7 : 1), f = B5(FARBE[s.a]), frisch = an && s.t > .12 ? C('dki') : f; if (r < .5) return;
        if (s.a === 'glut') { g.beginPath(); for (const [a, b] of ECK) g.lineTo(x + a * r * 1.06, y + b * r * 1.06); g.closePath(); if (an) { g.strokeStyle = frisch; g.lineWidth = 3.5; g.stroke(); } else { g.fillStyle = f; g.fill(); N.vieleck(g, [[x + ECK[3][0] * r * 1.06, y + ECK[3][1] * r * 1.06], [x + ECK[4][0] * r * 1.06, y + ECK[4][1] * r * 1.06], [x + ECK[5][0] * r * 1.06, y + ECK[5][1] * r * 1.06], [x, y]], heller(f, .4)); } }
        else if (s.a === 'bombe') { if (an) kante(g, x, y, r * 2 - 3, r * 2 - 3, frisch, 3.5, 0); else { platte(g, x, y, r * 2, r * 2, f, 0); N.kreuz(g, x, y, 6 * ein, C('dunkel'), 4.5); } }
        else if (s.a === 'stern') { N.ring(g, x, y, r - 1.5, frisch, 4); if (!an) N.kreis(g, x, y, r * .45, C('dki')); }
        else if (an) N.ring(g, x, y, r - 3, frisch, 3.5); else N.kreis(g, x, y, r - 1.8, f);
      };
      const zeichne = V => {
        const g = V.g, ink = C('ink'), dk = C('dunkel'), ws = C('dki'), bg = C('bg'), S = W.grund(V, bg), wl = Math.max(4, LW / 2 - 337), wr = LW - wl, ly = LH - 20, lb = K.lore * (1 + fang * .16), acc = wahl(dk, C('acc'), C('zwei'), ws), seite = wl - S.l, H = S.u - S.o, frei = z === 'ziel' ? kugeln - 1 : kugeln;
        streifen(g, S, C('deep'), 150, zeit * 12, .5); platte(g, LW / 2 - 12, LH / 2, wr - wl + 26, H + 60, dk, 0); platte(g, LW / 2, LH / 2, wr - wl + 14, H + 60, acc, 0); platte(g, LW / 2, LH / 2, wr - wl, H + 60, tief(.12), 0);
        g.save(); g.beginPath(); g.rect(wl, S.o - 20, wr - wl, H + 40); g.clip(); streifen(g, { l: wl, r: wr, o: S.o, u: S.u }, tief(.38), 210, 40, .5);
        // Treffer dieser Kugel groß hinter dem Feld
        if (schuss > 1 && (z === 'flug' || z === 'pause')) satz(V, num(schuss), LW / 2, LH * .55, Math.min(LH * .72, LW * .62) * (1 + schussT * .08), CK.mix(tief(.5), acc, Math.min(.5, .16 + schuss * .012)));
        if (z === 'ziel') flug(K.vor - 1, (x, y, i) => { if (i < 0) N.ring(g, x, y, KR + 2, ws, 3); else N.kreis(g, x, y, Math.max(1.8, 3.6 - i * .02), ws); });
        steine.forEach((s, i) => { if (!s.weg) koerper(g, s, ctx.reduced ? 1 : klemm(neuT * 5 - i * .035, 0, 1)); });
        // Fänger
        N.vieleck(g, [[loreX - lb / 2 - 6, ly - 13], [loreX + lb / 2 + 6, ly - 13], [loreX + lb / 2 - 7, ly + 22], [loreX - lb / 2 + 7, ly + 22]], acc); g.fillStyle = ws; g.fillRect(loreX - lb / 2 - 9, ly - 16, lb + 18, 6); satz(V, T('+1 Kugel', '+1 ball'), loreX, ly + 5, Math.min(N.gr(V, 16), lb / 4.4), auf2(acc));
        for (const b of baelle) { const l = b.spur || []; for (let i = 0; i < l.length; i++) { g.globalAlpha = (i + 1) / l.length * .5; N.kreis(g, l[i][0], l[i][1], (KR + 1) * (i + 1) / (l.length + 1), acc); } g.globalAlpha = 1; N.kreis(g, b.x, b.y, KR + 1.5, ws); }
        // Kanone mit Rückstoß
        g.save(); g.translate(LW / 2, 22); g.rotate(-winkel); platte(g, 0, 15 - rueck * 9, 28, 44, acc, 0); platte(g, 0, 35 - rueck * 9, 36, 9, ws, 0); g.restore(); N.kreis(g, LW / 2, 14, 25, acc); N.kreis(g, LW / 2, 14, 11, dk); if (z === 'ziel' && kugeln) N.kreis(g, LW / 2 + Math.sin(winkel) * 44, 22 + Math.cos(winkel) * 44, KR + 1.5, ws); g.restore();
        const m = mult();
        if (seite > 100) { // Platz an den Seiten: links die Kugeln, rechts der Faktor
          const L = S.l + seite * .46, R = S.r - seite * .46, mf = m > 1 ? wahl(bg, C('zwei'), ink) : ink; satz(V, num(kugeln), L, LH * .3, 92, ink); satz(V, kugeln === 1 ? T('Kugel', 'ball') : T('Kugeln', 'balls'), L, LH * .3 + 56, 21, ink, { w: 800 }); for (let i = 0; i < frei; i++) N.kreis(g, L + (i % 4 - 1.5) * 27, LH * .3 + 96 + Math.floor(i / 4) * 27, 10.5, ink);
          satz(V, '×' + m, R, LH * .3, 92 * (1 + multP * .5), mf); for (let i = 0; i < 5; i++) platte(g, R + (i - 2) * 25, LH * .3 + 56, 21, 14, i < m ? mf : dk); if (schuss > 1 && baelle.length) satz(V, T(`${schuss} Treffer`, `${schuss} hits`), R, LH * .3 + 90, 22, ink, { w: 800 });
          if (schuss > 1 && (baelle.length || z === 'pause')) { const v = schuss % 10 || 10; for (let i = 0; i < 10; i++) platte(g, R + (i - 4.5) * 13, LH * .3 + 114, 10, 10, i < v ? mf : dk); } // zehn bis zum nächsten Bonus
        } else { for (let i = 0; i < frei; i++) N.kreis(g, wl + 17 + (i % 5) * 19, 18 + Math.floor(i / 5) * 19, 7, ws); satz(V, '×' + m, wr - 12, 26, 38 * (1 + multP * .4), m > 1 ? wahl(dk, C('zwei'), ws) : ws, { al: 'right' }); }
        W.teile(V); F.draw(V); W.oben(V);
      };
      const mass = V => { V.flaeche(245000, .74, 1.62); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)); mass(V); loreX = LW / 2; bau();
      const melde = () => N.daten(feld, { zustand: z, winkel: winkel.toFixed(3), glut: rest(), kugeln, hoehle: hoehle + 1, punkte, ziele: z === 'ziel' ? steine.filter(s => s.a === 'glut' && !s.weg).map(s => Math.atan2(s.x - LW / 2, s.y - 22).toFixed(2)).join() : '' });
      const treffer = s => {
        if (s.an || s.weg) return; s.an = true; s.t = .35; schuss++; schussT = 1; { const f = B5(FARBE[s.a]); W.splitter(s.x, s.y, s.a === 'blau' ? 4 : 9, [f, heller(f)], .8); W.ruck(s.a === 'blau' ? 1 : 2.4); } maxK = Math.max(maxK, schuss); const m = mult(), p = { glut: 50, bombe: 20, stern: 20, blau: 10 }[s.a] * m; schussP += p; punkte += p; set('p', num(punkte)); N.ton(N.leiter(Math.min(2 + schuss, 19)), .13, 'triangle', .28); if (schuss % 6 === 0) CK.hitze?.gut?.();
        if (schuss % 10 === 0) { const b = schuss * 10; punkte += b; schussP += b; set('p', num(punkte)); F.text(s.x, s.y - 16, T(`${schuss} Treffer, +${b}`, `${schuss} hits, +${b}`), 19); }
        if (s.a === 'glut') { set('g', rest()); hupf(ctx, 'g'); if (mult() > multA) multP = 1; multA = mult(); if (!rest()) { lahm = .25; W.ruck(10); W.ring(s.x, s.y, 150, C('dki'), 16); F.text(s.x, s.y - 26, T('Letztes Ziel', 'Last target'), 26); ctx.sound('win'); } }
        if (s.a === 'bombe') { bomben++; N.puff(.4, .4, 900); W.ring(s.x, s.y, 80, B5(2), 14); W.splitter(s.x, s.y, 20, [B5(2), C('dki'), B5(1)], 1.3); W.ruck(8); ctx.after(() => { for (const n of steine) if (!n.an && Math.hypot(n.x - s.x, n.y - s.y) < 74) treffer(n); }, 80); }
        if (s.a === 'stern') { W.ring(s.x, s.y, 55, B5(4), 10); F.text(s.x, s.y - 14, T('Zweite Kugel', 'Second ball'), 17); const b = baelle[0]; if (b && baelle.length < 4) baelle.push({ x: b.x, y: b.y, vx: -b.vx - 60, vy: b.vy - 60, still: 0 }); }
      };
      const schiess = () => { if (z !== 'ziel' || !kugeln || warten > 0) return; kugeln--; schuesse++; set('k', kugeln); const [x, y] = muend(); z = 'flug'; schuss = 0; schussP = 0; baelle = [{ x, y, vx: Math.sin(winkel) * V0, vy: Math.cos(winkel) * V0, still: 0 }]; rueck = 1; multA = mult(); W.splitter(x, y, 9, [C('dki'), C('zwei')], .8); W.ruck(3); ctx.sound('click'); N.puff(.14, .35, 1800); };
      const danach = () => {
        lahm = 1; maxP = Math.max(maxP, schussP); const l = steine.filter(s => s.an && !s.weg); l.forEach((s, i) => ctx.after(() => { s.weg = true; const f = B5(FARBE[s.a]); W.splitter(s.x, s.y, 4, [f, heller(f)], .7); if (i % 3 === 0) CK.sound('tick'); }, Math.min(700, i * 34))); if (schussP) F.text(LW / 2, LH * .5, '+' + num(schussP), 32); else F.text(LW / 2, LH * .5, T('Daneben', 'Missed'), 24); z = 'pause';
        ctx.after(() => {
          if (!rest()) { hoehle++; multA = 1; const b = kugeln * 150; punkte += 500 + b; set('p', num(punkte)); if (hoehle > 2) { hoehle = 2; return fertig(3); } F.text(LW / 2, LH * .42, T(`Feld geräumt, +${num(500 + b)}`, `Stage cleared, +${num(500 + b)}`), 26); kugeln = Math.min(12, kugeln + (K.k >> 1)); set('k', kugeln); bau(); z = 'ziel'; warten = .5; }
          else if (!kugeln) fertig(hoehle); else { z = 'ziel'; warten = .1; } melde();
        }, Math.min(800, l.length * 34) + 350);
      };
      const fertig = h => { z = 'ende'; if (h > 2) { W.schluss(T('Alles geräumt', 'All cleared'), T('Drei von drei Feldern', 'Three of three stages'), true); W.splitter(LW / 2, LH * .45, 60, [C('dki'), C('zwei'), C('dunkel')], 1.8); } else { W.schluss(T('Keine Kugeln mehr', 'Out of balls'), uebrig()); W.ruck(14); } melde(); ctx.after(() => ctx.finish({ score: punkte, note: h > 2 ? T('Alle drei Felder geräumt.', 'All three stages cleared.') : T('Keine Kugeln mehr. ', 'No balls left. ') + uebrig() + '.', extra: auf.nach({ kette: maxK, lore: loren, bomben, hoehle: h }), facts: [[T('Geräumte Felder', 'Stages cleared'), num(h)], [T('Schüsse', 'Shots'), num(schuesse)], [T('Beste Kugel', 'Best ball'), num(maxK) + ' ' + T('Treffer', maxK === 1 ? 'hit' : 'hits')], [T('Bester Schuss', 'Best shot'), T(`${num(maxP)} Punkte`, `${num(maxP)} points`)], [T('In den Fänger', 'Into the catcher'), num(loren)]] }), 1100); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; warten -= t; F.step(t); W.step(t); neuT += t; rueck = Math.max(0, rueck - t * 6); fang = Math.max(0, fang - t * 5); schussT = Math.max(0, schussT - t * 7); multP = Math.max(0, multP - t * 3); for (const b of baelle) { (b.spur = b.spur || []).push([b.x, b.y]); if (b.spur.length > 11) b.spur.shift(); } if (taste) winkel = klemm(winkel + taste * t * (zeigeT = Math.min(1.5, zeigeT + t * 1.6)), -1.42, 1.42); else zeigeT = .25; for (const s of steine) s.t -= t * 2;
        const wl = Math.max(4, LW / 2 - 337) + K.lore / 2 + 8; loreX += loreD * (95 + hoehle * 25) * t; if (loreX > LW - wl) { loreX = LW - wl; loreD = -1; } if (loreX < wl) { loreX = wl; loreD = 1; }
        if (z === 'flug') {
          const tt = t * lahm, n = Math.ceil(tt * 1000 / 4); for (const b of baelle.slice()) { for (let i = 0; i < n && !b.aus; i++) { const s = stoss(b, tt / n); if (s) treffer(s); if (b.y > LH - 40 && b.y < LH - 24 && b.vy > 0 && Math.abs(b.x - loreX) < K.lore / 2 + 3) { b.aus = true; loren++; kugeln = Math.min(12, kugeln + 1); set('k', kugeln); fang = 1; hupf(ctx, 'k'); W.splitter(loreX, LH - 34, 18, [C('dki'), C('zwei')], 1.1); W.ruck(5); ctx.sound('hit'); F.text(loreX, LH - 56, T('Kugel zurück', 'Ball back'), 19); } else if (b.y > LH + 12) b.aus = true; }
            b.still = Math.hypot(b.vx, b.vy) < 70 ? b.still + t : Math.max(0, b.still - t * .5); b.alt = (b.alt || 0) + t;
            if (b.still > .5 || b.alt > 9) { for (const s of steine) if (s.an && !s.weg && Math.hypot(s.x - b.x, s.y - b.y) < (b.alt > 9 ? 90 : 34)) { s.weg = true; } b.still = 0; b.vx += b.vx < 0 ? -30 : 30; if (b.alt > 9) b.alt = 7; } }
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

  /* ================= Greifer ================= */
  const I_HAKEN = '<path d="M6 7h36M24 7l-7 19M12 24l5 2-1 6M22 28l-5-2"/><circle cx="13" cy="39" r="4"/><path d="M31 30l5 6-5 6-5-6zM40 21h4v4h-4z"/>';
  CK.game({
    id: 'haken', key: '', name: T('Greifer', 'Grabber'), group: 'click', desc: T('Stücke aus der Tiefe holen', 'Pull pieces up from below'), scoreLabel: T('Punkte', 'Points'),
    how: T('Der Greifer pendelt, ein Klick schießt ihn ab. Farbige Stücke bringen Punkte, Rauten besonders viele, große kommen langsam hoch. Graue Blöcke lohnen kaum, Dreiecke kosten Zeit. Genug Punkte bringen dich eine Schicht tiefer.', 'The grabber swings, a click fires it. Coloured pieces score, diamonds most of all, and large ones come up slowly. Grey blocks are hardly worth it, triangles cost time. Enough points take you one layer deeper.'),
    icon: I_HAKEN, isNew: true, tags: ['timing', 'zielen', 'schatz', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2600, 2400, 2100), unit: T('Punkte', 'points'), limit: [0, 60000],
    mount(ctx) {
      const K = { leicht: { w: 1.35, t: 45, plus: 13, q: .45, tnt: 4, lava: 0 }, mittel: { w: 1.75, t: 42, plus: 11.5, q: .52, tnt: 3, lava: 1 }, schwer: { w: 2.25, t: 40, plus: 10.5, q: .58, tnt: 2, lava: 2 } }[ctx.opts.stufe], OBEN = 74, AMAX = 1.22;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['q', '', T('fehlen noch', 'still needed')], ['z', K.t + ' s', T('Zeit', 'Time')], ['d', K.tnt, T('Ladungen', 'Charges')]], T('Greifer: Leertaste oder Tippen schießt ihn ab, beim Ziehen sprengt die Pfeiltaste nach oben den Fang weg', 'Grabber: space or tap fires it, up arrow blasts the catch away while reeling'));
      const set = N.setzer(ctx), F = N.rufe(ctx), W = wucht(ctx), auf = N.auftrag(ctx, [
        ['s2', T('Erreiche Schicht 2', 'Reach layer 2'), w => w.schicht >= 2], ['k3', T('Hol 3 Rauten in einer Runde', 'Pull up 3 diamonds in one round'), w => w.kristall >= 3], ['m1', T('Fang einen Läufer', 'Catch a runner'), w => w.maulwurf > 0],
        ['s4', T('Erreiche Schicht 4', 'Reach layer 4'), w => w.schicht >= 4], ['r6', T('6 Fänge in Folge ohne Leerzug', '6 catches in a row without a miss'), w => w.serie >= 6], ['g5', T('Hol 5.000 Punkte in einer Runde', 'Score 5,000 in one round'), w => w.punkte >= 5000]]);
      const ART = { gold1: { r: 11, w: 60, g: 1.25 }, gold2: { r: 17, w: 130, g: 2 }, gold3: { r: 27, w: 320, g: 3.6 }, stein: { r: 20, w: 12, g: 3 }, fels: { r: 28, w: 25, g: 4.6 }, kristall: { r: 11, w: 280, g: 1 }, fossil: { r: 16, w: 170, g: 1.7 }, sack: { r: 14, w: 0, g: 1.5 }, fass: { r: 16, w: 5, g: 1 }, maulwurf: { r: 14, w: 220, g: 1.3 }, lava: { r: 17, w: 0, g: 1 } };
      let z = 'start', zeit = 0, uhr = K.t, schicht = 1, dinge = [], punkte = 0, gesamt = 0, quote = 0, phase = 0, winkel = 0, haken = 'pendel', len = 26, fang = null, tnt = K.tnt, fahrt = 0, heiss = 0, serie = 0, maxS = 0, zahl = {}, zuege = 0, wurf = null, warn = 11, LW, LH, nick = 0, biss = 0, puls = 0, faenge = 0, bester = 0;
      const spitze = () => [LW / 2 + Math.sin(winkel) * len, OBEN - 12 + Math.cos(winkel) * len];
      const bau = () => {
        dinge = []; gesamt = 0; const s = schicht, l = ['gold3', 'gold2', 'gold2', 'gold2', 'gold1', 'gold1', 'gold1', 'gold1', 'kristall', 'fossil', 'sack', 'stein', 'stein', 'maulwurf'];
        for (let i = 0; i < Math.min(5, s - 1); i++) l.push(CK.pick(['stein', 'fels'])); if (s > 1) l.push('kristall', 'fass', 'fels'); if (s > 2) l.push('maulwurf', 'fass'); for (let i = 0; i < Math.min(4, K.lava * (s - 1)); i++) l.push('lava');
        l.sort((a, b) => ART[b].r - ART[a].r); const b = Math.min(LW * .5 - 26, 330);
        for (const a of l) { const A = ART[a]; for (let k = 0; k < 50; k++) { const tief = a === 'kristall' || a === 'gold3' ? zw(.5, 1) : zw(.12, 1), x = LW / 2 + zw(-1, 1) * b, y = OBEN + 54 + tief * (LH - OBEN - 54 - A.r - 14); if (Math.abs(Math.atan2(x - LW / 2, y - OBEN)) > AMAX - .06 || dinge.some(d => Math.hypot(d.x - x, d.y - y) < d.r + A.r + 7)) continue; dinge.push({ a, x, y, x0: x, r: A.r, n: dinge.length + s * 20, d: CK.rand() < .5 ? -1 : 1 }); gesamt += A.w; break; } }
        quote = punkte + Math.round(gesamt * Math.min(.8, K.q + s * .03) / 10) * 10; set('q', num(quote - punkte));
      };
      const ECK = Array.from({ length: 24 }, (_, i) => .86 + (Math.sin(i * 91.7) * 43758.5 % 1 + 1) % 1 * .3); // unregelmäßige Kanten für Brocken
      const FARBE = a => a.startsWith('gold') ? B5(2) : a === 'kristall' ? B5(4) : a === 'fossil' ? B5(3) : a === 'sack' ? B5(5) : a === 'fass' ? B5(1) : a === 'stein' || a === 'fels' ? CK.mix(C('dunkel'), '#ffffff', .48) : C('dki');
      const ding = (V, d) => {
        const g = V.g, { x, y, r, a } = d, f = FARBE(a), dk = C('dunkel'), ws = C('dki');
        if (a.startsWith('gold')) { const p = Array.from({ length: 7 }, (_, i) => { const q = r * 1.16 * ECK[(i + d.n * 7) % 24], w = i / 7 * TAU + d.n; return [x + Math.cos(w) * q, y + Math.sin(w) * q]; }); N.vieleck(g, p, f); const o = p.map((q, i) => [q, i]).sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1])[0][1], n = i => p[(i + 7) % 7]; N.vieleck(g, [n(o - 1), n(o), n(o + 1), [x, y]], heller(f, .5)); N.vieleck(g, [n(o + 3), n(o + 4), [x, y]], dunkler(f, .28)); }
        else if (a === 'stein' || a === 'fels') { platte(g, x, y, r * 1.9, r * 1.8, f, .12); platte(g, x + r * .06, y - r * .62, r * 1.9, r * .56, heller(f, .3), .12); }
        else if (a === 'kristall') { const R = r * 1.65; N.vieleck(g, [[x, y - R], [x + R * .74, y], [x, y + R], [x - R * .74, y]], f); N.vieleck(g, [[x, y - R], [x, y], [x - R * .74, y]], heller(f, .6)); N.vieleck(g, [[x, y + R], [x, y], [x + R * .74, y]], dunkler(f, .25)); }
        else if (a === 'fossil') { N.ring(g, x, y, r - 3, f, 9); N.kreis(g, x, y, 4, heller(f, .5)); }
        else if (a === 'sack') { platte(g, x, y, r * 2.1, r * 2.1, f, .1); satz(V, '?', x, y, 25, auf2(f)); }
        else if (a === 'fass') { platte(g, x, y, 32, 32, f, 0); N.kreuz(g, x, y, 8, ws, 5); }
        else if (a === 'maulwurf') { const h = ctx.reduced || d === fang ? 0 : Math.abs(Math.sin(zeit * 9 + d.n)) * 2.5; platte(g, x, y + 2 - h, 38, 21, ws, -.35 * d.d); platte(g, x + d.d * 10, y - h, 7, 8, dk, 0); for (const k of [-10, 6]) platte(g, x + k, y + 13, 8, 5, B5(1), 0); }
        else if (a === 'lava') { N.vieleck(g, [[x, y - r * 1.25], [x + r * 1.25, y + r * .9], [x - r * 1.25, y + r * .9]], ws); N.vieleck(g, [[x, y - r * .72], [x + r * .78, y + r * .62], [x - r * .78, y + r * .62]], B5(1)); }
      };
      const zeichne = V => {
        const dk = C('dunkel'), ws = C('dki'), acc = C('acc'), g = V.g, S = W.grund(V, tief(.2)), b = S.r - S.l, dy = fahrt > 0 ? (fahrt > .5 ? -(1 - fahrt) * 2 : fahrt * 2) * LH : 0, wx = LW / 2, wy = OBEN - 12, [hx, hy] = spitze(), rot = B5(1);
        if (fang) { fang.x = hx + Math.sin(winkel) * (fang.r + 5); fang.y = hy + Math.cos(winkel) * (fang.r + 5); }
        // Erdschichten: schräge Bänder, jede Schicht liegt anders. In den letzten zehn Sekunden zählt die Uhr groß mit.
        const H = S.u - wy; for (let i = -1; i < 5; i++) { const y = wy + (i + (schicht * .37) % 1) * H * .3 + dy * .6, st = H * .16; N.vieleck(g, [[S.l - 20, y + st], [S.r + 20, y - st], [S.r + 20, y - st + H * .15], [S.l - 20, y + st + H * .15]], tief(i & 1 ? .6 : .95)); }
        if (z === 'spiel' && uhr < 10 && fahrt <= 0) satz(V, num(Math.max(0, Math.ceil(uhr))), wx, wy + H * .56, H * .95 * (1 + puls * .08), CK.mix(dk, rot, .42 + puls * .2)); else if (fahrt <= 0) satz(V, num(schicht), S.r - 26, wy + H * .62, H * .8, tief(1), { al: 'right' });
        g.save(); g.beginPath(); g.rect(S.l - 20, wy, b + 40, S.u - wy + 20); g.clip(); g.translate(0, dy); for (const d of dinge) if (d !== fang) ding(V, d); g.restore();
        // Oben die Halle in der Akzentfarbe, dicke Kante zur Erde
        g.fillStyle = acc; g.fillRect(S.l - 20, S.o - 20, b + 40, wy - S.o + 20); g.fillStyle = ws; g.fillRect(S.l - 20, wy - 3, b + 40, 6);
        if (haken === 'pendel' && z === 'spiel') for (let i = 0; i < 10; i++) { const l = 62 + i * 17; N.kreis(g, wx + Math.sin(winkel) * l, wy + Math.cos(winkel) * l, 3.4 - i * .2, ws); }
        N.strich(g, ws, fang && ART[fang.a].g >= 2 ? 7 : 4, [wx, wy], [hx, hy]); if (fang) ding(V, fang);
        const eng = b < 520;
        // Winde: nickt, wenn etwas ankommt oder schwer zieht
        const nk = nick * 6 + (fang && haken === 'rein' && !ctx.reduced ? Math.sin(zeit * 40) * Math.min(1.6, ART[fang.a].g * .5) : 0); platte(g, wx, (S.o + wy) / 2 - 2 + nk, eng ? 92 : 124, wy - S.o - 6, dk); N.kreis(g, wx, wy - 14 + nk, 15, ws); { const w = len * .06; N.strich(g, dk, 5, [wx - Math.cos(w) * 10, wy - 14 + nk - Math.sin(w) * 10], [wx + Math.cos(w) * 10, wy - 14 + nk + Math.sin(w) * 10]); }
        // Zange: geöffnet beim Suchen, um den Fang gelegt beim Ziehen
        const o = fang ? klemm(fang.r / 13, .75, 1.9) : haken === 'pendel' ? .95 : 1.45, zf = heiss > 0 ? rot : ws, u = 1 + biss * .3; g.save(); g.translate(hx, hy); g.rotate(-winkel); g.scale(u, 2 - u); g.lineJoin = 'miter'; for (const [f, w] of [[dk, 12], [zf, 7]]) for (const s of [-1, 1]) N.strich(g, f, w, [0, -1], [s * o * 15, 9], [s * o * 11, 8 + 19 * Math.max(1, o * .85)]); N.kreis(g, 0, 0, 9, dk); N.kreis(g, 0, 0, 6.5, zf); g.restore();
        if (wurf) { N.kreis(g, wurf.x, wurf.y, 11, dk); N.kreis(g, wurf.x, wurf.y, 8, rot); }
        // Kopfzeile: links Schicht und Serie, rechts wie weit es bis zur nächsten ist
        const q = klemm(1 - (quote - punkte) / Math.max(1, quote - start), 0, 1), my = (S.o + wy) / 2 - 1, t = C('acci'), gr = eng ? 23 : 32, bw = Math.min(210, b / 2 - (eng ? 72 : 86)), bx = S.r - (eng ? 12 : 20) - bw / 2;
        satz(V, T(`Schicht ${schicht}`, `Layer ${schicht}`), S.l + (eng ? 10 : 20), my - (eng ? 9 : 0), gr, t, { al: 'left', max: b / 2 - 76 }); for (let i = 0, n = Math.min(serie, 7); i < n; i++) platte(g, S.l + (eng ? 17 : 186) + i * (eng ? 13 : 17), my + (eng ? 14 : 0), eng ? 10 : 13, eng ? 12 : 26, i > 1 ? t : CK.mix(acc, t, .5));
        platte(g, bx, my, bw + 8, 30, dk); if (q > 0) { g.save(); pfad(g, bx, my, bw, 22, .16); g.clip(); g.fillStyle = wahl(dk, C('zwei'), ws); g.fillRect(bx - bw / 2 - 3, my - 12, (bw + 6) * q, 24); g.restore(); }
        if (serie > 2 && z === 'spiel') satz(V, T(`Serie ${serie}, +${bonus()} %`, `Streak ${serie}, +${bonus()}%`), S.l + (eng ? 10 : 20), wy + 24, eng ? 19 : 24, ws, { al: 'left' });
        W.teile(V); F.draw(V); W.oben(V);
      }; let start = 0; const bonus = () => Math.min(5, serie - 2) * 10, fehlt = () => T(`Bis Schicht ${schicht + 1} fehlten ${num(quote - punkte)} Punkte`, `${num(quote - punkte)} points short of layer ${schicht + 1}`);
      const mass = V => { V.flaeche(245000, .78, 1.95); LW = V.lw; LH = V.lh; }, V = N.canvas(ctx, feld, V => zeichne(V)); mass(V); bau();
      const melde = () => { const zi = dinge.filter(d => d !== fang).map(d => `${d.a}:${Math.atan2(d.x - LW / 2, d.y - OBEN + 12).toFixed(3)}:${(Math.asin(Math.min(1, d.r / Math.hypot(d.x - LW / 2, d.y - OBEN + 12)))).toFixed(3)}:${Math.round(Math.hypot(d.x - LW / 2, d.y - OBEN + 12))}`).join(); N.daten(feld, { zustand: z, haken, winkel: winkel.toFixed(3), fang: fang ? fang.a : '', dinge: zi, schicht, punkte, tnt }); };
      const spreng = d => { N.puff(.5, .45, 900); W.ring(d.x, d.y, 96, C('dki'), 18); W.splitter(d.x, d.y, 34, [B5(1), B5(2), C('dki')], 1.5); W.ruck(13); for (const o of dinge) if (o !== fang && o !== d && Math.hypot(o.x - d.x, o.y - d.y) <= 88 + o.r * .5) W.splitter(o.x, o.y, 7, [FARBE(o.a)]); dinge = dinge.filter(o => o === fang || o === d || Math.hypot(o.x - d.x, o.y - d.y) > 88 + o.r * .5); dinge = dinge.filter(o => o !== d); };
      const schiess = () => { if (z !== 'spiel' || haken !== 'pendel' || fahrt > 0 || heiss > 0) return; haken = 'raus'; zuege++; ctx.sound('click'); N.ton(300, .25, 'sawtooth', .07, 90); };
      const sprengen = () => { if (z !== 'spiel' || haken !== 'rein' || !fang || !tnt || wurf) return; tnt--; set('d', tnt); wurf = { x: LW / 2, y: OBEN - 20 }; N.ton(500, .2, 'triangle', .2, 900); };
      const einholen = () => {
        const d = fang; fang = null; haken = 'pendel'; len = 26; if (!d) { serie = 0; return; } faenge++; dinge = dinge.filter(o => o !== d); nick = 1; W.splitter(LW / 2, OBEN - 10, 8 + Math.min(22, d.r), [FARBE(d.a), heller(FARBE(d.a))], 1.1); W.ruck(Math.min(8, 2 + d.r * .2)); zahl[d.a] = (zahl[d.a] || 0) + 1; let w = ART[d.a].w * (d.a === 'stein' || d.a === 'fels' ? 1 : 1 + (schicht - 1) * .1); const x = LW / 2 - 70, y = OBEN - 34;
        if (d.a === 'stein' || d.a === 'fels' || d.a === 'fass') serie = 0; else { serie++; maxS = Math.max(maxS, serie); if (serie >= 3) w *= 1 + Math.min(5, serie - 2) * .1; }
        if (d.a === 'sack') { const g = CK.rand(); if (g < .35) { uhr += 6; F.text(x, y, '+6 s', 24); } else if (g < .6) { tnt += 2; set('d', tnt); F.text(x, y, T('+2 Ladungen', '+2 charges'), 19); } else w = CK.pick([90, 200, 400]); }
        w = Math.round(w / 5) * 5; bester = Math.max(bester, w); if (w) hupf(ctx, 'p'); punkte += w; set('p', num(punkte)); set('q', num(Math.max(0, quote - punkte))); if (w) F.text(x, y, '+' + num(w), 18 + Math.min(12, w / 30)); if (w >= 55) { ctx.sound('combo', Math.min(14, 2 + Math.round(w / 40))); } else CK.sound('tick');
        if (punkte >= quote) tiefer();
      };
      const tiefer = () => { fahrt = 1; const p = Math.max(2, Math.round(K.plus - (schicht - 1) * 1.6)); uhr += p; ctx.sound('win'); N.puff(1, .3, 500); W.ruck(9); F.text(LW / 2, LH * .45, T(`Schicht ${schicht + 1}, +${num(p)} s`, `Layer ${schicht + 1}, +${num(p)} s`), 30); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); W.step(t); heiss -= t; nick = Math.max(0, nick - t * 5); biss = Math.max(0, biss - t * 7); puls = Math.max(0, puls - t * 3);
        if (z === 'spiel') {
          if (fahrt > 0) { const a = fahrt; fahrt = Math.max(0, fahrt - t * 1.05); if (a > .5 && fahrt <= .5) { schicht++; start = punkte; haken = 'pendel'; fang = null; len = 26; bau(); } }
          else { uhr -= t; const tempo = K.w * (1 + (schicht - 1) * .07); if (haken === 'pendel') { phase += t * tempo; winkel = Math.sin(phase) * AMAX; } }
          for (const d of dinge) if (d.a === 'maulwurf' && d !== fang) { d.x += d.d * (34 + schicht * 5) * t; const gr = Math.min(120, LW * .2); if (Math.abs(d.x - d.x0) > gr || Math.abs(d.x - LW / 2) > LW / 2 - 24) d.d = d.x > d.x0 ? -1 : 1; }
          if (haken === 'raus') {
            len += 460 * t; const [x, y] = spitze(), tx = x + Math.sin(winkel) * 12, ty = y + Math.cos(winkel) * 12, d = dinge.find(d => Math.hypot(d.x - tx, d.y - ty) < d.r + 9);
            if (d) { if (d.a === 'lava') { W.splitter(d.x, d.y, 18, [B5(1), C('dki')], 1.1); W.ruck(9); W.blitz(B5(1)); heiss = 1.1; haken = 'rein'; serie = 0; ctx.sound('error'); N.puff(.5, .35, 2400); uhr -= 1; F.text(d.x, d.y - 26, T('Gesperrt, −1 s', 'Blocked, −1 s'), 18); } else if (d.a === 'fass') { spreng(d); haken = 'rein'; } else { fang = d; haken = 'rein'; biss = 1; W.splitter(tx, ty, 11, [FARBE(d.a), heller(FARBE(d.a))], .9); W.ruck(Math.min(6, 2 + d.r * .13)); ctx.sound('hit'); } }
            else if (y > LH - 8 || Math.abs(x - LW / 2) > LW / 2 - 6) { haken = 'rein'; biss = .7; W.splitter(klemm(x, 8, LW - 8), Math.min(y, LH), 6, [CK.mix(C('dunkel'), '#ffffff', .48)], .6); F.text(x, y - 24, T('Daneben', 'Missed'), 16); N.ton(120, .1, 'square', .1, 70); }
          } else if (haken === 'rein') { const v = 420 / (fang ? ART[fang.a].g : 1); len -= v * t; if (fang && Math.floor(zeit * 7) !== Math.floor((zeit - t) * 7)) N.ton(130 + v * .3, .03, 'square', .04); if (len <= 26) einholen(); }
          if (wurf) { const [x, y] = spitze(), d = Math.hypot(x - wurf.x, y - wurf.y), v = 720 * t; if (d < v + 8 || !fang) { wurf = null; if (fang) { const f = fang; fang = null; W.ring(f.x, f.y, 60, C('dki'), 13); W.splitter(f.x, f.y, 24, [FARBE(f.a), B5(1), C('dki')], 1.3); W.ruck(9); N.puff(.35, .4, 900); dinge = dinge.filter(o => o !== f); } } else { wurf.x += (x - wurf.x) / d * v; wurf.y += (y - wurf.y) / d * v; } }
          set('z', num(Math.max(0, Math.ceil(uhr))) + ' s'); const s = Math.ceil(uhr); if (uhr < 10 && s !== warn) { warn = s; puls = 1; if (s > 0) { CK.sound('tick'); hupf(ctx, 'z'); } } $('[data-z]', ctx.el).classList.toggle('knapp', uhr < 10);
          if (uhr <= 0) { z = 'ende'; W.schluss(T('Zeit um', 'Time up'), fehlt()); W.ruck(14); W.splitter(...spitze(), 26, [C('dki'), B5(1)], 1.4); ctx.after(() => ctx.finish({ score: punkte, note: fehlt() + '.', extra: auf.nach({ schicht, kristall: zahl.kristall || 0, maulwurf: zahl.maulwurf || 0, serie: maxS, punkte }), facts: [[T('Schicht', 'Layer'), num(schicht)], [T('Züge', 'Throws'), num(zuege)], [T('Trefferquote', 'Hit rate'), num(faenge / Math.max(1, zuege) * 100) + ' %'], [T('Bester Fang', 'Best catch'), num(bester)], [T('Rauten', 'Diamonds'), num(zahl.kristall || 0)], [T('Läufer', 'Runners'), num(zahl.maulwurf || 0)], [T('Beste Serie', 'Best streak'), num(maxS)]] }), 1100); }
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
