/* Klicken: CPS-Test, Leertasten-Test, Doppelklick */
{
  const { T, h, num, $, feel } = CK;
  CK.css(`
  .kl-pad{position:relative;flex:1;display:flex;flex-direction:column;width:100%;min-height:380px;margin:0;padding:0;border:0;border-radius:0;background:none;color:var(--ink);font:500 15px/1.3 var(--ui);text-align:left;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  button.kl-pad{cursor:pointer}
  .kl-feld{position:relative;flex:1;display:block;min-height:170px}
  .kl-pad .nx-glut{-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent),linear-gradient(transparent,#000 16% 70%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent),linear-gradient(transparent,#000 16% 70%,transparent);mask-composite:intersect}
  .g-cps .kl-pad>.nx-glut{height:calc(100% - 40px);-webkit-mask-image:linear-gradient(90deg,transparent,#000 14% 86%,transparent),linear-gradient(transparent,#000 16% 58%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14% 86%,transparent),linear-gradient(transparent,#000 16% 58%,transparent)}
  .g-leertaste .kl-feld .nx-glut{-webkit-mask:linear-gradient(transparent,#000 12%);mask:linear-gradient(transparent,#000 12%)}
  .kl-hin{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:20px;color:var(--mute);pointer-events:none;transition:opacity .12s}
  .kl-pad:hover .kl-hin{color:var(--ink)}.kl-hin.weg{opacity:0}
  .kl-fuss{position:relative;display:flex;align-items:flex-end;flex-wrap:wrap;gap:16px clamp(24px,4.500vw,64px);padding:10px 0 14px;pointer-events:none}
  .kl-z{display:block;color:var(--mute)}
  .kl-z b{display:block;font:700 clamp(30px,3.400vw,44px)/1 var(--ui);font-stretch:var(--breit,115%);letter-spacing:-.03em;color:var(--ink);font-variant-numeric:tabular-nums;margin-bottom:4px}
  .kl-z.gross b{font-size:clamp(68px,8.500vw,112px);line-height:.84;letter-spacing:-.045em;color:var(--weiss,var(--ink));min-width:2.250ch;margin-bottom:.16em}
  .kl-sk{position:relative;display:block;margin-left:auto;flex:0 1 480px;min-width:min(100%,250px);padding:24px 0 26px;font-size:13px;color:var(--mute)}
  .kl-sk .bal{display:block;position:relative;height:12px;background:var(--skala);overflow:hidden}
  .kl-sk .bal i{position:absolute;inset:0;background:var(--bg);opacity:.84;transform-origin:right}
  .kl-sk .mk{position:absolute;white-space:nowrap;font-style:normal;line-height:18px;height:18px}
  .kl-sk .mk::after{content:"";position:absolute;width:1px;height:18px;background:var(--ink);left:calc(var(--a)*100%)}
  .kl-sk .ob{top:0}.kl-sk .ob::after{top:18px}.kl-sk .un{bottom:0}.kl-sk .un::after{bottom:18px}
  .kl-sk .mk{transform:translateX(calc(var(--a)*-100%))}
  .klick-verlauf .saeulen{display:flex;align-items:end;gap:2px;height:110px;margin-top:8px;border-bottom:1px solid var(--line)}.klick-verlauf i{flex:1;min-height:2px}
  .g-leertaste .kl-pegel{position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--ink)}
  .g-leertaste .ziel{position:absolute;left:0;right:0;top:26%;border-top:1px solid var(--mute);color:var(--mute);font-size:13px;pointer-events:none}.g-leertaste .ziel span{position:absolute;left:0;bottom:5px}
  .g-leertaste .pad{position:relative;flex:none;width:100%;height:76px;margin:0 0 14px;border:0;padding:0 12px;border-radius:var(--r3,4px);background:var(--c3);color:var(--ink);font:600 19px var(--ui);overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .g-leertaste .pad i{position:absolute;inset:0;opacity:0}.g-leertaste .pad span{position:relative}.g-leertaste .pad.warm{color:var(--bg)}
  .g-leertaste .pad.down{background:var(--c2)}
  .g-doppelklick .spuren{position:absolute;inset:14px 0 8px;display:grid;grid-auto-rows:minmax(0,1fr);gap:5px;pointer-events:none;border-left:1px solid var(--line);border-right:1px solid var(--line)}
  .g-doppelklick .spur{position:relative;display:block;min-height:14px}
  .g-doppelklick .spur::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:var(--line)}
  .g-doppelklick .spur i{position:absolute;left:0;top:calc(50% - 5px);height:10px;width:100%;transform:scaleX(0);transform-origin:left;background:var(--mute)}
  .g-doppelklick .spur.lauf i{transform:scaleX(1);transition:transform var(--max) linear}
  .g-doppelklick .spur b{position:absolute;top:50%;translate:10px -50%;font:400 13px/1 var(--mono);font-stretch:87%;color:var(--ink);background:var(--bg);padding:2px 4px}
  .g-doppelklick .achse{position:relative;display:flex;justify-content:space-between;color:var(--mute);font-size:13px;padding-top:4px;pointer-events:none}
  @media(max-width:760px){.kl-fuss{gap:12px 26px}.kl-sk{flex-basis:100%;margin-left:0}.kl-fuss{gap:12px 20px}.kl-z.gross b{font-size:62px}.g-cps .kl-pad>.nx-glut{height:calc(100% - 118px)}.g-leertaste .pad{height:104px}}
  @media(max-height:480px){.kl-pad{min-height:min(260px,calc(100dvh - 80px))}.kl-feld{min-height:90px}.kl-z.gross b{font-size:48px}.kl-sk{flex:0 1 300px;margin-left:auto}}`);

  const ranks = [[14, T('Weißglut', 'White Heat')], [11, T('Gelbglut', 'Yellow Heat')], [9, T('Rotglut', 'Red Heat')], [7, T('Heiß', 'Hot')], [5, T('Warm', 'Warm')], [3, T('Lauwarm', 'Lukewarm')], [0, T('Kalt', 'Cold')]];
  const perSec = (times, secs, ziel) => { const b = Array(secs).fill(0); for (const t of times) b[Math.min(secs - 1, Math.floor(t / 1000))]++; const m = Math.max(1, ...b); return h(`<div class="klick-verlauf"><p class="mute">${T(`Pro Sekunde, höchster Balken ${m}`, `Per second, tallest bar ${m}`)}</p><div class="saeulen">${b.map(x => `<i style="height:${x / m * 100}%;background:${CK.heat(.1 + .75 * x / ziel)}" title="${x}"></i>`).join('')}</div></div>`); };

  /* Fußzeile: das Tempo groß, daneben Zahlen, rechts die Skala mit Ziel und Rekord. Die Skala füllt sich mit dem Tempo der letzten Sekunde. */
  const fuss = (ctx, secs, ziel, unit) => {
    const best = ctx.best() || 0, max = Math.max(ziel * 1.25, best), mk = (k, v, t) => { const a = v / max; return `<span class="mk ${k}" style="left:${a * 100}%;--a:${a > .8 ? 1 : a < .2 ? 0 : .5}">${t} ${num(v, 1)}</span>`; };
    return `<span class="kl-fuss"><span class="kl-z gross"><b data-c>${num(0, 1)}</b>${T('pro Sekunde', 'per second')}</span><span class="kl-z"><b data-n>0</b>${unit}</span><span class="kl-z"><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'seconds')}</span><span class="kl-sk" data-max="${max}">${best ? mk('ob', best, T('Rekord', 'Record')) : ''}<span class="bal"><i></i></span>${mk('un', ziel, T('Ziel', 'Target'))}</span></span>`;
  };
  const skala = (ctx, ziel) => { const i = $('.kl-sk .bal i', ctx.el), k = ziel / $('.kl-sk', ctx.el).dataset.max; return p => { i.style.transform = `scaleX(${(1 - Math.min(1, p * k)).toFixed(3)})`; }; };

  /* Gemeinsamer Ablauf: zählt Anschläge in fester Zeit, der erste startet die Uhr. Die Stufe legt nur das Zieltempo fest.
     bild(anteil, überZiel, ms) zeichnet das Tempo der letzten Sekunde, 1 = Zieltempo. */
  const setz = (e, t) => { if (e.textContent !== t) e.textContent = t; }; // gleicher Text löst sonst trotzdem ein neues Layout aus
  const counter = (ctx, { secs, ziel, unit, zeige, bild }) => {
    const q = k => $(`[data-${k}]`, ctx.el), uhrT = q('t'), N = q('n'), C = q('c'), times = [], total = secs * 1000; let t0 = 0, ab = 0, voll = false, ueber = 0, letzt = 0;
    const end = () => {
      const cps = times.length / secs, gaps = times.slice(1).map((t, i) => t - times[i]); 
      ctx.finish({ score: cps, facts: [[unit, num(times.length)], [T('Zeit über dem Zieltempo', 'Time above target pace'), num(ueber / 1000, 1) + ' s'], [T('Schnellster Abstand', 'Shortest gap'), gaps.length ? num(Math.min(...gaps)) + ' ms' : '–'], [T('Temperatur', 'Temperature'), ranks.find(r => cps >= r[0])[1]]], extra: secs > 1 ? perSec(times, secs, ziel) : null });
    };
    const loop = () => {
      const e = performance.now() - t0; if (e >= total) { end(); return false; }
      while (times[ab] < e - 1000) ab++;
      const p = (times.length - ab) / Math.max(.6, Math.min(1, e / 1000)) / ziel, v = p >= 1 && times.length > 2;
      if (v) ueber += e - letzt; letzt = e;
      if (v !== voll) { voll = v; if (v) ctx.sound('erupt', .15); }
      setz(uhrT, num(Math.max(0, total - e) / 1000, 1)); setz(C, num(times.length / Math.max(.5, e / 1000), 1)); bild(Math.min(1.2, p), v, e);
    };
    feel.away(ctx, weg => { if (weg && t0) ctx.restart(); }); // halbe Runden im verborgenen Tab zählen nicht
    bild(0, false, 0);
    return e => {
      const jetzt = performance.now(), t = Math.min(jetzt, (e && e.timeStamp) || jetzt); // Zeitpunkt der Eingabe, nicht der Verarbeitung
      if (!t0) { t0 = t; ctx.start(); ctx.frame(loop); ctx.after(end, total); }
      if (t - t0 >= total) return false;
      times.push(Math.max(0, t - t0)); N.textContent = times.length; zeige(times.length); ctx.sound('click'); if (times.length % 10 === 0) ctx.sound('combo', Math.min(15, times.length / 10)); return true;
    };
  };
  const keineTasten = (ctx, pad) => ctx.on(pad, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }); // sonst klickt die Tastatur mit

  /* ================= CPS-Test: jeder Klick hinterlässt Hitze, über dem Zieltempo glüht die ganze Fläche ================= */
  const ZIEL = { leicht: 6, mittel: 9, schwer: 12 };
  CK.game({
    id: 'cps', key: 'C', name: T('CPS-Test', 'CPS Test'), group: 'click', quick: true, tags: ['speed'], desc: T('Klicks pro Sekunde', 'Clicks per second'), scoreLabel: T('Klicks pro Sekunde', 'Clicks per second'),
    how: T('Klick so schnell du kannst, ab dem ersten Klick läuft die Zeit. Über dem Zieltempo glüht die ganze Fläche: 6 pro Sekunde auf Leicht, 9 auf Mittel, 12 auf Schwer.', 'Click as fast as you can, the clock starts with your first click. Above the target pace the whole field glows: 6 per second on Easy, 9 on Medium, 12 on Hard.'),
    icon: '<rect x="14" y="6" width="20" height="36" rx="10"/><path d="M24 6v13M14 19h20M6 10l4 3M6 22h4M42 10l-4 3M42 22h-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[1, '1 s'], [5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 5 }, { id: 'taste', label: T('Maustaste', 'Mouse button'), values: [['links', T('Links', 'Left')], ['rechts', T('Rechts', 'Right')]], def: 'links' }],
    variant: o => feel.key(`${o.zeit}-${o.taste}`, o.stufe),
    better: 'high', par: v => ZIEL[feel.hard(v)], format: v => num(v, 1) + ' CPS',
    mount(ctx) {
      const right = ctx.opts.taste === 'rechts', secs = ctx.opts.zeit;
      const ziel = ZIEL[ctx.opts.stufe], unit = T('Klicks', 'Clicks');
      ctx.el.innerHTML = `<button class="pad kl-pad"><span class="kl-feld"><span class="kl-hin">${right ? T('Hier rechtsklicken', 'Right-click here') : T('Hier klicken', 'Click here')}</span></span>${fuss(ctx, secs, ziel, unit)}</button>`;
      const pad = $('.pad', ctx.el), feld = $('.kl-feld', ctx.el), hin = $('.kl-hin', ctx.el), G = CK.neu.glut(ctx, pad, { zelle: 12, kalt: .98, leit: .2 }), zeig = skala(ctx, ziel);
      let r = feld.getBoundingClientRect(), tempo = 0, zuletzt = 0, mx = 0, my = 0; const mess = () => { r = feld.getBoundingClientRect(); }; ctx.on(window, 'resize', mess); ctx.on(window, 'scroll', mess, { passive: true });
      const tap = counter(ctx, { secs, ziel, unit, zeige: n => { if (n === 1) { hin.classList.add('weg'); ctx.after(mess, 60); } }, bild: (p, voll, e) => {
        zeig(p); tempo = p; if (p < .55 || e - zuletzt < 70) return; zuletzt = e; // hohes Tempo: Hitze breitet sich vom Klickpunkt über die Fläche aus
        G.add(mx, my, .01 + .035 * (p - .55), Math.min(r.width, r.height) * (.3 + .4 * p)); if (voll) G.add(r.width / 2, r.height * .55, .035 * p, Math.max(r.height * .7, r.width * .26));
      } });
      ctx.on(ctx.el, 'contextmenu', e => e.preventDefault());
      ctx.on(pad, 'pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== (right ? 2 : 0)) return; if (!tap(e)) return;
        if (right) { pad.classList.add('down'); ctx.after(() => pad.classList.remove('down'), 60); }
        mx = e.clientX - r.left; my = Math.min(e.clientY - r.top, r.height * .9); G.add(mx, my, .19 + .06 * tempo, 32 + 24 * tempo);
      });
      keineTasten(ctx, pad);
    }
  });

  /* ================= Leertaste: jeder Anschlag treibt die Hitze von der Taste nach oben ================= */
  const ZIEL_L = { leicht: 6, mittel: 8.5, schwer: 11 };
  CK.game({
    id: 'leertaste', key: 'L', name: T('Leertaste', 'Spacebar'), group: 'click', quick: true, tags: ['speed', 'keyboard'], desc: T('Anschläge pro Sekunde', 'Presses per second'), scoreLabel: T('Anschläge pro Sekunde', 'Presses per second'),
    how: T('Hämmer auf die Leertaste und halt den Pegel über der Ziellinie. Die Stufe bestimmt, wie viel Tempo dafür nötig ist. Gedrückt halten zählt nicht. Am Handy tippst du auf die Taste.', 'Hammer the spacebar and keep the level above the target line. The difficulty sets how much pace that takes. Holding it down does not count. On a phone, tap the key.'),
    icon: '<rect x="4" y="18" width="40" height="16" rx="4"/><path d="M14 26v2h20v-2M24 4v8M20 9l4 4 4-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 10 }],
    variant: o => feel.key(String(o.zeit), o.stufe),
    better: 'high', par: v => ZIEL_L[feel.hard(v)], format: v => num(v, 1) + '/s',
    mount(ctx) {
      const secs = ctx.opts.zeit, ziel = ZIEL_L[ctx.opts.stufe];
      const unit = T('Anschläge', 'Presses');
      ctx.el.innerHTML = `<div class="kl-pad"><div class="kl-feld" aria-hidden="true"><i class="kl-pegel"></i><div class="ziel"><span>${T('Ziel', 'Target')} ${num(ziel, 1)}</span></div></div><button class="pad"><i></i><span>${T('Leertaste', 'Space')}</span></button>${fuss(ctx, secs, ziel, unit)}</div>`;
      const pad = $('.pad', ctx.el), warm = $('.pad i', ctx.el), feld = $('.kl-feld', ctx.el), pegel = $('.kl-pegel', ctx.el), G = CK.neu.glut(ctx, feld, { zelle: 11, kalt: .968 }), zeig = skala(ctx, ziel); let live = false, tempo = 0, stufe = -1;
      // Beim Zieltempo steht der Pegel genau auf der Ziellinie (26 % von oben).
      let W = 0, H = 0; const size = () => { W = feld.clientWidth; H = feld.clientHeight; }; size(); ctx.on(window, 'resize', size);
      const tap = counter(ctx, { secs, ziel, unit, zeige: () => { live = true; }, bild: p => {
        tempo = p; zeig(p); pegel.style.transform = `translateY(${-(p * H * .74).toFixed(1)}px)`;
        const s = Math.round(Math.min(1, p) * 20); if (s !== stufe) { stufe = s; warm.style.background = CK.heat(s / 20); warm.style.opacity = Math.min(1, s / 9); pad.classList.toggle('warm', s >= 12); }
      } });
      const auf = () => pad.classList.remove('down'), hau = e => {
        pad.classList.add('down'); if (!tap(e)) return; const hoch = tempo * H * .74, b = Math.min(W * .42, 420);
        for (let i = 0; i < 6; i++) { const f = i / 5; G.add(W / 2 + ((i % 3 - 1) * .55 + (Math.random() - .5) * .4) * b * (1.1 - f * .8), H - f * hoch, .24 - .07 * f, 28 + b * .16 * (1 - f * .5)); } // Fuß breit, nach oben schmaler
      };
      // Vor dem Start gehört die Leertaste einem fokussierten Knopf oder Link, danach dem Spiel.
      const meins = e => e.code === 'Space' && !feel.fremd(ctx, e) && (live || !feel.knopf(e, pad));
      ctx.on(document, 'keydown', e => { if (!meins(e)) return; e.preventDefault(); if (!e.repeat) hau(e); });
      ctx.on(document, 'keyup', e => { if (e.code !== 'Space') return; if (meins(e)) e.preventDefault(); auf(); });
      ctx.on(window, 'blur', auf);
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType !== 'mouse') hau(e); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) ctx.on(pad, t, auf);
      ctx.on(pad, 'contextmenu', e => e.preventDefault()); keineTasten(ctx, pad);
    }
  });

  /* ================= Doppelklick: jeder Versuch ein Balken auf der Zeitachse, kurz und heiß ist gut ================= */
  const D = { leicht: { n: 5, max: 700, par: 160 }, mittel: { n: 10, max: 500, par: 120 }, schwer: { n: 10, max: 200, par: 105 } };
  CK.game({
    id: 'doppelklick', key: 'D', name: T('Doppelklick', 'Double Click'), group: 'click', quick: true, tags: ['speed', 'tool'], desc: T('Abstand messen, Maus prüfen', 'Measure the gap, check your mouse'), scoreLabel: T('Schnitt pro Doppelklick', 'Average per double click'),
    how: T('Gemessen wird der Abstand zwischen zwei Klicks, je kürzer, desto besser. Auf Schwer hast du nur 200 ms, und zu langsam kostet einen Treffer. Unter 40 ms schafft kaum ein Finger: Kommt das oft vor, prellt vielleicht deine Maus.', 'This measures the gap between two clicks, the shorter the better. On Hard you only have 200 ms, and being too slow costs you a hit. Hardly any finger gets under 40 ms: if you see that often, your mouse may be faulty.'),
    icon: '<path d="M18 14l20 14-9 2 5 9-5 3-5-9-6 6z"/><path d="M8 18a12 12 0 0 1 12-12M3 18A17 17 0 0 1 20 1" transform="translate(2 3)"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe),
    better: 'low', par: v => D[feel.hard(v)].par, format: v => num(v) + ' ms',
    mount(ctx) {
      const { n: N, max: MAX } = D[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', gaps = []; let first = 0, late = 0, alle = 0, prell = 0;
      const zahl = (k, v, t, c = '') => `<span class="kl-z ${c}"><b data-${k}>${v}</b>${t}</span>`, hitze = d => 1 - .85 * Math.min(1, Math.max(0, d - 60) / (MAX - 60)); // Farbe des Balkens
      ctx.el.innerHTML = `<button class="pad kl-pad" style="--max:${MAX}ms"><span class="kl-feld"><span class="spuren">${'<span class="spur"><i></i></span>'.repeat(N)}</span><span class="kl-hin">${T('Hier doppelklicken', 'Double-click here')}</span></span><span class="achse"><span>0 ms</span><span>${num(MAX / 2)} ms</span><span>${num(MAX)} ms</span></span><span class="kl-fuss">${zahl('l', '–', T('ms Abstand', 'ms gap'), 'gross')}${zahl('n', `0/${N}`, T('Doppelklicks', 'Double clicks'))}${zahl('m', 0, T('zu langsam', 'too slow'))}</span></button>`;
      const pad = $('.pad', ctx.el), feld = $('.kl-feld', ctx.el), hin = $('.kl-hin', ctx.el), spuren = [...ctx.el.querySelectorAll('.spur')], G = CK.neu.glut(ctx, feld, { zelle: 12, kalt: .975 }), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      const spur = (i, d) => { const e = spuren[i]; if (!e) return; e.classList.remove('lauf'); $('b', e)?.remove(); const b = $('i', e); if (d === undefined) { b.style.cssText = ''; return; } b.style.cssText = `transform:scaleX(${Math.min(1, d / MAX)});background:${CK.heat(hitze(d))}`; const t = h(`<b>${num(d)}</b>`), f = d / MAX * 100; t.style.left = Math.min(88, f) + '%'; e.append(t); };
      const zaehl = () => set('n', `${gaps.length}/${N}`), lauf = () => { const e = spuren[gaps.length]; if (!e) return; spur(gaps.length); void e.offsetWidth; e.classList.add('lauf'); };
      const zuSpaet = () => { set('m', ++late); ctx.sound('error'); spur(gaps.length); if (schwer && gaps.length) { gaps.pop(); spur(gaps.length); zaehl(); } };
      const fleck = (e, k) => { const r = feld.getBoundingClientRect(); G.add(e.clientX - r.left, Math.min(e.clientY - r.top, r.height), k, 44); };
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      keineTasten(ctx, pad); ctx.on(pad, 'contextmenu', e => e.preventDefault());
      feel.away(ctx, weg => { if (weg && first) { first = 0; spur(gaps.length); } });
      ctx.on(pad, 'pointerdown', e => {
        if (e.button || !e.isPrimary) return; // ein zweiter Finger ist kein zweiter Klick
        const t = Math.min(performance.now(), e.timeStamp || Infinity); ctx.start();
        if (first && t - first <= MAX) {
          const d = Math.max(1, t - first); first = 0; spur(gaps.length, d); gaps.push(d); alle++; if (d < 40) prell++; zaehl(); set('l', num(d));
          ctx.sound('combo', gaps.length); fleck(e, .2 + .5 * hitze(d));
          if (gaps.length === N) ctx.finish({ score: mean(gaps), facts: [[T('Schnellster', 'Fastest'), num(Math.min(...gaps)) + ' ms'], [T('Langsamster', 'Slowest'), num(Math.max(...gaps)) + ' ms'], [T('Zu langsam', 'Too slow'), late], [T('Unter 40 ms', 'Under 40 ms'), prell]], note: prell >= 3 ? T(`${prell} von ${alle} Abständen lagen unter 40 ms. Deine Maus könnte prellen, also aus einem Klick zwei machen.`, `${prell} of ${alle} gaps were under 40 ms. Your mouse may be turning one click into two.`) : T('Keine Hinweise auf eine prellende Maus.', 'No sign of a faulty mouse.') });
          return;
        }
        if (first) zuSpaet(); else ctx.sound('click');
        first = t; hin.classList.add('weg'); lauf(); fleck(e, .25);
      });
    }
  });
}
