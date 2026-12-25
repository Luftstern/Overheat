/* Neue Spiele 4: Kopfrechnen, Farbton, Anagramm, Blitzwort. Braucht CK.neu aus neu-1.js und neu-3.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm, plus, tafel } = N, fuenf = (ctx, n) => { if (n && n % 5 === 0) CK.fx.pop($('[data-k]', ctx.el), 3); };
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  const GROSS = s => s.toLocaleUpperCase('de-DE');
  // Wörter der aktuellen Sprache nach Länge, ohne ß (hat keinen Großbuchstaben auf jeder Tastatur).
  const woerter = (stufen, a, b) => { const L = CK.wordLevels[CK.lang] || CK.wordLevels.de; return [...new Set(stufen.flatMap(s => L[s] || []))].filter(w => w.length >= a && w.length <= b && /^\p{L}+$/u.test(w) && !w.includes('ß')).map(GROSS); };

  /* ================= Kopfrechnen ================= */
  const I_RECHNEN = '<path d="M6 24h36M24 6v36M10 14h9M14.500 9.500v9M29 14h9M11 30l7 7M18 30l-7 7M29 33.500h9"/><circle cx="33.500" cy="29.500" r="1" fill="currentColor"/><circle cx="33.500" cy="37.500" r="1" fill="currentColor"/>';
  CK.css(`
  .g-rechnen .nx-feld{display:flex;align-items:stretch;min-height:340px;--auf:clamp(64px,min(15vw,18vh),260px)}
  .g-rechnen .links{flex:1;position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.8vh,32px);padding:10px 20px 10px var(--pad)}
  .g-rechnen .letzt{margin:0;min-height:1.3em;font:italic 800 clamp(18px,1.9vw,26px)/1.3 var(--ui);font-variant-numeric:tabular-nums}.g-rechnen .letzt.x{padding:0 .7em;background:var(--dunkel);color:#fff;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
  .g-rechnen .aufg{display:contents;color:var(--ink);font:italic 900 var(--auf)/.95 var(--ui)}
  .g-rechnen .aufg span{font-size:min(var(--auf),calc(var(--br,60vw)/var(--len,6)*1.5));font-stretch:104%;letter-spacing:-.05em;white-space:nowrap;font-variant-numeric:tabular-nums}
  .g-rechnen .aufg b{position:relative;isolation:isolate;display:grid;place-items:center;min-width:2.5em;height:1.18em;padding:0 .4em .03em;color:#fff;font-size:var(--auf);line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
  .g-rechnen .aufg b::before{content:"";position:absolute;z-index:-1;inset:0;background:var(--dunkel);transform:skewX(var(--s))}
  /* Vor der ersten Ziffer steht ein Fragezeichen auf einem Strich: hier kommt die Antwort hin */
  .g-rechnen .aufg b:empty::after{content:"?";font-weight:900;color:color-mix(in srgb,var(--acc),#fff 45%);line-height:1}.g-rechnen .aufg b.nein:empty::after{color:#120A08}
  .g-rechnen .aufg b.gut{position:absolute;z-index:3;color:var(--acci);pointer-events:none}.g-rechnen .aufg b.gut::before{background:var(--acc)}
  .g-rechnen .aufg b.nein::before{background:var(--b1)}.g-rechnen .aufg b.nein{color:#120A08}
  .g-rechnen .serie{display:flex;align-items:flex-end;gap:5px;width:min(100%,640px);height:clamp(30px,6vh,70px);transform:skewX(var(--s))}
  .g-rechnen .serie i{flex:1;height:calc(28% + var(--i)*8%);background:var(--deep)}.g-rechnen .serie .ok{background:var(--acc)}
  .g-rechnen .pad10{position:relative;isolation:isolate;flex:none;align-self:stretch;display:grid;grid-template:repeat(4,1fr)/repeat(3,1fr);gap:6px;width:clamp(300px,31vw,560px);padding:18px var(--pad) 18px 44px}
  .g-rechnen .pad10::before{content:"";position:absolute;z-index:-1;inset:-20px -80px -20px 0;background:var(--dunkel);transform:skewX(var(--s))}
  .g-rechnen .pad10 button{min-height:52px;padding:0;border:0;background:#ffffff24;color:#fff;font:italic 900 clamp(24px,min(3vw,6vh),50px)/1 var(--ui);font-variant-numeric:tabular-nums;touch-action:manipulation;cursor:pointer}
  .g-rechnen .pad10 .neben{background:none;font-size:clamp(15px,1.3vw,19px);font-weight:800}
  .g-rechnen .pad10 button:focus-visible{outline:4px solid #fff;outline-offset:-4px}
  @media(hover:hover){.g-rechnen .pad10 button:hover{background:#ffffff40}}
  .g-rechnen .pad10 button:is(:active,.down){background:var(--acc);color:var(--acci);scale:.93}
  @media(max-width:760px) and (min-height:481px),(max-width:900px) and (orientation:portrait){.g-rechnen .nx-feld{flex:1 0 auto;flex-direction:column;--auf:clamp(48px,min(23vw,10vh),170px)}.g-rechnen .links{flex:1 0 auto;padding:8px 16px;gap:8px;--br:94vw}.g-rechnen .serie{height:30px}.g-rechnen .pad10{width:100%;padding:24px 16px 10px}body:not(.playing) .g-rechnen .pad10{padding-block:18px 4px}body:not(.playing) .g-rechnen .pad10 button{min-height:36px}.g-rechnen .pad10 button{min-height:46px}.g-rechnen .pad10::before{inset:10px -20px -20px;transform:skewY(-2deg)}}
  @media(max-height:480px) and (orientation:landscape){.stage .g-rechnen .nx-feld{min-height:250px!important}.g-rechnen .nx-feld{--auf:min(12vw,20vh)}.stage .g-rechnen .aufg{font-size:var(--auf)}.g-rechnen .serie{height:22px}.g-rechnen .links{gap:8px;padding-block:4px}.stage .g-rechnen .pad10{padding:8px var(--pad) 8px 30px;gap:4px}.stage .g-rechnen .pad10 button{height:auto;min-height:44px}}`);
  CK.game({
    id: 'rechnen', key: '', name: T('Kopfrechnen', 'Mental Maths'), group: 'mind', desc: T('40 Sekunden rechnen', '40 seconds of sums'), scoreLabel: T('Punkte', 'Points'),
    how: T('Rechne, so viel du in 40 Sekunden schaffst. Die Aufgaben werden schwerer und bringen mehr. Ein Fehler kostet zwei Sekunden.', 'Solve as many as you can in 40 seconds. The tasks get harder and worth more. A mistake costs two seconds.'),
    icon: I_RECHNEN, isNew: true, quick: true, tags: ['zahlen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(400, 360, 300), unit: T('Punkte', 'points'),
    mount(ctx) {
      const stufe = ctx.opts.stufe, MS = 40000, r = CK.rnd;
      const PLUS = m => { const a = r(2, m), b = r(2, m); return [`${a} + ${b}`, a + b]; }, MINUS = m => { const b = r(2, m), c = r(1, m); return [`${b + c} − ${b}`, c]; }, MAL = (a, b) => { const x = r(2, a), y = r(3, b); return CK.rand() < .5 ? [`${x} × ${y}`, x * y] : [`${y} × ${x}`, x * y]; }, DURCH = (a, b) => { const x = r(2, a), y = r(2, b); return [`${x * y} ÷ ${x}`, y]; }, DREI = m => { const a = r(3, m), b = r(3, m), c = r(2, Math.min(a + b - 1, m)); return [`${a} + ${b} − ${c}`, a + b - c]; }, PUNKTSTRICH = () => { const a = r(2, 9), b = r(3, 9), c = r(2, 20); return CK.rand() < .5 ? [`${a} × ${b} + ${c}`, a * b + c] : [`${c} + ${a} × ${b}`, a * b + c]; }, QUAD = () => { const a = r(6, 15); return [`${a}²`, a * a]; };
      const REIHEN = { leicht: [[() => PLUS(9)], [() => PLUS(10), () => MINUS(9)], [() => PLUS(15), () => MINUS(12)], [() => PLUS(20), () => MINUS(20), () => MAL(5, 5)]], mittel: [[() => PLUS(15), () => MINUS(12)], [() => PLUS(30), () => MINUS(25), () => MAL(6, 9)], [() => MAL(9, 9), () => DURCH(6, 9), () => PLUS(50)], [() => MAL(9, 12), () => DURCH(9, 9), () => DREI(30), () => MINUS(60)]], schwer: [[() => MAL(9, 9), () => PLUS(60), () => MINUS(50)], [() => DURCH(9, 12), () => MAL(9, 13), () => DREI(40)], [() => PUNKTSTRICH(), () => QUAD(), () => MINUS(95), () => DURCH(12, 12)], [() => PUNKTSTRICH(), () => MAL(12, 19), () => DREI(90), () => QUAD()]] }[stufe];
      ctx.el.innerHTML = N.hud([['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')], ['t', num(40, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="links"><div class="aufg" aria-live="polite"><span>7 + 5</span><b></b></div><p class="letzt"></p><div class="serie" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></div><div class="pad10">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button type="button" data-z="${x}">${x}</button>`).join('')}<button type="button" class="neben" data-z="C">${T('Löschen', 'Delete')}</button><button type="button" data-z="0">0</button><button type="button" class="neben" data-z="W">${T('Weiter', 'Skip')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), auf = $('.aufg span', feld), aus = $('.aufg b', feld), letzt = $('.letzt', feld), serie = [...$('.serie', feld).children], balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let z = 'start', bis = 0, a = null, ein = '', punkte = 0, folge = 0, maxF = 0, richtig = 0, falsch = 0, t0 = 0, zeiten = [], schwerste = ['', 0], vor = ''; const tief = {}, offen = new Map(), merk = x => { const l = offen.get(a[0]) || [a[1], []]; l[1].push(x); offen.set(a[0], l); }, sag = (t, x) => { letzt.textContent = t; letzt.classList.toggle('x', !!x); };
      const melde = () => N.daten(feld, { zustand: z, loesung: a ? a[1] : '', nr: richtig, punkte });
      const reihe = () => serie.forEach((e, i) => { const an = i < folge; if (an && !e.className) N.anim(ctx, e, [{ transform: 'scaleY(.2)', transformOrigin: '0 100%' }, { transform: 'scaleY(1.35)', transformOrigin: '0 100%' }, { transform: 'none', transformOrigin: '0 100%' }], 220); e.className = an ? 'ok' : ''; });
      const neu = () => { const s = Math.min(REIHEN.length - 1, Math.floor(richtig / 5)); do a = CK.pick(REIHEN[s])(); while (a[0] === vor); vor = a[0]; a.s = s; ein = ''; auf.textContent = a[0]; auf.style.setProperty('--len', a[0].length); aus.textContent = ''; t0 = performance.now(); melde(); N.anim(ctx, auf, [{ translate: '0 45%', scale: .86 }, { translate: '0 0', scale: 1 }], 130); };
      const daneben = () => { const kurz = ein.length < String(a[1]).length; merk(kurz ? T('übersprungen', 'skipped') : ein); if (kurz) sag(`${a[0]} = ${a[1]}`); else sag(T(`${ein} ist falsch`, `${ein} is wrong`), true); plus(ctx, 't', '−2 s', true); folge = 0; reihe(); aus.classList.add('nein'); ctx.after(() => aus.classList.remove('nein'), 260); N.anim(ctx, aus, [{ translate: '0 0' }, { translate: '-22px 0' }, { translate: '18px 0' }, { translate: '-9px 0' }, { translate: '0 0' }], 240); CK.fx.stoss($('[data-t]', ctx.el), .2); falsch++; bis -= 2000; set('k', 0); CK.sound('error'); ein = ''; aus.textContent = ''; };
      // Die gelöste Antwort knallt in Akzent und fliegt weg, darunter steht schon die nächste Aufgabe
      const treffer = () => {
        if (ctx.reduced) return; const g = aus.cloneNode(true); g.setAttribute('aria-hidden', 'true'); g.className = 'gut'; g.style.left = aus.offsetLeft + 'px'; g.style.top = aus.offsetTop + 'px'; g.style.width = aus.offsetWidth + 'px'; aus.after(g);
        g.animate([{ scale: 1.16, opacity: 1 }, { scale: 1, opacity: 1, offset: .4 }, { translate: '0 -40%', scale: .8, opacity: 0 }], { duration: 300, easing: 'ease-in' }); ctx.after(() => g.remove(), 290); CK.fx.mitte(aus, { n: Math.min(26, 8 + folge * 2), kraft: Math.min(1.7, .9 + folge * .08) });
      };
      const taste = c => {
        if (z !== 'spiel') return; { const b = $(`.pad10 [data-z="${c}"]`, feld); b.classList.add('down'); clearTimeout(tief[c]); tief[c] = ctx.after(() => b.classList.remove('down'), 90); } if (c === 'C') { ein = ein.slice(0, -1); aus.textContent = ein; return; } if (c === 'W') { daneben(); return neu(); }
        ein += c; aus.textContent = ein; N.anim(ctx, aus, [{ scale: 1.06 }, { scale: 1 }], 90); const l = String(a[1]); if (ein === l) { const s = (performance.now() - t0) / 1000; zeiten.push(s); if (s > schwerste[1]) schwerste = [a[0], s]; richtig++; folge++; maxF = Math.max(maxF, folge); const p = 10 + a.s * 6 + Math.min(10, folge - 1); punkte += p; set('p', num(punkte)); set('k', num(folge)); plus(ctx, 'p', '+' + p); fuenf(ctx, folge); sag(`${a[0]} = ${a[1]}`); N.gut(folge); reihe(); treffer(); return neu(); }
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
  /* Der Grund um die Prüffarben ist in jeder Palette dasselbe neutrale Dunkel, damit nichts den Farbton verschiebt. Bewegt wird nur die Größe, nie die Farbe. */
  .g-farbton .nx-feld{isolation:isolate;overflow:visible}
  .g-farbton .nx-feld::before{content:"";position:absolute;z-index:-1;inset:0;background:#191919}
  .g-farbton .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-farbton .nx-brett button{display:block;width:var(--z);height:var(--z)}
  .g-farbton .nx-brett span{background:var(--f)}
  .g-farbton .nx-brett button:active span{scale:.94}
  .g-farbton .nx-brett button:focus-visible{outline-color:#fff}
  .g-farbton .nx-brett .zeig{z-index:4}.g-farbton .nx-brett .zeig span{outline:8px solid #fff;outline-offset:3px}
  .g-farbton .spur{display:flex;gap:5px;align-items:stretch;height:26px;transform:skewX(var(--s))}.g-farbton .spur i{flex:1;background:var(--f,var(--deep))}
  .g-farbton .nx-re>div{flex:1}.nx-paar{display:flex;width:112px;height:28px;transform:skewX(var(--s));margin-left:4px}.nx-paar i{flex:1}
  @media(min-width:900px) and (min-height:481px),(max-height:480px) and (orientation:landscape){.g-farbton .nx-feld::before{inset:-40px calc(var(--seite) - 26px) -40px calc(var(--seite) - 30px);transform:skewX(var(--s))}.g-farbton .nx-re>div{flex:none}.g-farbton .nx-was{margin-left:18px}.g-farbton .spur{flex-direction:column-reverse;height:min(46vh,420px);gap:6px;margin:0 -20px 0 12px;transform:none}.g-farbton .spur i{clip-path:polygon(8px 0,100% 0,100% 100%,0 100%)}.g-farbton .nx-re{padding-left:56px}}`);
  CK.game({
    id: 'farbton', key: '', name: T('Farbton', 'Odd Shade'), group: 'mind', desc: T('Ein Feld ist anders', 'One tile is different'), scoreLabel: T('Gefundene Farben', 'Shades found'),
    how: T('Ein Feld hat einen etwas anderen Farbton. Finde es. Jeder Treffer gibt etwas Zeit zurück, jeder Fehlgriff kostet drei Sekunden.', 'One tile has a slightly different shade. Find it. Each hit gives back a little time, each miss costs three seconds.'),
    icon: I_FARB, isNew: true, quick: true, tags: ['augen', 'tempo'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(26, 21, 16), format: v => num(v) + ' ' + (v === 1 ? T('Farbe', 'shade') : T('Farben', 'shades')),
    mount(ctx) {
      const K = { leicht: { d0: 24, d1: 6, q: .93, t: 22, plus: .7 }, mittel: { d0: 18, d1: 4, q: .9, t: 20, plus: .6 }, schwer: { d0: 12, d1: 3, q: .88, t: 18, plus: .5 } }[ctx.opts.stufe], MAX = K.t * 1000;
      ctx.el.innerHTML = N.seite([['n', 0, T('gefunden', 'found')], ['k', 0, T('in Folge', 'in a row')], ['d', '–', T('Unterschied', 'Difference')], ['t', num(K.t, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Farbfelder', 'Colour tiles')}"></div></div><div class="nx-re" aria-hidden="true"><div><p class="nx-was">${T('Letzte Treffer', 'Latest hits')}</p><div class="spur">${'<i></i>'.repeat(8)}</div></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), balken = $('.nx-zeit i', ctx.el), spur = [...$('.spur', ctx.el).children], set = N.gross(ctx); let farbe = '', n = 2, z = 'start', nr = 0, ziel = 0, bis = 0, t0 = 0, fehl = 0, zeiten = [], fein = 99, alt = -90, folge = 0, maxF = 0, paar = null; const schwer = [];
      const groesse = () => brett.style.setProperty('--z', Math.floor(Math.min((N.platz(feld)[0] - 28) / n, (N.platz(feld)[1] - 28) / n, 1000 / n)) + 'px'); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      const bau = () => {
        n = Math.min(6, 2 + Math.floor((nr + 1) / 3)); let hue; do hue = CK.rnd(0, 359); while (Math.abs(hue - alt) < 50); alt = hue; const s = CK.rnd(55, 80), l = CK.rnd(46, 62), d = Math.max(K.d1, K.d0 * Math.pow(K.q, nr)), art = CK.rand() < .7, v = CK.rand() < .5 ? -1 : 1; ziel = CK.rnd(0, n * n - 1);
        const a = `hsl(${hue} ${s}% ${l}%)`, b = art ? `hsl(${hue} ${s}% ${l + v * d}%)` : `hsl(${hue} ${s - Math.min(s - 5, d * 2.2)}% ${l + v * d * .45}%)`; brett.style.setProperty('--n', n);
        brett.innerHTML = Array.from({ length: n * n }, (_, i) => `<button type="button" aria-label="${T('Feld', 'Tile')} ${i + 1}" style="--f:${i === ziel ? b : a}"><span></span></button>`).join(''); groesse(); farbe = a; set('d', num(d, 1) + ' %'); fein = d; paar = { a, b, d, f: 0 }; t0 = performance.now(); N.daten(feld, { zustand: z, ziel, nr }); 
      };
      const wahl = b => {
        if (z !== 'spiel' || b.dataset.weg) return; const i = [...brett.children].indexOf(b);
        if (i !== ziel) { fehl++; bis -= 3000; if (!paar.f++) schwer.push(paar); folge = 0; set('k', 0); plus(ctx, 't', '−3 s', true); CK.sound('error'); b.dataset.weg = 1; b.style.opacity = 0; CK.fx.mitte(b, { n: 8, kraft: .6, farben: ['#8a8a8a', '#ffffff'] }); CK.fx.stoss($('[data-t]', ctx.el), .25); N.anim(ctx, brett, [{ translate: '0 0' }, { translate: '-10px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 180); b.setAttribute('aria-disabled', 'true'); return; } // nur durchsichtig, damit die Pfeiltasten weiter darüber kommen
        const s = (performance.now() - t0) / 1000; zeiten.push(s); nr++; const vor = bis; bis = Math.min(performance.now() + MAX, bis + K.plus * 1000 * Math.pow(.98, nr)); if (bis - vor >= 50) plus(ctx, 't', `+${num((bis - vor) / 1000, 1)} s`); set('n', num(nr)); folge++; maxF = Math.max(maxF, folge); set('k', num(folge)); fuenf(ctx, folge); N.gut(Math.min(14, nr >> 1)); CK.fx.mitte(b, { n: Math.min(22, 10 + (nr >> 1)), farben: [farbe, '#ffffff'] }); const e = spur[(nr - 1) % spur.length]; e.style.setProperty('--f', farbe); N.anim(ctx, e, [{ scale: '1.25 1.6' }, { scale: 1 }], 200); const x0 = i % n, y0 = Math.floor(i / n), n0 = n; bau();
        [...brett.children].forEach((x, k) => N.anim(ctx, x.firstChild, [{ scale: .55 }, { scale: 1 }], 130, { delay: Math.min(70, Math.hypot((k % n) / n - x0 / n0, Math.floor(k / n) / n - y0 / n0) * 70), fill: 'backwards' }));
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
  .g-anagramm .nx-feld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(18px,4.4vh,60px);padding:14px var(--pad) 18px;min-height:300px;touch-action:manipulation;isolation:isolate;--k:min(calc((100vw - 2*var(--pad))/var(--n) - 10px),20vh,190px)}
  .g-anagramm .nx-feld::before{content:"";position:absolute;z-index:-1;inset:0 -10% 50%;background:var(--deep);transform:skewY(-2deg)}
  .g-anagramm .ziel{display:flex;justify-content:center;gap:clamp(4px,.7vw,10px);width:100%}
  .g-anagramm .ziel i{flex:none;width:var(--k);height:var(--k);display:grid;place-items:center;background:var(--bg);box-shadow:inset 0 calc(var(--k)*-.1) 0 var(--dunkel);color:var(--ink);font:italic 900 calc(var(--k)*.68)/1 var(--ui);cursor:pointer}
  .g-anagramm .ziel .voll{background:var(--zwei);color:var(--bi);box-shadow:calc(var(--k)*-.06) calc(var(--k)*.07) 0 var(--dunkel)}
  .g-anagramm .ziel .fest{background:var(--dunkel);color:#fff;box-shadow:none;cursor:default}
  .g-anagramm .ziel.gut .voll{background:var(--acc);color:var(--acci)}
  .g-anagramm .ziel.nein .voll{background:var(--dunkel);color:#fff;text-decoration:line-through;text-decoration-thickness:.09em}
  .g-anagramm .holz{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;--h:clamp(54px,min(calc((100vw - 2*var(--pad))/var(--n) - 12px),13.5vh),130px)}
  .g-anagramm .holz button{width:var(--h);height:var(--h);padding:0;border:0;background:var(--zwei);color:var(--bi);box-shadow:calc(var(--h)*-.07) calc(var(--h)*.08) 0 var(--dunkel);font:italic 900 calc(var(--h)*.62)/1 var(--ui);cursor:pointer;rotate:var(--d,0deg);transition:rotate .1s,translate .1s}
  @media(hover:hover){.g-anagramm .holz button:hover{translate:0 -6px;rotate:0deg}}
  .g-anagramm .holz button:focus-visible{outline:4px solid var(--ink);outline-offset:3px}
  .g-anagramm .holz button.weg{background:none;box-shadow:inset 0 0 0 4px var(--deep);color:var(--deep);pointer-events:none}
  .g-anagramm .nx-reihe{width:min(100%,560px)}.g-anagramm .nx-reihe i{height:clamp(14px,2.6vh,24px)}.g-anagramm .nx-reihe :is(.nein,:not([class]),[class=""]){background:var(--bg)}
  .g-anagramm .nx-leiste{flex:none;gap:4px;padding:8px calc(var(--pad) - 6px);background:var(--dunkel)}.g-anagramm .nx-leiste .btn{flex:0 1 260px;background:#ffffff24;color:#fff}.g-anagramm .nx-leiste .btn:hover{background:var(--acc);color:var(--acci)}
  @media(max-width:480px){.g-anagramm .nx-leiste .btn{flex:1 1 auto;padding-inline:8px;font-size:16px;font-stretch:88%}}
  @media(max-height:480px){.stage .g-anagramm.root:has(>.nx-leiste) .nx-feld{min-height:190px!important}.g-anagramm .nx-feld{min-height:190px;gap:12px;padding-block:8px;--k:min(calc((100vw - 2*var(--pad))/var(--n) - 8px),19vh)}.g-anagramm .holz{--h:48px;gap:8px}.g-anagramm .nx-reihe{display:none}.g-anagramm .nx-leiste{padding-block:3px}.g-anagramm .nx-leiste .btn{min-height:44px}}`);
  CK.game({
    id: 'anagramm', key: '', name: T('Anagramm', 'Anagram'), group: 'type', desc: T('Buchstaben zu Wörtern', 'Letters into words'), scoreLabel: T('Punkte aus 8 Wörtern', 'Points from 8 words'),
    how: T('Die Buchstaben sind vertauscht. Tippe das richtige Wort. Schnell gelöst gibt mehr Punkte, Tipps kosten welche.', 'The letters are scrambled. Type the right word. Solving fast gives more points, hints cost some.'),
    icon: I_ANAGRAMM, isNew: true, tags: ['wörter', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(860, 760, 640), unit: T('Punkte', 'points'), limit: [0, 1200],
    mount(ctx) {
      const K = { leicht: { s: ['leicht'], a: 4, b: 5, t: 25 }, mittel: { s: ['leicht', 'mittel'], a: 6, b: 7, t: 35 }, schwer: { s: ['mittel', 'schwer'], a: 8, b: 10, t: 50 } }[ctx.opts.stufe], ANZ = 8, sig = w => [...w].sort().join('');
      const alle = woerter(['leicht', 'mittel', 'schwer'], K.a, K.b), gleich = new Map(); for (const w of alle) { const s = sig(w); gleich.set(s, [...(gleich.get(s) || []), w]); }
      const liste = CK.shuffle(woerter(K.s, K.a, K.b).filter(w => new Set(w).size > 2)).slice(0, ANZ);
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('in Folge', 'in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld" style="--n:${K.b}"><div class="nx-reihe" aria-hidden="true"></div><div class="ziel" aria-live="polite"></div><div class="holz"></div></div><div class="nx-leiste"><button class="btn" type="button" data-misch>${T('Mischen', 'Shuffle')}</button><button class="btn" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn" type="button" data-weiter>${T('Überspringen', 'Skip')}</button></div>`;
      const feld = $('.nx-feld', ctx.el), ziel = $('.ziel', feld), holz = $('.holz', feld), reihe = $('.nx-reihe', feld), erg = [], zeigReihe = () => N.reihe(reihe, ANZ, i => erg[i] || (i === nr ? 'da' : '')), balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let nr = 0, z = 'start', wort = '', gelegt = [], fest = 0, bis = 0, tipps = 0, tippsG = 0, punkte = 0, folge = 0, geloest = 0, schnell = 99, langes = '', fehl = 0; const tab = [];
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'spiel' ? wort : '', nr: nr + 1, punkte });
      const zeig = () => { ziel.innerHTML = [...wort].map((_, i) => gelegt[i] ? `<i class="voll${i < fest ? ' fest' : ''}">${gelegt[i].textContent}</i>` : '<i></i>').join(''); [...holz.children].forEach(b => b.classList.toggle('weg', gelegt.includes(b))); };
      const misch = () => { let l; const s = sig(wort), g = gleich.get(s) || [wort]; let v = 0; do l = CK.shuffle([...wort]); while (g.includes(l.join('')) && ++v < 50); return l; };
      const kacheln = () => { holz.innerHTML = misch().map((c, i) => `<button type="button" style="--d:${(i * 37 % 7 - 3) * 1.5}deg">${c}</button>`).join(''); [...holz.children].forEach((b, i) => N.anim(ctx, b, [{ scale: 0, rotate: `${i % 2 ? 40 : -40}deg` }, { scale: 1.1, offset: .7 }, { scale: 1 }], 200, { delay: i * 24, fill: 'backwards' })); };
      const bau = () => { wort = liste[nr]; feld.style.setProperty('--n', Math.max(5, wort.length)); zeigReihe(); gelegt = []; fest = 0; tipps = 0; ziel.classList.remove('gut'); kacheln(); set('n', `${nr + 1}/${ANZ}`); zeig(); bis = performance.now() + K.t * 1000; z = 'spiel'; melde(); };
      const weiter = ms => { z = 'pause'; melde(); ctx.after(() => { if (++nr >= ANZ) { z = 'ende'; nr = ANZ - 1; melde(); return ctx.finish({ score: punkte, extra: tafel(T('Deine Wörter', 'Your words'), [T('Wort', 'Word'), T('Zeit', 'Time'), T('Punkte', 'Points')], tab), facts: [[T('Gelöst', 'Solved'), `${geloest}/${ANZ}`], [T('Schnellstes Wort', 'Fastest word'), schnell < 99 ? num(schnell, 1) + ' s' : '–'], [T('Tipps', 'Hints'), num(tippsG)], [T('Falsche Versuche', 'Wrong tries'), num(fehl)], ...(langes ? [[T('Längstes Wort', 'Longest word'), langes]] : [])] }); } bau(); }, ms); };
      const aufgeben = () => { if (z !== 'spiel') return; folge = 0; set('k', 0); CK.sound('error'); erg[nr] = 'nein'; tab.push([wort, T('nicht gelöst', 'not solved'), '0']); zeigReihe(); ziel.innerHTML = [...wort].map(c => `<i class="voll fest">${c}</i>`).join(''); [...ziel.children].forEach((e, i) => N.anim(ctx, e, [{ transform: 'rotateX(90deg)' }, { transform: 'none' }], 180, { delay: i * 50, fill: 'backwards' })); weiter(1500); };
      const pruef = () => {
        const w = gelegt.map(b => b.textContent).join(''); if (w !== wort && !(gleich.get(sig(wort)) || []).includes(w)) { fehl++; CK.sound('error'); z = 'pause'; ziel.classList.add('nein'); N.anim(ctx, ziel, [{ translate: '0 0' }, { translate: '-24px 0' }, { translate: '18px 0' }, { translate: '-9px 0' }, { translate: '0 0' }], 300); ctx.after(() => { ziel.classList.remove('nein'); if (z !== 'pause') return; z = 'spiel'; gelegt = gelegt.slice(0, fest); zeig(); }, 380); return; }
        const rest = (bis - performance.now()) / 1000, s = K.t - rest; geloest++; folge++; schnell = Math.min(schnell, s); if (w.length > langes.length) langes = w; const p = Math.max(20, 100 + Math.round(50 * klemm((rest / K.t - .1) / .75, 0, 1)) - tipps * 20); punkte += p; set('p', num(punkte)); set('k', num(folge)); ziel.classList.add('gut'); erg[nr] = 'ok'; tab.push([w, num(s, 1) + ' s', num(p)]); plus(ctx, 'p', '+' + p); fuenf(ctx, folge); zeigReihe(); CK.fx.stoss($('[data-k]', ctx.el), .35); [...ziel.children].forEach((e, i) => { N.anim(ctx, e, [{ translate: '0 0', scale: 1 }, { translate: '0 -32%', scale: 1.12 }, { translate: '0 0', scale: 1 }], 300, { delay: 120 + i * 45 }); ctx.after(() => CK.fx.mitte(e, { n: 5 }), 180 + i * 45); }); CK.sound('win'); weiter(950);
      };
      const lege = b => { if (z !== 'spiel' || !b || gelegt.includes(b)) return; const v = b.getBoundingClientRect(); gelegt.push(b); N.gut(gelegt.length); zeig(); const e = ziel.children[gelegt.length - 1], n = e.getBoundingClientRect(); N.anim(ctx, e, [{ translate: `${v.left + v.width / 2 - n.left - n.width / 2}px ${v.top + v.height / 2 - n.top - n.height / 2}px`, scale: .8, rotate: '-9deg' }, { translate: '0 0', scale: 1.08, rotate: '2deg', offset: .75 }, { translate: '0 0', scale: 1, rotate: '0deg' }], 150); if (gelegt.length === wort.length) pruef(); };
      const rueck = (ab = gelegt.length - 1) => { if (z !== 'spiel' || gelegt.length <= fest) return; gelegt.length = Math.max(fest, ab); CK.sound('tick'); zeig(); };
      const tipp = () => { if (z !== 'spiel') return; tipps++; tippsG++; fest = Math.min(wort.length, fest + 1); gelegt = []; for (let i = 0; i < fest; i++) gelegt.push([...holz.children].find(b => b.textContent === wort[i] && !gelegt.includes(b))); CK.sound('hit'); zeig(); if (gelegt.length === wort.length) pruef(); };
      const mische = () => { if (z !== 'spiel') return; const f = wort.slice(0, fest); kacheln(); gelegt = []; for (const c of f) gelegt.push([...holz.children].find(b => b.textContent === c && !gelegt.includes(b))); CK.sound('click'); zeig(); };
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
  .g-blitzwort .nx-feld{display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr);align-items:center;min-height:300px;isolation:isolate;--wn:8}
  .g-blitzwort .nx-reihe{margin:14px var(--pad) 0}.g-blitzwort .nx-reihe i{height:clamp(14px,3vh,24px)}
  .g-blitzwort :is(.wort,.ein){grid-area:2/1/3/2}
  .g-blitzwort .wort{position:relative;z-index:2;isolation:isolate;display:grid;place-items:center;height:min(46vh,72%);padding:0 var(--pad);visibility:hidden;color:var(--acci);font:italic 900 min(30vh,calc((100vw - 2*var(--pad))/var(--wn)*1.36),260px)/1 var(--ui);font-stretch:100%;letter-spacing:-.01em;text-align:center;white-space:pre}
  .g-blitzwort .wort::before{content:"";position:absolute;z-index:-1;inset:0 -80px;background:var(--acc);transform:skewX(var(--s))}
  .g-blitzwort .wort.blitz,.g-blitzwort .wort.maske,.g-blitzwort .wort.gut,.g-blitzwort .wort.nein{visibility:visible}
  .g-blitzwort .wort.nein b{font-weight:900;color:color-mix(in srgb,var(--acc),#fff 30%);text-decoration:underline;text-decoration-thickness:.09em;text-underline-offset:.12em}
  .g-blitzwort .wort.maske{color:#fff}.g-blitzwort .wort.maske::before{background:var(--dunkel)}
  .g-blitzwort .wort:is(.gut,.nein){align-self:start;margin-top:2vh;height:19vh;font-size:min(14vh,calc((100vw - 2*var(--pad))/var(--wn)*1.36),150px)}
  .g-blitzwort .wort.nein{color:#fff}.g-blitzwort .wort.nein::before{background:var(--dunkel)}
  .g-blitzwort .ein{--b:min(calc((100vw - 2*var(--pad))/var(--wn) - 6px),170px);display:flex;gap:6px;justify-content:center;padding:0 var(--pad);transition:translate .14s}
  .g-blitzwort .ein.tief{translate:0 15vh}
  .g-blitzwort .ein i{position:relative;flex:0 1 var(--b);min-width:0;height:min(calc(var(--b)*1.35),30vh);display:grid;place-items:center;padding-bottom:.18em;color:var(--ink);font:italic 900 min(var(--b),24vh)/1 var(--ui)}
  .g-blitzwort .ein i::before{content:"";position:absolute;z-index:-1;left:0;right:0;bottom:0;height:100%;background:var(--deep);box-shadow:inset 0 -16px 0 var(--dunkel);transform:skewX(var(--s))}
  .g-blitzwort .ein .da::before{background:var(--acc)}.g-blitzwort .ein :is(.ok,.nein)::before{box-shadow:none}
  .g-blitzwort .ein .ok{color:var(--acci)}.g-blitzwort .ein .ok::before{background:var(--acc)}
  .g-blitzwort .ein .nein{color:#fff;text-decoration:line-through;text-decoration-thickness:.1em}.g-blitzwort .ein .nein::before{background:var(--dunkel)}
  .g-blitzwort .ein .luecke{flex:0 0 calc(var(--b)*.4)}.g-blitzwort .ein .luecke::before{content:none}
  @media(max-width:480px){.g-blitzwort .ein{gap:4px;--b:calc((100vw - 2*var(--pad))/var(--wn) - 4px)}.g-blitzwort .ein i{height:calc(var(--b)*1.7)}.g-blitzwort .ein i::before{box-shadow:inset 0 -9px 0 var(--dunkel)}.g-blitzwort .wort{height:34vh}}
  @media(max-height:480px){.stage .g-blitzwort .nx-feld{min-height:190px!important}}`);
  CK.game({
    id: 'blitzwort', key: '', name: T('Blitzwort', 'Flash Word'), group: 'type', desc: T('Sehen, merken, tippen', 'See, remember, type'), scoreLabel: T('Punkte aus 12 Wörtern', 'Points from 12 words'),
    how: T('Ein Wort erscheint für einen Augenblick. Tippe es aus dem Kopf. Die Zeiten werden kürzer und die Wörter länger.', 'A word appears for an instant. Type it from memory. The times get shorter and the words longer.'),
    icon: I_BLITZ, isNew: true, tags: ['wörter', 'gedächtnis'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(980, 920, 840), unit: T('Punkte', 'points'), limit: [0, 1300],
    mount(ctx) {
      const K = { leicht: { ms: [900, 500], l: [3, 7], s: ['leicht'] }, mittel: { ms: [480, 230], l: [4, 9], s: ['leicht', 'mittel'] }, schwer: { ms: [260, 110], l: [6, 11], s: ['mittel', 'schwer'] } }[ctx.opts.stufe], ANZ = 12, da = new Set();
      const aufgabe = i => { const f = i / (ANZ - 1), l = Math.round(K.l[0] + (K.l[1] - K.l[0]) * f), zwei = i % 4 === 3 && i > 3, nimm = n => { let p = woerter(K.s, n, n).filter(w => !da.has(w)), d = 1; while (!p.length && d < 9) { p = woerter(['leicht', 'mittel', 'schwer'], n - d, n + d).filter(w => !da.has(w)); d++; } const w = CK.pick(p); da.add(w); return w; }; return { w: zwei ? nimm(4) + ' ' + nimm(Math.max(4, l - 4)) : nimm(l), ms: (K.ms[0] + (K.ms[1] - K.ms[0]) * f) * (zwei ? 1.5 : 1) }; }, plan = Array.from({ length: ANZ }, (_, i) => aufgabe(i));
      ctx.el.innerHTML = N.hud([['n', `1/${ANZ}`, T('Wort', 'Word')], ['p', 0, T('Punkte', 'Points')], ['k', 0, T('fehlerfrei in Folge', 'perfect in a row')]]) + `<div class="nx-zeit"><i></i></div><div class="nx-feld"><div class="nx-reihe" aria-hidden="true"></div><div class="wort" aria-live="off"></div><div class="ein"></div></div>`;
      const feld = $('.nx-feld', ctx.el), wort = $('.wort', feld), ein = $('.ein', feld), reihe = $('.nx-reihe', feld), erg = [], zeigReihe = () => N.reihe(reihe, ANZ, i => erg[i] || (i === nr ? 'da' : '')), sag = (t, art) => { wort.textContent = t; wort.className = 'wort ' + (art || ''); }, balken = $('.nx-zeit i', ctx.el), set = N.setzer(ctx);
      let nr = 0, z = 'start', soll = '', ist = '', bis = 0, frist = 1, punkte = 0, folge = 0, maxF = 0, perfekt = 0, zeichen = 0, richtig = 0, kurz = 9999, t0 = 0, tippMs = 0, lauf = 0, weg = 0; const tab = [];
      const melde = () => N.daten(feld, { zustand: z, wort: z === 'tippen' ? soll : '', nr: nr + 1, punkte });
      const felder = p => { let k = 0; const aktiv = ist.length; ein.innerHTML = [...soll].map(c => { if (c === ' ') return '<i class="luecke"></i>'; const i = k++, e = ist[i]; return `<i class="${p ? (e && glatt(e) === glatt(c) ? 'ok' : 'nein') : e ? 'voll' : i === aktiv && z === 'tippen' ? 'da' : ''}">${e || ''}</i>`; }).join(''); };
      const blitz = () => {
        const p = plan[nr], me = ++lauf; soll = p.w; ist = ''; z = 'bereit'; set('n', `${nr + 1}/${ANZ}`); sag(''); ein.classList.remove('tief'); feld.style.setProperty('--wn', Math.max(5, soll.length)); zeigReihe(); balken.style.transform = 'scaleX(1)'; felder(); [...ein.children].forEach((e, i) => N.anim(ctx, e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 160, { delay: i * 25, fill: 'backwards' })); melde(); if (document.hidden) return; // away holt es nach
        ctx.after(() => {
          if (me !== lauf) return; z = 'blitz'; melde(); sag(soll, 'blitz'); N.puff(.12, .3, 2600);
          ctx.after(() => { if (me !== lauf) return; sag([...soll].map(c => c === ' ' ? ' ' : '#').join(''), 'maske'); z = 'tippen'; frist = 3500 + soll.length * 550; t0 = performance.now(); bis = t0 + frist; felder(); melde(); ctx.after(() => { if (z === 'tippen') sag(''); }, 160); }, p.ms);
        }, 700 + Math.random() * 500);
      };
      // Tab verlassen: Ein Wort, das gerade zu sehen war, wird danach ersetzt; beim Tippen steht die Uhr.
      CK.feel.away(ctx, w => {
        if (w) { if (z === 'tippen') { weg = performance.now(); return; } if (z !== 'bereit' && z !== 'blitz') return; if (z === 'blitz') plan[nr] = aufgabe(nr); lauf++; z = 'bereit'; sag(''); melde(); }
        else if (weg) { const d = performance.now() - weg; weg = 0; bis += d; t0 += d; } else if (z === 'bereit') blitz();
      });
      const ab = () => {
        if (z !== 'tippen') return; z = 'pause'; const s = soll.replace(' ', ''), gut = [...s].filter((c, i) => ist[i] && glatt(ist[i]) === glatt(c)).length, ganz = gut === s.length, r = klemm((bis - performance.now()) / frist, 0, 1); zeichen += s.length; richtig += gut; tippMs += performance.now() - t0; let p;
        if (ganz) { perfekt++; folge++; maxF = Math.max(maxF, folge); kurz = Math.min(kurz, plan[nr].ms); p = 80 + Math.round(r / .75 * 20 > 20 ? 20 : r / .75 * 20); CK.sound('win'); } else { folge = 0; p = Math.round(gut / s.length * 45); CK.sound('error'); }
        punkte += p; set('p', num(punkte)); set('k', num(folge)); felder(true); erg[nr] = ganz ? 'ok' : 'nein'; zeigReihe(); sag(ganz ? '+' + p : soll, ganz ? 'gut' : 'nein'); plus(ctx, 'p', '+' + p); fuenf(ctx, folge);
        if (!ganz) { let k = 0; tab.push([soll, ist || '–', num(plan[nr].ms) + ' ms']); wort.innerHTML = '<span>' + [...soll].map(c => { if (c === ' ') return c; const e = ist[k++]; return e && glatt(e) === glatt(c) ? c : `<b>${c}</b>`; }).join('') + '</span>'; } // verpasste Buchstaben hervorgehoben
         ein.classList.add('tief'); N.anim(ctx, wort, [{ translate: ganz ? '-40% 0' : '0 0' }, { translate: ganz ? '2% 0' : '-20px 0' }, { translate: '0 0' }], 200); [...ein.children].forEach((e, i) => N.anim(ctx, e, ganz ? [{ scale: 1 }, { scale: 1.14 }, { scale: 1 }] : [{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '0deg' }], 220, { delay: i * 28 })); if (ganz) { CK.fx.mitte(ein, { n: 16 + folge * 3, kraft: 1.5 }); CK.fx.stoss($('[data-k]', ctx.el), .35); } melde();
        ctx.after(() => { if (++nr >= ANZ) { nr = ANZ - 1; z = 'ende'; melde(); return ctx.finish({ score: punkte, extra: tafel(T('Nicht ganz erkannt', 'Not quite caught'), [T('Wort', 'Word'), T('Getippt', 'Typed'), T('Anzeige', 'Display')], tab), note: perfekt === ANZ ? T('Alle zwölf Wörter ohne Fehler.', 'All twelve words without a mistake.') : '', facts: [[T('Fehlerfrei', 'Perfect'), `${perfekt}/${ANZ}`], [T('Richtige Zeichen', 'Correct letters'), num(richtig / zeichen * 100) + ' %'], [T('Beste Folge', 'Best streak'), num(maxF)], [T('Kürzeste Anzeige gelesen', 'Shortest display read'), kurz < 9999 ? num(kurz) + ' ms' : '–'], [T('Tempo', 'Speed'), num(zeichen / (tippMs / 1000), 1) + T(' Zeichen/s', ' letters/s')]] }); } blitz(); }, ganz ? 750 : 1500);
      };
      ein.innerHTML = '<i></i>'.repeat(5);
      N.los(ctx, feld, { icon: I_BLITZ, text: T('Schau genau hin und tippe dann, was du gesehen hast.', 'Watch closely, then type what you saw.'), fn() {
        ctx.typer({
          char(c) { if (z !== 'tippen' || !/^\p{L}$/u.test(c)) return; ist += GROSS(c); CK.sound('key'); felder(); { const f = [...ein.children].filter(e => !e.classList.contains('luecke'))[ist.length - 1]; if (f) N.anim(ctx, f, [{ scale: 1.22 }, { scale: 1 }], 90); } if (ist.length >= soll.replace(' ', '').length) { ist = ist.slice(0, soll.replace(' ', '').length); ab(); } },
          back() { if (z === 'tippen' && ist) { ist = ist.slice(0, -1); felder(); } }, backWord() { if (z === 'tippen') { ist = ''; felder(); } }, enter() { if (ist) ab(); }
        });
        blitz(); ctx.frame(() => { if (z === 'tippen' && !weg) { const r = (bis - performance.now()) / frist; balken.style.transform = `scaleX(${klemm(r, 0, 1)})`; if (r <= 0) ab(); } });
      } });
    }
  });
}
