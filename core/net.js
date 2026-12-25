/* Overheat – CK.board: globale Rangliste, Tages-Challenge-Wertung, Profil und private Sicherung des Spielstands.
   Auf der Website läuft das über Firebase (CK.cloud, core/fire.js), als claude.ai-Seite über deren Datenbank.
   Fehlt beides (file://), bleibt alles lokal: online = false.
   Aufbau der Datenbank und Zugriffsregeln: DB.md. */
{
  const { T, h, $ } = CK;
  const CAP = 1.5, BASE = 100, TTL = 45000, WAIT = 8000, CALL = 20000, MAX_BYTES = 230000, KEEP_DAYS = 7, HIST = 60;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const own = o => Object.keys(o).filter(k => k !== '__proto__' && k !== 'constructor' && k !== 'prototype');
  const canon = x => Array.isArray(x) ? '[' + x.map(canon).join() + ']' : isObj(x) ? '{' + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(x[k])).join() + '}' : JSON.stringify(x === undefined ? null : x);
  const num0 = x => Number.isFinite(x) && x > 0 ? x : 0;
  const clone = x => JSON.parse(JSON.stringify(x));

  /* ---------- Zustand dieses Geräts ---------- */
  // Bewusst nicht im Spielstand: gehört zum Gerät und darf nicht mit einem Spielstand-Code wandern.
  // uid (zuletzt abgeglichenes Konto), epoch (Stand der letzten Löschung), backup (Schalter), reset/leave (noch zu erledigen), paused
  const NET = 'overheat-net'; let mem = {};
  const st = () => { try { const o = JSON.parse(localStorage.getItem(NET)); if (isObj(o)) return o; } catch { } return mem; };
  const put = p => { const o = { ...st(), ...p }; for (const k in o) if (o[k] === undefined) delete o[k]; mem = o; try { localStorage.setItem(NET, JSON.stringify(o)); } catch { } };

  let db = null, uid = null, online = false, readOnly = false, cloud = null, stopped = false, error = null, saving = false, backupAt = 0;
  let mine = null, sent = '', saved = '', checked = false, firstSync = true, leseFehler = false; // leseFehler: verbunden, aber die Rangliste ließ sich zuletzt nicht lesen

  const da = () => online && !leseFehler;
  const status = () => ({ online: da(), joined: prof().on && (!cloud || !!uid), google: !!cloud && cloud.google, cloud: !!cloud, readOnly, saving, error, backup: { on: st().backup !== false, at: backupAt || null, paused: st().paused || null } });
  let subs = [], lastStatus = '', queued = false;
  const onChange = fn => { subs.push(fn); return () => { subs = subs.filter(f => f !== fn); }; };
  const notify = force => {
    if (force) lastStatus = ''; if (queued) return; queued = true;
    Promise.resolve().then(() => { queued = false; const s = status(), k = JSON.stringify(s); if (k === lastStatus) return; lastStatus = k; for (const f of [...subs]) { try { f(s); } catch (e) { console.error(e); } } CK.emit && CK.emit('board', s); });
  };

  /* ---------- Profil ---------- */
  // Nur Buchstaben, Ziffern und wenige Zeichen: damit ist ein Name auch dann harmlos, wenn ihn jemand als HTML einsetzt.
  const cleanName = s => typeof s !== 'string' || s.length > 400 ? '' : [...s.normalize('NFKC').replace(/[^\p{L}\p{N} _.!-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 20).join('').trim();
  const okName = s => [...s].length >= 2 && /[\p{L}\p{N}]/u.test(s);
  const cleanAvatar = s => typeof s === 'string' && /^[a-z0-9-]{1,24}$/.test(s) ? s : '';
  const prof = () => { const p = CK.S.data.board, n = isObj(p) ? cleanName(p.name) : ''; return { name: okName(n) ? n : '', avatar: isObj(p) ? cleanAvatar(p.avatar) : '', on: isObj(p) && p.on === true && okName(n), at: isObj(p) ? num0(p.at) : 0 }; };
  const setProf = p => { const o = { ...prof(), ...p, at: Date.now() }; CK.S.data.board = o; CK.save(); notify(true); };
  const WORDS = [['Flink', 'Ruhig', 'Hell', 'Weiß', 'Rot', 'Blau', 'Leise', 'Doppel'], ['punkt', 'kern', 'linie', 'takt', 'impuls', 'feld', 'welle', 'pegel']], WORDS_EN = [['Quick', 'Calm', 'Bright', 'White', 'Red', 'Blue', 'Quiet', 'Double'], ['Point', 'Kernel', 'Line', 'Pulse', 'Signal', 'Field', 'Wave', 'Level']];
  const any = a => a[Math.floor(Math.random() * a.length)]; // nicht CK.pick: der Zufall einer Runde mit Startwert bleibt unberührt
  const suggest = () => { const w = CK.EN ? WORDS_EN : WORDS; return any(w[0]) + any(w[1]) + (10 + Math.floor(Math.random() * 90)); };
  const NAME_ERR = () => T('Der Name braucht 2 bis 20 Zeichen: Buchstaben, Ziffern, Leerzeichen und _ - . !', 'The name needs 2 to 20 characters: letters, digits, spaces and _ - . !');
  const dabei = () => T(`Du bist dabei als ${prof().name}`, `You are in as ${prof().name}`);
  const profile = {
    get: () => { const p = prof(); return { name: p.name, avatar: p.avatar, joined: p.on }; },
    set({ name, avatar } = {}) {
      const p = {}; if (name !== undefined) { const roh = String(name).normalize('NFKC').replace(/\s+/g, ' ').trim(); p.name = cleanName(roh); if (p.name !== roh || !okName(p.name)) return { ok: false, name: prof().name, error: NAME_ERR() }; }
      if (avatar !== undefined) p.avatar = cleanAvatar(avatar);
      setProf(p); if (prof().on) plan(1500); return { ok: true, name: prof().name };
    },
    join(name) { if (name !== undefined) { const r = profile.set({ name }); if (!r.ok) return r; } if (!prof().name) return { ok: false, name: '', error: NAME_ERR() }; setProf({ on: true }); put({ leave: undefined }); if (cloud && !uid) cloud.anon().then(id => { entered(id); CK.toast(dabei()); }, () => { error = 'unavailable'; setProf({ on: false }); CK.toast(T('Die Verbindung hat nicht geklappt. Versuch es gleich noch einmal.', 'Could not connect. Try again in a moment.')); }); plan(300); return { ok: true, name: prof().name }; },
    leave() { const id = uid || st().uid; setProf({ on: false }); if (id) put({ leave: id }); mine = null; sent = ''; checked = false; cache.clear(); plan(100); return { ok: true }; },
    suggest
  };

  /* ---------- Bestwerte prüfen und verpacken ---------- */
  // Grobe Grenzen gegen erfundene Werte: [kleinster, größter] glaubhafter Wert. Spiele können limit:[min,max] selbst setzen.
  const wpm = [0, 260], LIMITS = { tipptest: wpm, rennen: wpm, cps: [0, 25], leertaste: [0, 25], doppelklick: [25, 2000], aim: [150, 20000], reaktion: [100, 5000], verfolgen: [0, 100], sequenz: [0, 80], zahlen: [0, 60], muster: [0, 60], farbfalle: [0, 300] };
  const plausible = (g, v, s) => {
    if (!g || typeof v !== 'string' || !v || v.length > 60 || !Number.isFinite(s) || s <= 0) return false;
    let p; try { p = CK.parOf(g, v); } catch { } if (!Number.isFinite(p) || p <= 0) return false;
    const l = Array.isArray(g.limit) ? g.limit : LIMITS[g.id] || (g.better === 'low' ? [p * .12, p * 200] : [0, p * 8]);
    return s >= l[0] && s <= l[1];
  };
  const better = (g, a, b) => g.better === 'low' ? a < b : a > b;
  // Feldname je Spiel+Variante, oberste Ebene, weil die Datenbank nur danach sortieren kann.
  const field = (id, v) => `r_${id}_` + v.replace(/[^A-Za-z0-9]/g, c => c === '-' ? '_' : `_x${c.charCodeAt(0).toString(16).padStart(4, '0')}_`);
  const unfield = k => { const m = /^r_([A-Za-z0-9-]{1,40})_(.{1,120})$/.exec(k); return m && { id: m[1], v: m[2].replace(/_x([0-9a-f]{4})_|_/g, (_, x) => x ? String.fromCharCode(parseInt(x, 16)) : '-') }; };
  const secs = t => { t = Math.floor(num0(t) / 1000); return t > 1.5e9 && t < Date.now() / 1000 + 86400 ? t : 0; };
  const isDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const dayOf = off => { const d = new Date(); d.setDate(d.getDate() + off); return CK.day(d); };
  const inList = id => CK.games.includes(CK.byId[id]); // Reihen wie 'eruption' haben eine Tageswertung, zählen aber nicht als Spiel
  const points = (id, s, v) => Math.round(CK.ratio(CK.byId[id], s, v) * 1e4);
  const sum = recs => { const per = {}; for (const r of recs.values()) per[r.id] = Math.max(per[r.id] || 0, Math.min(CAP, CK.ratio(CK.byId[r.id], r.s, r.v))); const l = Object.values(per); return { score: Math.round(l.reduce((a, x) => a + x, 0) * 100), games: l.length }; };

  // Eigene Bestwerte: Spielstand, dazu direkt gemeldete Werte und was schon in der Datenbank steht.
  const extra = new Map();
  const take = (map, r) => { const k = field(r.id, r.v), o = map.get(k); if (!o || better(CK.byId[r.id], r.s, o.s)) map.set(k, r); };
  const myRecs = () => {
    const m = new Map();
    for (const id of own(CK.S.games)) { const g = CK.byId[id]; if (inList(id)) for (const v of own(CK.S.games[id])) { const r = CK.S.games[id][v]; if (isObj(r) && plausible(g, v, r.best)) take(m, { id, v, s: r.best, t: secs(((Array.isArray(r.hist) ? r.hist : []).find(x => x.s === r.best) || {}).t) }); } }
    for (const r of extra.values()) take(m, r); if (mine) for (const r of mine.recs.values()) take(m, r);
    return m;
  };
  const validDaily = d => isObj(d) && plausible(CK.byId[d.g], d.v, d.s);
  const betterDaily = (a, b) => !validDaily(a) ? b : !validDaily(b) ? a : points(b.g, b.s, b.v) > points(a.g, a.s, a.v) ? b : a;
  const myDaily = () => { const from = dayOf(-KEEP_DAYS + 1), out = {}, a = isObj(CK.S.data.boardDaily) ? CK.S.data.boardDaily : {}, b = mine ? mine.daily : {}; for (const d of new Set([...own(a), ...own(b)])) if (isDay(d) && d >= from) { const x = betterDaily(a[d], b[d]); if (validDaily(x)) out[d] = x; } return out; };
  const build = () => {
    const p = prof(), recs = myRecs(), o = { v: 1, name: p.name, avatar: p.avatar, total: sum(recs).score, t: {}, dr: {} };
    for (const [k, r] of [...recs].slice(0, 600)) { o[k] = r.s; if (r.t) o.t[k] = r.t; }
    for (const [d, x] of Object.entries(myDaily())) { o['d_' + d.replace(/-/g, '_')] = points(x.g, x.s, x.v); o.dr[d] = [x.s, x.g, x.v, secs(x.t)]; }
    return o;
  };
  // Fremdes Dokument: nichts davon ist vertrauenswürdig. Punkte werden immer selbst nachgerechnet.
  const parse = (id, o) => {
    if (!isObj(o)) return null; const name = cleanName(o.name); if (!okName(name)) return null;
    const recs = new Map(), t = isObj(o.t) ? o.t : {}, daily = {}, last = dayOf(1), from = dayOf(-KEEP_DAYS);
    for (const k of own(o).slice(0, 900)) { const f = k.startsWith('r_') && unfield(k); if (f && inList(f.id) && plausible(CK.byId[f.id], f.v, o[k])) recs.set(k, { id: f.id, v: f.v, s: o[k], t: secs(num0(t[k]) * 1000) }); }
    if (isObj(o.dr)) for (const d of own(o.dr).slice(0, 30)) { const a = o.dr[d]; if (isDay(d) && d <= last && d >= from && Array.isArray(a) && plausible(CK.byId[a[1]], a[2], a[0])) daily[d] = { s: a[0], g: a[1], v: a[2], t: secs(num0(a[3]) * 1000) * 1000 }; }
    return { id, name, avatar: cleanAvatar(o.avatar), recs, daily, ...sum(recs) };
  };

  /* ---------- Datenbank-Aufrufe ---------- */
  const TERMINAL = ['revoked', 'not_granted', 'capability_disabled', 'capability_removed'];
  const limited = (p, ms = CALL) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no({ code: 'unavailable', message: 'timeout' }), ms); })]).finally(() => clearTimeout(t)); };
  const lost = () => { db = null; online = false; notify(); };
  const fail = e => { const c = e && e.code; if (TERMINAL.includes(c)) lost(); return c || 'unavailable'; };
  const readDoc = async path => { const s = await limited(db.doc(path).get()); if (s.metadata && s.metadata.fromCache) throw { code: 'unavailable', message: 'cache' }; return s.exists ? s.data() : null; };
  const writeDoc = async (path, data) => { try { await limited(data ? db.doc(path).set(data) : db.doc(path).delete()); } catch (e) { throw { code: (e && e.code) || 'unavailable', write: true }; } };
  const savePath = () => `data/users/${uid}/save`, boardPath = () => `board/${uid}`;

  /* ---------- Lesen (mit Zwischenspeicher) ---------- */
  const cache = new Map(); // Schlüssel -> {at, docs, full, p}
  const query = async (key, order, dir) => {
    const c = cache.get(key) || {}; if (c.docs && Date.now() - c.at < TTL) return c; if (c.p) return c.p;
    c.p = (async () => {
      try { const s = await limited(db.collection('board').orderBy(order, dir).limit(BASE).get(), 10000); c.docs = s.docs.map(d => parse(d.id, d.data())).filter(Boolean); c.full = s.docs.length < BASE; c.at = Date.now(); if (leseFehler) { leseFehler = false; notify(); } }
      catch (e) { fail(e); if (!c.docs && !leseFehler) { leseFehler = true; notify(); } }
      c.p = null; return c;
    })();
    cache.set(key, c); return c.p;
  };
  // Bis 100 Spieler reicht eine einzige Abfrage für alle Listen. Erst darüber wird je Liste nachgefragt.
  const players = async (order, dir) => {
    if (!db) return { docs: [], full: false, local: true };
    let c = await query('base', 'total', 'desc'); if (c.docs && !c.full && order !== 'total') { const e = await query(order, order, dir); if (e.docs) c = e; }
    const p = prof(), raus = !p.on && st().leave === uid, local = !c.docs, docs = (c.docs || []).filter(d => d.id !== uid || !p.on && !raus && !st().reset);
    if (p.on && uid) docs.push(parse(uid, build())); return { docs: docs.filter(Boolean), full: !!c.full, local };
  };
  const list = async (order, dir, limit, get, cmp) => {
    limit = Math.min(100, Math.max(1, Math.floor(limit) || 20)); const { docs, full, local } = await players(order, dir);
    if (local) { const r = get({ recs: myRecs(), daily: myDaily(), ...sum(myRecs()) }), p = prof(); return r && r.score > 0 ? [{ rank: null, name: p.name || T('Du', 'You'), avatar: p.avatar, me: true, at: null, ...r }] : []; }
    const rows = docs.map(d => { const r = get(d); return r && r.score > 0 && { rank: 0, name: d.name, avatar: d.avatar, me: d.id === uid, at: null, ...r }; }).filter(Boolean).sort((a, b) => cmp(a, b) || (a.at || Infinity) - (b.at || Infinity) || (a.name < b.name ? -1 : 1));
    rows.forEach((r, i) => { r.rank = i && !cmp(rows[i - 1], r) ? rows[i - 1].rank : i + 1; });
    const out = rows.slice(0, limit), me = rows.slice(limit).find(r => r.me); if (me) out.push(full ? me : { ...me, rank: null }); return out;
  };
  const ms = t => t ? t * 1000 : null;
  const top = async (id, v, limit) => { const g = CK.byId[id]; if (!g || typeof v !== 'string') return []; const k = field(id, v); return list(k, g.better === 'low' ? 'asc' : 'desc', limit, d => { const r = d.recs.get(k); return r && { score: r.s, at: ms(r.t) }; }, (a, b) => g.better === 'low' ? a.score - b.score : b.score - a.score); };
  const overall = limit => list('total', 'desc', limit, d => ({ score: d.score, games: d.games }), (a, b) => b.score - a.score);
  const daily = {
    submit({ gameId, variant, score, date = CK.day() } = {}) {
      if (!isDay(date) || date < dayOf(-1) || date > dayOf(1) || !plausible(CK.byId[gameId], variant, score)) return false;
      const all = CK.S.data.boardDaily = isObj(CK.S.data.boardDaily) ? CK.S.data.boardDaily : {}, neu = { s: score, g: gameId, v: variant, t: Date.now() }; if (betterDaily(all[date], neu) !== neu) return false;
      all[date] = neu; for (const d of own(all)) if (d < dayOf(-KEEP_DAYS + 1)) delete all[d]; CK.save(); plan(4000); notify(true); return true;
    },
    top(o = {}, lim) {
      if (typeof o === 'string') o = { date: o, limit: lim }; else if (typeof o === 'number') o = { limit: o };
      const { date = CK.day(), gameId, variant, limit } = o; if (!isDay(date)) return Promise.resolve([]);
      return list('d_' + date.replace(/-/g, '_'), 'desc', limit, d => { const x = d.daily[date]; return x && (!gameId || x.g === gameId) && (!variant || x.v === variant) && { score: x.s, gameId: x.g, variant: x.v, at: x.t || null }; }, (a, b) => points(b.gameId, b.score, b.variant) - points(a.gameId, a.score, a.variant));
    },
    mine(date = CK.day()) { const x = myDaily()[date]; return x ? { score: x.s, gameId: x.g, variant: x.v, at: x.t || null } : null; }
  };

  /* ---------- Stände zusammenführen ---------- */
  const mergeRec = (g, a, b) => {
    const okR = r => isObj(r) && Number.isFinite(r.best) && Number.isFinite(r.n); if (!okR(b)) return a; if (!okR(a)) return b;
    const ha = Array.isArray(a.hist) ? a.hist : [], hb = Array.isArray(b.hist) ? b.hist : [], seen = new Set(ha.map(x => x.t + '|' + x.s)), more = b.n > a.n ? b : a;
    return { ...b, ...a, best: g ? better(g, b.best, a.best) ? b.best : a.best : more.best, n: more.n, sum: more.sum, hist: [...ha, ...hb.filter(x => isObj(x) && Number.isFinite(x.s) && !seen.has(x.t + '|' + x.s))].sort((x, y) => num0(x.t) - num0(y.t)).slice(-HIST) };
  };
  const deep = (a, b, tiefe = 0) => {
    if (b === undefined || b === null) return a; if (a === undefined || a === null) return b;
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b); if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
    if (Array.isArray(a) && Array.isArray(b)) return b.length > a.length ? b : a.length === b.length && tiefe < 12 && a.every((x, i) => isObj(x) && isObj(b[i]) && x.id === b[i].id && x.kind === b[i].kind) ? a.map((x, i) => deep(x, b[i], tiefe + 1)) : a;
    if (isObj(a) && isObj(b) && tiefe < 12) {
      for (const k of ['day', 'date', 'week']) if (typeof a[k] === typeof b[k] && a[k] !== b[k] && ['string', 'number'].includes(typeof a[k])) return b[k] > a[k] ? b : a;
      const o = {}; for (const k of new Set([...own(a), ...own(b)])) o[k] = deep(a[k], b[k], tiefe + 1); return o;
    }
    return a;
  };
  // Ein laufender Kampf oder Lauf kommt immer ganz von einem Gerät: vom Stand mit dem höheren Zähler, bei Gleichstand vom weiteren.
  const ganz = (feld, zaehler, weit, amStart) => (a, b) => { const o = deep(a, b), x = a[feld], y = b[feld], n = num0(a[zaehler]) - num0(b[zaehler]); o[feld] = (n ? n > 0 ? x : y : x && y ? weit(y) > weit(x) ? y : x : amStart ? null : x || y) || null; return o; };
  const mergers = {
    waechter: ganz('kampf', 'kaempfe', k => num0(k.runde) + (k.ende ? 1e6 : 0), true), chaos: ganz('c', 'gespielt', c => (c.punkte || []).length), party: ganz('p', 'gespielt', p => num0(p.rund)),
    progress: (a, b) => { const o = deep(a, b), l = isObj(o.week) && Array.isArray(o.week.list) ? o.week.list : []; for (const q of l) if (isObj(q) && isObj(q.seen)) q.n = Math.max(num0(q.n), Object.keys(q.seen).length); return o; }, // „verschiedene Spiele“ zählt die vereinigte Menge
    board: (a, b) => num0(b.at) > num0(a.at) ? b : a,
    boardDaily: (a, b) => { const o = {}; for (const d of new Set([...own(a), ...own(b)])) { const x = betterDaily(a[d], b[d]); if (x) o[d] = x; } return o; },
    rennen: (a, b) => { const o = { ...b, ...a }; for (const k of own(b)) if (isObj(a[k]) && isObj(b[k]) && num0(b[k].w) > num0(a[k].w)) o[k] = b[k]; return o; }, // Geist: Tempo und Aufnahme gehören zusammen
    daily: (a, b) => { const o = deep(a, b), x = isObj(a.days) ? a.days : {}, y = isObj(b.days) ? b.days : {}, n = e => isObj(e) && Array.isArray(e.p) ? e.p.length * 1e5 + num0(e.total) : -1; o.days = {}; for (const d of new Set([...own(x), ...own(y)])) o.days[d] = n(y[d]) > n(x[d]) ? y[d] : x[d] || y[d]; return o; }, // ein Lauf je Tag, nie zwei mischen
    fabrik: (a, b) => num0(b.total) > num0(a.total) ? b : a // Guthaben und Maschinen gehören zusammen, nie mischen
  };
  const fresh = s => !s.rounds && !s.xp && !num0(((s.data || {}).fabrik || {}).total);
  const merge = (a, b) => {
    a = clone(a); if (!isObj(b)) return a; b = clone(b); const o = { ...a }, neu = fresh(a);
    for (const k of ['xp', 'rounds', 'clicks', 'keys', 'ms']) o[k] = Math.max(num0(a[k]), num0(b[k]));
    const each = (k, f) => { const x = isObj(a[k]) ? a[k] : {}, y = isObj(b[k]) ? b[k] : {}; o[k] = {}; for (const i of new Set([...own(x), ...own(y)])) { const r = f(x[i], y[i], i); if (r !== undefined) o[k][i] = r; } };
    each('games', (x, y, id) => { const r = {}; x = isObj(x) ? x : {}; y = isObj(y) ? y : {}; for (const v of new Set([...own(x), ...own(y)])) { const m = mergeRec(CK.byId[id], x[v], y[v]); if (isObj(m) && Number.isFinite(m.best) && Number.isFinite(m.n)) r[v] = m; } return r; });
    each('ach', (x, y) => x && y ? Math.min(Number(x) || Infinity, Number(y) || Infinity) === Infinity ? x : Math.min(Number(x) || Infinity, Number(y) || Infinity) : x || y);
    each('days', (x, y) => Math.max(num0(x), num0(y)));
    each('opts', (x, y) => isObj(x) ? x : isObj(y) ? y : undefined);
    each('data', (x, y, k) => { if (!isObj(x)) return isObj(y) ? y : undefined; if (!isObj(y)) return x; try { const m = mergers[k]; return m ? m(x, y) : deep(x, y); } catch (e) { console.error(e); return x; } });
    if (neu && isObj(b.cfg)) o.cfg = { ...a.cfg, ...b.cfg, lang: a.cfg.lang };
    const ta = a.tasks, tb = b.tasks;
    if (isObj(tb) && Array.isArray(tb.list) && (!ta || tb.day > ta.day)) o.tasks = tb;
    else if (ta && isObj(tb) && tb.day === ta.day && Array.isArray(tb.list)) o.tasks = { ...ta, list: ta.list.map((t, i) => { const u = tb.list[i]; if (!isObj(u) || u.kind !== t.kind || u.id !== t.id || u.goal !== t.goal) return t; const r = { ...t, n: Math.max(num0(t.n), num0(u.n)) }; if (Array.isArray(t.seen) && Array.isArray(u.seen)) { r.seen = [...new Set([...t.seen, ...u.seen])]; r.n = r.seen.length; } return r; }) };
    return o;
  };
  // Inhalte tauschen statt Objekte, weil andere Dateien Verweise auf ihre Daten halten können.
  const fill = (ziel, neu) => { for (const k of Object.keys(ziel)) if (!(k in neu)) delete ziel[k]; for (const k of own(neu)) { if (isObj(ziel[k]) && isObj(neu[k])) fill(ziel[k], neu[k]); else ziel[k] = neu[k]; } };
  const apply = m => {
    const S = CK.S, lauf = CK.cur && CK.cur.g.id; m = clone(m); m.id = S.id; if (lauf && S.data[lauf]) m.data[lauf] = clone(S.data[lauf]); // laufendes Spiel nicht unter den Füßen ändern
    if (canon(m) === canon(S)) return false; const set = S.cfg.set; fill(S, m); CK.save(); if (S.cfg.set !== set) CK.applySet();
    const f = document.activeElement; if (!(f && f.matches('input,textarea,select')) && CK.emit) CK.emit('sync'); else if (CK.header) CK.header();
    return true;
  };

  /* ---------- Sicherung ---------- */
  const bytes = o => new TextEncoder().encode(JSON.stringify(o)).length;
  const pack = (s, epoch) => { // Dokumente dürfen höchstens 256 KiB haben: notfalls ältere Verläufe weglassen, Rekorde nie
    s = clone(s); for (const n of [HIST, 45, 30, 20, 10, 4, 0]) { for (const g of Object.values(s.games)) for (const r of Object.values(g)) if (Array.isArray(r.hist)) r.hist = n ? r.hist.slice(-n) : []; const d = { v: 1, epoch, save: canon(s) }; if (bytes(d) < MAX_BYTES) return d; }
    throw { code: 'size' };
  };
  const unpack = d => { if (!isObj(d) || typeof d.save !== 'string') return null; try { const s = JSON.parse(d.save); return isObj(s) && s.v === 1 ? s : null; } catch { return null; } };
  const mark = t => { let x = 7; for (let i = 0; i < t.length; i++) x = Math.imul(x, 31) + t.charCodeAt(i) | 0; return t.length + '.' + x; };
  const local = () => { const s = clone(CK.S); delete s.id; return s; };
  const pause = grund => { if (st().paused !== grund) { put({ paused: grund }); CK.toast(T('Deine Sicherung wartet auf eine Entscheidung. Schau in die Optionen.', 'Your backup needs a decision. Have a look in the options.')); } notify(); };
  const backup = async force => {
    if (st().paused || !force && canon(local()) === saved) return;
    const d = await readDoc(savePath()), z = st(), cloud = unpack(d), epoch = Math.max(num0(z.epoch), d ? num0(d.epoch) : 0);
    if (st().reset) return void (again = true); // während des Lesens gelöscht: erst die Löschung erledigen
    if (!fresh(CK.S)) { if (z.uid && z.uid !== uid) return pause('account'); if (z.epoch !== undefined && d && num0(d.epoch) > z.epoch) return pause('reset'); }
    if (!d && fresh(CK.S)) { put({ uid, epoch }); saved = canon(local()); return; } // wer nur schaut, belegt keinen Platz
    const vonHier = cloud && z.last === mark(d.save) && !fresh(CK.S), m = cloud && !vonHier ? merge(local(), cloud) : local(); put({ uid, epoch }); // letzte Sicherung stammt von hier: dieses Gerät ist weiter, nichts Entferntes oder Beendetes zurückholen
    if (cloud && !vonHier) apply(m);
    const neu = pack(m, epoch); if (!d || d.save !== neu.save || num0(d.epoch) !== epoch) await writeDoc(savePath(), neu); put({ last: mark(neu.save) });
    saved = canon(local()); backupAt = Date.now();
  };
  const wipe = async () => { // „Alles löschen“ auch in der Datenbank
    const z = st(); if (z.uid !== uid) return put({ reset: undefined, leave: undefined });
    if (cloud && !cloud.google) { await writeDoc(boardPath(), null); if (st().reset === z.reset) put({ reset: undefined, leave: undefined }); return cache.clear(); }
    const d = await readDoc(savePath()); if (!d || num0(d.epoch) <= z.reset) await writeDoc(savePath(), { v: 1, epoch: z.reset, save: '{"v":1,"xp":0,"games":{}}' });
    await writeDoc(boardPath(), null); if (st().reset === z.reset) put({ reset: undefined, leave: undefined }); cache.clear();
  };
  const publish = async () => {
    if (!prof().on || st().paused) return; if (canon(build()) === sent) return;
    if (!checked) { const d = await readDoc(boardPath()); if (st().reset || !prof().on) return void (again = true); mine = d && parse(uid, d); checked = true; if (d && canon(d) === canon(build())) { sent = canon(d); return; } }
    const o = build(); if (cloud && !cloud.google) put({ uid }); await writeDoc(boardPath(), o); if (prof().on && !st().leave && !st().reset) sent = canon(o); const b = cache.get('base'); if (b) b.at = 0; notify(true);
  };

  /* ---------- Schreiben: immer nur ein Vorgang gleichzeitig, Fehler später erneut ---------- */
  let busy = null, again = false, timer = 0, due = 0, tries = 0;
  const canBackup = () => st().backup !== false && (!cloud || cloud.google); // ein anonymer Zugang gilt nur in diesem Browser
  const plan = wait => { if (!db || !uid || readOnly || stopped) return; const t = Date.now() + wait; if (timer && due <= t) return; clearTimeout(timer); due = t; timer = setTimeout(() => { timer = 0; work(); }, wait); };
  const once = async force => {
    if (!db || !uid || readOnly || stopped) return false;
    try {
      if (st().reset) await wipe(); if (st().leave) { if (st().leave === uid) await writeDoc(boardPath(), null); put({ leave: undefined }); }
      if (canBackup() && (force || firstSync || Date.now() - backupAt > 60000)) { await backup(force || firstSync); firstSync = false; } else if (canBackup() && canon(local()) !== saved) plan(61000 - (Date.now() - backupAt));
      await publish(); tries = 0; error = null; return true;
    } catch (e) {
      if (!e || !e.code) console.error(e); const c = fail(e); error = c;
      if (c === 'invalid_argument' && e.write) readOnly = true; else if (c === 'quota_exceeded' || c === 'size') stopped = true;
      else { const t = Math.min(600000, 15000 * 2 ** tries++) * (.8 + Math.random() * .4); clearTimeout(timer); timer = 0; plan(t); }
      return false;
    }
  };
  const work = force => {
    if (busy) { again = true; return force ? busy.then(() => work(true)) : busy; }
    saving = true; notify();
    return busy = (async () => { let good, n = 0; do { again = false; good = await once(force); } while (again && good && ++n < 5); return good; })().finally(() => { busy = null; saving = false; notify(); });
  };
  const sync = () => work(true);

  const resolve = async wahl => {
    const z = st(); if (!z.paused || !db || !uid) return false;
    try {
      const d = await readDoc(savePath()), cloud = unpack(d), epoch = Math.max(num0(z.epoch), d ? num0(d.epoch) : 0);
      if (wahl === 'cloud') { const l = CK.S.cfg.lang; if (cloud && importSave(JSON.stringify({ xp: 0, games: {}, ...cloud }))) { CK.S.cfg.lang = l; CK.save(); } else reset(); }
      else if (z.paused === 'account') setProf({ on: false }); // Teilnahme gehörte zum anderen Konto
      put({ uid, epoch, paused: undefined }); mine = null; checked = false; sent = saved = ''; extra.clear(); cache.clear(); notify(true); if (CK.emit) CK.emit('sync'); return sync();
    } catch (e) { fail(e); return false; }
  };
  const { reset, importSave } = CK;
  CK.reset = () => {
    const z = st(); reset(); extra.clear(); mine = null; checked = false; sent = saved = ''; cache.clear();
    // Nur löschen, was zu diesem Gerät gehört: war es nie abgeglichen, bleibt die Sicherung des Kontos unberührt.
    if (z.uid && (!uid || uid === z.uid) && !z.paused) { const e = Math.max(Date.now(), num0(z.epoch) + 1); put({ reset: e, epoch: e }); }
    else if (z.paused) put({ paused: undefined }); notify(true); plan(100);
  };
  CK.importSave = text => { const p = CK.S.data.board; const ok = importSave(text); if (ok) { if (p) CK.S.data.board = p; else delete CK.S.data.board; CK.save(); put({ last: undefined }); notify(true); plan(3000); } return ok; }; // Name und Teilnahme nie aus einem fremden Code

  const submit = ({ gameId, variant, score } = {}) => { if (!inList(gameId) || !plausible(CK.byId[gameId], variant, score)) return false; take(extra, { id: gameId, v: variant, s: score, t: secs(Date.now()) }); if (prof().on) plan(4000); return true; };
  if (CK.on) CK.on('finish', r => { if (r && r.valid !== false) plan(prof().on && canon(build()) !== sent ? 4000 : 45000); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && db && !busy && !error && (canon(local()) !== saved || prof().on && canon(build()) !== sent)) work(!!backupAt && Date.now() - backupAt > 5000); });
  addEventListener('online', () => {
    if (leseFehler) { leseFehler = false; notify(true); }
    if (cloud && !uid && error) cloud.start().then(id => { error = null; if (id) entered(id); else notify(true); }, () => { });
    if (error) { tries = 0; plan(1000); } });
  setInterval(() => { if (!document.hidden && !error) plan(1000); }, 300000); // Fabrik und andere Spiele ohne Rundenende

  /* ---------- Verbinden ---------- */
  const entered = id => { if (st().paused === 'account' && st().uid === id) put({ paused: undefined }); uid = id; readOnly = false; error = null; tries = 0; mine = null; checked = false; sent = saved = ''; firstSync = true; backupAt = 0; cache.clear(); notify(true); plan(100); };
  const google = async () => {
    try { const alt = uid; const id = await cloud.login(() => alt ? writeDoc(`board/${alt}`, null) : null); if (alt && id !== alt) put({ uid: undefined, epoch: undefined }); entered(id); return { ok: true }; }
    catch (e) { const c = String(e && e.code); return { ok: false, error: /popup-closed|cancelled/.test(c) ? '' : /popup-blocked/.test(c) ? T('Der Browser hat das Google-Fenster blockiert. Erlaub es und versuch es noch einmal.', 'Your browser blocked the Google window. Allow it and try again.') : T('Die Anmeldung hat nicht geklappt. Versuch es gleich noch einmal.', 'Signing in did not work. Try again in a moment.') }; }
  };
  const logout = async () => { await sync().catch(() => { }); try { await cloud.logout(); } catch { return; } uid = null; mine = null; checked = false; sent = saved = ''; cache.clear(); notify(true); };
  const connect = async () => {
    if (CK.cloud) { cloud = CK.cloud; db = cloud.db; online = true; try { uid = await cloud.start(); } catch { error = 'unavailable'; } notify(true); plan(200); return true; }
    for (let i = 0; !(window.claude && window.claude.use); i++) { if (location.protocol === 'file:' || i >= 6) return false; await new Promise(r => setTimeout(r, 500)); }
    try {
      const use = n => Promise.resolve(window.claude.use(n)).catch(() => null), up = use('user'), d = await use('db'); if (!d) return false; // null kann über eine Minute dauern
      const id = await limited(up.then(u => u ? u.id() : null)).catch(() => null); // hängt user, bleibt immerhin das Lesen
      db = d; uid = typeof id === 'string' && id ? id : null; online = true; if (!uid) readOnly = true; notify(true); plan(200); return true;
    } catch { return false; }
  };
  const ready = new Promise(r => { const los = () => { setTimeout(() => r(online), WAIT); connect().then(r); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los(); });

  /* ---------- Zeichen der Spieler ---------- */
  // Eckige, einfarbige Zeichen in der Schriftfarbe der Umgebung, 100er-Raster. Kennungen sind alt und bleiben; jede fremde Kennung bekommt immer dasselbe Zeichen aus der zweiten Liste.
  const ZEI = {
    krabbe: [T('Klingen', 'Blades'), 'M8 84 34 16 56 16 30 84zM46 84 72 16 94 16 68 84z'], papagei: [T('Spitze', 'Peak'), 'M8 58 50 16 92 58 92 88 50 46 8 88z'], kokos: ['X', 'M8 10 36 10 50 31 64 10 92 10 65 50 92 90 64 90 50 69 36 90 8 90 35 50z'], gecko: [T('Stufen', 'Steps'), 'M8 92V66H34V40H60V14H92V92z'],
    tiki: [T('Schnitt', 'Cut'), 'M46 4V96L6 50zM56 16 94 50 56 84z'], tukan: [T('Pfeil', 'Arrow'), 'M8 34H48V8L94 50 48 92V66H8z'], affe: [T('Block', 'Block'), 'M10 10H72L90 28V90H28L10 72zM36 36V64H64V36z'], kroete: [T('Kreuz', 'Cross'), 'M41 6H69L63 36H95L89 64H57L51 94H23L29 64H5L11 36H35z'],
    krake: [T('Zacken', 'Spikes'), 'M4 86 20 16 38 52 50 10 62 52 80 16 96 86z'], kugelfisch: [T('Turbine', 'Turbine'), 'M50 50 16 6 62 6zM50 50 94 16 94 62zM50 50 84 94 38 94zM50 50 6 84 6 38z'], lava: [T('Blitz', 'Bolt'), 'M62 4 14 56H43L32 96 86 40H55z'], vulkan: [T('Einschlag', 'Impact'), 'M50 2 60 30 88 10 70 40 98 52 70 60 82 90 58 70 46 98 40 70 12 88 30 60 2 46 30 40 16 12 42 30z']
  }, FREMD = ['M8 14H30L54 50 30 86H8L32 50zM48 14H70L94 50 70 86H48L72 50z', 'M12 8H88L60 50 88 92H12L40 50z', 'M12 12H90V32L48 66H90V88H10V68L52 34H12z', 'M8 8H40V26H26V40H8zM60 8H92V40H74V26H60zM92 60V92H60V74H74V60zM40 92H8V60H26V74H40zM38 38H62V62H38z', 'M8 92V60H30V92zM39 92V36H61V92zM70 92V10H92V92z', 'M50 6 97 92H3zM50 46 32 78H68z', 'M8 8H50V50H92V92H50V50H8z', 'M10 8H90V56L50 95 10 56zM33 29V47L50 64 67 47V29z', 'M10 90V10H34L66 56V10H90V90H66L34 44V90z', 'M22 10H96L89 31H15zM16 40H76L69 61H9zM28 70H92L85 91H21z', 'M50 3 97 50 50 97 3 50zM50 31 31 50 50 69 69 50z', 'M50 4 92 44V68L50 30 8 68V44zM50 46 92 84V98H78L50 72 22 98H8V84z'];
  const avatar = id => { id = String(id || 'krabbe'); let n = 7; for (const c of id) n = Math.imul(n, 31) + c.charCodeAt(0) >>> 0; return `<svg class="av muster" data-muster="${CK.esc(id)}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="${Object.hasOwn(ZEI, id) ? ZEI[id][1] : FREMD[n % FREMD.length]}"/></svg>`; };
  CK.avatar = avatar; CK.AVATARS = Object.keys(ZEI).map(id => ({ id, name: ZEI[id][0] }));

  /* ---------- Block für Optionen und Rangliste ---------- */
  CK.css(`.netz{display:grid;gap:14px;max-width:68ch}.netz p{margin:0}.netz>div:not(.acts){display:grid;gap:14px}.netz>[hidden],.netz [hidden]{display:none}.netz h2{margin-bottom:0}.netz .field{flex-wrap:wrap;gap:8px 16px;font:italic 700 18px/1.3 var(--ui)}
.netz input[type=text]{min-height:54px;min-width:0;flex:1 1 220px;max-width:340px;font:italic 800 22px/1.2 var(--ui);padding:8px 18px;border:0;border-radius:0;background:var(--deep);color:var(--ink);box-shadow:inset 0 -4px 0 var(--ink)}.netz input[type=text]:focus{outline:0;box-shadow:inset 0 -4px 0 var(--acc)}
.netz [data-err],.netz [data-err2]{color:var(--err);font-weight:700}.netz [data-err]:empty,.netz [data-err2]:empty{display:none}.netz .offl{padding:14px 18px;background:var(--dunkel);color:#fff;font-weight:600}`);
  const panel = () => {
    const el = h('<section class="netz"></section>'), warn = () => readOnly ? T('Mit deinem Zugang kannst du hier zuschauen, aber nichts speichern.', 'Your access lets you watch here, but not save anything.') : error === 'quota_exceeded' ? T('Der Speicher der Rangliste ist voll. Deine Werte bleiben auf diesem Gerät.', 'The leaderboard storage is full. Your scores stay on this device.') : error === 'size' ? T('Dein Spielstand ist zu groß für die Sicherung. Auf diesem Gerät bleibt alles erhalten.', 'Your progress is too large to back up. Everything stays on this device.') : error ? T('Speichern hat gerade nicht geklappt. Es wird später noch einmal versucht.', 'Saving did not work just now. It will be tried again later.') : '';
    const paint = () => {
      const p = prof(), s = status(), pa = s.backup.paused;
      el.innerHTML = `<h2>${T('Globale Rangliste', 'Global leaderboard')}</h2>
        ${s.online ? '' : `<p class="offl">${T('Gerade ohne Verbindung. Hier zählen nur deine eigenen Werte. Die Rangliste gibt es auf <a href="https://luftstern.github.io/Overheat/" target="_blank" rel="noopener">luftstern.github.io/Overheat</a>.', 'No connection right now, so only your own scores count here. The leaderboard is at <a href="https://luftstern.github.io/Overheat/" target="_blank" rel="noopener">luftstern.github.io/Overheat</a>.')}</p>`}
        <p class="mute">${T('Andere sehen deinen Spitznamen, dein Zeichen, deine Bestwerte mit Datum und deinen Tageslauf. Nimm nicht deinen echten Namen. An deinem Eintrag hängt eine Kennung, damit nur du ihn ändern kannst.', 'Others see your nickname, your icon, your best scores with dates and your Daily Run. Do not use your real name. An ID is attached to your entry so that only you can change it.')}${cloud ? ' ' + T('Gespeichert wird bei Firebase von Google.', 'Data is stored with Firebase by Google.') : ''}</p>
        <label class="field">${T('Spitzname', 'Nickname')}<input type="text" maxlength="20" autocomplete="off" spellcheck="false"></label><p data-err role="alert"></p>
        <div class="acts">${s.joined ? `<button class="btn" data-a="name">${T('Name speichern', 'Save name')}</button><button class="btn" data-a="leave">${T('Aus der Rangliste löschen', 'Remove me from the leaderboard')}</button>` : `<button class="btn go" data-a="join">${T('Mitmachen', 'Join')}</button><button class="btn" data-a="idea">${T('Vorschlag', 'Suggest one')}</button>`}</div>
        ${cloud && !cloud.canGoogle ? `<p class="mute">${T('Deine Teilnahme gilt für diesen Browser. Lösch deinen Eintrag, bevor du die Browserdaten löschst, sonst kannst du ihn nicht mehr ändern.', 'You take part from this browser. Remove your entry before you clear your browser data, otherwise you can no longer change it.')}</p><div hidden>` : '<div>'}<h2>${T('Sicherung', 'Backup')}</h2>
        ${pa ? `<p><b>${pa === 'account' ? T('Dieser Spielstand gehört zu einem anderen Konto.', 'This progress belongs to another account.') : T('Du hast deinen Spielstand auf einem anderen Gerät gelöscht. Hier ist noch einer.', 'You deleted your progress on another device. There is still some here.')}</b></p><div class="acts"><button class="btn" data-a="keep">${T('Diesen Stand behalten', 'Keep this progress')}</button><button class="btn" data-a="cloud">${pa === 'account' ? T('Stand meines Kontos laden', 'Load my account’s progress') : T('Auch hier löschen', 'Delete it here too')}</button></div>` : ''}
        ${cloud ? `<p class="mute">${s.google ? T('Du bist mit Google angemeldet. Dein Spielstand ist auf allen Geräten da, auf denen du dich anmeldest.', 'You are signed in with Google. Your progress follows you to every device you sign in on.') : T('Melde dich mit Google an, dann ist dein Spielstand auf allen Geräten da. Dein Google-Name erscheint nirgends.', 'Sign in with Google to have your progress on all your devices. Your Google name is not shown anywhere.')}</p><p data-err2 role="alert"></p><div class="acts"><button class="btn" data-a="${s.google ? 'logout' : 'google'}">${s.google ? T('Abmelden', 'Sign out') : T('Mit Google anmelden', 'Sign in with Google')}</button></div>` : ''}
        ${cloud && !s.google ? '<div hidden>' : '<div>'}<label class="field">${T('Spielstand auf allen Geräten sichern', 'Back up progress across devices')}<input type="checkbox"${s.backup.on ? ' checked' : ''}></label>
        <p class="mute" style="margin-top:14px">${T('Die Sicherung kannst nur du lesen. Schaltest du sie aus, bleibt die letzte Kopie liegen. „Alles löschen“ löscht auch sie und deinen Eintrag in der Rangliste.', 'Only you can read the backup. If you turn it off, the last copy stays. “Delete everything” also deletes it and your leaderboard entry.')}</p><p class="mute" data-stand role="status"></p></div></div>`; if (cloud) cloud.warm();
      $('input[type=text]', el).value = p.name; stand();
    };
    const stand = () => { const s = status(), e = $('[data-stand]', el); if (e) e.textContent = warn() || (s.backup.at ? T('Zuletzt gesichert um ', 'Last backed up at ') + new Date(s.backup.at).toLocaleTimeString(CK.locale, { hour: '2-digit', minute: '2-digit' }) : ''); };
    const key = () => { const s = status(); return [s.online, s.google, s.joined, prof().name, s.backup.on, s.backup.paused].join('|'); }; let k = key();
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'), inp = $('input[type=text]', el); if (!b) return; const a = b.dataset.a; let r;
      if (a === 'google' || a === 'logout') { b.disabled = true; (a === 'google' ? google() : logout()).then(x => { k = key(); paint(); if (x && x.error) $('[data-err2]', el).textContent = x.error; }); return; }
      if (a === 'idea') return void (inp.value = suggest()); if (a === 'join') r = profile.join(inp.value); if (a === 'name') r = profile.set({ name: inp.value });
      if (a === 'leave') { profile.leave(); CK.toast(T('Dein Eintrag wird gelöscht', 'Your entry is being removed')); } if (a === 'keep' || a === 'cloud') { b.disabled = true; resolve(a).then(paint); return; }
      if (r && !r.ok) return void ($('[data-err]', el).textContent = r.error); if (r && a === 'name') CK.toast(T('Name gespeichert', 'Name saved')); else if (r && (!cloud || uid)) CK.toast(dabei()); /* sonst erst, wenn die Verbindung steht */ k = key(); paint();
    });
    el.addEventListener('change', e => { if (e.target.type === 'checkbox') setBackup(e.target.checked); });
    const off = onChange(() => { if (key() !== k && document.activeElement !== $('input[type=text]', el)) { k = key(); paint(); } else stand(); }), weg = CK.on('route', () => { if (!el.isConnected) { off(); weg(); } });
    paint(); return el;
  };
  const setBackup = on => { put({ backup: on ? undefined : false }); notify(true); if (on) { firstSync = true; plan(200); } };

  CK.board = { ready, get online() { return da(); }, get status() { return status(); }, onChange, submit, top, overall, myTotal: () => sum(myRecs()), daily, profile, sync, setBackup, resolve, panel, mergers, merge, plausible: (id, v, s) => plausible(CK.byId[id], v, s) };
  (CK.settings = CK.settings || []).push({ order: 50, el: panel });
}
