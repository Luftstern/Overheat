/* Neue Spiele 2: Lavasprung, Vulkantrommel, Ascheregen, Torwache. Braucht CK.neu aus neu-1.js. */
{
  const { T, num, $ } = CK, N = CK.neu, { klemm, zw } = N;
  const tippTaste = e => !e.ctrlKey && !e.metaKey && !e.altKey;

  /* ================= Lavasprung ================= */
  const I_SPRUNG = '<path d="M4 40c4-4 7 4 11 0s7 4 11 0 7 4 11 0 5 2 7 0"/><path d="M4 32V20h10v12M34 32V16h10v16"/><path d="M12 14C16 4 28 2 33 9" stroke-dasharray="3 4"/><circle cx="24" cy="20" r="5"/><path d="M29 20l5 3M19 21l-4 4"/>';
  CK.game({
    id: 'lavasprung', key: '', name: T('Lavasprung', 'Lava Leap'), group: 'reflex', desc: T('Springen, bis es heiß wird', 'Jump until it gets hot'), scoreLabel: T('Punkte', 'Points'),
    how: T('Der Gecko läuft von allein. Tippe zum Springen, halte für höhere Sprünge, tippe in der Luft noch einmal. Früchte in Folge zählen immer mehr.', 'The gecko runs by itself. Tap to jump, hold to jump higher, tap again in mid-air. Fruit in a row counts more and more.'),
    icon: I_SPRUNG, isNew: true, tags: ['action', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 800), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v0: 200, v1: 390, d: 75, h: 3 }, mittel: { v0: 245, v1: 480, d: 60, h: 3 }, schwer: { v0: 300, v1: 560, d: 45, h: 2 } }[ctx.opts.stufe], G = 2300, VJ = 730, LUFT = 2 * VJ / G;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Strecke', 'Distance')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Lauf: Leertaste oder Tippen springt', 'Run: space or tap to jump')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx);
      const boden = [{ x: -300, b: 1000, y: 0 }], hind = [], obst = []; let z = 'start', dist = 0, zeit = 0, y = 0, vy = 0, spruenge = 0, amBoden = true, halt = false, leben = K.h, schutz = 0, punkte = 0, kette = 0, maxK = 0, fr = 0, vorab = 0, ruck = 0, anzS = 0, streck = 0, LW, LH, PX;
      const tempo = () => K.v0 + (K.v1 - K.v0) * (1 - Math.exp(-zeit / K.d * 1.6)) + zeit * 1.4;
      // Der Weg entsteht vor dem Bild. Jede Lücke ist mit einem einzelnen Sprung zu schaffen.
      const bau = () => {
        while (boden[boden.length - 1].x + boden[boden.length - 1].b < dist + 1500) {
          const l = boden[boden.length - 1], v = tempo(), f = klemm(zeit / K.d, 0, 1), sp = v * LUFT, g = sp * zw(.34, .5 + .14 * f), ny = klemm(l.y + CK.pick([-45, 0, 0, 45]), 0, 90), b = v * zw(1.1, 2.2 - .4 * f), x = l.x + l.b + g; boden.push({ x, b, y: ny });
          if (CK.rand() < .65) { const hoch = Math.max(l.y, ny) + 95; for (let i = -1; i <= 1; i++) obst.push({ x: x - g / 2 + i * 34, y: hoch - Math.abs(i) * 14 }); }
          if (b > v * 1.3 && CK.rand() < .55 + .35 * f) {
            const hx = x + b * zw(.45, .6); if (dist > 3500 && CK.rand() < .35) { hind.push({ x: hx, y: ny + 78, vogel: true, b: 34, h: 24 }); for (let i = 0; i < 3; i++) obst.push({ x: hx - 34 + i * 34, y: ny + 22 }); }
            else { hind.push({ x: hx, y: ny, b: 26, h: CK.pick([36, 46, 54]) }); if (CK.rand() < .5) for (let i = -1; i <= 1; i++) obst.push({ x: hx + 13 + i * 40, y: ny + 112 - Math.abs(i) * 22 }); }
          } else if (CK.rand() < .5) for (let i = 0; i < 4; i++) obst.push({ x: x + b * .3 + i * 36, y: ny + 20 });
        }
        while (boden[0].x + boden[0].b < dist - 500) boden.shift(); while (hind[0] && hind[0].x < dist - 500) hind.shift(); while (obst[0] && obst[0].x < dist - 500) obst.shift();
      };
      const unter = x => boden.find(b => x > b.x - 8 && x < b.x + b.b + 8);
      const zeichne = V => {
        const g = V.g, c = V.c; V.los(); const him = g.createLinearGradient(0, 0, 0, V.ph); him.addColorStop(0, c('--sky1')); him.addColorStop(1, c('--sky2')); g.fillStyle = him; g.fillRect(0, 0, V.pw, V.ph);
        V.welt(); const XL = -V.ox / V.s, XR = LW - XL, YU = LH + V.oy / V.s, B = LH - 74; if (ruck > 0) g.translate(Math.sin(zeit * 90) * ruck * 5, 0);
        g.fillStyle = c('--sun'); g.beginPath(); g.arc(LW * .72, B - 150, 40, 0, 7); g.fill();
        for (const [k, far, hell, ho, w] of [[.08, '--rock2', .22, 150, 430], [.2, '--rock2', 0, 100, 300]]) { g.fillStyle = c(far, hell); const o = (dist * k) % w; for (let x = XL - o - w; x < XR + w; x += w) { g.beginPath(); g.moveTo(x, YU); g.quadraticCurveTo(x + w * .33, B - ho * .3, x + w * .42, B - ho); g.lineTo(x + w * .56, B - ho); g.quadraticCurveTo(x + w * .68, B - ho * .3, x + w * 1.05, YU); g.fill(); if (ho > 120) { g.fillStyle = c('--lava'); g.beginPath(); g.moveTo(x + w * .42, B - ho); g.lineTo(x + w * .56, B - ho); g.lineTo(x + w * .52, B - ho + 26); g.lineTo(x + w * .49, B - ho + 10); g.lineTo(x + w * .45, B - ho + 34); g.fill(); g.fillStyle = c(far, hell); } } }
        const welle = (dy, f, a) => { g.fillStyle = f; g.beginPath(); g.moveTo(XL - 9, YU + 9); for (let x = XL - 9; x <= XR + 18; x += 9) g.lineTo(x, B + dy + Math.sin((x + dist * a) / 26 + zeit * 2.4) * 5); g.lineTo(XR + 18, YU + 9); g.fill(); };
        welle(34, c('--click', -.15), .5);
        for (const b of boden) { const x = b.x - dist + PX; if (x > XR || x + b.b < XL) continue; const o = B - b.y; g.fillStyle = c('--rock'); g.beginPath(); g.moveTo(x, o); g.lineTo(x + b.b, o); g.lineTo(x + b.b - 16, YU + 9); g.lineTo(x + 16, YU + 9); g.fill(); g.fillStyle = c('--rock', .13); g.beginPath(); g.moveTo(x, o); g.lineTo(x + 46, o); g.lineTo(x + 34, YU + 9); g.lineTo(x + 16, YU + 9); g.fill(); g.fillStyle = c('--reflex'); V.rund(x - 5, o - 4, b.b + 10, 15, 7); g.fill(); g.fillStyle = c('--reflex', .3); V.rund(x + 2, o - 2, b.b - 4, 3.5, 2); g.fill(); g.fillStyle = c('--reflex'); for (let q = 14; q < b.b - 10; q += 37) { g.beginPath(); g.arc(x + q, o + 9, 7, 0, 7); g.fill(); } }
        for (const h of hind) { const x = h.x - dist + PX; if (x > XR + 40 || x < XL - 60) continue; const u = B - h.y;
          if (h.vogel) { const w = Math.sin(zeit * 13 + h.x) * 11, m = u - 12; g.fillStyle = c('--rock'); g.beginPath(); g.moveTo(x + 8, m); g.quadraticCurveTo(x + 14, m - 16 - w, x + 31, m - 13 - w); g.lineTo(x + 25, m + 2); g.fill(); g.fillStyle = c('--click'); g.beginPath(); g.ellipse(x + 17, m, 17, 9, 0, 0, 7); g.fill(); g.fillStyle = c('--lava'); g.beginPath(); g.moveTo(x + 2, m - 5); g.lineTo(x - 11, m + 1); g.lineTo(x + 2, m + 5); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 7, m - 3, 3, 0, 7); g.fill(); }
          else { g.fillStyle = c('--c1', -.28); V.rund(x - 3, u - h.h, h.b + 6, h.h + 2, 7); g.fill(); g.fillStyle = c('--c1'); V.rund(x - 3, u - h.h, h.b, h.h + 2, 7); g.fill(); g.fillStyle = c('--click'); V.rund(x - 7, u - h.h - 6, h.b + 14, 10, 4); g.fill(); g.fillStyle = c('--rock'); g.fillRect(x + 2, u - h.h + 12, 6, 5); g.fillRect(x + 14, u - h.h + 12, 6, 5); V.rund(x + 3, u - h.h + 22, 16, 5, 2); g.fill(); } }
        for (const o of obst) { if (o.weg) continue; const x = o.x - dist + PX; if (x > XR + 9 || x < XL - 20) continue; const yy = B - o.y + Math.sin(zeit * 4 + o.x) * 3; g.fillStyle = c('--rock', -.1); g.beginPath(); g.arc(x, yy, 11, 0, 7); g.fill(); g.fillStyle = c('--mind'); g.beginPath(); g.arc(x, yy, 9, 0, 7); g.fill(); g.fillStyle = c('--reflex', -.2); g.beginPath(); g.ellipse(x + 3, yy - 10, 6, 3, -.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, yy - 3, 2.2, 0, 7); g.fill(); }
        if (z !== 'ende' && (schutz <= 0 || Math.sin(zeit * 40) > -.3)) { // Gecko
          g.save(); g.translate(PX, B - y - 15); g.rotate(klemm(-vy / 2200, -.35, .4)); g.scale(1 - streck * .25, 1 + streck * .25); const la = amBoden ? Math.sin(dist / 11) * 8 : 6, f = c('--type'), dk = c('--type', -.35);
          g.strokeStyle = dk; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-30, 6, -36, -6 + Math.sin(zeit * 9) * 4); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(-8, 6); g.lineTo(-8 - la, 14); g.moveTo(8, 6); g.lineTo(8 + la, 14); g.stroke();
          g.fillStyle = f; g.beginPath(); g.ellipse(0, 1, 19, 11, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(18, -9, 13, 11, 0, 0, 7); g.fill(); g.fillStyle = c('--type', .45); g.beginPath(); g.ellipse(3, 7, 13, 4, 0, 0, 7); g.fill(); g.fillStyle = c('--mind'); for (const q of [-9, 0, 9]) { g.beginPath(); g.arc(q, -5, 2.6, 0, 7); g.fill(); }
          g.fillStyle = '#fff'; g.beginPath(); g.arc(21, -14, 6, 0, 7); g.fill(); g.fillStyle = '#1b0b18'; g.beginPath(); g.arc(23, -14, 3, 0, 7); g.fill(); g.strokeStyle = '#1b0b18'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, -4); g.lineTo(29, -6); g.stroke(); g.restore();
        }
        welle(48, c('--lava'), 1); welle(62, c('--lava', .4), 1.3); F.draw(V);
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { V.flaeche(172000, 1.25, 2.1); LW = V.lw; LH = V.lh; PX = Math.min(120, LW * .2); }; mass(V); bau();
      const melde = () => {
        const v = tempo(), k = boden.find(b => dist < b.x + b.b), h = hind.find(q => !q.vogel && q.x + q.b > dist), a = k ? (k.x + k.b - dist) / v : 9, b = h ? (h.x - dist) / v : 9;
        N.daten(feld, { zustand: z, boden: amBoden ? 1 : 0, gefahr: Math.min(a, b).toFixed(2), art: b < a ? 'stein' : 'luecke', vy: Math.round(vy), leben, punkte });
      };
      const spring = () => {
        if (z !== 'spiel') return; if (!amBoden && spruenge > 1) { vorab = .12; return; }
        const zwei = !amBoden; vy = zwei ? VJ * .86 : VJ; spruenge = zwei ? 2 : 1; amBoden = false; halt = true; anzS++; streck = 1; N.ton(zwei ? 420 : 300, .13, 'triangle', .25, zwei ? 760 : 560); F.add(PX, LH - 74 - y, zwei ? 10 : 6, V.c('--c1'), { v: 110, a0: .4, a1: 2.7, g: 200 });
      };
      const aua = lava => {
        if (z !== 'spiel') return; leben--; set('h', leben); kette = 0; ruck = 1; schutz = 1.7; CK.sound('error'); N.puff(.4, .4, lava ? 1600 : 700); F.add(PX, LH - 74 - y, 22, [V.c('--lava'), V.c('--sun'), V.c('--click')], { v: 320, a0: -2.7, a1: -.4 });
        if (leben <= 0) { z = 'ende'; melde(); N.burst(feld, 20); ctx.after(() => ctx.finish({ score: punkte, facts: [[T('Strecke', 'Distance'), num(dist / 25) + ' m'], [T('Früchte', 'Fruit'), num(fr)], [T('Längste Fruchtkette', 'Longest fruit chain'), num(maxK)], [T('Sprünge', 'Jumps'), num(anzS)], [T('Höchsttempo', 'Top speed'), num(tempo() / 25 * 3.6) + ' km/h']] }), 900); }
      };
      let extra = 0;
      const schritt = dt => {
        const t = dt / 1000; zeit += t; ruck = Math.max(0, ruck - t * 3); schutz -= t; vorab -= t; streck = Math.max(0, streck - t * 6); F.step(t);
        if (z === 'spiel') {
          dist += tempo() * t; bau(); if (!halt && vy > 260) vy = Math.max(260, vy - 5200 * t); const yAlt = y;
          if (!amBoden) { vy -= G * t; y += vy * t; }
          const b = unter(dist);
          if (amBoden && (!b || Math.abs(b.y - y) > 2)) { if (b && b.y > y && b.y - y < 14) y = b.y; else { amBoden = false; spruenge = 1; vy = 0; } }
          else if (!amBoden && b && vy <= 0 && yAlt >= b.y - 14 && y <= b.y) { y = b.y; vy = 0; amBoden = true; spruenge = 0; streck = -.8; F.add(PX, LH - 74 - y, 4, V.c('--c1'), { v: 80, g: 200 }); if (vorab > 0) spring(); }
          if (y < -46) { aua(true); if (z === 'spiel') { y = -40; vy = 980; spruenge = 1; amBoden = false; halt = true; } }
          if (schutz <= 0) for (const h of hind) if (h.x < dist + 20 && h.x + h.b > dist - 12 && y < h.y + h.h - 5 && y + 24 > h.y) { aua(false); break; }
          for (const o of obst) if (!o.weg && Math.abs(o.x - dist - 6) < 27 && Math.abs(o.y - y - 14) < 30) { o.weg = true; fr++; kette++; maxK = Math.max(maxK, kette); const p = Math.min(20, 2 + kette); extra += p; N.gut(kette % 15); F.text(o.x - dist + PX, LH - 90 - o.y, '+' + p, V.c('--sun'), 17); F.add(o.x - dist + PX, LH - 74 - o.y, 5, V.c('--mind'), { v: 130 }); } else if (!o.weg && !o.vorbei && o.x < dist - 40) { o.vorbei = true; if (o.y < y + 200) kette = 0; }
          punkte = Math.floor(dist / 25) + extra; set('p', num(punkte)); set('m', num(dist / 25) + ' m');
        }
        melde(); zeichne(V);
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_SPRUNG, text: T('Tippen oder Leertaste zum Springen. In der Luft geht es ein zweites Mal.', 'Tap or press space to jump. It works once more in mid-air.'), fn() {
        z = 'spiel'; ctx.frame(schritt); const ab = () => { halt = false; };
        ctx.on(feld, 'pointerdown', e => { if (!e.button) spring(); }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, ab); ctx.on(window, 'blur', ab);
        const ist = e => [' ', 'ArrowUp', 'w', 'W', 'Enter'].includes(e.key); ctx.on(document, 'keydown', e => { if (!ist(e) || !tippTaste(e)) return; e.preventDefault(); if (!e.repeat) spring(); }); ctx.on(document, 'keyup', e => { if (ist(e)) ab(); });
      } });
    }
  });

  /* ================= Vulkantrommel ================= */
  const I_TAKT = '<ellipse cx="24" cy="18" rx="16" ry="6"/><path d="M8 18l4 20c3 4 21 4 24 0l4-20M12 38l6-15M36 38l-6-15M24 41V24"/><path d="M8 4l10 10M40 4L30 14"/>';
  CK.game({
    id: 'takt', key: '', name: T('Vulkantrommel', 'Volcano Drums'), group: 'reflex', desc: T('Im Takt des Vulkans', 'To the beat of the volcano'), scoreLabel: T('Punkte im Takt', 'Rhythm points'),
    how: T('Schlag die Trommel, wenn der Stein die Linie erreicht. Je genauer du triffst, desto mehr Punkte. Jeder Treffer spielt die Melodie weiter.', 'Hit the drum when the stone reaches the line. The more precise you are, the more points you get. Every hit plays the tune.'),
    icon: I_TAKT, isNew: true, tags: ['musik', 'timing', 'rhythmus'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(760, 730, 680), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { bpm: 96, sp: 2, flug: 1.9 }, mittel: { bpm: 112, sp: 4, flug: 1.55 }, schwer: { bpm: 132, sp: 4, flug: 1.2 } }[ctx.opts.stufe], stufe = ctx.opts.stufe, S = K.sp, SCHLAG = 60 / K.bpm, TAKTE = { leicht: 16, mittel: 20, schwer: 24 }[stufe], FARBE = S === 2 ? ['--type', '--lava'] : ['--type', '--mind', '--click', '--reflex'], TASTE = S === 2 ? ['F', 'J'] : ['D', 'F', 'J', 'K'];
      // Stück würfeln: a-Moll-Pentatonik über vier Harmonien, jeder Abschnitt dichter als der davor.
      const AK = CK.pick([[0, 5, 3, 7], [0, 3, 5, 7], [0, 7, 5, 3]]), PEN = [0, 3, 5, 7, 10, 12, 15, 17], noten = [];
      const RASTER = { leicht: [[0, 4, 8, 12], [0, 4, 8, 12], [0, 4, 8, 10, 12], [0, 4, 6, 8, 12]], mittel: [[0, 4, 8, 12], [0, 4, 8, 10, 12], [0, 4, 6, 8, 12, 14], [0, 2, 4, 8, 10, 12], [0, 4, 6, 8, 10, 12, 14]], schwer: [[0, 4, 6, 8, 12], [0, 2, 4, 8, 10, 12, 14], [0, 3, 6, 8, 11, 14], [0, 2, 4, 6, 8, 10, 12, 14], [0, 3, 6, 8, 10, 12, 13, 14]] }[stufe];
      let mel = 3, vor = -1; const MOT = Array.from({ length: 2 }, () => Array.from({ length: 8 }, () => CK.pick([-1, 1, 1, -2, 2, 0])));
      for (let t = 0; t < TAKTE; t++) {
        const f = t / TAKTE, i = Math.min(RASTER.length - 1, Math.floor(f * RASTER.length + CK.rand() * .9)), r = t === TAKTE - 1 ? [0, 4, 8] : RASTER[i];
        r.forEach((s, k) => { mel = klemm(mel + MOT[t % 4 < 2 ? 0 : 1][k % 8], 0, 7); if (t === TAKTE - 1 && k === r.length - 1) mel = 5; let b = S === 2 ? (mel + k) % 2 : Math.floor(mel / 2); if (b === vor && CK.rand() < .55) b = (b + CK.pick([1, S - 1])) % S; vor = b; const z = (t * 4 + s / 4) * SCHLAG, h = PEN[mel]; noten.push({ z, b, h }); if (stufe === 'schwer' && f > .3 && s % 8 === 0 && CK.rand() < .4) noten.push({ z, b: (b + 2) % 4, h: h - 5 }); });
      }
      const A = noten.length, LEN = TAKTE * 4 * SCHLAG, HZ = h => 220 * Math.pow(2, h / 12), VOR = 4 * SCHLAG;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')], ['g', '–', T('genau', 'accuracy')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T(`Trommeln mit den Tasten ${TASTE.join(', ')} oder durch Tippen`, `Drum with the keys ${TASTE.join(', ')} or by tapping`)}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), licht = Array(S).fill(0), LW = S === 2 ? 340 : 400; let LH = 460, LIN = 370, z = 'start', t0 = 0, jetzt = -VOR, letzt = 0, naechst = -16, w = 0, erl = 0, folge = 0, maxF = 0, puls = 0, urteil = null, zahl = [0, 0, 0, 0], versatz = [], ruck = 0;
      const stand = () => Math.round((w / A) * 850 + maxF / A * 150);
      // Holzfiguren am Rand trommeln mit: Augen und Mund gehen im Takt auf
      const tiki = (g, c, x, u, k, f, p) => {
        g.save(); g.translate(x, u); g.scale(k * (1 + p * .03), k * (1 - p * .045)); N.oval(g, 0, -4, 64, 10, 0, c('--rock', -.5, .6)); g.fillStyle = c('--rock2', -.3); V.rund(-46, -168, 92, 170, 24); g.fill(); g.fillStyle = c('--rock2', .02); V.rund(-46, -168, 80, 170, 24); g.fill();
        g.fillStyle = c(f, -.28); g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(-42 + i * 17, -160); g.lineTo(-40 + i * 19 - 6, -204 - (i % 2 ? 0 : 14) - p * 6); g.lineTo(-24 + i * 17, -160); } g.fill(); g.fillStyle = c(f, -.1); V.rund(-46, -164, 84, 15, 6); g.fill();
        for (const s of [-1, 1]) { N.kreis(g, s * 20 - 5, -112, 15, c('--rock', -.4)); N.kreis(g, s * 20 - 5, -112, 6 + p * 5, c('--lava', p * .4)); } g.fillStyle = c('--rock', -.3); g.beginPath(); g.moveTo(-38, -136); g.lineTo(-5, -122); g.lineTo(28, -136); g.lineTo(28, -128); g.lineTo(-5, -112); g.lineTo(-38, -128); g.fill();
        const m = 16 + p * 16; g.fillStyle = c('--rock', -.45); V.rund(-31, -78, 52, m + 10, 12); g.fill(); g.fillStyle = c('--c1', -.12); for (let i = 0; i < 4; i++) g.fillRect(-26 + i * 11, -76, 8, 8); g.fillStyle = c(f, -.28); V.rund(-46, -30, 84, 9, 4); g.fill(); g.restore();
      };
      const zeichne = V => {
        const g = V.g, c = V.c, p = ctx.reduced ? .3 : puls * puls; V.los(); const him = g.createLinearGradient(0, 0, 0, V.ph); him.addColorStop(0, c('--rock', -.3)); him.addColorStop(.7, c('--rock2')); him.addColorStop(1, c('--sky1', -.1)); g.fillStyle = him; g.fillRect(0, 0, V.pw, V.ph);
        // Vulkan im Hintergrund pulsiert mit dem Schlag
        { const m = V.pw / 2, q = V.ph; g.fillStyle = c('--sky2', 0, .12 + p * .16); g.beginPath(); g.arc(m, q * .2, q * (.22 + p * .05), 0, 7); g.fill(); g.fillStyle = c('--rock', -.12); g.beginPath(); g.moveTo(m - q * .95, q); g.quadraticCurveTo(m - q * .3, q * .7, m - q * .13, q * .2); g.lineTo(m + q * .13, q * .2); g.quadraticCurveTo(m + q * .3, q * .7, m + q * .95, q); g.fill(); g.fillStyle = c('--lava', 0, .75 + p * .25); g.beginPath(); g.ellipse(m, q * .2, q * .13, q * (.018 + p * .014), 0, 0, 7); g.fill(); }
        V.welt(); { const { l, u } = N.sicht(V); for (const [d, k] of [[.92, .8], [.5, 1]]) if (-l > LW * d - 20) for (const s of [-1, 1]) tiki(g, c, LW / 2 + s * LW * (.5 + d), u + 6, k * LH / 460, d < .9 ? FARBE[s < 0 ? 0 : S - 1] : '--mind', p); }
        const sw = LW / S, oben = 24, YU = LH + V.oy / V.s, YO = -V.oy / V.s;
        // Bahnen laufen nach oben zusammen
        const X = (b, y) => LW / 2 + (b * sw - LW / 2) * (.52 + .48 * klemm((y - YO) / (LIN - YO), 0, 1.4));
        for (let b = 0; b < S; b++) { g.fillStyle = c(FARBE[b], -.35, .3 + licht[b] * .4); g.beginPath(); g.moveTo(X(b, YO) + 2, YO); g.lineTo(X(b + 1, YO) - 2, YO); g.lineTo(X(b + 1, YU) - 3, YU); g.lineTo(X(b, YU) + 3, YU); g.fill(); }
        for (let s = Math.ceil(jetzt / SCHLAG); s * SCHLAG < jetzt + K.flug; s++) { const y = YO + (LIN - YO) * (1 - (s * SCHLAG - jetzt) / K.flug); g.fillStyle = c('--c1', 0, s % 4 ? .1 : .3); g.fillRect(X(0, y), y - 1, X(S, y) - X(0, y), s % 4 ? 2 : 3); }
        g.fillStyle = c('--c1'); V.rund(X(0, LIN) - 8, LIN - 2, X(S, LIN) - X(0, LIN) + 16, 4, 2); g.fill();
        for (let b = 0; b < S; b++) { const x = (X(b, LIN) + X(b + 1, LIN)) / 2, r = Math.min(44, sw * .42) * (1 + licht[b] * .1 + p * .03); g.fillStyle = c(FARBE[b], -.5); g.beginPath(); g.ellipse(x, LIN + 9, r, r * .5, 0, 0, 7); g.fill(); g.fillStyle = c(FARBE[b], licht[b] * .5); g.beginPath(); g.ellipse(x, LIN + licht[b] * 5, r, r * .5, 0, 0, 7); g.fill(); g.fillStyle = c(FARBE[b], -.6); g.beginPath(); g.ellipse(x, LIN + licht[b] * 5, r * .76, r * .36, 0, 0, 7); g.fill(); if (!N.isTouch()) { g.fillStyle = c('--c1'); V.rund(x - 15, LIN + 34, 30, 30, 8); g.fill(); V.text(TASTE[b], x, LIN + 50, 17, c('--c1i')); } }
        for (let i = noten.length - 1; i >= 0; i--) { const n = noten[i]; if (n.ok || n.z > jetzt + K.flug) continue; const q = (n.z - jetzt) / K.flug, y = YO + (LIN - YO) * (1 - q); if (y > YU + 30) continue; const x = (X(n.b, y) + X(n.b + 1, y)) / 2, gr = .55 + .45 * klemm(1 - q, 0, 1.1), r = Math.min(34, sw * .34) * gr; if (n.weg) g.globalAlpha = .3; g.fillStyle = c('--rock', -.5); g.beginPath(); g.ellipse(x, y + 5 * gr, r + 2, r * .6, 0, 0, 7); g.fill(); g.fillStyle = c(FARBE[n.b]); g.beginPath(); g.ellipse(x, y, r, r * .56, 0, 0, 7); g.fill(); g.fillStyle = c(FARBE[n.b], .65); g.beginPath(); g.ellipse(x, y - 2 * gr, r * .5, r * .24, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
        F.draw(V); if (urteil && urteil.l > 0) { g.globalAlpha = Math.min(1, urteil.l * 3); V.text(urteil.t, LW / 2, LIN - 90 - (1 - urteil.l) * 10, 27, c(urteil.f), { rand: c('--rock', -.4), display: true, w: 400 }); g.globalAlpha = 1; } if (folge >= 10) V.text('×' + folge, LW / 2, LIN - 130, 20, c('--sun'), { rand: c('--rock', -.4) });
        if (jetzt < 0 && z === 'spiel') { const q = Math.ceil(-jetzt / SCHLAG); if (q <= 3) V.text(q, LW / 2, LH * .36, 74, c('--sun'), { display: true, w: 400, rand: c('--rock', -.4) }); }
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { LH = klemm(LW * V.ph / V.pw, 400, 620); V.fest(LW, LH); LIN = LH - (N.isTouch() ? 62 : 86); }; mass(V);
      const melde = () => { const n = noten.filter(n => !n.ok && !n.weg).slice(0, 2); N.daten(feld, { zustand: z, zeit: jetzt.toFixed(3), naechste: n[0] ? n[0].z.toFixed(3) : '', bahn: n[0] ? n[0].b : '', punkte: stand() }); };
      const sag = (t, f) => { urteil = { t, f, l: 1 }; };
      const zeig = () => { set('p', num(stand())); set('k', num(folge)); set('g', erl ? num(w / erl * 100) + ' %' : '–'); };
      const schlag = b => {
        if (z !== 'spiel' || b < 0 || b >= S) return; licht[b] = 1; const t = (performance.now() - t0) / 1000; let n = null; for (const q of noten) { if (q.ok || q.weg || q.b !== b) continue; if (q.z > t + .17) break; if (Math.abs(q.z - t) <= .17) { n = q; break; } }
        if (!n) { N.ton(130, .06, 'triangle', .2, 90); return; }
        const d = t - n.z, a = Math.abs(d); n.ok = true; erl++; versatz.push(d); const x = LW / S * (b + .5); folge++; maxF = Math.max(maxF, folge); CK.hitze?.gut(a <= .05 ? 1.2 : .8); N.ton(HZ(n.h) * 2, .3, 'triangle', .3); N.ton(HZ(n.h) * 4, .12, 'sine', .1); N.ton(150, .07, 'sine', .25, 70);
        if (a <= .05) { w += 1; zahl[0]++; sag(T('Perfekt', 'Perfect'), '--sun'); F.add(x, LIN, 14, [V.c(FARBE[b], .3), V.c('--sun')], { v: 280, a0: -2.6, a1: -.5 }); } else if (a <= .1) { w += .7; zahl[1]++; sag(T('Gut', 'Good'), '--c1'); F.add(x, LIN, 6, V.c(FARBE[b]), { v: 190, a0: -2.6, a1: -.5 }); } else { w += .35; zahl[2]++; sag(d < 0 ? T('Etwas früh', 'A bit early') : T('Etwas spät', 'A bit late'), '--sky2'); }
        zeig(); melde();
      };
      // Begleitung wird in Sechzehnteln kurz im Voraus an die Audio-Uhr gegeben, damit sie nicht wackelt.
      const klang = (s, wann) => {
        const q = ((s % 16) + 16) % 16, takt = Math.floor(s / 16), f = takt / TAKTE; wann = Math.max(0, wann);
        if (s < 0) { if (q % 4 === 0) N.ton(q ? 660 : 880, .06, 'triangle', .22, 0, wann); return; } if (takt >= TAKTE) return; const ak = AK[takt % 4];
        if (q % 8 === 0 || (f > .5 && q === 10)) N.ton(120, .2, 'sine', .55, 42, wann); if (q % 8 === 4) N.puff(.12, .16, 3800, wann); if (f > .2 && q % 4 === 2) N.puff(.035, .07, 9000, wann); if (f > .6 && q % 2 === 1) N.puff(.02, .035, 9000, wann);
        if (q === 0 || q === 6 || q === 8 || (f > .4 && q === 14)) N.ton(HZ(ak) / 2, .22, 'triangle', .3, 0, wann); if (f > .25 && q % 8 === 0) for (const h of [ak, ak + (ak === 3 ? 4 : 3), ak + 7]) N.ton(HZ(h), .55, 'sine', .055, 0, wann);
      };
      const fertig = () => {
        z = 'ende'; melde(); const m = versatz.length ? versatz.reduce((a, b) => a + b, 0) / versatz.length * 1000 : 0, voll = zahl[3] === 0;
        if (voll) { CK.fx?.confetti?.(); CK.fx?.erupt?.(.8); } ctx.finish({ score: stand(), note: voll ? T('Kein einziger Stein verpasst.', 'You did not miss a single stone.') : '', facts: [[T('Perfekt', 'Perfect'), `${num(zahl[0])}/${num(A)}`], [T('Längste Folge', 'Longest streak'), num(maxF)], [T('Verpasst', 'Missed'), num(zahl[3])], [m < 0 ? T('Im Schnitt zu früh', 'Early on average') : T('Im Schnitt zu spät', 'Late on average'), num(Math.abs(m)) + ' ms']] });
      };
      const schritt = (dt, uhr) => {
        const n = performance.now(), t = dt / 1000; if (n - letzt > 400) t0 += n - letzt; letzt = n; jetzt = (n - t0) / 1000; for (let b = 0; b < S; b++) licht[b] = Math.max(0, licht[b] - t * 6); if (urteil) urteil.l -= t * 2;
        const ph = jetzt / SCHLAG; puls = 1 - (ph - Math.floor(ph)); F.step(t); let lat = 0; try { const a = N.audio(); lat = a ? Math.min(.15, a.outputLatency || a.baseLatency || 0) : 0; } catch { }
        while (naechst * SCHLAG / 4 < jetzt + .14 + lat) { klang(naechst, naechst * SCHLAG / 4 - jetzt - lat); naechst++; }
        for (const q of noten) { if (q.z > jetzt - .17) break; if (!q.ok && !q.weg) { q.weg = true; erl++; zahl[3]++; folge = 0; sag(T('Verpasst', 'Missed'), '--click'); zeig(); } }
        melde(); zeichne(V); if (jetzt > LEN + .4) { fertig(); return false; }
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_TAKT, text: N.isTouch() ? T('Tippe auf die Trommel, wenn der Stein sie erreicht. Mit Ton macht es mehr Spaß.', 'Tap the drum when the stone reaches it. More fun with sound on.') : T(`Tasten ${TASTE.join(' ')} oder klicken, wenn der Stein die Linie erreicht. Mit Ton macht es mehr Spaß.`, `Press ${TASTE.join(' ')} or click when the stone reaches the line. More fun with sound on.`), fn() {
        z = 'spiel'; letzt = performance.now(); t0 = letzt + VOR * 1000; ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (e.button) return; const r = feld.getBoundingClientRect(); schlag(klemm(Math.floor(((e.clientX - r.left - V.ox) / V.s) / (LW / S)), 0, S - 1)); });
        const PF = S === 2 ? { ArrowLeft: 0, ArrowRight: 1 } : { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
        ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; const b = PF[e.key] ?? TASTE.indexOf(e.key.toUpperCase()); if (b >= 0) { e.preventDefault(); if (!e.repeat) schlag(b); } else if (e.key === ' ') e.preventDefault(); });
      } });
    }
  });

  /* ================= Ascheregen ================= */
  const I_ASCHE = '<circle cx="24" cy="36" r="5"/><path d="M8 6l5 9M40 6l-5 9M24 4v11"/><circle cx="14" cy="19" r="3.5"/><circle cx="34" cy="19" r="3.5"/><circle cx="24" cy="20" r="3.5"/><path d="M8 36h7M33 36h7M11 33l-3 3 3 3M37 33l3 3-3 3"/>';
  CK.game({
    id: 'asche', key: '', name: T('Ascheregen', 'Ashfall'), group: 'reflex', desc: T('Ausweichen, was das Zeug hält', 'Dodge for dear life'), scoreLabel: T('Punkte', 'Points'),
    how: T('Weich den Glutbrocken aus und sammle Wassertropfen. Knapp vorbei gibt Extrapunkte. Der Vulkan wirft immer schneller.', 'Dodge the embers and collect water drops. Near misses give extra points. The volcano keeps throwing faster.'),
    icon: I_ASCHE, isNew: true, quick: true, tags: ['action', 'ausweichen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(700, 550, 420), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 105, p: 1.75, h: 3, s: 45 }, mittel: { v: 135, p: 1.4, h: 3, s: 36 }, schwer: { v: 170, p: 1.15, h: 2, s: 30 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['s', num(0, 1) + ' s', T('überlebt', 'survived')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Figur mit Maus, Finger oder Pfeiltasten bewegen', 'Move with mouse, finger or arrow keys')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx); let z = 'start', zeit = 0, x, y, zx, zy, leben = K.h, schutz = 0, kugeln = [], warn = [], tropfen = null, naechst = .9, letzt = -1, extra = 0, knapp = 0, tr = 0, ruck = 0, LW, LH, tasten = new Set(), folge = 0, tropfZeit = 1.5, tonZ = 0;
      const R = 11, HIT = 7, f = () => 1 + zeit / K.s, tempo = () => K.v * Math.min(2.1, .9 + .35 * f());
      const kugel = (kx, ky, w, v, r = 8) => { if (kugeln.length < 160) kugeln.push({ x: kx, y: ky, vx: Math.cos(w) * v, vy: Math.sin(w) * v, r, a: Math.random() * 6 }); };
      // Angriffe: jeder kündigt sich an, jeder lässt eine Lücke.
      const MUSTER = [
        () => { const n = Math.round(4 + f() * 2.5), v = tempo(); for (let i = 0; i < n; i++) warn.push({ t: .5 + i * .09, art: 'o', x: zw(14, LW - 14), fn(w) { kugel(w.x, -10, Math.PI / 2, v * 1.25, 8); } }); },
        () => { let sx, sy; do { sx = zw(50, LW - 50); sy = zw(50, LH * .6); } while (Math.hypot(sx - x, sy - y) < 130); const n = Math.min(20, Math.round(9 + f() * 2)), o = zw(0, 6), v = tempo(); warn.push({ t: .85, art: 'k', x: sx, y: sy, fn() { for (let i = 0; i < n; i++) kugel(sx, sy, o + i / n * Math.PI * 2, v, 8); } }); },
        () => { const li = CK.rand() < .5, v = tempo() * 1.1, sx = li ? -10 : LW + 10, sy = zw(40, LH * .7); for (let k = 0; k < 3; k++) warn.push({ t: .7 + k * .28, art: k ? '' : 's', x: li ? 12 : LW - 12, y: sy, fn() { const w = Math.atan2(y - sy, x - sx); for (const d of f() > 1.7 ? [-.22, 0, .22] : [0]) kugel(sx, sy, w + d, v * 1.15, 9); } }); },
        () => { const lu = zw(LW * .15, LW * .85), br = Math.max(68, 100 - f() * 8), v = tempo() * .85; for (let kx = 9; kx < LW; kx += 21) if (Math.abs(kx - lu) > br / 2) warn.push({ t: .75, art: 'o', x: kx, fn(w) { kugel(w.x, -10, Math.PI / 2, v, 9); } }); },
        () => { const sx = zw(LW * .3, LW * .7), n = Math.round(12 + f() * 5), v = tempo() * .95, r = CK.pick([-1, 1]), o = zw(0, 3); warn.push({ t: .8, art: 'k', x: sx, y: 26, fn() { } }); for (let i = 0; i < n; i++) warn.push({ t: .8 + i * .075, art: '', fn() { const w = Math.PI / 2 + Math.sin(o + i * .38 * r) * 1.15; kugel(sx, 26, w, v, 7); } }); }
      ];
      // Dunkler, kühler Grund, damit Glut und Tropfen sofort auffallen; das Schauspiel steht am Rand.
      const hang = g => {
        const c = V.c, { l, r, o, u } = N.sicht(V), st = N.streu, h = u - o, m = LW / 2; g.fillStyle = N.verlauf(g, 0, o, 0, u, c('--rock', -.45), c('--rock', -.1), c('--rock2', -.12)); g.fillRect(l, o, r - l, h);
        N.schein(g, m, o + h * .42, h * .75, c('--click', -.1, .34), c('--click', 0, 0));
        for (const [n, y, f, w] of [[9, .1, .05, 60], [8, .02, -.12, 70]]) for (let i = 0; i <= n; i++) N.oval(g, l + (r - l) * (i + st(i + n) * .5) / n, o + h * (y + .05 * st(i + 30)), w * (.9 + st(i + 5)), 20 + 16 * st(i + 11), 0, c('--rock', f));
        N.kamm(g, l, r, o + h * .8, h * .3, u, c('--rock2', -.28), 3, 110); N.vulkan(g, c, m, o + h * .42, u, h * .12, h * .92, { dunkel: .36 }); N.kamm(g, l, r, o + h * .97, h * .12, u, c('--rock', -.42), 19, 62);
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s < 0 ? l + st(i) * Math.max(0, -l) : LW + st(i + 9) * Math.max(0, r - LW), y = o + h * (.2 + .7 * st(i + 17)); N.kreis(g, x, y, 1.5 + 2 * st(i + 3), c('--lava', 0, .5)); }
      };
      const zeichne = V => {
        const g = V.g, c = V.c; V.welt(); (V.schicht = V.schicht || N.schicht(V))('hang', 1, hang);
        if (ruck > 0) g.translate(Math.sin(zeit * 90) * ruck * 6, Math.cos(zeit * 75) * ruck * 4);
        g.strokeStyle = c('--c1', 0, .3); g.lineWidth = 3; g.setLineDash([3, 9]); g.lineCap = 'round'; V.rund(1.5, 1.5, LW - 3, LH - 3, 14); g.stroke(); g.setLineDash([]);
        for (const w of warn) { if (!w.art) continue; const a = klemm(1 - w.t / .85, .15, 1); g.globalAlpha = a; g.fillStyle = c('--lava'); if (w.art === 'o') { g.beginPath(); g.moveTo(w.x - 7, 4); g.lineTo(w.x + 7, 4); g.lineTo(w.x, 15); g.fill(); } else { g.strokeStyle = c('--lava'); g.lineWidth = 4; g.beginPath(); g.arc(w.x, w.y, 9 + w.t * 34, 0, 7); g.stroke(); g.beginPath(); g.arc(w.x, w.y, 6, 0, 7); g.fill(); } g.globalAlpha = 1; }
        if (tropfen) { const q = tropfen, r = 10 + Math.sin(zeit * 6) * 1.5; if (q.l > 1.2 || Math.sin(zeit * 24) > 0) { g.fillStyle = c('--type', .1); g.beginPath(); g.moveTo(q.x, q.y - r * 1.7); g.quadraticCurveTo(q.x + r * 1.3, q.y - 1, q.x + r * .85, q.y + r * .55); g.arc(q.x, q.y + r * .3, r * .9, .3, Math.PI - .3); g.quadraticCurveTo(q.x - r * 1.3, q.y - 1, q.x, q.y - r * 1.7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x - 3, q.y + 1, 2.6, 0, 7); g.fill(); } }
        for (const k of kugeln) { const w = Math.atan2(k.vy, k.vx); g.fillStyle = c('--click'); g.beginPath(); g.arc(k.x, k.y, k.r, w - 1.5, w + 1.5); g.lineTo(k.x - Math.cos(w) * k.r * 2.3, k.y - Math.sin(w) * k.r * 2.3); g.fill(); g.fillStyle = c('--lava'); g.beginPath(); g.arc(k.x, k.y, k.r * .72, 0, 7); g.fill(); g.fillStyle = c('--sun', .5); g.beginPath(); g.arc(k.x + k.r * .15, k.y - k.r * .15, k.r * .34, 0, 7); g.fill(); }
        if (z !== 'ende' && (schutz <= 0 || Math.sin(zeit * 40) > -.3)) { // Frosch
          const lx = klemm((zx - x) / 30, -1, 1); g.fillStyle = c('--rock', -.5, .5); g.beginPath(); g.ellipse(x, y + 13, 13, 4, 0, 0, 7); g.fill(); g.fillStyle = c('--reflex', -.3); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 11, y + 8, 6, 4.5, s * .5, 0, 7); g.fill(); } g.fillStyle = c('--reflex', .08); g.beginPath(); g.ellipse(x, y + 1, 13.5, 11, 0, 0, 7); g.fill(); g.fillStyle = c('--c1'); g.beginPath(); g.ellipse(x, y + 5, 8.5, 5.5, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.fillStyle = c('--reflex', .08); g.beginPath(); g.arc(x + s * 6.5, y - 9, 5.8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 6.5, y - 9.5, 4, 0, 7); g.fill(); g.fillStyle = '#1b0b18'; g.beginPath(); g.arc(x + s * 6.5 + lx * 1.8, y - 9.5, 2.1, 0, 7); g.fill(); }
        }
        F.draw(V);
      };
      const mass = V => { const a = LW, b = LH; V.flaeche(150000, .78, 1.6); LW = V.lw; LH = V.lh; if (a) { x *= LW / a; y *= LH / b; zx = x; zy = y; } else { x = zx = LW / 2; y = zy = LH * .75; } };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const punkte = () => Math.floor(zeit * 10) + extra, melde = () => N.daten(feld, { zustand: z, x: (x / LW).toFixed(3), y: (y / LH).toFixed(3), leben, kugeln: kugeln.length, tropfen: tropfen ? `${(tropfen.x / LW).toFixed(3)},${(tropfen.y / LH).toFixed(3)}` : '', punkte: punkte() });
      const schritt = dt => {
        const t = dt / 1000; ruck = Math.max(0, ruck - t * 3); F.step(t);
        if (z === 'spiel') {
          zeit += t; schutz -= t; tonZ -= t; naechst -= t; const an = (...k) => k.some(q => tasten.has(q)), dx = (an('ArrowRight', 'd') ? 1 : 0) - (an('ArrowLeft', 'a') ? 1 : 0), dy = (an('ArrowDown', 's') ? 1 : 0) - (an('ArrowUp', 'w') ? 1 : 0);
          if (dx || dy) { const l = Math.hypot(dx, dy); zx = klemm(x + dx / l * 270 * t, R, LW - R); zy = klemm(y + dy / l * 270 * t, R + 4, LH - R); x = zx; y = zy; } else { const ex = zx - x, ey = zy - y, d = Math.hypot(ex, ey), s = Math.min(d, 720 * t); if (d > .1) { x += ex / d * s; y += ey / d * s; } }
          if (naechst <= 0) { const frei = zeit < 6 ? 2 : zeit < 14 ? 4 : 5; let i; do i = CK.rnd(0, frei - 1); while (i === letzt); letzt = i; MUSTER[i](); naechst = K.p * Math.max(.5, 1.12 - .16 * f()); }
          for (const w of warn) { w.t -= t; if (w.t <= 0) { w.fn(w); w.weg = true; if (w.art && tonZ <= 0) { tonZ = .12; N.ton(170, .12, 'square', .07, 80); } } } warn = warn.filter(w => !w.weg);
          for (const k of kugeln) {
            k.x += k.vx * t; k.y += k.vy * t; const d = Math.hypot(k.x - x, k.y - y) - k.r * .8 - HIT;
            if (d < 0 && schutz <= 0) { k.weg = true; leben--; schutz = 1.6; folge = 0; ruck = 1; set('h', leben); CK.sound('error'); N.puff(.4, .45, 900); F.add(x, y, 26, [V.c('--lava'), V.c('--click'), V.c('--reflex')], { v: 300 }); for (const q of kugeln) if (Math.hypot(q.x - x, q.y - y) < 90) q.weg = true; if (!leben) { ende(); break; } }
            else if (d < 11 && !k.nah && schutz <= 0) { k.nah = true; knapp++; CK.hitze?.gut(.5); extra += 3; F.text(k.x, k.y - 14, '+3', V.c('--c1'), 13); N.ton(1200, .04, 'sine', .1); }
          }
          kugeln = kugeln.filter(k => !k.weg && k.x > -40 && k.x < LW + 40 && k.y > -40 && k.y < LH + 40);
          if (tropfen) { tropfen.l -= t; if (Math.hypot(tropfen.x - x, tropfen.y - y) < 27) { folge++; tr++; const p = Math.min(50, 10 + folge * 5); extra += p; N.gut(folge + 2); F.text(tropfen.x, tropfen.y - 18, '+' + p, V.c('--type', .4), 19); F.add(tropfen.x, tropfen.y, 12, [V.c('--type'), '#ffffff'], { v: 180 }); tropfen = null; tropfZeit = 1.1; } else if (tropfen.l <= 0) { tropfen = null; folge = 0; tropfZeit = .8; } }
          else if ((tropfZeit -= t) <= 0) { let q; do q = { x: zw(26, LW - 26), y: zw(LH * .22, LH - 26), l: 5 }; while (Math.hypot(q.x - x, q.y - y) < 110); tropfen = q; }
          set('p', num(punkte())); set('s', num(zeit, 1) + ' s');
        }
        melde(); zeichne(V);
      };
      const ende = () => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte(), facts: [[T('Überlebt', 'Survived'), num(zeit, 1) + ' s'], [T('Tropfen', 'Drops'), num(tr)], [T('Knapp vorbei', 'Near misses'), num(knapp)], [T('Treffer kassiert', 'Hits taken'), num(K.h)]] }), 850); };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_ASCHE, text: T('Maus, Finger irgendwo auf dem Feld ziehen oder Pfeiltasten.', 'Move the mouse, drag a finger anywhere on the field, or use the arrow keys.'), fn() {
        z = 'spiel'; ctx.frame(schritt); let fi = null; const grenz = () => { zx = klemm(zx, R, LW - R); zy = klemm(zy, R + 4, LH - R); };
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') { zx = (e.clientX - r.left - V.ox) / V.s; zy = (e.clientY - r.top - V.oy) / V.s; } else if (fi) { zx += (e.clientX - fi.x) / V.s * 1.35; zy += (e.clientY - fi.y) / V.s * 1.35; fi = { x: e.clientX, y: e.clientY }; } grenz(); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) fi = { x: e.clientX, y: e.clientY }; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) fi = null; });
        const k = e => e.key.length === 1 ? e.key.toLowerCase() : e.key; ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; if (/^(Arrow|[wasdWASD]$| $)/.test(e.key)) { e.preventDefault(); tasten.add(k(e)); } }); ctx.on(document, 'keyup', e => tasten.delete(k(e))); ctx.on(window, 'blur', () => tasten.clear());
      } });
    }
  });

  /* ================= Torwache ================= */
  const I_TOR = '<path d="M6 42V16l6-8h24l6 8v26"/><path d="M14 42V24a10 10 0 0 1 20 0v18"/><path d="M19 33l4 4 7-9"/><path d="M4 42h40"/>';
  const TIERE = {
    krabbe: [T('Krabben', 'crabs'), f => `<path d="M34 92l-16 14M42 100l-10 16M106 92l16 14M98 100l10 16" stroke="${f[1]}" stroke-width="8" stroke-linecap="round"/><path d="M34 66C18 62 12 46 20 34l10 12 8-14c10 12 6 26-4 34zM106 66c16-4 22-20 14-32l-10 12-8-14c-10 12-6 26 4 34z" fill="${f[0]}"/><ellipse cx="70" cy="84" rx="42" ry="28" fill="${f[0]}"/><path d="M28 86a42 26 0 0 0 84 0 44 34 0 0 1-84 0z" fill="${f[1]}"/><path d="M58 58V46M82 58V46" stroke="${f[1]}" stroke-width="6"/><circle cx="58" cy="42" r="9" fill="#fff"/><circle cx="82" cy="42" r="9" fill="#fff"/><circle cx="59" cy="43" r="4.5" fill="#1b0b18"/><circle cx="81" cy="43" r="4.5" fill="#1b0b18"/><path d="M60 84q10 8 20 0" stroke="#1b0b18" stroke-width="4" fill="none" stroke-linecap="round"/>`, 24],
    frosch: [T('Frösche', 'frogs'), f => `<ellipse cx="36" cy="108" rx="20" ry="11" fill="${f[1]}"/><ellipse cx="104" cy="108" rx="20" ry="11" fill="${f[1]}"/><ellipse cx="70" cy="84" rx="42" ry="34" fill="${f[0]}"/><ellipse cx="70" cy="96" rx="28" ry="19" fill="#fff3dc"/><circle cx="46" cy="48" r="16" fill="${f[0]}"/><circle cx="94" cy="48" r="16" fill="${f[0]}"/><circle cx="46" cy="46" r="10" fill="#fff"/><circle cx="94" cy="46" r="10" fill="#fff"/><circle cx="48" cy="47" r="5" fill="#1b0b18"/><circle cx="92" cy="47" r="5" fill="#1b0b18"/><path d="M48 76q22 16 44 0" stroke="#1b0b18" stroke-width="4" fill="none" stroke-linecap="round"/>`, 30],
    vogel: [T('Vögel', 'birds'), f => `<path d="M58 112v10M82 112v10" stroke="#f7a21b" stroke-width="7" stroke-linecap="round"/><ellipse cx="70" cy="84" rx="35" ry="33" fill="${f[0]}"/><path d="M36 74c-18 6-20 26-10 38 12-4 18-16 16-28zM104 74c18 6 20 26 10 38-12-4-18-16-16-28z" fill="${f[1]}"/><circle cx="70" cy="52" r="26" fill="${f[0]}"/><path d="M58 58h24L70 78z" fill="#f7a21b"/><circle cx="58" cy="48" r="8.5" fill="#fff"/><circle cx="82" cy="48" r="8.5" fill="#fff"/><circle cx="60" cy="49" r="4.5" fill="#1b0b18"/><circle cx="80" cy="49" r="4.5" fill="#1b0b18"/>`, 26]
  };
  const FELL = { rot: [T('roten', 'red'), 'click'], gruen: [T('grünen', 'green'), 'reflex'], gelb: [T('gelben', 'yellow'), 'mind'] };
  const HUT = y => `<g transform="translate(70 ${y})"><ellipse rx="33" ry="7" fill="var(--c1)"/><path d="M-19-2c0-26 38-26 38 0z" fill="var(--c1)"/><path d="M-19-4h38v-6h-37z" fill="var(--nx-sky1)"/></g>`;
  CK.css(`
  .g-torwache .nx-feld{display:flex;flex-direction:column;background:linear-gradient(var(--nx-sky2),var(--nx-sun));min-height:400px;touch-action:manipulation;cursor:pointer}
  .g-torwache .regel{position:relative;z-index:3;margin:12px 12px 0;padding:11px 16px;border-radius:16px;background:var(--case);color:var(--ink);font-size:18px;line-height:1.3;font-weight:600;text-align:center;min-height:50px;display:grid;place-items:center}
  .g-torwache .tor{position:relative;flex:1;min-height:250px;overflow:hidden}
  .g-torwache .tor>svg{position:absolute;left:50%;bottom:0;height:100%;width:auto;transform:translateX(-50%);overflow:visible}
  .g-torwache .gast{position:absolute;left:50%;bottom:9%;height:54%;aspect-ratio:1.1;margin-left:0;transform:translateX(-50%)}
  .g-torwache .gast svg{width:100%;height:100%;overflow:visible;display:block}
  .g-torwache .urteil{position:absolute;left:0;right:0;top:6%;text-align:center;font:400 28px/1 var(--display,var(--ui));color:var(--c1);-webkit-text-stroke:7px var(--nx-rock);paint-order:stroke fill;pointer-events:none}
  .g-torwache .rest{height:9px;margin:0 12px 12px;border-radius:9px;background:color-mix(in srgb,var(--nx-rock),transparent 40%);overflow:hidden;position:relative;z-index:3}.g-torwache .rest i{display:block;height:100%;background:var(--nx-click);transform-origin:left}`);
  CK.game({
    id: 'torwache', key: '', name: T('Torwache', 'Gatekeeper'), group: 'reflex', desc: T('Wer darf rein?', 'Who may come in?'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tippe schnell, wenn der Gast nach der Regel rein darf. Sonst Finger weg. Die Regel wechselt zweimal.', 'Tap fast if the guest may enter under the rule. Otherwise keep still. The rule changes twice.'),
    icon: I_TOR, isNew: true, quick: true, tags: ['reaktion', 'konzentration'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(500, 480, 450), unit: T('Punkte', 'points'), limit: [0, 720],
    mount(ctx) {
      const K = { leicht: { a: 1150, b: 850 }, mittel: { a: 950, b: 640 }, schwer: { a: 780, b: 520 } }[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', PRO = 12, JA = 8, RUNDEN = 3, arten = Object.keys(TIERE), felle = Object.keys(FELL);
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('richtig in Folge', 'correct in a row')], ['n', `1/${PRO * RUNDEN}`, T('Gast', 'Guest')]]) + `<div class="nx-feld"><div class="regel" aria-live="polite"></div><div class="tor"><svg viewBox="0 0 400 300" aria-hidden="true"><path d="M-900 262h2200v60H-900z" fill="var(--nx-reflex)"/><path d="M-900 262h2200v9H-900z" fill="#fff" opacity=".25"/><path d="M74 270V74l34-40h184l34 40v196z" fill="var(--nx-rock2)"/><path d="M74 270V74l34-40h30v236z" fill="var(--nx-rock)" opacity=".5"/><path d="M116 270V138c0-112 168-112 168 0v132z" fill="var(--nx-rock)"/><path d="M96 34h208l12-20H84z" fill="var(--nx-click)"/><path d="M190 4l10-18 10 18z" fill="var(--nx-lava)"/><circle cx="96" cy="104" r="9" fill="var(--nx-lava)"/><circle cx="304" cy="104" r="9" fill="var(--nx-lava)"/><path d="M96 113v26M304 113v26" stroke="var(--nx-sun)" stroke-width="7" stroke-linecap="round"/></svg><div class="gast"></div><div class="urteil"></div></div><div class="rest"><i></i></div></div>`;
      const feld = $('.nx-feld', ctx.el), regel = $('.regel', feld), gast = $('.gast', feld), urt = $('.urteil', feld), rest = $('.rest i', feld), tor = $('.tor', feld), set = N.setzer(ctx);
      const FARB = Object.fromEntries(felle.map(k => [k, [`var(--nx-${FELL[k][1]})`, `color-mix(in srgb,var(--nx-${FELL[k][1]}),#000 32%)`]]));
      const bild = g => `<svg viewBox="0 0 140 126" aria-hidden="true">${TIERE[g.art][1](FARB[g.fell])}${g.hut ? HUT(TIERE[g.art][2] - (g.art === 'vogel' ? 0 : 2)) : ''}</svg>`;
      // Regeln: erst eine Art, dann eine Farbe, am Ende Farbe oder Hut in Kombination
      const a1 = CK.pick(arten), f1 = CK.pick(felle), a2 = CK.pick(arten), f2 = CK.pick(felle.filter(x => x !== f1));
      const REGELN = [
        { t: T(`Alle rein, nur keine ${TIERE[a1][0]}`, `Let everyone in except ${TIERE[a1][0]}`), ok: g => g.art !== a1 },
        { t: T(`Alle rein, nur keine ${FELL[f1][0]} Tiere`, `Let everyone in except ${FELL[f1][0]} animals`), ok: g => g.fell !== f1 },
        schwer ? { t: T(`Mit Hut immer rein. Ohne Hut nur, wer kein Tier aus der Gruppe ${TIERE[a2][0]} ist`, `Hats always get in. Without a hat, no ${TIERE[a2][0]}`), ok: g => g.hut || g.art !== a2 } : { t: T('Alle rein, nur keine Tiere mit Hut', 'Let everyone in except animals with a hat'), ok: g => !g.hut }
      ];
      if (schwer) REGELN[2].t = T(`Keine ${TIERE[a2][0]} rein. Außer mit Hut!`, `No ${TIERE[a2][0]} allowed. Unless they wear a hat!`);
      const alle = arten.flatMap(art => felle.flatMap(fell => [false, true].map(hut => ({ art, fell, hut }))));
      const plan = REGELN.map((r, i) => { const ja = alle.filter(r.ok), nein = alle.filter(g => !r.ok(g)), l = [...CK.shuffle(ja).slice(0, JA)]; while (l.length < JA) l.push(CK.pick(ja)); if (i === 2 && schwer) { l.splice(0, 3, ...CK.shuffle(ja.filter(g => g.art === a2))); } const n = CK.shuffle(nein).slice(0, PRO - JA); while (n.length < PRO - JA) n.push(CK.pick(nein)); return CK.shuffle([...l, ...n]); });
      let runde = 0, nr = 0, z = 'start', da = null, t0 = 0, punkte = 0, folge = 0, maxF = 0, zeiten = [], falsch = 0, verpasst = 0, stop = 0, ab = null;
      const melde = () => N.daten(feld, { zustand: z, darf: da ? (REGELN[runde].ok(da) ? 1 : 0) : '', nr: runde * PRO + nr, punkte });
      const sag = (t, f) => { urt.textContent = t; urt.style.color = `var(${f})`; N.anim(ctx, urt, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 160); };
      const gut = p => { folge++; maxF = Math.max(maxF, folge); punkte += p; N.gut(folge); set('p', num(punkte)); set('k', num(folge)); };
      const schlecht = () => { folge = 0; set('k', 0); CK.sound('error'); N.ruettel(tor, .4); };
      const zeigeRegel = () => {
        z = 'regel'; da = null; nr = 0; gast.innerHTML = ''; urt.textContent = ''; rest.style.transform = 'scaleX(1)'; regel.textContent = REGELN[runde].t; N.anim(ctx, regel, [{ transform: 'translateY(70px) scale(1.15)', opacity: 0 }, { transform: 'translateY(70px) scale(1.15)', opacity: 1, offset: .2 }, { transform: 'translateY(70px) scale(1.15)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 1900); CK.sound('unlock'); melde(); ctx.after(naechster, 2100);
      };
      const naechster = () => {
        if (nr >= PRO) { runde++; if (runde >= RUNDEN) return ende(); return zeigeRegel(); }
        da = plan[runde][nr]; z = 'gast'; urt.textContent = ''; gast.innerHTML = bild(da); set('n', `${runde * PRO + nr + 1}/${PRO * RUNDEN}`); N.anim(ctx, gast, [{ transform: 'translateX(-50%) translateY(46%) scale(.7)', opacity: 0 }, { transform: 'translateX(-50%) translateY(-4%) scale(1.03)', opacity: 1, offset: .7 }, { transform: 'translateX(-50%)' }], 170); N.ton(240, .05, 'triangle', .15); t0 = performance.now(); melde();
        const f = (runde * PRO + nr) / (PRO * RUNDEN - 1), ms = K.a + (K.b - K.a) * f; ab = ctx.frame(() => { const r = 1 - (performance.now() - t0) / ms; rest.style.transform = `scaleX(${Math.max(0, r)})`; if (r <= 0) { zu(); return false; } });
      };
      const weiter = ms => { z = 'pause'; nr++; melde(); ctx.after(naechster, ms); };
      const zu = () => { if (z !== 'gast') return; if (REGELN[runde].ok(da)) { verpasst++; schlecht(); sag(T('Verschlafen', 'Too slow'), '--nx-sun'); weiter(420); } else { gut(15); stop++; sag(T('Bleibt draußen', 'Stays out'), '--c1'); N.anim(ctx, gast, [{ transform: 'translateX(-50%)', opacity: 1 }, { transform: 'translateX(60%) rotate(8deg)', opacity: 0 }], 260, { fill: 'forwards' }); weiter(300); } };
      const tippe = () => {
        if (z !== 'gast') return; ab && ab(); const ms = performance.now() - t0;
        if (REGELN[runde].ok(da)) { zeiten.push(ms); const p = 10 + Math.round(klemm((650 - ms) / 35, 0, 10)); gut(p); sag('+' + p, '--nx-sun'); N.burst(gast, 8 + Math.min(10, folge)); N.anim(ctx, gast, [{ transform: 'translateX(-50%)', opacity: 1 }, { transform: 'translateX(-50%) translateY(-22%) scale(.45)', opacity: 0 }], 240, { fill: 'forwards' }); weiter(270); }
        else { falsch++; punkte = Math.max(0, punkte - 10); set('p', num(punkte)); schlecht(); sag(T('Der durfte nicht!', 'Not that one!'), '--nx-sun'); weiter(620); }
      };
      const ende = () => { z = 'ende'; da = null; melde(); const m = zeiten.length ? zeiten.reduce((a, b) => a + b, 0) / zeiten.length : 0; if (!falsch && !verpasst) CK.fx?.erupt?.(.8); /* nie die Hand gerührt: Nichtstun gibt keine Punkte */ if (!zeiten.length) punkte = 0; ctx.finish({ score: punkte, note: !falsch && !verpasst ? T('Fehlerfrei. Am Tor kommt niemand an dir vorbei.', 'Flawless. Nobody sneaks past you.') : '', facts: [[T('Reaktion im Schnitt', 'Average reaction'), m ? num(m) + ' ms' : '–'], [T('Falsch reingelassen', 'Wrongly let in'), num(falsch)], [T('Verschlafen', 'Too slow'), num(verpasst)], [T('Beste Folge', 'Best streak'), num(maxF)]] }); };
      regel.textContent = T('Gleich kommt die erste Regel', 'The first rule is coming up'); gast.innerHTML = bild({ art: 'frosch', fell: 'gruen', hut: true }); melde();
      N.los(ctx, feld, { icon: I_TOR, text: T('Rein lassen: irgendwo tippen oder Leertaste. Draußen lassen: nichts tun.', 'Let in: tap anywhere or press space. Keep out: do nothing.'), fn() {
        zeigeRegel(); ctx.on(feld, 'pointerdown', e => { if (!e.button) tippe(); }); ctx.on(document, 'keydown', e => { if ((e.key !== ' ' && e.key !== 'Enter') || !tippTaste(e)) return; e.preventDefault(); if (!e.repeat) tippe(); });
      } });
    }
  });
}
