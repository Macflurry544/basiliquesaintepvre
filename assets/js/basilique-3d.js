/* Saint-Epvre en 3D : la maquette (assets/js/maquette/), son parcours au défilement et la visite libre.
   Repère : mètres ; Y = 0 au pavé de la nef ; X à droite en regardant le chœur ; Z vers la façade ; origine à la croisée. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Rendu } from './maquette/rendu.js';
import { construire } from './maquette/basilique.js';
import { reglage } from './maquette/outils.js';
import { chargeSculptures } from './maquette/sculptures.js';
import { LIEUX, VOISINS, chemin, Fleches, Plan, Apparitions } from './maquette/visite.js';

const $ = id => document.getElementById(id), { min, max, sin, cos, PI, abs, exp, hypot } = Math;
const balade = $('balade'), hote = $('scene'), charg = $('chargement'), chargTxt = $('chargement-txt'), chargBarre = $('chargement-barre'), jauge = $('jauge'), continuer = $('continuer');
const chapitres = [...document.querySelectorAll('.chap')];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calme) document.body.classList.add('sans-anim');
const tactile = matchMedia('(pointer: coarse)').matches, leger = tactile && min(screen.width, screen.height) < 900;

/* ---- Le parcours : un point de vue par chapitre. ou : dehors, dedans, coupe ; f : champ vertical ---- */
const V = [
  { ou: 'dehors', p: [122, 40, 110], c: [0, 31, 10], f: 48, l: .82 },        // l'île
  { ou: 'dehors', p: [9, 1.2, 73], c: [0, 8.6, 49], f: 50 },        // le portail
  { ou: 'dehors', p: [-26, 5, 84], c: [0, 27, 47], f: 52 },         // le pied de la tour
  { ou: 'dehors', p: [24, 36, 74], c: [0, 36, 45], f: 44 },         // le beffroi
  { ou: 'dehors', p: [19, 51, 65], c: [0, 49, 45], f: 46 },         // les clochetons
  { ou: 'dehors', p: [17, 72, 70], c: [0, 66, 45], f: 44 },         // la flèche
  { ou: 'dehors', p: [34, 20, 33], c: [5, 16, 17], f: 50 },         // les arcs-boutants
  { ou: 'dehors', p: [48, 9, 7], c: [18, 17, 0], f: 50 },           // le transept et la rose
  { ou: 'dehors', p: [40, 17, -52], c: [0, 13.5, -14], f: 46 },     // le chevet
  { ou: 'dehors', p: [21, 52, -29], c: [0, 36, 4], f: 48 },         // le campanile
  { ou: 'dedans', p: [0, 1.7, 39.6], c: [0, 9.2, 0], f: 66 },       // la nef
  { ou: 'dedans', p: [1.4, 2.0, 21], c: [-4.9, 5.0, 12.4], f: 56 }, // la chaire
  { ou: 'dedans', p: [0, 1.8, 10.6], c: [0, 24, -3.5], f: 70 },     // les voûtes
  { ou: 'dedans', p: [3.6, 1.75, 2.2], c: [-18.5, 11.2, -.2], f: 66 },// le transept
  { ou: 'dedans', p: [0, 2.3, 1.6], c: [0, 7.4, -14], f: 64 },      // le chœur
  { ou: 'dedans', p: [1.5, 2.15, -9.6], c: [-5.4, 3.5, -8.3], f: 64 },// les stalles
  { ou: 'dedans', p: [-9.1, 1.75, -9.2], c: [-5.4, 4.4, -24], f: 68 },// le déambulatoire
  { ou: 'dedans', p: [0, 2.6, 8], c: [0, 13.6, 41], f: 50 },        // le grand orgue
  { ou: 'coupe', p: [118, 36, 12], c: [0, 25, 11], f: 48, l: .88 },          // la coupe
  { ou: 'dehors', p: [.5, 178, 12.2], c: [0, 0, 11], f: 44 }        // la croix latine
];
/* passages d'un lieu à l'autre : où l'on va avant le fondu, d'où l'on repart après */
const PASSAGES = { 9: { sort: { p: [0, 2, 56], c: [0, 4, 30], f: 50, via: { p: [34, 26, 78], c: [0, 14, 48], f: 50 } }, entre: { p: [0, 1.7, 44.5], c: [0, 5, 20], f: 62 } }, 17: { sort: { p: [0, 7, 22], c: [0, 15, 41], f: 46 }, entre: { p: [66, 26, 12], c: [0, 20, 11], f: 50 } }, 18: { sort: { p: [84, 60, 11], c: [0, 20, 11], f: 50 }, entre: { p: [44, 110, 40], c: [0, 10, 11], f: 46 } } };
const N = V.length - 1, v3 = a => new THREE.Vector3(...a);
const REPERES = [
  { xyz: [0, 80.2, 45], t: 'Sommet de la flèche', s: '81,6 m au-dessus de la place', ou: 'dehors', chap: [4, 5] },
  { xyz: [0, 33.4, 18], t: 'Faîte de la nef', s: '33 m', ou: 'dehors', chap: [6, 6] },
  { xyz: [18.9, 36.2, 0], t: 'Bras ouest du transept', s: '40 m d’un bout à l’autre', ou: 'dehors', chap: [7, 7] },
  { xyz: [0, 54, 0], t: 'Campanile', s: '20 m', ou: 'dehors', chap: [9, 9] },
  { xyz: [0, 23.2, 8], t: 'Clef de voûte', s: '24 m', ou: 'dedans', chap: [12, 12] },
  { xyz: [0, 23.2, 41], t: 'Grand orgue', s: '', ou: 'coupe', chap: [18, 18] }, { xyz: [-3, 24.8, 0], t: 'Croisée', s: '24 m', ou: 'coupe', chap: [18, 18] }, { xyz: [0, 32.0, 23], t: 'Charpente', s: '', ou: 'coupe', chap: [18, 18] }, { xyz: [0, 38.6, 45], t: 'Beffroi', s: 'huit cloches', ou: 'coupe', chap: [18, 18] }, { xyz: [0, 13.2, -14.4], t: 'Maître-autel', s: '', ou: 'coupe', chap: [18, 18] }
];

const Fail = (a, b) => { charg.classList.add('erreur'); charg.firstChild.textContent = a; chargTxt.textContent = b; };
if (leger) reglage.rond = .6;
let R, G, besoin = true;
try { R = new Rendu(hote, { leger }); } catch (e) { console.error(e); Fail('La maquette ne peut pas s’afficher ici.', 'Votre navigateur ne propose pas la 3D (WebGL 2). Le reste de la page se lit normalement.'); }
if (R) demarre();

async function demarre() {
  chargTxt.textContent = 'Les sculptures et les vitraux'; chargBarre.style.width = '8%';
  for (const r of await Promise.allSettled([chargeSculptures(leger), R.vitraux(`/assets/3d/verrieres${leger ? '-leger' : ''}.webp?v=1`)])) if (r.status === 'rejected') console.warn('Maquette :', r.reason);
  try { G = await construire(R.mat, (t, nom) => { chargBarre.style.width = Math.round(30+t*70) + '%'; chargTxt.textContent = nom; }); } catch (e) { console.error(e); return Fail('La maquette n’a pas pu être construite.', 'Rechargez la page pour réessayer.'); }
  R.charge(G); taille(); new ResizeObserver(taille).observe(hote);
  /* le lieu est dessiné une fois caché, pour que la première entrée dans l'église ne saccade pas */
  R.ou('dedans'); const basse = R.obstacles(.30, 1.70), haute = R.obstacles(.80, 1.90); carte = (x, z) => { const k = (Math.floor((z+28)*10))*400+Math.floor((x+20)*10); return (abs(x) < 4.9 && z < -1.5 && z > -20.2 ? haute : basse)[k]; };
  for (const o of ['dedans', 'haut', 'coupe', 'dehors']) { R.ou(o); R.camera.position.set(0, 1.7, 39); R.camera.lookAt(0, 8, 0); R.dessine(); }
  charg.setAttribute('aria-hidden', 'true'); document.body.classList.add('pret'); mesure(); lisse = avancement; boucle(performance.now());
}

/* ---- Trajectoires : une courbe par lieu ---- */
const troncons = []; for (let i = 0; i <= N; i++) { const d = troncons[troncons.length-1]; if (d && d.ou === V[i].ou && !PASSAGES[i-1]) d.fin = i; else troncons.push({ ou: V[i].ou, deb: i, fin: i }); }
for (const t of troncons) { const l = V.slice(t.deb, t.fin+1); if (l.length > 1) { t.P = new THREE.CatmullRomCurve3(l.map(k => v3(k.p)), false, 'centripetal'); t.C = new THREE.CatmullRomCurve3(l.map(k => v3(k.c)), false, 'centripetal'); } }
const doux = u => u*u*(3-2*u), mel = (a, b, t) => a+(b-a)*t, pos = new THREE.Vector3(), cib = new THREE.Vector3();
/* l : part de la largeur gardée sur un écran étroit (1 = tout ce que montre un écran large) */
const LARGE = .62; let ample = LARGE, champ = 50, voile = 0, lieu = 'dehors', plongee = 0;
function regard(k) {
  /* k : position dans la suite des chapitres ; chaque chapitre garde un temps d'arrêt */
  k = min(N, max(0, k)); const i = min(N-1, Math.floor(k)), b = k-i, u = doux(min(1, max(0, (b-.14)/.72))); voile = 0; plongee = 0;
  const pas = PASSAGES[i]; ample = mel(V[i].l || LARGE, V[min(N, i+1)].l || LARGE, pas ? (u < .5 ? 0 : 1) : u);
  if (!pas) { const t = troncons.find(t => i >= t.deb && i < t.fin) || troncons.find(t => i >= t.deb && i <= t.fin); lieu = t.ou; const w = (i-t.deb+u)/(t.fin-t.deb); t.P.getPoint(w, pos); t.C.getPoint(w, cib); champ = mel(V[i].f, V[i+1].f, u); }
  else if (u < .5) { lieu = V[i].ou; const q = doux(u*2), s = pas.sort; trajet(V[i], s, q, s.via); voile = doux(max(0, (u-.36)/.14)); }
  else { lieu = V[i+1].ou; const q = 1-Math.pow(2-u*2, 2.2); trajet(pas.entre, V[i+1], q); voile = 1-doux(min(1, (u-.5)/.16)); }
  if (i === N-1 && u > .5 || k >= N) plongee = 1;
}
function trajet(a, b, t, via) { if (via) { const q = (x, y, z) => (1-t)*(1-t)*x + 2*t*(1-t)*y + t*t*z; pos.set(...[0,1,2].map(j => q(a.p[j], via.p[j], b.p[j]))); cib.set(...[0,1,2].map(j => q(a.c[j], via.c[j], b.c[j]))); } else { pos.set(...[0,1,2].map(j => mel(a.p[j], b.p[j], t))); cib.set(...[0,1,2].map(j => mel(a.c[j], b.c[j], t))); } champ = mel(a.f, b.f, t); }

/* ---- Cadre : le sujet s'écarte du texte (à droite sur ordinateur, vers le haut sur téléphone) ---- */
let W = 1, H = 1;
function taille() { W = hote.clientWidth; H = hote.clientHeight; if (!W || !H) return; R.taille(W, H); besoin = true; }
function cadre(f, decale) {
  const c = R.camera, portrait = W < H*.9; let v = f; if (portrait) { const large = 2*Math.atan(Math.tan(f*PI/360)*1.02)*180/PI; v = min(96, 2*Math.atan(Math.tan(large*PI/360)/(W/H)*ample)*180/PI); v = max(f, v); }
  c.fov = v; const dx = decale ? (portrait ? 0 : -W*.13) : 0, dy = decale ? (portrait ? H*.07 : H*.02) : 0; if (dx || dy) c.setViewOffset(W, H, dx, dy, W, H); else c.clearViewOffset(); c.updateProjectionMatrix();
}

/* ---- Étiquettes ---- */
const etiquettes = REPERES.map(r => { const el = document.createElement('div'); el.className = 'rep'; const b = document.createElement('b'); b.textContent = r.t; el.append(b); if (r.s) { const s = document.createElement('small'); s.textContent = r.s; el.append(s); } hote.append(el); return { el, r, v: v3(r.xyz) }; });
const proj = new THREE.Vector3();
function placeReperes(chap) { for (const e of etiquettes) { let vu = lieu === e.r.ou && voile < .05 && (libre ? libre === e.r.ou && lieu === 'coupe' : chap >= e.r.chap[0] && chap <= e.r.chap[1]); if (vu) { proj.copy(e.v).project(R.camera); const x = (proj.x+1)/2*W, y = (1-proj.y)/2*H; vu = proj.z < 1 && x > 70 && x < W-70 && y > 96 && y < H-70; if (vu) e.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } e.el.classList.toggle('vu', vu); } }

/* ---- Défilement ---- */
let avancement = 0, lisse = 0, dernier = performance.now(), anim = null, libre = null;
function mesure() { const r = balade.getBoundingClientRect(); avancement = min(1, max(0, -r.top/(r.height-innerHeight))); besoin = true; }
addEventListener('scroll', () => { mesure(); dernier = performance.now(); if (!anim) continuer.classList.remove('vu'); }, { passive: true });
addEventListener('resize', mesure);
function versEtape(k) { const r = balade.getBoundingClientRect(), h = r.height-innerHeight, d = scrollY, c = scrollY+r.top+h*min(1, k/N), t0 = performance.now(), T = calme ? 1 : 3000; cancelAnimationFrame(anim); (function pas(now) { const u = min(1, max(0, (now-t0)/T)); scrollTo({ top: d+(c-d)*doux(u), behavior: 'instant' }); if (u < 1) anim = requestAnimationFrame(pas); else { anim = null; dernier = performance.now(); } })(t0); }
for (const e of ['wheel', 'touchstart']) addEventListener(e, () => { if (anim) { cancelAnimationFrame(anim); anim = null; } }, { passive: true });
continuer.addEventListener('click', () => { continuer.classList.remove('vu'); versEtape(Math.floor(avancement*N+.35)+1); });

/* ---- Visite libre : tourner autour, marcher dedans, déplacer la coupe ---- */
const orbite = R && new OrbitControls(R.camera, R.toile); if (orbite) { orbite.enabled = false; orbite.enableDamping = !calme; orbite.dampingFactor = .08; orbite.maxPolarAngle = PI*.56; orbite.minDistance = 14; orbite.maxDistance = 230; orbite.addEventListener('change', () => besoin = true); }
const marche = { x: 0, z: 34, n: 0, lacet: 0, tangage: .12, va: 0, cote: 0, vx: 0, vz: 0, champ: 68 }, touches = new Set();
const PILES = []; for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) PILES.push([s*5.56, 5.5+k*5.03, .95]); for (const [x, z] of [[5.56,-5.5],[5.56,-11],[5.56,-15.9],[4.5,-19.5],[1.65,-21.6]]) PILES.push([s*x, z, .85]); PILES.push([s*12.15, 5.56, .9], [s*12.15, -5.56, .9]); } PILES.push([-5, 13.1, 1.1], [0, -13.8, 2.6], [0, -5.1, 1.5], [0, -17.4, 1.8]);
const PILES_HAUT = { 1: [[0, 38.95, .95]], 2: Array.from({ length: 8 }, (_, k) => [Math.cos((k+.5)*PI/4)*1.92, sin((k+.5)*PI/4)*1.92, .42]), 3: [] };
let carte = null; const bloque = (x, z) => { if (!carte || marche.n) return false; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i*i+j*j < 7 && carte(x+i*.1, z+j*.1)) return true; return false; };
/* les lieux où l'on peut marcher : nef, transept, chœur et déambulatoire, porche ; à l'étage, la tribune ; plus haut, les planches du comble et le tour des cloches */
const permis = (x, z, n = marche.n) => { const a = abs(x); if (n === 1) return a < 4.1 && z > 38.7 && z < 40.2; if (n === 2) return a < 2.9 && abs(z) < 2.9 || abs(x-.95) < .34 && z > -15 && z < 35.6 || abs(z-.9) < .34 && a < 16.4; if (n === 3) { const d = max(a, abs(z-45)); return d > 2.72 && d < 3.12; } if (z > 40.4) return z < 46.2 && a < 1.9 || x > 6.9 && x < 11 && z < 47.4; if (z > 5.4) return a < 10.1; if (z > -5.4) return a < 16.6 && !(a > 13.2 && abs(z) > 3.2); if (z > -16) return a < 11 && !(a > 3.6 && a < 6.2); return hypot(x, (z+16)*.96) < 9.6; };
const ETAGE = 12.2, sol = (x, z, n = marche.n) => n === 3 ? 29.6 : n === 2 ? 25.24 : n ? ETAGE+(abs(x) < 1.15 && z > 39.3 ? .6 : 0) : (abs(x) < 4.6 && z < -2.4 && z > -20) ? .5 : 0;
const BOUTONS = [...document.querySelectorAll('[data-lieu]')], curseur = $('curseur'), aide = $('aide-libre');
const AIDES = { dehors: 'Glisser : tourner · Molette ou pincer : approcher', dedans: tactile ? 'Glisser : regarder · Toucher une flèche au sol pour avancer' : 'Cliquer une flèche au sol pour avancer · Glisser : regarder', coupe: 'Glisser : tourner · Le curseur déplace la coupe' };
function entre(l) {
  libre = l; document.body.classList.toggle('libre', !!l); document.body.dataset.lieu = l || ''; BOUTONS.forEach(b => b.setAttribute('aria-pressed', b.dataset.lieu === l)); besoin = true; if (orbite) orbite.enabled = l === 'dehors' || l === 'coupe';
  voyage = null; fantomes?.quitte(); if (!l) { R.toile.removeAttribute('tabindex'); mesure(); return; }
  aide.textContent = AIDES[l]; aide.classList.remove('passe'); clearTimeout(entre.t); entre.t = setTimeout(() => aide.classList.add('passe'), 7000); R.toile.tabIndex = 0; lieu = l; voile = 0; const c = R.camera; c.up.set(0, 1, 0);
  if (l === 'dehors') { c.position.set(118, 52, 108); orbite.target.set(0, 30, 11); orbite.update(); } else if (l === 'coupe') { c.position.set(122, 38, 13); orbite.target.set(0, 31, 11); orbite.update(); } else { Object.assign(marche, { x: LIEUX.fond.p[0], z: LIEUX.fond.p[1], y: undefined, n: 0, lacet: 0, tangage: LIEUX.fond.t, vx: 0, vz: 0 }); ici = 'fond'; ancre = null; if (!fleches) { const cl = document.createElement('p'); cl.className = 'apparition'; cl.setAttribute('role', 'status'); hote.append(cl); fleches = new Fleches(hote, va, R, () => besoin = true); plan = new Plan(hote, va); fantomes = new Apparitions(R, cl, calme); } }
}
/* ---- D'un lieu à l'autre ---- */
let enMarche = false, voyage = null, ici = 'fond', fleches = null, plan = null, fantomes = null; const choix = $('aller');
if (choix) { for (const k in LIEUX) choix.append(new Option(LIEUX[k].nom, k)); choix.addEventListener('change', () => { if (choix.value) va(choix.value); choix.value = ''; }); }
const courbe = P => new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal');
const libreLigne = (a, b) => { for (let i = 1; i < 12; i++) { const x = mel(a[0], b[0], i/12), z = mel(a[1], b[1], i/12); if (PILES.some(([u, w, r]) => hypot(x-u, z-w) < r*.8)) return false; } return true; };
function proche() { const m = marche; let d = 1e9, k = ici; for (const n in LIEUX) { const L = LIEUX[n]; if ((L.n || 0) !== m.n) continue; const e = hypot(L.p[0]-m.x, L.p[1]-m.z); if (e < d) { d = e; k = n; } } return [k, d]; }
/* les lieux qu'on peut gagner d'ici, avec le chemin à prendre ; les marques sont calées sur un point fixe, repris seulement quand on s'en éloigne */
let ancre = null;
function cibles() { const m = marche, [k, d] = proche(), o = [], pres = d < 2.4; if (!ancre || ancre.n !== m.n || pres !== ancre.pres || pres && ancre.k !== k || !pres && hypot(m.x-ancre.p[0], m.z-ancre.p[1]) > 1.8) ancre = { p: pres ? LIEUX[k].p : [m.x, m.z], n: m.n, k, pres }; const D = ancre.p;
  const ajoute = (id, ch) => { const p = ch[0], cap = Math.atan2(p[0]-D[0], -(p[1]-D[1])); if (!o.some(c => c.id === id)) o.push({ id, nom: LIEUX[id].nom, cap, ch: [D, ...ch] }); };
  if (!pres) ajoute(k, [LIEUX[k].p]); for (const [id, v, saut] of VOISINS[k]) { const ch = v[0] === 'vis' ? [m.n ? [4.4, 39.9] : [7.3, 47.66]] : saut ? v : [...v, LIEUX[id].p]; if (pres || libreLigne(D, ch[0])) ajoute(id, ch); } return o; }
function va(id) { const m = marche, L = LIEUX[id], [k] = proche(), lien = VOISINS[k].find(v => v[0] === id), Y = (x, z, n) => sol(x, z, n), D = [m.x, Y(m.x, m.z), m.z], A = [L.p[0], Y(L.p[0], L.p[1], L.n || 0), L.p[1]]; if (libre !== 'dedans') return; m.vx = m.vz = 0; besoin = true; R.toile.focus({ preventScroll: true });
  let T; if (lien && lien[1][0] === 'vis') T = chemin(!m.n, D, A).map((P, i) => ({ P, d: i ? 5.2 : 4.4, flou: i ? -1 : 1 })); else if ((lien && !lien[2] || k === id) && !calme) T = [{ P: [D, ...(lien ? lien[1] : []).map(([x, z]) => [x, Y(x, z), z]), A], flou: 0 }]; else T = null;
  if (calme || !T) { voyage = { saut: true, t: 0, id }; return; } for (const t of T) { t.c = courbe(t.P); t.l = t.c.getLength(); t.d ||= min(6.5, max(1.3, t.l/3.4)); } voyage = { T, i: 0, t: 0, id }; }
function arrivee(id) { const L = LIEUX[id]; Object.assign(marche, { x: L.p[0], z: L.p[1], n: L.n || 0, vx: 0, vz: 0 }); ici = id; voyage = null; voile = 0; fantomes.arrive(id, performance.now(), essai === id); }
const essai = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('apparition');
function voyager(dt) { const m = marche, v = voyage, L = LIEUX[v.id]; besoin = true; v.t += dt;
  if (v.saut) { const u = v.t/.45; if (u < 1) voile = doux(min(1, u)); else { if (!v.fait) { v.fait = true; Object.assign(m, { x: L.p[0], z: L.p[1], n: L.n || 0, lacet: L.l, tangage: L.t, y: undefined }); } voile = 1-doux(min(1, u-1)); if (u >= 2) arrivee(v.id); } return; }
  const e = v.T[v.i], w = min(1, v.t/e.d), u = doux(w), p = e.c.getPointAt(u), q = e.c.getPointAt(min(1, u+1.5/e.l)); m.x = p.x; m.z = p.z; m.y = 1.7+p.y; voile = e.flou > 0 ? doux(max(0, (w-.80)/.20)) : e.flou < 0 ? 1-doux(min(1, w/.16)) : 0;
  const fin = v.i === v.T.length-1 ? doux(min(1, max(0, (u-.55)/.45))) : 0, cap = hypot(q.x-p.x, q.z-p.z) > .05 ? Math.atan2(q.x-p.x, -(q.z-p.z)) : L.l, tour = (a, b) => Math.atan2(sin(b-a), cos(b-a)), but = cap+tour(cap, L.l)*fin; m.lacet += tour(m.lacet, but)*(1-exp(-dt*(e.flou ? 7 : 3.2+6*fin))); m.tangage += ((fin > .3 ? L.t : .06)-m.tangage)*(1-exp(-dt*2.4));
  if (w >= 1) { if (++v.i < v.T.length) v.t = 0; else arrivee(v.id); } }
const ouvre = () => { entre('dehors'); hote.scrollIntoView({ behavior: calme ? 'instant' : 'smooth', block: 'start' }); };
$('libre').addEventListener('click', ouvre); $('reprendre').addEventListener('click', () => entre(null)); BOUTONS.forEach(b => b.addEventListener('click', () => entre(b.dataset.lieu)));
curseur.addEventListener('input', () => besoin = true);
if (R) {
  let prise = null; const T = R.toile;
  T.addEventListener('pointerdown', e => { if (libre !== 'dedans' || voyage) return; prise = [e.clientX, e.clientY]; T.setPointerCapture(e.pointerId); T.focus({ preventScroll: true }); });
  T.addEventListener('pointermove', e => { if (!prise || libre !== 'dedans') return; const k = marche.champ/H*PI/180*1.25; marche.lacet -= (e.clientX-prise[0])*k; marche.tangage = min(1.35, max(-.9, marche.tangage+(e.clientY-prise[1])*k)); prise = [e.clientX, e.clientY]; besoin = true; });
  for (const n of ['pointerup', 'pointercancel']) T.addEventListener(n, () => prise = null);
  T.addEventListener('wheel', e => { if (libre !== 'dedans') return; e.preventDefault(); if (voyage) return; const d = -max(-60, min(60, e.deltaY))*.09; marche.vx += sin(marche.lacet)*d; marche.vz -= cos(marche.lacet)*d; const v = hypot(marche.vx, marche.vz); if (v > 7) { marche.vx *= 7/v; marche.vz *= 7/v; } besoin = true; }, { passive: false });
  const TOUCHES = { ArrowUp: 'h', KeyW: 'h', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'g', ArrowRight: 'd', KeyA: 'q', KeyD: 'e' };
  addEventListener('keydown', e => { if (libre && e.key === 'Escape') return entre(null); const t = TOUCHES[e.code]; if (libre !== 'dedans' || !t || e.metaKey || e.ctrlKey || e.altKey || /INPUT|BUTTON|A/.test(document.activeElement?.tagName) && document.activeElement !== T) return; e.preventDefault(); touches.add(t); besoin = true; });
  addEventListener('keyup', e => touches.delete(TOUCHES[e.code])); addEventListener('blur', () => touches.clear());
  const av = $('avancer'); av.addEventListener('pointerdown', e => { e.preventDefault(); touches.add('h'); av.setPointerCapture(e.pointerId); besoin = true; }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) av.addEventListener(n, () => touches.delete('h')); av.addEventListener('contextmenu', e => e.preventDefault());
}
function marcher(dt) {
  if (voyage) { voyager(dt); const m = marche, e = cos(m.tangage); if (m.y === undefined) m.y = 1.7+sol(m.x, m.z); pos.set(m.x, m.y, m.z); cib.set(m.x+sin(m.lacet)*e, m.y+sin(m.tangage), m.z-cos(m.lacet)*e); champ = m.champ; return; }
  const m = marche, a = (touches.has('h') ? 1 : 0)-(touches.has('b') ? 1 : 0), c = (touches.has('e') ? 1 : 0)-(touches.has('q') ? 1 : 0); if (touches.has('g')) m.lacet -= dt*1.3; if (touches.has('d')) m.lacet += dt*1.3;
  const S = 3.4, fx = (sin(m.lacet)*a+cos(m.lacet)*c)*S, fz = (-cos(m.lacet)*a+sin(m.lacet)*c)*S, k = 1-exp(-dt*7); m.vx += (fx-m.vx)*k; m.vz += (fz-m.vz)*k;
  let x = m.x+m.vx*dt, z = m.z+m.vz*dt; for (const [px, pz, r] of m.n ? PILES_HAUT[m.n] : PILES) { const d = hypot(x-px, z-pz); if (d < r && d > 1e-4) { x = px+(x-px)/d*r; z = pz+(z-pz)/d*r; } }
  const pris = bloque(m.x, m.z), ok = (u, w) => permis(u, w) && (pris || !bloque(u, w)); if (ok(x, z)) { m.x = x; m.z = z; } else if (ok(x, m.z)) m.x = x; else if (ok(m.x, z)) m.z = z;
  m.y = m.y === undefined ? 1.7+sol(m.x, m.z) : mel(m.y, 1.7+sol(m.x, m.z), 1-exp(-dt*8)); const e = cos(m.tangage); pos.set(m.x, m.y, m.z); cib.set(m.x+sin(m.lacet)*e, m.y+sin(m.tangage), m.z-cos(m.lacet)*e); champ = m.champ;
  enMarche = hypot(m.vx, m.vz) > .01 || touches.size > 0 || abs(m.y-1.7-sol(m.x, m.z)) > .002; if (enMarche) besoin = true;
}

/* ---- Boucle : on ne dessine que si quelque chose a bougé ---- */
let tPrec = performance.now(), segPrec = -1, lents = 0, rapides = 0, plein = R ? R.dpr : 1, vif = plein, repos = 0;
function qualite(ms) { /* appareil lent : on allège pendant le mouvement, on affine à l'arrêt */ if (ms > 180) return; /* onglet en veille */ if (ms > 30) { lents++; rapides = 0; } else { rapides++; if (rapides > 30) lents = 0; } if (lents > 10 && R.dpr > 1) { vif = R.dpr = max(1, R.dpr*.8); lents = 0; R.taille(W, H); } }
const peint = () => { R.dessine(); if (libre === 'dedans') { fleches?.dessine(); fantomes?.dessine(); } };
function boucle(now) {
  requestAnimationFrame(boucle); const brut = now-tPrec, dt = min(.1, max(.001, brut/1000)); tPrec = now;
  const r = hote.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  if (!libre) { const e = avancement-lisse; if (abs(e) > 1e-5) { lisse = calme ? avancement : lisse+e*(1-exp(-dt/.16)); besoin = true; } const inactif = now-dernier > 3800; continuer.classList.toggle('vu', inactif && avancement > .003 && avancement < .985 && !anim); }
  else if (libre === 'dedans') { if (fantomes?.avance(dt, now, marche)) besoin = true; if (besoin || touches.size || voyage || enMarche) marcher(dt); } else if (orbite.enabled) orbite.update();
  if (!besoin) { if (repos++ === 12 && R.dpr < plein) { R.dpr = plein; R.taille(W, H); peint(); } return; }
  if (repos === 0) qualite(brut); else if (R.dpr !== vif) { R.dpr = vif; R.taille(W, H); } repos = 0; besoin = false; const c = R.camera, u = R.mat.uniforms;
  let seg = 0; if (document.body.dataset.ou !== lieu) document.body.dataset.ou = lieu;
  if (!libre) {
    regard(lisse*N); seg = min(N, Math.floor(lisse*N+.5)); c.up.set(0, 1, 0); if (plongee) c.up.set(0, .02, -1); c.position.copy(pos); cadre(champ, true); c.lookAt(cib); u.recul.value = 0; jauge.style.setProperty('--p', lisse);
    if (seg !== segPrec) { segPrec = seg; chapitres.forEach((el, i) => { el.classList.toggle('on', i === seg); el.inert = i !== seg; if (i !== seg && el.classList.contains('ouvert')) { el.classList.remove('ouvert'); const b = el.querySelector('.lire-btn'); if (b) { b.setAttribute('aria-expanded', 'false'); b.firstChild.textContent = 'Lire '; } } }); }
  } else if (libre === 'dedans') { ample = LARGE; c.position.copy(pos); cadre(champ, false); c.lookAt(cib); c.updateMatrixWorld(); const [k, d] = proche(); if (!voyage && k !== ici && d < 1.6) { ici = k; fantomes.arrive(k, now, essai === k); } lieu = marche.n > 1 ? 'haut' : 'dedans'; if (fleches.place(voyage ? [] : cibles(), c, marche, W, H, dt, sol, d < 2.4 ? LIEUX[k].t : .08, calme)) besoin = true; plan.place(marche, k); } else { ample = 1.05; cadre(46, false); u.recul.value = libre === 'coupe' ? +curseur.value : 0; }
  R.ou(lieu); R.enc.uniforms.voile.value = voile; peint(); placeReperes(seg);
}
