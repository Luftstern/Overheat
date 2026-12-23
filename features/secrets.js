/* Befehlspalette (Strg+K), Tastenhilfe (?) und Geheimnisse. Gefundenes steht in CK.S.data.secrets = {name: zeitpunkt}. */
{
  const CK = window.CK, { T, h, esc } = CK, P = CK.progress;
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const store = () => P.store('secrets');

  /* ---------- Geheimnisse ---------- */
  const FOUND = [
    ['konami', '↑↑', T('Alte Schule', 'Old School'), T('Hoch, hoch, runter, runter: den Rest kanntest du', 'Up, up, down, down: you knew the rest')],
    ['overheat', 'C', T('Beim Namen gerufen', 'Called by Name'), T('Tipp den Namen dieser Website', 'Type the name of this website')],
    ['krakatau', '1883', '1883', T('Weck den Vulkan mit 50 Klicks', 'Wake the volcano with 50 clicks')],
    ['mitternacht', '0:00', T('Geisterstunde', 'Witching Hour'), T('Beende eine Runde zwischen Mitternacht und ein Uhr', 'Finish a round between midnight and one o’clock')],
    ['echo', '=', T('Echo', 'Echo'), T('Triff deinen Rekord ganz genau noch einmal', 'Match your own record exactly')]
  ];
  for (const [id, ic, name, txt] of FOUND) P.add('x_' + id, ic, name, txt, () => [store()[id] ? 1 : 0, 1], true);
  const hasSecret = id => !!store()[id];
  const secret = id => { if (hasSecret(id) || !FOUND.some(f => f[0] === id)) return false; store()[id] = Date.now(); CK.checkAch(); CK.save(); CK.header(); return true; };
  const closeDialogs = () => { for (const d of document.querySelectorAll('dialog[open]')) d.dispatchEvent(new Event('cancel', { cancelable: true })); };
  const big = () => { CK.sound('erupt', 1); fx('erupt', 1); fx('confetti'); };
  const story = (title, text, theme) => {
    const el = h(`<div class="f-rank"><h2>${title}</h2><p>${text}</p><div class="acts">${theme ? `<button class="btn go" data-t>${T('Theme anziehen', 'Wear the theme')}</button>` : ''}<button class="btn${theme ? '' : ' go'}" data-x>${T('Weiter', 'Continue')}</button></div></div>`), m = CK.modal(el, { label: title, wait: 700 });
    el.querySelector('[data-x]').onclick = () => m.close(); const b = el.querySelector('[data-t]'); if (b) b.onclick = () => { CK.S.cfg.set = theme; CK.applySet(); CK.save(); m.close(); };
  };
  const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kon = 0, word = '';
  const called = () => { word = ''; closeDialogs(); const neu = secret('overheat'); big(); if (neu) story('Overheat!', T('Du hast den Namen gerufen, und der Vulkan hat geantwortet. Der Titel „Clack!“ gehört jetzt dir. Du findest ihn im Profil.', 'You called the name, and the volcano answered. The title “Clack!” is now yours. You will find it in your profile.')); };
  addEventListener('keydown', e => {
    if (CK.cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey) { kon = 0; word = ''; return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Shift') return;
    kon = k === KONAMI[kon] ? kon + 1 : k === 'ArrowUp' ? (kon === 2 ? 2 : 1) : 0;
    if (kon === KONAMI.length) { kon = 0; e.preventDefault(); e.stopPropagation(); closeDialogs(); const neu = secret('konami'); big(); if (neu) story(T('Alte Schule', 'Old School'), T('30 Leben gibt es hier nicht, aber einen Titel: „Schummelkrabbe“. Du findest ihn im Profil.', 'There are no 30 lives here, but there is a title: “Cheat Crab”. You will find it in your profile.')); return; }
    if (k.length === 1) { word = (word + k).slice(-8); if (word === 'overheat') { e.preventDefault(); e.stopPropagation(); called(); } }
  }, true);
  // Bildschirmtastaturen melden keine Tasten, dort zählt das Suchfeld.
  addEventListener('input', e => { if (!CK.cur && e.target.matches && e.target.matches('dialog input,.f-pal input,#suche') && /overheat$/i.test(e.target.value)) { const v = e.target; v.value = ''; called(); } }, true);
  let hits = 0;
  addEventListener('click', e => {
    if (CK.cur || !e.target.closest || !e.target.closest('[data-volcano]')) return; hits++;
    if (hits === 25 && !hasSecret('krakatau')) CK.toast(T('Der Vulkan grummelt.', 'The volcano is grumbling.')); if (hits !== 50) return; hits = 0;
    const neu = secret('krakatau'); big(); if (neu) story('Krakatau, 1883', T('Der Ausbruch des Krakatau war noch in fast 5.000 Kilometern Entfernung zu hören. Deiner schaltet ein geheimes Theme und den Titel „Zeuge von 1883“ frei.', 'The eruption of Krakatoa was heard almost 5,000 kilometres away. Yours unlocks a secret theme and the title “Witness of 1883”.'), 'krakatau');
  }, true);
  CK.on('finish', r => { if (!r.valid) return; if (new Date().getHours() === 0) secret('mitternacht'); if (!r.first && r.old !== undefined && r.score === r.old && r.g.par) secret('echo'); });

  /* ---------- Tastenhilfe ---------- */
  const mac = /Mac|iP(hone|ad)/.test(navigator.platform || ''), CTRL = mac ? '⌘' : T('Strg', 'Ctrl');
  const keysHelp = () => {
    if (document.querySelector('.modal')) return;
    const rows = [[`<kbd>${CTRL}</kbd> <kbd>K</kbd>`, T('Alles durchsuchen: Spiele, Seiten, Themes', 'Search everything: games, pages, themes')], [T('Buchstabe', 'Any letter'), T('Auf der Insel: Spiel nach Namen suchen', 'On the island: find a game by name')], ['<kbd>Tab</kbd>', T('Im Spiel: Runde neu starten', 'In a game: restart the round')], ['<kbd>Enter</kbd>', T('Nach der Runde: nochmal', 'After the round: play again')], ['<kbd>Esc</kbd>', T('Zurück zur Insel, Fenster schließen', 'Back to the island, close a window')], ['<kbd>?</kbd>', T('Diese Hilfe', 'This help')]];
    const el = h(`<div class="f-keys"><h2>${T('Tasten', 'Keys')}</h2><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="acts"><button class="btn go">${T('Schließen', 'Close')}</button></div></div>`), m = CK.modal(el, { label: T('Tasten', 'Keys') }); el.querySelector('.btn').onclick = () => m.close();
  };

  /* ---------- Befehlspalette ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  const items = () => {
    const page = (id, name, ic, more = '') => CK.pages[id] && { name, sub: T('Seite', 'Page'), ic: icon(ic), more, go: () => CK.go(id) }, act = (name, ic, go, more = '') => ({ name, sub: T('Aktion', 'Action'), ic: icon(ic), more, go });
    const S = CK.S, games = CK.games.map(g => ({ name: g.name, sub: CK.zones[g.group], zone: g.group, more: `${g.id} ${g.desc || ''} ${(g.tags || []).join(' ')}`, ic: `<svg viewBox="0 0 48 48" class="f-gl" aria-hidden="true">${g.icon || ''}</svg>`, go: () => CK.go(g.id) }));
    return [
      act(T('Lavalauf starten', 'Start a Lava Run'), 'flame', () => CK.modes.run(), 'mix lauf'), page('daily', T('Tagesausbruch', 'Daily Eruption'), 'calendar', 'heute today challenge tag'), act(T('Zufälliges Spiel', 'Random game'), 'dice', () => { const l = CK.games.filter(g => g.par); CK.go(l[Math.floor(Math.random() * l.length)].id); }, 'random wuerfel'),
      ...games,
      page('start', T('Insel', 'Island'), 'home', 'home startseite'), page('spiele', T('Alle Spiele', 'All games'), 'games'), page('modi', T('Alle Modi', 'All modes'), 'swords', 'duell geist geisterduell pruefung gebietspruefung ghost trial freund link herausforderung challenge'),
      page('waechter', T('Die Wächter', 'The Guardians'), 'swords', 'boss bosse kampagne krakatau kralle gorba zisch rat fight kampf'), page('party', T('Party an einem Gerät', 'Party on one device'), 'crown', 'freunde mehrspieler multiplayer zusammen friends'), page('chaos', T('Chaos', 'Chaos'), 'dice', 'karten spiegel dunkel cards'),
      ...[['type', 'type-shore'], ['click', 'click-crater'], ['reflex', 'reflex-jungle'], ['mind', 'mind-temple']].map(([z, id]) => page(id, CK.zones[z], 'globe', 'gebiet zone')),
      page('profil', T('Konto und Anmeldung', 'Account and sign-in'), 'user', 'google anmelden login konto account sicherung backup sign in') && { ...page('profil', T('Konto und Anmeldung', 'Account and sign-in'), 'user', 'google anmelden login konto account sicherung backup sign in'), go: () => CK.go('optionen/konto') }, page('rangliste', T('Rangliste', 'Leaderboard'), 'trophy'), page('profil', T('Profil', 'Profile'), 'user', 'titel avatar figur'), page('statistik', T('Statistik', 'Statistics'), 'chart'), page('erfolge', T('Erfolge', 'Achievements'), 'medal'), page('optionen', T('Optionen', 'Options'), 'gear', 'einstellungen settings'),
      act(S.cfg.vol ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound'), S.cfg.vol ? 'mute' : 'sound', () => { const b = document.querySelector('#ton'); if (b) b.click(); }, 'sound lautstaerke'),
      act(CK.EN ? 'Auf Deutsch umschalten' : 'Switch to English', 'globe', () => CK.setLang(CK.EN ? 'de' : 'en'), 'sprache language englisch deutsch'), act(T('Tasten anzeigen', 'Show keys'), 'keyboard', () => setTimeout(keysHelp, 0), 'hilfe help shortcuts'),
      ...CK.themes.filter(t => CK.unlocked(t)).map(t => ({ name: T(`Theme ${t.name}`, `${t.name} theme`), sub: S.cfg.set === t.id ? T('Aktiv', 'Active') : 'Theme', ic: icon('palette'), more: 'farbe color design', go: () => { S.cfg.set = t.id; CK.applySet(); CK.save(); if (!CK.cur) CK.route(); } }))
    ].filter(Boolean);
  };
  const score = (x, q) => { const n = norm(x.name); if (n.startsWith(q)) return 4; if (n.split(/[\s:,-]+/).some(w => w.startsWith(q))) return 3; if (n.includes(q)) return 2; const all = norm(`${x.name} ${x.sub} ${x.more || ''}`); return q.split(/\s+/).every(w => all.includes(w)) ? 1 : 0; };
  let pal = null;
  const palette = (text = '') => {
    if (pal) { pal.close(); return; } if (document.body.classList.contains('playing') || document.querySelector('.modal,dialog[open]')) return;
    const all = items(); let list = [], at = 0;
    const el = h(`<div class="f-pal"><div class="f-feld">${icon('search')}<input type="text" role="combobox" aria-expanded="true" aria-controls="f-treffer" aria-autocomplete="list" aria-label="${T('Alles durchsuchen', 'Search everything')}" placeholder="${T('Spiel, Seite oder Theme', 'Game, page or theme')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn small" aria-label="${T('Schließen', 'Close')}">Esc</button></div><ul id="f-treffer" role="listbox" aria-label="${T('Treffer', 'Results')}"></ul></div>`), inp = el.querySelector('input'), ul = el.querySelector('ul');
    const mark = scroll => { [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', i === at)); const li = ul.children[at]; if (li && li.id) { inp.setAttribute('aria-activedescendant', li.id); if (scroll) li.scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant'); };
    const run = x => { m.close(); x.go(); };
    const draw = () => {
      const q = norm(inp.value.trim()); list = q ? all.map((x, i) => ({ x, s: score(x, q), i })).filter(o => o.s).sort((a, b) => b.s - a.s || a.i - b.i).map(o => o.x) : all; at = 0; ul.scrollTop = 0;
      ul.replaceChildren(...(list.length ? list.map((x, i) => { const li = h(`<li role="option" id="f-o${i}"${x.zone ? ` data-zone="${x.zone}"` : ''}><i>${x.ic}</i><b>${esc(x.name)}</b><span>${esc(x.sub)}</span></li>`); li.onclick = () => run(x); li.onpointermove = () => { if (at !== i) { at = i; mark(); } }; return li; }) : [h(`<li class="nix" role="presentation">${T('Dazu gibt es nichts auf der Insel.', 'There is nothing like that on the island.')}</li>`)])); mark();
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
[data-set=krakatau]{color-scheme:dark;--bg:#1d2a26;--case:#2b3c35;--deep:#131d1a;--line:#4c6458;--ink:#f6f0d2;--mute:#b9c4a4;--c1:#f6f0d2;--c1i:#1d2a26;--c2:#d3b04a;--c2i:#241c05;--c3:#7a2f1c;--c3i:#fdeed2;--acc:#ff7b2e;--acci:#2b0d02;--err:#ffa58c;--good:#b5db7c;--n-case:#17211e;--n-deep:#0d1412;--n-line:#40544b;--n-ink:#f6f0d2;--n-mute:#b4bf9f;--n-c1:#f6f0d2;--n-c1i:#1d2a26;--n-c2:#d3b04a;--n-c2i:#241c05;--n-c3:#7a2f1c;--n-c3i:#fdeed2;--n-acc:#ff7b2e;--n-acci:#2b0d02;--n-err:#ffa58c;--n-good:#b5db7c;--sky1:#7d2a16;--sky2:#dcae3c;--sun:#fff0a0;--rock:#101715;--rock2:#2b3a33;--sea:#46635a;--lava:#ff6a24;--bar:#0f1614;--bari:#f6f0d2;--type:#5fb5a0;--typei:#08201b;--click:#ee6a35;--clicki:#280c03;--reflex:#8fae45;--reflexi:#151e04;--mind:#dcb045;--mindi:#271c03;--star:0}
.f-pm{place-items:start center;padding-top:min(12vh,110px)}.modal.f-pm>*{max-width:640px;padding:0;overflow:hidden}.f-pal{display:flex;flex-direction:column;max-height:min(70vh,620px)}.f-feld{display:flex;align-items:center;gap:12px;padding:14px 16px 14px 20px}.f-feld>svg{width:28px;height:28px;flex:none;color:var(--mute)}.f-feld input{flex:1;border:0;background:none;font-size:21px;min-height:48px;outline:0}.f-feld input::placeholder{color:var(--mute);opacity:1}
.f-pal ul{list-style:none;margin:0;padding:0 10px 10px;overflow:auto;overscroll-behavior:contain}.f-pal li{display:flex;align-items:center;gap:14px;padding:6px 14px 6px 8px;border-radius:15px;min-height:52px;cursor:pointer;scroll-margin:8px}.f-pal li i{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;background:var(--deep)}.f-pal li[data-zone] i{background:var(--zone);color:var(--zonei)}.f-pal i svg{width:25px;height:25px}.f-gl{fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.f-pal li b{flex:1;line-height:1.2}.f-pal li span{color:var(--mute);font-size:15px;text-align:right}.f-pal li[aria-selected=true]{background:var(--ink);color:var(--bg)}.f-pal li[aria-selected=true]:not([data-zone]) i{color:var(--ink)}.f-pal li[aria-selected=true] span{color:inherit}.f-pal .nix{cursor:default;padding:12px;color:var(--mute)}
.f-keys dl{margin:18px 0 22px;display:grid;gap:12px}.f-keys dl div{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;align-items:center}.f-keys dd{margin:0}.f-keys dt{color:var(--mute)}`);
}
