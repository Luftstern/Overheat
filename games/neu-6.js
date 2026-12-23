/* Neue Spiele 6: Pendel, Schacht, Gleiter, Kette. Braucht CK.neu aus neu-1.js und die Helfer aus neu-5.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm, zw, streu: st, frei, hz } = N, TAU = Math.PI * 2;

  /* ================= Pendel: der Körper glüht nach Geschwindigkeit, hinter ihm kommt die Kälte ================= */
  const I_LIANE = '<path d="M4 8h40M14 8l12 24"/><circle cx="28" cy="36" r="5"/><circle cx="38" cy="8" r="3"/><path d="M8 36a24 24 0 0 0 8 5" stroke-dasharray="2 4"/>';
  CK.game({
    id: 'liane', key: '', name: T('Pendel', 'Pendulum'), group: 'reflex', desc: T('Greifen, schwingen, fliegen', 'Grab, swing, fly'), scoreLabel: T('Punkte', 'Points'),
    how: T('Halte gedrückt, um dich am nächsten Punkt einzuhängen, und lass im Aufschwung los. Von hinten kommt die Kälte. Meide gekreuzte Quadrate, sammle Kerne, Flächen am Boden werfen dich zurück nach oben.', 'Hold to hook onto the next point and let go on the upswing. The cold is right behind you. Avoid crossed squares, collect cores, pads on the ground throw you back up.'),
    icon: I_LIANE, isNew: true, tags: ['action', 'schwung', 'physik', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(900, 750, 600), unit: T('Punkte', 'points'), limit: [0, 60000],
    mount(ctx) {
      const K = { leicht: { ab: [150, 200], dorn: 0, w: 95, wk: 1.3, b: 520, h: 3 }, mittel: { ab: [170, 235], dorn: .3, w: 125, wk: 1.9, b: 480, h: 3 }, schwer: { ab: [185, 262], dorn: .5, w: 140, wk: 2.5, b: 480, h: 3 } }[ctx.opts.stufe], G = 1250, WH = 400, R = 285;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Strecke', 'Distance')], ['h', K.h, T('Leben', 'Lives')], ['x', 0, T('Kernkette', 'Core chain')]], T('Pendel: Leertaste oder Finger halten greift, loslassen fliegt', 'Pendulum: hold space or your finger to grab, let go to fly'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['m100', T('Schwing dich 100 m weit', 'Swing 100 m'), w => w.m >= 100], ['f10', T('10 Kerne am Stück', '10 cores in a row'), w => w.kette >= 10], ['w3', T('3 weite Flüge in einer Runde', '3 long flights in one round'), w => w.weit >= 3],
        ['pi', T('Lass dich von einer Prallfläche retten', 'Get saved by a pad'), w => w.pilz > 0], ['m300', T('Schwing dich 300 m weit', 'Swing 300 m'), w => w.m >= 300], ['hl', T('Schaffe 200 m ohne Sturz', 'Reach 200 m without a fall'), w => w.ohne >= 200]]);
      let z = 'start', zeit = 0, x = 0, y = 230, vx = 0, vy = 0, anker = [], fruechte = [], dornen = [], pilze = [], seil = null, len = 0, haftet = true, halt = false, wolke = -330, leben = K.h, punkte = 0, extra = 0, kette = 0, maxK = 0, weit = 0, pilzN = 0, fr = 0, luft = 0, cam = 0, ruck = 0, schutz = 0, bewegt = false, weitX = 0, sturzX = 0, ohne = 0, spur = [], dreh = 0, gold = 0, LW, LH, PX;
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
      const greif = a => { seil = a; len = Math.max(70, Math.hypot(a.x - x, a.y - y)); if (a.gold) gold = 1; luft = 0; N.ton(260, .1, 'triangle', .22, 420); a.r = 1; };
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), grau = c('--mute'); V.los(); V.welt(); const S = N.sicht(V), X = q => q - cam + PX, w = X(wolke), v = klemm(Math.hypot(vx, vy) / 640, 0, 1), px = X(x), wy = WH - 16, kante = yy => ctx.reduced ? 0 : Math.sin(yy / 38 + zeit * 1.3) * 7 + Math.sin(yy / 15 - zeit * 2) * 2.5;
        F.draw(V, { punkte: [[px, y, .1 + v * .45, 24 + v * 14], ...pilze.filter(p => p.t > 0).map(p => [X(p.x), WH - 74, p.t * .8, 44])], grund: w > S.l - 60 ? (a, b) => { const d = w + kante(b) - a; return d > 0 ? .08 + .16 * Math.min(1, d / 260) : 0; } : null }); V.welt();
        // Boden
        N.strich(g, grau, 1.5, [S.l, wy], [S.r, wy]); g.strokeStyle = c('--line'); g.lineWidth = 1; g.beginPath(); for (let q = S.l - ((cam % 18) + 18) % 18; q < S.r + 18; q += 18) { g.moveTo(q + 9, wy); g.lineTo(q, wy + 12); } g.stroke();
        for (const p of pilze) { const q = X(p.x); if (q < S.l - 70 || q > S.r + 70) continue; const t = p.t > 0 ? p.t * 8 : 0; N.strich(g, grau, 1, [q, WH - 74 + t], [q, wy]); N.strich(g, p.t > 0 ? hz(.3 + p.t * .7) : ink, 5, [q - 46, WH - 74 + t], [q + 46, WH - 74 + t]); }
        // Aufhängepunkte
        for (let i = 0; i < anker.length - 1; i++) { const a = anker[i], b = anker[i + 1]; if (X(b.x) < S.l - 20 || X(a.x) > S.r + 20) continue; N.strich(g, c('--line'), 1, [X(a.x), a.y], [X(b.x), b.y]); }
        for (const a of anker) { const q = X(a.x); if (q < S.l - 40 || q > S.r + 40) continue; const an = a === seil, kann = !seil && a === ziel; N.kreis(g, q, a.y, 8, a.gold ? hz(.95) : c('--bg')); N.ring(g, q, a.y, 7, an || kann ? ink : grau, 2); if (kann) { N.ring(g, q, a.y, 15, ink, 1.5); g.setLineDash([2, 7]); N.strich(g, c('--ink', 0, .4), 1.5, [px, y], [q, a.y]); g.setLineDash([]); } }
        for (const d of dornen) { const q = X(d.x); if (q < S.l - 50 || q > S.r + 50) continue; g.save(); g.translate(q, d.y); g.rotate(zeit * .7); g.fillStyle = c('--bg'); g.fillRect(-16, -16, 32, 32); g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(-16, -16, 32, 32); N.strich(g, ink, 2, [-16, -16], [16, 16]); N.strich(g, ink, 2, [16, -16], [-16, 16]); g.restore(); }
        const kv = klemm(.55 + kette * .03, 0, 1); for (const f of fruechte) if (!f.weg) { const q = X(f.x); if (q > S.l - 20 && q < S.r + 20) N.kreis(g, q, f.y, 5.5, hz(kv)); }
        spur.forEach((p, i) => { if (!i) return; const a = spur[i - 1], d = Math.hypot(p[0] - a[0], p[1] - a[1]); if (d < 60) N.strich(g, hz(klemm(d / 11, .1, 1), i / spur.length), 9 * i / spur.length, [X(a[0]), a[1]], [X(p[0]), p[1]]); });
        if (seil) N.strich(g, seil.gold ? hz(.95) : ink, 1.75, [X(seil.x), seil.y], [px, y]);
        if (z !== 'ende' && (schutz <= 0 || Math.sin(zeit * 26) > -.4)) N.kreis(g, px, y, 12, schutz > 0 ? grau : ink);
        // Kältefront
        if (w > S.l - 20) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); for (let q = S.o; q <= S.u + 12; q += 12) g.lineTo(w + kante(q), q); g.stroke(); }
        F.texte(V);
      }; let ziel = null;
      const mass = V => { const a = klemm(V.pw / V.ph, .72, 2.5), lh = a < 1.3 ? WH + (1.3 - a) * 260 : WH; V.fest(lh * a, lh); V.oben = 0; LW = V.lw; LH = lh; PX = Math.min(LW * .33, 230); }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); bau(); seil = anker[0]; len = 156;
      const melde = () => N.daten(feld, { zustand: z, seil: seil ? 1 : 0, haftet: haftet ? 1 : 0, w: seil ? Math.atan2(x - seil.x, y - seil.y).toFixed(2) : '', vx: Math.round(vx), vy: Math.round(vy), y: Math.round(y), ziel: ziel ? Math.round(ziel.x - x) : '', wolke: Math.round(x - wolke), leben, punkte });
      const aua = art => {
        if (z !== 'spiel' || schutz > 0) return; leben--; set('h', leben); ruck = 1; kette = 0; set('x', 0); ctx.sound('error'); N.puff(.4, .4, art === 'wasser' ? 1800 : 700); F.add(x - cam + PX, Math.min(y, WH - 20), 24, art === 'wasser' ? '' : '', { v: 300, a0: -2.7, a1: -.4 }); ohne = Math.max(ohne, (weitX - sturzX) / 20); sturzX = weitX;
        if (leben <= 0) { z = 'ende'; const m = weitX / 20; ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ m, kette: maxK, weit, pilz: pilzN, ohne }), facts: [[T('Strecke', 'Distance'), num(m) + ' m'], [T('Kerne', 'Cores'), num(fr)], [T('Längste Kernkette', 'Longest core chain'), num(maxK)], [T('Weite Flüge', 'Long flights'), num(weit)], [T('Zeit', 'Time'), N.uhr(zeit * 1000)]] }), 900); return; }
        schutz = 1.8; const a = anker.find(a => a.x > x - 60) || anker[anker.length - 1]; x = a.x - 40; y = a.y + 140; vx = 120; vy = 0; seil = a; len = 146; haftet = true; halt = false; wolke = Math.min(wolke, x - 420); spur = [];
      };
      const druecke = () => { if (z !== 'spiel') return; halt = true; bewegt = true; if (seil && haftet) return; if (!seil) { const a = wahl(); if (a) greif(a); } }, lass = () => {
        if (!halt) return; halt = false; if (z !== 'spiel' || !seil) return; haftet = false; const v = Math.hypot(vx, vy); if (gold && vx > 0) { vx *= 1.3; vy = vy * 1.25 - 60; F.text(x - cam + PX, y - 40, T('Superschwung', 'Super swing'), '', 20); F.add(x - cam + PX, y, 16, '', { v: 200 }); CK.sound('go'); } else if (vx > 0 && vy < 0) vy -= 45; gold = 0; seil = null; luft = 0; N.ton(300, .16, 'sine', .2, 300 + v * .6);
      };
      const teil = t => {
        vy += G * t; if (seil) { const dx = x - seil.x, dy = y - seil.y; if (vx > 0 && dy > 0) { const q = Math.hypot(dx, dy); vx += dy / q * K.b * t; vy -= dx / q * K.b * t; } }
        const vm = 640 + Math.min(120, zeit); const v = Math.hypot(vx, vy); if (v > vm) { vx *= vm / v; vy *= vm / v; } x += vx * t; y += vy * t;
        if (seil) { const soll = Math.min(168, WH - 74 - seil.y); if (len > soll) len = Math.max(soll, len - 330 * t); let dx = x - seil.x, dy = y - seil.y, d = Math.hypot(dx, dy); if (d > len) { dx /= d; dy /= d; x = seil.x + dx * len; y = seil.y + dy * len; const r = vx * dx + vy * dy; if (r > 0) { vx -= r * dx; vy -= r * dy; } } }
      };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; ruck = Math.max(0, ruck - t * 3.5); schutz -= t; F.step(t); for (const p of pilze) p.t = Math.max(0, p.t - t * 1.6);
        if (z === 'spiel') {
          const n = Math.ceil(dt / 5); for (let i = 0; i < n; i++) teil(t / n); if (!seil) { luft += t; dreh += (vx > 0 ? 1 : -1) * t * (luft > .35 ? 7 : 2); if (luft > .95 && !weitF) { weitF = true; weit++; extra += 15; F.text(x - cam + PX, y - 34, T('Weiter Flug, +15', 'Long flight, +15'), '', 18); CK.sound('hit'); } } else { dreh = 0; weitF = false; } bau(); ziel = seil ? null : wahl(); if (halt && !seil && ziel) greif(ziel);
          spur.push([x, y]); if (spur.length > 14) spur.shift(); if (y < -60) { y = -60; vy = Math.max(0, vy); }
          for (const f of fruechte) if (!f.weg && Math.abs(f.x - x) < 27 && Math.abs(f.y - y) < 32 && bewegt) { f.weg = true; fr++; kette++; maxK = Math.max(maxK, kette); const p = Math.min(15, 3 + (kette >> 1)); extra += p; set('x', kette); ctx.sound('combo', 1 + kette % 15); F.text(f.x - cam + PX, f.y - 12, '+' + p, '', 16); F.add(f.x - cam + PX, f.y, 6, '', { v: 140 }); } else if (!f.weg && !f.vor && f.x < x - 60) { f.vor = true; }
          for (const d of dornen) if (Math.hypot(d.x - x, d.y - y) < 32) { aua('dorn'); break; }
          for (const p of pilze) if (vy > 0 && y > WH - 92 && y < WH - 40 && Math.abs(p.x - x) < 50) { y = WH - 92; vy = -760; vx = Math.max(vx, 210); p.t = 1; if (seil) { seil = null; haftet = false; } pilzN++; extra += 5; ctx.sound('hit'); N.ton(140, .3, 'sine', .3, 520); }
          if (y > WH - 14) aua('wasser'); const vw = Math.min(330, K.w + K.wk * zeit); wolke += vw * t; if (x - wolke > 560) wolke = x - 560; if (wolke > x - 26 && z === 'spiel') { schutz = 0; aua('asche'); if (z === 'spiel') wolke = x - 420; }
          if (bewegt) weitX = Math.max(weitX, x); punkte = Math.floor(weitX / 20) + extra; set('p', num(punkte)); set('m', num(weitX / 20) + ' m');
        }
        { const alt = cam; cam += (x + klemm(vx * .12, -20, 60) - cam) * (1 - Math.exp(-9 * t)); F.schieb(alt - cam, 0); if (z === 'spiel') F.heiz(x - cam + PX, y, .2 * klemm(Math.hypot(vx, vy) / 640, 0, 1) ** 2, 15, .7); } melde(); zeichne(V);
      }; let weitF = false;
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_LIANE, text: N.isTouch() ? T('Finger halten hängt dich ein, loslassen im Aufschwung.', 'Hold your finger to grab, let go on the upswing.') : T('Leertaste oder Maus halten hängt dich ein, loslassen im Aufschwung.', 'Hold space or the mouse to grab, let go on the upswing.'), fn() {
        z = 'spiel'; zeit = 0; vx = 150; ctx.frame(schritt); ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) druecke(); }); for (const q of ['pointerup', 'pointercancel']) ctx.on(document, q, lass); ctx.on(window, 'blur', lass);
        const ist = e => [' ', 'ArrowUp', 'Enter', 'w', 'W'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !frei(e)) return; e.preventDefault(); if (!e.repeat) druecke(); }); ctx.on(document, 'keyup', e => { if (ist(e)) lass(); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Schacht: die Wände glühen mit dem Tempo ================= */
  const I_LORE = '<path d="M5 5h38v38H5zM17 17h14v11H17zM5 5l12 12M43 5L31 17M5 43l12-15M43 43L31 28M18 43l4-15M30 43l-4-15"/>';
  CK.game({
    id: 'lore', key: '', name: T('Schacht', 'Shaft'), group: 'reflex', desc: T('Drei Spuren, immer schneller', 'Three lanes, ever faster'), scoreLabel: T('Punkte', 'Points'),
    how: T('Wechsle mit links und rechts die Spur, spring mit hoch über Lücken und duck dich mit runter unter Balken. Rauten erhöhen den Faktor, ein Treffer setzt ihn zurück. Je schneller du bist, desto heißer glühen die Wände.', 'Left and right change lanes, up jumps gaps, down ducks under beams. Diamonds raise your multiplier, a hit resets it. The faster you go, the hotter the walls glow.'),
    icon: I_LORE, isNew: true, tags: ['action', 'rennen', 'ausweichen', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(2600, 2500, 2200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { v: 15, vm: 34, a: .22, r: 1.5, r1: .92, h: 3, art: ['fels', 'loch', 'balken'], voll: .1, zug: 0 }, mittel: { v: 18, vm: 42, a: .3, r: 1.25, r1: .76, h: 3, art: ['fels', 'fels', 'loch', 'balken'], voll: .25, zug: .12 }, schwer: { v: 22, vm: 50, a: .4, r: 1.05, r1: .62, h: 2, art: ['fels', 'fels', 'loch', 'balken'], voll: .4, zug: .22 } }[ctx.opts.stufe];
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['x', '×1', T('Faktor', 'Multiplier')], ['m', '0 m', T('Tiefe', 'Depth')], ['h', K.h, T('Leben', 'Lives')]], T('Pfeiltasten wechseln die Spur, hoch springt, runter duckt', 'Arrow keys change lanes, up jumps, down ducks'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['e20', T('Sammle 20 Rauten', 'Collect 20 diamonds'), w => w.steine >= 20], ['l5', T('Spring über 5 Lücken', 'Jump 5 gaps'), w => w.spruenge >= 5], ['kh', T('Erreiche Abschnitt 2', 'Reach section 2'), w => w.m >= 450],
        ['kn', T('Weiche 5-mal knapp aus', 'Make 5 close dodges'), w => w.knapp >= 5], ['mh', T('Erreiche Abschnitt 3', 'Reach section 3'), w => w.m >= 900], ['e60', T('60 Rauten ohne Treffer', '60 diamonds without a hit'), w => w.rein >= 60]]);
      const WELT = 450, P = 5.5, SP = 1.75, TIEF = 74, RING = 3.4;
      const name = s => { const n = Math.floor(Math.max(0, s) / WELT) + 1; return T(`Abschnitt ${n}`, `Section ${n}`); };
      let z = 'start', zeit = 0, weg = 0, v = 0, spur = 1, xp = 0, hoehe = 0, vh = 0, duck = 0, kipp = 0, leben = K.h, punkte = 0, strecke = 0, kette = 0, rein = 0, maxRein = 0, steineN = 0, spruenge = 0, knapp = 0, schutz = 0, bewegt = false, wechselT = -9, gleisAlt = 1, dinge = [], nr = 0, naechst = 38, schild = 0, kurve = 0, huegel = 0, rausch = 0, fertig = 0, LW, LH, FO, HY, KH;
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
      const viereck = (g, f, a, b, c, d) => { g.fillStyle = f; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.fill(); };
      // Körper in der Bahn. Alles, was trifft, ist hell und gefüllt, alles zum Sammeln heiß.
      const gebilde = (g, c, d, tiefe) => {
        const [x, y, s] = proj((d.l - 1) * SP, d.h || 0, tiefe), ink = c('--ink'), grau = c('--mute'); g.globalAlpha = klemm((TIEF - tiefe) / 26, 0, 1);
        if (d.a === 'edel') { const r = s * .26; if (r > 1) { N.raute(g, x, y - s * .62, r * 1.25, .72); g.fillStyle = hz(.5 + faktor() * .1); g.fill(); } }
        else if (d.a === 'herz') { const q = s * .34, m = y - s * .62; N.ring(g, x, m, q * 1.5, ink, Math.max(1, s * .05)); g.fillStyle = ink; g.fillRect(x - q, m - q * .22, q * 2, q * .44); g.fillRect(x - q * .22, m - q, q * .44, q * 2); }
        else if (d.a === 'fels') { const a = tiefe + 1.3, l = (d.l - 1) * SP, w = .74, h1 = 1.35; viereck(g, ink, proj(l - w, h1, a), proj(l + w, h1, a), proj(l + w, h1, tiefe), proj(l - w, h1, tiefe)); viereck(g, grau, proj(l - w, h1, tiefe), proj(l + w, h1, tiefe), proj(l + w, 0, tiefe), proj(l - w, 0, tiefe)); }
        else if (d.a === 'loch') { const l = (d.l - 1) * SP, w = SP / 2, p = [proj(l - w, 0, tiefe + 1.7), proj(l + w, 0, tiefe + 1.7), proj(l + w, 0, Math.max(1.5, tiefe - 1.7)), proj(l - w, 0, Math.max(1.5, tiefe - 1.7))]; viereck(g, c('--bg'), ...p); const b = Math.max(1.5, s * .07); N.strich(g, ink, b, p[3], p[2]); N.strich(g, grau, b * .6, p[0], p[1]); g.setLineDash([b * 1.5, b * 1.5]); N.strich(g, grau, b * .5, p[0], p[3]); N.strich(g, grau, b * .5, p[1], p[2]); g.setLineDash([]); }
        else if (d.a === 'balken') { const w = s * SP * .5, h1 = y - s * 1.22, dick = s * .5; for (const q of [-1, 1]) N.strich(g, grau, Math.max(1, s * .05), [x + q * w * .96, y], [x + q * w * .96, h1]); g.fillStyle = ink; g.fillRect(x - w, h1 - dick, w * 2, dick); }
        else if (d.a === 'zug') { N.kreis(g, x, y - s * .75, s * .72, hz(1)); N.ring(g, x, y - s * .75, s * .92, hz(.7), Math.max(1, s * .05)); }
        g.globalAlpha = 1;
      };
      const koerper = (g, c) => {
        const [x, y, s] = proj(xp, 0, P); N.strich(g, c('--ink', 0, .5), 2, [x - s * .42, y], [x + s * .42, y]); if (schutz > 0 && Math.sin(zeit * 26) < -.2) return;
        g.save(); g.translate(x, y - hoehe * s * .9); g.rotate(kipp * .16); g.scale(s / 60, s / 60); const ho = duck > 0 ? 34 : 82, n = faktor() >= 5 ? 1 : (kette % 15) / 15; g.fillStyle = c('--bg'); g.fillRect(-24, -ho - 4, 48, ho); if (n) { g.fillStyle = hz(.35 + .65 * Math.min(1, kette / 60)); g.fillRect(-24, -4 - ho * n, 48, ho * n); } g.strokeStyle = schutz > 0 ? c('--mute') : c('--ink'); g.lineWidth = 3.5; g.strokeRect(-24, -ho - 4, 48, ho); g.restore();
      };
      // Querschnitt je Abschnitt: Rechteck, Sechseck, flaches Trapez
      const FORM = [[[-4.4, 0], [-4.4, 4.6], [4.4, 4.6], [4.4, 0]], [[-3.6, 0], [-5.8, 2.9], [-3.2, 5.8], [3.2, 5.8], [5.8, 2.9], [3.6, 0]], [[-7.2, 0], [-4.6, 5.2], [4.6, 5.2], [7.2, 0]]];
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'); V.los(); V.welt(); const S = N.sicht(V), tempo = klemm((v - K.v * .55) / (K.vm - K.v * .55), 0, 1), weit = proj(0, 1.6, TIEF), pk = [[weit[0], weit[1], .3 + tempo * .75, LH * (.09 + tempo * .1)]];
        const [bx, by, bs] = proj(xp, .4, P); pk.push([bx, by - hoehe * bs * .9, .12 + tempo * .4, bs * .8]); for (const d of dinge) if (d.a === 'zug' && !d.weg && d.pos !== undefined) { const t = d.pos - weg + P; if (t > 1.6 && t < TIEF) { const [x, y, s] = proj((d.l - 1) * SP, .75, t); pk.push([x, y, .8, s * 1.3]); } }
        F.draw(V, { punkte: pk }); V.welt();
        const i0 = Math.floor(weg / RING), i1 = i0 + Math.ceil(TIEF / RING), tz = i => Math.max(.7, i * RING - weg + P), nah = t => klemm(1 - t / TIEF, 0, 1);
        // Fahrbahn
        for (let i = i1; i >= i0 - 1; i--) { const a = tz(i + 1), b = tz(i), n = nah(b); if (a <= b) continue; viereck(g, c('--ink', 0, .03 + (i % 2 ? .05 : .025) * n), proj(-1.5 * SP, 0, a), proj(1.5 * SP, 0, a), proj(1.5 * SP, 0, b), proj(-1.5 * SP, 0, b)); for (const q of [-1.5, -.5, .5, 1.5]) N.strich(g, c('--ink', 0, .12 + .4 * n * n), Math.abs(q) > 1 ? 1.75 : 1, proj(q * SP, 0, a), proj(q * SP, 0, b)); }
        // Rahmen und Kanten des Schachts
        for (let i = i1; i >= i0 - 1; i--) { const t = tz(i), a = tz(i + 1), f = FORM[weltBei(i * RING)], h2 = FORM[weltBei((i + 1) * RING)], n = nah(t), farbe = hz(.12 + .5 * tempo + .3 * n * tempo, .15 + .75 * n * n), hoch = Math.max(1, (KH + .9) / 4.6); g.strokeStyle = farbe; g.lineWidth = .75 + 2 * n ** 4; g.beginPath(); if (t > .75) f.forEach(([x, y], k) => { const p = proj(x, y * hoch, t); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); if (f === h2 && a > t) f.forEach(([x, y]) => { const p = proj(x, y * hoch, a), q = proj(x, y * hoch, t); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }); g.stroke(); }
        for (const d of dinge) if (d.a === 'tor') { const t = d.s - weg + P; if (t > 2 && t < TIEF) { const [x, y, s] = proj(0, 3.5, t); if (s > 6) { g.globalAlpha = nah(t); V.text(name(d.s + 5), x, y, s * .62, ink, { w: 600 }); N.strich(g, ink, Math.max(1.5, s * .05), proj(-1.5 * SP, 0, t), proj(1.5 * SP, 0, t)); g.globalAlpha = 1; } } }
        const l = dinge.filter(d => !d.weg && d.a !== 'reihe' && d.a !== 'tor').map(d => [d, (d.a === 'zug' ? d.pos ?? d.s : d.s) - weg + P]).filter(([, t]) => t < TIEF && t > 1.4).sort((a, b) => b[1] - a[1]); let da = false;
        for (const [d, t] of l) { if (!da && t < P + .2) { koerper(g, c); da = true; } gebilde(g, c, d, t); } if (!da) koerper(g, c);
        F.texte(V); if (schild > 0) { g.globalAlpha = Math.min(1, schild); V.text(name(weg), LW / 2, S.o + 34, 24, ink, { display: 1 }); g.globalAlpha = 1; }
      };
      const mass = V => { V.flaeche(245000, .62, 2.1); LW = V.lw; LH = V.lh; const s = Math.min(LW * .29, LH * .27, 135) / SP; FO = s * P; HY = LH * (LW < LH ? .4 : .34); KH = (LH * .9 - HY) / s; }, V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V); bau();
      const melde = () => { const r = dinge.find(d => d.a === 'reihe' && d.s > weg - .5); N.daten(feld, { zustand: z, spur, reihe: r ? r.r.join() : '', nr: r ? r.n : '', gut: r ? r.ziel : '', eta: r ? ((r.s - weg) / Math.max(1, v)).toFixed(2) : 9, luft: hoehe > 0 ? 1 : 0, duck: duck > 0 ? 1 : 0, tempo: v.toFixed(1), leben, punkte }); };
      const treffer = d => {
        leben--; set('h', leben); schutz = 1.9; maxRein = Math.max(maxRein, rein); rein = 0; kette = 0; v *= .62; set('x', '×1'); ctx.sound('error'); N.puff(.5, .5, d.a === 'loch' ? 500 : 1300); const [x, y] = proj(xp, .8, P); F.add(x, y, 26, '', { v: 340 }); if (d.a !== 'loch') d.weg = d.a === 'fels' || d.a === 'balken';
        if (leben <= 0) { z = 'ende'; maxRein = Math.max(maxRein, rein); ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ steine: steineN, spruenge, m: strecke, knapp, rein: maxRein }), facts: [[T('Tiefe', 'Depth'), num(strecke) + ' m'], [T('Rauten', 'Diamonds'), num(steineN)], [T('Knapp ausgewichen', 'Close dodges'), num(knapp)], [T('Höchsttempo', 'Top speed'), num(vMax * 3.6) + ' km/h'], [T('Zeit', 'Time'), N.uhr(zeit * 1000)]] }), 1000); }
      }; let vMax = 0;
      const plus = (p, t, h = 1.6) => { punkte += p; set('p', num(punkte)); if (t) { const [x, y] = proj(xp, h + 1.4, P); F.text(x, y, t, '', 20); } };
      const seite = r => { if (z !== 'spiel') return; bewegt = true; const n = klemm(spur + r, 0, 2); if (n === spur) return; gleisAlt = spur; spur = n; wechselT = zeit; N.ton(240, .09, 'triangle', .2, 380); N.puff(.08, .12, 2600); };
      const springe = () => { if (z !== 'spiel') return; bewegt = true; if (hoehe > 0) { gemerkt = zeit; return; } duck = 0; vh = 7.2; hoehe = .01; N.ton(200, .2, 'triangle', .28, 520); }, ducke = () => { if (z !== 'spiel') return; bewegt = true; if (hoehe > 0) vh = Math.min(vh, -9); duck = .62; N.ton(300, .12, 'triangle', .2, 150); }; let gemerkt = -9;
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); schutz -= t; schild -= t; rausch -= t; duck -= t; const ziel = (spur - 1) * SP, alt = xp; xp += (ziel - xp) * (1 - Math.exp(-17 * t)); kipp += (klemm((xp - alt) / Math.max(t, .001) * .12, -1, 1) - kipp) * Math.min(1, t * 14);
        kurve += (Math.sin(weg / 95) * Math.sin(weg / 41) * .0042 - kurve) * Math.min(1, t * 2); huegel += (Math.sin(weg / 70 + 2) * .0022 - huegel) * Math.min(1, t * 2);
        if (hoehe > 0) { hoehe += vh * t; vh -= 22.5 * t; if (hoehe <= 0) { hoehe = 0; N.puff(.12, .25, 700); const [x, y] = proj(xp, 0, P); F.add(x, y, 7, '', { v: 170, a0: -2.9, a1: -.2 }); if (zeit - gemerkt < .16) { gemerkt = -9; springe(); } } }
        if (z === 'spiel') {
          const soll = Math.min(K.vm, K.v + K.a * weg / 24); v += (soll - v) * Math.min(1, t * 1.4); vMax = Math.max(vMax, v); const vor = weg; weg += v * t; if (bewegt) strecke = weg; if (weltBei(vor) !== weltBei(weg)) { schild = 2.4; rausch = 1.6; plus(100 * Math.round(weg / WELT), name(weg), 2.4); ctx.sound('win'); }
          if (Math.floor(vor / 5) !== Math.floor(weg / 5) && hoehe <= 0) N.puff(.03, .07, 1900); bau();
          for (const d of dinge) {
            if (d.a === 'zug') { if (d.pos === undefined) d.pos = d.s + 30; d.pos = d.s + Math.max(-20, (d.s - weg) * .55); if (!d.horn && d.s - weg < v * 1.5) { d.horn = 1; N.ton(330, .35, 'sawtooth', .08); N.ton(415, .35, 'sawtooth', .07); } }
            if (d.s > weg + 1) break; if (d.durch || d.weg) continue; const auf = Math.abs(xp - (d.l - 1) * SP) < SP * .5;
            if (d.a === 'edel' || d.a === 'herz') { if (d.s < weg - 1) { d.durch = 1; continue; } if (auf && bewegt && Math.abs(hoehe - (d.h || 0)) < 1.15) { d.weg = true; const [x, y] = proj(xp, .7 + (d.h || 0), P); if (d.a === 'herz') { if (leben < K.h) { leben++; set('h', leben); plus(0, T('+1 Leben', '+1 life')); } else plus(50, '+50'); ctx.sound('win'); F.add(x, y, 16, '', { v: 220 }); } else { steineN++; kette++; rein++; const f = faktor(); plus(3 * f); if (kette % 15 === 0 && f <= 5 && kette <= 60) { plus(0, '×' + f); set('x', '×' + f); ctx.sound('win'); } else ctx.sound('combo', 1 + kette % 15); F.add(x, y, 4, V.c(d.n % 4 ? '--type' : '--mind', .3), { v: 150 }); } } continue; }
            if (d.s > weg) continue; d.durch = 1;
            if (d.a === 'reihe') { if (bewegt && schutz <= 0) { plus(5 * faktor()); const a = d.r[gleisAlt]; if (a !== 'frei' && zeit - wechselT < .34 && gleisAlt !== spur) { knapp++; plus(10 * faktor(), T('Knapp', 'Close')); CK.sound('hit'); } } continue; }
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

  /* ================= Gleiter: die Bahn bleibt noch kurz warm ================= */
  const I_GLEIT = '<path d="M5 5h38v38H5z"/><path d="M5 5h11v11H5zM32 27h11v16H32z"/><circle cx="13" cy="35" r="4"/><path d="M20 35h7M24.500 32l3 3-3 3"/><circle cx="36" cy="13" r="3.500"/>';
  CK.css(`.g-gleiter .gl-kn{position:absolute;z-index:4;left:10px;right:10px;bottom:9px;display:flex;justify-content:space-between;pointer-events:none}.g-gleiter .gl-kn .btn{pointer-events:auto;min-height:44px;padding:8px 16px;font-size:15px}`);
  CK.game({
    id: 'gleiter', key: '', name: T('Gleiter', 'Slider'), group: 'mind', desc: T('Rutschen, bis eine Wand kommt', 'Slide until you hit a wall'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieb den Körper in eine Richtung, er hält erst am nächsten Block. Bring ihn in möglichst wenigen Zügen in den Ring. Jeder gelöste Raum bringt Zeit, die Raute bringt Extrapunkte.', 'Push the body and it only stops at the next block. Get it into the ring in as few moves as you can. Every solved room adds time, the diamond adds points.'),
    icon: I_GLEIT, isNew: true, tags: ['rätsel', 'logik', 'puzzle', 'planen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1300, 1300, 1200), unit: T('Punkte', 'points'), limit: [0, 30000],
    mount(ctx) {
      const K = { leicht: { n: 7, n1: 8, t0: 2, t1: 7, je: .45, t: 90, plus: 11, sand: 5, pfeil: 9 }, mittel: { n: 7, n1: 9, t0: 3, t1: 9, je: .5, t: 90, plus: 12, sand: 3, pfeil: 6 }, schwer: { n: 8, n1: 10, t0: 4, t1: 12, je: .6, t: 90, plus: 13, sand: 2, pfeil: 4 } }[ctx.opts.stufe];
      const RI = { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] }, C = 60;
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['r', 1, T('Raum', 'Room')], ['g', '0', T('Züge', 'Moves')], ['z', K.t + ' s', T('Zeit', 'Time')]], T('Rutschrätsel: Pfeiltasten schieben den Körper, Rücktaste nimmt einen Zug zurück', 'Sliding puzzle: arrow keys push the body, backspace takes a move back'));
      const kn = h(`<div class="gl-kn" hidden><button class="btn ghost" type="button" data-ruck>${T('Zug zurück', 'Undo')}</button><button class="btn ghost" type="button" data-neu>${T('Neuer Raum, −10 s', 'New room, −10 s')}</button></div>`); feld.append(kn);
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['p3', T('3 Räume in Folge mit den wenigsten Zügen', '3 rooms in a row in the fewest moves'), w => w.maxSerie >= 3], ['pe', T('Hol eine Raute und löse den Raum', 'Grab a diamond and solve the room'), w => w.perlen >= 1], ['r8', T('Löse 8 Räume', 'Solve 8 rooms'), w => w.geloest >= 8],
        ['z7', T('Löse einen Raum mit 7 oder mehr Zügen Tiefe', 'Solve a room at least 7 moves deep'), w => w.tief >= 7], ['p5', T('5 Rauten in einer Runde', '5 diamonds in one round'), w => w.perlen >= 5], ['r15', T('Löse 15 Räume', 'Solve 15 rooms'), w => w.geloest >= 15]]);
      let z = 'start', zeit = 0, uhr = K.t, raum = null, nr = 0, pos = [0, 0], zug = 0, verlauf = [], bahn = null, warte = '', punkte = 0, geloest = 0, serie = 0, maxS = 0, perlenN = 0, tief = 0, hat = false, rein = 0, raus = 0, druck = [0, 0, 0], spur = [], warn = 11, LW, LH, X0, Y0, tipp = '', tippZ = 0, gesehen = {}, muede = 0;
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
        const { R, l } = best; R.min = l.loesung.length; R.perle = -1; const auf1 = new Set(); let p = R.start; for (const d of l.loesung) { const g = gleite(R, p, d); g.weg.forEach(([x, y]) => auf1.add(y * n + x)); p = g.ende; }
        const neben = []; for (const [a] of l.da) for (const d of 'lrou') { const g = gleite(R, [a % n, Math.floor(a / n)], d); if (g.ziel || g.weg.length < 2) continue; for (const [x, y] of g.weg) { const k = y * n + x; if (R.f[k] === '.' && !auf1.has(k)) neben.push([k, g.ende]); } } CK.shuffle(neben); for (const [k, e] of neben.slice(0, 12)) if (suche(R, e).loesung) { R.perle = k; break; }
        return R;
      };
      const frisch = () => { raum = baue(); pos = [...raum.start]; zug = 0; verlauf = []; bahn = null; warte = ''; hat = false; rein = 0; spur = []; set('r', num(nr + 1)); zeigZug(); if (V1) mass(V1); const neu = raum.f.includes('s') && !gesehen.s ? 's' : raum.f.some(q => RI[q]) && !gesehen.p ? 'p' : ''; if (neu) { gesehen[neu] = 1; tipp = neu === 's' ? T('Schraffierte Felder bremsen', 'Hatched cells stop you') : T('Pfeile lenken um', 'Arrows turn you'); tippZ = 4; } };
      const zeigZug = () => set('g', T(`${num(zug)}, ideal ${num(raum.min)}`, `${num(zug)}, best ${num(raum.min)}`));
      const zeichne = V => {
        const g = V.g, c = V.c, n = raum.n, ink = c('--ink'), grau = c('--mute'); V.los(); V.welt(); const B = n * C, m = i => i * C + C / 2, a = raus > 0 ? klemm(raus * 1.5, 0, 1) : klemm(rein * 1.6, 0, 1), zx = X0 + m(raum.ziel % n), zy = Y0 + m(Math.floor(raum.ziel / n)), [px, py] = bahn ? bahn.jetzt : pos, kx = X0 + m(px), ky = Y0 + m(py), tempo = bahn ? klemm(bahn.v / 26, .3, 1) : 0;
        F.draw(V, { punkte: [[zx, zy, .5 * a, 26], [kx, ky, .1 + tempo * .5, 24 + tempo * 8]] }); V.welt(); g.globalAlpha = a;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const f = raum.f[j * n + i], x = X0 + i * C, y = Y0 + j * C; if (f === '#') { g.fillStyle = c('--bg'); g.fillRect(x, y, C, C); g.fillStyle = c('--ink', 0, .2); g.fillRect(x, y, C, C); // Kante nur dort, wo der Block an freie Felder grenzt
            for (const [dx, dy, p, q] of [[0, -1, [x, y], [x + C, y]], [0, 1, [x, y + C], [x + C, y + C]], [-1, 0, [x, y], [x, y + C]], [1, 0, [x + C, y], [x + C, y + C]]]) { const u = i + dx, w = j + dy; if (u >= 0 && w >= 0 && u < n && w < n && raum.f[w * n + u] !== '#') N.strich(g, grau, 1.5, p, q); } continue; }
          if (f === 's') { g.strokeStyle = grau; g.lineWidth = 1.25; g.beginPath(); for (let k = 0; k < 5; k++) { g.moveTo(x + 12, y + 14 + k * 8); g.lineTo(x + C - 12, y + 14 + k * 8); } g.stroke(); }
          else if (RI[f]) { const [dx, dy] = RI[f]; for (const k of [-10, 2]) { const u = x + 30 + dx * k, w = y + 30 + dy * k; N.strich(g, ink, 2.5, [u - dy * 10, w - dx * 10], [u + dx * 9, w + dy * 9], [u + dy * 10, w + dx * 10]); } }
          else if (raum.ziel !== j * n + i) { g.fillStyle = c('--ink', 0, .22); g.fillRect(x + 29, y + 29, 2, 2); }
          if (raum.perle === j * n + i && !hat) { N.raute(g, x + 30, y + 30, 13, .72); g.fillStyle = hz(.8); g.fill(); }
        }
        g.strokeStyle = grau; g.lineWidth = 1.5; g.strokeRect(X0, Y0, B, B);
        N.kreis(g, zx, zy, 24, c('--bg')); N.ring(g, zx, zy, 22, hz(1), 5);
        if (z === 'spiel' && !bahn && rein >= 1 && !raus) for (const d of 'lrou') { const w = gleite(raum, pos, d); if (!w || w.weg.length < 2) continue; const [dx, dy] = RI[d], cx = kx + dx * 33, cy = ky + dy * 33; N.strich(g, c('--ink', 0, .75), 2, [cx - dx * 5 - dy * 6, cy - dy * 5 - dx * 6], [cx, cy], [cx - dx * 5 + dy * 6, cy - dy * 5 + dx * 6]); if (ctx.opts.stufe === 'leicht' && !w.ziel) N.ring(g, X0 + m(w.ende[0]), Y0 + m(w.ende[1]), 6, c('--ink', 0, .6), 1.5); }
        spur.forEach((p, i) => i && N.strich(g, hz(tempo, i / spur.length), 26 * i / spur.length, [X0 + m(spur[i - 1][0]), Y0 + m(spur[i - 1][1])], [X0 + m(p[0]), Y0 + m(p[1])]));
        N.kreis(g, kx, ky, 17, muede ? grau : ink); g.globalAlpha = 1; F.texte(V); if (tippZ > 0) { g.globalAlpha = Math.min(1, tippZ); V.text(tipp, LW / 2, Y0 - 18, 17, ink, { w: 600 }); g.globalAlpha = 1; }
      };
      const mass = V => { const B = raum.n * C, eng = V.pw / V.ph < 1.45 || V.pw < 620; let lw = B + 56, lh = B + 74; if (eng) { const px1 = Math.min(V.pw / lw, (V.ph - 56) / lh); lh += 56 / Math.max(.2, px1); } V.fest(lw, lh); LW = lw; LH = lh; X0 = 28; Y0 = 36; }; let V1 = null; frisch(); const V = V1 = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const melde = () => { const l = z === 'spiel' && !bahn && rein >= 1 && !raus; if (melde.k === [nr, pos, l, z, punkte].join()) return; melde.k = [nr, pos, l, z, punkte].join(); N.daten(feld, { zustand: z, ruht: l ? 1 : 0, zug, min: raum.min, loesung: l ? suche(raum, pos).loesung || '' : '', raum: nr + 1, punkte }); };
      const schieb = d => {
        if (z !== 'spiel' || raus > 0) return; if (bahn || rein < 1) { warte = d; return; } const g = gleite(raum, pos, d); if (!g || g.weg.length < 2) { druck = [...RI[d], 1]; N.ton(110, .08, 'square', .1, 80); return; }
        verlauf.push([[...pos], hat]); zug++; zeigZug(); bahn = { ...g, i: 0, q: 0, jetzt: g.weg[0], v: 9 }; N.puff(.22, .16, 1500);
      };
      const zurueck = () => { if (z !== 'spiel' || bahn || raus > 0 || !verlauf.length) return; [pos, hat] = verlauf.pop(); zug++; zeigZug(); spur = []; CK.sound('tick'); N.ton(420, .12, 'triangle', .15, 260); };
      const andern = () => { if (z !== 'spiel' || raus > 0 || bahn) return; uhr -= 10; serie = 0; raus = 1; raus2 = 1; N.puff(.4, .25, 600); }; let raus2 = 0;
      const gewonnen = () => {
        const gut = zug <= raum.min; geloest++; tief = Math.max(tief, raum.min); let p = 25 + 10 * raum.min; if (gut) { serie++; maxS = Math.max(maxS, serie); p = Math.round(p * (1.4 + Math.min(4, serie - 1) * .1)); } else { serie = 0; p = Math.max(20, Math.round(p - (zug - raum.min) * 4)); } if (hat) { perlenN++; p += 30; } punkte += p; const plus = Math.max(3, Math.round(K.plus - geloest * .55 + raum.min * .7)); uhr = Math.min(120, uhr + plus); set('p', num(punkte));
        const x = X0 + (raum.ziel % raum.n) * C + 30, y = Y0 + Math.floor(raum.ziel / raum.n) * C + 20, xx = klemm(x, X0 + 90, X0 + raum.n * C - 90); F.add(x, y, 34, '', { v: 320, r: 6, a0: -2.8, a1: -.3 }); F.text(xx, y - 8, `+${num(p)}, +${num(plus)} s`, '', 26); if (gut) F.text(xx, y - 40, serie > 1 ? T(`Ideal, ${num(serie)} in Folge`, `Perfect, ${num(serie)} in a row`) : T('Ideal', 'Perfect'), '', 24); ctx.sound(gut ? 'win' : 'combo', 8); N.puff(.5, .3, 1800); raus = 1; raus2 = .35; };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); tippZ -= t; if (raus2 > 0 && raus2 < 1) raus2 -= t; else if (raus > 0) { raus2 = 0; raus -= t * 2.6; if (raus <= 0) { raus = 0; nr++; frisch(); } } else if (rein < 1) rein = Math.min(1, rein + t * 1.9);
        if (z === 'spiel') {
          if (raus <= 0) uhr -= t;
          if (bahn) {
            bahn.v = Math.min(26, bahn.v + 60 * t); bahn.q += bahn.v * t; while (bahn && bahn.q >= 1) { bahn.q--; bahn.i++; const [x, y] = bahn.weg[Math.min(bahn.i, bahn.weg.length - 1)], k = y * raum.n + x; if (k === raum.perle && !hat) { hat = true; ctx.sound('combo', 10); F.add(X0 + x * C + 30, Y0 + y * C + 26, 14, '', { v: 200 }); F.text(X0 + x * C + 30, Y0 + y * C, T('Raute', 'Diamond'), '', 20); } if (RI[raum.f[k]] && bahn.i < bahn.weg.length - 1) { N.ton(500, .1, 'triangle', .16, 760); }
              if (bahn.i >= bahn.weg.length - 1) { const l = bahn.weg, a = l[l.length - 2], e = l[l.length - 1], b = bahn; druck = [e[0] - a[0], e[1] - a[1], 1]; pos = [...b.ende]; bahn = null; spur = []; if (b.ziel) gewonnen(); else { const sand = raum.f[pos[1] * raum.n + pos[0]] === 's'; if (sand) N.puff(.25, .3, 2600); else { CK.sound('tick'); N.puff(.13, .4, 420); N.ton(90, .12, 'sine', .3, 50); } F.add(X0 + pos[0] * C + 30 + druck[0] * 22, Y0 + pos[1] * C + 26 + druck[1] * 22, 7, sand ? '' : '', { v: 130 }); if (warte) { const w = warte; warte = ''; schieb(w); } } } }
            if (bahn) { const a = bahn.weg[bahn.i], b = bahn.weg[bahn.i + 1]; bahn.jetzt = [a[0] + (b[0] - a[0]) * bahn.q, a[1] + (b[1] - a[1]) * bahn.q]; spur.push([...bahn.jetzt]); if (spur.length > 12) spur.shift(); F.heiz(X0 + bahn.jetzt[0] * C + 30, Y0 + bahn.jetzt[1] * C + 30, .22 * bahn.v / 26, 17, 1.4); }
          } else if (rein >= 1 && warte && !raus) { const w = warte; warte = ''; schieb(w); }
          const s = Math.ceil(uhr); set('z', num(Math.max(0, s)) + ' s'); if (uhr < 10 && s !== warn) { warn = s; if (s > 0) CK.sound('tick'); } $('[data-z]', ctx.el).classList.toggle('knapp', uhr < 10);
          if (uhr <= 0 && !bahn) { z = 'ende'; muede = 1; CK.sound('end'); ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ maxSerie: maxS, perlen: perlenN, geloest, tief }), facts: [[T('Gelöste Räume', 'Rooms solved'), num(geloest)], [T('Längste Serie ohne Umweg', 'Longest perfect streak'), num(maxS)], [T('Tiefster Raum', 'Deepest room'), T(`${num(tief)} Züge`, `${num(tief)} moves`)], [T('Rauten', 'Diamonds'), num(perlenN)]] }), 900); }
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_GLEIT, text: N.isTouch() ? T('Wisch in eine Richtung. Der Körper rutscht, bis ihn etwas aufhält.', 'Swipe in a direction. The body slides until something stops it.') : T('Pfeiltasten schieben den Körper. Er rutscht, bis ihn etwas aufhält. Rücktaste nimmt einen Zug zurück.', 'Arrow keys push the body. It slides until something stops it. Backspace takes a move back.'), fn() {
        z = 'spiel'; zeit = 0; kn.hidden = false; ctx.frame(schritt); let ab = null; N.druck(ctx, kn, b => { if ('ruck' in b.dataset) zurueck(); else andern(); });
        ctx.on(feld, 'pointerdown', e => { if (e.button || !e.isPrimary || e.target.closest('button')) return; ab = [e.clientX, e.clientY]; }); const los = (dx, dy) => schieb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'u' : 'o');
        ctx.on(document, 'pointermove', e => { if (!ab || !e.isPrimary) return; const dx = e.clientX - ab[0], dy = e.clientY - ab[1]; if (Math.hypot(dx, dy) < 26) return; ab = null; los(dx, dy); }); ctx.on(document, 'pointercancel', () => { ab = null; });
        ctx.on(document, 'pointerup', e => { if (!ab || !e.isPrimary) return; const r = feld.getBoundingClientRect(), x = (ab[0] - r.left - V.ox) / V.s - X0 - pos[0] * C - 30, y = (ab[1] - r.top - V.oy) / V.s - Y0 - pos[1] * C - 28; ab = null; if (Math.hypot(x, y) > 30) los(x, y); });
        ctx.on(document, 'keydown', e => { if (!frei(e)) return; if (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') { e.preventDefault(); if (!e.repeat) zurueck(); return; } const d = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'o', w: 'o', ArrowDown: 'u', s: 'u' }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!d) return; e.preventDefault(); if (!e.repeat) schieb(d); });
      } }); auf.vor(feld);
    }
  });

  /* ================= Kette: gleiche Temperatur verschmilzt ================= */
  const I_SCHLANGE = '<path d="M7 11h22a9 9 0 0 1 0 18H18" stroke-dasharray="1 0"/><circle cx="10" cy="11" r="5"/><circle cx="23" cy="11" r="5"/><circle cx="37" cy="20" r="5"/><circle cx="26" cy="29" r="5"/><path d="M10 44v-9M6.500 38.500L10 35l3.500 3.500"/>';
  CK.game({
    id: 'schlange', key: '', name: T('Kette', 'Chain'), group: 'mind', desc: T('Drei gleiche Glieder schmelzen weg', 'Three alike melt away'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieß Glieder in die Kette. Drei gleiche nebeneinander schmelzen weg, und schließt sich die Lücke mit gleichen Gliedern, geht es von selbst weiter. Das vorderste Glied darf das Ende der Bahn nicht erreichen.', 'Shoot links into the chain. Three alike in a row melt away, and if the gap closes on matching links it keeps going. Never let the front link reach the end of the track.'),
    icon: I_SCHLANGE, isNew: true, tags: ['farben', 'zielen', 'planen', 'glieder', 'links'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(3500, 3500, 3200), unit: T('Punkte', 'points'), limit: [0, 90000],
    mount(ctx) {
      const K = { leicht: { f: 3, zeit: 105, n: 24, je: 5, siegel: 2, x: .16 }, mittel: { f: 4, zeit: 88, n: 28, je: 6, siegel: 1, x: .12 }, schwer: { f: 4, zeit: 72, n: 32, je: 7, siegel: 1, x: .1 } }[ctx.opts.stufe], D = 27, R = 13.8;
      const HEISS = [.34, .66, 1, .5, .84, .1]; // feste Temperatur je Sorte, dazu ein eigenes Zeichen
      const feld = N.feld(ctx, [['p', 0, T('Punkte', 'Points')], ['w', 1, T('Welle', 'Wave')], ['r', 0, T('Glieder übrig', 'Links left')], ['s', K.siegel, T('Sicherungen', 'Fuses')]], T('Kette: Pfeiltasten drehen, Leertaste schießt, X tauscht das Glied', 'Chain: arrow keys turn, space fires, X swaps the link'));
      const set = N.setzer(ctx), F = N.warm(ctx), auf = N.auftrag(ctx, [
        ['k2', T('Löse eine Kettenreaktion aus', 'Set off a chain reaction'), w => w.kombo >= 2], ['w3', T('Erreiche Welle 3', 'Reach wave 3'), w => w.welle >= 3], ['g5', T('Schmilz 5 Glieder auf einmal', 'Melt 5 links at once'), w => w.gross >= 5],
        ['l2', T('Triff 2-mal durch eine Lücke', 'Hit twice through a gap'), w => w.luecken >= 2], ['k3', T('Dreifache Kettenreaktion', 'Triple chain reaction'), w => w.kombo >= 3], ['w5', T('Erreiche Welle 5', 'Reach wave 5'), w => w.welle >= 5]]);
      let z = 'start', zeit = 0, welle = 1, kette = [], vorrat = [], punkte = 0, siegel = K.siegel, winkel = -Math.PI / 2, dreh = 0, flug = null, lade = 0, jetzt = 0, dann = 1, wechsel = 0, bremse = 0, rueck = 0, pause = 0, kombo = 0, maxK = 0, gross = 0, luecken = 0, weg = 0, schuesse = 0, serie = 0, ruck = 0, titel = '', titelZ = 0, puls = 0, rollt = true, LW, LH, WX, WY, PF = [], L = 1, ES = 4, V0 = null;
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
        rollt = true; if (V0) bahn(); jetzt = CK.pick(farben()); dann = CK.pick(farben()); titel = T(`Welle ${welle}`, `Wave ${welle}`); titelZ = 2; set('w', num(welle)); flug = null; bremse = rueck = 0; kombo = 0; malNeu++;
      }; let malNeu = 0;
      const tempo = () => { const grund = L / Math.max(14, K.zeit * .86 ** (welle - 1)), kopf = kette.length ? kette[kette.length - 1].s / L : 0; return rollt ? L * .22 : bremse > 0 ? grund * .12 : grund * (kopf > .78 ? .55 : 1); };
      const glied = (g, x, y, f, r, extra = '') => {
        const v = HEISS[f], f1 = N.auf(v), q = r * .4; N.kreis(g, x, y, r, hz(v)); if (v < .3) N.ring(g, x, y, r - .75, V0.c('--mute'), 1.5); g.strokeStyle = g.fillStyle = f1; g.lineWidth = r * .17; g.beginPath(); // jedes Zeichen anders, damit Farben nicht allein entscheiden
        if (extra === 'uhr') { g.fillRect(x - q * .9, y - q, q * .6, q * 2); g.fillRect(x + q * .3, y - q, q * .6, q * 2); } else if (extra === 'bombe') { g.rect(x - q, y - q, q * 2, q * 2); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); g.stroke(); } else if (extra === 'rueck') { for (const d of [-.1, .5]) { g.moveTo(x + r * d, y - q); g.lineTo(x + r * (d - .42), y); g.lineTo(x + r * d, y + q); } g.stroke(); }
        else if (f === 0) g.fillRect(x - q * 1.15, y - r * .09, q * 2.3, r * .18); else if (f === 1) N.kreis(g, x, y, r * .26, f1); else if (f === 2) { g.arc(x, y, q, 0, 7); g.stroke(); } else if (f === 3) { g.moveTo(x - q * .85, y - q * .85); g.lineTo(x + q * .85, y + q * .85); g.moveTo(x + q * .85, y - q * .85); g.lineTo(x - q * .85, y + q * .85); g.stroke(); } else if (f === 4) { g.moveTo(x, y - q * 1.1); g.lineTo(x + q * 1.05, y + q * .7); g.lineTo(x - q * 1.05, y + q * .7); g.closePath(); g.stroke(); } else { g.rect(x - q * .8, y - q * .8, q * 1.6, q * 1.6); g.stroke(); }
        if (extra) N.ring(g, x, y, r + 1, V0.c('--ink'), 2);
      };
      // Erstes Glied, das ein Strahl trifft
      const strahl = (x, y, w, mit = kette) => { const dx = Math.cos(w), dy = Math.sin(w); let b = null, t0 = 1e9; for (let i = 0; i < mit.length; i++) { if (mit[i].s < -8) continue; const [a, c] = sicht(mit[i]), px = a - x, py = c - y, l = px * dx + py * dy; if (l < 0) continue; const q = px * px + py * py - l * l, r = D * .92; if (q > r * r) continue; const t = l - Math.sqrt(r * r - q); if (t < t0) { t0 = t; b = i; } } return b === null ? null : { i: b, t: t0 }; };
      const nah = (i, j) => Math.abs(kette[i].s - kette[j].s) < D + 4;
      const gruppe = i => { const f = kette[i].f; let a = i, b = i; while (a > 0 && kette[a - 1].f === f && nah(a, a - 1)) a--; while (b < kette.length - 1 && kette[b + 1].f === f && nah(b, b + 1)) b++; return [a, b]; };
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), grau = c('--mute'); V.los(); V.welt(); const kopf = kette.length ? kette[kette.length - 1] : null, gefahr = kopf ? klemm((kopf.s / L - .6) / .4, 0, 1) : 0, [ex, ey] = ort(L);
        const pk = [[ex, ey, .12 + gefahr * .95, 26 + gefahr * 34]]; if (kopf && kopf.s > 0) { const [x, y] = sicht(kopf); pk.push([x, y, .15 + gefahr * .6, 26 + gefahr * 14]); } F.draw(V, { punkte: pk }); V.welt();
        hinter('h', [welle, malNeu, Math.round(WX), ink].join(), g => { const linie = w => { g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); PF.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }; g.strokeStyle = grau; linie(33); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; linie(30.5); g.globalCompositeOperation = 'source-over'; });
        // Rest der Bahn: wird heiß, sobald es eng wird
        if (kopf && kopf.s > 0) { g.setLineDash([2, 8]); g.strokeStyle = gefahr > .05 ? hz(.35 + gefahr * .65) : c('--ink', 0, .3); g.lineWidth = 2; g.beginPath(); for (let i = Math.min(PF.length - 1, Math.ceil((kopf.s + R + 6) / ES)); i < PF.length; i += 3) g.lineTo(PF[i][0], PF[i][1]); g.stroke(); g.setLineDash([]); }
        N.kreis(g, ex, ey, 21, c('--bg')); N.ring(g, ex, ey, 20, ink, 2.5); if (gefahr > 0) N.kreis(g, ex, ey, 15 * gefahr, hz(.4 + gefahr * .6)); for (let i = 0; i < siegel; i++) { g.fillStyle = ink; g.fillRect(ex + (i - (siegel - 1) / 2) * 13 - 4, ey + 27, 8, 8); }
        if (z === 'spiel' && !flug) { const t = strahl(WX, WY, winkel), l = t ? t.t : 700; for (let d = 52; d < l; d += 13) N.kreis(g, WX + Math.cos(winkel) * d, WY + Math.sin(winkel) * d, 1.6, c('--ink', 0, Math.max(.15, .8 - d / 900))); if (t) N.ring(g, WX + Math.cos(winkel) * l, WY + Math.sin(winkel) * l, R - 1, ink, 1.5); }
        for (const k of kette) { if (k.s < -D) continue; const [x, y] = sicht(k); glied(g, x, y, k.f, R - .4, k.x1); }
        if (bremse > 0) V.text(T(`langsam, noch ${Math.ceil(bremse)} s`, `slow, ${Math.ceil(bremse)} s left`), WX, WY + 50, 13, grau, { mono: 1 });
        // Werfer
        const co = Math.cos(winkel), si = Math.sin(winkel), st1 = lade > 0 ? lade * 30 : 0, q = 17; N.ring(g, WX, WY, 34, grau, 1.25); for (const s of [-1, 1]) N.strich(g, ink, 2, [WX + co * 14 - si * q * s, WY + si * 14 + co * q * s], [WX + co * 42 - si * q * s, WY + si * 42 + co * q * s]);
        glied(g, WX - co * 15, WY - si * 15, dann, 8.5 * (1 - wechsel * .3)); if (!flug || lade < .1) glied(g, WX + co * (25 - st1), WY + si * (25 - st1), jetzt, R * (lade > 0 ? 1 - lade * 3 : 1));
        if (flug) { N.strich(g, hz(HEISS[flug.f], .5), R, [flug.x - Math.cos(flug.w) * 46, flug.y - Math.sin(flug.w) * 46], [flug.x, flug.y]); glied(g, flug.x, flug.y, flug.f, R); }
        F.texte(V); if (titelZ > 0) { g.globalAlpha = Math.min(1, titelZ); V.text(titel, WX, WY - 62, 22, ink, { w: 600 }); g.globalAlpha = 1; }
      };
      const mass = V => { V.flaeche(232000, .72, 2.3); LW = V.lw; LH = V.lh; V.welt(); bahn(); }; neueWelle(); const V = V0 = N.canvas(ctx, feld, V => { mass(V); malNeu++; zeichne(V); }), hinter = N.schicht(V); mass(V);
      const melde = () => {
        const b = z === 'spiel' && !flug && lade <= 0 && !rollt; let ziele = ''; if (feld.dataset.bot && b) { let best = [-1, 0, 0]; const wert = (i, f) => { let n = 0; for (const s of [-1, 1]) { let j = s < 0 ? i : i + 1; while (kette[j] && kette[j].f === f && (j === i || j === i + 1 || nah(j, j - s))) { n++; j += s; } } return n; }; for (let k = 0; k < 150; k++) { const w = k / 150 * TAU, t = strahl(WX, WY, w); if (!t) continue; const x = WX + Math.cos(w) * t.t, y = WY + Math.sin(w) * t.t; if (x < 0 || y < 0 || x > LW || y > LH) continue; const i = seite(t.i, x, y) - 1, n = wert(i, jetzt), m = wert(i, dann); if (n > best[0]) best = [n, w, Math.max(m, best[2])]; else best[2] = Math.max(best[2], m); } if (best[0] >= 0) ziele = [best[1].toFixed(3), best[0], best[2]].join(':'); }
        N.daten(feld, { zustand: z, bereit: b ? 1 : 0, welle, siegel, uebrig: kette.length + vorrat.length, kopf: kette.length ? (kette[kette.length - 1].s / L).toFixed(2) : 0, werfer: [Math.round(V.ox + WX * V.s), Math.round(V.oy + WY * V.s)].join(), ziele, punkte });
      };
      const seite = (i, x, y) => { const [a, b] = sicht(kette[i]), s = kette[i].s + kette[i].o, [p, q] = ort(s + 5), [u, v] = ort(s - 5); return (x - a) * (p - u) + (y - b) * (q - v) > 0 ? i + 1 : i; };
      const einfuegen = (i, x, y) => {
        const j = seite(i, x, y); let s; if (j > i) s = kette[i].s + D; else s = i > 0 && nah(i, i - 1) ? kette[i].s : kette[i].s - D; const n = { f: flug.f, s, o: 0, x1: '', x: 0, y: 0, pruef: .1, luecke: flug.luecke }; kette.splice(j, 0, n); for (let k = j + 1; k < kette.length && kette[k].s < kette[k - 1].s + D; k++) { const d = kette[k - 1].s + D - kette[k].s; kette[k].s += d; kette[k].o -= d; } const [a, b] = ort(n.s); n.x = x - a; n.y = y - b; flug = null; N.ton(380, .06, 'triangle', .25, 300);
      };
      const spezial = k => { if (k.x1 === 'uhr') { bremse = 5; const [x, y] = sicht(k); F.text(x, y - 24, T('Langsam', 'Slow'), '', 22); } else if (k.x1 === 'rueck') { rueck = 1.1; const [x, y] = sicht(k); F.text(x, y - 24, T('Zurück', 'Back'), '', 22); } };
      const platzen = (a, b, stufe, luecke) => {
        let weg1 = kette.slice(a, b + 1); const bombe = weg1.find(k => k.x1 === 'bombe'); if (bombe) { const [x, y] = sicht(bombe); weg1 = kette.filter(k => { if (weg1.includes(k)) return true; const [p, q] = sicht(k); return k.s > 0 && Math.hypot(p - x, q - y) < 78; }); ruck = 1; N.puff(.5, .5, 900); F.add(x, y, 30, '', { v: 380, r: 6 }); F.text(x, y - 26, T('Ladung', 'Charge'), '', 28); }
        weg1.forEach(k => { const [x, y] = sicht(k); F.add(x, y, 6, '', { v: 230, r: 5 }); spezial(k); }); kette = kette.filter(k => !weg1.includes(k)); weg += weg1.length; gross = Math.max(gross, weg1.length); maxK = Math.max(maxK, stufe); kombo = stufe; serie++;
        let p = weg1.length * 10 * stufe + (serie > 2 ? Math.min(10, serie) * 5 : 0); const [x, y] = sicht(weg1[weg1.length >> 1]); if (luecke) { luecken++; p += 50; F.text(x, y - 34, T('Durch die Lücke', 'Through the gap'), '', 20); } punkte += p; set('p', num(punkte)); F.text(klemm(x, 60, LW - 60), Math.max(30, y - 10), stufe > 1 ? T(`+${num(p)}, Kette ×${stufe}`, `+${num(p)}, chain ×${stufe}`) : '+' + num(p), '', 18 + Math.min(14, stufe * 4)); ctx.sound('combo', Math.min(14, 2 + stufe * 3 + weg1.length)); N.puff(.14, .25, 1700); ruck = Math.max(ruck, Math.min(.8, stufe * .2));
      };
      const pruefe = (i, stufe, luecke) => { if (i < 0 || i >= kette.length) return false; const [a, b] = gruppe(i); if (b - a < 2) return false; platzen(a, b, stufe, luecke); return true; };
      const schiess = () => { if (z !== 'spiel' || flug || lade > 0 || rollt) return; flug = { x: WX + Math.cos(winkel) * 40, y: WY + Math.sin(winkel) * 40, w: winkel, f: jetzt }; const m = farben(); jetzt = m.includes(dann) ? dann : CK.pick(m); dann = CK.pick(m); lade = .22; schuesse++; N.ton(210, .12, 'triangle', .3, 520); N.puff(.07, .2, 1500); };
      const tausch = () => { if (z !== 'spiel') return; [jetzt, dann] = [dann, jetzt]; wechsel = 1; CK.sound('tick'); };
      const schritt = dt => {
        const t = dt / 1000; zeit += t; F.step(t); ruck = Math.max(0, ruck - t * 3.5); lade = Math.max(0, lade - t); wechsel = Math.max(0, wechsel - t * 5); titelZ -= t; bremse -= t; if (dreh) { dreh = Math.sign(dreh) * Math.min(3.4, Math.abs(dreh) + t * 5); winkel += dreh * t; }
        if (z === 'spiel') {
          for (const k of kette) { const q = Math.exp(-16 * t); k.o *= q; k.x *= q; k.y *= q; }
          // Schwanz schiebt, Lücken bleiben stehen, gleiche Farben ziehen sich an
          let v = tempo() * t; if (rueck > 0) { rueck -= t; v = -150 * t; } if (kette.length) { if (v >= 0) { kette[0].s += v; for (let i = 1; i < kette.length; i++) { const m = kette[i - 1].s + D; if (kette[i].s < m) kette[i].s = m; } } else if (kette[0].s + v > -kette.length * 4) for (const k of kette) k.s += v; }
          while (vorrat.length && (!kette.length || kette[0].s > 0)) { const n = vorrat.pop(), s = kette.length && kette[0].s < D * 1.5 ? kette[0].s - D : -D * .5; kette.unshift({ f: n.f, x1: n.x, s, o: 0, x: 0, y: 0 }); }
          if (rollt && kette.length && (kette[kette.length - 1].s > L * .26 || !vorrat.length)) rollt = false;
          for (let i = kette.length - 1; i > 0; i--) { const l = kette[i].s - kette[i - 1].s; if (l > D + 2 && kette[i].f === kette[i - 1].f) { kette[i].zug = Math.min(620, (kette[i].zug || 60) + 900 * t); const d = Math.min(l - D, kette[i].zug * t); let j = i; do { kette[j].s -= d; j++; } while (j < kette.length && kette[j].s - kette[j - 1].s < D + d + 2); if (kette[i].s - kette[i - 1].s <= D + 2) { kette[i].zug = 0; ruck = Math.max(ruck, .25); N.ton(150, .08, 'square', .12, 90); if (!pruefe(i, kombo + 1)) kombo = 0; break; } } }
          for (let i = 0; i < kette.length; i++) { const k = kette[i]; if (k.pruef > 0) { k.pruef -= t; if (k.pruef <= 0) { kombo = 0; if (!pruefe(i, 1, k.luecke)) serie = 0; break; } } }
          if (flug) { F.heiz(flug.x, flug.y, .3, 15, .4); const n = Math.ceil(860 * t / 7); for (let q = 0; q < n && flug; q++) { flug.x += Math.cos(flug.w) * 860 * t / n; flug.y += Math.sin(flug.w) * 860 * t / n; let b = -1, d0 = D * .92; for (let i = 0; i < kette.length; i++) { const [x, y] = sicht(kette[i]), d = Math.hypot(x - flug.x, y - flug.y); if (d < d0) { d0 = d; b = i; } } if (b >= 0) { einfuegen(b, flug.x, flug.y); break; } if (!flug.luecke && kette.length > 1) for (let i = 1; i < kette.length; i++) if (kette[i].s - kette[i - 1].s > D * 1.9) { const m = ort((kette[i].s + kette[i - 1].s) / 2); if (kette[i].s - kette[i - 1].s < D * 5 && Math.hypot(m[0] - flug.x, m[1] - flug.y) < 14) flug.luecke = true; } if (flug.x < -60 || flug.y < -60 || flug.x > LW + 60 || flug.y > LH + 60) { flug = null; serie = 0; } } }
          const kopf = kette.length ? kette[kette.length - 1].s / L : 0; if (kopf > .72) { const a = Math.floor(puls / TAU); puls += t * (6 + (kopf - .72) * 26); if (Math.floor(puls / TAU) !== a) N.ton(62, .16, 'sine', .4, 44); } else puls += t * 3;
          if (kopf >= .995) {
            ruck = 1; ctx.sound('error'); N.puff(.9, .5, 800); const [x, y] = ort(L); F.add(x, y, 40, '', { v: 380, r: 6 }); if (siegel > 0) { siegel--; set('s', siegel); rueck = 0; const zu = kette[kette.length - 1].s - L * .42; for (const k of kette) { k.s -= zu; k.o += zu; } kette = kette.filter(k => k.s > -D * 1.5 || (vorrat.push({ f: k.f, x: k.x1 }), false)); titel = T('Sicherung durchgebrannt', 'Fuse blown'); titelZ = 1.8; }
            else { z = 'ende'; titel = T('Ende erreicht', 'End reached'); titelZ = 3; ctx.after(() => ctx.finish({ score: punkte, extra: auf.nach({ welle, kombo: maxK, gross, luecken }), facts: [[T('Welle', 'Wave'), num(welle)], [T('Geschmolzene Glieder', 'Links melted'), num(weg)], [T('Längste Kettenreaktion', 'Longest chain reaction'), '×' + num(maxK)], [T('Schüsse durch die Lücke', 'Shots through a gap'), num(luecken)], [T('Schüsse', 'Shots'), num(schuesse)], [T('Zeit', 'Time'), N.uhr(zeit * 1000)]] }), 1300); }
          }
          if (!kette.length && !vorrat.length && z === 'spiel' && !flug) { pause += t; if (pause > .7) { pause = 0; const b = 150 + welle * 50; punkte += b; set('p', num(punkte)); ctx.sound('win'); F.text(LW / 2, LH * .4, '+' + num(b), '', 34); welle++; if (siegel < K.siegel && welle % 3 === 1) { siegel++; set('s', siegel); } neueWelle(); bahn(); } }
          set('r', num(kette.length + vorrat.length));
        } else if (z === 'ende') { for (const k of kette) k.s += 520 * t; kette = kette.filter(k => k.s < L); }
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
