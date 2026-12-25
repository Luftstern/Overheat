/* Denken: Sequenz, Zahlenspeicher, Musterblick, Schulte-Tabelle, Farbfalle. */
{
  const { T, h, num, rnd, pick, shuffle, $, feel } = CK;
  // Gleiche Regel für mehrere Spiele, jeder Selektor beginnt mit .g-<id>
  const fuer = (ids, sel, regel) => ids.split(' ').map(i => `.stage .g-${i} ${sel}`.trim()).join(',') + `{${regel}}`, RASTER = 'sequenz muster schulte';
  /* Raster aus flachen Feldern. .an gewählt oder gezeigt, .falsch Fehler. Breit stehen die Werte links, Ansage und Raster mittig daneben. */
  CK.css(`
  ${fuer(RASTER, '.platz', 'flex:1;display:grid;place-items:start center')}
  ${fuer('sequenz muster', '.zeile', 'display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;min-height:60px;padding:0 0 10px;text-align:center;font-size:17px;color:var(--ink)')}
  ${fuer(RASTER, '.feld', '--g:6px;width:min(100%,max(300px,51vh),620px);display:grid;grid-template-columns:repeat(var(--s),minmax(0,1fr));gap:var(--g);padding:8px;border-radius:var(--r3);background:var(--feld);user-select:none;-webkit-user-select:none')}
  ${fuer(RASTER, '.feld button', 'position:relative;display:grid;place-items:center;aspect-ratio:1;padding:0;border:0;border-radius:5px;background:color-mix(in srgb,var(--line),var(--mute) 22%);color:var(--ink);font:500 20px/1 var(--ui);font-variant-numeric:tabular-nums')}
  @media(hover:hover){${fuer(RASTER, '.feld:not(.zu) button:not(.an,.gut,.falsch,.weg):hover', 'background:color-mix(in srgb,var(--line),var(--mute) 38%)')}}
  ${fuer(RASTER, '.feld button:focus-visible', 'outline:2px solid var(--ink);outline-offset:-2px;z-index:2')}
  ${fuer(RASTER, '.feld button:is(.an,.gut)', 'background:var(--acc);color:var(--acci)')}
  ${fuer(RASTER, '.feld button.falsch', 'background:var(--feld);color:var(--err);outline:3px solid var(--err);outline-offset:-3px')}
  ${fuer(RASTER, '.feld.zu button', 'cursor:default')}
  @media(min-width:900px) and (min-height:481px){${['sequenz', 'muster', 'schulte'].map(i => `.stage>.root.g-${i}`).join(',')}{display:grid;grid-template:"hud zeile" auto "hud platz" 1fr/150px minmax(0,1fr)}
  ${fuer(RASTER, '.hud', 'grid-area:hud;flex-direction:column;flex-wrap:nowrap;align-items:flex-start;gap:16px')}${fuer(RASTER, '.zeile', 'grid-area:zeile')}${fuer(RASTER, '.platz', 'grid-area:platz')}${fuer(RASTER, '.feld', 'width:min(100%,clamp(330px,66vh - 70px,680px))')}
  .stage .g-schulte .platz{padding-top:14px}.stage .g-schulte .feld{width:min(100%,clamp(330px,66vh - 24px,680px))}}
  @media(min-width:1180px) and (min-height:481px){${['sequenz', 'muster', 'schulte'].map(i => `.stage>.root.g-${i}`).join(',')}{grid-template:"hud zeile ." auto "hud platz ." 1fr/150px minmax(0,1fr) 150px}}
  @media(max-width:400px){${fuer(RASTER, '.feld', '--g:4px;padding:6px')}}
  @media(max-height:480px){${fuer(RASTER, '.feld', '--g:4px;padding:6px;width:min(100%,calc(100dvh - 116px))')}${fuer('sequenz muster', '.zeile', 'min-height:50px;padding:0 0 4px')}}

  .g-sequenz .spur{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;min-height:8px}.g-sequenz .spur i{width:8px;height:8px;border-radius:2px;background:var(--line)}.g-sequenz .spur .da{background:var(--acc)}.g-sequenz .spur .x{background:var(--err)}
  .g-muster .frist{width:min(100%,220px);height:4px}.g-muster .frist i{display:block;height:100%;border-radius:2px;background:var(--acc);transform:scaleX(0)}
  @media(max-height:480px){.g-sequenz .spur,.g-muster .frist{display:none}}
  .denk-mini{display:grid;grid-template-columns:repeat(var(--s),1fr);gap:2px;width:var(--w)}.denk-mini i{display:grid;place-items:center;aspect-ratio:1;border-radius:2px;background:var(--line);font:500 16px/1 var(--ui)}
  .denk-mini .an{background:var(--acc)}.denk-mini .falsch{background:none;color:var(--err);outline:2px solid var(--err);outline-offset:-2px}.denk-mini .rest{background:none;outline:2px solid var(--acc);outline-offset:-2px}
  .denk-folge{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0}.denk-folge .offen{opacity:.4}
  .denk-aus p{margin:0}.denk-aus .denk-mini{margin:10px 0}.denk-aus .table{margin-bottom:10px}.denk-aus .table small{font-size:14px;color:var(--mute)}
  .denk-aus .bk{width:34%}.denk-aus .bk i{display:block;height:6px;border-radius:3px;background:var(--mute)}.denk-aus .max .bk i{background:var(--acc)}
  .g-sequenz .feld .kappe{font-size:clamp(28px,5vh,44px)}
  .g-muster .feld .falsch::before,.g-muster .feld .falsch::after{content:"";position:absolute;width:44%;height:3px;background:var(--err);transform:rotate(45deg)}.g-muster .feld .falsch::after{transform:rotate(-45deg)}
  .g-muster .feld .rest{outline:3px solid var(--acc);outline-offset:-3px}
  .g-muster .hud .leben{display:flex;gap:6px;height:1.24em;align-items:center}
  .g-muster .leben i{width:14px;height:14px;border-radius:50%;background:var(--acc)}.g-muster .leben .aus{background:var(--line)}
  .g-schulte .feld button{font-size:clamp(16px,calc(min(100vw - 60px,66vh - 90px) / var(--s) * .36),44px)}
  .g-schulte .feld i{font-style:normal}
  .g-schulte .hud div{min-width:88px}
  @media(max-width:400px){.g-schulte .hud{gap:10px;flex-wrap:nowrap}}
  .stage .g-schulte .feld .weg{cursor:default;background:none}.g-schulte .feld .weg i{opacity:0}

  .g-zahlen .mitte{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:20px clamp(12px,3vw,32px) 28px;border-radius:var(--r3);background:var(--feld);text-align:center}
  .g-zahlen .schirm{width:100%;container-type:inline-size;min-height:clamp(130px,24vh,220px);display:grid;place-items:center;user-select:none;-webkit-user-select:none}
  .g-zahlen .zahl{max-width:100%;font-size:clamp(34px,calc(100cqw / var(--n) * 1.35),104px);line-height:1.15;letter-spacing:.06em;margin-right:-.06em;overflow-wrap:anywhere;color:var(--ink)}
  .g-zahlen .zahl.gut{color:var(--acc)}
  .g-zahlen .text{font-size:20px;line-height:1.4}
  .g-zahlen .rest{width:min(100%,460px);height:4px;border-radius:2px;background:var(--line);overflow:hidden}
  .g-zahlen .rest i{display:block;height:100%;background:var(--acc);transform:scaleX(0);transform-origin:left}
  .g-zahlen form{display:flex;gap:8px;width:min(100%,460px);align-items:stretch}
  .g-zahlen form input{flex:1;width:100%;min-height:50px;padding:4px 14px;border:0;border-radius:var(--r2);background:var(--bg);color:var(--ink);font:500 24px/1 var(--ui);letter-spacing:.06em;font-variant-numeric:tabular-nums}
  .g-zahlen form input:focus{outline:2px solid var(--acc);outline-offset:0}
  .g-zahlen form.zu{opacity:.5}
  .zahlen-vergleich{container-type:inline-size;display:grid;gap:4px}
  .zahlen-vergleich p{margin-top:6px}
  .zahlen-vergleich div{display:flex;flex-wrap:wrap}
  .zahlen-vergleich b{--zb:min(28px,calc(100cqw / var(--n)));flex:none;width:var(--zb);font-size:max(13px,var(--zb)*.86);line-height:1.3;font-variant-numeric:tabular-nums;text-align:center;border-bottom:2px solid transparent}
  .zahlen-vergleich b.x{color:var(--err);border-color:var(--err)}

  .g-farbfalle .wort{flex:1;min-height:200px;display:grid;place-items:center;border-radius:var(--r3);background:var(--feld);font:500 clamp(64px,17vw,min(22vh,120px))/1 var(--ui);user-select:none;-webkit-user-select:none}
  .g-farbfalle .wort>span{padding:.14em .3em .18em;border:3px dashed transparent;border-radius:var(--r3)}
  .g-farbfalle .wort.rahmen>span{border-color:var(--ink)}
  .g-farbfalle .wort.falsch{outline:3px solid var(--ink);outline-offset:-3px}
  .g-farbfalle .regel{padding:0 0 10px;text-align:center;font-size:17px}
  .g-farbfalle .antw{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;padding:8px 0 0}
  .g-farbfalle .antw button{min-height:64px;padding:6px 8px;border:0;border-radius:var(--r2);background:var(--deep);color:var(--ink);font:500 20px/1.2 var(--ui);user-select:none;-webkit-user-select:none}
  @media(hover:hover){.g-farbfalle .antw button:hover{background:var(--line)}}
  .g-farbfalle .antw button:is(.down,:active){background:var(--ink);color:var(--case)}
  .g-farbfalle .antw button.war{outline:3px solid var(--ink);outline-offset:-3px}
  .g-farbfalle .antw small{font-size:14px;font-weight:400;opacity:.75;margin-right:10px}
  @media(max-height:480px){.g-farbfalle .wort{min-height:110px;font-size:60px}.g-farbfalle .antw button{min-height:48px}.g-zahlen .mitte{padding-block:10px;gap:10px}.g-zahlen .schirm{min-height:90px}}
  @media(max-width:760px) and (min-height:481px){.g-farbfalle .antw.vier{grid-template-columns:repeat(2,minmax(0,1fr))}}`);

  const hud = teile => `<div class="hud">${teile.map(([k, wert, text]) => `<div><b data-${k}>${wert}</b>${text}</div>`).join('')}</div>`;
  const setzer = ctx => (k, v, neu) => { const e = $(`[data-${k}]`, ctx.el); e.textContent = v; if (neu) CK.fx.pop(e, 2); };
  // Eigene Tonhöhe je Feld, fünf Töne je Oktave: klingt in jeder Reihenfolge sauber
  const klang = (i, t = .22, g = .3) => CK.tone(262 * 2 ** (Math.floor(i / 5) + [0, 2, 4, 7, 9][i % 5] / 12), t, 'triangle', g);
  // Ansage über dem Feld, darunter Fortschritt oder Restzeit
  const ansage = (zeile, unten) => { const s = document.createElement('span'); return t => { s.textContent = t; if (!s.isConnected) zeile.replaceChildren(s, unten); }; };
  // Balken läuft in ms leer, solange an() stimmt
  const ablauf = (ctx, i, ms, an) => { const t0 = performance.now(); ctx.frame(() => { const k = an() ? Math.max(0, 1 - (performance.now() - t0) / ms) : 0; i.style.transform = `scaleX(${k})`; if (!k) return false; }); };
  // Kleines Raster fürs Ergebnis, art(i) nennt die Klasse von Feld i
  const mini = (s, w, art) => `<div class="denk-mini" style="--s:${s};--w:${w}px" aria-hidden="true">${Array.from({ length: s * s }, (_, i) => { const a = art(i) || ''; return `<i class="${a}">${a === 'falsch' && w > 60 ? '×' : ''}</i>`; }).join('')}</div>`;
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
    how: T('Merk dir, in welcher Reihenfolge die Felder farbig werden, und drück sie nach: per Klick, Nummernblock oder Zifferntasten. Leicht hat nur vier Felder. Schwer zeigt jede Runde nur noch das neue Feld.', 'Remember the order in which the cells change colour, then repeat it with clicks, the numpad or number keys. Easy has only four cells. Hard shows only the new cell each round.'),
    icon: '<path d="M6 6h10v10H6zM19 6h10v10H19zM32 6h10v10H32zM6 19h10v10H6zM32 19h10v10H32zM6 32h10v10H6zM19 32h10v10H19z"/><path fill="currentColor" d="M19 19h10v10H19zM32 32h10v10H32z"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 11, mittel: 9, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, FELDER = S === 'leicht' ? [3, 4, 1, 2] : [7, 8, 9, 4, 5, 6, 1, 2, 3];
      ctx.el.innerHTML = hud([['l', 1, 'Level'], ['n', '0/1', T('Felder', 'Cells')]]) + `<div class="zeile" aria-live="polite"></div><div class="platz"><div class="feld zu" style="--s:${S === 'leicht' ? 2 : 3}">${FELDER.map(n => `<button class="kappe" type="button" data-z="${n}"><span>${n}</span></button>`).join('')}</div></div>`;
      const set = setzer(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el), kappe = n => $(`[data-z="${n}"]`, feld);
      const folge = [], zeiten = []; let dran = false, i = 0, zuletzt = 0, lauf = 0, zeigt = false; const uhr = {}, spur = h('<div class="spur" aria-hidden="true"></div>'), sag = ansage(zeile, spur);
      const licht = (n, ms) => { const k = kappe(n); clearTimeout(uhr[n]); k.classList.add('an'); uhr[n] = ctx.after(() => k.classList.remove('an'), ms); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const vorfuehren = () => {
        if (document.hidden) { zeigt = true; return; } // im verborgenen Tab nichts zeigen, away holt es nach
        const me = ++lauf, L = folge.length; zeigt = true; sperre(true); i = 0; set('l', L); set('n', `0/${L}`); spur.innerHTML = '<i></i>'.repeat(L); sag(S === 'schwer' && L > 1 ? T('Nur das neue Feld', 'Only the new cell') : T('Hinschauen', 'Watch'));
        const takt = Math.max(S === 'leicht' ? 480 : 380, (S === 'leicht' ? 820 : 680) - L * 25); let p = S === 'schwer' ? L - 1 : 0;
        const zeig = () => { if (me !== lauf) return; if (p === L) { zeigt = false; sperre(false); zuletzt = performance.now(); for (const x of spur.children) x.className = ''; sag(T('Du bist dran', 'Your turn')); return; } spur.children[p].className = 'da'; licht(folge[p++], takt * .68); klang(folge[p - 1] - 1, takt * .68 / 1000); ctx.after(zeig, takt); };
        ctx.after(zeig, 500);
      };
      const runde = () => { let n; do n = rnd(1, FELDER.length); while (n === folge[folge.length - 1] && n === folge[folge.length - 2]); folge.push(n); vorfuehren(); if (folge.length > 1) set('l', folge.length, true); };
      // Tab verlassen, während die Folge läuft: anhalten und danach von vorn zeigen
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; sag(T('Pause', 'Paused')); } else vorfuehren(); });
      // Ganze Folge als kleine Raster, am Fehler steht richtig gegen gedrückt, danach blass, was noch gekommen wäre
      const aufloesung = n => h(`<div class="denk-aus"><p>${T('Die ganze Folge', 'The full sequence')}</p><div class="denk-folge" role="img" aria-label="${folge.join(', ')}">${folge.map((z, k) => `<div${k > i ? ' class="offen"' : ''}>${mini(S === 'leicht' ? 2 : 3, 38, f => FELDER[f] === z ? 'an' : k === i && FELDER[f] === n ? 'falsch' : '')}</div>`).join('')}</div><p class="mute">${T(`Schritt ${i + 1}: Richtig war die ${folge[i]}, du hast die ${n} gedrückt.`, `Step ${i + 1}: it was ${folge[i]}, you pressed ${n}.`)}</p></div>`);
      const nimm = n => {
        if (!dran) return; const t = performance.now(); zeiten.push(t - zuletzt); zuletzt = t;
        if (n !== folge[i]) {
          sperre(true); ctx.sound('error'); kappe(n).classList.add('falsch'); kappe(folge[i]).classList.add('an'); clearTimeout(uhr[folge[i]]); CK.fx.nein(kappe(n)); CK.fx.pop(kappe(folge[i])); spur.children[i].className = 'x'; sag(T(`Falsch, dran war die ${folge[i]}`, `Wrong, it was ${folge[i]}`));
          ctx.after(() => klang(folge[i] - 1, .4), 350); // so hätte es geklungen
          return ctx.after(() => ctx.finish({ score: folge.length - 1, facts: [[T('Gescheitert bei', 'Failed at'), T(`Feld ${i + 1} von ${folge.length}`, `Cell ${i + 1} of ${folge.length}`)], [T('Schnitt pro Feld', 'Average per cell'), num(zeiten.reduce((a, b) => a + b) / zeiten.length) + ' ms'], [T('Felder gedrückt', 'Cells pressed'), num(zeiten.length)]], extra: aufloesung(n) }), 1300);
        }
        klang(n - 1); CK.hitze.gut(); licht(n, 150); spur.children[i].className = 'da'; set('n', `${++i}/${folge.length}`);
        if (i === folge.length) { sperre(true); sag(T('Richtig', 'Correct')); if (i % 5 === 0) ctx.sound('hit'); ctx.after(runde, 650); }
      };
      druck(ctx, feld, b => nimm(+b.dataset.z));
      ctx.on(document, 'keydown', e => { const n = ziffer(e); if (n && n <= FELDER.length && !feel.fremd(ctx, e)) nimm(n); });
      startKnopf(ctx, zeile, runde);
    }
  });

  // Zwei Nachbarn vertauscht ist der häufigste Merkfehler, den sagen wir an
  const dreher = (soll, ist) => { const x = [...soll].flatMap((c, i) => c !== ist[i] ? i : []), [a, b] = x; return soll.length === ist.length && x.length === 2 && b === a + 1 && soll[a] === ist[b] && soll[b] === ist[a] ? `<p>${T(`Stelle ${a + 1} und ${b + 1} vertauscht`, `Digits ${a + 1} and ${b + 1} swapped`)}</p>` : ''; };
  const vergleich = (soll, ist, rueck) => {
    const n = Math.max(soll.length, ist.length), reihe = (s, andere) => `<div style="--n:${n}">${[...s.padEnd(n, '–')].map((c, i) => `<b${c !== andere[i] ? ' class="x"' : ''}>${c}</b>`).join('')}</div>`;
    return h(`<div class="zahlen-vergleich"><p class="mute">${T(`Richtig${rueck ? ' (rückwärts)' : ''}`, `Correct${rueck ? ' (backward)' : ''}`)}</p>${reihe(soll, soll)}<p class="mute">${T('Deine Eingabe', 'Your answer')}</p>${reihe(ist, soll)}${dreher(soll, ist)}</div>`);
  };
  CK.game({
    id: 'zahlen', key: 'N', name: T('Zahlenspeicher', 'Number Memory'), group: 'mind', desc: T('Ziffern merken', 'Remember digits'), scoreLabel: T('Gemerkte Ziffern', 'Digits remembered'),
    how: T('Merk dir die Zahl, solange sie zu sehen ist, und tipp sie dann ein. Jede Runde kommt eine Ziffer dazu. Die Stufe bestimmt, wie lange du schauen darfst.', 'Memorise the number while it is on screen, then type it in. Each round adds one digit. The difficulty sets how long you get to look.'),
    icon: '<path d="M6 40h36M10 14l5-4v22M23 14a5 5 0 0 1 10 0c0 5-10 10-10 18h10"/><path d="M39 10v22"/>',
    opts: [feel.stufe(), { id: 'richtung', label: T('Richtung', 'Direction'), values: [['vor', T('Vorwärts', 'Forward')], ['rueck', T('Rückwärts', 'Backward')]], def: 'vor' }],
    variant: o => feel.key(o.richtung, o.stufe), tags: ['memory', 'numbers'],
    better: 'high', par: v => (v.startsWith('rueck') ? 7 : 9) + { leicht: 1, mittel: 0, schwer: -1 }[feel.hard(v)], format: v => num(v, Number.isInteger(v) ? 0 : 1) + T(' Ziffern', ' digits'),
    mount(ctx) {
      const rueck = ctx.opts.richtung === 'rueck';
      ctx.el.innerHTML = hud([['l', 3, T('Ziffern', 'Digits')], ['b', '–', T('Geschafft', 'Done')]]) + `<div class="mitte"><div class="schirm" aria-live="polite"></div><div class="rest"><i></i></div><form class="zu"><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" aria-label="${T('Gemerkte Zahl', 'Remembered number')}"><button class="btn go" type="submit" disabled>${T('Prüfen', 'Check')}</button></form></div>`;
      const set = setzer(ctx), schirm = $('.schirm', ctx.el), balken = $('.rest i', ctx.el), form = $('form', ctx.el), feld = $('input', form), knopf = $('button', form);
      let lang = 0, n = 3, gut = 0, zahl = '', dran = false, frage = 0, denk = 0, lauf = 0, zeigt = false; const [grund, je] = { leicht: [1200, 900], mittel: [800, 600], schwer: [500, 300] }[ctx.opts.stufe];
      const sag = t => { schirm.innerHTML = '<div class="text"></div>'; schirm.firstChild.textContent = t; };
      const zeig = () => {
        if (document.hidden) { zeigt = true; return; } // im verborgenen Tab nichts zeigen, away holt es nach
        const me = ++lauf; zeigt = true; zahl = String(rnd(1, 9)); while (zahl.length < n) zahl += rnd(0, 9);
        set('l', n, n > 3); feld.value = ''; lang = 0; feld.maxLength = n;
        schirm.innerHTML = `<div class="zahl" style="--n:${n}">${zahl}</div>`; ctx.sound('tick');
        CK.fx.pop(schirm.firstChild, .6); const dauer = grund + je * n; ablauf(ctx, balken, dauer, () => !dran && me === lauf);
        ctx.after(() => { if (me !== lauf) return; zeigt = false; dran = true; frage = performance.now(); form.classList.remove('zu'); knopf.disabled = false; sag(rueck ? T('Tipp die Zahl rückwärts ein', 'Type the number backward') : T('Welche Zahl war es?', 'What was the number?')); feld.focus(); }, dauer);
      };
      // Tab verlassen, während die Zahl zu sehen ist: danach kommt eine neue Zahl derselben Länge
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; sag(T('Pause', 'Paused')); } else zeig(); });
      // Das Feld behält ab "Start" den Fokus, damit die Handy-Tastatur offen bleibt. Vorher tippen zählt nicht.
      ctx.on(feld, 'input', () => { const v = dran ? feld.value.replace(/\D/g, '') : ''; feld.value = v; if (v.length > lang) klang(+v[v.length - 1], .12, .2); lang = v.length; });
      ctx.on(feld, 'paste', e => e.preventDefault());
      ctx.on(form, 'submit', e => {
        e.preventDefault(); if (!dran) return; const ist = feld.value, soll = rueck ? [...zahl].reverse().join('') : zahl; if (!ist) return feld.focus();
        dran = false; denk += performance.now() - frage; knopf.disabled = true; form.classList.add('zu'); feld.focus();
        if (ist !== soll) { ctx.sound('error'); return ctx.finish({ score: gut, facts: [[T('Gescheitert bei', 'Failed at'), n + T(' Ziffern', ' digits')], [T('Falsche Stellen', 'Wrong digits'), [...soll].filter((c, i) => c !== ist[i]).length], [T('Schnitt pro Eingabe', 'Average per answer'), num(denk / (n - 2) / 1000, 1) + ' s']], extra: vergleich(soll, ist, rueck) }); }
        gut = n++; set('b', gut, true); CK.hitze.gut(); schirm.innerHTML = `<div class="zahl gut" style="--n:${gut}" aria-label="${T('Richtig', 'Correct')}">${[...ist].map(c => `<span>${c}</span>`).join('')}</div>`;
        [...schirm.firstChild.children].forEach((e, k) => ctx.after(() => { klang(+ist[k], .14, .24); CK.fx.pop(e, 2); }, k * Math.min(70, 560 / gut))); ctx.after(zeig, 800); // die Zahl läuft als Tonfolge durch
      });
      startKnopf(ctx, schirm, () => { feld.focus(); zeig(); });
    }
  });

  CK.game({
    id: 'muster', key: 'K', name: T('Musterblick', 'Pattern Memory'), group: 'mind', desc: T('Felder einprägen', 'Memorise tiles'), scoreLabel: T('Geschafftes Level', 'Level reached'),
    how: T('Präg dir die farbigen Felder ein und klick sie danach aus dem Kopf an. Drei Fehler in einem Level kosten eines deiner drei Leben. Auf Schwer hast du nur ein Leben und weniger Zeit, auf Leicht siehst du alles länger.', 'Memorise the coloured tiles, then click them from memory. Three mistakes in a level cost one of your three lives. Hard gives you a single life and less time, Easy shows everything for longer.'),
    icon: '<path d="M6 6h36v36H6zM18 6v36M30 6v36M6 18h36M6 30h36"/><path fill="currentColor" d="M18 6h12v12H18zM6 30h12v12H6zM30 18h12v12H30z"/>',
    opts: [feel.stufe()], variant: o => feel.key('', o.stufe), tags: ['memory'],
    better: 'high', par: v => ({ leicht: 12, mittel: 10, schwer: 7 })[feel.hard(v)], format: levelText,
    mount(ctx) {
      const S = ctx.opts.stufe, LEBEN = S === 'schwer' ? 1 : 3, [grund, je] = { leicht: [1500, 110], mittel: [1000, 60], schwer: [600, 40] }[S];
      ctx.el.innerHTML = hud([['l', 1, 'Level'], ['v', '', T('Leben', 'Lives')], ['f', '0/3', T('Fehler', 'Mistakes')]]) + '<div class="zeile" aria-live="polite"></div><div class="platz"><div class="feld zu"></div></div>';
      const set = setzer(ctx), zeile = $('.zeile', ctx.el), feld = $('.feld', ctx.el);
      const frist = h('<div class="frist" aria-hidden="true"><i></i></div>'), sag = ansage(zeile, frist), ton = i => klang(s - 1 - Math.floor(i / s) + i % s); // nach rechts oben höher
      const leiste = $('[data-v]', ctx.el); leiste.className = 'leben'; leiste.innerHTML = '<i></i>'.repeat(LEBEN); leiste.setAttribute('role', 'img');
      const zeigLeben = () => { [...leiste.children].forEach((f, k) => f.classList.toggle('aus', k >= leben)); leiste.setAttribute('aria-label', T(`${leben} von ${LEBEN}`, `${leben} of ${LEBEN}`)); };
      let lauf = 0, zeigt = false, level = 1, leben = LEBEN, fehler = 0, s = 3, ziel = new Set(), offen = 0, dran = false, klicks = 0, treffer = 0, sauber = 0;
      const baue = () => { feld.style.setProperty('--s', s); feld.innerHTML = Array.from({ length: s * s }, (_, i) => `<button type="button" data-i="${i}" aria-label="${T(`Reihe ${Math.floor(i / s) + 1}, Spalte ${i % s + 1}`, `Row ${Math.floor(i / s) + 1}, column ${i % s + 1}`)}"></button>`).join(''); };
      const sperre = zu => { dran = !zu; feld.classList.toggle('zu', zu); };
      const runde = () => {
        if (document.hidden) { zeigt = true; return; } // im verborgenen Tab nichts zeigen, away holt es nach
        const me = ++lauf, m = Math.min(level + 2, 28); zeigt = true; s = 3; while (s < 7 && m / (s * s) > .45) s++;
        ziel = new Set(shuffle([...Array(s * s).keys()]).slice(0, m)); offen = m; fehler = 0; sperre(true); baue();
        set('l', level, level > 1); set('f', '0/3'); sag(T(`${m} Felder einprägen`, `Memorise ${m} tiles`));
        ctx.after(() => { if (me !== lauf) return; for (const i of ziel) { feld.children[i].classList.add('an', 'zeigt'); CK.fx.pop(feld.children[i], 1.2); } ctx.sound('tick'); ablauf(ctx, frist.firstChild, grund + m * je, () => zeigt && me === lauf); }, 450);
        ctx.after(() => { if (me !== lauf) return; zeigt = false; baue();
          sperre(false); sag(T(`Noch ${offen} Felder`, `${offen} tiles left`)); }, 450 + grund + m * je);
      };
      // Tab verlassen, während das Muster zu sehen ist: danach kommt ein neues Muster im selben Level
      feel.away(ctx, weg => { if (!zeigt) return; if (weg) { lauf++; baue(); sag(T('Pause', 'Paused')); } else runde(); });
      druck(ctx, feld, b => {
        if (!dran || b.className) return; klicks++;
        if (ziel.has(+b.dataset.i)) {
          treffer++; offen--; b.classList.add('an'); CK.fx.pop(b); ton(+b.dataset.i); CK.hitze.gut(); sag(offen === 1 ? T('Noch 1 Feld', '1 tile left') : T(`Noch ${offen} Felder`, `${offen} tiles left`));
          if (!offen) { sperre(true); level++; if (!fehler) sauber++; sag(fehler ? T('Geschafft', 'Done') : T('Geschafft, ohne Fehler', 'Done, no mistakes')); ctx.after(() => { ctx.sound('hit'); for (const i of ziel) CK.fx.pop(feld.children[i]); }, 120); ctx.after(runde, 750); }
          return;
        }
        b.classList.add('falsch'); CK.fx.nein(b); ctx.sound('error'); set('f', `${++fehler}/3`, true);
        if (fehler < 3) return;
        sperre(true); leben--; zeigLeben(); const fehlt = [...ziel].map(i => feld.children[i]).filter(e => !e.className); fehlt.forEach(e => e.classList.add('rest')); CK.fx.rein(fehlt, 40);
        sag(leben ? T(`Umrandet fehlte noch. Leben: ${leben}`, `Outlined were missing. Lives: ${leben}`) : T('Umrandet fehlte noch. Kein Leben mehr', 'Outlined were missing. No lives left'));
        const bild = [...feld.children].map(e => e.className);
        ctx.after(leben ? runde : () => ctx.finish({ extra: h(`<div class="denk-aus"><p>${T(`Dein letztes Muster, Level ${level}`, `Your last pattern, level ${level}`)}</p>${mini(s, 170, i => bild[i])}<p class="mute">${T(`${ziel.size - offen} gefunden, ${offen} übersehen (umrandet), ${fehler} falsch (×)`, `${ziel.size - offen} found, ${offen} missed (outlined), ${fehler} wrong (×)`)}</p></div>`), score: level - 1, facts: [[T('Genauigkeit', 'Accuracy'), num(treffer / klicks * 100) + ' %'], [T('Richtige Felder', 'Correct tiles'), num(treffer)], [T('Falsche Felder', 'Wrong tiles'), num(klicks - treffer)], [T('Level ohne Fehler', 'Levels without mistakes'), sauber]] }), 1600);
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
      const key = feel.key(String(s), ctx.opts.stufe), set = setzer(ctx), feld = $('.feld', ctx.el), uhrText = $('[data-t]', ctx.el).nextSibling, zeiten = []; let z = 1, t0 = 0, fehler = 0, zuletzt = 0, kette = 0, lang = 0, langZahl = 0; const uhr = {};
      const blitz = (b, art) => { const n = [...feld.children].indexOf(b); clearTimeout(uhr[n]); b.classList.remove('gut', 'falsch'); b.classList.add(art); uhr[n] = ctx.after(() => b.classList.remove(art), 260); };
      // Zwischenzeiten der schnellsten Runde, 'ms,ms,…' je Rekordschlüssel. Nur brauchbar, wenn sie zum Rekord gehört: alte Rekorde haben keine.
      const daten = ctx.data && typeof ctx.data === 'object' ? ctx.data : {}, lies = () => { const l = typeof daten[key] === 'string' ? daten[key].split(',').map(Number) : []; return l.length === s && l.every((x, i) => Number.isFinite(x) && x > (i ? l[i - 1] : 0)) ? l : null; };
      const alt = lies(), vor = alt && Math.max(.1, Math.round(alt[s - 1] / 100) / 10) === ctx.best() ? alt : null;
      const auswertung = () => { const teil = l => l.map((x, i) => x - (i ? l[i - 1] : 0)), a = teil(zeiten), b = vor && teil(vor), top = Math.max(...a); return h(`<div class="denk-aus"><table class="table"><thead><tr><th>${T('Zahlen', 'Numbers')}</th><th></th><th class="n">${T('Zeit', 'Time')}</th>${b ? `<th class="n">${T('Zur Bestrunde', 'Vs best run')}</th>` : ''}</tr></thead><tbody>${a.map((x, i) => `<tr${x === top ? ' class="max"' : ''}><td>${i * s + 1}–${(i + 1) * s}</td><td class="bk"><i style="width:${(x / top * 100).toFixed(1)}%"></i></td><td class="n">${num(x / 1000, 1)} s</td>${b ? `<td class="n">${x > b[i] ? '+' : '−'}${num(Math.abs(x - b[i]) / 1000, 1)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`); };
      druck(ctx, feld, b => {
        const n = +b.dataset.z, t = performance.now();
        if (n !== z) { if (n === z - 1 || (hilfe && n < z)) return; blitz(b, 'falsch'); CK.fx.nein(b); CK.fx.pop($('[data-z]', ctx.el), 2); kette = 0; ctx.sound('error'); if (t0) set('f', ++fehler); return; }
        if (!t0) { t0 = t; ctx.start(); ctx.frame(() => set('t', num((performance.now() - t0) / 1000, 1))); }
        else if (t - zuletzt > lang) { lang = t - zuletzt; langZahl = n; }
        kette = t - zuletzt < 900 ? kette + 1 : 0; zuletzt = t; z++; if (kette > 1) ctx.sound('combo', Math.min(14, kette)); else ctx.sound('click');
        if (n % s === 0) {
          zeiten.push(Math.round(t - t0)); const d = vor && (zeiten[zeiten.length - 1] - vor[zeiten.length - 1]) / 1000;
          if (vor && z <= max) { uhrText.data = `${num(Math.abs(d), 1)} s ${d <= 0 ? T('voraus', 'ahead') : T('zurück', 'behind')}`; CK.fx.pop(uhrText.parentElement); }
        }
        if (z > max) { const sek = Math.round((t - t0) / 100) / 10; const extra = auswertung(); if (!(CK.cur.play && CK.cur.play.frei) && !(alt && alt[s - 1] <= zeiten[s - 1])) daten[key] = zeiten.join();
          return ctx.finish({ extra, score: Math.max(.1, sek), facts: [[T('Fehler', 'Mistakes'), fehler], [T('Schnitt pro Zahl', 'Average per number'), num((t - t0) / (max - 1) / 1000, 2) + ' s'], [T('Längste Suche', 'Longest search'), `${num(lang / 1000, 1)} s`], [T('Schwerste Zahl', 'Hardest number'), langZahl]] }); }
        set('z', z); if (hilfe) { b.classList.add('weg'); b.setAttribute('aria-disabled', 'true'); } else blitz(b, 'gut');
        if (tausch && max - z > 0) { // zwei noch gesuchte Zahlen tauschen, der Knopf selbst bleibt stehen
          const [p, q] = shuffle([...feld.children].filter(x => +x.dataset.z >= z)).slice(0, 2), a = p.dataset.z, c = q.dataset.z;
          for (const [x, v] of [[p, c], [q, a]]) { x.dataset.z = v; x.firstChild.textContent = v; if (!ctx.reduced && x.animate) x.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); }
        }
      });
      pfeile(ctx, feld, () => s);
    }
  });

  const TINTE = [[T('Rot', 'Red'), 'b1'], [T('Blau', 'Blue'), 'b4'], [T('Grün', 'Green'), 'b3'], [T('Gelb', 'Yellow'), 'b2']];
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
      let text = -1, tinte = -1, seit = 0, richtig = 0, falsch = 0, serie = 0, best = 0, summe = 0, laeuft = false, uhr, t0 = 0, weg = 0, rahmen = false, wort0 = -1, rahmen0 = false, gelesen = 0; const tief = {};
      // Je Fallenart [Antworten, richtige, ms]
      const FALLEN = S === 'schwer' ? [T('Ohne Rahmen: Farbe', 'No frame: colour'), T('Mit Rahmen: Wort', 'Frame: word'), T('Regel gerade gewechselt', 'Rule just changed')] : [T('Farbe stand eben als Wort da', 'Colour was the last word'), T('Alle anderen', 'All others')], stand = FALLEN.map(() => [0, 0, 0]);
      const auswertung = () => h(`<div class="denk-aus"><table class="table"><thead><tr><th>${T('Falle', 'Trap')}</th><th class="n">${T('Richtig', 'Correct')}</th><th class="n">${T('Schnitt', 'Average')}</th></tr></thead><tbody>${stand.map(([n, r, ms], i) => n ? `<tr><td>${FALLEN[i]}</td><td class="n">${r} / ${n}</td><td class="n">${num(ms / n)} ms</td></tr>` : '').join('')}</tbody></table>${falsch ? `<p class="mute">${T(`Auf die Falle reingefallen: ${gelesen} von ${falsch} Fehlern`, `Fell for the trap: ${gelesen} of ${falsch} mistakes`)}</p>` : ''}</div>`);
      const neu = () => {
        let a, b; wort0 = text; rahmen0 = rahmen; do { a = pick(alle); b = pick(alle.filter(i => i !== a)); } while (a === text && b === tinte); text = a; tinte = b; rahmen = S === 'schwer' && rnd(1, 5) < 3;
        const w = h('<span></span>'); w.textContent = F[a][0]; w.style.color = `var(--${F[b][1]})`; wort.replaceChildren(w); wort.classList.toggle('rahmen', rahmen); if (regel) regel.textContent = rahmen ? T('Rahmen: Welches Wort steht da?', 'Frame: which word is it?') : T('Welche Farbe siehst du?', 'Which colour do you see?'); seit = performance.now();
      };
      const nimm = i => {
        if (!laeuft || document.hidden) return; const t = performance.now(); if (t - t0 >= DAUER) return ende(); // Zeit ist um, auch wenn das Bild hinterherhinkt
        const soll = rahmen ? text : tinte, arten = S === 'schwer' ? [+rahmen, ...(wort0 >= 0 && rahmen !== rahmen0 ? [2] : [])] : [tinte === wort0 ? 0 : 1];
        summe += t - seit; const b = antw.children[i]; for (const k of arten) { stand[k][0]++; stand[k][1] += +(i === soll); stand[k][2] += t - seit; }
        b.classList.add('down'); clearTimeout(tief[i]); tief[i] = ctx.after(() => b.classList.remove('down'), 90);
        clearTimeout(uhr); wort.classList.remove('falsch');
        if (i === soll) { richtig++; best = Math.max(best, ++serie); ctx.sound('click'); if (serie % 5 === 0) ctx.sound('combo', serie / 5); }
        else { falsch++; serie = 0; ctx.sound('error'); if (i === (rahmen ? tinte : text)) gelesen++; wort.classList.add('falsch'); uhr = ctx.after(() => wort.classList.remove('falsch'), 220); const r = antw.children[soll]; r.classList.add('war'); ctx.after(() => r.classList.remove('war'), 320); }
        set('p', num(richtig - falsch), true); set('s', serie); neu();
      };
      const ende = () => { if (!laeuft) return; const n = richtig + falsch; laeuft = false; ctx.finish({ extra: n ? auswertung() : null, score: n ? richtig - falsch : null, valid: n > 0, note: n ? '' : T('Du hast nichts beantwortet.', 'You did not answer anything.'), facts: n ? [[T('Genauigkeit', 'Accuracy'), num(richtig / n * 100) + ' %'], [T('Schnitt pro Antwort', 'Average per answer'), num(summe / n) + ' ms'], [T('Längste Serie', 'Longest streak'), best], [T('Richtig / falsch', 'Correct / wrong'), `${richtig} / ${falsch}`]] : [] }); };
      druck(ctx, antw, b => nimm(+b.dataset.i));
      ctx.on(document, 'keydown', e => { const n = ziffer(e); if (n && n <= F.length && !feel.fremd(ctx, e)) nimm(n - 1); });
      // Im verborgenen Tab steht die Uhr, danach kommt ein neues Wort.
      feel.away(ctx, w => { if (!laeuft) return; if (w) weg = performance.now(); else if (weg) { t0 += performance.now() - weg; weg = 0; neu(); } });
      startKnopf(ctx, wort, () => { laeuft = true; neu(); t0 = seit; ctx.frame(() => { if (weg) return; const rest = DAUER - performance.now() + t0; if (rest <= 0) { ende(); return false; } const s = num(rest / 1000, 1); if (T45.textContent !== s) T45.textContent = s; }); });
    }
  });
}
