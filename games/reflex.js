/* Reflexdschungel: Aim-Trainer, Reaktion, Verfolgen */
{
  const { T, h, num, $, feel } = CK, rand = () => CK.rand();
  const ms = v => num(v) + ' ms', mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const zeig = feel.zeig;
  CK.css(`
  .g-aim .feld,.g-verfolgen .feld{flex:1;position:relative;min-height:320px;overflow:hidden;background:radial-gradient(80% 90% at 50% 46%,color-mix(in srgb,var(--reflex),var(--reflexi) 52%),color-mix(in srgb,var(--reflex),var(--reflexi) 76%));user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
  .g-aim .feld{cursor:crosshair}
  .g-aim .wald,.g-verfolgen .wald{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .g-aim .hud div,.g-verfolgen .hud div{min-width:84px}
  .g-aim .tipp,.g-verfolgen .tipp{position:absolute;left:12px;right:12px;top:calc(50% + 74px);text-align:center;font-weight:600;font-size:18px;pointer-events:none}
  .g-aim .tipp span,.g-verfolgen .tipp span{display:inline-block;background:var(--bar);color:var(--bari);border-radius:16px;padding:8px 18px 10px}
  .g-aim .ziel{position:absolute;pointer-events:none;border-radius:50%;box-shadow:0 0 0 5px color-mix(in srgb,var(--rock),transparent 35%)}
  .g-aim .ziel svg{display:block;width:100%;height:100%;overflow:visible}
  .g-aim .ziel.frisch svg{animation:aimneu .13s ease-out}
  @keyframes aimneu{from{transform:scale(.55)}}
  .g-aim .weg{position:absolute;border-radius:50%;border:5px solid var(--sun);pointer-events:none;animation:aimweg .34s ease-out forwards}
  @keyframes aimweg{to{transform:scale(1.5);opacity:0}}
  .g-aim .zeit{position:absolute;transform:translate(-50%,-50%);font:400 19px var(--display);color:var(--bari);background:var(--bar);border-radius:10px;padding:2px 8px 4px;pointer-events:none;white-space:nowrap;animation:aimzeit .6s ease-in forwards}
  @keyframes aimzeit{60%{opacity:1}to{opacity:0}}
  .g-aim .fehl{position:absolute;width:26px;height:26px;margin:-13px;pointer-events:none;fill:none;stroke:var(--bari);stroke-width:4;stroke-linecap:round}
  .aimkarte{display:flex;align-items:center;gap:16px 24px;flex-wrap:wrap}
  .aimkarte svg{width:168px;height:168px;flex:none}
  .aimkarte div{flex:1 1 200px;max-width:46ch}
  .aimkarte p{margin-top:6px}

  .g-reaktion .rfeld{position:relative;flex:1;min-height:320px;padding:20px;border:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;background:color-mix(in srgb,var(--reflex),var(--reflexi) 64%);color:var(--bari);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .g-reaktion .rfeld::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 70% at 50% 45%,transparent 55%,color-mix(in srgb,var(--reflexi),transparent 45%) 130%)}
  .g-reaktion .rfeld[data-z=signal]::before{background:radial-gradient(60% 70% at 50% 45%,var(--sun),transparent 78%)}
  .g-reaktion .rfeld>*{position:relative}
  .g-reaktion .lichtung{position:absolute;inset:auto 0 0;width:100%;height:100%;pointer-events:none;opacity:.55;color:var(--reflexi)}
  .g-reaktion .buehne{position:relative;flex:1;display:flex;min-height:320px}
  .g-reaktion .rfeld svg{width:min(200px,38vw);height:auto;overflow:visible}
  .g-reaktion .rfeld b{font:400 clamp(30px,6vw,54px)/1.05 var(--display);font-variant-numeric:tabular-nums}
  .g-reaktion .rfeld span{font-size:18px;font-weight:500;max-width:36ch}
  .g-reaktion .rfeld[data-z=warten]{background:color-mix(in srgb,var(--reflex),var(--reflexi) 82%)}
  .g-reaktion .rfeld[data-z=signal]{background:var(--lava);color:var(--bar)}
  .g-reaktion .rfeld[data-z=signal] b{font-size:clamp(56px,12vw,112px)}
  .g-reaktion .rfeld[data-z=frueh]{background:var(--c3);color:var(--c3i)}
  .g-reaktion .taeusch{position:absolute;width:112px;height:112px;border-radius:50%;background:var(--type);box-shadow:0 0 0 16px color-mix(in srgb,var(--type),transparent 60%);pointer-events:none}
  .g-reaktion .reihe{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;padding:14px 16px 18px;margin:0;list-style:none}
  .g-reaktion .reihe li{text-align:center;border-radius:14px;padding:7px 2px;background:var(--deep);color:var(--mute);font-size:14px;line-height:1.3;font-variant-numeric:tabular-nums}
  .g-reaktion .reihe b{display:block;font:400 19px/1.3 var(--display);color:var(--ink)}
  .g-reaktion .reihe li.dran{box-shadow:inset 0 0 0 3px var(--zone)}
  .g-reaktion .laut{padding:0 22px 12px;color:var(--mute);font-size:15px}

  .g-verfolgen .ball{position:absolute;left:0;top:0;width:var(--d);height:var(--d);pointer-events:none;will-change:transform}
  .g-verfolgen .ball svg{display:block;width:100%;height:100%;overflow:visible}
  .g-verfolgen .ball .k{fill:color-mix(in srgb,var(--sun),transparent 82%);stroke:var(--sun);stroke-width:4;stroke-dasharray:9 8.36}
  .g-verfolgen .ball .f{fill:none;stroke:var(--bari);stroke-width:7;stroke-linecap:round}
  .g-verfolgen .ball.drauf .k{fill:var(--lava);stroke:var(--lava);stroke-dasharray:none}
  .g-verfolgen .drann{position:absolute;left:14px;top:12px;font-weight:700;font-size:17px;pointer-events:none;border-radius:12px;padding:4px 12px 6px;background:var(--lava);color:var(--rock)}
  .g-verfolgen .drann.ab{background:var(--bar);color:var(--bari)}
  .vfverlauf .fl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;margin-top:8px;color:var(--mute);font-size:13px;line-height:1}
  .vfverlauf .y{display:flex;flex-direction:column;justify-content:space-between;text-align:right}
  .vfverlauf .b{display:flex;align-items:end;gap:3px;height:110px;border-block:2px solid var(--line)}
  .vfverlauf .b i{flex:1;background:var(--zone);border-radius:4px 4px 0 0;min-height:1px}
  .vfverlauf .x{grid-column:2;display:flex;justify-content:space-between;margin-top:3px}
  @media(max-width:480px){.g-aim .hud,.g-verfolgen .hud{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between}.g-aim .hud div,.g-verfolgen .hud div{min-width:0}.g-aim .hud b,.g-verfolgen .hud b{font-size:23px}.g-reaktion .reihe{padding:10px 8px;gap:6px}.g-reaktion .laut{padding-inline:12px}}`);
  // Dschungelrand: zwei Blattebenen, die Mitte bleibt frei
  const WALD = feel.bild('wald');

  /* ---------- Aim-Trainer ---------- */
  const karte = (hits, d) => {
    const mx = mean(hits.map(p => p.x)), my = mean(hits.map(p => p.y)), px = v => Math.round(Math.abs(v) * d / 2);
    const lr = px(mx) ? T(`${px(mx)} px zu weit ${mx < 0 ? 'links' : 'rechts'}`, `${px(mx)} px too far ${mx < 0 ? 'left' : 'right'}`) : '', ou = px(my) ? T(`${px(my)} px zu ${my < 0 ? 'hoch' : 'tief'}`, `${px(my)} px too ${my < 0 ? 'high' : 'low'}`) : '';
    const lage = lr || ou ? T(`Im Schnitt triffst du ${[lr, ou].filter(Boolean).join(' und ')}.`, `On average you hit ${[lr, ou].filter(Boolean).join(' and ')}.`) : T('Im Schnitt triffst du genau die Mitte.', 'On average you hit the exact centre.');
    return h(`<div class="aimkarte"><svg viewBox="-54 -54 108 108" role="img" aria-label="${T(`Trefferkarte. ${lage}`, `Hit map. ${lage}`)}"><circle r="50" fill="var(--deep)" stroke="var(--mute)" stroke-width="1.5"/><g fill="none" stroke="var(--mute)" stroke-width="1"><circle r="33"/><circle r="16"/></g><g fill="var(--ink)" fill-opacity=".65">${hits.map(p => `<circle cx="${(p.x * 50).toFixed(1)}" cy="${(p.y * 50).toFixed(1)}" r="2.6"/>`).join('')}</g><g transform="translate(${(mx * 50).toFixed(1)} ${(my * 50).toFixed(1)})" stroke-linecap="round"><path d="M-8 0H8M0-8V8" stroke="var(--deep)" stroke-width="7"/><path d="M-8 0H8M0-8V8" stroke="var(--acc)" stroke-width="3.5"/></g></svg><div><h3>${T('Trefferkarte', 'Hit map')}</h3><p>${lage}</p><p class="mute">${T('Jeder Punkt ist ein Treffer innerhalb der Scheibe, das Kreuz ist ihr Mittelpunkt.', 'Each dot is a hit inside the target, the cross is their average.')}</p></div></div>`);
  };

  // Früchte und Käfer füllen den Kreis (Radius 50) ganz aus: Was wie ein Treffer aussieht, ist einer.
  const FRUCHT = [
    '<circle r="50" fill="var(--click)"/><path d="M-50 0a50 50 0 0 0 100 0Q40 36 0 36T-50 0z" fill="#1a0410" opacity=".22"/><circle r="17" fill="var(--c1)"/><circle r="7" fill="var(--rock)"/><path d="M0-38q-4-22 20-26 2 22-20 26z" fill="var(--reflex)"/>',
    '<circle r="50" fill="var(--reflex)"/><circle r="40" fill="var(--c1)"/><circle r="17" fill="var(--sun)"/><g fill="var(--rock)"><circle cx="0" cy="-26" r="4"/><circle cx="25" cy="-8" r="4"/><circle cx="15" cy="21" r="4"/><circle cx="-15" cy="21" r="4"/><circle cx="-25" cy="-8" r="4"/></g>',
    '<circle r="50" fill="var(--mind)"/><path d="M-50 0a50 50 0 0 0 100 0Q40 36 0 36T-50 0z" fill="#1a0410" opacity=".2"/><path d="M-36-34L36 34M36-34L-36 34M0-50V50M-50 0H50" stroke="var(--rock2)" stroke-width="4" opacity=".5"/><circle r="17" fill="var(--click)"/><path d="M-16-42q16-34 32 0z" fill="var(--reflex)"/>'];
  const KAEFER = c => `<g stroke="var(--c1)" stroke-width="7" stroke-linecap="round"><path d="M-44-26l-18-10M-50 2h-18M-44 28l-18 12M44-26l18-10M50 2h18M44 28l18 12"/></g><circle r="50" fill="${c}"/><path d="M-41-29a50 50 0 0 1 82 0Q0-6-41-29z" fill="var(--rock)"/><path d="M0-18V50" stroke="var(--rock)" stroke-width="5"/><circle cx="-14" cy="-36" r="5" fill="var(--c1)"/><circle cx="14" cy="-36" r="5" fill="var(--c1)"/><circle r="15" cy="4" fill="var(--c1)"/><circle cx="-27" cy="16" r="7" fill="var(--rock)"/><circle cx="27" cy="16" r="7" fill="var(--rock)"/>`;
  const bildZiel = (kaefer, i) => `<svg viewBox="-50 -50 100 100">${kaefer ? KAEFER(['var(--mind)', 'var(--click)', 'var(--type)'][i % 3]) : FRUCHT[i % 3]}</svg>`;
  const ALT = { leicht: 'gross', mittel: 'mittel', schwer: 'klein' }; // frühere Option „Größe“, ihre Rekorde gelten weiter

  CK.game({
    id: 'aim', key: 'M', name: T('Aim-Trainer', 'Aim Trainer'), group: 'reflex', tags: ['mouse'], desc: T('Früchte und Käfer treffen', 'Hit fruit and beetles'), scoreLabel: T('Schnitt pro Ziel', 'Average per target'),
    how: T('Triff die Früchte so schnell du kannst. Die erste in der Mitte startet nur die Uhr. Auf Leicht sind sie groß, auf Schwer klein. Käfer krabbeln dabei auch noch weg.', 'Hit the fruit as fast as you can. The first one in the middle only starts the clock. They are large on Easy and small on Hard. Beetles crawl away while you aim.'),
    icon: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 3v11M24 34v11M3 24h11M34 24h11"/>',
    opts: [feel.stufe(), { id: 'ziele', label: T('Ziele', 'Targets'), values: [[15, '15'], [30, '30'], [60, '60']], def: 30 }, { id: 'art', label: T('Beute', 'Prey'), values: [['frucht', T('Früchte', 'Fruit')], ['kaefer', T('Käfer', 'Beetles')]], def: 'frucht' }],
    variant: o => `${o.ziele}-${ALT[o.stufe]}${o.art === 'kaefer' ? '-kaefer' : ''}`,
    better: 'low', par: v => (v.includes('klein') ? 560 : v.includes('gross') ? 420 : 480) + (v.endsWith('kaefer') ? 50 : 0), format: ms,
    mount(ctx) {
      const N = ctx.opts.ziele, kaefer = ctx.opts.art === 'kaefer', d = { schwer: 44, mittel: 68, leicht: 100 }[ctx.opts.stufe], times = [], hits = [];
      ctx.el.innerHTML = `<div class="hud"><div><b data-n>0/${N}</b>${T('Treffer', 'Hits')}</div><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlklicks', 'Misses')}</div></div><div class="feld">${WALD}<p class="tipp"><span></span></p></div>`;
      const feld = $('.feld', ctx.el), tipp = $('.tipp', ctx.el), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let ziel, last = 0, miss = 0, serie = 0, best = 0, nr = 0, pos = { x: .5, y: .5 }, lauf = null;
      // Lage als Anteil des freien Platzes: So bleibt das Ziel auch bei neuer Fenstergröße ganz im Feld.
      const lege = (e, p) => { e.style.left = `calc((100% - ${d}px)*${p.x})`; e.style.top = `calc((100% - ${d}px)*${p.y})`; };
      const put = (e, p) => { e.style.width = e.style.height = d + 'px'; lege(e, p); feld.append(e); return e; };
      const neuesZiel = neu => put(h(`<i class="ziel${neu && !ctx.reduced ? ' frisch' : ''}">${bildZiel(kaefer, nr++)}</i>`), pos);
      const mitte = text => { if (ziel) ziel.remove(); last = 0; lauf = null; pos = { x: .5, y: .5 }; ziel = neuesZiel(false); tipp.firstChild.textContent = text; tipp.hidden = false; };
      const next = () => {
        const w = feld.clientWidth - d, hh = feld.clientHeight - d; let p, far = -1;
        for (let i = 0; i < 30 && far < d * 1.5; i++) { const q = { x: .01 + rand() * .98, y: .01 + rand() * .98 }, a = Math.hypot((q.x - pos.x) * w, (q.y - pos.y) * hh); if (a > far) { far = a; p = q; } }
        pos = p; ziel = neuesZiel(true); if (kaefer) { const a = rand() * 6.283; lauf = { x: Math.cos(a), y: Math.sin(a) }; }
      };
      const mark = (e, x, y, t) => { e.style.left = x + 'px'; e.style.top = y + 'px'; feld.append(e); ctx.after(() => e.remove(), t); };
      mitte(kaefer ? T('Triff den Käfer, dann geht es los', 'Hit the beetle to begin') : T('Triff die Frucht, dann geht es los', 'Hit the fruit to begin')); ctx.frame(() => { zeig(ctx); return false; });
      if (kaefer) ctx.frame(dt => { // 90 px pro Sekunde, am Rand kehren sie um
        if (!last || !lauf) return; const w = Math.max(1, feld.clientWidth - d), hh = Math.max(1, feld.clientHeight - d);
        for (const [k, l] of [['x', w], ['y', hh]]) { pos[k] += lauf[k] * 90 * dt / 1000 / l; if (pos[k] < 0 || pos[k] > 1) { pos[k] = Math.min(1, Math.max(0, pos[k])); lauf[k] *= -1; } } lege(ziel, pos);
      });
      feel.away(ctx, weg => { if (weg && last) mitte(T('Pause. Triff die Mitte, dann geht es weiter', 'Paused. Hit the middle to continue')); });
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      ctx.on(feld, 'pointerdown', e => {
        if (e.button) return; const now = Math.min(performance.now(), e.timeStamp || Infinity), z = ziel.getBoundingClientRect(), f = feld.getBoundingClientRect();
        const x = (e.clientX - z.left - z.width / 2) / (d / 2), y = (e.clientY - z.top - z.height / 2) / (d / 2), fx = e.clientX - f.left, fy = e.clientY - f.top;
        if (Math.hypot(x, y) > 1) {
          if (!last) return; set('f', ++miss); serie = 0; ctx.sound('error');
          mark(h('<svg class="fehl" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16"/></svg>'), fx, fy, 450); return;
        }
        ziel.remove();
        if (last) {
          times.push(Math.max(1, now - last)); hits.push({ x, y }); best = Math.max(best, ++serie); ctx.sound('hit'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); set('n', `${times.length}/${N}`); set('s', ms(mean(times)));
          feel.burst({ x: z.left + z.width / 2, y: z.top + z.height / 2 }, { n: serie % 5 === 0 ? 26 : 11, power: .8 });
          if (times.length === N) return ctx.finish({ score: mean(times), facts: [[T('Genauigkeit', 'Accuracy'), num(N / (N + miss) * 100) + ' %'], [T('Beste Serie ohne Fehlklick', 'Best streak without a miss'), best], [T('Schnellstes', 'Fastest'), ms(Math.min(...times))], [T('Langsamstes', 'Slowest'), ms(Math.max(...times))], [T('Fehlklicks', 'Misses'), num(miss)]], extra: karte(hits, d) });
        } else { ctx.sound('go'); ctx.start(); tipp.hidden = true; zeig(ctx); }
        if (!ctx.reduced) {
          const g = put(h('<i class="weg"></i>'), pos); ctx.after(() => g.remove(), 340);
          if (last) { const t = h('<span class="zeit"></span>'); t.textContent = num(times[times.length - 1]); mark(t, Math.max(30, Math.min(f.width - 30, z.left - f.left + z.width / 2)), z.top - f.top + z.height / 2, 600); }
        }
        last = now; next();
      });
    }
  });

  /* ---------- Reaktion: die Blüte geht auf ---------- */
  const blatt = (n, r, w, f) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${i * 360 / n})" d="M0 0Q${-w}-${r * .6} 0-${r}Q${w}-${r * .6} 0 0z" fill="${f}"/>`).join('');
  const STIEL = '<path d="M-6 20h12l4 84h-20zM0 80q-46 4-62-32 44-10 62 32zM0 66q46 0 58-36-44-6-58 36z" fill="var(--reflex)"/>';
  const pic = inner => `<svg viewBox="-100 -100 200 200" aria-hidden="true">${inner}</svg>`;
  const KNOSPE = STIEL + '<path d="M0-62q44 40 30 74-10 24-30 24t-30-24q-14-34 30-74z" fill="var(--click)"/><path d="M0-62q-18 50 0 98 18-48 0-98z" fill="#1a0410" opacity=".28"/>';
  const PIC = {
    start: pic(KNOSPE), warten: pic(KNOSPE), ohr: pic(`${KNOSPE}<path d="M52-52a40 40 0 0 1 0 54M70-68a64 64 0 0 1 0 88" fill="none" stroke="var(--bari)" stroke-width="9" stroke-linecap="round"/>`),
    signal: pic(blatt(9, 98, 42, 'var(--c1)') + blatt(9, 62, 26, 'var(--click)') + '<circle r="24" fill="var(--rock)"/>'),
    frueh: pic(STIEL + '<path d="M-6 26q-50-4-56-52 40-8 60 20 10-40 46-44 12 50-30 74z" fill="var(--click)"/><path d="M-30-86l60 60M30-86l-60 60" stroke="var(--bari)" stroke-width="13" stroke-linecap="round"/>'),
    gut: pic(blatt(7, 78, 36, 'var(--click)') + '<circle r="38" fill="var(--sun)"/><path d="M-17 1l12 13 23-27" fill="none" stroke="var(--rock)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')
  };
  // Farne am Rand liegen über dem Feld, fangen aber keine Klicks und ändern sich beim Signal nicht.
  const { farn, svg: malSvg } = feel.bild('teile'), LICHTUNG = malSvg('lichtung', farn(-20, 426, 250, -52, 'currentColor') + farn(-20, 430, 220, -18, 'currentColor') + farn(-20, 250, 170, -10, 'currentColor') + `<g transform="translate(1000 0) scale(-1 1)">${farn(-20, 426, 260, -50, 'currentColor') + farn(-20, 430, 220, -16, 'currentColor') + farn(-20, 240, 180, -8, 'currentColor')}</g>`);
  const WART = { leicht: [1000, 1200], mittel: [1200, 2800], schwer: [1000, 4500] }; // Mindestwartezeit und Spielraum in ms
  CK.game({
    id: 'reaktion', key: 'E', name: T('Reaktion', 'Reaction'), group: 'reflex', quick: true, tags: ['mouse', 'keyboard'], desc: T('Sofort drücken, wenn sie blüht', 'Press the moment it blooms'), scoreLabel: T('Schnitt aus 5 Versuchen', 'Average of 5 tries'),
    how: T('Sobald die Blüte aufgeht, drückst du: Klick, Tipp oder Leertaste. Zu früh heißt nochmal. Auf Schwer wartest du länger, und Irrlichter wollen dich täuschen.', 'Press as soon as the flower opens: click, tap or space. Too early means try again. On Hard you wait longer, and will-o’-the-wisps try to fool you.'),
    icon: '<circle cx="24" cy="27" r="16"/><path d="M19 3h10M24 3v8M36 13l4-4M26 18l-6 10h8l-5 9"/>',
    opts: [feel.stufe(), { id: 'signal', label: 'Signal', values: [['farbe', T('Farbe', 'Colour')], ['ton', T('Ton', 'Sound')]], def: 'farbe' }],
    variant: o => feel.key(o.signal, o.stufe),
    better: 'low', par: v => ({ leicht: 220, mittel: 230, schwer: 260 })[feel.hard(v)], format: ms,
    mount(ctx) {
      const N = 5, S = ctx.opts.stufe, ton = ctx.opts.signal === 'ton', stumm = ton && !(CK.S.cfg.vol > 0), sicht = !ton || stumm, times = [];
      ctx.el.innerHTML = `<div class="hud"><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlstarts', 'False starts')}</div></div>${stumm ? `<p class="laut">${T('Der Ton ist aus, deshalb kommt zusätzlich ein Farbsignal. Lauter stellst du ihn in den Optionen.', 'Sound is off, so you also get a colour signal. Turn it up in the options.')}</p>` : ''}<div class="buehne"><button class="rfeld" type="button"></button>${LICHTUNG}</div><ol class="reihe" style="--n:${N}">${Array.from({ length: N }, (_, i) => `<li><b>–</b>${i + 1}.</li>`).join('')}</ol>`;
      const feld = $('.rfeld', ctx.el), slots = [...ctx.el.querySelectorAll('.reihe li')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let z = '', t0 = 0, runde = 0, sperre = 0, fehl = 0;
      const show = (zustand, bild, big, small = '') => { z = zustand; feld.dataset.z = zustand; feld.innerHTML = `${PIC[bild]}<b>${big}</b>${small && `<span>${small}</span>`}`; slots.forEach((s, i) => s.classList.toggle('dran', i === times.length)); };
      const irrlicht = r => { if (r !== runde || z !== 'warten') return; if (!sicht) return ctx.sound('tick'); const e = h('<i class="taeusch"></i>'); e.style.left = 6 + Math.random() * 60 + '%'; e.style.top = 8 + Math.random() * 55 + '%'; feld.append(e); ctx.after(() => e.remove(), 260); };
      const warten = () => {
        const r = ++runde; ctx.start(); ctx.sound('click');
        show('warten', ton && !stumm ? 'ohr' : 'warten', T('Warten', 'Wait'), ton && !stumm ? T('Drück, sobald du den Ton hörst.', 'Press when you hear the sound.') : T('Drück, sobald „Jetzt!“ erscheint.', 'Press when “Now!” appears.'));
        const dauer = WART[S][0] + rand() * WART[S][1];
        if (S === 'schwer') for (let i = 0, t = 500 + rand() * 900; i < 3 && t < dauer - 420; i++, t += 700 + rand() * 1200) ctx.after(() => irrlicht(r), t);
        // Erst im nächsten Bild umschalten und die Zeit nehmen: Dieses Bild zeigt das Signal.
        ctx.after(() => { if (r === runde) ctx.frame(() => {
          if (r !== runde) return false;
          if (sicht) show('signal', 'signal', T('Jetzt!', 'Now!')); else z = 'signal';
          if (ton) ctx.sound('go'); t0 = performance.now();
          if (!sicht) ctx.after(() => { if (r === runde && z === 'signal') { runde++; show('pause', 'ohr', T('Nichts gehört?', 'Heard nothing?'), T('Prüf die Lautstärke und drück dann für einen neuen Versuch.', 'Check the volume, then press for a new try.')); } }, 3000);
          return false;
        }); }, dauer);
      };
      const drueck = e => {
        const t = Math.min(performance.now(), e.timeStamp || Infinity);
        if (z === 'ende' || t < sperre) return;
        if (z === 'warten' || (z === 'signal' && t - t0 < 80)) { // unter 80 ms ist geraten
          runde++; set('f', ++fehl); ctx.sound('error'); sperre = t + 350; feel.shake(feld.firstElementChild, .5); return show('frueh', 'frueh', T('Zu früh', 'Too early'), T('Der Versuch zählt nicht. Drück für einen neuen.', 'That try does not count. Press for a new one.'));
        }
        if (z !== 'signal') return warten();
        runde++; const v = t - t0; slots[times.length].firstElementChild.textContent = num(v); times.push(v); sperre = t + 350; set('s', ms(mean(times)));
        ctx.sound('combo', v < 200 ? 8 : v < 260 ? 5 : 2);
        if (times.length < N) show('pause', 'gut', ms(v), T('Drück für den nächsten Versuch.', 'Press for the next try.')); else show('ende', 'gut', ms(v), T('Geschafft.', 'Done.'));
        feel.burst(feld.firstElementChild, { n: v < 200 ? 34 : 16 }); if (times.length < N) return;
        ctx.after(() => { const m = mean(times); ctx.finish({ score: m, facts: [[T('Bester', 'Best'), ms(Math.min(...times))], [T('Schlechtester', 'Worst'), ms(Math.max(...times))], [T('Streuung', 'Spread'), '± ' + ms(Math.sqrt(mean(times.map(x => (x - m) ** 2))))], [T('Fehlstarts', 'False starts'), num(fehl)]], note: ton && !stumm ? T('Kopfhörer mit Bluetooth geben den Ton verzögert aus. Mit Kabel misst du genauer.', 'Bluetooth headphones play sound with a delay. Wired ones measure more accurately.') : '' }); }, 700);
      };
      show('start', 'start', 'Start', T('Klick hier oder drück die Leertaste.', 'Click here or press space.')); ctx.frame(() => { zeig(ctx); return false; });
      // Wer den Tab verlässt, bekommt den Versuch weder gewertet noch als Fehlstart angerechnet.
      feel.away(ctx, weg => { if (weg && (z === 'warten' || z === 'signal')) { runde++; show('pause', 'start', T('Pause', 'Paused'), T('Drück für einen neuen Versuch.', 'Press for a new try.')); } });
      ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) drueck(e); });
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      const leer = e => e.code === 'Space' && !e.ctrlKey && !e.altKey && !e.metaKey && !feel.fremd(ctx, e) && !(z === 'start' && feel.knopf(e, feld));
      ctx.on(document, 'keydown', e => { if (!leer(e)) return; e.preventDefault(); if (!e.repeat) drueck(e); });
      ctx.on(document, 'keyup', e => { if (leer(e)) e.preventDefault(); });
      ctx.on(feld, 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) drueck(e); } });
    }
  });

  /* ---------- Verfolgen: Finger am Glühkäfer ---------- */
  const verlauf = (b, secs) => { const s = secs / b.length, p = b.map(x => Math.min(100, Math.round(x / s / 10))); return h(`<div class="vfverlauf"><h3>${T('Zeit auf dem Ziel im Verlauf', 'Time on target over the round')}</h3><div class="fl"><div class="y"><span>100 %</span><span>50 %</span><span>0 %</span></div><div class="b" role="img" aria-label="${T(`Anteil auf dem Ziel, ein Balken je ${s === 1 ? 'Sekunde' : s + ' Sekunden'}: ${p.join(', ')} Prozent`, `Share on target, one bar per ${s} s: ${p.join(', ')} percent`)}">${p.map((x, i) => `<i style="height:${x}%" title="${i * s}–${(i + 1) * s} s: ${x} %"></i>`).join('')}</div><div class="x"><span>0 s</span><span>${secs / 2} s</span><span>${secs} s</span></div></div></div>`); };

  CK.game({
    id: 'verfolgen', key: 'V', name: T('Verfolgen', 'Tracking'), group: 'reflex', tags: ['mouse'], desc: T('Dem Glühkäfer folgen', 'Follow the firefly'), scoreLabel: T('Zeit auf dem Ziel', 'Time on target'),
    how: T('Halt den Zeiger auf dem Glühkäfer, er wird langsam schneller. Am Handy ziehst du mit dem Finger. Auf Leicht ist er groß und gemütlich, auf Schwer deutlich flotter.', 'Keep the pointer on the firefly while it slowly speeds up. On a phone, drag with your finger. On Easy it is big and lazy, on Hard a lot faster.'),
    icon: '<path d="M4 38c9 2 6-15 14-15 5 0 3 9 8 8" stroke-dasharray="4 4"/><circle cx="33" cy="19" r="11"/><path d="M33 19l10 21-6-2-3 6z" fill="none"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[20, '20 s'], [40, '40 s']], def: 20 }],
    variant: o => `${o.zeit}-${{ leicht: 'leicht', mittel: 'ruhig', schwer: 'schnell' }[o.stufe]}`, // Rekorde der früheren Option „Tempo“ gelten weiter
    better: 'high', par: v => v.endsWith('schnell') ? 70 : v.endsWith('leicht') ? 88 : 80, format: v => num(v, 1) + ' %',
    mount(ctx) {
      const secs = ctx.opts.zeit, total = secs * 1000, D = ctx.opts.stufe === 'leicht' ? 110 : 84, HALT = 500, fast = { leicht: .55, mittel: .8, schwer: 1.2 }[ctx.opts.stufe];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-p>–</b>${T('auf dem Ziel', 'on target')}</div><div><b data-l>${num(0, 1)} s</b>${T('am Stück', 'in a row')}</div></div><div class="feld">${WALD}<div class="ball" style="--d:${D}px"><svg viewBox="0 0 84 84"><circle class="k" cx="42" cy="42" r="40"/><path d="M42 34Q20 10 12 26q-4 14 24 18zM42 34Q64 10 72 26q4 14-24 18z" fill="var(--bari)" opacity=".85"/><ellipse cx="42" cy="46" rx="11" ry="17" fill="var(--rock)"/><path d="M31.500 49a11 14 0 0 0 21 0z" fill="var(--sun)"/><circle cx="42" cy="27" r="7" fill="var(--rock)"/><circle class="f" cx="42" cy="42" r="40" pathLength="100" stroke-dasharray="0 200" transform="rotate(-90 42 42)"/></svg></div><p class="tipp"><span>${T('Geh auf den Käfer und bleib kurz drauf', 'Move onto the firefly and stay there for a moment')}</span></p><div class="drann" hidden></div></div>`;
      const feld = $('.feld', ctx.el), ball = $('.ball', ctx.el), ring = $('.f', ctx.el), lage = $('.drann', ctx.el), uhrT = $('[data-t]', ctx.el), P = $('[data-p]', ctx.el), L = $('[data-l]', ctx.el);
      // Bahn: je Achse drei Schwingungen mit zufälligem Tempo. Sie starten in der Mitte und wiederholen sich praktisch nie.
      const achse = () => [[.5, .55], [.3, .95], [.2, 1.6]].map(([g, f]) => ({ g, f: f * (.85 + rand() * .3) * (rand() < .5 ? -1 : 1), a: 0 }));
      const ax = achse(), ay = achse(), ort = a => .5 + .5 * Math.sin(Math.PI / 2 * a.reduce((s, o) => s + o.g * Math.sin(o.a), 0));
      const N = 20, balken = Array(N).fill(0); let maus = null, laeuft = false, halt = 0, zeit = 0, drauf = 0, serie = 0, lang = 0, abst = 0, abstZeit = 0, finger = null, stolz = 0;
      // Es zählt der Finger, der zuletzt aufs Feld kam, egal ob schon ein anderer (die haltende Hand) auf dem Glas liegt.
      const merk = e => { if (e.pointerType === 'mouse' || e.pointerId === finger) maus = { x: e.clientX, y: e.clientY }; }, weg = e => { if (e.pointerId === finger) finger = maus = null; };
      ctx.on(feld, 'pointerdown', e => { if (e.pointerType !== 'mouse') finger = e.pointerId; merk(e); }); ctx.on(document, 'pointermove', merk);
      ctx.on(window, 'blur', () => { finger = maus = null; });
      ctx.on(document, 'pointerup', weg); ctx.on(document, 'pointercancel', weg); ctx.on(document.documentElement, 'pointerleave', () => maus = null);
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      ctx.frame(() => { zeig(ctx); return false; });
      ctx.frame(dt => {
        const r = feld.getBoundingClientRect(), w = r.width, hh = r.height;
        if (laeuft) {
          dt = Math.min(dt, total - zeit);
          // Sanft anfahren, dann bis 1,7-fach schneller. Kleine Felder gleichen kurze Wege durch Tempo aus.
          const v = fast * Math.min(1, zeit / 1000) * (1 + .7 * zeit / total) * Math.min(1.6, Math.max(1, Math.sqrt(900 / w))) * dt / 1000;
          for (const o of [...ax, ...ay]) o.a += o.f * v;
        }
        const x = D / 2 + 6 + ort(ax) * (w - D - 12), y = D / 2 + 6 + ort(ay) * (hh - D - 12);
        ball.style.transform = `translate(${x - D / 2}px,${y - D / 2}px)`;
        const weit = maus ? Math.hypot(maus.x - r.left - x, maus.y - r.top - y) : null, on = weit !== null && weit <= D / 2;
        ball.classList.toggle('drauf', on);
        if (!laeuft) {
          halt = on ? halt + dt : 0; ring.style.strokeDasharray = `${Math.min(100, halt / HALT * 100)} 200`; ring.style.opacity = halt ? 1 : 0;
          if (halt >= HALT) { laeuft = true; ring.remove(); $('.tipp', ctx.el).remove(); lage.hidden = false; ctx.start(); ctx.sound('go'); }
          return;
        }
        if (on) { drauf += dt; serie += dt; lang = Math.max(lang, serie); const s3 = Math.floor(serie / 3000); if (s3 > stolz) { ctx.sound('combo', Math.min(12, s3)); feel.burst({ x: r.left + x, y: r.top + y }, { n: 14 }); } stolz = s3; balken[Math.min(N - 1, Math.floor(zeit / total * N))] += dt; } else { if (serie > 400) ctx.sound('tick'); serie = stolz = 0; }
        if (weit !== null) { abst += weit * dt; abstZeit += dt; }
        zeit += dt; lage.textContent = on ? T('Drauf', 'On target') : T('Daneben', 'Off target'); lage.classList.toggle('ab', !on);
        uhrT.textContent = num((total - zeit) / 1000, 1); P.textContent = num(drauf / zeit * 100) + ' %'; L.textContent = num(serie / 1000, 1) + ' s';
        if (zeit >= total - .01) {
          ctx.finish({ score: drauf / total * 100, facts: [[T('Längste Strecke am Stück', 'Longest stretch'), num(lang / 1000, 1) + ' s'], [T('Mittlerer Abstand zur Mitte', 'Average distance to centre'), abstZeit ? num(abst / abstZeit) + ' px' : '–'], [T('Zeit daneben', 'Time off target'), num((total - drauf) / 1000, 1) + ' s']], extra: verlauf(balken, secs) });
          return false;
        }
      });
    }
  });
}
