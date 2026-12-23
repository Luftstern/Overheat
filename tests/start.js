// Startseite: Wort tippen startet ein Spiel, 3D-Tastatur reagiert und ruht danach, alte Adressen und das Menü führen richtig, 50 Klicks auf das Logo schalten die geheime Palette frei.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--disable-3d-apis'] }), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
  const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; };
  for (const [w, h] of [[1366, 800], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), p = await c.newPage(); p.on('pageerror', e => ok(e.message, false));
    await p.goto(url); await p.waitForSelector('.st-hero h1');
    ok(`${w} px: Start ist eine eigene Seite`, await p.evaluate(() => !CK.cur && document.querySelectorAll('.st-wand a').length === 7 && document.querySelectorAll('.st-fuenf a').length === 5 && document.querySelectorAll('.st-zwei h2').length === 2 && document.documentElement.scrollWidth <= innerWidth));
    for (const [wort, id] of [['tippen', 'tipptest'], ['klicken', 'cps'], ['zielen', 'aim'], ['merken', 'sequenz'], ['schacht', 'lore'], ['xxtaklicken', 'cps']]) { await p.keyboard.type(wort); await p.waitForFunction(id => window.CK.cur && CK.cur.g.id === id, id, { timeout: 5000 }).catch(() => {}); ok(`${w} px: „${wort}“ tippen startet ${id}`, await p.evaluate(id => location.hash === '#' + id && CK.cur && CK.cur.g.id === id, id)); await p.evaluate(() => CK.go('start')); await p.waitForSelector('.st-hero h1'); }
    await p.keyboard.type('klicke'); await p.keyboard.press('Backspace'); ok(`${w} px: Rücktaste nimmt einen Buchstaben zurück`, await p.evaluate(() => document.querySelectorAll('.st-woerter .an').length) === 5); await p.keyboard.press('Escape');
    const z = p.locator('[data-w=zufall]'); w < 500 ? await z.tap() : await z.click(); await p.waitForFunction(() => !!CK.cur, null, { timeout: 5000 }).catch(() => {}); ok(`${w} px: „zufall“ startet irgendein Spiel`, await p.evaluate(() => !!CK.cur)); await p.evaluate(() => CK.go('start')); await p.waitForSelector('.st-hero h1');
    await p.click('.st-kopf [data-z=mind]'); ok(`${w} px: Filter zeigt nur den Bereich`, await p.evaluate(() => [...document.querySelectorAll('.st-wand a')].every(a => CK.byId[a.hash.slice(1)].group === 'mind')));
    await p.evaluate(() => { location.hash = 'tipptest'; }); await p.waitForSelector('.g-tipptest .w'); ok(`${w} px: #tipptest ist die Spielseite`, await p.evaluate(() => CK.cur.g.id) === 'tipptest');
    for (const [alt, gruppe] of [['type-shore', 'type'], ['click-crater', 'click'], ['reflex-jungle', 'reflex'], ['mind-temple', 'mind']]) { await p.evaluate(a => { location.hash = a; }, alt); await p.waitForTimeout(150); ok(`${w} px: #${alt} zeigt seinen Bereich`, await p.evaluate(g => { const l = CK.games.filter(x => x.group === g), hr = new Set([...document.querySelectorAll('#app a[href]')].map(a => a.getAttribute('href').slice(1))); return !CK.cur && l.every(x => hr.has(x.id)); }, gruppe)); }
    const menu = await p.evaluate(() => [...document.querySelectorAll('header nav a')].map(a => a.getAttribute('href'))); ok(`${w} px: Menü ${menu}`, menu.join() === '#start,#spiele,#modi,#daily,#rangliste,#profil');
    for (const m of menu) { await p.click(`header nav a[href="${m}"]`); await p.waitForTimeout(150); ok(`${w} px: Menü ${m} öffnet und ist markiert`, await p.evaluate(m => location.hash === m && document.querySelector(`header nav a[href="${m}"]`).getAttribute('aria-current') === 'page' && document.querySelector('#app').innerText.length > 80, m)); }
    await p.evaluate(() => CK.go('spiele')); await p.waitForTimeout(100); for (let i = 0; i < 50; i++) { await p.click('header .logo', { noWaitAfter: true }); } await p.waitForTimeout(500);
    ok(`${w} px: 50 Klicks auf das Logo wecken die geheime Palette`, await p.evaluate(() => CK.unlocked('krakatau'))); await c.close();
  }
  { // 3D-Tastatur: mit Software-WebGL, darum langsam
    const g = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await g.newPage({ viewport: { width: 900, height: 700 } }); p.on('pageerror', e => ok(e.message, false));
    await p.addInitScript(() => { window.bilder = 0; const f = WebGL2RenderingContext.prototype.drawElements; WebGL2RenderingContext.prototype.drawElements = function (...a) { window.bilder++; return f.apply(this, a); }; });
    await p.goto(url); await p.waitForSelector('.st-3d.da', { timeout: 20000 }); ok('3D: Leinwand erscheint', true);
    const ruht = async () => { for (let i = 0; i < 60; i++) { const a = await p.evaluate(() => window.bilder); await p.waitForTimeout(400); if (await p.evaluate(() => window.bilder) === a) return true; } return false; };
    ok('3D: ruht nach dem Auftakt', await ruht()); let a = await p.evaluate(() => window.bilder); await p.keyboard.press('q'); await p.waitForTimeout(300); ok('3D: Tastendruck zeichnet', await p.evaluate(() => window.bilder) > a); ok('3D: kühlt ab und ruht wieder', await ruht());
    const feld = await p.evaluate(() => { for (let y = 200; y < 600; y += 6) for (let x = 100; x < 850; x += 6) if (CK.buehne3d.ueber(x, y)) return [x + 14, y + 10]; }); await p.mouse.click(...feld); a = await p.evaluate(() => window.bilder); await p.waitForTimeout(300); ok('3D: Klick auf eine Taste drückt sie', await p.evaluate(() => window.bilder) > a);
    await ruht(); await p.evaluate(() => scrollTo(0, 2000)); await ruht(); a = await p.evaluate(() => window.bilder); await p.keyboard.press('w'); await p.waitForTimeout(400); ok('3D: außer Sicht wird nicht gezeichnet', await p.evaluate(() => window.bilder) === a);
    await p.evaluate(() => CK.go('spiele')); await p.waitForTimeout(200); await p.evaluate(() => CK.go('start')); await p.waitForSelector('.st-3d.da'); ok('3D: kommt nach dem Zurückgehen wieder', true);
    await p.evaluate(() => { CK.S.cfg.calm = true; CK.go('spiele'); }); await p.waitForTimeout(200); await p.evaluate(() => CK.go('start')); await p.waitForTimeout(500); ok('Ruhe-Modus: Standbild statt 3D', await p.evaluate(() => !document.querySelector('.st-3d') && document.querySelector('.st-bild').naturalWidth > 0)); await g.close();
  }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
