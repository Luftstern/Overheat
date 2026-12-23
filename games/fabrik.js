/* Tastenfabrik: Lava-Schmiede, Idle-Clicker mit Klicken und Tippen. Spielstand in ctx.data:
   keys (Guthaben), run (dieser Durchlauf), total (jemals), n[] (Maschinen), up{} (Upgrades), gold (Schalter), t (Stand der Abrechnung), until (Ende von x7) */
{
  const { T, h, num, $, rnd, pick, feel } = CK;

  // Zahlen: Balancing
  const GROW = 1.15, GOAL = 1e6, PER_GOLD = .05, MAXN = 4000;
  const MACH = [ // Name, Grundpreis, Tasten pro Sekunde
    [T('Handhammer', 'Hand Hammer'), 15, .1], [T('Blasebalg', 'Bellows'), 110, .5], [T('Kappenpresse', 'Keycap Press'), 1200, 3.6], [T('Magmapumpe', 'Magma Pump'), 13000, 25],
    [T('Makro-Golem', 'Macro Golem'), 150000, 180], [T('Leertastenwerft', 'Spacebar Shipyard'), 2e6, 1400], [T('Tiefseeschlot', 'Deep-Sea Vent'), 3e7, 12000], [T('Zweiter Vulkan', 'Second Volcano'), 5e8, 1.1e5]];
  const UPS = [ // id, Name, Preis, Art, Wert, Maschine, nötige Anzahl
    ['k1', T('Fester Fingerdruck', 'Firm Finger'), 100, 'klick', 2], ['k2', T('Doppelschalter', 'Double Switch'), 2500, 'klick', 3], ['k3', T('Klick mit Echo', 'Echo Click'), 60000, 'klickp', .02],
    ['t1', T('Zehn-Finger-Kurs', 'Touch-Typing Course'), 250, 'tipp', 2], ['t2', T('Handballenauflage', 'Wrist Rest'), 5000, 'tipp', 3], ['t3', T('Blindschrift', 'Eyes Closed'), 120000, 'tippp', .06],
    ...[T('Lockere Gelenke', 'Loose Joints'), T('Doppelter Luftzug', 'Double Draught'), T('Zweite Gussform', 'Second Mould'), T('Hitzefeste Rohre', 'Heatproof Pipes'), T('Makros in Makros', 'Macros in Macros'), T('Zweites Trockendock', 'Second Dry Dock'), T('Schwarze Raucher', 'Black Smokers'), T('Doppelkrater', 'Twin Crater')].map((name, i) => ['a' + i, name, MACH[i][1] * 12, 'mach', 2, i, 10]),
    ...[T('Schwerer Amboss', 'Heavy Anvil'), T('Drachenleder', 'Dragon Leather'), T('Hydraulik', 'Hydraulics'), T('Obsidianventile', 'Obsidian Valves'), T('Glühende Runen', 'Glowing Runes'), T('Lava-Slipanlage', 'Lava Slipway'), T('Druckkuppel', 'Pressure Dome'), T('Magmakammer', 'Magma Chamber')].map((name, i) => ['b' + i, name, MACH[i][1] * 100, 'mach', 2, i, 25]),
    ...[T('Hammerchor', 'Hammer Choir'), T('Passatwind', 'Trade Wind'), T('Presse ohne Pause', 'Non-Stop Press'), T('Tiefenbohrung', 'Deep Drilling'), T('Golem-Schule', 'Golem School'), T('Flotte', 'Fleet'), T('Heißer Graben', 'Hot Trench'), T('Dauerausbruch', 'Endless Eruption')].map((name, i) => ['c' + i, name, MACH[i][1] * 2000, 'mach', 2, i, 50])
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
    '<path d="M4 5h11l4 3v3H4zM8 11h4l-.5 10h-3z"/>',
    '<path d="M3 7l12-3v16L3 17zM15 10l6 2-6 2M6 7v10M10 6v12"/>',
    '<path d="M4 3h16M12 3v6M7 9h10v4H7zM6 21l1.5-4h9L18 21zM3 21h18"/>',
    '<path d="M5 21V9h8v12M3 21h12M9 9V3M5 3h8M13 13h4V8h4v13M7 13h4M7 17h4"/>',
    '<rect x="6" y="3" width="12" height="8" rx="2"/><path d="M9.500 7h.01M14.500 7h.01M4 12h16v5H4zM7 17v4M17 17v4M4 12v7M20 12v7"/>',
    '<path d="M3 14h18l-3 5H6zM6 14V9h8v5M9 9V5M14 11h4v3M2 22q2.5-1.5 5 0t5 0 5 0 5 0"/>',
    '<path d="M8 21l1.500-10h5L16 21zM4 21h16M10 8q-3-2 0-4M14 8q3-2 0-4M3 16q2-2 3 0M18 16q2-2 3 0"/>',
    '<path d="M2 21L9 9h6l7 12zM9 9l2 4 1-3 2 5 1-6M12 6V3M8 6L7 4M16 6l1-2"/>'
  ];
  const M = CK.feel.bild('teile'), { mix } = M;
  const BERGE = M.svg('berge', `${M.sonne(700, 62, 38)}${M.wolke(170, 40, 110, mix('sky2', 'sun', 45), .6)}${M.wolke(820, 34, 90, mix('sky2', 'sun', 50), .55)}${M.pfad(M.grat(5, 118, 46, 9, 0, 160), mix('rock2', 'sky2', 58))}<path d="M250 150L396 30q14-14 34-14h40q20 0 34 14l134 120z" fill="var(--rock2)"/><path d="M470 16q20 0 34 14l134 120H520q-40-66-50-134z" fill="${mix('rock2', 'click', 34)}"/><path d="M402 22q46 18 92 0l6 10-14 44-18-20-14 54-18-58-16 20z" fill="var(--click)"/><path d="M410 21q38 14 76 0l2 9-12 28-18-12-12 38-16-40-12 12z" fill="var(--lava)"/>${M.pfad(M.grat(29, 132, 26, 7, 1, 160), mix('rock2', 'rock', 45))}`, 'xMidYMax slice', '0 0 1000 150');
  const svg = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
  const effect = u => ({ klick: T(`Klicks bringen ${u.v}-mal so viel`, `Clicks give ${u.v} times as much`), tipp: T(`Wörter bringen ${u.v}-mal so viel`, `Words give ${u.v} times as much`), klickp: T(`Jeder Klick bringt dazu ${num(u.v * 100)} % vom Ertrag pro Sekunde`, `Each click also gives ${num(u.v * 100)} % of your output per second`), tippp: T(`Jeder Buchstabe bringt dazu ${num(u.v * 100)} % vom Ertrag pro Sekunde`, `Each letter also gives ${num(u.v * 100)} % of your output per second`), mach: u.i === undefined ? '' : T(`${MACH[u.i][0]}: doppelter Ertrag`, `${MACH[u.i][0]}: double output`) })[u.art];

  CK.css(`
  .g-fabrik svg{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
  .g-fabrik .szene{position:relative;height:150px;background:linear-gradient(var(--sky1),var(--sky2));flex:none;overflow:hidden}
  .g-fabrik .szene svg{position:absolute;bottom:0;height:150px;stroke:none}
  .g-fabrik .szene .berge{left:0;width:100%}.g-fabrik .ofen{left:0;width:150px;z-index:2}.g-fabrik .kahn{right:0;width:130px;z-index:2}
  .g-fabrik .glut{transform-origin:62px 118px;opacity:.5;transform:scale(.7);transition:transform .25s,opacity .25s}.g-fabrik .szene.heiss .glut{opacity:1;transform:none}
  .g-fabrik .band{position:absolute;left:0;right:0;bottom:0;height:34px;background:var(--rock)}
  .g-fabrik .band::before{content:"";position:absolute;left:0;right:0;top:0;height:9px;background:var(--lava)}
  .g-fabrik .bahn{position:absolute;left:-44px;right:-44px;top:15px;height:7px;background:repeating-linear-gradient(90deg,var(--rock2) 0 22px,transparent 22px 44px)}
  .g-fabrik .lauf{position:absolute;left:0;top:0;bottom:33px;width:100%;z-index:1}
  .g-fabrik .lauf i{--k:var(--c1);position:absolute;left:0;bottom:0;width:36px;height:31px;border-radius:9px 9px 5px 5px;background:color-mix(in srgb,var(--k),#1a0410 36%);color:var(--c1i);font:700 14px/21px var(--ui);text-align:center;will-change:transform}
  .g-fabrik .lauf i::before{content:"";position:absolute;inset:0 4px 8px;border-radius:7px;background:var(--k)}
  .g-fabrik .lauf i span{position:relative}
  .g-fabrik .lauf .b{--k:var(--c2);color:var(--c2i)}.g-fabrik .lauf .c{--k:var(--click);color:var(--clicki)}
  .g-fabrik .halle{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.080fr);position:relative}
  .g-fabrik .werk{position:relative;display:flex;flex-direction:column;align-items:center;gap:16px;padding:18px 20px 22px;text-align:center}
  .g-fabrik .stand b{display:block;font:400 clamp(30px,4vw,46px)/1.1 var(--display);font-variant-numeric:tabular-nums}
  .g-fabrik .stand span{color:var(--mute)}
  .g-fabrik .boost{height:28px;margin-top:6px;visibility:hidden}.g-fabrik .boost.an{visibility:visible}
  .g-fabrik .boost em{font-style:normal;font-weight:600;font-size:15px;background:var(--acc);color:var(--acci);border-radius:8px;padding:3px 10px;font-variant-numeric:tabular-nums}
  .g-fabrik .werk::before{content:"";position:absolute;inset:0;background:radial-gradient(closest-side at 50% 54%,color-mix(in srgb,var(--click),transparent 66%),transparent);pointer-events:none}.g-fabrik .werk>*{position:relative}
  .g-fabrik .platz{position:relative;width:100%;display:grid;place-items:center;padding-bottom:14px}
  .g-fabrik .kappe{position:relative;width:196px;height:184px;border:0;padding:0;border-radius:36px 32px 38px 34px;color:var(--rock);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;background:var(--click);box-shadow:inset 0 4px 0 color-mix(in srgb,var(--click),#fff 40%),0 16px 0 var(--rock2),0 16px 0 8px var(--deep),0 10px 44px 14px color-mix(in srgb,var(--click),transparent 62%);transition:transform .06s}
  .g-fabrik .kappe .flaeche{position:absolute;inset:8px 16px 34px;border-radius:26px 24px 28px 24px;background:linear-gradient(160deg,var(--sun),var(--lava) 55%);display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:12px 16px 12px;text-align:left}
  .g-fabrik .kappe b{font:400 58px/1 var(--display)}
  .g-fabrik .kappe small{font-size:16px;font-weight:700;white-space:nowrap}
  .g-fabrik .kappe:active,.g-fabrik .kappe.down{transform:translateY(11px);box-shadow:0 5px 0 var(--rock2),0 5px 0 8px var(--deep)}
  .g-fabrik .flug{position:absolute;z-index:3;pointer-events:none;font:400 22px/1 var(--display);color:var(--bari);background:var(--bar);border-radius:12px;padding:5px 10px 7px;white-space:nowrap;transform:translate(-50%,-50%);animation:fabrikflug .9s ease-out forwards}
  .g-fabrik .flug.wort{font-family:var(--display);background:var(--type);color:var(--typei);font-size:26px}
  @keyframes fabrikflug{to{transform:translate(-50%,-110px);opacity:0}}
  .g-fabrik .goldtaste{position:absolute;z-index:4;width:64px;height:64px;border:0;padding:0 0 9px;border-radius:20px 24px 18px 22px;color:var(--mindi);background:var(--mind);box-shadow:inset 0 -10px 0 color-mix(in srgb,var(--mind),#1a0410 34%),0 0 0 6px var(--c1);animation:fabrikgold .8s ease-in-out infinite alternate}
  .g-fabrik .goldtaste svg{width:32px;height:32px;stroke-width:2;display:block;margin:auto}
  @keyframes fabrikgold{to{transform:scale(1.12) rotate(5deg)}}
  .g-fabrik .wortfeld{position:relative;width:100%;max-width:380px;background:var(--deep);border:3px solid var(--line);border-radius:20px;padding:9px 12px 11px;cursor:text}
  .g-fabrik .wortfeld.an{border-color:var(--acc)}
  .g-fabrik .wort{font:600 30px/1.3 var(--mono);white-space:nowrap}
  .g-fabrik .wort i{font-style:normal;color:var(--mute);padding-bottom:2px}.g-fabrik .wort i.ok{color:var(--good)}
  .g-fabrik .wort i.jetzt{color:var(--ink);box-shadow:0 3px 0 var(--acc)}.g-fabrik .wort i.falsch{color:var(--err);box-shadow:0 3px 0 var(--err)}
  .g-fabrik .wortfeld p{margin-top:5px;font-size:14px;color:var(--mute)}
  .g-fabrik .fserie{font-size:15px;color:var(--mute);min-height:23px}.g-fabrik .fserie b{color:var(--ink)}
  .g-fabrik .laden{padding:16px 18px 20px;border-left:2px solid var(--line);display:flex;flex-direction:column;gap:10px}
  .g-fabrik .fwahl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;background:var(--deep);border-radius:16px;padding:4px}
  .g-fabrik .fwahl button{position:relative;border:0;background:none;border-radius:12px;min-height:44px;padding:4px;color:var(--mute);font-weight:500;font-size:15px}
  .g-fabrik .fwahl button:hover{color:var(--ink)}.g-fabrik .fwahl button[aria-pressed=true]{background:var(--c3);color:var(--c3i)}
  .g-fabrik .fwahl em{position:absolute;right:2px;top:2px;min-width:20px;height:20px;border-radius:10px;padding:0 5px;background:var(--acc);color:var(--acci);font:600 13px/20px var(--ui)}
  .g-fabrik .fkopf{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;color:var(--mute)}
  .g-fabrik .fkopf .fwahl{width:174px;flex:none}
  .g-fabrik .fkopf b{display:block;color:var(--ink);font-size:17px;line-height:1.2;font-variant-numeric:tabular-nums}
  .g-fabrik .liste{display:grid;gap:6px}
  .g-fabrik .ware{display:grid;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:2px 11px;width:100%;min-height:58px;border:0;border-radius:18px 16px 19px 15px;padding:6px 10px 9px 12px;text-align:left;background:var(--c3);color:var(--c3i);box-shadow:0 5px 0 color-mix(in srgb,var(--c3),#1a0410 45%);margin-bottom:5px;user-select:none;-webkit-user-select:none}
  .g-fabrik .ware svg{width:28px;height:28px;stroke-width:2;color:var(--sun)}
  .g-fabrik .ware strong{display:block;font-weight:600;font-size:16px;line-height:1.250}
  .g-fabrik .ware strong em{font-style:normal;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
  .g-fabrik .ware small{display:block;font-size:13px;line-height:1.350;font-variant-numeric:tabular-nums}
  .g-fabrik .ware .preis{text-align:right;white-space:nowrap;font-weight:600;font-size:15px;font-variant-numeric:tabular-nums;border-radius:8px;padding:4px 10px;background:var(--acc);color:var(--acci)}
  .g-fabrik .ware .preis i{font-style:normal;display:block;font-size:13px;font-weight:500;line-height:1.2}
  .g-fabrik .ware:not(:disabled):hover{filter:brightness(1.080)}.g-fabrik .ware:not(:disabled):active{transform:translateY(4px);box-shadow:0 1px 0 color-mix(in srgb,var(--c3),#1a0410 45%)}
  .g-fabrik .ware:disabled{cursor:default;background:var(--deep);color:var(--mute);box-shadow:none}
  .g-fabrik .ware:disabled strong,.g-fabrik .ware:disabled svg{color:var(--mute)}
  .g-fabrik .ware:disabled .preis{background:none;color:var(--mute)}
  .g-fabrik .leer{color:var(--mute);font-size:15px;padding:4px 2px}
  .g-fabrik .fneu{display:grid;gap:12px;justify-items:start}
  .g-fabrik .fneu .fzwei{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%}
  .g-fabrik .fneu .fzwei div{font-size:14px;color:var(--mute)}.g-fabrik .fneu .fzwei b{display:block;font-size:25px;line-height:1.2;color:var(--ink);font-variant-numeric:tabular-nums}
  .g-fabrik .weg{width:100%;height:16px;border-radius:9px;background:var(--deep);overflow:hidden}
  .g-fabrik .weg i{display:block;height:100%;width:0;background:var(--lava);border-radius:9px}
  @media(max-width:760px){
  .g-fabrik .halle{grid-template-columns:minmax(0,1fr)}
  .g-fabrik .szene,.g-fabrik .szene svg{height:120px}.g-fabrik .ofen{width:120px}.g-fabrik .kahn{width:104px}
  .g-fabrik .werk{padding:14px 14px 18px;gap:13px}.g-fabrik .kappe{width:176px;height:168px}
  .g-fabrik .fwahl em{top:-9px}
  .g-fabrik .laden{border-left:0;border-top:2px solid var(--line);padding:14px 12px 16px}}`);

  CK.game({
    id: 'fabrik', key: 'G', name: T('Tastenfabrik', 'Key Factory'), group: 'click', tags: ['idle'], desc: T('Schmiede Tasten aus Lava', 'Forge keys from lava'),
    how: T('Klick die glühende Taste und schreib die Wörter ab, das schmiedet Tasten. Kauf davon Maschinen, die von allein weiterarbeiten, auch wenn du weg bist.', 'Click the glowing key and type the words to forge keys. Spend them on machines that keep working on their own, even while you are away.'),
    icon: '<path d="M5 42V22l10 6v-6l10 6v-6l10 6V8h7v34zM3 42h42"/><rect x="12" y="33" width="7" height="6" rx="1.5"/><rect x="26" y="33" width="7" height="6" rx="1.5"/>',
    mount(ctx) {
      let d = ctx.data; if (typeof d !== 'object' || Array.isArray(d)) d = CK.S.data.fabrik = {};
      heal(d);
      ctx.el.innerHTML = `
      <div class="szene" aria-hidden="true">${BERGE}<div class="band"><div class="bahn"></div></div><div class="lauf"></div>
        <svg class="ofen" viewBox="0 0 150 150"><path d="M0 150V56q30-26 66-26 44 0 64 34 14 26 12 86z" fill="var(--rock)"/><path d="M36 34V0h44v30z" fill="var(--rock)"/><path d="M28 0h60v12H28z" fill="var(--rock2)"/><path d="M22 120V96q0-34 40-34t40 34v24z" fill="var(--rock2)"/><g class="glut"><path d="M30 118q-6-26 12-40 2 12 10 14 0-20 14-28 0 18 12 24 6-4 6-12 18 18 10 42z" fill="var(--click)"/><path d="M44 118q-4-14 8-22 4 8 10 8 2-10 8-14 14 14 10 28z" fill="var(--sun)"/></g></svg>
        <svg class="kahn" viewBox="0 0 130 150"><path d="M24 62h94v26H24z" fill="var(--c2)"/><path d="M30 54l14-22h26l10 22zM74 54l12-16h22l6 16z" fill="var(--c1)"/><path d="M10 82h120v68H34Q14 126 10 82z" fill="var(--rock)"/><path d="M10 82h120v10H12z" fill="var(--click)"/></svg></div>
      <div class="halle"><div class="werk">
        <div class="stand"><b data-k>0</b><span data-r></span><div class="boost"><em></em></div></div>
        <div class="platz"><button class="kappe" aria-label="${T('Taste herstellen', 'Make a key')}"><span class="flaeche"><b></b><small></small></span></button></div>
        <div class="wortfeld"><div class="wort"></div><p data-hin></p></div>
        <div class="fserie"></div>
      </div><div class="laden">
        <div class="fwahl" role="group" aria-label="${T('Laden', 'Shop')}"><button data-tab="mach">${T('Maschinen', 'Machines')}<em hidden></em></button><button data-tab="ups">Upgrades<em hidden></em></button><button data-tab="neu">${T('Neustart', 'Restart')}<em hidden></em></button></div>
        <div data-seite="mach" class="liste"><div class="fkopf"><div><b data-k></b>${T('Tasten', 'Keys')}</div><div class="fwahl" role="group" aria-label="${T('Kaufmenge', 'Buy amount')}"><button data-qty="1">1</button><button data-qty="10">10</button><button data-qty="max">Max</button></div></div></div>
        <div data-seite="ups" class="liste"><div class="fkopf"><div><b data-k></b>${T('Tasten', 'Keys')}</div><span data-gek></span></div><p class="leer">${T('Gerade gibt es nichts Neues. Stell mehr Tasten her oder kauf 10 Maschinen einer Sorte.', 'Nothing new right now. Make more keys or buy 10 machines of one kind.')}</p></div>
        <div data-seite="neu" class="fneu"><p>${T(`Du schließt die Fabrik und fängst neu an. Tasten, Maschinen und Upgrades sind weg, dafür bekommst du goldene Schalter. Jeder bringt dauerhaft +${num(PER_GOLD * 100)} % Produktion.`, `You close the factory and start over. Keys, machines and upgrades are gone, but you get golden switches. Each one permanently adds +${num(PER_GOLD * 100)} % production.`)}</p>
          <div class="fzwei"><div><b data-gold></b><span data-bonus></span></div><div><b data-plus></b>${T('bekommst du jetzt', 'you get now')}</div></div><div class="weg"><i></i></div><p class="mute" data-ziel></p><button class="btn go" data-neu>${T('Neue Fabrik eröffnen', 'Open a new factory')}</button><p class="mute" data-gesamt></p></div>
      </div></div>`;
      const q = s => $(s, ctx.el), all = s => [...ctx.el.querySelectorAll(s)];
      const set = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
      const cls = (e, c, on) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
      const werk = q('.werk'), platz = q('.platz'), kappe = q('.kappe'), wort = q('.wort'), feld = q('.wortfeld');
      const E = { k: all('[data-k]'), r: q('[data-r]'), boost: q('.boost'), boostT: q('.boost em'), leg: q('.kappe b'), val: q('.kappe small'), hin: q('[data-hin]'), serie: q('.fserie'), gek: q('[data-gek]'), leer: q('.leer'), gold: q('[data-gold]'), bonus: q('[data-bonus]'), plus: q('[data-plus]'), weg: q('.weg i'), ziel: q('[data-ziel]'), neu: q('[data-neu]'), ges: q('[data-gesamt]') };

      /* ---------- Rechnen ---------- */
      let combo = 0, typing = false, touch = false, typer, r = rate(d);
      let glutAus = 0; const hitze = () => { clearTimeout(glutAus); szene.classList.add('heiss'); glutAus = ctx.after(() => szene.classList.remove('heiss'), 350); };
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
      const lauf = q('.lauf'), band = q('.bahn'), szene = q('.szene'), caps = []; let width = lauf.clientWidth, queue = 0, off = 0, since = 1e9;
      const level = () => r <= 0 ? 0 : Math.min(1, .12 + Math.log10(1 + r) / 7);
      const cap = x => { const e = h(`<i class="${pick(['a', 'a', 'b', 'c'])}"><span>${pick([...'ASDFGHJKLQWERTZ'])}</span></i>`); e.style.transform = `translateX(${x}px)`; lauf.append(e); caps.push({ e, x }); };
      const still = () => { const n = r <= 0 ? 0 : Math.max(1, Math.round(level() * (width - 220) / 44)); if (caps.length === n) return; caps.splice(0).forEach(c => c.e.remove()); for (let i = 0; i < n; i++) cap(120 + (i + .5) * (width - 220) / n - 16); };
      if (!ctx.reduced) ctx.frame(dt => {
        const l = level(), v = (l || caps.length || queue ? 45 + 75 * l : 0) * dt / 1000; if (!v) return;
        off = (off + v) % 44; band.style.transform = `translateX(${off}px)`; since += v;
        for (let i = caps.length - 1; i >= 0; i--) { const c = caps[i]; c.x += v; if (c.x > width - 78) { c.e.remove(); caps.splice(i, 1); } else c.e.style.transform = `translateX(${c.x}px)`; }
        if (since >= 42 && queue || l && since >= 42 + 240 * (1 - l) ** 2) { queue = Math.max(0, queue - 1); since = 0; cap(84); }
      });
      else ctx.every(still, 500);
      if (!ctx.reduced && r > 0) for (let x = width - 100, g = 42 + 240 * (1 - level()) ** 2; x > 90; x -= g) cap(x); // Band läuft beim Öffnen schon
      ctx.on(window, 'resize', () => { width = lauf.clientWidth; });

      /* ---------- Klicken ---------- */
      let press = 0;
      const down = () => { kappe.classList.add('down'); const me = ++press; ctx.after(() => { if (me === press) kappe.classList.remove('down'); }, 90); };
      const fly = (t, x, y, c = '') => { if (ctx.reduced || werk.querySelectorAll('.flug').length > 16) return; const e = h(`<span class="flug ${c}"></span>`); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; werk.append(e); ctx.after(() => e.remove(), 900); };
      const mid = e => { const a = werk.getBoundingClientRect(), b = e.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
      const tap = (x, y) => { const v = klick(d) * boosted(); add(v); queue = Math.min(3, queue + 1); ctx.sound('click'); down(); hitze(); fly('+' + small(v), x, y); paint(); };
      ctx.on(kappe, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; const b = werk.getBoundingClientRect(); tap(e.clientX - b.left + Math.random() * 28 - 14, e.clientY - b.top - 14); feel.burst({ x: e.clientX, y: e.clientY }, { n: 5, power: .7 }); });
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
        const v = word.length * tipp(d) * (1 + serie(combo)) * boosted(); add(v); combo = bad ? 0 : combo + 1; queue = 3; hitze(); ctx.sound('combo', Math.min(14, combo + 1)); feel.burst(kappe, { n: 10 + Math.min(30, combo * 2) });
        const [x, y] = mid(feld); fly('+' + small(v), Math.min(werk.clientWidth - 50, x + 145), y - 60, 'wort'); next(); drawWord(); paint();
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

      /* ---------- Goldene Taste ---------- */
      let gold = null;
      const plan = () => ctx.after(show, rnd(60, 150) * 1000);
      const hide = () => { if (gold) { gold.remove(); gold = null; plan(); } };
      const show = () => {
        if (document.hidden) return ctx.after(show, 5000);
        gold = h(`<button class="goldtaste" aria-label="${T('Goldene Taste', 'Golden key')}">${svg('<path d="M12 3.500l2.6 5.4 5.9.8-4.3 4.1 1 5.900L12 16.900l-5.2 2.8 1-5.900L3.5 9.700l5.9-.8z"/>')}</button>`);
        const side = Math.max(6, (platz.clientWidth - kappe.offsetWidth) / 2 - 60 - 12), me = gold;
        gold.style[pick(['left', 'right'])] = rnd(6, Math.max(6, Math.min(side, 90))) + 'px'; gold.style.top = rnd(0, 100) + 'px'; platz.append(gold);
        gold.onclick = e => {
          if (gold !== me) return; const [x, y] = mid(me); feel.burst(me, { n: 40, color: feel.color(ctx.el, '--mind') }); hide(); refocus(e); ctx.sound('win');
          if (Math.random() < .5) { d.until = Date.now() + BUFF_MS; fly(T(`${BUFF}-fach`, `×${BUFF}`), x, y, 'wort'); CK.toast(T(`Goldene Taste: ${BUFF_MS / 1000} Sekunden lang alles ${BUFF}-fach`, `Golden key: everything ×${BUFF} for ${BUFF_MS / 1000} seconds`)); }
          else { const v = Math.max(25 * klick(d), r * 90); add(v); fly('+' + big(v), x, y, 'wort'); CK.toast(T(`Goldene Taste: ${big(v)} Tasten auf einen Schlag`, `Golden key: ${big(v)} keys at once`)); }
          paint();
        };
        ctx.after(() => { if (gold === me) hide(); }, GOLD_MS);
      };
      plan();

      /* ---------- Laden ---------- */
      const seen = i => i === 0 || d.n[i] > 0 || d.run >= MACH[i][1] * .4;
      const mach = MACH.map(([name], i) => {
        const e = h(`<button class="ware">${svg(ICONS[i])}<span><strong>${name} <em></em></strong><small></small></span><span class="preis"><i></i><span></span></span></button>`); q('[data-seite=mach]').append(e);
        ctx.on(e, 'click', ev => { tick(); const k = d.qty === 'max' ? maxBuy(d, i) : Math.min(d.qty, MAXN - d.n[i]), p = price(d, i, k); if (k > 0 && d.keys >= p) { d.keys -= p; d.n[i] += k; bought(); } refocus(ev); });
        return { e, n: $('em', e), s: $('small', e), k: $('.preis i', e), p: $('.preis span', e) };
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
        caps.splice(0).forEach(c => c.e.remove()); open('mach'); setQty(1); ctx.sound('erupt', .8); feel.erupt(.9); CK.toast(T(`Neue Fabrik eröffnet, ${big(g)} goldene Schalter dazu.`, `New factory opened, ${big(g)} golden switches added.`)); paint(); save(); refocus(e);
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
          const voll = c >= MAXN; set(m.k, voll ? T('Höchstzahl', 'Maximum') : T(`${num(want)} kaufen`, `Buy ${num(want)}`)); set(m.p, voll ? '–' : big(p, true)); m.e.disabled = d.keys < p || c >= MAXN;
        });
        more.hidden = hid < 0; if (hid >= 0) set(more, T(`Nächste Maschine ab ${big(MACH[hid][1] * .4)} hergestellten Tasten`, `Next machine at ${big(MACH[hid][1] * .4)} keys made`));
        let any = 0, can = 0, got = 0;
        ups.forEach(x => { const on = x.ready(); x.e.hidden = !on; if (d.up[x.u.id]) got++; if (on) { any++; const ok = d.keys >= x.u.cost; x.e.disabled = !ok; if (ok) can++; } });
        E.leer.hidden = any > 0; if (got === UPS.length) set(E.leer, T('Du hast alle Upgrades gekauft.', 'You have bought every upgrade.')); else set(E.leer, T('Gerade gibt es nichts Neues. Stell mehr Tasten her oder kauf 10 Maschinen einer Sorte.', 'Nothing new right now. Make more keys or buy 10 machines of one kind.'));
        set(E.gek, T(`${got} von ${UPS.length} gekauft`, `${got} of ${UPS.length} bought`)); badge(1, can); badge(2, g ? '+' + (g > 999 ? '999' : g) : 0);
        set(E.gold, big(d.gold)); set(E.bonus, T(`goldene Schalter, +${big(d.gold * PER_GOLD * 100)} %`, `golden switches, +${big(d.gold * PER_GOLD * 100)} %`)); set(E.plus, '+' + big(g));
        const from = g ? GOAL * (g / 10) ** 3 : 0, to = g ? GOAL * ((g + 1) / 10) ** 3 : GOAL;
        E.weg.style.width = Math.max(0, Math.min(100, (d.run - from) / (to - from) * 100)).toFixed(1) + '%';
        set(E.ziel, g ? T(`Nächster Schalter bei ${big(to, true)} Tasten in dieser Fabrik (jetzt ${big(d.run)})`, `Next switch at ${big(to, true)} keys in this factory (now ${big(d.run)})`) : T(`Ab ${big(GOAL)} Tasten in dieser Fabrik, jetzt ${big(d.run)}`, `From ${big(GOAL)} keys in this factory, now ${big(d.run)}`));
        E.neu.disabled = !g; set(E.neu, armed ? T('Wirklich? Nochmal drücken', 'Sure? Press again') : T('Neue Fabrik eröffnen', 'Open a new factory')); set(E.ges, T(`Insgesamt hergestellt: ${big(d.total)}`, `Made in total: ${big(d.total)}`));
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
