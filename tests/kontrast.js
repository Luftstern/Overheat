// Aufruf: node tests/kontrast.js [palette,palette|alle] [seite,spiel,…] – misst den Kontrast aller sichtbaren Texte (ab 4,5, große ab 3): „Bunt“ mit der Szene jedes Spiels, die anderen neun Paletten auf den Seiten und zwölf Spielen.
// Der Grund kommt aus echten Bildpunkten: Jeder Text wird kurz in einer eigenen Signalfarbe gezeichnet, die Punkte direkt daneben sind sein Grund. So zählen auch schräge ::before-Flächen, Canvas und Überlagertes richtig.
// Liegt ein Text auf mehreren Farben (Streifen, Balken), zählt jede, die mindestens ein Achtel der Punkte direkt an der Schrift hat. Verdeckte Texte fallen weg.
const { chromium } = require('playwright'), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
const SEITEN = ['start', 'spiele', 'modi', 'waechter', 'party', 'chaos', 'daily', 'rangliste', 'profil', 'statistik', 'erfolge', 'optionen'], PROBE = ['tipptest', 'cps', 'aim', 'schulte', 'minen', 'lichter', 'magma', 'rechnen', 'anagramm', 'tastentest', 'fabrik', 'takt'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.CK && document.querySelector('#app>*'));
  const [sets, spiele] = await p.evaluate(() => { CK.S.xp = 9e4; CK.S.cfg.calm = true; CK.S.games.cps = { '5-links': { best: 7, n: 2, sum: 13, hist: [{ t: 1, s: 6 }, { t: 2, s: 7 }] } }; CK.S.data.secrets = { krakatau: 1 }; return [Object.keys(CK.heatPalettes), CK.games.map(g => g.id)]; });
  await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}#schnitt{display:none!important}html.mess *{-webkit-text-fill-color:var(--sig,#ff00fe)!important;text-shadow:none!important}html.mess ::placeholder{-webkit-text-fill-color:#ff00fe!important}' });
  const nur = process.argv[2] && process.argv[2] !== 'alle' ? process.argv[2].split(',') : sets, wo = process.argv[3] && process.argv[3].split(',');
  const misst = async () => {
    await p.evaluate(() => { let n = 0; const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) if (w.currentNode.data.trim()) { const e = w.currentNode.parentElement, k = n++ % 150; e.dataset.sig = k; e.style.setProperty('--sig', `rgb(255,${k % 10 * 4},${255 - (k / 10 | 0) * 4})`); } document.documentElement.classList.add('mess'); }); const bild = (await p.screenshot({ type: 'png' })).toString('base64');
    return p.evaluate(async bild => {
      document.documentElement.classList.remove('mess'); const bm = await createImageBitmap(await (await fetch('data:image/png;base64,' + bild)).blob()), v = document.createElement('canvas'); v.width = bm.width; v.height = bm.height; const x = v.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0);
      const p1 = document.createElement('canvas'); p1.width = p1.height = 1; const y = p1.getContext('2d', { willReadFrequently: true }), rgba = f => { y.clearRect(0, 0, 1, 1); y.fillStyle = f; y.fillRect(0, 0, 1, 1); const d = y.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, out = [], w = document.createTreeWalker(document.body, 4), kopf = document.querySelector('#top').getBoundingClientRect().bottom;
      while (w.nextNode()) {
        const n = w.currentNode, t = n.data.trim(), e = n.parentElement; if (!t || !e || !e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('script,style,:disabled,[aria-disabled=true],svg,option')) continue;
        const q = document.createRange(); q.selectNodeContents(n); const r = q.getClientRects()[0]; if (!r) continue; const L = Math.max(0, Math.floor(r.left)), T = Math.max(0, Math.floor(r.top)), W = Math.min(v.width, Math.ceil(r.right)) - L, H = Math.min(v.height, Math.ceil(r.bottom)) - T; if (W < 3 || H < 6 || r.bottom > innerHeight + 1 || (scrollY && r.top < kopf && !e.closest('#top,#toasts'))) continue; // angeschnittene Zeilen stehen in der nächsten Fensterhöhe ganz da
        if ([[.5, .5], [0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => { const h = document.elementFromPoint(r.left + 2 + a * (r.width - 4), r.top + 2 + b * (r.height - 4)); if (!h || h === e || h.contains(e) || e.contains(h)) return false; if (e.closest('.vgl') && h.closest('.vgl')) return true; for (let m = h; m && !m.contains(e); m = m.parentElement) if (/sticky|fixed/.test(getComputedStyle(m).position)) return true; return false; })) continue; // teils unter einer klebenden Leiste oder dem Vergleichsbalken (dessen Text steht doppelt da, einmal auf dem Balken): ihr Rand ist nicht der Grund
        const d = x.getImageData(L, T, W, H).data, z = new Map(); let sig = 0, ges = 0; const da = new Uint8Array(W * H), k0 = +e.dataset.sig, sg = k0 % 10 * 4, sb = 255 - (k0 / 10 | 0) * 4, s = getComputedStyle(e); let op = 1; for (let m = e; m; m = m.parentElement) op *= +getComputedStyle(m).opacity;
        for (let i = 0; i < W * H; i++) if (d[i * 4] > 235 && d[i * 4 + 1] < 42 && d[i * 4 + 2] > 190) { da[i] = 1; if (d[i * 4] > 252 && Math.abs(d[i * 4 + 1] - sg) < 2 && Math.abs(d[i * 4 + 2] - sb) < 2) { da[i] = 2; sig++; } }
        if (op > .95 && sig < 3) continue; // verdeckt oder abgeschnitten
        const nah = (i, j) => { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) if (i + a >= 0 && i + a < W && j + b >= 0 && j + b < H && da[(j + b) * W + i + a] === 2) return true; return false; }; // nur was direkt an der Schrift liegt
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = j * W + i; if (da[o] || op > .95 && !nah(i, j)) continue; const k = d[o * 4] << 16 | d[o * 4 + 1] << 8 | d[o * 4 + 2]; ges++; z.set(k, (z.get(k) || 0) + 1); }
        if (op <= .95) { // halb durchsichtige Schrift: ihre eigenen Mischfarben (auf der Linie vom Grund zur Signalfarbe) gehören nicht zum Grund
          const g0 = [...z].sort((a, b) => b[1] - a[1])[0]; if (!g0) continue; const a = [g0[0] >> 16, g0[0] >> 8 & 255, g0[0] & 255], v = [255 - a[0], sg - a[1], sb - a[2]], q2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2;
          for (const c of [...z.keys()]) { const u = [(c >> 16) - a[0], (c >> 8 & 255) - a[1], (c & 255) - a[2]], t = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / q2; if (t > .04 && Math.hypot(...u.map((x, i) => x - t * v[i])) < 12) z.delete(c); } }
        const f = rgba(s.webkitTextFillColor || s.color), px = parseFloat(s.fontSize), soll = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5; let k = 99, gf = '';
        for (const [c, m] of z) if (m >= ges / 8) { const g = [c >> 16, c >> 8 & 255, c & 255], v = f.slice(0, 3).map((a, i) => a * f[3] * op + g[i] * (1 - f[3] * op)), a = lum(v), h = lum(g), q = (Math.max(a, h) + .05) / (Math.min(a, h) + .05); if (q < k) { k = q; gf = '#' + c.toString(16).padStart(6, '0'); } }
        if (k < soll - .05) out.push([`${e.tagName.toLowerCase()}.${(e.getAttribute('class') || '').split(' ')[0]}<${(e.parentElement.getAttribute('class') || '').split(' ')[0]} „${t.slice(0, 18)}“`, `${k.toFixed(2)} auf ${gf}`]);
      } return out;
    }, bild);
  };
  for (const s of sets.filter(s => nur.includes(s))) {
    const aus = new Map(); await p.evaluate(s => { CK.S.cfg.set = s; CK.applySet(); }, s);
    for (const id of wo || [...SEITEN, ...(s === 'sunset' ? spiele : PROBE)]) {
      await p.evaluate(i => CK.go(i), id); await p.waitForTimeout(150);
      const hoch = await p.evaluate(() => Math.min(8, Math.ceil(document.documentElement.scrollHeight / (innerHeight - 170)))); // lange Seiten in Fensterhöhen
      for (let i = 0; i < hoch; i++) { if (i) { await p.evaluate(i => scrollTo(0, i * (innerHeight - 170)), i); await p.waitForTimeout(60); } for (const [t, k] of await misst()) aus.set(id + ' ' + t, k); }
    }
    // Ergebnis: je Szene ein Spiel, erste Runde und neuer Rekord
    if (!wo || wo.includes('ergebnis')) for (const id of await p.evaluate(s => { const da = new Set(); return CK.games.filter(g => { const z = s === 'sunset' ? CK.szenenName(g.id) : 'x', n = !!g.par && !da.has(z); if (n) da.add(z); return n; }).map(g => g.id); }, s)) for (const f of [1, 1.4]) {
      await p.evaluate(([id, f]) => { const g = CK.byId[id], m = g.mount, P = CK.parOf(g, CK.variant(g, CK.optsOf(g))); let c; g.mount = x => { c = x; m(x); }; CK.go(id); return new Promise(r => setTimeout(() => { if (!c) CK.route(); g.mount = m; c.start(); c.finish({ score: Math.max(1, Math.round(g.better === 'low' ? P / f : P * f)), facts: [['Treffer', '12'], ['Fehler', '3']], note: 'Probe' }); r(); }, 90)); }, [id, f]); await p.waitForTimeout(250); await p.evaluate(() => document.querySelectorAll('.modal .btn').forEach(b => b.click())); if (!await p.evaluate(() => !!document.querySelector('.stage>.result'))) { bad++; console.log('FEHLER kein Ergebnis bei ' + id); }
      for (const [t, k] of await misst()) aus.set(`Ergebnis ${id}${f > 1 ? ' Rekord' : ''} ${t}`, k);
    }
    console.log((aus.size ? 'FEHLER ' : 'ok   ') + s + (aus.size ? ` ${aus.size}:\n       ` + [...aus].slice(0, 40).map(x => x.join(' ')).join('\n       ') : '')); bad += aus.size;
  }
  if (errs.length) { bad++; console.log('FEHLER Skript: ' + [...new Set(errs)].join(' | ')); }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
