/* Neue Spiele 3: 2048 (magma), Gitter (lichter), Leitungen (rohre), Minenfeld (minen). Braucht CK.neu aus neu-1.js. Oben: Aufteilung, Brett, Welle und Meldung, auch für neu-4.js. */
{
  const { T, h, num, $ } = CK, N = CK.neu, { klemm } = N;
  const ohneStrg = e => !e.ctrlKey && !e.metaKey && !e.altKey;
  // Freier Platz im Feld ohne den Innenabstand (breit liegen links und rechts die Seiten darüber)
  const platz = N.platz = feld => { const c = getComputedStyle(feld); return [feld.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), feld.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)]; };
  // Brett mittig ins Feld einpassen: --z ist die Kantenlänge einer Zelle.
  const passt = N.passt = (ctx, feld, brett, sp, ze, o = {}) => {
    const rand = o.rand ?? 24; if (o.min) feld.style.minHeight = ze * o.min + rand + 'px';
    const f = () => { const [w, ho] = platz(feld), z = Math.floor(Math.min((w - rand) / sp, (ho - rand) / ze, o.max || 96)); brett.style.setProperty('--z', z + 'px'); };
    f(); const r = new ResizeObserver(f); r.observe(feld); ctx.clean(() => r.disconnect());
  };
  /* Aufteilung der Brettspiele: links die Hauptzahl riesig auf einer schrägen Fläche, in der Mitte das Brett über die ganze Höhe, rechts Fortschritt und Knöpfe. Schmal steht alles untereinander.
     N.seite([[key, Wert, Beschriftung], …]) ersetzt N.hud, der erste Wert ist der große. N.gross(ctx, set) passt seine Schriftgröße an die Länge an. */
  N.seite = teile => { const t = ([k, v, l]) => `<div><b data-${k} style="--len:${Math.max(2, String(v).length)}">${v}</b><span>${l}</span></div>`; return `<div class="nx-li">${teile.map(t).join('')}</div>`; };
  N.gross = ctx => { const set = N.setzer(ctx), e = $('.nx-li b', ctx.el), k = Object.keys(e.dataset)[0]; return (n, v) => { set(n, v); if (n === k) { const l = Math.max(2, String(v).length); if (e.len !== l) e.style.setProperty('--len', e.len = l); } }; };
  const ALLE = ':is(.g-magma,.g-lichter,.g-rohre,.g-minen,.g-farbton,.g-rechnen,.g-anagramm,.g-blitzwort)', BR = ':is(.g-magma,.g-lichter,.g-rohre,.g-minen,.g-farbton)', BREIT = '@media(min-width:900px) and (min-height:481px),(max-height:480px) and (orientation:landscape)';
  // Fortschritt als schräge Balken: wert(i) → '' offen, 'da' gerade dran, 'ok' geschafft, 'nein' verfehlt
  N.reihe = (el, n, wert) => { while (el.children.length < n) el.append(document.createElement('i')); [...el.children].forEach((e, i) => { const k = wert(i); if (e.className !== k) e.className = k; }); };
  // Farbwelle: jedes Element läuft kurz durch Farbe und Größe, versetzt nach seinem Abstand
  N.welle = (ctx, els, abstand, o = {}) => els.forEach((e, i) => N.anim(ctx, e, [{ scale: 1 }, { scale: o.k || 1.12, background: `var(--${o.f || 'zwei'})`, offset: .35 }, { scale: 1 }], o.ms || 340, { delay: abstand(i) * (o.je || 55), easing: 'ease-out' }));
  CK.css(`
  .play:has(>.stage>${ALLE}){isolation:isolate}.play>.stage:has(>${ALLE}){margin-inline:calc(var(--pad)*-1)}
  .play:has(>.stage>${ALLE})>.foot{margin-inline:calc(var(--pad)*-1);padding:8px var(--pad);background:var(--dunkel);color:#fff;opacity:1}.play:has(>.stage>${ALLE})>.foot kbd{background:#ffffff33}body.playing .play:has(>.stage>${ALLE})>.foot{opacity:1}
  .play .stage>${ALLE}>.hud{margin:0 -8px;padding-inline:calc(var(--pad) + 8px)}.stage>${ALLE}>.hud>div:first-child:has(>b){margin-left:calc(var(--pad)*-1 - 8px);padding-left:calc(var(--pad) + 8px)}
  .stage>${ALLE}>.nx-zeit{height:clamp(14px,2.4vh,20px);margin:0;background:var(--line)}
  .stage>${ALLE} .nx-feld{border-radius:0}
  .nx-denk{display:grid;place-items:center}
  .nx-brett{position:relative;--z:60px}
  .nx-brett button{color:var(--ink);border:0;padding:3px;background:none;cursor:pointer;touch-action:manipulation}
  .nx-brett button>span{display:grid;place-items:center;height:100%}
  .nx-brett button:focus-visible{outline:4px solid var(--ink);outline-offset:-1px;z-index:3;position:relative}
  .nx-li{display:flex;align-items:center;gap:4px 22px;padding:5px var(--pad) 6px 0;background:var(--dunkel);color:#fff;font:italic 700 15px/1.05 var(--ui);font-stretch:84%;overflow:hidden}
  .nx-li b{font:italic 900 26px/1 var(--ui);font-stretch:100%;font-variant-numeric:tabular-nums;white-space:nowrap}
  .nx-li>div{flex:none;display:grid;gap:1px;align-content:center;white-space:nowrap}
  .nx-li>div:first-child{position:relative;isolation:isolate;align-self:stretch;margin:-5px 0 -6px;padding:5px 20px 6px var(--pad);color:var(--acci)}.nx-li>div:first-child::before{content:"";position:absolute;z-index:-1;inset:0 0 0 -20px;background:var(--acc);transform:skewX(var(--s))}.nx-li>div:first-child b{font-size:34px}
  .nx-re{display:flex;align-items:center;gap:10px;padding:6px var(--pad) 8px}
  .nx-leiste{display:flex;gap:4px;flex:1}
  .nx-leiste .btn{flex:1;min-height:50px;padding-inline:16px;font-size:17px;line-height:1.05}
  .nx-reihe{display:flex;gap:4px;transform:skewX(var(--s))}.nx-reihe i{flex:1;min-width:14px;height:22px;background:var(--deep)}.nx-reihe .ok{background:var(--acc)}.nx-reihe .da{background:var(--ink)}
  .nx-reihe .nein{background:none;box-shadow:inset 0 0 0 4px var(--ink)}
  .nx-was{margin:0 0 8px;font:italic 800 16px/1 var(--ui)}.nx-was b{font-size:26px;font-weight:900}
  .nx-jubel{position:absolute;inset:0;z-index:6;display:grid;place-items:center;pointer-events:none;text-align:center}
  .nx-jubel b{padding:.1em .5em .14em;background:var(--zwei);color:var(--bi);transform:skewX(var(--s));box-shadow:-12px 12px 0 var(--dunkel);font:italic 900 clamp(46px,8.6vw,124px)/1 var(--ui);font-stretch:112%;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
  .nx-jubel span{display:block;transform:skewX(8deg)}
  ${BREIT}{
  .stage>${BR}.root{--seite:clamp(170px,27vw,560px);display:grid;grid-template:auto minmax(0,1fr)/var(--seite) minmax(0,1fr) var(--seite)}
  .stage>.g-minen.root{--seite:clamp(150px,17vw,340px)}
  .stage>${BR}>.nx-zeit{grid-area:1/1/2/-1;position:relative;z-index:2}
  .stage>${BR}>.nx-feld{grid-area:2/1/3/-1;padding-inline:var(--seite)}.stage>${BR}.root:has(>.nx-feld>.nx-los)>.nx-feld{z-index:3;grid-row:1/3}
  ${BR}>.nx-li{grid-area:2/1/3/2;position:relative;z-index:1;isolation:isolate;pointer-events:none;flex-direction:column;align-items:flex-start;justify-content:center;gap:clamp(10px,3vh,26px);padding:0 24px 0 var(--pad);background:none;color:var(--ink);font:italic 800 clamp(16px,1.5vw,21px)/1.1 var(--ui);overflow:visible}
  ${BR}>.nx-li::before{content:"";position:absolute;z-index:-1;inset:-20px 26px -20px -40%;background:var(--deep);transform:skewX(var(--s))}
  ${BR}>.nx-li>div{display:block;padding:0;margin:0;color:inherit;white-space:normal;max-width:calc(var(--seite) - var(--pad) - 40px)}${BR}>.nx-li>div:first-child{align-self:auto;margin:0;padding:0;color:inherit}${BR}>.nx-li>div:first-child::before{content:none}
  ${BR}>.nx-li b{display:block;font-size:clamp(30px,min(3.4vw,8vh),60px)}
  ${BR}>.nx-li>div:first-child b{font-size:min(32vh,250px,calc((var(--seite) - var(--pad) - 44px)*1.42/var(--len)));line-height:.9;letter-spacing:-.05em;margin:0 0 .09em -.03em}
  ${BR}>.nx-re{grid-area:2/3/3/4;position:relative;z-index:1;flex-direction:column;justify-content:center;align-items:stretch;gap:clamp(12px,4vh,34px);padding:0 0 0 30px;pointer-events:none}
  ${BR} .nx-leiste{flex:none;flex-direction:column;gap:7px}${BR} .nx-leiste .btn{flex:none;pointer-events:auto;min-height:clamp(46px,10vh,84px);justify-content:flex-start;text-align:left;padding:8px 24px 8px 28px;margin-right:-10px;font-size:clamp(17px,1.75vw,25px);font-weight:900;clip-path:polygon(12px 0,100% 0,100% 100%,0 100%)}
  .nx-was{margin-left:8px;font-size:clamp(16px,1.5vw,21px)}.nx-was b{font-size:clamp(28px,3.2vw,50px)}
  ${BR} .nx-reihe{margin:0 var(--pad) 0 8px}${BR} .nx-reihe i{height:clamp(26px,7vh,54px)}}
  @media(max-height:480px) and (orientation:landscape){.play>.stage:has(>${ALLE}){min-height:calc(100dvh - var(--kopf) - 4px)}${BR}>.nx-re{padding-left:20px}${BR} .nx-leiste .btn{font-size:16px;padding:4px 10px 4px 18px}.nx-jubel b{font-size:52px}}`);
  // Meldung über dem Brett: eine schräge Platte knallt herein
  const jubel = N.jubel = (ctx, feld, text, ms = 900, warte = 0) => { const e = h('<div class="nx-jubel"><b><span></span></b></div>'); $('span', e).textContent = text; if (text.length > 9) e.firstChild.style.fontSize = `clamp(22px,${(112 / text.length).toFixed(1)}vw,124px)`; feld.append(e); N.anim(ctx, e, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .88 }, { opacity: 0 }], ms - warte, { delay: warte, fill: 'backwards' }); N.anim(ctx, e.firstChild, [{ scale: 1.7, translate: '80px 0' }, { scale: .94, offset: .6 }, { scale: 1, translate: '0 0' }], 230, { delay: warte, fill: 'backwards', easing: 'cubic-bezier(.1,.9,.2,1)' }); ctx.after(() => { const r = e.firstChild.getBoundingClientRect(); for (const x of [r.left, r.right]) CK.fx.splitter(x, r.top + r.height / 2, { n: 14, kraft: 1.6 }); }, warte + 90); ctx.after(() => e.remove(), ms - 20); };

  // „+24“ oder „−2 s“ steht kurz als schräges Schild auf der Beschriftung neben oder unter dem Wert
  N.plus = (ctx, k, text, schlecht) => { const d = $(`[data-${k}]`, ctx.el).parentElement, e = h(`<i class="nx-plus${schlecht ? ' x' : ''}" aria-hidden="true"></i>`); $('.nx-plus', d)?.remove(); e.textContent = text; if (d.closest('.nx-hud')) { const b = $('b', d); e.style.cssText = `right:auto;left:${b.offsetLeft - d.offsetLeft + b.offsetWidth + 4}px`; if (b.offsetParent === d) e.style.left = b.offsetLeft + b.offsetWidth + 4 + 'px'; } d.append(e); N.anim(ctx, e, [{ scale: 1.5 }, { scale: 1 }], 120); ctx.after(() => e.remove(), 800); };
  // Auflösung neben dem Ergebnis: erste Spalte links, der Rest rechts. Zellen sind Text oder ein Element.
  const tafel = N.tafel = (titel, kopf, zeilen) => {
    if (!zeilen.length) return; const e = h('<div class="nx-tafel"><h3></h3><table class="table"><thead></thead><tbody></tbody></table></div>'), reihe = (l, t) => { const r = document.createElement('tr'); l.forEach((x, i) => { const c = document.createElement(t); if (i) c.className = 'n'; c.append(x); r.append(c); }); return r; };
    $('h3', e).textContent = titel; $('thead', e).append(reihe(kopf, 'th')); $('tbody', e).append(...zeilen.map(z => reihe(z, 'td'))); return e;
  };
  CK.css(`
  .nx-hud>div,.nx-li>div{position:relative}.nx-plus{position:absolute;z-index:3;right:0;top:50%;translate:0 -50%;padding:5px 12px 6px;background:var(--zwei);color:var(--bi);font:italic 900 20px/1 var(--ui);white-space:nowrap;font-variant-numeric:tabular-nums;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}.nx-plus.x{background:#fff;color:#120A08}
  .nx-li .nx-plus{right:auto;left:0;top:auto;bottom:-4px;translate:none}
  .nx-tafel h3{margin:0 0 4px}.nx-tafel :is(td,th){padding:4px 14px 4px 0;font-size:15px;line-height:1.2}.nx-tafel td{overflow-wrap:anywhere;font-weight:700}`);

  /* ================= 2048 ================= */
  const I_MAGMA = '<path d="M6 6h16v16H6zM26 6h16v16H26zM6 26h16v16H6z"/><path fill="currentColor" d="M26 26h16v16H26z"/><path d="M14 11v6M11 14h6M34 11v6M31 14h6"/>';
  CK.css(`
  .g-magma .nx-feld{touch-action:none}
  .g-magma .nx-brett{width:calc(var(--z)*4);height:calc(var(--z)*4)}
  .g-magma .nx-brett::before{content:"";position:absolute;inset:-9px;background:var(--dunkel)}
  .g-magma .grund{position:absolute;inset:0;display:grid;grid-template:repeat(4,1fr)/repeat(4,1fr)}.g-magma .grund i{margin:4px;background:#ffffff1c}
  .g-magma .st{position:absolute;left:0;top:0;width:var(--z);height:var(--z);padding:4px;transform:translate(calc(var(--x)*var(--z)),calc(var(--y)*var(--z)));transition:transform .1s cubic-bezier(.3,.7,.3,1);z-index:1}
  .g-magma .st b{display:grid;place-items:center;height:100%;background:var(--f);color:var(--fi);font:italic 900 calc(var(--z)*var(--gr,.5))/1 var(--ui);font-stretch:108%;letter-spacing:-.05em;padding-right:.05em;font-variant-numeric:tabular-nums}
  .g-magma .st.hoch b{box-shadow:inset 0 calc(var(--z)*-.09) 0 #0000003d}
  .g-magma .st.stein b{background:var(--dunkel);padding:0}.g-magma .stein svg{width:100%;height:100%;stroke:#fff;stroke-width:7;outline:4px solid #fff;outline-offset:-4px}
  .g-magma .leiter{display:flex;align-items:flex-end;gap:4px;height:clamp(80px,25vh,210px);margin:0 -30px 0 6px;padding:12px calc(var(--pad) + 20px) 12px 12px;background:var(--dunkel);transform:skewX(var(--s))}.g-magma .leiter i{flex:1;background:#ffffff26}
  .g-magma .leiter .an{background:var(--f)}.g-magma .leiter .top{outline:3px solid #fff;outline-offset:2px}
  .g-magma .weg{margin:0 0 -18px 14px;font:italic 800 clamp(16px,1.5vw,21px)/1.1 var(--ui)}
  @media(max-width:899px) and (min-height:481px),(max-height:480px){.g-magma :is(.leiter,.weg){display:none}}
  .calm .g-magma .st{transition:none}`);
  CK.game({
    id: 'magma', key: '', name: '2048', group: 'mind', desc: T('Gleiche Zahlen zusammenschieben', 'Slide matching numbers together'), scoreLabel: T('Punkte', 'Points'),
    how: T('Schieb alle Blöcke in eine Richtung. Zwei gleiche Zahlen werden zu einer doppelt so großen. Gestreifte Blöcke sperren den Weg, bis du direkt daneben zwei Zahlen verbindest.', 'Slide all blocks in one direction. Two equal numbers become one of twice the value. Striped blocks stay in the way until you merge two numbers right next to them.'),
    icon: I_MAGMA, isNew: true, tags: ['logik', 'zahlen'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(5000, 4000, 3000), unit: T('Punkte', 'points'), limit: [0, 400000],
    mount(ctx) {
      const K = { leicht: { b: 0, u: 3 }, mittel: { b: 20, u: 2 }, schwer: { b: 10, u: 1 } }[ctx.opts.stufe], M = 4;
      ctx.el.innerHTML = N.seite([['p', 0, T('Punkte', 'Points')], ['g', 2, T('Größter Block', 'Biggest block')], ...(K.b ? [['b', K.b, T('Züge bis Sperrblock', 'Moves to blocker')]] : [['z', 0, T('Züge', 'Moves')]])]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="application" aria-label="${T('Spielfeld 4 mal 4, Pfeiltasten schieben', 'Board 4 by 4, arrow keys slide')}"><div class="grund">${'<i></i>'.repeat(16)}</div></div></div><div class="nx-re"><p class="weg">${T('Weg zur 2048', 'Way to 2048')}</p><div class="leiter" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<i style="height:${16 + i * 8.4}%"></i>`).join('')}</div><div class="nx-leiste"><button class="btn" type="button" data-zur></button><button class="btn" type="button" data-aus>${T('Runde beenden', 'End round')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), leiter = [...$('.leiter', ctx.el).children], set = N.gross(ctx), kZur = $('[data-zur]', ctx.el), kAus = $('[data-aus]', ctx.el); passt(ctx, feld, brett, 4, 4, { rand: 34, max: 220 });
      let st = [], z = 'start', punkte = 0, zuege = 0, bis = K.b, frei = K.u, alt = null, gr = 2, merges = 0, basalt = 0, maxM = 0;
      const bei = (x, y) => st.find(s => s.x === x && s.y === y && !s.weg), leer = () => { const l = []; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (!bei(x, y)) l.push([x, y]); return l; };
      // Jede Stufe hat ihre eigene Farbe auf der dunklen Platte: erst leise, dann die Farben der Szene, ab 64 die fünf Spielfarben. Die Schrift nimmt, was besser lesbar ist.
      const hell = f => { const [a, b, c] = [1, 3, 5].map(i => (parseInt(f.slice(i, i + 2), 16) / 255) ** 2.2); return a * .2126 + b * .7152 + c * .0722 + .05; };
      const farbe = v => { const F = CK.farbe, l = hell(F('bg')) > hell(F('ink')) ? F('bg') : F('ink'), d = F('dunkel'), k = Math.round(Math.log2(v)), f = [CK.mix(d, l, .42), CK.mix(d, l, .7), F('zwei'), F('acc').toLowerCase() === l.toLowerCase() ? CK.mix(F('zwei'), l, .55) : l, F('acc'), F('b2'), F('b3'), F('b4'), F('b5'), F('b1'), F('acc')][Math.min(k, 11) - 1], q = hell(f); return [f, 1.05 / q > q / .053 ? '#ffffff' : '#120a08']; };
      const male = s => { if (s.v) { const [f, fi] = farbe(s.v); s.el.style.setProperty('--f', f); s.el.style.setProperty('--fi', fi); s.el.classList.toggle('hoch', s.v >= 64); s.el.style.setProperty('--gr', [.62, .56, .42, .33, .27, .22][String(s.v).length - 1]); s.el.firstChild.textContent = s.v; } s.el.style.setProperty('--x', s.x); s.el.style.setProperty('--y', s.y); };
      const neu = (x, y, v) => { gr = Math.max(gr, v); const s = { x, y, v, el: h(`<div class="st${v ? '' : ' stein'}"${v ? '' : ` role="img" aria-label="${T('Sperrblock', 'Blocker')}"`}><b>${v ? '' : '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M-5 25L25-5M-5 45L45-5M-5 65L65-5M15 65L65 15M35 65L65 35"/></svg>'}</b></div>`) }; st.push(s); male(s); brett.append(s.el); N.anim(ctx, s.el.firstChild, [{ scale: 0 }, { scale: 1.1, offset: .7 }, { scale: 1 }], 150, { delay: 80, fill: 'backwards' }); return s; };
      const zufall = () => { const l = leer(); if (l.length) neu(...CK.pick(l), CK.rand() < .9 ? 2 : 4); };
      const melde = () => { const r = []; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const s = bei(x, y); r.push(s ? s.v || 'x' : 0); } N.daten(feld, { zustand: z, brett: r.join(','), punkte, zuege }); };
      const anzeige = () => { set('p', num(punkte)); set('g', num(gr)); if (K.b) set('b', num(bis)); else set('z', num(zuege)); leiter.forEach((e, i) => { const v = 2 ** (i + 1); e.className = gr >= v ? gr < v * 2 || i === 10 ? 'an top' : 'an' : ''; e.style.setProperty('--f', farbe(v)[0]); }); kZur.textContent = T(`Zug zurück (${frei})`, `Undo (${frei})`); kZur.disabled = !frei || !alt || z !== 'spiel'; kAus.disabled = z !== 'spiel'; };
      const geht = () => { if (leer().length) return true; return st.some(s => s.v && [[1, 0], [0, 1]].some(([a, b]) => { const q = bei(s.x + a, s.y + b); return q && q.v === s.v; })); };
      const schluss = () => { if (z !== 'spiel') return; z = 'ende'; melde(); anzeige(); ctx.after(() => ctx.finish({ score: punkte, note: gr >= 2048 ? T('2048 erreicht.', '2048 reached.') : '', facts: [[T('Größter Block', 'Biggest block'), num(gr)], [T('Züge', 'Moves'), num(zuege)], [T('Verbunden', 'Merges'), num(merges)], [T('Sperrblöcke gelöst', 'Blockers cleared'), num(basalt)]] }), 700); };
      const schieb = (dx, dy) => {
        if (z !== 'spiel') return; const vor = { st: st.map(s => [s, s.x, s.y, s.v]), punkte, zuege, bis, gr, merges, basalt }, ord = [...st].sort((a, b) => (b.x - a.x) * dx + (b.y - a.y) * dy); let bewegt = false; const zu = [];
        for (const s of ord) {
          if (!s.v) continue; let x = s.x, y = s.y; while (true) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= M || b >= M) break; const q = bei(a, b); if (!q) { x = a; y = b; continue; } if (q.v && q.v === s.v && !q.neu) { x = a; y = b; zu.push([s, q]); q.neu = true; s.weg = true; } break; }
          if (x !== s.x || y !== s.y) { bewegt = true; s.x = x; s.y = y; s.el.style.setProperty('--x', x); s.el.style.setProperty('--y', y); }
        }
        if (!bewegt) { N.anim(ctx, brett, [{ transform: 'none' }, { transform: `translate(${dx * 9}px,${dy * 9}px)` }, { transform: 'none' }], 130); return; }
        alt = vor; zuege++; let hoch = 0, neuGr = false; const spreng = new Set();
        for (const [s, q] of zu) { q.v *= 2; q.neu = false; punkte += q.v; merges++; hoch = Math.max(hoch, q.v); if (q.v > gr) { gr = q.v; neuGr = true; } ctx.after(() => { if (s.weg) s.el.remove(); if (!q.el.isConnected) return; male(q); N.anim(ctx, q.el.firstChild, [{ scale: 1 }, { scale: q.v >= 64 ? 1.28 : 1.16 }, { scale: 1 }], q.v >= 64 ? 230 : 160); if (q.v >= 32) CK.fx.mitte(q.el, { n: Math.min(26, 2 * Math.log2(q.v)), kraft: q.v >= 128 ? 1.2 : .7, farben: [farbe(q.v)[0], CK.farbe('acc')] }); }, ctx.reduced ? 0 : 90); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = bei(q.x + a, q.y + b); if (w && !w.v) spreng.add(w); } }
        st = st.filter(s => !s.weg); maxM = Math.max(maxM, zu.length); for (const w of spreng) { basalt++; punkte += 20; N.puff(.18, .3, 1400); CK.fx.mitte(w.el, { n: 14, farben: [CK.farbe('dunkel'), '#ffffff'] }); w.weg = true; w.el.remove(); st = st.filter(s => s !== w); }
        if (hoch) { N.gut(Math.log2(hoch) - 1); if (zu.length > 1) N.ton(N.leiter(Math.log2(hoch) + 1), .14, 'triangle', .2, 0, .06); } else N.ton(180, .05, 'triangle', .16, 130);
        N.anim(ctx, brett, [{ translate: '0 0' }, { translate: `${dx * 7}px ${dy * 7}px` }, { translate: '0 0' }], 150, { delay: 50 }); if (neuGr && gr >= 32) CK.fx.stoss($('[data-g]', ctx.el), .3); if (hoch) CK.fx.stoss($('[data-p]', ctx.el), .05); if (neuGr && gr >= 2048) jubel(ctx, feld, num(gr), 1200, 120); if (punkte > vor.punkte) N.plus(ctx, 'p', '+' + num(punkte - vor.punkte));
        zufall(); if (K.b && --bis <= 0) { bis = K.b; const l = leer(); if (l.length > 1) { neu(...CK.pick(l), 0); N.ton(90, .2, 'square', .12, 60); } }
        anzeige(); melde(); if (!geht()) { st.forEach(s => N.anim(ctx, s.el.firstChild, [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '0deg' }], 260, { delay: (s.x + s.y) * 30 })); jubel(ctx, feld, T('Festgefahren', 'Stuck'), 900, 150); CK.sound('error'); schluss(); }
      };
      const zurueck = () => { if (!frei || !alt || z !== 'spiel') return; frei--; const war = new Set(alt.st.map(a => a[0])); for (const s of st) if (!war.has(s)) s.el.remove(); for (const s of war) if (!s.el.isConnected) brett.append(s.el);
        brett.offsetWidth; // Verschmolzene Blöcke stehen erst wieder am alten Platz und gleiten dann zurück
        st = alt.st.map(([s, x, y, v]) => { Object.assign(s, { x, y, v, weg: false }); male(s); return s; }); ({ punkte, zuege, bis, gr, merges, basalt } = alt); alt = null; CK.sound('tick'); anzeige(); melde(); };
      zufall(); zufall(); anzeige(); melde();
      const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
      N.los(ctx, feld, { icon: I_MAGMA, text: T('Wischen oder Pfeiltasten. Gleiche Zahlen verbinden sich.', 'Swipe or use the arrow keys. Equal numbers merge.'), fn() {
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
  .g-lichter .nx-brett{display:grid;grid-template-columns:repeat(var(--n),var(--z))}
  .g-lichter .nx-brett button{width:var(--z);height:var(--z);perspective:500px}
  .g-lichter .nx-brett span{background:var(--deep);scale:.74;transition:scale .14s cubic-bezier(.3,1.6,.5,1)}
  @media(hover:hover){.g-lichter .nx-brett button:hover span{box-shadow:inset 0 0 0 6px var(--ink)}}
  .g-lichter .nx-brett button:active span{scale:.66}
  .g-lichter .nx-brett .an span{background:var(--acc);scale:1;box-shadow:inset 0 calc(var(--z)*-.07) 0 #00000030}
  .g-lichter .nx-brett .tipp span{box-shadow:inset 0 0 0 10px var(--zwei)}`);
  // Nullraum der Druckmatrix: Kombinationen, die nichts ändern. Damit lässt sich die kürzeste Lösung bestimmen.
  const nullraum = n => {
    const A = n * n, kreuz = i => { const x = i % n, y = Math.floor(i / n); let m = 1 << i; if (x) m |= 1 << (i - 1); if (x < n - 1) m |= 1 << (i + 1); if (y) m |= 1 << (i - n); if (y < n - 1) m |= 1 << (i + n); return m; };
    const zeilen = []; const basis = []; for (let i = 0; i < A; i++) { let m = kreuz(i), w = 1 << i; for (const [p, zm, zw] of zeilen) if (m >> p & 1) { m ^= zm; w ^= zw; } if (m) { zeilen.push([31 - Math.clz32(m), m, w]); } else basis.push(w); }
    let alle = [0]; for (const b of basis) alle = alle.concat(alle.map(a => a ^ b)); return { kreuz, alle };
  };
  const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  CK.game({
    id: 'lichter', key: '', name: T('Gitter', 'Grid'), group: 'mind', desc: T('Alle Felder einschalten', 'Switch on every cell'), scoreLabel: T('Punkte aus 5 Gittern', 'Points from 5 grids'),
    how: T('Jeder Druck schaltet ein Feld und seine direkten Nachbarn um. Schalte alle ein, mit möglichst wenigen Zügen.', 'Each press flips a cell and its direct neighbours. Switch them all on in as few moves as you can.'),
    icon: I_GITTER, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(740, 700, 640), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { n: 3, k: [1, 2, 3, 4, 5], s: 12 }, mittel: { n: 4, k: [2, 3, 4, 5, 6], s: 24 }, schwer: { n: 5, k: [4, 5, 7, 8, 10], s: 45 } }[ctx.opts.stufe], n = K.n, A = n * n, VOLL = (1 << A) - 1, { kreuz, alle } = nullraum(n), RAUM = 5;
      const kurz = m => alle.reduce((b, a) => bits(m ^ a) < bits(b) ? m ^ a : b, m);
      const raeume = K.k.map(k => { let w = 0, v = 0; do { w = CK.shuffle([...Array(A).keys()]).slice(0, k).reduce((m, i) => m | 1 << i, 0); } while (bits(kurz(w)) < k && ++v < 60); return w; });
      ctx.el.innerHTML = N.seite([['z', '0', T('Züge', 'Moves')], ['p', 0, T('Punkte', 'Points')], ['i', '0', T('kürzester Weg', 'shortest way')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Gitter', 'Grid')}" style="--n:${n}">${Array.from({ length: A }, () => `<button type="button"><span></span></button>`).join('')}</div></div><div class="nx-re"><div><p class="nx-was"><b data-r>1/${RAUM}</b> ${T('Gitter', 'Grid')}</p><div class="nx-reihe" aria-hidden="true"></div></div><div class="nx-leiste"><button class="btn" type="button" data-tipp>${T('Tipp', 'Hint')}</button><button class="btn" type="button" data-neu>${T('Von vorn', 'Restart grid')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), kn = [...brett.children], set = N.gross(ctx), reihe = $('.nx-reihe', ctx.el); passt(ctx, feld, brett, n, n, { rand: 28, max: 240 });
      let raum = 0, an = 0, rest = 0, zuege = 0, minZ = 0, tipps = 0, z = 'start', t0 = 0, punkte = 0, erg = [], alleZ = 0, alleMin = 0, alleT = 0, perfekt = 0, start = performance.now();
      const zeig = () => { kn.forEach((b, i) => { const a = !!(an >> i & 1); b.classList.toggle('an', a); b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}`, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}`)); }); set('z', zuege); set('i', minZ); N.daten(feld, { zustand: z, raum: raum + 1, loesung: kurz(rest).toString(2).padStart(A, '0').split('').reverse().join('') }); };
      const bau = () => { rest = raeume[raum]; an = VOLL; for (let i = 0; i < A; i++) if (rest >> i & 1) an ^= kreuz(i); minZ = bits(kurz(rest)); zuege = 0; kn.forEach(b => b.classList.remove('tipp')); set('r', `${raum + 1}/${RAUM}`); N.reihe(reihe, RAUM, i => i < raum ? 'ok' : i === raum ? 'da' : ''); zeig(); };
      const druck = b => {
        if (z !== 'spiel') return; const i = kn.indexOf(b); an ^= kreuz(i); rest ^= 1 << i; zuege++; kn.forEach(x => x.classList.remove('tipp')); N.ton(200 + bits(an) * 22, .09, 'triangle', .28, 300 + bits(an) * 30); const mi = [i % n, Math.floor(i / n)], weit = k => Math.abs(k % n - mi[0]) + Math.abs(Math.floor(k / n) - mi[1]); kn.forEach((x, k) => { if (kreuz(i) >> k & 1) N.anim(ctx, x.firstChild, [{ transform: `rotate${k % n === mi[0] && k !== i ? 'X' : 'Y'}(${k < i ? '' : '-'}180deg)` }, { transform: 'none' }], 230, { delay: weit(k) * 45, fill: 'backwards' }); }); CK.fx.mitte(b, { n: 5, kraft: .5, farben: [CK.farbe('acc'), CK.farbe('zwei')] }); if (an !== VOLL) return zeig();
        z = 'pause'; const s = (performance.now() - t0) / 1000, p = Math.max(20, 100 + Math.round(60 * minZ / Math.max(minZ, zuege)) + Math.round(40 * klemm(1 - (s - K.s * .3) / (K.s * (1 + raum * .4)), 0, 1)) - tipps * 15); punkte += p; alleZ += zuege; alleMin += minZ; alleT += s; if (zuege <= minZ && !tipps) perfekt++;
        zeig(); set('p', num(punkte)); CK.sound('win'); N.welle(ctx, kn.map(x => x.firstChild), k => weit(k) + 1); jubel(ctx, feld, `+${p}, ` + (zuege <= minZ ? T('kürzester Weg', 'shortest way') : T(`${zuege} statt ${minZ} Züge`, `${zuege} moves, ${minZ} possible`)), 1040, 380); raum++; erg.push([raum, `${zuege} / ${minZ}`, num(s, 1) + ' s', num(p)]); N.reihe(reihe, RAUM, k => k < raum ? 'ok' : '');
        ctx.after(() => { if (raum >= RAUM) { z = 'ende'; ctx.finish({ score: punkte, extra: tafel(T('Deine Gitter', 'Your grids'), [T('Gitter', 'Grid'), T('Züge / nötig', 'Moves / needed'), T('Zeit', 'Time'), T('Punkte', 'Points')], erg), note: perfekt === RAUM ? T('Alle Gitter auf dem kürzesten Weg gelöst.', 'Every grid solved the shortest way.') : '', facts: [[T('Kürzester Weg', 'Shortest solution'), `${perfekt}/${RAUM}`], [T('Züge', 'Moves'), T(`${alleZ} (mind. ${alleMin})`, `${alleZ} (min. ${alleMin})`)], [T('Zeit je Gitter', 'Time per grid'), num(alleT / RAUM, 1) + ' s'], [T('Tipps', 'Hints'), num(tippsG)]] }); return; } tipps = 0; z = 'spiel'; t0 = performance.now(); bau(); kn.forEach((x, k) => N.anim(ctx, x.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 200, { delay: (k % n + Math.floor(k / n)) * 22, fill: 'backwards' })); }, 1050);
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
  .g-rohre .nx-brett button{width:var(--z);height:var(--z);padding:0;background:var(--deep);border:2px solid var(--bg);transition:background .09s}
  @media(hover:hover){.g-rohre .nx-brett button:not(.an):hover{background:color-mix(in srgb,var(--deep),var(--ink) 16%)}}
  .g-rohre .nx-brett button.an{background:var(--acc);transition-delay:var(--w,0s)}
  .g-rohre .nx-brett button>svg{width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
  .g-rohre .d{transition:transform .16s cubic-bezier(.3,1.5,.5,1);transform-origin:50px 50px}
  .g-rohre .rohr{stroke:var(--ink);stroke-width:14;transition:stroke .09s,stroke-width .12s}.g-rohre .an .rohr{stroke:var(--acci);stroke-width:30;transition-delay:var(--w,0s)}
  .g-rohre .topf{fill:var(--ink)}.g-rohre .an .topf{fill:var(--acci);r:27px;transition:r .12s var(--w,0s),fill .09s var(--w,0s)}
  .g-rohre .quelle{fill:var(--dunkel)}.g-rohre .kern{fill:var(--zwei)}
  .g-rohre .tank{position:relative;height:clamp(20px,8vh,64px);flex:1;overflow:hidden;background:var(--deep);transform:skewX(var(--s))}.g-rohre .tank i{position:absolute;inset:0;background:var(--acc);transform-origin:0 50%;transform:scaleX(0);transition:transform .25s cubic-bezier(.2,.8,.2,1)}
  ${BREIT}{.g-rohre .tank{flex:none;margin:0 -20px 0 6px}}
  @media(max-width:899px) and (min-height:481px){.g-rohre .nx-re{display:grid;grid-template-columns:1fr 1fr;align-items:end}.g-rohre .tank{margin-top:4px;height:22px}}`);
  CK.game({
    id: 'rohre', key: '', name: T('Leitungen', 'Conduits'), group: 'mind', desc: T('Drehen, bis alles verbunden ist', 'Turn until it all connects'), scoreLabel: T('Zeit für drei Netze', 'Time for three networks'),
    how: T('Dreh die Stücke, bis jedes mit der Quelle (Quadrat) verbunden ist. Verbundene Stücke sind dicker und farbig. Drei Netze, die Zeit läuft.', 'Turn the pieces until every one connects to the source (square). Connected pieces are thicker and coloured. Three networks against the clock.'),
    icon: I_ROHR, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'low', par: N.par(38, 80, 150), format: v => N.uhr(v * 1000), limit: [5, 7200],
    mount(ctx) {
      const G = { leicht: [3, 4, 4], mittel: [4, 5, 6], schwer: [6, 7, 7] }[ctx.opts.stufe], D = [[0, -1], [1, 0], [0, 1], [-1, 0]], dreh = (m, k) => { k &= 3; return ((m << k) | (m >> (4 - k))) & 15; };
      // Zufälliger Baum über alle Felder, danach verdreht: immer lösbar.
      const netz = n => { const A = n * n, m = Array(A).fill(0), q = Math.floor(n / 2) * n + Math.floor(n / 2), drin = new Set([q]), rand = [q]; while (drin.size < A) { const li = CK.rand() < .7 ? rand.length - 1 : CK.rnd(0, rand.length - 1), i = rand[li], x = i % n, y = Math.floor(i / n), o = CK.shuffle([0, 1, 2, 3]).filter(d => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < n && b < n && !drin.has(b * n + a); }); if (!o.length || bits(m[i]) >= 3) { rand.splice(li, 1); if (!rand.length) { for (const k of drin) if (bits(m[k]) < 4) rand.push(k); } if (o.length && bits(m[i]) === 3 && rand.length < 2) { /* weiter unten */ } else continue; } if (!o.length) continue; const d = o[0], j = (y + D[d][1]) * n + x + D[d][0]; m[i] |= 1 << d; m[j] |= 1 << ((d + 2) & 3); drin.add(j); rand.push(j); } return { n, q, soll: m, k: m.map(v => v === 5 || v === 10 ? CK.rnd(0, 1) : v === 15 ? 0 : CK.rnd(0, 3)) }; };
      const netze = G.map(n => { let a; do a = netz(n); while (a.k.filter((k, i) => dreh(a.soll[i], k) !== a.soll[i]).length < n * n * .5); return a; });
      ctx.el.innerHTML = N.seite([['t', num(0, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group"></div></div><div class="nx-re"><div><p class="nx-was"><b data-n>1/3</b> ${T('Netz', 'Network')}</p><div class="nx-reihe" aria-hidden="true"></div></div><div><p class="nx-was"><b data-f>0</b> ${T('verbunden', 'connected')}</p><div class="tank" aria-hidden="true"><i></i></div></div></div>`;
      const feld = $('.nx-feld', ctx.el), set = N.gross(ctx), tank = $('.tank i', ctx.el), reihe = $('.nx-reihe', ctx.el); let brett = $('.nx-brett', feld), nr = 0, z = 'start', t0 = 0, summe = 0, a, winkel = [], maske = [], an = new Map(), zuege = 0, noetig = 0, zeiten = [], erg = [], vorZ = 0, vorN = 0;
      // Verbundene Stücke mit ihrem Abstand zur Quelle
      const fluss = () => { const s = new Map([[a.q, 0]]), l = [a.q]; while (l.length) { const i = l.shift(), x = i % a.n, y = Math.floor(i / a.n); D.forEach(([dx, dy], d) => { if (!(maske[i] >> d & 1)) return; const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= a.n || v >= a.n) return; const j = v * a.n + u; if (!s.has(j) && maske[j] >> ((d + 2) & 3) & 1) { s.set(j, s.get(i) + 1); l.push(j); } }); } return s; };
      const zeig = () => { const neu = fluss(); const frisch = [...neu.keys()].filter(i => !an.has(i)), ab = Math.min(...frisch.map(i => neu.get(i))); [...brett.children].forEach((b, i) => { if (neu.has(i) && !an.has(i)) { const w = Math.min(9, neu.get(i) - ab) * 42; b.style.setProperty('--w', w + 'ms'); if (an.size && z === 'spiel') N.anim(ctx, b.firstChild, [{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], 200, { delay: w }); } b.classList.toggle('an', neu.has(i)); }); tank.style.transform = `scaleX(${neu.size / (a.n * a.n)})`; const mehr = neu.size - an.size; an = neu; set('f', `${an.size}/${a.n * a.n}`); N.daten(feld, { zustand: z, netz: nr + 1, rest: a.soll.map((s, i) => { let k = 0; while (dreh(maske[i], k) !== s) k++; return k; }).join('') }); return mehr; };
      const bau = () => {
        a = netze[nr]; an = new Map(); maske = a.soll.map((s, i) => dreh(s, a.k[i])); winkel = a.k.map(k => k * 90); a.soll.forEach((s, i) => { let k = 0; while (dreh(maske[i], k) !== s) k++; noetig += k; });
        const e = h(`<div class="nx-brett" role="group" aria-label="${T('Leitungen', 'Conduits')}" style="--n:${a.n}">${a.soll.map((m, i) => { const arm = D.filter((_, d) => m >> d & 1).map(([x, y]) => `${50 + x * 54} ${50 + y * 54}`), w = arm.length > 1 ? `M${arm[0]}L50 50L${arm[1]}` + arm.slice(2).map(e => `M50 50L${e}`).join('') : `M50 50L${arm[0]}`; return `<button type="button" aria-label="${T(`Leitung Reihe ${Math.floor(i / a.n) + 1}, Spalte ${i % a.n + 1}`, `Conduit row ${Math.floor(i / a.n) + 1}, column ${i % a.n + 1}`)}"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="d" style="transform:rotate(${winkel[i]}deg)" fill="none" stroke-linecap="butt" stroke-linejoin="round"><path class="rohr" d="${w}"/></g>${i === a.q ? '<rect class="quelle" x="25" y="25" width="50" height="50" /><rect class="kern" x="40" y="40" width="20" height="20" />' : bits(m) === 1 ? '<circle class="topf" cx="50" cy="50" r="17"/>' : ''}</svg></button>`; }).join('')}</div>`); brett.replaceWith(e); brett = e; set('n', `${nr + 1}/3`); N.reihe(reihe, 3, i => i < nr ? 'ok' : i === nr ? 'da' : ''); zeig();
      };
      const dreheEins = (b, rueck) => {
        if (z !== 'spiel') return; const i = [...brett.children].indexOf(b); if (i < 0) return; maske[i] = dreh(maske[i], rueck ? 3 : 1); winkel[i] += rueck ? -90 : 90; $('.d', b).style.transform = `rotate(${winkel[i]}deg)`; zuege++; const m = zeig(); if (m > 0) N.gut(Math.min(14, Math.floor(an.size / (a.n * a.n) * 12) + 1)); else N.ton(260, .05, 'triangle', .2, 190);
        if (an.size < a.n * a.n) return; const s = (performance.now() - t0) / 1000; summe += s; zeiten.push(s); z = 'pause'; zeig(); CK.sound('win'); [...brett.children].forEach((x, k) => N.anim(ctx, x, [{ scale: 1 }, { scale: 1.1, background: 'var(--zwei)' }, { scale: 1 }], 300, { delay: an.get(k) * 32 })); jubel(ctx, feld, nr < 2 ? T('Verbunden, ', 'Connected, ') + N.uhr(s * 1000) : N.uhr(summe * 1000), 1040, 360); nr++; erg.push([`${nr} (${a.n} × ${a.n})`, `${zuege - vorZ} / ${noetig - vorN}`, N.uhr(s * 1000)]); vorZ = zuege; vorN = noetig; N.reihe(reihe, 3, k => k < nr ? 'ok' : '');
        ctx.after(() => { if (nr > 2) { z = 'ende'; return ctx.finish({ score: Math.round(summe * 10) / 10, extra: tafel(T('Deine Netze', 'Your networks'), [T('Netz', 'Network'), T('Drehungen / nötig', 'Turns / needed'), T('Zeit', 'Time')], erg), facts: [[T('Schnellstes Netz', 'Fastest network'), N.uhr(Math.min(...zeiten) * 1000)], [T('Drehungen', 'Turns'), num(zuege)], [T('Nötig gewesen', 'Turns needed'), num(noetig)], [T('Zeit je Stück', 'Time per piece'), num(summe / G.reduce((q, n) => q + n * n, 0), 1) + ' s']] }); } bau(); z = 'spiel'; zeig(); t0 = performance.now(); groesse(); }, 1050);
      };
      const groesse = () => { const n = a.n, [b, ho] = platz(feld), w = Math.floor(Math.min((b - 24) / n, (ho - 28) / n, 210)); brett.style.setProperty('--z', w + 'px'); };
      bau(); groesse(); const ro = new ResizeObserver(groesse); ro.observe(feld); ctx.clean(() => ro.disconnect());
      N.los(ctx, feld, { icon: I_ROHR, zu: true, text: N.isTouch() ? T('Tippen dreht ein Stück. Alle müssen mit der Quelle verbunden sein.', 'Tap to turn a piece. All of them have to connect to the source.') : T('Klick dreht ein Stück, Rechtsklick dreht zurück. Alle müssen mit der Quelle verbunden sein.', 'Click to turn a piece, right click to turn it back. All of them have to connect to the source.'), fn() {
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
  .g-minen .nx-brett::before{content:"";position:absolute;inset:-6px;background:var(--dunkel)}
  .g-minen .nx-brett button{position:relative;width:var(--z);height:var(--z);display:block;padding:2px;-webkit-touch-callout:none}
  .g-minen .nx-brett span{--f:var(--zwei);--fi:var(--bi);background:var(--f);color:var(--fi);box-shadow:inset 0 calc(var(--z)*-.1) 0 #00000038;font:italic 900 calc(var(--z)*.6)/1 var(--ui);font-stretch:108%}
  .g-minen .nx-brett .hell span{--f:var(--acc);--fi:var(--acci)}
  @media(hover:hover){.g-minen .nx-brett button:not(.auf,.bumm):hover span{box-shadow:inset 0 0 0 5px var(--fi)}}
  .g-minen .nx-brett button:not(.auf):active span{box-shadow:none;scale:.92}
  .g-minen .nx-brett .auf span{background:var(--deep);color:var(--ink);box-shadow:none}
  .g-minen .nx-brett .mi span{background:var(--dunkel);color:#fff;box-shadow:none}.g-minen .nx-brett .bumm span{background:var(--ink);color:var(--bg);box-shadow:inset 0 0 0 5px var(--bg)}
  .g-minen .mine{fill:currentColor;stroke:currentColor}
  .g-minen .nx-brett button:focus-visible{outline-color:#fff;outline-offset:-4px;z-index:3}
  .g-minen .nx-brett svg{width:72%;height:72%}`);
  CK.css('.g-minen .nx-brett .irrt span{background:#fff;color:#120A08}');
  CK.game({
    id: 'minen', key: '', name: T('Minenfeld', 'Minefield'), group: 'mind', desc: T('Aufdecken ohne Raten', 'Uncover without guessing'), scoreLabel: T('Punkte', 'Points'),
    how: T('Jede Zahl sagt, wie viele Minen direkt daneben liegen. Deck alles andere auf. Du musst nie raten, es geht immer mit Logik. Stimmen die Flaggen um eine Zahl, deckt ein Druck auf die Zahl den Rest auf.', 'Each number tells you how many mines touch it. Uncover everything else. You never have to guess, logic always works. Once a number has all its flags, press the number to uncover the rest.'),
    icon: I_MINE, isNew: true, tags: ['logik', 'rätsel'], level: 'stufe', opts: [N.stufe()], better: 'high', par: N.par(760, 730, 690), unit: T('Punkte', 'points'), limit: [0, 1000],
    mount(ctx) {
      const K = { leicht: { a: 7, b: 8, m: 8, s: 60 }, mittel: { a: 7, b: 10, m: 13, s: 130 }, schwer: { a: 7, b: 12, m: 18, s: 240 } }[ctx.opts.stufe];
      ctx.el.innerHTML = N.seite([['m', K.m, T('Minen übrig', 'Mines left')], ['f', '0 %', T('aufgedeckt', 'uncovered')], ['t', num(0, 1) + ' s', T('Zeit', 'Time')]]) + `<div class="nx-feld nx-denk"><div class="nx-brett" role="group" aria-label="${T('Minenfeld', 'Minefield')}"></div></div><div class="nx-re"><div class="nx-leiste"><button class="btn" type="button" data-graben aria-pressed="true">${T('Aufdecken', 'Uncover')}</button><button class="btn" type="button" data-flagge aria-pressed="false">${T('Flagge setzen', 'Place flag')}</button></div></div>`;
      const feld = $('.nx-feld', ctx.el), brett = $('.nx-brett', feld), set = N.gross(ctx), hoch = feld.clientWidth < 620, n = hoch ? K.a : K.b, r = hoch ? K.b : K.a, A = n * r, FREI = A - K.m; passt(ctx, feld, brett, n, r, { rand: 18, min: hoch ? 36 : 50, max: 130 }); brett.style.setProperty('--n', n);
      brett.innerHTML = Array.from({ length: A }, (_, i) => `<button type="button"${(i % n + Math.floor(i / n)) % 2 ? '' : ' class="hell"'}><span></span></button>`).join(''); const kn = [...brett.children];
      const nb = kn.map((_, i) => { const x = i % n, y = Math.floor(i / n), l = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && x + a < n && y + b >= 0 && y + b < r) l.push(i + b * n + a); return l; });
      let minen = null, z = 'start', offen = new Set(), flaggen = new Set(), t0 = 0, modus = 'graben', graben = 0, schnell = 0;
      const FLAGGE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 45V4" stroke="currentColor" stroke-width="7"/><path d="M14 3l31 14-31 14z" fill="currentColor"/></svg>', FALSCH = FLAGGE.replace('</svg>', '<path d="M4 4l40 40M44 4L4 44" stroke="var(--err)" stroke-width="8"/></svg>'), MINE = '<svg class="mine" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3v42M3 24h42M9 9l30 30M39 9L9 39" stroke-width="5"/><circle cx="24" cy="24" r="13" stroke="none"/></svg>';
      const zahl = i => nb[i].reduce((s, j) => s + minen.has(j), 0);
      const name = i => { const p = T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}: `, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: `); kn[i].setAttribute('aria-label', p + (offen.has(i) ? (zahl(i) || T('leer', 'empty')) : flaggen.has(i) ? T('Flagge', 'flag') : T('zugedeckt', 'covered'))); };
      const melde = () => { set('m', num(K.m - flaggen.size)); set('f', num(offen.size / FREI * 100) + ' %'); N.daten(feld, { zustand: z, offen: offen.size, sicher: minen && z === 'spiel' ? kn.findIndex((_, i) => !offen.has(i) && !minen.has(i)) : '', mine: minen ? [...minen][0] : '' }); };
      const lege = s => { const tabu = new Set([s, ...nb[s]]), pl = kn.map((_, i) => i).filter(i => !tabu.has(i)); for (let v = 0; v < 900; v++) { const m = new Set(CK.shuffle(pl).slice(0, K.m)); if (logisch(A, nb, m, s)) { minen = m; break; } if (v === 899) minen = m; } };
      const zeigFeld = (i, d) => { const b = kn[i], s = b.firstChild; b.classList.add('auf'); const q = zahl(i); s.textContent = q || ''; name(i); const f = b.classList.contains('hell') ? 'acc' : 'zwei'; N.anim(ctx, s, [{ background: `var(--${f})`, color: `var(--${f})`, scale: 1, rotate: '0deg' }, { background: 'var(--ink)', color: 'var(--ink)', scale: .5, rotate: '12deg', offset: .4 }, { background: 'var(--deep)', scale: 1.12, offset: .75 }, { scale: 1, rotate: '0deg' }], 260, { delay: Math.min(520, d * 42), fill: 'backwards' }); };
      const auf = start => { let l = [[start, 0]], neu = 0; while (l.length) { const [i, d] = l.shift(); if (offen.has(i) || flaggen.has(i) && i !== start) continue; offen.add(i); neu++; zeigFeld(i, d); if (!zahl(i)) for (const j of nb[i]) if (!offen.has(j)) l.push([j, d + 1]); } return neu; };
      const schluss = (sieg, wo) => {
        const s = (performance.now() - t0) / 1000; z = 'ende'; melde(); let p = Math.round(offen.size / FREI * 400);
        if (sieg) { p = 600 + Math.round(400 * klemm(1 - (s - K.s * .25) / (K.s * 1.5), 0, 1)); jubel(ctx, feld, T('Alles frei', 'All clear'), 1290, 480); CK.sound('win'); N.welle(ctx, kn.map(b => b.firstChild), i => i % n + Math.floor(i / n), { f: 'acc', je: 34 }); [...minen].forEach((i, k) => ctx.after(() => { kn[i].firstChild.innerHTML = FLAGGE; CK.fx.stoss(kn[i], .3); }, k * 30)); }
        else { const weit = i => Math.hypot(i % n - wo % n, Math.floor(i / n) - Math.floor(wo / n)); kn[wo].classList.add('bumm'); CK.sound('error'); N.puff(.5, .4, 900); N.anim(ctx, brett, [{ translate: '0 0' }, { translate: '-14px 7px' }, { translate: '11px -6px' }, { translate: '-5px 3px' }, { translate: '0 0' }], 300); kn.forEach((b, i) => N.anim(ctx, b.firstChild, [{ scale: 1 }, { scale: .8 }, { scale: 1 }], 220, { delay: weit(i) * 60 })); // richtige Flaggen bleiben stehen, falsche sind durchgestrichen
          [...flaggen].filter(i => !minen.has(i)).forEach(i => ctx.after(() => { kn[i].classList.add('irrt'); kn[i].firstChild.innerHTML = FALSCH; CK.fx.pop(kn[i].firstChild, 2); }, weit(i) * 90)); [...minen].filter(i => !flaggen.has(i) || i === wo).forEach(i => ctx.after(() => { kn[i].classList.add('mi'); kn[i].firstChild.innerHTML = MINE; CK.fx.mitte(kn[i], { n: i === wo ? 34 : 9, kraft: i === wo ? 1.8 : .9 }); }, weit(i) * 90)); }
        ctx.after(() => ctx.finish({ score: p, note: sieg ? '' : T('Das war eine Mine. Ein fertiges Feld gibt mindestens 600 Punkte.', 'That was a mine. A finished field gives at least 600 points.'), facts: [[T('Aufgedeckt', 'Uncovered'), num(offen.size / FREI * 100) + ' %'], [T('Zeit', 'Time'), N.uhr(s * 1000)], [T('Klicks', 'Clicks'), num(graben)], [T('Größte Fläche', 'Largest opening'), num(schnell)], ...(flaggen.size ? [[T('Flaggen richtig', 'Correct flags'), `${[...flaggen].filter(i => minen.has(i)).length}/${flaggen.size}`]] : [])] }), sieg ? 1300 : 1500);
      };
      const flagge = i => { if (z !== 'spiel' || offen.has(i)) return; if (flaggen.has(i)) { flaggen.delete(i); kn[i].firstChild.innerHTML = ''; CK.sound('tick'); } else { flaggen.add(i); kn[i].firstChild.innerHTML = FLAGGE; N.ton(520, .08, 'triangle', .28, 700); N.anim(ctx, kn[i].firstChild.firstChild, [{ translate: '0 -60%', scale: 1.5 }, { translate: '0 0', scale: .9, offset: .7 }, { scale: 1 }], 170); } name(i); melde(); };
      const grab = i => {
        if (z !== 'spiel' || flaggen.has(i)) return; let ziele = [i];
        if (offen.has(i)) { if (!zahl(i) || nb[i].filter(j => flaggen.has(j)).length !== zahl(i)) { if (zahl(i)) { for (const j of nb[i]) if (!offen.has(j) && !flaggen.has(j)) CK.fx.pop(kn[j].firstChild, -1.5); CK.fx.nein(kn[i].firstChild); } return; } ziele = nb[i].filter(j => !offen.has(j) && !flaggen.has(j)); if (!ziele.length) return; }
        if (!minen) { lege(i); t0 = performance.now(); } graben++; const m = ziele.find(j => minen.has(j)); if (m !== undefined) return schluss(false, m);
        let neu = 0; for (const j of ziele) neu += auf(j); schnell = Math.max(schnell, neu); if (neu > 7) CK.fx.mitte(kn[i], { n: Math.min(30, neu), kraft: 1.2 }); if (neu > 3) { N.gut(Math.min(12, neu >> 1)); N.puff(.15, .15, 1500); } else CK.sound('click'); melde(); if (offen.size >= FREI) schluss(true);
      };
      const setModus = m => { modus = m; $('[data-graben]', ctx.el).setAttribute('aria-pressed', m === 'graben'); $('[data-flagge]', ctx.el).setAttribute('aria-pressed', m === 'flagge'); }; melde();
      kn.forEach((b, i) => b.setAttribute('aria-label', T(`Reihe ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}: zugedeckt`, `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: covered`)));
      N.los(ctx, feld, { icon: I_MINE, text: N.isTouch() ? T('Tippen deckt auf, lange drücken setzt eine Flagge.', 'Tap to uncover, press and hold to place a flag.') : T('Links aufdecken, rechts Flagge setzen. Mit Tastatur: Pfeile, Leertaste, F.', 'Left click to uncover, right click to flag. Keyboard: arrows, space, F.'), fn() {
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
