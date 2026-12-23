/* CK.series (mehrere Runden hintereinander, auch für features/modes.js) und die Tages-Challenge „Daily Eruption“.
   Eigene Daten: CK.S.data.daily = {n, best, days: {tag: {p:[punkte], s:[werte], g:[ids], open, done, total}}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, { dayNo, dayStr, weekday, dateText } = P;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  const glyph = g => `<svg viewBox="0 0 48 48" aria-hidden="true">${g.icon || ''}</svg>`;

  /* ---------- Kurze Spiele für Mix-Läufe ---------- */
  const OLD = ['cps', 'leertaste', 'doppelklick', 'aim', 'reaktion', 'schulte', 'farbfalle', 'alphabet'];
  CK.quickGames = zone => CK.games.filter(g => g.par && (g.quick || OLD.includes(g.id)) && (!zone || g.group === zone)).sort((a, b) => a.id < b.id ? -1 : 1);
  CK.fixedOpts = g => { const o = {}; for (const d of g.opts || []) o[d.id] = d.id === 'stufe' && d.values.some(v => v[0] === 'mittel') ? 'mittel' : d.def; return o; };
  // Ziel als echter Spielwert: ratio .5 = halber Richtwert. Gerundet auf das, was das Spiel auch anzeigen kann.
  CK.goalOf = (g, variant, ratio) => {
    const p = CK.parOf(g, variant), low = g.better === 'low', x = low ? p / ratio : p * ratio, step = Number.isInteger(p) && (!low || p >= 60) ? 1 : .1;
    const v = Math.max(step, +((low ? Math.floor(x / step + 1e-6) : Math.ceil(x / step - 1e-6)) * step).toFixed(1));
    return { v, text: CK.fmt(g, v), hit: s => low ? s <= v : s >= v };
  };

  /* ---------- Mehrere Runden hintereinander ----------
     o = {step(i) → {id, opts, seed}, bar(i) → Element, start(i), result(i, r) → {el, last}, quit(i, playing)}.
     result zeigt sein Element auf der Bühne; der Knopf mit [data-next] geht weiter, bei last endet die Reihe.
     quit kommt genau einmal, wenn der Spieler die Reihe vorher verlässt. */
  CK.series = o => {
    let at = -1, playing = false, over = false; if (CK.runActive) CK.runActive.stop();
    const me = { stop() { if (over) return; over = true; if (CK.runActive === me) CK.runActive = null; P.flush(); } };
    const go = i => {
      const s = o.step(i); if (!s || !CK.byId[s.id]) { me.stop(); return false; } at = i; playing = false;
      return CK.play(s.id, {
        opts: s.opts, seed: s.seed, noRestart: true, bar: o.bar && o.bar(i),
        onStart() { if (over || at !== i || playing) return; playing = true; if (o.start) o.start(i); },
        onFinish(r) {
          if (over || at !== i) return true; playing = false; const { el, last } = o.result(i, r); if (last) me.stop();
          r.stage.replaceChildren(el); const sec = r.stage.closest('.play'); if (sec) { sec.classList.add('f-pause'); const alt = sec.querySelector('.f-bar'), neu = alt && o.bar(i); if (neu) alt.replaceWith(neu); } // Leiste zeigt sofort den neuen Stand
          if (r.stage.getBoundingClientRect().top < 0) r.stage.scrollIntoView();
          const bs = [...el.querySelectorAll('button')], next = el.querySelector('[data-next]'); bs.forEach(b => b.disabled = true);
          if (next) next.addEventListener('click', () => { if (at === i && !over) go(i + 1); }, { once: true });
          setTimeout(() => { if (!el.isConnected) return; bs.forEach(b => b.disabled = false); const f = el.querySelector('.btn.go'); if (f && !document.querySelector('.modal')) f.focus({ preventScroll: true }); }, 900); // Weiterhämmern löst nichts aus
          return true;
        },
        onQuit() { if (over || at !== i) return; const was = playing; me.stop(); if (o.quit) o.quit(i, was); }
      });
    };
    CK.runActive = me; if (go(0) === false) return null; return me;
  };
  CK.on('start', ({ play }) => { if (play && play.onStart) play.onStart(); });

  /* ---------- Spiele des Tages ---------- */
  const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Drei von vier Gebieten, jedes Gebiet geht seine Spiele reihum durch: Wiederholungen liegen so weit wie möglich auseinander.
  const gamesOf = day => {
    const n = dayNo(day), zones = Object.keys(CK.zones).filter(z => CK.quickGames(z).length), skip = zones.length > 3 ? n % zones.length : -1, out = [];
    zones.forEach((z, i) => { if (i === skip) return; const l = CK.quickGames(z), round = Math.floor(n / l.length), order = mix(l, CK.seeded(`${z}-${round}`)); out.push(order[n % l.length]); });
    for (const g of CK.quickGames()) if (out.length < 3 && !out.includes(g)) out.push(g);
    return mix(out, CK.seeded('mix-' + day)).slice(0, 3);
  };
  const data = () => { const d = P.store('daily'); if (!isObj(d.days)) d.days = {}; for (const k of ['n', 'best']) if (!(d[k] > 0)) d[k] = 0; return d; };
  const entry = (day, make) => { const d = data().days; let e = d[day]; if (!isObj(e) || !Array.isArray(e.p) || !Array.isArray(e.s) || !Array.isArray(e.g)) { if (!make) return null; e = d[day] = { p: [], s: [], g: gamesOf(day).map(g => g.id), open: -1, done: 0, total: 0 }; } return e; };
  const pts = r => r.valid ? Math.round(1000 * Math.min(1.5, r.ratio)) : 0;
  const flames = p => { const n = Math.min(5, Math.round(p / 260)); return '▲'.repeat(n) + '△'.repeat(5 - n); };

  // Trägt Spiel i genau einmal ein. Der Lauf gehört zum Tag, an dem er begann, auch wenn es zwischendurch Mitternacht wird.
  const book = (day, i, p, score) => {
    const e = entry(day, true); if (e.done || e.p.length !== i) return e; e.p.push(p); e.s.push(Number.isFinite(score) ? score : null); e.open = -1;
    if (e.p.length === 3) {
      const d = data(); e.done = 1; e.total = e.p.reduce((a, b) => a + b, 0); d.n++; d.best = Math.max(d.best, e.total);
      const xp = 40 + Math.round(e.total / 50); CK.addXp(xp); CK.toast(T(`Tagesausbruch beendet: ${num(e.total)} Punkte (+${xp} ${HEAT})`, `Daily Eruption finished: ${num(e.total)} points (+${xp} ${HEAT})`));
      P.bump('daily'); CK.checkAch();
      try { if (CK.board && CK.board.daily && e.total) CK.board.daily.submit({ gameId: 'eruption', variant: 'std', score: e.total, date: day }); } catch (x) { console.error(x); }
    }
    CK.save(); CK.header(); return e;
  };
  // Eine begonnene, aber nie beendete Runde (Seite neu geladen) zählt 0 Punkte.
  const settleOpen = day => { const e = entry(day); if (e && !e.done && e.open === e.p.length) book(day, e.open, 0, null); };
  // Die Gesamtwertung braucht für Rangliste und Plausibilität ein „Spiel“. Es steht nicht in CK.games, taucht also nirgends auf.
  CK.byId.eruption = { id: 'eruption', name: T('Tagesausbruch', 'Daily Eruption'), group: 'click', how: '', icon: '', opts: [], better: 'high', par: 3000, limit: [0, 4500], format: v => `${num(v)} ${T('Punkte', 'points')}`, mount() { setTimeout(() => CK.go('daily'), 0); } };

  const steps = (list, p, at) => `<ol class="f-dots">${list.map((g, i) => `<li class="${i < p.length ? 'done' : i === at ? 'now' : ''}"><span>${glyph(g)}</span><b>${esc(g.name)}</b><small>${i < p.length ? T(`${num(p[i])} Punkte`, `${num(p[i])} points`) : i === at ? T('Jetzt', 'Now') : T('Kommt noch', 'To come')}</small></li>`).join('')}</ol>`;
  const start = training => {
    const day = CK.day(); if (!training) settleOpen(day);
    const e = training ? { p: [], s: [], g: gamesOf(day).map(g => g.id) } : entry(day, true); if (e.done) return CK.go('daily');
    const list = e.g.map(id => CK.byId[id]).filter(Boolean); if (list.length < 3) { delete data().days[day]; CK.save(); return CK.go('daily'); }
    const from = e.p.length, salt = Math.floor(Math.random() * 1e9);
    CK.series({
      step: i => { const g = list[from + i]; return g && { id: g.id, opts: CK.fixedOpts(g), seed: training ? `${salt}-${i}` : `eruption-${day}-${from + i}` }; },
      bar: i => h(`<div class="f-bar"><strong>${training ? T('Übungslauf', 'Practice run') : T('Tagesausbruch', 'Daily Eruption')}</strong>${steps(list, (training ? e : entry(day, true)).p, from + i)}${training ? '' : `<p>${T('Zählt nur einmal. Brichst du eine laufende Runde ab, gibt es dafür 0 Punkte.', 'Counts only once. If you leave a running round, it scores 0 points.')}</p>`}</div>`),
      start: i => { if (!training) { entry(day, true).open = from + i; CK.save(); } },
      result: (i, r) => {
        const k = from + i, p = pts(r), last = k === 2; let now = e;
        if (training) { e.p.push(p); e.s.push(r.score); } else now = book(day, k, p, r.score);
        const sum = now.p.reduce((a, b) => a + b, 0), nx = list[k + 1];
        const el = h(`<div class="f-mid"><p class="mute">${esc(r.g.name)}: ${r.valid ? esc(CK.fmt(r.g, r.score)) : T('zählt nicht', 'does not count')}</p><div class="huge">${num(p)}</div><p>${T('Punkte', 'points')}${last ? '' : `. ${T(`Zusammen bisher ${num(sum)}.`, `${num(sum)} so far.`)}`}</p>
          ${last ? `<p class="f-sum">${T(`Gesamt: <b>${num(sum)}</b> von 4.500`, `Total: <b>${num(sum)}</b> of 4,500`)}</p>` : `<div class="f-next">${glyph(nx)}<div><b>${esc(nx.name)}</b><span>${esc(nx.how)}</span></div></div>`}
          <div class="acts"><button class="btn go" ${last ? 'data-end' : 'data-next'}>${last ? T('Zum Ergebnis', 'See result') : T('Weiter', 'Next')}</button></div></div>`);
        const b = el.querySelector('[data-end]'); if (b) b.onclick = () => CK.go('daily');
        return { el, last };
      },
      quit: (i, playing) => {
        if (training) return; if (playing) book(day, from + i, 0, null); const x = entry(day);
        if (x && !x.done && x.p.length) CK.toast(T('Tagesausbruch angehalten. Bis Mitternacht kannst du weiterspielen.', 'Daily Eruption paused. You can continue until midnight.'));
      }
    });
  };

  /* ---------- Teilen ---------- */
  const shareText = (day, e) => [`Overheat · ${T('Tagesausbruch', 'Daily Eruption')} ${dateText(dayNo(day), { day: 'numeric', month: 'numeric', year: 'numeric' })}`, ...e.g.map((id, i) => `${flames(e.p[i])} ${CK.byId[id] ? CK.byId[id].name : id} ${num(e.p[i])}`), T(`Gesamt ${num(e.total)} von 4.500`, `Total ${num(e.total)} of 4,500`)].join('\n');
  CK.copyText = async (text, box) => { try { await navigator.clipboard.writeText(text); CK.toast(T('Kopiert', 'Copied')); } catch { if (box) { box.hidden = false; box.value = text; box.focus(); box.select(); } CK.toast(T('Markiert. Kopier den Text mit Strg+C.', 'Selected. Copy the text with Ctrl+C.')); } };
  const card = (day, e) => {
    const el = h(`<div class="panel night f-card"><p class="mute">${dateText(dayNo(day), { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="huge">${num(e.total)}</div><p>${T('von 4.500 Punkten', 'of 4,500 points')}</p>
      <ul>${e.g.map((id, i) => { const g = CK.byId[id]; return `<li><b>${esc(g ? g.name : id)}</b><span class="f-fl" aria-hidden="true">${flames(e.p[i])}</span><span>${g && e.s[i] !== null ? esc(CK.fmt(g, e.s[i])) : '–'}</span><strong>${num(e.p[i])}</strong></li>`; }).join('')}</ul>
      <div class="acts"><button class="btn go" data-copy>${icon('share')}${T('Ergebnis kopieren', 'Copy result')}</button><button class="btn" data-train>${icon('retry')}${T('Übungslauf', 'Practice run')}</button></div><textarea class="txt" readonly hidden aria-label="${T('Ergebnis als Text', 'Result as text')}"></textarea></div>`);
    el.querySelector('[data-copy]').onclick = () => CK.copyText(shareText(day, e), el.querySelector('textarea')); el.querySelector('[data-train]').onclick = () => start(true);
    return el;
  };

  /* ---------- Kalender ---------- */
  const calendar = () => {
    const today = dayNo(); let [y, m] = CK.day().split('-').map(Number); const el = h('<div class="panel f-cal"></div>');
    const draw = () => {
      const p2 = x => String(x).padStart(2, '0'), a = dayNo(`${y}-${p2(m)}-01`), b = dayNo(m === 12 ? `${y + 1}-01-01` : `${y}-${p2(m + 1)}-01`), days = data().days, cells = [];
      for (let i = 0; i < weekday(a); i++) cells.push('<li class="leer" aria-hidden="true"></li>');
      for (let d = a; d < b; d++) { const e = days[dayStr(d)], on = isObj(e) && e.done, lv = on ? 1 + Math.min(3, Math.floor((e.total || 0) / 1000)) : 0; cells.push(`<li class="${on ? 'v' + lv : ''}${d === today ? ' jetzt' : ''}"${on ? ` title="${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}"` : ''}>${on ? `<button data-tag="${d}">${d - a + 1}<span class="sr">, ${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}</span></button>` : d - a + 1}</li>`); }
      const n = Object.values(days).filter(e => isObj(e) && e.done).length, now = CK.day().slice(0, 7) === `${y}-${p2(m)}`;
      el.innerHTML = `<div class="f-top"><h2>${dateText(a, { month: 'long', year: 'numeric' })}</h2><div class="acts"><button class="btn small" data-p aria-label="${T('Voriger Monat', 'Previous month')}">‹</button><button class="btn small" data-n aria-label="${T('Nächster Monat', 'Next month')}"${now ? ' disabled' : ''}>›</button></div></div>
        <ol class="f-wd" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<li>${dateText(4 + i, { weekday: 'short' }).replace('.', '')}</li>`).join('')}</ol><ol class="f-days">${cells.join('')}</ol><p class="mute">${n ? T(`${num(n)} ${n === 1 ? 'Tag' : 'Tage'} gespielt, bestes Ergebnis ${num(data().best)} Punkte. Je heller das Feld, desto mehr Punkte.`, `${num(n)} ${n === 1 ? 'day' : 'days'} played, best result ${num(data().best)} points. The brighter the field, the more points.`) : T('Gespielte Tage glühen hier auf.', 'Days you have played light up here.')}</p><div class="f-tag" role="status"></div>`;
      el.querySelectorAll('[data-tag]').forEach(b => { b.onclick = () => { const t = +b.dataset.tag, e = days[dayStr(t)]; el.querySelector('.f-tag').innerHTML = `<b>${dateText(t, { weekday: 'long', day: 'numeric', month: 'long' })}: ${T(`${num(e.total)} Punkte`, `${num(e.total)} points`)}</b>${(Array.isArray(e.g) ? e.g : []).map((id, i) => `<span>${esc(CK.byId[id] ? CK.byId[id].name : id)} <b>${num(Number((e.p || [])[i]) || 0)}</b></span>`).join('')}`; }; });
      const mv = (k, q) => { m += k; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } draw(); const f = el.querySelector(q); (f.disabled ? el.querySelector('[data-p]') : f).focus(); };
      el.querySelector('[data-p]').onclick = () => mv(-1, '[data-p]'); el.querySelector('[data-n]').onclick = () => mv(1, '[data-n]');
    };
    draw(); return el;
  };

  const left = () => { const n = new Date(), m = Math.max(1, Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4)); return m < 60 ? T(`${m} Min.`, `${m} min`) : T(`${Math.floor(m / 60)} Std. ${m % 60} Min.`, `${Math.floor(m / 60)} h ${m % 60} min`); };
  const board = day => {
    const el = h(`<div class="panel f-board"><h2>${T('Heute auf der Insel', 'Today on the island')}</h2><div></div></div>`), box = el.lastElementChild;
    const fill = async () => {
      if (!CK.board || !CK.board.daily) return el.remove(); let l = []; try { l = await CK.board.daily.top({ date: day, gameId: 'eruption', variant: 'std', limit: 10 }); } catch { }
      if (!Array.isArray(l)) l = [];
      const on = CK.board.online; box.replaceChildren(l.length ? h('<ol class="f-top10"></ol>') : h(`<p class="mute">${on ? T('Heute hat noch niemand eine Wertung.', 'Nobody has a score yet today.') : T('Die Rangliste ist gerade nicht erreichbar.', 'The leaderboard cannot be reached right now.')}</p>`));
      if (l.length) box.firstElementChild.append(...l.map((r, i) => { const x = h('<li><i></i><span></span><b></b></li>'); x.children[0].textContent = r.rank || (on ? i + 1 : '–'); x.children[1].textContent = r.name || T('Ohne Namen', 'No name'); x.children[2].textContent = num(Number(r.score) || 0); if (r.me) x.className = 'me'; return x; }));
      if (l.length && !on) box.append(h(`<p class="mute">${T('Ohne Verbindung siehst du nur deinen eigenen Wert.', 'Without a connection you only see your own score.')}</p>`));
    };
    fill(); if (CK.board && CK.board.onChange) { const off = CK.board.onChange(() => { if (el.isConnected) fill(); }); const q = CK.on('route', () => { if (!el.isConnected) { off && off(); q(); } }); }
    return el;
  };
  const teaser = (list, e, ziel) => `<ul class="f-three">${list.map((g, i) => `<li data-zone="${g.group}"${e && i < e.p.length ? ' class="done"' : ''}><a href="#${ziel || g.id}"${ziel ? '' : ` title="${T('Spiel frei üben', 'Practise this game')}"`}><span>${glyph(g)}</span><b>${esc(g.name)}</b><small>${e && i < e.p.length ? T(`${num(e.p[i])} Punkte`, `${num(e.p[i])} points`) : esc(CK.zones[g.group])}</small></a></li>`).join('')}</ul>`;

  CK.pages.daily = () => {
    const day = CK.day(), e = entry(day), list = (e ? e.g.map(id => CK.byId[id]).filter(Boolean) : gamesOf(day)), begun = e && (e.p.length || e.open >= 0);
    const el = h(`<section class="page f-daily"><h1>${T('Tagesausbruch', 'Daily Eruption')}</h1><p class="lead">${T('Jeden Tag drei Spiele, für alle dieselben Aufgaben. Ein Versuch zählt, höchstens 1.500 Punkte je Spiel.', 'Three games every day, the same challenge for everyone. One attempt counts, up to 1,500 points per game.')}</p><div class="f-two"><div class="f-main"></div><div class="f-side"></div></div></section>`), main = el.querySelector('.f-main');
    if (e && e.done) { main.append(card(day, e), h(`<p class="mute">${T(`Neue Spiele gibt es in ${left()}`, `New games arrive in ${left()}`)}</p>`)); }
    else {
      const lost = e && e.open === e.p.length, x = h(`<div class="panel night">${teaser(list, e)}${lost ? `<p>${T(`Die Runde ${esc(list[e.open].name)} wurde abgebrochen und zählt 0 Punkte.`, `The ${esc(list[e.open].name)} round was left early and scores 0 points.`)}</p>` : ''}<div class="acts"><button class="btn go big">${begun ? T('Weiterspielen', 'Continue') : T('Wertung starten', 'Start scored run')}</button><button class="btn" data-train>${T('Erst üben', 'Practise first')}</button></div><p class="mute">${T(`Brichst du eine laufende Runde ab, gibt es dafür 0 Punkte. Üben kannst du, so oft du willst, mit anderen Aufgaben. Noch ${left()} Zeit.`, `If you leave a running round, it scores 0 points. You can practise as often as you like, with different challenges. ${left()} left.`)}</p></div>`);
      x.querySelector('.go').onclick = () => start(false); x.querySelector('[data-train]').onclick = () => start(true); main.append(x);
    }
    main.append(board(day)); el.querySelector('.f-side').append(calendar()); return el;
  };
  CK.nav.push({ id: 'daily', name: T('Heute', 'Today'), icon: 'calendar', order: 20 });

  CK.homeBlocks.push({ order: 10, el: () => {
    const day = CK.day(), e = entry(day), list = e ? e.g.map(id => CK.byId[id]).filter(Boolean) : gamesOf(day); if (list.length < 3) return null;
    return h(`<div class="panel night f-home" data-span="8"><div class="f-top"><h2>${T('Tagesausbruch', 'Daily Eruption')}</h2><span class="chip">${icon('clock')}${T(`noch ${left()}`, `${left()} left`)}</span></div>${teaser(list, e, 'daily')}<div class="acts"><a class="btn go" href="#daily">${e && e.done ? T(`${num(e.total)} Punkte ansehen`, `View ${num(e.total)} points`) : e && e.p.length ? T('Weiterspielen', 'Continue') : T('Mitspielen', 'Join in')}</a><span class="mute">${e && e.done ? T('Morgen gibt es drei neue Spiele.', 'Three new games arrive tomorrow.') : T('Für alle dieselben Aufgaben, ein Versuch zählt.', 'The same challenge for everyone, one attempt counts.')}</span></div></div>`);
  } });
  CK.daily = { today: () => ({ gameId: 'eruption', variant: 'std' }), gamesOf, start, shareText, entry };

  CK.css(`
.page .lead{max-width:62ch;color:var(--mute)}
.f-bar{display:flex;align-items:center;gap:10px 22px;flex-wrap:wrap;padding:14px 0 4px}.f-bar>strong{font:400 20px/1.1 var(--display)}.f-bar>p{flex-basis:100%;color:var(--mute);font-size:15px}
.f-dots{list-style:none;margin:0;padding:0;display:flex;gap:8px;flex-wrap:wrap}.f-dots li{display:grid;grid-template-columns:auto 1fr;column-gap:9px;align-items:center;background:var(--case);border-radius:14px;padding:6px 13px 6px 7px;line-height:1.2}.f-dots span{grid-row:span 2;width:36px;height:36px;display:grid;place-items:center;border-radius:10px;background:var(--deep)}.f-dots small{font-size:14px;color:var(--mute)}.f-dots .now{background:var(--ink);color:var(--bg)}.f-dots .now small{color:inherit}.f-dots .now span{background:var(--acc);color:var(--acci)}
.f-dots svg,.f-next svg,.f-three svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.f-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:clamp(20px,4vw,44px);animation:auf .4s var(--ease);position:relative;z-index:1}.f-mid .huge{color:var(--acc);font-size:clamp(52px,10vw,104px)}.f-mid .acts{justify-content:center;margin-top:8px}.f-mid .btn:disabled{opacity:.6}.f-sum{font-size:20px}
.f-next{display:flex;gap:14px;align-items:center;text-align:left;background:var(--deep);border-radius:18px;padding:14px 18px;max-width:560px;margin-top:8px}.f-next svg{width:46px;height:46px;flex:none;color:var(--acc)}.f-next b{display:block;font-size:19px}.f-next span{color:var(--mute);font-size:16px;line-height:1.35}
.f-two{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:24px;margin-top:26px;align-items:start}.f-main,.f-side{display:grid;gap:20px}
.f-daily .panel{display:grid;gap:18px;align-content:start}
.f-three{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.f-three li{background:var(--zone);color:var(--zonei);border-radius:20px 17px 22px 16px;display:grid;line-height:1.2;overflow-wrap:break-word;hyphens:auto;transition:transform .15s var(--ease)}.f-three li:hover{transform:translateY(-3px)}.f-three a{padding:14px;display:grid;gap:3px;align-content:start;color:inherit;text-decoration:none;border-radius:inherit}.f-three a>span{margin-bottom:12px}.f-three svg{width:44px;height:44px;display:block}.f-three b{font-size:18px}.f-three small{font-size:15px}.f-three .done{background:var(--deep);color:var(--ink)}
.f-home{display:flex;flex-direction:column;gap:18px}.f-home .f-three{flex:1}
.f-card{text-align:center;justify-items:center}.f-card .huge{color:var(--acc);font-size:clamp(56px,9vw,108px)}.f-card ul{list-style:none;margin:0;padding:0;width:100%;display:grid;gap:8px;text-align:left}.f-card li{display:grid;grid-template-columns:minmax(0,1.3fr) auto minmax(0,1fr) 64px;gap:6px 16px;align-items:center;background:var(--deep);border-radius:14px;padding:11px 16px}.f-card li>:nth-child(3){text-align:right;color:var(--mute)}.f-card li strong{text-align:right;font-variant-numeric:tabular-nums}.f-fl{color:var(--acc);letter-spacing:2px}.f-card .acts{justify-content:center}
.f-cal ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;text-align:center}.f-wd{font-size:14px;color:var(--mute)}.f-daily .f-cal{gap:12px}.f-cal .btn.small{min-width:48px;justify-content:center}.f-days li{aspect-ratio:1;display:grid;place-items:center;border-radius:12px 10px 13px 9px;background:var(--deep);font-size:15px;font-variant-numeric:tabular-nums}.f-days .leer{background:none}.f-days .v1{background:var(--c3);color:var(--c3i)}.f-days .v2{background:var(--c2);color:var(--c2i)}.f-days .v3,.f-days .v4{background:var(--acc);color:var(--acci);font-weight:700}.f-days .v4{background:var(--sun);color:#3b1236}.f-days .jetzt{box-shadow:inset 0 0 0 3px var(--ink)}.f-cal .mute{font-size:15px}.f-days button{width:100%;height:100%;min-height:0;border:0;padding:0;background:none;color:inherit;font:inherit;border-radius:inherit}.f-tag{display:grid;gap:4px}.f-tag:not(:empty){margin-top:12px;background:var(--deep);border-radius:16px;padding:12px 16px}.f-tag span{display:flex;justify-content:space-between}
.f-top10{list-style:none;margin:0;padding:0;display:grid;gap:5px}.f-top10 li{display:flex;gap:14px;align-items:center;background:var(--deep);border-radius:13px;padding:10px 16px}.f-top10 i{font-style:normal;min-width:1.6em;font-weight:700}.f-top10 span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.f-top10 b{font-variant-numeric:tabular-nums}.f-top10 .me{background:var(--acc);color:var(--acci)}
@media(max-width:860px){.f-two{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.f-pause .ghead,.f-pause>.scene{display:none}.f-dots b{display:none}.f-dots li{padding-right:10px}.f-dots li:not(.now) small{display:block}.f-three{gap:7px}.f-three a{padding:10px 9px}.f-three b{font-size:15px}.f-three small{font-size:13px}.f-three svg{width:34px;height:34px}.f-card li{grid-template-columns:minmax(0,1fr) auto}.f-card li>:nth-child(3){text-align:left}.f-next{padding:12px 14px}}`);
}
