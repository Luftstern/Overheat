/* Fünf Kerne: je Fähigkeit einer, danach der Nullpunkt. Punkte gegen einen Kern gibt es nur durch echte Runden (CK.einsatz in modes.js); sind alle geholt, ist er besiegt.
   Eigene Daten: CK.S.data.waechter = {siege: {kern: {n, voll, zorn}}, kaempfe, treffer, kampf: null | {b, zorn, hp, max, herz, hmax, runde, karten:[ids], verdeckt, benutzt:[ids], an, letzt, ende, xp, log:[{g, hit, voll, dmg, text, ziel}]}}; siege.schnell = wenigste Runden bis zum Sieg (ohne Überlast).
   Kennungen und Felder heißen aus alten Spielständen noch kralle/gorba/…, siege, herz, zorn. Gerechnet wird mit hp (fällt), gezeigt werden die geholten Punkte max - hp (steigen). */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), int = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

  /* ---------- Figuren: je Kern eine einfache Form ----------
     Sie füllt sich von unten mit der Akzentfarbe, so weit du bist (--v 0..1), und geht mit jeder Phase weiter auseinander (--p). figur(b, klassen, v); Klassen p1/p2/p3 Phase, besiegt.
     Je Teil: [Pfad, Richtung x, Richtung y, Drehung]. */
  const FORM = {
    kralle: [0, 1, 2, 3].flatMap(y => [0, 1, 2, 3].map(x => [`M${4 + x * 24} ${4 + y * 24}h20v20h-20z`, (x - 1.5) / 1.5, (y - 1.5) / 1.5])),
    gorba: [['M50 50V4A46 46 0 0 0 4 50z', -1, -1], ['M50 50V4A46 46 0 0 1 96 50z', 1, -1], ['M50 50V96A46 46 0 0 0 96 50z', 1, 1], ['M50 50V96A46 46 0 0 1 4 50z', -1, 1]],
    zisch: [['M4 4L34 50L4 96z', -1, -.8], ['M35 4L65 50L35 96z', 0, .8], ['M66 4L96 50L66 96z', 1, -.8]],
    rat: [['M4 4h92v92h-92zM14 14v72h72v-72z'], ['M23 23h54v54h-54zM33 33v34h34v-34z', 0, 0, 2.5], ['M42 42h16v16h-16z', 0, 0, -4.5]],
    krakatau: [['M50 4A46 46 0 0 0 4 50H26A24 24 0 0 1 50 26z', 0, -1], ['M50 4A46 46 0 0 1 96 50H74A24 24 0 0 0 50 26z', 1, 0], ['M50 96A46 46 0 0 0 96 50H74A24 24 0 0 1 50 74z', 0, 1], ['M50 96A46 46 0 0 1 4 50H26A24 24 0 0 0 50 74z', -1, 0]]
  };
  const figur = (b, cls = 'p1', v = 0) => { const t = FORM[b.id].map(([d, x = 0, y = 0, r = 0]) => `<path d="${d}" style="--x:${x.toFixed(2)};--y:${y.toFixed(2)};--r:${r}"/>`).join(''); return `<span class="w-figur ${cls} b-${b.id}" style="--v:${(+v).toFixed(3)}" aria-hidden="true"><svg viewBox="0 0 100 100"><g>${t}</g><g class="voll">${t}</g></svg></span>`; };
  // Treffer: der Kern zuckt weg. Verfehlt: er kommt dir entgegen.
  const zuck = (F, l) => { if (!CK.calm()) F.animate(l.hit ? [{ scale: 1, translate: '0' }, { scale: l.voll ? .74 : .86, translate: '-8px 0' }, { scale: 1, translate: '0' }] : [{ scale: 1, translate: '0' }, { scale: 1.18, translate: '12px 0' }, { scale: 1, translate: '0' }], { duration: 220, easing: 'ease-out' }); };

  /* ---------- Die fünf ---------- */
  const PANZER = T('Hülle: Treffer bringen ein Viertel weniger Punkte, Volltreffer nicht.', 'Shell: hits score a quarter less, perfect hits do not.'), SCHLUCK = T('Abzug: Verfehlst du das Ziel, verlierst du 12 Punkte.', 'Deduction: miss the goal and you lose 12 points.'), TARN = T('Blind: Eine der beiden Aufgaben bleibt verdeckt.', 'Blind: one of the two tasks stays hidden.');
  const BOSSE = [
    { id: 'kralle', zone: 'type', name: T('Schwarm', 'Swarm'), regel: { 2: [PANZER, 'panzer'] }, spiele: ['tipptest', 'alphabet', 'blitzwort', 'anagramm', 'wortregen'] },
    { id: 'gorba', zone: 'click', name: T('Masse', 'Mass'), regel: { 2: [SCHLUCK, 'schluck'] }, spiele: ['cps', 'leertaste', 'doppelklick', 'turm', 'geysir', 'golem'] },
    { id: 'zisch', zone: 'reflex', name: T('Nachbild', 'Afterimage'), regel: { 2: [TARN, 'tarn'] }, spiele: ['aim', 'reaktion', 'asche', 'torwache', 'lavasprung', 'takt'] },
    { id: 'rat', zone: 'mind', name: T('Gefüge', 'Lattice'), regel: { 1: [T('Gedächtnis: Jedes Spiel geht nur einmal pro Kampf.', 'Memory: each game works only once per fight.'), 'einmal'] }, spiele: ['schulte', 'farbfalle', 'rechnen', 'farbton', 'zahlen', 'sequenz', 'muster'] },
    { id: 'krakatau', zone: 'alle', name: T('Nullpunkt', 'Zero Point'), regel: { 2: [PANZER, 'panzer'], 3: [`${SCHLUCK} ${TARN}`, 'schluck', 'tarn'] }, spiele: null, max: 150, herz: 4, plus: .08 }
  ];
  const boss = id => BOSSE.find(b => b.id === id);
  const pool = b => { if (!b.spiele) return BOSSE.slice(0, 4).flatMap(pool); const l = b.spiele.map(id => CK.byId[id]).filter(g => g && g.par && g.group === b.zone); for (const g of CK.quickGames(b.zone)) if (!l.includes(g)) l.push(g); return l; };

  /* ---------- Stand ---------- */
  const data = () => {
    const d = P.store('waechter'); if (!isObj(d.siege)) d.siege = {}; for (const k of ['kaempfe', 'treffer']) d[k] = int(d[k]);
    const k = d.kampf; if (k !== null && !(isObj(k) && boss(k.b) && ['hp', 'max', 'herz', 'hmax', 'runde'].every(x => Number.isFinite(k[x])) && k.max > 0 && k.hmax > 0 && k.hmax < 9 && Array.isArray(k.karten) && k.karten.length && k.karten.every(i => CK.byId[i] && CK.byId[i].par) && Array.isArray(k.benutzt))) d.kampf = null;
    return d;
  };
  const sieg = id => isObj(data().siege[id]) ? data().siege[id] : null, offen = b => b.id !== 'krakatau' || BOSSE.slice(0, 4).every(x => sieg(x.id));
  const phase = k => k.hp > k.max * 2 / 3 ? 1 : k.hp > k.max / 3 ? 2 : 3;
  const kann = (k, was, p = phase(k)) => Object.entries(boss(k.b).regel).some(([ab, r]) => p >= +ab && r.includes(was, 1));
  const anteil = k => [.35, .45, .55][phase(k) - 1] + (boss(k.b).plus || 0) + (k.zorn ? .2 : 0);
  const optsFuer = g => { const o = CK.fixedOpts(g); if (g.id === 'tipptest') Object.assign(o, { modus: 'zeit', zeit: '15' }); for (const d of g.opts || []) { const w = d.values.find(v => String(v[0]) === String(o[d.id])); o[d.id] = w ? w[0] : d.def; } return o; };
  const VOLL = 1.5, ziel = (k, g) => { const o = optsFuer(g), v = CK.variant(g, o), need = anteil(k); return { o, need, voll: CK.goalOf(g, v, need * VOLL).text, ...CK.goalOf(g, v, need) }; }; // voll: ab hier Volltreffer
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const zieh = k => {
    const b = boss(k.b); let l = pool(b).map(g => g.id); const alt = k.karten || [];
    if (kann(k, 'einmal')) { const frei = l.filter(i => !k.benutzt.includes(i)); if (frei.length > 1) l = frei; else k.benutzt = []; }
    const neu = l.filter(i => !alt.includes(i)); const m = mix(neu.length > 1 ? neu : l), a = m[0], zweit = b.spiele ? m[1] : m.find(i => CK.byId[i].group !== CK.byId[a].group);
    k.karten = [a, zweit || m[1] || a].filter((x, i, y) => y.indexOf(x) === i); k.verdeckt = kann(k, 'tarn') && k.karten.length > 1 ? Math.floor(Math.random() * 2) : -1;
  };
  const neu = (id, zorn) => { const b = boss(id), d = data(), max = b.max || 100; if (!b || !offen(b)) return; d.kaempfe++; d.kampf = { b: id, zorn: zorn ? 1 : 0, hp: max, max, herz: b.herz || 3, hmax: b.herz || 3, runde: 1, karten: [], benutzt: [], verdeckt: -1, an: 0, letzt: null, ende: '', log: [] }; zieh(d.kampf); CK.save(); CK.go('waechter/kampf'); };

  const verlauf = k => Array.isArray(k.log) ? k.log.filter(x => isObj(x) && CK.byId[x.g]) : []; // fehlt in alten Kämpfen
  // Eine Runde verrechnen. r = {ok, score, q, text}; genau einmal je Runde, weil k.an danach 0 ist.
  const schlag = (g, r) => {
    const d = data(), k = d.kampf; if (!k || k.ende) return null; const b = boss(k.b), z = ziel(k, g), p0 = phase(k), hit = !!r.ok && z.hit(r.score), voll = hit && r.q >= z.need * VOLL; let dmg, heil = 0; k.an = 0;
    if (hit) { dmg = 22 + Math.min(14, 20 * (r.q / z.need - 1)); if (voll) dmg *= 1.25; else if (kann(k, 'panzer')) dmg *= .75; d.treffer++; } else { dmg = r.ok ? 10 * Math.min(1, r.q / z.need) : 0; k.herz--; if (kann(k, 'schluck')) heil = 12; }
    dmg = Math.round(dmg); const vor = k.hp; k.hp = Math.max(0, k.hp - dmg); if (k.hp && heil) k.hp = Math.min(k.max, k.hp + heil); else heil = 0;
    k.letzt = { g: g.id, hit, voll, dmg, heil, vor, p0, text: r.text || '', ziel: z.text, neu: 1 }; k.log = [...verlauf(k), { g: g.id, hit, voll, dmg: dmg - heil, text: k.letzt.text, ziel: z.text }].slice(-40); k.runde++; if (!k.benutzt.includes(g.id)) k.benutzt.push(g.id);
    if (!k.hp) { // Sieg geht vor
      k.ende = 'sieg'; const s = d.siege[k.b] = sieg(k.b) || { n: 0, voll: 0, zorn: 0 }, erst = !s.n, erstZorn = k.zorn && !s.zorn; s.n = int(s.n) + 1; if (k.herz >= k.hmax) s.voll = 1; if (k.zorn) s.zorn = 1; else { const n = k.runde - 1, alt = int(s.schnell); k.schnell = alt && n < alt ? 1 : 0; s.schnell = alt ? Math.min(alt, n) : n; } k.erst = erst ? 1 : 0;
      k.xp = erst ? (b.spiele ? 120 : 300) : erstZorn ? 150 : 40; CK.addXp(k.xp); CK.checkAch(); CK.header();
    } else if (k.herz <= 0) { k.herz = 0; k.ende = 'aus'; k.xp = 10 + 5 * Math.min(6, k.runde); CK.addXp(k.xp); CK.header(); }
    else zieh(k);
    CK.save(); return k.letzt;
  };
  const verlassen = () => { if (CK.abgleich) return; const k = data().kampf, g = k && CK.byId[k.an]; if (g) schlag(g, { ok: false, score: 0, q: 0, text: T('Abgebrochen', 'Left early') }); else if (k) k.an = 0; };
  const angriff = i => {
    const k = data().kampf; if (!k || k.ende || !k.karten[i]) return; const g = CK.byId[k.karten[i]], z = ziel(k, g), b = boss(k.b);
    CK.einsatz(g.id, {
      opts: z.o, zurueck: '#waechter/kampf',
      bar: h(`<div class="f-bar w-bar">${figur(b, 'p' + phase(k), waerme(k))}<strong>${esc(b.name)}</strong><span class="f-ziel">${T('Runde', 'Round')} ${k.runde}<b>${T('Ziel', 'Goal')}: ${esc(z.text)}</b></span>${CK.modusSkala(waerme(k), T(`${k.max - k.hp} von ${k.max} Punkten`, `${k.max - k.hp} of ${k.max} points`))}</div>`),
      start() { const x = data().kampf; if (x) { x.an = g.id; CK.save(); } },
      fertig(r) { const l = schlag(g, r); return !l ? '' : l.voll ? T(`Volltreffer, ${l.dmg} Punkte`, `Perfect hit, ${l.dmg} points`) : l.hit ? T(`Treffer, ${l.dmg} Punkte`, `Hit, ${l.dmg} points`) : T(`Verfehlt, Ziel war ${l.ziel}`, `Missed, the goal was ${l.ziel}`); },
      abbruch(an) { if (an) { verlassen(); CK.toast(T('Runde abgebrochen, das zählt als verfehlt. Der Kampf wartet unter Modi.', 'Round left, that counts as a miss. The fight waits under Modes.')); } else CK.toast(T('Kampf angehalten. Du kannst jederzeit weitermachen.', 'Fight paused. You can continue any time.')); }
    });
  };

  /* ---------- Kampfseite ---------- */
  const waerme = k => 1 - k.hp / k.max;
  const herzen = (n, von) => `<span class="w-herzen" role="img" aria-label="${T(`${n} von ${von} Leben`, `${n} of ${von} lives`)}">${Array.from({ length: von }, (_, i) => `<i class="${i < n ? '' : 'leer'}"></i>`).join('')}</span>`;
  const stufe = (k, p) => [T(`Phase ${p} von 3`, `Phase ${p} of 3`), k.zorn ? T('Überlast', 'Overload') : ''].filter(Boolean).join(', ');
  const faehig = b => b.spiele ? esc(CK.zones[b.zone]) : T('Alle vier Fähigkeiten', 'All four skills');
  const wort = l => l.voll ? T('Volltreffer', 'Perfect hit') : l.hit ? T('Treffer', 'Hit') : T('Verfehlt', 'Missed');
  const kampf = () => {
    verlassen(); const k = data().kampf, b = boss(k.b), l = k.letzt, frisch = l && l.neu, vor = frisch ? l.vor : k.hp, p = phase(k), ps = frisch ? l.p0 : p, tot = k.ende === 'sieg' && !frisch, hat = hp => k.max - hp;
    CK.haltSeite('waechter');
    const el = h(`<section class="page w-kampf"><div class="w-kopf"><div class="w-boss">${figur(b, `p${ps}${tot ? ' besiegt' : ''}`, hat(vor) / k.max)}</div>
        <div class="w-name"><h1>${esc(b.name)}</h1><p class="w-stufe">${stufe(k, ps)}</p></div>
        <div class="w-leben"><span>${T('Deine Leben', 'Your lives')}</span>${herzen(frisch && !l.hit ? k.herz + 1 : k.herz, k.hmax)}</div></div>
      <p class="w-wert"><b class="zahl">${hat(vor)}</b> <span>${T(`von ${k.max} Punkten`, `of ${k.max} points`)}</span><span class="w-plus" role="status"></span></p>
      <div class="w-balken" role="img" aria-label="${T(`${hat(k.hp)} von ${k.max} Punkten`, `${hat(k.hp)} of ${k.max} points`)}"><s></s><i style="width:${hat(vor) / k.max * 100}%"></i></div><div class="w-marken" aria-hidden="true">${[1, 2, 3].map(x => `<span class="${x === ps ? 'an' : ''}">Phase ${x}</span>`).join('')}</div>
      <div class="w-unten"></div></section>`);
    const F = el.querySelector('.w-figur'), unten = el.querySelector('.w-unten'), plus = el.querySelector('.w-plus'), wenn = (fn, ms) => setTimeout(() => { if (el.isConnected) fn(); }, ms);
    const zeigUnten = () => {
      if (k.ende) return zeigEnde(); const regeln = Object.entries(b.regel).filter(([ab]) => p >= +ab).map(([, r]) => r[0]), kommt = Object.keys(b.regel).find(ab => p < +ab), hoch = frisch && p > l.p0, knapp = [k.hp <= (kann(k, 'panzer') ? 17 : 22) ? T('Ein Treffer reicht.', 'One hit is enough.') : '', k.herz === 1 ? T('Das ist dein letztes Leben.', 'This is your last life.') : ''].filter(Boolean).join(' ');
      const box = h(`<div class="w-wahl"><h2>${l ? wort(l) : T('Wähle eine Aufgabe', 'Pick a task')}</h2>
        <p>${l ? `${esc(CK.byId[l.g] ? CK.byId[l.g].name : '')}: ${esc(l.text)}, ${T('Ziel war', 'goal was')} ${esc(l.ziel)}. ${l.dmg ? T(`${l.dmg} Punkte geholt.`, `${l.dmg} points scored.`) : ''} ${l.heil ? T(`${l.heil} Punkte Abzug.`, `${l.heil} points deducted.`) : ''}` : T('Ziel erreicht bringt Punkte, verfehlt kostet ein Leben. Je besser dein Ergebnis, desto mehr Punkte.', 'Reaching the goal scores points, missing it costs a life. The better your result, the more points.')}</p>
        ${hoch ? `<p class="w-regel w-neu"><b>${T(`Phase ${p}: Die Ziele werden höher.`, `Phase ${p}: the goals get higher.`)}</b></p>` : ''}${knapp ? `<p class="w-regel"><b>${knapp}</b></p>` : ''}${regeln.length ? `<p class="w-regel">${esc(regeln.join(' '))}</p>` : kommt ? `<p>${T(`Ab Phase ${kommt} kommt eine Regel dazu.`, `From phase ${kommt} on, a rule is added.`)}</p>` : ''}
        <div class="w-karten">${k.karten.map((id, i) => { const g = CK.byId[id], z = ziel(k, g), zu = i === k.verdeckt, r = CK.record(g, CK.variant(g, z.o)); return `<button class="w-karte" data-i="${i}">${zu ? `<b>${T('Verdeckt', 'Hidden')}</b><strong>${T('Ziel unbekannt', 'Goal unknown')}</strong><small>${T('Was es ist, siehst du erst im Spiel.', 'You find out in the game.')}</small>` : `<b>${esc(g.name)}</b><strong>${T('Ziel', 'Goal')}: ${esc(z.text)}</strong><small>${T(`Volltreffer: ${esc(z.voll)}`, `Perfect hit: ${esc(z.voll)}`)}</small><small>${r ? T(`Dein Rekord: ${esc(CK.fmt(g, r.best))}`, `Your record: ${esc(CK.fmt(g, r.best))}`) : T('Noch nie gespielt', 'Never played')}</small>`}</button>`; }).join('')}</div>
        <div class="acts"><a class="btn ghost" href="#waechter">${T('Pause', 'Pause')}</a><button class="btn ghost" data-auf>${T('Aufgeben', 'Give up')}</button></div></div>`);
      box.querySelectorAll('.w-karte').forEach(c => { c.disabled = true; c.onclick = () => angriff(+c.dataset.i); }); wenn(() => { box.querySelectorAll('.w-karte').forEach(c => { c.disabled = false; }); }, 450);
      box.querySelector('[data-auf]').onclick = () => { data().kampf = null; CK.save(); CK.go('waechter'); };
      unten.replaceChildren(box); if (frisch) CK.fx.rein(box.querySelectorAll('.w-karte'), 60);
    };
    const zeigEnde = () => {
      const won = k.ende === 'sieg', s = sieg(k.b) || {}, vier = BOSSE.slice(0, 4).filter(x => sieg(x.id)).length, zug = verlauf(k);
      const box = h(`<div class="w-wahl w-ende"><h2>${won ? T(`${esc(b.name)} ist besiegt`, `${esc(b.name)} is beaten`) : T('Kein Leben mehr', 'No lives left')}</h2><p>${won ? T(`${num(k.runde - 1)} ${k.runde === 2 ? 'Runde' : 'Runden'}, ${k.herz} von ${k.hmax} Leben übrig.`, `${num(k.runde - 1)} ${k.runde === 2 ? 'round' : 'rounds'}, ${k.herz} of ${k.hmax} lives left.`) : T(`Es fehlten ${k.hp} von ${k.max} Punkten.`, `You were ${k.hp} of ${k.max} points short.`)} +${num(k.xp || 0)} ${HEAT}</p>
        ${won && k.schnell ? `<p class="w-neu">${T('Dein schnellster Sieg gegen diesen Kern.', 'Your fastest win against this core.')}</p>` : won && !k.zorn && s.schnell < k.runde - 1 ? `<p>${T(`Dein schnellster Sieg: ${num(s.schnell)} Runden.`, `Your fastest win: ${num(s.schnell)} rounds.`)}</p>` : ''}
        ${won && (!b.spiele || k.erst) ? `<p>${b.spiele ? vier === 4 ? T('Alle vier Kerne sind besiegt. Der Nullpunkt ist offen.', 'All four cores are beaten. Zero Point is open.') : T(`${vier} von 4 Kernen besiegt.`, `${vier} of 4 cores beaten.`) : T('Danach kommt nur noch die Überlast.', 'Only Overload is left after this.')}</p>` : ''}
        <div class="acts">${won ? `<a class="btn go" href="#waechter">${T('Alle Kerne', 'All cores')}</a>${s.zorn ? '' : `<button class="btn" data-zorn>${T('Mit Überlast', 'With Overload')}</button>`}` : `<button class="btn go" data-neu>${T('Noch einmal', 'Try again')}</button><a class="btn" href="#waechter">${T('Alle Kerne', 'All cores')}</a>`}</div>${zug.length ? `<table class="table w-log"><thead><tr><th>${T('Spiel', 'Game')}</th><th>${T('Ergebnis', 'Result')}</th><th class="w-lz">${T('Ziel', 'Goal')}</th><th class="n">${T('Punkte', 'Points')}</th></tr></thead><tbody>${zug.map(x => `<tr class="${x.hit ? '' : 'weg'}"><td>${esc(CK.byId[x.g].name)}</td><td>${esc(x.text)}${x.voll ? `, ${T('Volltreffer', 'perfect hit')}` : ''}</td><td class="w-lz">${esc(x.ziel)}</td><td class="n">${num(x.dmg)}</td></tr>`).join('')}</tbody></table>` : ''}</div>`);
      const x = box.querySelector('[data-neu]'), y = box.querySelector('[data-zorn]'); if (x) x.onclick = () => neu(k.b, k.zorn); if (y) y.onclick = () => neu(k.b, 1); unten.replaceChildren(box);
    };
    if (!frisch) zeigUnten();
    else { // Erst der Treffer mit Balken, dann Abzug, dann die neue Phase, dann die nächste Wahl
      const zahl = el.querySelector('.w-wert b'), balken = el.querySelector('.w-balken i'), stueck = el.querySelector('.w-balken s'), ruhig = CK.calm(), nach = Math.max(0, l.vor - l.dmg);
      // Das neue Stück steht erst hell da, dann füllt es der Balken.
      const fuell = (von, bis, mark) => { const a = hat(von) / k.max * 100, z = hat(bis) / k.max * 100; stueck.style.cssText = `left:${Math.min(a, z)}%;width:${Math.abs(z - a)}%`; balken.style.width = z + '%'; F.style.setProperty('--v', (z / 100).toFixed(3)); CK.fx.count(zahl, hat(von), hat(bis), 380, Math.round); plus.textContent = mark; plus.classList.toggle('ab', bis > von); CK.fx.pop(plus, 3); };
      l.neu = 0; CK.save(); unten.replaceChildren(h(`<div class="w-wahl"><h2>${wort(l)}</h2><p>${esc(CK.byId[l.g] ? CK.byId[l.g].name : '')}: ${esc(l.text)}, ${T('Ziel war', 'goal was')} ${esc(l.ziel)}.</p></div>`));
      wenn(() => {
        zuck(F, l); if (l.dmg) fuell(l.vor, nach, `+${l.dmg}`);
        if (!l.hit) { CK.sound('error'); el.querySelector('.w-herzen').outerHTML = herzen(k.herz, k.hmax); CK.fx.nein(el.querySelector('.w-herzen')); } else CK.sound(l.voll ? 'win' : 'hit');
        const t = l.heil ? 600 : 0; if (t) wenn(() => { fuell(nach, k.hp, `−${l.heil}`); CK.sound('error'); }, t);
        const wechsel = k.ende === 'sieg' || p !== l.p0; if (wechsel) wenn(() => { // zerfällt oder wechselt die Phase
          if (k.ende === 'sieg') { F.classList.add('besiegt'); CK.sound('rekord'); return; }
          F.classList.replace('p' + l.p0, 'p' + p); const st = el.querySelector('.w-stufe'); st.textContent = stufe(k, p); st.classList.add('w-neu'); el.querySelectorAll('.w-marken span').forEach((x, i) => { x.className = i + 1 === p ? 'an' : ''; }); CK.sound(p > l.p0 ? 'unlock' : 'end');
        }, t + (ruhig ? 0 : 450));
        wenn(() => { plus.textContent = ''; zeigUnten(); if (innerWidth < 760) unten.scrollIntoView({ block: 'end', behavior: ruhig ? 'auto' : 'smooth' }); }, t + (wechsel ? 1150 : 900));
      }, ruhig ? 60 : 300);
    }
    return el;
  };

  /* ---------- Übersicht ---------- */
  const frage = (id, zorn) => {
    const k = data().kampf; if (!k || k.ende || (k.b === id && !zorn)) return neu(id, zorn);
    const el = h(`<div class="w-frage"><h2>${T('Laufenden Kampf beenden?', 'End the current fight?')}</h2><p>${T(`Gegen ${esc(boss(k.b).name)} läuft noch ein Kampf. Fängst du neu an, ist er weg.`, `A fight against ${esc(boss(k.b).name)} is still open. If you start over, it is gone.`)}</p><div class="acts"><button class="btn go">${T('Neu anfangen', 'Start over')}</button><button class="btn">${T('Abbrechen', 'Cancel')}</button></div></div>`), m = CK.modal(el, { label: T('Kampf beenden', 'End fight') }), [a, c] = el.querySelectorAll('button'); a.onclick = () => { m.close(); neu(id, zorn); }; c.onclick = () => m.close();
  };
  const karte = () => {
    verlassen(); const d = data(), k = d.kampf && !d.kampf.ende ? d.kampf : null, vier = BOSSE.slice(0, 4), habe = vier.filter(b => sieg(b.id)).length, naechster = k ? null : BOSSE.find(b => offen(b) && !sieg(b.id));
    const feld = b => {
      const s = sieg(b.id), los = k && k.b === b.id, zu = !offen(b), v = los ? waerme(k) : s ? 1 : 0, regel = Object.entries(b.regel).map(([ab, r]) => `${+ab > 1 ? T(`Ab Phase ${ab} gilt `, `From phase ${ab} on, `) : ''}${esc(r[0])}`).join(' ');
      const stand = los ? T(`${k.max - k.hp} von ${k.max} Punkten`, `${k.max - k.hp} of ${k.max} points`) : s ? [int(s.schnell) ? T(`Besiegt in ${s.schnell} ${s.schnell === 1 ? 'Runde' : 'Runden'}`, `Beaten in ${s.schnell} ${s.schnell === 1 ? 'round' : 'rounds'}`) : T('Besiegt', 'Beaten'), s.voll && T('ohne Fehlversuch', 'no misses'), s.zorn && T('mit Überlast', 'with Overload')].filter(Boolean).join(', ') : zu ? T(`Offen, wenn die anderen vier besiegt sind. ${habe === 3 ? 'Einer fehlt' : `Es fehlen ${4 - habe}`}.`, `Opens once the other four are beaten. ${4 - habe} to go.`) : T('Noch nicht besiegt', 'Not beaten yet');
      return `<li class="w-feld b-${b.id}${zu ? ' zu' : ''}">${figur(b, s && !los ? 'besiegt' : los ? 'p' + phase(k) : 'p1', v)}<div class="w-info"><h2>${esc(b.name)}</h2><p>${faehig(b)}${b.max ? T(`, ${b.max} Punkte, ${b.herz} Leben`, `, ${b.max} points, ${b.herz} lives`) : ''}. ${regel}</p></div><div class="w-stand"><span>${stand}</span>${zu ? '' : `<div class="bar"><i style="width:${(v * 100).toFixed(0)}%"></i></div>`}</div>
        <div class="acts">${zu ? '' : `${los ? `<a class="btn go" href="#waechter/kampf">${T('Weiter', 'Continue')}</a>` : `<button class="btn${b === naechster ? ' go' : ''}" data-b="${b.id}">${s ? T('Noch einmal', 'Again') : T('Starten', 'Start')}</button>`}${s && !(los && k.zorn) ? `<button class="btn ghost" data-b="${b.id}" data-zorn="1" title="${T('Höhere Ziele', 'Higher goals')}">${T('Überlast', 'Overload')}</button>` : ''}`}</div></li>`; };
    const el = h(`<section class="page w-seite"><h1>${T('Fünf Kerne', 'Five Cores')}</h1><p class="mute">${T('Du wählst zwischen zwei kurzen Spielen mit Ziel. Erreicht bringt Punkte, verfehlt kostet eines deiner drei Leben. Mit 100 Punkten ist ein Kern besiegt. In Phase 2 und 3 werden die Ziele höher.', 'You choose between two short games with a goal. Reaching it scores points, missing it costs one of your three lives. A core is beaten at 100 points. Goals get higher in phases 2 and 3.')}${BOSSE.some(b => sieg(b.id)) ? T(' Überlast heißt: derselbe Kern mit höheren Zielen.', ' Overload means the same core with higher goals.') : ''}</p><ol class="w-felder">${BOSSE.map(feld).join('')}</ol></section>`);
    el.querySelectorAll('[data-b]').forEach(x => { x.onclick = () => frage(x.dataset.b, !!x.dataset.zorn); }); return el;
  };
  CK.pages.waechter = param => param === 'kampf' && data().kampf ? kampf() : karte();

  /* ---------- Erfolge und Titel ---------- */
  const zahlS = f => () => BOSSE.filter(b => { const s = sieg(b.id); return s && f(s, b); }).length;
  for (const b of BOSSE) P.add('w_' + b.id, b.spiele ? { kralle: '64', gorba: 'M', zisch: 'N', rat: 'G' }[b.id] : '0', b.spiele ? { kralle: T('Aus der Reihe', 'Out of Line'), gorba: T('Durchgebrannt', 'Burned Through'), zisch: T('Festgehalten', 'Pinned Down'), rat: T('Letzte Hülle', 'Last Shell') }[b.id] : T('Absoluter Nullpunkt', 'Absolute Zero'), T(`Besieg den Kern „${b.name}“`, `Beat the core “${b.name}”`), () => [sieg(b.id) ? 1 : 0, 1]);
  P.add('w_voll', '3', T('Ohne Verlust', 'No Losses'), T('Besieg drei Kerne, ohne ein Leben zu verlieren', 'Beat three cores without losing a life'), () => [zahlS(s => s.voll)(), 3]);
  P.add('w_zorn', '5+', T('Überlast', 'Overload'), T('Besieg alle fünf Kerne mit Überlast', 'Beat all five cores with Overload'), () => [zahlS(s => s.zorn)(), 5]);
  P.add('w_treffer', '50', T('Fünfzig Treffer', 'Fifty Hits'), T('Lande 50 Treffer gegen Kerne', 'Land 50 hits on cores'), () => [data().treffer, 50]);
  if (Array.isArray(CK.titles)) CK.titles.push({ id: 'siegel', name: T('Aus der Reihe', 'Out of Line'), need: { ach: 'w_kralle' } }, { id: 'bezwinger', name: T('Nullpunkt', 'Zero Point'), need: { ach: 'w_krakatau' } }, { id: 'zorn', name: T('Überlast', 'Overload'), need: { ach: 'w_zorn' } });
  CK.waechter = { BOSSE, data, neu, angriff, schlag, ziel, phase, figur, boss, sieg, herzen, waerme, offen };

  CK.css(`
.w-figur{--p:0;display:block;width:100%;height:100%;fill:var(--line);stroke:var(--line);stroke-width:.4;fill-rule:evenodd}.w-figur.p2{--p:3.5}.w-figur.p3{--p:7}.w-figur.besiegt{--p:10}.w-figur svg{display:block;width:100%;height:100%;overflow:visible;scale:calc(1 - var(--p)*.014);transition:scale .24s cubic-bezier(.2,.7,.3,1)}.w-figur .voll{fill:var(--acc);stroke:var(--acc);clip-path:inset(calc((1 - var(--v))*100%) 0 0);clip-path:view-box inset(calc((1 - var(--v))*120% - 20%) -20% -20%);transition:clip-path .3s ease-out}
.w-figur path{transform-box:view-box;transform-origin:50% 50%;transform:translate(calc(var(--x)*var(--p)*1px),calc(var(--y)*var(--p)*1px)) rotate(calc(var(--r)*var(--p)*1deg));transition:transform .24s cubic-bezier(.2,.7,.3,1)}.w-bar .w-figur{flex:none;width:28px;height:28px;margin-right:-14px}
.w-seite>p{max-width:76ch}.w-felder{list-style:none;margin:24px 0 0;padding:0;border-top:1px solid var(--line)}
.w-feld{display:grid;grid-template-columns:44px minmax(0,1fr) minmax(150px,220px) 230px;gap:8px 24px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}.w-feld>.w-figur{height:44px}.page .w-info h2{margin:0;font-size:16px}.w-info p{color:var(--mute);font-size:15px}.w-stand{display:grid;gap:8px;font-size:15px}.w-stand .bar{height:6px}.w-feld .acts{justify-content:flex-end;gap:4px}.w-feld.zu :is(h2,.w-stand){color:var(--mute)}.w-feld.zu .w-stand{grid-column:3/5}.w-feld.zu .acts{display:none}
.w-kopf{display:flex;align-items:center;gap:12px 24px;margin-top:26px}.w-boss{flex:none;width:128px;height:128px;margin-right:8px}.page .w-name h1{margin:0}.w-stufe{color:var(--mute)}.w-leben{margin-left:auto;display:grid;gap:8px;justify-items:end;color:var(--mute);font-size:15px}
.w-herzen{display:flex;gap:6px}.w-herzen i{width:20px;height:20px;border-radius:var(--r1);background:var(--acc)}.w-herzen .leer{background:var(--line)}
.w-wert{margin-top:24px;color:var(--mute)}.w-wert b{display:inline-block;margin-right:4px}.w-plus{display:inline-block;margin-left:16px;font-size:28px;line-height:1;font-weight:500;color:var(--acc);transform-origin:0 100%}.w-plus.ab{color:var(--mute)}
.w-balken{position:relative;height:16px;margin-top:12px;border-radius:var(--r1);background:var(--line);overflow:hidden}.w-balken i{display:block;height:100%;position:relative;background:var(--acc);transition:width .26s ease-out .22s}.w-balken s{position:absolute;top:0;bottom:0;background:var(--ink)}.w-balken::before,.w-balken::after{content:"";z-index:1;position:absolute;top:0;bottom:0;left:33.33%;width:2px;background:var(--bg)}.w-balken::after{left:66.66%}
.w-marken{display:grid;grid-template-columns:repeat(3,1fr);color:var(--mute);font-size:14px;margin-top:6px}.w-marken .an{color:var(--ink);font-weight:500}.w-kampf .w-neu,.w-kampf .w-wahl .w-neu{color:var(--acc)}
.w-log{margin-top:22px}.w-log td:not(.n){color:var(--mute)}.w-log td:first-child{color:var(--ink)!important}.w-log .weg .n{color:var(--mute)}
.w-unten{margin-top:30px;min-height:330px}.w-wahl{display:grid;gap:8px;animation:blende .12s}.page .w-wahl h2{margin:0}.w-wahl>p{color:var(--mute);max-width:72ch}.w-wahl>.w-regel{color:var(--ink)}.w-ende .acts{margin-top:10px}.w-wahl>.acts:has(>.ghost:first-child){margin-left:-10px}
.w-karten{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 4px}.w-karte{display:grid;gap:4px;align-content:start;padding:16px 18px;min-height:112px;border:0;border-radius:var(--r2);background:var(--deep);color:var(--ink);text-align:left}.w-karte:hover{background:var(--line)}.w-karte b{font-size:20px;line-height:1.3}.w-karte strong{color:var(--acc);font-weight:500}.w-karte small{color:var(--mute);font-size:14px}.w-karte:disabled{cursor:default}
.w-frage{display:grid;gap:12px}
@media(max-width:1180px){.w-feld{grid-template-columns:44px minmax(0,1fr) auto}.w-feld .w-stand,.w-feld.zu .w-stand{grid-column:2/-1;grid-row:2}.w-feld .acts{grid-column:3;grid-row:1}}
@media(max-width:560px){.w-feld{grid-template-columns:32px minmax(0,1fr);gap:8px 14px;align-items:start}.w-feld>.w-figur{height:32px}.w-feld .acts{grid-column:2;grid-row:3;justify-content:flex-start}.w-kopf{gap:16px;margin-top:20px}.w-boss{width:72px;height:72px;margin-right:0}.w-lz{display:none}.w-herzen i{width:16px;height:16px}.w-wert{margin-top:16px}.w-unten{margin-top:22px}.w-karten{gap:10px}.w-karte{padding:14px}.w-karte b{font-size:18px}}
`);
}
