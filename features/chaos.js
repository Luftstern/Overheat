/* Chaos: fünf Runden, jede mit einer gezogenen Regel (im Code „Karte“), die nur das Aussehen der Bühne verändert (CSS und Überlagerungen ohne eigene Klickfläche).
   Karten, die spiegeln, drehen oder schrumpfen, gibt es nur für Spiele, die keine Zeigerkoordinaten auswerten (Prüfung am Quelltext, g.quelle). Runden laufen mit „frei“ und zählen nie für Rekorde.
   Eigene Daten: CK.S.data.chaos = {best, gespielt, gesehen:{karte:1}, c: null | {runde, karte, spiel, punkte:[], arten:[], tausch, an, ende}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), RUNDEN = 5;
  const DOM = ['tipptest', 'alphabet', 'leertaste', 'doppelklick', 'schulte', 'farbfalle', 'turm', 'torwache', 'rechnen', 'geysir', 'farbton'];
  const formbar = g => DOM.includes(g.id) && !/client[XY]|offset[XY]|page[XY]/.test(String(g.quelle || ''));
  const decke = (stage, cls, html = '') => { const o = h(`<div class="ch-decke ${cls}" aria-hidden="true">${html}</div>`); stage.append(o); return o; };
  const flug = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i * 61.8) % 100, (i * 37.7) % 10)).join('');
  // Lichtkegel: folgt Maus oder Finger; liegt der Zeiger still (Tippspiele), wandert er von selbst.
  const licht = (stage, ctx) => {
    const o = decke(stage, 'ch-dunkel', '<i></i>'), k = o.firstElementChild; let x = stage.clientWidth / 2, y = stage.clientHeight / 2, zx = x, zy = y, ruhe = 9e3, t = 0;
    const zu = e => { const r = stage.getBoundingClientRect(); zx = e.clientX - r.left; zy = e.clientY - r.top; ruhe = 0; }; ctx.on(document, 'pointermove', zu); ctx.on(document, 'pointerdown', zu);
    ctx.frame(dt => { ruhe += dt; t += dt / 1000; if (ruhe > 2200) { zx = stage.clientWidth * (.5 + .34 * Math.sin(t * .9)); zy = stage.clientHeight * (.5 + .26 * Math.sin(t * 1.37)); } const f = 1 - Math.pow(.002, dt / 1000 * (ruhe > 2200 ? .35 : 2)); x += (zx - x) * f; y += (zy - y) * f; k.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  };
  const KARTEN = [
    { id: 'spiegel', mal: 1.4, name: T('Gespiegelt', 'Mirrored'), text: T('Links ist rechts.', 'Left is right.'), nur: formbar }, { id: 'kopf', mal: 1.6, name: T('Kopfüber', 'Upside down'), text: T('Das Spiel steht auf dem Kopf.', 'The game is turned over.'), nur: formbar },
    { id: 'nacht', mal: 1.5, name: T('Lichtkegel', 'Spotlight'), text: T('Du siehst nur, worauf du zeigst.', 'You only see what you point at.'), nur: g => !['reaktion', 'leertaste', 'doppelklick', 'cps'].includes(g.id), an: licht }, { id: 'beben', mal: 1.2, name: T('Vibration', 'Vibration'), text: T('Das ganze Spiel zittert.', 'The whole game shakes.'), regt: true },
    { id: 'klein', mal: 1.3, name: T('Halbe Größe', 'Half size'), text: T('Alles ist nur noch halb so groß.', 'Everything is half as big.'), nur: formbar }, { id: 'asche', mal: 1.2, name: T('Bildstörung', 'Interference'), text: T('Blöcke fallen quer durchs Spiel.', 'Blocks fall across the game.'), regt: true, an: s => decke(s, 'ch-asche', flug(34, (i, a, b) => `<i style="left:${a}%;--d:${3 + b / 3}s;--w:-${b * .7 + i * .1}s;--g:${18 + b * 5}px"></i>`)) },
    { id: 'grau', mal: 1.1, name: T('Ohne Farbe', 'No colour'), text: T('Alles ist nur noch grau.', 'Everything is grey.'), nur: g => !['farbton', 'farbfalle'].includes(g.id) }, { id: 'dampf', mal: 1.3, name: T('Nebel', 'Fog'), text: T('Große Flächen ziehen über das Spiel.', 'Large patches drift over the game.'), regt: true, an: s => decke(s, 'ch-dampf', flug(6, (i, a, b) => `<i style="top:${(i * 29) % 78 - 14}%;--d:${8 + b * .6}s;--w:-${i * 2.3}s"></i>`)) },
    { id: 'schaukel', mal: 1.4, name: T('Schräglage', 'Tilt'), text: T('Das Spiel kippt hin und her.', 'The game tilts back and forth.'), regt: true, nur: formbar }
  ];
  // Kleine Probe: dieselbe Störung auf einem Schild, damit man sieht, was kommt
  const probe = k => { const e = h(`<div class="ch-probe ch-${k.id}" aria-hidden="true"><div class="root"><b>Overheat</b><span><i></i><i></i><i></i></span></div></div>`); if (k.id === 'nacht') decke(e, 'ch-dunkel', '<i></i>'); else if (k.an) k.an(e); return e; };
  const karte = id => KARTEN.find(k => k.id === id), pool = k => CK.quickGames().filter(g => !k.nur || k.nur(g)), erlaubt = () => KARTEN.filter(k => !(k.regt && CK.calm()) && pool(k).length);
  const data = () => { const d = P.store('chaos'); for (const k of ['best', 'gespielt']) if (!(Number.isFinite(d[k]) && d[k] > 0)) d[k] = 0; if (!isObj(d.gesehen)) d.gesehen = {}; const c = d.c; if (c && !(isObj(c) && karte(c.karte) && CK.byId[c.spiel] && CK.byId[c.spiel].par && Array.isArray(c.punkte) && c.punkte.length <= RUNDEN && c.punkte.every(Number.isFinite) && Array.isArray(c.arten))) d.c = null; return d; };
  const zufall = l => l[Math.floor(Math.random() * l.length)];
  const zieh = c => { const l = erlaubt(), k = zufall(l.filter(x => !c.arten.includes(x.id) && x.id !== c.karte)) || zufall(l), g = pool(k), alt = c.spiele || []; c.karte = k.id; c.spiel = (zufall(g.filter(x => !alt.includes(x.id))) || zufall(g)).id; c.neu = 1; };
  const starte = () => { const d = data(); d.c = { karte: '', spiel: '', punkte: [], arten: [], spiele: [], tausch: 1, an: 0, ende: 0 }; zieh(d.c); CK.save(); CK.go('chaos'); };
  const opts = g => { const o = CK.fixedOpts(g); if (g.id === 'tipptest') Object.assign(o, { modus: 'zeit', zeit: '15' }); for (const d of g.opts || []) { const w = d.values.find(v => String(v[0]) === String(o[d.id])); o[d.id] = w ? w[0] : d.def; } return o; };
  const buche = (r) => { // eine Runde eintragen, genau einmal
    const d = data(), c = d.c; if (!c || c.ende) return 0; const k = karte(c.karte), p = r.ok ? Math.round(1000 * Math.min(1.5, r.q) * k.mal) : 0; c.an = 0; c.punkte.push(p); c.arten.push(c.karte); c.spiele = [...(c.spiele || []), c.spiel]; c.letzt = { karte: c.karte, spiel: c.spiel, text: r.text, p }; d.gesehen[k.id] = 1;
    if (c.punkte.length >= RUNDEN) { c.ende = 1; const s = c.punkte.reduce((a, b) => a + b, 0); c.rekord = d.best > 0 && s > d.best ? 1 : 0; d.best = Math.max(d.best, s); d.gespielt++; c.xp = 25 + Math.min(100, Math.round(s / 60)); CK.S.days[CK.day()] = (CK.S.days[CK.day()] || 0) + 1; CK.addXp(c.xp); CK.header(); } else zieh(c);
    CK.checkAch(); CK.save(); return p;
  };
  const offen = () => { if (CK.abgleich) return; const c = data().c; if (c && c.an) buche({ ok: false, text: T('Abgebrochen', 'Left early') }); };
  const spiel = () => {
    const c = data().c; if (!c || c.ende) return; const g = CK.byId[c.spiel], k = karte(c.karte);
    CK.einsatz(g.id, {
      opts: opts(g), frei: true, zurueck: '#chaos', bar: h(`<div class="f-bar"><strong>${esc(k.name)}</strong><span class="f-ziel">${T('Runde', 'Round')} ${c.punkte.length + 1} ${T('von', 'of')} ${RUNDEN}<b>${T('Punkte', 'Points')} ×${num(k.mal, 1)}</b></span></div>`),
      beiBuehne(stage, ctx) { for (const x of KARTEN) stage.classList.remove('ch-' + x.id); stage.querySelectorAll('.ch-decke').forEach(x => x.remove()); stage.classList.add('ch-' + k.id); if (k.an) { const o = k.an(stage, ctx); if (o && o.remove) ctx.clean(() => o.remove()); else ctx.clean(() => stage.querySelectorAll('.ch-decke').forEach(x => x.remove())); } ctx.clean(() => stage.classList.remove('ch-' + k.id)); },
      start() { const x = data().c; if (x) { x.an = 1; CK.save(); } }, fertig(r) { return `+${num(buche(r))} ${T('Punkte', 'points')}`; },
      abbruch(an) { if (an) { offen(); CK.toast(T('Runde abgebrochen, dafür gibt es 0 Punkte. Der Lauf wartet unter Modi.', 'Round left, that scores 0 points. The chaos run waits under Modes.')); } else CK.toast(T('Chaoslauf angehalten.', 'Chaos run paused.')); }
    });
  };
  CK.pages.chaos = () => {
    offen(); const d = data(), c = d.c;
    if (!c) {
      const el = h(`<section class="page ch-seite"><h1>${T('Chaos', 'Chaos')}</h1><p class="mute">${T('Fünf Runden, fünf Spiele. Vor jedem wird eine Regel gezogen, die das Spiel stört. Je schwerer die Regel, desto mehr zählen deine Punkte. Der Lauf zählt nicht für Rekorde und Rangliste.', 'Five rounds, five games. Before each one a rule is drawn that disturbs the game. The harder the rule, the more your points count. The run does not count for records or leaderboards.')}</p><div class="acts ch-start"><button class="btn go big">${T('Lauf starten', 'Start run')}</button>${d.best ? `<span class="mute">${T(`Dein bester Lauf: ${num(d.best)} Punkte`, `Your best run: ${num(d.best)} points`)}</span>` : ''}</div><h2>${T('Neun Regeln', 'Nine rules')}</h2>
        <table class="table ch-alle"><thead><tr><th>${T('Regel', 'Rule')}</th><th>${T('Was passiert', 'What happens')}</th><th class="ch-da">${T('Dein Stand', 'Your progress')}</th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${KARTEN.map(k => `<tr><td>${esc(k.name)}</td><td>${esc(k.text)}</td><td class="ch-da">${d.gesehen[k.id] ? T('gespielt', 'played') : '–'}</td><td class="n">×${num(k.mal, 1)}</td></tr>`).join('')}</tbody></table></section>`);
      el.querySelector('button').onclick = starte; return el;
    }
    CK.haltSeite('chaos'); const summe = c.punkte.reduce((a, b) => a + b, 0), fehlt = d.best - summe, l = c.letzt && karte(c.letzt.karte) ? c.letzt : null, spur = `<table class="table ch-spur"><thead><tr><th>${T('Runde', 'Round')}</th><th>${T('Regel', 'Rule')}</th><th>${T('Spiel', 'Game')}</th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${Array.from({ length: RUNDEN }, (_, i) => { const r = karte(c.arten[i]), jetzt = !c.ende && i === c.punkte.length, g = CK.byId[r ? (c.spiele || [])[i] : c.spiel], nun = jetzt && karte(c.karte); return `<tr class="${r ? 'da' : jetzt ? 'jetzt' : ''}"><td>${i + 1}</td><td>${r || nun ? esc((r || nun).name) : '–'}</td><td>${(r || nun) && g ? esc(g.name) : '–'}</td><td class="n">${r ? num(c.punkte[i]) : jetzt ? T('jetzt', 'now') : '–'}</td></tr>`; }).join('')}</tbody></table>`;
    if (c.ende) {
      const el = h(`<section class="page ch-seite ch-fertig"><h1>${c.rekord ? T('Dein bester Lauf', 'Your best run') : T('Alle fünf Runden gespielt', 'All five rounds played')}</h1>${CK.modusWert(num(summe), T('Punkte', 'points'))}<p class="mute">${c.rekord ? '' : `${T(`Bester Lauf: ${num(d.best)} Punkte`, `Best run: ${num(d.best)} points`)}, `}+${num(c.xp || 0)} ${HEAT}</p>${spur}<div class="acts"><button class="btn go">${T('Neuer Lauf', 'New run')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
      el.querySelector('button').onclick = starte; if (!c.gezeigt) { c.gezeigt = 1; CK.save(); requestAnimationFrame(() => { CK.nacheinander(el.querySelectorAll('.ch-spur tbody tr'), 160); CK.fx.count(el.querySelector('.f-wert .zahl'), 0, summe, 900); CK.sound(c.rekord ? 'rekord' : 'win'); }); } return el;
    }
    const k = karte(c.karte), g = CK.byId[c.spiel];
    const el = h(`<section class="page ch-seite ch-lauf"><p class="mute ch-letzt">${T(`Runde ${c.punkte.length + 1} von ${RUNDEN}`, `Round ${c.punkte.length + 1} of ${RUNDEN}`)}${l ? T(`. Zuletzt ${esc(l.text || '')}, +${num(l.p)} Punkte`, `. Last round ${esc(l.text || '')}, +${num(l.p)} points`) : ''}</p><div class="ch-karte"><div><h1>${esc(k.name)}</h1><p class="ch-text">${esc(k.text)}</p><p class="ch-mal"><b class="zahl klein">×${num(k.mal, 1)}</b> ${T('auf deine Punkte', 'on your points')}</p></div></div>
      ${CK.spielVor(g)}<div class="acts ch-knoepfe"><button class="btn go big" data-los>${T('Los', 'Go')}</button>${c.tausch ? `<button class="btn" data-tausch>${T('Andere Regel (einmal)', 'Another rule (once)')}</button>` : ''}<button class="btn ghost" data-weg>${T('Lauf beenden', 'End run')}</button></div>${spur}${c.punkte.length ? `<p class="ch-summe"><b>${T(`${num(summe)} Punkte`, `${num(summe)} points`)}</b>${!d.best ? '' : fehlt >= 0 ? T(`, noch ${num(fehlt + 1)} bis zu deinem neuen Rekord`, `, ${num(fehlt + 1)} more for a new record`) : T(', schon jetzt dein bester Lauf', ', already your best run')}</p>` : ''}</section>`);
    const los = el.querySelector('[data-los]'), knoepfe = [...el.querySelectorAll('.ch-knoepfe button')], neu = !!c.neu; let sperre = 450; el.querySelector('.ch-karte').append(probe(k)); if (neu) { c.neu = 0; CK.save(); }
    if (neu && !CK.calm()) { // Ziehen: die Regeln laufen durch, werden langsamer und bleiben auf der gezogenen stehen
      const kopf = el.querySelector('h1'), rest = el.querySelectorAll('.ch-text,.ch-mal,.ch-probe,.f-next'), folge = [...Array.from({ length: 8 }, (_, i) => KARTEN[(KARTEN.indexOf(k) + i + 1) % KARTEN.length]), k]; let zeit = 0; sperre = 1000; el.classList.add('zieht');
      folge.forEach((x, i) => { setTimeout(() => { if (!el.isConnected) return; kopf.textContent = x.name; if (x !== k) return CK.sound('tick'); el.classList.remove('zieht'); CK.sound('go'); CK.fx.pop(kopf); CK.fx.rein(rest, 70); }, zeit); zeit += 45 + i * 13; });
    }
    knoepfe.forEach(b => { b.disabled = true; }); setTimeout(() => { knoepfe.forEach(b => { b.disabled = false; }); if (el.isConnected && !document.querySelector('.modal')) los.focus({ preventScroll: true }); }, sperre);
    los.onclick = spiel; const t = el.querySelector('[data-tausch]'); if (t) t.onclick = () => { c.tausch = 0; zieh(c); CK.save(); CK.route(); }; el.querySelector('[data-weg]').onclick = () => { data().c = null; CK.save(); CK.route(); }; return el;
  };
  P.add('ch1', 'X', T('Bildstörung', 'Interference'), T('Beende einen Lauf im Chaos', 'Finish a Chaos run'), () => [data().gespielt, 1]);
  P.add('ch5k', '5k', T('Klares Bild', 'Clear Picture'), T('Hol 5.000 Punkte in einem Lauf im Chaos', 'Score 5,000 points in one Chaos run'), () => [data().best, 5000]);
  P.add('challe', '9', T('Alle Regeln', 'All Rules'), T('Spiel im Chaos jede Regel einmal', 'Play every Chaos rule once'), () => [KARTEN.filter(k => data().gesehen[k.id]).length, KARTEN.length]);
  CK.chaos = { KARTEN, data, pool, starte, spiel, buche, karte };

  CK.css(`
.ch-decke{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:7}
:is(.stage,.ch-probe).ch-spiegel>.root{scale:-1 1}:is(.stage,.ch-probe).ch-kopf>.root{rotate:180deg}:is(.stage,.ch-probe).ch-klein>.root{scale:.55}:is(.stage,.ch-probe).ch-grau>.root{filter:grayscale(1)}
:is(.stage,.ch-probe).ch-beben>.root{animation:ch-beben .42s linear infinite}@keyframes ch-beben{0%,100%{translate:0 0}14%{translate:-6px 3px}28%{translate:5px -4px}42%{translate:-4px -3px}57%{translate:6px 4px}71%{translate:-3px 5px}85%{translate:4px -2px}}
:is(.stage,.ch-probe).ch-schaukel>.root{animation:ch-schaukel 3.4s ease-in-out infinite;scale:.86}@keyframes ch-schaukel{0%,100%{rotate:-6deg}50%{rotate:6deg}}
.ch-dunkel>i{position:absolute;left:-2000px;top:-2000px;width:4000px;height:4000px;will-change:transform;border:1865px solid color-mix(in srgb,var(--bg),transparent 3%);border-radius:50%}
.ch-decke.ch-asche>i{position:absolute;top:-12%;width:calc(var(--g)*2.2);height:calc(var(--g)*.7);background:var(--line);animation:ch-asche var(--d) var(--w) linear infinite}@keyframes ch-asche{to{transform:translate(-260px,900px)}}
.ch-decke.ch-dampf>i{position:absolute;left:-60%;width:min(42%,440px);aspect-ratio:1.7;border-radius:50%;background:var(--line);animation:ch-dampf var(--d) var(--w) linear infinite}@keyframes ch-dampf{to{transform:translateX(420%)}}
.ch-karte{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:16px 32px;align-items:center}.ch-mal{margin-top:10px;color:var(--mute)}.ch-mal .zahl{color:var(--acc);margin-right:4px}.zieht :is(.ch-text,.ch-mal,.ch-probe,.f-next,.jetzt td:not(:first-child)){visibility:hidden}.zieht h1{color:var(--mute)}.ch-summe{margin-top:14px;color:var(--mute)}.ch-summe b{color:var(--ink)}
.ch-probe{position:relative;height:132px;overflow:hidden;border-radius:var(--r2);background:var(--feld)}.ch-probe>.root{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px}.ch-probe b{font-size:24px;line-height:1}.ch-probe span{display:flex;gap:8px}.ch-probe span i{width:22px;height:22px;border-radius:var(--r1);background:var(--mute)}.ch-probe span i:first-child{background:var(--acc)}
.ch-probe.ch-beben>.root{animation-iteration-count:5}.ch-probe .ch-dunkel>i{left:-1870px;top:-1934px;border-width:1950px;animation:ch-licht 3s ease-in-out infinite alternate}@keyframes ch-licht{to{transform:translateX(100px)}}
.ch-seite>p{max-width:76ch}.ch-start{margin-top:20px;gap:10px 18px}.ch-alle td:nth-child(2),.ch-alle .ch-da{color:var(--mute)}.ch-alle td:first-child{width:22%}
.ch-lauf{max-width:760px}.page.ch-lauf h1{margin-top:4px}.ch-letzt{margin-top:26px}.ch-lauf .f-next{margin:22px 0 24px}.ch-spur{margin-top:36px}.ch-spur td{color:var(--mute)}.ch-spur td:first-child{width:72px}.ch-spur :is(.da,.jetzt) td{color:var(--ink)}.ch-spur .jetzt .n{color:var(--acc)}
.ch-fertig{max-width:760px}.ch-fertig .f-wert{margin-top:18px}.ch-fertig .ch-spur{margin:24px 0}
@media(max-width:560px){.table .ch-da{display:none}.ch-spur :is(td,th){padding-right:10px}.ch-karte{grid-template-columns:minmax(0,1fr)}.ch-probe{height:110px}}
`);
}
