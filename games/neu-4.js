/* Neue Spiele 4: Kopfrechnen, Farbton, Anagramm, Blitzwort. Braucht CK.denk aus denken.js, CK.neu aus neu-1.js und neu-3.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, D = CK.denk, { klemm } = N, { TASTE, HEISS, HOVER, UNTEN, MULDE, KASTEN, BREIT } = D;
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  const GROSS = s => s.toLocaleUpperCase('de-DE');
  // Wörter der aktuellen Sprache nach Länge, ohne ß (hat keinen Großbuchstaben auf jeder Tastatur).
  const woerter = (stufen, a, b) => { const L = CK.wordLevels[CK.lang] || CK.wordLevels.de; return [...new Set(stufen.flatMap(s => L[s] || []))].filter(w => w.length >= a && w.length <= b && /^\p{L}+$/u.test(w) && !w.includes('ß')).map(GROSS); };

  /* ================= Kopfrechnen ================= */
  const I_RECHNEN = '<path d="M6 24h36M24 6v36M10 14h9M14.500 9.500v9M29 14h9M11 30l7 7M18 30l-7 7M29 33.500h9"/><circle cx="33.500" cy="29.500" r="1" fill="currentColor"/><circle cx="33.500" cy="37.500" r="1" fill="currentColor"/>';
  CK.css(`
  ${D.fuer('rechnen farbton anagramm blitzwort', '.nx-zeit', 'height:6px;border-radius:3px;background:#080708;box-shadow:inset 0 0 0 1px #ffffff0d;margin:0 0 12px')}
  ${D.fuer('rechnen farbton anagramm blitzwort', '.nx-zeit i', 'border-radius:3px;background:linear-gradient(var(--h4),var(--h3))')}
  .g-rechnen .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:12px;padding:14px 4px 24px;min-height:420px}
  .g-rechnen .aufg{display:flex;align-items:center;gap:.18em;font:900 clamp(58px,17vw,92px)/1 var(--display);color:var(--ink);white-space:nowrap;font-variant-numeric:tabular-nums}
  .g-rechnen .aufg b{--t:.09em;--kr:.13em;${TASTE};${HEISS};--w:var(--h3);display:grid;place-items:center;min-width:1.5ch;height:1.12em;padding:0 .16em;font-weight:900}
  .g-rechnen .aufg b:empty{${MULDE};color:var(--ink)}
  .g-rechnen .pad10{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 9px;width:min(100%,340px)}
  .g-rechnen .pad10 button{--t:9px;${TASTE};height:54px;padding:0;font:800 32px/1 var(--display);touch-action:manipulation;cursor:pointer}
  @media(hover:hover){.g-rechnen .pad10 button:hover{${HOVER}}}
  .g-rechnen .pad10 button:is(:active,.down){${UNTEN}}.g-rechnen .pad10 button.down{${HEISS}}.g-rechnen .pad10 .neben{color:var(--mute);font:600 15px/1 var(--ui)}
  ${BREIT}{.g-rechnen .nx-feld{flex-direction:row;justify-content:space-between;gap:40px;padding:10px 0 26px}.g-rechnen .aufg{flex:1;justify-content:center;font-size:clamp(76px,10.5vw,190px)}.g-rechnen .pad10{flex:none;width:clamp(260px,26vw,360px);gap:22px 11px}.g-rechnen .pad10 button{height:clamp(58px,9.4vh,86px);font-size:42px}.g-rechnen .pad10 .neben{font-size:16px}}`);
  CK.game({
    id: 'rechnen', key: '', name: T('Kopfrechnen', 'Mental Maths'), group: 'mind', desc: T('40 Sekunden rechnen', '40 seconds of sums'), scoreLabel: T('Punkte', 'Points'),
    how: T('Rechne, so viel du in 40 Sekunden schaffst. Die Aufgaben werden schwerer und bringen mehr. Ein Fehler kostet zwei Sekunden.', 'Solve as many as you can in 40 seconds. The tasks get harder and worth more. A mistake costs two seconds.'),
    icon: I_RECHNEN, isNew: true, quick: true, tags: ['zahlen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(400, 360, 300), unit: T('Punkte', 'points'),
    mount(ctx) {
      const stufe = ctx.opts.stufe, MS = 40000, r = CK.rnd;
      const PLUS = m => { const a = r(2, m), b = r(2, m); return [`${a} + ${b}`, a + b]; }, MINUS = m => { const b = r(2, m), c = r(1, m); return [`${b + c} − ${b}`, c]; }, MAL = (a, b) => { const x = r(2, a), y = r(3, b); return CK.rand() < .5 ? [`${x} × ${y}`, x * y] : [`${y} × ${x}`, x * y]; }, DURCH = (a, b) => { const x = r(2, a), y = r(2, b); return [`${x * y} ÷ ${x}`, y]; }, DREI = m => { const a = r(3, m), b = r(3, m), c = r(2, Math.min(a + b - 1, m)); return [`${a} + ${b} − ${c}`, a + b - c]; }, PUNKTSTRICH = () => { const a = r(2, 9), b = r(3, 9), c = r(2, 20); return CK.rand() < .5 ? [`${a} × ${b} + ${c}`, a * b + c] : [`${c} + ${a} × ${b}`, a * b + c]; }, QUAD = () => { const a = r(6, 15); return [`${a}²`, a * a]; };
      const REIHEN = { leicht: [[() => PLUS(9)], [() => PLUS(10), () => MINUS(9)], [() => PLUS(15), () => MINUS(12)], [() => PLUS(20), () => MINUS(20), () => MAL(5, 5)]], mittel: [[() => PLUS(15), () => MINUS(12)], [() => PLUS(30), () => MINUS(25), () => MAL(6, 9)], [() => MAL(9, 9), () => DURCH(6, 9), () => PLUS(50)], [() => MAL(9, 12), () => DURCH(9, 9), () => DREI(30), () => MINUS(60)]], schwer: [[() => MAL(9, 9), () => PLUS(60), () => MINUS(50)], [() => DURCH(9, 12), () => MAL(9, 13), () => DREI(40)], [() => PUNKTSTRICH(), () => QUAD(), () => MINUS(95), () => DURCH(12, 12)], [() => PUNKTSTRICH(), () => MAL(12, 19), () => DREI(90), () => QUAD()]] }[stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')], ['t', num(40, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="aufg" aria-live="polite"><span>7 + 5</span> = <b></b></div><div class="pad10">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button type="button" data-z="${x}">${x}</button>`).join('')}<button type="button" class="neben" data-z="C">${T('Löschen', 'Clear')}</button><button type="button" data-z="0">0</button><button type="button" class="neben" data-z="W">${T('Weiter', 'Skip')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), auf = $('.aufg span', feld), aus = $('.aufg b', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx); const glut = D.glut(ctx), kopf = D.kopf(ctx);
      let z = 'start', bis = 0, a = null, ein = '', punkte = 0, folge = 0, maxF = 0, richtig = 0, falsch = 0, t0 = 0, zeiten = [], schwerste = ['', 0], vor = ''; const tief = {};
      const melde = () => N.daten(feld, { zustand: z, loesung: a ? a[1] : '', nr: richtig, punkte });
      const neu = () => { const s = Math.min(REIHEN.length - 1, Math.floor(richtig / 5)); do a = CK.pick(REIHEN[s])(); while (a[0] === vor); vor = a[0]; a.s = s; ein = ''; auf.textContent = a[0]; aus.textContent = ''; t0 = performance.now(); melde(); N.anim(ctx, $('.aufg', feld), [{ opacity: 0 }, { opacity: 1 }], 90); };
      const daneben = () => { folge = 0; falsch++; bis -= 2000; set('k', 0); CK.sound('error'); ein = ''; aus.textContent = ''; };
      const taste = c => {
        if (z !== 'spiel') return; { const b = $(`.pad10 [data-z="${c}"]`, feld); b.classList.add('down'); clearTimeout(tief[c]); tief[c] = ctx.after(() => b.classList.remove('down'), 90); } if (c === 'C') { ein = ein.slice(0, -1); aus.textContent = ein; return; } if (c === 'W') { daneben(); return neu(); }
        ein += c; aus.textContent = ein; const l = String(a[1]); if (ein === l) { const s = (performance.now() - t0) / 1000; zeiten.push(s); if (s > schwerste[1]) schwerste = [a[0], s]; richtig++; folge++; maxF = Math.max(maxF, folge); const p = 10 + a.s * 6 + Math.min(10, folge - 1); punkte += p; set('p', num(punkte)); set('k', num(folge)); kopf('p', punkte); N.gut(folge); { const q = D.tempo(s, .7, 5); glut.an(aus, .2 + q * .3, 50 + q * 40); } return neu(); }
        if (ein.length >= l.length) daneben(); else CK.sound('tick');
      };
      const schritt = () => { const rest = bis - performance.now(); set('t', num(Math.max(0, rest) / 1000, 1) + ' s'); balken.style.transform = `scaleX(${klemm(rest / MS, 0, 1)})`; if (rest > 0) return; z = 'ende'; melde(); ctx.finish({ score: punkte, facts: [[T('Richtig', 'Correct'), num(richtig)], [T('Fehler', 'Mistakes'), num(falsch)], [T('Zeit je Aufgabe', 'Time per task'), zeiten.length ? num(zeiten.reduce((a, b) => a + b, 0) / zeiten.length, 1) + ' s' : '–'], [T('Beste Folge', 'Best streak'), num(maxF)], ...(schwerste[0] ? [[T('Längste Aufgabe', 'Slowest task'), schwerste[0]]] : [])] }); return false; };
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
  .g-farbton .nx-brett button{display:block;width:var(--z);height:var(--z);border:0;background:none;padding:4px;--t:calc(var(--z)*.09);cursor:pointer;touch-action:manipulation}
  .g-farbton .nx-brett span{--kr:calc(var(--z)*.12);${TASTE};display:block;height:calc(100% - var(--t));background:var(--f);--kc:var(--f);--ks:color-mix(in srgb,var(--f),#000 48%);box-shadow:inset 0 2px 0 #ffffff59,0 var(--d) 0 var(--ks),0 calc(var(--d) + 4px) 10px #000a;transition:transform .06s,--d .06s}
  .g-farbton .nx-brett button:active span{${UNTEN}}
  .g-farbton .nx-brett .zeig{position:relative;z-index:1}.g-farbton .nx-brett .zeig span{outline:6px solid var(--ink);outline-offset:3px}`);
  CK.game({
    id: 'farbton', key: '', name: T('Farbton', 'Odd Shade'), group: 'mind', desc: T('Ein Feld ist anders', 'One tile is different'), scoreLabel: T('Gefundene Farben', 'Shades found'),
    how: T('Ein Feld hat einen etwas anderen Farbton. Finde es. Jeder Treffer gibt etwas Zeit zurück, jeder Fehlgriff kostet drei Sekunden.', 'One tile has a slightly different shade. Find it. Each hit gives back a little time, each miss costs three seconds.'),
    icon: I_FARB, isNew: true, quick: true, tags: ['augen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(26, 21, 16), format: v => num(v) + ' ' + (v === 1 ? T('Farbe', 'shade') : T('Farben', 'shades')),
    mount(ctx) {
      const K = { leicht: { d0: 24, d1: 6, q: .93, t: 22, plus: .7 }, mittel: { d0: 18, d1: 4, q: .9, t: 20, plus: .6 }, schwer: { d0: 12, d1: 3, q: .88, t: 18, plus: .5 } }[ctx.opts.stufe], MAX = K.t * 1000;
      ctx.el.innerHTML = N.hud([['n', 0, T('gefunden', 'found')], ['d', '–', T('Unterschied', 'Difference')], ['t', num(K.t, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Farbfelder', 'Colour tiles')}"></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx); let n = 2, z = 'start', nr = 0, ziel = 0, bis = 0, t0 = 0, fehl = 0, zeiten = [], fein = 99, alt = -90;
      const groesse = () => brett.style.setProperty('--z', Math.floor(Math.min((feld.clientWidth - 24) / n, (feld.clientHeight - 50) / n, 620 / n)) + 'px'); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      const bau = () => {
        n = Math.min(6, 2 + Math.floor((nr + 1) / 3)); let hue; do hue = CK.rnd(0, 359); while (Math.abs(hue - alt) < 50); alt = hue; const s = CK.rnd(55, 80), l = CK.rnd(46, 62), d = Math.max(K.d1, K.d0 * Math.pow(K.q, nr)), art = CK.rand() < .7, v = CK.rand() < .5 ? -1 : 1; ziel = CK.rnd(0, n * n - 1);
        const a = `hsl(${hue} ${s}% ${l}%)`, b = art ? `hsl(${hue} ${s}% ${l + v * d}%)` : `hsl(${hue} ${s - Math.min(s - 5, d * 2.2)}% ${l + v * d * .45}%)`; brett.style.setProperty('--n', n);
        brett.innerHTML = Array.from({ length: n * n }, (_, i) => `<button type="button" aria-label="${T('Feld', 'Tile')} ${i + 1}" style="--f:${i === ziel ? b : a}"><span></span></button>`).join(''); groesse(); set('d', num(d, 1) + ' %'); fein = d; t0 = performance.now(); N.daten(feld, { zustand: z, ziel, nr }); 
      };
      const wahl = b => {
        if (z !== 'spiel') return; const i = [...brett.children].indexOf(b);
        if (i !== ziel) { fehl++; bis -= 3000; CK.sound('error'); b.style.visibility = 'hidden'; return; }
        const s = (performance.now() - t0) / 1000; zeiten.push(s); nr++; bis = Math.min(performance.now() + MAX, bis + K.plus * 1000 * Math.pow(.98, nr)); set('n', num(nr)); N.gut(Math.min(14, nr >> 1)); bau();
      };
      const schritt = () => { const rest = bis - performance.now(); set('t', num(Math.max(0, rest) / 1000, 1) + ' s'); balken.style.transform = `scaleX(${klemm(rest / MAX, 0, 1)})`; if (rest > 0) return; z = 'ende'; N.daten(feld, { zustand: z }); brett.children[ziel].classList.add('zeig'); CK.sound('error'); ctx.after(() => ctx.finish({ score: nr, note: T('Das umrandete Feld war das letzte gesuchte.', 'The outlined tile was the last one to find.'), facts: [[T('Kleinster Unterschied', 'Smallest difference'), num(fein, 1) + ' %'], [T('Zeit je Farbe', 'Time per shade'), zeiten.length ? num(zeiten.reduce((a, b) => a + b, 0) / zeiten.length, 1) + ' s' : '–'], [T('Fehlgriffe', 'Misses'), num(fehl)]] }), 1500); return false; };
      bau();
      N.los(ctx, feld, { icon: I_FARB, text: T('Tippe auf das Feld mit dem anderen Farbton.', 'Tap the tile with the different shade.'), fn() { z = 'spiel'; bis = performance.now() + MAX; bau(); ctx.frame(schritt); N.druck(ctx, brett, wahl); N.raster(ctx, brett, () => n); } });
    }
  });

  /* ================= Anagramm ================= */
  const I_ANAGRAMM = '<path d="M6 8h14v14H6zM28 8h14v14H28z"/><path d="M13 28l22 10M35 28L13 38"/><path d="M6 43h14M28 43h14"/>';
  CK.css(`
  .g-anagramm .nx-feld{display:flex;flex-direction:column;justify-content:center;min-height:380px;touch-action:manipulation}
  .g-anagramm .ziel{flex:46 1 0;display:flex;align-items:center;justify-content:center;gap:clamp(4px,1vw,12px);padding:10px 0;--t:clamp(5px,1vw,12px);--kr:clamp(6px,1vw,14px)}
  .g-anagramm .ziel i{flex:0 1 112px;aspect-ratio:.86;min-width:0;display:grid;place-items:center;font:900 clamp(28px,9vw,88px)/1 var(--display);font-style:normal;${MULDE};cursor:pointer}
  .g-anagramm .ziel .voll{${TASTE};${HEISS}}
  .g-anagramm .ziel .fest{--kc:#f1ebe3;--ks:#9d968e;--kg:transparent;color:#1b1a1c;cursor:default}
  .g-anagramm .ziel.gut .voll{--kc:var(--wt,var(--h4));--ks:var(--h5);color:#140806}
  .g-anagramm .holz{flex:54 1 0;width:100%;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:20px 10px;padding:8px 0 16px;max-width:min(100%,860px);margin:0 auto}
  .g-anagramm .holz button{--t:11px;--kr:12px;${TASTE};width:80px;height:78px;padding:0;font:800 44px/1 var(--display);cursor:pointer}
  @media(hover:hover){.g-anagramm .holz button:hover{${HOVER}}}
  .g-anagramm .holz button:active{${UNTEN}}
  .g-anagramm .holz button.weg{${UNTEN};--kc:#0d0c0e;--ks:#0d0c0e;color:#4a464a;pointer-events:none}
  @media(max-width:480px){.g-anagramm .holz{gap:16px 7px}.g-anagramm .holz button{--t:9px;width:58px;height:58px;font-size:32px}}
  @media(max-height:480px){.g-anagramm .ziel i{flex-basis:56px;font-size:34px}.g-anagramm .holz button{width:52px;height:48px;font-size:28px;--t:6px}}`);
  CK.game({
    id: 'anagramm', key: '', name: T('Anagramm', 'Anagram'), group: 'type', desc: T('Buchstaben zu Wörtern', 'Letters into words'), scoreLabel: T('Punkte aus 8 Wörtern', 'Points from 8 words'),
    how: T('Die Buchstaben sind vertauscht. Tippe das richtige Wort. Schnell gelöst gibt mehr Punkte, Tipps kosten welche.', 'The letters are scrambled. Type the right word. Solving fast gives more points, hints cost some.'),
    icon: I_ANAGRAMM, isNew: true, tags: ['wörter', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(860, 760, 640), unit: T('Punkte', 'points'), limit: [0, 1200],
    mount(ctx) {
      const K = { leicht: { s: ['leicht'], a: 4, b: 5, t: 25 }, mittel: { s: ['leicht', 'mittel'], a: 6, b: 7, t: 35 }, schwer: { s: ['mittel', 'schwer'], a: 8, b: 10, t: 50 } }[ctx.opts.stufe], ANZ = 8, sig = w => [...w].sort().join('');
      const alle = woerter(['leicht', 'mittel', 'schwer'], K.a, K.b), gleich = new Map(); for (const w of alle) { const s = sig(w); gleich.set(s, [...(gleich.get(s) || []), w]); }
      const liste = CK.shuffle(woerter(K.s, K.a, K.b).filter(w => new Set(w).size > 2)).slice(0, ANZ);
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="ziel" aria-live="polite"></div><div class="holz"></div></div><div class="nx-leiste"><button class="btn small" type="button" data-misch>${T('Mischen', 'Shuffle')}</button><button class="btn small" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn small" type="button" data-weiter>${T('Überspringen', 'Skip')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), ziel = $('.ziel', feld), holz = $('.holz', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx), glut = D.glut(ctx), kopf = D.kopf(ctx);
      let nr = 0, z = 'start', wort = '', gelegt = [], fest = 0, bis = 0, tipps = 0, tippsG = 0, punkte = 0, folge = 0, geloest = 0, schnell = 99, langes = '', fehl = 0;
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'spiel' ? wort : '', nr: nr + 1, punkte });
      const zeig = () => { ziel.innerHTML = [...wort].map((_, i) => gelegt[i] ? `<i class="voll${i < fest ? ' fest' : ''}">${gelegt[i].textContent}</i>` : '<i></i>').join(''); [...holz.children].forEach(b => b.classList.toggle('weg', gelegt.includes(b))); };
      const misch = () => { let l; const s = sig(wort), g = gleich.get(s) || [wort]; let v = 0; do l = CK.shuffle([...wort]); while (g.includes(l.join('')) && ++v < 50); return l; };
      const kacheln = () => { holz.innerHTML = misch().map(c => `<button type="button">${c}</button>`).join(''); };
      const bau = () => { wort = liste[nr]; gelegt = []; fest = 0; tipps = 0; ziel.classList.remove('gut'); kacheln(); set('n', `${nr + 1}/${ANZ}`); zeig(); bis = performance.now() + K.t * 1000; z = 'spiel'; melde(); };
      const weiter = ms => { z = 'pause'; melde(); ctx.after(() => { if (++nr >= ANZ) { z = 'ende'; nr = ANZ - 1; melde(); return ctx.finish({ score: punkte, facts: [[T('Gelöst', 'Solved'), `${geloest}/${ANZ}`], [T('Schnellstes Wort', 'Fastest word'), schnell < 99 ? num(schnell, 1) + ' s' : '–'], [T('Tipps', 'Hints'), num(tippsG)], [T('Falsche Versuche', 'Wrong tries'), num(fehl)], ...(langes ? [[T('Längstes Wort', 'Longest word'), langes]] : [])] }); } bau(); }, ms); };
      const aufgeben = () => { if (z !== 'spiel') return; folge = 0; set('k', 0); CK.sound('error'); ziel.innerHTML = [...wort].map(c => `<i class="voll fest">${c}</i>`).join(''); weiter(1500); };
      const pruef = () => {
        const w = gelegt.map(b => b.textContent).join(''); if (w !== wort && !(gleich.get(sig(wort)) || []).includes(w)) { fehl++; CK.sound('error'); z = 'pause'; ctx.after(() => { if (z !== 'pause') return; z = 'spiel'; gelegt = gelegt.slice(0, fest); zeig(); }, 380); return; }
        const rest = (bis - performance.now()) / 1000, s = K.t - rest; geloest++; folge++; schnell = Math.min(schnell, s); if (w.length > langes.length) langes = w; const p = Math.max(20, 100 + Math.round(50 * klemm((rest / K.t - .1) / .75, 0, 1)) - tipps * 20); punkte += p; set('p', num(punkte)); set('k', num(folge)); { const q = klemm((rest / K.t - .1) / .75, 0, 1); ziel.style.setProperty('--wt', CK.heatText(.35 + q * .65)); [...ziel.children].forEach(e => glut.an(e, .1 + q * .14)); } kopf('p', punkte / (nr + 1) * ANZ); ziel.classList.add('gut'); CK.sound('win'); weiter(950);
      };
      const lege = b => { if (z !== 'spiel' || !b || gelegt.includes(b)) return; gelegt.push(b); glut.an(b, .4); N.gut(gelegt.length); zeig(); if (gelegt.length === wort.length) pruef(); };
      const rueck = () => { if (z !== 'spiel' || gelegt.length <= fest) return; gelegt.pop(); CK.sound('tick'); zeig(); };
      const tipp = () => { if (z !== 'spiel') return; tipps++; tippsG++; fest = Math.min(wort.length, fest + 1); gelegt = []; for (let i = 0; i < fest; i++) gelegt.push([...holz.children].find(b => b.textContent === wort[i] && !gelegt.includes(b))); CK.sound('hit'); zeig(); if (gelegt.length === wort.length) pruef(); };
      const mische = () => { if (z !== 'spiel') return; const f = wort.slice(0, fest); kacheln(); gelegt = []; for (const c of f) gelegt.push([...holz.children].find(b => b.textContent === c && !gelegt.includes(b))); CK.sound('click'); zeig(); };
      N.los(ctx, feld, { icon: I_ANAGRAMM, zu: true, text: T('Tippe das Wort mit der Tastatur oder tippe die Buchstaben an.', 'Type the word on your keyboard or tap the letters.'), fn() {
        bau(); N.druck(ctx, holz, lege); ctx.on(ziel, 'pointerdown', e => { if (e.target.closest('.voll')) rueck(); });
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
  .g-blitzwort .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(20px,6vh,52px);padding:16px 8px;min-height:300px}
  .g-blitzwort .wort{--t:16px;--kr:20px;${TASTE};position:relative;display:grid;place-items:center;width:100%;max-width:980px;height:clamp(130px,29vh,250px);font:700 clamp(26px,8vw,92px)/1.2 var(--mono);text-align:center;white-space:nowrap}
  .g-blitzwort .wort.an{--w:var(--h3);${HEISS};transition:none}
  .g-blitzwort .ein{position:relative;display:flex;gap:clamp(3px,.7vw,9px);justify-content:center;width:100%;min-height:76px;--t:clamp(4px,.8vw,9px);--kr:clamp(5px,.8vw,10px)}
  .g-blitzwort .ein i{flex:0 1 66px;min-width:0;height:clamp(50px,9vh,74px);${MULDE};color:var(--ink);display:grid;place-items:center;font:800 clamp(24px,6.5vw,52px)/1 var(--display);font-style:normal}
  .g-blitzwort .ein .da{box-shadow:inset 0 3px 8px #000,inset 0 0 0 2px var(--h3)}.g-blitzwort .ein .voll,.g-blitzwort .ein .ok,.g-blitzwort .ein .nein{${TASTE}}
  .g-blitzwort .ein .ok{${HEISS};--kc:var(--wt,var(--h3));color:#140806}.g-blitzwort .ein .nein{color:var(--err);text-decoration:line-through;outline:2px solid var(--err);outline-offset:-2px;${UNTEN}}.g-blitzwort .ein .luecke{flex:0 0 12px;background:none;box-shadow:none}
  @media(max-height:480px){.g-blitzwort .wort{height:96px}}`);
  CK.game({
    id: 'blitzwort', key: '', name: T('Blitzwort', 'Flash Word'), group: 'type', desc: T('Sehen, merken, tippen', 'See, remember, type'), scoreLabel: T('Punkte aus 12 Wörtern', 'Points from 12 words'),
    how: T('Ein Wort erscheint für einen Augenblick. Tippe es aus dem Kopf. Die Zeiten werden kürzer und die Wörter länger.', 'A word appears for an instant. Type it from memory. The times get shorter and the words longer.'),
    icon: I_BLITZ, isNew: true, tags: ['wörter', 'gedächtnis'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(980, 920, 840), unit: T('Punkte', 'points'), limit: [0, 1300],
    mount(ctx) {
      const K = { leicht: { ms: [900, 500], l: [3, 7], s: ['leicht'] }, mittel: { ms: [480, 230], l: [4, 9], s: ['leicht', 'mittel'] }, schwer: { ms: [260, 110], l: [6, 11], s: ['mittel', 'schwer'] } }[ctx.opts.stufe], ANZ = 12, da = new Set();
      const plan = Array.from({ length: ANZ }, (_, i) => { const f = i / (ANZ - 1), l = Math.round(K.l[0] + (K.l[1] - K.l[0]) * f), zwei = i % 4 === 3 && i > 3, nimm = n => { let p = woerter(K.s, n, n).filter(w => !da.has(w)), d = 1; while (!p.length && d < 9) { p = woerter(['leicht', 'mittel', 'schwer'], n - d, n + d).filter(w => !da.has(w)); d++; } const w = CK.pick(p); da.add(w); return w; }; return { w: zwei ? nimm(4) + ' ' + nimm(Math.max(4, l - 4)) : nimm(l), ms: (K.ms[0] + (K.ms[1] - K.ms[0]) * f) * (zwei ? 1.5 : 1) }; });
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('fehlerfrei in Folge', 'perfect in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="wort" aria-live="off"></div><div class="ein"></div></div>`;
      const feld = $('.nx-feld', ctx.el), wort = $('.wort', feld), ein = $('.ein', feld), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx), glut = D.glut(ctx, { kalt: .93 }), kopf = D.kopf(ctx);
      let nr = 0, z = 'start', soll = '', ist = '', bis = 0, frist = 1, punkte = 0, folge = 0, maxF = 0, perfekt = 0, zeichen = 0, richtig = 0, kurz = 9999, t0 = 0, tippMs = 0;
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'tippen' ? soll : '', nr: nr + 1, punkte });
      const felder = p => { let k = 0; const aktiv = ist.length; ein.innerHTML = [...soll].map(c => { if (c === ' ') return '<i class="luecke"></i>'; const i = k++, e = ist[i]; return `<i class="${p ? (e && glatt(e) === glatt(c) ? 'ok' : 'nein') : e ? 'voll' : i === aktiv && z === 'tippen' ? 'da' : ''}">${e || ''}</i>`; }).join(''); };
      const blitz = () => {
        const p = plan[nr]; soll = p.w; ist = ''; z = 'bereit'; set('n', `${nr + 1}/${ANZ}`); wort.textContent = ''; balken.style.transform = 'scaleX(1)'; felder(); melde();
        ctx.after(() => {
          z = 'blitz'; melde(); wort.classList.add('an'); wort.textContent = soll; N.puff(.12, .3, 2600);
          ctx.after(() => { /* das Wort verglüht: der Fleck deckt den Nachglanz im Auge ab */ { const b = wort.getBoundingClientRect(), k = Math.max(2, Math.round(b.width / 60)); for (let i = 0; i < k; i++) glut.an([b.left + b.width * (i + .5) / k, b.top + b.height / 2], .5, 42); } wort.textContent = [...soll].map(c => c === ' ' ? ' ' : '#').join(''); wort.classList.remove('an'); z = 'tippen'; frist = 3500 + soll.length * 550; t0 = performance.now(); bis = t0 + frist; felder(); melde(); ctx.after(() => { if (z === 'tippen') wort.textContent = ''; }, 160); }, p.ms);
        }, 700 + Math.random() * 500);
      };
      const ab = () => {
        if (z !== 'tippen') return; z = 'pause'; const s = soll.replace(' ', ''), gut = [...s].filter((c, i) => ist[i] && glatt(ist[i]) === glatt(c)).length, ganz = gut === s.length, r = klemm((bis - performance.now()) / frist, 0, 1); zeichen += s.length; richtig += gut; tippMs += performance.now() - t0; let p;
        if (ganz) { perfekt++; folge++; maxF = Math.max(maxF, folge); kurz = Math.min(kurz, plan[nr].ms); p = 80 + Math.round(r / .75 * 20 > 20 ? 20 : r / .75 * 20); CK.sound('win'); ein.style.setProperty('--wt', CK.heatText(.4 + r * .8)); glut.an(ein, .16 + r * .2, 90); } else { folge = 0; p = Math.round(gut / s.length * 45); CK.sound('error'); }
        punkte += p; set('p', num(punkte)); kopf('p', punkte / (nr + 1) * ANZ); set('k', num(folge)); felder(true); wort.textContent = ganz ? '+' + p : soll; melde();
        ctx.after(() => { if (++nr >= ANZ) { nr = ANZ - 1; z = 'ende'; melde(); return ctx.finish({ score: punkte, note: perfekt === ANZ ? T('Alle zwölf Wörter ohne Fehler.', 'All twelve words without a mistake.') : '', facts: [[T('Fehlerfrei', 'Perfect'), `${perfekt}/${ANZ}`], [T('Richtige Zeichen', 'Correct letters'), num(richtig / zeichen * 100) + ' %'], [T('Beste Folge', 'Best streak'), num(maxF)], [T('Kürzeste Anzeige gelesen', 'Shortest display read'), kurz < 9999 ? num(kurz) + ' ms' : '–'], [T('Tempo', 'Speed'), num(zeichen / (tippMs / 1000), 1) + T(' Zeichen/s', ' letters/s')]] }); } blitz(); }, ganz ? 750 : 1500);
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
