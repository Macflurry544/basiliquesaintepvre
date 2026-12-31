/* Bronze doré et fer forgé : appliques, lustres, grilles, crochets de pile. Relevés sur les vues à 360°.
   Un lustre de Saint-Epvre est un accouplement d'appliques : six consoles rangées autour d'un même fût. */
import { M, PI, cos, sin, hypot, pose, rond, lobes, boudin, feuille } from './outils.js';
const OR = 23;
/* volute dans le plan (a, b) ; fn place le point */
export const volute = (ca, cb, R, a0, tours, sens = 1, fin = .22, n = Math.round(tours*11)) => Array.from({ length: n+1 }, (_, i) => { const t = i/n, a = a0+sens*t*tours*2*PI, r = R*(1-(1-fin)*t); return [ca+cos(a)*r, cb+sin(a)*r]; });

/* applique : dos en z = 0, bras vers +z ; 1,45 m de haut, 0,60 m de saillie. Console à volute, corniche à pans, hampe, grande crosse et trois branches d'acanthe */
const BRANCHES = [[0, .56, 1.06], [-1.05, .44, .98], [1.05, .44, .98]];
export function applique(g) {
  const Z0 = .125, P = (z, y, a = 0) => [sin(a)*(z-Z0), y, Z0+cos(a)*(z-Z0)], pans = (r, z = Z0) => Array.from({ length: 8 }, (_, i) => { const t = (i+.5)*PI/4; return [cos(t)*r, Math.max(0, z+sin(t)*r)]; });
  const acanthe = (Q, i0, i1, a, e, s = 1) => { for (let i = i0; i <= i1; i++) for (const q of [-1, 1]) { const t = (i-i0)/(i1-i0||1); feuille(g, Q[i], [cos(a)*q*.8, s*(.55-.3*t), -sin(a)*q*.8], [sin(a)*.6, .5, cos(a)*.6], e*(1-.35*t)); } };
  g.en(OR, () => {
    /* cul-de-lampe : profil en S vu de côté, joues planes */ g.dans(pose(0, 0, 0, -PI/2), () => { const c = [[0,0],[.075,0],[.080,.035],[.098,.045],[.100,.085],[.082,.095],[.086,.135],[.108,.185],[.150,.225],[.185,.250],[.185,.285],[0,.285]]; g.decoupe(c, [], -.052, .052); g.moulure(c.slice(1, 11), boudin(-.006, .052, .007, 4)); g.moulure(c.slice(1, 11), boudin(-.006, -.052, .007, 4)); });
    for (const [y0, y1, r0, r1] of [[.285,.300,.115,.125],[.300,.325,.125,.165],[.325,.338,.180,.180],[.338,.356,.172,.120],[.356,.385,.100,.100],[.385,.396,.100,.082],[.396,.455,.080,.080],[.455,.466,.092,.092],[.466,.484,.084,.056]]) g.prisme(pans(r0), y0, y1, pans(r1));
    /* hampe à pans, bagues, épi à quatre crosses */ g.tour([[.040,.48],[.034,.62],[.030,.80],[.040,.805],[.040,.825],[.026,.835],[.020,1.12],[.030,1.125],[.030,1.145],[.016,1.155],[.013,1.33],[.022,1.335],[.022,1.350],[.010,1.36],[.006,1.44],[0,1.47]], 8, 0, 0, Z0, false, PI/8); for (let k = 0; k < 4; k++) { const a = k*PI/2+PI/4; g.fil(volute(.042, 1.375, .030, PI, 1.0, -1, .3, 9).map(([r, y]) => [sin(a)*r, y, Z0+cos(a)*r]), .006, 4); g.boule(sin(a)*.042, 1.375, Z0+cos(a)*.042, .010, 5); }
    /* la grande crosse au pied de la hampe */ { const v = volute(Z0+.128, .655, .078, PI*.92, 1.55, -1, .14, 24), Q = [[Z0+.030,.47],[Z0+.034,.54],[Z0+.040,.60],...v]; for (let i = 0; i < Q.length-1; i++) g.tige([0, Q[i][1], Q[i][0]], [0, Q[i+1][1], Q[i+1][0]], .0165-.010*i/Q.length, 6); g.boule(0, .655, Z0+.128, .018, 7); for (const k of [6, 9, 12]) feuille(g, [0, Q[k][1], Q[k][0]], [0, Q[k][1]-.655, Q[k][0]-Z0-.128].map(w => w*12), [1, 0, 0], .045); }
    /* branches : elles montent, plongent, puis se redressent sous la lampe */
    for (const [a, L, h] of BRANCHES) { const l = L-Z0, Q = Array.from({ length: 19 }, (_, i) => { const t = i/18, z = Z0+.02+(l-.02)*Math.min(1, 1.16*t-.16*t*t), y = .86+.075*sin(Math.min(1, t*2.6)*PI)-.085*sin(Math.max(0, Math.min(1, (t-.30)/.52))*PI)+(t > .62 ? Math.pow((t-.62)/.38, 1.7)*(h-.90) : 0); return P(z, y, a); });
      for (let i = 0; i < 18; i++) g.tige(Q[i], Q[i+1], .0165-.005*i/18, 6); acanthe(Q, 1, 4, a, .050); acanthe(Q, 7, 11, a, .042, -1); acanthe(Q, 14, 16, a, .034);
      /* rinceau de dessous, rinceau de dessus, baies */ const z = i => hypot(Q[i][0], Q[i][2]-Z0)+Z0; g.fil(volute(z(6)-.005, Q[6][1]-.066, .054, PI*.45, 1.45, -1, .18, 17).map(([z, y]) => P(z, y, a)), .0095, 5); g.fil(volute(z(11)-.012, Q[11][1]+.064, .050, -PI*.45, 1.35, 1, .18, 16).map(([z, y]) => P(z, y, a)), .0085, 5); g.fil([Q[9], P(z(9)+.01, Q[9][1]-.05, a), P(z(9)-.02, Q[9][1]-.085, a)], .006, 4); g.boule(...P(z(6)-.005, Q[6][1]-.066, a), .014, 6); g.boule(...P(z(11)-.012, Q[11][1]+.064, a), .013, 6); g.boule(...P(z(9)-.022, Q[9][1]-.095, a), .012, 5);
      /* bobèche : bague, corolle, douille */ const B = P(L, h, a); g.tour([[.010,-.07],[.020,-.055],[.020,-.045],[.011,-.035],[.015,-.012],[.040,.020],[.060,.034],[.062,.044],[.040,.050],[.026,.055],[.026,.105],[.030,.110]], 12, ...B); for (let k = 0; k < 6; k++) { const t = k*PI/3; feuille(g, [B[0]+cos(t)*.036, h+.012, B[2]+sin(t)*.036], [cos(t), .5, sin(t)], [0, 1, 0], .036); }
    }
  });
  for (const [a, L, h] of BRANCHES) g.en(28, () => g.tour([[.020,.108],[.040,.126],[.055,.160],[.056,.190],[.044,.222],[.022,.240],[.0,.244]], 14, ...P(L, h, a)));
}

/* lustre : six appliques accouplées sur un fût, trois chaînes, un câble ; Y = dessous du fût */
export function lustre(mod, g, Y, haut, e = 1, n = 6) {
  g.dans(pose(0, Y, 0, 0, e), () => { g.en(OR, () => { g.tour([[.0,0],[.13,.0],[.165,.03],[.165,.06],[.150,.08],[.150,1.02],[.168,1.04],[.168,1.08],[.10,1.10],[0,1.10]], 16); });
    g.en(28, () => g.tour([[0,-.02],[.12,-.012],[.13,.0]], 14));
    for (let k = 0; k < 3; k++) { const a = k/3*2*PI+.3, N = 15; g.en(OR, () => { for (let i = 0; i < N; i++) { const t = (i+.5)/N, r = .14*(1-t)+.012; g.dans(pose(cos(a)*r, 1.10+t*1.25, sin(a)*r, i%2 ? PI/2 : 0), () => g.moulure(lobes(0, 0, 2, .022, .022, PI/2, 3), boudin(0, 0, .006, 3), 0, true)); } }); }
    g.en(OR, () => { g.boule(0, 2.38, 0, .05, 8); g.moulure(rond(0, 2.46, .045, 10), boudin(0, 0, .010, 4), 0, true); }); });
  for (let i = 0; i < n; i++) mod.place('applique', 'int', g.r.clone().multiply(pose(0, Y+.04*e, 0, i/n*2*PI, e)).multiply(pose(0, 0, .115)), applique);
  g.en(M.METAL, () => g.tige([0, Y+2.5*e, 0], [0, haut, 0], .011, 4));
}

/* module de grille, d'après les vues à 360° du déambulatoire : montant fort et montant mince ; dans chaque maille une tige ondule du haut en bas,
   et de chaque creux naît une spirale à rosace dorée. Les ondes se répondent en miroir : colliers dorés et gerbes de feuilles où elles se touchent. c = maille, n = étages */
const module_ = (c, h, n, e0) => g => { const top = h-.10, d = (top-e0)/n, A = c*.47, ry = d*.47, kx = Math.min(1, A*.92/ry), S = (k, j) => (j%2 ? -1 : 1)*(k ? -1 : 1), cy = j => e0+(j+.5)*d;
  g.en(M.METAL, () => {
    /* montants : lance haute, lance fine */ for (const [x, r, l] of [[0, .017, .30], [c, .011, .20]]) { g.boite(x-r, 0, -r, x+r, h+l*.35, r); g.tour([[r*.9,0],[r*1.9,.012],[r*1.9,.026],[r*.8,.040],[r*1.7,.085],[0,l]], 4, x, h+l*.33, 0, false, PI/4); }
    for (const k of [0, 1]) { const X = (k+.5)*c;
      /* tige ondulée */ const W = []; for (let i = 0; i <= n*8; i++) { const u = i/8; W.push([X+S(k, 0)*sin(u*PI)*A*(1), e0+u*d, 0]); } g.fil(W, .0085, 5);
      for (let j = 0; j < n; j++) { const s = S(k, j), Y = cy(j), v = [], N = 20; for (let i = 0; i <= N; i++) { const t = i/N, a = PI/2+s*t*3.3*PI, r = ry*(1-.80*Math.pow(t, .78)); v.push([X+cos(a)*r*kx*(1-.12*(1-t)), Y+sin(a)*r, 0]); } g.fil(v, .0075, 4);
        /* vrilles aux deux coins laissés libres */ for (const q of [-1, 1]) { const x = X-s*A*.72, y = Y+q*d*.40; g.fil([[X-s*A*.30, Y+q*d*.47, 0], [X-s*A*.55, Y+q*d*.44, 0], [x, y, 0], [x-s*A*.10, y-q*d*.09, 0]], .0045, 4); } } }
    /* sous la lisse basse : deux petites crosses et une goutte ; au-dessus de la lisse haute : crosses affrontées */
    for (const k of [0, 1]) for (const q of [-1, 1]) { const X = (k+.5)*c; if (e0 > .10) g.fil([[X+q*c*.45, e0-.02, 0], ...volute(X+q*c*.24, e0*.46, Math.min(e0*.34, c*.20), q > 0 ? 0 : PI, 1.35, q > 0 ? -1 : 1, .22, 14).map(([x, y]) => [x, y, 0])], .0065, 4); g.fil([[X, top+.02, 0], ...volute(X+q*c*.21, top+.10, c*.17, q > 0 ? PI : 0, 1.3, q > 0 ? -1 : 1, .22, 13).map(([x, y]) => [x, y, 0])], .0065, 4); }
    /* gerbe recourbée au sommet de chaque montant */ for (const [x, l] of [[0, .19], [c, .13]]) for (const q of [-1, 1]) { const F = Array.from({ length: 7 }, (_, i) => { const t = i/6; return [x+q*(.012+l*.62*Math.pow(t, 1.3)), h-.06+l*1.5*sin(t*PI*.62), 0]; }); for (let i = 0; i < 6; i++) g.tige(F[i], F[i+1], .009-.0012*i, 4); g.tige(F[6], [F[6][0]+q*l*.20, F[6][1]+l*.16, 0], .010, 4, .001); } });
  g.en(OR, () => { for (const k of [0, 1]) { const X = (k+.5)*c; for (let j = 0; j < n; j++) { const s = S(k, j), Y = cy(j), q = Math.min(1, ry/.17); /* rosace à cinq lobes au cœur de la spirale */ g.decoupe(lobes(X, Y, 5, .022*q, .017*q, PI/2, 4), [], -.010, .010); g.boule(X, Y, 0, .010*q, 6, .015);
        /* baies et trèfles */ for (const p of [-1, 1]) { const x = X-s*A*.82, y = Y+p*d*.31; g.boule(x, y, 0, .0095*q, 5); for (const a of [0, 2.1, -2.1]) g.tige([X-s*A*.42, Y+p*d*.455, 0], [X-s*A*.42+cos(a+p*PI/2)*.026*q, Y+p*d*.455+sin(a+p*PI/2)*.026*q, 0], .008*q, 4, .002); } } if (e0 > .10) g.tour([[0,-.035],[.011,-.018],[.004,.012],[0,.03]], 5, X, e0-.05, 0); g.boite(X-.020, top+.030, -.012, X+.020, top+.052, .012); }
    /* colliers et gerbe dorée, là où deux ondes s'adossent au montant */ for (let j = 0; j < n; j++) { const x = j%2 ? 0 : c, y = cy(j); for (const xx of x ? [c] : [0, 2*c]) { g.boite(xx-.034, y-.013, -.021, xx+.034, y+.013, .021); for (const a of [-.95, -.48, .48, .95]) g.tige([xx, y+.012, 0], [xx+sin(a)*d*.22, y+.012+cos(a)*d*.26, 0], .0045, 4, .009); for (const a of [-.95, .95]) g.boule(xx+sin(a)*d*.24, y+.012+cos(a)*d*.29, 0, .010, 5); } } });
};
/* grille le long de x, montants compris */
export function grille(mod, g, l, z, h, n = 4, bas = h > 1.9 ? .24 : .12) {
  const m = Math.max(1, Math.round(l/(h > 1.9 ? .84 : .56))), p = l/m, nom = `grille|${p.toFixed(2)}|${h}|${n}`, f = module_(p/2, h, n, bas); for (let i = 0; i < m; i++) mod.place(nom, 'int', g.r.clone().multiply(pose(-l/2+i*p, 0, z)), f);
  g.en(M.METAL, () => { for (const y of [bas, h-.10]) g.boite(-l/2, y-.011, z-.013, l/2, y+.011, z+.013); g.boite(l/2-.017, 0, z-.017, l/2+.017, h+.10, z+.017); g.tour([[.015,0],[.032,.012],[.032,.026],[.014,.040],[.029,.085],[0,.30]], 4, l/2, h+.099, z, false, PI/4); });
}
/* passage à deux vantaux entre deux piédroits, au milieu d'une grille : w = largeur libre, a = ouverture (0 : fermé). Cadre, gonds, serrure, verrou */
export function vantaux(mod, g, w, z, h, n, a = 0, bas) {
  for (const s of [-1, 1]) { g.en(M.METAL, () => { const x = s*(w/2+.022); g.boite(x-.022, 0, z-.022, x+.022, h+.16, z+.022); g.tour([[.024,0],[.040,.014],[.040,.030],[.018,.046],[.036,.095],[0,.34]], 4, x, h+.16, z, false, PI/4); });
    g.dans(pose(s*(w/2-.004), 0, z, s > 0 ? PI+a : -a), () => { const l = w/2-.010; g.dans(pose(l/2+.01, .03, 0), () => grille(mod, g, l-.04, 0, h-.03, n, bas)); g.en(M.METAL, () => { for (const x of [.008, l-.008]) g.boite(x-.013, .03, -.014, x+.013, h+.03, .014); g.boite(0, .035, -.014, l, .060, .014); for (const y of [.30, h-.34]) { g.tige([-.018, y, 0], [-.018, y+.09, 0], .017, 8); g.boite(-.018, y+.03, -.017, l*.42, y+.055, -.012); feuille(g, [l*.42, y+.042, -.015], [0, 0, -.2], [1, 0, 0], .06); }
      if (s > 0) { g.boite(l-.16, h*.50, -.030, l-.012, h*.50+.115, .030); for (const q of [-1, 1]) { g.boule(l-.05, h*.50+.075, q*.052, .017, 7); g.tige([l-.05, h*.50+.075, 0], [l-.05, h*.50+.075, q*.052], .006, 5); g.en(OR, () => g.tige([l-.10, h*.50+.045, q*.030], [l-.10, h*.50+.045, q*.034], .013, 8)); } } else { g.boite(l-.045, .0, .014, l-.025, .42, .026); g.boite(l-.055, .26, .014, l-.015, .29, .032); } }); }); }
}
/* grille basse à gerbes de lances (monument de Mgr Trouillet) : à chaque montant une haute lance d'où retombent quatre rameaux recourbés, qui se croisent d'un montant à l'autre */
const gerbe = (p, h, seul) => g => { g.en(M.METAL, () => { g.boite(-.016, 0, -.016, .016, h, .016); g.tour([[.018,0],[.030,.012],[.030,.030],[.016,.044],[.030,.10],[.024,.20],[0,.44]], 6, 0, h, 0);
    for (const q of seul ? [seul] : [-1, 1]) for (const [L, H, e] of [[p*.50, .20, .012], [p*.34, .34, .011], [p*.17, .41, .009]]) { const F = Array.from({ length: 9 }, (_, i) => { const t = i/8; return [q*L*Math.pow(t, 1.15), h-.03+H*sin(t*PI*(L > p*.4 ? .72 : .60)), 0]; }); for (let i = 0; i < 8; i++) g.tige(F[i], F[i+1], e*(1-i*.085), 5); g.tige(F[8], [F[8][0]+q*.055, F[8][1]-(L > p*.4 ? .07 : .02), 0], e*1.05, 5, .001); }
    if (seul > -1) { for (const y of [.10, h*.82]) g.boite(0, y-.010, -.011, p, y+.010, .011); /* deux crosses adossées, croisées d'un arc */ for (const q of [-1, 1]) { const x = p/2+q*p*.24, R = Math.min(p*.19, (h*.72)*.42); g.fil([[p/2, .11, 0], [p/2+q*p*.03, h*.22, 0], ...volute(x, h*.47, R, q > 0 ? PI : 0, 1.55, q > 0 ? -1 : 1, .2, 18).map(([a, b]) => [a, b, 0])], .0085, 5); g.fil([[p/2+q*p*.46, .11, 0], [p/2+q*p*.40, h*.22, 0], [p/2+q*p*.44, h*.40, 0]], .006, 4); g.fil(volute(p/2+q*p*.075, h*.72, p*.062, q > 0 ? -PI/2 : -PI/2, 1.2, q > 0 ? 1 : -1, .25, 11).map(([a, b]) => [a, b, 0]), .006, 4); } } });
  if (seul > -1) g.en(OR, () => { for (const q of [-1, 1]) { g.decoupe(lobes(p/2+q*p*.24, h*.47, 5, .017, .014, PI/2, 4), [], -.010, .010); g.boule(p/2+q*p*.24, h*.47, 0, .009, 6, .014); } g.boite(p/2-.026, h*.16, -.016, p/2+.026, h*.16+.022, .016); }); g.en(OR, () => g.boite(-.026, h*.50, -.022, .026, h*.50+.022, .022)); };
export function grilleGerbes(mod, g, l, z, h = .62) { const m = Math.max(1, Math.round(l/.54)), p = l/m; for (let i = 0; i <= m; i++) mod.place(`gerbe|${p.toFixed(2)}|${i === 0 ? 1 : i === m ? -1 : 0}`, 'int', g.r.clone().multiply(pose(-l/2+i*p, 0, z)), gerbe(p, h, i === 0 ? 1 : i === m ? -1 : 0)); }
/* crochet de pile : la volute de fer à laquelle pendent bannières et lampes */
export const crochet = g => g.en(M.METAL, () => { g.tige([0,-.42,.03], [0,.34,.03], .012, 5); for (const y of [-.36, .26]) g.boite(-.03, y, 0, .03, y+.05, .05); g.fil([[0,.30,.03], ...volute(.17, .30, .14, PI, .5, -1, .9, 7).map(([z, y]) => [0, y, z]), [0,.24,.31], [0,.20,.34], [0,.22,.39]], .011, 4); g.fil(volute(.13, .16, .085, PI*.5, 1.5, 1, .2, 13).map(([z, y]) => [0, y, z]), .009, 4); g.fil(volute(.10, -.12, .07, -PI*.5, 1.3, -1, .2, 11).map(([z, y]) => [0, y, z]), .008, 4); });
/* croix de consécration : disque peint sur la pile, devant un petit bras de lumière */
export const croixConsecration = g => { g.en(M.PEINT, () => g.tour([[0,0],[.21,0],[.21,.02],[0,.02]].map(([r, y]) => [r, y]), 20)); };
