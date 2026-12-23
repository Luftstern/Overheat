/* Rahmen: Kopfzeile, Navigation (oben, am Handy unten), Seitenwechsel, Tasten, Start. */
{
  const CK = window.CK, { T, EN, $, esc, h, num, pages, byId, HEAT } = CK, run = CK._run; delete CK._run;
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  // Wer einen Eintrag ändern will, schiebt einen mit gleicher id nach. Angezeigt wird nur, was auch eine Seite hat.
  CK.nav.push({ id: 'start', name: T('Tippen', 'Typing'), order: 0 }, { id: 'spiele', name: T('Spiele', 'Games'), order: 10 }, { id: 'rangliste', name: T('Rangliste', 'Leaderboard'), order: 98 }, { id: 'profil', name: T('Profil', 'Profile'), order: 99 });
  const ENDE = { rangliste: 1, profil: 2 }; // immer ganz hinten, egal was andere eintragen
  const place = () => { const [id, ...p] = location.hash.slice(1).split('/'); return { id: id || 'start', param: p.join('/') }; };
  const isPage = id => id !== 'onkey' && !!pages[id];

  const VON = { start: 'start', 'type-shore': 'spiele', 'click-crater': 'spiele', 'reflex-jungle': 'spiele', 'mind-temple': 'spiele', statistik: 'profil', erfolge: 'profil', tipptest: 'start' }; // Unterseiten und ihr Menüpunkt
  const header = () => {
    const S = CK.S, l = CK.level(), rk = CK.rank(l.l), wo = place().id, at = VON[wo] || (/^(waechter|party|chaos|duell)/.test(wo) && !byId[wo] ? 'modi' : byId[wo] ? 'spiele' : wo);
    const items = [...new Map(CK.nav.map(n => [n.id, n])).values()].filter(n => isPage(n.id)).sort((a, b) => (ENDE[a.id] || 0) - (ENDE[b.id] || 0) || (a.order || 0) - (b.order || 0));
    const box = $('#top'), had = box.contains(document.activeElement) && document.activeElement.dataset.f, laut = S.cfg.vol, ton = laut ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound'), spr = EN ? 'Auf Deutsch umschalten' : 'Switch to English';
    const hier = n => at === n ? ' aria-current="page"' : '';
    box.innerHTML = `<a class="logo" href="#start" data-f="logo">Overheat</a>
      <nav aria-label="${T('Seiten', 'Pages')}">${items.map(n => `<a href="#${esc(n.id)}" data-f="${esc(n.id)}"${hier(n.id)}><span>${esc(n.name)}</span></a>`).join('')}</nav>
      <div class="kopfr"><a class="lvl" data-f="lvl" href="#${isPage('profil') ? 'profil' : 'statistik'}" title="${esc(rk.name)}" aria-label="${T(`Level ${l.l}, ${rk.name}, ${num(l.have)} von ${num(l.need)} ${HEAT}`, `Level ${l.l}, ${rk.name}, ${num(l.have)} of ${num(l.need)} ${HEAT}`)}">Level ${l.l}<span class="bar"><i style="width:${l.have / l.need * 100}%"></i></span></a>
      ${CK.palette ? `<button id="suchen" data-f="suchen" title="${T('Strg + K', 'Ctrl + K')}"><span class="wort">${T('Suchen', 'Search')}</span><span class="bild">${icon('search')}</span></button>` : ''}
      ${isPage('optionen') ? `<a id="zahn" data-f="zahn" href="#optionen"${hier('optionen')}><span class="wort">${T('Optionen', 'Options')}</span><span class="bild">${icon('gear')}</span></a>` : ''}
      <button id="ton" data-f="ton" aria-pressed="${!laut}" aria-label="${ton}" title="${ton}">${icon(laut ? 'sound' : 'mute')}</button>
      <button class="sprache" data-f="spr" title="${spr}" aria-label="${spr}">${EN ? 'EN' : 'DE'}</button></div>`;
    $('.sprache').onclick = () => CK.setLang(EN ? 'de' : 'en');
    if (CK.palette) $('#suchen').onclick = () => CK.palette();
    $('#ton').onclick = () => { if (S.cfg.vol) { S.cfg.volOld = S.cfg.vol; S.cfg.vol = 0; } else S.cfg.vol = S.cfg.volOld > 0 && S.cfg.volOld <= 100 ? S.cfg.volOld : 40; CK.save(); header(); CK.sound('hit'); emit('sound'); };
    if (had) { const f = box.querySelector(`[data-f="${CSS.escape(had)}"]`); if (f) f.focus({ preventScroll: true }); }
  };
  const emit = CK.emit;
  const go = id => { const t = '#' + (id || 'start'); if (location.hash === t) route(); else location.hash = t; };
  const route = () => {
    run.leave(); let { id, param } = place(); if (!byId[id] && !isPage(id)) id = 'start'; const g = byId[id], root = document.documentElement, play = run.takePlay(id);
    if (g) root.dataset.zone = g.group; else delete root.dataset.zone;
    header();
    if (g) run.showGame(g, play);
    else { let p; try { p = pages[id](param); } catch (e) { console.error(e); p = h(`<section class="page"><h1>${T('Diese Seite lässt sich gerade nicht zeigen', 'This page cannot be shown right now')}</h1><p><a href="#start">${T('Zurück zum Start', 'Back to start')}</a></p></section>`); } $('#app').replaceChildren(p); }
    document.title = g ? g.name + ' · Overheat' : 'Overheat'; scrollTo(0, 0); emit('route', { id, game: g || null, param });
  };
  CK.on('sync', () => { if (!run.cur) route(); else { header(); if (run.cur.state === 'idle') run.paintHead(); } });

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
  };
  Object.assign(CK, { header, go, route, boot });
}
