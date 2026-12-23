// Les merveilles de la page Contact : la basilique d'après les planches de Morey (1890), les ponts, les oiseaux, les livres et les lettres ailés.
const OR = [1, .72, .30], petitArc = (v, x, y, w, h, z, r = 1.2) => { const p = brise(x, y, w, h, 3).map(q => [...q, z]); for (let i = 0; i + 1 < p.length; i++) v.tige(p[i], p[i+1], r, 5); };
const baie = (v, x, y, w, h, z = .6, feu = true, r = .9) => { (feu ? v.lumiere : v.couleur).call(v, feu ? FEU : NOIRC, () => ogive(x, y, w, h, z).forEach(f => v.face(f, false))); v.couleur(BL, () => { petitArc(v, x, y, w, h, z+.6, r); v.boite(x+w/2-.5, y, z, 1, h+w*.55, 1); v.boite(x-1.4, y-1.6, 0, w+2.8, 1.6, 3); }); };
const disque = (v, x, y, z, r, n = 14) => v.repere([x,y,z], [1,0,0], [0,0,1], [0,1,0], () => v.tour(0, 0, 0, [[r, 0], [0, .1]], n, false));
const anneau = (v, x, y, z, r, e = 1.2, n = 18) => { const P = i => [x+Math.cos(i/n*2*Math.PI)*r, y+Math.sin(i/n*2*Math.PI)*r, z]; for (let i = 0; i < n; i++) v.tige(P(i), P(i+1), e, 5); };
// une rose : le cœur, les rayons, la couronne de quatre-feuilles
function rose(v, x, y, z, r, n = 12, e = 1) { v.lumiere(FEU, () => disque(v, x, y, z, r, 24)); v.couleur(BL, () => { anneau(v, x, y, z+1, r, 1.7*e, 24); anneau(v, x, y, z+1, r*.24, 1.1*e, 10); for (let i = 0; i < n; i++) { const a = i/n*2*Math.PI, c = Math.cos(a), s = Math.sin(a); v.tige([x+c*r*.24, y+s*r*.24, z+1], [x+c*r*.72, y+s*r*.72, z+1], .8*e, 4); const b = a+Math.PI/n; anneau(v, x+Math.cos(b)*r*.8, y+Math.sin(b)*r*.8, z+1, r*.16, .7*e, 7); } }); }
// un pinacle de Saint-Epvre : fût, gâblets, flèche à crochets, fleuron ; m : sa matière, si ce n'est pas la couleur en cours
const pinacle = (v, x, y, z, r, h, m) => { const f = () => { v.tour(x, y, z, [[r*1.25,0],[r*1.25,h*.05],[r,h*.08],[r,h*.4],[r*1.3,h*.43],[r*.85,h*.48],[r*.12,h*.9]], 8, r > 3); if (r > 1.9) { for (let k = 0; k < 4; k++) { const a = k*Math.PI/2, c = Math.cos(a), d = Math.sin(a); for (let j = 0; j < 3; j++) { const q = r*(.92-j*.24); v.boule(x+c*q, y+h*(.54+j*.12), z+d*q, r*.2, 5); } } v.tige([x-r*.55,y+h*.93,z],[x+r*.55,y+h*.93,z],r*.17,4); v.tige([x,y+h*.93,z-r*.55],[x,y+h*.93,z+r*.55],r*.17,4); } v.tour(x, y+h*.88, z, [[r*.12,0],[r*.3,h*.05],[0,h*.12]], 5, false); }; m ? v.couleur(m, f) : f(); };

// Saint-Epvre : la façade regarde vers +x ; mesures prises sur les planches, 1 m = 3,4
function basilique(v) {
  v.couleur(BL, () => { v.boite(-292,0,-52,292,3,104);
    v.boite(-250,3,-20,232,85,40); v.boite(-165,3,-40,130,39,80); v.boite(-250,3,-40,45,39,80); v.boite(-205,3,-68,40,85,136); v.boite(-34,3,-41,30,76,82);
    v.tour(-250,3,0,[[42,0],[42,38],[44,40],[44,42]],10); v.tour(-250,42,0,[[20,0],[20,46]],10);
    v.boite(-168,42,40,134,2,2.6); v.boite(-168,48,40,134,1.4,2.2); for (let x = -166; x < -36; x += 5) v.boite(x,43,41,1.1,6,1); });
  v.couleur(ARD, () => { for (const k of [-1, 1]) { v.face([[-252,88,k*21],[-18,88,k*21],[-18,121,0],[-252,121,0]]); v.face([[-166,42,k*39],[-34,42,k*39],[-34,53,k*20],[-166,53,k*20]]); v.face([[-206,88,k*0],[-206,88,k*69],[-185,119,k*69],[-185,119,0]]); v.face([[-164,88,0],[-164,88,k*69],[-185,119,k*69],[-185,119,0]]); } v.tour(-250,45,0,[[43,0],[20,12]],10); v.tour(-250,88,0,[[21.5,0],[0,33]],10); });
  v.couleur(NOIRC, () => { v.boite(-250,120.5,-.6,214,2,1.2); for (let x = -248; x < -38; x += 7) v.tige([x,122,0],[x,127,0],.5,4); });
  // les sept travées de la nef : fenêtres, gâbles, contreforts et arcs-boutants
  const travees = [...Array(7)].map((_, i) => -163+i*18.4).concat([-249, -228]);
  v.repere([0,0,40],[1,0,0],[0,1,0],[0,0,1], () => { for (const x of travees) verriere(v, x+4, 12, 10.5, 14, .6, .6, 2); });
  v.repere([0,0,20],[1,0,0],[0,1,0],[0,0,1], () => { for (const x of travees) { verriere(v, x+4, 58, 10.5, 15, .6, .6, 2); v.couleur(BL, () => { v.face([[x+1.5,86,1.4],[x+17,86,1.4],[x+9.25,106,1.4]]); gableCrochets(v, x+1.5, 86, 15.5, 20, 1.8, BL, .7, 3); v.tour(x+9.25,105,1,[[1.5,0],[.6,3],[1.4,5],[0,8]],6,false); }); v.couleur(NOIRC, () => disque(v, x+9.25, 92, 1.8, 2.6, 8)); } });
  v.couleur(BL, () => { for (const x of travees.concat([-34.5])) { v.boite(x-1.7,3,40,3.6,46,8); pinacle(v, x, 49, 45, 2.4, 32); v.tige([x,64,45],[x,81,20],1.5,5); v.tige([x,54,45],[x,70,20],1.1,5); } });
  // le chevet et ses chapelles
  for (let i = 0; i < 5; i++) { const a = Math.PI/2 + i*Math.PI/5 + .02, c = Math.cos(a), s = Math.sin(a); v.couleur(BL, () => { v.boite(-250+c*46-2,3,s*46-2,4,46,4); pinacle(v, -250+c*46, 49, s*46, 2.2, 30); v.tige([-250+c*46,60,s*46],[-250+c*20,80,s*20],1.4,5); }); v.repere([-250+c*41,0,s*41],[-s,0,c],[0,1,0],[c,0,s], () => baie(v, 6, 12, 10, 15, 1)); }
  // le transept : sa rose, son portail, sa Vierge au sommet du gâble
  v.repere([-205,0,68],[1,0,0],[0,1,0],[0,0,1], () => { v.couleur(BL, () => { v.face([[-1,88,.4],[41,88,.4],[20,122,.4]]); v.boite(-2,85,0,44,3,3); for (const x of [0, 40]) { v.boite(x-3,3,0,6,86,6); pinacle(v, x, 89, 3, 3.2, 40); } v.tour(20,121,0,[[2.4,0],[2.4,3],[2,4],[1.7,11],[0,16]],8,false); }); roseTransept(v, 20, 63, .8, 15); v.couleur(NOIRC, () => disque(v, 20, 99, 1, 4.6, 10)); baie(v, 11, 6, 18, 17, .8, true, 1.5); v.couleur(BL, () => { petitArc(v, 8, 6, 24, 18, 2, 1.4); v.face([[5,24,4],[35,24,4],[20,54,2]], true); }); v.lumiere(FEU, () => ogive(12, 6, 16, 16, 4.6).forEach(f => v.face(f, false))); });
  // la façade, la tour et la flèche de Morey
  v.repere([-2,18,0],[0,0,-1],[0,1,0],[1,0,0], () => facadeMorey(v, .232, 12));
  v.couleur(NOIRC, () => { v.tour(-185,117,0,[[7,0],[7,5],[5,6],[5,24],[7.5,26],[4,30],[0,68]],8); for (let k = 0; k < 8; k++) { const a = k*Math.PI/4; v.tour(-185+Math.cos(a)*6.4,138,Math.sin(a)*6.4,[[1,0],[1,8],[0,16]],5,false); } });
}

// un oiseau : corps, queue, ailes à deux plis ; il bat des ailes, puis plane
function oiseau(v, { x = 0, y = 0, z = 0, d, a, e, k = 1, ph = 0, m = BL, vol = () => 1, porte }) {
  v.mobile({ pivot: [x,y,z], axe: [0,1,0], a, d, e }, () => v.pose(x, y, z, () => {
    v.couleur(m, () => { v.repere([0,0,0],[1,0,0],[0,0,1],[0,1,0], () => v.tour(0,0,0,[[0,-15],[3,-9],[4.4,0],[3.6,7],[2.4,10],[3,13],[0,17]],8,false)); v.face([[-1.5,.6,-12],[1.5,.6,-12],[5,1.4,-25],[-5,1.4,-25]]); }); v.couleur(NOIRC, () => v.tige([0,.4,16],[0,-.6,21],.9,4)); if (porte) porte();
    const bat = t => { const c = (t*.35 + ph) % 1, plane = c > .62 ? .25 : 1; return vol(t) * (plane*.75*Math.sin(t*8.5 + ph*7) + .16) - (1-vol(t))*1.25; };
    for (const s of [-1, 1]) v.mobile({ pivot: [s*3,2,0], axe: [0,0,1], a: t => s*bat(t) }, () => { v.couleur(m, () => { v.face([[s*3,2,7],[s*20,3,8],[s*20,3,-4],[s*3,2,-7]]); }); v.mobile({ pivot: [s*20,3,0], axe: [0,0,1], a: t => s*vol(t)*(.4*Math.sin(t*8.5 + ph*7 - 1) - .1) }, () => v.couleur(m, () => { v.face([[s*20,3,8],[s*36,3,1],[s*41,3,-9],[s*20,3,-4]]); v.ligne([s*27,3.2,4],[s*30,3.2,-6]); })); });
  }, 0, 0, k)); }
const ronde = (R, w, ph, h, amp = 20) => ({ d: t => [Math.cos(t*w+ph)*R, h + amp*Math.sin(t*.6+ph*2), Math.sin(t*w+ph)*R], a: t => w > 0 ? -(t*w+ph) : Math.PI-(t*w+ph) });
// un livre qui vole de ses deux pages
function livreAile(v, x, y, z, ch, ph, m = BORD) { v.mobile({ pivot: [x,y,z], axe: [0,1,0], ...ch }, () => { for (const s of [-1, 1]) v.mobile({ pivot: [x,y,z], axe: [0,0,1], a: t => s*(.35 + .5*Math.sin(t*5.2 + ph)) }, () => { v.couleur(m, () => v.boite(s < 0 ? x-26 : x,y,z-18,26,1.8,36)); v.couleur(BL, () => v.boite(s < 0 ? x-24 : x,y+1.8,z-16.5,24,3,33)); for (let l = -11; l < 13; l += 5) v.ligne([x+s*5,y+5.2,z+l],[x+s*20,y+5.2,z+l]); }); }); }
function chat(v, x, y, z, ry = 0) { v.pose(x, y, z, () => { v.couleur(NOIRC, () => { v.repere([0,8,0],[1,0,0],[0,0,1],[0,1,0], () => v.tour(0,0,0,[[0,-17],[7,-12],[9,-2],[8,8],[4,14],[0,16]],12,false)); v.boule(0,14,16,6.4,12); for (const s of [-1, 1]) { v.face([[s*1.6,18.6,17],[s*6,17.4,17],[s*4.8,25,16]]); v.tige([s*4,2,12],[s*4,2,22],2,6); } }); v.mobile({ pivot: [0,6,-16], a: t => .5*Math.sin(t*1.3) }, () => v.couleur(NOIRC, () => v.tuyau([[0,6,-15],[5,5,-24],[13,6,-27],[19,10,-23]],2,6))); }, ry); }
// un îlot en cul-de-lampe, avec ce qu'on pose dessus
function ilot(v, x, y, z, r, ph, fn) { v.mobile({ pivot: [x,y,z], axe: [1,0,-1], a: t => .03*Math.sin(t*.5+ph), d: t => [0, 9*Math.sin(t*.55+ph), 0] }, () => v.pose(x, y, z, () => { v.couleur(BL, () => v.tour(0,0,0,[[0,-r*1.7],[r*.1,-r*1.55],[r*.18,-r*1.35],[r*.13,-r*1.28],[r*.5,-r*.8],[r*.58,-r*.68],[r*.5,-r*.62],[r*.92,-r*.18],[r,-r*.1],[r,0],[0,0]],8)); fn(v); })); }
function cloche(v, x, y, z, k = 1, ph = 0) { v.mobile({ pivot: [x,y,z], axe: [0,0,1], a: t => .42*Math.sin(t*2.1+ph) }, () => { v.couleur(ORANGE, () => v.tour(x,y-44*k,z,[[21,0],[19*1,3],[14,12],[11,26],[9,36],[4,42],[0,44]].map(([a, b]) => [a*k, b*k]),16)); v.mobile({ pivot: [x,y-10*k,z], axe: [0,0,1], a: t => .3*Math.sin(t*2.1+ph-1.2) }, () => v.couleur(NOIRC, () => { v.tige([x,y-12*k,z],[x,y-46*k,z],1.2*k,5); v.boule(x,y-47*k,z,4*k,8); })); }); }
// un feuillage : de petites touffes réparties sur une boule, quelques-unes plus claires
function feuillage(v, x, y, z, R, n = 14, g = 0) { v.couleur(FEUILLE, () => v.boule(x, y, z, R*.8, 10)); for (let i = 0; i < n; i++) { const h = 1-2*(i+.5)/n, q = Math.sqrt(1-h*h), a = i*2.4+g, m = R*(.78+.1*Math.sin(i*5+g)); v.couleur(i % 3 ? FEUILLE : HERBE, () => v.boule(x+Math.cos(a)*q*m, y+h*m*.88, z+Math.sin(a)*q*m, R*(.3+.07*Math.sin(i*3+g)), 7)); } }
function buisson(v, x, z, h) { v.couleur(BOIS, () => { v.tour(x,0,z,[[h*.05,0],[h*.03,h*.1],[h*.028,h*.5]],8,false); v.tige([x,h*.3,z],[x+h*.16,h*.55,z-h*.04],h*.014,5); v.tige([x,h*.36,z],[x-h*.15,h*.58,z+h*.06],h*.014,5); }); v.mobile(vent(x, z, 1.1), () => { for (const [a, b, c, r, n] of [[0,.76,0,.21,18],[.17,.6,-.05,.13,10],[-.17,.63,.07,.14,10],[.03,.95,-.02,.11,8]]) feuillage(v, x+a*h, b*h, z+c*h, r*h, n, a*20); }); }
// l'arbre de pierre : une colonne dont les nervures de voûte s'ouvrent en branches, aux feuilles d'or
function arbreVoute(v, x, z, h = 250) { v.couleur(BL, () => { v.tour(x,0,z,[[26,0],[26,8],[17,16],[17,22]],8); for (let k = 0; k < 6; k++) { const a = k*Math.PI/3; v.tour(x+Math.cos(a)*9,20,z+Math.sin(a)*9,[[4,0],[4,h*.5]],7,false); } v.tour(x,h*.5+16,z,[[13,0],[19,9],[21,14]],8); for (let k = 0; k < 10; k++) { const a = k*Math.PI/5, P = u => [x+Math.cos(a)*(10+u*u*h*.36), h*.58+Math.sin(u*Math.PI/2)*h*.42, z+Math.sin(a)*(10+u*u*h*.36)]; v.tuyau([0,.25,.5,.75,1].map(P), 2.6, 5); } }); v.mobile(vent(x, z, .8), () => { for (let k = 0; k < 10; k++) { const a = k*Math.PI/5, q = k % 2 ? .8 : 1, R = 10+q*q*h*.36; feuillage(v, x+Math.cos(a)*R, h*.58+Math.sin(q*Math.PI/2)*h*.42+6, z+Math.sin(a)*R, k % 2 ? 27 : 23, 8, k); } feuillage(v, x, h*1.05, z, 40, 14); });
  for (let k = 0; k < 10; k++) for (const u of [.62, .82, 1]) { const a = k*Math.PI/5, R = 10+u*u*h*.36, X = x+Math.cos(a)*R, Z = z+Math.sin(a)*R, Y = h*.58+Math.sin(u*Math.PI/2)*h*.42; v.lumiere(k % 3 ? OR : FEU, () => v.tour(X, Y-30, Z, [[0,0],[4.6,5],[0,14]], 5, false)); } }

// un pont gothique en neuf tranches : tablier dallé, arcature ajourée, arcs brisés, pinacles et lanternes ; u(k) dit où en est chaque tranche
function pontGothique(v, a, L, u) {
  const w = L/3, H = 47; let lampes = [];
  for (let k = 0; k < 9; k++) {
    const t = Math.floor(k/3), j = k % 3, ax = a+t*w, x0 = ax+j*w/3, x1 = x0+w/3, P = brise(ax+13, -150, w-26, 20, 12).map(([x, y]) => [x, -150+(y+150)*.64]), T = P.slice(j*8, j*8+9);
    v.mobile({ pivot: [(x0+x1)/2, 0, 0], axe: [0,0,1], a: () => (1-u(k))*(k % 2 ? .9 : -.9), d: () => [0, -260*(1-u(k))**2, 0], e: () => Math.max(.001, u(k)) }, () => {
      v.couleur(BL, () => { v.boite(x0,-10,-52,w/3,10.4,104); for (const z of [-56, 48]) { v.boite(x0,-16,z,w/3,7,8); v.boite(x0,H,z+1,w/3,4,6); v.boite(x0,0,z+1,w/3,5,6); } });
      for (let i = 0; i < 2; i++) for (let q = 0; q < 4; q++) if ((i+q+k) % 2) v.couleur(RO2, () => v.face([[x0+i*w/6,.8,-46+q*23],[x0+(i+1)*w/6,.8,-46+q*23],[x0+(i+1)*w/6,.8,-23+q*23],[x0+i*w/6,.8,-23+q*23]]));
      const n = 4, l = w/3/n; for (const z of [-52, 52]) v.couleur(BL, () => { for (let i = 0; i < n; i++) { const X = x0+i*l; v.boite(X-1.4,5,z-1.6,2.8,H-5,3.2); petitArc(v, X+1, 5, l-2, 15, z, 1.1); anneau(v, X+l/2, H-7.5, z, 4.4, .9, 7); } });
      // la voûte : deux tympans et l'intrados, avec ses oculi
      v.couleur(BL, () => { for (let i = 0; i + 1 < T.length; i++) { const [p, q] = T[i], [r, s] = T[i+1]; for (const z of [-46, 46]) { v.face([[p,q,z],[r,s,z],[r,-10,z],[p,-10,z]], false); v.ligne([p,q,z],[r,s,z]); v.tige([p,q-1,z+Math.sign(z)*2],[r,s-1,z+Math.sign(z)*2],2.6,5); } v.face([[p,q,-46],[r,s,-46],[r,s,46],[p,q,46]], false); } });
      if (j !== 1) { const c = j ? x1-26 : x0+26; for (const z of [-48.5, 48.5]) { v.couleur(NOIRC, () => disque(v, c, -36, z, 11, 14)); v.couleur(BL, () => { anneau(v, c, -36, z, 11.5, 1.6, 14); for (let i = 0; i < 4; i++) anneau(v, c+Math.cos(i*Math.PI/2)*5, -36+Math.sin(i*Math.PI/2)*5, z, 4.4, .8, 7); }); } }
      // les piles : fût, niche, cul-de-lampe ; au-dessus, pinacles et lanternes
      if (j === 0) { const X = ax; v.couleur(BL, () => { v.boite(X-13,-168,-48,26,158,96); v.boite(X-17,-176,-52,34,9,104); v.boite(X-17,-60,-52,34,6,104); v.tour(X,-250,0,[[0,-30],[9,-20],[15,0],[11,6],[34,46],[40,58],[40,74]],8); }); v.repere([X,0,48],[1,0,0],[0,1,0],[0,0,1], () => { baie(v, -7, -150, 14, 46, .8, true, 1.3); v.couleur(BL, () => { v.face([[-13,-92,2.4],[13,-92,2.4],[0,-64,2.4]]); }); }); }
      if (j === 0 && t) for (const z of [-54, 54]) { v.couleur(BL, () => { v.boite(ax-8,-16,z-8,16,72,16); v.boite(ax-10,56,z-10,20,4,20); for (const [p, q] of [[-7,-7],[7,-7],[7,7],[-7,7]]) v.tige([ax+p,60,z+q],[ax+p,84,z+q],1.4,5); v.tour(ax,84,z,[[12,0],[12,3],[7,8],[2,34],[3.4,37],[0,46]],8); }); v.lumiere(FEU, () => v.tour(ax,61,z,[[0,0],[5,3],[6,10],[3,18],[0,22]],8,false));
        // gargouille : elle se penche au-dessus du vide
        const s = Math.sign(z); v.couleur(BOIS2, () => { v.tuyau([[ax,-24,z+s*4],[ax,-20,z+s*18],[ax,-13,z+s*30]],4.4,7); v.boule(ax,-11,z+s*34,5.6,8); v.tige([ax,-12,z+s*37],[ax,-15,z+s*44],2.4,6); for (const q of [-1, 1]) { v.face([[ax+q*3,-17,z+s*12],[ax+q*17,-4,z+s*6],[ax+q*9,-16,z+s*22]]); v.tige([ax+q*3,-7,z+s*33],[ax+q*5,-1,z+s*30],1.1,4); } }); }
    });
    if (j === 0 && t) lampes.push([ax, 74, 0, 175, k]);
  }
  // les deux bouts : un pilier d'entrée à lanterne ferme chaque rambarde, puis une balustrade longe le bord de l'île jusqu'à son pinacle d'angle
  for (const [x, k, c] of [[a-3, 0, -1], [a+L+3, 8, 1]]) for (const z of [-52, 52]) { const s = Math.sign(z);
    v.mobile({ pivot: [x,0,z], e: () => [1, Math.max(.001, u(k)), 1] }, () => {
      v.couleur(BL, () => { v.boite(x-13,-14,z-13,26,20,26); v.boite(x-10,6,z-10,20,54,20); v.boite(x-12.5,50,z-12.5,25,4,25); v.boite(x-13,60,z-13,26,5,26); for (const [p, q] of [[-9,-9],[9,-9],[9,9],[-9,9]]) { v.tige([x+p,65,z+q],[x+p,90,z+q],1.8,6); v.tour(x+p,92,z+q,[[2.6,0],[2.6,5],[0,16]],6,false); } v.tour(x,90,z,[[15,0],[15,3.5],[9,9],[3,40],[4.6,43],[0,56]],8); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) v.boule(x+Math.cos(i*Math.PI/2)*(8.4-j*1.5), 101+j*8, z+Math.sin(i*Math.PI/2)*(8.4-j*1.5), 1.2, 5); });
      v.lumiere(FEU, () => v.tour(x,66,z,[[0,0],[5.5,3],[6.5,11],[3.4,19],[0,23]],8,false));
      for (const [o, X] of [[[x,0,z+10],[1,0,0]], [[x,0,z-10],[-1,0,0]], [[x+10,0,z],[0,0,-1]], [[x-10,0,z],[0,0,1]]]) v.repere(o, X, [0,1,0], [-X[2],0,X[0]], () => v.couleur(BL, () => { petitArc(v, -6, 10, 12, 20, .5, .9); for (const q of [-6, 6]) v.tige([q,10,.5],[q,30,.5],.9,4); anneau(v, 0, 44.5, .5, 4, .8, 8); }));
      // l'aile de balustrade, posée sur l'île
      v.repere([x+c*2,0,z+s*11],[0,0,s],[0,1,0],[c,0,0], () => v.couleur(BL, () => { const l = 52, n = 3; v.boite(0,0,-5,l,6,10); v.boite(0,42,-4,l,5,8); for (let i = 0; i <= n; i++) v.boite(i*l/n-1.5,6,-1.6,3,36,3.2); for (let i = 0; i < n; i++) { petitArc(v, i*l/n+1.5, 6, l/n-3, 13, 0, 1.1); anneau(v, (i+.5)*l/n, 35.6, 0, 4.4, .9, 8); } }));
    }); }
  return lampes;
}

// le marcheur : une silhouette de voyageur, manteau, pèlerine, chapeau, plans roulés sur le dos ; seule sa lanterne est claire. E dit son pas, son allure, son cap
function pelerin(v, E) {
  const w = E.allure, ph = () => E.pas()*.042, sin = Math.sin, max = Math.max;
  v.mobile({ a: E.cap, d: () => [0, 1.6*w()*Math.abs(sin(ph())), 0], e: () => max(.001, E.entree()*1.14) }, () => {
    // les jambes plient au genou
    for (const s of [-1, 1]) v.mobile({ pivot: [s*4,51,0], axe: [1,0,0], a: () => s*w()*.54*sin(ph()) + s*.05*(1-w()) }, () => { v.couleur(SILH, () => membre(v, [s*4,51,0], [s*4.3,27,.6], 4.8, 3.3));
      v.mobile({ pivot: [s*4.3,27,.6], axe: [1,0,0], a: () => w()*.85*max(0, -s*Math.cos(ph())) }, () => v.couleur(SILH, () => { membre(v, [s*4.3,27,.6], [s*4.4,5,0], 3.3, 2.5); v.repere([s*4.4,2.5,-3],[1,0,.1*s],[0,0,1],[0,1,0], () => v.tour(0,0,0,[[2,0],[2.8,2.6],[2.6,7.4],[1.5,11],[0,11.8]],9,false)); })); });
    v.mobile({ pivot: [0,50,0], axe: [1,0,0], a: t => .08*w() + .012*sin(t*1.6) }, () => {
      v.couleur(SILH, () => { tournure(v, 0, [[8.6,31],[11,30.4],[10.8,34],[8.2,52],[6.4,63],[7.4,76],[7.6,84],[5,89],[2.8,92]]);
        // la pèlerine, courte sur les épaules
        tournure(v, 0, [[8.6,72.6],[11,71.6],[10.6,75],[9.2,82],[6.4,88],[3.4,91.4]], 1.24, .96); });
      // le pan de la cape vole derrière lui quand il marche
      v.mobile({ pivot: [0,87,-5], axe: [1,0,0], a: t => .05 + .42*w() + .02*sin(t*2.2) }, () => { v.couleur(SILH, () => v.face([[-8,87,-5.6],[8,87,-5.6],[10.6,58,-9.6],[-10.6,58,-9.6]], false)); v.mobile({ pivot: [0,58,-9.6], axe: [1,0,0], a: t => .22*w()*(1+sin(t*5)) }, () => v.couleur(SILH, () => { v.face([[-10.6,58,-9.6],[10.6,58,-9.6],[12,36,-10.6],[4,34,-10.8]], false); v.face([[-10.6,58,-9.6],[4,34,-10.8],[-4,36.5,-10.8],[-12,35,-10.6]], false); })); });
      // les plans roulés, en travers du dos
      v.couleur(SILH, () => { for (const [a, b] of [[[-9,58,-13],[11,101,-12]],[[-3,57,-14.4],[15.6,94,-13.4]]]) v.tige(a, b, 2.5, 10); });
      // le bras à la lanterne, l'autre qui balance
      v.couleur(SILH, () => { membre(v, [9.4,83,0], [14.4,68,4], 3.2, 2.5); membre(v, [14.4,68,4], [16.6,72.5,18], 2.4, 1.8); v.boule(17,73.4,20,2.2,8); });
      v.mobile({ pivot: [-9.4,83,0], axe: [1,0,0], a: t => .55*w()*sin(ph()) + .03*sin(t*1.2) }, () => v.couleur(SILH, () => { membre(v, [-9.4,83,0], [-13,66.5,-1.6], 3.2, 2.5); membre(v, [-13,66.5,-1.6], [-12.4,51,4.4], 2.4, 1.8); v.boule(-12.3,49.4,5.2,2.1,8); }));
      v.mobile({ pivot: [17,73,20], axe: [1,0,0], a: t => .13*sin(t*1.9) + w()*.2*sin(ph()) }, () => { const X = 17, Z = 20; v.couleur(SILH, () => { v.repere([X,67.6,Z],[0,0,1],[0,1,0],[1,0,0], () => anneau(v, 0, 0, 0, 4.8, .7, 12)); v.tour(X,55,Z,[[7,0],[5.8,3],[2.2,6.6],[1.4,8.6]],8); v.tour(X,36,Z,[[4.6,-2.2],[6.4,0],[6.4,2.4]],8); for (let k = 0; k < 6; k++) { const a = k*Math.PI/3; v.tige([X+Math.cos(a)*5.7,38,Z+sin(a)*5.7],[X+Math.cos(a)*5.7,55,Z+sin(a)*5.7],.5,4); } }); v.lumiere(FEU, () => v.tour(X,38.4,Z,[[3.4,0],[4.9,6],[3.4,12.6],[0,16]],8,false)); });
      v.mobile({ pivot: [0,93,0], axe: [.2,1,0], a: t => (1-.7*w())*(.3*sin(t*.5) + .08*sin(t*1.7)) }, () => { v.couleur(SILH, () => { v.tour(0,89,0,[[3.2,0],[2.7,4],[2.9,9]],10,false); v.repere([0,101,.8],[.88,0,0],[0,1.14,0],[0,0,1], () => v.boule(0,0,0,6.3,16)); v.boule(0,100.2,7,1.15,6); v.boule(0,102,-1.4,6.4,14); });
        const nu = E.nu || (() => 0); v.mobile({ pivot: [0,108,0], axe: [1,0,0], a: () => 1.25*nu(), d: () => [-6*nu(), -44*nu(), 20*nu()] }, () => v.mobile({ pivot: [0,106,-5], axe: [1,0,.3], a: () => -.14 }, () => v.couleur(SILH, () => { v.tour(0,104.6,0,[[6.6,0],[13.6,.3],[13.8,1.3],[7,2.2],[6.5,8.6],[5.2,11.6],[2,12.4],[0,12]],22,false); v.face([[6.4,107,-1],[10.6,115,-5],[12.6,125,-11],[8.4,117,-8]], false); }))); }); }); });
}
