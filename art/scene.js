/* Overheat – die Vulkaninsel. Alles gezeichnete Fläche, Licht kommt von links (Sonne), Schatten fällt nach rechts.
   CK.art.scene({mode:'home'}) große Insel mit vier anklickbaren Gebieten · scene({mode:'strip', zone}) flacher Szenen-Kopf.
   Farben kommen nur aus den Theme-Tokens (Klassen unter „Szene" in style.css). */
(() => {
  const CK = window.CK = window.CK || {}, A = CK.art = CK.art || {}, T = (d, e) => CK.T ? CK.T(d, e) : d;
  const still = () => document.documentElement.classList.contains('calm') || (CK.calm ? CK.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* ---------- Werkzeug ---------- */
  let seed = 1; const rs = s => { seed = s; }, r01 = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = (a, b) => a + r01() * (b - a), n1 = v => Math.round(v * 10) / 10, PI = Math.PI;
  const pt = p => n1(p[0]) + ' ' + n1(p[1]), line = ps => 'M' + ps.map(pt).join('L'), poly = ps => line(ps) + 'z';
  const smooth = (ps, close) => { let d = 'M' + pt(ps[0]); const n = ps.length, g = i => close ? ps[(i + n) % n] : ps[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < n - (close ? 0 : 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`; } return d + (close ? 'z' : ''); };
  const P = (c, d, x = '') => `<path class="${c}" d="${d}" ${x}/>`, G = (tr, s, x = '') => `<g transform="${tr}" ${x}>${s}</g>`;
  const circ = (c, x, y, r) => `<circle class="${c}" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}"/>`;
  // Papierschnitt-Kante zwischen zwei Punkten
  const jag = (a, b, n, amp) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, e = i && i < n ? 1 : 0; return [a[0] + (b[0] - a[0]) * k + e * R(-amp, amp), a[1] + (b[1] - a[1]) * k + e * R(-amp, amp)]; });

  /* ---------- Himmel ---------- */
  const sky = (w, h, s) => {
    let o = `<rect class="s0" width="${w}" height="${h}"/>`;
    [5.900, 4.500, 3.300, 2.350, 1.600].forEach((k, i) => { // handgeschnittene Ringe um die Sonne
      const r = s.r * k, ps = []; for (let a = 0; a < 26; a++) { const q = r * (1 + R(-.014, .014)); ps.push([s.x + Math.cos(a / 26 * 2 * PI) * q, s.y + Math.sin(a / 26 * 2 * PI) * q]); } o += P('s' + (i + 1), smooth(ps, true)); });
    return o + circ('sun', s.x, s.y, s.r) + `<g class="krat">${[[-.35, -.2, .22], [.25, .3, .28], [.3, -.42, .13], [-.3, .5, .12]].map(([a, b, q]) => circ('mk', s.x + a * s.r, s.y + b * s.r, q * s.r)).join('')}</g>`;
  };
  const stars = (w, h, n) => { let o = ''; for (let i = 0; i < n; i++) { const x = R(0, w), y = R(0, h), r = R(1.500, 4); o += `<path d="M${pt([x, y - r * 1.700])}L${pt([x + r * .45, y - r * .45])} ${pt([x + r * 1.700, y])} ${pt([x + r * .45, y + r * .45])} ${pt([x, y + r * 1.700])} ${pt([x - r * .45, y + r * .45])} ${pt([x - r * 1.700, y])} ${pt([x - r * .45, y - r * .45])}z"/>`; } return `<g class="stars">${o}</g>`; };
  // Wolke wie geschnittenes Papier: gestaffelte Balken mit runden Enden, unten eine helle Bahn
  const cloud = (x, y, w, c1, c2) => {
    const H = Math.max(11, w * .062), bar = (c, a, b, l, h) => `<rect class="${c}" x="${n1(a)}" y="${n1(b)}" width="${n1(l)}" height="${n1(h)}" rx="${n1(h / 2)}"/>`;
    return bar(c1, x + w * R(.3, .38), y - H * 1.7, w * R(.2, .28), H * 1.2) + bar(c1, x + w * R(.14, .2), y - H * .85, w * R(.5, .6), H * 1.25) + bar(c1, x, y, w * .86, H) + bar(c2, x + w * R(.1, .16), y + H * .62, w * .84, H * .62) + bar(c1, x + w * .42, y + H * 1.5, w * .3, H * .5);
  };
  const birds = (x, y, k) => [[0, 0, 1], [46, -22, .8], [88, 6, .7], [120, -34, .55]].map(([a, b, s]) => P('r1', `M${n1(x + a * k)} ${n1(y + b * k)}c${n1(-7 * s * k)} ${n1(-11 * s * k)} ${n1(-17 * s * k)} ${n1(-12 * s * k)} ${n1(-25 * s * k)} ${n1(-8 * s * k)}c${n1(9 * s * k)} 0 ${n1(17 * s * k)} ${n1(5 * s * k)} ${n1(25 * s * k)} ${n1(17 * s * k)}c${n1(5 * s * k)} ${n1(-13 * s * k)} ${n1(13 * s * k)} ${n1(-19 * s * k)} ${n1(23 * s * k)} ${n1(-21 * s * k)}c${n1(-9 * s * k)} ${n1(-3 * s * k)} ${n1(-18 * s * k)} ${n1(1 * s * k)} ${n1(-23 * s * k)} ${n1(12 * s * k)}z`)).join('');

  /* ---------- Meer ---------- */
  const lens = (c, x, y, w, h) => P(c, `M${pt([x - w / 2, y])}Q${pt([x, y - h])} ${pt([x + w / 2, y])}Q${pt([x, y + h])} ${pt([x - w / 2, y])}z`);
  const sea = (w, y0, y1, s) => {
    const wave = (c, y, a, st) => { const ps = []; for (let x = -40, i = 0; x <= w + 60; x += st, i++) ps.push([x, y + (i % 2 ? a : -a)]); return P(c, smooth(ps) + `L${w + 60} ${y1}L-40 ${y1}z`); };
    let o = P('w1', `M0 ${y0}H${w}V${y1}H0z`) + wave('w2', y0 + (y1 - y0) * .16, 3, 60) + wave('w3', y0 + (y1 - y0) * .42, 5, 95);
    for (let i = 0; i < 11; i++) { const k = i / 10, y = y0 + 6 + (y1 - y0) * .8 * k * (0.4 + k * .6); o += lens(i % 3 ? 'gl' : 'sun', s.x + R(-12, 12) * (1 + k * 2), y, s.r * (1.900 - k * .5) * R(.6, 1.100), 2.500 + k * 4.500); }
    return o;
  };

  /* ---------- Vulkan ---------- */
  const geo = v => { const X = (u, h) => v.cx + u * (v.rt + ((u < 0 ? v.wl : v.wr) - v.rt) * Math.pow(Math.max(0, h), 1.500)), Y = h => v.top + (v.base - v.top) * h; return { X, Y, p: (u, h) => [X(u, h), Y(h)] }; };
  const streak = (g, u0, h0, h1, w, du = 0, amp = .012) => { const n = 9, L = [], K = []; for (let i = 0; i <= n; i++) { const k = i / n, h = h0 + (h1 - h0) * k, m = u0 + du * k + R(-amp, amp), q = w * Math.pow(Math.sin(PI * Math.min(1, k * .86 + .06)), .8) * R(.65, 1.250); L.push(g.p(m - q, h)); K.unshift(g.p(m + q, h)); } return poly([...L, ...K]); };
  const river = (g, v) => { // Mittellinie der Lava: vom Kraterrand bis zur Lagune
    const c = v.lava.map(([u, h]) => g.p(u, h)); return { mid: smooth(c), band: k => { const L = [], K = [], n = 26; for (let i = 0; i <= n; i++) { const f = i / n * (c.length - 1), a = Math.min(c.length - 2, Math.floor(f)), q = f - a, p = [c[a][0] + (c[a + 1][0] - c[a][0]) * q, c[a][1] + (c[a + 1][1] - c[a][1]) * q], w = v.lw * k * (.55 + i / n * .75) * R(.78, 1.200); L.push([p[0] - w, p[1] + R(-3, 3)]); K.unshift([p[0] + w * .92, p[1] + R(-3, 3)]); } return smooth([...L, ...K], true); } };
  };
  const volcano = (v, id, insel) => {
    const g = geo(v), n = 15, l = [], r = [];
    for (let i = 0; i <= n; i++) { const h = i / n, j = i && i < n ? 1 : 0; l.push([g.X(-1, h) + j * R(-9, 9) * (v.s || 1), g.Y(h) + j * R(-4, 4)]); r.push([g.X(1, h) + j * R(-9, 9) * (v.s || 1), g.Y(h) + j * R(-4, 4)]); }
    const lip = [[-1, 0], [-.72, -.018], [-.5, .012], [-.2, .024], [.12, .016], [.4, .03], [.66, .004], [.84, -.012], [1, .004]].map(([u, h]) => g.p(u, h));
    const body = poly([...[...l].reverse(), ...lip.slice(1, -1), ...r]), cid = 'vc' + id, S = v.s || 1;
    let o = `<defs><clipPath id="${cid}"><path d="${body}"/></clipPath><mask id="vm${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1100"><path class="fluss" d="${river(g, v).mid}" pathLength="100" fill="none" stroke="#fff" stroke-width="${v.lw * 5}" stroke-linecap="round" stroke-dasharray="0 200"/></mask></defs>`;
    // Kraterinneres hinter der vorderen Lippe
    const ry = v.rt * .2; o += P('r0', `M${pt(lip[0])}Q${pt([v.cx, v.top - ry * 1.900])} ${pt(lip[8])}L${pt([lip[8][0], v.top + 26])}H${n1(lip[0][0])}z`) + `<ellipse class="l1" cx="${v.cx}" cy="${n1(v.top + ry * .35)}" rx="${n1(v.rt * .8)}" ry="${n1(ry)}"/><ellipse class="l2" cx="${v.cx - 4}" cy="${n1(v.top + ry * .55)}" rx="${n1(v.rt * .6)}" ry="${n1(ry * .7)}"/>`;
    o += P('r3', body) + `<g clip-path="url(#${cid})">`;
    // Schattenseite
    const sh = [], N = 16; for (let i = 0; i <= N; i++) { const h = i / N; sh.push([g.X(.1 + .16 * Math.sin(h * 7) * (1 - h * .5), h) + R(-10, 10) * S, g.Y(h)]); }
    o += P('r1', poly([[g.X(.22, -.05), g.Y(-.05)], ...sh, [g.X(1.200, 1), g.Y(1)], [g.X(1.300, -.05), g.Y(-.05)]]));
    // Lichtseite: warme Grate, dunkle Rinnen
    for (const [u, a, b, w, d] of [[-.93, .02, .9, .11, .06], [-.66, .1, 1, .055, -.05], [-.42, .02, .55, .05, .02]]) o += P('r4', streak(g, u, a, b, w, d));
    for (const [u, a, b, w, d] of [[-.95, .06, .6, .045, .02], [-.62, .3, .82, .022, -.03], [-.4, .08, .36, .018, 0]]) o += P('r5', streak(g, u, a, b, w, d));
    for (const [u, a, b, w, d] of [[-.76, .03, .95, .04, -.02], [-.54, .14, 1, .05, 0], [-.3, .05, .7, .035, -.06], [-.12, .3, 1, .06, -.1], [.05, .02, .5, .04, -.02]]) o += P('r2', streak(g, u, a, b, w, d));
    // Schattenseite: tiefe Rinnen und schwaches Gegenlicht
    for (const [u, a, b, w, d] of [[.3, .05, .9, .05, .08], [.55, .12, 1, .06, .04], [.78, .04, .8, .05, .06]]) o += P('r0', streak(g, u, a, b, w, d));
    for (const [u, a, b, w, d] of [[.42, .02, .62, .024, .05], [.68, .2, .9, .03, .03], [.93, .02, .75, .03, .02], [.2, .4, 1, .03, .08]]) o += P('r2', streak(g, u, a, b, w, d));
    o += `<path fill="url(#ht)" d="${streak(g, .16, .02, 1, .13, .02)}"/><path fill="url(#ht)" d="${streak(g, -.82, .35, 1, .12, 0)}"/>`;
    // Nebenarme und trockenes Flussbett
    const q = river(g, v); rs(77); o += P('r0', q.band(1.350)); rs(77); const b1 = q.band(1); rs(77); const b2 = q.band(.62); rs(78); const b3 = q.band(.22);
    o += `<g class="lava" mask="url(#vm${id})">${P('l1', b1) + P('l2', b2) + P('l3', b3)}</g>`;
    // Überlauf am Rand, immer glühend
    const D = (u, len, w) => { const [x, y] = g.p(u, .012); return `M${n1(x - w)} ${n1(y - 12)}h${n1(2 * w)}c0 ${n1(len * .5)} ${n1(-w * .5)} ${n1(len * .6)} ${n1(-w * .5)} ${n1(len * .85)}a${n1(w * .55)} ${n1(w * .55)} 0 0 1 ${n1(-w * 1.100)} 0c0 ${n1(-len * .4)} ${n1(-w * .4)} ${n1(-len * .5)} ${n1(-w * .4)} ${n1(-len * .85)}z`; };
    for (const [u, len, w] of [[-.72, 62, 9], [-.46, 34, 8], [.28, 92, 10], [.52, 44, 8], [.76, 70, 7], [.02, 48, 10]]) o += P('l1', D(u, len * S, w * S)) + P('l2', D(u, len * .68 * S, w * .5 * S));
    o += '</g>';
    // heiße Lippe
    const up = lip.map(([x, y]) => [x, y - 5 * S]); o += P('l2', poly([...up, ...lip.map(([x, y], i) => [x, y + (i % 2 ? 9 : 4) * S]).reverse()]));
    // Trefferflächen. Auf der Insel führt der Berg zum Klickkrater, nur Krater und Lavastrom brechen aus; im Szenen-Kopf bricht der ganze Berg aus.
    const X = (u, h) => [g.X(u, h), g.Y(h)], AN = 'data-vulkan data-volcano';
    if (!insel) return o + `<path class="treff" ${AN} d="${body}"/>`;
    return o + `<path class="treff" d="${body}"/><g ${AN}><path class="treff" d="${poly([X(-1, -.04), X(1, -.04), X(1, .1), X(-1, .1)])}"/><path class="treff strom fluss" d="${river(g, v).mid}" pathLength="100" stroke-width="${v.lw * 2.4}" stroke-linecap="round" stroke-dasharray="0 200"/></g>`;
  };
  // Rauchfahne aus Kugeln: erst Lichtkante, dann Körper, dann Schatten
  const plume = (x, y, k, dir = 1) => { const c = []; let X = x, Y = y; for (let i = 0; i < 13; i++) { const f = i / 12, r = (17 + f * 62) * k; c.push([X, Y, r]); if (i > 1) c.push([X + R(-.7, .5) * r, Y - R(.3, .8) * r, r * R(.55, .85)]); X += dir * (6 + f * 58) * k; Y -= (30 - f * 25) * k; } const a = (cl, dx, dy, m) => c.map(([p, q, r]) => circ(cl, p + dx * k, q + dy * k, r * m)).join(''); return a('p1', 0, 0, 1) + a('p2', 8, 8, .95) + c.filter((_, i) => i % 2 === 0).map(([p, q, r]) => circ('p3', p + r * .28, q + r * .34, r * .62)).join(''); };

  /* ---------- Pflanzen ---------- */
  const frond = (x, y, ang, len, c, sag = .55, both = false, wid = .3, n = 11) => {
    const p = t => [x + Math.cos(ang) * len * t, y + Math.sin(ang) * len * t + sag * len * t * t], up = [], lo = [], sd = Math.cos(ang) < 0 ? -1 : 1;
    for (let i = 0; i <= n; i++) { const t = i / n, a = p(t), b = p(Math.min(1, t + .03)), z = p(Math.max(0, t - .03)), dx = b[0] - z[0], dy = b[1] - z[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * sd, ny = dx / m * sd, w = len * wid * Math.pow(Math.sin(PI * (t * .88 + .1)), .7);
      if (both) { up.push([a[0] - nx * w * .16, a[1] - ny * w * .16]); if (i < n) { const e = p(Math.min(1, t + .16)); up.push([e[0] - nx * w, e[1] - ny * w]); } } else up.push([a[0] - nx * len * .018, a[1] - ny * len * .018]);
      lo.unshift([a[0] + nx * w * .16, a[1] + ny * w * .16]); if (i < n) { const e = p(Math.min(1, t + .15)); lo.unshift([e[0] + nx * w * R(.8, 1.100), e[1] + ny * w + R(0, len * .02)]); } }
    return P(c, poly([...up, ...lo]));
  };
  const palm = (x, y, h, lean, k = 1, cs = ['g1', 'g2', 'g3', 'g4'], tr = ['b1', 'b2']) => {
    const q = t => [x + lean * t * t, y - h * t], L = [], K = [], M = []; for (let i = 0; i <= 12; i++) { const t = i / 12, [a, b] = q(t), w = (9 - t * 4) * k; const o = i % 2 ? 1.600 * k : 0; L.push([a - w - o, b]); K.unshift([a + w + o, b]); M.push([a - w * .1, b]); }
    const [tx, ty] = q(1), F = (a, l, c, s, w) => frond(tx, ty, a * PI / 180, l * k, c, s, false, w);
    return P(tr[0], poly([...L, ...K])) + P(tr[1], poly([...L, ...M.reverse()]))
      + F(-35, 104, cs[0], .62, .28) + F(-150, 100, cs[0], .62, .28) + F(-88, 74, cs[1], .3, .3) + F(4, 104, cs[0], .62, .3) + F(30, 74, cs[0], .5, .32) + F(176, 104, cs[1], .55, .3) + F(-12, 112, cs[1], .55, .24) + F(-62, 98, cs[1], .66, .26) + F(152, 72, cs[1], .5, .3) + F(-168, 112, cs[2], .5, .24) + F(-122, 104, cs[2], .56, .26) + F(-140, 82, cs[3], .5, .2)
      + circ(tr[0], tx + 6 * k, ty + 9 * k, 7 * k) + circ(tr[1], tx - 6 * k, ty + 10 * k, 7 * k);
  };
  // Baumkronen entlang einer Kurve: Schatten, Körper, Licht
  const canopy = (ps, r, cs, bottom, dens = 1) => {
    const c = [], n = Math.max(3, Math.round(Math.hypot(ps[0][0] - ps[ps.length - 1][0], ps[0][1] - ps[ps.length - 1][1]) / (r * .95) * dens));
    for (let i = 0; i <= n; i++) { const f = i / n * (ps.length - 1), a = Math.min(ps.length - 2, Math.floor(f)), q = f - a; c.push([ps[a][0] + (ps[a + 1][0] - ps[a][0]) * q + R(-.2, .2) * r, ps[a][1] + (ps[a + 1][1] - ps[a][1]) * q + R(-.3, .3) * r, r * R(.72, 1.250)]); }
    const tuft = (x, y, s, cl) => { const m = 9, z = []; for (let i = 0; i < m; i++) { const a = i / m * 2 * PI + R(-.15, .15); z.push([x + Math.cos(a) * s * R(.85, 1.120), y + Math.sin(a) * s * .82 * R(.88, 1.100)]); } let d = 'M' + pt(z[0]); for (let i = 1; i <= m; i++) { const e = z[i % m], v = z[i - 1], k = Math.hypot(e[0] - v[0], e[1] - v[1]) * .56; d += `A${n1(k)} ${n1(k)} 0 0 1 ${pt(e)}`; } return P(cl, d + 'z'); };
    const sichel = (x, y, s, cl) => { const m = 5, z = []; for (let i = 0; i <= m; i++) { const a = (168 + i * (R(116, 126) / m)) * PI / 180; z.push([x + Math.cos(a) * s * .98, y + Math.sin(a) * s * .84]); } let d = 'M' + pt(z[0]); for (let i = 1; i <= m; i++) { const e = z[i], v = z[i - 1], k = Math.hypot(e[0] - v[0], e[1] - v[1]) * .54; d += `A${n1(k)} ${n1(k)} 0 0 1 ${pt(e)}`; } return P(cl, d + `Q${pt([x - s * .34, y - s * .36])} ${pt(z[0])}z`); };
    for (const e of [0, n]) { const [x, y] = c[e], m = e ? -1 : 1; for (let q = y + r * .8, i = 1; q < bottom - r * .3; q += r * .8, i++) c.push([x + m * r * (.1 + .16 * i), q, r * R(.75, .95)]); }
    return P(cs[0], poly([[c[0][0] + r * .4, bottom], ...c.slice(0, n + 1).map(a => [a[0], a[1]]), [c[n][0] - r * .4, bottom]])) + c.map(([x, y, s]) => tuft(x, y, s, cs[0])).join('') + c.slice(0, n + 1).map(([x, y, s]) => tuft(x - s * .16, y - s * .12, s * .74, cs[1])).join('') + c.slice(0, n + 1).map(([x, y, s], i) => i % 5 === 3 ? '' : sichel(x - s * .16, y - s * .12, s * .74, cs[2])).join('');
  };
  const banana = (x, y, ang, len, c, c2, w = .24) => { const p = t => [x + Math.cos(ang) * len * t, y + Math.sin(ang) * len * t + .28 * len * t * t], up = [], lo = [], m = []; for (let i = 0; i <= 18; i++) { const t = i / 18, a = p(t), b = p(t + .02), dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy), nx = -dy / q, ny = dx / q, k = len * w * Math.pow(Math.sin(PI * Math.min(1, t * .95 + .03)), .62) * (i % 5 === 4 ? .5 : 1) * R(.94, 1.050); up.push([a[0] + nx * k, a[1] + ny * k]); lo.unshift([a[0] - nx * k, a[1] - ny * k]); m.push(a); } return P(c, poly([...up, ...lo])) + P(c2, poly([...m, ...up.map((u, i) => [m[i][0] + (u[0] - m[i][0]) * .86, m[i][1] + (u[1] - m[i][1]) * .86]).reverse()])); };

  /* ---------- Gebiete ---------- */
  // Stufentempel mit Steingesicht, Licht von links
  const temple = (x, y, k) => {
    let o = ''; const S = [[250, 44], [206, 40], [162, 38], [120, 34]]; let Y = 0;
    S.forEach(([w, h], i) => { const d = 26 - i * 3, a = -w / 2, b = w / 2; o += P('m1', `M${b} ${Y}l${d} -9V${Y - h - 7}L${b} ${Y - h}z`) + P('m3', `M${a} ${Y}V${Y - h}H${b}V${Y}z`) + P('m4', `M${a} ${Y}V${Y - h}h${n1(w * .16)}l-6 ${h}z`) + P('m5', `M${a - 5} ${Y - h}h${w + 10}l${d - 4} -8H${a + 12}z`) + P('m2', `M${a - 5} ${Y - h}h${w + 10}v7H${a - 5}z`); for (let j = 0; j < 7 - i; j++) { const q = a + 22 + j * (w - 44) / (6 - i) - 9; if (Math.abs(q + 9) > 30) o += P('m2', `M${n1(q)} ${Y - h + 15}h17v${h - 24}h-17z`); } Y -= h + 8; });
    o += P('m1', `M-29 0L-20 ${Y + 8}h40L29 0z`) + P('m5', `M-25 0L-17 ${Y + 8}h34L25 0z`); for (let i = 1; i < 15; i++) o += P('m2', `M${n1(-25 + i * .55)} ${n1(Y * i / 15)}h${n1(50 - i * 1.100)}v3.500h${n1(-50 + i * 1.100)}z`);
    // Schrein mit Gesicht
    o += P('m1', `M46 ${Y}l16 -8v-62l-16 8z`) + P('m3', `M-46 ${Y}v-62h92v62z`) + P('m4', `M-46 ${Y}v-62h20l-5 62z`) + P('m0', `M-15 ${Y}v-30a15 15 0 0 1 30 0v30z`) + P('l2', `M-8 ${Y}v-26a8 8 0 0 1 16 0v26z`) + P('m5', `M-56 ${Y - 62}h112l14 -9H-42z`) + P('m2', `M-56 ${Y - 62}h112v9H-56z`);
    const z = Y - 71; o += P('m1', `M34 ${z}l12 -7 -5 -54 -13 -6z`) + P('m3', `M-38 ${z}l6 -56 9 -12h46l9 12 6 56z`) + P('m4', `M-38 ${z}l6 -56 9 -12h10l-6 68z`) + P('m0', `M-24 ${z - 44}h17v9h-17zM8 ${z - 44}h17v9H8zM-15 ${z - 18}h31v8h-31z`) + P('l2', `M-18 ${z - 43}h7v7h-7zM13 ${z - 43}h7v7h-7z`) + P('m2', `M-4 ${z - 40}h9l3 16H-8z`)
      + [-26, -13, 0, 13, 26].map((a, i) => P(i % 2 ? 'k1' : 'l2', `M${a - 5} ${z - 66}q${a * .3 - 6} -20 ${a * .5 + 5} -${34 - Math.abs(a) * .5}q${6 - a * .2} 18 ${5 - a * .5} ${34 - Math.abs(a) * .5}z`)).join('');
    // Ranken
    o += [[-104, -52, 26], [-84, -52, 15], [72, -99, 30], [88, -99, 16], [-60, -145, 20], [40, -186, 18]].map(([a, b, l]) => P('g2', `M${a} ${b}h11q-2 ${l * .6} -4 ${l}q-7 -${l * .4} -7 -${l}z`) + circ('g3', a + 2, b, 8) + circ('g2', a + 11, b + 1, 7)).join('');
    return G(`translate(${x} ${y}) scale(${k})`, o);
  };
  // Tastenkappe im Sand: Sockel, beleuchtete linke Flanke, Schulter, Mulde
  const cap = (x, y, a, rot, ch, c, k = 1) => {
    const M = `rotate(${rot}) skewX(-8)`, H = a * .52 * k, w = a * .74, q = a / 2; let st = '';
    const bk = (cl, e, X = 0) => `<rect class="${cl}" x="${n1(-q - e + X)}" y="${n1(-q - e)}" width="${n1(a + 2 * e)}" height="${n1(a + 2 * e)}" rx="${n1(a * .2)}"/>`;
    for (let i = 0; i <= 14; i++) st += G(`translate(0 ${n1(H * (1 - i / 14))}) scale(1 .62) ${M}`, bk(c + 'd', 3.5 * (1 - i / 14)));
    return G(`translate(${x} ${y})`, `<ellipse class="sn3" cx="${n1(a * .42)}" cy="${n1(H + a * .16)}" rx="${n1(a * .92)}" ry="${n1(a * .27)}"/>` + st + G(`scale(1 .62) ${M}`, bk(c, 0) + `<rect class="${c}l" x="${n1(-w / 2)}" y="${n1(-w / 2 - a * .06)}" width="${n1(w)}" height="${n1(w)}" rx="${n1(a * .16)}"/><text class="${c}t" text-anchor="middle" y="${n1(a * .15)}" font-size="${n1(a * .56)}">${ch}</text>`) + P('sn1', `M${n1(-a * .8)} ${n1(H + a * .42)}q${n1(a * .24)} ${n1(-a * .2)} ${n1(a * .52)} ${n1(-a * .06)}t${n1(a * .58)} ${n1(-a * .04)}t${n1(a * .5)} ${n1(a * .1)}z`));
  };
  const boat = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, lens('w0', 6, 16, 150, 7) + P('r1', 'M-62 0q58 22 118 -4q-8 22 -34 24h-54q-24 -2 -30 -20z') + P('l1', 'M-62 0q58 22 118 -4l-2 6q-58 22 -112 5z') + P('r1', 'M-6 6L4 -98l5 1L2 8z') + P('sn1', 'M4 -98Q-52 -50 -46 -10Q-18 -16 -5 -8z') + P('sun', 'M6 -92Q46 -56 40 -14Q20 -20 1 -10z') + P('l1', 'M-41 -42Q-22 -42 0 -48l-2 18Q-26 -30 -45 -22zM5 -52Q24 -50 37 -48l3 14Q22 -40 3 -36z'));
  const toucan = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, P('b1', 'M-120 34q110 -16 250 2v13q-130 -14 -250 -2z') + P('r0', 'M20 22L46 96L64 90L50 10z') + P('r1', 'M-22 -58c-24 4 -30 30 -24 56c6 24 24 38 46 34c30 -4 56 -30 48 -62c-6 -26 -40 -34 -70 -28z') + P('k2', 'M-40 -44c-12 14 -8 40 6 50c12 6 24 -2 24 -20c0 -20 -14 -36 -30 -30z') + P('r1', 'M-46 -54c4 -22 36 -28 48 -8c8 16 0 30 -18 32c-20 2 -34 -8 -30 -24z') + P('l2', 'M-40 -66c-30 -14 -76 2 -84 38c26 -12 54 -12 80 -4c6 -10 8 -22 4 -34z') + P('l1', 'M-124 -28c26 -12 54 -12 80 -4c0 0 0 2 -2 4c-22 6 -46 0 -78 0z') + P('r0', 'M-124 -28c4 -14 12 -24 22 -30c-2 10 -4 18 -4 24z') + circ('k1', -22, -58, 10) + circ('k2', -23, -58, 6.500) + circ('r0', -24, -58, 3.600) + P('r0', 'M-8 28l-4 14h5l5 -13zM8 26l0 14h5l1 -14z'));
  const eyes = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, P('l2', 'M-26 0q10 -13 22 0q-11 11 -22 0zM6 0q12 -13 22 0q-11 11 -22 0z') + P('r0', 'M-16 -6h4v11h-4zM15 -6h4v11h-4z'));
  const fern = (x, y, k, c1, c2) => [[-160, 90], [-132, 112], [-104, 116], [-74, 112], [-44, 104], [-18, 84]].map(([a, l], i) => frond(x, y, a * PI / 180, l * k, i % 2 ? c2 : c1, .4, true, .16, 9)).join('');
  const rock = (x, y, w, h) => { const t = [[x - w / 2, y], [x - w * .42, y - h * .5], [x - w * .2, y - h * .95], [x + w * .1, y - h], [x + w * .34, y - h * .6], [x + w / 2, y]]; return P('r1', poly(t)) + P('r3', poly([t[0], t[1], t[2], [x + w * .02, y - h * .92], [x - w * .08, y - h * .4], [x - w * .16, y]])) + P('r4', poly([t[1], t[2], [x - w * .1, y - h * .9], [x - w * .24, y - h * .42]])); };
  const defs = `<defs><pattern id="ht" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle class="r1" cx="5.500" cy="5.500" r="3"/></pattern></defs>`;

  /* ---------- Bildaufbau groß ---------- */
  const LAY = {
    wide: { w: 1600, h: 800, sun: { x: 322, y: 424, r: 118 }, hor: 440, v: { cx: 1062, top: 206, base: 640, rt: 84, wl: 600, wr: 640, lw: 17, lava: [[-.24, 0], [-.3, .16], [-.2, .32], [-.27, .5], [-.16, .68], [-.13, .86], [-.02, 1.030]] },
      pin: { click: [1062, 192], mind: [738, 238], reflex: [1392, 372], type: [536, 604] },
      gest: { tag: { x: 262, y: 300, r: 70 }, nacht: { x: 262, y: 306, r: 60 }, morgen: { x: 300, y: 408, r: 88 } }, tier: { boot: [934, 712, .82], tukan: [1476, 662, .92], augen: [1302, 650, 1.05], tor: [738, 330] } },
    tall: { w: 750, h: 1000, sun: { x: 176, y: 400, r: 92 }, hor: 560, v: { cx: 470, top: 372, base: 800, rt: 62, wl: 380, wr: 400, lw: 16, s: .9, lava: [[-.24, 0], [-.32, .15], [-.18, .32], [-.28, .5], [-.12, .68], [-.1, .86], [.02, 1.030]] },
      pin: { click: [470, 352], mind: [176, 470], reflex: [556, 640], type: [236, 806] },
      gest: { tag: { x: 150, y: 150, r: 56 }, nacht: { x: 150, y: 150, r: 50 }, morgen: { x: 176, y: 440, r: 78 } }, tier: { boot: [410, 892, .66], tukan: [668, 906, .62], augen: [614, 806, .95], tor: [188, 520] } }
  };
  const zeit = () => (CK.zeit && CK.zeit.phase) || 'abend';
  const wide = L => {
    const { w, h, sun, hor, v } = L, id = 'a'; rs(5);
    const l0 = defs + sky(w, h, sun) + stars(w, hor - 60, 70); const wo = cloud(620, 96, 250, 's2', 's3') + cloud(1230, 168, 330, 's1', 's2') + cloud(1420, 82, 260, 's1', 's2') + cloud(210, 392, 330, 's4', 's5') + cloud(-70, 350, 210, 's3', 's4') + cloud(560, 372, 190, 's3', 's4');
    const l1 = P('r6', poly([...jag([-60, hor + 2], [40, hor - 58], 4, 5), ...jag([62, hor - 60], [178, hor + 2], 5, 5)])) + P('r7', poly([...jag([20, hor - 44], [40, hor - 58], 2, 1), ...jag([62, hor - 60], [84, hor + 2], 3, 4)])) + sea(w, hor, h, sun);
    const l2 = `<a href="#click-crater" class="zone" data-z="click" tabindex="-1" aria-hidden="true">${volcano(v, id, 1)}</a>`;
    // Mittelgrund: Vorberge, Tempelhügel, Dschungel, Strand, Lagune
    rs(21); let m = canopy([[330, 606], [430, 574], [560, 556], [760, 560], [960, 600]], 30, ['g0', 'g1', 'g2'], 650) + canopy([[1020, 588], [1120, 540], [1230, 470], [1380, 418], [1500, 372], [1640, 350]], 40, ['g0', 'g1', 'g2'], 700);
    const hill = poly([...jag([286, 640], [352, 520], 5, 6), ...jag([372, 506], [600, 502], 6, 3), ...jag([622, 516], [716, 640], 5, 7)]);
    let te = P('r3', hill) + P('r1', poly([[540, 503], [600, 502], [622, 516], ...jag([640, 540], [716, 640], 4, 5), [560, 640], [584, 566]])) + P('r4', poly([[352, 520], [372, 506], [430, 504], [392, 566], [366, 640], [300, 640]]));
    const tem = temple(486, 508, .8);
    rs(31); te += `<a href="#mind-temple" class="zone" data-z="mind" tabindex="-1" aria-hidden="true">${tem}</a>` + canopy([[330, 548], [400, 536], [452, 548]], 17, ['g1', 'g2', 'g3'], 585) + canopy([[586, 546], [650, 566], [720, 590]], 20, ['g1', 'g2', 'g3'], 620) + palm(352, 552, 92, -26, .62) + palm(640, 566, 104, 30, .62);
    m += G('translate(252 0)', te);
    // Dschungel
    rs(9); m += `<a href="#reflex-jungle" class="zone" data-z="reflex" tabindex="-1" aria-hidden="true">${palm(1246, 520, 150, -36, .9) + palm(1492, 470, 170, 30, 1) + canopy([[1080, 612], [1190, 566], [1320, 500], [1450, 470], [1640, 440]], 48, ['g0', 'g2', 'g3'], 720) + palm(1376, 560, 190, -30, 1.050) + canopy([[1000, 650], [1130, 632], [1260, 596], [1400, 566], [1640, 540]], 44, ['g0', 'g2', 'g4'], 760) + P('g00', 'M1236 700q-10 -84 52 -96q74 -10 88 52l10 60z') + fern(1236, 706, .8, 'g1', 'g3') + fern(1396, 712, .85, 'g2', 'g4')}</a>`;
    // Lagune
    rs(4); const lag = [[-60, 640], [60, 632], [210, 640], [420, 668], [640, 672], [840, 640], [1010, 640], [1180, 676], [1400, 712], [1680, 704]];
    m += P('w0', smooth(lag.map(([a, b]) => [a, b - 8])) + 'L1680 840L-60 840z') + P('wl', smooth(lag) + 'L1680 840L-60 840z');
    // Strand
    const sand = [[96, 654], [220, 622], [420, 604], [620, 606], [800, 612], [910, 626], [980, 640], [900, 654], [780, 668], [640, 692], [440, 698], [240, 684]];
    const beach = P('wf', smooth(sand.map(([a, b], i) => i > 6 || !i ? [a + (i ? 0 : -26), b + 15] : [a, b]), true)) + P('sn1', smooth(sand, true)) + P('sn2', smooth([[620, 606], [800, 612], [910, 626], [980, 640], [900, 654], [800, 660], [820, 640], [740, 626]], true)) + P('sn0', smooth([[130, 652], [260, 630], [420, 616], [560, 622], [430, 636], [280, 652]], true));
    m += `<a href="#type-shore" class="zone" data-z="type" tabindex="-1" aria-hidden="true"><g transform="translate(0 -16)">${beach + palm(208, 646, 176, -62, 1.12, ['g1', 'g2', 'g3', 'g4']) + palm(252, 652, 124, 40, .86) + cap(352, 628, 60, -14, 'C', 'k1') + cap(446, 648, 60, 10, 'L', 'kt') + cap(612, 640, 60, -9, 'I', 'k1') + cap(712, 622, 56, 15, 'C', 'kr') + cap(806, 630, 50, -12, 'K', 'k1')}</g></a>`;
    // Lava trifft Wasser, Riff, Glanz
    for (const [x, y, a, c] of [[150, 742, 260, 'w3'], [470, 734, 210, 'wf'], [760, 706, 180, 'wf'], [980, 726, 280, 'w3'], [1180, 744, 200, 'wf'], [620, 766, 330, 'w3'], [300, 716, 120, 'wf'], [880, 762, 150, 'wf']]) m += lens(c, x, y, a, c === 'wf' ? 3.500 : 9);
    m += rock(1062, 690, 92, 44) + rock(1124, 700, 60, 26);
    // Vordergrund: dunkler Rahmen
    rs(12); const f = G('translate(0 0)', [[-140, 330], [-112, 300], [-84, 280], [-58, 300], [-34, 330], [-12, 280]].map(([a, l], i) => banana(-16, 832, a * PI / 180, l * .84, 'f1', i % 2 ? 'f2' : 'f1', .17)).join('') + fern(214, 826, 1.300, 'f1', 'f2')) + [[-168, 300], [-146, 330], [-120, 320], [-96, 330], [-70, 300]].map(([a, l], i) => banana(1624, 836, a * PI / 180, l * .92, 'f1', i % 2 ? 'f1' : 'f2', .17)).join('') + fern(1368, 826, 1.350, 'f1', 'f2');
    return [l0, wo, l1, l2, m, f];
  };
  const tall = L => {
    const { w, h, sun, hor, v } = L; rs(5);
    const l0 = defs + sky(w, h, sun) + stars(w, hor - 60, 44); const wo = cloud(560, 250, 250, 's1', 's2') + cloud(-50, 318, 210, 's3', 's4') + cloud(90, 440, 220, 's5', 'sun') + cloud(470, 60, 230, 's1', 's2');
    const l1 = P('r6', poly([...jag([-60, hor + 2], [10, hor - 46], 4, 4), ...jag([26, hor - 48], [110, hor + 2], 5, 4)])) + sea(w, hor, h, sun);
    const l2 = `<a href="#click-crater" class="zone" data-z="click" tabindex="-1" aria-hidden="true">${volcano(v, 'b', 1)}</a>`;
    rs(22); let m = canopy([[70, 700], [150, 660], [260, 660], [380, 706]], 30, ['g0', 'g1', 'g2'], 790) + canopy([[470, 716], [560, 650], [660, 580], [790, 520]], 36, ['g0', 'g1', 'g2'], 830);
    m += P('r3', poly([...jag([30, 780], [74, 664], 5, 5), ...jag([88, 652], [292, 650], 6, 3), ...jag([306, 662], [370, 780], 5, 6)])) + P('r1', poly([[236, 651], [292, 650], [306, 662], ...jag([320, 690], [370, 780], 4, 4), [246, 780], [266, 712]])) + P('r4', poly([[74, 664], [88, 652], [140, 651], [108, 712], [92, 780], [30, 780]]));
    m += `<a href="#mind-temple" class="zone" data-z="mind" tabindex="-1" aria-hidden="true">${temple(188, 656, .62)}</a>` + canopy([[56, 690], [110, 684], [160, 694]], 15, ['g1', 'g2', 'g3'], 730) + canopy([[286, 694], [350, 716], [400, 736]], 18, ['g1', 'g2', 'g3'], 770) + palm(330, 710, 92, 26, .56);
    rs(9); m += `<a href="#reflex-jungle" class="zone" data-z="reflex" tabindex="-1" aria-hidden="true">${palm(560, 690, 130, -30, .8) + palm(716, 640, 150, 16, .85) + canopy([[480, 768], [560, 716], [660, 670], [800, 620]], 42, ['g0', 'g2', 'g3'], 860) + palm(642, 730, 160, -24, .92) + canopy([[446, 800], [540, 786], [640, 746], [800, 716]], 38, ['g0', 'g2', 'g4'], 890) + P('g00', 'M556 846q-6 -76 48 -84q62 -8 74 46l8 50z') + fern(556, 850, .7, 'g1', 'g3') + fern(694, 852, .72, 'g2', 'g4')}</a>`;
    rs(4); const lag = [[-60, 800], [40, 796], [200, 824], [360, 818], [470, 806], [600, 846], [820, 852]];
    m += P('w0', smooth(lag.map(([a, b]) => [a, b - 7])) + 'L820 1040L-60 1040z') + P('wl', smooth(lag) + 'L820 1040L-60 1040z');
    const sand = [[-70, 800], [60, 774], [200, 762], [340, 768], [440, 786], [490, 806], [420, 826], [330, 846], [220, 872], [80, 880], [-70, 872]];
    m += `<a href="#type-shore" class="zone" data-z="type" tabindex="-1" aria-hidden="true">${P('wf', smooth(sand.map(([a, b], i) => i > 5 ? [a + 4, b + 14] : [a, b]), true)) + P('sn1', smooth(sand, true)) + P('sn2', smooth([[300, 768], [440, 786], [490, 806], [420, 826], [350, 836], [380, 812], [330, 790]], true)) + P('sn0', smooth([[-40, 806], [70, 788], [200, 776], [270, 784], [170, 800], [40, 818]], true)) + palm(48, 808, 140, -34, .82) + palm(78, 816, 100, 30, .66) + cap(134, 832, 50, -14, 'C', 'k1') + cap(214, 812, 44, 14, 'L', 'kt') + cap(292, 826, 46, -10, 'I', 'k1') + cap(366, 800, 38, 16, 'K', 'kr')}</a>`;
    for (const [x, y, a, c] of [[330, 902, 170, 'wf'], [520, 896, 180, 'w3'], [200, 924, 220, 'w3'], [440, 930, 150, 'wf'], [660, 920, 150, 'wf']]) m += lens(c, x, y, a, c === 'wf' ? 3.500 : 8);
    m += rock(520, 866, 70, 34);
    rs(12); const f = [[-128, 220], [-100, 210], [-72, 220], [-44, 230], [-18, 200]].map(([a, l], i) => banana(-20, 1024, a * PI / 180, l * .82, 'f1', i % 2 ? 'f2' : 'f1', .18)).join('') + fern(150, 1022, .95, 'f1', 'f2') + [[-164, 200], [-138, 230], [-110, 230], [-82, 210]].map(([a, l], i) => banana(772, 1026, a * PI / 180, l * .86, 'f1', i % 2 ? 'f1' : 'f2', .18)).join('') + fern(592, 1022, .95, 'f1', 'f2');
    return [l0, wo, l1, l2, m, f];
  };

  /* ---------- Streifen für Unterseiten (1600×240, wichtig ist die Mitte 435–1165) ---------- */
  const strip = z => {
    const w = 1600, h = 240; rs(40 + ' type click reflex mind'.indexOf(z || ''));
    const s = { x: z === 'mind' ? 800 : 560, y: z === 'mind' ? 118 : 96, r: z === 'mind' ? 92 : 58 }; let a = defs + sky(w, h, s) + stars(w, 130, 30) + cloud(160, 66, 260, 's3', 's4') + cloud(960, 58, 240, 's3', 's4') + cloud(1300, 96, 280, 's2', 's3'), m = '', f = '';
    if (z === 'click') {
      const v = { cx: 800, top: 74, base: 330, rt: 150, wl: 640, wr: 640, lw: 20, s: .8, lava: [[-.3, 0], [-.36, .3], [-.24, .6], [-.3, 1.100]] };
      m = plume(820, 60, .8) + volcano(v, 'c'); f = P('f1', poly([[-20, 250], [-20, 150], ...jag([60, 130], [420, 214], 8, 9), [520, 250]])) + P('f1', poly([[1080, 250], ...jag([1180, 212], [1540, 120], 8, 9), [1620, 116], [1620, 250]])) + P('l1', poly([...jag([300, 250], [420, 214], 3, 3), ...jag([470, 226], [520, 250], 2, 2)])) + P('l2', 'M340 250l70 -26 40 10 20 16z');
    } else if (z === 'reflex') {
      a += canopy([[-20, 110], [260, 84], [520, 116], [800, 92], [1100, 116], [1400, 76], [1640, 96]], 36, ['g0', 'g1', 'g2'], 250); m = palm(430, 230, 160, -40, .9) + palm(1150, 230, 170, 40, .95) + canopy([[-20, 170], [300, 150], [600, 178], [900, 160], [1200, 176], [1620, 140]], 42, ['g0', 'g2', 'g3'], 260) + P('g00', 'M640 250q-6 -76 52 -82q66 -6 76 82z') + G('', eyes(704, 210, 1), 'class="blinzelt"') + fern(610, 246, .7, 'g1', 'g4') + fern(800, 246, .7, 'g2', 'g4') + fern(1230, 246, .8, 'g1', 'g4'); f = toucan(960, 170, .92) + fern(200, 250, 1, 'f1', 'f2') + fern(1440, 250, 1.100, 'f1', 'f2');
    } else if (z === 'mind') {
      m = canopy([[-20, 176], [300, 160], [560, 190], [1060, 190], [1300, 156], [1620, 166]], 36, ['g0', 'g1', 'g2'], 260) + temple(800, 250, .6) + temple(500, 262, .42) + temple(1110, 262, .42) + palm(640, 246, 110, -22, .6) + palm(964, 246, 110, 26, .6); f = canopy([[-20, 236], [240, 226], [470, 240]], 24, ['g0', 'g2', 'g3'], 260) + canopy([[1130, 240], [1400, 222], [1620, 230]], 24, ['g0', 'g2', 'g3'], 260);
    } else if (z === 'type') {
      a += sea(w, 122, h, s) + G('', birds(860, 60, .8), 'class="fliegt"'); m = G('', boat(1060, 148, .66), 'class="wippt"') + P('wf', smooth([[-40, 176], [300, 158], [620, 162], [900, 174], [1240, 172], [1640, 154]]) + 'V260H-40z') + P('sn1', smooth([[-40, 184], [300, 166], [620, 170], [900, 183], [1240, 181], [1640, 162]]) + 'V260H-40z') + palm(440, 204, 140, -46, .85) + palm(476, 208, 100, 30, .66) + cap(596, 186, 44, -14, 'C', 'k1') + cap(690, 196, 46, 10, 'L', 'kt') + cap(786, 188, 44, -8, 'I', 'k1') + cap(880, 198, 44, 15, 'C', 'kr') + cap(970, 190, 42, -12, 'K', 'k1') + palm(1190, 214, 150, 40, .9); f = fern(180, 252, 1, 'f1', 'f2') + fern(1440, 252, 1, 'f1', 'f2');
    } else {
      const v = { cx: 860, top: 66, base: 190, rt: 30, wl: 260, wr: 280, lw: 6, s: .34, lava: [[-.24, 0], [-.3, .3], [-.2, .6], [-.1, 1.050]] }; a += sea(w, 160, h, s) + G('', birds(660, 62, .7), 'class="fliegt"');
      m = plume(864, 56, .42) + volcano(v, 'd') + canopy([[600, 184], [700, 176], [860, 188], [1010, 170], [1130, 184]], 15, ['g0', 'g2', 'g3'], 200) + temple(706, 184, .24) + P('sn1', smooth([[590, 194], [760, 186], [980, 192], [1150, 188], [1080, 204], [840, 208], [660, 204]], true)) + palm(640, 194, 56, -14, .34) + palm(1070, 190, 64, 16, .38) + G('', boat(480, 200, .5), 'class="wippt"'); f = [[-60, 200], [-30, 230], [-90, 180]].map(([b, l]) => banana(180, 270, b * PI / 180, l, 'f1', 'f2', .16)).join('') + [[-120, 200], [-150, 230], [-90, 180]].map(([b, l]) => banana(1420, 270, b * PI / 180, l, 'f1', 'f2', .16)).join('');
    }
    return [a, m, f];
  };

  /* ---------- Element ---------- */
  const Z = { type: ['type-shore', () => T('Tippküste', 'Type Shore')], click: ['click-crater', () => T('Klickkrater', 'Click Crater')], reflex: ['reflex-jungle', () => T('Reflexdschungel', 'Reflex Jungle')], mind: ['mind-temple', () => T('Denktempel', 'Mind Temple')] };
  const OLD = { tippen: 'type', klicken: 'click', reflex: 'reflex', denken: 'mind' };
  const svg = (s, w, h, i, k, bot) => `<svg class="lage l${i}" data-tiefe="${k}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${s}</svg>`;
  let korn; const grain = () => { // feines Druckkorn, einmal erzeugt
    if (korn) return korn; const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d'); rs(99);
    for (let i = 0; i < 1500; i++) { g.fillStyle = r01() < .55 ? 'rgba(255,240,215,.5)' : 'rgba(40,6,40,.42)'; const s = r01() < .06 ? 1.700 : .8; g.fillRect(r01() * 220, r01() * 220, s, s); } return korn = `url(${c.toDataURL()})`; };
  const cache = {};
  const level = () => { try { const l = CK.level(); return l.have / l.need * 100; } catch { return 35; } };
  const fluss = (p = level()) => +(46 + .54 * Math.max(0, Math.min(100, p))).toFixed(1); // so weit reicht der Strom, 0..100
  const setLava = (el, p = level()) => el.querySelectorAll('.fluss').forEach(f => f.setAttribute('stroke-dasharray', `${fluss(p)} 200`));
  const small = matchMedia('(max-width:600px)');
  const fill = el => {
    const s = el._o; let ls, L;
    if (s.mode === 'strip') { ls = cache['s' + s.zone] = cache['s' + s.zone] || strip(s.zone); L = { w: 1600, h: 240 }; }
    else { const k = small.matches ? 'tall' : 'wide'; L = LAY[k]; const ph = zeit(); L = { ...L, sun: (L.gest || {})[ph] || L.sun, art: k }; ls = cache[k + ph] = cache[k + ph] || (k === 'tall' ? tall(L) : wide(L)); el.classList.toggle('tall', k === 'tall'); } el._L = L;
    const D = s.mode === 'strip' ? [4, 9, 20] : [3, 5, 6, 10, 14, 20], pc = (x, y) => `left:${n1(x / L.w * 100)}%;top:${n1(y / L.h * 100)}%`;
    let ex = '';
    // Kopfbilder: Glut über dem Krater, Glühwürmchen im Dschungel, Feuerschein am Tempel. Nur CSS, ruht außerhalb des Bildes.
    if (s.mode === 'strip') { const z = s.zone, [x, y, b, n] = z === 'click' ? [800, 74, 250, 12] : z === 'reflex' ? [800, 170, 1300, 14] : z === 'mind' ? [800, 150, 700, 7] : z ? [] : [860, 66, 44, 6];
      if (x) ex = `<div class="lage frei ${z === 'reflex' ? 'wurm' : 'funk'}${z ? '' : ' kl'}" data-tiefe="9">${Array.from({ length: n }, (_, i) => `<b style="${pc(x - b / 2 + (i * .618 % 1) * b, y + (z === 'reflex' ? (i * .37 % 1 - .5) * 110 : 0))};animation-delay:${n1(-i * 1.37)}s;animation-duration:${n1(3 + i * .7 % 2.6)}s"></b>`).join('')}</div>`; }
    if (L.v) {
      const [cx, cy] = [L.v.cx, L.v.top];
      ex = `<div class="lage frei" data-tiefe="11"><i class="sz-krater" data-krater style="${pc(cx, cy)}"></i></div><canvas class="lage nah" data-tiefe="11" aria-hidden="true"></canvas>`;
      const gl = small.matches ? [[330, 900], [520, 892], [120, 930], [610, 930], [420, 944]] : [[180, 742], [470, 730], [760, 704], [1010, 728], [620, 764], [1180, 742], [60, 520], [240, 500]];
      ex += `<div class="lage frei" data-tiefe="18">${gl.map(([x, y], i) => `<i class="sz-glitz" style="${pc(x, y)};animation-delay:${-i * .7}s"></i>`).join('')}</div>`;
      ex += `<div class="lage frei schilder" data-tiefe="4">${['click', 'mind', 'reflex', 'type'].map(z => { const n = (CK.games || []).filter(g => (OLD[g.group] || g.group) === z).length; return `<a class="schild" data-zone="${z}" href="#${Z[z][0]}" style="${pc(...L.pin[z])}"><span>${A.icon ? A.icon({ type: 'shore', click: 'crater', reflex: 'jungle', mind: 'temple' }[z]) : ''}<b>${Z[z][1]()}</b>${n ? `<small>${n} ${T('Spiele', 'games')}</small>` : ''}</span></a>`; }).join('')}</div>`;
    }
    const main = ls.map((x, i) => svg(x, L.w, L.h, L.v ? ['0', 'w', '1', '2', '3', '4'][i] : i, D[i])), vor = main.pop(); let tiere = '';
    if (L.v) {
      const t = L.tier, tier = (n, d, [x, y, k], [a, b, w, h], c) => `<div class="lage frei" data-tiefe="${d}"><svg class="tier ${n}"${n === 'augen' ? '' : ' data-klick'} style="${pc(x + a * k, y + b * k)};width:${n1(w * k / L.w * 100)}%" viewBox="${a} ${b} ${w} ${h}" aria-hidden="true">${c}</svg></div>`;
      main.splice(2, 0, `<div class="lage frei" data-tiefe="3"><i class="sz-sonne" data-klick title="${T('Tageszeit weiterdrehen', 'Turn the time of day')}" style="${pc(L.sun.x, L.sun.y)};width:${n1(L.sun.r * 2.1 / L.w * 100)}%"></i></div>`); main.splice(4, 0, `<canvas class="lage fern" data-tiefe="8" aria-hidden="true"></canvas><div class="lage frei" data-tiefe="8"><i class="sz-schein" style="${pc(L.v.cx, L.v.top)}"></i></div>`);
      ex = tier('augen', 18, t.augen, [-40, -20, 80, 40], eyes(0, 0, 1)) + `<div class="lage frei" data-tiefe="18"><i class="sz-tor" style="${pc(...t.tor)}"></i></div>` + ex + tier('boot', 20, t.boot, [-100, -110, 200, 145], boat(0, 0, 1));
      tiere = tier('tukan', 20, t.tukan, [-128, -78, 256, 180], toucan(0, 0, 1));
    }
    el.innerHTML = `<div class="bild" style="--ar:${L.w / L.h}">${main.join('') + (L.v ? '' : vor) + ex + (L.v ? vor + tiere : '')}<div class="korn"></div></div><svg class="welle" viewBox="0 0 1600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24C120 6 230 4 380 18S640 38 820 22 1130 2 1290 14 1520 34 1600 20V41H0z"/></svg>`;
    el.querySelector('.korn').style.backgroundImage = grain(); setLava(el); if (CK.leben && L.v) CK.leben.neu(el);
  };
  const io = window.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => { if (!e.target.isConnected) io.unobserve(e.target); e.target.classList.toggle('live', e.isIntersecting); })) : null;
  A.scene = ({ mode = 'home', zone } = {}) => {
    const el = document.createElement('div'); el._o = { mode, zone: OLD[zone] || (Z[zone] ? zone : '') }; el.className = `scene ${mode === 'strip' ? 'strip' : 'home'}`; if (el._o.zone) el.dataset.zone = el._o.zone; if (mode === 'strip') el.setAttribute('aria-hidden', 'true');
    fill(el); if (io) io.observe(el); else el.classList.add('live');
    // Parallax: nur solange sich die Maus über der Szene bewegt
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0; const ruhe = { get matches() { return still(); } };
    let weite = 1; // schmale Bilder schieben weniger, sonst rutscht das Ziel unter dem Zeiger weg
    const step = () => { x += (tx - x) * .11; y += (ty - y) * .11; for (const l of el.querySelectorAll('.lage')) { const d = l.dataset.tiefe * weite; l.style.transform = `translate3d(${(-x * d).toFixed(2)}px,${(-y * d * .4).toFixed(2)}px,0)`; } raf = el.isConnected && Math.abs(tx - x) + Math.abs(ty - y) > .004 ? requestAnimationFrame(step) : 0; };
    const ziel = (a, b) => { tx = a; ty = b; if (!raf) raf = requestAnimationFrame(step); };
    el.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || ruhe.matches) return; const r = el.getBoundingClientRect(); weite = r.width < 620 ? 0 : Math.min(1, r.width / 1400); ziel((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
    el.addEventListener('pointerleave', () => ziel(0, 0));
    // Schild und gemaltes Gebiet gehören zusammen
    const an = (z, on) => el.querySelectorAll(`[data-z="${z}"],.schild[data-zone="${z}"]`).forEach(e => e.classList.toggle('an', on));
    for (const [t, on] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) el.addEventListener(t, e => { const a = !e.target.closest('[data-vulkan]') && e.target.closest('.schild,.zone'); if (a) an(a.dataset.z || a.dataset.zone, on); });
    el.addEventListener('click', e => {
      if (e.target.closest('.tukan')) { const t = e.target.closest('.tukan'); if (CK.sound) CK.sound('hit'); if (t.animate && !still()) t.animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-5deg)' }, { transform: 'none' }, { transform: 'translateY(-6%) rotate(3deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); if (CK.emit) CK.emit('tukan'); return; }
      if (e.target.closest('.sz-sonne')) { if (CK.sound) CK.sound('click'); CK.zeit.weiter(); return; }
      if (e.target.closest('.boot')) { const b = e.target.closest('.boot'); if (CK.sound) CK.sound('hit'); if (b.animate && !still() && !b._fahrt) { b._fahrt = 1; const w = el.clientWidth, d = w - (b.getBoundingClientRect().left - el.getBoundingClientRect().left) + 20; b.animate([{ translate: '0 0', easing: 'ease-in' }, { translate: `${d}px 6px`, offset: .5 }, { translate: `${d - w - b.clientWidth * 1.6}px 6px`, offset: .5001, easing: 'ease-out' }, { translate: '0 0' }], { duration: 7000 }).onfinish = () => { b._fahrt = 0; }; } return; }
      const v = e.target.closest('[data-vulkan]') || (mode === 'strip' && el._o.zone === 'click'), a = !v && e.target.closest('.schild,.zone'); if (a) { if (e.ctrlKey || e.metaKey || !CK.go) return; e.preventDefault(); CK.go(a.getAttribute('href').slice(1)); return; }
      if (!v) return; e.preventDefault();
      // Beim Ausbruch wackelt der Berg: ein unsichtbares Pflaster unter dem Zeiger fängt das Weiterhämmern auf
      if (mode !== 'strip' || el._o.zone === 'click') { const q = el.getBoundingClientRect(), f = el._pf = el._pf && el._pf.isConnected ? el._pf : el.appendChild(Object.assign(document.createElement('i'), { className: 'pflaster' })); for (const a of ['vulkan', 'volcano']) f.dataset[a] = ''; f.style.cssText = `left:${e.clientX - q.left}px;top:${e.clientY - q.top}px`; clearTimeout(el._pt); el._pt = setTimeout(() => f.remove(), 1200); }
      el._n = (el._n || 0) + 1; const k = el.querySelector('[data-krater]'), r = k && k.getBoundingClientRect(), big = el._n % 10 === 0;
      if (CK.sound) CK.sound(big ? 'win' : 'click');
      if (CK.fx) { if (r) CK.fx.erupt(big ? 1 : .12 + (el._n % 10) * .035, r.left, r.top); CK.fx.burst(e.clientX, e.clientY, { n: 8, power: .6 }); }
      if (CK.emit) CK.emit('vulkan', { n: el._n });
    });
    return el;
  };
  A.pulse = (p = .5) => { if (still()) return; if (CK.leben) CK.leben.stoss(p); document.querySelectorAll('.scene .l2, .scene.strip .l1').forEach(l => { const g = l.querySelector('.lava'); if (g && g.animate) g.animate([{ opacity: 1 }, { opacity: .55 }, { opacity: 1 }], { duration: 160 + 200 * p }); }); };
  A.refresh = () => document.querySelectorAll('.scene').forEach(el => setLava(el));
  // Werkzeug und Geometrie für art/leben.js
  A.lauf = L => { const g = geo(L.v), c = L.v.lava.map(([u, h]) => g.p(u, h)), n = 70, o = []; for (let i = 0; i <= n; i++) { const f = i / n * (c.length - 1), a = Math.min(c.length - 2, Math.floor(f)), t = f - a, q = j => c[Math.max(0, Math.min(c.length - 1, j))], [p0, p1, p2, p3] = [q(a - 1), q(a), q(a + 1), q(a + 2)], k = m => .5 * (2 * p1[m] + (p2[m] - p0[m]) * t + (2 * p0[m] - 5 * p1[m] + 4 * p2[m] - p3[m]) * t * t + (3 * p1[m] - p0[m] - 3 * p2[m] + p3[m]) * t * t * t); o.push([k(0), k(1), L.v.lw * (.55 + i / n * .75)]); } return { mitte: o, p: g.p, bis: () => fluss() / 100 }; };
  A.zeug = { rs, R, n1, pt, line, poly, smooth, P, G, circ, jag, lens, cap, frond, fern, rock, palm, banana, temple };
  A.neu = () => document.querySelectorAll('.scene.home').forEach(fill);
  A.sicht = el => io ? io.observe(el) : el.classList.add('live');
  small.addEventListener('change', () => document.querySelectorAll('.scene.home').forEach(fill));
  const hook = () => { if (!CK.on) return; for (const e of ['xp', 'level', 'route']) CK.on(e, () => requestAnimationFrame(A.refresh)); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', hook) : hook();
})();
