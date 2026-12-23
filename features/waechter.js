/* Fünf Kerne: je Gebiet einer, danach der Nullpunkt. Wärme bekommt ein Kern nur durch echte Runden (CK.einsatz in modes.js); bei voller Temperatur schmilzt er.
   Eigene Daten: CK.S.data.waechter = {siege: {kern: {n, voll, zorn}}, kaempfe, treffer, kampf: null | {b, zorn, hp, max, herz, hmax, runde, karten:[ids], verdeckt, benutzt:[ids], an, letzt, ende, xp}}.
   Kennungen und Felder heißen aus alten Spielständen noch kralle/gorba/…, siege, herz, zorn. Gerechnet wird mit hp (fällt), gezeigt wird die Temperatur max - hp (steigt). */
{
  const CK = window.CK, { T, h, esc, num, HEAT } = CK, P = CK.progress;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), int = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  const fx = (f, ...a) => { try { if (CK.fx && CK.fx[f]) CK.fx[f](...a); } catch (e) { console.error(e); } };

  /* ---------- Kerne: fünf Körper im Wärmebild ----------
     Jeder Körper wird als reine Helligkeit (= Temperatur) gezeichnet, mit Nachglühen und Überstrahlung, und dann Punkt für Punkt über CK.heatRGB eingefärbt.
     figur(b, klassen, t, ruhend) liefert HTML, wecke(wurzel) setzt sie in Gang. Klassen steuern das Verhalten: p1/p2/p3 Phase, treffer, angriff, bruell, besiegt. data-t = Temperatur 0..1. */
  const TAU = Math.PI * 2, GOLD = 2.399963, kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, weich = (a, b, v) => { v = kl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const wuerfel = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // fester Zufall 0..1 je Nummer
  const grau = v => { const n = kl(v) * 255 | 0; return `rgb(${n},${n},${n})`; };
  const leinwand = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
  let fleck = null; const FLECK = () => { if (fleck) return fleck; fleck = leinwand(64, 64); const x = fleck.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(255,255,255,${(Math.exp(-((i / 8) ** 2) * 4.2) * (1 - i / 8)).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return fleck; };
  const glut = (x, cx, cy, r, a) => { if (a <= .004) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = kl(a); x.drawImage(FLECK(), cx - r, cy - r, r * 2, r * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
  const dreh = ([x, y, z], a, b, c = 0) => { let s = Math.sin(a), k = Math.cos(a); [x, z] = [x * k + z * s, z * k - x * s]; s = Math.sin(b); k = Math.cos(b); [y, z] = [y * k - z * s, z * k + y * s]; if (c) { s = Math.sin(c); k = Math.cos(c); [x, y] = [x * k - y * s, y * k + x * s]; } return [x, y, z]; };
  const norm3 = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };

  // Masse: Kugel aus erkalteten Platten. Die Platten sind echte Voronoi-Zellen auf der Kugel, einmal berechnet.
  let platten = null; const PLATTEN = () => {
    if (platten) return platten; const n = 40, pts = Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * GOLD; return norm3([Math.cos(a) * r + (wuerfel(i) - .5) * .42, y + (wuerfel(i + 50) - .5) * .42, Math.sin(a) * r + (wuerfel(i + 90) - .5) * .42]); });
    return platten = pts.map((p, i) => {
      const u = norm3(Math.abs(p[1]) < .9 ? [p[2], 0, -p[0]] : [0, p[2], -p[1]]), w = [p[1] * u[2] - p[2] * u[1], p[2] * u[0] - p[0] * u[2], p[0] * u[1] - p[1] * u[0]]; let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => p.map((v, k) => v + (u[k] * a + w[k] * b) * 1.1));
      for (const q of pts) { if (q === p) continue; const d = p.map((v, k) => v - q[k]), f = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], neu = []; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length], fa = f(a), fb = f(b); if (fa >= 0) neu.push(a); if (fa * fb < 0) { const s = fa / (fa - fb); neu.push(a.map((v, k) => v + (b[k] - v) * s)); } } poly = neu; }
      poly = poly.map(norm3); const m = norm3(poly.reduce((a, v) => a.map((x, k) => x + v[k]), [0, 0, 0])); return { m, poly, z: wuerfel(i + 7) };
    });
  };
  // Gefüge: drei ineinander liegende Körper aus Kanten
  const kanten = (ecken, laenge) => { const k = []; ecken = ecken.map(norm3); for (let i = 0; i < ecken.length; i++) for (let j = i + 1; j < ecken.length; j++) if (Math.hypot(...ecken[i].map((v, n) => v - ecken[j][n])) < laenge) k.push([i, j]); return { ecken, k }; };
  const PHI = 1.618, IKO = kanten([[0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI], [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]], 1.1), KUB = kanten([0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), 1.2), OKT = kanten([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], 1.5);

  /* s: t Zeit in s, dt, p Phase 1..3 (gleitend), w Wärme 0..1, hit, an (Angriff), br (Aufbäumen), tot 0..1, m eigener Speicher. Mitte 0/0, Bühne ±220 × ±187. */
  const KOERPER = {
    // Schwarm: 64 Blöcke in vier Reihen wie eine Tastatur. Getroffene Blöcke lösen sich und jagen um die Mitte.
    kralle: { nach: .8, zeichne(x, s) {
      const M = s.m, N = 64, frei = kl((s.p - 1) * .5 + .03 + s.br * .5) * (1 - s.tot * .7), eng = s.an; if (!M.b) M.b = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, z: 0, f: 0, r: 0, i })); M.n = (M.n || 0) - s.dt; if (M.n <= 0 && s.tot < .5) { M.n = .085 / (.6 + s.p * .4); M.b[Math.random() * N | 0].f = 1; }
      glut(x, 0, 0, 190, .1 + .3 * s.w); glut(x, 0, 0, 70 + 26 * s.p, .1 + .75 * s.w * (.85 + .15 * Math.sin(s.t * 9)));
      const f = 1 - Math.exp(-s.dt * 5), liste = M.b.map(b => {
        const r = b.i % 4, c = b.i >> 2, los = weich(wuerfel(b.i) - .06, wuerfel(b.i) + .06, frei), a = b.i * GOLD + s.t * (.7 + wuerfel(b.i + 3) * .8) * (1 + s.p * .35), rad = (74 + 78 * wuerfel(b.i + 9)) * (1 - .18 * (s.p - 1)) * (1 + .12 * Math.sin(s.t * 2 + b.i)), nei = (wuerfel(b.i + 21) - .5) * 2.2;
        const g = dreh([(c - 7.5) * 20.5 + (r - 1.5) * 8, (r - 1.5) * 24, 16 * Math.sin(s.t * 1.3 + c * .55 + r * .8) - 10], .3 * Math.sin(s.t * .43), -.5 + .12 * Math.sin(s.t * .6)), v = [Math.cos(a) * rad * 1.25, Math.sin(a) * rad * Math.cos(nei), Math.sin(a) * rad * Math.sin(nei)];
        let zx = g[0] + (v[0] - g[0]) * los, zy = g[1] + (v[1] - g[1]) * los + s.tot * 40 * wuerfel(b.i + 5), zz = g[2] + (v[2] - g[2]) * los; if (eng) { zx *= 1 - .8 * eng; zy *= 1 - .8 * eng; zz += 300 * eng * wuerfel(b.i + 2); } const st = 1 + s.hit * 1.1 * wuerfel(b.i + 31); zx *= st; zy *= st;
        const px = b.x; b.x += (zx - b.x) * f; b.y += (zy - b.y) * f; b.z += (zz - b.z) * f; b.r += ((los > .5 ? kl((b.x - px) * .09, -.8, .8) : 0) - b.r) * f; b.f *= Math.exp(-s.dt * (3.4 - s.p * .4)); return b;
      }).sort((a, b) => a.z - b.z);
      for (const b of liste) { const k = 420 / (420 - b.z), g = 17 * k, h0 = kl(.17 + .1 * k + .2 * s.w + b.f * (.5 + .3 * s.w)); x.save(); x.translate(b.x * k, b.y * k); x.rotate(b.r); x.fillStyle = grau(h0 * .62); x.fillRect(-g * .55, -g * .55, g * 1.1, g * 1.1); x.strokeStyle = grau(h0 + .1); x.lineWidth = 1.6 * k; x.strokeRect(-g * .55, -g * .55, g * 1.1, g * 1.1); x.restore(); if (b.f > .2) glut(x, b.x * k, b.y * k, g * 1.9, b.f * .45); }
    } },
    // Masse: schwere Kugel unter Druck, unter der kalten Kruste steckt die ganze Wärme.
    gorba: { nach: .72, zeichne(x, s) {
      const takt = s.t * (1.5 + s.p * .7), druck = Math.pow(Math.max(0, Math.sin(takt)), 6) * (1 - s.tot), R = 118 * (1 + .045 * druck + .1 * s.br - .05 * s.hit), auf = .035 + .055 * (s.p - 1) + .05 * druck + .22 * s.br + .16 * s.hit + s.tot * .02, innen = kl(.42 + .5 * s.w + .16 * druck + .3 * s.hit) * (1 - .7 * s.tot);
      glut(x, 0, 0, 214, .16 + .34 * s.w + .16 * druck); const g = x.createRadialGradient(-24, -30, 10, 0, 0, R); g.addColorStop(0, grau(innen)); g.addColorStop(.7, grau(innen * .84)); g.addColorStop(1, grau(innen * .5)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
      const w1 = s.t * .22, w2 = .35 + .1 * Math.sin(s.t * .3), l = [];
      for (const pl of PLATTEN()) { const m = dreh(pl.m, w1, w2); if (m[2] > -.25) l.push([m, pl]); } l.sort((a, b) => a[0][2] - b[0][2]);
      for (const [m, pl] of l) {
        const hoch = R * (1.01 + auf * (.5 + pl.z) * (s.p > 1.4 ? 1.7 : 1) + (pl.z > .82 ? (s.p - 1) * .16 : 0)), eng = 1 - auf * 1.5 - .02, licht = kl(.5 + m[2] * .34 - m[1] * .3 - m[0] * .22), v = kl(.055 + .15 * licht * (.7 + pl.z * .5) + .13 * s.w * (.5 + pl.z) + .25 * s.hit * pl.z);
        x.beginPath(); pl.poly.forEach((e, i) => { const q = dreh(e.map((a, k) => pl.m[k] + (a - pl.m[k]) * eng), w1, w2); x[i ? 'lineTo' : 'moveTo'](q[0] * hoch, q[1] * hoch); }); x.closePath(); x.fillStyle = grau(v); x.fill(); x.strokeStyle = grau(v + .09 * licht + innen * .1); x.lineWidth = 1.3; x.stroke();
      }
    } },
    // Nachbild: ein Bündel Klingen, das springt. Man sieht vor allem, wo es eben noch war.
    zisch: { nach: .93, zeichne(x, s) {
      const M = s.m, wie = Math.round(s.p); if (!M.k) M.k = [0, 1, 2].map(i => ({ x: 0, y: 0, a: i * 2, zx: 0, zy: 0, za: i * 2, n: .3 * i, l: [] }));
      M.k.forEach((k, i) => {
        if (i >= wie && !(i === 0)) return; k.n -= s.dt * (1 - s.tot * .85); if (k.n <= 0) { k.n = (1.35 - .24 * s.p) * (.55 + Math.random() * .8); const w = Math.random() * TAU, r = (s.tot > .5 ? 10 : 40 + 62 * Math.random()) * (i ? 1.15 : .8); k.zx = Math.cos(w) * r * 1.35; k.zy = Math.sin(w) * r * .85; k.za += (Math.random() < .5 ? -1 : 1) * (1 + Math.random() * 1.9); k.zl = Array.from({ length: 7 }, () => .45 + Math.random() * .75); k.glanz = 1; }
        const f = 1 - Math.exp(-s.dt * 17); k.zl ||= Array(7).fill(.8); k.x += (k.zx * (1 - s.an) - k.x) * f; k.y += (k.zy * (1 - s.an) - k.y) * f; k.a += (k.za + s.an * 3 - k.a) * f; k.glanz = (k.glanz || 0) * Math.exp(-s.dt * 4); const st = (i ? .5 : 1) * (.45 + .55 * s.w + .4 * k.glanz), gr = (i ? .74 : 1) * (1 + s.br * .5);
        x.save(); x.translate(k.x, k.y); x.rotate(k.a); x.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 7; j++) { k.l[j] = (k.l[j] || .6) + (k.zl[j] - (k.l[j] || .6)) * f; const w = j / 7 * TAU + .22 * Math.sin(s.t * 1.7 + j), L = 150 * k.l[j] * gr, B = 23 * gr, V = 17 * gr; x.save(); x.rotate(w); const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, grau(st * .8)); g.addColorStop(.3, grau(st * .5)); g.addColorStop(1, grau(st * .16)); x.fillStyle = g; x.beginPath(); x.moveTo(V, -3); x.lineTo(L * .34, -B); x.lineTo(L, 0); x.lineTo(L * .3, B * .22); x.closePath(); x.fill(); x.strokeStyle = grau(st * .34); x.lineWidth = 1.4; x.stroke(); x.restore(); }
        x.restore(); glut(x, k.x, k.y, 60 * gr, st * .3);
      });
    } },
    // Gefüge: drei Hüllen aus Kanten, die gegeneinander laufen. Mit jeder Phase bricht die äußerste.
    rat: { nach: .82, zeichne(x, s) {
      const huellen = [[IKO, 152, .19, .13, 0], [KUB, 100, -.34, .27, 1], [OKT, 56, .6, -.5, 2]]; glut(x, 0, 0, 200, .1 + .22 * s.w); glut(x, 0, 0, 44 + 10 * s.p, .5 + .4 * s.w + .1 * Math.sin(s.t * 6));
      const alle = [];
      huellen.forEach(([K, R0, da, db, nr]) => {
        const bruch = weich(nr + 1.05, nr + 1.95, s.p + s.tot * 2) * (nr < 2 || s.tot > 0 ? 1 : 0), R = R0 * (1 + .05 * Math.sin(s.t * 1.1 + nr) + s.br * .22 + s.hit * .18 * (nr + 1) + (nr === 2 ? (s.p - 1) * .28 : 0)), tempo = 1 + (s.p - 1) * .6, P = K.ecken.map(e => dreh(e, s.t * da * tempo + nr, s.t * db * tempo + nr * 2, s.t * .07)); // Ecken
        K.k.forEach(([a, b], i) => { const A = P[a], B = P[b], mi = A.map((v, k) => (v + B[k]) / 2), weg = bruch * (.42 + .5 * wuerfel(i + nr * 40)), kurz = 1 - bruch * .55, q = [A, B].map(e => e.map((v, k) => (mi[k] + (v - mi[k]) * kurz + mi[k] * weg) * R)); if (bruch) { const w = bruch * (i % 2 ? 1 : -1) * (.6 + s.t * .12); q[0] = dreh(q[0], 0, 0, w * .4); q[1] = dreh(q[1], 0, 0, w * .4); } alle.push([q, nr, bruch, i]); });
      });
      alle.sort((a, b) => a[0][0][2] + a[0][1][2] - b[0][0][2] - b[0][1][2]); x.lineCap = 'butt';
      for (const [[A, B], nr, bruch, i] of alle) {
        const ka = 480 / (480 - A[2]), kb = 480 / (480 - B[2]), z = (A[2] + B[2]) / 300, v = kl((.2 + .13 * nr + .3 * s.w + z * .16 + s.hit * .3) * (1 - bruch * .62) * (1 - .6 * s.tot)), dick = (nr === 2 ? 5.4 : nr ? 5 : 4.4) * (ka + kb) / 2;
        x.strokeStyle = grau(v); x.lineWidth = dick; x.beginPath(); x.moveTo(A[0] * ka, A[1] * ka); x.lineTo(B[0] * kb, B[1] * kb); x.stroke();
        if (bruch < .3) { const o = (s.t * (.35 + .12 * s.p) + wuerfel(i + nr * 60) * 3) % 3; if (o < 1) glut(x, A[0] * ka + (B[0] * kb - A[0] * ka) * o, A[1] * ka + (B[1] * kb - A[1] * ka) * o, 15 + nr * 2, .4 + .4 * s.w); const e = 4.6 * ka; x.fillStyle = grau(v + .16); x.fillRect(A[0] * ka - e, A[1] * ka - e, 2 * e, 2 * e); }
      }
    } },
    // Nullpunkt: das Einzige, was kälter ist als alles andere. Sichtbar wird er nur durch die Hitze, die er verschluckt.
    krakatau: { nach: .55, zeichne(x, s) {
      const R = (70 + 7 * s.p) * (1 + .05 * Math.sin(s.t * 1.3) + .3 * s.br - .1 * s.hit + .25 * s.an), kipp = .3 + .07 * Math.sin(s.t * .31) + .1 * (s.p - 1) * Math.sin(s.t * .9), lage = -.24 + .12 * Math.sin(s.t * .23), hell = (.4 + .5 * s.w) * (1 - .75 * s.tot), ringe = 15;
      const scheibe = vorn => { x.save(); x.rotate(lage); x.globalCompositeOperation = 'lighter'; for (let j = 0; j < ringe; j++) { const q = j / (ringe - 1), r = R * 1.28 + q * (118 - R * .35) * (1 + .12 * s.br), v0 = Math.pow(1 - q, 1.25) * .62 + .09, um = s.t * 2.6 / Math.pow(1 + q, 1.6) * (1 + .3 * (s.p - 1)), n = 40; x.lineWidth = 3 + 3.4 * (1 - q) * (vorn ? 1.3 : 1); for (let i = 0; i < n / 2; i++) { const a = (vorn ? 0 : Math.PI) + i / n * TAU, dop = .62 + .5 * Math.cos(a + .5), kl2 = .6 + .4 * Math.sin(a * 3 - um * 3 + j * 1.9) * Math.sin(a * 5 - um * 2 + j), v = hell * v0 * dop * kl2 * (vorn ? 1.5 : 1); if (v < .02) continue; x.strokeStyle = grau(v); x.beginPath(); x.ellipse(0, 0, r, r * kipp, 0, a, a + TAU / n); x.stroke(); } } x.restore(); };
      glut(x, 0, 0, 218, .14 + .2 * s.w); scheibe(false); x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, oben = .5 - .5 * Math.sin(a - lage), v = hell * (.34 + .6 * oben) * (.86 + .14 * Math.sin(a * 6 + s.t * 5)) * (.75 + .4 * Math.cos(a + .5)); x.strokeStyle = grau(v * .34); x.lineWidth = 8 + 10 * oben; x.beginPath(); x.arc(0, 0, R * 1.09, a, a + TAU / 40); x.stroke(); x.strokeStyle = grau(v); x.lineWidth = 3.2; x.beginPath(); x.arc(0, 0, R * 1.035, a, a + TAU / 40); x.stroke(); }
      x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); scheibe(true); x.globalCompositeOperation = 'source-over';
    } }
  };

  // Helligkeit → Farbe: unten matter schwarzer Körper, ab der Mitte glüht er in der Flamme seines Bereichs.
  const farbTafeln = new Map(), hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const FARBEN = id => {
    const f = CK.flamme({ kralle: 'type', gorba: 'click', zisch: 'reflex', rat: 'mind', krakatau: 'type' }[id]), k = f.join(); if (farbTafeln.has(k)) return farbTafeln.get(k); const l = new Uint32Array(256), St = [[0, [12, 11, 12]], [.16, hex('#1d1b1e').map((v, i) => v * .75 + hex(f[1])[i] * .25)], [.36, hex('#38343a').map((v, i) => v * .55 + hex(f[1])[i] * .45)], [.52, hex(f[2])], [.68, hex(f[3])], [.84, hex(f[4])], [1, hex(f[5])]];
    for (let i = 0; i < 256; i++) { const v = i / 255; let n = 1; while (v > St[n][0]) n++; const [a, A] = St[n - 1], [b, B] = St[n], q = (v - a) / (b - a), c = A.map((x, m) => x + (B[m] - x) * q | 0); l[i] = ((kl((i - 5) * 6.5, 0, 255) | 0) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
    farbTafeln.set(k, l); return l;
  };
  const laufend = new Set(); let raf = 0, zuvor = 0;
  const bild = (F, dt) => { // ein Bild eines Kerns rechnen
    const K = KOERPER[F.id], c = F.el.classList, zu = (k, z, r) => { F.s[k] += (z - F.s[k]) * (1 - Math.exp(-dt * r)); }, s = F.s; s.dt = dt; s.tot += ((c.contains('besiegt') ? 1 : 0) - s.tot) * (F.neu ? 1 : 1 - Math.exp(-dt * 1.8)); s.t += dt * (1 - .8 * s.tot);
    const p = c.contains('p3') ? 3 : c.contains('p2') ? 2 : 1, w = kl(.12 + .88 * (+F.el.dataset.t || 0)); if (F.neu) { s.p = p; s.w = w; F.neu = false; } zu('p', p, 2.4); zu('w', w, 3.5); zu('hit', c.contains('treffer') ? 1 : 0, c.contains('treffer') ? 26 : 5); zu('an', c.contains('angriff') ? 1 : 0, 9); zu('br', c.contains('bruell') ? 1 : 0, 7);
    const { g, x, W, H, k0, k0x, vor } = F; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const m = Math.min(W / 440, H / 374) * (1 + .42 * s.an); x.setTransform(m, 0, 0, m, W / 2, H / 2); if (s.hit > .02) x.translate((Math.random() - .5) * 9 * s.hit, (Math.random() - .5) * 9 * s.hit); K.zeichne(x, s);
    if (c.contains('treffer')) F.welle = Math.min(1.2, (F.welle || 0) + dt * 2.6); else F.welle = 0; if (F.welle > 0 && F.welle < 1.2) { const q = F.welle; x.globalCompositeOperation = 'lighter'; x.strokeStyle = grau((1.2 - q) * .8); x.lineWidth = 26 * (1.2 - q); x.beginPath(); x.arc(0, 20, 20 + q * 190, 0, TAU); x.stroke(); glut(x, 0, 20, 150, (1.2 - q) * .8); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = Math.pow(K.nach, dt * 60); x.globalCompositeOperation = 'lighten'; x.drawImage(vor, 0, -H * .003 * dt * 60); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; F.vx.drawImage(g, 0, 0); // Nachglühen, steigt leicht auf
    if (s.tot > .02) { x.globalAlpha = .5 * s.tot; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    k0x.globalCompositeOperation = 'copy'; k0x.drawImage(g, 0, 0, k0.width, k0.height); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .34; x.imageSmoothingQuality = 'high'; x.drawImage(k0, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const q = x.getImageData(0, 0, W, H).data, l = FARBEN(F.id), o = F.o32; for (let i = 0, j = 0; i < o.length; i++, j += 4) o[i] = l[q[j]]; F.cx.putImageData(F.oi, 0, 0);
  };
  const groesse = F => { const r = F.cv.getBoundingClientRect(); if (r.width < 8) return false; const f = Math.min(1.5, devicePixelRatio || 1) * F.q, W = Math.round(Math.min(F.max, r.width * f)), H = Math.max(8, Math.round(W * r.height / r.width)); if (W === F.W && H === F.H) return true; F.W = W; F.H = H; F.cv.width = W; F.cv.height = H; F.g = leinwand(W, H); F.x = F.g.getContext('2d', { willReadFrequently: true }); F.vor = leinwand(W, H); F.vx = F.vor.getContext('2d'); F.vx.globalCompositeOperation = 'copy'; F.k0 = leinwand(Math.max(2, W >> 3), Math.max(2, H >> 3)); F.k0x = F.k0.getContext('2d'); F.cx = F.cv.getContext('2d'); F.oi = F.cx.createImageData(W, H); F.o32 = new Uint32Array(F.oi.data.buffer); return true; };
  const still = F => { if (!groesse(F)) return; F.neu = true; for (let i = 0; i < 26; i++) bild(F, .034); }; // stehendes Bild für ruhige Fassung, Leiste und besiegte Kerne
  const takt = jetzt => {
    raf = 0; const dt = Math.min(.05, (jetzt - zuvor) / 1000 || .016); zuvor = jetzt; const viele = laufend.size > 1; let an = false;
    for (const F of laufend) {
      if (!F.el.isConnected) { laufend.delete(F); F.io.disconnect(); continue; } an = true; if (!F.da || document.hidden) continue; F.teil = (F.teil || 0) + dt; if (viele && F.teil < .03) continue; if (!(F.n++ % 40)) groesse(F); if (!F.g) continue;
      const a = performance.now(); bild(F, Math.min(.06, F.teil)); F.teil = 0; F.last = F.last * .92 + (performance.now() - a) * .08; if (F.n > 40 && F.last > (viele ? 7 : 11) && F.q > .4) { F.q *= .75; F.last = 4; F.n = 1; groesse(F); } // zu langsam: gröber rechnen
    }
    if (an) raf = requestAnimationFrame(takt);
  };
  const wecke = wurzel => {
    for (const el of wurzel.querySelectorAll('[data-kern]:not([data-an])')) {
      el.dataset.an = '1'; const F = { el, id: el.dataset.kern, cv: el.firstElementChild, max: el.dataset.ruht === undefined ? 720 : 200, q: 1, n: 1, last: 4, da: false, neu: true, s: { t: 3 + el.dataset.kern.length * 7, p: 1, w: 0, hit: 0, an: 0, br: 0, tot: 0, m: {} } };
      if (el.dataset.ruht !== undefined || CK.calm() || (el.classList.contains('besiegt') && el.dataset.fest !== undefined)) { still(F); if (el.dataset.ruht === undefined) new MutationObserver(() => el.isConnected && still(F)).observe(el, { attributes: true, attributeFilter: ['class', 'data-t'] }); continue; }
      still(F); F.io = new IntersectionObserver(l => { F.da = l[l.length - 1].isIntersecting; }); F.io.observe(el); laufend.add(F); if (!raf) { zuvor = performance.now(); raf = requestAnimationFrame(takt); }
    }
  };
  const figur = (b, cls = 'p1', t = 0, art = '') => `<span class="w-figur ${cls} b-${b.id}" data-kern="${b.id}" data-t="${(+t).toFixed(3)}"${art ? ` data-${art}` : ''} role="img" aria-label="${esc(b.name)}"><canvas></canvas></span>`;

  /* ---------- Die fünf ---------- */
  const PANZER = T('Hülle: Treffer wärmen ein Viertel weniger, Volltreffer nicht.', 'Shell: hits heat a quarter less, perfect hits do not.'), SCHLUCK = T('Abkühlung: Verfehlst du das Ziel, verliert der Kern 12 Grad.', 'Cooling: miss the goal and the core loses 12 degrees.'), TARN = T('Blind: Eine der beiden Aufgaben bleibt verdeckt.', 'Blind: one of the two tasks stays hidden.');
  const BOSSE = [
    { id: 'kralle', zone: 'type', name: T('Schwarm', 'Swarm'), was: T('64 Blöcke in vier Reihen. Je wärmer, desto weniger halten die Reihen.', '64 blocks in four rows. The warmer it gets, the less the rows hold.'), regel: { 2: [PANZER, 'panzer'] }, spiele: ['tipptest', 'alphabet', 'blitzwort', 'anagramm', 'wortregen'] },
    { id: 'gorba', zone: 'click', name: T('Masse', 'Mass'), was: T('Außen kalte Platten, innen der ganze Druck.', 'Cold plates outside, all the pressure inside.'), regel: { 2: [SCHLUCK, 'schluck'] }, spiele: ['cps', 'leertaste', 'doppelklick', 'turm', 'geysir', 'golem'] },
    { id: 'zisch', zone: 'reflex', name: T('Nachbild', 'Afterimage'), was: T('Springt schneller, als es auskühlt. Du siehst, wo es war.', 'Jumps faster than it cools. You see where it was.'), regel: { 2: [TARN, 'tarn'] }, spiele: ['aim', 'reaktion', 'asche', 'torwache', 'lavasprung', 'takt'] },
    { id: 'rat', zone: 'mind', name: T('Gefüge', 'Lattice'), was: T('Drei Hüllen ineinander. In jeder Phase bricht eine.', 'Three nested shells. One breaks in every phase.'), regel: { 1: [T('Gedächtnis: Jedes Spiel geht nur einmal pro Kampf.', 'Memory: each game works only once per fight.'), 'einmal'] }, spiele: ['schulte', 'farbfalle', 'rechnen', 'farbton', 'zahlen', 'sequenz', 'muster'] },
    { id: 'krakatau', zone: 'alle', name: T('Nullpunkt', 'Zero Point'), was: T('Kälter als alles andere. Sichtbar ist nur die Hitze, die er verschluckt. Aufgaben aus allen vier Bereichen.', 'Colder than anything else. All you see is the heat it swallows. Tasks from all four areas.'), regel: { 2: [PANZER, 'panzer'], 3: [`${SCHLUCK} ${TARN}`, 'schluck', 'tarn'] }, spiele: null, max: 150, herz: 4, plus: .08 }
  ];
  const flamme = b => 'fl-' + (b.spiele ? b.zone : 'type');
  const boss = id => BOSSE.find(b => b.id === id);
  const pool = b => { if (!b.spiele) return BOSSE.slice(0, 4).flatMap(pool); const l = b.spiele.map(id => CK.byId[id]).filter(g => g && g.par && g.group === b.zone); for (const g of CK.quickGames(b.zone)) if (!l.includes(g)) l.push(g); return l; };

  /* ---------- Stand ---------- */
  const data = () => {
    const d = P.store('waechter'); if (!isObj(d.siege)) d.siege = {}; for (const k of ['kaempfe', 'treffer']) d[k] = int(d[k]);
    const k = d.kampf; if (k !== null && !(isObj(k) && boss(k.b) && ['hp', 'max', 'herz', 'hmax', 'runde'].every(x => Number.isFinite(k[x])) && k.max > 0 && k.hmax > 0 && k.hmax < 9 && Array.isArray(k.karten) && k.karten.length && k.karten.every(i => CK.byId[i] && CK.byId[i].par) && Array.isArray(k.benutzt))) d.kampf = null;
    return d;
  };
  const sieg = id => isObj(data().siege[id]) ? data().siege[id] : null, offen = b => b.id !== 'krakatau' || BOSSE.slice(0, 4).every(x => sieg(x.id));
  const phase = k => k.hp > k.max * 2 / 3 ? 1 : k.hp > k.max / 3 ? 2 : 3;
  const kann = (k, was, p = phase(k)) => Object.entries(boss(k.b).regel).some(([ab, r]) => p >= +ab && r.includes(was, 1));
  const anteil = k => [.35, .45, .55][phase(k) - 1] + (boss(k.b).plus || 0) + (k.zorn ? .2 : 0);
  const optsFuer = g => { const o = CK.fixedOpts(g); if (g.id === 'tipptest') Object.assign(o, { modus: 'zeit', zeit: '15' }); for (const d of g.opts || []) { const w = d.values.find(v => String(v[0]) === String(o[d.id])); o[d.id] = w ? w[0] : d.def; } return o; };
  const ziel = (k, g) => { const o = optsFuer(g); return { o, need: anteil(k), ...CK.goalOf(g, CK.variant(g, o), anteil(k)) }; };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const zieh = k => {
    const b = boss(k.b); let l = pool(b).map(g => g.id); const alt = k.karten || [];
    if (kann(k, 'einmal')) { const frei = l.filter(i => !k.benutzt.includes(i)); if (frei.length > 1) l = frei; else k.benutzt = []; }
    const neu = l.filter(i => !alt.includes(i)); const m = mix(neu.length > 1 ? neu : l), a = m[0], zweit = b.spiele ? m[1] : m.find(i => CK.byId[i].group !== CK.byId[a].group);
    k.karten = [a, zweit || m[1] || a].filter((x, i, y) => y.indexOf(x) === i); k.verdeckt = kann(k, 'tarn') && k.karten.length > 1 ? Math.floor(Math.random() * 2) : -1;
  };
  const neu = (id, zorn) => { const b = boss(id), d = data(), max = b.max || 100; if (!b || !offen(b)) return; d.kaempfe++; d.kampf = { b: id, zorn: zorn ? 1 : 0, hp: max, max, herz: b.herz || 3, hmax: b.herz || 3, runde: 1, karten: [], benutzt: [], verdeckt: -1, an: 0, letzt: null, ende: '' }; zieh(d.kampf); CK.save(); CK.go('waechter/kampf'); };

  // Eine Runde verrechnen. r = {ok, score, q, text}; genau einmal je Runde, weil k.an danach 0 ist.
  const schlag = (g, r) => {
    const d = data(), k = d.kampf; if (!k || k.ende) return null; const b = boss(k.b), z = ziel(k, g), p0 = phase(k), hit = !!r.ok && z.hit(r.score), voll = hit && r.q >= z.need * 1.5; let dmg, heil = 0; k.an = 0;
    if (hit) { dmg = 22 + Math.min(14, 20 * (r.q / z.need - 1)); if (voll) dmg *= 1.25; else if (kann(k, 'panzer')) dmg *= .75; d.treffer++; } else { dmg = r.ok ? 10 * Math.min(1, r.q / z.need) : 0; k.herz--; if (kann(k, 'schluck')) heil = 12; }
    dmg = Math.round(dmg); const vor = k.hp; k.hp = Math.max(0, k.hp - dmg); if (k.hp && heil) k.hp = Math.min(k.max, k.hp + heil); else heil = 0;
    k.letzt = { g: g.id, hit, voll, dmg, heil, vor, p0, text: r.text || '', ziel: z.text, neu: 1 }; k.runde++; if (!k.benutzt.includes(g.id)) k.benutzt.push(g.id);
    if (!k.hp) { // Sieg geht vor
      k.ende = 'sieg'; const s = d.siege[k.b] = sieg(k.b) || { n: 0, voll: 0, zorn: 0 }, erst = !s.n, erstZorn = k.zorn && !s.zorn; s.n = int(s.n) + 1; if (k.herz >= k.hmax) s.voll = 1; if (k.zorn) s.zorn = 1; k.erst = erst ? 1 : 0;
      k.xp = erst ? (b.spiele ? 120 : 300) : erstZorn ? 150 : 40; CK.addXp(k.xp); CK.checkAch(); CK.header();
    } else if (k.herz <= 0) { k.herz = 0; k.ende = 'aus'; k.xp = 10 + 5 * Math.min(6, k.runde); CK.addXp(k.xp); CK.header(); }
    else zieh(k);
    CK.save(); return k.letzt;
  };
  const verlassen = () => { const k = data().kampf, g = k && CK.byId[k.an]; if (g) schlag(g, { ok: false, score: 0, q: 0, text: T('Abgebrochen', 'Left early') }); else if (k) k.an = 0; };
  const angriff = i => {
    const k = data().kampf; if (!k || k.ende || !k.karten[i]) return; const g = CK.byId[k.karten[i]], z = ziel(k, g), b = boss(k.b);
    CK.einsatz(g.id, {
      opts: z.o, zurueck: '#waechter/kampf',
      bar: h(`<div class="f-bar w-bar"><span class="w-mini">${figur(b, 'p' + phase(k), waerme(k), 'ruht')}</span><strong>${esc(b.name)}</strong><span class="f-ziel">${T('Runde', 'Round')} ${k.runde}<b>${T('Ziel', 'Goal')}: ${esc(z.text)}</b></span>${CK.modusSkala(waerme(k), T(`${k.max - k.hp} von ${k.max} Grad`, `${k.max - k.hp} of ${k.max} degrees`))}</div>`),
      start() { const x = data().kampf; if (x) { x.an = g.id; CK.save(); } },
      fertig(r) { const l = schlag(g, r); return !l ? '' : l.voll ? T(`Volltreffer, ${l.dmg} Grad wärmer`, `Perfect hit, ${l.dmg} degrees warmer`) : l.hit ? T(`Treffer, ${l.dmg} Grad wärmer`, `Hit, ${l.dmg} degrees warmer`) : T(`Verfehlt, Ziel war ${l.ziel}`, `Missed, the goal was ${l.ziel}`); },
      abbruch(an) { if (an) { verlassen(); CK.toast(T('Runde abgebrochen, das zählt als verfehlt. Der Kampf wartet unter Modi.', 'Round left, that counts as a miss. The fight waits under Modes.')); } else CK.toast(T('Kampf angehalten. Du kannst jederzeit weitermachen.', 'Fight paused. You can continue any time.')); }
    }); wecke(document);
  };

  /* ---------- Kampfseite ---------- */
  const waerme = k => 1 - k.hp / k.max;
  const herzen = (n, von) => `<span class="w-herzen" role="img" aria-label="${T(`${n} von ${von} Leben`, `${n} of ${von} lives`)}">${Array.from({ length: von }, (_, i) => `<i class="${i < n ? '' : 'leer'}"></i>`).join('')}</span>`;
  const stufe = (k, p) => [k.zorn ? T('Überlast', 'Overload') : '', T(`Phase ${p} von 3`, `Phase ${p} of 3`)].filter(Boolean).join(', ');
  const kampf = () => {
    verlassen(); const k = data().kampf, b = boss(k.b), l = k.letzt, frisch = l && l.neu, vor = frisch ? l.vor : k.hp, p = phase(k), ps = frisch ? l.p0 : p, tot = k.ende === 'sieg' && !frisch, grad = hp => k.max - hp;
    CK.haltSeite('waechter');
    const el = h(`<section class="page w-kampf ohne-kopf ${flamme(b)}">
      <div class="w-arena"><div class="w-boss">${figur(b, `p${ps}${tot ? ' besiegt' : ''}`, grad(vor) / k.max)}</div>
        <div class="w-name"><h1>${esc(b.name)}</h1><p class="w-stufe">${stufe(k, ps)}</p></div>
        <div class="w-wert"><b class="zahl">${grad(vor)}</b><span>${T(`von ${k.max} Grad`, `of ${k.max} degrees`)}</span></div>
        <div class="w-leben">${herzen(frisch && !l.hit ? k.herz + 1 : k.herz, k.hmax)}<span>${T('Leben', 'Lives')}</span></div></div>
      <div class="w-balken" role="img" aria-label="${T(`${grad(k.hp)} von ${k.max} Grad`, `${grad(k.hp)} of ${k.max} degrees`)}"><i class="spur" style="transform:scaleX(${vor / k.max})"></i><i class="voll" style="transform:scaleX(${vor / k.max})"></i></div><div class="w-marken" aria-hidden="true"><span>${T('kalt', 'cold')}</span><span style="left:33.3%">Phase 2</span><span style="left:66.6%">Phase 3</span><span>${T('schmilzt', 'melts')}</span></div>
      <div class="w-unten"></div></section>`);
    const F = el.querySelector('.w-figur'), arena = el.querySelector('.w-arena'), unten = el.querySelector('.w-unten'), wenn = (fn, ms) => setTimeout(() => { if (el.isConnected) fn(); }, ms);
    const klasse = (c, ms) => { F.classList.add(c); if (ms) wenn(() => F.classList.remove(c), ms); };
    const zeigUnten = () => {
      if (k.ende) return zeigEnde(); const regeln = Object.entries(b.regel).filter(([ab]) => p >= +ab).map(([, r]) => r[0]), kommt = Object.keys(b.regel).find(ab => p < +ab);
      const box = h(`<div class="w-wahl"><div class="w-text"><h2>${l ? l.voll ? T('Volltreffer', 'Perfect hit') : l.hit ? T('Treffer', 'Hit') : T('Verfehlt', 'Missed') : T('Womit greifst du an?', 'Pick your attack')}</h2>
        <p>${l ? `${esc(CK.byId[l.g] ? CK.byId[l.g].name : '')}: ${esc(l.text)}, ${T('Ziel war', 'goal was')} ${esc(l.ziel)}. ${l.dmg ? T(`${l.dmg} Grad wärmer.`, `${l.dmg} degrees warmer.`) : ''} ${l.heil ? T(`Danach um ${l.heil} Grad abgekühlt.`, `Then cooled by ${l.heil} degrees.`) : ''}` : T('Ziel erreicht: Der Kern wird wärmer. Verfehlt: Du verlierst ein Leben. Bei voller Temperatur schmilzt er.', 'Reach the goal and the core gets warmer. Miss it and you lose a life. At full temperature it melts.')}</p>
        ${regeln.length ? `<p class="w-regel">${esc(regeln.join(' '))}</p>` : kommt ? `<p class="mute">${T(`Ab Phase ${kommt} kommt eine Regel dazu.`, `From phase ${kommt} on, a rule is added.`)}</p>` : ''}</div>
        <div class="w-karten">${k.karten.map((id, i) => { const g = CK.byId[id], z = ziel(k, g), zu = i === k.verdeckt, r = CK.record(g, CK.variant(g, z.o)); return `<button class="w-karte taste fl-${zu ? b.spiele ? b.zone : 'type' : g.group}" data-i="${i}">${zu ? '<span class="w-blind" aria-hidden="true">?</span>' : CK.cover(g.id)}<span class="w-kt">${zu ? `<b>${T('Verdeckt', 'Hidden')}</b><strong>${T('Ziel unbekannt', 'Goal unknown')}</strong><small>${T('Was es ist, zeigt erst das Spiel.', 'You find out in the game.')}</small>` : `<b>${esc(g.name)}</b><strong>${T('Ziel', 'Goal')} ${esc(z.text)}</strong><small>${r ? T(`Dein Rekord ${esc(CK.fmt(g, r.best))}`, `Your record ${esc(CK.fmt(g, r.best))}`) : T('Noch nie gespielt', 'Never played')}</small>`}</span></button>`; }).join('')}</div>
        <div class="w-raus"><a class="btn small ghost" href="#waechter">${T('Pause', 'Pause')}</a><button class="btn small ghost" data-auf>${T('Aufgeben', 'Give up')}</button></div></div>`);
      box.querySelectorAll('.w-karte').forEach(c => { c.disabled = true; c.onclick = () => angriff(+c.dataset.i); }); wenn(() => { box.querySelectorAll('.w-karte').forEach(c => { c.disabled = false; }); }, 450);
      box.querySelector('[data-auf]').onclick = () => { data().kampf = null; CK.save(); CK.go('waechter'); };
      unten.replaceChildren(box);
    };
    const zeigEnde = () => {
      const won = k.ende === 'sieg', s = sieg(k.b) || {}, vier = BOSSE.slice(0, 4).filter(x => sieg(x.id)).length;
      const box = h(`<div class="w-wahl w-ende"><div class="w-text"><h2>${won ? T(`${esc(b.name)} ist geschmolzen`, `${esc(b.name)} has melted`) : T(`${esc(b.name)} hält stand`, `${esc(b.name)} holds`)}</h2><p>${won ? T(`${num(k.runde - 1)} ${k.runde === 2 ? 'Runde' : 'Runden'}, ${k.herz} von ${k.hmax} Leben übrig.`, `${num(k.runde - 1)} ${k.runde === 2 ? 'round' : 'rounds'}, ${k.herz} of ${k.hmax} lives left.`) : T(`Es fehlten ${k.hp} von ${k.max} Grad.`, `${k.hp} of ${k.max} degrees were missing.`)} +${num(k.xp || 0)} ${HEAT}</p>
        ${won ? `<p>${b.spiele ? k.erst ? vier === 4 ? T('Alle vier Kerne sind geschmolzen. Der Nullpunkt ist offen.', 'All four cores have melted. Zero Point is open.') : T(`${vier} von 4 Kernen geschmolzen.`, `${vier} of 4 cores melted.`) : '' : T('Danach kommt nur noch die Überlast.', 'Only Overload is left after this.')}</p>${sterne(s)}` : ''}</div>
        <div class="acts">${won ? `<a class="btn go" href="#waechter">${T('Alle Kerne', 'All cores')}</a>${s.zorn ? '' : `<button class="btn" data-zorn>${T('Mit Überlast', 'With Overload')}</button>`}` : `<button class="btn go" data-neu>${T('Noch einmal', 'Try again')}</button><a class="btn" href="#waechter">${T('Alle Kerne', 'All cores')}</a>`}</div></div>`);
      const x = box.querySelector('[data-neu]'), y = box.querySelector('[data-zorn]'); if (x) x.onclick = () => neu(k.b, k.zorn); if (y) y.onclick = () => neu(k.b, 1); unten.replaceChildren(box);
    };
    const mitte = () => { const r = F.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const zahl = (t, c) => { const n = h(`<b class="w-zahl ${c}">${t}</b>`); arena.append(n); wenn(() => n.remove(), 1300); };
    const balken = hp => { const wert = el.querySelector('.w-wert b'); F.dataset.t = (grad(hp) / k.max).toFixed(3); el.querySelector('.w-balken .voll').style.transform = `scaleX(${hp / k.max})`; wenn(() => { el.querySelector('.w-balken .spur').style.transform = `scaleX(${hp / k.max})`; }, 420); if (CK.fx && CK.fx.count && !CK.calm()) fx('count', wert, grad(vor), grad(hp), 600); else wert.textContent = grad(hp); };
    if (!frisch) zeigUnten();
    else {
      l.neu = 0; CK.save(); unten.replaceChildren(h(`<div class="w-wahl w-warte"><h2>${l.voll ? T('Volltreffer', 'Perfect hit') : l.hit ? T('Treffer', 'Hit') : T('Verfehlt', 'Missed')}</h2><p class="mute">${esc(CK.byId[l.g] ? CK.byId[l.g].name : '')}: ${esc(l.text)}, ${T('Ziel war', 'goal was')} ${esc(l.ziel)}</p></div>`));
      const ruhig = CK.calm();
      wenn(() => {
        balken(k.hp); if (l.dmg) { klasse('treffer', 520); zahl('+' + l.dmg, l.voll ? 'voll' : ''); fx('heiss', ...mitte(), l.voll ? 1 : l.hit ? .7 : .25, l.voll ? 260 : 170); if (l.hit) CK.sound(l.voll ? 'win' : 'hit'); }
        let t = l.hit ? 750 : 500;
        if (!l.hit && k.ende !== 'sieg') { wenn(() => { klasse('angriff', 420); wenn(() => { CK.sound('error'); el.querySelector('.w-herzen').outerHTML = herzen(k.herz, k.hmax); if (l.heil) zahl('−' + l.heil, 'heil'); }, 260); }, t); t += 950; }
        if (k.ende === 'sieg') { wenn(() => { klasse('bruell', 900); CK.sound('erupt', 1); wenn(() => klasse('besiegt'), 800); }, t); t += 1500; }
        else if (p !== l.p0) { wenn(() => { F.classList.replace('p' + l.p0, 'p' + p); el.querySelector('.w-stufe').textContent = stufe(k, p); if (p > l.p0) { klasse('bruell', 900); CK.sound('erupt', .6); } }, t); if (p > l.p0) t += 1000; }
        wenn(() => { zeigUnten(); if (innerWidth < 760) unten.scrollIntoView({ block: 'end', behavior: ruhig ? 'auto' : 'smooth' }); }, t);
      }, ruhig ? 60 : 350);
    }
    requestAnimationFrame(() => wecke(el)); return el;
  };

  /* ---------- Übersicht ---------- */
  const siegel = b => `<span class="w-siegel">${esc(b.name)}</span>`;
  const sterne = s => `<p class="w-sterne">${[s.n && T('Geschmolzen', 'Melted'), s.voll && T('ohne Fehlversuch', 'no misses'), s.zorn && T('mit Überlast', 'with Overload')].filter(Boolean).join(', ')}</p>`;
  const frage = (id, zorn) => {
    const k = data().kampf; if (!k || k.ende || (k.b === id && !zorn)) return neu(id, zorn);
    const el = h(`<div><h2>${T('Laufenden Kampf beenden?', 'End the current fight?')}</h2><p>${T(`Gegen ${esc(boss(k.b).name)} läuft noch ein Kampf. Fängst du neu an, ist er weg.`, `A fight against ${esc(boss(k.b).name)} is still open. If you start over, it is gone.`)}</p><div class="acts"><button class="btn go">${T('Neu anfangen', 'Start over')}</button><button class="btn">${T('Abbrechen', 'Cancel')}</button></div></div>`), m = CK.modal(el, { label: T('Kampf beenden', 'End fight') }), [a, c] = el.querySelectorAll('button'); a.onclick = () => { m.close(); neu(id, zorn); }; c.onclick = () => m.close();
  };
  const karte = () => {
    verlassen(); const d = data(), k = d.kampf && !d.kampf.ende ? d.kampf : null, vier = BOSSE.slice(0, 4), habe = vier.filter(b => sieg(b.id)).length, K = boss('krakatau');
    const feld = b => { const s = sieg(b.id), los = k && k.b === b.id, zu = !offen(b), auf = los ? k : null;
      return `<article class="w-feld ${flamme(b)} b-${b.id}${zu ? ' zu' : ''}${s ? ' hin' : ''}"><div class="w-bild">${CK.modusBild('kern-' + (BOSSE.indexOf(b) + 1), `w-figur${s ? ' besiegt' : ''}`)}${auf ? `<span class="f-glut"><i style="width:${(waerme(auf) * 100).toFixed(0)}%"></i></span>` : ''}</div><div class="w-info"><h2>${esc(b.name)}</h2><p class="w-gebiet">${b.spiele ? esc(CK.zones[b.zone]) : T('Alle Bereiche', 'All areas')}</p><p>${esc(b.was)}</p>${b.spiele ? '' : `<div class="w-tor">${vier.map(x => sieg(x.id) ? siegel(x) : `<span class="w-siegel leer">${esc(x.name)}</span>`).join('')}</div>`}${s ? sterne(s) : ''}
        ${zu ? `<p class="w-schloss">${T(`Öffnet sich, wenn die anderen vier geschmolzen sind. ${habe === 3 ? 'Einer fehlt' : `Es fehlen ${4 - habe}`}.`, `Opens once the other four have melted. ${4 - habe} to go.`)}</p>` : `<div class="acts">${los ? `<a class="btn go" href="#waechter/kampf">${T(`Weiter bei ${k.max - k.hp} Grad`, `Continue at ${k.max - k.hp} degrees`)}</a>` : `<button class="btn${s ? '' : ' go'}" data-b="${b.id}">${s ? T('Noch einmal', 'Again') : T('Angreifen', 'Attack')}</button>`}${s && !(los && k.zorn) ? `<button class="btn ghost" data-b="${b.id}" data-zorn="1">${T('Überlast', 'Overload')}</button>` : ''}</div>`}</div></article>`; };
    const el = h(`<section class="page w-karte-seite"><h1>${T('Fünf Kerne', 'Five Cores')}</h1><p class="lead">${T('Jeder Kern ist kalt. Mit kurzen Spielen heizt du ihn auf, bis er schmilzt: Ziel erreicht heißt wärmer, verfehlt kostet ein Leben. In drei Phasen wird er schneller und die Ziele höher.', 'Every core is cold. You heat it with short games until it melts: reach the goal and it gets warmer, miss it and you lose a life. Over three phases it gets faster and the goals get higher.')}</p><div class="w-felder">${vier.map(feld).join('')}${feld(K)}</div></section>`);
    el.querySelectorAll('[data-b]').forEach(x => { x.onclick = () => frage(x.dataset.b, !!x.dataset.zorn); }); return el;
  };
  CK.pages.waechter = param => param === 'kampf' && data().kampf ? kampf() : karte();

  /* ---------- Erfolge und Titel ---------- */
  const zahlS = f => () => BOSSE.filter(b => { const s = sieg(b.id); return s && f(s, b); }).length;
  for (const b of BOSSE) P.add('w_' + b.id, b.spiele ? { kralle: '64', gorba: 'M', zisch: 'N', rat: 'G' }[b.id] : '0', b.spiele ? { kralle: T('Aus der Reihe', 'Out of Line'), gorba: T('Durchgebrannt', 'Burned Through'), zisch: T('Festgehalten', 'Pinned Down'), rat: T('Letzte Hülle', 'Last Shell') }[b.id] : T('Absoluter Nullpunkt', 'Absolute Zero'), T(`Bring den Kern „${b.name}“ zum Schmelzen`, `Melt the core “${b.name}”`), () => [sieg(b.id) ? 1 : 0, 1]);
  P.add('w_voll', '3', T('Ohne Verlust', 'No Losses'), T('Schmelz drei Kerne, ohne ein Leben zu verlieren', 'Melt three cores without losing a life'), () => [zahlS(s => s.voll)(), 3]);
  P.add('w_zorn', '5+', T('Überlast', 'Overload'), T('Schmelz alle fünf Kerne mit Überlast', 'Melt all five cores with Overload'), () => [zahlS(s => s.zorn)(), 5]);
  P.add('w_treffer', '50', T('Fünfzig Treffer', 'Fifty Hits'), T('Lande 50 Treffer gegen Kerne', 'Land 50 hits on cores'), () => [data().treffer, 50]);
  if (Array.isArray(CK.titles)) CK.titles.push({ id: 'siegel', name: T('Aus der Reihe', 'Out of Line'), need: { ach: 'w_kralle' } }, { id: 'bezwinger', name: T('Nullpunkt', 'Zero Point'), need: { ach: 'w_krakatau' } }, { id: 'zorn', name: T('Überlast', 'Overload'), need: { ach: 'w_zorn' } });
  CK.waechter = { BOSSE, data, neu, angriff, schlag, ziel, phase, figur, wecke, boss, sieg, herzen, waerme, offen };

  CK.css(`
.w-figur,.w-figur canvas{display:block;width:100%;height:100%}.w-figur canvas{-webkit-mask-image:radial-gradient(closest-side,#000 86%,transparent);mask-image:radial-gradient(closest-side,#000 86%,transparent)}
.w-kampf{--skala:linear-gradient(90deg,var(--h0),var(--h1) 20%,var(--h2) 40%,var(--h3) 60%,var(--h4) 80%,var(--h5))}
.w-arena{position:relative;height:clamp(270px,calc(100vh - 380px),560px);margin-top:8px}.w-arena::before{content:"";position:absolute;inset:-90px calc(50% - 50vw) 0;z-index:-1;background:radial-gradient(38% 60% at 50% 46%,color-mix(in srgb,var(--h1),transparent 30%),transparent),radial-gradient(46% 20% at 50% 97%,color-mix(in srgb,var(--h2),transparent 35%),transparent),linear-gradient(transparent 76%,#1b191c 100%)}
.w-boss{position:absolute;top:-54px;bottom:-26px;left:50%;width:min(100%,900px);transform:translateX(-50%);display:grid;justify-items:center;pointer-events:none}.w-boss .w-figur{width:100%}
.w-name{position:absolute;left:0;top:0}.page.w-kampf .w-name h1{margin:0;font-size:clamp(60px,8.600vw,132px);line-height:.84}.w-stufe{color:var(--mute);margin:6px 0 0}
.w-wert{position:absolute;left:0;bottom:16px;color:var(--mute);pointer-events:none}.w-wert b{display:block;color:var(--weiss);font-size:clamp(72px,10vw,150px)}.w-leben{position:absolute;right:0;bottom:20px;display:grid;justify-items:end;gap:14px;color:var(--mute)}
.w-herzen{display:flex;gap:8px}.w-herzen i{width:34px;height:30px;border-radius:6px;background:linear-gradient(170deg,var(--h4),var(--h3));box-shadow:inset 0 1px 0 #ffffff66,0 7px 0 var(--h2),0 8px 20px color-mix(in srgb,var(--h3),transparent 50%)}.w-herzen .leer{background:linear-gradient(170deg,#2b292c,#1a181a);box-shadow:inset 0 1px 0 #ffffff14,0 2px 0 #0d0c0d;transform:translateY(5px)}
.w-balken{position:relative;height:22px;overflow:hidden;background:var(--skala);border-radius:var(--r1);box-shadow:0 1px 0 #ffffff1f,0 0 30px color-mix(in srgb,var(--h3),transparent 80%)}.w-balken i{position:absolute;inset:0;transform-origin:100% 50%;background:#0a090a}.w-balken .spur{opacity:.55;transition:transform .5s ease-out}.w-balken .voll{opacity:.86;transition:transform .2s ease-out}
.w-marken{position:relative;display:flex;justify-content:space-between;color:var(--mute);font-size:14px;margin-top:7px}.w-marken [style]{position:absolute;transform:translateX(-50%)}
.w-zahl{position:absolute;left:0;bottom:calc(clamp(72px,10vw,150px)*.9 + 48px);font:900 clamp(40px,5vw,72px)/1 var(--display);color:var(--acc);animation:w-zahl 1.3s ease-out forwards}.w-zahl.heil{color:var(--err)}@keyframes w-zahl{0%{transform:translateY(14px);opacity:0}10%,65%{transform:none;opacity:1}100%{transform:translateY(-10px);opacity:0}}
.w-unten{margin-top:22px;min-height:200px}.w-wahl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.900fr);gap:12px clamp(24px,3.500vw,56px);align-items:start}.w-text h2{margin:0 0 8px}.w-text p{margin:0 0 8px;max-width:52ch;color:var(--mute);font-size:15px}.w-text .w-regel{color:var(--ink)}.w-warte{grid-template-columns:1fr;gap:6px}.w-warte p,.w-warte h2{margin:0}
.w-karten{display:grid;grid-template-columns:1fr 1fr;gap:16px;grid-row:1/3;grid-column:2}.w-karte.taste{grid-template-columns:118px minmax(0,1fr);align-items:stretch;justify-items:stretch;gap:16px;min-height:156px;font:inherit;line-height:1.35;text-align:left;overflow:clip;cursor:pointer}.w-karte .cover,.w-blind{width:100%;height:100%;min-height:0;aspect-ratio:auto;border-radius:9px 0 0 9px}.w-karte .cover{position:absolute;width:118px}.w-karte>span:last-child{grid-column:2}.w-blind{display:grid;place-items:center;background:#0c0b0c;font:900 84px/1 var(--display);color:var(--h3)}
.w-kt{display:flex;flex-direction:column;justify-content:center;gap:3px;padding:12px 14px 12px 0}.w-kt b{overflow-wrap:anywhere;font:800 clamp(26px,2.700vw,38px)/.95 var(--display);margin-bottom:5px}.w-kt strong{font-weight:600;color:var(--acc)}.w-kt small{color:#b5ada6;font-size:14px}.w-karte:disabled{cursor:default}
.w-raus{display:flex;gap:4px;margin-left:-12px}.w-ende{align-items:end}.w-ende .acts{justify-content:end}.w-ende .w-text h2{font-size:clamp(48px,6.500vw,96px)}
.w-mini{width:76px;height:64px;flex:none}
.w-info .w-sterne,.w-text .w-sterne{color:var(--acc)}
.w-felder{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:26px}.w-feld{position:relative;display:grid;grid-template-rows:auto 1fr;border-radius:var(--r1);overflow:hidden;background:#131214}.w-feld.hin{box-shadow:0 6px 0 var(--h3),0 16px 44px color-mix(in srgb,var(--h3),transparent 72%)}
.w-bild{position:relative;aspect-ratio:1/1.080;overflow:hidden}.w-bild::after{content:"";position:absolute;inset:40% 0 0;background:linear-gradient(transparent,#131214)}.w-bild .modbild{width:100%;height:100%;aspect-ratio:auto;border-radius:0;object-position:74% 50%;filter:brightness(.92);transition:transform .35s var(--ease),filter .2s}.b-zisch .w-bild .modbild{object-position:92% 50%}.hin .modbild{filter:brightness(1.25)}.zu .modbild{filter:brightness(.6)}@media(hover:hover){.w-feld:hover .modbild{transform:scale(1.04)}}.w-bild .f-glut{position:absolute;z-index:1;left:18px;right:18px;bottom:8px}.w-info{position:relative;z-index:1}.w-feld:not(.b-krakatau) .w-info{margin-top:6px}
.w-info{display:grid;gap:6px;align-content:start;justify-items:start;padding:0 18px 22px}.page .w-info h2{margin:0;font-size:clamp(40px,4.700vw,72px);line-height:.86}.w-info p{margin:0;color:#b5ada6;font-size:15px;line-height:1.4}.w-info .w-gebiet{color:var(--acc);font-weight:600}.w-info .acts{margin-top:auto;padding-top:12px}.w-info:has(.acts){grid-template-rows:auto auto 1fr}.w-feld:not(.b-krakatau) .w-info{display:flex;flex-direction:column;align-items:flex-start}
.w-feld.b-krakatau{grid-column:1/-1;display:flex;align-items:flex-end;min-height:clamp(420px,38vw,580px);isolation:isolate}.b-krakatau .w-bild{position:absolute;inset:0;aspect-ratio:auto;z-index:-1}.b-krakatau .w-bild .modbild{object-position:60% 50%}.b-krakatau .w-bild::after{inset:0;background:linear-gradient(90deg,#131214 8%,#13121499 38%,transparent 62%),linear-gradient(0deg,#131214,transparent 40%)}.b-krakatau .w-info{max-width:560px}.b-krakatau .w-info{gap:12px;padding:28px}.page .b-krakatau .w-info h2{font-size:clamp(64px,9vw,140px);line-height:.82}
.w-tor{display:flex;flex-wrap:wrap;gap:12px}.w-siegel{padding:8px 12px;border-radius:6px;color:#fff;font-weight:600;font-size:15px;background:linear-gradient(170deg,#353236,#1e1c1f);box-shadow:inset 0 1px 0 #ffffff2e,0 5px 0 var(--h4),0 6px 18px color-mix(in srgb,var(--h3),transparent 50%)}.w-siegel.leer{color:#b5ada6;font-weight:500;box-shadow:inset 0 1px 0 #ffffff1f,0 5px 0 #0d0c0d}.w-info .w-schloss{color:var(--ink)}
@media(max-width:1000px){.w-felder{grid-template-columns:repeat(2,minmax(0,1fr))}.w-wahl{grid-template-columns:minmax(0,1fr)}.w-karten{grid-column:1;grid-row:auto}.w-ende .acts{justify-content:start}}
@media(max-width:560px){.w-arena{height:clamp(270px,calc(100vh - 500px),360px)}.w-boss{top:20px;bottom:0}.w-herzen i{width:28px;height:26px}.w-karten{gap:12px}.w-karte.taste{grid-template-columns:minmax(0,1fr);gap:0;min-height:190px}.w-karte .cover{position:static;width:100%;height:96px;border-radius:9px 9px 0 0;object-position:50% 45%}.w-karte>span:last-child{grid-column:1}.w-blind{height:96px;border-radius:9px 9px 0 0;font-size:60px}.w-kt{padding:10px 12px 12px;justify-content:start}.w-kt b{font-size:25px}.w-felder{grid-template-columns:minmax(0,1fr)}.w-bild{aspect-ratio:1.35}.w-feld.b-krakatau{min-height:620px}.b-krakatau .w-bild{bottom:44%}.b-krakatau .w-bild::after{background:linear-gradient(0deg,#131214,transparent 50%)}.b-krakatau .w-info{padding:0 18px 22px}.w-unten{margin-top:18px}.w-marken{font-size:13px}}
`);
}
