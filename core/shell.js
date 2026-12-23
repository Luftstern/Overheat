/* Rahmen: Kopfzeile, Navigation (oben, am Handy unten), Seitenwechsel, Tasten, Start. */
{
  const CK = window.CK, { T, EN, $, esc, h, num, pages, byId, HEAT } = CK, run = CK._run; delete CK._run;
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  // Wer einen Eintrag ändern will, schiebt einen mit gleicher id nach. Angezeigt wird nur, was auch eine Seite hat.
  CK.nav.push({ id: 'start', name: T('Insel', 'Island'), icon: 'home', order: 0 }, { id: 'spiele', name: T('Spiele', 'Games'), icon: 'games', order: 10 }, { id: 'rangliste', name: T('Rangliste', 'Leaderboard'), icon: 'trophy', order: 30 }, { id: 'profil', name: T('Profil', 'Profile'), icon: 'user', order: 40 });
  const place = () => { const [id, ...p] = location.hash.slice(1).split('/'); return { id: id || 'start', param: p.join('/') }; };
  const isPage = id => id !== 'onkey' && !!pages[id];

  const header = () => {
    const S = CK.S, l = CK.level(), rk = CK.rank(l.l), wo = place().id, at = /^(waechter|party|chaos|duell)/.test(wo) && !byId[wo] ? 'modi' : wo, items = [...new Map(CK.nav.map(n => [n.id, n])).values()].filter(n => isPage(n.id)).sort((a, b) => (a.order || 0) - (b.order || 0));
    let em = ''; try { em = CK.art && CK.art.emblem ? CK.art.emblem(rk.i) : ''; } catch { }
    const logo = CK.art && CK.art.logo ? CK.art.logo() : '';
    const box = $('#top'), had = box.contains(document.activeElement) && document.activeElement.dataset.f;
    box.innerHTML = `<a class="logo" href="#start" data-f="logo">${logo}<span>Overheat</span></a>
      <nav aria-label="${T('Seiten', 'Pages')}">${items.map((n, i) => `<a href="#${esc(n.id)}" data-f="${esc(n.id)}"${at === n.id ? ' aria-current="page"' : ''}${i > 5 ? ' class="mehr"' : ''}>${icon(n.icon)}<span>${esc(n.name)}</span></a>`).join('')}</nav>
      <a class="lvl" data-f="lvl" href="#${isPage('profil') ? 'profil' : 'statistik'}" aria-label="${T(`Level ${l.l}, ${rk.name}, ${num(l.have)} von ${num(l.need)} ${HEAT}`, `Level ${l.l}, ${rk.name}, ${num(l.have)} of ${num(l.need)} ${HEAT}`)}">${em}<span>Level ${l.l}</span><span class="bar"><i style="width:${l.have / l.need * 100}%"></i></span></a>
      ${CK.palette ? `<button class="rund" id="suchen" data-f="suchen" aria-label="${T('Alles durchsuchen', 'Search everything')}" title="${T('Suchen', 'Search')}">${icon('search')}</button>` : ''}
      ${isPage('optionen') ? `<a class="rund" id="zahn" data-f="zahn" href="#optionen"${at === 'optionen' ? ' aria-current="page"' : ''} aria-label="${T('Optionen', 'Options')}" title="${T('Optionen', 'Options')}">${icon('gear')}</a>` : ''}
      <button class="rund" id="ton" data-f="ton" aria-pressed="${!S.cfg.vol}" aria-label="${S.cfg.vol ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound')}" title="${S.cfg.vol ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound')}">${icon(S.cfg.vol ? 'sound' : 'mute')}</button>
      <button class="sprache" data-f="spr" lang="${EN ? 'de' : 'en'}" title="${EN ? 'Auf Deutsch umschalten' : 'Switch to English'}" aria-label="${EN ? 'Auf Deutsch umschalten' : 'Switch to English'}"><span${EN ? '' : ' class="an"'}>DE</span><span${EN ? ' class="an"' : ''}>EN</span></button>`;
    box.style.setProperty('--heiz', (l.have / l.need * 100).toFixed(1) + '%');
    $('.sprache').onclick = e => CK.setLang(e.target.closest('.sprache span') ? e.target.textContent.toLowerCase() : EN ? 'de' : 'en'); // Klick auf DE heißt Deutsch, Tastatur schaltet um
    if (CK.palette) $('#suchen').onclick = () => CK.palette();
    $('#ton').onclick = () => { if (S.cfg.vol) { S.cfg.volOld = S.cfg.vol; S.cfg.vol = 0; } else S.cfg.vol = S.cfg.volOld > 0 && S.cfg.volOld <= 100 ? S.cfg.volOld : 40; CK.save(); header(); CK.sound('hit'); emit('sound'); };
    if (had) { const f = box.querySelector(`[data-f="${CSS.escape(had)}"]`); if (f) f.focus({ preventScroll: true }); }
  };
  const STREIF = { rangliste: 'click', modi: 'click', erfolge: 'mind', statistik: 'mind' };
  const emit = CK.emit;
  const go = id => { const t = '#' + (id || 'start'); if (location.hash === t) route(); else location.hash = t; };
  const route = () => {
    run.leave(); const { id, param } = place(), g = byId[id], root = document.documentElement, play = run.takePlay(id);
    if (g) root.dataset.zone = g.group; else delete root.dataset.zone;
    header();
    if (g) run.showGame(g, play);
    else { let p; try { p = (isPage(id) ? pages[id] : pages.start)(param); } catch (e) { console.error(e); p = h(`<section class="page"><h1>${T('Diese Seite lässt sich gerade nicht zeigen', 'This page cannot be shown right now')}</h1><p><a href="#start">${T('Zurück zur Insel', 'Back to the island')}</a></p></section>`); } if (!p.querySelector('.scene')) try { const s = CK.art.scene({ mode: 'strip', zone: STREIF[id] }); s.classList.add('kopfbild'); p.prepend(s); } catch { } $('#app').replaceChildren(p); }
    document.title = g ? g.name + ' · Overheat' : 'Overheat'; scrollTo(0, 0); emit('route', { id: g || isPage(id) ? id : 'start', game: g || null, param });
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
      if (e.key === 'Escape' && !e.defaultPrevented) { if (field && !cur) return field.blur(); if (location.hash.slice(1) && location.hash !== '#start') { e.preventDefault(); return go(''); } }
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
