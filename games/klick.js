/* Klicken: CPS-Test, Leertasten-Test, Doppelklick */
{
  const { T, h, num, $, feel } = CK;
  CK.css(`
  .kl-pad{position:relative;flex:1;display:flex;flex-direction:column;width:100%;min-height:380px;margin:0;padding:0;border:0;border-radius:0;background:none;color:var(--ink);font:500 15px/1.3 var(--ui);text-align:left;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  button.kl-pad{cursor:pointer}
  .kl-feld{position:relative;flex:1;display:block;min-height:170px}
  .kl-feld .nx-cv{-webkit-mask:linear-gradient(90deg,transparent,#000 16% 84%,transparent)}
  .g-cps .kl-feld .nx-cv{-webkit-mask-image:linear-gradient(90deg,transparent,#000 16% 84%,transparent),linear-gradient(transparent,#000 22% 88%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 16% 84%,transparent),linear-gradient(transparent,#000 22% 88%,transparent);mask-composite:intersect}
  .kl-hin{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .kl-fuss{position:relative;display:flex;align-items:flex-end;flex-wrap:wrap;gap:16px clamp(24px,4.500vw,64px);padding:10px 0 14px;pointer-events:none}
  .kl-z{display:block;color:var(--mute)}
  .kl-z b{display:block;font:800 clamp(34px,3.600vw,50px)/1 var(--display);color:var(--ink);font-variant-numeric:tabular-nums;margin-bottom:4px}
  .kl-z.gross b{font-size:clamp(76px,9.500vw,132px);font-weight:900;line-height:.84;letter-spacing:-.01em;color:var(--weiss,var(--ink));min-width:1.900ch;margin-bottom:.12em}
  .kl-sk{position:relative;display:block;margin-left:auto;flex:0 1 480px;min-width:min(100%,250px);padding:24px 0 26px;font-size:13px;color:var(--mute)}
  .kl-sk .bal{display:block;position:relative;height:14px;border-radius:4px;background:var(--skala);overflow:hidden;box-shadow:0 0 0 3px #0a090a,0 0 0 4px #ffffff14}
  .kl-sk .bal i{position:absolute;inset:0;background:#0d0c0e;opacity:.88;transform-origin:right}
  .kl-sk .mk{position:absolute;white-space:nowrap;font-style:normal;line-height:18px;height:18px}
  .kl-sk .mk::after{content:"";position:absolute;width:1px;height:18px;background:var(--ink);left:calc(var(--a)*100%)}
  .kl-sk .ob{top:0}.kl-sk .ob::after{top:18px}.kl-sk .un{bottom:0}.kl-sk .un::after{bottom:18px}
  .kl-sk .mk{transform:translateX(calc(var(--a)*-100%))}
  .klick-verlauf .saeulen{display:flex;align-items:end;gap:2px;height:110px;margin-top:8px;border-bottom:1px solid var(--line)}.klick-verlauf i{flex:1;min-height:2px}
  .g-leertaste .kl-feld{min-height:300px}
  .g-leertaste .pad{position:absolute;left:50%;transform:translateX(-50%);bottom:0;border:0;padding:0;border-radius:12px;background:none;color:transparent;font-size:13px;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .g-doppelklick .dk{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.250fr);gap:clamp(16px,3vw,48px);min-height:0}
  .g-doppelklick .kl-feld .nx-cv{-webkit-mask:radial-gradient(closest-side,#000 72%,transparent);mask:radial-gradient(closest-side,#000 72%,transparent)}
  .g-doppelklick .mess{display:flex;flex-direction:column;pointer-events:none;padding:14px 0 4px}
  .g-doppelklick .spuren{flex:1;display:grid;grid-auto-rows:minmax(0,1fr);gap:7px}
  .g-doppelklick .spur{position:relative;display:block;min-height:16px;border-radius:5px;background:linear-gradient(#070607,#121113);box-shadow:inset 0 2px 4px #000,0 1px 0 #ffffff17}
  .g-doppelklick .spur i{position:absolute;left:3px;right:3px;top:3px;bottom:3px;border-radius:3px;transform:scaleX(0);transform-origin:left;background:linear-gradient(#656067,#343137)}
  .g-doppelklick .spur.lauf i{transform:scaleX(1);transition:transform var(--max) linear}
  .g-doppelklick .spur b{position:absolute;top:50%;translate:10px -50%;font:800 clamp(17px,2vw,22px)/1 var(--display);color:var(--ink);font-variant-numeric:tabular-nums}
  .g-doppelklick .achse{position:relative;display:flex;justify-content:space-between;color:var(--mute);font-size:13px;padding-top:4px;pointer-events:none}
  @media(max-width:760px){.kl-fuss{gap:12px 22px}.kl-sk{flex-basis:100%;margin-left:0}.kl-z.gross b{font-size:76px}.g-doppelklick .dk{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(180px,1fr) auto;gap:0}.g-doppelklick .mess{padding-top:4px}.g-doppelklick .spuren{gap:4px}.g-doppelklick .spur{min-height:15px}}
  @media(max-height:480px){.kl-pad{min-height:min(260px,calc(100dvh - 80px))}.kl-feld,.g-leertaste .kl-feld{min-height:130px}.kl-z.gross b{font-size:52px}.kl-sk{flex:0 1 300px;margin-left:auto}.g-doppelklick .dk{grid-template-columns:1fr 1.250fr;grid-template-rows:none}.g-doppelklick .spur{min-height:9px}.g-doppelklick .spur b{font-size:14px}}`);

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

  /* Die große Taste: geht beim Klick wirklich runter, glüht mit dem Tempo und wirft Licht auf ihre Nachbarn. Zeichnet nur, solange sich etwas ändert;
     schlag() und auf() merken sich nur den Zustand, gemalt wird im nächsten Bild. */
  const grosseTaste = (ctx, host, { text = '', reihen = false } = {}) => {
    const N = CK.neu, F = N.funken(ctx); let unten = false, druck = 0, hitze = 0, ziel = 0, blitz = 0, funk = false, rest = 0;
    const male = (V, dt) => {
      const g = V.g, W = V.pw, H = V.ph, t = dt / 1000, h = Math.min(H * .66, W * .56, 330), w = h * 1.16, X = W / 2, Y = H * .56;
      druck += ((unten ? 1 : 0) - druck) * (dt ? Math.min(1, dt / (unten ? 14 : 34)) : 0); if (!unten && druck < .01) druck = 0; if (unten && druck > .98) druck = 1;
      blitz = Math.max(0, blitz - dt / 420); hitze += (ziel - hitze) * Math.min(1, dt / 110); if (Math.abs(ziel - hitze) < .004) hitze = ziel; const k = Math.min(1, hitze + blitz * .3);
      V.leer(); V.los(); CK.stoff.schein(g, X, Y + h * .3, h * 2, .1 + k * .3);
      if (reihen) for (const r of [-1, 0]) { for (let i = -4; i <= 4; i++) { if (!r && !i) continue; const x = X + (i + (r ? .32 : 0)) * w * 1.1, y = Y + r * h * 1.1; if (x < -w || x > W + w) continue; N.kappe(g, x, y, w, h, { d: V.d, heiss: r || Math.abs(i) > 1 ? 0 : Math.max(0, k - .85) * .5 }); } }
      if (k > .03) CK.stoff.schein(g, X, Y, h * 1.9, k * .75);
      N.kappe(g, X, Y, w, h, { d: V.d, heiss: k, druck, text: T_.text, schrift: typeof T_.text === 'number' ? .62 : .44 });
      rest += dt; if (funk && dt && rest > 60) { rest = 0; for (const s of [-1, 1]) F.add(X + s * w * .5, Y + h * .3, 5, '', { v: 330, t: .6, a0: s < 0 ? Math.PI * 1.05 : -Math.PI * .4, a1: s < 0 ? Math.PI * 1.4 : -Math.PI * .05, g: 900 }); }
      F.step(t); F.draw(V); return unten || druck > 0 || blitz > 0 || hitze !== ziel || ziel > 0;
    };
    const T_ = { text }, Z = N.tisch(ctx, host, male);
    return Object.assign(T_, { schlag(k = 1) { unten = true; druck = Math.max(druck, .7); blitz = k; Z.weck(); }, auf() { unten = false; }, tempo(p, voll) { ziel = Math.min(1, p * .92); funk = voll; if (p) Z.weck(); }, weck: Z.weck });
  };

  /* ================= CPS-Test: eine riesige Taste, die mit dem Tempo heißläuft ================= */
  const ZIEL = { leicht: 6, mittel: 9, schwer: 12 };
  CK.game({
    id: 'cps', key: 'C', name: T('CPS-Test', 'CPS Test'), group: 'click', quick: true, tags: ['speed'], desc: T('Klicks pro Sekunde', 'Clicks per second'), scoreLabel: T('Klicks pro Sekunde', 'Clicks per second'),
    how: T('Klick so schnell du kannst, ab dem ersten Klick läuft die Zeit. Über dem Zieltempo ist die Taste voll durchgeglüht: 6 pro Sekunde auf Leicht, 9 auf Mittel, 12 auf Schwer.', 'Click as fast as you can, the clock starts with your first click. Above the target pace the key glows all the way: 6 per second on Easy, 9 on Medium, 12 on Hard.'),
    icon: '<rect x="14" y="6" width="20" height="36" rx="10"/><path d="M24 6v13M14 19h20M6 10l4 3M6 22h4M42 10l-4 3M42 22h-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[1, '1 s'], [5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 5 }, { id: 'taste', label: T('Maustaste', 'Mouse button'), values: [['links', T('Links', 'Left')], ['rechts', T('Rechts', 'Right')]], def: 'links' }],
    variant: o => feel.key(`${o.zeit}-${o.taste}`, o.stufe),
    better: 'high', par: v => ZIEL[feel.hard(v)], format: v => num(v, 1) + ' CPS',
    mount(ctx) {
      const right = ctx.opts.taste === 'rechts', secs = ctx.opts.zeit;
      const ziel = ZIEL[ctx.opts.stufe], unit = T('Klicks', 'Clicks');
      ctx.el.innerHTML = `<button class="pad kl-pad"><span class="kl-feld"><span class="kl-hin">${right ? T('Hier rechtsklicken', 'Right-click here') : T('Hier klicken', 'Click here')}</span></span>${fuss(ctx, secs, ziel, unit)}</button>`;
      const pad = $('.pad', ctx.el), feld = $('.kl-feld', ctx.el), zeig = skala(ctx, ziel), Z = grosseTaste(ctx, feld, { text: right ? T('RECHTSKLICK', 'RIGHT-CLICK') : T('KLICK', 'CLICK'), reihen: true });
      const tap = counter(ctx, { secs, ziel, unit, zeige: n => { Z.text = n; }, bild: (p, voll) => { zeig(p); Z.tempo(p, voll); } });
      ctx.on(ctx.el, 'contextmenu', e => e.preventDefault());
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== (right ? 2 : 0)) return; if (tap(e)) Z.schlag(); });
      for (const t of ['pointerup', 'pointercancel', 'blur']) ctx.on(window, t, Z.auf);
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
      ctx.el.innerHTML = `<div class="kl-pad"><div class="kl-feld"><button class="pad">${T('Leertaste', 'Space')}</button></div>${fuss(ctx, secs, ziel, unit)}</div>`;
      const pad = $('.pad', ctx.el), feld = $('.kl-feld', ctx.el), zeig = skala(ctx, ziel), N = CK.neu, F = N.funken(ctx); let live = false, tempo = 0, pegel = 0, unten = false, druck = 0, blitz = 0, rest = 0;
      // Vier Reihen über der Leertaste. Die Hitze steigt mit dem Tempo Reihe für Reihe, beim Zieltempo steht sie genau an der Ziellinie über der dritten.
      const REIHEN = ['YXCVBNM,.-', 'ASDFGHJKLÖ', 'QWERTZUIOP', '1234567890'], ZL = 3;
      const male = (V, dt) => {
        const g = V.g, W = V.pw, H = V.ph, schmal = W < 620, k = Math.min(H / (schmal ? 7 : 6.7), W / (schmal ? 7.2 : 12)), n = schmal ? 7 : 10, st = k * 1.12, hoch = k * (schmal ? 1.3 : 1.05), breit = schmal ? W - 34 : k * 7.4, X = W / 2, Y = H - hoch * .62, y0 = Y - hoch * .56 - k * .66;
        druck += ((unten ? 1 : 0) - druck) * (dt ? Math.min(1, dt / (unten ? 14 : 34)) : 0); if (!unten && druck < .01) druck = 0; if (unten && druck > .98) druck = 1;
        blitz = Math.max(0, blitz - dt / 380); pegel += (tempo - pegel) * Math.min(1, dt / 120); if (Math.abs(tempo - pegel) < .004) pegel = tempo;
        V.leer(); V.los(); const hier = pegel * ZL; CK.stoff.schein(g, X, Y, W * .5, .08 + pegel * .25);
        for (let r = 3; r >= 0; r--) {
          const y = y0 - r * st; if (r === 2) { const ly = y - k * .5 - k * .3 - st * .06, a = Math.min(W / 2 - 12, st * 5.6); g.fillStyle = V.c('--weiss'); g.fillRect(X - a, ly, a * 2, 2); g.beginPath(); g.moveTo(X - a - 9, ly - 6); g.lineTo(X - a + 1, ly + 1); g.lineTo(X - a - 9, ly + 8); g.fill(); g.beginPath(); g.moveTo(X + a + 9, ly - 6); g.lineTo(X + a - 1, ly + 1); g.lineTo(X + a + 9, ly + 8); g.fill(); if (!schmal) V.text(T('Ziel ', 'Target ') + num(ziel, 1), X - a - 18, ly + 1, 15, V.c('--ink'), { al: 'right', w: 600 }); }
          for (let i = 0; i < n; i++) { const dx = i - (n - 1) / 2, h = Math.max(0, Math.min(1, (hier - r) * 1.15 - Math.abs(dx) * .06 + (r ? 0 : blitz * .35 * Math.max(0, 1 - Math.abs(dx) / 3)))); N.kappe(g, X + (dx + [.25, 0, -.25, -.6][r] * (schmal ? .3 : 1)) * st, y, k, k, { d: V.d, heiss: h, text: REIHEN[r][i + (schmal ? 1 : 0)] }); }
        }
        const h = Math.min(1, pegel * .95 + blitz * .35); if (h > .03) CK.stoff.schein(g, X, Y, breit * .62, h * .6); N.kappe(g, X, Y, breit, hoch, { d: V.d, heiss: h, druck, text: live ? '' : T('LEERTASTE', 'SPACE'), schrift: .5 });
        rest += dt; if (pegel >= 1 && dt && rest > 55) { rest = 0; F.add(X + (Math.random() - .5) * breit, Y - hoch * .5, 5, '', { v: 420, t: .6, a0: -Math.PI * .75, a1: -Math.PI * .25, g: 900 }); }
        F.step(dt / 1000); F.draw(V); return unten || druck > 0 || blitz > 0 || pegel !== tempo || tempo > 0;
      };
      const Z = N.tisch(ctx, feld, male), size = () => { const W = Z.V.pw, H = Z.V.ph, schmal = W < 620, k = Math.min(H / (schmal ? 7 : 6.7), W / (schmal ? 7.2 : 12)), hoch = k * (schmal ? 1.3 : 1.05); pad.style.width = (schmal ? W - 34 : k * 7.4) + 'px'; pad.style.height = Math.max(48, hoch * 1.45) + 'px'; }; size(); ctx.on(window, 'resize', () => ctx.after(size, 50));
      const tap = counter(ctx, { secs, ziel, unit, zeige: () => { live = true; }, bild: p => { tempo = p; zeig(p); if (p) Z.weck(); } });
      const auf = () => { unten = false; }, hau = e => { unten = true; druck = Math.max(druck, .7); if (tap(e)) blitz = 1; Z.weck(); };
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
      ctx.el.innerHTML = `<button class="pad kl-pad" style="--max:${MAX}ms"><span class="dk"><span class="kl-feld"><span class="kl-hin">${T('Hier doppelklicken', 'Double-click here')}</span></span><span class="mess"><span class="spuren">${'<span class="spur"><i></i></span>'.repeat(N)}</span><span class="achse"><span>0 ms</span><span>${num(MAX / 2)} ms</span><span>${num(MAX)} ms</span></span></span></span><span class="kl-fuss">${zahl('l', '–', T('ms Abstand', 'ms gap'), 'gross')}${zahl('n', `0/${N}`, T('Doppelklicks', 'Double clicks'))}${zahl('m', 0, T('zu langsam', 'too slow'))}</span></button>`;
      const pad = $('.pad', ctx.el), feld = $('.kl-feld', ctx.el), Z = grosseTaste(ctx, feld, { text: T('2× KLICK', '2× CLICK') }), spuren = [...ctx.el.querySelectorAll('.spur')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      const spur = (i, d) => { const e = spuren[i]; if (!e) return; e.classList.remove('lauf'); $('b', e)?.remove(); const b = $('i', e); if (d === undefined) { b.style.cssText = ''; return; } b.style.cssText = `transform:scaleX(${Math.min(1, d / MAX)});background:linear-gradient(${CK.heat(hitze(d) + .12)},${CK.heat(hitze(d) * .9)});box-shadow:0 0 ${Math.round(4 + 16 * hitze(d))}px ${CK.heat(hitze(d) * .7)}`; const t = h(`<b>${num(d)}</b>`), f = d / MAX * 100; t.style.left = Math.min(84, f) + '%'; e.append(t); };
      const zaehl = () => set('n', `${gaps.length}/${N}`), lauf = () => { const e = spuren[gaps.length]; if (!e) return; spur(gaps.length); void e.offsetWidth; e.classList.add('lauf'); };
      const zuSpaet = () => { set('m', ++late); ctx.sound('error'); spur(gaps.length); if (schwer && gaps.length) { gaps.pop(); spur(gaps.length); zaehl(); } };
      let kuehl = 0; const glueh = k => { Z.schlag(k); Z.tempo(k, false); const m = ++kuehl; ctx.after(() => { if (m === kuehl) Z.tempo(0, false); }, 260); }; for (const t of ['pointerup', 'pointercancel', 'blur']) ctx.on(window, t, Z.auf);
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      keineTasten(ctx, pad); ctx.on(pad, 'contextmenu', e => e.preventDefault());
      feel.away(ctx, weg => { if (weg && first) { first = 0; spur(gaps.length); } });
      ctx.on(pad, 'pointerdown', e => {
        if (e.button || !e.isPrimary) return; // ein zweiter Finger ist kein zweiter Klick
        const t = Math.min(performance.now(), e.timeStamp || Infinity); ctx.start();
        if (first && t - first <= MAX) {
          const d = Math.max(1, t - first); first = 0; spur(gaps.length, d); gaps.push(d); alle++; if (d < 40) prell++; zaehl(); set('l', num(d));
          ctx.sound('combo', gaps.length); glueh(hitze(d)); Z.text = num(d);
          if (gaps.length === N) ctx.finish({ score: mean(gaps), facts: [[T('Schnellster', 'Fastest'), num(Math.min(...gaps)) + ' ms'], [T('Langsamster', 'Slowest'), num(Math.max(...gaps)) + ' ms'], [T('Zu langsam', 'Too slow'), late], [T('Unter 40 ms', 'Under 40 ms'), prell]], note: prell >= 3 ? T(`${prell} von ${alle} Abständen lagen unter 40 ms. Deine Maus könnte prellen, also aus einem Klick zwei machen.`, `${prell} of ${alle} gaps were under 40 ms. Your mouse may be turning one click into two.`) : T('Keine Hinweise auf eine prellende Maus.', 'No sign of a faulty mouse.') });
          return;
        }
        if (first) zuSpaet(); else ctx.sound('click');
        first = t; lauf(); glueh(.25); Z.text = 1;
      });
    }
  });
}
