/* Tipptest: zehn Modi (Zeit, Wörter, Text, Code, Fehlerfrei, Hitzefront, Blind, Fehlertraining, Zeichen, eigener Text),
   eigene Bedienleiste, ausführliches Ergebnis und Langzeit-Statistik (CK.typing, Daten in CK.S.data.typing).
   Alle Modi werten in WPM: richtige Zeichen / 5 / Minuten. Alte Rekord-Schlüssel (zeit-30-de, satz-de, code-lua …) gelten weiter. */
{
  const { T, h, num, esc, pick, rnd, $ } = CK, obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  /* Kleine Tastenkappe .kk für alle Tippspiele: --g = Glut 0…1, --d = Höhe, .on gedrückt. Geglüht wird nur über die Deckkraft einer fertigen Ebene, das kostet beim Tippen fast nichts. */
  CK.css(`
  .kk{--d:6px;position:relative;display:grid;place-items:center;min-width:0;border-radius:7px;color:var(--ink);font:600 15px/1 var(--ui);font-style:normal;white-space:nowrap;background:linear-gradient(170deg,#373438,#262428 55%,#1f1d20);box-shadow:inset 0 1px 0 #ffffff2b,0 var(--d) 0 #121113,0 calc(var(--d) + 3px) 8px #0009;transition:transform .07s}
  .kk::before{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(170deg,color-mix(in srgb,var(--h3),var(--h4) 40%),var(--h3));box-shadow:inset 0 1px 0 #ffffff70,0 var(--d) 0 var(--h4),0 var(--d) 24px 3px color-mix(in srgb,var(--h3),transparent 45%);opacity:var(--g,0);transition:opacity .5s ease-out;pointer-events:none}
  .kk>b{position:relative;font:inherit;transition:color .12s}
  .kk.on{transform:translateY(calc(var(--d) - 1px));box-shadow:inset 0 1px 0 #ffffff2b,0 1px 0 #121113}
  .kk.on::before{transition-duration:0s;box-shadow:inset 0 1px 0 #ffffff70,0 1px 0 var(--h4),0 0 22px 3px color-mix(in srgb,var(--h3),transparent 45%)}
  .kk.heiss>b{color:#140806;transition-duration:0s}
  .kk.kalt{color:var(--err);box-shadow:inset 0 0 0 2px var(--err),0 1px 0 #121113}`);
  CK.css(`
  main:has(>.p-tipp){padding-bottom:calc(6px + var(--tabbar,0px))}
  .p-tipp{display:flex;flex-direction:column;position:relative}
  .p-tipp>.ghead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:0;padding:0}
  .p-tipp>.foot{display:none}.p-tipp>.opts{display:block;margin:clamp(6px,1.6vh,22px) 0 0;padding:0;background:none;box-shadow:none;transition:opacity .2s}
  .p-tipp>.stage{flex:1;display:flex;flex-direction:column;min-height:0;margin:0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;overflow:visible}
  .p-tipp>.stage>.root{animation:none;padding-top:0}.p-tipp .hitze{display:none}
  .g-tipptest{padding:0;flex:1;display:flex;flex-direction:column;position:relative}
  .g-tipptest .body{flex:1;display:flex;flex-direction:column;position:relative}
  .tt-view{margin-top:clamp(14px,3vh,24px);position:relative;z-index:2;cursor:text;transition:opacity .12s;font-family:var(--mono);font-stretch:87%;font-variant-ligatures:none}
  .tt-words{height:calc(3 * 1.72em);overflow:hidden;font-size:var(--tt-gr);line-height:1.72;color:var(--tt-kalt);max-width:35.5em}
  .g-tipptest{--tt-gr:clamp(22px,2.6vw,42px)}
  .g-tipptest,.tt-pan{--tt-kalt:color-mix(in srgb,var(--mute) 88%,var(--bg))}
  .tt-in{position:relative}.tt-in.weich{transition:transform .14s ease-out}
  .tt-words .w{display:inline-block;margin-right:1ch;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;border-bottom:2px solid transparent;line-height:1.35}
  .g-tipptest .tt-words .w>span,.g-tipptest .tt-code .cl span{display:inline;margin:0}
  .tt-words .w.bad{border-color:var(--err)}
  .tt-words .no,.tt-words .ex{color:var(--err);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}.tt-words .ex{text-decoration-line:line-through}
  .blind .tt-words .w.cur{color:var(--ink);border-color:var(--ink)}
  .tt-car,.tt-pace,.tt-front{position:absolute;left:0;top:0;width:3px;height:1.35em;background:var(--ink);pointer-events:none}
  .tt-car.weich{transition:transform .07s ease-out}.tt-pace{width:2px;background:var(--mute);opacity:.7}.tt-pace.weich{transition:transform .12s linear}
  .tt-front{width:4px;background:var(--acc)}.tt-front.weich{transition:transform .1s linear}
  .idle .tt-car{animation:ttblink 1.1s infinite}@keyframes ttblink{50%{opacity:.15}}.blind .tt-car{display:none}
  .off .tt-view{opacity:.3}
  .tt-lost{position:absolute;inset:0 0 auto;height:calc(3 * 1.72 * var(--tt-gr) + 24px);z-index:4;display:none;align-items:center;font-weight:600;font-size:17px;pointer-events:none}.off .tt-lost{display:flex}
  .tt-hint{margin-top:14px;color:var(--mute);font-size:15px;min-height:24px;max-width:70ch}.tt-hint kbd{margin-inline:1px;text-transform:none}
  .tt-unten{margin-top:auto;padding:22px 0 24px;display:grid;grid-template-columns:minmax(210px,1fr) minmax(0,900px);align-items:end;gap:18px clamp(24px,4vw,64px)}
  .tt-live{display:flex;flex-wrap:wrap;align-items:flex-end;gap:14px clamp(22px,2.6vw,40px);color:var(--mute);font-size:15px;line-height:1.35}
  .tt-live b{display:block;font:800 clamp(30px,3.2vw,46px)/.95 var(--display);color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
  .tt-live span:first-child{flex:1 0 100%}.tt-live span:nth-child(2){order:3}
  .tt-live span:first-child b{font-weight:900;font-size:clamp(92px,12.5vw,190px);line-height:.84;letter-spacing:-.015em;margin-bottom:.06em}
  .tt-live span:empty{display:none}.idle .tt-live span:first-child b{color:var(--tt-kalt)}
  .tt-rechts{min-width:0;display:grid;gap:18px}
  .tt-kb{--kh:clamp(34px,5.9vh,58px);position:relative;display:grid;gap:10px;padding:14px 14px 20px;border-radius:14px;background:linear-gradient(#1a181b,#100f11);box-shadow:inset 0 1px 0 #ffffff1f,0 8px 0 #0a090a,0 22px 44px #000c;transform:perspective(1500px) rotateX(16deg);transform-origin:50% 100%;user-select:none}
  .tt-kb::before{content:'';position:absolute;inset:-70px -10px -30px;z-index:-1;background:radial-gradient(closest-side,color-mix(in srgb,var(--h3),transparent 45%),transparent);opacity:var(--warm,0);transition:opacity .5s;pointer-events:none}
  .tt-kb div{display:flex;gap:7px}.tt-kb .kk{flex:var(--w,1) 1 0;height:var(--kh);font-size:clamp(14px,1.3vw,18px)}.tt-kb .kk.mod{color:var(--mute);font-size:13px;justify-content:start;padding-left:10px}
  .tt-kb .kk:not(.on)::before{transition-duration:.35s}.tt-kb.sparsam{transform:none}.tt-kb.sparsam,.tt-kb.sparsam *,.tt-kb.sparsam::before,.tt-kb.sparsam .kk::before{transition:none}.tt-kb.sparsam .kk::before{box-shadow:0 var(--d) 0 var(--h4)}
  .tt-skala{min-width:0;color:var(--mute);font-size:13px;line-height:1.35}
  .tt-skala .bk{position:relative;height:10px;border-radius:5px;box-shadow:0 0 0 3px #0a090a,0 1px 0 3px #ffffff1c}.tt-skala .bk i{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--bg);left:var(--x)}
  .tt-skala .bk b{position:absolute;left:0;width:12px;margin-left:-6px;top:-7px;bottom:-7px;border-radius:3px;background:linear-gradient(#fbf6ef,#cfc7bd);box-shadow:0 3px 6px #000c;transition:left .2s ease-out}
  .tt-skala p{position:relative;display:flex;justify-content:space-between;margin-top:9px;white-space:nowrap}.tt-skala p .mi{position:absolute;left:var(--x);transform:translateX(-50%)}
  .tt-code{--hoch:11;display:grid;grid-template-columns:auto minmax(0,1fr);font-size:clamp(15px,1.4vw,20px);line-height:1.7;height:calc(min(var(--hoch),max(4,var(--zeilen))) * 1.7em);overflow:hidden;width:100%}
  @media(max-height:900px){.tt-code{--hoch:8}}
  @media(max-height:830px) and (min-width:901px){.tt-code{--hoch:6}.g-tipptest.code .tt-kb{--kh:36px;gap:9px}.g-tipptest.code .tt-unten{padding:12px 0 14px}.g-tipptest.code .tt-live span:first-child b{font-size:120px}}
  .tt-code .nrs,.tt-code .src{overflow:hidden;position:relative}.tt-code .nrs{padding:0 18px 0 0;color:var(--mute);text-align:right;user-select:none}
  .tt-code .nrs i{display:block;font-style:normal}.tt-code .nrs i.cur{color:var(--ink)}
  .tt-code .cl{display:block;white-space:pre;width:max-content;min-width:100%;height:1.7em}
  .tt-code .src,.tt-code .cl span{color:var(--tt-kalt)}.tt-code .cl .hl-k,.tt-code .cl .hl-f,.tt-code .cl .hl-t{color:color-mix(in srgb,var(--ink) 34%,var(--mute))}.tt-code .cl .hl-c{font-style:italic}
  .tt-code .cl span.no{background:var(--err);color:var(--bg)}.tt-code .cl span.auto.da{color:var(--mute)}
  .tt-code .cl .nl{opacity:0;padding-left:.35ch}.tt-code .cl .nl.cur{opacity:1;color:var(--ink)}.tt-code .cl .nl.no{opacity:1;color:var(--bg)}
  .tt-mob{display:none;gap:8px;margin-top:12px}.tt-mob .btn{min-width:104px;min-height:44px}
  @media(pointer:coarse){.tt-mob{display:flex}}
  body.tt-fokus.playing header,body.tt-fokus.playing .p-tipp>.opts,body.tt-fokus.playing .st-zuletzt{opacity:0}
  body.tt-fokus.playing .p-tipp>.opts:hover,body.tt-fokus.playing header:hover,body.tt-fokus.playing .p-tipp>.opts:focus-within{opacity:1}

  .ttbar{display:grid;gap:7px}.ttbar .rest,.ttbar .gr{display:flex;flex-wrap:wrap;align-items:center}.ttbar .rest{gap:7px 10px}
  .ttbar .gr{gap:2px;padding:3px 4px 6px;border-radius:10px;background:#0a090a99;box-shadow:inset 0 1px 3px #000,inset 0 0 0 1px #ffffff0a}
  .ttbar button{border:0;background:none;box-shadow:none;border-radius:7px;padding:0 11px;min-height:32px;font:500 15px/1.2 var(--ui);color:var(--mute);cursor:pointer;transition:color .1s;display:inline-flex;align-items:center;gap:7px}
  .ttbar button:hover{color:var(--ink)}.ttbar button[aria-pressed=true]{color:var(--weiss);font-weight:600;background:linear-gradient(170deg,#3d393e,#2a272b);box-shadow:inset 0 1px 0 #ffffff2e,0 3px 0 #0b0a0b}
  .ttbar .modi button[aria-pressed=true]{color:#140806;background:linear-gradient(170deg,color-mix(in srgb,var(--h3),var(--h4) 35%),var(--h3));box-shadow:inset 0 1px 0 #ffffff66,0 3px 0 var(--h2),0 2px 16px color-mix(in srgb,var(--h3),transparent 65%)}
  .ttbar .tt-wahl{color:var(--ink)}.ttbar .tt-wahl::after,.ttbar .optbtn::after{content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
  .ttbar .anz{margin-left:auto}
  @media(pointer:coarse){.ttbar button{min-height:44px}}
  @media(min-width:901px){.ttbar .optbtn{display:none}}
  @media(max-width:900px){.ttbar .falt{display:none}.ttbar.auf .falt{display:flex}.ttbar.auf .rest:last-child{display:flex}.ttbar button{min-height:44px}.ttbar .kopf{display:flex;flex-wrap:wrap;gap:0 8px}.ttbar .kopf button{color:var(--ink);font-weight:600;padding-inline:0 14px}.ttbar .anz{margin-left:0}}
  @media(max-width:900px){.tt-unten{grid-template-columns:minmax(0,1fr)}.tt-live{flex-wrap:nowrap}.tt-live span:first-child{flex:none}.tt-live span:first-child b{font-size:clamp(72px,20vw,130px)}}
  @media(max-width:760px){
    .p-tipp>.opts{margin-top:6px}.tt-view{margin-top:8px}.tt-hint{margin-top:10px;min-height:0}
    .tt-unten{margin-top:0;padding:24px 0 26px}.tt-live{gap:22px}.g-tipptest .body{justify-content:flex-start}
    .tt-rechts{gap:30px}.tt-skala{order:-1}.tt-kb{--kh:36px;gap:9px;padding:10px 8px 15px}.tt-kb div{gap:4px}.tt-kb .kk{--d:5px;border-radius:5px;font-size:14px}.tt-kb .mod>b{display:none}
    .tt-code{--hoch:8}.tt-code .nrs{padding-right:10px}}

  @media(max-height:480px){.tt-kb{display:none}.tt-unten{grid-template-columns:auto minmax(0,1fr);align-items:end;padding:8px 0 10px}.tt-live{flex-wrap:nowrap}.tt-live span:first-child{flex:none}.tt-live span:first-child b{font-size:56px!important}.tt-live b{font-size:28px}.tt-hint{margin-top:4px}.p-tipp>.opts{margin-top:4px}}

  .ttp h2{margin-bottom:12px}.ttp .txt{width:100%}.ttp ul{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:0 20px;max-height:min(46vh,400px);overflow:auto}
  .ttp li button{width:100%;min-height:48px;border:0;border-bottom:1px solid var(--line);border-radius:0;background:none;padding:5px 0;text-align:left;font:500 15px/1.3 var(--ui);color:var(--ink);cursor:pointer}.ttp li button small{display:block;font-size:13px;color:var(--mute)}
  .ttp li button.an,.ttp li button:hover{border-color:var(--acc);color:var(--acc)}.ttp .acts{margin-top:14px}.ttp p{margin-top:10px}

  .tt-erg{display:grid;gap:30px;min-width:0}.tt-erg h3,.tt-pan h3{margin-bottom:8px}.tt-zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:26px 48px}
  .tt-fl{list-style:none;margin:0;padding:0;font-size:15px}.tt-fl li{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline;justify-content:space-between;border-top:1px solid var(--line);padding:7px 0}
  .tt-fl code{font:500 15px/1.35 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}.tt-fl code u{color:var(--err);text-decoration-thickness:2px;text-underline-offset:3px}.tt-fl span{color:var(--mute)}
  .tt-heat{display:grid;gap:8px;max-width:600px;container-type:inline-size}.tt-heat>div{display:flex;gap:4px}.tt-heat i{font:500 clamp(13px,3cqw,16px)/1 var(--mono);flex:0 1 calc((100% - 48px)/13);aspect-ratio:1;display:grid;place-items:center;border-radius:6px;background:var(--hz);color:var(--hi);box-shadow:inset 0 1px 0 #ffffff4d,0 4px 0 color-mix(in srgb,var(--hz),#000 45%)}
  .tt-heat i.leer{background:linear-gradient(170deg,#2c292d,#1d1b1e);box-shadow:inset 0 1px 0 #ffffff1c,0 4px 0 #111012;color:var(--mute)}
  .tt-heat .sp{flex:0 0 45%;aspect-ratio:auto;min-height:26px;margin-left:24%;font-family:var(--ui);font-size:13px}
  .tt-leg{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;font-size:14px;color:var(--mute);margin-top:9px}.tt-leg i{width:110px;height:8px}
  .tgraph svg{width:100%;height:210px;display:block;overflow:visible}.tgraph text{font:13px var(--ui);fill:var(--mute)}.tgraph h3{margin:0}
  .tgraph p{display:flex;gap:4px 20px;flex-wrap:wrap;font-size:14px;color:var(--mute);margin-bottom:10px}.tgraph p i{display:inline-block;width:18px;height:3px;margin-right:7px;vertical-align:middle}
  .tt-pan{display:grid;gap:26px;min-width:0}.tt-pan>.tabs{margin-bottom:-10px}.tt-pan .btn{justify-self:start}
  .calm .tt-kb .kk,.calm .tt-kb .kk::before,.calm .tt-car,.calm .tt-pace,.calm .tt-in,.calm .tt-front,.calm .tt-skala b{transition:none}`);

  /* ---------- Langzeit-Statistik ---------- */
  const store = () => {
    let d = CK.S.data.typing; if (!obj(d)) d = CK.S.data.typing = {};
    for (const k of ['total', 'keys', 'pairs', 'days', 'cfg']) if (!obj(d[k])) d[k] = {};
    for (const k of ['rounds', 'ms', 'right', 'wrong', 'best']) if (!Number.isFinite(d.total[k])) d.total[k] = 0;
    for (const [k, n] of [['keys', 4], ['pairs', 2], ['days', 3]]) for (const i in d[k]) { const a = d[k][i]; if (!Array.isArray(a) || a.length !== n || !a.every(x => Number.isFinite(x) && x >= 0)) delete d[k][i]; }
    if (typeof d.own !== 'string') d.own = '';
    return d;
  };
  const cfg = k => { const c = store().cfg; return k in c ? !!c[k] : k !== 'fokus'; };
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
  // Schwarz oder Weiß, je nachdem, was auf der Hitzestufe lesbar ist
  const drauf = v => { const [a, b, c] = CK.heatRGB(v).map(x => (x / 255) ** 2.2); return .2126 * a + .7152 * b + .0722 * c > .18 ? '#0c0d10' : '#fff'; };
  const LAY = CK.lang === 'de' ? ['^1234567890ß´', 'qwertzuiopü+', 'asdfghjklöä#', '<yxcvbnm,.-'] : ['`1234567890-=', 'qwertyuiop[]\\', 'asdfghjkl;\'', 'zxcvbnm,./'];
  const SHIFT = CK.lang === 'de' ? { '°': '^', '!': 1, '"': 2, '§': 3, $: 4, '%': 5, '&': 6, '/': 7, '(': 8, ')': 9, '=': 0, '?': 'ß', '`': '´', '{': 7, '[': 8, ']': 9, '}': 0, '\\': 'ß', '*': '+', '~': '+', '@': 'q', '€': 'e', "'": '#', '>': '<', '|': '<', ';': ',', ':': '.', _: '-' }
    : { '~': '`', '!': 1, '@': 2, '#': 3, $: 4, '%': 5, '^': 6, '&': 7, '*': 8, '(': 9, ')': 0, _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };
  // Tastatur unter dem Text: zeigt jeden Anschlag, glüht nach Tempo. Liest beim Tippen nie das Layout.
  const DE = CK.lang === 'de', MOD = DE ? [[['', 0], ['⌫', 1.9]], [['Tab', 1.45], ['', 1.45]], [['Fest', 1.7], ['Enter', 1.2]], [['Shift', 1.2], ['Shift', 2.7]]] : [[['', 0], ['⌫', 1.9]], [['Tab', 1.45], ['', 0]], [['Caps', 1.7], ['Enter', 2.2]], [['Shift', 2.2], ['Shift', 2.7]]];
  const tastatur = voll => {
    const mod = ([l, w]) => w ? `<i class="kk mod" style="--w:${w}"${l ? ` data-m="${l}"` : ''}><b>${l}</b></i>` : '';
    const el = h(`<div class="tt-kb" aria-hidden="true">${LAY.map((z, i) => !i && !voll ? '' : `<div>${mod(MOD[i][0])}${[...z].map(c => `<i class="kk" data-k="${esc(c)}"><b>${esc(c === 'ß' ? c : c.toUpperCase())}</b></i>`).join('')}${mod(MOD[i][1])}</div>`).join('')}<div>${mod([DE ? 'Strg' : 'Ctrl', 1.3])}${mod(['Alt', 1.3])}<i class="kk" data-k=" " style="--w:7"></i>${mod(['Alt', 1.3])}${mod([DE ? 'Strg' : 'Ctrl', 1.3])}</div></div>`);
    const m = new Map(); el.querySelectorAll('[data-k]').forEach(k => m.set(k.dataset.k, k)); el.querySelectorAll('[data-m]').forEach(k => m.set(k.dataset.m, k));
    const uhr = new Map(), hoch = k => { k.classList.remove('on', 'heiss', 'kalt'); k.style.setProperty('--g', 0); uhr.delete(k); };
    const an = (k, g) => { if (!k) return; clearTimeout(uhr.get(k)); k.classList.toggle('kalt', g < 0); k.classList.add('on'); if (g > 0) k.classList.add('heiss'); k.style.setProperty('--g', Math.max(0, g)); uhr.set(k, setTimeout(hoch, 110, k)); };
    let warm = -1;
    return {
      el, warm(v) { v = Math.round(v * 10) / 10; if (v !== warm) el.style.setProperty('--warm', warm = v); },
      an(c, g) { const b = c === '\n' ? 'Enter' : c === '\b' ? '⌫' : String(SHIFT[c] ?? low(c)); an(m.get(b), g); if (SHIFT[c] !== undefined || c !== low(c)) an(m.get('Shift'), g > 0 ? g * .6 : 0); }
    };
  };
  const heat = (keys, by = 'err') => { // keys: Einträge [zeichen, [richtig, falsch, msSumme, msAnzahl]]
    const m = {}; for (const [c, k] of keys) { const b = String(SHIFT[c] ?? c), e = m[b] = m[b] || [0, 0, 0, 0]; k.forEach((v, i) => e[i] += v); }
    const all = Object.values(m), mean = all.reduce((s, k) => s + k[2], 0) / Math.max(1, all.reduce((s, k) => s + k[3], 0));
    const val = k => by === 'err' ? Math.min(1, k[1] / (k[0] + k[1]) / .2) : k[3] ? Math.min(1, Math.max(0, k[2] / k[3] / mean - .7) / 1.1) : 0;
    const say = k => by === 'err' ? T(`${k[1]} von ${k[0] + k[1]} falsch`, `${k[1]} of ${k[0] + k[1]} wrong`) : k[3] ? num(k[2] / k[3]) + ' ms' : '–';
    const key = (c, cl = '') => { const k = m[c], v = k && k[0] + k[1] ? val(k) : -1, name = c === ' ' ? T('Leertaste', 'Space') : c; return `<i class="${cl}${v < 0 ? ' leer' : ''}"${v < 0 ? '' : ` style="--hz:${CK.heat(v)};--hi:${drauf(v)}"`} title="${esc(name)}: ${v < 0 ? T('nicht getippt', 'not typed') : say(k)}">${esc(name)}</i>`; };
    const rows = LAY.map(r => [...r]), known = new Set(rows.flat()), extra = Object.keys(m).filter(c => !known.has(c) && c !== ' ').slice(0, 12), top = Object.entries(m).filter(([, k]) => k[0] + k[1]).sort((a, b) => val(b[1]) - val(a[1])).slice(0, 5).filter(([, k]) => val(k) > 0);
    const el = h(`<div><div class="tt-heat" role="img" aria-label="${by === 'err' ? T('Fehler je Taste', 'Mistakes per key') : T('Tempo je Taste', 'Speed per key')}: ${esc(top.map(([c, k]) => `${c === ' ' ? T('Leertaste', 'space') : c} ${say(k)}`).join(', ') || T('keine Auffälligkeiten', 'nothing notable'))}">${rows.map((r, i) => `<div style="padding-left:${[0, 4, 6, CK.lang === 'de' ? 2 : 9][i]}%">${r.map(c => key(c)).join('')}</div>`).join('')}<div>${key(' ', 'sp')}</div>${extra.length ? `<div>${extra.map(c => key(c)).join('')}</div>` : ''}</div>
      <p class="tt-leg"><span>${by === 'err' ? T('fehlerfrei', 'no mistakes') : T('schnell', 'fast')}</span><i style="background:${CK.heatCss()}"></i><span>${by === 'err' ? T('20 % falsch oder mehr', '20 % wrong or more') : T('langsam', 'slow')}</span></p></div>`);
    return el;
  };
  const pairList = l => `<ul class="tt-fl">${l.map(([c, ms]) => `<li><code>${esc(c)}</code><span>${num(ms)} ms</span></li>`).join('')}</ul>`;

  /* ---------- Tempo-Diagramm ---------- */
  // Wärmekurve: die Höhe ist das Tempo, und die Farbe gehört zur Höhe. ref = Rekord oder Richtwert = heißeste Stufe.
  let gid = 0;
  const graph = (s, x = p => p.t + ' s', two = true, ref = 0, refName = '') => {
    const H = 210, L = 34, B = 26, id = 'ttg' + ++gid, max = Math.ceil(Math.max(20, ref * 1.04, ...s.map(p => Math.max(p.wpm, p.raw || 0))) / 20) * 20, y = v => 8 + (1 - v / max) * (H - B - 8), hot = Math.max(1, ref, ...s.slice(two ? 1 : 0).map(p => p.wpm));
    const box = h(`<div class="tgraph"><p><span><i style="background:${CK.heatCss()}"></i>${two ? T('WPM im Schnitt', 'Average WPM') : T('WPM je Tag', 'WPM per day')}</span>${two ? `<span><i style="background:var(--mute);height:1px"></i>${T('Tempo je Sekunde', 'Speed per second')}</span><span><b style="color:var(--err)">×</b> ${T('Fehler', 'Mistakes')}</span>` : ''}</p><svg role="img" aria-label="${T(`Verlauf des Tipptempos, zuletzt ${num(s[s.length - 1].wpm)} WPM`, `Typing speed over time, ${num(s[s.length - 1].wpm)} WPM at the end`)}"></svg></div>`), svg = $('svg', box);
    const stops = Array.from({ length: 11 }, (_, i) => `<stop offset="${i * 10}%" stop-color="${CK.heatText(i / 10)}"/>`).join('');
    const draw = w => { // Breite = echte Pixel, damit die Schrift nicht verzerrt
      const X = i => L + i / Math.max(1, s.length - 1) * (w - L - 8), ln = k => s.map((p, i) => `${X(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(' '), step = Math.max(1, Math.ceil(s.length / (w / 60)));
      svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
      svg.innerHTML = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y(0)}" y2="${y(hot)}">${stops}</linearGradient></defs>` + [0, max / 2, max].map(v => `<line x1="${L}" x2="${w - 8}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 9}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('') + s.map((p, i) => i % step === 0 ? `<text x="${X(i)}" y="${H - 4}" text-anchor="${!i ? 'start' : i === s.length - 1 ? 'end' : 'middle'}">${x(p)}</text>` : '').join('')
        + `<polygon points="${X(0)},${y(0)} ${ln('wpm')} ${X(s.length - 1)},${y(0)}" fill="url(#${id})" opacity=".3"/>` + (two ? `<polyline points="${ln('raw')}" fill="none" stroke="var(--mute)" stroke-width="1" stroke-linejoin="round"/>` : '') + `<polyline points="${ln('wpm')}" fill="none" stroke="url(#${id})" stroke-width="3" stroke-linejoin="round"/>`
        + (refName ? `<line x1="${L}" x2="${w - 8}" y1="${y(ref)}" y2="${y(ref)}" stroke="var(--ink)" stroke-dasharray="2 5"/><text x="${w - 8}" y="${y(ref) < 20 ? y(ref) + 16 : y(ref) - 6}" text-anchor="end">${esc(refName)}</text>` : '')
        + s.map((p, i) => p.err ? `<path d="M${X(i) - 4} ${y(p.raw) - 4}l8 8m0-8l-8 8" stroke="var(--err)" stroke-width="2"/>` : '').join('');
    };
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
  const cleanOwn = t => t.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/\p{Extended_Pictographic}|\ufe0f/gu, c => /[\d#*©®]/.test(c) ? c : '').replace(/[ \u00a0]+$/gm, '').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\s+$/g, '').slice(0, 4000);

  /* ---------- Modi und Optionen ---------- */
  const MODES = [
    ['zeit', T('Zeit', 'Time'), T('Tipp los. Die Uhr läuft ab dem ersten Buchstaben.', 'Start typing. The clock starts with your first letter.')],
    ['woerter', T('Wörter', 'Words'), T('Tipp alle Wörter so schnell du kannst.', 'Type all the words as fast as you can.')],
    ['zitat', 'Text', T('Ein ganzer Text mit Satzzeichen.', 'A whole text with punctuation.')],
    ['code', 'Code', T('Enter wechselt die Zeile, eingerückt wird von selbst.', 'Enter starts the next line, indentation is automatic.')],
    ['tod', T('Fehlerfrei', 'Sudden Death'), T('Ein Tippfehler und die Runde ist vorbei. Gewertet wird über die volle Zeit: Durchhalten lohnt sich.', 'One typo ends the round. Your score is measured over the full time, so surviving pays off.')],
    ['eskalation', T('Hitzefront', 'Heat Front'), T('Eine Front läuft hinter dir durch den Text und wird immer schneller. Es zählt das höchste Mindesttempo, das du mithältst.', 'A front runs through the text behind you and keeps getting faster. Your score is the highest minimum speed you keep up with.')],
    ['blind', T('Blind', 'Blind'), T('Du siehst nicht, was du tippst. Markiert ist nur das Wort, bei dem du gerade bist.', 'You cannot see what you type. Only the word you are on is marked.')],
    ['training', T('Training', 'Weak Keys'), T('Wörter mit deinen schwächsten Tasten:', 'Words with your weakest keys:')],
    ['zeichen', T('Zeichen', 'Symbols'), T('Zahlen und Sonderzeichen. Leertaste zwischen den Gruppen.', 'Numbers and symbols. Press space between the groups.')],
    ['eigen', T('Eigener Text', 'Own Text'), T('Dein eigener Text.', 'Your own text.')]
  ];
  const TIMED = ['zeit', 'tod', 'blind', 'zeichen'], COUNT = ['woerter', 'training'], WORDY = ['zeit', 'woerter', 'tod', 'eskalation', 'blind', 'training'];
  const onOff = [['aus', T('Aus', 'Off')], ['an', T('An', 'On')]], LEVELS = [['leicht', T('Leicht', 'Easy')], ['mittel', T('Mittel', 'Medium')], ['schwer', T('Schwer', 'Hard')]];
  const has = (o, id) => id === 'zeit' ? TIMED.includes(o.modus) : id === 'anzahl' ? COUNT.includes(o.modus) : id === 'sprache' ? WORDY.includes(o.modus) || o.modus === 'zitat' : id === 'stufe' ? o.modus !== 'eigen' && !(o.modus === 'code' && o.form === 'zeilen') : id === 'zeichen' || id === 'zahlen' ? WORDY.includes(o.modus) : id === 'code' || id === 'form' ? o.modus === 'code' : true;
  const OPTS = [
    { id: 'modus', label: T('Modus', 'Mode'), values: MODES.map(m => [m[0], m[1]]), def: 'zeit' },
    { id: 'zeit', label: T('Sekunden', 'Seconds'), values: [15, 30, 60, 120].map(x => [x, '' + x]), def: 30 },
    { id: 'anzahl', label: T('Wörter', 'Words'), values: [10, 25, 50, 100].map(x => [x, '' + x]), def: 25 },
    { id: 'stufe', label: T('Stufe', 'Level'), values: LEVELS, def: 'leicht' },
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

  /* ---------- Bedienleiste ---------- */
  let open = false;
  const bar = () => {
    const box = $('.play .opts'), c = CK.cur; if (!box || !c || c.play) return; const o = c.opts;
    const foc = box.contains(document.activeElement) && document.activeElement.dataset.o, el = h(`<div class="ttbar${open ? ' auf' : ''}"><div class="kopf"></div><div class="rest falt"><div class="gr modi" role="group" aria-label="${T('Modus', 'Mode')}"></div></div><div class="rest falt"></div></div>`), rest = $('.rest:last-child', el), kopf = $('.kopf', el);
    const btn = (key, label, on, fn, cls = '') => { const b = h(`<button class="${cls}" data-o="${key}"${on === null ? '' : ` aria-pressed="${on}"`}></button>`); b.textContent = label; b.onclick = fn; return b; };
    const group = (label, ...b) => { const g = h(`<div class="gr" role="group" aria-label="${esc(label)}"></div>`); g.append(...b); return g; };
    const vals = id => { const d = OPTS.find(x => x.id === id); return group(d.label, ...d.values.map(([v, l]) => btn(id + v, l, o[id] === v, () => setOpts({ [id]: v })))); };
    const sum = h(`<button class="optbtn" data-o="falt" aria-expanded="${open}"></button>`); sum.textContent = [MODES.find(m => m[0] === o.modus)[1], ...(has(o, 'zeit') ? [o.zeit + ' s'] : []), ...(has(o, 'anzahl') ? ['' + o.anzahl] : []), ...(has(o, 'stufe') ? [LEVELS.find(l => l[0] === o.stufe)[1]] : []), ...(has(o, 'sprache') ? [o.sprache.toUpperCase()] : [])].join(', ');
    sum.onclick = () => { open = !open; el.classList.toggle('auf', open); sum.setAttribute('aria-expanded', open); }; kopf.append(sum);
    $('.modi', el).append(...MODES.map(([id, name]) => btn('m' + id, name, o.modus === id, () => id === 'eigen' ? editOwn() : setOpts({ modus: id }))));
    if (o.modus === 'code') { const name = CK.codeLangs.find(l => l.id === o.code).name, b = btn('lang', name, null, () => chooseLang(o), 'tt-wahl'); b.setAttribute('aria-label', T('Code-Sprache wählen, aktuell ', 'Choose code language, currently ') + name); if (matchMedia('(max-width:900px)').matches) kopf.append(b); else rest.append(group(T('Code-Sprache', 'Code language'), b)); }
    if (has(o, 'zeit')) rest.append(vals('zeit')); if (has(o, 'anzahl')) rest.append(vals('anzahl')); if (has(o, 'stufe')) rest.append(vals('stufe')); if (has(o, 'sprache')) rest.append(vals('sprache'));
    if (has(o, 'form')) rest.append(group(T('Übung', 'Exercise'), btn('formvoll', T('Ganzer Code', 'Full code'), o.form === 'voll', () => setOpts({ form: 'voll' })), btn('formueb', CK.codeDrill(o.code).name, o.form === 'uebung', () => setOpts({ form: 'uebung' })), ...(LINES[o.code] ? [btn('formz', T('Einzelne Zeilen', 'Single lines'), o.form === 'zeilen', () => setOpts({ form: 'zeilen', stufe: 'schwer' }))] : [])));
    if (has(o, 'zeichen')) rest.append(group(T('Zusätze', 'Extras'), btn('satz', T('Satzzeichen', 'Punctuation'), o.zeichen === 'an', () => setOpts({ zeichen: o.zeichen === 'an' ? 'aus' : 'an' })), btn('zahl', T('Zahlen', 'Numbers'), o.zahlen === 'an', () => setOpts({ zahlen: o.zahlen === 'an' ? 'aus' : 'an' }))));
    const anz = group(T('Anzeige', 'Display'), ...[['live', T('Live-Werte', 'Live stats'), T('Tempo und Genauigkeit beim Tippen zeigen', 'Show speed and accuracy while typing')], ['tasten', T('Tastatur', 'Keyboard'), T('Tastatur unter dem Text, die mitdrückt', 'Keyboard below the text that presses along')], ['pace', T('Geist', 'Ghost'), T('Zweiter Cursor im Tempo deines Rekords', 'Second cursor at the speed of your record')], ['fokus', T('Fokus', 'Focus'), T('Beim Tippen alles andere ausblenden', 'Hide everything else while typing')]].map(([k, l, tip]) => { const b = btn('v' + k, l, cfg(k), () => { store().cfg[k] = !cfg(k); setOpts({}); }); b.title = tip; return b; }));
    anz.classList.add('anz'); (matchMedia('(max-width:900px)').matches ? rest : $('.rest', el)).append(anz);
    box.classList.add('auf'); box.replaceChildren(el); if (foc) { const b = [...box.querySelectorAll('[data-o]')].find(x => x.dataset.o === foc); if (b) b.focus({ preventScroll: true }); }
  };

  /* ---------- Ansichten: Wörter im Fließtext, Code in Zeilen ---------- */
  // R zählt die Anschläge. Beide Ansichten bieten char, back, backWord, enter, correct, label, at(n), move.
  const wordView = (ctx, R, text, more) => {
    let words = text, wi = 0; const typed = [''], glow = [], els = [], blind = R.blind, el = h(`<div class="tt-view tt-words"><div class="tt-in"><span class="tt-car"></span></div></div>`), inner = $('.tt-in', el), caret = $('.tt-car', el);
    const paint = i => { const w = words[i], t = typed[i] || ''; if (blind) { els[i].classList.toggle('cur', i === wi); if (!els[i].firstChild) els[i].innerHTML = [...w].map(c => `<span>${esc(c)}</span>`).join(''); return; } els[i].innerHTML = [...w].map((c, k) => `<span${k >= t.length ? '' : same(t[k], c) ? ` class="ok" style="color:${(glow[i] || [])[k] || 'inherit'}"` : ' class="no"'}>${esc(c)}</span>`).join('') + [...t.slice(w.length)].map(c => `<span class="ex">${esc(c)}</span>`).join(''); els[i].classList.toggle('bad', i < wi && !eq(t, w)); };
    const eq = (t, w) => t.length === w.length && [...t].every((c, k) => same(c, w[k]));
    const add = from => { for (let i = from; i < words.length; i++) { const e = h('<span class="w"></span>'); els.push(e); inner.append(e); paint(i); } };
    const spot = (i, n) => { const e = els[i], ch = e.children[Math.min(n, e.children.length - 1)]; return [ch.offsetLeft + (n >= e.children.length ? ch.offsetWidth : 0) - 1, ch.offsetTop]; };
    const move = () => { const [x, y] = spot(wi, typed[wi].length), lh = parseFloat(getComputedStyle(el).lineHeight), row = Math.round(y / lh); inner.style.transform = `translateY(${-Math.max(0, row - 1) * lh}px)`; caret.style.transform = `translate(${x}px,${y}px)`; };
    const bad = (exp, got, i) => R.miss(exp, got, wi, words[wi], i);
    add(0);
    return {
      el, caret, inner, move, enter() { }, expect: () => words[wi][typed[wi].length] || ' ',
      // Richtige Zeichen inklusive Leerzeichen nach komplett richtigen Wörtern (wie Monkeytype).
      correct() { let n = 0; for (let i = 0; i <= wi && i < words.length; i++) { const t = typed[i] || '', w = words[i]; if (eq(t, w)) n += w.length + (i < wi ? 1 : 0); else if (i === wi) { let k = 0; while (k < t.length && k < w.length && same(t[k], w[k])) k++; n += k; } } return n; },
      label: () => `${Math.min(wi, words.length)}/${words.length}`,
      at(n) { let i = 0; while (i < words.length && n > words[i].length) { n -= words[i].length + 1; i++; } return i < words.length ? spot(i, Math.max(0, Math.floor(n))) : null; },
      char(c) {
        const w = words[wi], t = typed[wi];
        if (plain(c) === ' ') {
          if (!t) return; if (eq(t, w)) R.hit(' '); else if (t.length < w.length) bad(w[t.length], ' ', t.length); else R.dud(); if (R.over) return;
          if (wi === words.length - 1) return R.end(); wi++; typed[wi] = ''; paint(wi - 1); paint(wi);
          if (more && words.length - wi < 40) { const n = words.length; words = words.concat(more(40)); add(n); }
        } else {
          if (t.length >= w.length + 8) return; typed[wi] = t + c;
          if (t.length < w.length && same(w[t.length], c)) R.hit(w[t.length]); else bad(w[t.length] || ' ', c, t.length); (glow[wi] = glow[wi] || [])[t.length] = CK.heatText(R.v); paint(wi); if (R.over) return;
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
    const rows = txt.split('\n'), el = h(`<div class="tt-view tt-code${mask ? ' uebung' : ''}"><div class="nrs"><div class="tt-in"></div></div><div class="src"><div class="tt-in"><span class="tt-car"></span></div></div></div>`), nrs = $('.nrs .tt-in', el), src = $('.src', el), inner = $('.src .tt-in', el), caret = $('.tt-car', el);
    const cells = [], rowOf = [], got = []; let pos = 0, line = -1;
    rows.forEach((r, y) => { const l = h('<div class="cl"></div>'); for (const c of r + (y < rows.length - 1 ? '\n' : '')) { const s = document.createElement('span'), i = cells.length; s.textContent = c === '\n' ? '↵' : c; s.className = c === '\n' ? 'nl' : tok[i] ? 'hl-' + tok[i] : ''; if (!need[i]) s.classList.add('auto'); l.append(s); cells.push(s); rowOf.push(y); } inner.append(l); nrs.append(h(`<i>${y + 1}</i>`)); });
    const skip = () => { while (pos < last && !need[pos]) { cells[pos].classList.add('da'); pos++; } };
    const spot = p => { const c = cells[Math.min(p, cells.length - 1)]; return [c.offsetLeft + (p >= cells.length ? c.offsetWidth : 0) - 1, c.offsetTop]; };
    const move = () => {
      const p = Math.min(pos, last), y = rowOf[Math.min(p, cells.length - 1)], lh = inner.children[1].offsetHeight, H = Math.floor(src.clientHeight / lh), [x, top] = spot(p), w = src.clientWidth;
      const sy = Math.max(0, Math.min(rows.length - H, y - Math.floor(H / 2))) * lh, sx = Math.max(0, x - w * .72); // lange Zeilen laufen am Handy mit
      inner.style.transform = `translate(${-sx}px,${-sy}px)`; nrs.style.transform = `translateY(${-sy}px)`; caret.style.transform = `translate(${x}px,${top}px)`;
      if (y !== line) { if (line >= 0) nrs.children[line].classList.remove('cur'); line = y; nrs.children[y].classList.add('cur'); }
      for (const n of inner.querySelectorAll('.nl.cur')) n.classList.remove('cur'); if (txt[p] === '\n') cells[p].classList.add('cur');
    };
    const bad = c => { const y = rowOf[pos], a = txt.lastIndexOf('\n', pos - 1) + 1, r = rows[y]; R.miss(txt[pos], c, pos, r, pos - a); };
    const type = c => {
      if (pos >= last) return; const e = txt[pos];
      if (e === '\n' || c === '\n') { // Enter nur am Zeilenende, dort nichts anderes
        if (e !== c) { bad(c); cells[pos].classList.add('no'); if (e !== '\n') setTimeout(() => { if (pos < cells.length && got[pos] === undefined) cells[pos].classList.remove('no'); }, 220); return; }
        cells[pos].classList.remove('no');
      }
      got[pos] = c; if (same(e, c)) { R.hit(e); cells[pos].classList.add('ok'); cells[pos].style.color = CK.heatText(R.v); } else { bad(c); cells[pos].classList.add('no'); } if (R.over) return;
      pos++; skip(); if (pos >= last) return R.end(); move();
    };
    const undo = () => { let p = pos - 1; while (p >= 0 && !need[p]) p--; if (p < 0) return false; if (cells[pos]) cells[pos].classList.remove('no'); for (let i = p; i < pos; i++) { cells[i].classList.remove('ok', 'no', 'da'); cells[i].style.color = ''; } got.length = p; pos = p; return true; };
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
  let lastText = '';
  const chooseText = o => { // [Ansicht, …]
    const m = o.modus, fresh = l => { const a = l.length > 1 ? l.filter(x => x !== lastText) : l; return lastText = pick(CK.cur.play ? l : a); };
    if (m === 'code') {
      if (lines(o)) return ['w', CK.shuffle(CK.code[lines(o)]).slice(0, 4).join(' ').split(/ +/)];
      const t = fresh(CK.codeBlocks[o.code][o.stufe]); return ['c', t, o.code, o.form === 'uebung' ? CK.codeDrill(o.code).mask(t) : null];
    }
    if (m === 'eigen') { const d = store(), t = d.own || pick(CK.quotes[CK.lang]); return d.cfg.ownLines && t.includes('\n') ? ['c', t, '', null] : ['w', t.split(/\s+/)]; }
    if (m === 'zitat') return ['w', fresh(o.stufe === 'leicht' ? CK.quotes[o.sprache] : CK.texts[o.sprache][o.stufe === 'mittel' ? 'mittel' : 'lang']).split(/\s+/)];
    const mk = maker(o); return COUNT.includes(m) ? ['w', mk(o.anzahl)] : ['w', mk(80), mk];
  };
  const HARD = { de: ['z', 'ß', 'ö', 'p', 'y', 'q'], en: ['q', 'z', 'x', 'p', 'b', 'v'] };
  const START = 15, RAMP = .8, LEAD = 45; // Hitzefront: Mindesttempo am Anfang, WPM mehr pro Sekunde, größter Vorsprung in Zeichen

  CK.game({
    id: 'tipptest', key: 'T', name: T('Tipptest', 'Typing Test'), group: 'type', quick: true, ownBar: true, tags: ['wpm', 'code', 'text', 'programmieren', 'coding'], desc: T('Wörter, Texte und Code in zehn Modi', 'Words, texts and code in ten modes'), scoreLabel: T('Wörter pro Minute', 'Words per minute'),
    how: T('Tipp den Text ab. Ein Wort sind 5 richtige Zeichen.', 'Type the text. One word is 5 correct characters.'),
    icon: '<rect x="3" y="12" width="42" height="26" rx="5"/><path d="M10 19h1M17 19h1M24 19h1M31 19h1M38 19h1M10 25h1M17 25h1M24 25h1M31 25h1M38 25h1M15 32h18"/>',
    opts: OPTS, variant, variantLabel, better: 'high', par, format: v => num(v, 1) + ' WPM',
    mount(ctx) {
      me = ctx; if (again) { again = false; return void setOpts({ modus: 'eigen' }); }
      const o = ctx.opts, m = o.modus, timed = TIMED.includes(m), chase = m === 'eskalation', limit = timed ? o.zeit : 0;
      if (m === 'training') { const own = weak(6, /^[a-zäöüß]$/); o.ziel = [...own, ...HARD[o.sprache].filter(c => !own.includes(c))].slice(0, 6); o.eigen = own.length; }
      let t0 = 0, last = 0, prev = '', secErr = 0; const samples = [], slips = [];
      const g = CK.byId.tipptest, rec = CK.record(g, variant(o)), ref = rec && rec.best > 0 ? rec.best : par(variant(o)); let ms = 12000 / (ref * .6); // gleitende Zeit je Anschlag, bestimmt die Glut
      const secs = () => (performance.now() - t0) / 1000;
      const R = {
        right: 0, wrong: 0, keys: new Map(), pairs: new Map(), over: false, blind: m === 'blind', v: .5,
        key(c) { c = low(c); let k = R.keys.get(c); if (!k) R.keys.set(c, k = [0, 0, 0, 0]); return k; },
        hit(c) {
          const now = performance.now(), dt = now - last, k = R.key(c), l = low(c); R.right++; k[0]++; if (R.right > 1) ms += (Math.min(1500, dt) - ms) * .22; R.v = Math.min(1, 12000 / ms / ref);
          if (prev && dt < 1500) { k[2] += dt; k[3]++; if (/\S/.test(prev + l) && prev.trim() && l.trim()) { const p = prev + l, a = R.pairs.get(p) || [0, 0]; a[0]++; a[1] += dt; R.pairs.set(p, a); } }
          last = now; prev = l; ctx.sound('key'); glut();
        },
        miss(exp, got, where, text, i) {
          R.wrong++; secErr++; R.key(exp)[1]++; last = performance.now(); prev = ''; slips.push({ exp, got, where, text, i }); if (!R.blind) ctx.sound('error');
          if (m === 'tod') end();
        },
        dud() { R.wrong++; secErr++; prev = ''; last = performance.now(); if (!R.blind) ctx.sound('error'); }, // Leertaste nach falschem Wort: zählt als falsch, aber nicht gegen eine Taste
        end: () => end()
      };
      const [kind, ...args] = chooseText(o), view = (kind === 'c' ? codeView : wordView)(ctx, R, ...args);
      const hintOf = MODES.find(x => x[0] === m)[2] + '', drill = m === 'code' && o.form === 'uebung' ? CK.codeDrill(o.code) : null;
      const hint = drill ? drill.how : m === 'training' ? (o.eigen ? hintOf : T('Noch kenne ich deine schwachen Tasten nicht genau. Zum Start:', 'I do not know your weak keys well yet. To begin with:')) + ' ' + o.ziel.map(c => `<kbd>${esc(c)}</kbd>`).join(' ') : lines(o) && m === 'code' ? T('Einzelne Zeilen, Leertaste statt Enter.', 'Single lines, space instead of Enter.') : hintOf;
      const finger = matchMedia('(pointer:coarse)').matches ? T('Tipp auf den Text, dann kommt die Tastatur. ', 'Tap the text to open the keyboard. ') : '';
      ctx.el.classList.add('idle', m); const body = h(`<div class="body"><div class="tt-hint">${finger}${hint}</div><div class="tt-lost">${finger ? T('Tipp auf den Text, um weiterzuschreiben', 'Tap the text to keep typing') : T('Drück eine Taste, um weiterzuschreiben', 'Press a key to keep typing')}</div><div class="tt-unten"><div class="tt-live"><span></span><span></span><span></span></div><div class="tt-rechts"></div></div></div>`);
      // Im Modus Blind würde die Tastatur verraten, was du tippst.
      const kb = cfg('tasten') && !R.blind ? tastatur(['code', 'zeichen', 'eigen', 'zitat'].includes(m) || o.zahlen === 'an') : null;
      body.prepend(view.el); ctx.el.append(body); const [A, B, C] = $('.tt-live', body).children, hintEl = $('.tt-hint', body), avg = rec && rec.n ? rec.sum / rec.n : 0;

      // Seite: füllt genau das Fenster. Höhe über und unter dem Abschnitt messen, der Rahmen gehört dem Fundament.
      const sec = ctx.el.closest('.play'); sec.classList.add('p-tipp');
      const hoch = () => { const main = sec.parentElement; if (main) sec.style.minHeight = Math.max(0, innerHeight - (sec.getBoundingClientRect().top + scrollY) - parseFloat(getComputedStyle(main).paddingBottom || 0)) + 'px'; }; hoch(); ctx.on(window, 'resize', hoch); requestAnimationFrame(hoch);

      // Skala: links Stillstand, rechts Rekord (ohne Rekord der Richtwert), dazwischen der eigene Schnitt
      const x = v => Math.max(0, Math.min(1, v / ref)), sk = h(`<div class="tt-skala"><div class="bk" style="background:${CK.heatCss()}">${avg ? `<i style="--x:${x(avg) * 100}%"></i>` : ''}<b hidden></b></div><p><span>${T('langsam', 'slow')}</span>${avg ? `<span class="mi" style="--x:${Math.max(30, Math.min(64, x(avg) * 100))}%">${T('dein Schnitt', 'your average')} ${num(avg)}</span>` : ''}<span>${rec ? T('Rekord', 'Record') : T('Richtwert', 'Target')} ${num(ref)}</span></p></div>`), zeiger = $('b', sk), bk = $('.bk', sk); 
      $('.tt-rechts', body).append(...(kb ? [kb.el] : []), sk);
      const zeig = v => { zeiger.hidden = false; zeiger.style.left = x(v) * 100 + '%'; };
      // Jeder richtige Anschlag heizt über der Skala, dort, wo dein Tempo gerade steht
      let feld = null; const glut = () => {
        if (kb || !CK.fx || !CK.fx.heiss) return; if (!feld || R.right % 12 === 0) { const b = bk.getBoundingClientRect(); feld = b.top < innerHeight && b.width ? b : null; } if (!feld) return;
        const q = R.v, rad = Math.min(95, feld.width * .17); CK.fx.heiss(feld.left + feld.width * (.12 + .8 * q) + (Math.random() - .5) * rad * 1.8, feld.top - rad * (.3 + Math.random() * 1.1), (.08 + .12 * q) * Math.min(3, Math.max(.7, ms / 80)), rad * (.45 + q * .35));
      };
      document.body.classList.toggle('tt-fokus', cfg('fokus')); ctx.clean(() => document.body.classList.remove('tt-fokus')); bar();

      // Cursor, der mit dem Tempo des eigenen Rekords läuft
      const best = rec ? rec.best : 0, pace = cfg('pace') && best > 0 && ['zeit', 'woerter', 'zitat', 'code', 'zeichen', 'training'].includes(m) ? h('<span class="tt-pace" hidden></span>') : null; if (pace) view.inner.append(pace);
      if (!ctx.reduced) for (const e of [view.caret, pace, view.inner]) if (e) requestAnimationFrame(() => e.classList.add('weich'));
      const ghost = () => { const p = view.at(best / 60 * 5 * secs()); pace.hidden = !p; if (p) pace.style.transform = `translate(${p[0]}px,${p[1]}px)`; };

      // Hitzefront: läuft als glühende Linie durch den Text hinter dir her
      let front = null, frontAt = -LEAD * .6, lead = 0, held = 0, tick = 0; const track = [], need = s => START + RAMP * s;
      if (chase) { front = h('<span class="tt-front" hidden></span>'); view.inner.append(front); if (!ctx.reduced) front.classList.add('weich'); }
      const rolling = s => { const old = track.find(x => x[0] >= s - 6) || [0, 0], dt = s - old[0]; return dt > .5 ? Math.max(0, view.correct() - old[1]) / 5 / dt * 60 : 0; };
      const flow = () => {
        if (R.over) return; const s = secs(), dt = s - tick, ok = view.correct(), v = need(s); tick = s; frontAt = Math.max(frontAt + v * 5 / 60 * dt, ok - LEAD); track.push([s, ok]); while (track.length > 90) track.shift();
        lead = ok - frontAt; if (s >= 2 && rolling(s) >= v) held = v;
        const p = frontAt >= 0 ? view.at(frontAt) : null; front.hidden = !p; if (p) { front.style.transform = `translate(${p[0]}px,${p[1]}px)`; const b = front.getBoundingClientRect(), k = view.el.getBoundingClientRect(); if (CK.fx && CK.fx.heiss && b.top > k.top - 9 && b.top < k.bottom) CK.fx.heiss(b.left - 14, b.top + b.height / 2, .2, 26); }
        if (lead <= 0) end();
      };

      const show = (e, n, t) => { e.innerHTML = `<b>${n}</b>${t}`; }, zuletzt = rec && rec.hist.length ? rec.hist[rec.hist.length - 1].s : 0;
      const live = () => {
        const s = t0 ? secs() : 0, on = cfg('live') && !R.blind, acc = num(R.right / Math.max(1, R.right + R.wrong) * 100) + ' %', los = t0 && s >= 1;
        const w = !los ? 0 : chase ? rolling(s) : view.correct() / 5 / s * 60;
        if (!t0) show(A, num(zuletzt), zuletzt ? T('WPM, letzte Runde', 'WPM, last round') : 'WPM'); else if (on || chase) show(A, num(w), 'WPM'); else A.replaceChildren();
        if (t0 && on) show(B, acc, T('genau', 'accurate')); else B.replaceChildren();
        if (chase) show(C, num(need(s)), T('WPM Mindesttempo', 'WPM minimum speed')); else if (timed) show(C, Math.max(0, Math.ceil(limit - s)), T('Sekunden', 'seconds')); else show(C, view.label().replace(/^\D+/, ''), view.code ? T('Zeile', 'line') : T('Wörter', 'words'));
        if (los && (on || chase)) zeig(w); if (kb && los) kb.warm(.25 + .75 * x(w));
      };
      const end = () => {
        if (R.over) return; R.over = true; const s0 = t0 ? secs() : 0, out = timed && m === 'tod' && slips.length > 0, s = timed && !out ? limit : Math.max(.001, s0), ok = view.correct(), all = R.right + R.wrong, acc = R.right / Math.max(1, all) * 100;
        const speed = ok / 5 / s * 60, raw = all / 5 / s * 60, wpm = chase ? held : m === 'tod' ? ok / 5 / limit * 60 : speed;
        const sp = samples.map(x => x.raw), mean = sp.reduce((a, b) => a + b, 0) / (sp.length || 1), sd = Math.sqrt(sp.reduce((a, b) => a + (b - mean) ** 2, 0) / (sp.length || 1)), cons = mean ? Math.max(0, 100 * (1 - sd / mean)) : 0;
        const enough = acc >= 50 && ok >= 5 && (!chase || held > 0), valid = enough && m !== 'eigen';
        remember(R, speed, acc, s * 1000, enough);
        const facts = [[T('Genauigkeit', 'Accuracy'), num(acc, 1) + ' %'], [T('Roh-Tempo', 'Raw speed'), num(raw) + ' WPM'], ...(samples.length > 1 ? [[T('Gleichmäßigkeit', 'Consistency'), num(cons) + ' %']] : []), [T('Zeit', 'Time'), num(s, 1) + ' s'], [T('Richtig / falsch', 'Correct / wrong'), `${R.right} / ${R.wrong}`]];
        if (chase || m === 'tod') facts.unshift([T('Tippgeschwindigkeit', 'Typing speed'), num(speed, 1) + ' WPM']);
        const note = m === 'eigen' ? T(`Eigener Text: ${num(speed, 1)} WPM. Er zählt nicht als Rekord.`, `Own text: ${num(speed, 1)} WPM. It does not count as a record.`) : !enough ? T('Zu wenig richtig getippt. Unter 50 % Genauigkeit gibt es keine Wertung.', 'Too few correct keys. Rounds under 50 % accuracy do not count.')
          : chase ? T(`Nach ${num(s)} Sekunden hat dich die Front eingeholt. ${num(held)} WPM Mindesttempo hast du mitgehalten.`, `The front caught you after ${num(s)} seconds. You kept up with a minimum speed of ${num(held)} WPM.`)
            : m === 'tod' ? (out ? T(`Nach ${num(s, 1)} von ${limit} Sekunden war Schluss. Gewertet wird immer über ${limit} Sekunden.`, `It ended after ${num(s, 1)} of ${limit} seconds. The score always covers the full ${limit} seconds.`) : T('Die ganze Zeit ohne einen Fehler.', 'The whole time without a mistake.')) : '';
        ctx.finish({ score: wpm, valid, facts, note, extra: report(samples, slips, R, ref, `${rec ? T('Rekord', 'Record') : T('Richtwert', 'Target')} ${num(ref)}`) });
      };
      const begin = () => {
        t0 = last = performance.now(); ctx.start(); ctx.el.classList.remove('idle'); hintEl.style.visibility = 'hidden'; let lastKeys = 0;
        ctx.every(() => { if (R.over) return; const s = secs(), all = R.right + R.wrong; samples.push({ t: samples.length + 1, wpm: view.correct() / 5 / s * 60, raw: (all - lastKeys) / 5 * 60, err: secErr }); lastKeys = all; secErr = 0; }, 1000);
        if (kb) { let n = 0, zaeh = 0; ctx.frame(dt => { n++; if (dt > 24) zaeh++; if (n < 45) return; if (zaeh > 8) { kb.el.classList.add('sparsam'); return false; } n = zaeh = 0; }); } // langsames Gerät: Tastatur ohne Nachglühen
        ctx.every(live, 200); if (pace) ctx.every(ghost, 120); if (chase) ctx.every(flow, 100); if (timed) ctx.after(end, limit * 1000);
      };

      let composing = false, held1 = ''; // tote Tasten (´ ` ^ ¨ ~) erst werten, wenn das fertige Zeichen da ist
      const type = c => { if (R.over) return; if (!t0) { if (plain(c) === ' ' && !view.code) return; begin(); } const vor = R.right; view.char(c); if (kb) kb.an(c, R.right > vor ? .6 + .4 * R.v : -1); if (!R.over) live(); };
      const ty = ctx.typer({
        char(c) { if (composing && /[´`^¨~]/.test(c) && !same(c, view.expect() || '')) { held1 = c; return; } type(c); },
        back() { if (held1) { held1 = ''; return; } if (!R.over && t0) { prev = ''; view.back(); if (kb) kb.an('\b', 0); } }, backWord() { if (!R.over && t0) { prev = ''; view.backWord(); } },
        enter() { if (R.over || !view.code) return; if (!t0) begin(); const vor = R.right; view.enter(); if (kb) kb.an('\n', R.right > vor ? .6 + .4 * R.v : -1); if (!R.over) live(); },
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
      live(); view.move(); ctx.on(window, 'resize', view.move); if (document.fonts) document.fonts.ready.then(() => ctx.el.isConnected && !R.over && view.move());
    }
  });

  /* ---------- Ergebnis: Diagramm, Fehlerliste, Heatmap, langsame Paare ---------- */
  const show = c => c === ' ' ? T('Leertaste', 'space') : c === '\n' ? 'Enter' : c;
  const report = (samples, slips, R, ref, refName) => {
    const el = h('<div class="tt-erg"></div>'); if (samples.length > 2) el.append(graph(samples, undefined, true, ref, refName));
    const seen = new Map(); for (const s of slips) { const e = seen.get(s.where); if (e) e.n++; else seen.set(s.where, { ...s, n: 1 }); }
    const list = [...seen.values()].slice(0, 8), item = s => { // Ausschnitt um die Fehlerstelle
      const i = Math.min(s.i, s.text.length), a = s.text.length > 26 ? Math.max(0, i - 10) : 0, z = s.text.length > 26 ? Math.min(s.text.length, i + 12) : s.text.length, end = i >= s.text.length || s.exp === '\n';
      return `<li><code>${a ? '…' : ''}${esc(s.text.slice(a, i))}<u>${end ? '␣' : esc(s.text[i])}</u>${esc(s.text.slice(i + 1, z))}${z < s.text.length ? '…' : ''}</code><span>${s.got === ' ' || s.got === '\n' ? T(`zu früh ${esc(show(s.got))}`, `${esc(show(s.got))} too early`) : end ? T(`${esc(s.got)} statt ${esc(show(s.exp))}`, `${esc(s.got)} instead of ${esc(show(s.exp))}`) : T(`${esc(s.got)} getippt`, `typed ${esc(s.got)}`)}${s.n > 1 ? `, ${s.n}×` : ''}</span></li>`;
    };
    const many = slow(R.pairs, 5, 2), pairs = many.length >= 3 ? many : slow(R.pairs, 5, 1), two = h('<div class="tt-zwei"></div>');
    two.append(h(`<div><h3>${T('Tippfehler', 'Typos')}</h3>${list.length ? `<ul class="tt-fl">${list.map(item).join('')}</ul>${seen.size > 8 ? `<p class="mute">${T(`und ${seen.size - 8} weitere`, `and ${seen.size - 8} more`)}</p>` : ''}` : `<p class="mute">${T('Kein einziger Tippfehler.', 'Not a single typo.')}</p>`}</div>`));
    if (pairs.length) two.append(h(`<div><h3>${T('Langsamste Buchstabenpaare', 'Slowest letter pairs')}</h3>${pairList(pairs)}</div>`));
    el.append(two); const keys = [...R.keys].filter(k => k[0] !== '\n');
    if (keys.length) { const b = h(`<div><h3>${T('Fehler je Taste', 'Mistakes per key')}</h3></div>`); b.append(heat(keys)); el.append(b); }
    return el;
  };

  /* ---------- Für Statistikseite und andere ---------- */
  const panel = ({ tasten = true } = {}) => { // tasten:false lässt die kleine Tastatur weg
    const d = store(), t = d.total, keys = Object.entries(d.keys).filter(k => k[0] !== '\n'); if (!t.rounds) return null;
    const days = Object.keys(d.days).sort().slice(-30).map(k => ({ t: k, wpm: d.days[k][1] / d.days[k][0] })), date = p => new Date(p.t + 'T12:00').toLocaleDateString(CK.locale, { day: 'numeric', month: 'numeric' }), w = weak(6), sl = slow(Object.entries(d.pairs), 5, 5), min = t.ms / 6e4;
    const el = h(`<div class="tt-pan"><h2>${T('Tippen im Detail', 'Typing in detail')}</h2><div class="facts"><div><b>${num(t.best, 1)}</b>${T('höchstes WPM', 'highest WPM')}</div><div><b>${num(min ? t.right / 5 / min : 0)}</b>${T('WPM im Schnitt', 'average WPM')}</div><div><b>${num(t.right / Math.max(1, t.right + t.wrong) * 100, 1)} %</b>${T('Genauigkeit', 'accuracy')}</div><div><b>${num(t.rounds)}</b>${T('Tipp-Runden', 'typing rounds')}</div></div></div>`);
    if (days.length > 1) el.append(graph(days, date, false));
    const box = h('<div></div>'), tabs = h(`<div class="tabs" role="group" aria-label="${T('Tastatur zeigt', 'Keyboard shows')}"><button aria-pressed="true">${T('Fehler', 'Mistakes')}</button><button aria-pressed="false">${T('Tempo', 'Speed')}</button></div>`), [a, b] = tabs.children;
    const draw = by => { box.replaceChildren(heat(keys, by)); a.setAttribute('aria-pressed', by === 'err'); b.setAttribute('aria-pressed', by !== 'err'); }; a.onclick = () => draw('err'); b.onclick = () => draw('ms'); if (tasten) { draw('err'); el.append(tabs, box); }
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
