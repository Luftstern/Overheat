// Startseite: Sie ist der Tipptest, tippen startet die Runde. Dazu Spalten darunter, Spieleliste mit Suche, alte Adressen, Menü und 50 Klicks auf das Logo.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
  const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; };
  await Promise.all([[1366, 800], [390, 844]].map(async ([w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), p = await c.newPage(); p.on('pageerror', e => ok(`${w} px: ${e.message}`, false));
    await p.goto(url); await p.waitForSelector('.st-unten');
    ok(`${w} px: Start zeigt den Tipptest und drei Spalten, nichts läuft über`, await p.evaluate(() => CK.cur.g.id === 'tipptest' && document.querySelectorAll('.st-unten section').length === 3 && document.documentElement.scrollWidth <= innerWidth));
    ok(`${w} px: keine Bilder auf der Seite`, await p.evaluate(() => !document.querySelector('#app img')));
    const erstes = await p.evaluate(() => document.querySelector('.g-tipptest .w').textContent.trim()); await p.keyboard.type(erstes[0]); await p.waitForTimeout(150);
    ok(`${w} px: Tippen startet die Runde`, await p.evaluate(() => document.body.classList.contains('playing'))); await p.keyboard.press('Tab');
    if (w > 900) {
      const alle = await p.evaluate(() => [CK.games.length, document.querySelectorAll('#lliste .l-sp').length]); ok(`Liste links nennt alle ${alle[0]} Spiele`, alle[0] === alle[1]);
      await p.click('#lsuche'); await p.keyboard.type('schach'); ok('Suche engt die Liste ein', await p.evaluate(() => { const l = [...document.querySelectorAll('#lliste .l-sp')]; return l.length > 0 && l.length < 5 && l[0].dataset.g === 'lore'; }));
      await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok('Eingabetaste öffnet den Treffer', await p.evaluate(() => CK.cur && CK.cur.g.id === 'lore'));
    }
    for (const [alt, gruppe] of [['type-shore', 'type'], ['click-crater', 'click'], ['reflex-jungle', 'reflex'], ['mind-temple', 'mind']]) { await p.evaluate(a => { location.hash = a; }, alt); await p.waitForTimeout(150); ok(`${w} px: #${alt} führt zu den Spielen`, await p.evaluate(g => { const hr = new Set([...document.querySelectorAll('#app a[href]')].map(a => a.getAttribute('href').slice(1))); return !CK.cur && CK.games.filter(x => x.group === g).every(x => hr.has(x.id)); }, gruppe)); }
    const menu = await p.evaluate(() => [...document.querySelectorAll('header nav a')].map(a => a.getAttribute('href'))); ok(`${w} px: Menü ${menu}`, menu.join() === '#start,#spiele,#modi,#daily,#rangliste,#profil');
    for (const m of menu) { await p.click(`header nav a[href="${m}"]`); await p.waitForTimeout(150); ok(`${w} px: Menü ${m} öffnet und ist markiert`, await p.evaluate(m => location.hash === m && document.querySelector(`header nav a[href="${m}"]`).getAttribute('aria-current') === 'page' && document.querySelector('#app').innerText.length > 80, m)); }
    await p.evaluate(() => CK.go('spiele')); await p.waitForTimeout(100); const logo = p.locator('.logo:visible').first(); for (let i = 0; i < 50; i++) await logo.click({ noWaitAfter: true }); await p.waitForTimeout(500);
    ok(`${w} px: 50 Klicks auf das Logo wecken die geheime Palette`, await p.evaluate(() => CK.unlocked('krakatau'))); await c.close();
  }));
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
