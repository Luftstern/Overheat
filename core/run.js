/* Laufendes Spiel: Spielseite, Runde (ctx), Texteingabe, Ergebnis, ferngesteuerte Runden (CK.play). */
{
  const CK = window.CK, { T, $, esc, h, num, day, emit, fmt, record, variant, ratio, parOf, better, byId, games, HEAT } = CK;
  const calm = () => !!CK.S.cfg.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heat = v => CK.heatText ? CK.heatText(v) : 'var(--acc)';

  let cur = null; // {g, opts, play?, cleanups, state:'idle'|'playing'|'result'|'taken', t0, resultAt}
  Object.defineProperty(CK, 'cur', { get: () => cur });
  const stop = () => { if (!cur) return; CK.seedRand(); const all = [...cur.cleanups.keys()]; cur.cleanups.clear(); for (const f of all) { try { f(); } catch (e) { console.error(e); } } document.body.classList.remove('playing'); };
  const leave = () => { if (!cur) return; const p = cur.play; stop(); if (CK.hitze) CK.hitze.ende(); cur = null; if (p && p.onQuit && !p.done) { p.done = true; try { p.onQuit(); } catch (e) { console.error(e); } } };

  // Startebene der Spiele (N.los): dahinter läuft die Vorschau des Spiels, davor eine schräge Fläche mit Anleitung und Knopf
  const ebene = (el, g) => {
    const l = $('[data-los]', el); if (!l || !CK.vorschau || !CK.demo || !CK.demo[g.id]) return;
    l.classList.add('ebene'); l.prepend(h(CK.vorschau(g.id))); CK.beleben(l);
  };
  const grundWeg = () => { const p = $('.play'); if (!p) return; p.classList.remove('fertig', 'knall'); const c = $('.e-grund', p); if (c) c.remove(); };

  const mount = () => {
    stop(); const g = cur.g, stage = $('.stage'), el = h('<div class="root"></div>'); el.classList.add('g-' + g.id); stage.replaceChildren(el); grundWeg(); if (CK.hitze) CK.hitze.mount(g);
    cur.state = 'idle'; cur.el = el; cur.run = {}; const run = cur.run, me = cur, alive = () => cur === me && me.run === run;
    CK.seedRand(me.play && me.play.seed); 
    // Aufräum-Funktion → Ziel. Erledigte Zeitschaltungen und Listener entfernter Elemente fliegen wieder raus, sonst wächst der Speicher in langen Runden.
    const bag = me.cleanups, clean = (f, t = null) => { bag.set(f, t); return f; }; let limit = 300;
    const on = (t, type, fn, o) => {
      // Wer in einem Fenster schreibt, spielt nicht
      if (type === 'keydown' && (t === document || t === window)) { const f = fn; fn = e => { if (!(e.target.closest && e.target.closest('dialog input,dialog textarea,.modal input,.modal textarea'))) f(e); }; }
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
        ctx.start(); const o = h('<div class="cdown" aria-live="assertive"></div>'); el.append(o); clean(() => o.remove());
        const step = i => { if (!i) { o.remove(); CK.sound('go'); return fn(); } o.replaceChildren(h(`<b><span>${i}</span></b>`)); CK.sound('count'); ctx.after(() => step(i - 1), 600); }; step(n);
      },
      finish(r) { if (alive() && me.state !== 'result' && me.state !== 'taken') finish(r); },
      restart() { if (alive()) mount(); },
      best: () => (record(g, variant(g, me.opts)) || {}).best,
      typer: o => typer(ctx, o)
    };
    paintHead(); g.mount(ctx);
    // Mit Enter oder Tab neu gestartet: der Startknopf bekommt den Fokus, das nächste Enter legt los. Erst beim Loslassen, sonst startet eine gehaltene Taste gleich mit.
    on(document, 'keyup', e => { if ((e.key === 'Enter' || e.key === 'Tab') && me.state === 'idle' && document.activeElement.matches('body,.typer')) { const b = $('.btn.go:enabled', el); if (b) b.focus({ preventScroll: true }); } }); ebene(el, g);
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

  // Verlauf: eine Säule je Runde, volle Höhe = Rekord, die letzte ist diese Runde
  const spark = (g, hist, best) => {
    if (hist.length < 2) return '';
    const teil = s => Math.max(.03, Math.min(1, g.better === 'low' ? (s > 0 ? best / s : 1) : best > 0 ? s / best : 1));
    return `<div class="verlauf"><h3>${T(`Letzte ${hist.length} Runden`, `Last ${hist.length} rounds`)}</h3><div class="saeulen" role="img" aria-label="${T('Verlauf der letzten Runden, volle Höhe ist dein Rekord', 'Results of recent rounds, full height is your record')}">${hist.map((x, i) => `<i style="height:${(teil(x.s) * 100).toFixed(1)}%;animation-delay:${250 + i * 22}ms"></i>`).join('')}</div></div>`;
  };
  // Einschätzung gegenüber dem Richtwert für geübte Spieler (1 = erreicht)
  const GRADES = [[1.5, T('Weit über dem Richtwert', 'Far above the target')], [1.15, T('Über dem Richtwert', 'Above the target')], [1, T('Richtwert geschafft', 'Target reached')], [.8, T('Knapp unter dem Richtwert', 'Just below the target')], [.5, T('Über der Hälfte', 'Past halfway')], [0, T('Unter der Hälfte', 'Below halfway')]];
  const grade = r => GRADES.find(x => r >= x[0])[1];
  // Nächstes Spiel: am liebsten gleiches Gebiet und selten gespielt
  const suggest = g => {
    const v = games.filter(x => x !== g && x.par).map(x => ({ x, w: CK.plays(x) + (x.group === g.group ? 0 : 3) + Math.random() * 4 })).sort((a, b) => a.w - b.w);
    return v[0] && v[0].x;
  };
  // Zeile über der Zahl: knapp am Rekord vorbei, erster Wert oder schlicht vorbei
  const ruf = (g, res, rec) => {
    if (!res.valid) return T('Zählt nicht', 'Does not count'); if (res.first) return T('Dein erster Wert', 'Your first score');
    const a = res.score, b = rec.best, off = b ? Math.abs(a - b) / Math.abs(b) * 100 : 100;
    if (res.isNew) return T('Runde vorbei', 'Round over');
    return a === b ? T('Genau dein Rekord', 'Exactly your record') : off <= 12 ? (d => d ? T(`Noch ${esc(d)} bis zum Rekord`, `${esc(d)} short of your record`) : T('Haarscharf am Rekord vorbei', 'Just short of your record'))(abstand(g, a, b)) : T('Runde vorbei', 'Round over');
  };
  const besserAls = (g, res, rec) => { const old = rec.hist.slice(0, -1), worse = old.filter(x => better(g, res.score, x.s)).length; return !res.isNew && old.length >= 5 && worse / old.length >= .6 ? T(`Besser als ${num(worse / old.length * 100)} % deiner letzten Runden.`, `Better than ${num(worse / old.length * 100)} % of your recent rounds.`) : ''; };
  // Medaillen: [Nummer, Anteil am Richtwert, nötiger Wert]. Gerundet wie CK.nextMedal; mehr als 100 % geht nicht.
  const medaillen = (g, par) => [[1, .5], [2, .8], [3, 1], [4, 1.3]].map(([i, q]) => {
    let s = g.better === 'low' ? par / q : par * q; if (Number.isInteger(par) && (par >= 10 || g.id === 'sequenz' || g.id === 'zahlen')) s = g.better === 'low' ? Math.floor(s) : Math.ceil(s - 1e-9);
    return [i, q, s];
  }).filter(x => !(/%$/.test(fmt(g, x[2])) && x[2] > 100));
  // Abstand zweier Werte als Text, leer wenn er gerundet null ist. Aus „Level 3“ wird „3 Level“, aus „1 Platten“ nur „1“.
  const abstand = (g, a, b) => { const t = fmt(g, Math.abs(a - b)), z = (/\d[\d.,:]*/.exec(t) || [''])[0]; return !/[1-9]/.test(z) ? '' : /^\D/.test(t) ? T(`${z} ${t.replace(/\d.*/, '').trim()}`, z) : z === '1' ? z : t; };
  const harder = (g, o) => { const l = g.level; if (!l) return null; const i = l.values.findIndex(v => v[0] === o[l.id]); return l.values[i + 1] || null; };
  const teile = t => { const m = /^(.*\d\S*)\s+(\D+)$/.exec(t); return m ? [m[1], m[2]] : [t, '']; }; // Zahl und Einheit
  // Die Zahl so groß, wie Spalte und Fenster es erlauben
  const passeZahl = el => { const s = $('.score', el), z = s && $('.z', s); if (!z) return; const eng = innerWidth <= 900, max = Math.min(eng ? 150 : 300, innerHeight * (eng ? .18 : .335)); z.style.fontSize = '100px'; const b = z.offsetWidth; if (b) z.style.fontSize = Math.floor(Math.min(max, (s.clientWidth - 14) / b * 100)) + 'px'; };
  const countUp = (el, g, to, fertig) => {
    const z = $('.z', el), text = teile(fmt(g, to))[0];
    if (calm() || document.hidden || !(to > 0)) return fertig(); const t0 = performance.now(), ms = 850; let tick = -1;
    const f = t => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - p) ** 3, k = Math.floor(p * 15); z.textContent = p < 1 ? teile(fmt(g, Number.isInteger(to) ? Math.round(to * e) : to * e))[0] : text; if (p < 1) { if (k !== tick) { tick = k; CK.sound('zaehl', p); } requestAnimationFrame(f); } else { if (z.animate) z.animate([{ scale: 1.13 }, { scale: 1 }], { duration: 170, easing: 'ease-out' }); fertig(); } };
    f(t0); requestAnimationFrame(f);
  };
  /* Grund des Ergebnisses: schräge Bahnen ziehen durch. knall() wischt die Akzentfarbe darüber (neuer Rekord). */
  const grund = sec => {
    if (!CK.leben || !CK.malen) return { knall() { } }; const v = h('<canvas class="e-grund" aria-hidden="true"></canvas>'), { S, eo, hs } = CK.malen; let t1 = 0; sec.prepend(v);
    const bahnen = (x, w, hh, t, a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, hh); for (let k = 0; k < 6; k++) { const W = w + 900; S(x, b, ((hs(k * 7) * W + t * (26 + 46 * hs(k))) % W) - 450, 0, 60 + hs(k * 3) * Math.min(260, w * .3), hh, .1405); } };
    const o = CK.leben(v, (x, w, hh, t, j) => {
      const F = CK.farbe, a = [F('bg'), CK.mix(F('bg'), F('deep'), .5)], b = [F('acc'), CK.mix(F('acc'), F('acci') === '#FFFFFF' ? F('dunkel') : '#ffffff', .13)], p = !t1 ? 0 : calm() ? 1 : Math.min(1, (j - t1) / 260);
      if (p < 1) bahnen(x, w, hh, t, ...a); if (!p) return; if (p < 1) { const X = eo(p) * (w + hh * .2); S(x, F('dunkel'), -hh * .2 - 60, 0, X + 130, hh, .1405); x.beginPath(); x.moveTo(0, 0); x.lineTo(X, 0); x.lineTo(X - hh * .1405, hh); x.lineTo(0, hh); x.clip(); } bahnen(x, w, hh, t, ...b);
    });
    return { knall() { t1 = performance.now(); o.auffrischen(); } };
  };
  /* r = {score, facts:[[label, wert]], extra?:Element, note?:string, valid?:false} */
  const finish = r => {
    const me = cur, S = CK.S, xp0 = S.xp, g = me.g, opts = me.opts, v = variant(g, opts), ok = r.valid !== false && Number.isFinite(r.score);
    const ms = me.state === 'playing' ? performance.now() - me.t0 : 0;
    const heiss = (CK.hitze && CK.hitze.ende()) || 0; stop(); me.run = {}; me.state = 'result'; me.resultAt = performance.now();
    // Was in dieser Runde gemeldet wird (Erfolge, Aufgaben), steht im Ergebnis statt darüber
    const post = new MutationObserver(() => { }); post.observe($('#toasts'), { childList: true });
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
    CK.save(); if (cur !== me) return post.disconnect();
    let taken = false; if (me.play && me.play.onFinish) try { taken = me.play.onFinish(res) === true; } catch (e) { console.error(e); }
    if (cur !== me) return post.disconnect();
    CK.header(); if (taken || calm() || !res.isNew) CK.sound(res.isNew ? 'win' : ok || (me.play && me.play.frei) ? 'end' : 'error');
    const neu = post.takeRecords().flatMap(x => [...x.addedNodes]); post.disconnect();
    if (taken) { me.state = 'taken'; return paintHead(); }
    showResult(me, r, res, rec, xp0, neu);
  };

  // Level und Rang: je Level des Rangs ein Feld, der Zuwachs dieser Runde läuft hinein
  const stufen = xp0 => {
    const A = CK.level(xp0), B = CK.level(), R = CK.rank(B.l), von = R.next ? R.from : B.l - (B.l - R.from) % 5, bis = R.next || von + 5, w = (x, l) => l < x.l ? 1 : l === x.l ? x.have / x.need : 0;
    return `<div class="lvl"><div class="rang"><b>${esc(R.name)}</b><span>Level ${B.l}${CK.S.xp > xp0 ? `, <span class="plusxp">+${num(CK.S.xp - xp0)} ${HEAT}</span>` : ''}</span></div><div><div class="stufen" aria-hidden="true">${Array.from({ length: bis - von }, (_, i) => `<i><u class="plus" data-b="${w(B, von + i).toFixed(3)}" style="transform:scaleX(${w(A, von + i).toFixed(3)})"></u><u style="transform:scaleX(${w(A, von + i).toFixed(3)})"></u></i>`).join('')}</div><p><span>${T(`Noch ${num(B.need - B.have)} ${HEAT} bis Level ${B.l + 1}`, `${num(B.need - B.have)} ${HEAT} to level ${B.l + 1}`)}</span>${R.next ? `<span class="ziel">${T(`${esc(CK.rank(R.next).name)} ab Level ${R.next}`, `${esc(CK.rank(R.next).name)} from level ${R.next}`)}</span>` : ''}</p></div></div>`;
  };
  const showResult = (me, r, res, rec, xp0, post) => {
    const { g, valid: ok } = res, next = suggest(g), up = ok && res.ratio >= .8 && !me.play && harder(g, me.opts), par = parOf(g, res.variant), med = ok && par && CK.medalOf && CK.MEDALS ? CK.medalOf(res.ratio) : 0, sec = $('.play'), zahl = Number.isFinite(r.score), [z, einheit] = zahl ? teile(fmt(g, r.score)) : ['–', ''];
    // Vergleich: die Länge ist der Anteil am Richtwert, auch wenn beim Spiel weniger besser ist
    const q = v => ratio(g, v, res.variant), reihen = ok && par ? [[T('Jetzt', 'Now'), r.score, 'jetzt'], ...(res.first ? [] : [[res.isNew ? T('Alter Rekord', 'Old record') : T('Rekord', 'Record'), res.isNew ? res.old : rec.best, 'rek']]), [T('Richtwert', 'Target'), par, 'ziel']] : [], mx = Math.max(1e-6, ...reihen.map(x => q(x[1])));
    const balken = ([a, v, c]) => { const t = `<span>${a}</span>`; return `<li class="${c}"><div>${t}<i style="--w:${Math.max(1.5, q(v) / mx * 100).toFixed(1)}%" aria-hidden="true">${t}</i></div><b>${esc(teile(fmt(g, v))[0])}</b></li>`; };
    // Auf dunklen Flächen wären dunkle Balken nicht zu sehen
    const F = CK.farbe, hexhell = f => [1, 3, 5].reduce((a, i, k) => a + parseInt(f.slice(i, i + 2), 16) * [.3, .59, .11][k], 0) / 255, nacht = hexhell(F('deep')) < .3, farb = nacht ? `--rf:var(--ink);--ri:var(--bg)${F('zwei') === F('ink') ? ';--zf:var(--mute);--zi:var(--bg)' : ''}` : '';
    const zielM = ok && par && CK.MEDALS && medaillen(g, par).find(x => x[1] > ratio(g, rec.best, res.variant) + 1e-9), fehlt = zielM && abstand(g, zielM[2], r.score), mehr = res.isNew && abstand(g, r.score, res.old);
    const naechste = zielM ? `<p class="medziel"><b>${esc(CK.MEDALS[zielM[0]])}</b> ${T('ab', 'at')} ${esc(fmt(g, zielM[2]))}${fehlt ? T(`, dir fehlen ${esc(fehlt)}`, `, ${esc(fehlt)} to go`) : ''}</p>` : '';
    const text = ok ? [mehr ? T(`${esc(mehr)} besser als dein alter Rekord.`, `${esc(mehr)} better than your old record.`) : '', par ? `${grade(res.ratio)}${med ? `, ${esc(CK.MEDALS[med])}` : ''}.` : '', besserAls(g, res, rec)].filter(Boolean).join(' ') : T('Diese Runde zählt nicht.', 'This round does not count.');
    const el = h(`<div class="result${res.isNew ? ' rekord' : ''}" style="${farb}">
      <div class="haupt"><div class="kopfw"><h2 class="ruf"><span>${ruf(g, res, rec)}</span></h2><div class="score" aria-label="${zahl ? esc(fmt(g, r.score)) : ''}"><span class="z${/[,.]/.test(z) ? ' komma' : ''}">${esc(z)}</span></div><p class="einh">${esc(einheit && !ok ? einheit : g.scoreLabel || einheit || T('Ergebnis', 'Result'))}</p><p class="fazit">${text}</p>${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}</div>
        ${res.facts.length ? `<div class="facts">${res.facts.map(([a, b]) => `<div><b>${esc(b)}</b>${esc(a)}</div>`).join('')}</div>` : ''}<div class="extra neben"></div></div>
      <div class="rside">${reihen.length ? `<div class="gegen"><h3>${res.first ? T('Gegen den Richtwert', 'Against the target') : T('Gegen deinen Rekord', 'Against your record')}</h3><ul class="vgl">${reihen.map(balken).join('')}</ul>${naechste}</div>` : ''}<div class="extra spiel"></div>${ok && par ? spark(g, rec.hist.slice(-30), rec.best) : ''}<ul class="post" role="status" hidden></ul><div class="top5" hidden></div></div>
      <div class="fuss">${stufen(xp0)}<div class="acts"><button class="btn go" id="again" disabled>${T('Nochmal', 'Again')}</button>${up ? `<button class="btn" id="harder" disabled><span><small>${T('Stufe', 'Try')}</small>${esc(up[1])}</span></button>` : ''}${next && !me.play ? `<button class="btn" id="nextgame" disabled><span><small>${T('Weiter mit', 'Next')}</small>${esc(next.name)}</span></button>` : ''}<button class="btn" id="tohome" disabled>${T('Alle Spiele', 'All games')}</button></div></div></div>`);
    if (r.extra) $('.spiel', el).append(r.extra); for (const f of CK.resultExtras) { try { const x = f(res); if (x) $('.neben', el).append(x); } catch (e) { console.error(e); } }
    el.querySelectorAll('.extra').forEach(x => x.children.length || x.remove()); if (!$('.rside', el).querySelector(':scope>:not([hidden])') && CK.vorschau) { const d = h(`<div class="e-demo">${CK.vorschau(g.id)}</div>`), r0 = $('.rside', el); r0.replaceWith(d); CK.beleben(d); $('.haupt', el).append($('.post', r0)); }
    // Meldungen der Runde einsortieren, auch die, die gleich noch kommen
    const box = $('.post', el), rein = l => { for (const n of l) if (n.classList && n.classList.contains('toast')) { const li = h('<li><span></span></li>'); li.firstElementChild.textContent = n.textContent; box.append(li); box.hidden = false; n.remove(); } }; rein(post);
    const mo = new MutationObserver(l => { if (performance.now() - me.resultAt < 5000 && !document.querySelector('.modal')) rein(l.flatMap(x => [...x.addedNodes])); }); mo.observe($('#toasts'), { childList: true }); me.cleanups.set(() => mo.disconnect(), null);
    const stage = $('.stage'); grundWeg(); sec.classList.add('fertig'); const G = grund(sec); stage.replaceChildren(el); scrollTo(0, 0);
    passeZahl(el); const neu = () => passeZahl(el); addEventListener('resize', neu); me.cleanups.set(() => removeEventListener('resize', neu), null);
    if (ok) countUp($('.score', el), g, r.score, () => {
      if (!res.isNew || cur !== me) return; const b = $('.ruf', el), ganz = () => { sec.style.setProperty('--gegen', F('acci') === '#FFFFFF' ? F('dunkel') : '#fff'); sec.classList.add('knall'); b.firstElementChild.textContent = T('Neuer Rekord', 'New record'); G.knall(); }; ganz(); if (calm()) return;
      CK.sound('rekord'); b.animate([{ transform: 'translateX(-120px) skewX(-34deg) scale(1.35)' }, { transform: 'skewX(-8deg)' }], { duration: 200, easing: 'cubic-bezier(.1,.9,.2,1)' });
      const farben = [F('bg'), F('dunkel'), F('zwei'), F('bg')], fx = CK.fx; if (fx && fx.mitte) { fx.mitte($('.score .z', el), { n: 70, kraft: 2.1, farben }); me.run.nach = setTimeout(() => { if (cur === me && b.isConnected) fx.mitte(b, { n: 36, kraft: 1.5, farben }); }, 170); }
    });
    // Balken und Level laufen kurz nach der Zahl los
    setTimeout(() => { el.classList.add('an'); el.querySelectorAll('.plus').forEach(i => { i.style.transform = `scaleX(${i.dataset.b})`; }); }, 40);
    // Kurz gesperrt, damit Weiterklicken nach Spielende nichts auslöst.
    setTimeout(() => { if (cur === me) el.querySelectorAll('.acts button').forEach(b => b.disabled = false); }, 700);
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
    const me = cur; let y0 = 0; const passt = () => { if (cur !== me || me.state !== 'idle' || Math.abs(scrollY - y0) > 1) return; const kopf = document.fullscreenElement ? 0 : ($('#top').offsetHeight || 0), ziel = Math.min($('.stage', sec).getBoundingClientRect().bottom + 8 - innerHeight, $(innerHeight < 480 ? '.stage' : '.ghead', sec).getBoundingClientRect().top - kopf - 4) + scrollY; if (ziel > y0) { scrollTo(0, ziel); y0 = scrollY; } };
    requestAnimationFrame(passt); setTimeout(passt, 90); setTimeout(passt, 450);
  };

  // Runde ferngesteuert starten. o = {opts, seed, onFinish(result) → true, onQuit(), bar:Element über der Bühne, noRestart, ersetzen: Adresse der laufenden Runde ersetzen statt eine neue im Verlauf anlegen}
  let next = null;
  const play = (id, o = {}) => { if (!byId[id]) return false; next = { id, o: { ...o } }; if (o.ersetzen && location.hash !== '#' + id) location.replace('#' + id); else CK.go(id); return true; };
  const takePlay = id => { const n = next; next = null; return n && n.id === id ? n.o : null; };

  Object.assign(CK, { play, grade, calm, _run: { showGame, leave, mount, paintHead, takePlay, get cur() { return cur; } } });

  CK.css(`
  .play{position:relative;display:flex;flex-direction:column;min-height:calc(100svh - var(--kopf))}main:has(>.play){padding-bottom:0;max-width:none}.play>.stage{flex:1;min-height:clamp(360px,60svh,900px)}.stage:has(>.result){overflow:visible}
  .ghead{display:flex;align-items:center;gap:2px 24px;padding:clamp(8px,2vh,18px) 0 2px;transition:opacity .16s}
  .ghead h1{font-size:clamp(38px,4.2vw,58px);margin:0;overflow-wrap:anywhere}
  .ghead .rec{color:var(--mute);font:italic 700 18px/1.2 var(--ui)}.ghead .rec b{color:var(--ink);font-variant-numeric:tabular-nums}
  .gtools{margin-left:auto;display:flex;gap:4px 20px}.gtools button,.optbtn{border:0;padding:0;background:none;color:var(--ink);font:italic 700 17px/1 var(--ui);min-height:44px;cursor:pointer}.gtools button:hover,.gtools [aria-expanded=true]{color:var(--ink)}
  .ghead h1{flex:none;max-width:60vw}.ghead .rec{flex:none}.ghead p{order:3;flex:0 1 62ch;color:var(--ink);margin:0 0 0 auto;font-size:15.5px;line-height:1.35}.ghead .gtools{order:4;margin-left:0;flex:none}.ghead p.kennt~.gtools,.ghead:has(p.kennt) .gtools{margin-left:auto}.ghead p.kennt{display:none}
  .play .opts{display:flex;flex-wrap:wrap;align-items:center;gap:0 20px;margin:4px 0 14px -9px;transition:opacity .16s}.play .opts:empty{display:none}.weitere{display:contents}
  .optbtn{display:none}
  .foot{display:flex;gap:6px 22px;flex-wrap:wrap;color:var(--mute);font-size:15px;padding:10px 0 12px;transition:opacity .16s}
    main:has(>.play.fertig){overflow-x:clip}
  body.playing :is(.gtools,.foot,.ghead p,.opts button:not([aria-pressed=true])){opacity:.45}body.playing :is(.gtools,.foot,.opts button):is(:hover,:focus-within){opacity:1}
  #tohome{display:none}html:fullscreen #tohome{display:inline-flex}
  .stage .btn:focus-visible{outline-offset:-3px}
  .opts:empty+.stage{padding-top:14px}
  .cdown{position:absolute;inset:0 calc(50% - 50vw);z-index:9;display:grid;place-items:center;overflow:hidden;background:color-mix(in srgb,var(--bg),transparent 38%)}
  .cdown b{display:grid;place-items:center;width:clamp(170px,22vw,280px);height:clamp(150px,19vw,240px);background:var(--acc);color:var(--acci);box-shadow:-14px 14px 0 var(--dunkel);transform:skewX(var(--s));animation:slam .2s cubic-bezier(.1,.9,.2,1)}
  .cdown span{transform:skewX(8deg);font:italic 900 clamp(120px,16vw,200px)/1 var(--display);font-stretch:112%;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
  @keyframes slam{from{transform:translateX(90px) skewX(-26deg) scale(1.25);opacity:0}}

  /* Anzeigen im Spiel: eine dunkle Leiste, der erste Wert auf Akzent, Zahl und Beschriftung in einer Zeile */
  .stage .hud{--ink:#fff;--mute:color-mix(in srgb,#fff 84%,var(--dunkel));--weiss:#fff;--deep:#ffffff2b;--line:#ffffff4d;--acct:color-mix(in srgb,var(--acc),#fff 45%);--err:var(--acct);position:relative;isolation:isolate;align-items:center;gap:4px clamp(20px,3vw,44px);min-height:52px;margin:0 6px 10px;padding:5px 24px;color:#fff}
  .stage .hud::before{content:"";position:absolute;inset:0;z-index:-2;background:var(--dunkel);transform:skewX(var(--s))}
  .stage .hud>div:has(>b:first-child){display:flex;align-items:baseline;gap:8px;font-size:16px;line-height:1.1}
  .stage .hud>div>b:first-child{padding:0;font-size:clamp(27px,2.6vw,36px);line-height:1.1}
  .stage .hud>div:first-child:has(>b){position:relative;color:var(--acci);align-self:stretch;align-items:center;margin:-5px 0 -5px -24px;padding:0 24px}.stage .hud>div:first-child>b{color:var(--acci)}.stage .hud>div:first-child:has(>b)::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--acc);transform:skewX(var(--s))}
  /* neben einem Brett: jeder Wert eine eigene Platte */
  @media(min-width:900px) and (min-height:481px){.play .stage>.root:is(.g-sequenz,.g-muster,.g-schulte,.g-magma,.g-lichter,.g-rohre,.g-minen,.g-farbton) .hud{padding:0;gap:6px;margin:0 6px 10px;align-items:stretch;align-self:start}.stage>.root:is(.g-sequenz,.g-muster,.g-schulte,.g-magma,.g-lichter,.g-rohre,.g-minen,.g-farbton) .hud{&::before{content:none}&>div,&>div:first-child:has(>b){position:relative;display:grid;gap:3px;margin:0;padding:9px 12px 9px 18px;min-width:130px}&>div::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--dunkel);transform:skewX(var(--s))}&>div:first-child::before{background:var(--acc)}&>div>b:first-child{font-size:34px}}}

  /* Startebene: das Spiel läuft als Vorschau, davor eine dunkle schräge Fläche mit Anleitung und Los */
  .play>.stage .nx-feld>.nx-los.ebene{display:block;padding:0;overflow:hidden;background:var(--bg);text-align:left}
  .play>.stage .ebene>.demo{position:absolute;top:0;right:0;width:61%;height:100%}
  .play>.stage .ebene>div{position:absolute;isolation:isolate;top:0;bottom:0;left:0;width:42%;max-width:none;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:clamp(16px,3.4vh,30px);padding:20px 60px 20px clamp(24px,3vw,44px);color:#fff;--ink:#fff;--mute:color-mix(in srgb,#fff 84%,var(--dunkel))}
  .play>.stage .ebene>div::before{content:"";position:absolute;z-index:-1;inset:0 0 0 -140px;background:var(--dunkel);border-right:14px solid var(--acc);transform:skewX(var(--s));animation:ebene .2s cubic-bezier(.1,.9,.2,1)}@keyframes ebene{from{transform:translateX(-40%) skewX(var(--s))}}
  .ebene p{margin:0;font:italic 800 clamp(20px,1.9vw,26px)/1.25 var(--ui)}.ebene .nx-auf{font-size:17px}
  .play>.stage .ebene .btn.go{min-width:min(100%,270px);min-height:clamp(76px,13vh,104px);font-size:clamp(44px,4.4vw,62px);font-stretch:112%;letter-spacing:-.03em;clip-path:polygon(15px 0,100% 0,calc(100% - 15px) 100%,0 100%);transition:translate .08s}.play>.stage .ebene:hover .btn.go,.play>.stage .ebene .btn.go:hover{background:#fff;color:#120A08}.ebene:active .btn.go{translate:-4px 5px}

  /* Meldungen: Platte mit Akzentkante in der Kopfzeile (Lage in style.css) */
  #toasts .toast{border-left:16px solid var(--acc);padding:6px 28px 6px 18px;clip-path:polygon(12px 0,100% 0,calc(100% - 9px) 100%,0 100%);animation:toast .18s cubic-bezier(.1,.9,.2,1)}@keyframes toast{from{transform:translateX(-70px);opacity:0}}

  /* Ergebnis */
  #app{--acc0:var(--acc);--acci0:var(--acci);--bg0:var(--bg)}
  .play{isolation:isolate;color:var(--ink)}.e-grund{position:absolute;z-index:-1;top:0;left:calc(50% - 50vw);width:100vw;height:100%}
  .play.knall{--bg:var(--acc0);--ink:var(--acci0);--acc:var(--dunkel);--acci:#fff;--acct:var(--acci0);--weiss:var(--acci0);--mute:color-mix(in srgb,var(--acci0),var(--acc0) 10%);--deep:color-mix(in srgb,var(--acc0),var(--gegen,#fff) 22%);--feld:var(--deep);--line:color-mix(in srgb,var(--acc0),var(--acci0) 30%);--zwei:color-mix(in srgb,var(--dunkel),var(--acc0) 30%);--bi:#fff}
  .medziel{margin:10px 0 0;font:italic 700 17px/1.3 var(--ui)}.medziel b{font-weight:900}
  .play.fertig{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}.play.fertig>*{grid-column:1/-1;grid-row:1}.play.fertig>:is(.ghead,.opts){grid-row:2}.play.fertig>.stage{grid-row:3}
  .play.fertig>.ghead{grid-column:1;padding:8px 0 0}.fertig>.ghead h1{font-size:28px;max-width:none}.fertig>.ghead :is(.rec,.gtools,p),.play.fertig>.foot{display:none}.play.fertig>.opts{grid-column:2;justify-content:flex-end;margin:8px 0 0}.play.fertig>.stage{padding:0;overflow:visible;min-height:0}
  .stage>.result{flex:1;display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);grid-template-rows:1fr auto;gap:0 clamp(28px,4vw,60px)}
  .result .e-demo{align-self:stretch;margin:6px 0 26px;min-height:200px;transform:skewX(var(--s));overflow:hidden;position:relative;border:12px solid var(--dunkel)}.e-demo canvas{position:absolute;top:0;left:-12%;width:124%;height:100%;transform:skewX(8deg)}
  .result .haupt,.result .rside{align-self:center;display:grid;gap:clamp(14px,2.6vh,24px);padding-block:14px}.result:has(.spiel) :is(.haupt,.rside){align-self:start}.result .kopfw{display:grid;justify-items:start;gap:0}
  .result .ruf{margin:0 0 0 8px;padding:10px 24px;background:var(--dunkel);color:#fff;transform:skewX(var(--s));font-size:clamp(24px,2.5vw,34px);font-stretch:112%;line-height:1}.result .ruf span{display:block;transform:skewX(8deg)}.knall .result .ruf{font-size:clamp(32px,3.4vw,46px)}
  .result .score{width:100%;margin:clamp(12px,2.6vh,22px) 0 .1em -4px;white-space:nowrap}.result .score .z{display:inline-block;transform-origin:0 60%;font:italic 900 200px/.86 var(--display);font-stretch:112%;letter-spacing:-.06em;font-variant-numeric:tabular-nums}
  .result .einh{font:italic 800 clamp(19px,1.8vw,24px)/1.2 var(--ui);padding-left:6px}.result :is(.fazit,.note){padding-left:6px;font-size:17px}
  .result h3{font-size:24px;font-stretch:108%;margin:0 0 10px}
  .result .facts{gap:12px clamp(22px,2.6vw,40px);padding-left:6px}.result .facts div{color:var(--ink);font:italic 700 16px/1.3 var(--ui)}.result .facts b{font-size:32px;line-height:1.1}@media(min-width:901px){.result .facts:has(>:nth-child(6)){gap:8px 22px}.result .facts:has(>:nth-child(6)) div{font-size:15px;font-stretch:84%}.result .facts:has(>:nth-child(6)) b{font-size:25px}.result .spiel~.verlauf .saeulen{height:64px}}
  .result .post{list-style:none;margin:0 6px;padding:0;display:flex;flex-wrap:wrap;gap:6px}.post li{background:#fff;color:#120A08;transform:skewX(var(--s));padding:9px 18px;font:italic 800 16px/1.25 var(--ui);animation:slam .2s cubic-bezier(.1,.9,.2,1)}.knall .post li{background:var(--dunkel);color:#fff}.post span{display:block;transform:skewX(8deg)}
  .result .z.komma{margin-bottom:.13em}
  .result .extra{display:grid;gap:14px}.result .neben{display:flex;flex-wrap:wrap;gap:8px;margin:0 6px}.result .neben>*{flex:0 1 auto;width:auto;min-height:58px;border:0;padding:8px 26px;background:var(--deep);clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}.result .neben :is(b,small,span){font-style:italic}.result .neben b{font-size:18px;font-weight:800;line-height:1.2}.result .neben :is(small,span){font-size:15px;font-weight:600;line-height:1.25;color:var(--ink)}.result .neben .d-knopf{align-content:center}.result .neben .d-knopf:hover{background:var(--dunkel)}.result .neben .d-knopf:hover :is(b,small){color:#fff}.result .neben .f-medal .medal{width:44px;height:24px;flex:none}.result .neben .f-medal{--acc:var(--acc0);--line:#ffffff80;background:var(--dunkel);color:#fff}.result .neben .f-medal span{color:#fff}.gegen{min-width:0}
  .vgl{list-style:none;margin:0 8px;padding:0;display:grid;gap:7px;transform:skewX(var(--s))}.vgl li{display:flex;align-items:stretch;height:clamp(44px,8vh,62px);--f:var(--rf,var(--dunkel));--fi:var(--ri,#fff)}.vgl .jetzt{--f:var(--acc);--fi:var(--acci)}.vgl .ziel{--f:var(--zf,var(--zwei));--fi:var(--zi,var(--bi))}.knall .vgl :is(.rek,.ziel){--f:var(--zwei);--fi:var(--bi)}
  .vgl div{position:relative;flex:1;background:var(--deep)}.vgl i{position:absolute;inset:0;background:var(--f);color:var(--fi);clip-path:inset(0 100% 0 0);transition:clip-path .85s cubic-bezier(.1,.8,.2,1)}.an .vgl i{clip-path:inset(0 calc(100% - var(--w)) 0 0)}
  .vgl span{position:absolute;inset:0 20px;display:flex;align-items:center;transform:skewX(8deg);font:italic 800 20px/1 var(--ui);white-space:nowrap}.vgl b{flex:none;min-width:3.1em;padding-left:.4em;display:flex;align-items:center;justify-content:flex-end;transform:skewX(8deg);font-size:32px;font-weight:900;font-stretch:108%;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums}.vgl .jetzt b{font-size:38px;min-width:2.61em;padding-left:.34em}
  .saeulen{display:flex;align-items:flex-end;gap:4px;height:clamp(64px,14vh,116px);margin:0 8px;transform:skewX(var(--s));border-bottom:4px solid var(--rf,var(--dunkel))}.knall .saeulen{border-color:var(--dunkel)}.saeulen i{flex:1 1 0;max-width:90px;background:var(--rf,var(--dunkel));transform-origin:0 100%;animation:hoch .3s cubic-bezier(.1,.9,.2,1) both}.knall .saeulen i{background:var(--zwei)}.result .saeulen i:last-child{background:var(--acc)}@keyframes hoch{from{transform:scaleY(0)}}
  .result .fuss{grid-column:1/-1;position:sticky;bottom:0;z-index:4;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:34px;padding:18px 0;color:#fff;--ink:#fff;--weiss:#fff;--acc:var(--acc0);--acci:var(--acci0)}.result .fuss::before{content:"";position:absolute;z-index:-1;inset:0 calc(50% - 50vw);background:var(--dunkel)}
  .lvl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:28px;align-items:center}.lvl .rang{display:grid;gap:6px;font:italic 700 17px/1 var(--ui);white-space:nowrap}.lvl .rang b{font-size:32px;font-weight:900;font-stretch:108%;letter-spacing:-.02em}.lvl .plusxp{background:var(--acc);color:var(--acci);padding:1px 8px;margin-left:2px}
  .stufen{display:flex;gap:5px;height:30px;margin:0 4px;transform:skewX(var(--s))}.stufen i{flex:1;position:relative;overflow:hidden;background:#ffffff2b}.stufen u{position:absolute;inset:0;background:#fff;transform-origin:0 50%}.stufen .plus{background:var(--acc);transition:transform .8s .5s cubic-bezier(.2,.8,.2,1)}
  .lvl p{display:flex;justify-content:space-between;gap:12px;margin-top:8px;font:italic 700 15px/1.1 var(--ui)}
  .result .acts{display:flex;flex-wrap:nowrap;gap:0;margin:0}.result .acts .btn{min-height:70px;padding:6px 24px;margin-left:-3px;max-width:230px;background:#fff;color:#120A08;font-size:19px;font-weight:900;line-height:1.1;text-align:left;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}.result .acts .btn:disabled{opacity:1}.result .acts small{display:block;font:italic 700 15px/1.1 var(--ui);margin-bottom:3px}.result .acts .go{background:var(--acc);color:var(--acci);font-size:32px;padding-inline:38px;max-width:none}.result .acts .btn:hover{background:color-mix(in srgb,var(--acc),#fff 45%);color:#120A08}
  .top5 ol{list-style:none;margin:0;padding:0}.top5 li{display:flex;align-items:center;gap:12px;padding:7px 14px;margin-bottom:4px;background:var(--deep);font:italic 700 17px/1.2 var(--ui)}.top5 li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.top5 i{font-weight:900;min-width:1.2em}.top5 b{font-size:20px;font-variant-numeric:tabular-nums}.top5 :is(img,svg){width:28px;height:28px}.top5 .me{background:var(--dunkel);color:#fff}
  @media(max-width:1180px) and (min-width:901px){.result .fuss{gap:20px}.lvl{grid-template-columns:auto}.lvl>div:last-child{display:none}}
  @media(max-width:900px){
  .stage .hud{margin-inline:3px;flex-wrap:nowrap;gap:2px 13px;padding:4px 12px 4px 14px;min-height:46px}.stage .hud>div:has(>b:first-child){gap:4px;font-size:15px;line-height:1;font-stretch:75%;align-items:center}.stage .hud>div>b:first-child{white-space:nowrap}.stage .hud>div>b:first-child{font-size:24px;font-stretch:100%}.stage .hud>div:first-child:has(>b){margin:-4px 0 -4px -14px;padding:0 12px 0 14px}
  .play>.stage .ebene>.demo{width:100%;height:calc(100% - 200px)}.play>.stage .ebene>div{top:auto;width:auto;right:0;height:224px;padding:34px 22px 16px;gap:14px;justify-content:flex-end}.play>.stage .ebene>div::before{inset:0 -20px -30px;border:0;border-top:10px solid var(--acc);transform:skewY(-4deg);animation:none}.ebene p{font-size:18px}.play>.stage .ebene .btn.go{width:100%;min-height:72px;font-size:42px}
  .play.fertig{display:flex;padding-bottom:var(--tabbar);min-height:calc(100svh - var(--kopf))}.play.fertig>.ghead{grid-column:1/-1}.play.fertig>.opts{grid-column:1/-1;justify-content:flex-start;margin:0 0 0 -9px}.fertig>.ghead h1{font-size:24px}.play.fertig>.stage{min-height:0}.result .e-demo{display:none}
  .stage>.result{display:flex;flex-direction:column;gap:14px;padding-top:8px}.result :is(.haupt,.rside,.fuss){display:contents}.result .kopfw{order:0}.gegen{order:1}.result .post{order:2}.lvl{order:3}.result .facts{order:4}.result .spiel{order:5}.verlauf{order:6}.result .neben{order:7}.top5{order:8}.result .acts{order:9;position:sticky;bottom:var(--tabbar);z-index:4;margin:auto calc(var(--pad)*-1) 0;padding:8px 10px;background:var(--dunkel)}
  .lvl,.result .acts{--acc:var(--acc0);--acci:var(--acci0);--ink:#fff;--weiss:#fff;color:#fff}.lvl{grid-template-columns:minmax(0,1fr);gap:10px;margin-inline:calc(var(--pad)*-1);padding:14px var(--pad);background:var(--dunkel)}.lvl .rang{display:flex;align-items:baseline;justify-content:space-between}.lvl .rang b{font-size:24px}.stufen{height:20px}.lvl .ziel{display:none}
  .result .ruf{font-size:22px;padding:8px 16px}.knall .result .ruf{font-size:30px}.result .score{margin:12px 0 4px -2px}.result .einh{font-size:18px}.result :is(.fazit,.note){font-size:16px}.result h3{font-size:20px;margin-bottom:7px}.result .fuss::before{content:none}.vgl{gap:5px;margin-right:0}.vgl li{height:38px}.vgl span{font-size:17px;inset:0 14px}.vgl b{font-size:23px}.vgl .jetzt b{font-size:27px}
  .result .facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.post li{padding:7px 14px;font-size:15px}
  .result .acts .btn{flex:1 1 0;min-width:0;min-height:58px;padding:4px 14px;font-size:16px}.result .acts .go{flex:1.5 1 0;font-size:25px;padding-inline:12px}.result .acts .btn span{overflow:hidden;text-overflow:ellipsis;font-stretch:84%}}
  @media(max-width:380px){.stage .hud>div:has(>b:first-child){display:grid;gap:1px;justify-items:start}.stage .hud>div>b:first-child{font-size:21px}.stage .hud>div:first-child:has(>b){align-content:center}}
  @media(max-width:900px){.optbtn{display:block;max-width:100%;padding-left:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.optbtn::after{content:"";display:inline-block;width:6px;height:6px;margin:0 3px 3px 9px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}.optbtn[aria-expanded=true]{color:var(--ink)}.optbtn[aria-expanded=true]::after{transform:rotate(-135deg);margin-bottom:-1px}.weitere{display:none;flex:0 0 100%;flex-wrap:wrap;gap:0 20px}.opts.auf .weitere{display:flex}}
  @media(max-width:900px),(pointer:coarse){.play>.foot{display:none}}
  @media(max-width:900px){.ghead{flex-wrap:wrap;gap:2px 14px}.ghead h1{max-width:none}.ghead p{flex:0 0 100%;margin:0}.ghead .gtools{order:2;margin-left:auto}.play{min-height:calc(100svh - var(--kopf) - var(--tabbar))}}
  @media(max-width:760px){.ghead h1{font-size:34px}.ghead p{font-size:15px}.stage{scroll-margin-top:8px}#voll{display:none}}
  @media(max-width:380px){.ghead h1{font-size:30px;font-stretch:100%}.result .acts .btn{padding-inline:10px}.result .acts .go{font-size:20px;padding-inline:4px}.result .acts small{white-space:nowrap}}
  @media(max-height:480px) and (orientation:landscape){.play .ghead p{display:none}.ghead{padding-top:4px}.ghead h1{font-size:20px}.play .opts{margin-bottom:4px}.stage{scroll-margin-top:4px}#tohome{display:inline-flex}.play.fertig{flex-flow:row wrap;align-content:flex-start;gap:0 20px}.play.fertig>.ghead{padding:0;flex:none}.play.fertig>.opts{margin:0 0 0 auto}.play.fertig>.opts .optbtn{min-height:40px}.play.fertig>.stage{flex:0 0 100%}
  .stage>.result{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 24px;padding-top:4px}.stage>.result .kopfw{padding:0}.result .gegen{grid-column:2}.result :is(.post,.lvl,.facts,.spiel,.verlauf,.neben,.top5,.acts){grid-column:1/-1}.result .ruf{font-size:18px;padding:6px 14px}.knall .result .ruf{font-size:22px}.result .score{margin:8px 0 0}.result .gegen h3{display:none}.vgl li{height:36px}.result .acts .btn{min-height:44px}
  .play>.stage .ebene>.demo{width:61%;height:100%}.play>.stage .ebene>div{right:auto;top:0;height:auto;width:46%;padding:10px 40px 10px 22px;justify-content:center}.play>.stage .ebene>div::before{inset:0 0 0 -100px;border-top:0;border-right:10px solid var(--acc);transform:skewX(var(--s))}.play>.stage .ebene .btn.go{min-height:58px;font-size:34px}}`);
}
