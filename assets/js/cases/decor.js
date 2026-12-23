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
// Les personnages sont des silhouettes : une seule teinte sombre, sans visage ; seul le contour parle (jambes, taille, épaules, coiffure). habit est gardé pour mémoire.
const SILH = [-1,-1,-1];   // teinte négative : volumes.js en fait une silhouette à contre-jour
const tournure = (v, y, prof, l = 1.22, p = .84, z = 0) => v.repere([0,y,z],[l,0,0],[0,1,0],[0,0,p], () => v.tour(0,0,0,prof,18,false));   // un corps est plus large que profond
const membre = (v, a, b, r0, r1) => { const d = moins(b, a), l = Math.hypot(...d), q = unit(d), x = unit(croix(Math.abs(q[1]) > .9 ? [1,0,0] : [0,1,0], q)); v.repere(a, x, q, croix(x, q), () => v.tour(0,0,0,[[r0*.6,-r0*.5],[r0,0],[r0*.98,l*.35],[r1,l],[r1*.6,l+r1*.5],[0,l+r1*.7]],9,false)); };
function personnage(v, x, y, z, ry, { geste = '', n = 0, siege, robe = geste === 'partition', scout, ecolier } = {}) {   // siege : hauteur de l'assise, si la personne est assise
  const habit = SILH, PEAU = SILH, assis = geste === 'assis' || siege, a = assis ? (siege || 30) - 56 : 0, ph = geste === 'partition' ? x*.012 + y*.03 : n*1.7;
  const joue = geste.startsWith('violon') || geste === 'clavier', bal = { partition: [.02, 1.25], chef: [.03, 1.9], photo: [.015, .7] }[geste] || (joue ? [.045, 1.3] : [.012, .8]);
  v.pose(x, y+a, z, () => v.mobile({ pivot: [0, assis ? 58 : 0, 0], axe: [0,0,1], a: t => bal[0]*Math.sin(t*bal[1] + ph) }, () => { const e = 95+alea(n+3)*6, u = e-10, coupe = Math.floor(alea(n+11)*3);
    v.couleur(SILH, () => {
      if (assis) { tournure(v, 0, [[0,54],[8.4,55],[8.6,60],[6.6,68],[7.6,u-6],[7.8,u],[5.4,u+4],[2.6,u+6.5]]); for (const s of [-1, 1]) { membre(v, [s*4.6,59,1], [s*5.2,58,20], 4.6, 3.8); membre(v, [s*5.2,58,20], [s*5.2,Math.max(2, 60-(siege || 30)),19], 3.6, 2.4); v.boite(s*5.2-2.2,Math.max(0, 56-(siege || 30)),17,4.4,3,9.5); } }
      else if (robe) tournure(v, 0, [[13.4,0],[12.6,3],[9.6,30],[7.6,52],[6,62],[7,u-8],[7.8,u],[5.4,u+4],[2.6,u+6.5]]);
      else { for (const s of [-1, 1]) { const av = s*(alea(n) > .5 ? 1 : -1)*2.6; membre(v, [s*3.9,49,0], [s*4.3,26,av*.6+.8], 4.9, 3.3); membre(v, [s*4.3,26,av*.6+.8], [s*4.5,5,av], 3.3, 2.1); v.repere([s*4.5,2.4,av-2.6],[1,0,.12*s],[0,0,1],[0,1,0], () => v.tour(0,0,0,[[1.8,0],[2.6,2.4],[2.5,7],[1.4,10.4],[0,11]],8,false)); }
        tournure(v, 0, coupe === 0 ? [[7.4,44],[8,48],[6.2,61],[7.2,u-8],[7.9,u],[5.4,u+4],[2.6,u+6.5]] : coupe === 1 ? [[9.4,25],[9.6,27],[7.6,48],[6,61],[7.2,u-8],[7.9,u],[5.4,u+4],[2.6,u+6.5]] : [[8.6,36],[8.7,38],[7.4,50],[6.2,61],[7.2,u-8],[7.9,u],[5.4,u+4],[2.6,u+6.5]]); } });
    const tete = () => v.couleur(SILH, () => { v.tour(0,u+4,-.4,[[3,0],[2.5,4],[2.7,8]],10,false); v.repere([0,e+5.4,.6],[.88,0,0],[0,1.14,0],[0,0,1], () => v.boule(0,0,0,6,16)); v.boule(0,e+4.6,6.4,1.1,6);
      if (robe && coupe !== 1) { v.boule(0,e+6.6,-1.6,6.4,14); v.boule(0,e+9.4,-6.6,3.2,10); } else if (coupe === 1 && !robe) { v.tour(0,e+8.4,-.2,[[6,0],[10,.2],[10.2,1.1],[5.9,1.8],[5.7,6.4],[4.4,8.4],[0,8.8]],18,false); } else v.repere([0,e+6.8,-.9],[1,0,0],[0,1,0],[0,0,1], () => v.boule(0,0,0,6.3,14)); });
    if (geste === 'partition' || geste === 'photo') tete(); else v.mobile({ pivot: [0,e+1,0], axe: joue ? [1,0,0] : [.35,1,0], a: t => joue ? .07 + .09*Math.sin(t*1.3 + ph) : .28*Math.sin(t*.55 + ph) + .08*Math.sin(t*1.7 + ph) }, tete);
    const cape = !geste && !robe && !assis && coupe !== 0; if (cape) v.couleur(SILH, () => { tournure(v, 0, [[10.6,coupe === 1 ? 20 : 40],[11.8,coupe === 1 ? 19.4 : 39],[11.2,coupe === 1 ? 26 : 46],[9.2,64],[8.8,u-5],[7,u+2],[3.6,u+6.6]], 1.24, .98); v.tour(0,u+3,-.6,[[5.4,0],[4.4,3.4],[3.6,4]],14,false); });
    if (!geste && !cape) { v.couleur(SILH, () => { for (const s of [-1, 1]) { membre(v, [s*9,u-1.5,0], [s*11.6,u-19,-1.4], 3, 2.4); membre(v, [s*11.6,u-19,-1.4], [s*10.4,u-35,3.4], 2.3, 1.6); } }); }
    const bras = (p, q, r) => v.couleur(SILH, () => { const P = [p[0]*.88,p[1]-1,p[2]]; membre(v, P, q, 3, 2.3); membre(v, q, r, 2.2, 1.6); v.boule(...r, 2, 8); }), epaule = (k, axe, f, fn) => v.mobile({ pivot: [k*10,e-10,0], axe, a: f }, fn);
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

// ---------- dehors ----------
const HERBE = [.72,.77,.62], FEUILLE = [.58,.66,.52];
function sol(w, m, m2 = m, { dedans = false, trait = true, pas = 100 } = {}) {
  const n = 500/pas; w.dans('coque', () => { const d = dedans ? 0 : -Math.round(1.8*n); for (let i = d; i < 2.2*n; i++) for (let j = d; j < 2.2*n; j++) { if (i >= 0 && i < n && j >= 0 && j < n) continue; if (i*pas < 0 && j*pas < 500 && i*pas >= -24) continue;
    const x = i*pas, z = j*pas; w.couleur((i+j) & 1 ? m : m2, () => w.face([[x,.3,z],[x+pas,.3,z],[x+pas,.3,z+pas],[x,.3,z+pas]], trait)); } });
}
// les deux murs du fond continuent, avec leur décor
function murs(w, H, a, b, coul = BL) {
  w.couleur(COUPE, () => { w.boite(500,0,-24,560,H,23); w.boite(-24,0,500,23,H,560); });
  w.repere([500,0,0],[1,0,0],[0,1,0],[0,0,1], () => { plan2(w, coul, 0, 0, 560, H, -.6); a(w); }); w.repere([0,0,500],[0,0,1],[0,1,0],[1,0,0], () => { plan2(w, coul, 0, 0, 560, H, -.6); b(w); });
}
const plinthe = (w, H) => w.couleur(BL, () => { w.boite(0,0,0,560,16,4); w.boite(0,H-30,0,560,12,7); w.boite(0,H-18,0,560,18,14); });
function arbre(w, x, z, h = 280, m = FEUILLE) { w.couleur(BOIS, () => { w.tour(x,0,z,[[9,0],[6,12],[5,h*.5]],9,false); w.tige([x,h*.34,z],[x+h*.12,h*.56,z-h*.05],2.6,5); });
  w.mobile({ ...vent(x, z, .9) }, () => w.couleur(m, () => { for (const [a, b, c, r] of [[0,.72,0,.23],[.15,.6,-.05,.16],[-.15,.62,.08,.17],[.03,.58,.16,.15],[0,.9,-.03,.14]]) w.boule(x+a*h, b*h, z+c*h, r*h, 13); })); }
function if2(w, x, z, k = 1) { w.mobile(vent(x, z), () => w.couleur(FEUILLE, () => w.tour(x,2,z,[[0,0],[17*k,10],[22*k,46*k],[15*k,120*k],[6*k,178*k],[0,200*k]],13,false))); }
function reverbere(w, x, z, h = 230) { w.couleur(NOIRC, () => { w.tour(x,0,z,[[11,0],[11,8],[5,16],[3,40],[2.4,h-28],[8,h-20],[8,h-17]],10); w.tour(x,h+13,z,[[13,0],[5,9],[0,17]],8); }); w.lumiere(FEU, () => w.boule(x,h-1,z,13,12)); }
function clocher(w, x, z, c, H, fl = 2.5) { w.couleur(BL, () => { w.boite(x-c/2,0,z-c/2,c,H,c); for (const y of [H*.4, H*.7, H-8]) w.boite(x-c/2-5,y,z-c/2-5,c+10,7,c+10); for (const a of [-1, 1]) for (const b of [-1, 1]) w.tour(x+a*c/2,H,z+b*c/2,[[6,0],[6,22],[0,52]],8); });
  for (const f of [[[x-c/2,0,z+c/2],[1,0,0],[0,0,1]], [[x+c/2,0,z-c/2],[0,0,1],[1,0,0]]]) w.repere(f[0], f[1], [0,1,0], f[2], () => { for (const k of [.24, .62]) { w.lumiere(FEU, () => ogive(c*k-c*.02, H*.74, c*.18, H*.12, 1).forEach(q => w.face(q, false))); w.couleur(NOIRC, () => ogive(c*k-c*.02, H*.46, c*.18, H*.12, 1).forEach(q => w.face(q, false))); } });
  w.couleur(ARD, () => w.tour(x,H,z,[[c*.56,0],[c*.3,c*fl*.36],[0,c*fl]],8)); w.couleur(NOIRC, () => { w.tige([x,H+c*(fl-.05),z],[x,H+c*(fl-.05)+30,z],1.4,5); w.tige([x-9,H+c*(fl-.05)+20,z],[x+9,H+c*(fl-.05)+20,z],1.4,5); }); }
// l'église du village, portail ouvert et éclairé, tournée vers la noce (façade en x, dans l'axe z)
function eglise(w, x, z) {
  const c = 118, L = 176, l = 92, h = 138, f = 236, a = x-c+8, b = a-L;                                    // nef derrière le clocher-porche
  w.couleur(BL, () => { w.boite(b,0,z-l,L,h,2*l); w.boite(b-3,h-8,z-l-4,L+6,8,2*l+8); w.tour(b,0,z,[[l*.82,0],[l*.82,h-14],[l*.88,h-8],[l*.88,h-2]],10); for (let i = 0; i < 4; i++) { const X = b+8+i*(L-22)/3; w.boite(X,0,z+l,12,h-26,13); w.face([[X,h-26,z+l+13],[X+12,h-26,z+l+13],[X+12,h-12,z+l],[X,h-12,z+l]]); } w.face([[a,h,z-l],[a,h,z+l],[a,f,z]]); });
  w.couleur(ARD, () => { w.face([[b-6,h-2,z+l+8],[a+2,h-2,z+l+8],[a+2,f+3,z],[b-6,f+3,z]]); w.face([[b-6,h-2,z-l-8],[a+2,h-2,z-l-8],[a+2,f+3,z],[b-6,f+3,z]]); w.tour(b,h-2,z,[[l*.94,0],[0,84]],10); });
  w.repere([b,0,z+l],[1,0,0],[0,1,0],[0,0,1], () => { for (let i = 0; i < 3; i++) { const X = 34+i*(L-22)/3; w.lumiere(FEU, () => ogive(X-5, 38, 32, 40, 1).forEach(q => w.face(q, false))); w.couleur(BL, () => { contour(w, X-5, 38, 32, 40, 2.2, 2); w.boite(X+9.8,38,1,2.4,56,2); }); } });
  clocher(w, x-c/2, z, c, 212, 1.6);
  w.repere([x,0,z-c/2],[0,0,1],[0,1,0],[1,0,0], () => { w.lumiere(FEU, () => ogive(c/2-21, 6, 42, 38, 1.4).forEach(q => w.face(q, false))); w.couleur(BL, () => { contour(w, c/2-21, 6, 42, 38, 3, 2); contour(w, c/2-28, 6, 56, 38, 3, 3); w.boite(8,0,0,c-16,6,16); w.boite(2,0,0,c-4,3,28); }); w.couleur(BOIS, () => { for (const k of [-1, 1]) w.face([[c/2+k*21,6,2],[c/2+k*21,46,2],[c/2+k*33,46,16],[c/2+k*33,6,16]]); }); });
}
function colonne(w, x, z, H, r = 16) { w.couleur(BL, () => { w.boite(x-r*1.4,0,z-r*1.4,r*2.8,10,r*2.8); w.tour(x,10,z,[[r*1.25,0],[r*1.25,6],[r,14],[r*.84,H-52],[r*1.1,H-44],[r*1.5,H-22]],16); w.boite(x-r*1.6,H-14,z-r*1.6,r*3.2,14,r*3.2); }); }
function oiseaux(w, n, x, y, z, R) { for (let i = 0; i < n; i++) { const p = i*1.3, s = .22 + alea(i)*.08, ou = t => [Math.cos(t*s+p)*R, 26*Math.sin(t*.5+p*2) + i*14, Math.sin(t*s+p)*R]; for (const k of [-1, 1]) w.mobile({ pivot: [x,y,z], axe: [0,1,0], a: t => -(t*s+p), d: ou }, () => w.mobile({ pivot: [x,y,z], axe: [0,0,1], a: t => k*(.35 + .45*Math.sin(t*6 + p*3)) }, () => w.couleur(NOIRC, () => w.face([[x,y,z-4],[x+k*16,y+1,z-1],[x,y,z+5]], false)))); } }
function passant(w, a, b, T, n, habit) { const l = Math.hypot(b[0]-a[0], b[1]-a[1]), q = t => ((t/T + alea(n)) % 1 + 1) % 1; w.mobile({ pivot: [a[0],0,a[1]], d: t => [(b[0]-a[0])*q(t), 1.6*Math.abs(Math.sin(t*3.6)), (b[1]-a[1])*q(t)], e: t => Math.min(1, q(t)*14, (1-q(t))*14) }, () => personnage(w, a[0], 0, a[1], Math.atan2(b[0]-a[0], b[1]-a[1]), { habit, n })); }
const assis = (w, x, z, ry, n) => { chaise(w, x, z, ry); if (alea(n*3.7) > .3) personnage(w, x, 0, z, ry, { habit: [NOIRC, ARD, BORD, RO2][n%4], geste: 'assis', siege: 48, n }); };
