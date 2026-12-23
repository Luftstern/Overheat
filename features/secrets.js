/* Befehlspalette (Strg+K), Tastenhilfe (?) und Geheimnisse. Gefundenes steht in CK.S.data.secrets = {name: zeitpunkt}. */
{
  const CK = window.CK, { T, h, esc } = CK, P = CK.progress;
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const store = () => P.store('secrets');

  /* ---------- Geheimnisse ---------- */
  const FOUND = [
    ['konami', '↑↑', T('Alte Schule', 'Old School'), T('Hoch, hoch, runter, runter und so weiter', 'Up, up, down, down and so on')],
    ['overheat', 'O', T('Beim Namen', 'By Name'), T('Tipp den Namen dieser Website', 'Type the name of this website')],
    ['krakatau', '50', T('Kernschmelze', 'Meltdown'), T('Klick 50-mal auf das Logo', 'Click the logo 50 times')],
    ['mitternacht', '0:00', T('Nachtschicht', 'Night Shift'), T('Beende eine Runde zwischen Mitternacht und ein Uhr', 'Finish a round between midnight and one o’clock')],
    ['echo', '=', T('Echo', 'Echo'), T('Triff deinen Rekord ganz genau noch einmal', 'Match your own record exactly')]
  ];
  for (const [id, ic, name, txt] of FOUND) P.add('x_' + id, ic, name, txt, () => [store()[id] ? 1 : 0, 1], true);
  const hasSecret = id => !!store()[id];
  const secret = id => { if (hasSecret(id) || !FOUND.some(f => f[0] === id)) return false; store()[id] = Date.now(); CK.checkAch(); CK.save(); CK.header(); return true; };
  const closeDialogs = () => { for (const d of document.querySelectorAll('dialog[open]')) d.dispatchEvent(new Event('cancel', { cancelable: true })); };
  // Hitzewelle quer über den Bildschirm
  const big = () => { CK.sound('erupt', 1); for (let i = 0; i < 7; i++) setTimeout(() => fx('heiss', innerWidth * (i + .5) / 7, innerHeight * (.55 + .3 * Math.sin(i * 1.9)), .95, 150), CK.calm() ? 0 : i * 70); };
  const story = (title, text, theme) => {
    const el = h(`<div class="f-rank"><h2>${title}</h2><p>${text}</p><div class="acts">${theme ? `<button class="btn go" data-t>${T('Palette benutzen', 'Use the palette')}</button>` : ''}<button class="btn${theme ? '' : ' go'}" data-x>${T('Weiter', 'Continue')}</button></div></div>`), m = CK.modal(el, { label: title, wait: 700 });
    el.querySelector('[data-x]').onclick = () => m.close(); const b = el.querySelector('[data-t]'); if (b) b.onclick = () => { CK.S.cfg.set = theme; CK.applySet(); CK.save(); m.close(); };
  };
  const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kon = 0, word = '';
  const called = () => { word = ''; closeDialogs(); const neu = secret('overheat'); big(); if (neu) story('Overheat', T('Du hast den Namen getippt. Dafür gibt es einen Titel, er liegt in deinem Profil.', 'You typed the name. That earns you a title, waiting in your profile.')); };
  addEventListener('keydown', e => {
    if (CK.cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey) { kon = 0; word = ''; return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Shift') return;
    kon = k === KONAMI[kon] ? kon + 1 : k === 'ArrowUp' ? (kon === 2 ? 2 : 1) : 0;
    if (kon === KONAMI.length) { kon = 0; e.preventDefault(); e.stopPropagation(); closeDialogs(); const neu = secret('konami'); big(); if (neu) story(T('Alte Schule', 'Old School'), T('30 Leben gibt es hier nicht, aber einen Titel. Er liegt in deinem Profil.', 'There are no 30 lives here, but there is a title. It is waiting in your profile.')); return; }
    if (k.length === 1) { word = (word + k).slice(-8); if (word === 'overheat') { e.preventDefault(); e.stopPropagation(); called(); } }
  }, true);
  // Bildschirmtastaturen melden keine Tasten, dort zählt das Suchfeld.
  addEventListener('input', e => { if (!CK.cur && e.target.matches && e.target.matches('dialog input,.f-pal input,#suche') && /overheat$/i.test(e.target.value)) { const v = e.target; v.value = ''; called(); } }, true);
  // 50 Klicks aufs Logo. Es wird dabei Stufe für Stufe heißer und kühlt nach einer Pause wieder ab.
  let hits = 0, kalt = 0; const farbe = el => { el.style.color = hits > 4 ? CK.heatText(hits / 50) : ''; };
  addEventListener('click', e => {
    const logo = e.target.closest && e.target.closest('.logo,[data-volcano]'); if (!logo || document.body.classList.contains('playing')) return; hits++; farbe(logo); clearTimeout(kalt); kalt = setTimeout(() => { hits = 0; for (const l of document.querySelectorAll('.logo')) farbe(l); }, 4000);
    if (hits !== 50) return; hits = 0; farbe(logo);
    const neu = secret('krakatau'); big(); if (neu) story(T('Kernschmelze', 'Meltdown'), T('50 Klicks auf das Logo. Dafür bekommst du eine Palette, die sonst nirgends auftaucht, und einen Titel im Profil.', '50 clicks on the logo. That gets you a palette that shows up nowhere else, and a title in your profile.'), 'krakatau');
  }, true);
  CK.on('finish', r => { if (!r.valid) return; if (new Date().getHours() === 0) secret('mitternacht'); if (!r.first && r.old !== undefined && r.score === r.old && r.g.par) secret('echo'); });

  /* ---------- Tastenhilfe ---------- */
  const mac = /Mac|iP(hone|ad)/.test(navigator.platform || ''), CTRL = mac ? '⌘' : T('Strg', 'Ctrl');
  const keysHelp = () => {
    if (document.querySelector('.modal')) return;
    const rows = [[`<kbd>${CTRL}</kbd> <kbd>K</kbd>`, T('Alles durchsuchen: Spiele, Seiten, Paletten', 'Search everything: games, pages, palettes')], ['<kbd>/</kbd>', T('Spiel nach Namen suchen', 'Find a game by name')], ['<kbd>Tab</kbd>', T('Im Spiel: Runde neu starten', 'In a game: restart the round')], ['<kbd>Enter</kbd>', T('Nach der Runde: nochmal', 'After the round: play again')], ['<kbd>Esc</kbd>', T('Spiel verlassen, Fenster schließen', 'Leave the game, close a window')], ['<kbd>?</kbd>', T('Diese Hilfe', 'This help')]];
    const el = h(`<div class="f-keys"><h2>${T('Tasten', 'Keys')}</h2><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="acts"><button class="btn go">${T('Schließen', 'Close')}</button></div></div>`), m = CK.modal(el, { label: T('Tasten', 'Keys') }); el.querySelector('.btn').onclick = () => m.close();
  };

  /* ---------- Befehlspalette ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  const items = () => {
    const page = (id, name, more = '') => CK.pages[id] && { name, sub: T('Seite', 'Page'), more, go: () => CK.go(id) }, act = (name, go, more = '') => ({ name, sub: T('Aktion', 'Action'), more, go });
    const S = CK.S, games = CK.games.map(g => ({ name: g.name, id: g.id, sub: CK.zones[g.group], q: g.par && CK.bestRatio ? CK.bestRatio(g) : 0, more: `${g.id} ${g.desc || ''} ${(g.tags || []).join(' ')}`, go: () => CK.go(g.id) }));
    return [
      page('start', T('Start', 'Home'), 'startseite home hauptseite'), page('daily', T('Tageslauf', 'Daily Run'), 'heute today challenge tag serie bonus aufgaben ziele'), act(T('Anstieg starten', 'Start a Climb'), () => CK.modes.run(), 'mix lauf run'), act(T('Zufälliges Spiel', 'Random game'), () => { const l = CK.games.filter(g => g.par); CK.go(l[Math.floor(Math.random() * l.length)].id); }, 'random wuerfel'),
      ...games,
      page('spiele', T('Alle Spiele', 'All games'), 'bibliothek library'), page('modi', T('Alle Modi', 'All modes'), 'gegen dich duell pruefung against yourself trial freund link herausforderung challenge'),
      page('waechter', T('Fünf Kerne', 'Five Cores'), 'boss bosse kampagne kern core schwarm masse nachbild gefuege nullpunkt swarm mass afterimage lattice zero kampf fight'), page('party', T('Runde an einem Gerät', 'Party on one device'), 'freunde mehrspieler multiplayer zusammen friends'), page('chaos', T('Chaos', 'Chaos'), 'regeln gespiegelt dunkel rules mirrored'),
      ...[['type', 'type-shore'], ['click', 'click-crater'], ['reflex', 'reflex-jungle'], ['mind', 'mind-temple']].map(([z, id]) => page(id, T(`Bereich ${CK.zones[z]}`, `Area ${CK.zones[z]}`), 'gebiet area')),
      CK.pages.optionen && { ...page('optionen', T('Konto und Anmeldung', 'Account and sign-in'), 'google anmelden login konto account sicherung backup sign in'), go: () => CK.go('optionen/konto') }, page('rangliste', T('Rangliste', 'Leaderboard')), page('profil', T('Profil', 'Profile'), 'titel avatar muster pattern'), page('statistik', T('Statistik', 'Statistics')), page('erfolge', T('Erfolge', 'Achievements')), page('optionen', T('Optionen', 'Options'), 'einstellungen settings'),
      act(S.cfg.vol ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound'), () => { const b = document.querySelector('#ton'); if (b) b.click(); }, 'sound lautstaerke'),
      act(CK.EN ? 'Auf Deutsch umschalten' : 'Switch to English', () => CK.setLang(CK.EN ? 'de' : 'en'), 'sprache language englisch deutsch'), act(T('Tasten anzeigen', 'Show keys'), () => setTimeout(keysHelp, 0), 'hilfe help shortcuts'),
      ...CK.themes.filter(t => CK.unlocked(t)).map(t => ({ name: T(`Palette ${t.name}`, `${t.name} palette`), sub: S.cfg.set === t.id ? T('Aktiv', 'Active') : T('Palette', 'Palette'), pal: (CK.heatPalettes || {})[t.id], more: 'farbe color design theme', go: () => { S.cfg.set = t.id; CK.applySet(); CK.save(); if (!CK.cur) CK.route(); } }))
    ].filter(Boolean);
  };
  const score = (x, q) => { const n = norm(x.name); if (n.startsWith(q)) return 4; if (n.split(/[\s:,-]+/).some(w => w.startsWith(q))) return 3; if (n.includes(q)) return 2; const all = norm(`${x.name} ${x.sub} ${x.more || ''}`); return q.split(/\s+/).every(w => all.includes(w)) ? 1 : 0; };
  let pal = null;
  const palette = (text = '') => {
    if (pal) { pal.close(); return; } if (document.body.classList.contains('playing') || document.querySelector('.modal,dialog[open]')) return;
    const all = items(); let list = [], at = 0;
    const el = h(`<div class="f-pal"><div class="f-feld"><input type="text" role="combobox" aria-expanded="true" aria-controls="f-treffer" aria-autocomplete="list" aria-label="${T('Alles durchsuchen', 'Search everything')}" placeholder="${T('Spiel, Seite oder Palette', 'Game, page or palette')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn small ghost" aria-label="${T('Schließen', 'Close')}">Esc</button></div><ul id="f-treffer" role="listbox" aria-label="${T('Treffer', 'Results')}"></ul></div>`), inp = el.querySelector('input'), ul = el.querySelector('ul');
    const mark = scroll => { [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', i === at)); const li = ul.children[at]; if (li && li.id) { inp.setAttribute('aria-activedescendant', li.id); if (scroll) li.scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant'); };
    const run = x => { m.close(); x.go(); };
    const draw = () => {
      const q = norm(inp.value.trim()); list = q ? all.map((x, i) => ({ x, s: score(x, q), i })).filter(o => o.s).sort((a, b) => b.s - a.s || a.i - b.i).map(o => o.x) : all; at = 0; ul.scrollTop = 0;
      ul.replaceChildren(...(list.length ? list.map((x, i) => { const li = h(`<li role="option" id="f-o${i}">${x.id ? CK.cover(x.id) : '<i class="f-ohne"></i>'}<b>${esc(x.name)}</b>${x.pal ? `<i style="background:linear-gradient(90deg,${x.pal.join(',')})"></i>` : x.q > 0 ? `<i class="q"><i style="width:${Math.min(100, x.q * 100)}%;background:${CK.heat(Math.min(1, x.q))}"></i></i>` : ''}<span>${esc(x.sub)}</span></li>`); li.onclick = () => run(x); li.onpointermove = () => { if (at !== i) { at = i; mark(); } }; return li; }) : [h(`<li class="nix" role="presentation">${T('Nichts gefunden.', 'Nothing found.')}</li>`)])); mark();
    };
    inp.oninput = draw; inp.onkeydown = e => { if (e.isComposing) return; const n = list.length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { at = (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(true); } } else if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); if (list[at]) run(list[at]); } };
    const m = pal = CK.modal(el, { label: T('Alles durchsuchen', 'Search everything'), cls: 'f-pm', onClose() { pal = null; } }); el.querySelector('button').onclick = () => m.close(); inp.value = text; draw(); inp.focus();
  };
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) palette(); return; }
    const c = CK.cur; if (e.key !== '?' || e.ctrlKey || e.metaKey || e.repeat || (c && c.state !== 'result') || document.querySelector('dialog[open]') || (e.target.closest && e.target.closest('input,textarea,select'))) return; e.preventDefault(); e.stopPropagation(); keysHelp();
  }, true);
  CK.palette = palette; if (CK.header) CK.header(); // Suchknopf in der Kopfzeile zeichnet der Kern

  Object.assign(CK, { secret, hasSecret, palette, keysHelp });
  CK.css(`
.f-pm{place-items:start center;padding-top:min(11vh,100px)}.modal.f-pm>*{max-width:720px;padding:0;overflow:hidden}.f-pal{display:flex;flex-direction:column;max-height:min(74vh,660px)}.f-feld{display:flex;align-items:center;gap:12px;padding:12px 14px 12px 24px;border-bottom:1px solid var(--line)}.f-feld input{flex:1;border:0;background:none;font-size:24px;font-weight:600;letter-spacing:-.015em;min-height:52px;outline:0;color:var(--weiss)}.f-feld input::placeholder{color:var(--mute);opacity:1;font-weight:500}
.f-pal ul{list-style:none;margin:0;padding:8px 0;overflow:auto;overscroll-behavior:contain}.f-pal li .cover,.f-ohne{grid-column:1!important;width:38px;height:44px!important;object-position:50% 45%}.f-pal li{display:grid;grid-template-columns:38px minmax(0,1fr) 90px minmax(80px,auto);align-items:center;gap:16px;padding:4px 24px;min-height:44px;cursor:pointer;scroll-margin:8px;color:var(--mute)}.f-pal li b{grid-column:2;font-weight:500;color:var(--ink);line-height:1.25}.f-pal li>i{grid-column:3;height:8px;display:block}.f-pal li .q{background:var(--line);height:4px}.f-pal .q i{display:block;height:100%}.f-pal li span{grid-column:4;font-size:15px;text-align:right}.f-pal li[aria-selected=true]{background:var(--c3);color:var(--ink)}.f-pal li[aria-selected=true] b{color:var(--weiss);font-weight:600}.f-pal .nix{cursor:default;display:block;padding:12px 24px}
.f-keys dl{margin:18px 0 24px;border-top:1px solid var(--line)}.f-keys dl div{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;align-items:center;min-height:44px;border-bottom:1px solid var(--line)}.f-keys dd{margin:0}.f-keys dt{color:var(--mute)}
@media(max-width:480px){.f-pal li{grid-template-columns:38px minmax(0,1fr) auto;padding-inline:16px}.f-pal li>i:not(.f-ohne){display:none}.f-pal li span{grid-column:3}.f-feld{padding-left:16px}.f-feld input{font-size:20px}}`);
}
