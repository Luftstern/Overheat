/* Seiten, Teil 3: Optionen. Weitere Blöcke kommen über CK.settings.push({order, el(){…}}). */
{
  const { T, $, esc, h } = CK;
  const calm = () => document.documentElement.classList.toggle('calm', !!CK.S.cfg.calm); calm(); CK.on && CK.on('route', () => CK.applySet()); // setzt auch eine offene Palettenvorschau zurück
  const needText = t => {
    const n = t.need || {}, own = CK.progress && CK.progress.needText; if (own) try { const x = own(n); if (x) return x; } catch { }
    if (n.level) return T(`Ab Level ${n.level}`, `From level ${n.level}`); if (n.ach) { const a = CK.ACH.find(a => a[0] === n.ach); return a && !(a[5] && a[5].hidden) ? T(`Erfolg „${a[2]}“`, `Achievement “${a[2]}”`) : T('Für einen verborgenen Erfolg', 'For a hidden achievement'); }
    return n.secret ? T('Geheim', 'Secret') : '';
  };
  // Farbfeld: Seite, Fläche und Akzent der Palette nebeneinander
  const feld = t => { const p = (CK.heatPalettes || {})[t.id] || []; return [p[0], p[1], p[5]].map(c => `<i${c ? ` style="background:${c}"` : ''}></i>`).join(''); };
  CK.on('sound', () => { const v = $('#vol'); if (v) { v.value = CK.S.cfg.vol; v.oninput(); } }); // Tonknopf in der Kopfzeile
  CK.pages.optionen = param => {
    const S = CK.S, zeile = (name, feld, klein = '') => `<div class="oz"><div><b>${name}</b>${klein ? `<small>${klein}</small>` : ''}</div><div>${feld}</div></div>`, schalter = (id, name, an, klein) => `<label class="oz field"><span><b>${name}</b>${klein ? `<small>${klein}</small>` : ''}</span><input type="checkbox" id="${id}"${an ? ' checked' : ''}></label>`;
    const el = h(`<section class="page opt-s"><h1>${T('Optionen', 'Options')}</h1>
      <h2>${T('Farben', 'Colours')}</h2><div class="themes" role="group" aria-label="${T('Farben wählen', 'Choose colours')}"></div><p class="mute vor">${T('Fahr mit der Maus über eine Palette, um sie anzusehen, auch wenn sie noch gesperrt ist.', 'Hover over a palette to preview it, even if it is still locked.')}</p>
      <div class="os"><div><h2>${T('Bedienung', 'Controls')}</h2>${zeile(T('Sprache', 'Language'), `<div class="tabs" role="group" aria-label="${T('Sprache', 'Language')}">${[['de', 'Deutsch'], ['en', 'English']].map(([i, n]) => `<button lang="${i}" data-lang="${i}" aria-pressed="${CK.lang === i}">${n}</button>`).join('')}</div>`)}
      <label class="oz field"><span><b>${T('Lautstärke', 'Volume')}</b><small id="volt"></small></span><input type="range" id="vol" min="0" max="100" value="${S.cfg.vol}"></label>${schalter('ks', T('Tastengeräusch beim Tippen', 'Key sound while typing'), S.cfg.keySound)}${schalter('calm', T('Weniger Bewegung', 'Reduce motion'), S.cfg.calm, T('Schaltet Übergänge ab.', 'Turns off transitions.'))}
      <h2>${T('Spielstand', 'Save data')}</h2><p class="mute sp">${T('Dein Stand liegt in diesem Browser. Mit dem Code nimmst du ihn auf ein anderes Gerät mit. Laden ersetzt den Stand, der dort liegt.', 'Your progress is stored in this browser. Use the code to move it to another device. Loading replaces the progress on that device.')}</p>
      <textarea class="txt" id="code" rows="3" spellcheck="false" aria-label="${T('Spielstand-Code', 'Save code')}" placeholder="${T('Code zum Laden hier einfügen', 'Paste a code to load here')}"></textarea><div class="ok"><button class="btn" id="exp">${T('Code kopieren', 'Copy code')}</button><button class="btn" id="imp">${T('Code laden', 'Load code')}</button><button class="btn" id="del">${T('Alles löschen', 'Delete everything')}</button></div></div><div class="mehr-s"></div></div></section>`);
    const tb = $('.themes', el), old = CK.themes || [], now = document.documentElement.dataset.set;
    tb.append(...old.map(t => { const ok = CK.unlocked ? CK.unlocked(t) : true, sec = !ok && (t.need || {}).secret, b = h(`<button class="th" data-th="${esc(t.id)}" aria-pressed="${t.id === now}"${ok ? '' : ' disabled'}><span class="fa" aria-hidden="true">${sec ? '' : feld(t)}</span><span>${sec ? T('Unbekannt', 'Unknown') : esc(t.name)}${ok ? '' : `<small>${esc(needText(t))}</small>`}</span></button>`); b.onclick = () => { S.cfg.set = t.id; CK.save(); CK.applySet(); CK.sound('key'); tb.querySelectorAll('.th').forEach(x => x.setAttribute('aria-pressed', x === b)); }; return b; }));
    // Vorschau beim Überfahren oder mit Tab: nur das Attribut wechselt, gespeichert wird erst beim Klick. Gesperrte Knöpfe melden keine Maus, deshalb zählt die Stelle unter dem Zeiger.
    const zeig = b => { const t = b && old.find(t => t.id === b.dataset.th); if (t && (!(t.need || {}).secret || CK.unlocked(t))) document.documentElement.dataset.set = t.id; else CK.applySet(); };
    addEventListener('pointermove', function lauf(e) { if (!el.isConnected) return removeEventListener('pointermove', lauf); if (e.pointerType === 'touch') return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.th') || null; if (b !== lauf.b) zeig(lauf.b = b); });
    tb.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) zeig(e.target.closest('.th')); }); tb.addEventListener('focusout', () => zeig());
    el.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => CK.setLang(b.dataset.lang));
    const vol = $('#vol', el), vt = $('#volt', el), showV = () => { vt.textContent = +vol.value ? vol.value + ' %' : T('aus', 'off'); }; showV(); vol.oninput = showV; vol.onchange = () => { S.cfg.vol = +vol.value; CK.save(); CK.header(); CK.sound('hit'); };
    $('#ks', el).onchange = e => { S.cfg.keySound = e.target.checked; CK.save(); CK.sound('key'); }; $('#calm', el).onchange = e => { S.cfg.calm = e.target.checked; CK.save(); calm(); };
    const more = $('.mehr-s', el); for (const b of [...(CK.settings || [])].sort((a, b) => (a.order || 0) - (b.order || 0))) try { const x = b.el(); if (x) more.append(x); } catch (e) { console.error(e); }
    const code = $('#code', el), lang = CK.lang, twice = (b, ask, fn) => { const text = b.textContent; let t = 0; b.onclick = () => { if (t) { clearTimeout(t); t = 0; b.textContent = text; b.classList.remove('sure'); return fn(); } b.textContent = ask; b.classList.add('sure'); t = setTimeout(() => { t = 0; b.textContent = text; b.classList.remove('sure'); }, 4000); }; };
    $('#exp', el).onclick = async () => { code.value = JSON.stringify(CK.S); try { await navigator.clipboard.writeText(code.value); CK.toast(T('Code kopiert', 'Code copied')); } catch { code.focus(); code.select(); CK.toast(T('Markiert. Kopier den Code mit Strg+C.', 'Selected. Copy the code with Ctrl+C.')); } };
    const load = () => { if (!CK.importSave(code.value)) return CK.toast(T('Das ist kein gültiger Overheat-Code', 'That is not a valid Overheat code')); if (CK.S.cfg.lang !== lang) return location.reload(); CK.toast(T('Spielstand geladen', 'Progress loaded')); CK.route(); };
    const imp = $('#imp', el); twice(imp, T('Jetzigen Stand ersetzen?', 'Replace current progress?'), load); const ask = imp.onclick; imp.onclick = () => { if (!code.value.trim()) { code.focus(); return CK.toast(T('Füg zuerst einen Code in das Feld ein', 'Paste a code into the field first')); } if (!CK.S.rounds) return load(); ask(); };
    twice($('#del', el), T('Wirklich alles löschen?', 'Really delete everything?'), () => { CK.reset(); CK.toast(T('Spielstand gelöscht', 'Progress deleted')); CK.route(); });
    if (param === 'konto') setTimeout(() => { const k = $('.netz', el); if (!k || !el.isConnected) return; k.scrollIntoView({ block: 'center' }); k.tabIndex = -1; k.focus({ preventScroll: true }); }, 60); // vom Profil: gleich zur Anmeldung
    return el;
  };
  CK.css(`
.opt-s .themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:4px 16px;margin-inline:-8px}
.opt-s .th{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px;border:0;border-radius:var(--r2);background:none;color:var(--ink);text-align:left;line-height:1.3}.opt-s .th:hover:enabled{background:var(--deep)}.opt-s .th[aria-pressed=true]{background:var(--deep);color:var(--acc)}.opt-s .th:disabled{cursor:default;color:var(--mute)}
.opt-s .fa{flex:none;display:grid;grid-template-columns:1fr 1fr 1fr;width:60px;height:28px;border-radius:var(--r1);overflow:hidden;outline:1px solid var(--line)}.opt-s .th:disabled .fa{opacity:.5}
.opt-s .vor{font-size:14px;margin-top:8px}@media(hover:none){.opt-s .vor{display:none}}
.opt-s small{display:block;color:var(--mute);font-size:14px;font-weight:400}
.opt-s .os{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 56px;align-items:start}.opt-s .oz{display:flex;justify-content:space-between;align-items:center;gap:8px 24px;min-height:56px;padding:6px 0;max-width:none;border-bottom:1px solid var(--line)}.opt-s .oz b{font-weight:400;display:block}.opt-s .oz input[type=range]{width:min(46%,220px)}.opt-s .oz .tabs{margin:0 -10px 0 0;flex-wrap:nowrap}
.opt-s .sp{max-width:60ch;margin-bottom:14px}.opt-s textarea{width:100%;max-width:none;display:block;font-size:14px;background:var(--deep);border:0;border-radius:var(--r2);padding:12px 14px}.opt-s .ok{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.opt-s .ok .sure{background:var(--acc);color:var(--acci)}
@media(max-width:1180px){.opt-s .os{grid-template-columns:minmax(0,1fr)}}@media(max-width:480px){.opt-s .oz{gap:8px 12px}.opt-s .oz .tabs>*{padding-inline:7px}.opt-s .oz .tabs{margin-right:-7px}.opt-s .themes{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px}.opt-s .fa{width:42px}.opt-s .th{gap:10px}}@media(max-width:360px){.opt-s .fa{width:27px}.opt-s .th{gap:8px;padding-inline:6px}}
`);
}
