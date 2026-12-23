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
  .r-skala{position:relative;margin:14px 0 18px;padding:0 0 28px}
  .r-skala .r-bahn{position:relative;height:36px;border-bottom:1px solid var(--mute)}
  .r-skala .r-bahn i{position:absolute;bottom:0;width:4px;height:26px;margin-left:-2px;background:var(--acc)}
  .r-skala .r-bahn u{position:absolute;bottom:-1px;width:2px;height:36px;margin-left:-1px;background:var(--ink)}
  .r-skala s{position:absolute;bottom:0;transform:translateX(-50%);text-decoration:none;white-space:nowrap;color:var(--mute);font-size:14px}
  .r-skala s:nth-of-type(4){display:none}
  .r-skala s:first-of-type{transform:none}.r-skala s:last-of-type{transform:translateX(-100%)}

  .g-verfolgen .ball{position:absolute;left:0;top:0;width:var(--d);height:var(--d);border-radius:50%;border:3px solid var(--ink);background:var(--line);pointer-events:none}
  .g-verfolgen .ball i{position:absolute;inset:0;border-radius:50%;background:var(--acc);transform:scale(0)}
  .g-verfolgen .ball.an{border-color:var(--acc);background:var(--acc)}
  .g-verfolgen .drann{position:absolute;left:16px;top:12px;font-weight:500;font-size:17px;pointer-events:none;color:var(--ink)}
  .g-verfolgen .drann.ab{color:var(--mute)}
  .vfverlauf .fl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin-top:10px;color:var(--mute);font-size:14px;line-height:1}
  .vfverlauf .y{display:flex;flex-direction:column;justify-content:space-between;text-align:right}
  .vfverlauf .b{display:flex;align-items:end;gap:3px;height:120px;border-bottom:1px solid var(--line)}
  .vfverlauf .b i{flex:1;min-height:2px;border-radius:2px 2px 0 0;background:var(--acc)}
  .vfverlauf .x{grid-column:2;display:flex;justify-content:space-between;margin-top:3px}
  @media(max-width:560px){.g-aim .hud,.g-verfolgen .hud{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between}.g-aim .hud div,.g-verfolgen .hud div{min-width:0}.g-aim .hud .r-folge{grid-column:1/-1;height:24px;width:100%;max-width:none;margin:0;gap:1px}.g-reaktion .reihe{width:100%;margin:0;grid-template-columns:repeat(var(--n),minmax(0,1fr))}}
  @media(max-height:480px){.play .stage .g-reaktion .hud .reihe{display:grid;grid-template-columns:repeat(var(--n),48px);width:auto;gap:8px}.g-reaktion .rfeld,.g-aim .feld,.g-verfolgen .feld{min-height:200px}.g-aim .tipp,.g-verfolgen .tipp{top:calc(50% + 60px)}.g-aim .hud .r-folge{height:20px;align-items:end}.g-reaktion .rfeld b{font-size:44px}}`);

  /* ---------- Aim-Trainer ---------- */
  const karte = (hits, d) => {
    const mx = mean(hits.map(p => p.x)), my = mean(hits.map(p => p.y)), px = v => Math.round(Math.abs(v) * d / 2);
    const lr = px(mx) ? T(`${px(mx)} px zu weit ${mx < 0 ? 'links' : 'rechts'}`, `${px(mx)} px too far ${mx < 0 ? 'left' : 'right'}`) : '', ou = px(my) ? T(`${px(my)} px zu ${my < 0 ? 'hoch' : 'tief'}`, `${px(my)} px too ${my < 0 ? 'high' : 'low'}`) : '';
    const lage = lr || ou ? T(`Im Schnitt triffst du ${[lr, ou].filter(Boolean).join(' und ')}.`, `On average you hit ${[lr, ou].filter(Boolean).join(' and ')}.`) : T('Im Schnitt triffst du genau die Mitte.', 'On average you hit the exact centre.');
    const f = v => (v * 50).toFixed(1);
    return h(`<div class="aimkarte"><svg viewBox="-54 -54 108 108" role="img" aria-label="${T(`Trefferkarte. ${lage}`, `Hit map. ${lage}`)}"><circle r="51" fill="var(--feld)" stroke="var(--mute)"/><g fill="var(--acc)">${hits.map(p => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="2.6"/>`).join('')}</g><g transform="translate(${f(mx)} ${f(my)})"><path d="M-9 0H9M0-9V9" stroke="var(--feld)" stroke-width="5"/><path d="M-8 0H8M0-8V8" stroke="var(--ink)" stroke-width="2"/></g></svg><div><h3>${T('Trefferkarte', 'Hit map')}</h3><p>${lage}</p><p class="mute">${T('Jeder Punkt ist ein Treffer, das Kreuz ihr Mittelpunkt.', 'Each dot is a hit, the cross is their centre.')}</p></div></div>`);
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
      const N = ctx.opts.ziele, kaefer = ctx.opts.art === 'kaefer', d = { schwer: 44, mittel: 68, leicht: 100 }[ctx.opts.stufe], times = [], hits = [];
      ctx.el.innerHTML = `<div class="hud"><div><b data-n>0/${N}</b>${T('Treffer', 'Hits')}</div><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlklicks', 'Misses')}</div><div class="r-folge" aria-hidden="true">${'<i></i>'.repeat(N)}</div></div><div class="feld"><p class="tipp"><span></span></p></div>`;
      const feld = $('.feld', ctx.el), tipp = $('.tipp', ctx.el), balken = $('.r-folge', ctx.el).children, ref = ctx.best() || { leicht: 420, mittel: 480, schwer: 560 }[ctx.opts.stufe] + (kaefer ? 50 : 0), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let ziel, last = 0, miss = 0, serie = 0, best = 0, pos = { x: .5, y: .5 }, lauf = null;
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
          if (!last) return; set('f', ++miss); serie = 0; ctx.sound('error');
          mark(h('<svg class="fehl" viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17"/></svg>'), fx, fy, 450); return;
        }
        ziel.remove();
        if (last) {
          times.push(Math.max(1, now - last)); hits.push({ x, y }); best = Math.max(best, ++serie); ctx.sound('hit'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); set('n', `${times.length}/${N}`); set('s', ms(mean(times)));
          const t = now - last, b = balken[times.length - 1]; b.style.transform = `scaleY(${Math.max(.06, eng(t / ref / 2)).toFixed(3)})`; b.classList.toggle('gut', t <= ref);
          if (times.length === N) return ctx.finish({ score: mean(times), facts: [[T('Genauigkeit', 'Accuracy'), num(N / (N + miss) * 100) + ' %'], [T('Beste Serie ohne Fehlklick', 'Best streak without a miss'), best], [T('Schnellstes', 'Fastest'), ms(Math.min(...times))], [T('Langsamstes', 'Slowest'), ms(Math.max(...times))], [T('Fehlklicks', 'Misses'), num(miss)]], extra: karte(hits, d) });
        } else { ctx.sound('go'); ctx.start(); tipp.hidden = true; zeig(ctx); }
        if (!ctx.reduced && last) { const v = times[times.length - 1], t = h('<span class="zeit"></span>'); t.textContent = num(v); mark(t, Math.max(30, Math.min(f.width - 30, z.left - f.left + z.width / 2)), Math.max(18, z.top - f.top + z.height / 2), 450);
        }
        last = now; next();
      });
    }
  });

  /* ---------- Reaktion ---------- */
  // Zeitachse 100 bis 500 ms, ein Strich je Versuch, der lange helle Strich ist der Schnitt
  const VON = 100, BIS = 500, lage = v => eng((v - VON) / (BIS - VON)) * 100;
  const skala = () => h(`<div class="r-skala" aria-hidden="true"><div class="r-bahn"></div>${[100, 200, 300, 400, 500].map(v => `<s style="left:${lage(v)}%">${v === 500 ? '500 ms' : v}</s>`).join('')}</div>`);
  const eintragen = (e, zeiten) => { e.firstChild.innerHTML = zeiten.map(v => `<i style="left:${lage(v)}%"></i>`).join('') + (zeiten.length ? `<u style="left:${lage(mean(zeiten))}%"></u>` : ''); };
  const WART = { leicht: [1000, 1200], mittel: [1200, 2800], schwer: [1000, 4500] }; // Mindestwartezeit und Spielraum in ms
  CK.game({
    id: 'reaktion', key: 'E', name: T('Reaktion', 'Reaction'), group: 'reflex', quick: true, tags: ['mouse', 'keyboard'], desc: T('Drücken, sobald das Feld die Farbe wechselt', 'Press the moment the field changes colour'), scoreLabel: T('Schnitt aus 5 Versuchen', 'Average of 5 tries'),
    how: T('Sobald das ganze Feld die Farbe wechselt, drückst du: Klick, Tipp oder Leertaste. Zu früh zählt nicht. Auf Schwer wartest du länger, und kleine Flecken wollen dich täuschen.', 'Press as soon as the whole field changes colour: click, tap or space. Too early does not count. On Hard you wait longer, and small spots try to fool you.'),
    icon: '<circle cx="24" cy="27" r="16"/><path d="M19 3h10M24 3v8M36 13l4-4M24 27l7-7"/>',
    opts: [feel.stufe(), { id: 'signal', label: 'Signal', values: [['farbe', T('Farbe', 'Colour')], ['ton', T('Ton', 'Sound')]], def: 'farbe' }],
    variant: o => feel.key(o.signal, o.stufe),
    better: 'low', par: v => ({ leicht: 220, mittel: 230, schwer: 260 })[feel.hard(v)], format: ms,
    mount(ctx) {
      const N = 5, S = ctx.opts.stufe, ton = ctx.opts.signal === 'ton', stumm = ton && !(CK.S.cfg.vol > 0), sicht = !ton || stumm, times = [];
      ctx.el.innerHTML = `<div class="hud"><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlstarts', 'False starts')}</div><ol class="reihe" style="--n:${N}">${Array.from({ length: N }, (_, i) => `<li aria-label="${T('Versuch', 'Try')} ${i + 1}"><b>${i + 1}</b></li>`).join('')}</ol></div>${stumm ? `<p class="laut">${T('Der Ton ist aus, deshalb kommt zusätzlich ein Farbsignal. Lauter stellst du ihn in den Optionen.', 'Sound is off, so you also get a colour signal. Turn it up in the options.')}</p>` : ''}<button class="rfeld" type="button"><b></b><span></span></button>`;
      const feld = $('.rfeld', ctx.el), gross = $('b', feld), klein = $('span', feld), slots = [...ctx.el.querySelectorAll('.reihe li')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let z = '', t0 = 0, runde = 0, sperre = 0, fehl = 0, hz = 0;
      // Bildrate vor dem ersten Versuch messen: Sie begrenzt, wie genau ein Bildschirm messen kann. Beim Warten läuft nichts.
      { const d = []; let v = 0; ctx.frame((dt, t) => { if (z !== 'start') return false; if (v) d.push(t - v); v = t; if (d.length < 30) return; hz = Math.round(1000 / d.sort((a, b) => a - b)[15]); return false; }); }
      // Beim Signal ändern sich nur die Fläche und ein Wort, sonst nichts: So ist es im selben Bild zu sehen, in dem die Uhr startet.
      const show = (zustand, big, small = '') => { z = zustand; feld.dataset.z = zustand; gross.textContent = big; if (zustand === 'signal') { klein.textContent = ''; return; } if (typeof big === 'number') { gross.textContent = num(big); gross.append(h('<small>ms</small>')); } klein.textContent = small; slots.forEach((s, i) => s.classList.toggle('dran', i === times.length)); };
      const irrlicht = r => { if (r !== runde || z !== 'warten') return; if (!sicht) return ctx.sound('tick'); const e = h('<i class="taeusch"></i>'); e.style.left = 6 + Math.random() * 60 + '%'; e.style.top = 8 + Math.random() * 55 + '%'; feld.append(e); ctx.after(() => e.remove(), 260); };
      const warten = () => {
        const r = ++runde; ctx.start(); ctx.sound('click');
        show('warten', T('Warten', 'Wait'), ton && !stumm ? T('Drück, sobald du den Ton hörst.', 'Press when you hear the sound.') : T('Drück, sobald das ganze Feld die Farbe wechselt.', 'Press when the whole field changes colour.'));
        const dauer = WART[S][0] + rand() * WART[S][1];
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
          runde++; set('f', ++fehl); ctx.sound('error'); sperre = t + 350; return show('frueh', T('Zu früh', 'Too early'), T('Der Versuch zählt nicht. Drück für einen neuen.', 'That try does not count. Press for a new one.'));
        }
        if (z !== 'signal') return warten();
        runde++; const v = t - t0, sl = slots[times.length]; sl.firstElementChild.textContent = num(v); sl.classList.add('da'); times.push(v); sperre = t + 350; set('s', ms(mean(times)));
        ctx.sound('combo', v < 200 ? 8 : v < 260 ? 5 : 2);
        if (times.length < N) show('pause', v, T('Drück für den nächsten Versuch.', 'Press for the next try.')); else show('ende', v);
        if (times.length < N) return;
        ctx.after(() => { const m = mean(times), karte = h(`<div><h3>${T('Deine fünf Versuche', 'Your five tries')}</h3></div>`), a = skala(); eintragen(a, times); karte.append(a); if (hz) karte.append(h(`<p class="mute">${T(`Dein Bildschirm zeigt etwa ${num(hz)} Bilder pro Sekunde. Damit ist ein einzelner Versuch auf rund ${num(1000 / hz)} ms genau.`, `Your screen shows about ${num(hz)} frames per second, so a single try is accurate to roughly ${num(1000 / hz)} ms.`)}</p>`)); ctx.finish({ score: m, facts: [[T('Bester', 'Best'), ms(Math.min(...times))], [T('Schlechtester', 'Worst'), ms(Math.max(...times))], [T('Streuung', 'Spread'), '± ' + ms(Math.sqrt(mean(times.map(x => (x - m) ** 2))))], [T('Fehlstarts', 'False starts'), num(fehl)]], note: ton && !stumm ? T('Kopfhörer mit Bluetooth geben den Ton verzögert aus. Mit Kabel misst du genauer.', 'Bluetooth headphones play sound with a delay. Wired ones measure more accurately.') : '', extra: karte }); }, 700);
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
  const verlauf = (b, secs) => { const s = secs / b.length, p = b.map(x => Math.min(100, Math.round(x / s / 10))); return h(`<div class="vfverlauf"><h3>${T('Zeit auf dem Ziel im Verlauf', 'Time on target over the round')}</h3><div class="fl"><div class="y"><span>100 %</span><span>50</span><span>0</span></div><div class="b" role="img" aria-label="${T(`Anteil auf dem Ziel, ein Balken je ${s === 1 ? 'Sekunde' : s + ' Sekunden'}: ${p.join(', ')} Prozent`, `Share on target, one bar per ${s} s: ${p.join(', ')} percent`)}">${p.map((x, i) => `<i style="height:${x}%" title="${i * s}–${(i + 1) * s} s: ${x} %"></i>`).join('')}</div><div class="x"><span>0 s</span><span>${secs / 2} s</span><span>${secs} s</span></div></div></div>`); };

  CK.game({
    id: 'verfolgen', key: 'V', name: T('Verfolgen', 'Tracking'), group: 'reflex', tags: ['mouse'], desc: T('Den Zeiger auf dem Ziel halten', 'Keep the pointer on the target'), scoreLabel: T('Zeit auf dem Ziel', 'Time on target'),
    how: T('Halt den Zeiger auf der Scheibe. Sie wird langsam schneller. Solange du drauf bist, ist sie farbig. Am Handy ziehst du mit dem Finger. Auf Leicht ist sie groß und langsam, auf Schwer deutlich schneller.', 'Keep the pointer on the disc. It slowly speeds up. While you are on it, it is coloured. On a phone, drag with your finger. On Easy it is big and slow, on Hard a lot faster.'),
    icon: '<path d="M4 38c9 2 6-15 14-15 5 0 3 9 8 8" stroke-dasharray="4 4"/><circle cx="33" cy="19" r="11"/><path d="M33 19l10 21-6-2-3 6z" fill="none"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[20, '20 s'], [40, '40 s']], def: 20 }],
    variant: o => `${o.zeit}-${{ leicht: 'leicht', mittel: 'ruhig', schwer: 'schnell' }[o.stufe]}`, // Rekorde der früheren Option „Tempo“ gelten weiter
    better: 'high', par: v => v.endsWith('schnell') ? 70 : v.endsWith('leicht') ? 88 : 80, format: v => num(v, 1) + ' %',
    mount(ctx) {
      const secs = ctx.opts.zeit, total = secs * 1000, D = ctx.opts.stufe === 'leicht' ? 110 : 84, HALT = 500, fast = { leicht: .55, mittel: .8, schwer: 1.2 }[ctx.opts.stufe];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-p>–</b>${T('auf dem Ziel', 'on target')}</div><div><b data-l>${num(0, 1)} s</b>${T('am Stück', 'in a row')}</div></div><div class="feld"><div class="ball" style="--d:${D}px"><i></i></div><p class="tipp"><span>${T('Geh auf die Scheibe und bleib kurz drauf', 'Move onto the disc and stay there for a moment')}</span></p><div class="drann" hidden></div></div>`;
      const feld = $('.feld', ctx.el), ball = $('.ball', ctx.el), fuell = ball.firstChild, lage = $('.drann', ctx.el), uhrT = $('[data-t]', ctx.el), P = $('[data-p]', ctx.el), L = $('[data-l]', ctx.el);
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
        ball.classList.toggle('an', laeuft && on);
        if (!laeuft) {
          halt = on ? halt + dt : 0; fuell.style.transform = `scale(${Math.min(1, halt / HALT).toFixed(3)})`; // füllt sich, solange du wartest
          if (halt >= HALT) { laeuft = true; fuell.remove(); $('.tipp', ctx.el).remove(); lage.hidden = false; ctx.start(); ctx.sound('go'); }
          return;
        }
        if (on) { drauf += dt; serie += dt; lang = Math.max(lang, serie); const s3 = Math.floor(serie / 3000); if (s3 > stolz) { ctx.sound('combo', Math.min(12, s3)); } stolz = s3; balken[Math.min(N - 1, Math.floor(zeit / total * N))] += dt; } else { if (serie > 400) ctx.sound('tick'); serie = stolz = 0; }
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
