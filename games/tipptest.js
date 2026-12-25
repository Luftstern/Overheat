/* Tipptest: zehn Modi (Zeit, Wörter, Text, Code, Fehlerfrei, Verfolger, Blind, Fehlertraining, Zeichen, eigener Text),
   eigene Bedienleiste, ausführliches Ergebnis und Langzeit-Statistik (CK.typing, Daten in CK.S.data.typing).
   Alle Modi werten in WPM: richtige Zeichen / 5 / Minuten. Alte Rekord-Schlüssel (zeit-30-de, satz-de, code-lua …) gelten weiter. */
{
  const { T, h, num, esc, pick, rnd, $ } = CK, obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  /* Flache Taste .kk für alle Tippspiele: .an gedrückt oder dran (Akzent), .kalt falsch. */
  CK.css(`
  .kk{display:grid;place-items:center;min-width:0;border-radius:var(--r1);background:var(--deep);color:var(--ink);font:400 15px/1 var(--ui);font-style:normal;white-space:nowrap}
  .kk>b{font:inherit}.kk.an{background:var(--acc);color:var(--acci)}.kk.kalt{background:var(--err);color:var(--bg)}`);
  CK.css(`
  .p-tipp>.ghead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:0;padding:0}
  .p-tipp>.foot{display:none}.p-tipp>.opts{display:block;margin:clamp(6px,2.2vh,22px) 0 0;position:relative;z-index:6}
  .p-tipp>.stage{min-height:0;overflow:visible}.p-tipp>.stage:has(>.g-tipptest){padding-top:0}
  /* Spur = helle Bahn hinter dem Getippten. In der eigenen Szene Weiß auf Gelb, in den Paletten eine Stufe heller als der Grund. */
  .g-tipptest,.tgraph{--tt-spur:var(--zwei);--tt-spuri:var(--bi);--tt-tief:var(--dunkel)}:root:not([data-set=sunset]) :is(.g-tipptest,.tgraph){--tt-spur:var(--line);--tt-spuri:var(--ink);--tt-tief:var(--mute)}
  .g-tipptest{--tt-gr:clamp(25px,3.1vw,56px)}.g-tipptest .typer{top:0;bottom:auto}
  .g-tipptest>.body{flex:1;display:flex;flex-direction:column}
  .tt-view{flex:none;margin-top:clamp(10px,2.6vh,30px);position:relative;cursor:text;transition:opacity .12s;font-family:var(--mono);font-weight:500;font-variant-ligatures:none}
  .tt-words{height:calc(3 * 1.6em);overflow:hidden;font-size:var(--tt-gr);line-height:1.6;margin-left:-.3em;padding-left:.3em}
  .tt-in{position:relative;isolation:isolate}.tt-in.weich{transition:transform .16s ease-out}
  .tt-words .w{display:inline-block;margin-right:1ch;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;line-height:1.35}
  .tt-words .ok{color:var(--tt-spuri)}.tt-words :is(.no,.ex){background:var(--err);color:var(--bg)}.tt-words .ex{text-decoration:line-through;text-decoration-thickness:2px}
  .tt-words .w.bad{box-shadow:0 .1em 0 var(--err)}
  .tt-words .jetzt{color:var(--acci)}.blind .tt-words .w{color:var(--mute)}.blind .tt-words .w.cur{background:var(--acc);color:var(--acci);box-shadow:-.14em 0 0 var(--acc),.14em 0 0 var(--acc)}
  .tt-car,.tt-pace,.tt-front,.tt-spur{position:absolute;left:0;top:0;height:1.35em;pointer-events:none}
  .tt-car{z-index:-1;width:1ch}.tt-car::before{content:"";position:absolute;inset:-.03em -.04em;background:var(--acc);transform:skewX(var(--s))}
  .tt-spur{z-index:-2;left:-.3em;right:0;background:var(--tt-spur);transform-origin:0 0;transform:scaleX(0)}.blind .tt-spur{display:none}
  .weich~.tt-spur.weich,.tt-car.weich,.tt-spur.weich{transition:transform .09s ease-out}
  .tt-pace{z-index:1;width:4px;background:var(--tt-tief);outline:2px solid var(--bg)}.tt-pace.weich{transition:transform .12s linear}
  .tt-front{z-index:2;left:-110%;width:110%;background:var(--dunkel);border-right:6px solid var(--acc)}.tt-front.weich{transition:transform .1s linear}.tt-front::before{content:"";position:absolute;left:0;width:240%;height:20em;bottom:calc(100% + .1em);background:var(--dunkel)}
  .idle .tt-car{animation:ttblink 1.1s ease-in-out infinite}@keyframes ttblink{50%{opacity:.45}}.blind .tt-car{display:none}
  .off .tt-view{opacity:.3}
  .tt-lost{position:absolute;z-index:3;left:0;top:calc(1.6 * var(--tt-gr));display:none;padding:16px 28px;background:var(--dunkel);color:#fff;font:italic 800 22px/1.2 var(--ui);transform:skewX(var(--s));pointer-events:none}.off .tt-lost{display:block}
  .tt-hint{margin-top:12px;color:var(--ink);font:italic 700 17px/1.4 var(--ui);min-height:24px;max-width:86ch}

  .tt-unten{flex:none;margin-top:clamp(8px,2.2vh,26px);display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 40px}
  .tt-live{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px clamp(22px,3vw,48px);font:italic 700 17px/1.2 var(--ui)}
  .tt-live b{display:block;min-width:2ch;font:italic 900 clamp(34px,3.4vw,54px)/1.05 var(--ui);font-stretch:108%;letter-spacing:-.03em;font-variant-numeric:tabular-nums;white-space:nowrap}
  .tt-tempo{position:relative;isolation:isolate;display:flex;align-items:baseline;gap:.5em;margin-left:-8px;padding:6px 26px 6px 18px}.tt-tempo b{min-width:1ch;font-size:clamp(72px,8.6vw,136px);line-height:.86;font-stretch:112%;letter-spacing:-.05em}
  .tt-tempo::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--acc);transform:skewX(var(--s)) scaleX(0);transform-origin:0 50%;transition:transform .18s var(--ease)}.tt-tempo.vorn{color:var(--acci)}.tt-tempo.vorn::before{transform:skewX(var(--s))}
  .tt-serie{transform-origin:0 100%}.tt-serie.leer{visibility:hidden}.tt-serie b{transform-origin:0 100%;transition:scale .15s var(--ease)}
  .tt-rek{margin-left:auto;text-align:right;font:italic 700 17px/1.4 var(--ui);padding-bottom:4px}.tt-rek b{font-weight:900;font-variant-numeric:tabular-nums}

  /* Tempo-Verlauf: je Sekunde eine Säule, das Feld dahinter reicht bis zum Rekord oder Richtwert */
  .tt-lauf{position:relative;flex:1 1 90px;min-height:70px;margin:12px calc(var(--pad)*-1) 0;overflow:hidden}
  .tt-lauf .beet{position:absolute;inset:auto 0 0;height:var(--h,50%);background:var(--deep);transition:height .3s linear}
  .tt-lauf .sl{position:absolute;inset:0 -14px;transform:skewX(var(--s));transform-origin:0 100%}.tt-lauf .sl i{position:absolute;bottom:0;background:var(--tt-tief);transform-origin:0 100%;animation:ttsaeule .22s var(--ease)}.tt-lauf .sl i.vorn{background:var(--acc)}.tt-lauf .sl i.alt{background:var(--line);animation:none}
  .tt-lauf .sl i.f::after{content:"";position:absolute;left:0;right:0;top:-10px;height:6px;background:var(--err)}
  @keyframes ttsaeule{from{transform:scaleY(0)}}
  .tt-lauf p{position:absolute;right:calc(var(--pad) - 8px);bottom:var(--h,50%);transform:translateY(50%) skewX(var(--s));background:var(--dunkel);color:#fff;padding:7px 18px;font:italic 800 17px/1.1 var(--ui);font-variant-numeric:tabular-nums;transition:bottom .3s linear}.tt-lauf p span{display:block;transform:skewX(8deg)}
  .tt-lauf p.alt{right:auto;left:var(--pad);bottom:16px;transform:skewX(var(--s))}
  .tt-lauf.voll p:last-child{display:none}

  .tt-kb{flex:1;display:grid;align-content:center;gap:7px;width:100%;max-width:1060px;margin:16px auto;user-select:none;-webkit-user-select:none}.tt-kb div{display:flex;gap:7px}
  .tt-kb .kk{flex:var(--w,1) 1 0;height:clamp(32px,6.3vh,62px);background:var(--deep);font:italic 800 clamp(15px,1.5vw,21px)/1 var(--ui);box-shadow:0 5px 0 var(--dunkel)}.tt-kb .kk:is(.an,.kalt){transform:translateY(5px);box-shadow:none}.tt-kb .kk.an{background:var(--acc)}.tt-kb .kk.kalt{background:var(--err)}.tt-kb .mod{font-size:15px}

  .tt-code{--hoch:11;--tt-cg:clamp(16px,1.85vw,30px);display:grid;grid-template-columns:auto minmax(0,1fr);font-size:var(--tt-cg);line-height:1.7;height:calc(min(var(--hoch),max(4,var(--zeilen))) * 1.7em);overflow:hidden;width:100%}
  @media(max-height:900px){.tt-code{--hoch:7}}
  .tt-code .nrs,.tt-code .src{overflow:hidden;position:relative}.tt-code .nrs{padding:0 18px 0 0;color:var(--mute);text-align:right;user-select:none}
  .tt-code .nrs i{display:block;font-style:normal}.tt-code .nrs i.cur{color:var(--ink);font-weight:700}
  .tt-code .cl{display:block;white-space:pre;width:max-content;height:1.7em}.tt-code .cl.fertig{background:var(--tt-spur)}
  .tt-code :is(.tt-car,.tt-spur,.tt-pace,.tt-front){height:1.7em}.tt-code .tt-car::before{inset:.12em 0}.tt-code .tt-spur{left:0}
  .tt-code .cl span:is(.hl-k,.hl-f,.hl-t){font-weight:700}.tt-code .cl .hl-c{font-style:italic;color:var(--mute)}
  .tt-code .cl span.ok{color:var(--tt-spuri)}.tt-code .cl span.jetzt{color:var(--acci)}.tt-code .cl span.no{background:var(--err);color:var(--bg)}
  .tt-code .cl .nl{opacity:0;padding-left:.35ch}.tt-code .cl .nl.cur{opacity:1}.tt-code .cl .nl.no{opacity:1;color:var(--bg)}
  .tt-mob{display:none;gap:8px;margin-top:12px}.tt-mob .btn{min-width:104px}
  @media(pointer:coarse){.tt-mob{display:flex}}
  body.tt-fokus.playing :is(#top,.p-tipp>.opts,.tt-lauf,.tt-rek){opacity:0}body.tt-fokus.playing :is(#top,.p-tipp>.opts):is(:hover,:focus-within){opacity:1}

  .ttbar{display:flex;flex-wrap:wrap;align-items:center;gap:2px 4px;margin-left:-11px}.ttbar .trenn{width:3px;height:22px;background:var(--ink);opacity:.35;transform:skewX(var(--s));margin-inline:8px}
  .ttbar .opt>span{padding:0 4px 0 6px;font:italic 700 16px/1 var(--ui)}.ttbar .opt button::before{inset:3px 1px}
  .tt-pfeil::after{content:"";border:solid transparent;border-width:8px 6px 0;border-top-color:currentColor;transition:rotate .1s}.tt-pfeil[aria-expanded=true]::after{rotate:180deg}.opt .tt-pfeil[aria-expanded=true]:not(.da){color:var(--acci)}.opt .tt-pfeil:is([aria-expanded=true],.da)::before{background:var(--acc)}.opt .tt-pfeil.da{color:var(--acci);font-weight:800}
  .tt-menu{position:relative}.tt-klapp{--ink:#fff;--mute:#ffffffc4;--deep:#ffffff2b;--weiss:#fff;position:absolute;z-index:6;top:calc(100% + 8px);left:4px;width:max-content;padding:14px;background:var(--dunkel);color:#fff;box-shadow:-8px 8px 0 var(--acc)}
  .tt-klapp.liste{width:560px}.opt .liste button{display:grid;grid-template-columns:132px minmax(0,1fr);justify-content:start;align-items:baseline;gap:14px;width:100%;padding:11px 18px;text-align:left}.liste small{font:500 15px/1.35 var(--ui);color:var(--mute)}.liste [aria-pressed=true] small{color:inherit}
  .tt-klapp.werte{left:auto;right:0;padding:10px 14px 10px 20px}.werte>.zl{display:grid;grid-template-columns:92px minmax(0,1fr);align-items:center;min-height:52px;font:italic 700 16px/1.2 var(--ui)}.werte>.zl>span{color:var(--mute)}
  @media(max-width:1180px){.ttbar .trenn.eins{flex:0 0 100%;height:0;margin:0}}
  @media(max-width:760px){
    .ttbar{position:relative;margin-left:-8px;gap:0}.ttbar .opt>span{display:none}.ttbar .opt button{padding-inline:10px;font-size:16px}.ttbar .trenn{margin-inline:5px}.ttbar>.opt:first-child button{padding-inline:8.5px}
    .tt-menu{position:static}.tt-klapp,.tt-klapp.liste,.tt-klapp.werte{left:14px;right:0;width:auto}.opt .liste button{grid-template-columns:minmax(0,1fr);gap:2px;padding:9px 12px}.werte>.zl{grid-template-columns:72px minmax(0,1fr)}
    .tt-tempo{padding:5px 16px 5px 12px;margin-left:-4px}.tt-live{gap:6px 20px}.tt-live span:not(.tt-tempo){font-size:15px}.tt-rek{margin-left:0;text-align:left;font-size:16px}.tt-kb,.tt-kb div{gap:4px}.tt-kb .kk{font-size:15px;box-shadow:0 3px 0 var(--dunkel)}.tt-kb .mod>b{display:none}.tt-code .nrs{padding-right:10px}.tt-hint{font-size:16px}.tt-lost{font-size:18px;padding:12px 20px}}
  @media(max-height:480px){.g-tipptest{--tt-gr:22px}.tt-kb,.tt-lauf{display:none}.p-tipp>.opts{margin-top:2px}.tt-view{margin-top:4px}.tt-unten{margin-top:4px}.tt-hint{margin-top:2px}.tt-live b,.tt-tempo b{font-size:26px}.tt-code{--hoch:5;--tt-cg:16px}}

  .ttp h2{margin-bottom:14px}.ttp .txt{width:100%}.ttp ul{list-style:none;margin:14px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;max-height:min(46vh,400px);overflow:auto}
  .ttp li button{width:100%;min-height:52px;border:0;background:var(--bg);padding:7px 14px;text-align:left;font:italic 800 16px/1.25 var(--ui);color:var(--ink);cursor:pointer}.ttp li button small{display:block;font:500 14px/1.3 var(--ui);color:inherit}
  .ttp li button:is(.an,:hover){background:var(--acc);color:var(--acci)}.ttp .acts{margin-top:16px}.ttp p{margin-top:10px}

  .tt-erg{display:grid;gap:30px;min-width:0}.tt-erg h3,.tt-pan h3{margin-bottom:12px;font-size:24px;font-stretch:108%}.tt-zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:28px 40px}
  /* Fehler als Balken im Text, Paare als schräge Balken: Länge = Zeit */
  .tt-fl{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:16px}.tt-fl li{position:relative;isolation:isolate;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:center;justify-content:space-between;min-height:40px;padding:5px 16px}
  .tt-fl li::before,.tt-fl li::after{content:"";position:absolute;inset:0;z-index:-2;background:var(--deep);transform:skewX(var(--s))}.tt-fl li::after{z-index:-1;right:auto;width:calc(var(--l,0)*100%);background:var(--acc)}
  .tt-fl code{font:700 17px/1.35 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}.tt-fl code u{background:var(--err);color:var(--bg);text-decoration:none;padding:0 1px}.tt-fl span{font:italic 700 16px/1.3 var(--ui)}.tt-fl li[style]{flex-wrap:nowrap}.tt-fl li[style] code{color:var(--acci);font-size:18px;background:var(--acc);margin:-5px 0 -5px -10px;padding:5px 10px;clip-path:polygon(0 0,100% 0,calc(100% - 5px) 100%,0 100%)}.tt-fl li[style] span{flex:none;max-width:62%;padding:4px 12px;background:var(--bg);clip-path:polygon(4px 0,100% 0,calc(100% - 4px) 100%,0 100%);text-align:right}
  .tt-heat{display:grid;gap:5px;max-width:720px;container-type:inline-size}.tt-heat>div{display:flex;gap:5px}.tt-heat i{font:italic 800 clamp(13px,3.2cqw,20px)/1 var(--ui);flex:0 1 calc((100% - 60px)/13);aspect-ratio:1;display:grid;place-items:center;background:var(--hz);color:var(--hi)}
  .tt-heat i.leer{background:var(--deep);color:var(--mute)}
  .tt-heat .sp{flex:0 0 45%;aspect-ratio:auto;min-height:34px;margin-left:24%;font-size:14px}
  .tt-leg{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;font-size:15px;color:var(--mute);margin-top:12px}.tt-leg b{display:flex;gap:2px}.tt-leg i{width:24px;height:12px;transform:skewX(var(--s))}
  .tgraph svg{width:100%;height:230px;display:block;overflow:visible}.tgraph text{font:italic 700 14px var(--ui);fill:var(--ink)}
  .tgraph p{display:flex;gap:4px 22px;flex-wrap:wrap;font:italic 700 15px/1.4 var(--ui);margin-bottom:12px}.tgraph p i{display:inline-block;width:16px;height:14px;margin-right:9px;vertical-align:-1px;transform:skewX(var(--s))}
  .tgraph svg{touch-action:pan-y}.tgraph .tt-les{display:block;margin:10px 0 0;min-height:1.4em;font:italic 800 17px/1.4 var(--ui);font-variant-numeric:tabular-nums}.tgraph .sek{opacity:.35}
  .tt-wort{display:flex;flex-wrap:wrap;gap:6px 8px;margin:0 0 18px;padding:0 6px;list-style:none;font:700 19px/1.3 var(--mono)}.tt-wort li{position:relative;isolation:isolate;padding:7px 16px;overflow-wrap:anywhere;min-width:0}.tt-wort li::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--deep);transform:skewX(var(--s))}
  .tt-tast{display:grid;gap:14px}.tt-tast .tabs{justify-self:start}.tt-top{margin:14px 0 0;font:italic 700 16px/1.5 var(--ui)}.tt-top b{font:700 17px var(--mono)}
  .tt-pan{display:grid;gap:26px;min-width:0}.tt-pan>.btn{justify-self:start}`);

  /* ---------- Langzeit-Statistik ---------- */
  const store = () => {
    let d = CK.S.data.typing; if (!obj(d)) d = CK.S.data.typing = {};
    for (const k of ['total', 'keys', 'pairs', 'days', 'cfg']) if (!obj(d[k])) d[k] = {};
    for (const k of ['rounds', 'ms', 'right', 'wrong', 'best']) if (!Number.isFinite(d.total[k])) d.total[k] = 0;
    for (const [k, n] of [['keys', 4], ['pairs', 2], ['days', 3]]) for (const i in d[k]) { const a = d[k][i]; if (!Array.isArray(a) || a.length !== n || !a.every(x => Number.isFinite(x) && x >= 0)) delete d[k][i]; }
    if (typeof d.own !== 'string') d.own = '';
    return d;
  };
  const cfg = k => { const c = store().cfg; return k in c ? !!c[k] : k !== 'fokus' && k !== 'tasten'; };
  const low = c => c.length === 1 ? (c.toLowerCase().length === 1 ? c.toLowerCase() : c) : c;
  const remember = (R, wpm, acc, ms, valid) => {
    const d = store();
    for (const [c, a] of R.keys) { const k = d.keys[c] = d.keys[c] || [0, 0, 0, 0]; a.forEach((v, i) => k[i] += v); k[2] = Math.round(k[2]); if (k[0] + k[1] > 600) d.keys[c] = k.map(x => Math.round(x / 2)); } // Altes verblasst, damit Übung sichtbar wird
    for (const [c, a] of R.pairs) { const k = d.pairs[c] = d.pairs[c] || [0, 0]; k[0] += a[0]; k[1] = Math.round(k[1] + a[1]); if (k[0] > 200) d.pairs[c] = k.map(x => Math.round(x / 2)); }
    const p = Object.entries(d.pairs); if (p.length > 400) d.pairs = Object.fromEntries(p.sort((a, b) => b[1][0] - a[1][0]).slice(0, 320));
    if (valid) {
      const t = d.total, k = CK.day(), e = d.days[k] = d.days[k] || [0, 0, 0]; t.rounds++; t.ms += Math.round(ms); t.right += R.right; t.wrong += R.wrong; t.best = Math.max(t.best, Math.round(wpm * 10) / 10);
      e[0]++; e[1] += Math.round(wpm * 10) / 10; e[2] += Math.round(acc * 10) / 10; const all = Object.keys(d.days).sort(); while (all.length > 120) delete d.days[all.shift()];
    }
  };
  const avgMs = keys => { let s = 0, n = 0; for (const k of Object.values(keys)) { s += k[2]; n += k[3]; } return n ? s / n : 0; };
  // Schwäche: Fehlerquote (geglättet) plus Rückstand beim Tempo. Erst ab 8 Anschlägen.
  const weak = (n = 6, only = null) => {
    const keys = store().keys, m = avgMs(keys);
    return Object.entries(keys).filter(([c, k]) => c !== ' ' && k[0] + k[1] >= 8 && (!only || only.test(c))).map(([c, k]) => [c, (k[1] + .3) / (k[0] + k[1] + 6) * 5 + (m && k[3] ? Math.max(0, k[2] / k[3] / m - 1) * .5 : 0)]).filter(x => x[1] > .12).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
  };
  const slow = (pairs, n, min) => [...pairs].filter(p => p[1][0] >= min).map(([c, a]) => [c, a[1] / a[0], a[0]]).sort((a, b) => b[1] - a[1]).slice(0, n);

  /* ---------- Heatmap ---------- */
  // Schriftfarbe, die auf CK.heat(v) besser lesbar ist
  const hell = l => { const [a, b, c] = l.map(x => (x / 255) ** 2.2); return .2126 * a + .7152 * b + .0722 * c; }, hex = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
  const drauf = v => { const L = hell(CK.heatRGB(v)), k = f => { const l = hell(hex(CK.farbe(f))); return (Math.max(l, L) + .05) / (Math.min(l, L) + .05); }; return k('ink') > k('acci') ? 'var(--ink)' : 'var(--acci)'; };
  const LAY = CK.lang === 'de' ? ['^1234567890ß´', 'qwertzuiopü+', 'asdfghjklöä#', '<yxcvbnm,.-'] : ['`1234567890-=', 'qwertyuiop[]\\', 'asdfghjkl;\'', 'zxcvbnm,./'];
  const SHIFT = CK.lang === 'de' ? { '°': '^', '!': 1, '"': 2, '§': 3, $: 4, '%': 5, '&': 6, '/': 7, '(': 8, ')': 9, '=': 0, '?': 'ß', '`': '´', '{': 7, '[': 8, ']': 9, '}': 0, '\\': 'ß', '*': '+', '~': '+', '@': 'q', '€': 'e', "'": '#', '>': '<', '|': '<', ';': ',', ':': '.', _: '-' }
    : { '~': '`', '!': 1, '@': 2, '#': 3, $: 4, '%': 5, '^': 6, '&': 7, '*': 8, '(': 9, ')': 0, _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };
  // Tastatur unter dem Text: zeigt jeden Anschlag. Liest beim Tippen nie das Layout.
  const DE = CK.lang === 'de', MOD = DE ? [[['', 0], ['⌫', 1.9]], [['Tab', 1.45], ['', 1.45]], [['Fest', 1.7], ['Enter', 1.2]], [['Shift', 1.2], ['Shift', 2.7]]] : [[['', 0], ['⌫', 1.9]], [['Tab', 1.45], ['', 0]], [['Caps', 1.7], ['Enter', 2.2]], [['Shift', 2.2], ['Shift', 2.7]]];
  const tastatur = voll => {
    const mod = ([l, w]) => w ? `<i class="kk mod" style="--w:${w}"${l ? ` data-m="${l}"` : ''}><b>${l}</b></i>` : '';
    const el = h(`<div class="tt-kb" aria-hidden="true">${LAY.map((z, i) => !i && !voll ? '' : `<div>${mod(MOD[i][0])}${[...z].map(c => `<i class="kk" data-k="${esc(c)}"><b>${esc(c === 'ß' ? c : c.toUpperCase())}</b></i>`).join('')}${mod(MOD[i][1])}</div>`).join('')}<div>${mod([DE ? 'Strg' : 'Ctrl', 1.3])}${mod(['Alt', 1.3])}<i class="kk" data-k=" " style="--w:7"></i>${mod(['Alt', 1.3])}${mod([DE ? 'Strg' : 'Ctrl', 1.3])}</div></div>`);
    const m = new Map(); el.querySelectorAll('[data-k]').forEach(k => m.set(k.dataset.k, k)); el.querySelectorAll('[data-m]').forEach(k => m.set(k.dataset.m, k));
    const uhr = new Map(), hoch = k => { k.classList.remove('an', 'kalt'); uhr.delete(k); };
    const druck = (k, ok) => { if (!k) return; clearTimeout(uhr.get(k)); k.classList.toggle('kalt', !ok); k.classList.toggle('an', ok); uhr.set(k, setTimeout(hoch, 120, k)); };
    return { el, an(c, ok = true) { const b = c === '\n' ? 'Enter' : c === '\b' ? '⌫' : String(SHIFT[c] ?? low(c)); druck(m.get(b), ok); if (SHIFT[c] !== undefined || c !== low(c)) druck(m.get('Shift'), true); } };
  };
  const heat = (keys, by = 'err') => { // keys: Einträge [zeichen, [richtig, falsch, msSumme, msAnzahl]]
    const m = {}; for (const [c, k] of keys) { const b = String(SHIFT[c] ?? c), e = m[b] = m[b] || [0, 0, 0, 0]; k.forEach((v, i) => e[i] += v); }
    const all = Object.values(m), mean = all.reduce((s, k) => s + k[2], 0) / Math.max(1, all.reduce((s, k) => s + k[3], 0));
    const val = k => by === 'err' ? Math.min(1, k[1] / (k[0] + k[1]) / .2) : k[3] ? Math.min(1, Math.max(0, k[2] / k[3] / mean - .7) / 1.1) : 0;
    const say = k => by === 'err' ? T(`${k[1]} von ${k[0] + k[1]} falsch`, `${k[1]} of ${k[0] + k[1]} wrong`) : k[3] ? num(k[2] / k[3]) + ' ms' : '–';
    const key = (c, cl = '') => { const k = m[c], v = k && k[0] + k[1] ? val(k) : -1, name = c === ' ' ? T('Leertaste', 'Space') : c; return `<i class="${cl}${v < 0 ? ' leer' : ''}"${v < 0 ? '' : ` style="--hz:${CK.heat(v)};--hi:${drauf(v)}"`} title="${esc(name)}: ${v < 0 ? T('nicht getippt', 'not typed') : say(k)}">${esc(name)}</i>`; };
    const rows = LAY.map(r => [...r]), known = new Set(rows.flat()), extra = Object.keys(m).filter(c => !known.has(c) && c !== ' ').slice(0, 12), rang = k => by === 'err' ? k[1] / (k[0] + k[1] + 2) : k[3] > 1 && k[2] / k[3] > mean ? k[2] / k[3] : 0, // geglättet: 1 von 1 falsch wiegt weniger als 4 von 6
      top = Object.entries(m).filter(([, k]) => rang(k) > 0).sort((a, b) => rang(b[1]) - rang(a[1])).slice(0, 5);
    const el = h(`<div><div class="tt-heat" role="img" aria-label="${by === 'err' ? T('Fehler je Taste', 'Mistakes per key') : T('Tempo je Taste', 'Speed per key')}: ${esc(top.map(([c, k]) => `${c === ' ' ? T('Leertaste', 'space') : c} ${say(k)}`).join(', ') || T('keine Auffälligkeiten', 'nothing notable'))}">${rows.map((r, i) => `<div style="padding-left:${[0, 4, 6, CK.lang === 'de' ? 2 : 9][i]}%">${r.map(c => key(c)).join('')}</div>`).join('')}<div>${key(' ', 'sp')}</div>${extra.length ? `<div>${extra.map(c => key(c)).join('')}</div>` : ''}</div>${top.length ? `<p class="tt-top">${top.slice(0, 3).map(([c, k]) => `<b>${c === ' ' ? T('Leertaste', 'space') : esc(c)}</b> ${say(k)}`).join(', ')}</p>` : ''}
      <p class="tt-leg"><span>${by === 'err' ? T('fehlerfrei', 'no mistakes') : T('schnell', 'fast')}</span><b>${[0, .25, .5, .75, 1].map(v => `<i style="background:${CK.heat(v)}"></i>`).join('')}</b><span>${by === 'err' ? T('20 % falsch oder mehr', '20 % wrong or more') : T('langsam', 'slow')}</span></p></div>`);
    return el;
  };
  const heatTabs = keys => { // Tastatur, umschaltbar zwischen Fehlern und Tempo
    const box = h('<div></div>'), el = h(`<div class="tt-tast"><div class="tabs" role="group" aria-label="${T('Tastatur zeigt', 'Keyboard shows')}"><button>${T('Fehler', 'Mistakes')}</button><button>${T('Tempo', 'Speed')}</button></div></div>`), [a, b] = el.firstChild.children;
    const draw = by => { box.replaceChildren(heat(keys, by)); a.setAttribute('aria-pressed', by === 'err'); b.setAttribute('aria-pressed', by !== 'err'); }; a.onclick = () => draw('err'); b.onclick = () => draw('ms'); draw('err'); el.append(box); return el;
  };
  const pairList = l => `<ul class="tt-fl">${l.map(([c, ms]) => `<li style="--l:${(ms / Math.max(...l.map(x => x[1]))).toFixed(3)}"><code>${esc(c)}</code><span>${num(ms)} ms</span></li>`).join('')}</ul>`;

  /* ---------- Tempo-Diagramm ---------- */
  // Säulen wie beim Tippen: je Punkt eine, ab ref (Rekord oder Richtwert) in der Akzentfarbe. Das Feld dahinter reicht bis ref.
  const graph = (s, x = p => p.t + ' s', two = true, ref = 0, refName = '') => {
    const H = 230, B = 26, O = 20, wert = p => two ? p.raw : p.wpm, max = Math.max(20, ref * 1.12, ...s.map(wert)), y = v => O + (1 - v / max) * (H - B - O), top = Math.max(...s.map(wert));
    const box = h(`<div class="tgraph"><p>${two ? `<span><i style="background:var(--${ref ? 'tt-tief' : 'acc'})"></i>${T('WPM je Sekunde', 'WPM per second')}</span>${ref ? `<span><i style="background:var(--acc)"></i>${T('ab', 'from')} ${esc(refName)}</span>` : ''}${s.some(p => p.err) ? `<span><i style="background:var(--err);height:6px;vertical-align:3px"></i>${T('Fehler', 'Mistakes')}</span>` : ''}` : `<span><i style="background:var(--acc)"></i>${T('WPM je Tag', 'WPM per day')}</span>`}</p><svg role="img" aria-label="${T(`Verlauf des Tipptempos, zuletzt ${num(s[s.length - 1].wpm)} WPM`, `Typing speed over time, ${num(s[s.length - 1].wpm)} WPM at the end`)}"></svg>${two ? '<p class="tt-les"></p>' : ''}</div>`), svg = $('svg', box); let breit = 1;
    const draw = w => { // Breite = echte Pixel, damit die Schrift nicht verzerrt
      const b = Math.min(90, w / s.length), n = s.length, step = Math.max(1, Math.ceil(n / (w / 64))), sch = (v, X, W) => { const o = y(v), k = (H - B - o) * .1; return `${X + k},${o} ${X + k + W},${o} ${X + W},${H - B} ${X},${H - B}`; }; let gross = false;
      breit = b; svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
      svg.innerHTML = (ref ? `<rect x="0" width="${w}" y="${y(ref)}" height="${H - B - y(ref)}" fill="var(--deep)"/>` : `<rect x="0" width="${w}" y="${H - B - 3}" height="3" fill="var(--ink)"/>`)
        + s.map((p, i) => { const v = wert(p), X = i * b, W = Math.max(1, b * .84), an = !gross && v === top && (gross = true); return `<polygon points="${sch(v, X, W)}" fill="var(--${two && v < ref ? 'tt-tief' : 'acc'})"><title>${esc(x(p))}: ${num(v)} WPM${p.err ? `, ${num(p.err)} ${T('Fehler', 'mistakes')}` : ''}</title></polygon>${p.err ? `<rect x="${X + (H - B - y(v)) * .1}" width="${W}" y="${y(v) - 9}" height="6" fill="var(--err)"/>` : ''}${an ? `<text x="${Math.min(w - 14, Math.max(14, X + W / 2 + 4))}" y="${y(v) - (p.err ? 14 : 6)}" text-anchor="middle" style="font-size:17px;font-weight:900">${num(v)}</text>` : ''}${i % step === 0 ? `<text x="${X}" y="${H - 5}">${x(p)}</text>` : ''}`; }).join('');
    };
    if (two) { // Finger oder Maus auf den Säulen: was in dieser Sekunde war
      const les = $('.tt-les', box), roh = s.map(p => p.raw), ruhe = T(`Schnellste Sekunde ${num(Math.max(...roh))} WPM, langsamste ${num(Math.min(...roh))} WPM`, `Fastest second ${num(Math.max(...roh))} WPM, slowest ${num(Math.min(...roh))} WPM`); let z = null; les.textContent = ruhe;
      const lies = e => {
        const i = Math.max(0, Math.min(s.length - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left) / breit))), p = s[i], wo = [...new Set(p.wo)];
        if (!z || !z.isConnected) { z = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); z.setAttribute('class', 'sek'); z.setAttribute('fill', 'var(--mute)'); svg.prepend(z); }
        for (const [k, v] of [['x', i * breit], ['width', breit], ['y', 0], ['height', H - B]]) z.setAttribute(k, v);
        les.textContent = T(`Sekunde ${p.t}: ${num(p.raw)} WPM`, `Second ${p.t}: ${num(p.raw)} WPM`) + (p.err ? `, ${p.err} ${T('Fehler', p.err > 1 ? 'mistakes' : 'mistake')}${wo.length ? T(' bei ', ' at ') + wo.map(show).join(', ') : ''}` : '');
      };
      svg.onpointermove = svg.onpointerdown = lies; svg.onpointerleave = () => { if (z) z.remove(); z = null; les.textContent = ruhe; };
    }
    new ResizeObserver(e => { const w = e[0].contentRect.width; if (w) draw(w); }).observe(box); return box;
  };

  /* ---------- Texte ---------- */
  const PUNCT = ['.', ',', '.', ',', '!', '?', ':', ';'];
  const wordPool = o => { const L = CK.wordLevels[o.sprache]; return () => o.stufe === 'schwer' ? pick(CK.rand() < .7 ? L.schwer : L.mittel) : o.stufe === 'mittel' ? pick(CK.rand() < .6 ? L.mittel : L.leicht) : pick(L.leicht); };
  const figure = () => [() => rnd(0, 99), () => rnd(100, 9999), () => rnd(1900, 2030), () => `${rnd(0, 99)}.${rnd(10, 99)}`, () => `${rnd(0, 23)}:${String(rnd(0, 59)).padStart(2, '0')}`, () => `${rnd(1, 28)}.${rnd(1, 12)}.`, () => `0${rnd(100, 999)}/${rnd(1000, 9999)}`][rnd(0, 6)]() + '';
  const maker = o => {
    let cap = o.zeichen === 'an', last = '', next = wordPool(o);
    if (o.modus === 'zeichen') { next = o.stufe === 'leicht' ? figure : o.stufe === 'mittel' ? () => pick(CK.symbols.sonder) : () => pick(CK.rand() < .6 ? CK.symbols.regex : CK.symbols.sonder); return n => { const out = []; while (out.length < n) { const w = next(); if (w !== last) out.push(last = w); } return out; }; }
    if (o.modus === 'training') { // Wörter mit vielen schwachen Tasten und langsamen Paaren bevorzugen
      const ks = o.ziel, sp = slow(Object.entries(store().pairs), 8, 6).map(x => x[0]), L = CK.wordLevels[o.sprache], src = o.stufe === 'leicht' ? L.leicht : o.stufe === 'mittel' ? [...L.mittel, ...L.leicht] : [...L.schwer, ...L.mittel];
      const top = src.map(w => { const l = w.toLowerCase(); let s = 0; for (const c of l) { const i = ks.indexOf(c); if (i >= 0) s += 2 - i / ks.length; } for (const p of sp) if (l.includes(p)) s += .8; return [w, s / Math.sqrt(l.length)]; }).sort((a, b) => b[1] - a[1]).slice(0, 90).map(x => x[0]);
      next = () => pick(top);
    }
    return n => {
      const out = [];
      while (out.length < n) {
        let w = next(); if (w === last) continue; last = w;
        if (o.zahlen === 'an' && CK.rand() < .12) w = String(rnd(1, pick([9, 99, 2026])));
        if (cap) { w = w[0].toUpperCase() + w.slice(1); cap = false; }
        if (o.zeichen === 'an' && CK.rand() < .2) { const p = pick(PUNCT); w += p; cap = '.!?'.includes(p); }
        out.push(w);
      }
      return out;
    };
  };
  // Handy-Tastaturen setzen gern typografische Zeichen, die zählen wie die einfachen.
  const plain = c => /[‘’‚‛´]/.test(c) ? "'" : /[“”„‟«»]/.test(c) ? '"' : /[–—]/.test(c) ? '-' : c === '\u00a0' ? ' ' : c === '…' ? '.' : c, same = (a, b) => a === b || plain(a) === plain(b);
  const cleanOwn = t => t.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/\p{Extended_Pictographic}|[\ufe0f\u20e3\u{10000}-\u{10ffff}]/gu, c => /[\d#*©®]/.test(c) ? c : '').replace(/[ \u00a0]+$/gm, '').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\s+$/g, '').slice(0, 4000);

  /* ---------- Modi und Optionen ---------- */
  const MODES = [
    ['zeit', T('Zeit', 'Time'), T('Tipp los. Die Uhr läuft ab dem ersten Buchstaben.', 'Start typing. The clock starts with your first letter.')],
    ['woerter', T('Wörter', 'Words'), T('Tipp alle Wörter so schnell du kannst.', 'Type all the words as fast as you can.')],
    ['zitat', 'Text', T('Ein ganzer Text mit Satzzeichen.', 'A whole text with punctuation.')],
    ['code', 'Code', T('Enter wechselt die Zeile, eingerückt wird von selbst.', 'Enter starts the next line, indentation is automatic.')],
    ['tod', T('Fehlerfrei', 'Sudden Death'), T('Ein Tippfehler und die Runde ist vorbei. Gewertet wird über die volle Zeit: Durchhalten lohnt sich.', 'One typo ends the round. Your score is measured over the full time, so surviving pays off.')],
    ['eskalation', T('Verfolger', 'Chaser'), T('Eine Linie läuft hinter dir durch den Text und wird immer schneller. Es zählt das höchste Mindesttempo, das du mithältst.', 'A line runs through the text behind you and keeps getting faster. Your score is the highest minimum speed you keep up with.')],
    ['blind', T('Blind', 'Blind'), T('Du siehst nicht, was du tippst. Markiert ist nur das Wort, bei dem du gerade bist.', 'You cannot see what you type. Only the word you are on is marked.')],
    ['training', T('Training', 'Weak Keys'), T('Wörter mit deinen schwächsten Tasten:', 'Words with your weakest keys:')],
    ['zeichen', T('Zeichen', 'Symbols'), T('Zahlen und Sonderzeichen. Leertaste zwischen den Gruppen.', 'Numbers and symbols. Press space between the groups.')],
    ['eigen', T('Eigener Text', 'Own Text'), T('Text, den du selbst einfügst.', 'Text you paste in yourself.')]
  ];
  const TIMED = ['zeit', 'tod', 'blind', 'zeichen'], COUNT = ['woerter', 'training'], WORDY = ['zeit', 'woerter', 'tod', 'eskalation', 'blind', 'training'];
  const onOff = [['aus', T('Aus', 'Off')], ['an', T('An', 'On')]], LEVELS = [['leicht', T('Leicht', 'Easy')], ['mittel', T('Mittel', 'Medium')], ['schwer', T('Schwer', 'Hard')]];
  const has = (o, id) => id === 'zeit' ? TIMED.includes(o.modus) : id === 'anzahl' ? COUNT.includes(o.modus) : id === 'sprache' ? WORDY.includes(o.modus) || o.modus === 'zitat' : id === 'stufe' ? o.modus !== 'eigen' && !(o.modus === 'code' && o.form === 'zeilen') : id === 'zeichen' || id === 'zahlen' ? WORDY.includes(o.modus) : id === 'code' || id === 'form' ? o.modus === 'code' : true;
  const OPTS = [
    { id: 'modus', label: T('Modus', 'Mode'), values: MODES.map(m => [m[0], m[1]]), def: 'zeit' },
    { id: 'zeit', label: T('Sekunden', 'Seconds'), values: [15, 30, 60, 120].map(x => [x, '' + x]), def: 30 },
    { id: 'anzahl', label: T('Wörter', 'Words'), values: [10, 25, 50, 100].map(x => [x, '' + x]), def: 25 },
    { id: 'stufe', label: T('Stufe', 'Difficulty'), values: LEVELS, def: 'leicht' },
    { id: 'sprache', label: T('Sprache', 'Language'), values: [['de', T('Deutsch', 'German')], ['en', T('Englisch', 'English')]], def: CK.lang },
    { id: 'code', label: 'Code', values: CK.codeLangs.map(l => [l.id, l.name]), def: 'luau' },
    { id: 'form', label: T('Übung', 'Exercise'), values: [['voll', T('Ganzer Code', 'Full code')], ['uebung', T('Spezialübung', 'Drill')], ['zeilen', T('Einzelne Zeilen', 'Single lines')]], def: 'voll' },
    { id: 'zeichen', label: T('Satzzeichen', 'Punctuation'), values: onOff, def: 'aus' },
    { id: 'zahlen', label: T('Zahlen', 'Numbers'), values: onOff, def: 'aus' }
  ].map(d => ({ ...d, when: o => has(o, d.id) }));
  const LINES = { luau: 'lua', js: 'js' }, lines = o => o.form === 'zeilen' && LINES[o.code]; // alte Übung mit den alten Schlüsseln code-lua und code-js
  const variant = o => {
    const st = o.stufe === 'leicht' ? [] : [o.stufe], ex = [...(o.zeichen === 'an' ? ['satzzeichen'] : []), ...(o.zahlen === 'an' ? ['zahlen'] : [])], m = o.modus;
    if (m === 'eigen') return 'eigen';
    if (m === 'code') return lines(o) ? 'code-' + lines(o) : ['code', o.code, o.stufe, ...(o.form === 'uebung' ? ['uebung'] : [])].join('-');
    if (m === 'zitat') return ['satz', o.sprache, ...st].join('-');
    if (m === 'zeichen') return ['zeichen', o.zeit, o.stufe].join('-');
    return [m, ...(m === 'eskalation' ? [] : [COUNT.includes(m) ? o.anzahl : o.zeit]), o.sprache, ...st, ...ex].join('-');
  };
  const PAR = { zeit: 65, woerter: 65, satz: 65, tod: 50, eskalation: 60, blind: 55, training: 55 };
  const par = v => { const p = v.split('-'), i = p.includes('schwer') ? 2 : p.includes('mittel') ? 1 : 0; return p[0] === 'code' ? (p.length < 3 ? 45 : p[3] ? [32, 28, 26][i] : [45, 40, 36][i]) : p[0] === 'zeichen' ? [35, 25, 20][i] : (PAR[p[0]] || 65) - [0, 7, 14][i]; };
  const variantLabel = v => {
    const p = v.split('-'), st = LEVELS.find(l => p.includes(l[0])), out = [];
    if (p[0] === 'code') { const l = CK.codeLangs.find(x => x.id === p[1]); out.push('Code ' + (p.length < 3 ? { lua: 'Luau', js: 'JavaScript' }[p[1]] || p[1] : l ? l.name : p[1]), ...(p.length < 3 ? [T('einzelne Zeilen', 'single lines')] : p[3] ? [CK.codeDrill(p[1]).name] : [])); }
    else {
      out.push((MODES.find(m => m[0] === (p[0] === 'satz' ? 'zitat' : p[0])) || [0, p[0]])[1]); const n = p.find(x => /^\d+$/.test(x)); if (n) out.push(COUNT.includes(p[0]) ? T(`${n} Wörter`, `${n} words`) : `${n} s`);
      if (p.includes('de')) out.push(T('Deutsch', 'German')); if (p.includes('en')) out.push(T('Englisch', 'English'));
    }
    if (st) out.push(st[1]); if (p.includes('satzzeichen')) out.push(T('Satzzeichen', 'punctuation')); if (p.includes('zahlen')) out.push(T('Zahlen', 'numbers'));
    return out.join(', ');
  };

  // Geht auch auf der Ergebnis-Seite, wo ctx.setOpts schon ruht. „Eigener Text“ wird nicht als Voreinstellung gespeichert.
  const setOpts = p => {
    const c = CK.cur; if (!c || c.g.id !== 'tipptest') return; const war = c.opts.modus === 'code' && lines(c.opts), o = Object.assign(c.opts, p), old = CK.S.opts.tipptest || {};
    if (!has(o, 'form') || (o.form === 'zeilen' && !LINES[o.code])) o.form = 'voll'; if (war && !(o.modus === 'code' && lines(o)) && !p.stufe) o.stufe = 'leicht';
    const keep = () => { if (!c.play) CK.S.opts.tipptest = { ...o, modus: o.modus !== 'eigen' ? o.modus : old.modus && old.modus !== 'eigen' ? old.modus : 'zeit' }; CK.save(); };
    keep(); if (c.state === 'result') { again = o.modus === 'eigen'; CK.route(); } else { me.setOpts({}); keep(); }
  };
  let ueben = null; // Wörter für die nächste Runde, einmalig
  let me = null, again = false; // laufende Runde; „Eigener Text“ aus dem Ergebnis heraus gewählt
  const modal = (html, onClose) => {
    const m = h(`<div class="modal" role="dialog" aria-modal="true" data-zone="type"><div class="ttp">${html}</div></div>`), back = document.activeElement;
    const close = () => { m.remove(); removeEventListener('hashchange', close); if (onClose) onClose(); const t = $('#typer'); if (t && t.isConnected) t.focus({ preventScroll: true }); else if (back && back.isConnected) back.focus(); };
    m.addEventListener('keydown', e => {
      e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); return close(); }
      if (e.key === 'Tab') { const f = [...m.querySelectorAll('input,textarea,button')].filter(x => !x.disabled && x.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
    });
    m.addEventListener('pointerdown', e => { if (e.target === m) { e.preventDefault(); close(); } }); addEventListener('hashchange', close); document.body.append(m); return { m, close };
  };
  const chooseLang = o => {
    const { m, close } = modal(`<h2>${T('Code-Sprache', 'Code language')}</h2><input class="txt" type="search" aria-label="${T('Sprache suchen', 'Search languages')}" placeholder="${T('Suchen, z. B. Python oder Roblox', 'Search, e.g. Python or Roblox')}" autocomplete="off" spellcheck="false"><ul></ul><p class="mute" hidden>${T('Keine Sprache gefunden.', 'No language found.')}</p>`);
    const inp = $('input', m), ul = $('ul', m), rec = CK.S.games.tipptest || {}; let list = [], at = 0;
    const mark = () => [...ul.querySelectorAll('button')].forEach((b, i) => { b.classList.toggle('an', i === at); if (i === at) b.scrollIntoView({ block: 'nearest' }); });
    const draw = () => {
      const q = inp.value.trim().toLowerCase(), rank = l => { const n = l.name.toLowerCase(), a = l.alias.split(' '); return n === q || a.includes(q) ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : a.some(x => x.startsWith(q)) ? 3 : 9; };
      list = CK.codeLangs.filter(l => rank(l) < 9); if (q) list.sort((a, b) => rank(a) - rank(b)); at = q ? 0 : Math.max(0, list.findIndex(l => l.id === o.code));
      ul.replaceChildren(...list.map(l => { const b = LEVELS.map(s => rec[`code-${l.id}-${s[0]}`]).filter(Boolean), li = h(`<li><button>${esc(l.name)}<small>${b.length ? T('Rekord ', 'Best ') + num(Math.max(...b.map(x => x.best))) + ' WPM' : T('Noch nicht getippt', 'Not typed yet')}</small></button></li>`); $('button', li).onclick = () => { close(); setOpts({ code: l.id }); }; return li; }));
      $('p', m).hidden = !!list.length; mark();
    };
    inp.oninput = draw; inp.onkeydown = e => {
      const cols = getComputedStyle(ul).gridTemplateColumns.split(' ').length, d = { ArrowDown: cols, ArrowUp: -cols }[e.key];
      if (d) { e.preventDefault(); at = Math.min(list.length - 1, Math.max(0, at + d)); mark(); } else if (e.key === 'Enter' && list[at]) { e.preventDefault(); close(); setOpts({ code: list[at].id }); }
    };
    draw(); inp.focus();
  };
  const editOwn = () => {
    const d = store(), { m, close } = modal(`<h2>${T('Eigener Text', 'Own text')}</h2><textarea class="txt" maxlength="4000" aria-label="${T('Dein Text', 'Your text')}" placeholder="${T('Text hier einfügen, zum Beispiel Vokabeln oder ein Stück Code', 'Paste your text here, for example vocabulary or a piece of code')}"></textarea><label class="field"><span>${T('Zeilen behalten (für Code und Listen)', 'Keep the lines (for code and lists)')}</span><input type="checkbox"></label><p class="mute">${T('Der Text bleibt in deinem Spielstand. Runden mit eigenem Text zählen nicht als Rekord.', 'The text stays in your save. Rounds with your own text do not count as records.')}</p><div class="acts"><button class="btn go">${T('Tippen', 'Type it')}</button><button class="btn ghost">${T('Abbrechen', 'Cancel')}</button></div>`);
    const ta = $('textarea', m), ck = $('input', m), go = $('.go', m), chk = () => { go.disabled = cleanOwn(ta.value).replace(/\s/g, '').length < 5; }; ta.value = d.own; ck.checked = !!d.cfg.ownLines; chk();
    ta.oninput = chk; ta.onpaste = () => setTimeout(() => { if (/\n[ \t]+\S/.test(ta.value)) ck.checked = true; }, 0);
    go.onclick = () => { const s = store(); s.own = cleanOwn(ta.value); s.cfg.ownLines = ck.checked; close(); setOpts({ modus: 'eigen' }); }; $('.ghost', m).onclick = close; ta.focus();
  };

  /* ---------- Bedienleiste: eine Zeile. Vier Modi stehen offen, die übrigen und die Einstellungen klappen auf. ---------- */
  const HAUPT = ['zeit', 'woerter', 'zitat', 'code'];
  let offen = ''; // aufgeklappt: '' | 'modi' | 'mehr'; bleibt beim Umstellen offen
  const klapp = id => { offen = id; document.querySelectorAll('.tt-menu').forEach(m => { const an = m.dataset.id === id; m.firstElementChild.setAttribute('aria-expanded', an); m.lastElementChild.hidden = !an; }); };
  document.addEventListener('pointerdown', e => { if (offen && !e.target.closest('.tt-menu')) klapp(''); }, true);
  document.addEventListener('keydown', e => { if (!offen || e.key !== 'Escape' || $('.modal')) return; e.preventDefault(); e.stopPropagation(); const k = $(`.tt-menu[data-id=${offen}]`); if (k && k.contains(document.activeElement)) k.firstElementChild.focus(); klapp(''); }, true);
  const bar = ctx => {
    const box = $('.play .opts'), c = CK.cur; if (!box || !c || c.play) return; const o = c.opts;
    const alt = document.activeElement, foc = box.contains(alt) && alt.matches(':focus-visible') && alt.dataset.o, el = h('<div class="ttbar"></div>');
    const btn = (key, label, on, fn) => { const b = h(`<button data-o="${key}"${on === null ? '' : ` aria-pressed="${on}"`}></button>`); b.textContent = label; b.onclick = fn; return b; };
    const group = (label, ...b) => { const g = h(`<div class="opt" role="group" aria-label="${esc(label)}"></div>`); g.append(...b); return g; }, trenn = (k = '') => h(`<i class="trenn ${k}"></i>`);
    const vals = id => { const d = OPTS.find(x => x.id === id); const g = group(d.label, ...d.values.map(([v, l]) => btn(id + v, l, o[id] === v, () => setOpts({ [id]: v })))); if (id === 'zeit' || id === 'anzahl') g.prepend(h(`<span>${esc(d.label)}</span>`)); return g; };
    const menu = (id, label, klasse, ...inhalt) => { const m = h(`<div class="tt-menu" data-id="${id}"><button class="tt-pfeil" data-o="${id}" aria-expanded="${offen === id}"></button><div class="tt-klapp ${klasse}"${offen === id ? '' : ' hidden'}></div></div>`); m.firstElementChild.textContent = label; m.firstElementChild.onclick = () => klapp(offen === id ? '' : id); m.lastElementChild.append(...inhalt); return m; };
    const modus = id => { klapp(''); if (id === 'eigen') editOwn(); else setOpts({ modus: id }); };

    const mehr = MODES.filter(m => !HAUPT.includes(m[0])), jetzt = mehr.find(m => m[0] === o.modus);
    const modi = menu('modi', jetzt ? jetzt[1] : T('Weitere', 'More'), 'liste', ...mehr.map(([id, name, text]) => { const b = btn('m' + id, name, o.modus === id, () => modus(id)), s = document.createElement('small'); s.textContent = text.replace(/:$/, '.'); b.append(s); return b; }));
    modi.firstElementChild.classList.toggle('da', !!jetzt);
    el.append(group(T('Modus', 'Mode'), ...MODES.filter(m => HAUPT.includes(m[0])).map(([id, name]) => btn('m' + id, name, o.modus === id, () => modus(id))), modi), trenn('eins'));

    if (has(o, 'zeit')) el.append(vals('zeit'), trenn()); if (has(o, 'anzahl')) el.append(vals('anzahl'), trenn());
    if (o.modus === 'code') { const name = CK.codeLangs.find(l => l.id === o.code).name, b = btn('lang', name, null, () => chooseLang(o)); b.classList.add('tt-pfeil'); b.setAttribute('aria-label', T('Code-Sprache wählen, aktuell ', 'Choose code language, currently ') + name); el.append(group(T('Code-Sprache', 'Code language'), b), trenn()); }
    if (o.modus === 'eigen') el.append(group(T('Eigener Text', 'Own text'), btn('text', T('Text ändern', 'Edit text'), null, editOwn)), trenn());

    const zeile = (label, g) => { const z = h(`<div class="zl"><span>${esc(label)}</span></div>`); z.append(g); return z; }, zeilen = [], kurz = [];
    if (has(o, 'stufe')) { zeilen.push(zeile(T('Stufe', 'Difficulty'), vals('stufe'))); kurz.push(LEVELS.find(l => l[0] === o.stufe)[1]); }
    if (has(o, 'sprache')) { zeilen.push(zeile(T('Sprache', 'Language'), vals('sprache'))); kurz.push(OPTS.find(x => x.id === 'sprache').values.find(v => v[0] === o.sprache)[1]); }
    if (has(o, 'form')) {
      const f = [['voll', T('Ganzer Code', 'Full code')], ['uebung', CK.codeDrill(o.code).name], ...(LINES[o.code] ? [['zeilen', T('Einzelne Zeilen', 'Single lines')]] : [])];
      zeilen.push(zeile(T('Übung', 'Exercise'), group(T('Übung', 'Exercise'), ...f.map(([v, l]) => btn('form' + v, l, o.form === v, () => setOpts(v === 'zeilen' ? { form: v, stufe: 'schwer' } : { form: v })))))); kurz.push((f.find(x => x[0] === o.form) || f[0])[1]);
    }
    if (has(o, 'zeichen')) {
      const z = [['zeichen', T('Satzzeichen', 'Punctuation')], ['zahlen', T('Zahlen', 'Numbers')]]; zeilen.push(zeile(T('Zusätze', 'Extras'), group(T('Zusätze', 'Extras'), ...z.map(([k, l]) => btn(k, l, o[k] === 'an', () => setOpts({ [k]: o[k] === 'an' ? 'aus' : 'an' }))))));
      for (const [k, l] of z) if (o[k] === 'an') kurz.push(l);
    }
    zeilen.push(zeile(T('Anzeige', 'Display'), group(T('Anzeige', 'Display'), ...[['live', T('Live-Werte', 'Live stats'), T('Tempo und Genauigkeit beim Tippen zeigen', 'Show speed and accuracy while typing')], ['tasten', T('Tastatur', 'Keyboard'), T('Tastatur unter dem Text, die mitdrückt', 'Keyboard below the text that presses along')], ['pace', T('Geist', 'Ghost'), T('Zweiter Cursor im Tempo deines Rekords', 'Second cursor at the speed of your record')], ['fokus', T('Fokus', 'Focus'), T('Beim Tippen alles andere ausblenden', 'Hide everything else while typing')]].map(([k, l, tip]) => { const b = btn('v' + k, l, cfg(k), () => { store().cfg[k] = !cfg(k); setOpts({}); }); b.title = tip; return b; }))));
    el.append(group(T('Einstellungen', 'Settings'), menu('mehr', kurz.join(', ') || T('Anzeige', 'Display'), 'werte', ...zeilen)));

    box.replaceChildren(el); if (foc) ctx.after(() => { const b = [...box.querySelectorAll('[data-o]')].find(x => x.dataset.o === foc); if (b && b.offsetParent) b.focus({ preventScroll: true }); }, 20); // nach dem Eingabefeld, das sich beim Start den Fokus holt
  };
  CK.on('route', ({ game }) => { if (!game || game.id !== 'tipptest') offen = ''; });

  /* ---------- Ansichten: Wörter im Fließtext, Code in Zeilen ---------- */
  // R zählt die Anschläge. Beide Ansichten bieten char, back, backWord, enter, correct, label, at(n), move.
  // Marke setzen: gleitet in der Zeile, springt beim Zeilenwechsel, statt quer durch den Text zu fliegen.
  const setze = (e, x, y) => { e.style.transition = e.zeile === y ? '' : 'none'; e.zeile = y; e.style.transform = `translate(${x}px,${y}px)`; };
  const wordView = (ctx, R, text, more) => {
    let words = text, wi = 0; const typed = [''], els = [], blind = R.blind, el = h(`<div class="tt-view tt-words"><div class="tt-in"><span class="tt-spur"></span><span class="tt-spur"></span><span class="tt-car"></span></div></div>`), inner = $('.tt-in', el), caret = $('.tt-car', el), [vorher, spur] = el.querySelectorAll('.tt-spur'); let marke = null, zeile = 0;
    // Ändert nur, was sich geändert hat: so muss der Browser beim Tippen fast nichts neu anordnen.
    const paint = i => {
      const e = els[i], w = words[i], t = typed[i] || '', c = e.children; if (!c.length) e.innerHTML = [...w].map(x => `<span>${esc(x)}</span>`).join('');
      if (blind) return void e.classList.toggle('cur', i === wi);
      for (let k = 0; k < w.length; k++) { const n = k >= t.length ? '' : same(t[k], w[k]) ? 'ok' : 'no'; if (c[k].className !== n) c[k].className = n; }
      while (c.length > Math.max(w.length, t.length)) e.lastChild.remove();
      for (let k = w.length; k < t.length; k++) { if (!c[k]) e.append(h('<span class="ex"></span>')); if (c[k].textContent !== t[k]) c[k].textContent = t[k]; }
      e.classList.toggle('bad', i < wi && !eq(t, w));
    };
    const eq = (t, w) => t.length === w.length && [...t].every((c, k) => same(c, w[k]));
    const add = from => { for (let i = from; i < words.length; i++) { const e = h('<span class="w"></span>'); els.push(e); inner.append(e); paint(i); } };
    const spot = (i, n) => { const e = els[i], ch = e.children[Math.min(n, e.children.length - 1)]; return [ch.offsetLeft + (n >= e.children.length ? ch.offsetWidth : 0) - 1, ch.offsetTop]; };
    const dauer = []; let stand = 0; // Millisekunden je Wort
    let lh = 0; const move = neu => { if (neu || !lh) lh = parseFloat(getComputedStyle(el).lineHeight); const [x, y] = spot(wi, typed[wi].length), row = Math.round(y / lh); inner.style.transform = `translateY(${-Math.max(0, row - 1) * lh}px)`; setze(caret, x, y);
      const br = spur.offsetWidth || 1, rand = -spur.offsetLeft; if (y !== zeile) { zeile = y; spur.classList.remove('weich'); requestAnimationFrame(() => { if (caret.classList.contains('weich')) spur.classList.add('weich'); }); }
      spur.style.transform = `translateY(${y}px) scaleX(${x > 0 ? (x + rand) / br : 0})`; let j = wi - 1; while (j >= 0 && els[j].offsetTop >= y) j--; const v = els[j]; // letztes Wort der Zeile darüber
      vorher.style.transform = v ? `translateY(${v.offsetTop}px) scaleX(${(v.offsetLeft + v.offsetWidth + rand) / br})` : 'scaleX(0)';
      if (marke) marke.classList.remove('jetzt'); marke = blind ? null : els[wi].children[typed[wi].length] || null; if (marke) marke.classList.add('jetzt'); };
    const bad = (exp, got, i) => R.miss(exp, got, wi, words[wi], i);
    add(0);
    return {
      el, caret, inner, move, enter() { }, expect: () => words[wi][typed[wi].length] || ' ',
      // Richtige Zeichen inklusive Leerzeichen nach komplett richtigen Wörtern (wie Monkeytype).
      correct() { let n = 0; for (let i = 0; i <= wi && i < words.length; i++) { const t = typed[i] || '', w = words[i]; if (eq(t, w)) n += w.length + (i < wi ? 1 : 0); else if (i === wi) { let k = 0; while (k < t.length && k < w.length && same(t[k], w[k])) k++; n += k; } } return n; },
      label: () => `${Math.min(wi, words.length)}/${words.length}`,
      at(n) { let i = 0; while (i < words.length && n > words[i].length) { n -= words[i].length + 1; i++; } return i < words.length ? spot(i, Math.max(0, Math.floor(n))) : null; },
      // Wörter zum Üben: erst die mit Fehlern, dann die deutlich langsamen
      schwer(falsch) {
        const l = words.slice(0, wi).map((w, i) => [w, (dauer[i] || 0) / (w.length + 1)]), mittel = l.reduce((a, x) => a + x[1], 0) / (l.length || 1);
        return [...new Set([...falsch, ...l.filter(x => x[0].length > 2 && x[1] > mittel * 1.35).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0])])].slice(0, 8);
      },
      char(c) {
        const w = words[wi], t = typed[wi], jetzt = performance.now(); if (stand) dauer[wi] = (dauer[wi] || 0) + Math.min(1500, jetzt - stand); stand = jetzt;
        if (plain(c) === ' ') {
          if (!t) return; if (eq(t, w)) R.hit(' '); else if (t.length < w.length) bad(w[t.length], ' ', t.length); else R.dud(); if (R.over) return;
          if (wi === words.length - 1) return R.end(); wi++; typed[wi] = ''; paint(wi - 1); paint(wi);
          if (more && words.length - wi < 40) { const n = words.length; words = words.concat(more(40)); add(n); }
        } else {
          if (t.length >= w.length + 8) return; typed[wi] = t + c;
          if (t.length < w.length && same(w[t.length], c)) R.hit(w[t.length]); else bad(w[t.length] || ' ', c, t.length); paint(wi); if (R.over) return;
          if (wi === words.length - 1 && eq(typed[wi], w)) return R.end();
        }
        move();
      },
      back() { if (typed[wi]) typed[wi] = typed[wi].slice(0, -1); else if (wi && !eq(typed[wi - 1], words[wi - 1])) { typed.pop(); wi--; if (blind) paint(wi + 1); } else return; paint(wi); move(); },
      backWord() { if (!typed[wi] && wi && !eq(typed[wi - 1], words[wi - 1])) { typed.pop(); wi--; if (blind) paint(wi + 1); } typed[wi] = ''; paint(wi); move(); }
    };
  };
  const codeView = (ctx, R, txt, lang, mask) => {
    // need[i]: muss getippt werden. Ohne Übung laufen Einrückung und Leerzeilen von selbst mit.
    const tok = lang ? CK.codeTokens(lang, txt) : new Array(txt.length).fill(''), need = mask || (() => { let start = true; return [...txt].map((c, i) => { if (c === '\n') { start = true; return i > 0 && txt[i - 1] !== '\n'; } if (start && c === ' ') return false; start = false; return true; }); })();
    let last = txt.length; while (last && !need[last - 1]) last--; // dahinter kommt nichts mehr zum Tippen
    const rows = txt.split('\n'), el = h(`<div class="tt-view tt-code${mask ? ' uebung' : ''}"><div class="nrs"><div class="tt-in"></div></div><div class="src"><div class="tt-in"><span class="tt-spur"></span><span class="tt-spur"></span><span class="tt-car"></span></div></div></div>`), nrs = $('.nrs .tt-in', el), src = $('.src', el), inner = $('.src .tt-in', el), caret = $('.tt-car', el), spur = el.querySelectorAll('.tt-spur')[1], zl = []; let marke = null;
    const cells = [], rowOf = [], got = []; let pos = 0, line = -1;
    rows.forEach((r, y) => { const l = h('<div class="cl"></div>'); for (const c of r + (y < rows.length - 1 ? '\n' : '')) { const s = document.createElement('span'), i = cells.length; s.textContent = c === '\n' ? '↵' : c; s.className = c === '\n' ? 'nl' : tok[i] ? 'hl-' + tok[i] : ''; if (!need[i]) s.classList.add('auto'); l.append(s); cells.push(s); rowOf.push(y); } inner.append(l); zl.push(l); nrs.append(h(`<i>${y + 1}</i>`)); });
    const skip = () => { while (pos < last && !need[pos]) { cells[pos].classList.add('da'); pos++; } };
    const spot = p => { const c = cells[Math.min(p, cells.length - 1)]; return [c.offsetLeft + (p >= cells.length ? c.offsetWidth : 0) - 1, c.offsetTop]; };
    const move = () => {
      const p = Math.min(pos, last), y = rowOf[Math.min(p, cells.length - 1)], lh = zl[0].offsetHeight, H = Math.floor(src.clientHeight / lh), [x, top] = spot(p), w = src.clientWidth;
      const sy = Math.max(0, Math.min(rows.length - H, y - Math.floor(H / 2))) * lh, sx = Math.max(0, x - w * .72); // lange Zeilen laufen am Handy mit
      inner.style.transform = `translate(${-sx}px,${-sy}px)`; nrs.style.transform = `translateY(${-sy}px)`; setze(caret, x, top);
      if (y !== line) { if (line >= 0) nrs.children[line].classList.remove('cur'); line = y; nrs.children[y].classList.add('cur'); zl.forEach((l, i) => l.classList.toggle('fertig', i < y)); spur.classList.remove('weich'); requestAnimationFrame(() => { if (caret.classList.contains('weich')) spur.classList.add('weich'); }); }
      spur.style.transform = `translateY(${top}px) scaleX(${Math.max(0, (x + 1) / (spur.offsetWidth || 1))})`; if (marke) marke.classList.remove('jetzt'); marke = pos < last ? cells[p] : null; if (marke) marke.classList.add('jetzt');
      for (const n of inner.querySelectorAll('.nl.cur')) n.classList.remove('cur'); if (txt[p] === '\n') cells[p].classList.add('cur');
    };
    const bad = c => { const y = rowOf[pos], a = txt.lastIndexOf('\n', pos - 1) + 1, r = rows[y]; R.miss(txt[pos], c, pos, r, pos - a); };
    const type = c => {
      if (pos >= last) return; const e = txt[pos];
      if (e === '\n' || c === '\n') { // Enter nur am Zeilenende, dort nichts anderes
        if (e !== c) { bad(c); cells[pos].classList.add('no'); if (e !== '\n') setTimeout(() => { if (pos < cells.length && got[pos] === undefined) cells[pos].classList.remove('no'); }, 220); return; }
        cells[pos].classList.remove('no');
      }
      got[pos] = c; if (same(e, c)) { R.hit(e); cells[pos].classList.add('ok'); } else { bad(c); cells[pos].classList.add('no'); } if (R.over) return;
      pos++; skip(); if (pos >= last) return R.end(); move();
    };
    const undo = () => { let p = pos - 1; while (p >= 0 && !need[p]) p--; if (p < 0) return false; if (cells[pos]) cells[pos].classList.remove('no'); for (let i = p; i < pos; i++) { cells[i].classList.remove('ok', 'no', 'da'); } got.length = p; pos = p; return true; };
    skip(); el.style.setProperty('--zeilen', rows.length);
    return {
      el, caret, inner, move, code: true, expect: () => txt[pos], enter: () => type('\n'), char: type,
      correct() { let n = 0; for (let i = 0; i < pos; i++) if (need[i] && got[i] !== undefined && same(got[i], txt[i])) n++; return n; },
      label: () => T(`Zeile ${Math.min(rows.length, rowOf[Math.min(pos, cells.length - 1)] + 1)}/${rows.length}`, `Line ${Math.min(rows.length, rowOf[Math.min(pos, cells.length - 1)] + 1)}/${rows.length}`),
      at(n) { for (let i = 0; i < last; i++) if (need[i] && --n < 0) return spot(i); return null; },
      back() { if (pos < last && cells[pos].classList.contains('no')) { cells[pos].classList.remove('no'); return; } if (undo()) move(); },
      backWord() { if (!undo()) return; const w = /\w/.test(txt[pos]); while (pos && need[pos - 1] && txt[pos - 1] !== '\n' && txt[pos - 1] !== ' ' && /\w/.test(txt[pos - 1]) === w) undo(); move(); },
      tab() { if (!mask || txt[pos] !== ' ' || /\S/.test(txt.slice(txt.lastIndexOf('\n', pos - 1) + 1, pos))) return false; const col = pos - txt.lastIndexOf('\n', pos - 1) - 1, unit = /^ {4}|\n {4}/.test(txt) && !/\n {2}\S/.test(txt) ? 4 : 2; let n = unit - col % unit; while (n-- && txt[pos] === ' ' && !R.over) type(' '); return true; }
    };
  };

  /* ---------- Spiel ---------- */
  const uebung = l => { const out = []; for (let i = 0; i < (l.length < 3 ? 5 : 3); i++) { const x = CK.shuffle(l); if (x.length > 1 && x[0] === out[out.length - 1]) x.push(x.shift()); out.push(...x); } return out; };
  let lastText = '';
  const chooseText = o => { // [Ansicht, …]
    const m = o.modus, fresh = l => { const a = l.length > 1 ? l.filter(x => x !== lastText) : l; return lastText = pick(CK.cur.play ? l : a); };
    if (m === 'code') {
      if (lines(o)) return ['w', CK.shuffle(CK.code[lines(o)]).slice(0, 4).join(' ').split(/ +/)];
      const t = fresh(CK.codeBlocks[o.code][o.stufe]); return ['c', t, o.code, o.form === 'uebung' ? CK.codeDrill(o.code).mask(t) : null];
    }
    if (m === 'eigen') { const d = store(), t = cleanOwn(d.own) || pick(CK.quotes[CK.lang]); return d.cfg.ownLines && t.includes('\n') ? ['c', t, '', null] : ['w', t.split(/\s+/)]; }
    if (m === 'zitat') return ['w', fresh(o.stufe === 'leicht' ? CK.quotes[o.sprache] : CK.texts[o.sprache][o.stufe === 'mittel' ? 'mittel' : 'lang']).split(/\s+/)];
    const mk = maker(o); return COUNT.includes(m) ? ['w', mk(o.anzahl)] : ['w', mk(80), mk];
  };
  const HARD = { de: ['z', 'ß', 'ö', 'p', 'y', 'q'], en: ['q', 'z', 'x', 'p', 'b', 'v'] };
  const START = 15, RAMP = .8, LEAD = 45; // Verfolger: Mindesttempo am Anfang, WPM mehr pro Sekunde, größter Vorsprung in Zeichen

  CK.game({
    id: 'tipptest', key: 'T', name: T('Tipptest', 'Typing Test'), group: 'type', quick: true, ownBar: true, tags: ['wpm', 'code', 'text', 'programmieren', 'coding'], desc: T('Wörter, Texte und Code in zehn Modi', 'Words, texts and code in ten modes'), scoreLabel: T('Wörter pro Minute', 'Words per minute'),
    how: T('Tipp den Text ab. Ein Wort sind 5 richtige Zeichen.', 'Type the text. One word is 5 correct characters.'),
    icon: '<rect x="3" y="12" width="42" height="26" rx="5"/><path d="M10 19h1M17 19h1M24 19h1M31 19h1M38 19h1M10 25h1M17 25h1M24 25h1M31 25h1M38 25h1M15 32h18"/>',
    opts: OPTS, variant, variantLabel, better: 'high', par, format: v => num(v, 1) + ' WPM',
    mount(ctx) {
      me = ctx; if (again) { again = false; return void setOpts({ modus: 'eigen' }); }
      const ueb = ctx.remote ? null : ueben; ueben = null;
      const o = ctx.opts, m = ueb ? 'woerter' : o.modus, timed = TIMED.includes(m), chase = m === 'eskalation', limit = timed ? o.zeit : 0;
      if (m === 'training') { const own = weak(6, /^[a-zäöüß]$/); o.ziel = [...own, ...HARD[o.sprache].filter(c => !own.includes(c))].slice(0, 6); o.eigen = own.length; }
      const setz = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
      let t0 = 0, last = 0, prev = '', secErr = 0, serie = 0; const samples = [], slips = [];
      const g = CK.byId.tipptest, rec = ueb ? null : CK.record(g, variant(o)), ref = rec && rec.best > 0 ? rec.best : par(variant(o));
      const secs = () => (performance.now() - t0) / 1000;
      const R = {
        right: 0, wrong: 0, keys: new Map(), pairs: new Map(), over: false, blind: m === 'blind',
        key(c) { c = low(c); let k = R.keys.get(c); if (!k) R.keys.set(c, k = [0, 0, 0, 0]); return k; },
        hit(c) {
          const now = performance.now(), dt = now - last, k = R.key(c), l = low(c); R.right++; k[0]++;
          if (prev && dt < 1500) { k[2] += dt; k[3]++; if (/\S/.test(prev + l) && prev.trim() && l.trim()) { const p = prev + l, a = R.pairs.get(p) || [0, 0]; a[0]++; a[1] += dt; R.pairs.set(p, a); } }
          last = now; prev = l; serie++; ctx.sound('key');
        },
        miss(exp, got, where, text, i) {
          R.wrong++; secErr++; serie = 0; R.key(exp)[1]++; last = performance.now(); prev = ''; slips.push({ exp, got, where, text, i, sek: samples.length + 1 }); if (!R.blind) ctx.sound('error');
          if (m === 'tod') end();
        },
        dud() { R.wrong++; secErr++; serie = 0; prev = ''; last = performance.now(); if (!R.blind) ctx.sound('error'); }, // Leertaste nach falschem Wort: zählt als falsch, aber nicht gegen eine Taste
        end: () => end()
      };
      const [kind, ...args] = ueb ? ['w', uebung(ueb)] : chooseText(o), view = (kind === 'c' ? codeView : wordView)(ctx, R, ...args);
      const hintOf = MODES.find(x => x[0] === m)[2] + '', drill = m === 'code' && o.form === 'uebung' ? CK.codeDrill(o.code) : null;
      const hint = ueb ? T('Übungsrunde mit deinen schwierigen Wörtern.', 'Practice round with your difficult words.') : drill ? drill.how : m === 'training' ? (o.eigen ? hintOf : T('Für deine schwachen Tasten fehlen noch Runden. Zum Start:', 'Not enough rounds yet to know your weak keys. To begin with:')) + ' ' + o.ziel.map(c => `<kbd>${esc(c)}</kbd>`).join(' ') : lines(o) && m === 'code' ? T('Einzelne Zeilen, Leertaste statt Enter.', 'Single lines, space instead of Enter.') : hintOf;
      const finger = matchMedia('(pointer:coarse)').matches ? T('Tipp auf den Text, dann kommt die Tastatur. ', 'Tap the text to open the keyboard. ') : '';
      ctx.el.classList.add('idle', m); const body = h(`<div class="body"><div class="tt-hint">${finger}${hint}</div><div class="tt-lost">${finger ? T('Tipp auf den Text, um weiterzuschreiben', 'Tap the text to keep typing') : T('Drück eine Taste, um weiterzuschreiben', 'Press a key to keep typing')}</div><div class="tt-unten"><div class="tt-live"><span class="tt-tempo"><b></b><i></i></span><span><b></b><i></i></span><span><b></b><i></i></span><span class="tt-serie leer"><b></b><i>${T('ohne Fehler', 'without a mistake')}</i></span></div><p class="tt-rek"></p></div></div>`);
      // Im Modus Blind würde die Tastatur verraten, was du tippst.
      const kb = cfg('tasten') && !R.blind ? tastatur(['code', 'zeichen', 'eigen', 'zitat'].includes(m) || o.zahlen === 'an') : null;
      body.prepend(view.el); ctx.el.append(body); const [A, C, B, F] = $('.tt-live', body).children, hintEl = $('.tt-hint', body);

      ctx.el.closest('.play').classList.add('p-tipp'); if (kb) body.append(kb.el); const lauf = kb ? null : verlauf(); if (lauf) body.append(lauf.el);
      const zuletzt = rec && rec.hist.length ? rec.hist[rec.hist.length - 1].s : 0, alt = zuletzt && zuletzt !== rec.best ? `${T('Letzte Runde', 'Last round')} <b>${num(zuletzt, 1)}</b>` : '';
      $('.tt-rek', body).innerHTML = m === 'eigen' || ueb ? T('Zählt nicht als Rekord', 'Does not count as a record') : lauf ? `<span class="tt-vor">${alt}</span>` : rec ? `${T('Rekord', 'Record')} <b>${num(rec.best, 1)}</b><br><span class="tt-vor">${alt}</span>` : `${T('Richtwert', 'Target')} <b>${num(ref)}</b> WPM`;
      document.body.classList.toggle('tt-fokus', cfg('fokus')); ctx.clean(() => document.body.classList.remove('tt-fokus')); bar(ctx);

      // Cursor, der mit dem Tempo des eigenen Rekords läuft
      const best = rec ? rec.best : 0, pace = cfg('pace') && best > 0 && ['zeit', 'woerter', 'zitat', 'code', 'zeichen', 'training'].includes(m) ? h('<span class="tt-pace" hidden></span>') : null; if (pace) view.inner.append(pace);
      if (!ctx.reduced) for (const e of [view.caret, pace, view.inner, ...view.el.querySelectorAll('.tt-spur')]) if (e) requestAnimationFrame(() => e.classList.add('weich'));
      const ghost = () => { const p = view.at(best / 60 * 5 * secs()); pace.hidden = !p; if (p) setze(pace, ...p); };
      const vorsprung = () => { const n = Math.round(view.correct() - best / 60 * 5 * secs()), z = `<b>${num(Math.abs(n))}</b>`; $('.tt-vor', body).innerHTML = !n ? T('gleichauf mit deinem Rekord', 'level with your record') : n > 0 ? T(`${z} Zeichen voraus`, `${z} characters ahead`) : T(`${z} Zeichen zurück`, `${z} characters behind`); }; // gegen das Rekordtempo

      // Verlauf unter dem Text: vor dem Start die letzten Runden, dann je Sekunde eine Säule
      function verlauf() {
        const e = h(`<div class="tt-lauf" aria-hidden="true"><div class="beet"></div><div class="sl"></div><p><span></span></p></div>`), sl = $('.sl', e), txt = $('p span', e), hist = rec && m !== 'eigen' ? rec.hist.slice(-24).map(x => x.s) : [], zeigt = cfg('live');
        let linie = chase ? START : ref, max = chase ? 80 : ref * 1.4, platz = timed ? limit : chase ? 30 : 20; const werte = [];
        const lage = (i, n, v, el) => { el.style.left = i / n * 100 + '%'; el.style.width = `calc(${100 / n}% - ${n > 70 ? 2 : 5}px)`; el.style.height = Math.max(1, v / max * 100) + '%'; };
        const alles = () => { e.style.setProperty('--h', linie / max * 100 + '%'); werte.forEach((w, i) => { lage(i, platz, w.v, w.el); w.el.classList.toggle('vorn', !R.blind && w.v >= w.l); }); };
        const ziel = v => { linie = v; if (v * 1.25 > max) { max = v * 1.6; alles(); } else e.style.setProperty('--h', linie / max * 100 + '%'); setz(txt, `${chase ? T('Mindesttempo', 'Minimum speed') : rec ? T('Rekord', 'Record') : T('Richtwert', 'Target')} ${num(v)} WPM`); };
        if (hist.length) { max = Math.max(max, ...hist.map(v => v * 1.1)); hist.forEach((v, i) => { const k = h('<i class="alt"></i>'); lage(i, Math.max(12, hist.length), v, k); sl.append(k); }); e.append(h(`<p class="alt"><span>${hist.length > 1 ? T(`Deine letzten ${hist.length} Runden`, `Your last ${hist.length} rounds`) : T('Deine letzte Runde', 'Your last round')}</span></p>`)); }
        alles(); ziel(linie);
        return { el: e, ziel, los() { sl.replaceChildren(); const p = $('p.alt', e); if (p) p.remove(); }, neu(v, f) {
          if (!zeigt) return; const k = h('<i></i>'); if (f && !R.blind) k.classList.add('f'); werte.push({ v, l: linie, el: k }); sl.append(k);
          if (werte.length > platz) platz *= 2; if (v * 1.08 > max) max = v * 1.25; alles(); } };
      }

      // Verfolger: läuft als Linie durch den Text hinter dir her
      let front = null, frontAt = -LEAD * .6, lead = 0, held = 0, tick = 0; const track = [], need = s => START + RAMP * s;
      if (chase) { front = h('<span class="tt-front" hidden></span>'); view.inner.append(front); if (!ctx.reduced) front.classList.add('weich'); }
      const rolling = s => { const old = track.find(x => x[0] >= s - 6) || [0, 0], dt = s - old[0]; return dt > .5 ? Math.max(0, view.correct() - old[1]) / 5 / dt * 60 : 0; };
      const flow = () => {
        if (R.over) return; const s = secs(), dt = s - tick, ok = view.correct(), v = need(s); tick = s; frontAt = Math.max(frontAt + v * 5 / 60 * dt, ok - LEAD); track.push([s, ok]); while (track.length > 90) track.shift();
        lead = ok - frontAt; if (s >= 2 && rolling(s) >= v) held = v;
        const p = frontAt >= 0 ? view.at(frontAt) : null; front.hidden = !p; if (p) setze(front, ...p);
        if (lauf) lauf.ziel(v); if (lead <= 0) end();
      };

      const show = (e, n, t) => { e.hidden = n === null; if (n === null) return; setz(e.firstElementChild, n + ''); setz(e.lastElementChild, t); };
      let vorn = false, stufe = 0;
      const live = () => {
        const s = t0 ? secs() : 0, on = cfg('live') && !R.blind, acc = num(R.right + R.wrong ? R.right / (R.right + R.wrong) * 100 : 100) + ' %', los = t0 && s >= 1;
        const w = !los ? 0 : chase ? rolling(s) : view.correct() / 5 / s * 60;
        show(A, on || chase ? num(w) : null, 'WPM'); show(B, on ? acc : null, T('Genauigkeit', 'Accuracy'));
        if (chase) show(C, num(need(s)), T('Mindesttempo', 'minimum speed')); else if (timed) show(C, Math.max(0, Math.ceil(limit - s)), T('Sekunden', 'seconds')); else show(C, view.label().replace(/^\D+/, ''), view.code ? T('Zeile', 'line') : T('Wörter', 'words'));
        // Ab dem Rekordtempo steht die Zahl auf der Akzentfläche. Der Abstand zwischen An und Aus verhindert Flackern.
        const ziel = chase ? need(s) : ref, v = s >= 3 && w >= ziel * (vorn ? .94 : 1); if (v !== vorn) { vorn = v; A.classList.toggle('vorn', v); }
        F.hidden = !on; F.classList.toggle('leer', serie < 10); if (serie >= 10) setz(F.firstElementChild, num(serie));
        const n = serie < 25 ? 0 : serie < 50 ? 1 : serie < 100 ? 2 : serie < 200 ? 3 : 4; if (n !== stufe) { if (on && n > stufe) CK.fx.mitte(F.firstElementChild, { n: 5 + n * 3, kraft: .5 + n * .1 }); stufe = n; F.firstElementChild.style.scale = 1 + n * .13; }
      };
      const end = () => {
        if (R.over) return; R.over = true; const s0 = t0 ? secs() : 0, out = timed && m === 'tod' && slips.length > 0, s = timed && !out ? limit : Math.max(.001, s0), ok = view.correct(), all = R.right + R.wrong, acc = R.right / Math.max(1, all) * 100;
        const speed = ok / 5 / s * 60, raw = all / 5 / s * 60, wpm = chase ? held : m === 'tod' ? ok / 5 / limit * 60 : speed;
        const sp = samples.map(x => x.raw), mean = sp.reduce((a, b) => a + b, 0) / (sp.length || 1), sd = Math.sqrt(sp.reduce((a, b) => a + (b - mean) ** 2, 0) / (sp.length || 1)), cons = mean ? Math.max(0, 100 * (1 - sd / mean)) : 0;
        const enough = acc >= 50 && ok >= 5 && (!chase || held > 0), valid = enough && m !== 'eigen' && !ueb;
        remember(R, speed, acc, s * 1000, enough && !ueb);
        const facts = [[T('Genauigkeit', 'Accuracy'), num(acc, 1) + ' %'], [T('Roh-Tempo', 'Raw speed'), num(raw) + ' WPM'], ...(samples.length > 1 ? [[T('Gleichmäßigkeit', 'Consistency'), num(cons) + ' %']] : []), [T('Zeit', 'Time'), num(s, 1) + ' s'], [T('Richtig / falsch', 'Correct / wrong'), `${R.right} / ${R.wrong}`]];
        if (chase || m === 'tod') facts.unshift([T('Tippgeschwindigkeit', 'Typing speed'), num(speed, 1) + ' WPM']);
        const note = ueb ? T(`Übungsrunde: ${num(speed, 1)} WPM. „Nochmal“ startet wieder eine normale Runde.`, `Practice round: ${num(speed, 1)} WPM. “Again” starts a normal round.`) : m === 'eigen' ? T(`Eigener Text: ${num(speed, 1)} WPM. Er zählt nicht als Rekord.`, `Own text: ${num(speed, 1)} WPM. It does not count as a record.`) : !enough ? T('Zu wenig richtig getippt. Unter 50 % Genauigkeit gibt es keine Wertung.', 'Too few correct keys. Rounds under 50 % accuracy do not count.')
          : chase ? T(`Nach ${num(s)} Sekunden hat dich die Linie eingeholt. ${num(held)} WPM Mindesttempo hast du mitgehalten.`, `The line caught you after ${num(s)} seconds. You kept up with a minimum speed of ${num(held)} WPM.`)
            : m === 'tod' ? (out ? T(`Nach ${num(s, 1)} von ${limit} Sekunden war Schluss. Gewertet wird immer über ${limit} Sekunden.`, `It ended after ${num(s, 1)} of ${limit} seconds. The score always covers the full ${limit} seconds.`) : T('Die ganze Zeit ohne einen Fehler.', 'The whole time without a mistake.')) : '';
        ctx.finish({ score: wpm, valid, facts, note, extra: report(samples, slips, R, ueb ? 0 : ref, ueb ? '' : `${rec ? T('Rekord', 'Record') : T('Richtwert', 'Target')} ${num(ref)}`, view.schwer && !ctx.remote && !(CK.cur && CK.cur.play) ? view.schwer(slips.map(x => x.text)) : []) });
      };
      const begin = () => {
        t0 = last = performance.now(); ctx.start(); if (lauf) lauf.los(); ctx.el.classList.remove('idle'); if (offen) klapp(''); if (finger || ctx.remote) hintEl.style.visibility = 'hidden'; else hintEl.innerHTML = `<kbd>Tab</kbd> ${T('neuer Text', 'new text')}`; let lastKeys = 0;
        ctx.every(() => { if (R.over) return; const s = secs(), all = R.right + R.wrong; samples.push({ t: samples.length + 1, wpm: view.correct() / 5 / s * 60, raw: (all - lastKeys) / 5 * 60, err: secErr, wo: slips.filter(x => x.sek === samples.length + 1).map(x => view.code ? x.exp : x.text) }); if (lauf) lauf.neu(samples[samples.length - 1].raw, secErr); lastKeys = all; secErr = 0; }, 1000);
        ctx.every(live, 200); if (pace) { ctx.every(ghost, 120); if (cfg('live')) ctx.every(vorsprung, 1000); } if (chase) ctx.every(flow, 100); if (timed) ctx.after(end, limit * 1000);
      };

      let composing = false, held1 = ''; // tote Tasten (´ ` ^ ¨ ~) erst werten, wenn das fertige Zeichen da ist
      const type = c => { if (R.over) return; if (!t0) { if (plain(c) === ' ' && !view.code) return; begin(); } const vor = R.right; view.char(c); if (kb) kb.an(c, R.right > vor); if (!R.over) live(); };
      const ty = ctx.typer({
        char(c) { if (composing && /[´`^¨~]/.test(c) && !same(c, view.expect() || '')) { held1 = c; return; } type(c); },
        back() { if (held1) { held1 = ''; return; } if (!R.over && t0) { prev = ''; view.back(); if (kb) kb.an('\b'); } }, backWord() { if (!R.over && t0) { prev = ''; view.backWord(); } },
        enter() { if (R.over || !view.code) return; if (!t0) begin(); const vor = R.right; view.enter(); if (kb) kb.an('\n', R.right > vor); if (!R.over) live(); },
        blur(b) { body.classList.toggle('off', b && !!t0); }
      });
      const inp = ty && ty.input;
      if (inp) {
        ctx.on(inp, 'compositionstart', () => { composing = true; }); ctx.on(inp, 'compositionend', () => { composing = false; if (held1) { const c = held1; held1 = ''; type(c); } });
        if (view.code) { inp.setAttribute('enterkeyhint', 'enter'); ctx.on(inp, 'keydown', e => { if (e.key === 'Tab' && !e.shiftKey && t0 && view.tab()) { e.preventDefault(); e.stopPropagation(); live(); } }); }
      }
      if (view.code) { // Bildschirmtastaturen ohne gut erreichbares Enter
        const mob = h(`<div class="tt-mob"><button class="btn small" tabindex="-1">↵ Enter</button></div>`); hintEl.before(mob);
        $('button', mob).onpointerdown = e => { e.preventDefault(); if (ty) ty.focus(); if (R.over) return; if (!t0) begin(); view.enter(); if (!R.over) live(); };
      }
      live(); view.move(); ctx.on(window, 'resize', view.move); if (document.fonts) document.fonts.ready.then(() => ctx.el.isConnected && !R.over && view.move(true));
    }
  });

  /* ---------- Ergebnis: Diagramm, Fehlerliste, Heatmap, langsame Paare ---------- */
  const show = c => c === ' ' ? T('Leertaste', 'space') : c === '\n' ? 'Enter' : c;
  const report = (samples, slips, R, ref, refName, schwer) => {
    const el = h('<div class="tt-erg"></div>'); if (samples.length > 2) el.append(graph(samples, undefined, true, ref, refName));
    if (schwer.length) {
      const b = h(`<div><h3>${T('Schwierige Wörter', 'Difficult words')}</h3><ul class="tt-wort">${schwer.map(w => `<li>${esc(w)}</li>`).join('')}</ul><button class="btn tt-ueben" disabled>${T('Diese Wörter üben', 'Practise these words')}</button></div>`); setTimeout(() => { $('button', b).disabled = false; }, 700); // wie die Knöpfe des Kerns: Weitertippen löst nichts aus
      $('button', b).onclick = () => { ueben = schwer; $('#again').click(); scrollTo(0, 0); }; el.append(b);
    }
    const seen = new Map(); for (const s of slips) { const e = seen.get(s.where); if (e) e.n++; else seen.set(s.where, { ...s, n: 1 }); }
    const list = [...seen.values()].slice(0, 8), item = s => { // Ausschnitt um die Fehlerstelle
      const i = Math.min(s.i, s.text.length), a = s.text.length > 26 ? Math.max(0, i - 10) : 0, z = s.text.length > 26 ? Math.min(s.text.length, i + 12) : s.text.length, end = i >= s.text.length || s.exp === '\n';
      return `<li><code>${a ? '…' : ''}${esc(s.text.slice(a, i))}<u>${end ? '␣' : esc(s.text[i])}</u>${esc(s.text.slice(i + 1, z))}${z < s.text.length ? '…' : ''}</code><span>${s.got === ' ' || s.got === '\n' ? T(`zu früh ${esc(show(s.got))}`, `${esc(show(s.got))} too early`) : end ? T(`${esc(s.got)} statt ${esc(show(s.exp))}`, `${esc(s.got)} instead of ${esc(show(s.exp))}`) : T(`${esc(s.got)} getippt`, `typed ${esc(s.got)}`)}${s.n > 1 ? `, ${s.n}×` : ''}</span></li>`;
    };
    const many = slow(R.pairs, 5, 2), pairs = many.length >= 3 ? many : slow(R.pairs, 5, 1), two = h('<div class="tt-zwei"></div>');
    two.append(h(`<div><h3>${T('Tippfehler', 'Typos')}</h3>${list.length ? `<ul class="tt-fl">${list.map(item).join('')}</ul>${seen.size > 8 ? `<p class="mute">${T(`und ${seen.size - 8} weitere`, `and ${seen.size - 8} more`)}</p>` : ''}` : `<p class="mute">${T('Kein einziger Tippfehler.', 'Not a single typo.')}</p>`}</div>`));
    if (pairs.length) two.append(h(`<div><h3>${T('Langsamste Buchstabenpaare', 'Slowest letter pairs')}</h3>${pairList(pairs)}</div>`));
    el.append(two); const keys = [...R.keys].filter(k => k[0] !== '\n');
    if (keys.length) { const b = h(`<div><h3>${T('Deine Tasten', 'Your keys')}</h3></div>`); b.append(heatTabs(keys)); el.append(b); }
    return el;
  };

  /* ---------- Für Statistikseite und andere ---------- */
  const panel = ({ tasten = true } = {}) => { // tasten:false lässt die kleine Tastatur weg
    const d = store(), t = d.total, keys = Object.entries(d.keys).filter(k => k[0] !== '\n'); if (!t.rounds) return null;
    const days = Object.keys(d.days).sort().slice(-30).map(k => ({ t: k, wpm: d.days[k][1] / d.days[k][0] })), date = p => new Date(p.t + 'T12:00').toLocaleDateString(CK.locale, { day: 'numeric', month: 'numeric' }), w = weak(6), sl = slow(Object.entries(d.pairs), 5, 5), min = t.ms / 6e4;
    const el = h(`<div class="tt-pan"><h2>${T('Tippen im Detail', 'Typing in detail')}</h2><div class="facts"><div><b>${num(t.best, 1)}</b>${T('höchstes WPM', 'highest WPM')}</div><div><b>${num(min ? t.right / 5 / min : 0)}</b>${T('WPM im Schnitt', 'average WPM')}</div><div><b>${num(t.right / Math.max(1, t.right + t.wrong) * 100, 1)} %</b>${T('Genauigkeit', 'accuracy')}</div><div><b>${num(t.rounds)}</b>${T('Tipp-Runden', 'typing rounds')}</div></div></div>`);
    if (days.length > 1) el.append(graph(days, date, false));
    if (tasten) el.append(heatTabs(keys));
    const two = h('<div class="tt-zwei"></div>'); if (w.length) two.append(h(`<div><h3>${T('Deine schwächsten Tasten', 'Your weakest keys')}</h3><p>${w.map(c => `<kbd>${esc(c)}</kbd>`).join(' ')}</p></div>`)); if (sl.length) two.append(h(`<div><h3>${T('Langsamste Paare', 'Slowest pairs')}</h3>${pairList(sl)}</div>`)); if (two.children.length) el.append(two);
    const go = h(`<button class="btn">${T('Fehlertraining starten', 'Train weak keys')}</button>`); go.onclick = () => { const g = CK.byId.tipptest; CK.S.opts.tipptest = { ...CK.optsOf(g), modus: 'training' }; CK.save(); CK.go('tipptest'); }; el.append(go);
    return el;
  };
  CK.typing = { panel, weak, total: () => ({ ...store().total }), heat };

  CK.on('boot', () => {
    const o = CK.S.opts.tipptest; if (obj(o) && o.code === 'lua' && !('form' in o)) o.code = 'luau'; // früher hieß die Luau-Übung „lua“
    if (CK.board && obj(CK.board.mergers)) CK.board.mergers.typing = (a, b) => { // je Taste der Stand mit mehr Anschlägen
      a = obj(a) ? a : {}; b = obj(b) ? b : {}; const more = (x, y, w) => { const out = { ...x }; for (const k in y || {}) if (!Array.isArray(out[k]) || w(y[k]) > w(out[k])) out[k] = y[k]; return out; }, sum = k => k[0] + (k[1] || 0), first = k => k[0], ta = obj(a.total) ? a.total : {}, tb = obj(b.total) ? b.total : {};
      return { ...b, ...a, own: a.own || b.own || '', total: (tb.rounds || 0) > (ta.rounds || 0) ? { ...tb, best: Math.max(ta.best || 0, tb.best || 0) } : { ...ta, best: Math.max(ta.best || 0, tb.best || 0) }, keys: more(a.keys, b.keys, sum), pairs: more(a.pairs, b.pairs, first), days: more(a.days, b.days, first) };
    };
  });
}
