/* Befehlspalette (Strg+K), Tastenhilfe (?) und Geheimnisse. Gefundenes steht in CK.S.data.secrets = {name: zeitpunkt}. */
{
  const CK = window.CK, { T, h, esc } = CK, P = CK.progress;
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
  const fund = (neu, zeig) => { CK.sound(neu ? 'win' : 'unlock'); if (neu) zeig(); else CK.toast(T('Das hast du schon gefunden.', 'You already found this one.')); };
  const story = (title, text, theme) => {
    const el = h(`<div class="f-rank"><h2>${title}</h2><p>${text}</p><div class="acts">${theme ? `<button class="btn go" data-t>${T('Palette benutzen', 'Use the palette')}</button>` : ''}<button class="btn${theme ? '' : ' go'}" data-x>${T('Weiter', 'Continue')}</button></div></div>`), m = CK.modal(el, { label: title, wait: 700 });
    el.querySelector('[data-x]').onclick = () => m.close(); const b = el.querySelector('[data-t]'); if (b) b.onclick = () => { CK.S.cfg.set = theme; CK.applySet(); CK.save(); m.close(); };
  };
  const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kon = 0, word = '';
  const called = () => { word = ''; closeDialogs(); const neu = secret('overheat'); fund(neu, () => story('Overheat', T('Du hast den Namen getippt. Dafür gibt es einen Titel, er liegt in deinem Profil.', 'You typed the name. That earns you a title, waiting in your profile.'))); };
  addEventListener('keydown', e => {
    if (CK.cur || e.repeat || e.ctrlKey || e.metaKey || e.altKey) { kon = 0; word = ''; return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Shift') return;
    kon = k === KONAMI[kon] ? kon + 1 : k === 'ArrowUp' ? (kon === 2 ? 2 : 1) : 0;
    if (kon === KONAMI.length) { kon = 0; e.preventDefault(); e.stopPropagation(); closeDialogs(); const neu = secret('konami'); fund(neu, () => story(T('Alte Schule', 'Old School'), T('30 Leben gibt es hier nicht, aber einen Titel. Er liegt in deinem Profil.', 'There are no 30 lives here, but there is a title. It is waiting in your profile.'))); return; }
    if (k.length === 1) { word = (word + k).slice(-8); if (word === 'overheat') { e.preventDefault(); e.stopPropagation(); called(); } }
  }, true);
  // Bildschirmtastaturen melden keine Tasten, dort zählt das Suchfeld.
  addEventListener('input', e => { if (!CK.cur && e.target.matches && e.target.matches('dialog input,.f-pal input,#suche') && /overheat$/i.test(e.target.value)) { const v = e.target; v.value = ''; called(); } }, true);
  // 50 Klicks aufs Logo. Es nimmt dabei langsam die Akzentfarbe an, nach einer Pause geht es von vorn los.
  let hits = 0, kalt = 0; const farbe = el => { el.style.color = hits > 4 ? CK.heatText(hits / 50) : ''; };
  addEventListener('click', e => {
    const logo = e.target.closest && e.target.closest('.logo,[data-volcano]'); if (!logo || document.body.classList.contains('playing')) return; hits++; farbe(logo); clearTimeout(kalt); kalt = setTimeout(() => { hits = 0; for (const l of document.querySelectorAll('.logo')) farbe(l); }, 4000);
    if (hits !== 50) return; hits = 0; farbe(logo);
    const neu = secret('krakatau'); fund(neu, () => story(T('Kernschmelze', 'Meltdown'), T('50 Klicks auf das Logo. Dafür bekommst du eine Palette, die sonst nirgends auftaucht, und einen Titel im Profil.', '50 clicks on the logo. That gets you a palette that shows up nowhere else, and a title in your profile.'), 'krakatau'));
  }, true);
  CK.on('finish', r => { if (!r.valid) return; if (new Date().getHours() === 0) secret('mitternacht'); if (!r.first && r.old !== undefined && r.score === r.old && r.g.par) secret('echo'); });

  /* ---------- Tastenhilfe ---------- */
  const mac = /Mac|iP(hone|ad)/.test(navigator.platform || ''), CTRL = mac ? '⌘' : T('Strg', 'Ctrl');
  const keysHelp = () => {
    if (document.querySelector('.modal')) return;
    const c = CK.cur, k = (...l) => l.map(x => `<kbd>${x}</kbd>`).join(' '), teil = (titel, l) => `<h3>${titel}</h3><dl>${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
    const ueberall = [[k(CTRL, 'K'), T('Befehle: Spiel, Modus, Palette, Ton, Sprache', 'Commands: game, mode, palette, sound, language')], [k('/'), T('Auf Seiten ohne Spiel: Spiel suchen', 'On pages without a game: find a game')], [k('?'), T('Diese Übersicht', 'This overview')]];
    const imSpiel = [[k('Tab'), T('Runde neu starten', 'Restart the round')], [k('Enter'), T('Nach der Runde: nochmal', 'After the round: play again')], [k('Esc'), T('Spiel verlassen, Fenster schließen', 'Leave the game, close a window')]];
    const el = h(`<div class="f-keys"><h2>${T('Tasten', 'Keys')}</h2>${c && c.g.how ? `<h3>${esc(c.g.name)}</h3><p class="mute">${esc(c.g.how)}</p>` : ''}${teil(T('Überall', 'Everywhere'), ueberall)}${teil(T('Im Spiel', 'In a game'), imSpiel)}<div class="acts"><button class="btn go">${T('Schließen', 'Close')}</button></div></div>`), m = CK.modal(el, { label: T('Tasten', 'Keys') }); el.querySelector('.btn').onclick = () => m.close();
  };

  /* ---------- Befehlspalette ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  const items = () => {
    const page = (id, name, more = '') => CK.pages[id] && { name, sub: T('Seite', 'Page'), more, go: () => CK.go(id) }, act = (name, go, more = '') => ({ name, sub: T('Aktion', 'Action'), more, go });
    const S = CK.S, D = CK.daily, M = CK.modes, e = D && D.entry(CK.day()), letzte = CK.recentGames ? CK.recentGames().slice(0, 4) : [], bonus = P.chestState(), chaos = CK.chaos && CK.chaos.data().c;
    const spiel = g => ({ name: g.name, id: g.id, sub: (CK.gruppe(g) || {}).name || '', best: g.par && CK.bestText && CK.plays(g) ? CK.bestText(g) : '', more: `${g.id} ${g.desc || ''} ${(g.tags || []).join(' ')}`, go: () => CK.go(g.id) });
    const schalter = (k, an, aus, more) => act(S.cfg[k] ? aus : an, () => { S.cfg[k] = !S.cfg[k]; CK.applySet(); CK.save(); CK.toast(S.cfg[k] ? T('Eingeschaltet', 'Switched on') : T('Ausgeschaltet', 'Switched off')); if (location.hash === '#optionen') CK.route(); }, more);
    // nur: erscheint erst beim Suchen, damit die Liste am Anfang kurz bleibt. stufe: erst ab zwei Wörtern („stapel schwer“).
    const nur = x => ({ ...x, nur: true });
    return [
      ...letzte.map(spiel),
      e && e.done ? act(T('Tageslauf-Ergebnis kopieren', 'Copy Daily Run result'), () => CK.copyText(D.shareText(CK.day(), e)), 'teilen share heute today') : D && act(e && e.p.length ? T('Tageslauf weiterspielen', 'Continue the Daily Run') : T('Tageslauf starten', 'Start the Daily Run'), () => D.start(false), 'heute today challenge wertung'),
      bonus.ready && act(T(`Tagesbonus abholen (+${bonus.xp} ${CK.HEAT})`, `Collect daily bonus (+${bonus.xp} ${CK.HEAT})`), () => { const xp = P.openChest(); if (!xp) return; CK.sound('unlock'); CK.toast(`+${xp} ${CK.HEAT}`); if (location.hash === '#daily') CK.route(); }, 'geschenk reward'),
      M && act(T('Anstieg starten', 'Start a Climb'), () => M.run(), 'mix lauf run modus mode'), act(T('Zufälliges Spiel', 'Random game'), () => { const l = CK.games.filter(g => g.par); CK.go(l[Math.floor(Math.random() * l.length)].id); }, 'random wuerfel'),
      D && nur(act(T('Übungslauf starten', 'Start a practice run'), () => D.start(true), 'tageslauf daily ueben training')),
      ...(M ? Object.keys(CK.zones).filter(z => M.trialGames(z).length).map(z => nur(act(T(`Prüfung ${CK.zones[z]} starten`, `Start the ${CK.zones[z]} trial`), () => M.trial(z), 'modus mode note grade exam'))) : []),
      ...letzte.filter(g => g.par).slice(0, 1).map(g => nur(act(T(`Gegen dich selbst: ${g.name}`, `Against yourself: ${g.name}`), () => CK.go('modi/' + g.id), 'duell duel rekord modus mode'))),
      CK.chaos && nur(act(chaos && !chaos.ende ? T('Chaos weiterspielen', 'Continue Chaos') : T('Chaos starten', 'Start Chaos'), () => chaos && !chaos.ende ? CK.go('chaos') : CK.chaos.starte(), 'regeln rules modus mode')),
      ...CK.games.filter(g => !letzte.includes(g)).map(spiel),
      page('start', T('Start', 'Home'), 'startseite home hauptseite'), page('daily', T('Heute', 'Today'), 'tageslauf daily run challenge tag serie streak bonus aufgaben ziele'),
      page('spiele', T('Alle Spiele', 'All games'), 'bibliothek library'), page('modi', T('Alle Modi', 'All modes'), 'gegen dich duell pruefung against yourself trial freund link herausforderung challenge'),
      page('waechter', T('Fünf Kerne', 'Five Cores'), 'boss bosse kampagne kern core schwarm masse nachbild gefuege nullpunkt swarm mass afterimage lattice zero kampf fight'), page('party', T('Runde an einem Gerät', 'Party on one device'), 'freunde mehrspieler multiplayer zusammen friends'), page('chaos', T('Chaos', 'Chaos'), 'regeln gespiegelt dunkel rules mirrored'),
      CK.pages.optionen && { ...page('optionen', T('Konto und Anmeldung', 'Account and sign-in'), 'google anmelden login konto account sicherung backup sign in'), go: () => CK.go('optionen/konto') }, page('rangliste', T('Rangliste', 'Leaderboard')), page('profil', T('Profil', 'Profile'), 'titel avatar zeichen rang title sign rank'), page('statistik', T('Statistik', 'Statistics')), page('erfolge', T('Erfolge', 'Achievements')), page('optionen', T('Optionen', 'Options'), 'einstellungen settings'),
      act(S.cfg.vol ? T('Ton ausschalten', 'Mute sound') : T('Ton einschalten', 'Unmute sound'), () => { const b = document.querySelector('#ton'); if (b) b.click(); }, 'sound lautstaerke volume'),
      ...[20, 40, 70, 100].filter(v => v !== S.cfg.vol).map(v => nur(act(T(`Lautstärke ${v} %`, `Volume ${v} %`), () => { S.cfg.vol = v; CK.save(); CK.header(); CK.sound('hit'); CK.emit('sound'); }, 'ton sound laut leise loud quiet'))),
      nur(schalter('keySound', T('Tastengeräusch einschalten', 'Turn key sound on'), T('Tastengeräusch ausschalten', 'Turn key sound off'), 'ton sound klick')), nur(schalter('calm', T('Weniger Bewegung einschalten', 'Turn reduced motion on'), T('Weniger Bewegung ausschalten', 'Turn reduced motion off'), 'ruhe animation calm')),
      document.fullscreenEnabled && nur(act(document.fullscreenElement ? T('Vollbild verlassen', 'Leave full screen') : T('Vollbild', 'Full screen'), () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { }); }, 'fullscreen f11')),
      act(CK.EN ? 'Auf Deutsch umschalten' : 'Switch to English', () => CK.setLang(CK.EN ? 'de' : 'en'), 'sprache language englisch deutsch'), act(T('Tasten anzeigen', 'Show keys'), () => setTimeout(keysHelp, 0), 'hilfe help shortcuts'),
      ...CK.themes.filter(t => CK.unlocked(t)).map(t => ({ name: T(`Palette ${t.name}`, `${t.name} palette`), sub: S.cfg.set === t.id ? T('Aktiv', 'Active') : T('Palette', 'Palette'), pal: (CK.heatPalettes || {})[t.id], set: t.id, more: 'farbe color design theme', go: () => { S.cfg.set = t.id; CK.applySet(); CK.save(); if (!CK.cur) CK.route(); } })),
      ...CK.themes.filter(t => !CK.unlocked(t) && !(t.need || {}).secret).map(t => nur({ name: T(`Palette ${t.name}`, `${t.name} palette`), sub: P.needText(t.need) || '', more: 'farbe color design theme', go: () => CK.go('optionen') })),
      ...CK.games.filter(g => g.level).flatMap(g => g.level.values.map(([v, text]) => ({ name: `${g.name}: ${text}`, sub: T('Stufe', 'Difficulty'), stufe: true, more: g.id, go: () => { S.opts[g.id] = { ...S.opts[g.id], [g.level.id]: v }; CK.save(); CK.go(g.id); } })))
    ].filter(Boolean);
  };
  // Beginnt b mit a, wenn man einen Tippfehler verzeiht? (Zeichen falsch, zu viel, vergessen oder zwei vertauscht)
  const fast = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; const r = a.slice(i), s = b.slice(i); return s.startsWith(r.slice(1)) || s.slice(1).startsWith(r) || s.slice(1).startsWith(r.slice(1)) || r.length > 1 && r[0] === s[1] && r[1] === s[0] && s.slice(2).startsWith(r.slice(2)); };
  const worte = s => s.split(/[\s:,()-]+/).filter(Boolean);
  // 5 Anfang, 4 Wortanfang, 3 im Namen, 2 alle Wörter irgendwo, 1 nur ungefähr
  const score = (x, q) => {
    const l = worte(q), n = norm(x.name), w = worte(n); if (!l.length || x.stufe && l.length < 2) return 0;
    if (n.startsWith(q)) return 5; if (w.some(v => v.startsWith(q))) return 4; if (n.includes(q)) return 3;
    if (l.every(a => w.some(v => v.startsWith(a)))) return 3; if (!x.stufe && l.every(a => norm(`${x.name} ${x.sub} ${x.more || ''}`).includes(a))) return 2;
    if (q.length < 3) return 0; if (l.every(a => w.some(v => v.startsWith(a) || a.length > 3 && fast(a, v)))) return 1;
    let i = 0; if (l.length === 1 && n[0] === q[0]) for (const c of n) if (c === q[i]) i++; return i === q.length ? 1 : 0;
  };
  const suche = (all, text) => {
    const q = norm(text.trim()); if (!q) return all.filter(x => !x.nur && !x.stufe);
    const l = all.map((x, i) => ({ x, s: score(x, q), i })).filter(o => o.s), gut = l.some(o => o.s > 1); return l.filter(o => !gut || o.s > 1).sort((a, b) => b.s - a.s || a.i - b.i).map(o => o.x); // Ungefähres nur, wenn nichts richtig passt
  };
  // Name mit unterstrichener Fundstelle
  const mitFund = (name, text) => { const q = norm(text.trim()), n = norm(name), i = q ? n.indexOf(q) : -1; return i < 0 || n.length !== name.length ? esc(name) : `${esc(name.slice(0, i))}<u>${esc(name.slice(i, i + q.length))}</u>${esc(name.slice(i + q.length))}`; };
  let pal = null;
  const palette = (text = '') => {
    if (pal) { pal.close(); return; } if (document.body.classList.contains('playing') || document.querySelector('.modal,dialog[open]')) return;
    const all = items(); let list = [], at = 0;
    const el = h(`<div class="f-pal"><div class="f-feld"><input type="text" role="combobox" aria-expanded="true" aria-controls="f-treffer" aria-autocomplete="list" aria-label="${T('Alles durchsuchen', 'Search everything')}" placeholder="${T('Spiel, Seite oder Befehl', 'Game, page or command')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn small ghost" aria-label="${T('Schließen', 'Close')}">Esc</button></div><ul id="f-treffer" role="listbox" aria-label="${T('Treffer', 'Results')}"></ul></div>`), inp = el.querySelector('input'), ul = el.querySelector('ul');
    const mark = scroll => { const f = list[at] && list[at].set; if (f) document.documentElement.dataset.set = f; else CK.applySet(); // Paletten zeigen sich schon beim Durchgehen
      [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', i === at)); const li = ul.children[at]; if (li && li.id) { inp.setAttribute('aria-activedescendant', li.id); if (scroll) li.scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant'); };
    const run = x => { m.close(); x.go(); };
    const draw = () => {
      list = suche(all, inp.value); at = 0; ul.scrollTop = 0;
      ul.replaceChildren(...(list.length ? list.map((x, i) => { const li = h(`<li role="option" id="f-o${i}"><b>${mitFund(x.name, inp.value)}</b>${x.pal ? `<i style="background:${x.pal[5]}"></i>` : `<em>${esc(x.best || '')}</em>`}<span>${esc(x.sub)}</span></li>`); li.onclick = () => run(x); li.onpointermove = () => { if (at !== i) { at = i; mark(); } }; return li; }) : [h(`<li class="nix" role="presentation">${T('Nichts gefunden. Probier ein Spiel, eine Seite oder „Ton“.', 'Nothing found. Try a game, a page or “sound”.')}</li>`)])); mark();
    };
    inp.oninput = draw; inp.onkeydown = e => { if (e.isComposing) return; const n = list.length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { at = (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(true); } } else if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); if (list[at]) run(list[at]); } };
    const m = pal = CK.modal(el, { label: T('Alles durchsuchen', 'Search everything'), cls: 'f-pm', onClose() { pal = null; CK.applySet(); } }); el.querySelector('button').onclick = () => m.close(); inp.value = text; draw(); inp.focus();
  };
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) palette(); return; }
    const c = CK.cur; if (e.key !== '?' || e.ctrlKey || e.metaKey || e.repeat || (c && c.state !== 'result' && (c.state !== 'idle' || c.g.id === 'tastentest')) || document.querySelector('dialog[open]') || (e.target.closest && e.target.closest('input:not(.typer),textarea,select'))) return; e.preventDefault(); e.stopPropagation(); keysHelp();
  }, true);
  CK.palette = palette; if (CK.header) CK.header(); // Suchknopf in der Kopfzeile zeichnet der Kern

  Object.assign(CK, { secret, hasSecret, palette, keysHelp });
  CK.css(`
.f-pm{place-items:start center;padding-top:min(11vh,100px)}.modal.f-pm>*{max-width:720px;padding:0;overflow:hidden;background:var(--dunkel);color:#fff;--ink:#fff;--mute:color-mix(in srgb,#fff 82%,var(--dunkel));--weiss:#fff;border-top:10px solid var(--acc)}.f-pal{display:flex;flex-direction:column;max-height:min(74vh,620px)}.f-feld{display:flex;align-items:center;gap:12px;padding:10px 14px 10px 24px}.f-feld input{flex:1;border:0;background:none;font:italic 800 26px/1.2 var(--ui);min-height:56px;outline:0;color:#fff}.f-feld input::placeholder{color:var(--mute);opacity:1}.f-feld .btn{background:#ffffff26;color:#fff}
.f-pal ul{list-style:none;margin:0;padding:4px 14px 14px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#fff transparent}.f-pal li{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) auto 108px;align-items:center;gap:16px;padding:4px 18px;min-height:46px;cursor:pointer;scroll-margin:8px;color:var(--mute);font:italic 700 16px/1.2 var(--ui)}.f-pal li b{font-weight:800;font-size:20px;color:#fff}.f-pal li u{text-decoration-color:var(--acc);text-decoration-thickness:4px;text-underline-offset:4px;text-decoration-skip-ink:none}.f-pal li[aria-selected=true] u{text-decoration-color:currentColor}.f-pal li em{font-variant-numeric:tabular-nums}.f-pal li i{width:44px;height:20px;transform:skewX(var(--s))}.f-pal li span{text-align:right}.f-pal li[aria-selected=true]{color:var(--acci)}.f-pal li[aria-selected=true] b{color:var(--acci)}.f-pal li[aria-selected=true]::before{content:"";position:absolute;inset:0 3px;z-index:-1;background:var(--acc);transform:skewX(var(--s))}.f-pal .nix{cursor:default;display:block;padding:14px 18px}
.f-keys h2{margin:0;font-size:40px}.f-keys h3{margin:16px 0 4px;font-size:22px}.f-keys>.mute{margin:0;color:inherit}.f-keys .acts{margin-top:20px}.f-keys dl{margin:0;display:grid;gap:4px}.f-keys dl div{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;align-items:center;min-height:44px}.f-keys dd{margin:0;font-style:italic;font-weight:700}.f-keys kbd{font-size:16px;font-style:italic;padding:7px 12px}
@media(max-width:480px){.f-keys dl div{grid-template-columns:112px minmax(0,1fr);padding-block:4px}.f-pal li{grid-template-columns:minmax(0,1fr) auto auto;gap:12px}.f-pal li em{display:none}.f-feld{padding-left:18px}.f-feld input{font-size:20px}}`);
}
