// Gemeinsame Bauteile für die Cover-Szenen.
import * as W from './werkstatt.js';
const T = W.T;
export const G = (...a) => { const g = new T.Group(); if (a.length) g.add(...a); return g; };
export const an = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const M = (g, m) => { const o = new T.Mesh(g, m); o.receiveShadow = true; o.castShadow = !m.userData.glut; return o; };
export const schwarz = o => W.mat(0x1b1a1c, o), grau = o => W.mat(0x2f2c30, o), hell = o => W.mat(0xe8e2da, o), tief = o => W.mat(0x0b0a0b, o), metall = (c = 0x6d6a70, o) => W.mat(c, { metalness: 1, roughness: .32, clearcoat: 0, ...o });
export const zyl = (r, h, m, r2 = r, n = 72) => M(new T.CylinderGeometry(r2, r, h, n), m);
// Zylinder mit gefasten Kanten
export const dose = (r, h, m, f = .05, n = 80) => { const p = [[0, -h / 2]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([r - f + Math.sin(a) * f, -h / 2 + f - Math.cos(a) * f]); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([r - f + Math.cos(a) * f, h / 2 - f + Math.sin(a) * f]); } p.push([0, h / 2]); return M(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), m); };
export const ring = (R, r, m, a = Math.PI * 2, n = 120) => M(new T.TorusGeometry(R, r, 24, n, a), m);
export const rohr = (p, r, m, zu, n = 160) => M(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)), !!zu, 'catmullrom', .5), n, r, 20, !!zu), m);
export const strich = (r, l, m) => M(new T.CapsuleGeometry(r, l, 10, 28), m);
// Platte aus Umriss mit Fase
export const form = (p, h, m, f = .03, loch) => { const s = new T.Shape(p.map(q => new T.Vector2(...q))); if (loch) s.holes.push(loch); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: f, bevelThickness: f, bevelSegments: 4, curveSegments: 60 }); g.translate(0, 0, -h / 2); return M(g, m); };
export const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const feld = (n, m, a, f) => G(...reihe(n * m, i => { const x = i % n, y = i / n | 0, o = f(x, y, i); if (!o) return G(); o.position.x += (x - (n - 1) / 2) * a; o.position.z += (y - (m - 1) / 2) * a; return o; }));
// Block mit Schrift oben
export const platte = (w, h, d, m, t, g = .8, col, r = .1) => { const o = W.box(w, h, d, m, r); if (t) o.add(an(W.schild(t, Math.min(w, d) * g, col), 0, h / 2 + .004, 0)); return o; };
export { W, T };
