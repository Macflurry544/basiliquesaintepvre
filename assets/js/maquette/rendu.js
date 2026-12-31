/* Rendu à l'encre : aplats blancs et gris, traits fins, ombre nette, fond bordeaux. Aucune texture.
   1. la scène est dessinée dans un tampon (valeur de gris, orientation, éloignement) ;
   2. une seconde passe y trouve les arêtes et trace les traits. */
import * as THREE from 'three';
import { Lot } from './outils.js';

/* grands ensembles coupés en tranches le long de l'église : ce qui est hors du champ n'est pas dessiné */
function tranches(lot) {
  if (!lot.n) return []; const Z = [-15, -5.5, 5.5, 21, 38], n = lot.n/3, cases = new Uint8Array(n), nb = new Uint32Array(Z.length+1), { p, k } = lot;
  for (let t = 0; t < n; t++) { const z = (p[9*t+2]+p[9*t+5]+p[9*t+8])/3; let c = 0; while (c < Z.length && z > Z[c]) c++; cases[t] = c; nb[c]++; }
  const P = [...nb].map(m => new Float32Array(m*9)), K = [...nb].map(m => new Int8Array(m*12)), i = new Uint32Array(Z.length+1);
  for (let t = 0; t < n; t++) { const c = cases[t], j = i[c]++; P[c].set(p.subarray(9*t, 9*t+9), 9*j); K[c].set(k.subarray(12*t, 12*t+12), 12*j); }
  return P.map((q, c) => { const g = new THREE.BufferGeometry(); const libere = function () { this.array = null; }; g.setAttribute('position', new THREE.BufferAttribute(q, 3).onUpload(libere)); g.setAttribute('nm', new THREE.BufferAttribute(K[c], 4, false).onUpload(libere)); if (nb[c]) g.computeBoundingSphere(); return g; }).filter((_, c) => nb[c]);
}

/* Le modèle : des ensembles (murs communs, dehors, dedans, hauteurs, noir des baies vu du dehors, jour des baies vu du dedans), des pièces uniques et des pièces répétées */
const ENS = ['murs', 'ext', 'int', 'haut', 'masque', 'jour'];
export class Modele {
  constructor() { this.lots = Object.fromEntries(ENS.map(k => [k, new Lot()])); this.motifs = new Map(); }
  place(nom, groupe, mat, fn) { const k = groupe + '|' + nom; let m = this.motifs.get(k); if (!m) { m = { groupe, lot: new Lot(), mats: [] }; this.motifs.set(k, m); fn(m.lot); } m.mats.push(mat); return this; }
  /* pièce toute faite (sculpture), posée autant de fois que l'on veut */
  pose(groupe, nom, geo, mat) { const k = groupe + '|geo|' + nom; let m = this.motifs.get(k); if (!m) { m = { groupe, geo, mats: [] }; this.motifs.set(k, m); } m.mats.push(mat); return this; }
  /* verre peint : contour plan (x, y) dans le repère mat ; uv(x, y) donne la place dans la planche des verrières */
  vitre(mat, contour, uv, matiere = 24) { (this.verres ||= []).push([mat, contour, uv, matiere]); return this; }
  geoVerres() { const P = [], K = [], U = [], v = new THREE.Vector3(), n = new THREE.Vector3(); for (const [m, c, uv, q] of this.verres) { n.set(0, 0, 1).transformDirection(m); const f = THREE.ShapeUtils.triangulateShape(c.map(p => new THREE.Vector2(...p)), []); for (const t of f) for (const i of t) { v.set(c[i][0], c[i][1], 0).applyMatrix4(m); P.push(v.x, v.y, v.z); K.push(n.x*127, n.y*127, n.z*127, q); U.push(...uv(...c[i])); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('nm', new THREE.BufferAttribute(new Int8Array(K), 4, false)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeBoundingSphere(); return g; }
  assemble(matiere) {
    const g = {}, bilan = {}; for (const k of ENS) { g[k] = new THREE.Group(); bilan[k] = this.lots[k].n / 3; for (const geo of tranches(this.lots[k])) g[k].add(new THREE.Mesh(geo, matiere)); this.lots[k] = null; }
    for (const [nom, { groupe, lot, geo, mats }] of this.motifs) { if (!geo && !lot.n) continue; bilan[groupe] += (geo ? geo.index.count : lot.n) / 3 * mats.length; const im = new THREE.InstancedMesh(geo || lot.geo(), matiere, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); im.name = nom; g[groupe].add(im); }
    if (this.verres) g.murs.add(new THREE.Mesh(this.geoVerres(), matiere)); this.bilan = bilan; return g;
  }
}

const VS = `attribute vec4 nm; attribute float creux; varying vec3 vP, vN; varying float vM, vZ, vC; varying vec2 vU;
void main(){ vC=creux; vU=uv; mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(m)*nm.xyz); vM=nm.w; vec4 v=viewMatrix*w; vZ=-v.z; gl_Position=projectionMatrix*v; }`;
const FS = `precision highp float; precision highp sampler2DShadow;
varying vec3 vP, vN; varying float vM, vZ, vC; varying vec2 vU;
uniform sampler2D verrieres, ecrits; uniform sampler2DShadow ombre; uniform mat4 versOmbre; uniform vec3 L, plan; uniform float recul, dedans, coupe, pasOmbre;
float trait(float x,float p,float w){ float a=fwidth(x); float d=abs(fract(x/p+.5)-.5)*p; return (1.-smoothstep(w,w+a*1.3,d))*clamp(p/(a*7.)-.35,0.,1.); }
vec2 oct(vec3 n){ n/=abs(n.x)+abs(n.y)+abs(n.z); vec2 s=vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.); return n.y>=0.?n.xz:(1.-abs(n.zx))*s; }
void main(){
 int m=int(vM+.5);
 if(coupe>.5 && m!=14 && m!=9 && dot(vP,plan)>recul) discard;
 vec3 n=normalize(vN), v=normalize(cameraPosition-vP); bool dos=!gl_FrontFacing; if(dot(n,v)<0.) n=-n;
 float al=1.;
 if(m==1) al=.985; else if(m==2) al=.93; else if(m==3) al=.50; else if(m==16) al=.66; else if(m==17) al=.37; else if(m==5) al=.60; else if(m==6) al=.62; else if(m==7) al=.26; else if(m==8) al=.60; else if(m==9) al=.96; else if(m==10) al=.12; else if(m==11) al=.62; else if(m==13) al=.76; else if(m==14) al=.93; else if(m==15) al=.50; else if(m==19) al=.99; else if(m==20) al=.86; else if(m==21) al=.70; else if(m==22) al=.50; else if(m==23) al=.93; else if(m==25) al=.40; else if(m==26) al=.56;
 vec4 q=versOmbre*vec4(vP+n*(.08+.26*(1.-clamp(dot(n,L),0.,1.)))+L*.06,1.); vec3 o=q.xyz*.5+.5; float s=1.;
 if(all(greaterThan(o,vec3(.001)))&&all(lessThan(o,vec3(.999)))){ s=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) s+=texture(ombre,vec3(o.xy+vec2(i,j)*pasOmbre*.8,o.z-.0004)); s=smoothstep(.3,.7,s/9.); }
 if(coupe>.5&&(m==9||m==14)) s=1.;
 float f=dot(n,L), w=fwidth(f)+.002; s*=smoothstep(-w,w,f-.03);
 float amb=.56+.075*n.y+.05*n.x-.035*n.z, ext=al*mix(amb,.90+.13*f,s);
 float amI=.875+.065*n.y+.055*n.x-.05*n.z, inte=al*mix(amI,1.08,s*.9);
 float t=mix(ext,inte,dedans);
 vec3 h=cross(vec3(0.,1.,0.),n); float lh=length(h), u=lh>.02?dot(vP,h/lh):vP.x; bool plat=length(fwidth(vN))<.004;
 if(m==1){ float y=vP.y+.12, k=floor(y/.52), e=.94+.22*fract(sin(k*12.99)*43.7); t-=.17*trait(y,.52,.004)*step(abs(n.y),.6); if(plat) t-=.13*trait(u+mod(k,2.)*.5*e+fract(sin(k*7.3)*91.)*.12,e,.004)*step(abs(n.y),.6); }
 else if(m==0&&dedans>.5){ if(abs(n.y)<.3&&!plat) t-=.055*trait(vP.y+.35,1.06,.003); }
 else if(m==2){ /* dalles en bandes ; l'allée centrale entre deux longs joints, deux files de dalles (vue à 360° de la nef) */
  float ax=abs(vP.x), nef=step(ax,.98)*step(5.4,vP.z)*step(vP.y,.02), p=nef>.5?.62:.58, k=floor(vP.z/p), r=fract(sin(k*12.99)*43.7);
  t-=.20*trait(vP.z,p,.004); float d=nef>.5?trait(vP.x+(mod(k,2.)*.5+r*.12)*.98,.98,.004):trait(vP.x+mod(k,2.)*.46+r*.30,.86+.0*r,.004); t-=.20*d;
  if(vP.y<.02&&vP.z>5.4){ float a=fwidth(vP.x), q=abs(ax-.98); t-=.22*(1.-smoothstep(.005,.005+a*1.3,q)); } }
 else if(m==9){ float r=length(vP.xz-vec2(0.,9.)); t-=.10*trait(vP.x+vP.z,2.4,.01)+.10*trait(vP.x-vP.z,2.4,.01); }
 else if(m==5){ t-=.20*trait(u,.62,.014); }
 else if(m==15){ float k=floor(vP.y/.34); t-=.16*trait(vP.y,.34,.008)+.12*trait(u+mod(k,2.)*.2,.4,.006); }
 else if(m==6){ vec2 g=vP.xz/.62; vec2 c=fract(g+vec2(mod(floor(g.y),2.)*.5,0.))-.5; float a=fwidth(g.y); t+=.26*(1.-smoothstep(.05,.05+a*1.5,length(c)))*clamp(.12/a-.4,0.,1.); }
 else if(m==13){ t-=.16*max(trait(u+vP.y,.42,.008),trait(u-vP.y,.42,.008)); }
 else if(m==4){ float d=dedans; if(coupe>.5) d=1.; float r=max(trait(u+vP.y*.8,.30,.007),trait(u-vP.y*.8,.30,.007)), b=trait(vP.y,.92,.02);
   t=d>.5?1.-.20*r-.34*b:-(.30+.06*n.y-.12*max(r,b)); }
 else if(m==11) t=-t;
 else if(m==18) t=.17;
 else if(m==16) t=dedans>.5||coupe>.5?.60:-.20;
 /* sculptures : modelé continu, lumière de côté */
 if(m==24){ float g=texture2D(verrieres,vU).r; t=(dedans>.5||coupe>.5)?.20+.84*g:-(.13+.36*g); }
 else if(m==28) t=2.;
 else if(m==29){ float k=clamp(dot(n,v),0.,1.), w=dot(n,normalize(vec3(v.z,0.,-v.x)+1e-4)); t=.34+.62*smoothstep(.15,.95,k)-.22*smoothstep(.16,.0,abs(w-.42))+.10*smoothstep(.14,.0,abs(w+.30)); }
 else if(m==27){ float e=texture2D(ecrits,vU).r; if(vU.y<.3333&&e>.90) discard; t*=.10+.90*e; }
 else if(m>18){ if(m<25&&dedans<.5&&coupe<.5) al=mix(al,.93,.8); vec3 l1=vec3(-.45,.62,.64), l2=vec3(.8,.1,.35); if(dedans>.5||coupe>.5){ vec3 f=normalize(vec3(v.x,.0,v.z)+vec3(0.,0.,1e-4)), d=vec3(f.z,0.,-f.x); l1=f*.62-d*.48+vec3(0.,.62,0.); l2=f*.35+d*.8+vec3(0.,.1,0.); } else { l1=L*.75+v*.55+vec3(0.,.15,0.); l2=v; } float k=dot(n,normalize(l1))*.5+.5, r=dot(n,normalize(l2))*.5+.5; t=al*(.30+.64*k*k*(3.-2.*k)+.10*r)*(1.-.78*smoothstep(.05,.95,vC))*mix(mix(.80,1.04,s),1.,dedans); }
 if(coupe>.5 && dos && m!=6 && m!=4 && m!=14 && m!=9){ t=-.20; n=-plan; }
 if(m==6) n=vec3(0.,-1.,0.);
 gl_FragColor=vec4(t,oct(n),1./vZ);
}`;
const PLEIN = `varying vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const ENCRE = `precision highp float; varying vec2 q;
uniform sampler2D A; uniform vec2 px; uniform float trait, tanV, aspect, ao, voile, dedans; uniform mat3 vue; uniform vec3 fond;
vec3 deoct(vec2 e){ vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y); if(n.y<0.) n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.); return normalize(n); }
float g1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 pos(vec2 u,float a){ float z=1./max(a,1e-5); return vec3((u.x*2.-1.)*aspect*tanV,(u.y*2.-1.)*tanV,-1.)*z; }
/* arêtes : rupture d'éloignement (x), rupture d'orientation (y), éloignement (z) */
vec3 arete(vec2 q,float z0){
 vec2 e=px*trait; vec4 c=texture2D(A,q), l=texture2D(A,q-vec2(e.x,0.)), r=texture2D(A,q+vec2(e.x,0.)), b=texture2D(A,q-vec2(0.,e.y)), h=texture2D(A,q+vec2(0.,e.y));
 float a=max(c.a,max(max(l.a,r.a),max(b.a,h.a))), lap=max(abs(l.a+r.a-2.*c.a),abs(b.a+h.a-2.*c.a))/max(a,1e-5), cr=0.;
 if(c.a>0.){ cr=smoothstep(.10,.55,max(1.-dot(deoct(l.gb),deoct(r.gb)),1.-dot(deoct(b.gb),deoct(h.gb)))); }
 return vec3(smoothstep(.008,.10,lap),cr,min(z0,1./max(a,1e-4)));
}
void main(){
 vec4 c=texture2D(A,q); float z=1./max(c.a,1e-4), sil=0., cr=0.; vec3 n=deoct(c.gb);
 for(int i=0;i<NAA;i++){
  vec2 d=NAA==1?vec2(0.):(i==0?vec2(.3,.12):i==1?vec2(-.12,.3):i==2?vec2(-.3,-.12):vec2(.12,-.3)); vec3 u=arete(q+d*px,z); sil+=u.x/float(NAA); cr+=u.y/float(NAA); z=u.z; }
 float loin=smoothstep(35.,190.,z), enc=max(sil*mix(.86,.46,loin),cr*mix(.62,.20,loin));
 vec3 col=fond;
 if(c.r>1.45){ gl_FragColor=vec4(mix(vec3(1.,.955,.82),fond,voile),1.); return; }
 float gr=(g1(floor(gl_FragCoord.xy/1.5))-.5);
 if(c.a>0.){
  float o=0.;
  if(ao>0.){ vec3 P=pos(q,c.a), N=normalize(vue*n); float R=mix(1.6,2.4,dedans), rp=clamp(R*c.a/tanV*.5,.004,.11), ph=g1(gl_FragCoord.xy)*6.283;
   for(int i=0;i<NAO;i++){ float k=(float(i)+.5)/float(NAO), t=ph+float(i)*2.4; vec2 d=vec2(cos(t)/aspect,sin(t))*rp*sqrt(k); float za=texture2D(A,q+d).a; if(za<=0.) continue; vec3 V=pos(q+d,za)-P; float vv=dot(V,V); o+=max(0.,dot(V,N)-.03*R*.3)/(sqrt(vv)+.08)*smoothstep(R*R*1.6,0.,vv); }
   o=clamp(o/float(NAO)*1.9,0.,1.)*ao; }
  float t=abs(c.r)*(1.-o*mix(.62,.46,dedans));
  vec3 papier=mix(vec3(.115,.085,.085),vec3(.985,.968,.945),clamp(t,0.,1.05)), sang=mix(vec3(.13,.035,.04),vec3(.66,.24,.25),clamp(t,0.,1.));
  col=c.r<0.?sang:papier; col+=gr*.02;
 }
 col=mix(col,c.a>0.?vec3(.17,.125,.125):vec3(.17,.09,.09),enc);
 gl_FragColor=vec4(mix(col,fond,voile),1.);
}`;

/* lissage final des traits (principe FXAA) */
const LISSE = `precision highp float; varying vec2 q; uniform sampler2D A, H; uniform vec2 px; uniform float or; float y(vec2 u){ return dot(texture2D(A,u).rgb,vec3(.3,.59,.11)); }
void main(){ float a=y(q+px*vec2(-1.,-1.)), b=y(q+px*vec2(1.,-1.)), c=y(q+px*vec2(-1.,1.)), d=y(q+px*vec2(1.,1.)), m=y(q), lo=min(m,min(min(a,b),min(c,d))), hi=max(m,max(max(a,b),max(c,d)));
 vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03,.008); v=clamp(v/(min(abs(v.x),abs(v.y))+r),-6.,6.)*px;
 vec3 A1=.5*(texture2D(A,q+v*(1./3.-.5)).rgb+texture2D(A,q+v*(2./3.-.5)).rgb), B1=A1*.5+.25*(texture2D(A,q-v*.5).rgb+texture2D(A,q+v*.5).rgb); float l=dot(B1,vec3(.3,.59,.11));
 vec3 col=l<lo||l>hi?A1:B1; float h=texture2D(H,q).r; col=mix(col,vec3(1.,.80,.46),clamp(1.-exp(-h*3.4),0.,1.)*or*(1.-.55*smoothstep(.93,.97,l))); gl_FragColor=vec4(col,1.); }`;

/* lueur des lampes et des cierges : on isole les flammes, on les étale en petit format, en deux passes */
const LUEUR = `precision highp float; varying vec2 q; uniform sampler2D A; uniform vec2 pas; uniform float prise;
void main(){ float s=0., p=0.; for(int i=0;i<24;i++){ float k=(float(i)+.5)/24., t=float(i)*2.39996; vec2 d=vec2(cos(t),sin(t))*sqrt(k)*pas; float g=exp(-3.2*k), v=texture2D(A,q+d).r; s+=g*(prise>.5?smoothstep(1.3,1.9,v):v); p+=g; } gl_FragColor=vec4(s/p,0.,0.,1.); }`;

export class Rendu {
  constructor(hote, { leger = false } = {}) {
    this.leger = leger; const r = this.r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = true; r.setClearColor(0x000000, 0); this.dpr = min2(devicePixelRatio || 1, leger ? 1.6 : 2);
    hote.insertBefore(r.domElement, hote.firstChild); this.toile = r.domElement;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(50, 1, .15, 700);
    const T = this.T = leger ? 2048 : 4096, d = new THREE.DepthTexture(T, T); d.compareFunction = THREE.LessEqualCompare; d.type = THREE.UnsignedIntType; d.minFilter = d.magFilter = THREE.LinearFilter;
    this.carte = new THREE.WebGLRenderTarget(T, T, { depthTexture: d, depthBuffer: true });
    this.soleil = new THREE.OrthographicCamera(-66, 66, 62, -52, 1, 300);
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, uniforms: { ombre: { value: d }, versOmbre: { value: new THREE.Matrix4() }, L: { value: new THREE.Vector3() }, plan: { value: new THREE.Vector3(1, 0, 0) }, recul: { value: 0 }, dedans: { value: 0 }, coupe: { value: 0 }, pasOmbre: { value: 1/T }, verrieres: { value: null }, ecrits: { value: null } } });
    this.matOmbre = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying float vM; void main(){ if(abs(vM-4.)<.5||vM>23.5) discard; gl_FragColor=vec4(1.); }', side: THREE.DoubleSide });
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.enc = new THREE.ShaderMaterial({ vertexShader: PLEIN, fragmentShader: ENCRE, depthTest: false, depthWrite: false, defines: { NAO: leger ? 6 : 12, NAA: leger ? 2 : 4 }, uniforms: { A: { value: this.rt.texture }, px: { value: new THREE.Vector2() }, trait: { value: 1 }, tanV: { value: 1 }, aspect: { value: 1 }, ao: { value: 1 }, voile: { value: 0 }, dedans: { value: 0 }, vue: { value: new THREE.Matrix3() }, fond: { value: new THREE.Color(0x4a1518).convertLinearToSRGB() } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1,-1,0, 3,-1,0, -1,3,0]), 3)); const e = new THREE.Mesh(g, this.enc); e.frustumCulled = false; this.ecran = new THREE.Scene(); this.ecran.add(e); this.plein = e; this.cam2 = new THREE.Camera(); this.rt2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.lis = new THREE.ShaderMaterial({ vertexShader: PLEIN, fragmentShader: LISSE, depthTest: false, depthWrite: false, uniforms: { A: { value: this.rt2.texture }, H: { value: null }, or: { value: 0 }, px: { value: new THREE.Vector2() } } });
    const h = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.h1 = h(); this.h2 = h(); this.lue = new THREE.ShaderMaterial({ vertexShader: PLEIN, fragmentShader: LUEUR, depthTest: false, depthWrite: false, uniforms: { A: { value: null }, pas: { value: new THREE.Vector2() }, prise: { value: 1 } } }); this.lis.uniforms.H.value = this.h2.texture;
    this.eclaire([.86, .74, .30]);
  }
  /* planche des verrières, en niveaux de gris */
  async vitraux(url) { const t = await new THREE.TextureLoader().loadAsync(url); t.format = THREE.RedFormat; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = min2(8, this.r.capabilities.getMaxAnisotropy()); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; this.mat.uniforms.verrieres.value = t; }
  eclaire(l) { const v = new THREE.Vector3(...l).normalize(), s = this.soleil; s.position.set(0, 18, 10).addScaledVector(v, 150); s.lookAt(0, 18, 10); s.updateMatrixWorld(); s.updateProjectionMatrix(); this.mat.uniforms.L.value.copy(v); this.mat.uniforms.versOmbre.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse); this.aOmbrer = true; }
  charge(groupes) { this.g = groupes; for (const k of ENS) if (groupes[k]) this.scene.add(groupes[k]); this.aOmbrer = true; }
  taille(w, h) { this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); const W = Math.round(w*this.dpr), H = Math.round(h*this.dpr); this.rt.setSize(W, H); this.rt2.setSize(W, H); for (const t of [this.h1, this.h2]) t.setSize(Math.max(4, W >> 2), Math.max(4, H >> 2)); this.lis.uniforms.px.value.set(1/W, 1/H); this.camera.aspect = w/h; this.enc.uniforms.px.value.set(1/W, 1/H); this.enc.uniforms.trait.value = max2(.75, this.dpr*.55); this.enc.uniforms.aspect.value = w/h; this.camera.updateProjectionMatrix(); }
  /* relevé des obstacles : une tranche de l'intérieur entre deux hauteurs, vue de dessus et un peu penchée pour que les parois droites y laissent leur trace ; cases de 10 cm, x de -20 à 20, z de -28 à 50 */
  obstacles(y0, y1) { const W = 400, H = 780, t = new THREE.WebGLRenderTarget(W, H), c = new THREE.Camera(), b = new Uint8Array(W*H*4), o = new Uint8Array(W*H), r = this.r, m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), ym = (y0+y1)/2, k = .13/(y1-y0); this.scene.overrideMaterial = m; r.setRenderTarget(t);
    for (const [a, d] of [[k, k], [-k, k]]) { c.projectionMatrix.set(1/20, a/20, 0, -a*ym/20, 0, d/39, 1/39, (-11-d*ym)/39, 0, -2/(y1-y0), 0, (y1+y0)/(y1-y0), 0, 0, 0, 1); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); r.clear(); r.render(this.scene, c); r.readRenderTargetPixels(t, 0, 0, W, H, b); for (let i = 0; i < W*H; i++) if (b[4*i+3] > 0 && b[4*i] > 0) o[i] = 1; }
    this.scene.overrideMaterial = null; r.setRenderTarget(null); t.dispose(); m.dispose(); return o; }
  /* ou : 'dehors' | 'dedans' | 'haut' (comble, beffroi) | 'coupe' */
  ou(o) { const v = { murs: 1, ext: o !== 'dedans', int: o === 'dedans' || o === 'coupe', haut: o === 'haut' || o === 'coupe', masque: o === 'dehors', jour: o === 'haut' }; for (const k in v) if (this.g[k]) this.g[k].visible = !!v[k]; const u = this.mat.uniforms; u.dedans.value = this.enc.uniforms.dedans.value = v.int && o !== 'coupe' || o === 'haut' ? 1 : o === 'coupe' ? .62 : 0; u.coupe.value = o === 'coupe' ? 1 : 0; }
  dessine() {
    const { r, scene, camera } = this;
    if (this.aOmbrer) { const v = ENS.map(k => this.g[k]?.visible); for (const k of ENS) if (this.g[k]) this.g[k].visible = k === 'murs' || k === 'ext'; scene.overrideMaterial = this.matOmbre; r.setRenderTarget(this.carte); r.clear(); r.render(scene, this.soleil); scene.overrideMaterial = null; ENS.forEach((k, i) => { if (this.g[k]) this.g[k].visible = v[i]; }); this.aOmbrer = false; }
    camera.updateMatrixWorld(); const u = this.enc.uniforms; u.tanV.value = Math.tan(camera.fov*Math.PI/360); u.vue.value.setFromMatrix4(camera.matrixWorldInverse);
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); r.setRenderTarget(this.rt2); this.plein.material = this.enc; r.render(this.ecran, this.cam2); const L = this.lis.uniforms; L.or.value = this.g.int.visible || this.g.haut?.visible ? .50*(1-u.voile.value) : 0;
    if (L.or.value > .01) { const l = this.lue.uniforms, a = camera.aspect; this.plein.material = this.lue; l.A.value = this.rt.texture; l.prise.value = 1; l.pas.value.set(.016/a, .016); r.setRenderTarget(this.h1); r.render(this.ecran, this.cam2); l.A.value = this.h1.texture; l.prise.value = 0; l.pas.value.set(.055/a, .055); r.setRenderTarget(this.h2); r.render(this.ecran, this.cam2); }
    r.setRenderTarget(null); this.plein.material = this.lis; r.render(this.ecran, this.cam2);
  }
}
const min2 = Math.min, max2 = Math.max;
