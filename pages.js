/* Seiten, Teil 1: gemeinsame Helfer (Bereiche, Medaillen, Cover-Kacheln, Schnellstart), Spiele-Bibliothek als Cover-Wand, Bereichsseiten.
   Startseite: pages/start.js. Profil, Statistik, Erfolge, Rangliste: pages/ich.js. Optionen: pages/optionen.js. */
{
  const { T, $, esc, h, num, games, byId } = CK;
  const data = k => { const d = CK.S.data; return d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) ? d[k] : (d[k] = {}); };
  const ico = (n, alt = '') => { try { return CK.art && CK.art.icon && CK.art.icon(n) || alt; } catch { return alt; } };

  /* ---------- Bereiche ---------- */
  const ZONES = [
    { id: 'type', page: 'type-shore', name: T('Tippen', 'Typing'), what: T('Wörter, Texte und Tasten. Es zählt, wie schnell und sauber du schreibst.', 'Words, texts and keys. What counts is how fast and clean you type.') },
    { id: 'click', page: 'click-crater', name: T('Klicken', 'Clicking'), what: T('Maus, Finger und Leertaste. Es zählt, wie schnell und gleichmäßig du drückst.', 'Mouse, fingers and spacebar. What counts is how fast and steady you press.') },
    { id: 'reflex', page: 'reflex-jungle', name: T('Reflexe', 'Reflex'), what: T('Zielen, ausweichen, reagieren. Es zählt der richtige Moment.', 'Aim, dodge, react. What counts is timing.') },
    { id: 'mind', page: 'mind-temple', name: T('Denken', 'Mind'), what: T('Merken, suchen, kombinieren. Es zählt, was du behältst und erkennst.', 'Remember, search, combine. What counts is what you keep and spot.') }
  ];
  const ALT = { tippen: 'type', klicken: 'click', denken: 'mind' }, REFLEX = ['aim', 'reaktion', 'verfolgen'];
  const zoneId = g => ZONES.some(z => z.id === g.group) ? g.group : REFLEX.includes(g.id) ? 'reflex' : ALT[g.group] || 'mind';
  const zoneOf = g => ZONES.find(z => z.id === zoneId(g));
  const inZone = z => games.filter(g => zoneId(g) === z);

  /* ---------- Medaillen ---------- */
  const MEDALS = [T('Keine Medaille', 'No medal'), T('Bronze', 'Bronze'), T('Silber', 'Silver'), T('Gold', 'Gold'), T('Platin', 'Platinum')], CUT = [0, .5, .8, 1, 1.3];
  const medalOf = r => { let i = 0; while (i < 4 && r >= CUT[i + 1] - 1e-9) i++; return i; };
  const medal = g => g.par ? medalOf(CK.bestRatio(g)) : 0;
  // Vier Striche, gefüllt bis zur erreichten Stufe. Lesbar auch ohne Farbe.
  const medalSvg = i => `<svg class="medal${i ? '' : ' leer'}" viewBox="0 0 26 14" aria-hidden="true">${[0, 1, 2, 3].map(k => k < i ? `<rect x="${k * 7}" width="5" height="14" fill="${CK.heat ? CK.heat([.45, .62, .8, 1][k]) : 'currentColor'}"/>` : `<rect x="${k * 7 + .5}" y=".5" width="4" height="13" fill="none" stroke="var(--line)"/>`).join('')}</svg>`;
  const bestOf = g => { let b = null; for (const [v, r] of Object.entries(CK.S.games[g.id] || {})) { const q = CK.ratio(g, r.best, v); if (!b || q > b.ratio) b = { v, r, ratio: q }; } return b; };
  const bestText = g => { const b = bestOf(g); return b ? CK.fmt(g, b.r.best) : ''; };
  // Welcher Wert bringt die nächste Medaille?
  const nextMedal = g => {
    if (!g.par) return null; const b = bestOf(g), i = medalOf(b ? b.ratio : 0); if (i > 3) return null;
    const p = CK.parOf(g, b ? b.v : CK.variant(g, CK.optsOf(g))); if (!p) return null; let s = g.better === 'low' ? p / CUT[i + 1] : p * CUT[i + 1];
    if (Number.isInteger(p) && (p >= 10 || g.id === 'sequenz' || g.id === 'zahlen')) s = g.better === 'low' ? Math.floor(s) : Math.ceil(s - 1e-9);
    const text = CK.fmt(g, s); return /%$/.test(text) && s > 100 ? null : { i: i + 1, text }; // mehr als 100 % geht nicht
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

  /* ---------- Cover-Kacheln ---------- */
  const warm = g => Math.min(1, CK.bestRatio(g)); // eigener Bestwert auf der Hitzeskala
  const favBtn = g => { const b = h(`<button class="fav" type="button" aria-pressed="${isFav(g)}" aria-label="${esc(T(`${g.name} als Favorit merken`, `Mark ${g.name} as favourite`))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-4.500L7 20z"/></svg></button>`); b.onclick = () => b.setAttribute('aria-pressed', toggleFav(g)); return b; };
  // Zeile unter dem Namen: Rekord, sonst Bereich. ziel: zusätzlich der Wert für die nächste Medaille. extra: Text darüber (HTML).
  const info = (g, ziel, extra = '') => {
    const nx = ziel && g.par ? nextText(g) : '', w = g.par && CK.plays(g) ? `<i class="sp-wert">${esc(bestText(g))}</i>` : g.isNew ? T('Neu', 'New') : ziel ? g.par ? T('Noch kein Wert', 'No score yet') : T('Ohne Rekord', 'No records') : zoneOf(g).name;
    return `${extra}${w}${nx ? `<i class="sp-ziel">${esc(nx)}</i>` : ''}`;
  };
  const card = (g, { ziel, gross, label } = {}) => {
    const e = h(`<div class="sp-sz${gross ? ' sp-gross' : ''}" data-id="${g.id}" data-zone="${zoneId(g)}">${CK.kachel(g, { klasse: 'sp-k', info: info(g, ziel || gross, label ? `<i class="sp-label">${label}</i>` : '') })}${g.par && CK.plays(g) ? `<span class="sp-glut fl-${zoneId(g)}" aria-hidden="true"><i style="width:${(warm(g) * 100).toFixed(1)}%"></i></span>` : ''}</div>`);
    e.append(favBtn(g)); return e;
  };
  const row = (g, sub) => h(`<a class="gl fl-${zoneId(g)}" href="#${g.id}" data-zone="${zoneId(g)}">${CK.cover(g.id, 'sp-klein')}<span class="gn"><strong>${esc(g.name)}</strong><small>${sub}</small></span>${g.par ? medalSvg(medal(g)) : ''}</a>`);
  // Am nächsten an der nächsten Medaille; ohne Werte das erste ungespielte Spiel.
  const naechstes = l => {
    const par = l.filter(g => g.par), fehlt = g => { const m = medal(g); return (CUT[m + 1] - CK.bestRatio(g)) / CUT[m + 1]; }, nah = par.filter(g => CK.plays(g) && nextMedal(g)).sort((a, b) => fehlt(a) - fehlt(b))[0];
    if (nah) return [nah, T('Kurz vor dem nächsten Ziel', 'Close to the next goal')]; const g = par.find(x => !CK.plays(x)) || l[0]; return [g, g && CK.plays(g) ? T('Alles erreicht', 'All goals reached') : T('Noch nicht gespielt', 'Not played yet')];
  };
  // Pfeiltasten wandern durch die Wand: links und rechts der Reihe nach, hoch und runter in der Spalte.
  const wandern = (liste, leer) => liste.addEventListener('keydown', e => {
    const z = e.target.closest('.sp-sz,.sp-tor'), k = e.key; if (!z || !/^Arrow/.test(k) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); const all = [...liste.querySelectorAll('.sp-sz,.sp-tor')], at = all.indexOf(z); let to;
    if (k === 'ArrowLeft' || k === 'ArrowRight') to = all[at + (k === 'ArrowRight' ? 1 : -1)];
    else { const r = z.getBoundingClientRect(), ab = k === 'ArrowDown', q = all.map(x => [x, x.getBoundingClientRect()]).filter(([, o]) => ab ? o.top >= r.bottom - 2 : o.bottom <= r.top + 2); if (!q.length) { if (!ab && leer) leer.focus(); return; } const y = ab ? Math.min(...q.map(o => o[1].top)) : Math.max(...q.map(o => o[1].bottom)); to = q.filter(o => Math.abs((ab ? o[1].top : o[1].bottom) - y) < 4).sort((a, b) => Math.abs(a[1].left - r.left) - Math.abs(b[1].left - r.left))[0][0]; }
    if (to) { const a = to.matches('a') ? to : $('a', to); a.focus(); a.scrollIntoView({ block: 'nearest' }); }
  });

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
    if (dlg || document.querySelector('dialog[open]')) return; const id = location.hash.slice(1) || 'start', on = id === 'spiele' || ZONES.some(z => z.page === id), slash = e.key === '/';
    if (!slash && !(on && /^[\p{L}\p{N}]$/u.test(e.key))) return; e.preventDefault();
    const s = id === 'spiele' && $('#suche'); if (s) { s.focus(); s.scrollIntoView({ block: 'nearest' }); if (!slash) { s.value += e.key; s.dispatchEvent(new Event('input')); } } else finder(slash ? '' : e.key);
  };

  const zufall = (text, pool) => { const b = h(`<button class="btn ghost" type="button">${text}</button>`); b.onclick = () => { CK.sound('click'); CK.go(randomGame(pool()).id); }; return b; };
  CK.pages.start = () => CK.pages.spiele(); // pages/start.js setzt die richtige Startseite

  /* ---------- Bibliothek ---------- */
  const lib = { q: '', zone: '', f: {}, sort: 'zone' }; // bleibt beim Zurückgehen erhalten
  const FILTER = [['kurz', T('Unter 40 Sekunden', 'Under 40 seconds'), g => g.quick], ['neu', T('Neu', 'New'), g => g.isNew], ['nie', T('Nie gespielt', 'Never played'), g => !lastPlayed(g) && !CK.plays(g)], ['fav', T('Gemerkt', 'Saved'), isFav]];
  const SORT = [['zone', T('nach Bereich', 'by area')], ['name', 'A–Z'], ['offen', T('nächstes Ziel zuerst', 'closest goal first')], ['medaille', T('bester Wert zuerst', 'best score first')], ['zuletzt', T('zuletzt gespielt', 'last played')], ['oft', T('meistgespielt', 'most played')]];
  CK.pages.spiele = () => {
    const el = h(`<section class="page lib"><div class="sp-kopf"><h1>${T('Spiele', 'Games')}</h1><div class="sp-zf" role="group" aria-label="${T('Bereich', 'Area')}">${[{ id: '', name: T('Alle', 'All') }, ...ZONES].map(z => `<button class="sp-wahl${z.id ? ' fl-' + z.id : ''}" type="button" data-z="${z.id}">${z.name}</button>`).join('')}</div><label class="such">${ico('search')}<input id="suche" type="search" placeholder="${T(`${games.length} Spiele durchsuchen`, `Search ${games.length} games`)}" aria-label="${T('Spiel suchen', 'Find a game')}" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>
      <div class="sp-werkz"><div class="sp-ff" role="group" aria-label="${T('Filter', 'Filters')}">${FILTER.map(([i, n]) => `<button class="sp-wahl" type="button" data-f="${i}">${n}</button>`).join('')}</div><label class="sp-sort"><span class="vh">${T('Sortieren', 'Sort')}</span><select>${SORT.map(([i, n]) => `<option value="${i}"${lib.sort === i ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><p class="vh" id="anzahl" role="status"></p><div class="sp-aus"></div></section>`), inp = $('#suche', el), out = $('.sp-aus', el);
    inp.value = lib.q; let list = [];
    const draw = () => {
      const q = lib.q.trim(); let l = games.filter(g => (!lib.zone || zoneId(g) === lib.zone) && FILTER.every(([i, , f]) => !lib.f[i] || f(g))); const alle = l.length === games.length; if (q) l = search(lib.q, l);
      const rest = g => { const m = medal(g); return !nextMedal(g) ? 9 : CK.plays(g) ? (CUT[m + 1] - CK.bestRatio(g)) / CUT[m + 1] : 2; };
      const by = { name: (a, b) => a.name.localeCompare(b.name, CK.locale), zuletzt: (a, b) => lastPlayed(b) - lastPlayed(a), oft: (a, b) => CK.plays(b) - CK.plays(a), medaille: (a, b) => CK.bestRatio(b) - CK.bestRatio(a), offen: (a, b) => rest(a) - rest(b) }[lib.sort]; if (by && !q) l.sort(by);
      list = l; $('#anzahl', el).textContent = l.length === games.length ? T(`${l.length} Spiele`, `${l.length} games`) : T(`${l.length} von ${games.length} Spielen`, `${l.length} of ${games.length} games`);
      if (!l.length) { const nurFav = lib.f.fav && !Object.keys(data('fav')).length, e = h(`<div class="nix"><h2>${nurFav ? T('Noch nichts gemerkt', 'Nothing saved yet') : T('Kein Spiel passt', 'No game matches')}</h2><p class="mute">${nurFav ? T('Das Lesezeichen oben auf einem Cover merkt ein Spiel.', 'The bookmark at the top of a cover saves a game.') : T('Nimm einen Filter weg oder such nach etwas anderem.', 'Remove a filter or search for something else.')}</p><button class="btn go" type="button">${T('Alle Spiele zeigen', 'Show all games')}</button></div>`); $('button', e).onclick = () => { lib.q = inp.value = ''; lib.zone = ''; lib.f = {}; press(); draw(); inp.focus(); }; return out.replaceChildren(e); }
      const wand = h('<div class="kacheln sp-wand"></div>');
      if (q) wand.append(...l.map((g, i) => card(g, i ? {} : { label: T('Enter startet', 'Press Enter to play') })));
      else if (lib.sort !== 'zone' || lib.zone) wand.append(...l.map(g => card(g, { ziel: lib.sort === 'offen' })));
      else { // eine durchgehende Wand: vorn groß das nächste Ziel, jeder Bereich beginnt mit seiner eigenen Fläche
        const vorn = alle ? naechstes(l) : null; if (vorn) wand.append(card(vorn[0], { gross: true, label: vorn[1] }));
        for (const z of ZONES) { const a = l.filter(g => zoneId(g) === z.id); if (!a.length) continue; const n = a.filter(g => CK.plays(g)).length; wand.append(h(`<a class="sp-tor fl-${z.id}" href="#${z.page}"><h2>${z.name}</h2><span>${n ? T(`${n} von ${a.length} gespielt`, `${n} of ${a.length} played`) : T(`${a.length} ${a.length === 1 ? 'Spiel' : 'Spiele'}`, `${a.length} ${a.length === 1 ? 'game' : 'games'}`)}</span></a>`), ...a.filter(g => !vorn || g !== vorn[0]).map(g => card(g))); }
      }
      out.replaceChildren(wand);
    };
    const press = () => { el.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === lib.zone)); el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', !!lib.f[b.dataset.f])); };
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { lib.zone = b.dataset.z; press(); draw(); });
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { lib.f[b.dataset.f] = !lib.f[b.dataset.f]; press(); draw(); });
    $('select', el).onchange = e => { lib.sort = e.target.value; draw(); };
    inp.oninput = () => { lib.q = inp.value; draw(); };
    inp.onkeydown = e => { if (e.repeat && e.key.length === 1) e.preventDefault(); else if (e.key === 'Enter' && !e.repeat && !e.isComposing && inp.value.trim()) { if (list[0]) { e.preventDefault(); CK.go(list[0].id); } } else if (e.key === 'ArrowDown') { const a = $('.sp-sz a', out); if (a) { e.preventDefault(); a.focus(); } } else if (e.key === 'Escape' && inp.value) { e.preventDefault(); e.stopPropagation(); lib.q = inp.value = ''; draw(); } };
    wandern(out, inp); press(); draw(); return el;
  };

  /* ---------- Bereichsseiten ---------- */
  const TITELBILD = { type: ['wortregen', 'tipptest', 'rennen', 'alphabet'], click: ['golem', 'cps', 'turm', 'geysir'], reflex: ['aim', 'lavasprung', 'reaktion', 'torwache'], mind: ['magma', 'sequenz', 'minen', 'lichter'] };
  for (const z of ZONES) CK.pages[z.page] = () => {
    const l = inZone(z.id), par = l.filter(g => g.par), got = par.filter(g => medal(g)).length, gold = par.filter(g => medal(g) > 2).length, vorn = naechstes(l), bilder = [...new Set([...TITELBILD[z.id].filter(i => byId[i]), ...l.map(g => g.id)])].slice(0, 3);
    const el = h(`<section class="page gebiet fl-${z.id}" data-zone="${z.id}"><div class="sp-buehne bleed"><div class="sp-streifen" aria-hidden="true">${bilder.map(i => CK.cover(i)).join('')}</div><div class="sp-bt"><h1>${z.name}</h1><p>${z.what}</p><div class="acts"><a class="btn go big" href="#${vorn[0].id}">${T(`${esc(vorn[0].name)} spielen`, `Play ${esc(vorn[0].name)}`)}</a></div></div></div>
      <div class="sp-werkz"><div class="sp-zf" role="navigation" aria-label="${T('Bereiche', 'Areas')}"><a class="sp-wahl" href="#spiele">${T('Alle Spiele', 'All games')}</a>${ZONES.map(x => `<a class="sp-wahl fl-${x.id}" href="#${x.page}"${x === z ? ' aria-current="page"' : ''}>${x.name}</a>`).join('')}</div></div>
      <div class="sp-bs"><div class="sp-band" aria-hidden="true">${[...par].sort((a, b) => CK.bestRatio(b) - CK.bestRatio(a)).map(g => `<i${CK.plays(g) ? ` class="an" style="--g:${(30 + warm(g) * 70).toFixed(0)}%"` : ''}></i>`).join('')}</div><p>${got ? T(`${got} von ${par.length} Medaillen`, `${got} of ${par.length} medals`) + (gold ? T(`, davon ${gold} Gold oder besser`, `, ${gold} of them gold or better`) : '') : T('Noch keine Medaille. Bronze gibt es ab dem halben Richtwert, Gold beim Richtwert.', 'No medals yet. Bronze starts at half the target, gold is the target.')}</p></div><div class="sp-aus"><div class="kacheln sp-wand sp-weit"></div></div></section>`), out = $('.sp-wand', el);
    out.append(...l.map(g => card(g, { ziel: true }))); if (par.length) $('.sp-werkz', el).append(zufall(T('Zufälliges Spiel', 'Random game'), () => par)); wandern(out); return el;
  };

  Object.assign(CK, { ZONES, zoneOf, zoneId, MEDALS, medal, medalOf, medalSvg, lastPlayed, recentGames: recent, finder, isFav, toggleFav, gameCard: card, gameRow: row, bestOf, nextMedal, variantName, randomGame, ago });

  CK.css(`
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.medal{width:26px;height:14px;flex:none;display:block}
.kopf{display:flex;align-items:baseline;justify-content:space-between;gap:8px 24px;flex-wrap:wrap}
.nix{padding:48px 0;display:grid;gap:12px;justify-items:start}.page .nix h2{margin:0}
/* Kopf, Suche und Filter */
.sp-kopf{display:flex;align-items:flex-end;gap:8px 34px;flex-wrap:wrap;margin-top:22px}.page .sp-kopf h1{margin:0}.sp-kopf .sp-zf{margin-bottom:-4px}
.such{position:relative;display:block;flex:1 1 220px;max-width:340px;margin-left:auto}.such svg{position:absolute;left:14px;top:50%;width:18px;height:18px;margin-top:-9px;color:var(--mute);pointer-events:none}
.such input{display:block;width:100%;min-height:48px;border:0;border-radius:var(--r2);outline:0;padding:0 14px 0 42px;background:#070607;box-shadow:inset 0 2px 5px #000,0 1px 0 #ffffff14;color:var(--ink);font:500 16px/1.2 var(--ui);caret-color:var(--acc);appearance:none}.such input::placeholder{color:var(--mute);opacity:1}.such input::-webkit-search-cancel-button{display:none}.such input:focus-visible{outline:2px solid var(--h3);outline-offset:0;border-radius:var(--r2)}
.sp-werkz{display:flex;align-items:center;gap:0 24px;margin:10px 0 14px}.sp-zf,.sp-ff{display:flex;gap:0 22px}
.sp-wahl{display:inline-flex;align-items:center;min-height:44px;padding:0;border:0;background:none;color:var(--mute);font:inherit;text-decoration:none;white-space:nowrap;cursor:pointer;transition:color .1s}.sp-ff .sp-wahl{font-size:15px}.sp-wahl:hover{color:var(--ink)}.sp-wahl:is([aria-pressed=true],[aria-current]){color:var(--weiss);font-weight:600;box-shadow:inset 0 -3px 0 -1px var(--h3)}
.sp-sort{margin-left:auto}.sp-sort select{min-height:44px;border:0;border-radius:0;background:none;color:var(--mute);font:inherit;font-size:15px;text-align:right;cursor:pointer}.sp-sort select:hover{color:var(--ink)}.sp-sort option{background:var(--deep);color:var(--ink)}.sp-werkz>.btn{margin-left:auto}
/* Cover-Wand */
.sp-wand{--kb:184px;gap:12px}.sp-wand.sp-weit{--kb:236px}.sp-sz{position:relative}.sp-sz .kachel{height:100%}.sp-sz .cover{height:100%}
.sp-k small i{font-style:normal}.sp-wert{color:var(--acc);font-weight:700;font-size:16px}.sp-ziel{display:block;font-size:14px}.sp-label{display:block}.kachel.sp-k:has(.sp-ziel) b{bottom:60px}.kachel.sp-k:has(.sp-label) b{bottom:60px}
.sp-glut{position:absolute;left:0;right:0;bottom:0;height:4px;z-index:4;background:#0008;border-radius:0 0 var(--r1) var(--r1);overflow:hidden;pointer-events:none}.sp-glut i{display:block;height:100%;background:linear-gradient(90deg,var(--h2),var(--h3) 60%,var(--h4))}
.sp-gross{grid-column:span 2;grid-row:span 2}.sp-gross .sp-k b{font-size:clamp(44px,5vw,76px);line-height:.86;left:24px;bottom:96px}.sp-gross .sp-k small{left:24px;bottom:22px;font-size:15px}.sp-gross .sp-wert{font-size:19px}.sp-gross .sp-label{color:var(--ink);margin-bottom:2px}.sp-gross .kachel.sp-k:has(.sp-ziel) b{bottom:98px}
.fav{position:absolute;right:2px;top:2px;z-index:5;width:44px;height:44px;padding:0;border:0;background:none;display:grid;place-items:center;color:var(--ink);cursor:pointer;opacity:0;transition:opacity .1s}.fav svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.800}.sp-sz:hover .fav,.fav:focus-visible,.fav[aria-pressed=true]{opacity:1}.fav:hover{color:var(--weiss)}.fav[aria-pressed=true] svg{fill:currentColor}
/* Tor zum Bereich: dunkler Block, unter dem es glüht */
.sp-tor{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:8px;aspect-ratio:3/4;padding:18px 12px 14px 16px;border-radius:var(--r1);text-decoration:none;color:var(--ink);background:radial-gradient(75% 26% at 50% 103%,var(--h5),var(--h4) 22%,var(--h3) 48%,transparent),radial-gradient(130% 66% at 50% 106%,var(--h2),transparent),linear-gradient(170deg,#2b292c,#161517);box-shadow:inset 0 1px 0 #ffffff26;transition:transform .05s}.sp-tor:active{transform:translateY(3px)}
.page .sp-tor h2{margin:0;font-size:clamp(34px,3.900vw,60px);line-height:.86}.sp-tor span{font-size:14px;color:#c3bbb3}@media(hover:hover){.sp-tor:hover{box-shadow:inset 0 1px 0 #ffffff26,inset 0 -4px 0 var(--h4)}.sp-tor:hover h2{color:var(--weiss)}}
.gl{display:flex;align-items:center;gap:14px;text-decoration:none;color:var(--ink)}.gn{flex:1;display:grid;line-height:1.3}.gn strong{font-size:17px}.gn small{color:var(--mute);font-size:14px}.cover.sp-klein{width:44px;height:52px;flex:none;object-position:50% 45%}
/* Bereich */
.sp-buehne{position:relative;height:clamp(360px,43vw,620px);margin-top:-72px;overflow:hidden;isolation:isolate}.sp-streifen{position:absolute;inset:0 0 0 34%;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;z-index:-1}.sp-streifen .cover{width:100%;height:100%;aspect-ratio:auto;border-radius:0;min-height:0}
.sp-buehne::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--bg) 34%,color-mix(in srgb,var(--bg),transparent 45%) 50%,transparent 62%),linear-gradient(0deg,var(--bg),transparent 34%),linear-gradient(180deg,var(--bg),transparent 20%)}
.sp-bt{height:100%;max-width:calc(var(--wrap) + 2*var(--pad));margin-inline:auto;padding:0 var(--pad) 34px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:14px}.page .sp-bt h1{margin:0;font-size:clamp(76px,15vw,220px);line-height:.8}.sp-bt p{max-width:40ch;font-size:18px;line-height:1.4}
.sp-bs{margin:0 0 26px;color:var(--mute);font-size:15px}.sp-band{display:flex;gap:6px;height:26px;margin-bottom:12px}.sp-band i{flex:1;max-width:84px;height:18px;border-radius:4px;background:linear-gradient(170deg,#353236,#1e1c1f);box-shadow:inset 0 1px 0 #ffffff2e,0 5px 0 #131214}.sp-band .an{background:color-mix(in srgb,var(--h3) var(--g),#1e1c1f);box-shadow:inset 0 1px 0 #ffffff55,0 5px 0 color-mix(in srgb,var(--h4) var(--g),#131214),0 5px 16px color-mix(in srgb,var(--h3) var(--g),transparent)}
/* Schnellstart */
.finder{width:min(620px,calc(100vw - 24px));max-width:none;max-height:min(640px,86dvh);margin:10vh auto auto;border:0;border-radius:var(--r3);box-shadow:inset 0 1px 0 #ffffff22,0 30px 80px #000;padding:0;background:var(--case);color:var(--ink);overflow:hidden}.finder[open]{display:flex;flex-direction:column}.finder::backdrop{background:color-mix(in srgb,var(--bg),transparent 25%)}
.fi{display:flex;align-items:center;gap:14px;padding:12px 20px;border-bottom:1px solid var(--line)}.fi>svg{width:20px;height:20px;flex:none;color:var(--mute)}.fi input{flex:1;min-width:0;border:0;background:none;outline:0;box-shadow:none;color:var(--ink);font:600 22px/1.2 var(--ui);min-height:44px}.fl{overflow:auto;overscroll-behavior:contain}.fl .gl{padding:8px 20px}.fl .gl[aria-selected=true]{background:color-mix(in srgb,var(--ink),transparent 92%)}.fl .leer{padding:24px 20px;color:var(--mute)}.finder>p{padding:10px 20px 12px;color:var(--mute);font-size:13px}
@media(hover:none){.fav{opacity:.75}}
@media(max-width:760px){
.sp-kopf{margin-top:14px;gap:8px}.such{order:-1;max-width:none;flex-basis:100%;order:0}.sp-kopf h1{flex-basis:100%}.sp-kopf .sp-zf{order:3;margin:0}
.sp-werkz{flex-direction:column;align-items:stretch;gap:0;margin:0 0 12px}.sp-zf,.sp-ff{max-width:100vw;overflow-x:auto;scrollbar-width:none}.sp-ff{gap:0 18px}.sp-werkz .sp-zf,.sp-ff{margin-inline:calc(var(--pad)*-1);padding:0 var(--pad)}:is(.sp-zf,.sp-ff)::-webkit-scrollbar{display:none}.sp-sort{margin:0}.sp-sort select{text-align:left;padding:0;margin-left:-4px}.sp-werkz>.btn{margin:0 0 0 -10px;align-self:flex-start}
.sp-wand,.sp-wand.sp-weit{--kb:150px;gap:10px}.sp-gross .kachel{aspect-ratio:1}.sp-gross .sp-k b,.sp-gross .sp-k small{left:16px}.sp-tor{padding:12px}.page .sp-tor h2{font-size:40px}
.sp-buehne{height:470px;margin-top:-56px}.sp-streifen{inset:0;grid-template-columns:repeat(2,1fr)}.sp-streifen .cover:nth-child(n+3){display:none}.sp-buehne::after{background:linear-gradient(0deg,var(--bg) 12%,color-mix(in srgb,var(--bg),transparent 25%) 50%,transparent 78%)}.sp-bt{padding-bottom:18px}.page .sp-bt h1{font-size:clamp(76px,25vw,120px)}.sp-band{gap:4px}.finder{margin-top:12px}
}
`);
}
