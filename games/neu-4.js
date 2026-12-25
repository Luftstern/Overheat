/* Neue Spiele 4: Kopfrechnen, Farbton, Anagramm, Blitzwort. Braucht CK.neu aus neu-1.js und neu-3.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm, plus, tafel } = N, serie = (ctx, n) => { if (n && n % 5 === 0) CK.fx.pop($('[data-k]', ctx.el), 3); };
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  const GROSS = s => s.toLocaleUpperCase('de-DE');
  // Wörter der aktuellen Sprache nach Länge, ohne ß (hat keinen Großbuchstaben auf jeder Tastatur).
  const woerter = (stufen, a, b) => { const L = CK.wordLevels[CK.lang] || CK.wordLevels.de; return [...new Set(stufen.flatMap(s => L[s] || []))].filter(w => w.length >= a && w.length <= b && /^\p{L}+$/u.test(w) && !w.includes('ß')).map(GROSS); };

  /* ================= Kopfrechnen ================= */
  const I_RECHNEN = '<path d="M6 24h36M24 6v36M10 14h9M14.500 9.500v9M29 14h9M11 30l7 7M18 30l-7 7M29 33.500h9"/><circle cx="33.500" cy="29.500" r="1" fill="currentColor"/><circle cx="33.500" cy="37.500" r="1" fill="currentColor"/>';
  CK.css(`
  .g-rechnen .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:16px;padding:20px 16px;min-height:430px;border-radius:var(--r3);background:var(--feld)}
  .g-rechnen .mitte{display:grid;justify-items:center;gap:10px}.g-rechnen .letzt{margin:0;min-height:1.5em;font-size:17px;line-height:1.5;color:var(--mute);font-variant-numeric:tabular-nums}.g-rechnen .letzt.x{color:var(--err)}
  .g-rechnen .aufg{display:flex;align-items:center;gap:.22em;font:500 clamp(40px,11vw,60px)/1.2 var(--ui);color:var(--ink);white-space:nowrap;font-variant-numeric:tabular-nums}
  .g-rechnen .aufg b{display:grid;place-items:center;min-width:1.7em;height:1.4em;padding:0 .2em;border-radius:var(--r2);background:var(--bg);font-weight:500}
  .g-rechnen .pad10{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,330px)}
  .g-rechnen .pad10 button{height:56px;padding:0;border:0;border-radius:var(--r2);background:color-mix(in srgb,var(--line),var(--mute) 22%);color:var(--ink);font:500 22px/1 var(--ui);touch-action:manipulation;cursor:pointer}
  .g-rechnen .pad10 .neben{background:var(--line);font-size:15px}
  @media(hover:hover){.g-rechnen .pad10 button:hover{background:color-mix(in srgb,var(--line),var(--mute) 38%)}}
  .g-rechnen .pad10 button:is(:active,.down){background:var(--acc);color:var(--acci)}
  @media(min-width:1000px) and (min-height:481px){.g-rechnen .nx-feld{flex-direction:row;justify-content:space-between;gap:32px;padding:24px 32px;min-height:360px}.g-rechnen .mitte{flex:1}.g-rechnen .aufg{font-size:clamp(56px,6vw,84px)}.g-rechnen .pad10{flex:none;width:280px}}`);
  CK.game({
    id: 'rechnen', key: '', name: T('Kopfrechnen', 'Mental Maths'), group: 'mind', desc: T('40 Sekunden rechnen', '40 seconds of sums'), scoreLabel: T('Punkte', 'Points'),
    how: T('Rechne, so viel du in 40 Sekunden schaffst. Die Aufgaben werden schwerer und bringen mehr. Ein Fehler kostet zwei Sekunden.', 'Solve as many as you can in 40 seconds. The tasks get harder and worth more. A mistake costs two seconds.'),
    icon: I_RECHNEN, isNew: true, quick: true, tags: ['zahlen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(400, 360, 300), unit: T('Punkte', 'points'),
    mount(ctx) {
      const stufe = ctx.opts.stufe, MS = 40000, r = CK.rnd;
      const PLUS = m => { const a = r(2, m), b = r(2, m); return [`${a} + ${b}`, a + b]; }, MINUS = m => { const b = r(2, m), c = r(1, m); return [`${b + c} − ${b}`, c]; }, MAL = (a, b) => { const x = r(2, a), y = r(3, b); return CK.rand() < .5 ? [`${x} × ${y}`, x * y] : [`${y} × ${x}`, x * y]; }, DURCH = (a, b) => { const x = r(2, a), y = r(2, b); return [`${x * y} ÷ ${x}`, y]; }, DREI = m => { const a = r(3, m), b = r(3, m), c = r(2, Math.min(a + b - 1, m)); return [`${a} + ${b} − ${c}`, a + b - c]; }, PUNKTSTRICH = () => { const a = r(2, 9), b = r(3, 9), c = r(2, 20); return CK.rand() < .5 ? [`${a} × ${b} + ${c}`, a * b + c] : [`${c} + ${a} × ${b}`, a * b + c]; }, QUAD = () => { const a = r(6, 15); return [`${a}²`, a * a]; };
      const REIHEN = { leicht: [[() => PLUS(9)], [() => PLUS(10), () => MINUS(9)], [() => PLUS(15), () => MINUS(12)], [() => PLUS(20), () => MINUS(20), () => MAL(5, 5)]], mittel: [[() => PLUS(15), () => MINUS(12)], [() => PLUS(30), () => MINUS(25), () => MAL(6, 9)], [() => MAL(9, 9), () => DURCH(6, 9), () => PLUS(50)], [() => MAL(9, 12), () => DURCH(9, 9), () => DREI(30), () => MINUS(60)]], schwer: [[() => MAL(9, 9), () => PLUS(60), () => MINUS(50)], [() => DURCH(9, 12), () => MAL(9, 13), () => DREI(40)], [() => PUNKTSTRICH(), () => QUAD(), () => MINUS(95), () => DURCH(12, 12)], [() => PUNKTSTRICH(), () => MAL(12, 19), () => DREI(90), () => QUAD()]] }[stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')], ['t', num(40, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="mitte"><div class="aufg" aria-live="polite"><span>7 + 5</span> = <b></b></div><p class="letzt"></p></div><div class="pad10">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button type="button" data-z="${x}">${x}</button>`).join('')}<button type="button" class="neben" data-z="C">${T('Löschen', 'Delete')}</button><button type="button" data-z="0">0</button><button type="button" class="neben" data-z="W">${T('Weiter', 'Skip')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), auf = $('.aufg span', feld), aus = $('.aufg b', feld), letzt = $('.letzt', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let z = 'start', bis = 0, a = null, ein = '', punkte = 0, folge = 0, maxF = 0, richtig = 0, falsch = 0, t0 = 0, zeiten = [], schwerste = ['', 0], vor = ''; const tief = {}, offen = new Map(), merk = x => { const l = offen.get(a[0]) || [a[1], []]; l[1].push(x); offen.set(a[0], l); }, sag = (t, x) => { letzt.textContent = t; letzt.classList.toggle('x', !!x); };
      const melde = () => N.daten(feld, { zustand: z, loesung: a ? a[1] : '', nr: richtig, punkte });
      const neu = () => { const s = Math.min(REIHEN.length - 1, Math.floor(richtig / 5)); do a = CK.pick(REIHEN[s])(); while (a[0] === vor); vor = a[0]; a.s = s; ein = ''; auf.textContent = a[0]; aus.textContent = ''; t0 = performance.now(); melde(); N.anim(ctx, $('.aufg', feld), [{ opacity: 0 }, { opacity: 1 }], 90); };
      const daneben = () => { merk(ein.length < String(a[1]).length ? T('übersprungen', 'skipped') : ein); if (ein.length < String(a[1]).length) sag(`${a[0]} = ${a[1]}`); else sag(T(`${ein} ist falsch`, `${ein} is wrong`), true); plus(ctx, 't', '−2 s', true); CK.fx.nein(aus); folge = 0; falsch++; bis -= 2000; set('k', 0); CK.sound('error'); ein = ''; aus.textContent = ''; };
      const taste = c => {
        if (z !== 'spiel') return; { const b = $(`.pad10 [data-z="${c}"]`, feld); b.classList.add('down'); clearTimeout(tief[c]); tief[c] = ctx.after(() => b.classList.remove('down'), 90); } if (c === 'C') { ein = ein.slice(0, -1); aus.textContent = ein; return; } if (c === 'W') { daneben(); return neu(); }
        ein += c; aus.textContent = ein; const l = String(a[1]); if (ein === l) { const s = (performance.now() - t0) / 1000; zeiten.push(s); if (s > schwerste[1]) schwerste = [a[0], s]; richtig++; folge++; maxF = Math.max(maxF, folge); const p = 10 + a.s * 6 + Math.min(10, folge - 1); punkte += p; set('p', num(punkte)); set('k', num(folge)); plus(ctx, 'p', '+' + p); serie(ctx, folge); sag(`${a[0]} = ${a[1]}`); N.gut(folge); return neu(); }
        if (ein.length >= l.length) daneben(); else CK.sound('tick');
      };
      let weg = 0; // im verborgenen Tab steht die Uhr, danach kommt eine neue Aufgabe
      CK.feel.away(ctx, w => { if (z !== 'spiel') return; if (w) weg = performance.now(); else if (weg) { bis += performance.now() - weg; weg = 0; neu(); } });
      const schritt = () => { if (weg) return; const rest = bis - performance.now(); set('t', num(Math.max(0, rest) / 1000, 1) + ' s'); balken.style.transform = `scaleX(${klemm(rest / MS, 0, 1)})`; if (rest > 0) return; z = 'ende'; merk(T('nicht fertig', 'not finished')); melde(); ctx.finish({ score: punkte, extra: tafel(T('Zum Nachrechnen', 'Work through these'), [T('Aufgabe', 'Task'), T('Lösung', 'Answer'), T('Deine Eingabe', 'Your input')], [...offen].slice(-8).map(([t, [l, e]]) => [t, l, [...new Set(e)].slice(-4).join(', ')])), facts: [[T('Richtig', 'Correct'), num(richtig)], [T('Fehler', 'Mistakes'), num(falsch)], [T('Zeit je Aufgabe', 'Time per task'), zeiten.length ? num(zeiten.reduce((a, b) => a + b, 0) / zeiten.length, 1) + ' s' : '–'], [T('Beste Folge', 'Best streak'), num(maxF)], ...(schwerste[0] ? [[T('Längste Aufgabe', 'Slowest task'), schwerste[0]]] : [])] }); return false; };
      melde();
      N.los(ctx, feld, { icon: I_RECHNEN, zu: true, text: T('Tippe die Lösung mit Zifferntasten oder dem Feld. Sie wird sofort erkannt.', 'Type the answer with number keys or the pad. It is checked right away.'), fn() {
        z = 'spiel'; bis = performance.now() + MS; neu(); ctx.frame(schritt); N.druck(ctx, $('.pad10', feld), b => taste(b.dataset.z));
        ctx.on(document, 'keydown', e => { if (!ohneStrg(e)) return; if (/^\d$/.test(e.key)) { e.preventDefault(); if (!e.repeat) taste(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); taste('C'); } else if (e.key === ' ' && !e.target.closest?.('button')) e.preventDefault(); });
      } });
    }
  });

  /* ================= Farbton ================= */
  const I_FARB = '<path d="M6 6h16v16H6zM26 6h16v16H26zM6 26h16v16H6zM26 26h16v16H26z"/><path d="M26 34l8-8M26 42l16-16M34 42l8-8"/>';
  CK.css(`
  .g-farbton .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-farbton .nx-brett button{display:block;width:var(--z);height:var(--z);border:0;background:none;padding:3px;cursor:pointer;touch-action:manipulation}
  .g-farbton .nx-brett span{display:block;height:100%;border-radius:5px;background:var(--f)}
  .g-farbton .nx-brett .zeig{position:relative;z-index:1}.g-farbton .nx-brett .zeig span{outline:4px solid var(--ink);outline-offset:1px}
  .nx-paar{display:flex;width:112px;height:36px;border-radius:5px;overflow:hidden}.nx-paar i{flex:1}`);
  CK.game({
    id: 'farbton', key: '', name: T('Farbton', 'Odd Shade'), group: 'mind', desc: T('Ein Feld ist anders', 'One tile is different'), scoreLabel: T('Gefundene Farben', 'Shades found'),
    how: T('Ein Feld hat einen etwas anderen Farbton. Finde es. Jeder Treffer gibt etwas Zeit zurück, jeder Fehlgriff kostet drei Sekunden.', 'One tile has a slightly different shade. Find it. Each hit gives back a little time, each miss costs three seconds.'),
    icon: I_FARB, isNew: true, quick: true, tags: ['augen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(26, 21, 16), format: v => num(v) + ' ' + (v === 1 ? T('Farbe', 'shade') : T('Farben', 'shades')),
    mount(ctx) {
      const K = { leicht: { d0: 24, d1: 6, q: .93, t: 22, plus: .7 }, mittel: { d0: 18, d1: 4, q: .9, t: 20, plus: .6 }, schwer: { d0: 12, d1: 3, q: .88, t: 18, plus: .5 } }[ctx.opts.stufe], MAX = K.t * 1000;
      ctx.el.innerHTML = N.hud([['n', 0, T('gefunden', 'found')], ['k', 0, T('in Folge', 'in a row')], ['d', '–', T('Unterschied', 'Difference')], ['t', num(K.t, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Farbfelder', 'Colour tiles')}"></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx); let n = 2, z = 'start', nr = 0, ziel = 0, bis = 0, t0 = 0, fehl = 0, zeiten = [], fein = 99, alt = -90, folge = 0, maxF = 0, paar = null; const schwer = [];
      const groesse = () => brett.style.setProperty('--z', Math.floor(Math.min((feld.clientWidth - 20) / n, (feld.clientHeight - 20) / n, 560 / n)) + 'px'); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      const bau = () => {
        n = Math.min(6, 2 + Math.floor((nr + 1) / 3)); let hue; do hue = CK.rnd(0, 359); while (Math.abs(hue - alt) < 50); alt = hue; const s = CK.rnd(55, 80), l = CK.rnd(46, 62), d = Math.max(K.d1, K.d0 * Math.pow(K.q, nr)), art = CK.rand() < .7, v = CK.rand() < .5 ? -1 : 1; ziel = CK.rnd(0, n * n - 1);
        const a = `hsl(${hue} ${s}% ${l}%)`, b = art ? `hsl(${hue} ${s}% ${l + v * d}%)` : `hsl(${hue} ${s - Math.min(s - 5, d * 2.2)}% ${l + v * d * .45}%)`; brett.style.setProperty('--n', n);
        brett.innerHTML = Array.from({ length: n * n }, (_, i) => `<button type="button" aria-label="${T('Feld', 'Tile')} ${i + 1}" style="--f:${i === ziel ? b : a}"><span></span></button>`).join(''); groesse(); set('d', num(d, 1) + ' %'); fein = d; paar = { a, b, d, f: 0 }; t0 = performance.now(); N.daten(feld, { zustand: z, ziel, nr }); 
      };
      const wahl = b => {
        if (z !== 'spiel' || b.dataset.weg) return; const i = [...brett.children].indexOf(b);
        if (i !== ziel) { fehl++; bis -= 3000; if (!paar.f++) schwer.push(paar); folge = 0; set('k', 0); plus(ctx, 't', '−3 s', true); CK.sound('error'); N.anim(ctx, b, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .8 }], 140); b.dataset.weg = 1; b.style.opacity = 0; b.setAttribute('aria-disabled', 'true'); return; } // nur durchsichtig, damit die Pfeiltasten weiter darüber kommen
        const s = (performance.now() - t0) / 1000; zeiten.push(s); nr++; const vor = bis; bis = Math.min(performance.now() + MAX, bis + K.plus * 1000 * Math.pow(.98, nr)); if (bis - vor >= 50) plus(ctx, 't', `+${num((bis - vor) / 1000, 1)} s`); set('n', num(nr)); folge++; maxF = Math.max(maxF, folge); set('k', num(folge)); CK.fx.pop($('[data-n]', ctx.el), 1.5); serie(ctx, folge); N.gut(Math.min(14, nr >> 1)); bau();
      };
      let weg = 0; // im verborgenen Tab steht die Uhr, danach kommt eine neue Farbe
      CK.feel.away(ctx, w => { if (z !== 'spiel') return; if (w) weg = performance.now(); else if (weg) { bis += performance.now() - weg; weg = 0; bau(); } });
      const schritt = () => { if (weg) return; const rest = bis - performance.now(); set('t', num(Math.max(0, rest) / 1000, 1) + ' s'); balken.style.transform = `scaleX(${klemm(rest / MAX, 0, 1)})`; if (rest > 0) return; z = 'ende'; N.daten(feld, { zustand: z }); brett.children[ziel].classList.add('zeig'); CK.fx.pop(brett.children[ziel].firstChild, 2); paar.offen = true; if (!paar.f) schwer.push(paar); CK.sound('error'); ctx.after(() => ctx.finish({ score: nr, extra: tafel(T('Nicht gleich gesehen', 'Not spotted right away'), [T('Farben', 'Shades'), T('Unterschied', 'Difference'), T('Fehlgriffe', 'Misses')], schwer.slice(-6).reverse().map(p => [h(`<span class="nx-paar"><i style="background:${p.a}"></i><i style="background:${p.b}"></i></span>`), num(p.d, 1) + ' %', p.offen ? T('nicht gefunden', 'not found') : num(p.f)])), note: T('Das umrandete Feld war das letzte gesuchte.', 'The outlined tile was the last one to find.'), facts: [[T('Kleinster Unterschied', 'Smallest difference'), num(fein, 1) + ' %'], [T('Zeit je Farbe', 'Time per shade'), zeiten.length ? num(zeiten.reduce((a, b) => a + b, 0) / zeiten.length, 1) + ' s' : '–'], [T('Fehlgriffe', 'Misses'), num(fehl)], [T('Beste Folge', 'Best streak'), num(maxF)]] }), 1500); return false; };
      bau();
      N.los(ctx, feld, { icon: I_FARB, text: T('Tippe auf das Feld mit dem anderen Farbton.', 'Tap the tile with the different shade.'), fn() { z = 'spiel'; bis = performance.now() + MAX; bau(); ctx.frame(schritt); N.druck(ctx, brett, wahl); N.raster(ctx, brett, () => n); } });
    }
  });

  /* ================= Anagramm ================= */
  const I_ANAGRAMM = '<path d="M6 8h14v14H6zM28 8h14v14H28z"/><path d="M13 28l22 10M35 28L13 38"/><path d="M6 43h14M28 43h14"/>';
  CK.css(`
  .g-anagramm .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(28px,7vh,56px);padding:20px 12px;min-height:300px;border-radius:var(--r3);background:var(--feld);touch-action:manipulation}
  .g-anagramm .ziel{display:flex;justify-content:center;gap:clamp(4px,.8vw,8px);width:100%}
  .g-anagramm .ziel i{flex:0 1 72px;height:clamp(52px,12vw,76px);min-width:0;display:grid;place-items:center;border-radius:var(--r2);background:var(--bg);color:var(--ink);font:500 clamp(22px,6vw,36px)/1 var(--ui);font-style:normal;cursor:pointer}
  .g-anagramm .ziel .voll{background:color-mix(in srgb,var(--line),var(--mute) 38%)}
  .g-anagramm .ziel .fest{background:var(--line);color:var(--mute);cursor:default}
  .g-anagramm .ziel.gut .voll{background:var(--acc);color:var(--acci)}
  .g-anagramm .ziel.falsch .voll{color:var(--err);outline:2px solid var(--err);outline-offset:-2px}
  .g-anagramm .holz{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:640px}
  .g-anagramm .holz button{width:60px;height:60px;padding:0;border:0;border-radius:var(--r2);background:color-mix(in srgb,var(--line),var(--mute) 22%);color:var(--ink);font:500 24px/1 var(--ui);cursor:pointer}
  @media(hover:hover){.g-anagramm .holz button:hover{background:color-mix(in srgb,var(--line),var(--mute) 38%)}}
  .g-anagramm .holz button.weg{background:none;color:var(--line);pointer-events:none}
  @media(max-width:480px){.g-anagramm .holz button{width:54px;height:54px}}
  @media(max-height:480px){.g-anagramm .nx-feld{min-height:190px;gap:16px;padding:12px}.g-anagramm .ziel i{height:52px}.g-anagramm .holz button{width:48px;height:48px}}`);
  CK.game({
    id: 'anagramm', key: '', name: T('Anagramm', 'Anagram'), group: 'type', desc: T('Buchstaben zu Wörtern', 'Letters into words'), scoreLabel: T('Punkte aus 8 Wörtern', 'Points from 8 words'),
    how: T('Die Buchstaben sind vertauscht. Tippe das richtige Wort. Schnell gelöst gibt mehr Punkte, Tipps kosten welche.', 'The letters are scrambled. Type the right word. Solving fast gives more points, hints cost some.'),
    icon: I_ANAGRAMM, isNew: true, tags: ['wörter', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(860, 760, 640), unit: T('Punkte', 'points'), limit: [0, 1200],
    mount(ctx) {
      const K = { leicht: { s: ['leicht'], a: 4, b: 5, t: 25 }, mittel: { s: ['leicht', 'mittel'], a: 6, b: 7, t: 35 }, schwer: { s: ['mittel', 'schwer'], a: 8, b: 10, t: 50 } }[ctx.opts.stufe], ANZ = 8, sig = w => [...w].sort().join('');
      const alle = woerter(['leicht', 'mittel', 'schwer'], K.a, K.b), gleich = new Map(); for (const w of alle) { const s = sig(w); gleich.set(s, [...(gleich.get(s) || []), w]); }
      const liste = CK.shuffle(woerter(K.s, K.a, K.b).filter(w => new Set(w).size > 2)).slice(0, ANZ);
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="ziel" aria-live="polite"></div><div class="holz"></div></div><div class="nx-leiste"><button class="btn small" type="button" data-misch>${T('Mischen', 'Shuffle')}</button><button class="btn small" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn small" type="button" data-weiter>${T('Überspringen', 'Skip')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), ziel = $('.ziel', feld), holz = $('.holz', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let nr = 0, z = 'start', wort = '', gelegt = [], fest = 0, bis = 0, tipps = 0, tippsG = 0, punkte = 0, folge = 0, geloest = 0, schnell = 99, langes = '', fehl = 0; const erg = [];
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'spiel' ? wort : '', nr: nr + 1, punkte });
      const zeig = () => { ziel.classList.remove('falsch'); ziel.innerHTML = [...wort].map((_, i) => gelegt[i] ? `<i class="voll${i < fest ? ' fest' : ''}">${gelegt[i].textContent}</i>` : '<i></i>').join(''); [...holz.children].forEach(b => b.classList.toggle('weg', gelegt.includes(b))); };
      const misch = () => { let l; const s = sig(wort), g = gleich.get(s) || [wort]; let v = 0; do l = CK.shuffle([...wort]); while (g.includes(l.join('')) && ++v < 50); return l; };
      const kacheln = () => { holz.innerHTML = misch().map(c => `<button type="button">${c}</button>`).join(''); };
      const bau = () => { wort = liste[nr]; gelegt = []; fest = 0; tipps = 0; ziel.classList.remove('gut'); kacheln(); set('n', `${nr + 1}/${ANZ}`); zeig(); CK.fx.rein(holz.children, 15); bis = performance.now() + K.t * 1000; z = 'spiel'; melde(); };
      const weiter = ms => { z = 'pause'; melde(); ctx.after(() => { if (++nr >= ANZ) { z = 'ende'; nr = ANZ - 1; melde(); return ctx.finish({ score: punkte, extra: tafel(T('Deine Wörter', 'Your words'), [T('Wort', 'Word'), T('Zeit', 'Time'), T('Punkte', 'Points')], erg), facts: [[T('Gelöst', 'Solved'), `${geloest}/${ANZ}`], [T('Schnellstes Wort', 'Fastest word'), schnell < 99 ? num(schnell, 1) + ' s' : '–'], [T('Tipps', 'Hints'), num(tippsG)], [T('Falsche Versuche', 'Wrong tries'), num(fehl)], ...(langes ? [[T('Längstes Wort', 'Longest word'), langes]] : [])] }); } bau(); }, ms); };
      const aufgeben = () => { if (z !== 'spiel') return; erg.push([wort, T('nicht gelöst', 'not solved'), '0']); ziel.classList.remove('falsch'); folge = 0; set('k', 0); CK.sound('error'); ziel.innerHTML = [...wort].map(c => `<i class="voll fest">${c}</i>`).join(''); CK.fx.rein(ziel.children, 40); weiter(1500); };
      const pruef = () => {
        const w = gelegt.map(b => b.textContent).join(''); if (w !== wort && !(gleich.get(sig(wort)) || []).includes(w)) { fehl++; CK.sound('error'); z = 'pause'; ziel.classList.add('falsch'); CK.fx.nein(ziel); ctx.after(() => { if (z !== 'pause') return; z = 'spiel'; gelegt = gelegt.slice(0, fest); zeig(); }, 380); return; }
        const rest = (bis - performance.now()) / 1000, s = K.t - rest; geloest++; folge++; schnell = Math.min(schnell, s); if (w.length > langes.length) langes = w; const p = Math.max(20, 100 + Math.round(50 * klemm((rest / K.t - .1) / .75, 0, 1)) - tipps * 20); punkte += p; set('p', num(punkte)); set('k', num(folge)); erg.push([w, num(s, 1) + ' s', num(p)]); plus(ctx, 'p', '+' + p); serie(ctx, folge); ziel.classList.add('gut'); [...ziel.children].forEach((e, i) => N.anim(ctx, e, [{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], 160, { delay: i * 35 })); CK.sound('win'); weiter(950);
      };
      const lege = b => { if (z !== 'spiel' || !b || gelegt.includes(b)) return; gelegt.push(b); N.gut(gelegt.length); zeig(); CK.fx.pop(ziel.children[gelegt.length - 1]); if (gelegt.length === wort.length) pruef(); };
      const rueck = (ab = gelegt.length - 1) => { if (z !== 'spiel' || gelegt.length <= fest) return; gelegt.length = Math.max(fest, ab); CK.sound('tick'); zeig(); };
      const tipp = () => { if (z !== 'spiel') return; tipps++; tippsG++; fest = Math.min(wort.length, fest + 1); gelegt = []; for (let i = 0; i < fest; i++) gelegt.push([...holz.children].find(b => b.textContent === wort[i] && !gelegt.includes(b))); CK.sound('hit'); zeig(); if (gelegt.length === wort.length) pruef(); };
      const mische = () => { if (z !== 'spiel') return; const f = wort.slice(0, fest); kacheln(); gelegt = []; for (const c of f) gelegt.push([...holz.children].find(b => b.textContent === c && !gelegt.includes(b))); CK.sound('click'); zeig(); CK.fx.rein(holz.children, 15); };
      N.los(ctx, feld, { icon: I_ANAGRAMM, zu: true, text: T('Tippe das Wort mit der Tastatur oder tippe die Buchstaben an.', 'Type the word on your keyboard or tap the letters.'), fn() {
        bau(); N.druck(ctx, holz, lege); ctx.on(ziel, 'pointerdown', e => { const i = e.target.closest('.voll'); if (i) rueck([...ziel.children].indexOf(i)); });
        ctx.on(document, 'keydown', e => { if (!ohneStrg(e)) return; if (e.key === 'Backspace') { e.preventDefault(); rueck(); } else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); mische(); } else if (/^\p{L}$/u.test(e.key) && !e.repeat) { e.preventDefault(); const c = GROSS(e.key), b = [...holz.children].find(x => x.textContent === c && !gelegt.includes(x)); if (b) lege(b); else if (z === 'spiel') N.ton(140, .06, 'triangle', .2, 100); } });
        for (const [k, f] of [['misch', mische], ['tipp', tipp], ['weiter', aufgeben]]) { const b = $(`[data-${k}]`, ctx.el); ctx.on(b, 'click', () => { f(); b.blur(); }); }
        ctx.frame(() => { if (z === 'spiel') { const r = (bis - performance.now()) / (K.t * 1000); balken.style.transform = `scaleX(${klemm(r, 0, 1)})`; if (r <= 0) aufgeben(); } });
      } });
    }
  });

  /* ================= Blitzwort ================= */
  const I_BLITZ = '<path fill="currentColor" d="M6 12h36v12H6z"/><path d="M6 37h6M16 37h6M26 37h6M36 37h6"/>';
  const glatt = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  CK.css(`
  .g-blitzwort .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(20px,5vh,40px);padding:20px 12px;min-height:300px;border-radius:var(--r3);background:var(--feld)}
  .g-blitzwort .wort{display:grid;place-items:center;width:100%;height:clamp(96px,20vh,150px);color:var(--ink);font:400 clamp(28px,8vw,64px)/1.2 var(--mono);text-align:center;white-space:nowrap}.g-blitzwort .wort b{font-weight:400;color:var(--err)}
  .g-blitzwort .ein{display:flex;gap:clamp(3px,.6vw,6px);justify-content:center;width:100%}
  .g-blitzwort .ein i{flex:0 1 52px;min-width:0;height:60px;display:grid;place-items:center;border-radius:var(--r2);background:var(--bg);color:var(--ink);font:400 clamp(20px,5.6vw,30px)/1 var(--mono);font-style:normal}
  .g-blitzwort .ein .da{outline:2px solid var(--acc);outline-offset:-2px}
  .g-blitzwort .ein .ok{background:var(--acc);color:var(--acci)}.g-blitzwort .ein .nein{color:var(--err);text-decoration:line-through;outline:2px solid var(--err);outline-offset:-2px}.g-blitzwort .ein .luecke{flex:0 0 12px;background:none}
  @media(max-height:480px){.g-blitzwort .nx-feld{min-height:190px;gap:12px;padding:10px}.g-blitzwort .wort{height:80px}}`);
  CK.game({
    id: 'blitzwort', key: '', name: T('Blitzwort', 'Flash Word'), group: 'type', desc: T('Sehen, merken, tippen', 'See, remember, type'), scoreLabel: T('Punkte aus 12 Wörtern', 'Points from 12 words'),
    how: T('Ein Wort erscheint für einen Augenblick. Tippe es aus dem Kopf. Die Zeiten werden kürzer und die Wörter länger.', 'A word appears for an instant. Type it from memory. The times get shorter and the words longer.'),
    icon: I_BLITZ, isNew: true, tags: ['wörter', 'gedächtnis'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(980, 920, 840), unit: T('Punkte', 'points'), limit: [0, 1300],
    mount(ctx) {
      const K = { leicht: { ms: [900, 500], l: [3, 7], s: ['leicht'] }, mittel: { ms: [480, 230], l: [4, 9], s: ['leicht', 'mittel'] }, schwer: { ms: [260, 110], l: [6, 11], s: ['mittel', 'schwer'] } }[ctx.opts.stufe], ANZ = 12, da = new Set();
      const aufgabe = i => { const f = i / (ANZ - 1), l = Math.round(K.l[0] + (K.l[1] - K.l[0]) * f), zwei = i % 4 === 3 && i > 3, nimm = n => { let p = woerter(K.s, n, n).filter(w => !da.has(w)), d = 1; while (!p.length && d < 9) { p = woerter(['leicht', 'mittel', 'schwer'], n - d, n + d).filter(w => !da.has(w)); d++; } const w = CK.pick(p); da.add(w); return w; }; return { w: zwei ? nimm(4) + ' ' + nimm(Math.max(4, l - 4)) : nimm(l), ms: (K.ms[0] + (K.ms[1] - K.ms[0]) * f) * (zwei ? 1.5 : 1) }; }, plan = Array.from({ length: ANZ }, (_, i) => aufgabe(i));
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('fehlerfrei in Folge', 'perfect in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="wort" aria-live="off"></div><div class="ein"></div></div>`;
      const feld = $('.nx-feld', ctx.el), wort = $('.wort', feld), ein = $('.ein', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let nr = 0, z = 'start', soll = '', ist = '', bis = 0, frist = 1, punkte = 0, folge = 0, maxF = 0, perfekt = 0, zeichen = 0, richtig = 0, kurz = 9999, t0 = 0, tippMs = 0, lauf = 0, weg = 0; const erg = [];
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'tippen' ? soll : '', nr: nr + 1, punkte });
      const felder = p => { let k = 0; const aktiv = ist.length; ein.innerHTML = [...soll].map(c => { if (c === ' ') return '<i class="luecke"></i>'; const i = k++, e = ist[i]; return `<i class="${p ? (e && glatt(e) === glatt(c) ? 'ok' : 'nein') : e ? 'voll' : i === aktiv && z === 'tippen' ? 'da' : ''}">${e || ''}</i>`; }).join(''); };
      const blitz = () => {
        const p = plan[nr], me = ++lauf; soll = p.w; ist = ''; z = 'bereit'; set('n', `${nr + 1}/${ANZ}`); wort.textContent = ''; balken.style.transform = 'scaleX(1)'; felder(); melde(); if (document.hidden) return; // away holt es nach
        ctx.after(() => {
          if (me !== lauf) return; z = 'blitz'; melde(); wort.textContent = soll; N.puff(.12, .3, 2600);
          ctx.after(() => { if (me !== lauf) return; wort.textContent = [...soll].map(c => c === ' ' ? ' ' : '#').join(''); z = 'tippen'; frist = 3500 + soll.length * 550; t0 = performance.now(); bis = t0 + frist; felder(); melde(); ctx.after(() => { if (z === 'tippen') wort.textContent = ''; }, 160); }, p.ms);
        }, 700 + Math.random() * 500);
      };
      // Tab verlassen: Ein Wort, das gerade zu sehen war, wird danach ersetzt; beim Tippen steht die Uhr.
      CK.feel.away(ctx, w => {
        if (w) { if (z === 'tippen') { weg = performance.now(); return; } if (z !== 'bereit' && z !== 'blitz') return; if (z === 'blitz') plan[nr] = aufgabe(nr); lauf++; z = 'bereit'; wort.textContent = ''; melde(); }
        else if (weg) { const d = performance.now() - weg; weg = 0; bis += d; t0 += d; } else if (z === 'bereit') blitz();
      });
      const ab = () => {
        if (z !== 'tippen') return; z = 'pause'; const s = soll.replace(' ', ''), gut = [...s].filter((c, i) => ist[i] && glatt(ist[i]) === glatt(c)).length, ganz = gut === s.length, r = klemm((bis - performance.now()) / frist, 0, 1); zeichen += s.length; richtig += gut; tippMs += performance.now() - t0; let p;
        if (ganz) { perfekt++; folge++; maxF = Math.max(maxF, folge); kurz = Math.min(kurz, plan[nr].ms); p = 80 + Math.round(r / .75 * 20 > 20 ? 20 : r / .75 * 20); CK.sound('win'); } else { folge = 0; p = Math.round(gut / s.length * 45); CK.sound('error'); }
        punkte += p; set('p', num(punkte)); set('k', num(folge)); plus(ctx, 'p', '+' + p); serie(ctx, folge); felder(true); [...ein.children].forEach((e, i) => N.anim(ctx, e, [{ scale: .86 }, { scale: 1 }], 140, { delay: i * 25, fill: 'backwards' })); melde();
        if (ganz) wort.textContent = '+' + p; else { let k = 0; erg.push([soll, ist || '–', num(plan[nr].ms) + ' ms']); wort.innerHTML = '<span>' + [...soll].map(c => { if (c === ' ') return c; const e = ist[k++]; return e && glatt(e) === glatt(c) ? c : `<b>${c}</b>`; }).join('') + '</span>'; } // verpasste Buchstaben in Fehlerfarbe
        ctx.after(() => { if (++nr >= ANZ) { nr = ANZ - 1; z = 'ende'; melde(); return ctx.finish({ score: punkte, extra: tafel(T('Nicht ganz erkannt', 'Not quite caught'), [T('Wort', 'Word'), T('Getippt', 'Typed'), T('Anzeige', 'Display')], erg), note: perfekt === ANZ ? T('Alle zwölf Wörter ohne Fehler.', 'All twelve words without a mistake.') : '', facts: [[T('Fehlerfrei', 'Perfect'), `${perfekt}/${ANZ}`], [T('Richtige Zeichen', 'Correct letters'), num(richtig / zeichen * 100) + ' %'], [T('Beste Folge', 'Best streak'), num(maxF)], [T('Kürzeste Anzeige gelesen', 'Shortest display read'), kurz < 9999 ? num(kurz) + ' ms' : '–'], [T('Tempo', 'Speed'), num(zeichen / (tippMs / 1000), 1) + T(' Zeichen/s', ' letters/s')]] }); } blitz(); }, ganz ? 750 : 1500);
      };
      ein.innerHTML = '<i></i>'.repeat(5);
      N.los(ctx, feld, { icon: I_BLITZ, text: T('Schau genau hin und tippe dann, was du gesehen hast.', 'Watch closely, then type what you saw.'), fn() {
        ctx.typer({
          char(c) { if (z !== 'tippen' || !/^\p{L}$/u.test(c)) return; ist += GROSS(c); CK.sound('key'); felder(); if (ist.length >= soll.replace(' ', '').length) { ist = ist.slice(0, soll.replace(' ', '').length); ab(); } },
          back() { if (z === 'tippen' && ist) { ist = ist.slice(0, -1); felder(); } }, backWord() { if (z === 'tippen') { ist = ''; felder(); } }, enter() { if (ist) ab(); }
        });
        blitz(); ctx.frame(() => { if (z === 'tippen' && !weg) { const r = (bis - performance.now()) / frist; balken.style.transform = `scaleX(${klemm(r, 0, 1)})`; if (r <= 0) ab(); } });
      } });
    }
  });
}
