/* Murs percés, verrières et roses : ce qui se voit dehors comme dedans */
import { M, PI, cos, sin, pose, arc, ogive, rect, rond, lobes, lancette, fenetre, boudin, chapeau } from './outils.js';
import { SOL, PAS, X1, X2, ZF, XT, travees, abside, chap, pan } from './plan.js';

/* pan de mur de longueur l, percé de baies en arc brisé garnies de leur verrière */
export function mur(g, l, y0, y1, e, baies, { saints = true } = {}) {
  g.en(M.APPAREIL, () => g.decoupe(rect(-l/2, y0, l/2, y1), baies.map(b => ogive(b.x || 0, b.y0, b.sommet - (b.h || .86*b.w), b.w, b.h || .86*b.w, 10)), -e/2, e/2));
  for (const b of baies) g.dans(pose(b.x || 0, 0, 0), () => {
    const h = b.h || .86*b.w, ys = b.sommet - h; fenetre(g, { ...b, h, saints: false, vitre: false, e: .26 });
    for (const s of [-1, 1]) {
      g.moulure(arc(0, ys, b.w + .14, h + .07, 9), boudin(.08, s*(e/2 + .02), .085, 5));
      if (s > 0) g.moulure(arc(0, ys, b.w + .62, h + .33, 9), [[0, 0], [.16, 0], [.16, .15], [0, .15]], e/2);
      for (const q of [-1, 1]) { g.tige([q*(b.w/2 + .07), b.y0, s*(e/2 + .02)], [q*(b.w/2 + .07), ys, s*(e/2 + .02)], .08, 6); chapeau(g, q*(b.w/2 + .07), ys-.12, s*(e/2 + .02), .08, .24, 5); }
      g.tronc(-b.w/2 - .16, b.y0 - .22, s > 0 ? e/2 - .1 : -e/2 - .16, b.w/2 + .16, b.y0 + .04, s > 0 ? e/2 + .16 : -e/2 + .1, 0, .05);
    }
  });
}

/* la verrière n (numéro de la visite des vitraux) dans sa baie ; vue du dedans, la gauche est du côté +x local */
const COL = 12, RANG = 7;
export function verriere(mod, mat, b, n) { const h = b.h || .86*b.w, c = (n-1)%COL, r = Math.floor((n-1)/COL); mod.vitre(mat, ogive(b.x || 0, b.y0, b.sommet-h, b.w, h, 10), (x, y) => [(c+.5-(x-(b.x || 0))/b.w)/COL, 1-(r+(b.sommet-y)/(b.sommet-b.y0))/RANG]); }
/* roses du transept, d'après les photographies : cœur à huit lobes, seize pétales, douze quatre-feuilles (rayon 1) */
export function joursRose() {
  const j = [lobes(0, 0, 8, .125, .055)], P = (t, r, d) => [cos(t)*r-sin(t)*d, sin(t)*r+cos(t)*d];
  for (let i = 0; i < 16; i++) { const t = (i+.5)*PI/8, L = a => P(t, .632+.034*cos(a), .038*sin(a)); j.push([P(t,.268,-.030), P(t,.54,-.083), P(t,.565,-.060), P(t,.592,-.018), L(-2.4), L(-1.5), L(-.7), P(t,.682,0), L(.7), L(1.5), L(2.4), P(t,.592,.018), P(t,.565,.060), P(t,.54,.083), P(t,.268,.030)]); }
  for (let i = 0; i < 12; i++) { const t = i*PI/6, u = t+PI/12; j.push(lobes(cos(t)*.818, sin(t)*.818, 4, .067, .055, t), [P(u,.972,-.075), P(u,.905,-.028), P(u,.865,0), P(u,.905,.028), P(u,.972,.075)]); }
  return j;
}
export function roseTransept(g, R, e = .34) {
  const X = l => l.map(([x, y]) => [x*R, y*R]); g.decoupe(rond(0, 0, R+.02, 72), joursRose().map(X), -e/2, e/2);
  for (const s of [-1, 1]) { const z = s*e/2; g.moulure(rond(0, 0, .985*R, 64), boudin(0, z, .13, 6), 0, true); g.moulure(rond(0, 0, .235*R, 36), boudin(0, z, .07, 6), 0, true); g.moulure(lobes(0, 0, 8, .125*R, .062*R), boudin(0, z, .03, 5), 0, true);
    for (let i = 0; i < 16; i++) { const t = i*PI/8; g.tige([cos(t)*.24*R, sin(t)*.24*R, z], [cos(t)*.585*R, sin(t)*.585*R, z], .065, 7); g.boule(cos(t)*.59*R, sin(t)*.59*R, z, .11, 6); const u = t+PI/16, a = [cos(t)*.60*R, sin(t)*.60*R, z], b = [cos(t+PI/8)*.60*R, sin(t+PI/8)*.60*R, z], m = [cos(u)*.742*R, sin(u)*.742*R, z]; g.fil([a, m, b], .04, 5); }
    for (let i = 0; i < 12; i++) { const t = i*PI/6; g.moulure(rond(cos(t)*.812*R, sin(t)*.812*R, .150*R, 20), boudin(0, z, .05, 5), 0, true); } }
}

/* rose à douze pétales, couronne de quadrilobes */
export function rose(g, R, { n = 12, e = .34, vitre = true, coeur = true } = {}) {
  const j = [lobes(0, 0, coeur ? 6 : 8, .085*R, .05*R)];
  for (let i = 0; i < n; i++) {
    const t = i/n*2*PI + PI/2, w = PI/n*.74, p = (a, r) => [cos(t+a)*r*R, sin(t+a)*r*R];
    j.push([p(-w*.62, .21), p(-w*.85, .40), p(-w*.9, .50), p(-w*.72, .57), p(-w*.3, .625), p(0, .655), p(w*.3, .625), p(w*.72, .57), p(w*.9, .50), p(w*.85, .40), p(w*.62, .21)]);
    const u = t + PI/n; j.push(lobes(cos(u)*.79*R, sin(u)*.79*R, 4, .070*R, .068*R, u));
    j.push([p(-.05, .93), p(-.085, .80), p(0, .735), p(.085, .80), p(.05, .93)]);
  }
  g.decoupe(rond(0, 0, R + .02, 72), j, -e/2, e/2);
  for (const s of [-1, 1]) for (const r of [.985, .685]) g.moulure(rond(0, 0, r*R, 60), boudin(0, s*e/2, r > .9 ? .13 : .06, 5), 0, true);
  if (vitre) g.en(M.VERRE, () => g.decoupe(rond(0, 0, R, 48), [], -.02, .02, { tranche: false, dos: false }));
}

export const VH = { w: 3.7, y0: 14.75, sommet: 22.6, n: 4 }, VB = { w: 3.35, y0: 2.75, sommet: 11, n: 4 };

export function murs(mod) {
  const g = mod.lots.murs, B = 11.6, H = 23.7;
  for (const s of [-1, 1]) {
    const f = s*PI/2;
    for (const [k, z] of travees.entries()) {
      verriere(mod, pose(s*X2, 0, z, f), VB, s < 0 ? 8-k : 32+k); verriere(mod, pose(s*5.95, 0, z, f), VH, k === 6 ? 77 : s < 0 ? 45-k : 65+k);
      mod.place('bas', 'murs', pose(s*X2, 0, z, f), g => mur(g, PAS, SOL, 12.1, .9, [VB]));
      mod.place('haut', 'murs', pose(s*5.95, 0, z, f), g => mur(g, PAS, B, H, .7, [VH]));
    }
    verriere(mod, pose(s*X2, 0, 45.05, f), VB, s < 0 ? 1 : 39); verriere(mod, pose(s*X2, 0, 45.05, f), { ...VH, w: 3.5 }, 77); verriere(mod, pose(s*8.85, 0, ZF, 0), { w: 3.5, y0: 15, sommet: 22.8 }, 77);
    /* travée du clocher : mur latéral de toute la hauteur, puis mur de façade */
    g.dans(pose(s*X2, 0, 45.05, f), () => mur(g, 8.7, SOL, H, .9, [{ x: 0, w: 3.35, y0: 2.75, sommet: 11, n: 4 }, { x: 0, w: 3.5, y0: 14.75, sommet: 22.6, n: 4 }]));
    g.dans(pose(s*8.85, 0, ZF, 0), () => mur(g, 7.3, 11.2, H, .9, [{ w: 3.5, y0: 15, sommet: 22.8, n: 4 }]));
    g.dans(pose(s*8.85, 0, ZF - .15), () => { g.en(M.APPAREIL, () => g.decoupe(rect(-3.4, SOL, 3.4, 11.4), [rect(-1, 0, 1, 4.9)], -.45, .2)); g.en(M.BOIS, () => { g.boite(-1, 0, -.12, 1, 4.9, .02); for (const q of [-.5, .5]) for (let i = 0; i < 4; i++) g.en(M.BOISC, () => g.boite(q-.36, .2+i*1.17, -.15, q+.36, 1.2+i*1.17, -.1)); }); });
    /* bras du transept */
    for (const q of [-1, 1]) {
      const r = q > 0 ? 0 : PI, [hi, he, ba] = s < 0 ? (q > 0 ? [46, 47, 9] : [50, 49, 10]) : (q > 0 ? [64, 63, 31] : [60, 61, 30]); verriere(mod, pose(s*9.1, 0, q*5.95, r), VH, hi); verriere(mod, pose(s*15.75, 0, q*5.95, r), VH, he); verriere(mod, pose(s*15.75, 0, q*5.95, r), q > 0 ? VB : { w: 3.35, y0: 2.9, sommet: 11.1 }, ba);
      mod.place('tr-haut', 'murs', pose(s*9.1, 0, q*5.95, q > 0 ? 0 : PI), g => mur(g, 6.3, B, H, .7, [VH]));
      g.dans(pose(s*15.75, 0, q*5.95, q > 0 ? 0 : PI), () => mur(g, 7.1, SOL, H, .8, q > 0 ? [{ w: 3.35, y0: 2.75, sommet: 11, n: 4 }, VH] : [{ w: 3.35, y0: 2.9, sommet: 11.1, n: 4 }, VH]));
    }
    g.dans(pose(s*XT, 0, 0, f), () => pignonTransept(g, mod, s));
    /* bas-côté du chœur, éclairé au-dessus des sacristies */
    for (const [i, z] of [-8.6, -13.7].entries()) verriere(mod, pose(s*X2, 0, z, f), { w: 3, y0: 2.9, sommet: 11 }, s < 0 ? 11+i : 29-i);
    for (const [z, l] of [[-8.6, 5.3], [-13.7, 4.9]]) g.dans(pose(s*X2, 0, z, f), () => mur(g, l, SOL, 12.1, .8, [{ w: 3, y0: 2.9, sommet: 11, n: 4 }]));
  }
  /* chœur et abside : claire-voie */
  for (let i = 0; i < abside.length - 1; i++) {
    const p = pan(abside[i], abside[i+1]), droit = i < 2 || i > 6, L = p.L + (droit ? 0 : .34); p.m.setPosition(p.mx + p.nx*.38, 0, p.mz + p.nz*.38);
    verriere(mod, p.m, droit ? { ...VH, w: 3.5 } : { w: 2.3, y0: 14.75, sommet: 22.6 }, 59-i);
    g.dans(p.m, () => mur(g, L, B, H, .7, [droit ? { ...VH, w: 3.5 } : { w: 2.3, y0: 14.75, sommet: 22.6, n: 3 }]));
  }
  /* chapelles rayonnantes */
  for (const [q, c] of chap.entries()) { const m = [(c[0][0]+c[3][0])/2, (c[0][1]+c[3][1])/2]; for (let i = 0; i < 3; i++) { const p = pan(c[i], c[i+1], m); verriere(mod, p.m, { w: 2.35, y0: 3.3, sommet: 10.7 }, 13+(4-q)*3+(2-i)); g.dans(p.m, () => mur(g, p.L + .5, SOL, 12.1, .8, [{ w: 2.35, y0: 3.3, sommet: 10.7, n: 3 }])); } }
  /* façade : mur central, rose sous son arc, porte */
  g.dans(pose(0, 0, ZF - .5), () => {
    g.en(M.APPAREIL, () => g.decoupe(rect(-5.3, SOL, 5.3, H), [rect(-2.1, 0, 2.1, 5.7), rond(0, 19.6, 2.06, 48)], -.5, .5));
    g.dans(pose(0, 19.6, 0), () => { rose(g, 2.06, { n: 8 }); g.moulure(rond(0, 0, 2.2, 48), boudin(0, .5, .14), 0, true); });
  });
}

/* pignon du transept : porte, tribune de huit jours, grande rose et ses écoinçons */
function pignonTransept(g, mod, cote) {
  const RY = 19.75, R = 3.95, gal = Array.from({ length: 10 }, (_, i) => (i-4.5)*.84), coins = [];
  for (const s of [-1, 1]) for (const [x, y, r] of [[3.62, 23.0, .5], [3.62, 16.5, .5]]) coins.push(lobes(s*x, y, y > RY ? 3 : 4, r*.52, r*.5));
  g.en(M.APPAREIL, () => g.decoupe(rect(-6.3, SOL, 6.3, 23.75), [rect(-1.4, 0, 1.4, 6.3), rond(0, RY, R, 64), ...gal.map(x => lancette(x, 11.95, 13.75, .29)), ...coins], -.6, .6));
  for (const s of [-1, 1]) { coins.push(rond(s*.955*R, RY-.66*R, .19, 12), rond(s*.66*R, RY-.955*R, .19, 12)); }
  /* la rose peinte et ses huit saints ; Est à gauche en regardant le chœur, Ouest à droite */
  const cr = cote < 0 ? 70 : 72, cs = cote < 0 ? 74 : 75; mod.vitre(g.r.clone().multiply(pose(0, RY, 0)), rond(0, 0, R, 48), (x, y) => [(cr%COL+1-x/R)/COL, 1-(Math.floor(cr/COL)+.5-y/R*.5)/RANG]);
  gal.forEach((x, i) => { const k = 9-i, q = k < 4 ? k : k > 5 ? k-2 : -1; if (q < 0) { g.en(M.VERRE, () => g.boite(x-.3, 11.95, -.02, x+.3, 14.3, .02)); return; } const y0 = 11.95, y1 = 14.27, w = .60; mod.vitre(g.r.clone(), rect(x-w/2, y0, x+w/2, y1), (X, Y) => [(cs%COL+(q%4+.5-(X-x)/w)/4)/COL, 1-(Math.floor(cs/COL)+(Math.floor(q/4)+(y1-Y)/(y1-y0))/2)/RANG]); });
  g.dans(pose(0, RY, 0), () => { roseTransept(g, R); for (const s of [-1, 1]) g.moulure(rond(0, 0, R + .16, 64), boudin(0, s*.6, .16), 0, true); });
  g.en(M.VERRE, () => { g.decoupe(rect(-4, 11.9, 4, 14.4), [], -.02, .02, { tranche: false, dos: false }); for (const s of [-1, 1]) for (const y of [23, 16.5]) g.decoupe(rond(s*3.62, y, .56, 12), [], -.02, .02, { tranche: false, dos: false }); });
  for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) { const x = (i-4)*.98; g.tige([x, 11.9, s*.62], [x, 13.5, s*.62], .07, 6); g.boule(x, 13.5, s*.62, .12, 5); }
  for (const s of [-1, 1]) { g.boite(-5.5, 11.55, s*.6-.14, 5.5, 11.8, s*.6+.14); g.boite(-5.5, 14.75, s*.6-.12, 5.5, 14.95, s*.6+.12); }
}
