/* Overheat – Icons: Linien im 24er-Raster, 2 px, gerade Enden. CK.art.icon(name) → SVG-String (currentColor), unbekannt → '' */
{
  const A = window.CK.art = window.CK.art || {};
  const ring = r => `M${12 - r} 12a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, LAUT = 'M4 9.500h3.500L12 5.500v13l-4.500-4H4z';
  const I = {
    gear: ring(3) + ring(7) + Array.from({ length: 8 }, (_, i) => { const c = Math.cos(i * Math.PI / 4), s = Math.sin(i * Math.PI / 4); return `M${(12 + c * 7).toFixed(2)} ${(12 + s * 7).toFixed(2)}L${(12 + c * 10).toFixed(2)} ${(12 + s * 10).toFixed(2)}`; }).join(''),
    sound: LAUT + 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11', mute: LAUT + 'M16 9.500l5 5M21 9.500l-5 5', check: 'M4.500 12.500l5 5L19.500 7'
  };
  A.icon = name => Object.hasOwn(I, name) ? `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="${I[name]}"/></svg>` : '';
}
