/* Klickkrater: CPS-Test, Leertasten-Test, Doppelklick */
{
  const { T, h, num, $, feel } = CK;
  CK.css(`
  .g-cps .pad,.g-doppelklick .pad{position:relative;flex:1;display:block;width:auto;min-height:280px;margin:0;padding:0;border:0;overflow:hidden;background:linear-gradient(var(--sky1),var(--sky2) 80%);color:var(--bari);touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .g-cps .pad>svg,.g-doppelklick .pad>svg.land{position:absolute;inset:0;width:100%;height:100%;display:block}
  .g-cps .see,.g-cps .strom{transition:transform .18s ease-out,opacity .25s}
  .g-cps .see{transform:translateY(190px)}.g-cps .strom{opacity:0}.g-cps .voll .strom{opacity:1}
  .g-cps .kruste{position:absolute;left:50%;top:50%;translate:-50% -50%;display:grid;place-items:center;gap:4px;min-width:170px;max-width:calc(100% - 28px);padding:16px 26px 20px;background:var(--bar);color:var(--bari);border-radius:44% 56% 48% 52%/52% 46% 54% 48%;box-shadow:0 9px 0 var(--lava);font-size:19px;font-weight:600;line-height:1.25;pointer-events:none}
  .g-cps .kruste .big{font:400 clamp(58px,10vw,92px)/1 var(--display);font-variant-numeric:tabular-nums}
  .g-cps .pad:active .kruste,.g-cps .pad.down .kruste{transform:translateY(6px);box-shadow:0 3px 0 var(--lava)}
  .g-cps .hud b.heiss,.g-leertaste .hud b.heiss{color:var(--acc)}
  .g-leertaste .werk{position:relative;flex:1;min-height:150px;overflow:hidden;background:linear-gradient(var(--sky1),var(--sky2))}
  .g-leertaste .werk svg{position:absolute;inset:0;width:100%;height:100%}
  .g-leertaste .saeule{transform-origin:500px 300px;transform:scaleY(.03);transition:transform .16s ease-out}
  .g-leertaste .spitze{transition:transform .16s ease-out}
  .g-leertaste .marke{position:absolute;left:0;right:0;border-top:4px dashed var(--bar);pointer-events:none}
  .g-leertaste .marke span{position:absolute;right:14px;top:8px;background:var(--bar);color:var(--bari);border-radius:10px;padding:3px 10px 4px;font-size:14px;font-weight:600}
  .g-leertaste .bett{flex:none;padding:26px clamp(14px,7%,90px) 38px;background:var(--rock);display:grid}
  .g-leertaste .pad{width:100%;height:104px;border:0;padding:0 12px;border-radius:26px;background:var(--c1);color:var(--c1i);font:400 clamp(22px,4vw,34px)/1.1 var(--display);box-shadow:inset 0 4px 0 color-mix(in srgb,var(--c1),#fff 60%),0 16px 0 color-mix(in srgb,var(--c1),#1a0410 42%);touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .g-leertaste .pad small{font:600 16px var(--ui)}
  .g-leertaste .pad .big{font-size:52px}
  .g-leertaste .pad.down{transform:translateY(12px);box-shadow:inset 0 4px 0 color-mix(in srgb,var(--c1),#fff 60%),0 4px 0 color-mix(in srgb,var(--c1),#1a0410 42%)}
  .klick-verlauf .saeulen{display:flex;align-items:end;gap:3px;height:110px;margin-top:6px}.klick-verlauf i{flex:1;background:var(--zone);border-radius:5px 5px 0 0;min-height:3px}
  .g-doppelklick .geode{filter:drop-shadow(0 8px 0 color-mix(in srgb,var(--rock),transparent 45%));--schale:color-mix(in srgb,var(--sky2),var(--rock) 45%);--glanz:color-mix(in srgb,var(--sky2),var(--rock) 18%);position:absolute;left:50%;top:46%;width:min(56%,250px);aspect-ratio:1;translate:-50% -50%;overflow:visible;pointer-events:none}
  .g-doppelklick .geode .l,.g-doppelklick .geode .r{transition:transform .16s cubic-bezier(.2,1.4,.4,1);transform-box:view-box;transform-origin:50% 90%}
  .g-doppelklick .geode .riss,.g-doppelklick .geode .kern{opacity:0}
  .g-doppelklick [data-z=riss] .riss{opacity:1}
  .g-doppelklick [data-z=offen] .kern{opacity:1}.g-doppelklick [data-z=offen] .l{transform:translateX(-17px) rotate(-16deg)}.g-doppelklick [data-z=offen] .r{transform:translateX(17px) rotate(16deg)}
  .g-doppelklick .sag{position:absolute;left:12px;right:12px;bottom:18px;display:grid;justify-items:center;pointer-events:none}
  .g-doppelklick .sag span{background:var(--bar);color:var(--bari);border-radius:16px;padding:8px 18px 10px;font-weight:600;font-size:18px}
  .g-doppelklick .sag b{font:400 30px/1.1 var(--display)}
  .g-doppelklick .funde{display:flex;flex-wrap:wrap;gap:6px;padding:14px 16px 18px;justify-content:center}
  .g-doppelklick .funde i{width:clamp(24px,6.4vw,34px);aspect-ratio:1;border-radius:46% 54% 50% 50%/54% 46% 54% 46%;background:var(--deep);box-shadow:inset 0 0 0 3px var(--line)}
  .g-doppelklick .funde i.da{background:var(--zone);box-shadow:inset 0 -6px 0 color-mix(in srgb,var(--zone),#1a0410 40%)}
  @media(max-width:760px){.g-leertaste .pad{height:118px}.g-leertaste .bett{padding-block:20px 32px}}`);

  const ranks = [[14, T('Gepard', 'Cheetah')], [11, T('Kolibri', 'Hummingbird')], [9, T('Windhund', 'Greyhound')], [7, T('Fuchs', 'Fox')], [5, T('Katze', 'Cat')], [3, T('Igel', 'Hedgehog')], [0, T('Schildkröte', 'Tortoise')]];
  const perSec = (times, secs) => { const b = Array(secs).fill(0); for (const t of times) b[Math.min(secs - 1, Math.floor(t / 1000))]++; const m = Math.max(1, ...b); return h(`<div class="klick-verlauf"><p class="mute">${T(`Pro Sekunde, höchster Balken ${m}`, `Per second, tallest bar ${m}`)}</p><div class="saeulen">${b.map(x => `<i style="height:${x / m * 100}%" title="${x}"></i>`).join('')}</div></div>`); };

  /* Gemeinsamer Ablauf: zählt Anschläge in fester Zeit, der erste startet die Uhr. Die Stufe legt nur das Zieltempo fest.
     bild(anteil) zeichnet das Tempo der letzten Sekunde, 1 = Zieltempo. */
  const setz = (e, t) => { if (e.textContent !== t) e.textContent = t; }; // gleicher Text löst sonst trotzdem ein neues Layout aus
  const counter = (ctx, { secs, ziel, unit, zeige, bild }) => {
    const q = k => $(`[data-${k}]`, ctx.el), uhrT = q('t'), N = q('n'), C = q('c'), times = [], total = secs * 1000; let t0 = 0, ab = 0, voll = false, ueber = 0, letzt = 0;
    const end = () => {
      const cps = times.length / secs, gaps = times.slice(1).map((t, i) => t - times[i]); if (cps >= ziel) feel.erupt(.7);
      ctx.finish({ score: cps, facts: [[unit, num(times.length)], [T('Zeit über dem Zieltempo', 'Time above target pace'), num(ueber / 1000, 1) + ' s'], [T('Schnellster Abstand', 'Shortest gap'), gaps.length ? num(Math.min(...gaps)) + ' ms' : '–'], [T('Rang', 'Rank'), ranks.find(r => cps >= r[0])[1]]], extra: secs > 1 ? perSec(times, secs) : null });
    };
    const loop = () => {
      const e = performance.now() - t0; if (e >= total) { end(); return false; }
      while (times[ab] < e - 1000) ab++;
      const p = (times.length - ab) / Math.max(.6, Math.min(1, e / 1000)) / ziel, v = p >= 1 && times.length > 2;
      if (v) ueber += e - letzt; letzt = e;
      if (v !== voll) { voll = v; C.classList.toggle('heiss', v); if (v) ctx.sound('erupt', .15); }
      setz(uhrT, num(Math.max(0, total - e) / 1000, 1)); setz(C, num(times.length / Math.max(.5, e / 1000), 1)); bild(Math.min(1.2, p), v);
    };
    feel.away(ctx, weg => { if (weg && t0) ctx.restart(); }); // halbe Runden im verborgenen Tab zählen nicht
    bild(0, false);
    return e => {
      const jetzt = performance.now(), t = Math.min(jetzt, (e && e.timeStamp) || jetzt); // Zeitpunkt der Eingabe, nicht der Verarbeitung
      if (!t0) { t0 = t; ctx.start(); ctx.frame(loop); ctx.after(end, total); }
      if (t - t0 >= total) return false;
      times.push(Math.max(0, t - t0)); N.textContent = times.length; zeige(times.length); ctx.sound('click'); if (times.length % 10 === 0) ctx.sound('combo', Math.min(15, times.length / 10)); return true;
    };
  };
  const kopf = (secs, unit) => `<div class="hud"><div><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-n>0</b>${unit}</div><div><b data-c>${num(0, 1)}</b>${T('pro Sekunde', 'per second')}</div></div>`;
  const keineTasten = (ctx, pad) => ctx.on(pad, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }); // sonst klickt die Tastatur mit

  /* ================= CPS-Test: der Krater füllt sich ================= */
  const ZIEL = { leicht: 6, mittel: 9, schwer: 12 };
  const M = feel.bild('teile'), { mix } = M, HIMMEL = feel.bild('himmel'), UFER = feel.bild('ufer');
  const KRATER = M.svg('', `<defs><clipPath id="cps-kessel"><path d="M318 96h364q-6 268-182 272T318 96z"/></clipPath></defs>${HIMMEL}
    <path d="M40 430Q190 330 258 150q20-60 60-60l20 6h324l20-6q40 0 60 60 68 180 218 280z" fill="var(--rock)"/>
    <path d="M742 150q68 180 218 280H770Q700 300 690 92q38 6 52 58z" fill="${mix('rock', 'sun', 13)}"/><path d="M742 150q68 180 218 280h-70Q760 330 716 104q18 14 26 46z" fill="${mix('rock', 'click', 34)}"/>
    <path d="M258 150Q190 330 40 430h110q110-110 150-338-30 8-42 58z" fill="${mix('rock', 'bar', 55)}"/>
    <path d="M230 232l30 22 4 44-40 40-22-6zM196 306l20 34-30 56-50 10zM790 262l-24 30 14 52 44 24zM846 338l-26 22 26 48 60 8z" fill="${mix('rock', 'rock2', 38)}"/>
    <path d="M318 96h364q-6 268-182 272T318 96z" fill="${mix('rock2', 'bar', 34)}"/><g clip-path="url(#cps-kessel)"><path d="M300 150q100 30 200 6t200 4v34q-100-20-200 4t-200-8z" fill="${mix('rock2', 'click', 16)}"/><path d="M300 230q100 24 200 0t200 8v26q-100-18-200 4t-200-10z" fill="${mix('rock2', 'click', 12)}"/><path d="M300 90h70q-6 180 80 290h-150z" fill="${mix('rock2', 'bar', 62)}" opacity=".6"/>
      <g class="see"><path d="M300 104q34-16 67 0t67 0 67 0 67 0 67 0 67 0v350H300z" fill="var(--sun)"/><path d="M300 114q34-16 67 0t67 0 67 0 67 0 67 0 67 0v340H300z" fill="var(--lava)"/><path d="M300 168q50-14 100 0t100 0 100 0 100 0v290H300z" fill="var(--click)"/><path d="M300 262q50-14 100 0t100 0 100 0 100 0v200H300z" fill="${mix('click', 'rock', 34)}"/><g fill="var(--sun)"><ellipse cx="380" cy="142" rx="22" ry="6"/><ellipse cx="612" cy="136" rx="28" ry="6"/><circle cx="400" cy="212" r="9" fill="var(--lava)"/><circle cx="590" cy="226" r="13" fill="var(--lava)"/><circle cx="634" cy="196" r="7" fill="var(--lava)"/></g></g></g>
    <path d="M306 88q44-14 96-8t98-4 98 4 96 8q8 8-6 14-92 6-188 6t-188-6q-14-6-6-14z" fill="${mix('rock', 'click', 30)}" opacity="0"/><path d="M314 92h372" stroke="${mix('click', 'lava', 40)}" stroke-width="7" stroke-linecap="round"/>
    <g class="strom"><path d="M322 88q-44 8-62 84t-52 116q-6 30 10 30t22-34q30-20 40-84 10-60 60-88z" fill="var(--click)"/><path d="M322 88q-34 12-50 84t-48 108q-4 14 4 16 34-22 48-90t64-108z" fill="var(--lava)"/><path d="M678 88q44 8 60 74t44 96q8 26-8 28t-22-32q-26-14-38-70-12-54-52-74z" fill="var(--click)"/><path d="M678 88q34 12 48 74t40 88q2 10-4 12-30-20-42-76t-60-86z" fill="var(--lava)"/><g fill="${mix('rock2', 'sky2', 40)}" opacity=".55"><circle cx="440" cy="60" r="30"/><circle cx="484" cy="40" r="40"/><circle cx="536" cy="52" r="34"/><circle cx="576" cy="66" r="24"/></g></g>${UFER}`);
  CK.game({
    id: 'cps', key: 'C', name: T('CPS-Test', 'CPS Test'), group: 'click', quick: true, tags: ['speed'], desc: T('Klicks pro Sekunde', 'Clicks per second'), scoreLabel: T('Klicks pro Sekunde', 'Clicks per second'),
    how: T('Klick so schnell du kannst, ab dem ersten Klick läuft die Zeit. Über dem Zieltempo läuft der Krater über: 6 pro Sekunde auf Leicht, 9 auf Mittel, 12 auf Schwer.', 'Click as fast as you can, the clock starts with your first click. Above the target pace the crater overflows: 6 per second on Easy, 9 on Medium, 12 on Hard.'),
    icon: '<rect x="14" y="6" width="20" height="36" rx="10"/><path d="M24 6v13M14 19h20M6 10l4 3M6 22h4M42 10l-4 3M42 22h-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[1, '1 s'], [5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 5 }, { id: 'taste', label: T('Maustaste', 'Mouse button'), values: [['links', T('Links', 'Left')], ['rechts', T('Rechts', 'Right')]], def: 'links' }],
    variant: o => feel.key(`${o.zeit}-${o.taste}`, o.stufe),
    better: 'high', par: v => ZIEL[feel.hard(v)], format: v => num(v, 1) + ' CPS',
    mount(ctx) {
      const right = ctx.opts.taste === 'rechts', secs = ctx.opts.zeit;
      ctx.el.innerHTML = kopf(secs, T('Klicks', 'Clicks')) + `<button class="pad">${KRATER}<span class="kruste">${right ? T('Hier rechtsklicken', 'Right-click here') : T('Hier klicken', 'Click here')}</span></button>`;
      const pad = $('.pad', ctx.el), see = $('.see', ctx.el), kruste = $('.kruste', ctx.el); let zahl = null;
      const tap = counter(ctx, { secs, ziel: ZIEL[ctx.opts.stufe], unit: T('Klicks', 'Clicks'), zeige: n => { if (!zahl) { kruste.innerHTML = '<span class="big"></span>'; zahl = kruste.firstChild; } zahl.textContent = n; }, bild: (p, voll) => { see.style.transform = `translateY(${(1 - Math.min(1, p)) * 230 + 20}px)`; pad.classList.toggle('voll', voll); } });
      ctx.on(ctx.el, 'contextmenu', e => e.preventDefault());
      ctx.on(pad, 'pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== (right ? 2 : 0)) return; if (!tap(e)) return;
        if (right) { pad.classList.add('down'); ctx.after(() => pad.classList.remove('down'), 60); }
        feel.burst({ x: e.clientX, y: e.clientY }, { n: 5, power: .7 });
      });
      keineTasten(ctx, pad);
    }
  });

  /* ================= Leertaste: jeder Schlag treibt die Fontäne hoch ================= */
  const ZIEL_L = { leicht: 6, mittel: 8.5, schwer: 11 };
  const FONTAENE = M.svg('', `${M.sonne(740, 118, 56)}${M.wolke(90, 70, 170, mix('sky2', 'sun', 40), .5)}${M.wolke(560, 40, 120, mix('sky2', 'sun', 50), .5)}
    ${M.pfad(M.grat(5, 246, 96, 7, 0, 350), mix('rock2', 'sky2', 60))}${M.pfad(M.grat(17, 274, 70, 9, 0, 350), mix('rock2', 'sky1', 34))}${M.pfad(M.grat(29, 300, 50, 6, 1, 350), 'var(--rock2)')}
    <g class="saeule"><path d="M452 300q24-130 14-262h68q-10 132 14 262z" fill="var(--click)"/><path d="M470 300q18-130 12-262h38q-6 132 12 262z" fill="var(--lava)"/><path d="M490 300q10-130 6-262h12q-4 132 4 262z" fill="var(--sun)"/></g><g class="spitze"><path d="M500 250c-26-32-74-24-76 10-30 4-34 40-6 46 14 12 34 6 40-2 22 18 62 18 84 0 8 8 26 14 40 2 28-6 24-42-6-46-2-34-50-42-76-10z" fill="var(--click)"/><path d="M500 262c-20-26-58-20-60 8-22 4-24 30-4 34 20 14 38-4 64-4s44 18 64 4c20-4 18-30-4-34-2-28-40-34-60-8z" fill="var(--lava)"/><path d="M500 274c-14-18-34-14-36 6 14 10 58 10 72 0-2-20-22-24-36-6z" fill="var(--sun)"/><g fill="var(--lava)"><circle cx="400" cy="258" r="8"/><circle cx="418" cy="232" r="5"/><circle cx="600" cy="254" r="9"/><circle cx="586" cy="228" r="5"/><circle cx="626" cy="282" r="6"/></g></g>
    <path d="M300 350q90-38 124-84 12-12 28-12h96q18 0 28 12 34 46 124 84z" fill="var(--rock)"/><path d="M576 266q34 46 124 84H590q-46-40-52-96h10q18 0 28 12z" fill="${mix('rock', 'click', 30)}"/><path d="M446 254h108l-10 8h-88z" fill="${mix('rock', 'lava', 70)}"/>${M.farn(-8, 346, 110, -34, mix('rock', 'bar', 60))}`, 'xMidYMax slice', '0 0 1000 340');
  CK.game({
    id: 'leertaste', key: 'L', name: T('Leertaste', 'Spacebar'), group: 'click', quick: true, tags: ['speed', 'keyboard'], desc: T('Pump die Fontäne hoch', 'Pump up the fountain'), scoreLabel: T('Anschläge pro Sekunde', 'Presses per second'),
    how: T('Hämmer auf die Leertaste und halt die Lava über der Linie. Die Stufe bestimmt, wie viel Tempo dafür nötig ist. Gedrückt halten zählt nicht. Am Handy tippst du auf die Taste.', 'Hammer the spacebar and keep the lava above the line. The difficulty sets how much pace that takes. Holding it down does not count. On a phone, tap the key.'),
    icon: '<rect x="4" y="18" width="40" height="16" rx="4"/><path d="M14 26v2h20v-2M24 4v8M20 9l4 4 4-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 10 }],
    variant: o => feel.key(String(o.zeit), o.stufe),
    better: 'high', par: v => ZIEL_L[feel.hard(v)], format: v => num(v, 1) + '/s',
    mount(ctx) {
      const secs = ctx.opts.zeit, ziel = ZIEL_L[ctx.opts.stufe];
      ctx.el.innerHTML = kopf(secs, T('Anschläge', 'Presses')) + `<div class="werk" aria-hidden="true">${FONTAENE}<div class="marke" style="top:26%"><span>${num(ziel, 1)}/s</span></div></div><div class="bett"><button class="pad"><span>${T('Leertaste', 'Space')}</span></button></div>`;
      const pad = $('.pad', ctx.el), werk = $('.werk', ctx.el), saeule = $('.saeule', ctx.el), kopfE = $('.spitze', ctx.el); let live = false;
      // Höhe so, dass der Kopf beim Zieltempo genau auf der gestrichelten Linie steht (Bild ist unten verankert und wird beschnitten).
      let hoch = 200; const size = () => { const w = werk.clientWidth, hh = werk.clientHeight, k = Math.max(w / 1000, hh / 340); hoch = Math.max(40, 280 - (340 - hh * .74 / k)); }; size(); ctx.on(window, 'resize', size);
      const tap = counter(ctx, { secs, ziel, unit: T('Anschläge', 'Presses'), zeige: n => { live = true; pad.firstElementChild.className = 'big'; pad.firstElementChild.textContent = n; }, bild: p => { const y = p * hoch; saeule.style.transform = `scaleY(${Math.max(.03, y / 262)})`; kopfE.style.transform = `translateY(${-y}px)`; } });
      const auf = () => pad.classList.remove('down'), hau = e => { pad.classList.add('down'); if (tap(e)) { const r = pad.getBoundingClientRect(); feel.burst({ x: r.left + r.width * (.3 + Math.random() * .4), y: r.top }, { n: 4, power: .6 }); } };
      // Vor dem Start gehört die Leertaste einem fokussierten Knopf oder Link, danach dem Spiel.
      const meins = e => e.code === 'Space' && !feel.fremd(ctx, e) && (live || !feel.knopf(e, pad));
      ctx.on(document, 'keydown', e => { if (!meins(e)) return; e.preventDefault(); if (!e.repeat) hau(e); });
      ctx.on(document, 'keyup', e => { if (e.code !== 'Space') return; if (meins(e)) e.preventDefault(); auf(); });
      ctx.on(window, 'blur', auf);
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType !== 'mouse') hau(e); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) ctx.on(pad, t, auf);
      ctx.on(pad, 'contextmenu', e => e.preventDefault()); keineTasten(ctx, pad);
    }
  });

  /* ================= Doppelklick: Geoden knacken ================= */
  const D = { leicht: { n: 5, max: 700, par: 160 }, mittel: { n: 10, max: 500, par: 120 }, schwer: { n: 10, max: 200, par: 105 } };
  const GEODE = '<svg class="geode" viewBox="0 0 200 200" aria-hidden="true"><path class="kern" d="M58 92l24-34 18 20 20-22 22 38-10 52-32 24-34-20z" fill="var(--type)"/><path class="kern" d="M82 58l18 20-8 92-26-24zM120 56l-20 22 20 60z" fill="var(--sun)"/><g class="l"><path d="M100 18C52 16 18 56 20 106c2 44 36 76 80 76l-8-34 14-30-16-28 16-34z" fill="var(--schale)"/><path d="M84 30C52 38 32 66 32 100l22-12 12-32z" fill="var(--glanz)"/></g><g class="r"><path d="M100 18c48-2 82 38 80 88-2 44-36 76-80 76l-8-34 14-30-16-28 16-34z" fill="var(--schale)"/><path d="M164 78l-20 16 8 30-22 20 14 18c20-18 32-52 20-84z" fill="var(--glanz)"/></g><path class="riss" d="M100 18l6 38-16 34 16 28-14 30 8 34" fill="none" stroke="var(--lava)" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  // Kristallhöhle: hinten heller Ausgang, vorn dunkle Zapfen, in der Mitte der Sockel im Glutsee
  const HOEHLE = M.svg('land', `${M.sonne(500, 214, 92, 'sky2')}${M.pfad(M.zapfen(7, 58, 9, 120, 1, 1), mix('rock2', 'sky1', 34))}${M.pfad(M.grat(31, 336, 60, 8, 0), mix('rock2', 'sky1', 30))}
    ${M.pfad('M-10 -10H230Q150 60 176 170T120 320 150 430H-10zM1010-10H780q70 90 40 190t60 140-30 110h160z', 'var(--rock2)')}${M.pfad(M.zapfen(19, 26, 11, 92, 1, 1), 'var(--rock)')}
    <g>${[[150, 350, 120, -14], [196, 362, 84, 8], [112, 372, 90, -30]].map(([x, y, h2, d]) => M.kristall(x, y, h2, d, mix('type', 'rock', 40), mix('type', 'rock', 62), 'var(--type)')).join('')}${[[842, 356, 132, 12], [796, 366, 84, -10], [888, 372, 96, 28]].map(([x, y, h2, d]) => M.kristall(x, y, h2, d, mix('mind', 'rock', 30), mix('mind', 'rock', 58), 'var(--mind)')).join('')}</g>
    ${M.pfad('M-10 420V356q120-26 250-12t260 0 260-4 250 14v66z', 'var(--rock)')}<ellipse cx="500" cy="394" rx="330" ry="42" fill="var(--click)"/><ellipse cx="500" cy="398" rx="286" ry="30" fill="var(--lava)"/><path d="M352 420q10-88 60-104h176q50 16 60 104z" fill="${mix('rock', 'rock2', 30)}"/><path d="M412 316h176l22 18H390z" fill="${mix('rock2', 'sun', 26)}"/><path d="M560 334h50q28 30 38 86h-70q0-50-18-86z" fill="${mix('rock2', 'click', 20)}"/>${UFER}`, 'xMidYMax slice');
  CK.game({
    id: 'doppelklick', key: 'D', name: T('Doppelklick', 'Double Click'), group: 'click', quick: true, tags: ['speed', 'tool'], desc: T('Geoden knacken, Maus prüfen', 'Crack geodes, check your mouse'), scoreLabel: T('Schnitt pro Doppelklick', 'Average per double click'),
    how: T('Jeder Doppelklick knackt eine Geode, je schneller, desto besser. Auf Schwer hast du nur 200 ms, und zu langsam kostet einen Fund. Unter 40 ms schafft kaum ein Finger: Kommt das oft vor, prellt vielleicht deine Maus.', 'Every double click cracks a geode, the faster the better. On Hard you only have 200 ms, and being too slow costs you a find. Hardly any finger gets under 40 ms: if you see that often, your mouse may be faulty.'),
    icon: '<path d="M18 14l20 14-9 2 5 9-5 3-5-9-6 6z"/><path d="M8 18a12 12 0 0 1 12-12M3 18A17 17 0 0 1 20 1" transform="translate(2 3)"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe),
    better: 'low', par: v => D[feel.hard(v)].par, format: v => num(v) + ' ms',
    mount(ctx) {
      const { n: N, max: MAX } = D[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', gaps = []; let first = 0, late = 0, alle = 0, prell = 0;
      ctx.el.innerHTML = `<div class="hud"><div><b data-n>0/${N}</b>${T('Geoden', 'Geodes')}</div><div><b data-l>–</b>${T('Letzter', 'Last')}</div><div><b data-m>0</b>${T('Zu langsam', 'Too slow')}</div></div><button class="pad" data-z="ganz">${HOEHLE}${GEODE}<span class="sag"><span>${T('Hier doppelklicken', 'Double-click here')}</span></span></button><div class="funde">${'<i></i>'.repeat(N)}</div>`;
      const pad = $('.pad', ctx.el), sag = $('.sag span', ctx.el), geode = $('.geode', ctx.el), funde = $('.funde', ctx.el), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      const zaehl = () => { set('n', `${gaps.length}/${N}`); [...funde.children].forEach((e, i) => e.classList.toggle('da', i < gaps.length)); };
      const zuSpaet = () => { set('m', ++late); ctx.sound('error'); feel.shake(geode, .3); if (schwer && gaps.length) { gaps.pop(); zaehl(); } };
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      keineTasten(ctx, pad); ctx.on(pad, 'contextmenu', e => e.preventDefault());
      feel.away(ctx, weg => { if (weg && first) { first = 0; pad.dataset.z = 'ganz'; } });
      ctx.on(pad, 'pointerdown', e => {
        if (e.button || !e.isPrimary) return; // ein zweiter Finger ist kein zweiter Klick
        const t = Math.min(performance.now(), e.timeStamp || Infinity); ctx.start();
        if (first && t - first <= MAX) {
          const d = Math.max(1, t - first); first = 0; gaps.push(d); alle++; if (d < 40) prell++; pad.dataset.z = 'offen'; zaehl(); set('l', num(d) + ' ms'); sag.innerHTML = `<b>${num(d)} ms</b>`;
          ctx.sound('combo', gaps.length); feel.burst(geode, { n: 18, color: feel.color(ctx.el, gaps.length % 2 ? '--type' : '--sun') });
          if (gaps.length === N) ctx.finish({ score: mean(gaps), facts: [[T('Schnellster', 'Fastest'), num(Math.min(...gaps)) + ' ms'], [T('Langsamster', 'Slowest'), num(Math.max(...gaps)) + ' ms'], [T('Zu langsam', 'Too slow'), late], [T('Unter 40 ms', 'Under 40 ms'), prell]], note: prell >= 3 ? T(`${prell} von ${alle} Abständen lagen unter 40 ms. Deine Maus könnte prellen, also aus einem Klick zwei machen.`, `${prell} of ${alle} gaps were under 40 ms. Your mouse may be turning one click into two.`) : T('Keine Hinweise auf eine prellende Maus.', 'No sign of a faulty mouse.') });
          return;
        }
        if (first) zuSpaet(); else ctx.sound('click');
        first = t; pad.dataset.z = 'riss'; sag.textContent = T('Und nochmal!', 'And again!');
      });
    }
  });
}
