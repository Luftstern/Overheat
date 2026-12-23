// Aufruf: node tests/englisch.js [spiel …]  Spielt auf Englisch bis zum Ergebnis und sucht dabei laufend nach deutschen Resten.
// Getippte Texte sind ausgenommen: halb getippt bleibt von „under“ ein „der“ stehen.
const { chromium } = require('playwright'), path = require('path'), url = 'file://' + path.resolve(__dirname, '../index.html');
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const play = {
  cps: async p => { await p.click('.opt button:text-is("1 s")'); const b = await p.locator('.pad').boundingBox(); while (await p.$('.pad')) { await p.mouse.click(b.x + 90, b.y + 90); await p.waitForTimeout(50); } },
  doppelklick: async p => { const b = await p.locator('.pad').boundingBox(); for (let i = 0; i < 10; i++) { await p.mouse.dblclick(b.x + 90, b.y + 90, { delay: 45 }); await p.waitForTimeout(550); } },
  leertaste: async p => { await p.click('.opt button:text-is("5 s")'); while (await p.$('.pad')) { await p.keyboard.press('Space'); await p.waitForTimeout(80); } },
  alphabet: async p => { for (const c of 'abcxdefghijklmnopqrstuvwxyz') await p.keyboard.type(c, { delay: 20 }); },
  tipptest: async p => { await p.click('.play button:text-is("Words")'); await p.click('.play button:text-is("10")'); await p.keyboard.type('q'); await p.keyboard.press('Backspace'); for (let i = 0; i < 10; i++) { const w = await p.evaluate(k => document.querySelectorAll('.g-tipptest .w')[k]?.textContent, i); if (w) await p.keyboard.type(w + ' ', { delay: 40 }); } },
  rennen: async p => { await p.click('.g-rennen .btn'); await p.waitForTimeout(2700); await p.keyboard.type('#'); await p.waitForTimeout(80); await p.keyboard.press('Backspace'); const t = (await p.textContent('.g-rennen .text p')); await p.keyboard.type(t, { delay: 15 }); },
  wortregen: async p => { await p.click('.opt button:text-is("Hard")'); const w = await p.evaluate(() => document.querySelector('.g-wortregen .word').textContent); await p.keyboard.type(w); await p.waitForSelector('.result', { timeout: 40000 }); },
  aim: async p => { await p.click('.opt button:text-is("15")'); for (let i = 0; i < 40 && await p.$('.ziel'); i++) { const b = await p.locator('.ziel').boundingBox().catch(() => 0); if (b) await p.mouse.click(b.x + b.width / 2 + 5, b.y + b.height / 2); await p.waitForTimeout(140); } },
  reaktion: async p => { await p.click('.rfeld'); await p.waitForTimeout(400); await p.click('.rfeld'); await p.waitForTimeout(500); for (let i = 0; i < 5; i++) { await p.keyboard.press('Space'); await p.waitForSelector('[data-z=signal]'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(500); } },
  verfolgen: async p => { while (await p.$('.ball')) { const b = await p.locator('.ball').boundingBox().catch(() => 0); if (b) await p.mouse.move(b.x + 42, b.y + 42); await p.waitForTimeout(30); } },
  sequenz: async p => { await p.click('.btn.go'); await p.waitForFunction(() => document.querySelector('.zeile').textContent === 'Your turn'); while (!await p.$('.result')) { await p.keyboard.press('1'); await p.waitForTimeout(300); } },
  zahlen: async p => { await p.click('.btn.go'); await p.waitForFunction(() => /What/.test(document.querySelector('.schirm').textContent)); await p.keyboard.type('12'); await p.keyboard.press('Enter'); },
  muster: async p => { await p.click('.btn.go'); const t = Date.now(); while (!await p.$('.result') && Date.now() - t < 45000) { await p.evaluate(() => { const b = [...document.querySelectorAll('.g-muster .feld:not(.zu) button')].find(b => !b.className); if (b) b.click(); }); await p.waitForTimeout(120); if (await p.$('.g-muster .feld:not(.zu) .falsch')) continue; } },
  schulte: async p => { await p.click('.opt button:text-is("3×3")'); await p.click('[data-z="1"]'); await p.click('[data-z="9"]'); for (let i = 2; i < 10; i++) await p.click(`button[data-z="${i}"]`); },
  farbfalle: async p => { await p.click('.btn.go'); const t = Date.now(); while (!await p.$('.result') && Date.now() - t < 48000) { await p.keyboard.press(String(1 + Math.floor(Math.random() * 4))); await p.waitForTimeout(400); } },
  fabrik: async p => { for (let i = 0; i < 20; i++) await p.click('.g-fabrik .kappe'); await p.click('[data-seite=mach] .ware'); await p.evaluate(() => { const d = CK.S.data.fabrik; Object.assign(d, { keys: 9e7, run: 9e7, total: 9e7, n: [30, 30, 12, 10, 3, 1, 1, 0] }); }); await p.waitForTimeout(300); for (const t of ['ups', 'neu']) { await p.click(`[data-tab=${t}]`); await p.waitForTimeout(300); if (process.env.SHOTS && t === 'ups') await p.screenshot({ path: process.env.SHOTS + '/en-fabrik.png' }); } await p.click('[data-neu]'); await p.waitForTimeout(500); await p.click('[data-neu]'); await p.waitForTimeout(300); },
  tastentest: async p => { await p.keyboard.press('Space'); await p.click('[data-reset]'); }
};
(async () => {
  const b = await chromium.launch();
  const one = async id => {
    const c = await b.newContext({ viewport: { width: 1100, height: 860 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.evaluate(() => CK.setLang('en')); await p.waitForFunction(() => window.CK && CK.EN && document.querySelector('#app>*'));
    await p.evaluate(i => CK.go(i), id); await p.waitForSelector('.stage>.root>*');
    await p.evaluate(() => { // sammelt jeden Text, der irgendwann zu sehen war
      const re = /[äöüßÄÖÜ]|\b(und|der|die|das|ist|nicht|von|Zeit|Runden?|Klick|Tasten?|Drück|Wort|Rekord|Punkte|Leben|Fehler|Sekunden|zurück|neu|Aus|Spiel|Richtig|Falsch|Erfolge?|Schnitt|Geschafft|Noch)\b|\$\{|undefined|NaN/;
      window.rest = new Set(); const look = () => { const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (e && !e.closest('script,.kb,.sprache,.g-wortregen .word,.g-rennen .text') && re.test(w.currentNode.data)) rest.add(w.currentNode.data.trim()); } };
      new MutationObserver(look).observe(document.body, { childList: true, subtree: true, characterData: true }); look();
    });
    let fail = ''; try { await play[id](p); if (!['fabrik', 'tastentest'].includes(id)) await p.waitForSelector('.result', { timeout: 5000 }); } catch (e) { fail = e.message.split('\n')[0]; }
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/en-${id}-ende.png` });
    const r = await p.evaluate(() => [...rest]); ok(!fail && !r.length && !errs.length, `${id} ${[fail, ...r, ...errs].filter(Boolean).join(' | ')}`); await c.close();
  };
  const q = process.argv[2] ? process.argv.slice(2) : Object.keys(play); await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); }));
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
