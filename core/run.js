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
    stop(); const g = cur.g, stage = $('.stage'), el = h('<div class="root"></div>'); el.classList.add('g-' + g.id); stage.replaceChildren(el); if (CK.hitze) CK.hitze.mount(g);
    cur.state = 'idle'; cur.el = el; cur.run = {}; const run = cur.run, me = cur, alive = () => cur === me && me.run === run;
    CK.seedRand(me.play && me.play.seed); 
    // Aufräum-Funktion → Ziel. Erledigte Zeitschaltungen und Listener entfernter Elemente fliegen wieder raus, sonst wächst der Speicher in langen Runden.
    const bag = me.cleanups, clean = (f, t = null) => { bag.set(f, t); return f; }; let limit = 300;
    const on = (t, type, fn, o) => {
      // Wer in der Suche links oder in einem Fenster schreibt, spielt nicht
      if (type === 'keydown' && (t === document || t === window)) { const f = fn; fn = e => { if (!(e.target.closest && e.target.closest('#leiste input,dialog input,dialog textarea,.modal input,.modal textarea'))) f(e); }; }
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
        const step = i => { if (!i) { o.remove(); CK.sound('go'); return fn(); } const b = h(`<b>${i}</b>`); o.replaceChildren(b); if (CK.fx) CK.fx.pop(b, 4); CK.sound('count', i); ctx.after(() => step(i - 1), 600); }; step(n);
      },
      finish(r) { if (alive() && me.state !== 'result' && me.state !== 'taken') finish(r); },
      restart() { if (alive()) mount(); },
      best: () => (record(g, variant(g, me.opts)) || {}).best,
      typer: o => typer(ctx, o)
    };
    paintHead(); g.mount(ctx);
    // Mit Enter oder Tab neu gestartet: der Startknopf bekommt den Fokus, das nächste Enter legt los. Erst beim Loslassen, sonst startet eine gehaltene Taste gleich mit.
    on(document, 'keyup', e => { if ((e.key === 'Enter' || e.key === 'Tab') && me.state === 'idle' && document.activeElement.matches('body,.typer')) { const b = $('.btn.go:enabled', el); if (b) b.focus({ preventScroll: true }); } });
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
    ctx.on(document, 'keydown', e => { if (document.activeElement !== inp && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1 && !(e.target.closest && e.target.closest(e.key === ' ' ? 'button,a,input,textarea,select' : 'input,textarea,select'))) focus(); });
    focus(); ctx.after(focus, 0);
    return { focus, input: inp };
  };

  // Verlauf: ein Punkt je Runde, oben ist immer besser. Die Linie ist der Rekord, bei einem neuen Rekord der alte. Zeigen oder Antippen nennt die einzelne Runde.
  const verlauf = (g, hist, linie, neu) => {
    const n = hist.length, v = hist.map(x => x.s); if (n < 2) return null;
    const lo = Math.min(linie, ...v), hi = Math.max(linie, ...v), y = s => lo === hi ? 50 : (g.better === 'low' ? s - lo : hi - s) / (hi - lo) * 100, x = i => i / (n - 1) * 100;
    const satz = T(`Letzte ${n} Runden, oben ist besser`, `Last ${n} rounds, higher up is better`), name = `${neu ? T('Alter Rekord', 'Old record') : T('Rekord', 'Record')} ${fmt(g, linie)}`;
    const el = h(`<div class="verlauf"><div class="vfeld" role="img" aria-label="${esc(`${satz}. ${name}. ${T('Diese Runde', 'This round')} ${fmt(g, v[n - 1])}`)}"><div><s style="top:${y(linie)}%"><b>${esc(name)}</b></s><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${v.map((s, i) => `${x(i).toFixed(2)},${y(s).toFixed(2)}`).join(' ')}"/></svg>${v.map((s, i) => `<i style="left:${x(i)}%;top:${y(s)}%"></i>`).join('')}</div></div><p class="mute"></p></div>`);
    const feld = $('.vfeld', el), innen = feld.firstElementChild, punkte = [...feld.querySelectorAll('i')], p = $('p', el), zeig = k => { punkte.forEach((e, i) => e.classList.toggle('an', i === k)); p.textContent = k < 0 ? satz : `${k === n - 1 ? T('Diese Runde', 'This round') : k === n - 2 ? T('Vorige Runde', 'Previous round') : T(`Vor ${n - 1 - k} Runden`, `${n - 1 - k} rounds ago`)}: ${fmt(g, v[k])}`; };
    feld.onpointermove = feld.onpointerdown = e => { const r = innen.getBoundingClientRect(); zeig(Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1))))); };
    feld.onpointerleave = () => zeig(-1); zeig(-1); return el;
  };
  // Einschätzung gegenüber dem Richtwert für geübte Spieler (1 = erreicht)
  const GRADES = [[1.5, T('Weit über dem Richtwert', 'Far above the target')], [1.15, T('Über dem Richtwert', 'Above the target')], [1, T('Richtwert geschafft', 'Target reached')], [.8, T('Knapp unter dem Richtwert', 'Just below the target')], [.5, T('Über der Hälfte', 'Past halfway')], [0, T('Unter der Hälfte', 'Below halfway')]];
  const grade = r => GRADES.find(x => r >= x[0])[1];
  // Nächstes Spiel: am liebsten gleiches Gebiet und selten gespielt
  const suggest = g => {
    const v = games.filter(x => x !== g && x.par).map(x => ({ x, w: CK.plays(x) + (x.group === g.group ? 0 : 3) + Math.random() * 4 })).sort((a, b) => a.w - b.w);
    return v[0] && v[0].x;
  };
  // Medaillen auf der Skala: [Nummer, Anteil am Richtwert, nötiger Wert]. Gerundet wie CK.nextMedal; mehr als 100 % geht nicht.
  const stufen = (g, par) => [[1, .5], [2, .8], [3, 1], [4, 1.3]].map(([i, q]) => {
    let s = g.better === 'low' ? par / q : par * q; if (Number.isInteger(par) && (par >= 10 || g.id === 'sequenz' || g.id === 'zahlen')) s = g.better === 'low' ? Math.floor(s) : Math.ceil(s - 1e-9);
    return [i, q, s];
  }).filter(x => !(/%$/.test(fmt(g, x[2])) && x[2] > 100));
  // Abstand zweier Werte als Text, leer wenn er gerundet null ist. Aus „Level 3“ wird „3 Level“, aus „1 Platten“ nur „1“.
  const abstand = (g, a, b) => { const t = fmt(g, Math.abs(a - b)), z = (/\d[\d.,:]*/.exec(t) || [''])[0]; return !/[1-9]/.test(z) ? '' : /^\D/.test(t) ? T(`${z} ${t.replace(/\d.*/, '').trim()}`, z) : z === '1' ? z : t; };
  // Ein Satz, der zur nächsten Runde lockt: knapp am Rekord vorbei, besser als sonst oder schlicht der Rekord
  const verdict = (g, res, rec) => {
    if (res.isNew) return ''; if (res.first) return T('Dein erster Wert.', 'Your first score.');
    const a = res.score, b = rec.best, off = b ? Math.abs(a - b) / Math.abs(b) * 100 : 100;
    if (a === b) return T('Genau dein Rekord.', 'Exactly your record.');
    if (off <= 12) { const d = abstand(g, a, b); return `<b>${d ? T(`Noch ${esc(d)} bis zum Rekord.`, `${esc(d)} short of your record.`) : T('Haarscharf am Rekord vorbei.', 'Just short of your record.')}</b>`; }
    const old = rec.hist.slice(0, -1), worse = old.filter(x => better(g, a, x.s)).length;
    return old.length >= 5 && worse / old.length >= .6 ? `${T(`Besser als ${num(worse / old.length * 100)} % deiner letzten Runden.`, `Better than ${num(worse / old.length * 100)} % of your recent rounds.`)}` : '';
  };
  const harder = (g, o) => { const l = g.level; if (!l) return null; const i = l.values.findIndex(v => v[0] === o[l.id]); return l.values[i + 1] || null; };
  const split = t => { const m = /^(.*\d\S*)\s+(\D+)$/.exec(t); return m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(t); };
  const breite = t => { const m = /^(.*\d\S*)\s+(\D+)$/.exec(t); return m ? (m[1].length + .7 + m[2].length * .32).toFixed(1) : t.length; }; // in Zeichen, die Einheit steht klein daneben
  // Zahl zählt hoch, lauf(0..1) bewegt die Skala im selben Takt
  const countUp = (el, g, to, lauf, fertig) => {
    if (calm() || document.hidden) { lauf(1, true); return fertig(); } const from = g.better === 'low' ? to * 2 : 0, t0 = performance.now(), ms = 620; let tick = 0;
    const f = t => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - p) ** 3; el.innerHTML = split(fmt(g, p === 1 ? to : from + (to - from) * e)); lauf(e); if (p < 1) { if (t - tick > 55 + p * 60) { tick = t; CK.sound('zaehl', e); } requestAnimationFrame(f); } else fertig(); };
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
    const { g, valid: ok } = res, next = suggest(g), up = ok && res.ratio >= .8 && !me.play && harder(g, me.opts), par = parOf(g, res.variant), lv = CK.level(), med = ok && par && CK.medalOf && CK.MEDALS ? CK.medalOf(res.ratio) : 0, titel = esc(g.scoreLabel || T('Ergebnis', 'Result'));
    // Skala: Marken für die Medaillen, rechts endet sie bei der letzten Medaille oder beim Rekord. Darunter der Rekord vor dieser Runde.
    const st = ok && par ? stufen(g, par) : [], rq = ok && par ? ratio(g, rec.best, res.variant) : 0, oben = Math.max(1, rq, ...st.map(x => x[1])), wo = v => Math.max(0, Math.min(1, v / oben)), alt = res.isNew ? ratio(g, res.old, res.variant) : rq;
    const marke = (cls, v, t) => `<span class="${cls}${wo(v) > .72 ? ' re' : wo(v) < .2 ? ' li' : ''}" style="left:${(wo(v) * 100).toFixed(2)}%">${t}</span>`;
    const ziel = CK.MEDALS && st.find(x => x[1] > rq + 1e-9), fehlt = ziel && abstand(g, ziel[2], r.score), neu = res.isNew && abstand(g, r.score, res.old);
    const el = h(`<div class="result${res.isNew ? ' rekord' : ''}">
      <div class="haupt"><h2 class="titel">${titel}</h2><div class="oben"><div class="wert"><div class="score"${Number.isFinite(r.score) ? ` style="--n:${breite(fmt(g, r.score))}"` : ''}>${Number.isFinite(r.score) ? split(fmt(g, r.score)) : '–'}</div></div></div>
        ${ok && par ? `<div class="pegel">${CK.MEDALS ? st.filter(x => oben < 1.6 || x[1] > 1).map(x => marke('zm', x[1], esc(CK.MEDALS[x[0]]))).join('') : ''}<div class="eskala" role="img" aria-label="${T(`${num(res.ratio * 100)} % vom Richtwert`, `${num(res.ratio * 100)} % of the target`)}"><i></i>${st.map(x => `<u style="left:${wo(x[1]) * 100}%"></u>`).join('')}${res.first ? '' : `<s style="left:${wo(alt) * 100}%"></s>`}</div>${res.first ? '' : marke('zb', alt, `${res.isNew ? T('Vorher', 'Before') : T('Rekord', 'Record')} ${esc(fmt(g, res.isNew ? res.old : rec.best))}`)}${ziel ? `<p class="ziel"><b>${esc(CK.MEDALS[ziel[0]])}</b> ${T('ab', 'at')} ${esc(fmt(g, ziel[2]))}${fehlt ? T(`, dir fehlen ${esc(fehlt)}`, `, ${esc(fehlt)} to go`) : ''}</p>` : ''}</div>` : ''}
        <div class="acts"><button class="btn go" id="again" disabled>${T('Nochmal', 'Again')}${me.play && me.play.noRestart ? '' : '<kbd aria-hidden="true">Enter</kbd>'}</button>${up ? `<button class="btn" id="harder" disabled>${T(`Stufe ${esc(up[1])}`, `Try ${esc(up[1])}`)}</button>` : ''}${next && !me.play ? `<button class="btn ghost" id="nextgame" disabled>${T('Weiter mit', 'Next:')} ${esc(next.name)}</button>` : ''}<button class="btn ghost" id="tohome" disabled>${T('Alle Spiele', 'All games')}</button></div>
        <div class="facts">${res.facts.map(([a, b]) => `<div><b>${esc(b)}</b>${esc(a)}</div>`).join('')}</div>
        <div class="text">${res.isNew ? `<p class="new">${neu ? T(`${esc(neu)} besser als dein alter Rekord`, `${esc(neu)} better than your old record`) : T(`Vorher ${esc(fmt(g, res.old))}`, `Was ${esc(fmt(g, res.old))}`)}</p>` : ''}${ok ? `<p class="fazit">${verdict(g, res, rec)}</p>${par ? `<p>${grade(res.ratio)}${med ? `, ${esc(CK.MEDALS[med])}` : ''}</p>` : ''}<p class="ertrag"><b class="heat">+${num(res.xp)} ${HEAT}</b> ${T(`noch ${num(lv.need - lv.have)} bis Level ${lv.l + 1}`, `${num(lv.need - lv.have)} to level ${lv.l + 1}`)}</p>` : `<p class="fazit">${T('Diese Runde zählt nicht.', 'This round does not count.')}</p>`}${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}</div></div>
      <div class="rside"><div class="extra"></div><div class="top5" hidden></div></div></div>`);
    const ex = $('.extra', el); if (r.extra) ex.append(r.extra);
    for (const f of CK.resultExtras) { try { const x = f(res); if (x) ex.append(x); } catch (e) { console.error(e); } }
    const vl = ok && par && verlauf(g, rec.hist.slice(-30), res.isNew ? res.old : rec.best, res.isNew); if (vl) ex.after(vl);
    if (!ex.children.length) ex.remove(); if (!res.facts.length) $('.facts', el).remove();
    const stage = $('.stage'); stage.replaceChildren(el); if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView();
    // Ablauf: Zahl und Skala laufen gemeinsam, jede erreichte Medaille rastet mit einem Ton ein, der Rest erscheint nacheinander, zuletzt der Rekord.
    if (CK.fx) CK.fx.rein([...el.querySelectorAll('.facts>div,.ziel,.text>p'), ...el.querySelectorAll('.extra>*,.verlauf')], 60);
    const fuell = $('.eskala i', el), namen = [...el.querySelectorAll('.pegel .zm')], hoch = st.filter(x => res.ratio >= x[1] - 1e-9); let da = 0;
    const lauf = (e, still) => {
      if (!fuell) return; const q = res.ratio * e; fuell.style.width = wo(q) * 100 + '%';
      while (da < hoch.length && (e === 1 || q >= hoch[da][1])) { const m = namen[namen.length - st.length + da]; if (m) m.classList.add('an'); if (!still) { CK.sound('stempel', hoch[da][0], true); if (m && CK.fx) CK.fx.pop(m, 2); } da++; }
    };
    if (ok) countUp($('.score', el), g, r.score, lauf, () => { const j = $('.vfeld i:last-child', el); if (CK.fx) CK.fx.pop(j, 12); if (!res.isNew) return; el.classList.add('da'); $('.titel', el).textContent = T('Neuer Rekord', 'New record'); if (!calm()) CK.sound('rekord'); });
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
      box.innerHTML = `<h2>${T('Rangliste', 'Leaderboard')}</h2><ol>${l.slice(0, 5).map((x, i) => `<li${x.me ? ' class="me"' : ''}><i>${i + 1}</i>${CK.avatar(x.avatar || x.name)}<span>${esc(x.name || T('Ohne Namen', 'No name'))}</span><b>${esc(fmt(res.g, Number(x.score)))}</b></li>`).join('')}</ol>`; box.hidden = false;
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

  // Runde ferngesteuert starten. o = {opts, seed, onFinish(result) → true, onQuit(), bar:Element über der Bühne, noRestart, ersetzen: Adresse der laufenden Runde ersetzen statt eine neue im Verlauf anlegen}
  let next = null;
  const play = (id, o = {}) => { if (!byId[id]) return false; next = { id, o: { ...o } }; if (o.ersetzen && location.hash !== '#' + id) location.replace('#' + id); else CK.go(id); return true; };
  const takePlay = id => { const n = next; next = null; return n && n.id === id ? n.o : null; };

  Object.assign(CK, { play, grade, calm, _run: { showGame, leave, mount, paintHead, takePlay, get cur() { return cur; } } });

  CK.css(`
  .play{position:relative}.stage:has(>.result){overflow:visible}
  .ghead{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 22px;padding:clamp(10px,2.4vh,24px) 0 0;transition:opacity .16s}
  .ghead h1{font-size:28px;margin:0;overflow-wrap:anywhere}
  .ghead .rec{color:var(--mute);font-size:15px}.ghead .rec b{color:var(--ink);font-variant-numeric:tabular-nums}
  .gtools{margin-left:auto;display:flex;gap:4px 20px}.gtools button,.optbtn{border:0;padding:0;background:none;color:var(--mute);font:inherit;font-size:15px;min-height:44px;cursor:pointer}.gtools button:hover,.gtools [aria-expanded=true]{color:var(--ink)}
  .ghead p{flex:0 0 100%;padding-right:max(0px,100% - 68ch);color:var(--mute);margin:0;line-height:1.5}.ghead p.kennt{display:none}
  .play .opts{display:flex;flex-wrap:wrap;align-items:center;gap:0 20px;margin:4px 0 14px -9px;transition:opacity .16s}.play .opts:empty{display:none}.weitere{display:contents}
  .optbtn{display:none}
  .foot{display:flex;gap:6px 22px;flex-wrap:wrap;color:var(--mute);font-size:14px;margin-top:16px;transition:opacity .16s}
  body.playing :is(.ghead,.opts,.foot){opacity:.35}body.playing :is(.ghead,.opts,.foot):is(:hover,:focus-within){opacity:1}
  #tohome{display:none}html:fullscreen #tohome{display:inline-flex}
  .stage .btn:focus-visible{outline-offset:-3px}
  .opts:empty+.stage{padding-top:14px}
  .cdown{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:color-mix(in srgb,var(--bg),transparent 15%)}
  .cdown b{font:500 clamp(90px,15vw,150px)/1 var(--display);color:var(--ink);font-variant-numeric:tabular-nums}

  .stage>.result{flex:1;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:34px clamp(30px,5vw,72px);align-content:start;padding:clamp(6px,2vh,24px) 0 30px;animation:blende .16s ease-out}
  .result .haupt{display:grid;gap:22px;align-content:start}.result .titel{margin:0;font-size:17px;line-height:26px;color:var(--mute);font-weight:400}.result.da .titel{color:var(--acc);font-weight:500;font-size:20px}
  .result .oben{margin-top:-18px}.result .wert{container-type:inline-size;position:relative}
  .result.da .wert::after{content:"";position:absolute;inset:0;background:var(--acc);transform:scaleX(0);animation:wisch .44s var(--ease)}.result.da .score{color:var(--acc);animation:umfaerben .44s}
  @keyframes wisch{0%{transform:scaleX(0);transform-origin:left}45%{transform:none;transform-origin:left}46%{transform:none;transform-origin:right}100%{transform:scaleX(0);transform-origin:right}}@keyframes umfaerben{0%,45%{color:var(--ink)}46%{color:var(--acc)}}
  .result .score{font:500 min(clamp(72px,13vh,120px),calc(150cqw/var(--n,6)))/1.1 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
  .result .score small{font-size:.35em;font-weight:400;margin-left:.3em;color:var(--mute)}
  .result .facts{display:flex;flex-wrap:wrap;align-items:flex-end;gap:14px clamp(24px,3vw,44px)}
  .result .facts div{color:var(--mute);font-size:15px;text-align:left}
  .result .facts b{display:block;font:500 26px/1.2 var(--display);font-variant-numeric:tabular-nums;color:var(--ink)}
  .pegel{position:relative;padding-top:26px;font-size:14px;color:var(--mute)}.pegel>span{position:absolute;white-space:nowrap;transform:translateX(-50%)}.pegel .re{transform:translateX(-100%)}.pegel .li{transform:none}.pegel .zm{top:0}.pegel .zm.an{color:var(--ink)}.pegel .zb{top:37px}.pegel .ziel{margin-top:32px;font-size:16px}.pegel:has(>.zb:last-child){padding-bottom:26px}.eskala+.ziel{margin-top:12px}.ziel b{color:var(--ink)}
  .eskala{position:relative;height:8px;border-radius:2px;background:var(--line);overflow:clip;overflow-clip-margin:6px}.eskala i{position:absolute;inset:0 auto 0 0;width:0;border-radius:2px;background:var(--acc)}
  .eskala :is(s,u){position:absolute;top:0;height:8px;width:2px;margin-left:-2px;background:var(--bg)}.eskala u[style="left:100%"]{display:none}.eskala s{top:-3px;height:14px;background:var(--ink)}
  .result .text{display:grid;gap:3px;color:var(--mute)}.result .text p{margin:0}.result .new{color:var(--ink)}.result .fazit{color:var(--ink)}.fazit:empty{display:none}.ertrag .heat{color:var(--ink);margin-right:.35em}
  .result .acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:0}.result #again{padding-inline:18px;gap:9px}#again kbd{background:none;color:inherit;padding:0;opacity:.75}@media(pointer:coarse){#again kbd{display:none}}.result .acts .btn{transition:opacity .12s}
  .rside{display:grid;gap:30px;align-content:start}.rside:empty{display:none}.result .extra{display:contents}.rside .d-knopf{order:1}.top5{order:2}
  .vfeld{height:150px;padding:26px 7px 8px;touch-action:pan-y;border-bottom:1px solid var(--line)}.vfeld>div{position:relative;height:100%}.vfeld svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.vfeld polyline{fill:none;stroke:var(--mute);stroke-width:1.5;stroke-linejoin:round;vector-effect:non-scaling-stroke;opacity:.6}
  .vfeld i{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--mute)}.vfeld i.an{background:var(--ink)}.vfeld i:last-child{width:12px;height:12px;margin:-6px;background:var(--acc)}.vfeld i.an:last-child{outline:2px solid var(--ink)}
  .vfeld s{position:absolute;left:-7px;right:-7px;border-top:1px dashed var(--ink);text-decoration:none}.vfeld s b{position:absolute;left:0;bottom:3px;font-weight:400;font-size:14px;line-height:1.3;color:var(--ink);background:var(--bg);padding-right:6px;white-space:nowrap}
  .verlauf p{margin:8px 0 0;font-size:14px;font-variant-numeric:tabular-nums}.saeulen i{border-radius:2px 2px 0 0}
  .top5 h2{font-size:17px;margin:0 0 6px}.top5 ol{list-style:none;margin:0;padding:0}.top5 li{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1px solid var(--line);color:var(--mute)}.top5 li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}.top5 i{font-style:normal;min-width:1.2em}.top5 b{color:var(--ink);font-variant-numeric:tabular-nums}.top5 :is(img,svg){width:28px;height:28px;border-radius:var(--r1)}.top5 .me :is(span,b){color:var(--acc)}
  @media(max-width:900px){.stage>.result{grid-template-columns:minmax(0,1fr)}.optbtn{display:block;max-width:100%;padding-left:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.optbtn::after{content:"";display:inline-block;width:6px;height:6px;margin:0 3px 3px 9px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}.optbtn[aria-expanded=true]{color:var(--ink)}.optbtn[aria-expanded=true]::after{transform:rotate(-135deg);margin-bottom:-1px}.weitere{display:none;flex:0 0 100%;flex-wrap:wrap;gap:0 20px}.opts.auf .weitere{display:flex}}
  @media(max-width:900px),(pointer:coarse){.play>.foot{display:none}}
  @media(max-width:760px){.ghead h1{font-size:24px}.ghead p{font-size:15px}.stage{scroll-margin-top:8px}.stage>.result{gap:28px}.result .btn.go{flex:1 1 100%}#voll{display:none}}
  @media(max-height:480px) and (orientation:landscape){.play .ghead p{display:none}.ghead{padding-top:4px}.ghead h1{font-size:20px}.play .opts{margin-bottom:4px}.stage{scroll-margin-top:4px}#tohome{display:inline-flex}.stage>.result{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);padding-top:4px;gap:18px 30px}.result .haupt{gap:12px}.result .acts{order:-1}.result :is(.titel,.oben){order:-2}.result .score{font-size:min(64px,calc(145cqw/var(--n,6)))}}`);
}
