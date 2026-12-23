/* Startseite (#start): 3D-Tastatur (art/buehne3d.js), Wort tippen startet ein Spiel, Weiterspielen, Spiele, Fünf Kerne, Heute, Rangliste. */
{
  const { T, EN, h, esc, num, games, byId, $ } = CK;
  const WOERTER = [[T('tippen', 'type'), 'tipptest'], [T('klicken', 'click'), 'cps'], [T('zielen', 'aim'), 'aim'], [T('merken', 'recall'), 'sequenz'], [T('zufall', 'random'), '']];
  const VORN = { '': ['tipptest', 'cps', 'lore', 'magma', 'aim', 'turm', 'schlange'], type: ['wortregen', 'tipptest', 'rennen', 'kletterwand', 'leuchtturm', 'blitzwort', 'alphabet'], click: ['turm', 'cps', 'golem', 'geysir', 'haken', 'leertaste', 'fabrik'], reflex: ['lore', 'aim', 'reaktion', 'liane', 'lavasprung', 'takt', 'torwache'], mind: ['magma', 'sequenz', 'schlange', 'minen', 'rohre', 'gleiter', 'schulte'] };
  const BEREICH = { type: 'type-shore', click: 'click-crater', reflex: 'reflex-jungle', mind: 'mind-temple' };

  CK.css(`
  .st-hero{position:relative;margin-top:calc(-1*var(--kopf,70px));height:max(620px,min(100svh,1080px));overflow:hidden;isolation:isolate;touch-action:pan-y;user-select:none;-webkit-user-select:none}
  .st-buehne,.st-bild,.st-3d{position:absolute;inset:0;width:100%;height:100%}.st-buehne{z-index:-1}.st-bild{object-fit:cover;object-position:50% 100%;display:block}
  .st-3d{opacity:0;transition:opacity .5s}.st-3d.da{opacity:1}
  .st-buehne::after{content:"";position:absolute;inset:auto 0 0;height:22%;background:linear-gradient(transparent,var(--bg))}
  .st-text{height:100%;max-width:calc(var(--wrap) + 2*var(--pad));margin-inline:auto;padding:calc(var(--kopf,70px) + clamp(10px,3.2vh,40px)) var(--pad) clamp(34px,6.5vh,72px);display:flex;flex-direction:column;align-items:flex-start;pointer-events:none}
  .st-text a,.st-text button{pointer-events:auto}
  .st-hero h1{font-size:clamp(104px,min(19.5vw,42vh),340px);line-height:.8;letter-spacing:-.018em;margin:0 0 0 -.03em;color:var(--ink)}
  .st-satz{margin-top:clamp(16px,3vh,30px);font-size:clamp(17px,1.5vw,22px);line-height:1.4;max-width:15.5em;color:var(--ink)}
  .st-tipp{margin-top:auto}.st-tipp p{color:var(--mute);font-size:16px}.st-tipp p b{color:var(--ink);font-weight:600}
  .st-tipp .hd{display:none}@media(hover:none) and (pointer:coarse){.st-tipp .hd{display:inline}.st-tipp .pc{display:none}}
  .st-woerter{display:flex;flex-wrap:wrap;gap:0 clamp(16px,1.9vw,28px);margin-left:-2px}
  .st-woerter :is(a,button){min-height:52px;display:flex;align-items:center;padding:0 2px;border:0;background:none;font:800 clamp(32px,3vw,44px)/1 var(--display);letter-spacing:-.005em;color:#b5ada5;text-decoration:none;transition:color .12s}
  .st-woerter i{font-style:normal;transition:color .06s}.st-woerter i.an{color:var(--acc)}.st-woerter :is(a,button):is(:hover,.zu){color:var(--ink)}.st-woerter .weg{color:#8a827a}
  .st h2{font-size:clamp(46px,5.6vw,84px);line-height:.86;margin:0}
  .st-kopf{display:flex;align-items:flex-end;flex-wrap:wrap;gap:8px clamp(20px,2.6vw,38px);margin-bottom:clamp(16px,2vw,26px)}.st-kopf .tabs{margin-bottom:-9px}
  .st-kopf>.link{margin-left:auto;margin-bottom:-9px}
  .st-teil{margin-top:clamp(56px,7vw,104px)}.st-hero+.st-teil{margin-top:clamp(20px,3vw,44px)}
  .st-g{position:relative;display:block;overflow:hidden;border-radius:var(--r1);background:#151315;color:var(--ink);text-decoration:none;isolation:isolate}
  .st-g img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform .35s var(--ease)}
  .st-g::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(transparent 46%,#0c0b0ce0)}
  .st-g.leer{background:radial-gradient(70% 50% at 50% 104%,color-mix(in srgb,var(--h3),transparent 45%),transparent),linear-gradient(#1b191b,#121012)}
  .st-g.leer::after{content:"";position:absolute;left:50%;top:38%;width:44%;aspect-ratio:1.1;translate:-50% -50%;border-radius:12px;background:linear-gradient(170deg,#353236,#1e1c1f);box-shadow:inset 0 1px 0 #ffffff2e,0 14px 0 #131214;z-index:-2}
  .st-g>div{position:absolute;inset:auto 0 0;padding:clamp(12px,1.3vw,20px)}
  .st-g b{display:block;font:800 clamp(24px,2.2vw,34px)/1 var(--display);overflow-wrap:break-word;hyphens:auto}.st-g small{display:block;margin-top:5px;font-size:14px;line-height:1.3;color:#c3bbb3}.st-g small em{font-style:normal;font-weight:600;color:var(--acc)}
  .st-g:active{transform:translateY(3px)}
  @media(hover:hover){.st-g:hover img{transform:scale(1.045)}.st-g:hover small{color:var(--ink)}}
  .st-wand{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(8px,.9vw,14px)}.st-wand .kachel{aspect-ratio:3/4}.st-wand .kachel img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.st-wand em{font-style:normal;font-weight:600;color:var(--acc)}.st-wand .kachel:first-child{grid-area:span 2/span 2;aspect-ratio:auto}.st-wand .kachel:first-child b{font-size:clamp(40px,5vw,76px);bottom:52px}.st-wand .kachel:first-child small{font-size:16px}
  .st-weiter{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(8px,.9vw,14px)}.st-weiter .st-g{height:clamp(150px,14.5vw,216px)}.st-weiter .st-g::before{background:linear-gradient(90deg,#0c0b0cd0 10%,#0c0b0ca6 52%,transparent 86%)}
  .st-weiter .st-g img{left:auto;right:0;width:66%;object-position:50% 42%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 58%);mask-image:linear-gradient(90deg,transparent,#000 58%)}.st-weiter .st-g>div{inset:0;display:flex;flex-direction:column}.st-weiter .st-g strong{margin-top:auto;font:800 clamp(38px,4.2vw,64px)/.86 var(--display);color:var(--acc)}.st-weiter .st-g small{margin-top:7px}
  .st-kerne{position:relative;display:grid;grid-template-columns:minmax(290px,.86fr) 2.4fr;gap:0 clamp(20px,3.4vw,56px);align-items:stretch}
  .st-kerne .txt5{display:flex;flex-direction:column;align-items:flex-start;padding-block:6px}.st-kerne h2{font-size:clamp(64px,8.2vw,128px)}.txt5 p{margin-top:18px;color:#c3bbb3;font-size:17px;max-width:24em}.txt5 .btn{margin-top:auto}
  .st-fuenf{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;height:clamp(300px,31vw,460px)}.st-fuenf a{position:relative;overflow:hidden;background:radial-gradient(80% 34% at 50% 62%,var(--h2),transparent),#121012;color:var(--ink);text-decoration:none;isolation:isolate}
  .st-fuenf a:first-child{border-radius:var(--r1) 0 0 var(--r1)}.st-fuenf a:last-child{border-radius:0 var(--r1) var(--r1) 0}
  .st-fuenf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform .35s var(--ease)}.st-fuenf a::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(transparent 45%,#0c0b0cd9 82%)}
  .st-fuenf span{position:absolute;inset:auto 0 0;padding:14px;font:800 clamp(20px,2vw,30px)/1 var(--display)}.st-fuenf small{display:block;margin-top:5px;font:500 14px/1.3 var(--ui);color:#c3bbb3}.st-fuenf .sieg small{color:var(--acc)}
  @media(hover:hover){.st-fuenf a:hover img{transform:scale(1.05)}}
  .st-zwei{display:grid;grid-template-columns:1fr 1fr;gap:56px clamp(32px,5vw,80px);align-items:start}.st-zwei h2+p{margin-top:12px;color:var(--mute)}
  .st-liste{list-style:none;margin:18px 0 0;padding:0}.st-liste li{border-bottom:1px solid var(--line)}.st-liste :is(a,.z){display:flex;align-items:center;gap:16px;min-height:74px;text-decoration:none}
  .st-liste img{flex:none;width:52px;height:52px;object-fit:cover;border-radius:var(--r1);background:#1b191b}.st-liste b{flex:1;font-size:19px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-liste strong{font:800 30px/1 var(--display);font-variant-numeric:tabular-nums}.st-liste .offen{color:var(--mute);font-weight:700}
  .st-liste i{flex:none;width:20px;font-style:normal;color:var(--mute);font-variant-numeric:tabular-nums}.st-liste .me b,.st-liste a:hover b{color:var(--acc)}
  .st-acts{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;margin-top:24px}
  .st-fuss{display:flex;flex-wrap:wrap;gap:0 26px;align-items:center;margin-top:clamp(56px,7vw,104px);padding:14px 0;border-top:1px solid var(--line);color:var(--mute);font-size:15px}.st-fuss a{display:flex;align-items:center;min-height:44px;text-decoration:none}.st-fuss a:hover{color:var(--ink)}.st-fuss .logo{color:var(--ink);font-size:26px;margin-right:auto}
  @media(max-width:1000px){.st-wand{grid-template-columns:repeat(4,1fr)}.st-wand .kachel:nth-child(n+6){grid-column:span 2;aspect-ratio:3/2}.st-kerne{grid-template-columns:1fr;gap:22px}.txt5 .btn{margin-top:18px}}
  @media(max-width:760px){
  .st-hero{height:max(560px,calc(100svh - var(--tabbar)))}.st-hero h1{font-size:min(25.6vw,170px)}.st-satz{font-size:17px;margin-top:14px}.st-text{padding-bottom:26px}
  .st-buehne::after{height:46%;background:linear-gradient(transparent,#0c0b0cd9 38%,var(--bg) 92%)}
  .st-woerter{gap:0 20px}.st-woerter :is(a,button){font-size:36px;min-height:48px}
  .st-wand{grid-template-columns:1fr 1fr}.st-wand .kachel:nth-child(n){grid-column:auto;aspect-ratio:3/4}.st-wand .kachel:first-child{grid-area:auto/span 2;aspect-ratio:1/1.05}
  .st-wand .kachel:not(:first-child) small span{display:none}
  .st-weiter{grid-template-columns:1fr}.st-weiter .st-g{height:124px}.st-weiter .st-g strong{font-size:40px}
  .st-kopf{align-items:flex-start;flex-direction:column}.st-kopf>.link{margin-left:0}.st-kopf .tabs{margin-bottom:0}
  .st-fuenf{height:auto;grid-template-columns:repeat(6,1fr)}.st-fuenf a{grid-column:span 2;aspect-ratio:3/4.6}.st-fuenf a:nth-child(n+4){grid-column:span 3;aspect-ratio:3/2.4}.st-fuenf a:nth-child(n){border-radius:0}.st-fuenf span{padding:10px;font-size:21px}
  .st-zwei{grid-template-columns:1fr}.st-fuss .logo{width:100%}}
  @media(max-height:560px) and (min-width:600px){.st-hero{height:max(400px,100svh)}.st-hero h1{font-size:min(19vw,44vh)}.st-satz{max-width:none;margin-top:8px}}`);

  const last = g => Math.max(0, ...Object.values(CK.S.games[g.id] || {}).map(r => r.hist && r.hist.length ? r.hist[r.hist.length - 1].t || 0 : 0));
  // Bestwert aus der Variante, in der du dem Richtwert am nächsten kommst
  const wert = g => { let b = null; if (g.par) for (const [v, r] of Object.entries(CK.S.games[g.id] || {})) { const q = CK.ratio(g, r.best, v); if (!b || q > b.q) b = { q, s: r.best }; } return b ? CK.fmt(g, b.s) : ''; };
  const bild = (ort, name, gross) => `<img src="art/bilder/${ort}/${name}.webp" alt=""${gross ? '' : ' loading="lazy"'} decoding="async" draggable="false" data-b>`;
  const bilder = el => { for (const i of el.querySelectorAll('img[data-b]')) { const weg = () => { const g = i.closest('.st-g'); if (g) g.classList.add('leer'); if (i.closest('.st-liste')) i.style.visibility = 'hidden'; else i.remove(); }; if (i.complete && !i.naturalWidth && i.currentSrc) weg(); else i.addEventListener('error', weg, { once: true }); } return el; };
  const karte = g => { const w = wert(g); return CK.kachel(g, w ? { info: `<span>${T('Rekord', 'Best')} </span><em>${esc(w)}</em>` } : {}); };

  const weiter = () => { const l = games.filter(g => last(g)).sort((a, b) => last(b) - last(a)).slice(0, 3); if (!l.length) return null;
    return h(`<section class="st-teil"><div class="st-kopf"><h2>${T('Weiterspielen', 'Keep playing')}</h2></div><div class="st-weiter">${l.map(g => { const w = wert(g); return `<a class="st-g fl-${g.group}" href="#${g.id}">${bild('cover', g.id, true)}<div><b>${esc(g.name)}</b>${w ? `<strong>${esc(w)}</strong><small>${T('Dein Rekord', 'Your best')}</small>` : `<small style="margin-top:auto">${esc(CK.zones[g.group])}</small>`}</div></a>`; }).join('')}</div></section>`); };

  let filter = '';
  const spiele = () => {
    const el = h(`<section class="st-teil"><div class="st-kopf"><h2>${T('Spiele', 'Games')}</h2><div class="tabs" role="group" aria-label="${T('Bereich', 'Area')}">${[['', T('Alle', 'All')], ...Object.entries(CK.zones)].map(([z, n]) => `<button type="button" class="${z ? 'fl-' + z : ''}" data-z="${z}">${esc(n)}</button>`).join('')}</div><a class="link" href="#spiele"></a></div><div class="st-wand"></div></section>`);
    const mal = () => {
      for (const b of el.querySelectorAll('[data-z]')) b.setAttribute('aria-pressed', b.dataset.z === filter); const alle = games.filter(g => !filter || g.group === filter), l = VORN[filter].map(id => byId[id]).filter(g => g && (!filter || g.group === filter)); for (const g of alle) if (l.length < 7 && !l.includes(g)) l.push(g);
      const a = $('.st-kopf>.link', el); a.href = '#' + (filter ? BEREICH[filter] : 'spiele'); a.textContent = filter ? T(`Alle ${alle.length} in ${CK.zones[filter]}`, `All ${alle.length} in ${CK.zones[filter]}`) : T(`Alle ${num(alle.length)} Spiele`, `All ${num(alle.length)} games`);
      const w = $('.st-wand', el); w.innerHTML = l.map(karte).join(''); bilder(w);
    };
    for (const b of el.querySelectorAll('[data-z]')) b.onclick = () => { filter = b.dataset.z; mal(); }; mal(); return el;
  };

  const kerne = () => { const W = CK.waechter; if (!W) return null; const FL = ['type', 'click', 'reflex', 'mind', ''], n = W.BOSSE.filter(b => W.sieg(b.id)).length;
    return h(`<section class="st-teil st-kerne"><div class="txt5"><h2>${T('Fünf<br>Kerne', 'Five<br>Cores')}</h2><p>${T('Jede Runde, die du spielst, heizt einen Kern auf. Schmilzt er, wartet der nächste.', 'Every round you play heats up a core. Once it melts, the next one is waiting.')}${n ? ` ${T(`${n} von 5 geschmolzen.`, `${n} of 5 melted.`)}` : ''}</p><a class="btn go big" href="#waechter">${n ? T('Weiterkämpfen', 'Keep fighting') : T('Ersten Kern angreifen', 'Attack the first core')}</a></div><div class="st-fuenf">${W.BOSSE.map((b, i) => { const s = W.sieg(b.id), zu = !W.offen(b); return `<a href="#waechter" class="${FL[i] ? 'fl-' + FL[i] : ''}${s ? ' sieg' : ''}">${bild('modi', 'kern-' + (i + 1))}<span>${esc(b.name)}<small>${s ? T('geschmolzen', 'melted') : zu ? T('noch zu', 'locked') : esc(CK.zones[b.zone] || T('alle Bereiche', 'all areas'))}</small></span></a>`; }).join('')}</div></section>`); };

  const heute = () => { const D = CK.daily; if (!D) return null; const tag = CK.day(), e = D.entry(tag), l = (e ? e.g.map(id => byId[id]).filter(Boolean) : D.gamesOf(tag)), n = e ? e.p.length : 0;
    const el = h(`<div><h2>${T('Heute', 'Today')}</h2><p>${e && e.done ? T(`${num(e.total)} von 4.500 Punkten. Morgen gibt es neue Spiele.`, `${num(e.total)} of 4,500 points. New games tomorrow.`) : T('Drei Spiele, für alle dieselben Aufgaben. Ein Versuch.', 'Three games, the same tasks for everyone. One attempt.')}</p><ol class="st-liste">${l.map((g, i) => `<li class="fl-${g.group}"><a href="#${g.id}">${bild('cover', g.id)}<b>${esc(g.name)}</b>${i < n ? `<strong>${num(e.p[i])}</strong>` : `<strong class="offen">${T('offen', 'open')}</strong>`}</a></li>`).join('')}</ol><div class="st-acts">${e && e.done ? `<a class="btn" href="#daily">${T('Ergebnis ansehen', 'View result')}</a>` : `<button type="button" class="btn go big">${n ? T('Weiterspielen', 'Continue') : T('Tageslauf starten', 'Start the Daily Run')}</button>`}</div></div>`);
    const b = $('button.go', el); if (b) b.onclick = () => D.start(); return el; };

  const rang = () => {
    const el = h(`<div><h2>${T('Rangliste', 'Leaderboard')}</h2><p></p><ol class="st-liste" aria-live="polite"></ol><div class="st-acts"><a class="btn" href="#rangliste">${T('Ganze Rangliste', 'Full leaderboard')}</a></div></div>`), B = CK.board, ol = $('.st-liste', el), p = $('p', el);
    const fuell = async () => { let l = []; try { l = B ? await B.overall(5) : []; } catch { } if (!Array.isArray(l)) l = []; const on = B && B.online;
      p.textContent = on ? T('Punkte aus allen Spielen zusammen.', 'Points from all games combined.') : l.length ? T('Keine Verbindung, deshalb steht hier nur dein eigener Wert.', 'No connection, so only your own score is shown here.') : T('Spiel eine Runde, dann stehen hier deine Punkte.', 'Play a round and your points show up here.');
      ol.replaceChildren(...l.slice(0, 5).map((r, i) => { const x = h(`<li class="${r.me ? 'me' : ''}"><div class="z">${on ? `<i>${r.rank || i + 1}</i>` : ''}${CK.avatar ? CK.avatar(r.avatar, 52) : ''}<b></b><strong>${num(Number(r.score) || 0)}</strong></div></li>`); $('b', x).textContent = r.name || (r.me ? T('Du', 'You') : T('Ohne Namen', 'No name')); return x; })); };
    fuell(); if (B && B.onChange) { const ab = B.onChange(() => { if (el.isConnected) fuell(); }), q = CK.on('route', () => { if (!el.isConnected) { ab && ab(); q && q(); } }); } return el;
  };

  /* ---------- Tippen startet ein Spiel ---------- */
  const klein = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}]/gu, ''), zone = id => id ? byId[id].group : 'type';
  let ziele = null; const alleZiele = () => ziele || (ziele = [...WOERTER.map(([w, id]) => [w, id]), ...games.map(g => [klein(g.name), g.id])]);

  let raus = null;
  CK.pages.start = () => {
    if (raus) raus(); const B3 = CK.buehne3d, ctl = new AbortController(), o = { signal: ctl.signal };
    const el = h(`<section class="st"><div class="st-hero bleed"><div class="st-buehne"><picture><source media="(max-aspect-ratio:19/20)" srcset="art/bilder/start-hoch.webp"><img class="st-bild" src="art/bilder/start.webp" alt="" fetchpriority="high" draggable="false"></picture></div>
      <div class="st-text"><h1>Overheat</h1><p class="st-satz">${T(`${games.length} Spiele für schnelle Finger. Tippen, klicken, reagieren, denken.`, `${games.length} games for fast fingers. Type, click, react, think.`)}</p>
      <div class="st-tipp"><p><span class="pc">${T('Tipp ein Wort und das Spiel startet', 'Type a word and the game starts')}</span><span class="hd">${T('Tipp auf ein Wort oder auf die Tasten', 'Tap a word or the keys')}</span><b class="st-frei"></b></p><div class="st-woerter">${WOERTER.map(([w, id]) => `<a href="#${id || 'spiele'}" class="fl-${zone(id)}" data-w="${w}" aria-label="${w}">${[...w].map(c => `<i aria-hidden="true">${c}</i>`).join('')}</a>`).join('')}</div></div></div></div></section>`);
    const hero = $('.st-hero', el), worte = [...el.querySelectorAll('[data-w]')], frei = $('.st-frei', el); $('.st-bild', el).addEventListener('error', e => { e.target.style.visibility = 'hidden'; });
    const unten = [weiter(), spiele(), kerne()].filter(Boolean), zwei = h('<section class="st-teil st-zwei"></section>'); zwei.append(...[heute(), rang()].filter(Boolean));
    el.append(...unten, zwei, h(`<footer class="st-fuss"><a class="logo" href="#start">Overheat</a><a href="#modi">${T('Modi', 'Modes')}</a><a href="#statistik">${T('Statistik', 'Stats')}</a><a href="#erfolge">${T('Erfolge', 'Achievements')}</a><a href="#optionen">${T('Optionen', 'Options')}</a></footer>`)); bilder(el);

    let puffer = '', zu = false;
    const zeig = () => {
      const p = puffer, t = p && alleZiele().find(([w]) => w.startsWith(p)), sicht = t && worte.some(a => a.dataset.w === t[0]);
      for (const a of worte) { const an = p && a.dataset.w.startsWith(p) ? p.length : 0; a.classList.toggle('weg', !!p && !an); [...a.children].forEach((i, n) => i.classList.toggle('an', n < an)); }
      frei.textContent = p && t && !sicht ? `: ${byId[t[1]].name}` : ''; if (B3) B3.wort(p, t ? zone(t[1]) : 'type');
    };
    const starte = id => {
      if (zu) return; zu = true; const ziel = id || CK.pick(games.filter(g => g.par)).id; if (B3) B3.welle(zone(ziel)); CK.sound('win');
      setTimeout(() => { if (el.isConnected && /^(#start)?$/.test(location.hash)) CK.go(ziel); }, CK.S.cfg.calm ? 60 : 460);
    };
    const nimm = z => { // hängt einen Buchstaben an; passt nichts mehr, bleibt das längste Ende, das noch ein Anfang ist
      if (zu) return; let p = puffer + klein(z); while (p && !alleZiele().some(([w]) => w.startsWith(p))) p = p.slice(1); puffer = p; zeig(); const t = p && alleZiele().find(([w]) => w === p); if (t) starte(t[1]);
    };
    const gehalten = new Map();
    addEventListener('keydown', e => {
      if (!el.isConnected || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal,dialog[open]') || e.target.closest && e.target.closest('input,textarea,select')) return;
      if (!e.repeat) { gehalten.set(e.code, e.key); if (B3) B3.druck(e.key, e.code, true); if (e.key.length === 1 || e.key === 'Backspace') CK.sound('key'); }
      if (e.key === 'Backspace') { puffer = puffer.slice(0, -1); return zeig(); } if (e.key === 'Escape' && puffer) { puffer = ''; e.preventDefault(); return zeig(); }
      if (e.key === ' ' && puffer) return e.preventDefault(); if (e.key.length === 1 && !e.repeat && klein(e.key)) nimm(e.key);
    }, o);
    addEventListener('keyup', e => { if (B3) B3.druck(gehalten.get(e.code) || e.key, e.code, false); gehalten.delete(e.code); }, o);
    addEventListener('blur', () => { gehalten.clear(); if (B3) B3.los(); }, o);
    for (const a of worte) {
      a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (zu) return; puffer = a.dataset.w; zeig(); starte((WOERTER.find(w => w[0] === a.dataset.w) || [])[1]); });
      const vor = () => { if (B3 && !puffer) B3.wort(a.dataset.w, zone((WOERTER.find(w => w[0] === a.dataset.w) || [])[1])); }, ab = () => { if (B3 && !puffer) B3.wort(''); };
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') vor(); }); a.addEventListener('pointerleave', ab); a.addEventListener('focus', vor); a.addEventListener('blur', ab);
    }
    if (B3) {
      let y0 = 0, x0 = 0; const tipp = e => { const z = B3.tipp(e.clientX, e.clientY); if (z) { CK.sound('key'); if (z.length === 1 && z !== ' ') nimm(z); } };
      hero.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; if (e.pointerType === 'mouse') tipp(e); else { x0 = e.clientX; y0 = e.clientY; } });
      hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && !e.target.closest('a,button') && Math.hypot(e.clientX - x0, e.clientY - y0) < 10) tipp(e); B3.los(); }); addEventListener('pointerup', () => B3.los(), o); addEventListener('pointercancel', () => B3.los(), o);
      hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = hero.getBoundingClientRect(); B3.zeiger((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); hero.style.cursor = !e.target.closest('a,button') && B3.ueber(e.clientX, e.clientY) ? 'pointer' : ''; });
      addEventListener('scroll', () => { const v = scrollY / Math.max(1, hero.offsetHeight); if (v < 1.05) B3.rolle(Math.min(1, v)); }, { passive: true, signal: ctl.signal });
    }
    const kopf = () => { const t = $('#top'); if (t) hero.style.setProperty('--kopf', t.offsetHeight + 'px'); }; kopf(); addEventListener('resize', kopf, o);
    raus = () => { raus = null; ctl.abort(); if (B3) B3.weg(); };
    requestAnimationFrame(() => { if (el.isConnected) { kopf(); if (B3) B3.zeige($('.st-buehne', el)); } });
    return el;
  };
  CK.on('route', ({ id }) => { if (id !== 'start' && raus) raus(); });
}
