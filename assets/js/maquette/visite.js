/* La visite libre : lieux, flèches au sol, petit plan, et les rares apparitions de quelques personnages de l'histoire de l'église.
   Aucun effet près des autels ni des objets du culte : les personnages ne paraissent qu'aux endroits de la liste PERSONNES. */
import * as THREE from 'three';
import { pilesNef, abside, chap } from './plan.js';
import { vis } from './chene.js';
import { sculpture, chargeFantomes } from './sculptures.js';
const { PI, sin, cos, atan2, hypot, max, min, abs } = Math;
const vers = (a, b) => atan2(b[0]-a[0], -(b[1]-a[1]));   /* cap pour regarder de a vers b (0 = vers le chœur) */
/* p : place au sol ; l : cap ; t : tangage ; n : étage (1 tribune, 2 charpente, 3 beffroi) ; plan : place du point sur le petit plan */
export const LIEUX = {
  porche: { nom: 'L’entrée', p: [0, 44.0], l: 0, t: .10 }, fond: { nom: 'Le fond de la nef', p: [0, 38.6], l: 0, t: .09 },
  fonts: { nom: 'Les fonts baptismaux', p: [-6.7, 38.2], l: -PI/2, t: .06 }, morts: { nom: 'L’autel de 1914-1918', p: [6.7, 38.2], l: PI/2, t: .06 },
  tour: { nom: 'L’escalier de la tour', p: [9.0, 44.4], l: vers([9.0, 44.4], [6.3, 47.66]), t: .0 }, tribune: { nom: 'La tribune de l’orgue', p: [2.7, 39.7], l: vers([2.7, 39.7], [0, 38.9]), t: -.30, n: 1 },
  console: { nom: 'La console du grand orgue', p: [0, 40.05], l: 0, t: -.30, n: 1 },
  nef: { nom: 'La nef', p: [0, 24.6], l: 0, t: .10 }, chaire: { nom: 'La chaire', p: [.3, 17.6], l: vers([.3, 17.6], [-5, 13.1]), t: .18 },
  basG: { nom: 'Le bas-côté gauche', p: [-8.6, 25.6], l: vers([-8.6, 25.6], [-11.5, 28.1]), t: .04 }, basD: { nom: 'Le bas-côté droit', p: [8.2, 29.2], l: 0, t: .06 },
  croisee: { nom: 'La croisée', p: [0, 2.6], l: 0, t: .12 }, est: { nom: 'Le bras est', p: [-14.5, .3], l: -PI/2, t: .16 }, ouest: { nom: 'Le bras ouest', p: [14.5, -.6], l: PI/2, t: .16 },
  trouillet: { nom: 'Monseigneur Trouillet', p: [15.3, .9], l: PI, t: .10 }, choeur: { nom: 'Le chœur', p: [0, -7.6], l: 0, t: .20 },
  sacG: { nom: 'La sacristie est', p: [-8.6, -6.2], l: vers([-8.6, -6.2], [-11.4, -7.7]), t: .04 }, sacD: { nom: 'La sacristie ouest', p: [8.6, -6.2], l: vers([8.6, -6.2], [11.4, -7.7]), t: .04 },
  chevet: { nom: 'Le déambulatoire', p: [0, -24.6], l: 0, t: .08 }, orgueC: { nom: 'L’orgue de chœur', p: [0, -22.3], l: PI, t: .14 },
  charpente: { nom: 'La charpente', p: [.95, 33], l: 0, t: .10, n: 2, plan: [17.4, 27] }, campanile: { nom: 'Sous le campanile', p: [2.55, 2.55], l: vers([2.55, 2.55], [0, 0]), t: .20, n: 2, plan: [17.4, 13] },
  bourdon: { nom: 'Le bourdon', p: [0, 42.05], l: PI, t: .34, n: 3, plan: [17.4, 37] }, cloches: { nom: 'Les cloches anciennes', p: [0, 47.95], l: 0, t: .30, n: 3, plan: [17.4, 46] }
};
const LIENS = [['porche', 'fond'], ['fond', 'nef'], ['fond', 'fonts', [-3, 37.9]], ['fond', 'morts', [3, 37.9]], ['morts', 'tour', [8.7, 41]], ['tour', 'tribune', 'vis'], ['tribune', 'console', [1.9, 40.0]], ['console', 'charpente', 'saut', [-4.4, 39.9], [.95, 36.4]], ['charpente', 'campanile', [.95, 4], [1.5, 2.8]], ['charpente', 'bourdon', 'saut', [.95, 36.4], [2.95, 43.4]], ['bourdon', 'cloches', [-2.95, 42.2], [-2.95, 47.8]], ['nef', 'chaire'], ['chaire', 'croisee'],
  ['fonts', 'basG', [-8.8, 33]], ['morts', 'basD', [8.3, 34.5], [8.0, 31]], ['basG', 'est', [-10.0, 17], [-10.0, 12.5], [-9.6, 4.6], [-12.6, 3.4], [-14.3, 2.7]], ['basD', 'ouest', [8.4, 24], [9.2, 14], [9.75, 8.2], [9.6, 4.4], [12.4, 3.05], [13.95, 2.7]], ['croisee', 'est', [-6.2, 3.35], [-12.6, 3.35], [-14.2, 2.6]], ['croisee', 'ouest', [6.2, 3.3], [12.4, 3.05], [13.95, 2.7]], ['ouest', 'trouillet'], ['croisee', 'choeur', [2.1, -1.8], [2.1, -5.4]],
  ['est', 'sacG', [-14.2, -2.1], [-13.4, -2.72], [-12.5, -3.1], [-9.4, -3.6]], ['ouest', 'sacD', [14.2, -2.1], [13.4, -2.72], [12.5, -3.1], [9.4, -3.6]], ['sacG', 'chevet', [-8.7, -14], [-7.6, -19.8], [-4.3, -23.4]], ['sacD', 'chevet', [8.7, -14], [7.6, -19.8], [4.3, -23.4]], ['chevet', 'orgueC']];
export const VOISINS = {}; for (const k in LIEUX) VOISINS[k] = []; /* « saut » : par un escalier qu'on ne montre pas ; les deux points sont les portes, d'un côté et de l'autre */ for (const [a, b, ...v] of LIENS) { if (v[0] === 'saut') { VOISINS[a].push([b, [v[1]], true]); VOISINS[b].push([a, [v[2]], true]); continue; } VOISINS[a].push([b, v]); VOISINS[b].push([a, v.slice().reverse()]); }
/* chemin d'un étage à l'autre par la vis de la tour droite : deux tronçons, le milieu de la montée passe dans le fondu */
export function chemin(monte, depart, arrivee) {
  const { x, z, H, tours } = vis, r = .50, tour = (a, b, n) => Array.from({ length: n+1 }, (_, i) => { const u = (a+(b-a)*i/n)/tours, t = u*tours*2*PI; return [x+cos(t)*r, u*H, z+sin(t)*r]; });
  const bas = [[7.3, 0, z], [6.2, 0, z], ...tour(.06, 1.15, 14)], haut = [...tour(tours-1.1, tours-.06, 14), [6.2, H, z], [7.4, H, z-.2], [8.2, H, 45.6], [6.2, H, 45.0], [4.9, H, 44.2], [4.66, H, 42.2], [4.95, H, 41.0], [4.4, H, 39.9]];
  return monte ? [[depart, ...bas], [...haut, arrivee]] : [[depart, ...haut.slice().reverse()], [...bas.slice().reverse(), arrivee]];
}

/* ---- flèches peintes sur le sol ----
   De vraies marques posées dans la scène, à leur place le long du chemin : elles ne bougent pas quand on tourne la tête, un pilier ou une chaise les cache,
   et la peinture se multiplie avec le pavé, dont les joints et les ombres restent visibles. Un calque transparent, au-dessus, reçoit le clic et le clavier.
   Un lieu hors du champ garde un bouton au bord de l'écran. */
const NS = 'http://www.w3.org/2000/svg', el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const LARG = 1.55, LONG = 2.75, PX = 340;
function marque(nom, police) {
  const c = document.createElement('canvas'), w = c.width = Math.round(LARG*PX), h = c.height = Math.round(LONG*PX), x = c.getContext('2d'), mots = nom.split(' '); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `700 100px ${police}`;
  let L = [nom]; for (let i = 1; i < mots.length; i++) { const d = [mots.slice(0, i).join(' '), mots.slice(i).join(' ')], m = l => max(...l.map(t => x.measureText(t).width)); if (nom.length > 12 && m(d) < m(L)*.86) L = d; }
  const t = min(84, 96*w/max(...L.map(q => x.measureText(q).width))), haut = 1.75; x.font = `700 ${t}px ${police}`; L.forEach((q, i) => { x.save(); x.translate(w/2, h-18-(L.length-1-i)*t*haut*1.02); x.scale(1, haut); x.fillText(q, 0, 0); x.restore(); });
  const y0 = h-18-L.length*t*haut*1.02-34, pas = min(190, (y0-10)/3); for (let i = 0; i < 3; i++) { const y = y0-i*pas, a = 138, b = pas*.60, e = pas*.42; x.globalAlpha = [.55, .78, 1][i]; x.beginPath(); x.moveTo(w/2-a, y); x.lineTo(w/2, y-b); x.lineTo(w/2+a, y); x.lineTo(w/2+a, y-e); x.lineTo(w/2, y-b-e); x.lineTo(w/2-a, y-e); x.fill(); }
  const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; return T;
}
const VF = 'varying vec2 q; varying float vZ; void main(){ q=uv; vec4 c=viewMatrix*modelMatrix*vec4(position,1.); vZ=-c.z; gl_Position=projectionMatrix*c; }';
const FF = `precision highp float; varying vec2 q; varying float vZ; uniform sampler2D A, dessin; uniform vec2 taille; uniform float a, sur, clair;
void main(){ float d=texture2D(A,gl_FragCoord.xy/taille).a; if(d>1.014/vZ) discard; float k=texture2D(dessin,q).a*a; vec3 encre=mix(vec3(.40,.09,.12),vec3(.62,.10,.14),sur);
 gl_FragColor=clair>.5?vec4(mix(vec3(.93,.86,.74),vec3(1.,.80,.48),sur),k*.92):vec4(mix(vec3(1.),encre,k*.94),1.); }`;
export class Fleches {
  constructor(hote, clic, rendu, change) {
    this.R = rendu; this.hote = hote; this.clic = clic; this.change = change; this.m = new Map(); this.v = new THREE.Vector3(); this.scene = new THREE.Scene(); this.taille = { value: new THREE.Vector2() }; this.geo = new THREE.PlaneGeometry(LARG, LONG).rotateX(-PI/2);
    this.svg = el('svg', { class: 'fleches', role: 'group', 'aria-label': 'Aller plus loin' }); this.bords = ['g', 'd'].map(c => { const d = document.createElement('div'); d.className = 'bord-lieux ' + c; return d; }); hote.append(this.svg, ...this.bords); this.police = getComputedStyle(document.body).getPropertyValue('--g') || 'sans-serif';
  }
  cree(id, nom, clair) {
    const u = { A: { value: this.R.rt.texture }, dessin: { value: marque(nom, this.police) }, taille: this.taille, a: { value: 0 }, sur: { value: 0 }, clair: { value: clair ? 1 : 0 } };
    const o = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({ vertexShader: VF, fragmentShader: FF, uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: clair ? THREE.NormalBlending : THREE.MultiplyBlending })); o.frustumCulled = false; this.scene.add(o);
    const va = e => { e.preventDefault(); e.stopPropagation(); this.clic(id); }, sur = v => () => { u.sur.value = v; this.change(); }, g = el('polygon', { class: 'prise', role: 'button', tabindex: 0, 'aria-label': 'Aller : ' + nom });
    g.addEventListener('click', va); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') va(e); }); for (const [n, v] of [['pointerenter', 1], ['pointerleave', 0], ['focus', 1], ['blur', 0]]) g.addEventListener(n, sur(v));
    const b = document.createElement('button'); b.type = 'button'; b.textContent = nom; b.addEventListener('click', va); const r = { o, u, g, b }; this.m.set(id, r); return r;
  }
  ote(id) { const r = this.m.get(id); if (r.g === document.activeElement || r.b === document.activeElement) this.hote.querySelector('canvas').focus({ preventScroll: true }); r.g.remove(); r.b.remove(); this.scene.remove(r.o); r.u.dessin.value.dispose(); r.o.material.dispose(); this.m.delete(id); }
  /* cibles : [{ id, nom, ch : le chemin, point de départ compris }] ; sol(x, z) : hauteur du pavé ; t : hauteur du regard dans ce lieu. Renvoie vrai tant qu'une marque apparaît. */
  place(cibles, cam, m, W, H, dt, sol, t, calme) {
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); const ui = W < 700 ? 185 : 96, r0 = min(5.2, max(2.0, 1.7/Math.tan(min(1.2, max(.3, Math.atan(Math.tan(cam.fov*PI/360)*(1-2*ui/H))-t))))), poses = []; let bouge = false;
    for (const c of cibles) {
      const S = []; let l = 0; for (let i = 1; i < c.ch.length; i++) { const d = hypot(c.ch[i][0]-c.ch[i-1][0], c.ch[i][1]-c.ch[i-1][1]); if (d > .01) S.push([l, d, c.ch[i-1], c.ch[i]]); l += d; } if (!S.length) continue;
      const en = q => { const e = S.find(([a, d]) => q <= a+d) || S[S.length-1], u = (q-e[0])/e[1]; return [e[2][0]+(e[3][0]-e[2][0])*u, e[2][1]+(e[3][1]-e[2][1])*u, atan2(e[3][0]-e[2][0], -(e[3][1]-e[2][1]))]; };
      let q = min(r0+LONG/2, max(LONG/2+.35, l-.4)), p = en(q); for (let k = 0; k < 2 && poses.some(o => hypot(o[0]-p[0], o[1]-p[1]) < 1.7) && q+1.9 < l; k++) p = en(q += 1.9); poses.push(p); c.pose = p;
    }
    const vus = new Set(), coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const c of cibles) { if (!c.pose) continue; vus.add(c.id); const r = this.m.get(c.id) || this.cree(c.id, c.nom, m.n > 0), [x, z, cap] = c.pose, a = r.u.a; const y = sol(x, z); r.o.position.set(x, y, z); r.o.rotation.y = -cap; if (a.value < 1) { a.value = calme ? 1 : min(1, a.value+dt/.45); bouge = true; }
      const co = cos(cap), si = sin(cap), Q = coins.map(([i, j]) => { const u = i*LARG*.5, w = j*LONG*.5; this.v.set(x+co*u-si*w, y, z+si*u+co*w).project(cam); return [(this.v.x+1)/2*W, (1-this.v.y)/2*H, this.v.z]; });
      const X = (Q[0][0]+Q[1][0]+Q[2][0]+Q[3][0])/4, Y = (Q[0][1]+Q[1][1]+Q[2][1]+Q[3][1])/4, dedans = Q.every(q => q[2] < 1) && X > 30 && X < W-30 && Y > 50 && Y < H-ui*.8;
      if (dedans) { r.g.setAttribute('points', Q.map(q => q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')); if (r.g.parentNode !== this.svg) this.svg.append(r.g); if (r.b.parentNode) { const f = r.b === document.activeElement; r.b.remove(); if (f) r.g.focus({ preventScroll: true }); } }
      else { const d = cap0(x-m.x, z-m.z)-m.lacet, e = atan2(sin(d), cos(d)), b = this.bords[e < 0 ? 0 : 1]; r.b.dataset.sens = abs(e) < .5 ? 'devant' : abs(e) > 2.3 ? 'derriere' : ''; if (r.b.parentNode !== b) { const f = r.g === document.activeElement; b.append(r.b); if (f) r.b.focus({ preventScroll: true }); } if (r.g.parentNode) { r.g.remove(); r.u.sur.value = 0; } } }
    for (const id of [...this.m.keys()]) if (!vus.has(id)) this.ote(id); return bouge;
  }
  dessine() { if (!this.m.size) return; const r = this.R.r; r.getDrawingBufferSize(this.taille.value); r.autoClear = false; r.render(this.scene, this.R.camera); r.autoClear = true; }
}
const cap0 = (x, z) => atan2(x, -z);

/* ---- petit plan : on touche un lieu, on y va ---- */
export class Plan {
  constructor(hote, clic) {
    const s = this.svg = el('svg', { class: 'petit-plan', viewBox: '-21 -34 42 86', role: 'img', 'aria-label': 'Plan de l’église : votre place et les lieux à visiter' }), c = chap.flat().map(p => p.join(' '));
    s.append(el('path', { class: 'mur', d: `M-12.2 49.4V5.95H-19.3V-5.95H-12.2V-16.1L${chap.slice().reverse().map(q => q.slice().reverse().map(p => p.join(' ')).join('L')).join('L')}L12.2 -16.1V-5.95H19.3V5.95H12.2V49.4H6.8A1.6 1.6 0 0 1 3.8 49.4H-3.8A1.6 1.6 0 0 1 -6.8 49.4Z` }));
    for (const [x, z] of [...pilesNef.slice(0, 8).flatMap(z => [[5.56, z], [-5.56, z]]), ...abside]) s.append(el('circle', { class: 'pile', cx: x, cy: z, r: .55 }));
    s.append(el('path', { class: 'monte', d: 'M17.4 13V46' })); this.pt = {}; for (const k in LIEUX) { const { p, nom, n, plan } = LIEUX[k], [x, y] = plan || [p[0], p[1]+(n ? 1.4 : 0)], o = el('circle', { class: 'lieu', cx: x, cy: y, r: 1.05 }), t = el('title'); t.textContent = nom; o.append(t); s.append(o); this.pt[k] = o; }
    this.moi = el('path', { class: 'moi', d: 'M0 -2.6L1.7 1.7L0 .8L-1.7 1.7Z' }); s.append(this.moi); hote.append(s);
    s.addEventListener('click', e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); let m = 1e9, k = null; for (const n in LIEUX) { const o = this.pt[n], d = hypot(o.cx.baseVal.value-q.x, o.cy.baseVal.value-q.y); if (d < m) { m = d; k = n; } } if (m < 7) clic(k); });
  }
  place(m, ici) { this.moi.setAttribute('transform', `translate(${m.x.toFixed(2)} ${m.z.toFixed(2)}) rotate(${(m.lacet*180/PI).toFixed(1)})`); if (ici !== this.ici) { this.pt[this.ici]?.classList.remove('ici'); this.pt[ici]?.classList.add('ici'); this.ici = ici; } }
}

/* ---- apparitions ---- quand : lieu où l'on arrive ; p : où la silhouette se tient */
const PERSONNES = [
  { n: 'morey', quand: 'fond', p: [0, 0, 29.5], t: 'Prosper Morey (1805-1886), l’architecte de Saint-Epvre' },
  { n: 'trouilletdebout', quand: 'basD', p: [8.7, 0, 22.6], t: 'Mgr Joseph Trouillet, le curé bâtisseur. Il repose dans le transept' },
  { n: 'empereur', quand: 'sacD', p: [10.5, 0, -10.6], t: 'François-Joseph, empereur d’Autriche. Il visita le chantier le 22 octobre 1867' },
  { n: 'merklin', quand: 'tour', p: [8.0, 0, 47.4], t: 'Joseph Merklin, facteur du grand orgue, médaille d’or à Paris en 1867' },
  { n: 'bruckner', quand: 'tribune', p: [-2.6, 12.2, 39.5], t: 'Anton Bruckner. Il joua ce grand orgue en 1869' }
];
const VS = `attribute vec4 nm; varying vec3 vN, vP; varying float vY, vM, vZ; void main(){ vY=position.y; vM=nm.w; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*nm.xyz); vec4 c=viewMatrix*w; vZ=-c.z; gl_Position=projectionMatrix*c; }`;
const FS = `precision highp float; varying vec3 vN, vP; varying float vY, vM, vZ; uniform sampler2D A; uniform vec2 taille; uniform float a, temps;
void main(){ float d=texture2D(A,gl_FragCoord.xy/taille).a; if(d>0.&&1./vZ<d-.0008) discard; vec3 v=normalize(cameraPosition-vP); float bord=pow(1.-abs(dot(normalize(vN),v)),1.5), clair=vM<19.5?.35:vM>22.5?.28:vM>21.5?-.10:.04;
 float bas=smoothstep(.0,.42,vY), onde=.92+.08*sin(vY*21.-temps*1.5); vec3 c=mix(vec3(.30,.10,.11)+clair,vec3(1.,.82,.50),clamp(bord*1.15,0.,1.)); gl_FragColor=vec4(c,a*bas*onde*mix(.46,.90,bord)); }`;
export class Apparitions {
  constructor(rendu, legende, calme) { this.R = rendu; this.legende = legende; this.calme = calme; this.vus = new Set(); this.apres = 25; this.scene = new THREE.Scene(); this.u = { A: { value: rendu.rt.texture }, taille: { value: new THREE.Vector2() }, a: { value: 0 }, temps: { value: 0 } };
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u, transparent: true, depthWrite: true }); this.voile = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u, colorWrite: false, depthWrite: true });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: this.u, vertexShader: 'varying vec2 q; varying float vZ; void main(){ q=uv*2.-1.; vec4 c=viewMatrix*modelMatrix*vec4(position,1.); vZ=-c.z; gl_Position=projectionMatrix*c; }', fragmentShader: 'precision highp float; varying vec2 q; varying float vZ; uniform sampler2D A; uniform vec2 taille; uniform float a; void main(){ float d=texture2D(A,gl_FragCoord.xy/taille).a; if(1./vZ<d*.93) discard; float r=length(q); gl_FragColor=vec4(1.,.80,.46,a*.34*pow(max(0.,1.-r),1.7)); }' }));
    this.t = -1; chargeFantomes().catch(e => console.warn('Apparitions :', e)); }
  /* une chance sur sept à l'arrivée dans un lieu, jamais deux fois la même personne, jamais deux de suite */
  arrive(lieu, now, force) { if (this.t >= 0 || (!force && (now/1000 < this.apres || Math.random() > 1/7))) return; const c = PERSONNES.find(p => p.quand === lieu && (force || !this.vus.has(p.n))), geo = c && sculpture(c.n); if (!geo) return;
    this.vus.add(c.n); this.c = c; this.t = 0; this.scene.clear(); this.corps = new THREE.Group(); for (const m of [this.voile, this.mat]) { const o = new THREE.Mesh(geo, m); o.renderOrder = m === this.mat ? 2 : 1; o.frustumCulled = false; this.corps.add(o); } this.corps.scale.setScalar(1.76); this.halo.renderOrder = 0; this.scene.add(this.halo, this.corps); }
  quitte() { this.t = -1; this.legende.classList.remove('vu'); }
  /* renvoie vrai tant qu'une silhouette est là */
  avance(dt, now, m, bouge) { if (this.t < 0) return false; this.t += dt; const { p, t } = this.c, d = hypot(p[0]-m.x, p[2]-m.z); if (d < 3.2 || this.t > 9 && this.t < 100) this.t = max(this.t, 9); const x = this.t; let a = min(1, max(0, (x-.6)/2.4))*(1-min(1, max(0, (x-9)/2.2))); if (x > 11.4) { this.quitte(); this.apres = now/1000+75; return true; }
    this.u.a.value = a*a*(3-2*a)*.92; this.u.temps.value = this.calme ? 0 : now/1000; this.corps.position.set(p[0], p[1]+(this.calme ? 0 : .03+.025*sin(now/1100)), p[2]); this.corps.rotation.y = atan2(m.x-p[0], m.z-p[2]); this.halo.position.set(p[0], p[1]+1.0, p[2]); this.halo.quaternion.copy(this.R.camera.quaternion); if (this.legende.textContent !== t) this.legende.textContent = t; this.legende.classList.toggle('vu', x > 1.6 && x < 10); return true; }
  dessine() { if (this.t < 0) return; const r = this.R.r; this.R.r.getDrawingBufferSize(this.u.taille.value); r.autoClear = false; r.clearDepth(); r.render(this.scene, this.R.camera); r.autoClear = true; }
}
