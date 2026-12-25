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
  // Alles steht in a-Moll-Pentatonik, auch die Musik: So passt jeder Ton zu jedem anderen, egal wann er fällt.
  const leiter = i => 220 * 2 ** (([0, 3, 5, 7, 10][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  // Angeschlagener Holzstab: Grundton, kurzer Oberton, weicher Nachklang
  const stab = (f, g = .3, t = .2, d = 0) => { const v = g * Math.min(1, (440 / f) ** .4); tone(f, t, 'sine', v, 0, d); tone(f * 4, t * .22, 'sine', v * .16, 0, d); tone(f * 2, t * .5, 'triangle', v * .1, 0, d); };
  // Treffer in Folge klettern die Leiter hoch, alle zwei eine Stufe. Ein Fehler, eine neue Runde oder 4 s Pause fängt unten an.
  let folge = 0, letzter = 0; const stufe = () => { const t = performance.now(); if (t - letzter > 4000) folge = 0; letzter = t; return Math.min(9, folge++ >> 1); };
  const SOUNDS = {
    key: () => { if (CK.S.cfg.keySound) klack(); },
    click: () => { noise(.004, 'highpass', 4200, .22); noise(.012, 'bandpass', r(2300, 2700), .36, 0, .001, 1.4); tone(r(216, 224), .04, 'sine', .34, 110); noise(.005, 'bandpass', 3300, .08, 0, .048); },
    hit: () => { klack(.4, 1.1, ''); stab(leiter(stufe()), .34, .16); tone(110, .09, 'sine', .22, 70); },
    combo: n => { const i = Math.min(15, Math.max(-1, Math.floor(n ?? 1) - 1)); noise(.006, 'bandpass', 1800 + i * 160, .14); stab(leiter(i), .4, .17 + i * .006); },
    error: () => { tone(110, .13, 'triangle', .4, 62); tone(116.5, .09, 'sine', .16, 70); noise(.03, 'lowpass', 420, .24); },
    // Rest 3, 2, 1: der Dreiklang steigt und löst sich bei 'go' auf
    count: n => { stab([220, 330, 261.6, 220][n] || 220, .4, .16); noise(.006, 'highpass', 2600, .1); },
    go: () => { stab(440, .4, .34); stab(659.3, .2, .3, .03); tone(110, .2, 'sine', .32, 55); },
    tick: () => { noise(.006, 'bandpass', 2600, .24, 0, 0, 2); tone(523.3, .022, 'sine', .12); },
    end: () => { klack(.6, .8, 'Enter'); stab(329.6, .16, .24); stab(220, .22, .4, .09); tone(110, .36, 'sine', .14, 55, .09); },
    win: () => { [220, 329.6, 440, 659.3].forEach((f, i) => stab(f, .26 - i * .03, .34 + i * .05, i * .07)); tone(110, .45, 'sine', .3, 82); },
    erupt: (p = 1) => { const t = .3 + p * .6; tone(82, t, 'sine', .55, 28); noise(t * .8, 'lowpass', 520 + p * 500, .28 + p * .25, 60); },
    stempel: (n = 1) => { tone(110, .12, 'sine', .36, 55); stab(leiter(n + 3), .34, .24); },
    // Zählwerk, wert 0..1: steigt mit dem Anteil
    zaehl: (p = 0) => { noise(.005, 'bandpass', 1500 + p * 1800, .16, 0, 0, 2); tone(leiter(Math.round(p * 7)), .035, 'sine', .15); },
    rekord: () => { klack(.8, .75, 'Space'); tone(55, 1.1, 'sine', .42, 52); [220, 261.6, 329.6, 440, 659.3].forEach((f, i) => stab(f, .34 - i * .02, .5, i * .075)); stab(880, .24, .9, .4); stab(523.3, .16, .9, .4); },
    unlock: () => { stab(329.6, .32, .24); stab(440, .32, .34, .09); }
  };
  CK.tone = (f, t, type, g, f2, d) => { if (CK.S.cfg.vol) try { tone(f, t, type, g, f2, d); } catch { } };
  // Jeder Spielton heizt oder kühlt die Overheat-Leiste, auch bei ausgeschaltetem Ton. nurTon = true lässt sie in Ruhe.
  CK.on('start', () => { folge = 0; });
  CK.sound = (n, v, nurTon) => { if (n === 'error') folge = 0; if (!nurTon && CK.hitze) CK.hitze.ton(n, v); if (!CK.S.cfg.vol || !SOUNDS[n]) return; try { SOUNDS[n](v); } catch { } };
  // Für Spiele mit eigenen Klängen: gemeinsamer AudioContext und Ausgang (Lautstärke steckt schon drin)
  CK.audio = () => { try { ready(); return { ac, out }; } catch { return null; } };

  /* ---------- Musik ----------
     Ein ruhiger Puls: Grundschlag, Bass, ein weicher Dreiklang. Je Bereich eigenes Tempo und eigene Folge, alles in a-Moll.
     Die Hitze (0..1) öffnet den Filter und schaltet eine leise Melodie und Zwischenschläge dazu, Overheat zieht das Tempo leicht an. */
  const ORT = {
    type: { bpm: 104, grund: 33, folge: [0, -4, 3, -2] },
    click: { bpm: 118, grund: 33, folge: [0, 0, 3, 5] },
    reflex: { bpm: 122, grund: 33, folge: [0, 3, -2, 5] },
    mind: { bpm: 84, grund: 36, folge: [0, -3, -7, -5] }
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  let M = null; // {ort, luecke, schritt, wann, uhr}
  const stimme = (f, at, t, typ, g, f2 = 0, weich = .006) => { const o = ac.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + t); o.connect(env(g, at, t, weich)).connect(mus); o.start(at); o.stop(at + t + .02); };
  const rausch = (at, t, typ, f, g) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = typ; b.frequency.value = f; s.connect(b).connect(env(g, at, t, .002)).connect(mus); s.start(at, Math.random()); s.stop(at + t + .02); };
  const spiele = (n, at, h, heiss) => { // ein Sechzehntel
    const { ort, luecke } = M, s = n % 16, takt = Math.floor(n / 16), w = ort.grund + ort.folge[Math.floor(takt / 2) % 4], v = 60 / ort.bpm, terz = [2, 4, 9].includes(w % 12) ? 3 : 4; // Moll auf d, e, a
    if (s % 8 === 0 || (h > .5 && s % 4 === 0)) stimme(96, at, .15, 'sine', s % 8 ? .3 : .46, 42);
    if (s % 4 === 2 || (h > .35 && s === luecke)) stimme(hz(w), at, v * .42, 'triangle', .3);
    if (s === 0 && takt % 2 === 0) for (const [k, g] of [[12, .1], [24, .07], [24 + terz, .05], [31, .05]]) stimme(hz(w + k), at, v * 7.8, 'sine', g, 0, v * .8);
    if (h > .2 && [0, 3, 6, 10, 12].includes(s)) stimme(hz(w + [24, 31, 36, 24 + terz, 31][(s + takt) % 5]), at, v * .9, 'sine', .05 + h * .06);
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
      const { T, h } = CK, e = h(`<div class="musikwahl"><h2>${T('Musik', 'Music')}</h2><label class="field"><span>${T('Musik im Spiel', 'Music while playing')}<small><b style="font-weight:inherit"></b> · ${T('Ein ruhiger Puls, der dichter wird, je besser es läuft.', 'A steady pulse that gets denser the better you do.')}</small></span><input type="range" id="musik" min="0" max="100" value="${CK.musik.lautstaerke}"></label><button class="btn small" type="button" style="margin-top:14px">${T('Kurz anhören', 'Preview')}</button></div>`);
      const i = e.querySelector('input'), b = e.querySelector('b'), knopf = e.querySelector('button'), zeig = () => { b.textContent = +i.value ? i.value + ' %' : T('aus', 'off'); }; zeig(); let t = 0;
      i.oninput = zeig; i.onchange = () => { CK.S.cfg.musik = +i.value; CK.save(); };
      knopf.onclick = () => { clearTimeout(t); if (!CK.S.cfg.vol) return CK.toast(T('Der Ton ist gerade ganz aus.', 'Sound is switched off right now.')); if (!+i.value) return CK.toast(T('Die Musik steht auf aus.', 'Music is set to off.')); CK.musik.start(['type', 'click', 'reflex', 'mind'][Math.floor(Math.random() * 4)]); t = setTimeout(() => { if (!CK.cur) CK.musik.stop(); }, 7000); };
      return e;
    }
  });
}
