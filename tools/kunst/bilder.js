/* node tools/kunst/bilder.js tasten|modi [name …]  Rendert doppelt groß und verkleinert: ruhige Kanten, feine Muster. Schreibt nach art/bilder/<art>/ und eine Übersicht nach /tmp/o4-bilder/. */
const path = require('path'), fs = require('fs'), D = __dirname, { chromium } = require('playwright'), esbuild = require(path.join(D, 'node_modules/esbuild'));
(async () => {
  const [art, ...nur] = process.argv.slice(2), M = { tasten: [448, 448, .86], modi: [1200, 675, .8] }[art], [w, h, q] = M, f = art === 'modi' ? 1.5 : 2, aus = path.join(D, '../../art/bilder', art), tmp = '/tmp/o4-bilder'; fs.mkdirSync(aus, { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
  const r = await esbuild.build({ entryPoints: [path.join(D, 'buehne.js')], bundle: true, write: false, format: 'iife', alias: { szenen: path.join(D, art + '.js') } });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  p.on('pageerror', e => console.log('FEHLER', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 900)));
  await p.setContent('<style>@import url("https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..900&display=block");</style><p style="font:700 20px Schibsted Grotesk">a</p>'); await p.evaluate(() => document.fonts.ready).catch(() => { }); await p.addScriptTag({ content: r.outputFiles[0].text });
  const ids = nur.length ? nur : await p.evaluate(() => ids), alle = [], voll = i => art === 'tasten' && !/^v\d/.test(i) ? 720 : w; // die zwölf wählbaren stehen groß im Profil
  for (const id of ids) try {
    const u = await p.evaluate(async ([i, w, h, f, q]) => { const g = new Image(); g.src = mal(i, w * f, h * f, .98); await g.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, w, h); return c.toDataURL('image/webp', q); }, [id, voll(id), art === 'tasten' ? voll(id) : h, f, q]);
    fs.writeFileSync(path.join(aus, id + '.webp'), Buffer.from(u.split(',')[1], 'base64')); alle.push([id, u]); console.log(id, Math.round(u.length * .75 / 1024) + ' kB');
  } catch (e) { console.log('FEHLER', id, e.message.slice(0, 300)); }
  await p.setContent(`<body style="margin:0;background:#0c0b0c;display:flex;flex-wrap:wrap;gap:6px;font:14px sans-serif;color:#fff">${alle.map(([i, u]) => `<div><img src="${u}" style="width:${art === 'modi' ? 460 : alle.length > 12 ? 225 : 344}px;display:block">${i}</div>`).join('')}`); await p.screenshot({ path: `${tmp}/${art}.jpg`, type: 'jpeg', quality: 88, fullPage: true }); await b.close();
})();
