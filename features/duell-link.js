/* Herausforderung per Link: Das Ergebnis einer Runde steckt komplett in der Adresse, der Freund bekommt dieselbe Aufgabe (gleicher Startwert).
   #duell-<spiel>.<optionen mit ~>.<startwert>.<sprache d|e>.<name>.<wert>.<prüfzeichen>. Nichts davon wird gespeichert oder verschickt; gemerkt werden nur Zähler für Erfolge
   in CK.S.data.duell = {gespielt, gewonnen, gesendet}. Alles aus der Adresse ist fremd: liesLink lässt nur bekannte Spiele, erlaubte Optionen und plausible Werte durch. */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress, BASIS = 'https://luftstern.github.io/Overheat/', VOR = '#duell-';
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
    const g = x.g, d0 = CK.me ? CK.me().name : '', mit = !!d0, handy = !!navigator.share && matchMedia('(pointer:coarse)').matches; // am Handy steht Senden vorn
    const el = h(`<div class="d-teil"><h2>${x.an ? T(`${esc(x.an)} zurückfordern`, `Challenge ${esc(x.an)} back`) : T('Freund herausfordern', 'Challenge a friend')}</h2><p>${x.an ? T(`${esc(x.an)} bekommt noch einmal dieselbe Aufgabe in ${esc(g.name)} und muss diesmal <b>${esc(CK.fmt(g, x.score))}</b> schlagen.`, `${esc(x.an)} gets the same task in ${esc(g.name)} again and now has to beat <b>${esc(CK.fmt(g, x.score))}</b>.`) : T(`Dein Freund bekommt in ${esc(g.name)} genau deine Aufgabe und muss <b>${esc(CK.fmt(g, x.score))}</b> schlagen.`, `Your friend gets exactly your task in ${esc(g.name)} and has to beat <b>${esc(CK.fmt(g, x.score))}</b>.`)}</p>
      <label class="d-name"><span>${T('Dein Name (darf leer bleiben)', 'Your name (may stay empty)')}</span><input class="txt" maxlength="16" autocomplete="off" spellcheck="false"></label><textarea class="txt" readonly rows="3" aria-label="${T('Link', 'Link')}"></textarea><p class="mute">${T('Alles steckt im Link. Gespeichert wird davon nichts.', 'Everything is in the link. None of it is stored.')}</p>
      <div class="acts">${handy ? `<button class="btn go" data-senden>${T('Senden', 'Send')}</button>` : ''}<button class="btn${handy ? '' : ' go'}" data-kopie>${T('Link kopieren', 'Copy link')}</button>${navigator.share && !handy ? `<button class="btn" data-senden>${T('Senden', 'Send')}</button>` : ''}<button class="btn ghost" data-zu>${T('Schließen', 'Close')}</button></div></div>`), inp = el.querySelector('input'), box = el.querySelector('textarea');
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
  let letzt = null; // Ergebnis zum gerade offenen Link, nur im Speicher der Seite: {hash, ok, score, text, e, n, neu, alle:[{ok, score, text}]}
  const stufen = x => (x.g.opts || []).filter(d => !d.when || d.when(x.opts)).map(d => (d.values.find(v => v[0] === x.opts[d.id]) || ['', ''])[1]).filter(Boolean).join(', ');
  const los = (x, hash) => CK.einsatz(x.g.id, {
    opts: x.opts, seed: x.saat, frei: true, zurueck: hash, bar: h(`<div class="f-bar"><strong>${T('Herausforderung', 'Challenge')}</strong><span class="f-ziel">${esc(x.name || T('Dein Freund', 'Your friend'))}<b>${T('Zu schlagen', 'To beat')}: ${esc(CK.fmt(x.g, x.score))}</b></span></div>`),
    fertig(r) {
      const e = urteil(x, r), d = data(), erst = !letzt || letzt.hash !== hash; letzt = { hash, ...r, e, n: erst ? 1 : letzt.n + 1, neu: 1, alle: [...(erst ? [] : letzt.alle), { ok: r.ok, score: r.score, text: r.text }] }; if (erst) d.gespielt++;
      if (erst) { letzt.xp = e > 0 ? 40 : 15; if (e > 0) d.gewonnen++; CK.addXp(letzt.xp); } CK.S.days[CK.day()] = (CK.S.days[CK.day()] || 0) + 1; CK.checkAch(); CK.save(); CK.header();
      return e > 0 ? T('Geschlagen', 'Beaten') : e === 0 ? T('Gleichstand', 'A tie') : T('Nicht geschafft', 'Not beaten');
    },
    abbruch() { CK.toast(T('Herausforderung verlassen. Öffne den Link noch einmal, um neu anzufangen.', 'Challenge left. Open the link again to start over.')); }
  });
  const urteil = (x, r) => !r.ok ? -1 : CK.fmt(x.g, r.score) === CK.fmt(x.g, x.score) ? 0 : CK.better(x.g, r.score, x.score) ? 1 : -1;
  const seite = hash => {
    const x = liesLink(hash);
    if (!x) return h(`<section class="page d-seite"><h1>${T('Dieser Link stimmt nicht', 'This link is not right')}</h1><p class="mute">${T('Vielleicht wurde er beim Kopieren abgeschnitten. Lass ihn dir noch einmal schicken.', 'It may have been cut off while copying. Ask for it again.')}</p><div class="acts"><a class="btn go" href="#spiele">${T('Alle Spiele', 'All games')}</a><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a></div></section>`);
    const l = letzt && letzt.hash === hash ? letzt : null, wer = x.name || T('Dein Freund', 'Your friend'), g = x.g, fremd = x.sprache !== (CK.EN ? 'e' : 'd');
    const q = [CK.ratio(g, x.score, CK.variant(g, x.opts)), l && l.ok ? CK.ratio(g, l.score, CK.variant(g, x.opts)) : 0], max = Math.max(1, ...q), marke = `<s style="left:${(q[0] / max * 100).toFixed(1)}%"></s>`, balken = i => `<span class="d-lauf"><span class="bar"><i style="width:${(q[i] / max * 100).toFixed(1)}%"></i></span>${i ? marke : ''}</span>`;
    // Zurück geht der beste Versuch, nicht der letzte
    const best = l && l.alle.filter(a => a.ok).reduce((a, b) => !a || CK.better(g, b.score, a.score) ? b : a, null), weit = l && l.ok && l.e ? CK.abstand(g, l.score, x.score, CK.variant(g, x.opts)) : '';
    const el = h(`<section class="page d-seite"><h1 class="d-urteil">${l ? l.e > 0 ? T(`Du hast ${esc(wer)} geschlagen`, `You beat ${esc(wer)}`) : l.e === 0 ? T('Gleichstand', 'A tie') : best && urteil(x, best) > 0 ? T(`Diesmal war ${esc(wer)} besser`, `${esc(wer)} was better this time`) : T(`${esc(wer)} bleibt vorn`, `${esc(wer)} stays ahead`) : T(`${esc(wer)} fordert dich heraus`, `${esc(wer)} challenges you`)}</h1><p class="mute">${esc(g.name)}${stufen(x) ? `, ${esc(stufen(x))}` : ''}${l && l.xp && l.neu ? `, +${l.xp} ${HEAT}` : ''}</p>${l ? '' : `<p class="d-wie">${esc(g.how)}</p>`}
      <div class="d-plakat${l ? ' fertig' : ''}"><div class="d-seite1${!l || l.e < 0 ? ' sieg' : ''}"><h2>${esc(wer)}</h2>${balken(0)}<b class="d-wert">${esc(CK.fmt(g, x.score))}</b></div><div class="d-seite2${l && l.e > 0 ? ' sieg' : ''}"><h2>${T('Du', 'You')}</h2>${balken(1)}<b class="d-wert">${l ? esc(l.text) : '?'}</b></div></div>
      ${weit ? `<p class="d-weit"><b>${T(`Du bist ${weit}.`, `You are ${weit}.`)}</b></p>` : ''}${l && l.alle.length > 1 ? `<p class="mute d-versuche">${T('Deine Versuche', 'Your attempts')}: ${l.alle.slice(-8).map(a => a === best ? `<b>${esc(a.text)}</b>` : esc(a.text)).join(', ')}</p>` : ''}
      <div class="acts">${best ? `<button class="btn go" data-zurueck>${T('Zurückfordern', 'Challenge back')}</button>` : ''}<button class="btn ${best ? '' : 'go big'}" data-los>${l ? T('Noch einmal', 'Try again') : T('Annehmen', 'Accept')}</button><a class="btn ghost" href="#${l ? 'modi' : 'spiele'}">${l ? T('Alle Modi', 'All modes') : T('Alle Spiele', 'All games')}</a></div><p class="mute d-unten">${T('Du spielst genau dieselbe Aufgabe. Weil man sie üben kann, zählt die Runde nicht für Rekorde.', 'You play exactly the same task. Because it can be practised, the round does not count for records.')}</p>${fremd ? `<p class="d-sprache">${T('Die Herausforderung stammt aus der englischen Fassung, Wörter und Texte können anders sein.', 'This challenge comes from the German version, so words and texts may differ.')} <button class="btn small">${T('Auf Englisch umschalten', 'Switch to German')}</button></p>` : ''}</section>`);
    el.querySelector('[data-los]').onclick = () => los(x, hash); const z = el.querySelector('[data-zurueck]'); if (z) z.onclick = () => teilen({ g, opts: x.opts, saat: x.saat, score: best.score, an: x.name }); const s = el.querySelector('.d-sprache button'); if (s) s.onclick = () => CK.setLang(CK.EN ? 'de' : 'en');
    if (l && l.neu) { // erst der Freund, dann du, dann das Urteil
      const wert = el.querySelector('.d-seite2 .d-wert'), i = el.querySelector('.d-seite2 .bar i'), weite = i.style.width;
      requestAnimationFrame(() => { if (!l.ok || CK.calm() || document.hidden) return; i.animate([{ width: 0 }, { width: weite }], { duration: 700, delay: 250, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }); CK.nacheinander([wert, el.querySelector('.d-urteil'), ...el.querySelectorAll('.d-weit')], 120, 850); setTimeout(() => { if (el.isConnected) CK.sound(l.e > 0 ? 'win' : 'end'); }, 950); });
      l.neu = 0;
    }
    return el;
  };
  // Die Adresse ist jedes Mal anders, deshalb wird die Seite kurz vor dem Seitenwechsel angelegt (nicht aufzählbar, damit Listen aller Seiten sie nicht sehen).
  const anlegen = () => { const x = location.hash; if (x.startsWith(VOR)) { const id = x.slice(1).split('/')[0]; if (!Object.prototype.hasOwnProperty.call(CK.pages, id)) Object.defineProperty(CK.pages, id, { value: () => seite('#' + id), configurable: true }); } };
  addEventListener('hashchange', anlegen); CK.on('boot', anlegen);

  P.add('du_link', '@', T('Abgeschickt', 'Sent'), T('Verschick eine Herausforderung', 'Send a challenge'), () => [data().gesendet, 1]);
  P.add('du_sieg', 'V', T('Angenommen', 'Accepted'), T('Schlag jemanden, der dich per Link herausgefordert hat', 'Beat someone who challenged you by link'), () => [data().gewonnen, 1]);
  CK.duellLink = { machLink, liesLink, BASIS, teilen };

  CK.css(`
.d-knopf{border:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:none;width:100%;display:grid;text-align:left;color:var(--ink);padding:12px 0;min-height:62px;transition:color .12s}.d-knopf b{font-weight:500}.d-knopf small{color:var(--mute);font-size:14px}.d-knopf:hover b{color:var(--acc)}
.d-teil{display:grid;gap:14px}.d-teil h2,.d-teil p{margin:0}.d-name{display:grid;gap:4px;color:var(--mute)}.d-teil textarea{min-height:84px;overflow-wrap:anywhere;word-break:break-all}
.d-seite{max-width:760px}.d-seite h1{overflow-wrap:anywhere}.d-seite>.acts{margin-top:24px}.d-wie{margin-top:14px;max-width:62ch}
.d-plakat{margin-top:26px;border-top:1px solid var(--line)}.d-plakat>div{display:grid;grid-template-columns:minmax(90px,200px) minmax(0,1fr) minmax(110px,auto);gap:8px 20px;align-items:center;padding:18px 0;border-bottom:1px solid var(--line);color:var(--mute)}.page .d-plakat h2{margin:0;font-size:17px;overflow-wrap:anywhere}.d-wert{font-size:24px;text-align:right;font-variant-numeric:tabular-nums}.d-lauf{position:relative;display:block}.d-lauf .bar{display:block;height:14px}.d-lauf s{position:absolute;top:-6px;bottom:-6px;width:2px;margin-left:-1px;background:var(--ink)}.d-weit{margin-top:18px}.d-versuche{margin-top:6px}.d-versuche b{color:var(--ink)}.d-plakat>div:not(.sieg) .bar>i{background:var(--mute)}.d-plakat .sieg{color:var(--ink)}
.d-unten,.d-sprache{margin-top:20px;max-width:62ch;font-size:15px}.d-sprache .btn{margin-top:8px}
@media(max-width:560px){.d-plakat>div{grid-template-columns:minmax(0,1fr) auto}.d-plakat .d-lauf{grid-row:2;grid-column:1/-1}}
`);
}
