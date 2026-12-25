/* Reflexe: Aim-Trainer, Reaktion, Verfolgen. */
{
  const { T, h, num, $, feel } = CK, rand = () => CK.rand();
  const ms = v => num(v) + ' ms', mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const zeig = feel.zeig, eng = v => Math.max(0, Math.min(1, v));
  // Fadenkreuz als Systemzeiger: folgt der Maus ohne jede Verzögerung. Dunkler Rand, damit es auch auf dem Ziel zu sehen ist.
  const KREUZ = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M16 4v24M4 16h24" stroke="black" stroke-width="4"/><path d="M16 5v22M5 16h22" stroke="white" stroke-width="2"/></svg>')}") 16 16,crosshair`;
  CK.css(`
  .g-aim .feld,.g-verfolgen .feld{flex:1;position:relative;min-height:320px;overflow:hidden;border-radius:var(--r3);background:var(--feld);cursor:${KREUZ};user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
  .g-aim .hud div,.g-verfolgen .hud div{min-width:84px}
  .g-aim .gegen{position:absolute;right:16px;top:12px;font-size:17px;color:var(--mute);pointer-events:none}
  .g-reaktion .hud .vgl{min-width:170px;white-space:nowrap}.hud b.gut{color:var(--acc)}
  .g-aim .weg{position:absolute;pointer-events:none;border-radius:50%;border:2px solid var(--acc);animation:aimweg .16s ease-out forwards}.g-aim .weg i{display:none}@keyframes aimweg{to{transform:scale(1.25);opacity:0}}
  .g-aim .tipp,.g-verfolgen .tipp{position:absolute;left:12px;right:12px;top:calc(50% + 72px);text-align:center;font-size:17px;color:var(--mute);pointer-events:none}
  .g-aim .ziel{position:absolute;pointer-events:none;border-radius:50%;background:var(--acc)}
  .g-aim .ziel i{position:absolute;inset:42%;border-radius:50%;background:var(--acci)}
  .g-aim .zeit{position:absolute;transform:translate(-50%,-50%);font-weight:500;font-size:16px;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums;pointer-events:none;white-space:nowrap}
  .g-aim .fehl{position:absolute;width:18px;height:18px;margin:-9px;pointer-events:none;fill:none;stroke:var(--err);stroke-width:2.5}
  .g-aim .hud .r-folge{flex:1 1 220px;max-width:460px;margin-left:auto;display:flex;align-items:end;align-self:end;gap:2px;height:40px;border-bottom:1px solid var(--line)}
  .r-folge i{flex:1;height:100%;transform-origin:bottom;transform:scaleY(0);background:var(--mute)}.r-folge .gut{background:var(--acc)}
  .aimkarte{display:flex;align-items:center;gap:16px 24px;flex-wrap:wrap}
  .aimkarte svg{width:180px;height:180px;flex:none;fill:none}
  .aimkarte div{flex:1 1 190px;max-width:46ch}
  .aimkarte p{margin-top:6px}
  .aimweg{display:grid;grid-template-columns:auto minmax(40px,1fr) auto auto;align-items:center;gap:6px 12px;margin-top:10px;font-size:15px;font-variant-numeric:tabular-nums}
  .aimweg~p,.vfverlauf p{margin-top:8px}
  .aimweg i{height:10px;border-radius:2px;background:var(--mute);transform-origin:left}.aimweg .gut{background:var(--acc)}.aimweg b{font-weight:500;text-align:right}.aimweg em{font-style:normal;color:var(--mute);font-size:14px}

  .g-reaktion .rfeld{position:relative;isolation:isolate;flex:1;width:100%;min-height:330px;padding:18px 16px;border:0;border-radius:var(--r3);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:var(--feld);color:var(--ink);transition:none;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .g-reaktion .rfeld[data-z=signal]{background:var(--acc);color:var(--acci)}
  .g-reaktion .rfeld[data-z=frueh] b{color:var(--err)}
  .g-reaktion .rfeld:focus-visible{outline-offset:-6px}
  .g-reaktion .rfeld b{font:500 clamp(48px,7vw,88px)/1.1 var(--ui);font-variant-numeric:tabular-nums}
  .g-reaktion .rfeld b small{font-size:.4em;font-weight:400;margin-left:.25em;color:var(--mute)}
  .g-reaktion .rfeld span{min-height:1.4em;font-size:17px;line-height:1.4;color:var(--mute)}
  .g-reaktion .taeusch{position:absolute;z-index:-1;width:96px;height:96px;border-radius:50%;background:var(--h2);pointer-events:none}
  .g-reaktion .hud{align-items:end}
  .g-reaktion .reihe{display:grid;grid-template-columns:repeat(var(--n),56px);gap:12px;padding:0;margin:0 0 0 auto;list-style:none}
  .g-reaktion .reihe li{padding:4px 0 6px;border-bottom:2px solid var(--line);text-align:center}
  .g-reaktion .hud .reihe b{padding:0;font-size:20px;font-weight:400;color:var(--mute)}
  .g-reaktion .reihe li.dran{border-color:var(--acc)}.g-reaktion .hud .reihe li:is(.dran,.da) b{color:var(--ink)}.g-reaktion .hud .reihe li.da b{font-weight:500}
  .g-reaktion .laut{padding:0 0 12px;color:var(--mute);font-size:15px}
  .r-karte{position:relative;margin:12px 0 8px;padding:0 62px 24px 22px;font-size:15px;font-variant-numeric:tabular-nums}
  .r-karte .r-bahn{position:relative;border-bottom:1px solid var(--mute)}
  .r-karte u{position:absolute;top:0;bottom:0;background:var(--line)}
  .r-karte .r-mitte{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--ink)}
  .r-karte p{position:relative;height:26px;margin:0;line-height:26px}
  .r-karte p i{position:absolute;top:7px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--acc)}
  .r-karte p span{position:absolute;left:-22px;color:var(--mute)}.r-karte p b{position:absolute;right:-62px;font-weight:400}.r-karte p.gut b{font-weight:500;color:var(--acc)}
  .r-karte s{position:absolute;top:100%;margin-top:4px;transform:translateX(-50%);text-decoration:none;white-space:nowrap;color:var(--mute);font-size:14px}

  .g-verfolgen .ball{position:absolute;left:0;top:0;width:var(--d);height:var(--d);border-radius:50%;border:3px solid var(--ink);background:var(--line);pointer-events:none}
  .g-verfolgen .ball i{position:absolute;inset:0;border-radius:50%;background:var(--acc);transform:scale(0)}
  .g-verfolgen .ball.an{border-color:var(--acc);background:var(--acc)}
  .g-verfolgen .drann{position:absolute;left:16px;top:12px;font-weight:500;font-size:17px;pointer-events:none;color:var(--ink)}
  .g-verfolgen .drann.ab,.g-verfolgen .drann.re{color:var(--mute)}.g-verfolgen .drann.re{left:auto;right:16px;font-weight:400}
  .g-verfolgen .hud{position:relative}.g-verfolgen .hud .vf-spur{position:absolute;left:0;right:0;bottom:2px;height:4px}
  .vf-spur{position:relative;height:8px;border-radius:2px;background:var(--line);overflow:hidden}.vf-spur i{position:absolute;top:0;bottom:0;background:var(--acc)}
  .vfverlauf .vf-spur{grid-column:2;margin-top:4px}
  .vfverlauf .fl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin-top:10px;color:var(--mute);font-size:14px;line-height:1}
  .vfverlauf .y{display:flex;flex-direction:column;justify-content:space-between;text-align:right}
  .vfverlauf .b{display:flex;align-items:end;gap:3px;height:120px;border-bottom:1px solid var(--line)}
  .vfverlauf .b i{flex:1;min-height:2px;border-radius:2px 2px 0 0;background:var(--acc)}
  .vfverlauf .x{grid-column:2;display:flex;justify-content:space-between;margin-top:3px}
  @media(max-width:560px){.g-aim .hud,.g-verfolgen .hud{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between}.g-aim .hud div,.g-verfolgen .hud div{min-width:0}.g-aim .hud .r-folge{grid-column:1/-1;height:24px;width:100%;max-width:none;margin:0;gap:1px}.g-reaktion .reihe{width:100%;margin:0;grid-template-columns:repeat(var(--n),minmax(0,1fr))}}
  @media(max-width:560px){.g-reaktion .hud .vgl{min-width:0}}
  @media(max-height:480px){.g-reaktion .hud .vgl{min-width:220px}.play .stage .g-reaktion .hud .reihe{display:grid;grid-template-columns:repeat(var(--n),48px);width:auto;gap:8px}.g-reaktion .rfeld,.g-aim .feld,.g-verfolgen .feld{min-height:200px}.g-aim .tipp,.g-verfolgen .tipp{top:calc(50% + 60px)}.g-aim .hud .r-folge{height:20px;align-items:end}.g-reaktion .rfeld b{font-size:44px}}`);

  /* ---------- Aim-Trainer ---------- */
  // Lage in Zielradien um die Mitte des Ziels, das gerade dran war. Weite Fehlklicks stehen am Rand der Karte.
  const karte = (hits, fehl, d) => {
    const mx = mean(hits.map(p => p.x)), my = mean(hits.map(p => p.y)), px = v => Math.round(Math.abs(v) * d / 2);
    const lr = px(mx) ? T(`${px(mx)} px zu weit ${mx < 0 ? 'links' : 'rechts'}`, `${px(mx)} px too far ${mx < 0 ? 'left' : 'right'}`) : '', ou = px(my) ? T(`${px(my)} px zu ${my < 0 ? 'hoch' : 'tief'}`, `${px(my)} px too ${my < 0 ? 'high' : 'low'}`) : '';
    const lage = lr || ou ? T(`Im Schnitt triffst du ${[lr, ou].filter(Boolean).join(' und ')}.`, `On average you hit ${[lr, ou].filter(Boolean).join(' and ')}.`) : T('Im Schnitt triffst du genau die Mitte.', 'On average you hit the exact centre.');
    const f = v => (v * 30).toFixed(1), knapp = fehl.filter(p => (Math.hypot(p.x, p.y) - 1) * d / 2 <= 10).length;
    const kreuz = p => { const k = Math.min(1, 1.65 / Math.hypot(p.x, p.y)); return `<path transform="translate(${f(p.x * k)} ${f(p.y * k)})" d="M-2.5-2.5l5 5M2.5-2.5l-5 5"/>`; };
    const daneben = fehl.length ? T(`Fehlklicks höchstens 10 px neben dem Rand: ${num(knapp)} von ${num(fehl.length)}.`, `Misses within 10 px of the edge: ${num(knapp)} of ${num(fehl.length)}.`) : '';
    return h(`<div class="aimkarte"><svg viewBox="-54 -54 108 108" role="img" aria-label="${T(`Trefferkarte. ${lage}`, `Hit map. ${lage}`)} ${daneben}"><rect x="-54" y="-54" width="108" height="108" rx="4" fill="var(--feld)"/><circle r="30" fill="var(--line)" stroke="var(--mute)"/><g stroke="var(--err)" stroke-width="1.4">${fehl.map(kreuz).join('')}</g><g fill="var(--acc)">${hits.map(p => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="1.8"/>`).join('')}</g><g transform="translate(${f(mx)} ${f(my)})"><path d="M-7 0H7M0-7V7" stroke="var(--feld)" stroke-width="3.5"/><path d="M-6 0H6M0-6V6" stroke="var(--ink)" stroke-width="1.4"/></g></svg><div><h3>${T('Trefferkarte', 'Hit map')}</h3><p>${lage}${daneben ? ' ' + daneben : ''}</p><p class="mute">${T('Punkte sind Treffer, das helle Kreuz ist ihr Mittelpunkt.', 'Dots are hits, the light cross is their centre.')}${fehl.length ? T(' Schräge Kreuze sind Fehlklicks.', ' Diagonal crosses are misses.') : ''}</p></div></div>`);
  };
  /* Zeit je Richtung. Weite Wege dauern länger (etwa mit dem Logarithmus der Strecke), das wird über die ganze Runde geschätzt
     und abgezogen, sonst wären auf breiten Feldern links und rechts immer langsamer. wege: [{dx, dy, t}] in px und ms */
  const RICHT = [T('rechts', 'right'), T('links', 'left'), T('oben', 'up'), T('unten', 'down')];
  const richtung = (wege, d) => {
    const x = wege.map(w => Math.log2(Math.hypot(w.dx, w.dy) / d + 1)), mx = mean(x), mt = mean(wege.map(w => w.t)), q = x.reduce((a, v) => a + (v - mx) ** 2, 0), b = q ? Math.max(0, x.reduce((a, v, i) => a + (v - mx) * (wege[i].t - mt), 0) / q) : 0;
    const teil = RICHT.map(() => []); wege.forEach((w, i) => teil[Math.abs(w.dx) >= Math.abs(w.dy) ? w.dx > 0 ? 0 : 1 : w.dy < 0 ? 2 : 3].push(w.t - b * (x[i] - mx)));
    const l = teil.map((a, i) => ({ name: RICHT[i], n: a.length, v: a.length ? Math.max(1, mean(a)) : 0 })), da = l.filter(r => r.n), max = Math.max(...da.map(r => r.v)), min = Math.min(...da.map(r => r.v));
    const s = l.filter(r => r.n >= 3).sort((a, b) => a.v - b.v), diff = s.length > 1 ? s.at(-1).v - s[0].v : 0; // unter drei Zielen ist es Zufall
    return h(`<div><h3>${T('Zeit je Richtung', 'Time by direction')}</h3><div class="aimweg">${l.map(r => `<span>${T('Nach ' + r.name, r.name[0].toUpperCase() + r.name.slice(1))}</span><i${r.n && r.v === min ? ' class="gut"' : ''} style="transform:scaleX(${(r.v / max).toFixed(3)})"></i><b>${r.n ? ms(r.v) : '–'}</b><em>${T(`${r.n} ${r.n === 1 ? 'Ziel' : 'Ziele'}`, `${r.n} ${r.n === 1 ? 'target' : 'targets'}`)}</em>`).join('')}</div>${diff >= 20 ? `<p>${T(`Nach ${s.at(-1).name} brauchst du ${ms(diff)} länger als nach ${s[0].name}.`, `Going ${s.at(-1).name} takes you ${ms(diff)} longer than going ${s[0].name}.`)}</p>` : ''}<p class="mute">${T('Auf gleiche Weglänge umgerechnet.', 'Adjusted to equal distance.')}</p></div>`);
  };

  const ALT = { leicht: 'gross', mittel: 'mittel', schwer: 'klein' }; // frühere Option „Größe“, ihre Rekorde gelten weiter

  CK.game({
    id: 'aim', key: 'M', name: T('Aim-Trainer', 'Aim Trainer'), group: 'reflex', tags: ['mouse'], desc: T('Ziele schnell und genau treffen', 'Hit targets fast and precisely'), scoreLabel: T('Schnitt pro Ziel', 'Average per target'),
    how: T('Triff die Scheiben so schnell und genau du kannst. Die erste in der Mitte startet nur die Uhr. Auf Leicht sind sie groß, auf Schwer klein.', 'Hit the discs as fast and as precisely as you can. The first one in the middle only starts the clock. They are large on Easy and small on Hard.'),
    icon: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 3v11M24 34v11M3 24h11M34 24h11"/>',
    opts: [feel.stufe(), { id: 'ziele', label: T('Ziele', 'Targets'), values: [[15, '15'], [30, '30'], [60, '60']], def: 30 }, { id: 'art', label: T('Bewegung', 'Movement'), values: [['frucht', T('Fest', 'Static')], ['kaefer', T('Bewegt', 'Moving')]], def: 'frucht' }],
    variant: o => `${o.ziele}-${ALT[o.stufe]}${o.art === 'kaefer' ? '-kaefer' : ''}`,
    better: 'low', par: v => (v.includes('klein') ? 560 : v.includes('gross') ? 420 : 480) + (v.endsWith('kaefer') ? 50 : 0), format: ms,
    mount(ctx) {
      const N = ctx.opts.ziele, kaefer = ctx.opts.art === 'kaefer', d = { schwer: 44, mittel: 68, leicht: 100 }[ctx.opts.stufe], times = [], hits = [], fehl = [], wege = [], rek = ctx.best();
      ctx.el.innerHTML = `<div class="hud"><div><b data-n>0/${N}</b>${T('Treffer', 'Hits')}</div><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlklicks', 'Misses')}</div><div class="r-folge" aria-hidden="true">${'<i></i>'.repeat(N)}</div></div><div class="feld"><span class="gegen" data-r></span><p class="tipp"><span></span></p></div>`;
      const feld = $('.feld', ctx.el), tipp = $('.tipp', ctx.el), balken = $('.r-folge', ctx.el).children, ref = rek || { leicht: 420, mittel: 480, schwer: 560 }[ctx.opts.stufe] + (kaefer ? 50 : 0), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let ziel, von, last = 0, miss = 0, serie = 0, best = 0, pos = { x: .5, y: .5 }, lauf = null;
      // Lage als Anteil des freien Platzes: So bleibt das Ziel auch bei neuer Fenstergröße ganz im Feld.
      const lege = (e, p) => { e.style.left = `calc((100% - ${d}px)*${p.x})`; e.style.top = `calc((100% - ${d}px)*${p.y})`; };
      const put = (e, p) => { e.style.width = e.style.height = d + 'px'; lege(e, p); feld.append(e); return e; };
      const neuesZiel = () => put(h('<div class="ziel"><i></i></div>'), pos);
      const mitte = text => { if (ziel) ziel.remove(); last = 0; lauf = null; pos = { x: .5, y: .5 }; ziel = neuesZiel(); tipp.firstChild.textContent = text; tipp.hidden = false; };
      const next = () => {
        const w = feld.clientWidth - d, hh = feld.clientHeight - d; let p, far = -1;
        for (let i = 0; i < 30 && far < d * 1.5; i++) { const q = { x: .01 + rand() * .98, y: .01 + rand() * .98 }, a = Math.hypot((q.x - pos.x) * w, (q.y - pos.y) * hh); if (a > far) { far = a; p = q; } }
        pos = p; ziel = neuesZiel(); if (kaefer) { const a = rand() * 6.283; lauf = { x: Math.cos(a), y: Math.sin(a) }; }
      };
      const mark = (e, x, y, t) => { e.style.left = x + 'px'; e.style.top = y + 'px'; feld.append(e); ctx.after(() => e.remove(), t); };
      mitte(T('Triff die Scheibe, dann läuft die Uhr', 'Hit the disc to start the clock')); ctx.frame(() => { zeig(ctx); return false; });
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
          if (!last) return; set('f', ++miss); fehl.push({ x, y }); serie = 0; ctx.sound('error');
          mark(h('<svg class="fehl" viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17"/></svg>'), fx, fy, 450); return;
        }
        if (ctx.reduced) ziel.remove(); else { const alt = ziel; alt.className = 'weg'; ctx.after(() => alt.remove(), 160); }
        if (last) {
          times.push(Math.max(1, now - last)); hits.push({ x, y }); best = Math.max(best, ++serie); ctx.sound('hit'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); set('n', `${times.length}/${N}`); set('s', ms(mean(times))); wege.push({ dx: fx - von.x, dy: fy - von.y, t: times[times.length - 1] });
          if (rek) ctx.after(() => { set('r', feel.zumRekord(mean(times), rek)); $('[data-s]', ctx.el).classList.toggle('gut', mean(times) <= rek); }, 30); // erst nach dem Bild mit dem nächsten Ziel
          const t = now - last, b = balken[times.length - 1]; b.style.transform = `scaleY(${Math.max(.06, eng(t / ref / 2)).toFixed(3)})`; b.classList.toggle('gut', t <= ref);
          if (times.length === N) { const extra = h('<div style="display:grid;gap:26px"></div>'); extra.append(karte(hits, fehl, d), richtung(wege, d)); return ctx.finish({ score: mean(times), facts: [[T('Genauigkeit', 'Accuracy'), num(N / (N + miss) * 100) + ' %'], [T('Beste Serie ohne Fehlklick', 'Best streak without a miss'), best], [T('Schnellstes', 'Fastest'), ms(Math.min(...times))], [T('Langsamstes', 'Slowest'), ms(Math.max(...times))], [T('Fehlklicks', 'Misses'), num(miss)]], extra }); }
        } else { ctx.sound('go'); ctx.start(); tipp.hidden = true; zeig(ctx); }
        if (!ctx.reduced && last) { const v = times[times.length - 1], t = h('<span class="zeit"></span>'); t.textContent = num(v); mark(t, Math.max(30, Math.min(f.width - 30, z.left - f.left + z.width / 2)), Math.max(18, z.top - f.top + z.height / 2), 450);
        }
        von = { x: fx, y: fy }; last = now; next();
      });
    }
  });

  /* ---------- Reaktion ---------- */
  // Zeitachse 100 bis 500 ms, eine Zeile je Versuch, heller Strich: Schnitt, Fläche: Streuung. Was darüber liegt, steht am Rand.
  const VON = 100, BIS = 500, lage = v => eng((v - VON) / (BIS - VON)) * 100;
  const versuche = (l, m, s) => { const min = Math.min(...l); return h(`<div class="r-karte" role="img" aria-label="${T(`Versuche: ${l.map(ms).join(', ')}. Schnitt ${ms(m)}, Streuung ${ms(s)}`, `Tries: ${l.map(ms).join(', ')}. Average ${ms(m)}, spread ${ms(s)}`)}"><div class="r-bahn"><u style="left:${lage(m - s)}%;width:${lage(m + s) - lage(m - s)}%"></u><span class="r-mitte" style="left:${lage(m)}%"></span>${l.map((v, i) => `<p${v === min ? ' class="gut"' : ''}><span>${i + 1}</span><i style="left:${lage(v)}%"></i><b>${ms(v)}</b></p>`).join('')}${[100, 200, 300, 400, 500].map(v => `<s style="left:${lage(v)}%">${v}</s>`).join('')}</div></div>`); };
  const WART = { leicht: [1000, 1200], mittel: [1200, 2800], schwer: [1000, 4500] }; // Mindestwartezeit und Spielraum in ms
  CK.game({
    id: 'reaktion', key: 'E', name: T('Reaktion', 'Reaction'), group: 'reflex', quick: true, tags: ['mouse', 'keyboard'], desc: T('Drücken, sobald das Feld die Farbe wechselt', 'Press the moment the field changes colour'), scoreLabel: T('Schnitt aus 5 Versuchen', 'Average of 5 tries'),
    how: T('Sobald das ganze Feld die Farbe wechselt, drückst du: Klick, Tipp oder Leertaste. Zu früh zählt nicht. Auf Schwer wartest du länger, und kleine Flecken wollen dich täuschen.', 'Press as soon as the whole field changes colour: click, tap or space. Too early does not count. On Hard you wait longer, and small spots try to fool you.'),
    icon: '<circle cx="24" cy="27" r="16"/><path d="M19 3h10M24 3v8M36 13l4-4M24 27l7-7"/>',
    opts: [feel.stufe(), { id: 'signal', label: 'Signal', values: [['farbe', T('Farbe', 'Colour')], ['ton', T('Ton', 'Sound')]], def: 'farbe' }],
    variant: o => feel.key(o.signal, o.stufe),
    better: 'low', par: v => ({ leicht: 220, mittel: 230, schwer: 260 })[feel.hard(v)], format: ms,
    mount(ctx) {
      const N = 5, S = ctx.opts.stufe, ton = ctx.opts.signal === 'ton', stumm = ton && !(CK.S.cfg.vol > 0), sicht = !ton || stumm, times = [], rek = ctx.best();
      ctx.el.innerHTML = `<div class="hud"><div class="vgl"><b data-s>–</b><span data-r>${T('Schnitt', 'Average')}</span></div><div><b data-f>0</b>${T('Fehlstarts', 'False starts')}</div><ol class="reihe" style="--n:${N}">${Array.from({ length: N }, (_, i) => `<li aria-label="${T('Versuch', 'Try')} ${i + 1}"><b>${i + 1}</b></li>`).join('')}</ol></div>${stumm ? `<p class="laut">${T('Der Ton ist aus, deshalb kommt zusätzlich ein Farbsignal. Lauter stellst du ihn in den Optionen.', 'Sound is off, so you also get a colour signal. Turn it up in the options.')}</p>` : ''}<button class="rfeld" type="button"><b></b><span></span></button>`;
      const feld = $('.rfeld', ctx.el), gross = $('b', feld), klein = $('span', feld), slots = [...ctx.el.querySelectorAll('.reihe li')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let z = '', t0 = 0, runde = 0, sperre = 0, fehl = 0, hz = 0, soll = 0;
      // Bildrate vor dem ersten Versuch messen: Sie begrenzt, wie genau ein Bildschirm messen kann. Beim Warten läuft nichts.
      { const d = []; let v = 0; ctx.frame((dt, t) => { if (z !== 'start') return false; if (v) d.push(t - v); v = t; if (d.length < 30) return; hz = Math.round(1000 / d.sort((a, b) => a - b)[15]); return false; }); }
      // Beim Signal ändern sich nur die Fläche und ein Wort, sonst nichts: So ist es im selben Bild zu sehen, in dem die Uhr startet.
      const show = (zustand, big, small = '') => { z = zustand; feld.dataset.z = zustand; gross.textContent = big; if (zustand === 'signal') { klein.textContent = ''; return; } if (typeof big === 'number') { gross.textContent = num(big); gross.append(h('<small>ms</small>')); } klein.textContent = small; slots.forEach((s, i) => s.classList.toggle('dran', i === times.length)); };
      const irrlicht = r => { if (r !== runde || z !== 'warten') return; if (!sicht) return ctx.sound('tick'); const e = h('<i class="taeusch"></i>'); e.style.left = 6 + Math.random() * 60 + '%'; e.style.top = 8 + Math.random() * 55 + '%'; feld.append(e); ctx.after(() => e.remove(), 260); };
      const warten = () => {
        const r = ++runde; ctx.start(); ctx.sound('click');
        show('warten', T('Warten', 'Wait'), ton && !stumm ? T('Drück, sobald du den Ton hörst.', 'Press when you hear the sound.') : T('Drück, sobald das ganze Feld die Farbe wechselt.', 'Press when the whole field changes colour.'));
        const dauer = WART[S][0] + rand() * WART[S][1]; soll = performance.now() + dauer;
        if (S === 'schwer') for (let i = 0, t = 500 + rand() * 900; i < 3 && t < dauer - 420; i++, t += 700 + rand() * 1200) ctx.after(() => irrlicht(r), t);
        // Erst im nächsten Bild umschalten und die Zeit nehmen: Dieses Bild zeigt das Signal.
        ctx.after(() => { if (r === runde) ctx.frame(() => {
          if (r !== runde) return false;
          if (sicht) show('signal', T('Jetzt', 'Now')); else z = 'signal';
          if (ton) ctx.sound('go'); t0 = performance.now();
          if (!sicht) ctx.after(() => { if (r === runde && z === 'signal') { runde++; show('pause', T('Nichts gehört?', 'Heard nothing?'), T('Prüf die Lautstärke und drück dann für einen neuen Versuch.', 'Check the volume, then press for a new try.')); } }, 3000);
          return false;
        }); }, dauer);
      };
      const drueck = e => {
        const t = Math.min(performance.now(), e.timeStamp || Infinity);
        if (z === 'ende' || t < sperre) return;
        if (z === 'warten' || (z === 'signal' && t - t0 < 80)) { // unter 80 ms ist geraten
          const frueh = z === 'warten' ? T(`${num(Math.max(1, soll - t))} ms vor dem Signal.`, `${num(Math.max(1, soll - t))} ms before the signal.`) : T(`Nur ${num(Math.max(0, t - t0))} ms nach dem Signal, das ist geraten.`, `Only ${num(Math.max(0, t - t0))} ms after the signal, that is a guess.`);
          runde++; set('f', ++fehl); CK.fx.nein(gross); ctx.sound('error'); sperre = t + 350; return show('frueh', T('Zu früh', 'Too early'), frueh + T(' Drück für einen neuen Versuch.', ' Press for a new try.'));
        }
        if (z !== 'signal') return warten();
        runde++; const v = t - t0, sl = slots[times.length]; sl.firstElementChild.textContent = num(v); sl.classList.add('da'); times.push(v); sperre = t + 350; set('s', ms(mean(times))); CK.fx.pop(gross);
        if (rek) { set('r', feel.zumRekord(mean(times), rek)); $('[data-s]', ctx.el).classList.toggle('gut', mean(times) <= rek); }
        ctx.sound('combo', v < 200 ? 8 : v < 260 ? 5 : 2);
        if (times.length < N) show('pause', v, T('Drück für den nächsten Versuch.', 'Press for the next try.')); else show('ende', v);
        if (times.length < N) return;
        ctx.after(() => { const m = mean(times), s = Math.sqrt(mean(times.map(x => (x - m) ** 2))), karte = h(`<div><h3>${T('Deine fünf Versuche', 'Your five tries')}</h3></div>`); karte.append(versuche(times, m, s), h(`<p class="mute">${T('Heller Strich: dein Schnitt. Fläche: Streuung. Achse in ms.', 'Light line: your average. Band: spread. Axis in ms.')}</p>`)); if (hz) karte.append(h(`<p class="mute">${T(`Dein Bildschirm zeigt etwa ${num(hz)} Bilder pro Sekunde. Damit ist ein einzelner Versuch auf rund ${num(1000 / hz)} ms genau.`, `Your screen shows about ${num(hz)} frames per second, so a single try is accurate to roughly ${num(1000 / hz)} ms.`)}</p>`)); ctx.finish({ score: m, facts: [[T('Bester', 'Best'), ms(Math.min(...times))], [T('Schlechtester', 'Worst'), ms(Math.max(...times))], [T('Streuung', 'Spread'), '± ' + ms(s)], [T('Fehlstarts', 'False starts'), num(fehl)]], note: ton && !stumm ? T('Kopfhörer mit Bluetooth geben den Ton verzögert aus. Mit Kabel misst du genauer.', 'Bluetooth headphones play sound with a delay. Wired ones measure more accurately.') : '', extra: karte }); }, 700);
      };
      show('start', 'Start', T('Klick hier oder drück die Leertaste.', 'Click here or press space.')); ctx.frame(() => { zeig(ctx); return false; });
      // Wer den Tab verlässt, bekommt den Versuch weder gewertet noch als Fehlstart angerechnet.
      feel.away(ctx, weg => { if (weg && (z === 'warten' || z === 'signal')) { runde++; show('pause', T('Pause', 'Paused'), T('Drück für einen neuen Versuch.', 'Press for a new try.')); } });
      ctx.on(feld, 'pointerdown', e => { if (!e.button && e.isPrimary) drueck(e); });
      ctx.on(feld, 'contextmenu', e => e.preventDefault());
      const leer = e => e.code === 'Space' && !e.ctrlKey && !e.altKey && !e.metaKey && !feel.fremd(ctx, e) && !(z === 'start' && feel.knopf(e, feld));
      ctx.on(document, 'keydown', e => { if (!leer(e)) return; e.preventDefault(); if (!e.repeat) drueck(e); });
      ctx.on(document, 'keyup', e => { if (leer(e)) e.preventDefault(); });
      ctx.on(feld, 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) drueck(e); } });
    }
  });

  /* ---------- Verfolgen ---------- */
  const verlauf = (b, secs, spur) => { const s = secs / b.length, p = b.map(x => Math.min(100, Math.round(x / s / 10))); const tief = p.indexOf(Math.min(...p)), e = h(`<div class="vfverlauf"><h3>${T('Zeit auf dem Ziel im Verlauf', 'Time on target over the round')}</h3><div class="fl"><div class="y"><span>100 %</span><span>50</span><span>0</span></div><div class="b" role="img" aria-label="${T(`Anteil auf dem Ziel, ein Balken je ${s === 1 ? 'Sekunde' : s + ' Sekunden'}: ${p.join(', ')} Prozent`, `Share on target, one bar per ${s} s: ${p.join(', ')} percent`)}">${p.map((x, i) => `<i style="height:${x}%" title="${i * s}–${(i + 1) * s} s: ${x} %"></i>`).join('')}</div><div class="x"><span>0 s</span><span>${secs / 2} s</span><span>${secs} s</span></div></div>${p[tief] < 90 ? `<p class="mute">${T(`Am schwersten fiel dir der Abschnitt von ${tief * s} bis ${(tief + 1) * s} s.`, `The stretch from ${tief * s} to ${(tief + 1) * s} s was your hardest.`)}</p>` : ''}</div>`); $('.x', e).before(spur); return e; };

  CK.game({
    id: 'verfolgen', key: 'V', name: T('Verfolgen', 'Tracking'), group: 'reflex', tags: ['mouse'], desc: T('Den Zeiger auf dem Ziel halten', 'Keep the pointer on the target'), scoreLabel: T('Zeit auf dem Ziel', 'Time on target'),
    how: T('Halt den Zeiger auf der Scheibe. Sie wird langsam schneller. Solange du drauf bist, ist sie farbig. Am Handy ziehst du mit dem Finger. Auf Leicht ist sie groß und langsam, auf Schwer deutlich schneller.', 'Keep the pointer on the disc. It slowly speeds up. While you are on it, it is coloured. On a phone, drag with your finger. On Easy it is big and slow, on Hard a lot faster.'),
    icon: '<path d="M4 38c9 2 6-15 14-15 5 0 3 9 8 8" stroke-dasharray="4 4"/><circle cx="33" cy="19" r="11"/><path d="M33 19l10 21-6-2-3 6z" fill="none"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[20, '20 s'], [40, '40 s']], def: 20 }],
    variant: o => `${o.zeit}-${{ leicht: 'leicht', mittel: 'ruhig', schwer: 'schnell' }[o.stufe]}`, // Rekorde der früheren Option „Tempo“ gelten weiter
    better: 'high', par: v => v.endsWith('schnell') ? 70 : v.endsWith('leicht') ? 88 : 80, format: v => num(v, 1) + ' %',
    mount(ctx) {
      const secs = ctx.opts.zeit, total = secs * 1000, D = ctx.opts.stufe === 'leicht' ? 110 : 84, HALT = 500, fast = { leicht: .55, mittel: .8, schwer: 1.2 }[ctx.opts.stufe];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-p>–</b>${T('auf dem Ziel', 'on target')}</div><div><b data-l>${num(0, 1)} s</b>${T('am Stück', 'in a row')}</div><div class="vf-spur" aria-hidden="true"></div></div><div class="feld"><div class="ball" style="--d:${D}px"><i></i></div><p class="tipp"><span>${T('Geh auf die Scheibe und bleib kurz drauf', 'Move onto the disc and stay there for a moment')}</span></p><div class="drann" hidden></div><div class="drann re"></div></div>`;
      const feld = $('.feld', ctx.el), ball = $('.ball', ctx.el), fuell = ball.firstChild, lage = $('.drann', ctx.el), uhrT = $('[data-t]', ctx.el), P = $('[data-p]', ctx.el), L = $('[data-l]', ctx.el), spur = $('.vf-spur', ctx.el), gegen = $('.drann.re', ctx.el), rek = ctx.best();
      // Bahn: je Achse drei Schwingungen mit zufälligem Tempo. Sie starten in der Mitte und wiederholen sich praktisch nie.
      const achse = () => [[.5, .55], [.3, .95], [.2, 1.6]].map(([g, f]) => ({ g, f: f * (.85 + rand() * .3) * (rand() < .5 ? -1 : 1), a: 0 }));
      const ax = achse(), ay = achse(), ort = a => .5 + .5 * Math.sin(Math.PI / 2 * a.reduce((s, o) => s + o.g * Math.sin(o.a), 0));
      const N = 20, balken = Array(N).fill(0); let maus = null, laeuft = false, halt = 0, zeit = 0, drauf = 0, serie = 0, lang = 0, abst = 0, abstZeit = 0, finger = null, stolz = 0, stueck = null, ab = 0;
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
        ball.classList.toggle('an', laeuft && on);
        if (!laeuft) {
          halt = on ? halt + dt : 0; fuell.style.transform = `scale(${Math.min(1, halt / HALT).toFixed(3)})`; // füllt sich, solange du wartest
          if (halt >= HALT) { laeuft = true; fuell.remove(); $('.tipp', ctx.el).remove(); lage.hidden = false; ctx.start(); ctx.sound('go'); }
          return;
        }
        // Streifen über dem Feld: farbig, wo du auf der Scheibe warst
        if (on) { if (!stueck) { ab = zeit; stueck = h('<i></i>'); stueck.style.left = ab / total * 100 + '%'; spur.append(stueck); } stueck.style.width = (zeit + dt - ab) / total * 100 + '%'; } else stueck = null;
        if (on) { drauf += dt; serie += dt; lang = Math.max(lang, serie); const s3 = Math.floor(serie / 3000); if (s3 > stolz) { ctx.sound('combo', Math.min(12, s3)); } stolz = s3; balken[Math.min(N - 1, Math.floor(zeit / total * N))] += dt; } else { if (serie > 400) ctx.sound('tick'); serie = stolz = 0; }
        if (weit !== null) { abst += weit * dt; abstZeit += dt; }
        zeit += dt; lage.textContent = on ? T('Drauf', 'On target') : T('Daneben', 'Off target'); lage.classList.toggle('ab', !on);
        uhrT.textContent = num((total - zeit) / 1000, 1); P.textContent = num(drauf / zeit * 100) + ' %'; L.textContent = num(serie / 1000, 1) + ' s';
        if (rek) { const d = Math.round(drauf / zeit * 100 - rek), a = num(Math.abs(d)); P.classList.toggle('gut', d >= 0); gegen.textContent = d ? d > 0 ? T(`${a} Punkte vor dem Rekord`, `${a} points ahead of your record`) : T(`${a} Punkte hinter dem Rekord`, `${a} points behind your record`) : T('Gleichauf mit dem Rekord', 'Level with your record'); }
        if (zeit >= total - .01) {
          ctx.finish({ score: drauf / total * 100, facts: [[T('Längste Strecke am Stück', 'Longest stretch'), num(lang / 1000, 1) + ' s'], [T('Mittlerer Abstand zur Mitte', 'Average distance to centre'), abstZeit ? num(abst / abstZeit) + ' px' : '–'], [T('Zeit daneben', 'Time off target'), num((total - drauf) / 1000, 1) + ' s']], extra: verlauf(balken, secs, spur) });
          return false;
        }
      });
    }
  });
}
