/* 3D-Werkstatt für alle Bilder (three.js). Stammt aus dem Startseiten-Entwurf, benutzt wird nur der Stil „nacht“.
   key(text,breite,art,gross) Tastenkappe (art 0 schwarz, 1 dunkelgrau, 2 weiß, 3 glühend) · box(w,h,d,material,radius) · sph(r,material) · mat(farbe,optionen) · hot(stärke) glühend · board(tasten) ganze Tastatur · setFl(flamme) glut|gas|lithium|kupfer|weiss vor dem Bauen */
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
export const STY={
 nacht:{bg:0x0b0a0b,cap:0x1b1a1c,cap2:0x2a282b,acc:0xe8e2da,leg:'#d9d2c9',legA:'#141212',hot:0xff4a12,case:0x101011},
 studio:{bg:0xff4a1c,cap:0xf3eee4,cap2:0x23211f,acc:0xffc21a,leg:'#23211f',legA:'#23211f',hot:0xffc21a,case:0xe4ddd0},
 manga:{bg:0xffffff,cap:0xffffff,cap2:0x111111,acc:0xe8112d,leg:'#111',legA:'#fff',hot:0xe8112d,case:0xffffff}};
let S=STY.nacht,name='nacht';const V=a=>'vec3('+a.map(x=>x.toFixed(3)).join()+')';
/* Flammen: unten (heißeste Stelle) · Mitte · oben · Kante, linear */
export const FL={glut:[[2.3,.8,.13],[1.55,.25,.02],[.62,.055,.007],[.5,.08,.01]],gas:[[.2,.85,2.3],[.012,.2,1.6],[.01,.075,.75],[.03,.2,.8]],lithium:[[2.3,.15,.15],[1.35,.008,.05],[.56,.007,.045],[.6,.02,.09]],kupfer:[[.2,1.75,.5],[.008,.72,.17],[.004,.28,.075],[.03,.5,.2]],weiss:[[2,1.85,1.6],[1.05,.97,.86],[.42,.38,.34],[.4,.36,.32]]};
export const LICHT={glut:0xff5a1c,gas:0x2a7bff,lithium:0xff1c48,kupfer:0x22d07a,weiss:0xfff0dc};
let F=FL.glut,FN='glut';export const setFl=n=>{FN=n;F=FL[n]};
const ramp=()=>{const t=new T.DataTexture(new Uint8Array([60,60,60,255,190,190,190,255,255,255,255,255]),3,1);t.needsUpdate=true;t.minFilter=t.magFilter=T.NearestFilter;return t};
export function mat(c,o={}){
 if(name=='manga')return new T.MeshToonMaterial({color:c,gradientMap:ramp()});
 return new T.MeshPhysicalMaterial({color:c,roughness:name=='studio'?.42:.46,metalness:0,clearcoat:name=='studio'?.25:.35,clearcoatRoughness:.32,...o});}
export const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.17;}`;
/* hot(stärke,{fl,kruste,fein}) glüht von unten her: hellste Stelle am Fuß, nach oben dunkler. kruste 0–1 legt dunkle Schale mit Glutrissen darüber (lava). */
export const hot=(k=1,{fl,kruste=0,fein=3}={})=>{if(name!='nacht')return mat(S.hot);const m=new T.MeshPhysicalMaterial({color:kruste?0x0b0909:0x1a0c08,emissive:0xffffff,emissiveIntensity:k,roughness:kruste?.75:.5,specularIntensity:.55,clearcoat:0});
 const q=fl?FL[fl]:F,u={uA:{value:new T.Vector3(...q[0])},uM:{value:new T.Vector3(...q[1])},uO:{value:new T.Vector3(...q[2])},uR:{value:new T.Vector3(...q[3])},uH:{value:new T.Vector2(0,1)},uK:{value:new T.Vector2(kruste,fein)}},B=new T.Box3();
 m.userData={glut:fl||FN,k,u};
 m.onBeforeRender=(R,s,c,g,o)=>{if(!g.boundingBox)g.computeBoundingBox();B.copy(g.boundingBox).applyMatrix4(o.matrixWorld);u.uH.value.set(B.min.y,Math.max(.001,B.max.y-B.min.y));m.uniformsNeedUpdate=true};
 m.onBeforeCompile=p=>{Object.assign(p.uniforms,u);p.vertexShader='varying vec3 vGW,vGO;\n'+p.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvGO=transformed;vGW=(modelMatrix*vec4(transformed,1.)).xyz;');
  p.fragmentShader='varying vec3 vGW,vGO;uniform vec3 uA,uM,uO,uR;uniform vec2 uH,uK;'+NOISE+'\n'+p.fragmentShader.replace('#include <emissivemap_fragment>',`vec3 nW=normalize((vec4(normal,0.)*viewMatrix).xyz);float hy=clamp((vGW.y-uH.x)/uH.y,0.,1.),up=smoothstep(.55,.98,nW.y),nv=abs(dot(normal,normalize(vViewPosition)));
   vec3 em=mix(mix(uA,uM,smoothstep(0.,.42,hy)),uO,smoothstep(.38,1.05,hy));em=mix(em,uO*1.25,up*.75)*(.72+.42*nv);em+=pow(1.-nv,2.5)*uR*.8;em*=.88+.24*fb(vGO*4.);
   if(uK.x>0.){float a=abs(fb(vGO*uK.y+5.)-.5)*2.,ri=1.-smoothstep(.0,.2,a),gl=1.-smoothstep(.0,.5,a);vec3 kr=uA*ri*.6+uM*ri*.7+uO*gl*.35;em=mix(em,kr,uK.x);}
   totalEmissiveRadiance*=em;`)};return m};
export const lava=(k=1,o={})=>hot(k,{kruste:1,...o});
function rr(w,d,r,n=12){const p=[];const c=[[w/2-r,d/2-r,0],[-w/2+r,d/2-r,1],[-w/2+r,-d/2+r,2],[w/2-r,-d/2+r,3]];for(const[x,z,q]of c)for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2;p.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}return p}
const cache={};
export function capGeo(w=1,d=1,H=.66){const k=w+'|'+d+'|'+H;if(cache[k])return cache[k];
 const L=[[.05,0,.07],[.05,.05,.07],[.12,H*.5,.1],[.17,H*.86,.13],[.185,H*.94,.14],[.215,H*.985,.14],[.26,H,.13]],pos=[],idx=[];
 const hw=(w-.52)/2,dip=.05,dish=(x,y)=>y-dip*(1-Math.min(1,(x/hw)**2));
 const rings=L.map(([i,y,r],k)=>rr(w-2*i,d-2*i,r).map(([x,z])=>[x,k==L.length-1?dish(x,y):k==L.length-2?y-dip*.6*(1-Math.min(1,(x/(hw+.045))**2)):y,z]));
 const last=rings.at(-1);for(const t of[.8,.6,.4,.2,.01])rings.push(last.map(([x,,z])=>[x*t,dish(x*t,H),z*t]));
 const N=rings[0].length;rings.forEach(r=>r.forEach(p=>pos.push(...p)));
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=a+N,e=b+N;idx.push(a,c,b,b,c,e)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return cache[k]=g}
function legend(txt,col,w,H=.66,big){const c=document.createElement('canvas');const s=256;c.width=s*Math.max(1,w);c.height=s;const x=c.getContext('2d');x.fillStyle=col;x.textBaseline='middle';
 const long=txt.length>2;x.font=(name=='manga'?'900 ':'600 ')+(long?64:big?170:118)+'px '+(name=='manga'?'"Schibsted Grotesk"':'"Schibsted Grotesk"')+',Arial';x.textAlign=long?'left':'center';x.fillText(txt,long?26:c.width/2,s/2+6);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const g=new T.PlaneGeometry(w-.52,.48,16,1);g.rotateX(-Math.PI/2);const p=g.attributes.position,hw=(w-.52)/2;for(let i=0;i<p.count;i++)p.setY(i,H-.05*(1-Math.min(1,(p.getX(i)/hw)**2))+.006);
 return new T.Mesh(g,new T.MeshBasicMaterial({map:t,color:new T.Color(1.35,1.35,1.35),transparent:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}))}
export function key(txt,w=1,kind=0,big){const g=new T.Group();const m=kind==3?hot():mat(kind==2?S.acc:kind==1?S.cap2:S.cap);const c=new T.Mesh(capGeo(w),m);c.castShadow=kind!=3;c.receiveShadow=true;g.add(c);
 if(name=='manga'){const o=new T.Mesh(capGeo(w),new T.MeshBasicMaterial({color:0x111111,side:T.BackSide}));o.scale.set(1+.07/w,1.05,1.07);o.position.y=-.02;g.add(o)}
 if(txt)g.add(legend(txt,kind==3?(name=='studio'?S.legA:'#fff'):kind==2?S.legA:kind==1?(name=='studio'?'#f3eee4':name=='manga'?'#fff':S.leg):S.leg,w,.66,big));g.userData={c,w};return g}
export const box=(w,h,d,m,r=.06)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),m);o.receiveShadow=true;o.castShadow=!m.userData.glut;if(name=='manga'){const b=new T.Mesh(o.geometry,new T.MeshBasicMaterial({color:0x111111,side:T.BackSide}));b.scale.set(1+.08/w,1+.08/h,1+.08/d);o.add(b)}return o};
export const sph=(r,m)=>{const o=new T.Mesh(new T.SphereGeometry(r,64,48),m);o.receiveShadow=true;o.castShadow=!m.userData.glut;if(name=='manga'){const b=new T.Mesh(o.geometry,new T.MeshBasicMaterial({color:0x111111,side:T.BackSide}));b.scale.setScalar(1.03);o.add(b)}return o};
function glow(g,hk){const c=document.createElement('canvas');c.width=1605;c.height=505;const x=c.getContext('2d');x.fillStyle='#160301';x.fillRect(0,0,1605,505);x.globalCompositeOperation='lighter';for(const k of hk){const o=g.children.find(o=>o.userData.t==k);if(!o)continue;const X=(o.position.x+8)*100+2,Y=(o.position.z+2.5)*100,r=x.createRadialGradient(X,Y,20,X,Y,230);r.addColorStop(0,'rgba(255,90,10,.9)');r.addColorStop(.4,'rgba(200,36,4,.45)');r.addColorStop(1,'rgba(90,8,0,0)');x.fillStyle=r;x.fillRect(0,0,1605,505)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const ROWS=[[['Esc',1,2],...'1234567890ß´'.split('').map(x=>[x]),['Lösch',2,1],['Entf',1,1]],[['Tab',1.5,1],...'QWERTZUIOPÜ+'.split('').map(x=>[x]),['#',1.5,1],['Bild',1,1]],[['Fest',1.75,1],...'ASDFGHJKLÖÄ'.split('').map(x=>[x]),['Enter',2.25,2],['Ende',1,1]],[['Umsch',2.25,1],...'YXCVBNM,.-'.split('').map(x=>[x]),['Umsch',1.75,1],['↑',1,1],['Pos',1,1]],[['Strg',1.25,1],['Win',1.25,1],['Alt',1.25,1],['',6.25,0],['Alt',1,1],['Fn',1,1],['Strg',1,1],['←',1,1],['↓',1,1],['→',1,1]]];
export function board(hotKeys=''){const g=new T.Group(),keys={};ROWS.forEach((r,j)=>{let x=-8;r.forEach(([t,w=1,k=0])=>{const o=key(t,w,hotKeys.includes(t)&&t?3:k);o.position.set(x+w/2,0,j-2);x+=w;o.userData.t=t;g.add(o);if(!keys[t])keys[t]=o})});
 const c=box(16.7,.8,5.7,mat(S.case,name=='nacht'?{metalness:.7,roughness:.35}:{}),.22);c.position.y=-.36;g.add(c);
 if(name=='nacht'){const p=new T.Mesh(new T.PlaneGeometry(16.05,5.05),new T.MeshBasicMaterial({map:glow(g,hotKeys),toneMapped:true,color:new T.Color(2.2,2.2,2.2)}));p.rotateX(-Math.PI/2);p.position.y=.045;g.add(p)}
 g.keys=keys;return g}
/* Umgebung für „nacht“: dunkler Raum mit Lichtstreifen, damit schwarze Körper klare Kanten und Reflexe bekommen */
export function studioLicht(){const s=new T.Scene();s.background=new T.Color(0x050506);const f=(w,h,x,y,z,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 f(9,2.2,0,7,-6,0xdfe6ff,9);f(2,7,-8,3,1,0xfff1e2,5);f(1.2,6,8,3,-2,0xcfdcff,6);f(5,5,0,9,2,0xffffff,1.1);f(14,1,0,.6,9,0xffffff,.5);return s}
/* Schriftfläche auf irgendeinem Körper, liegt in der XZ-Ebene */
export function schild(t,g=1,col='#d9d2c9',o={}){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';let z=o.px||190;do x.font=(o.fett||700)+' '+z+'px "Schibsted Grotesk",Arial';while(x.measureText(t).width>240&&(z-=8));x.fillText(t,128,140);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;const p=new T.PlaneGeometry(g,g);p.rotateX(-Math.PI/2);return new T.Mesh(p,new T.MeshBasicMaterial({map:q,color:new T.Color(1.35,1.35,1.35),transparent:true,toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))}
export const rnd=(s=7)=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296);
/* Funken: n kurze Glutstriche um den Ursprung, weite [x,y,z], zug = Flugrichtung */
export function funken(n=40,weite=[1,1.5,1],{zug=[0,1,0],lang=.09,dick=.009,seed=7,fl}={}){const g=new T.Group(),R=rnd(seed),q=fl?FL[fl]:F,ge=new T.CapsuleGeometry(1,1,3,6),up=new T.Vector3(0,1,0);for(let i=0;i<n;i++){const h=R(),m=new T.Mesh(ge,new T.MeshBasicMaterial({color:new T.Color(...q[h>.6?0:1]).multiplyScalar(.7+R()*1.6)})),a=R()*6.28,d=Math.pow(R(),.7);
 m.position.set(Math.cos(a)*d*weite[0],(R())*weite[1],Math.sin(a)*d*weite[2]);const v=new T.Vector3(zug[0]+(R()-.5)*1.3,zug[1]+(R()-.5)*.8,zug[2]+(R()-.5)*1.3).normalize();m.quaternion.setFromUnitVectors(up,v);const r=dick*(.5+R()*1.2);m.scale.set(r,lang*(.2+R()),r);g.add(m)}g.userData.lose=true;return g}
/* Weicher Schein oder Rauch als Fläche zur Kamera */
export function dunst(r=1,col=0xffffff,k=.3,rauch){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),R=rnd(rauch||3);const f=(a,b,q,al)=>{const l=x.createRadialGradient(a,b,0,a,b,q);l.addColorStop(0,`rgba(255,255,255,${al})`);l.addColorStop(.5,`rgba(255,255,255,${al*.28})`);l.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=l;x.fillRect(0,0,256,256)};if(rauch)for(let i=0;i<26;i++){const a=R()*6.28,d=R()*62;f(128+Math.cos(a)*d,128+Math.sin(a)*d,24+R()*40,.13)}else f(128,128,128,1);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t,color:col,opacity:k,transparent:true,depthWrite:false,blending:rauch?T.NormalBlending:T.AdditiveBlending,fog:false}));o.scale.setScalar(r*2);o.userData.lose=true;return o}
export function setHot(c){S={...S,hot:c}}
export function stage(st,cv,w,h,{bg=true,env=.5,fov=28,floor=-.8,bgc,boden}={}){name=st;S=STY[st];for(const k in cache)delete cache[k];const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:!bg,preserveDrawingBuffer:true});R.setSize(w,h,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMappingExposure=1;R.toneMapping=st=='manga'?T.NoToneMapping:st=='studio'?T.NoToneMapping:T.ACESFilmicToneMapping;
 const s=new T.Scene();const B=new T.Color(bgc??S.bg);if(bg)s.background=B;
 if(st!='manga'){const p=new T.PMREMGenerator(R);s.environment=p.fromScene(st=='nacht'?studioLicht():new RoomEnvironment(),st=='nacht'?.015:.04).texture;s.environmentIntensity=st=='nacht'?env*1.5:env*.75;s.backgroundIntensity=1}
 const cam=new T.PerspectiveCamera(fov,w/h,.1,200);
 const l=new T.DirectionalLight(st=='nacht'?0xcfd8ff:0xffffff,st=='nacht'?1.5:st=='manga'?2.6:1.9);l.position.set(-7,12,st=='nacht'?-7:5);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-13,right:13,top:13,bottom:-13,far:50});l.shadow.radius=st=='manga'?0:5;l.shadow.bias=-.0006;s.add(l);
 if(st=='manga')s.add(new T.AmbientLight(0xffffff,1.1));
 if(bg&&floor!=null){const f=new T.Mesh(new T.PlaneGeometry(200,200),st=='nacht'?(boden||new T.MeshStandardMaterial({color:0x0c0b0c,roughness:.6,metalness:0})):st=='studio'?new T.ShadowMaterial({opacity:.3,color:0x1a0500}):new T.ShadowMaterial({opacity:1,color:0x111111}));f.rotation.x=-Math.PI/2;f.position.y=floor;f.receiveShadow=true;s.add(f);if(st=='nacht')s.fog=new T.Fog(B,24,60)}
 let comp=null;if(st=='nacht'&&bg){const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4});comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(s,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(w,h),.3,.75,.8));comp.addPass(new OutputPass())}
 return{T,R,s,cam,comp,render(){comp?comp.render():R.render(s,cam)}}}
/* Cover-Szenen */
const G=(...a)=>{const g=new T.Group();if(a.length)g.add(...a);return g},at=(o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
export const COV={
 tippen:()=>G(at(key('W',1,3,1),0,.2,-.55,0,.0),at(key('A',1,0,1),-1.05,0,.5),at(key('S',1,0,1),0,0,.5),at(key('D',1,0,1),1.05,0,.5)),
 klick:()=>{const m=G();const b=new T.Mesh(new T.SphereGeometry(1,64,48),mat(S.cap));b.scale.set(.85,.62,1.35);b.castShadow=true;const w=new T.Mesh(new T.CylinderGeometry(.24,.24,.16,40),hot());w.rotation.z=Math.PI/2;w.position.set(0,.56,-.62);const line=box(.025,.04,1,mat(0x050505),.01);at(line,0,.545,-.55,-.24);m.add(b,w);m.rotation.y=-.5;return m},
 reaktion:()=>{const g=G();const c=box(3.4,1.15,.7,mat(S.cap2),.2);g.add(at(c,0,.1,0));for(let i=0;i<3;i++){const l=sph(.36,i==2?hot(1.4):mat(name=='nacht'?0x161516:0x555049));at(l,-1.05+i*1.05,.1,.36);l.scale.z=.5;g.add(l)}g.rotation.y=.35;return g},
 aim:()=>{const g=G();[[1.5,S.cap],[1.1,S.cap2],[.7,S.cap]].forEach(([r,c],i)=>{const d=new T.Mesh(new T.CylinderGeometry(r,r,.16+i*.12,80),mat(c));d.rotation.x=Math.PI/2;d.castShadow=d.receiveShadow=true;g.add(d)});const h=sph(.34,hot());h.position.z=.3;g.add(h);g.rotation.set(-.1,-.55,0);g.position.y=.7;return g},
 sequenz:()=>{const g=G();for(let i=0;i<9;i++){const b=box(.94,.36,.94,i==4||i==2?hot():mat(i%2?S.cap2:S.cap),.12);at(b,(i%3-1)*1.02,i==4?-.12:0,((i/3|0)-1)*1.02);g.add(b)}g.rotation.y=.6;return g},
 stapel:()=>{const g=G();for(let i=0;i<9;i++){const b=box(1.7-i*.06,.3,1.7-i*.05,i==8?hot():mat(i%2?S.cap2:S.cap),.05);at(b,Math.sin(i*2.1)*.16,-.65+i*.31,Math.cos(i*1.3)*.13);g.add(b)}g.position.y=-.35;g.rotation.y=.6;return g},
 schmelze:()=>{const g=G();[['2',0,-1,0,0],['4',0,0,0,1],['16',2,1,0,0],['8',1,.52,1,0],['64',3,-.5,.98,.2]].forEach(([t,k,x,y,z])=>{const c=key(t,1,k,1);c.scale.setScalar(1.02);at(c,x,y*.72,z,0,(x*7%1)*.3);g.add(c)});g.rotation.y=.5;return g},
 schacht:()=>{const g=G();for(let i=0;i<9;i++){const t=new T.Mesh(new T.TorusGeometry(1.7,.09,20,4),i==3?hot():mat(i%2?S.cap2:S.cap));at(t,Math.sin(i*.5)*.5,.6,-i*1.1+1,0,0,Math.PI/4+i*.12);t.castShadow=true;g.add(t)}g.add(at(sph(.28,hot(1.3)),0,.6,.4));return g}};
export {T,EffectComposer,RenderPass,OutputPass,UnrealBloomPass};
