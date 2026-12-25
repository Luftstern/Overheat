/* Seiten, Teil 2: Rangliste, Profil, Statistik, Erfolge und das Verlaufsbild. Helfer kommen aus pages.js, die Zeichen (Profilbilder) aus core.js. */
{
  const { T, $, esc, h, num, games, byId } = CK, HEAT = CK.HEAT;
  const safe = f => { try { return f(); } catch (e) { console.warn(e); return null; } };
  const dur = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${num(m)} min` : `${num(Math.floor(m / 60))} h ${m % 60} min`; };
  const runden = n => `${num(n)} ${n === 1 ? T('Runde', 'round') : T('Runden', 'rounds')}`;
  const played = () => games.filter(g => g.par && CK.plays(g)), prozent = r => num(Math.round(r * 100)) + ' %';
  const datum = t => new Date(t).toLocaleDateString(CK.locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

  const avatar = CK.avatar;
  const balken = v => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%"></i></span>`;
  // Anteil vom Richtwert: der Balken reicht bis 150 %, der Strich darin ist der Richtwert
  const zielbalken = r => balken(r / 1.5).replace('"bar"', '"bar zb"');
  // Kästchen ablesen, mit Maus, Finger oder Pfeiltasten; spalte = Schritt nach links und rechts
  const lesen = (box, liste, zeig, ende, spalte = 1) => {
    let at = -1; const los = () => { liste[at]?.classList.remove('an'); at = -1; ende(); }, geh = i => { liste[at]?.classList.remove('an'); at = i; liste[i].classList.add('an'); zeig(liste[i]); };
    box.tabIndex = 0; for (const t of ['pointerover', 'pointerdown']) box.addEventListener(t, e => { const i = liste.indexOf(e.target.closest('i')); if (i >= 0) geh(i); });
    box.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') los(); }); box.addEventListener('blur', los);
    box.addEventListener('keydown', e => { const d = { ArrowLeft: -spalte, ArrowRight: spalte, ArrowUp: spalte > 1 ? -1 : 0, ArrowDown: spalte > 1 ? 1 : 0 }[e.key]; if (!d) return; e.preventDefault(); geh(at < 0 ? liste.length - 1 : Math.max(0, Math.min(liste.length - 1, at + d))); });
  };
  // Trend eines Verlaufs in Prozent: die letzten bis zu fünf Runden gegen die ersten. null = zu wenig Runden
  const trend = (g, p) => { if (p.length < 4) return null; const k = Math.min(5, Math.floor(p.length / 2)), av = a => a.reduce((s, x) => s + x.s, 0) / a.length, o = av(p.slice(0, k)), n = av(p.slice(-k)); return o ? Math.round((g.better === 'low' ? o - n : n - o) / Math.abs(o) * 100) : null; };
  const plus = d => (d > 0 ? '+' : d < 0 ? '−' : '±') + num(Math.abs(d)) + '\u00a0%';
  // Name links, Wert rechts, eine Linie je Zeile
  const werte = l => `<dl class="wl">${l.map(([n, w]) => `<div><dt>${n}</dt><dd>${w}</dd></div>`).join('')}</dl>`;
  const sub = at => `<div role="navigation" class="tabs sub" aria-label="${T('Profilseiten', 'Profile pages')}">${[['profil', T('Profil', 'Profile')], ['statistik', T('Statistik', 'Statistics')], ['erfolge', T('Erfolge', 'Achievements')]].map(([i, n]) => `<a href="#${i}"${i === at ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div>`;

  const own = () => { const d = CK.S.data.profil; return d && typeof d === 'object' ? d : (CK.S.data.profil = {}); };
  const me = () => { const p = CK.board && CK.board.profile && safe(() => CK.board.profile.get()) || {}; return { name: String(p.name || own().name || ''), avatar: String(own().avatar || p.avatar || 'krabbe'), joined: !!p.joined }; };
  const setMe = p => { const r = CK.board && CK.board.profile ? safe(() => CK.board.profile.set(p)) : null; if (r && r.ok === false) return r; Object.assign(own(), p); CK.save(); return { ok: true, name: p.name }; };

  /* ---------- Verlauf als Linie. Ablesen mit Maus, Finger oder Pfeiltasten ---------- */
  const ticks = (a, b) => { const r = (b - a) / 4 || 1, p = 10 ** Math.floor(Math.log10(r)), st = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= r) || r, o = []; for (let v = Math.ceil(a / st) * st; v <= b + st * 1e-6; v += st) o.push(+v.toPrecision(10)); return o; };
  const chart = (pts, { fmt, target, label, marke, titel }) => { // marke(a, b): a besser als b, zeichnet den besten Wert bis dahin; titel(p, i): zweite Zeile beim Ablesen
    const box = h(`<div class="chart"><svg tabindex="0" role="img"></svg><div class="tip" hidden></div></div>`), svg = $('svg', box), tip = $('.tip', box), v = pts.map(p => p.s); let W = 0, at = -1, X, Y;
    svg.setAttribute('aria-label', label);
    let lo = Math.min(...v), hi = Math.max(...v); const eng = hi - lo || Math.abs(hi) * .2 || 1; if (target && Math.abs(target.v - (lo + hi) / 2) < eng * 2.5) { lo = Math.min(lo, target.v); hi = Math.max(hi, target.v); } else target = null; const pad = (hi - lo || Math.abs(hi) * .2 || 1) * .12; lo = lo >= 0 ? Math.max(0, lo - pad) : lo - pad; hi += pad;
    const draw = () => {
      const w = Math.round(box.clientWidth); if (!w || w === W) return; W = w; const H = w < 500 ? 220 : 280, tk = ticks(lo, hi).map(t => [t, fmt(t)]).filter((t, i, a) => !i || t[1] !== a[i - 1][1]), L = Math.min(96, Math.max(...tk.map(t => t[1].length)) * 7.6 + 12), R = 6, B = 30, top = 24;
      X = i => pts.length < 2 ? (L + W - R) / 2 : L + 10 + i / (pts.length - 1) * (W - L - R - 16); Y = s => top + (hi - s) / (hi - lo) * (H - top - B);
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.s).toFixed(1)}`).join(''), date = t => new Date(t).toLocaleDateString(CK.locale, { day: 'numeric', month: 'short' });
      let m = v[0]; const re = marke && pts.length > 2 ? v.map((s, i) => { if (marke(s, m)) m = s; return i ? `H${X(i).toFixed(1)}V${Y(m).toFixed(1)}` : `M${X(0).toFixed(1)} ${Y(m).toFixed(1)}`; }).join('') : '';
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
      svg.innerHTML = `${tk.map(([t, s]) => `<path class="gr" d="M${L} ${Y(t)}H${W - R}"/><text x="${L - 9}" y="${Y(t) + 5}" text-anchor="end">${esc(s)}</text>`).join('')}${target ? `<path class="zi" d="M${L} ${Y(target.v)}H${W - R}"/><text class="zt" x="${W - R}" y="${Y(target.v) - 8}" text-anchor="end">${esc(target.label)}</text>` : ''}${re ? `<path class="re" d="${re}"/>` : ''}<path class="li" d="${d}"/>${pts.length < 26 ? pts.map((p, i) => `<circle class="pu" cx="${X(i)}" cy="${Y(p.s)}" r="3"/>`).join('') : ''}<path class="cu" d=""/><circle class="cp" r="5"/><text x="${L}" y="${H - 6}">${date(pts[0].t)}</text>${pts.length > 1 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${date(pts[pts.length - 1].t)}</text>` : ''}`;
      svg.dataset.b = H - B; if (at >= 0) show(at);
    };
    const show = i => {
      at = i; if (i < 0) { tip.hidden = true; $('.cu', svg)?.setAttribute('d', ''); $('.cp', svg)?.classList.remove('an'); return; }
      const p = pts[i], x = X(i), y = Y(p.s); $('.cu', svg).setAttribute('d', `M${x} 10V${svg.dataset.b || 290}`); $('.cp', svg).classList.add('an'); $('.cp', svg).setAttribute('cx', x); $('.cp', svg).setAttribute('cy', y);
      tip.hidden = false; tip.innerHTML = `<b>${esc(fmt(p.s))}</b>${titel ? titel(p, i) : `${T('Runde', 'Round')} ${i + 1}, ${new Date(p.t).toLocaleDateString(CK.locale)}`}`; tip.style.transform = `translate(${Math.min(W - tip.offsetWidth - 4, Math.max(4, x - tip.offsetWidth / 2))}px,${y > 90 ? y - tip.offsetHeight - 14 : y + 16}px)`;
    };
    const near = e => { if (!X) return; const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width; let b = 0; pts.forEach((_, i) => { if (Math.abs(X(i) - x) < Math.abs(X(b) - x)) b = i; }); show(b); };
    svg.addEventListener('pointermove', near); svg.addEventListener('pointerdown', near); svg.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') show(-1); }); svg.addEventListener('blur', () => show(-1)); svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) show(pts.length - 1); });
    svg.addEventListener('keydown', e => { const n = pts.length, to = { ArrowLeft: Math.max(0, (at < 0 ? n : at) - 1), ArrowRight: Math.min(n - 1, at + 1), Home: 0, End: n - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); show(to); });
    new ResizeObserver(draw).observe(box); return box;
  };
  const tabs = (items, sel, on, label) => { const e = h(`<div class="tabs" role="group" aria-label="${label}">${items.map(([i, n]) => `<button data-i="${i}" aria-pressed="${i === sel}">${n}</button>`).join('')}</div>`); e.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; e.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(b.dataset.i); }; return e; };
  const gameSelect = (list, sel) => `<select class="txt" aria-label="${T('Spiel', 'Game')}">${CK.gruppen().map(x => { const l = x.games.filter(g => list.includes(g)); return l.length ? `<optgroup label="${esc(x.name)}">${l.map(g => `<option value="${g.id}"${g.id === sel ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select>`;

  /* ---------- Rangliste ---------- */
  const lb = { tab: 'gesamt', game: '' }; let off = null;
  CK.pages.rangliste = param => {
    if (byId[param]) { lb.tab = 'spiel'; lb.game = param; }
    const B = CK.board, el = h(`<section class="page ich rl"><h1>${T('Rangliste', 'Leaderboard')}</h1><div class="rlk"></div><div class="wahl"></div><div class="rlg"><div><div class="liste" aria-live="polite"></div><div class="mit"></div></div><div class="woher"></div></div></section>`), list = $('.liste', el), wahl = $('.wahl', el), mit = $('.mit', el);
    let nr = 0, opts = null;
    const st = () => { const s = B && B.status || {}; return { online: !!(B && (s.online ?? B.online)), joined: !!s.joined }; };
    const daily = () => safe(() => CK.daily && CK.daily.today && CK.daily.today()) || (CK.pages.daily ? { gameId: 'eruption', variant: 'std' } : null);
    const foot = () => {
      const s = st(); if (!s.joined && $('.netz', mit)) return; mit.replaceChildren(); // offenes Formular nicht unter den Fingern wegnehmen
      if (!s.online) mit.append(h(`<div><h2>${T('Keine Verbindung', 'Offline')}</h2><p>${CK.cloud ? T('Die Rangliste antwortet gerade nicht. Hier stehen nur deine eigenen Werte.', 'The leaderboard is not responding right now. Only your own scores show up here.') : T('Hier stehen nur deine eigenen Werte. Andere Spieler siehst du auf <a href="https://luftstern.github.io/Overheat/" target="_blank" rel="noopener">luftstern.github.io/Overheat</a>.', 'Only your own scores show up here. You see other players at <a href="https://luftstern.github.io/Overheat/" target="_blank" rel="noopener">luftstern.github.io/Overheat</a>.')}</p></div>`));
      else if (!s.joined && B.panel) { const p = h(`<div><h2>${T('Du stehst noch nicht in der Liste', 'You are not on the board yet')}</h2><p>${T('Deine Werte sieht bisher niemand außer dir. Mach mit, wenn andere sie sehen dürfen.', 'So far only you can see your scores. Join if others may see them.')}</p><div class="acts"><button class="btn go">${T('Mitmachen', 'Join')}</button></div></div>`); $('button', p).onclick = () => { const x = safe(() => B.panel()); if (x) p.replaceChildren(x); }; mit.append(p); }
    };
    const paint = (rows, fmt, empty) => {
      if (!rows.length) return list.replaceChildren(h(`<div class="nix"><p>${empty}</p><a class="btn" href="#${lb.tab === 'spiel' ? lb.game : lb.tab === 'tag' && CK.pages.daily ? 'daily' : 'spiele'}">${lb.tab === 'spiel' ? T('Runde spielen', 'Play a round') : lb.tab === 'tag' ? T('Tageslauf starten', 'Start the Daily Run') : T('Spiel aussuchen', 'Pick a game')}</a></div>`));
      const solo = !st().online, my = me().name, extra = lb.tab === 'gesamt' ? [T('Spiele', 'Games'), r => r.games ? num(r.games) : ''] : lb.tab === 'spiel' ? [T('Datum', 'Date'), r => r.at ? datum(r.at) : ''] : null;
      const t = h(`<table class="table rang"><thead><tr><th class="n">${T('Rang', 'Rank')}</th><th><span class="sr">${T('Zeichen', 'Icon')}</span></th><th>${T('Name', 'Name')}</th>${extra ? `<th class="n ex">${extra[0]}</th>` : ''}<th class="n">${lb.tab === 'spiel' ? T('Wert', 'Score') : T('Punkte', 'Points')}</th></tr></thead><tbody></tbody></table>`);
      $('tbody', t).append(...rows.flatMap((r, i) => {
        const e = h(`<table><tbody><tr${r.me ? ' class="me"' : ''}><td class="n">${solo ? '–' : r.rank || T('ab 101', '101+')}</td><td class="az">${avatar(r.me && solo ? me().avatar : r.avatar)}</td><td class="nk"><span class="nm"></span>${r.me ? ` <small>${T('du', 'you')}</small>` : ''}</td>${extra ? `<td class="n ex">${extra[1](r)}</td>` : ''}<td class="n pt"></td></tr></tbody></table>`).querySelector('tr');
        $('.nm', e).textContent = (r.me && solo ? my : r.name) || (r.me ? my || T('Kein Name', 'No name') : T('Ohne Namen', 'No name')); $('.pt', e).textContent = fmt(r);
        const weg = i && r.me && !solo && (!r.rank || r.rank > i + 1 && r.rank > rows[i - 1].rank + 1); // eigener Platz weiter unten: Lücke zeigen
        return weg ? [h(`<table><tbody><tr class="luecke" aria-hidden="true"><td class="n">…</td><td colspan="2"></td>${extra ? '<td class="ex"></td>' : ''}<td></td></tr></tbody></table>`).querySelector('tr'), e] : [e];
      }));
      list.replaceChildren(t); const i = rows.findIndex(r => r.me), v = rows[i - 1]; // wer direkt vor dir steht
      if (!solo && v && v.rank && rows[i].rank === v.rank + 1) { const p = h('<p class="vordir"></p>'), n = v.name || T('Ohne Namen', 'No name'); p.textContent = lb.tab === 'spiel' ? T(`Vor dir auf Platz ${v.rank}: ${n} mit ${fmt(v)}.`, `Ahead of you at rank ${v.rank}: ${n} with ${fmt(v)}.`) : T(`Bis zu Platz ${v.rank} (${n}) fehlen dir ${num(Math.max(0, v.score - rows[i].score))} Punkte.`, `You are ${num(Math.max(0, v.score - rows[i].score))} points behind rank ${v.rank} (${n}).`); list.prepend(p); }
    };
    const load = async () => {
      const mine = ++nr; foot(); if (!list.children.length) list.innerHTML = `<p class="mute">${T('Lädt', 'Loading')}</p>`;
      let rows = [], fmt = r => num(r.score), empty = '';
      try {
        if (!B) { const n = played().length; if (lb.tab === 'gesamt' && n) rows = [{ me: true, avatar: me().avatar, score: Math.round(played().reduce((a, g) => a + Math.min(1.5, CK.bestRatio(g)) * 100, 0)) }]; }
        if (lb.tab === 'gesamt') { if (B) rows = await B.overall(50); empty = T('Spiel eine Runde, dann bekommst du Punkte.', 'Play a round to earn points.'); }
        else if (lb.tab === 'tag') { const d = daily(); if (d && B) { rows = await B.daily.top({ gameId: d.gameId, variant: d.variant, limit: 50 }); fmt = r => byId[d.gameId] ? CK.fmt(byId[d.gameId], r.score) : num(r.score); } empty = st().online ? T('Heute hat hier noch niemand gespielt.', 'Nobody has played today yet.') : T('Du hast heute noch nicht mitgespielt.', 'You have not played today yet.'); }
        else { const g = byId[lb.game], v = CK.variant(g, opts); if (B) rows = await B.top(g.id, v, 50); else { const r = CK.record(g, v); if (r) rows = [{ me: true, avatar: me().avatar, score: r.best }]; } fmt = r => CK.fmt(g, r.score); empty = st().online ? T('In dieser Einstellung gibt es noch keinen Wert. Du kannst der Erste sein.', 'No score for this setting yet. You can be the first.') : T('In dieser Einstellung hast du noch keinen Rekord.', 'You have no record for this setting yet.'); }
      } catch (e) { console.warn(e); empty = T('Die Liste ließ sich gerade nicht laden. Versuch es gleich noch einmal.', 'The list could not be loaded. Try again in a moment.'); }
      if (mine === nr) paint(Array.isArray(rows) ? rows : [], fmt, empty);
    };
    const pickUi = () => {
      wahl.replaceChildren(); list.replaceChildren(); $('.woher', el).replaceChildren(...(lb.tab === 'gesamt' ? [points()].filter(Boolean) : []));
      if (lb.tab === 'gesamt') wahl.append(h(`<p class="mute">${T('Für jedes Spiel zählt dein bester Wert im Verhältnis zum Richtwert, höchstens 150 Punkte pro Spiel.', 'For each game your best score counts relative to its target, up to 150 points per game.')}</p>`));
      else if (lb.tab === 'tag') { const d = daily(), g = d && byId[d.gameId]; wahl.append(d ? h(`<div class="heute"><p class="mute">${g ? T(`Heute spielen alle dieselbe Runde ${esc(g.name)}.`, `Everyone plays the same round of ${esc(g.name)} today.`) : T('Heute spielen alle dieselben Spiele mit denselben Aufgaben.', 'Everyone plays the same games with the same tasks today.')}</p><a class="btn go" href="#${CK.pages.daily ? 'daily' : g.id}">${T('Mitspielen', 'Play')}</a></div>`) : h(`<p class="mute">${T('Heute gibt es keinen Tageslauf.', 'There is no Daily Run today.')}</p>`)); }
      else {
        const all = games.filter(g => g.par); if (!byId[lb.game] || !byId[lb.game].par) lb.game = (CK.recentGames().find(g => g.par) || all[0]).id;
        const g = byId[lb.game]; if (!opts || opts.$ !== g.id) { const b = CK.bestOf(g); opts = { ...CK.optsOf(g), $: g.id }; if (b) for (const c of cross(g)) if (CK.variant(g, { ...opts, ...c }) === b.v) { opts = { ...opts, ...c }; break; } }
        const s = h(`<label class="sort"><span>${T('Spiel', 'Game')}</span>${gameSelect(all, g.id)}</label>`); $('select', s).onchange = e => { lb.game = e.target.value; pickUi(); load(); $('select', wahl).focus(); }; wahl.append(s);
        for (const d of (g.opts || []).filter(d => d.record !== false && (!d.when || d.when(opts)))) { const o = h(`<label class="sort" data-opt="${esc(d.id)}"><span>${esc(d.label)}</span><select class="txt">${d.values.map(([v, n], i) => `<option value="${i}"${v === opts[d.id] ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`); $('select', o).onchange = e => { opts[d.id] = d.values[e.target.value][0]; pickUi(); load(); const s = $(`[data-opt="${d.id}"] select`, wahl); if (s) s.focus(); }; wahl.append(o); }
        wahl.append(h(`<a class="btn" href="#${g.id}">${T('Spielen', 'Play')}</a>`));
      }
    };
    $('.rlk', el).append(tabs([['gesamt', T('Gesamt', 'Overall')], ['tag', T('Tageslauf', 'Daily Run')], ['spiel', T('Pro Spiel', 'Per game')]], lb.tab, i => { lb.tab = i; pickUi(); load(); }, T('Welche Liste', 'Which board')));
    pickUi(); load(); if (off) off(); off = B && B.onChange ? safe(() => B.onChange(() => { if (el.isConnected) load(); })) : null; if (B && B.ready) Promise.resolve(B.ready).then(() => { if (el.isConnected) load(); }, () => { }); return el;
  };
  // Woraus sich die eigenen Punkte zusammensetzen
  const points = () => {
    const a = played().map(g => ({ g, p: Math.round(Math.min(1.5, CK.bestRatio(g)) * 100) })).sort((a, b) => b.p - a.p), e = h('<div></div>'); if (!a.length) return null;
    const max = 10, leer = games.filter(g => g.par && !CK.plays(g)), rest = leer.length; e.append(h(`<h2>${T('Deine Punkte', 'Your points')}</h2>`), h(`<table class="table"><thead><tr><th>${T('Spiel', 'Game')}</th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${a.slice(0, max).map(x => `<tr><td><a href="#${x.g.id}">${esc(x.g.name)}</a></td><td class="n">${num(x.p)}</td></tr>`).join('')}</tbody></table>`));
    const p = [a.length > max ? T(`Dazu ${num(a.slice(max).reduce((s, x) => s + x.p, 0))} aus ${a.length - max} weiteren Spielen.`, `Plus ${num(a.slice(max).reduce((s, x) => s + x.p, 0))} from ${a.length - max} more games.`) : '', rest ? `${T('Noch ohne Wert:', 'No score yet:')} ${leer.slice(0, 3).map(g => `<a href="#${g.id}">${esc(g.name)}</a>`).join(', ')}${rest > 3 ? T(` und ${rest - 3} weitere`, ` and ${rest - 3} more`) : ''}.` : ''].filter(Boolean).join(' '); if (p) e.append(h(`<p class="mute">${p}</p>`)); return e;
  };
  const cross = g => (g.opts || []).filter(d => d.record !== false).reduce((a, d) => a.length > 2000 ? a : a.flatMap(o => d.values.map(([v]) => ({ ...o, [d.id]: v }))), [{}]);
  CK.on && CK.on('route', () => { if (off && !document.querySelector('.rl')) { off(); off = null; } });

  /* ---------- Kalender ---------- */
  const calendar = () => {
    const S = CK.S, W = 26, now = new Date(), mon = new Date(now); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7 - (W - 1) * 7); const wd = i => new Date(2024, 0, 1 + i).toLocaleDateString(CK.locale, { weekday: 'short' }).slice(0, 2); let cols = '', months = '', last = -1, sum = 0, days = 0; const fMon = new Intl.DateTimeFormat(CK.locale, { month: 'short' }), fTag = new Intl.DateTimeFormat(CK.locale, { weekday: 'long', day: 'numeric', month: 'long' });
    for (let w = 0; w < W; w++) { let c = ''; for (let d = 0; d < 7; d++) { const x = new Date(mon); x.setDate(mon.getDate() + w * 7 + d); const fut = x > now && CK.day(x) !== CK.day(now), n = +S.days[CK.day(x)] || 0; if (n) { sum += n; days++; } if (!d) { months += `<span>${x.getMonth() !== last && x.getDate() < 8 ? fMon.format(x) : ''}</span>`; last = x.getMonth(); } c += fut ? '<i class="fut"></i>' : `<i${n ? ` style="--k:${CK.heat(.34 + .5 * Math.min(1, n / 25) ** .7)}"` : ''}${CK.day(x) === CK.day(now) ? ' class="heute"' : ''} data-t="${fTag.format(x)}: ${n ? runden(n) : T('nicht gespielt', 'not played')}"></i>`; } cols += `<div>${c}</div>`; }
    const text = days ? T(`In den letzten ${W} Wochen an ${days} ${days === 1 ? 'Tag' : 'Tagen'} gespielt, zusammen ${runden(sum)}.`, `Played on ${days} ${days === 1 ? 'day' : 'days'} in the last ${W} weeks, ${runden(sum)} in total.`) : T('Jedes Feld ist ein Tag. Je mehr Runden, desto kräftiger die Farbe.', 'Each square is a day. The more rounds, the stronger the colour.');
    const e = h(`<div class="kal"><div class="kw"><div class="kd">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span>${i % 2 ? '' : wd(i)}</span>`).join('')}</div><div class="kg" role="img" aria-label="${text} ${T('Pfeiltasten zeigen einzelne Tage.', 'Arrow keys show single days.')}"><div class="km">${months}</div><div class="kc">${cols}</div></div></div><p class="mute" aria-live="polite">${text}</p></div>`), p = $('p', e);
    lesen($('.kg', e), [...e.querySelectorAll('.kc i:not(.fut)')], x => { p.textContent = x.dataset.t; }, () => { p.textContent = text; }, 7); return e;
  };

  /* ---------- Profil ---------- */
  CK.pages.profil = () => {
    const S = CK.S, l = CK.level(), r = CK.rank(), P = CK.progress || {}, title = [safe(() => P.title && P.title())].find(x => x && x !== r.name) || '', on = played(), par = games.filter(g => g.par), ach = achs();
    const el = h(`<section class="page ich prof">${sub('profil')}
      <div class="pk"><button class="pa" aria-label="${T('Zeichen ändern', 'Change icon')}"></button><div class="pn"><h1></h1>
        <form hidden><input class="txt" maxlength="20" aria-label="${T('Spitzname', 'Nickname')}" autocomplete="nickname" spellcheck="false"><button class="btn go">${T('Speichern', 'Save')}</button></form><p class="fehl" role="alert"></p>
        <p class="lv">Level ${l.l}, ${esc(r.name)}${title ? `, ${esc(title)}` : ''}</p>${balken(l.have / l.need)}<small>${T(`${num(l.have)} von ${num(l.need)} ${HEAT} bis Level ${l.l + 1}`, `${num(l.have)} of ${num(l.need)} ${HEAT} to level ${l.l + 1}`)}</small>
        <div class="acts"><button class="btn small" id="umb"></button><button class="btn small" id="zei" aria-expanded="false" aria-controls="zeichen">${T('Zeichen ändern', 'Change icon')}</button><button class="btn small" id="fig" aria-expanded="false" aria-controls="figuren">${T('Titel wählen', 'Choose a title')}</button></div></div>
        ${werte([[T('Runden', 'Rounds'), num(S.rounds)], [T('Spielzeit', 'Play time'), dur(S.ms)], [T('Tage in Folge', 'Days in a row'), num(CK.streak())], [T('Gespielte Spiele', 'Games played'), T(`${on.length} von ${par.length}`, `${on.length} of ${par.length}`)], [T('Erfolge', 'Achievements'), T(`${ach.filter(a => a.on).length} von ${ach.length}`, `${ach.filter(a => a.on).length} of ${ach.length}`)]])}</div>
      <div id="zeichen" hidden><h2>${T('Dein Zeichen', 'Your icon')}</h2><div class="figs" role="group" aria-label="${T('Zeichen wählen', 'Choose an icon')}"></div></div>
      <div id="figuren" hidden><h2>${T('Titel', 'Title')}</h2><div class="titel"></div></div>
      <h2>${T('Beste Spiele', 'Best games')}</h2>${on.length ? `${bestTab(on.map(g => ({ g, r: CK.bestRatio(g), b: CK.bestOf(g) })).sort((a, b) => b.r - a.r).slice(0, 5))}<a class="link" href="#statistik">${T('Alle Bestwerte in der Statistik', 'All best scores in statistics')}</a>` : `<p class="mute">${T('Noch keine Werte. Nach einer Runde steht hier dein Rekord.', 'No scores yet. After one round your record shows up here.')}</p><div class="acts los"><a class="btn go" href="#tipptest">${T('Tipptest starten', 'Start the Typing Test')}</a><a class="btn" href="#spiele">${T('Alle Spiele', 'All games')}</a></div>`}
      <h2>${T('Rang', 'Rank')}</h2><div class="leiter"></div>${r.next ? `<p class="mute rn">${r.next - l.l === 1 ? T('Noch ein Level bis', 'One more level to') : T(`Noch ${r.next - l.l} Level bis`, `${r.next - l.l} levels to`)} ${esc(CK.RANKS[r.i + 1][1])}.</p>` : ''}
      <div class="pu2"><div><h2>${T('Deine Tage', 'Your days')}</h2><div class="kalp"></div></div><div class="serie"></div></div>
      <h2>${T('Neueste Erfolge', 'Latest achievements')}</h2><div class="nea"></div>${naechste(ach).length ? `<h2>${T('Als Nächstes', 'Next up')}</h2><div class="nae"></div>` : ''}<a class="link" href="#erfolge">${T('Alle Erfolge', 'All achievements')}</a>
      <h2>${T('Konto', 'Account')}</h2><p class="konto"></p><a class="link kl" href="#optionen/konto"></a></section>`);
    // Konto: wo der Spielstand liegt und wie man ihn mitnimmt
    const ks = safe(() => CK.board.status) || {}; $('.konto', el).textContent = ks.google ? T('Du bist mit Google angemeldet. Dein Spielstand ist auf allen Geräten da, auf denen du dich anmeldest.', 'You are signed in with Google. Your progress follows you to every device you sign in on.') : T(`Du brauchst kein Konto. Dein Spielstand liegt in diesem Browser. ${CK.cloud ? 'Mit einer Anmeldung nimmst du ihn auf andere Geräte mit.' : 'Den Code dafür, ihn mitzunehmen, gibt es in den Optionen.'}`, `You do not need an account. Your progress is stored in this browser. ${CK.cloud ? 'Sign in to take it to other devices.' : 'The options have a code to take it with you.'}`);
    $('.kl', el).textContent = ks.google ? T('Konto verwalten', 'Manage account') : CK.cloud ? T('Mit Google anmelden', 'Sign in with Google') : T('Sicherung ansehen', 'View backup');
    const pa = $('.pa', el), nm = $('h1', el), form = $('form', el), inp = $('input', form), umb = $('#umb', el), err = $('.fehl', el), figs = $('.figs', el);
    const paint = () => { const x = me(); pa.innerHTML = avatar(x.avatar); nm.textContent = x.name || T('Ohne Namen', 'No name'); umb.textContent = x.name ? T('Umbenennen', 'Rename') : T('Namen geben', 'Choose a name'); }; paint();
    const edit = on => { form.hidden = !on; nm.hidden = on; err.textContent = ''; if (on) { inp.value = me().name; inp.focus(); inp.select(); } else umb.focus(); };
    umb.onclick = () => edit(form.hidden); inp.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); edit(false); } };
    form.onsubmit = e => { e.preventDefault(); const n = [...inp.value.replace(/\s+/g, ' ').trim()].slice(0, 20).join(''); if (n.length < 2) { err.textContent = T('Der Name braucht mindestens 2 Zeichen.', 'The name needs at least 2 characters.'); return inp.focus(); } const q = setMe({ name: n }); if (q.ok === false) { err.textContent = q.error || T('Dieser Name geht nicht.', 'This name does not work.'); return inp.focus(); } paint(); edit(false); };
    figs.append(...CK.AVATARS.map(({ id, name }) => { const need = safe(() => P.avatarNeed && P.avatarNeed(id)), b = h(`<button aria-pressed="${me().avatar === id}"${need ? ' disabled' : ''}>${avatar(id)}<span>${name}${need ? `<small>${esc(need)}</small>` : ''}</span></button>`); b.onclick = () => { setMe({ avatar: id }); CK.sound('key'); figs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); CK.fx.pop(pa); }; return b; }));
    // Zwei Auswahlbereiche unter dem Kopf, immer nur einer offen
    const falt = [['#zei', '#zeichen'], ['#fig', '#figuren']].map(([k, b]) => [$(k, el), $(b, el)]), auf = i => falt.forEach(([k, b], j) => { const on = j === i && b.hidden; b.hidden = !on; k.setAttribute('aria-expanded', on); if (on && j) { const t = P.titles && safe(() => P.titles()); $('.titel', el).replaceChildren(...(t ? [t] : [])); } });
    falt.forEach(([k], i) => { k.onclick = () => auf(i); }); pa.onclick = () => { auf(0); if (!falt[0][1].hidden) ($('[aria-pressed=true]', figs) || $('button', figs)).focus(); };
    el.addEventListener('keydown', e => { const i = falt.findIndex(f => !f[1].hidden); if (e.key === 'Escape' && i >= 0 && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); auf(i); falt[i][0].focus(); } });
    const s = CK.streak(), sc = P.streakCard && safe(() => P.streakCard()); $('.serie', el).append(sc || h(`<p>${s ? T(`Du spielst seit ${s} ${s === 1 ? 'Tag' : 'Tagen'} in Folge.`, `You have played ${s} ${s === 1 ? 'day' : 'days'} in a row.`) : T('Spiel heute eine Runde, dann startet deine Serie.', 'Play a round today to start a streak.')}</p>`)); if (P.ladder) { const x = safe(() => P.ladder()); if (x) $('.leiter', el).append(x); }
    $('.kalp', el).append(calendar());
    const a = ach.filter(x => x.on).sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 3); $('.nea', el).append(a.length ? erfolge(a) : h(`<p class="mute">${T('Noch keine. Deine erste Runde bringt den ersten.', 'None yet. Your first round brings the first one.')}</p>`)); $('.nae', el)?.append(erfolge(naechste(ach), true));
    return el;
  };

  /* ---------- Statistik ---------- */
  const haupt = g => Object.entries(CK.S.games[g.id] || {}).filter(([, r]) => r.hist.length).sort((a, b) => b[1].n - a[1].n); // Einstellungen, meistgespielte zuerst
  const meist = g => (haupt(g)[0] || [0, { hist: [] }])[1].hist;
  // Kleine Verlaufslinie (höchstens zwölf gemittelte Punkte) der meistgespielten Einstellung samt Trend, führt zum großen Verlauf. Oben ist immer besser.
  const linie = g => {
    const p = meist(g), d = trend(g, p); if (d === null) return '–';
    const k = Math.min(12, p.length), v = Array.from({ length: k }, (_, i) => { const a = p.slice(Math.floor(i * p.length / k), Math.floor((i + 1) * p.length / k)); return a.reduce((s, x) => s + x.s, 0) / a.length * (g.better === 'low' ? -1 : 1); }), lo = Math.min(...v), hi = Math.max(...v);
    return `<a href="#statistik/${g.id}" aria-label="${T('Verlauf', 'Progress')} ${esc(g.name)}: ${plus(d)}"><svg viewBox="0 0 60 20" aria-hidden="true"><path d="${v.map((s, i) => `${i ? 'L' : 'M'}${(1 + i / (v.length - 1) * 58).toFixed(1)} ${(hi > lo ? 2 + (hi - s) / (hi - lo) * 16 : 10).toFixed(1)}`).join('')}"/></svg><span>${plus(d)}</span></a>`;
  };
  // Form über alle Spiele: je Woche der Schnitt aller Runden, jede gemessen am eigenen Schnitt in genau dieser Einstellung (1 = wie immer)
  const form = () => {
    const w = new Map(); for (const g of played()) for (const [, { hist }] of haupt(g)) { if (hist.length < 4) continue; const m = hist.reduce((s, x) => s + x.s, 0) / hist.length; if (!(m > 0)) continue;
      for (const x of hist) { if (!(x.t > 0) || !(x.s > 0 || g.better !== 'low')) continue; const d = new Date(x.t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); const k = CK.day(d), e = w.get(k) || { t: +d, s: 0, n: 0 }; e.s += g.better === 'low' ? m / x.s : x.s / m; e.n++; w.set(k, e); } }
    return [...w.values()].sort((a, b) => a.t - b.t).slice(-26).map(e => ({ ...e, s: e.s / e.n }));
  };
  // Rekorde als Tabelle; mit gruppen steht über jeder Spielgruppe ihr Name
  const bestTab = (l, gruppen) => { const zeile = ({ g, r, b }) => `<tr><td><a href="#${g.id}">${esc(g.name)}</a></td><td>${esc(CK.fmt(g, b.r.best))}</td><td class="desk mute">${esc(CK.variantName(g, b.v)) || '–'}</td><td class="vr"><span>${zielbalken(r)}<span>${prozent(r)}</span></span></td><td class="desk tr">${linie(g)}</td><td class="desk n mute">${num(CK.plays(g))}</td></tr>`;
    return `<table class="table best"><thead><tr><th>${T('Spiel', 'Game')}</th><th>${T('Rekord', 'Best')}</th><th class="desk">${T('Einstellung', 'Setting')}</th><th>${T('Vom Richtwert', 'Of target')}</th><th class="desk">${T('Trend', 'Trend')}</th><th class="desk n">${T('Runden', 'Rounds')}</th></tr></thead>${gruppen ? CK.gruppen().map(x => { const a = l.filter(y => x.games.includes(y.g)); return a.length ? `<tbody><tr class="gz"><th colspan="2" scope="rowgroup">${esc(x.name)}</th><td class="desk"></td><td></td><td class="desk"></td><td class="desk"></td></tr>${a.map(zeile).join('')}</tbody>` : ''; }).join('') : `<tbody>${l.map(zeile).join('')}</tbody>`}</table>`; };
  let verlauf = '';
  CK.pages.statistik = param => {
    const S = CK.S, on = played().map(g => ({ g, r: CK.bestRatio(g), b: CK.bestOf(g) })).sort((a, b) => b.r - a.r);
    if (!on.length) return h(`<section class="page ich stat">${sub('statistik')}<h1>${T('Statistik', 'Statistics')}</h1><div class="nix"><p>${T('Nach deiner ersten Runde stehen hier Bestwerte, Verlauf und Spielzeit.', 'After your first round you will find your best scores, progress and play time here.')}</p><div class="acts"><a class="btn go" href="#tipptest">${T('Tipptest starten', 'Start the Typing Test')}</a><a class="btn" href="#spiele">${T('Alle Spiele', 'All games')}</a></div></div></section>`);
    const gr = CK.gruppen().map(x => { const all = x.games.filter(g => g.par), a = on.filter(y => all.includes(y.g)), q = a.length ? a.reduce((s, y) => s + Math.min(1.5, y.r), 0) / a.length : 0; return all.length ? `<tr><td>${esc(x.name)}</td><td class="n mute">${T(`${a.length} von ${all.length}`, `${a.length} of ${all.length}`)}</td><td class="vr"><span>${zielbalken(q)}<span>${a.length ? prozent(q) : '–'}</span></span></td></tr>` : ''; }).join('');
    // Stärkste und schwächste Gruppe; dazu das Spiel, in dem dort am meisten drin ist
    const gs = CK.gruppen().map(x => { const a = on.filter(y => x.games.includes(y.g)); return { x, a, q: a.reduce((s, y) => s + Math.min(1.5, y.r), 0) / a.length }; }).filter(y => y.a.length).sort((a, b) => b.q - a.q), schw = gs[gs.length - 1], luft = schw.a[schw.a.length - 1];
    const satz = gs.length > 1 ? `<p class="stw">${T(`Am stärksten bist du bei ${esc(gs[0].x.name)}, am meisten Luft ist bei ${esc(schw.x.name)}.`, `You are strongest in ${esc(gs[0].x.name)}, with the most room to grow in ${esc(schw.x.name)}.`)} ${T('Fang dort an mit', 'Start there with')} <a href="#${luft.g.id}">${esc(luft.g.name)}</a> (${prozent(luft.r)}).</p>` : '';
    const el = h(`<section class="page ich stat">${sub('statistik')}<h1>${T('Statistik', 'Statistics')}</h1>${werte([[T('Runden', 'Rounds'), num(S.rounds)], [T('Spielzeit', 'Play time'), dur(S.ms)], [T('Tage in Folge', 'Days in a row'), num(CK.streak())], [T('Tasten', 'Keys'), num(S.keys)], [T('Klicks', 'Clicks'), num(S.clicks)], [T('Gespielte Spiele', 'Games played'), T(`${on.length} von ${games.filter(g => g.par).length}`, `${on.length} of ${games.filter(g => g.par).length}`)]])}
      <h2>${T('Verlauf', 'Progress')}</h2><div class="vl"></div>
      <div class="pu2 halb"><div><h2>${T('Stärken und Schwächen', 'Strengths and weaknesses')}</h2><table class="table grt"><thead><tr><th>${T('Gruppe', 'Group')}</th><th class="n">${T('Gespielt', 'Played')}</th><th>${T('Schnitt vom Richtwert', 'Average of target')}</th></tr></thead><tbody>${gr}</tbody></table>${satz}</div><div class="uhr"></div></div>
      <h2>${T('Bestwerte', 'Best scores')}</h2><p class="mute">${T('Der Strich im Balken ist der Richtwert. Der Trend vergleicht deine letzten Runden mit den ersten.', 'The mark in the bar is the target. The trend compares your latest rounds with your first ones.')}</p>${bestTab(on, true)}
      <div class="tast"></div><div class="tpan"></div></section>`);
    const vl = $('.vl', el), list = on.map(x => x.g); fo = form(), alle = fo.length > 2; let g = list.includes(byId[param]) ? byId[param] : list.includes(byId[verlauf]) ? byId[verlauf] : alle ? null : CK.recentGames().find(x => list.includes(x)) || list[0], v = null; // g = null: alle Spiele
    const draw = () => {
      verlauf = g ? g.id : ''; const all = g ? haupt(g) : []; if (!all.some(([k]) => k === v)) v = all[0] && all[0][0];
      const c = h(`<div><div class="wahl"><label class="sort"><span>${T('Spiel', 'Game')}</span>${gameSelect(list, verlauf)}</label>${all.length > 1 ? `<label class="sort"><span>${T('Einstellung', 'Setting')}</span><select class="txt" id="vv">${all.map(([k], i) => `<option value="${i}"${k === v ? ' selected' : ''}>${esc(CK.variantName(g, k) || k)}</option>`).join('')}</select></label>` : ''}</div></div>`);
      if (alle) $('select', c).prepend(h(`<option value=""${g ? '' : ' selected'}>${T('Alle Spiele', 'All games')}</option>`));
      $('select', c).onchange = e => { g = byId[e.target.value] || null; v = null; draw(); $('select', vl).focus(); }; if ($('#vv', c)) $('#vv', c).onchange = e => { v = all[e.target.value][0]; draw(); $('#vv', vl).focus(); };
      if (!g) {
        const tr = list.map(g => ({ g, d: trend(g, meist(g)) })).filter(x => x.d !== null).sort((a, b) => b.d - a.d), reihe = (n, l) => l.length ? `<p class="bew"><span class="mute">${n}</span> ${l.map(x => `<a href="#statistik/${x.g.id}">${esc(x.g.name)}</a> ${plus(x.d)}`).join(', ')}</p>` : '';
        const wo = p => `${T('Woche ab', 'Week of')} ${new Date(p.t).toLocaleDateString(CK.locale, { day: 'numeric', month: 'short' })}, ${runden(p.n)}`;
        c.append(h(`<p class="vt">${T('Deine Form je Woche. 100 % ist dein eigener Schnitt im jeweiligen Spiel.', 'Your form by week. 100 % is your own average in each game.')}</p>`), chart(fo, { fmt: prozent, target: { v: 1, label: T('Dein Schnitt', 'Your average') }, titel: wo, label: T('Form je Woche über alle Spiele. Pfeiltasten zeigen einzelne Wochen.', 'Form by week across all games. Arrow keys show single weeks.') }),
          h(`<div class="bews">${reihe(T('Wird besser:', 'Improving:'), tr.filter(x => x.d > 2).slice(0, 3))}${reihe(T('Lässt nach:', 'Slipping:'), tr.filter(x => x.d < -2).reverse().slice(0, 3))}</div>`),
          h(`<details><summary>${T('Als Tabelle', 'As a table')}</summary><div class="tabw"><table class="table"><tbody>${[...fo].reverse().map(p => `<tr><td>${wo(p)}</td><td class="n">${prozent(p.s)}</td></tr>`).join('')}</tbody></table></div></details>`));
      }
      if (v != null) {
        const r = S.games[g.id][v], p = r.hist, q = CK.ratio(g, r.best, v), i = Math.min(3, CK.medalOf(q) + 1), cut = [0, .5, .8, 1][i], pr = CK.parOf(g, v), tv = pr ? (g.better === 'low' ? pr / cut : pr * cut) : 0, f = x => CK.fmt(g, x);
        const d = trend(g, p) || 0;
        c.append(h(`<p class="vt">${p.length < 4 ? T('Ein paar Runden mehr, dann erkennst du hier, ob du besser wirst.', 'A few more rounds and you will see whether you are improving.') : d > 2 ? T(`Deine letzten Runden sind im Schnitt ${d} % besser als die ersten in diesem Verlauf.`, `Your latest rounds are ${d} % better on average than the first ones shown here.`) : d < -2 ? T(`Deine letzten Runden sind im Schnitt ${-d} % schwächer als die ersten in diesem Verlauf.`, `Your latest rounds are ${-d} % weaker on average than the first ones shown here.`) : T('Du spielst gleichmäßig, deine ersten und letzten Runden liegen dicht beieinander.', 'You play steadily: your first and latest rounds are close together.')}${g.better === 'low' ? ' ' + T('Weniger ist hier besser.', 'Lower is better here.') : ''}${p.length > 2 ? ` <span class="mute">${T('Die graue Linie ist der beste Wert bis dahin.', 'The grey line is the best score so far.')}</span>` : ''}</p>`),
          chart(p, { fmt: f, marke: (a, b) => CK.better(g, a, b), titel: (x, i) => `${T('Runde', 'Round')} ${i + 1}, ${new Date(x.t).toLocaleDateString(CK.locale)}${x.s === r.best ? T(', Rekord', ', record') : ''}`, target: tv ? { v: tv, label: T(`${CK.MEDALS[i]}: ${f(tv)}`, `${CK.MEDALS[i]}: ${f(tv)}`) } : null, label: T(`Verlauf der letzten ${p.length} Runden in ${g.name}. Pfeiltasten zeigen einzelne Runden.`, `Last ${p.length} rounds of ${g.name}. Arrow keys show single rounds.`) }),
          h(`<details><summary>${T('Als Tabelle', 'As a table')}</summary><div class="tabw"><table class="table"><tbody>${[...p].reverse().map((x, j) => `<tr><td>${T('Runde', 'Round')} ${p.length - j}</td><td>${datum(x.t)}</td><td class="n">${esc(f(x.s))}</td></tr>`).join('')}</tbody></table></div></details>`));
      }
      vl.replaceChildren(c);
    };
    draw(); const tw = typing(), kb = safe(tasten); if (kb) $('.tast', el).append(kb); $('.uhr', el).append(uhr()); if (tw) $('.tpan', el).append(tw); return el;
  };
  const typing = () => { const t = CK.typing; return t && t.panel ? safe(() => t.panel({ tasten: false })) : null; };

  // Die eigene Tastatur: je öfter du dich vertippst (oder je langsamer du bist), desto kräftiger die Farbe. Zahlen aus CK.S.data.typing.keys: Zeichen → [richtig, falsch, ms gesamt, gemessene Anschläge]
  const LAY = CK.EN ? ['`1234567890-=', 'qwertyuiop[]\\', "asdfghjkl;'", 'zxcvbnm,./'] : ['^1234567890ß´', 'qwertzuiopü+', 'asdfghjklöä#', '<yxcvbnm,.-'];
  const SHIFT = Object.fromEntries((CK.EN ? '~` !1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- += {[ }] |\\ :; "\' <, >. ?/' : '°^ !1 "2 §3 $4 %5 &6 /7 (8 )9 =0 ?ß `´ {7 [8 ]9 }0 \\ß *+ ~+ @q €e \'# >< |< ;, :. _-').split(' ').map(p => [p[0], p[1]]));
  const hell = c => { const [r, g, b] = [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2); return .21 * r + .72 * g + .07 * b > .2; }; // helle Taste braucht dunkle Schrift
  let sicht = 'err';
  const tasten = () => {
    const roh = CK.S.data.typing && CK.S.data.typing.keys; if (!roh || typeof roh !== 'object') return null; const m = {};
    for (const [c, k] of Object.entries(roh)) { if (!Array.isArray(k) || k.length !== 4 || !k.every(x => Number.isFinite(x) && x >= 0)) continue; const b = Object.hasOwn(SHIFT, c) ? SHIFT[c] : c.length === 1 && c.toLowerCase().length === 1 ? c.toLowerCase() : c, e = m[b] = m[b] || [0, 0, 0, 0]; k.forEach((v, i) => { e[i] += v; }); }
    const alle = Object.values(m), n = alle.reduce((s, k) => s + k[0] + k[1], 0); if (n < 30) return null;
    const mean = alle.reduce((s, k) => s + k[2], 0) / Math.max(1, alle.reduce((s, k) => s + k[3], 0)), OFF = [0, 1.5, 1.8, CK.EN ? 2.3 : 1.25], B = 15, Hh = 5, pos = [];
    LAY.forEach((r, y) => [...r].forEach((c, i) => pos.push([c, OFF[y] + i, y, 1]))); pos.push([' ', 4, 4, 6]);
    const val = k => !k || k[0] + k[1] < 3 ? 0 : sicht === 'err' ? Math.min(1, k[1] / (k[0] + k[1]) / .15) : k[3] ? Math.max(0, Math.min(1, (k[2] / k[3] / mean - .75) / .9)) : 0, name = c => c === ' ' ? T('Leertaste', 'Space') : c.toUpperCase().length === 1 ? c.toUpperCase() : c, say = k => sicht === 'err' ? T(`${num(k[1])} von ${num(k[0] + k[1])} falsch`, `${num(k[1])} of ${num(k[0] + k[1])} wrong`) : k[3] ? T(`${num(k[2] / k[3])} ms im Schnitt`, `${num(k[2] / k[3])} ms on average`) : '–';
    const el = h(`<div class="kb"><h2>${T('Deine Tastatur', 'Your keyboard')}</h2><div class="kbk"></div><div class="kbb" role="img">${pos.map(([c, x, y, b]) => `<i data-c="${esc(c)}" style="left:${x / B * 100}%;top:${y / Hh * 100}%;width:calc(${b / B * 100}% - .7cqw)">${c === ' ' ? '' : esc(name(c))}</i>`).join('')}</div><p class="mute kbt" aria-live="polite"></p></div>`), txt = $('.kbt', el), box = $('.kbb', el); let ruhe = '';
    const draw = () => {
      box.querySelectorAll('i').forEach(t => { const k = m[t.dataset.c], v = val(k), f = v > .05 ? CK.heat(.2 + .8 * v) : ''; t.className = !k ? 'leer' : f && hell(f) ? 'hell' : ''; t.style.background = f; t.title = `${name(t.dataset.c)}: ${k ? say(k) : T('nicht getippt', 'not typed')}`; });
      const top = pos.filter(p => m[p[0]] && val(m[p[0]]) > .05).sort((a, b) => val(m[b[0]]) - val(m[a[0]])).slice(0, 3).map(p => `${name(p[0])} (${say(m[p[0]])})`);
      ruhe = txt.textContent = top.length ? (sicht === 'err' ? T('Am häufigsten daneben: ', 'Missed most often: ') : T('Am langsamsten: ', 'Slowest: ')) + top.join(', ') : T('Keine Taste fällt auf.', 'No key stands out.'); box.setAttribute('aria-label', ruhe);
    };
    $('.kbk', el).append(tabs([['err', T('Fehler', 'Mistakes')], ['ms', T('Tempo', 'Speed')]], sicht, i => { sicht = i; draw(); }, T('Was gezeigt wird', 'What is shown')));
    lesen(box, [...box.querySelectorAll('i')], x => { txt.textContent = x.title; }, () => { txt.textContent = ruhe; }); draw(); return el;
  };

  // Tageszeit: Höhe = Zahl der Runden je Stunde
  const uhr = () => {
    const n = Array(24).fill(0), q = Array(24).fill(0); for (const g of played()) for (const r of Object.values(CK.S.games[g.id])) for (const x of r.hist) if (x.t && r.best > 0 && x.s >= 0) { const i = new Date(x.t).getHours(); n[i]++; q[i] += Math.min(1, g.better === 'low' ? r.best / (x.s || 1) : x.s / r.best); }
    const max = Math.max(1, ...n), avg = i => q[i] / n[i], best = n.map((c, i) => i).filter(i => n[i] >= 5).sort((a, b) => avg(b) - avg(a))[0], z = i => T(`${i} Uhr`, `${i}:00`), ruhe = best === undefined ? T('Ab fünf Runden in einer Stunde steht hier, wann du am stärksten bist.', 'From five rounds in one hour on, this shows when you are strongest.') : T(`Am stärksten bist du um ${z(best)}: im Schnitt ${num(avg(best) * 100)} % deiner Rekorde.`, `You are strongest at ${z(best)}: ${num(avg(best) * 100)} % of your records on average.`);
    const e = h(`<div><h2>${T('Tageszeit', 'Time of day')}</h2><p class="mute">${T('Runden je Stunde des Tages.', 'Rounds per hour of the day.')}</p><div class="st24" role="img" aria-label="${ruhe}">${n.map((c, i) => `<i data-t="${z(i)}: ${c ? `${runden(c)}, ${num(avg(i) * 100)} % ${T('vom Rekord', 'of record')}` : T('keine Runde', 'no rounds')}"><b style="height:${c ? Math.max(4, c / max * 100) : 0}%"></b></i>`).join('')}</div><div class="std"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div><p class="ut" aria-live="polite">${ruhe}</p></div>`), p = $('.ut', e), b = $('.st24', e);
    lesen(b, [...b.querySelectorAll('i')], x => { p.textContent = x.dataset.t; }, () => { p.textContent = ruhe; }); return e;
  };

  /* ---------- Erfolge ---------- */
  const achs = () => (CK.progress && CK.progress.ach && safe(() => CK.progress.ach())) || CK.ACH.map(([id, ic, name, txt, , x]) => { const on = !!CK.S.ach[id], hid = !on && x && x.hidden; return { id, ic: hid ? '?' : ic, name: hid ? '???' : name, txt: hid ? T('Verborgen. Finde es selbst heraus.', 'Hidden. Find out for yourself.') : txt, on, at: CK.S.ach[id], hidden: !!hid }; });
  // Wie nah ein offener Erfolg ist, 0 bis 1. Zeit-Erfolge haben im Kern keinen Zähler, dort zählt Ziel durch Bestzeit.
  const ZEIT = { reak: ['reaktion', 220], aim: ['aim', 450], schulte: ['schulte', 25, '5'] };
  const bestzeit = a => { const z = ZEIT[a.id], l = z ? Object.entries(CK.S.games[z[0]] || {}).filter(([v]) => !z[2] || v === z[2]).map(([, r]) => r.best).filter(x => x > 0) : []; return l.length ? Math.min(...l) : 0; };
  const nah = a => { if (a.on || a.hidden) return 0; const b = bestzeit(a); return b ? Math.min(1, ZEIT[a.id][1] / b) : a.goal > 1 ? Math.min(1, (a.have || 0) / a.goal) : 0; };
  const naechste = l => { const reihen = new Set(), reihe = a => a.id.match(/^[a-z]+/i)?.[0] || a.id; return CK.S.rounds ? l.filter(a => nah(a) > 0).sort((a, b) => nah(b) - nah(a)).filter(a => !reihen.has(reihe(a)) && reihen.add(reihe(a))).slice(0, 3) : []; }; // aus jeder Reihe (r50, r150, r500 …) nur der nächste
  // Wo man für einen Erfolg weiterspielt
  const wohin = id => (ZEIT[id] || [])[0] || (byId[id.slice(3)] && id.startsWith('sp_') ? id.slice(3) : 0) || [[/^w\d/, 'tipptest'], [/^c\d/, 'cps'], [/^seq$/, 'sequenz'], [/^zahl$/, 'zahlen'], [/^fab$/, 'fabrik'], [/^(de\d|dep|t\d|q\d|ta20)/, 'daily'], [/^(lr|du|tr|pa|ch|w_|besiegt)/, 'modi']].find(([r]) => r.test(id))?.[1] || 'spiele';
  // Eine Zeile je Erfolg: Haken, Name, Bedingung, rechts Datum oder Stand
  const erfolge = (l, los) => h(`<ul class="el">${l.map(a => { const p = nah(a), bz = !a.on && bestzeit(a); return `<li${a.on ? ' class="on"' : ''}><i aria-hidden="true">${a.on ? CK.art.icon('check') : ''}</i><b>${esc(a.name)}</b><span class="et2">${esc(a.txt)}${los ? ` <a href="#${wohin(a.id)}" aria-label="${T('Spielen', 'Play')}: ${esc(a.name)}">${T('Spielen', 'Play')}</a>` : ''}</span><small>${a.on ? a.at > 1e11 ? datum(a.at) : T('Erreicht', 'Unlocked') : bz ? `${T('Bisher', 'So far')} ${esc(CK.fmt(byId[ZEIT[a.id][0]], bz))}` : !a.hidden && a.goal > 1 ? `${num(Math.floor(a.have || 0))} ${T('von', 'of')} ${num(a.goal)}` : ''}${p > 0 ? balken(p) : ''}</small></li>`; }).join('')}</ul>`);
  let filt = 'alle';
  CK.pages.erfolge = () => {
    const l = achs(), on = l.filter(a => a.on).sort((a, b) => (b.at || 0) - (a.at || 0)), openA = l.filter(a => !a.on && !a.hidden).sort((a, b) => nah(b) - nah(a)), hid = l.filter(a => !a.on && a.hidden), near = naechste(l);
    const el = h(`<section class="page ich erf">${sub('erfolge')}<h1>${T('Erfolge', 'Achievements')}</h1><p class="mute">${T(`${num(on.length)} von ${num(l.length)} geschafft`, `${num(on.length)} of ${num(l.length)} unlocked`)}</p><div class="eg">${balken(on.length / l.length)}</div>${CK.S.rounds ? '' : `<div class="nix"><p>${T('Deine erste Runde bringt den ersten Erfolg.', 'Your first round brings the first achievement.')}</p><a class="btn go" href="#tipptest">${T('Tipptest starten', 'Start the Typing Test')}</a></div>`}<div class="et"></div><div class="eb"></div></section>`), eb = $('.eb', el);
    const sec = (t, a, los) => { if (!a.length) return null; const s = h(`<div><h2>${t}</h2></div>`); s.append(erfolge(a, los)); return s; };
    const still = hid.length ? h(`<p class="mute vb">${hid.length === 1 ? T('Ein weiterer Erfolg ist verborgen.', 'One more achievement is hidden.') : T(`${hid.length} weitere Erfolge sind verborgen.`, `${hid.length} more achievements are hidden.`)}</p>`) : null;
    const draw = () => { const a = filt === 'alle' ? [sec(T('Als Nächstes', 'Next up'), near, true), sec(T('Geschafft', 'Unlocked'), on), sec(T('Offen', 'Locked'), openA.filter(x => !near.includes(x))), still] : filt === 'ja' ? [sec(T('Geschafft', 'Unlocked'), on) || h(`<div class="nix"><p>${T('Noch keine.', 'None yet.')}</p><a class="btn" href="#spiele">${T('Spiel aussuchen', 'Pick a game')}</a></div>`)] : [sec(T('Offen', 'Locked'), openA), still]; eb.replaceChildren(...a.filter(Boolean)); };
    $('.et', el).append(tabs([['alle', T('Alle', 'All')], ['ja', T('Geschafft', 'Unlocked')], ['nein', T('Offen', 'Locked')]], filt, i => { filt = i; draw(); }, T('Erfolge filtern', 'Filter achievements'))); draw(); return el;
  };

  Object.assign(CK, { chart, me });
  CK.css(`
.av{display:block;width:100%;height:100%}
.ich .sub{margin-top:14px}.ich.page h1{margin-top:14px}.ich a.link{text-decoration:underline;text-underline-offset:4px}
.ich .bar{display:block;min-width:0}.ich .table small{font-size:14px}.ich .table a{display:inline-flex;align-items:center;min-height:44px}.ich .table td{padding-block:0;height:45px}.ich .table a:hover{text-decoration:underline;text-underline-offset:4px}.ich .table .mute{color:var(--mute)}.ich .table td.n{font-variant-numeric:tabular-nums;font-weight:400}.ich .table th.n{text-align:right}
.ich .wl{margin:0;display:grid}.ich .wl div{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:38px;border-bottom:1px solid var(--line)}.ich .wl dt{color:var(--mute)}.ich .wl dd{margin:0;flex:none;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}.ich.stat>.wl{grid-template-columns:repeat(3,minmax(0,1fr));gap:0 44px;margin-top:12px}
.ich .wahl{display:flex;flex-wrap:wrap;gap:6px 28px;align-items:center;margin:6px 0 14px}.ich .wahl p{max-width:64ch}.ich .sort{display:flex;align-items:center;gap:10px;color:var(--mute)}.ich .sort select{color:var(--ink);max-width:100%;font-size:16px}
.ich .heute{display:flex;flex-wrap:wrap;gap:10px 24px;align-items:center}
.ich .rlg{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:20px 56px;align-items:start}.ich .rlg .woher:empty{display:none}.ich .rlg:has(.woher:empty){grid-template-columns:minmax(0,1fr)}.ich .woher h2{margin:0 0 4px;line-height:37px;font-size:16px}.ich .woher p{margin-top:12px;font-size:15px}.ich .mit{margin-top:32px;max-width:64ch}.ich .mit:empty{display:none}.ich .mit h2{margin:0 0 8px}.ich .mit .acts{margin-top:14px}
.ich .rang{table-layout:fixed}.ich .rang :is(th,td):nth-child(1){width:62px}.ich .rang :is(th,td):nth-child(2){width:48px}.ich .rang .ex{width:116px;color:var(--mute)}.ich .rang :is(th,td):last-child{width:150px}.ich .rang td:first-child{color:var(--mute)}.ich .rang .av{width:28px;height:28px}.ich .rang .nk{overflow-wrap:anywhere;line-height:1.25}.ich .nk small{color:var(--mute);margin-left:4px}.ich .rang td.pt{font-weight:500}
.ich .rang tr.me td{background:var(--deep);color:var(--acc)}.ich .rang tr.me :is(td.ex,small){color:var(--ink)}.ich .rang tr:is(.me,:last-child) td:last-child,.ich .rang :is(th,td):last-child{padding-right:12px}.ich .rang .luecke td{height:30px;color:var(--mute)}
.ich .pk{display:grid;grid-template-columns:96px minmax(0,1fr) 290px;gap:0 28px;align-items:start;margin-top:22px}.ich .pa{width:96px;height:96px;border:0;background:none;padding:0}.ich .pn h1{margin:0;overflow-wrap:anywhere}.ich .lv{margin:4px 0 12px}.ich .pn>small{display:block;margin-top:8px;color:var(--mute);font-size:14px}.ich .pn .bar{max-width:420px}
.ich .fehl{color:var(--err)}.ich .fehl:empty{display:none}.ich .pn .acts{margin-top:18px}.ich .pn form{display:flex;flex-wrap:wrap;gap:10px}.ich .pn form[hidden]{display:none}.ich .pn form .txt{flex:1 1 180px;max-width:300px}
.ich .figs{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 20px}.ich .figs button{display:flex;align-items:center;gap:14px;min-height:60px;padding:8px;border:0;border-radius:var(--r2);background:none;color:var(--ink);text-align:left;line-height:1.3}.ich .figs .av{width:44px;height:44px;flex:none}.ich .figs button:hover:enabled{background:var(--deep)}.ich .figs [aria-pressed=true]{background:var(--deep);color:var(--acc)}.ich .figs :disabled{cursor:default;color:var(--mute)}.ich .figs :disabled .av{opacity:.35}.ich .figs small{display:block;font-size:14px;color:var(--mute)}
.ich .pu2{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:0 56px}.ich .pu2.halb{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ich .serie{padding-top:40px}
.ich .kal{overflow:hidden}.ich .kw{display:flex;gap:8px}.ich .kd{display:grid;grid-template-rows:repeat(7,1fr);gap:3px;padding-top:22px;font-size:13px;color:var(--mute);line-height:1;align-items:center}.ich .kg{flex:1;overflow:hidden;display:flex;flex-direction:column;align-items:flex-end;padding:0 2px 3px 0}.ich .km,.ich .kc{display:grid;grid-template-columns:repeat(26,minmax(0,1fr));gap:3px;width:100%;min-width:480px}.ich .km{height:22px;font-size:13px;color:var(--mute)}.ich .km span{white-space:nowrap;overflow:visible}.ich .kc>div{display:grid;gap:3px}
.ich .kc i{aspect-ratio:1;border-radius:3px;background:var(--k,var(--deep))}.ich .kc i:is(:hover,.an):not(.fut),.ich .kc .heute{outline:1px solid var(--ink)}.ich .kc .fut{visibility:hidden}.ich .kal p{margin-top:12px;min-height:3em;font-size:15px}
.ich .best{table-layout:fixed}.ich .best :is(th,td):nth-child(1){width:20%}.ich .best :is(th,td):nth-child(2){width:16%}.ich .best :is(th,td):nth-child(5){width:148px}.ich .best :is(th,td):nth-child(6){width:70px}
.ich .tr a{gap:10px;white-space:nowrap}.ich .tr svg{width:60px;height:20px;flex:none;overflow:visible}.ich .tr path{fill:none;stroke:var(--acc);stroke-width:1.5;stroke-linejoin:round}
.ich .zb{position:relative}.ich .zb::after{content:"";position:absolute;inset:0 auto 0 calc(66.67% - 1px);width:2px;background:var(--ink)}
.ich :is(.stw,.bew,.woher p,.et2) a{text-decoration:underline;text-underline-offset:4px}.ich [tabindex]:focus:not(:focus-visible){outline:0}.ich .et2 a{margin-left:8px}.ich .stw{margin-top:14px}.ich .bews{margin-top:14px}.ich .bew{line-height:1.9}.ich .los,.ich .rn{margin-top:12px}.ich .eg{max-width:420px;margin:10px 0 14px}.ich .vordir{margin-bottom:10px;overflow-wrap:anywhere}.ich .chart .re{fill:none;stroke:var(--mute);stroke-width:1.5}.ich .best .gz th{padding-top:20px;font-size:15px;color:var(--ink);font-weight:500}.ich .vr>span{display:grid;grid-template-columns:minmax(0,1fr) 52px;gap:12px;align-items:center;font-variant-numeric:tabular-nums}.ich .vr>span>span:last-child{text-align:right}.ich .grt{margin-top:4px}
.ich .vt{margin:0 0 14px;max-width:75ch}.ich .chart{position:relative}.ich .chart svg{display:block;width:100%;touch-action:pan-y;overflow:visible}.ich .chart text{font:400 13px var(--ui);fill:var(--mute)}.ich .chart .gr{stroke:var(--line);stroke-width:1}.ich .chart .li{fill:none;stroke:var(--acc);stroke-width:2;stroke-linejoin:round}.ich .chart .pu{fill:var(--acc)}.ich .chart .zi{stroke:var(--ink);stroke-width:1;stroke-dasharray:4 4}.ich .chart .zt{fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:5px;stroke-linejoin:round}.ich .chart .cu{stroke:var(--mute);stroke-width:1}.ich .chart .cp:not(.an){display:none}.ich .chart .cp{fill:var(--bg);stroke:var(--ink);stroke-width:2}
.ich .tip{position:absolute;left:0;top:0;pointer-events:none;background:var(--ink);color:var(--case);border-radius:var(--r1);padding:6px 10px;font-size:14px;line-height:1.35;white-space:nowrap}.ich .tip b{display:block;font-size:16px}
.ich details{margin-top:6px}.ich details summary{min-height:44px;display:inline-flex;align-items:center;cursor:pointer;color:var(--mute);text-decoration:underline;text-underline-offset:4px}.ich details summary:hover{color:var(--ink)}.ich details .table{max-width:520px}
.ich .kbb{position:relative;aspect-ratio:3/1;max-width:820px;margin:8px 0 12px;container-type:inline-size}.ich .kbb i{position:absolute;height:calc(20% - .7cqw);display:grid;place-items:center;font:400 clamp(13px,1.9cqw,16px)/1 var(--ui);color:var(--ink);border-radius:var(--r1);background:var(--deep)}.ich .kbb i:is(:hover,.an){outline:1px solid var(--ink)}.ich .kbb .leer{color:var(--mute)}.ich .kbb .hell{color:var(--case)}.ich .kbt{min-height:1.5em}
.ich .st24{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;height:150px;margin-top:14px;border-bottom:1px solid var(--line)}.ich .st24 i{display:flex;align-items:flex-end}.ich .st24 b{display:block;width:100%;border-radius:2px 2px 0 0;background:var(--acc)}.ich .st24 i:is(:hover,.an){background:var(--deep)}.ich .std{display:flex;justify-content:space-between;color:var(--mute);font-size:13px;margin-top:6px}.ich .ut{margin-top:10px;min-height:3em;font-size:15px}
.ich .et{margin-top:8px}.ich .el{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}.ich .el li{display:grid;grid-template-columns:20px minmax(0,1fr) minmax(0,1.5fr) 170px;gap:4px 14px;align-items:center;min-height:46px;padding:8px 0;border-bottom:1px solid var(--line);color:var(--mute);line-height:1.35}.ich .el i{height:20px;color:var(--acc)}.ich .el b{color:var(--ink)}.ich .el small{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;text-align:right;font-size:14px;font-variant-numeric:tabular-nums}.ich .vb{margin-top:20px}
@media(max-width:1180px){.ich .rlg,.ich .pu2,.ich .pu2.halb{grid-template-columns:minmax(0,1fr)}.ich .pk{grid-template-columns:96px minmax(0,1fr)}.ich .pk .wl{grid-column:1/-1;margin-top:24px;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 44px}.ich .woher h2{margin-top:20px}}
@media(max-width:760px){.ich .pk{grid-template-columns:72px minmax(0,1fr);gap:0 18px}.ich .pa{width:72px;height:72px}.ich .pn .acts{margin-left:-90px}.ich .pk .wl{grid-template-columns:minmax(0,1fr)}.ich.stat>.wl{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px}.ich .wl div{gap:8px}.ich .figs{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px}.ich .figs button{gap:10px;padding:8px 4px}
.ich .rang :is(th,td):nth-child(1){width:46px;padding-right:10px}.ich .rang :is(th,td):nth-child(2){width:38px;padding-right:8px}.ich .rang .ex{display:none}.ich .rang :is(th,td):last-child{width:112px}
.ich .best :is(th,td):nth-child(1){width:38%}.ich .best :is(th,td):nth-child(2){width:32%}.ich .best .bar,.ich .best .vr>span{grid-template-columns:minmax(0,1fr)}.ich .best .bar{display:none}.ich .best :is(th,td):nth-child(4){padding-right:0}.ich .best thead th:nth-child(4){text-align:right}
.ich .sort{flex:1 1 100%}.ich .sort span{min-width:92px}.ich .sort select{flex:1;width:100%}.ich .kbb{aspect-ratio:1.9/1}.ich .st24{gap:2px}.ich .el li{grid-template-columns:20px minmax(0,1fr) auto}.ich .el .et2{grid-column:2/-1;grid-row:2;font-size:15px}.ich .el small .bar{width:84px}}
`);
}
