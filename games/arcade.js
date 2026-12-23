/* Tippküste: Wortregen, Tipprennen, Alphabet-Sprint, Tastentest. Oben: CK.feel, gemeinsames Spielgefühl für arcade, klick, reflex, denken, fabrik. */
CK.feel = (() => {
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
    pop(ctx, el, s = 1.16) { if (!ctx.reduced && el.animate) el.animate([{ transform: `scale(${s})` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); },
    // Per Tastatur angesteuerter Knopf oder Link: dem gehört die Leertaste. Nach einem Mausklick auf eine Option gehört sie dem Spiel.
    knopf: (e, eigen) => e.target instanceof Element && e.target !== eigen && !!e.target.closest('button,a,summary') && !zeiger,
    // Kleine Bildschirme: Bühne ganz ins Bild holen
    zeig(ctx) { ctx.el.parentElement.scrollIntoView({ block: innerHeight < ctx.el.parentElement.offsetHeight + 80 ? 'start' : 'nearest', behavior: 'instant' }); },
    // Tab verlassen und zurück: fn(true) beim Gehen, fn(false) beim Wiederkommen
    // Tasten, die einem Dialog oder Eingabefeld außerhalb des Spiels gelten, gehören nicht dem Spiel
    fremd: (ctx, e) => !!document.querySelector('.modal') || (e.target instanceof Element && !ctx.el.contains(e.target) && !!e.target.closest('input,textarea,select')),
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

  /* ================= Wortregen: glühende Brocken über dem Strand ================= */
  CK.css(`
  .g-wortregen .hearts{display:flex;gap:3px;height:33px;align-items:center}
  .g-wortregen .hearts svg{width:31px;height:31px;fill:var(--good)}
  .g-wortregen .hearts svg .st{fill:var(--mute)}
  .g-wortregen .hearts svg.off{fill:var(--line);transform:rotate(68deg)}
  .g-wortregen .hud b.up{color:var(--acc)}
  .g-wortregen .sky{position:relative;flex:1 0 320px;overflow:hidden;cursor:text;background:linear-gradient(var(--sky1),var(--sky2) 82%)}
  .g-wortregen .sky>svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:100%;display:block}
  .g-wortregen .rot{position:absolute;inset:0;background:var(--lava);opacity:0;pointer-events:none}
  .g-wortregen .word{position:absolute;left:0;top:0;white-space:nowrap;font:600 21px/1 var(--mono);padding:13px 16px 14px;color:var(--bari);will-change:transform;z-index:1}
  .g-wortregen .word::before{content:"";position:absolute;z-index:-1;inset:0;border-radius:42% 58% 46% 54%/62% 48% 56% 44%;background:var(--bar);box-shadow:inset 0 -5px 0 var(--lava)}
  .g-wortregen .word:nth-child(even)::before{border-radius:58% 42% 52% 48%/48% 60% 42% 58%}
  .g-wortregen .word::after{content:"";position:absolute;z-index:-2;left:26%;right:26%;bottom:62%;height:44px;background:var(--lava);clip-path:polygon(0 100%,18% 20%,34% 62%,52% 0,68% 55%,84% 14%,100% 100%)}
  .g-wortregen .word i{font-style:normal;color:var(--bar);background:var(--lava);border-radius:4px;box-shadow:0 0 0 2px var(--lava)}
  .g-wortregen .word i:empty{display:none}
  .g-wortregen .word.lock{z-index:2}.g-wortregen .word.lock::before{box-shadow:inset 0 -5px 0 var(--lava),0 0 0 4px var(--lava)}
  .g-wortregen .pts{position:absolute;left:0;top:0;pointer-events:none;z-index:3}
  .g-wortregen .pts span{display:block;font:400 24px/1 var(--display);color:var(--bari);background:var(--bar);border-radius:11px;padding:5px 10px 7px;animation:wr-up .75s forwards}
  @keyframes wr-up{60%{opacity:1}to{transform:translateY(-46px);opacity:0}}
  .g-wortregen .ansage{position:absolute;left:12px;right:12px;top:55%;text-align:center;font-weight:600;font-size:18px;z-index:4;pointer-events:none}
  .g-wortregen .ansage span{display:inline-block;background:var(--bar);color:var(--bari);border-radius:16px;padding:9px 18px}
  @media(max-width:760px){.g-wortregen .hud{flex-wrap:nowrap;gap:8px 20px;padding:12px 16px}.g-wortregen .word{font-size:18px;padding:11px 13px 12px}}`);

  const PALM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M11 10c1.600 4 1.600 8 .6 12h3.200c.6-4.500 0-8.500-1.800-12z"/><path d="M12 9.500C10 5 5.500 4 2.500 7c3-.4 4.500.3 6 2C5 9 3 11.500 3.300 15c2-3 4.700-4 8.700-5 4 .2 6.500 1.600 8 4.700.8-3.300-1-6-4.500-6.500 1.700-1.300 3.500-1.700 6-1C19 3.500 14.500 4.500 12.700 8.300 12.700 5 11 2.800 8 2.300c2.500 2 3.500 4.200 4 7.200z"/></svg>';
  const STRAND = `<svg viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="730" cy="190" r="86" fill="var(--sun)"/><path d="M80 420l150-190q20-26 44-26h54q24 0 42 26l160 190z" fill="var(--rock2)"/><path d="M250 214q50 22 98 0l-10 40-18-14-14 60-20-52-16 24z" fill="var(--lava)"/><path d="M0 330q130-16 260 0t260 0 260 0 220 0v90H0z" fill="var(--sea)"/><path d="M0 352q130-14 260 0t260 0 260 0 220 0" fill="none" stroke="var(--sky2)" stroke-width="5" opacity=".55"/><path d="M0 386q250-34 520-16t480-14v64H0z" fill="var(--sun)"/><path d="M880 372c14-60 8-108-14-150l16-6c30 48 34 100 22 156z" fill="var(--rock)"/><path d="M872 222c-24-40-68-46-98-16 34-6 52 2 66 18-38-4-60 20-58 56 22-32 52-44 90-50 44-2 72 14 88 46 12-36-8-66-46-74 20-10 40-12 66-4-26-36-76-32-98 6-2-34-20-56-52-62 24 24 36 46 42 80z" fill="var(--rock)"/></svg>`;
  // gap = Sekunden zwischen zwei Wörtern, fall = Sekunden vom oberen zum unteren Rand, len = Wortlänge
  const RAIN = { leicht: { gap: 2.5, fall: 13, len: [2, 6] }, mittel: { gap: 1.9, fall: 10, len: [3, 8] }, schwer: { gap: 1.45, fall: 7.5, len: [4, 12] } };
  CK.game({
    id: 'wortregen', key: 'W', name: T('Wortregen', 'Word Rain'), group: 'type', tags: ['words'], desc: T('Zertipp die Lavabrocken', 'Type the rocks apart'), scoreLabel: T('Punkte', 'Points'),
    how: T('Der Vulkan spuckt Wörter. Tipp sie weg, bevor sie am Strand einschlagen. Mit der Rücktaste lässt du ein angefangenes Wort los. Fehlerfreie Wörter erhöhen den Multiplikator.', 'The volcano spits out words. Type them away before they hit the beach. Backspace lets go of a word you started. Words without mistakes raise the multiplier.'),
    icon: '<path d="M6 25c2-6 14-8 20-3 5 5 1 12-8 13S4 31 6 25zM10 17l1-9 5 7 4-11 3 12M31 31c3-4 10-4 12 0s-2 8-7 7-7-4-5-7zM34 25l1-6 3 5 3-6 1 8"/>',
    opts: [feel.stufe(), LANG],
    variant: o => `${o.sprache}-${o.stufe === 'mittel' ? 'normal' : o.stufe}`, // alte Schlüssel: de-normal, en-schwer …
    better: 'high', par: v => v.endsWith('leicht') ? 10000 : v.endsWith('schwer') ? 3000 : 6000, format: v => num(v),
    mount(ctx) {
      const R = RAIN[ctx.opts.stufe], pool = CK.words[ctx.opts.sprache].filter(w => w.length >= R.len[0] && w.length <= R.len[1]);
      ctx.el.innerHTML = `<div class="hud"><div><b data-p>0</b>${T('Punkte', 'Points')}</div><div><b data-m>×1</b>${T('Multiplikator', 'Multiplier')}</div><div><div class="hearts" role="img">${PALM.repeat(3)}</div>${T('Palmen', 'Palms')}</div></div><div class="sky">${STRAND}<div class="rot"></div><div class="ansage"><span></span></div></div>`;
      const sky = $('.sky', ctx.el), hint = $('.ansage', ctx.el), hintT = hint.firstElementChild, P = $('[data-p]', ctx.el), M = $('[data-m]', ctx.el), hearts = $('.hearts', ctx.el), rot = $('.rot', ctx.el);
      const say = t => { hintT.textContent = t; hint.hidden = !t; };
      let words = [], lock = null, live = false, over = false, paused = false, t = 0, next = 0, lives = 3, pts = 0, combo = 0, bestCombo = 0, done = 0, ok = 0, bad = 0, W = sky.clientWidth, H = sky.clientHeight, last = '', lost = '';
      const mult = () => Math.min(5, 1 + Math.floor(combo / 4));
      const showLives = () => { [...hearts.children].forEach((s, i) => s.classList.toggle('off', i >= lives)); hearts.setAttribute('aria-label', T(`${lives} von 3 Palmen stehen noch`, `${lives} of 3 palms left`)); };
      const X = w => w.x * Math.max(0, W - w.w), Y = w => w.p * (H - w.h);
      const place = w => { w.el.style.transform = `translate(${X(w)}px,${Y(w)}px)`; };
      const size = () => { W = sky.clientWidth; H = sky.clientHeight; for (const w of words) { w.w = w.el.offsetWidth; w.h = w.el.offsetHeight; place(w); } };
      const at = w => { const r = sky.getBoundingClientRect(); return { x: r.left + X(w) + w.w / 2, y: r.top + Math.max(0, Y(w)) + w.h / 2 }; };
      const spawn = (p = -.1) => {
        const used = new Set(words.map(w => w.t[0])); let c, i = 0;
        do c = low(pick(pool)); while ((used.has(c[0]) || c === last) && ++i < 200);
        last = c; const w = { t: c, n: 0, p, x: 0, el: h('<div class="word"><i></i><span></span></div>') }; w.el.lastChild.textContent = c; sky.append(w.el); w.w = w.el.offsetWidth; w.h = w.el.offsetHeight;
        // Platz suchen, der möglichst weit von den zuletzt erschienenen Wörtern weg ist
        const near = words.slice(-2); let top = -1;
        for (let k = 0; k < 12; k++) { const x = rand(), mid = x * (W - w.w) + w.w / 2, d = near.length ? Math.min(...near.map(o => Math.abs(o.x * (W - o.w) + o.w / 2 - mid))) : 1; if (d > top) { top = d; w.x = x; } }
        words.push(w); place(w);
      };
      const paint = w => { w.el.firstChild.textContent = w.t.slice(0, w.n); w.el.lastChild.textContent = w.t.slice(w.n); w.el.classList.toggle('lock', w === lock); };
      let shown = 1; const paintMult = () => { const m = mult(); if (m === shown) return; M.textContent = '×' + m; M.classList.toggle('up', m > 1); if (m > shown) { feel.pop(ctx, M, 1.5); feel.burst(M, { n: 10 }); } shown = m; };
      const free = () => { const w = lock; lock = null; if (w) { w.n = 0; paint(w); } };
      const drop = w => { words.splice(words.indexOf(w), 1); w.el.remove(); if (lock === w) lock = null; };
      const end = () => { over = true; const s = t; feel.erupt(.45); ctx.finish({ score: pts, facts: [[T('Wörter', 'Words'), done], [T('Beste Serie', 'Best streak'), bestCombo], [T('Genauigkeit', 'Accuracy'), ok + bad ? num(ok / (ok + bad) * 100) + ' %' : '–'], [T('Tempo', 'Speed'), num(s ? ok / 5 / (s / 60) : 0) + ' WPM'], [T('Überlebt', 'Survived'), num(s) + ' s']] }); };

      const loop = dt => {
        if (paused) return; dt /= 1000; t += dt; const k = 1 + t / 70; W = sky.clientWidth; H = sky.clientHeight;
        next -= dt * k; if (next <= 0 || !words.length) { spawn(); next = R.gap; }
        const v = dt / R.fall * Math.pow(k, .7);
        for (const w of [...words]) {
          w.p += v; if (w.p < 1) { place(w); continue; }
          feel.burst(at(w), { n: 26, power: 1.2 }); if (w === lock) lost = w.t.slice(w.n); // den Rest darf man noch austippen, ohne dass er als Fehler zählt
          drop(w); lives--; combo = 0; paintMult(); showLives(); ctx.sound('erupt', .1); feel.shake(sky, .5); if (!ctx.reduced) rot.animate([{ opacity: .45 }, { opacity: 0 }], 320);
          if (lives <= 0) { end(); return false; }
        }
      };
      const char = c => {
        if (over || paused || c === ' ') return; c = low(c);
        if (lost) { const treu = c === lost[0]; lost = treu ? lost.slice(1) : ''; if (treu) return; }
        if (!lock) { lock = words.filter(w => w.t[0] === c).sort((a, b) => b.p - a.p)[0] || null; if (lock) lock.bad = false; }
        if (!live) { if (!lock) return; live = true; next = R.gap; say(''); ctx.start(); ctx.frame(loop); }
        if (!lock || lock.t[lock.n] !== c) { bad++; combo = 0; if (lock) { lock.bad = true; feel.shake(lock.el.firstChild, .2); } paintMult(); ctx.sound('error'); return; }
        const w = lock; w.n++; ok++; paint(w); ctx.sound('key'); if (w.n < w.t.length) return;
        const got = w.t.length * 10 * mult(); pts += got; P.textContent = num(pts); done++; combo = w.bad ? 0 : combo + 1; bestCombo = Math.max(bestCombo, combo); ctx.sound('combo', combo || 1); feel.burst(at(w), { n: 12 + mult() * 5 });
        const x = X(w), y = Y(w); drop(w); paintMult();
        if (!ctx.reduced) { const f = h(`<div class="pts" style="transform:translate(${Math.min(x, W - 80)}px,${Math.max(46, y)}px)"><span>+${got}</span></div>`); sky.append(f); f.firstChild.onanimationend = () => f.remove(); }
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

  /* ================= Tipprennen: Auslegerboote in der Lagune ================= */
  CK.css(`
  .g-rennen .track{position:relative;padding:18px 18px 4px;display:grid;gap:7px}
  .g-rennen .lane{display:grid;grid-template-columns:86px minmax(0,1fr);gap:12px;align-items:center}
  .g-rennen .who{font-size:14px;line-height:1.2;color:var(--mute)}.g-rennen .who b{display:block;font-weight:700;font-size:16px;color:var(--ink)}
  .g-rennen .road{position:relative;height:54px;border-radius:16px;background:color-mix(in srgb,var(--sea),var(--deep) 58%);overflow:hidden}
  .g-rennen .road>svg.see{position:absolute;inset:0;width:100%;height:100%}
  .g-rennen .see path{fill:none;stroke:var(--sea);stroke-width:4;stroke-linecap:round}
  .g-rennen .road::after{content:"";position:absolute;right:28px;top:0;bottom:0;width:12px;background:repeating-conic-gradient(var(--bari) 0 25%,var(--bar) 0 50%) 0 0/12px 12px}
  .g-rennen .me .road{background:color-mix(in srgb,var(--sea),var(--deep) 22%)}.g-rennen .me .see path{stroke:color-mix(in srgb,var(--sea),#fff 34%)}
  .g-rennen .place{position:absolute;right:3px;top:0;bottom:0;width:22px;display:grid;place-items:center;font:400 16px var(--display)}
  .g-rennen .car{--k:var(--c2);--i:var(--c2i);position:absolute;left:3px;top:2px;width:70px;height:50px;z-index:1;overflow:visible}
  .g-rennen .car .segel{fill:var(--k)}.g-rennen .car .mast{stroke:var(--bari);stroke-width:3;stroke-linecap:round}.g-rennen .car .rumpf{fill:var(--bar)}.g-rennen .car .rand{fill:var(--k)}
  .g-rennen .car text{font:700 14px var(--ui);fill:var(--i);text-anchor:middle}
  .g-rennen .car .welle{fill:none;stroke:var(--bari);stroke-width:3;stroke-linecap:round;opacity:0}
  .g-rennen .b1 .car{--k:var(--c1);--i:var(--c1i)}.g-rennen .b2 .car{--k:var(--mind);--i:var(--mindi)}.g-rennen .me .car{--k:var(--acc);--i:var(--acci)}
  .g-rennen .ghost .car .segel{fill:none;stroke:var(--bari);stroke-width:2;stroke-dasharray:4 3}.g-rennen .ghost .car .rumpf,.g-rennen .ghost .car .rand{fill:var(--bari);opacity:.45}.g-rennen .ghost .car .eye{fill:var(--bari)}
  .g-rennen .gate{position:absolute;inset:0 0 0 110px;display:grid;place-items:center;z-index:3;pointer-events:none}
  .g-rennen .gate .btn{pointer-events:auto}
  .g-rennen .count{width:124px;height:124px;border-radius:48% 52% 54% 46%/56% 48% 52% 44%;background:var(--acc);color:var(--acci);display:grid;place-items:center;font:400 68px/1 var(--display);box-shadow:0 0 0 7px var(--case)}
  .g-rennen .text{margin:auto 0;padding:14px 24px 20px;cursor:text}
  .g-rennen .text p{font:500 25px/1.6 var(--mono);color:var(--mute);max-width:1000px;overflow:hidden;position:relative;white-space:pre-wrap;overflow-wrap:break-word}
  .g-rennen .ok{color:var(--ink)}.g-rennen .no{background:var(--err);color:var(--bg);border-radius:3px}
  .g-rennen .cur{box-shadow:-3px 0 0 var(--acc);color:var(--ink)}
  .g-rennen .msg{min-height:26px;margin-top:8px;font-size:16px;color:var(--mute)}.g-rennen .msg.warn{color:var(--err);font-weight:600}
  @media(max-width:760px){
  .g-rennen .track{padding:12px 12px 4px;gap:5px}.g-rennen .lane{grid-template-columns:62px minmax(0,1fr);gap:8px}
  .g-rennen .who{font-size:13px}.g-rennen .who b{font-size:14px;line-height:1.1}
  .g-rennen .road{height:40px;border-radius:13px}.g-rennen .car{width:50px;height:36px}.g-rennen .car text{font-size:17px}
  .g-rennen .text{padding:10px 14px 12px}.g-rennen .text p{font-size:19px;max-height:91px}}`);

  const boot = (name, ghost) => `<svg class="car" viewBox="0 0 70 50" aria-hidden="true"><path class="welle" d="M-2 44q-6-5-12 0M-2 37q-9-6-17 0"/><path class="mast" d="M35 1v35"/><path class="segel" d="M35 3Q5 11 6 31h58Q63 11 35 3z"/>${ghost ? '<circle class="eye" cx="22" cy="22" r="3.500"/><circle class="eye" cx="46" cy="22" r="3.500"/>' : `<text x="35" y="28">${name}</text>`}<path class="rumpf" d="M2 34h66q-3 13-15 13H16Q5 47 2 34z"/><path class="rand" d="M2 34h66l-1 4H3z"/></svg>`;
  const RIVALS = { leicht: [16, 24, 32], mittel: [34, 44, 54], schwer: [58, 72, 88] };
  CK.game({
    id: 'rennen', key: 'R', name: T('Tipprennen', 'Type Race'), group: 'type', tags: ['words'], desc: T('Regatta in der Lagune', 'Regatta in the lagoon'), scoreLabel: T('Wörter pro Minute', 'Words per minute'),
    how: T('Tipp den Text schneller ab als deine Gegner, dann segelst du als Erster ins Ziel. Fehler musst du mit der Rücktaste korrigieren. Ab der zweiten Runde segelt deine Bestzeit als Geist mit.', 'Type the text faster than your rivals to sail home first. Fix mistakes with backspace. From the second round on, your best run sails along as a ghost.'),
    icon: '<path d="M22 6Q6 13 7 28h15zM27 8q12 7 13 20H27zM4 33h40q-2 9-11 9H15Q6 42 4 33z"/>',
    opts: [feel.stufe(), LANG],
    better: 'high', par: v => v.startsWith('leicht') ? 40 : v.startsWith('schwer') ? 75 : 60, format: v => num(v, 1) + ' WPM',
    mount(ctx) {
      const key = `${ctx.opts.stufe}-${ctx.opts.sprache}`, ghost = ctx.data[key], text = pick(CK.quotes[ctx.opts.sprache].filter(q => q.length >= 60)), L = text.length;
      const names = shuffle(['Alt', 'Tab', 'Esc']), racers = shuffle(RIVALS[ctx.opts.stufe]).map((w, i) => ({ name: names[i], cls: 'b' + i, wpm: w * (.93 + rand() * .14), wob: rand() * 6.3 }));
      const me = { name: T('Du', 'You'), cls: 'me', p: 0 }; racers.splice(1, 0, me);
      if (ghost && ghost.w > 0 && Array.isArray(ghost.s)) racers.push({ name: T('Geist', 'Ghost'), cls: 'ghost', wpm: ghost.w, s: ghost.s });
      const see = '<svg class="see" aria-hidden="true"><pattern id="wellen" width="64" height="27" patternUnits="userSpaceOnUse"><path d="M6 9q8-7 16 0M38 22q8-7 16 0"/></pattern><rect width="100%" height="100%" fill="url(#wellen)"/></svg>';
      ctx.el.innerHTML = `<div class="track">${racers.map(r => `<div class="lane ${r.cls}"><div class="who"><b>${r.name}</b><span>${r === me ? '0' : num(r.wpm)} WPM</span></div><div class="road">${see}${boot(r.name, r.cls === 'ghost')}<div class="place"></div></div></div>`).join('')}<div class="gate"><button class="btn go big">Start</button></div></div><div class="text"><p><span class="ok"></span><span class="no"></span><span class="cur"></span><span class="rest"></span></p><div class="msg"></div></div>`;
      const lanes = [...ctx.el.querySelectorAll('.lane')]; racers.forEach((r, i) => { const l = lanes[i]; r.road = $('.road', l); r.car = $('.car', l); r.wake = $('.welle', l); r.pl = $('.place', l); r.sp = $('.who span', l); r.T = r === me ? Infinity : L / 5 / r.wpm * 60000; });
      const gate = $('.gate', ctx.el), par = $('.text p', ctx.el), [okE, noE, curE, restE] = par.children, msg = $('.msg', ctx.el);
      const READY = touch ? T('Tippe auf Start.', 'Tap Start.') : T('Start mit Enter oder Leertaste.', 'Start with Enter or space.');
      let phase = 0, t0 = 0, pos = 0, wrong = 0, hits = 0, slips = 0, run = 0, away = false; const splits = [];
      const say = (t, w) => { msg.textContent = t; msg.classList.toggle('warn', !!w); };
      const info = () => away && phase ? say(touch ? T('Tippe auf den Text, um weiterzuschreiben.', 'Tap the text to keep typing.') : T('Klick auf den Text, um weiterzuschreiben.', 'Click the text to keep typing.'), 1) : wrong ? say(T('Tippfehler: mit der Rücktaste löschen.', 'Typo: delete it with backspace.'), 1) : say(phase ? '' : READY);
      const paint = () => {
        okE.textContent = text.slice(0, pos); noE.textContent = text.slice(pos, pos + wrong); curE.textContent = text.slice(pos + wrong, pos + wrong + 1); restE.textContent = text.slice(pos + wrong + 1);
        const c = curE.textContent ? curE : noE, line = c.offsetHeight || 30; par.scrollTop = Math.max(0, c.offsetTop - line * 1.3); info();
      };
      const size = () => racers.forEach(r => r.len = r.road.clientWidth - 40 - (r.car.clientWidth || r.car.getBoundingClientRect().width) - 3);
      const move = r => { const x = r.p * r.len, fahrt = x - (r.x || 0); r.x = x; r.car.style.transform = `translateX(${x}px)${ctx.reduced ? '' : ` rotate(${(Math.sin(x / 13) * 3).toFixed(2)}deg)`}`; if (!ctx.reduced) r.wake.style.opacity = fahrt > .05 ? .8 : 0; };
      const at = (r, e) => {
        const f = Math.min(1, e / r.T); if (f >= 1) return 1;
        if (r.s) { const n = r.s.length; let i = 0; while (i < n && r.s[i] < f) i++; const a = i ? r.s[i - 1] : 0, b = i < n ? r.s[i] : 1; return (i + (b > a ? (f - a) / (b - a) : 0)) / (n + 1); }
        return Math.max(0, f + Math.sin(f * 14 + r.wob) * .02 * Math.sin(f * Math.PI));
      };
      const rivals = racers.filter(r => r.cls[0] === 'b');
      const loop = () => {
        const e = now() - t0; for (const r of racers) { if (r !== me) { r.p = at(r, e); if (r.p >= 1 && !r.done) { r.done = 1; if (!r.s) r.pl.textContent = rivals.filter(q => q.done).length + '.'; } } move(r); }
        me.sp.textContent = `${e > 1500 ? num(pos / 5 / (e / 60000)) : 0} WPM`;
      };
      const end = () => {
        const uhrT = now() - t0, wpm = L / 5 / (uhrT / 60000), front = rivals.filter(r => r.T <= uhrT).length, fast = rivals.reduce((a, b) => a.T < b.T ? a : b), gap = (fast.T - uhrT) / 1000; phase = 3;
        const facts = [[T('Platz', 'Place'), T(`${front + 1} von 4`, `${front + 1} of 4`)], [T('Zeit', 'Time'), num(uhrT / 1000, 1) + ' s'], [T('Genauigkeit', 'Accuracy'), num(hits / (hits + slips) * 100) + ' %'], [T('Tippfehler', 'Typos'), slips]];
        if (ghost && ghost.w > 0) { const d = (L / 5 / ghost.w * 60000 - uhrT) / 1000; facts.push([T('Gegen den Geist', 'Against the ghost'), `${d < 0 ? '+' : '−'}${num(Math.abs(d), 1)} s`]); }
        if (!ghost || !(wpm <= ghost.w)) ctx.data[key] = { w: wpm, s: splits.map(s => s / uhrT) };
        if (!front) { feel.burst(me.car, { n: 40, power: 1.3 }); feel.erupt(.6); }
        ctx.finish({ score: wpm, facts, note: front ? T(`${fast.name} war mit ${num(fast.wpm)} WPM am schnellsten, ${num(-gap, 1)} s vor dir.`, `${fast.name} was fastest at ${num(fast.wpm)} WPM, ${num(-gap, 1)} s ahead of you.`) : T(`Gewonnen, ${num(gap, 1)} s vor ${fast.name}.`, `You won, ${num(gap, 1)} s ahead of ${fast.name}.`) });
      };
      const char = c => {
        if (phase === 0) { if (c === ' ') go(); return; } if (phase !== 2) return;
        if (c === '’' || c === '´') c = "'";
        if (!wrong && c === text[pos]) {
          pos++; hits++; run++; me.p = pos / L; while (splits.length < 19 && pos / L >= (splits.length + 1) / 20) splits.push(now() - t0); ctx.sound('key'); if (pos === L) return end();
          if (c === ' ' && run > 12) { ctx.sound('combo', Math.min(15, run / 8)); feel.burst({ x: me.car.getBoundingClientRect().left + 6, y: me.car.getBoundingClientRect().bottom - 8 }, { n: 7, color: feel.color(me.road, '--bari'), power: .5 }); }
        } else { run = 0; if (!wrong) { slips++; feel.shake(me.road, .25); } if (wrong < 8 && pos + wrong < L) wrong++; ctx.sound('error'); }
        paint();
      };
      const back = () => { if (phase !== 2) return; if (wrong) wrong--; else if (pos) { pos--; me.p = pos / L; } paint(); };
      const backWord = () => { if (phase !== 2) return; if (wrong) wrong = 0; else { while (pos && text[pos - 1] === ' ') pos--; while (pos && text[pos - 1] !== ' ') pos--; me.p = pos / L; } paint(); };
      const go = () => {
        if (phase) return; phase = 1; ctx.start(); gate.innerHTML = '<div class="count" aria-live="assertive">3</div>'; ctx.sound('count'); ty.focus(); info();
        [2, 1].forEach((n, i) => ctx.after(() => { gate.firstChild.textContent = n; feel.pop(ctx, gate.firstChild, 1.3); ctx.sound('count'); }, 800 * (i + 1)));
        ctx.after(() => { gate.replaceChildren(); phase = 2; t0 = now(); ctx.sound('go'); ctx.frame(loop); }, 2400);
      };
      const ty = ctx.typer({ char, back, backWord, enter: go, blur: b => { away = b; info(); } }); noRepeat(ctx, ty.input);
      ctx.on($('.btn', gate), 'click', go); ctx.on(window, 'resize', () => { size(); racers.forEach(move); paint(); });
      phone(ctx, ty.input, () => { });
      racers.forEach(r => r.p = 0); size(); paint();
    }
  });

  /* ================= Alphabet-Sprint: die Flut holt die Kiesel ================= */
  CK.css(`
  .g-alphabet .center{padding:8px 18px 24px;gap:24px;cursor:text}
  .g-alphabet .now{display:flex;align-items:center;justify-content:center;gap:clamp(8px,2vw,18px)}
  .g-alphabet .big{width:clamp(116px,18vw,164px);aspect-ratio:1;border-radius:46% 54% 52% 48%/54% 48% 52% 46%;display:grid;place-items:center;background:var(--zone);color:var(--zonei);font:400 clamp(62px,10vw,88px)/1 var(--display);box-shadow:0 11px 0 color-mix(in srgb,var(--zone),#1a0410 45%);margin-bottom:11px}
  .g-alphabet .big.bad{background:var(--err);color:var(--bg);box-shadow:0 3px 0 color-mix(in srgb,var(--err),#1a0410 45%);transform:translateY(8px)}
  .g-alphabet .soon{width:48px;font:400 32px/1 var(--display);color:var(--mute);text-align:center}
  .g-alphabet .soon.weit{display:flex;gap:16px;width:auto;min-width:48px}.g-alphabet .soon.weit i{font-style:normal;opacity:.75}
  .g-alphabet .steine{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:9px 7px;width:100%;max-width:800px}
  .g-alphabet .steine i{font-style:normal;font-weight:700;font-size:19px;height:46px;border-radius:44% 56% 50% 50%/56% 46% 54% 44%;display:grid;place-items:center;background:var(--c1);color:var(--c1i);box-shadow:0 5px 0 color-mix(in srgb,var(--c1),#1a0410 36%)}
  .g-alphabet .steine i:nth-child(3n){border-radius:54% 46% 46% 54%/46% 56% 44% 54%}
  .g-alphabet .steine i.done{background:color-mix(in srgb,var(--zone),var(--deep) 62%);color:var(--ink);box-shadow:none;transform:translateY(4px)}
  .g-alphabet .steine i.at{background:var(--zone);color:var(--zonei);box-shadow:0 5px 0 color-mix(in srgb,var(--zone),#1a0410 45%)}
  .g-alphabet .blind .steine i:not(.done){color:transparent}
  .g-alphabet .rat{min-height:26px}
  @media(max-width:760px){.g-alphabet .hud{gap:8px 22px;padding:12px 16px}.g-alphabet .center{gap:14px}.g-alphabet .steine{grid-template-columns:repeat(9,minmax(0,1fr));gap:7px 4px}.g-alphabet .steine i{height:34px;font-size:16px}}`);

  const AZ = [...'abcdefghijklmnopqrstuvwxyz'], ORDER = { vor: 5, rueck: 9, zufall: 14 };
  CK.game({
    id: 'alphabet', key: 'A', name: T('Alphabet-Sprint', 'Alphabet Sprint'), group: 'type', quick: true, tags: ['letters'], desc: T('Von A bis Z', 'From A to Z'), scoreLabel: T('Zeit für 26 Buchstaben', 'Time for 26 letters'),
    how: T('Tipp alle 26 Buchstaben in der gezeigten Reihenfolge. Die Uhr startet mit dem ersten richtigen Buchstaben. Leicht zeigt drei Buchstaben voraus, Schwer nur den aktuellen, und jeder Fehler wirft dich einen zurück.', 'Type all 26 letters in the order shown. The clock starts with the first correct letter. Easy shows three letters ahead, Hard only the current one, and every mistake sends you back one.'),
    icon: '<path d="M4 34L12 12l8 22M7 27h10M30 12h14L30 34h14M21 6h6M24 3l3 3-3 3"/><path d="M4 42h40"/>',
    opts: [feel.stufe(), { id: 'modus', label: T('Reihenfolge', 'Order'), values: [['vor', T('Vorwärts', 'Forward')], ['rueck', T('Rückwärts', 'Backward')], ['zufall', T('Zufällig', 'Random')]], def: 'vor' }],
    variant: o => feel.key(o.modus, o.stufe),
    better: 'low', par: v => ORDER[v.split('-')[0]] * { leicht: 1, mittel: 1, schwer: v.startsWith('zufall') ? 1.5 : 1.1 }[feel.hard(v)], format: v => num(v, 2) + ' s',
    mount(ctx) {
      const list = ctx.opts.modus === 'vor' ? AZ : ctx.opts.modus === 'rueck' ? [...AZ].reverse() : shuffle(AZ), S = ctx.opts.stufe, vorschau = { leicht: 3, mittel: 1, schwer: 0 }[S];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(0, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-n>0/26</b>${T('Buchstaben', 'Letters')}</div><div><b data-e>0</b>${T('Fehler', 'Mistakes')}</div></div><div class="center${S === 'schwer' ? ' blind' : ''}"><div class="now"><div class="soon"></div><div class="big"></div><div class="soon${S === 'leicht' ? ' weit' : ''}"></div></div><div class="steine">${list.map(c => `<i>${c.toUpperCase()}</i>`).join('')}</div><p class="mute rat"></p></div>`;
      const uhrT = $('[data-t]', ctx.el), N = $('[data-n]', ctx.el), E = $('[data-e]', ctx.el), big = $('.big', ctx.el), [prev, next] = ctx.el.querySelectorAll('.soon'), caps = [...$('.steine', ctx.el).children], tip = $('.rat', ctx.el);
      let i = 0, bad = 0, t0 = 0, away = false; const times = [], up = k => (list[k] || '').toUpperCase();
      const info = () => tip.textContent = away ? (touch ? T('Tippe hier, um weiterzuschreiben.', 'Tap here to keep typing.') : T('Klick hier, um weiterzuschreiben.', 'Click here to keep typing.')) : t0 ? '' : touch ? T(`Tippe hier und schreib ${up(0)}.`, `Tap here and type ${up(0)}.`) : T(`Drück ${up(0)}, um zu starten.`, `Press ${up(0)} to start.`);
      const paint = () => { big.textContent = up(i); prev.textContent = up(i - 1); if (S === 'leicht') next.innerHTML = [1, 2, 3].map(k => `<i>${up(i + k)}</i>`).join(''); else next.textContent = vorschau ? up(i + 1) : ''; N.textContent = `${i}/26`; caps.forEach((c, k) => { c.className = k < i ? 'done' : k === i ? 'at' : ''; }); };
      const end = () => {
        const s = times[25] / 1000, gaps = times.slice(1).map((t, k) => ({ d: t - times[k], n: `${up(k)} → ${up(k + 1)}` })), slow = gaps.reduce((a, b) => b.d > a.d ? b : a), fast = gaps.reduce((a, b) => b.d < a.d ? b : a);
        feel.burst(big, { n: 40, power: 1.3 });
        ctx.finish({ score: s, facts: [[T('Fehler', 'Mistakes'), bad], [T('Tasten pro Sekunde', 'Keys per second'), num(25 / s, 1)], [T(`Langsamster Übergang, ${num(slow.d)} ms`, `Slowest step, ${num(slow.d)} ms`), slow.n], [T(`Schnellster Übergang, ${num(fast.d)} ms`, `Fastest step, ${num(fast.d)} ms`), fast.n]] });
      };
      const char = c => {
        if (i > 25) return;
        if (low(c) !== list[i]) {
          if (!t0) return; bad++; E.textContent = bad; ctx.sound('error'); big.classList.add('bad'); ctx.after(() => big.classList.remove('bad'), 160);
          if (S === 'schwer' && i > 1) { i--; times.pop(); paint(); } return;
        }
        const t = now(); if (!t0) { t0 = t; ctx.start(); info(); ctx.frame(() => { const s = num((now() - t0) / 1000, 1); if (uhrT.textContent !== s) uhrT.textContent = s; }); }
        times.push(t - t0); feel.burst(caps[i], { n: 6, color: feel.color(big, '--zone'), power: .6 }); i++; big.classList.remove('bad'); if (i === 26) return end(); ctx.sound('key'); if (i % 2 === 0) ctx.sound('combo', i / 2); paint(); feel.pop(ctx, big, 1.08);
      };
      const ty = ctx.typer({ char, blur: b => { away = b; info(); } }); noRepeat(ctx, ty.input);
      phone(ctx, ty.input, () => { }); paint(); info();
    }
  });

  /* ================= Tastentest: jede Taste glüht einmal auf ================= */
  CK.css(`
  .g-tastentest .hud{align-items:flex-start}.g-tastentest .hud .lastk b{overflow-wrap:anywhere}
  .g-tastentest .kb{--u:calc((100cqw - 20px)/15);display:flex;flex-wrap:wrap;gap:calc(var(--u)*.35);justify-content:center;background:var(--deep);border-radius:20px;padding:10px}
  .g-tastentest .wrap{container-type:inline-size;margin:4px 16px 0}
  .g-tastentest .blk{position:relative;flex:none;height:calc(var(--u)*6.25)}
  .g-tastentest .k{position:absolute;padding:1.5px}
  .g-tastentest .k i{font-style:normal;display:flex;align-items:center;justify-content:center;height:100%;border-radius:clamp(4px,.7cqw,8px);background:var(--c3);color:var(--c3i);font-weight:600;font-size:14px;line-height:1;white-space:nowrap;overflow:hidden;padding-bottom:3px;box-shadow:inset 0 -4px 0 color-mix(in srgb,var(--c3),#1a0410 42%)}
  .g-tastentest .k.ok i{background:var(--zone);color:var(--zonei);box-shadow:inset 0 -4px 0 color-mix(in srgb,var(--zone),#1a0410 30%)}
  .g-tastentest .k.on i{background:var(--acc);color:var(--acci);box-shadow:none;padding:0;transform:translateY(2px)}
  .g-tastentest .ent i{clip-path:polygon(0 0,100% 0,100% 100%,16.7% 100%,16.7% 50%,0 50%)}
  .g-tastentest .k i::after{content:attr(data-l)}
  .g-tastentest .ent i::after{padding-left:17%}
  .g-tastentest .acts{padding:16px}.g-tastentest .notes{padding:0 16px 18px;font-size:14px;color:var(--mute);max-width:80ch}
  .g-tastentest .need{margin:4px 16px 12px;padding:10px 14px;border-radius:12px;background:var(--c1);color:var(--c1i);font-weight:500}
  .g-tastentest .num{display:none}
  @container(min-width:700px){.g-tastentest .kb{--u:calc((100cqw - 20px)/18.35);flex-wrap:nowrap}.g-tastentest .k i{font-size:13px}.g-tastentest .nav .k i::after{content:attr(data-s)}}
  @container(min-width:960px){.g-tastentest .kb{--u:calc((100cqw - 20px)/22.7)}.g-tastentest .num{display:block}.g-tastentest .k i{font-size:15px}.g-tastentest .nav .k i{font-size:13px}.g-tastentest .nav .k i::after{content:attr(data-l)}}
  @container(max-width:699px){.g-tastentest .k{padding:1px}.g-tastentest .k i{font-size:13px;padding-bottom:2px;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--c3),#1a0410 42%)}.g-tastentest .k i::after{content:attr(data-s)}.g-tastentest .blk{height:calc(var(--u)*7.2)}.g-tastentest .nav{--u:46px;height:200px;margin-top:8px}.g-tastentest .nav .k i::after{content:attr(data-l)}}
  @media(max-width:760px){.g-tastentest .hud{gap:8px 18px;padding:12px 16px}.g-tastentest .hud b{font-size:22px}}`);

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
    how: T('Drück jede Taste einmal. Getestete Tasten bleiben markiert. Auch Tab und Esc werden hier getestet. Zurück kommst du über den Knopf oder wenn du Esc gedrückt hältst.', 'Press every key once. Tested keys stay marked. Tab and Esc are tested here too. Use the button or hold Esc to go back.'),
    icon: '<rect x="3" y="12" width="42" height="26" rx="4"/><path d="M10 20h2M18 20h2M26 20h2M10 31h2M18 31h12M36 31h2M33 21l3 3 6-7"/>',
    better: 'high',
    mount(ctx) {
      const foot = $('.foot'); if (foot) foot.hidden = true;
      ctx.el.innerHTML = `<div class="hud"><div><b data-n></b>${T('getestet', 'tested')}</div><div><b data-h>0</b>${T('gehalten', 'held')}</div><div><b data-m>0</b>${T('max. gleichzeitig', 'max at once')}</div><div class="lastk"><b data-l>–</b><span data-c>${T('Letzte Taste', 'Last key')}</span></div></div>${touch ? `<p class="need">${T('Dafür brauchst du eine echte Tastatur, zum Beispiel per Bluetooth oder USB.', 'You need a real keyboard for this, for example over Bluetooth or USB.')}</p>` : ''}<div class="wrap"><div class="kb" role="img" aria-label="${T('Gezeichnete deutsche Tastatur', 'Drawing of a German keyboard')}">${block('main', 15, MAIN)}${block('nav', 3, NAV)}${block('num', 4, NUM)}</div></div><div class="acts"><button class="btn go" data-home>${T('Zur Insel', 'Back to island')}</button><button class="btn" data-reset>${T('Zurücksetzen', 'Reset')}</button></div><p class="notes">${T('„Zur Insel“ oder Esc gedrückt halten bringt dich zurück zur Startseite. Tasten wie Druck, Windows oder Fn behält das System manchmal für sich, dann leuchten sie hier nicht.', 'Hold Esc to go back to the island. The layout shown is German (QWERTZ). The system sometimes keeps keys like Print Screen, Windows or Fn for itself, so they may not light up here.')}</p>`;
      const q = k => $(`[data-${k}]`, ctx.el), caps = {}; ctx.el.querySelectorAll('.k').forEach(k => caps[k.dataset.c] = k);
      let held = new Set(), seen = new Set(), max = 0, ctrl = null, esc = 0, voll = false; const mac = /Mac|iPhone|iPad/.test(navigator.platform);
      const paint = () => {
        const vis = Object.keys(caps).filter(c => caps[c].offsetWidth); q('n').textContent = `${vis.filter(c => seen.has(c)).length}/${vis.length}`; q('h').textContent = held.size; q('m').textContent = max;
        for (const c in caps) { caps[c].classList.toggle('on', held.has(c)); caps[c].classList.toggle('ok', seen.has(c)); }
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
        const neu = !seen.has(e.code) && caps[e.code] && caps[e.code].offsetWidth;
        held.add(e.code); seen.add(e.code); max = Math.max(max, held.size); last(e); ctx.sound('key'); paint();
        if (neu) feel.burst(caps[e.code], { n: 7, power: .6 });
        if (!voll && Object.keys(caps).every(c => !caps[c].offsetWidth || seen.has(c))) { voll = true; feel.erupt(1); ctx.sound('win'); }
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
      ctx.on(q('reset'), 'click', () => { held.clear(); seen.clear(); max = 0; voll = false; q('l').textContent = '–'; q('c').textContent = T('Letzte Taste', 'Last key'); paint(); });
      paint();
    }
  });
}
