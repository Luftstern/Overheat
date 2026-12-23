/* Runde (Kennung party): 2 bis 4 Leute an einem Gerät. Jede Runde ist ein Spiel mit gleicher Aufgabe für alle (Startwert), die Reihenfolge wandert.
   Punkte je Runde: 1 fürs Ergebnis und 1 für jeden, den man schlägt; die letzte Runde zählt doppelt. Nichts davon geht in Rekorde.
   Eigene Daten: CK.S.data.party = {namen:[..], gespielt, p: null | {namen, spiele:[ids], saat:[..], rund, werte:[[wert|null je Spieler]], zeig}}, wert = {ok, score, text}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const name = (s, i) => [...String(s || '').replace(/[\p{C}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 12).join('') || T(`Spieler ${i + 1}`, `Player ${i + 1}`);
  const data = () => {
    const d = P.store('party'); if (!Array.isArray(d.namen)) d.namen = []; d.namen = d.namen.slice(0, 4).map(x => typeof x === 'string' ? x : ''); if (!(d.gespielt > 0)) d.gespielt = 0; const p = d.p;
    if (p && !(isObj(p) && Array.isArray(p.namen) && p.namen.length > 1 && p.namen.length < 5 && p.namen.every(x => typeof x === 'string') && Array.isArray(p.spiele) && p.spiele.length && p.spiele.every(i => CK.byId[i] && CK.byId[i].par) && Array.isArray(p.saat) && Array.isArray(p.werte) && p.werte.length === p.spiele.length && p.werte.every(w => Array.isArray(w) && w.length === p.namen.length && w.every(x => x === null || isObj(x))) && p.rund >= 0 && p.rund < p.spiele.length)) d.p = null;
    return d;
  };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const opts = g => { const o = CK.fixedOpts(g); if (g.id === 'tipptest') Object.assign(o, { modus: 'zeit', zeit: '15' }); for (const d of g.opts || []) { const w = d.values.find(v => String(v[0]) === String(o[d.id])); o[d.id] = w ? w[0] : d.def; } return o; };
  const dran = (p, r = p.rund) => { for (let i = 0; i < p.namen.length; i++) { const s = (r + i) % p.namen.length; if (p.werte[r][s] === null) return s; } return -1; };
  const besser = (g, a, b) => a.ok && (!b.ok || CK.better(g, a.score, b.score));
  const punkte = (p, r) => p.werte[r].map(a => a && a.ok ? (1 + p.werte[r].filter(b => b && besser(CK.byId[p.spiele[r]], a, b)).length) * (r === p.spiele.length - 1 ? 2 : 1) : 0);
  const stand = (p, bis) => p.namen.map((_, s) => { let n = 0; for (let r = 0; r < bis; r++) n += punkte(p, r)[s]; return n; });
  const starte = (namen, runden, zone) => { const l = mix(CK.quickGames(zone || undefined)), spiele = []; while (spiele.length < runden) spiele.push(l[spiele.length % l.length].id); const d = data(); d.namen = namen; d.p = { namen: namen.map(name), spiele, saat: spiele.map(() => CK.saat()), rund: 0, werte: spiele.map(() => namen.map(() => null)), zeig: 'uebergabe' }; CK.save(); CK.go('party'); };
  const spiel = () => {
    const p = data().p, s = p ? dran(p) : -1; if (s < 0) return; const g = CK.byId[p.spiele[p.rund]], fuehrt = p.werte[p.rund].filter(x => x && x.ok).sort((a, b) => besser(g, a, b) ? -1 : 1)[0];
    CK.einsatz(g.id, {
      opts: opts(g), seed: p.saat[p.rund], frei: true, zurueck: '#party', bar: h(`<div class="f-bar"><strong>${esc(p.namen[s])}</strong><span class="f-ziel">${T('Spiel', 'Game')} ${p.rund + 1} ${T('von', 'of')} ${p.spiele.length}<b>${fuehrt ? `${T('Zu schlagen', 'To beat')}: ${esc(fuehrt.text)}` : T('Du legst vor', 'You go first')}</b></span></div>`),
      fertig(r) { const q = data().p; if (!q) return ''; q.werte[q.rund][s] = { ok: r.ok, score: r.ok ? r.score : 0, text: r.text }; if (dran(q) < 0) q.zeig = 'runde'; CK.save(); return !fuehrt ? T(`${p.namen[s]} legt vor`, `${p.namen[s]} sets the mark`) : besser(g, r, fuehrt) ? T(`${p.namen[s]} geht in Führung`, `${p.namen[s]} takes the lead`) : p.namen[s]; },
      abbruch() { CK.toast(T('Runde angehalten. Weiter geht es unter Modi.', 'Party paused. Continue under Modes.')); }
    });
  };
  const reihe = st => st.map((_, s) => s).sort((a, b) => st[b] - st[a]), platz = (st, s) => 1 + st.filter(x => x > st[s]).length;
  // Rangfolge als Tabelle: Platz, Name, Balken, Punkte
  const tafel = (p, st, cls = '') => { const max = Math.max(1, ...st); return `<table class="table p-stand ${cls}"><thead><tr><th>${T('Platz', 'Rank')}</th><th>${T('Name', 'Name')}</th><th></th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${reihe(st).map(s => `<tr class="pl${platz(st, s)}"><td>${platz(st, s)}</td><td>${esc(p.namen[s])}</td><td><div class="bar"><i style="width:${(st[s] / max * 100).toFixed(0)}%"></i></div></td><td class="n">${num(st[s])}</td></tr>`).join('')}</tbody></table>`; };
  const ende = () => { const d = data(); d.p = null; CK.save(); CK.route(); };

  const uebergabe = p => {
    const s = dran(p), g = CK.byId[p.spiele[p.rund]], finale = p.rund === p.spiele.length - 1, da = p.werte[p.rund].map((w, i) => w && `${esc(p.namen[i])}: ${esc(w.text)}`).filter(Boolean);
    const el = h(`<section class="page p-seite"><div class="p-dran"><h1>${T(`${esc(p.namen[s])} ist dran`, `${esc(p.namen[s])}, you are up`)}</h1><p class="mute">${T(`Spiel ${p.rund + 1} von ${p.spiele.length}`, `Game ${p.rund + 1} of ${p.spiele.length}`)}${finale ? T(', zählt doppelt', ', counts double') : ''}</p>${CK.spielVor(g, { extra: da.length ? `<p class="p-da">${da.join('<br>')}</p>` : '' })}<div class="acts"><button class="btn big go" data-los>${T('Los', 'Go')}</button><button class="btn ghost" data-ende>${T('Runde beenden', 'End party')}</button></div></div>
      ${p.rund ? `<h2>${T('Zwischenstand', 'Standings')}</h2>${tafel(p, stand(p, p.rund))}` : ''}</section>`);
    const b = el.querySelector('[data-los]'); b.disabled = true; setTimeout(() => { b.disabled = false; if (el.isConnected && !document.querySelector('.modal')) b.focus({ preventScroll: true }); }, 500); b.onclick = spiel; el.querySelector('[data-ende]').onclick = ende; return el;
  };
  const runde = p => {
    const r = p.rund, g = CK.byId[p.spiele[r]], pt = punkte(p, r), folge = reihe(pt), letzte = r === p.spiele.length - 1, vorn = folge.filter(s => pt[s] === pt[folge[0]] && pt[s]);
    const el = h(`<section class="page p-seite"><h1>${vorn.length === 1 ? T(`${esc(p.namen[vorn[0]])} gewinnt ${esc(g.name)}`, `${esc(p.namen[vorn[0]])} wins ${esc(g.name)}`) : vorn.length ? T(`Gleichstand in ${esc(g.name)}`, `A tie in ${esc(g.name)}`) : T('Keine Punkte', 'No points')}</h1><p class="mute">${T(`Spiel ${r + 1} von ${p.spiele.length}`, `Game ${r + 1} of ${p.spiele.length}`)}${letzte ? T(', zählt doppelt', ', counts double') : ''}</p>
      <table class="table p-tafel"><thead><tr><th>${T('Name', 'Name')}</th><th>${T('Ergebnis', 'Result')}</th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${folge.map(s => `<tr${vorn.includes(s) ? ' class="pl1"' : ''}><td>${esc(p.namen[s])}</td><td>${esc(p.werte[r][s].text)}</td><td class="n">+${pt[s]}</td></tr>`).join('')}</tbody></table>
      ${letzte || !r ? '' : `<h2>${T('Zwischenstand', 'Standings')}</h2>${tafel(p, stand(p, r + 1))}`}<div class="acts"><button class="btn go big" data-w>${letzte ? T('Zum Endstand', 'Final standings') : T('Nächstes Spiel', 'Next game')}</button></div></section>`);
    el.querySelector('[data-w]').onclick = () => { if (letzte) { p.zeig = 'podest'; const d = data(); d.gespielt++; p.xp = 30 + 5 * p.spiele.length; CK.S.days[CK.day()] = (CK.S.days[CK.day()] || 0) + 1; CK.addXp(p.xp); CK.checkAch(); CK.header(); } else { p.rund++; p.zeig = 'uebergabe'; } CK.save(); CK.route(); };
    CK.sound('win'); return el;
  };
  const podest = p => {
    const st = stand(p, p.spiele.length), folge = reihe(st), erste = folge.filter(s => platz(st, s) === 1);
    const el = h(`<section class="page p-seite"><h1>${erste.length > 1 ? T(`${erste.map(s => esc(p.namen[s])).join(' und ')} teilen sich den Sieg`, `${erste.map(s => esc(p.namen[s])).join(' and ')} share the win`) : T(`${esc(p.namen[folge[0]])} gewinnt die Runde`, `${esc(p.namen[folge[0]])} wins the party`)}</h1><p class="mute">${T(`Endstand nach ${p.spiele.length} Spielen`, `Final standings after ${p.spiele.length} games`)}${p.xp ? `, +${num(p.xp)} ${HEAT}` : ''}</p>
      ${tafel(p, st, 'p-podest')}<div class="acts"><button class="btn go" data-noch>${T('Gleiche Leute, neue Spiele', 'Same people, new games')}</button><button class="btn" data-neu>${T('Neue Leute', 'New people')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
    el.querySelector('[data-noch]').onclick = () => { starte(p.namen, p.spiele.length); }; el.querySelector('[data-neu]').onclick = ende;
    if (!p.gefeiert) { p.gefeiert = 1; CK.save(); CK.sound('win'); } return el;
  };
  const aufbau = () => {
    const d = data(); let n = Math.max(2, Math.min(4, d.namen.length)), runden = 5, zone = ''; const werte = [0, 1, 2, 3].map(i => d.namen[i] || '');
    const el = h(`<section class="page p-seite"><h1>${T('Runde', 'Party')}</h1><p class="mute">${T('Zwei bis vier Leute an einem Gerät spielen nacheinander dieselbe Aufgabe. Wer besser ist, bekommt mehr Punkte. Das letzte Spiel zählt doppelt.', 'Two to four people on one device take turns at the same task. Whoever does better gets more points. The last game counts double.')}</p><form><h2>${T('Wer spielt mit?', 'Who is playing?')}</h2><div class="p-plaetze"></div>
      <div class="p-wahl"><div class="opt" role="group" aria-label="${T('Anzahl Spiele', 'Number of games')}"><span>${T('Spiele', 'Games')}</span>${[3, 5, 7].map(x => `<button type="button" data-r="${x}">${x}</button>`).join('')}</div><div class="opt" role="group" aria-label="${T('Fähigkeit', 'Skill')}"><span>${T('Fähigkeit', 'Skill')}</span>${[['', T('Alle', 'All')], ...Object.entries(CK.zones).filter(([z]) => CK.quickGames(z).length > 2)].map(([z, t]) => `<button type="button" data-z="${z}">${esc(t)}</button>`).join('')}</div></div><div class="acts"><button class="btn go big">${T('Starten', 'Start')}</button></div></form></section>`), box = el.querySelector('.p-plaetze');
    const zeichne = fokus => {
      box.replaceChildren(...[0, 1, 2, 3].slice(0, n).map(i => {
        const x = h(`<label class="p-platz"><span>${i + 1}</span><input class="txt" maxlength="12" autocomplete="off" spellcheck="false" aria-label="${T(`Name von Spieler ${i + 1}`, `Name of player ${i + 1}`)}" placeholder="${T(`Spieler ${i + 1}`, `Player ${i + 1}`)}">${i > 1 && i === n - 1 ? `<button type="button" class="btn ghost small" data-raus>${T('Entfernen', 'Remove')}</button>` : ''}</label>`), inp = x.querySelector('input'); inp.value = werte[i]; inp.oninput = () => { werte[i] = inp.value; }; const w = x.querySelector('[data-raus]'); if (w) w.onclick = e => { e.preventDefault(); n--; zeichne(); }; if (fokus === i) setTimeout(() => inp.focus(), 0); return x;
      }));
      if (n < 4) { const b = h(`<button type="button" class="btn small p-plus">${T('Noch jemand', 'Add someone')}</button>`); b.onclick = () => { n++; zeichne(n - 1); }; box.append(b); }
      el.querySelectorAll('[data-r]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.r === runden); b.onclick = () => { runden = +b.dataset.r; zeichne(); }; }); el.querySelectorAll('[data-z]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.z === zone); b.onclick = () => { zone = b.dataset.z; zeichne(); }; });
    };
    zeichne(); el.querySelector('form').onsubmit = e => { e.preventDefault(); starte(werte.slice(0, n), runden, zone); }; return el;
  };
  CK.pages.party = () => { const p = data().p; if (!p) return aufbau(); CK.haltSeite('party'); if (dran(p) < 0 && p.zeig === 'uebergabe') p.zeig = 'runde'; return p.zeig === 'podest' ? podest(p) : p.zeig === 'runde' && dran(p) < 0 ? runde(p) : uebergabe(p); };
  P.add('pa1', '2+', T('Gastgeber', 'Host'), T('Spiel eine Runde zu mehreren bis zum Ende', 'Finish a party with other people'), () => [data().gespielt, 1]);
  P.add('pa10', '10', T('Volles Haus', 'Full House'), T('Spiel 10 Runden zu mehreren bis zum Ende', 'Finish 10 parties with other people'), () => [data().gespielt, 10]);
  CK.party = { data, starte, spiel, punkte, stand, dran };

  CK.css(`
.p-seite{max-width:760px}.p-seite h1{overflow-wrap:anywhere}.p-seite>.acts,.p-seite form>.acts{margin-top:28px}.p-seite>.table{margin-top:14px}.page.p-seite form h2{margin-top:30px}
.p-plaetze{display:grid;justify-items:start}.p-platz{display:flex;align-items:center;gap:14px;width:100%;max-width:440px;min-height:52px}.p-platz>span{width:1.2em;color:var(--mute)}.p-platz input{flex:1}.p-plus{margin-top:10px}
.p-wahl{margin-top:26px;display:grid;gap:4px}.p-wahl .opt>span{min-width:92px}
.p-dran .f-next{margin:22px 0 24px}.p-da{color:var(--ink)!important;margin-top:8px}
.p-stand td{color:var(--mute)}.p-stand td:first-child{width:64px}.p-stand td:nth-child(2){width:34%;color:var(--ink);overflow-wrap:anywhere}.p-stand .n,.p-tafel .n{color:var(--ink);width:80px}.p-stand .bar{height:6px}.p-stand tr:not(.pl1) .bar i{background:var(--mute)}
.p-podest td{padding-block:16px;font-size:18px}.p-podest .bar{height:8px}.p-podest .pl1 td{color:var(--acc);font-weight:500}.p-tafel td:nth-child(1){overflow-wrap:anywhere}.p-tafel .pl1 .n{color:var(--acc)}
@media(max-width:560px){.p-platz input{min-width:0}.p-wahl .opt>span{flex:0 0 100%;padding-left:0}.p-wahl .opt{margin-left:0}.p-wahl .opt button:first-of-type{margin-left:-9px}.p-stand td:nth-child(2){width:42%}}
`);
}
