/* Neue Spiele 3: Schmelze 2048 (magma), Gitter (lichter), Leitungen (rohre), Minenfeld (minen). Braucht CK.denk aus denken.js und CK.neu aus neu-1.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, D = CK.denk, { klemm } = N, { TASTE, HEISS, HOVER, UNTEN, MULDE, KASTEN, BREIT } = D;
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  // Brett mittig ins Feld einpassen: --z ist die Kantenlänge einer Zelle.
  const passt = N.passt = (ctx, feld, brett, sp, ze, o = {}) => {
    const rand = o.rand ?? 44, unten = o.unten || 0; if (o.min) feld.style.minHeight = ze * o.min + rand + unten + 'px';
    const f = () => { const z = Math.floor(Math.min((feld.clientWidth - Math.min(rand, 24)) / sp, (feld.clientHeight - rand - unten) / ze, o.max || 96)); brett.style.setProperty('--z', z + 'px'); };
    f(); const r = new ResizeObserver(f); r.observe(feld); ctx.clean(() => r.disconnect());
  };
  CK.css(`
  .nx-denk{display:grid;place-items:center;padding-bottom:var(--unten,0px)}
  .nx-brett{position:relative;--z:60px}
  .nx-brett button{color:var(--ink)}
  .nx-brett::before{content:'';position:absolute;inset:-11px;${KASTEN}}
  .nx-brett>*{position:relative}
  .nx-brett button:focus-visible{outline:2px solid var(--ink);outline-offset:-2px;border-radius:8px;z-index:2}
  .nx-leiste{display:flex;gap:8px 12px;flex-wrap:wrap;justify-content:center;padding:6px 12px 18px}
  .nx-leiste .btn:disabled{opacity:.5}
  .nx-jubel{position:absolute;inset:0;z-index:6;display:grid;place-items:center;pointer-events:none;text-align:center}
  .nx-jubel b{padding:.06em .4em .1em;border-radius:16px;background:linear-gradient(170deg,var(--h4),var(--h3));box-shadow:inset 0 1px 0 #ffffff80,0 12px 0 var(--h2),0 16px 60px color-mix(in srgb,var(--h3),transparent 40%);color:#140806;font:900 clamp(56px,12vw,120px)/1 var(--display);font-variant-numeric:tabular-nums}`);
  // Kurze Meldung über dem Brett
  const jubel = N.jubel = (ctx, feld, text, ms = 900) => { const e = h('<div class="nx-jubel"><b></b></div>'); e.firstChild.textContent = text; feld.append(e); N.anim(ctx, e, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 }, { opacity: 0 }], ms); ctx.after(() => e.remove(), ms - 20); };

  /* ================= Schmelze 2048 ================= */
  const I_MAGMA = '<path d="M6 6h16v16H6zM26 6h16v16H26zM6 26h16v16H6z"/><path fill="currentColor" d="M26 26h16v16H26z"/><path d="M14 11v6M11 14h6M34 11v6M31 14h6"/>';
  CK.css(`
  .g-magma .nx-feld{touch-action:none}
  .g-magma .nx-brett{width:calc(var(--z)*4);height:calc(var(--z)*4)}
  .g-magma .grund{position:absolute;inset:0;display:grid;grid-template:repeat(4,1fr)/repeat(4,1fr)}.g-magma .grund i{margin:4px;--kr:calc(var(--z)*.13);${MULDE}}
  .g-magma .st{position:absolute;left:0;top:0;width:var(--z);height:var(--z);padding:4px;--t:calc(var(--z)*.11);transform:translate(calc(var(--x)*var(--z)),calc(var(--y)*var(--z)));transition:transform .1s ease-out;z-index:calc(1 + var(--y))}
  .g-magma .st b{--kr:calc(var(--z)*.13);${TASTE};--kc:var(--w);--ks:var(--ws2);--kg:var(--wg);color:var(--ws);display:grid;place-items:center;height:calc(100% - var(--t));font:900 calc(var(--z)*var(--gr,.42))/1 var(--display);font-variant-numeric:tabular-nums}
  .g-magma .st.stein b{--kc:#9a938c;--ks:#5d5852;--kg:transparent;background:repeating-linear-gradient(135deg,#0006 0 4px,transparent 4px 13px),linear-gradient(172deg,#b9b2aa,#8f8881)}
  .g-magma .calm .st,.calm .g-magma .st{transition:none}`);
  CK.game({
    id: 'magma', key: '', name: T('Schmelze 2048', 'Melt 2048'), group: 'mind', desc: T('Gleiche Blöcke verschmelzen', 'Merge matching blocks'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieb alle Blöcke in eine Richtung. Gleiche Zahlen verschmelzen und werden heißer. Kaltblöcke (schraffiert) sperren den Weg, bis du direkt daneben etwas verschmilzt.', 'Slide all blocks in one direction. Equal numbers merge and get hotter. Cold blocks (hatched) stay in the way until you merge something right next to them.'),
    icon: I_MAGMA, isNew: true, tags: ['logik', 'zahlen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(5000, 4000, 3000), unit: T('Punkte', 'points'), limit: [0, 400000],
    mount(ctx) {
      const K = { leicht: { b: 0, u: 3 }, mittel: { b: 20, u: 2 }, schwer: { b: 10, u: 1 } }[ctx.opts.stufe], M = 4;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['g', 2, T('Größter Block', 'Biggest block')], ...(K.b ? [['b', K.b, T('Züge bis Kaltblock', 'Moves to cold block')]] : [['z', 0, T('Züge', 'Moves')]])]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="application" aria-label="${T('Spielfeld 4 mal 4, Pfeiltasten schieben', 'Board 4 by 4, arrow keys slide')}"><div class="grund">${'<i></i>'.repeat(16)}</div></div></div><div class="nx-leiste"><button class="btn small" type="button" data-zur></button><button class="btn small" type="button" data-aus>${T('Runde beenden', 'End round')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), set = N.setzer(ctx), glut = D.glut(ctx), kopf = D.kopf(ctx), kZur = $('[data-zur]', ctx.el), kAus = $('[data-aus]', ctx.el); passt(ctx, feld, brett, 4, 4, { rand: 50, max: 140 });
      let st = [], z = 'start', punkte = 0, zuege = 0, bis = K.b, frei = K.u, alt = null, gr = 2, merges = 0, basalt = 0, maxM = 0, zeigP = 0;
      const bei = (x, y) => st.find(s => s.x === x && s.y === y && !s.weg), leer = () => { const l = []; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (!bei(x, y)) l.push([x, y]); return l; };
      // Temperatur = Stufe auf dem Weg zur 2048
      const grad = v => klemm(.06 + (Math.log2(v) - 1) / 10 * .94, 0, 1);
      // Kleine Zahlen sind noch dunkle Kappen, ab 64 glüht der Block und wirft Schein
      const misch = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`;
      const farbe = (el, v) => { const c = CK.heatRGB(v), k = klemm(v * 1.9 - .12, 0, 1); el.style.setProperty('--w', misch([45, 42, 46], c, k)); el.style.setProperty('--ws2', misch([23, 21, 24], CK.heatRGB(Math.min(1, v + .22)), k)); el.style.setProperty('--wg', v > .5 ? `rgb(${CK.heatRGB(.6).join(' ')} / ${((v - .4) * .8).toFixed(2)})` : 'transparent'); };
      const male = s => { if (s.v) { D.warm(s.el, grad(s.v)); farbe(s.el, grad(s.v)); s.el.style.setProperty('--gr', [.72, .66, .52, .4, .32, .27][String(s.v).length - 1]); s.el.firstChild.textContent = s.v; } s.el.style.setProperty('--x', s.x); s.el.style.setProperty('--y', s.y); };
      const neu = (x, y, v) => { const s = { x, y, v, el: h(`<div class="st${v ? '' : ' stein'}"${v ? '' : ` role="img" aria-label="${T('Kaltblock', 'Cold block')}"`}><b></b></div>`) }; st.push(s); male(s); brett.append(s.el); N.anim(ctx, s.el.firstChild, [{ transform: 'translateY(-10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 120, { delay: 70, fill: 'backwards' }); return s; };
      const zufall = () => { const l = leer(); if (l.length) neu(...CK.pick(l), CK.rand() < .9 ? 2 : 4); };
      const melde = () => { const r = []; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const s = bei(x, y); r.push(s ? s.v || 'x' : 0); } N.daten(feld, { zustand: z, brett: r.join(','), punkte, zuege }); };
      const anzeige = () => { if (CK.fx?.count) CK.fx.count($('[data-p]', ctx.el), zeigP, punkte, 260); else set('p', num(punkte)); zeigP = punkte; kopf('p', punkte); set('g', num(gr)); if (K.b) set('b', num(bis)); else set('z', num(zuege)); kZur.textContent = T(`Zug zurück (${frei})`, `Undo (${frei})`); kZur.disabled = !frei || !alt || z !== 'spiel'; kAus.disabled = z !== 'spiel'; };
      const geht = () => { if (leer().length) return true; return st.some(s => s.v && [[1, 0], [0, 1]].some(([a, b]) => { const q = bei(s.x + a, s.y + b); return q && q.v === s.v; })); };
      const schluss = () => { if (z !== 'spiel') return; z = 'ende'; melde(); anzeige(); ctx.after(() => ctx.finish({ score: punkte, note: gr >= 2048 ? T('2048 erreicht.', '2048 reached.') : '', facts: [[T('Größter Block', 'Biggest block'), num(gr)], [T('Züge', 'Moves'), num(zuege)], [T('Verschmolzen', 'Merges'), num(merges)], [T('Kaltblöcke gelöst', 'Cold blocks melted'), num(basalt)]] }), 700); };
      const schieb = (dx, dy) => {
        if (z !== 'spiel') return; const vor = { st: st.map(s => [s.x, s.y, s.v]), punkte, zuege, bis, gr, merges, basalt }, ord = [...st].sort((a, b) => (b.x - a.x) * dx + (b.y - a.y) * dy); let bewegt = false; const zu = [];
        for (const s of ord) {
          if (!s.v) continue; let x = s.x, y = s.y; while (true) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= M || b >= M) break; const q = bei(a, b); if (!q) { x = a; y = b; continue; } if (q.v && q.v === s.v && !q.neu) { x = a; y = b; zu.push([s, q]); q.neu = true; s.weg = true; } break; }
          if (x !== s.x || y !== s.y) { bewegt = true; s.x = x; s.y = y; s.el.style.setProperty('--x', x); s.el.style.setProperty('--y', y); }
        }
        if (!bewegt) { N.anim(ctx, brett, [{ transform: 'none' }, { transform: `translate(${dx * 4}px,${dy * 4}px)` }, { transform: 'none' }], 130); return; }
        alt = vor; zuege++; let hoch = 0, neuGr = false; const spreng = new Set();
        for (const [s, q] of zu) { q.v *= 2; q.neu = false; punkte += q.v; merges++; hoch = Math.max(hoch, q.v); if (q.v > gr) { gr = q.v; neuGr = true; } const e = s.el; ctx.after(() => { e.remove(); male(q); glut.an(q.el, .2 + grad(q.v) * .8); }, ctx.reduced ? 0 : 90); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = bei(q.x + a, q.y + b); if (w && !w.v) spreng.add(w); } }
        st = st.filter(s => !s.weg); maxM = Math.max(maxM, zu.length); for (const w of spreng) { basalt++; punkte += 20; glut.an(w.el, .4); N.puff(.18, .3, 1400); w.el.remove(); st = st.filter(s => s !== w); }
        if (hoch) { N.gut(Math.log2(hoch) - 1); if (zu.length > 1) N.ton(N.leiter(Math.log2(hoch) + 1), .14, 'triangle', .2, 0, .06); } else N.ton(180, .05, 'triangle', .16, 130);
        if (neuGr && gr >= 128) { jubel(ctx, feld, num(gr), 700); }
        zufall(); if (K.b && --bis <= 0) { bis = K.b; const l = leer(); if (l.length > 1) { neu(...CK.pick(l), 0); N.ton(90, .2, 'square', .12, 60); } }
        anzeige(); melde(); if (!geht()) { jubel(ctx, feld, T('Festgefahren', 'Stuck')); CK.sound('error'); schluss(); }
      };
      const zurueck = () => { if (!frei || !alt || z !== 'spiel') return; frei--; st.forEach(s => s.el.remove()); st = []; for (const [x, y, v] of alt.st) neu(x, y, v); ({ punkte, zuege, bis, gr, merges, basalt } = alt); alt = null; CK.sound('tick'); anzeige(); melde(); };
      zufall(); zufall(); anzeige(); melde();
      const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
      N.los(ctx, feld, { icon: I_MAGMA, text: T('Wischen oder Pfeiltasten. Gleiche Zahlen verschmelzen.', 'Swipe or use the arrow keys. Equal numbers merge.'), fn() {
        z = 'spiel'; anzeige(); melde(); let p0 = null;
        ctx.on(document, 'keydown', e => { if (!ohneStrg(e)) return; const d = DIR[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) { e.preventDefault(); if (!e.repeat) schieb(...d); } else if (e.key === 'z' || e.key === 'Backspace') { e.preventDefault(); zurueck(); } });
        ctx.on(feld, 'pointerdown', e => { if (e.isPrimary && !e.button) p0 = [e.clientX, e.clientY]; });
        ctx.on(document, 'pointermove', e => { if (!p0 || !e.isPrimary) return; const a = e.clientX - p0[0], b = e.clientY - p0[1]; if (Math.max(Math.abs(a), Math.abs(b)) < 26) return; p0 = null; if (Math.abs(a) > Math.abs(b)) schieb(Math.sign(a), 0); else schieb(0, Math.sign(b)); });
        for (const t of ['pointerup', 'pointercancel']) ctx.on(document, t, () => { p0 = null; });
        ctx.on(kZur, 'click', zurueck); ctx.on(kAus, 'click', schluss);
      } });
    }
  });

  /* ================= Gitter ================= */
  const I_GITTER = '<path d="M6 6h10v10H6zM32 6h10v10H32zM6 32h10v10H6zM32 32h10v10H32z"/><path fill="currentColor" d="M19 6h10v10H19zM6 19h10v10H6zM19 19h10v10H19zM32 19h10v10H32zM19 32h10v10H19z"/>';
  CK.css(`
  ${BREIT}{.g-lichter .hud [data-z]{font-size:32px;white-space:nowrap}}
  .g-lichter .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-lichter .nx-brett button{width:var(--z);height:var(--z);padding:4px;border:0;background:none;cursor:pointer;touch-action:manipulation}
  .g-lichter .nx-brett button{display:block;--t:calc(var(--z)*.1)}
  .g-lichter .nx-brett span{--kr:calc(var(--z)*.13);${TASTE};display:grid;place-items:center;height:calc(100% - var(--t))}
  .g-lichter .nx-brett span::after{content:'';width:62%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 28%,#8c868c 0 5%,#3a373b 26%,#0d0c0e 72%);box-shadow:0 0 0 3px #a59ea2,0 0 0 5px #0009,0 5px 8px 4px #0008}
  @media(hover:hover){.g-lichter .nx-brett button:not(.an):hover span{${HOVER}}}
  .g-lichter .nx-brett button:active span{${UNTEN}}
  .g-lichter .nx-brett .an{z-index:1}.g-lichter .nx-brett .an span{${HEISS}}.g-lichter .nx-brett .an span::after{background:radial-gradient(circle at 38% 30%,#fff,var(--h5) 22%,var(--h4) 78%);box-shadow:0 0 18px 2px var(--h4)}
  .g-lichter .nx-brett .tipp span{outline:4px solid var(--weiss);outline-offset:-4px}`);
  // Nullraum der Druckmatrix: Kombinationen, die nichts ändern. Damit lässt sich die kürzeste Lösung bestimmen.
  const nullraum = n => {
    const A = n * n, kreuz = i => { const x = i % n, y = Math.floor(i / n); let m = 1 << i; if (x) m |= 1 << (i - 1); if (x < n - 1) m |= 1 << (i + 1); if (y) m |= 1 << (i - n); if (y < n - 1) m |= 1 << (i + n); return m; };
    const zeilen = []; const basis = []; for (let i = 0; i < A; i++) { let m = kreuz(i), w = 1 << i; for (const [p, zm, zw] of zeilen) if (m >> p & 1) { m ^= zm; w ^= zw; } if (m) { zeilen.push([31 - Math.clz32(m), m, w]); } else basis.push(w); }
    let alle = [0]; for (const b of basis) alle = alle.concat(alle.map(a => a ^ b)); return { kreuz, alle };
  };
  const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  CK.game({
    id: 'lichter', key: '', name: T('Gitter', 'Grid'), group: 'mind', desc: T('Alle Felder erhitzen', 'Heat every cell'), scoreLabel: T('Punkte aus 5 Gittern', 'Points from 5 grids'),
    how: T('Jeder Druck schaltet ein Feld und seine direkten Nachbarn um. Kalte Felder tragen einen Ring. Mach alle heiß, mit möglichst wenigen Zügen.', 'Each press flips a cell and its direct neighbours. Cold cells carry a ring. Heat them all in as few moves as you can.'),
    icon: I_GITTER, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(740, 700, 640), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { n: 3, k: [1, 2, 3, 4, 5], s: 12 }, mittel: { n: 4, k: [2, 3, 4, 5, 6], s: 24 }, schwer: { n: 5, k: [4, 5, 7, 8, 10], s: 45 } }[ctx.opts.stufe], n = K.n, A = n * n, VOLL = (1 << A) - 1, { kreuz, alle } = nullraum(n), RAUM = 5;
      const kurz = m => alle.reduce((b, a) => bits(m ^ a) < bits(b) ? m ^ a : b, m);
      const raeume = K.k.map(k => { let w = 0, v = 0; do { w = CK.shuffle([...Array(A).keys()]).slice(0, k).reduce((m, i) => m | 1 << i, 0); } while (bits(kurz(w)) < k && ++v < 60); return w; });
      ctx.el.innerHTML = N.hud([['r', `1/${RAUM}`, T('Gitter', 'Grid')], ['p', 0, T('Punkte', 'Points')], ['z', '0', T('Züge', 'Moves')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Gitter', 'Grid')}" style="--n:${n}">${Array.from({ length: A }, () => `<button type="button"><span></span></button>`).join('')}</div></div><div class="nx-leiste"><button class="btn small" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn small" type="button" data-neu>${T('Von vorn', 'Restart grid')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), kn = [...brett.children], set = N.setzer(ctx); passt(ctx, feld, brett, n, n, { rand: 50, max: 150 }); const glut = D.glut(ctx), kopf = D.kopf(ctx);
      let raum = 0, an = 0, rest = 0, zuege = 0, minZ = 0, tipps = 0, z = 'start', t0 = 0, punkte = 0, alleZ = 0, alleMin = 0, alleT = 0, perfekt = 0, start = performance.now();
      const zeig = () => { kn.forEach((b, i) => { const a = !!(an >> i & 1); b.classList.toggle('an', a); if (a) D.warm(b, .5 + .5 * bits(an) / A); b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}`, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}`)); }); set('z', T(`${zuege} (mind. ${minZ})`, `${zuege} (min. ${minZ})`)); N.daten(feld, { zustand: z, raum: raum + 1, loesung: kurz(rest).toString(2).padStart(A, '0').split('').reverse().join('') }); };
      const bau = () => { rest = raeume[raum]; an = VOLL; for (let i = 0; i < A; i++) if (rest >> i & 1) an ^= kreuz(i); minZ = bits(kurz(rest)); zuege = 0; kn.forEach(b => b.classList.remove('tipp')); set('r', `${raum + 1}/${RAUM}`); zeig(); };
      const druck = b => {
        if (z !== 'spiel') return; const i = kn.indexOf(b); an ^= kreuz(i); rest ^= 1 << i; zuege++; kn.forEach(x => x.classList.remove('tipp')); for (let k = 0; k < A; k++) if (kreuz(i) >> k & an >> k & 1) glut.an(kn[k], .45); N.ton(200 + bits(an) * 22, .09, 'triangle', .28, 300 + bits(an) * 30); if (an !== VOLL) return zeig();
        z = 'pause'; const s = (performance.now() - t0) / 1000, p = Math.max(20, 100 + Math.round(60 * minZ / Math.max(minZ, zuege)) + Math.round(40 * klemm(1 - (s - K.s * .3) / (K.s * (1 + raum * .4)), 0, 1)) - tipps * 15); punkte += p; alleZ += zuege; alleMin += minZ; alleT += s; if (zuege <= minZ && !tipps) perfekt++;
        zeig(); set('p', num(punkte)); kopf('p', punkte / (raum + 1) * RAUM); CK.sound('win'); jubel(ctx, feld, '+' + p, 1000); kn.forEach(x => glut.an(x, .5)); raum++;
        ctx.after(() => { if (raum >= RAUM) { z = 'ende'; ctx.finish({ score: punkte, note: perfekt === RAUM ? T('Alle Gitter auf dem kürzesten Weg gelöst.', 'Every grid solved the shortest way.') : '', facts: [[T('Kürzester Weg', 'Shortest solution'), `${perfekt}/${RAUM}`], [T('Züge', 'Moves'), T(`${alleZ} (mind. ${alleMin})`, `${alleZ} (min. ${alleMin})`)], [T('Zeit je Gitter', 'Time per grid'), num(alleT / RAUM, 1) + ' s'], [T('Tipps', 'Hints'), num(tippsG)]] }); return; } tipps = 0; z = 'spiel'; t0 = performance.now(); bau(); N.anim(ctx, brett, [{ opacity: 0 }, { opacity: 1 }], 160); }, 1050);
      };
      let tippsG = 0; const tipp = () => { if (z !== 'spiel') return; const m = kurz(rest), i = CK.shuffle(kn.map((_, i) => i).filter(i => m >> i & 1))[0]; if (i === undefined || kn.some(b => b.classList.contains('tipp'))) return; tipps++; tippsG++; kn[i].classList.add('tipp'); CK.sound('tick'); };
      z = 'start'; bau();
      N.los(ctx, feld, { icon: I_GITTER, text: T('Ein Druck schaltet das Feld und seine Nachbarn oben, unten, links und rechts um.', 'One press flips a cell and its neighbours above, below, left and right.'), fn() {
        z = 'spiel'; t0 = performance.now(); zeig(); N.druck(ctx, brett, druck); N.raster(ctx, brett, () => n); ctx.on($('[data-tipp]', ctx.el), 'click', tipp); ctx.on($('[data-neu]', ctx.el), 'click', () => { if (z === 'spiel' && zuege) { const g = zuege; bau(); zuege = g; zeig(); CK.sound('tick'); } });
      } });
    }
  });

  /* ================= Leitungen ================= */
  const I_ROHR = '<path d="M6 24h12M30 24h12M24 6v12M24 30v12"/><path d="M18 18h12v12H18z" fill="currentColor"/><path d="M42 18v12M18 6h12M18 42h12"/>';
  CK.css(`
  .g-rohre .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-rohre .nx-brett button{width:var(--z);height:var(--z);border:0;border-radius:7px;padding:0;background:linear-gradient(172deg,#2f2c31,#232125 50%,#1a181b);box-shadow:inset 0 1px 0 #ffffff24,inset 0 0 0 1px #0a090a,inset 0 -4px 0 #111012;cursor:pointer;touch-action:manipulation}
  @media(hover:hover){.g-rohre .nx-brett button:hover{background:linear-gradient(172deg,#403c42,#312e33 50%,#262327)}}
  .g-rohre .nx-brett .an{background:linear-gradient(172deg,color-mix(in srgb,var(--h3) 17%,#2a282c),color-mix(in srgb,var(--h3) 9%,#1b191c))}
  .g-rohre .nx-brett button>svg{width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
  .g-rohre .d{transition:transform .12s ease-out;transform-origin:50px 50px}
  .g-rohre .r0{stroke:#050405;stroke-width:29;opacity:.75}
  .g-rohre .r1{stroke:#6d676c;stroke-width:16;transition:stroke .12s ease-out,stroke-width .12s ease-out}
  .g-rohre .r2{stroke:#fff;stroke-width:4;opacity:.3}.g-rohre .r3{stroke:#8d868b;stroke-width:27}
  .g-rohre .an .r0{stroke:var(--h2);stroke-width:36;opacity:.5}.g-rohre .an .r1{stroke:var(--w,var(--heiss));stroke-width:25}.g-rohre .an .r2{stroke:var(--h5);stroke-width:8;opacity:.75}.g-rohre .an .r3{stroke:#3b383c;stroke-width:34}
  .g-rohre .topf{fill:#1a181b;stroke:#8d868b;stroke-width:7}.g-rohre .an .topf{fill:var(--h5);stroke:var(--w,var(--heiss));stroke-width:9}
  .g-rohre .quelle{fill:var(--h5);stroke:var(--h3);stroke-width:7}`);
  CK.game({
    id: 'rohre', key: '', name: T('Leitungen', 'Conduits'), group: 'mind', desc: T('Drehen, bis alles verbunden ist', 'Turn until it all connects'), scoreLabel: T('Zeit für drei Netze', 'Time for three networks'),
    how: T('Dreh die Leitungen, bis die Hitze aus der Quelle (Quadrat) jedes Stück erreicht. Verbundene Stücke sind dick und heiß. Drei Netze, die Zeit läuft.', 'Turn the conduits until heat from the source (square) reaches every piece. Connected pieces are thick and hot. Three networks against the clock.'),
    icon: I_ROHR, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'low', par: N.par(38, 80, 150), format: v => N.uhr(v * 1000), limit: [5, 7200],
    mount(ctx) {
      const G = { leicht: [3, 4, 4], mittel: [4, 5, 6], schwer: [6, 7, 7] }[ctx.opts.stufe], D = [[0, -1], [1, 0], [0, 1], [-1, 0]], dreh = (m, k) => { k &= 3; return ((m << k) | (m >> (4 - k))) & 15; };
      // Zufälliger Baum über alle Felder, danach verdreht: immer lösbar.
      const netz = n => { const A = n * n, m = Array(A).fill(0), q = Math.floor(n / 2) * n + Math.floor(n / 2), drin = new Set([q]), rand = [q]; while (drin.size < A) { const li = CK.rand() < .7 ? rand.length - 1 : CK.rnd(0, rand.length - 1), i = rand[li], x = i % n, y = Math.floor(i / n), o = CK.shuffle([0, 1, 2, 3]).filter(d => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < n && b < n && !drin.has(b * n + a); }); if (!o.length || bits(m[i]) >= 3) { rand.splice(li, 1); if (!rand.length) { for (const k of drin) if (bits(m[k]) < 4) rand.push(k); } if (o.length && bits(m[i]) === 3 && rand.length < 2) { /* weiter unten */ } else continue; } if (!o.length) continue; const d = o[0], j = (y + D[d][1]) * n + x + D[d][0]; m[i] |= 1 << d; m[j] |= 1 << ((d + 2) & 3); drin.add(j); rand.push(j); } return { n, q, soll: m, k: m.map(v => v === 5 || v === 10 ? CK.rnd(0, 1) : v === 15 ? 0 : CK.rnd(0, 3)) }; };
      const netze = G.map(n => { let a; do a = netz(n); while (a.k.filter((k, i) => dreh(a.soll[i], k) !== a.soll[i]).length < n * n * .5); return a; });
      ctx.el.innerHTML = N.hud([['t', num(0, 1) + ' s', T('Zeit', 'Time')], ['n', '1/3', T('Netz', 'Network')], ['f', 0, T('verbunden', 'connected')]]) + '<div class="nx-feld nx-denk"><div class="nx-brett" role="group"></div></div>';
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx); let brett = $('.nx-brett', feld), nr = 0, z = 'start', t0 = 0, summe = 0, a, winkel = [], maske = [], an = new Map(), zuege = 0, noetig = 0, zeiten = [];
      const glut = CK.denk.glut(ctx);
      // Verbundene Stücke mit ihrem Abstand zur Quelle: je weiter weg, desto kühler
      const fluss = () => { const s = new Map([[a.q, 0]]), l = [a.q]; while (l.length) { const i = l.shift(), x = i % a.n, y = Math.floor(i / a.n); D.forEach(([dx, dy], d) => { if (!(maske[i] >> d & 1)) return; const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= a.n || v >= a.n) return; const j = v * a.n + u; if (!s.has(j) && maske[j] >> ((d + 2) & 3) & 1) { s.set(j, s.get(i) + 1); l.push(j); } }); } return s; };
      const zeig = () => { const neu = fluss(); [...brett.children].forEach((b, i) => { const da = neu.has(i); b.classList.toggle('an', da); if (da) { CK.denk.warm(b, .78 - .3 * Math.min(1, neu.get(i) / (a.n * 2.6))); if (z !== 'start' && !an.has(i)) glut.an(b, .4); } }); const mehr = neu.size - an.size; an = neu; set('f', `${an.size}/${a.n * a.n}`); N.daten(feld, { zustand: z, netz: nr + 1, rest: a.soll.map((s, i) => { let k = 0; while (dreh(maske[i], k) !== s) k++; return k; }).join('') }); return mehr; };
      const bau = () => {
        a = netze[nr]; an = new Map(); maske = a.soll.map((s, i) => dreh(s, a.k[i])); winkel = a.k.map(k => k * 90); a.soll.forEach((s, i) => { let k = 0; while (dreh(maske[i], k) !== s) k++; noetig += k; });
        const e = h(`<div class="nx-brett" role="group" aria-label="${T('Leitungen', 'Conduits')}" style="--n:${a.n}">${a.soll.map((m, i) => { const arm = D.filter((_, d) => m >> d & 1).map(([x, y]) => `${50 + x * 52} ${50 + y * 52}`), w = arm.length > 1 ? `M${arm[0]}L50 50L${arm[1]}` + arm.slice(2).map(e => `M50 50L${e}`).join('') : `M50 50L${arm[0]}`; return `<button type="button" aria-label="${T(`Leitung Reihe ${Math.floor(i / a.n) + 1}, Spalte ${i % a.n + 1}`, `Conduit row ${Math.floor(i / a.n) + 1}, column ${i % a.n + 1}`)}"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="d" style="transform:rotate(${winkel[i]}deg)" fill="none" stroke-linecap="butt" stroke-linejoin="round"><path class="r0" d="${w}"/><path class="r1" d="${w}"/><path class="r2" d="${w}"/><path class="r3" d="${D.map(([x, y], d) => m >> d & 1 ? `M${50 + x * 39} ${50 + y * 39}L${50 + x * 48} ${50 + y * 48}` : '').join('')}"/></g>${i === a.q ? '<path class="quelle" d="M33 27h34q6 0 6 6v34q0 6-6 6H33q-6 0-6-6V33q0-6 6-6z"/>' : bits(m) === 1 ? '<circle class="topf" cx="50" cy="50" r="17"/>' : ''}</svg></button>`; }).join('')}</div>`); brett.replaceWith(e); brett = e; set('n', `${nr + 1}/3`); zeig();
      };
      const dreheEins = (b, rueck) => {
        if (z !== 'spiel') return; const i = [...brett.children].indexOf(b); if (i < 0) return; maske[i] = dreh(maske[i], rueck ? 3 : 1); winkel[i] += rueck ? -90 : 90; $('.d', b).style.transform = `rotate(${winkel[i]}deg)`; zuege++; const m = zeig(); if (m > 0) N.gut(Math.min(14, Math.floor(an.size / (a.n * a.n) * 12) + 1)); else N.ton(260, .05, 'triangle', .2, 190);
        if (an.size < a.n * a.n) return; const s = (performance.now() - t0) / 1000; summe += s; zeiten.push(s); z = 'pause'; zeig(); CK.sound('win'); jubel(ctx, feld, nr < 2 ? T('Verbunden', 'Connected') : N.uhr(summe * 1000), 1000); for (const b of brett.children) glut.an(b, .35); nr++;
        ctx.after(() => { if (nr > 2) { z = 'ende'; return ctx.finish({ score: Math.round(summe * 10) / 10, facts: [[T('Schnellstes Netz', 'Fastest network'), N.uhr(Math.min(...zeiten) * 1000)], [T('Drehungen', 'Turns'), num(zuege)], [T('Nötig gewesen', 'Turns needed'), num(noetig)], [T('Zeit je Stück', 'Time per piece'), num(summe / G.reduce((q, n) => q + n * n, 0), 1) + ' s']] }); } bau(); z = 'spiel'; zeig(); t0 = performance.now(); groesse(); }, 1050);
      };
      const groesse = () => { const n = a.n, w = Math.floor(Math.min((feld.clientWidth - 24) / n, (feld.clientHeight - 50) / n, 120)); brett.style.setProperty('--z', w + 'px'); };
      bau(); groesse(); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      N.los(ctx, feld, { icon: I_ROHR, zu: true, text: T('Tippen dreht ein Stück. Alle müssen mit der Quelle verbunden sein.', 'Tap to turn a piece. All of them have to connect to the source.'), fn() {
        z = 'spiel'; t0 = performance.now(); zeig(); N.druck(ctx, feld, b => dreheEins(b), '.nx-brett button'); N.raster(ctx, feld, () => a.n); ctx.on(feld, 'contextmenu', e => { e.preventDefault(); const b = e.target.closest('.nx-brett button'); if (b && e.button === 2) dreheEins(b, true); });
        ctx.frame(() => { set('t', N.uhr((summe + (z === 'spiel' ? (performance.now() - t0) / 1000 : 0)) * 1000)); });
      } });
    }
  });

  /* ================= Minenfeld ================= */
  const I_MINE = '<path d="M6 6h36v36H6zM18 6v36M30 6v36M6 18h36M6 30h36"/><circle cx="24" cy="24" r="3.500" fill="currentColor"/>';
  // Löst ein Feld nur mit Logik. Gibt true zurück, wenn nie geraten werden muss.
  const logisch = (A, nb, minen, start) => {
    const M = minen.size, offen = new Set(), sicher = [], mine = new Set(), zahl = i => nb[i].reduce((s, j) => s + minen.has(j), 0);
    const auf = i => { const l = [i]; while (l.length) { const k = l.pop(); if (offen.has(k)) continue; offen.add(k); if (!zahl(k)) for (const j of nb[k]) if (!offen.has(j)) l.push(j); } }; auf(start);
    while (offen.size < A - M) {
      const bed = [], da = new Set(); for (const i of offen) { const u = nb[i].filter(j => !offen.has(j) && !mine.has(j)); if (!u.length) continue; const r = zahl(i) - nb[i].filter(j => mine.has(j)).length, k = u.join(); if (!da.has(k)) { da.add(k); bed.push([u, r]); } }
      const restZ = []; for (let i = 0; i < A; i++) if (!offen.has(i) && !mine.has(i)) restZ.push(i); if (restZ.length < 13) bed.push([restZ, M - mine.size]);
      let neu = false; const pruef = (u, r) => { if (!u.length) return; if (r === 0) { u.forEach(i => { if (!offen.has(i)) { auf(i); neu = true; } }); } else if (r === u.length) u.forEach(i => { if (!mine.has(i)) { mine.add(i); neu = true; } }); };
      for (const [u, r] of bed) { pruef(u, r); if (neu) break; } if (neu) continue;
      aussen: for (const [u, r] of bed) for (const [v, s] of bed) { if (u === v || u.length >= v.length || !u.every(i => v.includes(i))) continue; pruef(v.filter(i => !u.includes(i)), s - r); if (neu) break aussen; }
      if (!neu) return false;
    } return true;
  };
  CK.css(`
  .g-minen .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z));touch-action:manipulation}
  .g-minen .nx-brett button{width:var(--z);height:var(--z);display:block;border:0;padding:2px;--t:calc(var(--z)*.11);background:none;cursor:pointer;-webkit-touch-callout:none}
  .g-minen .nx-brett span{--kr:calc(var(--z)*.14);${TASTE};display:grid;place-items:center;height:calc(100% - var(--t));font:800 calc(var(--z)*.52)/1 var(--ui);transition:none}
  @media(hover:hover){.g-minen .nx-brett button:not(.auf,.bumm):hover span{${HOVER}}}
  .g-minen .nx-brett button:not(.auf):active span{${UNTEN}}
  .g-minen .nx-brett .auf span{${MULDE};height:100%;transform:none}
  .g-minen .nx-brett .bumm{z-index:1}.g-minen .nx-brett .bumm span{--w:var(--h3);${HEISS};outline:3px solid var(--ink)}
  .g-minen .nx-brett svg{width:74%;height:74%;overflow:visible}`);
  CK.game({
    id: 'minen', key: '', name: T('Minenfeld', 'Minefield'), group: 'mind', desc: T('Aufdecken ohne Raten', 'Uncover without guessing'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jede Zahl sagt, wie viele Minen direkt daneben liegen. Je mehr, desto heißer. Deck alles andere auf. Du musst nie raten, es geht immer mit Logik.', 'Each number tells you how many mines touch it. The more, the hotter. Uncover everything else. You never have to guess, logic always works.'),
    icon: I_MINE, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(760, 730, 690), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { a: 7, b: 8, m: 8, s: 60 }, mittel: { a: 7, b: 10, m: 13, s: 130 }, schwer: { a: 7, b: 12, m: 18, s: 240 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.hud([['m', K.m, T('Minen übrig', 'Mines left')], ['f', '0 %', T('aufgedeckt', 'uncovered')], ['t', num(0, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Minenfeld', 'Minefield')}"></div></div><div class="nx-leiste"><button class="btn small" type="button" data-graben aria-pressed="true">${T('Aufdecken', 'Uncover')}</button><button class="btn small" type="button" data-flagge aria-pressed="false">${T('Flagge setzen', 'Place flag')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), set = N.setzer(ctx), hoch = feld.clientWidth < 620, n = hoch ? K.a : K.b, r = hoch ? K.b : K.a, A = n * r, FREI = A - K.m; passt(ctx, feld, brett, n, r, { rand: 50, min: hoch ? 45 : 50, max: 92 }); brett.style.setProperty('--n', n); const glut = D.glut(ctx);
      brett.innerHTML = Array.from({ length: A }, () => '<button type="button"><span></span></button>').join(''); const kn = [...brett.children];
      const nb = kn.map((_, i) => { const x = i % n, y = Math.floor(i / n), l = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && x + a < n && y + b >= 0 && y + b < r) l.push(i + b * n + a); return l; });
      let minen = null, z = 'start', offen = new Set(), flaggen = new Set(), t0 = 0, modus = 'graben', graben = 0, schnell = 0;
      const FLAGGE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 45V4" stroke="#efe9e2" stroke-width="5" stroke-linecap="round"/><path d="M14 5l28 11-28 11z" fill="var(--h3)" stroke="var(--h5)" stroke-width="1.500"/></svg>', MINE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2v44M2 24h44M8.500 8.500l31 31M39.500 8.500l-31 31" stroke="var(--h4)" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="24" r="14" fill="#0d0c0e" stroke="var(--h3)" stroke-width="2"/><circle cx="19" cy="18" r="3.500" fill="#efe9e2" opacity=".8"/></svg>';
      const zahl = i => nb[i].reduce((s, j) => s + minen.has(j), 0);
      const name = i => { const p = T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}: `, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: `); kn[i].setAttribute('aria-label', p + (offen.has(i) ? (zahl(i) || T('leer', 'empty')) : flaggen.has(i) ? T('Flagge', 'flag') : T('zugedeckt', 'covered'))); };
      const melde = () => { set('m', num(K.m - flaggen.size)); set('f', num(offen.size / FREI * 100) + ' %'); N.daten(feld, { zustand: z, offen: offen.size, sicher: minen && z === 'spiel' ? kn.findIndex((_, i) => !offen.has(i) && !minen.has(i)) : '', mine: minen ? [...minen][0] : '' }); };
      const lege = s => { const tabu = new Set([s, ...nb[s]]), pl = kn.map((_, i) => i).filter(i => !tabu.has(i)); for (let v = 0; v < 900; v++) { const m = new Set(CK.shuffle(pl).slice(0, K.m)); if (logisch(A, nb, m, s)) { minen = m; break; } if (v === 899) minen = m; } };
      const zeigFeld = (i, d) => { const b = kn[i], s = b.firstChild; b.classList.add('auf'); const q = zahl(i); s.textContent = q || ''; s.style.color = CK.heatText((q - 1) / 4); name(i); N.anim(ctx, s, [{ opacity: 0 }, { opacity: 1 }], 120, { delay: Math.min(400, d * 26), fill: 'backwards' }); };
      const auf = start => { let l = [[start, 0]], neu = 0; while (l.length) { const [i, d] = l.shift(); if (offen.has(i) || flaggen.has(i) && i !== start) continue; offen.add(i); neu++; zeigFeld(i, d); if (!zahl(i)) for (const j of nb[i]) if (!offen.has(j)) l.push([j, d + 1]); } return neu; };
      const schluss = (sieg, wo) => {
        const s = (performance.now() - t0) / 1000; z = 'ende'; melde(); let p = Math.round(offen.size / FREI * 400);
        if (sieg) { p = 600 + Math.round(400 * klemm(1 - (s - K.s * .25) / (K.s * 1.5), 0, 1)); jubel(ctx, feld, T('Alles frei', 'All clear'), 1200); CK.sound('win'); [...minen].forEach((i, k) => ctx.after(() => { kn[i].firstChild.innerHTML = FLAGGE; glut.an(kn[i], .5); }, k * 40)); }
        else { kn[wo].classList.add('bumm'); CK.sound('erupt', .6); glut.an(kn[wo], 1.1, 90); [...minen].forEach((i, k) => ctx.after(() => { kn[i].firstChild.innerHTML = MINE; glut.an(kn[i], .6); }, k * 45)); }
        ctx.after(() => ctx.finish({ score: p, note: sieg ? '' : T('Das war eine Mine. Ein fertiges Feld gibt mindestens 600 Punkte.', 'That was a mine. A finished field gives at least 600 points.'), facts: [[T('Aufgedeckt', 'Uncovered'), num(offen.size / FREI * 100) + ' %'], [T('Zeit', 'Time'), N.uhr(s * 1000)], [T('Klicks', 'Clicks'), num(graben)], [T('Größte Fläche', 'Largest opening'), num(schnell)]] }), sieg ? 1300 : 1500);
      };
      const flagge = i => { if (z !== 'spiel' || offen.has(i)) return; if (flaggen.has(i)) { flaggen.delete(i); kn[i].firstChild.innerHTML = ''; CK.sound('tick'); } else { flaggen.add(i); kn[i].firstChild.innerHTML = FLAGGE; N.ton(520, .08, 'triangle', .28, 700); N.anim(ctx, kn[i].firstChild.firstChild, [{ opacity: 0 }, { opacity: 1 }], 100); } name(i); melde(); };
      const grab = i => {
        if (z !== 'spiel' || flaggen.has(i)) return; let ziele = [i];
        if (offen.has(i)) { if (!zahl(i) || nb[i].filter(j => flaggen.has(j)).length !== zahl(i)) return; ziele = nb[i].filter(j => !offen.has(j) && !flaggen.has(j)); if (!ziele.length) return; }
        if (!minen) { lege(i); t0 = performance.now(); } graben++; const m = ziele.find(j => minen.has(j)); if (m !== undefined) return schluss(false, m);
        let neu = 0; for (const j of ziele) neu += auf(j); schnell = Math.max(schnell, neu); if (neu > 3) { N.gut(Math.min(12, neu >> 1)); N.puff(.15, .15, 1500); } else CK.sound('click'); glut.an(kn[i], Math.min(.32, .14 + neu * .01), Math.min(150, 34 + neu * 5)); melde(); if (offen.size >= FREI) schluss(true);
      };
      const setModus = m => { modus = m; $('[data-graben]', ctx.el).setAttribute('aria-pressed', m === 'graben'); $('[data-flagge]', ctx.el).setAttribute('aria-pressed', m === 'flagge'); }; melde();
      kn.forEach((b, i) => b.setAttribute('aria-label', T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}: zugedeckt`, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: covered`)));
      N.los(ctx, feld, { icon: I_MINE, text: hoch ? T('Tippen deckt auf, lange drücken setzt eine Flagge.', 'Tap to uncover, press and hold to place a flag.') : T('Links aufdecken, rechts Flagge setzen. Mit Tastatur: Pfeile, Leertaste, F.', 'Left click to uncover, right click to flag. Keyboard: arrows, space, F.'), fn() {
        z = 'spiel'; melde(); let lang = null, erledigt = false; const idx = e => { const b = e.target.closest?.('.nx-brett button'); return b ? kn.indexOf(b) : -1; };
        ctx.on(brett, 'pointerdown', e => { const i = idx(e); erledigt = false; if (i < 0 || e.button) return; clearTimeout(lang); if (e.pointerType !== 'mouse') lang = ctx.after(() => { erledigt = true; flagge(i); navigator.vibrate?.(20); }, 380); });
        for (const t of ['pointerup', 'pointercancel', 'pointerleave']) ctx.on(brett, t, () => clearTimeout(lang));
        ctx.on(brett, 'click', e => { const i = idx(e); if (i < 0 || erledigt) { erledigt = false; return; } if (modus === 'flagge' && !offen.has(i)) flagge(i); else grab(i); });
        ctx.on(brett, 'contextmenu', e => { e.preventDefault(); const i = idx(e); if (i >= 0 && !erledigt && e.pointerType !== 'touch') flagge(i); });
        ctx.on(document, 'keydown', e => { if (e.key.toLowerCase() === 'f' && ohneStrg(e)) { const i = kn.indexOf(document.activeElement); if (i >= 0) flagge(i); else setModus(modus === 'graben' ? 'flagge' : 'graben'); } }); N.raster(ctx, brett, () => n);
        ctx.on($('[data-graben]', ctx.el), 'click', () => setModus('graben')); ctx.on($('[data-flagge]', ctx.el), 'click', () => setModus('flagge'));
        ctx.frame(() => { if (z === 'spiel' && minen) set('t', N.uhr(performance.now() - t0)); });
      } });
    }
  });
}
