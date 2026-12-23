/* Laufendes Spiel: Spielseite, Runde (ctx), Texteingabe, Ergebnis, ferngesteuerte Runden (CK.play). */
{
  const CK = window.CK, { T, $, esc, h, num, day, emit, fmt, record, variant, ratio, parOf, better, byId, games, HEAT } = CK;
  const calm = () => !!CK.S.cfg.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (n, alt = '') => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || alt; } catch { return alt; } };
  const glyph = g => `<svg class="glyph" viewBox="0 0 48 48" aria-hidden="true">${g.icon || ''}</svg>`;

  let cur = null; // {g, opts, play?, cleanups, state:'idle'|'playing'|'result'|'taken', t0, resultAt}
  Object.defineProperty(CK, 'cur', { get: () => cur });
  const stop = () => { if (!cur) return; CK.seedRand(); const all = [...cur.cleanups.keys()]; cur.cleanups.clear(); for (const f of all) { try { f(); } catch (e) { console.error(e); } } document.body.classList.remove('playing'); };
  const leave = () => { if (!cur) return; const p = cur.play; stop(); if (CK.hitze) CK.hitze.ende(); cur = null; if (p && p.onQuit && !p.done) { p.done = true; try { p.onQuit(); } catch (e) { console.error(e); } } };

  const mount = () => {
    stop(); const g = cur.g, stage = $('.stage'), el = h('<div class="root"></div>'); el.classList.add('g-' + g.id); stage.replaceChildren(el); if (CK.hitze) CK.hitze.mount(g, stage);
    cur.state = 'idle'; cur.el = el; cur.run = {}; const run = cur.run, me = cur, alive = () => cur === me && me.run === run;
    CK.seedRand(me.play && me.play.seed); { const ft = $('.foot'); if (ft) ft.hidden = false; }
    // Aufräum-Funktion → Ziel. Erledigte Zeitschaltungen und Listener entfernter Elemente fliegen wieder raus, sonst wächst der Speicher in langen Runden.
    const bag = me.cleanups, clean = (f, t = null) => { bag.set(f, t); return f; }; let limit = 300;
    const on = (t, type, fn, o) => {
      t.addEventListener(type, fn, o); clean(() => t.removeEventListener(type, fn, o), t);
      if (bag.size > limit) { for (const [f, x] of bag) if (x instanceof Node && !x.isConnected && x !== t) { f(); bag.delete(f); } limit = bag.size + 300; }
    };
    const ctx = {
      el, opts: { ...cur.opts }, sound: CK.sound, on, clean, data: (CK.S.data[g.id] = CK.S.data[g.id] || {}), save: CK.save, reduced: calm(), remote: !!me.play, seed: me.play ? me.play.seed : undefined,
      setOpts(patch) { if (alive()) setOpt(patch); },
      after(fn, ms) { const t = setTimeout(() => { bag.delete(c); if (alive()) fn(); }, ms), c = clean(() => clearTimeout(t)); return t; },
      every(fn, ms) { const t = setInterval(() => alive() && fn(), ms); clean(() => clearInterval(t)); return t; },
      frame(fn) { let id, last = performance.now(), dead = false; const loop = t => { if (dead || !alive()) return; const dt = Math.min(50, Math.max(0, t - last)); last = t; if (fn(dt, t) === false) { bag.delete(kill); return; } id = requestAnimationFrame(loop); }; const kill = () => { dead = true; cancelAnimationFrame(id); bag.delete(kill); }; clean(kill); id = requestAnimationFrame(loop); return kill; },
      start() { if (!alive() || me.state === 'playing') return; me.state = 'playing'; me.t0 = performance.now(); document.body.classList.add('playing'); if (me.typing && innerWidth < 760 || innerHeight < 480) $('.stage').scrollIntoView({ block: 'start' }); emit('start', { g, opts: ctx.opts, play: me.play }); },
      countdown(fn, n = 3) {
        ctx.start(); const o = h('<div class="cdown" aria-live="assertive"><b></b></div>'); el.append(o); clean(() => o.remove());
        const step = i => { if (!i) { o.remove(); CK.sound('go'); return fn(); } o.replaceChildren(h(`<b>${i}</b>`)); CK.sound('count'); ctx.after(() => step(i - 1), 600); }; step(n);
      },
      finish(r) { if (alive() && me.state !== 'result' && me.state !== 'taken') finish(r); },
      restart() { if (alive()) mount(); },
      best: () => (record(g, variant(g, me.opts)) || {}).best,
      typer: o => typer(ctx, o)
    };
    paintHead(); g.mount(ctx);
  };

  /* Texteingabe für PC und Handy: unsichtbares Eingabefeld, meldet einzelne Zeichen. */
  const typer = (ctx, { char, back = () => { }, backWord = back, enter = () => { }, blur = () => { } }) => {
    const inp = h(`<input class="typer" id="typer" type="text" aria-label="${T('Texteingabe', 'Text input')}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">`);
    cur.typing = true; const BASE = 'xx'; let prev = BASE; ctx.el.append(inp); inp.value = BASE;
    const reset = () => { inp.value = BASE; prev = BASE; inp.setSelectionRange(2, 2); };
    ctx.on(inp, 'input', e => {
      const v = inp.value; let p = 0; while (p < v.length && p < prev.length && v[p] === prev[p]) p++;
      const dels = prev.length - p, add = v.slice(p); prev = v;
      for (let i = 0; i < dels; i++) back(); for (const c of add) char(c);
      if (!e.isComposing) reset();
    });
    ctx.on(inp, 'compositionend', () => reset());
    ctx.on(inp, 'paste', e => e.preventDefault()); ctx.on(inp, 'drop', e => e.preventDefault());
    ctx.on(inp, 'keydown', e => { if (e.key === 'Backspace' && (e.ctrlKey || e.altKey || e.metaKey)) { e.preventDefault(); backWord(); } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); enter(); } else if (/^(Arrow|Home|End|Delete)/.test(e.key)) e.preventDefault(); });
    ctx.on(inp, 'blur', () => blur(true)); ctx.on(inp, 'focus', () => { reset(); blur(false); });
    // Eine Taste, die beim Start noch von der Startseite gehalten wird, tippt nichts.
    let fresh = false; ctx.on(document, 'keydown', e => { if (!e.repeat) fresh = true; else if (!fresh && e.key.length === 1) { e.preventDefault(); e.stopPropagation(); } }, true);
    const focus = () => { if (inp.isConnected) inp.focus({ preventScroll: true }); };
    // Am Handy nimmt das nachgestellte mousedown sonst den Fokus wieder weg.
    ctx.on(ctx.el, 'mousedown', e => { if (!e.target.closest('button,a,input')) e.preventDefault(); });
    for (const t of ['pointerup', 'click']) ctx.on(ctx.el, t, e => { if (!e.target.closest('button,a,input')) focus(); });
    ctx.on(document, 'keydown', e => { if (document.activeElement !== inp && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1 && !(e.target.closest && e.target.closest('button,a,input,textarea') && e.key === ' ')) focus(); });
    focus(); ctx.after(focus, 0);
    return { focus, input: inp };
  };

  const spark = (g, hist, best) => {
    if (hist.length < 2) return `<p class="mute">${T('Ab der zweiten Runde siehst du hier deinen Verlauf.', 'From the second round on, your progress shows up here.')}</p>`;
    const v = hist.map(x => x.s), a = Math.min(...v, best), b = Math.max(...v, best), y = s => b === a ? 43 : 80 - (s - a) / (b - a) * 74, x = i => i / (v.length - 1) * 100, n = v.length - 1;
    return `<div class="verlauf"><p class="mute">${T(`Letzte ${v.length} Runden, gestrichelt dein Rekord`, `Last ${v.length} rounds, dashed line is your record`)}</p><div class="sparkbox"><svg class="spark" viewBox="0 0 100 86" preserveAspectRatio="none" role="img" aria-label="${T('Verlauf der letzten Runden', 'Results of recent rounds')}"><path d="M0 ${y(best)}H100" class="rl"/><polygon points="0,86 ${v.map((s, i) => `${x(i)},${y(s)}`).join(' ')} 100,86"/><polyline points="${v.map((s, i) => `${x(i)},${y(s)}`).join(' ')}"/></svg><i style="top:${y(v[n]) / 86 * 100}%"></i></div></div>`;
  };
  // Einschätzung gegenüber dem Richtwert für geübte Spieler (1 = erreicht)
  const GRADES = [[1.5, T('Weit über dem Richtwert', 'Far above the target')], [1.15, T('Über dem Richtwert', 'Above the target')], [1, T('Richtwert geschafft', 'Target reached')], [.8, T('Knapp unter dem Richtwert', 'Just below the target')], [.5, T('Auf gutem Weg', 'Well on your way')], [0, T('Noch viel Luft nach oben', 'Plenty of room to grow')]];
  const grade = r => GRADES.find(x => r >= x[0])[1];
  // Nächstes Spiel: am liebsten gleiches Gebiet und selten gespielt
  const suggest = g => {
    const v = games.filter(x => x !== g && x.par).map(x => ({ x, w: CK.plays(x) + (x.group === g.group ? 0 : 3) + Math.random() * 4 })).sort((a, b) => a.w - b.w);
    return v[0] && v[0].x;
  };
  // Ein Satz, der zur nächsten Runde lockt: knapp am Rekord vorbei, besser als sonst oder schlicht der Rekord
  const verdict = (g, res, rec) => {
    if (res.isNew) return ''; if (res.first) return T('Dein erster Wert. Jetzt gilt es, ihn zu schlagen.', 'Your first score. Now go and beat it.');
    const a = res.score, b = rec.best, off = b ? Math.abs(a - b) / Math.abs(b) * 100 : 100, R = `${T('Rekord', 'Record')} ${esc(fmt(g, b))}`;
    if (a === b) return T('Genau dein Rekord. Einen Tick mehr, und er fällt.', 'Exactly your record. A tick more and it falls.');
    if (off <= 12) return `<b>${T(`Nur ${num(Math.max(1, off))} % am Rekord vorbei.`, `Only ${num(Math.max(1, off))} % off your record.`)}</b> ${R}`;
    const old = rec.hist.slice(0, -1), worse = old.filter(x => better(g, a, x.s)).length;
    return old.length >= 5 && worse / old.length >= .6 ? `${T(`Besser als ${num(worse / old.length * 100)} % deiner letzten Runden.`, `Better than ${num(worse / old.length * 100)} % of your recent rounds.`)} ${R}` : R;
  };
  const harder = (g, o) => { const l = g.level; if (!l) return null; const i = l.values.findIndex(v => v[0] === o[l.id]); return l.values[i + 1] || null; };
  const split = t => { const m = /^(.*\d\S*)\s+(\D+)$/.exec(t); return m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(t); };
  // Zahl zählt hoch und tickt dabei; fertig ruft den Einschlag der Medaille
  const countUp = (el, g, to, fertig) => {
    if (calm() || document.hidden) return fertig(); const from = g.better === 'low' ? to * 2 : 0, t0 = performance.now(), ms = 800; let tick = 0;
    const f = t => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - p) ** 3; el.innerHTML = split(fmt(g, p === 1 ? to : from + (to - from) * e)); if (p < 1) { if (t - tick > 55 + p * 60) { tick = t; CK.sound('zaehl', e); } requestAnimationFrame(f); } else fertig(); };
    f(t0); requestAnimationFrame(f);
  };
  // Hintergrund des Ergebnisses: Strahlen hinter der Zahl, unten ein Bergrücken, dessen Glut den Anteil am Richtwert zeigt
  const STRAHL = `<svg class="strahlen" viewBox="-100 -100 200 200" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-12-100H12z" transform="rotate(${i * 30})"/>`).join('')}</svg>`;
  const BERG = '<svg class="ergberg" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="a" d="M0 200v-60q90-46 170-14t150-30 160 24 190-40 170 26 160-20v114z"/><path class="b" d="M430 200Q560 170 640 66q14-18 30-14 18 12 36 0 18-2 30 16 70 100 214 132z"/><path class="l" d="M664 54q22 12 44-2l12 30-14 8-8 46-14-34-12 12-14-26z"/><path class="c" d="M0 200v-26q140-26 300-8t320-4 380 0v38z"/></svg>';
  const CUTS = [.5, .8, 1, 1.3];

  /* r = {score, facts:[[label, wert]], extra?:Element, note?:string, valid?:false} */
  const finish = r => {
    const me = cur, S = CK.S, g = me.g, opts = me.opts, v = variant(g, opts), ok = r.valid !== false && Number.isFinite(r.score);
    const ms = me.state === 'playing' ? performance.now() - me.t0 : 0;
    const heiss = (CK.hitze && CK.hitze.ende()) || 0; stop(); me.run = {}; me.state = 'result'; me.resultAt = performance.now();
    let rec = record(g, v); const old = rec && rec.best;
    const res = { g, opts: { ...opts }, variant: v, score: r.score, valid: ok, ratio: ok ? ratio(g, r.score, v) : 0, isNew: false, first: ok && !rec, xp: 0, facts: r.facts || [], old, ms, heiss, play: me.play, stage: $('.stage') };
    if (ok) {
      const all = S.games[g.id] = S.games[g.id] || {}; rec = all[v] = all[v] || { best: r.score, n: 0, sum: 0, hist: [] };
      res.isNew = rec.n > 0 && better(g, r.score, rec.best); if (res.isNew) rec.best = r.score;
      rec.n++; rec.sum += r.score; rec.hist.push({ t: Date.now(), s: r.score }); if (rec.hist.length > 60) rec.hist.shift();
      res.best = rec.best; res.xp = Math.round(8 + 22 * Math.min(1.5, res.ratio)) + (res.isNew ? 15 : 0);
      S.rounds++; S.ms += ms; S.days[day()] = (S.days[day()] || 0) + 1; res.xp += CK.updateTasks(g, res.ratio); CK.addXp(res.xp);
    }
    emit('finish', res); if (ok) CK.checkAch();
    CK.save(); if (cur !== me) return;
    let taken = false; if (me.play && me.play.onFinish) try { taken = me.play.onFinish(res) === true; } catch (e) { console.error(e); }
    if (cur !== me) return;
    CK.header(); if (taken || calm() || !res.isNew) CK.sound(res.isNew ? 'win' : ok || (me.play && me.play.frei) ? 'end' : 'error');
    if (taken) { me.state = 'taken'; return paintHead(); }
    showResult(me, r, res, rec);
  };

  const showResult = (me, r, res, rec) => {
    const { g, valid: ok } = res, next = suggest(g), up = ok && res.ratio >= .8 && !me.play && harder(g, me.opts), pct = Math.min(150, res.ratio * 100), par = parOf(g, res.variant), lv = CK.level(), med = ok && par && CK.medalOf && CK.medalSvg ? CK.medalOf(res.ratio) : 0;
    const el = h(`<div class="result${res.isNew ? ' rekord' : ''}">${STRAHL}${BERG}
      <div class="haupt"><div class="mute">${esc(g.scoreLabel || T('Ergebnis', 'Result'))}</div><div class="score"${Number.isFinite(r.score) ? ` style="--n:${fmt(g, r.score).length}"` : ''}>${Number.isFinite(r.score) ? split(fmt(g, r.score)) : '–'}</div>
        ${res.isNew ? `<div class="new">${T(`Neuer Rekord, vorher ${esc(fmt(g, res.old))}`, `New record, was ${esc(fmt(g, res.old))}`)}</div>` : ''}
        ${ok && par ? `<div class="pegel${med ? ' mit' : ''}">${med ? `<div class="orden m${med}">${CK.medalSvg(med)}<b>${esc(CK.MEDALS[med])}</b></div>` : ''}<div class="pg"><div class="skala" role="img" aria-label="${T(`${num(res.ratio * 100)} % vom Richtwert`, `${num(res.ratio * 100)} % of the target`)}"><i style="--p:${pct / 150}"></i>${CUTS.map((c, i) => `<s class="${i === 2 ? 'ziel' : ''}${res.ratio >= c - 1e-9 ? ' da' : ''}" style="left:${c / 1.5 * 100}%"></s>`).join('')}</div><p><b>${grade(res.ratio)}</b><span>${T('Richtwert', 'Target')} ${esc(fmt(g, par))}</span></p></div></div>` : ''}
        ${ok ? `<p class="fazit">${verdict(g, res, rec)}</p><p class="ertrag"><b class="heat">+${num(res.xp)} ${HEAT}</b> ${T(`noch ${num(lv.need - lv.have)} bis Level ${lv.l + 1}`, `${num(lv.need - lv.have)} to level ${lv.l + 1}`)}</p>${res.heiss ? `<p class="heissmal">${icon('flame')}${T(`${num(res.heiss)}-mal Overheat`, `Overheat ${num(res.heiss)} time${res.heiss > 1 ? 's' : ''}`)}</p>` : ''}` : `<p class="fazit">${T('Diese Runde zählt nicht.', 'This round does not count.')}</p>`}${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
        <div class="acts"><button class="btn go" id="again" disabled>${icon('retry')}<span>${T('Nochmal', 'Again')}</span></button>${up ? `<button class="btn" id="harder" disabled>${T(`Stufe ${esc(up[1])}`, `Try ${esc(up[1])}`)}</button>` : ''}<button class="btn ghost" id="tohome" disabled>${T('Zur Insel', 'Back to island')}</button></div><p class="mute desk tasten"><kbd>Tab</kbd> ${T('nochmal', 'again')} <kbd>Esc</kbd> ${T('zurück', 'back')}</p>${next && !me.play ? `<button class="nextg" data-zone="${next.group}" id="nextgame" disabled>${glyph(next)}<span><small>${T('Nächstes Spiel', 'Next game')}</small><b>${esc(next.name)}</b></span>${icon('play')}</button>` : ''}</div>
      <div class="rside"><div class="facts">${res.facts.map(([a, b], i) => `<div style="--i:${i}"><b>${esc(b)}</b>${esc(a)}</div>`).join('')}</div>
        <div class="extra"></div>${ok && par ? spark(g, rec.hist.slice(-20), rec.best) : ''}<div class="top5" hidden></div>
        </div></div>`);
    const ex = $('.extra', el); if (r.extra) ex.append(r.extra);
    for (const f of CK.resultExtras) { try { const x = f(res); if (x) ex.append(x); } catch (e) { console.error(e); } }
    if (!ex.children.length) ex.remove();
    const stage = $('.stage'), ft = $('.foot'); if (ft) ft.hidden = true; stage.replaceChildren(el); if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView();
    if (ok) countUp($('.score', el), g, r.score, () => {
      const mitte = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, fx = CK.fx || {}, o = $('.orden', el);
      el.classList.add('da'); const feier = () => {
        if (!el.isConnected || !res.isNew) return; el.classList.add('feier'); if (calm()) return;
        CK.sound('rekord'); try { fx.confetti && fx.confetti(); fx.burst && fx.burst(...mitte($('.score', el)), { n: 34 }); fx.erupt && fx.erupt(.6); } catch (e) { console.error(e); }
      };
      if (!o) return feier();
      // Der Einschlag landet nach dem Flug der Medaille (CSS orden, 260 ms)
      setTimeout(() => { if (!el.isConnected) return; CK.sound('stempel', med); if (!calm()) try { fx.burst && fx.burst(...mitte(o.firstElementChild), { n: 8 + med * 6, power: .7 + med * .12 }); fx.shake && fx.shake($('.haupt', el), .15 + med * .1); } catch (e) { console.error(e); } }, calm() ? 0 : 200);
      setTimeout(feier, calm() ? 0 : 420);
    });
    // Kurz gesperrt, damit Weiterklicken nach Spielende nichts auslöst.
    setTimeout(() => { if (cur === me) el.querySelectorAll('button').forEach(b => b.disabled = false); }, 700);
    $('#again', el).onclick = () => mount(); $('#tohome', el).onclick = () => CK.go('');
    if (up) $('#harder', el).onclick = () => setOpt({ [g.level.id]: up[0] });
    const n = $('#nextgame', el); if (n) n.onclick = () => CK.go(next.id);
    paintHead();
    if (ok && par) topList($('.top5', el), res);
  };
  // Rangliste des Spiels, sobald eine Datenbank da ist
  const topList = async (box, res) => {
    const B = CK.board; if (!B || !B.top) return;
    try {
      if (!await B.ready || !B.online) return; const l = await B.top(res.g.id, res.variant, 5);
      if (!box.isConnected || !Array.isArray(l) || !l.length) return;
      box.innerHTML = `<h3>${T('Rangliste', 'Leaderboard')}</h3><ol>${l.slice(0, 5).map((x, i) => `<li${x.me ? ' class="me"' : ''}><i>${i + 1}</i><span>${esc(x.name || T('Ohne Namen', 'No name'))}</span><b>${esc(fmt(res.g, Number(x.score)))}</b></li>`).join('')}</ol>`; box.hidden = false;
    } catch { /* ohne Netz bleibt der Block weg */ }
  };

  const setOpt = patch => { Object.assign(cur.opts, patch); if (!cur.play) CK.S.opts[cur.g.id] = { ...cur.opts }; CK.save(); mount(); };
  const paintHead = () => {
    if (!cur) return;
    const g = cur.g, r = record(g, variant(g, cur.opts)), box = $('.rec');
    if (box) box.innerHTML = g.par ? (r ? `${T('Rekord', 'Record')} <b>${esc(fmt(g, r.best))}</b>` : T('Noch kein Rekord', 'No record yet')) : '';
    const o = $('.opts'); if (!o || cur.play || g.ownBar) return;
    const vis = (g.opts || []).filter(d => !d.when || d.when(cur.opts)), rest = vis.filter(d => d !== g.level);
    const focus = o.contains(document.activeElement) && document.activeElement.dataset.o;
    const group = d => {
      const e = h(`<div class="opt${d === g.level ? ' stufe' : ''}" role="group" aria-label="${esc(d.label)}"><span>${esc(d.label)}</span></div>`);
      for (const [val, lab] of d.values) { const b = h(`<button aria-pressed="${cur.opts[d.id] === val}"></button>`); b.dataset.o = d.id + val; b.textContent = lab; b.onclick = () => setOpt({ [d.id]: val }); e.append(b); }
      return e;
    };
    const more = h('<div class="weitere"></div>'); more.append(...rest.map(group));
    const parts = []; if (vis.includes(g.level)) parts.push(group(g.level));
    if (rest.length) { // am Handy eingeklappt: ein Knopf zeigt die aktuelle Wahl
      const b = h(`<button class="optbtn" aria-expanded="${o.classList.contains('auf')}">${icon('gear')}<span></span></button>`); b.lastElementChild.textContent = rest.map(d => (d.values.find(x => x[0] === cur.opts[d.id]) || ['', ''])[1]).join(', ');
      b.onclick = () => b.setAttribute('aria-expanded', o.classList.toggle('auf')); parts.push(b, more);
    }
    o.replaceChildren(...parts); if (focus) { const b = [...o.querySelectorAll('[data-o]')].find(x => x.dataset.o === focus); if (b && document.activeElement === document.body) b.focus({ preventScroll: true }); }
  };

  const fsOk = () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
  const showGame = (g, play) => {
    const all = CK.optsOf(g); if (play && play.opts) for (const d of g.opts || []) if (d.values.some(x => x[0] === play.opts[d.id])) all[d.id] = play.opts[d.id];
    cur = { g, opts: all, play, cleanups: new Map(), state: 'idle', run: {} };
    const sec = h(`<section class="play" data-zone="${g.group}"><div class="ghead"><span class="gicon">${glyph(g)}</span><div class="gname"><h1>${esc(g.name)}</h1><div class="rec"></div></div>${CK.plays(g) ? `<button class="rund" id="hilfe" aria-expanded="false" aria-label="${T('Anleitung', 'How to play')}"><b aria-hidden="true">?</b></button>` : ''}<button class="rund" id="voll" aria-label="${T('Vollbild', 'Fullscreen')}" title="${T('Vollbild', 'Fullscreen')}"${fsOk() ? '' : ' hidden'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button><p${CK.plays(g) ? ' class="kennt"' : ''}>${esc(g.how)}</p></div><div class="opts"></div><div class="stage"></div><div class="foot desk">${g.par && !(play && play.noRestart) ? `<span><kbd>Tab</kbd> ${T('neu starten', 'restart')}</span>` : ''}<span><kbd>Esc</kbd> ${T('zurück zur Insel', 'back to the island')}</span></div></section>`);
    try { const s = CK.art && CK.art.scene && CK.art.scene({ mode: 'strip', zone: g.group }); if (s) sec.prepend(s); } catch (e) { console.error(e); }
    if (play && play.bar) $('.ghead', sec).before(play.bar);
    const hb = $('#hilfe', sec); if (hb) hb.onclick = () => hb.setAttribute('aria-expanded', !$('.ghead p', sec).classList.toggle('kennt'));
    $('#voll', sec).onclick = () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => { $('#voll', sec).hidden = true; }); } catch { $('#voll', sec).hidden = true; } };
    $('#app').replaceChildren(sec); mount();
    // Gleich so weit scrollen, dass die ganze Bühne zu sehen ist; der Spielname bleibt im Bild.
    // Manche Spiele messen ihr Feld erst nach dem ersten Bild, deshalb später noch zweimal, solange niemand selbst gescrollt hat.
    const me = cur; let y0 = 0; const passt = () => { if (cur !== me || me.state !== 'idle' || Math.abs(scrollY - y0) > 1) return; const ziel = Math.min($('.stage', sec).getBoundingClientRect().bottom + 18 - innerHeight, $('.ghead', sec).getBoundingClientRect().top - 6) + scrollY; if (ziel > y0) { scrollTo(0, ziel); y0 = scrollY; } };
    requestAnimationFrame(passt); setTimeout(passt, 90); setTimeout(passt, 450);
  };

  // Runde ferngesteuert starten. o = {opts, seed, onFinish(result) → true, onQuit(), bar:Element über der Bühne, noRestart}
  let next = null;
  const play = (id, o = {}) => { if (!byId[id]) return false; next = { id, o: { ...o } }; CK.go(id); return true; };
  const takePlay = id => { const n = next; next = null; return n && n.id === id ? n.o : null; };

  Object.assign(CK, { play, grade, calm, _run: { showGame, leave, mount, paintHead, takePlay, get cur() { return cur; } } });
}
