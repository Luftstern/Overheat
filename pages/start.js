/* Startseite: Sie IST der Tipptest. #start zeigt dieselbe Runde wie #tipptest, mit denselben Rekorden und Einstellungen.
   Darunter eine Zeile mit den zuletzt gespielten Spielen. */
{
  const { T, h, esc, num, games, byId } = CK;
  // Unter der Adresse „start“ findet der Seitenwechsel damit das Spiel; nicht aufzählbar, damit es nirgends doppelt auftaucht.
  Object.defineProperty(byId, 'start', { value: byId.tipptest, enumerable: false });
  CK.pages.start = () => h('<section class="page"></section>'); // nur für das Menü, das ausschließlich Einträge mit Seite zeigt

  CK.css(`
  .st-zuletzt{list-style:none;margin:0;padding:16px 0 26px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px 28px;transition:opacity .2s}
  .st-zuletzt a{display:block;color:var(--ink);text-decoration:none;font-size:15px;line-height:1.45;font-weight:500}.st-zuletzt a span{display:block;color:var(--mute);font-weight:400;white-space:nowrap}.st-zuletzt a:hover{color:var(--acc)}.st-zuletzt a span i{font-style:normal}
  @media(max-width:1000px){.st-zuletzt li:nth-child(5){display:none}}
  @media(max-width:760px){.st-zuletzt{display:block;padding:0 0 8px}.st-zuletzt li:nth-child(5){display:block}.st-zuletzt li{border-bottom:1px solid var(--line)}.st-zuletzt li:last-child{border:0}.st-zuletzt a{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:46px}}`);

  const last = g => Math.max(0, ...Object.values(CK.S.games[g.id] || {}).map(r => r.hist.length ? r.hist[r.hist.length - 1].t || 0 : 0));
  // Bestwert aus der Variante, in der du dem Richtwert am nächsten kommst
  const wert = g => {
    let b = null; for (const [v, r] of Object.entries(CK.S.games[g.id] || {})) { const q = CK.ratio(g, r.best, v); if (!b || q > b.q) b = { q, s: r.best }; }
    return b ? `<i style="color:${CK.heatText(b.q)}">${esc(CK.fmt(g, b.s))}</i>` : T('noch kein Wert', 'no score yet');
  };
  const zeile = () => {
    const l = games.filter(g => g.par && g.id !== 'tipptest' && last(g)).sort((a, b) => last(b) - last(a)).slice(0, 5);
    for (const id of ['cps', 'reaktion', 'aim', 'sequenz', 'wortregen', 'leertaste']) if (l.length < 5 && byId[id] && !l.includes(byId[id])) l.push(byId[id]);
    return h(`<ul class="st-zuletzt" aria-label="${T('Zuletzt gespielt', 'Recently played')}">${l.map(g => `<li><a href="#${g.id}">${esc(g.name)}<span>${wert(g)}</span></a></li>`).join('')}<li><a href="#spiele">${T(`Alle ${num(games.length)} Spiele`, `All ${num(games.length)} games`)}<span>${T('nach Bereich', 'by area')}</span></a></li></ul>`);
  };
  CK.on('route', ({ game }) => { const c = CK.cur, p = document.querySelector('.play'); if (!p || !c || c.play || !game || game.id !== 'tipptest') return; p.append(zeile()); dispatchEvent(new Event('resize')); if (byId.start === game && /^(#start)?$/.test(location.hash)) document.title = 'Overheat'; });
}
