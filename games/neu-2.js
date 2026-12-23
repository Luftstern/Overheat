/* Neue Spiele 2: Absprung (lavasprung), Takt (takt), Ausweichen (asche), Schleuse (torwache). Braucht CK.neu aus neu-1.js.
   Eine Bildsprache für alle: heiß und rund = du oder etwas zum Sammeln, kantig in Schriftfarbe = Gefahr. */
{
  const { T, num, $ } = CK, N = CK.neu, { klemm, zw } = N;
  N.punkt = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tippTaste = e => !e.ctrlKey && !e.metaKey && !e.altKey;

  /* ================= Absprung ================= */
  const I_SPRUNG = '<path d="M4 38h12M32 38h12"/><path d="M8 26h12v12H8z"/><path d="M20 20C24 8 34 10 37 28" stroke-dasharray="3 4"/>';
  CK.game({
    id: 'lavasprung', key: '', name: T('Absprung', 'Leap'), group: 'reflex', desc: T('Über Lücken und Blöcke springen', 'Jump over gaps and blocks'), scoreLabel: T('Punkte', 'Points'),
    how: T('Dein Block läuft von allein. Tippe zum Springen, halte für höhere Sprünge, tippe in der Luft noch einmal. Kugeln in Folge zählen immer mehr, kantige Hindernisse kosten ein Leben.', 'Your block runs by itself. Tap to jump, hold to jump higher, tap again in mid-air. Orbs in a row count more and more, sharp-edged obstacles cost a life.'),
    icon: I_SPRUNG, isNew: true, tags: ['action', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 800), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v0: 200, v1: 390, d: 75, h: 3 }, mittel: { v0: 245, v1: 480, d: 60, h: 3 }, schwer: { v0: 300, v1: 560, d: 45, h: 2 } }[ctx.opts.stufe], G = 2300, VJ = 730, LUFT = 2 * VJ / G;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Strecke', 'Distance')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Lauf: Leertaste oder Tippen springt', 'Run: space or tap to jump')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx);
      const spur = [], warm = []; const boden = [{ x: -300, b: 1000, y: 0 }], hind = [], obst = []; let z = 'start', dist = 0, zeit = 0, y = 0, vy = 0, spruenge = 0, amBoden = true, halt = false, leben = K.h, schutz = 0, punkte = 0, kette = 0, maxK = 0, fr = 0, vorab = 0, ruck = 0, anzS = 0, streck = 0, LW, LH, PX;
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
        const g = V.g, c = V.c; V.leer(); V.welt(); const XL = -V.ox / V.s, XR = LW - XL, YU = LH + V.oy / V.s, B = LH - 74, ink = c('--ink'), sx = x => x - dist + PX;
        // Streckenmarken alle 20 m
        g.fillStyle = c('--line'); for (let m = Math.max(1, Math.ceil((dist - PX + XL) / 500)); sx(m * 500) < XR; m++) { g.fillStyle = c('--line'); g.fillRect(sx(m * 500), -V.oy / V.s, 1, YU + V.oy / V.s); V.text(num(m * 20) + ' m', sx(m * 500) + 7, 14 - V.oy / V.s, Math.max(12, 12 / V.s), c('--mute'), { al: 'left', mono: true, w: 400 }); }
        for (const b of boden) { const x = sx(b.x); if (x > XR || x + b.b < XL) continue; const o = B - b.y; g.fillStyle = c('--deep'); g.fillRect(x, o, b.b, YU - o + 9); g.fillStyle = c('--mute'); g.fillRect(x, o, b.b, 2); g.fillStyle = c('--line'); g.fillRect(x, o + 2, 1, YU); g.fillRect(x + b.b - 1, o + 2, 1, YU); }
        // Wo du aufkommst, bleibt die Kante eine Weile heiß.
        for (const w of warm) { const x = sx(w.x), q = 1 - (zeit - w.t) / 1.6; if (q <= 0 || x < XL - 80) continue; g.globalAlpha = Math.min(1, q * 2); g.fillStyle = CK.heat(q * w.k); const l = Math.max(w.a, w.x - 34 * q), r = Math.min(w.e, w.x + 34 * q); g.fillRect(sx(l), B - w.y, r - l, 4); g.globalAlpha = 1; }
        for (const h of hind) { const x = sx(h.x); if (x > XR + 40 || x < XL - 60) continue; const u = B - h.y; g.fillStyle = ink; if (h.vogel) { g.beginPath(); g.moveTo(x - 2, u - 12); g.lineTo(x + h.b, u - 24); g.lineTo(x + h.b, u); g.fill(); } else g.fillRect(x, u - h.h, h.b, h.h); }
        for (const o of obst) { if (o.weg) continue; const x = sx(o.x); if (x > XR + 9 || x < XL - 20) continue; N.punkt(g, x, B - o.y, 7, CK.heat(.86)); }
        // Spur: Temperatur nach Alter
        const heiss = .6 + .38 * klemm(kette / 12, 0, 1); g.lineWidth = 3; for (let i = 1; i < spur.length; i++) { const a = spur[i - 1], b = spur[i], q = i / spur.length; g.globalAlpha = q; g.strokeStyle = CK.heat(q * heiss); g.beginPath(); g.moveTo(sx(a.x), B - a.y - 13); g.lineTo(sx(b.x), B - b.y - 13); g.stroke(); } g.globalAlpha = 1;
        if (z !== 'ende') { const yy = B - y; if (schutz > 0) { g.strokeStyle = CK.heatText(.4); g.lineWidth = 2; g.strokeRect(PX - 12, yy - 25, 24, 24); } else { g.fillStyle = CK.heat(heiss); g.fillRect(PX - 13, yy - 26, 26, 26); } }
        F.draw(V);
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { V.flaeche(172000, 1.25, 2.1); LW = V.lw; LH = V.lh; PX = Math.min(120, LW * .2); }; mass(V); bau();
      const melde = () => {
        const v = tempo(), k = boden.find(b => dist < b.x + b.b), h = hind.find(q => !q.vogel && q.x + q.b > dist), a = k ? (k.x + k.b - dist) / v : 9, b = h ? (h.x - dist) / v : 9;
        N.daten(feld, { zustand: z, boden: amBoden ? 1 : 0, gefahr: Math.min(a, b).toFixed(2), art: b < a ? 'stein' : 'luecke', vy: Math.round(vy), leben, punkte });
      };
      const spring = () => {
        if (z !== 'spiel') return; if (!amBoden && spruenge > 1) { vorab = .12; return; }
        const zwei = !amBoden; vy = zwei ? VJ * .86 : VJ; spruenge = zwei ? 2 : 1; amBoden = false; halt = true; anzS++; streck = 1; N.ton(zwei ? 420 : 300, .1, 'triangle', .2, zwei ? 620 : 440); V.hitze(PX, LH - 74 - y, .3, 20);
      };
      const aua = lava => {
        if (z !== 'spiel') return; leben--; set('h', leben); kette = 0; ruck = 1; schutz = 1.7; CK.sound('error'); N.puff(.4, .4, lava ? 1600 : 700); spur.length = 0;
        if (leben <= 0) { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte, facts: [[T('Strecke', 'Distance'), num(dist / 25) + ' m'], [T('Kugeln', 'Orbs'), num(fr)], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Sprünge', 'Jumps'), num(anzS)], [T('Höchsttempo', 'Top speed'), num(tempo() / 25 * 3.6) + ' km/h']] }), 900); }
      };
      let extra = 0;
      const schritt = dt => {
        const t = dt / 1000; zeit += t; ruck = Math.max(0, ruck - t * 3); schutz -= t; vorab -= t; streck = Math.max(0, streck - t * 6); F.step(t);
        if (z === 'spiel') {
          dist += tempo() * t; bau(); if (!halt && vy > 260) vy = Math.max(260, vy - 5200 * t); const yAlt = y;
          if (!amBoden) { vy -= G * t; y += vy * t; }
          const b = unter(dist);
          if (amBoden && (!b || Math.abs(b.y - y) > 2)) { if (b && b.y > y && b.y - y < 14) y = b.y; else { amBoden = false; spruenge = 1; vy = 0; } }
          else if (!amBoden && b && vy <= 0 && yAlt >= b.y - 14 && y <= b.y) { y = b.y; vy = 0; amBoden = true; spruenge = 0; streck = -.8; warm.push({ x: dist, y, t: zeit, k: .6 + .4 * klemm(tempo() / K.v1, 0, 1), a: b.x, e: b.x + b.b }); if (warm.length > 8) warm.shift(); V.hitze(PX, LH - 74 - y, .35, 22); if (vorab > 0) spring(); }
          if (y < -46) { aua(true); if (z === 'spiel') { y = -40; vy = 980; spruenge = 1; amBoden = false; halt = true; } }
          if (schutz <= 0) for (const h of hind) if (h.x < dist + 20 && h.x + h.b > dist - 12 && y < h.y + h.h - 5 && y + 24 > h.y) { aua(false); break; }
          for (const o of obst) if (!o.weg && Math.abs(o.x - dist - 6) < 27 && Math.abs(o.y - y - 14) < 30) { o.weg = true; fr++; kette++; maxK = Math.max(maxK, kette); const p = Math.min(20, 2 + kette); extra += p; N.gut(kette % 15); F.text(o.x - dist + PX, LH - 90 - o.y, '+' + p, '', 15); V.hitze(o.x - dist + PX, LH - 74 - o.y, .35 + Math.min(.45, kette * .04), 24); } else if (!o.weg && !o.vorbei && o.x < dist - 40) { o.vorbei = true; if (o.y < y + 200) kette = 0; }
          spur.push({ x: dist, y }); if (spur.length > 34) spur.shift(); punkte = Math.floor(dist / 25) + extra; set('p', num(punkte)); set('m', num(dist / 25) + ' m');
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

  /* ================= Takt ================= */
  const I_TAKT = '<path d="M12 4v40M36 4v40M24 4v40M6 36h36"/><path d="M13 12h10v5H13zM25 24h10v5H25z"/>';
  CK.game({
    id: 'takt', key: '', name: T('Takt', 'Beat'), group: 'reflex', desc: T('Die Linie genau auf den Schlag treffen', 'Hit the line exactly on the beat'), scoreLabel: T('Punkte im Takt', 'Rhythm points'),
    how: T('Tippe auf die Bahn oder drück ihre Taste, wenn der Balken die Linie erreicht. Je genauer du triffst, desto mehr Punkte. Jeder Treffer spielt die Melodie weiter.', 'Tap the lane or press its key when the bar reaches the line. The more precise you are, the more points you get. Every hit plays the tune.'),
    icon: I_TAKT, isNew: true, tags: ['musik', 'timing', 'rhythmus'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(760, 730, 680), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { bpm: 96, sp: 2, flug: 1.9 }, mittel: { bpm: 112, sp: 4, flug: 1.55 }, schwer: { bpm: 132, sp: 4, flug: 1.2 } }[ctx.opts.stufe], stufe = ctx.opts.stufe, S = K.sp, SCHLAG = 60 / K.bpm, TAKTE = { leicht: 16, mittel: 20, schwer: 24 }[stufe], TASTE = S === 2 ? ['F', 'J'] : ['D', 'F', 'J', 'K'];
      // Stück würfeln: a-Moll-Pentatonik über vier Harmonien, jeder Abschnitt dichter als der davor.
      const AK = CK.pick([[0, 5, 3, 7], [0, 3, 5, 7], [0, 7, 5, 3]]), PEN = [0, 3, 5, 7, 10, 12, 15, 17], noten = [];
      const RASTER = { leicht: [[0, 4, 8, 12], [0, 4, 8, 12], [0, 4, 8, 10, 12], [0, 4, 6, 8, 12]], mittel: [[0, 4, 8, 12], [0, 4, 8, 10, 12], [0, 4, 6, 8, 12, 14], [0, 2, 4, 8, 10, 12], [0, 4, 6, 8, 10, 12, 14]], schwer: [[0, 4, 6, 8, 12], [0, 2, 4, 8, 10, 12, 14], [0, 3, 6, 8, 11, 14], [0, 2, 4, 6, 8, 10, 12, 14], [0, 3, 6, 8, 10, 12, 13, 14]] }[stufe];
      let mel = 3, vor = -1; const MOT = Array.from({ length: 2 }, () => Array.from({ length: 8 }, () => CK.pick([-1, 1, 1, -2, 2, 0])));
      for (let t = 0; t < TAKTE; t++) {
        const f = t / TAKTE, i = Math.min(RASTER.length - 1, Math.floor(f * RASTER.length + CK.rand() * .9)), r = t === TAKTE - 1 ? [0, 4, 8] : RASTER[i];
        r.forEach((s, k) => { mel = klemm(mel + MOT[t % 4 < 2 ? 0 : 1][k % 8], 0, 7); if (t === TAKTE - 1 && k === r.length - 1) mel = 5; let b = S === 2 ? (mel + k) % 2 : Math.floor(mel / 2); if (b === vor && CK.rand() < .55) b = (b + CK.pick([1, S - 1])) % S; vor = b; const z = (t * 4 + s / 4) * SCHLAG, h = PEN[mel]; noten.push({ z, b, h }); if (stufe === 'schwer' && f > .3 && s % 8 === 0 && CK.rand() < .4) noten.push({ z, b: (b + 2) % 4, h: h - 5 }); });
      }
      const A = noten.length, LEN = TAKTE * 4 * SCHLAG, HZ = h => 220 * Math.pow(2, h / 12), VOR = 4 * SCHLAG;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')], ['g', '–', T('genau', 'accuracy')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T(`Spielen mit den Tasten ${TASTE.join(', ')} oder durch Tippen`, `Play with the keys ${TASTE.join(', ')} or by tapping`)}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), licht = Array(S).fill(0), LW = S === 2 ? 340 : 400; let LH = 460, LIN = 370, z = 'start', t0 = 0, jetzt = -VOR, letzt = 0, naechst = -16, w = 0, erl = 0, folge = 0, maxF = 0, puls = 0, urteil = null, zahl = [0, 0, 0, 0], versatz = [], mess = [];
      const stand = () => Math.round((w / A) * 850 + maxF / A * 150);
      const zeichne = V => {
        const g = V.g, c = V.c; V.leer(); V.welt(); const sw = LW / S, YU = LH + V.oy / V.s, YO = -V.oy / V.s, XR = (V.pw - V.ox) / V.s, ink = c('--ink'), mute = c('--mute'), breit = XR > LW + 210, Y = q => YO + (LIN - YO) * (1 - q);
        for (let b = 0; b < S; b++) if (licht[b] > 0) { g.fillStyle = c('--ink', 0, Math.round(licht[b] * 10) / 100); g.fillRect(b * sw, YO, sw, LIN - YO); }
        g.fillStyle = c('--line'); for (let b = 0; b <= S; b++) g.fillRect(b * sw - .5, YO, 1, YU - YO);
        for (let s = Math.ceil(jetzt / SCHLAG); s * SCHLAG < jetzt + K.flug; s++) g.fillRect(0, Y((s * SCHLAG - jetzt) / K.flug), LW, s % 4 ? 1 : 2);
        // Balken: je näher an der Linie, desto heißer. Verpasste bleiben als leerer Umriss.
        for (let i = noten.length - 1; i >= 0; i--) { const n = noten[i]; if (n.ok || n.z > jetzt + K.flug) continue; const q = (n.z - jetzt) / K.flug, y = Y(q); if (y > YU + 30) continue; const x = n.b * sw + 7, w = sw - 14; if (n.weg) { g.strokeStyle = mute; g.lineWidth = 1; g.strokeRect(x + .5, y - 6.5, w - 1, 13); } else { g.fillStyle = CK.heatText(klemm(1 - q, 0, 1) ** 1.6 * .9); g.fillRect(x, y - 7, w, 14); } }
        g.fillStyle = ink; g.fillRect(-10, LIN - 1.5, LW + 20, 3);
        for (let b = 0; b < S; b++) { const x = (b + .5) * sw; if (N.isTouch()) { g.fillStyle = c('--line'); g.fillRect(b * sw + 7, LIN + 10, sw - 14, 40); } else V.text(TASTE[b], x, LIN + 34, 20, licht[b] > .2 ? ink : mute, { mono: true, w: 600 }); }
        // Abweichung der letzten Anschläge, Mitte = genau auf dem Schlag
        if (breit) { const m = LW + 125, y = LIN - 1.5, h = 46; g.fillStyle = c('--line'); g.fillRect(m - 85, y, 170, 1); g.fillStyle = mute; g.fillRect(m - .5, y - h, 1, h); V.text(T('früh', 'early'), m - 85, y + 15, 12, mute, { al: 'left', w: 400 }); V.text(T('spät', 'late'), m + 85, y + 15, 12, mute, { al: 'right', w: 400 }); mess.forEach((d, i) => { const q = (i + 1) / mess.length; g.globalAlpha = .25 + .75 * q; g.fillStyle = CK.heatText(1 - Math.abs(d) / .17); g.fillRect(m + d / .17 * 85 - 1, y - h * (.35 + .5 * q), 2, h * (.35 + .5 * q)); }); g.globalAlpha = 1; if (mess.length) { const d = mess[mess.length - 1] * 1000; V.text(`${d < 0 ? '−' : '+'}${num(Math.abs(d))} ms`, m, y - h - 14, 15, ink, { mono: true }); } }
        F.draw(V); if (urteil && urteil.l > 0) { g.globalAlpha = Math.min(1, urteil.l * 3); breit ? V.text(urteil.t, -34, LIN, 20, urteil.f, { w: 600, al: 'right' }) : V.text(urteil.t, LW / 2, LIN - 78, 22, urteil.f, { w: 600 }); g.globalAlpha = 1; } if (folge >= 10) breit ? V.text(num(folge), -34, LIN - 46, 52, CK.heatText(.4 + Math.min(.6, folge / A)), { display: true, al: 'right' }) : V.text(num(folge), LW / 2, LIN - 116, 34, CK.heatText(.4 + Math.min(.6, folge / A)), { display: true });
        if (jetzt < 0 && z === 'spiel') { const q = Math.ceil(-jetzt / SCHLAG); if (q <= 3) V.text(q, LW / 2, LH * .4, 84, ink, { display: true }); }
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { LH = klemm(LW * V.ph / V.pw, 400, 620); V.fest(LW, LH); LIN = LH - (N.isTouch() ? 62 : 86); }; mass(V);
      const melde = () => { const n = noten.filter(n => !n.ok && !n.weg).slice(0, 2); N.daten(feld, { zustand: z, zeit: jetzt.toFixed(3), naechste: n[0] ? n[0].z.toFixed(3) : '', bahn: n[0] ? n[0].b : '', punkte: stand() }); };
      const sag = (t, f) => { urteil = { t, f, l: 1 }; };
      const zeig = () => { set('p', num(stand())); set('k', num(folge)); set('g', erl ? num(w / erl * 100) + ' %' : '–'); };
      const schlag = b => {
        if (z !== 'spiel' || b < 0 || b >= S) return; licht[b] = 1; const t = (performance.now() - t0) / 1000; let n = null; for (const q of noten) { if (q.ok || q.weg || q.b !== b) continue; if (q.z > t + .17) break; if (Math.abs(q.z - t) <= .17) { n = q; break; } }
        if (!n) { N.ton(130, .06, 'triangle', .2, 90); return; }
        const d = t - n.z, a = Math.abs(d); n.ok = true; erl++; versatz.push(d); mess.push(d); if (mess.length > 24) mess.shift(); const x = LW / S * (b + .5); folge++; maxF = Math.max(maxF, folge); CK.hitze?.gut(a <= .05 ? 1.2 : .8); N.ton(HZ(n.h) * 2, .3, 'triangle', .3); N.ton(HZ(n.h) * 4, .12, 'sine', .1); N.ton(150, .07, 'sine', .25, 70);
        if (a <= .05) { w += 1; zahl[0]++; sag(T('Perfekt', 'Perfect'), CK.heatText(1)); V.hitze(x, LIN, .85, LW / S * .5); } else if (a <= .1) { w += .7; zahl[1]++; sag(T('Gut', 'Good'), CK.heatText(.6)); V.hitze(x, LIN, .55, LW / S * .4); } else { w += .35; zahl[2]++; sag(d < 0 ? T('Etwas früh', 'A bit early') : T('Etwas spät', 'A bit late'), V.c('--ink')); V.hitze(x, LIN, .28, LW / S * .35); }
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
        ctx.finish({ score: stand(), note: voll ? T('Kein einziger Balken verpasst.', 'You did not miss a single bar.') : '', facts: [[T('Perfekt', 'Perfect'), `${num(zahl[0])}/${num(A)}`], [T('Längste Folge', 'Longest streak'), num(maxF)], [T('Verpasst', 'Missed'), num(zahl[3])], [m < 0 ? T('Im Schnitt zu früh', 'Early on average') : T('Im Schnitt zu spät', 'Late on average'), num(Math.abs(m)) + ' ms']] });
      };
      const schritt = (dt, uhr) => {
        const n = performance.now(), t = dt / 1000; if (n - letzt > 400) t0 += n - letzt; letzt = n; jetzt = (n - t0) / 1000; for (let b = 0; b < S; b++) licht[b] = Math.max(0, licht[b] - t * 6); if (urteil) urteil.l -= t * 2;
        const ph = jetzt / SCHLAG; puls = 1 - (ph - Math.floor(ph)); F.step(t); let lat = 0; try { const a = N.audio(); lat = a ? Math.min(.15, a.outputLatency || a.baseLatency || 0) : 0; } catch { }
        while (naechst * SCHLAG / 4 < jetzt + .14 + lat) { klang(naechst, naechst * SCHLAG / 4 - jetzt - lat); naechst++; }
        for (const q of noten) { if (q.z > jetzt - .17) break; if (!q.ok && !q.weg) { q.weg = true; erl++; zahl[3]++; folge = 0; sag(T('Verpasst', 'Missed'), V.c('--mute')); zeig(); } }
        melde(); zeichne(V); if (jetzt > LEN + .4) { fertig(); return false; }
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_TAKT, text: N.isTouch() ? T('Tippe auf die Bahn, wenn der Balken die Linie erreicht. Mit Ton geht es leichter.', 'Tap the lane when the bar reaches the line. It is easier with sound on.') : T(`Tasten ${TASTE.join(' ')} oder klicken, wenn der Balken die Linie erreicht. Mit Ton geht es leichter.`, `Press ${TASTE.join(' ')} or click when the bar reaches the line. It is easier with sound on.`), fn() {
        z = 'spiel'; letzt = performance.now(); t0 = letzt + VOR * 1000; ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (e.button) return; const r = feld.getBoundingClientRect(); schlag(klemm(Math.floor(((e.clientX - r.left - V.ox) / V.s) / (LW / S)), 0, S - 1)); });
        const PF = S === 2 ? { ArrowLeft: 0, ArrowRight: 1 } : { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
        ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; const b = PF[e.key] ?? TASTE.indexOf(e.key.toUpperCase()); if (b >= 0) { e.preventDefault(); if (!e.repeat) schlag(b); } else if (e.key === ' ') e.preventDefault(); });
      } });
    }
  });

  /* ================= Ausweichen ================= */
  const I_ASCHE = '<circle cx="24" cy="35" r="5"/><circle cx="24" cy="35" r="10"/><path d="M7 5l9 3-6 6zM41 5l-9 3 6 6zM24 18l-4-9h8z"/>';
  CK.game({
    id: 'asche', key: '', name: T('Ausweichen', 'Dodge'), group: 'reflex', desc: T('Zwischen den Splittern durchkommen', 'Thread your way between shards'), scoreLabel: T('Punkte', 'Points'),
    how: T('Weich den spitzen Splittern aus und sammle die heißen Kugeln. Nur dein Kern zählt als Treffer, knapp vorbei gibt Extrapunkte. Es kommen immer mehr und schneller.', 'Dodge the pointed shards and collect the hot orbs. Only your core counts as a hit, near misses give extra points. More and more come, faster and faster.'),
    icon: I_ASCHE, isNew: true, quick: true, tags: ['action', 'ausweichen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(700, 550, 420), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 105, p: 1.75, h: 3, s: 45 }, mittel: { v: 135, p: 1.4, h: 3, s: 36 }, schwer: { v: 170, p: 1.15, h: 2, s: 30 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['s', num(0, 1) + ' s', T('überlebt', 'survived')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Punkt mit Maus, Finger oder Pfeiltasten bewegen', 'Move with mouse, finger or arrow keys')}"></div>`;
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
      const zeichne = V => {
        const g = V.g, c = V.c, ink = c('--ink'), mute = c('--mute'); V.leer(); V.welt();
        g.strokeStyle = c('--line'); g.lineWidth = 1; g.strokeRect(.5, .5, LW - 1, LH - 1);
        g.save(); g.beginPath(); g.rect(0, 0, LW, LH); g.clip();
        // Ankündigungen: Strich am Rand oder ein Ring, der sich zuzieht
        for (const w of warn) { if (!w.art) continue; g.globalAlpha = klemm(1 - w.t / .85, .2, 1); g.strokeStyle = g.fillStyle = ink; if (w.art === 'o') g.fillRect(w.x - 1, 0, 2, 6 + 16 * klemm(1 - w.t / .85, 0, 1)); else { g.lineWidth = 1.5; g.beginPath(); g.arc(w.x, w.y, 6 + w.t * 40, 0, 7); g.stroke(); N.punkt(g, w.x, w.y, 2.5, ink); } g.globalAlpha = 1; }
        if (tropfen) { const q = tropfen; N.punkt(g, q.x, q.y, 9, CK.heat(.9)); g.strokeStyle = CK.heat(.9); g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * klemm(q.l / 5, 0, 1)); g.stroke(); }
        g.fillStyle = ink; g.beginPath(); for (const k of kugeln) { const v = Math.hypot(k.vx, k.vy) || 1, a = k.vx / v * k.r, b = k.vy / v * k.r; g.moveTo(k.x + a * 1.25, k.y + b * 1.25); g.lineTo(k.x - a - b * .85, k.y - b + a * .85); g.lineTo(k.x - a + b * .85, k.y - b - a * .85); g.closePath(); } g.fill(); g.restore();
        if (z !== 'ende') { const w = .62 + .36 * klemm(folge / 8, 0, 1); g.strokeStyle = schutz > 0 ? mute : ink; g.lineWidth = 1.5; if (schutz > 0) g.setLineDash([4, 4]); g.beginPath(); g.arc(x, y, R + 1, 0, 7); g.stroke(); g.setLineDash([]); if (schutz <= 0) N.punkt(g, x, y, HIT, CK.heat(w)); }
        if (ruck > 0) { g.globalAlpha = ruck; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 20 + 70 * (1 - ruck), 0, 7); g.stroke(); g.globalAlpha = 1; } // zeigt, welche Splitter der Treffer weggeräumt hat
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
            if (d < 0 && schutz <= 0) { k.weg = true; leben--; schutz = 1.6; folge = 0; ruck = 1; set('h', leben); CK.sound('error'); N.puff(.4, .45, 900); for (const q of kugeln) if (Math.hypot(q.x - x, q.y - y) < 90) q.weg = true; if (!leben) { ende(); break; } }
            else if (d < 11 && !k.nah && schutz <= 0) { k.nah = true; knapp++; CK.hitze?.gut(.5); extra += 3; F.text(k.x, k.y - 14, '+3', '', 13); V.hitze(k.x, k.y, .4, 18); N.ton(1200, .04, 'sine', .1); }
          }
          kugeln = kugeln.filter(k => !k.weg && k.x > -40 && k.x < LW + 40 && k.y > -40 && k.y < LH + 40);
          if (tropfen) { tropfen.l -= t; if (Math.hypot(tropfen.x - x, tropfen.y - y) < 27) { folge++; tr++; const p = Math.min(50, 10 + folge * 5); extra += p; N.gut(folge + 2); F.text(tropfen.x, tropfen.y - 20, '+' + p, '', 17); V.hitze(tropfen.x, tropfen.y, .45 + Math.min(.45, folge * .06), 36); tropfen = null; tropfZeit = 1.1; } else if (tropfen.l <= 0) { tropfen = null; folge = 0; tropfZeit = .8; } }
          else if ((tropfZeit -= t) <= 0) { let q; do q = { x: zw(26, LW - 26), y: zw(LH * .22, LH - 26), l: 5 }; while (Math.hypot(q.x - x, q.y - y) < 110); tropfen = q; }
          set('p', num(punkte())); set('s', num(zeit, 1) + ' s');
        }
        if (z === 'spiel' && schutz <= 0 && !ctx.reduced) V.hitze(x, y, .045 + .03 * klemm(folge / 8, 0, 1), 15); melde(); zeichne(V);
      };
      const ende = () => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte(), facts: [[T('Überlebt', 'Survived'), num(zeit, 1) + ' s'], [T('Kugeln', 'Orbs'), num(tr)], [T('Knapp vorbei', 'Near misses'), num(knapp)], [T('Treffer kassiert', 'Hits taken'), num(K.h)]] }), 850); };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_ASCHE, text: T('Maus, Finger irgendwo auf dem Feld ziehen oder Pfeiltasten.', 'Move the mouse, drag a finger anywhere on the field, or use the arrow keys.'), fn() {
        z = 'spiel'; ctx.frame(schritt); let fi = null; const grenz = () => { zx = klemm(zx, R, LW - R); zy = klemm(zy, R + 4, LH - R); };
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') { zx = (e.clientX - r.left - V.ox) / V.s; zy = (e.clientY - r.top - V.oy) / V.s; } else if (fi) { zx += (e.clientX - fi.x) / V.s * 1.35; zy += (e.clientY - fi.y) / V.s * 1.35; fi = { x: e.clientX, y: e.clientY }; } grenz(); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) fi = { x: e.clientX, y: e.clientY }; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) fi = null; });
        const k = e => e.key.length === 1 ? e.key.toLowerCase() : e.key; ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; if (/^(Arrow|[wasdWASD]$| $)/.test(e.key)) { e.preventDefault(); tasten.add(k(e)); } }); ctx.on(document, 'keyup', e => tasten.delete(k(e))); ctx.on(window, 'blur', () => tasten.clear());
      } });
    }
  });

  /* ================= Schleuse ================= */
  const I_TOR = '<path d="M8 4v40M40 4v40"/><circle cx="24" cy="24" r="8"/><path d="M2 24h3M43 24h3"/>';
  // Form, Füllung und Ring sind ohne Farbe erkennbar; die Temperatur gehört fest zur Füllung.
  const FORMEN = {
    krabbe: [T('Dreiecke', 'triangles'), '<path d="M0-46L44 32H-44z"/>'],
    frosch: [T('Quadrate', 'squares'), '<path d="M-36-36H36V36H-36z"/>'],
    vogel: [T('Kreise', 'circles'), '<circle r="40"/>']
  };
  const FUELL = { rot: [T('hohlen', 'hollow'), 0], gruen: [T('gestreiften', 'striped'), .5], gelb: [T('vollen', 'solid'), 1] };
  CK.css(`
  .g-torwache .nx-feld{display:flex;flex-direction:column;min-height:400px;touch-action:manipulation;cursor:pointer}
  .g-torwache .regel{position:relative;z-index:3;margin:22px 0 0;padding:0 12px;color:var(--ink);font-size:clamp(20px,2.4vw,28px);line-height:1.25;font-weight:600;text-align:center;text-wrap:balance;min-height:2.5em;display:grid;place-items:center}
  .g-torwache .tor{position:relative;flex:1;min-height:250px;overflow:hidden}
  .g-torwache .wand{position:absolute;left:50%;top:6%;bottom:6%;width:2px;margin-left:-1px;background:var(--ink)}
  .g-torwache .gast{position:absolute;inset:0;margin:auto;height:min(62%,220px);aspect-ratio:1}
  .g-torwache .gast svg{width:100%;height:100%;overflow:visible;display:block}
  .g-torwache .urteil{position:absolute;left:0;right:0;bottom:3%;text-align:center;font-size:18px;font-weight:600;line-height:1.2;color:var(--ink);pointer-events:none}`);
  CK.game({
    id: 'torwache', key: '', name: T('Schleuse', 'Gate'), group: 'reflex', desc: T('Durchlassen oder stillhalten', 'Let it through or hold still'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tippe schnell, wenn der Körper nach der Regel durch darf. Sonst nichts tun, bis die Schleuse zu ist. Die Regel wechselt zweimal.', 'Tap fast if the shape may pass under the rule. Otherwise do nothing until the gate has closed. The rule changes twice.'),
    icon: I_TOR, isNew: true, quick: true, tags: ['reaktion', 'konzentration'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(500, 480, 450), unit: T('Punkte', 'points'), limit: [0, 720],
    mount(ctx) {
      const K = { leicht: { a: 1150, b: 850 }, mittel: { a: 950, b: 640 }, schwer: { a: 780, b: 520 } }[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', PRO = 12, JA = 8, RUNDEN = 3, arten = Object.keys(FORMEN), felle = Object.keys(FUELL);
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('richtig in Folge', 'correct in a row')], ['n', `1/${PRO * RUNDEN}`, T('Körper', 'Shape')]]) + `<div class="nx-feld"><div class="regel" aria-live="polite"></div><div class="tor"><i class="wand"></i><i class="wand"></i><div class="gast"></div><div class="urteil"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), regel = $('.regel', feld), gast = $('.gast', feld), urt = $('.urteil', feld), tor = $('.tor', feld), waende = [...feld.querySelectorAll('.wand')], G = N.glut(ctx, tor), set = N.setzer(ctx);
      // Die Wände laufen zu: r = Anteil der Zeit, der noch bleibt
      const spalt = r => { const e = gast.offsetWidth / 2 + 14, w = Math.max(24, Math.min(260, tor.clientWidth / 2 - e - 6)), x = e + w * Math.max(0, r); waende[0].style.transform = `translateX(${-x}px)`; waende[1].style.transform = `translateX(${x}px)`; };
      const bild = g => { const f = CK.heatText(FUELL[g.fell][1]); return `<svg viewBox="-70 -70 140 140" aria-hidden="true"><defs><pattern id="nx-streif" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="6.5" fill="${f}"/></pattern></defs><g fill="${{ rot: 'none', gruen: 'url(#nx-streif)', gelb: f }[g.fell]}" stroke="${f}" stroke-width="5">${FORMEN[g.art][1]}</g>${g.hut ? '<circle r="65" fill="none" stroke="var(--ink)" stroke-width="3"/>' : ''}</svg>`; };
      // Regeln: erst eine Form, dann eine Füllung, am Ende der Ring (auf Schwer als Ausnahme)
      const a1 = CK.pick(arten), f1 = CK.pick(felle), a2 = CK.pick(arten), f2 = CK.pick(felle.filter(x => x !== f1));
      const REGELN = [
        { t: T(`Alles durch, außer ${FORMEN[a1][0]}`, `Let everything through except ${FORMEN[a1][0]}`), ok: g => g.art !== a1 },
        { t: T(`Alles durch, außer ${FUELL[f1][0].slice(0, -1)} Körper`, `Let everything through except ${FUELL[f1][0]} shapes`), ok: g => g.fell !== f1 },
        schwer ? { t: T(`Keine ${FORMEN[a2][0]}, außer mit Ring`, `No ${FORMEN[a2][0]}, except with a ring`), ok: g => g.hut || g.art !== a2 } : { t: T('Alles durch, außer Körper mit Ring', 'Let everything through except shapes with a ring'), ok: g => !g.hut }
      ];
      const alle = arten.flatMap(art => felle.flatMap(fell => [false, true].map(hut => ({ art, fell, hut }))));
      const plan = REGELN.map((r, i) => { const ja = alle.filter(r.ok), nein = alle.filter(g => !r.ok(g)), l = [...CK.shuffle(ja).slice(0, JA)]; while (l.length < JA) l.push(CK.pick(ja)); if (i === 2 && schwer) { l.splice(0, 3, ...CK.shuffle(ja.filter(g => g.art === a2))); } const n = CK.shuffle(nein).slice(0, PRO - JA); while (n.length < PRO - JA) n.push(CK.pick(nein)); return CK.shuffle([...l, ...n]); });
      let runde = 0, nr = 0, z = 'start', da = null, t0 = 0, punkte = 0, folge = 0, maxF = 0, zeiten = [], falsch = 0, verpasst = 0, stop = 0, ab = null;
      const melde = () => N.daten(feld, { zustand: z, darf: da ? (REGELN[runde].ok(da) ? 1 : 0) : '', nr: runde * PRO + nr, punkte });
      const sag = (t, f) => { urt.textContent = t; urt.style.color = f || ''; };
      const gut = p => { folge++; maxF = Math.max(maxF, folge); punkte += p; N.gut(folge); set('p', num(punkte)); set('k', num(folge)); };
      const schlecht = () => { folge = 0; set('k', 0); CK.sound('error'); N.anim(ctx, gast, [{ opacity: 1 }, { opacity: .25 }], 160, { fill: 'forwards' }); };
      const zeigeRegel = () => {
        z = 'regel'; da = null; nr = 0; gast.innerHTML = ''; urt.textContent = ''; spalt(1); regel.textContent = REGELN[runde].t; N.anim(ctx, regel, [{ opacity: 0 }, { opacity: 1 }], 180); CK.sound('unlock'); melde(); ctx.after(naechster, 2100);
      };
      const naechster = () => {
        if (nr >= PRO) { runde++; if (runde >= RUNDEN) return ende(); return zeigeRegel(); }
        da = plan[runde][nr]; z = 'gast'; urt.textContent = ''; gast.innerHTML = bild(da); set('n', `${runde * PRO + nr + 1}/${PRO * RUNDEN}`); for (const a of gast.getAnimations?.() || []) a.cancel(); spalt(1); N.ton(240, .05, 'triangle', .15); t0 = performance.now(); melde();
        const f = (runde * PRO + nr) / (PRO * RUNDEN - 1), ms = K.a + (K.b - K.a) * f; ab = ctx.frame(() => { const r = 1 - (performance.now() - t0) / ms; spalt(r); if (r <= 0) { zu(); return false; } });
      };
      const weiter = ms => { z = 'pause'; nr++; melde(); ctx.after(naechster, ms); };
      const zu = () => { if (z !== 'gast') return; if (REGELN[runde].ok(da)) { verpasst++; schlecht(); sag(T('Zu langsam', 'Too slow')); weiter(420); } else { gut(15); stop++; sag(T('Richtig gesperrt', 'Correctly held')); N.anim(ctx, gast, [{ opacity: 1 }, { opacity: 0 }], 200, { fill: 'forwards' }); weiter(300); } };
      const tippe = () => {
        if (z !== 'gast') return; ab && ab(); const ms = performance.now() - t0;
        if (REGELN[runde].ok(da)) { zeiten.push(ms); const p = 10 + Math.round(klemm((650 - ms) / 35, 0, 10)); gut(p); { const w = klemm((650 - ms) / 350, 0, 1); sag(`+${p}  ${num(ms)} ms`, CK.heatText(w)); G.add(tor.clientWidth / 2, tor.clientHeight / 2, .3 + .6 * w, 50 + 50 * w); } N.anim(ctx, gast, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40%)', opacity: 0 }], 200, { fill: 'forwards', easing: 'ease-in' }); weiter(270); }
        else { falsch++; punkte = Math.max(0, punkte - 10); set('p', num(punkte)); schlecht(); sag(T('Falsch durchgelassen', 'Wrongly let through')); weiter(620); }
      };
      const ende = () => { z = 'ende'; da = null; melde(); const m = zeiten.length ? zeiten.reduce((a, b) => a + b, 0) / zeiten.length : 0; /* nie die Hand gerührt: Nichtstun gibt keine Punkte */ if (!zeiten.length) punkte = 0; ctx.finish({ score: punkte, note: !falsch && !verpasst ? T('Fehlerfrei.', 'Flawless.') : '', facts: [[T('Reaktion im Schnitt', 'Average reaction'), m ? num(m) + ' ms' : '–'], [T('Falsch durchgelassen', 'Wrongly let through'), num(falsch)], [T('Zu langsam', 'Too slow'), num(verpasst)], [T('Beste Folge', 'Best streak'), num(maxF)]] }); };
      spalt(1); melde();
      N.los(ctx, feld, { icon: I_TOR, text: T('Durchlassen: irgendwo tippen oder Leertaste. Sperren: nichts tun.', 'Let through: tap anywhere or press space. Hold: do nothing.'), fn() {
        zeigeRegel(); ctx.on(feld, 'pointerdown', e => { if (!e.button) tippe(); }); ctx.on(document, 'keydown', e => { if ((e.key !== ' ' && e.key !== 'Enter') || !tippTaste(e)) return; e.preventDefault(); if (!e.repeat) tippe(); });
      } });
    }
  });
}
