/* Herausforderung per Link: Das Ergebnis einer Runde steckt komplett in der Adresse, der Freund bekommt dieselbe Aufgabe (gleicher Startwert).
   #duell-<spiel>.<optionen mit ~>.<startwert>.<sprache d|e>.<name>.<wert>.<prüfzeichen>. Nichts davon wird gespeichert oder verschickt; gemerkt werden nur Zähler für Erfolge
   in CK.S.data.duell = {gespielt, gewonnen, gesendet}. Alles aus der Adresse ist fremd: liesLink lässt nur bekannte Spiele, erlaubte Optionen und plausible Werte durch. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, BASIS = 'https://luftstern.github.io/Overheat/', VOR = '#duell-';
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };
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
      <label class="d-name"><span>${T('Dein Name (darf leer bleiben)', 'Your name (may stay empty)')}</span><input class="txt" maxlength="16" autocomplete="off" spellcheck="false"></label><textarea class="txt" readonly rows="3" aria-label="${T('Link', 'Link')}"></textarea><p class="mute">${T('Alles steckt im Link. Gespeichert wird davon nichts.', 'Everything is in the link. None of it is stored.')}</p>
      <div class="acts"><button class="btn go" data-kopie>${T('Link kopieren', 'Copy link')}</button>${navigator.share ? `<button class="btn" data-senden>${T('Senden', 'Send')}</button>` : ''}<button class="btn ghost" data-zu>${T('Schließen', 'Close')}</button></div></div>`), inp = el.querySelector('input'), box = el.querySelector('textarea');
    inp.value = mit ? sauber(d0) : ''; const link = () => BASIS + machLink({ ...x, name: inp.value }), zeig = () => { box.value = link(); }; inp.oninput = zeig; zeig();
    const zaehl = () => { data().gesendet++; CK.checkAch(); CK.save(); }, m = CK.modal(el, { label: T('Freund herausfordern', 'Challenge a friend') });
    el.querySelector('[data-kopie]').onclick = () => { zaehl(); CK.copyText(box.value, box); }; el.querySelector('[data-zu]').onclick = () => m.close(); box.onclick = () => box.select();
    const s = el.querySelector('[data-senden]'); if (s) s.onclick = async () => { try { await navigator.share({ title: 'Overheat', text: T(`${g.name}: Schlag ${CK.fmt(g, x.score)}`, `${g.name}: beat ${CK.fmt(g, x.score)}`), url: link() }); zaehl(); } catch { /* abgebrochen */ } };
  };
  CK.resultExtras.push(r => {
    const saat = CK.cur && CK.cur.saat; if (!r.valid || r.play || !saat || !teilbar(r.g, r.opts) || !plausibel(r.g, r.opts, r.score)) return null;
    const b = h(`<button class="d-knopf"><b>${T('Freund herausfordern', 'Challenge a friend')}</b><small>${T('Gleiche Aufgabe, per Link', 'Same task, by link')}</small></button>`), x = { g: r.g, opts: { ...r.opts }, saat, score: r.score }; b.onclick = () => teilen(x); return b;
  });

  /* ---------- Seite des Links ---------- */
  let letzt = null; // Ergebnis zum gerade offenen Link, nur im Speicher der Seite: {hash, ok, score, text, n}
  const stufen = x => (x.g.opts || []).filter(d => !d.when || d.when(x.opts)).map(d => (d.values.find(v => v[0] === x.opts[d.id]) || ['', ''])[1]).filter(Boolean).join(', ');
  const los = (x, hash) => CK.einsatz(x.g.id, {
    opts: x.opts, seed: x.saat, frei: true, zurueck: hash, bar: h(`<div class="f-bar"><strong>${T('Herausforderung', 'Challenge')}</strong><span class="f-ziel">${esc(x.name || T('Dein Freund', 'Your friend'))}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(x.g, x.score))}</b></span></div>`),
    fertig(r) {
      const e = urteil(x, r), d = data(), erst = !letzt || letzt.hash !== hash; letzt = { hash, ...r, e, n: erst ? 1 : letzt.n + 1, neu: 1 }; if (erst) d.gespielt++;
      if (erst) { letzt.xp = e > 0 ? 40 : 15; if (e > 0) d.gewonnen++; CK.addXp(letzt.xp); } CK.S.days[CK.day()] = (CK.S.days[CK.day()] || 0) + 1; CK.checkAch(); CK.save(); CK.header();
      return e > 0 ? T('Geschlagen', 'Beaten') : e === 0 ? T('Gleichstand', 'A tie') : T('Nicht geschafft', 'Not beaten');
    },
    abbruch() { CK.toast(T('Herausforderung verlassen. Öffne den Link noch einmal, um neu anzufangen.', 'Challenge left. Open the link again to start over.')); }
  });
  const urteil = (x, r) => !r.ok ? -1 : CK.fmt(x.g, r.score) === CK.fmt(x.g, x.score) ? 0 : CK.better(x.g, r.score, x.score) ? 1 : -1;
  const seite = hash => {
    const x = liesLink(hash);
    if (!x) return h(`<section class="page d-seite"><h1>${T('Dieser Link stimmt nicht', 'This link is not right')}</h1><p class="lead">${T('Vielleicht wurde er beim Kopieren abgeschnitten. Lass ihn dir noch einmal schicken.', 'It may have been cut off while copying. Ask for it again.')}</p><div class="acts"><a class="btn go" href="#spiele">${T('Alle Spiele', 'All games')}</a><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
    const l = letzt && letzt.hash === hash ? letzt : null, wer = x.name || T('Dein Freund', 'Your friend'), g = x.g, fremd = x.sprache !== (CK.EN ? 'e' : 'd');
    const q = [CK.ratio(g, x.score, CK.variant(g, x.opts)), l && l.ok ? CK.ratio(g, l.score, CK.variant(g, x.opts)) : 0], max = Math.max(1, ...q), balken = i => `<span class="bar"><i style="width:${(q[i] / max * 100).toFixed(1)}%"></i></span>`;
    const el = h(`<section class="page d-seite ohne-kopf fl-${g.group}"><div class="d-buehne bleed" aria-hidden="true">${CK.modusBild('link')}</div><div class="d-oben">${CK.cover(g.id)}<div class="d-kopf"><h1>${l ? l.e > 0 ? T(`Du hast ${esc(wer)} geschlagen`, `You beat ${esc(wer)}`) : l.e === 0 ? T('Gleichstand', 'A tie') : T(`${esc(wer)} bleibt vorn`, `${esc(wer)} stays ahead`) : T(`${esc(wer)} fordert dich heraus`, `${esc(wer)} challenges you`)}</h1><p class="lead">${l ? l.xp && l.neu ? `+${l.xp} ${HEAT}. ` : '' : `<b>${esc(g.name)}</b>${stufen(x) ? ` (${esc(stufen(x))})` : ''}. ${esc(g.how)}`}</p></div></div>
      <div class="d-plakat${l ? ' fertig' : ''}"><div class="d-seite1${l && l.e < 0 ? ' sieg' : ''}"><h2>${esc(wer)}</h2><b class="d-wert">${esc(CK.fmt(g, x.score))}</b>${balken(0)}</div><div class="d-seite2${l && l.e > 0 ? ' sieg' : ''}"><h2>${T('Du', 'You')}</h2><b class="d-wert">${l ? esc(l.text) : '?'}</b>${balken(1)}</div></div>
      <div class="d-unten"><div class="acts">${l && l.ok ? `<button class="btn go" data-zurueck>${T('Zurückfordern', 'Challenge back')}</button>` : ''}<button class="btn ${l && l.ok ? '' : 'go big'}" data-los>${l ? T('Noch einmal', 'Try again') : T('Annehmen', 'Accept')}</button><a class="btn ghost" href="#${l ? 'modi' : 'spiele'}">${l ? T('Alle Modi', 'All modes') : T('Alle Spiele', 'All games')}</a></div><p class="mute">${T('Du spielst genau dieselbe Aufgabe. Weil man sie üben kann, zählt die Runde nicht für Rekorde.', 'You play exactly the same task. Because it can be practised, the round does not count for records.')}</p>${fremd ? `<p class="d-sprache">${T('Die Herausforderung stammt aus der englischen Fassung, Wörter und Texte können anders sein.', 'This challenge comes from the German version, so words and texts may differ.')} <button class="btn small">${T('Auf Englisch umschalten', 'Switch to German')}</button></p>` : ''}</div></section>`);
    el.querySelector('[data-los]').onclick = () => los(x, hash); const z = el.querySelector('[data-zurueck]'); if (z) z.onclick = () => teilen({ g, opts: x.opts, saat: x.saat, score: l.score }); const s = el.querySelector('.d-sprache button'); if (s) s.onclick = () => CK.setLang(CK.EN ? 'de' : 'en');
    if (l && l.neu) { l.neu = 0; setTimeout(() => { if (!el.isConnected) return; if (l.e > 0) fx('erupt', .6); }, 350); }
    return el;
  };
  // Die Adresse ist jedes Mal anders, deshalb wird die Seite kurz vor dem Seitenwechsel angelegt (nicht aufzählbar, damit Listen aller Seiten sie nicht sehen).
  const anlegen = () => { const x = location.hash; if (x.startsWith(VOR)) { const id = x.slice(1).split('/')[0]; if (!Object.prototype.hasOwnProperty.call(CK.pages, id)) Object.defineProperty(CK.pages, id, { value: () => seite('#' + id), configurable: true }); } };
  addEventListener('hashchange', anlegen); CK.on('boot', anlegen);

  P.add('du_link', '@', T('Abgeschickt', 'Sent'), T('Verschick eine Herausforderung', 'Send a challenge'), () => [data().gesendet, 1]);
  P.add('du_sieg', 'V', T('Angenommen', 'Accepted'), T('Schlag jemanden, der dich per Link herausgefordert hat', 'Beat someone who challenged you by link'), () => [data().gewonnen, 1]);
  CK.duellLink = { machLink, liesLink, BASIS, teilen };

  CK.css(`
.d-knopf{border:0;border-top:1px solid var(--line);background:none;width:100%;display:grid;text-align:left;color:var(--ink);padding:12px 0;min-height:62px;transition:color .12s}.d-knopf b{font-weight:600;font-size:17px;line-height:1.3}.d-knopf small{font-size:14px;color:var(--mute)}.d-knopf:hover:enabled{color:var(--weiss);border-top-color:var(--mute)}
.d-teil{display:grid;gap:14px}.d-teil h2,.d-teil p{margin:0}.d-name{display:grid;gap:4px;color:var(--mute)}.d-teil textarea{min-height:84px;overflow-wrap:anywhere;word-break:break-all}
.d-seite{position:relative}.d-buehne{position:absolute;left:0;top:-80px;height:560px;z-index:-1;opacity:.5}.d-buehne .modbild{height:100%;border-radius:0;aspect-ratio:auto}.d-buehne::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,var(--bg),transparent 60%),linear-gradient(180deg,var(--bg),transparent 30%)}
.d-oben{display:grid;grid-template-columns:clamp(150px,18vw,250px) minmax(0,1fr);gap:clamp(18px,3vw,44px);align-items:end;margin-top:20px}.d-oben .cover{box-shadow:0 16px 40px #000a}.page .d-kopf h1{overflow-wrap:anywhere;font-size:clamp(48px,8vw,124px);line-height:.86;margin:0 0 16px}.d-kopf .lead b{color:var(--ink)}
.d-plakat{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:34px 0 36px}.d-plakat>div{display:grid;gap:10px;align-content:end;min-height:200px;padding:20px 24px 24px;border-radius:var(--r2);background:linear-gradient(170deg,#29262a,#19171a);box-shadow:inset 0 1px 0 #ffffff1f,0 7px 0 #0a090a}.page .d-plakat h2{margin:0;color:#c3bbb3;font-size:clamp(22px,2.600vw,34px);overflow-wrap:anywhere}.d-wert{font:900 clamp(38px,9vw,140px)/.86 var(--display);overflow-wrap:anywhere}.d-plakat .bar{height:10px;margin-top:8px;flex:none;border-radius:var(--r1);background:#0a090a}.d-plakat .bar>i{background:linear-gradient(90deg,var(--h2),var(--h3) 60%,var(--h4))}.d-plakat .sieg{box-shadow:inset 0 1px 0 #ffffff1f,0 7px 0 var(--h3),0 18px 50px color-mix(in srgb,var(--h3),transparent 65%)}.d-plakat .sieg h2,.d-plakat .sieg .d-wert{color:var(--weiss)}.d-plakat.fertig>div:not(.sieg) .d-wert{color:#a29b94}
.d-unten{display:grid;gap:16px}.d-unten p{max-width:62ch}.d-sprache .btn{margin-top:6px}
@media(max-width:560px){.d-oben{grid-template-columns:minmax(0,1fr)}.d-oben .cover{width:46%}.d-plakat{gap:10px}.d-plakat>div{padding:14px;min-height:150px}}`);
}
