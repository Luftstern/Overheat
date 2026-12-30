// Tastentest: Bauform wählen, einzelne Tasten abwählen, offene Tasten auf einmal abwählen, Auswahl bleibt gespeichert, gedrückte Taste kommt zurück.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; }, url = 'file://' + require('path').resolve(__dirname, '../index.html') + '#tastentest';
  for (const [w, h] of [[1366, 800], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => ok(e.message, false)); await p.goto(url); await p.waitForSelector('[data-form]');
    const n = () => p.textContent('[data-n]'), klick = s => p.evaluate(s => document.querySelector(s).click(), s);
    const alle = +(await n()).split('/')[1]; ok(`${w} px: volle Tastatur, ${alle} Tasten`, alle === (w > 1000 ? 105 : 88));
    await klick('[data-form="3"]'); ok(`${w} px: 60 % hat 62 Tasten`, await n() === '0/62');
    await klick('[data-c=IntlBackslash]'); ok(`${w} px: angeklickte Taste zählt nicht`, await n() === '0/61');
    await p.reload(); await p.waitForSelector('[data-form]'); ok(`${w} px: Auswahl bleibt nach dem Neuladen`, await n() === '0/61');
    await p.keyboard.press('F5'); ok(`${w} px: gedrückte Taste kommt zurück`, await n() === '1/62');
    await p.keyboard.press('a'); await klick('[data-rest]'); ok(`${w} px: offene Tasten abwählen macht fertig`, await n() === '2/2' && /Nichts/.test(await p.textContent('[data-offen]')));
    await klick('[data-form="0"]'); ok(`${w} px: Voll holt alles zurück`, await n() === '2/' + alle); ok(`${w} px: nichts läuft über`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const schild = () => p.evaluate(() => getComputedStyle(document.querySelector('[data-c=MetaRight] i'), '::after').content); await klick('[data-c=MetaRight]'); ok(`${w} px: Win wird per Klick zu Fn`, await schild() === '"Fn"' && await n() === '2/' + (alle - 1)); await klick('[data-c=MetaRight]'); ok(`${w} px: noch ein Klick holt Win zurück`, await schild() !== '"Fn"' && await n() === '2/' + alle);
    await klick('[data-form="2"]'); if (process.env.BILD) await p.screenshot({ path: `${process.env.BILD}tt-neu-${w}.png`, fullPage: true }); await p.close();
  }
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
