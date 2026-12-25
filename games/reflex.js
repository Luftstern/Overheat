/* Reflexe: Aim-Trainer, Reaktion, Verfolgen. */
{
  const { T, h, num, $, feel } = CK, rand = () => CK.rand();
  const ms = v => num(v) + ' ms', mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const zeig = feel.zeig, eng = v => Math.max(0, Math.min(1, v));
  // Fadenkreuz als Systemzeiger: folgt der Maus ohne jede Verzögerung. Dunkler Rand, damit es auch auf dem Ziel zu sehen ist.
  const KREUZ = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M16 4v24M4 16h24" stroke="black" stroke-width="4"/><path d="M16 5v22M5 16h22" stroke="white" stroke-width="2"/></svg>')}") 16 16,crosshair`;
  CK.css(`
  .play .stage>:is(.g-aim,.g-verfolgen,.g-reaktion)>.hud{margin:0 -8px;padding-inline:calc(var(--pad) + 8px)}
  .g-aim .feld,.g-verfolgen .feld{flex:1;position:relative;isolation:isolate;min-height:320px;overflow:hidden;background:var(--deep);cursor:${KREUZ};user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
  .g-aim .feld::before,.g-verfolgen .feld::before{content:"";position:absolute;z-index:-3;top:0;bottom:0;left:-12%;width:30%;background:var(--bg);opacity:.55;transform:skewX(var(--s));box-shadow:62vw 0 0 var(--bg)}
  .g-aim .tipp,.g-verfolgen .tipp{position:absolute;left:12px;right:12px;top:calc(50% + 84px);display:flex;justify-content:center;pointer-events:none}
  :is(.g-aim,.g-verfolgen) .tipp span{padding:13px 26px;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);background:var(--dunkel);color:#fff;font:italic 800 19px/1.2 var(--ui);text-align:center;text-wrap:balance}
  .g-aim .tipp[hidden]{display:none}
  .g-aim .ziel{position:absolute;pointer-events:none}
  .g-aim .ziel i{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle closest-side,var(--dunkel) 17%,var(--acc) 17.5% 40%,var(--mitte) 40.5% 64%,var(--acc) 64.5% 88%,var(--dunkel) 88.5%);--mitte:var(--dunkel);animation:r-auf .11s cubic-bezier(.2,.9,.3,1.3)}
  @keyframes r-auf{from{transform:scale(.45)}}
  .g-aim .spur{position:absolute;z-index:-1;pointer-events:none;overflow:visible;left:0;top:0;width:100%;height:100%;fill:none;stroke:var(--line);stroke-width:10}.g-aim .spur circle{fill:var(--line);stroke:none}
  .g-aim .ring{position:absolute;width:0;height:0;pointer-events:none}.g-aim .ring::before{content:"";position:absolute;width:var(--d);height:var(--d);margin:calc(var(--d)/-2);border:16px solid var(--ink);border-radius:50%;animation:r-ring .32s cubic-bezier(.1,.8,.3,1) both}
  @keyframes r-ring{to{transform:scale(2.1);border-width:0}}
  .g-aim .zeit{position:absolute;transform:translate(-50%,-50%);font:italic 900 34px/1 var(--ui);color:var(--ink);font-variant-numeric:tabular-nums;pointer-events:none;white-space:nowrap}
  .g-aim .fehl{position:absolute;width:46px;height:46px;margin:-23px;pointer-events:none;fill:none;stroke:var(--dunkel);stroke-width:5}
  .g-aim .hud .r-folge{flex:1 1 220px;max-width:640px;margin-left:auto;display:flex;align-items:end;align-self:stretch;gap:3px;height:42px;transform:skewX(var(--s))}
  .r-folge i{flex:1;height:100%;transform-origin:bottom;transform:scaleY(0);background:#ffffff8c}.r-folge .gut{background:var(--acc)}
  .g-aim .gegen{position:absolute;right:var(--pad);top:16px;font:italic 800 20px/1.1 var(--ui);color:var(--ink);pointer-events:none}.g-aim .gegen:empty{display:none}
  .aimweg{display:grid;grid-template-columns:auto minmax(40px,1fr) auto auto;align-items:center;gap:7px 16px;margin-top:12px;font:italic 700 16px/1.2 var(--ui);font-variant-numeric:tabular-nums}.aimweg~p{margin-top:10px}
  .aimweg i{height:26px;background:var(--dunkel);transform-origin:left}.aimweg .gut{background:var(--acc)}html:not([data-set=sunset]) .aimweg i:not(.gut){background:var(--mute)}.aimweg b{font-weight:900;text-align:right}.aimweg em{font-size:15px;color:var(--mute)}
  .vf-spur{position:relative;height:12px;overflow:hidden;background:var(--deep)}.vf-spur i{position:absolute;top:0;bottom:0;background:var(--acc)}.vfverlauf .vf-spur{grid-column:2;margin-top:5px}.vfverlauf p{margin-top:10px}
  .g-verfolgen .drann.re{left:auto;right:var(--pad);background:var(--dunkel);color:#fff}.g-verfolgen .drann.re.vorn{background:var(--acc);color:var(--acci)}.g-verfolgen .drann:empty{display:none}
  .r-skala .r-bahn em{position:absolute;top:0;bottom:0;background:var(--line)}
  .aimkarte{display:flex;align-items:center;gap:16px 26px;flex-wrap:wrap}
  .aimkarte svg{width:210px;height:210px;flex:none;fill:none}
  .aimkarte div{flex:1 1 190px;max-width:46ch}
  .aimkarte p{margin-top:6px}

  /* Reaktion: .grund liegt hinter der ganzen Spielseite und wechselt als eine Fläche die Farbe. Beim Warten bewegt sich nichts. */
  .g-reaktion .grund{position:absolute;z-index:-2;top:0;bottom:0;left:calc(var(--pad)*-1);right:calc(var(--pad)*-1);overflow:hidden;pointer-events:none;background:var(--bg)}
  .g-reaktion .grund i{position:absolute;top:0;bottom:0;width:17%;background:var(--deep);transform:skewX(var(--s))}.g-reaktion .grund i:nth-child(1){left:10%}.g-reaktion .grund i:nth-child(2){left:41.500%}.g-reaktion .grund i:nth-child(3){left:73%}
  .g-reaktion .grund[data-zz=signal]{background:var(--acc)}.g-reaktion .grund:is([data-zz=signal],[data-zz=frueh]) i{visibility:hidden}
  .g-reaktion .grund[data-zz=frueh]{background:var(--frueh)}
  .play:has(.grund){--frueh:var(--zwei);--fruehi:var(--bi)}html:not([data-set=sunset]) .play:has(.grund){--frueh:var(--b1);--fruehi:#120A08}
  .play:has(.grund[data-zz=signal]){--ink:var(--acci);--mute:var(--acci);color:var(--ink)}.play:has(.grund[data-zz=frueh]){--ink:var(--fruehi);--mute:var(--fruehi);color:var(--ink)}
  .g-reaktion .rfeld{position:relative;flex:1;width:100%;min-height:290px;padding:10px 16px;border:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(12px,3vh,26px);text-align:center;background:none;color:var(--ink);transition:none;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .g-reaktion .rfeld:focus-visible{outline-offset:-6px}.playing .g-reaktion .rfeld:focus-visible{outline:0}
  .g-reaktion .rfeld b{font:italic 900 clamp(76px,min(17vw,36vh),290px)/.86 var(--ui);font-stretch:112%;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
  .g-reaktion .rfeld[data-z=pause] b:has(small),.g-reaktion .rfeld[data-z=ende] b{color:var(--acct)}
  .g-reaktion .rfeld:is([data-z=frueh],[data-z=pause]) b:not(:has(small)){font-size:clamp(64px,12vw,170px)}
  .g-reaktion .rfeld b small{font-size:.3em;letter-spacing:0;margin-left:.3em;color:var(--ink)}
  .g-reaktion .rfeld span{min-height:2.6em;padding:.68em 26px;font:italic 800 19px/1.2 var(--ui);clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);background:var(--dunkel);color:#fff}.g-reaktion .rfeld span:empty{visibility:hidden}
  .g-reaktion .rfeld[data-z=start] b{padding:.16em .4em .2em;background:var(--acc);color:var(--acci);clip-path:polygon(.14em 0,100% 0,calc(100% - .14em) 100%,0 100%);font-size:clamp(76px,min(13vw,26vh),200px)}.g-reaktion .rfeld[data-z=start]:active b{translate:-6px 8px}
  .g-reaktion .taeusch{position:absolute;z-index:-1;width:130px;height:130px;background:var(--zwei);transform:skewX(var(--s));pointer-events:none}
  .g-reaktion{overflow-x:clip!important}.g-reaktion .reihe{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px;margin:0 -12px;padding:0;list-style:none;transform:skewX(var(--s))}
  .g-reaktion .reihe li{padding:10px 26px;background:var(--line);color:var(--ink)}.g-reaktion .reihe b{display:block;transform:skewX(8deg);font:italic 900 clamp(24px,2.6vw,36px)/1.1 var(--ui);font-variant-numeric:tabular-nums;opacity:.6}
  .g-reaktion .reihe li:is(.dran,.da) b{opacity:1}.g-reaktion .reihe li.dran{background:var(--dunkel);color:#fff;box-shadow:inset 0 8px 0 var(--acc)}
  .g-reaktion .reihe li.da{background:var(--weiss);color:var(--bg)}.play:has(.grund:is([data-zz=signal],[data-zz=frueh])) .g-reaktion .reihe li{background:var(--dunkel);color:#fff;box-shadow:none}
  .g-reaktion .laut{padding:0 var(--pad) 12px;color:var(--ink);font-size:16px}
  .r-skala{position:relative;margin:14px 0 18px;padding:0 0 30px}
  .r-skala .r-bahn{position:relative;height:64px;background:var(--deep);transform:skewX(var(--s))}
  .r-skala .r-bahn i{position:absolute;bottom:0;width:10px;height:46px;margin-left:-5px;background:var(--acc)}
  .r-skala .r-bahn u{position:absolute;bottom:0;width:4px;height:64px;margin-left:-2px;background:var(--ink)}
  .r-skala s{position:absolute;bottom:0;transform:translateX(-50%);text-decoration:none;white-space:nowrap;color:var(--ink);font:italic 700 15px/1.2 var(--ui)}
  .r-skala s:nth-of-type(4){display:none}
  .r-skala s:first-of-type{transform:none}.r-skala s:last-of-type{transform:translateX(-100%)}

  .g-verfolgen .schweif{position:absolute;z-index:-1;inset:0;width:100%;height:100%;pointer-events:none}
  .g-verfolgen .riese{position:absolute;z-index:-2;inset:0;display:grid;place-items:center;font:italic 900 min(50vh,36vw)/.8 var(--ui);font-stretch:112%;letter-spacing:-.06em;color:var(--line);opacity:.55;font-variant-numeric:tabular-nums;pointer-events:none}
  .g-verfolgen .ball{position:absolute;left:0;top:0;width:var(--d);height:var(--d);border-radius:50%;border:9px solid var(--dunkel);background:var(--zwei);pointer-events:none}
  .g-verfolgen .ball i{position:absolute;inset:0;border-radius:50%;background:var(--acc);transform:scale(0)}
  .g-verfolgen .ball.an{border-color:var(--acc);background:radial-gradient(circle closest-side,var(--acc) 48%,var(--zwei) 49% 72%,var(--acc) 73%)}html:not([data-set=sunset]) .g-verfolgen .ball{background:var(--line);border-color:var(--ink)}html:not([data-set=sunset]) .g-verfolgen .ball.an{background:radial-gradient(circle closest-side,var(--acc) 48%,var(--dunkel) 49% 72%,var(--acc) 73%);border-color:var(--acc)}
  .g-verfolgen .drann{position:absolute;left:var(--pad);top:16px;padding:9px 20px;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%);font:italic 900 22px/1.1 var(--ui);pointer-events:none;background:var(--acc);color:var(--acci)}
  .g-verfolgen .drann.ab{background:var(--dunkel);color:#fff}
  .g-verfolgen [data-t]::after{content:" s"}
  .g-verfolgen .uhr{position:relative;height:16px;background:var(--deep);overflow:hidden}.g-verfolgen .uhr>i{position:absolute;inset:0;background:var(--ink);transform-origin:100% 50%}.g-verfolgen .uhr .vf-spur{height:100%}
  .vfverlauf .fl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin-top:10px;font:italic 700 15px/1 var(--ui)}
  .vfverlauf .y{display:flex;flex-direction:column;justify-content:space-between;text-align:right}
  .vfverlauf .b{display:flex;align-items:end;gap:4px;height:130px;transform:skewX(var(--s));background:var(--deep)}
  .vfverlauf .b i{flex:1;min-height:3px;background:var(--acc)}
  .vfverlauf .x{grid-column:2;display:flex;justify-content:space-between;margin-top:5px}
  @media(max-width:760px){.g-reaktion .reihe li{padding:9px 6px 9px 14px}.g-reaktion .reihe b{font-size:21px}.g-reaktion .rfeld span{font-size:17px}:is(.g-aim,.g-verfolgen) .tipp span{font-size:17px}.g-verfolgen .drann{font-size:18px}.g-verfolgen .drann.re{top:60px;right:auto;left:var(--pad)}}
  @media(max-width:760px){.g-aim .hud .r-folge{display:none}.play .stage :is(.g-aim,.g-verfolgen) .hud{gap:2px 10px;padding-right:16px}:is(.g-aim,.g-verfolgen) .hud>div,:is(.g-aim,.g-verfolgen) .hud b{flex:none}.g-verfolgen .hud>div{white-space:nowrap}.g-verfolgen .hud>div:last-child{margin-left:auto}.play .stage .g-verfolgen .hud{gap:2px 9px;padding-right:10px}.stage .g-verfolgen .hud>div>b:first-child{font-size:20px}}
  @media(max-height:480px){.g-reaktion .rfeld,.g-aim .feld,.g-verfolgen .feld{min-height:170px}.g-aim .tipp,.g-verfolgen .tipp{top:auto;bottom:8px}.g-aim .hud .r-folge{height:24px;align-items:end}.g-reaktion .rfeld b{font-size:64px!important}.g-reaktion .rfeld span{padding-block:.4em;min-height:0}.g-reaktion .reihe li{padding-block:4px}.g-reaktion .reihe b{font-size:20px}}`);

  /* ---------- Aim-Trainer ---------- */
  // Lage in Zielradien um die Mitte des Ziels, das gerade dran war. Weite Fehlklicks stehen am Rand der Karte.
  const karte = (hits, fehl, d) => {
    const mx = mean(hits.map(p => p.x)), my = mean(hits.map(p => p.y)), px = v => Math.round(Math.abs(v) * d / 2);
    const lr = px(mx) ? T(`${px(mx)} px zu weit ${mx < 0 ? 'links' : 'rechts'}`, `${px(mx)} px too far ${mx < 0 ? 'left' : 'right'}`) : '', ou = px(my) ? T(`${px(my)} px zu ${my < 0 ? 'hoch' : 'tief'}`, `${px(my)} px too ${my < 0 ? 'high' : 'low'}`) : '';
    const lage = lr || ou ? T(`Im Schnitt triffst du ${[lr, ou].filter(Boolean).join(' und ')}.`, `On average you hit ${[lr, ou].filter(Boolean).join(' and ')}.`) : T('Im Schnitt triffst du genau die Mitte.', 'On average you hit the exact centre.');
    const f = v => (v * 30).toFixed(1), knapp = fehl.filter(p => (Math.hypot(p.x, p.y) - 1) * d / 2 <= 10).length;
    const kreuz = p => { const k = Math.min(1, 1.65 / Math.hypot(p.x, p.y)); return `<path transform="translate(${f(p.x * k)} ${f(p.y * k)})" d="M-2.5-2.5l5 5M2.5-2.5l-5 5"/>`; };
    const daneben = fehl.length ? T(`Fehlklicks höchstens 10 px neben dem Rand: ${num(knapp)} von ${num(fehl.length)}.`, `Misses within 10 px of the edge: ${num(knapp)} of ${num(fehl.length)}.`) : '';
    return h(`<div class="aimkarte"><svg viewBox="-54 -54 108 108" role="img" aria-label="${T(`Trefferkarte. ${lage}`, `Hit map. ${lage}`)} ${daneben}"><rect x="-54" y="-54" width="108" height="108" fill="var(--deep)"/><circle r="33" fill="var(--dunkel)"/><circle r="30" fill="var(--bg)"/><circle r="20" fill="var(--deep)"/><circle r="10" fill="var(--bg)"/><g stroke="var(--err)" stroke-width="2.4">${fehl.map(kreuz).join('')}</g><g fill="var(--ink)">${hits.map(p => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="2.2"/>`).join('')}</g><g transform="translate(${f(mx)} ${f(my)})"><path d="M-8 0H8M0-8V8" stroke="var(--dunkel)" stroke-width="6"/><path d="M-7 0H7M0-7V7" stroke="var(--acc)" stroke-width="3"/></g></svg><div><h3>${T('Trefferkarte', 'Hit map')}</h3><p>${lage}${daneben ? ' ' + daneben : ''}</p><p class="mute">${T('Jeder Punkt ist ein Treffer, das Kreuz ihr Mittelpunkt.', 'Each dot is a hit, the cross is their centre.')}${fehl.length ? T(' Schräge Kreuze sind Fehlklicks.', ' Diagonal crosses are misses.') : ''}</p></div></div>`);
  };

  /* Zeit je Richtung. Weite Wege dauern länger (etwa mit dem Logarithmus der Strecke), das wird über die ganze Runde geschätzt
     und abgezogen, sonst wären auf breiten Feldern links und rechts immer langsamer. wege: [{dx, dy, t}] in px und ms */
  const RICHT = [T('rechts', 'right'), T('links', 'left'), T('oben', 'up'), T('unten', 'down')];
  const richtung = (wege, d) => {
    const x = wege.map(w => Math.log2(Math.hypot(w.dx, w.dy) / d + 1)), mx = mean(x), mt = mean(wege.map(w => w.t)), q = x.reduce((a, v) => a + (v - mx) ** 2, 0), b = q ? Math.max(0, x.reduce((a, v, i) => a + (v - mx) * (wege[i].t - mt), 0) / q) : 0;
    const teil = RICHT.map(() => []); wege.forEach((w, i) => teil[Math.abs(w.dx) >= Math.abs(w.dy) ? w.dx > 0 ? 0 : 1 : w.dy < 0 ? 2 : 3].push(w.t - b * (x[i] - mx)));
    const l = teil.map((a, i) => ({ name: RICHT[i], n: a.length, v: a.length ? Math.max(1, mean(a)) : 0 })), da = l.filter(r => r.n), max = Math.max(...da.map(r => r.v)), min = Math.min(...da.map(r => r.v));
    const s = l.filter(r => r.n >= 3).sort((a, b) => a.v - b.v), diff = s.length > 1 ? s.at(-1).v - s[0].v : 0; // unter drei Zielen ist es Zufall
    return h(`<div><h3>${T('Zeit je Richtung', 'Time by direction')}</h3><div class="aimweg">${l.map(r => `<span>${T('Nach ' + r.name, r.name[0].toUpperCase() + r.name.slice(1))}</span><i${r.n && r.v === min ? ' class="gut"' : ''} style="transform:scaleX(${(r.v / max).toFixed(3)})"></i><b>${r.n ? ms(r.v) : '–'}</b><em>${T(`${r.n} ${r.n === 1 ? 'Ziel' : 'Ziele'}`, `${r.n} ${r.n === 1 ? 'target' : 'targets'}`)}</em>`).join('')}</div>${diff >= 20 ? `<p>${T(`Nach ${s.at(-1).name} brauchst du ${ms(diff)} länger als nach ${s[0].name}.`, `Going ${s.at(-1).name} takes you ${ms(diff)} longer than going ${s[0].name}.`)}</p>` : ''}<p class="mute">${T('Auf gleiche Weglänge umgerechnet.', 'Adjusted to equal distance.')}</p></div>`);
  };

  const ALT = { leicht: 'gross', mittel: 'mittel', schwer: 'klein' }; // frühere Option „Größe“, ihre Rekorde gelten weiter

  CK.game({
    id: 'aim', key: 'M', name: T('Aim-Trainer', 'Aim Trainer'), group: 'reflex', tags: ['mouse'], desc: T('Ziele schnell und genau treffen', 'Hit targets fast and precisely'), scoreLabel: T('Schnitt pro Ziel', 'Average per target'),
    how: T('Triff die Scheiben so schnell und genau du kannst. Die erste in der Mitte startet nur die Uhr. Auf Leicht sind sie groß, auf Schwer klein.', 'Hit the discs as fast and as precisely as you can. The first one in the middle only starts the clock. They are large on Easy and small on Hard.'),
    icon: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 3v11M24 34v11M3 24h11M34 24h11"/>',
    opts: [feel.stufe(), { id: 'ziele', label: T('Ziele', 'Targets'), values: [[15, '15'], [30, '30'], [60, '60']], def: 30 }, { id: 'art', label: T('Bewegung', 'Movement'), values: [['frucht', T('Fest', 'Static')], ['kaefer', T('Bewegt', 'Moving')]], def: 'frucht' }],
    variant: o => `${o.ziele}-${ALT[o.stufe]}${o.art === 'kaefer' ? '-kaefer' : ''}`,
    better: 'low', par: v => (v.includes('klein') ? 560 : v.includes('gross') ? 420 : 480) + (v.endsWith('kaefer') ? 50 : 0), format: ms,
    mount(ctx) {
      const N = ctx.opts.ziele, kaefer = ctx.opts.art === 'kaefer', d = { schwer: 44, mittel: 68, leicht: 100 }[ctx.opts.stufe], times = [], hits = [], fehl = [], wege = [], rek = ctx.best();
      ctx.el.innerHTML = `<div class="hud"><div><b data-n>0/${N}</b>${T('Treffer', 'Hits')}</div><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlklicks', 'Misses')}</div><div class="r-folge" aria-hidden="true">${'<i></i>'.repeat(N)}</div></div><div class="feld"><svg class="spur" aria-hidden="true"><path/></svg><span class="gegen" data-r></span><p class="tipp"><span></span></p></div>`;
      const feld = $('.feld', ctx.el), tipp = $('.tipp', ctx.el), balken = $('.r-folge', ctx.el).children, ref = rek || { leicht: 420, mittel: 480, schwer: 560 }[ctx.opts.stufe] + (kaefer ? 50 : 0), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      const spur = $('.spur', ctx.el), weg = []; let ziel, von, last = 0, miss = 0, serie = 0, best = 0, pos = { x: .5, y: .5 }, lauf = null;
      // Lage als Anteil des freien Platzes: So bleibt das Ziel auch bei neuer Fenstergröße ganz im Feld.
      const lege = (e, p) => { e.style.left = `calc((100% - ${d}px)*${p.x})`; e.style.top = `calc((100% - ${d}px)*${p.y})`; };
      const put = (e, p) => { e.style.width = e.style.height = d + 'px'; lege(e, p); feld.append(e); return e; };
      const neuesZiel = () => put(h('<div class="ziel"><i></i></div>'), pos);
      const mitte = text => { if (ziel) ziel.remove(); last = 0; lauf = null; pos = { x: .5, y: .5 }; ziel = neuesZiel(); tipp.firstChild.textContent = text; tipp.hidden = false; };
      const next = () => {
        const w = feld.clientWidth - d, hh = feld.clientHeight - d; let p, far = -1;
        for (let i = 0; i < 30 && far < d * 1.5; i++) { const q = { x: .01 + rand() * .98, y: .01 + rand() * .98 }, a = Math.hypot((q.x - pos.x) * w, (q.y - pos.y) * hh); if (a > far) { far = a; p = q; } }
        pos = p; ziel = neuesZiel(); if (kaefer) { const a = rand() * 6.283; lauf = { x: Math.cos(a), y: Math.sin(a) }; }
      };
      const mark = (e, x, y, t) => { e.style.left = x + 'px'; e.style.top = y + 'px'; feld.append(e); ctx.after(() => e.remove(), t); };
      // Trefferspur: dunkle Flecken an den letzten Treffern, verbunden durch den Weg der Maus
      const fleck = (x, y) => { weg.push([x, y]); if (weg.length > 7) weg.shift(); spur.innerHTML = `<path d="M${weg.map(p => p.map(Math.round).join(' ')).join('L')}"/>${weg.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${(d * (.1 + .04 * i)).toFixed(1)}"/>`).join('')}`; };
      const knall = (e, x, y) => { if (ctx.reduced) return; const w = h('<div class="ring"></div>'); w.style.setProperty('--d', d + 'px'); mark(w, x, y, 320); CK.fx.splitter(e.clientX, e.clientY, { n: 8 + Math.min(10, serie), kraft: .9 + Math.min(.5, serie * .03) }); };
      mitte(T('Triff die Scheibe, dann läuft die Uhr', 'Hit the disc to start the clock')); ctx.frame(() => { zeig(ctx); return false; });
      if (kaefer) ctx.frame(dt => { // 90 px pro Sekunde, am Rand kehren sie um
        if (!last || !lauf) return; const w = Math.max(1, feld.clientWidth - d), hh = Math.max(1, feld.clientHeight - d);
        for (const [k, l] of [['x', w], ['y', hh]]) { pos[k] += lauf[k] * 90 * dt / 1000 / l; if (pos[k] < 0 || pos[k] > 1) { pos[k] = Math.min(1, Math.max(0, pos[k])); lauf[k] *= -1; } } lege(ziel, pos);
      });
      feel.away(ctx, weg => { if (weg && last) mitte(T('Pause. Triff die Mitte, dann geht es weiter', 'Paused. Hit the middle to continue')); });
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      ctx.on(feld, 'pointerdown', e => {
        if (e.button) return; const now = Math.min(performance.now(), e.timeStamp || Infinity), z = ziel.getBoundingClientRect(), f = feld.getBoundingClientRect();
        const x = (e.clientX - z.left - z.width / 2) / (d / 2), y = (e.clientY - z.top - z.height / 2) / (d / 2), fx = e.clientX - f.left, fy = e.clientY - f.top;
        if (Math.hypot(x, y) > 1) {
          if (!last) return; set('f', ++miss); fehl.push({ x, y }); serie = 0; ctx.sound('error');
          mark(h('<svg class="fehl" viewBox="0 0 20 20"><path d="M2 2l16 16M18 2L2 18"/></svg>'), fx, fy, 450); return;
        }
        ziel.remove(); fleck(fx, fy); knall(e, fx, fy);
        if (last) {
          times.push(Math.max(1, now - last)); hits.push({ x, y }); best = Math.max(best, ++serie); ctx.sound('hit'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); set('n', `${times.length}/${N}`); set('s', ms(mean(times))); wege.push({ dx: fx - von.x, dy: fy - von.y, t: times[times.length - 1] });
          if (rek) ctx.after(() => { set('r', feel.zumRekord(mean(times), rek)); $('[data-s]', ctx.el).classList.toggle('gut', mean(times) <= rek); }, 30); // erst nach dem Bild mit dem nächsten Ziel
          const t = now - last, b = balken[times.length - 1]; b.style.transform = `scaleY(${Math.max(.06, eng(t / ref / 2)).toFixed(3)})`; b.classList.toggle('gut', t <= ref);
          if (times.length === N) { const extra = h('<div style="display:grid;gap:26px"></div>'); extra.append(karte(hits, fehl, d), richtung(wege, d)); return ctx.finish({ score: mean(times), facts: [[T('Genauigkeit', 'Accuracy'), num(N / (N + miss) * 100) + ' %'], [T('Beste Serie ohne Fehlklick', 'Best streak without a miss'), best], [T('Schnellstes', 'Fastest'), ms(Math.min(...times))], [T('Langsamstes', 'Slowest'), ms(Math.max(...times))], [T('Fehlklicks', 'Misses'), num(miss)]], extra }); }
        } else { ctx.sound('go'); ctx.start(); tipp.hidden = true; zeig(ctx); }
        if (!ctx.reduced && last) { const v = times[times.length - 1], t = h('<span class="zeit"></span>'); t.textContent = num(v); mark(t, Math.max(44, Math.min(f.width - 44, z.left - f.left + z.width / 2)), Math.max(24, z.top - f.top + z.height / 2), 450);
        }
        von = { x: fx, y: fy }; last = now; next();
      });
    }
  });

  /* ---------- Reaktion ---------- */
  // Zeitachse 100 bis 500 ms, ein Strich je Versuch, der lange Strich ist der Schnitt, die Fläche dahinter die Streuung
  const VON = 100, BIS = 500, lage = v => eng((v - VON) / (BIS - VON)) * 100;
  const skala = () => h(`<div class="r-skala" aria-hidden="true"><div class="r-bahn"></div>${[100, 200, 300, 400, 500].map(v => `<s style="left:${lage(v)}%">${v === 500 ? '500 ms' : v}</s>`).join('')}</div>`);
  const eintragen = (e, zeiten, m, s) => { e.firstChild.innerHTML = `<em style="left:${lage(m - s)}%;width:${lage(m + s) - lage(m - s)}%"></em>` + zeiten.map(v => `<i style="left:${lage(v)}%"></i>`).join('') + (zeiten.length ? `<u style="left:${lage(mean(zeiten))}%"></u>` : ''); };
  const WART = { leicht: [1000, 1200], mittel: [1200, 2800], schwer: [1000, 4500] }; // Mindestwartezeit und Spielraum in ms
  CK.game({
    id: 'reaktion', key: 'E', name: T('Reaktion', 'Reaction'), group: 'reflex', quick: true, tags: ['mouse', 'keyboard'], desc: T('Drücken, sobald das Feld die Farbe wechselt', 'Press the moment the field changes colour'), scoreLabel: T('Schnitt aus 5 Versuchen', 'Average of 5 tries'),
    how: T('Sobald das ganze Feld die Farbe wechselt, drückst du: Klick, Tipp oder Leertaste. Zu früh zählt nicht. Auf Schwer wartest du länger, und kleine Flecken wollen dich täuschen.', 'Press as soon as the whole field changes colour: click, tap or space. Too early does not count. On Hard you wait longer, and small spots try to fool you.'),
    icon: '<circle cx="24" cy="27" r="16"/><path d="M19 3h10M24 3v8M36 13l4-4M24 27l7-7"/>',
    opts: [feel.stufe(), { id: 'signal', label: 'Signal', values: [['farbe', T('Farbe', 'Colour')], ['ton', T('Ton', 'Sound')]], def: 'farbe' }],
    variant: o => feel.key(o.signal, o.stufe),
    better: 'low', par: v => ({ leicht: 220, mittel: 230, schwer: 260 })[feel.hard(v)], format: ms,
    mount(ctx) {
      const N = 5, S = ctx.opts.stufe, ton = ctx.opts.signal === 'ton', stumm = ton && !(CK.S.cfg.vol > 0), sicht = !ton || stumm, times = [], rek = ctx.best();
      ctx.el.innerHTML = `<div class="grund" aria-hidden="true"><i></i><i></i><i></i></div><div class="hud"><div><b data-s>–</b><span data-r>${T('Schnitt', 'Average')}</span></div><div><b data-f>0</b>${T('Fehlstarts', 'False starts')}</div></div>${stumm ? `<p class="laut">${T('Der Ton ist aus, deshalb kommt zusätzlich ein Farbsignal. Lauter stellst du ihn in den Optionen.', 'Sound is off, so you also get a colour signal. Turn it up in the options.')}</p>` : ''}<button class="rfeld" type="button"><b></b><span></span></button><ol class="reihe" style="--n:${N}">${Array.from({ length: N }, (_, i) => `<li aria-label="${T('Versuch', 'Try')} ${i + 1}"><b>${i + 1}</b></li>`).join('')}</ol>`;
      const feld = $('.rfeld', ctx.el), grund = $('.grund', ctx.el), gross = $('b', feld), klein = $('span', feld), slots = [...ctx.el.querySelectorAll('.reihe li')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let z = '', t0 = 0, runde = 0, sperre = 0, fehl = 0, hz = 0, soll = 0;
      // Bildrate vor dem ersten Versuch messen: Sie begrenzt, wie genau ein Bildschirm messen kann. Beim Warten läuft nichts.
      { const d = []; let v = 0; ctx.frame((dt, t) => { if (z !== 'start') return false; if (v) d.push(t - v); v = t; if (d.length < 30) return; hz = Math.round(1000 / d.sort((a, b) => a - b)[15]); return false; }); }
      // Beim Signal ändern sich nur die Fläche und ein Wort, sonst nichts: So ist es im selben Bild zu sehen, in dem die Uhr startet.
      const show = (zustand, big, small = '') => { z = zustand; feld.dataset.z = grund.dataset.zz = zustand; gross.textContent = big; if (zustand === 'signal') { klein.textContent = ''; return; } if (typeof big === 'number') { gross.textContent = num(big); gross.append(h('<small>ms</small>')); } klein.textContent = small; slots.forEach((s, i) => s.classList.toggle('dran', i === times.length)); };
      const irrlicht = r => { if (r !== runde || z !== 'warten') return; if (!sicht) return ctx.sound('tick'); const e = h('<i class="taeusch"></i>'); e.style.left = 6 + Math.random() * 60 + '%'; e.style.top = 8 + Math.random() * 55 + '%'; feld.append(e); ctx.after(() => e.remove(), 260); };
      const warten = () => {
        const r = ++runde; ctx.start(); ctx.sound('click');
        show('warten', T('Warten', 'Wait'), ton && !stumm ? T('Drück, sobald du den Ton hörst.', 'Press when you hear the sound.') : T('Drück, sobald das ganze Feld die Farbe wechselt.', 'Press when the whole field changes colour.'));
        const dauer = WART[S][0] + rand() * WART[S][1]; soll = performance.now() + dauer;
        if (S === 'schwer') for (let i = 0, t = 500 + rand() * 900; i < 3 && t < dauer - 420; i++, t += 700 + rand() * 1200) ctx.after(() => irrlicht(r), t);
        // Erst im nächsten Bild umschalten und die Zeit nehmen: Dieses Bild zeigt das Signal.
        ctx.after(() => { if (r === runde) ctx.frame(() => {
          if (r !== runde) return false;
          if (sicht) show('signal', T('Jetzt', 'Now')); else z = 'signal';
          if (ton) ctx.sound('go'); t0 = performance.now();
          if (!sicht) ctx.after(() => { if (r === runde && z === 'signal') { runde++; show('pause', T('Nichts gehört?', 'Heard nothing?'), T('Prüf die Lautstärke und drück dann für einen neuen Versuch.', 'Check the volume, then press for a new try.')); } }, 3000);
          return false;
        }); }, dauer);
      };
      const drueck = e => {
        const t = Math.min(performance.now(), e.timeStamp || Infinity);
        if (z === 'ende' || t < sperre) return;
        if (z === 'warten' || (z === 'signal' && t - t0 < 80)) { // unter 80 ms ist geraten
          const frueh = z === 'warten' ? T(`${num(Math.max(1, soll - t))} ms vor dem Signal.`, `${num(Math.max(1, soll - t))} ms before the signal.`) : T(`Nur ${num(Math.max(0, t - t0))} ms nach dem Signal, das ist geraten.`, `Only ${num(Math.max(0, t - t0))} ms after the signal, that is a guess.`);
          runde++; set('f', ++fehl); CK.fx.nein(gross); ctx.sound('error'); sperre = t + 350; return show('frueh', T('Zu früh', 'Too early'), frueh + T(' Drück für einen neuen Versuch.', ' Press for a new try.'));
        }
        if (z !== 'signal') return warten();
        runde++; const v = t - t0, sl = slots[times.length]; sl.firstElementChild.textContent = num(v); sl.classList.add('da'); times.push(v); sperre = t + 350; set('s', ms(mean(times)));
        if (rek) set('r', feel.zumRekord(mean(times), rek));
        ctx.sound('combo', v < 200 ? 8 : v < 260 ? 5 : 2);
        if (times.length < N) show('pause', v, T('Drück für den nächsten Versuch.', 'Press for the next try.')); else show('ende', v);
        if (!ctx.reduced) { CK.fx.stoss(gross, .12); CK.fx.mitte(gross, { n: v < 220 ? 34 : v < 300 ? 22 : 12, kraft: 1.5 }); }
        if (times.length < N) return;
        ctx.after(() => { const m = mean(times), s = Math.sqrt(mean(times.map(x => (x - m) ** 2))), karte = h(`<div><h3>${T('Deine fünf Versuche', 'Your five tries')}</h3></div>`), a = skala(); eintragen(a, times, m, s); karte.append(a, h(`<p>${T(`Der Reihe nach: ${times.map(v => num(v)).join(', ')} ms. Langer Strich: dein Schnitt, Fläche dahinter: Streuung.`, `In order: ${times.map(v => num(v)).join(', ')} ms. Long line: your average, area behind it: spread.`)}</p>`)); if (hz) karte.append(h(`<p class="mute">${T(`Dein Bildschirm zeigt etwa ${num(hz)} Bilder pro Sekunde. Damit ist ein einzelner Versuch auf rund ${num(1000 / hz)} ms genau.`, `Your screen shows about ${num(hz)} frames per second, so a single try is accurate to roughly ${num(1000 / hz)} ms.`)}</p>`)); ctx.finish({ score: m, facts: [[T('Bester', 'Best'), ms(Math.min(...times))], [T('Schlechtester', 'Worst'), ms(Math.max(...times))], [T('Streuung', 'Spread'), '± ' + ms(s)], [T('Fehlstarts', 'False starts'), num(fehl)]], note: ton && !stumm ? T('Kopfhörer mit Bluetooth geben den Ton verzögert aus. Mit Kabel misst du genauer.', 'Bluetooth headphones play sound with a delay. Wired ones measure more accurately.') : '', extra: karte }); }, 700);
      };
      show('start', 'Start', T('Klick hier oder drück die Leertaste.', 'Click here or press space.')); ctx.frame(() => { zeig(ctx); return false; });
      // Wer den Tab verlässt, bekommt den Versuch weder gewertet noch als Fehlstart angerechnet.
      feel.away(ctx, weg => { if (weg && (z === 'warten' || z === 'signal')) { runde++; show('pause', T('Pause', 'Paused'), T('Drück für einen neuen Versuch.', 'Press for a new try.')); } });
      ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) drueck(e); });
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      const leer = e => e.code === 'Space' && !e.ctrlKey && !e.altKey && !e.metaKey && !feel.fremd(ctx, e) && !(z === 'start' && feel.knopf(e, feld));
      ctx.on(document, 'keydown', e => { if (!leer(e)) return; e.preventDefault(); if (!e.repeat) drueck(e); });
      ctx.on(document, 'keyup', e => { if (leer(e)) e.preventDefault(); });
      ctx.on(feld, 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) drueck(e); } });
    }
  });

  /* ---------- Verfolgen ---------- */
  const verlauf = (b, secs, spur) => { const s = secs / b.length, p = b.map(x => Math.min(100, Math.round(x / s / 10))); const tief = p.indexOf(Math.min(...p)), e = h(`<div class="vfverlauf"><h3>${T('Zeit auf dem Ziel im Verlauf', 'Time on target over the round')}</h3><div class="fl"><div class="y"><span>100 %</span><span>50</span><span>0</span></div><div class="b" role="img" aria-label="${T(`Anteil auf dem Ziel, ein Balken je ${s === 1 ? 'Sekunde' : s + ' Sekunden'}: ${p.join(', ')} Prozent`, `Share on target, one bar per ${s} s: ${p.join(', ')} percent`)}">${p.map((x, i) => `<i style="height:${x}%" title="${i * s}–${(i + 1) * s} s: ${x} %"></i>`).join('')}</div><div class="x"><span>0 s</span><span>${secs / 2} s</span><span>${secs} s</span></div></div>${p[tief] < 90 ? `<p>${T(`Am schwersten fiel dir der Abschnitt von ${tief * s} bis ${(tief + 1) * s} s.`, `The stretch from ${tief * s} to ${(tief + 1) * s} s was your hardest.`)}</p>` : ''}</div>`); $('.x', e).before(spur); return e; };

  CK.game({
    id: 'verfolgen', key: 'V', name: T('Verfolgen', 'Tracking'), group: 'reflex', tags: ['mouse'], desc: T('Den Zeiger auf dem Ziel halten', 'Keep the pointer on the target'), scoreLabel: T('Zeit auf dem Ziel', 'Time on target'),
    how: T('Halt den Zeiger auf der Scheibe. Sie wird langsam schneller. Solange du drauf bist, ist sie farbig. Am Handy ziehst du mit dem Finger. Auf Leicht ist sie groß und langsam, auf Schwer deutlich schneller.', 'Keep the pointer on the disc. It slowly speeds up. While you are on it, it is coloured. On a phone, drag with your finger. On Easy it is big and slow, on Hard a lot faster.'),
    icon: '<path d="M4 38c9 2 6-15 14-15 5 0 3 9 8 8" stroke-dasharray="4 4"/><circle cx="33" cy="19" r="11"/><path d="M33 19l10 21-6-2-3 6z" fill="none"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[20, '20 s'], [40, '40 s']], def: 20 }],
    variant: o => `${o.zeit}-${{ leicht: 'leicht', mittel: 'ruhig', schwer: 'schnell' }[o.stufe]}`, // Rekorde der früheren Option „Tempo“ gelten weiter
    better: 'high', par: v => v.endsWith('schnell') ? 70 : v.endsWith('leicht') ? 88 : 80, format: v => num(v, 1) + ' %',
    mount(ctx) {
      const secs = ctx.opts.zeit, total = secs * 1000, D = ctx.opts.stufe === 'leicht' ? 110 : 84, HALT = 500, fast = { leicht: .55, mittel: .8, schwer: 1.2 }[ctx.opts.stufe];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(secs, 1)}</b>${T('Zeit', 'time')}</div><div><b data-p>–</b>${T('getroffen', 'on target')}</div><div><b data-l>${num(0, 1)} s</b>${T('am Stück', 'in a row')}</div></div><div class="feld"><div class="riese" aria-hidden="true"></div><canvas class="schweif" aria-hidden="true"></canvas><div class="ball" style="--d:${D}px"><i></i></div><p class="tipp"><span>${T('Geh auf die Scheibe und bleib kurz drauf', 'Move onto the disc and stay there for a moment')}</span></p><div class="drann" hidden></div><div class="drann re"></div></div><div class="uhr" aria-hidden="true"><div class="vf-spur"></div><i></i></div>`;
      const feld = $('.feld', ctx.el), ball = $('.ball', ctx.el), fuell = ball.firstChild, lage = $('.drann', ctx.el), uhrT = $('[data-t]', ctx.el), riese = $('.riese', ctx.el), uhrI = $('.uhr>i', ctx.el), spur = $('.vf-spur', ctx.el), gegen = $('.drann.re', ctx.el), rek = ctx.best(), schweif = $('.schweif', ctx.el), sx = schweif.getContext('2d'), bahn = [], P = $('[data-p]', ctx.el), L = $('[data-l]', ctx.el);
      // Bahn: je Achse drei Schwingungen mit zufälligem Tempo. Sie starten in der Mitte und wiederholen sich praktisch nie.
      const achse = () => [[.5, .55], [.3, .95], [.2, 1.6]].map(([g, f]) => ({ g, f: f * (.85 + rand() * .3) * (rand() < .5 ? -1 : 1), a: 0 }));
      const ax = achse(), ay = achse(), ort = a => .5 + .5 * Math.sin(Math.PI / 2 * a.reduce((s, o) => s + o.g * Math.sin(o.a), 0));
      const N = 20, balken = Array(N).fill(0); let maus = null, laeuft = false, halt = 0, zeit = 0, drauf = 0, serie = 0, lang = 0, abst = 0, abstZeit = 0, finger = null, stolz = 0, stueck = null, ab = 0;
      // Es zählt der Finger, der zuletzt aufs Feld kam, egal ob schon ein anderer (die haltende Hand) auf dem Glas liegt.
      const merk = e => { if (e.pointerType === 'mouse' || e.pointerId === finger) maus = { x: e.clientX, y: e.clientY }; }, weg = e => { if (e.pointerId === finger) finger = maus = null; };
      ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse') finger = e.pointerId; merk(e); }); ctx.on(document, 'pointermove', merk);
      ctx.on(window, 'blur', () => { finger = maus = null; });
      ctx.on(document, 'pointerup', weg); ctx.on(document, 'pointercancel', weg); ctx.on(document.documentElement, 'pointerleave', () => maus = null);
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      ctx.frame(() => { zeig(ctx); return false; });
      ctx.frame(dt => {
        const r = feld.getBoundingClientRect(), w = r.width, hh = r.height;
        if (laeuft) {
          dt = Math.min(dt, total - zeit);
          // Sanft anfahren, dann bis 1,7-fach schneller. Kleine Felder gleichen kurze Wege durch Tempo aus.
          const v = fast * Math.min(1, zeit / 1000) * (1 + .7 * zeit / total) * Math.min(1.6, Math.max(1, Math.sqrt(900 / w))) * dt / 1000;
          for (const o of [...ax, ...ay]) o.a += o.f * v;
        }
        const x = D / 2 + 6 + ort(ax) * (w - D - 12), y = D / 2 + 6 + ort(ay) * (hh - D - 12);
        ball.style.transform = `translate(${x - D / 2}px,${y - D / 2}px)`;
        if (laeuft && !ctx.reduced) { // Schweif: breites Band hinter der Scheibe
          const q = Math.min(2, devicePixelRatio || 1), W = Math.round(w * q), H = Math.round(hh * q); if (schweif.width !== W || schweif.height !== H) { schweif.width = W; schweif.height = H; }
          bahn.push([x, y]); if (bahn.length > 46) bahn.shift(); sx.setTransform(q, 0, 0, q, 0, 0); sx.clearRect(0, 0, w, hh); sx.strokeStyle = CK.farbe('line'); sx.lineCap = 'round';
          for (let i = 1; i < bahn.length; i++) { sx.lineWidth = D * .86 * i / bahn.length; sx.beginPath(); sx.moveTo(...bahn[i - 1]); sx.lineTo(...bahn[i]); sx.stroke(); }
        }
        const weit = maus ? Math.hypot(maus.x - r.left - x, maus.y - r.top - y) : null, on = weit !== null && weit <= D / 2;
        ball.classList.toggle('an', laeuft && on);
        if (!laeuft) {
          halt = on ? halt + dt : 0; fuell.style.transform = `scale(${Math.min(1, halt / HALT).toFixed(3)})`; // füllt sich, solange du wartest
          if (halt >= HALT) { laeuft = true; fuell.remove(); $('.tipp', ctx.el).remove(); lage.hidden = false; ctx.start(); ctx.sound('go'); }
          return;
        }
        if (on) { drauf += dt; serie += dt; lang = Math.max(lang, serie); const s3 = Math.floor(serie / 3000); if (s3 > stolz) { ctx.sound('combo', Math.min(12, s3)); CK.fx.mitte(ball, { n: 12 + 4 * s3 }); } stolz = s3; balken[Math.min(N - 1, Math.floor(zeit / total * N))] += dt; } else { if (serie > 400) ctx.sound('tick'); serie = stolz = 0; }
        // Streifen unter dem Feld: farbig, wo du auf der Scheibe warst
        if (on) { if (!stueck) { ab = zeit; stueck = h('<i></i>'); stueck.style.left = ab / total * 100 + '%'; spur.append(stueck); } stueck.style.width = (zeit + dt - ab) / total * 100 + '%'; } else stueck = null;
        if (weit !== null) { abst += weit * dt; abstZeit += dt; }
        zeit += dt; lage.textContent = on ? T('Drauf', 'On target') : T('Daneben', 'Off target'); lage.classList.toggle('ab', !on);
        uhrT.textContent = num((total - zeit) / 1000, 1); riese.textContent = num(drauf / zeit * 100); uhrI.style.transform = `scaleX(${(1 - zeit / total).toFixed(4)})`; P.textContent = num(drauf / zeit * 100) + ' %'; L.textContent = num(serie / 1000, 1) + ' s';
        if (rek) { const d = Math.round(drauf / zeit * 100 - rek), a = num(Math.abs(d)); gegen.classList.toggle('vorn', d >= 0); gegen.textContent = d ? d > 0 ? T(`${a} Punkte vor dem Rekord`, `${a} points ahead of your record`) : T(`${a} Punkte hinter dem Rekord`, `${a} points behind your record`) : T('Gleichauf mit dem Rekord', 'Level with your record'); }
        if (zeit >= total - .01) {
          ctx.finish({ score: drauf / total * 100, facts: [[T('Längste Strecke am Stück', 'Longest stretch'), num(lang / 1000, 1) + ' s'], [T('Mittlerer Abstand zur Mitte', 'Average distance to centre'), abstZeit ? num(abst / abstZeit) + ' px' : '–'], [T('Zeit daneben', 'Time off target'), num((total - drauf) / 1000, 1) + ' s']], extra: verlauf(balken, secs, spur) });
          return false;
        }
      });
    }
  });
}
