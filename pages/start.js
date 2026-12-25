/* Startseite: Sie IST der Tipptest. #start zeigt dieselbe Runde wie #tipptest, mit denselben Rekorden und Einstellungen.
   Darunter drei Spalten: weiterspielen (nächste Medaille, zuletzt gespielt), Tageslauf mit Serie, Rangliste oder eigener Stand. */
{
  const { T, h, esc, num, games, byId, $ } = CK;
  // Unter der Adresse „start“ findet der Seitenwechsel damit das Spiel; nicht aufzählbar, damit es nirgends doppelt auftaucht.
  Object.defineProperty(byId, 'start', { value: byId.tipptest, enumerable: false });
  CK.pages.start = () => h('<section class="page"></section>'); // nur für das Menü, das ausschließlich Einträge mit Seite zeigt

  CK.css(`
  .st-unten{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px clamp(24px,3vw,44px);margin-top:clamp(28px,6vh,64px);transition:opacity .16s}body.playing .st-unten{opacity:.25}
  .st-unten h2{display:flex;justify-content:space-between;align-items:baseline;gap:14px;margin:0 0 8px;font-size:17px}.st-unten small{font-size:14px;font-weight:400;color:var(--mute)}
  .st-unten a.w{display:grid;grid-template-columns:1fr auto;gap:1px 14px;padding:9px 0}.st-unten .w :is(small,.bar){grid-column:1/-1}.st-unten .w>span:first-child{white-space:normal;overflow-wrap:anywhere}.st-unten .w .bar{height:3px;margin-top:5px}.st-unten b{flex:none}.st-unten ul{list-style:none;margin:0;padding:0}.st-unten li{border-top:1px solid var(--line)}
  .st-unten :is(a,button,.z){display:flex;justify-content:space-between;align-items:center;gap:14px;width:100%;min-height:42px;padding:0;border:0;background:none;color:var(--mute);text-align:left;text-decoration:none}.st-unten :is(a,button):hover{color:var(--ink)}.st-unten span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .st-unten b{color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}.st-unten .offen{color:var(--mute);font-weight:400}.st-unten .me span{color:var(--ink)}.st-unten .mehr{color:var(--acc)}
  .play.st .ghead h1{display:none}.play.st .ghead{justify-content:flex-end}
  @media(max-width:760px){.st-unten{grid-template-columns:minmax(0,1fr)}}`);

  // Zuerst das Spiel, das am knappsten vor der nächsten Medaille steht, dann die zuletzt gespielten
  const zuletzt = () => {
    const da = CK.recentGames().filter(g => g.id !== 'tipptest'), k = g => (CK.nextMedal(g) || { k: 0 }).k, nah = da.filter(k).sort((a, b) => k(b) - k(a)).slice(0, 1), l = da.length ? [...new Set([...nah, ...da])].slice(0, 3) : ['cps', 'reaktion', 'aim'].map(id => byId[id]);
    const zeile = g => { const n = CK.nextMedal(g), m = n && CK.MEDALS[n.i]; return `<li><a class="w" href="#${g.id}"><span>${esc(g.name)}</span><b>${esc(g.par ? CK.bestText(g) : '')}</b>${n ? `<small>${esc(n.k >= .85 ? T(`Knapp vor ${m}, ab ${n.text}`, `Close to ${m}, at ${n.text}`) : CK.nextText(g))}</small>${n.k ? `<span class="bar"><i style="width:${Math.floor(n.k * 100)}%"></i></span>` : ''}` : g.par ? `<small>${T('Alle Medaillen geholt', 'All medals earned')}</small>` : ''}</a></li>`; };
    return h(`<section><h2>${da.length ? T('Weiterspielen', 'Keep playing') : T('Fang hier an', 'Start here')}</h2><ul>${l.map(zeile).join('')}</ul></section>`);
  };
  const serie = () => { const s = CK.progress && CK.progress.streakInfo(); return !s || s.n < (s.playedToday ? 2 : 1) ? '' : `<li><div class="z"><span>${s.n === 1 ? T('1 Tag in Folge', '1 day in a row') : T(`${num(s.n)} Tage in Folge`, `${num(s.n)} days in a row`)}</span><b class="offen">${s.playedToday ? T('heute gespielt', 'played today') : T('heute fehlt noch', 'not yet today')}</b></div></li>`; };
  const heute = () => {
    const D = CK.daily; if (!D) return null; const tag = CK.day(), e = D.entry(tag), l = e ? e.g.map(id => byId[id]).filter(Boolean) : D.gamesOf(tag), n = e ? e.p.length : 0;
    const el = h(`<section><h2>${T('Tageslauf', 'Daily Run')}${n ? `<small>${T(`${n} von ${l.length} gespielt`, `${n} of ${l.length} played`)}</small>` : ''}</h2><ul>${l.map((g, i) => `<li><div class="z${n && i === n ? ' me' : ''}"><span>${esc(g.name)}</span>${i < n ? `<b>${num(e.p[i])}</b>` : `<b class="offen">${n && i === n ? T('als Nächstes', 'up next') : T('offen', 'open')}</b>`}</div></li>`).join('')}${serie()}<li>${e && e.done ? `<a class="mehr" href="#daily"><span>${T('Ergebnis ansehen', 'View result')}</span><b>${num(e.total)}</b></a>` : `<button type="button" class="mehr">${n ? T('Weiterspielen', 'Continue') : T('Starten', 'Start')}</button>`}</li></ul></section>`), b = $('button', el);
    if (b) b.onclick = () => D.start(); return el;
  };
  // Mit Verbindung: die ersten drei, dein Platz und was bis zum nächsten fehlt. Ohne Verbindung oder leer: dein eigener Stand.
  const rang = () => {
    const el = h(`<section><h2></h2><ul aria-live="polite"></ul></section>`), B = CK.board, ul = $('ul', el);
    const zeile = (name, wert, me) => { const x = h(`<li><div class="z${me ? ' me' : ''}"><span></span><b></b></div></li>`); $('span', x).textContent = name; $('b', x).textContent = wert; return x; };
    const eigen = () => { const p = games.filter(g => g.par), v = CK.level(), m = B && B.myTotal ? B.myTotal().score : 0; return [zeile(T('Punkte', 'Points'), num(m)), zeile(T('Medaillen', 'Medals'), T(`${p.filter(CK.medal).length} von ${p.length}`, `${p.filter(CK.medal).length} of ${p.length}`)), zeile(T(`Bis Level ${v.l + 1}`, `To level ${v.l + 1}`), `${num(v.need - v.have)} ${CK.HEAT}`)]; };
    const fuell = async () => {
      let l = []; try { l = B ? await B.overall(100) : []; } catch { } if (!Array.isArray(l)) l = []; const on = !!(B && B.online && l.length), i = l.findIndex(r => r.me), vor = i > 0 && l[i].rank ? l.slice(0, i).reverse().find(r => r.score > l[i].score) : null;
      $('h2', el).textContent = on ? T('Rangliste', 'Leaderboard') : T('Dein Stand', 'Your standing');
      ul.replaceChildren(...on ? l.filter((r, k) => k < 3 || r.me).map(r => zeile(`${r.rank || '–'}  ${r.name || (r.me ? T('Du', 'You') : T('Ohne Namen', 'No name'))}`, num(Number(r.score) || 0), r.me)) : eigen(), ...vor ? [zeile(T(`Bis Platz ${vor.rank} fehlen`, `To place ${vor.rank}`), T(`${num(vor.score - l[i].score)} Punkte`, `${num(vor.score - l[i].score)} points`))] : [],
        h(`<li><a class="mehr" href="#rangliste">${on ? T('Ganze Rangliste', 'Full leaderboard') : T('Zur Rangliste', 'Open leaderboard')}</a></li>`));
    };
    fuell(); if (B && B.onChange) { const ab = B.onChange(() => { if (el.isConnected) fuell(); }), q = CK.on('route', () => { if (!el.isConnected) { ab && ab(); q && q(); } }); } return el;
  };
  const spalten = () => [zuletzt(), heute(), rang()].filter(Boolean);
  // Nach jeder Runde neu: Rekord, Serie und Punkte stimmen dann auch ohne Seitenwechsel
  CK.on('finish', () => { const u = $('.st-unten'); if (u) setTimeout(() => u.isConnected && u.replaceChildren(...spalten())); });
  CK.on('route', ({ game }) => {
    const c = CK.cur, p = $('.play'); if (!p || !c || c.play || !game || game.id !== 'tipptest') return;
    p.classList.add('st'); const u = h('<div class="st-unten"></div>'); u.append(...spalten()); p.append(u); dispatchEvent(new Event('resize')); if (/^(#start)?$/.test(location.hash)) document.title = 'Overheat';
  });
}
