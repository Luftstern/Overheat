// Prüft Ranglisten und firestore.rules gegen die Firebase-Emulatoren (nie gegen die echte Datenbank).
// Aufruf: npx firebase emulators:exec --project overheat-2dc7f "node tests/fire.js" (Ports: store 8085, auth 9099)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), TYP = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const until = async (f, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f().catch(() => 0)) return true; await new Promise(r => setTimeout(r, 200)); } return false; };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYP[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
  const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), errs = [];
  const player = async () => { const c = await b.newContext(), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.OVERHEAT_EMULATOR = { store: 8085, auth: 9099 }; }); await p.goto(url); await p.evaluate(() => CK.board.ready); return p; };
  const spiel = (p, s) => p.evaluate(s => { CK.S.games.cps = { '5-links': { best: s, n: 1, sum: s, hist: [{ t: Date.now(), s }] } }; CK.S.rounds = 1; CK.save(); }, s);
  const FS = 'http://127.0.0.1:8085/v1/projects/overheat-2dc7f/databases/(default)/documents/', AU = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:';
  const post = (u, d, m = 'POST', tok) => fetch(u, { method: m, headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: d && JSON.stringify(d) });
  const val = x => typeof x === 'string' ? { stringValue: x } : typeof x === 'number' ? { doubleValue: x } : { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, val(v)])) } }, doc = o => ({ fields: val(o).mapValue.fields });

  const A = await player(), B = await player();
  ok(await A.evaluate(() => CK.board.online && !CK.cloud.uid), 'Zuschauen geht ohne Anmeldung');
  await spiel(A, 7); await spiel(B, 9);
  for (const [p, n] of [[A, 'AnnaTest'], [B, 'BenTest']]) { await p.evaluate(n => CK.board.profile.join(n), n); ok(await until(() => p.evaluate(() => !!CK.cloud.uid && !CK.board.status.saving && CK.board.status.joined && !CK.board.status.error)), n + ' ist dabei'); }
  const sicht = await player(); let r; await until(async () => (r = await sicht.evaluate(() => CK.board.top('cps', '5-links'))).length === 2);
  ok(r && r.map(x => x.name).join() === 'BenTest,AnnaTest' && r[0].score === 9, 'Dritter sieht beide in richtiger Reihenfolge'); ok((await sicht.evaluate(() => CK.board.overall())).length === 2, 'Gesamtwertung');
  await sicht.goto(url + '#rangliste'); await sicht.waitForTimeout(1500); if (process.env.SHOTS) await sicht.screenshot({ path: process.env.SHOTS + '/rangliste.png', fullPage: true });
  await A.reload(); await A.evaluate(() => CK.board.ready); ok(await until(() => A.evaluate(() => CK.board.status.joined)), 'Nach dem Neuladen weiter angemeldet');
  const uidB = await B.evaluate(() => CK.cloud.uid);

  // Regeln direkt angreifen
  const anon = await (await post(AU + 'signUp?key=x', { returnSecureToken: true })).json(), gut = { v: 1, name: 'Mallory', avatar: 'krabbe', total: 5, t: {}, dr: {} };
  const set = async (p, o, tok) => (await post(FS + p, doc(o), 'PATCH', tok)).status;
  ok(await set('board/' + uidB, gut, anon.idToken) === 403, 'Fremden Eintrag ändern: verboten'); ok((await post(FS + 'board/' + uidB, null, 'DELETE', anon.idToken)).status === 403, 'Fremden Eintrag löschen: verboten');
  ok(await set('board/' + anon.localId, gut) === 403, 'Ohne Anmeldung schreiben: verboten'); ok(await set('board/' + anon.localId, gut, anon.idToken) === 200, 'Eigener Eintrag: erlaubt');
  for (const [t, o] of [['HTML im Namen', { ...gut, name: '<b>x</b>' }], ['Name zu lang', { ...gut, name: 'x'.repeat(21) }], ['Punkte zu hoch', { ...gut, total: 99999 }], ['Punkte als Text', { ...gut, total: '5' }], ['Feld fehlt', { v: 1, name: 'abc' }]]) ok(await set('board/' + anon.localId, o, anon.idToken) === 403, t + ': verboten');
  ok(await set('irgendwas/x', gut, anon.idToken) === 403, 'Andere Sammlungen: verboten'); ok((await fetch(FS + 'board?pageSize=300')).status === 403, 'Mehr als 100 auf einmal lesen: verboten');
  const sv = { v: 1, epoch: 0, save: '{}' }; ok(await set(`data/users/${anon.localId}/save`, sv, anon.idToken) === 403, 'Sicherung ohne Google-Konto: verboten');
  const goo = await (await post(AU + 'signInWithIdp?key=x', { postBody: 'providerId=google.com&id_token=' + encodeURIComponent(JSON.stringify({ sub: 'g1', email: 'test@example.com', email_verified: true })), requestUri: 'http://localhost', returnSecureToken: true })).json();
  ok(await set(`data/users/${goo.localId}/save`, sv, goo.idToken) === 200, 'Sicherung mit Google-Konto: erlaubt'); ok((await post(FS + `data/users/${goo.localId}/save`, undefined, 'GET', anon.idToken)).status === 403, 'Fremde Sicherung lesen: verboten');

  // Google-Anmeldung ohne Fenster nachstellen: Sicherung wandert auf ein zweites Gerät
  const mitGoogle = p => p.evaluate(async () => { const A = await import('./vendor/firebase-auth.js'), au = A.getAuth(); const c = A.GoogleAuthProvider.credential(JSON.stringify({ sub: 'g2', email: 'g2@example.com', email_verified: true })); if (au.currentUser) await A.linkWithCredential(au.currentUser, c); else await A.signInWithCredential(au, c); await au.currentUser.getIdToken(true); localStorage.setItem('overheat-login', '1'); });
  const uidA = await A.evaluate(() => CK.cloud.uid); await mitGoogle(A); await A.reload(); await A.evaluate(() => CK.board.ready); ok(await until(() => A.evaluate(() => CK.board.status.google && CK.board.status.backup.at)) && await A.evaluate(() => CK.cloud.uid) === uidA, 'Google verknüpft, gleiche Kennung, gesichert');
  const C = await player(); await C.evaluate(() => CK.cloud.warm()); await mitGoogle(C); await C.reload(); await C.evaluate(() => CK.board.ready); ok(await until(() => C.evaluate(() => CK.S.games.cps && CK.S.games.cps['5-links'].best === 7)), 'Zweites Gerät bekommt den Spielstand');
  await C.evaluate(() => { location.hash = 'optionen'; }); await C.waitForTimeout(500); ok(await C.locator('[data-a=logout]').count() === 1, 'Optionen zeigen Abmelden'); if (process.env.SHOTS) await C.locator('.netz').screenshot({ path: process.env.SHOTS + '/netz.png' });

  await B.evaluate(() => CK.board.profile.leave()); ok(await until(async () => (await fetch(FS + 'board/' + uidB)).status === 404), 'Aussteigen löscht den Eintrag');
  await A.evaluate(() => CK.reset()); ok(await until(async () => (await fetch(FS + 'board/' + uidA)).status === 404), 'Alles löschen entfernt auch den Eintrag');
  ok(!errs.length, 'Keine Skriptfehler ' + errs.join(' | ')); await b.close(); srv.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
