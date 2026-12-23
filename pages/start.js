/* Startseite: Sie IST der Tipptest. #start zeigt dieselbe Runde wie #tipptest, mit denselben Rekorden und Einstellungen.
   Darunter drei Spalten: zuletzt gespielt, Tageslauf, Rangliste. */
{
  const { T, h, esc, num, games, byId, $ } = CK;
  // Unter der Adresse „start“ findet der Seitenwechsel damit das Spiel; nicht aufzählbar, damit es nirgends doppelt auftaucht.
  Object.defineProperty(byId, 'start', { value: byId.tipptest, enumerable: false });
  CK.pages.start = () => h('<section class="page"></section>'); // nur für das Menü, das ausschließlich Einträge mit Seite zeigt

  CK.css(`
  .st-unten{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px clamp(24px,3vw,44px);margin-top:clamp(28px,6vh,64px);transition:opacity .16s}body.playing .st-unten{opacity:.25}
  .st-unten h2{margin:0 0 8px;font-size:17px}.st-unten ul{list-style:none;margin:0;padding:0}.st-unten li{border-top:1px solid var(--line)}
  .st-unten :is(a,button,.z){display:flex;justify-content:space-between;align-items:center;gap:14px;width:100%;min-height:42px;padding:0;border:0;background:none;color:var(--mute);text-align:left;text-decoration:none}.st-unten :is(a,button):hover{color:var(--ink)}.st-unten span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .st-unten b{color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}.st-unten .offen{color:var(--mute);font-weight:400}.st-unten .me span{color:var(--ink)}.st-unten .mehr{color:var(--acc)}
  .play.st .ghead h1{display:none}.play.st .ghead{justify-content:flex-end}
  @media(max-width:760px){.st-unten{grid-template-columns:minmax(0,1fr)}}`);

  const zuletzt = () => {
    const l = CK.recentGames().filter(g => g.id !== 'tipptest').slice(0, 4), neu = !l.length; if (neu) l.push(...['cps', 'reaktion', 'aim', 'turm'].map(id => byId[id]));
    return h(`<section><h2>${neu ? T('Fang hier an', 'Start here') : T('Zuletzt gespielt', 'Recently played')}</h2><ul>${l.map(g => `<li><a href="#${g.id}"><span>${esc(g.name)}</span><b>${esc(g.par ? CK.bestText(g) : '')}</b></a></li>`).join('')}</ul></section>`);
  };
  const heute = () => {
    const D = CK.daily; if (!D) return null; const tag = CK.day(), e = D.entry(tag), l = e ? e.g.map(id => byId[id]).filter(Boolean) : D.gamesOf(tag), n = e ? e.p.length : 0;
    const el = h(`<section><h2>${T('Tageslauf', 'Daily Run')}</h2><ul>${l.map((g, i) => `<li><div class="z"><span>${esc(g.name)}</span>${i < n ? `<b>${num(e.p[i])}</b>` : `<b class="offen">${T('offen', 'open')}</b>`}</div></li>`).join('')}<li>${e && e.done ? `<a class="mehr" href="#daily"><span>${T('Ergebnis ansehen', 'View result')}</span><b>${num(e.total)}</b></a>` : `<button type="button" class="mehr">${n ? T('Weiterspielen', 'Continue') : T('Starten', 'Start')}</button>`}</li></ul></section>`), b = $('button', el);
    if (b) b.onclick = () => D.start(); return el;
  };
  const rang = () => {
    const el = h(`<section><h2>${T('Rangliste', 'Leaderboard')}</h2><ul aria-live="polite"></ul></section>`), B = CK.board, ul = $('ul', el);
    const fuell = async () => {
      let l = []; try { l = B ? await B.overall(3) : []; } catch { } if (!Array.isArray(l)) l = []; const on = B && B.online;
      ul.replaceChildren(...l.slice(0, 3).map((r, i) => { const x = h(`<li class="${r.me ? 'me' : ''}"><div class="z"><span></span><b>${num(Number(r.score) || 0)}</b></div></li>`); $('span', x).textContent = (on ? `${r.rank || i + 1}  ` : '') + (r.name || (r.me ? T('Du', 'You') : T('Ohne Namen', 'No name'))); return x; }),
        h(`<li><a class="mehr" href="#rangliste">${l.length ? T('Ganze Rangliste', 'Full leaderboard') : T('Zur Rangliste', 'Open leaderboard')}</a></li>`));
    };
    fuell(); if (B && B.onChange) { const ab = B.onChange(() => { if (el.isConnected) fuell(); }), q = CK.on('route', () => { if (!el.isConnected) { ab && ab(); q && q(); } }); } return el;
  };
  CK.on('route', ({ game }) => {
    const c = CK.cur, p = $('.play'); if (!p || !c || c.play || !game || game.id !== 'tipptest') return;
    p.classList.add('st'); const u = h('<div class="st-unten"></div>'); u.append(...[zuletzt(), heute(), rang()].filter(Boolean)); p.append(u); dispatchEvent(new Event('resize')); if (/^(#start)?$/.test(location.hash)) document.title = 'Overheat';
  });
}
