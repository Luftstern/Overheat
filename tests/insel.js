// Insel: Jedes gemalte Gebiet führt zu seiner Seite, auch der Berg. Klicks auf die Lava lösen den Ausbruch aus, 50 davon das Geheimnis, auf der Insel wie auf der Kraterseite.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
  const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; };
  for (const [w, h] of [[1366, 800], [1024, 768], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 500 }); p.on('pageerror', e => ok(e.message, false));
    for (const [z, ziel] of [['click', 'click-crater'], ['mind', 'mind-temple'], ['reflex', 'reflex-jungle'], ['type', 'type-shore']]) {
      await p.goto(url + '#start'); await p.waitForSelector('.scene.home .zone'); await p.waitForTimeout(500);
      // alle Punkte im Bild, an denen das gemalte Gebiet (nicht das Schild) oben liegt
      const pts = await p.evaluate(z => { const r = []; for (let y = 70; y < innerHeight - 90; y += 12) for (let x = 6; x < innerWidth; x += 12) { const e = document.elementFromPoint(x, y); if (e && !e.closest('[data-vulkan]') && e.closest(`.zone[data-z="${z}"]`)) r.push([x, y]); } return r; }, z);
      const q = pts[pts.length >> 1]; if (!q) { ok(`${w} px: ${z} ist anklickbar`, false); continue; }
      if (w < 500) await p.touchscreen.tap(...q); else await p.mouse.click(...q);
      await p.waitForTimeout(400); ok(`${w} px: ${z} (${pts.length} Punkte) führt zu ${ziel}`, (await p.evaluate(() => location.hash)) === '#' + ziel);
    }
   for (const seite of ['start', 'click-crater']) {
    await p.evaluate(() => localStorage.removeItem('klickwerk-v1')); await p.goto('about:blank'); await p.goto(url + '#' + seite); await p.waitForTimeout(700);
    const v = await p.evaluate(() => { const r = []; for (let y = 60; y < 460; y += 6) for (let x = 6; x < innerWidth; x += 8) { const e = document.elementFromPoint(x, y); if (e && e.closest('[data-volcano]')) r.push([x, y]); } return r[r.length >> 1]; }); // mittlerer Punkt, das Bild bewegt sich mit der Maus
    ok(`${w} px: ${seite}: Lava anklickbar`, !!v);
    if (v) { for (let i = 0; i < 50; i++) await p.mouse.click(...v); await p.waitForTimeout(600); ok(`${w} px: ${seite}: 50 Klicks wecken Krakatau`, await p.evaluate(() => localStorage['klickwerk-v1'].includes('krakatau')) && (await p.evaluate(() => location.hash)) === '#' + seite); }
   }
    await p.close();
  }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
