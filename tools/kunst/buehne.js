/* Läuft im Browser: baut eine Szene auf und liefert ein WebP. Kamera rahmt den Körper von selbst.
   Szene: {bau(W,k)→Group, fl, blick:[x,y,z], nah, hoch (Körper im Bild verschieben, + = tiefer), ziel, radius, roll, fov, boden:false, schwebt, spiegel 0–1, dunst 0–1, rauch, nach(W,k,o)}
   Jeder glühende Körper (hot) leuchtet von selbst auf seine Umgebung, der Boden spiegelt weich. */
import * as W from './werkstatt.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import S from 'szenen';
window.ids = Object.keys(S);
const T = W.T;
function bodenStoff(u) {
  const m = new T.MeshStandardMaterial({ color: 0x19181b, roughness: .75, metalness: 0 });
  m.onBeforeCompile = p => { Object.assign(p.uniforms, u); p.vertexShader = 'varying vec3 vW;\n' + p.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    p.fragmentShader = 'varying vec3 vW;uniform sampler2D tS;uniform vec2 uV;uniform vec3 uBg,uZ;uniform float uRad,uSp;' + W.NOISE + '\n' + p.fragmentShader.replace('#include <opaque_fragment>', `
     vec2 q=gl_FragCoord.xy/uV;q.x=1.-q.x;vec3 sp=vec3(0.);float su=0.;for(int i=0;i<40;i++){float f=(float(i)+.5)/40.,a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a)*1.7)*sqrt(f)*.022;float g=exp(-f*2.);sp+=min(textureLod(tS,q+o,2.).rgb,vec3(2.5))*g;su+=g;}sp/=su;
     float c=clamp(dot(normalize(vViewPosition),normal),0.,1.),fr=.05+.6*pow(1.-c,2.6),kn=fb(vec3(vW.xz*vec2(1.3,1.3)/uRad*2.,1.));
     outgoingLight+=sp*fr*uSp*(.65+.7*kn);float fern=smoothstep(uRad*1.1,uRad*3.6,distance(vW.xz,uZ.xz));outgoingLight=mix(outgoingLight*(.9+.2*fb(vec3(vW.xz*90./uRad,2.))),uBg,fern);
     #include <opaque_fragment>`); };
  return m;
}
window.mal = (id, w, h, q = .84) => {
  const s = S[id], X = 2, c = document.createElement('canvas'), bg = s.grund ?? 0x0e0d0f, mitB = s.boden !== false; W.setFl(s.fl || 'glut');
  const u = { tS: { value: null }, uV: { value: new T.Vector2(w * X, h * X) }, uBg: { value: new T.Color(bg) }, uZ: { value: new T.Vector3() }, uRad: { value: 1 }, uSp: { value: s.spiegel ?? 1 } };
  const fov = s.fov || 26, k = W.stage('nacht', c, w * X, h * X, { fov, bgc: bg, floor: mitB ? 0 : null, boden: bodenStoff(u) }); k.s.fog = null; const gr = new T.Scene(); gr.background = new T.Color(0x2c2c33); const eb = k.s.children.find(n => n.isMesh); if (eb) { const pm = new T.PMREMGenerator(k.R); eb.material.envMap = pm.fromScene(gr).texture; eb.material.envMapIntensity = .8; }
  const o = s.bau(W, k); k.s.add(o); o.updateMatrixWorld(true);
  // Rahmen ohne Funken und Dunst
  const mass = () => { const B = new T.Box3(), b = new T.Box3(); o.updateMatrixWorld(true); const f = n => { if (n.userData.lose) return; if (n.isMesh) { n.geometry.computeBoundingBox(); B.union(b.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld)); } n.children.forEach(f); }; f(o); return B; };
  let B = mass(); if (mitB && !s.schwebt) o.position.y -= B.min.y - .004; B = mass();
  const z = B.getCenter(new T.Vector3()); if (s.ziel) z.set(...s.ziel); const r = s.radius || B.getSize(new T.Vector3()).length() / 2, d = r / Math.tan(fov / 2 * Math.PI / 180) * (s.nah || 1.1) * Math.max(1, .8 * h / w), M = z.clone();
  k.cam.position.copy(new T.Vector3(...(s.blick || [.15, .85, 1])).normalize().multiplyScalar(d).add(z)); k.cam.lookAt(z); if (s.roll) k.cam.rotateZ(s.roll);
  k.cam.near = d * .02; k.cam.far = d * 12; k.cam.setViewOffset(w, h, 0, h * (.045 - (s.hoch || 0) * .3), w, h); k.cam.updateProjectionMatrix(); k.cam.updateMatrixWorld();
  u.uZ.value.copy(M); u.uRad.value = r;
  k.s.children.filter(l => l.isDirectionalLight).forEach(l => { l.position.copy(M).add(new T.Vector3(...(s.sonne || [-.75, 1.3, -.75])).multiplyScalar(r * 3)); l.target.position.copy(M); k.s.add(l.target); l.intensity = s.sonnig ?? 2.2; Object.assign(l.shadow.camera, { left: -r * 2, right: r * 2, top: r * 2, bottom: -r * 2, near: .01, far: r * 9 }); l.shadow.radius = 7; l.shadow.blurSamples = 20; });
  k.s.environmentIntensity = s.umgebung ?? 1.1; k.s.environmentRotation.y = s.dreh || 0;
  // Licht aus allem, was glüht
  const L = []; o.traverse(n => { const g = n.isMesh && n.material.userData.glut; if (!g || n.userData.still || n.userData.lose) return; const b = new T.Box3().copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld), v = b.getSize(new T.Vector3()); L.push({ p: b.getCenter(new T.Vector3()), f: Math.min(v.length() ** 2 / 4, r * r) * Math.max(.4, n.material.userData.k), g, z: v.length() }); });
  L.sort((a, b) => b.f - a.f); while (L.length > 7) { const a = L.pop(); let n = L[0], m = 1e9; for (const x of L) if (x.g == a.g) { const e = x.p.distanceTo(a.p); if (e < m) m = e, n = x; } n.p.lerp(a.p, a.f / (n.f + a.f)); n.f += a.f * .8; }
  L.forEach((a, i) => { const l = new T.PointLight(W.LICHT[a.g], a.f * (s.licht ?? 7), 0, 2); l.position.copy(a.p); if (i < 3) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .02; l.shadow.camera.far = r * 8; l.shadow.radius = 5; l.shadow.bias = -.004; } k.s.add(l);
    if (s.dunst !== 0) { const e = W.dunst(a.z * 1.5, W.LICHT[a.g], .07 * (s.dunst ?? 1)); e.material.depthTest = false; e.position.copy(a.p); k.s.add(e); } });
  if (s.rauch) for (let i = 0; i < 5; i++) { const e = W.dunst(r * (.5 + i * .16), 0x8a8488, s.rauch * (.5 - i * .06), 11 + i * 7); e.position.copy(M).add(new T.Vector3((i % 2 - .5) * r * .35 + i * .08 * r, r * (.25 + i * .35), -r * .6)); k.s.add(e); }
  if (s.nach) s.nach(W, k, o);
  if (mitB) { // Spiegelbild
    const f = k.s.children.find(n => n.isMesh && n.geometry.type == 'PlaneGeometry'), t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 4 }), v = k.cam.clone();
    v.matrixAutoUpdate = v.matrixWorldAutoUpdate = false; v.matrixWorld.copy(new T.Matrix4().makeScale(1, -1, 1)).multiply(k.cam.matrixWorld).multiply(new T.Matrix4().makeScale(-1, 1, 1)); v.matrixWorldInverse.copy(v.matrixWorld).invert(); v.projectionMatrix.copy(k.cam.projectionMatrix); v.projectionMatrixInverse.copy(k.cam.projectionMatrixInverse);
    f.visible = false; k.R.setRenderTarget(t); k.R.render(k.s, v); k.R.setRenderTarget(null); f.visible = true; u.tS.value = t.texture;
  }
  if (s.ao !== 0) { const a = new GTAOPass(k.s, k.cam, w * X, h * X); a.updateGtaoMaterial({ radius: r * .28, distanceExponent: 1.4, thickness: r * .5, scale: 1.2, samples: 16, screenSpaceRadius: false }); a.blendIntensity = s.ao ?? .9; const alt = a.render.bind(a); a.render = (...x) => { const w = []; k.s.traverse(n => { if (n.userData.lose && n.visible) { n.visible = false; w.push(n); } }); alt(...x); w.forEach(n => n.visible = true); }; k.comp.insertPass(a, 1); }
  k.render(); const e = document.createElement('canvas'); e.width = w; e.height = h; const x = e.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); const g = e.toDataURL('image/webp', s.guete || q); k.R.dispose(); k.R.forceContextLoss(); return g;
};
