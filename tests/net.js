// Aufruf: node tests/net.js  (braucht Playwright). Prüft CK.board gegen eine nachgebaute Datenbank mit denselben Regeln wie in DB.md.
const { chromium } = require('playwright'), path = require('path');
const url = 'file://' + path.resolve(__dirname, '../index.html') + '#optionen', out = process.env.SHOTS; // nicht die Startseite: die fragt die Rangliste schon beim Laden ab und füllt den 45-s-Speicher
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FEHLER ') + t); if (!c) bad++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(100); } return false; };

/* ---------- Nachgebaute Datenbank (gemeinsam für alle Spieler) ---------- */
const db = { docs: new Map(), writes: 0, reads: 0, running: {}, overlap: 0, fail: null, cache: false, log: [] };
const handle = async (uid, op, p, arg) => {
  const err = code => ({ error: { code, message: code } }), teile = p.split('/');
  if (op === 'query' ? teile.length % 2 === 0 : teile.length % 2) return err('TypeError');
  const meins = teile[0] === 'data' ? teile[2] === uid : teile[0] === 'board' && teile[1] === uid;
  if (op === 'set' || op === 'delete') {
    if (db.running[p]) db.overlap++; db.running[p] = true; await wait(60); db.running[p] = false; db.log.push(op + ' ' + p); db.writes++;
    if (db.fail) return err(db.fail); if (!meins || uid === 'u_gast') return err('invalid_argument');
    if (op === 'set' && JSON.stringify(arg).length > 256 * 1024) return err('invalid_argument');
    op === 'set' ? db.docs.set(p, JSON.parse(JSON.stringify(arg))) : db.docs.delete(p); return {};
  }
  db.reads++; await wait(10);
  if (op === 'get') { const d = teile[0] === 'data' && !meins ? undefined : db.docs.get(p); return { exists: !db.cache && !!d, data: d, fromCache: db.cache }; }
  let l = [...db.docs].filter(([k]) => k.startsWith(p + '/')).map(([k, d]) => ({ id: k.split('/').pop(), data: d }));
  const { field, dir, limit } = arg, da = d => d.data[field] !== undefined; l.sort((a, b) => da(a) !== da(b) ? da(b) - da(a) : (a.data[field] > b.data[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1));
  return { docs: l.slice(0, limit || 1000) };
};
const fake = o => {
  const ruf = async (...a) => { const r = await window.__db(...a); if (r.error) throw r.error; return r; };
  const snap = (id, r) => ({ id, exists: r.exists, data: () => r.exists ? r.data : undefined, metadata: { fromCache: !!r.fromCache, hasPendingWrites: false } });
  const D = { doc: p => ({ get: async () => snap(p, await ruf('get', p)), set: async d => { await ruf('set', p, d); }, delete: async () => { await ruf('delete', p); } }), collection: p => { const q = a => ({ orderBy: (field, dir) => q({ ...a, field, dir }), limit: limit => q({ ...a, limit }), get: async () => { const r = await ruf('query', p, a); return { docs: r.docs.map(d => snap(d.id, { exists: true, data: d.data })) }; } }); return q({}); } };
  window.__gelesen = []; const U = new Proxy({ id: async () => o.uid }, { get: (t, k) => { if (k !== 'then') window.__gelesen.push(k); return t[k]; } });
  window.claude = { use: async n => { if (o.nurDb && n === 'user') return new Promise(() => { }); if (o.spaet) await new Promise(r => setTimeout(r, o.spaet)); if (o.nie) return new Promise(() => { }); return o.leer ? null : n === 'db' ? D : n === 'user' ? { id: U.id, me: () => U.me, name: () => U.name } : null; } };
};

(async () => {
  const b = await chromium.launch(), errs = [];
  const player = async (o = {}) => { // eigener Kontext = eigenes Gerät
    const c = await b.newContext({ viewport: { width: o.w || 1100, height: 800 }, locale: 'de-DE' }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { errs.push('Dialog'); d.dismiss(); });
    if (!o.ohne) { await p.exposeFunction('__db', (op, pf, arg) => handle(o.uid, op, pf, arg)); await p.addInitScript(fake, { uid: o.uid, nie: o.nie, leer: o.leer, spaet: o.spaet, nurDb: o.nurDb }); }
    await p.goto(url); if (!await p.evaluate(() => !!CK.board)) { await p.addScriptTag({ path: path.resolve(__dirname, '../core/net.js') }); }
    p.spiel = (id, v, s, n = 1) => p.evaluate(([id, v, s, n]) => { const G = CK.S.games[id] = CK.S.games[id] || {}, r = G[v] = G[v] || { best: s, n: 0, sum: 0, hist: [] }, g = CK.byId[id]; if (CK.better ? CK.better(g, s, r.best) : g.better === 'low' ? s < r.best : s > r.best) r.best = s; r.n += n; r.sum += s * n; r.hist.push({ t: Date.now(), s }); CK.S.rounds += n; CK.S.xp += 20 * n; CK.save(); }, [id, v, s, n]);
    p.ev = (f, a) => p.evaluate(f, a); return p;
  };
  const save = uid => { const d = db.docs.get(`data/users/${uid}/save`); return d && JSON.parse(d.save); };

  // 1. Ohne Datenbank
  { const p = await player({ ohne: true }); await p.spiel('cps', '5-links', 7.5);
    const r = await p.ev(async () => { const t = performance.now(), on = await CK.board.ready; return { on, ms: performance.now() - t, top: await CK.board.top('cps', '5-links'), all: await CK.board.overall(), d: await CK.board.daily.top({}), s: await CK.board.sync(), leer: await CK.board.top('gibtsnicht', 'x') }; });
    ok(r.on === false && r.ms < 500, 'Offline: ready sofort false'); ok(r.top.length === 1 && r.top[0].me && r.top[0].score === 7.5 && r.top[0].name === 'Du', 'Offline: eigener Wert'); ok(r.all[0].score === 83 && r.d.length === 0 && r.s === false && !r.leer.length, 'Offline: Gesamt und leere Listen ' + r.all[0].score); await p.context().close(); }
  { const p = await player({ uid: 'u_x', nie: true }); const t = Date.now(); ok(await p.ev(() => CK.board.ready) === false && Date.now() - t < 9000, 'use() antwortet nie: ready nach Wartezeit false'); await p.context().close(); }
  { const p = await player({ uid: 'u_x', leer: true }); ok(await p.ev(() => CK.board.ready) === false, 'use() liefert null'); await p.context().close(); }

  { const p = await player({ uid: 'u_x', leer: true, spaet: 9000 }); await p.spiel('cps', '5-links', 7); ok(await p.ev(() => CK.board.ready) === false, 'Spätes null: ready wartet nicht darauf'); await wait(1500); ok(await p.ev(async () => !CK.board.online && !CK.board.status.error && (await CK.board.top('cps', '5-links')).length === 1), 'Spätes null: weiter mit eigenen Werten'); await p.context().close(); }
  { const p = await player({ uid: 'u_spaet', spaet: 8600 }); await p.spiel('cps', '5-links', 7); ok(await p.ev(() => CK.board.ready) === false && await until(() => p.ev(() => CK.board.online)) && await until(() => !!save('u_spaet')), 'Späte Verbindung: danach online und gesichert'); db.docs.delete('data/users/u_spaet/save'); await p.context().close(); }
  { const w = db.writes, p = await player({ uid: 'u_neu' }); await p.ev(async () => { await CK.board.ready; await CK.board.sync(); }); ok(db.writes === w, 'Wer nur schaut, schreibt nichts'); await p.context().close(); }

  // 2. Zwei Spieler
  const A = await player({ uid: 'u_anna' }), B = await player({ uid: 'u_ben' });
  ok(await A.ev(() => CK.board.ready), 'Online'); await A.spiel('cps', '5-links', 8.2); await A.spiel('reaktion', 'std', 240); await A.ev(() => CK.board.sync());
  ok(!db.docs.has('board/u_anna') && save('u_anna'), 'Ohne Mitmachen: nichts öffentlich, Sicherung privat');
  ok(await A.ev(() => CK.board.profile.join('x').ok) === false && await A.ev(() => CK.board.profile.join('<b>Anna').ok) === false, 'Ungültige Namen abgelehnt');
  await A.ev(() => { CK.board.profile.set({ avatar: 'krake' }); return CK.board.profile.join('Lavakrabbe'); }); await B.spiel('cps', '5-links', 9.4); await B.spiel('reaktion', 'std', 260); await B.ev(() => CK.board.profile.join('Ben 2'));
  ok(await until(() => db.docs.has('board/u_anna') && db.docs.has('board/u_ben')), 'Beide Einträge stehen in der Datenbank');
  let r = await A.ev(async () => ({ hoch: await CK.board.top('cps', '5-links'), tief: await CK.board.top('reaktion', 'std'), all: await CK.board.overall(), eins: await CK.board.top('cps', '5-links', 1) }));
  ok(r.hoch.map(x => x.name).join() === 'Ben 2,Lavakrabbe' && r.hoch[1].me && !r.hoch[0].me && r.hoch[1].avatar === 'krake' && r.hoch[0].at > 1e12, 'Rangliste: größer ist besser'); ok(r.tief.map(x => x.name).join() === 'Lavakrabbe,Ben 2', 'Rangliste: weniger ist besser'); ok(r.all.length === 2 && r.all[0].games === 2 && r.all[0].score > r.all[1].score, 'Gesamtwertung ' + r.all.map(x => x.score)); ok(r.eins.length === 2 && r.eins[1].rank === 2 && r.eins[1].me, 'Eigener Platz hängt unten an');
  ok(JSON.stringify([...db.docs.get('board/u_anna') ? Object.keys(db.docs.get('board/u_anna')) : []].sort()) === JSON.stringify(['avatar', 'dr', 'name', 'r_cps_5_links', 'r_reaktion_std', 't', 'total', 'v']), 'Öffentlich nur Name, Bild, Werte');
  ok(await A.ev(() => window.__gelesen.every(k => k === 'id')), 'Kontoname und E-Mail werden nie gelesen');

  // 3. Sparsam
  { await A.ev(() => CK.board.sync()); const w = db.writes; await A.ev(async () => { await CK.board.sync(); await CK.board.sync(); }); ok(db.writes === w, 'Ohne Neues kein Schreiben'); const q = db.reads; await A.ev(async () => { for (let i = 0; i < 10; i++) { await CK.board.top('cps', '5-links'); await CK.board.overall(); } }); ok(db.reads - q <= 1, 'Zwischenspeicher: 20 Listen, ' + (db.reads - q) + ' Abfrage');
    const v = db.writes; await A.spiel('cps', '5-links', 8.5); await A.ev(() => { for (let i = 0; i < 6; i++) CK.board.submit({ gameId: 'cps', variant: '5-links', score: 8.5 }); }); ok(await until(() => db.docs.get('board/u_anna').r_cps_5_links === 8.5), 'Neuer Rekord kommt an'); ok(db.log.slice(v).filter(x => x === 'set board/u_anna').length === 1, 'Sechs Meldungen, ein Schreibvorgang'); }

  // 4. Tages-Challenge
  await A.ev(() => { CK.board.daily.submit({ gameId: 'reaktion', variant: 'std', score: 250 }); CK.board.daily.submit({ gameId: 'reaktion', variant: 'std', score: 300 }); }); await B.ev(() => CK.board.daily.submit({ gameId: 'reaktion', variant: 'std', score: 230 })); await until(() => ['u_anna', 'u_ben'].every(u => Object.keys(db.docs.get('board/' + u).dr).length));
  r = await A.ev(async () => { const t = Date.now; Date.now = () => t() + 60000; const x = await CK.board.daily.top({ gameId: 'reaktion', variant: 'std' }); Date.now = t; return { x, alt: await CK.board.daily.top({ date: '2020-01-01' }), falsch: CK.board.daily.submit({ gameId: 'reaktion', variant: 'std', score: 200, date: '2020-01-01' }) }; });
  ok(r.x.map(x => x.name + x.score).join() === 'Ben 2230,Lavakrabbe250' && !r.alt.length && r.falsch === false, 'Tages-Challenge: bester Versuch, richtige Reihenfolge');

  // 5. Bösartige und unplausible Einträge
  const now = Math.floor(Date.now() / 1000);
  db.docs.set('board/u_boese', { v: 1, name: '<img src=x onerror=window.__pwn=1>', avatar: '"><svg onload=1>', total: 9e9, r_cps_5_links: 12, t: { r_cps_5_links: now * 50 }, dr: { x: 1, [new Date().toISOString().slice(0, 10)]: ['a', '__proto__', {}] } });
  db.docs.set('board/u_lang', { v: 1, name: 'W'.repeat(5000), total: 5, r_cps_5_links: 11 }); db.docs.set('board/u_schummel', { v: 1, name: 'Schummel', total: 1e12, r_cps_5_links: 9999, r_reaktion_std: 1, r_constructor_std: 5, r_cps_x: '7' });
  db.docs.set('board/u_kaputt', { v: 1, name: { a: 1 }, total: 'viel' }); db.docs.set('board/u_inf', { v: 1, name: 'A\u202Eb\u200Bc', total: 1, r_cps_5_links: 10, t: null, dr: null });
  r = await A.ev(async () => { const t = Date.now; Date.now = () => t() + 120000; const x = { cps: await CK.board.top('cps', '5-links'), all: await CK.board.overall(), re: await CK.board.top('reaktion', 'std') }; Date.now = t; const d = document.createElement('div'); d.innerHTML = x.cps.map(e => e.name).join(' '); document.body.append(d); await new Promise(r => setTimeout(r, 200)); const imgs = d.querySelectorAll('*').length; d.remove(); return { ...x, pwn: window.__pwn, imgs }; });
  ok(!r.pwn && !r.imgs && r.cps.every(x => !/[<>"'&=]/.test(x.name) && [...x.name].length <= 20), 'Bösartiger Name ist harmlos: ' + r.cps[0].name); ok(r.cps[0].avatar === '' && r.cps[0].at === null, 'Fremdes Bild und Datum geprüft'); ok(!r.cps.some(x => x.score > 25) && !r.re.some(x => x.score < 100) && r.all.every(x => x.score <= 300) && !r.all.some(x => x.name === 'Schummel'), 'Unplausible Werte fehlen'); ok(!r.cps.some(x => x.name.length > 20) && r.cps.some(x => x.name === 'Abc'), 'Überlange Namen fehlen, unsichtbare Zeichen entfernt');
  for (const k of ['boese', 'lang', 'schummel', 'kaputt', 'inf']) db.docs.delete('board/u_' + k);

  // 6. Schreibfehler, dann Erfolg
  { db.fail = 'unavailable'; await A.spiel('cps', '5-links', 8.8); ok(await A.ev(() => CK.board.sync()) === false && (await A.ev(() => CK.board.status.error)) === 'unavailable', 'Schreibfehler leise gemerkt'); db.fail = null; await A.ev(() => dispatchEvent(new Event('online'))); ok(await until(() => db.docs.get('board/u_anna').r_cps_5_links === 8.8) && await until(() => A.ev(() => !CK.board.status.error)), 'Später erneut versucht und gespeichert'); }
  { const vorher = JSON.stringify(save('u_anna')); db.cache = true; const w = db.writes; await A.spiel('cps', '5-links', 8.9); await A.ev(() => CK.board.sync()); ok(db.writes === w && JSON.stringify(save('u_anna')) === vorher, 'Unbestätigter Lesestand überschreibt nichts'); db.cache = false; await A.ev(() => CK.board.sync()); }
  { const G = await player({ uid: 'u_gast' }); await G.ev(() => CK.board.ready); await G.spiel('cps', '5-links', 6); await G.ev(() => CK.board.profile.join('Gast')); await until(() => G.ev(() => CK.board.status.readOnly)); const w = db.writes; await G.ev(() => CK.board.sync()); ok(await G.ev(() => CK.board.status.readOnly) && db.writes === w && (await G.ev(() => CK.board.top('cps', '5-links'))).length === 3, 'Nur-Lese-Zugang: liest weiter, schreibt nicht mehr'); await G.context().close(); }

  // 7. Zweites Gerät: zusammenführen
  await A.ev(() => { CK.S.ach.erste = 1000; CK.S.days['2026-12-01'] = 3; CK.S.data.fabrik = { total: 500, keys: 10 }; CK.S.clicks = 900; CK.save(); return CK.board.sync(); });
  const A2 = await player({ uid: 'u_anna' }); await A2.ev(() => CK.board.ready); ok(await until(() => A2.ev(() => (CK.S.games.cps || {})['5-links']?.best === 8.9)), 'Neues Gerät holt den Stand'); ok(await A2.ev(() => CK.board.profile.get().joined && CK.board.profile.get().name) === 'Lavakrabbe', 'Profil kommt mit');
  await A2.spiel('reaktion', 'std', 210, 5); await A2.ev(() => { CK.S.data.fabrik = { total: 900, keys: 3 }; CK.S.days['2026-12-01'] = 1; CK.S.clicks = 100; CK.save(); return CK.board.sync(); }); await A.spiel('cps', '5-links', 10.1, 4); await A.ev(() => CK.board.sync());
  r = await A.ev(() => ({ c: CK.S.games.cps['5-links'], re: CK.S.games.reaktion.std, d: CK.S.days['2026-12-01'], f: CK.S.data.fabrik, k: CK.S.clicks, a: CK.S.ach.erste, ls: JSON.parse(localStorage['klickwerk-v1']).games.reaktion.std.best })); ok(r.c.best === 10.1 && r.re.best === 210 && r.ls === 210, 'Pro Rekord der bessere Wert'); ok(r.d === 3 && r.k === 900 && r.a === 1000, 'Zähler: der größere gewinnt'); ok(r.f.total === 900 && r.f.keys === 3, 'Fabrik wird ganz übernommen, nicht gemischt'); ok(r.re.hist.length === new Set(r.re.hist.map(x => x.t + '|' + x.s)).size && r.re.hist.length === 2, 'Verlauf ohne Doppelte');
  ok(await A.ev(() => { const a = JSON.parse(JSON.stringify(CK.S)), m = CK.board.merge(a, a), z = CK.board.merge(a, m); return JSON.stringify(m) === JSON.stringify(z) && m.xp === a.xp && m.games.cps['5-links'].n === a.games.cps['5-links'].n; }), 'Zusammenführen mit sich selbst ändert nichts'); ok(await A.ev(() => { const m = CK.board.merge(JSON.parse(JSON.stringify(CK.S)), { games: { cps: { '5-links': { best: 'x', n: null }, y: 5 } }, ach: 3, days: { q: 'z' }, data: { a: 1, __proto__: { p: 1 } }, xp: 'NaN', tasks: 7 }); return m.xp === CK.S.xp && m.games.cps['5-links'].best === 10.1 && !m.games.cps.y; }), 'Kaputte Sicherung schadet nicht');

  ok(await A.ev(() => { const s = (w, n, x) => ({ v: 1, xp: 1, games: {}, data: { q: { week: w, list: [{ id: 'a', n }, { id: 'b', n: x }] } } }), a = CK.board.merge(s('2026-W51', 3, 1), s('2026-W51', 2, 4)).data.q.list, b = CK.board.merge(s('2026-W51', 9, 9), s('2026-W52', 0, 1)).data.q; return a[0].n === 3 && a[1].n === 4 && b.week === '2026-W52' && b.list[0].n === 0; }), 'Wochen-Quests: gleiche Woche zusammen, sonst die neuere');
  // Echte Runde: der Kern meldet 'finish', der Eintrag entsteht von allein
  { const E = await player({ uid: 'u_echt' }); await E.ev(async () => { await CK.board.ready; CK.board.profile.join('Echt'); CK.S.opts.cps = { zeit: '1' }; CK.save(); location.hash = '#cps'; }); await E.waitForSelector('.pad'); for (let i = 0; i < 40 && await E.$('.pad'); i++) { await E.dispatchEvent('.pad', 'pointerdown', { button: 0, isPrimary: true, bubbles: true }).catch(() => { }); await wait(70); } await until(() => E.$('.result'), 12000); const lokal = await E.ev(() => Object.entries(CK.S.games.cps || {})[0]); ok(lokal && await until(() => Object.entries(db.docs.get('board/u_echt') || {}).some(([k, v]) => k.startsWith('r_cps_') && v === lokal[1].best), 8000), 'Echte Runde landet in der Rangliste: ' + (lokal && lokal[1].best)); await E.context().close(); }

  // 8. Größe
  { const L = await player({ uid: 'u_lang2' }); await L.ev(() => CK.board.ready); await L.ev(() => { for (let i = 0; i < 220; i++) (CK.S.games.cps = CK.S.games.cps || {})['v' + i] = { best: 5 + i, n: 60, sum: 300, hist: Array.from({ length: 60 }, (_, k) => ({ t: 1766000000000 + k * 1000 + i, s: 5.123 })) }; CK.S.rounds = 9; CK.S.xp = 99; CK.save(); return CK.board.sync(); }); const d = db.docs.get('data/users/u_lang2/save'), s = d && JSON.parse(d.save); ok(d && JSON.stringify(d).length < 256 * 1024 && s.games.cps && Object.keys(s.games.cps).length === 220 && s.games.cps.v219.best === 224, 'Großer Stand: Verlauf gekürzt, alle Rekorde da, ' + Math.round(JSON.stringify(d || '').length / 1024) + ' KiB'); ok(await L.ev(() => CK.S.games.cps.v0.hist.length) === 60, 'Auf dem Gerät bleibt der volle Verlauf'); await L.context().close(); }

  // 9. Löschen
  await A2.ev(() => CK.board.sync()); await A.ev(() => CK.reset()); ok(await until(() => !db.docs.has('board/u_anna') && save('u_anna').xp === 0), 'Alles löschen leert Sicherung und Eintrag'); await wait(500); ok(await A.ev(() => CK.S.rounds) === 0 && !db.docs.has('board/u_anna'), 'Gelöscht bleibt gelöscht');
  await A2.ev(() => CK.board.sync()); ok(await A2.ev(() => CK.board.status.backup.paused) === 'reset' && await A2.ev(() => CK.S.games.cps['5-links'].best) === 10.1 && save('u_anna').xp === 0, 'Anderes Gerät fragt nach, statt zu löschen oder zurückzuholen');
  await A2.ev(() => CK.board.resolve('keep')); ok(save('u_anna').games.cps['5-links'].best === 10.1 && await until(() => db.docs.has('board/u_anna')), 'Behalten sichert wieder');
  await A.ev(() => CK.board.sync()); await A.ev(() => CK.reset()); await until(() => save('u_anna').xp === 0); await A2.ev(() => CK.board.sync()); await A2.ev(() => CK.board.resolve('cloud')); ok(await A2.ev(() => CK.S.rounds) === 0 && await A2.ev(() => CK.board.status.backup.paused) === null, 'Auch hier löschen geht');

  // 10. Aussteigen, Schalter, fremder Code, anderes Konto
  await B.ev(() => CK.board.sync()); await B.ev(() => CK.board.profile.leave()); ok(await until(() => !db.docs.has('board/u_ben')) && save('u_ben').xp > 0, 'Aussteigen löscht nur den Eintrag');
  { await B.ev(() => CK.board.sync()); await B.ev(() => CK.board.setBackup(false)); const v = JSON.stringify(save('u_ben')); await B.spiel('cps', '5-links', 11); await B.ev(() => CK.board.sync()); ok(JSON.stringify(save('u_ben')) === v, 'Schalter aus: keine Sicherung'); await B.ev(() => { CK.board.setBackup(true); return CK.board.sync(); }); ok(await until(() => save('u_ben').games.cps['5-links'].best === 11), 'Schalter an: Sicherung läuft'); }
  ok(await B.ev(() => { const o = JSON.parse(JSON.stringify(CK.S)); o.data.board = { name: 'Fremd', on: true, at: 9e15 }; return CK.importSave(JSON.stringify(o)) && !CK.board.profile.get().joined && CK.board.profile.get().name !== 'Fremd'; }), 'Fremder Code schaltet keine Teilnahme ein');
  { const ls = await B.ev(() => ({ ...localStorage })), c = await b.newContext(), p = await c.newPage(); await p.addInitScript(o => { if (!localStorage['klickwerk-v1']) Object.assign(localStorage, o); }, ls); await p.exposeFunction('__db', (op, pf, a) => handle('u_cem', op, pf, a)); await p.addInitScript(fake, { uid: 'u_cem' }); await p.goto(url); if (!await p.evaluate(() => !!CK.board)) await p.addScriptTag({ path: path.resolve(__dirname, '../core/net.js') }); const lokal = await p.evaluate(() => CK.S.rounds); await p.evaluate(async () => { await CK.board.ready; await CK.board.sync(); }); ok(lokal > 0 && await p.evaluate(() => CK.board.status.backup.paused) === 'account' && !db.docs.has('data/users/u_cem/save'), 'Anderes Konto: Stand wird nicht still vermischt'); await c.close(); }

  // Ohne Kennung (user hängt): lesen geht, schreiben nicht
  { const w = db.writes, p = await player({ uid: 'u_x', nurDb: true }); await until(() => p.ev(() => CK.board.online), 22000); await p.spiel('cps', '5-links', 3); ok(await p.ev(async () => { await CK.board.sync(); return CK.board.online && CK.board.status.readOnly && (await CK.board.top('cps', '5-links')).length > 0; }) && db.writes === w, 'user antwortet nie: Liste lesbar, kein Schreiben'); await p.context().close(); }
  // Daten anderer Dateien
  { const F = await player({ uid: 'u_fav' }); await F.ev(() => CK.board.ready); await F.spiel('cps', '5-links', 7); await F.ev(() => { CK.S.data.fav = { cps: 5, aim: 6 }; CK.save(); return CK.board.sync(); }); await F.ev(() => { delete CK.S.data.fav.cps; CK.save(); return CK.board.sync(); }); ok(await F.ev(() => Object.keys(CK.S.data.fav).join()) === 'aim' && Object.keys(save('u_fav').data.fav).join() === 'aim', 'Entfernter Favorit bleibt entfernt');
    const x = await F.ev(() => { const s = data => ({ v: 1, xp: 1, games: {}, data }), d = CK.board.merge(s({ rennen: { a: { w: 50, s: [.1, .2, .3] } }, daily: { n: 1, best: 9, days: { q: { p: [5], total: 5 }, r: { p: [1, 1, 1], total: 3, done: 1 } } } }), s({ rennen: { a: { w: 60, s: [.5] }, b: { w: 1, s: [] } }, daily: { n: 2, best: 4, days: { q: { p: [2, 2], total: 4 }, r: { p: [9], total: 9 } } } })).data; return d; }); ok(x.rennen.a.w === 60 && x.rennen.a.s.length === 1 && x.rennen.b, 'Geist: Tempo und Aufnahme bleiben zusammen'); ok(x.daily.n === 2 && x.daily.best === 9 && x.daily.days.q.total === 4 && x.daily.days.r.total === 3, 'Tagesläufe werden nicht gemischt');
    if (await F.ev(() => !!CK.byId.eruption)) { await F.ev(() => { CK.board.profile.join('Tagheld'); CK.board.daily.submit({ gameId: 'eruption', variant: 'std', score: 2750 }); CK.board.submit({ gameId: 'eruption', variant: 'std', score: 2750 }); }); await until(() => Object.keys((db.docs.get('board/u_fav') || { dr: {} }).dr).length); const l = await F.ev(() => CK.board.daily.top({ gameId: 'eruption', variant: 'std' })); ok(l.length === 1 && l[0].score === 2750 && l[0].me && !('r_eruption_std' in db.docs.get('board/u_fav')), 'Daily Eruption: Tageswertung ja, Gesamtwertung nein'); } await F.context().close(); }

  // 11. Mehr als 100 Spieler
  for (const k of [...db.docs.keys()]) if (k.startsWith('board/')) db.docs.delete(k);
  for (let i = 0; i < 130; i++) db.docs.set('board/u_n' + i, { v: 1, name: 'Spieler ' + i, avatar: 'tiki', total: 1000 - i, r_cps_5_links: 3 + i / 50, t: {}, dr: {} });
  { const M = await player({ uid: 'u_m' }); await M.ev(() => CK.board.ready); r = await M.ev(() => CK.board.top('cps', '5-links', 5)); ok(r.length >= 5 && r[0].name === 'Spieler 129' && r[4].rank === 5, 'Viele Spieler: Liste fragt gezielt nach ' + JSON.stringify(r.map(x => [x.rank, x.name, x.score]))); await M.context().close(); }

  // 12. Block in den Optionen
  for (const w of [1100, 320]) { const p = await player({ uid: 'u_p' + w, w }); await p.ev(() => CK.board.ready); await p.ev(() => { document.querySelector('#app').replaceChildren(CK.board.panel()); }); await p.fill('.netz input[type=text]', 'a'); await p.click('[data-a=join]'); ok(await p.textContent('.netz [data-err]') !== '', w + ' px: Fehlertext bei zu kurzem Namen'); await p.click('[data-a=idea]'); await p.click('[data-a=join]'); ok(await p.locator('[data-a=leave]').count() === 1 && await until(() => db.docs.has('board/u_p' + w)), w + ' px: Mitmachen über den Block'); ok(await p.ev(() => document.documentElement.scrollWidth <= innerWidth), w + ' px: kein Seitwärtsscrollen'); if (out) await p.screenshot({ path: `${out}/block-${w}.png`, fullPage: true }); await p.context().close(); }

  ok(!db.overlap, 'Nie zwei Schreibvorgänge gleichzeitig am selben Dokument'); ok(db.log.every(x => /^(set|delete) (board\/u_\w+|data\/users\/u_\w+\/save)$/.test(x)), 'Geschrieben wird nur in eigene Pfade');
  ok(!errs.length, 'Keine Skriptfehler ' + [...new Set(errs)].join(' | ')); await b.close(); console.log(bad ? bad + ' Fehler' : 'Alles bestanden'); process.exit(bad ? 1 : 0);
})();
