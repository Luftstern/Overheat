/* Fortschritt: Serien-Schutz, Tagestruhe, Wochen-Quests, zusätzliche Erfolge, Freischaltungen, Rang-Feier.
   Eigene Daten: CK.S.data.progress = {chest:{days,n}, week:{week,list,bonus}, quests, tasks:{day,n}, tasksDone, records, frei, title}.
   Datumsrechnung läuft über ganze Tagesnummern (dayNo), damit Zeitumstellung und Reisen keinen Tag verschlucken. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const int = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  const store = name => { const d = CK.S.data; if (!isObj(d[name])) d[name] = {}; return d[name]; };
  const data = () => {
    const p = store('progress');
    if (!isObj(p.chest)) p.chest = {}; if (!isObj(p.chest.days)) p.chest.days = {}; p.chest.n = int(p.chest.n);
    for (const k of ['quests', 'tasksDone', 'records']) p[k] = int(p[k]);
    if (!isObj(p.tasks)) p.tasks = { day: '', n: 0 };
    if (typeof p.title !== 'string') p.title = '';
    return p;
  };

  /* ---------- Tage und Wochen ---------- */
  const dayNo = (s = CK.day()) => { const [y, m, d] = String(s).split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const dayStr = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const weekday = n => (n + 3) % 7;            // 0 = Montag (1.1.1970 war ein Donnerstag)
  const monday = n => n - weekday(n);
  const weekKey = (n = dayNo()) => { const th = monday(n) + 3, y = +dayStr(th).slice(0, 4), first = monday(dayNo(`${y}-01-04`)); return `${y}-W${String(Math.round((monday(n) - first) / 7) + 1).padStart(2, '0')}`; };
  const dateText = (n, o) => new Date(n * 864e5).toLocaleDateString(CK.locale, { timeZone: 'UTC', ...o });

  /* ---------- Serie mit Schutz: ein verpasster Tag je Kalenderwoche unterbricht die Serie nicht ---------- */
  const streakInfo = () => {
    const days = CK.S.days, today = dayNo(), on = n => !!days[dayStr(n)], used = new Set(), saved = []; let pend = [], n = 0, at = on(today) ? today : today - 1;
    for (; ; at--) {
      if (on(at)) { n++; saved.push(...pend); pend = []; continue; }
      const w = monday(at); if (used.has(w)) break; used.add(w); pend.push(at);
    }
    return { n, saved, today, playedToday: on(today), free: !saved.some(d => monday(d) === monday(today)) };
  };
  CK.streak = () => streakInfo().n;

  /* ---------- Fenster ---------- */
  // Solange ein .modal steht, lässt der Kern alle Tasten in Ruhe. Tasten außerhalb des Fensters erreichen auch kein Spiel.
  const open = [];
  CK.modal = CK.modal || ((body, { label = '', onClose, wait = 0, cls = '' } = {}) => {
    const before = document.activeElement, m = h(`<div class="modal ${cls}" role="dialog" aria-modal="true"></div>`), box = h('<div></div>'); m.setAttribute('aria-label', label); box.append(body); m.append(box);
    const t0 = performance.now(), ready = () => performance.now() - t0 >= wait; let closed = false;
    const close = () => { if (closed) return; closed = true; open.splice(open.indexOf(api), 1); removeEventListener('keydown', keys, true); m.remove(); if (before && before.isConnected && before !== document.body) before.focus({ preventScroll: true }); if (onClose) onClose(); };
    const foc = () => [...m.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(e => !e.disabled && e.getClientRects().length);
    const keys = e => {
      if (open[open.length - 1] !== api) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (ready()) close(); return; }
      if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); const f = foc(); if (f.length) { const i = f.indexOf(document.activeElement); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } return; }
      if (!ready() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); return; } // Weiterhämmern nach der Runde schließt nichts
      if (!m.contains(e.target)) { e.stopPropagation(); if (!e.ctrlKey && !e.metaKey) e.preventDefault(); const f = foc(); if (f[0]) f[0].focus(); }
    };
    m.addEventListener('keydown', e => e.stopPropagation());
    m.addEventListener('click', e => { if (e.target === m && ready()) close(); });
    const api = { close, el: m }; open.push(api); addEventListener('keydown', keys, true); document.body.append(m);
    const f = m.querySelector('[autofocus]') || foc()[0]; if (f) f.focus({ preventScroll: true });
    return api;
  });
  CK.on('route', () => { for (const m of [...open]) m.close(); });

  /* ---------- Erfolge ---------- */
  const S = () => CK.S, g = id => CK.byId[id];
  const val = id => { const x = g(id); if (!x) return null; const b = Object.values(S().games[id] || {}).map(r => r.best); return b.length ? (x.better === 'low' ? Math.min(...b) : Math.max(...b)) : null; };
  const CUT = [0, .5, .8, 1, 1.3], medalOf = r => { if (CK.medalOf) return CK.medalOf(r); let i = 0; while (i < 4 && r >= CUT[i + 1]) i++; return i; };
  const scored = () => CK.games.filter(x => x.par), medals = (min, zone) => scored().filter(x => (!zone || x.group === zone) && medalOf(CK.bestRatio(x)) >= min).length;
  const d2 = (name, key) => int((S().data[name] || {})[key]);
  // Fortschritt der bisherigen Erfolge: [jetzt, ziel]
  const PROG = {
    erste: () => [S().rounds, 1], r50: () => [S().rounds, 50], r500: () => [S().rounds, 500], alle: () => [scored().filter(x => CK.plays(x)).length, scored().length],
    s3: () => [CK.streak(), 3], s7: () => [CK.streak(), 7], l5: () => [CK.level().l, 5], l10: () => [CK.level().l, 10],
    w40: () => [val('tipptest'), 40], w60: () => [val('tipptest'), 60], w80: () => [val('tipptest'), 80], w100: () => [val('tipptest'), 100], c7: () => [val('cps'), 7], c10: () => [val('cps'), 10],
    seq: () => [val('sequenz'), 10], zahl: () => [val('zahlen'), 10], klicks: () => [S().clicks, 10000], fab: () => [(S().data.fabrik || {}).total || 0, 1e6]
  };
  for (const a of CK.ACH) { if (PROG[a[0]]) a[5] = { prog: PROG[a[0]] }; if (a[0] === 's3') a[4] = () => CK.streak() >= 3; if (a[0] === 's7') a[4] = () => CK.streak() >= 7; }
  // Neuer Erfolg über einen Zähler: der Fortschritt ist gleichzeitig die Prüfung.
  const add = (id, sign, name, text, prog, hidden) => { if (!CK.ACH.some(a => a[0] === id)) CK.ACH.push([id, sign, name, text, () => { const [a, b] = prog(); return b > 0 && a >= b; }, { prog, hidden }]); };
  const count = (n, f) => () => [f(), n];
  add('r10', '10', T('Eingeheizt', 'Heating Up'), T('Beende 10 Runden', 'Finish 10 rounds'), count(10, () => S().rounds));
  add('r150', '150', T('Stammgast', 'Regular'), T('Beende 150 Runden', 'Finish 150 rounds'), count(150, () => S().rounds));
  add('r1000', '1k', T('Tausend Runden', 'Thousand Rounds'), T('Beende 1.000 Runden', 'Finish 1,000 rounds'), count(1000, () => S().rounds));
  add('s14', T('14 T', '14 d'), T('Zwei Wochen', 'Fortnight'), T('Halte eine Serie von 14 Tagen', 'Keep a streak of 14 days'), count(14, () => CK.streak()));
  add('s30', T('30 T', '30 d'), T('Monatskarte', 'Monthly Pass'), T('Halte eine Serie von 30 Tagen', 'Keep a streak of 30 days'), count(30, () => CK.streak()));
  add('l20', 'L20', T('Lavafest', 'Lavaproof'), T('Erreiche Level 20 und den Rang Lava', 'Reach level 20 and the rank Lava'), count(20, () => CK.level().l));
  add('l35', 'L35', T('Ganz oben', 'Summit'), T('Erreiche Level 35 und den Rang Supervulkan', 'Reach level 35 and the rank Supervolcano'), count(35, () => CK.level().l));
  add('rek10', '10', T('Rekordjäger', 'Record Hunter'), T('Brich 10 eigene Rekorde', 'Beat 10 of your own records'), count(10, () => d2('progress', 'records')));
  add('rek50', '50', T('Nie zufrieden', 'Never Satisfied'), T('Brich 50 eigene Rekorde', 'Beat 50 of your own records'), count(50, () => d2('progress', 'records')));
  add('b10', '10', T('Steinsammler', 'Rock Collector'), T('Hol in 10 Spielen mindestens Bronze', 'Earn at least bronze in 10 games'), count(10, () => medals(1)));
  add('g1', '1', T('Goldader', 'Gold Vein'), T('Hol deine erste Goldmedaille', 'Earn your first gold medal'), count(1, () => medals(3)));
  add('g5', '5', T('Goldgräber', 'Gold Digger'), T('Hol in 5 Spielen Gold', 'Earn gold in 5 games'), count(5, () => medals(3)));
  add('g15', '15', T('Schatzkammer', 'Treasury'), T('Hol in 15 Spielen Gold', 'Earn gold in 15 games'), count(15, () => medals(3)));
  add('o1', '1', T('Vulkanglas', 'Volcanic Glass'), T('Hol eine Obsidianmedaille', 'Earn an obsidian medal'), count(1, () => medals(4)));
  add('o5', '5', T('Schwarzer Spiegel', 'Black Mirror'), T('Hol in 5 Spielen Obsidian', 'Earn obsidian in 5 games'), count(5, () => medals(4)));
  add('ballen', 'Br', T('Kein Stein fehlt', 'No Stone Unturned'), T('Hol in jedem Spiel mindestens Bronze', 'Earn at least bronze in every game'), () => [medals(1), scored().length]);
  for (const [z, s, de, en] of [['type', 'T', 'Herr der Küste', 'Shore Master'], ['click', 'K', 'Krater erobert', 'Crater Conquered'], ['reflex', 'R', 'Dschungelkatze', 'Jungle Cat'], ['mind', 'D', 'Tempelhüter', 'Temple Keeper']])
    add('z_' + z, s, T(de, en), T(`Hol in 3 Spielen im Gebiet ${CK.zones[z]} Gold`, `Earn gold in 3 games in ${CK.zones[z]}`), count(3, () => medals(3, z)));
  const fresh = () => CK.games.filter(x => x.isNew && x.par);
  add('neu5', '5', T('Neuland', 'New Ground'), T('Spiel 5 der neuen Spiele', 'Play 5 of the new games'), count(5, () => fresh().filter(x => CK.plays(x)).length));
  add('t7', '7', T('Truhenwart', 'Chest Keeper'), T('Öffne die Tagestruhe 7-mal', 'Open the daily chest 7 times'), count(7, () => (S().data.progress && isObj(S().data.progress.chest) ? int(S().data.progress.chest.n) : 0)));
  add('t30', '30', T('Schlüsselmeister', 'Key Master'), T('Öffne die Tagestruhe 30-mal', 'Open the daily chest 30 times'), count(30, () => (S().data.progress && isObj(S().data.progress.chest) ? int(S().data.progress.chest.n) : 0)));
  add('q1', '1', T('Wochenziel', 'Weekly Goal'), T('Schaff eine Wochen-Quest', 'Complete a weekly quest'), count(1, () => d2('progress', 'quests')));
  add('q10', '10', T('Wochenheld', 'Hero of the Week'), T('Schaff 10 Wochen-Quests', 'Complete 10 weekly quests'), count(10, () => d2('progress', 'quests')));
  add('ta20', '20', T('Pflichtbewusst', 'Dutiful'), T('Schaff 20 Tagesaufgaben', 'Complete 20 daily tasks'), count(20, () => d2('progress', 'tasksDone')));
  add('de1', '1', T('Erster Ausbruch', 'First Blast'), T('Beende einen Tagesausbruch', 'Finish a Daily Eruption'), count(1, () => d2('daily', 'n')));
  add('de7', '7', T('Sieben Ausbrüche', 'Seven Blasts'), T('Beende 7 Tagesausbrüche', 'Finish 7 Daily Eruptions'), count(7, () => d2('daily', 'n')));
  add('de30', '30', T('Seismograf', 'Seismograph'), T('Beende 30 Tagesausbrüche', 'Finish 30 Daily Eruptions'), count(30, () => d2('daily', 'n')));
  add('dep', '3k', T('Dreitausender', 'Three Thousand'), T('Hol 3.000 Punkte in einem Tagesausbruch', 'Score 3,000 points in one Daily Eruption'), count(3000, () => d2('daily', 'best')));
  add('lr5', '5', T('Heiße Sohlen', 'Hot Soles'), T('Übersteh 5 Spiele in einem Lavalauf', 'Survive 5 games in one Lava Run'), count(5, () => d2('modes', 'runBest')));
  add('lr10', '10', T('Lavaläufer', 'Lava Runner'), T('Übersteh 10 Spiele in einem Lavalauf', 'Survive 10 games in one Lava Run'), count(10, () => d2('modes', 'runBest')));
  add('lr18', '18', T('Feuerfest', 'Fireproof'), T('Übersteh 18 Spiele in einem Lavalauf', 'Survive 18 games in one Lava Run'), count(18, () => d2('modes', 'runBest')));
  add('du1', '1', T('Geist vertrieben', 'Ghost Buster'), T('Gewinn ein Geisterduell', 'Win a Ghost Duel'), count(1, () => d2('modes', 'duelWins')));
  add('du10', '10', T('Geisterjäger', 'Ghost Hunter'), T('Gewinn 10 Geisterduelle', 'Win 10 Ghost Duels'), count(10, () => d2('modes', 'duelWins')));
  add('dub', '!', T('Über dich hinaus', 'Beyond Yourself'), T('Schlag deinen Geist in Bestform', 'Beat your ghost at its best'), count(1, () => d2('modes', 'duelBest')));
  const zonesWith = min => Object.keys(CK.zones).filter(z => int(((S().data.modes || {}).trials || {})[z] && S().data.modes.trials[z].grade) >= min).length;
  add('tr1', '1', T('Geprüft', 'Examined'), T('Beende eine Gebietsprüfung', 'Finish a Zone Trial'), count(1, () => d2('modes', 'trialsDone')));
  add('tra', 'A', T('Glatte Eins', 'Straight A'), T('Hol Note A in einer Gebietsprüfung', 'Get grade A in a Zone Trial'), count(1, () => zonesWith(4)));
  add('tr4', 'B', T('Inselmeister', 'Island Champion'), T('Hol in allen vier Gebieten mindestens Note B', 'Get at least grade B in all four zones'), count(4, () => zonesWith(3)));
  add('h1', '1 h', T('Eine Stunde', 'One Hour'), T('Spiel insgesamt eine Stunde', 'Play for one hour in total'), count(60, () => Math.floor(S().ms / 6e4)));
  add('h10', '10 h', T('Zehn Stunden', 'Ten Hours'), T('Spiel insgesamt zehn Stunden', 'Play for ten hours in total'), count(600, () => Math.floor(S().ms / 6e4)));
  add('ta10k', '10k', T('Tastenregen', 'Key Shower'), T('Drück 10.000 Tasten in Spielen', 'Press 10,000 keys in games'), count(10000, () => S().keys));
  add('kl100k', '100k', T('Hunderttausend', 'Hundred Thousand'), T('100.000 Klicks insgesamt', '100,000 clicks in total'), count(100000, () => S().clicks));
  // Spielbezogene Erfolge neuer Spiele: nur, wenn das Spiel wirklich da ist (games.js kann sich ändern).
  // Fortschritt in Prozent vom Richtwert.
  for (const [gid, de, en] of [
    ['turm', 'Himmelsstürmer', 'Sky Scraper'], ['geysir', 'Druckablass', 'Pressure Valve'], ['golem', 'Golemknacker', 'Golem Cracker'], ['brecher', 'Steinschlag', 'Rockfall'],
    ['lavasprung', 'Trockene Füße', 'Dry Feet'], ['takt', 'Taktgefühl', 'Sense of Rhythm'], ['asche', 'Regenschirm', 'Umbrella'], ['torwache', 'Kein Durchkommen', 'None Shall Pass'],
    ['magma', 'Schmelzmeister', 'Melt Master'], ['lichter', 'Fackelträger', 'Torchbearer'], ['rohre', 'Klempner im Vulkan', 'Volcano Plumber'], ['minen', 'Leiser Schritt', 'Light Footed'],
    ['rechnen', 'Kopfsache', 'All in the Head'], ['farbton', 'Feines Auge', 'Fine Eye'], ['anagramm', 'Buchstabensalat', 'Letter Salad'], ['blitzwort', 'Wimpernschlag', 'Blink of an Eye']
  ]) if (g(gid) && g(gid).par) add('sp_' + gid, g(gid).name[0], T(de, en), T(`Erreich in ${g(gid).name} den Richtwert`, `Reach the target in ${g(gid).name}`), () => [Math.floor(CK.bestRatio(g(gid)) * 100 + 1e-9), 100]);

  const achList = () => CK.ACH.map(a => {
    const [id, ic, name, txt, , x = {}] = a, on = !!S().ach[id], mask = x.hidden && !on; let have = on ? 1 : 0, goal = 1;
    if (x.prog) try { const [p, q] = x.prog(); goal = q; have = on ? q : Math.max(0, Math.min(q, Number(p) || 0)); } catch { }
    return { id, ic: mask ? '?' : ic, name: mask ? T('Geheimnis', 'Secret') : name, txt: mask ? T('Verborgen. Finde es selbst heraus.', 'Hidden. Find out for yourself.') : txt, on, at: S().ach[id] || 0, have: mask ? 0 : have, goal: mask ? 1 : goal, hidden: !!x.hidden };
  });

  /* ---------- Freischaltungen ---------- */
  const has = n => { n = n || {}; return (!n.level || CK.level().l >= n.level) && (!n.ach || !!S().ach[n.ach]) && (!n.secret || !!(S().data.secrets || {})[n.secret]); };
  const needText = n => { if (!n || has(n)) return null; if (n.level) return T(`Ab Level ${n.level}`, `From level ${n.level}`); if (n.secret) return T('Geheim', 'Secret'); const a = CK.ACH.find(x => x[0] === n.ach); return a ? (a[5] && a[5].hidden ? T('Geheim', 'Secret') : T(`Erfolg „${a[2]}“`, `Achievement “${a[2]}”`)) : T('Noch gesperrt', 'Still locked'); };
  const NEED = { tiki: { level: 4 }, tukan: { level: 7 }, affe: { ach: 'z_reflex' }, kroete: { ach: 'lr5' }, krake: { ach: 'de7' }, kugelfisch: { ach: 't7' }, lava: { ach: 'g5' }, vulkan: { level: 20 } };
  const AVA = { krabbe: T('Krabbe', 'Crab'), tiki: 'Tiki', papagei: T('Papagei', 'Parrot'), lava: 'Lava', kroete: T('Kröte', 'Toad'), krake: T('Krake', 'Octopus'), kokos: T('Kokosnuss', 'Coconut'), tukan: T('Tukan', 'Toucan'), gecko: 'Gecko', vulkan: T('Vulkan', 'Volcano'), affe: T('Affe', 'Monkey'), kugelfisch: T('Kugelfisch', 'Pufferfish') };
  const TITLES = [
    ['kueste', T('Küstenkind', 'Shore Kid'), { ach: 'w40' }], ['krater', T('Kraterkratzer', 'Crater Clacker'), { ach: 'c7' }], ['liane', T('Lianenläufer', 'Vine Runner'), { ach: 'z_reflex' }], ['tempel', T('Tempelwache', 'Temple Guard'), { ach: 'z_mind' }],
    ['dauer', T('Dauergast', 'Permanent Guest'), { ach: 's7' }], ['gold', T('Goldnase', 'Gold Nose'), { ach: 'g5' }], ['glas', T('Obsidianherz', 'Obsidian Heart'), { ach: 'o1' }], ['laeufer', T('Lavaläufer', 'Lava Runner'), { ach: 'lr10' }],
    ['geist', T('Geisterschreck', 'Ghost Scarer'), { ach: 'du10' }], ['woche', T('Wochenheld', 'Hero of the Week'), { ach: 'q10' }], ['seismo', 'Seismo', { ach: 'de30' }], ['zehn', T('Funkenschlag', 'Sparkler'), { level: 10 }], ['ur', T('Inselurgestein', 'Island Bedrock'), { level: 30 }],
    ['nacht', T('Nachteule', 'Night Owl'), { secret: 'mitternacht' }], ['clack', 'Clack!', { secret: 'overheat' }], ['konami', T('Schummelkrabbe', 'Cheat Crab'), { secret: 'konami' }], ['1883', T('Zeuge von 1883', 'Witness of 1883'), { secret: 'krakatau' }]
  ].map(([id, name, need]) => ({ id, name, need }));
  CK.titles = TITLES;
  const title = () => { const t = TITLES.find(x => x.id === data().title); return t && has(t.need) ? t.name : CK.rank().name; };
  // Themes aus den Farbsätzen, die der Kern nicht schon kennt
  for (const t of [{ id: 'dschungel', name: T('Dschungelregen', 'Jungle Rain'), need: { ach: 'r150' } }, { id: 'gletscher', name: T('Gletscher', 'Glacier'), need: { ach: 'lr5' } }, { id: 'krakatau', name: 'Krakatau 1883', need: { secret: 'krakatau' } }]) if (!CK.themes.some(x => x.id === t.id)) CK.themes.push(t);

  const allUnlocks = () => [...CK.themes.map(t => ({ key: 'theme:' + t.id, need: t.need, text: T(`Theme ${t.name}`, `Theme ${t.name}`), go: 'optionen' })), ...Object.keys(NEED).map(id => ({ key: 'avatar:' + id, need: NEED[id], text: T(`Avatar ${AVA[id]}`, `Avatar ${AVA[id]}`), go: 'profil' })), ...TITLES.map(t => ({ key: 'title:' + t.id, need: t.need, text: T(`Titel „${t.name}“`, `Title “${t.name}”`), go: 'profil' }))].filter(u => u.need && Object.keys(u.need).length);
  // Liefert, was seit dem letzten Aufruf neu frei ist, jedes Stück genau einmal.
  const newUnlocks = () => { const p = data(), first = !isObj(p.frei); if (first) p.frei = {}; const neu = allUnlocks().filter(u => !p.frei[u.key] && has(u.need)); for (const u of neu) p.frei[u.key] = 1; return first && CK.S.rounds > 1 ? [] : neu; };

  const names = l => { const n = l.map(u => u.text); return n.length < 4 ? n.join(', ') : T(`${n.slice(0, 2).join(', ')} und ${n.length - 2} weitere`, `${n.slice(0, 2).join(', ')} and ${n.length - 2} more`); };
  /* ---------- Feiern: Level, Rang, Erfolge ---------- */
  let queue = null;
  const calmNow = () => { const c = CK.cur; return !document.querySelector('.modal') && !document.body.classList.contains('playing') && (!c || (c.state === 'result' && !c.play)) && !CK.runActive; };
  const badge = i => { let s = ''; try { s = CK.art && CK.art.emblem ? CK.art.emblem(i) : ''; } catch { } return `<div class="f-emblem">${s || icon('flame')}</div>`; };
  const celebrate = q => {
    const a = CK.rank(q.from), b = CK.rank(q.to), first = q.from === 1, news = newUnlocks(); CK.save();
    fx('erupt', b.i > a.i ? 1 : first ? .8 : .45); CK.sound('erupt', b.i > a.i ? 1 : .5);
    if (b.i === a.i && !first) return CK.toast(T(`Eruption! Du bist jetzt Level ${q.to}.`, `Eruption! You are now level ${q.to}.`) + (news.length ? ' ' + T('Neu: ', 'New: ') + names(news) : ''));
    const next = b.next ? T(`Den nächsten Rang, ${CK.rank(b.next).name}, gibt es ab Level ${b.next}.`, `The next rank, ${CK.rank(b.next).name}, starts at level ${b.next}.`) : T('Höher geht es auf dieser Insel nicht.', 'There is nothing higher on this island.');
    const el = h(`<div class="f-rank">${badge(b.i)}<h2>${b.i > a.i ? T(`Neuer Rang: ${esc(b.name)}`, `New rank: ${esc(b.name)}`) : T('Deine erste Eruption', 'Your first eruption')}</h2>
      <p>${b.i > a.i ? T(`Du hast Level ${q.to} erreicht.`, `You have reached level ${q.to}.`) : T(`Jede Runde heizt den Vulkan auf. Ist der Balken voll, bricht er aus und du steigst ein Level auf. Jetzt bist du Level ${q.to}.`, `Every round heats up the volcano. When the bar is full, it erupts and you gain a level. You are now level ${q.to}.`)} ${next}</p>
      ${news.length ? `<h3>${T('Neu freigeschaltet', 'Newly unlocked')}</h3><ul class="f-news">${news.slice(0, 6).map(u => `<li>${icon('star')}<span>${esc(u.text)}</span></li>`).join('')}${news.length > 6 ? `<li><span>${T(`und ${news.length - 6} weitere`, `and ${news.length - 6} more`)}</span></li>` : ''}</ul>` : ''}<div class="acts"><button class="btn go">${T('Weiterspielen', 'Keep playing')}</button></div></div>`);
    const m = CK.modal(el, { label: T('Aufstieg', 'Rank up'), wait: 700, cls: 'f-up' }); el.querySelector('.btn').onclick = () => m.close();
    if (b.i > a.i) fx('confetti');
  };
  let timer = 0;
  const flush = (ms = 2400) => /* erst das Ergebnis lesen lassen */ { clearTimeout(timer); if (!queue) return; timer = setTimeout(() => { if (!queue || !calmNow()) return; const q = queue; queue = null; celebrate(q); }, ms); };
  CK.on('level', ({ from, to }) => { queue = queue ? { from: Math.min(queue.from, from), to: Math.max(queue.to, to) } : { from, to }; flush(); return true; });
  CK.on('finish', () => flush()); CK.on('route', () => flush(500));
  CK.on('ach', ({ list }) => {
    const n = list.length; CK.toast(`${n > 1 ? T('Erfolge', 'Achievements') : list[0][5] && list[0][5].hidden ? T('Geheimer Erfolg', 'Secret achievement') : T('Erfolg', 'Achievement')}: ${n > 3 ? T(`${n} auf einmal`, `${n} at once`) : list.map(a => a[2]).join(', ')} (+${n * 25} ${HEAT})`); CK.sound('unlock');
    setTimeout(() => { if (queue) return; const news = newUnlocks(); if (news.length) { CK.toast(T('Freigeschaltet: ', 'Unlocked: ') + names(news)); CK.save(); } }, 0);
    return true;
  });

  /* ---------- Wochen-Quests ---------- */
  const QXP = 100, QBONUS = 150;
  const KINDS = {
    rounds: { goals: [25, 35, 45], text: q => T(`Beende ${q.goal} Runden`, `Finish ${q.goal} rounds`) },
    zone: { goals: [10, 12, 15], text: q => T(`Spiel ${q.goal} Runden im Gebiet ${CK.zones[q.zone]}`, `Play ${q.goal} rounds in ${CK.zones[q.zone]}`) },
    games: { goals: [8, 10, 12], text: q => T(`Spiel ${q.goal} verschiedene Spiele`, `Play ${q.goal} different games`) },
    silver: { goals: [4, 5, 6], text: q => T(`Schaff in ${q.goal} verschiedenen Spielen 80 % vom Richtwert`, `Reach 80 % of the target in ${q.goal} different games`) },
    records: { goals: [3, 4, 5], text: q => T(`Brich ${q.goal} eigene Rekorde`, `Beat ${q.goal} of your own records`) },
    days: { goals: [3, 4, 5], text: q => T(`Spiel an ${q.goal} verschiedenen Tagen`, `Play on ${q.goal} different days`) },
    tasks: { goals: [4, 6, 8], text: q => T(`Schaff ${q.goal} Tagesaufgaben`, `Complete ${q.goal} daily tasks`) },
    daily: { goals: [2, 3], text: q => T(`Beende ${q.goal} Tagesausbrüche`, `Finish ${q.goal} Daily Eruptions`), href: 'daily' },
    run: { goals: [4, 5, 6], text: q => T(`Übersteh ${q.goal} Spiele in einem Lavalauf`, `Survive ${q.goal} games in one Lava Run`), href: 'modi' }
  };
  const valid = q => isObj(q) && KINDS[q.kind] && q.goal > 0 && Number.isFinite(q.n) && (q.kind !== 'zone' || CK.zones[q.zone]);
  const week = () => {
    const p = data(), k = weekKey();
    if (!isObj(p.week) || p.week.week !== k || !Array.isArray(p.week.list) || p.week.list.length !== 3 || !p.week.list.every(valid)) {
      const r = CK.seeded('quest-' + k), one = a => a[Math.floor(r() * a.length)];
      p.week = { week: k, bonus: 0, list: [['rounds', 'zone'], ['games', 'silver', 'records'], ['days', 'tasks', 'daily', 'run']].map(l => { const kind = one(l), q = { kind, goal: one(KINDS[kind].goals), n: 0, seen: {}, paid: 0 }; if (kind === 'zone') q.zone = one(Object.keys(CK.zones)); return q; }) };
    }
    for (const q of p.week.list) if (!isObj(q.seen)) q.seen = {};
    return p.week;
  };
  // Erst als bezahlt merken, dann auszahlen: so gibt es auch bei verschachtelten Ereignissen nichts doppelt.
  const settle = () => {
    const w = week(), p = data(); let xp = 0;
    for (const q of w.list) if (!q.paid && q.n >= q.goal) { q.paid = 1; p.quests++; xp += QXP; CK.toast(T(`Wochen-Quest geschafft: ${KINDS[q.kind].text(q)} (+${QXP} ${HEAT})`, `Weekly quest done: ${KINDS[q.kind].text(q)} (+${QXP} ${HEAT})`)); }
    if (!w.bonus && w.list.every(q => q.paid)) { w.bonus = 1; xp += QBONUS; CK.toast(T(`Alle Quests der Woche geschafft (+${QBONUS} ${HEAT})`, `All quests of the week done (+${QBONUS} ${HEAT})`)); }
    if (xp) { CK.addXp(xp); CK.checkAch(); }
  };
  const bump = (kind, n = 1, key, max) => { for (const q of week().list) { if (q.kind !== kind) continue; if (key !== undefined) { if (q.seen[key]) continue; q.seen[key] = 1; q.n++; } else q.n = max ? Math.max(q.n, n) : q.n + n; } };
  CK.on('finish', r => {
    if (!r.valid) return; const p = data(), w = week();
    bump('rounds'); for (const q of w.list) if (q.kind === 'zone' && q.zone === r.g.group) q.n++;
    bump('games', 1, r.g.id); if (r.ratio >= .8) bump('silver', 1, r.g.id); bump('days', 1, CK.day());
    if (r.isNew) { p.records++; bump('records'); }
    const done = CK.tasks().filter(CK.taskDone).length, d = CK.day(), was = p.tasks.day === d ? int(p.tasks.n) : 0;
    if (done > was) { p.tasksDone += done - was; bump('tasks', done - was); } p.tasks = { day: d, n: Math.max(done, was) };
    settle();
  });
  const weekLeft = () => { const n = 7 - weekday(dayNo()); return n === 1 ? T('Endet heute um Mitternacht', 'Ends tonight at midnight') : T(`Noch ${n} Tage`, `${n} days left`); };
  const quests = () => {
    const w = week(), el = h(`<div class="panel f-quests" data-span="8"><div class="f-top"><h2>${T('Quests der Woche', 'Quests of the week')}</h2><span class="chip">${icon('clock')}${weekLeft()}</span></div><ul></ul><p class="mute">${w.bonus ? T('Alles geschafft. Am Montag kommen neue.', 'All done. New ones arrive on Monday.') : T(`Jede Quest bringt ${QXP} ${HEAT}, alle drei zusammen noch einmal ${QBONUS}.`, `Each quest gives ${QXP} ${HEAT}, all three together another ${QBONUS}.`)}</p></div>`);
    el.querySelector('ul').append(...w.list.map(q => { const k = KINDS[q.kind], n = Math.min(q.n, q.goal), t = esc(k.text(q)); return h(`<li class="${q.paid ? 'done' : ''}"><div><b>${k.href ? `<a href="#${k.href}">${t}</a>` : t}</b><span>${q.paid ? T('Geschafft', 'Done') : `${num(n)} ${T('von', 'of')} ${num(q.goal)}`}</span></div><div class="bar"><i style="width:${n / q.goal * 100}%"></i></div></li>`); }));
    return el;
  };

  /* ---------- Tagestruhe: fester, sichtbarer Inhalt, kein Zufall, nichts verfällt ---------- */
  const CHEST = [20, 25, 30, 35, 40, 50, 100];
  const chestState = () => { const p = data(), d = CK.day(); return { n: p.chest.n, step: p.chest.n % 7, open: !!p.chest.days[d], ready: !p.chest.days[d] && !!CK.S.days[d], xp: CHEST[p.chest.n % 7] }; };
  const openChest = () => {
    const s = chestState(); if (!s.ready) return 0; const c = data().chest, today = dayNo(); c.days[CK.day()] = 1; c.n++;
    for (const k in c.days) if (dayNo(k) < today - 60) delete c.days[k];
    CK.addXp(s.xp); CK.checkAch(); CK.save(); CK.header(); return s.xp;
  };
  const chestArt = o => `<svg class="f-truhe" viewBox="0 0 96 80" aria-hidden="true"><path d="M8 40h80v30l-5 6H13l-5-6z" fill="var(--rock2,#6b2a52)"/><path d="M8 40h80v9H8z" fill="var(--rock,#3b1236)"/><g${o ? ' transform="rotate(-24 10 40) translate(0 -7)"' : ''}><path d="M8 40V28C8 14 20 6 34 6h28c14 0 26 8 26 22v12z" fill="var(--c3)"/><path d="M8 34h80v6H8z" fill="var(--rock,#3b1236)"/><path d="M24 8v26M72 8v26" stroke="var(--rock,#3b1236)" stroke-width="7"/></g>${o ? '<path d="M18 40q8-15 15-5 6-17 15-3 9-14 15 4 8-9 15 4z" fill="var(--lava,#ff7a1f)"/>' : ''}<path d="M39 38h18v15l-9 6-9-6z" fill="var(--sun,#ffe08a)"/><path d="M48 44v6" stroke="var(--rock,#3b1236)" stroke-width="4" stroke-linecap="round"/></svg>`;
  const chest = () => {
    const el = h('<div class="panel f-chest" data-span="4"></div>');
    const draw = () => {
      const s = chestState(), step = s.open ? (s.n - 1) % 7 : s.step;
      el.innerHTML = `<h2>${T('Tagestruhe', 'Daily chest')}</h2><div class="f-crow"><button class="f-truhek" aria-label="${T('Truhe öffnen', 'Open the chest')}">${chestArt(s.open)}</button><p>${s.open ? T(`Heute geöffnet: +${CHEST[step]} ${HEAT}. Morgen liegen ${CHEST[s.n % 7]} drin.`, `Opened today: +${CHEST[step]} ${HEAT}. Tomorrow holds ${CHEST[s.n % 7]}.`) : s.ready ? T(`Heute liegen ${s.xp} ${HEAT} drin.`, `Today it holds ${s.xp} ${HEAT}.`) : T(`Spiel heute eine Runde, dann gehört dir der Inhalt: ${s.xp} ${HEAT}.`, `Play one round today and the contents are yours: ${s.xp} ${HEAT}.`)}</p></div>
      <ol class="f-steps" aria-label="${T('Inhalt der nächsten Truhen', 'Contents of the next chests')}">${CHEST.map((x, i) => `<li class="${i < step || (s.open && i === step) ? 'done' : i === step ? 'now' : ''}"><b>${x}</b></li>`).join('')}</ol>
      ${s.ready ? `<button class="btn go">${T('Öffnen', 'Open')}</button>` : ''}<p class="mute">${T('Verpasst du einen Tag, wartet dieselbe Truhe auf dich.', 'If you miss a day, the same chest waits for you.')}</p>`;
      const b = el.querySelector('.btn'), tr = el.querySelector('.f-truhek'); tr.onclick = () => b ? b.click() : CK.toast(s.open ? T('Die Truhe ist für heute leer. Morgen gibt es die nächste.', 'The chest is empty for today. The next one comes tomorrow.') : T('Die Truhe klemmt noch. Spiel eine Runde, dann geht sie auf.', 'The chest is still stuck. Play one round and it opens.')); if (b) b.onclick = () => { const r = el.querySelector('.f-truhe').getBoundingClientRect(), xp = openChest(); if (!xp) return; CK.sound('unlock'); fx('burst', r.left + r.width / 2, r.top + r.height / 2, { n: 26 }); draw(); const k = el.querySelector('.f-truhe'); if (k) k.classList.add('auf'); el.tabIndex = -1; el.focus({ preventScroll: true }); };
    };
    draw(); return el;
  };

  /* ---------- Serie ---------- */
  const streakCard = () => {
    const s = streakInfo(), mo = monday(s.today), days = CK.S.days, saved = new Set(s.saved), hit = s.saved.find(d => monday(d) === mo);
    const state = d => days[dayStr(d)] ? 'an' : saved.has(d) ? 'schutz' : d === s.today ? 'jetzt' : d > s.today ? 'kommt' : 'aus';
    const word = { an: T('gespielt', 'played'), schutz: T('verziehen', 'forgiven'), jetzt: T('heute', 'today'), kommt: T('kommt noch', 'to come'), aus: T('nicht gespielt', 'not played') };
    return h(`<div class="panel f-streak" data-span="4"><h2>${s.n === 1 ? T('1 Tag in Folge', '1 day in a row') : T(`${num(s.n)} Tage in Folge`, `${num(s.n)} days in a row`)}</h2>
      <ol class="f-week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = mo + i, z = state(d); return `<li class="${z}"><span aria-hidden="true">${z === 'an' ? icon('flame') : z === 'schutz' ? icon('lock') : ''}</span><small>${dateText(d, { weekday: 'short' }).replace('.', '')}</small><span class="sr">${word[z]}</span></li>`; }).join('')}</ol>
      <p>${s.playedToday ? T('Heute hast du schon gespielt.', 'You have already played today.') : s.n ? T('Spiel heute eine Runde, dann geht deine Serie weiter.', 'Play a round today to continue your streak.') : T('Eine Runde pro Tag reicht für eine Serie.', 'One round a day is enough for a streak.')}</p>
      <p class="mute">${hit !== undefined ? T(`Serien-Schutz: ${dateText(hit, { weekday: 'long' })} hast du verpasst, das ist verziehen. Bis Sonntag zählt jetzt jeder Tag.`, `Streak shield: you missed ${dateText(hit, { weekday: 'long' })}, and that is forgiven. Every day counts now until Sunday.`) : T('Serien-Schutz: Einen verpassten Tag pro Woche verzeiht dir die Insel. Für diese Woche hast du ihn noch.', 'Streak shield: the island forgives one missed day per week. You still have it for this week.')}</p></div>`);
  };

  /* ---------- Titel und Rangleiter ---------- */
  const titles = () => {
    const el = h(`<div class="f-titles" role="group" aria-label="${T('Titel wählen', 'Choose a title')}"></div>`);
    const draw = f => { const cur = data().title, on = TITLES.find(t => t.id === cur && has(t.need)); el.replaceChildren(...[{ id: '', name: T(`Rang (${CK.rank().name})`, `Rank (${CK.rank().name})`), need: {} }, ...TITLES].map(t => { const no = needText(t.need), b = h(`<button class="chip" aria-pressed="${on ? on.id === t.id : !t.id}"${no ? ' disabled' : ''}>${no ? icon('lock') : ''}<span>${no && t.need.secret ? '???' : esc(t.name)}</span>${no ? `<small>${esc(no)}</small>` : ''}</button>`); b.onclick = () => { data().title = t.id; CK.save(); draw(t.id); CK.emit('title', { title: title() }); }; if (f === t.id) setTimeout(() => b.isConnected && b.focus({ preventScroll: true }), 0); return b; })); };
    draw(); return el;
  };
  const ladder = () => { const me = CK.rank(); return h(`<ol class="f-ladder">${CK.RANKS.map(([l, n], i) => `<li class="${i < me.i ? 'done' : i === me.i ? 'now' : ''}"${i === me.i ? ' aria-current="true"' : ''}>${badge(i)}<b>${esc(n)}</b><small>Level ${l}</small></li>`).join('')}</ol>`); };

  // Neue Medaille direkt im Ergebnis
  CK.resultExtras.push(r => {
    if (!r.valid || !r.g.par) return null; const now = medalOf(CK.bestRatio(r.g)); if (!now) return null;
    const before = medalOf(Math.max(0, ...Object.entries(S().games[r.g.id] || {}).map(([v, x]) => v !== r.variant ? CK.ratio(r.g, x.best, v) : r.first ? 0 : CK.ratio(r.g, r.old, v))));
    if (now <= before) return null; const name = CK.MEDALS ? CK.MEDALS[now] : '', nx = CK.nextMedal && CK.nextMedal(r.g);
    return h(`<div class="f-medal">${CK.medalSvg ? CK.medalSvg(now) : ''}<div><b>${T(`${esc(name)} geholt`, `${esc(name)} earned`)}</b>${nx ? `<span>${T(`${esc(CK.MEDALS[nx.i])} gibt es ab ${esc(nx.text)}`, `${esc(CK.MEDALS[nx.i])} starts at ${esc(nx.text)}`)}</span>` : ''}</div></div>`);
  });

  CK.homeBlocks.push({ order: 20, el: streakCard }, { order: 22, el: chest }, { order: 30, el: quests });
  CK.on('boot', () => { newUnlocks(); week(); });

  CK.progress = { ach: achList, add, medal: x => CK.medal ? CK.medal(typeof x === 'string' ? g(x) : x) : 0, has, needText, avatarNeed: id => needText(NEED[id]), avatarName: id => AVA[id] || id, avatarNeeds: NEED, title, titles, ladder, quests, chest, chestState, openChest, streakCard, streakInfo, week, bump: (k, n, key, max) => { bump(k, n, key, max); settle(); }, dayNo, dayStr, weekday, monday, weekKey, dateText, store, flush };

  CK.css(`
.f-top{display:flex;align-items:start;justify-content:space-between;gap:8px 16px;flex-wrap:wrap}
.f-quests ul{list-style:none;margin:18px 0 16px;padding:0;display:grid;gap:16px}.f-quests li>div:first-child{display:flex;justify-content:space-between;gap:14px;margin-bottom:6px;line-height:1.3}.f-quests li>div:first-child>b{min-width:0;flex:1}.f-quests li span{flex:none;white-space:nowrap;color:var(--mute);font-variant-numeric:tabular-nums}.f-quests li.done .bar>i{background:var(--good)}.f-quests li.done span{color:var(--good);font-weight:700}.f-quests li a{display:inline-block;text-underline-offset:3px}
.f-chest,.f-streak{display:flex;flex-direction:column;align-items:start;gap:14px}.f-chest:focus{outline:none}
.f-truhek{border:0;padding:0;background:none;flex:none;line-height:0;transition:transform .15s var(--ease)}.f-truhek:hover{transform:translateY(-3px) rotate(-2deg)}.f-crow{display:flex;align-items:center;gap:18px}.f-truhe{width:104px;flex:none;overflow:visible}.f-truhe.auf{animation:f-plopp .5s var(--ease)}@keyframes f-plopp{from{transform:scale(.8) rotate(-4deg)}}
.f-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;width:100%}.f-steps li{background:var(--deep);border-radius:10px;min-height:38px;display:grid;place-items:center;font-size:15px;font-variant-numeric:tabular-nums}.f-steps .done{background:var(--c3);color:var(--c3i)}.f-steps .now{background:var(--acc);color:var(--acci)}
.f-chest .mute,.f-streak .mute{font-size:15px;line-height:1.4}
.f-week{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;width:100%;text-align:center}.f-week li>span:first-child{display:grid;place-items:center;height:44px;border-radius:14px 12px 15px 11px;background:var(--deep)}.f-week svg{width:24px;height:24px}.f-week small{font-size:14px;color:var(--mute)}.f-week .an>span:first-child{background:var(--acc);color:var(--acci)}.f-week .schutz>span:first-child{background:var(--c2);color:var(--c2i)}.f-week .jetzt>span:first-child{box-shadow:inset 0 0 0 3px var(--ink)}.f-week .kommt{opacity:.9}
.f-rank{text-align:center;display:grid;gap:14px;justify-items:center}.f-rank p{max-width:44ch}.f-emblem{width:132px;height:132px;display:grid;place-items:center}.f-emblem svg{width:100%;height:100%}.f-up .f-emblem{animation:f-stoss .8s var(--ease)}@keyframes f-stoss{from{transform:translateY(60px) scale(.3);opacity:0}}
.f-news{list-style:none;margin:0;padding:0;display:grid;gap:8px;text-align:left}.f-news li{display:flex;gap:10px;align-items:center;font-weight:600}.f-news svg{width:24px;height:24px;color:var(--acc);flex:none}
.f-ladder{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:10px;text-align:center}.f-ladder li{display:grid;justify-items:center;align-content:start;line-height:1.25;opacity:.55}.f-ladder .f-emblem{width:min(100%,84px);height:auto;aspect-ratio:1}.f-ladder .done,.f-ladder .now{opacity:1}.f-ladder .now b{background:var(--acc);color:var(--acci);border-radius:9px;padding:2px 9px}.f-ladder small{font-size:14px;color:var(--mute)}
.f-titles{display:flex;flex-wrap:wrap;gap:8px}.f-titles .chip:disabled{cursor:default;color:var(--mute)}.f-titles .chip:disabled:hover{background:var(--deep)}.f-titles small{font-size:14px}
.f-medal{display:flex;align-items:center;gap:14px}.f-medal svg{width:52px;height:56px;flex:none;animation:f-plopp .5s .3s var(--ease) backwards}.f-medal b{display:block;font-size:19px}.f-medal span{color:var(--mute);font-size:15px}
@media(max-width:760px){.f-ladder{grid-template-columns:repeat(4,minmax(0,1fr))}}`);
}
