// Insel: Jedes gemalte Gebiet führt zu seiner Seite, auch der Vulkan selbst. Der Vulkan auf der Kraterseite bleibt das Geheimnis mit 50 Klicks.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), url = 'file://' + require('path').resolve(__dirname, '../index.html'); let bad = 0;
  const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; };
  for (const [w, h] of [[1366, 800], [1024, 768], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 500 }); p.on('pageerror', e => ok(e.message, false));
    for (const [z, ziel] of [['click', 'click-crater'], ['mind', 'mind-temple'], ['reflex', 'reflex-jungle'], ['type', 'type-shore']]) {
      await p.goto(url + '#start'); await p.waitForSelector('.scene.home .zone'); await p.waitForTimeout(500);
      // alle Punkte im Bild, an denen das gemalte Gebiet (nicht das Schild) oben liegt
      const pts = await p.evaluate(z => { const r = []; for (let y = 70; y < innerHeight - 90; y += 12) for (let x = 6; x < innerWidth; x += 12) { const e = document.elementFromPoint(x, y); if (e && e.closest(`.zone[data-z="${z}"]`)) r.push([x, y]); } return r; }, z);
      const q = pts[pts.length >> 1]; if (!q) { ok(`${w} px: ${z} ist anklickbar`, false); continue; }
      if (w < 500) await p.touchscreen.tap(...q); else await p.mouse.click(...q);
      await p.waitForTimeout(400); ok(`${w} px: ${z} (${pts.length} Punkte) führt zu ${ziel}`, (await p.evaluate(() => location.hash)) === '#' + ziel);
    }
    await p.goto(url + '#click-crater'); await p.waitForTimeout(500);
    const v = await p.evaluate(() => { const r = []; for (let y = 60; y < 330; y += 6) for (let x = 6; x < innerWidth; x += 8) { const e = document.elementFromPoint(x, y); if (e && e.closest('[data-volcano]')) r.push([x, y]); } return r[r.length >> 1]; }); // mittlerer Punkt, das Bild bewegt sich mit der Maus
    ok(`${w} px: Vulkan auf der Kraterseite da`, !!v);
    if (v) { for (let i = 0; i < 50; i++) await p.mouse.click(...v); await p.waitForTimeout(600); ok(`${w} px: 50 Klicks wecken Krakatau`, await p.evaluate(() => localStorage['klickwerk-v1'].includes('krakatau'))); }
    await p.close();
  }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
