/* Startseite: die Lobby. Links alle Spiele in fünf Gruppen, rechts läuft das gewählte Spiel, unten der Spielen-Knopf. Die Farben der ganzen Seite folgen dem Spiel.
   Pfeil hoch/runter wechselt das Spiel, links/rechts die Gruppe, Enter startet, ein Buchstabe öffnet die Suche. Darunter: heute, Rangliste, alle Spiele als laufende Reihen. */
{
  const { T, h, esc, num, byId, $ } = CK, M = Math, m = CK.malen;
  const schmal = matchMedia('(max-width:900px),(max-height:480px)'), quer = matchMedia('(max-height:480px)'), stand = () => { const d = CK.S.data; return d.lobby && typeof d.lobby === 'object' ? d.lobby : (d.lobby = {}); };
  const wert = g => g.par ? CK.bestText(g) : '', alle = () => CK.gruppen().flatMap(x => x.games);
  let taste = null, gewaehlt = null, halt = 0; // gewaehlt: zuletzt gezeigtes Spiel, bleibt beim Zurückgehen

  /* ---------- Laufende Reihen, auch für die Seite Spiele ---------- */
  // Eine Kachel: Vorschau in den Farben des Spiels, Name, eigener Rekord
  const kachel = (g, info = wert(g), q = '') => `<a class="skachel" href="#${g.id}" data-id="${g.id}" data-szene="${CK.szenenName(g.id)}">${CK.vorschau(g.id)}<b><span>${q ? CK.markiert(g.name, q) : esc(g.name)}</span><i>${esc(info)}</i></b></a>`;
  // Kacheln auf Reihen verteilen, je nach Fensterbreite
  const reihen = (l, q) => { const n = innerWidth < 560 ? 2 : innerWidth < 901 ? 3 : innerWidth < 1150 ? 5 : 8, z = M.ceil(l.length / n), r = []; let k = 0; for (let i = 0; i < z; i++) { const c = M.ceil((l.length - k) / (z - i)); r.push(l.slice(k, k += c)); } return r.map(x => `<div class="sreihe" style="--n:${x.length}">${x.map(g => kachel(g, undefined, q)).join('')}</div>`).join(''); };
  const band = (x, l = x.games, extra = '') => `<section class="sband" id="gr-${x.id}" data-szene="${CK.szenenName(x.id)}"><header class="sbk"><h2>${esc(x.name)}</h2><p>${esc(x.what)}</p>${extra ? `<p class="sbm">${esc(extra)}</p>` : ''}</header>${reihen(l)}</section>`;
  Object.assign(CK, { kachel, reihen, band });

  /* ---------- Heute und Rangliste ---------- */
  const serie = () => { const s = CK.progress && CK.progress.streakInfo(); return !s || s.n < (s.playedToday ? 2 : 1) ? '' : ` ${s.n === 1 ? T('1 Tag in Folge', '1 day in a row') : T(`${num(s.n)} Tage in Folge`, `${num(s.n)} days in a row`)}, ${s.playedToday ? T('heute gespielt.', 'played today.') : T('heute fehlt noch.', 'not yet today.')}`; };
  const heute = () => {
    const D = CK.daily; if (!D) return null; const tag = CK.day(), e = D.entry(tag), l = e ? e.g.map(id => byId[id]).filter(Boolean) : D.gamesOf(tag), n = e ? e.p.length : 0;
    const el = h(`<section class="lb-heute"><h2>${T('Tageslauf', 'Daily run')}</h2><p>${e && e.done ? T(`Geschafft mit ${num(e.total)} Punkten.`, `Done with ${num(e.total)} points.`) : T('Drei Spiele, für alle dieselben. Ein Versuch.', 'Three games, the same for everyone. One try.')}${serie()}</p><div class="sreihe" style="--n:${l.length}">${l.map((g, i) => kachel(g, i < n ? num(e.p[i]) : '')).join('')}</div>${e && e.done ? `<a class="btn go" href="#daily">${T('Ergebnis ansehen', 'View result')}</a>` : `<button type="button" class="btn go">${n ? T('Weiterspielen', 'Continue') : T('Tageslauf starten', 'Start daily run')}</button>`}</section>`), b = $('button', el);
    if (b) b.onclick = () => D.start(); return el;
  };
  // Mit Verbindung: die ersten drei, dein Platz und was bis zum nächsten fehlt. Ohne Verbindung oder leer: dein eigener Stand.
  const rang = () => {
    const el = h(`<section class="lb-rang"><h2>${T('Rangliste', 'Leaderboard')}</h2><p>${T('Gesamtpunkte aus allen Spielen', 'Total points from all games')}</p><ol aria-live="polite"></ol><a class="btn" href="#rangliste">${T('Ganze Rangliste', 'Full leaderboard')}</a></section>`), B = CK.board, ol = $('ol', el);
    const fuell = async () => {
      let l = []; try { l = B ? await B.overall(100) : []; } catch { } if (!Array.isArray(l)) l = []; const on = !!(B && B.online && l.length), me = l.findIndex(r => r.me), vor = on && me > 0 && l[me].rank ? l.slice(0, me).reverse().find(r => r.score > l[me].score) : null, v = CK.level();
      $('p', el).textContent = vor ? T(`Bis Platz ${vor.rank} fehlen dir ${num(vor.score - l[me].score)} Punkte.`, `You need ${num(vor.score - l[me].score)} points to reach place ${vor.rank}.`) : on ? T('Gesamtpunkte aus allen Spielen', 'Total points from all games') : T(`Bis Level ${v.l + 1} fehlen dir ${num(v.need - v.have)} ${CK.HEAT}.`, `${num(v.need - v.have)} ${CK.HEAT} to level ${v.l + 1}.`);
      l = l.filter((r, i) => i < (me > 4 ? 4 : 5) || i === me); const top = M.max(1, ...l.map(r => Number(r.score) || 0));
      ol.replaceChildren(...l.map((r, i) => { const x = h(`<li${r.me ? ' class="me"' : ''} style="--w:${((Number(r.score) || 0) / top * 100).toFixed(1)}%"><i></i><em>${B && B.online ? r.rank || i + 1 : '–'}</em>${CK.avatar(r.avatar || r.name)}<span></span><b>${num(Number(r.score) || 0)}</b></li>`); $('span', x).textContent = r.name || (r.me ? T('Du', 'You') : T('Ohne Namen', 'No name')); return x; }));
      if (!l.length) ol.replaceChildren(h(`<li class="leer">${T('Spiel eine Runde, dann stehst du hier.', 'Play a round and you will show up here.')}</li>`));
    };
    fuell(); if (B && B.onChange) { const ab = B.onChange(() => { if (el.isConnected) fuell(); }), q = CK.on('route', () => { if (!el.isConnected) { ab && ab(); q && q(); } }); } return el;
  };

  /* ---------- Lobby ---------- */
  CK.pages.start = () => {
    const l = alle(), s0 = stand(); let g = byId[gewaehlt] || byId[s0.g] || CK.recentGames()[0] || byId.brecher || l[0], alt = null, um = 0;
    const el = h(`<section class="lobby"><div class="lb-szene"><canvas aria-hidden="true"></canvas><nav class="lb-wahl" aria-label="${T('Spiel wählen', 'Choose a game')}">${CK.gruppen().map(x => `<div class="g" data-g="${x.id}"><button type="button" aria-expanded="false" data-szene="${CK.szenenName(x.id)}"><span>${esc(x.name)}</span><small>${x.games.length}</small></button><ul>${x.games.map(i => `<li><button type="button" data-i="${i.id}"><span>${esc(i.name)}</span><i>${esc(wert(i).replace(/^\D+\s/, '').replace(/\s.*$/, ''))}</i></button></li>`).join('')}</ul></div>`).join('')}</nav>
      <div class="lb-titel" aria-live="polite"><h1></h1><p></p><div class="lb-ziel"></div></div><button type="button" class="lb-los"><span>${T('Spielen', 'Play')}</span><small class="desk">Enter</small></button></div>
      <section class="sband lb-unten" data-szene="${CK.szenenName('daily')}"></section><div class="bib">${CK.gruppen().map(x => band(x)).join('')}</div></section>`);
    const sz = $('.lb-szene', el), wahl = $('.lb-wahl', el), tt = $('.lb-titel', el), los = $('.lb-los', el); $('.lb-unten', el).append(...[heute(), rang()].filter(Boolean));
    // Vorschau oben rechts, darunter der schräge Boden mit laufenden Bahnen
    const malen = (x, w, H, t, i) => {
      const c = CK.szene(i), hd = schmal.matches, u = hd ? 1 : M.min(1, w / 1366 * .35 + .65), L0 = hd ? 0 : wahl.offsetWidth - 128 * u, yl = quer.matches ? H - 178 : hd ? H - 326 : H - 194, yr = quer.matches ? H - 196 : hd ? H - 346 : H - 238; x.fillStyle = c.bg; x.fillRect(0, 0, w, H);
      x.save(); x.beginPath(); x.rect(L0 - 30, 0, w, H); x.clip(); x.translate(L0 + (hd ? 0 : 12), hd ? 4 : 10); CK.demo[i] && CK.demo[i](x, w - L0 - (hd ? 0 : 12), yl - (hd ? 10 : 24), t, c); x.restore();
      const xl = hd ? 0 : L0 - 80, st = (yr - yl) / (w - xl); x.save(); x.beginPath(); x.moveTo(xl, yl); x.lineTo(w, yr); x.lineTo(w, H); x.lineTo(0, H); x.lineTo(0, yl); x.clip(); x.fillStyle = c.bg; x.fillRect(0, yr - 9, w, H);
      for (let k = 0; k < 7; k++) { const b = 60 + m.hs(k * 3) * 190, W = w + 700, X = ((m.hs(k * 7) * W + t * (34 + 60 * m.hs(k))) % W) - 350; m.S(x, c.d, X, yr - 10, b, H - yr + 20, .55); } x.restore();
      const dd = hd ? 7 : 12; x.fillStyle = c.dunkel; x.beginPath(); x.moveTo(0, yl - st * xl); x.lineTo(w, yr); x.lineTo(w, yr + dd * .4); x.lineTo(0, yl - st * xl + dd); x.fill();
    };
    const buehne = CK.leben($('canvas', sz), (x, w, H, t, jetzt) => {
      const q = alt ? (jetzt - um) / 240 : 1; if (q >= 1 || CK.calm()) { alt = null; return malen(x, w, H, t, g.id); }
      malen(x, w, H, t, alt); const k = H * .5, X = m.mix(-k, w + k, m.eo(q)), c = CK.szene(g.id); m.P(x, c.a, -k, 0, X + 90 + k * .3, 0, X + 90 - k * .7, H, -k, H); m.P(x, c.dunkel, -k, 0, X + 40 + k * .3, 0, X + 40 - k * .7, H, -k, H);
      x.save(); x.beginPath(); x.moveTo(-k, 0); x.lineTo(X + k * .3, 0); x.lineTo(X - k * .7, H); x.lineTo(-k, H); x.clip(); malen(x, w, H, t, g.id); x.restore();
    });
    // Name so groß wie möglich: erst schmaler, dann kleiner
    const passt = () => { const e = $('h1', tt), max = tt.clientWidth - 16; if (max < 40) return; let gr = quer.matches ? 56 : schmal.matches ? 70 : innerWidth < 1150 ? 92 : 128, br = 125; const mass = () => { e.style.fontSize = gr + 'px'; e.style.fontStretch = br + '%'; const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }; while (mass() > max && br > 70) br -= 5; while (mass() > max && gr > 30) gr -= 4; };
    const setz = (n, neu = true) => {
      if (neu && n === g) return; if (neu) { alt = g.id; um = performance.now(); CK.sound('click'); } g = n; gewaehlt = g.id; CK.setSzene(g.id); buehne.auffrischen(); const gr = CK.gruppe(g).id;
      for (const e of wahl.querySelectorAll('.g')) { const a = e.dataset.g === gr; e.classList.toggle('auf', a); $('button', e).setAttribute('aria-expanded', a); }
      for (const b of wahl.querySelectorAll('[data-i]')) { const a = b.dataset.i === g.id; if (a) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); if (a && schmal.matches) { const u = b.closest('ul'); u.scrollLeft = b.offsetLeft - u.clientWidth / 2 + b.offsetWidth / 2; } }
      const w = wert(g); $('h1', tt).textContent = g.name; const nm = CK.nextMedal(g), k = nm ? M.floor(nm.k * 100) : 0; $('p', tt).innerHTML = `<span>${esc(g.desc)}</span>`; tt.classList.toggle('hat', !!w && !!g.par);
      $('.lb-ziel', tt).innerHTML = !g.par ? '' : (w ? `<b class="rk">${T('Dein Rekord', 'Your record')} ${esc(w)}</b>` : '') + (nm ? `<span>${esc(CK.nextText(g))}</span>${k ? `<i><u style="width:${k}%"></u></i><b>${k} %</b>` : ''}` : w ? `<span>${T('Alle Medaillen geholt', 'All medals earned')}</span>` : ''); tt.classList.remove('lb-neu'); passt(); if (neu) { tt.classList.add('lb-neu'); }
    };
    const schritt = d => setz(l[(l.indexOf(g) + d + l.length) % l.length]), gruppe = d => { const a = CK.gruppen(), i = a.findIndex(x => x.games.includes(g)); setz(a[(i + d + a.length) % a.length].games[0]); }, start = () => { stand().g = g.id; CK.save(); CK.sound('go'); CK.go(g.id); };
    wahl.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) b.dataset.i === g.id ? start() : setz(byId[b.dataset.i]); else { const x = CK.gruppen().find(y => y.id === b.parentElement.dataset.g); if (e.detail) b.blur(); if (!x.games.includes(g)) setz(x.games[0]); } }; los.onclick = start;
    // Mausrad: eine Raste ist ein Spiel. Feine Räder und Touchpads sammeln, Firefox zählt in Zeilen.
    let rad = 0, sprung = 0, weg = 0; wahl.addEventListener('wheel', e => { if (schmal.matches || e.ctrlKey) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode ? 33 : 1), t = e.timeStamp; if (t - rad > 200 || d * weg < 0) weg = 0; rad = t; weg += d; if (M.abs(weg) < 50 || t - sprung < 70) return; sprung = t; weg = 0; schritt(M.sign(d)); }, { passive: false });
    let sx = null; sz.addEventListener('pointerdown', e => { sx = e.target.tagName === 'CANVAS' && e.button === 0 ? e.clientX : null; }); sz.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (M.abs(d) > 45) schritt(d < 0 ? 1 : -1); else if (M.abs(d) < 8) start(); });
    taste = e => {
      if (scrollY > innerHeight * .5) return false; const k = { ArrowDown: () => schritt(1), ArrowUp: () => schritt(-1), ArrowRight: () => gruppe(1), ArrowLeft: () => gruppe(-1) }[e.key], f = document.activeElement;
      if (k) { e.preventDefault(); if (e.repeat && e.timeStamp - halt < 90) return true; halt = e.timeStamp; if (wahl.contains(f)) f.blur(); k(); return true; } if (e.key === 'Enter' && !(f && f.closest('a,button'))) { e.preventDefault(); start(); return true; } return false;
    };
    const mass = () => setz(g, false); addEventListener('resize', mass); const ab = CK.on('route', r => { if (r.id === 'start' && el.isConnected) return; removeEventListener('resize', mass); taste = null; ab && ab(); });
    CK.setSzene(g.id); CK.beleben(el); requestAnimationFrame(() => { if (el.isConnected) setz(g, false); }); if (document.fonts) document.fonts.ready.then(() => { if (el.isConnected) setz(g, false); }); setz(g, false); return el;
  };
  const vorher = CK.pages.onkey; CK.pages.onkey = e => { if (!taste) return vorher(e); if (taste(e)) return; if (e.key === '/' || /^[\p{L}\p{N}]$/u.test(e.key)) { e.preventDefault(); CK.finder(e.key === '/' ? '' : e.key); } };
  CK.on('route', ({ game }) => { if (game) { gewaehlt = game.id; if (!(CK.cur && CK.cur.play)) stand().g = game.id; } });

  CK.css(`
  main:has(>.lobby){max-width:none}.lobby{margin-inline:calc(var(--pad)*-1)}
  .lb-szene{position:relative;height:calc(100svh - var(--kopf));min-height:560px;max-height:1100px;overflow:hidden;background:var(--bg);user-select:none;-webkit-user-select:none}
  .lb-szene>canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:pointer}
  .lb-wahl{position:absolute;top:0;bottom:0;left:-120px;width:clamp(500px,41vw,600px);transform:skewX(var(--s));transform-origin:0 0;background:var(--dunkel);color:#fff;display:flex;flex-direction:column;padding:14px 0 12px clamp(262px,146px + 14vh,300px);--weiss:#fff}
  .lb-wahl .g{display:flex;flex-direction:column;min-height:0}.lb-wahl .g.auf{flex:1}.lb-wahl button{font:inherit;color:inherit;border:0;background:none;text-align:left}
  .lb-wahl .g>button{font:italic 900 31px/1 var(--ui);font-stretch:88%;letter-spacing:-.02em;height:44px;flex:none;display:flex;align-items:center;gap:10px;margin-right:22px;padding:0;transition:font-stretch .16s}
  .lb-wahl .g>button:hover{font-stretch:108%}.lb-wahl .g.auf>button{font-stretch:125%}.lb-wahl .g.auf>button span{color:var(--gf,#fff)}.lb-wahl .g>button small{font:700 15px/1 var(--ui);color:#fff}
  .lb-wahl .g>button>*,.lb-wahl li button>*{transform:skewX(8deg)}
  .lb-wahl ul{list-style:none;margin:0;display:none;flex:1;min-height:0;flex-direction:column;padding:2px 0 8px}.lb-wahl .auf ul{display:flex}
  .lb-wahl li{flex:1 1 0;max-height:48px;min-height:0}.lb-wahl li button{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 30px 0 14px;font:italic 700 21px/1 var(--ui);font-stretch:84%;isolation:isolate;white-space:nowrap}
  .lb-wahl li button::before{content:"";position:absolute;inset:1px 0;background:#ffffff24;transform:scaleX(0);transform-origin:0 50%;transition:transform .12s;z-index:-1}.lb-wahl li button:hover::before{transform:none}
  .lb-wahl li [aria-current]{color:var(--acci);font-weight:900;font-stretch:104%;font-size:24px;padding-right:56px}.lb-wahl li [aria-current]::before{background:var(--acc);inset:-3px -34px -3px 0;transform:none;animation:rein .16s cubic-bezier(.1,.9,.2,1)}
  .lb-wahl li i{font:700 16px/1 var(--ui);opacity:.95}@keyframes rein{from{transform:scaleX(.2)}}
  .lb-szene .lb-titel{position:absolute;left:max(394px,calc(clamp(500px,41vw,600px) - 166px));bottom:14px;right:392px;pointer-events:none}.lb-titel h1{margin:0;font-size:110px;font-weight:900;line-height:.92;letter-spacing:-.02em;white-space:nowrap;padding-bottom:.06em}.lb-titel p{font:italic 700 21px/1.25 var(--ui);margin-top:8px;padding-left:4px}.lb-titel p b{font-weight:900;margin-left:18px;white-space:nowrap}
  .lb-neu h1{animation:slam .2s cubic-bezier(.1,.9,.2,1)}.lb-neu p{animation:slam .26s cubic-bezier(.1,.9,.2,1)}@keyframes slam{from{transform:translateX(110px) skewX(-18deg);opacity:0}}
  .lb-los{position:absolute;right:-40px;bottom:34px;width:400px;height:142px;padding:0;border:0;text-align:left;transform:skewX(var(--s));background:var(--acc);color:var(--acci);overflow:hidden;box-shadow:-12px 12px 0 var(--dunkel);transition:box-shadow .08s,translate .08s}
  .lb-los>*{position:relative;display:block;transform:skewX(8deg);padding-left:34px}.lb-los span{font:italic 900 68px/1 var(--ui);font-stretch:112%;letter-spacing:-.03em}.lb-los small{font:italic 700 17px/1 var(--ui);padding-top:6px}
  .lb-los::before{content:"";position:absolute;inset:0;background:var(--dunkel);transform:translateX(-101%);transition:transform .18s cubic-bezier(.1,.9,.2,1)}.lb-los:hover::before,.lb-los:focus-visible::before{transform:none}.lb-los:hover,.lb-los:focus-visible{color:#fff}.lb-los:focus-visible{outline:4px solid var(--ink)}.lb-los:active{translate:-10px 10px;box-shadow:0 0 0 var(--dunkel)}

  .sband{box-shadow:0 0 0 100vmax var(--bg);clip-path:inset(0 -100vmax);position:relative;padding:34px 30px 60px;color:var(--ink);background:var(--bg);overflow:hidden}
  .sbk{all:unset;display:flex;align-items:baseline;gap:4px 20px;margin:0 0 18px 10px;flex-wrap:wrap}.sband h2{margin:0;font-size:clamp(44px,5vw,68px);font-weight:900;font-stretch:125%;letter-spacing:-.045em;line-height:1}.sbk p{font:italic 700 20px/1.2 var(--ui)}
  .sreihe{display:flex;gap:7px;transform:skewX(var(--s));margin:0 14px;height:219px;padding:7px;background:var(--dunkel)}.sreihe+.sreihe{margin-top:-7px;transform:translateX(calc(-219px*.1405)) skewX(var(--s))}
  .sband:has(.sreihe+.sreihe) .sreihe{margin-left:44px;margin-right:-2px}
  .skachel{position:relative;flex:1 1 0;min-width:0;overflow:hidden;background:var(--bg);color:#fff;text-decoration:none;transition:flex-grow .2s cubic-bezier(.1,.9,.2,1)}
  .skachel .demo{position:absolute;top:0;left:50%;width:calc(100% + 34px);height:calc(100% - 44px);transform:translateX(-50%) skewX(8deg)}
  .skachel b{position:absolute;inset:auto -1px 0;height:44px;background:var(--dunkel);display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font:italic 800 19px/1 var(--ui);font-stretch:80%;white-space:nowrap}.skachel b>*{transform:skewX(8deg)}.skachel b span{overflow:hidden;text-overflow:ellipsis;padding-block:4px}.skachel b i{font-weight:700}
  .skachel:hover b,.skachel:focus-visible b{background:var(--acc);color:var(--acci)}.skachel:focus-visible{outline:5px solid var(--acc);outline-offset:-5px}@media(hover:hover){.skachel:hover{flex-grow:1.5}}
  /* Kacheln messen sich selbst: Name geht vor Rekord, in schmalen Kacheln wird er enger */
  .skachel{container-type:inline-size}@container(max-width:190px){.skachel b i{display:none}}@container(max-width:155px){.skachel b{font-size:16px;font-stretch:68%;padding:0 8px}}
  .lb-unten{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:40px 60px;padding:44px 40px 56px}.lb-unten h2{font-size:clamp(38px,4vw,54px)}.lb-unten p{font:italic 700 18px/1.3 var(--ui);margin:8px 0 18px}.lb-unten .btn{margin-top:20px}
  .lb-rang ol{list-style:none;margin:0;padding:0;display:grid;gap:5px}.lb-rang li{position:relative;display:flex;align-items:center;gap:12px;height:50px;padding:0 16px 0 14px;isolation:isolate;font:italic 800 19px/1 var(--ui)}.lb-rang li>i{position:absolute;z-index:-1;inset:0 auto 0 0;width:max(38%,var(--w));background:var(--deep);transform:skewX(var(--s))}.lb-rang li:first-child>i{background:var(--zwei)}.lb-rang li:first-child{color:var(--bi)}.lb-rang .me>i{background:var(--dunkel)!important}.lb-rang li.me{color:#fff}
  .lb-rang em{font-weight:900;font-size:26px;min-width:22px}.lb-rang svg{width:30px;height:30px;flex:none}.lb-rang span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-block:3px}.lb-rang b{font-weight:900;font-size:24px;font-variant-numeric:tabular-nums}.lb-rang .leer{height:auto;padding:14px 0}
  @media(max-width:1150px){.lb-szene .lb-titel{right:330px}.lb-los{width:330px;height:116px}.lb-los span{font-size:52px}}
  @media(max-width:1050px) and (min-width:901px){.lb-los{width:270px}.lb-los span{font-size:42px;padding-left:24px}.lb-szene .lb-titel{right:252px}.lb-titel p b{display:none}.lb-unten{grid-template-columns:minmax(0,1fr)}}
  @media(max-width:900px),(max-height:480px){
  .lb-szene{height:calc(100svh - var(--kopf) - var(--tabbar));min-height:440px}.lb-wahl{left:0;right:0;width:auto;top:auto;bottom:0;transform:none;flex-flow:row wrap;padding:0}.lb-wahl .g{display:contents}.lb-wahl .g>button{order:1;flex:1 1 auto;justify-content:center;margin:0;padding:0 4px;height:48px;font-size:18px;font-stretch:80%!important}.lb-wahl .g>button small{display:none}.lb-wahl .g.auf>button{background:#ffffff1f}.lb-wahl .g>button>*,.lb-wahl li button>*{transform:none}
  .lb-wahl .auf ul{order:2;flex:0 0 100%;flex-direction:row;overflow-x:auto;scrollbar-width:none;padding:8px 10px}.lb-wahl li{flex:none;height:46px}.lb-wahl li button{padding:0 15px;font-size:20px}.lb-wahl li button::before{transform:skewX(-8deg) scaleX(0)}.lb-wahl li [aria-current]{font-size:20px}.lb-wahl li [aria-current]::before{inset:0 3px;transform:skewX(-8deg)}.lb-wahl li i{display:none}@keyframes rein{from{opacity:.3}}
  .lb-szene .lb-titel{left:18px;right:18px;bottom:222px}.lb-titel p{font-size:17px;margin-top:4px}.lb-titel p b{display:none}.lb-los{left:26px;right:-20px;width:auto;height:84px;bottom:126px;box-shadow:-8px 8px 0 var(--dunkel)}.lb-los span{font-size:46px;padding-left:26px}
  .sband{padding:28px 8px 40px}.sbk{margin:0 8px 14px}.sbk p{font-size:17px}.sreihe{height:164px;margin:0 12px;gap:6px;padding:6px}.sreihe+.sreihe{margin-top:-6px;transform:skewX(var(--s))}.sband:has(.sreihe+.sreihe) .sreihe{margin-inline:12px}.skachel b{height:38px;padding:0 9px;font-size:17px}.skachel b i{display:none}.skachel .demo{height:calc(100% - 38px)}.skachel:hover{flex-grow:1}
  .lb-unten{grid-template-columns:minmax(0,1fr);padding:32px 18px 44px}.lb-unten .sreihe{margin:0 6px}.skachel b{font-size:17px}}
  @media(max-width:380px){.lb-heute .sreihe{flex-direction:column;height:auto}.lb-heute .skachel{flex:none;height:104px}.lb-wahl .g>button{font-size:16px;font-stretch:68%!important;letter-spacing:-.03em;padding:0 2px}}
  @media(max-height:480px){.lb-szene{min-height:270px}.lb-wahl ul{padding-block:0!important}.lb-szene .lb-titel{right:300px;bottom:98px}.lb-titel p{font-size:16px;margin-top:0}.lb-los{left:auto;right:-20px;width:290px;height:64px;bottom:104px}.lb-los span{font-size:40px}}
  @media(min-width:901px) and (min-height:481px) and (max-height:660px){.lb-szene{min-height:420px}.lb-wahl{padding-block:6px 4px}.lb-wahl .g>button{height:34px;font-size:25px}.lb-wahl li button{font-size:17px}.lb-wahl li [aria-current]{font-size:19px}.lb-los{height:104px;bottom:24px}.lb-los span{font-size:50px}.lb-los small{padding-top:2px}.lb-szene .lb-titel{bottom:16px}}
  @media(max-width:1050px) and (min-width:901px) and (min-height:481px){.lb-los span{font-size:40px}}
  .lb-ziel{display:flex;align-items:center;gap:14px;min-height:24px;margin:5px 0 0 6px;font:italic 800 18px/1.2 var(--ui);white-space:nowrap}.lb-ziel .rk{font-weight:900}.lb-ziel i{flex:0 1 150px;height:14px;background:color-mix(in srgb,var(--ink),transparent 74%);transform:skewX(var(--s))}.lb-ziel u{display:block;height:100%;background:var(--ink)}.sbk .sbm{margin-left:auto;margin-right:20px}
  @media(max-width:1200px) and (min-width:901px){.lb-ziel :is(i,i+b){display:none}}
  @media(max-width:900px),(max-height:480px){.lb-ziel{display:none}.lb-ziel .rk{display:none}.lb-titel.hat p{display:none}.lb-titel.hat .lb-ziel{display:flex;font-size:17px}.sbk .sbm{margin-left:0}}
  .lb-ziel>:is(span,b){flex:none}`);
}
