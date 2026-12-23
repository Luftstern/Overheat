/* Töne, komplett berechnet (WebAudio). CK.sound(name, wert): wert ist bei 'combo' die Kombo-Zahl, bei 'erupt' die Stärke 0..1. */
{
  const CK = window.CK;
  let ac, out, noiseBuf, mus, dumpf; // out = Töne, mus = Musik (eigener Regler), beide laufen in denselben Begrenzer
  const r = (a, b) => a + Math.random() * (b - a); // bewusst nicht CK.rand: Töne dürfen eine Runde mit Startwert nicht verschieben
  const bau = neu => {
    ac = neu; out = ac.createGain(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; out.connect(comp).connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0; dumpf = ac.createBiquadFilter(); dumpf.type = 'lowpass'; dumpf.frequency.value = 420; mus.connect(dumpf).connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  const ready = () => {
    if (!ac) bau(new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state === 'suspended' && ac.resume && !(window.OfflineAudioContext && ac instanceof OfflineAudioContext)) ac.resume();
    out.gain.value = CK.S.cfg.vol / 100; return ac.currentTime;
  };
  const env = (g, at, t, soft = .004) => { const v = ac.createGain(); v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(g, at + soft); v.gain.exponentialRampToValueAtTime(.0001, at + t); return v; };
  // Ton: f → f2 in t Sekunden, d = Verzögerung
  const tone = (f, t, type = 'sine', g = .3, f2 = 0, d = 0) => { const n = ready() + d, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + t); o.connect(env(g, n, t)).connect(out); o.start(n); o.stop(n + t + .02); };
  // Gefiltertes Rauschen: Klack, Grollen, Zischen
  const noise = (t, type, f, g, f2 = 0, d = 0, q = 1) => { const n = ready() + d, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, n); if (f2) b.frequency.exponentialRampToValueAtTime(f2, n + t); s.connect(b).connect(env(g, n, t)).connect(out); s.start(n, Math.random()); s.stop(n + t + .02); };
  // Mechanische Tastatur: Anschlag (kurzes helles Klacken), Gehäuse (dumpfer Körper), Boden (tiefer Stoß), leises Hochschnellen.
  // Jede Taste klingt ein wenig anders, aber immer gleich; Leertaste und Enter sind größer und tiefer.
  let taste = ''; addEventListener('keydown', e => { taste = e.code || ''; }, true);
  const klack = (g = 1, hell = 1, code = taste) => {
    let z = 0; for (const c of code) z = (z * 31 + c.charCodeAt(0)) % 97; const gross = /Space|Enter|Backspace|Shift/.test(code), k = (gross ? .72 : .92 + z / 97 * .2) * r(.985, 1.015), v = g * r(.86, 1);
    noise(.005, 'highpass', 3600 * hell, .2 * v); noise(.026, 'bandpass', 1250 * k * hell, .62 * v, 900 * k, .001, 1.6); noise(.045, 'lowpass', 420 * k, .4 * v, 180, .002);
    tone(158 * k, .05, 'sine', .34 * v, 82 * k, .002); if (gross) noise(.02, 'bandpass', 2100, .1 * v, 0, .014, 3);
    noise(.008, 'bandpass', 2500 * k, .09 * v, 0, r(.055, .075), 1.4);
  };
  const SOUNDS = {
    key: () => { if (CK.S.cfg.keySound) klack(); },
    click: () => { noise(.004, 'highpass', 4200, .26); noise(.012, 'bandpass', r(2300, 2700), .4, 0, .001, 1.4); tone(r(188, 204), .034, 'sine', .34, 104); noise(.005, 'bandpass', 3300, .1, 0, .048); },
    hit: () => { klack(.62, 1.25, ''); tone(r(290, 304), .11, 'sine', .3, 218); tone(147, .13, 'triangle', .13, 104); },
    combo: n => { const k = Math.min(16, Math.max(0, (n || 1) - 1)), f = 220 * 2 ** (k / 12); noise(.008, 'bandpass', 1800 + k * 220, .22); tone(f, .07, 'sine', .34, f * .8); tone(f * 2, .03, 'sine', .07); },
    error: () => { tone(92, .11, 'triangle', .42, 58); noise(.035, 'lowpass', 420, .3); },
    count: () => { tone(220, .06, 'sine', .36); noise(.007, 'highpass', 2600, .14); },
    go: () => { tone(440, .13, 'sine', .34); tone(110, .16, 'sine', .3, 70); },
    tick: () => { noise(.006, 'bandpass', 2600, .3, 0, 0, 2); tone(520, .016, 'sine', .1); },
    end: () => { klack(.8, .8, 'Enter'); tone(147, .3, 'sine', .4, 73); noise(.05, 'lowpass', 700, .2, 200); },
    win: () => { tone(110, .4, 'sine', .36, 82); tone(330, .22, 'sine', .2, 0, .02); tone(495, .3, 'sine', .15, 0, .09); },
    erupt: (p = 1) => { const t = .3 + p * .6; tone(82, t, 'sine', .55, 28); noise(t * .8, 'lowpass', 520 + p * 500, .28 + p * .25, 60); },
    overheat: () => { klack(.9, .7, 'Space'); tone(55, 1.3, 'sine', .5, 41, .02); tone(82.5, 1.2, 'triangle', .16, 61, .02); tone(110.6, 1, 'triangle', .07, 82, .05); noise(1, 'lowpass', 160, .34, 2200, .02, .7); },
    stempel: (n = 1) => { tone(130 + n * 12, .14, 'sine', .45, 52); noise(.02, 'lowpass', 1400, .3); },
    // Zählwerk, wert 0..1: steigt mit dem Anteil
    zaehl: (p = 0) => { noise(.006, 'bandpass', 1500 + p * 1800, .24, 0, 0, 2); tone(180 + p * 160, .018, 'sine', .14); },
    rekord: () => { klack(1, .75, 'Space'); tone(55, .9, 'sine', .5, 44); tone(220, .5, 'sine', .2, 0, .02); tone(330, .5, 'sine', .17, 0, .1); tone(660, .6, 'sine', .1, 0, .18); noise(.5, 'lowpass', 200, .16, 2200); },
    unlock: () => { tone(165, .2, 'sine', .3); tone(247, .26, 'sine', .24, 0, .08); }
  };
  CK.tone = (f, t, type, g, f2, d) => { if (CK.S.cfg.vol) try { tone(f, t, type, g, f2, d); } catch { } };
  // Jeder Spielton heizt oder kühlt die Overheat-Leiste, auch bei ausgeschaltetem Ton. nurTon = true lässt sie in Ruhe.
  CK.sound = (n, v, nurTon) => { if (!nurTon && CK.hitze) CK.hitze.ton(n, v); if (!CK.S.cfg.vol || !SOUNDS[n]) return; try { SOUNDS[n](v); } catch { } };
  // Für Spiele mit eigenen Klängen: gemeinsamer AudioContext und Ausgang (Lautstärke steckt schon drin)
  CK.audio = () => { try { ready(); return { ac, out }; } catch { return null; } };

  /* ---------- Musik ----------
     Ein ruhiger dunkler Puls: Grundschlag, Bass, ein stehender Klang. Je Bereich eigenes Tempo und eigene Tonfolge.
     Die Hitze (0..1) öffnet den Filter und schaltet leise Zwischenschläge dazu, Overheat zieht das Tempo leicht an. */
  const ORT = {
    type: { bpm: 104, grund: 33, folge: [0, 0, -4, -2] },
    click: { bpm: 118, grund: 31, folge: [0, 0, 1, 0] },
    reflex: { bpm: 122, grund: 34, folge: [0, 0, 3, -2] },
    mind: { bpm: 84, grund: 36, folge: [0, -4, -5, -2] }
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  let M = null; // {ort, luecke, schritt, wann, uhr}
  const stimme = (f, at, t, typ, g, f2 = 0) => { const o = ac.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + t); o.connect(env(g, at, t, .006)).connect(mus); o.start(at); o.stop(at + t + .02); };
  const rausch = (at, t, typ, f, g) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = typ; b.frequency.value = f; s.connect(b).connect(env(g, at, t, .002)).connect(mus); s.start(at, Math.random()); s.stop(at + t + .02); };
  const spiele = (n, at, h, heiss) => { // ein Sechzehntel
    const { ort, luecke } = M, s = n % 16, takt = Math.floor(n / 16), w = ort.grund + ort.folge[Math.floor(takt / 2) % 4], v = 60 / ort.bpm;
    if (s % 8 === 0 || (h > .5 && s % 4 === 0)) stimme(96, at, .15, 'sine', s % 8 ? .3 : .46, 42);
    if (s % 4 === 2 || (h > .35 && s === luecke)) stimme(hz(w), at, v * .42, 'triangle', .3);
    if (s === 0 && takt % 2 === 0) { stimme(hz(w + 12), at, v * 7.6, 'sine', .1); stimme(hz(w + 19), at, v * 7.6, 'sine', .06); }
    if (h > .3 && s % 4 === 2) rausch(at, .018, 'highpass', 6500, .035 + h * .03);
    if (h > .65 && s % 2) rausch(at, .01, 'highpass', 7500, .03);
    if (heiss && s % 8 === 4) { stimme(hz(w + 24), at, v * .5, 'sine', .09); rausch(at, .05, 'bandpass', 1300, .08); }
  };
  const laut = () => CK.S.cfg.vol && Number.isFinite(CK.S.cfg.musik) ? Math.max(0, Math.min(100, CK.S.cfg.musik)) / 100 * .42 : CK.S.cfg.vol && CK.S.cfg.musik === undefined ? .3 * .42 : 0;
  const plane = (bis, h, heiss) => { while (M.wann < bis) { spiele(M.schritt++, M.wann, h, heiss); M.wann += 60 / M.ort.bpm / 4 / (heiss ? 1.09 : 1); } };
  const anfang = zone => { M = { ort: ORT[zone] || ORT.click, luecke: [5, 7, 11, 13][Math.floor(Math.random() * 4)], schritt: 0, wann: ac.currentTime + .08 }; mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(.0001, ac.currentTime); mus.gain.linearRampToValueAtTime(laut(), ac.currentTime + 1.2); };
  CK.musik = {
    get an() { return !!M; }, get lautstaerke() { return CK.S.cfg.musik === undefined ? 30 : CK.S.cfg.musik; },
    start(zone) {
      this.stop(.05); if (!laut() || document.hidden) return;
      try {
        ready(); anfang(zone); M.uhr = setInterval(() => {
          if (!M) return; if (document.hidden || !laut()) return CK.musik.stop(.2);
          const H = CK.hitze, h = H ? H.wert : 0, heiss = !!(H && H.an), t = ac.currentTime; if (M.wann < t) M.wann = t + .02; // nach einem Hänger nicht alles nachholen
          dumpf.frequency.setTargetAtTime(heiss ? 3200 : 420 + 1500 * h, t, .3); if (t > M.wann - 1 && M.schritt > 24) mus.gain.setTargetAtTime(laut(), t, .2);
          plane(t + .2, h, heiss);
        }, 70);
      } catch { M = null; }
    },
    stop(t = .7) { if (!M) return; clearInterval(M.uhr); M = null; try { const n = ac.currentTime; mus.gain.cancelScheduledValues(n); mus.gain.setTargetAtTime(0, n, t / 3); } catch { } }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) CK.musik.stop(.1); });
  // Prüfhilfe: rechnet Töne oder Musik ohne Lautsprecher durch und liefert Spitze, Mittelwert und Dauer. fn('ton', name, wert) oder Musik mit {zone, hitze, heiss}
  CK.tonProbe = async (was, wert, sek = 3) => {
    const alt = [ac, out, noiseBuf, mus, dumpf, M], off = new OfflineAudioContext(1, 44100 * sek, 44100);
    try {
      bau(off); if (typeof was === 'string') SOUNDS[was](wert); else { out.gain.value = 0; anfang(was.zone); dumpf.frequency.value = was.heiss ? 3200 : 420 + 1500 * was.hitze; plane(sek - .1, was.hitze, was.heiss); }
    } finally { [ac, out, noiseBuf, mus, dumpf, M] = alt; }
    const d = (await off.startRendering()).getChannelData(0); let p = 0, q = 0, ende = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; q += a * a; if (a > .002) ende = i; }
    return { spitze: p, mittel: Math.sqrt(q / d.length), ende: ende / 44100 };
  };
  CK.tonNamen = Object.keys(SOUNDS);

  CK.settings.push({
    order: 5, el() {
      const { T, h } = CK, e = h(`<div class="musikwahl"><h2>${T('Musik', 'Music')}</h2><label class="field"><span>${T('Musik im Spiel', 'Music while playing')}<small><b style="font-weight:inherit"></b> · ${T('Ein ruhiger Puls, der mit deiner Hitze dichter wird.', 'A steady pulse that thickens as you heat up.')}</small></span><input type="range" id="musik" min="0" max="100" value="${CK.musik.lautstaerke}"></label><button class="btn small" type="button" style="margin-top:14px">${T('Kurz anhören', 'Preview')}</button></div>`);
      const i = e.querySelector('input'), b = e.querySelector('b'), knopf = e.querySelector('button'), zeig = () => { b.textContent = +i.value ? i.value + ' %' : T('aus', 'off'); }; zeig(); let t = 0;
      i.oninput = zeig; i.onchange = () => { CK.S.cfg.musik = +i.value; CK.save(); };
      knopf.onclick = () => { clearTimeout(t); if (!CK.S.cfg.vol) return CK.toast(T('Der Ton ist gerade ganz aus.', 'Sound is switched off right now.')); if (!+i.value) return CK.toast(T('Die Musik steht auf aus.', 'Music is set to off.')); CK.musik.start(['type', 'click', 'reflex', 'mind'][Math.floor(Math.random() * 4)]); t = setTimeout(() => { if (!CK.cur) CK.musik.stop(); }, 7000); };
      return e;
    }
  });
}
