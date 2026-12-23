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
  const applySet = () => { document.documentElement.dataset.set = themes.some(t => t.id === S.cfg.set) ? S.cfg.set : 'sunset'; document.documentElement.classList.toggle('calm', !!S.cfg.calm); for (const i of document.querySelectorAll('img[data-muster]')) i.src = musterUrl(i.dataset.muster); };
  const touch = () => { fremd = false; };
  const reset = () => { const l = S.cfg.lang; S = blank(); S.id = Date.now(); S.cfg.lang = l; save(); applySet(); };

  /* ---------- Level ---------- */
  const need = l => Math.round(80 * Math.pow(l, 1.35)); // XP von Level l zu l+1
  const level = (xp = S.xp) => { let l = 1; while (xp >= need(l)) { xp -= need(l); l++; } return { l, have: Math.floor(xp), need: need(l) }; };
  // Ränge; from = Level, ab dem der Rang gilt.
  const RANKS = [[1, T('Kalt', 'Cold')], [3, T('Lauwarm', 'Lukewarm')], [6, 'Warm'], [10, T('Heiß', 'Hot')], [15, T('Rotglut', 'Red Heat')], [20, T('Gelbglut', 'Yellow Heat')], [27, T('Weißglut', 'White Heat')], [35, T('Kernschmelze', 'Meltdown')]];
  const rank = (l = level().l) => { let i = 0; while (RANKS[i + 1] && l >= RANKS[i + 1][0]) i++; return { i, name: RANKS[i][1], from: RANKS[i][0], next: RANKS[i + 1] ? RANKS[i + 1][0] : null }; };

  /* ---------- Themes: Paletten der Wärmebildkamera (Farben in core/waerme.js) ---------- */
  // need: {} frei, {level}, {ach: Erfolgs-id} oder {secret: name} (gesetzt über CK.S.data.secrets[name]). Farben: html[data-set=id] in style.css.
  const themes = [
    { id: 'sunset', name: 'Ironbow', need: {} }, { id: 'obsidian', name: 'White Hot', need: {} }, { id: 'asche', name: 'Black Hot', need: {} }, { id: 'lagune', name: 'Rainbow', need: {} },
    { id: 'zucker', name: 'Sepia', need: { level: 2 } }, { id: 'mitternacht', name: 'Fusion', need: { level: 4 } }, { id: 'magma', name: T('Rotglut', 'Red Heat'), need: { level: 7 } },
    { id: 'dschungel', name: T('Nachtsicht', 'Night Vision'), need: { level: 10 } }, { id: 'gletscher', name: 'Arctic', need: { level: 14 } }
  ];
  const unlocked = t => { t = typeof t === 'string' ? themes.find(x => x.id === t) : t; if (!t) return false; const n = t.need || {}; return (!n.level || level().l >= n.level) && (!n.ach || !!S.ach[n.ach]) && (!n.secret || !!(S.data.secrets || {})[n.secret]); };


  const toast = t => { const e = h('<div class="toast"></div>'); e.textContent = t = String(t); if (t.length > 170) e.textContent = t.slice(0, 165).replace(/[\s,]+\S*$/, '') + ' …'; $('#toasts').append(e); while ($('#toasts').children.length > 3) $('#toasts').firstElementChild.remove(); setTimeout(() => e.remove(), 4200); };
  /* ---------- Wärmemuster: das Bild eines Spielers ---------- */
  // Aus der Kennung berechnet, in der Palette der Seite. Die zwölf wählbaren haben feste Formen, jede andere Kennung bekommt eigene Flecken.
  const fleck = (x, y, r, k = 1, q = r) => (u, v) => k * Math.exp(-(((u - x) / r) ** 2 + ((v - y) / q) ** 2)), ring = (r, b, k = 1) => (u, v) => k * Math.exp(-(((Math.hypot(u - .5, v - .5) - r) / b) ** 2));
  const FORM = {
    krabbe: [T('Punkt', 'Point'), [fleck(.5, .5, .2, 1.05), fleck(.5, .5, .42, .25)]], papagei: [T('Bogen', 'Arc'), [(u, v) => 1.05 * Math.exp(-(((Math.hypot(u - .12, v - .9) - .62) / .12) ** 2)) * (1.15 - v * .7)]],
    kokos: ['Ring', [ring(.29, .1, .95)]], gecko: [T('Zwilling', 'Twin'), [fleck(.3, .36, .16), fleck(.7, .66, .16, .8), fleck(.5, .5, .3, .28)]],
    tiki: [T('Säule', 'Column'), [fleck(.5, .62, .12, .95, .5), fleck(.5, .9, .3, .5, .2)]], tukan: [T('Schräge', 'Diagonal'), [(u, v) => Math.exp(-(((u + v - 1) / .19) ** 2)) * (.35 + u * .75)]],
    affe: [T('Drilling', 'Triplet'), [fleck(.5, .25, .14, .95), fleck(.26, .7, .14, .75), fleck(.75, .72, .14, .6), fleck(.5, .55, .34, .22)]], kroete: [T('Horizont', 'Horizon'), [(u, v) => 1.1 * Math.max(0, v - .34 - .07 * Math.sin(u * 7)) ** .7]],
    krake: [T('Kreuz', 'Cross'), [fleck(.5, .5, .5, .6, .08), fleck(.5, .5, .08, .6, .5)]], kugelfisch: [T('Rand', 'Edge'), [(u, v) => Math.min(1, (Math.hypot(u - .5, v - .5) / .66) ** 3.2)]],
    lava: [T('Glutkern', 'Core'), [ring(.36, .07, .5), fleck(.5, .5, .15, 1.1)]], vulkan: [T('Überlast', 'Overload'), [fleck(.5, .5, .52, 1), fleck(.68, .3, .16, .3), fleck(.3, .7, .12, -.75)]]
  };
  const formOf = id => { if (Object.hasOwn(FORM, id)) return FORM[id][1]; const r = seeded('muster-' + id), l = []; for (let i = 0, n = 3 + (r() * 3 | 0); i < n; i++) l.push(fleck(.12 + r() * .76, .12 + r() * .76, .09 + r() * .2, .35 + r() * .65, .09 + r() * .2)); return l; };
  const bilder = new Map();
  const musterUrl = id => {
    id = String(id || 'krabbe'); const key = (document.documentElement.dataset.set || '') + ' ' + id; if (bilder.has(key)) return bilder.get(key);
    const n = 128, c = document.createElement('canvas'), x = (c.width = c.height = n, c.getContext('2d')), im = x.createImageData(n, n), f = formOf(id);
    for (let i = 0; i < n * n; i++) { const u = (i % n + .5) / n, v = ((i / n | 0) + .5) / n; let w = .07; for (const g of f) w += g(u, v); const q = CK.heatRGB(w); im.data.set([q[0], q[1], q[2], 255], i * 4); }
    x.putImageData(im, 0, 0); const url = c.toDataURL(); if (bilder.size > 300) bilder.clear(); bilder.set(key, url); return url;
  };
  const musterHtml = (id, px) => `<img class="av muster" data-muster="${esc(id || 'krabbe')}" src="${musterUrl(id)}" alt="" draggable="false"${px ? ` width="${px}" height="${px}" style="width:${px}px;height:${px}px"` : ''}>`;
  const muster = (id, px = 48) => h(musterHtml(id, px));

  const css = t => { const s = document.createElement('style'); s.textContent = t; document.head.append(s); };

  const HEAT = T('Hitze', 'Heat');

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
    ['r50', '50', T('Betriebstemperatur', 'Operating Temperature'), T('Beende 50 Runden', 'Finish 50 rounds'), () => S.rounds >= 50],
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
    if (b > a && !emit('level', { from: a, to: b })) { toast(T(`Level ${b} erreicht!`, `Level ${b} reached!`)); CK.sound('win'); }
  };

  const CK = {
    get S() { return S; }, T, EN, lang, locale, setLang, $, esc, h, rand, seeded, seedRand, rnd, pick, shuffle, num, day, on, emit,
    save, autosave, touch, importSave, reset, level, rank, RANKS, HEAT, themes, unlocked, applySet, toast, css, muster, avatar: id => musterHtml(id), AVATARS: Object.keys(FORM).map(id => ({ id, name: FORM[id][0] })), zones, game, games, byId, optsOf, variant, record, better, fmt, parOf, ratio, bestRatio, plays,
    tasks, taskText, taskDone, updateTasks, streak, ACH, checkAch, addXp,
    pages: Object.create(null), nav: [], resultExtras: [], homeBlocks: [], settings: []
  };
  return CK;
})();
