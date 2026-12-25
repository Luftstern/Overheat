// Aufruf: node tests/kontrast.js [palette,palette] – misst den Kontrast aller sichtbaren Texte (ab 4,5, große ab 3) in allen zwölf Paletten auf Seiten und einigen Spielen.
const { chromium } = require('playwright'), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 900 } }); await p.goto(url); await p.waitForFunction(() => window.CK && document.querySelector('#app>*'));
  const sets = await p.evaluate(() => { CK.S.xp = 9e4; CK.S.cfg.calm = true; CK.S.games.cps = { '5-links': { best: 7, n: 2, sum: 13, hist: [{ t: 1, s: 6 }, { t: 2, s: 7 }] } }; CK.S.data.secrets = { krakatau: 1 }; return Object.keys(CK.heatPalettes); }).then(l => l.filter(s => !process.argv[2] || process.argv[2].split(',').includes(s)));
  for (const s of sets) {
    const aus = new Map(); await p.evaluate(s => { CK.S.cfg.set = s; CK.applySet(); }, s);
    for (const id of ['start', 'spiele', 'click-crater', 'modi', 'waechter', 'party', 'chaos', 'daily', 'rangliste', 'profil', 'statistik', 'erfolge', 'optionen', 'tipptest', 'cps', 'aim', 'schulte', 'minen', 'lichter', 'magma', 'rechnen', 'anagramm', 'rennen', 'alphabet', 'tastentest', 'fabrik', 'takt']) {
      await p.evaluate(i => CK.go(i), id); await p.waitForTimeout(130);
      for (const [t, k] of await p.evaluate(() => {
        const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d', { willReadFrequently: true }), rgba = f => { x.clearRect(0, 0, 1, 1); x.fillStyle = f; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
        const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, mix = (o, u) => [0, 1, 2].map(i => o[i] * o[3] + u[i] * (1 - o[3])), seite = rgba(getComputedStyle(document.documentElement).getPropertyValue('--bg')).slice(0, 3);
        const grund = e => { const l = []; for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') return null; const f = rgba(s.backgroundColor); if (f[3] > .01) { l.push(f); if (f[3] > .99) break; } } let g = seite; for (const f of l.reverse()) g = mix(f, g); return g; };
        const w = document.createTreeWalker(document.body, 4), out = []; while (w.nextNode()) { const t = w.currentNode.data.trim(), e = w.currentNode.parentElement; if (!t || !e || !e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('script,style,:disabled,[aria-disabled=true],svg,.zu')) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const s = getComputedStyle(e), g = grund(e); if (!g) continue; let op = 1; for (let n = e; n; n = n.parentElement) op *= +getComputedStyle(n).opacity; const f = rgba(s.color); f[3] *= op; const a = lum(mix(f, g)), h = lum(g), k = (Math.max(a, h) + .05) / (Math.min(a, h) + .05), px = parseFloat(s.fontSize), soll = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5; if (k < soll - .05) out.push([`${e.tagName.toLowerCase()}.${(e.getAttribute('class') || '').split(' ')[0]}<${(e.parentElement.getAttribute('class') || '').split(' ')[0]} „${t.slice(0, 18)}“`, k.toFixed(2)]); }
        return out;
      })) aus.set(id + ' ' + t, k);
    }
    console.log((aus.size ? 'FEHLER ' : 'ok   ') + s + (aus.size ? ` ${aus.size}: ` + [...aus].slice(0, 9).map(x => x.join(' ')).join(' | ') : '')); bad += aus.size;
  }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
