/* Seiten, Teil 1: gemeinsame Helfer (Fähigkeiten, Medaillen, Bestwerte), Suche, Schnellstart, Seite Spiele.
   Startseite: pages/start.js. Profil, Statistik, Erfolge, Rangliste: pages/ich.js. Optionen: pages/optionen.js. */
{
  const { T, $, esc, h, num, games, byId } = CK;
  const data = k => { const d = CK.S.data; return d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) ? d[k] : (d[k] = {}); };
  const ico = (n, alt = '') => { try { return CK.art && CK.art.icon && CK.art.icon(n) || alt; } catch { return alt; } };

  /* ---------- Fähigkeiten (g.group), für Prüfungen und Kerne. Sortiert wird nach CK.gruppen() ---------- */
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
  const medalSvg = i => `<svg class="medal${i ? '' : ' leer'}" viewBox="0 0 26 14" aria-hidden="true">${[0, 1, 2, 3].map(k => k < i ? `<rect x="${k * 7}" width="5" height="14" fill="var(--acc)"/>` : `<rect x="${k * 7 + .5}" y=".5" width="4" height="13" fill="none" stroke="var(--line)"/>`).join('')}</svg>`;
  const bestOf = g => { let b = null; for (const [v, r] of Object.entries(CK.S.games[g.id] || {})) { const q = CK.ratio(g, r.best, v); if (!b || q > b.ratio) b = { v, r, ratio: q }; } return b; };
  const bestText = g => { const b = bestOf(g); return b ? CK.fmt(g, b.r.best) : ''; };
  // Welcher Wert bringt die nächste Medaille? k: wie viel davon dein Rekord schon schafft, 0 bis 1
  const nextMedal = g => {
    if (!g.par) return null; const b = bestOf(g), i = medalOf(b ? b.ratio : 0); if (i > 3) return null;
    const p = CK.parOf(g, b ? b.v : CK.variant(g, CK.optsOf(g))); if (!p) return null; let s = g.better === 'low' ? p / CUT[i + 1] : p * CUT[i + 1];
    if (Number.isInteger(p) && (p >= 10 || g.id === 'sequenz' || g.id === 'zahlen')) s = g.better === 'low' ? Math.floor(s) : Math.ceil(s - 1e-9);
    const text = CK.fmt(g, s); return /%$/.test(text) && s > 100 ? null : { i: i + 1, text, k: b ? Math.min(1, b.ratio / CUT[i + 1]) : 0 }; // mehr als 100 % geht nicht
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
  // Nicht die letzten fünf Spiele; meistens eins, das du noch nicht kennst oder bei dem die nächste Medaille nah ist.
  const randomGame = (pool = games) => { const p = pool.filter(g => g.par), last = recent().slice(0, 5), q = p.filter(g => !last.includes(g)), gut = q.filter(g => !CK.plays(g) || (nextMedal(g) || { k: 0 }).k >= .8); return CK.pick(gut.length && Math.random() < .7 ? gut : q.length ? q : p.length ? p : games); };
  const isFav = g => !!data('fav')[g.id];
  const toggleFav = g => { const f = data('fav'); if (f[g.id]) delete f[g.id]; else f[g.id] = Date.now(); CK.save(); CK.sound('click'); return !!f[g.id]; };

  // Eine Zeile für Trefferlisten: Name, darunter sub (HTML), rechts die Medaille
  const gruppe = g => (CK.gruppe(g) || { name: '' }).name;
  const row = (g, sub, q = '') => h(`<a class="gl" href="#${g.id}"><span class="gn"><strong>${zeig(g.name, q)}</strong><small>${sub}</small></span>${g.par ? medalSvg(medal(g)) : ''}</a>`);
  const favBtn = g => { const b = h(`<button class="fav" type="button" aria-pressed="${isFav(g)}" aria-label="${esc(T(`${g.name} merken`, `Save ${g.name}`))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-4.500L7 20z"/></svg></button>`); b.onclick = () => { b.setAttribute('aria-pressed', toggleFav(g)); CK.fx.pop(b, 2); }; return b; };

  /* ---------- Suche ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  // Text als HTML mit markierter Trefferstelle: am Wortanfang, sonst irgendwo, bei lose = true auch verstreute Buchstaben
  const zeig = (text, q, lose = true) => {
    const z = [...String(text)]; q = norm(q).trim(); if (!q) return esc(text); const n = z.map(norm), s = n.join(''), an = new Set(), wo = [...s.matchAll(/(^|[\s-])/g)].map(m => m.index + m[0].length).find(i => s.startsWith(q, i)), at = wo === undefined ? q.length > 1 ? s.indexOf(q) : -1 : wo;
    if (at < 0 && !lose) return esc(text); let p = 0, k = 0;
    n.forEach((c, i) => { if (at >= 0 ? p < at + q.length && p + c.length > at : c && c === q[k]) { an.add(i); k++; } p += c.length; });
    if (at < 0 && k < q.length) return esc(text); return z.map((c, i) => an.has(i) ? `<mark>${esc(c)}</mark>` : esc(c)).join('').replaceAll('</mark><mark>', '');
  };
  const hit = (g, q) => {
    if (!q) return 0; const n = norm(g.name), key = norm(g.key || '');
    if (q.length === 1 && key === q) return 0; if (n.startsWith(q)) return 1; if (n.split(/[\s-]+/).some(w => w.startsWith(q))) return 2;
    if (q.length < 2) return -1; if (n.includes(q)) return 3;
    if (norm([g.id, g.desc, gruppe(g), ...(g.tags || [])].join(' ')).includes(q)) return 4;
    if (q.length > 2) { let i = 0; for (const c of n) if (c === q[i]) i++; if (i === q.length) return 5; } return -1;
  };
  const search = (text, pool = games) => { const q = norm(text).trim(), alle = pool.map((g, i) => ({ g, i, s: hit(g, q) })).filter(x => x.s >= 0), l = alle.filter(x => x.s < 5 || alle.every(y => y.s > 4)).sort((a, b) => a.s - b.s || lastPlayed(b.g) - lastPlayed(a.g) || a.i - b.i).map(x => x.g), ohne = q.replace(/([aou])e/g, '$1'); return l.length || ohne === q ? l : search(ohne, pool); }; // „ueberdruck“ findet Überdruck

  // Schnellstart: Buchstabe tippen, Treffer sehen, Enter startet.
  let dlg = null;
  const finder = (text = '') => {
    if (dlg) return; const before = document.activeElement; let list = [], at = 0;
    const d = dlg = h(`<dialog class="finder" aria-label="${T('Spiel suchen', 'Find a game')}"><div class="fi">${ico('search')}<input type="text" id="finder" role="combobox" aria-expanded="true" aria-controls="ftreffer" aria-label="${T('Spiel suchen', 'Find a game')}" placeholder="${T('Name tippen', 'Type a name')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" type="button">${T('Schließen', 'Close')}</button></div><div class="fl" id="ftreffer" role="listbox" aria-label="${T('Treffer', 'Results')}"></div><p class="desk"><kbd>Enter</kbd> ${T('spielen', 'play')} <kbd>↑</kbd> <kbd>↓</kbd> ${T('wählen', 'choose')} <kbd>Esc</kbd> ${T('schließen', 'close')}</p><i class="modal" hidden></i></dialog>`), inp = $('input', d), fl = $('.fl', d);
    const mark = () => { [...fl.children].forEach((c, i) => c.setAttribute('aria-selected', i === at)); const c = fl.children[at]; inp.setAttribute('aria-activedescendant', c && c.id || ''); if (c) c.scrollIntoView({ block: 'nearest' }); };
    const draw = () => {
      list = inp.value.trim() ? search(inp.value) : [...new Set([...recent().slice(0, 5), ...games])]; list = list.slice(0, 12); at = 0;
      fl.replaceChildren(...list.map((g, i) => { const q = inp.value, m = zeig(g.desc, q, false), e = row(g, m.includes('<mark>') && !zeig(g.name, q).includes('<mark>') ? m : `${esc(gruppe(g))}${CK.plays(g) && g.par ? `, ${esc(bestText(g))}` : ''}`, q); e.id = 'ft' + i; e.setAttribute('role', 'option'); e.tabIndex = -1; e.onclick = ev => { ev.preventDefault(); run(g); }; return e; }));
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

  /* ---------- Seite Spiele: Bänder je Gruppe, sortiert als Balken ---------- */
  const lib = { q: '', f: '', sort: 'gruppe' }; // bleibt beim Zurückgehen erhalten
  const FILTER = [['', T('Alle', 'All'), () => true], ['kurz', T('Unter 40 Sekunden', 'Under 40 seconds'), g => g.quick], ['nie', T('Nie gespielt', 'Never played'), g => !lastPlayed(g) && !CK.plays(g)], ['fav', T('Gemerkt', 'Saved'), isFav]];
  const SORT = [['gruppe', T('nach Gruppe', 'by group')], ['name', 'A–Z'], ['offen', T('nächstes Ziel zuerst', 'closest goal first')], ['medaille', T('bester Wert zuerst', 'best score first')], ['zuletzt', T('zuletzt gespielt', 'last played')]];
  const stand = l => { const p = l.filter(g => g.par), n = [0, 0, 0, 0, 0]; for (const g of p) n[medal(g)]++; return { von: p.length, mit: p.length - n[0], n }; };
  // Sortierte Liste: jede Zeile ein Balken in den Farben des Spiels, die Länge ist der beste Wert gemessen am Richtwert
  const tabelle = (l, q = '') => {
    const t = h('<ol class="sp-tab"></ol>');
    t.append(...l.map(g => { const w = g.par ? bestText(g) : '', nx = nextMedal(g), k = nx ? Math.floor(nx.k * 100) : 0, r = h(`<li data-id="${g.id}" data-szene="${CK.szenenName(g.id)}" style="--w:${Math.min(100, g.par ? CK.bestRatio(g) * 100 : 0).toFixed(1)}%"><i></i><a href="#${g.id}"><span class="sp-v">${CK.vorschau(g.id)}</span><strong>${esc(g.name)}</strong><span class="sp-b">${esc(g.desc)}</span><span class="sp-w">${w ? `<b>${esc(w)}</b>${medalSvg(medal(g))}` : g.par ? T('Noch kein Rekord', 'No record yet') : T('ohne Wertung', 'not scored')}</span><span class="sp-z">${esc(nextText(g))}${k ? `<small>${T(`${k} % geschafft`, `${k}% there`)}</small>` : ''}</span></a></li>`); r.append(favBtn(g)); return r; }));
    return CK.beleben(t);
  };
  CK.pages.spiele = () => {
    const el = h(`<section class="page lib"><div class="kopf"><h1>${T(`${games.length} Spiele`, `${games.length} games`)}</h1><input id="suche" class="such" type="text" placeholder="${T('Spiel suchen', 'Find a game')}" aria-label="${T('Spiel suchen', 'Find a game')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn go" id="zufall" type="button">${T('Zufälliges Spiel', 'Random game')}</button></div><p class="sp-summe"></p>
      <div class="sp-werkz"><div class="tabs" role="group" aria-label="${T('Filter', 'Filters')}">${FILTER.map(([i, n]) => `<button type="button" data-f="${i}">${n}</button>`).join('')}</div><label class="sp-sort"><span class="vh">${T('Sortieren', 'Sort')}</span><select>${SORT.map(([i, n]) => `<option value="${i}"${lib.sort === i ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><p class="vh" id="anzahl" role="status"></p><div class="sp-aus"></div></section>`), inp = $('#suche', el), out = $('.sp-aus', el);
    inp.value = lib.q; let list = [];
    const draw = () => {
      el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', lib.f === b.dataset.f));
      const q = lib.q.trim(), f = FILTER.find(x => x[0] === lib.f)[2]; let l = (q ? search(lib.q) : CK.gruppen().flatMap(x => x.games)).filter(f);
      const rest = g => { const n = nextMedal(g); return !n ? 9 : CK.plays(g) ? 1 - n.k : 2; };
      const by = { name: (a, b) => a.name.localeCompare(b.name, CK.locale), zuletzt: (a, b) => lastPlayed(b) - lastPlayed(a), medaille: (a, b) => CK.bestRatio(b) - CK.bestRatio(a), offen: (a, b) => rest(a) - rest(b) }[lib.sort]; if (by && !q) l.sort(by);
      list = l; $('#anzahl', el).textContent = T(`${l.length} von ${games.length} Spielen`, `${l.length} of ${games.length} games`);
      if (!l.length) { const leer = lib.f === 'fav' && !q && !games.some(isFav), e = h(`<div class="nix"><b>${leer ? T('Nichts gemerkt', 'Nothing saved') : T('Kein Treffer', 'No match')}</b><p>${leer ? T('Sortier die Spiele von A bis Z. Das Lesezeichen rechts in der Zeile merkt ein Spiel.', 'Sort the games from A to Z. The bookmark at the end of a row saves a game.') : T('Kein Spiel passt zu Suche und Filter.', 'No game fits the search and filter.')}</p><button class="btn go" type="button">${leer ? T('Von A bis Z zeigen', 'Show A to Z') : T('Alle Spiele zeigen', 'Show all games')}</button></div>`); $('button', e).onclick = () => { lib.q = inp.value = ''; lib.f = ''; if (leer) $('select', el).value = lib.sort = 'name'; draw(); }; return out.replaceChildren(e); }
      if (q) return out.replaceChildren(CK.beleben(h(`<div class="sp-treffer">${CK.reihen(l, q)}</div>`)));
      if (by) return out.replaceChildren(tabelle(l));
      out.replaceChildren(...CK.gruppen().map(x => { const a = x.games.filter(g => l.includes(g)); if (!a.length) return null; const m = stand(x.games); return CK.beleben(h(CK.band(x, a, m.mit ? T(`${m.mit} von ${m.von} mit Medaille`, `${m.mit} of ${m.von} with a medal`) : ''))); }).filter(Boolean));
    };
    const alle = stand(games); $('.sp-summe', el).textContent = alle.mit ? T(`${alle.mit} von ${alle.von} Spielen mit Medaille: `, `${alle.mit} of ${alle.von} games with a medal: `) + [4, 3, 2, 1].filter(i => alle.n[i]).map(i => `${alle.n[i]} ${MEDALS[i]}`).join(', ') : T('Noch keine Medaille. Bronze gibt es ab dem halben Richtwert.', 'No medal yet. Bronze starts at half the target.');
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { lib.f = b.dataset.f; draw(); });
    $('select', el).onchange = e => { lib.sort = e.target.value; draw(); }; $('#zufall', el).onclick = () => { CK.sound('click'); CK.go(randomGame(list).id); };
    inp.oninput = () => { lib.q = inp.value; draw(); };
    inp.onkeydown = e => { if (e.repeat && e.key.length === 1) e.preventDefault(); else if (e.key === 'Enter' && !e.repeat && !e.isComposing && inp.value.trim()) { if (list[0]) { e.preventDefault(); CK.go(list[0].id); } } else if (e.key === 'ArrowDown') { const a = $('.sp-tab a,.skachel', out); if (a) { e.preventDefault(); a.focus(); } } else if (e.key === 'Escape' && inp.value) { e.preventDefault(); e.stopPropagation(); lib.q = inp.value = ''; draw(); } };
    out.addEventListener('keydown', e => { if (!/^Arrow(Up|Down)$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; const l = [...out.querySelectorAll('.sp-tab li>a')]; if (!l.length) return; e.preventDefault(); const z = e.target.closest('li'), at = z ? l.findIndex(a => z.contains(a)) : -1, n = l[at + (e.key === 'ArrowDown' ? 1 : -1)]; (n || (at < 1 ? inp : l[at])).focus(); });
    draw(); return el;
  };
  CK.pages.start = () => CK.pages.spiele(); // pages/start.js setzt die richtige Startseite
  for (const z of ZONES) CK.pages[z.page] = () => CK.pages.spiele(); // alte Adressen

  Object.assign(CK, { markiert: zeig, ZONES, zoneOf, zoneId, MEDALS, medal, medalOf, medalSvg, lastPlayed, recentGames: recent, finder, search, bestText, nextText, isFav, toggleFav, gameRow: row, bestOf, nextMedal, variantName, randomGame, ago });

  CK.css(`
mark{background:none;color:inherit;text-decoration:underline 3px currentColor;text-decoration-skip-ink:none;text-underline-offset:3px}.sp-summe{margin:0 0 10px;font:italic 700 17px/1.3 var(--ui)}.sp-z small{display:block;font:italic 600 15px/1.25 var(--ui)}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.medal{width:26px;height:12px;flex:none;display:block}
.lib .kopf{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px 34px;padding:18px 0 12px}.page.lib h1{margin:0;white-space:nowrap;font-size:clamp(46px,5.6vw,78px)}.lib .kopf .btn{min-height:64px;font-size:21px}
.lib .nix{padding:clamp(30px,8vh,80px) 0 70px;display:grid;gap:16px;justify-items:start}.lib .nix b{font:italic 900 clamp(46px,7vw,104px)/.95 var(--ui);font-stretch:116%;letter-spacing:-.045em}.lib .nix p{font:italic 700 20px/1.35 var(--ui);max-width:46ch}
.such{display:block;width:100%;min-height:64px;padding:0 26px;border:0;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);background:var(--deep);color:var(--ink);font:italic 800 24px/1 var(--ui)}.such::placeholder{color:var(--ink);opacity:.82}.such:focus{outline:0;background:var(--acc);color:var(--acci)}.such:focus::placeholder{color:var(--acci)}
.lib .sp-aus .sband{margin-inline:calc(var(--pad)*-1)}.lib .sp-aus{margin-top:12px}.lib .sp-treffer{padding:20px 0}.lib:has(.sband:last-child){margin-bottom:-24px}
.sp-werkz{display:flex;align-items:center;justify-content:space-between;gap:0 24px;flex-wrap:wrap}.sp-sort select{min-height:48px;padding:0 14px;border:0;background:var(--deep);color:var(--ink);font:italic 800 17px/1 var(--ui);cursor:pointer}.sp-sort select:hover{background:var(--acc);color:var(--acci)}
.sp-tab{list-style:none;margin:0 6px;padding:0 0 30px;display:grid;gap:6px}.sp-tab li{position:relative;isolation:isolate;display:flex;align-items:center;color:var(--ink);--weiss:#fff}.sp-tab li>i{position:absolute;z-index:-1;inset:0;background:var(--bg);transform:skewX(var(--s));overflow:hidden}.sp-tab li>i::after{content:"";position:absolute;left:0;bottom:0;height:9px;width:var(--w);background:var(--acc)}
.sp-tab a{flex:1;display:grid;grid-template-columns:128px minmax(0,1.1fr) minmax(0,1.3fr) minmax(0,.9fr) minmax(0,.9fr);align-items:center;gap:20px;min-height:82px;text-decoration:none;font:italic 700 16px/1.25 var(--ui)}.sp-v{align-self:stretch;position:relative;overflow:hidden;transform:skewX(var(--s));margin-left:0}.sp-v .demo{position:absolute;top:0;left:-8px;width:calc(100% + 16px);height:calc(100% - 9px);transform:skewX(8deg)}.sp-tab strong{font-size:25px;font-weight:900;letter-spacing:-.025em;line-height:1.05}.sp-w{display:flex;align-items:center;gap:12px}.sp-w b{font-size:24px;font-weight:900;white-space:nowrap}.sp-tab li:hover>i,.sp-tab li:has(a:focus-visible)>i{background:var(--dunkel)}.sp-tab li:hover,.sp-tab li:has(a:focus-visible){color:#fff;--line:#ffffff80}
.fav{flex:none;width:64px;min-height:60px;padding:0;border:0;background:none;display:grid;place-items:center;color:inherit;cursor:pointer}.fav svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2}.fav:hover svg{scale:1.2}.fav[aria-pressed=true] svg{fill:currentColor}
.gl{display:flex;align-items:center;gap:14px;text-decoration:none;color:inherit}.gn{flex:1;display:grid;line-height:1.25}.gn strong{font:italic 800 20px/1.2 var(--ui)}.gn small{font:italic 600 15px/1.25 var(--ui)}
.finder{width:min(680px,calc(100vw - 24px));max-width:none;max-height:min(680px,86dvh);margin:9vh auto auto;border:0;padding:0;background:var(--dunkel);color:#fff;--line:#ffffff66;--weiss:#fff;overflow:hidden;border-left:16px solid var(--acc)}.finder[open]{display:flex;flex-direction:column;animation:slam .16s cubic-bezier(.1,.9,.2,1)}.finder::backdrop{background:color-mix(in srgb,var(--bg),transparent 25%)}
.fi{display:flex;align-items:center;gap:14px;padding:14px 18px;background:#ffffff1f}.fi>svg{width:26px;height:26px;flex:none}.fi input{flex:1;min-width:0;border:0;background:none;outline:0;color:#fff;font:italic 900 30px/1 var(--ui);min-height:50px}.fi input::placeholder{color:#ffffffc4}.fi .btn{background:none;font-size:16px;min-height:44px}.fl{overflow:auto;overscroll-behavior:contain;padding:8px 14px}.fl .gl{position:relative;isolation:isolate;padding:8px 18px;min-height:56px}.fl .gl[aria-selected=true]{color:var(--acci);--acc:var(--acci);--line:var(--acci)}.fl .gl[aria-selected=true]::before{content:"";position:absolute;z-index:-1;inset:0;background:var(--sel);transform:skewX(var(--s))}.finder{--sel:var(--acc)}.fl .leer{padding:24px 18px;font:italic 700 18px/1.35 var(--ui)}.finder>p{padding:10px 18px 12px;font-size:15px}.finder kbd{background:#ffffff2e}
@media(max-width:1100px){.sp-tab a{grid-template-columns:110px minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr)}.sp-b{display:none}}
@media(max-width:760px){.lib .kopf{grid-template-columns:minmax(0,1fr) auto;padding-top:12px}.lib .kopf .btn{min-height:48px;font-size:15px;padding-inline:12px}.lib .such{grid-column:1/-1;grid-row:2;min-height:54px;font-size:20px;padding-inline:18px}.page.lib h1{font-size:min(34px,8.6vw)}.sp-werkz .tabs>*{flex:none}.sp-werkz .tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;white-space:nowrap}.sp-tab a{grid-template-columns:74px minmax(0,1fr);gap:3px 14px;padding:9px 0 16px;min-height:86px;font-size:15px}.sp-v{grid-row:1/4}.sp-tab strong{font-size:20px}.sp-w b{font-size:18px}.fav{width:52px}.finder{margin-top:12px}.finder>p{display:none}.fi input{font-size:23px}}
`);
}
