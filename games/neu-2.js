/* Neue Spiele 2: Absprung (lavasprung), Takt (takt), Ausweichen (asche), Schleuse (torwache). Braucht CK.neu aus neu-1.js.
   Eine Bildsprache für alle: Akzent = du oder etwas zum Sammeln, helle Spitzen = Gefahr. */
{
  const { T, num, $ } = CK, N = CK.neu, { klemm, zw } = N;
  N.punkt = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const flaeche = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const tippTaste = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  // Gedämpfte Feder um 0, nur fürs Auge: staucht und streckt die Figur, nie die Trefferzone
  const feder = () => { let v = 0; const f = { x: 0, stoss(k) { v += k; }, step(t) { v += (-420 * f.x - 24 * v) * t; f.x = klemm(f.x + v * t, -.32, .32); } }; return f; };
  // Eigener Rekord im Spielfeld: neu(p) meldet genau einmal, dass er überholt ist; leiste füllt sich bis dorthin
  const rekord = ctx => { const best = ctx.best() || 0; let ab = false; return {
    best, neu: p => !ab && best > 0 && p > best && (ab = true),
    leiste(V, x, y, b, p, yt, rand) { if (!best) return; const g = V.g, C = CK.farbe, h = 3 / V.s, f = C(p > best ? 'acc' : 'mute'); g.fillStyle = C('line'); g.fillRect(x, y, b, h); g.fillStyle = f; g.fillRect(x, y, b * klemm(p / best, 0, 1), h); V.text(T(`Rekord ${num(best)}`, `Best ${num(best)}`), x + b - 8 / V.s, yt, 14 / V.s, f, { al: 'right', w: 400, rand }); }
  }; };
  const REKORD = T('Neuer Rekord', 'New record'), rekTon = () => { N.ton(660, .1, 'triangle', .22); N.ton(990, .2, 'triangle', .22, 0, .09); };
  // Lebendiges Startbild, bis die Runde beginnt. Würfelt nur mit Math.random.
  const vorschau = (ctx, wartet, male) => { if (!ctx.reduced) ctx.frame(dt => wartet() && male(dt / 1000)); };
  CK.css(`:is(.g-takt,.g-asche) .nx-feld>.nx-los{background:color-mix(in srgb,var(--feld),transparent 30%)}.g-asche .nx-feld>.nx-los{background:color-mix(in srgb,var(--bg),transparent 30%)}
  .g-lavasprung .nx-feld>.nx-los{background:none;place-items:start center;padding-top:clamp(28px,9%,60px)}`);

  /* ================= Absprung ================= */
  const I_SPRUNG = '<path d="M4 38h12M32 38h12"/><path d="M8 26h12v12H8z"/><path d="M20 20C24 8 34 10 37 28" stroke-dasharray="3 4"/>';
  CK.game({
    id: 'lavasprung', key: '', name: T('Absprung', 'Leap'), group: 'reflex', desc: T('Über Lücken und Blöcke springen', 'Jump over gaps and blocks'), scoreLabel: T('Punkte', 'Points'),
    how: T('Dein Block läuft von allein. Tippe zum Springen, halte für höhere Sprünge, tippe in der Luft noch einmal. Kugeln in Folge zählen immer mehr, kantige Hindernisse kosten ein Leben.', 'Your block runs by itself. Tap to jump, hold to jump higher, tap again in mid-air. Orbs in a row count more and more, sharp-edged obstacles cost a life.'),
    icon: I_SPRUNG, isNew: true, tags: ['action', 'arcade'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(1100, 1000, 800), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v0: 200, v1: 390, d: 75, h: 3 }, mittel: { v0: 245, v1: 480, d: 60, h: 3 }, schwer: { v0: 300, v1: 560, d: 45, h: 2 } }[ctx.opts.stufe], G = 2300, VJ = 730, LUFT = 2 * VJ / G;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['m', '0 m', T('Strecke', 'Distance')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Lauf: Leertaste oder Tippen springt', 'Run: space or tap to jump')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), X = CK.fx.leinwand(), RE = rekord(ctx), fed = feder();
      const boden = [{ x: -300, b: 1000, y: 0 }], hind = [], obst = []; let z = 'start', dist = 0, zeit = 0, y = 0, vy = 0, spruenge = 0, amBoden = true, halt = false, leben = K.h, schutz = 0, punkte = 0, kette = 0, maxK = 0, fr = 0, vorab = 0, anzS = 0, knapp = 0, kugelN = 0, tiefN = 0, steinN = 0, rekX = null, grund = '', LW, LH, PX;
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
      let winkel = 0;
      const figur = () => LH - 87 - y; // Mitte des Blocks
      const zeichne = (V, dt = 0) => {
        const g = V.g, C = CK.farbe, px = 1 / V.s, gr = Math.max(14, 13 * px); V.leer(); V.welt();
        const XL = -V.ox / V.s, XR = LW - XL, YO = -V.oy / V.s, YU = LH + V.oy / V.s, B = LH - 74, sx = x => x - dist + PX;
        for (let m = Math.max(1, Math.ceil((dist - PX + XL) / 500)); sx(m * 500) < XR; m++) { g.fillStyle = C('line'); g.fillRect(sx(m * 500), YO, px, YU - YO); V.text(num(m * 20) + ' m', sx(m * 500) + 8, YO + 8 + gr / 2, gr, C('mute'), { al: 'left', w: 400 }); }
        // Rekordlinie: Hier wäre dein Rekord erreicht. Jede Kugel holt sie näher heran.
        if (rekX !== null && sx(rekX) < XR + 160) { g.fillStyle = C('ink'); g.fillRect(sx(rekX), YO, 2 * px, YU - YO); V.text(T(`Rekord ${num(RE.best)}`, `Best ${num(RE.best)}`), sx(rekX) + 8, YO + 8 + gr * 2, gr, C('ink'), { al: 'left' }); }
        // Boden: Fläche mit klarer Kante. Wo nichts ist, geht es nach unten.
        for (const b of boden) { const x = sx(b.x), o = B - b.y; if (x > XR + 9 || x + b.b < XL - 9) continue; g.fillStyle = C('case'); g.fillRect(x, o, b.b, YU - o + 1); g.fillStyle = C('mute'); g.fillRect(x, o, b.b, 3); }
        for (const h of hind) {
          g.fillStyle = C(h.schuld ? 'err' : 'ink'); const x = sx(h.x); if (x > XR + 40 || x < XL - 60) continue; const u = B - h.y;
          if (h.vogel) flaeche(g, x - 3, u - 12, x + h.b, u - 25, x + h.b * .7, u - 12, x + h.b, u + 1);
          else { const k = u - h.h, w = h.b / 2; flaeche(g, x, u, x, k + 18, x + w / 2, k, x + w, k + 18, x + w * 1.5, k, x + h.b, k + 18, x + h.b, u); }
        }
        for (const o of obst) { if (o.weg) continue; const x = sx(o.x); if (x < XR + 9 && x > XL - 20) N.punkt(g, x, B - o.y, 7, C('acc')); }
        // Du: ein Würfel, der sich in der Luft dreht. Nach einem Treffer ist er kurz nur ein Umriss.
        if (!amBoden && z !== 'ende') winkel += dt * 5.4; else { const ziel = Math.round(winkel / (Math.PI / 2)) * Math.PI / 2; winkel += (ziel - winkel) * Math.min(1, dt * 24); } if (ctx.reduced) winkel = 0;
        const st = ctx.reduced ? 1 : 1 + fed.x + (amBoden ? 0 : Math.min(.16, Math.abs(vy) / 4500));
        if (y > -200) { g.save(); g.translate(PX, B - y); g.scale(1 / st, st); g.translate(0, -13); g.rotate(winkel); if (schutz > 0) { V.rund(-11.5, -11.5, 23, 23, 4); g.lineWidth = 3; g.strokeStyle = C(schutz > 1.4 || z === 'ende' ? 'err' : 'acc'); g.stroke(); } else { V.rund(-13, -13, 26, 26, 5); g.fillStyle = C('acc'); g.fill(); } g.restore(); }
        F.draw(V); X.male(g, dt * 1000); if (grund) V.text(grund, LW / 2, LH * .22, 20, C('ink'), { rand: C('feld') });
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { V.flaeche(172000, 1.25, 2.1); LW = V.lw; LH = V.lh; PX = Math.min(120, LW * .2); }; mass(V); bau();
      const melde = () => {
        const v = tempo(), k = boden.find(b => dist < b.x + b.b), h = hind.find(q => !q.vogel && q.x + q.b > dist), a = k ? (k.x + k.b - dist) / v : 9, b = h ? (h.x - dist) / v : 9;
        N.daten(feld, { zustand: z, boden: amBoden ? 1 : 0, gefahr: Math.min(a, b).toFixed(2), art: b < a ? 'stein' : 'luecke', vy: Math.round(vy), leben, punkte });
      };
      const spring = () => {
        if (z !== 'spiel') return; if (!amBoden && spruenge > 1) { vorab = .12; return; }
        const zwei = !amBoden, b = !zwei && unter(dist); if (b && b.x + b.b + 8 - dist < tempo() * .05) eng(); fed.stoss(zwei ? 4 : 6); vy = zwei ? VJ * .86 : VJ; spruenge = zwei ? 2 : 1; amBoden = false; halt = true; anzS++; N.ton(zwei ? 420 : 300, .1, 'triangle', .2, zwei ? 620 : 440);
      };
      // Knapp vorbei oder im letzten Moment abgesprungen: kurzes Lob, keine Punkte
      const eng = () => { knapp++; X.ring(PX, figur(), 20, CK.farbe('ink')); F.text(PX, figur() - 34, T('Knapp', 'Close'), '', 15); N.ton(1200, .04, 'sine', .1); };
      const aua = (tief, h) => {
        if (z !== 'spiel') return; leben--; tief ? tiefN++ : steinN++; fed.stoss(-7); F.text(PX + 34, LH - 130 - Math.max(0, y), T('−1 Leben', '−1 life'), '', 15); set('h', leben); kette = 0; schutz = 1.7; CK.sound('error'); N.puff(.4, .4, tief ? 1600 : 700);
        if (leben <= 0) {
          z = 'ende'; melde(); if (h) h.schuld = true; grund = tief ? T('In die Lücke gefallen', 'Fell into the gap') : h.vogel ? T('Fliegendes Hindernis getroffen', 'Hit a flying obstacle') : T('Am Hindernis hängen geblieben', 'Caught on an obstacle');
          const note = `${grund}. ${T(`Verlorene Leben: ${tiefN} durch Lücken, ${steinN} durch Hindernisse.`, `Lives lost: ${tiefN} to gaps, ${steinN} to obstacles.`)}`, vmax = tempo();
          ctx.after(() => ctx.finish({ score: punkte, note, facts: [[T('Strecke', 'Distance'), num(dist / 25) + ' m'], [T('Kugeln', 'Orbs'), `${num(fr)}/${num(kugelN)}`], [T('Längste Kette', 'Longest chain'), num(maxK)], [T('Sprünge', 'Jumps'), num(anzS)], [T('Knapp vorbei', 'Close calls'), num(knapp)], [T('Höchsttempo', 'Top speed'), num(vmax / 25 * 3.6) + ' km/h']] }), 900);
        }
      };
      let extra = 0;
      const schritt = dt => {
        const t = dt / 1000; zeit += t; schutz -= t; vorab -= t; F.step(t); fed.step(t);
        if (z === 'spiel') {
          dist += tempo() * t; bau(); if (!halt && vy > 260) vy = Math.max(260, vy - 5200 * t); const yAlt = y;
          if (!amBoden) { vy -= G * t; y += vy * t; }
          const b = unter(dist);
          if (amBoden && (!b || Math.abs(b.y - y) > 2)) { if (b && b.y > y && b.y - y < 14) y = b.y; else { amBoden = false; spruenge = 1; vy = 0; } }
          else if (!amBoden && b && vy <= 0 && yAlt >= b.y - 14 && y <= b.y) { fed.stoss(Math.max(-8, vy / 110)); if (vy < -300) N.ton(110, .05, 'sine', .12, 70); y = b.y; vy = 0; amBoden = true; spruenge = 0; if (vorab > 0) spring(); }
          if (y < -46) { aua(true); if (z === 'spiel') { y = -40; vy = 980; spruenge = 1; amBoden = false; halt = true; } }
          if (schutz <= 0) for (const h of hind) if (h.x < dist + 20 && h.x + h.b > dist - 12 && y < h.y + h.h - 5 && y + 24 > h.y) { aua(false, h); break; }
          // geringster Abstand je Hindernis; negativ heißt berührt
          for (const h of hind) if (h.x < dist + 20 && h.x + h.b > dist - 12) h.min = Math.min(h.min ?? 99, y >= h.y + h.h - 5 ? y - h.y - h.h + 5 : h.y - y - 24); else if (h.min !== undefined && !h.vorbei) { h.vorbei = true; if (h.min >= 0 && h.min < 18 && schutz <= 0) eng(); }
          for (const o of obst) if (!o.weg && Math.abs(o.x - dist - 6) < 27 && Math.abs(o.y - y - 14) < 30) { o.weg = true; fr++; kugelN++; kette++; X.ring(o.x - dist + PX, LH - 74 - o.y, 6); maxK = Math.max(maxK, kette); const p = Math.min(20, 2 + kette); extra += p; N.gut(kette % 15); F.text(o.x - dist + PX, LH - 90 - o.y, '+' + p, '', 15); } else if (!o.weg && !o.vorbei && o.x < dist - 40) { o.vorbei = true; kugelN++; if (o.y < y + 200) kette = 0; }
          punkte = Math.floor(dist / 25) + extra; set('p', num(punkte)); set('m', num(dist / 25) + ' m');
          if (RE.neu(punkte)) { rekX = dist; X.ring(PX, figur(), 30); F.text(PX + 40, figur() - 60, REKORD, '', 18); rekTon(); } else if (RE.best && punkte <= RE.best) { const x = (RE.best + 1 - extra) * 25; rekX = rekX === null || ctx.reduced ? x : rekX + (x - rekX) * Math.min(1, t * 9); }
        }
        melde(); zeichne(V, t);
      };
      zeichne(V); melde(); let warteT = .5;
      vorschau(ctx, () => z === 'start', t => { warteT -= t; fed.step(t); if (!amBoden) { vy -= G * t; y += vy * t; if (y <= 0) { fed.stoss(vy / 110); y = vy = 0; amBoden = true; warteT = 1; } else if (spruenge === 1 && vy < 0) { spruenge = 2; vy = VJ * .86; fed.stoss(4); } } else if (warteT <= 0) { amBoden = false; vy = VJ; spruenge = spruenge === 2 ? 0 : 1; fed.stoss(6); } zeichne(V, t); });
      N.los(ctx, feld, { icon: I_SPRUNG, text: T('Tippen oder Leertaste zum Springen. In der Luft geht es ein zweites Mal.', 'Tap or press space to jump. It works once more in mid-air.'), fn() {
        z = 'spiel'; y = vy = spruenge = winkel = 0; amBoden = true; ctx.frame(schritt); const ab = () => { halt = false; };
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
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), RE = rekord(ctx), an = Array(S).fill(0), demo = Array.from({ length: 16 }, (_, i) => ({ z: i * SCHLAG, b: [0, 2, 1, 3][i % 4] % S })); let LW = 400, LH = 460, LIN = 370, z = 'start', t0 = 0, jetzt = -VOR, letzt = 0, naechst = -16, w = 0, erl = 0, folge = 0, maxF = 0, urteil = null, zahl = [0, 0, 0, 0], versatz = [], mess = [], treff = [], neuL = 0;
      const stand = () => Math.round((w / A) * 850 + maxF / A * 150);
      // Bahn von oben: q = 0 ist die Linie, q = 1 der obere Rand. Gewertet wird die Zeit.
      const msText = d => `${Math.round(d * 1000) < 0 ? '−' : '+'}${num(Math.abs(d * 1000))} ms`;
      // Abweichung der letzten Anschläge: Mitte = genau auf dem Schlag, das farbige Stück = Perfekt
      const messer = (V, m, y, ho, seitlich) => {
        const g = V.g, C = CK.farbe, x = d => m + d / .17 * 85, mute = C('mute'); g.fillStyle = C('line'); g.fillRect(m - 85, y - 1, 170, 2); g.fillStyle = CK.mix(C('line'), C('acc'), .6); g.fillRect(x(-.05), y - 2, x(.05) - x(-.05), 4); g.fillStyle = C('ink'); g.fillRect(m - 1, y - ho, 2, ho);
        V.text(T('früh', 'early'), seitlich ? m - 93 : m - 85, seitlich ? y : y + 18, 14, mute, { al: seitlich ? 'right' : 'left', w: 400 }); V.text(T('spät', 'late'), seitlich ? m + 93 : m + 85, seitlich ? y : y + 18, 14, mute, { al: seitlich ? 'left' : 'right', w: 400 });
        mess.slice(-12).forEach((d, i, l) => { const neu = i === l.length - 1, h = neu ? ho : ho / 2; g.fillStyle = neu ? C('acc') : mute; g.fillRect(x(d) - 1.5, y - h, 3, h); });
      };
      const zeichne = V => {
        const g = V.g, C = CK.farbe; V.leer(); V.welt(); const sw = LW / S, YO = -V.oy / V.s, YU = LH + V.oy / V.s, Y = q => LIN - q * (LIN - YO + 10), breit = (V.pw - V.ox) / V.s > LW + 210, ink = C('ink'), mute = C('mute');
        for (let b = 0; b < S; b++) { g.fillStyle = CK.mix(C('case'), C('acc'), an[b] * .3); g.fillRect(b * sw, YO, sw, YU - YO); }
        g.fillStyle = C('line'); for (let b = 0; b <= S; b++) g.fillRect(b * sw - .5, YO, 1, YU - YO);
        for (let s = Math.ceil(jetzt / SCHLAG); s * SCHLAG < jetzt + K.flug; s++) g.fillRect(0, Y((s * SCHLAG - jetzt) / K.flug), LW, s % 4 ? 1 : 3);
        g.fillStyle = ink; g.fillRect(0, LIN - 1.5, LW, 3);
        // Verpasste Balken bleiben als leerer Umriss
        for (const n of z === 'start' ? demo : noten) {
          if (n.ok) continue; const q = (n.z - jetzt) / K.flug; if (q > 1) break; const y = Y(q), w = sw * .76, x = (n.b + .5) * sw - w / 2; if (y > YU + 20) continue;
          if (n.weg) { V.rund(x + 1, y - 8, w - 2, 16, 4); g.strokeStyle = mute; g.lineWidth = 2; g.stroke(); } else { V.rund(x, y - 9, w, 18, 4); g.fillStyle = C('acc'); g.fill(); }
        }
        // Getroffene Balken bleiben kurz stehen, wo du sie erwischt hast: über der Linie war früh, darunter spät
        for (const t of treff) { const k = ctx.reduced ? 0 : 1 - t.l, w = sw * .76 * (1 + .14 * k), h = 18 * (1 - .5 * k); g.globalAlpha = t.l; V.rund((t.b + .5) * sw - w / 2, Y(-t.d / K.flug) - h / 2, w, h, 4); g.fillStyle = C(t.f); g.fill(); } g.globalAlpha = 1;
        RE.leiste(V, 0, YO, LW, stand(), YO + 16 / V.s, C('case'));
        // Tasten unter der Linie; auf dem Handy steht dort die Wertung
        const kh = Math.min(44, YU - LIN - 40), kb = Math.min(sw - 14, 96); if (kh > 14 && !N.isTouch()) for (let b = 0; b < S; b++) { const e = ctx.reduced ? 0 : an[b] * 3; V.rund((b + .5) * sw - kb / 2 + e, LIN + 28 + e, kb - 2 * e, kh - 2 * e, 6); g.fillStyle = CK.mix(C('deep'), C('acc'), an[b]); g.fill(); V.text(TASTE[b], (b + .5) * sw, LIN + 29 + kh / 2, 18, an[b] > .5 ? C('acci') : ink); }
        if (breit) { messer(V, LW + 125, LIN, 40); if (mess.length) V.text(msText(mess[mess.length - 1]), LW + 125, LIN - 62, 18, ink); } else if (N.isTouch()) messer(V, LW / 2, LIN + 74, 18, true);
        const rand = { rand: C('case') }, seite = { al: 'right' }, links = V.ox / V.s > 122;
        if (urteil && urteil.l > 0) { g.globalAlpha = Math.min(1, urteil.l * 3); const wort = breit || urteil.d === undefined ? urteil.t : `${urteil.t}, ${msText(urteil.d)}`; links ? V.text(wort, -10, LIN, 20, C(urteil.f), seite) : V.text(wort, LW / 2, N.isTouch() ? LIN + 30 : LIN - 70, N.isTouch() ? 20 : 24, C(urteil.f), rand); g.globalAlpha = 1; }
        if (folge >= 10) links ? V.text(num(folge), -10, LIN - 44, 48, ink, seite) : N.isTouch() || V.text(num(folge), LW / 2, LIN - 112, 40, ink, rand); // auf dem Handy steht sie nur oben
        if (neuL > 0) { g.globalAlpha = Math.min(1, neuL * 3); V.text(REKORD, LW / 2, YO + 44 / V.s, 20, C('acc'), rand); g.globalAlpha = 1; }
        if (jetzt < 0 && z === 'spiel') { const q = Math.ceil(-jetzt / SCHLAG); if (q <= 3) V.text(q, LW / 2, LH * .4, 88, ink, rand); }
      };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }), mass = V => { LW = V.pw > 900 ? (S === 2 ? 400 : 480) : S === 2 ? 340 : 400; LH = klemm(LW * V.ph / V.pw, 400, 620); V.fest(LW, LH); LIN = LH - 88; }; mass(V);
      const melde = () => { const n = noten.filter(n => !n.ok && !n.weg).slice(0, 2); N.daten(feld, { zustand: z, zeit: jetzt.toFixed(3), naechste: n[0] ? n[0].z.toFixed(3) : '', bahn: n[0] ? n[0].b : '', punkte: stand() }); };
      const sag = (t, f, d) => { urteil = { t, f, d, l: 1 }; };
      const zeig = () => { set('p', num(stand())); set('k', num(folge)); set('g', erl ? num(w / erl * 100) + ' %' : '–'); };
      const schlag = b => {
        if (z !== 'spiel' || b < 0 || b >= S) return; an[b] = 1; const t = (performance.now() - t0) / 1000; let n = null; for (const q of noten) { if (q.ok || q.weg || q.b !== b) continue; if (q.z > t + .17) break; if (Math.abs(q.z - t) <= .17) { n = q; break; } }
        if (!n) { N.ton(130, .06, 'triangle', .2, 90); return; }
        const d = t - n.z, a = Math.abs(d); n.ok = true; erl++; versatz.push(d); mess.push(d); if (mess.length > 24) mess.shift(); folge++; maxF = Math.max(maxF, folge); CK.hitze?.gut(a <= .05 ? 1.2 : .8); N.ton(HZ(n.h) * 2, .3, 'triangle', .3); N.ton(HZ(n.h) * 4, .12, 'sine', .1); N.ton(150, .07, 'sine', .25, 70);
        if (a <= .05) { w += 1; zahl[0]++; sag(T('Perfekt', 'Perfect'), 'acc', d); } else if (a <= .1) { w += .7; zahl[1]++; sag(T('Gut', 'Good'), 'ink', d); } else { w += .35; zahl[2]++; sag(d < 0 ? T('Etwas früh', 'A bit early') : T('Etwas spät', 'A bit late'), 'mute', d); }
        treff.push({ b, d, l: 1, f: urteil.f }); if (RE.neu(stand())) neuL = 1.6; zeig(); melde();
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
        const n = performance.now(), t = dt / 1000; if (n - letzt > 400) t0 += n - letzt; letzt = n; jetzt = (n - t0) / 1000; for (let b = 0; b < S; b++) an[b] = Math.max(0, an[b] - t * 6); if (urteil) urteil.l -= t * 2;
        neuL -= t; for (const q of treff) q.l -= t * 4; treff = treff.filter(q => q.l > 0); let lat = 0; try { const a = N.audio(); lat = a ? Math.min(.15, a.outputLatency || a.baseLatency || 0) : 0; } catch { }
        while (naechst * SCHLAG / 4 < jetzt + .14 + lat) { klang(naechst, naechst * SCHLAG / 4 - jetzt - lat); naechst++; }
        for (const q of noten) { if (q.z > jetzt - .17) break; if (!q.ok && !q.weg) { q.weg = true; erl++; zahl[3]++; folge = 0; sag(T('Verpasst', 'Missed'), 'err'); zeig(); } }
        melde(); zeichne(V); if (jetzt > LEN + .4) { fertig(); return false; }
      };
      zeichne(V); melde();
      vorschau(ctx, () => z === 'start', t => { jetzt += t; if (jetzt > 15.5 * SCHLAG) jetzt -= 16 * SCHLAG; for (let b = 0; b < S; b++) an[b] = Math.max(0, an[b] - t * 6); for (const n of demo) { const ok = n.z <= jetzt; if (ok && !n.ok) { an[n.b] = 1; treff.push({ b: n.b, d: 0, l: 1, f: 'acc' }); } n.ok = ok; } for (const q of treff) q.l -= t * 4; treff = treff.filter(q => q.l > 0); zeichne(V); });
      N.los(ctx, feld, { icon: I_TAKT, text: N.isTouch() ? T('Tippe auf die Bahn, wenn der Balken die Linie erreicht. Mit Ton geht es leichter.', 'Tap the lane when the bar reaches the line. It is easier with sound on.') : T(`Tasten ${TASTE.join(' ')} oder klicken, wenn der Balken die Linie erreicht. Mit Ton geht es leichter.`, `Press ${TASTE.join(' ')} or click when the bar reaches the line. It is easier with sound on.`), fn() {
        z = 'spiel'; jetzt = -VOR; treff = []; an.fill(0); letzt = performance.now(); t0 = letzt + VOR * 1000; ctx.frame(schritt);
        ctx.on(feld, 'pointerdown', e => { if (e.button) return; const r = feld.getBoundingClientRect(); schlag(klemm(Math.floor((e.clientX - r.left - V.ox) / V.s / (LW / S)), 0, S - 1)); });
        const PF = S === 2 ? { ArrowLeft: 0, ArrowRight: 1 } : { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
        ctx.on(document, 'keydown', e => { if (!tippTaste(e)) return; const b = PF[e.key] ?? TASTE.indexOf(e.key.toUpperCase()); if (b >= 0) { e.preventDefault(); if (!e.repeat) schlag(b); } else if (e.key === ' ') e.preventDefault(); });
      } });
    }
  });

  CK.css(`.tk-streu{display:grid;gap:6px}.tk-streu>div{display:flex;align-items:flex-end;gap:3px;height:84px;border-bottom:1px solid var(--line)}.tk-streu i{flex:1;background:var(--mute);border-radius:2px 2px 0 0}.tk-streu i.p{background:var(--acc)}.tk-streu p{display:flex;justify-content:space-between;margin:0;font-size:14px;color:var(--mute)}`);

  /* ================= Ausweichen ================= */
  CK.css('.g-asche .nx-feld{background:none}'); // das Feld selbst zeichnet der Canvas, damit sein Rand stimmt
  const I_ASCHE = '<circle cx="24" cy="35" r="5"/><circle cx="24" cy="35" r="10"/><path d="M7 5l9 3-6 6zM41 5l-9 3 6 6zM24 18l-4-9h8z"/>';
  CK.game({
    id: 'asche', key: '', name: T('Ausweichen', 'Dodge'), group: 'reflex', desc: T('Zwischen den Splittern durchkommen', 'Thread your way between shards'), scoreLabel: T('Punkte', 'Points'),
    how: T('Weich den spitzen Splittern aus und sammle die Kugeln. Nur dein Kern zählt als Treffer, knapp vorbei gibt Extrapunkte. Es kommen immer mehr und schneller.', 'Dodge the pointed shards and collect the orbs. Only your core counts as a hit, near misses give extra points. More and more come, faster and faster.'),
    icon: I_ASCHE, isNew: true, quick: true, tags: ['action', 'ausweichen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(700, 550, 420), unit: T('Punkte', 'points'),
    mount(ctx) {
      const K = { leicht: { v: 105, p: 1.75, h: 3, s: 45 }, mittel: { v: 135, p: 1.4, h: 3, s: 36 }, schwer: { v: 170, p: 1.15, h: 2, s: 30 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['s', num(0, 1) + ' s', T('überlebt', 'survived')], ['h', K.h, T('Leben', 'Lives')]]) + `<div class="nx-feld nx-spiel" role="application" aria-label="${T('Punkt mit Maus, Finger oder Pfeiltasten bewegen', 'Move with mouse, finger or arrow keys')}"></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx), F = N.funken(ctx), X = CK.fx.leinwand(), RE = rekord(ctx); let akt = 0, taeter = null, deko = [], ruheAb = 0, ruhe = 0, gx = 0, gy = 0, z = 'start', zeit = 0, x, y, zx, zy, leben = K.h, schutz = 0, kugeln = [], warn = [], tropfen = null, naechst = .9, letzt = -1, extra = 0, knapp = 0, tr = 0, ruck = 0, LW, LH, tasten = new Set(), folge = 0, tropfZeit = 1.5, tonZ = 0;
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
      const splitter = (g, k) => { const v = Math.hypot(k.vx, k.vy) || 1, a = k.vx / v * k.r, b = k.vy / v * k.r; g.moveTo(k.x + a * 1.35, k.y + b * 1.35); g.lineTo(k.x - a * .55 - b * .85, k.y - b * .55 + a * .85); g.lineTo(k.x - a * 1.25, k.y - b * 1.25); g.lineTo(k.x - a * .55 + b * .85, k.y - b * .55 - a * .85); g.closePath(); };
      const zeichne = (V, dt = 0) => {
        const g = V.g, C = CK.farbe, ink = C('ink'); V.leer(); V.welt();
        g.save(); V.rund(0, 0, LW, LH, 8 / V.s); g.fillStyle = C('feld'); g.fill(); g.clip();
        RE.leiste(V, 0, LH - 3 / V.s, LW, punkte(), LH - 16 / V.s, C('feld'));
        // Ankündigungen: Keil am Rand oder ein Ring, der sich zuzieht
        for (const w of warn) { if (!w.art) continue; const q = klemm(1 - w.t / .85, 0, 1); g.strokeStyle = g.fillStyle = CK.mix(C('mute'), ink, q); if (w.art === 'o') flaeche(g, w.x - 6, 0, w.x + 6, 0, w.x, 7 + 17 * q); else { g.lineWidth = 2; g.beginPath(); g.arc(w.x, w.y, 6 + w.t * 40, 0, 7); g.stroke(); N.punkt(g, w.x, w.y, 3.5, g.fillStyle); } }
        if (tropfen) { const q = tropfen; N.punkt(g, q.x, q.y, 9, C('acc')); g.strokeStyle = C('acc'); g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * klemm(q.l / 5, 0, 1)); g.stroke(); }
        // Splitter zeigen in ihre Flugrichtung
        g.fillStyle = ink; g.beginPath(); for (const k of z === 'start' ? deko : kugeln) splitter(g, k); g.fill();
        // Du: der Kern zählt, die Fläche darum zeigt, was knapp vorbei ist
        // Sie streckt sich in Laufrichtung, der Kern bleibt, wie er ist
        { const v = Math.hypot(gx, gy), e = ctx.reduced ? 1 : 1 + Math.min(.24, v / 2200); g.save(); g.translate(x, y); g.rotate(Math.atan2(gy, gx)); g.scale(e, 1 / e); N.punkt(g, 0, 0, R + 5, CK.mix(C('feld'), C(schutz > 1.2 ? 'err' : 'acc'), .4)); g.restore(); }
        if (taeter) { g.fillStyle = C('err'); g.beginPath(); splitter(g, taeter); g.fill(); N.punkt(g, x, y, 3, C('err')); } else { if (schutz > 0) { g.strokeStyle = C('acc'); g.lineWidth = 2; g.beginPath(); g.arc(x, y, HIT, 0, 7); g.stroke(); } else N.punkt(g, x, y, HIT + 1, C('acc')); }
        if (ruck > 0) { g.globalAlpha = ruck; g.strokeStyle = C('err'); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 90, 0, 7); g.stroke(); g.globalAlpha = 1; } // so weit hat der Treffer die Splitter weggeräumt
        g.restore(); F.draw(V); X.male(g, dt * 1000); if (taeter) V.text(SCHULD[taeter.m][0], LW / 2, y < LH / 2 ? LH * .7 : LH * .3, 20, ink, { rand: C('feld') });
      };
      const mass = V => { const a = LW, b = LH; V.flaeche(150000, .78, 1.6); LW = V.lw; LH = V.lh; if (a) { x *= LW / a; y *= LH / b; zx = x; zy = y; } else { x = zx = LW / 2; y = zy = LH * .75; } };
      const V = N.canvas(ctx, feld, V => { mass(V); zeichne(V); }); mass(V);
      const punkte = () => Math.floor(zeit * 10) + extra, melde = () => N.daten(feld, { zustand: z, x: (x / LW).toFixed(3), y: (y / LH).toFixed(3), leben, kugeln: kugeln.length, tropfen: tropfen ? `${(tropfen.x / LW).toFixed(3)},${(tropfen.y / LH).toFixed(3)}` : '', punkte: punkte() });
      const schritt = dt => {
        const t = dt / 1000, xA = x, yA = y; ruck = Math.max(0, ruck - t * 3); F.step(t);
        if (z === 'spiel') {
          zeit += t; schutz -= t; tonZ -= t; naechst -= t; const an = (...k) => k.some(q => tasten.has(q)), dx = (an('ArrowRight', 'd') ? 1 : 0) - (an('ArrowLeft', 'a') ? 1 : 0), dy = (an('ArrowDown', 's') ? 1 : 0) - (an('ArrowUp', 'w') ? 1 : 0);
          if (dx || dy) { const l = Math.hypot(dx, dy); zx = klemm(x + dx / l * 270 * t, R, LW - R); zy = klemm(y + dy / l * 270 * t, R + 4, LH - R); x = zx; y = zy; } else { const ex = zx - x, ey = zy - y, d = Math.hypot(ex, ey), s = Math.min(d, 720 * t); if (d > .1) { x += ex / d * s; y += ey / d * s; } }
          if (t > 0) { const k = Math.min(1, t * 14); gx += ((x - xA) / t - gx) * k; gy += ((y - yA) / t - gy) * k; }
          if (naechst <= 0) { const frei = zeit < 6 ? 2 : zeit < 14 ? 4 : 5; let i; do i = CK.rnd(0, frei - 1); while (i === letzt); letzt = i; const n = warn.length; MUSTER[i](); for (const w of warn.slice(n)) w.m = i; naechst = K.p * Math.max(.5, 1.12 - .16 * f()); }
          for (const w of warn) { w.t -= t; if (w.t <= 0) { akt = w.m; w.fn(w); w.weg = true; if (w.art && tonZ <= 0) { tonZ = .12; N.ton(170, .12, 'square', .07, 80); } } } warn = warn.filter(w => !w.weg);
          for (const k of kugeln) {
            k.x += k.vx * t; k.y += k.vy * t; const d = Math.hypot(k.x - x, k.y - y) - k.r * .8 - HIT;
            if (d < 0 && schutz <= 0) { k.weg = true; leben--; ruhe = Math.max(ruhe, zeit - ruheAb); ruheAb = zeit; schutz = 1.6; folge = 0; ruck = 1; set('h', leben); CK.sound('error'); N.puff(.4, .45, 900); for (const q of kugeln) if (Math.hypot(q.x - x, q.y - y) < 90) q.weg = true; if (!leben) { taeter = k; ende(); break; } }
            else if (d < 11 && !k.nah && schutz <= 0) { k.nah = true; knapp++; X.ring(x, y, R + 6); CK.hitze?.gut(.5); extra += 3; F.text(k.x, k.y - 14, '+3', '', 13); N.ton(1200, .04, 'sine', .1); }
          }
          kugeln = kugeln.filter(k => !k.weg && k.x > -40 && k.x < LW + 40 && k.y > -40 && k.y < LH + 40);
          if (tropfen) { tropfen.l -= t; if (Math.hypot(tropfen.x - x, tropfen.y - y) < 27) { folge++; tr++; X.ring(tropfen.x, tropfen.y, 16); const p = Math.min(50, 10 + folge * 5); extra += p; N.gut(folge + 2); F.text(tropfen.x, tropfen.y - 20, '+' + p, '', 17); tropfen = null; tropfZeit = 1.1; } else if (tropfen.l <= 0) { tropfen = null; folge = 0; tropfZeit = .8; } }
          else if ((tropfZeit -= t) <= 0) { let q; do q = { x: zw(26, LW - 26), y: zw(LH * .22, LH - 26), l: 5 }; while (Math.hypot(q.x - x, q.y - y) < 110); tropfen = q; }
          set('p', num(punkte())); set('s', num(zeit, 1) + ' s');
          if (z === 'spiel' && RE.neu(punkte())) { X.ring(x, y, 30); F.text(klemm(x, 70, LW - 70), Math.max(30, y - 40), REKORD, '', 18); rekTon(); }
        }
        melde(); zeichne(V, t);
      };
      const ende = () => { z = 'ende'; melde(); ctx.after(() => ctx.finish({ score: punkte(), note: T(`Letztes Leben: ${SCHULD[taeter.m][0]}. `, `Last life: ${SCHULD[taeter.m][0]}. `) + SCHULD[taeter.m][1], facts: [[T('Überlebt', 'Survived'), num(zeit, 1) + ' s'], [T('Kugeln', 'Orbs'), num(tr)], [T('Knapp vorbei', 'Near misses'), num(knapp)], [T('Längste Zeit ohne Treffer', 'Longest without a hit'), num(ruhe, 1) + ' s']] }), 850); };
      zeichne(V); melde(); let uhr = 0, neuT = 0;
      vorschau(ctx, () => z === 'start', t => {
        uhr += t; if ((neuT -= t) <= 0) { neuT = .35; deko.push({ x: Math.random() * LW, y: -12, vx: (Math.random() - .5) * 60, vy: 110 + Math.random() * 60, r: 8 }); }
        for (const k of deko) { k.x += k.vx * t; k.y += k.vy * t; } deko = deko.filter(k => k.y < LH + 20); const xA = x; x = LW / 2 + Math.sin(uhr * 1.3) * LW * .3; gx = (x - xA) / Math.max(t, .001); zeichne(V, t);
      });
      N.los(ctx, feld, { icon: I_ASCHE, text: T('Maus, Finger irgendwo auf dem Feld ziehen oder Pfeiltasten.', 'Move the mouse, drag a finger anywhere on the field, or use the arrow keys.'), fn() {
        z = 'spiel'; x = zx = LW / 2; gx = 0; deko = []; ctx.frame(schritt); let fi = null; const grenz = () => { zx = klemm(zx, R, LW - R); zy = klemm(zy, R + 4, LH - R); };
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
  .g-torwache .nx-feld{display:flex;flex-direction:column;min-height:400px;touch-action:manipulation;cursor:pointer;background:var(--feld);border-radius:var(--r3)}
  .g-torwache .regel{padding:12px 16px;min-height:64px;display:grid;place-items:center;text-align:center;font-size:20px;font-weight:500;line-height:1.25;text-wrap:balance;border-bottom:1px solid var(--line)}
  .g-torwache .tor{position:relative;flex:1;min-height:270px;overflow:hidden}
  .g-torwache .wand{position:absolute;top:0;bottom:0;width:60%;background:var(--case);border-right:4px solid var(--mute);will-change:transform}
  .g-torwache .wand:first-of-type{right:50%}.g-torwache .wand:last-of-type{left:50%;scale:-1 1}
  .g-torwache .gast{position:absolute;inset:0 0 18px;margin:auto;height:min(60%,220px);aspect-ratio:1}
  .g-torwache .gast svg{width:100%;height:100%;overflow:visible;display:block}
  .g-torwache .gast .koerper{stroke:var(--ink);stroke-width:8;stroke-linejoin:round;fill:none}.g-torwache .gast .gelb{fill:var(--acc)}.g-torwache .gast .gruen{fill:url(#nx-streif)}.g-torwache #nx-streif rect{fill:var(--acc)}.g-torwache .gast .ring{stroke:var(--ink);stroke-width:4;fill:none}
  .g-torwache .urteil{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);max-width:94%;text-align:center;font-size:18px;font-weight:500;line-height:1.3;color:var(--ink);background:var(--feld);border-radius:var(--r2);padding:3px 10px;pointer-events:none}
  .g-torwache .urteil:empty{display:none}.g-torwache .urteil[data-ton=acc]{color:var(--acc)}.g-torwache .urteil[data-ton=err]{color:var(--err)}
  .g-torwache .wand.los{transition:transform .09s ease-in}
  .g-torwache .rek{position:absolute;inset:0 0 auto;height:3px;background:var(--line)}.g-torwache .rek i{display:block;height:100%;background:var(--mute);transform:scaleX(0);transform-origin:left;transition:transform .16s}.g-torwache .rek span{position:absolute;right:10px;top:9px;font-size:14px;color:var(--mute)}.g-torwache .rek.neu i{background:var(--acc)}.g-torwache .rek.neu span{color:var(--acc)}
  .g-torwache .urteil{width:max-content}@media(max-width:600px){.g-torwache .rek span{display:none}} /* schmal läge die Zahl auf der Wand, sie steht schon oben */
  .g-torwache .nx-feld>.nx-los{background:none;place-items:end center;padding-bottom:28px}.g-torwache .nx-feld:has(>.nx-los) .gast{scale:.55;translate:0 -34%}`);
  CK.game({
    id: 'torwache', key: '', name: T('Schleuse', 'Gate'), group: 'reflex', desc: T('Durchlassen oder stillhalten', 'Let it through or hold still'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tippe schnell, wenn die Form nach der Regel durch darf. Sonst nichts tun, bis die Schleuse zu ist. Die Regel wechselt zweimal.', 'Tap fast if the shape may pass under the rule. Otherwise do nothing until the gate has closed. The rule changes twice.'),
    icon: I_TOR, isNew: true, quick: true, tags: ['reaktion', 'konzentration'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(500, 480, 450), unit: T('Punkte', 'points'), limit: [0, 720],
    mount(ctx) {
      const K = { leicht: { a: 1150, b: 850 }, mittel: { a: 950, b: 640 }, schwer: { a: 780, b: 520 } }[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', PRO = 12, JA = 8, RUNDEN = 3, arten = Object.keys(FORMEN), felle = Object.keys(FUELL);
      const best = ctx.best() || 0;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('richtig in Folge', 'correct in a row')], ['n', `1/${PRO * RUNDEN}`, T('Form', 'Shape')]]) + `<div class="nx-feld"><div class="regel" aria-live="polite"></div><div class="tor"><i class="wand"></i><i class="wand"></i><div class="gast"></div>${best ? `<div class="rek"><i></i><span>${T(`Rekord ${num(best)}`, `Best ${num(best)}`)}</span></div>` : ''}<div class="urteil"></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), regel = $('.regel', feld), gast = $('.gast', feld), urt = $('.urteil', feld), tor = $('.tor', feld), waende = [...feld.querySelectorAll('.wand')], set = N.setzer(ctx);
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
      const stand = () => { set('p', num(punkte)); const e = $('.rek', feld); if (e) { e.firstChild.style.transform = `scaleX(${Math.min(1, punkte / best)})`; e.classList.toggle('neu', punkte > best); } };
      const gut = p => { folge++; maxF = Math.max(maxF, folge); punkte += p; N.gut(folge); stand(); set('k', num(folge)); };
      const schlecht = () => { fehler[runde]++; folge = 0; set('k', 0); CK.sound('error'); N.anim(ctx, gast, [{ opacity: 1 }, { opacity: .25 }], 160, { fill: 'forwards' }); };
      const zeigeRegel = () => {
        z = 'regel'; da = null; nr = 0; gast.innerHTML = ''; sag(runde ? T(`Letzte Regel: ${PRO - fehler[runde - 1]} von ${PRO} richtig`, `Last rule: ${PRO - fehler[runde - 1]} of ${PRO} correct`) : ''); spalt(1); regel.textContent = REGELN[runde].t; N.anim(ctx, regel, [{ opacity: 0 }, { opacity: 1 }], 180); CK.sound('unlock'); melde(); ctx.after(naechster, 2100);
      };
      const naechster = () => {
        if (nr >= PRO) { runde++; if (runde >= RUNDEN) return ende(); return zeigeRegel(); }
        da = plan[runde][nr]; z = 'gast'; urt.textContent = ''; gast.innerHTML = bild(da); set('n', `${runde * PRO + nr + 1}/${PRO * RUNDEN}`); for (const a of gast.getAnimations?.() || []) a.cancel(); N.anim(ctx, gast, [{ transform: 'scale(.9)' }, { transform: 'none' }], 90); spalt(1); N.ton(240, .05, 'triangle', .15); t0 = performance.now(); melde();
        const f = (runde * PRO + nr) / (PRO * RUNDEN - 1), ms = dauer = K.a + (K.b - K.a) * f; let l = t0; ab = ctx.frame(() => { const n = performance.now(); if (n - l > 400) t0 += n - l; l = n; /* verdeckter Tab: die Schleuse wartet */ const r = 1 - (performance.now() - t0) / ms; spalt(r); if (r <= 0) { zu(); return false; } });
      };
      const weiter = ms => { z = 'pause'; nr++; melde(); ctx.after(naechster, ms); };
      const zu = () => { if (z !== 'gast') return; if (REGELN[runde].ok(da)) { verpasst++; schlecht(); sag(T('Zu langsam, durfte durch', 'Too slow, it was allowed'), 'err'); weiter(420); } else { gut(15); gesperrt++; sag(T('Richtig gesperrt', 'Correctly held')); stell(0, true); N.anim(ctx, gast, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.08,1.12)', opacity: 1, offset: .9 }, { transform: 'scale(.08,1.12)', opacity: 0 }], 100, { fill: 'forwards', easing: 'ease-in' }); weiter(300); } };
      const tippe = () => {
        if (z !== 'gast') return; ab && ab(); const ms = performance.now() - t0;
        if (REGELN[runde].ok(da)) { zeiten.push(ms); const p = 10 + Math.round(klemm((650 - ms) / 35, 0, 10)); const knapp = ms > dauer * .85; if (knapp) eng++; gut(p); sag(`+${p}, ${num(ms)} ms${knapp ? T(', gerade noch', ', just in time') : ''}`, 'acc'); N.anim(ctx, gast, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], 200, { fill: 'forwards', easing: 'ease-in' }); weiter(270); }
        else { falsch++; punkte = Math.max(0, punkte - 10); stand(); schlecht(); CK.fx.nein(regel); sag(T(`Falsch: ${REGELN[runde].nein}`, `Wrong: ${REGELN[runde].nein}`), 'err'); weiter(620); }
      };
      const ende = () => { z = 'ende'; da = null; melde(); const m = zeiten.length ? zeiten.reduce((a, b) => a + b, 0) / zeiten.length : 0; /* nie die Hand gerührt: Nichtstun gibt keine Punkte */ if (!zeiten.length) punkte = 0; const schlimm = fehler.indexOf(Math.max(...fehler));
        ctx.finish({ score: punkte, note: !zeiten.length ? T('Du hast keine Form durchgelassen, dann gibt es keine Punkte.', 'You let no shape through, so there are no points.') : !falsch && !verpasst ? T('Fehlerfrei.', 'Flawless.') : T(`Die meisten Fehler (${fehler[schlimm]}) bei der Regel „${REGELN[schlimm].t}“.`, `Most mistakes (${fehler[schlimm]}) under the rule “${REGELN[schlimm].t}”.`), facts: [[T('Reaktion im Schnitt', 'Average reaction'), m ? num(m) + ' ms' : '–'], [T('Schnellste', 'Fastest'), m ? num(Math.min(...zeiten)) + ' ms' : '–'], [T('Richtig gesperrt', 'Correctly held'), `${gesperrt}/${(PRO - JA) * RUNDEN}`], [T('Falsch durchgelassen', 'Wrongly let through'), num(falsch)], [T('Zu langsam', 'Too slow'), num(verpasst)], [T('Gerade noch durch', 'Just in time'), num(eng)], [T('Beste Folge', 'Best streak'), num(maxF)]] }); };
      gast.innerHTML = bild(alle[4]); spalt(1); melde(); let q = 1;
      vorschau(ctx, () => z === 'start', t => { q -= t * .7; if (q < 0) { q = 1; gast.innerHTML = bild(alle[Math.floor(Math.random() * alle.length)]); } spalt(q); });
      N.los(ctx, feld, { icon: I_TOR, text: T('Durchlassen: irgendwo tippen oder Leertaste. Sperren: nichts tun.', 'Let through: tap anywhere or press space. Hold: do nothing.'), fn() {
        zeigeRegel(); ctx.on(feld, 'pointerdown', e => { if (!e.button) tippe(); }); ctx.on(document, 'keydown', e => { if ((e.key !== ' ' && e.key !== 'Enter') || !tippTaste(e)) return; e.preventDefault(); if (!e.repeat) tippe(); });
      } });
    }
  });
}
