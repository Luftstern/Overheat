/* Rahmen: Kopfzeile, Navigation (oben, am Handy unten), Seitenwechsel, Tasten, Start. */
{
  const CK = window.CK, { T, EN, $, esc, h, num, pages, byId, HEAT } = CK, run = CK._run; delete CK._run;
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  /* Die 41 Spiele in fünf Gruppen. Diese Ordnung gilt überall, wo Spiele aufgelistet werden (Leiste, Seite Spiele, Auswahlfelder).
     g.group (type, click, reflex, mind) ist davon getrennt: das ist die Fähigkeit, nach der Prüfungen, Kerne und Wochenziele zählen. */
  const GR = [
    ['tests', T('Tests', 'Tests'), T('Miss, wie schnell und genau du bist', 'Measure how fast and accurate you are'), 'tipptest cps leertaste doppelklick reaktion aim verfolgen tastentest'],
    ['tippen', T('Tippen', 'Typing'), T('Spiele mit der Tastatur', 'Games for the keyboard'), 'wortregen rennen alphabet anagramm blitzwort kletterwand leuchtturm'],
    ['arcade', T('Arcade', 'Arcade'), T('Timing und Geschick', 'Timing and skill'), 'turm geysir golem brecher lavasprung takt asche torwache kristallfall haken liane lore fabrik'],
    ['merken', T('Gedächtnis', 'Memory'), T('Merken und erkennen', 'Remember and spot'), 'sequenz zahlen muster schulte farbfalle rechnen farbton'],
    ['raetsel', T('Rätsel', 'Puzzles'), T('In Ruhe knobeln', 'Take your time'), 'magma lichter rohre minen gleiter schlange']
  ];
  // [{id, name, what, games:[…]}]; ein neues Spiel ohne Gruppe landet bei Arcade
  CK.gruppen = () => { const alle = new Set(GR.flatMap(g => g[3].split(' '))); return GR.map(([id, name, what, l]) => ({ id, name, what, games: [...l.split(' ').map(i => byId[i]).filter(Boolean), ...(id === 'arcade' ? CK.games.filter(g => !alle.has(g.id)) : [])] })); };
  CK.gruppe = g => CK.gruppen().find(x => x.games.includes(g));

  // Wer einen Eintrag ändern will, schiebt einen mit gleicher id nach. Angezeigt wird nur, was auch eine Seite hat.
  CK.nav.push({ id: 'start', name: T('Start', 'Home'), order: 0 }, { id: 'spiele', name: T('Spiele', 'Games'), order: 10 }, { id: 'rangliste', name: T('Rangliste', 'Leaderboard'), order: 98 }, { id: 'profil', name: T('Profil', 'Profile'), order: 99 });
  const ENDE = { rangliste: 1, profil: 2 }; // immer ganz hinten, egal was andere eintragen
  const place = () => { const [id, ...p] = location.hash.slice(1).split('/'); return { id: id || 'start', param: p.join('/') }; };
  const isPage = id => id !== 'onkey' && !!pages[id];

  const VON = { start: 'start', 'type-shore': 'spiele', 'click-crater': 'spiele', 'reflex-jungle': 'spiele', 'mind-temple': 'spiele', tipptest: 'start', statistik: 'profil', erfolge: 'profil' }; // Unterseiten und ihr Menüpunkt
  /* Linke Leiste: alle Spiele mit deinem Bestwert. Tippen im Suchfeld filtert, Enter startet den ersten Treffer, Pfeiltasten wandern. */
  let gebaut = false; const klein = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const wert = g => { try { return g.par && CK.bestText ? CK.bestText(g) : ''; } catch { return ''; } };
  const zeile = (g, an, i) => `<a class="l-sp${i === 0 ? ' treffer' : ''}" href="#${g.id}" data-g="${g.id}"${an === g.id ? ' aria-current="page"' : ''}><span>${esc(g.name)}</span><i>${esc(wert(g))}</i></a>`;
  const leiste = an => {
    const box = $('#leiste'); if (!box) return;
    if (!gebaut) {
      gebaut = true; box.innerHTML = `<a class="logo" href="#start">Overheat</a><input id="lsuche" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T('Spiel suchen', 'Find a game')}" aria-label="${T('Spiel suchen', 'Find a game')}"><div id="lliste" role="navigation" aria-label="${T('Spiele', 'Games')}"></div>`;
      const inp = $('#lsuche'); inp.oninput = () => leiste(leiste.an);
      box.addEventListener('keydown', e => {
        const l = [...box.querySelectorAll('.l-sp')], at = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const z = at < 0 ? e.key === 'ArrowDown' ? l[0] : null : l[at + (e.key === 'ArrowDown' ? 1 : -1)]; (z || inp).focus(); }
        else if (e.target === inp && e.key === 'Enter' && !e.repeat && !e.isComposing && inp.value.trim() && l[0]) { e.preventDefault(); const id = l[0].dataset.g; inp.value = ''; inp.blur(); CK.go(id); }
        else if (e.target === inp && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (inp.value) { inp.value = ''; leiste(leiste.an); } else inp.blur(); }
      });
      box.addEventListener('click', e => { if (e.target.closest('.l-sp') && inp.value) { inp.value = ''; leiste(leiste.an); } });
    }
    const q = $('#lsuche').value.trim(), neu = leiste.an !== an, had = box.contains(document.activeElement) && document.activeElement.dataset.g; leiste.an = an; let l;
    if (q) { const k = klein(q); l = CK.search ? CK.search(q) : CK.games.filter(g => klein(g.name).includes(k)); }
    $('#lliste').innerHTML = q ? l.length ? l.map((g, i) => zeile(g, an, i)).join('') : `<p class="l-leer">${T('Kein Spiel heißt so.', 'No game matches.')}</p>` : CK.gruppen().map(x => `<h2 class="l-gr">${esc(x.name)}<span>${x.games.length}</span></h2>${x.games.map(g => zeile(g, an)).join('')}`).join('');
    if (had) { const f = box.querySelector(`[data-g="${had}"]`); if (f) f.focus({ preventScroll: true }); }
    if (neu && an) { const f = box.querySelector('[aria-current]'); if (f && !box.contains(document.activeElement)) { const r = f.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) box.scrollTop += r.top - innerHeight / 2; } }
  };
  const header = () => {
    const S = CK.S, roh = place().id, wo = byId[roh] || isPage(roh) ? roh : 'start', at = (Object.hasOwn(VON, wo) && VON[wo]) || (/^(waechter|party|chaos|duell)/.test(wo) && !byId[wo] ? 'modi' : byId[wo] ? 'spiele' : wo);
    const items = [...new Map(CK.nav.map(n => [n.id, n])).values()].filter(n => isPage(n.id)).sort((a, b) => (ENDE[a.id] || 0) - (ENDE[b.id] || 0) || (a.order || 0) - (b.order || 0));
    const box = $('#top'), had = box.contains(document.activeElement) && document.activeElement.dataset.f, laut = S.cfg.vol, ton = laut ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound'), spr = EN ? 'Auf Deutsch umschalten' : 'Switch to English';
    const hier = n => at === n ? ' aria-current="page"' : '';
    box.innerHTML = `<a class="logo" href="#start" data-f="logo">Overheat</a>
      <nav aria-label="${T('Seiten', 'Pages')}">${items.map(n => `<a href="#${esc(n.id)}" data-f="${esc(n.id)}"${hier(n.id)}><span>${esc(n.name)}</span></a>`).join('')}</nav>
      <div class="kopfr">${isPage('optionen') ? `<a id="zahn" data-f="zahn" href="#optionen"${hier('optionen')} title="${T('Optionen', 'Options')}" aria-label="${T('Optionen', 'Options')}">${icon('gear')}</a>` : ''}
      <button id="ton" data-f="ton" aria-pressed="${!laut}" aria-label="${ton}" title="${ton}">${icon(laut ? 'sound' : 'mute')}</button>
      <button class="sprache" data-f="spr" title="${spr}" aria-label="${spr}">${EN ? 'EN' : 'DE'}</button></div>`;
    leiste(byId[roh] ? roh : wo === 'start' ? 'tipptest' : '');
    $('.sprache').onclick = () => CK.setLang(EN ? 'de' : 'en');
    $('#ton').onclick = () => { if (S.cfg.vol) { S.cfg.volOld = S.cfg.vol; S.cfg.vol = 0; } else S.cfg.vol = S.cfg.volOld > 0 && S.cfg.volOld <= 100 ? S.cfg.volOld : 40; CK.save(); header(); CK.sound('hit'); emit('sound'); };
    if (had) { const f = box.querySelector(`[data-f="${CSS.escape(had)}"]`); if (f) f.focus({ preventScroll: true }); }
  };
  const emit = CK.emit;
  const go = id => { const t = '#' + (id || 'start'); if (location.hash === t) route(); else location.hash = t; };
  let tag = CK.day();
  const route = () => {
    tag = CK.day();
    run.leave(); let { id, param } = place(); if (!byId[id] && !isPage(id)) id = 'start'; const g = byId[id], root = document.documentElement, play = run.takePlay(id);
    if (g) root.dataset.zone = g.group; else delete root.dataset.zone;
    header();
    if (g) run.showGame(g, play);
    else { let p; try { p = pages[id](param); } catch (e) { console.error(e); p = h(`<section class="page"><h1>${T('Diese Seite lässt sich gerade nicht zeigen', 'This page cannot be shown right now')}</h1><p><a href="#start">${T('Zurück zum Start', 'Back to start')}</a></p></section>`); } $('#app').replaceChildren(p); }
    document.title = g ? g.name + ' · Overheat' : 'Overheat'; scrollTo(0, 0); emit('route', { id, game: g || null, param });
  };
  // CK.abgleich: nur neu zeichnen. Seiten dürfen dabei keine offene Runde abrechnen, sie kann in einem anderen Tab laufen.
  CK.on('sync', () => { if (!run.cur) { CK.abgleich = true; try { route(); } finally { CK.abgleich = false; } } else { header(); if (run.cur.state === 'idle') run.paintHead(); } });

  const boot = () => {
    CK.applySet(); addEventListener('hashchange', route);
    // Gesamtzähler nur im Spiel; gespeichert wird beim Rundenende und beim Verlassen.
    addEventListener('pointerdown', e => { if (run.cur && e.target.closest('.stage')) CK.S.clicks++; }, true);
    addEventListener('keydown', e => {
      const cur = run.cur, el = e.target.closest ? e.target : document.body;
      if (cur && !e.repeat && e.key.length === 1) CK.S.keys++;
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal')) return; // offene Dialoge regeln ihre Tasten selbst
      const field = el.closest('input:not(.typer),textarea,select');
      if (e.key === 'Escape' && !e.defaultPrevented) { if (field && !cur) return field.blur(); if (location.hash.slice(1) && location.hash !== '#start') { e.preventDefault(); return go(cur && cur.g.id !== 'tipptest' ? 'spiele' : ''); } }
      if (cur) {
        const over = cur.state === 'result'; if ((over || cur.state === 'taken') && e.key === ' ' && !el.closest('button,a,input')) e.preventDefault(); // Weiterhämmern soll nicht scrollen
        const waited = over && performance.now() - cur.resultAt > 700, lock = cur.play && cur.play.noRestart;
        if (e.key === 'Tab' && !e.shiftKey && (cur.state === 'playing' || over)) { e.preventDefault(); if (!e.repeat && (cur.state === 'playing' || waited) && !lock) run.mount(); }
        else if (e.key === 'Enter' && !e.repeat && waited && !lock && !el.closest('button,a,input')) { e.preventDefault(); run.mount(); }
        return;
      }
      if (!pages.onkey || e.repeat || field) return; pages.onkey(e);
    });
    // Wer beim Rechtsklicken über das Rundenende hinaus klickt, soll kein Browser-Menü bekommen.
    addEventListener('contextmenu', e => { const c = run.cur; if (c && c.state === 'result' && performance.now() - c.resultAt < 1200 && e.target.closest('.stage')) e.preventDefault(); });
    addEventListener('pagehide', CK.autosave); document.addEventListener('visibilitychange', () => document.hidden ? CK.autosave() : CK.touch());
    emit('boot'); route();
    // Über Mitternacht offen: Seiten, die den heutigen Tag zeigen, neu aufbauen
    setInterval(() => { if (document.hidden || run.cur || tag === CK.day() || !['daily', 'start', 'profil'].includes(place().id) || document.querySelector('.modal,dialog[open]') || document.activeElement.matches('input,textarea,select')) return; route(); }, 15000);
    // Canvas-Schrift lädt der Browser nicht von selbst: anstoßen und die Bühnen danach neu zeichnen lassen
    const schrift = () => { if (document.fonts) Promise.all(['500 40px Rubik', '500 20px "Roboto Mono"'].map(f => document.fonts.load(f))).then(r => r.flat().length && dispatchEvent(new Event('resize'))).catch(() => { }); };
    if (document.readyState === 'complete') schrift(); else addEventListener('load', () => setTimeout(schrift));
  };
  Object.assign(CK, { header, go, route, boot });
}
