/* Wortfall, Tipprennen, Alphabet-Sprint, Tastentest. Oben: CK.feel, gemeinsames Spielgefühl für arcade, klick, reflex, denken, fabrik. */
CK.feel = (() => {
  const { T } = CK, L = { leicht: T('Leicht', 'Easy'), mittel: T('Mittel', 'Medium'), schwer: T('Schwer', 'Hard') };
  let zeiger = false; // zuletzt mit Maus oder Finger bedient, nicht mit Tab oder Pfeilen
  addEventListener('pointerdown', () => { zeiger = true; }, true); addEventListener('keydown', e => { if (e.key === 'Tab' || /^Arrow/.test(e.key)) zeiger = false; }, true);
  return {
    stufe: () => ({ id: 'stufe', label: T('Stufe', 'Difficulty'), values: Object.entries(L), def: 'mittel' }),
    // Rekordschlüssel: „mittel“ behält den alten Schlüssel, leicht und schwer hängen sich an.
    key: (alt, stufe) => stufe === 'mittel' ? alt || 'std' : (alt ? alt + '-' : '') + stufe,
    hard: v => v.endsWith('leicht') ? 'leicht' : v.endsWith('schwer') ? 'schwer' : 'mittel',
    pop(ctx, el) { if (!ctx.reduced && el.animate) el.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); },
    // Per Tastatur angesteuerter Knopf oder Link: dem gehört die Leertaste. Nach einem Mausklick auf eine Option gehört sie dem Spiel.
    knopf: (e, eigen) => e.target instanceof Element && e.target !== eigen && !!e.target.closest('button,a,summary') && !zeiger,
    // Kleine Bildschirme: Bühne ganz ins Bild holen
    zeig(ctx) { ctx.el.parentElement.scrollIntoView({ block: innerHeight < ctx.el.parentElement.offsetHeight + 80 ? 'start' : 'nearest', behavior: 'instant' }); },
    // Tab verlassen und zurück: fn(true) beim Gehen, fn(false) beim Wiederkommen
    // Tasten, die einem Dialog oder Eingabefeld außerhalb des Spiels gelten, gehören nicht dem Spiel
    fremd: (ctx, e) => !!document.querySelector('.modal') || (e.target instanceof Element && !ctx.el.contains(e.target) && !!e.target.closest('input,textarea,select')),
    // Texteingabe wie ctx.typer. Tote Tasten (´ ` ^ ¨ ~) zählen erst, wenn das fertige Zeichen da ist: ¨ und u ergeben ein ü, keinen Fehler.
    typer(ctx, o) {
      let baut = false, tot = ''; const back = o.back || (() => { }), spuel = () => { const c = tot; tot = ''; if (c) o.char(c); };
      const ty = ctx.typer({ ...o, char(c) { spuel(); if (baut && /[´`^¨~]/.test(c)) tot = c; else o.char(c); }, back() { if (tot) tot = ''; else back(); }, backWord() { if (tot) tot = ''; else (o.backWord || back)(); } });
      ctx.on(ty.input, 'compositionstart', () => { baut = true; }); ctx.on(ty.input, 'compositionend', () => { baut = false; spuel(); }); return ty;
    },
    away(ctx, fn) { ctx.on(document, 'visibilitychange', () => fn(document.hidden)); }
  };
})();
{
  const { T, h, num, $, pick, shuffle, feel } = CK, rand = () => CK.rand();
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

  // Eigener Rekord; in Runden, die nicht zählen (Party, Chaos, Herausforderung), spielt vielleicht jemand anderes
  const frei = () => !!(CK.cur && CK.cur.play && CK.cur.play.frei), rekord = ctx => frei() ? undefined : ctx.best();
  const diff = (s, n = 1) => { const v = num(Math.abs(s), n); return (v === num(0, n) ? '±' : s < 0 ? '−' : '+') + v; }; // Minus = schneller
  const patzer = (ctx, el) => { CK.fx.nein(el); el.classList.add('patzer'); ctx.after(() => el.classList.remove('patzer'), 200); };

  /* ================= Wortfall ================= */
  CK.css(`
  /* Handy quer: Die Bühne ist genau so hoch wie der Platz unter der Kopfzeile, core/run.js rollt sie dorthin. Tipptest, Tastentest und Ergebnis haben eigene Höhen. */
  @media(max-height:480px) and (orientation:landscape){.play>.stage.stage:not(:has(>:is(.result,.g-tipptest))){scroll-margin-top:-4px;min-height:calc(100dvh - var(--kopf) - 4px)}}
  @media(max-width:900px){.stage .hud>div:has(>b:first-child){gap:6px}}
  .stage:has(>:is(.g-wortregen,.g-rennen,.g-alphabet,.g-fabrik)){overflow:visible}
  .g-wortregen{margin-inline:calc(var(--pad)*-1)}
  .g-wortregen .sky{position:relative;flex:1 0 260px;overflow:hidden;cursor:text;border-top:6px solid var(--dunkel);background:repeating-linear-gradient(98deg,var(--deep) 0 130px,var(--bg) 130px 330px)}
  .g-wortregen .word{position:absolute;left:0;top:0;padding:4px 18px;font:italic 800 38px/1.25 var(--ui);letter-spacing:0;white-space:pre;color:var(--ink);will-change:transform;z-index:1}
  .g-wortregen .word i{font-style:inherit;position:relative}.g-wortregen .word i.an{color:var(--acci)}.g-wortregen .word i.an::before{content:"";position:absolute;z-index:-1;inset:0 -3px;background:var(--acc);transform:skewX(var(--s))}
  .g-wortregen .word::before{content:"";position:absolute;z-index:-1;inset:0 6px;transform:skewX(var(--s))}
  .g-wortregen .word.lock{z-index:2}.g-wortregen .word.lock::before{background:var(--dunkel)}.g-wortregen .word.lock i:not(.an){color:#fff}
  .g-wortregen .word.not:not(.lock){color:var(--bi)}.g-wortregen .word.not:not(.lock)::before{background:var(--zwei)}
  .g-wortregen .word.weg{animation:wr-weg .16s ease-out forwards}.g-wortregen .word.fort{color:var(--bg)!important;animation:wr-weg .7s ease-in forwards}.g-wortregen .word.fort::before{background:var(--err)!important}.g-wortregen .word.fort i{color:inherit!important}
  .g-wortregen .word.lock.patzer::before{background:var(--err)}.g-wortregen .word.lock.patzer i:not(.an){color:var(--bg)}.stage .hud b.patzer{color:var(--err)}
  /* Vier Felder bis zum nächsten Multiplikator, bei ×5 bleiben sie voll */
  .g-wortregen .teile{display:grid;grid-template-columns:repeat(4,16px);gap:4px;margin-top:5px;transform:skewX(var(--s))}.g-wortregen .teile i{height:7px;background:#ffffff40}.g-wortregen .teile i.an{background:var(--acc)}
  .g-wortregen .grenze.knapp i{background:var(--err)}
  .g-wortregen .pts{position:absolute;left:0;top:0;padding:4px 18px;pointer-events:none;z-index:3}
  .g-wortregen .pts span{display:block;font:italic 900 44px/1.1 var(--ui);color:var(--ink);animation:wr-hoch .7s ease-in forwards}
  @keyframes wr-weg{to{opacity:0}}@keyframes wr-hoch{40%{opacity:1}to{opacity:0;transform:translateY(-34px)}}
  /* Boden: drei Platten sind die drei Leben, darunter steht der Stand */
  .g-wortregen .grenze{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:var(--dunkel);overflow:hidden}
  .g-wortregen .grenze i{height:16px;margin-inline:-2px;background:var(--acc);transform:skewX(-30deg);transform-origin:0 100%;transition:transform .3s ease-in}.g-wortregen .grenze i.off{transform:skewX(-30deg) translateY(100%)}
  .stage .g-wortregen .hud{flex:none;margin:0;padding:8px var(--pad);min-height:78px;gap:8px clamp(26px,5vw,80px);background:var(--dunkel)}.stage .g-wortregen .hud::before{content:none}.stage .g-wortregen .hud>div>b:first-child{font-size:clamp(32px,4vw,58px)}.stage .g-wortregen .hud>div:first-child{margin:-8px 0 -8px calc(var(--pad)*-1);padding:0 30px 0 var(--pad)}.stage .g-wortregen .hud>div:first-child::before{inset:0 0 0 -20px}.stage .g-wortregen .hud>div{font-size:18px}
  .stage .g-wortregen .hud b.up{color:var(--acct)}.stage .g-wortregen .hud>div:first-child b.up{color:inherit}
  .play:has(.g-wortregen)>.foot{margin-inline:calc(var(--pad)*-1);padding:4px var(--pad) 12px;background:var(--dunkel);color:#ffffffc9;opacity:1!important}
  .g-wortregen .ansage{position:absolute;left:12px;right:12px;top:62%;text-align:center;z-index:4;pointer-events:none}.g-wortregen .ansage span{display:inline-block;padding:14px 28px;background:var(--dunkel);color:#fff;font:italic 800 22px/1.2 var(--ui);transform:skewX(var(--s))}
  @media(max-height:480px){.g-wortregen .sky{flex-basis:150px}.stage .g-wortregen .hud{min-height:50px}.g-wortregen .word{font-size:28px}}
  @media(max-width:760px){.stage .g-wortregen .hud>div{flex-direction:column;align-items:flex-start;gap:0;white-space:nowrap}.g-wortregen .teile{grid-template-columns:repeat(4,14px);margin-top:3px}.stage .g-wortregen .hud>div:first-child{justify-content:center}}
  @media(max-width:760px){.stage .g-wortregen .hud{flex-wrap:nowrap;gap:14px;min-height:60px}.stage .g-wortregen .hud>div{font-size:15px}.stage .g-wortregen .hud>div:first-child{padding-right:18px}.g-wortregen .word{font-size:29px;padding-inline:12px}.g-wortregen .ansage span{font-size:18px;padding:12px 18px}}`);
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
      ctx.el.innerHTML = `<div class="sky"><div class="ansage"><span></span></div></div><div class="grenze" role="img">${'<i></i>'.repeat(3)}</div><div class="hud"><div><b data-p>0</b><span>${T('Punkte', 'Points')}</span></div><div><b data-m>×1</b><span>${T('Multiplikator', 'Multiplier')}<span class="teile">${'<i></i>'.repeat(4)}</span></span></div><div><b data-s>0</b>${T('Serie', 'Streak')}</div><div><b data-v>3</b>${T('Leben', 'Lives')}</div></div>`;
      const sky = $('.sky', ctx.el), hint = $('.ansage', ctx.el), hintT = hint.firstElementChild, P = $('[data-p]', ctx.el), M = $('[data-m]', ctx.el), hearts = $('.grenze', ctx.el), V = $('[data-v]', ctx.el), BODEN = 0, unten = $('.hud', ctx.el), SE = $('[data-s]', ctx.el), teile = [...$('.teile', ctx.el).children], best = rekord(ctx), miss = [];
      const say = t => { hintT.textContent = t; hint.hidden = !t; };
      let words = [], lock = null, live = false, over = false, paused = false, t = 0, next = 0, lives = 3, pts = 0, combo = 0, bestCombo = 0, done = 0, ok = 0, bad = 0, W = sky.clientWidth, H = sky.clientHeight, last = '', lost = '', lostT = 0, neu = false;
      const mult = () => Math.min(5, 1 + Math.floor(combo / 4));
      const showLives = () => { [...hearts.children].forEach((s, i) => s.classList.toggle('off', i >= lives)); hearts.setAttribute('aria-label', T(`${lives} von 3 Leben übrig`, `${lives} of 3 lives left`)); V.textContent = lives; hearts.classList.toggle('knapp', lives === 1); };
      const X = w => w.x * Math.max(0, W - w.w), Y = w => w.p * (H - w.h - BODEN);
      const ort = w => { const b = w.el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
      const place = w => { if (w.p > .68 && !w.not) { w.not = 1; w.el.classList.add('not'); if (live) ctx.sound('tick'); } w.el.style.transform = `translate(${X(w)}px,${Y(w)}px)`; };
      const size = () => { W = sky.clientWidth; H = sky.clientHeight; for (const w of words) { w.w = w.el.offsetWidth; w.h = w.el.offsetHeight; place(w); } };
      const spawn = (p = -.1) => {
        const used = new Set(words.map(w => w.t[0])); let c, i = 0;
        do c = low(pick(pool)); while ((used.has(c[0]) || c === last) && ++i < 200);
        last = c; const w = { t: c, n: 0, p, x: 0, el: h(`<div class="word">${[...c].map(b => `<i>${CK.esc(b)}</i>`).join('')}</div>`) }; sky.append(w.el); w.w = w.el.offsetWidth; w.h = w.el.offsetHeight;
        // Platz suchen, der möglichst weit von den zuletzt erschienenen Wörtern weg ist
        const near = words.slice(-2); let top = -1;
        for (let k = 0; k < 12; k++) { const x = rand(), mid = x * (W - w.w) + w.w / 2, d = near.length ? Math.min(...near.map(o => Math.abs(o.x * (W - o.w) + o.w / 2 - mid))) : 1; if (d > top) { top = d; w.x = x; } }
        words.push(w); place(w);
      };
      const paint = w => { [...w.el.children].forEach((k, i) => k.classList.toggle('an', i < w.n)); w.el.classList.toggle('lock', w === lock); };
      let shown = 1; const paintMult = () => { const m = mult(), voll = m === 5 ? 4 : combo % 4; SE.textContent = combo; teile.forEach((x, i) => x.classList.toggle('an', i < voll)); if (m === shown) return; M.textContent = '×' + m; M.classList.toggle('up', m > 1); if (m > shown) CK.fx.pop(M, 2); shown = m; };
      const free = () => { const w = lock; lock = null; if (w) { w.n = 0; paint(w); } };
      const drop = (w, art) => { words.splice(words.indexOf(w), 1); if (!ctx.reduced) { w.el.classList.add(art); w.el.onanimationend = () => w.el.remove(); } else w.el.remove(); if (lock === w) lock = null; };
      const end = () => { over = true; const s = t; ctx.finish({ score: pts, facts: [[T('Wörter', 'Words'), done], [T('Beste Serie', 'Best streak'), bestCombo], [T('Genauigkeit', 'Accuracy'), ok + bad ? num(ok / (ok + bad) * 100) + ' %' : '–'], [T('Tempo', 'Speed'), num(s ? ok / 5 / (s / 60) : 0) + ' WPM'], [T('Überlebt', 'Survived'), num(s) + ' s']], note: T('Nicht geschafft: ', 'Missed: ') + miss.join(', ') }); };

      const loop = dt => {
        if (paused) return; dt /= 1000; t += dt; const k = 1 + t / 70; W = sky.clientWidth; H = sky.clientHeight;
        next -= dt * k; if (next <= 0 || !words.length) { spawn(); next = R.gap; }
        const v = dt / R.fall * Math.pow(k, .7);
        for (const w of [...words]) {
          w.p += v; if (w.p < 1) { place(w); continue; }
          if (w === lock) { lost = w.t.slice(w.n); lostT = t; } // den Rest darf man noch austippen, ohne dass er als Fehler zählt
          const [px, py] = ort(w); CK.fx.splitter(px, py, { n: 20, kraft: 1.2, farben: [CK.farbe('zwei'), CK.farbe('ink'), CK.farbe('dunkel')] }); CK.fx.stoss(sky, .02); CK.fx.stoss(V, .3);
          w.p = 1; place(w); w.el.classList.remove('lock'); drop(w, 'fort'); miss.push(w.t); lives--; combo = 0; paintMult(); showLives(); ctx.sound('erupt', .1);
          if (lives <= 0) { end(); return false; }
        }
      };
      const char = c => {
        if (over || paused || c === ' ') return; c = low(c);
        if (lost) { const treu = c === lost[0] && t - lostT < 1.5; lost = treu ? lost.slice(1) : ''; if (treu) return; }
        if (!lock) { lock = words.filter(w => w.t[0] === c).sort((a, b) => b.p - a.p)[0] || null; if (lock) lock.bad = false; }
        if (!live) { if (!lock) return; live = true; next = R.gap; say(''); ctx.start(); ctx.frame(loop); }
        if (!lock || lock.t[lock.n] !== c) { bad++; combo = 0; if (lock) { lock.bad = true; patzer(ctx, lock.el); } paintMult(); patzer(ctx, SE); ctx.sound('error'); return; }
        const w = lock; w.n++; ok++; paint(w); ctx.sound('key'); CK.fx.stoss(w.el, .03); if (w.n < w.t.length) return;
        const got = w.t.length * 10 * mult(); pts += got; P.textContent = num(pts); done++;
        if (best > 0 && pts > best && !neu) { neu = true; P.classList.add('up'); P.nextElementSibling.textContent = T('Neuer Rekord', 'New record'); CK.sound('unlock', 0, true); }
        combo = w.bad ? 0 : combo + 1; bestCombo = Math.max(bestCombo, combo); ctx.sound('combo', combo || 1);
        const x = X(w), y = Y(w); CK.fx.splitter(...ort(w), { n: 8 + 4 * mult(), kraft: .8 + .1 * mult() }); CK.fx.stoss(P, .1); w.el.classList.remove('lock'); drop(w, 'weg'); paintMult(); if (combo) CK.fx.pop(SE);
        if (!ctx.reduced) { const f = h(`<div class="pts" style="transform:translate(${Math.min(x, W - 130)}px,${Math.max(30, y - 30)}px)"><span>+${got}</span></div>`); sky.append(f); f.firstChild.onanimationend = () => f.remove(); }
      };
      const back = () => { lost = ''; if (!lock) return; if (lock.n > 1) { lock.n--; paint(lock); } else free(); };
      const START = touch ? T('Tippe ins Feld und schreib das erste Wort', 'Tap the field and type the first word') : T('Tipp eins der Wörter, dann geht es los', 'Type one of the words to begin');
      [.42, .22, .02].forEach(spawn); showLives(); say(START);
      const ty = feel.typer(ctx, { char, back, backWord: free, blur: b => { paused = b && live; if (!over) say(paused ? (touch ? T('Pause. Tippe ins Feld, dann geht es weiter', 'Paused. Tap the field to continue') : T('Pause. Klick ins Feld, dann geht es weiter', 'Paused. Click the field to continue')) : live ? '' : START); } });
      noRepeat(ctx, ty.input);
      ctx.on(window, 'resize', size); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (sky.isConnected && !over) size(); });
      phone(ctx, ty.input, v => { sky.style.flex = v ? `0 0 ${Math.max(170, v - sky.offsetTop - unten.offsetHeight - 18)}px` : ''; size(); });
    }
  });

  /* ================= Tipprennen ================= */
  CK.css(`
  .g-rennen .track{position:relative;margin:4px calc(var(--pad)*-1) 0;display:grid;gap:5px;padding:5px 0;background:var(--dunkel)}
  .g-rennen .lane{display:grid;grid-template-columns:minmax(0,1fr) 34px 104px 48px;align-items:center;height:clamp(38px,6.6vh,64px);background:var(--deep);font:italic 800 18px/1 var(--ui);font-variant-numeric:tabular-nums;overflow:hidden}
  .g-rennen .road{--k:150px;position:relative;height:100%;overflow:hidden}
  .g-rennen .road::after,.g-rennen .lane::before{content:none}
  .g-rennen .zug{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-end;transform:translateX(calc((100% - var(--k))*-1));will-change:transform;color:#fff}
  .g-rennen .zug::before{content:"";position:absolute;z-index:-1;inset:0 12px 0 -40px;background:var(--dunkel);transform:skewX(-14deg)}.g-rennen .zug{isolation:isolate}
  .g-rennen .zug b{padding-right:32px;font-weight:800;white-space:nowrap}
  .g-rennen .me .zug{color:var(--acci)}.g-rennen .me .zug::before{background:var(--acc)}.g-rennen .me .zug b{font-weight:900;font-size:26px}
  .g-rennen .ghost .zug{color:var(--bi)}.g-rennen .ghost .zug::before{background:var(--zwei)}
  .g-rennen .nah .zug{color:var(--bg)}.g-rennen .nah .zug::before{background:var(--err)}
  .g-rennen .werte{display:flex;flex-wrap:wrap;gap:4px clamp(18px,3vw,46px);font:italic 700 17px/1.2 var(--ui)}.g-rennen .werte b{display:block;font:italic 900 clamp(28px,3vw,42px)/1.05 var(--ui);font-variant-numeric:tabular-nums}.g-rennen .werte b.up{color:var(--acct)}.g-rennen .werte b.patzer{color:var(--err)}
  .g-rennen .ziel{height:100%;background:repeating-conic-gradient(var(--dunkel) 0 25%,#fff 0 50%) 0 0/17px 17px}
  .g-rennen .wpm{padding-left:16px;white-space:nowrap}.g-rennen .place{font-size:26px;font-weight:900;text-align:center}
  .g-rennen .me{height:clamp(46px,8vh,76px)}
  .g-rennen .text{padding:clamp(12px,3vh,34px) 0 10px;cursor:text}
  .g-rennen .text p{font:500 clamp(23px,2.7vw,46px)/1.6 var(--mono);max-width:53ch;margin-left:-.3em;padding-left:.3em;overflow:hidden;position:relative;white-space:pre-wrap;overflow-wrap:break-word;max-height:calc(4*1.6em)}
  .g-rennen .ok{background:var(--rn-spur,var(--zwei));color:var(--rn-schrift,var(--bi));padding:.13em 0;box-decoration-break:clone;-webkit-box-decoration-break:clone}:root:not([data-set=sunset]) .g-rennen{--rn-spur:var(--line);--rn-schrift:var(--ink)}
  .g-rennen .no{background:var(--err);color:var(--bg);padding:.13em 0}
  .g-rennen .cur{position:relative;isolation:isolate}.g-rennen .cur:not(:empty){color:var(--acci)}.g-rennen .cur:not(:empty)::before{content:"";position:absolute;z-index:-1;inset:-.13em -.04em;background:var(--acc);transform:skewX(var(--s))}
  .g-rennen .fussz{display:flex;flex-wrap:wrap;align-items:center;gap:6px 26px;min-height:84px}
  .g-rennen .gate:empty{display:none}
  .g-rennen .count{font:italic 900 84px/1 var(--ui);min-width:120px;padding:0 26px;text-align:center;background:var(--dunkel);color:#fff;transform:skewX(var(--s))}
  .g-rennen .msg{min-height:26px;font:italic 700 18px/1.3 var(--ui)}.g-rennen .msg.warn{padding:12px 22px;background:var(--dunkel);color:#fff;transform:skewX(var(--s))}
  @media(max-width:760px){
  .g-rennen .lane{grid-template-columns:minmax(0,1fr) 20px 74px 30px;font-size:15px;height:46px}.g-rennen .me{height:58px}.g-rennen .road{--k:108px}.g-rennen .zug b{padding-right:24px}.g-rennen .me .zug b{font-size:21px}.g-rennen .wpm{padding-left:9px}.g-rennen .place{font-size:20px}.g-rennen .ziel{background-size:10px 10px}
  .g-rennen .text{padding:14px 0 8px}.g-rennen .fussz{min-height:66px}.g-rennen .count{font-size:60px;min-width:90px}}
  @media(max-height:800px) and (min-width:761px) and (min-height:481px){.g-rennen .lane{height:40px}.g-rennen .me{height:54px}.g-rennen .text{padding:10px 0 4px}.g-rennen .text p{font-size:clamp(23px,2.45vw,34px);line-height:1.55}.g-rennen .fussz{min-height:64px}.g-rennen .count{font-size:62px}.g-rennen .fussz .btn{min-height:60px}}
  @media(max-width:760px),(max-height:480px){.g-rennen .werte{font-size:15px}.g-rennen .werte b{font-size:24px}}
  @media(max-height:480px){.g-rennen .track{margin-top:0;gap:3px;padding:3px 0}.g-rennen .lane{height:29px;font-size:15px}.g-rennen .me{height:38px}.g-rennen .me .zug b,.g-rennen .place{font-size:20px}.g-rennen .ziel{background-size:14px 14px}.g-rennen .text{padding:8px 0 4px}.g-rennen .text p{line-height:1.45;max-height:calc(4*1.45em)}.g-rennen .fussz{min-height:52px}.g-rennen .fussz .btn{min-height:46px;font-size:20px}.g-rennen .count{font-size:44px;min-width:80px}}`);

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
      ctx.el.innerHTML = `<div class="track">${racers.map(r => `<div class="lane ${r.cls}"><div class="road"><div class="zug"><b>${r.name}</b></div></div><i class="ziel"></i><span class="wpm">${r === me ? '0' : num(r.wpm)} WPM</span><span class="place"></span></div>`).join('')}</div><div class="text"><p><span class="ok"></span><span class="no"></span><span class="cur"></span><span class="rest"></span></p><div class="fussz"><div class="gate"><button class="btn go big">Start</button></div><div class="msg"></div></div></div>`;
      const lanes = [...ctx.el.querySelectorAll('.lane')]; racers.forEach((r, i) => { const l = lanes[i]; r.zug = $('.zug', l); r.pl = $('.place', l); r.sp = $('.wpm', l); r.T = r === me ? Infinity : L / 5 / r.wpm * 60000; });
      const gate = $('.gate', ctx.el), par = $('.text p', ctx.el), [okE, noE, curE, restE] = par.children, msg = $('.msg', ctx.el);
      const READY = touch ? T('Tippe auf Start.', 'Tap Start.') : T('Start mit Enter oder Leertaste.', 'Start with Enter or space.');
      let phase = 0, t0 = 0, pos = 0, wrong = 0, hits = 0, slips = 0, run = 0, maxRun = 0, away = false, d = 0, SE, D, Z; const splits = [], stolper = new Set();
      const say = (t, w) => { msg.textContent = t; msg.classList.toggle('warn', !!w); };
      const info = () => away && phase ? say(touch ? T('Tippe auf den Text, um weiterzuschreiben.', 'Tap the text to keep typing.') : T('Klick auf den Text, um weiterzuschreiben.', 'Click the text to keep typing.'), 1) : wrong ? say(T('Tippfehler: mit der Rücktaste löschen.', 'Typo: delete it with backspace.'), 1) : say(phase ? '' : READY);
      const paint = () => {
        okE.textContent = text.slice(0, pos); noE.textContent = text.slice(pos, pos + wrong); curE.textContent = text.slice(pos + wrong, pos + wrong + 1); restE.textContent = text.slice(pos + wrong + 1);
        const c = curE.textContent ? curE : noE, line = c.offsetHeight || 30; par.scrollTop = Math.max(0, c.offsetTop - line * 1.3); info();
      };
      const move = r => { r.zug.style.transform = `translateX(calc((100% - var(--k)) * ${(r.p - 1).toFixed(5)}))`; };
      const at = (r, e) => {
        const f = Math.min(1, e / r.T); if (f >= 1) return 1;
        if (r.s) { const n = r.s.length; let i = 0; while (i < n && r.s[i] < f) i++; const a = i ? r.s[i - 1] : 0, b = i < n ? r.s[i] : 1; return (i + (b > a ? (f - a) / (b - a) : 0)) / (n + 1); }
        return Math.max(0, f + Math.sin(f * 14 + r.wob) * .02 * Math.sin(f * Math.PI));
      };
      const rivals = racers.filter(r => r.cls[0] === 'b'); let vor = 3;
      const kopf = () => { const b = me.zug.getBoundingClientRect(); return [b.right - 14, b.top + b.height / 2]; };
      // Wann war der Bestlauf an dieser Stelle? Umkehrung von at(): 19 Zwischenzeiten bei je einem Zwanzigstel des Textes
      const geist = racers.find(r => r.s && r.s.length === 19 && r.s.every(Number.isFinite)), damals = p => { const i = Math.min(19, Math.floor(p * 20)), z = k => k ? k > 19 ? 1 : geist.s[k - 1] : 0; return geist.T * (z(i) + (z(i + 1) - z(i)) * (p * 20 - i)); };
      const loop = () => {
        const e = now() - t0; if (phase !== 2) return false; for (const r of racers) { if (r !== me) { r.p = at(r, e); if (r.p >= 1 && !r.done) { r.done = 1; if (!r.s) r.pl.textContent = rivals.filter(q => q.done).length + '.'; } move(r); } else if (r.p !== r.x) { r.x = r.p; move(r); } }
        const v = e > 2000 ? rivals.filter(q => q.p > me.p).length : 3; if (v < vor) CK.fx.splitter(...kopf(), { n: 14 }); vor = v; // überholt
        for (const r of rivals) if (r.p > .85 && r.p > me.p && !r.nah) { r.nah = true; r.zug.closest('.lane').classList.add('nah'); ctx.sound('tick'); } // gleich ist jemand vor dir im Ziel
        const platz = 1 + rivals.filter(r => r.p > me.p).length; if (e > 1000 && platz !== me.platz) { if (me.platz) CK.fx.pop(me.pl, 3); me.platz = platz; me.pl.textContent = platz + '.'; }
        if (geist) { const v = Math.max(d, e - damals(Math.min(1, (pos + 1) / L))) / 1000, t = diff(v) + ' s'; if (D.textContent !== t) { D.textContent = t; D.classList.toggle('up', t[0] === '−'); } }
        me.sp.textContent = `${e > 1500 ? num(pos / 5 / (e / 60000)) : 0} WPM`;
      };
      const end = () => {
        const uhrT = now() - t0, wpm = L / 5 / (uhrT / 60000), front = rivals.filter(r => r.T <= uhrT).length, fast = rivals.reduce((a, b) => a.T < b.T ? a : b), gap = (fast.T - uhrT) / 1000; phase = 3;
        const facts = [[T('Platz', 'Place'), T(`${front + 1} von 4`, `${front + 1} of 4`)], [T('Zeit', 'Time'), num(uhrT / 1000, 1) + ' s'], [T('Genauigkeit', 'Accuracy'), num(hits / (hits + slips) * 100) + ' %'], [T('Tippfehler', 'Typos'), slips], [T('Beste Serie', 'Best streak'), maxRun]];
        if (ghost && ghost.w > 0) { const d = (L / 5 / ghost.w * 60000 - uhrT) / 1000; facts.push([T('Gegen deinen Bestlauf', 'Against your best run'), `${d < 0 ? '+' : '−'}${num(Math.abs(d), 1)} s`]); }
        // Tempo je Viertel als Balken, daneben der Abstand zum Bestlauf
        const viertel = (z, k) => (k < 4 ? z[k * 5 - 1] : uhrT) - (k > 1 ? z[k * 5 - 6] : 0), alt = k => damals(k / 4) - damals((k - 1) / 4);
        const vz = [1, 2, 3, 4].map(k => viertel(splits, k)), extra = h(`<div><h3>${T('Tempo je Viertel', 'Speed per quarter')}</h3><ul class="tt-fl" style="margin-top:12px">${vz.map((z, k) => `<li style="--l:${(Math.min(...vz) / z).toFixed(3)}"><code>${num(L / 20 / (z / 60000))} WPM</code><span>${T(`${k + 1}. Viertel`, `Quarter ${k + 1}`)}${geist ? `, ${diff((z - alt(k + 1)) / 1000)} s ${T('zum Bestlauf', 'vs. best run')}` : ''}</span></li>`).join('')}</ul>${stolper.size ? `<p style="margin-top:14px">${T('Vertippt bei', 'Typos in')}: ${CK.esc([...stolper].slice(0, 8).join(', '))}</p>` : ''}</div>`);
        if (!frei() && (!ghost || !(wpm <= ghost.w))) ctx.data[key] = { w: wpm, s: splits.map(s => s / uhrT) };
        move(me); CK.fx.splitter(...kopf(), { n: 30, kraft: 1.4 });
        ctx.finish({ score: wpm, facts, extra, note: front ? T(`${fast.name} war mit ${num(fast.wpm)} WPM am schnellsten, ${num(-gap, 1)} s vor dir.`, `${fast.name} was fastest at ${num(fast.wpm)} WPM, ${num(-gap, 1)} s ahead of you.`) : T(`Gewonnen, ${num(gap, 1)} s vor ${fast.name}.`, `You won, ${num(gap, 1)} s ahead of ${fast.name}.`) });
      };
      const char = c => {
        if (phase === 0) { if (c === ' ') go(); return; } if (phase !== 2) return;
        if (c === '’' || c === '´') c = "'";
        if (!wrong && c === text[pos]) {
          pos++; hits++; maxRun = Math.max(maxRun, ++run); me.p = pos / L; if (geist) d = now() - t0 - damals(me.p); while (splits.length < 19 && pos / L >= (splits.length + 1) / 20) splits.push(now() - t0); ctx.sound('key'); if (pos === L) return end();
          if (c === ' ' && run > 12) { ctx.sound('combo', Math.min(15, run / 8)); CK.fx.pop(SE); }
        } else {
          run = 0; patzer(ctx, SE); if (!wrong) { slips++; const a = text.lastIndexOf(' ', pos - 1) + 1, b = text.indexOf(' ', pos), w = text.slice(pos ? a : 0, b < 0 ? L : b).replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''); if (w) stolper.add(w); }
          if (wrong < 8 && pos + wrong < L) wrong++; ctx.sound('error');
        }
        stand(); paint();
      };
      const stand = () => { SE.textContent = run; Z.textContent = L - pos; };
      const back = () => { if (phase !== 2) return; if (wrong) wrong--; else if (pos) { pos--; me.p = pos / L; } stand(); paint(); };
      const backWord = () => { if (phase !== 2) return; if (wrong) wrong = 0; else { while (pos && text[pos - 1] === ' ') pos--; while (pos && text[pos - 1] !== ' ') pos--; me.p = pos / L; } stand(); paint(); };
      const go = () => {
        if (phase) return; phase = 1; ctx.start(); gate.innerHTML = '<div class="count" aria-live="assertive">3</div>'; ctx.sound('count', 3); ty.focus(); info();
        [2, 1].forEach((n, i) => ctx.after(() => { gate.firstChild.textContent = n; CK.fx.stoss(gate.firstChild, .14); ctx.sound('count', n); }, 800 * (i + 1)));
        ctx.after(() => { gate.innerHTML = `<div class="werte"><span><b>0</b>${T('Serie', 'Streak')}</span><span><b>${L}</b>${T('Zeichen übrig', 'Characters left')}</span>${geist ? `<span><b>${diff(0)} s</b>${T('zum Bestlauf', 'vs. best run')}</span>` : ''}</div>`; [SE, Z, D] = gate.querySelectorAll('b'); phase = 2; t0 = now(); ctx.sound('go'); ctx.frame(loop); }, 2400);
      };
      const ty = feel.typer(ctx, { char, back, backWord, enter: go, blur: b => { away = b; info(); } }); noRepeat(ctx, ty.input);
      ctx.on($('.btn', gate), 'click', go); ctx.on(window, 'resize', paint);
      phone(ctx, ty.input, () => { });
      racers.forEach(r => r.p = 0); paint();
    }
  });

  /* ================= Alphabet-Sprint ================= */
  CK.css(`
  .g-alphabet{position:relative;margin-inline:calc(var(--pad)*-1)}
  .stage .g-alphabet .hud{margin-inline:var(--pad)}
  .g-alphabet .center{padding:10px 0 0;gap:0;cursor:text;justify-content:space-between;overflow:hidden}
  .g-alphabet .now{flex:1;display:flex;align-items:center;justify-content:center;gap:clamp(20px,4vw,70px)}
  .g-alphabet .big{position:relative;isolation:isolate;display:grid;place-items:center;width:clamp(210px,38vh,400px);height:clamp(200px,37vh,390px);font:italic 900 clamp(170px,33vh,350px)/1 var(--ui);color:var(--acci)}
  .g-alphabet .big::before{content:"";position:absolute;z-index:-1;inset:0;background:var(--acc);box-shadow:-14px 14px 0 var(--dunkel);transform:skewX(var(--s))}.g-alphabet .big.bad{color:var(--bg)}.g-alphabet .big.bad::before{background:var(--err)}
  .g-alphabet .soon{width:clamp(200px,27vw,440px);display:flex;align-items:center;gap:clamp(20px,2.6vw,44px);font:italic 900 clamp(80px,15vh,150px)/1 var(--ui);color:var(--ink)}.g-alphabet .soon:first-child{justify-content:end;color:var(--line)}.g-alphabet .soon i{font-style:inherit}.g-alphabet .soon i+i{font-size:.66em;opacity:.8}.g-alphabet .soon i+i+i{font-size:.44em}
  /* 26 Säulen: je schneller der Buchstabe kam, desto höher */
  .g-alphabet .steine{position:relative;display:grid;grid-template-columns:repeat(26,minmax(0,1fr));gap:5px;width:calc(100% + 28px);margin-inline:-14px;height:clamp(96px,20vh,190px)}
  .g-alphabet .steine i{position:relative;isolation:isolate;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px;font:italic 800 21px/1 var(--ui);color:var(--ink)}
  .g-alphabet .steine i::before{content:"";position:absolute;z-index:-1;inset:auto 0 0;height:calc(38px + var(--h,0)*(100% - 38px));background:var(--deep);transform:skewX(var(--s));transform-origin:0 100%;transition:height .14s var(--ease)}
  .g-alphabet .steine .done{color:var(--bi)}.g-alphabet .steine .done::before{background:var(--zwei)}.g-alphabet .steine .at{color:var(--acci)}.g-alphabet .steine .at::before{background:var(--acc);height:50px}
  .g-alphabet .steine .vorn::before{box-shadow:0 -8px 0 var(--acc)} /* schneller als der Rekord an dieser Stelle */
  .abc-zeit>div{display:grid;grid-template-columns:repeat(25,minmax(0,1fr));gap:4px;height:150px;margin-top:12px}.abc-zeit span{display:flex;flex-direction:column;justify-content:flex-end;text-align:center;font:italic 800 15px/24px var(--ui)}
  .abc-zeit i{flex:none;background:var(--dunkel);transform:skewX(var(--s));transform-origin:0 100%}html:not([data-set=sunset]) .abc-zeit i{background:var(--mute)}.abc-zeit .max i{background:var(--acc)}.abc-zeit p{margin-top:8px}
  .g-alphabet .blind .steine i:not(.done) b{visibility:hidden}.g-alphabet .steine b{font:inherit}
  .g-alphabet .rat{position:absolute;left:50%;bottom:calc(clamp(96px,20vh,190px) + 12px);transform:translateX(-50%) skewX(var(--s));z-index:2;padding:13px 26px;background:var(--dunkel);color:#fff;font:italic 800 21px/1.2 var(--ui);white-space:nowrap}.g-alphabet .rat:empty{display:none}
  .play:has(.g-alphabet)>.foot{position:absolute;right:var(--pad);bottom:calc(clamp(96px,20vh,190px) + 4px);padding:8px 0}
  @media(max-width:760px){.stage .g-alphabet .hud{flex-wrap:wrap;gap:2px 14px}.stage .g-alphabet .hud>div{flex:none}}
  @media(max-width:760px){.g-alphabet .now{gap:18px}.g-alphabet .big{width:176px;height:200px;font-size:168px}.g-alphabet .soon{width:80px;font-size:74px}.g-alphabet .soon i+i{display:none}.g-alphabet .steine{grid-template-columns:repeat(13,minmax(0,1fr));height:clamp(132px,18svh,200px);gap:4px;width:calc(100% - 12px);margin-inline:6px}.play>.stage:has(>.g-alphabet){min-height:360px}.g-alphabet .steine i{font-size:18px}.g-alphabet .rat{bottom:calc(clamp(132px,18svh,200px) + 14px);font-size:18px}}
  @media(max-height:480px){.g-alphabet .big{width:130px;height:120px;font-size:110px}.g-alphabet .steine{height:64px}.g-alphabet .soon{font-size:60px}.g-alphabet .rat{bottom:70px}}`);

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
      // Zwischenzeiten: die Einteilung des schnellsten gespeicherten Laufs, gestreckt auf den Rekord; ohne gespeicherten Lauf gleichmäßiges Tempo
      const sk = feel.key(ctx.opts.modus, S), best = rekord(ctx), alt = ctx.data[sk], lauf = Array.isArray(alt) && alt.length === 26 && alt.every(Number.isFinite) && alt[25] > 0 ? alt : null, soll = k => best * 1000 * (lauf ? lauf[k] / lauf[25] : k / 25);
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(0, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-n>0/26</b>${T('Buchstaben', 'Letters')}</div><div><b data-e>0</b>${T('Fehler', 'Mistakes')}</div><div><b data-s>0</b>${T('Serie', 'Streak')}</div>${best > 0 ? `<div><b data-d>${diff(0, 2)}</b>${T('zum Rekord', 'vs. record')}</div>` : ''}</div><div class="center${S === 'schwer' ? ' blind' : ''}"><div class="now"><div class="soon"></div><div class="big"></div><div class="soon"></div></div><div class="steine">${list.map(c => `<i><b>${c.toUpperCase()}</b></i>`).join('')}</div><p class="mute rat"></p></div>`;
      const uhrT = $('[data-t]', ctx.el), N = $('[data-n]', ctx.el), E = $('[data-e]', ctx.el), big = $('.big', ctx.el), [prev, next] = ctx.el.querySelectorAll('.soon'), caps = [...$('.steine', ctx.el).children], tip = $('.rat', ctx.el), SE = $('[data-s]', ctx.el), D = $('[data-d]', ctx.el);
      let i = 0, bad = 0, t0 = 0, away = false, serie = 0, maxSerie = 0; const times = [], up = k => (list[k] || '').toUpperCase();
      const info = () => tip.textContent = away ? (touch ? T('Tippe hier, um weiterzuschreiben.', 'Tap here to keep typing.') : T('Klick hier, um weiterzuschreiben.', 'Click here to keep typing.')) : t0 ? '' : touch ? T(`Tippe hier und schreib ${up(0)}.`, `Tap here and type ${up(0)}.`) : T(`Drück ${up(0)}, um zu starten.`, `Press ${up(0)} to start.`);
      const reihe = a => a.filter(Boolean).map(c => `<i>${c}</i>`).join('');
      const paint = () => { big.textContent = up(i); prev.innerHTML = reihe([up(i - 1)]); next.innerHTML = reihe([1, 2, 3].slice(0, vorschau).map(k => up(i + k))); N.textContent = `${i}/26`; caps.forEach((c, k) => { const cl = k < i ? D && k && times[k] <= soll(k) ? 'done vorn' : 'done' : k === i ? 'at' : ''; if (c.className !== cl) c.className = cl; const d = k ? times[k] - times[k - 1] : 150; c.style.setProperty('--h', k < i ? Math.max(.06, Math.min(1, 110 / d)).toFixed(3) : 0); }); };
      const end = () => {
        const s = times[25] / 1000, gaps = times.slice(1).map((t, k) => ({ d: t - times[k], n: `${up(k)} → ${up(k + 1)}` })), slow = gaps.reduce((a, b) => b.d > a.d ? b : a), fast = gaps.reduce((a, b) => b.d < a.d ? b : a);
        paint();
        if (!frei() && !(lauf && lauf[25] <= times[25])) ctx.data[sk] = times.map(Math.round);
        const extra = h(`<div class="abc-zeit"><div role="img" aria-label="${T('Zeit bis zu jedem Buchstaben', 'Time to reach each letter')}">${gaps.map((g, k) => `<span${g === slow ? ' class="max"' : ''}><i style="height:${Math.max(2, g.d / slow.d * 126).toFixed(1)}px"></i>${up(k + 1)}</span>`).join('')}</div><p class="mute">${T('Zeit bis zu jedem Buchstaben, der langsamste ist farbig', 'Time to reach each letter, the slowest one is coloured')}</p></div>`);
        ctx.finish({ score: s, extra, facts: [[T('Fehler', 'Mistakes'), bad], [T('Beste Serie', 'Best streak'), maxSerie], [T('Tasten pro Sekunde', 'Keys per second'), num(25 / s, 1)], [T(`Langsamster Übergang, ${num(slow.d)} ms`, `Slowest step, ${num(slow.d)} ms`), slow.n], [T(`Schnellster Übergang, ${num(fast.d)} ms`, `Fastest step, ${num(fast.d)} ms`), fast.n]] });
      };
      // Abstand am letzten Buchstaben; hängst du am nächsten fest, läuft er weiter
      const zeigD = () => { if (!D || !i || i > 25) return; const t = diff(Math.max(times[i - 1] - soll(i - 1), now() - t0 - soll(i)) / 1000, 2); if (D.textContent !== t) { D.textContent = t; D.classList.toggle('up', t[0] === '−'); } };
      const char = c => {
        if (i > 25) return;
        if (low(c) !== list[i]) {
          if (!t0) return patzer(ctx, tip); bad++; E.textContent = bad; serie = 0; SE.textContent = 0; tip.textContent = T(`${c === ' ' ? 'Leertaste' : c.toUpperCase()} statt ${up(i)}`, `${c === ' ' ? 'Space' : c.toUpperCase()} instead of ${up(i)}`); ctx.sound('error'); patzer(ctx, SE); CK.fx.stoss(big, -.08); big.classList.add('bad'); ctx.after(() => big.classList.remove('bad'), 160);
          if (S === 'schwer' && i) { i--; times.pop(); paint(); } return;
        }
        const t = now(); if (!t0) { t0 = t; ctx.start(); info(); ctx.frame(() => { const s = num((now() - t0) / 1000, 1); if (uhrT.textContent !== s) uhrT.textContent = s; zeigD(); }); }
        times.push(t - t0); i++; maxSerie = Math.max(maxSerie, ++serie); SE.textContent = serie; if (serie === 1) info(); big.classList.remove('bad'); if (i === 26) return end(); ctx.sound('key'); if (i % 2 === 0) ctx.sound('combo', i / 2); paint(); CK.fx.stoss(big, .07); if (i % 5 === 0) CK.fx.mitte(big, { n: 10, kraft: 1.1 });
      };
      const ty = feel.typer(ctx, { char, blur: b => { away = b; info(); } }); noRepeat(ctx, ty.input);
      phone(ctx, ty.input, () => { }); paint(); info();
    }
  });

  /* ================= Tastentest ================= */
  CK.css(`
  .stage .g-tastentest .hud{margin-top:6px}.g-tastentest .hud .lastk{margin-left:auto}.stage .g-tastentest .lastk b{overflow-wrap:anywhere;color:var(--acct)}
  .g-tastentest .kopfz{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px}.g-tastentest .kopfz .tabs{margin:0}
  .g-tastentest .stand{flex:1 1 160px;height:14px;margin:0 6px;background:var(--deep);transform:skewX(var(--s));overflow:hidden}.g-tastentest .stand i{display:block;height:100%;width:100%;background:var(--acc);transform-origin:0 0;transform:scaleX(0);transition:transform .16s var(--ease)}
  .g-tastentest .kb{--u:calc(100cqw/15);display:flex;flex-wrap:wrap;gap:calc(var(--u)*.35);justify-content:center;margin-bottom:10px}
  .g-tastentest .wrap{container-type:inline-size;margin-top:10px}
  .g-tastentest .blk{position:relative;flex:none;height:calc(var(--u)*6.25)}
  .g-tastentest .k{position:absolute;padding:2px 2px 7px 3px}
  .g-tastentest .k i{display:grid;place-items:center;height:100%;background:var(--deep);color:var(--ink);font:italic 800 17px/1 var(--ui);white-space:nowrap;box-shadow:0 5px 0 var(--dunkel);transition:background .08s}
  .g-tastentest .k.ok i{background:var(--acc);color:var(--acci)}.g-tastentest .k.on i{background:var(--zwei);color:var(--bi);transform:translateY(5px);box-shadow:none}.g-tastentest .k.lang i{background:var(--b1);color:#120A08}
  .g-tastentest .k{cursor:pointer}.g-tastentest .k.weg i{background:none;color:var(--mute);box-shadow:inset 0 0 0 2px var(--line);text-decoration:line-through}.g-tastentest .ent.weg{filter:none}.g-tastentest .ent.weg i{background:var(--line);opacity:.5}.g-tastentest .k.weg:hover i{color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
  @media(min-width:900px) and (min-height:481px){.g-tastentest .untenz{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:0 40px;align-items:start}.g-tastentest .untenz .acts{display:flex;flex-wrap:wrap;gap:8px;margin:0;order:2}.g-tastentest .untenz .acts .btn{min-height:44px;font-size:17px;padding-inline:18px}.g-tastentest .untenz .fussz{gap:8px;padding:0}.g-tastentest .untenz .notes{flex:1 1 100%;max-width:none;font-size:15px}.g-tastentest .diag dd{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.g-tastentest .diag [data-offen]{white-space:normal}.play>.stage:has(>.g-tastentest){padding-bottom:0}}
  .g-tastentest .diag{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:2px 14px;margin:0 6px 4px;font:italic 700 16px/1.3 var(--ui)}.g-tastentest .diag>*{margin:0}.g-tastentest .diag dt{color:var(--mute)}.g-tastentest .diag dd{overflow-wrap:anywhere;font-weight:800}.g-tastentest .diag .warn{justify-self:start;padding:1px 14px;background:var(--b1);color:#120A08;transform:skewX(var(--s))}
  .g-tastentest .ent{filter:drop-shadow(0 5px 0 var(--dunkel))}.g-tastentest .ent.on{filter:none}.g-tastentest .ent i{clip-path:polygon(0 0,100% 0,100% 100%,16.7% 100%,16.7% 50%,0 50%);box-shadow:none}
  .g-tastentest .k i::after{content:attr(data-l)}.g-tastentest .ent i::after{padding-left:17%}
  .g-tastentest .k.weg[data-c^=Meta] i{text-decoration:none}.g-tastentest .k.weg[data-c^=Meta] i::after{content:"Fn"}
  .g-tastentest .fussz{display:flex;flex-wrap:wrap;align-items:center;gap:8px 28px;padding:4px 0 14px}.g-tastentest .acts{flex:none}.g-tastentest .notes{flex:1 1 360px;font-size:15px;line-height:1.35;color:var(--mute);max-width:80ch}
  .g-tastentest .need{margin:4px 0 12px;font:italic 700 17px/1.35 var(--ui)}
  .g-tastentest .num{display:none}
  @container(min-width:700px){.g-tastentest .kb{--u:calc(100cqw/18.35);flex-wrap:nowrap}.g-tastentest .k i{font-size:14px}.g-tastentest .nav .k i::after{content:attr(data-s)}}
  @container(min-width:960px){.g-tastentest .kb{--u:calc(100cqw/22.7)}.g-tastentest .num{display:block}.g-tastentest .k i{font-size:16px}.g-tastentest :is(.nav .k,[data-c=CapsLock]) i{font-size:14px;font-stretch:84%}.g-tastentest .nav .k i::after{content:attr(data-l)}}
  @container(max-width:699px){.g-tastentest .kb{row-gap:14px}.g-tastentest .k{padding:1px 1px 4px}.g-tastentest .k i{font-size:14px;box-shadow:0 3px 0 var(--dunkel)}.g-tastentest .k i::after{content:attr(data-s)}.g-tastentest .blk{height:calc(var(--u)*9.4)}.g-tastentest .nav{--u:46px;height:200px;margin-top:8px}.g-tastentest .nav .k i::after{content:attr(data-l)}}
  @media(max-width:760px){.g-tastentest .kopfz .tabs{flex-wrap:nowrap;gap:0}.g-tastentest .kopfz .tabs button{min-width:0;padding:0 9px;font-size:15px;white-space:nowrap}.g-tastentest .kopfz{gap:2px 8px}.g-tastentest .diag{font-size:15px;margin-top:6px}}
  @media(max-width:760px){.stage .g-tastentest .hud{flex-wrap:wrap;gap:4px 16px}.stage .g-tastentest .hud>div{flex:none}.g-tastentest .hud .lastk{margin-left:0}
  .g-tastentest .need{margin:2px 0 8px;font-size:16px}.g-tastentest .notes{display:none}.g-tastentest .fussz{padding:0 0 4px}.g-tastentest .acts .btn{min-height:46px;font-size:17px}.g-tastentest .kb{margin-bottom:4px;row-gap:4px}}
  @media(max-width:360px){.g-tastentest .acts{flex-wrap:wrap;max-width:100%}.g-tastentest .acts .btn{padding-inline:12px;font-size:16px}}
  @media(max-width:760px) and (max-height:860px){@container(max-width:699px){.g-tastentest .blk{height:calc(var(--u)*7.6)}.g-tastentest .nav{--u:44px;height:148px;margin-top:4px}}}
  /* Handy quer: Tastatur links in voller Höhe, Hinweis und Knöpfe rechts daneben */
  @media(max-height:480px) and (orientation:landscape){.play>.stage:has(>.g-tastentest){padding-top:0}.g-tastentest.root{display:grid;grid-template:auto auto auto auto auto/minmax(0,1fr) 178px;gap:0 18px}.stage .g-tastentest .hud{grid-column:1/-1;margin:4px 6px 6px;min-height:44px}.g-tastentest .kopfz{grid-column:1/-1}.g-tastentest .kopfz .tabs button{min-height:40px}.g-tastentest .stand{height:10px}.g-tastentest .untenz{display:contents}.g-tastentest .diag{grid-area:5/1/6/3;margin-top:10px}.g-tastentest .wrap{grid-area:3/1/5/2;margin-top:4px}.g-tastentest :is(.kb,.nav){--u:min(calc(100cqw/18.35),calc((100dvh - var(--kopf) - 124px)/6.25))!important}.g-tastentest .kb{flex-wrap:nowrap;justify-content:flex-start;margin:0}.g-tastentest .nav .k i::after{content:attr(data-s)!important}.g-tastentest .blk{height:calc(var(--u)*6.25)!important}.g-tastentest .nav{height:calc(var(--u)*6.25)!important;margin:0!important}.g-tastentest .need{grid-area:3/2;margin:6px 0;font-size:16px;line-height:1.25}.g-tastentest .notes{display:none}.g-tastentest .fussz{grid-area:4/2;padding:0 0 8px}.g-tastentest .acts{display:grid;gap:6px;width:100%}.g-tastentest .acts .btn{min-height:46px;padding-inline:14px;font-size:16px}}`);

  // [code, Beschriftung, Breite, kurze Beschriftung, Höhe]; Zahl = Lücke
  const abc = (codes, labels) => codes.map((c, i) => [c, labels[i]]), K = s => [...s].map(c => 'Key' + c);
  const MAIN = [
    [['Escape', 'Esc', 1, 'Es'], 1, ...[1, 2, 3, 4].map(n => ['F' + n, 'F' + n, 1, n]), .5, ...[5, 6, 7, 8].map(n => ['F' + n, 'F' + n, 1, n]), .5, ...[9, 10, 11, 12].map(n => ['F' + n, 'F' + n, 1, n])],
    [['Backquote', T('^', '`')], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => ['Digit' + n, n]), ['Minus', T('ß', '-')], ['Equal', T('´', '=')], ['Backspace', '⌫', 2]],
    [['Tab', 'Tab', 1.5, '⇥'], ...abc(K('QWERTYUIOP'), T('QWERTZUIOP', 'QWERTYUIOP')), ['BracketLeft', T('Ü', '[')], ['BracketRight', T('+', ']')], ['Enter', 'Enter', 1.5, '↵', 2]],
    [['CapsLock', T('Feststell', 'Caps'), 1.75, '⇪'], ...abc(K('ASDFGHJKL'), 'ASDFGHJKL'), ['Semicolon', T('Ö', ';')], ['Quote', T('Ä', "'")], ['Backslash', '#']],
    [['ShiftLeft', '⇧', 1.25], ['IntlBackslash', T('<', '\\')], ...abc(K('ZXCVBNM'), T('YXCVBNM', 'ZXCVBNM')), ['Comma', ','], ['Period', '.'], ['Slash', T('-', '/')], ['ShiftRight', '⇧', 2.75]],
    [['ControlLeft', T('Strg', 'Ctrl'), 1.25, T('St', 'Ct')], ['MetaLeft', 'Win', 1.25, '⊞'], ['AltLeft', 'Alt', 1.25, 'Al'], ['Space', T('Leertaste', 'Space'), 6.25], ['AltRight', 'AltGr', 1.25, 'Gr'], ['MetaRight', 'Win', 1.25, '⊞'], ['ContextMenu', T('Menü', 'Menu'), 1.25, '≡'], ['ControlRight', T('Strg', 'Ctrl'), 1.25, T('St', 'Ct')]]];
  const NAV = [
    [['PrintScreen', T('Druck', 'PrtSc'), 1, 'Dr'], ['ScrollLock', T('Rollen', 'ScrLk'), 1, 'Ro'], ['Pause', 'Pause', 1, 'Pa']],
    [['Insert', T('Einfg', 'Ins'), 1, 'Ei'], ['Home', T('Pos1', 'Home'), 1, 'P1'], ['PageUp', T('Bild↑', 'PgUp'), 1, 'B↑']], [['Delete', T('Entf', 'Del'), 1, 'En'], ['End', T('Ende', 'End'), 1, 'Ed'], ['PageDown', T('Bild↓', 'PgDn'), 1, 'B↓']], [],
    [1, ['ArrowUp', '↑']], [['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']]];
  const NUM = [[],
    [['NumLock', 'Num'], ['NumpadDivide', '÷'], ['NumpadMultiply', '×'], ['NumpadSubtract', '−']],
    [['Numpad7', 7], ['Numpad8', 8], ['Numpad9', 9], ['NumpadAdd', '+', 1, '+', 2]], [['Numpad4', 4], ['Numpad5', 5], ['Numpad6', 6]],
    [['Numpad1', 1], ['Numpad2', 2], ['Numpad3', 3], ['NumpadEnter', '↵', 1, '↵', 2]], [['Numpad0', 0, 2], ['NumpadDecimal', T(',', '.')]]];
  // Bauformen: was gegenüber der vollen Tastatur fehlt. Abweichungen klickt man einzeln an.
  const codes = l => l.flat().filter(Array.isArray).map(k => k[0]), nurNum = codes(NUM), OHNE = [[T('Voll', 'Full'), []], [T('Ohne Ziffernblock', 'No number pad'), nurNum], ['75 %', [...nurNum, 'PrintScreen', 'ScrollLock', 'Pause', 'Insert', 'MetaRight', 'ContextMenu']], ['60 %', [...nurNum, ...codes(NAV), ...codes([MAIN[0]]).slice(1), 'Backquote']]]; // bei 60 % sitzt Esc auf dem Platz von ^
  const block = (cls, w, rows) => `<div class="blk ${cls}" style="width:calc(var(--u)*${w})">${rows.map((r, y) => { let x = 0; return r.map(k => { if (typeof k === 'number') { x += k; return ''; } const [c, l, kw = 1, s = l, kh = 1] = k, H = 6.25, top = y ? y + .25 : 0, o = `<div class="k${c === 'Enter' ? ' ent' : ''}" data-c="${c}" style="left:${x / w * 100}%;top:${top / H * 100}%;width:${kw / w * 100}%;height:${kh / H * 100}%"><i data-l="${CK.esc(l)}" data-s="${CK.esc(s)}"></i></div>`; x += kw; return o; }).join(''); }).join('')}</div>`;

  CK.game({
    id: 'tastentest', key: 'O', name: T('Tastentest', 'Key Tester'), group: 'type', tags: ['tool'], desc: T('Gehen alle Tasten?', 'Do all keys work?'),
    how: T('Wähl deine Tastaturgröße und drück jede Taste einmal. Getestete Tasten bleiben farbig. Auch Tab und Esc werden hier getestet. Zurück kommst du über den Knopf oder wenn du Esc gedrückt hältst.', 'Pick your keyboard size and press every key once. Tested keys stay coloured. Tab and Esc are tested here too. Use the button or hold Esc to go back.'),
    icon: '<rect x="3" y="12" width="42" height="26" rx="4"/><path d="M10 20h2M18 20h2M26 20h2M10 31h2M18 31h12M36 31h2M33 21l3 3 6-7"/>',
    better: 'high',
    mount(ctx) {
      const foot = $('.foot'); if (foot) foot.hidden = true;
      ctx.el.innerHTML = `<div class="hud"><div><b data-n></b>${T('getestet', 'tested')}</div><div><b data-h>0</b>${T('gehalten', 'held')}</div><div><b data-m>0</b>${T('max. gleichzeitig', 'max at once')}</div><div class="lastk"><b data-l>–</b><span data-c>${T('Letzte Taste', 'Last key')}</span></div></div>${touch ? `<p class="need">${T('Dafür brauchst du eine echte Tastatur, zum Beispiel per Bluetooth oder USB.', 'You need a real keyboard for this, for example over Bluetooth or USB.')}</p>` : ''}<div class="kopfz"><div class="tabs" role="group" aria-label="${T('Tastaturgröße', 'Keyboard size')}">${OHNE.map(([n], i) => `<button type="button" data-form="${i}">${n}</button>`).join('')}</div><div class="stand"><i></i></div></div><div class="wrap"><div class="kb" role="group" aria-label="${T('Gezeichnete Tastatur', 'Drawing of a keyboard')}">${block('main', 15, MAIN)}${block('nav', 3, NAV)}${block('num', 4, NUM)}</div></div><div class="untenz"><dl class="diag">${[['held', T('Gerade gedrückt', 'Pressed now')], ['combo', T('Meiste gleichzeitig', 'Most at once')], ['klemmt', T('Klemmt vielleicht', 'Possibly stuck')], ['prellt', T('Löst doppelt aus', 'Fires twice')], ['offen', T('Noch offen', 'Still to test')]].map(([k, l]) => `<dt>${l}</dt><dd data-${k}></dd>`).join('')}</dl><div class="fussz"><div class="acts"><button class="btn go" data-home>${T('Zur Startseite', 'Back to start')}</button><button class="btn" data-rest hidden>${T('Offene Tasten habe ich nicht', 'I don’t have the open keys')}</button><button class="btn" data-reset>${T('Zurücksetzen', 'Reset')}</button></div><p class="notes">${T('Fehlt eine Taste an deiner Tastatur, klick sie im Bild an, dann zählt sie nicht. Hast du Fn statt Win, klick auf Win. Fn selbst kann keine Website testen. Halte mehrere Tasten zugleich: Fehlt eine unter „Gerade gedrückt“, kann deine Tastatur diese Kombination nicht. Tasten wie Druck oder Windows behält das System manchmal für sich.', 'If your keyboard lacks a key, click it in the picture and it won’t count. If you have Fn instead of Win, click Win. No website can test Fn itself. Hold several keys together: if one is missing under “Pressed now”, your keyboard cannot do that combination. The system sometimes keeps keys like Print Screen or Windows for itself.')}</p></div></div>`;
      const q = k => $(`[data-${k}]`, ctx.el), caps = {}, balken = $('.stand i', ctx.el); ctx.el.querySelectorAll('.k').forEach(k => caps[k.dataset.c] = k);
      // held: Taste → seit wann. up: wann zuletzt losgelassen. prell: wie oft in unter 30 ms wieder ausgelöst, das schafft kein Finger
      let held = new Map(), seen = new Set(), up = {}, prell = {}, combo = [], ctrl = null, esc = 0, voll = false; const mac = /Mac|iPhone|iPad/.test(navigator.platform);
      const NAME = { ShiftLeft: T('Shift links', 'Left Shift'), ShiftRight: T('Shift rechts', 'Right Shift'), Backspace: T('Rücktaste', 'Backspace'), NumpadEnter: 'Num Enter' };
      const nenn = c => NAME[c] || (caps[c] ? (/^Numpad/.test(c) ? 'Num ' : '') + caps[c].firstChild.dataset.l : c), liste = l => l.map(nenn).join(', '), KLEMMT = 4000;
      // weg: Tasten, die diese Tastatur nicht hat. Wird eine davon doch gedrückt, kommt sie zurück.
      const weg = new Set(String(ctx.data.fehlt || '').split(',').filter(c => caps[c])), merk = () => { ctx.data.fehlt = [...weg].join(); ctx.save(); paint(); }, da = () => Object.keys(caps).filter(c => caps[c].offsetWidth && !weg.has(c));
      const zeile = (k, t, warn) => { const e = q(k); if (e.textContent !== t) e.textContent = t; e.classList.toggle('warn', !!warn); };
      const paint = () => {
        const lang = [...held].filter(([, t]) => now() - t >= KLEMMT), doppelt = Object.keys(prell);
        const vis = da(); q('n').textContent = `${vis.filter(c => seen.has(c)).length}/${vis.length}`; q('h').textContent = held.size; q('m').textContent = combo.length;
        balken.style.transform = `scaleX(${vis.length ? vis.filter(c => seen.has(c)).length / vis.length : 0})`;
        const offen = vis.filter(c => !seen.has(c)), keine = T('Nichts bemerkt', 'Nothing noticed');
        zeile('held', liste([...held.keys()]) || '–'); zeile('combo', combo.length > 1 ? liste(combo) : '–');
        zeile('klemmt', lang.map(([c, t]) => T(`${nenn(c)}, seit ${num((now() - t) / 1000)} s gedrückt`, `${nenn(c)}, down for ${num((now() - t) / 1000)} s`)).join('; ') || keine, lang.length);
        zeile('prellt', doppelt.map(c => `${nenn(c)} ${prell[c]}×`).join(', ') || keine, doppelt.length);
        zeile('offen', !offen.length ? T('Nichts, alle Tasten gehen', 'Nothing, all keys work') : offen.length > 12 ? T(`${offen.length} Tasten`, `${offen.length} keys`) : liste(offen));
        q('rest').hidden = !offen.length || !vis.some(c => seen.has(c));
        ctx.el.querySelectorAll('[data-form]').forEach((b, i) => b.setAttribute('aria-pressed', OHNE[i][1].length === weg.size && OHNE[i][1].every(c => weg.has(c))));
        for (const c in caps) { caps[c].classList.toggle('weg', weg.has(c)); caps[c].classList.toggle('on', held.has(c)); caps[c].classList.toggle('ok', seen.has(c)); caps[c].classList.toggle('lang', lang.some(x => x[0] === c)); }
      };
      const last = e => { const k = e.key === ' ' ? T('Leertaste', 'Space') : e.key === 'Dead' ? T('Akzent', 'Accent') : e.key; q('l').textContent = k; q('c').textContent = 'Code ' + e.code; };
      const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
      ctx.on(window, 'keydown', e => {
        eat(e); if (!e.code || e.code === 'Unidentified') return;
        // Sonst käme man ohne Maus nie wieder heraus: Esc 1,2 Sekunden halten führt zurück.
        if (e.code === 'Escape' && !e.repeat) { const mine = ++esc; ctx.after(() => { if (mine === esc && held.has('Escape')) CK.go(''); }, 1200); }
        // Wiederholung ohne Anschlag: die Taste hing schon, bevor diese Seite offen war. Strg links wiederholt sich auch bei gehaltenem AltGr.
        if (e.repeat) { if (!held.has(e.code) && e.code !== 'ControlLeft') { held.set(e.code, now()); seen.add(e.code); paint(); } return; }
        // Windows schickt bei AltGr zusätzlich ein künstliches Strg links, das zählt nicht.
        if (e.code === 'AltRight' && ctrl && e.timeStamp - ctrl.t < 3) { held.delete('ControlLeft'); if (!ctrl.seen) seen.delete('ControlLeft'); combo = ctrl.combo; }
        ctrl = e.code === 'ControlLeft' ? { t: e.timeStamp, seen: seen.has(e.code), combo } : null;
        if (e.timeStamp - up[e.code] < 30) prell[e.code] = (prell[e.code] || 0) + 1;
        const k = caps[e.code], z = e.key.toUpperCase(); if (k) {
          if (!seen.has(e.code) && k.offsetWidth) CK.fx.mitte(k, { n: 5, kraft: .5 });
          if (z.length === 1 && z !== ' ' && !/^Numpad/.test(e.code) && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && !e.getModifierState('CapsLock')) { // Beschriftung an die echte Belegung anpassen; stand sie schon woanders (Y und Z), tauschen die beiden
            const alt = k.firstChild.dataset.l, zwei = z !== alt && Object.keys(caps).find(c => !/^Numpad/.test(c) && caps[c].firstChild.dataset.l === z); for (const [x, t] of [[zwei && caps[zwei], alt], [k, z]]) if (x) x.firstChild.dataset.l = x.firstChild.dataset.s = t;
          }
        }
        held.set(e.code, now()); seen.add(e.code); if (weg.delete(e.code)) merk(); if (held.size > combo.length) combo = [...held.keys()]; last(e); ctx.sound('key'); paint();
        if (!voll && da().every(c => seen.has(c))) { voll = true; ctx.sound('win'); CK.fx.mitte($('.wrap', ctx.el), { n: 60, kraft: 2 }); }
        if (mac && e.code === 'CapsLock') ctx.after(() => { held.delete('CapsLock'); paint(); }, 200);
      }, true);
      ctx.on(window, 'keyup', e => {
        eat(e); if (e.code === 'Escape') esc++; if (e.code === 'PrintScreen' && !held.has(e.code)) { seen.add(e.code); last(e); } // meldet sich oft nur beim Loslassen
        up[e.code] = e.timeStamp; if (held.has(e.code) && q('c').textContent === 'Code ' + e.code) q('c').textContent += `, ${num(now() - held.get(e.code))} ms`;
        held.delete(e.code); if (/^Meta/.test(e.code)) held.clear(); // auf dem Mac fehlen sonst die anderen Loslass-Ereignisse
        paint();
      }, true);
      const none = () => { held.clear(); paint(); };
      ctx.on(window, 'blur', none); ctx.on(document, 'visibilitychange', none); ctx.on(window, 'resize', paint);
      ctx.on(q('home'), 'click', () => CK.go(''));
      ctx.el.querySelectorAll('[data-form]').forEach((b, i) => ctx.on(b, 'click', () => { weg.clear(); OHNE[i][1].forEach(c => weg.add(c)); merk(); }));
      ctx.on($('.kb', ctx.el), 'click', e => { const k = e.target.closest('.k'), c = k && k.dataset.c; if (!c) return; if (!weg.delete(c)) weg.add(c); merk(); });
      ctx.on(q('rest'), 'click', () => { da().forEach(c => { if (!seen.has(c)) weg.add(c); }); voll = true; merk(); ctx.sound('win'); CK.fx.mitte($('.wrap', ctx.el), { n: 60, kraft: 2 }); });
      ctx.on(q('reset'), 'click', () => { held.clear(); seen.clear(); up = {}; prell = {}; combo = []; voll = false; q('l').textContent = '–'; q('c').textContent = T('Letzte Taste', 'Last key'); paint(); });
      ctx.every(() => { if (held.size) paint(); }, 500); paint();
    }
  });
}
