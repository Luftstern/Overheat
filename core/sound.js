/* Töne, komplett berechnet (WebAudio). CK.sound(name, wert): wert ist bei 'combo' die Kombo-Zahl, bei 'erupt' die Stärke 0..1. */
{
  const CK = window.CK;
  let ac, out, noiseBuf, mus, dumpf; // out = Töne, mus = Musik (eigener Regler), beide laufen in denselben Begrenzer
  const r = (a, b) => a + Math.random() * (b - a); // bewusst nicht CK.rand: Töne dürfen eine Runde mit Startwert nicht verschieben
  const bau = neu => {
    ac = neu; out = ac.createGain(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; out.connect(comp).connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0; dumpf = ac.createBiquadFilter(); dumpf.type = 'lowpass'; dumpf.frequency.value = 900; mus.connect(dumpf).connect(comp);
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
  const PENTA = [0, 2, 4, 7, 9], step = n => 392 * 2 ** ((PENTA[n % 5] + 12 * Math.floor(n / 5)) / 12);
  const SOUNDS = {
    key: () => { if (!CK.S.cfg.keySound) return; noise(.028, 'bandpass', r(1900, 2900), .5, 0, 0, 1.6); tone(r(190, 240), .045, 'triangle', .28, 110); },
    click: () => { const f = r(480, 560); noise(.018, 'highpass', 2600, .22); tone(f, .06, 'triangle', .38, f * .45); },
    hit: () => { const f = r(660, 740); tone(f, .1, 'sine', .38, f * 1.5); tone(f * 2, .05, 'triangle', .1); },
    combo: n => { const f = step(Math.min(14, Math.max(0, (n || 1) - 1))); tone(f, .13, 'triangle', .32); tone(f * 2, .09, 'sine', .13, 0, .015); },
    error: () => { tone(165, .16, 'square', .13, 98); noise(.08, 'lowpass', 500, .25); },
    count: () => tone(440, .1, 'triangle', .32),
    go: () => { tone(660, .09, 'triangle', .3); tone(990, .2, 'triangle', .32, 0, .07); },
    tick: () => { tone(r(860, 900), .035, 'sine', .2); },
    end: () => { tone(587, .14, 'triangle', .3); tone(440, .24, 'triangle', .3, 0, .11); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => { tone(f, .24, 'triangle', .3, 0, i * .085); tone(f * 1.5, .16, 'sine', .08, 0, i * .085); }),
    erupt: (p = 1) => { const t = .7 + p * 1.1; noise(t, 'lowpass', 900, .5 + p * .4, 60); tone(95, t * .8, 'sine', .5, 30); noise(.22, 'bandpass', 420, .5, 160); for (let i = 0; i < 4 + p * 8; i++) noise(.05, 'bandpass', r(1200, 3800), .16, 0, .15 + Math.random() * t * .8, 6); },
    // Overheat springt an: Anlauf, Einschlag, Glutknistern
    overheat: () => { tone(110, .34, 'sawtooth', .07, 440); noise(.34, 'bandpass', 300, .2, 2600, 0, .8); tone(120, .7, 'sine', .55, 34, .3); noise(.5, 'lowpass', 1400, .4, 90, .3); [330, 440, 660].forEach((f, i) => tone(f, .5, 'triangle', .13, 0, .32 + i * .03)); for (let i = 0; i < 6; i++) noise(.04, 'bandpass', r(1500, 3600), .12, 0, .5 + Math.random() * .7, 6); },
    // Die Medaille schlägt ein, wert = Stufe 1 bis 4
    stempel: (n = 1) => { tone(150, .26, 'sine', .55, 42); noise(.09, 'lowpass', 1100, .4, 200); [523, 659, 784, 1047].slice(0, n).forEach((f, i) => { tone(f, .5, 'sine', .15, 0, .05 + i * .055); tone(f * 2.76, .2, 'sine', .035, 0, .05 + i * .055); }); },
    // Zählwerk, wert 0..1: steigt mit dem Anteil
    zaehl: (p = 0) => tone(300 + p * 420, .035, 'triangle', .13),
    rekord: () => { tone(98, .9, 'sine', .4, 49); [[523, 0], [523, .12], [659, .24], [784, .36], [1047, .52]].forEach(([f, d], i) => { const l = i === 4 ? .8 : .2; tone(f, l, 'triangle', .24, 0, d); tone(f / 2, l, 'sine', .16, 0, d); if (i === 4) { tone(784, l, 'triangle', .14, 0, d); tone(1319, l, 'sine', .1, 0, d + .06); } }); for (let i = 0; i < 7; i++) noise(.05, 'bandpass', r(1400, 3800), .1, 0, .55 + Math.random() * .7, 6); },
    unlock: () => [392, 587, 784].forEach((f, i) => tone(f, .3, 'sine', .25, 0, i * .07))
  };
  CK.tone = (f, t, type, g, f2, d) => { if (CK.S.cfg.vol) try { tone(f, t, type, g, f2, d); } catch { } };
  // Jeder Spielton heizt oder kühlt die Overheat-Leiste, auch bei ausgeschaltetem Ton. nurTon = true lässt sie in Ruhe.
  CK.sound = (n, v, nurTon) => { if (!nurTon && CK.hitze) CK.hitze.ton(n, v); if (!CK.S.cfg.vol || !SOUNDS[n]) return; try { SOUNDS[n](v); } catch { } };
  // Für Spiele mit eigenen Klängen: gemeinsamer AudioContext und Ausgang (Lautstärke steckt schon drin)
  CK.audio = () => { try { ready(); return { ac, out }; } catch { return null; } };

  /* ---------- Musik ----------
     Vier Gebiete, jedes mit Tempo, Tonleiter und Akkordfolge. Pro Runde entsteht ein kleines Motiv, das sich wiederholt.
     Die Hitze (0..1) schaltet Schlagwerk und Stimmen dazu und öffnet den Filter, Overheat zieht das Tempo an. */
  const ORT = {
    type: { bpm: 98, grund: 60, leiter: [0, 2, 4, 7, 9], akk: [0, 7, 9, 5], klang: 'sine', trommel: 0 },
    click: { bpm: 112, grund: 57, leiter: [0, 3, 5, 7, 10], akk: [0, 0, 8, 10], klang: 'triangle', trommel: 1 },
    reflex: { bpm: 116, grund: 62, leiter: [0, 3, 5, 7, 10], akk: [0, 5, 0, 10], klang: 'triangle', trommel: 1 },
    mind: { bpm: 82, grund: 64, leiter: [0, 2, 4, 7, 9], akk: [0, 9, 5, 7], klang: 'sine', trommel: 0 }
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  let M = null; // {ort, motiv, schritt, wann, uhr}
  const stimme = (f, at, t, typ, g, f2 = 0) => { const o = ac.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + t); o.connect(env(g, at, t, .006)).connect(mus); o.start(at); o.stop(at + t + .02); };
  const rausch = (at, t, typ, f, g) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = typ; b.frequency.value = f; s.connect(b).connect(env(g, at, t, .002)).connect(mus); s.start(at, Math.random()); s.stop(at + t + .02); };
  const spiele = (n, at, h, heiss) => { // ein Sechzehntel
    const { ort, motiv } = M, s = n % 16, takt = Math.floor(n / 16), wurzel = ort.grund + ort.akk[takt % 4], v = 60 / ort.bpm;
    const pen = i => ort.grund + ort.leiter[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
    if (s === 0 || s === 8 || (h > .55 && s === 11)) stimme(hz(wurzel - 24), at, v * (s === 8 ? 1.2 : 1.7), 'triangle', .34);
    if (s === 0 && takt % 2 === 0) stimme(hz(wurzel - 12), at, v * 6, 'sine', .07);
    const m = motiv[takt % 4 === 2 ? 1 : 0][s]; if (m !== null && (h > .3 || s % 4 === 0 || m.stark)) { const f = hz(pen(m.t)); stimme(f, at, v * .9, ort.klang, .2 + h * .06); stimme(f * 4, at, .05, 'sine', .035); }
    if (h > .18 && (s === 0 || (ort.trommel && s === 6) || (!ort.trommel && s === 8) || (heiss && s % 4 === 0))) stimme(heiss ? 140 : 110, at, .17, 'sine', .42, 44);
    if (h > .4 && (s === 4 || s === 12 || (ort.trommel && h > .7 && s === 15))) { stimme(230, at, .07, 'triangle', .14, 150); rausch(at, .05, 'bandpass', 1500, .12); }
    if (h > .55 && s % 2 === 0) rausch(at, .025, 'highpass', 5200, s % 4 ? .07 : .04);
    if (heiss) { if (s % 2) rausch(at, .02, 'highpass', 6000, .05); if (s % 4 === 2 || s === 0) { const f = hz(pen([4, 5, 7, 5, 9, 7, 5, 4][(n >> 1) % 8]) + 12); stimme(f, at, v * .5, 'triangle', .1); } }
  };
  const motivNeu = () => { let t = 2 + Math.floor(r(0, 3)); return Array.from({ length: 16 }, (_, i) => { if (i % 4 && Math.random() < (i % 2 ? .82 : .45)) return null; t = Math.max(-1, Math.min(8, t + Math.round(r(-2.4, 2.4)))); return { t, stark: i === 0 || i === 6 }; }); };
  const laut = () => CK.S.cfg.vol && Number.isFinite(CK.S.cfg.musik) ? Math.max(0, Math.min(100, CK.S.cfg.musik)) / 100 * .42 : CK.S.cfg.vol && CK.S.cfg.musik === undefined ? .3 * .42 : 0;
  const plane = (bis, h, heiss) => { while (M.wann < bis) { spiele(M.schritt++, M.wann, h, heiss); M.wann += 60 / M.ort.bpm / 4 / (heiss ? 1.09 : 1); } };
  const anfang = zone => { M = { ort: ORT[zone] || ORT.click, motiv: [motivNeu(), motivNeu()], schritt: 0, wann: ac.currentTime + .08 }; mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(.0001, ac.currentTime); mus.gain.linearRampToValueAtTime(laut(), ac.currentTime + 1.2); };
  CK.musik = {
    get an() { return !!M; }, get lautstaerke() { return CK.S.cfg.musik === undefined ? 30 : CK.S.cfg.musik; },
    start(zone) {
      this.stop(.05); if (!laut() || document.hidden) return;
      try {
        ready(); anfang(zone); M.uhr = setInterval(() => {
          if (!M) return; if (document.hidden || !laut()) return CK.musik.stop(.2);
          const H = CK.hitze, h = H ? H.wert : 0, heiss = !!(H && H.an), t = ac.currentTime; if (M.wann < t) M.wann = t + .02; // nach einem Hänger nicht alles nachholen
          dumpf.frequency.setTargetAtTime(heiss ? 7000 : 900 + 3600 * h, t, .3); if (t > M.wann - 1 && M.schritt > 24) mus.gain.setTargetAtTime(laut(), t, .2);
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
      bau(off); if (typeof was === 'string') SOUNDS[was](wert); else { out.gain.value = 0; anfang(was.zone); dumpf.frequency.value = was.heiss ? 7000 : 900 + 3600 * was.hitze; plane(sek - .1, was.hitze, was.heiss); }
    } finally { [ac, out, noiseBuf, mus, dumpf, M] = alt; }
    const d = (await off.startRendering()).getChannelData(0); let p = 0, q = 0, ende = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; q += a * a; if (a > .002) ende = i; }
    return { spitze: p, mittel: Math.sqrt(q / d.length), ende: ende / 44100 };
  };
  CK.tonNamen = Object.keys(SOUNDS);

  CK.settings.push({
    order: 5, el() {
      const { T, h } = CK, e = h(`<div class="musikwahl"><h2>${T('Musik', 'Music')}</h2><label class="field"><span>${T('Musik im Spiel', 'Music while playing')} <b></b><small>${T('Sie wird dichter, je heißer deine Runde läuft. Der Tonknopf oben schaltet auch sie stumm.', 'It builds up as your round gets hotter. The sound button at the top mutes it too.')}</small></span><input type="range" id="musik" min="0" max="100" value="${CK.musik.lautstaerke}"></label><button class="btn" type="button">${T('Kurz anhören', 'Preview')}</button></div>`);
      const i = e.querySelector('input'), b = e.querySelector('b'), knopf = e.querySelector('button'), zeig = () => { b.textContent = +i.value ? i.value + ' %' : T('aus', 'off'); }; zeig(); let t = 0;
      i.oninput = zeig; i.onchange = () => { CK.S.cfg.musik = +i.value; CK.save(); };
      knopf.onclick = () => { clearTimeout(t); if (!CK.S.cfg.vol) return CK.toast(T('Der Ton ist gerade ganz aus.', 'Sound is switched off right now.')); if (!+i.value) return CK.toast(T('Die Musik steht auf aus.', 'Music is set to off.')); CK.musik.start(['type', 'click', 'reflex', 'mind'][Math.floor(Math.random() * 4)]); t = setTimeout(() => { if (!CK.cur) CK.musik.stop(); }, 7000); };
      return e;
    }
  });
}
