/* Laufendes Spiel: Spielseite, Runde (ctx), Texteingabe, Ergebnis, ferngesteuerte Runden (CK.play). */
{
  const CK = window.CK, { T, $, esc, h, num, day, emit, fmt, record, variant, ratio, parOf, better, byId, games, HEAT } = CK;
  const calm = () => !!CK.S.cfg.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heat = v => CK.heatText ? CK.heatText(v) : 'var(--acc)';

  let cur = null; // {g, opts, play?, cleanups, state:'idle'|'playing'|'result'|'taken', t0, resultAt}
  Object.defineProperty(CK, 'cur', { get: () => cur });
  const stop = () => { if (!cur) return; CK.seedRand(); const all = [...cur.cleanups.keys()]; cur.cleanups.clear(); for (const f of all) { try { f(); } catch (e) { console.error(e); } } document.body.classList.remove('playing'); };
  const leave = () => { if (!cur) return; const p = cur.play; stop(); if (CK.hitze) CK.hitze.ende(); cur = null; if (p && p.onQuit && !p.done) { p.done = true; try { p.onQuit(); } catch (e) { console.error(e); } } };

  const mount = () => {
    stop(); const g = cur.g, stage = $('.stage'), el = h('<div class="root"></div>'); el.classList.add('g-' + g.id); stage.replaceChildren(el); if (CK.hitze) CK.hitze.mount(g, stage);
    cur.state = 'idle'; cur.el = el; cur.run = {}; const run = cur.run, me = cur, alive = () => cur === me && me.run === run;
    CK.seedRand(me.play && me.play.seed); 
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

  // Verlauf: eine Säule je Runde, Höhe und Hitze = Anteil am Rekord
  const spark = (g, hist, best) => {
    if (hist.length < 2) return '';
    const teil = s => Math.max(.02, Math.min(1, g.better === 'low' ? (s > 0 ? best / s : 1) : best > 0 ? s / best : 1));
    return `<div class="verlauf"><div class="saeulen" role="img" aria-label="${T('Verlauf der letzten Runden', 'Results of recent rounds')}">${hist.map(x => { const v = teil(x.s); return `<i style="height:${(v * 100).toFixed(1)}%;background:${CK.heat ? CK.heat(.16 + v * v * .84) : 'var(--acc)'}"></i>`; }).join('')}</div><p class="mute">${T(`Letzte ${hist.length} Runden, volle Höhe ist dein Rekord`, `Last ${hist.length} rounds, full height is your record`)}</p></div>`;
  };
  // Einschätzung gegenüber dem Richtwert für geübte Spieler (1 = erreicht)
  const GRADES = [[1.5, T('Weit über dem Richtwert', 'Far above the target')], [1.15, T('Über dem Richtwert', 'Above the target')], [1, T('Richtwert geschafft', 'Target reached')], [.8, T('Knapp unter dem Richtwert', 'Just below the target')], [.5, T('Über der Hälfte', 'Past halfway')], [0, T('Unter der Hälfte', 'Below halfway')]];
  const grade = r => GRADES.find(x => r >= x[0])[1];
  // Nächstes Spiel: am liebsten gleiches Gebiet und selten gespielt
  const suggest = g => {
    const v = games.filter(x => x !== g && x.par).map(x => ({ x, w: CK.plays(x) + (x.group === g.group ? 0 : 3) + Math.random() * 4 })).sort((a, b) => a.w - b.w);
    return v[0] && v[0].x;
  };
  // Ein Satz, der zur nächsten Runde lockt: knapp am Rekord vorbei, besser als sonst oder schlicht der Rekord
  const verdict = (g, res, rec) => {
    if (res.isNew) return ''; if (res.first) return T('Dein erster Wert.', 'Your first score.');
    const a = res.score, b = rec.best, off = b ? Math.abs(a - b) / Math.abs(b) * 100 : 100;
    if (a === b) return T('Genau dein Rekord.', 'Exactly your record.');
    if (off <= 12) return `<b>${T(`${num(Math.max(1, off))} % bis zum Rekord.`, `${num(Math.max(1, off))} % short of your record.`)}</b>`;
    const old = rec.hist.slice(0, -1), worse = old.filter(x => better(g, a, x.s)).length;
    return old.length >= 5 && worse / old.length >= .6 ? `${T(`Besser als ${num(worse / old.length * 100)} % deiner letzten Runden.`, `Better than ${num(worse / old.length * 100)} % of your recent rounds.`)}` : '';
  };
  const harder = (g, o) => { const l = g.level; if (!l) return null; const i = l.values.findIndex(v => v[0] === o[l.id]); return l.values[i + 1] || null; };
  const split = t => { const m = /^(.*\d\S*)\s+(\D+)$/.exec(t); return m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(t); };
  // Zahl zählt hoch und wird dabei heiß
  const countUp = (el, g, to, heiss, fertig) => {
    el.style.color = heat(heiss); if (calm() || document.hidden) return fertig(); const from = g.better === 'low' ? to * 2 : 0, t0 = performance.now(), ms = 520; let tick = 0;
    const f = t => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - p) ** 3; el.innerHTML = split(fmt(g, p === 1 ? to : from + (to - from) * e)); el.style.color = heat(heiss * e); if (p < 1) { if (t - tick > 55 + p * 60) { tick = t; CK.sound('zaehl', e); } requestAnimationFrame(f); } else fertig(); };
    f(t0); requestAnimationFrame(f);
  };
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
    const { g, valid: ok } = res, next = suggest(g), up = ok && res.ratio >= .8 && !me.play && harder(g, me.opts), par = parOf(g, res.variant), lv = CK.level(), med = ok && par && CK.medalOf && CK.MEDALS ? CK.medalOf(res.ratio) : 0;
    // Skala: rechts steht der höhere von Richtwert und Rekord, die Runde heizt sie bis zu ihrem Wert
    const rq = ok && par ? ratio(g, rec.best, res.variant) : 0, oben = Math.max(1, rq), wo = v => Math.max(0, Math.min(1, v / oben)), rel = ok ? par ? wo(res.ratio) : 1 : 0;
    const marke = (cls, v, t) => `<span class="${cls}${wo(v) > .72 ? ' re' : wo(v) < .2 ? ' li' : ''}" style="left:${(wo(v) * 100).toFixed(2)}%">${t}</span>`;
    const el = h(`<div class="result${res.isNew ? ' rekord' : ''}">
      <div class="haupt"><div class="oben"><div class="wert"><div class="score"${Number.isFinite(r.score) ? ` style="--n:${fmt(g, r.score).length}"` : ''}>${Number.isFinite(r.score) ? split(fmt(g, r.score)) : '–'}</div><div class="mute">${esc(g.scoreLabel || T('Ergebnis', 'Result'))}</div></div>
        <div class="facts">${res.facts.map(([a, b]) => `<div><b>${esc(b)}</b>${esc(a)}</div>`).join('')}</div></div>
        ${ok && par ? `<div class="pegel">${marke('zr', 1, `${T('Richtwert', 'Target')} ${esc(fmt(g, par))}`)}<div class="eskala" role="img" aria-label="${T(`${num(res.ratio * 100)} % vom Richtwert`, `${num(res.ratio * 100)} % of the target`)}"><i style="--p:${rel}"></i><s style="left:${wo(1) * 100}%"></s></div>${marke('zb', rq, `${T('Rekord', 'Record')} ${esc(fmt(g, rec.best))}`)}</div>` : ''}
        <div class="text">${res.isNew ? `<p class="new">${T(`Neuer Rekord, vorher ${esc(fmt(g, res.old))}`, `New record, was ${esc(fmt(g, res.old))}`)}</p>` : ''}${ok ? `<p class="fazit">${verdict(g, res, rec)}</p>${par ? `<p>${grade(res.ratio)}${med ? `, ${esc(CK.MEDALS[med])}` : ''}</p>` : ''}<p class="ertrag"><b class="heat">+${num(res.xp)} ${HEAT}</b> ${T(`noch ${num(lv.need - lv.have)} bis Level ${lv.l + 1}`, `${num(lv.need - lv.have)} to level ${lv.l + 1}`)}</p>` : `<p class="fazit">${T('Diese Runde zählt nicht.', 'This round does not count.')}</p>`}${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}</div>
        <div class="acts"><button class="btn go" id="again" disabled>${T('Nochmal', 'Again')}</button>${up ? `<button class="btn" id="harder" disabled>${T(`Stufe ${esc(up[1])}`, `Try ${esc(up[1])}`)}</button>` : ''}${next && !me.play ? `<button class="btn ghost" id="nextgame" disabled>${T('Weiter mit', 'Next:')} ${esc(next.name)}</button>` : ''}<button class="btn ghost" id="tohome" disabled>${T('Alle Spiele', 'All games')}</button></div></div>
      <div class="rside"><div class="extra"></div>${ok && par ? spark(g, rec.hist.slice(-30), rec.best) : ''}<div class="top5" hidden></div></div></div>`);
    const ex = $('.extra', el); if (r.extra) ex.append(r.extra);
    for (const f of CK.resultExtras) { try { const x = f(res); if (x) ex.append(x); } catch (e) { console.error(e); } }
    if (!ex.children.length) ex.remove(); if (!res.facts.length) $('.facts', el).remove();
    const stage = $('.stage'); stage.replaceChildren(el); if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView();
    if (ok) countUp($('.score', el), g, r.score, rel, () => {
      if (!el.isConnected || !res.isNew || calm()) return; CK.sound('rekord');
      // Ein Rekord heizt die Seite hinter der Zahl auf
      try { const b = $('.score', el).getBoundingClientRect(), fx = CK.fx || {}; if (fx.heiss) for (const x of [.15, .5, .85]) fx.heiss(b.left + b.width * x, b.top + b.height * .6, .5, 70); } catch (e) { console.error(e); }
    });
    // Kurz gesperrt, damit Weiterklicken nach Spielende nichts auslöst.
    setTimeout(() => { if (cur === me) el.querySelectorAll('button').forEach(b => b.disabled = false); }, 700);
    $('#again', el).onclick = () => mount(); $('#tohome', el).onclick = () => CK.go('spiele');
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
      box.innerHTML = `<h2>${T('Rangliste', 'Leaderboard')}</h2><ol>${l.slice(0, 5).map((x, i) => `<li${x.me ? ' class="me"' : ''}><i>${i + 1}</i><span>${esc(x.name || T('Ohne Namen', 'No name'))}</span><b>${esc(fmt(res.g, Number(x.score)))}</b></li>`).join('')}</ol>`; box.hidden = false;
    } catch { /* ohne Netz bleibt der Block weg */ }
  };

  const setOpt = patch => { Object.assign(cur.opts, patch); if (!cur.play) CK.S.opts[cur.g.id] = { ...cur.opts }; CK.save(); mount(); };
  const paintHead = () => {
    if (!cur) return;
    const g = cur.g, r = record(g, variant(g, cur.opts)), box = $('.rec');
    if (box) box.innerHTML = g.par ? (r ? `${T('Rekord', 'Record')} <b style="color:${heat(Math.min(1, ratio(g, r.best, variant(g, cur.opts))))}">${esc(fmt(g, r.best))}</b>` : T('Noch kein Rekord', 'No record yet')) : '';
    const o = $('.opts'); if (!o || cur.play || g.ownBar) return;
    const vis = (g.opts || []).filter(d => !d.when || d.when(cur.opts)), rest = vis.filter(d => d !== g.level);
    const focus = o.contains(document.activeElement) && document.activeElement.dataset.o;
    const group = d => {
      // Die Beschriftung steht nur da, wo die Werte allein nichts sagen (reine Zahlen)
      const e = h(`<div class="opt${d === g.level ? ' stufe' : ''}" role="group" aria-label="${esc(d.label)}">${d.values.some(v => /[a-zäöü]/i.test(v[1])) ? '' : `<span>${esc(d.label)}</span>`}</div>`);
      for (const [val, lab] of d.values) { const b = h(`<button aria-pressed="${cur.opts[d.id] === val}"></button>`); b.dataset.o = d.id + val; b.textContent = lab; b.onclick = () => setOpt({ [d.id]: val }); e.append(b); }
      return e;
    };
    const more = h('<div class="weitere"></div>'); more.append(...rest.map(group));
    const parts = []; if (vis.includes(g.level)) parts.push(group(g.level));
    if (rest.length) { // am Handy eingeklappt: ein Knopf zeigt die aktuelle Wahl
      const b = h(`<button class="optbtn" aria-expanded="${o.classList.contains('auf')}"><span></span></button>`); b.lastElementChild.textContent = rest.map(d => (d.values.find(x => x[0] === cur.opts[d.id]) || ['', ''])[1]).join(', ');
      b.onclick = () => b.setAttribute('aria-expanded', o.classList.toggle('auf')); parts.push(b, more);
    }
    o.replaceChildren(...parts); if (focus) { const b = [...o.querySelectorAll('[data-o]')].find(x => x.dataset.o === focus); if (b && document.activeElement === document.body) b.focus({ preventScroll: true }); }
  };

  const fsOk = () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
  const showGame = (g, play) => {
    const all = CK.optsOf(g); if (play && play.opts) for (const d of g.opts || []) if (d.values.some(x => x[0] === play.opts[d.id])) all[d.id] = play.opts[d.id];
    cur = { g, opts: all, play, cleanups: new Map(), state: 'idle', run: {} };
    const kennt = CK.plays(g), sec = h(`<section class="play" data-zone="${g.group}"><div class="ghead"><h1>${esc(g.name)}</h1><div class="rec"></div><div class="gtools">${kennt ? `<button id="hilfe" aria-expanded="false">${T('Hilfe', 'Help')}</button>` : ''}<button id="voll"${fsOk() ? '' : ' hidden'}>${T('Vollbild', 'Fullscreen')}</button></div><p${kennt ? ' class="kennt"' : ''}>${esc(g.how)}</p></div><div class="opts"></div><div class="stage"></div><div class="foot desk">${g.par && !(play && play.noRestart) ? `<span><kbd>Tab</kbd> ${T('neu starten', 'restart')}</span>` : ''}<span><kbd>Esc</kbd> ${T('zurück', 'back')}</span></div></section>`);
    if (play && play.bar) $('.ghead', sec).before(play.bar);
    const hb = $('#hilfe', sec); if (hb) hb.onclick = () => hb.setAttribute('aria-expanded', !$('.ghead p', sec).classList.toggle('kennt'));
    $('#voll', sec).onclick = () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => { $('#voll', sec).hidden = true; }); } catch { $('#voll', sec).hidden = true; } };
    $('#app').replaceChildren(sec); mount();
    // Gleich so weit scrollen, dass die ganze Bühne zu sehen ist; der Spielname bleibt im Bild.
    // Manche Spiele messen ihr Feld erst nach dem ersten Bild, deshalb später noch zweimal, solange niemand selbst gescrollt hat.
    const me = cur; let y0 = 0; const passt = () => { if (cur !== me || me.state !== 'idle' || Math.abs(scrollY - y0) > 1) return; const ziel = Math.min($('.stage', sec).getBoundingClientRect().bottom + 18 - innerHeight, $(innerHeight < 480 ? '.stage' : '.ghead', sec).getBoundingClientRect().top - 6) + scrollY; if (ziel > y0) { scrollTo(0, ziel); y0 = scrollY; } };
    requestAnimationFrame(passt); setTimeout(passt, 90); setTimeout(passt, 450);
  };

  // Runde ferngesteuert starten. o = {opts, seed, onFinish(result) → true, onQuit(), bar:Element über der Bühne, noRestart}
  let next = null;
  const play = (id, o = {}) => { if (!byId[id]) return false; next = { id, o: { ...o } }; CK.go(id); return true; };
  const takePlay = id => { const n = next; next = null; return n && n.id === id ? n.o : null; };

  Object.assign(CK, { play, grade, calm, _run: { showGame, leave, mount, paintHead, takePlay, get cur() { return cur; } } });

  CK.css(`
  .ghead{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 22px;padding:clamp(14px,3vh,34px) 0 0;transition:opacity .16s}
  .ghead h1{font:700 clamp(24px,2.4vw,32px)/1.15 var(--display,Archivo,sans-serif);font-stretch:112%;letter-spacing:-.025em;margin:0;overflow-wrap:anywhere}
  .ghead .rec{color:var(--mute);font-size:15px;margin:0}.ghead .rec b{font-weight:600}
  .gtools{margin-left:auto;display:flex;gap:4px 20px}.gtools button,.optbtn{border:0;padding:0;background:none;color:var(--mute);font:inherit;font-size:15px;min-height:44px;cursor:pointer}.gtools button:hover,.gtools [aria-expanded=true]{color:var(--ink)}
  .ghead p{flex:0 0 100%;padding-right:max(0px,100% - 76ch);color:var(--mute);margin:0;line-height:1.5}.ghead p.kennt{display:none}
  .play .opts{display:flex;flex-wrap:wrap;align-items:center;gap:0 20px;margin:6px 0 14px;transition:opacity .16s}.play .opts:empty{display:none}.weitere{display:contents}
  .opt{display:flex;flex-wrap:wrap;align-items:center;gap:0 6px;margin:0;padding:0;background:none;border:0;border-radius:0}
  .opt>span{color:var(--mute);font-size:15px;padding:0 6px 0 0}
  .opt button{border:0;border-radius:0;background:none;box-shadow:none;color:var(--mute);font:inherit;font-size:15px;font-weight:500;min-height:44px;min-width:32px;padding:0 8px;cursor:pointer;transition:color .1s}
  .opt button:first-of-type{padding-left:0}.opt>span+button:first-of-type{padding-left:8px}
  .opt button:hover{color:var(--ink);background:none}.opt button[aria-pressed=true]{color:var(--acc);font-weight:600;background:none;box-shadow:none}
  .play .opts .opt:not(:last-child)::after{content:"";width:1px;height:17px;background:var(--line);margin-left:14px}.play .opts>.opt:has(+.weitere:empty)::after{display:none}
  .optbtn{display:none}
  .foot{display:flex;gap:6px 22px;flex-wrap:wrap;color:var(--mute);font-size:14px;margin-top:16px;transition:opacity .16s}
  body.playing :is(.ghead,.opts,.foot){opacity:.32}body.playing :is(.ghead,.opts,.foot):is(:hover,:focus-within){opacity:1}

  /* eigene Skala bzw. Zeitleiste am selben Platz */
  .stage:has(>:is(.g-cps,.g-doppelklick))>.hitze{display:none}
  .cdown{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:color-mix(in srgb,var(--bg),transparent 18%)}
  .cdown b{font:700 clamp(96px,20vw,190px)/1 var(--display,Archivo,sans-serif);font-stretch:115%;letter-spacing:-.045em;color:var(--ink);animation:cdown .6s linear both}
  @keyframes cdown{0%{color:var(--h5)}35%{color:var(--h4)}75%{color:var(--h2)}to{color:var(--h1)}}

  .stage>.result{flex:1;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:34px clamp(30px,6vw,90px);align-content:start;padding:clamp(16px,4vh,44px) 0 24px;background:none;animation:erg .16s ease-out}
  @keyframes erg{from{opacity:0}}
  .result .haupt{display:grid;gap:26px;align-content:start;min-width:0}.result .oben{display:flex;flex-wrap:wrap;align-items:flex-end;gap:20px clamp(28px,4.6vw,64px)}
  .result .score{font:700 clamp(60px,9vw,min(132px,calc(820px / var(--n,6))))/.88 var(--display,Archivo,sans-serif);font-stretch:115%;letter-spacing:-.045em;font-variant-numeric:tabular-nums;white-space:nowrap;margin:0 0 8px -.04em;color:var(--ink)}
  .result .score small{font-size:.36em;letter-spacing:-.02em;margin-left:.3em;color:var(--ink)}
  .result .facts{display:flex;flex-wrap:wrap;align-items:flex-end;gap:14px clamp(22px,3vw,44px);margin:0;padding:0;background:none;border:0}
  .result .facts div{display:block;background:none;border:0;padding:0;border-radius:0;box-shadow:none;color:var(--mute);font-size:15px;min-width:0;text-align:left}
  .result .facts b{display:block;font:700 clamp(22px,2.4vw,32px)/1.1 var(--display,Archivo,sans-serif);font-stretch:112%;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--ink);margin-bottom:3px}
  .pegel{position:relative;padding:24px 0;max-width:620px;font-size:14px;color:var(--mute)}.pegel>span{position:absolute;white-space:nowrap;transform:translateX(-50%)}.pegel .re{transform:translateX(-100%)}.pegel .li{transform:none}.pegel .zr{top:0}.pegel .zb{bottom:0}
  .eskala{position:relative;height:12px;background:color-mix(in srgb,var(--ink),transparent 91%)}
  .eskala i{position:absolute;inset:0;background:linear-gradient(90deg,var(--h0),var(--h1) 22%,var(--h2) 45%,var(--h3) 66%,var(--h4) 83%,var(--h5));clip-path:inset(0 calc((1 - var(--p))*100%) 0 0);animation:steigt .52s cubic-bezier(.2,.7,.3,1) backwards}
  @keyframes steigt{from{clip-path:inset(0 100% 0 0)}}
  .eskala s{position:absolute;top:-4px;height:4px;width:1px;margin-left:-1px;background:var(--mute)}
  .result .text{display:grid;gap:3px;color:var(--mute)}.result .text p{margin:0}.result .new{color:var(--acc);font-weight:600;background:none;padding:0}.result .fazit{color:var(--ink)}.fazit:empty{display:none}.ertrag .heat{color:var(--ink);font-weight:600;margin-right:.35em}
  .result .acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0}
  .rside{display:grid;gap:30px;align-content:start;min-width:0}.rside:empty{display:none}.result .extra{display:grid;gap:20px;min-width:0}
  .verlauf p{margin:9px 0 0;font-size:14px}.saeulen{display:flex;align-items:flex-end;gap:2px;height:84px;border-bottom:1px solid var(--line)}.saeulen i{flex:0 1 16px;min-width:3px}
  .top5 h2{font-size:15px;font-weight:600;margin:0 0 6px}.top5 ol{list-style:none;margin:0;padding:0}.top5 li{display:flex;gap:14px;padding:8px 0;border-top:1px solid var(--line);color:var(--mute)}.top5 li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}.top5 i{font-style:normal;min-width:1.2em}.top5 b{font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}.top5 .me :is(span,b){color:var(--acc)}
  @media(max-width:900px){.stage>.result{grid-template-columns:minmax(0,1fr)}.optbtn{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.optbtn::after{content:"";display:inline-block;width:6px;height:6px;margin:0 3px 3px 9px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}.optbtn[aria-expanded=true]{color:var(--ink)}.optbtn[aria-expanded=true]::after{transform:rotate(-135deg);margin-bottom:-1px}.weitere{display:none;flex:0 0 100%;flex-wrap:wrap;gap:0 20px}.opts.auf .weitere{display:flex}.play .opts>.opt::after{display:none}}
  @media(max-width:900px),(pointer:coarse){.play>.foot{display:none}}
  @media(max-width:760px){.ghead{padding-top:12px;gap:0 10px}.ghead h1{font-size:22px}.ghead .rec{font-size:14px}.ghead p{font-size:15px;padding-bottom:4px}.play .opts{margin:0 0 8px}.stage{scroll-margin-top:8px}.stage>.result{padding-top:14px;gap:26px}.result .haupt{gap:20px}.result .oben{gap:18px 26px}.result .btn.go{flex:1 1 160px}.result .score{font-size:clamp(46px,21vw,min(104px,calc(560px / var(--n,6))))}#voll{display:none}}
  @media(max-height:480px) and (orientation:landscape){.play .ghead p{display:none}.ghead{padding-top:4px}.play .opts{margin:0 0 4px}.stage{scroll-margin-top:4px}.stage>.result{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);padding-top:10px;gap:18px 30px}.result .haupt{gap:14px}.result .score{font-size:min(64px,calc(400px / var(--n,6)))}}`);
}
