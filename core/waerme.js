/* Overheat – Farben. Neun feste Paletten gelten für alles, „Bunt“ (sunset) hat je Spiel und Seite eine Szene. Einzige Quelle für CSS und Canvas.
   CSS: --bg Seite, --case Seitenleiste, --deep Fläche, --feld Spielfeld, --line Linien, --ink Schrift, --mute leise Schrift, --acc Akzent, --acci Schrift auf Akzent, --err Fehler, --b1 … --b5 fünf Spielfarben
   CK.farbe('acc')    dieselben Farben als Hex für Canvas: bg case deep feld line ink mute acc acci err b1 b2 b3 b4 b5
   CK.flamme()        sechs Stufen von Feldfarbe bis Akzent und heller: [0] fast unsichtbar, [3] Akzent, [5] fast weiß
   CK.heat(v)         Wert 0..1 → Farbe zwischen Fläche und Akzent · CK.heatText(v) wie heat, aber immer lesbar */
{
  const CK = window.CK, root = document.documentElement;
  // „Bunt“ (sunset) lebt von den Szenen weiter unten, die Werte hier sind nur der Rückhalt dafür
  //            bg        case      deep      feld      line      ink       mute      acc       acci
  const P = { sunset: ['#26282c', '#1f2124', '#2f3237', '#303338', '#3f4249', '#f1efec', '#a7aab1', '#ff6b5e', '#1b0e0c'] };
  // Die anderen neun, aufgebaut wie eine Szene: Grund, Schrift, Akzent, zweite Farbe, Fläche, dunkel
  const Q = {
    obsidian:    ['#0E0E0E', '#FFFFFF', '#FFFFFF', '#FF2B2B', '#2B2B2B', '#000000'],
    asche:       ['#FFB21F', '#231300', '#A81E00', '#00605C', '#EB9A00', '#2E1600'],
    lagune:      ['#004F50', '#FFFFFF', '#FF9370', '#3DF2D6', '#006463', '#002324'],
    zucker:      ['#FFB5DA', '#2B0320', '#BC005C', '#5526D9', '#FF99CB', '#3D0630'],
    mitternacht: ['#4A1FD6', '#FFFFFF', '#FFE14A', '#FF8FD0', '#2F0E96', '#160554'],
    magma:       ['#B8003C', '#FFFFFF', '#6FF2CB', '#FFC9D8', '#7C0026', '#3A0013'],
    dschungel:   ['#C4F135', '#101C00', '#5C16D6', '#00663F', '#A9D81A', '#16270A'],
    gletscher:   ['#D3F0FF', '#04202F', '#0050F0', '#DB2A12', '#ABDDF7', '#06293D'],
    krakatau:    ['#560E00', '#FFF1DC', '#FF7A14', '#FFE300', '#701500', '#1C0300'],
    tinte:       ['#0A2A6B', '#F2F7FF', '#FFC400', '#57C7FF', '#123A8C', '#04133A'],
    kupfer:      ['#E88A4A', '#1E0B02', '#FFF0D6', '#4A1C08', '#D87734', '#2A1206']
  };
  const ALT = { graphit: 'obsidian', papier: 'asche', eisdiele: 'zucker', kirsche: 'magma', arkade: 'mitternacht', petrol: 'sunset' };
  const NAMEN = ['bg', 'case', 'deep', 'feld', 'line', 'ink', 'mute', 'acc', 'acci'], FEST = { b1: '#ff6b5e', b2: '#f0c04f', b3: '#5fbf85', b4: '#5fa8e8', b5: '#b18cf0' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const S = {}; // Kennung → {bg, …, h: [6 Stufen]}
  for (const [id, l] of Object.entries(P)) { const s = S[id] = { ...FEST, ...Object.fromEntries(NAMEN.map((n, i) => [n, l[i]])) }; s.h = [s.deep, mix(s.deep, s.acc, .25), mix(s.deep, s.acc, .58), s.acc, mix(s.acc, '#ffffff', .3), mix(s.acc, '#ffffff', .72)]; s.err = '#f0c04f'; }
  const css = s => `${NAMEN.concat('err', Object.keys(FEST)).map(n => `--${n}:${s[n]}`).join(';')};${s.h.map((f, i) => `--h${i}:${f}`).join(';')}`;
  const st = document.createElement('style'); document.head.append(st);
  const satz = () => S[root.dataset.set] || S[ALT[root.dataset.set]] || S.sunset, cl = v => Math.max(0, Math.min(1, +v || 0));
  /* ---------- Szenen: in der Palette „Bunt“ (sunset) hat jedes Spiel und jede Seite eine eigene kräftige Szene ---------- */
  //    Grund, Schrift, Akzent, zweite Farbe, Fläche, dunkel
  const F = {
    t1: ['#FFD000', '#15110A', '#FF3B1F', '#FFFFFF', '#E9B200', '#15110A'], t2: ['#FF8A00', '#1A0D02', '#FFE95C', '#FFFFFF', '#E57300', '#1F1004'], t3: ['#1D1810', '#FFFFFF', '#FFD000', '#FF5A2B', '#3A3123', '#000000'],
    p1: ['#1546F0', '#FFFFFF', '#FFE500', '#FF6A4D', '#0E36C4', '#050F3D'], p2: ['#00B4F0', '#03141C', '#FFF04D', '#FFFFFF', '#0099D1', '#04243A'], p3: ['#0A1A54', '#FFFFFF', '#2FD0FF', '#FFE500', '#1B2F7D', '#040B2B'],
    a1: ['#FF3040', '#1C0306', '#FFE04A', '#FFFFFF', '#EE2536', '#2A0309'], a2: ['#FF6A1F', '#1E0A02', '#FFE566', '#FFFFFF', '#E3530A', '#2C0E02'], a3: ['#3A0713', '#FFFFFF', '#FF3A4C', '#FFC21A', '#5C1022', '#160207'],
    m1: ['#00BF72', '#03170D', '#FFF15A', '#FFFFFF', '#00A05E', '#04301F'], m2: ['#BFEF2E', '#0F1A02', '#00804F', '#FFFFFF', '#A3D414', '#12280A'], m3: ['#04382A', '#FFFFFF', '#BFEF2E', '#FF8B5E', '#0B5742', '#011A13'],
    r1: ['#FF6DB3', '#260418', '#FFFFFF', '#C8004F', '#EE4C9A', '#3B0626'], r2: ['#4A0732', '#FFFFFF', '#FF6DB3', '#FFE04A', '#6D1650', '#1F0215'], r3: ['#FFC3DE', '#260418', '#D6006A', '#FF7A1F', '#F7A3CA', '#4A0732']
  };
  // Spiel oder Seite → Szene
  const WO = Object.fromEntries(Object.entries({
    t1: 'tipptest doppelklick verfolgen profil statistik erfolge tests', t2: 'cps aim', t3: 'leertaste reaktion tastentest spiele optionen',
    p1: 'wortregen anagramm leuchtturm modi tippen', p2: 'rennen blitzwort waechter', p3: 'alphabet kletterwand',
    a1: 'golem brecher asche fabrik arcade', a2: 'turm lavasprung torwache liane party', a3: 'geysir takt haken lore kristallfall',
    m1: 'sequenz schulte farbton daily merken', m2: 'zahlen rechnen', m3: 'muster farbfalle', r1: 'magma minen rangliste raetsel', r2: 'lichter schlange chaos', r3: 'rohre gleiter duell'
  }).flatMap(([z, l]) => l.split(' ').map(i => [i, z])));
  const licht = f => { const v = rgb(f).map(q => (q /= 255) <= .03928 ? q / 12.92 : ((q + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, kon = (a, b) => { const p = licht(a), q = licht(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); }, auf = f => licht(f) > .2 ? '#120A08' : '#FFFFFF';
  const lesbar = (f, ink, ...g) => g.every(x => kon(f, x) >= 4.5) ? f : ink;
  const fertig = s => { s.ai = s.acci; s.bi = auf(s.zwei); s.dki = '#FFFFFF'; s.a = s.acc; s.b = s.zwei; s.d = s.deep; return s; };
  const Z = {}, baue = ([bg, ink, a, b, d, dunkel]) => {
    const s = { ...FEST, bg, ink, acc: a, acci: auf(a), zwei: b, deep: d, feld: d, dunkel, case: mix(bg, dunkel, licht(bg) > .2 ? .06 : .4), line: mix(d, dunkel, licht(bg) > .2 ? .22 : -.0) };
    if (licht(bg) <= .2) s.line = mix(d, '#ffffff', .2); let k = .3; do s.mute = mix(ink, bg, k -= .03); while (k > 0 && (kon(s.mute, bg) < 4.5 || kon(s.mute, d) < 4.5));
    s.acct = lesbar(a, ink, bg, d); s.err = ['#B3001B', '#FFE04A', '#FFFFFF', '#7A0012', ink].filter(f => f !== a).sort((p, q) => (kon(q, d) >= 4.5) - (kon(p, d) >= 4.5))[0];
    s.h = [d, mix(d, a, .25), mix(d, a, .58), a, mix(a, '#ffffff', .3), mix(a, '#ffffff', .72)]; return fertig(s);
  };
  for (const id in F) Z[id] = baue(F[id]);
  S.sunset.zwei = S.sunset.ink; S.sunset.dunkel = mix(S.sunset.case, '#000000', .35); S.sunset.acct = S.sunset.acc; fertig(S.sunset);
  for (const id in Q) S[id] = baue(Q[id]);
  // Diese beiden Paletten hängen sich hinten an die Liste aus core.js
  CK.themes.push({ id: 'tinte', name: CK.T('Blau', 'Blue'), need: {} }, { id: 'kupfer', name: CK.T('Kupfer', 'Copper'), need: { level: 18 } });
  const MEHR = ['zwei', 'dunkel', 'acct', 'bi'], css2 = s => css(s) + MEHR.map(n => `;--${n}:${s[n]}`).join('');
  st.textContent = `:root{${css2(S.sunset)}}` + Object.entries(S).map(([id, s]) => `[data-set=${id}]${Object.entries(ALT).filter(a => a[1] === id).map(a => `,[data-set=${a[0]}]`).join('')}{${css2(s)}}`).join('') + Object.entries(Z).map(([id, s]) => `[data-set=sunset][data-szene=${id}],[data-set=sunset] [data-szene=${id}]{${css2(s)}}`).join('');
  const szenisch = () => (root.dataset.set || 'sunset') === 'sunset', name = w => F[w] ? w : WO[w] || 't3';
  CK.szenenName = name; // Spiel, Seite, Gruppe oder Szene → Kennung für data-szene
  CK.szene = w => szenisch() ? Z[name(w)] : satz(); // alle Farben davon als Hex
  CK.setSzene = w => { root.dataset.szene = name(w); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = CK.farbe('dunkel'); };
  const memo = new Map(), stufe = (a, b, v) => { const k = Math.round(cl(v) * 60) / 60, id = a + b + k; let c = memo.get(id); if (!c) memo.set(id, c = mix(a, b, k)); return c; };
  CK.farbe = n => (szenisch() && Z[root.dataset.szene] || satz())[n]; CK.flamme = () => (szenisch() && Z[root.dataset.szene] || satz()).h; CK.mix = (a, b, k) => stufe(a, b, k);
  CK.heat = v => stufe(CK.farbe('line'), CK.farbe('acc'), v); CK.heatRGB = v => rgb(CK.heat(v)); CK.heatText = v => stufe(CK.farbe('mute'), CK.farbe('acct'), v);
  CK.heatPalettes = Object.fromEntries(Object.entries(S).map(([id, s]) => [id, [s.bg, s.deep, s.line, s.mute, s.ink, s.acc, s.zwei, s.dunkel]]));
  CK.farbsatz = (id, w) => id === 'sunset' ? Z[name(w)] : S[id] || null; // alle Farben einer Palette, auch wenn sie gerade nicht gewählt ist (Vorschau in den Optionen)
}
