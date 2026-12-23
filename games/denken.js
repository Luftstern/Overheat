/* Denktempel: Sequenz, Zahlenspeicher, Musterblick, Schulte-Tabelle, Farbfalle */
{
  const { T, h, num, rnd, pick, shuffle, $, feel } = CK;
  // Gleiche Regel für mehrere Spiele, jeder Selektor beginnt mit .g-<id>
  const fuer = (ids, sel, regel) => ids.split(' ').map(i => `.g-${i} ${sel}`).join(',') + `{${regel}}`;

  // Steinplatten: --k ist die Farbe der Oberseite, die Kante entsteht daraus
  const KANTE = 'inset 0 calc(100cqw / var(--s) * -.08) 0 color-mix(in srgb,var(--k),#1a0410 34%),inset 0 4px 0 color-mix(in srgb,var(--k),#fff 55%)', STEIN = `--k:var(--c1);--i:var(--c1i);background:var(--k);color:var(--i);box-shadow:${KANTE}`, GLUT = `${KANTE},0 0 0 4px var(--lava),0 0 34px 8px color-mix(in srgb,var(--click),transparent 25%)`;
  CK.css(`
  ${fuer('sequenz muster schulte zahlen farbfalle', '.tempel', 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0')}
  ${fuer('sequenz muster schulte zahlen farbfalle', '>:not(.tempel)', 'position:relative;z-index:1')}
  ${fuer('sequenz muster', '.zeile', 'min-height:70px;padding:0 16px 12px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:600;font-size:19px')}
  ${fuer('sequenz muster schulte', '.platz', 'flex:1;display:grid;place-items:center;padding:0 12px 26px')}
  ${fuer('sequenz muster schulte', '.feld', 'width:min(100%,max(320px,52vh),450px);display:grid;grid-template-columns:repeat(var(--s),minmax(0,1fr));container-type:inline-size;background:color-mix(in srgb,var(--mind),var(--mindi) 62%);border-radius:26px 22px 28px 24px;box-shadow:inset 0 5px 0 color-mix(in srgb,var(--mind),var(--mindi) 34%),inset 0 0 0 5px color-mix(in srgb,var(--mind),var(--mindi) 50%),0 14px 0 color-mix(in srgb,var(--mind),var(--mindi) 82%),0 26px 0 color-mix(in srgb,var(--deep),transparent 35%);user-select:none;-webkit-user-select:none')}
  ${fuer('muster schulte', '.feld button', 'position:relative;aspect-ratio:1;border:0;padding:0;background:none;font:400 calc(100cqw / var(--s) * .36)/1 var(--display);color:var(--c1i);font-variant-numeric:tabular-nums')}
  ${fuer('muster schulte', '.feld i', `position:absolute;inset:5%;border-radius:20% 24% 22% 18%;display:grid;place-items:center;font-style:normal;padding-bottom:6%;${STEIN};transition:transform .08s`)}
  ${fuer('muster schulte', '.feld button:nth-child(3n+1) i', 'border-radius:24% 18% 20% 25%')}
  ${fuer('muster schulte', '.feld button:active i', 'transform:translateY(5%)')}
  ${fuer('muster schulte', '.feld button:focus-visible', 'outline:4px solid var(--ink);outline-offset:-4px;border-radius:22%;z-index:1')}
  ${fuer('muster', '.leben', 'display:flex;gap:4px;height:33px;align-items:center')}
  @media(max-width:400px){${fuer('sequenz muster schulte', '.platz', 'padding:0 4px 20px')}}

  .g-sequenz .feld{padding:clamp(10px,2vw,16px);gap:clamp(8px,1.8vw,12px)}
  .g-sequenz .kappe{position:relative;aspect-ratio:1;border:0;padding:0 0 8%;border-radius:22% 26% 24% 20%;${STEIN};font:400 clamp(26px,10cqw,42px)/1 var(--display);transition:transform .07s}
  .g-sequenz .kappe:nth-child(2n){border-radius:26% 20% 22% 27%}
  .g-sequenz .kappe.an{--k:var(--lava);--i:var(--rock);transform:translateY(4px);box-shadow:${GLUT};z-index:1}
  .g-sequenz .kappe.falsch{--k:var(--c3);--i:var(--c3i);outline:5px solid var(--err);outline-offset:-1px}
  .g-sequenz .feld.zu .kappe{cursor:default}

  .g-zahlen .mitte{flex:1;width:100%;max-width:760px;margin-inline:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:8px 18px 36px;text-align:center}
  .g-zahlen .schirm{width:100%;container-type:inline-size;min-height:150px;padding:14px 20px 22px;display:grid;place-items:center;background:var(--c1);color:var(--c1i);border-radius:30px 24px 32px 26px;box-shadow:inset 0 5px 0 color-mix(in srgb,var(--c1),#fff 60%),0 12px 0 color-mix(in srgb,var(--c1),#1a0410 38%),0 12px 0 12px color-mix(in srgb,var(--mind),var(--mindi) 70%),0 0 0 12px color-mix(in srgb,var(--mind),var(--mindi) 56%);margin-bottom:14px;user-select:none;-webkit-user-select:none}
  .g-zahlen .zahl{font-family:var(--mono);font-weight:600;line-height:1.15;font-size:clamp(20px,calc(100cqw / var(--n) / .68),84px);overflow-wrap:anywhere}
  .g-zahlen .text{font-size:22px;font-weight:600}
  .g-zahlen .rest{width:min(100%,420px);height:14px;border-radius:9px;background:var(--deep);overflow:hidden}
  .g-zahlen .rest i{display:block;height:100%;background:var(--zone);border-radius:9px;transform-origin:left}
  .g-zahlen form{display:flex;gap:10px;width:min(100%,420px)}
  .g-zahlen form input{flex:1;width:100%;font:600 24px var(--mono);background:var(--deep);border:3px solid var(--line);border-radius:15px;padding:6px 14px;min-height:54px}
  .g-zahlen form.zu{opacity:.5}
  .zahlen-vergleich{container-type:inline-size;display:grid;gap:4px}
  .zahlen-vergleich p{margin-top:6px}
  .zahlen-vergleich div{display:flex;flex-wrap:wrap}
  .zahlen-vergleich b{--w:min(38px,calc(100cqw / var(--n)));flex:none;width:var(--w);font:600 max(13px,calc(var(--w) * .8))/1.4 var(--mono);text-align:center;border-bottom:4px solid transparent}
  .zahlen-vergleich b.x{color:var(--err);border-color:var(--err)}

  .g-muster .feld,.g-schulte .feld{padding:8px}
  .g-muster .feld i{--k:var(--c3)}
  .g-muster .feld .an i{--k:var(--lava);box-shadow:${GLUT}}.g-muster .feld .an{z-index:1}
  .g-muster .feld .falsch i{--k:var(--deep);box-shadow:inset 0 0 0 4px var(--err);background:linear-gradient(45deg,transparent 45%,var(--err) 45% 55%,transparent 55%),linear-gradient(-45deg,transparent 45%,var(--err) 45% 55%,transparent 55%),var(--k)}
  .g-muster .feld .rest i{box-shadow:inset 0 0 0 5px var(--lava)}
  .g-muster .feld.zu button{cursor:default}
  .g-muster .leben svg{width:25px;height:33px}.g-muster .leben .fl{fill:var(--lava)}.g-muster .leben .st{fill:var(--mute)}.g-muster .leben .aus .fl{opacity:0}

  .g-schulte .hud{justify-content:center;text-align:center}
  .g-schulte .hud div{min-width:88px}
  @media(max-width:400px){.g-schulte .hud{gap:10px;flex-wrap:nowrap;padding:14px 10px 12px}}
  .g-schulte .feld .gut i{--k:var(--zone);--i:var(--zonei)}
  .g-schulte .feld .falsch i{--k:var(--c3);--i:var(--c3i);box-shadow:inset 0 0 0 5px var(--err)}
  .g-schulte .feld .weg{cursor:default}.g-schulte .feld .weg i{opacity:0}

  .g-farbfalle .wort{flex:1;min-height:200px;margin:6px 28px 28px;border-radius:30px 24px 32px 26px;background:#17121a;color:#f2f2f2;display:grid;place-items:center;font:400 clamp(46px,11vw,118px)/1 var(--display);box-shadow:0 0 0 12px color-mix(in srgb,var(--mind),var(--mindi) 62%),0 -4px 0 13px color-mix(in srgb,var(--mind),var(--mindi) 36%),0 9px 0 13px color-mix(in srgb,var(--mind),var(--mindi) 84%);user-select:none;-webkit-user-select:none}
  .g-farbfalle .wort>span{padding:.16em .3em .24em;border-radius:.28em;border:.07em dashed transparent}
  .g-farbfalle .wort.rahmen>span{border-color:#f2f2f2}
  .g-farbfalle .regel{padding:0 16px 10px;text-align:center;font-weight:600;font-size:18px;min-height:37px}
  .g-farbfalle .wort.falsch{box-shadow:inset 0 0 0 8px #f2f2f2,0 0 0 12px color-mix(in srgb,var(--mind),var(--mindi) 62%)}
  .g-farbfalle .antw{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px;padding:0 16px 26px}
  .g-farbfalle .antw button{min-height:76px;border:0;border-radius:20px 24px 18px 22px;padding:6px 8px 16px;background:var(--c1);color:var(--c1i);font-weight:700;font-size:21px;box-shadow:inset 0 -9px 0 color-mix(in srgb,var(--c1),#1a0410 34%);user-select:none;-webkit-user-select:none}
  .g-farbfalle .antw button.down{transform:translateY(4px);box-shadow:inset 0 -4px 0 color-mix(in srgb,var(--c1),#1a0410 34%)}
  .g-farbfalle .antw small{font-size:15px;font-weight:600;opacity:.75;margin-right:8px}
  @media(max-width:760px){.g-farbfalle .antw.vier{grid-template-columns:repeat(2,minmax(0,1fr))}.g-farbfalle .antw button{font-size:18px}}`);
  // Stufentempel im Hintergrund jeder Runde
  const TEMPEL = feel.bild('tempel');

  const hud = teile => `${TEMPEL}<div class="hud">${teile.map(([k, wert, text]) => `<div><b data-${k}>${wert}</b>${text}</div>`).join('')}</div>`;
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
    how: T('Merk dir, in welcher Reihenfolge die Steine glühen, und drück sie nach: per Klick, Nummernblock oder Zifferntasten. Leicht hat nur vier Steine. Schwer zeigt jede Runde nur noch den neuen Stein.', 'Remember the order in which the stones glow, then repeat it with clicks, the numpad or number keys. Easy has only four stones. Hard shows only the new stone each round.'),
    icon: '<rect x="4" y="4" width="15" height="15" rx="3"/><rect x="29" y="4" width="15" height="15" rx="3"/><rect x="29" y="29" width="15" height="15" rx="3"/><rect x="4" y="29" width="15" height="15" rx="3"/><path d="M21 11.500h5M24 9l2.500 2.500L24 14M36.500 21v5M34 24l2.500 2.500L39 24M27 36.500h-5M24 34l-2.500 2.500L24 39"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 11, mittel: 9, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, FELDER = S === 'leicht' ? [3, 4, 1, 2] : [7, 8, 9, 4, 5, 6, 1, 2, 3];
      ctx.el.innerHTML = hud([['l', 1, 'Level'], ['n', '0/1', T('Steine', 'Stones')]]) + `<div class="zeile" aria-live="polite"></div><div class="platz"><div class="feld zu" style="--s:${S === 'leicht' ? 2 : 3}">${FELDER.map(n => `<button class="kappe" type="button" data-z="${n}"><span>${n}</span></button>`).join('')}</div></div>`;
      const set = setzer(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el), kappe = n => $(`[data-z="${n}"]`, feld);
      const folge = [], zeiten = []; let dran = false, i = 0, zuletzt = 0, lauf = 0, zeigt = false; const uhr = {};
      const licht = (n, ms) => { const k = kappe(n); clearTimeout(uhr[n]); k.classList.add('an'); uhr[n] = ctx.after(() => k.classList.remove('an'), ms); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const vorfuehren = () => {
        const me = ++lauf, L = folge.length; zeigt = true; sperre(true); i = 0; set('l', L); set('n', `0/${L}`); zeile.textContent = S === 'schwer' && L > 1 ? T('Der neue Stein', 'The new stone') : T('Hinschauen', 'Watch');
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
          sperre(true); ctx.sound('error'); kappe(n).classList.add('falsch'); kappe(folge[i]).classList.add('an'); clearTimeout(uhr[folge[i]]); zeile.textContent = T(`Falsch, dran war die ${folge[i]}`, `Wrong, it was ${folge[i]}`);
          return ctx.after(() => ctx.finish({ score: folge.length - 1, facts: [[T('Gescheitert bei', 'Failed at'), T(`Stein ${i + 1} von ${folge.length}`, `Stone ${i + 1} of ${folge.length}`)], [T('Schnitt pro Stein', 'Average per stone'), num(zeiten.reduce((a, b) => a + b) / zeiten.length) + ' ms'], [T('Steine gedrückt', 'Stones pressed'), num(zeiten.length)]] }), 1300);
        }
        ctx.sound('combo', n); licht(n, 150); feel.burst(kappe(n), { n: 5, power: .5 }); set('n', `${++i}/${folge.length}`);
        if (i === folge.length) { sperre(true); zeile.textContent = T('Richtig', 'Correct'); if (i % 5 === 0) { feel.burst(feld, { n: 40 }); ctx.sound('hit'); } ctx.after(runde, 650); }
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
    how: T('Merk dir die Zahl, solange der Balken läuft, und tipp sie dann ein. Jede Runde kommt eine Ziffer dazu. Die Stufe bestimmt, wie lange du schauen darfst.', 'Memorise the number while the bar runs, then type it in. Each round adds one digit. The difficulty sets how long you get to look.'),
    icon: '<rect x="3" y="11" width="42" height="26" rx="4"/><path d="M10 20l4-3v14M20 20.500a3.500 3.500 0 0 1 7 0c0 3.500-7 6-7 10.500h7M33 17h6.500l-4 5.500a4.300 4.300 0 1 1-3.200 7"/>',
    opts: [feel.stufe(), { id: 'richtung', label: T('Richtung', 'Direction'), values: [['vor', T('Vorwärts', 'Forward')], ['rueck', T('Rückwärts', 'Backward')]], def: 'vor' }],
    variant: o => feel.key(o.richtung, o.stufe), tags: ['memory', 'numbers'],
    better: 'high', par: v => (v.startsWith('rueck') ? 7 : 9) + { leicht: 1, mittel: 0, schwer: -1 }[feel.hard(v)], format: v => num(v, Number.isInteger(v) ? 0 : 1) + T(' Ziffern', ' digits'),
    mount(ctx) {
      const rueck = ctx.opts.richtung === 'rueck';
      ctx.el.innerHTML = hud([['l', 3, T('Ziffern', 'Digits')], ['b', '–', T('Geschafft', 'Done')]]) + `<div class="mitte"><div class="schirm" aria-live="polite"></div><div class="rest"><i></i></div><form class="zu"><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" aria-label="${T('Gemerkte Zahl', 'Remembered number')}"><button class="btn go" type="submit" disabled>${T('Prüfen', 'Check')}</button></form></div>`;
      const set = setzer(ctx), schirm = $('.schirm', ctx.el), balken = $('.rest i', ctx.el), form = $('form', ctx.el), feld = $('input', form), knopf = $('button', form);
      let n = 3, gut = 0, zahl = '', dran = false, frage = 0, denk = 0, lauf = 0, zeigt = false; const [grund, je] = { leicht: [1200, 900], mittel: [800, 600], schwer: [500, 300] }[ctx.opts.stufe];
      const sag = t => { schirm.innerHTML = '<div class="text"></div>'; schirm.firstChild.textContent = t; };
      const zeig = () => {
        const me = ++lauf; zeigt = true; zahl = String(rnd(1, 9)); while (zahl.length < n) zahl += rnd(0, 9);
        set('l', n); feld.value = ''; feld.maxLength = n;
        schirm.innerHTML = `<div class="zahl" style="--n:${n}">${zahl}</div>`; ctx.sound('tick');
        const dauer = grund + je * n, t0 = performance.now();
        ctx.frame(() => { const r = Math.max(0, 1 - (performance.now() - t0) / dauer); balken.style.transform = `scaleX(${r})`; if (!r || dran || me !== lauf) return false; });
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
        gut = n++; set('b', gut); ctx.sound('combo', gut); feel.burst(schirm, { n: 10 + gut * 3 }); sag(T('Richtig', 'Correct')); ctx.after(zeig, 800);
      });
      startKnopf(ctx, schirm, () => { feld.focus(); zeig(); });
    }
  });

  CK.game({
    id: 'muster', key: 'K', name: T('Musterblick', 'Pattern Memory'), group: 'mind', desc: T('Felder einprägen', 'Memorise tiles'), scoreLabel: T('Geschafftes Level', 'Level reached'),
    how: T('Präg dir die glühenden Felder ein und klick sie danach aus dem Kopf an. Drei Fehler in einem Level löschen eine deiner drei Fackeln. Auf Schwer bleibt dir nur eine Fackel und weniger Zeit, auf Leicht siehst du alles länger.', 'Memorise the glowing tiles, then click them from memory. Three mistakes in a level put out one of your three torches. Hard gives you a single torch and less time, Easy shows everything for longer.'),
    icon: '<rect x="5" y="5" width="38" height="38" rx="5"/><path d="M17.700 5v38M30.300 5v38M5 17.700h38M5 30.300h38"/><path d="M7 14l7-7M9 17l8-8M20 27l7-7M22 30l8-8M33 14l7-7M35 17l7-7M33 40l7-7M35 42l7-7"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 12, mittel: 10, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, LEBEN = S === 'schwer' ? 1 : 3, [grund, je] = { leicht: [1500, 110], mittel: [1000, 60], schwer: [600, 40] }[S];
      const FACKEL = '<svg viewBox="0 0 24 32" aria-hidden="true"><path class="fl" d="M12 0c7 7 8 11 6 16H6C4 11 7 9 8 5c2 1 2 3 2 4 2-3 3-5 2-9z"/><path class="st" d="M5 17h14l-2 4h-2.500L13 32h-2L9.500 21H7z"/></svg>';
      ctx.el.innerHTML = hud([['l', 1, 'Level'], ['v', '', T('Fackeln', 'Torches')], ['f', '0/3', T('Fehler', 'Mistakes')]]) + '<div class="zeile" aria-live="polite"></div><div class="platz"><div class="feld zu"></div></div>';
      const set = setzer(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el);
      const fackeln = $('[data-v]', ctx.el); fackeln.className = 'leben'; fackeln.innerHTML = FACKEL.repeat(LEBEN); fackeln.setAttribute('role', 'img');
      const zeigLeben = () => { [...fackeln.children].forEach((f, k) => f.classList.toggle('aus', k >= leben)); fackeln.setAttribute('aria-label', T(`${leben} von ${LEBEN}`, `${leben} of ${LEBEN}`)); };
      let lauf = 0, zeigt = false, level = 1, leben = LEBEN, fehler = 0, s = 3, ziel = new Set(), offen = 0, dran = false, klicks = 0, treffer = 0;
      const baue = () => { feld.style.setProperty('--s', s); feld.innerHTML = Array.from({ length: s * s }, (_, i) => `<button type="button" data-i="${i}" aria-label="${T(`Reihe ${Math.floor(i / s) + 1}, Spalte ${i % s + 1}`, `Row ${Math.floor(i / s) + 1}, column ${i % s + 1}`)}"><i></i></button>`).join(''); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const runde = () => {
        const me = ++lauf, m = Math.min(level + 2, 28); zeigt = true; s = 3; while (s < 7 && m / (s * s) > .45) s++;
        ziel = new Set(shuffle([...Array(s * s).keys()]).slice(0, m)); offen = m; fehler = 0; sperre(true); baue();
        set('l', level); set('f', '0/3'); zeile.textContent = T(`${m} Felder einprägen`, `Memorise ${m} tiles`);
        ctx.after(() => { if (me !== lauf) return; for (const i of ziel) feld.children[i].classList.add('an'); ctx.sound('tick'); }, 450);
        ctx.after(() => { if (me !== lauf) return; zeigt = false; for (const b of feld.children) b.classList.remove('an'); sperre(false); zeile.textContent = T(`Noch ${offen} Felder`, `${offen} tiles left`); }, 450 + grund + m * je);
      };
      // Tab verlassen, während das Muster zu sehen ist: danach kommt ein neues Muster im selben Level
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; baue(); zeile.textContent = T('Pause', 'Paused'); } else runde(); });
      druck(ctx, feld, b => {
        if (!dran || b.className) return; klicks++;
        if (ziel.has(+b.dataset.i)) {
          treffer++; offen--; b.classList.add('an'); ctx.sound('combo', Math.min(14, ziel.size - offen)); feel.burst(b, { n: 5, power: .5 }); zeile.textContent = offen === 1 ? T('Noch 1 Feld', '1 tile left') : T(`Noch ${offen} Felder`, `${offen} tiles left`);
          if (!offen) { sperre(true); level++; ctx.sound('hit'); feel.burst(feld, { n: 26 }); zeile.textContent = T('Geschafft', 'Done'); ctx.after(runde, 750); }
          return;
        }
        b.classList.add('falsch'); ctx.sound('error'); set('f', `${++fehler}/3`);
        if (fehler < 3) return;
        sperre(true); leben--; zeigLeben(); feel.shake(feld, .5); for (const i of ziel) if (!feld.children[i].className) feld.children[i].classList.add('rest');
        zeile.textContent = leben ? T(`Eine Fackel ist aus, noch ${leben}`, `One torch is out, ${leben} left`) : T('Keine Fackel mehr', 'No torches left');
        ctx.after(leben ? runde : () => ctx.finish({ score: level - 1, facts: [[T('Genauigkeit', 'Accuracy'), num(treffer / klicks * 100) + ' %'], [T('Richtige Felder', 'Correct tiles'), num(treffer)], [T('Falsche Felder', 'Wrong tiles'), num(klicks - treffer)], [T('Größtes Raster', 'Largest grid'), `${s}×${s}`]] }), 1600);
      });
      pfeile(ctx, feld, () => s); feld.style.setProperty('--s', 3); baue(); zeigLeben(); startKnopf(ctx, zeile, runde);
    }
  });

  CK.game({
    id: 'schulte', key: 'Q', name: T('Schulte-Tabelle', 'Schulte Table'), group: 'mind', desc: T('Zahlen suchen', 'Find numbers'), scoreLabel: T('Zeit', 'Time'),
    how: T('Klick die Zahlen der Reihe nach an, mit der 1 startet die Zeit. Leicht blendet gefundene Zahlen aus. Auf Schwer tauschen nach jedem Treffer zwei Zahlen den Platz.', 'Click the numbers in order. The clock starts with 1. Easy hides the ones you have found. On Hard, two numbers swap places after every hit.'),
    icon: '<rect x="4" y="4" width="40" height="40" rx="5"/><path d="M24 4v40M4 24h40"/><path d="M12.500 11l2.500-2v10M31 11.500a3 3 0 0 1 6 0c0 2.500-6 4.500-6 7.500h6M11 29h6l-3.500 4a3.200 3.200 0 1 1-2.800 5M36 39V29l-5 7h7"/>',
    opts: [feel.stufe(), { id: 'groesse', label: T('Größe', 'Size'), values: [[3, '3×3'], [4, '4×4'], [5, '5×5'], [6, '6×6']], def: 5 }],
    variant: o => feel.key(String(o.groesse), o.stufe), tags: ['numbers'],
    better: 'low', par: v => ({ 3: 5, 4: 13, 5: 25, 6: 45 })[v[0]] * { leicht: .85, mittel: 1, schwer: 1.25 }[feel.hard(v)], format: v => num(v, 1) + ' s',
    mount(ctx) {
      const s = ctx.opts.groesse, hilfe = ctx.opts.stufe === 'leicht', tausch = ctx.opts.stufe === 'schwer', max = s * s;
      ctx.el.innerHTML = hud([['z', 1, T('Als Nächstes', 'Next')], ['t', num(0, 1), T('Sekunden', 'Seconds')], ['f', 0, T('Fehler', 'Mistakes')]]) + `<div class="platz"><div class="feld" style="--s:${s}">${shuffle([...Array(max).keys()]).map(i => `<button type="button" data-z="${i + 1}"><i>${i + 1}</i></button>`).join('')}</div></div>`;
      const set = setzer(ctx), feld = $('.feld', ctx.el); let z = 1, t0 = 0, fehler = 0, zuletzt = 0, kette = 0, lang = 0, langZahl = 0; const uhr = {};
      const blitz = (b, art) => { const n = [...feld.children].indexOf(b); clearTimeout(uhr[n]); b.classList.remove('gut', 'falsch'); b.classList.add(art); uhr[n] = ctx.after(() => b.classList.remove(art), 260); };
      druck(ctx, feld, b => {
        const n = +b.dataset.z, t = performance.now();
        if (n !== z) { if (n === z - 1 || (hilfe && n < z)) return; blitz(b, 'falsch'); kette = 0; ctx.sound('error'); if (t0) set('f', ++fehler); return; }
        if (!t0) { t0 = t; ctx.start(); ctx.frame(() => set('t', num((performance.now() - t0) / 1000, 1))); }
        else if (t - zuletzt > lang) { lang = t - zuletzt; langZahl = n; }
        kette = t - zuletzt < 900 ? kette + 1 : 0; zuletzt = t; z++; if (kette > 1) ctx.sound('combo', Math.min(14, kette)); else ctx.sound('click'); feel.burst(b, { n: 5 + Math.min(15, kette * 2), power: .6 });
        if (z > max) { const sek = Math.round((t - t0) / 100) / 10; return ctx.finish({ score: Math.max(.1, sek), facts: [[T('Fehler', 'Mistakes'), fehler], [T('Schnitt pro Zahl', 'Average per number'), num((t - t0) / (max - 1) / 1000, 2) + ' s'], [T('Längste Suche', 'Longest search'), `${num(lang / 1000, 1)} s`], [T('Schwerste Zahl', 'Hardest number'), langZahl]] }); }
        set('z', z); if (hilfe) { b.classList.add('weg'); b.setAttribute('aria-disabled', 'true'); } else blitz(b, 'gut');
        if (tausch && max - z > 0) { // zwei noch gesuchte Zahlen tauschen, der Knopf selbst bleibt stehen
          const [p, q] = shuffle([...feld.children].filter(x => +x.dataset.z >= z)).slice(0, 2), a = p.dataset.z, c = q.dataset.z;
          for (const [x, v] of [[p, c], [q, a]]) { x.dataset.z = v; x.firstChild.textContent = v; feel.pop(ctx, x.firstChild, .7); }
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
    icon: '<path d="M18 5C12 14 6 20 6 28a12 12 0 0 0 24 0C30 20 24 14 18 5z"/><path d="M27 13c1-2 2.500-4.500 4-7 5 8 11 14 11 22a12 12 0 0 1-15 11.600"/><path d="M12 28a6 6 0 0 0 6 6"/>',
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
        if (i === (rahmen ? text : tinte)) { richtig++; best = Math.max(best, ++serie); ctx.sound('click'); if (serie % 5 === 0) { ctx.sound('combo', serie / 5); feel.burst(wort, { n: 12 + Math.min(30, serie) }); feel.pop(ctx, $('[data-s]', ctx.el), 1.5); } else feel.burst(b, { n: 4, power: .5 }); }
        else { falsch++; serie = 0; ctx.sound('error'); feel.shake(wort, .3); wort.classList.add('falsch'); uhr = ctx.after(() => wort.classList.remove('falsch'), 220); }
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
