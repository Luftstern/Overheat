// Spielstand der Version „vor-overheat-2“ in der neuen laden. Aufruf: ALT=<Ordner mit der alten Version> node tests/altstand.js
// Den Ordner macht: git archive vor-overheat-2 | tar x -C <Ordner>
const { chromium } = require('playwright'), path = require('path'), neu = 'file://' + path.resolve(__dirname, '../index.html'), alt = 'file://' + path.resolve(process.env.ALT || '/tmp/o2-pruefer/alt', 'index.html');
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), errs = [], c = await b.newContext(), p = await c.newPage(); await p.goto(alt); await p.waitForFunction(() => window.CK && document.querySelector('#app>*'));
  // Echter Stand: jedes Spiel einmal über den alten Kern beendet, dazu Name, Theme, Einstellungen, Favoriten
  await p.evaluate(async () => { for (const g of CK.games) { const m = g.mount; g.mount = ctx => { m(ctx); g.mount = m; ctx.start(); setTimeout(() => ctx.finish({ score: +(typeof g.par === 'function' ? g.par(CK.variant ? CK.variant(g, ctx.opts) : '') : g.par) || 5, facts: [] }), 1200); }; CK.go(g.id); await new Promise(r => setTimeout(r, 1500)); if (performance.now() > 58000) break; } });
  await p.evaluate(() => { CK.S.xp = 12345; CK.S.name = 'Älteste'; CK.S.cfg.set = 'mitternacht'; CK.save(); }); const s = await p.evaluate(() => { CK.go('start'); return localStorage['klickwerk-v1']; }); const A = JSON.parse(s); await c.close();
  const c2 = await b.newContext(); await c2.addInitScript(s => { if (!localStorage['klickwerk-v1']) localStorage['klickwerk-v1'] = s; }, s); const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.goto(neu); await q.waitForFunction(() => window.CK && document.querySelector('#app>*'));
  const N = await q.evaluate(() => JSON.parse(JSON.stringify(CK.S)));
  const n = Object.keys(A.games).length; ok(n > 5, `Alter Stand hat ${n} Spiele mit Rekord`);
  ok(Object.entries(A.games).every(([id, v]) => Object.entries(v).every(([k, r]) => N.games[id]?.[k]?.best === r.best && N.games[id][k].n === r.n)), 'Alle Rekorde gleich'); ok(N.xp === A.xp && N.rounds === A.rounds && N.name === A.name && N.cfg.set === A.cfg.set, `Hitze ${N.xp}, Runden, Name, Theme gleich`); ok(Object.keys(A.ach).every(k => N.ach[k]), 'Erfolge bleiben');
  const gleich = Object.keys(A.data).filter(k => !(k in N.data)); ok(!gleich.length, 'Alle Zusatzdaten noch da ' + gleich);
  for (const id of await q.evaluate(() => Object.keys(CK.pages).filter(i => i !== 'onkey'))) { await q.evaluate(i => CK.go(i), id); await q.waitForTimeout(80); } ok(!errs.length, 'Alle Seiten ohne Skriptfehler ' + [...new Set(errs)].join(' | '));
  await q.reload(); await q.waitForFunction(() => window.CK); ok(await q.evaluate(() => CK.S.xp) === A.xp, 'Nach Neuladen noch da');
  await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
