/* Neue Spiele 3: Magma 2048, Fackelgitter, Lavarohre, Minenfeld. Braucht CK.neu aus neu-1.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm } = N;
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  // Brett mittig ins Feld einpassen: --z ist die Kantenlänge einer Zelle.
  const passt = N.passt = (ctx, feld, brett, sp, ze, o = {}) => {
    const rand = o.rand ?? 20, unten = o.unten || 0; if (o.min) feld.style.minHeight = ze * o.min + rand + unten + 'px';
    const f = () => { const z = Math.floor(Math.min((feld.clientWidth - rand) / sp, (feld.clientHeight - rand - unten) / ze, o.max || 96)); brett.style.setProperty('--z', z + 'px'); };
    f(); const r = new ResizeObserver(f); r.observe(feld); ctx.clean(() => r.disconnect());
  };
  CK.css(`
  .nx-denk{display:grid;place-items:center;padding-bottom:var(--unten,0px);background:linear-gradient(var(--nx-rock2),var(--nx-rock))}
  .nx-brett{position:relative;--z:60px}
  .nx-leiste{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:0 12px 14px}
  .nx-leiste .btn[aria-pressed=true]{background:var(--nx-lava);color:#2b1400}
  .nx-jubel{position:absolute;inset:0;z-index:6;display:grid;place-items:center;pointer-events:none;font:400 clamp(26px,7vw,44px)/1.1 var(--display,var(--ui));color:var(--nx-sun);-webkit-text-stroke:9px var(--nx-rock);paint-order:stroke fill;text-align:center}`);
  // Gemalte Kulisse hinter dem Brett: ein Standbild aus den Farben des Themes, Schmuck am Rand, Ruhe in der Mitte
  CK.css('.nx-kul{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}:where(.nx-kul~*){position:relative}.nx-kul~.nx-brett,.nx-kul~.aufg,.nx-kul~.pad10{z-index:1}');
  const M = CK.feel.bild('teile'), mi = M.mix, spiegel = s => s + `<g transform="translate(1000 0) scale(-1 1)">${s}</g>`, scheibe = (x, y, l) => l.map(([r, f, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o || 1}"/>`).join('');
  const KUL = {
    // Schmelzhöhle: Tropfsteine, Lavafälle links und rechts, unten der Glutsee
    ofen: () => scheibe(500, 400, [[430, mi('rock2', 'click', 14)], [320, mi('rock2', 'click', 26)], [220, mi('rock2', 'click', 38)]]) + M.pfad(M.zapfen(4, 34, 11, 120, 0), mi('rock2', 'rock', 50)) + spiegel(M.pfad('M96-10h50q-10 120 6 210t-4 230H84q18-120 6-220T96-10z', mi('click', 'rock', 16)) + M.pfad('M110-10h18q-8 130 6 220t-6 220h-18q12-130 2-220T110-10z', mi('lava', 'click', 28)))
      + spiegel(M.pfad('M-10-10H88q-34 90 2 170T70 330L96 430H-10z', mi('rock', 'rock2', 48)) + M.pfad('M-10-10H40q-24 100-4 200t-10 240H-10z', mi('rock', 'rock2', 22)) + M.pfad('M88-10h12q-34 90 2 170T82 330l26 100H96L70 330q56-90 20-170T88-10z', mi('rock', 'click', 45)) + M.pfad('M170 430l10-120 26-14 24 20 16-34 34 6 12 60 30 82z', mi('rock', 'click', 14)) + M.pfad('M246 282l34 6 12 60 30 82h-30l-24-84z', mi('rock', 'click', 40)))
      + M.pfad(M.zapfen(9, 8, 14, 84, 0), 'var(--rock)') + M.pfad('M-10 388q90-16 180 0t180 0 180 0 180 0 180 0 180 0V430H-10z', 'var(--click)') + M.pfad('M-10 402q70-12 140 0t140 0 140 0 140 0 140 0 140 0 180 0V430H-10z', 'var(--lava)'),
    // Bohrschacht: Gesteinsschichten mit Glutadern und Kristallen
    schacht: () => M.pfad('M-10-10H1010V430H-10z', mi('rock2', 'sky1', 12)) + [[70, 30], [150, 6], [236, 40], [318, 64], [382, 90]].map(([y, p], i) => M.pfad(`M-10 ${y}q120-${22 + i * 4} 250-4t260 6 250-14 270 4V430H-10z`, mi('rock2', 'rock', p))).join('')
      + spiegel(M.pfad('M-10 226q80-26 150-10t150-14q-70 34-146 32t-154 18z', mi('click', 'rock', 46)) + M.pfad('M-10 234q74-18 140-8t96-6q-50 16-104 14t-132 12z', mi('lava', 'click', 60)) + M.pfad('M-10 330q60-10 100 2t70-2q-40 18-74 16t-96 4z', mi('click', 'rock', 60)) + M.kristall(130, 426, 62, 34, mi('type', 'rock', 66), mi('type', 'rock', 48), mi('type', 'sun', 8)) + M.kristall(44, 420, 170, -12, mi('type', 'rock', 55), mi('type', 'rock', 30), mi('type', 'sun', 25)) + M.kristall(86, 428, 118, 12, mi('type', 'rock', 60), mi('type', 'rock', 38), mi('type', 'sun', 15)) + M.kristall(226, 98, 56, 150, mi('mind', 'rock', 60), mi('mind', 'rock', 35), mi('mind', 'sun', 40)) + M.kristall(196, 92, 40, 196, mi('mind', 'rock', 66), mi('mind', 'rock', 44), mi('mind', 'sun', 20)))
      + M.punkte(12, 40, 0, 0, 1000, 420, 4, mi('rock', 'rock2', 30), .7),
    // Grabungsfeld am Hang: oben Dämmerung, unten Erde mit Magmablasen
    grabung: () => M.pfad('M-10-10H1010V430H-10z', mi('sky1', 'rock', 34)) + scheibe(500, 170, [[300, mi('sky1', 'sky2', 40), .3], [200, mi('sky1', 'sky2', 70), .35]]) + M.pfad(M.grat(17, 190, 130, 7, 0), mi('rock2', 'sky1', 30)) + M.pfad(M.grat(29, 236, 80, 9, 1), mi('reflex', 'rock', 74)) + M.pfad('M-10 262q130-26 260-6t260 4 250-10 250 6V430H-10z', mi('rock2', 'rock', 30)) + M.pfad('M-10 262q130-26 260-6t260 4 250-10 250 6v12q-120-14-250-4t-250 10-260-4-260 6z', mi('reflex', 'rock', 30)) + M.pfad('M-10 344q140 18 280 0t270 6 240-8 230 6V430H-10z', 'var(--rock)')
      + spiegel(scheibe(70, 330, [[34, mi('click', 'rock', 60)], [24, 'var(--click)'], [13, 'var(--lava)']]) + scheibe(168, 388, [[26, mi('click', 'rock', 60)], [18, 'var(--click)'], [9, 'var(--lava)']]) + scheibe(226, 316, [[17, mi('click', 'rock', 60)], [11, 'var(--click)']]) + M.farn(-10, 268, 150, -46, mi('reflex', 'rock', 60)) + M.farn(30, 272, 100, -74, mi('reflex', 'rock', 40))),
    // Rechentempel: großes Sonnenrad mit Punkten und Strichen
    rad: () => { const f = p => mi('rock2', 'mind', p), z = (n, r, w, l, c) => Array.from({ length: n }, (_, i) => `<rect x="${500 - w / 2}" y="${210 - r - l}" width="${w}" height="${l}" rx="${w / 3}" fill="${c}" transform="rotate(${i * 360 / n} 500 210)"/>`).join(''); return M.punkte(31, 50, 0, 0, 1000, 420, 1.8, 'var(--sun)', .3) + scheibe(500, 210, [[330, f(7)], [312, f(15)], [262, f(6)], [250, f(12)], [196, f(5)]]) + z(40, 268, 9, 36, f(26)) + z(20, 204, 22, 38, f(20)) + M.pfad(M.grat(37, 416, 60, 13, 0), 'var(--rock)'); }
  }, fertig = {};
  N.kulisse = (feld, name) => { fertig[name] = fertig[name] || M.svg('nx-kul k-' + name, KUL[name]()); feld.insertAdjacentHTML('afterbegin', fertig[name]); };
  const jubel = N.jubel = (ctx, feld, text, ms = 900) => { const e = h('<div class="nx-jubel"></div>'); e.textContent = text; feld.append(e); N.anim(ctx, e, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .25 }, { transform: 'scale(1)', opacity: 1, offset: .8 }, { transform: 'scale(1)', opacity: 0 }], ms); ctx.after(() => e.remove(), ms - 20); };

  /* ================= Magma 2048 ================= */
  const I_MAGMA = '<path d="M7 7h15v15H7zM26 7h15v15H26zM7 26h15v15H7z"/><path d="M26 41l5-12h5l5 12z"/><path d="M12 12h4v2.500l-4 3.500h5"/><path d="M33.500 11v7M36 16h-6l3.500-5"/>';
  CK.css(`
  .g-magma .nx-feld{touch-action:none}
  .g-magma .nx-brett{width:calc(var(--z)*4 + 10px);height:calc(var(--z)*4 + 10px);padding:5px;border-radius:18px;background:var(--nx-rock);box-shadow:0 7px 0 color-mix(in srgb,var(--nx-rock),#000 40%)}
  .g-magma .grund{position:absolute;inset:5px;display:grid;grid-template:repeat(4,1fr)/repeat(4,1fr)}.g-magma .grund i{margin:4px;border-radius:12px;background:var(--nx-rock2);opacity:.55}
  .g-magma .st{position:absolute;left:5px;top:5px;width:var(--z);height:var(--z);padding:4px;transform:translate(calc(var(--x)*var(--z)),calc(var(--y)*var(--z)));transition:transform .11s ease-out}
  .g-magma .st b{display:grid;place-items:center;height:100%;border-radius:12px;background:var(--f);color:var(--s);font:400 calc(var(--z)*var(--gr,.42))/1 var(--display,var(--ui));font-variant-numeric:tabular-nums;box-shadow:inset 0 calc(var(--z)*-.09) 0 #0003}
  .g-magma .st.stein b{background:#6b6470;color:#fff}.g-magma .st.stein svg{width:62%;fill:none;stroke:#3d3742;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
  .g-magma .calm .st,.calm .g-magma .st{transition:none}`);
  CK.game({
    id: 'magma', key: '', name: 'Magma 2048', group: 'mind', desc: T('Gleiche Steine verschmelzen', 'Merge matching stones'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieb alle Steine in eine Richtung. Gleiche Zahlen verschmelzen. Kalter Basalt blockiert, bis du direkt daneben etwas verschmilzt.', 'Slide all stones in one direction. Equal numbers merge. Cold basalt blocks the way until you merge something right next to it.'),
    icon: I_MAGMA, isNew: true, tags: ['logik', 'zahlen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(5000, 4000, 3000), unit: T('Punkte', 'points'), limit: [0, 400000],
    mount(ctx) {
      const K = { leicht: { b: 0, u: 3 }, mittel: { b: 20, u: 2 }, schwer: { b: 10, u: 1 } }[ctx.opts.stufe], M = 4;
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['g', 2, T('Größter Stein', 'Biggest stone')], ...(K.b ? [['b', K.b, T('Züge bis Basalt', 'Moves to basalt')]] : [['z', 0, T('Züge', 'Moves')]])]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="application" aria-label="${T('Spielfeld 4 mal 4, Pfeiltasten schieben', 'Board 4 by 4, arrow keys slide')}"><div class="grund">${'<i></i>'.repeat(16)}</div></div></div><div class="nx-leiste"><button class="btn small" type="button" data-zur></button><button class="btn small" type="button" data-aus>${T('Runde beenden', 'End round')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), set = N.setzer(ctx), farbe = N.farben(feld), kZur = $('[data-zur]', ctx.el), kAus = $('[data-aus]', ctx.el); passt(ctx, feld, brett, 4, 4, { rand: 34, max: 104 }); N.kulisse(feld, 'ofen');
      const REIHE = ['--c1', '--sun', '--mind', '--lava', '--sky2', '--click', '--sky1', '--reflex', '--type', '--sea', '--c2', '--sun', '--lava'];
      let st = [], z = 'start', punkte = 0, zuege = 0, bis = K.b, frei = K.u, alt = null, gr = 2, merges = 0, basalt = 0, maxM = 0, zeigP = 0;
      const bei = (x, y) => st.find(s => s.x === x && s.y === y && !s.weg), leer = () => { const l = []; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (!bei(x, y)) l.push([x, y]); return l; };
      const male = s => { if (s.v) { const i = Math.log2(s.v) - 1, n = REIHE[Math.min(i, REIHE.length - 1)], rgb = farbe(n).match(/\d+/g).map(Number), hell = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000; s.el.style.setProperty('--f', farbe(n)); s.el.style.setProperty('--s', hell > 118 ? '#2a0d20' : '#fff'); s.el.style.setProperty('--gr', [.42, .39, .32, .25, .2, .17][String(s.v).length - 1]); s.el.firstChild.textContent = s.v; } s.el.style.setProperty('--x', s.x); s.el.style.setProperty('--y', s.y); };
      const neu = (x, y, v) => { const s = { x, y, v, el: h(`<div class="st${v ? '' : ' stein'}"><b>${v ? '' : '<svg viewBox="0 0 48 48"><path d="M14 8l6 12-8 9 9 11M20 20l14-6M21 29l15 5"/></svg>'}</b></div>`) }; st.push(s); male(s); brett.append(s.el); N.anim(ctx, s.el.firstChild, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 170, { delay: 70, fill: 'backwards' }); return s; };
      const zufall = () => { const l = leer(); if (l.length) neu(...CK.pick(l), CK.rand() < .9 ? 2 : 4); };
      const melde = () => { const r = []; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const s = bei(x, y); r.push(s ? s.v || 'x' : 0); } N.daten(feld, { zustand: z, brett: r.join(','), punkte, zuege }); };
      const anzeige = () => { if (CK.fx?.count) CK.fx.count($('[data-p]', ctx.el), zeigP, punkte, 260); else set('p', num(punkte)); zeigP = punkte; set('g', num(gr)); if (K.b) set('b', num(bis)); else set('z', num(zuege)); kZur.textContent = T(`Zug zurück (${frei})`, `Undo (${frei})`); kZur.disabled = !frei || !alt || z !== 'spiel'; kAus.disabled = z !== 'spiel'; };
      const geht = () => { if (leer().length) return true; return st.some(s => s.v && [[1, 0], [0, 1]].some(([a, b]) => { const q = bei(s.x + a, s.y + b); return q && q.v === s.v; })); };
      const schluss = () => { if (z !== 'spiel') return; z = 'ende'; melde(); anzeige(); ctx.after(() => ctx.finish({ score: punkte, note: gr >= 2048 ? T('2048 erreicht. Der Vulkan verneigt sich.', '2048 reached. The volcano takes a bow.') : '', facts: [[T('Größter Stein', 'Biggest stone'), num(gr)], [T('Züge', 'Moves'), num(zuege)], [T('Verschmolzen', 'Merges'), num(merges)], [T('Basalt gesprengt', 'Basalt broken'), num(basalt)]] }), 700); };
      const schieb = (dx, dy) => {
        if (z !== 'spiel') return; const vor = { st: st.map(s => [s.x, s.y, s.v]), punkte, zuege, bis, gr, merges, basalt }, ord = [...st].sort((a, b) => (b.x - a.x) * dx + (b.y - a.y) * dy); let bewegt = false; const zu = [];
        for (const s of ord) {
          if (!s.v) continue; let x = s.x, y = s.y; while (true) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= M || b >= M) break; const q = bei(a, b); if (!q) { x = a; y = b; continue; } if (q.v && q.v === s.v && !q.neu) { x = a; y = b; zu.push([s, q]); q.neu = true; s.weg = true; } break; }
          if (x !== s.x || y !== s.y) { bewegt = true; s.x = x; s.y = y; s.el.style.setProperty('--x', x); s.el.style.setProperty('--y', y); }
        }
        if (!bewegt) { N.anim(ctx, brett, [{ transform: 'none' }, { transform: `translate(${dx * 6}px,${dy * 6}px)` }, { transform: 'none' }], 130); return; }
        alt = vor; zuege++; let hoch = 0, neuGr = false; const spreng = new Set();
        for (const [s, q] of zu) { q.v *= 2; q.neu = false; punkte += q.v; merges++; hoch = Math.max(hoch, q.v); if (q.v > gr) { gr = q.v; neuGr = true; } const e = s.el; ctx.after(() => { e.remove(); male(q); N.anim(ctx, q.el.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], 170); }, ctx.reduced ? 0 : 90); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = bei(q.x + a, q.y + b); if (w && !w.v) spreng.add(w); } if (q.v >= 64) ctx.after(() => N.burst(q.el, Math.min(26, 4 + Math.log2(q.v) * 2)), 90); }
        st = st.filter(s => !s.weg); maxM = Math.max(maxM, zu.length); for (const w of spreng) { basalt++; punkte += 20; N.burst(w.el, 12, '#8b828f'); N.puff(.18, .3, 1400); w.el.remove(); st = st.filter(s => s !== w); }
        if (hoch) { N.gut(Math.log2(hoch) - 1); if (zu.length > 1) N.ton(N.leiter(Math.log2(hoch) + 1), .14, 'triangle', .2, 0, .06); } else N.ton(180, .05, 'triangle', .16, 130);
        if (neuGr && gr >= 128) { jubel(ctx, feld, num(gr) + '!'); CK.fx?.erupt?.(Math.min(1, Math.log2(gr) / 11)); N.ruettel(brett, .6); }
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

  /* ================= Fackelgitter ================= */
  const I_FACKEL = '<path d="M20 26h8l-2 18h-4zM24 4c6 6 8 9 8 13a8 8 0 0 1-16 0c0-3 2-5 4-7 0 3 1 4 3 5 1-4 0-7 1-11z"/><path d="M4 24h7M37 24h7M8 12l4 3M40 12l-4 3"/>';
  CK.css(`
  .g-lichter .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-lichter .nx-brett button{width:var(--z);height:var(--z);padding:5px;border:0;background:none;cursor:pointer;touch-action:manipulation}
  .g-lichter .nx-brett span{display:grid;place-items:center;height:100%;border-radius:16px;background:color-mix(in srgb,var(--nx-rock),#000 22%);box-shadow:inset 0 -6px 0 #0004;position:relative;transition:transform .09s}
  .g-lichter .nx-brett button:active span{transform:scale(.93)}
  .g-lichter .nx-brett svg{width:74%;height:74%;overflow:visible}
  .g-lichter .fl{transform-origin:24px 27px;transition:transform .16s,opacity .16s;transform:scale(.1);opacity:0}.g-lichter .an .fl{transform:none;opacity:1}
  .g-lichter .an span{background:var(--nx-click)}
  .g-lichter .tipp span{outline:4px solid var(--nx-sun);outline-offset:-2px}`);
  // Nullraum der Druckmatrix: Kombinationen, die nichts ändern. Damit lässt sich die kürzeste Lösung bestimmen.
  const nullraum = n => {
    const A = n * n, kreuz = i => { const x = i % n, y = Math.floor(i / n); let m = 1 << i; if (x) m |= 1 << (i - 1); if (x < n - 1) m |= 1 << (i + 1); if (y) m |= 1 << (i - n); if (y < n - 1) m |= 1 << (i + n); return m; };
    const zeilen = []; const basis = []; for (let i = 0; i < A; i++) { let m = kreuz(i), w = 1 << i; for (const [p, zm, zw] of zeilen) if (m >> p & 1) { m ^= zm; w ^= zw; } if (m) { zeilen.push([31 - Math.clz32(m), m, w]); } else basis.push(w); }
    let alle = [0]; for (const b of basis) alle = alle.concat(alle.map(a => a ^ b)); return { kreuz, alle };
  };
  const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  CK.game({
    id: 'lichter', key: '', name: T('Fackelgitter', 'Torch Grid'), group: 'mind', desc: T('Alle Fackeln anzünden', 'Light every torch'), scoreLabel: T('Punkte aus 5 Räumen', 'Points from 5 rooms'),
    how: T('Jeder Druck schaltet die Fackel und ihre direkten Nachbarn um. Zünde alle an, mit möglichst wenigen Zügen.', 'Each press flips a torch and its direct neighbours. Light them all in as few moves as you can.'),
    icon: I_FACKEL, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(740, 700, 640), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { n: 3, k: [1, 2, 3, 4, 5], s: 12 }, mittel: { n: 4, k: [2, 3, 4, 5, 6], s: 24 }, schwer: { n: 5, k: [4, 5, 7, 8, 10], s: 45 } }[ctx.opts.stufe], n = K.n, A = n * n, VOLL = (1 << A) - 1, { kreuz, alle } = nullraum(n), RAUM = 5;
      const kurz = m => alle.reduce((b, a) => bits(m ^ a) < bits(b) ? m ^ a : b, m);
      const raeume = K.k.map(k => { let w = 0, v = 0; do { w = CK.shuffle([...Array(A).keys()]).slice(0, k).reduce((m, i) => m | 1 << i, 0); } while (bits(kurz(w)) < k && ++v < 60); return w; });
      ctx.el.innerHTML = N.hud([['r', `1/${RAUM}`, T('Raum', 'Room')], ['p', 0, T('Punkte', 'Points')], ['z', '0', T('Züge', 'Moves')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Fackeln', 'Torches')}" style="--n:${n}">${Array.from({ length: A }, () => `<button type="button"><span><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 28h10l-2.500 17h-5z" fill="var(--nx-sky2)"/><path d="M17 25h14v5H17z" fill="var(--nx-rock2)"/><g class="fl"><path d="M24 0c8 8 11 11 11 17a11 11 0 0 1-22 0c0-4 2-7 5-9 0 4 1 5 3 6 2-5 1-9 3-14z" fill="var(--nx-lava)"/><path d="M24 12c4 4 6 6 6 9a6 6 0 0 1-12 0c0-3 3-4 6-9z" fill="#fff6d8"/></g></svg></span></button>`).join('')}</div></div><div class="nx-leiste"><button class="btn small" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn small" type="button" data-neu>${T('Raum von vorn', 'Restart room')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), kn = [...brett.children], set = N.setzer(ctx); passt(ctx, feld, brett, n, n, { max: 104 }); feld.insertAdjacentHTML('afterbegin', CK.feel.bild('tempel').replace('class="tempel"', 'class="nx-kul"')); feld.style.background = 'var(--case)';
      let raum = 0, an = 0, rest = 0, zuege = 0, minZ = 0, tipps = 0, z = 'start', t0 = 0, punkte = 0, alleZ = 0, alleMin = 0, alleT = 0, perfekt = 0, start = performance.now();
      const zeig = () => { kn.forEach((b, i) => { const a = !!(an >> i & 1); b.classList.toggle('an', a); b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}`, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}`)); }); set('z', T(`${zuege} (mind. ${minZ})`, `${zuege} (min. ${minZ})`)); N.daten(feld, { zustand: z, raum: raum + 1, loesung: kurz(rest).toString(2).padStart(A, '0').split('').reverse().join('') }); };
      const bau = () => { rest = raeume[raum]; an = VOLL; for (let i = 0; i < A; i++) if (rest >> i & 1) an ^= kreuz(i); minZ = bits(kurz(rest)); zuege = 0; kn.forEach(b => b.classList.remove('tipp')); set('r', `${raum + 1}/${RAUM}`); zeig(); };
      const druck = b => {
        if (z !== 'spiel') return; const i = kn.indexOf(b); an ^= kreuz(i); rest ^= 1 << i; zuege++; kn.forEach(x => x.classList.remove('tipp')); N.ton(200 + bits(an) * 22, .09, 'triangle', .28, 300 + bits(an) * 30); if (an !== VOLL) return zeig();
        z = 'pause'; const s = (performance.now() - t0) / 1000, p = Math.max(20, 100 + Math.round(60 * minZ / Math.max(minZ, zuege)) + Math.round(40 * klemm(1 - (s - K.s * .3) / (K.s * (1 + raum * .4)), 0, 1)) - tipps * 15); punkte += p; alleZ += zuege; alleMin += minZ; alleT += s; if (zuege <= minZ && !tipps) perfekt++;
        zeig(); set('p', num(punkte)); CK.sound('win'); jubel(ctx, feld, '+' + p, 1000); kn.forEach((x, k) => ctx.after(() => { N.anim(ctx, x.firstChild, [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], 260); if (k % 3 === 0) N.burst(x, 5); }, k * 22)); raum++;
        ctx.after(() => { if (raum >= RAUM) { z = 'ende'; ctx.finish({ score: punkte, note: perfekt === RAUM ? T('Alle Räume auf dem kürzesten Weg gelöst.', 'Every room solved the shortest way.') : '', facts: [[T('Kürzester Weg', 'Shortest solution'), `${perfekt}/${RAUM}`], [T('Züge', 'Moves'), T(`${alleZ} (mind. ${alleMin})`, `${alleZ} (min. ${alleMin})`)], [T('Zeit je Raum', 'Time per room'), num(alleT / RAUM, 1) + ' s'], [T('Tipps', 'Hints'), num(tippsG)]] }); return; } tipps = 0; z = 'spiel'; t0 = performance.now(); bau(); N.anim(ctx, brett, [{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 240); }, 1050);
      };
      let tippsG = 0; const tipp = () => { if (z !== 'spiel') return; const m = kurz(rest), i = CK.shuffle(kn.map((_, i) => i).filter(i => m >> i & 1))[0]; if (i === undefined || kn.some(b => b.classList.contains('tipp'))) return; tipps++; tippsG++; kn[i].classList.add('tipp'); CK.sound('tick'); };
      z = 'start'; bau();
      N.los(ctx, feld, { icon: I_FACKEL, text: T('Ein Druck schaltet die Fackel und ihre Nachbarn oben, unten, links und rechts um.', 'One press flips a torch and its neighbours above, below, left and right.'), fn() {
        z = 'spiel'; t0 = performance.now(); zeig(); N.druck(ctx, brett, druck); N.raster(ctx, brett, () => n); ctx.on($('[data-tipp]', ctx.el), 'click', tipp); ctx.on($('[data-neu]', ctx.el), 'click', () => { if (z === 'spiel' && zuege) { const g = zuege; bau(); zuege = g; zeig(); CK.sound('tick'); } });
      } });
    }
  });

  /* ================= Lavarohre ================= */
  const I_ROHR = '<path d="M4 13h13a8 8 0 0 1 8 8v6a8 8 0 0 0 8 8h11"/><path d="M4 23h7a4 4 0 0 1 4 4v6c0 7 6 12 13 12h16" opacity="0"/><path d="M9 8v10M39 30v10"/><circle cx="37" cy="12" r="6"/><path d="M37 9v3l2 2"/>';
  CK.css(`
  .g-rohre .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z));border-radius:14px;background:color-mix(in srgb,var(--nx-rock),#000 25%);box-shadow:0 0 0 8px color-mix(in srgb,var(--nx-rock),#000 25%)}
  .g-rohre .nx-brett button{width:var(--z);height:var(--z);border:0;padding:1.5px;background:none;cursor:pointer;touch-action:manipulation}
  .g-rohre .nx-brett button>svg{width:100%;height:100%;display:block;border-radius:9px;background:var(--nx-rock2)}
  .g-rohre .d{transition:transform .13s ease-out;transform-origin:50px 50px}
  .g-rohre .r0{stroke:color-mix(in srgb,var(--nx-rock),#000 45%);stroke-width:36}.g-rohre .r1{stroke:color-mix(in srgb,var(--c3),#fff 24%);stroke-width:26}.g-rohre .r2{stroke:color-mix(in srgb,var(--c3),#fff 52%);stroke-width:7;transition:stroke .12s,stroke-width .12s}
  .g-rohre .an .r1{stroke:var(--nx-click)}.g-rohre .an .r2{stroke:var(--nx-lava);stroke-width:14}
  .g-rohre .topf{fill:color-mix(in srgb,var(--c3),#fff 24%);stroke:color-mix(in srgb,var(--nx-rock),#000 45%);stroke-width:5}.g-rohre .an .topf{fill:var(--nx-lava)}
  .g-rohre .quelle{fill:var(--nx-lava);stroke:var(--nx-click);stroke-width:9}`);
  CK.game({
    id: 'rohre', key: '', name: T('Lavarohre', 'Lava Pipes'), group: 'mind', desc: T('Drehen, bis alles glüht', 'Turn until it all glows'), scoreLabel: T('Zeit für drei Netze', 'Time for three networks'),
    how: T('Dreh die Rohre, bis die Lava aus der Quelle jedes Stück erreicht. Kein Ende darf offen bleiben. Drei Netze, die Zeit läuft.', 'Turn the pipes until lava from the source reaches every piece. No end may stay open. Three networks against the clock.'),
    icon: I_ROHR, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'low', par: N.par(38, 80, 150), format: v => N.uhr(v * 1000), limit: [5, 7200],
    mount(ctx) {
      const G = { leicht: [3, 4, 4], mittel: [4, 5, 6], schwer: [6, 7, 7] }[ctx.opts.stufe], D = [[0, -1], [1, 0], [0, 1], [-1, 0]], dreh = (m, k) => { k &= 3; return ((m << k) | (m >> (4 - k))) & 15; };
      // Zufälliger Baum über alle Felder, danach verdreht: immer lösbar.
      const netz = n => { const A = n * n, m = Array(A).fill(0), q = Math.floor(n / 2) * n + Math.floor(n / 2), drin = new Set([q]), rand = [q]; while (drin.size < A) { const li = CK.rand() < .7 ? rand.length - 1 : CK.rnd(0, rand.length - 1), i = rand[li], x = i % n, y = Math.floor(i / n), o = CK.shuffle([0, 1, 2, 3]).filter(d => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < n && b < n && !drin.has(b * n + a); }); if (!o.length || bits(m[i]) >= 3) { rand.splice(li, 1); if (!rand.length) { for (const k of drin) if (bits(m[k]) < 4) rand.push(k); } if (o.length && bits(m[i]) === 3 && rand.length < 2) { /* weiter unten */ } else continue; } if (!o.length) continue; const d = o[0], j = (y + D[d][1]) * n + x + D[d][0]; m[i] |= 1 << d; m[j] |= 1 << ((d + 2) & 3); drin.add(j); rand.push(j); } return { n, q, soll: m, k: m.map(v => v === 5 || v === 10 ? CK.rnd(0, 1) : v === 15 ? 0 : CK.rnd(0, 3)) }; };
      const netze = G.map(n => { let a; do a = netz(n); while (a.k.filter((k, i) => dreh(a.soll[i], k) !== a.soll[i]).length < n * n * .5); return a; });
      ctx.el.innerHTML = N.hud([['t', num(0, 1) + ' s', T('Zeit', 'Time')], ['n', '1/3', T('Netz', 'Network')], ['f', 0, T('gefüllt', 'filled')]]) + '<div class="nx-feld nx-denk"><div class="nx-brett" role="group"></div></div>';
      const feld = $('.nx-feld', ctx.el), set = N.setzer(ctx); let brett = $('.nx-brett', feld), nr = 0, z = 'start', t0 = 0, summe = 0, a, winkel = [], maske = [], an = new Set(), zuege = 0, noetig = 0, zeiten = []; N.kulisse(feld, 'schacht');
      const fluss = () => { const s = new Set([a.q]), l = [a.q]; while (l.length) { const i = l.pop(), x = i % a.n, y = Math.floor(i / a.n); D.forEach(([dx, dy], d) => { if (!(maske[i] >> d & 1)) return; const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= a.n || v >= a.n) return; const j = v * a.n + u; if (!s.has(j) && maske[j] >> ((d + 2) & 3) & 1) { s.add(j); l.push(j); } }); } return s; };
      const zeig = () => { const neu = fluss(); [...brett.children].forEach((b, i) => b.classList.toggle('an', neu.has(i))); const mehr = neu.size - an.size; an = neu; set('f', `${an.size}/${a.n * a.n}`); N.daten(feld, { zustand: z, netz: nr + 1, rest: a.soll.map((s, i) => { let k = 0; while (dreh(maske[i], k) !== s) k++; return k; }).join('') }); return mehr; };
      const bau = () => {
        a = netze[nr]; an = new Set(); maske = a.soll.map((s, i) => dreh(s, a.k[i])); winkel = a.k.map(k => k * 90); a.soll.forEach((s, i) => { let k = 0; while (dreh(maske[i], k) !== s) k++; noetig += k; });
        const e = h(`<div class="nx-brett" role="group" aria-label="${T('Rohre', 'Pipes')}" style="--n:${a.n}">${a.soll.map((m, i) => { const w = D.map(([x, y], d) => m >> d & 1 ? `M50 50L${50 + x * 52} ${50 + y * 52}` : '').join(''); return `<button type="button" aria-label="${T(`Rohr Reihe ${Math.floor(i / a.n) + 1}, Spalte ${i % a.n + 1}`, `Pipe row ${Math.floor(i / a.n) + 1}, column ${i % a.n + 1}`)}"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="d" style="transform:rotate(${winkel[i]}deg)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="r0" stroke-linecap="butt" d="${w}"/><path class="r1" d="${w}"/><path class="r2" d="${w}"/></g>${i === a.q ? '<circle class="quelle" cx="50" cy="50" r="23"/><path d="M50 36c7 8 10 11 10 16a10 10 0 0 1-20 0c0-5 5-8 10-16z" fill="#fff6d8"/>' : bits(m) === 1 ? '<circle class="topf" cx="50" cy="50" r="22"/>' : ''}</svg></button>`; }).join('')}</div>`); brett.replaceWith(e); brett = e; set('n', `${nr + 1}/3`); zeig();
      };
      const dreheEins = (b, rueck) => {
        if (z !== 'spiel') return; const i = [...brett.children].indexOf(b); if (i < 0) return; maske[i] = dreh(maske[i], rueck ? 3 : 1); winkel[i] += rueck ? -90 : 90; $('.d', b).style.transform = `rotate(${winkel[i]}deg)`; zuege++; const m = zeig(); if (m > 0) N.gut(Math.min(14, Math.floor(an.size / (a.n * a.n) * 12) + 1)); else N.ton(260, .05, 'triangle', .2, 190); if (m > 2) N.burst(b, Math.min(18, m * 2));
        if (an.size < a.n * a.n) return; const s = (performance.now() - t0) / 1000; summe += s; zeiten.push(s); z = 'pause'; zeig(); CK.sound('win'); CK.fx?.erupt?.(.4 + nr * .3); jubel(ctx, feld, nr < 2 ? T('Alles glüht', 'All aglow') : N.uhr(summe * 1000), 1000); N.anim(ctx, brett, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 400); nr++;
        ctx.after(() => { if (nr > 2) { z = 'ende'; return ctx.finish({ score: Math.round(summe * 10) / 10, facts: [[T('Schnellstes Netz', 'Fastest network'), N.uhr(Math.min(...zeiten) * 1000)], [T('Drehungen', 'Turns'), num(zuege)], [T('Nötig gewesen', 'Turns needed'), num(noetig)], [T('Zeit je Rohr', 'Time per pipe'), num(summe / G.reduce((q, n) => q + n * n, 0), 1) + ' s']] }); } bau(); z = 'spiel'; zeig(); t0 = performance.now(); groesse(); }, 1050);
      };
      const groesse = () => { const n = a.n, w = Math.floor(Math.min((feld.clientWidth - 26) / n, (feld.clientHeight - 30) / n, 92)); brett.style.setProperty('--z', w + 'px'); };
      bau(); groesse(); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      N.los(ctx, feld, { icon: I_ROHR, zu: true, text: T('Tippen dreht ein Rohr. Alle Stücke müssen glühen.', 'Tap to turn a pipe. Every piece has to glow.'), fn() {
        z = 'spiel'; t0 = performance.now(); zeig(); N.druck(ctx, feld, b => dreheEins(b), '.nx-brett button'); N.raster(ctx, feld, () => a.n); ctx.on(feld, 'contextmenu', e => { e.preventDefault(); const b = e.target.closest('.nx-brett button'); if (b && e.button === 2) dreheEins(b, true); });
        ctx.frame(() => { set('t', N.uhr((summe + (z === 'spiel' ? (performance.now() - t0) / 1000 : 0)) * 1000)); });
      } });
    }
  });

  /* ================= Minenfeld ================= */
  const I_MINE = '<circle cx="24" cy="27" r="12"/><path d="M24 15V9c0-3 3-5 6-4M24 39v4M12 27H7M41 27h-5M15.500 18.500l-4-4M36.500 14.500l-4 4M15.500 35.500l-4 4M32.500 35.500l4 4"/><path d="M19 23a6 6 0 0 1 5-3"/>';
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
  .g-minen .nx-brett button{width:var(--z);height:var(--z);border:0;padding:1.5px;background:none;cursor:pointer;-webkit-touch-callout:none}
  .g-minen .nx-brett span{display:grid;place-items:center;height:100%;border-radius:9px;background:var(--nx-reflex);box-shadow:inset 0 -5px 0 #0003;font:400 calc(var(--z)*.46)/1 var(--display,var(--ui))}
  .g-minen .nx-brett button:nth-child(3n):not(.auf) span{background:color-mix(in srgb,var(--nx-reflex),#fff 9%)}
  .g-minen .nx-brett .auf span{background:color-mix(in srgb,var(--nx-sky2),#fff 45%);box-shadow:none}
  .g-minen .nx-brett .bumm span{background:var(--nx-click)}
  .g-minen .nx-brett svg{width:72%;height:72%;overflow:visible}`);
  CK.game({
    id: 'minen', key: '', name: T('Minenfeld', 'Minefield'), group: 'mind', desc: T('Graben ohne Glücksspiel', 'Dig without guessing'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jede Zahl sagt, wie viele Magmablasen direkt daneben liegen. Grab alles andere frei. Du musst nie raten, es geht immer mit Logik.', 'Each number tells you how many magma bubbles touch it. Dig up everything else. You never have to guess, logic always works.'),
    icon: I_MINE, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(760, 730, 690), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { a: 7, b: 8, m: 8, s: 60 }, mittel: { a: 7, b: 10, m: 13, s: 130 }, schwer: { a: 7, b: 12, m: 18, s: 240 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.hud([['m', K.m, T('Blasen übrig', 'Bubbles left')], ['f', '0 %', T('freigelegt', 'uncovered')], ['t', num(0, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Minenfeld', 'Minefield')}"></div></div><div class="nx-leiste"><button class="btn small" type="button" data-graben aria-pressed="true">${T('Graben', 'Dig')}</button><button class="btn small" type="button" data-flagge aria-pressed="false">${T('Flagge setzen', 'Place flag')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), set = N.setzer(ctx), hoch = feld.clientWidth < 620, n = hoch ? K.a : K.b, r = hoch ? K.b : K.a, A = n * r, FREI = A - K.m; passt(ctx, feld, brett, n, r, { min: hoch ? 45 : 50, max: 62 }); brett.style.setProperty('--n', n); N.kulisse(feld, 'grabung');
      brett.innerHTML = Array.from({ length: A }, () => '<button type="button"><span></span></button>').join(''); const kn = [...brett.children];
      const nb = kn.map((_, i) => { const x = i % n, y = Math.floor(i / n), l = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && x + a < n && y + b >= 0 && y + b < r) l.push(i + b * n + a); return l; });
      let minen = null, z = 'start', offen = new Set(), flaggen = new Set(), t0 = 0, modus = 'graben', graben = 0, schnell = 0;
      const FARB = ['', '#0b5c8a', '#17632c', '#b3172c', '#5b2a86', '#8a3b00', '#0a5f5c', '#26232a', '#26232a'];
      const FLAGGE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 44V5" stroke="#fff6e6" stroke-width="6" stroke-linecap="round"/><path d="M16 6l26 10-26 11z" fill="var(--nx-click)" stroke="#fff6e6" stroke-width="3" stroke-linejoin="round"/></svg>', BLASE = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="17" fill="var(--nx-lava)" stroke="var(--nx-rock)" stroke-width="5"/><circle cx="18" cy="20" r="5" fill="#fff"/></svg>';
      const zahl = i => nb[i].reduce((s, j) => s + minen.has(j), 0);
      const name = i => { const p = T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}: `, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: `); kn[i].setAttribute('aria-label', p + (offen.has(i) ? (zahl(i) || T('leer', 'empty')) : flaggen.has(i) ? T('Flagge', 'flag') : T('zugedeckt', 'covered'))); };
      const melde = () => { set('m', num(K.m - flaggen.size)); set('f', num(offen.size / FREI * 100) + ' %'); N.daten(feld, { zustand: z, offen: offen.size, sicher: minen && z === 'spiel' ? kn.findIndex((_, i) => !offen.has(i) && !minen.has(i)) : '', mine: minen ? [...minen][0] : '' }); };
      const lege = s => { const tabu = new Set([s, ...nb[s]]), pl = kn.map((_, i) => i).filter(i => !tabu.has(i)); for (let v = 0; v < 900; v++) { const m = new Set(CK.shuffle(pl).slice(0, K.m)); if (logisch(A, nb, m, s)) { minen = m; break; } if (v === 899) minen = m; } };
      const zeigFeld = (i, d) => { const b = kn[i], s = b.firstChild; b.classList.add('auf'); const q = zahl(i); s.textContent = q || ''; s.style.color = FARB[q]; name(i); N.anim(ctx, s, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 150, { delay: Math.min(400, d * 26), fill: 'backwards' }); };
      const auf = start => { let l = [[start, 0]], neu = 0; while (l.length) { const [i, d] = l.shift(); if (offen.has(i) || flaggen.has(i) && i !== start) continue; offen.add(i); neu++; zeigFeld(i, d); if (!zahl(i)) for (const j of nb[i]) if (!offen.has(j)) l.push([j, d + 1]); } return neu; };
      const schluss = (sieg, wo) => {
        const s = (performance.now() - t0) / 1000; z = 'ende'; melde(); let p = Math.round(offen.size / FREI * 400);
        if (sieg) { p = 600 + Math.round(400 * klemm(1 - (s - K.s * .25) / (K.s * 1.5), 0, 1)); jubel(ctx, feld, T('Alles frei', 'All clear'), 1200); CK.sound('win'); CK.fx?.erupt?.(.7); [...minen].forEach((i, k) => ctx.after(() => { kn[i].firstChild.innerHTML = FLAGGE; N.anim(ctx, kn[i].firstChild, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 240); }, k * 40)); }
        else { kn[wo].classList.add('bumm'); CK.sound('erupt', .6); N.ruettel(feld, 1); N.burst(kn[wo], 36); [...minen].forEach((i, k) => ctx.after(() => { kn[i].firstChild.innerHTML = BLASE; }, k * 45)); }
        ctx.after(() => ctx.finish({ score: p, note: sieg ? '' : T('Eine Magmablase ist geplatzt. Ab dem fertigen Feld gibt es mindestens 600 Punkte.', 'A magma bubble burst. A finished field gives at least 600 points.'), facts: [[T('Freigelegt', 'Uncovered'), num(offen.size / FREI * 100) + ' %'], [T('Zeit', 'Time'), N.uhr(s * 1000)], [T('Gegraben', 'Digs'), num(graben)], [T('Größte Fläche', 'Largest opening'), num(schnell)]] }), sieg ? 1300 : 1500);
      };
      const flagge = i => { if (z !== 'spiel' || offen.has(i)) return; if (flaggen.has(i)) { flaggen.delete(i); kn[i].firstChild.innerHTML = ''; CK.sound('tick'); } else { flaggen.add(i); kn[i].firstChild.innerHTML = FLAGGE; N.ton(520, .08, 'triangle', .28, 700); N.anim(ctx, kn[i].firstChild.firstChild, [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 140); } name(i); melde(); };
      const grab = i => {
        if (z !== 'spiel' || flaggen.has(i)) return; let ziele = [i];
        if (offen.has(i)) { if (!zahl(i) || nb[i].filter(j => flaggen.has(j)).length !== zahl(i)) return; ziele = nb[i].filter(j => !offen.has(j) && !flaggen.has(j)); if (!ziele.length) return; }
        if (!minen) { lege(i); t0 = performance.now(); } graben++; const m = ziele.find(j => minen.has(j)); if (m !== undefined) return schluss(false, m);
        let neu = 0; for (const j of ziele) neu += auf(j); schnell = Math.max(schnell, neu); if (neu > 3) { N.gut(Math.min(12, neu >> 1)); N.puff(.15, .15, 1500); } else CK.sound('click'); if (neu > 8) N.burst(kn[i], 14, '#8a5a3a'); melde(); if (offen.size >= FREI) schluss(true);
      };
      const setModus = m => { modus = m; $('[data-graben]', ctx.el).setAttribute('aria-pressed', m === 'graben'); $('[data-flagge]', ctx.el).setAttribute('aria-pressed', m === 'flagge'); }; melde();
      kn.forEach((b, i) => b.setAttribute('aria-label', T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}: zugedeckt`, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: covered`)));
      N.los(ctx, feld, { icon: I_MINE, text: hoch ? T('Tippen gräbt, lange drücken setzt eine Flagge.', 'Tap to dig, press and hold to place a flag.') : T('Links graben, rechts Flagge setzen. Mit Tastatur: Pfeile, Leertaste, F.', 'Left click to dig, right click to flag. Keyboard: arrows, space, F.'), fn() {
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
