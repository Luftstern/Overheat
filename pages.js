/* Seiten, Teil 1: gemeinsame Helfer (Gebiete, Medaillen, Spielkarten, Schnellstart), Startseite, Spiele-Bibliothek, Gebiets-Seiten.
   Teil 2 liegt in pages/ich.js (Profil, Statistik, Erfolge, Rangliste) und pages/optionen.js. */
{
  const { T, $, esc, h, num, games, byId } = CK;
  const data = k => { const d = CK.S.data; return d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) ? d[k] : (d[k] = {}); };
  const ico = (n, alt = '') => { try { return CK.art && CK.art.icon && CK.art.icon(n) || alt; } catch { return alt; } };

  /* ---------- Gebiete ---------- */
  const ZONES = [
    { id: 'type', page: 'type-shore', name: T('Tippküste', 'Type Shore'), what: T('Wörter, Texte und Tasten. Hier zählt, wie schnell und sauber du schreibst.', 'Words, texts and keys. What counts here is how fast and clean you type.') },
    { id: 'click', page: 'click-crater', name: T('Klickkrater', 'Click Crater'), what: T('Maus, Finger und Leertaste. Hier zählt, wie schnell du drückst.', 'Mouse, fingers and spacebar. What counts here is how fast you press.') },
    { id: 'reflex', page: 'reflex-jungle', name: T('Reflexdschungel', 'Reflex Jungle'), what: T('Zielen, ausweichen, reagieren. Hier zählt der richtige Moment.', 'Aim, dodge, react. What counts here is timing.') },
    { id: 'mind', page: 'mind-temple', name: T('Denktempel', 'Mind Temple'), what: T('Merken, suchen, kombinieren. Hier zählt dein Kopf.', 'Remember, search, combine. What counts here is your head.') }
  ];
  const ALT = { tippen: 'type', klicken: 'click', denken: 'mind' }, REFLEX = ['aim', 'reaktion', 'verfolgen'];
  const zoneId = g => ZONES.some(z => z.id === g.group) ? g.group : REFLEX.includes(g.id) ? 'reflex' : ALT[g.group] || 'mind';
  const zoneOf = g => ZONES.find(z => z.id === zoneId(g));
  const inZone = z => games.filter(g => zoneId(g) === z);

  /* ---------- Medaillen ---------- */
  const MEDALS = [T('Keine Medaille', 'No medal'), T('Bronze', 'Bronze'), T('Silber', 'Silver'), T('Gold', 'Gold'), T('Obsidian', 'Obsidian')], CUT = [0, .5, .8, 1, 1.3];
  const medalOf = r => { let i = 0; while (i < 4 && r >= CUT[i + 1] - 1e-9) i++; return i; };
  const medal = g => g.par ? medalOf(CK.bestRatio(g)) : 0;
  const MC = [['none', 'none', 'none'], ['#c8733a', '#8c4720', '#f0a76f'], ['#b9c4cc', '#7a8891', '#eef4f7'], ['#f5b72c', '#b87a0c', '#ffe48a'], ['#2b2333', '#d2481a', '#ff7a3c']];
  // Ein Lavastein mit eingeprägtem Vulkan. Obsidian glüht an den Kanten.
  const medalSvg = i => { const [a, b, c] = MC[i] || MC[0]; return i ? `<svg class="medal" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 3 34 9l4 13-7 14-11 5-11-5L2 22 6 9z" fill="${b}"/><path d="M20 1 34 7l4 13-7 14-11 5-11-5L2 20 6 7z" fill="${a}"${i === 4 ? ` stroke="${c}" stroke-width="1.600"` : ''}/><path d="M20 1 34 7l-6 5-8-3-8 3-6-5z" fill="${c}" opacity="${i === 4 ? .95 : .75}"/><path d="M10 28l6-11h2l2 3 2-3h2l6 11z" fill="${i === 4 ? c : b}"/></svg>` : `<svg class="medal leer" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 3 33 8.500l3.500 12-6.500 13L20 38 10 33.500l-6.500-13L7 8.500z" fill="none" stroke="currentColor" stroke-width="2.500" stroke-dasharray="4 5" stroke-linecap="round"/></svg>`; };
  const bestOf = g => { let b = null; for (const [v, r] of Object.entries(CK.S.games[g.id] || {})) { const q = CK.ratio(g, r.best, v); if (!b || q > b.ratio) b = { v, r, ratio: q }; } return b; };
  const bestText = g => { const b = bestOf(g); return b ? CK.fmt(g, b.r.best) : ''; };
  // Welcher Wert bringt die nächste Medaille?
  const nextMedal = g => {
    if (!g.par) return null; const b = bestOf(g), i = medalOf(b ? b.ratio : 0); if (i > 3) return null;
    const p = CK.parOf(g, b ? b.v : CK.variant(g, CK.optsOf(g))); if (!p) return null; let s = g.better === 'low' ? p / CUT[i + 1] : p * CUT[i + 1];
    if (Number.isInteger(p) && p >= 10) s = g.better === 'low' ? Math.floor(s) : Math.ceil(s - 1e-9);
    return { i: i + 1, text: CK.fmt(g, s) };
  };
  const nextText = g => { const n = nextMedal(g); return n ? T(`${MEDALS[n.i]} ab ${n.text}`, `${MEDALS[n.i]} at ${n.text}`) : ''; };
  const combos = {};
  const variantName = (g, v) => {
    if (g.variantLabel) { const x = g.variantLabel(v); if (x) return x; }
    const ds = (g.opts || []).filter(d => d.record !== false); if (!ds.length) return '';
    if (!combos[g.id]) { const m = combos[g.id] = {}; const walk = (i, o, l) => { if (i === ds.length) { const k = CK.variant(g, { ...CK.optsOf(g), ...o }); if (!m[k]) m[k] = l.join(', '); return; } const d = ds[i]; if (d.when && !d.when({ ...CK.optsOf(g), ...o })) return walk(i + 1, { ...o, [d.id]: d.def }, l); for (const [w, n] of d.values) walk(i + 1, { ...o, [d.id]: w }, /^(aus|off|nein|no)$/i.test(n) ? l : [...l, /^(an|on|ja|yes)$/i.test(n) ? d.label : /^\d+$/.test(n) ? `${d.label} ${n}` : n]); }; walk(0, {}, []); }
    return combos[g.id][v] || '';
  };

  const lastPlayed = g => Math.max(0, ...Object.values(CK.S.games[g.id] || {}).map(r => (r.hist[r.hist.length - 1] || {}).t || 0), g.par ? 0 : (CK.S.data[g.id] || {}).t || 0);
  const recent = () => games.map(g => ({ g, t: lastPlayed(g) })).filter(x => x.t).sort((a, b) => b.t - a.t).map(x => x.g);
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4), d = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(t).setHours(12, 0, 0, 0)) / 864e5); return m < 2 ? T('gerade eben', 'just now') : m < 60 ? T(`vor ${m} Minuten`, `${m} minutes ago`) : d < 1 ? T('heute', 'today') : d === 1 ? T('gestern', 'yesterday') : d < 45 ? T(`vor ${d} Tagen`, `${d} days ago`) : new Date(t).toLocaleDateString(CK.locale); };
  const randomGame = (pool = games) => { const p = pool.filter(g => g.par), last = (recent()[0] || {}).id, q = p.filter(g => g.id !== last); return CK.pick(q.length ? q : p); };
  const isFav = g => !!data('fav')[g.id];
  const toggleFav = g => { const f = data('fav'); if (f[g.id]) delete f[g.id]; else f[g.id] = Date.now(); CK.save(); CK.sound('click'); return !!f[g.id]; };

  /* ---------- Bild eines Spiels: Landschaft des Gebiets, davor das Spiel-Icon ---------- */
  const LAND = {
    type: ['<path class="l1" d="M-10 74q14-9 28 0t28 0 28 0 28 0 28 0 28 0 28 0V130H-10z"/><path class="l2" d="M-20 92q18-10 36 0t36 0 36 0 36 0 36 0 36 0V130H-20z"/>', '<path class="l1" d="M-10 84Q40 54 92 78t78-8v60H-10z"/><path class="l2" d="M-20 100q18-10 36 0t36 0 36 0 36 0 36 0 36 0V130H-20z"/>'],
    click: ['<path class="l1" d="M-10 126 34 62q8 7 15 0t15 0l26 40 22-26 58 50z"/><path class="l2" d="M-10 130 22 100l20 12 24-20 30 22 26-16 48 32z"/>', '<path class="l1" d="M20 130 74 50q8 8 16 0t16 0l64 80z"/><path class="l2" d="M-10 130v-28l30 10 22-14 34 20 30-12 26 10 38-20v34z"/>'],
    reflex: ['<path class="l1" d="M-6-6Q50 0 62 46 22 50-6 22zM166-6q-52 8-58 48 40 2 58-20z"/><path class="l2" d="M-6 126q4-44 48-50 6 34-14 50zM166 126q0-50-52-56-8 40 18 56z"/>', '<path class="l1" d="M166-6Q96-4 84 40q46 14 82-8zM-6 10q34 6 36 40-22 6-36-6z"/><path class="l2" d="M-6 126Q-2 78 30 66q22 30 12 60zM60 126q10-30 46-34 10 20-2 34zM166 126V84q-26 4-32 42z"/>'],
    mind: ['<path class="l1" d="M24 130V98h14V82h14V66h14V52h28v14h14v16h14v16h14v32z"/><path class="l2" d="M-10 130v-20h32v-8h22v14h72v-14h22v8h32v20z"/>', '<path class="l1" d="M-10 130V60h10V48h28v12h8v70zM124 130V60h8V48h28v12h10v70z"/><path class="l2" d="M-10 130v-22h180v22z"/>']
  };
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
  const poster = g => {
    const z = zoneId(g), k = hash(g.id), land = LAND[z][k % 2], sx = 26 + k % 7 * 17, sy = 24 + k % 5 * 5, r = 17 + k % 4 * 6;
    return `<svg class="pic" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle class="sun" cx="${sx}" cy="${sy}" r="${r}"/><g${k % 3 === 1 ? ' transform="matrix(-1 0 0 1 160 0)"' : ''}>${land}</g><g class="ic"><svg x="43" y="19" width="74" height="74" viewBox="-6 -6 60 60"><g class="ic0">${g.icon}</g><g class="ic1">${g.icon}</g></svg></g></svg>`;
  };
  const tagOf = g => g.isNew && !CK.plays(g) ? `<span class="neu">${T('Neu', 'New')}</span>` : '';
  const recLine = g => !g.par ? T('Ohne Rekord', 'No records') : CK.plays(g) ? `${T('Rekord', 'Best')} <b>${esc(bestText(g))}</b>` : esc(nextText(g) || T('Noch nicht gespielt', 'Not played yet'));
  const favBtn = g => { const b = h(`<button class="fav" aria-pressed="${isFav(g)}" aria-label="${esc(T(`${g.name} als Favorit merken`, `Mark ${g.name} as favourite`))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 17l-5.400 2.900 1.100-6.100L3.200 9.600l6.100-.8z"/></svg></button>`); b.onclick = () => b.setAttribute('aria-pressed', toggleFav(g)); return b; };
  const card = (g, cls = '') => {
    const m = medal(g), e = h(`<article class="gc ${cls}" data-zone="${zoneId(g)}" data-id="${g.id}"><a href="#${g.id}"><span class="gp">${poster(g)}${tagOf(g)}</span><span class="gt"><strong>${esc(g.name)}</strong><small>${esc(g.desc)}</small></span><span class="gr"><span>${recLine(g)}</span>${g.par ? `<span class="gm" title="${MEDALS[m]}">${medalSvg(m)}<span class="vh">${MEDALS[m]}</span></span>` : ''}</span></a></article>`);
    e.append(favBtn(g)); return e;
  };
  // Karten in Reihen, die immer aufgehen: jede Reihe hat ihre eigene Teilung, die erste ist die größte.
  const rows = (n, c) => {
    if (n <= c) return [n]; if (c < 3) { const o = []; let l = n; if (c > 1 && (n % 2 || n > 7)) { o.push(1); l--; } while (l > 0) { const k = l > 1 && l !== 7 ? c : 1; o.push(k); l -= k; } return o; } const p = [c - (c > 3 ? 2 : 1), c, c - 1], o = []; let left = n;
    for (let i = 0; left; i++) { const k = Math.min(p[i % p.length], left); o.push(k); left -= k; }
    if (c > 2 && o[o.length - 1] === 1) { const v = o.length - 2; if (o[v] < c) { o[v]++; o.pop(); } else { o[v]--; o[v + 1]++; } } return o;
  };
  let breite = 0; // zuletzt gemessene Breite: Karten stehen gleich richtig, statt nach dem ersten Layout umzuspringen
  const reihen = cards => {
    const x = h('<div class="gg"></div>'); let was = 0; x.append(...cards);
    const lay = () => setz(x.clientWidth), setz = w => { const c = w < 280 ? 1 : w < 640 ? 2 : w < 860 ? 3 : w < 1120 ? 4 : 5; if (!w || c === was) return; was = c; breite = w; let i = 0; for (const k of rows(cards.length, c)) for (let j = 0; j < k; j++) { const e = cards[i++]; e.style.setProperty('--k', k); e.classList.toggle('gross', k < Math.min(c, 4) && c > 1); e.classList.toggle('breit', k === 2 && w > 860); e.classList.toggle('allein', cards.length === 1 && c > 2); } };
    setz(breite); new ResizeObserver(lay).observe(x); return x;
  };
  const row = (g, sub) => h(`<a class="gl" href="#${g.id}" data-zone="${zoneId(g)}"><span class="gi"><svg viewBox="0 0 48 48" aria-hidden="true">${g.icon}</svg></span><span class="gn"><strong>${esc(g.name)}</strong><small>${sub}</small></span>${g.par ? medalSvg(medal(g)) : ''}</a>`);

  /* ---------- Suche ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  const hit = (g, q) => {
    if (!q) return 0; const n = norm(g.name), key = norm(g.key || '');
    if (q.length === 1 && key === q) return 0; if (n.startsWith(q)) return 1; if (n.split(/[\s-]+/).some(w => w.startsWith(q))) return 2;
    if (q.length < 2) return -1; if (n.includes(q)) return 3;
    if (norm([g.id, g.desc, zoneOf(g).name, ...(g.tags || [])].join(' ')).includes(q)) return 4;
    if (q.length > 2) { let i = 0; for (const c of n) if (c === q[i]) i++; if (i === q.length) return 5; } return -1;
  };
  const search = (text, pool = games) => { const q = norm(text).trim(); return pool.map((g, i) => ({ g, i, s: hit(g, q) })).filter(x => x.s >= 0).sort((a, b) => a.s - b.s || lastPlayed(b.g) - lastPlayed(a.g) || a.i - b.i).map(x => x.g); };

  // Schnellstart: Buchstabe tippen, Treffer sehen, Enter startet.
  let dlg = null;
  const finder = (text = '') => {
    if (dlg) return; const before = document.activeElement; let list = [], at = 0;
    const d = dlg = h(`<dialog class="finder" aria-label="${T('Spiel suchen', 'Find a game')}"><div class="fi">${ico('search')}<input type="text" id="finder" role="combobox" aria-expanded="true" aria-controls="ftreffer" aria-label="${T('Spiel suchen', 'Find a game')}" placeholder="${T('Name tippen', 'Type a name')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" type="button">${T('Schließen', 'Close')}</button></div><div class="fl" id="ftreffer" role="listbox" aria-label="${T('Treffer', 'Results')}"></div><p class="desk"><kbd>Enter</kbd> ${T('spielen', 'play')} <kbd>↑</kbd> <kbd>↓</kbd> ${T('wählen', 'choose')} <kbd>Esc</kbd> ${T('schließen', 'close')}</p><i class="modal" hidden></i></dialog>`), inp = $('input', d), fl = $('.fl', d);
    const mark = () => { [...fl.children].forEach((c, i) => c.setAttribute('aria-selected', i === at)); const c = fl.children[at]; inp.setAttribute('aria-activedescendant', c && c.id || ''); if (c) c.scrollIntoView({ block: 'nearest' }); };
    const draw = () => {
      list = inp.value.trim() ? search(inp.value) : [...new Set([...recent().slice(0, 5), ...games])]; list = list.slice(0, 12); at = 0;
      fl.replaceChildren(...list.map((g, i) => { const e = row(g, `${esc(zoneOf(g).name)}${CK.plays(g) && g.par ? `, ${esc(bestText(g))}` : ''}`); e.id = 'ft' + i; e.setAttribute('role', 'option'); e.tabIndex = -1; e.onclick = ev => { ev.preventDefault(); run(g); }; return e; }));
      if (!list.length) fl.replaceChildren(h(`<p class="leer">${T('Kein Spiel heißt so. Lösch ein paar Buchstaben.', 'No game matches. Delete a few letters.')}</p>`)); mark();
    };
    const close = () => { if (dlg !== d) return; dlg = null; removeEventListener('hashchange', close); d.close(); d.remove(); if (before && before.isConnected) before.focus({ preventScroll: true }); };
    const run = g => { CK.sound('click'); close(); CK.go(g.id); };
    d.addEventListener('keydown', e => {
      e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); return close(); }
      if (e.repeat && (e.key.length === 1 || e.key === 'Enter')) return e.preventDefault(); // gehaltene Taste zählt einmal
      if (e.target !== inp) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.length) { at = (at + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length; mark(); } }
      else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (list[at]) run(list[at]); }
    });
    d.addEventListener('cancel', e => { e.preventDefault(); close(); }); d.addEventListener('pointerdown', e => { if (e.target === d) close(); });
    $('button', d).onclick = close; inp.oninput = draw; addEventListener('hashchange', close);
    document.body.append(d); inp.value = text; draw(); d.showModal(); inp.focus(); inp.setSelectionRange(text.length, text.length);
  };
  CK.pages.onkey = e => {
    if (dlg || document.querySelector('dialog[open]')) return; const id = location.hash.slice(1) || 'start', on = !CK.pages[id] || id === 'start' || id === 'spiele' || ZONES.some(z => z.page === id), slash = e.key === '/';
    if (!slash && !(on && /^[\p{L}\p{N}]$/u.test(e.key))) return; e.preventDefault();
    const s = id === 'spiele' && $('#suche'); if (s) { s.focus(); if (!slash) { s.value += e.key; s.dispatchEvent(new Event('input')); } } else finder(slash ? '' : e.key);
  };

  /* ---------- Startseite ---------- */
  const scene = (o, big) => { try { const s = CK.art && CK.art.scene && CK.art.scene(o); if (s) return s; } catch (e) { console.warn(e); } return h(`<div class="noscene${big ? ' big' : ''}"></div>`); };
  const playBtn = (g, text) => { const b = h(`<button class="btn go">${ico('play')}<span>${text}</span></button>`); b.onclick = () => CK.go(g.id); return b; };
  const diceBtn = (text, pool) => { const b = h(`<button class="btn dice">${ico('dice')}<span>${text}</span></button>`); b.onclick = () => { if (b.disabled) return; b.disabled = true; b.classList.add('roll'); CK.sound('click'); const here = location.hash; setTimeout(() => { if (b.isConnected && location.hash === here) CK.go(randomGame(pool).id); }, 380); }; return b; };
  const feature = (g, label) => {
    const m = medal(g), nx = nextText(g), e = h(`<article class="feat" data-zone="${zoneId(g)}"><div class="fp">${poster(g)}</div><div class="ft"><p>${label}</p><h2>${esc(g.name)}</h2><p>${esc(g.desc)}</p>${CK.plays(g) && g.par ? `<p class="fr">${medalSvg(m)}<span>${T('Rekord', 'Best')} <b>${esc(bestText(g))}</b>${nx ? `<br>${esc(nx)}` : ''}</span></p>` : ''}<div class="acts"></div></div></article>`);
    $('.acts', e).append(playBtn(g, T('Spielen', 'Play'))); return e;
  };
  const rankBand = () => {
    const l = CK.level(); let r = null; try { r = CK.rank && CK.rank(); } catch { }
    const em = i => { try { return CK.art && CK.art.emblem ? CK.art.emblem(i) : ''; } catch { return ''; } };
    return h(`<a class="rankband" href="#profil"><span class="em">${r ? em(r.i) : ''}</span><span class="rt"><b>${r ? esc(r.name) : `Level ${l.l}`}</b><span>${r ? `Level ${l.l}, ` : ''}${T(`noch ${num(l.need - l.have)} Hitze bis Level ${l.l + 1}`, `${num(l.need - l.have)} Heat to level ${l.l + 1}`)}</span><span class="bar"><i style="width:${l.have / l.need * 100}%"></i></span></span></a>`);
  };
  const oldTasks = () => { const e = h(`<div class="panel aufg"><h2>${T('Aufgaben für heute', 'Tasks for today')}</h2><div class="a3"></div></div>`); $('.a3', e).append(...CK.tasks().map(t => h(`<a class="gl" href="#${t.id || 'spiele'}"><span class="gn"><strong>${esc(CK.taskText(t))}</strong><small>${CK.taskDone(t) ? T('Geschafft', 'Done') : `${num(t.n)} ${T('von', 'of')} ${num(t.goal)}`}</small><span class="bar"><i style="width:${Math.min(100, t.n / t.goal * 100)}%"></i></span></span></a>`))); return e; };

  const schicht = (el, ort, art) => { try { ort.before(CK.art.schicht(art)); } catch (e) { console.warn(e); } };
  let gesehen = false; // die Kamerafahrt gibt es einmal je Besuch
  CK.pages.start = () => {
    const rec = recent(), first = !rec.length, top = rec[0] || byId.tipptest || games[0], el = h(`<section class="home"><div class="hero"><h1>Overheat</h1><div class="acts"></div></div><p class="hint">${first ? T(`${games.length} Spiele in vier Gebieten.`, `${games.length} games in four areas.`) + ' ' : ''}<span class="maus">${T('Klick ein Gebiet der Insel an oder tipp einfach den Namen eines Spiels.', 'Click an area of the island or just start typing the name of a game.')}</span><span class="hand">${T('Tipp auf ein Gebiet der Insel.', 'Tap an area of the island.')}</span></p><div class="weiter"></div><div class="blocks"></div><div class="neues"></div></section>`);
    const insel = scene({ mode: 'home' }, true); if (!gesehen && !(CK.calm && CK.calm())) insel.classList.add('auftakt'); gesehen = true; $('.hero', el).prepend(insel);
    const find = h(`<button class="btn">${ico('search')}<span>${T('Suchen', 'Search')}</span></button>`); find.onclick = () => finder();
    $('.hero .acts', el).append(playBtn(top, first ? T('Erste Runde', 'First round') : T('Weiterspielen', 'Keep playing')), diceBtn(T('Zufall', 'Random')), find);

    const side = first ? ['cps', 'reaktion', 'sequenz'].map(i => byId[i]).filter(Boolean) : rec.slice(1, 4);
    if (!first && side.length < 3) side.push(...games.filter(g => g !== top && !side.includes(g) && g.par && !CK.plays(g)).slice(0, 3 - side.length));
    const s = h(`<div class="side"><h2>${first ? T('Oder etwas Kurzes', 'Or something short') : side.every(lastPlayed) ? T('Zuletzt gespielt', 'Recently played') : side.some(lastPlayed) ? T('Zuletzt gespielt und neu für dich', 'Recent and new to you') : T('Probier auch', 'Try these')}</h2></div>`);
    s.append(...side.map(g => row(g, first || !lastPlayed(g) ? esc(g.desc) : `${ago(lastPlayed(g))}${g.par ? `, ${T('Rekord', 'best')} ${esc(bestText(g))}` : ''}`)));
    $('.weiter', el).append(feature(top, first ? T('Gut für den Anfang', 'A good first game') : ago(lastPlayed(top))), s);

    const blocks = []; for (const b of [...(CK.homeBlocks || [])].sort((a, b) => (a.order || 0) - (b.order || 0))) try { const x = b.el(); if (x) blocks.push(x); } catch (e) { console.error(e); }
    blocks.push(oldTasks()); const bx = $('.blocks', el); bx.append(rankBand(), ...blocks);
    // Zwölf Spalten; was in einer Reihe übrig bleibt, bekommt der letzte Block der Reihe.
    let sum = 0, prev = null; const span = (b, n) => { b.style.setProperty('--s', n); }; for (const b of blocks) { const n = +b.dataset.span || 6; if (sum + n > 12) { span(prev, +prev.style.getPropertyValue('--s') + 12 - sum); sum = 0; } span(b, n); sum += n; prev = b; } if (sum < 12) span(prev, +prev.style.getPropertyValue('--s') + 12 - sum);
    const neu = games.filter(g => g.isNew).slice(-8).sort((a, b) => !!CK.plays(a) - !!CK.plays(b)); // die zuletzt eingebundenen sind die neuesten
    if (neu.length) { const n = h(`<div><div class="kopf"><h2>${T('Neu auf der Insel', 'New on the island')}</h2><a class="btn" href="#spiele">${T(`Alle ${games.length} Spiele`, `All ${games.length} games`)}</a></div><div class="regal" tabindex="0" role="group" aria-label="${T('Neue Spiele', 'New games')}"></div></div>`); $('.regal', n).append(...neu.map(g => card(g))); $('.neues', el).append(...n.childNodes); }
    else $('.neues', el).append(h(`<a class="btn go" href="#spiele">${T(`Alle ${games.length} Spiele`, `All ${games.length} games`)}</a>`));
    if (CK.art && CK.art.sicht) [...bx.children].forEach(CK.art.sicht); // Figuren in Blöcken ruhen außerhalb des Bildes
    schicht(el, $('.blocks', el), 'riff'); schicht(el, $('.neues', el), 'stollen');
    return el;
  };

  /* ---------- Bibliothek ---------- */
  const lib = { q: '', zone: '', f: {}, sort: 'zone' }; // bleibt beim Zurückgehen erhalten
  const FILTER = [['neu', T('Neu', 'New'), g => g.isNew], ['kurz', T('Unter 40 Sekunden', 'Under 40 seconds'), g => g.quick], ['fav', T('Favoriten', 'Favourites'), isFav], ['nie', T('Noch nie gespielt', 'Never played'), g => !lastPlayed(g) && !CK.plays(g)]];
  const SORT = [['zone', T('Gebiet', 'Area')], ['name', 'A–Z'], ['zuletzt', T('Zuletzt gespielt', 'Last played')], ['oft', T('Meistgespielt', 'Most played')], ['medaille', T('Beste Medaille', 'Best medal')], ['offen', T('Medaille fehlt', 'Medal missing')]];
  CK.pages.spiele = () => {
    const el = h(`<section class="page lib"><div class="kopf"><h1>${T('Spiele', 'Games')}</h1><p class="mute" id="anzahl" role="status"></p></div><div class="werkz"><label class="such">${ico('search')}<input id="suche" type="search" placeholder="${T('Spiel suchen', 'Find a game')}" aria-label="${T('Spiel suchen', 'Find a game')}" autocomplete="off" spellcheck="false"><kbd class="desk">/</kbd></label><label class="sort"><span>${T('Sortieren', 'Sort')}</span><select class="txt">${SORT.map(([i, n]) => `<option value="${i}"${lib.sort === i ? ' selected' : ''}>${n}</option>`).join('')}</select></label><div class="zf" role="group" aria-label="${T('Gebiet', 'Area')}">${[{ id: '', name: T('Ganze Insel', 'Whole island') }, ...ZONES].map(z => `<button class="chip" data-z="${z.id}"${z.id ? ` data-zone="${z.id}"` : ''} aria-pressed="${lib.zone === z.id}">${z.name}</button>`).join('')}</div><div class="ff" role="group" aria-label="${T('Filter', 'Filters')}">${FILTER.map(([i, n]) => `<button class="chip" data-f="${i}" aria-pressed="${!!lib.f[i]}">${n}</button>`).join('')}</div></div><div class="erg"></div></section>`), inp = $('#suche', el), out = $('.erg', el);
    inp.value = lib.q;
    const draw = () => {
      let l = games.filter(g => (!lib.zone || zoneId(g) === lib.zone) && FILTER.every(([i, , f]) => !lib.f[i] || f(g))); if (lib.q.trim()) l = search(lib.q, l);
      const by = { name: (a, b) => a.name.localeCompare(b.name, CK.locale), zuletzt: (a, b) => lastPlayed(b) - lastPlayed(a), oft: (a, b) => CK.plays(b) - CK.plays(a), medaille: (a, b) => CK.bestRatio(b) - CK.bestRatio(a), offen: (a, b) => !!b.par - !!a.par || medal(a) - medal(b) || CK.bestRatio(b) - CK.bestRatio(a) }[lib.sort]; if (by && !lib.q.trim()) l.sort(by);
      $('#anzahl', el).textContent = l.length === games.length ? T(`${l.length} Spiele`, `${l.length} games`) : T(`${l.length} von ${games.length}`, `${l.length} of ${games.length}`);
      if (!l.length) { const nurFav = lib.f.fav && !Object.keys(data('fav')).length, e = h(`<div class="nix"><h2>${nurFav ? T('Noch keine Favoriten', 'No favourites yet') : T('Hier passt kein Spiel', 'No game fits')}</h2><p class="mute">${nurFav ? T('Drück auf den Stern an einem Spiel, dann findest du es hier wieder.', 'Press the star on a game to find it here again.') : T('Nimm einen Filter weg oder such nach etwas anderem.', 'Remove a filter or search for something else.')}</p><button class="btn go">${T('Alle Spiele zeigen', 'Show all games')}</button></div>`); $('button', e).onclick = () => { lib.q = inp.value = ''; lib.zone = ''; lib.f = {}; press(); draw(); inp.focus(); }; return out.replaceChildren(e); }
      const grid = a => reihen(a.map(g => card(g)));
      if (lib.sort !== 'zone' || lib.q.trim()) return out.replaceChildren(grid(l));
      out.replaceChildren(...ZONES.map(z => { const a = l.filter(g => zoneId(g) === z.id); if (!a.length) return null; const fresh = a.filter(g => g.par).sort((x, y) => CK.plays(y) - CK.plays(x))[0]; if (fresh) a.unshift(...a.splice(a.indexOf(fresh), 1)); const m = a.filter(g => medal(g)).length, s = h(`<section class="zs" data-zone="${z.id}"><a class="zk" href="#${z.page}"><h2>${z.name}</h2><span>${m ? T(`${m} von ${a.filter(g => g.par).length} Medaillen`, `${m} of ${a.filter(g => g.par).length} medals`) : T(`${a.length} Spiele`, `${a.length} ${a.length === 1 ? 'game' : 'games'}`)}</span></a></section>`); s.append(grid(a)); return s; }).filter(Boolean));
    };
    const press = () => { el.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === lib.zone)); el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', !!lib.f[b.dataset.f])); };
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { lib.zone = b.dataset.z; press(); draw(); });
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { lib.f[b.dataset.f] = !lib.f[b.dataset.f]; press(); draw(); });
    $('select', el).onchange = e => { lib.sort = e.target.value; draw(); };
    inp.oninput = () => { lib.q = inp.value; draw(); };
    inp.onkeydown = e => { if (e.repeat && e.key.length === 1) e.preventDefault(); else if (e.key === 'Enter' && !e.repeat && !e.isComposing && inp.value.trim()) { const a = $('.gc a', out); if (a) { e.preventDefault(); CK.go(a.getAttribute('href').slice(1)); } } else if (e.key === 'Escape' && inp.value) { e.preventDefault(); e.stopPropagation(); lib.q = inp.value = ''; draw(); } };
    draw(); return el;
  };

  /* ---------- Gebiete ---------- */
  for (const z of ZONES) CK.pages[z.page] = () => {
    const l = inZone(z.id), par = l.filter(g => g.par), got = par.filter(g => medal(g)).length, i = ZONES.indexOf(z), a = ZONES[(i + 3) % 4], b = ZONES[(i + 1) % 4];
    const played = par.filter(g => CK.plays(g) && medal(g) < 4).sort((x, y) => { const d = g => { const m = medal(g); return (CUT[m + 1] - CK.bestRatio(g)) / CUT[m + 1]; }; return d(x) - d(y); }), top = played[0] || par.find(g => !CK.plays(g)) || l[0];
    const el = h(`<section class="page gebiet" data-zone="${z.id}"><div class="gkopf"><div class="gkt"><h1>${z.name}</h1><p>${z.what}</p></div></div><div class="gtop"><div class="mreihe"><h2>${got ? T(`${got} von ${par.length} Medaillen`, `${got} of ${par.length} medals`) : T('Noch keine Medaille', 'No medals yet')}</h2><div class="mm">${par.map(g => `<a href="#${g.id}" title="${esc(g.name)}: ${MEDALS[medal(g)]}" aria-label="${esc(g.name)}: ${MEDALS[medal(g)]}">${medalSvg(medal(g))}</a>`).join('')}</div><p class="mute">${T('Bronze gibt es ab der Hälfte des Richtwerts, Gold beim Richtwert, Obsidian ein gutes Stück darüber.', 'Bronze starts at half the target, gold is the target, obsidian is well beyond it.')}</p><div class="acts"></div></div></div><div class="alle"></div><div role="navigation" class="nachbar" aria-label="${T('Nachbargebiete', 'Neighbouring areas')}"><a href="#${a.page}" data-zone="${a.id}">${ico('back')}<span>${a.name}</span></a><a href="#${b.page}" data-zone="${b.id}"><span>${b.name}</span>${ico('back')}</a></div></section>`);
    $('.gkopf', el).prepend(scene({ mode: 'strip', zone: z.id }));
    if (top) $('.gtop', el).prepend(feature(top, played[0] ? T('Hier fehlt am wenigsten zur nächsten Medaille', 'Closest to your next medal') : T('Hier warst du noch nicht', 'You have not played this yet')));
    if (par.length) $('.mreihe .acts', el).append(diceBtn(T('Zufälliges Spiel von hier', 'Random game from here'), par));
    const rest = l.filter(g => g !== top).map(g => card(g)); if (rest.length) $('.alle', el).append(reihen(rest)); return el;
  };

  Object.assign(CK, { ZONES, zoneOf, zoneId, MEDALS, medal, medalOf, medalSvg, lastPlayed, recentGames: recent, finder, isFav, toggleFav, gamePoster: poster, gameCard: card, gameRow: row, gameFeature: feature, bestOf, nextMedal, variantName, randomGame, ago });

  CK.css(`
:where([data-zone=type]){--zone:var(--type,#35c4b5);--zonei:var(--typei,#06302f)}:where([data-zone=click]){--zone:var(--click,#ff6a3d);--zonei:var(--clicki,#35100a)}:where([data-zone=reflex]){--zone:var(--reflex,#58b84a);--zonei:var(--reflexi,#0c2a10)}:where([data-zone=mind]){--zone:var(--mind,#ffc43d);--zonei:var(--mindi,#38260a)}
/* Blöcke anderer Dateien bringen Überschriften in Flächen mit */
.page .panel h2:first-child,.page .panel>:first-child>h2{margin-top:0}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.medal{width:34px;height:38px;flex:none;display:block}.medal.leer{color:var(--mute);opacity:.6}
.btn>svg,.fi>svg,.such>svg{width:22px;height:22px;flex:none}
a.btn,.home .btn,.gebiet .btn,.feat .btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;text-decoration:none}
.kopf{display:flex;align-items:baseline;justify-content:space-between;gap:8px 20px;flex-wrap:wrap}
/* Bild */
.pic{display:block;width:100%;height:100%;background:var(--zone)}
.pic .sun{fill:color-mix(in srgb,var(--zone),#fff 42%)}.pic .l1{fill:color-mix(in srgb,var(--zone),var(--rock,#2a1526) 32%)}.pic .l2{fill:color-mix(in srgb,var(--zone),var(--rock,#2a1526) 62%)}
.pic .ic svg{overflow:visible}.breit .pic .ic g{transform:scale(.62);transform-origin:24px 24px}.pic .ic g{fill:none;stroke-linecap:round;stroke-linejoin:round}.pic .ic0{stroke:#2a1322;color:#2a1322;stroke-width:9}.pic .ic1{stroke:#fff6e6;color:#fff6e6;stroke-width:3.400}
.pic .ic,.pic .l1,.pic .l2,.pic .sun{transition:transform .35s cubic-bezier(.2,1.6,.4,1);transform-origin:80px 60px}
@media(hover:hover){:is(.gc,.feat):hover .ic{transform:translateY(-5px) rotate(-5deg) scale(1.1)}:is(.gc,.feat):hover .l1{transform:translateX(-4px)}:is(.gc,.feat):hover .l2{transform:translateY(4px)}:is(.gc,.feat):hover .sun{transform:translateY(-7px)}}
:is(.gc,.feat):focus-within .ic{transform:translateY(-5px) scale(1.08)}
/* Karte */
.gg{--g:18px;display:flex;flex-wrap:wrap;gap:var(--g)}.gg>.gc{flex:0 0 calc((100% - (var(--k,4) - 1)*var(--g))/var(--k,4) - .1px)}.gg .gp{aspect-ratio:auto;height:150px}.gg .gross .gp{height:210px}.gg .gross .gt strong{font-size:22px}.gg>.allein{flex-basis:min(100%,420px)}
.gc{position:relative;border-radius:20px;background:var(--case);box-shadow:0 6px 0 var(--deep);transition:transform .12s}
.gc:active{transform:translateY(4px)}
.gc>a{display:flex;flex-direction:column;height:100%;text-decoration:none;border-radius:20px;overflow:hidden}
.gp{position:relative;display:block;aspect-ratio:16/10;overflow:hidden;flex:none}
.gt{padding:12px 14px 0;flex:1}.gt strong{display:block;font:400 17px/1.2 var(--display,var(--ui));overflow-wrap:anywhere}.gt small{display:block;font-size:14px;color:var(--mute);margin-top:3px;line-height:1.35}
.gr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 14px 12px;font-size:14px;color:var(--mute);min-height:52px}.gr b{color:var(--ink);font-size:16px}
.neu{position:absolute;left:10px;top:10px;background:var(--c1);color:var(--c1i);font-weight:700;font-size:13px;border-radius:8px;padding:2px 9px;transform:rotate(-4deg)}
.fav{position:absolute;right:6px;top:6px;width:44px;height:44px;border:0;background:none;display:grid;place-items:center;border-radius:14px}
.fav svg{width:28px;height:28px;fill:#2a1322;fill-opacity:.35;stroke:#fff6e6;stroke-width:2;stroke-linejoin:round;transition:transform .2s cubic-bezier(.2,2,.4,1)}.fav:hover svg{transform:scale(1.15)}.fav[aria-pressed=true] svg{fill:#ffd23f;fill-opacity:1;stroke:#2a1322;transform:rotate(-8deg) scale(1.1)}

/* Zeile */
.gl{display:flex;align-items:center;gap:14px;text-decoration:none;padding:8px 10px;border-radius:16px;min-height:60px}.gl:hover,.gl[aria-selected=true]{background:var(--deep)}
.gi{flex:none;width:52px;height:52px;border-radius:15px;background:var(--zone,var(--c2));color:var(--zonei,var(--c2i));display:grid;place-items:center;box-shadow:inset 0 -5px 0 color-mix(in srgb,var(--zone,var(--c2)),#000 24%)}.gi svg{width:32px;height:32px;margin-top:-4px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.gn{flex:1}.gn strong{display:block;font-weight:600;line-height:1.25}.gn small{display:block;font-size:14px;color:var(--mute);line-height:1.35}.gn .bar{display:block;margin-top:6px}
/* Aufmacher */
.feat{display:grid;grid-template-columns:minmax(0,1.150fr) minmax(0,1fr);background:var(--zone);color:var(--zonei);border-radius:28px;overflow:hidden;box-shadow:0 8px 0 color-mix(in srgb,var(--zone),#000 34%);min-height:300px}
.feat .fp{position:relative;clip-path:ellipse(100% 125% at 0 50%)}.feat .pic{position:absolute;inset:0}
.feat .ft{padding:28px 28px 30px;display:flex;flex-direction:column;justify-content:center;gap:8px;background:var(--zone)}.feat h2{font:400 clamp(26px,3.200vw,38px)/1.08 var(--display,var(--ui));margin:0;overflow-wrap:anywhere;hyphens:auto}
.fr{display:flex;align-items:center;gap:12px;line-height:1.35}.fr b{font-size:20px}.feat .acts{margin-top:8px}
.feat .btn.go{background:var(--zonei);color:var(--zone);box-shadow:inset 0 -5px 0 color-mix(in srgb,var(--zonei),#000 45%)}
/* Start */
.hero{position:relative;margin-inline:calc(50% - 50vw);overflow:hidden}.noscene{height:200px;background:linear-gradient(var(--sky1,#ff7d6b),var(--sky2,#ffb36b))}.noscene.big{height:560px}
.hero h1,.hero .acts{position:absolute;left:max(var(--pad,16px),calc(50vw - var(--wrap,1160px)/2))}.hero h1{top:clamp(14px,2.600vw,34px);font:400 clamp(38px,5.400vw,72px)/1 var(--display,var(--ui));pointer-events:none}.hero .acts{bottom:36px;right:var(--pad,16px);width:fit-content;margin:0}
.hint{margin-top:16px;font-weight:500;font-size:18px;line-height:1.4}
.weiter{display:grid;grid-template-columns:minmax(0,1.700fr) minmax(0,1fr);gap:28px;margin-top:22px;align-items:stretch}.side h2{margin:4px 10px 8px}
.blocks{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-auto-flow:dense;gap:24px}.blocks>*{grid-column:span var(--s,6)}.blocks>.rankband{grid-column:1/-1}
.rankband{display:flex;align-items:center;gap:20px;text-decoration:none;padding:8px 0}.rankband .em{flex:none;width:92px}.rankband .em svg{width:92px;height:92px;display:block}.rankband .em:empty{display:none}.rt{flex:1;display:grid;gap:4px}.rt b{font:400 24px/1.1 var(--display,var(--ui))}.rt>span{color:var(--mute)}.rt .bar{height:18px;margin-top:4px}
.neues{margin-top:26px}.home .schicht{margin-block:26px 0}.gebiet .scene.strip{height:clamp(170px,23vw,420px)}.scene.strip.kopfbild{height:clamp(104px,13vw,240px);--ab:.7}.scene.kopfbild[data-zone]{--ab:.95}.scene.kopfbild .bild{bottom:calc(max(0px,15cqw - 100cqh)*-1*var(--ab))}.regal{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x proximity;padding:16px 4px 20px;margin-inline:-4px;scrollbar-width:thin;scrollbar-color:var(--line) transparent}.regal .gc{flex:1 0 220px;scroll-snap-align:start}.regal .gc:nth-child(3n+1){flex:1.400 0 300px}.regal .gp{aspect-ratio:auto;height:160px}
.dice.roll svg{animation:roll .38s linear}@keyframes roll{to{transform:rotate(360deg) scale(1.1)}}
.a3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:6px 20px;margin:12px -10px 0}
.hand{display:none}@media(hover:none) and (pointer:coarse){.hand{display:inline}.maus{display:none}}
/* Bibliothek */
.werkz{display:flex;flex-wrap:wrap;gap:12px 14px;margin:16px 0 26px}.such{position:relative;flex:1 1 min(100%,max(300px,100% - 340px));display:flex;align-items:center;gap:10px;background:var(--deep);border:2px solid var(--line);border-radius:16px;padding:0 14px;min-height:54px}.such:focus-within{border-color:var(--acc)}.such input{flex:1;border:0;background:none;outline:0;min-height:50px;font-size:18px}
.sort{display:flex;align-items:center;gap:10px;color:var(--mute)}.sort select{min-height:54px;border-radius:16px;color:var(--ink)}.zf,.ff{display:flex;flex-wrap:wrap;gap:8px}.ff{margin-left:auto}
.werkz .chip{min-height:44px;cursor:pointer}.chip[data-zone][aria-pressed=true]{background:var(--zone);color:var(--zonei)}
.zs{margin-top:34px}.zk{display:flex;align-items:baseline;gap:6px 14px;flex-wrap:wrap;text-decoration:none;margin-bottom:14px;min-height:44px}.page .zk h2{font:400 clamp(24px,3vw,32px)/1.1 var(--display,var(--ui));margin:0;border-bottom:6px solid var(--zone)}.zk span{color:var(--mute)}.zk:hover h2{border-color:var(--acc)}
.nix{padding:40px 0;display:grid;gap:12px;justify-items:start}.page .nix h2{margin:0}
/* Gebiet */
.page.gebiet .gkopf{position:relative;margin-inline:calc(50% - 50vw);overflow:hidden}.gkt{padding:18px max(var(--pad,16px),calc(50vw - var(--wrap,1160px)/2)) 20px;}.gkt h1{font:400 clamp(32px,5vw,56px)/1.05 var(--display,var(--ui));margin:0}.gkt p{margin-top:8px;max-width:60ch;font-weight:500}
.gtop{display:grid;grid-template-columns:minmax(0,1.700fr) minmax(0,1fr);gap:32px;margin:30px 0 36px;align-items:center}.page .mreihe h2{margin:0 0 12px}.mm{display:flex;flex-wrap:wrap;margin:0 -5px 10px}.mm a{padding:4px 5px;border-radius:10px;min-width:44px;display:grid;place-items:center}.mm a:hover svg{transform:translateY(-3px)}.mreihe .acts{margin-top:14px}
.nachbar{display:flex;justify-content:space-between;gap:12px;margin:44px 0 10px;width:auto}.nachbar a{display:flex;align-items:center;gap:10px;background:var(--zone);color:var(--zonei);border-radius:18px;padding:14px 20px;min-height:56px;font:400 18px/1.15 var(--display,var(--ui));text-decoration:none;flex:0 1 auto}.nachbar a:hover{background:var(--zone);color:var(--zonei);filter:brightness(1.06)}.nachbar svg{width:22px;height:22px;flex:none}.nachbar a:last-child svg{transform:scaleX(-1)}
/* Schnellstart */
.finder{width:min(620px,calc(100vw - 24px));max-width:none;max-height:min(680px,86dvh);margin:9vh auto auto;border:0;border-radius:26px;padding:0;background:var(--case);color:var(--ink);box-shadow:0 10px 0 var(--deep),0 40px 90px #0009;overflow:hidden}.finder[open]{display:flex;flex-direction:column}.finder::backdrop{background:#1a0c18b8}
.fi{display:flex;align-items:center;gap:12px;padding:14px 14px 14px 20px;border-bottom:3px solid var(--deep)}.fi input{flex:1;border:0;background:none;outline:0;font:400 26px/1.2 var(--display,var(--ui));min-height:48px}.fl{overflow:auto;padding:10px;display:grid;gap:2px;overscroll-behavior:contain}.fl .leer{padding:20px 12px;color:var(--mute)}.finder>p{padding:10px 20px 14px;color:var(--mute);font-size:14px}
@media(max-width:860px){.weiter,.gtop{grid-template-columns:minmax(0,1fr)}.blocks>*{grid-column:1/-1}}
@media(max-width:620px){.gg{--g:12px}.gg .gp{height:112px}.gg .gross .gp{height:180px}.hero h1{clip-path:inset(50%);height:1px;overflow:hidden}.hero .acts{position:relative;left:0;right:0;bottom:0;padding:0 var(--pad,16px);margin-top:-30px;gap:8px;width:auto;flex-wrap:nowrap}.hero .btn{min-height:50px;padding-inline:14px;font-size:16px}.hero .btn.go{flex:1 1 auto}.hero .btn:last-child span{position:absolute;clip-path:inset(50%)}.hint{font-size:16px;margin-top:14px}.gt{padding:10px 11px 0}.gt strong{font-size:15px}.gt small{font-size:13px}.gr{padding:4px 11px 10px;font-size:13px}.gr b{font-size:14px}.gc .medal{width:28px;height:32px}.feat{grid-template-columns:minmax(0,1fr)}.feat .fp{height:190px;clip-path:ellipse(125% 100% at 50% 0)}.feat .ft{padding:20px}.nachbar a{padding:12px 14px;font-size:15px}.finder{margin-top:12px}.fi input{font-size:20px}.zf,.ff{flex:1 1 100%;flex-wrap:nowrap;margin-left:0;overflow-x:auto;margin-inline:calc(var(--pad,16px)*-1);padding:2px var(--pad,16px);scrollbar-width:none}.zf .chip,.ff .chip{flex:none}.regal .gc{flex-basis:190px}.regal .gc:nth-child(3n+1){flex-basis:240px}.sort{flex:1}.sort select{flex:1}}
@media(max-width:360px){.gg .gt strong{font-size:14px;hyphens:auto;overflow-wrap:break-word}.gg .gross .gt strong{font-size:19px}.hero .dice span{position:absolute;clip-path:inset(50%)}}
@media(prefers-reduced-motion:reduce){:is(.gc,.feat):is(:hover,:focus-within) :is(.ic,.l1,.l2,.sun),.fav svg{transform:none!important}}
`);
}
