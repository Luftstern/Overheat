/* Herausforderung per Link: Das Ergebnis einer Runde steckt komplett in der Adresse, der Freund bekommt dieselbe Aufgabe (gleicher Startwert).
   #duell-<spiel>.<optionen mit ~>.<startwert>.<sprache d|e>.<name>.<wert>.<prüfzeichen>. Nichts davon wird gespeichert oder verschickt; gemerkt werden nur Zähler für Erfolge
   in CK.S.data.duell = {gespielt, gewonnen, gesendet}. Alles aus der Adresse ist fremd: liesLink lässt nur bekannte Spiele, erlaubte Optionen und plausible Werte durch. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, BASIS = 'https://luftstern.github.io/Overheat/', VOR = '#duell-';
  const icon = n => { try { return (CK.art && CK.art.icon && CK.art.icon(n)) || ''; } catch { return ''; } };
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
  const glyph = g => `<svg viewBox="0 0 48 48" aria-hidden="true">${g.icon || ''}</svg>`;
  const data = () => { const d = P.store('duell'); for (const k of ['gespielt', 'gewonnen', 'gesendet']) if (!(Number.isFinite(d[k]) && d[k] > 0)) d[k] = 0; return d; };
  const sauber = s => [...String(s || '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}.]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, 16).join('').trim();
  const enc = s => encodeURIComponent(s).replace(/[!'()*~_-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  const pruef = t => { const r = CK.seeded('ov' + t); let s = ''; for (let i = 0; i < 3; i++) s += Math.floor(r() * 36).toString(36); return s; };
  const rund = x => +Number(x).toFixed(3), teilbar = (g, o) => !!g.par && !(g.id === 'tipptest' && ['eigen', 'training'].includes(o.modus)); // eigener Text und eigenes Training gibt es nur auf diesem Gerät
  const plausibel = (g, o, x) => { if (!Number.isFinite(x) || x < 0 || (g.better === 'low' && x <= 0)) return false; if (Array.isArray(g.limit) && (x < g.limit[0] || x > g.limit[1])) return false; return CK.ratio(g, x, CK.variant(g, o)) <= 6; };

  const machLink = ({ g, opts, saat, score, name = '' }) => {
    const f = [g.id, (g.opts || []).map(d => String(opts[d.id])).join('~'), saat, CK.EN ? 'e' : 'd', sauber(name), String(rund(score))];
    return `${VOR}${f[0]}.${f[1].split('~').map(enc).join('~')}.${f[2]}.${f[3]}.${enc(f[4])}.${f[5].replace('.', '_')}.${pruef(f.join('|'))}`;
  };
  // → {g, opts, saat, sprache, name, score} oder null
  const liesLink = hash => {
    if (typeof hash !== 'string' || !hash.startsWith(VOR) || hash.length > 400) return null;
    try {
      const t = hash.slice(VOR.length).split('.'); if (t.length !== 7) return null; const [id, o, saat, sprache, n, w, p] = t;
      if (!/^[a-z]{2,24}$/.test(id) || !/^[a-z0-9]{4,12}$/.test(saat) || !/^[de]$/.test(sprache) || !/^\d{1,8}(_\d{1,3})?$/.test(w)) return null;
      const g = CK.byId[id]; if (!g || !g.par) return null; const ds = g.opts || [], os = o === '' ? [] : o.split('~').map(decodeURIComponent); if (os.length !== ds.length) return null;
      const opts = {}; for (let i = 0; i < ds.length; i++) { const v = ds[i].values.find(x => String(x[0]) === os[i]); if (!v) return null; opts[ds[i].id] = v[0]; }
      const roh = decodeURIComponent(n), name = sauber(roh), score = Number(w.replace('_', '.')); if (roh !== name || !teilbar(g, opts) || !plausibel(g, opts, score)) return null;
      if (p !== pruef([id, os.join('~'), saat, sprache, name, String(score)].join('|'))) return null;
      return { g, opts, saat, sprache, name, score };
    } catch { return null; }
  };

  /* ---------- Teilen ---------- */
  const teilen = x => {
    const g = x.g, d0 = CK.me ? CK.me().name : ''; let mit = !!d0;
    const el = h(`<div class="d-teil"><h2>${T('Freund herausfordern', 'Challenge a friend')}</h2><p>${T(`Dein Freund bekommt in ${esc(g.name)} genau deine Aufgabe und muss <b>${esc(CK.fmt(g, x.score))}</b> schlagen.`, `Your friend gets exactly your task in ${esc(g.name)} and has to beat <b>${esc(CK.fmt(g, x.score))}</b>.`)}</p>
      <label class="d-name"><span>${T('Dein Name (darf leer bleiben)', 'Your name (may stay empty)')}</span><input class="txt" maxlength="16" autocomplete="off" spellcheck="false"></label><textarea class="txt" readonly rows="3" aria-label="${T('Link', 'Link')}"></textarea><p class="mute">${T('Alles steckt im Link. Auf der Insel wird davon nichts gespeichert.', 'Everything is in the link. The island stores none of it.')}</p>
      <div class="acts"><button class="btn go" data-kopie>${icon('share')}${T('Link kopieren', 'Copy link')}</button>${navigator.share ? `<button class="btn" data-senden>${T('Senden', 'Send')}</button>` : ''}<button class="btn ghost" data-zu>${T('Schließen', 'Close')}</button></div></div>`), inp = el.querySelector('input'), box = el.querySelector('textarea');
    inp.value = mit ? sauber(d0) : ''; const link = () => BASIS + machLink({ ...x, name: inp.value }), zeig = () => { box.value = link(); }; inp.oninput = zeig; zeig();
    const zaehl = () => { data().gesendet++; CK.checkAch(); CK.save(); }, m = CK.modal(el, { label: T('Freund herausfordern', 'Challenge a friend') });
    el.querySelector('[data-kopie]').onclick = () => { zaehl(); CK.copyText(box.value, box); }; el.querySelector('[data-zu]').onclick = () => m.close(); box.onclick = () => box.select();
    const s = el.querySelector('[data-senden]'); if (s) s.onclick = async () => { try { await navigator.share({ title: 'Overheat', text: T(`${g.name}: Schlag ${CK.fmt(g, x.score)}`, `${g.name}: beat ${CK.fmt(g, x.score)}`), url: link() }); zaehl(); } catch { /* abgebrochen */ } };
  };
  CK.resultExtras.push(r => {
    const saat = CK.cur && CK.cur.saat; if (!r.valid || r.play || !saat || !teilbar(r.g, r.opts) || !plausibel(r.g, r.opts, r.score)) return null;
    const b = h(`<button class="d-knopf">${icon('swords')}<span><b>${T('Freund herausfordern', 'Challenge a friend')}</b><small>${T('Gleiche Aufgabe, per Link', 'Same task, by link')}</small></span></button>`), x = { g: r.g, opts: { ...r.opts }, saat, score: r.score }; b.onclick = () => teilen(x); return b;
  });

  /* ---------- Seite des Links ---------- */
  let letzt = null; // Ergebnis zum gerade offenen Link, nur im Speicher der Seite: {hash, ok, score, text, n}
  const stufen = x => (x.g.opts || []).filter(d => !d.when || d.when(x.opts)).map(d => (d.values.find(v => v[0] === x.opts[d.id]) || ['', ''])[1]).filter(Boolean).join(', ');
  const los = (x, hash) => CK.einsatz(x.g.id, {
    opts: x.opts, seed: x.saat, frei: true, zurueck: hash, bar: h(`<div class="f-bar"><strong>${T('Herausforderung', 'Challenge')}</strong><span class="f-ziel">${esc(x.name || T('Dein Freund', 'Your friend'))}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(x.g, x.score))}</b></span></div>`),
    fertig(r) {
      const e = urteil(x, r), d = data(), erst = !letzt || letzt.hash !== hash; letzt = { hash, ...r, e, n: erst ? 1 : letzt.n + 1, neu: 1 }; if (erst) d.gespielt++;
      if (erst) { letzt.xp = e > 0 ? 40 : 15; if (e > 0) d.gewonnen++; CK.addXp(letzt.xp); } CK.S.days[CK.day()] = (CK.S.days[CK.day()] || 0) + 1; CK.checkAch(); CK.save(); CK.header();
      return e > 0 ? T('Geschlagen!', 'Beaten!') : e === 0 ? T('Gleichstand', 'A tie') : T('Nicht geschafft', 'Not beaten');
    },
    abbruch() { CK.toast(T('Herausforderung verlassen. Öffne den Link noch einmal, um neu anzufangen.', 'Challenge left. Open the link again to start over.')); }
  });
  const urteil = (x, r) => !r.ok ? -1 : CK.fmt(x.g, r.score) === CK.fmt(x.g, x.score) ? 0 : CK.better(x.g, r.score, x.score) ? 1 : -1;
  const seite = hash => {
    const x = liesLink(hash);
    if (!x) return h(`<section class="page d-seite"><h1>${T('Dieser Link stimmt nicht', 'This link is not right')}</h1><p class="lead">${T('Vielleicht wurde er beim Kopieren abgeschnitten. Lass ihn dir noch einmal schicken.', 'It may have been cut off while copying. Ask for it again.')}</p><div class="acts"><a class="btn go" href="#start">${T('Zur Insel', 'To the island')}</a><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
    const l = letzt && letzt.hash === hash ? letzt : null, wer = x.name || T('Dein Freund', 'Your friend'), g = x.g, fremd = x.sprache !== (CK.EN ? 'e' : 'd'), ich = CK.me ? CK.me() : { avatar: 'krabbe' }, bild = id => { try { return CK.avatar ? CK.avatar(id) : ''; } catch { return ''; } };
    const el = h(`<section class="page d-seite ohne-kopf" data-zone="${g.group}"><div class="d-plakat${l ? ' fertig' : ''}"><div class="d-seite1${l && l.e < 0 ? ' sieg' : ''}"><div class="d-bild">${bild(ich.avatar === 'papagei' ? 'gecko' : 'papagei')}</div><h2>${esc(wer)}</h2><b class="d-wert">${esc(CK.fmt(g, x.score))}</b></div>
      <div class="d-seite2${l && l.e > 0 ? ' sieg' : ''}"><div class="d-bild">${bild(ich.avatar)}</div><h2>${T('Du', 'You')}</h2><b class="d-wert">${l ? esc(l.text) : '?'}</b></div><div class="d-spiel"><span>${glyph(g)}</span></div></div>
      <div class="d-unten"><div><h1>${l ? l.e > 0 ? T(`Du hast ${esc(wer)} geschlagen`, `You beat ${esc(wer)}`) : l.e === 0 ? T('Gleichstand', 'A tie') : T(`${esc(wer)} bleibt vorn`, `${esc(wer)} stays ahead`) : T(`${esc(wer)} fordert dich heraus`, `${esc(wer)} challenges you`)}</h1>
        <p>${l ? l.xp && l.neu ? `+${l.xp} ${HEAT}. ` : '' : `<b>${esc(g.name)}</b>${stufen(x) ? ` (${esc(stufen(x))})` : ''}. ${esc(g.how)}`}</p><p class="mute">${T('Du spielst genau dieselbe Aufgabe. Weil man sie üben kann, zählt die Runde nicht für Rekorde.', 'You play exactly the same task. Because it can be practised, the round does not count for records.')}</p>${fremd ? `<p class="d-sprache">${T('Die Herausforderung stammt aus der englischen Fassung, Wörter und Texte können anders sein.', 'This challenge comes from the German version, so words and texts may differ.')} <button class="btn small">${T('Auf Englisch umschalten', 'Switch to German')}</button></p>` : ''}</div>
        <div class="acts">${l && l.ok ? `<button class="btn go" data-zurueck>${icon('share')}${T('Zurückfordern', 'Challenge back')}</button>` : ''}<button class="btn ${l && l.ok ? '' : 'go big'}" data-los>${l ? T('Noch einmal', 'Try again') : T('Annehmen', 'Accept')}</button><a class="btn ghost" href="#${l ? 'modi' : 'start'}">${l ? T('Alle Modi', 'All modes') : T('Zur Insel', 'To the island')}</a></div></div></section>`);
    el.querySelector('[data-los]').onclick = () => los(x, hash); const z = el.querySelector('[data-zurueck]'); if (z) z.onclick = () => teilen({ g, opts: x.opts, saat: x.saat, score: l.score }); const s = el.querySelector('.d-sprache button'); if (s) s.onclick = () => CK.setLang(CK.EN ? 'de' : 'en');
    if (l && l.neu) { l.neu = 0; setTimeout(() => { if (!el.isConnected) return; if (l.e > 0) { fx('confetti'); fx('erupt', .6); } }, 350); }
    return el;
  };
  // Die Adresse ist jedes Mal anders, deshalb wird die Seite kurz vor dem Seitenwechsel angelegt (nicht aufzählbar, damit Listen aller Seiten sie nicht sehen).
  const anlegen = () => { const x = location.hash; if (x.startsWith(VOR)) { const id = x.slice(1).split('/')[0]; if (!Object.prototype.hasOwnProperty.call(CK.pages, id)) Object.defineProperty(CK.pages, id, { value: () => seite('#' + id), configurable: true }); } };
  addEventListener('hashchange', anlegen); CK.on('boot', anlegen);

  P.add('du_link', '@', T('Flaschenpost', 'Message in a Bottle'), T('Verschick eine Herausforderung', 'Send a challenge'), () => [data().gesendet, 1]);
  P.add('du_sieg', 'V', T('Angenommen', 'Accepted'), T('Schlag jemanden, der dich per Link herausgefordert hat', 'Beat someone who challenged you by link'), () => [data().gewonnen, 1]);
  CK.duellLink = { machLink, liesLink, BASIS, teilen };

  CK.css(`
.d-knopf{border:0;width:100%;display:flex;align-items:center;gap:14px;text-align:left;background:var(--c2);color:var(--c2i);border-radius:18px 15px 19px 14px;padding:12px 18px;min-height:62px;box-shadow:0 5px 0 rgba(0,0,0,.3);transition:transform .15s var(--ease)}.d-knopf:hover:enabled{transform:translateY(-3px)}.d-knopf svg{width:30px;height:30px;flex:none}.d-knopf b{display:block;font-size:18px;line-height:1.2}.d-knopf small{font-size:15px}
.d-teil{display:grid;gap:12px}.d-teil h2,.d-teil p{margin:0}.d-name{display:grid;gap:5px;font-weight:600}.d-teil textarea{min-height:84px;overflow-wrap:anywhere;word-break:break-all}
.d-plakat{position:relative;display:grid;grid-template-columns:1fr 1fr;margin-top:26px;border-radius:32px 27px 35px 28px;overflow:hidden;box-shadow:0 9px 0 rgba(0,0,0,.3)}.d-seite1,.d-seite2{display:grid;justify-items:center;align-content:center;gap:8px;padding:34px 26px 38px;min-height:min(46vh,400px);text-align:center}.d-seite1{background:var(--click);color:var(--clicki);clip-path:polygon(0 0,100% 0,94% 100%,0 100%);margin-right:-3%}.d-seite2{background:var(--type);color:var(--typei);clip-path:polygon(6% 0,100% 0,100% 100%,0 100%);margin-left:-3%}.d-bild{width:clamp(96px,14vw,170px);aspect-ratio:1}.d-bild svg{width:100%;height:100%;display:block}.d-plakat h2{margin:0;font-size:clamp(20px,2.6vw,32px);overflow-wrap:anywhere}.d-wert{font:400 clamp(30px,6vw,74px)/1.05 var(--display);overflow-wrap:anywhere}.d-seite1 .d-bild{animation:d-links .6s var(--ease)}.d-seite2 .d-bild{animation:d-rechts .6s var(--ease)}@keyframes d-links{from{transform:translateX(-140%)}}@keyframes d-rechts{from{transform:translateX(140%)}}
.d-plakat.fertig>div:not(.sieg):not(.d-spiel) .d-bild{opacity:.45}.d-plakat .sieg .d-wert{animation:f-stoss .6s var(--ease)}.d-spiel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}.d-spiel span{display:grid;place-items:center;width:clamp(72px,9vw,116px);aspect-ratio:1;border-radius:50%;background:var(--bar);color:var(--lava)}.d-spiel svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}
.d-unten{display:grid;grid-template-columns:minmax(0,1.5fr) auto;gap:18px 34px;align-items:center;margin-top:30px}.d-unten>*{min-width:0}.d-unten h1{overflow-wrap:anywhere;margin:0 0 8px!important;font-size:clamp(28px,4vw,50px)}.d-unten p{max-width:60ch;margin:0 0 6px}.d-sprache .btn{margin-top:6px}
@media(max-width:760px){.d-plakat{margin-top:14px}.d-seite1,.d-seite2{padding:22px 12px 26px;min-height:270px}.d-unten{grid-template-columns:minmax(0,1fr);margin-top:20px}}`);
}
