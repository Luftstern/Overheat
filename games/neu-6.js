/* Neue Spiele 6: Pendel, Schacht, Gleiter, Kette. Braucht CK.neu aus neu-1.js und die Helfer aus neu-5.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm, zw, frei } = N, C = n => CK.farbe(n), TAU = Math.PI * 2;

  /* ---------- Bühne: randlos, oben die dunkle Anzeige, unten eine dunkle Fußleiste ---------- */
  const BREIT = ':is(.g-liane,.g-lore,.g-gleiter,.g-schlange)', HAT = `.play:has(>.stage>${BREIT})`;
  CK.css(`
  ${HAT}{isolation:isolate}${HAT}>.stage{margin-inline:calc(var(--pad)*-1);padding:0}
  ${HAT}>.foot{margin-inline:calc(var(--pad)*-1);padding:8px var(--pad);background:var(--dunkel);color:#fff}body.playing ${HAT}>.foot,${HAT}>.foot{opacity:1}${HAT}>.foot kbd{background:#ffffff33}
  .stage>${BREIT} .hud{margin:0;padding-inline:var(--pad);overflow:hidden}.stage>${BREIT} .hud::before{transform:none}
  .stage>${BREIT} .hud>div:first-child:has(>b){margin-left:calc(var(--pad)*-1);padding-left:var(--pad)}.stage>${BREIT} .hud>div:first-child:has(>b)::before{left:-40px}
  .stage>${BREIT} .nx-feld{background:var(--bg)}${HAT}>.stage .ebene>div{padding-left:var(--pad)}
  @media(max-width:480px){.stage>${BREIT} .hud{flex-wrap:nowrap;justify-content:space-between;gap:12px}.stage>${BREIT} .hud>div:has(>b:first-child){flex:none;flex-direction:column;align-items:flex-start;justify-content:center;gap:0;font-size:15px;white-space:nowrap}.stage>${BREIT} .hud>div>b:first-child{font-size:22px}}
  @media(max-height:480px) and (orientation:landscape){${HAT}>.stage{min-height:calc(100dvh - var(--kopf) - 4px)}}`);

  CK.css(`@media(max-width:480px){.stage>.root.g-schlange .hud{gap:2px 9px}}`);

  /* ---------- Zeichnen und Wucht. Nur Aussehen: nichts hier ändert Zeit, Ort oder Punkte ---------- */
  const M = Math, SCHR = 'Archivo,"Arial Black",Arial,sans-serif', KIPP = .1405, eo = p => 1 - (1 - klemm(p, 0, 1)) ** 3, hs = n => { const v = M.sin(n * 127.1 + 11.7) * 43758.5453; return v - M.floor(v); };
  const memo = new Map(), licht = f => [1, 3, 5].reduce((a, i, k) => { const q = parseInt(f.slice(i, i + 2), 16) / 255; return a + [.2126, .7152, .0722][k] * (q <= .03928 ? q / 12.92 : ((q + .055) / 1.055) ** 2.4); }, 0);
  const kon = (a, b) => { const k = a + b; let v = memo.get(k); if (!v) { const p = licht(a), q = licht(b); memo.set(k, v = (M.max(p, q) + .05) / (M.min(p, q) + .05)); } return v; };
  // Erste Farbe, die auf dem Grund deutlich genug steht. So stimmt es in hellen und dunklen Szenen.
  const deutlich = (grund, ...f) => f.find(q => kon(q, grund) >= 3) || f[f.length - 1];
  // Figurfarben: gut (sammeln), boese (Hindernis). In Paletten, deren Akzent die Schriftfarbe ist, tauschen sie.
  const rolle = () => C('acc').toLowerCase() === C('ink').toLowerCase() ? { gut: C('acc'), boese: C('zwei') } : { gut: C('zwei'), boese: C('acc') };
  const platte = (g, f, x, y, b, ho, k = KIPP) => { const q = ho * k; g.fillStyle = f; g.beginPath(); g.moveTo(x + q, y); g.lineTo(x + b + q, y); g.lineTo(x + b, y + ho); g.lineTo(x, y + ho); g.fill(); };
  const schrift = (g, t, x, y, gr, f, o = {}) => { g.font = `italic 900 ${gr}px ${SCHR}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; if (o.rand) { g.strokeStyle = o.rand; g.lineWidth = gr * .3; g.lineJoin = 'round'; g.strokeText(t, x, y + gr * .05); g.lineJoin = 'miter'; } g.fillStyle = f; g.fillText(t, x, y + gr * .05); };
  const zacken = (g, f, x, y, r, n, w, tief = .6) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = w + i * M.PI / n, q = i % 2 ? r * tief : r; g.lineTo(x + M.cos(a) * q, y + M.sin(a) * q); } g.fill(); };
  // Schräge Bahnen im Grund
  const bahnen = (g, S, f, sp, b, weg = 0) => { const o = S.o - 20, ho = S.u - S.o + 40; for (let i = M.floor((S.l + weg) / sp) - 1; i * sp - weg < S.r + ho * KIPP; i++) platte(g, f, i * sp - weg - ho * KIPP, o, b, ho); };
  /* Splitter, Ringe, Meldungen, Ruck und Schlussbalken in Weltkoordinaten. */
  const wucht = ctx => {
    let teile = [], ringe = [], rufe = [], rx = 0, ry = 0, rz = 9, band = 0, aus = null; const ruhig = ctx.reduced;
    const W = {
      splitter(x, y, { n = 8, kraft = 1, farben, richtung, fall = 620 } = {}) { if (ruhig) return; const F = farben || [C('acc'), C('zwei'), C('dunkel')]; for (let i = 0; i < n && teile.length < 170; i++) { const a = richtung === undefined ? M.random() * TAU : richtung + (M.random() - .5) * 1.5, v = (90 + M.random() * 260) * kraft; teile.push({ x, y, vx: M.cos(a) * v, vy: M.sin(a) * v - 50 * kraft, g: (3.5 + M.random() * 6) * M.sqrt(kraft), w: a, dw: (M.random() - .5) * 15, f: F[i % F.length], art: i % 3, z: 0, d: .34 + M.random() * .36, fall }); } },
      ring(x, y, r, f, b = 9) { if (!ruhig) ringe.push({ x, y, r, f, b, z: 0 }); },
      text(x, y, t, gr = 18, o = {}) { rufe.push({ x, y, t, gr, l: 1, f: o.f, i: o.i, glatt: o.glatt }); if (rufe.length > 5) rufe.shift(); },
      ruck(k, dx, dy) { if (ruhig) return; const alt = M.hypot(rx, ry) * M.exp(-13 * rz); if (alt > k) return; if (dx === undefined) { const a = M.random() * TAU; dx = M.cos(a); dy = M.sin(a); } rx = dx * k; ry = dy * k; rz = 0; },
      schlag(k = 12) { W.ruck(k); band = 1; },   // Leben verloren: Ruck und dunkle Klammer um die Bühne
      aus(t) { aus = { t, z: 0 }; band = 1; },    // Schluss
      schieb(dx, dy) { for (const l of [teile, ringe, rufe]) for (const p of l) { p.x += dx; p.y += dy; } },
      step(t) {
        rz += t; band = M.max(0, band - t * 2.6); if (aus) aus.z += t;
        for (const p of teile) { p.z += t; const q = 1 - 2.4 * t; p.vx *= q; p.vy = p.vy * q + p.fall * t; p.x += p.vx * t; p.y += p.vy * t; } if (teile.length) teile = teile.filter(p => p.z < p.d);
        for (const p of ringe) p.z += t * 2.8; if (ringe.length) ringe = ringe.filter(p => p.z < 1);
        for (const p of rufe) { if (!ruhig) p.y -= 20 * t; p.l -= t * 1.25; } if (rufe.length) rufe = rufe.filter(p => p.l > 0);
      },
      // Neues Bild: leeren, Weltkoordinaten samt Ruck, Ausschnitt mit etwas Überstand
      bild(V) { const S = N.bild(V), q = M.exp(-13 * rz) * M.cos(rz * 62); if (rz < .4) V.g.translate(rx * q, ry * q); const m = 16; return { l: S.l - m, r: S.r + m, o: S.o - m, u: S.u + m }; },
      teile(g) {
        for (const p of ringe) { const e = eo(p.z); g.globalAlpha = 1; N.ring(g, p.x, p.y, p.r * (.35 + .65 * e), p.f, M.max(.5, p.b * (1 - p.z))); }
        for (const p of teile) { const k = p.g * (1 - (p.z / p.d) ** 3), w = p.w + p.dw * p.z, c = M.cos(w) * k, s = M.sin(w) * k; g.fillStyle = p.f; g.beginPath(); if (p.art === 0) { g.moveTo(p.x - c + s * .55, p.y - s - c * .55); g.lineTo(p.x + c, p.y + s); g.lineTo(p.x - c - s * .55, p.y - s + c * .55); } else { const b = p.art === 1 ? .3 : .85; g.moveTo(p.x - c + s * b, p.y - s - c * b); g.lineTo(p.x + c + s * b, p.y + s - c * b); g.lineTo(p.x + c - s * b, p.y + s + c * b); g.lineTo(p.x - c - s * b, p.y - s + c * b); } g.fill(); }
      },
      draw(V) {
        const S = N.sicht(V), g = V.g, da = []; W.teile(g);
        for (const p of rufe) {
          const gr = M.max(p.gr, 15 / V.s), dick = p.gr >= 18 && !p.glatt; g.font = `italic 900 ${gr}px ${SCHR}`; const b = g.measureText(p.t).width / 2 + gr * (dick ? .75 : .3), h1 = gr * (dick ? .85 : .6), x = klemm(p.x, S.l + b + 4, M.max(S.l + b + 4, S.r - b - 8)); let y = klemm(p.y, S.o + h1 + 4, S.u - h1 - 4), q, d = -1;
          const trifft = y => da.find(q => M.abs(q.x - x) < q.b + b && M.abs(q.y - y) < q.h1 + h1); // Neue Meldungen weichen älteren aus
          for (let i = 0; i < 8 && (q = trifft(y)); i++) { let n = q.y + d * (q.h1 + h1 + 1); if (n < S.o + h1) { d = 1; n = q.y + q.h1 + h1 + 1; } y = n; }
          p.y = y; da.push({ x, y, b, h1 }); const k = ruhig ? 1 : 1 + .55 * M.max(0, 1 - (1 - p.l) / .13); g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = M.min(1, p.l * 4);
          if (dick) { platte(g, C('dunkel'), -b - h1 * KIPP - 4, -h1 + 5, b * 2, h1 * 2); platte(g, p.f || C('acc'), -b - h1 * KIPP, -h1, b * 2, h1 * 2); schrift(g, p.t, 0, 0, gr, p.i || C('acci')); } else schrift(g, p.t, 0, 0, gr, C('ink'), { rand: C('bg') }); g.restore();
        }
        g.globalAlpha = 1; const B = S.r - S.l, H = S.u - S.o;
        if (band > 0) { const k = band * band * M.min(B, H) * .075; g.fillStyle = rolle().boese; g.fillRect(S.l - 20, S.o - 20, B + 40, k + 20); g.fillRect(S.l - 20, S.u - k, B + 40, k + 20); g.fillRect(S.l - 20, S.o, k + 20, H); g.fillRect(S.r - k, S.o, k + 20, H); }
        if (aus) { const e = ruhig ? 1 : eo((aus.z - .12) * 4.5), ho = M.min(H * .36, B * .3), y = S.o + H * .5 - ho / 2, br = B + 120; if (e > 0) { const x = S.l - 60 - br * (1 - e); platte(g, C('acc'), x - 22, y - 10, br, ho + 20); platte(g, C('dunkel'), x - 60, y, br, ho); let gr = ho * .5; g.font = `italic 900 ${gr}px ${SCHR}`; gr *= M.min(1, B * .86 / g.measureText(aus.t).width); const q = ruhig ? 1 : 1 + .5 * (1 - eo((aus.z - .2) * 6)); if (e > .5) { g.save(); g.translate(S.l + B / 2, y + ho / 2); g.scale(q, q); schrift(g, aus.t, 0, 0, gr, C('dki')); g.restore(); } } }
      }
    };
    return W;
  };
  const stups = (ctx, k) => CK.fx.stoss($(`.hud [data-${k}]`, ctx.el), .3);
  // Rekord in der Anzeige: steht oben, läuft mit, sobald du darüber bist, und meldet sich dabei einmal.
  const rekord = (ctx, ruf) => { const b = N.best(ctx), neu = N.rekord(ctx, () => { stups(ctx, 'b'); ruf(T('Neuer Rekord', 'New record')); }); return { hud: ['b', b ? num(b) : '–', T('Rekord', 'Best')], pruef(p) { if (!b || p <= b) return; $('[data-b]', ctx.el).textContent = num(p); neu(p); } }; };
  // Weiteste Strecke je Stufe, als Linie in der Welt. Liegt in ctx.data.weit, alte Stände haben das Feld nicht.
  const bestweite = ctx => { const d = ctx.data, st = ctx.opts.stufe, alt = Math.max(0, +(d.weit || {})[st] || 0); return { alt, neu(m) { if (m > alt) d.weit = { ...d.weit, [st]: Math.floor(m) }; } }; };

  /* ================= Pendel ================= */
  const I_LIANE = '<path d="M4 8h40M14 8l12 24"/><circle cx="28" cy="36" r="5"/><circle cx="38" cy="8" r="3"/><path d="M8 36a24 24 0 0 0 8 5" stroke-dasharray="2 4"/>';
  CK.game({
    id: 'liane', key: '', name: T('Pendel', 'Pendulum'), group: 'reflex', desc: T('Greifen, schwingen, fliegen', 'Grab, swing, fly'), scoreLabel: T('Punkte', 'Points'),
    how: T('Halte gedrückt, um dich am nächsten Punkt einzuhängen, und lass im Aufschwung los. Von hinten kommt eine Wand. Meide die Zackenscheiben, sammle Kerne, Flächen am Boden werfen dich zurück nach oben.', 'Hold to hook onto the next point and let go on the upswing. A wall is right behind you. Avoid the spiked discs, collect cores, pads on the ground throw you back up.'),
    icon: I_LIANE, isNew: true, tags: ['action', 'schwung', 'physik', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(900, 750, 600), unit: T('Punkte', 'points'), limit: [0, 60000],
    mount(ctx) {
      const K = { leicht: { ab: [150, 200], dorn: 0, w: 95, wk: 1.3, b: 520, h: 3 }, mittel: { ab: [170, 235], dorn: .3, w: 125, wk: 1.9, b: 480, h: 3 }, schwer: { ab: [185, 262], dorn: .5, w: 140, wk: 2.5, b: 480, h: 3 } }[ctx.opts.stufe], G = 1250, WH = 400, R = 285, weite = bestweite(ctx), rek = rekord(ctx, t => F.text(LW / 2, 90, t, 26));
      const GRUND = { dorn: T('Zackenscheibe getroffen', 'Hit a spiked disc'), wasser: T('Auf den Boden gefallen', 'Fell to the ground'), asche: T('Von der Wand eingeholt', 'Caught by the wall') };
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Strecke', 'Distance')], ['h', K.h, T('Leben', 'Lives')], ['x', 0, T('Kernkette', 'Core chain')], rek.hud], T('Pendel: Leertaste oder Finger halten greift, loslassen fliegt', 'Pendulum: hold space or your finger to grab, let go to fly'));
      const set = N.setzer(ctx), F = wucht(ctx), auf = N.auftrag(ctx, [
        ['m100', T('Schwing dich 100 m weit', 'Swing 100 m'), w => w.m >= 100], ['f10', T('10 Kerne am Stück', '10 cores in a row'), w => w.kette >= 10], ['w3', T('3 weite Flüge in einer Runde', '3 long flights in one round'), w => w.weit >= 3],
        ['pi', T('Lass dich von einer Prallfläche retten', 'Get saved by a pad'), w => w.pilz > 0], ['m300', T('Schwing dich 300 m weit', 'Swing 300 m'), w => w.m >= 300], ['hl', T('Schaffe 200 m ohne Sturz', 'Reach 200 m without a fall'), w => w.ohne >= 200]]);
      let z = 'start', zeit = 0, x = 0, y = 230, vx = 0, vy = 0, anker = [], fruechte = [], dornen = [], pilze = [], seil = null, len = 0, haftet = true, halt = false, wolke = -330, leben = K.h, punkte = 0, extra = 0, kette = 0, maxK = 0, weit = 0, pilzN = 0, fr = 0, luft = 0, cam = 0, schutz = 0, bewegt = false, weitX = 0, sturzX = 0, ohne = 0, gold = 0, flugMax = 0, LW, LH, PX;
      const bau = () => {
        if (!anker.length) anker.push({ x: 0, y: 74, n: 0 });
        while (anker[anker.length - 1].x < x + 1500) {
          const l = anker[anker.length - 1], n = l.n + 1, f = klemm(zeit / 70, 0, 1), d = zw(K.ab[0], K.ab[1]) * (.7 + .18 * Math.min(1, n / 9) + .16 * f), a = { x: l.x + d, y: klemm(l.y + zw(-34, 34), 44, 118), n, gold: n > 5 && CK.rand() < .12 }; anker.push(a); const mx = l.x + d / 2;
          if (CK.rand() < .75) { const k = CK.pick([3, 4, 5]), yy = zw(205, 262); for (let i = 0; i < k; i++) { const q = k === 1 ? 0 : i / (k - 1) * 2 - 1; fruechte.push({ x: mx + q * 46, y: yy - (1 - q * q) * 34, a: n % 3 }); } }
          if (n > 5 && CK.rand() < K.dorn * (.6 + .4 * f)) dornen.push({ x: mx + zw(-24, 24), y: CK.pick([zw(118, 142), zw(318, 345)]), n }); if (n > 2 && CK.rand() < .3) pilze.push({ x: a.x + zw(-30, 40), n, t: 0 });
        }
        const alt = q => q.x > x - 700; if (anker[2] && anker[2].x < x - 700) { anker = anker.filter(alt); fruechte = fruechte.filter(alt); dornen = dornen.filter(alt); pilze = pilze.filter(alt); }
      };
      const wahl = () => { let b = null, w0 = 1e9; for (const a of anker) { const dx = a.x - x, d = Math.hypot(dx, a.y - y); if (d > R || a.y > y - 18 || dx < -60) continue; const w = Math.abs(dx - 95) + (dx < 0 ? 130 : 0); if (w < w0) { w0 = w; b = a; } } return b; };
      const greif = a => { griffT = 0; F.ring(a.x - cam + PX, a.y, 46, C('acc'), 10); F.splitter(a.x - cam + PX, a.y, { n: 5, kraft: .7 }); seil = a; len = Math.max(70, Math.hypot(a.x - x, a.y - y)); if (a.gold) gold = 1; luft = 0; N.ton(260, .1, 'triangle', .22, 420); };
      let spur = [], blick = 0, griffT = 9; // nur Aussehen: Schweif, Rollwinkel, Seilruck
      const zeichne = V => {
        const g = V.g, S = F.bild(V), X = q => q - cam + PX, bg = C('bg'), ink = C('ink'), acc = C('acc'), dkl = C('dunkel'), tief = C('deep'), { gut } = rolle(), hart = deutlich(bg, dkl, C('zwei'), ink), kante = deutlich(hart, acc, bg), w = X(wolke), px = X(x), wy = WH - 16, da = (q, r) => q > S.l - r && q < S.r + r;
        // Ferne: zwei Reihen schräger Pfeiler, davor alle 50 m eine riesige Zahl
        for (const [par, sp, b, h0, h1, f] of [[.25, 170, 92, 150, 90, CK.mix(bg, tief, .5)], [.5, 250, 118, 215, 95, tief]]) { const o = cam * par; for (let i = M.floor((S.l - PX + o) / sp) - 1, q; (q = i * sp - o + PX) < S.r + 20; i++) { const y = h0 + hs(i + sp) * h1; platte(g, f, q, y, b, WH - y, .1); } }
        const fz = CK.mix(tief, dkl, .3); for (let i = M.max(1, M.floor((S.l - PX + cam - 300) / 1000)); X(i * 1000) < S.r + 300; i++) schrift(g, num(i * 50), X(i * 1000), 292, 168, fz);
        if (weite.alt > 20 && da(X(weite.alt * 20), 130)) { const q = X(weite.alt * 20); for (let i = 0; i < 12; i++) platte(g, ink, q - 2, 52 + i * 28, 5, 17); schrift(g, T(`Bestweite ${num(weite.alt)} m`, `Best ${num(weite.alt)} m`), q, 34, N.gr(V, 17), ink, { rand: bg }); }
        // Boden: Zacken. Gefahr ist überall dieselbe harte Farbe mit Zacken.
        g.fillStyle = hart; g.beginPath(); g.moveTo(S.l, S.u); g.lineTo(S.l, wy); for (let i = M.floor((S.l - PX + cam) / 26), q; (q = X(i * 26)) < S.r + 26; i++) { g.lineTo(q, wy + 6); g.lineTo(q + 13, wy - 9); } g.lineTo(S.r, S.u); g.fill();
        if (S.u - wy > 90) schrift(g, num(weitX / 20) + ' m', (S.l + S.r) / 2, (wy + S.u) / 2 - 2, M.min(74, (S.u - wy) * .5), deutlich(hart, C('dki'), bg));
        for (const p of pilze) { const q = X(p.x); if (!da(q, 80)) continue; const o = WH - 78 + p.t * 22; g.fillStyle = hart; g.fillRect(q - 6, o, 12, wy - o); platte(g, hart, q - 57, o - 2, 108, 18); platte(g, acc, q - 53, o - 7, 104, 14); for (const k of [-24, 0, 24]) N.strich(g, C('acci'), 3.5, [q + k - 6, o + 3], [q + k, o - 3], [q + k + 6, o + 3]); }
        // Decke mit Aufhängungen und Haken
        g.fillStyle = dkl; g.fillRect(S.l, S.o, S.r - S.l, 12 - S.o);
        for (const a of anker) { const q = X(a.x); if (!da(q, 60)) continue; const an = a === seil, kann = !seil && a === ziel, r = an ? 17 + 6 * M.max(0, 1 - griffT * 6) : kann ? 17 : 13; N.strich(g, ink, 6, [q + (a.y - 12) * KIPP, 11], [q, a.y]);
          if (a.gold) zacken(g, gut, q, a.y, r + 13, 8, ctx.reduced ? 0 : zeit, .72);
          if (kann) { N.ring(g, q, a.y, 28 + (ctx.reduced ? 0 : 2.5 * M.sin(zeit * 9)), ink, 4); const l = M.hypot(q - px, a.y - y); for (let d = 34; d < l - 34; d += 15) N.kreis(g, px + (q - px) * d / l, y + (a.y - y) * d / l, 3, ink); }
          N.raute(g, q, a.y, r + 5, ink, 1); if (an || kann || a.gold) N.raute(g, q, a.y, r - 1, acc, 1); }
        for (const p of fruechte) if (!p.weg && da(X(p.x), 20)) { const q = X(p.x), r = 9.5; N.kreis(g, q, p.y, r + 3, dkl); N.kreis(g, q, p.y, r, gut); }
        for (const d of dornen) { const q = X(d.x); if (!da(q, 50)) continue; const a = ctx.reduced ? .3 : zeit * 2.2; zacken(g, hart, q, d.y, 32, 9, a, .66); N.kreis(g, q, d.y, 13, kante); N.kreuz(g, q, d.y, 5.5, hart, 4.5); }
        // Schweif: je länger die Kernkette, desto breiter
        const gleich = acc.toLowerCase() === ink.toLowerCase(), sb = 13 + M.min(9, kette * .5); if (z !== 'ende') spur.forEach((p, i) => { const k = (i + 1) / spur.length; N.kreis(g, X(p[0]), p[1], sb * k, kette >= 10 && i % 2 ? gut : gleich ? C('mute') : acc); });
        if (seil) { const q = X(seil.x); g.lineCap = 'round'; N.strich(g, ink, 9, [q, seil.y], [px, y]); N.strich(g, gleich ? C('acci') : acc, 4.5, [q, seil.y], [px, y]); g.lineCap = 'butt'; }
        if (z !== 'ende' && (schutz <= 0 || M.sin(zeit * 26) > -.4)) { const v = M.hypot(vx, vy), k = ctx.reduced ? 0 : klemm(v / 640, 0, 1) * .22; g.save(); g.translate(px, y); g.rotate(M.atan2(vy, vx)); g.scale(1 + k, 1 - k * .8); N.kreis(g, 0, 0, 20, ink); g.rotate(blick); N.kreis(g, 0, 0, 12.5, gleich ? C('acci') : acc); g.fillStyle = ink; g.fillRect(-13, -3.2, 26, 6.4); g.restore(); }
        // Die Wand: Zacken, die mahlen und wachsen, je näher sie kommt
        if (w > S.l - 30) { const nah = klemm(1 - (x - wolke) / 330, 0, 1), zt = 15 + 13 * nah, off = ctx.reduced ? 0 : (zeit * (40 + 90 * nah)) % 44; for (const [d, f] of [[0, kante], [-8, hart]]) { g.fillStyle = f; g.beginPath(); g.moveTo(S.l, S.o); for (let q = S.o - 44 + off; q < S.u + 44; q += 44) { g.lineTo(w - zt + d, q); g.lineTo(w + d, q + 22); } g.lineTo(S.l, S.u + 60); g.fill(); } }
        F.draw(V);
      }; let ziel = null;
      const mass = V => { const a = klemm(V.pw / V.ph, .72, 2.5), lh = a < 1.3 ? WH + (1.3 - a) * 260 : WH; V.fest(lh * a, lh); V.oben = 0; LW = V.lw; LH = lh; PX = Math.min(LW * .33, 230); }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); bau(); seil = anker[0]; len = 156;
      const melde = () => N.daten(feld, { zustand: z, seil: seil ? 1 : 0, haftet: haftet ? 1 : 0, w: seil ? Math.atan2(x - seil.x, y - seil.y).toFixed(2) : '', vx: Math.round(vx), vy: Math.round(vy), y: Math.round(y), ziel: ziel ? Math.round(ziel.x - x) : '', wolke: Math.round(x - wolke), leben, punkte });
      const aua = art => {
        if (z !== 'spiel' || schutz > 0) return; leben--; set('h', leben); kette = 0; set('x', 0); ctx.sound('error'); stups(ctx, 'h'); { const q = x - cam + PX; F.schlag(14); F.splitter(q, Math.min(y, WH - 24), { n: leben > 0 ? 18 : 34, kraft: 1.35, farben: [C('ink'), C('acc'), rolle().gut] }); F.ring(q, y, 90, C('ink'), 14); if (leben <= 0) F.aus(art === 'dorn' ? T('Zerschellt', 'Smashed') : art === 'wasser' ? T('Abgestürzt', 'You fell') : T('Eingeholt', 'Caught')); else F.text(LW / 2, 338, T(`Noch ${leben} Leben`, leben === 1 ? '1 life left' : `${leben} lives left`), 28, { f: C('dunkel'), i: C('dki') }); if (leben > 0) F.text(LW / 2, 292, GRUND[art], 20); } spur = []; N.puff(.4, .4, art === 'wasser' ? 1800 : 700); ohne = Math.max(ohne, (weitX - sturzX) / 20); sturzX = weitX;
        if (leben <= 0) { z = 'ende'; const m = weitX / 20; weite.neu(m); ctx.after(() => ctx.finish({ score: punkte, note: T(`Letztes Leben: ${GRUND[art]}.`, `Last life: ${GRUND[art]}.`), extra: auf.nach({ m, kette: maxK, weit, pilz: pilzN, ohne }), facts: [[T('Strecke', 'Distance'), num(m) + ' m'], [T('Kerne', 'Cores'), num(fr)], [T('Längste Kernkette', 'Longest core chain'), num(maxK)], [T('Weite Flüge', 'Long flights'), num(weit)], [T('Längster Flug', 'Longest flight'), num(flugMax, 1) + ' s'], [T('Zeit', 'Time'), N.uhr(zeit * 1000)]] }), 900); return; }
        schutz = 1.8; const a = anker.find(a => a.x > x - 60) || anker[anker.length - 1]; x = a.x - 40; y = a.y + 140; vx = 120; vy = 0; seil = a; len = 146; haftet = true; halt = false; wolke = Math.min(wolke, x - 420);
      };
      const druecke = () => { if (z !== 'spiel') return; halt = true; bewegt = true; if (seil && haftet) return; if (!seil) { const a = wahl(); if (a) greif(a); } }, lass = () => {
        if (!halt) return; halt = false; if (z !== 'spiel' || !seil) return; haftet = false; const v = Math.hypot(vx, vy); F.splitter(x - cam + PX, y, { n: 4, kraft: .6, richtung: M.atan2(-vy, -vx) }); if (gold && vx > 0) { F.ruck(7, 1, -.4); F.splitter(x - cam + PX, y, { n: 14, kraft: 1.2 }); vx *= 1.3; vy = vy * 1.25 - 60; F.text(x - cam + PX, y - 40, T('Superschwung', 'Super swing'), 26); CK.sound('go'); } else if (vx > 0 && vy < 0) vy -= 45; gold = 0; seil = null; luft = 0; N.ton(300, .16, 'sine', .2, 300 + v * .6);
      };
      const teil = t => {
        vy += G * t; if (seil) { const dx = x - seil.x, dy = y - seil.y; if (vx > 0 && dy > 0) { const q = Math.hypot(dx, dy); vx += dy / q * K.b * t; vy -= dx / q * K.b * t; } }
        const vm = 640 + Math.min(120, zeit); const v = Math.hypot(vx, vy); if (v > vm) { vx *= vm / v; vy *= vm / v; } x += vx * t; y += vy * t;
        if (seil) { const soll = Math.min(168, WH - 74 - seil.y); if (len > soll) len = Math.max(soll, len - 330 * t); let dx = x - seil.x, dy = y - seil.y, d = Math.hypot(dx, dy); if (d > len) { dx /= d; dy /= d; x = seil.x + dx * len; y = seil.y + dy * len; const r = vx * dx + vy * dy; if (r > 0) { vx -= r * dx; vy -= r * dy; } } }
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; schutz -= t; F.step(t); griffT += t; blick += t * 9; if (z === 'spiel') { spur.push([x, y]); if (spur.length > 15) spur.shift(); } for (const p of pilze) p.t = Math.max(0, p.t - t * 1.6);
        if (z === 'spiel') {
          const n = Math.ceil(dt / 5); for (let i = 0; i < n; i++) teil(t / n); if (!seil) { luft += t; if (bewegt) flugMax = Math.max(flugMax, luft); if (luft > .95 && !weitF) { weitF = true; weit++; extra += 15; F.text(x - cam + PX, y - 34, T('Weiter Flug, +15', 'Long flight, +15'), 24); CK.sound('hit'); } } else { weitF = false; } bau(); ziel = seil ? null : wahl(); if (halt && !seil && ziel) greif(ziel);
          if (y < -60) { y = -60; vy = Math.max(0, vy); }
          for (const f of fruechte) if (!f.weg && Math.abs(f.x - x) < 27 && Math.abs(f.y - y) < 32 && bewegt) { f.weg = true; fr++; kette++; maxK = Math.max(maxK, kette); const p = Math.min(15, 3 + (kette >> 1)); extra += p; set('x', kette); ctx.sound('combo', 1 + kette % 15); F.text(f.x - cam + PX, f.y - 14, '+' + p, 17); F.splitter(f.x - cam + PX, f.y, { n: 5, kraft: .75, farben: [rolle().gut, C('acc'), C('dunkel')] }); if (kette % 5 === 0) { F.text(x - cam + PX, 338, T(`${kette} am Stück`, `${kette} in a row`), 20 + Math.min(14, kette * .5)); F.ring(x - cam + PX, y, 60, C('acc')); stups(ctx, 'x'); } } else if (!f.weg && !f.vor && f.x < x - 60) { f.vor = true; }
          for (const d of dornen) if (Math.hypot(d.x - x, d.y - y) < 32) { aua('dorn'); break; }
          for (const p of pilze) if (vy > 0 && y > WH - 92 && y < WH - 40 && Math.abs(p.x - x) < 50) { y = WH - 92; vy = -760; vx = Math.max(vx, 210); p.t = 1; F.ruck(9, 0, 1); F.splitter(p.x - cam + PX, WH - 84, { n: 12, richtung: -M.PI / 2, kraft: 1.1 }); if (seil) { seil = null; haftet = false; } pilzN++; extra += 5; ctx.sound('hit'); N.ton(140, .3, 'sine', .3, 520); }
          if (y > WH - 14) aua('wasser'); const vw = Math.min(330, K.w + K.wk * zeit); wolke += vw * t; if (x - wolke > 560) wolke = x - 560; if (wolke > x - 26 && z === 'spiel') { schutz = 0; aua('asche'); if (z === 'spiel') wolke = x - 420; }
          if (bewegt) { const m0 = weitX / 20; weitX = Math.max(weitX, x); if (weite.alt > 20 && m0 <= weite.alt && weitX / 20 > weite.alt) { F.text(LW / 2, 130, T('Neue Bestweite', 'New best distance'), 22, { f: C('dunkel'), i: C('dki') }); F.ring(x - cam + PX, y, 70, C('ink'), 10); } } punkte = Math.floor(weitX / 20) + extra; set('p', num(punkte)); set('m', num(weitX / 20) + ' m'); rek.pruef(punkte);
        }
        { const alt = cam; cam += (x + klemm(vx * .12, -20, 60) - cam) * (1 - Math.exp(-9 * t)); F.schieb(alt - cam, 0); } melde(); zeichne(V);
      }; let weitF = false;
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_LIANE, text: N.isTouch() ? T('Finger halten hängt dich ein, loslassen im Aufschwung.', 'Hold your finger to grab, let go on the upswing.') : T('Leertaste oder Maus halten hängt dich ein, loslassen im Aufschwung.', 'Hold space or the mouse to grab, let go on the upswing.'), fn() {
        z = 'spiel'; zeit = 0; vx = 150; ctx.frame(schritt); ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) druecke(); }); for (const q of ['pointerup', 'pointercancel']) ctx.on(document, q, lass); ctx.on(window, 'blur', lass);
        const ist = e => [' ', 'ArrowUp', 'Enter', 'w', 'W'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !frei(e)) return; e.preventDefault(); if (!e.repeat) druecke(); }); ctx.on(document, 'keyup', e => { if (ist(e)) lass(); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Schacht ================= */
  const I_LORE = '<path d="M5 5h38v38H5zM17 17h14v11H17zM5 5l12 12M43 5L31 17M5 43l12-15M43 43L31 28M18 43l4-15M30 43l-4-15"/>';
  CK.game({
    id: 'lore', key: '', name: T('Schacht', 'Shaft'), group: 'reflex', desc: T('Drei Spuren, immer schneller', 'Three lanes, ever faster'), scoreLabel: T('Punkte', 'Points'),
    how: T('Wechsle mit links und rechts die Spur, spring mit hoch über Lücken und duck dich mit runter unter Balken. Rauten erhöhen den Faktor, ein Treffer setzt ihn zurück.', 'Left and right change lanes, up jumps gaps, down ducks under beams. Diamonds raise your multiplier, a hit resets it.'),
    icon: I_LORE, isNew: true, tags: ['action', 'rennen', 'ausweichen', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2600, 2500, 2200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { v: 15, vm: 34, a: .22, r: 1.5, r1: .92, h: 3, art: ['fels', 'loch', 'balken'], voll: .1, zug: 0 }, mittel: { v: 18, vm: 42, a: .3, r: 1.25, r1: .76, h: 3, art: ['fels', 'fels', 'loch', 'balken'], voll: .25, zug: .12 }, schwer: { v: 22, vm: 50, a: .4, r: 1.05, r1: .62, h: 2, art: ['fels', 'fels', 'loch', 'balken'], voll: .4, zug: .22 } }[ctx.opts.stufe], weite = bestweite(ctx), rek = rekord(ctx, t => F.text(LW / 2, LH * .24, t, 28));
      const GRUND = { fels: T('Gegen einen Block geprallt', 'Ran into a block'), loch: T('In eine Lücke gefallen', 'Fell into a gap'), balken: T('Gegen einen Balken geprallt', 'Ran into a beam'), zug: T('Von einer Scheibe getroffen', 'Hit by a disc') };
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['x', '×1', T('Faktor', 'Multiplier')], ['m', '0 m', T('Tiefe', 'Depth')], ['h', K.h, T('Leben', 'Lives')], rek.hud], T('Pfeiltasten wechseln die Spur, hoch springt, runter duckt', 'Arrow keys change lanes, up jumps, down ducks'));
      const set = N.setzer(ctx), F = wucht(ctx), auf = N.auftrag(ctx, [
        ['e20', T('Sammle 20 Rauten', 'Collect 20 diamonds'), w => w.steine >= 20], ['l5', T('Spring über 5 Lücken', 'Jump 5 gaps'), w => w.spruenge >= 5], ['kh', T('Erreiche Abschnitt 2', 'Reach section 2'), w => w.m >= 450],
        ['kn', T('Weiche 5-mal knapp aus', 'Make 5 close dodges'), w => w.knapp >= 5], ['mh', T('Erreiche Abschnitt 3', 'Reach section 3'), w => w.m >= 900], ['e60', T('60 Rauten ohne Treffer', '60 diamonds without a hit'), w => w.rein >= 60]]);
      const WELT = 450, P = 5.5, SP = 1.75, TIEF = 74, RING = 3.4;
      const name = s => { const n = Math.floor(Math.max(0, s) / WELT) + 1; return T(`Abschnitt ${n}`, `Section ${n}`); };
      let z = 'start', zeit = 0, weg = 0, v = 0, spur = 1, xp = 0, hoehe = 0, vh = 0, duck = 0, kipp = 0, leben = K.h, punkte = 0, strecke = 0, kette = 0, rein = 0, maxRein = 0, steineN = 0, spruenge = 0, knapp = 0, schutz = 0, bewegt = false, wechselT = -9, gleisAlt = 1, dinge = [], nr = 0, naechst = 38, schild = 0, kurve = 0, huegel = 0, maxF = 1, LW, LH, FO, HY, KH;
      const faktor = () => Math.min(5, 1 + Math.floor(kette / 15)), weltBei = s => Math.floor(Math.max(0, s) / WELT) % 3;
      // Strecke würfeln: Reihen mit fairem Abstand, immer mit mindestens einem Ausweg
      const edel = (s, l, h = 0) => dinge.push({ a: 'edel', s, l, h, n: nr++ });
      const bau = () => {
        while (naechst < weg + 130) {
          const s = naechst, rest = WELT - s % WELT;
          if (rest < 70 && s > 100) { const e = Math.ceil(s / WELT) * WELT; dinge.push({ a: 'tor', s: e, n: nr++ }); for (let q = s; q < e + 34; q += 3.2) for (let l = 0; l < 3; l++) if (Math.floor((q - s) / 13 + l) % 3 !== 2) edel(q, l); naechst = e + 62; continue; }
          const f = klemm(s / 1500, 0, 1), tempo = Math.min(K.vm, K.v + K.a * s / 24), ab = tempo * (K.r + (K.r1 - K.r) * f) * (s > 1500 ? Math.max(.55, Math.sqrt(1500 / s)) : 1) * zw(.95, 1.3), voll = s > 160 && CK.rand() < K.voll * (.5 + f), r = ['frei', 'frei', 'frei'], n = voll ? 3 : s < 90 ? 1 : CK.rand() < .4 ? 1 : 2, wo = CK.shuffle([0, 1, 2]);
          for (let i = 0; i < n; i++) r[wo[i]] = CK.pick(K.art); if (voll && r.every(a => a === 'fels')) r[wo[0]] = CK.pick(['loch', 'balken']); if (voll && CK.rand() < .4) r.fill('balken');
          if (!voll && s > 260 && CK.rand() < K.zug) r[wo[0]] = 'zug';
          const reihe = nr++, frei = wo.filter(l => r[l] === 'frei'), ziel = frei.length ? CK.pick(frei) : wo.find(l => r[l] !== 'fels' && r[l] !== 'zug');
          r.forEach((a, l) => { if (a !== 'frei') dinge.push({ a, s: a === 'zug' ? s : s, l, n: nr++, r: reihe }); }); dinge.push({ a: 'reihe', s, r, ziel, n: reihe });
          if (CK.rand() < .75) { const sprungOrt = r[ziel] === 'loch', w = tempo * .1; if (sprungOrt) for (let i = -2; i <= 2; i++) edel(s + i * w * 1.05, ziel, 1.75 - i * i * .28); else for (let i = 0; i < 5; i++) edel(s - 5 + i * 2.7, ziel); }
          else if (s > 200 && CK.rand() < .1) dinge.push({ a: 'herz', s: s + ab * .5, l: CK.pick([0, 1, 2]), h: 0, n: nr++ });
          naechst += ab;
        }
        dinge.sort((a, b) => a.s - b.s);
      };
      const proj = (x, y, d) => { const q = Math.max(.45, d), s = FO / q, w = Math.max(0, d - P); return [LW / 2 + (x - xp * .55) * s + kurve * w * w * s, HY + (KH - y) * s + huegel * w * w * s, s]; };
      const viereck = (g, f, ...p) => N.vieleck(g, p, f);
      // Körper in der Bahn: Hindernisse in der harten Farbe mit dunklem Fuß, zum Sammeln in der zweiten Farbe
      const gebilde = (g, d, tiefe) => {
        const [x, y, s] = proj((d.l - 1) * SP, d.h || 0, tiefe), dkl = C('dunkel'), hell = C('dki'), { gut, boese } = rolle(), oben = CK.mix(boese, hell, .4), seit = CK.mix(boese, dkl, .55); g.globalAlpha = klemm((TIEF - tiefe) / 26, 0, 1);
        if (d.a === 'edel') { const r = s * .42, m = y - s * .62, b = ctx.reduced ? .78 : .3 + .5 * M.abs(M.cos(zeit * 3.2 + d.s * .3)); if (s > 16) N.raute(g, x, m, r * 1.22, dkl, b); N.raute(g, x, m, r, gut, b); if (s > 26) N.vieleck(g, [[x, m - r], [x + r * b, m], [x, m]], CK.mix(gut, hell, .55)); }
        else if (d.a === 'herz') { const q = s * .4, m = y - s * .7; N.kreis(g, x, m, q * 1.65, hell); g.fillStyle = dkl; g.fillRect(x - q, m - q * .3, q * 2, q * .6); g.fillRect(x - q * .3, m - q, q * .6, q * 2); }
        else if (d.a === 'fels') {
          const a = tiefe + 1.5, l = (d.l - 1) * SP, w = .8, h1 = 1.45, A = proj(l - w, h1, a), B = proj(l + w, h1, a), D1 = proj(l + w, h1, tiefe), D2 = proj(l - w, h1, tiefe), E = proj(l + w, 0, tiefe), G = proj(l - w, 0, tiefe), m1 = proj(l - w, .42, tiefe), m2 = proj(l + w, .42, tiefe);
          if (l - xp * .55 > w) viereck(g, seit, A, D2, G, proj(l - w, 0, a)); else if (l - xp * .55 < -w) viereck(g, seit, B, D1, E, proj(l + w, 0, a));
          viereck(g, oben, A, B, D1, D2); viereck(g, boese, D2, D1, E, G); viereck(g, dkl, m1, m2, E, G); if (s > 20) platte(g, oben, x - s * .5, D2[1] + s * .26, s * .72, s * .2);
        }
        else if (d.a === 'loch') { const l = (d.l - 1) * SP, w = SP / 2, v = Math.max(1.5, tiefe - 1.7), p = [proj(l - w, 0, tiefe + 1.7), proj(l + w, 0, tiefe + 1.7), proj(l + w, 0, v), proj(l - w, 0, v)]; viereck(g, boese, ...p); const i = .13, p2 = [proj(l - w + i, 0, tiefe + 1.45), proj(l + w - i, 0, tiefe + 1.45), proj(l + w - i, 0, Math.max(1.5, tiefe - 1.35)), proj(l - w + i, 0, Math.max(1.5, tiefe - 1.35))]; viereck(g, dkl, ...p2); viereck(g, seit, p2[0], p2[1], proj(l + w - i, -.5, tiefe + 1.45), proj(l - w + i, -.5, tiefe + 1.45)); }
        else if (d.a === 'balken') { const w = s * SP * .5, h1 = y - s * 1.12, di = s * .72, b = Math.max(1.5, s * .08); g.fillStyle = dkl; for (const q of [-1, 1]) g.fillRect(x + q * (w - b) - b, h1, b * 2, y - h1); g.fillStyle = boese; g.fillRect(x - w, h1 - di, w * 2, di); g.save(); g.beginPath(); g.rect(x - w, h1 - di, w * 2, di); g.clip(); for (let k = -1; k < 4; k++) platte(g, dkl, x - w + k * w * .62, h1 - di, w * .3, di, .55); g.restore(); g.fillStyle = oben; g.fillRect(x - w, h1 - di, w * 2, Math.max(1, s * .08)); }
        else if (d.a === 'zug') { const r = s * .82, m = y - s * .8; zacken(g, dkl, x, m, r * 1.16, 10, ctx.reduced ? 0 : -zeit * 7, .8); zacken(g, boese, x, m, r, 10, ctx.reduced ? 0 : -zeit * 7, .8); N.kreis(g, x, m, r * .5, dkl); N.kreuz(g, x, m, r * .22, hell, Math.max(1, s * .13)); }
        g.globalAlpha = 1;
      };
      // Wagen von hinten. Die Ladung wächst mit dem Faktor.
      const koerper = g => {
        if (z === 'ende') return; const [x, y, s] = proj(xp, 0, P), u = s * .66, hy = y - hoehe * s * .9, dkl = C('dunkel'), F1 = C('ink'), { gut } = rolle(); if (schutz > 0 && Math.sin(zeit * 26) < -.2) return;
        platte(g, dkl, x - u * klemm(1.05 - hoehe * .2, .5, 1.05), y - u * .1, u * 2 * klemm(1.05 - hoehe * .2, .5, 1.05), u * .24, 0); // Fleck am Boden zeigt beim Sprung, wo du bist
        const land = ctx.reduced ? 0 : Math.max(0, 1 - landT * 7) * .3, dk = duck > 0 ? .5 : 1; g.save(); g.translate(x, hy - (hoehe > 0 || ctx.reduced ? 0 : Math.abs(Math.sin(weg * 1.7)) * u * .05)); g.rotate(kipp * .2); g.scale((duck > 0 ? 1.18 : 1) * (1 + land), dk * (1 - land) * (hoehe > 0 ? 1.08 : 1)); g.transform(1, 0, -kipp * .18, 1, 0, 0);
        const n = Math.min(9, Math.ceil(kette / 7)), PL = [[-.45, 1.32], [.05, 1.4], [.5, 1.3], [-.22, 1.62], [.28, 1.66], [-.62, 1.5], [.68, 1.52], [.02, 1.9], [-.1, 2.12]]; for (let i = n - 1; i >= 0; i--) { N.raute(g, PL[i][0] * u, -PL[i][1] * u, u * .4, dkl, .8); N.raute(g, PL[i][0] * u, -PL[i][1] * u, u * .31, gut, .8); }
        for (const q of [-1, 1]) { g.fillStyle = dkl; g.fillRect(q * u * .62 - u * .17, -u * .42, u * .34, u * .42); }
        N.vieleck(g, [[-u, -u * 1.3], [u, -u * 1.3], [u * .76, -u * .24], [-u * .76, -u * .24]], F1); N.vieleck(g, [[-u * 1.1, -u * 1.42], [u * 1.1, -u * 1.42], [u * 1.06, -u * 1.16], [-u * 1.06, -u * 1.16]], dkl); platte(g, C('acc') === F1 ? C('zwei') : C('acc'), -u * .5, -u * .92, u * .92, u * .34); g.restore();
      }; let landT = 9;
      // Querschnitt je Abschnitt: Rechteck, Sechseck, flaches Trapez
      const FORM = [[[-4.4, 0], [-4.4, 4.6], [4.4, 4.6], [4.4, 0]], [[-3.6, 0], [-5.8, 2.9], [-3.2, 5.8], [3.2, 5.8], [5.8, 2.9], [3.6, 0]], [[-7.2, 0], [-4.6, 5.2], [4.6, 5.2], [7.2, 0]]];
      const zeichne = V => {
        const g = V.g, S = F.bild(V), ink = C('ink'), bg = C('bg'), tief = C('deep'), dkl = C('dunkel'), hell = licht(bg) > .2, nah = t => klemm(1 - t / TIEF, 0, 1), hoch = Math.max(1, (KH + .9) / 4.6), i0 = Math.floor(weg / RING), i1 = i0 + Math.ceil(TIEF / RING), tz = i => Math.max(.7, i * RING - weg + P);
        // Jeder Abschnitt hat eigene Wände
        const WAND = [[tief, bg], [CK.mix(bg, C('acc'), .24), CK.mix(bg, C('acc'), .08)], [CK.mix(bg, C('zwei'), .24), CK.mix(bg, C('zwei'), .08)]], fern = (f, n) => CK.mix(dkl, f, .12 + n * .88);
        g.fillStyle = dkl; g.fillRect(S.l, S.o, S.r - S.l, S.u - S.o);
        for (let i = i1; i >= i0 - 1; i--) {
          const a = tz(i + 1), b = tz(i), n = nah(b) ** 1.6; if (a <= b) continue; const wn = weltBei(i * RING), F1 = FORM[wn], wand = fern(i % 5 ? WAND[wn][i & 1] : CK.mix(bg, [C('acc'), C('zwei'), C('acc')][wn], hell ? .6 : [.36, .42, .36][wn]), n), e = F1[0][0], h1 = F1[F1.length - 1][0];
          for (let k = 0; k < F1.length - 1; k++) { const [x0, y0] = F1[k], [x1, y1] = F1[k + 1]; viereck(g, wand, proj(x0, y0 * hoch, a), proj(x1, y1 * hoch, a), proj(x1, y1 * hoch, b), proj(x0, y0 * hoch, b)); }
          viereck(g, fern(dkl, n), proj(e, 0, a), proj(h1, 0, a), proj(h1, 0, b), proj(e, 0, b)); viereck(g, fern(i & 1 ? tief : CK.mix(tief, hell ? dkl : ink, .1), n), proj(-1.5 * SP, 0, a), proj(1.5 * SP, 0, a), proj(1.5 * SP, 0, b), proj(-1.5 * SP, 0, b));
          for (const q of [-1.5, -.5, .5, 1.5]) { const p = proj(q * SP, 0, a), r = proj(q * SP, 0, b), br = q * q > 1 ? .06 : .03, dw = r[2] * br, da = p[2] * br; viereck(g, fern(ink, n), [p[0] - da, p[1]], [p[0] + da, p[1]], [r[0] + dw, r[1]], [r[0] - dw, r[1]]); }
        }
        // Fahrtwind: ab Tempo ziehen helle Keile an den Wänden vorbei
        if (!ctx.reduced && v > 22 && z === 'spiel') { const k = klemm((v - 22) / 22, 0, 1), cx = LW / 2 - xp * .55 * FO / 30; g.globalAlpha = .16 + .2 * k; g.fillStyle = ink; for (let i = 0; i < 12; i++) { const p = (hs(i * 3.1) + zeit * (1.1 + hs(i) * .8)) % 1, a = hs(i * 7.7) * TAU, r0 = LH * (.32 + p * p * 1.3), r1 = r0 * (1.12 + .16 * k), c = Math.cos(a), q = Math.sin(a) * .8, o = 1 + p * 4 * k; if (q > .35) continue; g.beginPath(); g.moveTo(cx + c * r0, HY + q * r0); g.lineTo(cx + c * r1 - q * o, HY + q * r1 + c * o); g.lineTo(cx + c * r1 + q * o, HY + q * r1 - c * o); g.fill(); } g.globalAlpha = 1; }
        for (const d of dinge) if (d.a === 'tor') { const t = d.s - weg + P; if (t > 2 && t < TIEF) { const [x, y, s] = proj(0, 3.5, t), wb = SP * 1.75, o = proj(0, 4.3, t)[1]; g.globalAlpha = nah(t); g.fillStyle = C('acc'); g.fillRect(x - wb * s, o, s * .4, y + 3.5 * s - o); g.fillRect(x + wb * s - s * .4, o, s * .4, y + 3.5 * s - o); g.fillRect(x - wb * s, o, wb * 2 * s, s * 1.5); if (s > 10 && t > 12) schrift(g, name(d.s + 5), x, o + s * .75, s * .86, C('acci')); g.globalAlpha = 1; } }
        { const t = weite.alt - weg + P; if (weite.alt > 60 && t > 2 && t < TIEF) { const [x, y, s] = proj(2.1 * SP, .5, t); g.globalAlpha = nah(t); viereck(g, C('dki'), proj(-1.5 * SP, 0, t + .35), proj(1.5 * SP, 0, t + .35), proj(1.5 * SP, 0, t), proj(-1.5 * SP, 0, t)); if (s > 20) schrift(g, T('Bestweite', 'Best'), x, y, Math.min(24, s * .34), C('dki'), { rand: dkl }); g.globalAlpha = 1; } }
        const l = dinge.filter(d => !d.weg && d.a !== 'reihe' && d.a !== 'tor').map(d => [d, (d.a === 'zug' ? d.pos ?? d.s : d.s) - weg + P]).filter(([, t]) => t < TIEF && t > 1.4).sort((a, b) => b[1] - a[1]); let da = false;
        for (const [d, t] of l) { if (!da && t < P + .2) { koerper(g); da = true; } gebilde(g, d, t); } if (!da) koerper(g);
        // Fortschritt bis zum nächsten Faktor: 15 Rauten füllen den Balken
        if (z === 'spiel' && schild <= 0) { const f = faktor(), n = 15, w = Math.min(15, LW * .034), x = LW / 2 - n * w / 2 - 14, y = S.o + 34, da = f > 4 ? n : kette % n; platte(g, dkl, x - 10, y - 7, n * w + 62, 30); for (let i = 0; i < n; i++) platte(g, i < da ? rolle().gut : CK.mix(dkl, C('dki'), .28), x + i * w, y, w - 4, 16); schrift(g, '×' + Math.min(5, f + 1), x + n * w + 24, y + 8, 20, C('dki')); }
        F.draw(V); if (schild > 0 && z === 'spiel') { const gr = Math.min(44, LW * .085), k = ctx.reduced ? 1 : eo((2.4 - schild) * 5), b = gr * 6.4; g.globalAlpha = Math.min(1, schild * 3); g.save(); g.translate(LW / 2 - (1 - k) * LW, S.o + 22 + gr); platte(g, dkl, -b / 2 - 6, -gr * .8 + 7, b, gr * 1.6); platte(g, C('acc'), -b / 2, -gr * .8, b, gr * 1.6); schrift(g, name(weg), gr * .1, 0, gr, C('acci')); g.restore(); g.globalAlpha = 1; }
      };
      const mass = V => { V.flaeche(245000, .62, 2.1); LW = V.lw; LH = V.lh; const s = Math.min(LW * .29, LH * .27, 135) / SP; FO = s * P; HY = LH * (LW < LH ? .4 : .34); KH = (LH * .9 - HY) / s; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); bau();
      const melde = () => { const r = dinge.find(d => d.a === 'reihe' && d.s > weg - .5); N.daten(feld, { zustand: z, spur, reihe: r ? r.r.join() : '', nr: r ? r.n : '', gut: r ? r.ziel : '', eta: r ? ((r.s - weg) / Math.max(1, v)).toFixed(2) : 9, luft: hoehe > 0 ? 1 : 0, duck: duck > 0 ? 1 : 0, tempo: v.toFixed(1), leben, punkte }); };
      const treffer = d => {
        leben--; set('h', leben); schutz = 1.9; maxRein = Math.max(maxRein, rein); rein = 0; kette = 0; v *= .62; set('x', '×1'); ctx.sound('error'); stups(ctx, 'h'); { const [x, y] = proj(xp, .8, P); F.schlag(16); F.ring(x, y, 130, C('ink'), 16); F.splitter(x, y, { n: leben > 0 ? 22 : 38, kraft: 1.5, farben: [rolle().boese, C('ink'), rolle().gut] }); if (leben <= 0) F.aus(d.a === 'loch' ? T('Abgestürzt', 'You fell') : T('Zerschellt', 'Crashed')); else F.text(LW / 2, LH * .15, T(`Noch ${leben} Leben`, leben === 1 ? '1 life left' : `${leben} lives left`), 34, { f: C('dunkel'), i: C('dki') }); if (leben > 0) F.text(LW / 2, LH * .15 + 60, GRUND[d.a], 22); } N.puff(.5, .5, d.a === 'loch' ? 500 : 1300); if (d.a !== 'loch') d.weg = d.a === 'fels' || d.a === 'balken';
        if (leben <= 0) { z = 'ende'; maxRein = Math.max(maxRein, rein); weite.neu(strecke); ctx.after(() => ctx.finish({ score: punkte, note: T(`Letztes Leben: ${GRUND[d.a]}.`, `Last life: ${GRUND[d.a]}.`), extra: auf.nach({ steine: steineN, spruenge, m: strecke, knapp, rein: maxRein }), facts: [[T('Tiefe', 'Depth'), num(strecke) + ' m'], [T('Rauten', 'Diamonds'), num(steineN)], [T('Höchster Faktor', 'Top multiplier'), '×' + num(maxF)], [T('Knapp ausgewichen', 'Close dodges'), num(knapp)], [T('Höchsttempo', 'Top speed'), num(vMax * 3.6) + ' km/h'], [T('Zeit', 'Time'), N.uhr(zeit * 1000)]] }), 1000); }
      }; let vMax = 0;
      const plus = (p, t, h = 1.6) => { punkte += p; set('p', num(punkte)); rek.pruef(punkte); if (t) { const [x, y] = proj(xp, h + 1.4, P); F.text(x, y, t, 24); } };
      const seite = r => { if (z !== 'spiel') return; bewegt = true; const n = klemm(spur + r, 0, 2); if (n === spur) return; gleisAlt = spur; spur = n; wechselT = zeit; if (hoehe <= 0) { const [x, y] = proj(xp, 0, P); F.splitter(x, y - 4, { n: 5, kraft: .7, richtung: r > 0 ? Math.PI : 0, farben: [rolle().gut, C('ink')] }); } N.ton(240, .09, 'triangle', .2, 380); N.puff(.08, .12, 2600); };
      const springe = () => { if (z !== 'spiel') return; bewegt = true; if (hoehe > 0) { gemerkt = zeit; return; } duck = 0; vh = 7.2; hoehe = .01; N.ton(200, .2, 'triangle', .28, 520); }, ducke = () => { if (z !== 'spiel') return; bewegt = true; if (hoehe > 0) vh = Math.min(vh, -9); duck = .62; N.ton(300, .12, 'triangle', .2, 150); }; let gemerkt = -9;
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); schutz -= t; schild -= t; duck -= t; landT += t; const ziel = (spur - 1) * SP, alt = xp; xp += (ziel - xp) * (1 - Math.exp(-17 * t)); kipp += (klemm((xp - alt) / Math.max(t, .001) * .12, -1, 1) - kipp) * Math.min(1, t * 14);
        kurve += (Math.sin(weg / 95) * Math.sin(weg / 41) * .0042 - kurve) * Math.min(1, t * 2); huegel += (Math.sin(weg / 70 + 2) * .0022 - huegel) * Math.min(1, t * 2);
        if (hoehe > 0) { hoehe += vh * t; vh -= 22.5 * t; if (hoehe <= 0) { hoehe = 0; landT = 0; { const [x, y] = proj(xp, 0, P); F.ruck(4, 0, 1); for (const q of [0, Math.PI]) F.splitter(x, y, { n: 4, kraft: .7, richtung: q, farben: [C('ink'), rolle().gut] }); } N.puff(.12, .25, 700); if (zeit - gemerkt < .16) { gemerkt = -9; springe(); } } }
        if (z === 'spiel') {
          const soll = Math.min(K.vm, K.v + K.a * weg / 24); v += (soll - v) * Math.min(1, t * 1.4); vMax = Math.max(vMax, v); const vor = weg; weg += v * t; if (bewegt) strecke = weg; if (weltBei(vor) !== weltBei(weg)) { schild = 2.4; { const b = 100 * Math.round(weg / WELT); plus(b, '+' + num(b), 1); F.ruck(8, 0, 1); } ctx.sound('win'); }
          if (Math.floor(vor / 5) !== Math.floor(weg / 5) && hoehe <= 0) N.puff(.03, .07, 1900); bau();
          for (const d of dinge) {
            if (d.a === 'zug') { if (d.pos === undefined) d.pos = d.s + 30; d.pos = d.s + Math.max(-20, (d.s - weg) * .55); if (!d.horn && d.s - weg < v * 1.5) { d.horn = 1; N.ton(330, .35, 'sawtooth', .08); N.ton(415, .35, 'sawtooth', .07); } }
            if (d.s > weg + 1) break; if (d.durch || d.weg) continue; const auf = Math.abs(xp - (d.l - 1) * SP) < SP * .5;
            if (d.a === 'edel' || d.a === 'herz') { if (d.s < weg - 1 && d.s < vor) { d.durch = 1; continue; } if (auf && bewegt && Math.abs(hoehe - (d.h || 0)) < 1.15) { d.weg = true; { const [x, y] = proj((d.l - 1) * SP, (d.h || 0) + .6, P); F.splitter(x, y, { n: d.a === 'herz' ? 14 : 4, kraft: .9, richtung: -Math.PI / 2, farben: [rolle().gut, C('dki')] }); } if (d.a === 'herz') { if (leben < K.h) { leben++; set('h', leben); plus(0, T('+1 Leben', '+1 life')); } else plus(50, '+50'); ctx.sound('win'); } else { steineN++; kette++; rein++; const f = faktor(); maxF = Math.max(maxF, f); plus(3 * f); if (kette % 15 === 0 && f <= 5 && kette <= 60) { plus(0, '×' + f); set('x', '×' + f); ctx.sound('win'); stups(ctx, 'x'); const [x, y] = proj(xp, .8, P); F.ring(x, y, 120, rolle().gut, 14); F.ruck(5, 0, -1); F.splitter(x, y, { n: 14, kraft: 1.2, farben: [rolle().gut, C('ink')] }); } else ctx.sound('combo', 1 + kette % 15); } } continue; }
            if (d.s > weg) continue; d.durch = 1;
            if (d.a === 'reihe') { if (bewegt && schutz <= 0) { plus(5 * faktor()); const a = d.r[gleisAlt]; if (a !== 'frei' && zeit - wechselT < .34 && gleisAlt !== spur) { knapp++; plus(10 * faktor(), T('Knapp', 'Close')); CK.sound('hit'); { const r = gleisAlt > spur ? 1 : -1, [x, y] = proj(xp + r * .8, .7, P); F.ruck(6, -r, 0); F.splitter(x, y, { n: 10, richtung: r > 0 ? 0 : Math.PI, farben: [rolle().gut, C('ink')] }); } } } continue; }
            if (d.a === 'tor' || !auf || schutz > 0) continue;
            if (d.a === 'loch') { if (hoehe < .28) treffer(d); else { spruenge++; plus(5 * faktor()); } } else if (d.a === 'balken') { if (duck <= 0) treffer(d); else plus(5 * faktor()); } else treffer(d);
            if (z !== 'spiel') break;
          }
          if (dinge.length && dinge[0].s < weg - 12) dinge = dinge.filter(d => d.s > weg - 12); set('m', num(strecke) + ' m');
        } else if (z === 'ende') { v *= Math.exp(-3 * t); weg += v * t; }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_LORE, text: N.isTouch() ? T('Wischen: links und rechts wechselt die Spur, hoch springt, runter duckt.', 'Swipe: left and right change lanes, up jumps, down ducks.') : T('Pfeiltasten: links und rechts wechselt die Spur, hoch springt, runter duckt.', 'Arrow keys: left and right change lanes, up jumps, down ducks.'), fn() {
        z = 'spiel'; zeit = 0; v = K.v * .6; schild = 2; ctx.frame(schritt); let ab = null;
        ctx.on(feld, 'pointerdown', e => { if (e.button || !e.isPrimary) return; ab = { x: e.clientX, y: e.clientY }; });
        ctx.on(document, 'pointermove', e => { if (!ab || !e.isPrimary) return; const dx = e.clientX - ab.x, dy = e.clientY - ab.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; if (Math.abs(dx) > Math.abs(dy)) seite(dx > 0 ? 1 : -1); else if (dy < 0) springe(); else ducke(); ab = null; });
        ctx.on(document, 'pointerup', e => { if (!ab || !e.isPrimary) return; const r = feld.getBoundingClientRect(), x = (ab.x - r.left) / r.width, y = (ab.y - r.top) / r.height; ab = null; if (x < .34) seite(-1); else if (x > .66) seite(1); else if (y < .55) springe(); else ducke(); }); ctx.on(document, 'pointercancel', () => { ab = null; });
        ctx.on(document, 'keydown', e => { if (!frei(e)) return; const k = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'o', w: 'o', ' ': 'o', ArrowDown: 'u', s: 'u' }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k) return; e.preventDefault(); if (e.repeat) return; k === 'l' ? seite(-1) : k === 'r' ? seite(1) : k === 'o' ? springe() : ducke(); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Gleiter ================= */
  const I_GLEIT = '<path d="M5 5h38v38H5z"/><path d="M5 5h11v11H5zM32 27h11v16H32z"/><circle cx="13" cy="35" r="4"/><path d="M20 35h7M24.500 32l3 3-3 3"/><circle cx="36" cy="13" r="3.500"/>';
  CK.css(`.g-gleiter .gl-kn{position:absolute;z-index:4;left:var(--pad);right:var(--pad);bottom:12px;display:flex;justify-content:space-between;gap:10px;pointer-events:none}.g-gleiter .gl-kn .btn{pointer-events:auto;min-height:48px;padding:8px 22px;font-size:18px}@media(max-width:480px){.g-gleiter .gl-kn .btn{min-height:44px;padding:6px 16px;font-size:16px}}`);
  CK.game({
    id: 'gleiter', key: '', name: T('Gleiter', 'Slider'), group: 'mind', desc: T('Rutschen, bis eine Wand kommt', 'Slide until you hit a wall'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieb den Stein in eine Richtung, er hält erst am nächsten Block. Bring ihn in möglichst wenigen Zügen in den Ring. Jeder gelöste Raum bringt Zeit, die Raute bringt Extrapunkte.', 'Push the piece and it only stops at the next block. Get it into the ring in as few moves as you can. Every solved room adds time, the diamond adds points.'),
    icon: I_GLEIT, isNew: true, tags: ['rätsel', 'logik', 'puzzle', 'planen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1300, 1300, 1200), unit: T('Punkte', 'points'), limit: [0, 30000],
    mount(ctx) {
      const K = { leicht: { n: 7, n1: 8, t0: 2, t1: 7, je: .45, t: 90, plus: 11, sand: 5, pfeil: 9 }, mittel: { n: 7, n1: 9, t0: 3, t1: 9, je: .5, t: 90, plus: 12, sand: 3, pfeil: 6 }, schwer: { n: 8, n1: 10, t0: 4, t1: 12, je: .6, t: 90, plus: 13, sand: 2, pfeil: 4 } }[ctx.opts.stufe];
      const RI = { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] }, Z = 60, rek = rekord(ctx, t => F.text(LW / 2, Y0 + raum.n * Z * .5, t, 30));
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['r', 1, T('Raum', 'Room')], ['g', '0', T('Züge', 'Moves')], ['z', K.t + ' s', T('Zeit', 'Time')], rek.hud], T('Rutschrätsel: Pfeiltasten schieben den Stein, Rücktaste nimmt einen Zug zurück', 'Sliding puzzle: arrow keys push the piece, backspace takes a move back'));
      const kn = h(`<div class="gl-kn" hidden><button class="btn" type="button" data-ruck>${T('Zug zurück', 'Undo')}</button><button class="btn" type="button" data-neu>${T('Neuer Raum, −10 s', 'New room, −10 s')}</button></div>`); feld.append(kn);
      const set = N.setzer(ctx), F = wucht(ctx), auf = N.auftrag(ctx, [
        ['p3', T('3 Räume in Folge mit den wenigsten Zügen', '3 rooms in a row in the fewest moves'), w => w.maxSerie >= 3], ['pe', T('Hol eine Raute und löse den Raum', 'Grab a diamond and solve the room'), w => w.perlen >= 1], ['r8', T('Löse 8 Räume', 'Solve 8 rooms'), w => w.geloest >= 8],
        ['z7', T('Löse einen Raum mit 7 oder mehr Zügen Tiefe', 'Solve a room at least 7 moves deep'), w => w.tief >= 7], ['p5', T('5 Rauten in einer Runde', '5 diamonds in one round'), w => w.perlen >= 5], ['r15', T('Löse 15 Räume', 'Solve 15 rooms'), w => w.geloest >= 15]]);
      let z = 'start', zeit = 0, uhr = K.t, raum = null, nr = 0, pos = [0, 0], zug = 0, verlauf = [], bahn = null, warte = '', punkte = 0, geloest = 0, serie = 0, maxS = 0, perlenN = 0, tief = 0, hat = false, rein = 0, raus = 0, druck = [0, 0, 0], spur = [], warn = 11, LW, LH, X0, Y0, tipp = '', tippZ = 0, gesehen = {}, muede = 0, alleZ = 0, alleI = 0, idealN = 0, auflT = -1;
      /* Rätsel: Zustand ist nur das Feld, auf dem der Stein ruht. Deshalb findet die Breitensuche sicher den kürzesten Weg. */
      const gleite = (R, p, d) => {
        let [dx, dy] = RI[d], [x, y] = p; const weg = [[x, y]]; for (let i = 0; i < 160; i++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R.n || ny >= R.n || R.f[ny * R.n + nx] === '#') return { weg, ende: [x, y] }; x = nx; y = ny; weg.push([x, y]); const f = R.f[y * R.n + x]; if (R.ziel === y * R.n + x) return { weg, ende: [x, y], ziel: true }; if (f === 's') return { weg, ende: [x, y] }; if (RI[f]) [dx, dy] = RI[f]; } return null; // Pfeile im Kreis
      };
      const suche = (R, p) => { // kürzeste Wege von p: tiefe je Ruhefeld, erste Berührung je Feld, Weg zum Ziel
        const s = p[1] * R.n + p[0], da = new Map([[s, '']]), beruehrt = new Map([[s, 0]]); let rand = [s], loesung = null; while (rand.length) { const neu = []; for (const a of rand) for (const d of 'lrou') { const g = gleite(R, [a % R.n, Math.floor(a / R.n)], d); if (!g) return null; const w = da.get(a) + d; for (const [x, y] of g.weg) { const k = y * R.n + x; if (!beruehrt.has(k)) beruehrt.set(k, w.length); } if (g.ziel) { if (loesung === null) loesung = w; continue; } const e = g.ende[1] * R.n + g.ende[0]; if (!da.has(e)) { da.set(e, w); neu.push(e); } } rand = neu; } return { da, beruehrt, loesung };
      };
      const baue = () => {
        const n = Math.min(K.n1, K.n + Math.floor(nr / 4)), soll = Math.min(K.t1, Math.floor(K.t0 + nr * K.je)); let best = null;
        for (let v = 0; v < 90 && (!best || best.t < soll); v++) {
          const f = Array(n * n).fill('.'), q = n * n, setze = (a, k) => { for (let i = 0; i < k; i++) { const o = Math.floor(CK.rand() * q); if (f[o] === '.') f[o] = a; } }; setze('#', Math.round(q * zw(.13, .24))); if (nr >= K.sand) setze('s', 1 + Math.floor(CK.rand() * 3)); if (nr >= K.pfeil) { const k = 1 + Math.floor(CK.rand() * 3); for (let i = 0; i < k; i++) setze(CK.pick(['l', 'r', 'o', 'u']), 1); }
          const s = Math.floor(CK.rand() * q); if (f[s] !== '.') continue; const R = { n, f, ziel: -1, start: [s % n, Math.floor(s / n)] }, e = suche(R, R.start); if (!e) continue; const da = [...e.beruehrt].filter(([k, t]) => f[k] === '.' && k !== s && t <= soll).sort((a, b) => b[1] - a[1]); if (!da.length) continue; const t = da[0][1]; if (best && best.t >= t) continue;
          const wahl = da.filter(a => a[1] === t); R.ziel = wahl[Math.floor(CK.rand() * wahl.length)][0]; const l = suche(R, R.start); if (!l || !l.loesung) continue; best = { R, t: l.loesung.length, l };
        }
        const { R, l } = best; R.min = l.loesung.length; R.loes = l.loesung; R.perle = -1; const auf1 = new Set(); let p = R.start; for (const d of l.loesung) { const g = gleite(R, p, d); g.weg.forEach(([x, y]) => auf1.add(y * n + x)); p = g.ende; }
        const neben = []; for (const [a] of l.da) for (const d of 'lrou') { const g = gleite(R, [a % n, Math.floor(a / n)], d); if (g.ziel || g.weg.length < 2) continue; for (const [x, y] of g.weg) { const k = y * n + x; if (R.f[k] === '.' && !auf1.has(k)) neben.push([k, g.ende]); } } CK.shuffle(neben); for (const [k, e] of neben.slice(0, 12)) if (suche(R, e).loesung) { R.perle = k; break; }
        return R;
      };
      const frisch = () => { raum = baue(); pos = [...raum.start]; zug = 0; verlauf = []; bahn = null; warte = ''; hat = false; rein = 0; spur = []; set('r', num(nr + 1)); zeigZug(); if (V1) mass(V1); const neu = raum.f.includes('s') && !gesehen.s ? 's' : raum.f.some(q => RI[q]) && !gesehen.p ? 'p' : ''; if (neu) { gesehen[neu] = 1; tipp = neu === 's' ? T('Schraffierte Felder bremsen', 'Hatched cells stop you') : T('Pfeile lenken um', 'Arrows turn you'); tippZ = 4; } };
      const zeigZug = () => set('g', T(`${num(zug)}, ideal ${num(raum.min)}`, `${num(zug)}, best ${num(raum.min)}`));
      // Auflösung: der kürzeste Weg vom Start, Zug für Zug nummeriert
      const loesung = (g, m) => {
        let p = raum.start, rest = ctx.reduced ? 1e3 : auflT * 34; const dkl = C('dunkel'), hell = C('dki'), ecken = [], linien = []; for (const d of raum.loes) { if (rest <= 0) break; const w = gleite(raum, p, d), l = w.weg, k = Math.min(l.length - 1, rest), i = Math.floor(k), a = l[i], b = l[Math.min(i + 1, l.length - 1)]; linien.push([...l.slice(0, i + 1), [a[0] + (b[0] - a[0]) * (k - i), a[1] + (b[1] - a[1]) * (k - i)]].map(q => [X0 + m(q[0]), Y0 + m(q[1])])); rest -= l.length - 1; if (rest >= 0) ecken.push(w.ende); p = w.ende; }
        g.lineCap = g.lineJoin = 'round'; for (const [b, f] of [[15, dkl], [7, hell]]) for (const l of linien) N.strich(g, f, b, ...l); g.lineCap = 'butt'; g.lineJoin = 'miter'; N.ring(g, X0 + m(raum.start[0]), Y0 + m(raum.start[1]), 13, dkl, 10); N.ring(g, X0 + m(raum.start[0]), Y0 + m(raum.start[1]), 13, hell, 5);
        ecken.forEach(([x, y], i) => { if (ecken.findIndex(e => e[0] === x && e[1] === y) < i) return; platte(g, dkl, X0 + m(x) - 21, Y0 + m(y) - 17, 38, 34); schrift(g, num(i + 1), X0 + m(x), Y0 + m(y), 25, hell); });
      };
      const zeigLoesung = vor => { auflT = 0; spur = []; tipp = vor + T(`Kürzeste Lösung: ${num(raum.min)} ${raum.min === 1 ? 'Zug' : 'Züge'}`, `Shortest solution: ${num(raum.min)} ${raum.min === 1 ? 'move' : 'moves'}`); tippZ = 3; };
      let beule = null, warnT = 0; // Block, gegen den der Stein geprallt ist
      const zeichne = V => {
        const g = V.g, n = raum.n, B = n * Z, m = i => i * Z + Z / 2, bg = C('bg'), ink = C('ink'), acc = C('acc'), zwei = C('zwei'), dkl = C('dunkel'), tief = C('deep'), wand = deutlich(tief, dkl, C('mute')), [px, py] = bahn ? bahn.jetzt : pos, zi = raum.ziel % n, zj = Math.floor(raum.ziel / n), zx = X0 + m(zi), zy = Y0 + m(zj), S = F.bild(V), offen = raus > 0 ? raus : rein, knapp = z === 'spiel' && uhr < 10;
        const lb = X0 - 12 - S.l, breit = lb > 150;
        // Seiten: links der Raum, rechts die Züge gegen das Ideal und die Serie
        if (breit) {
          const o = S.o, ho = S.u - o, sx = X0 + B + 12; platte(g, tief, S.l - 160, o, lb + 160 - 34 - ho * KIPP, ho); platte(g, tief, sx + 34, o, S.r - sx + 160, ho);
          const cl = S.l + 16 + (lb - 60) / 2, gr = Math.min(230, lb * (nr > 8 ? .5 : .74)); schrift(g, num(nr + 1), cl, LH * .4, gr, ink); schrift(g, T('Raum', 'Room'), cl, LH * .4 + gr * .5 + 14, 30, ink);
          const x0 = sx + 34 + ho * KIPP + 14, rb = S.r - 26 - x0, sp = Math.min(8, Math.max(3, Math.floor(rb / 34))), w = Math.min(46, rb / sp), anz = Math.max(raum.min, zug); schrift(g, T('Züge', 'Moves'), x0, LH * .15, 30, ink, { al: 'left' });
          for (let i = 0; i < Math.min(anz, sp * 3); i++) { const x = x0 + (i % sp) * w, y = LH * .15 + 28 + Math.floor(i / sp) * 42, f = i >= raum.min ? wand : i < zug ? acc : bg, neu = i === zug - 1 && !ctx.reduced ? 1 + .5 * Math.max(0, 1 - zugT * 6) : 1; platte(g, f, x - (w - 8) * (neu - 1) / 2, y - 17 * (neu - 1), (w - 8) * neu, 34 * neu); }
          if (serie > 0) { schrift(g, T('Ideal in Folge', 'Perfect in a row'), x0, LH * .57, Math.min(26, rb * .125), ink, { al: 'left' }); const k = 1 + .35 * Math.max(0, 1 - rein * 2) * (ctx.reduced ? 0 : 1); schrift(g, '×' + num(serie), x0, LH * .57 + 60, Math.min(92, 62 + serie * 6) * k, C('acct'), { al: 'left' }); }
        }
        else if (tippZ <= 0) { const w = Math.min(30, LW * .55 / Math.max(raum.min, zug)); for (let i = 0; i < Math.max(raum.min, zug); i++) platte(g, i >= raum.min ? wand : i < zug ? acc : tief, X0 - 8 + i * w, 9, w - 5, 20); if (serie > 0) schrift(g, T(`Ideal ×${num(serie)}`, `Perfect ×${num(serie)}`), LW - 12, 19, 22, C('acct'), { al: 'right' }); }
        // Rahmen und Feld: Der Rand hält den Stein auf wie ein Block
        const rr = 12 + (knapp && !ctx.reduced ? 5 * Math.max(0, 1 - warnT * 3) : 0); g.fillStyle = knapp ? acc : wand; g.fillRect(X0 - rr, Y0 - rr, B + rr * 2, B + rr * 2); g.fillStyle = bg; g.fillRect(X0 - 2, Y0 - 2, B + 4, B + 4);
        const ax = raus > 0 ? zi : raum.start[0], ay = raus > 0 ? zj : raum.start[1], auf = (i, j) => { if (ctx.reduced) return klemm(offen * 1.6, 0, 1); return eo(offen * 1.7 - .7 * Math.hypot(i - ax, j - ay) / (n * 1.42)); };
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const k = j * n + i, q = raum.f[k], e = auf(i, j); if (e <= 0) continue; let x = X0 + m(i), y = Y0 + m(j); if (beule && beule.k === k) { const b = beule.t * 9; x += beule.dx * b; y += beule.dy * b; }
          const pf = RI[q], h1 = (q === '#' ? Z / 2 : Z / 2 - 2) * e; g.fillStyle = q === '#' ? wand : pf ? zwei : tief; g.fillRect(x - h1, y - h1, h1 * 2, h1 * 2); if (e < .6) continue;
          if (q === '#') { g.fillStyle = CK.mix(wand, C('dki'), .16); g.fillRect(x - h1 + 5, y - h1 + 5, h1 * 2 - 10, 7); }
          else if (q === 's') { g.save(); g.beginPath(); g.rect(x - 24, y - 24, 48, 48); g.clip(); for (let k = -2; k < 3; k++) N.strich(g, wand, 6, [x + k * 17 - 26, y + 26], [x + k * 17 + 26, y - 26]); g.restore(); }
          else if (pf) { const [dx, dy] = pf, w = zug || bahn || zeit ? (ctx.reduced ? 0 : (zeit * 1.6) % 1 * 5) : 0, f = C('bi'); for (const k of [-13, 4]) { const u = x + dx * (k + w), v = y + dy * (k + w); N.strich(g, f, 7, [u - dy * 14 - dx * 4, v - dx * 14 - dy * 4], [u + dx * 10, v + dy * 10], [u + dy * 14 - dx * 4, v + dx * 14 - dy * 4]); } }
          if (raum.perle === k && !hat) { const r = 21 + (ctx.reduced ? 0 : 1.5 * Math.sin(zeit * 5)); N.raute(g, x, y, r + 4, dkl, .8); N.raute(g, x, y, r, zwei, .8); N.vieleck(g, [[x, y - r], [x + r * .8, y], [x, y]], CK.mix(zwei, C('dki'), .55)); }
        }
        const ez = auf(zi, zj); if (ez > 0) { const p = ctx.reduced ? 0 : Math.sin(zeit * 4); N.ring(g, zx, zy, (20 + p) * ez, ink, 8 * ez); if (!bahn) N.kreis(g, zx, zy, 6 * ez, acc); }
        // Bahn des Zugs als breites Band, dann der Stein
        for (let i = 1; i < spur.length; i++) { const a = spur[i - 1], b = spur[i], k = i / spur.length; g.lineCap = 'square'; N.strich(g, deutlich(tief, zwei, acc) === zwei ? zwei : CK.mix(tief, zwei, .85), 36 * k, [X0 + m(a[0]), Y0 + m(a[1])], [X0 + m(b[0]), Y0 + m(b[1])]); g.lineCap = 'butt'; }
        const ks = raus > 0 ? klemm(raus, 0, 1) : eo(rein * 2); if (ks > 0) {
          const st = ctx.reduced ? 0 : druck[2], dr = bahn ? .16 * klemm(bahn.v / 26, 0, 1) : -.26 * st, wx = Math.abs(druck[0]), wy = Math.abs(druck[1]), r = 25 * ks, bw = r * (1 + (wx ? dr : -dr * .7)), bh = r * (1 + (wy ? dr : -dr * .7)), kx = X0 + m(px) + (bahn ? 0 : druck[0] * (r - bw)), ky = Y0 + m(py) + (bahn ? 0 : druck[1] * (r - bh)), fs = muede ? C('mute') : acc;
          g.fillStyle = dkl; g.fillRect(kx - bw - 4, ky - bh + 4, bw * 2, bh * 2); g.fillStyle = fs; g.fillRect(kx - bw, ky - bh, bw * 2, bh * 2); if (hat) { N.raute(g, kx, ky, r * .66, dkl, .8); N.raute(g, kx, ky, r * .5, zwei, .8); } else platte(g, C('acci'), kx - bw * .48, ky - bh * .2, bw * .84, bh * .4, .3);
          if (z === 'spiel' && !bahn && rein >= 1 && !raus) for (const d of 'lrou') { const w = gleite(raum, pos, d); if (!w || w.weg.length < 2) continue; const [dx, dy] = RI[d], hub = ctx.reduced ? 0 : 2.5 * Math.sin(zeit * 6), cx = X0 + m(px) + dx * (43 + hub), cy = Y0 + m(py) + dy * (43 + hub); N.strich(g, ink, 6, [cx - dx * 7 - dy * 11, cy - dy * 7 - dx * 11], [cx + dx * 3, cy + dy * 3], [cx - dx * 7 + dy * 11, cy - dy * 7 + dx * 11]); if (ctx.opts.stufe === 'leicht' && !w.ziel) N.ring(g, X0 + m(w.ende[0]), Y0 + m(w.ende[1]), 11, ink, 4); }
        }
        if (auflT >= 0) loesung(g, m);
        if (tippZ > 0) { let gr = 21; g.font = `italic 900 ${gr}px ${SCHR}`; let b = g.measureText(tipp).width; const pl = breit ? lb - 60 : LW - 40; if (b > pl) { gr *= pl / b; b = pl; } const x = breit ? S.l + 24 + (lb - 60) / 2 : LW / 2, y = breit ? LH * .4 + Math.min(230, lb * .74) * .5 + 66 : 22; g.globalAlpha = Math.min(1, tippZ * 3); platte(g, acc, x - b / 2 - 16, y - gr * .85, b + 28, gr * 1.7); schrift(g, tipp, x, y, gr, C('acci')); g.globalAlpha = 1; }
        F.draw(V);
      }; let zugT = 9;
      const mass = V => { const B = raum.n * Z, eng = V.pw / V.ph < 1.45 || V.pw < 620, oben = eng ? 46 : 16; let lw = B + 32, lh = B + oben + 16; if (eng) { const px1 = Math.min(V.pw / lw, (V.ph - 56) / lh); lh += 56 / Math.max(.2, px1); } V.fest(lw, lh); LW = lw; LH = lh; X0 = 16; Y0 = oben; }; let V1 = null; frisch(); const V = V1 = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const melde = () => { const l = z === 'spiel' && !bahn && rein >= 1 && !raus; if (melde.k === [nr, pos, l, z, punkte].join()) return; melde.k = [nr, pos, l, z, punkte].join(); N.daten(feld, { zustand: z, ruht: l ? 1 : 0, zug, min: raum.min, loesung: l ? suche(raum, pos).loesung || '' : '', raum: nr + 1, punkte }); };
      const schieb = d => {
        if (z !== 'spiel' || raus > 0) return; if (bahn || rein < 1) { warte = d; return; } const g = gleite(raum, pos, d); if (!g || g.weg.length < 2) { druck = [...RI[d], 1]; F.ruck(2.5, ...RI[d]); N.ton(110, .08, 'square', .1, 80); return; }
        verlauf.push([[...pos], hat]); zug++; zugT = 0; zeigZug(); druck = [...RI[d], 0]; F.splitter(X0 + pos[0] * Z + 30 - RI[d][0] * 24, Y0 + pos[1] * Z + 30 - RI[d][1] * 24, { n: 5, kraft: .7, richtung: Math.atan2(-RI[d][1], -RI[d][0]) }); bahn = { ...g, i: 0, q: 0, jetzt: g.weg[0], v: 9 }; N.puff(.22, .16, 1500);
      };
      const zurueck = () => { if (z !== 'spiel' || bahn || raus > 0 || !verlauf.length) return; [pos, hat] = verlauf.pop(); zug++; zeigZug(); spur = []; CK.sound('tick'); N.ton(420, .12, 'triangle', .15, 260); };
      const andern = () => { if (z !== 'spiel' || raus > 0 || bahn) return; uhr -= 10; serie = 0; raus = 1; raus2 = .8; zeigLoesung(''); N.puff(.4, .25, 600); }; let raus2 = 0;
      const gewonnen = () => {
        const gut = zug <= raum.min; geloest++; alleZ += zug; alleI += raum.min; if (gut) idealN++; tief = Math.max(tief, raum.min); let p = 25 + 10 * raum.min; if (gut) { serie++; maxS = Math.max(maxS, serie); p = Math.round(p * (1.4 + Math.min(4, serie - 1) * .1)); } else { serie = 0; p = Math.max(20, Math.round(p - (zug - raum.min) * 4)); } if (hat) { perlenN++; p += 30; } punkte += p; const plus = Math.max(3, Math.round(K.plus - geloest * .55 + raum.min * .7)); uhr = Math.min(120, uhr + plus); set('p', num(punkte));
        { const x = X0 + (raum.ziel % raum.n) * Z + 30, y = Y0 + Math.floor(raum.ziel / raum.n) * Z + 30; F.ruck(gut ? 11 : 6, druck[0], druck[1]); F.splitter(x, y, { n: gut ? 32 : 16, kraft: gut ? 1.5 : 1 }); F.ring(x, y, gut ? 170 : 100, C('ink'), 16); if (gut) F.ring(x, y, 100, C('acc'), 20); stups(ctx, 'p'); } const x = X0 + (raum.ziel % raum.n) * Z + 30, y = Y0 + Math.floor(raum.ziel / raum.n) * Z + 20, xx = klemm(x, X0 + 90, X0 + raum.n * Z - 90); F.text(xx, y - 8, `+${num(p)}, +${num(plus)} s`, 30); if (gut) F.text(xx, y - 40, serie > 1 ? T(`Ideal, ${num(serie)} in Folge`, `Perfect, ${num(serie)} in a row`) : T('Ideal', 'Perfect'), 30 + Math.min(12, serie * 2), { f: C('dunkel'), i: C('dki') }); else F.text(xx, y - 48, T(`${num(zug)} Züge, ideal ${num(raum.min)}`, `${num(zug)} moves, best ${num(raum.min)}`), 20, { f: C('dunkel'), i: C('dki') }); rek.pruef(punkte); ctx.sound(gut ? 'win' : 'combo', 8); N.puff(.5, .3, 1800); raus = 1; raus2 = .35; };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); tippZ -= t; zugT += t; warnT += t; druck[2] = Math.max(0, druck[2] - t * 6); if (beule && (beule.t -= t * 7) <= 0) beule = null; if (auflT >= 0) auflT += t; if (z === 'ende') { raus = 0; rein = 1; } else if (raus2 > 0) raus2 -= t; else if (raus > 0) { raus -= t * 2.6; if (raus <= 0) { raus = 0; auflT = -1; tippZ = 0; nr++; frisch(); } } else if (rein < 1) rein = Math.min(1, rein + t * 1.9);
        if (z === 'spiel') {
          if (raus <= 0) uhr -= t;
          if (bahn) {
            bahn.v = Math.min(26, bahn.v + 60 * t); bahn.q += bahn.v * t; while (bahn && bahn.q >= 1) { bahn.q--; bahn.i++; const [x, y] = bahn.weg[Math.min(bahn.i, bahn.weg.length - 1)], k = y * raum.n + x; if (k === raum.perle && !hat) { hat = true; ctx.sound('combo', 10); F.splitter(X0 + x * Z + 30, Y0 + y * Z + 30, { n: 14, kraft: 1.1, farben: [C('zwei'), C('dunkel'), C('dki')] }); F.ring(X0 + x * Z + 30, Y0 + y * Z + 30, 62, C('dunkel')); tipp = T('Raute: +30, wenn du den Raum löst', 'Diamond: +30 once you solve the room'); tippZ = 1.6; } if (RI[raum.f[k]] && bahn.i < bahn.weg.length - 1) { N.ton(500, .1, 'triangle', .16, 760); }
              if (bahn.i >= bahn.weg.length - 1) { const l = bahn.weg, a = l[l.length - 2], e = l[l.length - 1], b = bahn; druck = [e[0] - a[0], e[1] - a[1], 1]; pos = [...b.ende]; bahn = null; spur = []; if (!b.ziel) { const [dx, dy] = druck, nx = pos[0] + dx, ny = pos[1] + dy, wucht = Math.min(1, .35 + l.length * .12); F.ruck(8 * wucht, dx, dy); F.splitter(X0 + pos[0] * Z + 30 + dx * 26, Y0 + pos[1] * Z + 30 + dy * 26, { n: 4 + Math.round(6 * wucht), kraft: .6 + .5 * wucht, richtung: Math.atan2(-dy, -dx) }); if (nx >= 0 && ny >= 0 && nx < raum.n && ny < raum.n) beule = { k: ny * raum.n + nx, dx, dy, t: wucht }; } if (b.ziel) gewonnen(); else { const sand = raum.f[pos[1] * raum.n + pos[0]] === 's'; if (sand) N.puff(.25, .3, 2600); else { CK.sound('tick'); N.puff(.13, .4, 420); N.ton(90, .12, 'sine', .3, 50); } if (warte) { const w = warte; warte = ''; schieb(w); } } } }
            if (bahn) { const a = bahn.weg[bahn.i], b = bahn.weg[bahn.i + 1]; bahn.jetzt = [a[0] + (b[0] - a[0]) * bahn.q, a[1] + (b[1] - a[1]) * bahn.q]; spur.push([...bahn.jetzt]); if (spur.length > 12) spur.shift(); }
          } else if (rein >= 1 && warte && !raus) { const w = warte; warte = ''; schieb(w); }
          const s = Math.ceil(uhr); set('z', num(Math.max(0, s)) + ' s'); if (uhr < 10 && s !== warn) { warn = s; warnT = 0; if (s > 0) { CK.sound('tick'); stups(ctx, 'z'); } } $('[data-z]', ctx.el).classList.toggle('knapp', uhr < 10);
          if (uhr <= 0 && !bahn) { z = 'ende'; muede = 1; kn.hidden = true; CK.sound('end'); F.schlag(12); zeigLoesung(T('Zeit um. ', 'Time is up. ')); ctx.after(() => ctx.finish({ score: punkte, note: T(`Zeit abgelaufen in Raum ${num(nr + 1)}, ideal wären ${num(raum.min)} ${raum.min === 1 ? 'Zug' : 'Züge'} gewesen.`, `Time ran out in room ${num(nr + 1)}, solvable in ${num(raum.min)} ${raum.min === 1 ? 'move' : 'moves'}.`), extra: auf.nach({ maxSerie: maxS, perlen: perlenN, geloest, tief }), facts: [[T('Gelöste Räume', 'Rooms solved'), num(geloest)], [T('Ideal gelöst', 'Solved perfectly'), T(`${num(idealN)} von ${num(geloest)}`, `${num(idealN)} of ${num(geloest)}`)], [T(`Züge, ideal ${num(alleI)}`, `Moves, best ${num(alleI)}`), num(alleZ)], [T('Längste Serie ohne Umweg', 'Longest perfect streak'), num(maxS)], [T('Tiefster Raum', 'Deepest room'), T(`${num(tief)} Züge`, `${num(tief)} moves`)], [T('Rauten', 'Diamonds'), num(perlenN)]] }), 2200); }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_GLEIT, text: N.isTouch() ? T('Wisch in eine Richtung. Der Stein rutscht, bis ihn etwas aufhält.', 'Swipe in a direction. The piece slides until something stops it.') : T('Pfeiltasten schieben den Stein. Er rutscht, bis ihn etwas aufhält. Rücktaste nimmt einen Zug zurück.', 'Arrow keys push the piece. It slides until something stops it. Backspace takes a move back.'), fn() {
        z = 'spiel'; zeit = 0; kn.hidden = false; ctx.frame(schritt); let ab = null; N.druck(ctx, kn, b => { if ('ruck' in b.dataset) zurueck(); else andern(); });
        ctx.on(feld, 'pointerdown', e => { if (e.button || !e.isPrimary || e.target.closest('button')) return; ab = [e.clientX, e.clientY]; }); const los = (dx, dy) => schieb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'u' : 'o');
        ctx.on(document, 'pointermove', e => { if (!ab || !e.isPrimary) return; const dx = e.clientX - ab[0], dy = e.clientY - ab[1]; if (Math.hypot(dx, dy) < 26) return; ab = null; los(dx, dy); }); ctx.on(document, 'pointercancel', () => { ab = null; });
        ctx.on(document, 'pointerup', e => { if (!ab || !e.isPrimary) return; const r = feld.getBoundingClientRect(), x = (ab[0] - r.left - V.ox) / V.s - X0 - pos[0] * Z - 30, y = (ab[1] - r.top - V.oy) / V.s - Y0 - pos[1] * Z - 28; ab = null; if (Math.hypot(x, y) > 30) los(x, y); });
        ctx.on(document, 'keydown', e => { if (!frei(e)) return; if (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') { e.preventDefault(); if (!e.repeat) zurueck(); return; } const d = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'o', w: 'o', ArrowDown: 'u', s: 'u' }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!d) return; e.preventDefault(); if (!e.repeat) schieb(d); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Kette ================= */
  const I_SCHLANGE = '<path d="M7 11h22a9 9 0 0 1 0 18H18" stroke-dasharray="1 0"/><circle cx="10" cy="11" r="5"/><circle cx="23" cy="11" r="5"/><circle cx="37" cy="20" r="5"/><circle cx="26" cy="29" r="5"/><path d="M10 44v-9M6.500 38.500L10 35l3.500 3.500"/>';
  CK.game({
    id: 'schlange', key: '', name: T('Kette', 'Chain'), group: 'mind', desc: T('Drei gleiche Glieder verschwinden', 'Three alike disappear'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieß Glieder in die Kette. Drei gleiche nebeneinander verschwinden, und schließt sich die Lücke mit gleichen Gliedern, geht es von selbst weiter. Das vorderste Glied darf das Ende der Bahn nicht erreichen.', 'Shoot links into the chain. Three alike in a row disappear, and if the gap closes on matching links it keeps going. Never let the front link reach the end of the track.'),
    icon: I_SCHLANGE, isNew: true, tags: ['farben', 'zielen', 'planen', 'glieder', 'links'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(3500, 3500, 3200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { f: 3, zeit: 105, n: 24, je: 5, siegel: 2, x: .16 }, mittel: { f: 4, zeit: 88, n: 28, je: 6, siegel: 1, x: .12 }, schwer: { f: 4, zeit: 72, n: 32, je: 7, siegel: 1, x: .1 } }[ctx.opts.stufe], D = 27, R = 13.8, rek = rekord(ctx, t => F.text(WX, WY > 140 ? WY - 78 : WY + 78, t, 28));
      // Sechs satte Farben aus der Palette (b1 bis b5, Weiß), jede mit eigenem Zeichen. Die Glieder liegen immer auf der dunklen Bahn.
      const satt = f => { const dk = C('dunkel'), id = f + dk + 's'; let l = memo.get(id); if (l) return l; const c = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)), a = M.min(...c), b = M.max(...c); for (let u = 34; u < 190; u += 18) { l = '#' + c.map(q => M.round(b > a ? u + (q - a) / (b - a) * (255 - u) : q).toString(16).padStart(2, '0')).join(''); if (kon(l, dk) >= 5) break; } memo.set(id, l); return l; };
      const farbe = f => f === 5 ? C('dki') : satt(C(['b1', 'b4', 'b2', 'b3', 'b5'][f]));
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['w', 1, T('Welle', 'Wave')], ['r', 0, T('übrig', 'left')], ['s', K.siegel, T('Sicherungen', 'Fuses')], rek.hud], T('Kette: Pfeiltasten drehen, Leertaste schießt, X tauscht das Glied', 'Chain: arrow keys turn, space fires, X swaps the link'));
      const set = N.setzer(ctx), F = wucht(ctx), auf = N.auftrag(ctx, [
        ['k2', T('Löse eine Kettenreaktion aus', 'Set off a chain reaction'), w => w.kombo >= 2], ['w3', T('Erreiche Welle 3', 'Reach wave 3'), w => w.welle >= 3], ['g5', T('Räum 5 Glieder auf einmal ab', 'Clear 5 links at once'), w => w.gross >= 5],
        ['l2', T('Triff 2-mal durch eine Lücke', 'Hit twice through a gap'), w => w.luecken >= 2], ['k3', T('Dreifache Kettenreaktion', 'Triple chain reaction'), w => w.kombo >= 3], ['w5', T('Erreiche Welle 5', 'Reach wave 5'), w => w.welle >= 5]]);
      let z = 'start', zeit = 0, welle = 1, kette = [], vorrat = [], punkte = 0, siegel = K.siegel, winkel = -Math.PI / 2, dreh = 0, flug = null, lade = 0, jetzt = 0, dann = 1, wechsel = 0, bremse = 0, rueck = 0, pause = 0, kombo = 0, maxK = 0, gross = 0, luecken = 0, weg = 0, schuesse = 0, serie = 0, titel = '', titelZ = 0, puls = 0, rollt = true, treff = 0, LW, LH, WX, WY, PF = [], L = 1, ES = 4, V0 = null;
      /* Bahn: Stützpunkte weich verbunden, danach gleichmäßig alle ES Einheiten abgetastet. */
      const bahn = () => {
        const art = (welle - 1) % 3, p = [], hoch = LH > LW; if (art === 0) { const n = hoch ? 4 : 3, l = 42, r = LW - 42, oben = 40, d = Math.min(74, (LH - 150) / (n - 1)); WX = LW / 2; WY = LH - 44; p.push([(V0 ? N.sicht(V0).l : 0) - 40, oben]); for (let i = 0; i < n; i++) { const y = oben + i * d, a = i % 2 ? r : l, b = i % 2 ? l : r; for (let k = i ? 0 : 1; k <= 6; k++) p.push([a + (b - a) * k / 6, y + Math.sin(k / 6 * Math.PI) * (i % 2 ? -8 : 8)]); if (i < n - 1) p.push([b + (b > a ? 22 : -22), y + d / 2]); } const e = p[p.length - 1]; p.push([e[0], e[1] + 26]); }
        else if (art === 1) { WX = LW / 2; WY = LH / 2; const rx = LW / 2 - 34, ry = LH / 2 - 34, u = 1.42; for (let i = 0; i <= 60; i++) { const q = i / 60, w = -Math.PI * .5 + .5 - q * TAU * u, s = q * u * 47, c = Math.cos(w), t = Math.sin(w), e = .72; p.push([WX + Math.sign(c) * Math.abs(c) ** e * (rx - s), WY + Math.sign(t) * Math.abs(t) ** e * (ry - s)]); } p.unshift([p[0][0] + 26, -40]); }
        else { WX = LW / 2; WY = hoch ? LH * .36 : LH * .3; const a = 38, b = 98, u = LH - 38, w = LH - 97; p.push([a, -40], [a, LH * .25], [a, LH * .6], [a + 14, u - 26], [a + 60, u], [LW * .35, u], [LW * .5, u], [LW * .65, u], [LW - a - 60, u], [LW - a - 14, u - 26], [LW - a, LH * .6], [LW - a, LH * .3], [LW - a - 6, 46], [LW - a - 29, 30], [LW - b + 6, 46], [LW - b, LH * .3], [LW - b, LH * .55], [LW - b - 12, w - 22], [LW - b - 46, w], [LW * .5, w], [b + 46, w], [b + 12, w - 22], [b, LH * .55], [b, LH * .3]); }
        const roh = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 20; k++) { const t = k / 20, t2 = t * t, t3 = t2 * t; roh.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } roh.push(p[p.length - 1]); for (let v = 0; v < 2; v++) { const q = roh.map(a => [...a]), n = roh.length; for (let i = 1; i < n - 1; i++) { const m = Math.min(16, i, n - 1 - i); let x = 0, y = 0; for (let k = -m; k <= m; k++) { x += q[i + k][0]; y += q[i + k][1]; } roh[i] = [x / (2 * m + 1), y / (2 * m + 1)]; } }
        PF = [roh[0]]; let rest = ES; for (let i = 1; i < roh.length; i++) { let [ax, ay] = roh[i - 1]; const [bx, by] = roh[i]; let l = Math.hypot(bx - ax, by - ay); while (l >= rest) { const q = rest / l; ax += (bx - ax) * q; ay += (by - ay) * q; PF.push([ax, ay]); l -= rest; rest = ES; } rest -= l; } const alt = L; L = (PF.length - 1) * ES; if (alt > 10 && kette.length) for (const k of kette) k.s *= L / alt;
      };
      const ort = s => { if (s <= 0) { const [a, b] = PF, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / d * s, a[1] + (b[1] - a[1]) / d * s]; } const i = Math.min(PF.length - 2, Math.floor(s / ES)), q = Math.min(1, s / ES - i), a = PF[i], b = PF[i + 1]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
      const sicht = k => { const [x, y] = ort(k.s + k.o); return [x + (k.x || 0), y + (k.y || 0)]; };
      const farben = () => { const m = [...new Set([...kette.map(k => k.f), ...vorrat.slice(-12).map(k => k.f)])]; return m.length ? m : [0]; };
      const neueWelle = () => {
        const f = Math.min(6, K.f + Math.floor(welle / 2)), n = Math.min(90, K.n + (welle - 1) * K.je); kette = []; vorrat = []; let a = -1; for (let i = 0; i < n; i++) { a = i && CK.rand() < .42 ? a : Math.floor(CK.rand() * f); vorrat.push({ f: a, x: i > 5 && CK.rand() < K.x ? CK.pick(['uhr', 'bombe', 'rueck']) : '' }); }
        rollt = true; if (V0) bahn(); jetzt = CK.pick(farben()); dann = CK.pick(farben()); titel = T(`Welle ${welle}`, `Wave ${welle}`); titelZ = 2; set('w', num(welle)); flug = null; bremse = rueck = 0; kombo = 0;
      };
      const tempo = () => { const grund = L / Math.max(14, K.zeit * .86 ** (welle - 1)), kopf = kette.length ? kette[kette.length - 1].s / L : 0; return rollt ? L * .22 : bremse > 0 ? grund * .12 : grund * (kopf > .78 ? .55 : 1); };
      const glied = (g, x, y, f, r, extra = '') => {
        const q = r * .5, F1 = C('dunkel'); N.kreis(g, x, y, r, extra ? C('dki') : F1); N.kreis(g, x, y, r * (extra ? .84 : .95), farbe(f)); g.strokeStyle = g.fillStyle = F1; g.lineWidth = r * .25; g.beginPath(); // jedes Zeichen anders, damit Farben nicht allein entscheiden
        if (extra === 'uhr') { g.fillRect(x - q * .85, y - q, q * .62, q * 2); g.fillRect(x + q * .23, y - q, q * .62, q * 2); } else if (extra === 'bombe') { zacken(g, F1, x, y, r * .68, 7, .2, .5); } else if (extra === 'rueck') { for (const d of [-.08, .5]) { g.moveTo(x + r * d, y - q); g.lineTo(x + r * (d - .45), y); g.lineTo(x + r * d, y + q); } g.stroke(); }
        else if (f === 0) g.fillRect(x - q * 1.2, y - r * .17, q * 2.4, r * .34); else if (f === 1) N.kreis(g, x, y, r * .36, F1); else if (f === 2) { g.arc(x, y, q * .92, 0, 7); g.stroke(); } else if (f === 3) { g.moveTo(x - q * .85, y - q * .85); g.lineTo(x + q * .85, y + q * .85); g.moveTo(x + q * .85, y - q * .85); g.lineTo(x - q * .85, y + q * .85); g.stroke(); } else if (f === 4) { g.moveTo(x, y - q * 1.15); g.lineTo(x + q * 1.1, y + q * .75); g.lineTo(x - q * 1.1, y + q * .75); g.fill(); } else g.fillRect(x - q * .75, y - q * .75, q * 1.5, q * 1.5);
      };
      // Erstes Glied, das ein Strahl trifft
      const strahl = (x, y, w, mit = kette) => { const dx = Math.cos(w), dy = Math.sin(w); let b = null, t0 = 1e9; for (let i = 0; i < mit.length; i++) { if (mit[i].s < -8) continue; const [a, c] = sicht(mit[i]), px = a - x, py = c - y, l = px * dx + py * dy; if (l < 0) continue; const q = px * px + py * py - l * l, r = D * .92; if (q > r * r) continue; const t = l - Math.sqrt(r * r - q); if (t < t0) { t0 = t; b = i; } } return b === null ? null : { i: b, t: t0 }; };
      const nah = (i, j) => Math.abs(kette[i].s - kette[j].s) < D + 4;
      const gruppe = i => { const f = kette[i].f; let a = i, b = i; while (a > 0 && kette[a - 1].f === f && nah(a, a - 1)) a--; while (b < kette.length - 1 && kette[b + 1].f === f && nah(b, b + 1)) b++; return [a, b]; };
      let weich = null, weichZu = null, stoss = 0, biss = 0; // gemerkter Bahnverlauf, Rückstoß des Werfers, Zucken des Endes
      const zeichne = V => {
        const g = V.g, S = F.bild(V), bg = C('bg'), ink = C('ink'), acc = C('acc'), dkl = C('dunkel'), tief = C('deep'), kopf = kette.length ? kette[kette.length - 1] : null, voll = kopf ? klemm(kopf.s / L, 0, 1) : 0, eng = voll > .7, [ex, ey] = ort(L), pul = ctx.reduced ? 0 : Math.sin(puls), warn = deutlich(dkl, C('zwei'), ink);
        bahnen(g, S, CK.mix(bg, tief, .55), 210, 104); if (weichZu !== PF) { weichZu = PF; weich = new Path2D(); PF.forEach(([x, y], i) => i ? weich.lineTo(x, y) : weich.moveTo(x, y)); }
        g.lineCap = g.lineJoin = 'round'; for (const [b, f] of [[47, eng ? CK.mix(tief, acc, .55 + .35 * pul) : CK.mix(tief, acc, .28)], [37, dkl]]) { g.strokeStyle = f; g.lineWidth = b; g.stroke(weich); } g.lineCap = 'butt'; g.lineJoin = 'miter';
        // Rest der Bahn: Pfeile zum Ende, sobald es eng wird groß und hell
        if (kopf) for (let i = Math.max(2, Math.ceil((Math.max(0, kopf.s) + R + 14) / ES)); i < PF.length - 9; i += 8) { const [x, y] = PF[i], [a, b] = PF[i + 1], w = Math.atan2(b - y, a - x), r = eng ? 7 + pul : 4.5, c = Math.cos(w) * r, s = Math.sin(w) * r; N.strich(g, eng ? warn : CK.mix(dkl, C('dki'), .34), eng ? 4.5 : 3, [x - c + s, y - s - c], [x + c * .4, y + s * .4], [x - c - s, y - s + c]); }
        // Ende: ein Maul aus Zacken, das sich öffnet, je näher die Kette kommt. Daneben die Sicherungen.
        const mr = 27 + 5 * voll + 9 * biss + (eng ? pul * 2 : 0); zacken(g, eng ? warn : ink, ex, ey, mr, 9, ctx.reduced ? 0 : zeit * (.4 + 2 * voll), .74); N.kreis(g, ex, ey, 13 + 6 * voll, dkl); N.kreuz(g, ex, ey, 5.5 + voll * 2, eng ? warn : ink, 4.5); for (let i = 0; i < siegel; i++) { const sy = ey + 44 < LH - 4 ? ey + 38 : ey - 48; platte(g, dkl, ex + (i - siegel / 2) * 24 - 3, sy - 2, 22, 13); platte(g, acc, ex + (i - siegel / 2) * 24, sy, 18, 9); }
        if (z === 'spiel' && !flug && !rollt) { const t = strahl(WX, WY, winkel), l = t ? t.t : 900, f = farbe(jetzt); for (let d = 62; d < l - 8; d += 15) N.strich(g, f, 4, [WX + Math.cos(winkel) * d, WY + Math.sin(winkel) * d], [WX + Math.cos(winkel) * (d + 7), WY + Math.sin(winkel) * (d + 7)]); if (t) N.ring(g, WX + Math.cos(winkel) * l, WY + Math.sin(winkel) * l, R, ink, 3.5); }
        for (const k of kette) if (k.s >= -D) glied(g, ...sicht(k), k.f, R - .1, k.x1);
        if (bremse > 0) schrift(g, T(`langsam, noch ${Math.ceil(bremse)} s`, `slow, ${Math.ceil(bremse)} s left`), WX, WY + (WY + 66 < LH ? 60 : -62), N.gr(V, 17), ink, { rand: bg });
        // Werfer: vorn das Glied, das als Nächstes fliegt, dahinter das übernächste. Der Kranz zählt Treffer in Folge.
        const zu = lade * 30, rs = ctx.reduced ? 0 : stoss * 9, n = Math.min(10, serie); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i - 4.5) * .3, r0 = 43, r1 = i < n ? 53 : 48; N.strich(g, i < n ? farbe(jetzt) : CK.mix(dkl, tief, .7), i < n ? 8 : 6, [WX + Math.cos(a) * r0, WY + Math.sin(a) * r0], [WX + Math.cos(a) * r1, WY + Math.sin(a) * r1]); }
        N.kreis(g, WX, WY, 40, CK.mix(tief, acc, .28)); g.save(); g.translate(WX, WY); g.rotate(winkel); g.translate(-rs, 0); N.vieleck(g, [[50, -13], [50, 13], [-34, 30], [-34, -30]], acc); N.vieleck(g, [[43, -18], [43, 18], [-29, 25], [-29, -25]], dkl); g.restore();
        const co = Math.cos(winkel), si = Math.sin(winkel); glied(g, WX - co * (17 + rs), WY - si * (17 + rs), dann, 9.5 * (1 - wechsel * .3)); if (!flug || lade < .1) glied(g, WX + co * (14 - zu), WY + si * (14 - zu), jetzt, (R + 2) * (lade > 0 ? 1 - lade * 3 : 1 + wechsel * .25));
        if (flug) { if (!ctx.reduced) for (let i = 5; i; i--) N.kreis(g, flug.x - Math.cos(flug.w) * i * 9, flug.y - Math.sin(flug.w) * i * 9, R * (1 - i * .16), farbe(flug.f)); glied(g, flug.x, flug.y, flug.f, R + .5); }
        F.draw(V); if (titelZ > 0 && z === 'spiel') { const gr = 40, k = ctx.reduced ? 1 : 1 + .5 * (1 - eo((2 - titelZ) * 6)), y = WY > 140 ? WY - 92 : WY + 92; g.font = `italic 900 ${gr}px ${SCHR}`; const b = g.measureText(titel).width + 44; g.globalAlpha = Math.min(1, titelZ * 3); g.save(); g.translate(WX, y); g.scale(k, k); platte(g, dkl, -b / 2 - 10, -gr * .85 + 7, b, gr * 1.7); platte(g, acc, -b / 2 - 4, -gr * .85, b, gr * 1.7); schrift(g, titel, 0, 0, gr, C('acci')); g.restore(); g.globalAlpha = 1; }
      };
      const mass = V => { V.flaeche(232000, .72, 2.3); LW = V.lw; LH = V.lh; V.welt(); bahn(); }; neueWelle(); const V = V0 = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); set('r', num(kette.length + vorrat.length));
      const melde = () => {
        const b = z === 'spiel' && !flug && lade <= 0 && !rollt; let ziele = ''; if (feld.dataset.bot && b) { let best = [-1, 0, 0]; const wert = (i, f) => { let n = 0; for (const s of [-1, 1]) { let j = s < 0 ? i : i + 1; while (kette[j] && kette[j].f === f && (j === i || j === i + 1 || nah(j, j - s))) { n++; j += s; } } return n; }; for (let k = 0; k < 150; k++) { const w = k / 150 * TAU, t = strahl(WX, WY, w); if (!t) continue; const x = WX + Math.cos(w) * t.t, y = WY + Math.sin(w) * t.t; if (x < 0 || y < 0 || x > LW || y > LH) continue; const i = seite(t.i, x, y) - 1, n = wert(i, jetzt), m = wert(i, dann); if (n > best[0]) best = [n, w, Math.max(m, best[2])]; else best[2] = Math.max(best[2], m); } if (best[0] >= 0) ziele = [best[1].toFixed(3), best[0], best[2]].join(':'); }
        N.daten(feld, { zustand: z, bereit: b ? 1 : 0, welle, siegel, uebrig: kette.length + vorrat.length, kopf: kette.length ? (kette[kette.length - 1].s / L).toFixed(2) : 0, werfer: [Math.round(V.ox + WX * V.s), Math.round(V.oy + WY * V.s)].join(), ziele, punkte });
      };
      const seite = (i, x, y) => { const [a, b] = sicht(kette[i]), s = kette[i].s + kette[i].o, [p, q] = ort(s + 5), [u, v] = ort(s - 5); return (x - a) * (p - u) + (y - b) * (q - v) > 0 ? i + 1 : i; };
      const einfuegen = (i, x, y) => {
        const j = seite(i, x, y); let s; if (j > i) s = kette[i].s + D; else s = i > 0 && nah(i, i - 1) ? kette[i].s : kette[i].s - D; const n = { f: flug.f, s, o: 0, x1: '', x: 0, y: 0, pruef: .1, luecke: flug.luecke }; kette.splice(j, 0, n); for (let k = j + 1; k < kette.length && kette[k].s < kette[k - 1].s + D; k++) { const d = kette[k - 1].s + D - kette[k].s; kette[k].s += d; kette[k].o -= d; } const [a, b] = ort(n.s); n.x = x - a; n.y = y - b; F.splitter(x, y, { n: 4, kraft: .5, farben: [farbe(flug.f)] }); flug = null; N.ton(380, .06, 'triangle', .25, 300);
      };
      const spezial = k => { if (k.x1 === 'uhr') { bremse = 5; const [x, y] = sicht(k); F.text(x, y - 24, T('Langsam', 'Slow'), 22, { glatt: 1 }); } else if (k.x1 === 'rueck') { rueck = 1.1; const [x, y] = sicht(k); F.text(x, y - 24, T('Zurück', 'Back'), 22, { glatt: 1 }); } };
      const platzen = (a, b, stufe, luecke) => {
        let weg1 = kette.slice(a, b + 1); const bombe = weg1.find(k => k.x1 === 'bombe'); if (bombe) { const [x, y] = sicht(bombe); weg1 = kette.filter(k => { if (weg1.includes(k)) return true; const [p, q] = sicht(k); return k.s > 0 && Math.hypot(p - x, q - y) < 78; }); N.puff(.5, .5, 900); F.text(x, y - 26, T('Ladung', 'Charge'), 28, { glatt: 1 }); }
        weg1.forEach(k => { spezial(k); }); kette = kette.filter(k => !weg1.includes(k)); weg += weg1.length; gross = Math.max(gross, weg1.length); maxK = Math.max(maxK, stufe); kombo = stufe; serie++;
        let p = weg1.length * 10 * stufe + (serie > 2 ? Math.min(10, serie) * 5 : 0); const [x, y] = sicht(weg1[weg1.length >> 1]); { const je = weg1.length > 9 ? 3 : 5; for (const k of weg1) { const [a, b] = sicht(k); F.splitter(a, b, { n: je, kraft: .8 + .15 * stufe, farben: [farbe(k.f), farbe(k.f), C('dki')] }); F.ring(a, b, 30 + 6 * stufe, farbe(k.f), 9); } F.ring(x, y, 70 + 30 * stufe, C('dki'), 6 + 4 * stufe); F.ruck(Math.min(16, 3 + weg1.length * .6 + stufe * 2.5)); if (serie > 2 || stufe > 1) stups(ctx, 'p'); } if (luecke) { luecken++; p += 50; F.text(x, y - 34, T('Durch die Lücke', 'Through the gap'), 20); } punkte += p; set('p', num(punkte)); rek.pruef(punkte); F.text(klemm(x, 60, LW - 60), Math.max(30, y - 10), stufe > 1 ? T(`+${num(p)}, Kette ×${stufe}`, `+${num(p)}, chain ×${stufe}`) : '+' + num(p), 20 + Math.min(24, stufe * 6), { glatt: stufe < 2 }); ctx.sound('combo', Math.min(14, 2 + stufe * 3 + weg1.length)); N.puff(.14, .25, 1700); 
      };
      const pruefe = (i, stufe, luecke) => { if (i < 0 || i >= kette.length) return false; const [a, b] = gruppe(i); if (b - a < 2) return false; platzen(a, b, stufe, luecke); return true; };
      const schiess = () => { if (z !== 'spiel' || flug || lade > 0 || rollt) return; flug = { x: WX + Math.cos(winkel) * 40, y: WY + Math.sin(winkel) * 40, w: winkel, f: jetzt }; const m = farben(); jetzt = m.includes(dann) ? dann : CK.pick(m); dann = CK.pick(m); lade = .22; schuesse++; stoss = 1; F.ruck(2.5, -Math.cos(winkel), -Math.sin(winkel)); F.splitter(WX + Math.cos(winkel) * 50, WY + Math.sin(winkel) * 50, { n: 4, kraft: .6, richtung: winkel, farben: [farbe(flug.f)] }); N.ton(210, .12, 'triangle', .3, 520); N.puff(.07, .2, 1500); };
      const tausch = () => { if (z !== 'spiel') return; [jetzt, dann] = [dann, jetzt]; wechsel = 1; CK.sound('tick'); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); stoss = Math.max(0, stoss - t * 7); biss = Math.max(0, biss - t * 3); lade = Math.max(0, lade - t); wechsel = Math.max(0, wechsel - t * 5); titelZ -= t; bremse -= t; if (dreh) { dreh = Math.sign(dreh) * Math.min(3.4, Math.abs(dreh) + t * 5); winkel += dreh * t; }
        if (z === 'spiel') {
          for (const k of kette) { const q = Math.exp(-16 * t); k.o *= q; k.x *= q; k.y *= q; }
          // Schwanz schiebt, Lücken bleiben stehen, gleiche Farben ziehen sich an
          let v = tempo() * t; if (rueck > 0) { rueck -= t; v = -150 * t; } if (kette.length) { if (v >= 0) { kette[0].s += v; for (let i = 1; i < kette.length; i++) { const m = kette[i - 1].s + D; if (kette[i].s < m) kette[i].s = m; } } else if (kette[0].s + v > -kette.length * 4) for (const k of kette) k.s += v; }
          while (vorrat.length && (!kette.length || kette[0].s > 0)) { const n = vorrat.pop(), s = kette.length && kette[0].s < D * 1.5 ? kette[0].s - D : -D * .5; kette.unshift({ f: n.f, x1: n.x, s, o: 0, x: 0, y: 0 }); }
          if (rollt && kette.length && (kette[kette.length - 1].s > L * .26 || !vorrat.length)) rollt = false;
          for (let i = kette.length - 1; i > 0; i--) { const l = kette[i].s - kette[i - 1].s; if (l > D + 2 && kette[i].f === kette[i - 1].f) { kette[i].zug = Math.min(620, (kette[i].zug || 60) + 900 * t); const d = Math.min(l - D, kette[i].zug * t); let j = i; do { kette[j].s -= d; j++; } while (j < kette.length && kette[j].s - kette[j - 1].s < D + d + 2); if (kette[i].s - kette[i - 1].s <= D + 2) { kette[i].zug = 0; N.ton(150, .08, 'square', .12, 90); if (!pruefe(i, kombo + 1)) kombo = 0; break; } } }
          for (let i = 0; i < kette.length; i++) { const k = kette[i]; if (k.pruef > 0) { k.pruef -= t; if (k.pruef <= 0) { kombo = 0; if (pruefe(i, 1, k.luecke)) treff++; else serie = 0; break; } } }
          if (flug) { const n = Math.ceil(860 * t / 7); for (let q = 0; q < n && flug; q++) { flug.x += Math.cos(flug.w) * 860 * t / n; flug.y += Math.sin(flug.w) * 860 * t / n; let b = -1, d0 = D * .92; for (let i = 0; i < kette.length; i++) { const [x, y] = sicht(kette[i]), d = Math.hypot(x - flug.x, y - flug.y); if (d < d0) { d0 = d; b = i; } } if (b >= 0) { einfuegen(b, flug.x, flug.y); break; } if (!flug.luecke && kette.length > 1) for (let i = 1; i < kette.length; i++) if (kette[i].s - kette[i - 1].s > D * 1.9) { const m = ort((kette[i].s + kette[i - 1].s) / 2); if (kette[i].s - kette[i - 1].s < D * 5 && Math.hypot(m[0] - flug.x, m[1] - flug.y) < 14) flug.luecke = true; } if (flug.x < -60 || flug.y < -60 || flug.x > LW + 60 || flug.y > LH + 60) { flug = null; serie = 0; } } }
          const kopf = kette.length ? kette[kette.length - 1].s / L : 0; if (kopf > .72) { const a = Math.floor(puls / TAU); puls += t * (6 + (kopf - .72) * 26); if (Math.floor(puls / TAU) !== a) N.ton(62, .16, 'sine', .4, 44); } else puls += t * 3;
          if (kopf >= .995) { biss = 1; stups(ctx, 's'); { const [a, b] = ort(L); F.schlag(siegel > 0 ? 14 : 18); F.ring(a, b, 150, C('dki'), 20); F.splitter(a, b, { n: 34, kraft: 1.6, farben: [C('acc'), C('zwei'), C('dki')] }); }
            ctx.sound('error'); N.puff(.9, .5, 800); if (siegel > 0) { siegel--; set('s', siegel); rueck = 0; const zu = kette[kette.length - 1].s - L * .42; for (const k of kette) { k.s -= zu; k.o += zu; } kette = kette.filter(k => k.s > -D * 1.5 || (vorrat.push({ f: k.f, x: k.x1 }), false)); titel = T('Sicherung verbraucht', 'Fuse used'); titelZ = 1.8; }
            else { z = 'ende'; F.aus(T('Ende erreicht', 'End reached')); ctx.after(() => ctx.finish({ score: punkte, note: T('Die Kette hat das Ende erreicht, und keine Sicherung war mehr übrig.', 'The chain reached the end with no fuse left.'), extra: auf.nach({ welle, kombo: maxK, gross, luecken }), facts: [[T('Welle', 'Wave'), num(welle)], [T('Abgeräumte Glieder', 'Links cleared'), num(weg)], [T('Längste Kettenreaktion', 'Longest chain reaction'), '×' + num(maxK)], [T('Schüsse durch die Lücke', 'Shots through a gap'), num(luecken)], [T('Größte Räumung', 'Biggest clear'), num(gross)], [T('Treffer', 'Hits'), T(`${num(treff)} von ${num(schuesse)}`, `${num(treff)} of ${num(schuesse)}`)], [T('Zeit', 'Time'), N.uhr(zeit * 1000)]] }), 1300); }
          }
          if (!kette.length && !vorrat.length && z === 'spiel' && !flug) { pause += t; if (pause > .7) { pause = 0; const b = 150 + welle * 50; punkte += b; set('p', num(punkte)); rek.pruef(punkte); ctx.sound('win'); F.ruck(10); for (let i = 0; i < 6; i++) F.splitter(LW * (.1 + .16 * i), LH * .45, { n: 9, kraft: 1.4, farben: [farbe(i % 5), farbe((i + 2) % 5), C('dki')] }); welle++; if (siegel < K.siegel && welle % 3 === 1) { siegel++; set('s', siegel); } neueWelle(); bahn(); F.text(LW / 2, (WY > 140 ? WY - 92 : WY + 92) + 80, T(`Geräumt, +${num(b)}`, `Cleared, +${num(b)}`), 40, { f: C('dunkel'), i: C('dki') }); } }
          set('r', num(kette.length + vorrat.length));
        } else if (z === 'ende') { for (const k of kette) k.s += 520 * t; kette = kette.filter(k => k.s < L || (F.splitter(...ort(L), { n: 3, kraft: 1.1, farben: [farbe(k.f)] }), biss = .6, false)); }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_SCHLANGE, text: N.isTouch() ? T('Tippen schießt dorthin. Tippst du auf den Werfer, tauscht er das Glied.', 'Tap to shoot there. Tap the launcher to swap links.') : T('Mit der Maus zielen, Klick schießt, Rechtsklick tauscht das Glied.', 'Aim with the mouse, click to shoot, right click to swap links.'), fn() {
        z = 'spiel'; zeit = 0; titelZ = 1.6; ctx.frame(schritt); let zieht = false; const ziel = e => { const r = feld.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.s - WX, y = (e.clientY - r.top - V.oy) / V.s - WY; if (Math.hypot(x, y) > 14) winkel = Math.atan2(y, x); return Math.hypot(x, y); };
        ctx.on(feld, 'contextmenu', e => e.preventDefault()); ctx.on(feld, 'pointermove', e => { if (e.isPrimary && (e.pointerType === 'mouse' || zieht)) ziel(e); });
        ctx.on(feld, 'pointerdown', e => { if (!e.isPrimary) return; if (e.button === 2) return tausch(); if (e.button) return; const d = ziel(e); if (e.pointerType === 'mouse') schiess(); else if (d < 42) tausch(); else zieht = true; }); ctx.on(document, 'pointerup', e => { if (!zieht || !e.isPrimary) return; zieht = false; ziel(e); schiess(); }); ctx.on(document, 'pointercancel', () => { zieht = false; });
        const LI = ['ArrowLeft', 'a', 'A'], RE = ['ArrowRight', 'd', 'D']; ctx.on(document, 'keydown', e => { if (!frei(e)) return; if (LI.includes(e.key) || RE.includes(e.key)) { e.preventDefault(); if (!e.repeat) dreh = LI.includes(e.key) ? -.7 : .7; } else if ([' ', 'ArrowUp', 'w', 'W', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) schiess(); } else if (['x', 'X', 'ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); if (!e.repeat) tausch(); } }); ctx.on(document, 'keyup', e => { if ((LI.includes(e.key) && dreh < 0) || (RE.includes(e.key) && dreh > 0)) dreh = 0; }); ctx.on(window, 'blur', () => { dreh = 0; });
      } }); auf.vor(feld);
    }
  });
}
