/* Klicken: CPS-Test, Leertasten-Test, Doppelklick */
{
  const { T, h, num, $, feel } = CK;
  CK.css(`
  .kl-pad{position:relative;flex:1;display:flex;flex-direction:column;width:100%;min-height:380px;margin:0;padding:0;border:0;background:none;color:var(--mute);font:400 15px/1.4 var(--ui);text-align:left;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .kl-feld{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;min-height:260px;padding:16px;border:0;border-radius:var(--r3);background:var(--feld);color:var(--mute);font:400 17px/1.45 var(--ui);text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .kl-feld.unten{background:var(--line)}
  .kl-feld b{font:500 clamp(84px,17vh,120px)/1.1 var(--ui);color:var(--ink);font-variant-numeric:tabular-nums}
  .kl-pad.voll .kl-feld b{color:var(--acc)}
  .kl-fuss{display:flex;align-items:flex-end;flex-wrap:wrap;gap:16px clamp(28px,4vw,56px);padding:18px 0 4px;pointer-events:none}
  .kl-z b{display:block;min-width:2.2ch;font:500 32px/1.2 var(--ui);color:var(--ink);font-variant-numeric:tabular-nums}
  .kl-sk{position:relative;flex:1 1 260px;padding:23px 0;font-size:14px}
  .kl-sk .bal{display:block;height:6px;border-radius:3px;background:var(--line);overflow:hidden}
  .kl-sk .bal i{display:block;height:100%;background:var(--acc);transform:scaleX(0);transform-origin:left}
  .kl-sk .mk{position:absolute;white-space:nowrap;line-height:18px;height:18px;transform:translateX(calc(var(--a)*-100%))}
  .kl-sk .mk::after{content:"";position:absolute;width:2px;height:12px;margin-left:-1px;background:var(--ink);left:calc(var(--a)*100%)}
  .kl-sk .ob{top:0}.kl-sk .ob::after{top:20px}.kl-sk .un{bottom:0}.kl-sk .un::after{bottom:20px}
  .klick-verlauf .saeulen{display:flex;align-items:end;gap:3px;height:110px;margin-top:8px}.klick-verlauf i{flex:1;max-width:none;min-height:2px;background:var(--acc)}
  .g-doppelklick .dk{flex:1;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(20px,3vw,40px);min-height:0}
  .g-doppelklick .mess{display:flex;flex-direction:column;pointer-events:none}
  .g-doppelklick .spuren{flex:1;display:grid;grid-auto-rows:minmax(0,1fr);gap:6px}
  .g-doppelklick .spur{position:relative;display:block;min-height:18px;border-radius:var(--r1);background:var(--feld);overflow:hidden}
  .g-doppelklick .spur i{position:absolute;inset:0;transform:scaleX(0);transform-origin:left;background:var(--line)}
  .g-doppelklick .spur.lauf i{transform:scaleX(1);transition:transform var(--max) linear}
  .g-doppelklick .spur.da i{background:var(--acc)}
  .g-doppelklick .spur b{position:absolute;top:50%;translate:8px -50%;font:500 16px/1 var(--ui);color:var(--ink);font-variant-numeric:tabular-nums}
  .g-doppelklick .achse{display:flex;justify-content:space-between;font-size:14px;padding-top:6px}
  @media(max-width:760px){.kl-fuss{gap:10px 28px;padding-top:14px}.kl-sk{flex-basis:100%}.kl-z b{font-size:26px}.g-doppelklick .dk{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(190px,1fr) auto;gap:14px}.g-doppelklick .kl-feld{min-height:190px}.g-doppelklick .spuren{gap:4px}.g-doppelklick .spur b{font-size:14px}}
  @media(max-height:480px){.kl-pad{min-height:min(260px,calc(100dvh - 80px))}.kl-feld,.g-doppelklick .kl-feld{min-height:120px;padding:4px 16px}.kl-feld b{font-size:60px}.kl-fuss{padding-top:6px;flex-wrap:nowrap}.kl-z b{font-size:22px}.kl-sk{flex-basis:200px}.g-doppelklick .dk{grid-template-columns:1fr 1fr;grid-template-rows:none}.g-doppelklick .spur{min-height:9px}.g-doppelklick .spur b{font-size:13px}}`);

  const perSec = (times, secs) => { const b = Array(secs).fill(0); for (const t of times) b[Math.min(secs - 1, Math.floor(t / 1000))]++; const m = Math.max(1, ...b); return h(`<div class="klick-verlauf"><p class="mute">${T(`Pro Sekunde, höchster Balken ${m}`, `Per second, tallest bar ${m}`)}</p><div class="saeulen">${b.map(x => `<i style="height:${x / m * 100}%" title="${x}"></i>`).join('')}</div></div>`); };

  /* Fußzeile: Tempo, Restzeit und die Skala mit Ziel und Rekord. Die Skala zeigt das Tempo der letzten Sekunde. */
  const fuss = (ctx, secs, ziel) => {
    const best = ctx.best() || 0, max = Math.max(ziel * 1.25, best), mk = (k, v, t) => { const a = v / max; return `<span class="mk ${k}" style="left:${a * 100}%;--a:${a > .8 ? 1 : a < .2 ? 0 : .5}">${t} ${num(v, 1)}</span>`; };
    return `<span class="kl-fuss"><span class="kl-z"><b data-c>${num(0, 1)}</b>${T('pro Sekunde', 'per second')}</span><span class="kl-z"><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'seconds')}</span><span class="kl-sk" data-max="${max}">${best ? mk('ob', best, T('Rekord', 'Record')) : ''}<span class="bal"><i></i></span>${mk('un', ziel, T('Ziel', 'Target'))}</span></span>`;
  };
  const skala = (ctx, ziel) => { const i = $('.kl-sk .bal i', ctx.el), k = ziel / $('.kl-sk', ctx.el).dataset.max; return p => { i.style.transform = `scaleX(${Math.min(1, p * k).toFixed(3)})`; }; };
  const inhalt = (zahl, text) => `<b data-n>${zahl}</b><span data-hin>${text}</span>`; // Zahl und eine Zeile mitten im Feld

  /* Gemeinsamer Ablauf: zählt Anschläge in fester Zeit, der erste startet die Uhr. Die Stufe legt nur das Zieltempo fest.
     Solange das Tempo der letzten Sekunde über dem Ziel liegt, hat .kl-pad die Klasse voll. */
  const setz = (e, t) => { if (e.textContent !== t) e.textContent = t; }; // gleicher Text löst sonst trotzdem ein neues Layout aus
  const counter = (ctx, { secs, ziel, unit }) => {
    const q = k => $(`[data-${k}]`, ctx.el), uhrT = q('t'), N = q('n'), C = q('c'), H = q('hin'), pad = $('.kl-pad', ctx.el), zeig = skala(ctx, ziel), times = [], total = secs * 1000; let t0 = 0, ab = 0, voll = false, ueber = 0, letzt = 0;
    const end = () => {
      const cps = times.length / secs, gaps = times.slice(1).map((t, i) => t - times[i]);
      ctx.finish({ score: cps, facts: [[unit, num(times.length)], [T('Zeit über dem Zieltempo', 'Time above target pace'), num(ueber / 1000, 1) + ' s'], [T('Schnellster Abstand', 'Shortest gap'), gaps.length ? num(Math.min(...gaps)) + ' ms' : '–']], extra: secs > 1 ? perSec(times, secs) : null });
    };
    const loop = () => {
      const e = performance.now() - t0; if (e >= total) { end(); return false; }
      while (times[ab] < e - 1000) ab++;
      const p = (times.length - ab) / Math.max(.6, Math.min(1, e / 1000)) / ziel, v = p >= 1 && times.length > 2;
      if (v) ueber += e - letzt; letzt = e;
      if (v !== voll) { voll = v; pad.classList.toggle('voll', v); if (v) ctx.sound('erupt', .15); }
      setz(uhrT, num(Math.max(0, total - e) / 1000, 1)); setz(C, num(times.length / Math.max(.5, e / 1000), 1)); zeig(p);
    };
    feel.away(ctx, weg => { if (weg && t0) ctx.restart(); }); // halbe Runden im verborgenen Tab zählen nicht
    return e => {
      const jetzt = performance.now(), t = Math.min(jetzt, (e && e.timeStamp) || jetzt); // Zeitpunkt der Eingabe, nicht der Verarbeitung
      if (!t0) { t0 = t; H.textContent = unit; ctx.start(); ctx.frame(loop); ctx.after(end, total); }
      if (t - t0 >= total) return false;
      times.push(Math.max(0, t - t0)); N.textContent = times.length; ctx.sound('click'); if (times.length % 10 === 0) ctx.sound('combo', Math.min(15, times.length / 10)); return true;
    };
  };
  const keineTasten = (ctx, pad) => ctx.on(pad, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }); // sonst klickt die Tastatur mit

  // Das Feld wird beim Drücken kurz heller. Bewusst nur eine Stufe: Bei zehn Klicks pro Sekunde würde die Akzentfarbe flackern.
  const drueck = (ctx, feld) => { const auf = () => feld.classList.remove('unten'); for (const t of ['pointerup', 'pointercancel', 'blur']) ctx.on(window, t, auf); return { ab: () => feld.classList.add('unten'), auf }; };

  /* ================= CPS-Test ================= */
  const ZIEL = { leicht: 6, mittel: 9, schwer: 12 };
  CK.game({
    id: 'cps', key: 'C', name: T('CPS-Test', 'CPS Test'), group: 'click', quick: true, tags: ['speed'], desc: T('Klicks pro Sekunde', 'Clicks per second'), scoreLabel: T('Klicks pro Sekunde', 'Clicks per second'),
    how: T('Klick so schnell du kannst, ab dem ersten Klick läuft die Zeit. Über dem Zieltempo wird die Zahl farbig: 6 pro Sekunde auf Leicht, 9 auf Mittel, 12 auf Schwer.', 'Click as fast as you can, the clock starts with your first click. Above the target pace the number changes colour: 6 per second on Easy, 9 on Medium, 12 on Hard.'),
    icon: '<rect x="14" y="6" width="20" height="36" rx="10"/><path d="M24 6v13M14 19h20M6 10l4 3M6 22h4M42 10l-4 3M42 22h-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[1, '1 s'], [5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 5 }, { id: 'taste', label: T('Maustaste', 'Mouse button'), values: [['links', T('Links', 'Left')], ['rechts', T('Rechts', 'Right')]], def: 'links' }],
    variant: o => feel.key(`${o.zeit}-${o.taste}`, o.stufe),
    better: 'high', par: v => ZIEL[feel.hard(v)], format: v => num(v, 1) + ' CPS',
    mount(ctx) {
      const right = ctx.opts.taste === 'rechts', secs = ctx.opts.zeit;
      const ziel = ZIEL[ctx.opts.stufe], unit = T('Klicks', 'Clicks');
      ctx.el.innerHTML = `<button class="pad kl-pad"><span class="kl-feld">${inhalt(0, right ? T('Rechtsklick ins Feld. Die Zeit läuft ab dem ersten Klick.', 'Right-click the field. The clock starts with your first click.') : T('Klick ins Feld. Die Zeit läuft ab dem ersten Klick.', 'Click the field. The clock starts with your first click.'))}</span>${fuss(ctx, secs, ziel)}</button>`;
      const pad = $('.pad', ctx.el), D = drueck(ctx, $('.kl-feld', ctx.el)), tap = counter(ctx, { secs, ziel, unit });
      ctx.on(ctx.el, 'contextmenu', e => e.preventDefault());
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== (right ? 2 : 0)) return; if (tap(e)) D.ab(); });
      keineTasten(ctx, pad);
    }
  });

  /* ================= Leertaste ================= */
  const ZIEL_L = { leicht: 6, mittel: 8.5, schwer: 11 };
  CK.game({
    id: 'leertaste', key: 'L', name: T('Leertaste', 'Spacebar'), group: 'click', quick: true, tags: ['speed', 'keyboard'], desc: T('Anschläge pro Sekunde', 'Presses per second'), scoreLabel: T('Anschläge pro Sekunde', 'Presses per second'),
    how: T('Drück die Leertaste so schnell du kannst, ab dem ersten Anschlag läuft die Zeit. Die Stufe legt das Zieltempo fest. Gedrückt halten zählt nicht. Am Handy tippst du ins Feld.', 'Press the spacebar as fast as you can, the clock starts with your first press. The difficulty sets the target pace. Holding it down does not count. On a phone, tap the field.'),
    icon: '<rect x="4" y="18" width="40" height="16" rx="4"/><path d="M14 26v2h20v-2M24 4v8M20 9l4 4 4-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 10 }],
    variant: o => feel.key(String(o.zeit), o.stufe),
    better: 'high', par: v => ZIEL_L[feel.hard(v)], format: v => num(v, 1) + '/s',
    mount(ctx) {
      const secs = ctx.opts.zeit, ziel = ZIEL_L[ctx.opts.stufe];
      const unit = T('Anschläge', 'Presses'), finger = matchMedia('(pointer:coarse)').matches;
      ctx.el.innerHTML = `<div class="kl-pad"><button class="pad kl-feld">${inhalt(0, finger ? T('Tipp ins Feld. Die Zeit läuft ab dem ersten Tippen.', 'Tap the field. The clock starts with your first tap.') : T('Drück die Leertaste. Die Zeit läuft ab dem ersten Anschlag.', 'Press the spacebar. The clock starts with your first press.'))}</button>${fuss(ctx, secs, ziel)}</div>`;
      const pad = $('.pad', ctx.el), D = drueck(ctx, pad), tap = counter(ctx, { secs, ziel, unit }); let live = false;
      const hau = e => { live = true; D.ab(); tap(e); };
      // Vor dem Start gehört die Leertaste einem fokussierten Knopf oder Link, danach dem Spiel.
      const meins = e => e.code === 'Space' && !feel.fremd(ctx, e) && (live || !feel.knopf(e, pad));
      ctx.on(document, 'keydown', e => { if (!meins(e)) return; e.preventDefault(); if (!e.repeat) hau(e); });
      ctx.on(document, 'keyup', e => { if (e.code !== 'Space') return; if (meins(e)) e.preventDefault(); D.auf(); });
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType !== 'mouse') hau(e); }); ctx.on(pad, 'pointerleave', D.auf);
      ctx.on(pad, 'contextmenu', e => e.preventDefault()); keineTasten(ctx, pad);
    }
  });

  /* ================= Doppelklick: jeder Versuch ein Balken auf der Zeitachse, kurz ist gut ================= */
  const D = { leicht: { n: 5, max: 700, par: 160 }, mittel: { n: 10, max: 500, par: 120 }, schwer: { n: 10, max: 200, par: 105 } };
  CK.game({
    id: 'doppelklick', key: 'D', name: T('Doppelklick', 'Double Click'), group: 'click', quick: true, tags: ['speed', 'tool'], desc: T('Abstand messen, Maus prüfen', 'Measure the gap, check your mouse'), scoreLabel: T('Schnitt pro Doppelklick', 'Average per double click'),
    how: T('Gemessen wird der Abstand zwischen zwei Klicks, je kürzer, desto besser. Auf Schwer hast du nur 200 ms, und zu langsam kostet einen Treffer. Unter 40 ms schafft kaum ein Finger: Kommt das oft vor, prellt vielleicht deine Maus.', 'This measures the gap between two clicks, the shorter the better. On Hard you only have 200 ms, and being too slow costs you a hit. Hardly any finger gets under 40 ms: if you see that often, your mouse may be faulty.'),
    icon: '<path d="M18 14l20 14-9 2 5 9-5 3-5-9-6 6z"/><path d="M8 18a12 12 0 0 1 12-12M3 18A17 17 0 0 1 20 1" transform="translate(2 3)"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe),
    better: 'low', par: v => D[feel.hard(v)].par, format: v => num(v) + ' ms',
    mount(ctx) {
      const { n: N, max: MAX } = D[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', gaps = []; let first = 0, late = 0, alle = 0, prell = 0;
      const zahl = (k, v, t) => `<span class="kl-z"><b data-${k}>${v}</b>${t}</span>`;
      ctx.el.innerHTML = `<button class="pad kl-pad" style="--max:${MAX}ms"><span class="dk"><span class="kl-feld">${inhalt('–', T('Doppelklick ins Feld', 'Double-click the field'))}</span><span class="mess"><span class="spuren">${'<span class="spur"><i></i></span>'.repeat(N)}</span><span class="achse"><span>0 ms</span><span>${num(MAX / 2)} ms</span><span>${num(MAX)} ms</span></span></span></span><span class="kl-fuss">${zahl('z', `0/${N}`, T('Doppelklicks', 'Double clicks'))}${zahl('m', 0, T('zu langsam', 'too slow'))}</span></button>`;
      const pad = $('.pad', ctx.el), F = drueck(ctx, $('.kl-feld', ctx.el)), spuren = [...ctx.el.querySelectorAll('.spur')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      const spur = (i, d) => { const e = spuren[i]; if (!e) return; e.classList.remove('lauf', 'da'); $('b', e)?.remove(); const b = $('i', e); if (d === undefined) { b.style.cssText = ''; return; } e.classList.add('da'); b.style.transform = `scaleX(${Math.min(1, d / MAX)})`; const t = h(`<b>${num(d)}</b>`), f = d / MAX * 100; t.style.left = Math.min(84, f) + '%'; if (f > 84) t.style.color = 'var(--acci)'; e.append(t); };
      const zaehl = () => set('z', `${gaps.length}/${N}`), lauf = () => { const e = spuren[gaps.length]; if (!e) return; spur(gaps.length); void e.offsetWidth; e.classList.add('lauf'); };
      const zuSpaet = () => { set('m', ++late); ctx.sound('error'); spur(gaps.length); if (schwer && gaps.length) { gaps.pop(); spur(gaps.length); zaehl(); } };
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      keineTasten(ctx, pad); ctx.on(pad, 'contextmenu', e => e.preventDefault());
      feel.away(ctx, weg => { if (weg && first) { first = 0; spur(gaps.length); } });
      ctx.on(pad, 'pointerdown', e => {
        if (e.button || !e.isPrimary) return; // ein zweiter Finger ist kein zweiter Klick
        const t = Math.min(performance.now(), e.timeStamp || Infinity); ctx.start();
        if (first && t - first <= MAX) {
          const d = Math.max(1, t - first); first = 0; spur(gaps.length, d); gaps.push(d); alle++; if (d < 40) prell++; zaehl(); set('n', num(d)); set('hin', T('ms Abstand', 'ms gap'));
          ctx.sound('combo', gaps.length); F.ab();
          if (gaps.length === N) ctx.finish({ score: mean(gaps), facts: [[T('Schnellster', 'Fastest'), num(Math.min(...gaps)) + ' ms'], [T('Langsamster', 'Slowest'), num(Math.max(...gaps)) + ' ms'], [T('Zu langsam', 'Too slow'), late], [T('Unter 40 ms', 'Under 40 ms'), prell]], note: prell >= 3 ? T(`${prell} von ${alle} Abständen lagen unter 40 ms. Deine Maus könnte prellen, also aus einem Klick zwei machen.`, `${prell} of ${alle} gaps were under 40 ms. Your mouse may be turning one click into two.`) : T('Keine Hinweise auf eine prellende Maus.', 'No sign of a faulty mouse.') });
          return;
        }
        if (first) zuSpaet(); else ctx.sound('click');
        first = t; lauf(); F.ab();
      });
    }
  });
}
