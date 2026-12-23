/* Töne, komplett berechnet (WebAudio). CK.sound(name, wert): wert ist bei 'combo' die Kombo-Zahl, bei 'erupt' die Stärke 0..1. */
{
  const CK = window.CK;
  let ac, out, noiseBuf;
  const r = (a, b) => a + Math.random() * (b - a); // bewusst nicht CK.rand: Töne dürfen eine Runde mit Startwert nicht verschieben
  const ready = () => {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; out.connect(comp).connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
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
    unlock: () => [392, 587, 784].forEach((f, i) => tone(f, .3, 'sine', .25, 0, i * .07))
  };
  CK.tone = (f, t, type, g, f2, d) => { if (CK.S.cfg.vol) try { tone(f, t, type, g, f2, d); } catch { } };
  CK.sound = (n, v) => { if (!CK.S.cfg.vol || !SOUNDS[n]) return; try { SOUNDS[n](v); } catch { } };
}
