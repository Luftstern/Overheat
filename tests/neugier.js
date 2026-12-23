// Neugierige Klicks: Was klickbar aussieht, tut, was man erwartet. Aufruf: node tests/neugier.js [de|en]
// Läuft über einen eigenen kleinen Server: unter file:// verliert Chromium beim Neuladen manchmal den Speicher.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..'), TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYP[path.extname(f)] || 'text/plain' }); r.end(d); }); });
let url = ''; const EN = process.argv[2] === 'en';
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const stand = extra => JSON.stringify({ v: 1, xp: 900, rounds: 9, ach: { erste: 1 }, games: { cps: { '5-links': { best: 7, n: 2, sum: 13, hist: [{ t: Date.now() - 1e6, s: 6 }, { t: Date.now() - 5e5, s: 7 }] } } }, days: {}, data: {}, cfg: { lang: EN ? 'en' : 'de' }, ...extra });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); url = `http://127.0.0.1:${server.address().port}/index.html`;
  const b = await chromium.launch(), errs = [];
  const auf = async (hash, o = {}, extra) => { const c = await b.newContext({ viewport: { width: 1366, height: 800 }, ...o }); await c.addInitScript(s => { try { if (!localStorage['klickwerk-v1']) localStorage['klickwerk-v1'] = s; } catch { } }, stand(extra)); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url + '#' + hash); await p.waitForFunction(() => window.CK && document.querySelector('#app>*')); await p.waitForTimeout(300); return [p, c]; };
  const HANDY = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, hash = p => p.evaluate(() => location.hash);
  { // Sprache: der Klick auf die aktive Hälfte ändert nichts, der auf die andere schaltet um
    const [p, c] = await auf('start'), an = EN ? 'EN' : 'DE', aus = EN ? 'DE' : 'EN';
    await p.click(`.sprache span:text-is("${an}")`); await p.waitForTimeout(500); ok(await p.evaluate(() => CK.lang) === an.toLowerCase(), 'Klick auf die aktive Sprache ändert nichts');
    await p.evaluate(l => CK.setLang(l), an.toLowerCase()).catch(() => { }); await p.waitForTimeout(400); await p.click(`.sprache span:text-is("${aus}")`); await p.waitForTimeout(600); ok(await p.evaluate(() => CK.lang) === aus.toLowerCase(), 'Klick auf die andere Sprache schaltet um'); await c.close(); }
  for (const [w, o] of [['PC', {}], ['Handy', HANDY]]) {
    for (const i of [0, 1, 2, 3]) { // Schilder: aus einer Ecke hinfahren und klicken, ohne nachzuzielen
      const [p, c] = await auf('start', o); const [x, y, ziel] = await p.evaluate(i => { const s = document.querySelectorAll('.schild')[i], r = s.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, s.getAttribute('href')]; }, i);
      if (w === 'PC') { await p.mouse.move(100, 700); await p.mouse.move(x, y, { steps: 8 }); await p.waitForTimeout(400); await p.mouse.click(x, y); } else await p.touchscreen.tap(x, y); await p.waitForTimeout(300); ok(await hash(p) === ziel, `${w}: Schild ${ziel} trifft, wo man hinklickt`); await c.close(); }
    { const [p, c] = await auf('start', o); await p.locator('.f-home .f-three>*').first().click(); await p.waitForTimeout(200); ok(await hash(p) !== '#start', `${w}: Kachel im Tagesausbruch auf der Startseite führt weiter`);
      await p.goto(url + '#daily'); await p.waitForTimeout(200); await p.locator('.f-three>*').first().click(); await p.waitForTimeout(200); ok(!/#(start|daily)?$/.test(await hash(p)), `${w}: Kachel auf der Seite Heute öffnet das Spiel`); await c.close(); }
    { const [p, c] = await auf('start', o, { days: { [new Date().toLocaleDateString('sv')]: 1 } }); const x0 = await p.evaluate(() => CK.S.xp); await p.locator('.f-truhe').click(); await p.waitForTimeout(400); ok(await p.evaluate(() => CK.S.xp) > x0, `${w}: Klick auf die Tagestruhe öffnet sie`); await c.close(); }
  }
  { const [p, c] = await auf('start'); const nie = await p.evaluate(() => { const s = [...document.querySelectorAll('.side')].find(e => /Zuletzt gespielt|Recently played/.test(e.textContent)); return s ? [...s.querySelectorAll('a')].map(a => a.getAttribute('href').slice(1)).filter(id => CK.byId[id] && !CK.plays(CK.byId[id])) : []; }); ok(!nie.length, 'Unter „Zuletzt gespielt“ steht nur Gespieltes ' + nie); await c.close(); }
  for (const [w, o] of [['PC', {}], ['Handy', HANDY]]) { // Zeiger = Hand heißt: hier passiert etwas
    const [p, c] = await auf('start', o), lose = []; for (const id of await p.evaluate(() => Object.keys(CK.pages).filter(i => i !== 'onkey'))) { await p.evaluate(i => CK.go(i), id); await p.waitForTimeout(150);
      lose.push(...(await p.evaluate(() => { const r = []; for (const e of document.querySelectorAll('#app *')) { if (getComputedStyle(e).cursor !== 'pointer' || (e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer')) continue; const q = e.getBoundingClientRect(); if (q.width > 2 && q.height > 2 && !e.closest('a[href],button,input,select,label,summary,textarea,[data-volcano],[data-vulkan],[data-klick]')) r.push(e.tagName + '.' + (e.getAttribute('class') || '')); } return r; })).map(x => id + ' ' + x)); }
    ok(!lose.length, `${w}: Zeiger-Hand nur auf Knöpfen und Links ${lose.slice(0, 5)}`); await c.close(); }
  ok(!errs.length, 'Keine Skriptfehler ' + [...new Set(errs)].join(' | ')); await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
