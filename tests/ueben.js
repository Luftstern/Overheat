// Übungsrunde im Tipptest: „Diese Wörter üben“ spielt eine Runde, die weder Rekord noch Rundenzahl noch XP ändert.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 800 } }); let bad = 0; const ok = (n, x) => { console.log((x ? 'ok   ' : 'FEHLER ') + n); if (!x) bad++; }; p.on('pageerror', e => ok(e.message, false));
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + '#tipptest'); await p.waitForSelector('.tt-view');
  await p.evaluate(() => { CK.S.xp = 50; CK.S.opts.tipptest = { modus: 'woerter', anzahl: 25 }; CK.route(); }); await p.waitForTimeout(300);
  const lauf = async fehler => { for (let j = 0; !await p.$('.result'); j++) { const t = await p.evaluate(n => { const e = document.querySelectorAll('.g-tipptest .w')[n]; return e && e.textContent; }, j); if (!t) break; await p.keyboard.type((fehler && j % 6 === 2 ? 'x' + t.slice(1) : t) + ' ', { delay: 20 }); } await p.waitForSelector('.result'); await p.waitForTimeout(1200); };
  const stand = () => p.evaluate(() => JSON.stringify([CK.S.games.tipptest, CK.S.rounds, CK.S.xp]));
  await lauf(true); const vor = await stand(); ok('Normale Runde zählt', JSON.parse(vor)[1] === 1);
  await p.evaluate(() => { document.querySelectorAll('.modal button').forEach(x => x.click()); document.querySelector('.tt-ueben').click(); }); await p.waitForTimeout(300); ok('Übungsrunde startet', !await p.$('.result'));
  await lauf(false); ok('Übungsrunde ändert Rekord, Runden und XP nicht', await stand() === vor);
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
