/* Wortfall, Tipprennen, Alphabet-Sprint, Tastentest. Oben: CK.feel, gemeinsames Spielgefühl für arcade, klick, reflex, denken, fabrik. */
CK.feel = (() => {
  // Früher gemalte Kulissen. Die Bühne ist jetzt leer, die Aufrufe bleiben ohne Wirkung.
  const leer = () => '', TEILE = { mix: (a, b, p) => `color-mix(in srgb,var(--${a}),var(--${b}) ${p}%)`, ...Object.fromEntries('grat wolke sonne farn blatt zapfen kristall punkte svg pfad'.split(' ').map(k => [k, leer])) };
  const { T } = CK, L = { leicht: T('Leicht', 'Easy'), mittel: T('Mittel', 'Medium'), schwer: T('Schwer', 'Hard') };
  let zeiger = false; // zuletzt mit Maus oder Finger bedient, nicht mit Tab oder Pfeilen
  addEventListener('pointerdown', () => { zeiger = true; }, true); addEventListener('keydown', e => { if (e.key === 'Tab' || /^Arrow/.test(e.key)) zeiger = false; }, true);
  return {
    stufe: () => ({ id: 'stufe', label: T('Stufe', 'Difficulty'), values: Object.entries(L), def: 'mittel' }),
    // Rekordschlüssel: „mittel“ behält den alten Schlüssel, leicht und schwer hängen sich an.
    key: (alt, stufe) => stufe === 'mittel' ? alt || 'std' : (alt ? alt + '-' : '') + stufe,
    hard: v => v.endsWith('leicht') ? 'leicht' : v.endsWith('schwer') ? 'schwer' : 'mittel',
    color: (el, token) => getComputedStyle(el).getPropertyValue(token).trim() || undefined,
    // Funken aus der Mitte eines Elements oder an einer Fensterposition
    burst(at, o = {}) { if (!CK.fx || !CK.fx.burst) return; let x = at.x, y = at.y; if (at.getBoundingClientRect) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; } CK.fx.burst(x, y, o); },
    shake(el, p) { if (CK.fx && CK.fx.shake) CK.fx.shake(el, p); },
    erupt(p, x, y) { if (CK.fx && CK.fx.erupt) CK.fx.erupt(p, x, y); },
    pop(ctx, el) { if (!ctx.reduced && el.animate) el.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); },
    // Wärmefeld als unterste Ebene eines Behälters: g.add(x, y, kraft, radius) in seinen Koordinaten, g.an(element, kraft, radius) unter ein Element
    glut(host, o) { const cv = document.createElement('canvas'); cv.className = 'glut'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv); const g = CK.waerme(cv, o); g.an = (el, kraft, radius) => { const a = cv.getBoundingClientRect(), b = el.getBoundingClientRect(); g.add(b.left - a.left + b.width / 2, b.top - a.top + b.height / 2, kraft, radius); }; return g; },
    // Schriftfarbe, die auf CK.heat(v) lesbar ist
    auf: v => { const [r, g, b] = CK.heatRGB(v); return r * .299 + g * .587 + b * .114 > 118 ? '#0c0d10' : '#fff'; },
    // Per Tastatur angesteuerter Knopf oder Link: dem gehört die Leertaste. Nach einem Mausklick auf eine Option gehört sie dem Spiel.
    knopf: (e, eigen) => e.target instanceof Element && e.target !== eigen && !!e.target.closest('button,a,summary') && !zeiger,
    // Kleine Bildschirme: Bühne ganz ins Bild holen
    zeig(ctx) { ctx.el.parentElement.scrollIntoView({ block: innerHeight < ctx.el.parentElement.offsetHeight + 80 ? 'start' : 'nearest', behavior: 'instant' }); },
    // Tab verlassen und zurück: fn(true) beim Gehen, fn(false) beim Wiederkommen
    // Tasten, die einem Dialog oder Eingabefeld außerhalb des Spiels gelten, gehören nicht dem Spiel
    fremd: (ctx, e) => !!document.querySelector('.modal') || (e.target instanceof Element && !ctx.el.contains(e.target) && !!e.target.closest('input,textarea,select')),
    away(ctx, fn) { ctx.on(document, 'visibilitychange', () => fn(document.hidden)); },
    bild: name => name === 'teile' ? TEILE : ''
  };
})();
{
  const { T, h, num, $, pick, shuffle, feel } = CK, rand = () => CK.rand();
  CK.css(`.glut{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}`);
  // Tempo der letzten Anschläge als Hitze: 1 = Rekord oder Richtwert
  const takt = ziel => { let t = []; return { an() { t.push(performance.now()); if (t.length > 7) t.shift(); }, wert() { const n = t.length; return n < 2 ? .3 : Math.max(.12, Math.min(1, (n - 1) / 5 / ((t[n - 1] - t[0]) / 60000) / ziel)); }, weg() { t = []; } }; };
  const now = () => performance.now(), low = c => c.toLowerCase();
  const touch = matchMedia('(pointer:coarse)').matches;
  const LANG = { id: 'sprache', label: T('Sprache', 'Language'), values: [['de', T('Deutsch', 'German')], ['en', T('Englisch', 'English')]], def: CK.lang };

  // Handy: Bildschirmtastatur beim Antippen öffnen und das Spiel in den freien Platz darüber einpassen.
  const phone = (ctx, inp, fit) => {
    const vv = window.visualViewport; if (!vv || !touch) return;
    const full = innerHeight, open = () => vv.height < full * .8;
    ctx.on(ctx.el, 'click', e => { if (!open() && !e.target.closest('button,a')) { inp.blur(); inp.focus({ preventScroll: true }); } });
    const upd = () => { fit(open() ? vv.height : 0); if (open()) ctx.el.scrollIntoView({ block: 'start' }); };
    ctx.on(vv, 'resize', upd); if (open()) upd();
  };
  const noRepeat = (ctx, inp) => ctx.on(inp, 'keydown', e => { if (e.repeat && e.key.length === 1) e.preventDefault(); });

  /* ================= Wortfall: je näher am Boden, desto heißer ================= */
  CK.css(`
  .g-wortregen .hud b.up{color:var(--acc)}
  .g-wortregen .sky{position:relative;flex:1 0 320px;overflow:hidden;cursor:text}
  .g-wortregen .word{position:absolute;left:0;top:0;white-space:pre;font:500 23px/1 var(--mono);font-stretch:87%;padding:10px 0;color:var(--ink);will-change:transform;z-index:1}
  .g-wortregen .word i{font-style:normal}
  .g-wortregen .word.lock{z-index:2;box-shadow:inset 0 -2px 0 var(--ink)}
  .g-wortregen .pts{position:absolute;left:0;top:0;pointer-events:none;z-index:3}
  .g-wortregen .pts span{display:block;font:500 17px/1 var(--mono);color:var(--ink);padding:12px 0;animation:wr-weg .6s ease-out forwards}
  @keyframes wr-weg{40%{opacity:1}to{opacity:0}}
  .g-wortregen .grenze{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;z-index:1}
  .g-wortregen .grenze i{height:3px;background:var(--ink)}.g-wortregen .grenze i.off{background:repeating-linear-gradient(90deg,var(--mute) 0 3px,transparent 3px 11px);height:1px;align-self:end}
  .g-wortregen .ansage{position:absolute;left:12px;right:12px;top:58%;text-align:center;font-size:17px;color:var(--mute);z-index:4;pointer-events:none}
  @media(max-width:760px){.g-wortregen .hud{flex-wrap:nowrap}.g-wortregen .word{font-size:19px}}`);
  // gap = Sekunden zwischen zwei Wörtern, fall = Sekunden vom oberen zum unteren Rand, len = Wortlänge
  const RAIN = { leicht: { gap: 2.5, fall: 13, len: [2, 6] }, mittel: { gap: 1.9, fall: 10, len: [3, 8] }, schwer: { gap: 1.45, fall: 7.5, len: [4, 12] } };
  CK.game({
    id: 'wortregen', key: 'W', name: T('Wortfall', 'Wordfall'), group: 'type', tags: ['words'], desc: T('Wörter tippen, bevor sie unten sind', 'Type words before they land'), scoreLabel: T('Punkte', 'Points'),
    how: T('Tipp die fallenden Wörter, bevor sie den Boden erreichen. Mit der Rücktaste lässt du ein angefangenes Wort los. Fehlerfreie Wörter erhöhen den Multiplikator.', 'Type the falling words before they reach the floor. Backspace lets go of a word you started. Words without mistakes raise the multiplier.'),
    icon: '<path d="M8 9h13M27 17h13M9 25h9"/><path d="M33 23v10M28.500 29l4.500 4.500 4.500-4.500"/><path d="M6 41h36"/>',
    opts: [feel.stufe(), LANG],
    variant: o => `${o.sprache}-${o.stufe === 'mittel' ? 'normal' : o.stufe}`, // alte Schlüssel: de-normal, en-schwer …
    better: 'high', par: v => v.endsWith('leicht') ? 10000 : v.endsWith('schwer') ? 3000 : 6000, format: v => num(v),
    mount(ctx) {
      const R = RAIN[ctx.opts.stufe], pool = CK.words[ctx.opts.sprache].filter(w => w.length >= R.len[0] && w.length <= R.len[1]);
      ctx.el.innerHTML = `<div class="hud"><div><b data-p>0</b>${T('Punkte', 'Points')}</div><div><b data-m>×1</b>${T('Multiplikator', 'Multiplier')}</div><div><b data-v>3</b>${T('Leben', 'Lives')}</div></div><div class="sky"><div class="grenze" role="img"><i></i><i></i><i></i></div><div class="ansage"><span></span></div></div>`;
      const sky = $('.sky', ctx.el), hint = $('.ansage', ctx.el), hintT = hint.firstElementChild, P = $('[data-p]', ctx.el), M = $('[data-m]', ctx.el), hearts = $('.grenze', ctx.el), V = $('[data-v]', ctx.el), glut = feel.glut(sky, { kalt: .95 }), uhr = takt(60);
      const say = t => { hintT.textContent = t; hint.hidden = !t; };
      let warm = 0, words = [], lock = null, live = false, over = false, paused = false, t = 0, next = 0, lives = 3, pts = 0, combo = 0, bestCombo = 0, done = 0, ok = 0, bad = 0, W = sky.clientWidth, H = sky.clientHeight, last = '', lost = '';
      const mult = () => Math.min(5, 1 + Math.floor(combo / 4));
      const showLives = () => { [...hearts.children].forEach((s, i) => s.classList.toggle('off', i >= lives)); hearts.setAttribute('aria-label', T(`${lives} von 3 Leben übrig`, `${lives} of 3 lives left`)); V.textContent = lives; };
      const X = w => w.x * Math.max(0, W - w.w), Y = w => w.p * (H - w.h);
      const place = w => { w.el.style.transform = `translate(${X(w)}px,${Y(w)}px)`; };
      const size = () => { W = sky.clientWidth; H = sky.clientHeight; for (const w of words) { w.w = w.el.offsetWidth; w.h = w.el.offsetHeight; place(w); } };
      const spawn = (p = -.1) => {
        const used = new Set(words.map(w => w.t[0])); let c, i = 0;
        do c = low(pick(pool)); while ((used.has(c[0]) || c === last) && ++i < 200);
        last = c; const w = { t: c, n: 0, p, x: 0, el: h('<div class="word"><i></i><span></span></div>') }; w.el.lastChild.textContent = c; sky.append(w.el); w.w = w.el.offsetWidth; w.h = w.el.offsetHeight;
        // Platz suchen, der möglichst weit von den zuletzt erschienenen Wörtern weg ist
        const near = words.slice(-2); let top = -1;
        for (let k = 0; k < 12; k++) { const x = rand(), mid = x * (W - w.w) + w.w / 2, d = near.length ? Math.min(...near.map(o => Math.abs(o.x * (W - o.w) + o.w / 2 - mid))) : 1; if (d > top) { top = d; w.x = x; } }
        words.push(w); place(w);
      };
      const paint = w => { const f = w.el.firstChild; while (f.childNodes.length > w.n) f.lastChild.remove(); while (f.childNodes.length < w.n) { const b = h('<b></b>'); b.style.cssText = `font-weight:inherit;color:${CK.heatText(uhr.wert())}`; b.textContent = w.t[f.childNodes.length]; f.append(b); } w.el.lastChild.textContent = w.t.slice(w.n); w.el.classList.toggle('lock', w === lock); };
      let shown = 1; const paintMult = () => { const m = mult(); if (m === shown) return; M.textContent = '×' + m; M.classList.toggle('up', m > 1); if (m > shown) feel.pop(ctx, M); shown = m; };
      const free = () => { const w = lock; lock = null; if (w) { w.n = 0; paint(w); } };
      const drop = w => { words.splice(words.indexOf(w), 1); w.el.remove(); if (lock === w) lock = null; };
      const end = () => { over = true; const s = t; ctx.finish({ score: pts, facts: [[T('Wörter', 'Words'), done], [T('Beste Serie', 'Best streak'), bestCombo], [T('Genauigkeit', 'Accuracy'), ok + bad ? num(ok / (ok + bad) * 100) + ' %' : '–'], [T('Tempo', 'Speed'), num(s ? ok / 5 / (s / 60) : 0) + ' WPM'], [T('Überlebt', 'Survived'), num(s) + ' s']] }); };

      const loop = dt => {
        if (paused) return; dt /= 1000; t += dt; const k = 1 + t / 70; W = sky.clientWidth; H = sky.clientHeight;
        warm -= dt; const heizt = warm <= 0; if (heizt) warm = .09;
        next -= dt * k; if (next <= 0 || !words.length) { spawn(); next = R.gap; }
        const v = dt / R.fall * Math.pow(k, .7);
        for (const w of [...words]) {
          w.p += v; if (w.p < 1) { place(w); if (heizt && w.p > .25) for (let i = 1; i < 6; i += 2) glut.add(X(w) + w.w * i / 6, Y(w) + w.h / 2, .14 * (w.p - .25), 14 + w.w / 7); continue; }
          for (let i = 0; i < 4; i++) glut.add(X(w) + w.w * (i + .5) / 4, H - 6, .6, 34); if (w === lock) lost = w.t.slice(w.n); // den Rest darf man noch austippen, ohne dass er als Fehler zählt
          drop(w); lives--; combo = 0; paintMult(); showLives(); ctx.sound('erupt', .1);
          if (lives <= 0) { end(); return false; }
        }
      };
      const char = c => {
        if (over || paused || c === ' ') return; c = low(c);
        if (lost) { const treu = c === lost[0]; lost = treu ? lost.slice(1) : ''; if (treu) return; }
        if (!lock) { lock = words.filter(w => w.t[0] === c).sort((a, b) => b.p - a.p)[0] || null; if (lock) lock.bad = false; }
        if (!live) { if (!lock) return; live = true; next = R.gap; say(''); ctx.start(); ctx.frame(loop); }
        if (!lock || lock.t[lock.n] !== c) { bad++; combo = 0; if (lock) { lock.bad = true; feel.pop(ctx, lock.el); } paintMult(); ctx.sound('error'); return; }
        uhr.an(); const w = lock; w.n++; ok++; paint(w); ctx.sound('key'); if (w.n < w.t.length) return;
        const got = w.t.length * 10 * mult(); pts += got; P.textContent = num(pts); done++; combo = w.bad ? 0 : combo + 1; bestCombo = Math.max(bestCombo, combo); ctx.sound('combo', combo || 1); for (let i = 0; i < 3; i++) glut.add(X(w) + w.w * (i + .5) / 3, Y(w) + w.h / 2, .22 + .3 * uhr.wert(), 16 + w.w / 8);
        const x = X(w), y = Y(w); drop(w); paintMult();
        if (!ctx.reduced) { const f = h(`<div class="pts" style="transform:translate(${Math.min(x, W - 80)}px,${Math.max(0, y)}px)"><span>+${got}</span></div>`); sky.append(f); f.firstChild.onanimationend = () => f.remove(); }
      };
      const back = () => { lost = ''; if (!lock) return; if (lock.n > 1) { lock.n--; paint(lock); } else free(); };
      const START = touch ? T('Tippe ins Feld und schreib das erste Wort', 'Tap the field and type the first word') : T('Tipp eins der Wörter, dann geht es los', 'Type one of the words to begin');
      [.42, .22, .02].forEach(spawn); showLives(); say(START);
      const ty = ctx.typer({ char, back, backWord: free, blur: b => { paused = b && live; if (!over) say(paused ? (touch ? T('Pause. Tippe ins Feld, dann geht es weiter', 'Paused. Tap the field to continue') : T('Pause. Klick ins Feld, dann geht es weiter', 'Paused. Click the field to continue')) : live ? '' : START); } });
      noRepeat(ctx, ty.input);
      ctx.on(window, 'resize', size); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (sky.isConnected && !over) size(); });
      phone(ctx, ty.input, v => { sky.style.flex = v ? `0 0 ${Math.max(190, v - sky.offsetTop - 12)}px` : ''; size(); });
    }
  });

  /* ================= Tipprennen: deine Linie trägt dein Tempo ================= */
  CK.css(`
  .g-rennen .track{position:relative;padding:14px 0 4px;display:grid}
  .g-rennen .lane{position:relative;display:grid;grid-template-columns:92px minmax(0,1fr);gap:14px;align-items:center}
  .g-rennen .who{font-size:14px;line-height:1.25;color:var(--mute)}.g-rennen .who b{display:block;font-weight:500;font-size:15px;color:var(--mute)}
  .g-rennen .me .who b{color:var(--ink);font-weight:600}.g-rennen .who span{font-family:var(--mono);font-size:13px;font-stretch:87%}
  .g-rennen .road{position:relative;height:42px;margin-right:26px;border-right:1px solid var(--mute)}
  .g-rennen .road::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:var(--line)}
  .g-rennen .zug{position:absolute;left:0;top:calc(50% - 1px);width:100%;height:2px;background:var(--mute);transform:scaleX(0);transform-origin:0 50%}
  .g-rennen .ghost .zug{display:none}
  .g-rennen .linie{position:absolute;left:0;top:calc(50% - 4px);width:100%;height:8px}
  .g-rennen .car{position:absolute;left:-1px;top:50%;width:2px;height:14px;margin-top:-7px;background:var(--mute)}
  .g-rennen .me .car{width:3px;height:28px;margin-top:-14px;background:var(--ink)}
  .g-rennen .ghost .car{width:9px;height:9px;left:-5px;margin-top:-4px;background:none;border:1px solid var(--ink);border-radius:50%}
  .g-rennen .place{position:absolute;right:-28px;top:0;bottom:0;width:22px;display:grid;place-items:center;font:500 14px var(--mono);color:var(--mute)}
  .g-rennen .gate{position:absolute;inset:0 0 0 110px;display:grid;place-items:center;z-index:3;pointer-events:none}
  .g-rennen .gate .btn{pointer-events:auto}
  .g-rennen .count{font:700 104px/1 var(--display);font-stretch:115%;letter-spacing:-.045em;color:var(--ink);text-shadow:0 0 0 var(--bg)}
  .g-rennen .text{position:relative;margin:auto 0;padding:14px 0 16px;cursor:text}
  .g-rennen .text p{font:400 27px/1.65 var(--mono);font-stretch:87%;color:var(--mute);max-width:1100px;overflow:hidden;position:relative;white-space:pre-wrap;overflow-wrap:break-word}
  .g-rennen .no{color:var(--err);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
  .g-rennen .cur{box-shadow:inset 2px 0 0 var(--ink);color:var(--ink)}
  .g-rennen .msg{min-height:26px;margin-top:8px;font-size:15px;color:var(--mute)}.g-rennen .msg.warn{color:var(--ink)}
  @media(max-width:760px){
  .g-rennen .track{padding:8px 0 2px}.g-rennen .lane{grid-template-columns:74px minmax(0,1fr);gap:8px}
  .g-rennen .who{font-size:13px}.g-rennen .who b{font-size:13px;line-height:1.15}
  .g-rennen .road{height:36px}
  .g-rennen .text{padding:8px 0}.g-rennen .text p{font-size:20px;max-height:99px}}`);

  const RIVALS = { leicht: [16, 24, 32], mittel: [34, 44, 54], schwer: [58, 72, 88] };
  CK.game({
    id: 'rennen', key: 'R', name: T('Tipprennen', 'Type Race'), group: 'type', tags: ['words'], desc: T('Gegen drei Gegner und deinen besten Lauf', 'Against three rivals and your best run'), scoreLabel: T('Wörter pro Minute', 'Words per minute'),
    how: T('Tipp den Text schneller ab als deine Gegner. Fehler musst du mit der Rücktaste korrigieren. Ab der zweiten Runde läuft dein bester Lauf mit.', 'Type the text faster than your rivals. Fix mistakes with backspace. From the second round on, your best run races along.'),
    icon: '<path d="M6 13h22M6 24h33M6 35h14"/><path d="M28 9v8M39 18v12M20 31v8"/>',
    opts: [feel.stufe(), LANG],
    better: 'high', par: v => v.startsWith('leicht') ? 40 : v.startsWith('schwer') ? 75 : 60, format: v => num(v, 1) + ' WPM',
    mount(ctx) {
      const key = `${ctx.opts.stufe}-${ctx.opts.sprache}`, ghost = ctx.data[key], text = pick(CK.quotes[ctx.opts.sprache].filter(q => q.length >= 60)), L = text.length;
      const names = shuffle(['A', 'B', 'C']), racers = shuffle(RIVALS[ctx.opts.stufe]).map((w, i) => ({ name: T('Gegner ', 'Rival ') + names[i], cls: 'b' + i, wpm: w * (.93 + rand() * .14), wob: rand() * 6.3 }));
      const me = { name: T('Du', 'You'), cls: 'me', p: 0 }; racers.splice(1, 0, me);
      if (ghost && ghost.w > 0 && Array.isArray(ghost.s)) racers.push({ name: T('Bestlauf', 'Best run'), cls: 'ghost', wpm: ghost.w, s: ghost.s });
      ctx.el.innerHTML = `<div class="track">${racers.map(r => `<div class="lane ${r.cls}"><div class="who"><b>${r.name}</b><span>${r === me ? '0' : num(r.wpm)} WPM</span></div><div class="road">${r === me ? '<canvas class="linie"></canvas>' : '<div class="zug"></div>'}<div class="car"></div><div class="place"></div></div></div>`).join('')}<div class="gate"><button class="btn go big">Start</button></div></div><div class="text"><p><span class="ok"></span><span class="no"></span><span class="cur"></span><span class="rest"></span></p><div class="msg"></div></div>`;
      const lanes = [...ctx.el.querySelectorAll('.lane')]; racers.forEach((r, i) => { const l = lanes[i]; r.road = $('.road', l); r.car = $('.car', l); r.zug = $('.zug', l); r.pl = $('.place', l); r.sp = $('.who span', l); r.T = r === me ? Infinity : L / 5 / r.wpm * 60000; });
      const gate = $('.gate', ctx.el), par = $('.text p', ctx.el), [okE, noE, curE, restE] = par.children, msg = $('.msg', ctx.el);
      const READY = touch ? T('Tippe auf Start.', 'Tap Start.') : T('Start mit Enter oder Leertaste.', 'Start with Enter or space.');
      const linie = $('.linie', me.road), glut = feel.glut($('.track', ctx.el), { kalt: .94 }), ziel = ((b = ctx.best()) => b > 0 ? b : { leicht: 40, mittel: 60, schwer: 75 }[ctx.opts.stufe])(), uhr = takt(ziel), hitz = [];
      let phase = 0, t0 = 0, pos = 0, wrong = 0, hits = 0, slips = 0, run = 0, away = false; const splits = [];
      const say = (t, w) => { msg.textContent = t; msg.classList.toggle('warn', !!w); };
      const info = () => away && phase ? say(touch ? T('Tippe auf den Text, um weiterzuschreiben.', 'Tap the text to keep typing.') : T('Klick auf den Text, um weiterzuschreiben.', 'Click the text to keep typing.'), 1) : wrong ? say(T('Tippfehler: mit der Rücktaste löschen.', 'Typo: delete it with backspace.'), 1) : say(phase ? '' : READY);
      const paint = () => {
        while (okE.childNodes.length > pos) okE.lastChild.remove(); while (okE.childNodes.length < pos) { const i = okE.childNodes.length, b = document.createElement('span'); b.textContent = text[i]; b.style.color = CK.heatText(hitz[i] || 0); okE.append(b); } noE.textContent = text.slice(pos, pos + wrong); curE.textContent = text.slice(pos + wrong, pos + wrong + 1); restE.textContent = text.slice(pos + wrong + 1);
        const c = curE.textContent ? curE : noE, line = c.offsetHeight || 30; par.scrollTop = Math.max(0, c.offsetTop - line * 1.3); info();
      };
      const size = () => { racers.forEach(r => r.len = r.road.clientWidth - 1); linie.width = me.len * 2; linie.height = 16; };
      // Jeder Abschnitt behält die Hitze, mit der er getippt wurde.
      const ziehe = () => { const g = linie.getContext('2d'), b = linie.width / L; g.clearRect(0, 0, linie.width, 16); for (let i = 0; i < pos; i++) { g.fillStyle = CK.heat(hitz[i]); g.fillRect(i * b, 0, b + 1, 16); } };
      const move = r => { r.car.style.transform = `translateX(${r.p * r.len}px)`; if (r === me) ziehe(); else r.zug.style.transform = `scaleX(${r.p})`; };
      const at = (r, e) => {
        const f = Math.min(1, e / r.T); if (f >= 1) return 1;
        if (r.s) { const n = r.s.length; let i = 0; while (i < n && r.s[i] < f) i++; const a = i ? r.s[i - 1] : 0, b = i < n ? r.s[i] : 1; return (i + (b > a ? (f - a) / (b - a) : 0)) / (n + 1); }
        return Math.max(0, f + Math.sin(f * 14 + r.wob) * .02 * Math.sin(f * Math.PI));
      };
      const rivals = racers.filter(r => r.cls[0] === 'b');
      const loop = () => {
        const e = now() - t0; for (const r of racers) { if (r !== me) { r.p = at(r, e); if (r.p >= 1 && !r.done) { r.done = 1; if (!r.s) r.pl.textContent = rivals.filter(q => q.done).length + '.'; } move(r); } else if (r.p !== r.x) { r.x = r.p; move(r); } }
        me.sp.textContent = `${e > 1500 ? num(pos / 5 / (e / 60000)) : 0} WPM`;
      };
      const end = () => {
        const uhrT = now() - t0, wpm = L / 5 / (uhrT / 60000), front = rivals.filter(r => r.T <= uhrT).length, fast = rivals.reduce((a, b) => a.T < b.T ? a : b), gap = (fast.T - uhrT) / 1000; phase = 3;
        const facts = [[T('Platz', 'Place'), T(`${front + 1} von 4`, `${front + 1} of 4`)], [T('Zeit', 'Time'), num(uhrT / 1000, 1) + ' s'], [T('Genauigkeit', 'Accuracy'), num(hits / (hits + slips) * 100) + ' %'], [T('Tippfehler', 'Typos'), slips]];
        if (ghost && ghost.w > 0) { const d = (L / 5 / ghost.w * 60000 - uhrT) / 1000; facts.push([T('Gegen deinen Bestlauf', 'Against your best run'), `${d < 0 ? '+' : '−'}${num(Math.abs(d), 1)} s`]); }
        if (!ghost || !(wpm <= ghost.w)) ctx.data[key] = { w: wpm, s: splits.map(s => s / uhrT) };
        move(me); glut.an(me.car, front ? .4 : 1, 60);
        ctx.finish({ score: wpm, facts, note: front ? T(`${fast.name} war mit ${num(fast.wpm)} WPM am schnellsten, ${num(-gap, 1)} s vor dir.`, `${fast.name} was fastest at ${num(fast.wpm)} WPM, ${num(-gap, 1)} s ahead of you.`) : T(`Gewonnen, ${num(gap, 1)} s vor ${fast.name}.`, `You won, ${num(gap, 1)} s ahead of ${fast.name}.`) });
      };
      const char = c => {
        if (phase === 0) { if (c === ' ') go(); return; } if (phase !== 2) return;
        if (c === '’' || c === '´') c = "'";
        if (!wrong && c === text[pos]) {
          uhr.an(); hitz[pos] = uhr.wert(); glut.an(me.car, .1 + .2 * hitz[pos], 16); pos++; hits++; run++; me.p = pos / L; while (splits.length < 19 && pos / L >= (splits.length + 1) / 20) splits.push(now() - t0); ctx.sound('key'); if (pos === L) return end();
          if (c === ' ' && run > 12) { ctx.sound('combo', Math.min(15, run / 8)); }
        } else { run = 0; if (!wrong) { slips++; uhr.weg(); } if (wrong < 8 && pos + wrong < L) wrong++; ctx.sound('error'); }
        paint();
      };
      const back = () => { if (phase !== 2) return; if (wrong) wrong--; else if (pos) { pos--; me.p = pos / L; } paint(); };
      const backWord = () => { if (phase !== 2) return; if (wrong) wrong = 0; else { while (pos && text[pos - 1] === ' ') pos--; while (pos && text[pos - 1] !== ' ') pos--; me.p = pos / L; } paint(); };
      const go = () => {
        if (phase) return; phase = 1; ctx.start(); gate.innerHTML = '<div class="count" aria-live="assertive">3</div>'; ctx.sound('count'); ty.focus(); info();
        [2, 1].forEach((n, i) => ctx.after(() => { gate.firstChild.textContent = n; feel.pop(ctx, gate.firstChild); ctx.sound('count'); }, 800 * (i + 1)));
        ctx.after(() => { gate.replaceChildren(); phase = 2; t0 = now(); ctx.sound('go'); ctx.frame(loop); }, 2400);
      };
      const ty = ctx.typer({ char, back, backWord, enter: go, blur: b => { away = b; info(); } }); noRepeat(ctx, ty.input);
      ctx.on($('.btn', gate), 'click', go); ctx.on(window, 'resize', () => { size(); racers.forEach(move); paint(); });
      phone(ctx, ty.input, () => { });
      racers.forEach(r => r.p = 0); size(); paint();
    }
  });

  /* ================= Alphabet-Sprint: jeder Buchstabe behält die Hitze seines Übergangs ================= */
  CK.css(`
  .g-alphabet .center{position:relative;padding:8px 0 28px;gap:30px;cursor:text}.g-alphabet .center>:not(.glut){position:relative}
  .g-alphabet .now{display:flex;align-items:baseline;justify-content:center;gap:clamp(14px,4vw,44px)}
  .g-alphabet .big{min-width:1.05em;text-align:center;color:var(--ink);font:700 clamp(130px,24vw,240px)/.86 var(--display);font-stretch:115%;letter-spacing:-.045em}
  .g-alphabet .big.bad{color:var(--err);text-decoration:line-through;text-decoration-thickness:.06em}
  .g-alphabet .soon{width:64px;font:400 34px/1 var(--mono);color:var(--mute);text-align:center}
  .g-alphabet .soon.weit{display:flex;gap:18px;width:auto;min-width:64px}.g-alphabet .soon.weit i{font-style:normal}
  .g-alphabet .steine{display:grid;grid-template-columns:repeat(26,minmax(0,1fr));width:100%;max-width:1100px;border-top:1px solid var(--line)}
  .g-alphabet .steine i{font:500 21px/1 var(--mono);font-stretch:87%;height:46px;display:grid;place-items:center;color:var(--mute);margin-top:-1px;border-top:3px solid transparent}
  .g-alphabet .steine i.at{color:var(--ink);border-color:var(--ink)}
  .g-alphabet .blind .steine i:not(.done){color:transparent}
  .g-alphabet .rat{min-height:26px}
  @media(max-width:760px){.g-alphabet .center{gap:18px}.g-alphabet .steine{grid-template-columns:repeat(13,minmax(0,1fr));row-gap:6px}.g-alphabet .steine i{height:38px;font-size:18px}.g-alphabet .soon{width:40px;font-size:26px}.g-alphabet .soon.weit{gap:9px;min-width:40px}}`);

  const AZ = [...'abcdefghijklmnopqrstuvwxyz'], ORDER = { vor: 5, rueck: 9, zufall: 14 };
  CK.game({
    id: 'alphabet', key: 'A', name: T('Alphabet-Sprint', 'Alphabet Sprint'), group: 'type', quick: true, tags: ['letters'], desc: T('Von A bis Z', 'From A to Z'), scoreLabel: T('Zeit für 26 Buchstaben', 'Time for 26 letters'),
    how: T('Tipp alle 26 Buchstaben in der gezeigten Reihenfolge. Die Uhr startet mit dem ersten richtigen Buchstaben. Leicht zeigt drei Buchstaben voraus, Schwer nur den aktuellen, und jeder Fehler wirft dich einen zurück.', 'Type all 26 letters in the order shown. The clock starts with the first correct letter. Easy shows three letters ahead, Hard only the current one, and every mistake sends you back one.'),
    icon: '<path d="M6 33l7-19 7 19M8.500 26.500h9M28 14h14L28 33h14"/><path d="M6 41h36"/>',
    opts: [feel.stufe(), { id: 'modus', label: T('Reihenfolge', 'Order'), values: [['vor', T('Vorwärts', 'Forward')], ['rueck', T('Rückwärts', 'Backward')], ['zufall', T('Zufällig', 'Random')]], def: 'vor' }],
    variant: o => feel.key(o.modus, o.stufe),
    better: 'low', par: v => ORDER[v.split('-')[0]] * { leicht: 1, mittel: 1, schwer: v.startsWith('zufall') ? 1.5 : 1.1 }[feel.hard(v)], format: v => num(v, 2) + ' s',
    mount(ctx) {
      const list = ctx.opts.modus === 'vor' ? AZ : ctx.opts.modus === 'rueck' ? [...AZ].reverse() : shuffle(AZ), S = ctx.opts.stufe, vorschau = { leicht: 3, mittel: 1, schwer: 0 }[S];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(0, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-n>0/26</b>${T('Buchstaben', 'Letters')}</div><div><b data-e>0</b>${T('Fehler', 'Mistakes')}</div></div><div class="center${S === 'schwer' ? ' blind' : ''}"><div class="now"><div class="soon"></div><div class="big"></div><div class="soon${S === 'leicht' ? ' weit' : ''}"></div></div><div class="steine">${list.map(c => `<i>${c.toUpperCase()}</i>`).join('')}</div><p class="mute rat"></p></div>`;
      const uhrT = $('[data-t]', ctx.el), N = $('[data-n]', ctx.el), E = $('[data-e]', ctx.el), big = $('.big', ctx.el), [prev, next] = ctx.el.querySelectorAll('.soon'), caps = [...$('.steine', ctx.el).children], tip = $('.rat', ctx.el);
      const glut = feel.glut($('.center', ctx.el), { kalt: .95 }), ziel = ((b = ctx.best()) => (b > 0 ? b : 5.5) / 26 * 1000)(), wie = k => k ? Math.max(.1, Math.min(1, ziel / Math.max(1, times[k] - times[k - 1]))) : .5;
      let i = 0, bad = 0, t0 = 0, away = false; const times = [], up = k => (list[k] || '').toUpperCase();
      const info = () => tip.textContent = away ? (touch ? T('Tippe hier, um weiterzuschreiben.', 'Tap here to keep typing.') : T('Klick hier, um weiterzuschreiben.', 'Click here to keep typing.')) : t0 ? '' : touch ? T(`Tippe hier und schreib ${up(0)}.`, `Tap here and type ${up(0)}.`) : T(`Drück ${up(0)}, um zu starten.`, `Press ${up(0)} to start.`);
      const paint = () => { big.textContent = up(i); prev.textContent = up(i - 1); if (S === 'leicht') next.innerHTML = [1, 2, 3].map(k => `<i>${up(i + k)}</i>`).join(''); else next.textContent = vorschau ? up(i + 1) : ''; N.textContent = `${i}/26`; caps.forEach((c, k) => { c.className = k < i ? 'done' : k === i ? 'at' : ''; c.style.color = k < i ? CK.heatText(wie(k)) : ''; c.style.borderColor = k < i ? CK.heat(wie(k)) : ''; }); };
      const end = () => {
        const s = times[25] / 1000, gaps = times.slice(1).map((t, k) => ({ d: t - times[k], n: `${up(k)} → ${up(k + 1)}` })), slow = gaps.reduce((a, b) => b.d > a.d ? b : a), fast = gaps.reduce((a, b) => b.d < a.d ? b : a);
        paint(); glut.an(big, .8, 120);
        ctx.finish({ score: s, facts: [[T('Fehler', 'Mistakes'), bad], [T('Tasten pro Sekunde', 'Keys per second'), num(25 / s, 1)], [T(`Langsamster Übergang, ${num(slow.d)} ms`, `Slowest step, ${num(slow.d)} ms`), slow.n], [T(`Schnellster Übergang, ${num(fast.d)} ms`, `Fastest step, ${num(fast.d)} ms`), fast.n]] });
      };
      const char = c => {
        if (i > 25) return;
        if (low(c) !== list[i]) {
          if (!t0) return; bad++; E.textContent = bad; ctx.sound('error'); big.classList.add('bad'); ctx.after(() => big.classList.remove('bad'), 160);
          if (S === 'schwer' && i > 1) { i--; times.pop(); paint(); } return;
        }
        const t = now(); if (!t0) { t0 = t; ctx.start(); info(); ctx.frame(() => { const s = num((now() - t0) / 1000, 1); if (uhrT.textContent !== s) uhrT.textContent = s; }); }
        times.push(t - t0); { const v = wie(i); glut.an(big, .12 + .34 * v, 90); glut.an(caps[i], .3 * v + .1, 18); } i++; big.classList.remove('bad'); if (i === 26) return end(); ctx.sound('key'); if (i % 2 === 0) ctx.sound('combo', i / 2); paint();
      };
      const ty = ctx.typer({ char, blur: b => { away = b; info(); } }); noRepeat(ctx, ty.input);
      phone(ctx, ty.input, () => { }); paint(); info();
    }
  });

  /* ================= Tastentest: je öfter gedrückt, desto wärmer bleibt die Taste ================= */
  CK.css(`
  .g-tastentest .hud{align-items:flex-start}.g-tastentest .hud .lastk b{overflow-wrap:anywhere}
  .g-tastentest .kb{--u:calc(100cqw/15);position:relative;display:flex;flex-wrap:wrap;gap:calc(var(--u)*.35);justify-content:center;margin-bottom:12px}
  .g-tastentest .wrap{container-type:inline-size;margin:14px 0 0}
  .g-tastentest .blk{position:relative;flex:none;height:calc(var(--u)*6.25)}
  .g-tastentest .k{position:absolute;padding:2px}
  .g-tastentest .k i{font-style:normal;display:flex;align-items:center;justify-content:center;height:100%;border-radius:3px;background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--mute);font-weight:500;font-size:14px;line-height:1;white-space:nowrap;overflow:hidden}
  .g-tastentest .k.on{z-index:1}.g-tastentest .k.ok:not(.on) i{box-shadow:inset 0 -2px 0 currentColor}
  .g-tastentest .ent i{clip-path:polygon(0 0,100% 0,100% 100%,16.7% 100%,16.7% 50%,0 50%)}
  .g-tastentest .k i::after{content:attr(data-l)}
  .g-tastentest .ent i::after{padding-left:17%}
  .g-tastentest .acts{padding:16px 0}.g-tastentest .notes{padding:0 0 18px;font-size:14px;color:var(--mute);max-width:80ch}
  .g-tastentest .need{margin:4px 0 12px;color:var(--ink);font-weight:500}
  .g-tastentest .num{display:none}
  @container(min-width:700px){.g-tastentest .kb{--u:calc(100cqw/18.35);flex-wrap:nowrap}.g-tastentest .k i{font-size:13px}.g-tastentest .nav .k i::after{content:attr(data-s)}}
  @container(min-width:960px){.g-tastentest .kb{--u:calc(100cqw/22.7)}.g-tastentest .num{display:block}.g-tastentest .k i{font-size:15px}.g-tastentest .nav .k i{font-size:13px}.g-tastentest .nav .k i::after{content:attr(data-l)}}
  @container(max-width:699px){.g-tastentest .k{padding:1px}.g-tastentest .k i{font-size:13px}.g-tastentest .k i::after{content:attr(data-s)}.g-tastentest .blk{height:calc(var(--u)*7.2)}.g-tastentest .nav{--u:46px;height:200px;margin-top:8px}.g-tastentest .nav .k i::after{content:attr(data-l)}}`);

  // [code, Beschriftung, Breite, kurze Beschriftung, Höhe]; Zahl = Lücke
  const abc = (codes, labels) => codes.map((c, i) => [c, labels[i]]), K = s => [...s].map(c => 'Key' + c);
  const MAIN = [
    [['Escape', 'Esc', 1, 'Es'], 1, ...[1, 2, 3, 4].map(n => ['F' + n, 'F' + n, 1, n]), .5, ...[5, 6, 7, 8].map(n => ['F' + n, 'F' + n, 1, n]), .5, ...[9, 10, 11, 12].map(n => ['F' + n, 'F' + n, 1, n])],
    [['Backquote', '^'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => ['Digit' + n, n]), ['Minus', 'ß'], ['Equal', '´'], ['Backspace', '⌫', 2]],
    [['Tab', 'Tab', 1.5, '⇥'], ...abc(K('QWERTYUIOP'), 'QWERTZUIOP'), ['BracketLeft', 'Ü'], ['BracketRight', '+'], ['Enter', 'Enter', 1.5, '↵', 2]],
    [['CapsLock', 'Feststell', 1.75, '⇪'], ...abc(K('ASDFGHJKL'), 'ASDFGHJKL'), ['Semicolon', 'Ö'], ['Quote', 'Ä'], ['Backslash', '#']],
    [['ShiftLeft', '⇧', 1.25], ['IntlBackslash', '<'], ...abc(K('ZXCVBNM'), 'YXCVBNM'), ['Comma', ','], ['Period', '.'], ['Slash', '-'], ['ShiftRight', '⇧', 2.75]],
    [['ControlLeft', 'Strg', 1.25, 'St'], ['MetaLeft', 'Win', 1.25, '⊞'], ['AltLeft', 'Alt', 1.25, 'Al'], ['Space', T('Leertaste', 'Space'), 6.25], ['AltRight', 'AltGr', 1.25, 'Gr'], ['MetaRight', 'Win', 1.25, '⊞'], ['ContextMenu', 'Menü', 1.25, '≡'], ['ControlRight', 'Strg', 1.25, 'St']]];
  const NAV = [
    [['PrintScreen', 'Druck', 1, 'Dr'], ['ScrollLock', 'Rollen', 1, 'Ro'], ['Pause', 'Pause', 1, 'Pa']],
    [['Insert', 'Einfg', 1, 'Ei'], ['Home', 'Pos1', 1, 'P1'], ['PageUp', 'Bild↑', 1, 'B↑']], [['Delete', 'Entf', 1, 'En'], ['End', 'Ende', 1, 'Ed'], ['PageDown', 'Bild↓', 1, 'B↓']], [],
    [1, ['ArrowUp', '↑']], [['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']]];
  const NUM = [[],
    [['NumLock', 'Num'], ['NumpadDivide', '÷'], ['NumpadMultiply', '×'], ['NumpadSubtract', '−']],
    [['Numpad7', 7], ['Numpad8', 8], ['Numpad9', 9], ['NumpadAdd', '+', 1, '+', 2]], [['Numpad4', 4], ['Numpad5', 5], ['Numpad6', 6]],
    [['Numpad1', 1], ['Numpad2', 2], ['Numpad3', 3], ['NumpadEnter', '↵', 1, '↵', 2]], [['Numpad0', 0, 2], ['NumpadDecimal', ',']]];
  const block = (cls, w, rows) => `<div class="blk ${cls}" style="width:calc(var(--u)*${w})">${rows.map((r, y) => { let x = 0; return r.map(k => { if (typeof k === 'number') { x += k; return ''; } const [c, l, kw = 1, s = l, kh = 1] = k, H = 6.25, top = y ? y + .25 : 0, o = `<div class="k${c === 'Enter' ? ' ent' : ''}" data-c="${c}" style="left:${x / w * 100}%;top:${top / H * 100}%;width:${kw / w * 100}%;height:${kh / H * 100}%"><i data-l="${CK.esc(l)}" data-s="${CK.esc(s)}"></i></div>`; x += kw; return o; }).join(''); }).join('')}</div>`;

  CK.game({
    id: 'tastentest', key: 'O', name: T('Tastentest', 'Key Tester'), group: 'type', tags: ['tool'], desc: T('Gehen alle Tasten?', 'Do all keys work?'),
    how: T('Drück jede Taste einmal. Getestete Tasten bleiben warm, je öfter gedrückt, desto wärmer. Auch Tab und Esc werden hier getestet. Zurück kommst du über den Knopf oder wenn du Esc gedrückt hältst.', 'Press every key once. Tested keys stay warm, and get warmer the more you press them. Tab and Esc are tested here too. Use the button or hold Esc to go back.'),
    icon: '<rect x="3" y="12" width="42" height="26" rx="4"/><path d="M10 20h2M18 20h2M26 20h2M10 31h2M18 31h12M36 31h2M33 21l3 3 6-7"/>',
    better: 'high',
    mount(ctx) {
      const foot = $('.foot'); if (foot) foot.hidden = true;
      ctx.el.innerHTML = `<div class="hud"><div><b data-n></b>${T('getestet', 'tested')}</div><div><b data-h>0</b>${T('gehalten', 'held')}</div><div><b data-m>0</b>${T('max. gleichzeitig', 'max at once')}</div><div class="lastk"><b data-l>–</b><span data-c>${T('Letzte Taste', 'Last key')}</span></div></div>${touch ? `<p class="need">${T('Dafür brauchst du eine echte Tastatur, zum Beispiel per Bluetooth oder USB.', 'You need a real keyboard for this, for example over Bluetooth or USB.')}</p>` : ''}<div class="wrap"><div class="kb" role="img" aria-label="${T('Gezeichnete deutsche Tastatur', 'Drawing of a German keyboard')}">${block('main', 15, MAIN)}${block('nav', 3, NAV)}${block('num', 4, NUM)}</div></div><div class="acts"><button class="btn go" data-home>${T('Zur Startseite', 'Back to start')}</button><button class="btn" data-reset>${T('Zurücksetzen', 'Reset')}</button></div><p class="notes">${T('Halte Esc gedrückt, um zur Startseite zurückzukehren. Tasten wie Druck, Windows oder Fn behält das System manchmal für sich, dann bleiben sie hier kalt.', 'Hold Esc to go back to the start page. The layout shown is German (QWERTZ). The system sometimes keeps keys like Print Screen, Windows or Fn for itself, so they may stay cold here.')}</p>`;
      const q = k => $(`[data-${k}]`, ctx.el), caps = {}; ctx.el.querySelectorAll('.k').forEach(k => caps[k.dataset.c] = k);
      const glut = feel.glut($('.kb', ctx.el), { kalt: .955 }); let mal = {}, held = new Set(), seen = new Set(), max = 0, ctrl = null, esc = 0, voll = false; const mac = /Mac|iPhone|iPad/.test(navigator.platform);
      const paint = () => {
        const vis = Object.keys(caps).filter(c => caps[c].offsetWidth); q('n').textContent = `${vis.filter(c => seen.has(c)).length}/${vis.length}`; q('h').textContent = held.size; q('m').textContent = max;
        for (const c in caps) { const on = held.has(c), ok = seen.has(c), v = on ? 1 : .3 + Math.min(.55, .07 * ((mal[c] || 1) - 1)), i = caps[c].firstChild; caps[c].classList.toggle('on', on); caps[c].classList.toggle('ok', ok); i.style.background = on || ok ? CK.heat(v) : ''; i.style.color = on || ok ? feel.auf(v) : ''; }
      };
      const last = e => { const k = e.key === ' ' ? T('Leertaste', 'Space') : e.key === 'Dead' ? T('Akzent', 'Accent') : e.key; q('l').textContent = k; q('c').textContent = 'Code ' + e.code; };
      const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
      ctx.on(window, 'keydown', e => {
        eat(e); if (!e.code || e.code === 'Unidentified') return;
        // Sonst käme man ohne Maus nie wieder heraus: Esc 1,2 Sekunden halten führt zurück.
        if (e.code === 'Escape' && !e.repeat) { const mine = ++esc; ctx.after(() => { if (mine === esc && held.has('Escape')) CK.go(''); }, 1200); }
        if (e.repeat) return;
        // Windows schickt bei AltGr zusätzlich ein künstliches Strg links, das zählt nicht.
        if (e.code === 'AltRight' && ctrl && e.timeStamp - ctrl.t < 3) { held.delete('ControlLeft'); if (!ctrl.seen) seen.delete('ControlLeft'); max = ctrl.max; }
        ctrl = e.code === 'ControlLeft' ? { t: e.timeStamp, seen: seen.has(e.code), max } : null;
        mal[e.code] = (mal[e.code] || 0) + 1; held.add(e.code); seen.add(e.code); max = Math.max(max, held.size); last(e); ctx.sound('key'); paint();
        if (caps[e.code] && caps[e.code].offsetWidth) glut.an(caps[e.code], .55, Math.max(24, caps[e.code].offsetWidth * .7));
        if (!voll && Object.keys(caps).every(c => !caps[c].offsetWidth || seen.has(c))) { voll = true; ctx.sound('win'); }
        if (mac && e.code === 'CapsLock') ctx.after(() => { held.delete('CapsLock'); paint(); }, 200);
      }, true);
      ctx.on(window, 'keyup', e => {
        eat(e); if (e.code === 'Escape') esc++; if (e.code === 'PrintScreen' && !held.has(e.code)) { seen.add(e.code); last(e); } // meldet sich oft nur beim Loslassen
        held.delete(e.code); if (/^Meta/.test(e.code)) held.clear(); // auf dem Mac fehlen sonst die anderen Loslass-Ereignisse
        paint();
      }, true);
      const none = () => { held.clear(); paint(); };
      ctx.on(window, 'blur', none); ctx.on(document, 'visibilitychange', none); ctx.on(window, 'resize', paint);
      ctx.on(q('home'), 'click', () => CK.go(''));
      ctx.on(q('reset'), 'click', () => { held.clear(); seen.clear(); mal = {}; glut.clear(); max = 0; voll = false; q('l').textContent = '–'; q('c').textContent = T('Letzte Taste', 'Last key'); paint(); });
      paint();
    }
  });
}
