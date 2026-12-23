/* Seiten, Teil 1: gemeinsame Helfer (Bereiche, Medaillen, Spielzeilen, Messfeld, Schnellstart), Spiele-Bibliothek, Bereichsseiten.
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

  /* ---------- Messfeld: die Skala bis zum Richtwert (oder Rekord), darüber die eigenen Runden als Wärme ---------- */
  const heat = v => CK.heatText ? CK.heatText(v) : 'var(--acc)';
  const still = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const warm = g => Math.min(1, CK.bestRatio(g)); // eigener Bestwert auf der Hitzeskala
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
  const FW = 88, FH = 30, RAND = .1; // Zellen; links und rechts bleibt Rand, damit die Wärme auslaufen kann
  const wolke = g => {
    const d = new Float32Array(FW * FH), b = g.par && bestOf(g); if (!b) return d;
    const top = Math.max(1, b.ratio), runs = [...b.r.hist.slice(-24).map(x => CK.ratio(g, x.s, b.v)), b.ratio], k = hash(g.id); let max = 0;
    runs.forEach((q, n) => {
      const cx = (RAND + Math.min(1, q / top) * (1 - 2 * RAND)) * FW, cy = FH * (.62 - ((k >>> n % 9) + n * 7) % 10 * .03), r = 3.4 + (k + n * 5) % 4 * .7, p = .35 + .65 * (n + 1) / runs.length;
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) d[y * FW + x] += p * Math.exp(-(((x - cx) / r) ** 2 + ((y - cy) / (r * .92)) ** 2));
    });
    for (const v of d) if (v > max) max = v; const f = Math.max(.3, Math.min(1, b.ratio)) * .92 / max; for (let i = 0; i < d.length; i++) d[i] *= f; return d;
  };
  const maleFeld = (cv, ziel) => {
    const x = cv.getContext('2d'), img = x.createImageData(FW, FH), von = cv._d || new Float32Array(FW * FH), jetzt = cv._d = new Float32Array(FW * FH); cancelAnimationFrame(cv._r); const t0 = performance.now();
    const step = () => {
      const t = still() ? 1 : Math.min(1, (performance.now() - t0) / 180), e = 1 - (1 - t) ** 3;
      for (let i = 0; i < ziel.length; i++) { const v = jetzt[i] = von[i] + (ziel[i] - von[i]) * e, c = CK.heatRGB(v), j = i * 4; img.data[j] = c[0]; img.data[j + 1] = c[1]; img.data[j + 2] = c[2]; img.data[j + 3] = Math.max(0, Math.min(255, (v - .02) * 640)); }
      x.putImageData(img, 0, 0); if (t < 1) cv._r = requestAnimationFrame(step);
    };
    step();
  };
  // Ein Spiel groß: Name, eigener Wert, nächstes Ziel, Messfeld. zeig(g, label) tauscht den Inhalt.
  const messung = (knopf = true) => {
    const e = h(`<section class="sp-mf"><div class="sp-mt"><p class="sp-ml"></p><h2><a></a></h2><p class="sp-md"></p><p class="sp-mw"></p>${knopf ? `<div class="acts"><a class="btn go">${T('Spielen', 'Play')}</a></div>` : ''}</div><div class="sp-ms"><canvas width="${FW}" height="${FH}" aria-hidden="true"></canvas><div class="skala"><i hidden></i></div><p><span></span><span></span></p></div></section>`);
    e.zeig = (g, label = '') => {
      if (e._g === g && e._l === label) return; e._g = g; e._l = label; const b = g.par ? bestOf(g) : null, nx = nextText(g), v = b ? b.v : CK.variant(g, CK.optsOf(g)), par = g.par && CK.parOf(g, v), [a, z] = e.querySelectorAll('.sp-ms p span'), i = $('.skala i', e), vn = b && variantName(g, b.v);
      $('.sp-ml', e).textContent = label; e.querySelectorAll('.sp-mt a').forEach(l => l.href = '#' + g.id); $('h2 a', e).textContent = g.name; $('.sp-md', e).textContent = g.desc;
      $('.sp-mw', e).innerHTML = b ? `<b style="color:${heat(Math.min(1, b.ratio))}">${esc(CK.fmt(g, b.r.best))}</b><span>${[vn && esc(vn), nx && esc(nx)].filter(Boolean).join('<br>')}</span>` : `<span>${g.par ? `${T('Noch kein Wert.', 'No score yet.')} ${esc(nx)}` : T('Ohne Rekord', 'No records')}</span>`;
      $('.sp-ms', e).style.visibility = g.par ? '' : 'hidden'; if (!g.par) return;
      const over = b && b.ratio > 1; a.textContent = b ? T(`${num(b.r.n)} ${b.r.n === 1 ? 'Runde' : 'Runden'}`, `${num(b.r.n)} ${b.r.n === 1 ? 'round' : 'rounds'}`) : T('kalt', 'cold');
      z.textContent = over ? `${T('Rekord', 'Best')} ${CK.fmt(g, b.r.best)}` : `${T('Richtwert', 'Target')} ${CK.fmt(g, par)}`;
      i.hidden = !b; if (b) i.style.left = (over ? 1 / b.ratio : b.ratio) * 100 + '%'; i.title = over ? T('Richtwert', 'Target') : T('dein Rekord', 'your best');
      maleFeld($('canvas', e), wolke(g));
    };
    return e;
  };
  const feature = (g, label) => { const e = messung(); e.classList.add('feat'); e.dataset.zone = zoneId(g); e.zeig(g, label); return e; };

  /* ---------- Spielzeilen ---------- */
  const favBtn = g => { const b = h(`<button class="fav" type="button" aria-pressed="${isFav(g)}" aria-label="${esc(T(`${g.name} als Favorit merken`, `Mark ${g.name} as favourite`))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-4.500L7 20z"/></svg></button>`); b.onclick = () => b.setAttribute('aria-pressed', toggleFav(g)); return b; };
  const wert = g => !g.par ? '' : CK.plays(g) ? `<b style="color:${heat(warm(g))}">${esc(bestText(g))}</b>` : g.isNew ? T('neu', 'new') : '–';
  const card = g => { const e = h(`<div class="sp-sz sp-kurz" data-id="${g.id}" data-zone="${zoneId(g)}"><a href="#${g.id}"><span class="sp-sn${CK.plays(g) ? ' an' : ''}">${esc(g.name)}</span><span class="sp-sw">${wert(g)}</span></a></div>`); e.append(favBtn(g)); return e; };
  const zeile = (g, mitBereich) => {
    const t = lastPlayed(g), e = h(`<div class="sp-sz sp-lang" data-id="${g.id}" data-zone="${zoneId(g)}"><a href="#${g.id}"><span class="sp-sn${CK.plays(g) ? ' an' : ''}">${esc(g.name)}</span><span class="sp-sd">${mitBereich ? `<i>${zoneOf(g).name}</i>` : ''}${esc(g.desc)}</span><span class="sp-sw">${wert(g)}</span><span class="sp-sm" aria-hidden="true">${g.par ? `<i style="clip-path:inset(0 ${100 - warm(g) * 100}% 0 0)"></i>` : ''}</span><span class="sp-sx">${g.par ? esc(nextText(g) || T('erreicht', 'reached')) : T('ohne Rekord', 'no records')}</span><span class="sp-st">${t ? ago(t) : ''}</span></a></div>`);
    e.append(favBtn(g)); return e;
  };
  const tabelle = (l, mitBereich) => { const x = h(`<div class="sp-sliste"><div class="sp-skopf" aria-hidden="true"><span>${T('Spiel', 'Game')}</span><span></span><span class="sp-sw">${T('Bestwert', 'Best')}</span><span></span><span>${T('Nächstes Ziel', 'Next goal')}</span><span>${T('Zuletzt', 'Last')}</span></div></div>`); x.append(...l.map(g => zeile(g, mitBereich))); return x; };
  const row = (g, sub) => h(`<a class="gl" href="#${g.id}" data-zone="${zoneId(g)}"><span class="gn"><strong>${esc(g.name)}</strong><small>${sub}</small></span>${g.par ? medalSvg(medal(g)) : ''}</a>`);
  const poster = g => `<svg class="pic" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.500" aria-hidden="true">${g.icon || ''}</svg>`;
  // Am nächsten an der nächsten Medaille; ohne Werte das erste ungespielte Spiel.
  const naechstes = l => {
    const par = l.filter(g => g.par), fehlt = g => { const m = medal(g); return (CUT[m + 1] - CK.bestRatio(g)) / CUT[m + 1]; }, nah = par.filter(g => CK.plays(g) && nextMedal(g)).sort((a, b) => fehlt(a) - fehlt(b))[0];
    if (nah) return [nah, T('Kurz vor dem nächsten Ziel', 'Close to the next goal')]; const g = par.find(x => !CK.plays(x)) || l[0]; return [g, g && CK.plays(g) ? T('Alles erreicht', 'All goals reached') : T('Noch nicht gespielt', 'Not played yet')];
  };
  // Überfahren oder Fokus zeigt das Spiel unten im Messfeld, Pfeiltasten wandern durch die Zeilen.
  const verbinde = (el, liste, mess, leer) => {
    const zeig = e => { const z = e.target.closest('.sp-sz'), g = z && byId[z.dataset.id]; if (g) mess.zeig(g, `${zoneOf(g).name}${lastPlayed(g) ? `, ${ago(lastPlayed(g))}` : ''}`); };
    liste.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') zeig(e); }); liste.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) zeig(e); });
    liste.addEventListener('keydown', e => {
      const z = e.target.closest('.sp-sz'), d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 2, ArrowLeft: -2 }[e.key]; if (!z || !d || e.ctrlKey || e.metaKey || e.altKey) return; const all = [...liste.querySelectorAll('.sp-sz')], at = all.indexOf(z); let to;
      if (Math.abs(d) === 1) { to = all[at + d]; if (!to && d < 0 && leer) { e.preventDefault(); return leer.focus(); } }
      else { const r = z.getBoundingClientRect(), q = all.map(x => ({ x, r: x.getBoundingClientRect() })).filter(o => d > 0 ? o.r.left >= r.right - 1 : o.r.right <= r.left + 1); const kante = d > 0 ? Math.min(...q.map(o => o.r.left)) : Math.max(...q.map(o => o.r.left)); to = (q.filter(o => Math.abs(o.r.left - kante) < 4).sort((a, b) => Math.abs(a.r.top - r.top) - Math.abs(b.r.top - r.top))[0] || {}).x; }
      if (to) { e.preventDefault(); $('a', to).focus(); }
    });
  };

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
    const el = h(`<section class="page lib"><h1 class="vh">${T('Spiele', 'Games')}</h1><label class="such"><input id="suche" type="search" placeholder="${T(`${games.length} Spiele durchsuchen`, `Search ${games.length} games`)}" aria-label="${T('Spiel suchen', 'Find a game')}" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="sp-werkz"><div class="sp-zf" role="group" aria-label="${T('Bereich', 'Area')}">${[{ id: '', name: T('Alle', 'All') }, ...ZONES].map(z => `<button class="sp-wahl" type="button" data-z="${z.id}">${z.name}</button>`).join('')}</div><div class="sp-ff" role="group" aria-label="${T('Filter', 'Filters')}">${FILTER.map(([i, n]) => `<button class="sp-wahl" type="button" data-f="${i}">${n}</button>`).join('')}</div><label class="sp-sort"><span class="vh">${T('Sortieren', 'Sort')}</span><select>${SORT.map(([i, n]) => `<option value="${i}"${lib.sort === i ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><p class="vh" id="anzahl" role="status"></p><div class="sp-aus"></div></section>`), inp = $('#suche', el), out = $('.sp-aus', el), mess = messung(false); mess.classList.add('sp-unten'); el.append(mess);
    inp.value = lib.q; let list = [];
    const draw = () => {
      const q = lib.q.trim(); let l = games.filter(g => (!lib.zone || zoneId(g) === lib.zone) && FILTER.every(([i, , f]) => !lib.f[i] || f(g))); if (q) l = search(lib.q, l);
      const rest = g => { const m = medal(g); return !nextMedal(g) ? 9 : CK.plays(g) ? (CUT[m + 1] - CK.bestRatio(g)) / CUT[m + 1] : 2; };
      const by = { name: (a, b) => a.name.localeCompare(b.name, CK.locale), zuletzt: (a, b) => lastPlayed(b) - lastPlayed(a), oft: (a, b) => CK.plays(b) - CK.plays(a), medaille: (a, b) => CK.bestRatio(b) - CK.bestRatio(a), offen: (a, b) => rest(a) - rest(b) }[lib.sort]; if (by && !q) l.sort(by);
      list = l; $('#anzahl', el).textContent = l.length === games.length ? T(`${l.length} Spiele`, `${l.length} games`) : T(`${l.length} von ${games.length} Spielen`, `${l.length} of ${games.length} games`);
      mess.hidden = !l.length;
      if (!l.length) { const nurFav = lib.f.fav && !Object.keys(data('fav')).length, e = h(`<div class="nix"><h2>${nurFav ? T('Noch nichts gemerkt', 'Nothing saved yet') : T('Kein Spiel passt', 'No game matches')}</h2><p class="mute">${nurFav ? T('Das Lesezeichen am Ende einer Zeile merkt ein Spiel.', 'The bookmark at the end of a row saves a game.') : T('Nimm einen Filter weg oder such nach etwas anderem.', 'Remove a filter or search for something else.')}</p><button class="btn go" type="button">${T('Alle Spiele zeigen', 'Show all games')}</button></div>`); $('button', e).onclick = () => { lib.q = inp.value = ''; lib.zone = ''; lib.f = {}; press(); draw(); inp.focus(); }; return out.replaceChildren(e); }
      if (q) mess.zeig(l[0], T('Enter startet', 'Press Enter to play')); else { const [g, t] = naechstes(l); mess.zeig(g, t); }
      if (lib.sort !== 'zone' || q || lib.zone) return out.replaceChildren(tabelle(l, !lib.zone));
      const x = h('<div class="sp-index"></div>'); x.append(...ZONES.map(z => { const a = l.filter(g => zoneId(g) === z.id); if (!a.length) return null; const n = a.filter(g => CK.plays(g)).length, s = h(`<section><a class="sp-ik" href="#${z.page}"><h2>${z.name}</h2><span>${n ? T(`${n} von ${a.length} gespielt`, `${n} of ${a.length} played`) : T(`${a.length} ${a.length === 1 ? 'Spiel' : 'Spiele'}`, `${a.length} ${a.length === 1 ? 'game' : 'games'}`)}</span></a></section>`); s.append(...a.map(card)); return s; }).filter(Boolean)); out.replaceChildren(x);
    };
    const press = () => { el.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === lib.zone)); el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', !!lib.f[b.dataset.f])); };
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { lib.zone = b.dataset.z; press(); draw(); });
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { lib.f[b.dataset.f] = !lib.f[b.dataset.f]; press(); draw(); });
    $('select', el).onchange = e => { lib.sort = e.target.value; draw(); };
    inp.oninput = () => { lib.q = inp.value; draw(); };
    inp.onkeydown = e => { if (e.repeat && e.key.length === 1) e.preventDefault(); else if (e.key === 'Enter' && !e.repeat && !e.isComposing && inp.value.trim()) { if (list[0]) { e.preventDefault(); CK.go(list[0].id); } } else if (e.key === 'ArrowDown') { const a = $('.sp-sz a', out); if (a) { e.preventDefault(); a.focus(); } } else if (e.key === 'Escape' && inp.value) { e.preventDefault(); e.stopPropagation(); lib.q = inp.value = ''; draw(); } };
    verbinde(el, out, mess, inp); press(); draw(); return el;
  };

  /* ---------- Bereichsseiten ---------- */
  for (const z of ZONES) CK.pages[z.page] = () => {
    const l = inZone(z.id), par = l.filter(g => g.par), got = par.filter(g => medal(g)).length, gold = par.filter(g => medal(g) > 2).length;
    const el = h(`<section class="page gebiet" data-zone="${z.id}"><div class="sp-werkz"><div class="sp-zf" role="navigation" aria-label="${T('Bereiche', 'Areas')}">${ZONES.map(x => `<a class="sp-wahl" href="#${x.page}"${x === z ? ' aria-current="page"' : ''}>${x.name}</a>`).join('')}<a class="sp-wahl" href="#spiele">${T('Alle Spiele', 'All games')}</a></div></div><div class="sp-bk"><div><h1>${z.name}</h1><p>${z.what}</p></div><div class="sp-bs"><div class="sp-band" aria-hidden="true">${[...par].sort((a, b) => CK.bestRatio(a) - CK.bestRatio(b)).map(g => `<i${CK.plays(g) ? ` style="background:${CK.heat ? CK.heat(warm(g)) : 'var(--acc)'}"` : ''}></i>`).join('')}</div><p>${got ? T(`${got} von ${par.length} Medaillen`, `${got} of ${par.length} medals`) + (gold ? T(`, davon ${gold} Gold oder besser`, `, ${gold} of them gold or better`) : '') : T('Noch keine Medaille. Bronze gibt es ab dem halben Richtwert, Gold beim Richtwert.', 'No medals yet. Bronze starts at half the target, gold is the target.')}</p></div></div><div class="sp-aus"></div></section>`), out = $('.sp-aus', el), mess = messung(false); mess.classList.add('sp-unten');
    out.append(tabelle(l)); el.append(mess); mess.zeig(...naechstes(l)); if (par.length) $('.sp-werkz', el).append(zufall(T('Zufälliges Spiel', 'Random game'), () => par)); verbinde(el, out, mess); return el;
  };

  Object.assign(CK, { ZONES, zoneOf, zoneId, MEDALS, medal, medalOf, medalSvg, lastPlayed, recentGames: recent, finder, isFav, toggleFav, gamePoster: poster, gameCard: card, gameRow: row, gameFeature: feature, gameTable: tabelle, bestOf, nextMedal, variantName, randomGame, ago });

  CK.css(`
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.medal{width:26px;height:14px;flex:none;display:block}
.kopf{display:flex;align-items:baseline;justify-content:space-between;gap:8px 24px;flex-wrap:wrap}
.nix{padding:48px 0;display:grid;gap:12px;justify-items:start}.page .nix h2{margin:0}
/* Suche und Filter */
.lib,.gebiet{display:flex;flex-direction:column}
.such{display:block}.page .such input{display:block;width:100%;border:0;border-radius:0;outline:0;background:none;box-shadow:none;padding:0;color:var(--ink);font:700 clamp(28px,3.300vw,44px)/1.25 Archivo,system-ui,sans-serif;font-stretch:var(--breit);letter-spacing:-.03em;caret-color:var(--acc);appearance:none}.such input::placeholder{color:var(--mute);opacity:1}.such input::-webkit-search-cancel-button{display:none}
.page .such input:focus-visible{outline:0}.such:focus-within input::placeholder{color:var(--line)}
.sp-werkz{display:flex;align-items:center;gap:0 24px;margin:2px 0 10px}.sp-zf,.sp-ff{display:flex;gap:0 22px}.sp-ff{position:relative;padding-left:24px}.sp-ff::before{content:'';position:absolute;left:0;top:13px;bottom:13px;width:1px;background:var(--line)}
.sp-wahl{display:inline-flex;align-items:center;min-height:44px;padding:0;border:0;background:none;color:var(--mute);font:inherit;font-size:15px;text-decoration:none;white-space:nowrap;cursor:pointer;transition:color .1s}.sp-wahl:hover{color:var(--ink)}.sp-wahl:is([aria-pressed=true],[aria-current]){color:var(--acc);font-weight:600}
.sp-sort{margin-left:auto}.sp-sort select{min-height:44px;border:0;border-radius:0;background:none;color:var(--mute);font:inherit;font-size:15px;text-align:right;cursor:pointer}.sp-sort select:hover{color:var(--ink)}.sp-sort option{background:var(--bg);color:var(--ink)}.sp-werkz>.btn{margin-left:auto}
/* Zeilen */
.sp-aus{flex:1 0 auto}.sp-index{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 44px}
.sp-ik{display:flex;align-items:baseline;justify-content:space-between;gap:10px;min-height:44px;padding:10px 0 8px;border-bottom:1px solid var(--line);margin-bottom:4px;text-decoration:none;color:var(--ink)}.page .sp-ik h2{margin:0;font-size:17px;font-weight:700;line-height:1.3}.sp-ik span{color:var(--mute);font-size:13px}.sp-ik:hover h2{color:var(--acc)}
.sp-sz{position:relative}.sp-sz>a{display:flex;align-items:center;gap:12px;min-height:30px;text-decoration:none;color:var(--mute);font-weight:500;font-size:15px;line-height:1.3}
.sp-sn{color:var(--mute);transition:color .1s}.sp-sn.an{color:var(--ink)}.sp-sz:hover .sp-sn,.sp-sz>a:focus-visible .sp-sn{color:var(--ink);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
.sp-sw{margin-left:auto;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.sp-sw b{font-weight:600}
.sp-kurz .sp-sn{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fav{position:absolute;right:-30px;top:0;width:28px;height:100%;padding:0;border:0;background:none;display:grid;place-items:center;color:var(--mute);cursor:pointer;opacity:0}.fav svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.600}.sp-sz:hover .fav,.fav:focus-visible,.fav[aria-pressed=true]{opacity:1}.fav:hover{color:var(--ink)}.fav[aria-pressed=true] svg{fill:currentColor}
.sp-skopf,.sp-lang>a{display:grid;grid-template-columns:minmax(130px,1.100fr) minmax(0,2.600fr) minmax(90px,.9fr) minmax(70px,.9fr) minmax(130px,1.200fr) minmax(90px,.8fr);gap:0 26px;align-items:center;padding-right:34px}
.sp-skopf{color:var(--mute);font-size:13px;padding-bottom:8px;border-bottom:1px solid var(--line)}.sp-lang .fav{right:0}.sp-lang{border-bottom:1px solid color-mix(in srgb,var(--line),transparent 45%)}.sp-lang>a{min-height:44px;font-size:14px}.sp-lang .sp-sn{font-size:16px;font-weight:600}.sp-lang .sp-sw{font-size:16px}.sp-sd{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sp-sd i{font-style:normal;color:var(--ink);opacity:.8;margin-right:12px}
.sp-sm{height:3px;background:var(--line)}.sp-sm i{display:block;height:3px;background:var(--skala)}
.gl{display:flex;align-items:center;gap:16px;text-decoration:none;min-height:52px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--line),transparent 45%)}.gn{flex:1;min-width:0}.gn strong{display:block;font-weight:600;line-height:1.3}.gn small{display:block;font-size:14px;color:var(--mute);line-height:1.35}.gl:hover strong{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
/* Messfeld */
.sp-mf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,520px);gap:20px 48px;align-items:end;position:relative}.sp-mf[hidden]{display:none}.sp-mt{min-width:0;position:relative;z-index:1}.sp-ml,.sp-md{color:var(--mute);font-size:14px;line-height:1.4}.sp-mf .sp-mt h2{margin:2px 0 4px;font:700 clamp(28px,2.700vw,36px)/1.08 Archivo,system-ui,sans-serif;font-stretch:var(--breit);letter-spacing:-.035em;overflow-wrap:anywhere}.sp-mt h2 a{color:var(--ink);text-decoration:none}
.sp-mw{display:flex;align-items:center;gap:16px;margin-top:6px;min-height:36px;color:var(--mute);font-size:14px;line-height:1.35}.sp-mw b{font-size:26px;font-weight:700;font-stretch:var(--breit);letter-spacing:-.02em;white-space:nowrap}.sp-mt .acts{margin-top:16px}
.sp-ms{position:relative;padding-top:82px}.feat{margin-inline:calc(var(--pad,16px)*-1);padding-inline:var(--pad,16px);overflow-x:clip}.sp-ms canvas{position:absolute;left:-12.500%;width:125%;height:176px;bottom:-22px;pointer-events:none}.skala{position:relative;height:10px;background:var(--skala)}.skala i{position:absolute;top:-5px;bottom:-5px;width:2px;margin-left:-1px;background:var(--weiss)}.skala i[hidden]{display:none}.sp-ms p{position:relative;display:flex;justify-content:space-between;gap:12px;margin-top:9px;color:var(--mute);font-size:13px}
.sp-mf.sp-unten{position:sticky;bottom:0;z-index:2;margin-top:18px;margin-inline:calc(var(--pad,16px)*-1);padding:12px var(--pad,16px);background:linear-gradient(var(--line),var(--line)) top/calc(100% - 2*var(--pad,16px)) 1px no-repeat var(--bg);overflow:clip;overflow-clip-margin:0}
/* Bereich */
.sp-bk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,520px);gap:20px 48px;align-items:end;margin:0 0 26px}.sp-bk h1{margin:0 0 8px;font:700 clamp(40px,5vw,68px)/1 Archivo,system-ui,sans-serif;font-stretch:var(--breit);letter-spacing:-.045em}.sp-bk p{color:var(--mute);line-height:1.45;max-width:60ch;margin:0}.sp-band{display:flex;gap:2px;height:10px;margin-bottom:10px}.sp-band i{flex:1;background:var(--line)}.sp-bs p{font-size:14px}
/* Schnellstart */
.finder{width:min(620px,calc(100vw - 24px));max-width:none;max-height:min(640px,86dvh);margin:10vh auto auto;border:1px solid var(--line);border-radius:4px;padding:0;background:var(--bg);color:var(--ink);overflow:hidden}.finder[open]{display:flex;flex-direction:column}.finder::backdrop{background:color-mix(in srgb,var(--bg),transparent 25%)}
.fi{display:flex;align-items:center;gap:14px;padding:12px 20px;border-bottom:1px solid var(--line)}.fi>svg{width:20px;height:20px;flex:none;color:var(--mute)}.fi input{flex:1;min-width:0;border:0;background:none;outline:0;box-shadow:none;color:var(--ink);font:600 22px/1.2 Archivo,system-ui,sans-serif;min-height:44px}.fl{overflow:auto;overscroll-behavior:contain}.fl .gl{padding:8px 20px}.fl .gl[aria-selected=true]{background:color-mix(in srgb,var(--ink),transparent 92%)}.fl .leer{padding:24px 20px;color:var(--mute)}.finder>p{padding:10px 20px 12px;color:var(--mute);font-size:13px}
@media(min-width:761px) and (max-width:1240px){.fav{right:-24px;width:24px}.sp-index{gap:0 26px}.sp-ik{flex-direction:column;gap:0}.lib .sp-werkz{flex-wrap:wrap}.sp-skopf,.sp-lang>a{grid-template-columns:minmax(130px,1.100fr) minmax(0,2fr) minmax(90px,.8fr) minmax(130px,1fr)}:is(.sp-skopf>:nth-child(4),.sp-skopf>:nth-child(6),.sp-sm,.sp-st){display:none}}
@media(min-width:761px) and (max-width:980px){.sp-index{grid-template-columns:repeat(2,minmax(0,1fr))}.sp-index section{margin-bottom:22px}}
@media(max-height:680px),(hover:none){.sp-mf.sp-unten{position:static}}
@media(hover:none),(max-width:760px){.fav{opacity:.55;width:44px;right:-14px}.sp-kurz>a,.sp-lang>a{min-height:46px;padding-right:38px}}
@media(max-width:760px){
.sp-werkz{flex-direction:column;align-items:stretch;gap:0;margin:4px 0 12px}.sp-zf,.sp-ff{overflow-x:auto;scrollbar-width:none;margin-inline:calc(var(--pad,16px)*-1);padding:0 var(--pad,16px)}.sp-ff::before{display:none}.sp-zf::-webkit-scrollbar,.sp-ff::-webkit-scrollbar{display:none}.sp-sort{margin:0}.sp-sort select{text-align:left;padding:0;margin-left:-4px}.sp-werkz>.btn{margin:0 0 0 -10px;align-self:flex-start}
.sp-index{grid-template-columns:minmax(0,1fr);gap:22px}.sp-skopf{display:none}
.sp-lang>a{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;padding-block:10px}.sp-lang .sp-sd{grid-row:2;grid-column:1/-1;white-space:normal;font-size:14px}.sp-lang .sp-sw{grid-row:1;grid-column:2}:is(.sp-sm,.sp-sx,.sp-st){display:none}.sp-lang .fav{height:46px}
.sp-mf,.sp-bk{grid-template-columns:minmax(0,1fr);gap:14px}.sp-ms{padding-top:62px}.sp-ms canvas{left:-12.500%;height:150px}
.sp-mf.sp-unten{order:0;margin-block:0 18px;padding-block:0 16px;background:linear-gradient(var(--line),var(--line)) bottom/calc(100% - 2*var(--pad,16px)) 1px no-repeat;position:static}.lib .sp-aus,.gebiet .sp-aus{order:1}.finder{margin-top:12px}
}
`);
}
