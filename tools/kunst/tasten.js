// Profilbilder: 12 besondere Tastenkappen und v1…v36 für alle anderen Kennungen.
// Aufruf: node tools/kunst/bilder.js tasten [kennung …]   (rendert doppelt groß, verkleinert auf 448×448)
import * as W from './werkstatt.js';
const T = W.T;

/* ---------- Kappe: dichtes Netz, damit Schmelze und Kanten Form bekommen ---------- */
const PROFIL = [[.05, 0], [.04, .03], [.065, .16], [.1, .34], [.135, .5], [.155, .585], [.17, .625], [.195, .652], [.235, .668], [.27, .67]];
const umriss = (a, h, r) => { // Punkt auf gerundetem Quadrat, a 0..1 gleichmäßig auf dem Umfang
  const s = h - r, l = 2 * s, b = Math.PI / 2 * r, U = 4 * (l + b); let d = (a % 1) * U;
  for (let q = 0; q < 4; q++) { const c = Math.cos(q * Math.PI / 2), n = Math.sin(q * Math.PI / 2), dreh = (x, z) => [x * c - z * n, x * n + z * c]; if (d < l) return dreh(h, -s + d); d -= l; if (d < b) { const w = d / r; return dreh(s + Math.cos(w) * r, s + Math.sin(w) * r); } d -= b; }
  return [h, -h + r];
};
export const kappe = (form, N = 220, M = 60) => {
  const pos = [], idx = [], P = t => { const f = t * (PROFIL.length - 1), i = Math.min(PROFIL.length - 2, f | 0), u = f - i, a = PROFIL[i], b = PROFIL[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const reihen = []; for (let j = 0; j <= M; j++) reihen.push(P(j / M)); const DECK = 26;
  const setz = (x, y, z) => { const q = form ? form(x, y, z) : [x, y, z]; pos.push(...q); };
  for (let j = 0; j <= M + DECK; j++) { const deck = j > M, [e, y] = reihen[Math.min(M, j)], s = deck ? 1 - (j - M) / DECK : 1; for (let i = 0; i < N; i++) { const [x, z] = umriss(i / N, .5 - e, .1 + e * .22), X = x * s, Z = z * s; setz(X, y - (y > .6 ? .045 * Math.max(0, 1 - (X / .25) ** 2) * Math.min(1, (y - .6) / .06) : 0), Z); } }
  for (let j = 0; j < M + DECK; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};

/* ---------- Zeichen: klare Tastensymbole, als Maske eingraviert oder leuchtend ---------- */
const L = f => x => { x.beginPath(); f(x); x.stroke(); };
export const ZEICHEN = {
  an: L(x => { x.arc(0, 8, 70, -.95, Math.PI + .95); x.moveTo(0, -86); x.lineTo(0, -4); }), kreis: L(x => { x.arc(0, 0, 66, 0, 7); }), eingabe: L(x => { x.moveTo(72, -58); x.lineTo(72, 18); x.lineTo(-68, 18); x.moveTo(-24, -28); x.lineTo(-70, 18); x.lineTo(-24, 64); }),
  hoch: L(x => { x.moveTo(0, 76); x.lineTo(0, -70); x.moveTo(-60, -12); x.lineTo(0, -72); x.lineTo(60, -12); }), schleife: L(x => { const a = 34, r = 26; x.rect(-a, -a, 2 * a, 2 * a); for (const [u, v, s] of [[-1, -1, 0], [1, -1, 1], [1, 1, 2], [-1, 1, 3]]) { x.moveTo(u * a, v * a); x.arc(u * (a + r), v * (a), r, u < 0 ? 0 : Math.PI, u < 0 ? (v < 0 ? Math.PI / 2 : -Math.PI / 2) : (v < 0 ? Math.PI / 2 : -Math.PI / 2), u * v > 0); } }),
  raute: L(x => { x.moveTo(-16, -74); x.lineTo(-34, 74); x.moveTo(34, -74); x.lineTo(16, 74); x.moveTo(-68, -26); x.lineTo(72, -26); x.moveTo(-72, 26); x.lineTo(68, 26); }), stern: L(x => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 2; x.moveTo(-Math.cos(a) * 76, -Math.sin(a) * 76); x.lineTo(Math.cos(a) * 76, Math.sin(a) * 76); } }),
  dreieck: L(x => { x.moveTo(0, -70); x.lineTo(74, 60); x.lineTo(-74, 60); x.closePath(); }), wahl: L(x => { x.moveTo(-80, -50); x.lineTo(-34, -50); x.lineTo(30, 54); x.lineTo(80, 54); x.moveTo(22, -50); x.lineTo(80, -50); }), welle: L(x => { for (let i = -84; i <= 84; i += 4) x[i === -84 ? 'moveTo' : 'lineTo'](i, Math.sin(i / 84 * Math.PI) * -36); }),
  flamme: L(x => { x.moveTo(6, -88); x.bezierCurveTo(14, -40, 66, -22, 58, 32); x.bezierCurveTo(52, 92, -52, 92, -58, 32); x.bezierCurveTo(-60, 4, -40, -10, -34, -34); x.bezierCurveTo(-20, -24, -14, -14, -12, -2); x.bezierCurveTo(8, -26, 10, -54, 6, -88); }), blitz: L(x => { x.moveTo(20, -84); x.lineTo(-46, 14); x.lineTo(40, -10); x.lineTo(-22, 84); }),
  quadrat: L(x => { x.rect(-58, -58, 116, 116); }), kreuz: L(x => { x.moveTo(-58, -58); x.lineTo(58, 58); x.moveTo(58, -58); x.lineTo(-58, 58); }), tab: L(x => { x.moveTo(-76, 0); x.lineTo(50, 0); x.moveTo(8, -44); x.lineTo(52, 0); x.lineTo(8, 44); x.moveTo(78, -52); x.lineTo(78, 52); }), doppel: L(x => { x.moveTo(-58, 4); x.lineTo(0, -56); x.lineTo(58, 4); x.moveTo(-58, 62); x.lineTo(0, 2); x.lineTo(58, 62); }), leer: () => { }
};
const maske = n => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.scale(1.75, 1.75); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 19; x.lineCap = 'round'; x.lineJoin = 'round'; if (ZEICHEN[n]) ZEICHEN[n](x); else { x.font = '700 170px "Schibsted Grotesk",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 0, 8); } const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };

/* ---------- Stoffe: kleines GLSL je Material. C Farbe, R Rauheit, M Metall, E Glut, B Höhe (Relief), z Zeichenmaske 0..1 ---------- */
const HILF = `uniform sampler2D uZ;varying vec3 vP;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float riss(vec3 x,out float id){vec3 p=floor(x),f=fract(x),mg,mr;float md=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(i,j,k),r=g+h3(p+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=h1(p+g+3.);}}md=8.;for(int k=-2;k<=2;k++)for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec3 g=mg+vec3(i,j,k),r=g+h3(p+g)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
vec3 glutF(float t){return mix(mix(vec3(.25,.012,.0),vec3(1.9,.22,.015),smoothstep(0.,.55,t)),vec3(3.2,1.55,.42),smoothstep(.5,1.,t))*smoothstep(0.,.12,t);}
`;
export const stoff = (glsl, zeichen, o = {}) => {
  const m = new T.MeshPhysicalMaterial({ color: 0xffffff, ...o }), z = maske(zeichen || 'leer');
  m.onBeforeCompile = q => {
    q.uniforms.uZ = { value: z };
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\n' + HILF)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 C=diffuseColor.rgb,E=vec3(0.),p=vP;float R=roughness,M=metalness,B=0.;float oben=smoothstep(.5,.57,p.y);float z=oben*texture2D(uZ,clamp(vec2(p.x,-p.z)/.44+.5,0.,1.)).r;{${glsl}}diffuseColor.rgb=C;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(R,.03,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=M;')
      .replace('#include <normal_fragment_maps>', `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dFdx(B)*r1+dFdy(B)*r2);normal=normalize(abs(det)*normal-gr);}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=E;');
  }; m.customProgramCacheKey = () => glsl; return m;
};
const G = {
  schwarz: 'B=fbm(p*90.)*.0011-z*.006;C=vec3(.013,.012,.014);R=.46+fbm(p*60.)*.14;E=z*vec3(2.1,.36,.03);',
  kupfer: 'float n=fbm(p*5.+2.),k=fbm(p*17.);float pa=smoothstep(.44,.6,n*.62+k*.38+(.34-p.y)*.32+z*.12);C=mix(vec3(.93,.39,.2)*(.75+.4*k),vec3(.12,.45,.36)*(.55+.9*k),pa);M=1.-pa*.95;R=mix(.2+.16*k,.86,pa);B=k*.007*pa+n*.003-z*.012;C*=1.-z*.72*(1.-pa*.4);',
  kintsugi: 'float id;vec3 q=p*2.7+vec3(.3,.6,1.7)+fbm(p*5.)*.22;float d=riss(q,id);float a=1.-smoothstep(.022,.034,d);a=max(a,z);C=mix(vec3(.86,.83,.77)*(.94+.08*fbm(p*8.)),vec3(1.,.62,.2),a);M=a;R=mix(.2,.24,a);B=a*.009;E=a*vec3(.3,.15,.03);',
  jade: 'float n=fbm(p*3.+fbm(p*4.)*1.7),v=smoothstep(.02,.0,abs(n-.5));C=mix(vec3(.012,.16,.075),vec3(.14,.52,.27),smoothstep(.3,.72,n));C=mix(C,vec3(.5,.78,.55),v*.55);R=.13+.1*n;B=-z*.012;E=vec3(.004,.075,.03)*(1.-p.y)*(.4+n);C=mix(C,vec3(.95,.66,.25),z);M=z;R=mix(R,.25,z);',
  kohle: 'float id;float d=riss(p*vec3(4.2,3.2,4.2)+fbm(p*6.)*.5,id),f=fbm(p*22.);float t=fbm(p*4.+5.);C=vec3(.022,.02,.02)*(.5+f*1.4);R=.93;B=smoothstep(0.,.2,d)*.03+f*.011;float a=1.-smoothstep(.0,.13,d);C=mix(C,vec3(.32,.3,.29),smoothstep(.6,.78,fbm(p*9.+3.))*.55*(1.-a));E=glutF(a*smoothstep(.34,.62,t+(.35-p.y)*.35)*.86)+glutF(z*.8);',
  damast: 'float n=fbm(p*vec3(2.6,3.2,2.6)+fbm(p*3.)*.9)*2.+p.y*.9;float w=abs(fract(n*4.6)-.5)*2.;float s=smoothstep(.32,.68,w);C=mix(vec3(.05,.048,.05),vec3(.62,.6,.58),s);M=1.;R=mix(.42,.2,s)+fbm(p*60.)*.05;B=s*.0007-z*.012;C=mix(C,vec3(1.,.5,.14),z);R=mix(R,.3,z);E=z*vec3(.35,.12,.02);',
  eis: 'float id;float d=riss(p*2.+fbm(p*3.)*.6+4.,id);float a=1.-smoothstep(0.,.03,d);C=mix(vec3(.75,.93,1.),vec3(1.),a);R=.06+a*.4+z*.5+fbm(p*7.)*.05;B=fbm(p*4.)*.012-z*.01+a*.004;E=vec3(.05,.17,.24)*a+vec3(.25,.5,.62)*z+vec3(.01,.05,.075)+vec3(.2,.42,.5)*pow(fbm(p*4.6+2.),3.)*(1.1-p.y);',
  stahl: 'float s=vn(vec3(p.x*7.,p.y*300.,p.z*300.))*.5+vn(vec3(p.x*3.,p.y*120.,p.z*620.))*.5;float t=clamp(p.y*1.35+.1+fbm(p*2.6)*.3-.12+p.x*.42,0.,1.);vec3 a=vec3(.6,.6,.62),b=vec3(.95,.66,.24),c=vec3(.62,.16,.42),d=vec3(.1,.16,.75),e=vec3(.16,.56,.78);C=t<.25?mix(e,d,t/.25):t<.5?mix(d,c,(t-.25)/.25):t<.7?mix(c,b,(t-.5)/.2):mix(b,a,min(1.,(t-.7)/.18));C*=.82+.3*s;M=1.;R=.27+.14*s;B=s*.0007-z*.01;C*=1.-z*.88;',
  obsidian: 'C=vec3(.006,.006,.008);R=.05;B=0.;E=z*vec3(.32,.02,.7)*3.2;',
  amethyst: 'float n=fbm(p*4.);C=mix(vec3(.05,.012,.13),vec3(.5,.3,.82),smoothstep(.0,.95,p.y+n*.4-.1));R=.09;E=mix(vec3(.05,.0,.16),vec3(.13,.03,.32),n)*(.25+smoothstep(.75,.0,p.y));',
  gold: 'float id;float d=riss(p*5.5,id);B=smoothstep(.0,.5,d)*.016-z*.016;C=vec3(1.,.63,.2)*(1.-z*.75);M=1.;R=.17+fbm(p*20.)*.1+z*.3;',
  lava: 'float id;vec3 q=p*vec3(2.8,2.9,2.8)+vec3(2.1,.2,.4)+fbm(p*7.)*.32;float d=riss(q,id),f=fbm(p*26.);float w=.008+.075*fbm(p*3.)*fbm(p*2.+9.)*1.6;float a=1.-smoothstep(0.,w,d),h=1.-smoothstep(0.,w*5.,d);C=vec3(.02,.018,.019)*(.6+f);R=.78-.25*f;B=smoothstep(w*.5,w*2.4,d)*.03+f*.006;a=max(a,z*.0);E=glutF(a*.8)+vec3(.42,.03,.0)*h*h*.5;',
  schmelze: 'float f=fbm(p*vec3(9.,5.,9.));float t=smoothstep(.47,.03,p.y+(f-.5)*.42-p.x*.16+.05);float id;float d=riss(p*vec3(4.,2.2,4.)+f*.8,id);float a=(1.-smoothstep(0.,.09,d))*smoothstep(.75,.3,p.y+(f-.5)*.3);C=vec3(.014,.012,.013);R=mix(.38,.7,t);B=f*.012;E=glutF(clamp(max(t*(.5+.5*f),a*.8),0.,1.));E=max(E,z*vec3(1.9,.3,.03));'
};
/* ---------- Studio: Softboxen für Reflexe, sonst wirken Metall und Glas tot ---------- */
const studio = (k, farbe = 0xff6a2a, kraft = 1) => {
  const s = new T.Scene(); s.background = new T.Color(0x060607); const fl = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  fl(5, 2.6, -1, 7, -3, 0xffffff, 9); fl(1.2, 6, -7, 2.4, 1, 0xbcd0ff, 9); fl(1.1, 5, 6.5, 2, 3, farbe, 9 * kraft); fl(6, .5, 1, 3, 8, 0xffffff, 4); fl(3, 3, 3, 1.5, -8, 0x8fa8ff, 2); fl(2.2, 3.2, -4.6, 1.2, 7, 0xe8ecff, 1.5); fl(1.4, 4, 5, .6, 7, farbe, 2.4 * kraft); fl(14, 3, 0, -2.5, 6, 0x4a3a34, .5);
  const p = new T.PMREMGenerator(k.R); k.s.environment = p.fromScene(s, .015).texture;
};
const kegel = (k, farbe, x, y, z, i, winkel = .5) => { const l = new T.SpotLight(farbe, i, 0, winkel, .7); l.position.set(x, y, z); l.target.position.set(0, .3, 0); k.s.add(l, l.target); return l; };
const fest = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const facette = (g, n) => { const r = []; const p = g.attributes.position; return g; };
// Kristallspitzen für den Amethyst
const spitze = (r, h, m) => { const pr = new T.CylinderGeometry(r * .86, r, h * .68, 6, 1), k = new T.ConeGeometry(r * .86, h * .32, 6, 1), a = fest(pr.toNonIndexed(), m), b = fest(k.toNonIndexed(), m); a.geometry.computeVertexNormals(); b.geometry.computeVertexNormals(); a.position.y = h * .34; b.position.y = h * .84; const g = new T.Group(); g.add(a, b); return g; };
const szene = ({ bau, licht = .7, glut = 0xff6a2a, kraft = .5, umg = .8, fl = 'glut', dreh = -.52, ...o }) => ({ fl, blick: [.0, .78, 1], nah: .93, radius: .74, ziel: [0, .3, 0], grund: 0x100f11, licht, umgebung: umg, ...o, bau: (w, k) => { studio(k, glut, kraft); kegel(k, 0xffffff, -2.6, 4.2, -1.6, 34); const g = new T.Group(); g.add(bau(k)); g.rotation.y = dreh; const G2 = new T.Group(); G2.add(g); return G2; } });
const einfach = (name, z, mo = {}, form) => () => fest(kappe(form), stoff(G[name], z, mo));

const rnd = s => { let a = s; return () => (a = (a * 16807) % 2147483647) / 2147483647; };
const schmelz = (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), u = 1 - Math.min(1, y / .5), n = Math.sin(a * 3 + 1.2) * .5 + Math.sin(a * 5 - .6) * .35 + Math.sin(a * 8 + 2) * .15, aus = u ** 2.6 * (.13 + .12 * n), sack = Math.max(0, x * .55 + z * .35 + .1) * Math.min(1, y / .6) * .52, s = r > .3 ? 1 + aus / r : 1; return [x * s, Math.max(0, y - sack), z * s]; };
const kristall = () => { // Kappe mit geschliffenen Flächen
  const ring = (h, e, y, v = 0) => [[h - e, -h], [h, -h + e], [h, h - e], [h - e, h], [-h + e, h], [-h, h - e], [-h, -h + e], [-h + e, -h]].map(([x, z], i) => [x, y + v * ((i % 3) - 1), z]), R = [ring(.47, .1, 0), ring(.44, .15, .24, .05), ring(.37, .09, .5, .03), ring(.28, .07, .66)], p = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const a = R[j][i], b = R[j][(i + 1) % 8], c = R[j + 1][i], d = R[j + 1][(i + 1) % 8]; p.push(...((i + j) % 2 ? [a, c, b, b, c, d] : [a, c, d, a, d, b]).flat()); } for (let i = 0; i < 8; i++) p.push(...R[3][i], 0, .64, 0, ...R[3][(i + 1) % 8]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };

const S = {
  krabbe: szene({ bau: einfach('schwarz', 'an', { clearcoat: .25, clearcoatRoughness: .4 }), kraft: 1.1 }),
  papagei: szene({ bau: einfach('kupfer', 'schleife'), umg: 1.15, licht: .12 }),
  kokos: szene({ bau: einfach('kintsugi', 'kreis', { clearcoat: .8, clearcoatRoughness: .08 }), umg: .6, licht: .1 }),
  gecko: szene({ bau: einfach('jade', 'wahl', { clearcoat: 1, clearcoatRoughness: .05 }), fl: 'kupfer', glut: 0x5affa0, umg: .8, licht: .3 }),
  tiki: szene({ bau: einfach('damast', 'eingabe'), umg: 1.5, licht: .08, glut: 0xffc890 }),
  tukan: szene({ bau: einfach('eis', 'stern', { transmission: 1, thickness: .55, ior: 1.31, attenuationColor: 0x5cc4ff, attenuationDistance: 1.5, clearcoat: 1, clearcoatRoughness: .04 }), fl: 'gas', glut: 0x9fdcff, umg: 1.5, kraft: .9, licht: .8 }),
  affe: szene({ bau: einfach('stahl', 'hoch'), umg: 1.5, licht: .08, glut: 0xffffff }),
  kroete: szene({ bau: () => fest(kristall(), stoff(G.obsidian, 'dreieck', { flatShading: true, clearcoat: 1, clearcoatRoughness: .02 })), umg: 2.6, glut: 0x9a50ff, kraft: 2.4, licht: .02, dreh: -.42 }),
  krake: szene({ bau: () => { const m = () => stoff(G.amethyst, 'leer', { flatShading: true, clearcoat: 1, clearcoatRoughness: .04 }), g = new T.Group(); g.add(fest(kappe((x, y, z) => [x, Math.min(y, .3) * .9, z]), stoff('float f=fbm(p*30.);C=vec3(.02,.018,.026)*(.6+f);R=.7;B=f*.012;', 'leer'))); const r = rnd(77); for (let i = 0; i < 23; i++) { const a = i * 2.4, d = .3 * Math.sqrt(i / 23), s = spitze(.065 + .05 * (1 - d * 2.4) + r() * .02, .24 + .42 * (1 - d * 2.6) + r() * .16, m()); s.position.set(Math.cos(a) * d, .2, Math.sin(a) * d); s.rotation.set(Math.sin(a) * d * 1.5, r() * 3, -Math.cos(a) * d * 1.5); g.add(s); } return g; }, umg: 1.7, glut: 0xc090ff, kraft: 1, licht: .1, ziel: [0, .37, 0], nah: 1.03 }),
  kugelfisch: szene({ bau: einfach('gold', 'raute'), umg: 1.5, kraft: .5, licht: .08 }),
  lava: szene({ bau: einfach('lava', 'leer'), umg: .6 }),
  vulkan: szene({ bau: () => { const g = new T.Group(); g.add(fest(kappe(schmelz), stoff(G.schmelze, 'flamme', { clearcoat: .4, clearcoatRoughness: .3 }))); return g; }, umg: .6, licht: 1.6, ziel: [.02, .24, 0], nah: 1.02 })
};
/* ---------- Kappen für fremde Kennungen: 12 Stoffe mal 3 Zeichen ---------- */
const farb = (c, r, m, z, e = '') => `B=fbm(p*70.)*.001-z*.006;C=mix(vec3(${c}),vec3(${z}),z);R=${r}+fbm(p*40.)*.08;M=${m};${e}`;
const VAR = [
  ['schwarz', farb('.014,.013,.015', '.42', '0.', '.8,.76,.7'), {}], ['weiss', farb('.8,.77,.72', '.4', '0.', '.03,.03,.03'), { umg: .4 }], ['grau', farb('.11,.105,.115', '.42', '0.', '.8,.76,.7'), {}], ['glut', farb('.02,.008,.004', '.4', '0.', '1.,.9,.8', 'float u=smoothstep(.66,.05,p.y);E=mix(vec3(.85,.07,.008),vec3(2.1,.5,.06),u)*(1.-z)+z*vec3(1.6,1.3,1.);'), {}],
  ['gas', farb('.004,.008,.02', '.4', '0.', '.8,.9,1.', 'float u=smoothstep(.66,.05,p.y);E=mix(vec3(.02,.1,.75),vec3(.12,.5,2.1),u)*(1.-z)+z*vec3(1.,1.3,1.6);'), { fl: 'gas', glut: 0x3a80ff }], ['lithium', farb('.02,.004,.008', '.4', '0.', '1.,.8,.85', 'float u=smoothstep(.66,.05,p.y);E=mix(vec3(.65,.01,.07),vec3(2.,.12,.3),u)*(1.-z)+z*vec3(1.6,1.1,1.2);'), { fl: 'lithium', glut: 0xff3058 }],
  ['kupferglut', farb('.003,.015,.008', '.4', '0.', '.85,1.,.9', 'float u=smoothstep(.66,.05,p.y);E=mix(vec3(.01,.38,.13),vec3(.1,1.5,.55),u)*(1.-z)+z*vec3(1.,1.6,1.2);'), { fl: 'kupfer', glut: 0x30e080 }], ['stahl', 'float s=vn(vec3(p.x*7.,p.y*300.,p.z*300.));C=vec3(.5,.5,.53)*(.8+.3*s);M=1.;R=.24+.16*s;B=s*.001-z*.01;C*=1.-z*.9;', { umg: 1.05, glut: 0xffffff }],
  ['kupfer', 'float s=fbm(p*9.);C=vec3(.95,.4,.2)*(.7+.5*s);M=1.;R=.18+.2*s;B=-z*.01;C*=1.-z*.85;', { umg: 1 }], ['terrazzo', 'float id;float d=riss(p*9.+fbm(p*6.)*.6,id);float a=smoothstep(.05,.09,d)*step(.58,id);C=mix(vec3(.025),mix(vec3(.75,.7,.62),vec3(.9,.25,.06),step(.86,id)),a);R=.22;C=mix(C,vec3(.95),z);B=-z*.005;', {}],
  ['holz', 'float w=length(p.yz*vec2(1.,1.)+vec2(.9,.3))*17.+fbm(p*vec3(1.6,6.,6.))*3.4;float s=smoothstep(.15,.9,abs(sin(w)));C=mix(vec3(.055,.02,.01),vec3(.24,.1,.045),s)*(.75+.5*fbm(p*vec3(6.,90.,90.)));R=.42;B=s*.002-z*.012;C=mix(C,vec3(.9,.62,.3),z);M=z;', {}], ['kohle', G.kohle, {}]
], ZV = 'eingabe hoch raute stern dreieck welle blitz quadrat kreuz tab doppel kreis an schleife W A S D F J K X Q E R G H N M Z 7 8 0 3 5 9'.split(' ');
VAR.forEach(([, g, o], i) => { for (let j = 0; j < 3; j++) S['v' + (i + 1 + j * 12)] = szene({ dreh: [-.52, .5, -.3][j], umg: .8, ...o, bau: () => fest(kappe(), stoff(g, ZV[(i * 5 + j * 13) % ZV.length], { clearcoat: .15, clearcoatRoughness: .4 })) }); });
export default S;
