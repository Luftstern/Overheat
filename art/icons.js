/* Overheat – Icons: kräftige Linien im 24er-Raster, 2 px, gerade Enden. Dazu die Rang-Zeichen.
   CK.art.icon(name) → SVG-String (currentColor) · CK.art.emblem(0..7) → SVG-String */
{
  const A = window.CK.art = window.CK.art || {};
  const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const strahlen = (r1, r2, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); return `M${(12 + c * r1).toFixed(2)} ${(12 + s * r1).toFixed(2)}L${(12 + c * r2).toFixed(2)} ${(12 + s * r2).toFixed(2)}`; }).join('');
  const STERN = 'M12 3l2.700 5.900 6.300.700-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.700z', DOK = 'M6 3h12v18H6z';
  const I = {
    home: 'M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z',
    games: 'M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z',
    trophy: 'M4 20v-7h5v7M9 20V6h6v14M15 20v-10h5v10M2.500 20h19',
    chart: 'M3 20h18M4 15.500l5-5 4 3.500 7-9',
    user: ring(12, 8, 4) + 'M4 21c.6-4.600 3.700-7 8-7s7.400 2.400 8 7',
    gear: ring(12, 12, 3.500) + ring(12, 12, 7) + strahlen(7, 10, 8),
    flame: 'M12 3v11' + ring(12, 17.500, 3.500) + 'M9 14.600V5.500a3 3 0 0 1 6 0v9.100',
    bolt: 'M13.500 3L5.500 13.500h6L10.500 21l8-10.500h-6z',
    clock: ring(12, 12, 9) + 'M12 6.500V12l4 2.500',
    target: ring(12, 12, 9) + ring(12, 12, 4.500) + ring(12, 12, .75),
    brain: 'M4 4h16v16H4zM4 9.330h16M4 14.660h16M9.330 4v16M14.660 4v16',
    keyboard: 'M2.500 6h19v12h-19zM6 10h1.500M10 10h1.500M14 10h1.500M18 10h.5M7 14.500h10',
    mouse: 'M6 9.500a6 6 0 0 1 12 0v5a6 6 0 0 1-12 0zM12 3.500v7M6 10.500h12',
    crown: 'M4 18.500h16M4 15.500V7l4.500 4L12 5l3.500 6L20 7v8.500z',
    lock: 'M5 10.500h14V21H5zM8 10.500V7.500a4 4 0 0 1 8 0v3M12 14v3.500',
    unlock: 'M5 10.500h14V21H5zM8 10.500V7a4 4 0 0 1 7.700-1.500M12 14v3.500',
    star: STERN, medalstar: STERN,
    search: ring(10.500, 10.500, 6.500) + 'M15.200 15.200L21 21',
    play: 'M7 4.500l12 7.500-12 7.500z', pause: 'M8 5v14M16 5v14',
    back: 'M20 12H4M10.500 5.500L4 12l6.500 6.500',
    retry: 'M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9.400M20 4v5.400h-5.400',
    share: 'M12 15V3.500M7.500 8L12 3.500 16.500 8M5 12v8.500h14V12',
    sound: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',
    mute: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM16 9.500l5 5M21 9.500l-5 5',
    calendar: 'M4 5.500h16V20H4zM4 10h16M8 3v4.500M16 3v4.500',
    dice: 'M4 4h16v16H4z' + ring(8.500, 8.500, .75) + ring(15.500, 15.500, .75) + ring(12, 12, .75),
    swords: 'M4 4l16 16M20 4L4 20M4 9V4h5M15 4h5v5',
    globe: ring(12, 12, 9) + 'M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
    code: 'M8 6.500L2.500 12 8 17.500M16 6.500l5.500 5.500-5.500 5.500M13.500 4.500l-3 15',
    check: 'M4.500 12.500l5 5L19.500 7', close: 'M5.500 5.500l13 13M18.500 5.500l-13 13', plus: 'M12 4.500v15M4.500 12h15',
    heart: 'M12 20l-8-8a4.700 4.700 0 0 1 8-5 4.700 4.700 0 0 1 8 5z',
    ghost: ring(9.500, 12, 6.500) + 'M14.500 5.700a6.500 6.500 0 1 1 0 12.600',
    shuffle: 'M3 7h4.500l9 10H21M3 17h4.500l2.500-2.800M14 9.800L16.500 7H21M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500',
    medal: ring(12, 14.500, 6) + 'M9 9.300L6 3h12l-3 6.300',
    palette: 'M3 8h18v8H3zM7.500 8v8M12 8v8M16.500 8v8',
    copy: 'M8.500 8.500H20V21H8.500zM15.500 8.500V3.500H4V16h4.500',
    info: ring(12, 12, 9) + 'M12 11v6M12 7v1.500',
    list: 'M4 6.500h16M4 12h16M4 17.500h16', menu: 'M4 6.500h16M4 12h16M4 17.500h16',
    filter: 'M4 6.500h16M7 12h10M10 17.500h4',
    eye: 'M2.500 12c5-7.500 14-7.500 19 0-5 7.500-14 7.500-19 0z' + ring(12, 12, 2.800),
    gift: 'M4 9h16v4H4zM5.500 13h13v8h-13zM12 9v12M12 9L8 4M12 9l4-5',
    pencil: 'M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z',
    trash: 'M4 6.500h16M9 6.500V3.500h6v3M6 6.500L7 21h10l1-14.500', save: DOK + 'M9 8h6M9 12h6M9 16h3'
  };
  // Bereiche und alte Namen
  Object.assign(I, { grid: I.games, shore: I.keyboard, crater: I.mouse, jungle: I.target, temple: I.brain });
  A.icon = name => `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="${I[name] || I.games}"/></svg>`;
  A.logo = () => ''; // Das Logo ist der Schriftzug

  /* Ränge: eine Tastenkappe, die von Rang zu Rang heißer wird. Auf ihr steht die Nummer des Rangs. */
  const STUFE = [0, 14, 30, 48, 68, 86, 100, 100];
  A.emblem = (i = 0) => {
    i = Math.max(0, Math.min(7, i | 0)); const k = STUFE[i] + '%', heiss = i > 3, w = i === 7, f = (h, c) => `color-mix(in srgb,${h} ${k},${c})`;
    return `<svg class="emblem" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true" focusable="false"><path d="M4 45l6-31q1-6 7-6h22q6 0 7 6l6 31q1 7-6 7H10q-7 0-6-7z" style="fill:${w ? 'var(--h4)' : f('var(--h2)', '#141315')}"/><path d="M12 13q1-6 7-6h18q6 0 7 6l3 21q1 6-6 6H15q-7 0-6-6z" style="fill:${w ? 'var(--h5)' : f('var(--h3)', '#37343a')}"/><path d="M18 8.500h20" stroke="#fff" stroke-opacity=".4" stroke-width="1.200" stroke-linecap="round"/><text x="28" y="33" text-anchor="middle" style="font:900 26px var(--display);fill:${heiss ? '#140806' : 'var(--ink)'}">${i + 1}</text></svg>`;
  };
}
