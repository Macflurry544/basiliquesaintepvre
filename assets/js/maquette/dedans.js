/* L'intérieur, d'après les vues à 360° et les coupes de Morey : piles, arcades, triforium, voûtes d'ogives */
import { porteBras, panneauOr } from './portes.js';
import { M, PI, cos, sin, hypot, pose, arc, ogive, rect, rond, lobes, lancette, boudin, voute, cleVoute, demiArc, profilArc, crochets, fleuron, pinacle, balustrade, feuille, chapeau } from './outils.js';
import { uvDecor } from './ecrits.js';
import { PAS, X1, X2, ZF, XT, pilesNef, travees, abside, chap, pan } from './plan.js';
import { mobilier } from './mobilier.js';
import { ecrit } from './ecrits.js';
import { serviette } from './chaire.js';
import { gablet, frise } from './autel.js';
import { tableau } from './sculptures.js';

const HB = 7.5, HH = 14.9, KB = 11.35, KH = 23.9;
const oct = (r, ph = PI/8, n = 8) => Array.from({ length: n }, (_, i) => [cos(ph+i*2*PI/n)*r/cos(PI/n), sin(ph+i*2*PI/n)*r/cos(PI/n)]);

/* chapiteau à crochets */
function chapiteau(g, x, y, z, r, h = .5) { chapeau(g, x, y, z, r, h, r > .1 ? 7 : 5); }
/* colonnette : base, fût, chapiteau */
function colonnette(g, x, z, r, y0, y1, ch = .5) { g.tour([[r*1.7, 0], [r*1.7, .12], [r*1.35, .2], [r*1.5, .3], [r, .4]], 9, x, y0, z); g.tour([[r, y0+.4], [r, y1-ch]], 9, x, 0, z); chapiteau(g, x, y1-ch, z, r, ch); }

/* pile composée ; +x local : vers le vaisseau, où les colonnettes filent d'un jet jusqu'aux grandes voûtes */
export function pile(g, { r = .46, haut = true, H = HH, B = HB, e = 1, tout = false } = {}) {
  const k = r/.46, ab = q => (haut ? [[.30,-.60],[.30,.60],[.12,.80],[-.36,.80],[-.68,.46],[-.68,-.46],[-.36,-.80],[.12,-.80]] : [[.68,-.46],[.68,.46],[.36,.80],[-.36,.80],[-.68,.46],[-.68,-.46],[-.36,-.80],[.36,-.80]]).map(([x, z]) => [x*k*q, z*k*q]);
  g.prisme(oct(r*1.78, 0), 0, .36); g.prisme(oct(r*1.78, 0), .36, .46, oct(r*1.64, 0)); g.prisme(oct(r*1.6, 0), .46, .92); g.prisme(oct(r*1.6, 0), .92, 1.0, oct(r*1.45, 0));
  const N = tout ? H : B; g.en(M.APPAREIL, () => g.prisme(oct(r*.98), 1, N)); if (!tout) { g.prisme(ab(1), B, B+.12); g.prisme(ab(1.07), B+.12, B+.24); }
  for (let i = 0; i < 4; i++) { const t = i*PI/2, h = tout || (haut && i === 0); for (const [d, q, s] of [[0, r*1.12, .155*e], [-.42, r*1.09, .105*e], [.42, r*1.09, .105*e]]) { const x = cos(t+d)*q, z = -sin(t+d)*q; colonnette(g, x, z, s, .95, h ? H : B, h ? .6 : .5); if (h) g.tour([[s*1.35,-.08],[s*1.5,0],[s*1.35,.08]], 8, x, 11.8, z); }
    if (h) g.dans(pose(0, 0, 0, t), () => { if (!tout) g.en(M.APPAREIL, () => g.boite(-.1, B, -.36*e, r*.9, H, .36*e)); g.boite(-.1, H, -.5*e, r*1.12+.28*e, H+.12, .5*e); g.boite(-.1, H+.12, -.56*e, r*1.12+.34*e, H+.24, .56*e); }); }
  for (let i = 0; i < 4; i++) { const t = i*PI/2 + PI/4; colonnette(g, cos(t)*r*1.08, sin(t)*r*1.08, .085*e, .95, tout ? H : B, .5); }
}
/* demi-pile adossée à un mur ; +z local vers l'intérieur */
function dosseret(g, B = HB, e = 1) { g.en(M.APPAREIL, () => g.boite(-.46*e, 0, -.3, .46*e, B, .12)); g.boite(-.62*e, 0, -.3, .62*e, .95, .42*e); for (const [x, z, r] of [[0, .24, .16], [-.32, .1, .11], [.32, .1, .11]]) colonnette(g, x*e, z*e, r*e, .95, B, .5); g.boite(-.6*e, B, -.3, .6*e, B+.24, .5*e); }

/* arcade d'une travée, cordon, triforium ; local : x le long du mur, +z vers le vaisseau */
export function elevation(g, l, w, sommet, { tri = 4, bas = HB, ouvert = true, z = 0, ep = .5, pied = false } = {}) {
  if (pied) for (const s of [-1, 1]) { for (const q of [-.3, .02, .3]) colonnette(g, s*(w/2+(q === .02 ? -.02 : .06)), z+q-.08, .13, .95, bas, .5); g.boite(s*(w/2+.12)-.3, bas, z-.62, s*(w/2+.12)+.3, bas+.24, z+.5); g.boite(s*(w/2+.12)-.3, 0, z-.62, s*(w/2+.12)+.3, .95, z+.5); }
  const h = sommet - bas - .2, ys = bas + .2, T = 11.72;
  g.en(M.APPAREIL, () => g.decoupe(ouvert ? [[-l/2, ys], [-w/2, ys], ...arc(0, ys, w, h, 12).slice(1, -1), [w/2, ys], [l/2, ys], [l/2, T], [-l/2, T]] : rect(-l/2, sommet+.1, l/2, T), [], z-ep, z+ep*.62));
  if (ouvert) for (const s of [-1, 1]) { const f = s > 0 ? z+ep*.62 : z-ep; g.moulure(arc(0, ys, w-.12, h-.06, 12), boudin(0, f-s*.06, .13, 7)); g.moulure(arc(0, ys, w+.36, h+.18, 12), boudin(0, f, .09, 6)); g.moulure(arc(0, ys, w-.42, h-.21, 12), boudin(0, z+ep*.06+s*.02, .17, 7)); g.moulure(arc(0, ys, w+.8, h+.42, 12), [[0,-.02],[.1,-.02],[.1,.09],[0,.09]].map(([a, b]) => [a, s > 0 ? f+b : f-b])); }
  /* écoinçons peints */
  if (ouvert) g.en(M.PEINT, () => { const a = arc(0, ys, w+1.25, h+.68, 12).filter(p => p[1] < T-.32 && Math.abs(p[0]) < l/2-.45); for (const s of [-1, 1]) { const b = a.filter(p => p[0]*s > 0); if (b.length < 2) return; b.sort((p, q) => p[1]-q[1]); const c = [...b, [b[b.length-1][0], T-.25], [s*(l/2-.42), T-.25], [s*(l/2-.42), b[0][1]]]; g.decoupe(c, [], z+ep*.62, z+ep*.62+.025, { dos: false }); } });
  /* cordon, garde-corps, arcature du triforium sur fond d'ombre */
  const f = z+ep*.62; g.boite(-l/2, T, z-ep, l/2, T+.16, f+.14); g.boite(-l/2, T+.16, z-ep, l/2, T+.24, f+.08);
  const p = (l-1.0)/tri, j = []; for (let i = 0; i < tri; i++) j.push(lancette((i-(tri-1)/2)*p, 12.72, 13.72, p*.38));
  g.decoupe(rect(-l/2, T+.2, l/2, 14.62), j, z+.04, z+.24); for (let i = 0; i <= tri; i++) { const x = (i-tri/2)*p; g.tige([x, 12.7, z+.3], [x, 13.7, z+.3], .07, 6); chapeau(g, x, 13.58, z+.3, .07, .24, 5); }
  g.en(M.NOIR, () => g.boite(-l/2+.4, 12.2, z-.16, l/2-.4, 14.5, z-.1)); balustrade(g, l-1.0, T+.24, .78, f-.06, .12, .3); g.boite(-l/2, 14.55, z-.4, l/2, 14.75, z+.3);
}

const bord = (x, z) => [x, z];
export function dedans(mod) {
  const g = mod.lots.int, C = 'int';
  /* pavement */
  g.en(M.DALLES, () => { g.boite(-11.9, -.35, 5.4, 11.9, 0, ZF-.9); g.boite(-18.8, -.35, -5.6, 18.8, 0, 5.6); const e = [[12.0,-5.6],[12.2,-16.1],[15.2,-19.15],[14.2,-22.7],[10.2,-23.4],[10.5,-27.5],[7.7,-29.6],[3.8,-27.9],[1.9,-31.3],[-1.9,-31.3],[-3.8,-27.9],[-7.7,-29.6],[-10.5,-27.5],[-10.2,-23.4],[-14.2,-22.7],[-15.2,-19.15],[-12.2,-16.1],[-12.0,-5.6]]; g.prisme(e, -.35, 0); });

  /* nef */
  for (const s of [-1, 1]) {
    pilesNef.forEach((z, k) => { if (k > 0 && k < 7) mod.place('pile', C, pose(s*X1, 0, z, s > 0 ? PI : 0), g => pile(g)); if (k > 0) mod.place('dosseret', C, pose(s*11.72, 0, z, -s*PI/2), g => dosseret(g)); });
    travees.forEach((z, k) => {
      mod.place('elev', C, pose(s*X1, 0, z, -s*PI/2), g => elevation(g, PAS, 3.62, 11.05));
      mod.place('lambris', C, pose(s*11.75, 0, z, -s*PI/2), g => { g.en(M.PEINT, () => g.boite(-2, .62, 0, 2, 2.0, .04)); g.boite(-2.05, 0, 0, 2.05, .6, .2); g.boite(-2.05, 2.0, 0, 2.05, 2.16, .12); });
      const a = z - PAS/2, b = z + PAS/2;
      voute(g, [bord(-5.1,a), bord(5.1,a), bord(5.1,b), bord(-5.1,b)], HH+.2, [0, KH, z], [{ h: 23.55, r: k ? .3 : 0 }, { h: 22.95, etrier: 19.3, r: .13 }, { h: 23.55, r: 0 }, { h: 22.95, etrier: 19.3, r: .13 }], { rib: .17 }); joues(g, 5.1, 5.65, a, b, 19.3, 22.95);
      voute(g, [bord(s*6.0,a), bord(s*11.6,a), bord(s*11.6,b), bord(s*6.0,b)], HB+.2, [s*8.8, KB, z], [{ h: 11.1, r: k ? .24 : 0 }, { h: 11.2, etrier: 8.1, r: .1 }, { h: 11.1, r: 0 }, { h: 11.2, etrier: 7.8, r: .1 }], { rib: .13 });
    });
    /* transept */
    for (const q of [-1, 1]) {
      const f = q > 0 ? PI : 0;
      g.dans(pose(s*8.88, 0, q*X1, f), () => elevation(g, 6.6, 4.9, 11.05, { pied: true }));
      g.dans(pose(s*15.45, 0, q*X1, f), () => { elevation(g, 6.6, 0, 11.4, { ouvert: false }); g.en(M.PEINT, () => g.boite(-2.6, .62, -.02, 2.6, 2.1, .1)); g.boite(-2.7, 0, -.02, 2.7, .6, .25); g.boite(-2.7, 2.1, -.02, 2.7, 2.26, .2); });
      g.dans(pose(s*12.15, 0, q*X1, q > 0 ? PI/2 : -PI/2), () => pile(g, {}));
      g.dans(pose(s*18.55, 0, q*5.35, q > 0 ? PI : 0), () => { g.dans(pose(0, 0, 0, s*(q > 0 ? 1 : -1)*PI/4), () => { colonnette(g, 0, .05, .16, .9, HH, .6); colonnette(g, -.28, 0, .11, .9, HH, .6); colonnette(g, .28, 0, .11, .9, HH, .6); g.boite(-.5, 0, -.4, .5, .9, .35); g.boite(-.5, HH, -.4, .5, HH+.22, .4); }); });
    }
    for (const [a, b, k] of [[5.1, 12.15, 0], [12.15, 18.65, 1]]) { voute(g, [bord(s*a,-5.1), bord(s*b,-5.1), bord(s*b,5.1), bord(s*a,5.1)], HH+.2, [s*(a+b)/2, KH, 0], [{ h: 22.95, etrier: 18.2, r: .13 }, { h: 23.55, r: k ? .14 : .3 }, { h: 22.95, etrier: 18.2, r: .13 }, { h: 23.55, r: 0 }], { rib: .17 }); for (const q of [-1, 1]) joueX(g, q, s*a, s*b, 18.2, 22.95); }
    g.dans(pose(s*18.7, 0, 0, -s*PI/2), () => portailInterieur(mod, g, s));
    /* chœur : travées droites */
    for (const [a, b] of [[-5.5, -11], [-11, -15.9]]) {
      const z = (a+b)/2, l = a-b; g.dans(pose(s*X1, 0, z, -s*PI/2), () => elevation(g, l, l-1.4, 11.05));
      voute(g, [bord(s*6.0,b), bord(s*11.6,b), bord(s*11.6,a), bord(s*6.0,a)], HB+.2, [s*8.8, KB, z], [{ h: 11.1, r: .24 }, { h: 11.2, etrier: 8.4, r: .1 }, { h: 11.1, r: 0 }, { h: 11.2, etrier: 7.8, r: .1 }], { rib: .13 });
    }
    for (const z of [-11, -15.9]) { g.dans(pose(s*X1, 0, z, s > 0 ? PI : 0), () => pile(g)); g.dans(pose(s*11.75, 0, z-.1, -s*PI/2), () => dosseret(g)); }
    for (const z of [-5.56, 5.56]) g.dans(pose(s*X1, 0, z), () => pile(g, { r: .60, tout: true, e: 1.2 }));
  }
  for (const [a, b] of [[-11, -5.5], [-15.9, -11]]) { voute(g, [bord(-5.1,a), bord(5.1,a), bord(5.1,b), bord(-5.1,b)], HH+.2, [0, KH, (a+b)/2], [{ h: 23.55, r: .3 }, { h: 22.95, etrier: 19.3, r: .13 }, { h: 23.55, r: 0 }, { h: 22.95, etrier: 19.3, r: .13 }], { rib: .17 }); joues(g, 5.1, 5.65, a, b, 19.3, 22.95); }
  joues(g, 4.85, 5.2, -5.0, 5.0, 15.1, 23.62); for (const q of [-1, 1]) for (const [a, b] of [[4.9, 5.7]]) { const d = demiArc(5.05, 8.45, 10), p = [...d.map(([x, y]) => [-5.05+x, 15.1+y]), ...d.slice(0, -1).reverse().map(([x, y]) => [5.05-x, 15.1+y])]; for (let i = 0; i+1 < p.length; i++) g.quad([p[i][0],p[i][1],q*a], [p[i][0],p[i][1],q*b], [p[i+1][0],p[i+1][1],q*b], [p[i+1][0],p[i+1][1],q*a]); }
  croisee(g); rondPoint(g); narthex(g, mod); mobilier(mod);
}
/* raccord entre l'arc formeret et la verrière */
function joues(g, x0, x1, a, b, e, h) { const d = demiArc((b-a)/2, h-e, 8), p = [...d.map(([x, y]) => [a+x, e+y]), ...d.slice(0, -1).reverse().map(([x, y]) => [b-x, e+y])]; for (const s of [-1, 1]) { for (let i = 0; i+1 < p.length; i++) g.quad([s*x0,p[i][1],p[i][0]], [s*x1,p[i][1],p[i][0]], [s*x1,p[i+1][1],p[i+1][0]], [s*x0,p[i+1][1],p[i+1][0]]); for (const z of [a, b]) g.quad([s*x0,15,z], [s*x1,15,z], [s*x1,e,z], [s*x0,e,z]); } }
function joueX(g, q, a, b, e, h) { const m = Math.min(a, b), M_ = Math.max(a, b), d = demiArc((M_-m)/2, h-e, 8), p = [...d.map(([x, y]) => [m+x, e+y]), ...d.slice(0, -1).reverse().map(([x, y]) => [M_-x, e+y])]; for (let i = 0; i+1 < p.length; i++) g.quad([p[i][0],p[i][1],q*5.1], [p[i][0],p[i][1],q*5.65], [p[i+1][0],p[i+1][1],q*5.65], [p[i+1][0],p[i+1][1],q*5.1]); }

/* croisée : voûte en étoile, liernes et tiercerons */
function croisee(g) {
  const a = 5.0, K = 24.4; voute(g, [[-a,-a],[a,-a],[a,a],[-a,a]], HH+.2, [0, K, 0], Array(4).fill({ h: 23.55, r: .42 }), { rib: .2, ondule: .1 });
  /* intrados du quartier de voûte, relevé point par point : les nervures secondaires et les rinceaux s'y appliquent */
  const n = 40, hs = HH+.2, d = demiArc(a, 23.55-hs, n), P = []; for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) { const f = j/n*PI/2, u = k/n, b = [-a+d[j][0], hs+d[j][1], a], o = [-a*cos(f), hs+(K-hs)*sin(f), a*cos(f)]; P.push([-(b[0]+(o[0]-b[0])*u), b[1]+(o[1]-b[1])*u+.1*sin(PI*u)*sin(PI*Math.min(1, j/n*.9))+.12, b[2]+(o[2]-b[2])*u]); }
  const haut = (x, z) => { x = Math.abs(x); z = Math.abs(z); let m = 9, y = K; for (const p of P) { const e = (p[0]-x)**2+(p[2]-z)**2; if (e < m) { m = e; y = p[1]; } } return y; };
  const suite = (A, B, n = 9) => Array.from({ length: n+1 }, (_, i) => { const x = A[0]+(B[0]-A[0])*i/n, z = A[1]+(B[1]-A[1])*i/n; return [x, haut(x, z)-.06, z]; });
  /* une seule lierne, dans l'axe de la nef, entre trois clefs ; tiercerons vers les deux petites (vue à 360° de la croisée) */
  for (const q of [-1, 1]) { const zk = q*2.7, yk = haut(0, zk)-.10; g.nervure([[0,yk,zk], [0,haut(0, q*1.35)-.10,q*1.35], [0,K,0]], profilArc(.15)); for (const s of [-1, 1]) g.nervure(suite([s*3.9, q*4.55], [0, zk]), profilArc(.14)); cleVoute(g, 0, yk, zk, .32, [[1,yk,zk+q*.7],[-1,yk,zk+q*.7],[0,yk,0]]);
    /* quartiers peints de rinceaux entre la lierne et les ogives */ g.en(23, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { const z = q*(.95+i*.52), x = s*(.32+j*.44), v = []; if (Math.abs(x) > Math.abs(z)-.42) continue; for (let m = 0; m <= 12; m++) { const e = m*.62+i*1.3, r = .165*(1-m*.066), X = x+cos(e)*r*s, Z = z+sin(e)*r; v.push([X, haut(X, Z)-.05, Z]); } g.fil(v, .013, 3); g.boule(...v[12], .028, 5); for (const [m, k] of [[3, .10], [7, .08]]) g.tige(v[m], [v[m][0]+k*s*cos(m), v[m][1]-.004, v[m][2]+k*sin(m)], .012, 3, .003); } }); }
}

/* abside, déambulatoire, chapelles */
function rondPoint(g) {
  const ab = abside.slice(2, 8), K = [0, KH, -16.7], c = ab.map(([x, z]) => { const l = hypot(x, z+16); return [x - x/l*.42, z - (z+16)/l*.42]; });
  voute(g, c, HH+.2, K, c.map((_, i) => i < 5 ? { h: 22.95, etrier: 20.6, r: .13 } : { h: 23.55, r: 0 }), { rib: .16, ondule: .05 });
  for (let i = 0; i < 5; i++) {
    const p = pan(ab[i], ab[i+1]); g.dans(pose(p.mx, 0, p.mz, Math.atan2(-p.nx, -p.nz)), () => elevation(g, p.L+.1, p.L-1.02, 10.6, { tri: 3, ep: .42 }));
    /* raccord voûte-verrière */
    const d = demiArc(hypot(c[i+1][0]-c[i][0], c[i+1][1]-c[i][1])/2, 2.35, 8), L = 2*d[8][0], ux = (c[i+1][0]-c[i][0])/L, uz = (c[i+1][1]-c[i][1])/L, q = [...d.map(([x, y]) => [x, y]), ...d.slice(0, -1).reverse().map(([x, y]) => [L-x, y])].map(([x, y]) => [c[i][0]+ux*x, 20.6+y, c[i][1]+uz*x]); for (let k = 0; k+1 < q.length; k++) g.quad(q[k], [q[k][0]+p.nx*.6, q[k][1], q[k][2]+p.nz*.6], [q[k+1][0]+p.nx*.6, q[k+1][1], q[k+1][2]+p.nz*.6], q[k+1]);
    
  }
  for (let i = 1; i < 5; i++) { const [x, z] = ab[i], l = hypot(x, z+16); g.dans(pose(x, 0, z, Math.atan2((z+16)/l, -x/l)), () => pile(g, { r: .38, e: .82 })); }
  /* déambulatoire */
  const E = [[12.0,-16.1],[10.25,-23.6],[3.8,-28.1],[-3.8,-28.1],[-10.25,-23.6],[-12.0,-16.1]], I = ab.map(([x, z]) => { const l = hypot(x, z+16) || 1; return [x + x/l*.35, z + (z+16)/l*.35]; });
  for (let i = 0; i < 5; i++) { const q = [I[i], E[i], E[i+1], I[i+1]], k = [(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4, KB, (q[0][1]+q[1][1]+q[2][1]+q[3][1])/4]; voute(g, q, HB+.2, k, [{ h: 11.1, r: .22 }, { h: 11.15, etrier: 7.8, r: .3 }, { h: 11.1, r: 0 }, { h: 10.75, etrier: 8, r: .1 }], { rib: .13 }); }
  for (let i = 0; i < 6; i++) { const [x, z] = E[i], l = hypot(x, z+16) || 1; g.dans(pose(x, 0, z, Math.atan2((z+16)/l, -x/l)), () => pile(g, { r: .44, haut: false })); }
  for (const c of chap) { const m = [(c[0][0]+c[3][0])/2, (c[0][1]+c[3][1])/2], q = c.map(([x, z]) => { const l = hypot(x-m[0], z-m[1]); return [x-(x-m[0])/l*.42, z-(z-m[1])/l*.42]; }), k = [(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4, KB-.05, (q[0][1]+q[1][1]+q[2][1]+q[3][1])/4]; voute(g, q, HB+.2, k, [{ h: 10.95, etrier: 8.7, r: .1 }, { h: 10.95, etrier: 8.7, r: .1 }, { h: 10.95, etrier: 8.7, r: .1 }, { h: 11.1, r: 0 }], { rib: .12, ondule: .08 });
    for (const j of [1, 2]) { colonnette(g, q[j][0], q[j][1], .13, .9, HB, .5); g.boite(q[j][0]-.3, 0, q[j][1]-.3, q[j][0]+.3, .9, q[j][1]+.3); g.boite(q[j][0]-.3, HB, q[j][1]-.3, q[j][0]+.3, HB+.22, q[j][1]+.3); }
    /* soubassement et grille */
    for (let i = 0; i < 3; i++) { const p = pan(c[i], c[i+1], m); g.dans(pose(p.mx-p.nx*.42, 0, p.mz-p.nz*.42, Math.atan2(-p.nx, -p.nz)), () => { g.en(M.PEINT, () => g.boite(-p.L/2+.4, .6, 0, p.L/2-.4, 2.4, .03)); g.boite(-p.L/2+.35, 0, 0, p.L/2-.35, .6, .14); g.boite(-p.L/2+.35, 2.4, 0, p.L/2-.35, 2.55, .1); }); } }
}

/* portail intérieur du transept : grand gâble ajouré, tympan peint, niches latérales, tambour de bois */
function portailInterieur(mod, g, cote) {
  const ys = 7.8, w = 3.5;
  g.en(M.APPAREIL, () => { g.decoupe([[-2.3,0],[-w/2,0],...arc(0, ys, w, 3, 10),[w/2,0],[2.3,0],[2.3,11.4],[-2.3,11.4]], [], 0, .55); });
  for (const [d, z] of [[.02,.55],[.3,.66],[.58,.6]]) { g.moulure(arc(0, ys, w+2*d, 3+d, 11), boudin(0, z, .12, 6)); for (const s of [-1, 1]) colonnette(g, s*(w/2+d), z, .1, .9, ys+.1, .45); }
  for (const s of [-1, 1]) g.boite(s > 0 ? w/2-.05 : -w/2-.95, 0, 0, s > 0 ? w/2+.95 : -w/2+.05, .9, .85);
  g.decoupe([[-3, 9], ...arc(0, ys, w+1.4, 3.75, 11).filter(p => p[1] > 9.05), [3, 9], [0, 14.7]], [lobes(0, 12.75, 4, .27, .26), rond(-.95, 11.7, .2, 9), rond(.95, 11.7, .2, 9), rond(0, 13.6, .16, 8)], .5, .74); for (const s of [-1, 1]) crochets(g, [s*3, 9, .62], [0, 14.7, .62], 9, .15, s*.16, .1); fleuron(g, 0, 14.55, .62, 1.3); g.moulure([[-3,9],[0,14.7],[3,9]], [[0,.45],[.13,.45],[.13,.84],[0,.84]]);
  g.en(M.PEINT, () => g.decoupe([[-w/2, 7.3], ...arc(0, ys, w, 3, 10), [w/2, 7.3]], [], .05, .1)); g.dans(pose(0, 7.42, .11), () => { tableau(mod, 'int', g, cote < 0 ? 'sauveur' : 'vierge', 2.35, 0, .05, .0); for (const s of [-1, 1]) { tableau(mod, 'int', g, 'angeorant', 1.25, s*.88, .02, .0, -s*.9); tableau(mod, 'int', g, 'orant', .72, s*1.42, .02, .0, -s*.9); } });
  porteBras(mod, g, cote < 0);
  for (const s of [-1, 1]) g.dans(pose(s*3.75, 0, 0), () => {
    g.en(M.APPAREIL, () => g.decoupe(rect(-1.2, 0, 1.2, 9.4), [ogive(0, 2.3, 7.3, 1.45, 1.35, 7)], 0, .42)); panneauOr(mod, g, s*cote > 0 ? 'ange' : 'trompette', 'angeorant'); 
    g.moulure(arc(0, 7.3, 1.6, 1.45, 8), boudin(0, .42, .08)); g.decoupe([[-1.15, 8.1], ...arc(0, 7.3, 1.9, 1.75, 8).filter(p => p[1] > 8.15), [1.15, 8.1], [0, 11.9]], [lobes(0, 10, 3, .17, .17)], .38, .56); for (const q of [-1, 1]) { crochets(g, [q*1.15, 8.1, .47], [0, 11.9, .47], 6, .12, q*.13, .06); g.dans(pose(q*1.2, 0, .4), () => { g.boite(-.17, 0, -.3, .17, 8.4, .17); g.dans(pose(0, 8.4, 0), () => pinacle(g, .36, 1.3, 1.9, 3)); }); } fleuron(g, 0, 11.8, .47, .95);
  });
}

/* travée du clocher : porche intérieur, tribune, voûte haute */
function narthex(g, mod) {
  const Z = 41, z1 = 48.4;
  for (const s of [-1, 1]) {
    g.en(M.APPAREIL, () => { g.boite(s > 0 ? 2.25 : -6.3, 0, Z, s > 0 ? 6.3 : -2.25, 12.2, 43.2); g.boite(s > 0 ? 5.1 : -6.3, 12.2, Z, s > 0 ? 6.3 : -5.1, 23.6, 43.0);  });
    for (const x of [2.25, 2.62, 2.98, 3.32, 3.64, 5.55]) colonnette(g, s*x, Z-.04, .14, .9, x > 2.8 && x < 5 ? 10.6 : HB+.4, .5); g.boite(s > 0 ? 2.05 : -6.4, 0, Z-.35, s > 0 ? 6.4 : -2.05, .9, Z); colonnette(g, s*5.05, Z, .17, 13, HH, .6);
    /* panneau peint : saint sous arcature */
    g.dans(pose(s*4.6, 0, Z, PI), () => { g.en(M.PEINT, () => g.decoupe(ogive(0, 3.1, 7.2, .82, .7, 5), [], 0, .05)); g.moulure(ogive(0, 3.1, 7.2, .92, .8, 6), boudin(0, .04, .05)); tableau(mod, 'int', g, s > 0 ? 'epvre' : 'sigisbert', 2.05, 0, 4.75, .065, 0); g.en(23, () => g.moulure(ogive(0, 3.2, 7.2, .72, .6, 6), boudin(0, .06, .010, 4), 0, true)); g.en(M.BLANC, () => g.boite(-.42, 1.5, 0, .42, 2.75, .05)); g.moulure(rect(-.42, 1.5, .42, 2.75), boudin(0, .05, .045, 6), 0, true); ecrit(mod, g.r.clone().multiply(pose(0, 0, .056)), s > 0 ? 'consecration' : 'pays', 0, 2.125, .80, 1.20); });
    /* arcs latéraux, bas et haut */
    g.dans(pose(s*5.9, 0, 45.1, -s*PI/2), () => { g.en(M.APPAREIL, () => { g.decoupe([[-1.95,7.7],...arc(0, 7.7, 3.7, 2.9, 9),[1.95,7.7],[1.95,11.9],[-1.95,11.9]], [], -.35, .35); g.decoupe([[-2.1,15.1],...arc(0, 15.1, 4, 4.6, 9),[2.1,15.1],[2.1,23.6],[-2.1,23.6]], [], -.35, .35); }); for (const [a, b, c] of [[7.7,3.7,2.9],[15.1,4,4.6]]) g.moulure(arc(0, a, b, c, 9), boudin(0, .35, .13)); });
    voute(g, [bord(s*6.1,41.0), bord(s*11.7,41.0), bord(s*11.7,z1+.4), bord(s*6.1,z1+.4)], HB+.2, [s*8.9, KB, 44.9], [{ h: 11.1, r: .24 }, { h: 11.2, etrier: 7.9, r: .1 }, { h: 11.1, r: .1 }, { h: 11.1, r: .1 }], { rib: .14 });
    voute(g, [bord(s*6.1,41.6), bord(s*11.7,41.6), bord(s*11.7,z1+.4), bord(s*6.1,z1+.4)], HH+.2, [s*8.9, 23.6, 45.1], [{ h: 23.2, r: .1 }, { h: 23.0, etrier: 18.4, r: .12 }, { h: 23.0, etrier: 18.4, r: .12 }, { h: 23.2, r: .1 }], { rib: .16 });
    g.en(M.DALLES, () => g.boite(s > 0 ? 5.9 : -11.8, 11.9, 40.8, s > 0 ? 11.8 : -5.9, 12.2, ZF-.6)); g.en(M.APPAREIL, () => g.boite(s > 0 ? 6 : -11.8, 12.1, 40.6, s > 0 ? 11.8 : -6, 23.6, 41.1)); g.dans(pose(s*11.72, 0, 41, -s*PI/2), () => dosseret(g));
  }
  /* mur vers la nef : arc bas, arc haut */
  g.dans(pose(0, 0, Z+.4), () => { g.en(M.APPAREIL, () => { g.decoupe([[-2.3,7.9],...arc(0, 7.9, 4.4, 2.75, 12),[2.3,7.9],[2.3,12.2],[-2.3,12.2]], [], -.4, .5); g.decoupe([[-5.2,15.1],...arc(0, 15.1, 10.2, 8.4, 12),[5.2,15.1],[5.2,24],[-5.2,24]], [], -.35, .5); }); for (const d of [0, .35]) g.moulure(arc(0, 7.9, 4.4+2*d, 2.75+d, 12), boudin(0, -.42, .12)); g.moulure(arc(0, 15.1, 10.2, 8.4, 14), boudin(0, -.36, .2)); });
  voute(g, [bord(-3.6,41.8), bord(3.6,41.8), bord(3.6,z1), bord(-3.6,z1)], 7.4, [0, 10.9, 45.1], [{ h: 10.6, r: 0 }, { h: 10.6, r: .12 }, { h: 10.6, r: .1 }, { h: 10.6, r: .12 }], { rib: .15 });
  voute(g, [bord(-5.2,41.8), bord(5.2,41.8), bord(5.2,z1), bord(-5.2,z1)], HH+.2, [0, KH, 45.1], [{ h: 23.4, r: 0 }, { h: 23.4, r: .15 }, { h: 23.4, r: .15 }, { h: 23.4, r: .15 }], { rib: .18 });
  g.en(M.DALLES, () => { g.boite(-6.0, 11.9, 40.8, 6.0, 12.2, 46.8); g.boite(-3.7, 11.9, 46.8, 3.7, 12.2, ZF-1); }); murOrgue(mod, g);
}

/* mur en ébrasement derrière le grand orgue, bandeau peint : chrisme et instruments de musique (vue à 360° de la nef) */
function murOrgue(mod, g) { const Y = 16.3, z = 42.05, porte = s => s < 0 ? [[-5.07,12.2],...arc(-4.65, 13.82, .84, .40, 7),[-4.23,12.2]] : [[4.23,12.2],...arc(4.65, 13.82, .84, .40, 7),[5.07,12.2]]; g.en(M.APPAREIL, () => g.decoupe([[-5.15,12.2],...porte(-1),[-3.5,12.2],...arc(0, Y, 7, 5.4, 16),[3.5,12.2],...porte(1),[5.15,12.2],[5.15,Y],...arc(0, 15.6, 10.3, 8.4, 14).reverse(),[-5.15,Y]], [], z, z+.35));
  /* cinq voussures blanches en retrait, tore à l'arête, fond noir */ for (let i = 0; i < 5; i++) { const d = i*.38, P = [[-3.5+d,12.2],...arc(0, Y, 7-2*d, 5.4-d, 16),[3.5-d,12.2]]; g.moulure(P, [[0,z+i*.42],[0,z+i*.42+.20],[-.08,z+i*.42+.26],[-.38,z+i*.42+.42]]); g.moulure(P, boudin(-.02, z+i*.42+.03, .075, 6)); g.moulure(P, boudin(-.10, z+i*.42+.25, .035, 5)); } g.en(M.NOIR, () => g.decoupe([[-1.75,12.2],...arc(0, Y, 3.5, 3.7, 14),[1.75,12.2]], [], z+2.10, z+2.14));
  g.dans(pose(0, 0, z, PI), () => { /* liseré brun au bord de la voûte */ g.en(M.PEINT, () => g.moulure(arc(0, 15.6, 9.9, 8.1, 16), [[0,.02],[.13,.02]]));
    /* rinceaux, chrisme et instruments */ const E = 226, F = 218, X = x => (x-878)/E, V = y => 21.80-(y-300)/F, a = X(120), b = X(1640), h = V(0), k = V(950); mod.vitre(g.r.clone().multiply(pose(0, 0, .03)), rect(a, k, b, h), (x, y) => uvDecor((x-a)/(b-a), (h-y)/(h-k)), 27); }); }
