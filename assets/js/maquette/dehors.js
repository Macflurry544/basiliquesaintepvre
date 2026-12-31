/* L'extérieur : contreforts, arcs-boutants, toits, façade, clocher, campanile, chevet */
import * as THREE from 'three';
const abs = Math.abs;
import { M, PI, cos, sin, hypot, pose, arc, ogive, rect, rond, lobes, lancette, boudin, crochets, fleuron, gable, pinacle, balustrade, fenetre, courbe, feuille, chapeau } from './outils.js';
import { rose } from './murs.js';
import { pose3, poseM } from './sculptures.js';
import { SOL, PAS, X1, X2, ZF, XT, pilesNef, travees, abside, chap, pan, decale } from './plan.js';

const EG = 23.7, FA = 31.4, EA = 24.4;            // corniche, faîte, égout du grand comble
const oct = (r, ph = PI/8) => Array.from({ length: 8 }, (_, i) => [cos(ph+i*PI/4)*r/cos(PI/8), sin(ph+i*PI/4)*r/cos(PI/8)]);
/* corniche courante, en local le long de x */
const corniche = (g, l, y, z, s = .28) => { g.boite(-l/2, y-.32, z-.2, l/2, y-.14, z+s*.55); g.boite(-l/2, y-.14, z-.2, l/2, y+.06, z+s); };
/* croix fleuronnée ajourée */
export function croixFer(g, x, y, z, h, ry = 0) { g.en(M.METAL, () => g.dans(pose(x, y, z, ry), () => { const r = h*.018; g.tige([0,0,0], [0,h,0], r, 6); g.tige([-h*.27,h*.66,0], [h*.27,h*.66,0], r, 6); for (const [a, b] of [[0,h],[-h*.27,h*.66],[h*.27,h*.66]]) { g.boule(a, b, 0, h*.035, 6); for (const s of [-1, 1]) g.boule(a + (a ? 0 : s*h*.05), b - (a ? s*h*.05 : h*.05), 0, h*.024, 5); } for (const s of [-1, 1]) for (const t of [-1, 1]) g.tige([s*h*.03, h*.66+t*h*.03, 0], [s*h*.11, h*.66+t*h*.11, 0], r*.6, 4); g.boule(0, 0, 0, h*.06, 8); })); }

/* contrefort de bas-côté surmonté de sa culée et de son arc-boutant ; +z local : dehors, z = 0 sur l'axe de la pile haute */
function arcBoutant(g, { portee = 6.2, epais = .52, bas = 14.9, haut = 21.6, tete = 19, h2 = 4.1, sol = SOL, contre = true, saillie = 1.55 } = {}) {
  const z0 = portee, z1 = portee + saillie;
  g.en(M.APPAREIL, () => {
    if (contre) { g.boite(-.62, sol, z0-.2, .62, sol+1.7, z1+.18); g.tronc(-.62, sol+1.7, z0-.2, .62, sol+1.95, z1+.18, .07, .12); g.boite(-.55, sol+1.9, z0-.2, .55, 8.6, z1); const P = [[-.55,8.6,z1],[.55,8.6,z1],[.55,9.6,z1-.5],[-.55,9.6,z1-.5]]; g.quad(...P); g.boite(-.55, 8.6, z0-.2, .55, 11.7, z1-.5); for (const s of [-1, 1]) g.tri([s*.55,8.6,z1-.5], [s*.55,8.6,z1], [s*.55,9.6,z1-.5]); }
    g.boite(-.72, 11.7, z0-.35, .72, 13.2, z1-.25); g.tronc(-.8, 13.2, z0-.4, .8, 13.45, z1-.2, .16, .16); g.boite(-.5, 13.4, z0-.25, .5, 16.4, z1-.42); g.tronc(-.6, 16.3, z0-.3, .6, 16.55, z1-.32, .1, .1);
    /* l'arc : deux courbes, un écoinçon ajouré */
    const n = 14, bs = [], hs = []; const zi = z0-.2, zm = .15;
    for (let i = 0; i <= n; i++) { const t = i/n*PI/2; bs.push([-(zi - (zi-zm)*(1-cos(t))), 0]); }
    const ptsB = []; for (let i = 0; i <= n; i++) { const f = i/n*1.42; ptsB.push([-(zi - (zi-zm)*(1-cos(f))/(1-cos(1.42))), bas - 1.2 + (haut - .75 - bas + 1.2)*sin(f)/sin(1.42)]); }
    const c = [...ptsB, [-zm, haut], [-(zi), tete - .1]], cx = -(zi - 1.02), cy = bas + (tete - bas)*.60, q = [lobes(cx, cy, 4, .27, .27), [[cx+.62, cy+.62],[cx+1.35, cy+1.02],[cx+.95, cy+.35]]];
    g.dans(new THREE.Matrix4().makeRotationY(PI/2), () => { g.decoupe(c, q, -epais/2, epais/2); for (const s of [-1, 1]) g.moulure(rond(cx, cy, .66, 20), boudin(0, s*epais/2, .06, 4), 0, true); g.moulure([[-zi, tete-.1], [-zm, haut]], [[-.12, -epais/2-.1], [.2, -epais/2-.1], [.3, 0], [.2, epais/2+.1], [-.12, epais/2+.1]]); });
  });
  g.dans(pose(0, 16.5, (z0+z1)/2 - .34), () => pinacle(g, .92, tete - 16.5 + .3, h2, 3));
}

/* gâble au-dessus d'une fenêtre haute, relié au garde-corps */
const gableHaut = (g, w = 3.7, l = 4.5) => { gable(g, { w: w - .1, ys: 19.42, ha: 22.62, y0: 20.6, sommet: 27.9, z: .36, e: .26, l, crocs: 9, jour: 3 }); };
const gardeHaut = (g, l) => { g.dans(pose(), () => { corniche(g, l, EG, .38, .42); }); };

/* sculptures de l'atelier, en pierre */
let MOD = null; const fig = (g, nom, h, x, y, z, ry = 0) => pose3(MOD, 'ext', g, nom, h, x, y, z, ry, .017);
const relief = (g, nom, h, x, y, z, ry = 0, k = .62, pas = .017, teinte = 0) => poseM(MOD, 'ext', g, nom, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(h, h, h*k)).multiply(new THREE.Matrix4().makeRotationY(ry)), pas, teinte);
/* dais à trois gâbles au-dessus d'une statue, console feuillue dessous ; largeur 1 */
const dais = g => { g.prisme([[-.42,-.4],[.42,-.4],[.5,.02],[.26,.40],[-.26,.40],[-.5,.02]], 0, .16); for (const a of [-PI/3.1, 0, PI/3.1]) g.dans(pose(sin(a)*.05, 0, 0, a), () => { g.decoupe([[-.27,.12],[.27,.12],[.27,.42],[0,1.02],[-.27,.42]], [lancette(0, .16, .42, .26), lobes(0, .68, 3, .05, .05)], .34, .46); fleuron(g, 0, .98, .40, .42); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.boule(s*(.25-.075*i), .50+.17*i, .41, .045, 5); }); g.tour([[.22,.1],[.20,.9],[.07,1.5],[.03,1.9]], 6, 0, 0, -.02, false); fleuron(g, 0, 1.8, -.02, .5); for (const x of [-.46, .46]) { g.tige([x,-.1,.06],[x,.62,.06], .045, 5); g.tour([[.06,0],[0,.42]], 4, x, .62, .06, false); } };
const socle = g => { chapeau(g, 0, -.42, 0, .17, .36, 7); g.prisme(oct(.40), -.08, 0); for (const x of [-.17, .17]) { g.tige([x, -1.75, -.02], [x, -.40, -.02], .075, 7); g.tour([[.14,0],[.14,.07],[.09,.16]], 7, x, -1.85, -.02); } };
const surConsole = (g, nom, h, x, y, z, ry, l = h*.36, dy = .12, pied = true) => { const m = (yy, k) => g.r.clone().multiply(pose(x, yy, z, ry, k)); if (pied) MOD.place('socle', 'ext', m(y, l), socle); fig(g, nom, h, x, y, z, ry); MOD.place('dais', 'ext', m(y+h*1.02+dy, l), dais); };
/* cordon de petites figures le long d'une voussure, la tête vers la clef */
function cordon(g, ligne, z, h, k0) { const L = [0]; for (let i = 1; i < ligne.length; i++) L.push(L[i-1]+hypot(ligne[i][0]-ligne[i-1][0], ligne[i][1]-ligne[i-1][1])); const T = L[L.length-1], n = Math.floor(T/2/(h*1.14)), noms = ['vprophete', 'vange', 'vroi'], pt = d => { let i = 1; while (i < L.length-1 && L[i] < d) i++; const u = (d-L[i-1])/(L[i]-L[i-1]), a = ligne[i-1], b = ligne[i]; return [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, Math.atan2(b[1]-a[1], b[0]-a[0])]; };
  for (const s of [0, 1]) for (let k = 0; k < n; k++) { const d = (k+.10)*T/2/n, [x, y, a] = pt(s ? T-d : d), m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationZ(a-PI/2+(s ? PI : 0))); poseM(MOD, 'ext', g, noms[(k*2+k0+s) % 3], m.clone().scale(new THREE.Vector3(h, h, h)), .045); g.dans(m, () => { g.tour([[0,-.06],[.17,-.03],[.21,.02]].map(([r, q]) => [r*h/.5, q*h/.5]), 7, 0, 0, h*.10); }); } }
export function dehors(mod) { MOD = mod;
  const g = mod.lots.ext, C = 'ext';
  nef(mod, g, C); toits(mod, g, C); transept(mod, g, C); chevet(mod, g, C); facade(mod, g, C); clocher(mod, g, C); campanile(mod, g, C);
}

function nef(mod, g, C) {
  for (const s of [-1, 1]) {
    const f = s*PI/2;
    pilesNef.forEach((z, k) => { if (k === 0) return; mod.place('ab', C, pose(s*6.35, 0, z, f), g => arcBoutant(g));
      g.dans(pose(s*13.0, 0, z, f), () => fig(g, 'gargouille', 1.05, 0, 11.5, .55));
      if (k < 7) mod.place('pin-nef', C, pose(s*6.55, 21.4, z, f), g => { g.en(M.APPAREIL, () => g.boite(-.42, -8.6, -.4, .42, 3, .3)); g.dans(pose(0, 2.2, 0), () => pinacle(g, .74, 2.5, 3.1, 3)); }); });
    for (const z of travees) {
      mod.place('gable', C, pose(s*5.95, 0, z, f), g => { gardeHaut(g, PAS); gableHaut(g); for (const q of [-1, 1]) g.dans(pose(q*2.0, 0, 0), () => balustrade(g, .95, EG+.06, 1.0, .62)); });
      mod.place('garde-bas', C, pose(s*X2, 0, z, f), g => { corniche(g, PAS, 12.1, .45, .36); balustrade(g, PAS - 1.3, 12.16, 1, .62); g.en(M.APPAREIL, () => { g.boite(-PAS/2, SOL, .4, PAS/2, SOL+1.6, .62); g.tronc(-PAS/2, SOL+1.6, .3, PAS/2, SOL+1.8, .62, 0, .16); }); g.boite(-PAS/2, 2.3, .4, PAS/2, 2.5, .56); });
      /* combles des bas-côtés */
      g.en(M.TOIT, () => { const a = [s*12.1, 12.3], b = [s*6.3, 14.55]; g.quad([a[0],a[1],z-PAS/2], [b[0],b[1],z-PAS/2], [b[0],b[1],z+PAS/2], [a[0],a[1],z+PAS/2]); });
    }
  }
}

function toits(mod, g, C) {
  const zA = 40.8, E = 5.95;
  g.en(M.TOIT, () => {
    const P = (x, z) => [x, FA - Math.abs(x)*(FA-EA)/E, z];
    for (const s of [-1, 1]) {
      /* nef, chœur, bras : les pans s'arrêtent sur les noues */
      g.quad([0,FA,0], [0,FA,36], [s*E,EA,zA], [s*E,EA,E]); g.quad([0,FA,0], [0,FA,-15.9], [s*E,EA,-15.9], [s*E,EA,-E]);
      for (const q of [-1, 1]) g.quad([0,FA,0], [s*(XT-.6),FA,0], [s*(XT-.6),EA,q*E], [s*E,EA,q*E]);
    }
    g.tri([0,FA,36], [5.95,EA,zA], [-5.95,EA,zA]); 
    const ab = decale(abside.slice(2, 8), .55); for (let i = 0; i < ab.length-1; i++) g.tri([0,FA,-15.9], [ab[i][0],EA,ab[i][1]], [ab[i+1][0],EA,ab[i+1][1]]);
  });
  /* crête dorée */
  const crete = g => g.en(M.METAL, () => { g.tige([-.5,.12,0], [.5,.12,0], .035, 4); g.tige([-.5,.85,0], [.5,.85,0], .025, 4); g.tige([0,0,0], [0,1.75,0], .03, 5); g.tige([-.2,1.45,0], [.2,1.45,0], .028, 4); g.fil(rond(-.25, .48, .24, 10).map(([x, y]) => [x, y, 0]).concat([[-.01, .48, 0]]), .022, 4); g.fil(rond(.25, .48, .24, 10).map(([x, y]) => [x, y, 0]).concat([[.49, .48, 0]]), .022, 4); g.boule(0, 1.75, 0, .07, 5); for (const q of [-1, 1]) g.fil([[0,.85,0],[q*.16,1.1,0],[q*.3,1.08,0]], .022, 4); });
  for (let z = 35.4; z > -15.8; z -= 1) if (Math.abs(z) > 2.3) mod.place('crete', C, pose(0, FA, z, PI/2), crete);
  for (const s of [-1, 1]) for (let x = 2.8; x < 18.4; x += 1) mod.place('crete', C, pose(s*x, FA, 0), crete);
  g.en(M.METAL, () => g.tour([[.12,0],[.1,.7],[.42,1],[.45,1.25],[.12,1.5],[.05,2]], 10, 0, FA, -15.9)); croixFer(g, 0, FA+1.9, -15.9, 3.6, PI/2);
  /* lucarnes d'aération */
  const luc = g => { g.en(M.TOIT, () => { g.boite(-.62, 0, .0, .62, 1.35, .1); for (const s of [-1, 1]) g.quad([s*.62,0,.06],[s*.62,0,.1],[s*.62,1.35,.1],[s*.62,1.35,-1.08]); g.tri([-.8,1.3,.3],[.8,1.3,.3],[0,2.3,.3]); for (const s of [-1, 1]) g.quad([s*.8,1.3,.3],[0,2.3,.3],[0,2.3,-1.88],[s*.8,1.3,-1.04]); }); g.en(M.NOIR, () => g.boite(-.4, .2, .08, .4, 1.2, .14)); for (let i = 0; i < 5; i++) g.boite(-.42, .25+i*.2, .1, .42, .31+i*.2, .2); };
  for (const s of [-1, 1]) for (const z of [13, 28, -10.8]) mod.place('lucarne', C, pose(s*4.2, 26.4, z, s*PI/2), luc);
  /* appentis des bas-côtés du chœur et du déambulatoire */
  g.en(M.TOIT, () => { for (const s of [-1, 1]) g.quad([s*12.1,12.3,-5.9],[s*6.3,14.4,-5.9],[s*6.3,14.4,-16],[s*12.1,12.3,-16.1]);
    const h = decale(abside.slice(2, 8), .75), b = [[12.3,-16.1],[10.25,-23.6],[3.8,-28.1],[-3.8,-28.1],[-10.25,-23.6],[-12.3,-16.1]]; for (let i = 0; i < 5; i++) g.quad([b[i][0],12.3,b[i][1]], [h[i][0],14.4,h[i][1]], [h[i+1][0],14.4,h[i+1][1]], [b[i+1][0],12.3,b[i+1][1]]);
    for (const c of chap) { const m = [(c[0][0]+c[1][0]+c[2][0]+c[3][0])/4, (c[0][1]+c[1][1]+c[2][1]+c[3][1])/4]; for (let i = 0; i < 4; i++) { const a = c[i], d = c[(i+1)%4]; g.tri([a[0],12.35,a[1]], [d[0],12.35,d[1]], [m[0],14.5,m[1]]); } }
  });
  for (const c of chap) { const m = [(c[0][0]+c[1][0]+c[2][0]+c[3][0])/4, (c[0][1]+c[1][1]+c[2][1]+c[3][1])/4]; mod.place('epi', C, pose(m[0], 14.3, m[1]), g => { fleuron(g, 0, 0, 0, 1.5); }); }
}

/* portail à voussures : arcs emboîtés, colonnettes, tympan sculpté, vantaux */
function portail(g, { w, porte, ys, tymp, W, sommet, prof, ordres = 5, gab, vantaux = 2, trumeau = false, statues = [], cordons = [], h = 1.95, base = 1.35, jourGable = 3, larg }) {
  const L = i => w/2 + .2 + (W - w/2 - .2)*i/ordres, A = i => tymp + (sommet - tymp)*i/ordres, Z = i => .1 + (prof - .1)*i/ordres, pas1 = L(1)-L(0);
  g.en(M.PIERRE, () => {
    /* tympan appareillé en claveaux, linteau */
    g.decoupe([[-w/2-.2, porte], ...arc(0, ys, w+.4, tymp-ys, 10), [w/2+.2, porte]], [], -.35, .1); g.boite(-w/2-.2, porte-.02, 0, w/2+.2, porte+.32, .22);
    for (const s of [-1, 1]) g.boite(s < 0 ? -w/2-.35 : w/2, 0, -.4, s < 0 ? -w/2 : w/2+.35, porte, .12);
    for (let i = 0; i < ordres; i++) {
      const a = arc(0, ys, 2*L(i), A(i)-ys, 14), b = arc(0, ys, 2*L(i+1), A(i+1)-ys, 14);
      g.decoupe([[-L(i+1), 0], ...b, [L(i+1), 0], [L(i), 0], ...a.slice().reverse(), [-L(i), 0]], [], Z(i)-.1, Z(i+1), { dos: false });
      g.moulure(arc(0, ys, 2*L(i)+.10, A(i)-ys+.05, 14), boudin(0, Z(i+1), .075, 6)); g.moulure(arc(0, ys, 2*L(i)+.24, A(i)-ys+.12, 14), boudin(0, Z(i+1)-.02, .03, 4));
      /* colonnettes, soubassement en talus */
      for (const s of [-1, 1]) { const x = s*(L(i)+.05); g.tige([x, base+.2, Z(i+1)], [x, ys-.25, Z(i+1)], .062, 7); chapeau(g, x, ys-.30, Z(i+1), .062, .26, 5); g.tour([[.13,0],[.13,.06],[.08,.16]], 7, x, base+.06, Z(i+1)); const q = [s*L(i), s*L(i+1)].sort((m, n) => m-n); g.boite(q[0], 0, Z(i), q[1], base-.18, Z(i+1)+.16); g.tronc(q[0], base-.18, Z(i), q[1], base+.08, Z(i+1)+.16, 0, .13); g.boite(q[0], .0, Z(i), q[1], .38, Z(i+1)+.24); }
      if (cordons.includes(i)) cordon(g, arc(0, ys+.05, L(i)+L(i+1)+.06, (A(i)+A(i+1))/2-ys+.03, 16), Z(i+1)-.02, Math.min(.62, pas1*1.75), i);
      else if (i) { const r = arc(0, ys, L(i)+L(i+1)+.04, (A(i)+A(i+1))/2-ys, 11); for (let k = 1; k < r.length-1; k++) if (r[k][1] > ys+.1) { const m = (r[k-1][0]+r[k][0])/2, n = (r[k-1][1]+r[k][1])/2; for (const [x, y] of [r[k], [m, n]]) feuille(g, [x, y, Z(i+1)], [0, 0, 1], [Math.sign(-x || 1)*.6, .8, 0], pas1*.36); } }
    }
    g.moulure(arc(0, ys, 2*W+.12, sommet-ys+.06, 16), [[0,-.1],[.24,-.1],[.24,.2],[0,.12]], prof);
    /* statues des ébrasements : console sur deux colonnettes, dais à gâbles */
    for (const [q, liste] of [[-1, statues[0] || []], [1, statues[1] || []]]) liste.forEach((nom, k) => { const i = liste.length > 3 ? k+1 : k+1; surConsole(g, nom, h, q*(L(i)+pas1*.62), base+1.85*h*.36+.12, Z(i+1)+.20, -q*.42); });
  });
  /* vantaux de chêne sculptés, d'après la planche « Portes en bois sculpté » */
  const n = vantaux, H = porte; g.en(M.BOIS, () => g.boite(-w/2, 0, -.38, w/2, H, -.33)); for (let i = 0; i < n; i++) { const a = -w/2 + w*i/n + .03, b = a + w/n - .06, c = (a+b)/2, l = b-a, Y = t => t*H; g.en(M.BOIS, () => g.boite(a, 0, -.34, b, H, -.20));
    g.en(M.BOISC, () => { const niche = (y0, y1) => ogive(c, y0, y1-l*.42, l*.50, l*.42, 6); g.decoupe(rect(a+.03, Y(.355), b-.03, Y(.70)), [niche(Y(.375), Y(.675))], -.20, -.14); g.decoupe(rect(a+.03, Y(.755), b-.03, Y(.975)), [niche(Y(.775), Y(.955))], -.20, -.14); g.moulure(niche(Y(.375), Y(.675)), boudin(0, -.14, .022, 5), 0, true); g.moulure(niche(Y(.775), Y(.955)), boudin(0, -.14, .022, 5), 0, true);
      g.boite(a, Y(.705), -.22, b, Y(.735), -.08); g.boite(a, Y(.278), -.22, b, Y(.296), -.09); g.boite(a, 0, -.22, b, Y(.05), -.10); for (let k = 0; k < 5; k++) feuille(g, [a+l*(k+.5)/5, Y(.328), -.18], [0, 0, 1], [k%2 ? .8 : -.8, .4, 0], .07);
      /* losanges du bas */ for (const q of [-1, 1]) { const x0 = c+q*l*.23; g.moulure(rect(x0-l*.19, Y(.07), x0+l*.19, Y(.262)), boudin(0, -.19, .018, 4), 0, true); for (let k = 0; k < 3; k++) { const y = Y(.102)+k*Y(.064), r = l*.15; g.moulure([[x0-r, y], [x0, y+r*1.05], [x0+r, y], [x0, y-r*1.05]], boudin(0, -.19, .016, 4), 0, true); g.boule(x0, y, -.18, r*.42, 6); } } });
    relief(g, ['pierre', 'evangeliste', 'evjeune', 'paul'][i%4], Y(.235), c, Y(.383), -.165, 0, .6, .026, 26); relief(g, i%2 ? 'vroi' : 'vprophete', Y(.125), c, Y(.79), -.165, 0, .6, .045, 26); }
  if (trumeau) { g.boite(-.24, 0, -.35, .24, porte, .12); g.prisme([[-.32,-.1],[-.32,.36],[-.16,.52],[.16,.52],[.32,.36],[.32,-.1]], 0, 1.5); g.prisme([[-.22,-.1],[-.22,.32],[-.12,.42],[.12,.42],[.22,.32],[.22,-.1]], 1.5, 2.75); surConsole(g, 'vierge', 2.0, 0, 3.3, .32, 0, .72, .12, false); chapeau(g, 0, 2.86, .22, .22, .36, 8); g.prisme(oct(.33).map(([x, z]) => [x, z+.24]), 3.2, 3.3); }
  const l = larg || 2*W + 1.3; if (gab) gable(g, { w: 2*W + .2, ys, ha: sommet + .1, y0: ys + (sommet-ys)*.25, sommet: gab, z: prof - .32, e: .34, l, crocs: 11, jour: jourGable });
}
/* claveaux autour d'un tympan sculpté en retrait */
function cadre(g, ys, w, h) { g.moulure(arc(0, ys, w, h, 14), boudin(0, .13, .05, 5)); g.boite(-w/2-.12, ys-.12, .1, w/2+.12, ys+.02, .42); const a = arc(0, ys, w, h, 10), n = a.length; g.en(M.NOIR, () => { for (let i = 1; i < n-1; i++) { const [x, y] = a[i], d = hypot(x, y-ys-h*.1), u = [x/d, (y-ys-h*.1)/d]; g.tige([x+u[0]*.06, y+u[1]*.06, .1], [x+u[0]*.5, y+u[1]*.5, .1], .006, 3); } }); }
/* tympan central : le Père tient la croix du Fils, la colombe au-dessus, les quatre vivants autour */
function tympanTrinite(g) { const Y = 6.12; cadre(g, Y, 3.95, 3.85); relief(g, 'trinite', 2.72, 0, Y+.08, .22, 0, .75); relief(g, 'colombe', 1.0, 0, Y+2.95, .12, 0, .7);
  g.boite(-1.75, Y+1.32, .1, -.80, Y+1.40, .34); g.boite(.80, Y+1.32, .1, 1.75, Y+1.40, .34); relief(g, 'ange', 1.30, -1.16, Y+1.38, .16, .5, .7); relief(g, 'aigle', 1.08, 1.12, Y+1.38, .16, 0, .7); relief(g, 'lion', 1.0, -1.26, Y+.06, .22, 0, .8); relief(g, 'boeuf', 1.0, 1.26, Y+.06, .22, 0, .8); }
/* tympans des petits portails : gloire en amande, anges et donateurs à genoux */
function tympanGloire(g, nom, ange2, y, k = 1) { g.dans(pose(0, y, 0, 0, k), () => { cadre(g, 0, 2.02, 2.42); const am = []; for (let i = 0; i <= 10; i++) { const t = i/10, q = .50*Math.pow(sin(PI*t), .8); am.push([q, .06+2.1*t]); } const c = [...am, ...am.slice(1, -1).reverse().map(([a, b]) => [-a, b])]; g.moulure(c, boudin(0, .16, .05, 5), 0, true); g.moulure(c.map(([a, b]) => [a*1.16, 1.11+(b-1.11)*1.06]), boudin(0, .13, .025, 4), 0, true);
  relief(g, nom, 1.62, 0, .18, .14, 0, .7); for (const s of [-1, 1]) { relief(g, ange2 ? 'angeorant' : 'orant', .80, s*.70, .04, .20, -s*1.0, .9); relief(g, 'vange', .50, s*.62, 1.02, .14, -s*.7, .8); } }); }

/* l'horloge du grand gâble : chiffres romains et aiguilles dorés sur la rose */
function horloge(g, r) { const N = ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']; g.en(M.METAL, () => { g.moulure(rond(0, 0, r*1.0, 40), boudin(0, .20, .035, 5), 0, true); for (let i = 0; i < 48; i++) { const t = i/48*2*PI; g.boule(cos(t)*r*1.0, sin(t)*r*1.0, .24, .022, 4); }
    N.forEach((c, i) => { const t = i*PI/6, h = .26, l = [...c].map(k => k === 'I' ? .045 : .10), L = l.reduce((a, b) => a+b, 0); let x = -L/2; const p = (u, v) => { const R = r*.70+v; return [sin(t)*R+cos(t)*u, cos(t)*R-sin(t)*u, .25]; }; [...c].forEach((k, j) => { const m = x+l[j]/2; if (k === 'I') g.tige(p(m, 0), p(m, h), .013, 4); if (k === 'V') { g.tige(p(m, 0), p(m-.036, h), .015, 4); g.tige(p(m, 0), p(m+.036, h), .009, 4); } if (k === 'X') { g.tige(p(m+.036, 0), p(m-.036, h), .015, 4); g.tige(p(m-.036, 0), p(m+.036, h), .009, 4); } x += l[j]; }); });
    /* aiguilles : dix heures dix */ for (const [t, L, e] of [[2*PI*(10+10/60)/12, r*.50, .030], [2*PI*10/60, r*.78, .020]]) { g.decoupe([[-e, -.12], [e, -.12], [e*1.2, L*.55], [e*2.6, L*.68], [0, L], [-e*2.6, L*.68], [-e*1.2, L*.55]].map(([u, v]) => [sin(t)*v+cos(t)*u, cos(t)*v-sin(t)*u]), [], .27, .295); } g.tour([[.0,0],[.07,0],[.07,.05],[0,.08]].map(([a, b]) => [a, b]), 10, 0, 0, .26); }); }

function facade(mod, g, C) {
  /* portail central */
  g.dans(pose(0, 0, ZF), () => {
    portail(g, { w: 4.2, porte: 5.7, ys: 6.1, tymp: 10.4, W: 4.55, sommet: 13.2, prof: 1.95, ordres: 6, vantaux: 4, trumeau: true, statues: [['pierre', 'paul', 'andre', 'thomas'], ['simon', 'evangeliste', 'jacques', 'evjeune']], cordons: [1, 2, 3, 4] });
    const e = .34, z = 1.62, o = arc(0, 6.1, 9.3, 7.2, 14), rr = 1.12; 
    g.decoupe([[-5.15, 8.2], ...o.filter(p => p[1] > 8.25), [5.15, 8.2], [0, 18.6]], [rond(0, 15.0, rr, 30), lobes(0, 16.75, 3, .16, .17), rond(-1.55, 13.55, .24, 10), rond(1.55, 13.55, .24, 10)], z, z+e);
    g.moulure([[-5.15, 8.2], [0, 18.6], [5.15, 8.2]], [[0,-.05],[.2,-.05],[.2,.5],[0,.5]], z); for (const s of [-1, 1]) crochets(g, [s*5.15, 8.2, z+.2], [0, 18.6, z+.2], 13, .19, s*.28, .16);
    g.dans(pose(0, 15.0, z+e/2), () => { rose(g, rr, { n: 8, e: .2, vitre: false }); horloge(g, rr); }); g.en(M.NOIR, () => g.decoupe(rond(0, 15.0, rr+.1, 24), [], z-.12, z-.05));
    /* le Sauveur du monde au sommet */
    g.tour([[.16,0],[.16,.4],[.42,.62],[.42,.8]], 8, 0, 18.4, z+.17); fig(g, 'sauveur', 2.35, 0, 19.2, z+.17);
    tympanTrinite(g);
  });
  for (const s of [-1, 1]) {
    g.dans(pose(s*8.85, 0, ZF), () => {
      portail(g, { w: 2, porte: 4.9, ys: 5.6, tymp: 8.5, W: 2.4, sommet: 10.4, prof: 1.75, ordres: 5, gab: 0, vantaux: 2, h: 1.72, base: 1.25, statues: s < 0 ? [['epvre', 'evangeliste', 'epvre'], ['epvre', 'simon', 'epvre']] : [['marie', 'evjeune', 'vierge'], ['vierge', 'jacques', 'marie']], cordons: [2, 4] }); tympanGloire(g, s < 0 ? 'epvre' : 'vierge', s > 0, 5.34);
      const z = 1.45, o = arc(0, 5.6, 5, 4.9, 12); g.decoupe([[-3.0, 7.6], ...o.filter(p => p[1] > 7.65), [3.0, 7.6], [0, 15]], [lobes(0, 12.15, 5, .36, .30), rond(0, 13.45, .2, 10), rond(-.98, 11.05, .17, 8), rond(.98, 11.05, .17, 8)], z, z+.3); g.en(M.NOIR, () => g.decoupe(rond(0, 12.15, .75, 20), [], z-.12, z-.06));
      g.moulure(rond(0, 12.15, .78, 28), boudin(0, z+.3, .09), 0, true); g.moulure([[-3, 7.6], [0, 15], [3, 7.6]], [[0,-.05],[.17,-.05],[.17,.44],[0,.44]], z); for (const q of [-1, 1]) crochets(g, [q*3, 7.6, z+.15], [0, 15, z+.15], 9, .16, q*.24, .13);
      g.tour([[.12,0],[.12,.3],[.3,.5],[.3,.62]], 8, 0, 14.85, z+.15); fig(g, 'ange', 1.6, 0, 15.45, z+.15);
      g.en(M.APPAREIL, () => { g.boite(-3.65, 9.2, .3, 3.65, 11.3, 1.0); g.quad([-3.65,11.3,1.0],[3.65,11.3,1.0],[3.65,12.4,.3],[-3.65,12.4,.3]); });
      /* fenêtre haute, son gâble, garde-corps */
      corniche(g, 6.4, EG, .45, .4); gable(g, { w: 3.5, ys: 19.8, ha: 22.85, y0: 20.8, sommet: 27.7, z: .46, l: 4.3, crocs: 8, jour: 3 }); for (const q of [-1, 1]) g.dans(pose(q*2.4, 0, 0), () => balustrade(g, 1.7, EG+.06, 1, .6));
    });
    /* contreforts entre les portails, niches et pinacles */
    g.dans(pose(s*5.6, 0, ZF + 1.45), () => { g.en(M.APPAREIL, () => { g.boite(-.72, SOL, -1.4, .72, 9.4, .55); g.tronc(-.8, 0, -1.4, .8, 1.5, .72, .06); }); g.boite(-.82, 9.3, -1.4, .82, 9.55, .66); niche(g, 0, 9.55, -.05, 2.3, s < 0 ? 'epvre' : 'jean'); for (const q of [-1, 1]) fig(g, 'gargouille', .95, q*.62, 9.05, .42, q*.75); });
    /* contrefort d'angle de la façade */
    for (const [x, z, f] of [[s*12.35, ZF + .7, 0], [s*12.95, ZF - .55, s*PI/2]]) g.dans(pose(x, 0, z, f), () => { g.en(M.APPAREIL, () => { g.boite(-.72, SOL, -1.6, .72, 1.2, .95); g.tronc(-.72, 1.2, -1.6, .72, 1.5, .95, .08); g.boite(-.62, 1.5, -1.6, .62, 11.6, .85); g.tronc(-.75, 11.6, -1.6, .75, 12.1, .95, .1, .2); g.boite(-.55, 12.1, -1.6, .55, 17.8, .45); g.tronc(-.55, 17.8, -1.6, .55, 19, .45, 0, .5); g.boite(-.5, 19, -1.6, .5, EG, -.1); }); g.dans(pose(0, 12.1, .72), () => pinacle(g, .5, 2.6, 2.4, 3)); });
    g.dans(pose(s*12.45, EG, ZF - .1), () => { g.en(M.APPAREIL, () => g.boite(-.75, -1.2, -.75, .75, .3, .75)); pinacle(g, 1.35, 1.9, 3.9, 5); });
    g.dans(pose(s*12.45, EG, 41.1), () => { g.en(M.APPAREIL, () => { g.boite(-.8, -11.5, -.7, .8, .3, .7); }); pinacle(g, 1.3, 1.7, 3.6, 5); });
    g.dans(pose(s*12.9, 0, 41.1, s*PI/2), () => { g.en(M.APPAREIL, () => { g.boite(-.8, SOL, -.4, .8, 11.8, 1.1); g.tronc(-.8, 11.8, -.4, .8, 13, 1.1, 0, .6); g.boite(-.7, 13, -.4, .7, 19.2, .5); g.tronc(-.7, 19.2, -.4, .7, 20.4, .5, 0, .4); }); });
    /* travée latérale du clocher */
    g.dans(pose(s*X2, 0, 45.2, s*PI/2), () => { corniche(g, 6.6, 12.1, .45, .3); corniche(g, 7.6, EG, .45, .4); gable(g, { w: 3.5, ys: 19.6, ha: 22.65, y0: 20.6, sommet: 27.7, z: .46, l: 4.3, crocs: 8, jour: 3 }); for (const q of [-1, 1]) g.dans(pose(q*2.75, 0, 0), () => balustrade(g, 1.7, EG+.06, 1, .6)); });
    /* le relevé laser de l'IGN donne une terrasse plate à droite et, à gauche, un toit de plomb qui ne monte que de 90 cm */
    g.dans(pose(s*8.3, 0, 45.2), () => { const a = 3.65, b = 4, y = EG+.4; if (s > 0) { g.en(M.DALLES, () => g.boite(-a, y-.3, -b, a, y, b)); g.en(M.APPAREIL, () => { g.boite(-a, y, -b, a, y+.22, -b+.28); g.boite(-a, y, b-.28, a, y+.22, b); g.boite(-a, y, -b, -a+.28, y+.22, b); g.boite(a-.28, y, -b, a, y+.22, b); }); g.en(M.TOIT, () => { g.boite(-.55, y, -.8, .55, y+.32, .4); }); }
      else { const S = [0, y+.9, 0]; g.en(M.ARDOISE, () => g.tri([-a,y,b],[a,y,b],S).tri([a,y,b],[a,y,-b],S).tri([a,y,-b],[-a,y,-b],S).tri([-a,y,-b],[-a,y,b],S)); } });
    /* tourelle d'escalier octogone */
    g.dans(pose(s*5.75, 0, ZF - .35), () => tourelle(g));
  }
  /* mur central : arc de la rose, bandeaux */
  g.dans(pose(0, 0, ZF), () => { g.moulure(arc(0, 18.6, 5.3, 4.5, 14), boudin(0, .12, .18, 6)); g.moulure(arc(0, 18.6, 5.9, 4.85, 14), [[0,0],[.2,0],[.2,.24],[0,.24]]); for (const q of [-1, 1]) { g.tige([q*2.65, 14, .12], [q*2.65, 18.6, .12], .18, 7); g.boule(q*2.65, 18.6, .12, .27, 7); } for (const q of [-1, 1]) g.en(M.PIERRE, () => g.moulure(rond(q*3.05, 22.6, .42, 18), boudin(0, .05, .06), 0, true)); });
}
/* niche à statue sous dais ajouré */
function niche(g, x, y, z, h, nom = 'epvre') { g.dans(pose(x, y, z), () => { g.tour([[.4,0],[.42,.25],[.3,.35]], 8); fig(g, nom, h*.72, 0, .35, 0); for (const [a, b] of [[-.55,.35],[.55,.35],[-.55,-.45],[.55,-.45]]) { g.tige([a,0,b], [a,h*.95,b], .075, 6); g.boule(a, h*.95, b, .13, 5); } g.boite(-.62, 0, -.75, .62, h, -.52); g.dans(pose(0, h*.95, -.05), () => pinacle(g, 1.12, .65, 2.5, 4)); }); }

function tourelle(g) {
  const F = 24.5, R = 1.5;
  g.en(M.APPAREIL, () => { g.prisme(oct(R), SOL, F-.5); g.prisme(oct(R), F-.5, F, oct(R+.22)); }); g.prisme(oct(R+.24), F, F+.18);
  for (let k = 0; k < 8; k++) g.dans(pose(0, 0, 0, k*PI/4), () => {
    const a = R*Math.tan(PI/8); for (const y of [15.5, 18.4, 21.3]) if (k%2 === 0) g.en(M.NOIR, () => { g.boite(-.05, y, R, .05, y+.55, R+.03); g.boite(-.2, y+.22, R, .2, y+.33, R+.03); });
    /* arcature ajourée */
    g.decoupe([[-a, F+.18], [a, F+.18], [a, 30], [-a, 30]], [ogive(0, F+1.05, 28.9, a*1.35, a*1.1, 5)], R-.16, R); g.en(M.VERRE, () => g.decoupe(rect(-a, F+.9, a, 29.9), [], R-.12, R-.1, { tranche: false, dos: false }));
    g.decoupe([[-a*.98, 29.4], ...arc(0, 29, a*1.45, a*1.2, 5).filter(p => p[1] > 29.45), [a*.98, 29.4], [0, 31.4]], [], R, R+.12); g.boule(0, 31.5, R+.06, .13, 5);
    g.dans(pose(0, 0, 0, PI/8), () => { const r = R/cos(PI/8); g.tige([0, F+.2, r], [0, 29.5, r], .1, 6); g.boule(0, 29.5, r, .16, 5); g.dans(pose(0, 29.6, r), () => g.tour([[.12,0],[.12,.6],[0,1.7]], 4, 0, 0, 0, false, PI/4)); for (let i = 0; i < 9; i++) { const t = (i+.5)/9.3; g.boule(0, 30.4 + t*7.2, r*.92*(1-t)+.12, .15*(1.1-.4*t), 5); } });
  });
  g.prisme(oct(R*.98), 30, 37.8, oct(.12)); fleuron(g, 0, 37.6, 0, 1.9);
}

function clocher(mod, g, C) {
  const Z = 45, r = 4.1;
  g.dans(pose(0, 0, Z), () => {
    /* souche au-dessus des combles */
    for (let k = 0; k < 4; k++) g.dans(pose(0, 0, 0, k*PI/2), () => {
      g.en(M.APPAREIL, () => {
        g.decoupe(rect(-r, 20, r, 29.4), k === 0 ? [rond(0, 19.6 + 40, .01, 3)].slice(1) : [], r-.6, r-.12);
        /* beffroi : deux baies jumelles par face */
        g.decoupe(rect(-r, 29.4, r, 41), [-1.42, 1.42].map(x => ogive(x, 30.1, 37.9, 2.05, 2, 9)), r-.75, r-.12);
      });
      /* galerie des quatre statues */
      if (k === 0 || k === 2) { g.decoupe(rect(-3.15, 24.7, 3.15, 28.75), [-2.25,-.75,.75,2.25].map(x => ogive(x, 25.3, 27.4, 1.24, .95, 6)), r-.12, r+.18); for (const x of [-2.25,-.75,.75,2.25]) { g.tour([[.12,0],[.3,.3],[.3,.38]], 7, x, 25.2, r+.12); fig(g, abs(x) > 1 ? 'evangeliste' : 'evjeune', 1.85, x, 25.58, r+.12, x < 0 ? .12 : -.12); } for (const x of [-3,-1.5,0,1.5,3]) g.tige([x, 24.8, r+.24], [x, 27.4, r+.24], .09, 6); }
      else g.decoupe(rect(-3.15, 24.7, 3.15, 28.75), [-2.25,-.75,.75,2.25].map(x => ogive(x, 25.3, 27.4, 1.24, .95, 6)), r-.12, r+.1);
      for (const y of [24.4, 29.0]) { g.boite(-r-.05, y, r-.2, r+.05, y+.22, r+.24); }
      for (const x of [-1.42, 1.42]) {
        /* remplage de tête, meneau, abat-sons */
        g.dans(pose(x, 0, r-.42), () => {
          g.decoupe([[-1.02, 36.9], ...arc(0, 37.9, 2.05, 2, 9).filter(p => p[1] > 36.95), [1.02, 36.9]], [lancette(-.5, 36.95, 37.35, .38).map(p => p), lancette(.5, 36.95, 37.35, .38), lobes(0, 38.75, 4, .25, .24)], -.14, .14); g.tige([0, 30.1, .1], [0, 37.6, .1], .12, 6);
          mod.place('noir-baie', 'masque', g.r.clone(), g => g.en(M.NOIR, () => g.boite(-1.02, 30.1, -.5, 1.02, 39.4, -.42))); g.en(M.METAL, () => { for (let i = 0; i < 17; i++) { const y = 30.9 + i*.37; g.quad([-1.02, y, .02], [1.02, y, .02], [1.02, y+.3, -.36], [-1.02, y+.3, -.36]); g.quad([-1.02, y-.05, .02], [1.02, y-.05, .02], [1.02, y, .02], [-1.02, y, .02]); } });
          balustrade(g, 2.05, 30.1, .75, .2, .16, .34);
          for (const [d, z, q] of [[.12,.32,.1],[.36,.36,.1]]) { g.moulure(arc(0, 37.9, 2.05+2*d, 2+d, 9), boudin(0, z, q, 6)); for (const s of [-1, 1]) { g.tige([s*(1.025+d), 30.1, z], [s*(1.025+d), 37.9, z], q, 6); g.boule(s*(1.025+d), 37.9, z, .17, 6); } }
        });
      }
      /* contreforts d'angle */
      for (const s of [-1, 1]) g.dans(pose(s*3.42, 0, r), () => { g.en(M.APPAREIL, () => { g.boite(-.68, 13, -.5, .68, 24.4, .55); g.boite(-.64, 24.4, -.5, .64, 29.2, .42); g.tronc(-.64, 29.2, -.5, .64, 29.7, .42, .06, .12); g.boite(-.56, 29.6, -.5, .56, 38.2, .28); g.boite(-.42, 38.2, -.5, .42, 40.7, .1); }); g.decoupe([[-.6,37.6],[.6,37.6],[.6,38.4],[0,39.7],[-.6,38.4]], [ogive(0,37.75,38.3,.6,.5,4)], .28, .42); for (const q of [-1, 1]) g.boule(q*.35, 39.05, .36, .1, 5); g.boule(0, 39.9, .36, .14, 5); });
      /* corniche feuillagée */
      g.boite(-r-.1, 40.55, r-.4, r+.1, 40.8, r+.28); g.boite(-r-.3, 40.95, r-.4, r+.3, 41.2, r+.5); for (let i = 0; i < 24; i++) g.boule(-r+(i+.5)*2*r/24, 40.87, r+.3, .12, 5);
      for (const s of [-1, 1]) for (const q of [.55]) fig(g, 'gargouille', 1.25, s*(r+.1), 40.78, r+.1, s*PI/4);
    });
    g.prisme(rect(-r, -r, r, r), 41, 41.35);
  });
  g.dans(pose(0, 0, Z), () => couronnement(g, r));
}
/* étage de couronnement et flèche ajourée */
function couronnement(g, r) {
  const Y0 = 41.3, YS = 73.6, R0 = 3.05, R1 = .30, H = YS - Y0, ray = y => R0 + (R1-R0)*(y-Y0)/H, tn = Math.tan(PI/8);
  for (let k = 0; k < 8; k++) {
    g.dans(pose(0, 0, 0, k*PI/4), () => {
      /* une face : plan incliné, jours en échelle */
      const L = hypot(H, R0-R1), ey = new THREE.Vector3(0, H/L, -(R0-R1)/L), ez = new THREE.Vector3(0, (R0-R1)/L, H/L), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0), ey, ez).setPosition(0, Y0, R0), j = [], bandes = [];
      const w = t => ray(Y0 + t*H)*tn; let t = .16, i = 0;
      while (t < .93) { const a = w(t)*.62, dt = Math.max(.016, a*1.75/L), y = (t + dt/2)*L; if (a < .06) break; if (i%3 === 0) j.push(lobes(0, y, i < 7 ? 6 : 4, a*.62, a*.40, PI/2, 4)); else if (i%3 === 1) j.push(ogive(-a*.45, y-a*.8, y+a*.25, a*.62, a*.6, 3), ogive(a*.45, y-a*.8, y+a*.25, a*.62, a*.6, 3)); else j.push(lobes(0, y, 4, a*.42, a*.40, PI/2, 4)); t += dt + .008; bandes.push(t - .004); t += .004; i++; }
      g.dans(m, () => { const a = w(0), b = w(1); g.decoupe([[-a,0],[a,0],[b,L],[-b,L]], j, -.2, 0); for (const t of bandes) { const q = w(t); g.boite(-q, t*L-.05, -.02, q, t*L+.05, .07); } });
      /* arêtier à crochets */
      g.dans(pose(0, 0, 0, PI/8), () => { const c = 1/cos(PI/8); g.tige([0, Y0, R0*c], [0, YS, R1*c], .16, 6, .07); for (let i = 0; i < 30; i++) { const y = Y0 + 1.2 + i*(H-1.6)/30, q = ray(y)*c + .2, e = .21 - .1*i/30; g.boule(0, y, q, e, 5, e*.8); } });
    });
  }
  /* lucarnes aux quatre faces (photographie du clocher) : baie étroite entre deux colonnettes, larmier à gargouilles, gâble très aigu percé
     d'un quatre-feuilles, d'une lancette et d'un oculus, oiseau aux ailes ouvertes au sommet */
  for (let k = 0; k < 4; k++) g.dans(pose(0, 0, 0, k*PI/2), () => {
    const z = 3.42, w = .74, yb = 46.0, yt = 51.9; g.decoupe([[-w, Y0], [w, Y0], [w, yb], [-w, yb]], [ogive(0, Y0+.02, 44.6, .86, .85, 6)], z-.42, z-.04); for (const s of [-1, 1]) { g.boite(s*(w-.02)-.10, Y0, z-1.3, s*(w-.02)+.10, yb, z-.06); for (const [x, q] of [[.53, .085], [.70, .070]]) { g.tour([[q*1.8,0],[q*1.8,.10],[q*1.2,.20],[q,.26],[q,3.1]], 8, s*x, Y0, z+.03); chapeau(g, s*x, Y0+3.05, z+.03, q, .34, 6); } }
    g.moulure(arc(0, 44.6, 1.04, 1.03, 7), boudin(0, z-.02, .07, 6)); g.boite(-w-.12, yb-.10, z-1.2, w+.12, yb+.10, z+.10); g.boite(-w-.05, yb-.20, z-1.2, w+.05, yb-.10, z+.03); for (const s of [-1, 1]) fig(g, 'gargouille', .85, s*(w-.05), yb-.16, z-.35, s*PI/2.4);
    g.decoupe([[-w, yb+.10], [w, yb+.10], [0, yt]], [lobes(0, 46.72, 4, .155, .15, 0), ogive(0, 47.45, 49.0, .24, .24, 4), rond(0, 49.72, .075, 8)], z-.24, z); g.moulure([[-w-.02, yb+.10], [0, yt+.10], [w+.02, yb+.10]], [[0,-.27],[.09,-.27],[.09,.07],[0,.07]], z);
    for (const s of [-1, 1]) { g.quad([s*w,yb+.1,z-.2],[0,yt,z-.2],[0,yt-1.2,ray(yt-1.2)-.1],[s*w,yb+.1,ray(yb)-.1]); for (let i = 0; i < 9; i++) { const t = (i+.6)/9.6, x = s*(w+.05)*(1-t), y = yb+.1+t*(yt-yb); feuille(g, [x, y, z-.10], [s*.95, -.10, .1], [.0, 1, .2], .24*(1-.25*t)); g.boule(x+s*.13, y+.10, z-.08, .062*(1-.2*t), 5); } }
    g.tour([[.10,0],[.12,.10],[.20,.30],[.24,.36],[.24,.44],[.0,.46]], 8, 0, yt-.05, z-.10); for (let i = 0; i < 6; i++) feuille(g, [cos(i*PI/3)*.14, yt+.14, z-.10+sin(i*PI/3)*.14], [cos(i*PI/3), .3, sin(i*PI/3)], [0, 1, 0], .17); fig(g, 'aigle', 1.05, .06, yt+.38, z-.10, PI/2);
    balustrade(g, .86, Y0, .85, z-.2, .12, .26); g.en(M.NOIR, () => g.boite(-.45, Y0+.8, z-1.0, .45, 45.4, z-.95));
  });
  /* clochetons d'angle : lanterne carrée posée sur la pointe, larmier à gargouilles, quatre pinacles d'angle, flèche à crochets, gros bouquet */
  for (let k = 0; k < 4; k++) g.dans(pose(0, 0, 0, k*PI/2), () => g.dans(pose(3.45, Y0, 3.45), () => {
    const q = .80, h = 4.35, hs = 3.15; g.dans(pose(0, 0, 0, PI/4), () => { g.boite(-q-.14, 0, -q-.14, q+.14, .24, q+.14);
      for (let i = 0; i < 4; i++) g.dans(pose(0, 0, 0, i*PI/2), () => {
        g.decoupe([[-q, .24], [q, .24], [q, h], [-q, h]], [ogive(0, .26, hs, 1.06, .98, 6)], q-.16, q); g.moulure(arc(0, hs, 1.22, 1.14, 7), boudin(0, q+.01, .055, 5)); balustrade(g, 1.05, .24, .70, q-.12, .10, .24);
        for (const s of [-1, 1]) { g.tour([[.12,0],[.12,.08],[.075,.18],[.065,.24],[.065,hs-.30]], 7, s*(q-.17), .24, q+.03); chapeau(g, s*(q-.17), hs-.10, q+.03, .065, .27, 5); }
        g.boite(-q-.20, h, -.1, q+.20, h+.17, q+.20); g.boite(-q-.10, h-.12, 0, q+.10, h, q+.10); g.decoupe([[-q*.62, h+.17], [q*.62, h+.17], [0, h+1.62]], [lobes(0, h+.55, 3, .10, .10)], q-.10, q+.02); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const t = (j+.6)/4.6; feuille(g, [s*q*.64*(1-t), h+.17+t*1.45, q-.04], [s*.95, 0, .1], [0, 1, .2], .17); } fleuron(g, 0, h+1.55, q-.04, .50); });
      for (const a of [-1, 1]) for (const b of [-1, 1]) { g.dans(pose(a*q, h+.15, b*q), () => { g.boite(-.15, 0, -.15, .15, .55, .15); g.tour([[.17,.55],[.17,.62],[.03,2.05]], 4, 0, 0, 0, false, PI/4); for (let j = 0; j < 5; j++) for (let c = 0; c < 4; c++) { const t = (j+.5)/5.4, e = c*PI/2+PI/4; feuille(g, [cos(e)*(.17*(1-t)+.02), .62+t*1.4, sin(e)*(.17*(1-t)+.02)], [cos(e), 0, sin(e)], [0, 1, 0], .15*(1-.3*t)); } g.tour([[.03,1.95],[.10,2.05],[.12,2.14],[.03,2.22],[0,2.30]], 6); }); fig(g, 'gargouille', .85, a*(q+.05), h-.10, b*(q+.05), Math.atan2(a, b)); } });
    /* flèche octogone */ const f0 = h+.17, f1 = 11.15, R = .74; g.prisme(oct(R), f0, f1, oct(.13)); for (let i = 0; i < 8; i++) { const t = i*PI/4+PI/8; for (let j = 0; j < 11; j++) { const u = (j+.5)/11.4, d = R*1.06*(1-u)+.13*u; feuille(g, [cos(t)*d, f0+u*(f1-f0), sin(t)*d], [cos(t), 0, sin(t)], [0, 1, 0], .24*(1-.35*u)); g.boule(cos(t)*(d+.12*(1-.4*u)), f0+u*(f1-f0)+.10, sin(t)*(d+.12*(1-.4*u)), .055*(1-.3*u), 4); } }
    g.tour([[.12,0],[.16,.14],[.13,.24],[.24,.42],[.30,.52],[.16,.58],[.12,.70],[.22,.86],[.24,.92],[.0,.98]], 8, 0, f1-.1, 0); for (const [y, r, s] of [[f1+.22, .20, .24], [f1+.66, .15, .20]]) for (let i = 0; i < 8; i++) { const t = i*PI/4; feuille(g, [cos(t)*r, y, sin(t)*r], [cos(t), .3, sin(t)], [0, 1, 0], s); }
  }));
  /* bouquet, croix */
  g.tour([[.3,0],[.55,.35],[.42,.6],[.3,.9],[.5,1.25],[.34,1.6],[.14,2.1],[.1,2.6]], 12, 0, YS-.2, 0); for (let i = 0; i < 8; i++) { const t = i*PI/4; g.boule(cos(t)*.55, YS+.2, sin(t)*.55, .17, 5); g.boule(cos(t)*.46, YS+1.1, sin(t)*.46, .14, 5); } croixFer(g, 0, 75.8, 0, 4.4);
}

function campanile(mod, g, C) {
  const m = M.TOIT; g.en(M.METAL, () => {
    g.prisme(oct(2.05), 29, 32.2); g.prisme(oct(2.2), 32.2, 32.5);
    for (let k = 0; k < 8; k++) { g.dans(pose(0, 0, 0, k*PI/4), () => {
      const R = 1.62, a = R*Math.tan(PI/8), A = 2.05*Math.tan(PI/8);
      g.dans(pose(0, 0, 0), () => balustrade(g, 2*A, 32.5, .9, 2.02, .08, .3));
      g.decoupe(rect(-a, 32.5, a, 41.6), [lancette(-a*.45, 33.6, 36, a*.32), lancette(a*.45, 33.6, 36, a*.32), lancette(-a*.45, 37.2, 39.5, a*.32), lancette(a*.45, 37.2, 39.5, a*.32), lobes(0, 40.6, 4, .13, .12)], R-.1, R);
      g.decoupe([[-a,40.9],[a,40.9],[0,43.6]], [lobes(0, 41.8, 3, .1, .1)], R, R+.07); g.boule(0, 43.7, R+.04, .12, 5); g.dans(pose(0, 0, 0, PI/8), () => { const r = R/cos(PI/8), o = 2.2; g.tige([0,32.5,r],[0,41.8,r],.09,5); g.tige([0,32.5,o],[0,38.2,o],.085,5); g.dans(pose(0,38.1,o), () => g.tour([[.14,0],[.14,.3],[0,1.7]], 5)); g.tige([0,37.2,o],[0,38.6,r],.05,4); g.dans(pose(0,41.6,r+.06), () => g.tour([[.13,0],[.13,.4],[0,1.9]], 5)); for (let i = 0; i < 14; i++) { const t = (i+.5)/14; g.boule(0, 42.5+t*9, 1.45*(1-t)+.16, .1*(1.1-.5*t), 4); } });
    }); }
    g.prisme(oct(1.45), 41.6, 52, oct(.08)); g.tour([[.1,0],[.3,.3],[.12,.6],[.24,.9],[.05,1.4]], 8, 0, 51.6, 0);
  }); croixFer(g, 0, 52.8, 0, 3.1);
}

function transept(mod, g, C) {
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) {
      const r = q > 0 ? 0 : PI;
      for (const x of [9.1, 15.75]) mod.place('gable-t', C, pose(s*x, 0, q*5.95, r), g => { gardeHaut(g, 6.4); gableHaut(g); for (const k of [-1, 1]) g.dans(pose(k*2.35, 0, 0), () => balustrade(g, 1.6, EG+.06, 1, .62)); });
      /* contrefort intermédiaire */
      g.dans(pose(s*12.25, 0, q*6.2, r), () => { g.en(M.APPAREIL, () => { g.boite(-.5, 11, -.3, .5, 20.2, .75); g.tronc(-.5, 20.2, -.3, .5, 21.3, .75, 0, .5); g.boite(-.42, 21, -.3, .42, 24.6, .3); }); g.dans(pose(0, 23.6, .1), () => pinacle(g, .74, 2.5, 3.1, 3)); });
      if (q > 0) g.dans(pose(s*15.75, 0, 5.95), () => { corniche(g, 7, 12.1, .4, .3); g.dans(pose(), () => balustrade(g, 5.4, 12.16, 1, .55)); g.en(M.APPAREIL, () => g.boite(-3.5, SOL, .3, 3.5, SOL+1.7, .6)); });
      /* contreforts d'angle, deux par coin */
      for (const [x, z, f] of [[s*18.9, q*6.35, r], [s*19.9, q*5.75, s*PI/2]]) g.dans(pose(x, 0, z, f), () => { g.en(M.APPAREIL, () => { g.boite(-.85, SOL, -.6, .85, 1.1, 1.55); g.tronc(-.85, 1.1, -.6, .85, 1.4, 1.55, .08); g.boite(-.77, 1.4, -.6, .77, 12, 1.45); g.boite(-.85, 12, -.6, .85, 12.25, 1.55); g.tronc(-.77, 12.25, -.6, .77, 13.4, 1.45, 0, .62); g.boite(-.7, 13, -.6, .7, 20.4, .85); g.tronc(-.7, 20.4, -.6, .7, 21.9, .85, 0, .7); }); g.decoupe([[-.6,12.25],[.6,12.25],[.6,13.4],[0,15],[-.6,13.4]], [], .9, 1.35); for (const k of [-1, 1]) g.boule(k*.35, 14.3, 1.12, .12, 5); fleuron(g, 0, 14.9, 1.12, .9); });
      g.dans(pose(s*19.05, 0, q*5.85), () => { g.en(M.APPAREIL, () => { g.boite(-1.05, 11, -1.05, 1.05, EG+.1, 1.05); g.boite(-.8, EG, -.8, .8, 26, .8); }); g.dans(pose(0, 25.6, 0), () => { pinacle(g, 1.5, 2.6, 1.5, 0); g.dans(pose(0, 3.2, 0), () => pinacle(g, .72, 2.1, 2.6, 3)); }); for (const k of [0, 1, 2, 3]) g.dans(pose(0, EG-.1, 0, k*PI/2), () => { g.boite(-1.2, 0, .9, 1.2, .25, 1.25); fig(g, 'gargouille', 1.15, .75, .08, .75, PI/4); }); });
    }
    /* face du bras */
    g.dans(pose(s*XT, 0, 0, s*PI/2), () => {
      g.moulure(arc(0, 20, 8.9, 4.0, 16).filter(p => p[1] > 20.2), boudin(0, .62, .14)); corniche(g, 10, EG+.35, .6, .35); balustrade(g, 9.8, 24.1, 1.15, .72);
      /* pignon */
      g.en(M.APPAREIL, () => g.decoupe([[-5.7, 24], [5.7, 24], [0, 32.9]], [rond(0, 28, 1.42, 40), lobes(0, 30.65, 4, .2, .19), lobes(-2.35, 26.15, 4, .22, .21), lobes(2.35, 26.15, 4, .22, .21)], -.35, .15)); g.dans(pose(0, 28, .02), () => { rose(g, 1.42, { n: 8, e: .22 }); g.moulure(rond(0, 0, 1.5, 36), boudin(0, .15, .1), 0, true); }); g.en(M.NOIR, () => { for (const [x, y] of [[0,30.65],[-2.35,26.15],[2.35,26.15]]) g.boite(x-.45, y-.45, -.2, x+.45, y+.45, -.12); });
      g.moulure([[-5.8, 23.9], [0, 32.95], [5.8, 23.9]], [[0,-.45],[.25,-.45],[.25,.35],[0,.35]]); for (const q of [-1, 1]) crochets(g, [q*5.8, 23.9, 0], [0, 32.95, 0], 12, .22, q*.3, .2);
      g.tour([[.2,0],[.2,.5],[.5,.8],[.5,1.05]], 8, 0, 32.7, 0); fig(g, 'ange', 2.6, 0, 33.75, 0);
      /* portail */
      g.dans(pose(0, 0, .6), () => {
        portail(g, { w: 2.8, porte: 6.3, ys: 7, tymp: 9.9, W: 2.45, sommet: 11.5, prof: 1.15, ordres: 4, gab: 15.8, vantaux: 2, cordons: [2], jourGable: 4, larg: 5.6 }); tympanGloire(g, s < 0 ? 'sauveur' : 'vierge', true, 6.72, 1.22); g.tour([[.14,0],[.14,.4],[.34,.6],[.34,.75]], 8, 0, 15.9, 1); fig(g, 'sauveur', 2.1, 0, 16.6, 1);
        for (const q of [-1, 1]) { g.dans(pose(q*2.95, 0, .72), () => { g.en(M.APPAREIL, () => g.boite(-.3, SOL, -.7, .3, 9.4, .35)); g.dans(pose(0, 9.4, 0), () => pinacle(g, .6, 1.6, 2.4, 3)); });
          g.dans(pose(q*4.05, 0, 0), () => { g.decoupe(rect(-.85, SOL, .85, 9.6), [ogive(0, 2.2, 7.4, 1.25, 1.1, 6)], .05, .55); g.decoupe([[-.95, 8.2], ...arc(0, 8.2, 1.3, 1.1, 6), [.95, 8.2], [0, 12.2]], [lobes(0, 10.2, 3, .13, .13)], .4, .68); crochets(g, [-.95,8.2,.55], [0,12.2,.55], 6, .12, -.12); crochets(g, [.95,8.2,.55], [0,12.2,.55], 6, .12, .12); fleuron(g, 0, 12.1, .55, .9); surConsole(g, q*s > 0 ? 'evjeune' : 'evangeliste', 2, 0, 3.4, .32, 0, .80, .12, false); chapeau(g, 0, 2.98, .30, .15, .36, 7); g.prisme(oct(.36).map(([x, z]) => [x, z+.30]), 3.32, 3.40); g.tour([[0,-.5],[.06,-.4],[.15,0]], 7, 0, 2.98, .30); }); }
      });
    });
    /* degrés du portail */
    const w = s > 0 ? 2 : 8; for (let i = 0; i < w; i++) g.boite(s > 0 ? XT : -XT-1.8-w*.36+i*.36, SOL, -2.6-(w-i)*.12, s > 0 ? XT+1.8+(w-i)*.36 : -XT, (s > 0 ? -.32 : SOL) + (i+1)*(s > 0 ? .16 : -SOL/8), 2.6+(w-i)*.12);
    if (s > 0) g.en(M.DALLES, () => g.boite(XT, SOL-.02, -3.4, XT+2.4, -.3, 3.4));
  }
}

function chevet(mod, g, C) {
  /* chœur : gâbles, pinacles */
  for (let i = 0; i < abside.length-1; i++) {
    const p = pan(abside[i], abside[i+1]), droit = i < 2 || i > 6, L = p.L + (droit ? 0 : .5); p.m.setPosition(p.mx+p.nx*.38, 0, p.mz+p.nz*.38);
    g.dans(p.m, () => { corniche(g, L+.2, EG, .38, .42); if (droit) { gableHaut(g, 3.5, 4.4); for (const q of [-1, 1]) g.dans(pose(q*2.3, 0, 0), () => balustrade(g, .7, EG+.06, 1, .62)); } else gable(g, { w: 2.2, ys: 20.6, ha: 22.62, y0: 21, sommet: 27.6, z: .36, e: .26, l: 3.05, crocs: 9, jour: 3 }); });
  }
  const O = [0, -15.2];
  abside.forEach((a, i) => {
    if (i === 0 || i === 9) return; const droit = i < 3 || i > 6; let n = droit ? [Math.sign(a[0]), 0] : [a[0]-O[0], a[1]-O[1]]; const l = hypot(...n); n = [n[0]/l, n[1]/l]; const f = Math.atan2(n[0], n[1]);
    mod.place('pin-nef', C, pose(a[0]+n[0]*.95, 21.4, a[1]+n[1]*.95, f), () => {});
    if (droit) mod.place('ab', C, pose(s2(a[0])*6.35, 0, a[1], f), () => {});
    else mod.place('ab-ab', C, pose(a[0]+n[0]*.8, 0, a[1]+n[1]*.8, f), g => arcBoutant(g, { portee: 6.0, contre: false, h2: 5, tete: 19.6 }));
  });
  /* sacristies et leur terrasse */
  for (const s of [-1, 1]) {
    const X = 18.7, zz = [[-6, -11.1], [-11.1, -16]];
    g.en(M.APPAREIL, () => { g.decoupe(rect(0, 0, .01, .01), [], 0, .01); g.prisme([[s*12.3,-6.2],[s*X,-6.2],[s*X,-16],[s*15.7,-18.6],[s*12.3,-16]], 6, 6.15); });
    for (const [a, b] of zz) g.dans(pose(s*X, 0, (a+b)/2, s*PI/2), () => { const l = a-b; g.en(M.APPAREIL, () => { g.decoupe(rect(-l/2, SOL, l/2, 6.1), [-1.45, 0, 1.45].map(x => rect(x-.62, 2, x+.62, 4.9)), -.6, 0); g.boite(-l/2, SOL, 0, l/2, .3, .16); }); for (const x of [-1.45, 0, 1.45]) { g.decoupe(rect(x-.62, 2, x+.62, 4.9), [lancette(x-.29, 2.1, 4.1, .24), lancette(x+.29, 2.1, 4.1, .24)], -.3, -.16); } g.en(M.VERRE, () => g.decoupe(rect(-2.1, 2, 2.1, 4.9), [], -.26, -.24, { tranche: false, dos: false })); corniche(g, l, 6.1, 0, .3); balustrade(g, l-1.2, 6.16, 1.05, .1); });
    const p = pan([s*X, -16], [s*15.7, -18.7], [s*14, -12]); g.dans(p.m, () => { g.en(M.APPAREIL, () => g.boite(-p.L/2, SOL, -.6, p.L/2, 6.1, 0)); corniche(g, p.L, 6.1, 0, .3); balustrade(g, p.L-.6, 6.16, 1.05, .1); g.en(M.NOIR, () => g.boite(-.5, -.2, 0, .5, 2.2, .04)); });
    g.dans(pose(s*X, 0, -11.1, s*PI/2), () => { g.en(M.APPAREIL, () => { g.boite(-.45, SOL, -.2, .45, 5, .8); g.tronc(-.45, 5, -.2, .45, 6, .8, 0, .35); }); g.dans(pose(0, 6, .1), () => pinacle(g, .72, 1.9, 2.5, 3)); });
    g.dans(pose(s*X, 0, -16, s*PI*.72), () => { g.en(M.APPAREIL, () => { g.boite(-.45, SOL, -.2, .45, 6, .6); }); g.dans(pose(0, 6, .1), () => pinacle(g, .72, 1.9, 2.5, 3)); });
    /* bas-côté du chœur : corniche, garde-corps */
    g.dans(pose(s*X2, 0, -11, s*PI/2), () => { corniche(g, 10.2, 12.1, .4, .36); for (const x of [-2.6, 2.6]) g.dans(pose(x, 0, 0), () => balustrade(g, 3.6, 12.16, 1, .58)); });
  }
  /* chapelles : corniche, garde-corps, contreforts à pinacles */
  chap.forEach((c, k) => {
    const m = [(c[0][0]+c[3][0])/2, (c[0][1]+c[3][1])/2];
    for (let i = 0; i < 3; i++) { const p = pan(c[i], c[i+1], m); g.dans(p.m, () => { corniche(g, p.L+.6, 12.1, .4, .36); balustrade(g, p.L-.5, 12.16, 1, .58); g.en(M.APPAREIL, () => { g.boite(-p.L/2-.3, SOL, .3, p.L/2+.3, .9, .62); g.tronc(-p.L/2-.3, .9, .2, p.L/2+.3, 1.1, .62, 0, .15); }); g.boite(-p.L/2-.2, 2.85, .3, p.L/2+.2, 3.02, .56); }); }
    for (const i of [1, 2]) { const a = c[i], n = [a[0]-m[0], a[1]-m[1]], l = hypot(...n); g.dans(pose(a[0]+n[0]/l*.3, 0, a[1]+n[1]/l*.3, Math.atan2(n[0], n[1])), () => { g.en(M.APPAREIL, () => { g.boite(-.55, SOL, -.4, .55, 1.1, 1.15); g.boite(-.48, 1.1, -.4, .48, 10.2, 1.0); g.tronc(-.48, 10.2, -.4, .48, 11.4, 1.0, 0, .5); g.boite(-.6, 11.4, -.5, .6, 13.3, .75); }); fig(g, 'gargouille', 1.1, 0, 11.62, .55); g.dans(pose(0, 13.2, .1), () => pinacle(g, .95, 2.6, 3.1, 4)); }); }
  });
  /* culées entre les chapelles */
  for (const a of [[12.3,-16.1],[10.25,-23.6],[3.8,-28.1],[-3.8,-28.1],[-10.25,-23.6],[-12.3,-16.1]]) g.en(M.APPAREIL, () => { const n = [a[0], a[1]+15.2], l = hypot(...n); g.dans(pose(a[0], 0, a[1], Math.atan2(n[0], n[1])), () => g.boite(-.6, SOL, -.5, .6, 13.3, .7)); });
}
const s2 = Math.sign;
