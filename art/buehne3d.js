/* Startseite: die 3D-Tastatur. three.js liegt gebündelt in vendor/three-buehne.js und wird erst geladen, wenn die Bühne gebraucht wird.
   CK.buehne3d.zeige(kasten, {taste(zeichen)}) hängt die Leinwand in den Kasten, sobald sie bereit ist (vorher und ohne WebGL steht dort das Standbild)
   CK.buehne3d.druck(zeichen, code, unten)   echte Taste geht runter oder hoch
   CK.buehne3d.wort(text, zone)              diese Buchstaben glühen in der Flamme des Bereichs, leer = OVERHEAT glüht
   CK.buehne3d.welle(zone)                   einmal quer durchglühen (Spielstart)
   Gezeichnet wird nur, solange sich etwas bewegt. */
{
  const CK = window.CK, ZONE = ['type', 'click', 'reflex', 'mind'], N_HEISS = 12, SKRIPT = 'vendor/three-buehne.js';
  const REIHEN = CK.EN
    ? ['Esc:1:2 1 2 3 4 5 6 7 8 9 0 - = Back:2:1 Del:1:1', 'Tab:1.5:1 Q W E R T Y U I O P [ ] \\:1.5:1 PgUp:1:1', 'Caps:1.75:1 A S D F G H J K L ; \' Enter:2.25:2 End:1:1', 'Shift:2.25:1 Z X C V B N M , . / Shift:1.75:1 ↑:1:1 Home:1:1', 'Ctrl:1.25:1 Win:1.25:1 Alt:1.25:1 _:6.25 Alt:1:1 Fn:1:1 Ctrl:1:1 ←:1:1 ↓:1:1 →:1:1']
    : ['Esc:1:2 1 2 3 4 5 6 7 8 9 0 ß ´ Lösch:2:1 Entf:1:1', 'Tab:1.5:1 Q W E R T Z U I O P Ü + #:1.5:1 Bild:1:1', 'Fest:1.75:1 A S D F G H J K L Ö Ä Enter:2.25:2 Ende:1:1', 'Umsch:2.25:1 Y X C V B N M , . - Umsch:1.75:1 ↑:1:1 Pos:1:1', 'Strg:1.25:1 Win:1.25:1 Alt:1.25:1 _:6.25 Alt:1:1 Fn:1:1 Strg:1:1 ←:1:1 ↓:1:1 →:1:1'];
  const SONST = { Escape: 0, Backspace: 13, Delete: 14, Tab: 15, PageUp: 28, CapsLock: 29, Enter: 41, End: 42, ShiftLeft: 43, ShiftRight: 54, ArrowUp: 55, Home: 56, ControlLeft: 57, MetaLeft: 58, AltLeft: 59, Space: 60, AltRight: 61, ControlRight: 63, ArrowLeft: 64, ArrowDown: 65, ArrowRight: 66 };
  let B = null, laden = null, da = null; // B gebaute Bühne, da = {kasten, taste}
  const ruhig = () => !!CK.S.cfg.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const skript = () => laden || (laden = window.THREE_BUEHNE ? Promise.resolve() : new Promise((gut, weg) => { const s = document.createElement('script'); s.src = SKRIPT; s.onload = () => window.THREE_BUEHNE ? gut() : weg(); s.onerror = weg; document.head.append(s); }));

  /* ---------- Shader: Glut und ihr Licht auf den Nachbarn ---------- */
  const LICHT = `
uniform vec4 uHot[${N_HEISS}];uniform vec3 uHotC[${N_HEISS}];uniform vec3 uF[24];
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 rampe(float z,float t){t=clamp(t,0.,1.)*5.;float i=min(4.,floor(t));int o=int(z+.5)*6+int(i);return mix(uF[o],uF[o+1],t-i);}
vec3 glutlicht(vec3 P,vec3 N,vec3 V,float dif,float spec,float hart){vec3 s=vec3(0.);for(int i=0;i<${N_HEISS};i++){vec4 h=uHot[i];if(h.w<.01)continue;vec3 L=h.xyz-P;float d=dot(L,L);L/=sqrt(d);float a=h.w/(1.+1.5*d+1.1*d*d);
s+=uHotC[i]*(a*dif*max(dot(N,L)*.82+.18,0.)+spec*h.w/(1.+.55*d)*pow(max(dot(N,normalize(L+V)),0.),hart));}return s;}`;
  const bau = () => {
    const T = window.THREE_BUEHNE, c = document.createElement('canvas'); c.className = 'st-3d'; c.setAttribute('aria-hidden', 'true');
    const R = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); // wirft ohne WebGL
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    const S = new T.Scene(), grund = new T.Color(0x0c0b0c); S.background = grund; S.fog = new T.Fog(grund, 17, 34);
    { // Studio aus drei Lichtflächen, damit die Kappen echte Glanzkanten bekommen
      const e = new T.Scene(), f = (w, h, x, y, z, r, g, b) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(r, g, b) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      f(9, 5, -8, 7, -7, 5.5, 6, 7.4); f(14, 1.6, 2, 9, 4, 1.9, 1.8, 1.8); f(3, 9, 11, 3, 1, 1.5, 1, .8); const p = new T.PMREMGenerator(R); S.environment = p.fromScene(e, .03).texture; S.environmentIntensity = .62; p.dispose();
    }
    const kam = new T.PerspectiveCamera(26, 1, .5, 80), sonne = new T.DirectionalLight(0xdcdcf2, 1.7); sonne.position.set(-7, 11, -6); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 34 }); sonne.shadow.radius = 5; sonne.shadow.bias = -.0008; sonne.shadow.normalBias = .02; S.add(sonne);

    /* ---------- Tasten: ein einziges Netz, jede Ecke kennt ihre Taste ---------- */
    const K = []; REIHEN.forEach((r, j) => { let x = -8; r.split(' ').forEach(s => { const m = /^(.+?):([\d.]+)(?::(\d))?$/.exec(s), t = m ? m[1] : s, w = m ? +m[2] : 1; K.push({ t: t === '_' ? '' : t, w, art: m ? +(m[3] || 0) : 0, x: x + w / 2, z: j - 2, y: 0, heat: 0, zone: 0, halt: 0, bis: 0, blitz: 0 }); x += w; }); });
    const finde = new Map(); K.forEach((k, i) => { if (k.t.length === 1 && !finde.has(k.t)) finde.set(k.t, i); });
    const H = .66, rund = (w, d, r, n = 9) => { const p = []; for (const [x, z, q] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]]) for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; p.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } return p; };
    const kappe = (w, voll) => { // Form wie tools/kunst/werkstatt.js capGeo; Leertaste ist nach oben gewölbt
      const hw = (w - .52) / 2, dip = voll ? -.03 : .055, mulde = (x, y) => y - dip * (1 - Math.min(1, (x / hw) ** 2)), L = [[.045, 0, .07], [.05, .05, .07], [.12, H * .5, .1], [.17, H * .86, .13], [.182, H * .93, .14], [.205, H * .975, .14], [.235, H * .995, .135], [.265, H, .13]];
      const ringe = L.map(([i, y, r], k) => rund(w - 2 * i, 1 - 2 * i, r).map(([x, z]) => [x, k === L.length - 1 ? mulde(x, y) : k === L.length - 2 ? y - dip * .6 * (1 - Math.min(1, (x / (hw + .03)) ** 2)) : y, z])), letzt = ringe[ringe.length - 1];
      for (const t of [.8, .6, .4, .2, .01]) ringe.push(letzt.map(([x, , z]) => [x * t, mulde(x * t, H), z * t]));
      const pos = ringe.flat(2), idx = [], N = letzt.length; for (let j = 0; j < ringe.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = (L.length - 1) * N; i < nn.count; i++) { const s = -2 * dip * pos[i * 3] / hw / hw, l = Math.hypot(s, 1); nn.setXYZ(i, s / l, 1 / l, 0); } return g; // Oberseite glatt, sonst sieht man Dreiecke
    };
    const vor = {}, P = [], NO = [], IX = [], AK = [], AP = [], AC = [];
    const LP = [], LU = [], LI = [], LK = [], LC = [], ZX = 8, ZY = Math.ceil(K.length / 8);
    K.forEach((k, i) => {
      const g = vor[k.w] || (vor[k.w] = kappe(k.w, k.w > 5)), p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, ton = [.0105, .024, .74][k.art];
      for (let v = 0; v < p.count; v++) { P.push(p.getX(v) + k.x, p.getY(v), p.getZ(v) + k.z); NO.push(n.getX(v), n.getY(v), n.getZ(v)); AK.push(i); AP.push(p.getX(v) / k.w * Math.min(k.w, 1.4), p.getZ(v)); AC.push(ton); }
      for (const q of g.index.array) IX.push(q + o);
      if (!k.t) return; const lang = k.t.length > 1, hw = (k.w - .52) / 2, b = .96, x0 = lang ? -hw - .02 : -b / 2, o2 = LP.length / 3, sp = 10;
      for (let r = 0; r < 2; r++) for (let s = 0; s <= sp; s++) { const x = x0 + b * s / sp; LP.push(k.x + x, H - .055 * (1 - Math.min(1, (x / hw) ** 2)) + .007, k.z - .24 + r * .48); LU.push(((i % ZX) + s / sp) / ZX, 1 - ((i / ZX | 0) + r) / ZY); LK.push(i); LC.push(k.art === 2 ? 0 : 1); }
      for (let s = 0; s < sp; s++) { const a = o2 + s, d = a + sp + 1; LI.push(a, d, a + 1, a + 1, d, d + 1); }
    });
    const attr = (g, o) => { for (const n in o) g.setAttribute(n, new T.Float32BufferAttribute(o[n][0], o[n][1])); return g; };
    const U = { uK: { value: K.map(() => new T.Vector4()) }, uHot: { value: Array.from({ length: N_HEISS }, () => new T.Vector4()) }, uHotC: { value: Array.from({ length: N_HEISS }, () => new T.Color(0, 0, 0)) }, uF: { value: Array.from({ length: 24 }, () => new T.Color()) } };
    const material = (o, art) => { // art: 'taste' | 'platte' | 'tisch'
      const m = new T.MeshStandardMaterial({ color: 0xffffff, dithering: true, ...o }), taste = art === 'taste';
      m.onBeforeCompile = q => {
        Object.assign(q.uniforms, U);
        q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec3 vO;${taste ? `uniform vec4 uK[${K.length}];attribute float aK;attribute vec2 aP;attribute float aC;varying vec2 vP;varying float vC;flat varying vec4 vS;` : ''}`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=transformed;${taste ? 'vS=uK[int(aK+.5)];vP=aP;vC=aC;transformed.y+=vS.x;' : ''}vW=(modelMatrix*vec4(transformed,1.)).xyz;`);
        q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec3 vO;${taste ? 'varying vec2 vP;varying float vC;flat varying vec4 vS;' : ''}${LICHT}`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n${taste ? 'diffuseColor.rgb=vec3(vC)*vec3(1.,.965,.94);' : ''}`)
          .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${art === 'tisch' ? '' : 'roughnessFactor*=.88+.24*ns(vO*42.);'}`)
          .replace('#include <emissivemap_fragment>', `{vec3 wN=inverseTransformDirection(normal,viewMatrix),wV=normalize(cameraPosition-vW);${taste ? `
float h=clamp(vO.y/${H},0.,1.),oben=smoothstep(.55,.97,wN.y),e=vS.y;vec3 q=vO*vec3(2.6,2.1,2.6)+vS.z*7.;float k=ns(q)*.6+ns(q*2.7)*.4;
float rand=smoothstep(.12,.36,length(vP));
float seite=1.02-.6*pow(h,.85)-.1*smoothstep(.3,.5,min(abs(vP.x),abs(vP.y)));
float deckel=.55-.17*rand;
float t=mix(seite,deckel,oben)-(k-.42)*.2;
t=t*smoothstep(0.,1.,e)-(1.-e)*k*.34;
float stark=smoothstep(.06,.3,t);vec3 glut=rampe(vS.z,t)*stark*mix(.45,2.1,smoothstep(.2,1.,t));
float kante=pow(1.-abs(dot(wN,wV)),2.5);
totalEmissiveRadiance+=glut+rampe(vS.z,.55)*kante*.5*e;
diffuseColor.rgb*=1.-.8*e;
totalEmissiveRadiance+=glutlicht(vW,wN,wV,.5,.34,26.)*(1.-.92*smoothstep(.1,.6,e))*mix(1.05,.5,h);` : art === 'platte' ? 'totalEmissiveRadiance+=glutlicht(vW,wN,wV,.62,.3,30.);' : 'totalEmissiveRadiance+=glutlicht(vW+vec3(0.,.0,0.),wN,wV,.5,.55,16.);'}}`)
          .replace('#include <aomap_fragment>', taste ? `{float ao=.16+.84*smoothstep(-.02,.62,vO.y+vS.x*.5);reflectedLight.directDiffuse*=ao;reflectedLight.indirectDiffuse*=ao;reflectedLight.directSpecular*=ao;reflectedLight.indirectSpecular*=ao;}` : art === 'platte' ? '{float ao=.35;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=.7;}' : '');
      };
      m.customProgramCacheKey = () => art; return m;
    };
    const GG = attr(new T.BufferGeometry(), { position: [P, 3], normal: [NO, 3], aK: [AK, 1], aP: [AP, 2], aC: [AC, 1] }); GG.setIndex(IX);
    const tasten = new T.Mesh(GG, material({ roughness: .47, metalness: 0 }, 'taste')); tasten.castShadow = tasten.receiveShadow = true; tasten.frustumCulled = false;
    const tief = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); tief.onBeforeCompile = q => { q.uniforms.uK = U.uK; q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\nuniform vec4 uK[${K.length}];attribute float aK;`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=uK[int(aK+.5)].x;'); }; tasten.customDepthMaterial = tief;
    // Beschriftung
    const ab = document.createElement('canvas'); ab.width = 2048; ab.height = ZY * 128; const at = new T.CanvasTexture(ab); at.anisotropy = 8;
    const schrift = () => { const x = ab.getContext('2d'); x.clearRect(0, 0, ab.width, ab.height); x.fillStyle = '#fff'; x.textBaseline = 'middle'; K.forEach((k, i) => { if (!k.t) return; const X = i % ZX * 256, Y = (i / ZX | 0) * 128, l = k.t.length > 1; x.font = `600 ${l ? 58 : 96}px "Instrument Sans",Arial,sans-serif`; x.textAlign = l ? 'left' : 'center'; x.fillText(k.t, X + (l ? 14 : 128), Y + 69); }); at.needsUpdate = true; };
    schrift(); if (document.fonts && document.fonts.load) document.fonts.load('600 96px "Instrument Sans"').then(() => { schrift(); wach(); }, () => { });
    const LG = attr(new T.BufferGeometry(), { position: [LP, 3], uv: [LU, 2], aK: [LK, 1], aL: [LC, 1] }); LG.setIndex(LI);
    const text = new T.Mesh(LG, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { uK: U.uK, uA: { value: at } }, vertexShader: `uniform vec4 uK[${K.length}];attribute float aK;attribute float aL;varying vec2 vU;varying float vH;varying float vL;void main(){vec4 s=uK[int(aK+.5)];vU=uv;vH=s.y;vL=aL;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,s.x,0.),1.);}`, fragmentShader: 'uniform sampler2D uA;varying vec2 vU;varying float vH;varying float vL;void main(){float a=texture2D(uA,vU).a;if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.02),mix(vec3(.62,.59,.55),vec3(1.),vH),max(vL,vH)),a);\n#include <colorspace_fragment>\n}' })); text.frustumCulled = false; text.renderOrder = 2;
    const rumpf = new T.Mesh(new T.RoundedBoxGeometry(16.7, .86, 5.7, 5, .2), material({ color: 0x0d0c0e, roughness: .34, metalness: .55 }, 'platte')); rumpf.position.y = -.4; rumpf.castShadow = rumpf.receiveShadow = true;
    const tisch = new T.Mesh(new T.PlaneGeometry(120, 120), material({ color: 0x0b0a0a, roughness: .72, metalness: 0, envMapIntensity: .35 }, 'tisch')); tisch.rotation.x = -Math.PI / 2; tisch.position.y = -.83; tisch.receiveShadow = true;
    // Hof um heiße Tasten
    const HP = [], HI = [], HX = []; for (let i = 0; i < N_HEISS; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { HP.push(x, y, 0); HX.push(i); } const o = i * 4; HI.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const HG = attr(new T.BufferGeometry(), { position: [HP, 3], aI: [HX, 1] }); HG.setIndex(HI);
    const hof = new T.Mesh(HG, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uHot: U.uHot, uHotC: U.uHotC }, vertexShader: `uniform vec4 uHot[${N_HEISS}];uniform vec3 uHotC[${N_HEISS}];attribute float aI;varying vec2 vP;varying vec3 vF;void main(){int i=int(aI+.5);vP=position.xy;vF=uHotC[i]*uHot[i].w;vec4 p=viewMatrix*vec4(uHot[i].xyz,1.);p.xy+=position.xy*2.3*step(.01,uHot[i].w);gl_Position=projectionMatrix*p;}`, fragmentShader: 'varying vec2 vP;varying vec3 vF;void main(){float d=max(0.,1.-length(vP));gl_FragColor=vec4(vF*(d*d*d*.2+pow(d,7.)*.12),1.);}' })); hof.frustumCulled = false; hof.renderOrder = 3;
    // Funken beim Anschlag
    const FN = 90, fu = Array.from({ length: FN }, () => ({ l: 0 })), fp = new Float32Array(FN * 3), fc = new Float32Array(FN * 4), FG = attr(new T.BufferGeometry(), { position: [fp, 3], aF: [fc, 4] });
    const funken = new T.Points(FG, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uG: { value: 10 } }, vertexShader: 'uniform float uG;attribute vec4 aF;varying vec4 vF;void main(){vF=aF;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=aF.a>0.?uG*(.4+.6*aF.a)*16./-p.z:0.;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec4 vF;void main(){float d=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(vF.rgb*vF.a*(d*d*1.6),1.);\n#include <colorspace_fragment>\n}' })); funken.frustumCulled = false; funken.renderOrder = 4; let fi = 0;
    const brett = tasten; for (const o of [rumpf, text]) brett.add(o); S.add(brett, tisch, hof, funken);

    /* ---------- Zustand ---------- */
    const GRUND = 'OVERHAT', maus = { x: 0, y: 0, X: 0, Y: 0 }, ziel = new T.Vector3(), v3 = new T.Vector3(); let blatt = '', wahl = '', zone = 0, W = 0, Hh = 0, lauf = 0, letzte = 0, sicht = true, dpr = 0, langsam = 0, bilder = 0, start = 0, rolle = 0, fest = false;
    const farben = () => { const s = document.documentElement.dataset.set || ''; if (s === blatt) return; blatt = s; ZONE.forEach((z, i) => CK.flamme(z).forEach((f, j) => U.uF.value[i * 6 + j].set(f))); };
    const ruhe = (k, i) => { const im = k.t.length === 1 && wahl && wahl.includes(k.t), g = k.t.length === 1 && GRUND.includes(k.t) && finde.get(k.t) === i; return im ? [.95, .26, zone] : g ? wahl ? [.3, .06, 0] : [.88, GRUND.indexOf(k.t) % 2 ? .12 : .3, 0] : [0, 0, k.zone]; };
    const setzKam = () => {
      const a = W / Hh, hoch = a < .95; kam.aspect = a; let s = 0;
      if (hoch) { brett.rotation.y = -.92; brett.position.set(1.9, 0, .9); kam.fov = 34; v3.set(-1.2, 14.5, 14); ziel.set(-.3, 2.3 + Math.max(0, Math.min(.8, (a - .5) * 16)), -.4); }
      else { s = Math.max(0, Math.min(1, (a - 1.05) / .75)); brett.rotation.y = -.42; brett.position.set(4 - s * .7, -.1, 1.9); kam.fov = 33 - 6.4 * s; v3.set(.4, 9.4, 15.6); ziel.set(-.7 + s * .4, 1.6 - .25 * s, 0); }
      brett.updateMatrixWorld(); kam.position.set(v3.x + maus.X * .9, v3.y - maus.Y * .55 + rolle * 3.2, v3.z - rolle * 2); const ein = fest ? 1 : Math.min(1, (performance.now() - start) / 1500), e = 1 - (1 - ein) ** 3; kam.position.addScaledVector(v3.set(-1.6, -2.2, 1.4), 1 - e); kam.lookAt(ziel.x + maus.X * .12, ziel.y - rolle * 1.1, ziel.z); kam.updateProjectionMatrix(); return ein < 1;
    };
    const spruehe = k => { const f = U.uF.value, n = 5; for (let i = 0; i < n; i++) { const o = fu[fi = (fi + 1) % FN]; v3.set(k.x + (Math.random() - .5) * .7, .3, k.z + (Math.random() - .5) * .7).applyMatrix4(brett.matrixWorld); Object.assign(o, { l: 1, d: .5 + Math.random() * .6, x: v3.x, y: v3.y, z: v3.z, a: (Math.random() - .5) * 1.6, b: 1.8 + Math.random() * 2.4, c: (Math.random() - .5) * 1.6, f: f[k.zone * 6 + 3 + (Math.random() * 2 | 0)] }); } };
    const schritt = (dt, t) => {
      let bewegt = false, schatten = false; const heiss = [];
      K.forEach((k, i) => {
        const [r, hub, z] = ruhe(k, i), unten = k.halt || k.bis > t; if (r > 0 && !(k.blitz > t)) k.zone = z; if (unten && k.w > 0) k.heat = Math.min(1, k.heat + dt * 14);
        if (k.blitz > t) k.heat = Math.min(1, k.heat + dt * 9);
        else if (!unten) k.heat += (r - k.heat) * (1 - Math.exp(-dt * (r > k.heat ? 7 : 3.4)));
        const zy = unten ? -.24 : hub, dy = (zy - k.y) * (1 - Math.exp(-dt * (unten ? 48 : 17))); k.y += dy; if (Math.abs(dy) > .0004) bewegt = schatten = true; if (Math.abs(r - k.heat) > .006 || unten || k.blitz > t) bewegt = true; else k.heat = r;
        U.uK.value[i].set(k.y, k.heat, k.zone, 0); if (k.heat > .05) heiss.push(k);
      });
      heiss.sort((a, b) => b.heat - a.heat); for (let i = 0; i < N_HEISS; i++) { const k = heiss[i], h = U.uHot.value[i]; if (!k) { h.w = 0; continue; } v3.set(k.x, .3 + k.y, k.z).applyMatrix4(brett.matrixWorld); h.set(v3.x, v3.y, v3.z, k.heat ** 1.6); U.uHotC.value[i].copy(U.uF.value[k.zone * 6 + 3]).lerp(U.uF.value[k.zone * 6 + 4], .14); }
      let lebt = false; fu.forEach((o, i) => { if (o.l > 0) { o.l -= dt / o.d; o.x += o.a * dt; o.y += o.b * dt; o.z += o.c * dt; o.b -= 2.2 * dt; o.a += (Math.random() - .5) * 6 * dt; lebt = true; fp.set([o.x, o.y, o.z], i * 3); fc.set([o.f.r, o.f.g, o.f.b, Math.max(0, o.l)], i * 4); } else fc[i * 4 + 3] = 0; }); if (lebt || funken.visible) { FG.attributes.position.array.set(fp); FG.attributes.aF.array.set(fc); FG.attributes.position.needsUpdate = FG.attributes.aF.needsUpdate = true; } funken.visible = lebt;
      const mx = maus.x - maus.X, my = maus.y - maus.Y; if (Math.abs(mx) + Math.abs(my) > .002) { const f = 1 - Math.exp(-dt * 5); maus.X += mx * f; maus.Y += my * f; bewegt = true; }
      if (schatten) R.shadowMap.needsUpdate = true; return bewegt || lebt;
    };
    const masse = (w, h, d) => { if (w === W && h === Hh && d === dpr) return; W = w; Hh = h; dpr = d; R.setPixelRatio(d); R.setSize(w, h, false); funken.material.uniforms.uG.value = h / 90 * d * 1.1; };
    const mal = () => { farben(); const faehrt = setzKam(); R.render(S, kam); return faehrt; };
    const bild = t => {
      lauf = 0; if (!da || !sicht || document.hidden || !c.isConnected) return; const roh = t - letzte, dt = Math.min(.05, Math.max(.001, roh / 1000)); letzte = t;
      if (roh > 0 && roh < 400 && ++bilder > 12) { langsam = langsam * .93 + roh * .07; if (langsam > 27 && dpr > .75 && bilder > 40) { grenze = Math.max(.75, dpr * .75); bilder = 13; langsam = 16; groesse(); } }
      const lebt = schritt(dt, performance.now()), faehrt = mal(); if (lebt || faehrt) lauf = requestAnimationFrame(bild); else { bilder = 0; langsam = 0; }
    };
    let grenze = 2; const groesse = () => { if (!da) return; const r = da.kasten.getBoundingClientRect(); if (r.width && r.height) masse(Math.round(r.width), Math.round(r.height), Math.min(grenze, devicePixelRatio || 1)); wach(); };
    const wach = () => { if (lauf || fest || !da) return; letzte = performance.now(); lauf = requestAnimationFrame(bild); };
    const treffer = (X, Y) => { const r = c.getBoundingClientRect(), ry = new T.Raycaster(); ry.setFromCamera(new T.Vector2((X - r.left) / r.width * 2 - 1, 1 - (Y - r.top) / r.height * 2), kam); const inv = brett.matrixWorld.clone().invert(), o = ry.ray.origin.clone().applyMatrix4(inv), d = ry.ray.direction.clone().transformDirection(inv), s = (.55 - o.y) / d.y, x = o.x + d.x * s, z = o.z + d.z * s; return s > 0 ? K.findIndex(k => Math.abs(x - k.x) < k.w / 2 && Math.abs(z - k.z) < .5) : -1; };
    const drueck = (i, unten, kurz) => { const k = K[i]; if (!k) return; if (unten) { if (!k.halt) { if (!(ruhe(k, i)[0] > 0)) k.zone = wahl ? zone : 0; spruehe(k); } k.halt = kurz ? 0 : 1; k.bis = performance.now() + 85; } else k.halt = 0; wach(); };
    const sehen = new IntersectionObserver(l => { sicht = l[l.length - 1].isIntersecting; if (sicht) wach(); else K.forEach(k => k.halt = 0); }), mass = new ResizeObserver(() => groesse());
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); c.classList.remove('da'); });
    c.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; c.classList.add('da'); wach(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wach(); else K.forEach(k => k.halt = 0); });
    return {
      c, K, finde, drueck, treffer, wach, wahl(t, z) { wahl = t.toUpperCase(); zone = Math.max(0, ZONE.indexOf(z)); wach(); },
      an() {
        sehen.disconnect(); mass.disconnect(); da.kasten.append(c); start = performance.now(); K.forEach(k => { k.halt = k.bis = k.blitz = 0; k.heat = 0; }); wahl = ''; W = 0; groesse(); schritt(.001, start); R.shadowMap.needsUpdate = true; mal(); sehen.observe(da.kasten); mass.observe(da.kasten);
        [...'OVERHEAT'].forEach((b, i) => setTimeout(() => { if (da && c.isConnected) drueck(finde.get(b), true, true); }, 260 + i * 95)); requestAnimationFrame(() => c.classList.add('da'));
      },
      aus() { sehen.disconnect(); mass.disconnect(); c.classList.remove('da'); },
      zeiger(x, y) { maus.x = x; maus.y = y; wach(); }, rolle(v) { rolle = v; wach(); },
      welle(z) { const t = performance.now(), n = Math.max(0, ZONE.indexOf(z)); K.forEach(k => { setTimeout(() => { k.zone = n; k.blitz = performance.now() + 260; }, (k.x + 8) * 14); }); setTimeout(wach, 10); wach(); return t; },
      still(w, h, d) { fest = true; masse(w, h, d); farben(); setzKam(); for (let i = 0; i < 60; i++) schritt(.05, 1e9); R.shadowMap.needsUpdate = true; mal(); const u = c.toDataURL('image/webp', .86); fest = false; return u; }
    };
  };

  const zeige = (kasten, o = {}) => {
    da = { kasten, taste: o.taste }; const mein = da;
    if (ruhig()) return;
    const los = () => skript().then(() => { if (da !== mein || !kasten.isConnected) return; if (!B) B = bau(); B.an(); }).catch(e => { if (e) console.warn('3D-Bühne:', e.message || e); }); // Standbild bleibt stehen
    if (B || window.THREE_BUEHNE) return void los();
    const bald = () => (window.requestIdleCallback || (f => setTimeout(f, 60)))(los, { timeout: 900 });
    requestAnimationFrame(() => requestAnimationFrame(bald)); // erst das erste Bild der Seite
  };
  const an = () => B && da && B.c.isConnected;
  CK.buehne3d = {
    zeige, weg() { if (B) B.aus(); da = null; },
    druck(zeichen, code, unten = true, kurz = false) { if (!an()) return; let i = zeichen && zeichen.length === 1 ? B.finde.get(zeichen.toUpperCase()) : undefined; if (i === undefined) i = SONST[code]; if (i !== undefined) B.drueck(i, unten, kurz); },
    los() { if (an()) for (let i = 0; i < B.K.length; i++) if (B.K[i].halt) B.drueck(i, false); },
    tipp(x, y) { if (!an()) return ''; const i = B.treffer(x, y); if (i < 0) return ''; B.drueck(i, true); return B.K[i].t || ' '; },
    ueber: (x, y) => an() && B.treffer(x, y) >= 0,
    wort(t = '', z) { if (an()) B.wahl(t, z); }, welle(z) { if (an()) B.welle(z); }, zeiger(x, y) { if (an()) B.zeiger(x, y); }, rolle(v) { if (an()) B.rolle(v); },
    standbild: async (w, h, d) => { await skript(); await document.fonts.load('600 96px "Instrument Sans"').catch(() => { }); B = B || bau(); await new Promise(r => setTimeout(r, 200)); return B.still(w, h, d); }
  };
}
