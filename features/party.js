/* Runde (Kennung party): 2 bis 4 Leute an einem Gerät. Jede Runde ist ein Spiel mit gleicher Aufgabe für alle (Startwert), die Reihenfolge wandert.
   Punkte je Runde: 1 fürs Ergebnis und 1 für jeden, den man schlägt; die letzte Runde zählt doppelt. Nichts davon geht in Rekorde.
   Eigene Daten: CK.S.data.party = {namen:[..], gespielt, p: null | {namen, spiele:[ids], saat:[..], rund, werte:[[wert|null je Spieler]], zeig}}, wert = {ok, score, text}. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const TIER = ['krabbe', 'papagei', 'kokos', 'gecko']; // Kennungen der vier Wärmemuster
  const bild = i => { try { return CK.avatar ? CK.avatar(TIER[i]) : ''; } catch { return ''; } }, kopf = i => `<span class="p-kopf">${bild(i)}</span>`;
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
      opts: opts(g), seed: p.saat[p.rund], frei: true, zurueck: '#party', bar: h(`<div class="f-bar p-bar">${kopf(s)}<strong>${esc(p.namen[s])}</strong><span class="f-ziel">${T('Spiel', 'Game')} ${p.rund + 1} ${T('von', 'of')} ${p.spiele.length}<b>${fuehrt ? `${T('Zu schlagen', 'To beat')}: ${esc(fuehrt.text)}` : T('Du legst vor', 'You go first')}</b></span></div>`),
      fertig(r) { const q = data().p; if (!q) return ''; q.werte[q.rund][s] = { ok: r.ok, score: r.ok ? r.score : 0, text: r.text }; if (dran(q) < 0) q.zeig = 'runde'; CK.save(); return !fuehrt ? T(`${p.namen[s]} legt vor`, `${p.namen[s]} sets the mark`) : besser(g, r, fuehrt) ? T(`${p.namen[s]} geht in Führung`, `${p.namen[s]} takes the lead`) : p.namen[s]; },
      abbruch() { CK.toast(T('Runde angehalten. Weiter geht es unter Modi.', 'Party paused. Continue under Modes.')); }
    });
  };
  const leiste = (p, bis, jetzt) => { const st = stand(p, bis); return `<ol class="p-leiste">${p.namen.map((n, s) => `<li${s === jetzt ? ' class="jetzt"' : ''}>${kopf(s)}<span>${esc(n)}</span><b>${num(st[s])}</b></li>`).join('')}</ol>`; };
  const ende = () => { const d = data(); d.p = null; CK.save(); CK.route(); };

  const uebergabe = p => {
    const s = dran(p), g = CK.byId[p.spiele[p.rund]], finale = p.rund === p.spiele.length - 1;
    const el = h(`<section class="page p-seite ohne-kopf"><div class="p-dran"><div class="p-gross">${bild(s)}</div><div><p class="mute">${finale ? T('Letztes Spiel, zählt doppelt', 'Last game, counts double') : T(`Spiel ${p.rund + 1} von ${p.spiele.length}`, `Game ${p.rund + 1} of ${p.spiele.length}`)}</p><h1>${T(`${esc(p.namen[s])} ist dran`, `${esc(p.namen[s])}, you are up`)}</h1><div class="p-spiel"><b>${esc(g.name)}</b><span>${esc(g.how)}</span></div><div class="acts"><button class="btn big go" data-los>${T('Los', 'Go')}</button><button class="btn ghost" data-ende>${T('Runde beenden', 'End party')}</button></div></div></div>
      ${leiste(p, p.rund, s)}</section>`);
    const b = el.querySelector('[data-los]'); b.disabled = true; setTimeout(() => { b.disabled = false; if (el.isConnected && !document.querySelector('.modal')) b.focus({ preventScroll: true }); }, 500); b.onclick = spiel; el.querySelector('[data-ende]').onclick = ende; return el;
  };
  const runde = p => {
    const r = p.rund, g = CK.byId[p.spiele[r]], pt = punkte(p, r), folge = p.namen.map((_, s) => s).sort((a, b) => pt[b] - pt[a]), letzte = r === p.spiele.length - 1, vorn = folge.filter(s => pt[s] === pt[folge[0]] && pt[s]);
    const el = h(`<section class="page p-seite ohne-kopf"><h1>${vorn.length === 1 ? T(`${esc(p.namen[vorn[0]])} gewinnt ${esc(g.name)}`, `${esc(p.namen[vorn[0]])} wins ${esc(g.name)}`) : vorn.length ? T(`Gleichstand in ${esc(g.name)}`, `A tie in ${esc(g.name)}`) : T('Keine Punkte', 'No points')}</h1>
      <ol class="p-tafel">${folge.map((s, i) => `<li style="--i:${i}">${kopf(s)}<b>${esc(p.namen[s])}</b><span>${esc(p.werte[r][s].text)}</span><strong${pt[s] ? ` style="color:${CK.heatText(pt[s] / Math.max(...pt))}"` : ''}>+${pt[s]}</strong></li>`).join('')}</ol><h2>${T('Zwischenstand', 'Standings')}</h2>${leiste(p, r + 1, -1)}
      <div class="acts"><button class="btn go big" data-w>${letzte ? T('Zum Endstand', 'Final standings') : T('Nächstes Spiel', 'Next game')}</button></div></section>`);
    el.querySelector('[data-w]').onclick = () => { if (letzte) { p.zeig = 'podest'; const d = data(); d.gespielt++; p.xp = 30 + 5 * p.spiele.length; CK.S.days[CK.day()] = (CK.S.days[CK.day()] || 0) + 1; CK.addXp(p.xp); CK.checkAch(); CK.header(); } else { p.rund++; p.zeig = 'uebergabe'; } CK.save(); CK.route(); };
    CK.sound('win'); return el;
  };
  const podest = p => {
    const st = stand(p, p.spiele.length), folge = p.namen.map((_, s) => s).sort((a, b) => st[b] - st[a]), platz = s => 1 + st.filter(x => x > st[s]).length, erste = folge.filter(s => platz(s) === 1), max = Math.max(1, ...st);
    const el = h(`<section class="page p-seite ohne-kopf"><h1>${erste.length > 1 ? T(`${erste.map(s => esc(p.namen[s])).join(' und ')} teilen sich den Sieg`, `${erste.map(s => esc(p.namen[s])).join(' and ')} share the win`) : T(`${esc(p.namen[folge[0]])} gewinnt die Runde`, `${esc(p.namen[folge[0]])} wins the party`)}</h1>
      <ol class="p-podest">${folge.map(s => `<li class="pl${platz(s)}"><b class="p-platznr">${platz(s)}</b>${kopf(s)}<span class="p-wer">${esc(p.namen[s])}</span><span class="p-saeule"><i style="width:${st[s] / max * 100}%;background:${CK.heat(.2 + .75 * st[s] / max)}"></i></span><strong>${num(st[s])}</strong></li>`).join('')}</ol>
      ${p.xp ? `<p class="mute">+${num(p.xp)} ${HEAT}</p>` : ''}<div class="acts"><button class="btn go" data-noch>${T('Gleiche Leute, neue Spiele', 'Same people, new games')}</button><button class="btn" data-neu>${T('Neue Leute', 'New people')}</button><a class="btn ghost" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
    el.querySelector('[data-noch]').onclick = () => { starte(p.namen, p.spiele.length); }; el.querySelector('[data-neu]').onclick = ende;
    if (!p.gefeiert) { p.gefeiert = 1; CK.save(); setTimeout(() => { if (el.isConnected) { fx('erupt', .7); CK.sound('erupt', .7); } }, 500); } return el;
  };
  const aufbau = () => {
    const d = data(); let n = Math.max(2, Math.min(4, d.namen.length)), runden = 5, zone = ''; const werte = [0, 1, 2, 3].map(i => d.namen[i] || '');
    const el = h(`<section class="page p-seite ohne-kopf"><h1>${T('Runde', 'Party')}</h1><p class="lead">${T('Ein Gerät, zwei bis vier Leute. Alle spielen nacheinander dieselbe Aufgabe, wer besser ist, bekommt mehr Punkte. Das letzte Spiel zählt doppelt.', 'One device, two to four people. Everyone plays the same task in turn, and whoever does better gets more points. The last game counts double.')}</p><form><div class="p-plaetze"></div>
      <div class="p-wahl"><fieldset><legend>${T('Spiele', 'Games')}</legend>${[3, 5, 7].map(x => `<button type="button" class="chip" data-r="${x}">${x}</button>`).join('')}</fieldset><fieldset><legend>${T('Bereich', 'Area')}</legend>${[['', T('Alle', 'All')], ...Object.entries(CK.zones).filter(([z]) => CK.quickGames(z).length > 2)].map(([z, t]) => `<button type="button" class="chip" data-z="${z}">${esc(t)}</button>`).join('')}</fieldset></div><div class="acts"><button class="btn go big">${T('Starten', 'Start')}</button></div></form></section>`), box = el.querySelector('.p-plaetze');
    const zeichne = fokus => {
      box.replaceChildren(...[0, 1, 2, 3].map(i => {
        if (i > n) return h('<div class="p-platz frei" aria-hidden="true"></div>'); if (i === n) { const b = h(`<button type="button" class="p-platz p-plus"><span>${T('Noch jemand', 'Add someone')}</span></button>`); b.onclick = () => { n++; zeichne(i); }; return b; }
        const x = h(`<div class="p-platz"><div class="p-gross">${bild(i)}</div><input class="txt" maxlength="12" autocomplete="off" spellcheck="false" aria-label="${T(`Name von Spieler ${i + 1}`, `Name of player ${i + 1}`)}" placeholder="${T(`Spieler ${i + 1}`, `Player ${i + 1}`)}">${i > 1 && i === n - 1 ? `<button type="button" class="p-weg" aria-label="${T('Entfernen', 'Remove')}">×</button>` : ''}</div>`), inp = x.querySelector('input'); inp.value = werte[i]; inp.oninput = () => { werte[i] = inp.value; }; const w = x.querySelector('.p-weg'); if (w) w.onclick = () => { n--; zeichne(); }; if (fokus === i) setTimeout(() => inp.focus(), 0); return x;
      }));
      el.querySelectorAll('[data-r]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.r === runden); b.onclick = () => { runden = +b.dataset.r; zeichne(); }; }); el.querySelectorAll('[data-z]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.z === zone); b.onclick = () => { zone = b.dataset.z; zeichne(); }; });
    };
    zeichne(); el.querySelector('form').onsubmit = e => { e.preventDefault(); starte(werte.slice(0, n), runden, zone); }; return el;
  };
  CK.pages.party = () => { const p = data().p; if (!p) return aufbau(); CK.haltSeite('party'); if (dran(p) < 0 && p.zeig === 'uebergabe') p.zeig = 'runde'; return p.zeig === 'podest' ? podest(p) : p.zeig === 'runde' && dran(p) < 0 ? runde(p) : uebergabe(p); };
  P.add('pa1', '2+', T('Gastgeber', 'Host'), T('Spiel eine Runde zu mehreren bis zum Ende', 'Finish a party with other people'), () => [data().gespielt, 1]);
  P.add('pa10', '10', T('Volles Haus', 'Full House'), T('Spiel 10 Runden zu mehreren bis zum Ende', 'Finish 10 parties with other people'), () => [data().gespielt, 10]);
  CK.party = { data, starte, spiel, punkte, stand, dran };

  CK.css(`
.p-seite h1{overflow-wrap:anywhere}.p-seite>.acts,.p-seite form>.acts{margin-top:30px}.p-kopf{display:inline-block;width:44px;height:44px;flex:none}.p-kopf>*,.p-gross>*{width:100%;height:100%;display:block}
.p-plaetze{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px clamp(16px,2.6vw,40px);margin:34px 0}.p-platz{position:relative;display:grid;gap:14px;align-content:start}.p-platz .p-gross{width:100%}.p-platz input{width:100%;font-size:20px;font-weight:600}.p-platz.p-plus{border:1px solid var(--line);background:none;color:var(--mute);place-content:center;aspect-ratio:1;align-self:start;font-weight:600}.p-platz.p-plus:hover{border-color:var(--mute);color:var(--weiss)}.p-platz.frei{visibility:hidden}.p-weg{position:absolute;right:0;top:0;width:44px;height:44px;border:0;background:var(--bg);color:var(--ink);font-size:24px;line-height:1}
.p-wahl{display:flex;flex-wrap:wrap;gap:14px 56px}.p-wahl fieldset{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:0 4px;min-width:0}.p-wahl legend{float:left;color:var(--mute);margin-right:12px;padding:0}.p-wahl .chip{font-size:16px}
.p-gross{aspect-ratio:1}.p-dran{display:grid;grid-template-columns:minmax(160px,300px) minmax(0,1fr);gap:clamp(20px,6vw,90px);align-items:center;margin:clamp(26px,6vh,70px) 0}.p-dran h1{margin:8px 0 26px!important;font-size:clamp(36px,6.4vw,92px);line-height:.96;letter-spacing:-.045em}.p-spiel{display:grid;gap:4px;margin-bottom:26px;max-width:60ch}.p-spiel b{font-size:22px;font-weight:700;font-stretch:108%}.p-spiel span{color:var(--mute)}
.p-leiste{list-style:none;margin:0;padding:16px 0 0;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:12px 44px}.p-leiste li{display:flex;align-items:center;gap:11px;color:var(--mute)}.p-leiste .p-kopf{width:28px;height:28px}.p-leiste b{color:var(--ink);font-size:20px;font-weight:700}.p-leiste .jetzt span{color:var(--weiss);font-weight:700}
.p-tafel,.p-podest{list-style:none;margin:28px 0 0;padding:0;border-top:1px solid var(--line)}.p-tafel li{display:grid;grid-template-columns:auto minmax(0,1.4fr) minmax(0,1fr) 80px;gap:20px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}.p-tafel b{font-size:clamp(20px,2.6vw,32px);font-weight:700;font-stretch:var(--breit);letter-spacing:-.025em;overflow-wrap:anywhere}.p-tafel li>span:not(.p-kopf){color:var(--mute);font-size:18px}.p-tafel strong{font-size:28px;font-weight:700;font-stretch:var(--breit);text-align:right;color:var(--mute)}
.p-podest li{display:grid;grid-template-columns:1.2em auto minmax(0,1fr) minmax(0,2fr) auto;gap:20px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line);font-size:20px}.p-platznr{color:var(--mute)}.p-wer{font-weight:700;overflow-wrap:anywhere}.p-saeule{height:12px;background:var(--deep)}.p-saeule i{display:block;height:100%;animation:p-voll .7s ease-out}@keyframes p-voll{from{width:0}}.p-podest strong{font-size:28px;font-weight:700;font-stretch:var(--breit);min-width:2ch;text-align:right}.p-podest .pl1{font-size:clamp(26px,3.6vw,46px);line-height:1.05}.p-podest .pl1 .p-wer{font-stretch:var(--breit);letter-spacing:-.03em}.p-podest .pl1 .p-kopf{width:clamp(56px,7vw,92px);height:clamp(56px,7vw,92px)}.p-podest .pl1 strong{font-size:clamp(44px,6vw,84px);letter-spacing:-.045em;line-height:.9;color:var(--weiss)}.p-podest .pl1 .p-saeule{height:20px}.p-podest+p{margin-top:16px}
@media(max-width:760px){.p-plaetze{grid-template-columns:1fr 1fr;margin:24px 0}.p-platz.frei{display:none}.p-dran{grid-template-columns:minmax(0,1fr);gap:18px;margin:18px 0 26px}.p-dran .p-gross{width:120px}.p-tafel li{grid-template-columns:auto minmax(0,1fr) auto;gap:2px 14px}.p-tafel b{grid-column:2;grid-row:1}.p-tafel li>span:not(.p-kopf){grid-column:2;grid-row:2;font-size:16px}.p-tafel strong{grid-column:3;grid-row:1/3}.p-tafel .p-kopf{grid-column:1;grid-row:1/3}.p-podest li{grid-template-columns:1em auto minmax(0,1fr) auto;gap:8px 12px}.p-saeule{grid-column:1/-1;grid-row:2}}`);
}
