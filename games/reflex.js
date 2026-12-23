/* Reflexe: Aim-Trainer, Reaktion, Verfolgen. Temperatur = Leistung: Richtwert (oder Rekord) geteilt durch die gemessene Zeit. */
{
  const { T, h, num, $, feel } = CK, rand = () => CK.rand();
  const ms = v => num(v) + ' ms', mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const zeig = feel.zeig, eng = v => Math.max(0, Math.min(1, v));
  // Zeit → Temperatur: am Rekord weißglühend, bei doppelter Zeit nur noch lauwarm
  const temp = (ref, t) => eng(ref / t) ** 1.5;
  // Licht und Funken hinter den Zielen, Koordinaten in CSS-Pixeln des Feldes. Zeichnet immer erst im nächsten Bild und nur, solange etwas glüht: Eine Messung wartet nie darauf.
  const glut = (ctx, feld) => {
    const c = h('<canvas class="r-glut" aria-hidden="true"></canvas>'), x = c.getContext('2d'); feld.prepend(c); let l = [], f = [], id = 0, alt = 0;
    const male = t => {
      id = 0; const dt = Math.min(50, alt ? t - alt : 16) / 1000, d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, hh = c.clientHeight; alt = t;
      if (c.width !== Math.round(w * d) || c.height !== Math.round(hh * d)) { c.width = Math.round(w * d); c.height = Math.round(hh * d); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, hh); const F = CK.flamme();
      l = l.filter(p => (p.a += dt / p.t) < 1); for (const p of l) {
        const k = (1 - p.a) ** 2; CK.stoff.schein(x, p.x, p.y, p.r * 2.6, k * p.k);
        if (p.ring) { x.globalAlpha = k; x.strokeStyle = CK.stoff.mix(F[2], F[5], k); x.lineWidth = 1 + 5 * k; x.beginPath(); x.arc(p.x, p.y, p.ring * (1 + .35 * p.a), 0, 7); x.stroke(); x.globalAlpha = 1; }
      }
      f = f.filter(p => (p.l -= dt * p.s) > 0); x.lineWidth = 2; x.lineCap = 'round'; for (const p of f) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; x.globalAlpha = Math.min(1, p.l * 2); x.strokeStyle = CK.stoff.mix(F[3], F[5], p.l); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); x.stroke(); } x.globalAlpha = 1;
      if (l.length || f.length) los(); else alt = 0;
    }, los = () => { if (!id) id = requestAnimationFrame(male); };
    ctx.clean(() => cancelAnimationFrame(id));
    return {
      add(X, Y, k, R, ring = 0) { if (l.length > 16) l.shift(); l.push({ x: X, y: Y, k: Math.min(.95, k), r: R, ring, a: 0, t: ring ? .55 : .7 }); los(); },
      funken(X, Y, n) { if (ctx.reduced) return; while (n-- > 0 && f.length < 70) { const a = Math.random() * 6.283, v = 120 + Math.random() * 340; f.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: 1, s: 2 + Math.random() * 2 }); } los(); },
      clear() { l = []; f = []; los(); }
    };
  };
  // Fadenkreuz wie auf dem Cover, als Systemzeiger: folgt der Maus ohne jede Verzögerung
  const KREUZ = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none"><g stroke="#000" stroke-width="4" opacity=".55"><circle cx="16" cy="16" r="10"/><path d="M16 1v7M16 24v7M1 16h7M24 16h7"/></g><g stroke="#fff" stroke-width="2"><circle cx="16" cy="16" r="10"/><path d="M16 1v7M16 24v7M1 16h7M24 16h7"/></g><circle cx="16" cy="16" r="1.5" fill="#fff"/></svg>')}") 16 16,crosshair`;
  CK.css(`
  .r-glut{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .rx-raum{background:radial-gradient(90% 120% at 12% -10%,#34343d 0,#1c1b20 38%,transparent 72%),radial-gradient(70% 55% at 62% 112%,color-mix(in srgb,var(--h2),transparent 62%),transparent),linear-gradient(#131215,#0d0c0e);border-radius:14px;box-shadow:inset 0 1px 0 #ffffff1c,inset 0 0 0 1px #ffffff0a}
  .g-aim .feld,.g-verfolgen .feld{flex:1;position:relative;min-height:320px;overflow:hidden;cursor:${KREUZ};user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
  .g-aim .hud b,.g-verfolgen .hud b,.g-reaktion .hud b{font-variant-numeric:tabular-nums}
  .g-aim .hud div,.g-verfolgen .hud div{min-width:84px}
  .g-aim .tipp,.g-verfolgen .tipp{position:absolute;left:12px;right:12px;top:calc(50% + 76px);margin:0;text-align:center;font-weight:600;font-size:18px;color:var(--ink);pointer-events:none}
  .g-aim .ziel{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,#0c0b0d 43%,#57525a 45%,transparent 47%,transparent 77%,#8e888c 80%,#161417 83%,#2b282d 94%,#5b565c 99%),linear-gradient(150deg,#fffaf3,#c9c2bb 60%,#9d968f);box-shadow:0 5px 0 #09080a,0 18px 26px #000c,0 0 44px 4px color-mix(in srgb,var(--h3),transparent 68%)}
  .g-aim .ziel i{position:absolute;inset:32%;border-radius:50%;background:radial-gradient(circle at 36% 30%,var(--h4),var(--h3) 62%,var(--h2));box-shadow:0 0 16px var(--h3)}
  .g-aim .ziel i::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,var(--h5) 45%,var(--h4));opacity:0}
  .g-aim .ziel.kuehl i::after{opacity:1;animation:aimkalt .7s linear .1s forwards}
  @keyframes aimkalt{to{opacity:0}}
  .g-aim .zeit{position:absolute;transform:translate(-50%,-50%);font:800 30px/1 var(--display);pointer-events:none;white-space:nowrap;animation:aimzeit .6s linear forwards}
  @keyframes aimzeit{50%{opacity:1}to{opacity:0}}
  .g-aim .fehl{position:absolute;width:26px;height:26px;margin:-13px;pointer-events:none;fill:none;stroke:var(--ink);stroke-width:2.5;stroke-linecap:round}
  .g-aim .hud .r-folge{flex:1 1 260px;max-width:620px;margin-left:auto;display:flex;align-items:end;align-self:end;gap:3px;height:46px}
  .r-folge i{flex:1;height:100%;border-radius:3px 3px 0 0;transform-origin:bottom;transform:scaleY(.08);background:#2c292e}
  .aimkarte{display:flex;align-items:center;gap:20px 36px;flex-wrap:wrap}
  .aimkarte .r-bild{position:relative;width:220px;height:220px;flex:none;border-radius:50%;background:radial-gradient(closest-side,#0c0b0d 43%,#3a363b 45%,transparent 47%,transparent 77%,#4b464b 80%,#161417 83%,#232025 94%,#4b464c 99%),linear-gradient(150deg,#4b474c,#343136);box-shadow:0 7px 0 #09080a,0 20px 30px #000a}
  .aimkarte canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:50%}
  .aimkarte svg{position:absolute;inset:0;width:100%;height:100%}
  .aimkarte div+div{flex:1 1 200px;max-width:46ch}
  .aimkarte p{margin-top:6px}

  .g-reaktion .hud{align-items:end}
  .g-reaktion .buehne{position:relative;flex:1;display:flex;min-height:330px;overflow:hidden}
  .g-reaktion .rfeld{position:relative;isolation:isolate;flex:1;min-height:330px;padding:18px 16px 20px;border:0;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;text-align:center;background:none;color:var(--ink);transition:none;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .g-reaktion .rfeld::before{content:"";position:absolute;inset:0;z-index:-2;visibility:hidden;background:radial-gradient(62% 80% at 50% 62%,var(--h5),var(--h4) 42%,var(--h3))}
  .g-reaktion .rfeld[data-z=signal]::before{visibility:visible}
  .g-reaktion .rfeld:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}
  .g-reaktion .rfeld b{font:900 clamp(58px,8.4vw,118px)/.92 var(--display);text-transform:uppercase;font-variant-numeric:tabular-nums}
  .g-reaktion .rfeld b small{font-size:.42em;margin-left:.18em;text-transform:none}
  .g-reaktion .rfeld span{min-height:1.4em;font-size:17px;line-height:1.4;color:var(--ink)}
  .g-reaktion .rfeld[data-z=warten] b{color:var(--mute)}
  .g-reaktion .rfeld[data-z=signal] b{color:#140806}
  .g-reaktion .rfeld[data-z=frueh] b{text-decoration:line-through;text-decoration-thickness:.07em;color:var(--mute)}
  .g-reaktion .buzz{flex:1 1 0;min-height:0;width:min(100%,400px);max-height:290px;overflow:visible;pointer-events:none}
  .g-reaktion .dom .an{opacity:var(--w,0);transition:opacity .5s}
  .g-reaktion .rfeld[data-z=signal] .dom .an{opacity:1;transition:none}
  .g-reaktion .rfeld[data-z=warten] .dom .an{opacity:0;transition:none}
  .g-reaktion .dom{transition:transform .05s}.g-reaktion .rfeld.down .dom{transform:translateY(16px)}
  .g-reaktion .taeusch{position:absolute;z-index:-1;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 38% 34%,var(--h3),var(--h2) 75%);pointer-events:none}
  .g-reaktion .reihe{display:grid;grid-template-columns:repeat(var(--n),minmax(0,76px));gap:8px;padding:0 0 6px;margin:0 0 0 auto;list-style:none}
  .g-reaktion .reihe li{display:grid;place-items:center;min-height:52px;border-radius:9px;background:linear-gradient(170deg,#353236,#1f1d20);box-shadow:inset 0 1px 0 #ffffff26,0 6px 0 var(--lw,#121113),0 10px 16px #0009}
  .g-reaktion .hud .reihe b{padding:0;font:800 27px/1 var(--display);color:var(--mute)}
  .g-reaktion .reihe li.dran{background:linear-gradient(170deg,#fbf6ef,#ddd6cd);--lw:#9d968e}.g-reaktion .hud .reihe li.dran b{color:#1b1a1c}
  .g-reaktion .laut{padding:0 0 12px;margin:0;color:var(--mute);font-size:15px}
  .r-skala{position:relative;margin:14px 0 18px;padding:0 0 26px}
  .r-skala .r-bahn{position:relative;height:56px;border-radius:9px;background:linear-gradient(#131215,#1d1b1f);box-shadow:inset 0 2px 6px #000a,inset 0 -1px 0 #ffffff14}
  .r-skala .r-bahn i{position:absolute;bottom:8px;width:6px;height:40px;margin-left:-3px;border-radius:3px;background:var(--mute)}
  .r-skala .r-bahn u{position:absolute;bottom:-9px;width:0;height:0;margin-left:-8px;border:8px solid transparent;border-top:0;border-bottom:10px solid var(--ink)}
  .r-skala s{position:absolute;bottom:0;transform:translateX(-50%);text-decoration:none;white-space:nowrap;color:var(--mute);font:500 14px var(--ui)}
  .r-skala s:first-of-type{transform:none}.r-skala s:last-of-type{transform:translateX(-100%)}

  .g-verfolgen .ball{position:absolute;left:0;top:0;width:var(--d);height:var(--d);pointer-events:none}
  .g-verfolgen .tipp{top:calc(50% + 84px)}
  .g-verfolgen .drann{position:absolute;left:18px;top:14px;font:800 30px/1 var(--display);pointer-events:none;color:var(--ink)}
  .g-verfolgen .drann.ab{color:var(--mute)}
  .vfverlauf .fl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin-top:10px;color:var(--mute);font:500 14px/1 var(--ui)}
  .vfverlauf .y{display:flex;flex-direction:column;justify-content:space-between;text-align:right}
  .vfverlauf .b{display:flex;align-items:end;gap:3px;height:130px;padding:0 4px;border-radius:9px;background:linear-gradient(#131215,#1d1b1f);box-shadow:inset 0 2px 6px #000a}
  .vfverlauf .b i{flex:1;min-height:2px;border-radius:3px 3px 0 0}
  .vfverlauf .x{grid-column:2;display:flex;justify-content:space-between;margin-top:3px}
  @media(max-width:560px){.g-aim .hud,.g-verfolgen .hud{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between}.g-aim .hud div,.g-verfolgen .hud div{min-width:0}.g-aim .hud b,.g-verfolgen .hud b{font-size:28px}.g-aim .hud .r-folge{grid-column:1/-1;height:26px;width:100%;max-width:none;margin:0;gap:1px}.g-reaktion .reihe{width:100%;margin:0;grid-template-columns:repeat(var(--n),minmax(0,1fr))}.aimkarte .r-bild{margin:auto}}
  @media(max-height:480px){.play .stage .g-reaktion .hud .reihe{display:grid;grid-template-columns:repeat(var(--n),52px);width:auto;gap:6px}.play .stage .g-reaktion .hud .reihe b{font-size:22px}.g-reaktion .buehne,.g-reaktion .rfeld,.g-aim .feld,.g-verfolgen .feld{min-height:200px}.g-aim .hud .r-folge{height:20px;align-items:end;gap:2px}.g-reaktion .reihe li{min-height:32px;box-shadow:inset 0 1px 0 #ffffff26,0 3px 0 var(--lw,#121113)}.g-reaktion .rfeld b{font-size:44px}}`);

  /* ---------- Aim-Trainer ---------- */
  const karte = (hits, d) => {
    const mx = mean(hits.map(p => p.x)), my = mean(hits.map(p => p.y)), px = v => Math.round(Math.abs(v) * d / 2);
    const lr = px(mx) ? T(`${px(mx)} px zu weit ${mx < 0 ? 'links' : 'rechts'}`, `${px(mx)} px too far ${mx < 0 ? 'left' : 'right'}`) : '', ou = px(my) ? T(`${px(my)} px zu ${my < 0 ? 'hoch' : 'tief'}`, `${px(my)} px too ${my < 0 ? 'high' : 'low'}`) : '';
    const lage = lr || ou ? T(`Im Schnitt triffst du ${[lr, ou].filter(Boolean).join(' und ')}.`, `On average you hit ${[lr, ou].filter(Boolean).join(' and ')}.`) : T('Im Schnitt triffst du genau die Mitte.', 'On average you hit the exact centre.');
    const el = h(`<div class="aimkarte"><div class="r-bild"><canvas width="92" height="92"></canvas><svg viewBox="-54 -54 108 108" role="img" aria-label="${T(`Trefferkarte. ${lage}`, `Hit map. ${lage}`)}"><g transform="translate(${(mx * 53).toFixed(1)} ${(my * 53).toFixed(1)})"><path d="M-7 0H7M0-7V7" stroke="#0c0b0c" stroke-width="5"/><path d="M-7 0H7M0-7V7" stroke="#fff" stroke-width="2"/></g></svg></div><div><h3>${T('Trefferkarte', 'Hit map')}</h3><p>${lage}</p><p class="mute">${T('Je heißer die Stelle, desto öfter hast du dort getroffen. Das Kreuz ist der Mittelpunkt aller Treffer.', 'The hotter the spot, the more often you hit there. The cross is the centre of all hits.')}</p></div></div>`);
    // Dichte der Treffer als Wärmebild
    const x = $('canvas', el).getContext('2d'), G = 92, im = x.createImageData(G, G), D = new Float32Array(G * G), q = .02; let top = .001;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const u = (i + .5) / G * 2 - 1, v = (j + .5) / G * 2 - 1; let s = 0; for (const p of hits) s += Math.exp(-((u - p.x) ** 2 + (v - p.y) ** 2) / q); D[j * G + i] = s; if (s > top) top = s; }
    for (let i = 0; i < G * G; i++) { const v = D[i] / top; im.data.set([...CK.heatRGB(v * .97), Math.min(235, Math.max(0, v - .06) * 520)], i * 4); } x.putImageData(im, 0, 0);
    return el;
  };

  const ALT = { leicht: 'gross', mittel: 'mittel', schwer: 'klein' }; // frühere Option „Größe“, ihre Rekorde gelten weiter

  CK.game({
    id: 'aim', key: 'M', name: T('Aim-Trainer', 'Aim Trainer'), group: 'reflex', tags: ['mouse'], desc: T('Ziele schnell und genau treffen', 'Hit targets fast and precisely'), scoreLabel: T('Schnitt pro Ziel', 'Average per target'),
    how: T('Triff die Scheiben so schnell und genau du kannst. Die erste in der Mitte startet nur die Uhr. Jede Scheibe erscheint heiß und kühlt ab. Auf Leicht sind sie groß, auf Schwer klein.', 'Hit the discs as fast and as precisely as you can. The first one in the middle only starts the clock. Each disc appears hot and cools down. They are large on Easy and small on Hard.'),
    icon: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 3v11M24 34v11M3 24h11M34 24h11"/>',
    opts: [feel.stufe(), { id: 'ziele', label: T('Ziele', 'Targets'), values: [[15, '15'], [30, '30'], [60, '60']], def: 30 }, { id: 'art', label: T('Bewegung', 'Movement'), values: [['frucht', T('Fest', 'Static')], ['kaefer', T('Bewegt', 'Moving')]], def: 'frucht' }],
    variant: o => `${o.ziele}-${ALT[o.stufe]}${o.art === 'kaefer' ? '-kaefer' : ''}`,
    better: 'low', par: v => (v.includes('klein') ? 560 : v.includes('gross') ? 420 : 480) + (v.endsWith('kaefer') ? 50 : 0), format: ms,
    mount(ctx) {
      const N = ctx.opts.ziele, kaefer = ctx.opts.art === 'kaefer', d = { schwer: 44, mittel: 68, leicht: 100 }[ctx.opts.stufe], times = [], hits = [];
      ctx.el.innerHTML = `<div class="hud"><div><b data-n>0/${N}</b>${T('Treffer', 'Hits')}</div><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlklicks', 'Misses')}</div><div class="r-folge" aria-hidden="true">${'<i></i>'.repeat(N)}</div></div><div class="feld rx-raum"><p class="tipp"><span></span></p></div>`;
      const feld = $('.feld', ctx.el), tipp = $('.tipp', ctx.el), G = glut(ctx, feld), balken = $('.r-folge', ctx.el).children, ref = ctx.best() || { leicht: 420, mittel: 480, schwer: 560 }[ctx.opts.stufe] + (kaefer ? 50 : 0), set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let ziel, last = 0, miss = 0, serie = 0, best = 0, pos = { x: .5, y: .5 }, lauf = null;
      // Lage als Anteil des freien Platzes: So bleibt das Ziel auch bei neuer Fenstergröße ganz im Feld.
      const lege = (e, p) => { e.style.left = `calc((100% - ${d}px)*${p.x})`; e.style.top = `calc((100% - ${d}px)*${p.y})`; };
      const put = (e, p) => { e.style.width = e.style.height = d + 'px'; lege(e, p); feld.append(e); return e; };
      const neuesZiel = neu => put(h(`<div class="ziel${neu ? ' kuehl' : ''}"><i></i></div>`), pos);
      const mitte = text => { if (ziel) ziel.remove(); last = 0; lauf = null; pos = { x: .5, y: .5 }; ziel = neuesZiel(false); tipp.firstChild.textContent = text; tipp.hidden = false; };
      const next = () => {
        const w = feld.clientWidth - d, hh = feld.clientHeight - d; let p, far = -1;
        for (let i = 0; i < 30 && far < d * 1.5; i++) { const q = { x: .01 + rand() * .98, y: .01 + rand() * .98 }, a = Math.hypot((q.x - pos.x) * w, (q.y - pos.y) * hh); if (a > far) { far = a; p = q; } }
        pos = p; ziel = neuesZiel(true); if (kaefer) { const a = rand() * 6.283; lauf = { x: Math.cos(a), y: Math.sin(a) }; }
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
          mark(h('<svg class="fehl" viewBox="0 0 20 20"><path d="M2 2l16 16M18 2L2 18"/></svg>'), fx, fy, 450); return;
        }
        ziel.remove();
        if (last) {
          times.push(Math.max(1, now - last)); hits.push({ x, y }); best = Math.max(best, ++serie); ctx.sound('hit'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); set('n', `${times.length}/${N}`); set('s', ms(mean(times)));
          const t = now - last, w = temp(ref, t), b = balken[times.length - 1]; b.style.transform = `scaleY(${Math.max(.08, eng(t / ref / 2)).toFixed(3)})`; b.style.background = CK.heat(.38 + w * .45);
          { const X = z.left - f.left + d / 2, Y = z.top - f.top + d / 2; G.add(X, Y, .35 + w * .6, d * .5 + 30 + w * 40, d / 2); G.funken(X, Y, 5 + w * 12 | 0); }
          if (times.length === N) return ctx.finish({ score: mean(times), facts: [[T('Genauigkeit', 'Accuracy'), num(N / (N + miss) * 100) + ' %'], [T('Beste Serie ohne Fehlklick', 'Best streak without a miss'), best], [T('Schnellstes', 'Fastest'), ms(Math.min(...times))], [T('Langsamstes', 'Slowest'), ms(Math.max(...times))], [T('Fehlklicks', 'Misses'), num(miss)]], extra: karte(hits, d) });
        } else { ctx.sound('go'); ctx.start(); tipp.hidden = true; zeig(ctx); }
        if (!ctx.reduced) {
          if (last) { const v = times[times.length - 1], t = h('<span class="zeit"></span>'); t.textContent = num(v); t.style.color = CK.heatText(.35 + .65 * temp(ref, v)); mark(t, Math.max(30, Math.min(f.width - 30, z.left - f.left + z.width / 2)), Math.max(18, z.top - f.top - 18), 600); }
        }
        last = now; next();
      });
    }
  });

  /* ---------- Reaktion ---------- */
  // Zeitachse 100 bis 500 ms, ein Strich je Versuch, das Dreieck ist der Schnitt
  const VON = 100, BIS = 500, lage = v => eng((v - VON) / (BIS - VON)) * 100;
  const skala = () => h(`<div class="r-skala" aria-hidden="true"><div class="r-bahn"></div>${[100, 200, 300, 400, 500].map(v => `<s style="left:${lage(v)}%">${v === 500 ? '500 ms' : v}</s>`).join('')}</div>`);
  const eintragen = (e, zeiten, ref) => { e.firstChild.innerHTML = zeiten.map(v => `<i style="left:${lage(v)}%;background:${CK.heatText(.3 + .7 * temp(ref, v))}"></i>`).join('') + (zeiten.length ? `<u style="left:${lage(mean(zeiten))}%"></u>` : ''); };
  // Der Buzzer vom Cover. Die glühende Kuppel liegt fertig gezeichnet darüber und wird beim Signal nur eingeschaltet, ohne Übergang.
  const KUPPEL = 'M92 98C92 42 130 12 180 12s88 30 88 86c0 20-40 27-88 27s-88-7-88-27z';
  const BUZZ = `<svg class="buzz" viewBox="0 0 360 222" aria-hidden="true"><defs>
    <linearGradient id="rb1" x2=".3" y2="1"><stop stop-color="#57525a"/><stop offset="1" stop-color="#2a272c"/></linearGradient><linearGradient id="rb2" x2="0" y2="1"><stop stop-color="#2b282d"/><stop offset="1" stop-color="#0f0e10"/></linearGradient>
    <linearGradient id="rb3"><stop stop-color="#4b464c"/><stop offset=".3" stop-color="#e9e4df"/><stop offset=".55" stop-color="#6a656b"/><stop offset=".8" stop-color="#cfc9c5"/><stop offset="1" stop-color="#3b373c"/></linearGradient>
    <radialGradient id="rb4" cx=".36" cy=".22" r=".85"><stop stop-color="color-mix(in srgb,var(--h2),#8a8388 45%)"/><stop offset=".35" stop-color="var(--h1)"/><stop offset="1" stop-color="var(--h0)"/></radialGradient>
    <radialGradient id="rb5" cx=".45" cy=".35" r=".8"><stop stop-color="#fff"/><stop offset=".3" stop-color="var(--h5)"/><stop offset=".65" stop-color="var(--h4)"/><stop offset="1" stop-color="var(--h3)"/></radialGradient></defs>
    <ellipse cx="180" cy="206" rx="176" ry="14" fill="#000" opacity=".55"/><path d="M20 116h320v66q0 20-20 20H40q-20 0-20-20z" fill="url(#rb2)"/><path d="M62 62h236q12 0 17 11l24 45q5 14-12 14H33q-17 0-12-14l24-45q5-11 17-11z" fill="url(#rb1)"/><path d="M62 63h236" stroke="#fff" stroke-opacity=".3"/>
    <g fill="#141215" stroke="#8a8489" stroke-opacity=".6"><ellipse cx="68" cy="74" rx="7" ry="3.5"/><ellipse cx="292" cy="74" rx="7" ry="3.5"/><ellipse cx="46" cy="119" rx="9" ry="4.5"/><ellipse cx="314" cy="119" rx="9" ry="4.5"/></g>
    <ellipse cx="180" cy="105" rx="110" ry="33" fill="#0a090a"/><ellipse cx="180" cy="100" rx="108" ry="31" fill="url(#rb3)"/><ellipse cx="180" cy="100" rx="95" ry="25" fill="#0c0b0d"/>
    <g class="dom"><path d="${KUPPEL}" fill="url(#rb4)"/><path d="M112 66C122 38 146 24 172 22" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/><path class="an" d="${KUPPEL}" fill="url(#rb5)"/></g></svg>`;
  const WART = { leicht: [1000, 1200], mittel: [1200, 2800], schwer: [1000, 4500] }; // Mindestwartezeit und Spielraum in ms
  CK.game({
    id: 'reaktion', key: 'E', name: T('Reaktion', 'Reaction'), group: 'reflex', quick: true, tags: ['mouse', 'keyboard'], desc: T('Drücken, sobald das Feld aufglüht', 'Press the moment the field lights up'), scoreLabel: T('Schnitt aus 5 Versuchen', 'Average of 5 tries'),
    how: T('Sobald das ganze Feld aufglüht, drückst du: Klick, Tipp oder Leertaste. Zu früh zählt nicht. Auf Schwer wartest du länger, und kleine Flecken wollen dich täuschen.', 'Press as soon as the whole field lights up: click, tap or space. Too early does not count. On Hard you wait longer, and small spots try to fool you.'),
    icon: '<circle cx="24" cy="27" r="16"/><path d="M19 3h10M24 3v8M36 13l4-4M24 27l7-7"/>',
    opts: [feel.stufe(), { id: 'signal', label: 'Signal', values: [['farbe', T('Farbe', 'Colour')], ['ton', T('Ton', 'Sound')]], def: 'farbe' }],
    variant: o => feel.key(o.signal, o.stufe),
    better: 'low', par: v => ({ leicht: 220, mittel: 230, schwer: 260 })[feel.hard(v)], format: ms,
    mount(ctx) {
      const N = 5, S = ctx.opts.stufe, ton = ctx.opts.signal === 'ton', stumm = ton && !(CK.S.cfg.vol > 0), sicht = !ton || stumm, times = [];
      ctx.el.innerHTML = `<div class="hud"><div><b data-s>–</b>${T('Schnitt', 'Average')}</div><div><b data-f>0</b>${T('Fehlstarts', 'False starts')}</div><ol class="reihe" style="--n:${N}">${Array.from({ length: N }, (_, i) => `<li aria-label="${T('Versuch', 'Try')} ${i + 1}"><b>${i + 1}</b></li>`).join('')}</ol></div>${stumm ? `<p class="laut">${T('Der Ton ist aus, deshalb kommt zusätzlich ein Farbsignal. Lauter stellst du ihn in den Optionen.', 'Sound is off, so you also get a colour signal. Turn it up in the options.')}</p>` : ''}<div class="buehne rx-raum"><button class="rfeld" type="button"><b></b>${BUZZ}<span></span></button></div>`;
      const feld = $('.rfeld', ctx.el), gross = $('b', feld), klein = $('span', feld), G = glut(ctx, $('.buehne', ctx.el)), ref = ctx.best() || ({ leicht: 220, mittel: 230, schwer: 260 })[S], slots = [...ctx.el.querySelectorAll('.reihe li')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      let z = '', t0 = 0, runde = 0, sperre = 0, fehl = 0, hz = 0;
      // Bildrate vor dem ersten Versuch messen: Sie begrenzt, wie genau ein Bildschirm messen kann. Beim Warten läuft nichts.
      { const d = []; let v = 0; ctx.frame((dt, t) => { if (z !== 'start') return false; if (v) d.push(t - v); v = t; if (d.length < 30) return; hz = Math.round(1000 / d.sort((a, b) => a - b)[15]); return false; }); }
      // Beim Signal ändern sich nur die Fläche und ein Wort, sonst nichts: So ist es im selben Bild zu sehen, in dem die Uhr startet.
      const show = (zustand, big, small = '', heiss = -1) => { z = zustand; feld.dataset.z = zustand; gross.textContent = big; if (zustand === 'signal') { klein.textContent = ''; return; } if (heiss >= 0) { gross.textContent = num(big); gross.append(h('<small>ms</small>')); } klein.textContent = small; slots.forEach((s, i) => s.classList.toggle('dran', i === times.length)); };
      const irrlicht = r => { if (r !== runde || z !== 'warten') return; if (!sicht) return ctx.sound('tick'); const e = h('<i class="taeusch"></i>'); e.style.left = 6 + Math.random() * 60 + '%'; e.style.top = 8 + Math.random() * 55 + '%'; feld.append(e); ctx.after(() => e.remove(), 260); };
      const warten = () => {
        const r = ++runde; ctx.start(); ctx.sound('click'); G.clear();
        show('warten', T('Warten', 'Wait'), ton && !stumm ? T('Drück, sobald du den Ton hörst.', 'Press when you hear the sound.') : T('Drück, sobald das ganze Feld aufglüht.', 'Press when the whole field lights up.'));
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
        feld.classList.add('down'); ctx.after(() => feld.classList.remove('down'), 90);
        if (z === 'warten' || (z === 'signal' && t - t0 < 80)) { // unter 80 ms ist geraten
          runde++; set('f', ++fehl); ctx.sound('error'); sperre = t + 350; return show('frueh', T('Zu früh', 'Too early'), T('Der Versuch zählt nicht. Drück für einen neuen.', 'That try does not count. Press for a new one.'));
        }
        if (z !== 'signal') return warten();
        runde++; const v = t - t0, w = temp(ref, v), sl = slots[times.length].firstElementChild; sl.textContent = num(v); sl.style.color = CK.heatText(.3 + w * .7); sl.parentElement.style.setProperty('--lw', CK.heat(.4 + w * .4)); feld.style.setProperty('--w', (.15 + w * .7).toFixed(2)); times.push(v); sperre = t + 350; set('s', ms(mean(times)));
        ctx.sound('combo', v < 200 ? 8 : v < 260 ? 5 : 2);
        if (times.length < N) show('pause', v, T('Drück für den nächsten Versuch.', 'Press for the next try.'), w); else show('ende', v, '', w);
        { const r = feld.getBoundingClientRect(); G.add(r.width / 2, r.height * .55, .4 + w * .5, 110 + w * 130); G.funken(r.width / 2, r.height * .5, w * 26 | 0); }
        if (times.length < N) return;
        ctx.after(() => { const m = mean(times), karte = h(`<div><h3>${T('Deine fünf Versuche', 'Your five tries')}</h3></div>`), a = skala(); eintragen(a, times, ref); karte.append(a); if (hz) karte.append(h(`<p class="mute">${T(`Dein Bildschirm zeigt etwa ${num(hz)} Bilder pro Sekunde. Damit ist ein einzelner Versuch auf rund ${num(1000 / hz)} ms genau.`, `Your screen shows about ${num(hz)} frames per second, so a single try is accurate to roughly ${num(1000 / hz)} ms.`)}</p>`)); ctx.finish({ score: m, facts: [[T('Bester', 'Best'), ms(Math.min(...times))], [T('Schlechtester', 'Worst'), ms(Math.max(...times))], [T('Streuung', 'Spread'), '± ' + ms(Math.sqrt(mean(times.map(x => (x - m) ** 2))))], [T('Fehlstarts', 'False starts'), num(fehl)]], note: ton && !stumm ? T('Kopfhörer mit Bluetooth geben den Ton verzögert aus. Mit Kabel misst du genauer.', 'Bluetooth headphones play sound with a delay. Wired ones measure more accurately.') : '', extra: karte }); }, 700);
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
  const verlauf = (b, secs) => { const s = secs / b.length, p = b.map(x => Math.min(100, Math.round(x / s / 10))); return h(`<div class="vfverlauf"><h3>${T('Zeit auf dem Ziel im Verlauf', 'Time on target over the round')}</h3><div class="fl"><div class="y"><span>100 %</span><span>50</span><span>0</span></div><div class="b" role="img" aria-label="${T(`Anteil auf dem Ziel, ein Balken je ${s === 1 ? 'Sekunde' : s + ' Sekunden'}: ${p.join(', ')} Prozent`, `Share on target, one bar per ${s} s: ${p.join(', ')} percent`)}">${p.map((x, i) => `<i style="height:${x}%;background:${CK.heat(.25 + x / 100 * .75)}" title="${i * s}–${(i + 1) * s} s: ${x} %"></i>`).join('')}</div><div class="x"><span>0 s</span><span>${secs / 2} s</span><span>${secs} s</span></div></div></div>`); };

  CK.game({
    id: 'verfolgen', key: 'V', name: T('Verfolgen', 'Tracking'), group: 'reflex', tags: ['mouse'], desc: T('Den Zeiger auf dem Ziel halten', 'Keep the pointer on the target'), scoreLabel: T('Zeit auf dem Ziel', 'Time on target'),
    how: T('Halt den Zeiger auf der Scheibe. Sie wird langsam schneller und heizt sich auf, solange du drauf bist. Am Handy ziehst du mit dem Finger. Auf Leicht ist sie groß und langsam, auf Schwer deutlich schneller.', 'Keep the pointer on the disc. It slowly speeds up and heats up while you stay on it. On a phone, drag with your finger. On Easy it is big and slow, on Hard a lot faster.'),
    icon: '<path d="M4 38c9 2 6-15 14-15 5 0 3 9 8 8" stroke-dasharray="4 4"/><circle cx="33" cy="19" r="11"/><path d="M33 19l10 21-6-2-3 6z" fill="none"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[20, '20 s'], [40, '40 s']], def: 20 }],
    variant: o => `${o.zeit}-${{ leicht: 'leicht', mittel: 'ruhig', schwer: 'schnell' }[o.stufe]}`, // Rekorde der früheren Option „Tempo“ gelten weiter
    better: 'high', par: v => v.endsWith('schnell') ? 70 : v.endsWith('leicht') ? 88 : 80, format: v => num(v, 1) + ' %',
    mount(ctx) {
      const secs = ctx.opts.zeit, total = secs * 1000, D = ctx.opts.stufe === 'leicht' ? 110 : 84, HALT = 500, fast = { leicht: .55, mittel: .8, schwer: 1.2 }[ctx.opts.stufe];
      ctx.el.innerHTML = `<div class="hud"><div><b data-t>${num(secs, 1)}</b>${T('Sekunden', 'Seconds')}</div><div><b data-p>–</b>${T('auf dem Ziel', 'on target')}</div><div><b data-l>${num(0, 1)} s</b>${T('am Stück', 'in a row')}</div></div><div class="feld rx-raum"><canvas class="r-glut" aria-hidden="true"></canvas><div class="ball" style="--d:${D}px"></div><p class="tipp"><span>${T('Geh auf die Scheibe und bleib kurz drauf', 'Move onto the disc and stay there for a moment')}</span></p><div class="drann" hidden></div></div>`;
      const feld = $('.feld', ctx.el), cv = $('.r-glut', feld), g = cv.getContext('2d'), ball = $('.ball', ctx.el), lage = $('.drann', ctx.el), uhrT = $('[data-t]', ctx.el), P = $('[data-p]', ctx.el), L = $('[data-l]', ctx.el);
      // Bahn: je Achse drei Schwingungen mit zufälligem Tempo. Sie starten in der Mitte und wiederholen sich praktisch nie.
      const achse = () => [[.5, .55], [.3, .95], [.2, 1.6]].map(([g, f]) => ({ g, f: f * (.85 + rand() * .3) * (rand() < .5 ? -1 : 1), a: 0 }));
      const ax = achse(), ay = achse(), ort = a => .5 + .5 * Math.sin(Math.PI / 2 * a.reduce((s, o) => s + o.g * Math.sin(o.a), 0));
      // Kugel im Ring, hinter ihr die Spur wie auf dem Cover. Der Ring ist genau die Fläche, die zählt: dünn und hell = daneben, dick und glühend = drauf.
      let spur = [], spurZeit = 0; const M = CK.stoff.mix;
      const male = (x, y, w, hh, on, wa, dt) => {
        const d = Math.min(2, devicePixelRatio || 1), F = CK.flamme(), R = D / 2; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(hh * d)) { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); }
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, hh);
        if (laeuft && !ctx.reduced) { spurZeit += dt; if (spurZeit > 45) { spurZeit = 0; spur.push([x, y, on ? wa : 0]); if (spur.length > 22) spur.shift(); } }
        spur.forEach(([a, b, k], i) => { const q = (i + 1) / spur.length; g.globalAlpha = .2 + .8 * q; CK.stoff.kugel(g, a, b, 3 + 10 * q, { heiss: k * (.35 + .65 * q) }); }); g.globalAlpha = 1;
        g.fillStyle = '#0008'; g.beginPath(); g.ellipse(x, y + R + 12, R * .8, 7, 0, 0, 7); g.fill();
        if (on) CK.stoff.schein(g, x, y, D * 2.1, .3 + .5 * wa); CK.stoff.kugel(g, x, y, R * (on ? .74 : .6), { heiss: on ? wa : 0 });
        g.lineWidth = on ? 8 : 5; g.strokeStyle = '#0a090b'; g.beginPath(); g.arc(x, y + 3, R - g.lineWidth / 2, 0, 7); g.stroke();
        g.lineWidth = on ? 7 : 4; g.strokeStyle = on ? M(F[4], F[5], wa) : '#e6dfd6'; g.beginPath(); g.arc(x, y, R - g.lineWidth / 2, 0, 7); g.stroke();
        g.fillStyle = on ? '#fff' : '#e6dfd6'; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 2); g.beginPath(); g.roundRect(R - 12, -2.5, 18, 5, 2); g.fill(); g.restore(); }
        if (!laeuft && halt) { g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, R - 3.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, halt / HALT)); g.stroke(); }
      };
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
        const wa = .55 + .43 * eng(serie / 4000); male(x, y, w, hh, on, wa, dt);
        if (!laeuft) {
          halt = on ? halt + dt : 0;
          if (halt >= HALT) { laeuft = true; $('.tipp', ctx.el).remove(); lage.hidden = false; ctx.start(); ctx.sound('go'); }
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
