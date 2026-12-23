// Tippen wie am echten Gerät: Umlaute, Akzenttasten (tote Tasten), Handytastatur mit Wortvorschau. Aufruf: node tests/tippen.js
const { chromium } = require('playwright'), url = 'file://' + require('path').resolve(__dirname, '../index.html');
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const HANDY = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
(async () => {
  const b = await chromium.launch(), errs = [];
  const runde = async (name, text, tipp, o = {}, soll = 0) => {
    const c = await b.newContext({ viewport: { width: 1366, height: 800 }, ...o }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.waitForFunction(() => window.CK && document.querySelector('#app>*'));
    await p.evaluate(t => { CK.S.data.typing = { own: t }; CK.S.opts.tipptest = { modus: 'eigen' }; CK.on('finish', r => { window.R = r; }); CK.go('tipptest'); }, text); await p.waitForSelector('.g-tipptest .tt-view'); await p.waitForTimeout(200);
    if (o.isMobile) await p.tap('.tt-view');
    const cdp = await c.newCDPSession(p), bau = (t) => cdp.send('Input.imeSetComposition', { text: t, selectionStart: t.length, selectionEnd: t.length }), fest = t => cdp.send('Input.insertText', { text: t });
    await tipp(p, { bau, fest }); const r = await p.waitForFunction(() => window.R, null, { timeout: 4000 }).then(() => p.evaluate(() => R.facts.map(f => f.join(' ')).join(' · '))).catch(() => 'kein Ergebnis: ' + '');
    const m = /(\d+) \/ (\d+)/.exec(r); ok(m && +m[1] >= text.length && +m[1] <= text.length + soll && +m[2] === soll, `${name}: ${r || '–'} (Text ${text.length} Zeichen)`); await c.close();
  };
  const T1 = 'Über süße Äpfel für größere Öfen';
  await runde('Umlaute auf der PC-Tastatur', T1, p => p.keyboard.type(T1, { delay: 8 }));
  await runde('Umlaute als Zeichen ohne Taste', T1, async (p, k) => { for (const c of T1) await k.fest(c); });
  const T2 = 'Café à la crème';
  await runde('Akzenttasten', T2, async (p, k) => { for (const c of T2) { const d = c.normalize('NFD'); if (d.length > 1) { await k.bau({ '\u0301': '´', '\u0300': '`' }[d[1]]); await k.fest(c); } else await p.keyboard.type(c); } });
  await runde('Akzenttaste zurückgenommen', 'Cafe', async (p, k) => { await p.keyboard.type('Caf'); await k.bau('´'); await k.bau(''); await p.keyboard.type('e'); });
  const wort = async (k, w) => { for (let i = 1; i <= w.length; i++) await k.bau(w.slice(0, i)); };
  await runde('Handy: Wortvorschau', T1, async (p, k) => { const w = T1.split(' '); for (let i = 0; i < w.length; i++) { await wort(k, w[i]); await k.fest(w[i]); if (i < w.length - 1) await k.fest(' '); } }, HANDY);
  await runde('Handy: Wort und Leerzeichen auf einmal', 'Das ist gut', async (p, k) => { await wort(k, 'Das'); await k.fest('Das '); await wort(k, 'ist'); await k.fest('ist '); await wort(k, 'gut'); await k.fest('gut'); }, HANDY);
  await runde('Handy: Korrektur in der Vorschau', 'Baum fällt', async (p, k) => { await wort(k, 'Bajm'); await k.bau('Ba'); await k.bau('Bau'); await k.bau('Baum'); await k.fest('Baum'); await k.fest(' '); await wort(k, 'fällt'); await k.fest('fällt'); }, HANDY, 1);
  await runde('Handy: schlaue Anführungszeichen', '"Ja", er\'s da-hin', async (p, k) => { for (const c of '„Ja“, er’s da–hin') await k.fest(c); }, HANDY);
  { // Feld verlassen und wieder antippen
    const c = await b.newContext(HANDY), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url + '#tipptest'); await p.waitForSelector('.tt-view'); await p.tap('.tt-view'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(100); await p.tap('.tt-view'); ok(await p.evaluate(() => document.activeElement.id === 'typer'), 'Handy: Antippen holt die Tastatur zurück');
    const fs = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#typer')).fontSize)); ok(fs >= 16, `Handy: Eingabefeld ${fs}px, iOS zoomt nicht hinein`); await c.close(); }
  ok(!errs.length, 'Keine Skriptfehler ' + [...new Set(errs)].join(' | ')); await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
