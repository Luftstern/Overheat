/* Overheat – Kern: Helfer, Zufall, Ereignisse, Speicher, Sprache, Spiel-Registrierung, Hitze (XP), Ränge, Themes,
   Tagesaufgaben, Erfolge. Der Rest des Kerns liegt in core/: sound.js, run.js (laufendes Spiel, Ergebnis), shell.js (Kopfzeile, Seiten, Start).
   Spiele melden sich mit CK.game({...}) an, siehe README.md. */
window.CK = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  // Zufall: rnd/pick/shuffle hängen an rand(). Mit Startwert (CK.play … seed) bekommen alle dieselbe Runde.
  const seeded = seed => { let a = typeof seed === 'number' ? seed >>> 0 : [...String(seed)].reduce((x, c) => Math.imul(x ^ c.codePointAt(0), 16777619) >>> 0, 2166136261); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  let source = Math.random;
  const rand = () => source(), seedRand = seed => { source = seed === undefined || seed === null ? Math.random : seeded(seed); };
  const rnd = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const pick = a => a[Math.floor(rand() * a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const zahl = {}, num = (v, d = 0) => (zahl[d] = zahl[d] || new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d })).format(Number(v)); // Formatierer behalten, neu anlegen ist teuer
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  /* ---------- Ereignisse ---------- */
  // emit liefert true, wenn ein Zuhörer true zurückgibt („habe ich angezeigt“), dann lässt der Kern seine Standard-Meldung weg.
  const ears = Object.create(null);
  const on = (ev, fn) => { (ears[ev] = ears[ev] || []).push(fn); return () => { ears[ev] = ears[ev].filter(f => f !== fn); }; };
  const emit = (ev, data) => { let done = false; for (const f of ears[ev] || []) { try { if (f(data) === true) done = true; } catch (e) { console.error(e); } } return done; };

  /* ---------- Speicher ---------- */
  const KEY = 'klickwerk-v1';
  const blank = () => ({ v: 1, id: 0, xp: 0, rounds: 0, clicks: 0, keys: 0, ms: 0, games: {}, opts: {}, ach: {}, days: {}, tasks: null, data: {}, cfg: { lang: 'de', set: 'sunset', vol: 40, keySound: true } });
  const OLDSET = { petrol: 'sunset', papier: 'asche', graphit: 'obsidian', eisdiele: 'zucker', arkade: 'mitternacht', kirsche: 'magma' }; // Kappensätze von früher
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Fremde oder kaputte Stände auf die erwartete Form bringen, damit keine Seite daran scheitert.
  const merge = o => {
    const b = blank(), s = { ...b, ...o };
    for (const k of ['id', 'xp', 'rounds', 'clicks', 'keys', 'ms']) if (!Number.isFinite(s[k]) || s[k] < 0) s[k] = 0;
    for (const k of ['games', 'opts', 'ach', 'days', 'data']) if (!isObj(s[k])) s[k] = {};
    for (const k of ['opts', 'data']) for (const i in s[k]) if (!isObj(s[k][i])) delete s[k][i];
    s.xp = Math.min(s.xp, 1e9); // darüber rechnet level() ewig
    if (!isObj(s.tasks) || !Array.isArray(s.tasks.list)) s.tasks = null;
    s.cfg = { ...b.cfg, ...(isObj(o.cfg) ? o.cfg : {}) };
    for (const i in s.games) { // unlesbare Rekorde verwerfen, der Rest bleibt
      if (!isObj(s.games[i])) { delete s.games[i]; continue; }
      for (const v in s.games[i]) { const r = s.games[i][v]; if (!isObj(r) || !Number.isFinite(r.best) || !Number.isFinite(r.n)) { delete s.games[i][v]; continue; } if (!Number.isFinite(r.sum)) r.sum = r.best * r.n; r.hist = Array.isArray(r.hist) ? r.hist.filter(x => isObj(x) && Number.isFinite(x.s)) : []; }
    }
    s.cfg.set = OLDSET[s.cfg.set] || s.cfg.set;
    s.cfg.vol = Number.isFinite(s.cfg.vol) ? Math.min(100, Math.max(0, s.cfg.vol)) : b.cfg.vol;
    return s;
  };
  let S = blank();
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = merge(o); } catch { }
  // Zweiter Tab: seinen Stand übernehmen, sonst überschreibt dieser Tab ihn später mit einem alten.
  let stale = false, fremd = false; // fremd: der andere Tab hat zuletzt gespeichert, hier läuft nichts Neues
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { fremd = false; }, true);
  addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return; let o; try { o = merge(JSON.parse(e.newValue)); } catch { return; }
    if (o.id !== S.id) { stale = true; return location.reload(); } // dort wurde ein Stand geladen oder gelöscht
    const cur = CK.cur, g = cur && cur.g.id, own = g && S.data[g];
    if (own) { // das laufende Spiel hält einen Verweis auf sein Datenobjekt, deshalb Inhalt statt Objekt tauschen
      const neu = o.data[g] || {}; for (const k in own) delete own[k]; Object.assign(own, neu);
      o.data[g] = own;
    }
    S = o; fremd = true; if (own) cur.el.dispatchEvent(new Event('sync'));
    applySet();
    emit('sync');
  });
  /* ---------- Sprache ---------- */
  // Die Spiele lesen ihre Texte beim Laden, deshalb lädt setLang die Seite neu. T(deutsch, englisch) wählt den Text.
  const EN = S.cfg.lang === 'en', lang = EN ? 'en' : 'de', locale = EN ? 'en-US' : 'de-DE', T = (de, en) => EN ? en : de;
  document.documentElement.lang = lang;
  const setLang = l => { if (l === lang) return; S.cfg.lang = l; for (const o of Object.values(S.opts)) delete o.sprache; save(); location.reload(); }; // Tipptexte folgen der Seitensprache
  let warned = false;
  const save = () => { if (stale) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { if (!warned) { warned = true; toast(T('Speichern klappt in diesem Browser nicht. Rekorde gehen beim Schließen verloren.', 'Saving does not work in this browser. Your records are lost when you close it.')); } } };
  const autosave = () => { if (!fremd) save(); }; // ohne Zutun des Spielers: nie den neueren Stand eines anderen Tabs überschreiben
  const isSave = o => { const ob = isObj; return ob(o) && o.v === 1 && Number.isFinite(o.xp) && o.xp >= 0 && ob(o.games) && Object.values(o.games).every(g => ob(g) && Object.values(g).every(r => ob(r) && Number.isFinite(r.best) && Number.isFinite(r.n) && Array.isArray(r.hist))); };
  const importSave = text => { let o; try { o = JSON.parse(text); } catch { return false; } if (!isSave(o)) return false; S = merge(o); S.id = Date.now(); save(); applySet(); return true; };
  const applySet = () => { document.documentElement.dataset.set = themes.some(t => t.id === S.cfg.set) ? S.cfg.set : 'sunset'; document.documentElement.classList.toggle('calm', !!S.cfg.calm); };
  const touch = () => { fremd = false; };
  const reset = () => { const l = S.cfg.lang; S = blank(); S.id = Date.now(); S.cfg.lang = l; save(); applySet(); };

  /* ---------- Level ---------- */
  const need = l => Math.round(80 * Math.pow(l, 1.35)); // XP von Level l zu l+1
  const level = (xp = S.xp) => { let l = 1; while (xp >= need(l)) { xp -= need(l); l++; } return { l, have: Math.floor(xp), need: need(l) }; };
  // Ränge; from = Level, ab dem der Rang gilt.
  const RANKS = [[1, T('Anfänger', 'Beginner')], [3, T('Geübt', 'Practised')], [6, T('Sicher', 'Confident')], [10, T('Stark', 'Strong')], [15, T('Profi', 'Pro')], [20, T('Experte', 'Expert')], [27, T('Meister', 'Master')], [35, 'Elite']];
  const rank = (l = level().l) => { let i = 0; while (RANKS[i + 1] && l >= RANKS[i + 1][0]) i++; return { i, name: RANKS[i][1], from: RANKS[i][0], next: RANKS[i + 1] ? RANKS[i + 1][0] : null }; };

  /* ---------- Farbpaletten (Werte in core/waerme.js) ---------- */
  // need: {} frei, {level}, {ach: Erfolgs-id} oder {secret: name} (gesetzt über CK.S.data.secrets[name]). Farben: html[data-set=id] in style.css.
  const themes = [
    { id: 'sunset', name: T('Koralle', 'Coral'), need: {} }, { id: 'obsidian', name: T('Schwarzweiß', 'Black and white'), need: {} }, { id: 'asche', name: T('Honig', 'Honey'), need: {} }, { id: 'lagune', name: T('Türkis', 'Turquoise'), need: {} },
    { id: 'zucker', name: T('Rosa', 'Pink'), need: { level: 2 } }, { id: 'mitternacht', name: T('Violett', 'Violet'), need: { level: 4 } }, { id: 'magma', name: T('Himbeere', 'Raspberry'), need: { level: 7 } },
    { id: 'dschungel', name: T('Limette', 'Lime'), need: { level: 10 } }, { id: 'gletscher', name: T('Eis', 'Ice'), need: { level: 14 } }
  ];
  const unlocked = t => { t = typeof t === 'string' ? themes.find(x => x.id === t) : t; if (!t) return false; const n = t.need || {}; return (!n.level || level().l >= n.level) && (!n.ach || !!S.ach[n.ach]) && (!n.secret || !!(S.data.secrets || {})[n.secret]); };


  const toast = t => { const e = h('<div class="toast"></div>'); e.textContent = t = String(t); if (t.length > 170) e.textContent = t.slice(0, 165).replace(/[\s,]+\S*$/, '') + ' …'; $('#toasts').append(e); while ($('#toasts').children.length > 3) $('#toasts').firstElementChild.remove(); setTimeout(() => e.remove(), 4200); };
  /* ---------- Zeichen: das Profilbild eines Spielers ---------- */
  // Flaches Feld in zwei Farben mit einem geometrischen Zeichen. Zwölf zum Wählen (Kennungen sind alt und bleiben), jede andere Kennung bekommt immer dasselbe aus v1 … v36.
  const KAPPEN = {
    krabbe: 'Ring', papagei: T('Viertel', 'Quarter'), kokos: T('Bögen', 'Arches'), gecko: T('Treppe', 'Steps'), tiki: T('Raute', 'Diamond'), tukan: T('Winkel', 'Chevrons'),
    affe: T('Wellen', 'Waves'), kroete: T('Kreuz', 'Cross'), krake: T('Stern', 'Star'), kugelfisch: T('Punkte', 'Dots'), lava: T('Blitz', 'Bolt'), vulkan: T('Strahlen', 'Rays')
  };
  const FELD = ['#ff6b5e#2b0f0c', '#f0c04f#2b2106', '#5fbf85#0c2a19', '#5fa8e8#0b2136', '#b18cf0#1f1040', '#f58ac8#380f2a', '#4fd1b5#07302a', '#e9dfcd#2b2620', '#2f5a96#ffe3a3', '#8c3049#ffd2c4', '#1f6b55#e3f08c', '#5a3fa3#ffc65c'].map(f => [f.slice(0, 7), f.slice(7)]); // Grund, Zeichen
  const PUNKT = (r, l) => l.map(([x, y]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`).join('');
  // Kennung: [Farbe, Pfad im 48er-Raster, Strichstärke (0 = gefüllt)]
  const ZEICHEN = {
    krabbe: [0, PUNKT(12, [[24, 24]]), 8], papagei: [3, 'M9 39V9a30 30 0 0 1 30 30z'], kokos: [11, 'M10 23a14 14 0 0 1 28 0zM10 40a14 14 0 0 1 28 0z'], gecko: [2, 'M8 40V30h10.700V20h10.600V10H40v30z'], tiki: [9, 'M24 5l19 19-19 19L5 24zM24 16l-8 8 8 8 8-8z'], tukan: [6, 'M10 24l14-13 14 13M10 38l14-13 14 13', 7],
    affe: [8, 'M6 15c6-7 12-7 18 0s12 7 18 0M6 32c6-7 12-7 18 0s12 7 18 0', 7], kroete: [1, 'M18 8h12v10h10v12H30v10H18V30H8V18h10z'], krake: [4, 'M24 4l6 14 14 6-14 6-6 14-6-14-14-6 14-6z'], kugelfisch: [7, PUNKT(4.5, [11, 24, 37].flatMap(y => [11, 24, 37].map(x => [x, y])))], lava: [10, 'M28 4L10 27h11l-3 17 20-24H26z'], vulkan: [5, 'M24 6v36M6 24h36M11.300 11.300l25.400 25.400M36.700 11.300L11.300 36.700', 5],
    v1: [3, PUNKT(16, [[24, 24]])], v2: [1, 'M24 8l18 32H6z'], v3: [10, 'M12 12h24v24H12z', 7], v4: [7, 'M6 26L26 6M9 39L39 9M22 42l20-20', 7], v5: [4, 'M8 13h32M8 24h22M8 35h12', 7], v6: [6, 'M12 40V24M24 40V8M36 40V17', 8],
    v7: [0, 'M8 8h16v16H8zM24 24h16v16H24z'], v8: [8, 'M8 8h11v11H8zM29 8h11v11H29zM18.500 18.500h11v11h-11zM8 29h11v11H8zM29 29h11v11H29z'], v9: [2, 'M24 6l16 9v18l-16 9-16-9V15z'], v10: [11, 'M24 9l13 7.500v15L24 39l-13-7.500v-15z', 6], v11: [1, 'M31 8a17 17 0 1 0 0 32 19 19 0 0 1 0-32z'], v12: [9, 'M11 11l26 26M37 11L11 37', 8],
    v13: [6, 'M9 8h30L24 24l15 16H9l15-16z'], v14: [5, 'M8 9l16 15L8 39zM40 9L24 24l16 15z'], v15: [10, PUNKT(15, [[24, 24]]) + PUNKT(1.5, [[24, 24]]), 5], v16: [3, PUNKT(11, [[18, 24], [30, 24]])], v17: [4, 'M8 40V24A16 16 0 0 1 24 8h16v16a16 16 0 0 1-16 16z'], v18: [8, 'M24 5c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24z'],
    v19: [0, 'M10 40V24a14 14 0 0 1 28 0v16M21 40V25a3 3 0 0 1 6 0v15', 6], v20: [2, 'M9 21a18 18 0 0 1 18 18M9 9a30 30 0 0 1 30 30M9 33a6 6 0 0 1 6 6', 6], v21: [5, 'M10 19v-9h9M29 10h9v9M38 29v9h-9M19 38h-9v-9', 6], v22: [7, 'M7 31l9-15 9 15 9-15 7 12', 7], v23: [11, 'M18 8h12v10.500h5.500V29H41v11H7V29h5.500V18.500H18z'], v24: [1, 'M24 24V6l14 9zM24 24h18l-9 14zM24 24v18l-14-9zM24 24H6l9-14z'],
    v25: [9, 'M10 21a14 14 0 0 1 28 0M10 27a14 14 0 0 0 28 0', 7], v26: [6, 'M24 24V7a17 17 0 1 0 17 17z'], v27: [2, PUNKT(8, [[15, 15], [33, 33]])], v28: [0, PUNKT(5, [[12, 12], [36, 12], [24, 24], [12, 36], [36, 36]])], v29: [4, 'M8 24h28M23 10l14 14-14 14', 7], v30: [8, 'M11 37L36 12M17 12h19v19', 7],
    v31: [1, 'M7 38V13l9 9 8-13 8 13 9-9v25z'], v32: [9, 'M24 7l9.500 16.500h-19zM14.500 24L24 40.500H5zM33.500 24L43 40.500H24z'], v33: [7, 'M39 39H10V10h28v20H19v-9h11', 5.5], v34: [5, PUNKT(7.5, [[24, 14.5], [24, 33.5]]), 5], v35: [3, 'M8 8h32L8 40z' + PUNKT(5, [[33, 33]])], v36: [10, 'M18 7v34M30 7v34M7 18h34M7 30h34', 5]
  };
  const zeichenId = id => { id = String(id || 'krabbe'); return Object.hasOwn(ZEICHEN, id) ? id : 'v' + (1 + (seeded('muster-' + id)() * 36 | 0)); };
  const musterHtml = (id, px) => { const [f, d, w] = ZEICHEN[zeichenId(id)], [g, z] = FELD[f]; return `<svg class="av muster" data-muster="${esc(id || 'krabbe')}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"${px ? ` width="${px}" height="${px}"` : ''}><rect width="48" height="48" rx="6" fill="${g}"/><path d="${d}" ${w ? `fill="none" stroke="${z}" stroke-width="${w}"` : `fill="${z}" fill-rule="evenodd"`}/></svg>`; };
  const muster = (id, px = 48) => h(musterHtml(id, px));

  const css = t => { const s = document.createElement('style'); s.textContent = t; document.head.append(s); };

  const HEAT = 'XP';

  /* ---------- Spiele ---------- */
  const games = [], byId = Object.create(null);
  const ZONE = { tippen: 'type', klicken: 'click', denken: 'mind' }, REFLEX = ['reaktion', 'aim', 'verfolgen'];
  const zones = { type: T('Tippen', 'Typing'), click: T('Klicken', 'Clicking'), reflex: T('Reflexe', 'Reflex'), mind: T('Denken', 'Mind') };
  const game = g => {
    if (byId[g.id]) return console.error('Spiel-id doppelt: ' + g.id);
    g.group = REFLEX.includes(g.id) ? 'reflex' : ZONE[g.group] || (zones[g.group] ? g.group : 'mind'); g.tags = g.tags || [];
    const own = g.level && typeof g.level === 'object' ? g.level : null; if (own && !(g.opts || []).includes(own)) g.opts = [own, ...(g.opts || [])];
    g.level = own || (g.opts || []).find(o => o.id === (g.level || 'stufe'));
    if (g.level) g.level.label = T('Stufe', 'Difficulty');
    games.push(g); byId[g.id] = g;
  };
  const optsOf = g => { const o = {}, s = S.opts[g.id] || {}; for (const d of g.opts || []) o[d.id] = d.values.some(v => v[0] === s[d.id]) ? s[d.id] : d.def; return o; };
  const variant = (g, o) => g.variant ? g.variant(o) : (g.opts || []).filter(d => d.record !== false).map(d => o[d.id]).join('-') || 'std';
  const record = (g, v = variant(g, optsOf(g))) => (S.games[g.id] || {})[v];
  const better = (g, a, b) => g.better === 'low' ? a < b : a > b;
  const fmt = (g, v) => g.format ? g.format(v) : `${num(v)} ${g.unit || ''}`.trim();
  // Wie gut ist ein Wert im Vergleich zum Richtwert (par)? 1 = Richtwert erreicht.
  const parOf = (g, v) => typeof g.par === 'function' ? g.par(v) : g.par;
  const ratio = (g, s, v) => { const p = parOf(g, v); return !p ? 0 : Math.max(0, g.better === 'low' ? (s > 0 ? p / s : 0) : s / p); };
  const bestRatio = g => Math.max(0, ...Object.entries(S.games[g.id] || {}).map(([v, r]) => ratio(g, r.best, v)));
  const plays = g => Object.values(S.games[g.id] || {}).reduce((a, r) => a + r.n, 0);

  /* ---------- Tagesaufgaben ---------- */
  const tasks = () => {
    const d = day();
    if (!S.tasks || S.tasks.day !== d || !S.tasks.list.every(t => t && t.goal > 0 && Number.isFinite(t.n) && (t.kind === 'any' ? Array.isArray(t.seen) : byId[t.id] && ['play', 'reach'].includes(t.kind)))) {
      let seed = [...d].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      const r = n => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
      const pool = games.filter(g => g.par), take = () => pool.splice(r(pool.length), 1)[0].id;
      S.tasks = { day: d, list: [{ kind: 'play', id: take(), goal: 3, n: 0 }, { kind: 'reach', id: take(), goal: 60, n: 0 }, { kind: 'any', goal: [5, 6, 8][r(3)], n: 0, seen: [] }] };
      save();
    }
    return S.tasks.list;
  };
  const taskText = t => t.kind === 'play' ? T(`Spiel ${t.goal} Runden ${byId[t.id].name}`, `Play ${t.goal} rounds of ${byId[t.id].name}`) : t.kind === 'reach' ? T(`Schaff in ${byId[t.id].name} ${t.goal} % vom Richtwert`, `Reach ${t.goal} % of the target in ${byId[t.id].name}`) : T(`Spiel ${t.goal} verschiedene Spiele`, `Play ${t.goal} different games`);
  const taskDone = t => t.n >= t.goal;
  const updateTasks = (g, rat) => {
    let xp = 0;
    for (const t of tasks()) {
      if (taskDone(t)) continue;
      if (t.kind === 'play' && t.id === g.id) t.n++;
      if (t.kind === 'reach' && t.id === g.id) t.n = Math.max(t.n, Math.min(t.goal, Math.floor(rat * 100)));
      if (t.kind === 'any' && !t.seen.includes(g.id)) { t.seen.push(g.id); t.n++; }
      if (taskDone(t)) { xp += 40; toast(T(`Tagesaufgabe geschafft: ${taskText(t)} (+40 ${HEAT})`, `Daily task done: ${taskText(t)} (+40 ${HEAT})`)); }
    }
    return xp;
  };
  const streak = () => { let n = 0; const d = new Date(); if (!S.days[day(d)]) d.setDate(d.getDate() - 1); while (S.days[day(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };

  /* ---------- Erfolge ---------- */
  const best = id => { const g = byId[id], b = Object.values(S.games[id] || {}).map(r => r.best); return b.length ? (g.better === 'low' ? Math.min(...b) : Math.max(...b)) : null; };
  const hi = (id, v) => () => { const b = best(id); return b !== null && b >= v; }, lo = (id, v) => () => { const b = best(id); return b !== null && b <= v; };
  const ACH = [
    ['erste', '1', T('Erste Messung', 'First Reading'), T('Beende deine erste Runde', 'Finish your first round'), () => S.rounds >= 1],
    ['r50', '50', T('Eingespielt', 'Settled In'), T('Beende 50 Runden', 'Finish 50 rounds'), () => S.rounds >= 50],
    ['r500', '500', T('Dauerbetrieb', 'Continuous Duty'), T('Beende 500 Runden', 'Finish 500 rounds'), () => S.rounds >= 500],
    ['alle', 'A–Z', T('Volles Programm', 'Full Range'), T('Spiel jedes Spiel mit Ergebnis einmal', 'Play every scored game once'), () => games.filter(g => g.par).every(g => plays(g))],
    ['s3', T('3 T', '3 d'), T('Drei am Stück', 'Three Straight'), T('Spiel an 3 Tagen in Folge', 'Play 3 days in a row'), () => streak() >= 3],
    ['s7', T('7 T', '7 d'), T('Ganze Woche', 'Full Week'), T('Spiel an 7 Tagen in Folge', 'Play 7 days in a row'), () => streak() >= 7],
    ['l5', 'L5', T('Fünf Stufen', 'Five Steps'), T('Erreiche Level 5', 'Reach level 5'), () => level().l >= 5],
    ['l10', 'L10', T('Zehn Stufen', 'Ten Steps'), T('Erreiche Level 10', 'Reach level 10'), () => level().l >= 10],
    ['w40', '40', T('Im Fluss', 'In Flow'), T('40 WPM im Tipptest', '40 WPM in Typing Test'), hi('tipptest', 40)],
    ['w60', '60', T('Zügig', 'Brisk'), T('60 WPM im Tipptest', '60 WPM in Typing Test'), hi('tipptest', 60)],
    ['w80', '80', T('Schnell', 'Fast'), T('80 WPM im Tipptest', '80 WPM in Typing Test'), hi('tipptest', 80)],
    ['w100', '100', T('Dreistellig', 'Triple Digits'), T('100 WPM im Tipptest', '100 WPM in Typing Test'), hi('tipptest', 100)],
    ['c7', '7', T('Lockeres Handgelenk', 'Loose Wrist'), T('7 CPS im CPS-Test', '7 CPS in CPS Test'), hi('cps', 7)],
    ['c10', '10', T('Zehn pro Sekunde', 'Ten per Second'), T('10 CPS im CPS-Test', '10 CPS in CPS Test'), hi('cps', 10)],
    ['reak', '220', T('Kurze Leitung', 'Short Circuit'), T('Reaktion im Schnitt unter 220 ms', 'Average reaction under 220 ms'), lo('reaktion', 220)],
    ['aim', '450', T('Ruhige Hand', 'Steady Hand'), T('Unter 450 ms pro Ziel im Aim-Trainer', 'Under 450 ms per target in Aim Trainer'), lo('aim', 450)],
    ['seq', '10', T('Lange Folge', 'Long Sequence'), T('Level 10 in Sequenz', 'Level 10 in Sequence'), hi('sequenz', 10)],
    ['zahl', '10', T('Zehn Ziffern', 'Ten Digits'), T('10 Ziffern in Zahlenspeicher', '10 digits in Number Memory'), hi('zahlen', 10)],
    ['schulte', '25', T('Weites Blickfeld', 'Wide View'), T('Schulte-Tabelle 5×5 unter 25 Sekunden', 'Schulte Table 5×5 under 25 seconds'), () => { const r = (S.games.schulte || {})['5']; return !!r && r.best <= 25; }],
    ['klicks', '10k', T('Zehntausend', 'Ten Thousand'), T('10.000 Klicks insgesamt', '10,000 clicks in total'), () => S.clicks >= 10000],
    ['fab', '1M', T('Volllast', 'Full Load'), T('Eine Million Tasten im Werk', 'One million keys in Works'), () => ((S.data.fabrik || {}).total || 0) >= 1e6]
  ];
  const checkAch = () => { const neu = ACH.filter(a => !S.ach[a[0]] && a[4]()); if (!neu.length) return; for (const a of neu) S.ach[a[0]] = Date.now(); if (!emit('ach', { list: neu })) toast(`${neu.length > 1 ? T('Erfolge', 'Achievements') : T('Erfolg', 'Achievement')}: ${neu.map(a => a[2]).join(', ')} (+${neu.length * 25} ${HEAT})`); addXp(neu.length * 25); };

  const addXp = n => {
    const from = S.xp, a = level().l; S.xp += n; const b = level().l; emit('xp', { n, from, to: S.xp });
    if (b > a && !emit('level', { from: a, to: b })) { toast(T(`Level ${b} erreicht`, `Level ${b} reached`)); CK.sound('win'); }
  };

  const CK = {
    get S() { return S; }, T, EN, lang, locale, setLang, $, esc, h, rand, seeded, seedRand, rnd, pick, shuffle, num, day, on, emit,
    save, autosave, touch, importSave, reset, level, rank, RANKS, HEAT, themes, unlocked, applySet, toast, css, muster, avatar: id => musterHtml(id), AVATARS: Object.keys(KAPPEN).map(id => ({ id, name: KAPPEN[id] })), zones, game, games, byId, optsOf, variant, record, better, fmt, parOf, ratio, bestRatio, plays,
    tasks, taskText, taskDone, updateTasks, streak, ACH, checkAch, addXp,
    pages: Object.create(null), nav: [], resultExtras: [], homeBlocks: [], settings: []
  };
  return CK;
})();
