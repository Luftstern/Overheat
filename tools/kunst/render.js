/* node tools/kunst/render.js <szenen-datei.js> <zielordner> [breite höhe] [id …]   z. B.  node tools/kunst/render.js szenen-klicken.js art/bilder/cover 600 800 cps
   Vorher einmalig: cd tools/kunst && npm install. Schreibt <ziel>/<id>.webp und zusätzlich /tmp/kunst/<datei>.jpg als Übersicht. */
const path = require('path'), fs = require('fs'), D = __dirname, { chromium } = require('playwright'), esbuild = require(path.join(D, 'node_modules/esbuild'));
(async () => {
  const [datei, ziel, w = 600, h = 800, ...nur] = process.argv.slice(2), aus = path.resolve(ziel); fs.mkdirSync(aus, { recursive: true }); fs.mkdirSync('/tmp/kunst', { recursive: true });
  const r = await esbuild.build({ entryPoints: [path.join(D, 'buehne.js')], bundle: true, write: false, format: 'iife', alias: { szenen: path.join(D, datei) } });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  p.on('pageerror', e => console.log('FEHLER', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 300)));
  await p.setContent('<style>@import url("https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..900&display=block");</style><p style="font:600 20px Schibsted Grotesk">a</p>'); await p.evaluate(() => document.fonts.ready); await p.addScriptTag({ content: r.outputFiles[0].text });
  const ids = nur.length ? nur : await p.evaluate(() => ids), alle = [];
  for (const id of ids) { try { const u = await p.evaluate(([i, w, h]) => mal(i, w, h), [id, +w, +h]); fs.writeFileSync(path.join(aus, id + '.webp'), Buffer.from(u.split(',')[1], 'base64')); alle.push([id, u]); console.log(id, Math.round(u.length * .75 / 1024) + ' kB'); } catch (e) { console.log('FEHLER', id, e.message.slice(0, 300)); } }
  await p.setContent(`<body style="margin:0;background:#0c0b0c;display:flex;flex-wrap:wrap;gap:6px;font:14px sans-serif;color:#fff">${alle.map(([i, u]) => `<div><img src="${u}" style="height:${alle.length > 12 ? 215 : 290}px;display:block">${i}</div>`).join('')}`); await p.screenshot({ path: `/tmp/kunst/${path.basename(datei, '.js')}.jpg`, type: 'jpeg', quality: 85, fullPage: true }); await b.close();
})();
