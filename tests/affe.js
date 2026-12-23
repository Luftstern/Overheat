// Aufruf: node tests/affe.js [de|en] – drückt in jedem Spiel wild herum. Prüft: keine Skriptfehler, kein Überlauf, auf Englisch keine deutschen Reste, Verlassen räumt auf.
const { chromium } = require('playwright'), path = require('path');
const url = 'file://' + path.resolve(process.env.ROOT || path.resolve(__dirname, '..'), 'index.html'), L = process.argv[2] || 'en', MS = +process.env.MS || 6000;
const DE = '[äöüßÄÖÜ]|\\b(und|der|die|das|ist|nicht|von|Zeit|Runden?|Klick|Tasten?|Drück|Wort|Rekord|Punkte|Leben|Fehler|Sekunden|zurück|neu|Aus|Spiel|Stufe|Treffer)\\b|\\$\\{|undefined|NaN';
(async () => {
  let bad = 0; const b = await chromium.launch(), ids = []; const log = t => { bad++; console.log('FEHLER ' + t); }, fertig = new Set();
  const lauf = async mobil => {
    const c = await b.newContext(mobil ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 800 } }), p = await c.newPage(); let id = '';
    p.on('pageerror', e => log(`${id}: ${e.message}`)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && log(`${id}: ${m.text()}`));
    await p.goto(url); await p.evaluate(l => { CK.S.xp = 1e6; CK.save(); CK.setLang(l); }, L).catch(() => { }); await p.waitForFunction(l => window.CK && CK.lang === l && document.querySelector('#app>*'), L);
    if (!ids.length) ids.push(...await p.evaluate(() => CK.games.map(g => g.id))); const meine = ids.filter((_, i) => i % 2 === +mobil);
    for (id of meine) for (const stufe of ['leicht', 'schwer']) {
      await p.evaluate(([i, s]) => { if (CK.byId[i].level) CK.S.opts[i] = { ...CK.S.opts[i], [CK.byId[i].level.id]: s }; CK.go(i); }, [id, stufe]); await p.waitForSelector('.stage>.root>*'); const t = Date.now(); let n = 0;
      while (Date.now() - t < MS / 2) {
        const s = await p.evaluate(() => { const r = document.querySelector('.stage')?.getBoundingClientRect(); return r && { x: r.x, y: Math.max(r.y, 0), w: r.width, h: Math.min(r.bottom, innerHeight) - Math.max(r.y, 0), e: !!document.querySelector('.result') }; }); if (!s) break; if (s.e) { fertig.add(id); break; }
        const go = await p.$('.stage .btn.go'); if (go && id !== 'tastentest' && n < 3) await go.click({ timeout: 300 }).catch(() => { });
        else { const x = s.x + s.w * (.1 + Math.random() * .8), y = s.y + s.h * (.15 + Math.random() * .75), hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('.stage') && !e.closest('a,[data-home]'); }, [x, y]); if (hit) mobil ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y); await p.keyboard.press('abcdefgjk1234 '[Math.floor(Math.random() * 14)].replace(' ', 'Space')); }
        n++; await p.waitForTimeout(50);
      }
      const r = await p.evaluate(src => { const re = new RegExp(src), w = document.createTreeWalker(document.querySelector('#app'), 4), out = []; while (w.nextNode()) { const e = w.currentNode.parentElement; if (e.offsetParent && !e.closest('style,script,.words,.text,.word') && re.test(w.currentNode.data)) out.push(w.currentNode.data.trim().slice(0, 40)); } return [out.slice(0, 4), document.documentElement.scrollWidth - innerWidth]; }, L === 'en' ? DE : '\\$\\{|undefined|NaN');
      if (r[0].length) log(`${id}/${stufe} Text: ${r[0].join(' | ')}`); if (r[1] > 0) log(`${id}: ${r[1]} px zu breit`);
      if (await p.evaluate(() => location.hash) === '#' + id) { await p.evaluate(() => CK.go('spiele')); await p.waitForTimeout(60); if (await p.evaluate(() => !!CK.cur || document.body.classList.contains('playing'))) log(id + ': räumt nicht auf'); }
    } await c.close();
  };
  await Promise.all([lauf(false), lauf(true)]); console.log(`${ids.length} Spiele, davon bis zum Ergebnis: ${[...fertig].join(' ')}`); await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
