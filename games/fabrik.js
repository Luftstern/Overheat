/* Werk: Idle-Spiel mit Klicken und Tippen. Spielstand in ctx.data:
   keys (Guthaben), run (dieser Durchlauf), total (jemals), n[] (Maschinen), up{} (Upgrades), gold (Kerne), t (Stand der Abrechnung), until (Ende von x7) */
{
  const { T, h, num, $, rnd, pick } = CK;

  // Zahlen: Balancing
  const GROW = 1.15, GOAL = 1e6, PER_GOLD = .05, MAXN = 4000;
  const MACH = [ // Name, Grundpreis, Tasten pro Sekunde
    [T('Handpresse', 'Hand Press'), 15, .1], [T('Gebläse', 'Blower'), 110, .5], [T('Kappenpresse', 'Keycap Press'), 1200, 3.6], [T('Wärmepumpe', 'Heat Pump'), 13000, 25],
    [T('Makro-Automat', 'Macro Unit'), 150000, 180], [T('Leertastenstraße', 'Spacebar Line'), 2e6, 1400], [T('Schmelzofen', 'Smelting Furnace'), 3e7, 12000], [T('Reaktor', 'Reactor'), 5e8, 1.1e5]];
  const UPS = [ // id, Name, Preis, Art, Wert, Maschine, nötige Anzahl
    ['k1', T('Fester Fingerdruck', 'Firm Finger'), 100, 'klick', 2], ['k2', T('Doppelschalter', 'Double Switch'), 2500, 'klick', 3], ['k3', T('Klick mit Echo', 'Echo Click'), 60000, 'klickp', .02],
    ['t1', T('Zehn-Finger-Kurs', 'Touch-Typing Course'), 250, 'tipp', 2], ['t2', T('Handballenauflage', 'Wrist Rest'), 5000, 'tipp', 3], ['t3', T('Blindschrift', 'Eyes Closed'), 120000, 'tippp', .06],
    ...[T('Lockere Gelenke', 'Loose Joints'), T('Doppelter Luftstrom', 'Double Airflow'), T('Zweite Gussform', 'Second Mould'), T('Hitzefeste Rohre', 'Heatproof Pipes'), T('Makros in Makros', 'Macros in Macros'), T('Zweite Schicht', 'Second Shift'), T('Vorwärmer', 'Preheater'), T('Zweiter Kreislauf', 'Second Circuit')].map((name, i) => ['a' + i, name, MACH[i][1] * 12, 'mach', 2, i, 10]),
    ...[T('Längerer Hebel', 'Longer Lever'), T('Größere Schaufeln', 'Larger Blades'), T('Hydraulik', 'Hydraulics'), T('Keramikventile', 'Ceramic Valves'), T('Schnellere Taktung', 'Faster Timing'), T('Längeres Band', 'Longer Belt'), T('Druckbehälter', 'Pressure Vessel'), T('Größere Brennkammer', 'Larger Burn Chamber')].map((name, i) => ['b' + i, name, MACH[i][1] * 100, 'mach', 2, i, 25]),
    ...[T('Pressen im Verbund', 'Linked Presses'), T('Dauerwind', 'Constant Blast'), T('Presse ohne Pause', 'Non-Stop Press'), T('Tiefenbohrung', 'Deep Drilling'), T('Selbstlernend', 'Self-Learning'), T('Vierte Straße', 'Fourth Line'), T('Stranggießen', 'Continuous Casting'), T('Volllast', 'Full Load')].map((name, i) => ['c' + i, name, MACH[i][1] * 2000, 'mach', 2, i, 50])
  ].map(([id, name, cost, art, v, i, min]) => ({ id, name, cost, art, v, i, min })).sort((a, b) => a.cost - b.cost);
  const product = (d, art, i) => UPS.reduce((a, u) => d.up[u.id] && u.art === art && u.i === i ? a * u.v : a, 1);
  const plus = (d, art) => UPS.reduce((a, u) => d.up[u.id] && u.art === art ? a + u.v : a, 0);
  const each = (d, i) => MACH[i][2] * product(d, 'mach', i) * (1 + d.gold * PER_GOLD);
  const rate = d => MACH.reduce((a, m, i) => a + d.n[i] * each(d, i), 0);
  const klick = d => product(d, 'klick') * (1 + d.gold * PER_GOLD) + plus(d, 'klickp') * rate(d);
  const tipp = d => 3 * product(d, 'tipp') * (1 + d.gold * PER_GOLD) + plus(d, 'tippp') * rate(d); // je Buchstabe
  const serie = c => Math.min(20, c) * .05;
  const price = (d, i, k = 1) => Math.ceil(MACH[i][1] * GROW ** d.n[i] * (GROW ** k - 1) / (GROW - 1));
  const maxBuy = (d, i) => { let k = Math.max(0, Math.floor(Math.log(1 + d.keys * (GROW - 1) / (MACH[i][1] * GROW ** d.n[i])) / Math.log(GROW))); while (k > 0 && price(d, i, k) > d.keys) k--; return Math.min(k, MAXN - d.n[i]); };
  const goldFor = run => run < GOAL ? 0 : Math.floor(10 * Math.cbrt(run / GOAL) + 1e-9);
  // Ende Zahlen

  const GOLD_MS = 10000, BUFF = 7, BUFF_MS = 20000, AWAY = 120000, AWAY_MAX = 8 * 3600e3;

  const UNITS = CK.EN ? ['M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'] : ['Mio.', 'Mrd.', 'Bio.', 'Brd.', 'Trio.', 'Trd.', 'Quad.', 'Qrd.', 'Quint.'];
  const big = (v, up) => { // Guthaben abrunden, Preise aufrunden: dann sieht nie etwas bezahlbar aus, das es nicht ist
    const r = up ? Math.ceil : Math.floor;
    if (!(v >= 1e6)) return num(r(v + (up ? -1e-6 : 1e-6)));
    let u = Math.min(Math.floor(Math.log10(v) / 3 + 1e-9) - 2, 99), m = v / 1e6 / 1000 ** u;
    const cut = x => { const p = x < 10 ? 100 : x < 100 ? 10 : 1; return r(x * p + (up ? -1e-6 : 1e-6)) / p; };
    m = cut(m); if (m >= 1000) { m = 1; u++; }
    const unit = UNITS[u] || '· 10' + [...String(u * 3 + 6)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
    return `${num(m, m < 10 ? 2 : m < 100 ? 1 : 0)}\u00a0${unit}`;
  };
  const small = v => v < 100 && v % 1 > .001 ? num(v, 1) : big(v); // für Erträge

  const WORDS = CK.words[CK.lang].filter(w => w.length > 2 && w.length < 12);

  // Unvollständige oder kaputte Spielstände reparieren
  const heal = d => {
    const f = (v, max = 1e250) => { v = typeof v === 'number' ? v : 0; return Number.isFinite(v) && v > 0 ? Math.min(v, max) : 0; }, now = Date.now();
    d.keys = f(d.keys); d.run = Math.max(f(d.run), d.keys); d.total = Math.max(f(d.total), d.run);
    d.n = MACH.map((_, i) => Math.floor(f(Array.isArray(d.n) ? d.n[i] : 0, MAXN)));
    const up = d.up && typeof d.up === 'object' ? d.up : {}; d.up = {}; for (const u of UPS) if (up[u.id]) d.up[u.id] = 1;
    d.gold = Math.floor(f(d.gold, 1e80)); d.t = f(d.t) ? Math.min(d.t, now) : now; d.until = Math.min(f(d.until), now + BUFF_MS);
    if (![1, 10, 'max'].includes(d.qty)) d.qty = 1;
    return d;
  };

  const ICONS = [
    '<path d="M12 3v8M8 3h8M7 11h10v4H7zM4 20h16"/>',
    '<path d="M3 7l12-3v16L3 17zM15 10l6 2-6 2M6 7v10M10 6v12"/>',
    '<path d="M4 3h16M12 3v6M7 9h10v4H7zM6 21l1.5-4h9L18 21zM3 21h18"/>',
    '<path d="M5 21V9h8v12M3 21h12M9 9V3M5 3h8M13 13h4V8h4v13M7 13h4M7 17h4"/>',
    '<path d="M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h5M12 17h5"/>',
    '<path d="M3 15h18M3 19h18M4 9h7v6H4zM14 9h6v6h-6zM6 19v.01M12 19v.01M18 19v.01"/>',
    '<path d="M5 21V8l3-4h8l3 4v13zM9 21v-6h6v6M9 9h6"/>',
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>'
  ];
  const svg = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
  const effect = u => ({ klick: T(`Klicks bringen ${u.v}-mal so viel`, `Clicks give ${u.v} times as much`), tipp: T(`Wörter bringen ${u.v}-mal so viel`, `Words give ${u.v} times as much`), klickp: T(`Jeder Klick bringt dazu ${num(u.v * 100)} % vom Ertrag pro Sekunde`, `Each click also gives ${num(u.v * 100)} % of your output per second`), tippp: T(`Jeder Buchstabe bringt dazu ${num(u.v * 100)} % vom Ertrag pro Sekunde`, `Each letter also gives ${num(u.v * 100)} % of your output per second`), mach: u.i === undefined ? '' : T(`${MACH[u.i][0]}: doppelter Ertrag`, `${MACH[u.i][0]}: double output`) })[u.art];

  CK.css(`
  .g-fabrik svg{fill:none;stroke:currentColor;stroke-linecap:square;stroke-linejoin:miter}
  .g-fabrik .szene{position:relative;height:108px;flex:none;overflow:hidden;-webkit-mask:linear-gradient(90deg,#000 88%,transparent);mask:linear-gradient(90deg,#000 88%,transparent)}
  .g-fabrik .bahn{position:absolute;left:-44px;right:-44px;bottom:0;height:46px;background:linear-gradient(#ffffff2b 0 1px,transparent 1px 24px,#0b0a0c 24px 26px,transparent 26px),radial-gradient(circle at 22px 35px,#4a464c 0 3px,#0b0a0c 4px 6px,transparent 7px) 0 0/44px 46px,repeating-linear-gradient(90deg,#0a090b 0 3px,#ffffff14 3px 4px,transparent 4px 44px),linear-gradient(#2d2a2f,#1e1c20 24px,#19171b 26px,#0f0e10)}
  .g-fabrik .presse{position:absolute;left:0;top:0;bottom:0;width:104px;z-index:2;border-radius:0 0 10px 0;background:linear-gradient(90deg,#1b191d,#39363b 55%,#232125);box-shadow:inset -1px 0 0 #ffffff26,10px 0 22px #000c}
  .g-fabrik .presse::before{content:"";position:absolute;left:0;right:0;top:26px;height:5px;background:linear-gradient(var(--h4),var(--h3));box-shadow:0 0 18px var(--h3)}
  .g-fabrik .presse::after{content:"";position:absolute;right:0;top:42px;bottom:18px;width:9px;border-radius:4px 0 0 4px;background:linear-gradient(90deg,var(--h3),var(--h5));box-shadow:0 0 26px 4px var(--h3)}
  .g-fabrik .lauf{position:absolute;inset:0 0 30px}
  .g-fabrik .lauf i{position:absolute;left:0;bottom:0;width:48px;height:58px;color:#140806;font:800 24px/36px var(--display);font-style:normal;text-align:center;will-change:transform}
  .g-fabrik .lauf i::before,.g-fabrik .lauf i::after{content:"";position:absolute;inset:0;border-radius:9px;clip-path:polygon(13% 0,87% 0,100% 88%,97% 100%,3% 100%,0 88%)}
  .g-fabrik .lauf i::before{background:linear-gradient(#ffffff80 0 1px,transparent 1px) 50% 0/72% 100% no-repeat,linear-gradient(170deg,var(--h4),var(--h3) 60%) 50% 0/76% 38px no-repeat,linear-gradient(var(--h3) 30%,var(--h4) 65%,var(--h5))}
  .g-fabrik .lauf i::after{opacity:var(--k,0);background:linear-gradient(#ffffff50 0 1px,transparent 1px) 50% 0/72% 100% no-repeat,linear-gradient(170deg,#454248,#262428 70%) 50% 0/76% 38px no-repeat,linear-gradient(#2a272c 40%,#19171b 70%,#0d0c0e)}
  .g-fabrik .lauf i span{position:relative;z-index:1}.g-fabrik .lauf i.aus{color:var(--ink)}
  .g-fabrik .halle{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.080fr);gap:clamp(24px,4vw,64px);position:relative}
  .g-fabrik .werk{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:14px 0}
  .g-fabrik .stand b{display:block;font:900 clamp(60px,6.200vw,88px)/.9 var(--display);color:var(--weiss,var(--ink));font-variant-numeric:tabular-nums;white-space:nowrap;margin-bottom:7px}
  .g-fabrik .stand span{color:var(--mute)}
  .g-fabrik .boost{height:22px;visibility:hidden}.g-fabrik .boost.an{visibility:visible}
  .g-fabrik .boost em{font-style:normal;font-weight:600;font-size:15px;color:var(--acc);font-variant-numeric:tabular-nums}
  .g-fabrik .platz{position:relative;width:100%;display:grid;min-height:220px;flex:1;max-height:244px}
  .g-fabrik .kappe{position:relative;width:100%;height:100%;border:0;padding:0;background:none;color:var(--ink);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .g-fabrik .kappe .nx-cv{-webkit-mask:radial-gradient(closest-side,#000 74%,transparent);mask:radial-gradient(closest-side,#000 74%,transparent)}
  .g-fabrik .kappe b{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .g-fabrik .kappe small{position:absolute;right:8px;bottom:8px;font:800 26px/1 var(--display);color:var(--acc);white-space:nowrap;pointer-events:none}
  .g-fabrik .flug{position:absolute;z-index:3;pointer-events:none;font:800 26px/1 var(--display);color:var(--weiss);white-space:nowrap;transform:translate(-50%,-50%);animation:fabrikflug .7s ease-out forwards}
  .g-fabrik .flug.wort{color:var(--acc);font-size:34px}
  @keyframes fabrikflug{to{transform:translate(-50%,-64px);opacity:0}}
  .g-fabrik .goldtaste{position:absolute;z-index:4;width:64px;height:60px;border:0;outline:3px solid var(--weiss);outline-offset:5px;padding:0;border-radius:12px;background:linear-gradient(170deg,#fff,var(--h5));box-shadow:0 8px 0 var(--h4),0 8px 34px 8px var(--h3)}
  .g-fabrik .wortfeld{position:relative;width:100%;border-radius:10px;padding:10px 16px 12px;cursor:text;background:#0a090a;box-shadow:inset 0 2px 5px #000,0 1px 0 #ffffff17}
  .g-fabrik .wortfeld.an{box-shadow:inset 0 2px 5px #000,0 0 0 2px color-mix(in srgb,var(--h3),transparent 30%)}
  .g-fabrik .wort{font:400 31px/1.35 var(--mono);white-space:nowrap}
  .g-fabrik .wort i{font-style:normal;color:var(--mute)}.g-fabrik .wort i.ok{color:var(--acc);padding:0;margin:0}
  .g-fabrik .wort i.jetzt{color:var(--ink);box-shadow:-2px 0 0 var(--ink)}.g-fabrik .wort i.falsch{color:var(--err);text-decoration:line-through}
  .g-fabrik .wortfeld p{margin:3px 0 0;font-size:14px;color:var(--mute)}
  .g-fabrik .fserie{font-size:15px;color:var(--mute);min-height:23px}
  .g-fabrik .laden{padding:14px 0 20px;display:flex;flex-direction:column;gap:8px}
  .g-fabrik .fwahl{display:flex;gap:2px;padding:3px 4px 6px;border-radius:10px;background:#0a090a99;box-shadow:inset 0 1px 3px #000,inset 0 0 0 1px #ffffff0a;align-self:flex-start}
  .g-fabrik .fwahl button{position:relative;border:0;border-radius:7px;background:none;min-height:44px;min-width:44px;padding:4px 10px;color:var(--mute);font-weight:500;font-size:15px}
  .g-fabrik .fwahl button:hover{color:var(--weiss,var(--ink))}.g-fabrik .fwahl button[aria-pressed=true]{color:var(--weiss);font-weight:600;background:linear-gradient(170deg,#3d393e,#2a272b);box-shadow:inset 0 1px 0 #ffffff2e,0 3px 0 #0b0a0b}
  .g-fabrik .fwahl em{font-style:normal;font-weight:600;font-size:13px;color:var(--acc);margin-left:6px;font-variant-numeric:tabular-nums}
  .g-fabrik .fkopf{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;color:var(--mute);padding-bottom:4px}
  .g-fabrik .fkopf .fwahl{flex:none;margin:0}
  .g-fabrik .fkopf b{color:var(--ink);font:800 26px/1 var(--display);margin-right:6px;font-variant-numeric:tabular-nums}
  .g-fabrik .liste{display:grid;align-content:start;gap:11px}
  .g-fabrik .ware{position:relative;display:grid;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:2px 14px;width:100%;min-height:62px;border:0;border-radius:9px;padding:8px 16px 10px 14px;text-align:left;color:var(--ink);background:linear-gradient(170deg,#38353a,#262428 55%,#201e22);box-shadow:inset 0 1px 0 #ffffff2e,0 6px 0 #121113,0 10px 16px #0009;user-select:none;-webkit-user-select:none;transition:transform .05s,box-shadow .05s}
  .g-fabrik .ware svg{width:30px;height:30px;stroke-width:1.4;color:var(--acc)}
  .g-fabrik .ware strong{display:block;font:800 21px/1.150 var(--display)}
  .g-fabrik .ware strong em{font-style:normal;color:var(--acc);font-variant-numeric:tabular-nums;white-space:nowrap}
  .g-fabrik .ware small{display:block;font-size:13px;line-height:1.350;color:#aaa39b;font-variant-numeric:tabular-nums}
  .g-fabrik .ware .preis{text-align:right;white-space:nowrap;font:800 21px/1.1 var(--display);color:var(--acc);font-variant-numeric:tabular-nums}
  .g-fabrik .ware .preis i{font-style:normal;display:block;font:500 13px/1.3 var(--ui);color:var(--ink)}
  .g-fabrik .ware:not(:disabled):hover{background:linear-gradient(170deg,#454147,#302d32 55%,#29272b)}.g-fabrik .ware:not(:disabled):active{transform:translateY(4px);box-shadow:inset 0 1px 0 #ffffff1f,0 2px 0 #121113}
  .g-fabrik .ware:disabled{cursor:default;opacity:1;background:#161517;transform:translateY(4px);box-shadow:inset 0 1px 0 #ffffff12,0 2px 0 #0b0a0b}.g-fabrik .ware:disabled :is(strong,svg,.preis,.preis i){color:var(--mute)}
  .g-fabrik .ware .anteil{position:absolute;left:14px;bottom:4px;height:3px;border-radius:2px;width:calc(100% - 28px);transform-origin:left;transform:scaleX(0);transition:transform .2s}
  .g-fabrik .leer{color:var(--mute);font-size:15px;padding:10px 0}
  .g-fabrik .fneu{display:grid;gap:14px;justify-items:start;padding-top:8px}
  .g-fabrik .fneu .fzwei{display:flex;gap:40px;width:100%}
  .g-fabrik .fneu .fzwei div{font-size:14px;color:var(--mute)}.g-fabrik .fneu .fzwei b{display:block;font:900 54px/1 var(--display);color:var(--ink);font-variant-numeric:tabular-nums}
  .g-fabrik .weg{width:100%;height:12px;border-radius:4px;background:#0d0c0e;box-shadow:0 0 0 3px #0a090a,0 0 0 4px #ffffff14;overflow:hidden}
  .g-fabrik .weg i{display:block;height:100%;width:0;background:linear-gradient(var(--h4),var(--h3))}
  .g-fabrik [hidden]{display:none!important}
  @media(max-width:760px){
  .g-fabrik .halle{grid-template-columns:minmax(0,1fr);gap:0}
  .g-fabrik .szene{height:104px}.g-fabrik .presse{width:64px}.g-fabrik .werk{padding:14px 0 12px;gap:10px}.g-fabrik .platz{min-height:230px}}`);

  CK.game({
    id: 'fabrik', key: 'G', name: T('Werk', 'Works'), group: 'click', tags: ['idle'], desc: T('Tasten herstellen, Maschinen kaufen', 'Make keys, buy machines'),
    how: T('Klick auf die große Taste und schreib die Wörter ab, beides stellt Tasten her. Kauf davon Maschinen, die von allein weiterarbeiten, auch wenn du weg bist.', 'Click the big key and type the words, both make keys. Spend them on machines that keep working on their own, even while you are away.'),
    icon: '<path d="M6 32h36M6 40h36M8 18h10v10H8zM22 18h10v10H22zM36 18h6v10h-6zM12 36h.01M24 36h.01M36 36h.01M6 10h16"/>',
    mount(ctx) {
      let d = ctx.data; if (typeof d !== 'object' || Array.isArray(d)) d = CK.S.data.fabrik = {};
      heal(d);
      ctx.el.innerHTML = `
      <div class="szene" aria-hidden="true"><div class="bahn"></div><div class="lauf"></div><div class="presse"></div></div>
      <div class="halle"><div class="werk">
        <div class="stand"><b data-k>0</b><span data-r></span><div class="boost"><em></em></div></div>
        <div class="platz"><button class="kappe" aria-label="${T('Taste herstellen', 'Make a key')}"><b></b><small></small></button></div>
        <div class="wortfeld"><div class="wort"></div><p data-hin></p></div>
        <div class="fserie"></div>
      </div><div class="laden">
        <div class="fwahl" role="group" aria-label="${T('Laden', 'Shop')}"><button data-tab="mach">${T('Maschinen', 'Machines')}<em hidden></em></button><button data-tab="ups">Upgrades<em hidden></em></button><button data-tab="neu">${T('Neustart', 'Restart')}<em hidden></em></button></div>
        <div data-seite="mach" class="liste"><div class="fkopf"><div><b data-k></b>${T('Tasten', 'keys')}</div><div class="fwahl" role="group" aria-label="${T('Kaufmenge', 'Buy amount')}"><button data-qty="1">1</button><button data-qty="10">10</button><button data-qty="max">Max</button></div></div></div>
        <div data-seite="ups" class="liste"><div class="fkopf"><div><b data-k></b>${T('Tasten', 'keys')}</div><span data-gek></span></div><p class="leer">${T('Gerade gibt es nichts Neues. Stell mehr Tasten her oder kauf 10 Maschinen einer Sorte.', 'Nothing new right now. Make more keys or buy 10 machines of one kind.')}</p></div>
        <div data-seite="neu" class="fneu"><p>${T(`Du schließt das Werk und fängst neu an. Tasten, Maschinen und Upgrades sind weg, dafür bekommst du Kerne. Jeder bringt dauerhaft +${num(PER_GOLD * 100)} % Produktion.`, `You close the works and start over. Keys, machines and upgrades are gone, but you get cores. Each one permanently adds +${num(PER_GOLD * 100)} % production.`)}</p>
          <div class="fzwei"><div><b data-gold></b><span data-bonus></span></div><div><b data-plus></b>${T('bekommst du jetzt', 'you get now')}</div></div><div class="weg"><i></i></div><p class="mute" data-ziel></p><button class="btn go" data-neu>${T('Neues Werk eröffnen', 'Open new works')}</button><p class="mute" data-gesamt></p></div>
      </div></div>`;
      const q = s => $(s, ctx.el), all = s => [...ctx.el.querySelectorAll(s)];
      const set = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
      const cls = (e, c, on) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
      const werk = q('.werk'), platz = q('.platz'), kappe = q('.kappe'), wort = q('.wort'), feld = q('.wortfeld'), N = CK.neu, F = N.funken(ctx);
      // Die große Taste: Zustand ändern die Eingaben, gemalt wird im nächsten Bild und nur, solange sich etwas bewegt
      let gl = 0, druck = 0, unten = false, leg = '';
      const male = (V, dt) => {
        const g = V.g, h = Math.min(V.ph * .62, V.pw * .52), w = h * 1.14, X = V.pw / 2, Y = V.ph * .58; druck += ((unten ? 1 : 0) - druck) * (dt ? Math.min(1, dt / (unten ? 14 : 34)) : 0); if (!unten && druck < .01) druck = 0; gl = Math.max(0, gl - dt / 1500); const k = Math.min(1, gl * 1.15);
        V.leer(); V.los(); CK.stoff.schein(g, X, Y, h * 1.7, .16 + k * .6); N.kappe(g, X, Y, w, h, { d: V.d, heiss: k, druck, text: leg, schrift: .62 }); F.step(dt / 1000); F.draw(V); return unten || druck > 0 || gl > 0;
      };
      const Z = N.tisch(ctx, kappe, male), glueh = (k, n = 0) => { gl = Math.min(1, gl + k); const V = Z.V; if (n) F.add(V.pw / 2, V.ph * .4, n, '', { v: 380, t: .7, a0: -Math.PI, a1: 0 }); Z.weck(); };
      const E = { k: all('[data-k]'), r: q('[data-r]'), boost: q('.boost'), boostT: q('.boost em'), leg: q('.kappe b'), val: q('.kappe small'), hin: q('[data-hin]'), serie: q('.fserie'), gek: q('[data-gek]'), leer: q('.leer'), gold: q('[data-gold]'), bonus: q('[data-bonus]'), plus: q('[data-plus]'), weg: q('.weg i'), ziel: q('[data-ziel]'), neu: q('[data-neu]'), ges: q('[data-gesamt]') };

      /* ---------- Rechnen ---------- */
      let combo = 0, typing = false, touch = false, typer, r = rate(d);
      const hitze = () => glueh(.3 + Math.min(.4, combo * .05), 14 + combo);
      const boosted = () => Date.now() < d.until ? BUFF : 1;
      const add = v => { d.keys += v; d.run += v; d.total += v; };
      const offline = ms => { const v = r * Math.min(ms, AWAY_MAX) / 1000 * .5; add(v); if (ms >= 60000 && v >= 1) CK.toast(T(`Während du weg warst, kamen ${big(v)} Tasten dazu.`, `While you were away you gained ${big(v)} keys.`)); };
      // d.t ist die einzige Uhr: jede Sekunde wird genau einmal abgerechnet, voll im Spiel (auch im Hintergrund-Tab), halb nach einer Pause.
      const tick = away => {
        const now = Date.now(), t0 = d.t, ms = now - t0; d.t = now; if (d.until > now + BUFF_MS) d.until = now + BUFF_MS; if (ms <= 0) return; // Uhr zurückgestellt: Bonus nicht verlängern
        if (away === true || ms > AWAY) return offline(ms);
        add(r * (ms + (BUFF - 1) * Math.max(0, Math.min(now, d.until) - t0)) / 1000);
      };
      const save = () => { ctx.save(); CK.checkAch(); };

      /* ---------- Fließband ---------- */
      const lauf = q('.lauf'), band = q('.bahn'), caps = []; let width = lauf.clientWidth, queue = 0, off = 0, since = 1e9;
      const level = () => r <= 0 ? 0 : Math.min(1, .12 + Math.log10(1 + r) / 7);
      // Tasten kommen links heiß heraus und kühlen auf dem Weg nach rechts ab
      const kuehl = c => { const f = Math.min(1, Math.max(0, c.x / Math.max(1, width * .7))), s = Math.round(f * 24); if (s === c.s) return; c.s = s; c.e.style.setProperty('--k', Math.min(1, s / 20)); c.e.classList.toggle('aus', s >= 11); };
      const cap = x => { const e = h(`<i><span>${pick([...'ASDFGHJKLQWERTZ'])}</span></i>`); e.style.transform = `translateX(${x}px)`; lauf.append(e); const c = { e, x }; caps.push(c); kuehl(c); };
      const still = () => { const n = r <= 0 ? 0 : Math.max(1, Math.round(level() * width / 60)); if (caps.length === n) return; caps.splice(0).forEach(c => c.e.remove()); for (let i = 0; i < n; i++) cap((i + .5) * width / n - 24); };
      if (!ctx.reduced) ctx.frame(dt => {
        const l = level(), v = (l || caps.length || queue ? 45 + 75 * l : 0) * dt / 1000; if (!v) return;
        off = (off + v) % 44; band.style.transform = `translateX(${off}px)`; since += v;
        for (let i = caps.length - 1; i >= 0; i--) { const c = caps[i]; c.x += v; if (c.x > width) { c.e.remove(); caps.splice(i, 1); } else { c.e.style.transform = `translateX(${c.x}px)`; kuehl(c); } }
        if (since >= 58 && queue || l && since >= 58 + 240 * (1 - l) ** 2) { queue = Math.max(0, queue - 1); since = 0; cap(q('.presse').clientWidth - 48); }
      });
      else ctx.every(still, 500);
      if (!ctx.reduced && r > 0) for (let x = width - 50, g = 58 + 240 * (1 - level()) ** 2; x > 70; x -= g) cap(x); // Band läuft beim Öffnen schon
      ctx.on(window, 'resize', () => { width = lauf.clientWidth; });

      /* ---------- Klicken ---------- */
      let press = 0;
      const down = () => { unten = true; druck = Math.max(druck, .7); Z.weck(); const me = ++press; ctx.after(() => { if (me === press) unten = false; }, 80); };
      const fly = (t, x, y, c = '') => { if (ctx.reduced || werk.querySelectorAll('.flug').length > 16) return; const e = h(`<span class="flug ${c}"></span>`); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; werk.append(e); ctx.after(() => e.remove(), 900); };
      const mid = e => { const a = werk.getBoundingClientRect(), b = e.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
      const tap = (x, y) => { const v = klick(d) * boosted(); add(v); queue = Math.min(3, queue + 1); ctx.sound('click'); down(); fly('+' + small(v), x, y); paint(); };
      ctx.on(kappe, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; const b = werk.getBoundingClientRect(); tap(e.clientX - b.left + (Math.random() < .5 ? -1 : 1) * (80 + Math.random() * 40), e.clientY - b.top - 24); glueh(.13); });
      ctx.on(kappe, 'keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
      ctx.on(kappe, 'click', e => { if (e.detail === 0) { tap(...mid(kappe)); hitze(); } });

      /* ---------- Tippen ---------- */
      let word = '', pos = 0, bad = false, wrong = false;
      const next = () => { let w; do w = pick(WORDS); while (w === word); word = w; pos = 0; bad = wrong = false; };
      const drawWord = () => { wort.innerHTML = [...word].map((c, i) => `<i class="${i < pos ? 'ok' : i === pos ? (wrong ? 'falsch' : 'jetzt') : ''}">${c}</i>`).join(''); leg = word[pos] === 'ß' ? 'ß' : word[pos].toUpperCase(); set(E.leg, leg); Z.weck(); };
      const char = c => {
        if (!c.trim()) return;
        if (c.toLowerCase() !== word[pos]) { if (!wrong) ctx.sound('error'); bad = wrong = true; combo = 0; drawWord(); paint(); return; }
        pos++; wrong = false; down();
        if (pos < word.length) { ctx.sound('key'); return drawWord(); }
        const v = word.length * tipp(d) * (1 + serie(combo)) * boosted(); add(v); combo = bad ? 0 : combo + 1; queue = 3; hitze(); ctx.sound('combo', Math.min(14, combo + 1));
        const [x, y] = mid(feld); fly('+' + small(v), Math.min(werk.clientWidth - 60, x + 60), y - 40, 'wort'); next(); drawWord(); paint();
      };
      next(); drawWord();
      const hint = () => set(E.hin, typing ? T(`${big(word.length * tipp(d) * (1 + serie(combo)) * boosted())} Tasten für dieses Wort`, `${big(word.length * tipp(d) * (1 + serie(combo)) * boosted())} keys for this word`) : touch ? T('Hier antippen und abschreiben', 'Tap here and type') : T('Schreib los', 'Start typing'));
      typer = ctx.typer({ char, blur: b => { typing = !b; cls(feld, 'an', typing); hint(); } });
      feld.append(typer.input); // im Wortfeld, damit das Handy beim Schreiben dorthin scrollt und Tab danach zum Laden führt
      touch = matchMedia('(pointer:coarse)').matches; if (touch) ctx.after(() => typer.input.blur(), 0); // Handytastatur erst auf Wunsch
      // Maus und Finger nehmen dem Wortfeld nie den Fokus, so lösen Leertaste und Enter keinen Kauf aus.
      ctx.on(ctx.el, 'pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
      ctx.on(ctx.el, 'mousedown', e => e.preventDefault());
      ctx.on(feld, 'click', () => typer.focus()); // öffnet die Handytastatur
      const refocus = e => { if (!touch || typing || e.detail === 0) typer.focus(); };

      /* ---------- Heiße Taste ---------- */
      let gold = null;
      const plan = () => ctx.after(show, rnd(60, 150) * 1000);
      const hide = () => { if (gold) { gold.remove(); gold = null; plan(); } };
      const show = () => {
        if (document.hidden) return ctx.after(show, 5000);
        gold = h(`<button class="goldtaste" aria-label="${T('Heiße Taste', 'Hot key')}"></button>`);
        const me = gold;
        gold.style[pick(['left', 'right'])] = rnd(10, 90) + 'px'; gold.style.top = rnd(10, 100) + 'px'; platz.append(gold);
        gold.onclick = e => {
          if (gold !== me) return; const [x, y] = mid(me); glueh(1, 60); hide(); refocus(e); ctx.sound('win');
          if (Math.random() < .5) { d.until = Date.now() + BUFF_MS; fly(T(`${BUFF}-fach`, `×${BUFF}`), x, y, 'wort'); CK.toast(T(`Heiße Taste: ${BUFF_MS / 1000} Sekunden lang alles ${BUFF}-fach`, `Hot key: everything ×${BUFF} for ${BUFF_MS / 1000} seconds`)); }
          else { const v = Math.max(25 * klick(d), r * 90); add(v); fly('+' + big(v), x, y, 'wort'); CK.toast(T(`Heiße Taste: ${big(v)} Tasten auf einen Schlag`, `Hot key: ${big(v)} keys at once`)); }
          paint();
        };
        ctx.after(() => { if (gold === me) hide(); }, GOLD_MS);
      };
      plan();

      /* ---------- Laden ---------- */
      const seen = i => i === 0 || d.n[i] > 0 || d.run >= MACH[i][1] * .4;
      const mach = MACH.map(([name], i) => {
        const e = h(`<button class="ware">${svg(ICONS[i])}<span><strong>${name} <em></em></strong><small></small></span><span class="preis"><i></i><span></span></span><span class="anteil"></span></button>`); q('[data-seite=mach]').append(e);
        ctx.on(e, 'click', ev => { tick(); const k = d.qty === 'max' ? maxBuy(d, i) : Math.min(d.qty, MAXN - d.n[i]), p = price(d, i, k); if (k > 0 && d.keys >= p) { d.keys -= p; d.n[i] += k; bought(); } refocus(ev); });
        return { e, a: $('.anteil', e), n: $('em', e), s: $('small', e), k: $('.preis i', e), p: $('.preis span', e) };
      });
      const more = h('<p class="leer"></p>'); q('[data-seite=mach]').append(more);
      const ups = UPS.map(u => {
        const e = h(`<button class="ware">${svg(u.i !== undefined ? ICONS[u.i] : u.art[0] === 'k' ? ICONS[0] : '<rect x="2" y="6" width="20" height="13" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 15h10"/>')}<span><strong>${u.name}</strong><small>${effect(u)}</small></span><span class="preis">${big(u.cost, true)}</span></button>`); q('[data-seite=ups]').append(e);
        ctx.on(e, 'click', ev => { tick(); if (!d.up[u.id] && d.keys >= u.cost) { d.keys -= u.cost; d.up[u.id] = 1; bought(); } refocus(ev); });
        return { e, u, ready: () => !d.up[u.id] && (u.min ? d.n[u.i] >= u.min : d.run >= u.cost * .5) };
      });
      const bought = () => { r = rate(d); ctx.sound('unlock'); paint(); save(); };
      const seiten = all('[data-seite]'), tabs = all('[data-tab]'), qtys = all('[data-qty]');
      const open = t => { seiten.forEach(s => s.hidden = s.dataset.seite !== t); tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === t)); };
      const setQty = v => { d.qty = v; qtys.forEach(b => b.setAttribute('aria-pressed', b.dataset.qty === String(v))); };
      tabs.forEach(b => ctx.on(b, 'click', e => { open(b.dataset.tab); paint(); if (e.detail) refocus(e); }));
      qtys.forEach(b => ctx.on(b, 'click', e => { setQty(b.dataset.qty === 'max' ? 'max' : +b.dataset.qty); paint(); if (e.detail) refocus(e); }));
      open('mach'); setQty(d.qty);

      /* ---------- Neustart ---------- */
      let armed = 0;
      const disarm = () => { armed = 0; paint(); };
      ctx.on(E.neu, 'click', e => {
        tick(); const g = goldFor(d.run); if (!g) return;
        if (!armed) { const me = armed = performance.now(); ctx.after(() => { if (armed === me) disarm(); }, 6000); paint(); return; }
        if (performance.now() - armed < 400) return; // Doppelklick zählt nicht als Bestätigung
        d.gold += g; d.keys = d.run = d.until = 0; d.n = MACH.map(() => 0); d.up = {}; combo = 0; armed = 0; r = 0; hideGold();
        caps.splice(0).forEach(c => c.e.remove()); open('mach'); setQty(1); ctx.sound('erupt', .8); glueh(1, 80); CK.toast(T(`Neues Werk eröffnet, ${big(g)} Kerne dazu.`, `New works opened, ${big(g)} cores added.`)); paint(); save(); refocus(e);
      });
      const hideGold = () => { if (gold) hide(); };

      /* ---------- Anzeige: nur Texte und Zustände, nie neue Knöpfe ---------- */
      const badge = (i, n) => { const e = $('em', tabs[i]); e.hidden = !n; set(e, String(n)); };
      const paint = () => {
        const b = boosted(), k = big(d.keys), rr = r * b, g = goldFor(d.run);
        E.k.forEach(e => set(e, k)); set(E.r, r ? T(`Tasten, ${small(rr)} pro Sekunde`, `Keys, ${small(rr)} per second`) : T('Tasten', 'Keys'));
        cls(E.boost, 'an', b > 1); if (b > 1) set(E.boostT, T(`Alles ${BUFF}-fach, noch ${Math.ceil((d.until - Date.now()) / 1000)} s`, `Everything ×${BUFF}, ${Math.ceil((d.until - Date.now()) / 1000)} s left`));
        set(E.val, '+' + small(klick(d) * b)); hint();
        set(E.serie, combo ? T(`Serie ${combo}, nächstes Wort +${num(serie(combo) * 100)} %`, `Streak ${combo}, next word +${num(serie(combo) * 100)} %`) : T('Wörter ohne Fehler geben Serienbonus', 'Words without mistakes give a streak bonus'));
        let hid = -1;
        mach.forEach((m, i) => {
          const on = seen(i); m.e.hidden = !on; if (!on) { if (hid < 0) hid = i; return; }
          const c = d.n[i], can = d.qty === 'max' ? maxBuy(d, i) : 0, want = d.qty === 'max' ? Math.max(1, can) : Math.max(1, Math.min(d.qty, MAXN - c)), p = price(d, i, want);
          set(m.n, c ? '× ' + num(c) : ''); set(m.s, c ? T(`${small(c * each(d, i) * b)}/s, ${num(c * each(d, i) / r * 100)} % Anteil`, `${small(c * each(d, i) * b)}/s, ${num(c * each(d, i) / r * 100)} % share`) : T(`${small(each(d, i) * b)}/s pro Stück`, `${small(each(d, i) * b)}/s each`));
          const teil = r && c ? c * each(d, i) / r : 0, st = Math.round(teil * 50); if (m.st !== st) { m.st = st; m.a.style.transform = `scaleX(${teil.toFixed(3)})`; m.a.style.background = CK.heat(.15 + .85 * teil); } // Strich unter der Zeile: Anteil am Ertrag
          const voll = c >= MAXN; set(m.k, voll ? T('Höchstzahl', 'Maximum') : T(`${num(want)} kaufen`, `Buy ${num(want)}`)); set(m.p, voll ? '–' : big(p, true)); m.e.disabled = d.keys < p || c >= MAXN;
        });
        more.hidden = hid < 0; if (hid >= 0) set(more, T(`Nächste Maschine ab ${big(MACH[hid][1] * .4)} hergestellten Tasten`, `Next machine at ${big(MACH[hid][1] * .4)} keys made`));
        let any = 0, can = 0, got = 0;
        ups.forEach(x => { const on = x.ready(); x.e.hidden = !on; if (d.up[x.u.id]) got++; if (on) { any++; const ok = d.keys >= x.u.cost; x.e.disabled = !ok; if (ok) can++; } });
        E.leer.hidden = any > 0; if (got === UPS.length) set(E.leer, T('Du hast alle Upgrades gekauft.', 'You have bought every upgrade.')); else set(E.leer, T('Gerade gibt es nichts Neues. Stell mehr Tasten her oder kauf 10 Maschinen einer Sorte.', 'Nothing new right now. Make more keys or buy 10 machines of one kind.'));
        set(E.gek, T(`${got} von ${UPS.length} gekauft`, `${got} of ${UPS.length} bought`)); badge(1, can); badge(2, g ? '+' + (g > 999 ? '999' : g) : 0);
        set(E.gold, big(d.gold)); set(E.bonus, T(`Kerne, +${big(d.gold * PER_GOLD * 100)} %`, `cores, +${big(d.gold * PER_GOLD * 100)} %`)); set(E.plus, '+' + big(g));
        const from = g ? GOAL * (g / 10) ** 3 : 0, to = g ? GOAL * ((g + 1) / 10) ** 3 : GOAL;
        E.weg.style.width = Math.max(0, Math.min(100, (d.run - from) / (to - from) * 100)).toFixed(1) + '%';
        set(E.ziel, g ? T(`Nächster Kern bei ${big(to, true)} Tasten in diesem Werk (jetzt ${big(d.run)})`, `Next core at ${big(to, true)} keys in these works (now ${big(d.run)})`) : T(`Ab ${big(GOAL)} Tasten in diesem Werk, jetzt ${big(d.run)}`, `From ${big(GOAL)} keys in these works, now ${big(d.run)}`));
        E.neu.disabled = !g; set(E.neu, armed ? T('Wirklich? Nochmal drücken', 'Sure? Press again') : T('Neues Werk eröffnen', 'Open new works')); set(E.ges, T(`Insgesamt hergestellt: ${big(d.total)}`, `Made in total: ${big(d.total)}`));
      };

      ctx.on(ctx.el, 'sync', () => { heal(d); r = rate(d); setQty(d.qty); armed = 0; paint(); }); // Stand kam aus einem anderen Tab
      tick(true); paint(); if (ctx.reduced) still();
      ctx.every(() => { tick(); paint(); }, 100);
      const auto = () => { CK.autosave(); CK.checkAch(); };
      ctx.every(auto, 10000);
      const leave = () => { tick(); auto(); };
      ctx.on(window, 'pagehide', leave); ctx.on(document, 'visibilitychange', () => { tick(); if (document.hidden) auto(); else paint(); });
      ctx.clean(leave);
    }
  });
}
