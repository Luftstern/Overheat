/* Neue Spiele 2: Absprung (lavasprung), Takt (takt), Ausweichen (asche), Schleuse (torwache). Braucht CK.neu aus neu-1.js.
   Eine Bildsprache für alle: Akzent = du oder etwas zum Sammeln, helle Spitzen = Gefahr. */
{
  const { T, num, $ } = CK, N = CK.neu, { klemm, zw } = N;
  N.punkt = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const flaeche = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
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
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), W = N.wucht(ctx), spur = Array.from({ length: 9 }, () => ({ x: 0, y: 0, w: 0 }));
      const boden = [{ x: -300, b: 1000, y: 0 }], hind = [], obst = []; let z = 'start', dist = 0, zeit = 0, y = 0, vy = 0, spruenge = 0, amBoden = true, halt = false, leben = K.h, schutz = 0, punkte = 0, kette = 0, maxK = 0, fr = 0, vorab = 0, anzS = 0, knapp = 0, kugelN = 0, tiefN = 0, steinN = 0, rekX = null, grund = '', LW, LH, PX;
      const rek = N.best(ctx), drueber = N.rekord(ctx, () => { rekX = dist; W.ring(PX, LH - 87 - y, 90, '#FFFFFF', 24); W.ruf(PX + 90, LH - 150 - y, N.ueber(), 28, N.satz().a); });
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
      let winkel = 0, bildZeit = 0, stauch = 0, spurZ = 0;
      const zeichne = V => {
        const g = V.g, S = N.satz(), dt = Math.min(.05, Math.max(0, zeit - bildZeit)), px = 1 / V.s; bildZeit = zeit; N.grund(V, W.t); V.welt(); g.translate(W.dx * px, W.dy * px);
        const XL = -V.ox / V.s - 12, XR = LW - XL, YO = -V.oy / V.s, YU = LH + V.oy / V.s + 12, B = LH - 74, v = dist - PX, rand = S.k === S.d ? S.d : S.bg;
        // Ferne: Säulen, die langsamer ziehen, dahinter die Kette als große Zahl
        for (let i = Math.floor((v * .3 + XL) / 150); i * 150 - v * .3 < XR; i++) { const h = LH * (.2 + .34 * N.hs(i)); N.platte(g, S.deep, i * 150 - v * .3, B + 60 - h - 60, 58 + 60 * N.hs(i + 5), h + 170, 0); }
        if (kette > 1 && z === 'spiel') N.wort(g, S.a, '×' + num(kette), XR - 40, YO + 50, 62 * (1 + W.puls * .3), 'right', S.d);
        // Boden: massive Blöcke mit heller Kante. Wo nichts ist, geht es nach unten.
        for (const b of boden) { const x = b.x - v, o = B - b.y; if (x > XR + 9 || x + b.b < XL - 9) continue; g.fillStyle = S.k; g.fillRect(x, o, b.b, YU - o + 1); g.fillStyle = S.f[1]; g.fillRect(x, o, b.b, 6); g.fillStyle = CK.mix(S.k, S.bg, .16); for (let k = 0; k * 90 + 24 < b.b - 30; k++) N.platte(g, g.fillStyle, x + k * 90 + 24, o + 20, 30, YU - o); }
        for (let m = Math.max(1, Math.ceil((v + XL) / 500)); m * 500 - v < XR; m++) { const x = m * 500 - v, o = B - (unter(m * 500) || { y: -40 }).y; g.fillStyle = S.ink; g.fillRect(x - 2, o - 44, 4, 44); N.platte(g, S.ink, x, o - 64, 62, 22); N.wort(g, S.bg, num(m * 20) + ' m', x + 32, o - 53, 15); }
        // Rekordlinie: Hier wäre dein Rekord erreicht. Jede Kugel holt sie näher heran.
        if (rekX !== null && rekX - v < XR + 160) { const x = rekX - v; g.fillStyle = S.d; g.fillRect(x - 5, YO, 10, YU - YO); g.fillStyle = '#FFFFFF'; g.fillRect(x - 2, YO, 4, YU - YO); N.wort(g, '#FFFFFF', T(`Rekord ${num(rek)}`, `Best ${num(rek)}`), x + 12, YO + 104, 20, 'left', S.d); }
        // Kantiges ist gefährlich: Zacken und fliegende Pfeile im Akzent mit dunklem Rand
        g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = S.k === S.d ? S.d : S.bg; g.fillStyle = S.a;
        for (const h of hind) {
          const x = h.x - v; if (x > XR + 40 || x < XL - 60) continue; const u = B - h.y; g.beginPath();
          if (h.vogel) { const f = ctx.reduced ? 0 : Math.sin(W.t * 16) * 4; g.moveTo(x - 5, u - 12); g.lineTo(x + h.b, u - 26 - f); g.lineTo(x + h.b * .66, u - 12); g.lineTo(x + h.b, u + 2 + f); } else { const k = u - h.h, w = h.b / 2; g.moveTo(x - 3, u); g.lineTo(x + w * .5, k); g.lineTo(x + w, k + h.h * .42); g.lineTo(x + w * 1.5, k); g.lineTo(x + h.b + 3, u); }
          g.closePath(); g.lineWidth = 6; g.stroke(); g.fillStyle = h.schuld ? '#FFFFFF' : S.a; g.fill();
        }
        for (const o of obst) { if (o.weg) continue; const x = o.x - v; if (x > XR + 12 || x < XL - 20) continue; const r = ctx.reduced ? 8 : 8 + Math.sin(W.t * 7 + o.x) * .9; N.scheibe(g, S.d, x, B - o.y, r + 2.5); N.scheibe(g, '#FFFFFF', x, B - o.y, r); }
        // Du: ein Würfel mit Blick nach vorn, der sich in der Luft dreht und beim Landen staucht. Nach einem Treffer blinkt er.
        if (!amBoden && z === 'spiel') winkel += dt * 5.4; else { const ziel = Math.round(winkel / (Math.PI / 2)) * Math.PI / 2; winkel += (ziel - winkel) * Math.min(1, dt * 24); } if (ctx.reduced) winkel = 0; stauch = Math.max(0, stauch - dt * 7);
        if (z === 'spiel' && !ctx.reduced) for (let i = 0; i < spur.length; i++) { const q = spur[i]; if (!q.w) continue; const l = (dist - q.x) / (tempo() * .34); if (l > 1 || l < 0) continue; const G = 11 * (1 - l); N.platte(g, S.deep, PX - (dist - q.x) - G, B - q.y - 13 - G, G * 2, G * 2, 0); }
        if (z !== 'ende') {
          const q = ctx.reduced ? 0 : stauch * .3; g.save(); g.translate(PX, B - y - 13 + 13 * q); g.scale(1 + q, 1 - q); g.rotate(winkel);
          if (schutz > 0 && (ctx.reduced || Math.sin(W.t * 34) > 0)) { g.lineWidth = 4; g.strokeStyle = schutz > 1.4 ? S.err : S.ink; g.strokeRect(-11, -11, 22, 22); } else { g.fillStyle = S.k === S.d ? '#FFFFFF' : S.d; g.fillRect(-15.5, -15.5, 31, 31); g.fillStyle = S.ink; g.fillRect(-13, -13, 26, 26); g.fillStyle = S.a; g.fillRect(1, -7, 8, 8); } g.restore();
        }
        W.draw(V, XL + 16, XR - 16, YO + 4); W.drueber(V);
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { V.flaeche(172000, 1.25, 2.1); LW = V.lw; LH = V.lh; PX = Math.min(120, LW * .2); }; mass(V); bau();
      const melde = () => {
        const v = tempo(), k = boden.find(b => dist < b.x + b.b), h = hind.find(q => !q.vogel && q.x + q.b > dist), a = k ? (k.x + k.b - dist) / v : 9, b = h ? (h.x - dist) / v : 9;
        N.daten(feld, { zustand: z, boden: amBoden ? 1 : 0, gefahr: Math.min(a, b).toFixed(2), art: b < a ? 'stein' : 'luecke', vy: Math.round(vy), leben, punkte });
      };
      const spring = () => {
        if (z !== 'spiel') return; if (!amBoden && spruenge > 1) { vorab = .12; return; }
        const zwei = !amBoden, bd = !zwei && unter(dist); if (bd && bd.x + bd.b + 8 - dist < tempo() * .05) eng(); vy = zwei ? VJ * .86 : VJ; spruenge = zwei ? 2 : 1; amBoden = false; halt = true; anzS++; if (zwei) W.ring(PX, LH - 74 - y, 34, '#FFFFFF', 12, .22); W.splitter(PX, LH - 74 - y, zwei ? 5 : 7, .45, N.satz().ink, N.satz().f[1]); N.ton(zwei ? 420 : 300, .1, 'triangle', .2, zwei ? 620 : 440);
      };
      // Knapp vorbei oder im letzten Moment abgesprungen: kurzes Lob, keine Punkte
      const eng = () => { knapp++; W.ring(PX, LH - 87 - y, 40, '#FFFFFF', 12, .24); W.ruf(PX, LH - 130 - y, T('Knapp', 'Close'), 22); N.ton(1200, .04, 'sine', .1); };
      const aua = (tief, h) => {
        if (z !== 'spiel') return; leben--; tief ? tiefN++ : steinN++; N.hop(ctx, 'h', 3); if (!leben) { if (h) h.schuld = true; grund = tief ? T('In die Lücke gefallen', 'Fell into the gap') : h.vogel ? T('Fliegendes Hindernis getroffen', 'Hit a flying obstacle') : T('Am Hindernis hängen geblieben', 'Caught on an obstacle'); } set('h', leben); kette = 0; schutz = 1.7; CK.sound('error'); N.puff(.4, .4, tief ? 1600 : 700);
        const S = N.satz(), Y = Math.min(LH - 20, LH - 87 - y); W.ruck(leben ? 13 : 20); W.blitz(S.d, .55); W.splitter(PX, Y, leben ? 18 : 48, leben ? .8 : 1.1, S.ink, S.a, '#FFFFFF', 700, 170); if (leben) W.ruf(PX + 60, Y - 40, leben === 1 ? T('Letztes Leben', 'Last life') : T(`Noch ${leben} Leben`, `${leben} lives left`), 24); else W.schluss(grund);
        if (leben <= 0) { z = 'ende'; melde(); const vmax = tempo(), note = `${grund}. ${T(`Verlorene Leben: ${tiefN} durch Lücken, ${steinN} durch Hindernisse.`, `Lives lost: ${tiefN} to gaps, ${steinN} to obstacles.`)}`; ctx.after(() => ctx.finish({ score: punkte, note, facts: [[T('Strecke', 'Distance'), num(dist / 25) + ' m'], [T('Kugeln', 'Orbs'), `${num(fr)}/${num(kugelN)}`], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Sprünge', 'Jumps'), num(anzS)], [T('Knapp vorbei', 'Close calls'), num(knapp)], [T('Höchsttempo', 'Top speed'), num(vmax / 25 * 3.6) + ' km/h']] }), 900); }
      };
      let extra = 0;
      const schritt = dt => {
        const t = dt / 1000; zeit += t; schutz -= t; vorab -= t; W.step(t); if ((spurZ -= t) <= 0) { spurZ = .035; const q = spur.shift(); q.x = dist; q.y = y; q.w = 1; spur.push(q); }
        if (z === 'spiel') {
          dist += tempo() * t; bau(); if (!halt && vy > 260) vy = Math.max(260, vy - 5200 * t); const yAlt = y;
          if (!amBoden) { vy -= G * t; y += vy * t; }
          const b = unter(dist);
          if (amBoden && (!b || Math.abs(b.y - y) > 2)) { if (b && b.y > y && b.y - y < 14) y = b.y; else { amBoden = false; spruenge = 1; vy = 0; } }
          else if (!amBoden && b && vy <= 0 && yAlt >= b.y - 14 && y <= b.y) { if (vy < -300) { stauch = 1; N.ton(110, .05, 'sine', .12, 70); W.ruck(1.8); W.splitter(PX, LH - 74 - b.y, 6, .45, N.satz().f[1], N.satz().ink); } y = b.y; vy = 0; amBoden = true; spruenge = 0; if (vorab > 0) spring(); }
          if (y < -46) { aua(true); if (z === 'spiel') { y = -40; vy = 980; spruenge = 1; amBoden = false; halt = true; } }
          if (schutz <= 0) for (const h of hind) if (h.x < dist + 20 && h.x + h.b > dist - 12 && y < h.y + h.h - 5 && y + 24 > h.y) { aua(false, h); break; }
          // geringster Abstand je Hindernis; negativ heißt berührt
          for (const h of hind) if (h.x < dist + 20 && h.x + h.b > dist - 12) h.min = Math.min(h.min ?? 99, y >= h.y + h.h - 5 ? y - h.y - h.h + 5 : h.y - y - 24); else if (h.min !== undefined && !h.vorbei) { h.vorbei = true; if (h.min >= 0 && h.min < 18 && schutz <= 0) eng(); }
          for (const o of obst) if (!o.weg && Math.abs(o.x - dist - 6) < 27 && Math.abs(o.y - y - 14) < 30) { o.weg = true; fr++; kugelN++; kette++; maxK = Math.max(maxK, kette); const p = Math.min(20, 2 + kette); extra += p; N.gut(kette % 15); const ox = o.x - dist + PX, oy = LH - 74 - o.y; W.stoss(); W.splitter(ox, oy, 7, .6, '#FFFFFF', N.satz().a, N.satz().d); W.ring(ox, oy, 26, '#FFFFFF', 9, .24); W.ruf(ox, oy - 14, '+' + p, 18 + Math.min(10, kette)); } else if (!o.weg && !o.vorbei && o.x < dist - 40) { o.vorbei = true; kugelN++; if (o.y < y + 200) kette = 0; }
          punkte = Math.floor(dist / 25) + extra; set('p', num(punkte)); set('m', num(dist / 25) + ' m'); drueber(punkte);
          if (rek && punkte <= rek) { const x = (rek + 1 - extra) * 25; rekX = rekX === null || ctx.reduced ? x : rekX + (x - rekX) * Math.min(1, t * 9); }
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
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), W = N.wucht(ctx), an = Array(S).fill(0), guete = Array(S).fill(0), patz = Array(S).fill(0); let LW = 400, LH = 460, LIN = 370, z = 'start', t0 = 0, jetzt = -VOR, letzt = 0, naechst = -16, w = 0, erl = 0, folge = 0, maxF = 0, urteil = null, zahl = [0, 0, 0, 0], versatz = [], mess = [], treff = [];
      const rek = N.best(ctx), drueber = N.rekord(ctx, () => W.ruf(LW / 2, LIN - 200, N.ueber(), 30, N.satz().b)), msText = d => `${Math.round(d * 1000) < 0 ? '−' : '+'}${num(Math.abs(d * 1000))} ms`;
      const stand = () => Math.round((w / A) * 850 + maxF / A * 150);
      // Bahn von oben: q = 0 ist die Linie, q = 1 der obere Rand. Gewertet wird die Zeit.
      const zeichne = V => {
        const g = V.g, F = N.satz(), ruhig = ctx.reduced, sl = jetzt / SCHLAG, puls = ruhig || z !== 'spiel' ? 0 : Math.max(0, 1 - (sl - Math.floor(sl)) * 2.6); N.grund(V, W.t);
        // Neben den Bahnen schlagen Säulen im Takt
        const rb = V.ox / V.s; V.welt(); g.translate(W.dx, W.dy); const sw = LW / S, YO = -V.oy / V.s - 14, YU = LH + V.oy / V.s + 14, H = LIN - YO, Y = q => LIN - q * (LIN - YO + 10);
        if (rb > 60) { const n = Math.ceil(rb / 46); for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const hoch = H * (.12 + (.18 + .4 * N.hs(i * 3 + s * 7 + Math.floor(sl) * 5)) * (.45 + .55 * puls)); N.platte(g, F.deep, s ? LW + 14 + i * 46 : -46 - i * 46, YU - hoch, 34, hoch, 0); } }
        for (let b = 0; b < S; b++) {
          const x = b * sw; g.fillStyle = F.d; g.fillRect(x, YO, sw, YU - YO); g.fillStyle = patz[b] > 0 ? CK.mix(F.d, F.err, patz[b] * .4) : CK.mix(F.d, F.deep, .62); g.fillRect(x + 3, YO, sw - 6, YU - YO);
          if (an[b] > 0) { const h = H * .8 * (ruhig ? .5 : an[b]); g.fillStyle = CK.mix(F.deep, guete[b] ? F.b : F.a, .25 + an[b] * .6); g.fillRect(x + 3, LIN - h, sw - 6, h); }
        }
        g.fillStyle = CK.mix(F.deep, F.ink, .16); for (let s = Math.ceil(sl); s * SCHLAG < jetzt + K.flug; s++) { const d = s % 4 ? 2 : 5; g.fillRect(3, Y((s * SCHLAG - jetzt) / K.flug) - d / 2, LW - 6, d); }
        // Schlaglinie: wird im Takt dicker
        const dick = 6 + puls * 4; g.fillStyle = '#FFFFFF'; g.fillRect(-10, LIN - dick / 2, LW + 20, dick);
        // Verpasste Balken bleiben als leerer Umriss
        for (const n of noten) {
          if (n.ok) continue; const q = (n.z - jetzt) / K.flug; if (q > 1.03) break; const y = Y(q), w = sw * .82, x = (n.b + .5) * sw - w / 2; if (y > YU + 20) continue;
          if (n.weg) { g.strokeStyle = F.err; g.lineWidth = 3; g.strokeRect(x + 2, y - 9, w - 4, 18); } else { N.platte(g, F.d, x - 5, y - 6, w - 2, 24, 4); N.platte(g, n.b % 3 ? F.a : F.fa, x - 1, y - 12, w - 2, 24, 4); g.fillStyle = '#FFFFFF'; g.fillRect(x + 6, y - 1.5, w - 12, 3); }
        }
        // Getroffene Balken bleiben kurz stehen, wo du sie erwischt hast: über der Linie war früh, darunter spät
        for (const t of treff) { const w = sw * .82, ho = 24 * (ruhig ? 1 : .5 + t.l * .5); g.globalAlpha = t.l; N.platte(g, t.p ? F.b : '#FFFFFF', (t.b + .5) * sw - w / 2, Y(-t.d / K.flug) - ho / 2, w, ho, 4); g.globalAlpha = 1; }
        N.strecke(V, 4, YO + 17, LW - 12, 6, stand(), rek);
        // Tasten unter der Linie; am Handy steht dort die Wertung
        const kh = Math.min(48, YU - LIN - 46), kb = sw - 14; if (kh > 14 && !N.isTouch()) for (let b = 0; b < S; b++) { const t = an[b] > .4 ? 5 : 0, x = (b + .5) * sw - kb / 2; g.fillStyle = CK.mix(F.d, F.bg, .5); g.fillRect(x, LIN + 26, kb, kh); g.fillStyle = an[b] > .4 ? F.b : F.deep; g.fillRect(x, LIN + 21 + t, kb, kh - 1); N.wort(g, an[b] > .4 ? F.bi : '#FFFFFF', TASTE[b], (b + .5) * sw, LIN + 21 + t + kh / 2, 27); }
        W.draw(V, 4, LW - 4, YO + 16);
        const breit = rb > 170, m = Math.min(rb * .5, 190); // Platz für Serie links und Messung rechts
        if (breit) {
          const y = LIN - 6, hb = Math.min(110, rb * .4); g.fillStyle = F.ink; g.fillRect(LW + m - hb, y, hb * 2, 6); g.fillRect(LW + m - 3, y - 58, 6, 64); N.wort(g, F.ink, T('früh', 'early'), LW + m - hb, y + 28, 21, 'left'); N.wort(g, F.ink, T('spät', 'late'), LW + m + hb, y + 28, 21, 'right');
          for (let i = Math.max(0, mess.length - 12); i < mess.length; i++) { const neu = i === mess.length - 1, h = neu ? 58 : 26; g.fillStyle = neu ? F.a : F.mitte; g.fillRect(LW + m + mess[i] / .17 * hb - (neu ? 5 : 2.5), y - h, neu ? 10 : 5, h); } if (mess.length) { N.wort(g, F.ink, msText(mess[mess.length - 1]), LW + m, y - 92, 42); }
        }
        else if (N.isTouch()) { // Handy: Messung unter der Wertung
          const M = LW / 2, y = LIN + 72, X = d => M + d / .17 * 95; g.fillStyle = CK.mix(F.d, '#FFFFFF', .45); g.fillRect(M - 95, y - 2, 190, 4); g.fillStyle = F.b; g.fillRect(X(-.05), y - 4, X(.05) - X(-.05), 8); N.wort(g, '#FFFFFF', T('früh', 'early'), M - 104, y, 17, 'right', F.d); N.wort(g, '#FFFFFF', T('spät', 'late'), M + 104, y, 17, 'left', F.d);
          for (let i = Math.max(0, mess.length - 12); i < mess.length; i++) { const neu = i === mess.length - 1; g.fillStyle = neu ? '#FFFFFF' : CK.mix(F.d, '#FFFFFF', .6); g.fillRect(X(mess[i]) - (neu ? 3 : 1.5), y - (neu ? 13 : 7), neu ? 6 : 3, neu ? 26 : 14); }
        }
        if (folge > 3) { const s = num(folge), gr = (breit ? Math.min(150, rb * .6) : 60) * (1 + W.puls * .14); breit ? N.wort(g, folge >= 20 ? F.b : F.ink, s, -m, LIN - H * .46, s.length > 2 ? gr * .72 : gr, 'center') : N.isTouch() || N.wort(g, F.ink, s, LW / 2, LIN - 150, gr, 'center', F.d); if (breit) N.wort(g, F.ink, T('in Folge', 'in a row'), -m, LIN - H * .46 + gr * .62, 24); }
        if (urteil && urteil.l > 0) { const wort = breit || urteil.d === undefined ? urteil.t : `${urteil.t}, ${msText(urteil.d)}`, gr = (breit ? 40 : 30) * (ruhig ? 1 : 1 + .35 * Math.max(0, (urteil.l - .8) / .2)); g.globalAlpha = Math.min(1, urteil.l * 3); const f = urteil.f === 'acc' ? F.b : urteil.f === 'err' ? F.err : F.ink; breit ? N.wort(g, f, urteil.t, -m, LIN - 14, Math.min(gr, rb * 1.5 / urteil.t.length), 'center', F.d) : N.wort(g, f, wort, LW / 2, N.isTouch() ? LIN + 34 : LIN - 74, gr, 'center', F.d); g.globalAlpha = 1; }
        if (jetzt < 0 && z === 'spiel') { const q = Math.ceil(-sl); if (q <= 3) N.wort(g, F.b, num(q), LW / 2, LH * .4, 190 * (1 + puls * .2), 'center', F.d); }
        W.drueber(V);
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { LW = V.pw > 900 ? (S === 2 ? 400 : 480) : S === 2 ? 340 : 400; LH = klemm(LW * V.ph / V.pw, 400, 620); V.fest(LW, LH); LIN = LH - 88; }; mass(V);
      const melde = () => { const n = noten.filter(n => !n.ok && !n.weg).slice(0, 2); N.daten(feld, { zustand: z, zeit: jetzt.toFixed(3), naechste: n[0] ? n[0].z.toFixed(3) : '', bahn: n[0] ? n[0].b : '', punkte: stand() }); };
      const sag = (t, f, d) => { urteil = { t, f, d, l: 1 }; };
      const zeig = () => { set('p', num(stand())); set('k', num(folge)); set('g', erl ? num(w / erl * 100) + ' %' : '–'); };
      const schlag = b => {
        if (z !== 'spiel' || b < 0 || b >= S) return; an[b] = 1; guete[b] = 0; const t = (performance.now() - t0) / 1000; let n = null; for (const q of noten) { if (q.ok || q.weg || q.b !== b) continue; if (q.z > t + .17) break; if (Math.abs(q.z - t) <= .17) { n = q; break; } }
        if (!n) { N.ton(130, .06, 'triangle', .2, 90); return; }
        const d = t - n.z, a = Math.abs(d); n.ok = true; erl++; versatz.push(d); mess.push(d); if (mess.length > 24) mess.shift(); folge++; maxF = Math.max(maxF, folge); { const F = N.satz(), x = (b + .5) * LW / S, p = a <= .05; guete[b] = p ? 1 : 0; W.stoss(); W.ruck(p ? 2.4 : 1); W.ring(x, LIN, LW / S * (p ? .62 : .42), p ? F.b : '#FFFFFF', p ? 20 : 10, .26); W.splitter(x, LIN, p ? 12 : 5, .85, F.a, p ? F.b : F.a, '#FFFFFF', 700, 200); if (folge % 25 === 0) W.ruf(LW / 2, LIN - 130, num(folge) + T(' in Folge', ' in a row'), 44, F.b); } CK.hitze?.gut(a <= .05 ? 1.2 : .8); N.ton(HZ(n.h) * 2, .3, 'triangle', .3); N.ton(HZ(n.h) * 4, .12, 'sine', .1); N.ton(150, .07, 'sine', .25, 70);
        if (a <= .05) { w += 1; zahl[0]++; sag(T('Perfekt', 'Perfect'), 'acc', d); } else if (a <= .1) { w += .7; zahl[1]++; sag(T('Gut', 'Good'), 'ink', d); } else { w += .35; zahl[2]++; sag(d < 0 ? T('Etwas früh', 'A bit early') : T('Etwas spät', 'A bit late'), 'mute', d); }
        treff.push({ b, d, l: 1, p: a <= .05 }); drueber(stand()); zeig(); melde();
      };
      // Begleitung wird in Sechzehnteln kurz im Voraus an die Audio-Uhr gegeben, damit sie nicht wackelt.
      const klang = (s, wann) => {
        const q = ((s % 16) + 16) % 16, takt = Math.floor(s / 16), f = takt / TAKTE; wann = Math.max(0, wann);
        if (s < 0) { if (q % 4 === 0) N.ton(q ? 660 : 880, .06, 'triangle', .22, 0, wann); return; } if (takt >= TAKTE) return; const ak = AK[takt % 4];
        if (q % 8 === 0 || (f > .5 && q === 10)) N.ton(120, .2, 'sine', .55, 42, wann); if (q % 8 === 4) N.puff(.12, .16, 3800, wann); if (f > .2 && q % 4 === 2) N.puff(.035, .07, 9000, wann); if (f > .6 && q % 2 === 1) N.puff(.02, .035, 9000, wann);
        if (q === 0 || q === 6 || q === 8 || (f > .4 && q === 14)) N.ton(HZ(ak) / 2, .22, 'triangle', .3, 0, wann); if (f > .25 && q % 8 === 0) for (const h of [ak, ak + (ak === 3 ? 4 : 3), ak + 7]) N.ton(HZ(h), .55, 'sine', .055, 0, wann);
      };
      // Verteilung aller Treffer in 17 Säulen zu 20 ms, die mittlere liegt genau auf dem Schlag
      const verteilung = () => {
        const l = Array(17).fill(0); for (const d of versatz) l[klemm(Math.floor((d + .17) / .02), 0, 16)]++; const max = Math.max(...l);
        return CK.h(`<div class="tk-streu"><div role="img" aria-label="${T('Verteilung deiner Treffer von früh bis spät', 'Spread of your hits from early to late')}">${l.map((n, i) => `<i${Math.abs(i - 8) <= 2 ? ' class="p"' : ''} style="height:${n ? Math.max(6, n / max * 100).toFixed(1) : 0}%"></i>`).join('')}</div><p><span>${T('früh', 'early')}</span><span>${T('auf dem Schlag', 'on the beat')}</span><span>${T('spät', 'late')}</span></p></div>`);
      };
      const fertig = () => {
        z = 'ende'; melde(); const nT = versatz.length, m = nT ? versatz.reduce((a, b) => a + b, 0) / nT * 1000 : 0, streu = nT ? Math.sqrt(versatz.reduce((a, d) => a + (d * 1000 - m) ** 2, 0) / nT) : 0, voll = zahl[3] === 0, ungenau = zahl[1] * .3 + zahl[2] * .65;
        const note = [!nT ? T('Kein Balken getroffen.', 'No bar hit.') : voll ? T('Kein einziger Balken verpasst.', 'You did not miss a single bar.') : zahl[3] >= ungenau ? T('Am meisten Punkte haben verpasste Balken gekostet.', 'Missed bars cost you the most points.') : T('Am meisten Punkte hat Ungenauigkeit gekostet.', 'Imprecise hits cost you the most points.'),
          nT > 7 && Math.abs(m) >= 20 ? m < 0 ? T('Du bist meist zu früh, warte einen Moment länger.', 'You tend to be early, wait a moment longer.') : T('Du bist meist zu spät, tippe einen Moment eher.', 'You tend to be late, tap a moment sooner.') : ''].filter(Boolean).join(' ');
        ctx.finish({ score: stand(), note, extra: nT > 7 ? verteilung() : undefined, facts: [[T('Perfekt', 'Perfect'), `${num(zahl[0])}/${num(A)}`], [T('Längste Folge', 'Longest streak'), num(maxF)], [T('Verpasst', 'Missed'), num(zahl[3])], [m < 0 ? T('Im Schnitt zu früh', 'Early on average') : T('Im Schnitt zu spät', 'Late on average'), num(Math.abs(m)) + ' ms'], [T('Streuung', 'Spread'), nT > 1 ? '± ' + num(streu) + ' ms' : '–']] });
      };
      const schritt = (dt, uhr) => {
        const n = performance.now(), t = dt / 1000; if (n - letzt > 400) t0 += n - letzt; letzt = n; jetzt = (n - t0) / 1000; for (let b = 0; b < S; b++) an[b] = Math.max(0, an[b] - t * 6); if (urteil) urteil.l -= t * 2; for (const q of treff) q.l -= t * 4; while (treff[0] && treff[0].l <= 0) treff.shift(); for (let b = 0; b < S; b++) patz[b] = Math.max(0, patz[b] - t * 3);
        W.step(t); let lat = 0; try { const a = N.audio(); lat = a ? Math.min(.15, a.outputLatency || a.baseLatency || 0) : 0; } catch { }
        while (naechst * SCHLAG / 4 < jetzt + .14 + lat) { klang(naechst, naechst * SCHLAG / 4 - jetzt - lat); naechst++; }
        for (const q of noten) { if (q.z > jetzt - .17) break; if (!q.ok && !q.weg) { q.weg = true; erl++; zahl[3]++; patz[q.b] = 1; W.ruck(folge > 9 ? 7 : 3); if (folge > 9) W.splitter((q.b + .5) * LW / S, LIN, 16, .9, N.satz().err, N.satz().deep, '#FFFFFF'); folge = 0; sag(T('Verpasst', 'Missed'), 'err'); zeig(); } }
        melde(); zeichne(V); if (jetzt > LEN + .4) { fertig(); return false; }
      };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_TAKT, text: N.isTouch() ? T('Tippe auf die Bahn, wenn der Balken die Linie erreicht. Mit Ton geht es leichter.', 'Tap the lane when the bar reaches the line. It is easier with sound on.') : T(`Tasten ${TASTE.join(' ')} oder klicken, wenn der Balken die Linie erreicht. Mit Ton geht es leichter.`, `Press ${TASTE.join(' ')} or click when the bar reaches the line. It is easier with sound on.`), fn() {
        z = 'spiel'; letzt = performance.now(); t0 = letzt + VOR * 1000; ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (e.button) return; const r = feld.getBoundingClientRect(); schlag(klemm(Math.floor((e.clientX - r.left - V.ox) / V.s / (LW / S)), 0, S - 1)); });
        const PF = S === 2 ? { ArrowLeft: 0, ArrowRight: 1 } : { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
        ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; const b = PF[e.key] ?? TASTE.indexOf(e.key.toUpperCase()); if (b >= 0) { e.preventDefault(); if (!e.repeat) schlag(b); } else if (e.key === ' ') e.preventDefault(); });
      } });
    }
  });

  CK.css(`.tk-streu{display:grid;gap:8px}.tk-streu>div{display:flex;align-items:flex-end;gap:4px;height:92px;border-bottom:4px solid var(--ink);transform:skewX(var(--s));margin-inline:8px}.tk-streu i{flex:1;background:var(--mute)}.tk-streu i.p{background:var(--acct)}.tk-streu p{display:flex;justify-content:space-between;margin:0;font:italic 800 15px/1 var(--ui)}`);

  /* ================= Ausweichen ================= */
  const I_ASCHE = '<circle cx="24" cy="35" r="5"/><circle cx="24" cy="35" r="10"/><path d="M7 5l9 3-6 6zM41 5l-9 3 6 6zM24 18l-4-9h8z"/>';
  CK.game({
    id: 'asche', key: '', name: T('Ausweichen', 'Dodge'), group: 'reflex', desc: T('Zwischen den Splittern durchkommen', 'Thread your way between shards'), scoreLabel: T('Punkte', 'Points'),
    how: T('Weich den spitzen Splittern aus und sammle die Kugeln. Nur dein Kern zählt als Treffer, knapp vorbei gibt Extrapunkte. Es kommen immer mehr und schneller.', 'Dodge the pointed shards and collect the orbs. Only your core counts as a hit, near misses give extra points. More and more come, faster and faster.'),
    icon: I_ASCHE, isNew: true, quick: true, tags: ['action', 'ausweichen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(700, 550, 420), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 105, p: 1.75, h: 3, s: 45 }, mittel: { v: 135, p: 1.4, h: 3, s: 36 }, schwer: { v: 170, p: 1.15, h: 2, s: 30 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['s', num(0, 1) + ' s', T('überlebt', 'survived')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Punkt mit Maus, Finger oder Pfeiltasten bewegen', 'Move with mouse, finger or arrow keys')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), W = N.wucht(ctx), spur = Array.from({ length: 12 }, () => ({ x: 0, y: 0 })), rek = N.best(ctx), drueber = N.rekord(ctx, () => { W.ring(x, y, 80, '#FFFFFF', 22); W.ruf(x, Math.max(50, y - 46), N.ueber(), 26, N.satz().a); }); let akt = 0, taeter = null, ruheAb = 0, ruhe = 0, spurZ = 0, z = 'start', zeit = 0, x, y, zx, zy, leben = K.h, schutz = 0, kugeln = [], warn = [], tropfen = null, naechst = .9, letzt = -1, extra = 0, knapp = 0, tr = 0, ruck = 0, LW, LH, tasten = new Set(), folge = 0, tropfZeit = 1.5, tonZ = 0;
      const R = 11, HIT = 7, f = () => 1 + zeit / K.s, tempo = () => K.v * Math.min(2.1, .9 + .35 * f());
      const kugel = (kx, ky, w, v, r = 8) => { if (kugeln.length < 160) kugeln.push({ m: akt, x: kx, y: ky, vx: Math.cos(w) * v, vy: Math.sin(w) * v, r, a: Math.random() * 6 }); };
      // Angriffe: jeder kündigt sich an, jeder lässt eine Lücke.
      const MUSTER = [
        () => { const n = Math.round(4 + f() * 2.5), v = tempo(); for (let i = 0; i < n; i++) warn.push({ t: .5 + i * .09, art: 'o', x: zw(14, LW - 14), fn(w) { kugel(w.x, -10, Math.PI / 2, v * 1.25, 8); } }); },
        () => { let sx, sy; do { sx = zw(50, LW - 50); sy = zw(50, LH * .6); } while (Math.hypot(sx - x, sy - y) < 130); const n = Math.min(20, Math.round(9 + f() * 2)), o = zw(0, 6), v = tempo(); warn.push({ t: .85, art: 'k', x: sx, y: sy, fn() { for (let i = 0; i < n; i++) kugel(sx, sy, o + i / n * Math.PI * 2, v, 8); } }); },
        () => { const li = CK.rand() < .5, v = tempo() * 1.1, sx = li ? -10 : LW + 10, sy = zw(40, LH * .7); for (let k = 0; k < 3; k++) warn.push({ t: .7 + k * .28, art: k ? '' : 's', x: li ? 12 : LW - 12, y: sy, fn() { const w = Math.atan2(y - sy, x - sx); for (const d of f() > 1.7 ? [-.22, 0, .22] : [0]) kugel(sx, sy, w + d, v * 1.15, 9); } }); },
        () => { const lu = zw(LW * .15, LW * .85), br = Math.max(68, 100 - f() * 8), v = tempo() * .85; for (let kx = 9; kx < LW; kx += 21) if (Math.abs(kx - lu) > br / 2) warn.push({ t: .75, art: 'o', x: kx, fn(w) { kugel(w.x, -10, Math.PI / 2, v, 9); } }); },
        () => { const sx = zw(LW * .3, LW * .7), n = Math.round(12 + f() * 5), v = tempo() * .95, r = CK.pick([-1, 1]), o = zw(0, 3); warn.push({ t: .8, art: 'k', x: sx, y: 26, fn() { } }); for (let i = 0; i < n; i++) warn.push({ t: .8 + i * .075, art: '', fn() { const w = Math.PI / 2 + Math.sin(o + i * .38 * r) * 1.15; kugel(sx, 26, w, v, 7); } }); }
      ];
      // Was zuletzt getroffen hat und woran man es kommen sieht, in der Reihenfolge der Angriffe
      const SCHULD = [
        [T('Splitter von oben', 'Shard from above'), T('Der Keil am Rand zeigt vorher, wo er fällt.', 'The wedge at the edge shows where it will fall.')],
        [T('Splitter aus dem Ring', 'Shard from the ring'), T('Weiter weg sind die Lücken größer.', 'The gaps are wider further away.')],
        [T('Gezielter Splitter', 'Aimed shard'), T('Er fliegt dorthin, wo du beim Abschuss bist.', 'It flies to where you are when it is fired.')],
        [T('Splitterwand', 'Wall of shards'), T('Die Lücke ist dort, wo am Rand kein Keil steht.', 'The gap is where there is no wedge at the edge.')],
        [T('Splitter aus dem Fächer', 'Shard from the fan'), T('Der Strahl schwenkt hin und her.', 'The stream sweeps from side to side.')]
      ];
      const dauer = (mx, b, ho) => { const g = V.g, S = N.satz(), gr = Math.min(b * .4, 120); N.wort(g, S.ink, num(zeit), mx, ho * .4, gr); N.wort(g, S.ink, T('Sekunden', 'seconds'), mx, ho * .4 + gr * .72, Math.min(24, b * .1)); };
      const stand = (mx, b, ho) => { const g = V.g, S = N.satz(), gr = Math.min(b * .36, 110), r = Math.min(b * .07, 16); if (folge > 1) { N.wort(g, S.a, '×' + num(folge), mx, ho * .4, gr * (1 + W.puls * .25), 'center', S.d); N.wort(g, S.ink, T('Kugeln', 'orbs'), mx, ho * .4 + gr * .74, Math.min(24, b * .1)); } for (let i = 0; i < K.h; i++) { const X = mx + (i - (K.h - 1) / 2) * r * 3.4, Y = ho * .82; if (i < leben) { N.scheibe(g, S.ink, X, Y, r * 1.35); N.scheibe(g, S.a, X, Y, r * .6); } else N.kranz(g, N.leise(), X, Y, r * 1.1, 5); } };
      const splitter = (g, k, d) => { const v = Math.hypot(k.vx, k.vy) || 1, r = k.r + d, a = k.vx / v * r, b = k.vy / v * r; g.moveTo(k.x + a * 1.45, k.y + b * 1.45); g.lineTo(k.x - a * .55 - b * .95, k.y - b * .55 + a * .95); g.lineTo(k.x - a * 1.1, k.y - b * 1.1); g.lineTo(k.x - a * .55 + b * .95, k.y - b * .55 - a * .95); g.closePath(); };
      const zeichne = V => {
        const g = V.g, S = N.satz(), hart = S.k === S.d ? S.d : S.ink; N.grund(V, W.t, 1 + zeit / 20); V.welt(); g.translate(W.dx, W.dy);
        if (V.ox < 130 && V.oy < 130 && folge > 1) N.wort(g, S.deep, '×' + num(folge), LW / 2, LH * .5, 150 * (1 + W.puls * .12));
        // Ankündigungen: Keil am Rand oder ein Ring, der sich zuzieht
        for (const w of warn) { if (!w.art) continue; const q = klemm(1 - w.t / .85, 0, 1), f = CK.mix(S.deep, hart, .35 + q * .65); if (w.art === 'o') N.dreieck(g, f, w.x - 9, 0, w.x + 9, 0, w.x, 8 + 20 * q); else { N.kranz(g, f, w.x, w.y, 8 + w.t * 46, 5); N.scheibe(g, f, w.x, w.y, 5 + q * 4); } }
        if (tropfen) { const q = tropfen, r = ctx.reduced ? 10 : 10 + Math.sin(W.t * 8) * 1.2; N.scheibe(g, S.d, q.x, q.y, r + 2.5); N.scheibe(g, '#FFFFFF', q.x, q.y, r); g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.beginPath(); g.arc(q.x, q.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * klemm(q.l / 5, 0, 1)); g.stroke(); }
        // Spur
        if (z !== 'ende' && !ctx.reduced) for (let i = 0; i < spur.length; i++) N.scheibe(g, S.deep, spur[i].x, spur[i].y, (R + 4) * (i + 1) / spur.length);
        // Splitter zeigen in ihre Flugrichtung: dunkler Rand, kräftiger Kern
        g.fillStyle = S.d; g.beginPath(); for (const k of kugeln) splitter(g, k, 2.6); g.fill(); g.fillStyle = S.a; g.beginPath(); for (const k of kugeln) splitter(g, k, -.6); g.fill();
        // Du: der helle Kern zählt, die Fläche darum zeigt, was knapp vorbei ist
        if (z !== 'ende') { const aus = schutz > 0 && !ctx.reduced && Math.sin(W.t * 34) > 0; N.scheibe(g, aus ? S.deep : S.ink, x, y, R + 5); if (schutz > 0) N.kranz(g, schutz > 1.2 ? S.err : S.a, x, y, R + 8, 4); N.scheibe(g, S.ink === '#FFFFFF' ? S.d : '#FFFFFF', x, y, HIT + 1); N.scheibe(g, S.ink === '#FFFFFF' ? S.b : S.a, x, y, HIT - 2); }
        if (ruck > 0) N.kranz(g, '#FFFFFF', x, y, 90 * (1 - ruck * .5), 26 * ruck); // so weit hat der Treffer die Splitter weggeräumt
        if (taeter) { g.fillStyle = S.d; g.beginPath(); splitter(g, taeter, 6); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); splitter(g, taeter, 2); g.fill(); N.scheibe(g, S.d, x, y, 7); N.scheibe(g, S.err, x, y, 4.5); }
        if (z !== 'start') N.strecke(V, 6, LH - 8, LW - 14, 5, punkte(), rek);
        W.draw(V, 6, LW - 6, 4); N.fluegel(V, dauer, stand); if (V.oy > 1) { V.los(); g.fillStyle = S.k; g.fillRect(0, V.oy - 8, V.pw, 8); g.fillRect(0, V.ph - V.oy, V.pw, 8); } W.drueber(V);
      };
      const mass = V => { const a = LW, b = LH; V.flaeche(150000, .78, 1.6); LW = V.lw; LH = V.lh; if (a) { x *= LW / a; y *= LH / b; zx = x; zy = y; } else { x = zx = LW / 2; y = zy = LH * .75; } };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const punkte = () => Math.floor(zeit * 10) + extra, melde = () => N.daten(feld, { zustand: z, x: (x / LW).toFixed(3), y: (y / LH).toFixed(3), leben, kugeln: kugeln.length, tropfen: tropfen ? `${(tropfen.x / LW).toFixed(3)},${(tropfen.y / LH).toFixed(3)}` : '', punkte: punkte() });
      const schritt = dt => {
        const t = dt / 1000; ruck = Math.max(0, ruck - t * 3); W.step(t); if ((spurZ -= t) <= 0) { spurZ = .018; const q = spur.shift(); q.x = x; q.y = y; spur.push(q); }
        if (z === 'spiel') {
          zeit += t; schutz -= t; tonZ -= t; naechst -= t; const an = (...k) => k.some(q => tasten.has(q)), dx = (an('ArrowRight', 'd') ? 1 : 0) - (an('ArrowLeft', 'a') ? 1 : 0), dy = (an('ArrowDown', 's') ? 1 : 0) - (an('ArrowUp', 'w') ? 1 : 0);
          if (dx || dy) { const l = Math.hypot(dx, dy); zx = klemm(x + dx / l * 270 * t, R, LW - R); zy = klemm(y + dy / l * 270 * t, R + 4, LH - R); x = zx; y = zy; } else { const ex = zx - x, ey = zy - y, d = Math.hypot(ex, ey), s = Math.min(d, 720 * t); if (d > .1) { x += ex / d * s; y += ey / d * s; } }
          if (naechst <= 0) { const frei = zeit < 6 ? 2 : zeit < 14 ? 4 : 5; let i; do i = CK.rnd(0, frei - 1); while (i === letzt); letzt = i; const n = warn.length; MUSTER[i](); for (const w of warn.slice(n)) w.m = i; naechst = K.p * Math.max(.5, 1.12 - .16 * f()); }
          for (const w of warn) { w.t -= t; if (w.t <= 0) { akt = w.m; w.fn(w); w.weg = true; if (w.art && tonZ <= 0) { tonZ = .12; N.ton(170, .12, 'square', .07, 80); } } } warn = warn.filter(w => !w.weg);
          for (const k of kugeln) {
            k.x += k.vx * t; k.y += k.vy * t; const d = Math.hypot(k.x - x, k.y - y) - k.r * .8 - HIT;
            if (d < 0 && schutz <= 0) { k.weg = true; leben--; ruhe = Math.max(ruhe, zeit - ruheAb); ruheAb = zeit; N.hop(ctx, 'h', 3); if (!leben) taeter = k; schutz = 1.6; folge = 0; ruck = 1; set('h', leben); { const S = N.satz(); W.ruck(leben ? 14 : 20); W.blitz(S.d, .55); W.splitter(x, y, leben ? 24 : 56, leben ? 1 : 1.2, S.ink, S.a, '#FFFFFF', 300); if (leben) W.ruf(x, y - 34, leben === 1 ? T('Letztes Leben', 'Last life') : T(`Noch ${leben} Leben`, `${leben} lives left`), 26); else W.schluss(SCHULD[k.m][0]); } CK.sound('error'); N.puff(.4, .45, 900); for (const q of kugeln) if (Math.hypot(q.x - x, q.y - y) < 90) q.weg = true; if (!leben) { ende(); break; } }
            else if (d < 11 && !k.nah && schutz <= 0) { k.nah = true; knapp++; W.ring(x, y, 30, '#FFFFFF', 7, .2); CK.hitze?.gut(.5); extra += 3; W.ruf(k.x, k.y - 14, '+3', 18); W.splitter(k.x, k.y, 3, .4, '#FFFFFF', N.satz().a); N.ton(1200, .04, 'sine', .1); }
          }
          kugeln = kugeln.filter(k => !k.weg && k.x > -40 && k.x < LW + 40 && k.y > -40 && k.y < LH + 40);
          if (tropfen) { tropfen.l -= t; if (Math.hypot(tropfen.x - x, tropfen.y - y) < 27) { folge++; tr++; const p = Math.min(50, 10 + folge * 5); extra += p; N.gut(folge + 2); W.stoss(); W.ruck(2); W.splitter(tropfen.x, tropfen.y, 14, .8, '#FFFFFF', N.satz().a, N.satz().d, 300); W.ring(tropfen.x, tropfen.y, 46, '#FFFFFF', 14); W.ruf(tropfen.x, tropfen.y - 20, '+' + p, 24 + Math.min(folge, 8) * 2); tropfen = null; tropfZeit = 1.1; } else if (tropfen.l <= 0) { tropfen = null; folge = 0; tropfZeit = .8; } }
          else if ((tropfZeit -= t) <= 0) { let q; do q = { x: zw(26, LW - 26), y: zw(LH * .22, LH - 26), l: 5 }; while (Math.hypot(q.x - x, q.y - y) < 110); tropfen = q; }
          set('p', num(punkte())); set('s', num(zeit, 1) + ' s'); if (z === 'spiel') drueber(punkte());
        }
        melde(); zeichne(V);
      };
      const ende = () => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte(), note: T(`Letztes Leben: ${SCHULD[taeter.m][0]}. `, `Last life: ${SCHULD[taeter.m][0]}. `) + SCHULD[taeter.m][1], facts: [[T('Überlebt', 'Survived'), num(zeit, 1) + ' s'], [T('Kugeln', 'Orbs'), num(tr)], [T('Knapp vorbei', 'Near misses'), num(knapp)], [T('Längste Zeit ohne Treffer', 'Longest without a hit'), num(ruhe, 1) + ' s']] }), 850); };
      zeichne(V); melde();
      N.los(ctx, feld, { icon: I_ASCHE, text: T('Maus, Finger irgendwo auf dem Feld ziehen oder Pfeiltasten.', 'Move the mouse, drag a finger anywhere on the field, or use the arrow keys.'), fn() {
        z = 'spiel'; ctx.frame(schritt); let fi = null; const grenz = () => { zx = klemm(zx, R, LW - R); zy = klemm(zy, R + 4, LH - R); };
        ctx.on(document, 'pointermove', e => { const r = feld.getBoundingClientRect(); if (e.pointerType === 'mouse') { zx = (e.clientX - r.left - V.ox) / V.s; zy = (e.clientY - r.top - V.oy) / V.s; } else if (fi && e.isPrimary) { zx += (e.clientX - fi.x) / V.s * 1.35; zy += (e.clientY - fi.y) / V.s * 1.35; fi = { x: e.clientX, y: e.clientY }; } grenz(); });
        ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary) fi = { x: e.clientX, y: e.clientY }; }); for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, e => { if (e.isPrimary) fi = null; });
        const k = e => e.key.length === 1 ? e.key.toLowerCase() : e.key; ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; if (/^(Arrow|[wasdWASD]$| $)/.test(e.key)) { e.preventDefault(); tasten.add(k(e)); } }); ctx.on(document, 'keyup', e => tasten.delete(k(e))); ctx.on(window, 'blur', () => tasten.clear());
      } });
    }
  });

  /* ================= Schleuse ================= */
  const I_TOR = '<path d="M8 4v40M40 4v40"/><circle cx="24" cy="24" r="8"/><path d="M2 24h3M43 24h3"/>';
  // Form, Füllung und Ring sind ohne Farbe erkennbar; rot = hohl, gruen = gestreift, gelb = voll.
  const FORMEN = {
    krabbe: [T('Dreiecke', 'triangles'), '<path d="M0-46L44 32H-44z"/>'],
    frosch: [T('Quadrate', 'squares'), '<path d="M-36-36H36V36H-36z"/>'],
    vogel: [T('Kreise', 'circles'), '<circle r="40"/>']
  };
  const FUELL = { rot: [T('hohlen', 'hollow'), 0], gruen: [T('gestreiften', 'striped'), .5], gelb: [T('vollen', 'solid'), 1] };
  CK.css(`
  .g-torwache .nx-feld{display:flex;flex-direction:column;min-height:400px;touch-action:manipulation;cursor:pointer}
  .g-torwache .regel{position:relative;z-index:2;padding:12px 20px;min-height:84px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 14px;text-align:center;background:var(--dunkel);color:#fff;font:italic 900 clamp(22px,2.9vw,40px)/1.05 var(--ui);font-stretch:108%;letter-spacing:-.02em;border-top:3px solid #ffffff2b}
  .g-torwache .regel b{background:var(--acc);color:var(--acci);padding:7px 20px;font-weight:900;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
  .g-torwache .tor{position:relative;flex:1;min-height:270px;overflow:hidden}
  .g-torwache .tor::before{content:"";position:absolute;inset:0 calc(50% - min(230px,31vw));background:var(--deep)}
  .g-torwache .wand{position:absolute;top:0;bottom:0;width:min(60%,330px);background:var(--dunkel);will-change:transform}
  html:is([data-set=obsidian],[data-set=krakatau]) .g-torwache .wand{background:var(--line)}
  .g-torwache .wand svg{position:absolute;top:0;right:0;width:42px;height:100%;background:var(--acc)}.g-torwache .wand path{fill:var(--dunkel)}
  .g-torwache .wand:first-of-type{right:50%}.g-torwache .wand+.wand{left:50%;scale:-1 1}
  .g-torwache .gast{position:absolute;inset:0 0 26px;margin:auto;height:min(68%,300px);aspect-ratio:1}
  .g-torwache .gast svg{width:100%;height:100%;overflow:visible;display:block}
  .g-torwache .gast .koerper{stroke:var(--ink);stroke-width:12;stroke-linejoin:miter;fill:none}.g-torwache .gast .gelb{fill:var(--acc)}.g-torwache .gast .gruen{fill:url(#nx-streif)}.g-torwache #nx-streif rect{fill:var(--acc)}.g-torwache .gast .ring{stroke:var(--ink);stroke-width:8;fill:none}
  .g-torwache .serie{position:absolute;right:70px;top:50%;translate:0 -50%;color:#fff;font:italic 900 clamp(60px,8vw,118px)/1 var(--ui);font-stretch:108%;letter-spacing:-.05em;pointer-events:none}.g-torwache .serie:is(:empty,.frei){display:none}
  .g-torwache .urteil{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);max-width:94%;white-space:nowrap;text-align:center;font:italic 900 clamp(22px,2.6vw,36px)/1.1 var(--ui);font-stretch:108%;color:#fff;background:var(--dunkel);padding:10px 26px;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);pointer-events:none}
  .g-torwache .urteil:empty{display:none}.g-torwache .urteil[data-ton=acc]{background:var(--acc);color:var(--acci)}.g-torwache .urteil[data-ton=err]{background:#fff;color:#120A08}
  .g-torwache .rot{position:absolute;inset:0;background:var(--dunkel);opacity:0;pointer-events:none}
  .g-torwache .wand.los{transition:transform .07s ease-in}
  .g-torwache .rek{position:absolute;inset:0 0 auto;height:8px;background:var(--dunkel);pointer-events:none}.g-torwache .rek i{display:block;height:100%;background:var(--acc);transform:scaleX(0);transform-origin:left;transition:transform .16s}.g-torwache .rek span{position:absolute;right:0;top:8px;padding:6px 18px 7px 24px;background:var(--dunkel);color:#fff;font:italic 800 16px/1 var(--ui);clip-path:polygon(9px 0,100% 0,100% 100%,0 100%)}.g-torwache .rek.neu span{background:var(--acc);color:var(--acci)}
  @media(max-width:700px){.g-torwache .serie{display:none}.g-torwache .serie.frei:not(:empty){display:block;right:auto;left:50%;top:14px;translate:-50% 0;font-size:54px;color:var(--ink)}.g-torwache .wand svg{width:26px}}
  @media(max-height:480px){.g-torwache .regel{min-height:44px;padding:4px 16px;font-size:20px}.g-torwache .urteil{bottom:4px;padding:6px 18px;font-size:19px}}`);
  const STREIF = n => `<svg aria-hidden="true"><defs><pattern id="nx-warn${n}" width="42" height="60" patternUnits="userSpaceOnUse"><path d="M0 30L42 0V30L0 60z"/></pattern></defs><rect width="100%" height="100%" fill="url(#nx-warn${n})"/></svg>`;
  CK.game({
    id: 'torwache', key: '', name: T('Schleuse', 'Gate'), group: 'reflex', desc: T('Durchlassen oder stillhalten', 'Let it through or hold still'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tippe schnell, wenn die Form nach der Regel durch darf. Sonst nichts tun, bis die Schleuse zu ist. Die Regel wechselt zweimal.', 'Tap fast if the shape may pass under the rule. Otherwise do nothing until the gate has closed. The rule changes twice.'),
    icon: I_TOR, isNew: true, quick: true, tags: ['reaktion', 'konzentration'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(500, 480, 450), unit: T('Punkte', 'points'), limit: [0, 720],
    mount(ctx) {
      const K = { leicht: { a: 1150, b: 850 }, mittel: { a: 950, b: 640 }, schwer: { a: 780, b: 520 } }[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', best = N.best(ctx), PRO = 12, JA = 8, RUNDEN = 3, arten = Object.keys(FORMEN), felle = Object.keys(FUELL);
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('richtig in Folge', 'correct in a row')], ['n', `1/${PRO * RUNDEN}`, T('Form', 'Shape')]]) + `<div class="nx-feld"><div class="regel" aria-live="polite"></div><div class="tor"><div class="gast"></div><i class="wand">${STREIF(1)}<b class="serie" aria-hidden="true"></b></i><i class="wand">${STREIF(2)}</i><b class="serie frei" aria-hidden="true"></b><i class="rot"></i>${best ? `<div class="rek"><i></i><span>${T(`Rekord ${num(best)}`, `Best ${num(best)}`)}</span></div>` : ''}<div class="urteil"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), regel = $('.regel', feld), gast = $('.gast', feld), urt = $('.urteil', feld), tor = $('.tor', feld), serie = [...feld.querySelectorAll('.serie')], rot = $('.rot', feld), waende = [...feld.querySelectorAll('.wand')], set = N.setzer(ctx);
      // Die Wände laufen zu: r = Anteil der Zeit, der noch bleibt
      const spalt = r => { const e = gast.offsetWidth / 2 + 14, w = Math.max(24, Math.min(260, tor.clientWidth / 2 - e - 6)), x = e + w * Math.max(0, r); stell(x); };
      const stell = (x, los) => waende.forEach(w => { w.classList.toggle('los', !!los); w.style.transform = `translateX(${-x}px)`; });
      // Die Füllung ist auch ohne Farbe klar: leer, Streifen oder voll
      const bild = g => `<svg viewBox="-70 -70 140 140" aria-hidden="true"><defs><pattern id="nx-streif" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="8"/></pattern></defs><g class="koerper ${g.fell}">${FORMEN[g.art][1]}</g>${g.hut ? '<circle class="ring" r="65"/>' : ''}</svg>`;
      // Regeln: erst eine Form, dann eine Füllung, am Ende der Ring (auf Schwer als Ausnahme)
      const a1 = CK.pick(arten), f1 = CK.pick(felle), a2 = CK.pick(arten), f2 = CK.pick(felle.filter(x => x !== f1));
      const REGELN = [
        { t: T(`Alles durch, außer ${FORMEN[a1][0]}`, `Let everything through except ${FORMEN[a1][0]}`), nein: T(`${FORMEN[a1][0]} sperren`, `hold ${FORMEN[a1][0]}`), ok: g => g.art !== a1 },
        { t: T(`Alles durch, außer ${FUELL[f1][0].slice(0, -1)} Formen`, `Let everything through except ${FUELL[f1][0]} shapes`), nein: T(`${FUELL[f1][0].slice(0, -1)} Formen sperren`, `hold ${FUELL[f1][0]} shapes`), ok: g => g.fell !== f1 },
        schwer ? { t: T(`Keine ${FORMEN[a2][0]}, außer mit Ring`, `No ${FORMEN[a2][0]}, except with a ring`), nein: T(`${FORMEN[a2][0]} ohne Ring sperren`, `hold ${FORMEN[a2][0]} without a ring`), ok: g => g.hut || g.art !== a2 } : { t: T('Alles durch, außer Formen mit Ring', 'Let everything through except shapes with a ring'), nein: T('Formen mit Ring sperren', 'hold shapes with a ring'), ok: g => !g.hut }
      ];
      const alle = arten.flatMap(art => felle.flatMap(fell => [false, true].map(hut => ({ art, fell, hut }))));
      const plan = REGELN.map((r, i) => { const ja = alle.filter(r.ok), nein = alle.filter(g => !r.ok(g)), l = [...CK.shuffle(ja).slice(0, JA)]; while (l.length < JA) l.push(CK.pick(ja)); if (i === 2 && schwer) { l.splice(0, 3, ...CK.shuffle(ja.filter(g => g.art === a2))); } const n = CK.shuffle(nein).slice(0, PRO - JA); while (n.length < PRO - JA) n.push(CK.pick(nein)); return CK.shuffle([...l, ...n]); });
      let dauer = 0, runde = 0, nr = 0, z = 'start', da = null, t0 = 0, punkte = 0, folge = 0, maxF = 0, zeiten = [], falsch = 0, verpasst = 0, gesperrt = 0, eng = 0, fehler = [0, 0, 0], ab = null;
      const melde = () => N.daten(feld, { zustand: z, darf: da ? (REGELN[runde].ok(da) ? 1 : 0) : '', nr: runde * PRO + nr, punkte });
      const sag = (t, ton = '') => { urt.textContent = t; urt.dataset.ton = ton; };
      // Wucht: Splitter von der Form, die Bühne ruckt, bei Fehlern wird es kurz dunkel
      const ruck = k => N.anim(ctx, tor, [{ translate: `${-k}px ${k * .4}px` }, { translate: `${k * .8}px ${-k * .3}px` }, { translate: `${-k * .4}px 0` }, { translate: '0 0' }], 190);
      const reihe = () => { for (const e of serie) { e.textContent = folge > 1 ? '×' + folge : ''; if (folge > 1) N.anim(ctx, e, [{ scale: 1.35 }, { scale: 1 }], 170); } };
      const platz = (n, kraft) => { const S = N.satz(); CK.fx?.mitte(gast, { n, kraft, farben: [S.a, S.ink, '#FFFFFF'] }); };
      const zeigText = t => { const m = /^(.*?)\s((?:außer|except)\s.*)$/.exec(t); regel.replaceChildren(...(m ? [m[1] + ' ', Object.assign(document.createElement('b'), { textContent: m[2] })] : [t])); };
      const drueber = N.rekord(ctx, () => { const e = $('.rek', feld); e.classList.add('neu'); e.lastChild.textContent = N.ueber(); }), stand = () => { set('p', num(punkte)); drueber(punkte); const e = $('.rek i', feld); if (e) e.style.transform = `scaleX(${Math.min(1, punkte / best)})`; };
      const gut = p => { folge++; maxF = Math.max(maxF, folge); punkte += p; N.gut(folge); stand(); set('k', num(folge)); reihe(); };
      const schlecht = () => { fehler[runde]++; folge = 0; set('k', 0); reihe(); ruck(18); N.anim(ctx, rot, [{ opacity: .75 }, { opacity: 0 }], 300); CK.sound('error'); N.anim(ctx, gast, [{ opacity: 1 }, { opacity: .25 }], 160, { fill: 'forwards' }); };
      const zeigeRegel = () => {
        z = 'regel'; da = null; nr = 0; gast.innerHTML = ''; sag(runde ? T(`Letzte Regel: ${PRO - fehler[runde - 1]} von ${PRO} richtig`, `Last rule: ${PRO - fehler[runde - 1]} of ${PRO} correct`) : ''); spalt(1); zeigText(REGELN[runde].t); N.anim(ctx, regel, [{ translate: '-60px 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], 200); N.anim(ctx, tor, [{ opacity: .3 }, { opacity: 1 }], 200); CK.sound('unlock'); melde(); ctx.after(naechster, 2100);
      };
      const naechster = () => {
        if (nr >= PRO) { runde++; if (runde >= RUNDEN) return ende(); return zeigeRegel(); }
        da = plan[runde][nr]; z = 'gast'; urt.textContent = ''; gast.innerHTML = bild(da); N.anim(ctx, gast.firstElementChild, [{ scale: .6 }, { scale: 1 }], 90); set('n', `${runde * PRO + nr + 1}/${PRO * RUNDEN}`); for (const a of gast.getAnimations?.() || []) a.cancel(); spalt(1); N.ton(240, .05, 'triangle', .15); t0 = performance.now(); melde();
        const f = (runde * PRO + nr) / (PRO * RUNDEN - 1), ms = dauer = K.a + (K.b - K.a) * f; let l = t0; ab = ctx.frame(() => { const n = performance.now(); if (n - l > 400) t0 += n - l; l = n; /* verdeckter Tab: die Schleuse wartet */ const r = 1 - (performance.now() - t0) / ms; spalt(r); if (r <= 0) { zu(); return false; } });
      };
      const weiter = ms => { z = 'pause'; nr++; melde(); ctx.after(naechster, ms); };
      const zu = () => { if (z !== 'gast') return; if (REGELN[runde].ok(da)) { verpasst++; schlecht(); sag(T('Zu langsam, durfte durch', 'Too slow, it was allowed'), 'err'); weiter(420); } else { gut(15); gesperrt++; sag(T('Richtig gesperrt', 'Correctly held')); stell(0, true); ruck(7); platz(10, .8); weiter(300); } };
      const tippe = () => {
        if (z !== 'gast') return; ab && ab(); const ms = performance.now() - t0;
        if (REGELN[runde].ok(da)) { zeiten.push(ms); const p = 10 + Math.round(klemm((650 - ms) / 35, 0, 10)); const knapp = ms > dauer * .85; if (knapp) eng++; gut(p); sag(`+${p}, ${num(ms)} ms${knapp ? T(', gerade noch', ', just in time') : ''}`, 'acc'); ruck(3); platz(14 + Math.min(folge, 12), 1); N.anim(ctx, gast, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], 200, { fill: 'forwards', easing: 'ease-in' }); weiter(270); }
        else { falsch++; punkte = Math.max(0, punkte - 10); stand(); schlecht(); CK.fx.nein(regel); sag(T(`Falsch: ${REGELN[runde].nein}`, `Wrong: ${REGELN[runde].nein}`), 'err'); weiter(620); }
      };
      const ende = () => { z = 'ende'; da = null; melde(); const m = zeiten.length ? zeiten.reduce((a, b) => a + b, 0) / zeiten.length : 0; /* nie die Hand gerührt: Nichtstun gibt keine Punkte */ if (!zeiten.length) punkte = 0; const schlimm = fehler.indexOf(Math.max(...fehler));
        ctx.finish({ score: punkte, note: !zeiten.length ? T('Du hast keine Form durchgelassen, dann gibt es keine Punkte.', 'You let no shape through, so there are no points.') : !falsch && !verpasst ? T('Fehlerfrei.', 'Flawless.') : T(`Die meisten Fehler (${fehler[schlimm]}) bei der Regel „${REGELN[schlimm].t}“.`, `Most mistakes (${fehler[schlimm]}) under the rule “${REGELN[schlimm].t}”.`), facts: [[T('Reaktion im Schnitt', 'Average reaction'), m ? num(m) + ' ms' : '–'], [T('Schnellste', 'Fastest'), m ? num(Math.min(...zeiten)) + ' ms' : '–'], [T('Richtig gesperrt', 'Correctly held'), `${gesperrt}/${(PRO - JA) * RUNDEN}`], [T('Falsch durchgelassen', 'Wrongly let through'), num(falsch)], [T('Zu langsam', 'Too slow'), num(verpasst)], [T('Gerade noch durch', 'Just in time'), num(eng)], [T('Beste Folge', 'Best streak'), num(maxF)]] }); };
      spalt(1); melde();
      N.los(ctx, feld, { icon: I_TOR, text: T('Durchlassen: irgendwo tippen oder Leertaste. Sperren: nichts tun.', 'Let through: tap anywhere or press space. Hold: do nothing.'), fn() {
        zeigeRegel(); ctx.on(feld, 'pointerdown', e => { if (!e.button) tippe(); }); ctx.on(document, 'keydown', e => { if ((e.key !== ' ' && e.key !== 'Enter') || !tippTaste(e)) return; e.preventDefault(); if (!e.repeat) tippe(); });
      } });
    }
  });
}
