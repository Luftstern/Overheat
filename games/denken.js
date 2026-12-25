/* Denken: Sequenz, Zahlenspeicher, Musterblick, Schulte-Tabelle, Farbfalle. */
{
  const { T, h, num, rnd, pick, shuffle, $, feel } = CK, $$ = (q, e) => [...e.querySelectorAll(q)];
  /* Sequenz, Muster und Schulte teilen sich den Aufbau: links die Hauptzahl riesig auf einer schrägen Fläche, in der Mitte das Raster, rechts Ansage und Nebenwerte. Am Handy untereinander.
     --kachel Feld in Ruhe, .an gezeigt oder gewählt, .falsch Fehler */
  const R = ':is(.g-sequenz,.g-muster,.g-schulte)';
  CK.css(`
  .stage>${R}.root{display:grid;grid-template:minmax(auto,1fr)/minmax(0,1fr) auto minmax(0,1fr);gap:0 clamp(20px,3vw,48px);align-items:center;isolation:isolate;overflow:hidden;padding:6px 0;--kachel:var(--dunkel);--kink:#fff}
  .stage>.g-muster.root,html:not([data-set=sunset]) .stage>${R}.root{--kachel:color-mix(in srgb,var(--deep),var(--acc) 26%);--kink:var(--ink)}html:not([data-set=sunset]) .stage>${R}.root{--kachel:color-mix(in srgb,var(--line),var(--acc) 14%)}
  ${R} .li{position:relative;align-self:stretch;display:flex;flex-direction:column;justify-content:center;padding:0 40px 0 var(--pad);font:italic 800 clamp(20px,2vw,28px)/1.1 var(--ui)}
  ${R} .li::before{content:"";position:absolute;z-index:-1;inset:-10px 0 -10px -30%;background:var(--deep);transform:skewX(var(--s))}
  ${R} .li b{display:block;font:italic 900 clamp(110px,min(36vh,17vw),330px)/.86 var(--ui);font-stretch:100%;letter-spacing:-.06em;margin-left:-.03em;font-variant-numeric:tabular-nums}
  ${R} .re{display:flex;flex-direction:column;justify-content:center;gap:30px;padding-right:var(--pad)}
  ${R} .zeile{position:relative;isolation:isolate;display:flex;align-items:center;min-height:104px;padding:14px 30px;font:italic 900 clamp(22px,2.2vw,31px)/1.08 var(--ui);color:#fff;text-wrap:balance}
  ${R} .zeile::before{content:"";position:absolute;z-index:-1;inset:0 -30vw 0 0;background:var(--dunkel);transform:skewX(var(--s))}
  ${R}:has(.feld:not(.zu)) .zeile{color:var(--acci)}${R}:has(.feld:not(.zu)) .zeile::before{background:var(--acc)}
  ${R}:has(.falsch):has(.feld.zu) .zeile{color:#120A08}${R}:has(.falsch):has(.feld.zu) .zeile::before{background:var(--b1)}
  ${R} .zeile:has(.btn){padding:0;color:var(--acci)}${R} .zeile:has(.btn)::before{background:var(--acc)}
  ${R} .zeile .btn{flex:1;align-self:stretch;margin-right:calc(var(--pad)*-1);clip-path:none;background:none;color:inherit;font-size:clamp(34px,4.2vw,60px);justify-content:flex-start;padding:0 34px}${R} .zeile:has(.btn:hover)::before{background:var(--dunkel)}${R} .zeile:has(.btn:hover){color:#fff}
  ${R} .wert{padding-left:16px;font:italic 700 18px/1.2 var(--ui)}${R} .wert b{display:block;font:italic 900 clamp(38px,4.4vw,62px)/1.05 var(--ui);font-variant-numeric:tabular-nums}
  ${R} .feld{--g:clamp(5px,1vh,9px);width:clamp(290px,min(100svh - 262px,46vw),820px);display:grid;grid-template-columns:repeat(var(--s2),minmax(0,1fr));gap:var(--g);user-select:none;-webkit-user-select:none}
  ${R} .feld button{position:relative;display:grid;place-items:center;aspect-ratio:1;padding:0;border:0;background:var(--kachel);color:var(--kink);font:italic 900 20px/1 var(--ui);font-stretch:108%;font-variant-numeric:tabular-nums}
  @media(hover:hover){${R} .feld:not(.zu) button:not(.an,.gut,.falsch,.weg,.rest):hover{background:color-mix(in srgb,var(--kachel),var(--kink) 22%)}}
  ${R} .feld button:focus-visible{outline:4px solid var(--weiss);outline-offset:-4px;z-index:2}
  ${R} .feld button:is(.an,.gut){background:var(--acc);color:var(--acci);z-index:1}
  ${R} .feld button.falsch{background:var(--b1);color:#120A08}
  ${R} .feld.zu button{cursor:default}

  .g-sequenz .feld button{font-size:clamp(34px,8vh,78px)}
  .stage .g-sequenz .feld:not(.zu) button.an{background:var(--zwei);color:var(--bi);box-shadow:0 0 0 7px var(--acc)}
  .g-sequenz .feld.zu button.an{box-shadow:0 0 0 7px var(--acc)}
  .g-sequenz .schritte{display:flex;flex-wrap:wrap;gap:4px;margin:10px 0 0;transform:skewX(var(--s))}.g-sequenz .schritte i{width:24px;height:24px;background:var(--deep)}.g-sequenz .schritte .da{background:var(--ink)}
  .stage .g-muster .feld .zeigt{background:var(--zwei);color:var(--bi)}
  .g-muster .feld .falsch::before,.g-muster .feld .falsch::after{content:"";position:absolute;width:62%;height:14%;background:#120A08;transform:rotate(45deg)}.g-muster .feld .falsch::after{transform:rotate(-45deg)}
  .g-muster .feld .rest{background:var(--weiss)}
  .g-muster .leben{display:flex!important;gap:7px;padding:4px 0 8px;transform:skewX(var(--s))}
  .g-muster .leben i{width:clamp(30px,3.6vw,52px);aspect-ratio:1;background:var(--acc)}.g-muster .leben .aus{background:var(--deep)}
  .g-schulte .feld button{font-size:clamp(18px,calc(min(100svh - 262px,100vw - 32px,820px) / var(--s2) * .46),110px)}
  @media(min-width:901px) and (min-height:481px){.g-schulte .werte{flex-direction:column}.g-schulte .wert b{font-size:clamp(60px,7vw,104px)}}
  .g-schulte .feld i{font-style:normal}
  .stage .g-schulte .feld .weg{cursor:default;background:var(--deep)}.g-schulte .feld .weg i{opacity:0}
  @media(max-width:760px) and (min-height:481px),(max-width:900px) and (orientation:portrait){
  .stage>${R}.root{grid-template:auto auto auto/minmax(0,1fr) auto;align-content:start;gap:12px 14px;align-items:end;padding:0 0 12px}
  ${R} .li{align-self:stretch;flex-direction:row;justify-content:flex-start;align-items:center;gap:12px;padding:8px 34px 8px var(--pad);font-size:20px}${R} .li b{flex:none;font-size:58px;line-height:.95}.g-schulte .li{padding-right:20px;font-size:17px}${R} .li::before{inset:0 0 0 -30%}
  ${R} .re{display:contents}${R} .werte{display:flex;gap:18px;padding-right:var(--pad);align-self:center}${R} .wert{padding:0;font-size:15px}${R} .wert b{font-size:30px}.g-muster .leben{padding:2px 0 7px;gap:4px}.g-muster .leben i{width:22px}.g-sequenz .schritte{display:none}
  ${R} .zeile{order:3;grid-column:1/-1;min-height:62px;margin-left:var(--pad);padding:8px 24px;font-size:22px}${R} .zeile .btn{font-size:34px;padding:0 28px;min-height:62px;margin:0}
  ${R} .platz{order:4;grid-column:1/-1;align-self:start;justify-self:center}${R} .feld{width:min(100vw - 28px,100svh - 494px,620px);min-width:264px}.g-schulte .feld{width:min(100vw - 28px,100svh - 270px,620px)}}
  @media(max-height:480px) and (orientation:landscape){.stage>${R}.root{padding:2px 0}.stage ${R} .feld{--g:4px;width:min(46vw,calc(100dvh - 104px));min-width:0}${R} .li b{font-size:80px}${R} .li{font-size:17px}${R} .re{gap:8px}${R} .zeile{min-height:56px;padding:6px 20px;font-size:18px}${R} .zeile .btn{font-size:28px;min-height:56px}${R} .werte{display:flex;gap:16px}${R} .wert{font-size:14px;padding-left:4px}${R} .wert b{font-size:24px}.g-sequenz .schritte{display:none}.g-muster .leben i{width:20px}.g-schulte .feld button{font-size:clamp(14px,calc((100dvh - 104px) / var(--s2) * .5),60px)}}
  ${R} .werte{display:flex;gap:26px 34px;flex-wrap:wrap}

  .g-sequenz .schritte .x{background:var(--b1)}
  .g-muster .frist{position:absolute;left:0;right:calc(var(--pad)*-1);bottom:0;height:9px;transform:skewX(var(--s))}.g-muster .frist i{display:block;height:100%;background:var(--acc);transform:scaleX(0);transform-origin:0 50%}
  .g-farbfalle .antw button.war{background:var(--dunkel);color:#fff;box-shadow:inset 0 0 0 6px var(--acc)}
  /* Auswertung im Ergebnis */
  .denk-aus{--kachel:color-mix(in srgb,var(--deep),var(--ink) 22%)}.denk-aus h3+*{margin-top:12px}.denk-aus p{margin-top:10px}
  .denk-mini{display:grid;grid-template-columns:repeat(var(--s2),1fr);gap:3px;width:var(--w)}.denk-mini i{display:grid;place-items:center;aspect-ratio:1;background:var(--kachel);font:italic 900 18px/1 var(--ui)}
  .denk-mini .an{background:var(--acc)}.denk-mini .falsch{background:var(--b1);color:#120A08}.denk-mini .rest{background:none;box-shadow:inset 0 0 0 4px var(--acc)}
  .denk-folge{display:flex;flex-wrap:wrap;gap:12px 14px;margin-left:6px;transform:skewX(var(--s))}.denk-folge .offen{opacity:.4}
  .play .stage>:is(.g-zahlen,.g-farbfalle)>.hud{margin:0 -8px;padding-inline:calc(var(--pad) + 8px)}
  .g-zahlen .mitte{flex:1;display:flex;flex-direction:column;background:var(--deep);overflow:hidden;position:relative;isolation:isolate}
  .g-zahlen .mitte::before{content:"";position:absolute;z-index:-1;inset:0 58% 0 -10%;background:var(--bg);opacity:.6;transform:skewX(var(--s))}
  .g-zahlen .rest{height:20px;background:var(--line)}
  .g-zahlen .rest i{display:block;height:100%;background:var(--acc);transform:scaleX(0);transform-origin:left}
  .g-zahlen form{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(18px,4vh,38px);padding:16px var(--pad)}
  .g-zahlen .schirm{width:100%;display:flex;flex-direction:column;align-items:center;gap:clamp(18px,4vh,38px);user-select:none;-webkit-user-select:none}
  .g-zahlen .karten{--b:min(150px,24vh,calc((100vw - 2*var(--pad) - 24px)/var(--sp) - 8px));display:grid;grid-template-columns:repeat(var(--sp),var(--b));gap:8px;justify-content:center;transform:skewX(var(--s))}
  .g-zahlen .karten i{display:grid;place-items:center;height:calc(var(--b)*1.34);background:var(--dunkel);color:#fff;font:italic 900 calc(var(--b)*.92)/1 var(--ui);font-variant-numeric:tabular-nums}
  .g-zahlen .karten u{text-decoration:none;transform:skewX(8deg)}
  .g-zahlen .karten.zeig i{background:var(--zwei);color:var(--bi);box-shadow:-7px 7px 0 var(--dunkel)}
  .g-zahlen .karten i.voll{background:var(--acc);color:var(--acci)}.g-zahlen .karten i.dran{box-shadow:inset 0 calc(var(--b)*-.12) 0 var(--zwei)}html:not([data-set=sunset]) .g-zahlen .karten i:not(.voll){background:var(--line)}html:not([data-set=sunset]) .g-zahlen .karten.zeig i:not(.voll){background:var(--zwei)}
  .g-zahlen .karten.gut i{background:var(--zwei);color:var(--bi)}
  .g-zahlen .text{min-height:1.2em;font:italic 900 clamp(24px,2.8vw,38px)/1.2 var(--ui)}
  .g-zahlen form input{position:absolute;z-index:1;inset:0 0 90px;width:100%;opacity:0;border:0;font-size:24px;cursor:pointer}
  .g-zahlen form>.btn{position:relative;z-index:2;min-width:220px}.g-zahlen form.zu>.btn{visibility:hidden}.g-zahlen form.zu input{pointer-events:none}
  .g-zahlen .text .btn{min-height:96px;padding:0 60px;font-size:clamp(40px,5vw,62px);clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);position:relative;z-index:2}
  .zahlen-vergleich{container-type:inline-size;display:grid;gap:5px}
  .zahlen-vergleich p{margin-top:6px}
  .zahlen-vergleich div{display:flex;gap:3px;transform:skewX(var(--s));margin-left:6px}
  .zahlen-vergleich b{--zb:min(54px,calc((100cqw - 12px)/var(--n) - 3px));flex:none;width:var(--zb);font:italic 900 max(13px,calc(var(--zb)*.8))/1.4 var(--ui);font-variant-numeric:tabular-nums;text-align:center;background:var(--deep)}
  .zahlen-vergleich b.x{background:var(--b1);color:#120A08}

  .stage>.g-farbfalle.root{--b1:#FF4A4A;--b2:#FFE019;--b3:#2BD96B;--b4:#38A3FF}
  .g-farbfalle .wort{position:relative;isolation:isolate;flex:1;min-height:190px;display:grid;place-items:center;overflow:hidden;background:var(--dunkel);font:italic 900 clamp(90px,min(23vw,36vh),340px)/1 var(--ui);font-stretch:108%;letter-spacing:-.045em;user-select:none;-webkit-user-select:none}
  @media(min-height:481px){.g-farbfalle .regel~.wort{font-size:clamp(70px,min(19vw,27vh),260px)}}
  .g-farbfalle .wort>span{padding:.04em .22em .12em;border:12px dashed transparent}
  .g-farbfalle .wort.rahmen>span{border-color:#fff}
  .g-farbfalle .wort.falsch{box-shadow:inset 0 0 0 16px var(--b1)}
  .g-farbfalle .wort .btn{min-height:120px;padding:0 76px;font-size:clamp(46px,6vw,74px);letter-spacing:-.02em;clip-path:polygon(17px 0,100% 0,calc(100% - 17px) 100%,0 100%)}
  .g-farbfalle .uhr{height:16px;background:var(--deep)}.g-farbfalle .uhr i{display:block;height:100%;background:var(--acc);transform-origin:0 50%}
  .g-farbfalle .regel{padding:12px var(--pad);text-align:center;font:italic 900 clamp(20px,2.2vw,28px)/1.1 var(--ui);background:var(--deep)}.g-farbfalle:has(.rahmen) .regel{background:var(--weiss);color:var(--bg)}
  .g-farbfalle .antw{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:7px;margin:0 -14px;padding:7px 0;transform:skewX(var(--s))}
  .g-farbfalle .antw button{min-height:clamp(74px,13vh,112px);padding:6px 24px;border:0;background:var(--weiss);color:var(--bg);font:italic 900 clamp(26px,3vw,42px)/1.1 var(--ui);user-select:none;-webkit-user-select:none}
  .g-farbfalle .antw button>*{display:inline-block;transform:skewX(8deg)}
  @media(hover:hover){.g-farbfalle .antw button:hover{background:color-mix(in srgb,var(--weiss),var(--acc) 40%)}}
  .g-farbfalle .antw button:is(.down,:active){background:var(--acc);color:var(--acci)}
  .g-farbfalle .antw small{font-size:20px;font-weight:800;margin-right:16px}
  @media(max-height:480px){.g-farbfalle .wort{min-height:110px;font-size:84px}.g-farbfalle .wort .btn{min-height:70px;font-size:36px}.g-farbfalle .antw button{min-height:50px;font-size:24px}.g-farbfalle .regel{padding:4px}.g-zahlen form{padding-block:6px;gap:8px}.g-zahlen .schirm{gap:8px}.g-zahlen .text .btn{min-height:60px;font-size:32px}.g-zahlen form input{bottom:60px}.g-zahlen form>.btn{min-height:46px}}
  @media(max-width:760px) and (min-height:481px){.g-farbfalle .antw.vier{grid-template-columns:repeat(2,minmax(0,1fr))}.g-farbfalle .wort>span{border-width:7px}}`);

  const wuchtig = (ctx, el, n = 8, farben) => { if (ctx.reduced) return; CK.fx.stoss(el, .1); CK.fx.mitte(el, { n, farben }); };
  const wert = (k, v, text) => `<div class="wert"><b data-${k}>${v}</b>${text}</div>`;
  // Gerüst der drei Rasterspiele: Hauptzahl links, Raster mittig, Ansage und Nebenwerte rechts
  const dreier = ([k, v, text], platz, zeile, werte) => `<div class="li"><b data-${k}>${v}</b><span>${text}</span></div><div class="platz">${platz}</div><div class="re">${zeile ? '<div class="zeile" aria-live="polite"></div>' : ''}<div class="werte">${werte}</div></div>`;
  const hud = teile => `<div class="hud">${teile.map(([k, wert, text]) => `<div><b data-${k}>${wert}</b>${text}</div>`).join('')}</div>`;
  const setzer = ctx => (k, v, neu) => { const e = $(`[data-${k}]`, ctx.el); e.textContent = v; if (neu) CK.fx.pop(e, 2); };
  // Eigene Tonhöhe je Feld, fünf Töne je Oktave: klingt in jeder Reihenfolge sauber
  const klang = (i, t = .22, g = .3) => CK.tone(262 * 2 ** (Math.floor(i / 5) + [0, 2, 4, 7, 9][i % 5] / 12), t, 'triangle', g);
  // Ansage über dem Feld, darunter Fortschritt oder Restzeit
  const ansage = (zeile, unten) => { const s = document.createElement('span'); return t => { s.textContent = t; if (!s.isConnected) zeile.replaceChildren(s, unten); }; };
  // Balken läuft in ms leer, solange an() stimmt
  const ablauf = (ctx, i, ms, an) => { const t0 = performance.now(); ctx.frame(() => { const k = an() ? Math.max(0, 1 - (performance.now() - t0) / ms) : 0; i.style.transform = `scaleX(${k})`; if (!k) return false; }); };
  // Kleines Raster fürs Ergebnis, art(i) nennt die Klasse von Feld i
  const mini = (s, w, art) => `<div class="denk-mini" style="--s2:${s};--w:${w}px" aria-hidden="true">${Array.from({ length: s * s }, (_, i) => { const a = art(i) || ''; return `<i class="${a}">${a === 'falsch' && w > 60 ? '×' : ''}</i>`; }).join('')}</div>`;
  // Balken je Zeile, Länge = Wert: [Name, Wert, Text]; der größte trägt die Akzentfarbe
  const balken = l => { const m = Math.max(...l.map(x => x[1])); return `<ul class="tt-fl">${l.map(([n, v, t]) => `<li style="--l:${(v / m).toFixed(3)}"><code>${n}</code><span>${t}</span></li>`).join('')}</ul>`; };
  const levelText = v => 'Level ' + num(v, Number.isInteger(v) ? 0 : 1);
  const ziffer = e => { const m = !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^(?:Digit|Numpad)([1-9])$/.exec(e.code); return m ? +m[1] : 0; };
  // Tippen zählt beim Drücken; click mit detail 0 kommt von Enter, Leertaste oder Vorlesehilfen.
  const druck = (ctx, box, fn) => {
    ctx.on(box, 'pointerdown', e => { const b = e.target.closest('button'); if (b && !e.button) fn(b); });
    ctx.on(box, 'mousedown', e => e.preventDefault()); // kein Fokusrahmen auf zuletzt geklickten Tasten
    ctx.on(box, 'click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) fn(b); });
  };
  // Pfeiltasten bewegen den Fokus im Raster, weil Tab die Runde neu startet.
  const pfeile = (ctx, box, breite) => ctx.on(document, 'keydown', e => {
    const s = breite(), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -s, ArrowDown: s }[e.key], k = [...box.children]; if (!d || !k.length || feel.fremd(ctx, e) || (e.target.closest && e.target.closest('.opts'))) return;
    e.preventDefault(); const i = k.indexOf(document.activeElement), n = i + d; if (i < 0) return k[0].focus();
    if (Math.abs(d) === 1 && Math.floor(n / s) !== Math.floor(i / s)) return; if (k[n]) k[n].focus();
  });
  // Knopf "Start" mit Fokus; ruft fn einmal auf.
  const startKnopf = (ctx, ort, fn) => { const b = h('<button class="btn go big" type="button">Start</button>'); ort.replaceChildren(b); ctx.on(b, 'click', () => { if (!b.isConnected) return; b.remove(); ctx.start(); fn(); feel.zeig(ctx); }); b.focus({ preventScroll: true }); };

  CK.game({
    id: 'sequenz', key: 'S', name: T('Sequenz', 'Sequence'), group: 'mind', desc: T('Reihenfolge merken', 'Remember the order'), scoreLabel: T('Geschafftes Level', 'Level reached'),
    how: T('Merk dir, in welcher Reihenfolge die Felder farbig werden, und drück sie nach: per Klick, Nummernblock oder Zifferntasten. Leicht hat nur vier Felder. Schwer zeigt jede Runde nur noch das neue Feld.', 'Remember the order in which the cells change colour, then repeat it with clicks, the numpad or number keys. Easy has only four cells. Hard shows only the new cell each round.'),
    icon: '<path d="M6 6h10v10H6zM19 6h10v10H19zM32 6h10v10H32zM6 19h10v10H6zM32 19h10v10H32zM6 32h10v10H6zM19 32h10v10H19z"/><path fill="currentColor" d="M19 19h10v10H19zM32 32h10v10H32z"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 11, mittel: 9, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, FELDER = S === 'leicht' ? [3, 4, 1, 2] : [7, 8, 9, 4, 5, 6, 1, 2, 3];
      ctx.el.innerHTML = dreier(['l', 1, 'Level'], `<div class="feld zu" style="--s2:${S === 'leicht' ? 2 : 3}">${FELDER.map(n => `<button class="kappe" type="button" data-z="${n}"><span>${n}</span></button>`).join('')}</div>`, true, `<div class="wert"><b data-n>0/1</b>${T('Felder', 'Cells')}<div class="schritte" aria-hidden="true"><i></i></div></div>`);
      const schritte = $('.schritte', ctx.el), stufen = (n, L) => { schritte.innerHTML = Array.from({ length: L }, (_, k) => `<i${k < n ? ' class="da"' : ''}></i>`).join(''); };
      const set = setzer(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el), kappe = n => $(`[data-z="${n}"]`, feld);
      const folge = [], zeiten = []; let dran = false, i = 0, zuletzt = 0, lauf = 0, zeigt = false; const uhr = {};
      const licht = (n, ms) => { const k = kappe(n); clearTimeout(uhr[n]); k.classList.add('an'); if (!ctx.reduced) CK.fx.stoss(k, .05); uhr[n] = ctx.after(() => k.classList.remove('an'), ms); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const vorfuehren = () => {
        if (document.hidden) { zeigt = true; return; } // im verborgenen Tab nichts zeigen, away holt es nach
        const me = ++lauf, L = folge.length; zeigt = true; sperre(true); i = 0; set('l', L); set('n', `0/${L}`); stufen(0, L); zeile.textContent = S === 'schwer' && L > 1 ? T('Nur das neue Feld', 'Only the new cell') : T('Hinschauen', 'Watch');
        const takt = Math.max(S === 'leicht' ? 480 : 380, (S === 'leicht' ? 820 : 680) - L * 25); let p = S === 'schwer' ? L - 1 : 0;
        const zeig = () => { if (me !== lauf) return; if (p === L) { zeigt = false; sperre(false); zuletzt = performance.now(); zeile.textContent = T('Du bist dran', 'Your turn'); return; } licht(folge[p++], takt * .68); klang(folge[p - 1] - 1, takt * .68 / 1000); ctx.after(zeig, takt); };
        ctx.after(zeig, 500);
      };
      const runde = () => { let n; do n = rnd(1, FELDER.length); while (n === folge[folge.length - 1] && n === folge[folge.length - 2]); folge.push(n); vorfuehren(); if (folge.length > 1) set('l', folge.length, true); };
      // Tab verlassen, während die Folge läuft: anhalten und danach von vorn zeigen
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; zeile.textContent = T('Pause', 'Paused'); } else vorfuehren(); });
      // Ganze Folge als kleine Raster, am Fehler steht richtig gegen gedrückt, danach blass, was noch gekommen wäre
      const aufloesung = n => h(`<div class="denk-aus"><h3>${T('Die ganze Folge', 'The full sequence')}</h3><div class="denk-folge" role="img" aria-label="${folge.join(', ')}">${folge.map((z, k) => `<div${k > i ? ' class="offen"' : ''}>${mini(S === 'leicht' ? 2 : 3, 50, f => FELDER[f] === z ? 'an' : k === i && FELDER[f] === n ? 'falsch' : '')}</div>`).join('')}</div><p>${T(`Schritt ${i + 1}: Richtig war die ${folge[i]}, du hast die ${n} gedrückt.`, `Step ${i + 1}: it was ${folge[i]}, you pressed ${n}.`)}</p></div>`);
      const nimm = n => {
        if (!dran) return; const t = performance.now(); zeiten.push(t - zuletzt); zuletzt = t;
        if (n !== folge[i]) {
          sperre(true); ctx.sound('error'); kappe(n).classList.add('falsch'); kappe(folge[i]).classList.add('an'); clearTimeout(uhr[folge[i]]); CK.fx.nein(kappe(n)); CK.fx.pop(kappe(folge[i])); if (schritte.children[i]) schritte.children[i].className = 'x'; zeile.textContent = T(`Falsch, dran war die ${folge[i]}`, `Wrong, it was ${folge[i]}`);
          ctx.after(() => klang(folge[i] - 1, .4), 350); // so hätte es geklungen
          return ctx.after(() => ctx.finish({ score: folge.length - 1, facts: [[T('Gescheitert bei', 'Failed at'), T(`Feld ${i + 1} von ${folge.length}`, `Cell ${i + 1} of ${folge.length}`)], [T('Schnitt pro Feld', 'Average per cell'), num(zeiten.reduce((a, b) => a + b) / zeiten.length) + ' ms'], [T('Felder gedrückt', 'Cells pressed'), num(zeiten.length)]], extra: aufloesung(n) }), 1300);
        }
        klang(n - 1); CK.hitze.gut(); licht(n, 150); set('n', `${++i}/${folge.length}`); stufen(i, folge.length); if (!ctx.reduced) CK.fx.mitte(kappe(n), { n: 5 + Math.min(12, i) });
        if (i === folge.length) { sperre(true); zeile.textContent = T('Richtig', 'Correct'); wuchtig(ctx, $('[data-l]', ctx.el), 16); if (i % 5 === 0) ctx.sound('hit'); ctx.after(runde, 650); }
      };
      druck(ctx, feld, b => nimm(+b.dataset.z));
      ctx.on(document, 'keydown', e => { const n = ziffer(e); if (n && n <= FELDER.length && !feel.fremd(ctx, e)) nimm(n); });
      startKnopf(ctx, zeile, runde);
    }
  });

  // Zwei Nachbarn vertauscht ist der häufigste Merkfehler, den sagen wir an
  const dreher = (soll, ist) => { const x = [...soll].flatMap((c, i) => c !== ist[i] ? i : []), [a, b] = x; return soll.length === ist.length && x.length === 2 && b === a + 1 && soll[a] === ist[b] && soll[b] === ist[a] ? `<p>${T(`Stelle ${a + 1} und ${b + 1} vertauscht`, `Digits ${a + 1} and ${b + 1} swapped`)}</p>` : ''; };
  const vergleich = (soll, ist, rueck) => {
    const n = Math.max(soll.length, ist.length), reihe = (s, andere) => `<div style="--n:${n}">${[...s.padEnd(n, '–')].map((c, i) => `<b${c !== andere[i] ? ' class="x"' : ''}>${c}</b>`).join('')}</div>`;
    return h(`<div class="zahlen-vergleich"><p class="mute">${T(`Richtig${rueck ? ' (rückwärts)' : ''}`, `Correct${rueck ? ' (backward)' : ''}`)}</p>${reihe(soll, soll)}<p class="mute">${T('Deine Eingabe', 'Your answer')}</p>${reihe(ist, soll)}${dreher(soll, ist)}</div>`);
  };
  CK.game({
    id: 'zahlen', key: 'N', name: T('Zahlenspeicher', 'Number Memory'), group: 'mind', desc: T('Ziffern merken', 'Remember digits'), scoreLabel: T('Gemerkte Ziffern', 'Digits remembered'),
    how: T('Merk dir die Zahl, solange sie zu sehen ist, und tipp sie dann ein. Jede Runde kommt eine Ziffer dazu. Die Stufe bestimmt, wie lange du schauen darfst.', 'Memorise the number while it is on screen, then type it in. Each round adds one digit. The difficulty sets how long you get to look.'),
    icon: '<path d="M6 40h36M10 14l5-4v22M23 14a5 5 0 0 1 10 0c0 5-10 10-10 18h10"/><path d="M39 10v22"/>',
    opts: [feel.stufe(), { id: 'richtung', label: T('Richtung', 'Direction'), values: [['vor', T('Vorwärts', 'Forward')], ['rueck', T('Rückwärts', 'Backward')]], def: 'vor' }],
    variant: o => feel.key(o.richtung, o.stufe), tags: ['memory', 'numbers'],
    better: 'high', par: v => (v.startsWith('rueck') ? 7 : 9) + { leicht: 1, mittel: 0, schwer: -1 }[feel.hard(v)], format: v => num(v, Number.isInteger(v) ? 0 : 1) + T(' Ziffern', ' digits'),
    mount(ctx) {
      const rueck = ctx.opts.richtung === 'rueck';
      ctx.el.innerHTML = hud([['l', 3, T('Ziffern', 'Digits')], ['b', '–', T('Geschafft', 'Done')]]) + `<div class="mitte"><div class="rest"><i></i></div><form class="zu"><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" aria-label="${T('Gemerkte Zahl', 'Remembered number')}"><div class="schirm" aria-live="polite"><div class="karten" aria-hidden="true"></div><div class="text"></div></div><button class="btn go" type="submit" disabled>${T('Prüfen', 'Check')}</button></form></div>`;
      const set = setzer(ctx), schirm = $('.schirm', ctx.el), balken = $('.rest i', ctx.el), form = $('form', ctx.el), feld = $('input', form), knopf = $('button', form), karten = $('.karten', schirm), text = $('.text', schirm);
      let n = 3, gut = 0, zahl = '', dran = false, frage = 0, denk = 0, lauf = 0, zeigt = false; const [grund, je] = { leicht: [1200, 900], mittel: [800, 600], schwer: [500, 300] }[ctx.opts.stufe];
      // Karten: beim Zeigen hell mit Ziffern, danach leer und dunkel. Das echte Eingabefeld liegt unsichtbar darüber, die Karten zeigen, was drinsteht.
      const lege = (z, art = '') => { karten.className = 'karten ' + art; const sp = innerWidth < 640 && n > 6 ? Math.ceil(n / (n > 14 ? 3 : 2)) : n > 14 ? Math.ceil(n / 2) : n; karten.style.setProperty('--sp', sp); karten.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${art !== 'zeig' && z[i] ? 'voll' : art === '' && dran && i === z.length ? 'dran' : ''}"><u>${z[i] || ''}</u></i>`).join(''); if (art === 'zeig') { karten.removeAttribute('aria-hidden'); karten.setAttribute('role', 'text'); karten.setAttribute('aria-label', z); } else { karten.setAttribute('aria-hidden', 'true'); karten.removeAttribute('aria-label'); } };
      const sag = t => { text.textContent = t; };
      const zeig = () => {
        if (document.hidden) { zeigt = true; return; } // im verborgenen Tab nichts zeigen, away holt es nach
        const me = ++lauf; zeigt = true; zahl = String(rnd(1, 9)); while (zahl.length < n) zahl += rnd(0, 9);
        set('l', n, n > 3); feld.value = ''; feld.maxLength = n;
        lege(zahl, 'zeig'); sag(T('Merken', 'Memorise')); if (!ctx.reduced) [...karten.children].forEach((k, i) => k.animate([{ transform: 'translateY(-26px) scaleY(.6)' }, { transform: 'none' }], { duration: 120 + i * 18, easing: 'cubic-bezier(.1,.9,.2,1)' })); ctx.sound('tick');
        const dauer = grund + je * n, t0 = performance.now();
        ctx.frame(() => { const r = Math.max(0, 1 - (performance.now() - t0) / dauer); balken.style.transform = `scaleX(${r})`; if (!r || dran || me !== lauf) return false; });
        ctx.after(() => { if (me !== lauf) return; zeigt = false; balken.style.transform = 'scaleX(0)'; dran = true; frage = performance.now(); form.classList.remove('zu'); knopf.disabled = false; lege(''); sag(rueck ? T('Tipp die Zahl rückwärts ein', 'Type the number backward') : T('Welche Zahl war es?', 'What was the number?')); feld.focus(); }, dauer);
      };
      // Tab verlassen, während die Zahl zu sehen ist: danach kommt eine neue Zahl derselben Länge
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; lege(''); sag(T('Pause', 'Paused')); } else zeig(); });
      // Das Feld behält ab "Start" den Fokus, damit die Handy-Tastatur offen bleibt. Vorher tippen zählt nicht.
      ctx.on(feld, 'input', () => { feld.value = dran ? feld.value.replace(/\D/g, '') : ''; if (!dran) return; const vor = $$('.voll', karten).length; lege(feld.value); if (feld.value.length > vor) klang(+feld.value[feld.value.length - 1], .12, .2); if (feld.value.length > vor && !ctx.reduced) CK.fx.stoss(karten.children[feld.value.length - 1], .1); });
      ctx.on(feld, 'paste', e => e.preventDefault());
      ctx.on(form, 'submit', e => {
        e.preventDefault(); if (!dran) return; const ist = feld.value, soll = rueck ? [...zahl].reverse().join('') : zahl; if (!ist) return feld.focus();
        dran = false; denk += performance.now() - frage; knopf.disabled = true; form.classList.add('zu'); feld.focus();
        if (ist !== soll) { ctx.sound('error'); return ctx.finish({ score: gut, facts: [[T('Gescheitert bei', 'Failed at'), n + T(' Ziffern', ' digits')], [T('Falsche Stellen', 'Wrong digits'), [...soll].filter((c, i) => c !== ist[i]).length], [T('Schnitt pro Eingabe', 'Average per answer'), num(denk / (n - 2) / 1000, 1) + ' s']], extra: vergleich(soll, ist, rueck) }); }
        gut = n++; set('b', gut, true); CK.hitze.gut(); [...ist].forEach((c, k) => ctx.after(() => klang(+c, .14, .24), k * Math.min(70, 560 / gut))); karten.className = 'karten gut'; if (!ctx.reduced) for (const k of karten.children) CK.fx.mitte(k, { n: 5 }); sag(T('Richtig', 'Correct')); ctx.after(zeig, 800);
      });
      lege(''); startKnopf(ctx, text, () => { feld.focus(); zeig(); });
    }
  });

  CK.game({
    id: 'muster', key: 'K', name: T('Musterblick', 'Pattern Memory'), group: 'mind', desc: T('Felder einprägen', 'Memorise tiles'), scoreLabel: T('Geschafftes Level', 'Level reached'),
    how: T('Präg dir die farbigen Felder ein und klick sie danach aus dem Kopf an. Drei Fehler in einem Level kosten eines deiner drei Leben. Auf Schwer hast du nur ein Leben und weniger Zeit, auf Leicht siehst du alles länger.', 'Memorise the coloured tiles, then click them from memory. Three mistakes in a level cost one of your three lives. Hard gives you a single life and less time, Easy shows everything for longer.'),
    icon: '<path d="M6 6h36v36H6zM18 6v36M30 6v36M6 18h36M6 30h36"/><path fill="currentColor" d="M18 6h12v12H18zM6 30h12v12H6zM30 18h12v12H30z"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 12, mittel: 10, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, LEBEN = S === 'schwer' ? 1 : 3, [grund, je] = { leicht: [1500, 110], mittel: [1000, 60], schwer: [600, 40] }[S];
      ctx.el.innerHTML = dreier(['l', 1, 'Level'], '<div class="feld zu"></div>', true, wert('v', '', T('Leben', 'Lives')) + wert('f', '0/3', T('Fehler', 'Mistakes')));
      const set = setzer(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el);
      const frist = h('<div class="frist" aria-hidden="true"><i></i></div>'), sag = ansage(zeile, frist), ton = i => klang(s - 1 - Math.floor(i / s) + i % s); // nach rechts oben höher
      const leiste = $('[data-v]', ctx.el); leiste.className = 'leben'; leiste.innerHTML = '<i></i>'.repeat(LEBEN); leiste.setAttribute('role', 'img');
      const zeigLeben = () => { [...leiste.children].forEach((f, k) => f.classList.toggle('aus', k >= leben)); leiste.setAttribute('aria-label', T(`${leben} von ${LEBEN}`, `${leben} of ${LEBEN}`)); };
      let lauf = 0, zeigt = false, level = 1, leben = LEBEN, fehler = 0, s = 3, ziel = new Set(), offen = 0, dran = false, klicks = 0, treffer = 0, sauber = 0;
      const baue = () => { feld.style.setProperty('--s2', s); feld.innerHTML = Array.from({ length: s * s }, (_, i) => `<button type="button" data-i="${i}" aria-label="${T(`Reihe ${Math.floor(i / s) + 1}, Spalte ${i % s + 1}`, `Row ${Math.floor(i / s) + 1}, column ${i % s + 1}`)}"></button>`).join(''); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const runde = () => {
        if (document.hidden) { zeigt = true; return; } // im verborgenen Tab nichts zeigen, away holt es nach
        const me = ++lauf, m = Math.min(level + 2, 28); zeigt = true; s = 3; while (s < 7 && m / (s * s) > .45) s++;
        ziel = new Set(shuffle([...Array(s * s).keys()]).slice(0, m)); offen = m; fehler = 0; sperre(true); baue();
        set('l', level, level > 1); set('f', '0/3'); sag(T(`${m} Felder einprägen`, `Memorise ${m} tiles`));
        ctx.after(() => { if (me !== lauf) return; for (const i of ziel) feld.children[i].classList.add('an', 'zeigt'); ctx.sound('tick'); ablauf(ctx, frist.firstChild, grund + m * je, () => zeigt && me === lauf); }, 450);
        ctx.after(() => { if (me !== lauf) return; zeigt = false; baue();
          sperre(false); sag(T(`Noch ${offen} Felder`, `${offen} tiles left`)); }, 450 + grund + m * je);
      };
      // Tab verlassen, während das Muster zu sehen ist: danach kommt ein neues Muster im selben Level
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; baue(); sag(T('Pause', 'Paused')); } else runde(); });
      druck(ctx, feld, b => {
        if (!dran || b.className) return; klicks++;
        if (ziel.has(+b.dataset.i)) {
          treffer++; offen--; b.classList.add('an'); wuchtig(ctx, b, 5 + ziel.size - offen); ton(+b.dataset.i); CK.hitze.gut(); sag(offen === 1 ? T('Noch 1 Feld', '1 tile left') : T(`Noch ${offen} Felder`, `${offen} tiles left`));
          if (!offen) { sperre(true); level++; if (!fehler) sauber++; ctx.after(() => ctx.sound('hit'), 120); if (!ctx.reduced) for (const i of ziel) CK.fx.mitte(feld.children[i], { n: 4 }); sag(fehler ? T('Geschafft', 'Done') : T('Geschafft, ohne Fehler', 'Done, no mistakes')); ctx.after(runde, 750); }
          return;
        }
        b.classList.add('falsch'); CK.fx.nein(b); ctx.sound('error'); set('f', `${++fehler}/3`, true);
        if (fehler < 3) return;
        sperre(true); leben--; zeigLeben(); const fehlt = [...ziel].map(i => feld.children[i]).filter(e => !e.className); fehlt.forEach(e => e.classList.add('rest')); CK.fx.rein(fehlt, 40);
        sag(leben ? T(`Weiß fehlte noch. Leben: ${leben}`, `White ones were missing. Lives: ${leben}`) : T('Weiß fehlte noch. Kein Leben mehr', 'White ones were missing. No lives left'));
        const bild = [...feld.children].map(e => e.className);
        ctx.after(leben ? runde : () => ctx.finish({ extra: h(`<div class="denk-aus"><h3>${T(`Dein letztes Muster, Level ${level}`, `Your last pattern, level ${level}`)}</h3>${mini(s, 190, i => bild[i])}<p>${T(`${ziel.size - offen} gefunden, ${offen} übersehen (umrandet), ${fehler} falsch (×)`, `${ziel.size - offen} found, ${offen} missed (outlined), ${fehler} wrong (×)`)}</p></div>`), score: level - 1, facts: [[T('Genauigkeit', 'Accuracy'), num(treffer / klicks * 100) + ' %'], [T('Richtige Felder', 'Correct tiles'), num(treffer)], [T('Falsche Felder', 'Wrong tiles'), num(klicks - treffer)], [T('Level ohne Fehler', 'Levels without mistakes'), sauber], [T('Größtes Raster', 'Largest grid'), `${s}×${s}`]] }), 1600);
      });
      pfeile(ctx, feld, () => s); feld.style.setProperty('--s2', 3); baue(); zeigLeben(); startKnopf(ctx, zeile, runde);
    }
  });

  CK.game({
    id: 'schulte', key: 'Q', name: T('Schulte-Tabelle', 'Schulte Table'), group: 'mind', desc: T('Zahlen suchen', 'Find numbers'), scoreLabel: T('Zeit', 'Time'),
    how: T('Klick die Zahlen der Reihe nach an, mit der 1 startet die Zeit. Leicht blendet gefundene Zahlen aus. Auf Schwer tauschen nach jedem Treffer zwei Zahlen den Platz.', 'Click the numbers in order. The clock starts with 1. Easy hides the ones you have found. On Hard, two numbers swap places after every hit.'),
    icon: '<path d="M6 6h36v36H6zM24 6v36M6 24h36"/><path d="M13 12l3-2v10M30 12a3 3 0 0 1 6 0c0 3-6 5-6 8h6M12 29h6l-3 4a3 3 0 1 1-3 4M36 38V28l-5 7h7"/>',
    opts: [feel.stufe(), { id: 'groesse', label: T('Größe', 'Size'), values: [[3, '3×3'], [4, '4×4'], [5, '5×5'], [6, '6×6']], def: 5 }],
    variant: o => feel.key(String(o.groesse), o.stufe), tags: ['numbers'],
    better: 'low', par: v => ({ 3: 5, 4: 13, 5: 25, 6: 45 })[v[0]] * { leicht: .85, mittel: 1, schwer: 1.25 }[feel.hard(v)], format: v => num(v, 1) + ' s',
    mount(ctx) {
      const s = ctx.opts.groesse, hilfe = ctx.opts.stufe === 'leicht', tausch = ctx.opts.stufe === 'schwer', max = s * s;
      ctx.el.innerHTML = dreier(['z', 1, T('Als Nächstes', 'Next')], `<div class="feld" style="--s2:${s}">${shuffle([...Array(max).keys()]).map(i => `<button type="button" data-z="${i + 1}"><i>${i + 1}</i></button>`).join('')}</div>`, false, wert('t', num(0, 1), T('Sekunden', 'Seconds')) + wert('f', 0, T('Fehler', 'Mistakes')));
      const set = setzer(ctx), feld = $('.feld', ctx.el), key = feel.key(String(s), ctx.opts.stufe), uhrText = $('[data-t]', ctx.el).nextSibling, zeiten = []; let z = 1, t0 = 0, fehler = 0, zuletzt = 0, kette = 0, lang = 0, langZahl = 0; const uhr = {};
      // Zwischenzeiten der schnellsten Runde, 'ms,ms,…' je Rekordschlüssel. Nur brauchbar, wenn sie zum Rekord gehört: alte Rekorde haben keine.
      const daten = ctx.data && typeof ctx.data === 'object' ? ctx.data : {}, lies = () => { const l = typeof daten[key] === 'string' ? daten[key].split(',').map(Number) : []; return l.length === s && l.every((x, i) => Number.isFinite(x) && x > (i ? l[i - 1] : 0)) ? l : null; };
      const alt = lies(), vor = alt && Math.max(.1, Math.round(alt[s - 1] / 100) / 10) === ctx.best() ? alt : null;
      const auswertung = () => { const teil = l => l.map((x, i) => x - (i ? l[i - 1] : 0)), a = teil(zeiten), b = vor && teil(vor); return h(`<div class="denk-aus"><h3>${T('Zeit je Abschnitt', 'Time per section')}</h3>${balken(a.map((x, i) => [`${i * s + 1}–${(i + 1) * s}`, x, `${num(x / 1000, 1)} s${b ? `, ${x > b[i] ? '+' : '−'}${num(Math.abs(x - b[i]) / 1000, 1)} s ${T('zur Bestrunde', 'vs. best run')}` : ''}`]))}</div>`); };
      const blitz = (b, art) => { const n = [...feld.children].indexOf(b); clearTimeout(uhr[n]); b.classList.remove('gut', 'falsch'); b.classList.add(art); uhr[n] = ctx.after(() => b.classList.remove(art), 260); };
      druck(ctx, feld, b => {
        const n = +b.dataset.z, t = performance.now();
        if (n !== z) { if (n === z - 1 || (hilfe && n < z)) return; blitz(b, 'falsch'); CK.fx.nein(b); CK.fx.pop($('[data-z]', ctx.el), 2); kette = 0; ctx.sound('error'); if (t0) set('f', ++fehler); return; }
        if (!t0) { t0 = t; ctx.start(); ctx.frame(() => set('t', num((performance.now() - t0) / 1000, 1))); }
        else if (t - zuletzt > lang) { lang = t - zuletzt; langZahl = n; }
        kette = t - zuletzt < 900 ? kette + 1 : 0; zuletzt = t; z++; if (kette > 1) ctx.sound('combo', Math.min(14, kette)); else ctx.sound('click');
        if (n % s === 0) {
          zeiten.push(Math.round(t - t0)); const d = vor && (zeiten[zeiten.length - 1] - vor[zeiten.length - 1]) / 1000;
          if (vor && z <= max) { uhrText.data = `${num(Math.abs(d), 1)} s ${d <= 0 ? T('voraus', 'ahead') : T('zurück', 'behind')}`; CK.fx.pop(uhrText.parentElement); }
        }
        if (z > max) { const sek = Math.round((t - t0) / 100) / 10; const extra = auswertung(); if (!(CK.cur.play && CK.cur.play.frei) && !(alt && alt[s - 1] <= zeiten[s - 1])) daten[key] = zeiten.join();
          return ctx.finish({ extra, score: Math.max(.1, sek), facts: [[T('Fehler', 'Mistakes'), fehler], [T('Schnitt pro Zahl', 'Average per number'), num((t - t0) / (max - 1) / 1000, 2) + ' s'], [T('Längste Suche', 'Longest search'), `${num(lang / 1000, 1)} s`], [T('Schwerste Zahl', 'Hardest number'), langZahl]] }); }
        set('z', z); if (!ctx.reduced) { CK.fx.stoss(b, .1); CK.fx.mitte(b, { n: 5, kraft: .55 }); } if (hilfe) { b.classList.add('weg'); b.setAttribute('aria-disabled', 'true'); } else blitz(b, 'gut');
        if (tausch && max - z > 0) { // zwei noch gesuchte Zahlen tauschen, der Knopf selbst bleibt stehen
          const [p, q] = shuffle([...feld.children].filter(x => +x.dataset.z >= z)).slice(0, 2), a = p.dataset.z, c = q.dataset.z;
          for (const [x, v] of [[p, c], [q, a]]) { x.dataset.z = v; x.firstChild.textContent = v; if (!ctx.reduced && x.animate) x.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); }
        }
      });
      pfeile(ctx, feld, () => s);
    }
  });

  const TINTE = [[T('Rot', 'Red'), 'b1'], [T('Blau', 'Blue'), 'b4'], [T('Grün', 'Green'), 'b3'], [T('Gelb', 'Yellow'), 'b2']];
  CK.game({
    id: 'farbfalle', key: 'F', name: T('Farbfalle', 'Colour Trap'), group: 'mind', desc: T('Farbe statt Wort', 'Colour, not word'), scoreLabel: T('Richtige minus falsche', 'Correct minus wrong'),
    how: T('In welcher Farbe ist das Wort geschrieben? Was da steht, ist egal. Antworte per Klick oder mit den Zifferntasten, du hast 45 Sekunden. Auf Schwer gilt bei gestricheltem Rahmen das Gegenteil: Dann zählt das Wort.', 'What colour is the word written in? Ignore what it says. Answer with a click or the number keys, you have 45 seconds. On Hard, a dashed frame flips the rule: then the word counts.'),
    icon: '<path d="M6 10h36v28H6z"/><path d="M15 31l9-18 9 18M18.500 25h11"/><path d="M4 44h40"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['words'],
    better: 'high', par: v => ({ leicht: 45, mittel: 40, schwer: 28 })[feel.hard(v)], format: v => num(v, Number.isInteger(v) ? 0 : 1) + (Math.abs(v) === 1 ? T(' Punkt', ' point') : T(' Punkte', ' points')),
    mount(ctx) {
      const DAUER = 45000, S = ctx.opts.stufe, F = S === 'leicht' ? TINTE.slice(0, 3) : TINTE, alle = F.map((_, i) => i);
      ctx.el.innerHTML = hud([['t', num(45, 1), T('Sekunden', 'Seconds')], ['p', 0, T('Punkte', 'Points')], ['s', 0, T('Serie', 'Streak')]]) + `${S === 'schwer' ? `<div class="regel" aria-live="polite">${T('Ohne Rahmen: Farbe. Mit Rahmen: Wort.', 'No frame: colour. Frame: word.')}</div>` : ''}<div class="uhr" aria-hidden="true"><i></i></div><div class="wort"></div><div class="antw${F.length === 4 ? ' vier' : ''}" style="--n:${F.length}">${F.map(([n], i) => `<button type="button" data-i="${i}"><small class="desk">${i + 1}</small><span>${n}</span></button>`).join('')}</div>`;
      const set = setzer(ctx), wort = $('.wort', ctx.el), antw = $('.antw', ctx.el), regel = $('.regel', ctx.el), T45 = $('[data-t]', ctx.el), uhrI = $('.uhr i', ctx.el);
      let text = -1, tinte = -1, seit = 0, richtig = 0, falsch = 0, serie = 0, best = 0, summe = 0, laeuft = false, uhr, t0 = 0, weg = 0, rahmen = false, wort0 = -1, rahmen0 = false, gelesen = 0; const tief = {};
      // Je Fallenart [Antworten, richtige, ms]
      const FALLEN = S === 'schwer' ? [T('Ohne Rahmen: Farbe', 'No frame: colour'), T('Mit Rahmen: Wort', 'Frame: word'), T('Regel gerade gewechselt', 'Rule just changed')] : [T('Farbe stand eben als Wort da', 'Colour was the last word'), T('Alle anderen', 'All others')], stand = FALLEN.map(() => [0, 0, 0]);
      const auswertung = () => h(`<div class="denk-aus"><h3>${T('Zeit je Falle', 'Time per trap')}</h3>${balken(stand.map(([n, r, ms], i) => n && [FALLEN[i], ms / n, `${num(ms / n)} ms, ${r} / ${n} ${T('richtig', 'correct')}`]).filter(Boolean))}${falsch ? `<p>${T(`Auf die Falle reingefallen: ${gelesen} von ${falsch} Fehlern`, `Fell for the trap: ${gelesen} of ${falsch} mistakes`)}</p>` : ''}</div>`);
      const neu = () => {
        let a, b; wort0 = text; rahmen0 = rahmen; do { a = pick(alle); b = pick(alle.filter(i => i !== a)); } while (a === text && b === tinte); text = a; tinte = b; rahmen = S === 'schwer' && rnd(1, 5) < 3;
        const w = h('<span></span>'); w.textContent = F[a][0]; w.style.color = `var(--${F[b][1]})`; wort.replaceChildren(w); if (!ctx.reduced) w.animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 110, easing: 'ease-out' }); wort.classList.toggle('rahmen', rahmen); if (regel) regel.textContent = rahmen ? T('Rahmen: Welches Wort steht da?', 'Frame: which word is it?') : T('Welche Farbe siehst du?', 'Which colour do you see?'); seit = performance.now();
      };
      const nimm = i => {
        if (!laeuft || document.hidden) return; const t = performance.now(); if (t - t0 >= DAUER) return ende(); // Zeit ist um, auch wenn das Bild hinterherhinkt
        const soll = rahmen ? text : tinte, arten = S === 'schwer' ? [+rahmen, ...(wort0 >= 0 && rahmen !== rahmen0 ? [2] : [])] : [tinte === wort0 ? 0 : 1];
        summe += t - seit; const b = antw.children[i]; for (const k of arten) { stand[k][0]++; stand[k][1] += +(i === soll); stand[k][2] += t - seit; }
        b.classList.add('down'); clearTimeout(tief[i]); tief[i] = ctx.after(() => b.classList.remove('down'), 90);
        clearTimeout(uhr); wort.classList.remove('falsch');
        if (i === soll) { richtig++; best = Math.max(best, ++serie); ctx.sound('click'); if (!ctx.reduced) CK.fx.mitte(b, { n: 6 + Math.min(14, serie), farben: [getComputedStyle(ctx.el).getPropertyValue('--' + F[tinte][1]).trim(), CK.farbe('ink'), CK.farbe('acc')] }); if (serie % 5 === 0) ctx.sound('combo', serie / 5); }
        else { falsch++; serie = 0; ctx.sound('error'); if (i === (rahmen ? tinte : text)) gelesen++; const r = antw.children[soll]; r.classList.add('war'); ctx.after(() => r.classList.remove('war'), 320); wort.classList.add('falsch'); uhr = ctx.after(() => wort.classList.remove('falsch'), 220); }
        set('p', num(richtig - falsch), true); set('s', serie); neu();
      };
      const ende = () => { if (!laeuft) return; const n = richtig + falsch; laeuft = false; ctx.finish({ extra: n ? auswertung() : null, score: n ? richtig - falsch : null, valid: n > 0, note: n ? '' : T('Du hast nichts beantwortet.', 'You did not answer anything.'), facts: n ? [[T('Genauigkeit', 'Accuracy'), num(richtig / n * 100) + ' %'], [T('Schnitt pro Antwort', 'Average per answer'), num(summe / n) + ' ms'], [T('Längste Serie', 'Longest streak'), best], [T('Richtig / falsch', 'Correct / wrong'), `${richtig} / ${falsch}`]] : [] }); };
      druck(ctx, antw, b => nimm(+b.dataset.i));
      ctx.on(document, 'keydown', e => { const n = ziffer(e); if (n && n <= F.length && !feel.fremd(ctx, e)) nimm(n - 1); });
      // Im verborgenen Tab steht die Uhr, danach kommt ein neues Wort.
      feel.away(ctx, w => { if (!laeuft) return; if (w) weg = performance.now(); else if (weg) { t0 += performance.now() - weg; weg = 0; neu(); } });
      startKnopf(ctx, wort, () => { laeuft = true; neu(); t0 = seit; ctx.frame(() => { if (weg) return; const rest = DAUER - performance.now() + t0; if (rest <= 0) { ende(); return false; } uhrI.style.transform = `scaleX(${(rest / DAUER).toFixed(4)})`; const s = num(rest / 1000, 1); if (T45.textContent !== s) T45.textContent = s; }); });
    }
  });
}
