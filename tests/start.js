// Startseite: #start ist der Tipptest, alte Adressen und das Menü führen richtig, 50 Klicks auf das Logo schalten die geheime Palette frei.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
  const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; };
  for (const [w, h] of [[1366, 800], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), p = await c.newPage(); p.on('pageerror', e => ok(e.message, false));
    await p.goto(url); await p.waitForSelector('.g-tipptest .w'); if (w < 500) await p.locator('.stage').tap();
    const wort = await p.evaluate(() => document.querySelector('.g-tipptest .w').textContent); await p.keyboard.type(wort + ' ', { delay: 40 });
    ok(`${w} px: Seite auf, lostippen`, await p.evaluate(() => CK.cur.state) === 'playing');
    ok(`${w} px: Rekorde zählen unter „tipptest“`, await p.evaluate(() => CK.cur.g.id) === 'tipptest'); await p.evaluate(() => CK.route());
    for (const [alt, gruppe] of [['type-shore', 'type'], ['click-crater', 'click'], ['reflex-jungle', 'reflex'], ['mind-temple', 'mind']]) { await p.evaluate(a => { location.hash = a; }, alt); await p.waitForTimeout(150); ok(`${w} px: #${alt} zeigt seinen Bereich`, await p.evaluate(g => { const l = CK.games.filter(x => x.group === g), hr = new Set([...document.querySelectorAll('#app a[href]')].map(a => a.getAttribute('href').slice(1))); return !CK.cur && l.every(x => hr.has(x.id)); }, gruppe)); }
    const menu = await p.evaluate(() => [...document.querySelectorAll('header nav a')].map(a => a.getAttribute('href'))); ok(`${w} px: Menü ${menu}`, menu.join() === '#start,#spiele,#modi,#daily,#rangliste,#profil');
    for (const m of menu) { await p.click(`header nav a[href="${m}"]`); await p.waitForTimeout(150); ok(`${w} px: Menü ${m} öffnet und ist markiert`, await p.evaluate(m => location.hash === m && document.querySelector(`header nav a[href="${m}"]`).getAttribute('aria-current') === 'page' && document.querySelector('#app').innerText.length > 80, m)); }
    await p.evaluate(() => CK.go('spiele')); await p.waitForTimeout(100); for (let i = 0; i < 50; i++) { await p.click('header .logo', { noWaitAfter: true }); } await p.waitForTimeout(500);
    ok(`${w} px: 50 Klicks auf das Logo wecken die geheime Palette`, await p.evaluate(() => CK.unlocked('krakatau'))); await c.close();
  }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
