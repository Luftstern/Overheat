// Aufruf: node tests/reste.js – sucht im Quelltext nach Wörtern der alten Inselwelt und nach festen Farben. Kennungen, Kommentare und Tippwörter sind ausgenommen.
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '..'); let bad = 0;
const alt = /insel|vulkan|volcan|lava|krabbe|krabbig|\bcrab|tiki|dschungel|jungle|(?<!s)tempel\b|temple|küste|shore|krater|crater|palme|\bpalm tree|island|eruption|ausbruch|truhe|(?<![-\w])chest\b|kiesel|pebble|glutschreib|fackel|Dela Gothic|Outfit|JetBrains|\bhitze\b|hitzefront|lauwarm|gelbglut/i;
const dateien = d => fs.readdirSync(path.join(R, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['vendor', 'tests', 'board', 'board2', 'board3', 'board4', 'board5', 'node_modules', 'design', '.git'].includes(e.name) ? [] : dateien(path.join(d, e.name))) : /\.(js|css|html)$/.test(e.name) && !/words\.js|code-snippets/.test(e.name) ? [path.join(d, e.name)] : []);
for (const f of dateien('')) {
  const t = fs.readFileSync(path.join(R, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/(^|\s)\/\/ .*$/gm, '');
  // nur sichtbare Texte: Zeichenketten mit Leerzeichen oder großem Anfang, dazu HTML
  t.split('\n').forEach((z, i) => { for (const m of z.matchAll(/'((?:[^'\\]|\\.)*)'|"([^"]*)"|`([^`]*)`|>([^<>]+)</g)) { const s = (m[1] || m[2] || m[3] || m[4] || '').replace(/[#.][\w-]+|\$\{[^}]*\}/g, ''); if (alt.test(s) && !/^[a-z0-9 ]+$/.test(s) && (/\s/.test(s) || /^[A-ZÄÖÜ]/.test(s))) { bad++; console.log(`${f}:${i + 1}: ${s.match(new RegExp('.{0,30}(' + alt.source + ').{0,30}', 'i'))[0]}`); } } });
}
console.log(bad ? bad + ' Reste' : 'Keine Reste'); process.exit(bad ? 1 : 0);
