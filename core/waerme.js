/* Overheat – Farben. Jede Palette ist ein ganzer Satz flacher Farben, eine Akzentfarbe für alles. Einzige Quelle für CSS und Canvas.
   CSS: --bg Seite, --case Seitenleiste, --deep Fläche, --feld Spielfeld, --line Linien, --ink Schrift, --mute leise Schrift, --acc Akzent, --acci Schrift auf Akzent, --err Fehler, --b1 … --b5 fünf Spielfarben
   CK.farbe('acc')    dieselben Farben als Hex für Canvas: bg case deep feld line ink mute acc acci err b1 b2 b3 b4 b5
   CK.flamme()        sechs Stufen von Feldfarbe bis Akzent und heller: [0] fast unsichtbar, [3] Akzent, [5] fast weiß
   CK.heat(v)         Wert 0..1 → Farbe zwischen Fläche und Akzent · CK.heatText(v) wie heat, aber immer lesbar */
{
  const CK = window.CK, root = document.documentElement;
  //            bg        case      deep      feld      line      ink       mute      acc       acci
  const P = {
    sunset:      ['#26282c', '#1f2124', '#2f3237', '#303338', '#3f4249', '#f1efec', '#a7aab1', '#ff6b5e', '#1b0e0c'],
    obsidian:    ['#1a1a1a', '#131313', '#262626', '#272727', '#383838', '#ededed', '#a0a0a0', '#ededed', '#141414'],
    asche:       ['#2b2826', '#23201f', '#373330', '#393532', '#4a4541', '#f0e9e0', '#b3a99e', '#e2b714', '#1d1700'],
    gletscher:   ['#2e3440', '#272c36', '#3a4252', '#3b4252', '#4c566a', '#eceff4', '#aeb7c7', '#88c0d0', '#0f1b20'],
    lagune:      ['#1f2b2c', '#182223', '#2a393a', '#2c3b3c', '#3c4f50', '#e4efed', '#9cb3b0', '#4fd1b5', '#05201a'],
    dschungel:   ['#262b24', '#1e231d', '#323930', '#333a31', '#454e42', '#e9eee4', '#a7b1a0', '#a3d15b', '#121b05'],
    magma:       ['#2a2224', '#211a1c', '#382d30', '#3a2f32', '#4d3f43', '#f3e9ea', '#b6a4a8', '#ff6680', '#22060c'],
    mitternacht: ['#25243a', '#1d1c2f', '#32314c', '#34334e', '#474668', '#ebeaf6', '#abaac8', '#a592ff', '#100a2b'],
    zucker:      ['#2d2530', '#241d27', '#3b313f', '#3d3341', '#514456', '#f4eaf3', '#b9a8bb', '#f58ac8', '#280a1c'],
    krakatau:    ['#111111', '#0a0a0a', '#1e1e1e', '#202020', '#333333', '#fff8d9', '#a8a28c', '#ffd400', '#171300'],
    tinte:       ['#1f2530', '#191e28', '#2a3240', '#2c3443', '#404b5e', '#e9eef6', '#a3aec0', '#6ea8ff', '#07152c'],
    kupfer:      ['#2a2522', '#221e1b', '#37302b', '#39322d', '#4c433c', '#f3ebe4', '#b5a89d', '#f2934a', '#241002']
  };
  // Neue Paletten hängen sich hinten an die Liste aus core.js
  CK.themes.push({ id: 'tinte', name: CK.T('Blau', 'Blue'), need: {} }, { id: 'kupfer', name: CK.T('Kupfer', 'Copper'), need: { level: 18 } });
  const ALT = { graphit: 'obsidian', papier: 'asche', eisdiele: 'zucker', kirsche: 'magma', arkade: 'mitternacht', petrol: 'sunset' };
  const NAMEN = ['bg', 'case', 'deep', 'feld', 'line', 'ink', 'mute', 'acc', 'acci'], FEST = { b1: '#ff6b5e', b2: '#f0c04f', b3: '#5fbf85', b4: '#5fa8e8', b5: '#b18cf0' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const S = {}; // Kennung → {bg, …, h: [6 Stufen]}
  for (const [id, l] of Object.entries(P)) { const s = S[id] = { ...FEST, ...Object.fromEntries(NAMEN.map((n, i) => [n, l[i]])) }; s.h = [s.deep, mix(s.deep, s.acc, .25), mix(s.deep, s.acc, .58), s.acc, mix(s.acc, '#ffffff', .3), mix(s.acc, '#ffffff', .72)]; s.err = id === 'sunset' || id === 'magma' ? '#f0c04f' : id === 'kupfer' ? '#ff86a8' : '#ff7a6e'; }
  const css = s => `${NAMEN.concat('err', Object.keys(FEST)).map(n => `--${n}:${s[n]}`).join(';')};${s.h.map((f, i) => `--h${i}:${f}`).join(';')}`;
  const st = document.createElement('style'); st.textContent = `:root{${css(S.sunset)}}` + Object.entries(S).map(([id, s]) => `[data-set=${id}]${Object.entries(ALT).filter(a => a[1] === id).map(a => `,[data-set=${a[0]}]`).join('')}{${css(s)}}`).join(''); document.head.append(st);
  const satz = () => S[root.dataset.set] || S[ALT[root.dataset.set]] || S.sunset, cl = v => Math.max(0, Math.min(1, +v || 0));
  const memo = new Map(), stufe = (a, b, v) => { const k = Math.round(cl(v) * 60) / 60, id = a + b + k; let c = memo.get(id); if (!c) memo.set(id, c = mix(a, b, k)); return c; };
  CK.farbe = n => satz()[n]; CK.flamme = () => satz().h; CK.mix = (a, b, k) => stufe(a, b, k);
  CK.heat = v => stufe(satz().line, satz().acc, v); CK.heatRGB = v => rgb(CK.heat(v)); CK.heatText = v => stufe(satz().mute, satz().acc, v);
  CK.heatPalettes = Object.fromEntries(Object.entries(S).map(([id, s]) => [id, [s.bg, s.deep, s.line, s.mute, s.ink, s.acc]]));
}
