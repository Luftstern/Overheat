// Alle Seiten und Spiele auf allen Größen: 320 bis 2560 px, Handy quer, Zoom 125 und 150 %. Aufruf: node tests/breiten.js [seiten|spiele] [de|en]
// Prüft: kein Seitwärtsscrollen, kein abgeschnittener Knopftext, Touch-Ziele, und quer am Handy passt die Bühne samt Los-Knopf ins Bild.
const { chromium } = require('playwright'), url = 'file://' + require('path').resolve(__dirname, '../index.html'), WAS = process.argv[2] || 'alles', L = process.argv[3] || 'de';
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const M = { hasTouch: true, isMobile: true };
const GR = [['320', 320, 640, M], ['390', 390, 844, M], ['Handy quer', 844, 390, M], ['klein quer', 667, 375, M], ['768', 768, 1024, M], ['Zoom 150 %', 911, 533, {}, 1.5], ['Zoom 125 %', 1093, 640, {}, 1.25], ['1366', 1366, 768, {}], ['1920', 1920, 1080, {}], ['2560', 2560, 1440, {}]].filter(g => !process.env.GR || process.env.GR.split(',').includes(g[0]));
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [name, w, hh, o, z] of GR) {
    const c = await b.newContext({ viewport: { width: w, height: hh }, deviceScaleFactor: z || 1, ...o }); await c.addInitScript(l => { try { localStorage['klickwerk-v1'] = JSON.stringify({ v: 1, xp: 90000, rounds: 90, name: 'Maximiliane-Sophie', ach: {}, games: { cps: { '5-links': { best: 7, n: 2, sum: 13, hist: [{ t: 1, s: 6 }, { t: 2, s: 7 }] } } }, days: {}, data: {}, cfg: { lang: l } }); } catch { } }, L);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); await p.goto(url); await p.waitForFunction(() => window.CK && document.querySelector('#app>*'));
    const messen = spiel => p.evaluate(spiel => {
      const out = [], d = document.documentElement, vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > .05; };
      if (d.scrollWidth > innerWidth) { const e = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return vis(e) && r.right > innerWidth + 1; }).pop(); out.push(`${d.scrollWidth - innerWidth} px zu breit (${e ? e.tagName + '.' + (e.getAttribute('class') || '') : '?'})`); }
      for (const e of document.querySelectorAll('#app button,#app a.btn,#top a,#top button,#app .btn')) if (vis(e) && e.scrollWidth > e.clientWidth + 2 && e.textContent.trim() && getComputedStyle(e).overflowX !== 'visible') out.push('abgeschnitten: ' + e.textContent.trim().slice(0, 24));
      if (matchMedia('(pointer:coarse)').matches) for (const e of document.querySelectorAll('#app .btn,#top a,#top button')) if (vis(e)) { const r = e.getBoundingClientRect(); if (r.height < 40 || r.width < 40) out.push(`klein ${r.width | 0}×${r.height | 0}: ${(e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 20)}`); }
      if (spiel && innerHeight < 480) { const st = document.querySelector('.stage'), top = document.querySelector('#top'), nav = [...document.querySelectorAll('nav')].filter(vis).map(n => n.getBoundingClientRect()).find(r => r.top > innerHeight / 2 && r.height < 120), frei = innerHeight - (nav ? nav.height : 0) - 0; const r = st.getBoundingClientRect(); if (!/^#(tastentest|fabrik|reaktion)$/.test(location.hash) && r.height > frei + 70) out.push(`Bühne ${r.height | 0} px hoch, frei ${frei | 0}`); }
      return [...new Set(out)].slice(0, 4);
    }, spiel);
    const z2 = [];
    if (WAS !== 'spiele') for (const id of await p.evaluate(() => Object.keys(CK.pages).filter(i => i !== 'onkey'))) { await p.evaluate(i => CK.go(i), id); await p.waitForTimeout(140); for (const f of await messen(false)) z2.push(id + ' ' + f); }
    if (WAS !== 'seiten') for (const id of await p.evaluate(() => CK.games.map(g => g.id))) { await p.evaluate(i => CK.go(i), id); await p.waitForTimeout(140); for (const f of await messen(true)) z2.push(id + ' ' + f); }
    ok(!z2.length, `${name} px ${w}×${hh}${z2.length ? ': ' + z2.length + '\n       ' + z2.join('\n       ') : ''}`); await c.close();
  }
  ok(!errs.length, 'Keine Skriptfehler ' + [...new Set(errs)].join(' | ')); await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
