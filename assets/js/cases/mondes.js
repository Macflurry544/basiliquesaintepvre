// Le reste de l'univers de chaque pièce : il sort de terre autour du cube quand on l'ouvre, puis se fond dans le bordeaux.
// Mêmes repères que cubes.js : la pièce occupe 0 à 500 en x et en z ; devant, tout reste bas pour ne pas la cacher.
const monde = fn => () => { const w = new Volume([[0,0,0],[500,400,500]]); fn(w); return w; };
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


const MONDES = {
  // la salle de lecture se prolonge : d'autres rayons, d'autres tables, d'autres lecteurs
  lecture: monde(w => {
    sol(w, BOIS2, BL, { dedans: true }); murs(w, 580, v => { armoire(v, 26, 448, 486, 3); }, v => { v.couleur(BL, () => v.boite(0,0,0,560,16,4)); for (const x of [60, 330]) fenetre(v, x, 96, 116, 310); gravure(v, 210, 210, 90, 140); });
    const poste = (x, z, n) => { table(w, x, z, 170, 90, 76); livreOuvert(w, x+92, 76, z+46, 30, 44); w.couleur(NOIRC, () => w.tour(x+24,76,z+30,[[10,0],[10,3],[2,6],[2,34]],12)); w.lumiere(FEU, () => w.tour(x+24,108,z+30,[[17,0],[8,16],[0,16]],14)); chaise(w, x+90, z-30, 0); personnage(w, x+90, 0, z-28, 0, { habit: [ARD, NOIRC, RO2][n%3], geste: 'dessin', siege: 48, n }); };
    poste(600, 190, 14); poste(110, 640, 21); poste(380, 690, 28);
    for (const [x, z] of [[560,420],[330,560]]) { w.couleur(BL, () => { for (let i = 0; i < 4; i++) w.boite(x+i*1.5,i*9,z-i,46,8,34); }); } }),

  // la nef continue : ses travées, ses rangs de chaises, et le bas-côté, deux fois moins haut (11,30 m contre 24 m)
  nef: monde(w => {
    sol(w, BL, RO2, { dedans: true });
    w.couleur(COUPE, () => { w.boite(-24,0,500,23,580,560); w.boite(500,0,-24,480,300,23); });
    w.repere([0,0,500],[0,0,1],[0,1,0],[1,0,0], () => { plan2(w, BL, 0, 0, 560, 580, -.6); for (let i = 0; i < 4; i++) travee(w, 20+i*153, i+4); });
    w.repere([500,0,0],[1,0,0],[0,1,0],[0,0,1], () => { plan2(w, BL, 0, 0, 480, 300, -.6); w.couleur(BL, () => { w.boite(0,0,0,480,22,7); w.boite(0,288,0,480,12,16); }); for (const x of [58, 208, 358]) vitrail(w, x, 92, 84, 88, x); for (const x of [24, 174, 324, 464]) faisceau(w, x, 10, 288); });
    for (let r = 0; r < 6; r++) for (const x of RANGS) { const n = r*7+x; if (alea(n) > .06) { chaise(w, x, 540+r*68, Math.PI); if (alea(n*1.9) > .72) personnage(w, x, 0, 540+r*68, Math.PI, { habit: [NOIRC, ARD, RO2, BORD][Math.floor(alea(n+2)*4)], geste: 'assis', siege: 48, n }); } }
    for (let r = 0; r < 4; r++) for (const x of [580, 634, 688]) if (alea(r*5+x) > .15) chaise(w, x, 170+r*72, Math.PI);
    passant(w, [530, 60], [530, 640], 34, 12, ARD); })
};
