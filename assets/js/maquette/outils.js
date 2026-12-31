/* Outils de la maquette de Saint-Epvre : volumes, arcs brisés, remplages, voûtes d'ogives.
   Unités : mètres. Tout est tracé par le calcul, sans image ni texture. */
import * as THREE from 'three';

export const { PI, cos, sin, sqrt, abs, min, max, asin, atan2, hypot } = Math;
export const T2 = 2 * PI;
/* Matières : seulement des valeurs de gris, plus un bordeaux (rendu.js) */
export const M = { PIERRE: 0, APPAREIL: 1, DALLES: 2, BOIS: 3, VERRE: 4, TOIT: 5, VOUTE: 6, METAL: 7, CHAISE: 8, PLACE: 9, NOIR: 10, TAPIS: 11, BLANC: 12, PEINT: 13, ROCHE: 14, ARDOISE: 15, FIGURE: 16, BOISC: 17, TRAIT: 18 };

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3a = new THREE.Vector3(), v3b = new THREE.Vector3(), axeY = new THREE.Vector3(0, 1, 0);
export const pose = (x = 0, y = 0, z = 0, ry = 0, e = 1, ey = e, ez = e) => new THREE.Matrix4().compose(v3a.set(x, y, z), q4.setFromAxisAngle(axeY, ry), v3b.set(e, ey, ez)).clone();

/* Un lot : une liste de triangles qui grossit, avec un repère courant */
/* finesse des rondeurs : 1 sur ordinateur, moins sur téléphone */
export const reglage = { rond: 1 };
export class Lot {
  constructor() { this.p = new Float32Array(9 * 4096); this.k = new Int8Array(12 * 4096); this.n = 0; this.r = new THREE.Matrix4(); this.id = true; this.m = 0; }
  dans(mat, fn) { const g = this.r, i = this.id; this.r = g.clone().multiply(mat); this.id = false; fn(this); this.r = g; this.id = i; return this; }
  en(m, fn) { const g = this.m; this.m = m; fn(this); this.m = g; return this; }
  s(x, y, z, a, b, c) {
    if (!this.id) {
      const e = this.r.elements, X = x, Y = y, Z = z, A = a, B = b, C = c;
      x = e[0]*X + e[4]*Y + e[8]*Z + e[12]; y = e[1]*X + e[5]*Y + e[9]*Z + e[13]; z = e[2]*X + e[6]*Y + e[10]*Z + e[14];
      a = e[0]*A + e[4]*B + e[8]*C; b = e[1]*A + e[5]*B + e[9]*C; c = e[2]*A + e[6]*B + e[10]*C;
      const l = 1 / (hypot(a, b, c) || 1); a *= l; b *= l; c *= l;
    }
    const n = this.n;
    if (3*n + 3 > this.p.length) { const p = new Float32Array(this.p.length * 2); p.set(this.p); this.p = p; const k = new Int8Array(this.k.length * 2); k.set(this.k); this.k = k; }
    this.p[3*n] = x; this.p[3*n+1] = y; this.p[3*n+2] = z; this.k[4*n] = a*127; this.k[4*n+1] = b*127; this.k[4*n+2] = c*127; this.k[4*n+3] = this.m; this.n++;
  }
  tri(a, b, c) {
    const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2], vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    let x = uy*vz - uz*vy, y = uz*vx - ux*vz, z = ux*vy - uy*vx; const l = hypot(x, y, z); if (l < 1e-9) return this; x /= l; y /= l; z /= l;
    this.s(a[0], a[1], a[2], x, y, z); this.s(b[0], b[1], b[2], x, y, z); this.s(c[0], c[1], c[2], x, y, z); return this;
  }
  quad(a, b, c, d) { return this.tri(a, b, c).tri(a, c, d); }
  lisse(a, na, b, nb, c, nc) { this.s(...a, ...na); this.s(...b, ...nb); this.s(...c, ...nc); return this; }
  boite(x0, y0, z0, x1, y1, z1) {
    const A = [x0,y0,z0], B = [x1,y0,z0], C = [x1,y1,z0], D = [x0,y1,z0], E = [x0,y0,z1], F = [x1,y0,z1], G = [x1,y1,z1], H = [x0,y1,z1];
    return this.quad(E,F,G,H).quad(B,A,D,C).quad(F,B,C,G).quad(A,E,H,D).quad(H,G,C,D).quad(A,B,F,E);
  }
  /* boîte dont le dessus est plus petit (glacis, socle) */
  tronc(x0, y0, z0, x1, y1, z1, dx, dz = dx) {
    const A = [x0,y0,z0], B = [x1,y0,z0], C = [x1-dx,y1,z0+dz], D = [x0+dx,y1,z0+dz], E = [x0,y0,z1], F = [x1,y0,z1], G = [x1-dx,y1,z1-dz], H = [x0+dx,y1,z1-dz];
    return this.quad(E,F,G,H).quad(B,A,D,C).quad(F,B,C,G).quad(A,E,H,D).quad(H,G,C,D).quad(A,B,F,E);
  }
  /* profil [[rayon, hauteur]…] tourné ; n pans, lisse ou à arêtes */
  tour(prof, n = 12, x = 0, y = 0, z = 0, rond = true, phase = 0) {
    if (rond && n > 6) n = max(6, Math.round(n*reglage.rond));
    for (let j = 0; j + 1 < prof.length; j++) {
      const [r, a] = prof[j], [s, b] = prof[j+1], l = hypot(b-a, s-r) || 1, ny = (r-s)/l, nr = (b-a)/l;
      if (r < 1e-6 && s < 1e-6) continue;
      for (let i = 0; i < n; i++) {
        const t = phase + i/n*T2, u = phase + (i+1)/n*T2, c0 = cos(t), s0 = sin(t), c1 = cos(u), s1 = sin(u);
        const P = [x+c0*r, y+a, z+s0*r], Q = [x+c1*r, y+a, z+s1*r], R = [x+c1*s, y+b, z+s1*s], S = [x+c0*s, y+b, z+s0*s];
        if (rond) { const N0 = [c0*nr, ny, s0*nr], N1 = [c1*nr, ny, s1*nr]; if (r > 1e-6) this.lisse(P, N0, R, N1, Q, N1); if (s > 1e-6) this.lisse(P, N0, S, N0, R, N1); }
        else { if (r > 1e-6) this.tri(P, R, Q); if (s > 1e-6) this.tri(P, S, R); }
      }
    } return this;
  }
  boule(x, y, z, r, n = 6, ry = r) { const p = [], m = n > 7 ? 8 : 4; for (let i = 0; i <= m; i++) { const a = -PI/2 + i/m*PI; p.push([cos(a)*r, sin(a)*ry]); } p[0][0] = p[m][0] = 0; return this.tour(p, n, x, y, z); }
  tige(a, b, r = .05, n = 6, r2 = r) {
    if (n > 4) n = max(4, Math.round(n*reglage.rond));
    const d = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], l = hypot(...d) || 1e-6; d[0] /= l; d[1] /= l; d[2] /= l;
    const h = abs(d[1]) > .9 ? [1,0,0] : [0,1,0], u = nrm(crx(h, d)), v = crx(d, u);
    for (let i = 0; i < n; i++) { const t = i/n*T2, w = (i+1)/n*T2, n0 = mix(u, v, cos(t), sin(t)), n1 = mix(u, v, cos(w), sin(w)), P = add(a, n0, r), Q = add(a, n1, r), R = add(b, n1, r2), S = add(b, n0, r2); this.lisse(P, n0, Q, n1, R, n1).lisse(P, n0, R, n1, S, n0); }
    return this;
  }
  fil(pts, r, n = 5) { for (let i = 0; i + 1 < pts.length; i++) this.tige(pts[i], pts[i+1], r, n); return this; }
  /* aplat découpé (contour et jours, [[x, y]…]) épais de z0 à z1 */
  decoupe(contour, jours, z0, z1, { dos = true, tranche = true } = {}) {
    const c = aire(contour) < 0 ? contour.slice().reverse() : contour, h = jours.map(j => aire(j) > 0 ? j.slice().reverse() : j);
    const V = a => a.map(p => new THREE.Vector2(p[0], p[1])), tous = [c, ...h].flat(), f = THREE.ShapeUtils.triangulateShape(V(c), h.map(V));
    for (const [a, b, d] of f) { const A = tous[a], B = tous[b], D = tous[d], s = (B[0]-A[0])*(D[1]-A[1]) - (B[1]-A[1])*(D[0]-A[0]) > 0; const [P, Q] = s ? [B, D] : [D, B];
      this.tri([A[0],A[1],z1],[P[0],P[1],z1],[Q[0],Q[1],z1]); if (dos) this.tri([A[0],A[1],z0],[Q[0],Q[1],z0],[P[0],P[1],z0]); }
    if (tranche) for (const l of [c, ...h]) for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i+1) % l.length]; this.quad([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]); }
    return this;
  }
  /* profil (fermé, [[retrait, saillie]…]) balayé le long d'un tracé plan ([[x, y]…]) : archivoltes, larmiers */
  moulure(pts, profil, z = 0, ferme = false) {
    const n = pts.length, N = [], np = profil.length;
    for (let i = 0; i < n; i++) { const a = pts[ferme ? (i+n-1)%n : max(0, i-1)], b = pts[i], c = pts[ferme ? (i+1)%n : min(n-1, i+1)]; let t0 = nr2([b[0]-a[0], b[1]-a[1]]), t1 = nr2([c[0]-b[0], c[1]-b[1]]); if (!t0) t0 = t1; if (!t1) t1 = t0;
      const s = nr2([t0[0]+t1[0], t0[1]+t1[1]]) || t0, k = 1 / max(.5, s[0]*t0[0] + s[1]*t0[1]); N.push([-s[1]*k, s[0]*k]); }
    const P = (i, j) => [pts[i][0] + N[i][0]*profil[j][0], pts[i][1] + N[i][1]*profil[j][0], z + profil[j][1]];
    for (let i = 0; i < (ferme ? n : n-1); i++) for (let j = 0; j < np; j++) { const k = (i+1)%n, l = (j+1)%np; this.quad(P(i,j), P(k,j), P(k,l), P(i,l)); }
    return this;
  }
  /* nervure : profil balayé sur une courbe de l'espace contenue dans un plan vertical */
  nervure(pts, profil) {
    const d = nrm([pts[pts.length-1][0]-pts[0][0], 0, pts[pts.length-1][2]-pts[0][2]]), s = [-d[2], 0, d[0]], n = pts.length, np = profil.length, C = [];
    for (let i = 0; i < n; i++) { const a = pts[max(0,i-1)], b = pts[min(n-1,i+1)], t = nrm([b[0]-a[0], b[1]-a[1], b[2]-a[2]]), u = crx(s, t); C.push(profil.map(([x, y]) => [pts[i][0]+s[0]*x+u[0]*y, pts[i][1]+s[1]*x+u[1]*y, pts[i][2]+s[2]*x+u[2]*y])); }
    for (let i = 0; i+1 < n; i++) for (let j = 0; j < np; j++) { const l = (j+1)%np; this.quad(C[i][j], C[i][l], C[i+1][l], C[i+1][j]); }
    return this;
  }
  /* prisme vertical : contour [[x, z]…], éventuellement différent en haut */
  prisme(c, y0, y1, c1 = c, bouts = true) {
    const n = c.length, s = aire(c) > 0;
    for (let i = 0; i < n; i++) { const j = (i+1)%n, A = [c[i][0],y0,c[i][1]], B = [c[j][0],y0,c[j][1]], C = [c1[j][0],y1,c1[j][1]], D = [c1[i][0],y1,c1[i][1]]; s ? this.quad(A,D,C,B) : this.quad(A,B,C,D); }
    if (bouts) for (const [k, y] of [[c, y0], [c1, y1]]) this.plat(k, y, y === y1);
    return this;
  }
  plat(c, y, dessus = true) { const f = THREE.ShapeUtils.triangulateShape(c.map(p => new THREE.Vector2(...p)), []); for (const [a, b, d] of f) { const A = [c[a][0],y,c[a][1]], B = [c[b][0],y,c[b][1]], D = [c[d][0],y,c[d][1]], s = (B[0]-A[0])*(D[2]-A[2]) - (B[2]-A[2])*(D[0]-A[0]) < 0; s === dessus ? this.tri(A,B,D) : this.tri(A,D,B); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, this.n*3), 3)); g.setAttribute('nm', new THREE.BufferAttribute(this.k.slice(0, this.n*4), 4, false)); g.computeBoundingSphere(); this.p = this.k = null; return g; }
}
const crx = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], nrm = v => { const l = hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; }, nr2 = v => { const l = hypot(...v); return l < 1e-7 ? null : [v[0]/l, v[1]/l]; };
const mix = (u, v, a, b) => [u[0]*a+v[0]*b, u[1]*a+v[1]*b, u[2]*a+v[2]*b], add = (a, n, r) => [a[0]+n[0]*r, a[1]+n[1]*r, a[2]+n[2]*r];
export const aire = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i+1)%p.length]; s += a[0]*b[1] - b[0]*a[1]; } return s/2; };

/* ---- Tracés plans ---- */
/* demi-arc brisé : de la naissance (0, 0) au sommet (a, h) */
export function demiArc(a, h, n = 9) { const R = (a*a + h*h)/(2*a), f = R >= a ? asin(min(1, h/R)) : PI - asin(min(1, h/R)), p = []; for (let i = 0; i <= n; i++) { const t = f*i/n; p.push([R*(1-cos(t)), R*sin(t)]); } p[n] = [a, h]; return p; }
/* arc brisé complet, ouvert : naissance gauche → sommet → naissance droite */
export function arc(cx, ys, w, h, n = 9) { const d = demiArc(w/2, h, n); return [...d.map(([x, y]) => [cx-w/2+x, ys+y]), ...d.slice(0, -1).reverse().map(([x, y]) => [cx+w/2-x, ys+y])]; }
export const ogive = (cx, y0, ys, w, h, n) => [[cx-w/2, y0], ...arc(cx, ys, w, h, n), [cx+w/2, y0]];
export const rect = (x0, y0, x1, y1) => [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
export const rond = (cx, cy, r, n = 18, ph = 0) => Array.from({ length: n }, (_, i) => [cx+cos(ph+i/n*T2)*r, cy+sin(ph+i/n*T2)*r]);
/* rosace à n lobes de rayon r centrés à la distance d */
export function lobes(cx, cy, n, d, r, ph = PI/2, k = 6) { const p = [], b = asin(min(1, d*sin(PI/n)/r)), f = PI/n + b; for (let i = 0; i < n; i++) { const t = ph + i*T2/n; for (let j = 0; j < k; j++) { const a = t - f + 2*f*j/k; p.push([cx+cos(t)*d+cos(a)*r, cy+sin(t)*d+sin(a)*r]); } } return p; }
/* lancette à tête trilobée ; a : demi-largeur, ys : naissance, tête haute de 1,7 a */
export function lancette(cx, y0, ys, a) { const g = [[-a, 0]]; for (let i = 1; i <= 4; i++) { const t = PI - i/4*1.36; g.push([-.25*a+.75*a*cos(t), .75*a*sin(t)]); } const [A, B, C] = [g[g.length-1], [-.58*a, 1.18*a], [0, 1.72*a]]; for (let i = 1; i <= 5; i++) { const t = i/5; g.push([(1-t)*(1-t)*A[0]+2*t*(1-t)*B[0]+t*t*C[0], (1-t)*(1-t)*A[1]+2*t*(1-t)*B[1]+t*t*C[1]]); }
  return [[cx-a, y0], ...g.map(([x, y]) => [cx+x, ys+y]), ...g.slice(0, -1).reverse().map(([x, y]) => [cx-x, ys+y]), [cx+a, y0]]; }
export const boudin = (d, z, r, n = 6) => Array.from({ length: n }, (_, i) => [d+cos(i/n*T2)*r, z+sin(i/n*T2)*r]);

/* ---- Fenêtres : remplage relevé sur les planches de vitraux de 1890 ---- */
/* sommet : hauteur de la pointe ; w : largeur ; n : 4 ou 3 lancettes ; la fenêtre est centrée en x = 0 */
export function jours(w, y0, sommet, n = 4) {
  const Y = k => sommet - k*w, j = [];
  if (n === 4) {
    const a = .107*w; for (const x of [-.379, -.14, .14, .379]) j.push(lancette(x*w, y0, Y(.93), a));
    for (const s of [-1, 1]) { j.push(lobes(s*.259*w, Y(.63), 4, .070*w, .069*w)); j.push([[s*.425*w, Y(.70)],[s*.462*w, Y(.80)],[s*.39*w, Y(.755)]]); j.push([[s*.372*w, Y(.462)],[s*.302*w, Y(.31)],[s*.297*w, Y(.462)]]); }
    j.push(lobes(0, Y(.318), 6, .152*w, .090*w)); j.push([[0, Y(.71)],[.05*w, Y(.59)],[-.05*w, Y(.59)]]);
  } else if (n === 3) {
    const a = .141*w; for (const x of [-.322, 0, .322]) j.push(lancette(x*w, y0, Y(.98), a));
    j.push(lobes(0, Y(.405), 6, .168*w, .102*w)); for (const s of [-1, 1]) j.push([[s*.435*w, Y(.735)],[s*.365*w, Y(.63)],[s*.31*w, Y(.675)]], [[s*.161*w, Y(.67)],[s*.20*w, Y(.74)],[s*.122*w, Y(.74)]]);
  } else { const a = .205*w; for (const x of [-.25, .25]) j.push(lancette(x*w, y0, Y(.98), a)); j.push(lobes(0, Y(.43), 4, .115*w, .115*w)); }
  return j;
}
export function fenetre(g, { w, y0, sommet, n = 4, z = 0, e = .24, h = .86*w, vitre = true, saints = false }) {
  const c = ogive(0, y0, sommet - h, w, h, 10);
  g.decoupe(c, jours(w, y0 + .12, sommet, n), z - e/2, z + e/2);
  for (const s of n === 4 ? [-.26, 0, .26] : n === 3 ? [-.161, .161] : [0]) for (const q of [-1, 1]) g.tige([s*w, y0+.1, z+q*e/2], [s*w, sommet-(n === 4 ? .9 : .95)*w, z+q*e/2], s === 0 || n < 4 ? .055 : .042, 6);
  if (vitre) g.en(M.VERRE, () => { g.decoupe(c, [], z-.02, z+.02, { tranche: false, dos: false });
    if (saints) { const l = n === 4 ? [-.14, .14] : n === 3 ? [0] : [-.25, .25]; for (const x of l) figurePlate(g, x*w, y0 + (sommet - y0)*.23, z-.07, min(1.75, (sommet-y0)*.24)); } });
}
/* saint de verrière, vu du dedans : socle, figure au trait, dais à gâble */
function figurePlate(g, x, y, z, h) {
  g.dans(pose(x, y, z, PI), () => { g.en(M.FIGURE, () => { g.decoupe(rect(-.21*h, -.11*h, .21*h, -.02*h), [], 0, .012, { dos: false }); for (const s of [-1, 1]) g.tige([s*.23*h, -.1*h, 0], [s*.23*h, 1.12*h, 0], .014, 4); g.moulure([[-.23*h,1.12*h],[0,1.5*h],[.23*h,1.12*h]], [[-.02,0],[.02,0],[.02,.03],[-.02,.03]]); g.boule(0, 1.54*h, 0, .035*h, 5); }); peinture(g, h, 0, 0, .004, { fin: false }); });
}

/* ---- Voûte d'ogives sur un polygone quelconque ---- */
/* coins [[x, z]…], naissance hs, clef [x, h, z], cotes : [{ h, etrier, a, r }] un par côté (coin i → i+1) */
export function voute(g, coins, hs, clef, cotes, { ogives = true, rib = .17, ondule = .14, n = 8 } = {}) {
  const N = coins.length, C = coins.map(([x, z]) => { const p = []; for (let i = 0; i <= n; i++) { const f = i/n*PI/2; p.push([x+(clef[0]-x)*(1-cos(f)), hs+(clef[1]-hs)*sin(f), z+(clef[2]-z)*(1-cos(f))]); } return p; });
  coins.forEach((a, i) => {
    const b = coins[(i+1)%N], c = cotes[i] || {}, L = hypot(b[0]-a[0], b[1]-a[1]), ux = (b[0]-a[0])/L, uz = (b[1]-a[1])/L, h0 = c.etrier || hs, H = c.h || clef[1]-.1, d = demiArc(L/2, H-h0, n);
    const A = d.map(([x, y], k) => [a[0]+ux*x, k ? h0+y : hs, a[1]+uz*x]), B = d.map(([x, y], k) => [b[0]-ux*x, k ? h0+y : hs, b[1]-uz*x]);
    for (const [bord, og, s] of [[A, C[i], 1], [B, C[(i+1)%N], -1]]) {
      const m = 5, G = [], Q = (t, u) => { const p = bord[t], q = og[t], v = ondule*sin(PI*u)*sin(PI*min(1, t/n*.9)); return [p[0]+(q[0]-p[0])*u, p[1]+(q[1]-p[1])*u+v+.12, p[2]+(q[2]-p[2])*u]; };
      for (let j = 0; j <= n; j++) { G.push([]); for (let k = 0; k <= m; k++) G[j].push(Q(j, k/m)); }
      const V = (a, b) => [b[0]-a[0], b[1]-a[1], b[2]-a[2]], Nm = (j, k) => { let r = crx(V(G[max(0,j-1)][k], G[min(n,j+1)][k]), V(G[j][max(0,k-1)], G[j][min(m,k+1)])); if (j === n && k === m || hypot(...r) < 1e-6) r = [0, -1, 0]; r = nrm(r); return r[1] > 0 ? [-r[0], -r[1], -r[2]] : r; };
      const W = G.map((l, j) => l.map((_, k) => Nm(j, k)));
      g.en(M.VOUTE, () => { for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const q = [[j,k],[j+1,k],[j+1,k+1],[j,k+1]].map(([a, b]) => [G[a][b], W[a][b]]); if (s > 0) q.reverse(); g.lisse(...q[0], ...q[1], ...q[2]).lisse(...q[0], ...q[2], ...q[3]); } });
    }
    if (c.r !== 0) { const r = c.r || .3, p = profilArc(r); g.nervure([...A, ...B.slice(0, -1).reverse()], p); }
  });
  if (ogives) { for (const c of C) g.nervure(c, profilArc(rib)); cleVoute(g, ...clef, min(.42, rib*2.5), C.map(c => c[n-1])); }
}
/* clef de voûte : couronne moulurée, huit feuilles retroussées, rosace pendante ; colliers peints au départ des nervures */
export function cleVoute(g, x, y, z, r, bras = []) {
  g.tour([[r*.2,.05],[r,-.02],[r*1.04,-.10],[r*.95,-.17],[r*.80,-.19],[r*.72,-.15],[r*.45,-.16],[r*.42,-.22],[r*.30,-.28],[r*.12,-.31],[0,-.32]], 20, x, y, z);
  g.en(23, () => { for (let i = 0; i < 10; i++) { const t = i*PI/5, c = cos(t), s = sin(t); g.tige([x+c*r*.44, y-.19, z+s*r*.44], [x+c*r*.76, y-.225, z+s*r*.76], r*.075, 5, r*.13); g.boule(x+c*r*.80, y-.245, z+s*r*.80, r*.125, 6, r*.10); g.tige([x+c*r*.50, y-.225, z+s*r*.50], [x+c*r*.76, y-.262, z+s*r*.76], r*.028, 4); } for (let i = 0; i < 6; i++) { const t = i*PI/3+.3; g.boule(x+cos(t)*r*.20, y-.30, z+sin(t)*r*.20, r*.12, 6, r*.08); } g.boule(x, y-.32, z, r*.11, 7);
    for (let i = 0; i < 28; i++) { const t = i/28*2*PI; g.boule(x+cos(t)*r*1.02, y-.065, z+sin(t)*r*1.02, r*.045, 4); } });
  for (const b of bras) { const d = [b[0]-x, b[2]-z], l = hypot(...d) || 1, u = d[0]/l, v = d[1]/l; g.en(17, () => { for (let i = 0; i < 6; i++) { const q = r*1.25+i*.15; for (const s of [-1, 1]) g.tige([x+u*q-v*s*.12, y-.225-q*.035, z+v*q+u*s*.12], [x+u*(q+.08), y-.245-q*.035, z+v*(q+.08)], .012, 3); } }); }
}
/* section d'un arc : trois boudins */
export const profilArc = r => [[-r, .12], [-r, -.1*r], [-.86*r, -.42*r], [-.5*r, -.42*r], [-.42*r, -.85*r], [-.15*r, -1.12*r], [.15*r, -1.12*r], [.42*r, -.85*r], [.5*r, -.42*r], [.86*r, -.42*r], [r, -.1*r], [r, .12]];

/* ---- Ornements ---- */
/* feuille recourbée : naît en p, sort selon « out », se retourne vers « up » ; r : sa taille */
export function feuille(g, p, out, up, r, l = 1) {
  const s = crx(out, up), Q = (a, b, c) => [p[0]+(out[0]*a+up[0]*b+s[0]*c)*r, p[1]+(out[1]*a+up[1]*b+s[1]*c)*r, p[2]+(out[2]*a+up[2]*b+s[2]*c)*r];
  const C = [[-.35,-.35,.26,.20],[.45,-.12,.34,.17],[1.02,.40,.86*l,.20],[1.12,.98,.60*l,.24],[.72,1.22,.30*l,.16]], T = [[.35,-1],[.75,-.65],[.95,.3],[.2,1],[-.8,.5]];
  const R = C.map(([a, b, w, e], i) => { const [x, y] = T[i]; return [Q(a+x*e*.9, b+y*e*.55, 0), Q(a, b, w), Q(a-e*x*.7, b-e*y*.4, 0), Q(a, b, -w)]; });
  for (let i = 0; i+1 < R.length; i++) for (let k = 0; k < 4; k++) { const m = (k+1)%4; g.quad(R[i][k], R[i+1][k], R[i+1][m], R[i][m]); } const e = R[R.length-1]; g.quad(e[0], e[1], e[2], e[3]);
}
export function crochets(g, a, b, n, r, dx = 0, dy = 0, dz = 0) {
  const up = nrm([b[0]-a[0], b[1]-a[1], b[2]-a[2]]); let o = [dx, dy, dz]; if (hypot(...o) < 1e-6) o = [-up[1], up[0], 0]; const k = o[0]*up[0]+o[1]*up[1]+o[2]*up[2]; o = nrm([o[0]-k*up[0], o[1]-k*up[1], o[2]-k*up[2]]); const d = max(0, hypot(dx, dy, dz)-r*.7), q = nrm([dx, dy, dz]);
  for (let i = 0; i < n; i++) { const t = (i+.6)/n; feuille(g, [a[0]+(b[0]-a[0])*t+q[0]*d, a[1]+(b[1]-a[1])*t+q[1]*d, a[2]+(b[2]-a[2])*t+q[2]*d], o, up, r*.95); }
}
export function fleuron(g, x, y, z, h) {
  g.tour([[h*.06, 0], [h*.045, h*.28], [h*.10, h*.32], [h*.045, h*.38], [h*.04, h*.66], [h*.075, h*.74], [h*.05, h*.86], [0, h]], 6, x, y, z);
  for (let k = 0; k < 4; k++) { const a = k*PI/2+PI/4, o = [cos(a), 0, sin(a)]; feuille(g, [x+o[0]*h*.045, y+h*.40, z+o[2]*h*.045], o, [0, 1, 0], h*.155); feuille(g, [x+o[0]*h*.035, y+h*.68, z+o[2]*h*.035], o, [0, 1, 0], h*.095); }
}
/* chapiteau à deux rangs de feuilles ; r : rayon du fût, h : hauteur ; y : sommet du fût */
export function chapeau(g, x, y, z, r, h = r*2.2, n = 8) {
  g.tour([[r, -.12*h], [r*1.22, -.06*h], [r, 0], [r*1.02, .35*h], [r*1.5, .82*h]], n, x, y, z); g.tour([[r*1.72, .82*h], [r*1.8, .88*h], [r*1.8, 1.0*h], [0, h]], 8, x, y, z, false, PI/8);
  for (let q = 0; q < 2; q++) for (let k = 0; k < n; k++) { const a = (k+q*.5)/n*T2, o = [cos(a), 0, sin(a)]; feuille(g, [x+o[0]*r*(1+q*.12), y+h*(.10+q*.32), z+o[2]*r*(1+q*.12)], o, [0, 1, 0], h*.30, .9); }
}
/* colonnette complète : base, bagues, chapiteau feuillu */
export function colonnette(g, x, z, y0, y1, r, bague = 0) { const H = r*2.3; g.tour([[r*1.9,0],[r*1.9,r*.8],[r*1.35,r*1.1],[r*1.55,r*1.6],[r*1.05,r*2.1],[r,r*2.6],[r,y1-y0-H]], 8, x, y0, z); if (bague) g.tour([[r,-r*.7],[r*1.4,-r*.2],[r*1.4,r*.2],[r,r*.7]], 8, x, bague, z); chapeau(g, x, y1-H, z, r, H, 6); }
/* gâble ajouré posé sur un arc (largeur w, sommet de l'arc ha, naissance ys) */
export function gable(g, { w, ys, ha, y0 = ys, sommet, z, e = .26, l = w + 1.1, crocs = 8, jour = 3, plein = false }) {
  const o = arc(0, ys, w + .34, ha - ys + .2, 10), c = [[-l/2, y0], [-w/2-.17, y0], ...o, [w/2+.17, y0], [l/2, y0], [0, sommet]], j = [], yj = ha + (sommet-ha)*.40, rj = min(.62, (sommet-ha)*.155);
  if (!plein) { j.push(lobes(0, yj, jour, rj*.58, rj*.6)); j.push(rond(0, yj + rj*2.05, rj*.32, 10)); for (const s of [-1, 1]) j.push(rond(s*rj*1.62, yj - rj*1.35, rj*.33, 10)); }
  g.decoupe(c, j, z, z+e); g.moulure([[-l/2, y0], [0, sommet], [l/2, y0]], [[0, -.05], [.16, -.05], [.16, e+.14], [0, e+.14]], z);
  for (const s of [-1, 1]) crochets(g, [s*l/2, y0, z+e/2], [0, sommet, z+e/2], crocs, .15, s*.24, .16); fleuron(g, 0, sommet-.05, z+e/2, 1.35);
}
/* pinacle : dé, quatre gâblets, pyramide à crochets, fleuron ; b : côté, h1 : fût, h2 : aiguille */
export function pinacle(g, b, h1, h2, crocs = 5) {
  const r = b/2; g.boite(-r, 0, -r, r, h1, r); g.boite(-r*1.18, h1-.1, -r*1.18, r*1.18, h1+.04, r*1.18);
  for (let k = 0; k < 4; k++) g.dans(pose(0, 0, 0, k*PI/2), () => { const w = b*.62, H = h1*.86; g.decoupe([[-r, H-b*.55], [r, H-b*.55], [r, h1*.96], [0, h1+b*.95], [-r, h1*.96]], [ogive(0, H-b*.45, H, w, w*.8, 4)], r, r+.09); g.boule(0, h1+b*1.05, r+.03, b*.1, 5); if (h1 > b*2.2) g.decoupe(rect(-r+.02, h1*.08, r-.02, H-b*.6), [ogive(0, h1*.12, H-b*1.25, w, w*.85, 4)], r, r+.05); g.boule(r*1.2, h1-.05, r*1.2, b*.1, 5); });
  g.tour([[r*.98, h1], [.06*b, h1+h2]], 4, 0, 0, 0, false, PI/4); for (let k = 0; k < 4; k++) { const a = k*PI/2 + PI/4; for (let i = 0; i < crocs; i++) { const t = (i+.7)/(crocs+.3), q = r*.98*(1-t) + b*.1; feuille(g, [cos(a)*(q-b*.09), h1+h2*t, sin(a)*(q-b*.09)], [cos(a), 0, sin(a)], [0, 1, 0], b*.115*(1.15-.4*t)); } } fleuron(g, 0, h1+h2-.1, 0, b*1.1);
}
/* garde-corps ajouré : arcatures entre deux lisses */
export function balustrade(g, l, y, h, z, e = .2, pas = .36) { const n = max(1, Math.round(l/pas)), p = l/n, j = []; for (let i = 0; i < n; i++) j.push(ogive(-l/2+(i+.5)*p, y+h*.17, y+h*.62, p*.62, p*.36, 3)); g.decoupe(rect(-l/2, y, l/2, y+h), j, z-e*.32, z+e*.32); g.boite(-l/2, y+h-.1, z-e*.62, l/2, y+h+.04, z+e*.62); g.boite(-l/2, y-.02, z-e*.6, l/2, y+.08, z+e*.6); }
/* statue drapée, debout : robe à plis, manteau, mains jointes */
export function statue(g, h, x = 0, y = 0, z = 0) {
  const fin = h > 1, n = fin ? 22 : 9, A = [[0,.135,.125,.10],[.10,.125,.115,.10],[.30,.108,.098,.085],[.50,.108,.095,.05],[.62,.122,.092,.03],[.72,.128,.085,.01],[.785,.10,.07,0],[.815,.045,.045,0],[.85,.038,.04,0]];
  const P = (i, k) => { const [yy, a, b, p] = A[i], t = k/n*T2, r = 1 + (fin ? p*cos(8*t+i*.35) : 0); return [x+cos(t)*a*r*h, y+yy*h, z+sin(t)*b*r*h]; };
  const N = (i, k) => { const u = P(min(A.length-1, i+1), k), v = P(max(0, i-1), k), a = P(i, k+1), b = P(i, k-1); return nrm(crx([u[0]-v[0],u[1]-v[1],u[2]-v[2]], [a[0]-b[0],a[1]-b[1],a[2]-b[2]])); };
  for (let i = 0; i+1 < A.length; i++) for (let k = 0; k < n; k++) { const a = [P(i,k),N(i,k)], b = [P(i,k+1),N(i,k+1)], c = [P(i+1,k+1),N(i+1,k+1)], d = [P(i+1,k),N(i+1,k)]; g.lisse(...a, ...c, ...b).lisse(...a, ...d, ...c); }
  g.boule(x, y+.905*h, z+.012*h, .047*h, fin ? 10 : 6, .06*h); g.boule(x, y+.917*h, z-.012*h, .054*h, fin ? 10 : 6, .062*h);
  for (const s of [-1, 1]) { g.tige([x+s*.115*h, y+.735*h, z+.005*h], [x+s*.128*h, y+.57*h, z+.05*h], .036*h, fin ? 8 : 5, .034*h); g.tige([x+s*.128*h, y+.57*h, z+.05*h], [x+s*.012*h, y+.655*h, z+.125*h], .034*h, fin ? 8 : 5, .017*h); if (fin) g.boule(x+s*.128*h, y+.57*h, z+.05*h, .036*h, 7); }
}
/* le Crucifié : posé sur la croix, tête inclinée, sans effet */
export function christ(g, h, x = 0, y = 0, z = 0) { g.dans(pose(x, y, z), () => {
  const L = l => l.map(([r, v]) => [r*h, v*h]);
  for (const s of [-1, 1]) { g.fil([[s*.045*h,.44*h,.02*h],[s*.042*h,.26*h,.065*h],[s*.028*h,.14*h,.045*h],[s*.012*h,.03*h,.05*h]], .031*h, 8); g.fil([[s*.085*h,.795*h,.0],[s*.20*h,.835*h,.01*h],[s*.33*h,.895*h,.005*h],[s*.46*h,.955*h,.0]], .021*h, 7); g.boule(s*.095*h, .79*h, .0, .036*h, 8); }
  g.tour(L([[0,.40],[.078,.41],[.082,.48],[.070,.56],[.074,.64],[.092,.73],[.092,.79],[.06,.825],[.03,.84],[.028,.88]]), 14);
  g.tour(L([[.072,.29],[.088,.33],[.092,.42],[.088,.49],[.078,.51]]), 14); g.fil([[-.085*h,.49*h,.03*h],[0,.465*h,.095*h],[.085*h,.50*h,.03*h]], .016*h, 6); g.fil([[.085*h,.49*h,.03*h],[.115*h,.36*h,.03*h],[.10*h,.26*h,.02*h]], .024*h, 6);
  g.boule(.018*h, .905*h, .045*h, .043*h, 10, .056*h); g.boule(.012*h, .92*h, .022*h, .052*h, 10, .06*h); g.boule(.02*h, .868*h, .05*h, .028*h, 8, .034*h);
}); }
/* figure peinte à plat : aplats clairs et traits, pour les tympans et les panneaux des peintres */
export const courbe = (p, k = 4, ferme = true) => { const n = p.length, o = []; for (let i = 0; i < (ferme ? n : n-1); i++) { const q = j => p[ferme ? (j+n)%n : max(0, min(n-1, j))], [a, b, c, d] = [q(i-1), q(i), q(i+1), q(i+2)]; for (let j = 0; j < k; j++) { const t = j/k, f = m => .5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t); o.push([f(0), f(1)]); } } if (!ferme) o.push(p[n-1]); return o; };
export function peinture(g, h, x = 0, y = 0, z = 0, { ailes = false, mitre = false, fin = true } = {}) {
  const T = l => l.map(([a, b]) => [x+a*h, y+b*h]), ap = (m, l, e) => g.en(m, () => g.decoupe(T(l), [], z, z+e, { dos: false })), tr = (l, r = .0045) => g.en(M.TRAIT, () => g.fil(T(l).map(([a, b]) => [a, b, z+.034]), r*h, 3)), cerne = l => tr([...l, l[0]]);
  if (ailes) for (const s of [-1, 1]) { const w = courbe([[.05,.74],[.13,.93],[.25,1.06],[.33,.98],[.34,.78],[.30,.55],[.22,.36],[.15,.45],[.09,.6]].map(([a, b]) => [s*a, b])); ap(M.BLANC, w, .01); cerne(w); for (const [a, b, c, d] of [[.31,.86,.17,.62],[.32,.72,.18,.53],[.30,.60,.18,.45]]) tr(courbe([[s*a,b],[s*(a+c)/2,(b+d)/2+.03],[s*c,d]], 4, false)); }
  g.en(M.BLANC, () => { const o = [x, y+.895*h]; g.decoupe(rond(...o, .105*h, 26), [], z, z+.012, { dos: false }); }); cerne(rond(0, .895, .105, 26)); 
  const robe = courbe([[-.155,0],[0,-.012],[.165,0],[.145,.2],[.122,.42],[.135,.6],[.15,.7],[.115,.785],[.035,.825],[-.035,.825],[-.115,.785],[-.15,.7],[-.135,.6],[-.122,.42],[-.14,.2]]); ap(M.BLANC, robe, .02); cerne(robe);
  const man = courbe([[-.115,.785],[-.155,.68],[-.145,.45],[-.158,.14],[-.07,.17],[.02,.40],[-.02,.56],[-.05,.70],[-.04,.80]]); ap(M.VOUTE, man, .026); cerne(man);
  for (const l of [[[.02,.40],[.035,.2],[.03,.03]],[[.06,.46],[.085,.25],[.095,.03]],[[-.02,.27],[-.03,.15],[-.035,.03]],[[-.10,.72],[-.105,.5],[-.12,.22]],[[-.075,.66],[-.06,.45],[-.085,.2]],[[.075,.74],[.07,.6],[.085,.48]]]) tr(courbe(l, 5, false), .0038);
  const main = courbe([[.13,.66],[.125,.555],[.03,.595],[-.012,.665],[.0,.70],[.035,.665],[.075,.66]]); ap(M.BLANC, main, .031); cerne(main);
  const tete = rond(0, .885, .044, 16).map(([a, b]) => [a, .885+(b-.885)*1.28]); ap(M.VOUTE, rond(0, .898, .058, 16), .016); ap(M.BLANC, tete, .026); cerne(tete); tr([[-.018,.89],[-.008,.89]], .004); tr([[.008,.89],[.018,.89]], .004); tr([[-.01,.858],[.01,.858]], .0035);
  if (mitre) { const m = [[-.05,.925],[.05,.925],[.062,.985],[0,1.06],[-.062,.985]]; ap(M.BLANC, m, .03); cerne(m); tr([[0,.93],[0,1.05]]); tr([[-.05,.94],[.05,.94]]); }
  if (fin && (mitre || !ailes)) { tr([[-.185,.02],[-.185,.98]], .007); if (mitre) tr(courbe([[-.185,.98],[-.17,1.07],[-.22,1.10],[-.25,1.05],[-.215,1.02]], 5, false), .007); }
}
export const plumes = [[.02,.70],[.05,.86],[.14,1.02],[.24,1.10],[.33,1.04],[.37,.88],[.36,.68],[.31,.50],[.23,.36],[.17,.42],[.12,.52],[.05,.58]];
export function ange(g, h, x = 0, y = 0, z = 0) { statue(g, h, x, y, z); for (const s of [-1, 1]) g.dans(pose(x, y, z - .08*h, -s*.55), () => { g.decoupe(courbe(plumes.map(([a, b]) => [s*a*h, b*h]), 3), [], -.02*h, .02*h); for (const [a, b, c, d] of [[.34,.92,.16,.62],[.35,.76,.17,.52],[.30,.60,.17,.44]]) g.fil([[s*a*h,b*h,.02*h],[s*(a+c)/2*h,(b+d)/2*h-.02*h,.025*h],[s*c*h,d*h,.02*h]], .010*h, 4); }); }
