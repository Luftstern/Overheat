/* Fortschritt: Serie, Tagesbonus, Wochenziele, zusätzliche Erfolge, Freischaltungen, Aufstieg.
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
  add('r10', '10', T('Aufwärmen', 'Warm-Up'), T('Beende 10 Runden', 'Finish 10 rounds'), count(10, () => S().rounds));
  add('r150', '150', T('Stammgast', 'Regular'), T('Beende 150 Runden', 'Finish 150 rounds'), count(150, () => S().rounds));
  add('r1000', '1k', T('Tausend Runden', 'Thousand Rounds'), T('Beende 1.000 Runden', 'Finish 1,000 rounds'), count(1000, () => S().rounds));
  add('s14', T('14 T', '14 d'), T('Zwei Wochen', 'Two Weeks'), T('Halte eine Serie von 14 Tagen', 'Keep a streak of 14 days'), count(14, () => CK.streak()));
  add('s30', T('30 T', '30 d'), T('Ein Monat', 'One Month'), T('Halte eine Serie von 30 Tagen', 'Keep a streak of 30 days'), count(30, () => CK.streak()));
  add('l20', 'L20', T('Zwanzig Stufen', 'Twenty Steps'), T(`Erreiche Level 20 und den Rang ${CK.rank(20).name}`, `Reach level 20 and the rank ${CK.rank(20).name}`), count(20, () => CK.level().l));
  add('l35', 'L35', T('Obergrenze', 'Upper Limit'), T(`Erreiche Level 35 und den Rang ${CK.rank(35).name}`, `Reach level 35 and the rank ${CK.rank(35).name}`), count(35, () => CK.level().l));
  add('rek10', '10', T('Zehn Rekorde', 'Ten Records'), T('Brich 10 eigene Rekorde', 'Beat 10 of your own records'), count(10, () => d2('progress', 'records')));
  add('rek50', '50', T('Fünfzig Rekorde', 'Fifty Records'), T('Brich 50 eigene Rekorde', 'Beat 50 of your own records'), count(50, () => d2('progress', 'records')));
  add('b10', '10', T('Breite Basis', 'Broad Base'), T('Hol in 10 Spielen mindestens Bronze', 'Earn at least bronze in 10 games'), count(10, () => medals(1)));
  add('g1', '1', T('Erstes Gold', 'First Gold'), T('Hol in einem Spiel Gold', 'Earn gold in a game'), count(1, () => medals(3)));
  add('g5', '5', T('Fünfmal Gold', 'Five Golds'), T('Hol in 5 Spielen Gold', 'Earn gold in 5 games'), count(5, () => medals(3)));
  add('g15', '15', T('Fünfzehnmal Gold', 'Fifteen Golds'), T('Hol in 15 Spielen Gold', 'Earn gold in 15 games'), count(15, () => medals(3)));
  add('o1', '1', T('Über dem Richtwert', 'Beyond Target'), T('Hol zum ersten Mal Platin', 'Earn platinum for the first time'), count(1, () => medals(4)));
  add('o5', '5', T('Weit darüber', 'Far Beyond'), T('Hol in 5 Spielen Platin', 'Earn platinum in 5 games'), count(5, () => medals(4)));
  add('ballen', 'Br', T('Lückenlos', 'No Gaps'), T('Hol in jedem Spiel mindestens Bronze', 'Earn at least bronze in every game'), () => [medals(1), scored().length]);
  for (const [z, s, de, en] of [['type', 'T', 'Tippen: Gold', 'Typing: Gold'], ['click', 'K', 'Klicken: Gold', 'Clicking: Gold'], ['reflex', 'R', 'Reflexe: Gold', 'Reflex: Gold'], ['mind', 'D', 'Denken: Gold', 'Mind: Gold']])
    add('z_' + z, s, T(de, en), T(`Hol in 3 Spielen im Bereich ${CK.zones[z]} Gold`, `Earn gold in 3 games in ${CK.zones[z]}`), count(3, () => medals(3, z)));
  const fresh = () => CK.games.filter(x => x.isNew && x.par);
  add('neu5', '5', T('Neuland', 'New Ground'), T('Spiel 5 der neuen Spiele', 'Play 5 of the new games'), count(5, () => fresh().filter(x => CK.plays(x)).length));
  add('t7', '7', T('Sieben Boni', 'Seven Bonuses'), T('Hol den Tagesbonus 7-mal', 'Collect the daily bonus 7 times'), count(7, () => (S().data.progress && isObj(S().data.progress.chest) ? int(S().data.progress.chest.n) : 0)));
  add('t30', '30', T('Dreißig Boni', 'Thirty Bonuses'), T('Hol den Tagesbonus 30-mal', 'Collect the daily bonus 30 times'), count(30, () => (S().data.progress && isObj(S().data.progress.chest) ? int(S().data.progress.chest.n) : 0)));
  add('q1', '1', T('Wochenziel', 'Weekly Goal'), T('Schaff ein Wochenziel', 'Complete a weekly goal'), count(1, () => d2('progress', 'quests')));
  add('q10', '10', T('Zehn Wochenziele', 'Ten Weekly Goals'), T('Schaff 10 Wochenziele', 'Complete 10 weekly goals'), count(10, () => d2('progress', 'quests')));
  add('ta20', '20', T('Tagesgeschäft', 'Daily Business'), T('Schaff 20 Tagesaufgaben', 'Complete 20 daily tasks'), count(20, () => d2('progress', 'tasksDone')));
  add('de1', '1', T('Erster Tageslauf', 'First Daily Run'), T('Beende einen Tageslauf', 'Finish a Daily Run'), count(1, () => d2('daily', 'n')));
  add('de7', '7', T('Sieben Tagesläufe', 'Seven Daily Runs'), T('Beende 7 Tagesläufe', 'Finish 7 Daily Runs'), count(7, () => d2('daily', 'n')));
  add('de30', '30', T('Dreißig Tagesläufe', 'Thirty Daily Runs'), T('Beende 30 Tagesläufe', 'Finish 30 Daily Runs'), count(30, () => d2('daily', 'n')));
  add('dep', '3k', T('Dreitausend', 'Three Thousand'), T('Hol 3.000 Punkte in einem Tageslauf', 'Score 3,000 points in one Daily Run'), count(3000, () => d2('daily', 'best')));
  add('lr5', '5', T('Steigung 5', 'Gradient 5'), T('Übersteh 5 Spiele in einem Anstieg', 'Survive 5 games in one Climb'), count(5, () => d2('modes', 'runBest')));
  add('lr10', '10', T('Steigung 10', 'Gradient 10'), T('Übersteh 10 Spiele in einem Anstieg', 'Survive 10 games in one Climb'), count(10, () => d2('modes', 'runBest')));
  add('lr18', '18', T('Steigung 18', 'Gradient 18'), T('Übersteh 18 Spiele in einem Anstieg', 'Survive 18 games in one Climb'), count(18, () => d2('modes', 'runBest')));
  add('du1', '1', T('Schneller als vorher', 'Faster Than Before'), T('Gewinn einmal gegen dich selbst', 'Win once against yourself'), count(1, () => d2('modes', 'duelWins')));
  add('du10', '10', T('Zehnmal schneller', 'Ten Times Faster'), T('Gewinn 10-mal gegen dich selbst', 'Win 10 times against yourself'), count(10, () => d2('modes', 'duelWins')));
  add('dub', '!', T('Über Bestform', 'Above Peak Form'), T('Schlag deine eigene Bestform', 'Beat your own peak form'), count(1, () => d2('modes', 'duelBest')));
  const zonesWith = min => Object.keys(CK.zones).filter(z => int(((S().data.modes || {}).trials || {})[z] && S().data.modes.trials[z].grade) >= min).length;
  add('tr1', '1', T('Geprüft', 'Examined'), T('Beende eine Prüfung', 'Finish a Trial'), count(1, () => d2('modes', 'trialsDone')));
  add('tra', 'A', T('Note A', 'Grade A'), T('Hol Note A in einer Prüfung', 'Get grade A in a Trial'), count(1, () => zonesWith(4)));
  add('tr4', 'B', T('Allrounder', 'All-Rounder'), T('Hol in allen vier Bereichen mindestens Note B', 'Get at least grade B in all four areas'), count(4, () => zonesWith(3)));
  add('h1', '1 h', T('Eine Stunde', 'One Hour'), T('Spiel insgesamt eine Stunde', 'Play for one hour in total'), count(60, () => Math.floor(S().ms / 6e4)));
  add('h10', '10 h', T('Zehn Stunden', 'Ten Hours'), T('Spiel insgesamt zehn Stunden', 'Play for ten hours in total'), count(600, () => Math.floor(S().ms / 6e4)));
  add('ta10k', '10k', T('Zehntausend Tasten', 'Ten Thousand Keys'), T('Drück 10.000 Tasten in Spielen', 'Press 10,000 keys in games'), count(10000, () => S().keys));
  add('kl100k', '100k', T('Hunderttausend Klicks', 'Hundred Thousand Clicks'), T('100.000 Klicks insgesamt', '100,000 clicks in total'), count(100000, () => S().clicks));
  // Spielbezogene Erfolge neuer Spiele: nur, wenn das Spiel wirklich da ist (games.js kann sich ändern).
  // Fortschritt in Prozent vom Richtwert.
  for (const [gid, de, en] of [
    ['turm', 'Lotrecht', 'Plumb'], ['geysir', 'Ventil', 'Relief Valve'], ['golem', 'Sauber zerlegt', 'Clean Teardown'], ['brecher', 'Einfallswinkel', 'Angle of Incidence'],
    ['lavasprung', 'Sicherer Stand', 'Firm Footing'], ['takt', 'Im Takt', 'On the Beat'], ['asche', 'Unberührt', 'Untouched'], ['torwache', 'Dicht', 'Sealed'],
    ['magma', 'Verschmolzen', 'Fused'], ['lichter', 'Alles an', 'All Lit'], ['rohre', 'Druck auf der Leitung', 'Line Pressure'], ['minen', 'Freigelegt', 'Cleared'],
    ['rechnen', 'Im Kopf', 'Mental Arithmetic'], ['farbton', 'Feines Auge', 'Fine Eye'], ['anagramm', 'Neu geordnet', 'Rearranged'], ['blitzwort', 'Kurzbelichtung', 'Short Exposure']
  ]) if (g(gid) && g(gid).par) add('sp_' + gid, g(gid).name[0], T(de, en), T(`Erreich in ${g(gid).name} den Richtwert`, `Reach the target in ${g(gid).name}`), () => [Math.floor(CK.bestRatio(g(gid)) * 100 + 1e-9), 100]);

  const achList = () => CK.ACH.map(a => {
    const [id, ic, name, txt, , x = {}] = a, on = !!S().ach[id], mask = x.hidden && !on; let have = on ? 1 : 0, goal = 1;
    if (x.prog) try { const [p, q] = x.prog(); goal = q; have = on ? q : Math.max(0, Math.min(q, Number(p) || 0)); } catch { }
    return { id, ic: mask ? '?' : ic, name: mask ? T('Geheimnis', 'Secret') : name, txt: mask ? T('Verborgen. Kein Hinweis.', 'Hidden. No hint.') : txt, on, at: S().ach[id] || 0, have: mask ? 0 : have, goal: mask ? 1 : goal, hidden: !!x.hidden };
  });

  /* ---------- Freischaltungen ---------- */
  const has = n => { n = n || {}; return (!n.level || CK.level().l >= n.level) && (!n.ach || !!S().ach[n.ach]) && (!n.secret || !!(S().data.secrets || {})[n.secret]); };
  const needText = n => { if (!n || has(n)) return null; if (n.level) return T(`Ab Level ${n.level}`, `From level ${n.level}`); if (n.secret) return T('Geheim', 'Secret'); const a = CK.ACH.find(x => x[0] === n.ach); return a ? (a[5] && a[5].hidden ? T('Geheim', 'Secret') : T(`Erfolg „${a[2]}“`, `Achievement “${a[2]}”`)) : T('Noch gesperrt', 'Still locked'); };
  const NEED = { tiki: { level: 4 }, tukan: { level: 7 }, affe: { ach: 'z_reflex' }, kroete: { ach: 'lr5' }, krake: { ach: 'de7' }, kugelfisch: { ach: 't7' }, lava: { ach: 'g5' }, vulkan: { level: 20 } };
  const AVA = Object.fromEntries(CK.AVATARS.map(a => [a.id, a.name]));
  const TITLES = [
    ['kueste', T('Zehn Finger', 'Ten Fingers'), { ach: 'w40' }], ['krater', T('Schneller Finger', 'Quick Finger'), { ach: 'c7' }], ['liane', T('Reflexbogen', 'Reflex Arc'), { ach: 'z_reflex' }], ['tempel', T('Kühler Kopf', 'Cool Head'), { ach: 'z_mind' }],
    ['dauer', T('Dauerläufer', 'Long Runner'), { ach: 's7' }], ['gold', T('Fünfmal Gold', 'Five Golds'), { ach: 'g5' }], ['glas', T('Über Soll', 'Above Target'), { ach: 'o1' }], ['laeufer', T('Steigung 10', 'Gradient 10'), { ach: 'lr10' }],
    ['geist', T('Gegen sich', 'Against Self'), { ach: 'du10' }], ['woche', T('Wochenplan', 'Weekly Plan'), { ach: 'q10' }], ['seismo', T('Dreißig Tage', 'Thirty Days'), { ach: 'de30' }], ['zehn', T('Zweistellig', 'Double Digits'), { level: 10 }], ['ur', T('Altbestand', 'Old Stock'), { level: 30 }],
    ['nacht', T('Nachtschicht', 'Night Shift'), { secret: 'mitternacht' }], ['clack', 'Overheat', { secret: 'overheat' }], ['konami', T('Alte Schule', 'Old School'), { secret: 'konami' }], ['1883', T('Kernschmelze', 'Meltdown'), { secret: 'krakatau' }]
  ].map(([id, name, need]) => ({ id, name, need }));
  CK.titles = TITLES;
  const title = () => { const t = TITLES.find(x => x.id === data().title); return t && has(t.need) ? t.name : CK.rank().name; };
  // Themes aus den Farbsätzen, die der Kern nicht schon kennt
  for (const t of [{ id: 'krakatau', name: T('Kernschmelze', 'Meltdown'), need: { secret: 'krakatau' } }]) if (!CK.themes.some(x => x.id === t.id)) CK.themes.push(t);

  const allUnlocks = () => [...CK.themes.map(t => ({ key: 'theme:' + t.id, need: t.need, text: T(`Glut ${t.name}`, `Glow ${t.name}`), go: 'optionen' })), ...Object.keys(NEED).map(id => ({ key: 'avatar:' + id, need: NEED[id], text: T(`Taste ${AVA[id]}`, `Keycap ${AVA[id]}`), go: 'profil' })), ...TITLES.map(t => ({ key: 'title:' + t.id, need: t.need, text: T(`Titel „${t.name}“`, `Title “${t.name}”`), go: 'profil' }))].filter(u => u.need && Object.keys(u.need).length);
  // Liefert, was seit dem letzten Aufruf neu frei ist, jedes Stück genau einmal.
  const newUnlocks = () => { const p = data(), first = !isObj(p.frei); if (first) p.frei = {}; const neu = allUnlocks().filter(u => !p.frei[u.key] && has(u.need)); for (const u of neu) p.frei[u.key] = 1; return first && CK.S.rounds > 1 ? [] : neu; };

  const names = l => { const n = l.map(u => u.text); return n.length < 4 ? n.join(', ') : T(`${n.slice(0, 2).join(', ')} und ${n.length - 2} weitere`, `${n.slice(0, 2).join(', ')} and ${n.length - 2} more`); };
  /* ---------- Feiern: Level, Rang, Erfolge ---------- */
  let queue = null;
  const calmNow = () => { const c = CK.cur; return !document.querySelector('.modal') && !document.body.classList.contains('playing') && (!c || (c.state === 'result' && !c.play)) && !CK.runActive; };
  // Rangskala: acht Felder, erreichte in ihrer Temperatur
  const skala = (i, words) => `<ol class="f-ladder${words ? '' : ' kurz'}">${CK.RANKS.map(([l, n], k) => `<li class="${k < i ? 'done' : k === i ? 'now' : ''}"${k === i ? ' aria-current="true"' : ''}${k > i ? '' : ` style="--t:${CK.heat((k + 1) / 8)}"`}><i></i>${words ? `<b>${esc(n)}</b><small>Level ${l}</small>` : ''}</li>`).join('')}</ol>`;
  const celebrate = q => {
    const a = CK.rank(q.from), b = CK.rank(q.to), first = q.from === 1, news = newUnlocks(); CK.save();
    fx('erupt', b.i > a.i ? 1 : first ? .8 : .45); CK.sound('erupt', b.i > a.i ? 1 : .5);
    if (b.i === a.i && !first) return CK.toast(`Level ${q.to}.` + (news.length ? ' ' + T('Neu: ', 'New: ') + names(news) : ''));
    const next = b.next ? T(`${CK.rank(b.next).name} beginnt bei Level ${b.next}.`, `${CK.rank(b.next).name} starts at level ${b.next}.`) : T('Das ist der höchste Rang.', 'This is the highest rank.');
    const el = h(`<div class="f-rank"><p class="mute">Level ${q.to}</p><h2${b.i > a.i && b.i > 2 ? ` style="color:${CK.heat((b.i + 1) / 8)}"` : ''}>${b.i > a.i ? esc(b.name) : T('Erster Aufstieg', 'First level up')}</h2>${skala(b.i)}
      <p>${b.i > a.i ? '' : T(`Jede Runde bringt ${HEAT}. Ist der Balken voll, steigst du ein Level auf.`, `Every round gives you ${HEAT}. When the bar is full, you gain a level.`) + ' '}${next}</p>
      ${news.length ? `<h3>${T('Neu freigeschaltet', 'Newly unlocked')}</h3><ul class="f-news">${news.slice(0, 6).map(u => `<li>${esc(u.text)}</li>`).join('')}${news.length > 6 ? `<li>${T(`und ${news.length - 6} weitere`, `and ${news.length - 6} more`)}</li>` : ''}</ul>` : ''}<div class="acts"><button class="btn go">${T('Weiter', 'Continue')}</button></div></div>`);
    const m = CK.modal(el, { label: T('Aufstieg', 'Rank up'), wait: 700, cls: 'f-up' }); el.querySelector('.btn').onclick = () => m.close();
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
    zone: { goals: [10, 12, 15], text: q => T(`Spiel ${q.goal} Runden im Bereich ${CK.zones[q.zone]}`, `Play ${q.goal} rounds in ${CK.zones[q.zone]}`) },
    games: { goals: [8, 10, 12], text: q => T(`Spiel ${q.goal} verschiedene Spiele`, `Play ${q.goal} different games`) },
    silver: { goals: [4, 5, 6], text: q => T(`Schaff in ${q.goal} verschiedenen Spielen 80 % vom Richtwert`, `Reach 80 % of the target in ${q.goal} different games`) },
    records: { goals: [3, 4, 5], text: q => T(`Brich ${q.goal} eigene Rekorde`, `Beat ${q.goal} of your own records`) },
    days: { goals: [3, 4, 5], text: q => T(`Spiel an ${q.goal} verschiedenen Tagen`, `Play on ${q.goal} different days`) },
    tasks: { goals: [4, 6, 8], text: q => T(`Schaff ${q.goal} Tagesaufgaben`, `Complete ${q.goal} daily tasks`) },
    daily: { goals: [2, 3], text: q => T(`Beende ${q.goal} Tagesläufe`, `Finish ${q.goal} Daily Runs`), href: 'daily' },
    run: { goals: [4, 5, 6], text: q => T(`Übersteh ${q.goal} Spiele in einem Anstieg`, `Survive ${q.goal} games in one Climb`), href: 'modi' }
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
    for (const q of w.list) if (!q.paid && q.n >= q.goal) { q.paid = 1; p.quests++; xp += QXP; CK.toast(T(`Wochenziel geschafft: ${KINDS[q.kind].text(q)} (+${QXP} ${HEAT})`, `Weekly goal done: ${KINDS[q.kind].text(q)} (+${QXP} ${HEAT})`)); }
    if (!w.bonus && w.list.every(q => q.paid)) { w.bonus = 1; xp += QBONUS; CK.toast(T(`Alle Wochenziele geschafft (+${QBONUS} ${HEAT})`, `All weekly goals done (+${QBONUS} ${HEAT})`)); }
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
    const w = week(), el = h(`<div class="f-quests" data-span="8"><div class="f-top"><h2>${T('Wochenziele', 'Weekly goals')}</h2><span class="mute">${weekLeft()}</span></div><ul></ul><p class="mute">${w.bonus ? T('Alles geschafft. Am Montag kommen neue.', 'All done. New ones arrive on Monday.') : T(`Jedes Ziel bringt ${QXP} ${HEAT}, alle drei zusammen noch einmal ${QBONUS}.`, `Each goal gives ${QXP} ${HEAT}, all three together another ${QBONUS}.`)}</p></div>`);
    el.querySelector('ul').append(...w.list.map(q => { const k = KINDS[q.kind], n = Math.min(q.n, q.goal), t = esc(k.text(q)); return h(`<li class="${q.paid ? 'done' : ''}"><div><b>${k.href ? `<a href="#${k.href}">${t}</a>` : t}</b><span>${q.paid ? T('Geschafft', 'Done') : `${num(n)} ${T('von', 'of')} ${num(q.goal)}`}</span></div><div class="bar"><i style="width:${n / q.goal * 100}%"></i></div></li>`); }));
    return el;
  };

  /* ---------- Tagesbonus (Kennung chest): fester, sichtbarer Inhalt, kein Zufall, nichts verfällt ---------- */
  const CHEST = [20, 25, 30, 35, 40, 50, 100];
  const chestState = () => { const p = data(), d = CK.day(); return { n: p.chest.n, step: p.chest.n % 7, open: !!p.chest.days[d], ready: !p.chest.days[d] && !!CK.S.days[d], xp: CHEST[p.chest.n % 7] }; };
  const openChest = () => {
    const s = chestState(); if (!s.ready) return 0; const c = data().chest, today = dayNo(); c.days[CK.day()] = 1; c.n++;
    for (const k in c.days) if (dayNo(k) < today - 60) delete c.days[k];
    CK.addXp(s.xp); CK.checkAch(); CK.save(); CK.header(); return s.xp;
  };
  const chest = () => {
    const el = h('<div class="f-chest" data-span="4"></div>');
    const draw = () => {
      const s = chestState(), step = s.open ? (s.n - 1) % 7 : s.step;
      el.innerHTML = `<h2>${T('Tagesbonus', 'Daily bonus')}</h2>
      <ol class="f-steps" aria-label="${T('Hitze der sieben Stufen', 'Heat of the seven steps')}">${CHEST.map((x, i) => { const on = i < step || s.open && i === step; return `<li class="${on ? 'done' : i === step ? 'now' : ''}" style="--p:${x}%${on ? `;--t:${CK.heat(.3 + x / 100 * .7)}` : ''}"><i></i><b>${x}</b></li>`; }).join('')}</ol>
      <p>${s.open ? T(`Heute abgeholt: +${CHEST[step]} ${HEAT}. Morgen sind es ${CHEST[s.n % 7]}.`, `Collected today: +${CHEST[step]} ${HEAT}. Tomorrow it is ${CHEST[s.n % 7]}.`) : s.ready ? T(`${s.xp} ${HEAT} liegen bereit.`, `${s.xp} ${HEAT} is ready.`) : T(`Nach einer Runde heute bekommst du ${s.xp} ${HEAT}.`, `Play one round today to get ${s.xp} ${HEAT}.`)}</p>
      ${s.ready ? `<button class="btn go">${T('Abholen', 'Collect')}</button>` : ''}<p class="mute">${T('Ein verpasster Tag setzt nichts zurück.', 'Missing a day does not reset anything.')}</p>`;
      const b = el.querySelector('.btn'); if (b) b.onclick = () => { const r = b.getBoundingClientRect(), xp = openChest(); if (!xp) return; CK.sound('unlock'); fx('burst', r.left + r.width / 2, r.top + r.height / 2, { n: 26 }); draw(); el.tabIndex = -1; el.focus({ preventScroll: true }); };
    };
    draw(); return el;
  };

  /* ---------- Serie ---------- */
  const streakCard = () => {
    const s = streakInfo(), mo = monday(s.today), days = CK.S.days, saved = new Set(s.saved), hit = s.saved.find(d => monday(d) === mo);
    const state = d => days[dayStr(d)] ? 'an' : saved.has(d) ? 'schutz' : d === s.today ? 'jetzt' : d > s.today ? 'kommt' : 'aus';
    const word = { an: T('gespielt', 'played'), schutz: T('freier Tag', 'free day'), jetzt: T('heute', 'today'), kommt: T('kommt noch', 'to come'), aus: T('nicht gespielt', 'not played') };
    return h(`<div class="f-streak" data-span="4"><h2>${s.n === 1 ? T('1 Tag in Folge', '1 day in a row') : T(`${num(s.n)} Tage in Folge`, `${num(s.n)} days in a row`)}</h2>
      <ol class="f-week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = mo + i, z = state(d); return `<li class="${z}"><span aria-hidden="true"${z === 'an' ? ` style="--t:${CK.heat(Math.min(1, .35 + Math.max(0, s.n - (s.today - d)) * .06))}"` : ''}></span><small>${dateText(d, { weekday: 'short' }).replace('.', '')}</small><span class="sr">${word[z]}</span></li>`; }).join('')}</ol>
      <p>${s.playedToday ? T('Heute hast du schon gespielt.', 'You have already played today.') : s.n ? T('Spiel heute eine Runde, dann geht deine Serie weiter.', 'Play a round today to continue your streak.') : T('Eine Runde pro Tag reicht für eine Serie.', 'One round a day is enough for a streak.')}</p>
      <p class="mute">${hit !== undefined ? T(`${dateText(hit, { weekday: 'long' })} hast du ausgelassen. Der eine freie Tag dieser Woche ist damit verbraucht.`, `You skipped ${dateText(hit, { weekday: 'long' })}. That uses up this week’s one free day.`) : T('Ein ausgelassener Tag pro Woche unterbricht die Serie nicht. Diese Woche hast du ihn noch.', 'One skipped day per week does not break the streak. You still have it this week.')}</p></div>`);
  };

  /* ---------- Titel und Rangleiter ---------- */
  const titles = () => {
    const el = h(`<div class="f-titles" role="group" aria-label="${T('Titel wählen', 'Choose a title')}"></div>`);
    const draw = f => { const cur = data().title, on = TITLES.find(t => t.id === cur && has(t.need)); el.replaceChildren(...[{ id: '', name: T(`Rang (${CK.rank().name})`, `Rank (${CK.rank().name})`), need: {} }, ...TITLES.filter(t => !t.need.secret || has(t.need))].map(t => { const no = needText(t.need), b = h(`<button aria-pressed="${on ? on.id === t.id : !t.id}"${no ? ' disabled' : ''}><span>${esc(t.name)}</span>${no ? `<small>${esc(no)}</small>` : ''}</button>`); b.onclick = () => { data().title = t.id; CK.save(); draw(t.id); CK.emit('title', { title: title() }); }; if (f === t.id) setTimeout(() => b.isConnected && b.focus({ preventScroll: true }), 0); return b; })); };
    draw(); return el;
  };
  const ladder = () => h(skala(CK.rank().i, true));

  // Neue Medaille direkt im Ergebnis
  CK.resultExtras.push(r => {
    if (!r.valid || !r.g.par) return null; const now = medalOf(CK.bestRatio(r.g)); if (!now) return null;
    const before = medalOf(Math.max(0, ...Object.entries(S().games[r.g.id] || {}).map(([v, x]) => v !== r.variant ? CK.ratio(r.g, x.best, v) : r.first ? 0 : CK.ratio(r.g, r.old, v))));
    if (now <= before) return null; const name = CK.MEDALS ? CK.MEDALS[now] : '', nx = CK.nextMedal && CK.nextMedal(r.g);
    return h(`<div class="f-medal">${CK.medalSvg ? CK.medalSvg(now) : ''}<div><b>${T(`${esc(name)} erreicht`, `${esc(name)} reached`)}</b>${nx ? `<span>${T(`${esc(CK.MEDALS[nx.i])} gibt es ab ${esc(nx.text)}`, `${esc(CK.MEDALS[nx.i])} starts at ${esc(nx.text)}`)}</span>` : ''}</div></div>`);
  });

  CK.homeBlocks.push({ order: 20, el: streakCard }, { order: 22, el: chest }, { order: 30, el: quests });
  CK.on('boot', () => { newUnlocks(); week(); });

  CK.progress = { ach: achList, add, medal: x => CK.medal ? CK.medal(typeof x === 'string' ? g(x) : x) : 0, has, needText, avatarNeed: id => needText(NEED[id]), avatarName: id => AVA[id] || id, avatarNeeds: NEED, title, titles, ladder, quests, chest, chestState, openChest, streakCard, streakInfo, week, bump: (k, n, key, max) => { bump(k, n, key, max); settle(); }, dayNo, dayStr, weekday, monday, weekKey, dateText, store, flush };

  CK.css(`
.f-top{display:flex;align-items:baseline;justify-content:space-between;gap:4px 20px;flex-wrap:wrap}.f-quests h2,.f-chest h2,.f-streak h2{margin:0}
.f-quests ul{list-style:none;margin:14px 0;padding:0;display:grid;gap:18px}.f-quests li>div:first-child{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:9px;line-height:1.3}.f-quests li b{min-width:0;flex:1;font-weight:600;font-size:17px}.f-quests li span{flex:none;color:var(--mute);font-variant-numeric:tabular-nums}.f-quests li a{color:inherit;text-underline-offset:4px}.f-quests li.done b{color:var(--mute)}.f-quests .bar{height:12px;border-radius:6px;background:#050505;box-shadow:inset 0 1px 2px #000,0 1px 0 #ffffff14}.f-quests .bar i{border-radius:6px}
.f-chest,.f-streak{display:flex;flex-direction:column;align-items:start;gap:16px}.f-chest:focus{outline:none}
.f-steps,.f-week,.f-ladder{--k:#232124;--kalt:linear-gradient(170deg,#353236,#1e1c1f);list-style:none;margin:0;padding:0;display:grid;gap:7px;width:100%}.f-steps,.f-week{grid-template-columns:repeat(7,minmax(0,1fr))}
.f-steps i,.f-week li>span:first-child,.f-ladder i{display:block;border-radius:8px;background:linear-gradient(170deg,#ffffff24,#0000 60%),var(--t,#242226);box-shadow:inset 0 1px 0 #ffffff3d,0 6px 0 color-mix(in srgb,var(--t,#242226),#000 48%),0 12px 14px #0008}
.f-steps li{display:grid;grid-template-rows:84px auto;align-items:end;gap:14px;text-align:center;font-variant-numeric:tabular-nums}.f-steps i{height:max(26px,var(--p))}.f-steps b{font:800 20px/1 var(--display);color:var(--mute)}.f-steps .done i,.f-week .an>span:first-child{box-shadow:inset 0 1px 0 #fff6,0 6px 0 color-mix(in srgb,var(--t),#fff 22%),0 6px 20px color-mix(in srgb,var(--t),transparent 58%)}.f-steps .now i{outline:2px solid var(--ink);outline-offset:3px}.f-steps .now b{color:var(--weiss)}
.f-week li>span:first-child{height:46px}.f-week small{display:block;margin-top:15px;font-size:14px;color:var(--mute);text-align:center}.f-week .schutz>span:first-child{background:repeating-linear-gradient(135deg,#6b6569 0 2px,#242226 2px 8px)}.f-week .jetzt>span:first-child{outline:2px solid var(--ink);outline-offset:3px}.f-week .jetzt small{color:var(--weiss);font-weight:600}.f-week .kommt>span:first-child{opacity:.45}
.f-rank{display:grid;gap:16px}.f-rank h2{font-size:clamp(64px,14vw,128px);line-height:.84;margin:0;overflow-wrap:anywhere}.f-rank p{max-width:48ch;margin:0}.f-rank h3{margin:8px 0 0}
.f-news{list-style:none;margin:0;padding:0}.f-news li{padding:8px 0;border-top:1px solid var(--line)}
.f-ladder{grid-template-columns:repeat(8,minmax(0,1fr));gap:18px 8px;line-height:1.3}.f-ladder i{height:52px}.f-ladder:not(.kurz) .now i{height:64px;margin-top:-12px}.f-ladder .now i{box-shadow:inset 0 1px 0 #fff6,0 6px 0 var(--h4),0 8px 34px color-mix(in srgb,var(--h3),transparent 35%)}.f-ladder b{display:block;margin-top:17px;font:800 clamp(20px,1.8vw,26px)/1 var(--display);color:var(--mute);overflow-wrap:break-word;hyphens:auto}.f-ladder small{display:block;margin-top:4px;font-size:14px;color:var(--mute)}.f-ladder .done b{color:var(--ink)}.f-ladder .now b{color:var(--weiss)}.f-ladder.kurz{gap:6px;margin:6px 0 10px}.f-ladder.kurz i{height:30px}
.f-titles{display:flex;flex-wrap:wrap;gap:16px 10px;padding-bottom:8px}.f-titles button{border:0;border-radius:9px;padding:9px 16px;min-height:46px;font:600 16px/1.2 var(--ui);color:var(--ink);text-align:left;cursor:pointer;background:linear-gradient(170deg,#353236,#1e1c1f);box-shadow:inset 0 1px 0 #ffffff2e,0 6px 0 #131214;transition:transform .05s,box-shadow .05s}.f-titles button:hover:enabled{color:var(--weiss);background:linear-gradient(170deg,#403c41,#252327)}.f-titles [aria-pressed=true]{transform:translateY(4px);background:var(--h3)!important;color:var(--acci)!important;box-shadow:inset 0 1px 0 #fff6,0 2px 0 var(--h4),0 2px 22px color-mix(in srgb,var(--h3),transparent 50%)}.f-titles button:disabled{cursor:default;color:var(--mute);background:#161517}.f-titles small{font-size:14px;font-weight:400;margin-left:8px}
.f-medal{display:flex;align-items:center;gap:14px}.f-medal svg{width:32px;height:36px;flex:none}.f-medal b{display:block;font:800 24px/1.1 var(--display)}.f-medal span{color:var(--mute);font-size:15px}
@media(max-width:760px){.f-ladder:not(.kurz){grid-template-columns:repeat(4,minmax(0,1fr))}.f-ladder b{font-size:18px}.f-steps,.f-week{gap:5px}}@media(max-width:360px){.f-ladder b{font-size:16px}}`);
}
