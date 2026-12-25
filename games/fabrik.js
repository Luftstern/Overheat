/* Werk: Idle-Spiel mit Klicken und Tippen. Spielstand in ctx.data:
   keys (Guthaben), run (dieser Durchlauf), total (jemals), n[] (Maschinen), up{} (Upgrades), gold (Kerne), t (Stand der Abrechnung), until (Ende von x7) */
{
  const { T, h, num, $, rnd, pick } = CK;

  // Zahlen: Balancing
  const GROW = 1.15, GOAL = 1e6, PER_GOLD = .05, MAXN = 4000;
  const MACH = [ // Name, Grundpreis, Tasten pro Sekunde
    [T('Handpresse', 'Hand Press'), 15, .1], [T('Förderband', 'Conveyor'), 110, .5], [T('Kappenpresse', 'Keycap Press'), 1200, 3.6], [T('Generator', 'Generator'), 13000, 25],
    [T('Makro-Automat', 'Macro Unit'), 150000, 180], [T('Leertastenstraße', 'Spacebar Line'), 2e6, 1400], [T('Montagehalle', 'Assembly Hall'), 3e7, 12000], [T('Reaktor', 'Reactor'), 5e8, 1.1e5]];
  const UPS = [ // id, Name, Preis, Art, Wert, Maschine, nötige Anzahl
    ['k1', T('Fester Fingerdruck', 'Firm Finger'), 100, 'klick', 2], ['k2', T('Doppelschalter', 'Double Switch'), 2500, 'klick', 3], ['k3', T('Klick mit Echo', 'Echo Click'), 60000, 'klickp', .02],
    ['t1', T('Zehn-Finger-Kurs', 'Touch-Typing Course'), 250, 'tipp', 2], ['t2', T('Handballenauflage', 'Wrist Rest'), 5000, 'tipp', 3], ['t3', T('Blindschrift', 'Eyes Closed'), 120000, 'tippp', .06],
    ...[T('Lockere Gelenke', 'Loose Joints'), T('Doppeltes Band', 'Double Belt'), T('Zweite Gussform', 'Second Mould'), T('Stärkere Kabel', 'Stronger Cables'), T('Makros in Makros', 'Macros in Macros'), T('Zweite Schicht', 'Second Shift'), T('Zweites Tor', 'Second Gate'), T('Zweiter Kreislauf', 'Second Circuit')].map((name, i) => ['a' + i, name, MACH[i][1] * 12, 'mach', 2, i, 10]),
    ...[T('Längerer Hebel', 'Longer Lever'), T('Breitere Rollen', 'Wider Rollers'), T('Hydraulik', 'Hydraulics'), T('Größerer Speicher', 'Larger Storage'), T('Schnellere Taktung', 'Faster Timing'), T('Längeres Band', 'Longer Belt'), T('Größere Halle', 'Larger Hall'), T('Größerer Kern', 'Larger Core')].map((name, i) => ['b' + i, name, MACH[i][1] * 100, 'mach', 2, i, 25]),
    ...[T('Pressen im Verbund', 'Linked Presses'), T('Band ohne Pause', 'Non-Stop Belt'), T('Presse ohne Pause', 'Non-Stop Press'), T('Volle Spannung', 'Full Voltage'), T('Selbstlernend', 'Self-Learning'), T('Vierte Straße', 'Fourth Line'), T('Montage im Verbund', 'Linked Assembly'), T('Volllast', 'Full Load')].map((name, i) => ['c' + i, name, MACH[i][1] * 2000, 'mach', 2, i, 50])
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

  const dauer = s => { const [v, e] = s < 60 ? [s, 's'] : s < 3600 ? [s / 60, 'min'] : s < 86400 ? [s / 3600, T('Std.', 'h')] : [s / 86400, T('Tage', 'days')]; return v > 999 ? T('sehr lange', 'very long') : `${num(Math.max(1, Math.ceil(v)))} ${Math.ceil(v) === 1 && e === 'Tage' ? 'Tag' : Math.ceil(v) === 1 && e === 'days' ? 'day' : e}`; };
  const STUFEN = [10, 25, 50]; // Stückzahlen, die ein Upgrade freigeben (min in UPS)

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

  const effect = u => ({ klick: T(`Klicks bringen ${u.v}-mal so viel`, `Clicks give ${u.v} times as much`), tipp: T(`Wörter bringen ${u.v}-mal so viel`, `Words give ${u.v} times as much`), klickp: T(`Jeder Klick bringt dazu ${num(u.v * 100)} % vom Ertrag pro Sekunde`, `Each click also gives ${num(u.v * 100)} % of your output per second`), tippp: T(`Jeder Buchstabe bringt dazu ${num(u.v * 100)} % vom Ertrag pro Sekunde`, `Each letter also gives ${num(u.v * 100)} % of your output per second`), mach: u.i === undefined ? '' : T(`${MACH[u.i][0]}: doppelter Ertrag`, `${MACH[u.i][0]}: double output`) })[u.art];

  CK.css(`
  .g-fabrik .halle{flex:1;display:grid;grid-template-columns:minmax(260px,400px) minmax(0,1fr);gap:clamp(24px,3.4vw,56px);align-items:start}
  .g-fabrik .werk{position:relative;display:flex;flex-direction:column;gap:12px;padding:4px 0 14px}
  .g-fabrik .stand b{display:block;font:italic 900 clamp(48px,5vw,76px)/1 var(--ui);font-stretch:108%;letter-spacing:-.04em;font-variant-numeric:tabular-nums;white-space:nowrap}
  .g-fabrik .stand span{font:italic 700 18px/1.4 var(--ui)}
  .g-fabrik .boost{position:absolute;right:0;top:-6px;z-index:4;padding:8px 16px;background:var(--dunkel);color:#fff;font:italic 800 16px/1.2 var(--ui);font-variant-numeric:tabular-nums;transform:skewX(var(--s));visibility:hidden}.g-fabrik .boost.an{visibility:visible}
  .g-fabrik .platz{position:relative;display:grid;height:clamp(170px,31vh,300px);padding:0 14px 18px 24px}
  .g-fabrik .kappe{position:relative;isolation:isolate;border:0;padding:0;background:none;color:var(--acci);font:italic 900 clamp(120px,22vh,200px)/1 var(--ui);touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .g-fabrik .kappe::before,.g-fabrik .kappe::after{content:"";position:absolute;inset:0;z-index:-1;background:var(--acc);transform:skewX(var(--s))}.g-fabrik .kappe::before{z-index:-2;background:var(--dunkel);transform:translate(-14px,18px) skewX(var(--s))}
  .g-fabrik .kappe b{display:inline-block;font:inherit}.g-fabrik .kappe:is(.down,:active)::after{transform:translate(-11px,14px) skewX(var(--s))}.g-fabrik .kappe:is(.down,:active)>*{translate:-11px 14px}
  .g-fabrik .kappe small{position:absolute;right:26px;bottom:14px;font:italic 800 20px/1 var(--ui);white-space:nowrap}
  .g-fabrik .flug{position:absolute;z-index:3;pointer-events:none;font:italic 900 28px/1 var(--ui);color:var(--ink);white-space:nowrap;transform:translate(-50%,-50%);animation:fabrikflug .6s ease-out forwards}
  .g-fabrik .flug.wort{font-size:42px}
  @keyframes fabrikflug{to{transform:translate(-50%,-64px);opacity:0}}
  .g-fabrik .goldtaste{position:absolute;z-index:4;width:104px;height:64px;border:0;padding:0;background:var(--zwei);color:var(--bi);box-shadow:-6px 6px 0 var(--dunkel);transform:skewX(var(--s));font:italic 900 22px/1 var(--ui)}
  .g-fabrik .wortfeld{position:relative;margin-left:4px;padding:10px 20px 11px;background:var(--dunkel);color:#fff;cursor:text;transform:skewX(var(--s))}.g-fabrik .wortfeld>:not(input){transform:skewX(8deg)}
  .g-fabrik .wortfeld.an{box-shadow:inset 0 -5px 0 var(--acc)}
  .g-fabrik .wortfeld .wort{font:700 34px/1.4 var(--mono);white-space:nowrap}
  .g-fabrik .wort i{font-style:normal;color:#fff}.g-fabrik .wort i.ok{color:var(--fa-acc)}.g-fabrik{--fa-acc:var(--acc)}
  .g-fabrik .wort i.jetzt{background:var(--acc);color:var(--acci)}
  .g-fabrik .wort i.falsch{background:#fff;color:#120A08;text-decoration:line-through;text-decoration-thickness:3px}
  .g-fabrik .wortfeld p{font:italic 700 16px/1.35 var(--ui);color:#ffffffc9}.g-fabrik .fserie{font:italic 700 16px/1.35 var(--ui)}
  .g-fabrik .w::before{content:', '}.g-fabrik .ware .n s{font-size:16px;font-weight:700;text-decoration:none}
  .g-fabrik .fziel{position:relative;isolation:isolate;display:grid;gap:1px;margin-left:4px;padding:8px 20px 9px;font:italic 700 16px/1.35 var(--ui);font-variant-numeric:tabular-nums}.g-fabrik .fziel b{font-weight:900}
  .g-fabrik .fziel .weg{position:absolute;z-index:-1;inset:0;height:auto}.g-fabrik .fziel .weg i{background:var(--line)}
  .g-fabrik .laden{padding:4px 0 14px}
  .g-fabrik .oben{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 16px;min-height:44px}.g-fabrik .oben>.tabs button{font-size:20px;font-weight:800}
  .g-fabrik .oben em{font-style:inherit;font-weight:900;font-variant-numeric:tabular-nums;padding:2px 8px;background:var(--dunkel);color:#fff}
  .g-fabrik .menge{display:flex;align-items:center;font:italic 700 16px/1 var(--ui)}.g-fabrik .menge .tabs{margin:0 0 0 4px}
  .g-fabrik .haben{display:none}.g-fabrik .menge.aus{visibility:hidden}
  .g-fabrik :is(.fkopf,.ware){position:relative;display:grid;grid-template-columns:76px minmax(0,1fr) 104px 64px 164px;gap:0 14px;align-items:center;width:100%;border:0;background:none;text-align:left;font-variant-numeric:tabular-nums}
  .g-fabrik :is(.fkopf,.ware)>:nth-child(n+3){text-align:right;white-space:nowrap}
  .g-fabrik .fkopf{padding:8px 0 6px;font:italic 700 15px/1.2 var(--ui)}.g-fabrik :is(.fkopf,.ware)>.n{order:-1;text-align:center}
  /* Balken je Maschine: die gefüllte Länge ist ihr Anteil am Ertrag */
  .g-fabrik .ware{isolation:isolate;height:clamp(46px,6.5vh,64px);margin-bottom:5px;color:var(--ink);font:italic 700 18px/1.2 var(--ui);user-select:none;-webkit-user-select:none}
  .g-fabrik .ware::before,.g-fabrik .ware::after{content:"";position:absolute;z-index:-2;inset:0;background:var(--deep);transform:skewX(var(--s))}.g-fabrik .ware::after{z-index:-1;right:auto;width:calc(var(--a,0)*100%);background:var(--line);transition:width .25s var(--ease)}
  .g-fabrik .ware .n{font-size:30px;font-weight:900}.g-fabrik .ware strong{font-weight:900;font-size:21px}.g-fabrik .ware small{display:block;font:500 15px/1.3 var(--ui)}
  .g-fabrik .preis{position:relative;isolation:isolate;align-self:stretch;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 20px;font-weight:900;font-size:20px;color:var(--acci)}.g-fabrik .preis::before{content:"";position:absolute;z-index:-1;inset:0;background:var(--acc);transform:skewX(var(--s));transition:background .1s}
  .g-fabrik .preis>:last-child{margin-left:auto}.g-fabrik .preis i{font-style:inherit;font-weight:700;font-size:16px}
  .g-fabrik .ware:not(:disabled):hover .preis{color:var(--bi)}.g-fabrik .ware:not(:disabled):hover .preis::before{background:var(--zwei)}.g-fabrik .ware:not(:disabled):active .preis{translate:-3px 3px}
  .g-fabrik .ware:disabled{cursor:default}.g-fabrik .ware:disabled .preis{color:#ffffffc9}.g-fabrik .ware:disabled .preis::before{background:var(--dunkel)}
  .g-fabrik [data-seite=ups] :is(.fkopf,.ware){grid-template-columns:minmax(0,1fr) 164px;height:auto}.g-fabrik [data-seite=ups] .ware{min-height:60px}.g-fabrik [data-seite=ups] .ware>span:first-child{padding:6px 20px}.g-fabrik [data-seite=ups] .fkopf>:last-child{text-align:right}
  .g-fabrik .platzhalter{margin-top:0;grid-template-columns:minmax(0,1fr)!important}.g-fabrik .platzhalter span{padding-left:90px;font-size:16px}.g-fabrik .platzhalter::before{background:none;border:3px solid var(--deep)}.g-fabrik .platzhalter::after{content:none}
  .g-fabrik .leer{font:italic 700 17px/1.4 var(--ui);padding:8px 4px}
  .g-fabrik .fneu{display:grid;gap:18px;justify-items:start;padding-top:14px;max-width:66ch}.g-fabrik .fneu .facts b{font-size:54px}.g-fabrik .fneu .facts div{color:var(--ink);font:italic 700 17px/1.4 var(--ui)}
  .g-fabrik .weg{width:100%;height:26px;background:var(--deep);transform:skewX(var(--s));overflow:hidden}
  .g-fabrik .weg i{display:block;height:100%;width:0;background:var(--acc)}
  .g-fabrik .band{display:block;flex:none;width:calc(100% + 2*var(--pad));height:clamp(70px,11.5vh,124px);margin-inline:calc(var(--pad)*-1)}
  .play:has(.g-fabrik)>.foot{display:none}
  .g-fabrik [hidden]{display:none!important}
  @media(max-width:1080px) and (min-width:761px){.g-fabrik .halle{grid-template-columns:240px minmax(0,1fr);gap:24px}.g-fabrik .wortfeld .wort{font-size:27px}.g-fabrik [data-seite=mach] :is(.fkopf,.ware){grid-template-columns:52px minmax(0,1fr) 70px 132px;gap:0 8px}.g-fabrik .teil{display:none}.g-fabrik .ware strong{font-size:18px}.g-fabrik .preis{padding:0 14px;font-size:17px}}
  @media(max-height:800px) and (min-width:761px){.g-fabrik .platz{height:clamp(150px,25vh,200px)}.g-fabrik .kappe{font-size:18vh}.g-fabrik .werk{gap:10px}}
  @media(max-width:760px){
  .g-fabrik .halle{grid-template-columns:minmax(0,1fr);gap:0}.g-fabrik .werk{gap:9px;padding:0 0 8px}.g-fabrik .platz{height:150px}.g-fabrik .kappe{font-size:104px}.g-fabrik .boost:not(.an){display:none}.g-fabrik .stand b{font-size:46px}
  .g-fabrik .haben{display:inline;font:italic 800 16px/1.2 var(--ui);font-variant-numeric:tabular-nums}.g-fabrik .oben>.haben{order:3;margin-right:auto}.g-fabrik .menge{order:4}.g-fabrik .oben>.tabs button{font-size:16.5px;padding-inline:9px}.g-fabrik .fkopf .n{font-size:0}.g-fabrik .platzhalter span{padding-left:50px;font-size:15px}
  .g-fabrik [data-seite=mach] :is(.fkopf,.ware){grid-template-columns:42px minmax(0,1fr) 60px 116px;gap:0 6px}.g-fabrik .teil{display:none}.g-fabrik .ware{height:54px;font-size:15px}.g-fabrik .ware .n{font-size:22px}.g-fabrik .ware strong{font-size:17px}
  .g-fabrik [data-seite=ups] :is(.fkopf,.ware){grid-template-columns:minmax(0,1fr) 116px}.g-fabrik [data-seite=ups] .ware>span:first-child{padding:6px 8px 6px 12px}.g-fabrik .preis{padding:0 12px;gap:5px;font-size:16px}.g-fabrik .preis i{font-size:14px}}
  /* Handy: Die große Taste bleibt immer im Bild, nur der Laden rollt */
  @media(max-width:760px) and (min-height:640px),(max-height:480px) and (orientation:landscape){.play>.stage:has(>.g-fabrik){min-height:0;overflow:hidden;margin-inline:calc(var(--pad)*-1);padding-inline:var(--pad)}.g-fabrik.root{min-height:0}.g-fabrik .halle{min-height:0}.g-fabrik .laden{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 14px 10px;margin-inline:-14px}.g-fabrik .oben{position:sticky;top:0;z-index:5;background:var(--bg)}.g-fabrik .band{display:none}}
  @media(max-width:760px) and (min-height:640px){.play:not(.fertig):has(.g-fabrik){height:calc(100svh - var(--kopf) - var(--tabbar))}.g-fabrik .halle{grid-template-rows:auto minmax(0,1fr)}.g-fabrik .platz{height:clamp(100px,14.5svh,150px)}.g-fabrik .kappe{font-size:clamp(76px,11svh,104px)}.g-fabrik .haben{display:none}.g-fabrik .stand{padding-right:128px}.g-fabrik .stand b{font-size:40px}.g-fabrik .stand span{display:block;font-size:15px;line-height:1.2}.g-fabrik .ware .n s{display:none}.g-fabrik .fziel{display:flex;justify-content:space-between;gap:10px;padding:4px 14px;font-size:15px;white-space:nowrap}.g-fabrik .fserie{position:absolute;right:0;top:0;max-width:120px;font-size:15px;line-height:1.2;text-align:right}.g-fabrik .oben{gap:0 6px}.g-fabrik .oben>.tabs{margin-right:-8px}.g-fabrik .oben>.tabs button{font-size:16px;padding-inline:7px}.g-fabrik .oben em{padding:2px 5px;margin-left:4px}.g-fabrik .ware{height:50px}}
  @media(max-width:1080px){.g-fabrik .ware .n s{display:none}}
  @media(max-height:480px) and (orientation:landscape){.g-fabrik .fziel{display:none}}
  @media(max-height:480px) and (orientation:landscape){.play>.stage.stage:has(>.g-fabrik){height:calc(100dvh - var(--kopf) - 4px);padding-block:0}.g-fabrik .halle{grid-template-rows:minmax(0,1fr)}.g-fabrik .werk{gap:6px;padding:4px 0}.g-fabrik .stand b{font-size:34px}.g-fabrik .stand span{font-size:15px}.g-fabrik .platz{height:clamp(96px,calc(100dvh - 276px),180px)}.g-fabrik .kappe{font-size:80px}.g-fabrik .wortfeld{padding-block:4px 6px}.g-fabrik .wortfeld .wort{font-size:24px;line-height:1.3}.g-fabrik .wortfeld p,.g-fabrik .fserie{font-size:15px;line-height:1.2}.g-fabrik .ware{height:44px}}`);

  CK.game({
    id: 'fabrik', key: 'G', name: T('Werk', 'Works'), group: 'click', tags: ['idle'], desc: T('Tasten herstellen, Maschinen kaufen', 'Make keys, buy machines'),
    how: T('Klick auf die große Taste oder schreib die Wörter ab, beides stellt Tasten her. Kauf davon Maschinen, die von allein weiterarbeiten, auch wenn du weg bist.', 'Click the big key or type the words, both make keys. Spend them on machines that keep working on their own, even while you are away.'),
    icon: '<path d="M6 32h36M6 40h36M8 18h10v10H8zM22 18h10v10H22zM36 18h6v10h-6zM12 36h.01M24 36h.01M36 36h.01M6 10h16"/>',
    mount(ctx) {
      let d = ctx.data; if (typeof d !== 'object' || Array.isArray(d)) d = CK.S.data.fabrik = {};
      heal(d);
      ctx.el.innerHTML = `
      <div class="halle"><div class="werk">
        <div class="stand"><b data-k>0</b><span data-r></span></div>
        <div class="platz"><button class="kappe" aria-label="${T('Taste herstellen', 'Make a key')}"><b></b><small></small></button></div>
        <div class="wortfeld"><div class="wort"></div><p data-hin></p></div>
        <div class="fserie"></div><div class="fziel"><span data-zt></span><span data-zz></span><div class="weg"><i data-zb></i></div></div><div class="boost"></div>
      </div><div class="laden">
        <div class="oben"><div class="tabs" role="group" aria-label="${T('Laden', 'Shop')}"><button data-tab="mach">${T('Maschinen', 'Machines')}<em hidden></em></button><button data-tab="ups">Upgrades<em hidden></em></button><button data-tab="neu">${T('Neustart', 'Restart')}<em hidden></em></button></div><span class="haben"><span data-k></span> ${T('Tasten', 'keys')}</span>
          <div class="menge">${T('Menge', 'Amount')}<div class="tabs" role="group" aria-label="${T('Kaufmenge', 'Buy amount')}"><button data-qty="1">1</button><button data-qty="10">10</button><button data-qty="max">Max</button></div></div></div>
        <div data-seite="mach"><div class="fkopf"><span>${T('Maschine', 'Machine')}</span><span class="n">${T('Anzahl', 'Owned')}</span><span>${T('Ertrag/s', 'Output/s')}</span><span class="teil">${T('Anteil', 'Share')}</span><span>${T('Preis', 'Price')}</span></div></div>
        <div data-seite="ups"><div class="fkopf"><span data-gek></span><span>${T('Preis', 'Price')}</span></div><p class="leer"></p></div>
        <div data-seite="neu" class="fneu"><p>${T(`Du schließt das Werk und fängst neu an. Tasten, Maschinen und Upgrades sind weg, dafür bekommst du Kerne. Jeder bringt dauerhaft +${num(PER_GOLD * 100)} % Produktion.`, `You close the works and start over. Keys, machines and upgrades are gone, but you get cores. Each one permanently adds +${num(PER_GOLD * 100)} % production.`)}</p>
          <div class="facts"><div><b data-gold></b><span data-bonus></span></div><div><b data-plus></b>${T('bekommst du jetzt', 'you get now')}</div></div><div class="weg"><i></i></div><p class="mute" data-ziel></p><button class="btn go" data-neu>${T('Neues Werk eröffnen', 'Open new works')}</button><p class="mute" data-gesamt></p></div>
      </div></div><canvas class="band" aria-hidden="true"></canvas>`;
      const q = s => $(s, ctx.el), all = s => [...ctx.el.querySelectorAll(s)];
      const set = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
      const cls = (e, c, on) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
      const werk = q('.werk'), platz = q('.platz'), kappe = q('.kappe'), wort = q('.wort'), feld = q('.wortfeld');
      const E = { k: all('[data-k]'), r: q('[data-r]'), boost: q('.boost'), leg: q('.kappe b'), val: q('.kappe small'), hin: q('[data-hin]'), serie: q('.fserie'), gek: q('[data-gek]'), leer: q('.leer'), gold: q('[data-gold]'), bonus: q('[data-bonus]'), plus: q('[data-plus]'), weg: q('.fneu .weg i'), zt: q('[data-zt]'), zz: q('[data-zz]'), zb: q('[data-zb]'), ziel: q('[data-ziel]'), neu: q('[data-neu]'), ges: q('[data-gesamt]') };

      /* ---------- Rechnen ---------- */
      let combo = 0, typing = false, touch = false, typer, r = rate(d);
      const boosted = () => Date.now() < d.until ? BUFF : 1;
      const add = v => { d.keys += v; d.run += v; d.total += v; };
      // Wie lange noch bis so viele Tasten: Maschinen plus was du gerade von Hand schaffst (hand, Tasten/s, klingt in Sekunden ab). Ohne Maschinen zählen Klicks.
      let hand = 0; const vonHand = v => { add(v); hand += v / 6; };
      const warte = rest => { if (!r) { const k = Math.ceil(rest / klick(d)); return k === 1 ? T('noch 1 Klick', '1 click left') : T(`noch ${big(k)} Klicks`, `${big(k)} clicks left`); } const x = Math.max(0, d.until - Date.now()) / 1000, a = r * BUFF + hand, s = rest <= a * x ? rest / a : x + (rest - a * x) / (r + hand); return T(`noch ${dauer(s)}`, `${dauer(s)} left`); };
      const offline = ms => { const v = r * Math.min(ms, AWAY_MAX) / 1000 * .5; add(v); if (ms >= 60000 && v >= 1) CK.toast(T(`Während du weg warst, kamen ${big(v)} Tasten dazu.`, `While you were away you gained ${big(v)} keys.`)); };
      // d.t ist die einzige Uhr: jede Sekunde wird genau einmal abgerechnet, voll im Spiel (auch im Hintergrund-Tab), halb nach einer Pause.
      const tick = away => {
        const now = Date.now(), t0 = d.t, ms = now - t0; d.t = now; if (d.until > now + BUFF_MS) d.until = now + BUFF_MS; if (ms <= 0) return; // Uhr zurückgestellt: Bonus nicht verlängern
        if (away === true || ms > AWAY) return offline(ms);
        add(r * (ms + (BUFF - 1) * Math.max(0, Math.min(now, d.until) - t0)) / 1000);
      };
      const save = () => { ctx.save(); CK.checkAch(); };

      /* ---------- Förderband: jeder Druck legt eine Taste aufs Band, die Maschinen legen eigene dazu. Je mehr Ertrag, desto schneller und voller. ---------- */
      const bv = q('.band'), bx = bv.getContext('2d'); let BW = 0, BH = 0, weg = 0, tempo = 0, naechste = 0; const teile = [];
      const passt = () => { const k = Math.min(2, devicePixelRatio || 1); BW = bv.clientWidth; BH = bv.clientHeight; bv.width = BW * k; bv.height = BH * k; bx.setTransform(k, 0, 0, k, 0, 0); };
      const leg = (c, hand, x) => { if (teile.length < 70) teile.push({ x, c: c.toUpperCase(), hand, y: -BH }); };
      const stempel = () => { if (ctx.reduced) return; const l = word[pos] || word[pos - 1] || 'A', m = innerWidth > 760 ? kappe.getBoundingClientRect().left + kappe.offsetWidth / 2 : BW * .25; if (!teile.some(p => Math.abs(p.x - m) < BH * .5)) leg(l === 'ß' ? 'S' : l, true, m); tempo = Math.max(tempo, 260); };
      const malen = dt => {
        const f = CK.farbe, g = BH * .56, by = BH * .66, soll = r ? Math.min(330, 26 + 32 * Math.log10(1 + r)) * (boosted() > 1 ? 1.7 : 1) : 0; tempo += (soll - tempo) * Math.min(1, dt * 3); weg += tempo * dt;
        if (r && (naechste -= tempo * dt) <= 0) { naechste = g * Math.max(1.25, 5.4 - .75 * Math.log10(1 + r)) * (.85 + Math.random() * .3); leg('WERKTASTEN'[Math.random() * 10 | 0], false, -g); }
        bx.clearRect(0, 0, BW, BH); bx.fillStyle = f('dunkel'); bx.fillRect(0, by, BW, BH);
        bx.fillStyle = f('deep'); const s = BH * .42, o = weg % s; for (let x = o - s; x < BW + s; x += s) { bx.beginPath(); bx.moveTo(x + 8, by + BH * .13); bx.lineTo(x + s * .55 + 8, by + BH * .13); bx.lineTo(x + s * .55, by + BH * .22); bx.lineTo(x, by + BH * .22); bx.fill(); }
        bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.font = `italic 900 ${g * .56}px Archivo,"Arial Black",Arial,sans-serif`;
        for (let i = teile.length; i--;) { const p = teile[i]; p.x += tempo * dt; p.y = Math.min(0, p.y + BH * 6 * dt); if (!p.hand) p.y = 0; if (p.x > BW + g) { teile.splice(i, 1); continue; }
          const y = by - g + p.y, x = p.x - g / 2; bx.fillStyle = f(p.hand ? 'acc' : 'zwei'); bx.fillRect(x, y, g, g); bx.fillStyle = f('dunkel'); bx.fillRect(x, y + g * .84, g, g * .16); bx.fillStyle = f(p.hand ? 'acci' : 'bi'); bx.fillText(p.c, p.x, y + g * .45); }
      };
      passt(); ctx.on(window, 'resize', () => { passt(); malen(0); });
      if (r || ctx.reduced) for (let x = BH; x < BW; x += BH * 1.7) leg('WERKTASTEN'[teile.length % 10], false, x);
      if (!ctx.reduced) ctx.frame(dt => malen(dt / 1000)); else { malen(0); if (document.fonts) document.fonts.ready.then(() => bv.isConnected && malen(0)); }

      /* ---------- Klicken ---------- */
      let press = 0;
      const down = () => { stempel(); cls(kappe, 'down', true); const me = ++press; ctx.after(() => { if (me === press) cls(kappe, 'down', false); }, 80); };
      const fly = (t, x, y, c = '') => { if (ctx.reduced || werk.querySelectorAll('.flug').length > 16) return; const e = h(`<span class="flug ${c}"></span>`); e.textContent = t; e.style.left = Math.max(24, Math.min(werk.clientWidth - 24, x)) + 'px'; e.style.top = y + 'px'; werk.append(e); ctx.after(() => e.remove(), 900); };
      const mid = e => { const a = werk.getBoundingClientRect(), b = e.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
      const tap = (x, y) => { const v = klick(d) * boosted(); vonHand(v); ctx.sound('click'); down(); fly('+' + small(v), x, y); paint(); };
      ctx.on(kappe, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; const b = werk.getBoundingClientRect(); tap(e.clientX - b.left + (Math.random() < .5 ? -1 : 1) * (80 + Math.random() * 40), e.clientY - b.top - 24); });
      ctx.on(kappe, 'keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
      ctx.on(kappe, 'click', e => { if (e.detail === 0) tap(...mid(kappe)); });

      /* ---------- Tippen ---------- */
      let word = '', pos = 0, bad = false, wrong = false;
      const next = () => { let w; do w = pick(WORDS); while (w === word); word = w; pos = 0; bad = wrong = false; };
      const drawWord = () => { wort.innerHTML = [...word].map((c, i) => `<i class="${i < pos ? 'ok' : i === pos ? (wrong ? 'falsch' : 'jetzt') : ''}">${c}</i>`).join(''); set(E.leg, word[pos] === 'ß' ? 'ß' : word[pos].toUpperCase()); };
      const char = c => {
        if (!c.trim()) return;
        if (c.toLowerCase() !== word[pos]) { if (!wrong) ctx.sound('error'); bad = wrong = true; combo = 0; drawWord(); paint(); return; }
        pos++; wrong = false; down();
        if (pos < word.length) { ctx.sound('key'); return drawWord(); }
        const v = word.length * tipp(d) * (1 + serie(combo)) * boosted(); vonHand(v); combo = bad ? 0 : combo + 1; ctx.sound('combo', Math.min(14, combo + 1));
        const [x, y] = mid(feld); fly('+' + small(v), Math.min(werk.clientWidth - 60, x + 60), y - 40, 'wort'); CK.fx.mitte(feld, { n: 8 + Math.min(16, combo * 2), kraft: .9 }); next(); drawWord(); paint();
      };
      next(); drawWord();
      const hint = () => set(E.hin, typing ? T(`${big(word.length * tipp(d) * (1 + serie(combo)) * boosted())} Tasten für dieses Wort`, `${big(word.length * tipp(d) * (1 + serie(combo)) * boosted())} keys for this word`) : touch ? T('Hier antippen und abschreiben', 'Tap here and type') : T('Schreib los', 'Start typing'));
      typer = CK.feel.typer(ctx, { char, blur: b => { typing = !b; cls(feld, 'an', typing); hint(); } });
      feld.append(typer.input); // im Wortfeld, damit das Handy beim Schreiben dorthin scrollt und Tab danach zum Laden führt
      touch = matchMedia('(pointer:coarse)').matches; if (touch) ctx.after(() => typer.input.blur(), 0); // Handytastatur erst auf Wunsch
      // Maus und Finger nehmen dem Wortfeld nie den Fokus, so lösen Leertaste und Enter keinen Kauf aus.
      ctx.on(ctx.el, 'pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
      ctx.on(ctx.el, 'mousedown', e => e.preventDefault());
      ctx.on(feld, 'click', () => typer.focus()); // öffnet die Handytastatur
      const refocus = e => { if (!touch || typing || e.detail === 0) typer.focus(); };

      /* ---------- Bonustaste ---------- */
      let gold = null;
      const plan = () => ctx.after(show, rnd(60, 150) * 1000);
      const hide = () => { if (gold) { gold.remove(); gold = null; plan(); } };
      const show = () => {
        if (document.hidden) return ctx.after(show, 5000);
        gold = h(`<button class="goldtaste" aria-label="${T('Bonustaste', 'Bonus key')}">Bonus</button>`);
        const me = gold;
        gold.style[pick(['left', 'right'])] = rnd(10, 60) + 'px'; gold.style.top = rnd(10, 80) + 'px'; platz.append(gold);
        gold.onclick = e => {
          if (gold !== me) return; const [x, y] = mid(me); hide(); refocus(e); ctx.sound('win');
          if (Math.random() < .5) { d.until = Date.now() + BUFF_MS; fly(T(`${BUFF}-fach`, `×${BUFF}`), x, y, 'wort'); CK.toast(T(`Bonustaste: ${BUFF_MS / 1000} Sekunden lang alles ${BUFF}-fach`, `Bonus key: everything ×${BUFF} for ${BUFF_MS / 1000} seconds`)); }
          else { const v = Math.max(25 * klick(d), r * 90); add(v); fly('+' + big(v), x, y, 'wort'); CK.toast(T(`Bonustaste: ${big(v)} Tasten auf einen Schlag`, `Bonus key: ${big(v)} keys at once`)); }
          paint();
        };
        ctx.after(() => { if (gold === me) hide(); }, GOLD_MS);
      };
      plan();

      /* ---------- Laden ---------- */
      const seen = i => i === 0 || d.n[i] > 0 || d.run >= MACH[i][1] * .4;
      const mach = MACH.map(([name], i) => {
        const e = h(`<button class="ware"><span><strong>${name}</strong><small></small></span><span class="n"><span></span><s></s></span><span class="e"></span><span class="teil"></span><span class="preis"><i></i><span></span></span></button>`); q('[data-seite=mach]').append(e);
        ctx.on(e, 'click', ev => { tick(); if (!e.disabled) CK.fx.mitte($('.preis', e), { n: 12, kraft: .8 }); const k = d.qty === 'max' ? maxBuy(d, i) : Math.min(d.qty, MAXN - d.n[i]), p = price(d, i, k); if (k > 0 && d.keys >= p) { d.keys -= p; d.n[i] += k; bought(e, i, k); } refocus(ev); });
        return { e, hin: $('small', e), n: $('.n span', e), z: $('.n s', e), s: $('.e', e), a: $('.teil', e), k: $('.preis i', e), p: $('.preis span', e) };
      });
      // Leere Plätze zeigen, ab wann die übrigen Maschinen dazukommen
      const more = MACH.map(m => { const e = h(`<p class="ware platzhalter"><span>${T(`ab ${big(m[1] * .4)} hergestellten Tasten`, `from ${big(m[1] * .4)} keys made`)}</span></p>`); q('[data-seite=mach]').append(e); return e; });
      const ups = UPS.map(u => {
        const e = h(`<button class="ware"><span><strong>${u.name}</strong><small>${effect(u)}<span class="w"></span></small></span><span class="preis"><span>${big(u.cost, true)}</span></span></button>`); q('[data-seite=ups]').append(e);
        ctx.on(e, 'click', ev => { tick(); if (!d.up[u.id] && d.keys >= u.cost) { d.keys -= u.cost; d.up[u.id] = 1; bought(e); } refocus(ev); });
        return { e, u, w: $('.w', e), ready: () => !d.up[u.id] && (u.min ? d.n[u.i] >= u.min : d.run >= u.cost * .5) };
      });
      const regel = h(`<p class="leer">${T(`Mit ${STUFEN[0]}, ${STUFEN[1]} und ${STUFEN[2]} Stück gibt es je ein Upgrade, das den Ertrag dieser Maschine verdoppelt.`, `At ${STUFEN[0]}, ${STUFEN[1]} and ${STUFEN[2]} owned you unlock an upgrade that doubles that machine's output.`)}</p>`); q('[data-seite=ups]').append(regel); // bei den Maschinen ist auf 768 px Höhe kein Platz, dort steht der nächste Schwellenwert neben der Stückzahl
      // Kauf: Der Zuwachs steigt an der Anzeige auf, der Ton klettert bis zum nächsten Upgrade
      let frei = ''; // steht kurz in der Zielzeile, ein Hinweis unten würde am Handy den Laden verdecken
      const bought = (e, i, k) => {
        const alt = r; r = rate(d); CK.fx.stoss(E.k[0], .05); const c = d.n[i], neu = UPS.filter(u => i !== undefined && u.i === i && u.min <= c && u.min > c - k).pop();
        if (i === undefined || neu || c === k) ctx.sound('unlock'); else { ctx.sound('hit'); CK.tone(262 * 2 ** ((c - Math.max(0, ...STUFEN.filter(s => s <= c))) % 25 / 12), .12, 'triangle', .22); }
        if (neu) { const me = frei = T(`Upgrade frei: <b>${neu.name}</b>`, `Upgrade unlocked: <b>${neu.name}</b>`); ctx.after(() => { if (frei === me) frei = ''; }, 5000); }
        paint(); if (neu) { CK.fx.pop(E.zt); CK.fx.pop($('em', tabs[1]), 4); } save(); if (r > alt) fly(`+${small(r - alt)}/s`, werk.clientWidth - 44, mid(E.r)[1], 'wort');
        if (i !== undefined) CK.fx.pop($('.n', e), 3);
      };
      const seiten = all('[data-seite]'), tabs = all('[data-tab]'), qtys = all('[data-qty]');
      const open = t => { cls(q('.menge'), 'aus', t !== 'mach'); seiten.forEach(s => s.hidden = s.dataset.seite !== t); tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === t)); };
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
        open('mach'); setQty(1); ctx.sound('erupt', .8); CK.toast(T(`Neues Werk eröffnet, ${big(g)} Kerne dazu.`, `New works opened, ${big(g)} cores added.`)); paint(); save(); refocus(e);
      });
      const hideGold = () => { if (gold) hide(); };

      /* ---------- Anzeige: nur Texte und Zustände, nie neue Knöpfe ---------- */
      const badge = (i, n) => { const e = $('em', tabs[i]); e.hidden = !n; set(e, String(n)); };
      // Das eine nächste Ziel: die erste Maschine, die noch fehlt. Dazwischen das erste neue Werk, ganz am Ende der nächste Kern. [Text, Rest, Anteil]
      const zielJetzt = () => {
        const i = d.n.findIndex(n => !n), g = goldFor(d.run);
        if (i >= 0 && (MACH[i][1] < GOAL || d.gold || g)) return [T(`Nächstes Ziel: <b>${MACH[i][0]}</b>`, `Next goal: <b>${MACH[i][0]}</b>`), price(d, i) - d.keys, d.keys / price(d, i)];
        const zu = g ? GOAL * ((g + 1) / 10) ** 3 : GOAL, ab = g ? GOAL * (g / 10) ** 3 : 0;
        return [g || d.gold ? T('Nächstes Ziel: <b>ein weiterer Kern</b>', 'Next goal: <b>one more core</b>') : T(`Nächstes Ziel: <b>${big(GOAL)} Tasten</b> für die ersten Kerne`, `Next goal: <b>${big(GOAL)} keys</b> for your first cores`), zu - d.run, (d.run - ab) / (zu - ab)];
      };
      const paint = () => {
        const b = boosted(), k = big(d.keys), rr = r * b, g = goldFor(d.run);
        E.k.forEach(e => set(e, k)); set(E.r, r ? T(`Tasten, ${small(rr)} pro Sekunde`, `Keys, ${small(rr)} per second`) : T('Tasten', 'Keys'));
        cls(E.boost, 'an', b > 1); if (b > 1) set(E.boost, T(`Alles ${BUFF}-fach, noch ${Math.ceil((d.until - Date.now()) / 1000)} s`, `Everything ×${BUFF}, ${Math.ceil((d.until - Date.now()) / 1000)} s left`));
        set(E.val, '+' + small(klick(d) * b)); hint();
        set(E.serie, combo ? T(`Serie ${combo}, nächstes Wort +${num(serie(combo) * 100)} %`, `Streak ${combo}, next word +${num(serie(combo) * 100)} %`) : T('Wörter ohne Fehler geben Serienbonus', 'Words without mistakes give a streak bonus'));
        const [ziel, zr, za] = zielJetzt(), zt = frei || ziel; if (E.zt._t !== zt) { E.zt._t = zt; E.zt.innerHTML = zt; } set(E.zz, frei ? '' : zr <= 0 ? T('jetzt kaufbar', 'ready to buy') : warte(zr)); E.zb.style.width = (Math.max(0, Math.min(1, za)) * 100).toFixed(1) + '%';
        mach.forEach((m, i) => {
          const on = seen(i); m.e.hidden = !on; more[i].hidden = on; if (!on) return;
          const c = d.n[i], can = d.qty === 'max' ? maxBuy(d, i) : 0, want = d.qty === 'max' ? Math.max(1, can) : Math.max(1, Math.min(d.qty, MAXN - c)), p = price(d, i, want), voll = c >= MAXN;
          const st = STUFEN.find(s => s > c); set(m.n, num(c)); set(m.z, c && st ? '/' + st : ''); set(m.hin, voll ? '' : d.keys >= p ? T(`je ${small(each(d, i) * b)}/s`, `${small(each(d, i) * b)}/s each`) : warte(p - d.keys)); set(m.s, c ? small(c * each(d, i) * b) : '+' + small(each(d, i) * b)); const teil = c && r ? (c * each(d, i) / r).toFixed(3) : '0'; if (m.w !== teil) m.e.style.setProperty('--a', m.w = teil); set(m.a, c && r ? num(c * each(d, i) / r * 100) + ' %' : '–'); // ohne Maschine: was die erste brächte
          set(m.k, voll || want === 1 ? '' : num(want) + ' ×'); set(m.p, voll ? T('Höchstzahl', 'Maximum') : big(p, true)); m.e.disabled = d.keys < p || voll;
          m.e.setAttribute('aria-label', T(`${MACH[i][0]}, ${num(c)} vorhanden, ${num(want)} kaufen für ${big(p, true)} Tasten`, `${MACH[i][0]}, ${num(c)} owned, buy ${num(want)} for ${big(p, true)} keys`));
        });
        let any = 0, can = 0, got = 0;
        ups.forEach(x => { const on = x.ready(); x.e.hidden = !on; if (d.up[x.u.id]) got++; if (on) { any++; const ok = d.keys >= x.u.cost; x.e.disabled = !ok; set(x.w, ok ? T('jetzt kaufbar', 'ready to buy') : warte(x.u.cost - d.keys)); if (ok) can++; } });
        E.leer.hidden = any > 0; if (got === UPS.length) set(E.leer, T('Du hast alle Upgrades gekauft.', 'You have bought every upgrade.')); else set(E.leer, T('Gerade gibt es nichts Neues. Stell mehr Tasten her oder kauf 10 Maschinen einer Sorte.', 'Nothing new right now. Make more keys or buy 10 machines of one kind.'));
        regel.hidden = d.n.every(n => !n || n >= STUFEN[2]); set(E.gek, T(`${got} von ${UPS.length} gekauft`, `${got} of ${UPS.length} bought`)); badge(1, can); badge(2, g ? '+' + (g > 999 ? '999' : g) : 0);
        set(E.gold, big(d.gold)); set(E.bonus, T(`Kerne, +${big(d.gold * PER_GOLD * 100)} %`, `cores, +${big(d.gold * PER_GOLD * 100)} %`)); set(E.plus, '+' + big(g));
        const from = g ? GOAL * (g / 10) ** 3 : 0, to = g ? GOAL * ((g + 1) / 10) ** 3 : GOAL;
        E.weg.style.width = Math.max(0, Math.min(100, (d.run - from) / (to - from) * 100)).toFixed(1) + '%';
        set(E.ziel, g ? T(`Nächster Kern bei ${big(to, true)} Tasten in diesem Werk (jetzt ${big(d.run)})`, `Next core at ${big(to, true)} keys in these works (now ${big(d.run)})`) : T(`Ab ${big(GOAL)} Tasten in diesem Werk, jetzt ${big(d.run)}`, `From ${big(GOAL)} keys in these works, now ${big(d.run)}`));
        E.neu.disabled = !g; set(E.neu, armed ? T('Wirklich? Nochmal drücken', 'Sure? Press again') : T('Neues Werk eröffnen', 'Open new works')); set(E.ges, T(`Insgesamt hergestellt: ${big(d.total)}`, `Made in total: ${big(d.total)}`));
      };

      ctx.on(ctx.el, 'sync', () => { heal(d); r = rate(d); setQty(d.qty); armed = 0; paint(); }); // Stand kam aus einem anderen Tab
      tick(true); paint();
      ctx.every(() => { hand = hand < r * .01 ? 0 : hand * .983; tick(); paint(); }, 100);
      const auto = () => { CK.autosave(); CK.checkAch(); };
      ctx.every(auto, 10000);
      const leave = () => { tick(); auto(); };
      ctx.on(window, 'pagehide', leave); ctx.on(document, 'visibilitychange', () => { tick(); if (document.hidden) auto(); else paint(); });
      ctx.clean(leave);
    }
  });
}
