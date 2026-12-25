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
    if (!x) return CK.beleben(h(`<section class="page d-kaputt"><h1>${T('Dieser Link stimmt nicht', 'This link is not right')}</h1><p>${T('Vielleicht wurde er beim Kopieren abgeschnitten. Lass ihn dir noch einmal schicken.', 'It may have been cut off while copying. Ask for it again.')}</p><div class="acts"><a class="btn go" href="#spiele">${T('Alle Spiele', 'All games')}</a><a class="btn" href="#modi">${T('Alle Modi', 'All modes')}</a></div>${CK.kachel ? `<div class="sreihe" style="--n:4">${['schulte', 'reaktion', 'turm', 'cps'].map(i => CK.kachel(CK.byId[i])).join('')}</div>` : ''}</section>`));
    const l = letzt && letzt.hash === hash ? letzt : null, wer = x.name || T('Dein Freund', 'Your friend'), g = x.g, fremd = x.sprache !== (CK.EN ? 'e' : 'd');
    const q = [CK.ratio(g, x.score, CK.variant(g, x.opts)), l && l.ok ? CK.ratio(g, l.score, CK.variant(g, x.opts)) : 0], max = Math.max(1, ...q), marke = `<s style="left:${(q[0] / max * 100).toFixed(1)}%"></s>`, balken = i => `<span class="bar"><i style="width:${(q[i] / max * 100).toFixed(1)}%"></i>${i && l ? marke : ''}</span>`;
    // Zurück geht der beste Versuch, nicht der letzte
    const best = l && l.alle.filter(a => a.ok).reduce((a, b) => !a || CK.better(g, b.score, a.score) ? b : a, null), weit = l && l.ok && l.e ? CK.abstand(g, l.score, x.score, CK.variant(g, x.opts)) : '';
    const karte = (i, cls, name, wert) => `<div class="${cls}"><h2>${name}</h2><b class="d-wert" style="--l:${Math.max(3, wert.length)}">${esc(wert)}</b>${balken(i)}</div>`;
    const el = h(`<section class="page d-seite"><header><h1 class="d-urteil">${l ? l.e > 0 ? T(`Du hast ${esc(wer)} geschlagen`, `You beat ${esc(wer)}`) : l.e === 0 ? T('Gleichstand', 'A tie') : best && urteil(x, best) > 0 ? T(`Diesmal war ${esc(wer)} besser`, `${esc(wer)} was better this time`) : T(`${esc(wer)} bleibt vorn`, `${esc(wer)} stays ahead`) : T(`${esc(wer)} fordert dich heraus`, `${esc(wer)} challenges you`)}</h1><p><b>${esc(g.name)}${stufen(x) ? `, ${esc(stufen(x))}` : ''}</b>${l && l.xp && l.neu ? `, +${l.xp} ${HEAT}` : ''}${l ? weit ? `<span class="d-weit">. ${T(`Du bist ${weit}.`, `You are ${weit}.`)}</span>` : '' : `. ${esc(g.how)}`}</p>${l && l.alle.length > 1 ? `<p class="d-versuche">${T('Deine Versuche', 'Your attempts')}: ${l.alle.slice(-8).map(a => a === best ? `<b>${esc(a.text)}</b>` : esc(a.text)).join(', ')}</p>` : ''}</header>
      <div class="d-plakat${l ? ' fertig' : ''}">${karte(0, `d-seite1${!l || l.e < 0 ? ' sieg' : ''}`, esc(wer), CK.fmt(g, x.score))}<div class="d-mitte" data-szene="${CK.szenenName(g.id)}">${CK.vorschau(g.id)}</div>${karte(1, `d-seite2${l && l.e > 0 ? ' sieg' : ''}`, T('Du', 'You'), l ? l.text : '?')}</div>
      <footer class="d-fuss"><p>${T('Du spielst genau dieselbe Aufgabe. Weil man sie üben kann, zählt die Runde nicht für Rekorde.', 'You play exactly the same task. Because it can be practised, the round does not count for records.')}</p><div class="acts"><a class="btn" href="#${l ? 'modi' : 'spiele'}">${l ? T('Alle Modi', 'All modes') : T('Alle Spiele', 'All games')}</a><button class="btn ${best ? '' : 'go'}" data-los>${l ? T('Noch einmal', 'Try again') : T('Annehmen', 'Accept')}</button>${best ? `<button class="btn go" data-zurueck>${T('Zurückfordern', 'Challenge back')}</button>` : ''}</div>${fremd ? `<p class="d-sprache">${T('Die Herausforderung stammt aus der englischen Fassung, Wörter und Texte können anders sein.', 'This challenge comes from the German version, so words and texts may differ.')} <button class="btn small">${T('Auf Englisch umschalten', 'Switch to German')}</button></p>` : ''}</footer></section>`);
    el.querySelector('[data-los]').onclick = () => los(x, hash); const z = el.querySelector('[data-zurueck]'); if (z) z.onclick = () => teilen({ g, opts: x.opts, saat: x.saat, score: best.score, an: x.name }); const s = el.querySelector('.d-sprache button'); if (s) s.onclick = () => CK.setLang(CK.EN ? 'de' : 'en');
    if (l && l.neu) { // erst der Freund, dann du, dann das Urteil
      const wert = el.querySelector('.d-seite2 .d-wert'), i = el.querySelector('.d-seite2 .bar i'), weite = i.style.width;
      requestAnimationFrame(() => { if (!l.ok || CK.calm() || document.hidden) return; i.animate([{ width: 0 }, { width: weite }], { duration: 700, delay: 250, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }); CK.nacheinander([wert, el.querySelector('.d-urteil'), ...el.querySelectorAll('.d-weit')], 120, 850); setTimeout(() => { if (el.isConnected) CK.sound(l.e > 0 ? 'win' : 'end'); }, 950); });
      l.neu = 0;
    }
    return CK.beleben(el);
  };
  // Die Adresse ist jedes Mal anders, deshalb wird die Seite kurz vor dem Seitenwechsel angelegt (nicht aufzählbar, damit Listen aller Seiten sie nicht sehen).
  const anlegen = () => { const x = location.hash; if (x.startsWith(VOR)) { const id = x.slice(1).split('/')[0]; if (!Object.prototype.hasOwnProperty.call(CK.pages, id)) Object.defineProperty(CK.pages, id, { value: () => seite('#' + id), configurable: true }); } };
  addEventListener('hashchange', anlegen); CK.on('boot', anlegen);

  P.add('du_link', '@', T('Abgeschickt', 'Sent'), T('Verschick eine Herausforderung', 'Send a challenge'), () => [data().gesendet, 1]);
  P.add('du_sieg', 'V', T('Angenommen', 'Accepted'), T('Schlag jemanden, der dich per Link herausgefordert hat', 'Beat someone who challenged you by link'), () => [data().gewonnen, 1]);
  CK.duellLink = { machLink, liesLink, BASIS, teilen };

  CK.css(`
.d-knopf{border:0;background:var(--deep);width:100%;display:grid;text-align:left;color:var(--ink);padding:12px 22px;min-height:62px}.d-knopf b{font-weight:800}.d-knopf small{font-size:15px}.d-knopf:hover{background:var(--dunkel);color:#fff}
.d-teil{display:grid;gap:14px}.d-teil h2,.d-teil p{margin:0}.d-teil h2{font-size:clamp(32px,4vw,46px)}.d-name{display:grid;gap:6px;font-style:italic;font-weight:700}.d-teil .txt{border:0;padding:10px 16px;background:var(--dunkel);color:#fff;box-shadow:none}.d-teil .txt:focus{outline:4px solid var(--acc)}.d-teil textarea{min-height:96px;overflow-wrap:anywhere;word-break:break-all}
.d-kaputt{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:22px;min-height:calc(100svh - var(--kopf) - var(--tabbar) - 60px)}.page.d-kaputt h1{margin:0;font-size:clamp(50px,8.6vw,136px);overflow-wrap:anywhere}.d-kaputt p{font:italic 700 22px/1.35 var(--ui);max-width:40ch}.d-kaputt .btn{min-height:70px}.d-kaputt .sreihe{align-self:stretch}
.d-seite{display:flex;flex-direction:column;margin:0 calc(var(--pad)*-1) -24px;min-height:calc(100svh - var(--kopf) - var(--tabbar))}.d-seite header{padding:18px var(--pad) 18px}.page.d-seite h1{margin:0 0 8px;font-size:clamp(38px,5vw,78px);font-stretch:112%;overflow-wrap:anywhere;animation:slam .22s cubic-bezier(.1,.9,.2,1)}.d-seite header p{font:italic 700 19px/1.3 var(--ui)}
.d-plakat{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.8fr) minmax(0,1fr);gap:8px;margin:0 34px;padding:8px;min-height:300px;background:var(--dunkel);transform:skewX(var(--s))}.d-plakat>div{position:relative;overflow:hidden;background:var(--bg);color:var(--ink)}.d-plakat>:is(.d-seite1,.d-seite2){display:flex;flex-direction:column;justify-content:flex-end;gap:14px;padding:26px 34px 0;background:var(--deep)}.d-plakat>div>:is(h2,b){transform:skewX(8deg)}.page .d-plakat h2{margin:0;font-size:clamp(26px,3vw,44px);overflow-wrap:anywhere}.d-wert{font:italic 900 min(clamp(60px,8vw,126px),calc(48vw/var(--l)))/.95 var(--ui);font-stretch:104%;letter-spacing:-.05em;white-space:nowrap;font-variant-numeric:tabular-nums}.d-plakat .bar{flex:none;height:30px;margin:10px -34px 0;background:color-mix(in srgb,var(--dunkel),transparent 70%);transform:none}.d-plakat .bar>i{background:var(--dunkel)}.d-plakat>.sieg{background:var(--acc);color:var(--acci)}.d-mitte .demo{position:absolute;top:0;left:-30px;width:calc(100% + 60px);height:100%;transform:skewX(8deg)}
.d-fuss{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 34px;margin-top:-1px;padding:20px var(--pad);background:var(--dunkel);color:#fff;font:italic 700 17px/1.35 var(--ui)}.d-fuss p{max-width:56ch}.d-fuss .btn{min-height:64px}.d-fuss .btn:not(.go){background:#ffffff2e}.d-fuss .btn.go{min-height:84px;font-size:32px;padding-inline:40px}.d-fuss .btn:hover{background:#fff;color:#120A08}.d-sprache{grid-column:1/-1;max-width:none!important}.d-sprache .btn{min-height:44px;margin-left:10px}
@media(max-width:760px){.d-seite header{padding-block:14px}.d-plakat{grid-template-columns:repeat(2,minmax(0,1fr));margin:0;padding-inline:0;gap:6px;transform:none}.d-mitte{grid-column:1/-1;grid-row:1;min-height:130px}.d-plakat>div>:is(h2,b),.d-mitte .demo{transform:none}.d-mitte .demo{left:0;width:100%}.d-plakat>:is(.d-seite1,.d-seite2){padding:14px 14px 0;gap:8px}.page .d-plakat h2{font-size:20px}.d-wert{font-size:min(52px,calc(66vw/var(--l)))}.d-plakat .bar{margin:4px -14px 0;height:18px}.d-fuss{grid-template-columns:minmax(0,1fr);padding-block:14px 18px}.d-fuss p{font-size:15.5px}.d-fuss .acts{order:-1}.d-seite header p{font-size:16px}.d-mitte{min-height:96px}.d-fuss .acts .btn{flex:1 1 40%}.d-fuss .acts .btn.go{flex:1 1 100%;min-height:68px;order:-1}.d-sprache .btn{margin:8px 0 0}}

.page.d-seite h1.d-urteil{animation:none}.d-plakat .bar{position:relative}.d-plakat .bar s{position:absolute;top:0;bottom:0;width:6px;margin-left:-6px;background:var(--ink)}.d-seite .d-versuche{margin:4px 0 0;font-size:17px}.d-versuche b{padding:1px 8px;background:var(--dunkel);color:#fff}`);
}
