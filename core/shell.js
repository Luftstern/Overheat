/* Rahmen: Kopfzeile, Navigation (oben, am Handy unten), Seitenwechsel, Tasten, Start. */
{
  const CK = window.CK, { T, EN, $, esc, h, num, pages, byId, HEAT } = CK, run = CK._run; delete CK._run;
  const calm = CK.calm;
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
  /* Die Markierung (Pseudo-Element) gleitet vom alten zum neuen Platz. Bricht die Bewegung ab, steht sie trotzdem richtig. */
  const gleit = (el, von, nach, pseudoElement, achse = 'x') => { if (!el || !von || calm() || document.hidden || !el.animate || !el.offsetParent) return false; el.animate([{ translate: achse === 'x' ? `${von.x - nach.x}px` : `0 ${von.y - nach.y}px`, ...(achse === 'x' ? { width: von.w + 'px' } : {}) }, { translate: '0', ...(achse === 'x' ? { width: nach.w + 'px' } : {}) }], { pseudoElement, duration: 160, easing: 'cubic-bezier(.2,.7,.3,1)' }); return true; };

  /* Linke Leiste: alle Spiele mit deinem Bestwert und vier Strichen für die Medaille. Oben Gemerktes und zuletzt Gespieltes, Gruppen lassen sich zuklappen (CK.S.data.leiste.zu).
     Tippen im Suchfeld filtert, Enter startet den ersten Treffer, Pfeiltasten wandern. */
  let gebaut = false, frisch = ''; const klein = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const versuch = f => { try { return f() || ''; } catch { return ''; } }, wert = g => versuch(() => g.par && CK.bestText(g));
  const zu = () => { const z = (CK.S.data.leiste || {}).zu; return z && typeof z === 'object' ? z : {}; };
  const zeile = (g, an, i, kurz) => { const w = wert(g), m = w && versuch(() => CK.medal(g)), tip = w && versuch(() => [CK.MEDALS[m], CK.nextText(g)].filter(Boolean).join(', ')); return `<a class="l-sp${i === 0 ? ' treffer' : ''}${an === g.id && kurz ? ' hier' : ''}" href="#${g.id}" data-g="${g.id}"${an === g.id && !kurz ? ' aria-current="page"' : ''}${tip ? ` title="${esc(tip)}"` : ''}><span>${esc(g.name)}</span><i>${esc(w)}</i>${w ? versuch(() => CK.medalSvg(m)) : ''}</a>`; };
  // Zugeklappt bleibt nur das offene Spiel sichtbar
  const block = (id, name, l, an, kurz) => { const weg = zu()[id], w = l.filter(g => g.par), n = w.filter(CK.plays).length; return `<h2 class="l-gr"><button type="button" data-gr="${id}" aria-expanded="${!weg}">${esc(name)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 4.500L6 8l3.500-3.500"/></svg>${kurz ? '' : `<span title="${T(`${n} von ${w.length} mit Rekord`, `${n} of ${w.length} with a record`)}">${n}/${w.length}</span>`}</button></h2>${l.map(g => zeile(g, an, -1, kurz)).map((z, i) => weg && (kurz || l[i].id !== an) ? z.replace('<a ', '<a hidden ') : z).join('')}`; };
  const suchen = e => { if (e.detail) e.currentTarget.blur(); if (CK.palette) CK.palette(); };
  const leiste = an => {
    const box = $('#leiste'); if (!box) return;
    if (!gebaut) {
      gebaut = true; const suche = T('Spiel suchen', 'Find a game'), alles = T('Spiele, Seiten und Paletten durchsuchen', 'Search games, pages and palettes');
      box.innerHTML = `<a class="logo" href="#start">Overheat</a><div class="l-such"><input id="lsuche" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${suche}" aria-label="${suche}"><button type="button" title="${alles}" aria-label="${alles}"><kbd>${/Mac|iP(hone|ad)/.test(navigator.platform || '') ? '⌘' : T('Strg', 'Ctrl')} K</kbd></button></div><div id="lkurz"></div><div id="lliste" role="navigation" aria-label="${T('Spiele', 'Games')}"></div>`;
      const inp = $('#lsuche'); inp.oninput = () => leiste(leiste.an); $('.l-such button').onclick = suchen;
      box.addEventListener('keydown', e => {
        const l = [...box.querySelectorAll('.l-sp:not([hidden])')], at = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const z = at < 0 ? e.key === 'ArrowDown' ? l[0] : null : l[at + (e.key === 'ArrowDown' ? 1 : -1)]; (z || inp).focus(); }
        else if (e.target === inp && e.key === 'Enter' && !e.repeat && !e.isComposing && inp.value.trim() && l[0]) { e.preventDefault(); const id = l[0].dataset.g; inp.value = ''; inp.blur(); CK.go(id); }
        else if (e.target === inp && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (inp.value) { inp.value = ''; leiste(leiste.an); } else inp.blur(); }
      });
      box.addEventListener('click', e => {
        if (e.target.closest('.l-sp') && inp.value) { inp.value = ''; leiste(leiste.an); }
        const b = e.target.closest('[data-gr]'); if (!b) return; if (e.detail) b.blur(); // sonst klappt die Leertaste im Spiel die Gruppe zu
        const id = b.dataset.gr, z = { ...zu() }, auf = z[id]; if (auf) delete z[id]; else z[id] = 1;
        CK.S.data.leiste = { ...CK.S.data.leiste, zu: z }; CK.save(); leiste(leiste.an);
        if (auf && CK.fx) { const l = []; for (let n = $(`[data-gr="${id}"]`, box).parentElement.nextElementSibling; n && n.matches('.l-sp'); n = n.nextElementSibling) l.push(n); CK.fx.rein(l, 12); }
      });
    }
    const q = $('#lsuche').value.trim(), neu = leiste.an !== an, fok = box.contains(document.activeElement) && document.activeElement, had = fok && (fok.dataset.gr ? `[data-gr="${fok.dataset.gr}"]` : fok.dataset.g ? `#${fok.parentElement.id} [data-g="${fok.dataset.g}"]` : ''); leiste.an = an; let l;
    const ort = () => { const f = $('#lliste [aria-current]'); return f && { x: 0, y: f.offsetTop }; }, von = ort();
    if (q) { const k = klein(q); l = CK.search ? CK.search(q) : CK.games.filter(g => klein(g.name).includes(k)); }
    $('#lliste').innerHTML = q ? l.length ? l.map((g, i) => zeile(g, an, i)).join('') : `<p class="l-leer">${T('Kein Spiel heißt so.', 'No game matches.')}</p>` : CK.gruppen().map(x => block(x.id, x.name, x.games, an)).join('');
    const fav = q || !CK.isFav ? [] : CK.games.filter(CK.isFav), letzte = q || !CK.recentGames ? [] : CK.recentGames().filter(g => !fav.includes(g)).slice(0, 3);
    $('#lkurz').innerHTML = (fav.length ? block('gemerkt', T('Gemerkt', 'Saved'), fav, an, true) : '') + (letzte.length ? block('zuletzt', T('Zuletzt gespielt', 'Recently played'), letzte, an, true) : '');
    if (had) { const f = $(had, box); if (f) f.focus({ preventScroll: true }); }
    if (neu && an) {
      const f = $('#lliste [aria-current]'); if (f && gleit(f, von, ort(), '::before', 'y')) f.animate([{ backgroundColor: 'transparent', color: 'var(--ink)' }, { backgroundColor: 'transparent', color: 'var(--acci)' }], 160);
      if (f && !box.contains(document.activeElement)) { const r = f.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) box.scrollTop += r.top - innerHeight / 2; }
    }
    if (frisch && CK.fx) for (const f of box.querySelectorAll(`[data-g="${frisch}"] i`)) CK.fx.pop(f, 2);
  };
  CK.on('finish', r => { if (r.valid && (r.isNew || r.first)) { frisch = r.g.id; setTimeout(() => { frisch = ''; }); } }); // neuer Wert federt in der Leiste kurz auf
  const header = () => {
    const S = CK.S, roh = place().id, wo = byId[roh] || isPage(roh) ? roh : 'start', at = (Object.hasOwn(VON, wo) && VON[wo]) || (/^(waechter|party|chaos|duell)/.test(wo) && !byId[wo] ? 'modi' : byId[wo] ? 'spiele' : wo);
    const items = [...new Map(CK.nav.map(n => [n.id, n])).values()].filter(n => isPage(n.id)).sort((a, b) => (ENDE[a.id] || 0) - (ENDE[b.id] || 0) || (a.order || 0) - (b.order || 0));
    const marke = () => { const a = $('#top nav [aria-current]'); return a && { x: a.offsetLeft, w: a.offsetWidth, id: a.dataset.f }; }, von = marke();
    const box = $('#top'), had = box.contains(document.activeElement) && document.activeElement.dataset.f, laut = S.cfg.vol, ton = laut ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound'), spr = EN ? 'Auf Deutsch umschalten' : 'Switch to English';
    const hier = n => at === n ? ' aria-current="page"' : '';
    box.innerHTML = `<a class="logo" href="#start" data-f="logo">Overheat</a>
      <nav aria-label="${T('Seiten', 'Pages')}">${items.map(n => `<a href="#${esc(n.id)}" data-f="${esc(n.id)}"${hier(n.id)}><span>${esc(n.name)}</span></a>`).join('')}</nav>
      <div class="kopfr"><button id="suchen" data-f="suchen" title="${T('Suchen', 'Search')}" aria-label="${T('Suchen', 'Search')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10.500a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0zM15.500 15.500L21 21"/></svg></button>
      ${isPage('optionen') ? `<a id="zahn" data-f="zahn" href="#optionen"${hier('optionen')} title="${T('Optionen', 'Options')}" aria-label="${T('Optionen', 'Options')}">${icon('gear')}</a>` : ''}
      <button id="ton" data-f="ton" aria-pressed="${!laut}" aria-label="${ton}" title="${ton}">${icon(laut ? 'sound' : 'mute')}</button>
      <button class="sprache" data-f="spr" title="${spr}" aria-label="${spr}">${EN ? 'EN' : 'DE'}</button></div>`;
    const nach = marke(); if (von && nach && von.id !== nach.id) gleit($('#top nav [aria-current]'), von, nach, '::after');
    leiste(byId[roh] ? byId[roh].id : wo === 'start' ? 'tipptest' : ''); farben(); $('#suchen').onclick = suchen;
    $('.sprache').onclick = () => CK.setLang(EN ? 'de' : 'en');
    $('#ton').onclick = () => { if (S.cfg.vol) { S.cfg.volOld = S.cfg.vol; S.cfg.vol = 0; } else S.cfg.vol = S.cfg.volOld > 0 && S.cfg.volOld <= 100 ? S.cfg.volOld : 40; CK.save(); header(); CK.sound('hit'); emit('sound'); regler(); };
    if (had) { const f = box.querySelector(`[data-f="${CSS.escape(had)}"]`); if (f) f.focus({ preventScroll: true }); }
  };
  const emit = CK.emit;
  // Reiter und Adresszeile des Browsers nehmen die Farben der Palette an
  let satz = ''; const farben = () => { const f = CK.farbe, k = f('bg') + f('acc'); if (k === satz) return; satz = k; $('meta[name=theme-color]').content = f('bg'); $('link[rel=icon]').href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${f('acc')}"/><circle cx="16" cy="16" r="7.500" fill="none" stroke="${f('acci')}" stroke-width="5"/></svg>`); };
  // Schieberegler sind nur bis zu ihrem Wert gefüllt
  const regler = () => { for (const r of document.querySelectorAll('input[type=range]')) { const a = +r.min || 0, k = (r.value - a) / ((+r.max || 100) - a); r.style.setProperty('--v', k); } };
  const go = id => { const t = '#' + (id || 'start'); if (location.hash === t) route(); else location.hash = t; };
  /* Zurück (Browser oder Esc) landet auf langen Seiten dort, wo man war. Ein Eintrag im Verlauf, der schon besucht war, trägt history.state. */
  const LANG = ['spiele', 'rangliste', 'profil', 'statistik', 'erfolge'], hoehe = {}; let seite = '', esc0 = false;
  const besucht = () => { const war = !!history.state || esc0; esc0 = false; try { if (!history.state) history.replaceState(1, ''); } catch { } return war; };
  let tag = CK.day();
  const route = () => {
    const zurueck = besucht(); tag = CK.day();
    run.leave(); let { id, param } = place(); if (!byId[id] && !isPage(id)) id = 'start'; const g = byId[id], root = document.documentElement, play = run.takePlay(id);
    if (g) root.dataset.zone = g.group; else delete root.dataset.zone;
    header();
    if (g) run.showGame(g, play);
    else { let p; try { p = pages[id](param); } catch (e) { console.error(e); p = h(`<section class="page"><h1>${T('Diese Seite lässt sich gerade nicht zeigen', 'This page cannot be shown right now')}</h1><p><a href="#start">${T('Zurück zum Start', 'Back to start')}</a></p></section>`); } $('#app').replaceChildren(p); }
    const n = CK.nav.filter(n => n.id === id).pop(); document.title = g ? g.name + ' · Overheat' : n && id !== 'start' ? n.name + ' · Overheat' : 'Overheat'; seite = id; scrollTo(0, zurueck && LANG.includes(id) && hoehe[id] || 0); regler(); emit('route', { id, game: g || null, param });
  };
  // CK.abgleich: nur neu zeichnen. Seiten dürfen dabei keine offene Runde abrechnen, sie kann in einem anderen Tab laufen.
  CK.on('sync', () => { if (!run.cur) { CK.abgleich = true; try { route(); } finally { CK.abgleich = false; } } else { header(); if (run.cur.state === 'idle') run.paintHead(); } });

  const boot = () => {
    CK.applySet(); addEventListener('hashchange', route); $('.skip').textContent = T('Zum Inhalt', 'Skip to content');
    try { history.scrollRestoration = 'manual'; } catch { }
    addEventListener('scroll', () => { hoehe[seite] = scrollY; }, { passive: true }); addEventListener('input', e => { if (e.target.type === 'range') regler(); });
    addEventListener('click', e => { if (e.target.closest && e.target.closest('.fav')) leiste(leiste.an); }); // gerade gemerkt oder vergessen
    // Gesamtzähler nur im Spiel; gespeichert wird beim Rundenende und beim Verlassen.
    addEventListener('pointerdown', e => { if (run.cur && e.target.closest('.stage')) CK.S.clicks++; }, true);
    addEventListener('keydown', e => {
      const cur = run.cur, el = e.target.closest ? e.target : document.body;
      if (cur && !e.repeat && e.key.length === 1) CK.S.keys++;
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal')) return; // offene Dialoge regeln ihre Tasten selbst
      const field = el.closest('input:not(.typer),textarea,select');
      if (e.key === 'Escape' && !e.defaultPrevented) { if (field && !cur) return field.blur(); if (location.hash.slice(1) && location.hash !== '#start') { e.preventDefault(); esc0 = !!cur; return go(cur && cur.g.id !== 'tipptest' ? 'spiele' : ''); } }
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
