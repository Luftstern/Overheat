/* Startseite: three.js bündeln und das Standbild rechnen.
   node tools/kunst/start-bild.js buendel   → vendor/three-buehne.js
   node tools/kunst/start-bild.js bild      → art/bilder/start.webp (quer) und art/bilder/start-hoch.webp (Handy) */
const path = require('path'), fs = require('fs'), D = __dirname, R = path.join(D, '../..'), was = process.argv[2];
(async () => {
  if (was !== 'bild') {
    const src = path.join(D, 'node_modules/three/src/Three.js');
    const r = await require(path.join(D, 'node_modules/esbuild')).build({ entryPoints: [path.join(D, 'start-buendel.js')], bundle: true, minify: true, write: false, format: 'iife', globalName: 'THREE_BUEHNE', target: 'es2020', legalComments: 'none', banner: { js: '/* three.js, MIT, https://threejs.org – nur die Teile für art/buehne3d.js, gebaut mit tools/kunst/start-bild.js */' }, plugins: [{ name: 'quelle', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: src, sideEffects: false })); } }] });
    fs.writeFileSync(path.join(R, 'vendor/three-buehne.js'), r.outputFiles[0].contents); console.log('Bündel', Math.round(r.outputFiles[0].contents.length / 1024) + ' kB');
  }
  if (was !== 'buendel') {
    const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    for (const [name, w, h, dpr] of [['start', 1440, 800, 1.5], ['start-hoch', 390, 720, 2]]) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); p.on('pageerror', e => console.log('FEHLER', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
      await p.goto('file://' + path.join(R, 'index.html') + '#optionen'); await p.waitForTimeout(800);
      const u = await p.evaluate(dpr => CK.buehne3d.standbild(innerWidth, innerHeight, dpr), dpr);
      fs.writeFileSync(path.join(R, `art/bilder/${name}.webp`), Buffer.from(u.split(',')[1], 'base64')); console.log(name, Math.round(u.length * .75 / 1024) + ' kB'); await p.close();
    }
    await b.close();
  }
})();
