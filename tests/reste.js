// Aufruf: node tests/reste.js – sucht im Quelltext, was DESIGN.md verbietet (Verläufe, Leuchten, Glas, weiche Schatten, Texturen, Bilddateien, Emojis, Pillen, Versalien, Sperren, zu kleine Schrift), und Wörter und Schriften früherer Fassungen.
// Kennungen, Kommentare und Tippwörter sind ausgenommen.
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '..'); let bad = 0;
const melde = (f, i, was, s) => { bad++; console.log(`${f}:${i + 1}: ${was}: ${s.trim().slice(0, 110)}`); };
const alt = /insel|vulkan|volcan|lava|krabbe|krabbig|\bcrab|tiki|dschungel|jungle|(?<!s)tempel\b|temple|küste|shore|krater|crater|palme|\bpalm tree|island|eruption|ausbruch|truhe|(?<![-\w])chest\b|kiesel|pebble|glutschreib|fackel|Dela Gothic|Outfit|\bhitze\b|hitzefront|lauwarm|gelbglut/i;
const lang = (s, max) => s.split(/[\s,()]+/).some(x => { const m = /^(-?[\d.]+)(px|em|rem)$/.exec(x); return m && Math.abs(+m[1]) * (m[2] === 'px' ? 1 : 16) > max; });
// Teilt an Kommas außerhalb von Klammern
const teile = s => { const r = ['']; let t = 0; for (const c of s) { if (c === ')' && !t) break; t += c === '(' ? 1 : c === ')' ? -1 : 0; if (c === ',' && !t) r.push(''); else r[r.length - 1] += c; } return r; };
// Schatten: der dritte Wert ist die Unschärfe
const weich = s => { let v; while (v !== s) { v = s; s = s.replace(/[\w-]*\([^()]*\)/g, m => /^(calc|min|max|clamp)/.test(m) ? '1px' : ' '); } const l = s.match(/(?<![\w#-])-?[\d.]+(?:px|em|rem)?(?=[\s)]|$)/g) || []; return l.length > 2 && parseFloat(l[2]) !== 0; };
// Streifen und Ringe mit harten Kanten sind keine Verläufe: zwischen zwei Farben liegt höchstens ein Prozent (Kantenglättung)
const hart = s => { const z = /^(var\(--[\w-]+\)),\s*\1\)/.exec(s.slice(s.indexOf('(') + 1)); if (z) return true; /* zweimal dieselbe Farbe ist eine Fläche */ const a = teile(s.slice(s.indexOf('(') + 1)).map(x => x.trim()), l = []; for (const x of a) { const p = [...x.replace(/[\w-]*\([^()]*\)/g, ' ').matchAll(/(?<![\w#-])([\d.]+)(?:%|px)?(?=\s|$)/g)].map(m => +m[1]); if (x === a[0] && !/^(#|var|color|rgb|hsl)/.test(x)) continue; if (!p.length && l.length) return false; l.push(p.length ? p : [0]); } return l.every((p, i) => !i || p[0] - l[i - 1].at(-1) <= 1); };
// [was, Muster, Zusatzprüfung des Treffers (true = Verstoß)]
const VERBOTEN = [
  ['Verlauf', /(?:linear|radial|conic)-gradient\([^;}]*|create(?:Linear|Radial|Conic)Gradient|<(?:linear|radial)Gradient/g, m => !/-gradient\(/.test(m[0]) || !hart(m[0])],
  ['Glas', /backdrop-filter\s*:[^;}]*/g], ['Leuchten oder Unschärfe', /filter\s*[:=]\s*[^;}]*(?:blur|drop-shadow)\([^;}]*|shadowBlur\s*=\s*[^0;\s][^;]*/g, m => /blur\(|shadowBlur/.test(m[0]) || weich(m[0].slice(m[0].indexOf('drop-shadow(') + 12))],
  ['weicher Schatten', /(?:box|text)-shadow\s*:\s*([^;}"`]*)/g, m => teile(m[1]).some(weich)],
  ['Textur', /feTurbulence|createPattern\(/g], ['Bilddatei', /<img\b|new Image\(|[\w/-]+\.(?:png|jpe?g|webp|gif|avif)\b|url\((?!#|"?data:image\/svg)[^)]*\)/g],
  ['Emoji', /\p{Extended_Pictographic}/gu, m => !/[©®™↔↕▶◀✓✔✕✖★☆♥]/u.test(m[0])], ['Pille', /border-radius\s*:\s*([^;}"`]*)/g, m => !/%/.test(m[1]) && lang(m[1], 24)],
  ['Versalien', /text-transform\s*:\s*uppercase|font-variant(?:-caps)?\s*:\s*[^;}]*small-caps/g], ['gesperrt', /letter-spacing\s*:\s*([^;}"`]*)/g, m => /^\+?(?:0?\.\d*[1-9]|[1-9])/.test(m[1].trim())],
  ['Schrift unter 14 px', /font(?:-size)?\s*:\s*([^;}"`]*)/g, m => [...m[1].matchAll(/(?<![\w.(-])([\d.]+)px/g)].some(x => +x[1] < 14 && +x[1] > 0)]
];
const dateien = d => fs.readdirSync(path.join(R, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/^(vendor|tests|board\d*|node_modules|design|\.git)$/.test(e.name) ? [] : dateien(path.join(d, e.name))) : /\.(js|css|html)$/.test(e.name) && !/words\.js|code-snippets/.test(e.name) ? [path.join(d, e.name)] : []);
for (const f of dateien('')) {
  const t = fs.readFileSync(path.join(R, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/(^|\s)\/\/ .*$/gm, '');
  t.split('\n').forEach((z, i) => {
    for (const [was, re, pruef] of VERBOTEN) for (const m of z.matchAll(re)) if (!pruef || pruef(m)) melde(f, i, was, z.slice(Math.max(0, m.index - 30), m.index + Math.min(m[0].length, 70)));
    // nur sichtbare Texte: Zeichenketten mit Leerzeichen oder großem Anfang, dazu HTML
    for (const m of z.matchAll(/'((?:[^'\\]|\\.)*)'|"([^"]*)"|`([^`]*)`|>([^<>]+)</g)) { const s = (m[1] || m[2] || m[3] || m[4] || '').replace(/[#.][\w-]+|\$\{[^}]*\}/g, ''); if (alt.test(s) && !/^[a-z0-9 ]+$/.test(s) && (/\s/.test(s) || /^[A-ZÄÖÜ]/.test(s))) melde(f, i, 'altes Wort', s.match(new RegExp('.{0,30}(' + alt.source + ').{0,30}', 'i'))[0]); }
  });
}
for (const f of fs.readdirSync(R, { recursive: true })) if (/\.(png|jpe?g|webp|gif|avif|ico)$/i.test(f) && !/^(board|design|\.git|node_modules)/.test(f)) melde(f, 0, 'Bilddatei', f);
console.log(bad ? bad + ' Reste' : 'Keine Reste'); process.exit(bad ? 1 : 0);
