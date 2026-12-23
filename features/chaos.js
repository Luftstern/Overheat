/* Chaos: fünf Runden, jede mit einer gezogenen Regel (im Code „Karte“), die nur das Aussehen der Bühne verändert (CSS und Überlagerungen ohne eigene Klickfläche).
   Karten, die spiegeln, drehen oder schrumpfen, gibt es nur für Spiele, die keine Zeigerkoordinaten auswerten (Prüfung am Quelltext, g.quelle). Runden laufen mit „frei“ und zählen nie für Rekorde.
   Eigene Daten: CK.S.data.chaos = {best, gespielt, gesehen:{karte:1}, c: null | {runde, karte, spiel, punkte:[], arten:[], tausch, an, ende}}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), RUNDEN = 5;
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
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
    { id: 'spiegel', mal: 1.4, name: T('Gespiegelt', 'Mirrored'), text: T('Links ist rechts.', 'Left is right.'), nur: formbar }, { id: 'kopf', mal: 1.6, name: T('Kopfüber', 'Upside down'), text: T('Die Bühne steht auf dem Kopf.', 'The stage is turned over.'), nur: formbar },
    { id: 'nacht', mal: 1.5, name: T('Lichtkegel', 'Spotlight'), text: T('Du siehst nur, worauf du zeigst.', 'You only see what you point at.'), nur: g => !['reaktion', 'leertaste', 'doppelklick', 'cps'].includes(g.id), an: licht }, { id: 'beben', mal: 1.2, name: T('Vibration', 'Vibration'), text: T('Die ganze Bühne zittert.', 'The whole stage shakes.'), regt: true },
    { id: 'klein', mal: 1.3, name: T('Halbe Größe', 'Half size'), text: T('Alles ist nur noch halb so groß.', 'Everything is half as big.'), nur: formbar }, { id: 'asche', mal: 1.2, name: T('Bildstörung', 'Interference'), text: T('Blöcke fallen quer durchs Bild.', 'Blocks fall across the picture.'), regt: true, an: s => decke(s, 'ch-asche', flug(34, (i, a, b) => `<i style="left:${a}%;--d:${3 + b / 3}s;--w:-${b * .7 + i * .1}s;--g:${18 + b * 5}px;--t:${CK.heat(.08 + (i % 5) * .05)}"></i>`)) },
    { id: 'grau', mal: 1.1, name: T('Ohne Farbe', 'No colour'), text: T('Temperatur siehst du nur noch als Grau.', 'You see temperature as grey only.'), nur: g => !['farbton', 'farbfalle'].includes(g.id) }, { id: 'dampf', mal: 1.3, name: T('Nebel', 'Fog'), text: T('Dichte Schwaden ziehen über die Bühne.', 'Dense banks drift over the stage.'), regt: true, an: s => decke(s, 'ch-dampf', flug(6, (i, a, b) => `<i style="top:${(i * 29) % 78 - 14}%;--d:${8 + b * .6}s;--w:-${i * 2.3}s"></i>`)) },
    { id: 'schaukel', mal: 1.4, name: T('Schräglage', 'Tilt'), text: T('Die Bühne kippt hin und her.', 'The stage tilts back and forth.'), regt: true, nur: formbar }
  ];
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
  const offen = () => { const c = data().c; if (c && c.an) buche({ ok: false, text: T('Abgebrochen', 'Left early') }); };
  const spiel = () => {
    const c = data().c; if (!c || c.ende) return; const g = CK.byId[c.spiel], k = karte(c.karte);
    CK.einsatz(g.id, {
      opts: opts(g), frei: true, zurueck: '#chaos', bar: h(`<div class="f-bar"><strong>${esc(k.name)}</strong><span class="f-ziel">${T('Runde', 'Round')} ${c.punkte.length + 1} ${T('von', 'of')} ${RUNDEN}<b>${T('Punkte', 'Points')} ×${num(k.mal, 1)}</b></span></div>`),
      beiBuehne(stage, ctx) { for (const x of KARTEN) stage.classList.remove('ch-' + x.id); stage.querySelectorAll('.ch-decke').forEach(x => x.remove()); stage.classList.add('ch-' + k.id); if (k.an) { const o = k.an(stage, ctx); if (o && o.remove) ctx.clean(() => o.remove()); else ctx.clean(() => stage.querySelectorAll('.ch-decke').forEach(x => x.remove())); } ctx.clean(() => stage.classList.remove('ch-' + k.id)); },
      start() { const x = data().c; if (x) { x.an = 1; CK.save(); } }, fertig(r) { return `+${num(buche(r))} ${T('Punkte', 'points')}`; },
      abbruch(an) { if (an) { offen(); CK.toast(T('Runde abgebrochen, dafür gibt es 0 Punkte. Der Lauf wartet unter Modi.', 'Round left, that scores 0 points. The chaos run waits under Modes.')); } else CK.toast(T('Chaoslauf angehalten.', 'Chaos run paused.')); }
    });
  };
  // Die Regel zeigt sich an ihrem eigenen Namen: gespiegelt, gekippt, halb verdeckt …
  const bildKarte = k => `<div class="ch-regel ch-r-${k.id}"><b><span>${esc(k.name)}</span></b></div>`;
  CK.pages.chaos = () => {
    offen(); const d = data(), c = d.c;
    if (!c) {
      const el = h(`<section class="page ch-seite"><h1>${T('Chaos', 'Chaos')}</h1><p class="lead">${T('Fünf Runden, fünf Spiele. Vor jedem ziehst du eine Regel, die das Bild stört. Je härter die Regel, desto mehr zählen deine Punkte.', 'Five rounds, five games. Before each one you draw a rule that disturbs the picture. The harder the rule, the more your points count.')}</p><div class="acts ch-start"><button class="btn go big">${T('Erste Regel ziehen', 'Draw the first rule')}</button><span class="mute">${d.best ? T(`Dein bester Lauf: ${num(d.best)} Punkte. `, `Your best run: ${num(d.best)} points. `) : ''}${T('Zählt nicht für Rekorde und Rangliste.', 'Does not count for records or leaderboards.')}</span></div>
        <ul class="ch-alle">${KARTEN.map(k => `<li${d.gesehen[k.id] ? ' class="da"' : ''}><b>${esc(k.name)}</b><span>${esc(k.text)}</span><em>×${num(k.mal, 1)}</em></li>`).join('')}</ul></section>`);
      el.querySelector('button').onclick = starte; return el;
    }
    CK.haltSeite('chaos'); const summe = c.punkte.reduce((a, b) => a + b, 0), l = c.letzt && karte(c.letzt.karte) ? c.letzt : null, spur = `<ol class="ch-spur">${Array.from({ length: RUNDEN }, (_, i) => { const k = karte(c.arten[i]), v = k ? c.punkte[i] / 2000 : 0; return `<li class="${k ? 'da' : i === c.punkte.length ? 'jetzt' : ''}"><i${k ? ` style="background:${CK.heat(.12 + v * .85)}"` : ''}></i><b>${k ? num(c.punkte[i]) : i + 1}</b><span>${k ? esc(k.name) : ''}</span></li>`; }).join('')}</ol>`;
    if (c.ende) {
      const el = h(`<section class="page ch-seite ch-fertig"><h1>${c.rekord ? T('Dein bester Lauf', 'Your best run') : T('Alle fünf Runden gespielt', 'All five rounds played')}</h1><div class="huge ch-summe">${num(summe)}</div><p class="mute">${T('Punkte', 'points')}, +${num(c.xp || 0)} ${HEAT}. ${T(`Bester Lauf: ${num(d.best)}.`, `Best run: ${num(d.best)}.`)}</p>${spur}<div class="acts"><button class="btn go">${T('Neuer Lauf', 'New run')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
      el.querySelector('button').onclick = starte; if (!c.gefeiert) { c.gefeiert = 1; CK.save(); fx('count', el.querySelector('.ch-summe'), 0, summe, 900); setTimeout(() => { if (el.isConnected) fx('erupt', .7); }, 800); } return el;
    }
    const k = karte(c.karte), g = CK.byId[c.spiel], neu = c.neu && !CK.calm();
    const el = h(`<section class="page ch-seite ohne-kopf"><p class="mute ch-letzt">${l ? `+${num(l.p)} ${T('Punkte', 'points')}: ${esc(CK.byId[l.spiel] ? CK.byId[l.spiel].name : '')}, ${esc(karte(l.karte).name)}, ${esc(l.text || '')}` : T(`Runde 1 von ${RUNDEN}`, `Round 1 of ${RUNDEN}`)}</p><h1 class="ch-zug">${bildKarte(k)}</h1><p class="ch-text">${esc(k.text)} <span class="mute">${T('Punkte', 'Points')} ×${num(k.mal, 1)}</span></p>
      <div class="p-spiel ch-was"><b>${esc(g.name)}</b><span>${esc(g.how)}</span></div><div class="acts ch-knoepfe"><button class="btn go big" data-los>${T('Los', 'Go')}</button>${c.tausch ? `<button class="btn" data-tausch>${T('Andere Regel (einmal)', 'Another rule (once)')}</button>` : ''}<button class="btn ghost" data-weg>${T('Lauf beenden', 'End run')}</button></div>${spur}</section>`);
    const los = el.querySelector('[data-los]'), knoepfe = [...el.querySelectorAll('.ch-knoepfe button')]; if (c.neu) { c.neu = 0; CK.save(); if (neu) { CK.sound('go'); el.classList.add('neu'); } }
    knoepfe.forEach(b => { b.disabled = true; }); setTimeout(() => { knoepfe.forEach(b => { b.disabled = false; }); if (el.isConnected && !document.querySelector('.modal')) los.focus({ preventScroll: true }); }, 450);
    los.onclick = spiel; const t = el.querySelector('[data-tausch]'); if (t) t.onclick = () => { c.tausch = 0; zieh(c); CK.save(); CK.route(); }; el.querySelector('[data-weg]').onclick = () => { data().c = null; CK.save(); CK.route(); }; return el;
  };
  P.add('ch1', 'X', T('Bildstörung', 'Interference'), T('Beende einen Lauf im Chaos', 'Finish a Chaos run'), () => [data().gespielt, 1]);
  P.add('ch5k', '5k', T('Klares Bild', 'Clear Picture'), T('Hol 5.000 Punkte in einem Lauf im Chaos', 'Score 5,000 points in one Chaos run'), () => [data().best, 5000]);
  P.add('challe', '9', T('Alle Regeln', 'All Rules'), T('Spiel im Chaos jede Regel einmal', 'Play every Chaos rule once'), () => [KARTEN.filter(k => data().gesehen[k.id]).length, KARTEN.length]);
  CK.chaos = { KARTEN, data, pool, starte, spiel, buche, bildKarte, karte };

  CK.css(`
.ch-decke{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:7}
.stage.ch-spiegel>.root{scale:-1 1}.stage.ch-kopf>.root{rotate:180deg}.stage.ch-klein>.root{scale:.55}.stage.ch-grau>.root{filter:grayscale(1)}
.stage.ch-beben>.root{animation:ch-beben .42s linear infinite}@keyframes ch-beben{0%,100%{translate:0 0}14%{translate:-6px 3px}28%{translate:5px -4px}42%{translate:-4px -3px}57%{translate:6px 4px}71%{translate:-3px 5px}85%{translate:4px -2px}}
.stage.ch-schaukel>.root{animation:ch-schaukel 3.4s ease-in-out infinite;scale:.86}@keyframes ch-schaukel{0%,100%{rotate:-6deg}50%{rotate:6deg}}
.ch-dunkel>i{position:absolute;left:-2000px;top:-2000px;width:4000px;height:4000px;will-change:transform;background:radial-gradient(circle at center,transparent 95px,color-mix(in srgb,var(--bg),transparent 26%) 150px,color-mix(in srgb,var(--bg),transparent 2%) 205px)}
.ch-decke.ch-asche>i{position:absolute;top:-12%;width:calc(var(--g)*2.2);height:calc(var(--g)*.7);background:var(--t);animation:ch-asche var(--d) var(--w) linear infinite}@keyframes ch-asche{to{transform:translate(-260px,900px)}}
.ch-decke.ch-dampf>i{position:absolute;left:-60%;width:min(60%,620px);aspect-ratio:1.7;background:radial-gradient(closest-side,var(--c2) 42%,color-mix(in srgb,var(--c2),transparent 40%) 66%,transparent);animation:ch-dampf var(--d) var(--w) linear infinite}@keyframes ch-dampf{to{transform:translateX(330%)}}
.ch-start{margin:26px 0 44px;gap:12px 20px}.ch-alle{list-style:none;margin:0;padding:0;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(28px,6vw,96px)}.ch-alle li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) auto;gap:4px 18px;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--line);color:var(--mute)}.ch-alle b{color:var(--ink);font-size:17px}.ch-alle span{font-size:15px}.ch-alle em{font-style:normal;font-variant-numeric:tabular-nums}.ch-alle .da em{color:var(--acc)}
.ch-letzt{margin-top:clamp(18px,4vh,40px)}.ch-zug{margin:clamp(14px,4vh,44px) 0 18px!important;font-size:clamp(44px,10.5vw,158px);line-height:1;letter-spacing:-.05em}.ch-regel{position:relative;overflow:hidden;padding:.04em 0 .16em}.ch-regel b{font-weight:inherit;display:block;white-space:nowrap}.ch-regel span{display:inline-block;transform-origin:50% 50%}.ch-seite.neu .ch-regel{animation:ch-neu .34s steps(5)}@keyframes ch-neu{0%{transform:translateX(-5%) skewX(-24deg);opacity:0}40%{transform:translateX(3%) skewX(14deg);opacity:1}}
.ch-r-spiegel span{scale:-1 1}.ch-r-kopf span{rotate:180deg}.ch-r-klein span{scale:.5;transform-origin:0 100%!important;scale:.5}.ch-r-grau span{color:var(--mute)}.ch-r-schaukel{padding-block:.16em .3em}.ch-r-schaukel span{rotate:-4deg;transform-origin:0 100%}
.ch-r-beben span{animation:ch-beben .42s linear infinite;text-shadow:.04em -.03em 0 color-mix(in srgb,var(--mute),transparent 45%),-.05em .03em 0 color-mix(in srgb,var(--mute),transparent 65%)}
.ch-r-nacht b,.ch-r-dampf b{color:transparent;background:radial-gradient(circle at 34% 48%,var(--ink) 1.1em,var(--c3) 1.9em) 0 0/100% 100%;-webkit-background-clip:text;background-clip:text}.ch-r-dampf b{background-image:linear-gradient(100deg,var(--ink) 10%,var(--c3) 32%,var(--ink) 56%,var(--c3) 80%)}
.ch-r-asche b{color:transparent;background:repeating-linear-gradient(0deg,var(--ink) 0 .17em,transparent .17em .23em),linear-gradient(90deg,var(--c2),var(--c2));-webkit-background-clip:text;background-clip:text}
.ch-text{font-size:19px}.ch-was{margin:26px 0 24px}.ch-spur{list-style:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;margin:clamp(30px,6vh,60px) 0 0;padding:0;font-variant-numeric:tabular-nums}.ch-spur li{display:grid;gap:3px;align-content:start;color:var(--mute);font-size:14px}.ch-spur i{height:12px;background:var(--c3);margin-bottom:6px}.ch-spur .jetzt i{background:none;box-shadow:inset 0 0 0 1px var(--ink)}.ch-spur .jetzt b,.ch-spur .da b{color:var(--ink);font-size:17px}.ch-spur span{overflow-wrap:anywhere}.ch-fertig .ch-spur{margin:34px 0}.ch-fertig .ch-summe{margin:18px 0 10px}
@media(max-width:760px){.ch-alle{grid-template-columns:minmax(0,1fr)}}@media(max-width:480px){.ch-zug{font-size:14.4vw}.ch-alle li{grid-template-columns:minmax(0,1fr) auto}.ch-alle span{grid-row:2}.ch-spur span{display:none}}`);
}
