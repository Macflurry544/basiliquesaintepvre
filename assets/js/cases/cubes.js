// Les pièces de la maison, chacune dans un cube coupé. x et z : les deux murs du fond ; y : la hauteur. En centimètres.
const BL = [.985, .962, .93], RO = [.955, .865, .825], RO2 = [.915, .80, .755], BOIS = [.62, .37, .25], BOIS2 = [.80, .575, .43], ARD = [.40, .46, .59], COUPE = [.60, .635, .745], NOIRC = [.24, .22, .25], ORANGE = [.96, .67, .28], BORD = [.60, .17, .17], FEU = [1, .77, .30], VERRE = [.80, .86, .92];
const alea = n => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };
const murA = (v, fn) => v.repere([0,0,0], [1,0,0], [0,1,0], [0,0,1], fn), murB = (v, fn) => v.repere([0,0,0], [0,0,1], [0,1,0], [1,0,0], fn);   // le long du mur, hauteur, vers la pièce
const plan2 = (v, m, x, y, w, h, z = .4) => v.couleur(m, () => v.face([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]], false));

function piece(H, { sol = BL, a = BL, b = RO, soleil, pignon } = {}, fn) {     // socle et murs coupés, puis le contenu
  const C = 500, E = 24, v = new Volume([[-E, -46, -E], [C, H, C]], soleil);
  v.couleur(COUPE, () => { v.boite(-E, -46, -E, C+E, 46, C+E); if (!pignon) { v.boite(-E, 0, -E, C+E, H, E); v.boite(-E, 0, 0, E, H, C); } });
  v.couleur(sol, () => v.face([[0,.4,0],[C,.4,0],[C,.4,C],[0,.4,C]], false));
  if (!pignon) { murA(v, () => plan2(v, a, 0, 0, C, H)); murB(v, () => plan2(v, b, 0, 0, C, H)); }
  // quelques fissures en pointillé dans la tranche
  for (const [p, q] of [[[C+.5, -12, 90], [C+.5, -30, 230]], [[C+.5, -30, 230], [C+.5, -22, 330]], [[120, -34, C+.5], [260, -20, C+.5]], [[260, -20, C+.5], [390, -31, C+.5]]]) v.pointille(p, q, 9);
  fn(v); return v;
}
function lames(v, m, w = 42) { for (let z = w; z < 500; z += w) v.ligne([0,.8,z],[500,.8,z]); v.couleur(m, () => { for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if (alea(i*7 + j) > .55) { const x = j*125 + (i%2)*60, w2 = Math.min(125, 500 - x); if (w2 > 0) v.face([[x,.6,i*w],[x+w2,.6,i*w],[x+w2,.6,Math.min(500,(i+1)*w)],[x,.6,Math.min(500,(i+1)*w)]]); } }); }
function dalles(v, m, p = 50) { for (let i = 0; i < 500/p; i++) for (let j = 0; j < 500/p; j++) if ((i+j) % 2) v.couleur(m, () => v.face([[i*p,.7,j*p],[(i+1)*p,.7,j*p],[(i+1)*p,.7,(j+1)*p],[i*p,.7,(j+1)*p]])); }
function moulures(v, H, n, saute = []) { const w = 500/n; v.couleur(BL, () => { v.boite(0,0,0,500,16,4); v.boite(0,94,0,500,7,5); v.boite(0,H-30,0,500,12,7); v.boite(0,H-18,0,500,18,14); for (let i = 0; i < n; i++) if (!saute.includes(i)) { v.cadre(i*w+14, 28, w-28, 54, 4, 3); v.cadre(i*w+14, 116, w-28, H-166, 5, 4); v.cadre(i*w+25, 127, w-50, H-188, 2, 2); } }); }
function fenetre(v, x, y, w, h, cintre = true) { const R = w/2; v.couleur(VERRE, () => { v.face([[x,y,1],[x+w,y,1],[x+w,y+h,1],[x,y+h,1]], false); if (cintre) for (let i = 0; i < 14; i++) { const p = Math.PI*i/14, q = Math.PI*(i+1)/14; v.face([[x+R,y+h,1],[x+R-Math.cos(p)*R,y+h+Math.sin(p)*R,1],[x+R-Math.cos(q)*R,y+h+Math.sin(q)*R,1]], false); } });
  v.couleur(BL, () => { v.boite(x-8,y,0,8,h,9); v.boite(x+w,y,0,8,h,9); v.boite(x-14,y-9,0,w+28,9,15); v.boite(x+R-2.5,y,0,5,h+(cintre?R-3:0),5); for (let k = 1; k < 4; k++) v.boite(x,y+h*k/3-2,0,w,4,5); if (cintre) { const a = i => [x+R-Math.cos(Math.PI*i/14)*(R+4), y+h+Math.sin(Math.PI*i/14)*(R+4), 5]; for (let i = 0; i < 14; i++) v.tige(a(i), a(i+1), 5, 6); } else v.boite(x-8,y+h,0,w+16,8,9); }); }
function bougie(v, x, y, z, h = 16, r = 120) { v.couleur(BL, () => { v.tour(x,y,z,[[8,0],[8,2],[2.6,2],[2.6,h],[0,h]],12); }); v.mobile(flamme(x, y+h, z, x+z), () => v.lumiere(FEU, () => v.tour(x,y+h,z,[[0,0],[3,4],[2,9],[0,15]],8,false))); v.lampes.push([...v.pt(x,y+h+8,z), r]); }
function chaise(v, x, z, ry, m = BOIS) { v.pose(x, 0, z, () => v.couleur(m, () => { for (const a of [-19, 16]) { v.boite(a,0,16,3.4,46,3.4); v.boite(a,0,-19,3.4,104,3.4); } v.boite(-21,46,-21,42,4,42); v.boite(-19,96,-19,38,9,3); v.boite(-19,74,-19,38,5,3); }), ry); }
function table(v, x, z, w, d, h, m = BOIS2, tourne = true) { v.couleur(m, () => { v.boite(x,h-5,z,w,5,d); v.boite(x+7,h-19,z+7,w-14,14,d-14); for (const a of [x+12, x+w-12]) for (const b of [z+12, z+d-12]) tourne ? v.tour(a,0,b,[[4,0],[5,6],[3,12],[4.6,h*.45],[3,h-30],[5.4,h-26],[5.4,h-19]],10,false) : v.boite(a-3,0,b-3,6,h-19,6); }); }
function suspension(v, x, y, z, haut, r = 190) { v.mobile({ pivot: [x,haut,z], axe: [1,0,-.6], a: t => .022*Math.sin(t*.9 + x) }, () => { v.couleur(NOIRC, () => { v.tige([x,y+20,z],[x,haut,z],1,5); v.tour(x,y+13,z,[[9,0],[7,5],[2,9]],14); }); v.lumiere(FEU, () => v.boule(x,y,z,15,16)); }); v.lampes.push([x,y-8,z,r]); }
function lampadaire(v, x, z, r = 170) { v.couleur(NOIRC, () => { v.tour(x,0,z,[[15,0],[15,3],[2,6]],14); v.tige([x,4,z],[x,150,z],1.4,6); }); v.lumiere(FEU, () => v.tour(x,142,z,[[21,0],[12,26],[0,26]],16)); v.lampes.push([x,140,z,r]); }
// arc brisé : la surface (en facettes) et son contour
const brise = (x, y, w, h, n = 12) => { const p = []; for (let i = 0; i <= n; i++) { const t = i/n*Math.PI/3; p.push([x+w-Math.cos(t)*w, y+h+Math.sin(t)*w]); } for (let i = n-1; i >= 0; i--) { const t = i/n*Math.PI/3; p.push([x+Math.cos(t)*w, y+h+Math.sin(t)*w]); } return p; };
const ogive = (x, y, w, h, z) => { const p = brise(x, y, w, h), l = [[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]]]; for (let i = 0; i + 1 < p.length; i++) l.push([[x+w/2,y+h,z],[...p[i],z],[...p[i+1],z]]); return l; };
function contour(v, x, y, w, h, r = 4, z = 5) { const p = brise(x, y, w, h).map(q => [...q, z]); v.tige([x,y,z],[x,y+h,z],r,6); v.tige([x+w,y,z],[x+w,y+h,z],r,6); for (let i = 0; i + 1 < p.length; i++) v.tige(p[i], p[i+1], r, 6); }
function vitrail(v, x, y, w, h, n) {                          // deux lancettes et une rose, en losanges de couleur
  v.couleur(NOIRC, () => ogive(x, y, w, h, .8).forEach(f => v.face(f, false))); const e = w/2-6;
  for (const k of [0, 1]) { const a = x+4+k*(w/2), P = brise(a, y+6, e, h-8), haut = u => { let m = y+h; for (const [q, r] of P) if (Math.abs(q-u) < e*.2) m = Math.max(m, r-6); return m; }; let c = 0; for (let j = y+8; j < y+h+e*.7; j += 15) for (let i = 0; i < 4; i++, c++) { const u = a+i*e/4; if (j+14 > haut(u+e/8)) continue; v.lumiere([[.98,.78,.42],[.78,.24,.20],[.47,.60,.80],[.98,.92,.80],[.80,.86,.92]][Math.floor(alea(c*3+n)*5)], () => v.face([[u+.8,j,1.2],[u+e/4-.8,j,1.2],[u+e/4-.8,j+13.6,1.2],[u+.8,j+13.6,1.2]], false)); } }
  v.lumiere([.98,.78,.42], () => { for (let i = 0; i < 6; i++) { const t = i*Math.PI/3, R = w*.13; v.repere([x+w/2+Math.cos(t)*R*.85, y+h+w*.42+Math.sin(t)*R*.85, 1.3], [1,0,0], [0,0,1], [0,1,0], () => v.tour(0,0,0,[[w*.055,0],[0,.4]],10,false)); } });
  v.couleur(BL, () => { contour(v, x, y, w, h, 4.5); v.boite(x+w/2-2.5,y,0,5,h+w*.18,6); v.boite(x-7,y-8,0,w+14,8,14); });
}
function faisceau(v, x, z, h) { v.couleur(BL, () => { v.boite(x-15,0,0,30,16,28); for (const [a, b, r] of [[-9, z, 5], [0, z+7, 7], [9, z, 5]]) v.tour(x+a,16,b,[[r+3,0],[r+3,5],[r,9],[r,h-46],[r+3,h-40],[r+5,h-24]],12); v.boite(x-17,h-8,0,34,9,30); }); }
function banc(v, x, z, w) { v.couleur(BOIS, () => { v.boite(x,30,z,w,4,26); v.boite(x,34,z+24,w,36,4); for (const a of [x, x+w-6]) v.boite(a,0,z,6,74,30); }); }
// ---------- mouvements ----------
const JEU = { cible: 0, k: 0, tuyaux: [], eclat: [], bat() {} };   // k : 1 quand l'orgue sonne ; eclat : lueur de chaque tuyau, menée par orgue.js
const doux01 = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3 - 2*x); };
const cycle = (t, T, pause = .25) => { const u = ((t % T) + T) % T / T, m = (1 - 2*pause)/2; return u < pause ? 0 : u < pause+m ? doux01((u-pause)/m) : u < 2*pause+m ? 1 : 1 - doux01((u-2*pause-m)/m); };   // 0, montée, 1, descente
const eclair = (t, T = 6, ph = 0) => { const u = ((t + ph) % T + T) % T; return u < .5 ? Math.sin(u/.5*Math.PI)**2 : 0; };
const vent = (x, z, k = 1) => ({ pivot: [x,0,z], axe: [1,0,-1], a: t => k*(.022*Math.sin(t*.9 + x*.011 + z*.007) + .009*Math.sin(t*2.1 + x*.03)) });
const flamme = (x, y, z, ph = 0) => ({ pivot: [x,y,z], axe: [1,0,-1], a: t => .1*Math.sin(t*3.1 + ph) + .05*Math.sin(t*7.7 + ph), e: t => [1, 1 + .16*Math.sin(t*5.3 + ph) + .09*Math.sin(t*11.3 + ph*2), 1] });
// petite silhouette : robe ou manteau, tête, bras selon le geste ; elle respire et bouge selon ce qu'elle fait
function personnage(v, x, y, z, ry, { habit = NOIRC, geste = '', n = 0, siege, robe = geste === 'partition', scout, ecolier } = {}) {   // siege : hauteur de l'assise, si la personne est assise
  const PEAU = [[.94,.76,.64],[.72,.50,.38],[.97,.83,.73],[.50,.34,.27]][Math.floor(alea(n)*4)], CHEV = [NOIRC, BOIS, [.75,.52,.30], [.42,.27,.22]][Math.floor(alea(n+7)*4)], assis = geste === 'assis' || siege, a = assis ? (siege || 30) - 56 : 0, ph = geste === 'partition' ? x*.012 + y*.03 : n*1.7;
  const joue = geste.startsWith('violon') || geste === 'clavier', bal = { partition: [.035, 1.25], chef: [.03, 1.9], photo: [.02, .7] }[geste] || (joue ? [.045, 1.3] : [.013, .8]);
  v.pose(x, y+a, z, () => v.mobile({ pivot: [0, assis ? 58 : 0, 0], axe: [0,0,1], a: t => bal[0]*Math.sin(t*bal[1] + ph) }, () => { const e = 94+alea(n+3)*7;
    v.couleur(habit, () => { if (assis) { v.tour(0,58,0,[[0,0],[12,0],[11,18],[8,38],[4,42]],12,false); v.boite(-11,56,0,22,9,30); } else v.tour(0,0,0,robe ? [[17,0],[13,40],[11,60],[11,e-14],[7,e-4],[3.5,e]] : [[7,0],[9,44],[14,46],[11,64],[11,e-14],[7,e-4],[3.5,e]],14,false); });
    const tete = () => { v.couleur(PEAU, () => v.boule(0,e+8,0,8,14)); v.couleur(CHEV, () => v.tour(0,e+8,-1.4,[[8.6,-3],[8.8,2],[6.6,7],[0,9.4]],14,false)); if (geste === 'parle') v.couleur(PEAU, () => v.boule(0,e+7,8,1.8,8)); if (scout) chapeau(v, 0, e+13, -.5); };
    if (scout) { v.couleur(BORD, () => { v.tour(0,e-9,0,[[12,0],[8.5,6],[5,10]],12); v.face([[-9,e-5,-9],[9,e-5,-9],[0,e-24,-13]]); for (const k of [-1, 1]) v.tige([k*4,e-3,9],[k*3,e-24,13],1.8,5); }); v.couleur(BL, () => v.boule(0,e-7,11,2.6,8)); }
    if (geste === 'partition' || geste === 'photo') tete(); else v.mobile({ pivot: [0,e+1,0], axe: joue ? [1,0,0] : [.35,1,0], a: t => joue ? .07 + .09*Math.sin(t*1.3 + ph) : .28*Math.sin(t*.55 + ph) + .08*Math.sin(t*1.7 + ph) }, tete);
    const bras = (p, q, r) => { v.couleur(habit, () => v.tige(p, q, 3, 7)); v.couleur(habit, () => v.tige(q, r, 2.6, 7)); v.couleur(PEAU, () => v.boule(...r, 2.8, 8)); }, epaule = (k, axe, f, fn) => v.mobile({ pivot: [k*10,e-10,0], axe, a: f }, fn);
    if (geste === 'partition') { for (const k of [-1, 1]) bras([k*10,e-10,0],[k*13,e-28,8],[k*7,e-22,18]); v.couleur(BL, () => { v.face([[-10,e-26,17],[0,e-27,20],[0,e-12,24],[-10,e-11,21]]); v.face([[10,e-26,17],[0,e-27,20],[0,e-12,24],[10,e-11,21]]); }); }
    if (geste === 'chef') { epaule(1, [1,0,.5], t => .42*Math.sin(t*3.8) + .14*Math.sin(t*1.9), () => { bras([10,e-10,0],[24,e-12,10],[32,e+8,18]); v.couleur(BL, () => v.tige([32,e+8,18],[42,e+30,26],.7,4)); }); epaule(-1, [1,0,-.4], t => .24*Math.sin(t*1.9 + .8), () => bras([-10,e-10,0],[-24,e-16,10],[-32,e-2,20])); }
    if (geste === 'photo') { for (const k of [-1, 1]) bras([k*10,e-10,0],[k*15,e-18,10],[k*6,e+3,13]); v.couleur(NOIRC, () => { v.boite(-7,e+3,9,14,9,6); }); v.couleur(NOIRC, () => v.tige([0,e+7,14],[0,e+7,23],3.6,10));
      v.mobile({ pivot: [0,e+15,14], e: t => eclair(t) }, () => v.lumiere([1,.98,.9], () => { v.boule(0,e+15,14,5,10); for (const [p, q] of [[1,0],[0,1],[.7,.7],[-.7,.7]]) v.tige([-p*15,e+15-q*15,14],[p*15,e+15+q*15,14],.8,4); })); }
    if (geste === 'clavier') for (const k of [-1, 1]) epaule(k, [1,.5*k,0], t => (.07 + .07*JEU.k)*Math.sin(t*(k > 0 ? 5.1 : 3.7) + ph) + .05*Math.sin(t*1.1 + k), () => bras([k*10,e-10,0],[k*14,e-28,10],[k*11,e-27,28]));
    if (geste === 'violon') { const o = [-7,e-9,6], d = [-.62,-.05,.78]; bras([-10,e-10,0],[-19,e-24,12],[-26,e-13,30]); caisse(v, o, d, [0,1,0], 1); epaule(1, [0,1,.25], t => .3*Math.sin(t*(2.3 + n%3*.35) + ph), () => { bras([10,e-10,0],[21,e-22,12],[9,e-9,24]); v.couleur(BL, () => v.tige([13,e-13,18],[-26,e+3,16],.6,4)); }); }
    if (geste === 'violoncelle') { const o = [0,e-70,26], d = [0,.94,-.34]; bras([-10,e-10,0],[-19,e-22,10],[-3,e-8,10]); caisse(v, o, d, [0,.34,.94], 2.2); v.couleur(NOIRC, () => v.tige([0,e-70,26],[0,-a+1,36],.8,4)); epaule(1, [0,1,0], t => .26*Math.sin(t*1.7 + ph), () => { bras([10,e-10,0],[24,e-26,12],[20,e-42,28]); v.couleur(BL, () => v.tige([24,e-43,31],[-24,e-38,31],.7,4)); }); }
    if (ecolier) { v.couleur(BL, () => v.tour(0,e-8,0,[[13,0],[8,5],[4.6,8]],12)); v.couleur(NOIRC, () => { for (let i = 0; i < 3; i++) v.boule(0,e-16-i*9,11.6-i*.2,1.2,6); v.tour(0,e+13,0,[[11.5,0],[12.5,3],[10,6],[0,7.5]],16); }); }   // blouse grise, col blanc et béret
    if (geste === 'dessin') { bras([-10,e-10,0],[-14,e-26,10],[-12,e-33,22]); epaule(1, [.5,1,0], t => .16*Math.sin(t*2.6 + ph) + .07*Math.sin(t*5.9), () => { bras([10,e-10,0],[14,e-26,10],[8,e-32,26]); v.couleur(NOIRC, () => v.tige([7,e-37,28],[14,e-17,21],.8,5)); }); }
    if (geste === 'parle') for (const k of [-1, 1]) epaule(k, [1,0,.3*k], t => { const m = doux01(.5 + 1.6*Math.sin(t*.45 + ph)); return .25 - m*(.45 + .3*Math.sin(t*(2.3 + k*.4) + k)); }, () => bras([k*10,e-10,0],[k*16,e-27,9],[k*11,e-25,26]));
  }), ry);
}
// violon ou violoncelle : une caisse galbée et aplatie, son manche et ses cordes
function caisse(v, o, d, n, k) {
  const l = [d[1]*n[2]-d[2]*n[1], d[2]*n[0]-d[0]*n[2], d[0]*n[1]-d[1]*n[0]], P = (h, x, z) => o.map((q, i) => q + d[i]*h*k + l[i]*x*k + n[i]*z*k), C = [[0,2.6],[3,5.6],[7,5.8],[10,3.7],[13,3.7],[17,4.9],[20,3.6],[21,1.6]];
  v.couleur([.74,.36,.17], () => { const tour = [...C.map(([h, x]) => [h, x]), ...C.slice().reverse().map(([h, x]) => [h, -x])]; for (const z of [-1.4, 1.4]) for (let i = 0; i + 1 < C.length; i++) v.face([P(C[i][0],-C[i][1],z),P(C[i][0],C[i][1],z),P(C[i+1][0],C[i+1][1],z),P(C[i+1][0],-C[i+1][1],z)], false); tour.forEach((p, i) => { const q = tour[(i+1)%tour.length]; v.face([P(p[0],p[1],-1.4),P(q[0],q[1],-1.4),P(q[0],q[1],1.4),P(p[0],p[1],1.4)], false); }); });
  v.couleur(NOIRC, () => v.tige(P(12,0,2), P(34,0,2), .9*k**.6, 5));
}
function prisme(v, pts, y0, y1) { for (const y of [y0, y1]) for (let i = 1; i + 1 < pts.length; i++) v.face([[pts[0][0],y,pts[0][1]],[pts[i][0],y,pts[i][1]],[pts[i+1][0],y,pts[i+1][1]]], false); pts.forEach((p, i) => { const q = pts[(i+1)%pts.length]; v.face([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]]); }); }
function pupitre(v, x, z, ry) { v.pose(x, 0, z, () => { v.couleur(NOIRC, () => { v.tige([0,8,0],[0,74,0],1.1); for (let i = 0; i < 3; i++) v.tige([0,18,0],[Math.cos(i*2.1)*17,0,Math.sin(i*2.1)*17],.9); v.face([[-15,70,-4],[15,70,-4],[15,90,4],[-15,90,4]]); }); v.couleur(BL, () => v.face([[-13,72,-4.4],[13,72,-4.4],[13,89,2.4],[-13,89,2.4]])); }, ry); }

function fauteuil(v, x, z, ry, m = BORD) { v.pose(x, 0, z, () => { v.couleur(BOIS, () => { for (const a of [-28, 24]) for (const b of [-26, 24]) v.boite(a,0,b,4,18,4); v.boite(-31,18,-29,62,5,60); }); v.couleur(m, () => { v.boite(-27,23,-24,54,19,54); v.boite(-29,23,-31,58,82,10); v.boite(-34,23,-28,8,38,56); v.boite(26,23,-28,8,38,56); }); v.couleur(BOIS, () => { v.boite(-31,105,-32,62,5,12); v.boite(-35,61,-28,10,4,58); v.boite(25,61,-28,10,4,58); }); }, ry); }
function camera(v, x, z, ry, h = 118) { v.pose(x, 0, z, () => v.couleur(NOIRC, () => { for (let i = 0; i < 3; i++) v.tige([0,h-12,0],[Math.cos(i*2.09+.5)*34,0,Math.sin(i*2.09+.5)*34],1.7,5); v.boite(-5,h-13,-5,10,9,10); v.mobile({ pivot: [0,h,0], a: t => .22*Math.sin(t*.5 + x) }, () => { v.boite(-8,h-4,-17,16,18,32); v.tige([0,h+5,15],[0,h+5,30],6.4,12); v.boite(-3,h+14,-12,6,4,20); v.mobile({ pivot: [5,h+17,-17], e: t => .35 + .65*doux01(.5 + 2*Math.sin(t*2.6)) }, () => v.lumiere([.9,.2,.15], () => v.boule(5,h+17,-17,3,8))); }); }), ry); }

function livres(v, x, y, z, w, hMax, prof) {                   // une rangée de livres, le long de x
  for (let a = x, i = 0; a < x + w - 5; i++) { const k = alea(a*3.3 + y*1.9 + i + z), e = 4.5 + k*6, h = hMax*(.6 + alea(i*5 + y + x)*.34); if (k < .05) { a += 14; continue; } if (a + e > x + w) break;
    v.couleur(k < .22 ? BORD : k < .4 ? RO2 : k < .52 ? ARD : k < .6 ? ORANGE : BL, () => v.boite(a, y, z, e, h, prof - alea(i + a)*4)); a += e + .3; } }
function armoire(v, x, w, h, n = 1) {                          // bibliothèque : bas à panneaux, rayons, corniche
  const p = w/n; v.couleur(BOIS2, () => { v.boite(x,0,0,w,84,52); v.boite(x-3,84,0,w+6,6,56); v.boite(x,90,0,w,h-90,4); for (let i = 0; i <= n; i++) v.boite(x+i*p-(i===n?6:i?3:0),90,0,6,h-106,34); v.boite(x-3,h-16,0,w+6,8,38); v.boite(x-7,h-8,0,w+14,8,44); for (let i = 0; i < n; i++) for (const q of [0, 1]) v.repere([0,0,52],[1,0,0],[0,1,0],[0,0,1], () => { v.cadre(x+i*p+8+q*(p/2-2),12,p/2-12,60,4,2.5); v.cadre(x+i*p+17+q*(p/2-2),21,p/2-30,42,2,1.5); }); });
  const r = Math.round((h-112)/48), e = (h-112)/r; for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const y = 92 + j*e; if (j) v.couleur(BOIS2, () => v.boite(x+i*p+3,y-3,0,p-6,3,33)); livres(v, x+i*p+8, y, 5, p-16, e-6, 25); } }

function affiche(v, x, y, w, h, fond, encre, z = 1) {           // une affiche de concert : une arche et quelques lignes
  plan2(v, fond, x, y, w, h, z); const c = x+w/2, r = w*.27, b = y+h*.42, t = b+h*.2;
  v.couleur(encre, () => { v.face([[c-r,b,z+.5],[c+r,b,z+.5],[c+r,t,z+.5],[c-r,t,z+.5]], false); for (let i = 0; i < 10; i++) { const p = Math.PI*i/10, q = Math.PI*(i+1)/10; v.face([[c,t,z+.5],[c-Math.cos(p)*r,t+Math.sin(p)*r,z+.5],[c-Math.cos(q)*r,t+Math.sin(q)*r,z+.5]], false); } for (const [k, l, e] of [[.29,.74,.055],[.19,.54,.03],[.11,.62,.03]]) v.face([[c-w*l/2,y+h*k,z+.5],[c+w*l/2,y+h*k,z+.5],[c+w*l/2,y+h*(k+e),z+.5],[c-w*l/2,y+h*(k+e),z+.5]], false); });
}
function bouquet(v, x, y, z, n = 8) { v.couleur(VERRE, () => v.tour(x,y,z,[[4,0],[6,8],[4,15],[6,20]],12)); v.mobile({ pivot: [x,y+16,z], axe: [1,0,-1], a: t => .05*Math.sin(t*1.1 + x) }, () => { for (let i = 0; i < n; i++) { const a = i*2.4, r = 4+alea(i+x)*9, h = 28+alea(i*3+z)*14; v.couleur(NOIRC, () => v.tige([x,y+16,z],[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r],.5,4)); v.couleur([BL, RO2, BORD][i%3], () => v.boule(x+Math.cos(a)*r,y+h,z+Math.sin(a)*r,4.2,8)); } }); }
function poussieres(v, x, y, z, n, k = 60) { for (let i = 0; i < n; i++) v.mobile({ pivot: [x,y,z], d: t => [k*Math.sin(t*(.13+alea(i)*.1)+i*2), k*.8*Math.sin(t*(.1+alea(i+4)*.1)+i), k*Math.cos(t*(.11+alea(i+8)*.1)+i*3)], e: t => .55 + .45*Math.sin(t*1.3 + i*2.2) }, () => v.lumiere(FEU, () => v.boule(x,y,z,1.3,6))); }

function feuilles(v, x, y, z, n, k = 1) { for (let i = 0; i < n; i++) v.pose(x+alea(i+x)*40*k-20*k, y+i*.25, z+alea(i*3+z)*36*k-18*k, () => { v.couleur(BL, () => v.face([[-7,0,-10],[7,0,-10],[7,0,10],[-7,0,10]])); for (let l = -6; l < 8; l += 4) v.ligne([-5,.3,l],[5,.3,l]); }, alea(i+z)*3); }

// ---------- Saint-Epvre ----------
const RANGS = [104, 152, 200, 312, 360, 408];                  // les chaises, de part et d'autre de l'allée
// une travée de la nef : la grande arcade ouverte sur le bas-côté, la tribune et sa balustrade, la fenêtre haute (x : le pilier de gauche)
function travee(v, x, n) {
  const a = x+24, l = 105;
  v.couleur(RO2, () => ogive(a, 0, l, 128, .8).forEach(f => v.face(f, false))); vitrail(v, a+27, 62, 51, 54, n*7+1);
  v.couleur(BL, () => { contour(v, a, 0, l, 128, 5.5, 6); contour(v, a+9, 0, l-18, 126, 2.4, 4); v.boite(x,246,0,153,7,14); v.boite(x,280,0,153,5,16); for (let i = 0; i < 12; i++) v.boite(x+16+i*11,253,8,3,27,4); });
  v.couleur(RO2, () => v.boite(x+14,253,0,125,27,2)); vitrail(v, a+12, 306, l-24, 84, n*5+2); pilier(v, x, 424);
  v.couleur(BL, () => { contour(v, x+4, 428, 145, 0, 5, 16); contour(v, x+13, 428, 127, 0, 2.6, 9); });   // l'arc de la voûte, porté par les chapiteaux
}
function pilier(v, x, h) { v.couleur(BL, () => { v.boite(x-18,0,0,36,20,30); for (const [a, b, r] of [[-11,10,5],[0,17,7.5],[11,10,5]]) v.tour(x+a,20,b,[[r+3,0],[r+3,5],[r,10],[r,h-20]],12); });
  for (const y of [132, h-34]) v.couleur(BOIS2, () => { v.tour(x,y,14,[[14,0],[16,5],[21,20],[22,22]],12); v.boite(x-21,y+22,0,42,5,36); }); }
function applique(v, x, y, r) { v.couleur(NOIRC, () => { v.tuyau([[x,y-20,26],[x,y-10,40],[x,y,42]],1.6,6); v.tuyau([[x-13,y+4,42],[x-8,y-3,42],[x,y,42],[x+8,y-3,42],[x+13,y+4,42]],1.4,6); }); for (const k of [-13, 0, 13]) bougie(v, x+k, y+4, 42, 11, k ? .5 : r); }
function chaire(v, x, z) {                                    // cuve à huit pans sur ses colonnettes, abat-voix en flèche de clochetons
  v.couleur(BOIS, () => { v.tour(x,0,z,[[17,0],[17,6],[12,10]],8); for (let i = 0; i < 4; i++) { const a = i*Math.PI/2+.4; v.tour(x+Math.cos(a)*7,10,z+Math.sin(a)*7,[[2.6,0],[2.6,50]],7,false); } v.tour(x,58,z,[[8,0],[25,16],[27,20],[25,23],[25,56],[29,59],[29,63]],8);
    v.tour(x,186,z,[[0,0],[33,0],[35,7],[31,11],[20,13]],8); v.tour(x,199,z,[[13,0],[13,26],[16,29],[8,40],[4,74],[0,112]],8); for (let i = 0; i < 8; i++) { const a = (i+.5)*Math.PI/4; v.tour(x+Math.cos(a)*25,197,z+Math.sin(a)*25,[[3.4,0],[3.4,14],[0,34]],6); } v.boite(4,60,z-14,x-22,126,28); });
}
function maitreAutel(v, x, z) {                               // retable de chêne : le Christ au centre, deux saints de chaque côté, la tour au milieu
  v.couleur(BL, () => { v.boite(x-104,0,z-34,208,9,122); v.boite(x-84,9,z-34,168,9,96); }); v.couleur(BOIS2, () => { v.boite(x-50,18,z+8,100,38,28); v.boite(x-54,56,z+5,108,5,34); });
  v.couleur(BOIS, () => { v.boite(x-62,18,z-22,124,62,24); for (const [k, l, h] of [[-46,30,72],[-23,18,84],[23,18,84],[46,30,72]]) { v.boite(x+k-l/2,80,z-20,l,h-14,16); v.face([[x+k-l/2-2,66+h,z-3],[x+k+l/2+2,66+h,z-3],[x+k,96+h,z-3]]); v.tour(x+k-l/2,66+h,z-10,[[3,0],[3,12],[0,34]],6); v.tour(x+k+l/2,66+h,z-10,[[3,0],[3,12],[0,34]],6); }
    v.boite(x-15,80,z-20,30,106,20); v.face([[x-18,186,z+1],[x+18,186,z+1],[x,226,z+1]]); v.tour(x,186,z-10,[[12,0],[12,22],[7,30],[4,54],[0,86]],8); });
  v.couleur(BL, () => { for (const k of [-46, -23, 23, 46]) { v.tour(x+k,84,z+1,[[6,0],[5,24],[6,34],[2,40]],10,false); v.boule(x+k,129,z+1,4.4,10); } }); v.lumiere(ORANGE, () => { v.boite(x-1.8,96,z+1,3.6,66,2.4); v.boite(x-13,140,z+1,26,3.6,2.4); });
}

// un cierge d'autel : ils s'allument l'un après l'autre, restent allumés, puis tout recommence
function cierge(v, x, y, z, h, i, r = .5) { const feu = t => { const u = (t + 9) % 34; return doux01((u - i*.7)/.8) * (1 - doux01((u - 31 - i*.15)/.8)); };
  v.couleur(BOIS2, () => v.tour(x,y,z,[[7,0],[7,2],[2,5],[3.4,h*.3],[1.8,h*.5],[5.5,h*.56],[5.5,h*.6]],10)); v.couleur(BL, () => v.tour(x,y+h*.6,z,[[2.6,0],[2.6,h*.4],[0,h*.4]],10));
  v.mobile({ pivot: [x,y+h,z], axe: [1,0,-1], a: flamme(x,y,z,i).a, e: t => Math.max(.001, feu(t)) * (1 + .1*Math.sin(t*5.3+i)) }, () => v.lumiere(FEU, () => v.tour(x,y+h,z,[[0,0],[3.4,4],[2.2,10],[0,17]],8,false))); if (r > 1) v.lampes.push([...v.pt(x,y+h+8,z), r, t => .25 + .75*feu(t)]); }
// cinq stalles de chêne sous leurs pignons (repère du mur : le long, la hauteur, vers la pièce)
function stalles(v, x, n, l = 58) {
  v.couleur(BL, () => v.boite(x-8,0,0,n*l+16,12,92));
  for (let i = 0; i < n; i++) { const a = x+i*l, c = a+l/2; v.couleur(BOIS, () => { v.boite(a,12,8,l,64,8); v.boite(a+4,46,16,l-8,5,34); v.boite(a+4,12,18,l-8,34,5); v.boite(a,164,6,l,8,20); v.face([[a+4,172,18],[a+l-4,172,18],[c,226,18]]); v.boite(c-1.6,226,16,3.2,20,3); v.boite(c-6,236,16,12,3,3); });
    v.couleur(NOIRC, () => v.boite(a+5,78,9,l-10,84,1)); v.couleur(BOIS2, () => { for (const k of [.3, .5, .7]) v.boite(a+l*k-1.4,78,10,2.8,86,4); v.repere([c,190,19],[1,0,0],[0,0,1],[0,1,0], () => v.tour(0,0,0,[[7,0],[7,1.4],[0,1.4]],12)); }); }
  v.couleur(BOIS, () => { for (let i = 0; i <= n; i++) { const a = x+i*l; v.boite(a-3,12,8,6,152,14); v.boite(a-3,12,22,6,58,32); v.tour(a,172,14,[[4,0],[4,14],[0,34]],6); } });
}
// un grand livre ouvert dont une page se tourne (x, y, z : le milieu du dos, posé à plat)
function livreOuvert(v, x, y, z, l = 44, h = 62) {
  v.couleur(BORD, () => v.boite(x-l-3,y,z-h/2-3,2*l+6,2,h+6)); v.couleur(BL, () => { for (const k of [-1, 1]) v.boite(k < 0 ? x-l : x,y+2,z-h/2,l,4,h); });
  const lignes = (a, Y, n) => v.couleur(NOIRC, () => { for (let i = 0; i < n; i++) v.boite(a+6,Y,z-h/2+9+i*5.4,l-12-(i%4 === 3 ? 10 : 0),.3,1.1); }); lignes(x-l, y+6, 9);
  v.couleur(NOIRC, () => { v.repere([x+l/2,y+6.4,z+h/2-8],[1,0,0],[0,0,-1],[0,1,0], () => { ogive(-11, 4, 22, 16, 0).forEach(q => v.face(q, false)); v.face([[-3.5,34,0],[3.5,34,0],[0,50,0]], false); }); });
  v.mobile({ pivot: [x,y+6.6,z], axe: [0,0,1], a: t => Math.PI*.985*doux01(((t + 3) % 9 - 5)/2.2), e: t => (t + 3) % 9 < 4.9 ? .001 : 1 }, () => { v.couleur(BL, () => v.face([[x,y+6.9,z-h/2],[x+l,y+6.9,z-h/2],[x+l,y+6.9,z+h/2],[x,y+6.9,z+h/2]])); });
}
function gravure(v, x, y, w, h) { v.couleur(BOIS, () => v.cadre(x-7,y-7,w+14,h+14,7,5)); plan2(v, BL, x, y, w, h, 1.4); const c = x+w/2;   // la façade et sa flèche, sous verre
  v.couleur(NOIRC, () => { for (const k of [-1, 1]) v.boite(c+k*w*.26-w*.09,y+h*.12,1.6,w*.18,h*.26,.4); ogive(c-w*.13, y+h*.12, w*.26, h*.16, 2).forEach(q => v.face(q, false)); v.boite(c-w*.1,y+h*.42,1.6,w*.2,h*.14,.4); v.face([[c-w*.1,y+h*.58,2],[c+w*.1,y+h*.58,2],[c,y+h*.93,2]]); }); }
function lampeBureau(v, x, y, z, r) { v.couleur(NOIRC, () => { v.tour(x,y,z,[[10,0],[10,3],[2,6],[2,34]],12); }); v.lumiere(FEU, () => v.tour(x,y+32,z,[[17,0],[8,16],[0,16]],14)); v.lampes.push([x,y+34,z,r]); }

const PIECES3D = {
  // ---------- le chœur : le maître-autel, les stalles, un office ----------
  choeur: () => piece(580, { sol: BL, a: BL, b: BL, soleil: [.52, .60, .60] }, v => {
    v.force = .42; dalles(v, RO2, 50); v.couleur(NOIRC, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) v.boite(126+i*50,.6,186+j*50,49,.6,49); });   // le marbre noir devant le maître-autel
    // l'abside : trois arcades, la galerie et les hautes verrières
    murA(v, () => { for (let i = 0; i < 3; i++) { const x = 20+i*153, a = x+24; v.couleur(RO2, () => ogive(a, 0, 105, 176, .8).forEach(f => v.face(f, false))); v.couleur(BL, () => { contour(v, a, 0, 105, 176, 5.5, 6); v.boite(x,286,0,153,7,14); v.boite(x,322,0,153,5,16); for (let k = 0; k < 12; k++) v.boite(x+16+k*11,293,8,3,29,4); }); v.couleur(RO2, () => v.boite(x+14,293,0,125,29,2)); vitrail(v, a+8, 342, 89, 92, i*11+4); pilier(v, x, 460); v.couleur(BL, () => contour(v, x+4, 464, 145, -26, 5, 16)); } pilier(v, 479, 460); });
    murB(v, () => { v.couleur(BL, () => { v.boite(0,0,0,500,18,6); v.boite(0,286,0,500,7,14); }); for (const x of [43, 196, 349]) vitrail(v, x, 316, 107, 106, x); v.couleur(RO2, () => ogive(44, 0, 105, 130, .8).forEach(f => v.face(f, false))); v.couleur(BL, () => contour(v, 44, 0, 105, 130, 5.5, 6)); for (const x of [20, 173, 326, 479]) pilier(v, x, 460); for (const x of [20, 173, 326]) v.couleur(BL, () => contour(v, x+4, 464, 145, -26, 5, 16)); v.repere([0,0,34],[1,0,0],[0,1,0],[0,0,1], () => stalles(v, 196, 5)); });
    v.pose(250, 0, 96, () => maitreAutel(v, 0, 0), 0, 0, 1.42); [-104, -78, -52, 52, 78, 104].forEach((k, i) => cierge(v, 250+k*.62, 87, 128, 40, i)); v.lampes.push([250,150,190,200]);
    // devant, l'autel où l'on célèbre
    v.couleur(BL, () => { v.boite(168,0,286,176,10,104); v.boite(190,10,322,132,52,40); v.boite(184,62,318,144,6,48); }); [0, 1, 2, 3, 4, 5].forEach(i => cierge(v, 196+i*24, 68, 354, 26, 6+i, i === 1 || i === 4 ? 70 : .5)); v.couleur(BL, () => { v.boite(240,68,332,30,2,20); });
    personnage(v, 256, 10, 302, 0, { habit: BL, geste: 'parle', robe: true, n: 18 });
    // les religieux dans les stalles, un lecteur debout
    for (const [i, n] of [[0, 4], [1, 9], [3, 15], [4, 22]]) personnage(v, 70, 12, 225+i*58, Math.PI/2, { habit: NOIRC, geste: 'assis', siege: 39, n }); personnage(v, 114, 12, 341, Math.PI/2, { habit: NOIRC, geste: 'partition', n: 31 });
    personnage(v, 398, 0, 330, -Math.PI/2, { habit: BL, robe: true, n: 27 });
    for (const [z, p] of [[260, 0], [420, 3]]) v.lampes.push([120, 60, z, 150, t => .86 + .14*Math.sin(t*.35 + p)]);
    poussieres(v, 260, 280, 260, 12, 120); }),
  // ---------- les livres : la monographie ouverte sur une table de lecture ----------
  lecture: () => piece(580, { sol: BOIS2, a: BL, b: BL }, v => {
    v.force = .5; lames(v, BL); murA(v, () => { armoire(v, 26, 448, 486, 3); v.couleur(BL, () => v.boite(0,552,0,500,14,12)); });
    murB(v, () => { v.couleur(BL, () => { v.boite(0,0,0,500,16,4); v.boite(0,552,0,500,14,12); }); fenetre(v, 112, 96, 116, 310); gravure(v, 296, 190, 140, 214); });
    v.couleur(BORD, () => v.boite(92,.8,176,336,1.4,250)); v.couleur(RO2, () => v.boite(106,2.2,190,308,.5,222));
    table(v, 142, 246, 236, 118, 76); livreOuvert(v, 262, 76, 308); lampeBureau(v, 172, 76, 278, 210);
    v.couleur(BORD, () => v.boite(330,76,290,38,11,54)); v.couleur(BL, () => v.boite(331,78,291,36,7,54.6)); v.couleur(ARD, () => v.boite(334,87,296,32,8,44)); feuilles(v, 176, 76, 336, 3);
    chaise(v, 258, 214, 0); personnage(v, 258, 0, 216, 0, { habit: ARD, geste: 'dessin', siege: 48, n: 12 }); chaise(v, 210, 398, Math.PI); chaise(v, 316, 404, Math.PI*.94);
    // quelqu'un choisit un livre ; un volume sort du rayon et y rentre
    personnage(v, 400, 0, 104, Math.PI, { habit: NOIRC, n: 33 }); v.mobile({ pivot: [408,150,36], d: t => [0,0,26*cycle(t, 11, .2)] }, () => v.couleur(BORD, () => v.boite(404,140,10,8,38,24)));
    v.couleur(BOIS, () => { for (const k of [0, 34]) v.tige([70+k,0,128],[70+k,420,42],2.6,6); for (let i = 1; i < 12; i++) v.tige([70,i*35,128-i*7.17],[104,i*35,128-i*7.17],1.8,5); });
    fauteuil(v, 52, 196, 1.05); poussieres(v, 240, 210, 260, 9, 110); }),

  // ---------- la grande nef, vue vers le chœur ----------
  nef: () => piece(580, { sol: BL, a: BL, b: BL, soleil: [.52, .60, .60] }, v => {
    v.force = .42; dalles(v, RO2, 50);
    // à gauche, trois travées
    murB(v, () => { v.couleur(BL, () => v.boite(0,0,0,500,18,6)); for (let i = 0; i < 3; i++) travee(v, 20+i*153, i); pilier(v, 479, 424); for (const x of [326, 479]) applique(v, x, 104, 62); });
    // au fond, l'arc du chœur, ses trois verrières et le maître-autel
    murA(v, () => { v.couleur(RO2, () => ogive(120, 0, 260, 276, .8).forEach(f => v.face(f, false))); v.couleur(BL, () => { contour(v, 120, 0, 260, 276, 8, 9); contour(v, 134, 0, 232, 274, 3.4, 5); v.boite(134,238,0,232,6,9); });
      for (const [x, h] of [[146, 92], [217, 124], [288, 92]]) vitrail(v, x, 262, 66, h, x); for (const x of [98, 402]) pilier(v, x, 424); v.couleur(BL, () => v.boite(420,246,0,80,7,12)); vitrail(v, 430, 306, 54, 84, 8); });
    maitreAutel(v, 250, 44); for (const k of [-40, -26, 26, 40]) bougie(v, 250+k, 61, 60, 15, .5); v.lampes.push([250,110,100,190]);
    chaire(v, 60, 172);
    for (let r = 0; r < 5; r++) for (const x of RANGS) { if (x < 110 && r < 1) continue; const z = 222+r*60, n = r*6+x; chaise(v, x, z, Math.PI); if ([6, 17, 22].some(q => (n*7+r) % 23 === q)) personnage(v, x, 0, z, Math.PI, { habit: [NOIRC, ARD, RO2][n%3], geste: 'assis', siege: 48, n }); }
    personnage(v, 160, 0, 222, Math.PI, { habit: ARD, geste: 'assis', siege: 48, n: 3 }); personnage(v, 360, 0, 282, Math.PI, { habit: NOIRC, geste: 'assis', siege: 48, n: 8 });
    // deux visiteurs avancent dans l'allée
    passant(v, [246, 486], [246, 176], 26, 5, NOIRC); passant(v, [268, 492], [268, 188], 26, 5.02, RO2);
    // la lueur des vitraux glisse sur les dalles
    for (const [z, p] of [[96, 0], [250, 2], [403, 4]]) v.lampes.push([96, 60, z, 150, t => .86 + .14*Math.sin(t*.35 + p)]);
    poussieres(v, 210, 250, 230, 12, 130); })
};

// ---------- afficher les cubes : ils sortent de terre, la lumière tourne avec le défilement ----------
const LARGE = 1.7;                                             // l'image d'une page déborde du cube, pour laisser paraître son univers (voir .alveole)
const Cubes = (() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)'), scenes = {}, vus = new Set(), etats = new Map(); let attente = false, souris = null;
  // le rendu s'adapte à l'appareil : quelques cubes par image, et une définition un peu plus basse si l'image tarde
  let avantImage = 0, charge = 16, lentes = 0, qualite = 1, parImage = 3, tour = 0, perdu = false, fige = false;
  function mesurer(dt) { if (dt > 100) return; charge += (dt - charge) * .08; if (charge > 21) { if (++lentes > 24) { lentes = 0; charge = 16; if (parImage > 1) parImage--; else qualite = Math.max(.55, qualite * .85); } } else lentes = 0; }
  if (!GL) { document.documentElement.classList.add('sans-3d'); return { figer() {}, monter() {}, demande() {}, copier() {}, poser() {}, quitter() {} }; }
  const doux = t => .5 - Math.cos(Math.PI * t) / 2;
  function peindre(k, now) {                                   // dt : temps écoulé pour ce cube ; renvoie vrai tant que le cube bouge
    const e = etats.get(k), r = Math.min(devicePixelRatio || 1, 2) * qualite, dt = Math.min(100, now - (e.vu ?? now)), w = Math.round(k.clientWidth * r), h = Math.round(k.clientHeight * r); if (!w) return false; e.vu = now; const large = e.large; if (large) { if (calme.matches) e.h = 1; else e.h = Math.max(0, Math.min(1, e.h + (e.quitte ? -dt/380 : e.u === 1 ? dt/3400 : 0))); }
    const s = scenes[k.dataset.piece] ||= PIECES3D[k.dataset.piece](), b = k.getBoundingClientRect();
    if (calme.matches) { e.u = 1; e.lacet = 0; } else if (e.u < 1) { e.debut ??= now; e.u = Math.min(1, Math.max(0, (now - e.debut - e.delai) / 2600)); }
    const vise = calme.matches ? 0 : e.vise; e.lacet += (vise - e.lacet) * (1 - Math.exp(-dt * .0038)); if (Math.abs(vise - e.lacet) < .001) e.lacet = vise;
    const temps = calme.matches ? 0 : now / 1000;
    // la lumière vient du côté de la souris
    const borne = q => Math.max(-1, Math.min(1, q)), geste = souris && !calme.matches ? [.82*borne((souris[0] - b.left - b.width/2) / (innerWidth*.45)), -.36*borne((souris[1] - b.top - b.height/2) / (innerHeight*.5))] : [0, 0];
    for (const i of [0, 1]) { const ecart = geste[i] - e.lampe[i]; e.lampe[i] = calme.matches || Math.abs(ecart) < .004 ? geste[i] : e.lampe[i] + ecart * (1 - Math.exp(-dt * .0056)); }
    const t = calme.matches ? 0 : Math.max(-1, Math.min(1, (b.top + b.height/2 - innerHeight/2) / innerHeight)), cle = [w, h, Math.round(t*90), e.u, e.h, e.lacet, ...e.lampe, temps].join();
    if (e.cle !== cle) {
      e.cle = cle; if (e.h > 0) s.autour ??= MONDES[k.dataset.piece]?.() || null; const L = s.soleil, a = t*.2 + e.lampe[0] + .09*Math.sin(temps*.16), c = Math.cos(a), d = Math.sin(a);
      GL.rendre(s, w, h, { lacet: e.lacet + .03*Math.sin(temps*.24), pousse: e.u, t: temps, zoom: large ? LARGE : 1, horizon: e.h, bords: innerWidth <= 760 || innerWidth < innerHeight ? [1.42 - (s.autour?.ciel || 0)*.6, 1.38] : [1.34 - (s.autour?.ciel || 0), 1.22], soleil: unit([L[0]*c + L[2]*d, L[1] + e.lampe[1], L[2]*c - L[0]*d]) });
      if (k.width !== w || k.height !== h) { k.width = w; k.height = h; } const x = k.getContext('2d'); x.clearRect(0, 0, w, h); x.globalAlpha = doux(Math.min(1, e.u * 3)); if (e.u > 0) x.drawImage(GL.toile, 0, GL.toile.height - h, w, h, 0, 0, w, h);
    }
    return !calme.matches;
  }
  const tout = now => {
    attente = false; if (perdu || (fige && [...vus].every(k => { const e = etats.get(k); return e.u === 1 && (!e.large || e.h === 1); }))) return; const dt = Math.min(100, now - avantImage || 16); mesurer(now - avantImage); avantImage = now;
    JEU.k += (JEU.cible - JEU.k) * (1 - Math.exp(-dt * .0025)); JEU.bat(dt);
    const l = [...vus]; let encore = false, reste = parImage;
    for (const k of l) if (etats.get(k).vise) { encore = peindre(k, now) || encore; reste--; }          // le cube survolé d'abord
    for (let i = 0; i < l.length && reste > 0; i++) { const k = l[tour++ % l.length]; if (etats.get(k).vise) continue; encore = peindre(k, now) || encore; reste--; }
    if (encore || (l.length > parImage && !calme.matches)) demande(); else if (l.length > parImage && calme.matches && l.some(k => etats.get(k).vu === undefined)) demande();
  };
  function demande() { if (!attente) { attente = true; requestAnimationFrame(tout); } }
  const o = new IntersectionObserver(l => { let rang = 0; for (const { target, isIntersecting } of l) { const e = etats.get(target); if (!isIntersecting) { vus.delete(target); e.vu = undefined; continue; } vus.add(target); if (!e.u && e.debut == null && !e.delai) e.delai = 110 * rang++; } demande(); }, { threshold: .12 });
  for (const k of document.querySelectorAll('canvas[data-piece]')) {
    const e = { u: 0, h: 0, quitte: false, large: !!k.closest('.alveole'), delai: 0, lacet: 0, vise: 0, lampe: [0, 0] }; etats.set(k, e); o.observe(k);
    const zone = k.closest('a') || k; zone.addEventListener('pointermove', p => { if (p.pointerType !== 'mouse') return; const b = k.getBoundingClientRect(); e.vise = Math.max(-1, Math.min(1, (p.clientX - b.left) / b.width * 2 - 1)) * .2; demande(); }); zone.addEventListener('pointerleave', () => { e.vise = 0; demande(); });
  }
  addEventListener('pointermove', p => { souris = [p.clientX, p.clientY]; demande(); }, { passive: true });
  // les pièces se préparent quand le navigateur est au repos : rien à construire au moment d'ouvrir une page
  { const noms = Object.keys(PIECES3D), repos = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 250), suite = () => { const n = noms.shift(); if (!n) return; scenes[n] ||= PIECES3D[n](); repos(() => { scenes[n].autour ??= MONDES[n]?.() || null; repos(suite); }); }; addEventListener('load', () => setTimeout(() => repos(suite), 1200)); }
  GL.toile.addEventListener('webglcontextlost', () => { perdu = true; });                                // les dernières images restent affichées
  addEventListener('scroll', demande, { passive: true }); addEventListener('resize', demande); calme.addEventListener('change', demande);
  const toile2D = z => z.matches('canvas') ? z : z.querySelector('canvas');
  const copier = (de, vers) => { const a = etats.get(toile2D(de)), b = etats.get(toile2D(vers)); a.quitte = true; Object.assign(b, { u: 1, h: 0, quitte: false, lacet: a.lacet, vise: 0, lampe: [...a.lampe] }); demande(); };
  return { demande, copier, figer() { fige = true; }, poser(page) { for (const k of page.querySelectorAll('canvas[data-piece]')) Object.assign(etats.get(k), { u: 1, h: 0, quitte: false }); demande(); }, quitter(page) { for (const k of page.querySelectorAll('.alveole canvas')) etats.get(k).quitte = true; }, monter(page, delai) { for (const k of page.querySelectorAll('canvas[data-piece]')) Object.assign(etats.get(k), { u: 0, debut: null, delai }); demande(); } };
})();
