/* L'île : le parvis, les degrés, la grille, la roche suspendue ; quelques passants pour l'échelle */
import { M, PI, cos, sin, hypot, pose, balustrade, ange, statue, pinacle, rect } from './outils.js';
import { pose3 } from './sculptures.js';
import { SOL, ZF } from './plan.js';

const CZ = 12, octo = (a, b, c) => [[-a+c, -b], [a-c, -b], [a, -b+c], [a, b-c], [a-c, b], [-a+c, b], [-a, b-c], [-a, -b+c]].map(([x, z]) => [x, z+CZ]);
export function ile(mod) {
  const g = mod.lots.ext, C = 'ext';
  const A = 33, B = 56, K = 17;
  g.en(M.PLACE, () => { g.prisme(octo(A, B, K), SOL-1.1, SOL); });
  g.en(M.ROCHE, () => {
    let y = SOL-1.1, p = octo(A-.9, B-.9, K-.4);
    /* gradins renversés, comme sous les îlots */
    const n = 9; for (let i = 0; i < n; i++) { const t = (i+1)/n, k = Math.pow(1-t, .72), q = octo(A*k*.96+.8, B*k*.93+.8, (K*k*.96+.4)), h = 1.5 + i*.62; g.prisme(p, y-h*.42, y, p); const r = octo(A*k*.96+.8, B*k*.93+.8, K*k*.96+.4); g.prisme(r, y-h, y-h*.42, p); y -= h; p = q; }
    g.prisme(octo(.12, .12, .05), y-5, y, p);
    g.prisme(octo(A+.35, B+.35, K+.1), SOL-1.1, SOL-.75); g.prisme(octo(A+.2, B+.2, K+.05), SOL-1.5, SOL-1.25);
  });
  /* bornes d'angle à pinacle, comme sur les îlots */
  for (const [x, z] of octo(A-.9, B-.9, K-.4)) g.dans(pose(x, SOL, z, PI/8), () => { g.boite(-.5, 0, -.5, .5, .5, .5); g.dans(pose(0, .5, 0), () => pinacle(g, .7, 1.1, 1.9, 3)); });

  /* terrasse du parvis et son emmarchement */
  const Z1 = 57;
  g.en(M.DALLES, () => { g.boite(-13.6, SOL, ZF-1.5, 13.6, -.02, ZF+1.6); g.boite(-12.4, SOL, ZF, 12.4, 0, Z1); });
  const deg = 13, dh = -SOL/deg; for (let i = 1; i < deg; i++) { const y = -i*dh, z = Z1 + (i-1)*.36, l = i < 6 ? 6.1 : 6.1 + (i-5)*.42; g.prisme(i < 6 ? rect(-l, Z1-.5, l, z+.36) : [[-l, Z1+1.6], [-l, z-.6-(i-5)*.1], [-l+1.7, z+.36], [l-1.7, z+.36], [l, z-.6-(i-5)*.1], [l, Z1+1.6]], y-dh, y); }
  for (const s of [-1, 1]) {
    g.dans(pose(s*9.35, 0, Z1-.25), () => balustrade(g, 5.0, 0, 1.05, 0)); g.dans(pose(s*12.15, 0, 53.4, PI/2), () => balustrade(g, 5.6, 0, 1.05, 0));
    for (let i = 1; i < 11; i++) g.boite(s > 0 ? 12.4 : -12.4-i*.36, SOL, 50.6, s > 0 ? 12.4+i*.36 : -12.4, SOL+(11-i)*.172, 52.2);
    /* piédestaux et bronzes du parvis */
    for (const [x, z, h, a] of [[s*6.75, Z1+.1, 1.9, s < 0 ? 'ange' : 'lion'], [s*12.1, Z1-.2, 1.9, s < 0 ? 'aigle' : 'boeuf']]) { g.boite(x-.78, SOL, z-.78, x+.78, h-.9, z+.78); g.tronc(x-.88, h-.9, z-.88, x+.88, h-.7, z+.88, .16); g.boite(x-.6, h-.7, z-.6, x+.6, h+.2, z+.6); g.tronc(x-.75, h+.2, z-.75, x+.75, h+.36, z+.75, .1); g.en(M.METAL, () => { g.dans(pose(x, h+.3, z), () => { lanterne(g); pose3(mod, C, g, a, a === 'ange' ? 1.62 : 1.45, 0, 2.18, 0, a === 'ange' ? 0 : a === 'lion' ? PI/2-.5 : PI/2+.35, 0, 25); }); }); }
  }
  /* grille sur mur bahut, tout autour */
  const rail = [[13.5, 50.4], [15.4, 50.4], [15.4, 7.6], [21.9, 7.6], [21.9, 4.4], [19.6, 4.4]], ra2 = [[19.6, -4.4], [21.9, -4.4], [21.9, -18.5], [18, -26.5], [12, -31.8], [4, -34.6], [-4, -34.6], [-12, -31.8], [-18, -26.5], [-21.9, -18.5], [-21.9, -5], [-19.6, -5]], ra3 = [[-19.6, 5], [-21.9, 5], [-21.9, 7.6], [-15.4, 7.6], [-15.4, 50.4], [-13.5, 50.4]];
  const barreau = g => g.en(M.METAL, () => { g.tige([0,0,0], [0,1.5,0], .022, 4); g.tour([[.045,0],[.02,.06],[0,.2]], 4, 0, 1.5, 0); });
  for (const l of [rail, ra2, ra3]) for (let i = 0; i+1 < l.length; i++) { const a = l[i], b = l[i+1], L = hypot(b[0]-a[0], b[1]-a[1]), f = Math.atan2(-(b[1]-a[1]), b[0]-a[0]), m = Math.max(1, Math.round(L/.24));
    g.dans(pose((a[0]+b[0])/2, SOL, (a[1]+b[1])/2, f), () => { g.boite(-L/2, 0, -.2, L/2, .45, .2); g.en(M.METAL, () => { for (const y of [.62, 1.72]) g.boite(-L/2, y, -.025, L/2, y+.05, .025); }); }); for (let k = 0; k <= m; k++) mod.place('barreau', C, pose(a[0]+(b[0]-a[0])*k/m, SOL+.42, a[1]+(b[1]-a[1])*k/m, f), barreau); }
  /* passants */
  const p = (i, h) => g => g.en(M.NOIR, () => passant(g, h, i)), gens = [[2.4,61.2,.3],[3.2,61.5,-2.6],[-9,63.4,1],[18.5,40,2],[19.4,38.8,-1],[24,20,.6],[-19.5,30,2.4],[-1.1,54.6,PI],[25,-6,-1.5],[-3.4,64.6,2.2],[7.6,64.2,-.7],[-8.3,63.7,-1.9],[20,55,.4],[-22,48,1.2],[10,-37.6,.2],[11,-37.8,2.8]];
  gens.forEach(([x, z, r], i) => mod.place('gens' + i%4, C, pose(x, z < 57 && z > 50 && Math.abs(x) < 12 ? 0 : SOL, z, r, .94 + (i%5)*.03), p(i%4, 1.7)));
}
/* pied de bronze : fût à pans, quatre colonnettes à pinacle reliées par des consoles, frise ajourée, calotte (photographies du parvis) */
function lanterne(g) { g.tour([[.56,0],[.56,.08],[.46,.12],[.30,.22],[.20,.30]], 8); g.tour([[.17,.28],[.17,1.42],[.20,1.46],[.20,1.50],[.17,1.54],[.26,1.68],[.33,1.74]], 8); g.tour([[.34,1.72],[.36,1.75],[.36,1.80],[.33,1.82],[.33,1.96],[.36,1.98],[.36,2.03],[.31,2.05]], 16); g.tour([[.31,2.04],[.29,2.12],[.23,2.19],[.0,2.23]], 16);
  for (let i = 0; i < 16; i++) { const t = i*PI/8; g.boule(cos(t)*.335, 1.89, sin(t)*.335, .040, 5); } for (let i = 0; i < 4; i++) g.dans(pose(0, 0, 0, i*PI/2+PI/4), () => { g.tour([[.075,.08],[.075,.16],[.035,.20],[.035,1.12],[.055,1.15],[.055,1.20]], 6, 0, 0, .50); g.dans(pose(0, 1.18, .50), () => g.tour([[.055,0],[.055,.08],[.075,.10],[.012,.48],[.03,.50],[0,.56]], 5)); g.fil([[0,.90,.50],[0,1.06,.42],[0,1.16,.30],[0,1.20,.18]], .022, 4); g.fil([[0,1.02,.50],[0,1.04,.36],[0,1.02,.18]], .014, 4); }); }
export function passant(g, h, k = 0) { const u = h/1.7; g.boule(0, 1.6*u, 0, .105*u, 7, .125*u); g.tour([[.12,.88],[.18,1.12],[.2,1.36],[.09,1.48],[.05,1.52]].map(([r, y]) => [r*u, y*u]), 8); if (k === 1) g.tour([[.27,.42],[.13,1.0]].map(([r, y]) => [r*u, y*u]), 8); for (const s of [-1, 1]) { g.tige([s*.08*u, .92*u, 0], [s*.1*u, 0, s*(k%2 ? .13 : .03)*u], .075*u, 5, .05*u); g.tige([s*.19*u, 1.38*u, 0], [s*.24*u, .82*u, -s*.08*u], .05*u, 5, .035*u); } }
