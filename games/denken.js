/* Denken: Sequenz, Zahlenspeicher, Musterblick, Schulte-Tabelle, Farbfalle. Oben: CK.denk, gemeinsamer Look aller 13 Denkspiele (auch neu-3.js und neu-4.js). */
{
  const { T, h, num, rnd, pick, shuffle, $, feel } = CK;
  // Gleiche Regel für mehrere Spiele, jeder Selektor beginnt mit .g-<id>
  const fuer = (ids, sel, regel) => ids.split(' ').map(i => `.g-${i} ${sel}`).join(',') + `{${regel}}`;

  /* ---------- Gemeinsamer Look: kalte Felder, Hitze nur, wo etwas passiert ---------- */
  const ALLE = 'sequenz zahlen muster schulte farbfalle magma lichter rohre minen rechnen farbton anagramm blitzwort';
  CK.css(`
  ${fuer(ALLE, '', '--zelle:color-mix(in srgb,var(--ink) 10%,transparent);--zelle2:color-mix(in srgb,var(--ink) 17%,transparent);--rand:color-mix(in srgb,var(--ink) 34%,var(--bg));--heiss:var(--h4,#ffb52e);--gluh:var(--h5,#fff6d8);--aufheiss:var(--bg)')}
  .dk-glut{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;-webkit-mask:linear-gradient(90deg,transparent,#000 24px calc(100% - 24px),transparent),linear-gradient(transparent,#000 24px calc(100% - 24px),transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 24px calc(100% - 24px),transparent) intersect,linear-gradient(transparent,#000 24px calc(100% - 24px),transparent)}
  :where(.dk-glut~*){position:relative;z-index:1}
  ${fuer(ALLE, '[data-w]', 'transition:color .2s ease-out')}
  ${fuer(ALLE, '.nx-feld', 'background:none;border-radius:0')}`);
  const hell = ([r, g, b]) => (r * 299 + g * 587 + b * 114) / 1000 > 128;
  const D = CK.denk = {
    fuer, ALLE,
    // Wärmefeld hinter der ganzen Runde. an(element | [x, y] im Fenster, kraft, radius) erwärmt eine Stelle.
    glut(ctx, o = {}) {
      const cv = h('<canvas class="dk-glut" aria-hidden="true"></canvas>'); ctx.el.prepend(cv); const w = CK.waerme(cv, { kalt: .945, ...o });
      return {
        an(ziel, kraft = .5, radius) {
          const c = cv.getBoundingClientRect(); let x, y, r = radius || 40;
          if (Array.isArray(ziel)) [x, y] = ziel; else { const e = ziel.getBoundingClientRect(); x = e.left + e.width / 2; y = e.top + e.height / 2; r = radius || Math.max(e.width, e.height) * .78; }
          w.add(x - c.left, y - c.top, kraft, r);
        },
        aus: () => w.clear()
      };
    },
    // Lesbare Schrift auf einer Fläche mit Temperatur v
    schrift: v => hell(CK.heatRGB(v)) ? '#0c0d10' : '#ffffff',
    warm(el, v) { el.style.setProperty('--w', CK.heat(v)); el.style.setProperty('--ws', D.schrift(v)); },
    // Zahl im Kopf färbt sich nach Wert geteilt durch Rekord (oder Richtwert)
    kopf(ctx) {
      const g = CK.cur && CK.cur.g; let m = +ctx.best() || 0; if (!m && g) m = +(typeof g.par === 'function' ? g.par(CK.variant(g, ctx.opts)) : g.par) || 0;
      return (k, wert) => { const e = $(`[data-${k}]`, ctx.el); if (e) { e.dataset.w = ''; e.style.color = m && wert > 0 ? CK.heatText(wert / m) : ''; } };
    },
    // Tempo eines Anschlags als Temperatur: schnell = heiß
    tempo: (ms, schnell, langsam) => Math.max(0, Math.min(1, 1 - (ms - schnell) / (langsam - schnell)))
  };

  CK.css(`
  ${fuer('sequenz muster', '.zeile', 'min-height:52px;padding:0 16px 10px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:500;font-size:18px')}
  ${fuer('sequenz muster schulte', '.platz', 'flex:1;display:grid;place-items:center;padding:0 0 14px')}
  ${fuer('sequenz muster schulte', '.feld', 'width:min(100%,max(300px,51vh),450px);display:grid;grid-template-columns:repeat(var(--s),minmax(0,1fr));gap:4px;container-type:inline-size;user-select:none;-webkit-user-select:none')}
  ${fuer('sequenz muster schulte', '.feld button', 'position:relative;aspect-ratio:1;border:0;padding:0;border-radius:2px;background:var(--zelle);box-shadow:none;color:var(--ink);font-family:var(--mono);font-stretch:87%;font-weight:500;line-height:1;font-variant-numeric:tabular-nums;transition:background-color .1s ease-out')}
  ${fuer('sequenz muster schulte', '.feld button:focus-visible', 'outline:2px solid var(--ink);outline-offset:-2px;z-index:1')}
  @media(hover:hover){${fuer('sequenz muster', '.feld:not(.zu) button:not(.an,.falsch):hover', 'background:var(--zelle2)')}}
  @media(max-width:400px){${fuer('sequenz muster schulte', '.platz', 'padding:0 4px 20px')}}

  .g-sequenz .kappe{font-size:clamp(20px,6cqw,28px);color:var(--mute)}
  .g-sequenz .feld .kappe.an{background:var(--w,var(--heiss));color:var(--ws,var(--aufheiss));box-shadow:inset 0 0 0 3px var(--gluh);transition:none}
  .g-sequenz .feld .kappe.falsch{background:linear-gradient(to top right,transparent calc(50% - 1.5px),var(--err) calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px));color:var(--err);box-shadow:inset 0 0 0 2px var(--err)}
  .g-sequenz .feld.zu .kappe{cursor:default}

  .g-zahlen .mitte{flex:1;width:100%;max-width:900px;margin-inline:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:8px 18px 40px;text-align:center}
  .g-zahlen .schirm{width:100%;container-type:inline-size;min-height:150px;display:grid;place-items:center;user-select:none;-webkit-user-select:none}
  .g-zahlen .zahl{font-family:var(--mono);font-stretch:87%;font-weight:600;line-height:1.15;font-size:clamp(20px,calc(100cqw / var(--n) / .68),104px);overflow-wrap:anywhere}
  .g-zahlen .text{font-size:20px;font-weight:500}
  .g-zahlen .rest{width:min(100%,460px);height:2px;background:var(--line);overflow:hidden}
  .g-zahlen .rest i{display:block;height:100%;background:var(--ink);transform-origin:left}
  .g-zahlen form{display:flex;gap:16px;width:min(100%,460px);align-items:center}
  .g-zahlen form input{flex:1;width:100%;font:500 26px var(--mono);font-stretch:87%;color:var(--ink);background:none;border:0;border-bottom:1px solid var(--rand);border-radius:0;padding:6px 2px;min-height:52px}
  .g-zahlen form input:focus{outline:none;border-bottom:2px solid var(--ink);padding-bottom:5px}
  .g-zahlen form.zu{opacity:.45}
  .zahlen-vergleich{container-type:inline-size;display:grid;gap:4px}
  .zahlen-vergleich p{margin-top:6px}
  .zahlen-vergleich div{display:flex;flex-wrap:wrap}
  .zahlen-vergleich b{--w:min(34px,calc(100cqw / var(--n)));flex:none;width:var(--w);font:500 max(13px,calc(var(--w) * .8))/1.4 var(--mono);font-stretch:87%;text-align:center;border-bottom:2px solid transparent}
  .zahlen-vergleich b.x{color:var(--err);border-color:var(--err)}

  .g-muster .feld .an{background:var(--w,var(--heiss));box-shadow:inset 0 0 0 3px var(--gluh);transition:none}
  .g-muster .feld .falsch{background:linear-gradient(45deg,transparent calc(50% - 1.5px),var(--err) calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px)),linear-gradient(-45deg,transparent calc(50% - 1.5px),var(--err) calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px))}
  .g-muster .feld .rest{box-shadow:inset 0 0 0 2px var(--heiss)}
  .g-muster .feld.zu button{cursor:default}
  .g-muster .leben{display:flex;gap:6px;height:1.12em;align-items:center}
  .g-muster .leben i{width:7px;height:.72em;background:var(--ink)}.g-muster .leben .aus{background:none;box-shadow:inset 0 0 0 1px var(--mute)}

  .g-schulte .feld{gap:0;border:solid var(--line);border-width:1px 0 0 1px}
  .g-schulte .feld button{border:solid var(--line);border-width:0 1px 1px 0;border-radius:0;background:none;font-size:calc(100cqw / var(--s) * .34)}
  @media(hover:hover){.g-schulte .feld button:not(.gut,.falsch,.weg):hover{background:var(--zelle)}}
  .g-schulte .feld i{font-style:normal}
  .g-schulte .hud div{min-width:88px}
  @media(max-width:400px){.g-schulte .hud{gap:10px;flex-wrap:nowrap}}
  .g-schulte .feld .gut{background:var(--w,var(--heiss));color:var(--ws,var(--aufheiss));transition:none}
  .g-schulte .feld .falsch{color:var(--err);text-decoration:line-through;box-shadow:inset 0 0 0 2px var(--err)}
  .g-schulte .feld .weg{cursor:default}.g-schulte .feld .weg i{opacity:0}

  /* Das Wort steht in jedem Farbsatz auf demselben dunklen Grund, damit die vier Farben immer gleich gut zu trennen sind. */
  .g-farbfalle .wort{flex:1;min-height:200px;margin:0 16px 20px;background:#0c0d10;color:#f2f2f2;display:grid;place-items:center;font:700 clamp(46px,11vw,128px)/1 var(--display);font-stretch:115%;letter-spacing:-.04em;user-select:none;-webkit-user-select:none}
  .g-farbfalle .wort>span{padding:.16em .3em .22em;border:2px dashed transparent}
  .g-farbfalle .wort.rahmen>span{border-color:#f2f2f2}
  .g-farbfalle .regel{padding:0 16px 10px;text-align:center;font-weight:500;font-size:18px;min-height:37px}
  .g-farbfalle .wort.falsch{box-shadow:inset 0 0 0 2px #f2f2f2}
  .g-farbfalle .antw{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;padding:0 16px 24px}
  .g-farbfalle .antw button{min-height:68px;border:0;border-radius:2px;padding:6px 8px;background:var(--zelle);color:var(--ink);font-weight:600;font-size:19px;box-shadow:none;user-select:none;-webkit-user-select:none;transition:background-color .12s ease-out}
  @media(hover:hover){.g-farbfalle .antw button:hover{background:var(--zelle2)}}
  .g-farbfalle .antw button.down{background:var(--ink);color:var(--bg);transition:none}
  .g-farbfalle .antw small{font:500 14px var(--mono);opacity:.7;margin-right:10px}
  @media(max-width:760px){.g-farbfalle .antw.vier{grid-template-columns:repeat(2,minmax(0,1fr))}.g-farbfalle .antw button{font-size:18px}}`);

  const hud = teile => `<div class="hud">${teile.map(([k, wert, text]) => `<div><b data-${k}>${wert}</b>${text}</div>`).join('')}</div>`;
  const setzer = ctx => (k, v) => { $(`[data-${k}]`, ctx.el).textContent = v; };
  const levelText = v => 'Level ' + num(v, Number.isInteger(v) ? 0 : 1);
  const ziffer = e => { const m = !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^(?:Digit|Numpad)([1-9])$/.exec(e.code); return m ? +m[1] : 0; };
  // Tippen zählt beim Drücken; click mit detail 0 kommt von Enter, Leertaste oder Vorlesehilfen.
  const druck = (ctx, box, fn) => {
    ctx.on(box, 'pointerdown', e => { const b = e.target.closest('button'); if (b && !e.button) fn(b); });
    ctx.on(box, 'mousedown', e => e.preventDefault()); // kein Fokusrahmen auf zuletzt geklickten Tasten
    ctx.on(box, 'click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) fn(b); });
  };
  // Pfeiltasten bewegen den Fokus im Raster, weil Tab die Runde neu startet.
  const pfeile = (ctx, box, breite) => ctx.on(document, 'keydown', e => {
    const s = breite(), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -s, ArrowDown: s }[e.key], k = [...box.children]; if (!d || !k.length || feel.fremd(ctx, e) || (e.target.closest && e.target.closest('.opts'))) return;
    e.preventDefault(); const i = k.indexOf(document.activeElement), n = i + d; if (i < 0) return k[0].focus();
    if (Math.abs(d) === 1 && Math.floor(n / s) !== Math.floor(i / s)) return; if (k[n]) k[n].focus();
  });
  // Knopf "Start" mit Fokus; ruft fn einmal auf.
  const startKnopf = (ctx, ort, fn) => { const b = h('<button class="btn go big" type="button">Start</button>'); ort.replaceChildren(b); ctx.on(b, 'click', () => { if (!b.isConnected) return; b.remove(); ctx.start(); fn(); feel.zeig(ctx); }); b.focus({ preventScroll: true }); };

  CK.game({
    id: 'sequenz', key: 'S', name: T('Sequenz', 'Sequence'), group: 'mind', desc: T('Reihenfolge merken', 'Remember the order'), scoreLabel: T('Geschafftes Level', 'Level reached'),
    how: T('Merk dir, in welcher Reihenfolge die Felder heiß werden, und drück sie nach: per Klick, Nummernblock oder Zifferntasten. Leicht hat nur vier Felder. Schwer zeigt jede Runde nur noch das neue Feld.', 'Remember the order in which the cells heat up, then repeat it with clicks, the numpad or number keys. Easy has only four cells. Hard shows only the new cell each round.'),
    icon: '<path d="M6 6h10v10H6zM19 6h10v10H19zM32 6h10v10H32zM6 19h10v10H6zM32 19h10v10H32zM6 32h10v10H6zM19 32h10v10H19z"/><path fill="currentColor" d="M19 19h10v10H19zM32 32h10v10H32z"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 11, mittel: 9, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, FELDER = S === 'leicht' ? [3, 4, 1, 2] : [7, 8, 9, 4, 5, 6, 1, 2, 3];
      ctx.el.innerHTML = hud([['l', 1, 'Level'], ['n', '0/1', T('Felder', 'Cells')]]) + `<div class="zeile" aria-live="polite"></div><div class="platz"><div class="feld zu" style="--s:${S === 'leicht' ? 2 : 3}">${FELDER.map(n => `<button class="kappe" type="button" data-z="${n}"><span>${n}</span></button>`).join('')}</div></div>`;
      const set = setzer(ctx), glut = D.glut(ctx, { kalt: .92 }), kopf = D.kopf(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el), kappe = n => $(`[data-z="${n}"]`, feld);
      const folge = [], zeiten = []; let dran = false, i = 0, zuletzt = 0, lauf = 0, zeigt = false; const uhr = {};
      const licht = (n, ms, v = .84) => { const k = kappe(n); clearTimeout(uhr[n]); D.warm(k, v); glut.an(k, v * .7); k.classList.add('an'); uhr[n] = ctx.after(() => k.classList.remove('an'), ms); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const vorfuehren = () => {
        const me = ++lauf, L = folge.length; zeigt = true; sperre(true); i = 0; set('l', L); kopf('l', L - 1); set('n', `0/${L}`); zeile.textContent = S === 'schwer' && L > 1 ? T('Nur das neue Feld', 'Only the new cell') : T('Hinschauen', 'Watch');
        const takt = Math.max(S === 'leicht' ? 480 : 380, (S === 'leicht' ? 820 : 680) - L * 25); let p = S === 'schwer' ? L - 1 : 0;
        const zeig = () => { if (me !== lauf) return; if (p === L) { zeigt = false; sperre(false); zuletzt = performance.now(); zeile.textContent = T('Du bist dran', 'Your turn'); return; } licht(folge[p++], takt * .68); ctx.sound('combo', folge[p - 1], true); ctx.after(zeig, takt); };
        ctx.after(zeig, 500);
      };
      const runde = () => { let n; do n = rnd(1, FELDER.length); while (n === folge[folge.length - 1] && n === folge[folge.length - 2]); folge.push(n); vorfuehren(); };
      // Tab verlassen, während die Folge läuft: anhalten und danach von vorn zeigen
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; zeile.textContent = T('Pause', 'Paused'); } else vorfuehren(); });
      const nimm = n => {
        if (!dran) return; const t = performance.now(); zeiten.push(t - zuletzt); zuletzt = t;
        if (n !== folge[i]) {
          sperre(true); ctx.sound('error'); kappe(n).classList.add('falsch'); kappe(folge[i]).classList.add('an'); D.warm(kappe(folge[i]), .84); clearTimeout(uhr[folge[i]]); zeile.textContent = T(`Falsch, dran war die ${folge[i]}`, `Wrong, it was ${folge[i]}`);
          return ctx.after(() => ctx.finish({ score: folge.length - 1, facts: [[T('Gescheitert bei', 'Failed at'), T(`Feld ${i + 1} von ${folge.length}`, `Cell ${i + 1} of ${folge.length}`)], [T('Schnitt pro Feld', 'Average per cell'), num(zeiten.reduce((a, b) => a + b) / zeiten.length) + ' ms'], [T('Felder gedrückt', 'Cells pressed'), num(zeiten.length)]] }), 1300);
        }
        ctx.sound('combo', n); licht(n, 150, D.tempo(zeiten[zeiten.length - 1], 200, 1400) * .5 + .5); set('n', `${++i}/${folge.length}`);
        if (i === folge.length) { sperre(true); zeile.textContent = T('Richtig', 'Correct'); if (i % 5 === 0) { glut.an(feld, .35); ctx.sound('hit'); } ctx.after(runde, 650); }
      };
      druck(ctx, feld, b => nimm(+b.dataset.z));
      ctx.on(document, 'keydown', e => { const n = ziffer(e); if (n && n <= FELDER.length && !feel.fremd(ctx, e)) nimm(n); });
      startKnopf(ctx, zeile, runde);
    }
  });

  const vergleich = (soll, ist, rueck) => {
    const n = Math.max(soll.length, ist.length), reihe = (s, andere) => `<div style="--n:${n}">${[...s.padEnd(n, '–')].map((c, i) => `<b${c !== andere[i] ? ' class="x"' : ''}>${c}</b>`).join('')}</div>`;
    return h(`<div class="zahlen-vergleich"><p class="mute">${T(`Richtig${rueck ? ' (rückwärts)' : ''}`, `Correct${rueck ? ' (backward)' : ''}`)}</p>${reihe(soll, soll)}<p class="mute">${T('Deine Eingabe', 'Your answer')}</p>${reihe(ist, soll)}</div>`);
  };
  CK.game({
    id: 'zahlen', key: 'N', name: T('Zahlenspeicher', 'Number Memory'), group: 'mind', desc: T('Ziffern merken', 'Remember digits'), scoreLabel: T('Gemerkte Ziffern', 'Digits remembered'),
    how: T('Merk dir die Zahl, solange sie glüht, und tipp sie dann ein. Jede Runde kommt eine Ziffer dazu. Die Stufe bestimmt, wie lange du schauen darfst.', 'Memorise the number while it is glowing, then type it in. Each round adds one digit. The difficulty sets how long you get to look.'),
    icon: '<path d="M6 40h36M10 14l5-4v22M23 14a5 5 0 0 1 10 0c0 5-10 10-10 18h10"/><path d="M39 10v22"/>',
    opts: [feel.stufe(), { id: 'richtung', label: T('Richtung', 'Direction'), values: [['vor', T('Vorwärts', 'Forward')], ['rueck', T('Rückwärts', 'Backward')]], def: 'vor' }],
    variant: o => feel.key(o.richtung, o.stufe), tags: ['memory', 'numbers'],
    better: 'high', par: v => (v.startsWith('rueck') ? 7 : 9) + { leicht: 1, mittel: 0, schwer: -1 }[feel.hard(v)], format: v => num(v, Number.isInteger(v) ? 0 : 1) + T(' Ziffern', ' digits'),
    mount(ctx) {
      const rueck = ctx.opts.richtung === 'rueck';
      ctx.el.innerHTML = hud([['l', 3, T('Ziffern', 'Digits')], ['b', '–', T('Geschafft', 'Done')]]) + `<div class="mitte"><div class="schirm" aria-live="polite"></div><div class="rest"><i></i></div><form class="zu"><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" aria-label="${T('Gemerkte Zahl', 'Remembered number')}"><button class="btn go" type="submit" disabled>${T('Prüfen', 'Check')}</button></form></div>`;
      const set = setzer(ctx), glut = D.glut(ctx), kopf = D.kopf(ctx), schirm = $('.schirm', ctx.el), balken = $('.rest i', ctx.el), form = $('form', ctx.el), feld = $('input', form), knopf = $('button', form);
      let n = 3, gut = 0, zahl = '', dran = false, frage = 0, denk = 0, lauf = 0, zeigt = false; const [grund, je] = { leicht: [1200, 900], mittel: [800, 600], schwer: [500, 300] }[ctx.opts.stufe];
      const sag = t => { schirm.innerHTML = '<div class="text"></div>'; schirm.firstChild.textContent = t; };
      const zeig = () => {
        const me = ++lauf; zeigt = true; zahl = String(rnd(1, 9)); while (zahl.length < n) zahl += rnd(0, 9);
        set('l', n); feld.value = ''; feld.maxLength = n;
        schirm.innerHTML = `<div class="zahl" style="--n:${n}">${zahl}</div>`; ctx.sound('tick'); const zf = schirm.firstChild;
        const dauer = grund + je * n, t0 = performance.now();
        ctx.frame(() => { const r = Math.max(0, 1 - (performance.now() - t0) / dauer); balken.style.transform = `scaleX(${r})`; zf.style.color = CK.heatText(r); if (!r || dran || me !== lauf) return false; });
        ctx.after(() => { if (me !== lauf) return; zeigt = false; balken.style.transform = 'scaleX(0)'; dran = true; frage = performance.now(); form.classList.remove('zu'); knopf.disabled = false; sag(rueck ? T('Tipp die Zahl rückwärts ein', 'Type the number backward') : T('Welche Zahl war es?', 'What was the number?')); feld.focus(); }, dauer);
      };
      // Tab verlassen, während die Zahl zu sehen ist: danach kommt eine neue Zahl derselben Länge
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; sag(T('Pause', 'Paused')); } else zeig(); });
      // Das Feld behält ab "Start" den Fokus, damit die Handy-Tastatur offen bleibt. Vorher tippen zählt nicht.
      ctx.on(feld, 'input', () => { feld.value = dran ? feld.value.replace(/\D/g, '') : ''; });
      ctx.on(feld, 'paste', e => e.preventDefault());
      ctx.on(form, 'submit', e => {
        e.preventDefault(); if (!dran) return; const ist = feld.value, soll = rueck ? [...zahl].reverse().join('') : zahl; if (!ist) return feld.focus();
        dran = false; denk += performance.now() - frage; knopf.disabled = true; form.classList.add('zu'); feld.focus();
        if (ist !== soll) { ctx.sound('error'); return ctx.finish({ score: gut, facts: [[T('Gescheitert bei', 'Failed at'), n + T(' Ziffern', ' digits')], [T('Falsche Stellen', 'Wrong digits'), [...soll].filter((c, i) => c !== ist[i]).length], [T('Schnitt pro Eingabe', 'Average per answer'), num(denk / (n - 2) / 1000, 1) + ' s']], extra: vergleich(soll, ist, rueck) }); }
        gut = n++; set('b', gut); kopf('b', gut); ctx.sound('combo', gut); glut.an(schirm, .55, 60 + gut * 10); sag(T('Richtig', 'Correct')); ctx.after(zeig, 800);
      });
      startKnopf(ctx, schirm, () => { feld.focus(); zeig(); });
    }
  });

  CK.game({
    id: 'muster', key: 'K', name: T('Musterblick', 'Pattern Memory'), group: 'mind', desc: T('Felder einprägen', 'Memorise tiles'), scoreLabel: T('Geschafftes Level', 'Level reached'),
    how: T('Präg dir die heißen Felder ein und klick sie danach aus dem Kopf an. Drei Fehler in einem Level kosten eines deiner drei Leben. Auf Schwer hast du nur ein Leben und weniger Zeit, auf Leicht siehst du alles länger.', 'Memorise the hot tiles, then click them from memory. Three mistakes in a level cost one of your three lives. Hard gives you a single life and less time, Easy shows everything for longer.'),
    icon: '<path d="M6 6h36v36H6zM18 6v36M30 6v36M6 18h36M6 30h36"/><path fill="currentColor" d="M18 6h12v12H18zM6 30h12v12H6zM30 18h12v12H30z"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 12, mittel: 10, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, LEBEN = S === 'schwer' ? 1 : 3, [grund, je] = { leicht: [1500, 110], mittel: [1000, 60], schwer: [600, 40] }[S];
      ctx.el.innerHTML = hud([['l', 1, 'Level'], ['v', '', T('Leben', 'Lives')], ['f', '0/3', T('Fehler', 'Mistakes')]]) + '<div class="zeile" aria-live="polite"></div><div class="platz"><div class="feld zu"></div></div>';
      const set = setzer(ctx), glut = D.glut(ctx), kopf = D.kopf(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el);
      const leiste = $('[data-v]', ctx.el); leiste.className = 'leben'; leiste.innerHTML = '<i></i>'.repeat(LEBEN); leiste.setAttribute('role', 'img');
      const zeigLeben = () => { [...leiste.children].forEach((f, k) => f.classList.toggle('aus', k >= leben)); leiste.setAttribute('aria-label', T(`${leben} von ${LEBEN}`, `${leben} of ${LEBEN}`)); };
      let lauf = 0, zeigt = false, level = 1, leben = LEBEN, fehler = 0, s = 3, ziel = new Set(), offen = 0, dran = false, klicks = 0, treffer = 0;
      const baue = () => { feld.style.setProperty('--s', s); feld.innerHTML = Array.from({ length: s * s }, (_, i) => `<button type="button" data-i="${i}" aria-label="${T(`Reihe ${Math.floor(i / s) + 1}, Spalte ${i % s + 1}`, `Row ${Math.floor(i / s) + 1}, column ${i % s + 1}`)}"></button>`).join(''); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const runde = () => {
        const me = ++lauf, m = Math.min(level + 2, 28); zeigt = true; s = 3; while (s < 7 && m / (s * s) > .45) s++;
        ziel = new Set(shuffle([...Array(s * s).keys()]).slice(0, m)); offen = m; fehler = 0; sperre(true); baue();
        set('l', level); kopf('l', level - 1); set('f', '0/3'); zeile.textContent = T(`${m} Felder einprägen`, `Memorise ${m} tiles`);
        ctx.after(() => { if (me !== lauf) return; for (const i of ziel) { D.warm(feld.children[i], .84); feld.children[i].classList.add('an'); glut.an(feld.children[i], .5); } ctx.sound('tick'); }, 450);
        ctx.after(() => { if (me !== lauf) return; zeigt = false; glut.aus(); for (const b of feld.children) b.classList.remove('an'); // auskühlen darf nichts verraten
          sperre(false); zeile.textContent = T(`Noch ${offen} Felder`, `${offen} tiles left`); }, 450 + grund + m * je);
      };
      // Tab verlassen, während das Muster zu sehen ist: danach kommt ein neues Muster im selben Level
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; glut.aus(); baue(); zeile.textContent = T('Pause', 'Paused'); } else runde(); });
      druck(ctx, feld, b => {
        if (!dran || b.className) return; klicks++;
        if (ziel.has(+b.dataset.i)) {
          treffer++; offen--; D.warm(b, .5 + .5 * (1 - offen / ziel.size)); b.classList.add('an'); ctx.sound('combo', Math.min(14, ziel.size - offen)); glut.an(b, .5); zeile.textContent = offen === 1 ? T('Noch 1 Feld', '1 tile left') : T(`Noch ${offen} Felder`, `${offen} tiles left`);
          if (!offen) { sperre(true); level++; ctx.sound('hit'); for (const i of ziel) glut.an(feld.children[i], .4); zeile.textContent = T('Geschafft', 'Done'); ctx.after(runde, 750); }
          return;
        }
        b.classList.add('falsch'); ctx.sound('error'); set('f', `${++fehler}/3`);
        if (fehler < 3) return;
        sperre(true); leben--; zeigLeben(); for (const i of ziel) if (!feld.children[i].className) feld.children[i].classList.add('rest');
        zeile.textContent = leben ? T(`Ein Leben weniger, noch ${leben}`, `One life lost, ${leben} left`) : T('Kein Leben mehr', 'No lives left');
        ctx.after(leben ? runde : () => ctx.finish({ score: level - 1, facts: [[T('Genauigkeit', 'Accuracy'), num(treffer / klicks * 100) + ' %'], [T('Richtige Felder', 'Correct tiles'), num(treffer)], [T('Falsche Felder', 'Wrong tiles'), num(klicks - treffer)], [T('Größtes Raster', 'Largest grid'), `${s}×${s}`]] }), 1600);
      });
      pfeile(ctx, feld, () => s); feld.style.setProperty('--s', 3); baue(); zeigLeben(); startKnopf(ctx, zeile, runde);
    }
  });

  CK.game({
    id: 'schulte', key: 'Q', name: T('Schulte-Tabelle', 'Schulte Table'), group: 'mind', desc: T('Zahlen suchen', 'Find numbers'), scoreLabel: T('Zeit', 'Time'),
    how: T('Klick die Zahlen der Reihe nach an, mit der 1 startet die Zeit. Leicht blendet gefundene Zahlen aus. Auf Schwer tauschen nach jedem Treffer zwei Zahlen den Platz.', 'Click the numbers in order. The clock starts with 1. Easy hides the ones you have found. On Hard, two numbers swap places after every hit.'),
    icon: '<path d="M6 6h36v36H6zM24 6v36M6 24h36"/><path d="M13 12l3-2v10M30 12a3 3 0 0 1 6 0c0 3-6 5-6 8h6M12 29h6l-3 4a3 3 0 1 1-3 4M36 38V28l-5 7h7"/>',
    opts: [feel.stufe(), { id: 'groesse', label: T('Größe', 'Size'), values: [[3, '3×3'], [4, '4×4'], [5, '5×5'], [6, '6×6']], def: 5 }],
    variant: o => feel.key(String(o.groesse), o.stufe), tags: ['numbers'],
    better: 'low', par: v => ({ 3: 5, 4: 13, 5: 25, 6: 45 })[v[0]] * { leicht: .85, mittel: 1, schwer: 1.25 }[feel.hard(v)], format: v => num(v, 1) + ' s',
    mount(ctx) {
      const s = ctx.opts.groesse, hilfe = ctx.opts.stufe === 'leicht', tausch = ctx.opts.stufe === 'schwer', max = s * s;
      ctx.el.innerHTML = hud([['z', 1, T('Als Nächstes', 'Next')], ['t', num(0, 1), T('Sekunden', 'Seconds')], ['f', 0, T('Fehler', 'Mistakes')]]) + `<div class="platz"><div class="feld" style="--s:${s}">${shuffle([...Array(max).keys()]).map(i => `<button type="button" data-z="${i + 1}"><i>${i + 1}</i></button>`).join('')}</div></div>`;
      const set = setzer(ctx), glut = D.glut(ctx), feld = $('.feld', ctx.el); let z = 1, t0 = 0, fehler = 0, zuletzt = 0, kette = 0, lang = 0, langZahl = 0; const uhr = {};
      const blitz = (b, art) => { const n = [...feld.children].indexOf(b); clearTimeout(uhr[n]); b.classList.remove('gut', 'falsch'); b.classList.add(art); uhr[n] = ctx.after(() => b.classList.remove(art), 260); };
      druck(ctx, feld, b => {
        const n = +b.dataset.z, t = performance.now();
        if (n !== z) { if (n === z - 1 || (hilfe && n < z)) return; blitz(b, 'falsch'); kette = 0; ctx.sound('error'); if (t0) set('f', ++fehler); return; }
        if (!t0) { t0 = t; ctx.start(); ctx.frame(() => set('t', num((performance.now() - t0) / 1000, 1))); }
        else if (t - zuletzt > lang) { lang = t - zuletzt; langZahl = n; }
        const heiss = z > 1 ? D.tempo(t - zuletzt, 350, 2600) * .7 + .3 : .5; kette = t - zuletzt < 900 ? kette + 1 : 0; zuletzt = t; z++; if (kette > 1) ctx.sound('combo', Math.min(14, kette)); else ctx.sound('click'); D.warm(b, heiss); glut.an(b, .25 + heiss * .5);
        if (z > max) { const sek = Math.round((t - t0) / 100) / 10; return ctx.finish({ score: Math.max(.1, sek), facts: [[T('Fehler', 'Mistakes'), fehler], [T('Schnitt pro Zahl', 'Average per number'), num((t - t0) / (max - 1) / 1000, 2) + ' s'], [T('Längste Suche', 'Longest search'), `${num(lang / 1000, 1)} s`], [T('Schwerste Zahl', 'Hardest number'), langZahl]] }); }
        set('z', z); if (hilfe) { b.classList.add('weg'); b.setAttribute('aria-disabled', 'true'); } else blitz(b, 'gut');
        if (tausch && max - z > 0) { // zwei noch gesuchte Zahlen tauschen, der Knopf selbst bleibt stehen
          const [p, q] = shuffle([...feld.children].filter(x => +x.dataset.z >= z)).slice(0, 2), a = p.dataset.z, c = q.dataset.z;
          for (const [x, v] of [[p, c], [q, a]]) { x.dataset.z = v; x.firstChild.textContent = v; if (!ctx.reduced && x.animate) x.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); }
        }
      });
      pfeile(ctx, feld, () => s);
    }
  });

  // Feste Tintenfarben, unabhängig vom Farbsatz: Das Spiel braucht genau diese vier auf dunklem Feld.
  const TINTE = [[T('Rot', 'Red'), '#ff4b4b'], [T('Blau', 'Blue'), '#4f97ff'], [T('Grün', 'Green'), '#2fd16b'], [T('Gelb', 'Yellow'), '#ffe03a']];
  CK.game({
    id: 'farbfalle', key: 'F', name: T('Farbfalle', 'Colour Trap'), group: 'mind', desc: T('Farbe statt Wort', 'Colour, not word'), scoreLabel: T('Richtige minus falsche', 'Correct minus wrong'),
    how: T('In welcher Farbe ist das Wort geschrieben? Was da steht, ist egal. Antworte per Klick oder mit den Zifferntasten, du hast 45 Sekunden. Auf Schwer gilt bei gestricheltem Rahmen das Gegenteil: Dann zählt das Wort.', 'What colour is the word written in? Ignore what it says. Answer with a click or the number keys, you have 45 seconds. On Hard, a dashed frame flips the rule: then the word counts.'),
    icon: '<path d="M6 10h36v28H6z"/><path d="M15 31l9-18 9 18M18.500 25h11"/><path d="M4 44h40"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['words'],
    better: 'high', par: v => ({ leicht: 45, mittel: 40, schwer: 28 })[feel.hard(v)], format: v => num(v, Number.isInteger(v) ? 0 : 1) + (Math.abs(v) === 1 ? T(' Punkt', ' point') : T(' Punkte', ' points')),
    mount(ctx) {
      const DAUER = 45000, S = ctx.opts.stufe, F = S === 'leicht' ? TINTE.slice(0, 3) : TINTE, alle = F.map((_, i) => i);
      ctx.el.innerHTML = hud([['t', num(45, 1), T('Sekunden', 'Seconds')], ['p', 0, T('Punkte', 'Points')], ['s', 0, T('Serie', 'Streak')]]) + `${S === 'schwer' ? `<div class="regel" aria-live="polite">${T('Ohne Rahmen: Farbe. Mit Rahmen: Wort.', 'No frame: colour. Frame: word.')}</div>` : ''}<div class="wort"></div><div class="antw${F.length === 4 ? ' vier' : ''}" style="--n:${F.length}">${F.map(([n], i) => `<button type="button" data-i="${i}"><small class="desk">${i + 1}</small>${n}</button>`).join('')}</div>`;
      const set = setzer(ctx), wort = $('.wort', ctx.el), antw = $('.antw', ctx.el), regel = $('.regel', ctx.el), T45 = $('[data-t]', ctx.el);
      let text = -1, tinte = -1, seit = 0, richtig = 0, falsch = 0, serie = 0, best = 0, summe = 0, laeuft = false, uhr, t0 = 0, weg = 0, rahmen = false; const tief = {};
      const neu = () => {
        let a, b; do { a = pick(alle); b = pick(alle.filter(i => i !== a)); } while (a === text && b === tinte); text = a; tinte = b; rahmen = S === 'schwer' && rnd(1, 5) < 3;
        const w = h('<span></span>'); w.textContent = F[a][0]; w.style.color = F[b][1]; wort.replaceChildren(w); wort.classList.toggle('rahmen', rahmen); if (regel) regel.textContent = rahmen ? T('Rahmen: Welches Wort steht da?', 'Frame: which word is it?') : T('Welche Farbe siehst du?', 'Which colour do you see?'); seit = performance.now();
      };
      const nimm = i => {
        if (!laeuft || document.hidden) return; const t = performance.now(); if (t - t0 >= DAUER) return ende(); // Zeit ist um, auch wenn das Bild hinterherhinkt
        summe += t - seit; const b = antw.children[i];
        b.classList.add('down'); clearTimeout(tief[i]); tief[i] = ctx.after(() => b.classList.remove('down'), 90);
        clearTimeout(uhr); wort.classList.remove('falsch');
        if (i === (rahmen ? text : tinte)) { richtig++; best = Math.max(best, ++serie); ctx.sound('click'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); }
        else { falsch++; serie = 0; ctx.sound('error'); wort.classList.add('falsch'); uhr = ctx.after(() => wort.classList.remove('falsch'), 220); }
        set('p', num(richtig - falsch)); set('s', serie); neu();
      };
      const ende = () => { if (!laeuft) return; const n = richtig + falsch; laeuft = false; ctx.finish({ score: n ? richtig - falsch : null, valid: n > 0, note: n ? '' : T('Du hast nichts beantwortet.', 'You did not answer anything.'), facts: n ? [[T('Genauigkeit', 'Accuracy'), num(richtig / n * 100) + ' %'], [T('Schnitt pro Antwort', 'Average per answer'), num(summe / n) + ' ms'], [T('Längste Serie', 'Longest streak'), best], [T('Richtig / falsch', 'Correct / wrong'), `${richtig} / ${falsch}`]] : [] }); };
      druck(ctx, antw, b => nimm(+b.dataset.i));
      ctx.on(document, 'keydown', e => { const n = ziffer(e); if (n && n <= F.length && !feel.fremd(ctx, e)) nimm(n - 1); });
      // Im verborgenen Tab steht die Uhr, danach kommt ein neues Wort.
      feel.away(ctx, w => { if (!laeuft) return; if (w) weg = performance.now(); else if (weg) { t0 += performance.now() - weg; weg = 0; neu(); } });
      startKnopf(ctx, wort, () => { laeuft = true; neu(); t0 = seit; ctx.frame(() => { if (weg) return; const rest = DAUER - performance.now() + t0; if (rest <= 0) { ende(); return false; } const s = num(rest / 1000, 1); if (T45.textContent !== s) T45.textContent = s; }); });
    }
  });
}
