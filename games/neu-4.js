/* Neue Spiele 4: Kopfrechnen, Farbton, Treibholz, Blitzwort. Braucht CK.neu aus neu-1.js und neu-3.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm } = N;
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  const GROSS = s => s.toLocaleUpperCase('de-DE');
  // Wörter der aktuellen Sprache nach Länge, ohne ß (hat keinen Großbuchstaben auf jeder Tastatur).
  const woerter = (stufen, a, b) => { const L = CK.wordLevels[CK.lang] || CK.wordLevels.de; return [...new Set(stufen.flatMap(s => L[s] || []))].filter(w => w.length >= a && w.length <= b && /^\p{L}+$/u.test(w) && !w.includes('ß')).map(GROSS); };

  /* ================= Kopfrechnen ================= */
  const I_RECHNEN = '<path d="M8 13h12M14 7v12M28 13h12M9 30l10 10M19 30L9 40M28 32h12M28 39h12"/>';
  CK.css(`
  .g-rechnen .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:8px;padding:14px 10px;background:linear-gradient(var(--nx-rock2),var(--nx-rock));min-height:420px}
  .g-rechnen .aufg{font:400 clamp(34px,10vw,72px)/1.1 var(--display,var(--ui));color:#fff;white-space:nowrap;font-variant-numeric:tabular-nums}
  .g-rechnen .aufg b{display:inline-block;min-width:2.2ch;font-weight:400;color:var(--nx-lava);border-bottom:6px solid var(--nx-lava);text-align:left;padding:0 .1em}
  .g-rechnen .pad10{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,320px)}
  .g-rechnen .pad10 button{height:54px;border:0;border-radius:15px;background:var(--c1);color:var(--c1i);font:400 25px/1 var(--display,var(--ui));padding-bottom:6px;box-shadow:inset 0 -6px 0 color-mix(in srgb,var(--c1),#000 22%);touch-action:manipulation;cursor:pointer}
  .g-rechnen .pad10 button:active{transform:translateY(2px)}.g-rechnen .pad10 .neben{background:var(--c3);color:var(--c3i);box-shadow:inset 0 -6px 0 color-mix(in srgb,var(--c3),#000 25%);font-family:var(--ui);font-weight:600;font-size:16px}
  @media(min-width:760px) and (max-height:900px){.g-rechnen .pad10 button{height:46px}}`);
  CK.game({
    id: 'rechnen', key: '', name: T('Kopfrechnen', 'Mental Maths'), group: 'mind', desc: T('40 Sekunden rechnen', '40 seconds of sums'), scoreLabel: T('Punkte', 'Points'),
    how: T('Rechne, so viel du in 40 Sekunden schaffst. Die Aufgaben werden schwerer und bringen mehr. Ein Fehler kostet zwei Sekunden.', 'Solve as many as you can in 40 seconds. The tasks get harder and worth more. A mistake costs two seconds.'),
    icon: I_RECHNEN, isNew: true, quick: true, tags: ['zahlen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(400, 360, 300), unit: T('Punkte', 'points'),
    mount(ctx) {
      const stufe = ctx.opts.stufe, MS = 40000, r = CK.rnd;
      const PLUS = m => { const a = r(2, m), b = r(2, m); return [`${a} + ${b}`, a + b]; }, MINUS = m => { const b = r(2, m), c = r(1, m); return [`${b + c} − ${b}`, c]; }, MAL = (a, b) => { const x = r(2, a), y = r(3, b); return CK.rand() < .5 ? [`${x} × ${y}`, x * y] : [`${y} × ${x}`, x * y]; }, DURCH = (a, b) => { const x = r(2, a), y = r(2, b); return [`${x * y} ÷ ${x}`, y]; }, DREI = m => { const a = r(3, m), b = r(3, m), c = r(2, Math.min(a + b - 1, m)); return [`${a} + ${b} − ${c}`, a + b - c]; }, PUNKTSTRICH = () => { const a = r(2, 9), b = r(3, 9), c = r(2, 20); return CK.rand() < .5 ? [`${a} × ${b} + ${c}`, a * b + c] : [`${c} + ${a} × ${b}`, a * b + c]; }, QUAD = () => { const a = r(6, 15); return [`${a}²`, a * a]; };
      const REIHEN = { leicht: [[() => PLUS(9)], [() => PLUS(10), () => MINUS(9)], [() => PLUS(15), () => MINUS(12)], [() => PLUS(20), () => MINUS(20), () => MAL(5, 5)]], mittel: [[() => PLUS(15), () => MINUS(12)], [() => PLUS(30), () => MINUS(25), () => MAL(6, 9)], [() => MAL(9, 9), () => DURCH(6, 9), () => PLUS(50)], [() => MAL(9, 12), () => DURCH(9, 9), () => DREI(30), () => MINUS(60)]], schwer: [[() => MAL(9, 9), () => PLUS(60), () => MINUS(50)], [() => DURCH(9, 12), () => MAL(9, 13), () => DREI(40)], [() => PUNKTSTRICH(), () => QUAD(), () => MINUS(95), () => DURCH(12, 12)], [() => PUNKTSTRICH(), () => MAL(12, 19), () => DREI(90), () => QUAD()]] }[stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')], ['t', num(40, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="aufg" aria-live="polite"><span>7 + 5</span> = <b></b></div><div class="pad10">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button type="button" data-z="${x}">${x}</button>`).join('')}<button type="button" class="neben" data-z="C">${T('Löschen', 'Clear')}</button><button type="button" data-z="0">0</button><button type="button" class="neben" data-z="W">${T('Weiter', 'Skip')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), auf = $('.aufg span', feld), aus = $('.aufg b', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx); N.kulisse(feld, 'rad');
      let z = 'start', bis = 0, a = null, ein = '', punkte = 0, folge = 0, maxF = 0, richtig = 0, falsch = 0, t0 = 0, zeiten = [], schwerste = ['', 0], vor = '';
      const melde = () => N.daten(feld, { zustand: z, loesung: a ? a[1] : '', nr: richtig, punkte });
      const neu = () => { const s = Math.min(REIHEN.length - 1, Math.floor(richtig / 5)); do a = CK.pick(REIHEN[s])(); while (a[0] === vor); vor = a[0]; a.s = s; ein = ''; auf.textContent = a[0]; aus.textContent = ''; t0 = performance.now(); melde(); N.anim(ctx, $('.aufg', feld), [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 130); };
      const daneben = () => { folge = 0; falsch++; bis -= 2000; set('k', 0); CK.sound('error'); N.ruettel(feld, .4); ein = ''; aus.textContent = ''; };
      const taste = c => {
        if (z !== 'spiel') return; if (c === 'C') { ein = ein.slice(0, -1); aus.textContent = ein; return; } if (c === 'W') { daneben(); return neu(); }
        ein += c; aus.textContent = ein; const l = String(a[1]); if (ein === l) { const s = (performance.now() - t0) / 1000; zeiten.push(s); if (s > schwerste[1]) schwerste = [a[0], s]; richtig++; folge++; maxF = Math.max(maxF, folge); const p = 10 + a.s * 6 + Math.min(10, folge - 1); punkte += p; set('p', num(punkte)); set('k', num(folge)); N.gut(folge); N.burst(aus, 6 + Math.min(12, folge)); return neu(); }
        if (ein.length >= l.length) daneben(); else CK.sound('tick');
      };
      const schritt = () => { const rest = bis - performance.now(); set('t', num(Math.max(0, rest) / 1000, 1) + ' s'); balken.style.transform = `scaleX(${klemm(rest / MS, 0, 1)})`; if (rest > 0) return; z = 'ende'; melde(); ctx.finish({ score: punkte, facts: [[T('Richtig', 'Correct'), num(richtig)], [T('Fehler', 'Mistakes'), num(falsch)], [T('Zeit je Aufgabe', 'Time per task'), zeiten.length ? num(zeiten.reduce((a, b) => a + b, 0) / zeiten.length, 1) + ' s' : '–'], [T('Beste Folge', 'Best streak'), num(maxF)], ...(schwerste[0] ? [[T('Härteste Nuss', 'Toughest one'), schwerste[0]]] : [])] }); return false; };
      melde();
      N.los(ctx, feld, { icon: I_RECHNEN, zu: true, text: T('Tippe die Lösung mit Zifferntasten oder dem Feld. Sie wird sofort erkannt.', 'Type the answer with number keys or the pad. It is checked right away.'), fn() {
        z = 'spiel'; bis = performance.now() + MS; neu(); ctx.frame(schritt); N.druck(ctx, $('.pad10', feld), b => taste(b.dataset.z));
        ctx.on(document, 'keydown', e => { if (!ohneStrg(e)) return; if (/^\d$/.test(e.key)) { e.preventDefault(); if (!e.repeat) taste(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); taste('C'); } else if (e.key === ' ' && !e.target.closest?.('button')) e.preventDefault(); });
      } });
    }
  });

  /* ================= Farbton ================= */
  const I_FARB = '<path d="M6 6h15v15H6zM27 6h15v15H27zM6 27h15v15H6z"/><circle cx="34.500" cy="34.500" r="7.500"/><path d="M31 35l2.500 2.500 4.500-5"/>';
  CK.css(`
  .g-farbton .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-farbton .nx-feld{background:var(--deep)}
  .g-farbton .nx-brett button{width:var(--z);height:var(--z);border:0;background:none;padding:calc(var(--z)*.045);cursor:pointer;touch-action:manipulation}
  .g-farbton .nx-brett span{display:block;height:100%;border-radius:24%;background:var(--f)}
  .g-farbton .nx-brett .zeig span{box-shadow:0 0 0 5px var(--deep),0 0 0 10px var(--ink)}`);
  CK.game({
    id: 'farbton', key: '', name: T('Farbton', 'Odd Shade'), group: 'mind', desc: T('Ein Feld ist anders', 'One tile is different'), scoreLabel: T('Gefundene Farben', 'Shades found'),
    how: T('Ein Feld hat einen etwas anderen Farbton. Finde es. Jeder Treffer gibt etwas Zeit zurück, jeder Fehlgriff kostet drei Sekunden.', 'One tile has a slightly different shade. Find it. Each hit gives back a little time, each miss costs three seconds.'),
    icon: I_FARB, isNew: true, quick: true, tags: ['augen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(26, 21, 16), format: v => num(v) + ' ' + (v === 1 ? T('Farbe', 'shade') : T('Farben', 'shades')),
    mount(ctx) {
      const K = { leicht: { d0: 24, d1: 6, q: .93, t: 22, plus: .7 }, mittel: { d0: 18, d1: 4, q: .9, t: 20, plus: .6 }, schwer: { d0: 12, d1: 3, q: .88, t: 18, plus: .5 } }[ctx.opts.stufe], MAX = K.t * 1000;
      ctx.el.innerHTML = N.hud([['n', 0, T('gefunden', 'found')], ['d', '–', T('Unterschied', 'Difference')], ['t', num(K.t, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Farbfelder', 'Colour tiles')}"></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx); let n = 2, z = 'start', nr = 0, ziel = 0, bis = 0, t0 = 0, fehl = 0, zeiten = [], fein = 99, alt = -90;
      const groesse = () => brett.style.setProperty('--z', Math.floor(Math.min((feld.clientWidth - 20) / n, (feld.clientHeight - 20) / n, 460 / n)) + 'px'); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      const bau = () => {
        n = Math.min(6, 2 + Math.floor((nr + 1) / 3)); let hue; do hue = CK.rnd(0, 359); while (Math.abs(hue - alt) < 50); alt = hue; const s = CK.rnd(55, 80), l = CK.rnd(46, 62), d = Math.max(K.d1, K.d0 * Math.pow(K.q, nr)), art = CK.rand() < .7, v = CK.rand() < .5 ? -1 : 1; ziel = CK.rnd(0, n * n - 1);
        const a = `hsl(${hue} ${s}% ${l}%)`, b = art ? `hsl(${hue} ${s}% ${l + v * d}%)` : `hsl(${hue} ${s - Math.min(s - 5, d * 2.2)}% ${l + v * d * .45}%)`; brett.style.setProperty('--n', n);
        brett.innerHTML = Array.from({ length: n * n }, (_, i) => `<button type="button" aria-label="${T('Feld', 'Tile')} ${i + 1}" style="--f:${i === ziel ? b : a}"><span></span></button>`).join(''); groesse(); set('d', num(d, 1) + ' %'); fein = d; t0 = performance.now(); N.daten(feld, { zustand: z, ziel, nr }); N.anim(ctx, brett, [{ transform: 'scale(.94)' }, { transform: 'none' }], 120);
      };
      const wahl = b => {
        if (z !== 'spiel') return; const i = [...brett.children].indexOf(b);
        if (i !== ziel) { fehl++; bis -= 3000; CK.sound('error'); N.ruettel(brett, .5); b.style.visibility = 'hidden'; return; }
        const s = (performance.now() - t0) / 1000; zeiten.push(s); nr++; bis = Math.min(performance.now() + MAX, bis + K.plus * 1000 * Math.pow(.98, nr)); set('n', num(nr)); N.gut(Math.min(14, nr >> 1)); const [x, y] = N.mitte(b); CK.fx?.burst?.(x, y, { n: 12, color: getComputedStyle(b.firstChild).backgroundColor }); bau();
      };
      const schritt = () => { const rest = bis - performance.now(); set('t', num(Math.max(0, rest) / 1000, 1) + ' s'); balken.style.transform = `scaleX(${klemm(rest / MAX, 0, 1)})`; if (rest > 0) return; z = 'ende'; N.daten(feld, { zustand: z }); brett.children[ziel].classList.add('zeig'); CK.sound('error'); ctx.after(() => ctx.finish({ score: nr, note: T('Das umrandete Feld war das letzte gesuchte.', 'The outlined tile was the last one to find.'), facts: [[T('Kleinster Unterschied', 'Smallest difference'), num(fein, 1) + ' %'], [T('Zeit je Farbe', 'Time per shade'), zeiten.length ? num(zeiten.reduce((a, b) => a + b, 0) / zeiten.length, 1) + ' s' : '–'], [T('Fehlgriffe', 'Misses'), num(fehl)]] }), 1500); return false; };
      bau();
      N.los(ctx, feld, { icon: I_FARB, text: T('Tippe auf das Feld mit dem anderen Farbton.', 'Tap the tile with the different shade.'), fn() { z = 'spiel'; bis = performance.now() + MAX; bau(); ctx.frame(schritt); N.druck(ctx, brett, wahl); N.raster(ctx, brett, () => n); } });
    }
  });

  /* ================= Treibholz (Anagramme) ================= */
  const I_HOLZ = '<path d="M5 12h16v13H5zM27 9h16v13H27z"/><path d="M9 22l4-7 4 7M31 12h5a2 2 0 0 1 0 4h-5zM31 16h6a2 2 0 0 1 0 4h-6z"/><path d="M3 34c4-4 7 4 11 0s7 4 11 0 7 4 11 0 6 3 9 0M9 42c4-4 7 4 11 0s7 4 11 0 5 2 7 0"/>';
  CK.css(`
  .g-anagramm .nx-feld{display:flex;flex-direction:column;background:linear-gradient(var(--nx-sky2),var(--nx-sun) 42%,var(--nx-sea) 42%,color-mix(in srgb,var(--nx-sea),#000 45%));min-height:380px;touch-action:manipulation}
  .g-anagramm .ziel{flex:42 1 0;display:flex;align-items:center;justify-content:center;gap:clamp(3px,1vw,9px);padding:10px}
  .g-anagramm .ziel i{flex:0 1 58px;aspect-ratio:.86;border-radius:12px;background:color-mix(in srgb,var(--nx-rock),transparent 72%);display:grid;place-items:center;font:400 clamp(19px,6vw,34px)/1 var(--display,var(--ui));font-style:normal;color:var(--c1i);cursor:pointer}
  .g-anagramm .ziel .voll{background:var(--c1);box-shadow:0 5px 0 color-mix(in srgb,var(--nx-rock),transparent 35%)}.g-anagramm .ziel .fest{background:var(--nx-lava);color:#2b1400}.g-anagramm .ziel.gut .voll{background:var(--nx-reflex);color:#06230d}
  .g-anagramm .holz{flex:58 1 0;width:100%;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:12px 10px;padding:12px;max-width:520px;margin:0 auto}
  .g-anagramm .holz button{width:62px;height:62px;border:0;border-radius:14px 10px 15px 11px;background:#c98a4b;color:#2c1505;font:400 28px/1 var(--display,var(--ui));padding-bottom:7px;box-shadow:inset 0 -8px 0 #8f5727,0 6px 0 #0002;cursor:pointer;animation:treib 3.2s ease-in-out infinite alternate}
  .g-anagramm .holz button:nth-child(even){animation-delay:-1.500s;background:#d99b5a}.g-anagramm .holz button:nth-child(3n){animation-delay:-2.300s}
  .g-anagramm .holz .weg{opacity:.18;animation:none;pointer-events:none}
  .calm .g-anagramm .holz button{animation:none}@media(prefers-reduced-motion:reduce){.g-anagramm .holz button{animation:none}}
  @keyframes treib{from{transform:translateY(-4px) rotate(-3deg)}to{transform:translateY(4px) rotate(3deg)}}
  @media(max-width:480px){.g-anagramm .holz button{width:54px;height:56px;font-size:25px}}`);
  CK.game({
    id: 'anagramm', key: '', name: T('Treibholz', 'Driftwood'), group: 'type', desc: T('Buchstaben zu Wörtern', 'Letters into words'), scoreLabel: T('Punkte aus 8 Wörtern', 'Points from 8 words'),
    how: T('Die Buchstaben sind durcheinandergespült. Tippe das richtige Wort. Schnell gelöst gibt mehr Punkte, Tipps kosten welche.', 'The letters got washed about. Type the right word. Solving fast gives more points, hints cost some.'),
    icon: I_HOLZ, isNew: true, tags: ['wörter', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(860, 760, 640), unit: T('Punkte', 'points'), limit: [0, 1200],
    mount(ctx) {
      const K = { leicht: { s: ['leicht'], a: 4, b: 5, t: 25 }, mittel: { s: ['leicht', 'mittel'], a: 6, b: 7, t: 35 }, schwer: { s: ['mittel', 'schwer'], a: 8, b: 10, t: 50 } }[ctx.opts.stufe], ANZ = 8, sig = w => [...w].sort().join('');
      const alle = woerter(['leicht', 'mittel', 'schwer'], K.a, K.b), gleich = new Map(); for (const w of alle) { const s = sig(w); gleich.set(s, [...(gleich.get(s) || []), w]); }
      const liste = CK.shuffle(woerter(K.s, K.a, K.b).filter(w => new Set(w).size > 2)).slice(0, ANZ);
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="ziel" aria-live="polite"></div><div class="holz"></div></div><div class="nx-leiste"><button class="btn small" type="button" data-misch>${T('Mischen', 'Shuffle')}</button><button class="btn small" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn small" type="button" data-weiter>${T('Überspringen', 'Skip')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), ziel = $('.ziel', feld), holz = $('.holz', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let nr = 0, z = 'start', wort = '', gelegt = [], fest = 0, bis = 0, tipps = 0, tippsG = 0, punkte = 0, folge = 0, geloest = 0, schnell = 99, langes = '', fehl = 0;
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'spiel' ? wort : '', nr: nr + 1, punkte });
      const zeig = () => { ziel.innerHTML = [...wort].map((_, i) => gelegt[i] ? `<i class="voll${i < fest ? ' fest' : ''}">${gelegt[i].textContent}</i>` : '<i></i>').join(''); [...holz.children].forEach(b => b.classList.toggle('weg', gelegt.includes(b))); };
      const misch = () => { let l; const s = sig(wort), g = gleich.get(s) || [wort]; let v = 0; do l = CK.shuffle([...wort]); while (g.includes(l.join('')) && ++v < 50); return l; };
      const planken = () => { holz.innerHTML = misch().map(c => `<button type="button">${c}</button>`).join(''); };
      const bau = () => { wort = liste[nr]; gelegt = []; fest = 0; tipps = 0; ziel.classList.remove('gut'); planken(); set('n', `${nr + 1}/${ANZ}`); zeig(); bis = performance.now() + K.t * 1000; z = 'spiel'; melde(); if (!ctx.reduced) [...holz.children].forEach((b, i) => N.anim(ctx, b, [{ transform: 'translateX(-90px) rotate(-20deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, { delay: i * 30, fill: 'backwards' })); };
      const weiter = ms => { z = 'pause'; melde(); ctx.after(() => { if (++nr >= ANZ) { z = 'ende'; nr = ANZ - 1; melde(); return ctx.finish({ score: punkte, facts: [[T('Gelöst', 'Solved'), `${geloest}/${ANZ}`], [T('Schnellstes Wort', 'Fastest word'), schnell < 99 ? num(schnell, 1) + ' s' : '–'], [T('Tipps', 'Hints'), num(tippsG)], [T('Falsche Versuche', 'Wrong tries'), num(fehl)], ...(langes ? [[T('Längstes Wort', 'Longest word'), langes]] : [])] }); } bau(); }, ms); };
      const aufgeben = () => { if (z !== 'spiel') return; folge = 0; set('k', 0); CK.sound('error'); ziel.innerHTML = [...wort].map(c => `<i class="voll fest">${c}</i>`).join(''); weiter(1500); };
      const pruef = () => {
        const w = gelegt.map(b => b.textContent).join(''); if (w !== wort && !(gleich.get(sig(wort)) || []).includes(w)) { fehl++; CK.sound('error'); N.ruettel(ziel, .5); z = 'pause'; ctx.after(() => { if (z !== 'pause') return; z = 'spiel'; gelegt = gelegt.slice(0, fest); zeig(); }, 380); return; }
        const rest = (bis - performance.now()) / 1000, s = K.t - rest; geloest++; folge++; schnell = Math.min(schnell, s); if (w.length > langes.length) langes = w; const p = Math.max(20, 100 + Math.round(50 * klemm((rest / K.t - .1) / .75, 0, 1)) - tipps * 20); punkte += p; set('p', num(punkte)); set('k', num(folge)); ziel.classList.add('gut'); CK.sound('win'); N.jubel(ctx, feld, '+' + p, 800); [...ziel.children].forEach((e, i) => ctx.after(() => { N.burst(e, 5); N.anim(ctx, e, [{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], 260); }, i * 45)); weiter(950);
      };
      const lege = b => { if (z !== 'spiel' || !b || gelegt.includes(b)) return; gelegt.push(b); N.gut(gelegt.length); zeig(); if (gelegt.length === wort.length) pruef(); };
      const rueck = () => { if (z !== 'spiel' || gelegt.length <= fest) return; gelegt.pop(); CK.sound('tick'); zeig(); };
      const tipp = () => { if (z !== 'spiel') return; tipps++; tippsG++; fest = Math.min(wort.length, fest + 1); gelegt = []; for (let i = 0; i < fest; i++) gelegt.push([...holz.children].find(b => b.textContent === wort[i] && !gelegt.includes(b))); CK.sound('hit'); zeig(); if (gelegt.length === wort.length) pruef(); };
      const mische = () => { if (z !== 'spiel') return; const f = wort.slice(0, fest); planken(); gelegt = []; for (const c of f) gelegt.push([...holz.children].find(b => b.textContent === c && !gelegt.includes(b))); CK.sound('click'); zeig(); };
      N.los(ctx, feld, { icon: I_HOLZ, zu: true, text: T('Tippe das Wort mit der Tastatur oder tippe die Planken an.', 'Type the word on your keyboard or tap the planks.'), fn() {
        bau(); N.druck(ctx, holz, lege); ctx.on(ziel, 'pointerdown', e => { if (e.target.closest('.voll')) rueck(); });
        ctx.on(document, 'keydown', e => { if (!ohneStrg(e)) return; if (e.key === 'Backspace') { e.preventDefault(); rueck(); } else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); mische(); } else if (/^\p{L}$/u.test(e.key) && !e.repeat) { e.preventDefault(); const c = GROSS(e.key), b = [...holz.children].find(x => x.textContent === c && !gelegt.includes(x)); if (b) lege(b); else if (z === 'spiel') N.ton(140, .06, 'triangle', .2, 100); } });
        for (const [k, f] of [['misch', mische], ['tipp', tipp], ['weiter', aufgeben]]) { const b = $(`[data-${k}]`, ctx.el); ctx.on(b, 'click', () => { f(); b.blur(); }); }
        ctx.frame(() => { if (z === 'spiel') { const r = (bis - performance.now()) / (K.t * 1000); balken.style.transform = `scaleX(${klemm(r, 0, 1)})`; if (r <= 0) aufgeben(); } });
      } });
    }
  });

  /* ================= Blitzwort ================= */
  const I_BLITZ = '<path d="M27 3L12 26h10l-3 19 17-25H26z"/><path d="M4 41h8M36 41h8"/>';
  const glatt = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  CK.css(`
  .g-blitzwort .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(16px,5vh,40px);padding:16px 8px;background:color-mix(in srgb,var(--nx-rock),#000 38%);min-height:300px}
  .g-blitzwort .himmel{position:absolute;inset:0;opacity:0;background:linear-gradient(#fff6d8,var(--nx-sky2));pointer-events:none}
  .g-blitzwort .himmel svg{position:absolute;left:8%;top:0;height:70%;fill:#fff;stroke:var(--nx-lava);stroke-width:3}.g-blitzwort .himmel svg+svg{left:auto;right:8%;transform:scaleX(-1)}
  .g-blitzwort .berg{position:absolute;left:0;right:0;bottom:0;height:38%;background:var(--nx-rock2);clip-path:polygon(0 70%,22% 48%,38% 8%,44% 14%,52% 6%,60% 12%,78% 52%,100% 74%,100% 100%,0 100%);opacity:.7;pointer-events:none}
  .g-blitzwort .wort{position:relative;z-index:2;min-height:1.2em;font:400 clamp(24px,8vw,60px)/1.2 var(--display,var(--ui));color:#fff;text-align:center;white-space:nowrap}
  .g-blitzwort .wort.hell{color:#2a0d20}
  .g-blitzwort .ein{position:relative;z-index:2;display:flex;gap:clamp(2px,.7vw,7px);justify-content:center;width:100%;min-height:56px}
  .g-blitzwort .ein i{flex:0 1 44px;height:54px;border-radius:10px;background:var(--c3);color:var(--c3i);display:grid;place-items:center;font:400 clamp(16px,5vw,27px)/1 var(--display,var(--ui));font-style:normal}
  .g-blitzwort .ein .da{outline:3px solid var(--nx-lava);outline-offset:-3px}.g-blitzwort .ein .voll{background:var(--c1);color:var(--c1i)}.g-blitzwort .ein .ok{background:var(--nx-reflex);color:#06230d}.g-blitzwort .ein .nein{background:var(--nx-click);color:#2b0b04}.g-blitzwort .ein .luecke{flex:0 0 12px;background:none}`);
  CK.game({
    id: 'blitzwort', key: '', name: T('Blitzwort', 'Flash Word'), group: 'type', desc: T('Sehen, merken, tippen', 'See, remember, type'), scoreLabel: T('Punkte aus 12 Blitzen', 'Points from 12 flashes'),
    how: T('Ein Blitz zeigt dir kurz ein Wort. Tippe es aus dem Kopf. Die Blitze werden kürzer und die Wörter länger.', 'Lightning shows you a word for a moment. Type it from memory. The flashes get shorter and the words longer.'),
    icon: I_BLITZ, isNew: true, tags: ['wörter', 'gedächtnis'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(980, 920, 840), unit: T('Punkte', 'points'), limit: [0, 1300],
    mount(ctx) {
      const K = { leicht: { ms: [900, 500], l: [3, 7], s: ['leicht'] }, mittel: { ms: [480, 230], l: [4, 9], s: ['leicht', 'mittel'] }, schwer: { ms: [260, 110], l: [6, 11], s: ['mittel', 'schwer'] } }[ctx.opts.stufe], ANZ = 12, da = new Set();
      const plan = Array.from({ length: ANZ }, (_, i) => { const f = i / (ANZ - 1), l = Math.round(K.l[0] + (K.l[1] - K.l[0]) * f), zwei = i % 4 === 3 && i > 3, nimm = n => { let p = woerter(K.s, n, n).filter(w => !da.has(w)), d = 1; while (!p.length && d < 9) { p = woerter(['leicht', 'mittel', 'schwer'], n - d, n + d).filter(w => !da.has(w)); d++; } const w = CK.pick(p); da.add(w); return w; }; return { w: zwei ? nimm(4) + ' ' + nimm(Math.max(4, l - 4)) : nimm(l), ms: (K.ms[0] + (K.ms[1] - K.ms[0]) * f) * (zwei ? 1.5 : 1) }; });
      const BL = '<svg viewBox="0 0 60 160"><path d="M34 0L10 66h20L14 160 54 50H32L46 0z"/></svg>';
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Blitz', 'Flash')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('fehlerfrei in Folge', 'perfect in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="himmel">${BL}${BL}</div><div class="berg"></div><div class="wort" aria-live="off"></div><div class="ein"></div></div>`;
      const feld = $('.nx-feld', ctx.el), himmel = $('.himmel', feld), wort = $('.wort', feld), ein = $('.ein', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let nr = 0, z = 'start', soll = '', ist = '', bis = 0, frist = 1, punkte = 0, folge = 0, maxF = 0, perfekt = 0, zeichen = 0, richtig = 0, kurz = 9999, t0 = 0, tippMs = 0;
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'tippen' ? soll : '', nr: nr + 1, punkte });
      const felder = p => { let k = 0; const aktiv = ist.length; ein.innerHTML = [...soll].map(c => { if (c === ' ') return '<i class="luecke"></i>'; const i = k++, e = ist[i]; return `<i class="${p ? (e && glatt(e) === glatt(c) ? 'ok' : 'nein') : e ? 'voll' : i === aktiv && z === 'tippen' ? 'da' : ''}">${e || ''}</i>`; }).join(''); };
      const blitz = () => {
        const p = plan[nr]; soll = p.w; ist = ''; z = 'bereit'; set('n', `${nr + 1}/${ANZ}`); wort.textContent = ''; wort.classList.remove('hell'); balken.style.transform = 'scaleX(1)'; felder(); melde(); if (nr === 6) N.puff(1, .3, 300);
        ctx.after(() => {
          z = 'blitz'; melde(); wort.textContent = soll; if (!ctx.reduced) { wort.classList.add('hell'); himmel.style.opacity = 1; } N.puff(.5, .4, 2600); N.puff(1.1, .3, 260, .1);
          ctx.after(() => { himmel.style.opacity = 0; wort.classList.remove('hell'); wort.textContent = [...soll].map(c => c === ' ' ? ' ' : '#').join(''); wort.style.opacity = .35; z = 'tippen'; frist = 3500 + soll.length * 550; t0 = performance.now(); bis = t0 + frist; felder(); melde(); ctx.after(() => { if (z === 'tippen') wort.textContent = ''; wort.style.opacity = 1; }, 160); }, p.ms);
        }, 700 + Math.random() * 500);
      };
      const ab = () => {
        if (z !== 'tippen') return; z = 'pause'; const s = soll.replace(' ', ''), gut = [...s].filter((c, i) => ist[i] && glatt(ist[i]) === glatt(c)).length, ganz = gut === s.length, r = klemm((bis - performance.now()) / frist, 0, 1); zeichen += s.length; richtig += gut; tippMs += performance.now() - t0; let p;
        if (ganz) { perfekt++; folge++; maxF = Math.max(maxF, folge); kurz = Math.min(kurz, plan[nr].ms); p = 80 + Math.round(r / .75 * 20 > 20 ? 20 : r / .75 * 20); CK.sound('win'); N.burst(ein, 16); } else { folge = 0; p = Math.round(gut / s.length * 45); CK.sound('error'); N.ruettel(ein, .4); }
        punkte += p; set('p', num(punkte)); set('k', num(folge)); felder(true); wort.textContent = ganz ? '+' + p : soll; melde();
        ctx.after(() => { if (++nr >= ANZ) { nr = ANZ - 1; z = 'ende'; melde(); return ctx.finish({ score: punkte, note: perfekt === ANZ ? T('Zwölf Blitze, kein einziger Fehler.', 'Twelve flashes, not a single mistake.') : '', facts: [[T('Fehlerfrei', 'Perfect'), `${perfekt}/${ANZ}`], [T('Richtige Zeichen', 'Correct letters'), num(richtig / zeichen * 100) + ' %'], [T('Beste Folge', 'Best streak'), num(maxF)], [T('Kürzester Blitz gelesen', 'Shortest flash read'), kurz < 9999 ? num(kurz) + ' ms' : '–'], [T('Tempo', 'Speed'), num(zeichen / (tippMs / 1000), 1) + T(' Zeichen/s', ' letters/s')]] }); } blitz(); }, ganz ? 750 : 1500);
      };
      ein.innerHTML = '<i></i>'.repeat(5);
      N.los(ctx, feld, { icon: I_BLITZ, text: T('Schau genau hin und tippe dann, was du gesehen hast.', 'Watch closely, then type what you saw.'), fn() {
        ctx.typer({
          char(c) { if (z !== 'tippen' || !/^\p{L}$/u.test(c)) return; ist += GROSS(c); CK.sound('key'); felder(); if (ist.length >= soll.replace(' ', '').length) { ist = ist.slice(0, soll.replace(' ', '').length); ab(); } },
          back() { if (z === 'tippen' && ist) { ist = ist.slice(0, -1); felder(); } }, backWord() { if (z === 'tippen') { ist = ''; felder(); } }, enter() { if (ist) ab(); }
        });
        blitz(); ctx.frame(() => { if (z === 'tippen') { const r = (bis - performance.now()) / frist; balken.style.transform = `scaleX(${klemm(r, 0, 1)})`; if (r <= 0) ab(); } });
      } });
    }
  });
}
