/* Klicken: CPS-Test, Leertasten-Test, Doppelklick */
{
  const { T, h, num, $, feel } = CK;
  // Alle elf Spiele aus klick.js, reflex.js und denken.js: Bühne bis an den Fensterrand, unten eine dunkle Leiste als Abschluss
  const BREIT = ':is(.g-cps,.g-leertaste,.g-doppelklick,.g-aim,.g-reaktion,.g-verfolgen,.g-sequenz,.g-zahlen,.g-muster,.g-schulte,.g-farbfalle)', GANZ = ':is(.g-cps,.g-leertaste,.g-reaktion)';
  CK.css(`
  .play:has(>.stage>${BREIT}){isolation:isolate}
  .play>.stage:has(>${BREIT}){margin-inline:calc(var(--pad)*-1)}
  @media(max-height:480px) and (orientation:landscape){.play>.stage:has(>${BREIT}){min-height:calc(100dvh - var(--kopf) - 4px)}}
  .play:has(>.stage>${BREIT})>.foot{margin-inline:calc(var(--pad)*-1);padding:8px var(--pad);background:var(--dunkel);color:#fff;opacity:1}.play:has(>.stage>${BREIT})>.foot kbd{background:#ffffff33}
  .play>.stage:has(>${GANZ}),.stage>${GANZ}.root{position:static;overflow:visible}
  .kl-grund{position:absolute;z-index:-1;top:0;left:calc(var(--pad)*-1);width:calc(100% + 2*var(--pad));height:100%;pointer-events:none}
  .kl-pad{position:relative;flex:1;display:flex;flex-direction:column;justify-content:flex-end;width:100%;min-height:340px;margin:0;padding:0;border:0;background:none;color:var(--ink);font:italic 800 19px/1.2 var(--ui);text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .kl-pad:focus-visible{outline-offset:-6px}
  .kl-hin{align-self:center;max-width:calc(100% - 40px);margin-bottom:26px;padding:13px 26px;transform:skewX(var(--s));background:var(--dunkel);color:#fff;text-wrap:balance}.kl-hin>span,.kl-tempo i>span{display:block;transform:skewX(8deg)}
  .kl-band{overflow:hidden}
  .kl-tempo{display:flex;gap:6px;width:calc(100% + 24px);margin:0 -12px;transform:skewX(var(--s))}
  .kl-tempo i{flex:1;padding:15px 30px;text-align:left;font:inherit;background:var(--bg);color:var(--ink)}
  .kl-tempo b{font-weight:900}.kl-tempo small{font-size:15px;font-weight:700;display:inline-block;margin-left:10px}
  html:not([data-set=sunset]) .kl-tempo i{background:var(--deep)}html:not([data-set=sunset]) .kl-tempo i.dein{background:var(--acc);color:var(--acci)}
  .laeuft :is(.kl-hin,.kl-tempo){visibility:hidden}
  .klick-verlauf .saeulen{display:flex;align-items:end;gap:4px;height:130px;margin-top:10px;transform:skewX(var(--s));transform-origin:0 100%}.klick-verlauf i{flex:1;max-width:none;min-height:4px;background:var(--dunkel)}.klick-verlauf i.top{background:var(--acc)}

  .g-doppelklick .kl-pad{display:grid;grid-template:minmax(0,1fr)/minmax(0,1.15fr) minmax(0,1fr);text-align:left}
  .g-doppelklick .kl-feld{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:clamp(14px,3vw,48px);padding:16px clamp(30px,7vw,110px) 16px var(--pad)}
  .g-doppelklick .kl-feld::before{content:"";position:absolute;z-index:-2;inset:0 5% 0 -20%;background:var(--deep);transform:skewX(var(--s))}
  .g-doppelklick .maus{flex:none;height:clamp(170px,42vh,400px);aspect-ratio:60/86;overflow:visible;transform:rotate(-9deg);transition:transform .05s}
  .g-doppelklick .maus .taste1{fill:var(--deep)}.g-doppelklick .maus .koerper{fill:var(--zwei)}html:not([data-set=sunset]) .g-doppelklick .maus .koerper{fill:var(--mute)}
  .g-doppelklick .unten .maus{transform:rotate(-9deg) translateY(7px) scale(.97)}.g-doppelklick .unten .maus .taste1{fill:var(--acc)}
  .g-doppelklick .kl-z b{display:block;font:italic 900 clamp(84px,min(22vh,10.5vw),190px)/.9 var(--ui);font-stretch:108%;letter-spacing:-.05em;font-variant-numeric:tabular-nums}.g-doppelklick .kl-z{min-width:min(250px,40vw);font-size:clamp(18px,1.8vw,25px)}
  .g-doppelklick .welle{position:absolute;z-index:-1;left:26%;top:38%;width:0;height:0}.g-doppelklick .welle::before{content:"";position:absolute;width:300px;height:300px;margin:-150px;border:26px solid var(--acc);border-radius:50%;animation:kl-welle .46s cubic-bezier(.1,.8,.3,1) both}.g-doppelklick .welle.zwei::before{border-color:var(--zwei)}
  @keyframes kl-welle{from{transform:scale(.25)}to{transform:scale(2.1);border-width:0}}
  .dk-mess{display:flex;flex-direction:column}.dk-mess .spuren{position:relative}.dk-mess .rk{position:absolute;z-index:1;top:-4px;bottom:-4px;width:4px;margin-left:-2px;background:var(--ink);box-shadow:0 0 0 2px var(--bg)}
  .dk-mess .achse+p{margin:8px 0 0;font:italic 700 16px/1.4 var(--ui)}.extra .dk-mess{margin-top:14px;padding:0 10px}.extra .dk-mess .spur{height:26px}
  .g-doppelklick .mess{padding:18px calc(var(--pad) + 20px) 18px 0;pointer-events:none}
  .g-doppelklick .stand{display:flex;gap:10px 44px;padding-bottom:16px}.g-doppelklick .stand b{display:block;font:italic 900 clamp(30px,3.4vw,46px)/1 var(--ui);font-variant-numeric:tabular-nums}
  .dk-mess .spuren{flex:1;display:grid;grid-auto-rows:minmax(0,1fr);gap:6px;transform:skewX(var(--s))}
  .dk-mess .spur{position:relative;display:block;min-height:18px;background:var(--deep);overflow:hidden}
  .dk-mess .spur i{position:absolute;inset:0;transform:scaleX(0);transform-origin:left;background:var(--zwei)}
  .dk-mess .spur.lauf i{transform:scaleX(1);transition:transform var(--max) linear}
  .dk-mess .spur.da i{background:var(--dunkel)}.dk-mess .spur.best i{background:var(--acc)}
  html:not([data-set=sunset]) .dk-mess .spur.da:not(.best) i{background:var(--mute)}
  .dk-mess .spur b{position:absolute;top:50%;translate:10px -50%;transform:skewX(8deg);font:italic 900 clamp(16px,2.6vh,24px)/1 var(--ui);color:var(--ink);font-variant-numeric:tabular-nums}
  .dk-mess .spur b.in{color:#fff}.dk-mess .spur.best b.in{color:var(--acci)}html:not([data-set=sunset]) .dk-mess .spur.da:not(.best) b.in{color:var(--bg)}
  .dk-mess .achse{display:flex;justify-content:space-between;font-size:15px;font-weight:700;padding-top:8px}
  .klick-verlauf .feld{position:relative;margin-top:14px}.klick-verlauf .soll{position:absolute;left:0;right:0;height:4px;margin-bottom:-2px;background:var(--ink);box-shadow:0 0 0 3px var(--bg)}
  .klick-verlauf .achse{display:flex;justify-content:space-between;gap:12px;padding-top:7px;font:italic 700 15px/1.3 var(--ui)}.klick-verlauf .soll-t::before{content:"";display:inline-block;width:24px;height:4px;margin-right:9px;vertical-align:4px;background:var(--ink)}.klick-verlauf .feld~p{margin-top:8px}
  @media(max-width:760px){.kl-pad{font-size:17px}.kl-hin{margin-bottom:18px;padding:11px 20px}.kl-tempo i{padding:12px 8px 12px 18px;font-size:16px}.kl-tempo small{display:block;margin:4px 0 0}
  .g-doppelklick .kl-pad{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(150px,1fr) auto}.g-doppelklick .kl-feld{padding:6px 20px;gap:26px}.g-doppelklick .kl-z{min-width:150px}.g-doppelklick .kl-z b{font-size:76px}.g-doppelklick .welle{left:20%}.dk-mess .spur{min-height:15px;height:2.1svh}.dk-mess .spur b{font-size:15px}.g-doppelklick .kl-feld::before{inset:-40px -20% 6% -20%;transform:skewY(-4deg)}.g-doppelklick .maus{height:min(19svh,210px)}.g-doppelklick .mess{padding:4px 26px 14px 30px}.g-doppelklick .stand{padding-bottom:10px}.dk-mess .spuren{gap:4px}}
  @media(max-height:480px){.kl-pad{min-height:min(260px,calc(100dvh - 80px))}.kl-hin{margin-bottom:10px;padding:8px 18px;font-size:16px}.kl-tempo i{padding:8px 24px;font-size:15px}.g-doppelklick .kl-pad{grid-template-columns:1fr 1fr;grid-template-rows:none}.g-doppelklick .maus{height:min(40vh,170px)}.g-doppelklick .kl-z b{font-size:60px}.g-doppelklick .stand{padding-bottom:4px;gap:6px 22px;font-size:15px;white-space:nowrap}.g-doppelklick .stand b{font-size:24px}.g-doppelklick .mess{padding-block:6px}.dk-mess .spuren{gap:3px}.dk-mess .spur{min-height:9px}.dk-mess .spur b{font-size:14px}}`);

  // Abstand zum eigenen Rekord für Werte in ms (auch für reflex.js)
  feel.zumRekord = (v, best) => { const d = Math.round(v - best); return d ? `${num(Math.abs(d))} ms ${d < 0 ? T('unter Rekord', 'under record') : T('über Rekord', 'over record')}` : T('wie dein Rekord', 'level with your record'); };

  /* Tempo über die Runde als Säulen, farbig ab dem Rekordtempo (sonst dem Ziel). Zwischen zwei Anschlägen zählt anteilig, sonst springt die Kurve bei jedem Anschlag.
     Gemittelt über eine Sekunde, in kurzen Runden über weniger. */
  const kurve = (times, secs, soll, name) => {
    const n = times.length, total = secs * 1000, w = Math.min(500, total / 5), gap = n > 1 ? times[n - 1] / (n - 1) : total; ANZ = Math.min(30, Math.max(12, secs * 2)); let j = 0;
    const bis = t => { while (j && times[j] > t) j--; while (j < n - 1 && times[j + 1] <= t) j++; const a = times[j], b = j < n - 1 ? times[j + 1] : a + gap; return j + Math.min(1, (t - a) / Math.max(1, b - a)); };
    const v = Array.from({ length: ANZ }, (_, i) => { const t = total * (i + .5) / ANZ, a = Math.max(0, t - w), b = Math.min(total, t + w); return (bis(b) - bis(a)) / (b - a) * 1000; });
    const spitze = Math.max(...v), oben = Math.max(spitze, soll) * 1.05, y = x => (x / oben * 100).toFixed(1), h1 = times.filter(t => t < total / 2).length, h2 = n - h1, p = Math.round((h2 / Math.max(1, h1) - 1) * 100);
    const halb = secs < 5 || h1 < 5 ? '' : p ? T(` Zweite Hälfte ${num(Math.abs(p))} % ${p < 0 ? 'langsamer' : 'schneller'} als die erste.`, ` Second half ${num(Math.abs(p))} % ${p < 0 ? 'slower' : 'faster'} than the first.`) : T(' Beide Hälften gleich schnell.', ' Both halves equally fast.');
    return h(`<div class="klick-verlauf"><h3>${T('Tempo im Verlauf', 'Pace over the round')}</h3><div class="feld" aria-hidden="true"><div class="saeulen">${v.map(x => `<i${x >= soll ? ' class="top"' : ''} style="height:${y(x)}%"></i>`).join('')}</div><span class="soll" style="bottom:${y(soll)}%"></span></div><div class="achse"><span>0 s</span><span class="soll-t">${name} ${num(soll, 1)}</span><span>${num(secs)} s</span></div><p>${T(`Spitze ${num(spitze, 1)} pro Sekunde.`, `Peak ${num(spitze, 1)} per second.`)}${halb}</p></div>`);
  };

  /* ---------- Fläche für CPS-Test und Leertaste. Sie füllt die ganze Spielseite und zeigt alles: Zahl, Tempo, Restzeit (die dunklere Fläche weicht zurück), Verlauf unten.
     Ab jeder Tempostufe springt die ganze Seite in eine andere Szene. Gezeichnet wird nur, gemessen wird in counter. ---------- */
  const M = Math, TAU = M.PI * 2, KIPP = .1405, SCHR = 'Archivo,"Arial Black",Arial,sans-serif', cl = v => M.max(0, M.min(1, v)), eo = p => 1 - (1 - cl(p)) ** 3, fr = v => v - M.floor(v), hs = n => fr(M.sin(n * 127.1 + 11.7) * 43758.5453);
  const viel = (x, f, ...p) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]); x.fill(); };
  const platte = (x, f, X, Y, W, H) => { const k = H * KIPP; viel(x, f, X + k, Y, X + W + k, Y, X + W, Y + H, X, Y + H); }; // schräge Platte
  const schrift = (x, f, t, X, Y, g, al = 'center') => { x.font = `italic 900 ${g}px ${SCHR}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(t, X, Y + g * .05); };
  const bunt = () => document.documentElement.dataset.set === 'sunset';
  const flaeche = (ctx, { secs, stufen, szenen, taste }) => {
    const v = $('.kl-grund', ctx.el), pad = $('.pad', ctx.el), x = v.getContext('2d'), total = secs * 1000, N = secs < 2 ? 10 : M.min(30, secs * 5), vorher = document.documentElement.dataset.szene, wucht = !ctx.reduced;
    const stand = { n: 0, tempo: 0, zeit: 0, laeuft: false, stufe: 0, voll: false, unten: false, eimer: Array(N).fill(0) }, fl = []; let vor = null, tw = -1e9, px = 0, py = 0, stoss = -1e9, w = 0, hh = 0, r = 1;
    const farben = n => { if (bunt()) return CK.szene(szenen[n]); const s = CK.szene(szenen[0]); return { ...s, d: CK.mix(s.deep, s.acc, [0, .1, .18, .26][n]) }; };
    ctx.clean(() => { if (vorher) CK.setSzene(vorher); });
    const grund = (q, rest) => { x.fillStyle = q.bg; x.fillRect(-20, -20, w + 40, hh + 40); const X = (w + hh * .2) * rest; viel(x, q.d, -20, -20, X, -20, X - hh * KIPP, hh + 20, -20, hh + 20); };
    const mal = t => {
      const j = performance.now(), q = M.min(2, devicePixelRatio || 1); if (v.clientWidth !== w || v.clientHeight !== hh || q !== r) { w = v.clientWidth; hh = v.clientHeight; r = q; v.width = w * r; v.height = hh * r; } if (!w || !hh) return;
      const c = farben(stand.stufe), o = pad.offsetTop - v.offsetTop, u = o + pad.offsetHeight, H = u - o, hd = w < 700, rest = stand.laeuft ? cl(1 - stand.zeit / total) : 1, s = wucht ? cl((j - stoss) / 130) : 1;
      x.setTransform(r, 0, 0, r, 0, 0); if (stand.laeuft && s < 1) x.translate((hs(stand.n) - .5) * (1 - s) * 10, (1 - s) * 5);
      const p = (j - tw) / 230; if (vor && p < 1 && wucht) { grund(vor, rest); const R = eo(p) * M.hypot(w, hh) * 1.2; x.save(); x.beginPath(); x.moveTo(px - R * 1.3, py + R); x.lineTo(px - R * .7, py - R); x.lineTo(px + R * 1.3, py - R); x.lineTo(px + R * .7, py + R); x.clip(); grund(c, rest); x.restore(); } else grund(c, rest);
      if (!stand.laeuft) for (let k = 0; k < 6; k++) { const W = w + 700; platte(x, c.bg, ((hs(k * 7) * W + (wucht ? t / 1000 : 0) * (40 + 70 * hs(k))) % W) - 350, 0, 50 + hs(k * 3) * 210, hh); }
      // Verlauf: Höhe ist das Tempo in diesem Abschnitt
      const b = w / N, je = total / N / 1000; for (let i = 0; i < N; i++) { const n = stand.eimer[i]; if (n) { const B = H * (taste ? .42 : .3) * M.min(1, n / je / 16); platte(x, c.dunkel, i * b, u - B, b * .84, B); } }
      const my = o + H * (taste ? .34 : .44), G0 = M.min(w * .44, H * (taste ? .5 : .62));
      if (wucht) for (const f of fl) {
        const z = (j - f.j) / (taste ? 620 : 420); if (z >= 1) continue; const e = eo(z);
        if (taste) { for (let i = 0; i < 5; i++) { const g = M.min(w, H) * (.05 + .05 * hs(i + f.s * 7)) * (1 - z); x.save(); x.translate(f.X + (hs(i * 3 + f.s * 9) - .5) * w * .75 * (.4 + e * .6), f.Y - H * (.25 + .75 * hs(i + f.s * 5)) * e); x.rotate((hs(i + f.s) - .5) * 7 * z); x.fillStyle = [c.b, c.a, c.ink][i % 3]; x.fillRect(-g / 2, -g / 2, g, g); x.restore(); } continue; }
        const g = 60 + 190 * e; x.save(); x.translate(f.X, f.Y); x.transform(1, 0, -KIPP, 1, 0, 0); x.strokeStyle = c.b; x.lineWidth = 26 * (1 - z); x.strokeRect(-g / 2, -g / 2, g, g); x.restore();
        for (let i = 0; i < 7; i++) { const a = (i / 7 + f.s) * TAU, d = 40 + 190 * e * (.6 + hs(i + f.s * 9) * .7), k = 20 * (1 - z); x.save(); x.translate(f.X + M.cos(a) * d, f.Y + M.sin(a) * d + z * z * 90); x.rotate(a); viel(x, i % 2 ? c.a : c.ink, -k, -k * .5, k * 1.3, 0, -k, k * .5); x.restore(); }
      }
      if (taste) { // die Taste selbst: sinkt ein, solange sie gehalten wird
        const B = M.min(w * .86, 980), K = M.min(H * .24, 150), ti = K * .26, Y = o + H * (stand.laeuft ? .7 : .4) - (stand.laeuft ? 0 : K * .4), dr = stand.unten || (!stand.laeuft && wucht && fr(t / 720) < .16) ? 1 : 0, X = w / 2 - B / 2 - K * .07; stand.y = Y;
        platte(x, c.dunkel, X - ti * KIPP, Y + ti, B, K); platte(x, c.a, X - ti * KIPP * dr, Y + ti * dr, B, K); schrift(x, c.ai, taste, w / 2 - ti * KIPP * dr, Y + ti * dr + K * .5, M.min(K * .5, B * .11));
        if (!stand.laeuft) return;
      } else if (!stand.laeuft) {
        const B = M.min(w * .74, 640), K = M.min(H * .46, 250, B * .5), dr = stand.unten || (wucht && fr(t / 720) < .16) ? 1 : 0, Y = o + H * .4 - K / 2, X = w / 2 - B / 2 - K * .07;
        platte(x, c.dunkel, X - 16, Y + 20, B, K); platte(x, c.a, X - 16 * dr, Y + 20 * dr, B, K); schrift(x, c.ai, T('Klick', 'Click'), w / 2 - 16 * dr, Y + K / 2 + 20 * dr, M.min(K * .72, B * .3)); return;
      }
      x.font = `italic 900 100px ${SCHR}`; const G = M.min(G0, w * .84 / x.measureText(stand.n).width * 100), pu = wucht ? 1 - s : 0;
      x.save(); x.translate(w / 2, my); x.scale(1 + .16 * pu, 1 + .06 * pu); schrift(x, c.ink, stand.n, 0, 0, G); x.restore();
      const g = hd ? 22 : 31, txt = `${num(stand.tempo, 1)} ${T('pro Sekunde', 'per second')}`, K = g * 1.95, Y = taste ? o + H * .57 : my + G * .45; x.font = `italic 900 ${g}px ${SCHR}`; const B = x.measureText(txt).width + g * 1.7;
      platte(x, stand.voll ? c.a : c.dunkel, w / 2 - B / 2 - K * .07, Y, B, K); schrift(x, stand.voll ? c.ai : c.dki, txt, w / 2, Y + K / 2, g);
      schrift(x, c.ink, num(M.max(0, total - stand.zeit) / 1000, 1), w - (hd ? 20 : 48), o + (hd ? 24 : 40), hd ? 40 : 68, 'right');
      if (stand.renn) schrift(x, c.ink, stand.renn, hd ? 20 : 48, o + (hd ? 24 : 40), hd ? 20 : 34, 'left');
      // Unten: Balken sind deine Anschläge, der Strich läuft im Tempo des Rekords
      x.fillStyle = c.dunkel; x.fillRect(0, u - 16, w, 16); x.fillStyle = c.a; x.fillRect(0, u - 12, w * cl(stand.n / stand.ganz), 12); x.fillStyle = c.dki; x.fillRect(w * cl(stand.zeit / total) - 3, u - 16, 6, 16);
    };
    ctx.frame((dt, t) => mal(t));
    return {
      stand,
      hau(X, Y) { const j = performance.now(); stoss = j; if (X === undefined) { X = w / 2; Y = stand.y || hh / 2; } px = X; py = Y; fl.push({ X, Y, j, s: hs(stand.n * 3) }); if (fl.length > 26) fl.shift(); if (!stand.laeuft) { stand.laeuft = true; pad.classList.add('laeuft'); } },
      stufe(tempo) { // hoch sofort, herunter erst etwas unter der Schwelle, sonst flackert es an der Grenze
        let n = 0; stufen.forEach((s, i) => { if (tempo >= s * (stand.stufe > i ? .88 : 1)) n = i + 1; }); if (n === stand.stufe) return;
        const rauf = n > stand.stufe; vor = farben(stand.stufe); stand.stufe = n; tw = performance.now(); if (bunt()) CK.setSzene(szenen[n]); if (rauf) ctx.sound('erupt', .05 + n * .1);
      }
    };
  };
  const tempoleiste = (stufen, szenen, ziel) => `<span class="kl-band"><span class="kl-tempo">${stufen.map((v, i) => `<i data-szene="${szenen[i + 1]}"${v === ziel ? ' class="dein"' : ''}><span><b>${T('ab', 'from')} ${num(v, v % 1 ? 1 : 0)}</b>${v === ziel ? `<small>${T('dein Ziel', 'your target')}</small>` : ''}</span></i>`).join('')}</span></span>`;
  const geruest = (cls, text, hin, leiste) => `<canvas class="kl-grund" aria-hidden="true"></canvas><button class="pad kl-pad${cls}" aria-label="${text}"><span class="kl-hin"><span>${hin}</span></span>${leiste}</button>`;

  /* Gemeinsamer Ablauf: zählt Anschläge in fester Zeit, der erste startet die Uhr. Die Stufe legt nur das Zieltempo fest. */
  const counter = (ctx, { secs, ziel, unit, F }) => {
    const times = [], total = secs * 1000, S = F.stand, best = ctx.best(), soll = best || ziel, name = best ? T('Rekord', 'Record') : T('Ziel', 'Target'); let t0 = 0, ab = 0, ueber = 0, letzt = 0, vor = 0; S.ganz = soll * secs;
    const end = () => {
      const cps = times.length / secs, gaps = times.slice(1).map((t, i) => t - times[i]);
      ctx.finish({ score: cps, facts: [[unit, num(times.length)], [T('Zeit über dem Zieltempo', 'Time above target pace'), num(ueber / 1000, 1) + ' s'], [T('Schnellster Abstand', 'Shortest gap'), gaps.length ? num(Math.min(...gaps)) + ' ms' : '–']], extra: kurve(times, secs, soll, name) });
    };
    const loop = () => {
      const e = performance.now() - t0; if (e >= total) { end(); return false; }
      while (times[ab] < e - 1000) ab++;
      const r = (times.length - ab) / Math.max(.6, Math.min(1, e / 1000)); S.voll = r >= ziel && times.length > 2;
      if (S.voll) ueber += e - letzt; letzt = e; S.zeit = e; S.tempo = times.length > 2 ? r : 0; F.stufe(S.tempo);
      // Rennen gegen das Tempo des Rekords, ohne Rekord gegen das Ziel
      const d = times.length - soll * e / 1000; if (Math.abs(d - vor) > .8) vor = Math.round(d); // erst ab fast einem ganzen Anschlag umspringen, sonst flackert der Text
      S.renn = times.length > soll * secs + 1e-6 ? best ? T('Rekord geschlagen', 'Record beaten') : T('Ziel geschafft', 'Target reached') : (vor ? num(Math.abs(vor)) + (vor > 0 ? T(' vor dem ', ' ahead of ') : T(' hinter dem ', ' behind ')) : T('gleichauf mit dem ', 'level with ')) + (best ? T('Rekord', 'your record') : T('Ziel', 'the target'));
    };
    feel.away(ctx, weg => { if (weg && t0) ctx.restart(); }); // halbe Runden im verborgenen Tab zählen nicht
    return e => {
      const jetzt = performance.now(), t = Math.min(jetzt, (e && e.timeStamp) || jetzt); // Zeitpunkt der Eingabe, nicht der Verarbeitung
      if (!t0) { t0 = t; ctx.start(); ctx.frame(loop); ctx.after(end, total); }
      if (t - t0 >= total) return false;
      const z = Math.max(0, t - t0); times.push(z); S.n = times.length; S.eimer[Math.min(S.eimer.length - 1, Math.floor(z / total * S.eimer.length))]++; ctx.sound('click'); if (times.length % 10 === 0) ctx.sound('combo', Math.min(15, times.length / 10)); return true;
    };
  };
  const keineTasten = (ctx, pad) => ctx.on(pad, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }); // sonst klickt die Tastatur mit
  const los = (ctx, fn) => { for (const t of ['pointerup', 'pointercancel', 'blur']) ctx.on(window, t, fn); };

  /* ================= CPS-Test ================= */
  const ZIEL = { leicht: 6, mittel: 9, schwer: 12 }, STUFEN = Object.values(ZIEL), SZENEN = ['t2', 't1', 'a1', 'm2'];
  CK.game({
    id: 'cps', key: 'C', name: T('CPS-Test', 'CPS Test'), group: 'click', quick: true, tags: ['speed'], desc: T('Klicks pro Sekunde', 'Clicks per second'), scoreLabel: T('Klicks pro Sekunde', 'Clicks per second'),
    how: T('Klick so schnell du kannst, ab dem ersten Klick läuft die Zeit. Bei 6, 9 und 12 Klicks pro Sekunde springt die ganze Seite in eine neue Farbe. Dein Ziel ist 6 auf Leicht, 9 auf Mittel und 12 auf Schwer.', 'Click as fast as you can, the clock starts with your first click. At 6, 9 and 12 clicks per second the whole page jumps to a new colour. Your target is 6 on Easy, 9 on Medium and 12 on Hard.'),
    icon: '<rect x="14" y="6" width="20" height="36" rx="10"/><path d="M24 6v13M14 19h20M6 10l4 3M6 22h4M42 10l-4 3M42 22h-4"/>',
    opts: [feel.stufe(), { id: 'zeit', label: T('Zeit', 'Time'), values: [[1, '1 s'], [5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '60 s']], def: 5 }, { id: 'taste', label: T('Maustaste', 'Mouse button'), values: [['links', T('Links', 'Left')], ['rechts', T('Rechts', 'Right')]], def: 'links' }],
    variant: o => feel.key(`${o.zeit}-${o.taste}`, o.stufe),
    better: 'high', par: v => ZIEL[feel.hard(v)], format: v => num(v, 1) + ' CPS',
    mount(ctx) {
      const right = ctx.opts.taste === 'rechts', secs = ctx.opts.zeit;
      const ziel = ZIEL[ctx.opts.stufe], unit = T('Klicks', 'Clicks');
      ctx.el.innerHTML = geruest('', T('Klickfläche', 'Click area'), right ? T('Rechtsklick irgendwo hier, dann läuft die Zeit', 'Right-click anywhere here to start the clock') : T('Klick irgendwo hier, dann läuft die Zeit', 'Click anywhere here to start the clock'), tempoleiste(STUFEN, SZENEN, ziel));
      const pad = $('.pad', ctx.el), grund = $('.kl-grund', ctx.el), F = flaeche(ctx, { secs, stufen: STUFEN, szenen: SZENEN }), tap = counter(ctx, { secs, ziel, unit, F });
      ctx.on(ctx.el, 'contextmenu', e => e.preventDefault()); los(ctx, () => { F.stand.unten = false; });
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== (right ? 2 : 0)) return; if (tap(e)) { const r = grund.getBoundingClientRect(); F.stand.unten = true; F.hau(e.clientX - r.left, e.clientY - r.top); } });
      keineTasten(ctx, pad);
    }
  });

  /* ================= Leertaste ================= */
  const ZIEL_L = { leicht: 6, mittel: 8.5, schwer: 11 }, STUFEN_L = Object.values(ZIEL_L), SZENEN_L = ['t3', 't2', 'a1', 'm2'];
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
      ctx.el.innerHTML = geruest('', T('Fläche für die Leertaste', 'Spacebar area'), finger ? T('Tipp irgendwo hier, dann läuft die Zeit', 'Tap anywhere here to start the clock') : T('Drück die Leertaste, dann läuft die Zeit', 'Press the spacebar to start the clock'), tempoleiste(STUFEN_L, SZENEN_L, ziel));
      const pad = $('.pad', ctx.el), F = flaeche(ctx, { secs, stufen: STUFEN_L, szenen: SZENEN_L, taste: finger ? T('Tippen', 'Tap') : T('Leertaste', 'Spacebar') }), tap = counter(ctx, { secs, ziel, unit, F }), auf = () => { F.stand.unten = false; }; let live = false;
      const hau = e => { live = true; F.stand.unten = true; if (tap(e)) F.hau(); }; los(ctx, auf);
      // Vor dem Start gehört die Leertaste einem fokussierten Knopf oder Link, danach dem Spiel.
      const meins = e => e.code === 'Space' && !feel.fremd(ctx, e) && (live || !feel.knopf(e, pad));
      ctx.on(document, 'keydown', e => { if (!meins(e)) return; e.preventDefault(); if (!e.repeat) hau(e); });
      ctx.on(document, 'keyup', e => { if (e.code !== 'Space') return; if (meins(e)) e.preventDefault(); auf(); });
      ctx.on(pad, 'pointerdown', e => { if (e.pointerType !== 'mouse') hau(e); }); ctx.on(pad, 'pointerleave', auf);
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
      const { n: N, max: MAX } = D[ctx.opts.stufe], schwer = ctx.opts.stufe === 'schwer', gaps = [], best = ctx.best(); let first = 0, late = 0, alle = 0, prell = 0;
      const maus = '<svg class="maus" viewBox="0 0 60 86" aria-hidden="true"><rect x="5" y="7" width="60" height="86" rx="29" fill="var(--dunkel)"/><rect class="koerper" width="60" height="86" rx="29"/><path class="taste1" d="M28.500 0v38H0V29A29 29 0 0 1 28.500 0z"/><path d="M31.500 0v38H60V29A29 29 0 0 0 31.500 0z" fill="var(--deep)"/><rect x="26" y="11" width="8" height="17" fill="var(--dunkel)"/></svg>';
      ctx.el.innerHTML = `<button class="pad kl-pad" style="--max:${MAX}ms"><span class="kl-feld">${maus}<span class="kl-z"><b data-n>–</b><span data-hin>${T('Doppelklick hier', 'Double-click here')}</span></span></span><span class="mess dk-mess" style="--max:${MAX}ms"><span class="stand"><span><b data-z>0/${N}</b>${T('Doppelklicks', 'Double clicks')}</span><span><b data-m>0</b>${T('zu langsam', 'too slow')}</span><span><b data-s>–</b><span data-r>${T('Schnitt', 'Average')}</span></span></span><span class="spuren">${'<span class="spur"><i></i></span>'.repeat(N)}${best ? `<span class="rk" style="left:${Math.min(100, best / MAX * 100)}%"></span>` : ''}</span><span class="achse"><span>0 ms</span><span>${num(MAX / 2)} ms</span><span>${num(MAX)} ms</span></span></span></button>`;
      const pad = $('.pad', ctx.el), feld = $('.kl-feld', ctx.el), spuren = [...ctx.el.querySelectorAll('.spur')], set = (k, v) => $(`[data-${k}]`, ctx.el).textContent = v;
      const F = { ab(zweiter) { feld.classList.add('unten'); if (ctx.reduced) return; const w = h(`<span class="welle${zweiter ? ' zwei' : ''}"></span>`); feld.append(w); ctx.after(() => w.remove(), 460); } }; los(ctx, () => feld.classList.remove('unten'));
      const kroene = () => { const m = Math.min(...gaps); spuren.forEach((e, i) => e.classList.toggle('best', gaps[i] === m)); }; // der kürzeste Abstand trägt die Akzentfarbe
      const spur = (i, d) => { const e = spuren[i]; if (!e) return; e.classList.remove('lauf', 'da', 'best'); $('b', e)?.remove(); const b = $('i', e); if (d === undefined) { b.style.cssText = ''; return; } e.classList.add('da'); b.style.transform = `scaleX(${Math.min(1, d / MAX)})`; const t = h(`<b>${num(d)}</b>`), f = d / MAX * 100; t.style.left = Math.min(82, f) + '%'; if (f > 82) t.className = 'in'; e.append(t); };
      const zaehl = () => { set('z', `${gaps.length}/${N}`); set('s', gaps.length ? num(mean(gaps)) + ' ms' : '–'); set('r', gaps.length && best ? feel.zumRekord(mean(gaps), best) : T('Schnitt', 'Average')); }, lauf = () => { const e = spuren[gaps.length]; if (!e) return; spur(gaps.length); void e.offsetWidth; e.classList.add('lauf'); };
      const zuSpaet = () => { set('m', ++late); ctx.sound('error'); CK.fx.nein($('[data-m]', ctx.el)); spur(gaps.length); if (schwer && gaps.length) { gaps.pop(); spur(gaps.length); kroene(); zaehl(); } };
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      keineTasten(ctx, pad); ctx.on(pad, 'contextmenu', e => e.preventDefault());
      feel.away(ctx, weg => { if (weg && first) { first = 0; spur(gaps.length); } });
      ctx.on(pad, 'pointerdown', e => {
        if (e.button || !e.isPrimary) return; // ein zweiter Finger ist kein zweiter Klick
        const t = Math.min(performance.now(), e.timeStamp || Infinity); ctx.start();
        if (first && t - first <= MAX) {
          const d = Math.max(1, t - first); first = 0; spur(gaps.length, d); gaps.push(d); alle++; if (d < 40) prell++; zaehl(); set('n', num(d)); set('hin', T('ms Abstand', 'ms gap'));
          ctx.sound('combo', gaps.length); kroene(); F.ab(true); if (!ctx.reduced) { CK.fx.stoss($('[data-n]', ctx.el), .14); CK.fx.mitte($('[data-n]', ctx.el), { n: d < 130 ? 16 : 9 }); }
          const m = mean(gaps), streu = num(Math.sqrt(mean(gaps.map(x => (x - m) ** 2)))), extra = () => { const mess = $('.mess', ctx.el), e = h(`<div><h3>${T('Deine Abstände der Reihe nach', 'Your gaps in order')}</h3></div>`); $('.stand', mess).remove(); e.append(mess, h(`<p style="margin-top:10px">${T(`Streuung ± ${streu} ms`, `Spread ± ${streu} ms`)}${best ? T(`, der Strich ist dein Rekord von ${num(best)} ms`, `, the line is your record of ${num(best)} ms`) : ''}</p>`)); return e; };
          if (gaps.length === N) ctx.finish({ score: m, extra: extra(), facts: [[T('Schnellster', 'Fastest'), num(Math.min(...gaps)) + ' ms'], [T('Langsamster', 'Slowest'), num(Math.max(...gaps)) + ' ms'], [T('Zu langsam', 'Too slow'), late], [T('Unter 40 ms', 'Under 40 ms'), prell]], note: prell >= 3 ? T(`${prell} von ${alle} Abständen lagen unter 40 ms. Deine Maus könnte prellen, also aus einem Klick zwei machen.`, `${prell} of ${alle} gaps were under 40 ms. Your mouse may be turning one click into two.`) : T('Keine Hinweise auf eine prellende Maus.', 'No sign of a faulty mouse.') });
          return;
        }
        if (first) zuSpaet(); else ctx.sound('click');
        first = t; lauf(); F.ab();
        ctx.after(() => { if (first === t) set('hin', T('Zu langsam, noch einmal', 'Too slow, try again')); }, MAX + 50); // nur Hinweis, gewertet wird beim nächsten Klick
      });
    }
  });
}
