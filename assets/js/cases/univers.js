// Page Contact : cinq îles gothiques en suspension, une par information. On les traverse en faisant défiler, derrière un petit marcheur à la lanterne.
(() => {
  const section = document.querySelector('.univers'), html = document.documentElement;
  if (!section || !GL || html.classList.contains('sans-3d') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // sinon : la liste, telle quelle
  const PAS = 1300, R = 330, CENTRES = [[0,0],[PAS,0],[PAS,PAS],[2*PAS,PAS],[2*PAS,2*PAS]], borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let p = -.35, but = -.35, entree = 0, cam = [0,0], pas = 0, cap = Math.PI/2, marche = 0, allure = 0;
  const v = new Volume([[-R,-290,-R],[R,345,R]], [.52,.62,.60]); v.bornes = [[-520,-460,-520],[520,470,520]]; v.force = .8;
  const groupes = [], leve = i => doux01((1 - Math.abs(p - i)) / .5) * (i ? 1 : entree);

  // ---------- les îles ----------
  function socle() {
    v.pose(0, 0, 0, () => { v.couleur(BL, () => v.tour(0,0,0,[[0,-450],[24,-424],[42,-386],[30,-372],[112,-296],[132,-270],[118,-258],[218,-158],[240,-134],[226,-122],[322,-42],[340,-24],[340,0],[0,0]],8)); }, Math.PI/8);
    for (let i = -5; i < 5; i++) for (let j = -5; j < 5; j++) { const x = i*60, z = j*60, h = q => Math.max(Math.abs(q), Math.abs(q+60)), a = h(x), b = h(z); if (a + b > 425) continue; v.couleur((i+j) & 1 ? RO2 : BL, () => v.face([[x,.8,z],[x+60,.8,z],[x+60,.8,z+60],[x,.8,z+60]])); }
    v.couleur(BL, () => v.tour(0,1,0,[[88,0],[0,.1]],24,false)); const cercle = (q, y = 1.6) => { for (let i = 0; i < 32; i++) v.ligne([Math.cos(i*Math.PI/16)*q,y,Math.sin(i*Math.PI/16)*q],[Math.cos((i+1)*Math.PI/16)*q,y,Math.sin((i+1)*Math.PI/16)*q]); }; for (const q of [88, 82, 26]) cercle(q);
    for (let i = 0; i < 8; i++) { const c = Math.cos(i*Math.PI/4), d = Math.sin(i*Math.PI/4); v.couleur(i % 2 ? RO2 : BOIS2, () => v.tour(c*54,1.5,d*54,[[19,0],[0,.1]],12)); }
    for (let i = 0; i < 8; i++) { const a = (i+.5)*Math.PI/4, X = Math.cos(a)*326, Z = Math.sin(a)*326; v.couleur(BL, () => { v.boite(X-9,0,Z-9,18,16,18); pinacle(v, X, 16, Z, 6, 52); }); }
  }
  function ile(i, fn) {
    const m0 = v.mobiles.length, l0 = v.lampes.length;
    v.mobile({ d: () => [CENTRES[i][0]-cam[0], 0, CENTRES[i][1]-cam[1]] }, () => { socle(); v.mobile({ e: () => [1, Math.max(.001, leve(i)), 1] }, () => fn(v)); });
    groupes.push({ i, mobiles: v.mobiles.slice(m0), lampes: v.lampes.splice(l0), C: CENTRES[i], k: () => leve(i) });
  }
  // un pont : ses tranches montent du vide et s'assemblent devant le marcheur ; des oiseaux posés s'envolent à son approche
  function pont(i) {
    const enX = CENTRES[i+1][0] > CENTRES[i][0], m0 = v.mobiles.length, a = R-24, L = PAS - 2*a, u = k => doux01((p - i - .05 - k*.04) / .19); let lampes;
    v.mobile({ d: () => [CENTRES[i][0]-cam[0], 0, CENTRES[i][1]-cam[1]] }, () => v.repere([0,0,0], enX ? [1,0,0] : [0,0,1], [0,1,0], enX ? [0,0,1] : [1,0,0], () => {
      lampes = pontGothique(v, a, L, u).map(([x, y, z, r, k]) => [...(enX ? [x,y,z] : [z,y,x]), r, () => u(k)]);
      [[.2,-1],[.27,-1],[.45,1],[.6,-1],[.66,1],[.86,1]].forEach(([q, c], n) => { const x = a+q*L, k = Math.min(8, Math.floor(q*9)), fuite = () => doux01((marche - i*PAS - x + 190) / 330); oiseau(v, { x, y: 57, z: c*52, k: .8, ph: n*.37, m: n % 3 ? BL : RO2, vol: () => Math.min(1, fuite()*9), a: () => c*(enX ? 1 : -1)*(.5 + n) * (1-fuite()) + 1.2*fuite(), d: () => { const f = fuite(); return [f*170, f*300 - (1-u(k))*260, c*f*(120+n*30)]; }, e: () => Math.max(.001, u(k) * Math.min(1, (1-fuite())*5)) }); });
    }));
    groupes.push({ i: i+.5, mobiles: v.mobiles.slice(m0), lampes, C: CENTRES[i], k: () => 1 });
  }
  const feuille = (x, y, z, w = 26, h = 34) => { v.couleur(BL, () => v.face([[x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y+3,z+h/2],[x-w/2,y+3,z+h/2]])); for (let l = -h/2+7; l < h/2-4; l += 6) v.ligne([x-w/2+4,y+1.9+l*3/h,z+l],[x+w/2-4,y+1.9+l*3/h,z+l]); };
  const VERS_X = -Math.PI/2;                                   // tourné vers +x (vers +z : 0)

  // 1. l'atelier de l'amateur : sa table, son chat, et le grand livre d'où s'élève une rose de lumière
  ile(0, () => {
    v.couleur(BORD, () => v.boite(-262,1,-138,196,1.4,276)); v.couleur(BL, () => v.boite(-252,2.4,-128,176,.4,256));
    table(v, -200, -110, 104, 220, 76); chaise(v, -226, 0, VERS_X); personnage(v, -226, 0, 0, VERS_X, { habit: ARD, geste: 'dessin', siege: 48, n: 12 });
    v.couleur(BL, () => v.boite(-176,76,-34,62,1,72)); v.couleur(NOIRC, () => v.repere([-145,77.4,2],[0,0,-1],[-1,0,0],[0,1,0], () => { anneau(v, 0, 0, 0, 20, .5, 20); for (let k = 0; k < 6; k++) v.tige([0,0,0],[Math.cos(k*Math.PI/3)*20,Math.sin(k*Math.PI/3)*20,0],.4,4); })); feuilles(v, -138, 76.5, 70, 3);
    v.couleur(NOIRC, () => { v.tour(-160,76,-72,[[11,0],[11,3],[2,6],[2,40]],12); v.tour(-120,76,-56,[[6,0],[7,5],[3,9],[3,12]],10); }); v.lumiere(FEU, () => v.tour(-160,112,-72,[[20,0],[9,18],[0,18]],14)); v.lampes.push([-150,114,-56,230]);
    v.couleur(BORD, () => v.boite(-190,76,72,40,9,30)); v.couleur(ARD, () => v.boite(-187,85,74,34,8,26)); chat(v, -170, 93, 88, 2.2);
    v.couleur(BOIS, () => v.tour(-96,0,170,[[15,0],[19,34],[20,36],[17,36]],10)); v.couleur(BL, () => { for (const [x, z] of [[-6,-4],[5,3],[0,7],[7,-6]]) v.tige([-96+x,4,170+z],[-96+x*2.4,72+x,170+z*2.4],3.4,8); });
    // le livre sur son lutrin, la rose qui tourne, les étincelles
    v.couleur(BOIS2, () => { v.boite(-96,0,-252,216,12,150); v.boite(-84,12,-242,192,34,130); for (let k = 0; k < 6; k++) v.repere([-84+k*32,0,-112],[1,0,0],[0,1,0],[0,0,1], () => petitArc(v, 4, 14, 24, 8, .8, 1.2)); v.boite(-92,46,-248,208,6,142); });
    livreOuvert(v, 12, 52, -177, 92, 122); v.lampes.push([12,120,-150,260]);
    v.mobile({ pivot: [12,196,-170], axe: [0,1,0], a: t => .55*Math.sin(t*.4), d: t => [0, 7*Math.sin(t*.8), 0] }, () => v.mobile({ pivot: [12,196,-170], axe: [0,0,1], a: t => t*.16 }, () => { v.couleur(BL, () => { anneau(v, 12, 196, -170, 60, 4.4, 30); anneau(v, 12, 196, -174, 60, 4.4, 30); }); rose(v, 12, 196, -171, 56, 12, 1.7); }));
    for (let k = 0; k < 12; k++) { const T = 5, q = t => ((t/T + k/12) % 1 + 1) % 1, b = k*2.4; v.mobile({ pivot: [12,62,-177], d: t => [Math.cos(b+q(t)*4)*(12+q(t)*46), q(t)*190, Math.sin(b+q(t)*4)*(12+q(t)*30)], e: t => Math.max(.001, Math.sin(q(t)*Math.PI)) }, () => v.lumiere(OR, () => v.tour(12,58,-177,[[0,0],[2.6,4],[0,8]],4,false))); }
    // la plume géante écrit toute seule
    v.mobile({ pivot: [66,66,-150], axe: [.4,0,1], a: t => -.35 + .06*Math.sin(t*3), d: t => { const q = (t*.35) % 1; return [q*42, 1.5*Math.abs(Math.sin(t*7)) , -22 + Math.floor((t*.35) % 5)*11]; } }, () => { v.couleur(NOIRC, () => v.tige([66,66,-150],[66,84,-150],1.6,6)); v.couleur(BL, () => { v.tige([66,84,-150],[66,166,-150],1.2,5); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) v.face([[66,90+k*10,-150],[66+s*(15-Math.abs(k-3)*1.6),101+k*10,-150],[66,101+k*10,-150]]); }); });
    ilot(v, -250, -210, 250, 62, 1, () => { buisson(v, 0, 0, 150); });
    oiseau(v, { ...ronde(300, .34, 0, 300), ph: .2 }); oiseau(v, { ...ronde(330, .34, .42, 275), ph: .6, k: .85 }); oiseau(v, { ...ronde(290, .34, .75, 318), ph: .9, k: .75 });
  });
  // 2. la basilique, d'après les planches de Morey, et la communauté de l'Oratoire
  ile(1, () => {
    v.pose(178, 0, -152, () => basilique(v), 0, 0, 1.32); v.lampes.push([228,50,-140,190], [-60,60,-50,150]);
    // la grille et les réverbères de la place
    v.couleur(NOIRC, () => { for (let x = -250; x < 120; x += 9) { if (x > -96 && x < -30) continue; v.tige([x,0,-46],[x,20,-46],.7,4); } v.boite(-250,15,-46.8,154,1.4,1.4); v.boite(-30,15,-46.8,150,1.4,1.4); });
    reverbere(v, 262, 96, 150); reverbere(v, -206, 92, 150); v.lampes.push([262,150,96,170], [-206,150,92,150]);
    personnage(v, 172, 0, 128, VERS_X*.4, { habit: NOIRC, robe: true, geste: 'parle', n: 9 }); personnage(v, 214, 0, 160, Math.PI*.75, { habit: NOIRC, robe: true, n: 15 }); personnage(v, 150, 0, 186, Math.PI, { habit: BL, robe: true, geste: 'partition', n: 22 });
    // un banc, un promeneur, des oiseaux sur le parvis
    v.pose(-150, 0, 176, () => v.couleur(BOIS, () => { for (const y of [24, 40, 50]) v.boite(-44, y, y > 24 ? -14 : -12, 88, y > 24 ? 6 : 4, y > 24 ? 3 : 26); for (const x of [-38, 34]) { v.boite(x,0,-12,4,24,4); v.boite(x,0,10,4,24,4); v.boite(x,24,-14,4,34,3); } }), Math.PI*.9); personnage(v, -164, 0, 176, Math.PI*.9, { habit: ARD, geste: 'partition', siege: 28, n: 31 });
    [[-70,130,.4],[-40,158,2.2],[-92,166,4],[56,182,1.3],[30,214,3]].forEach(([x, z, a], k) => oiseau(v, { x, y: 6, z, k: .5, ph: k*.3, m: k % 2 ? RO2 : BL, vol: () => 0, a: t => a + .5*Math.sin(t*.5+k), d: t => [0, 1.6*Math.max(0, Math.sin(t*2.4+k*2)), 0] }));
    for (let k = 0; k < 5; k++) oiseau(v, { x: 150, z: -150, ...ronde(110+k*9, .5, k*.55, 340+k*7, 10), ph: k*.21, k: .6 });
    ilot(v, 240, -210, -240, 66, 2, () => { v.couleur(BL, () => { for (const x of [-34, 30]) v.boite(x,0,-8,8,70,16); petitArc(v, -30, 0, 60, 70, 0, 4); v.face([[-42,100,8],[42,100,8],[0,160,8]]); v.face([[-42,100,-8],[42,100,-8],[0,160,-8]]); v.boite(-42,96,-9,84,5,18); pinacle(v, 0, 156, 0, 3, 26); for (const x of [-40, 40]) pinacle(v, x, 100, 0, 4, 44); }); cloche(v, 0, 92, 0, 1.05, 0); });
  });
  // 3. des pages du site qui deviennent, l'une après l'autre, une architecture
  ile(2, () => v.repere([-196,0,-250],[0,0,1],[0,1,0],[1,0,0], () => {
    const page = (x, y, w, h) => { v.couleur(BL, () => v.boite(x,y,0,w,h,10)); v.couleur(BORD, () => v.boite(x+5,y+h-20,10,w-10,15,1)); v.lumiere(FEU, () => { for (const k of [0,1,2]) v.boite(x+10+k*8,y+h-15,11,4,4,1); }); };
    const lignes = (x, y, w, n) => v.couleur(NOIRC, () => { for (let k = 0; k < n; k++) v.boite(x,y-k*9,10,w*(k === n-1 ? .6 : 1),2.6,1); });
    v.couleur(BL, () => v.boite(-14,0,-14,528,12,64));
    page(10,34,132,112); lignes(20,112,112,3); v.couleur(ARD, () => v.boite(20,44,10,50,38,1)); v.couleur(RO2, () => v.boite(78,44,10,54,38,1)); v.couleur(BOIS2, () => { v.boite(64,12,0,24,22,8); });
    page(170,12,140,170); vitrail(v, 206, 40, 68, 48, 5); lignes(182,30,116,2); v.couleur(BL, () => { v.face([[162,182,5],[318,182,5],[240,268,5]]); for (const x of [166, 314]) v.tour(x,12,6,[[9,0],[9,176],[12,182],[8,196],[0,236]],8); v.boite(237.5,262,3,5,26,4); v.boite(230,274,3,20,5,4); });
    v.repere([336,12,0],[1,0,0],[0,1,0],[0,0,1], () => { vitrail(v, 20, 26, 126, 150, 14); v.couleur(BL, () => { contour(v, 8, 0, 150, 174, 7, 12); contour(v, -4, 0, 174, 174, 4, 6); }); for (const x of [-6, 172]) v.couleur(BL, () => v.tour(x,0,12,[[13,0],[13,10],[9,16],[9,190],[14,200],[14,210],[9,226],[0,296]],8)); });
    v.lampes.push([...v.pt(420,120,60), 190], [...v.pt(240,80,60), 130]);
  }));
  { const g = groupes[groupes.length-1], m0 = v.mobiles.length; v.mobile({ d: () => [CENTRES[2][0]-cam[0], 0, CENTRES[2][1]-cam[1]] }, () => v.mobile({ e: () => [1, Math.max(.001, leve(2)), 1] }, () => { personnage(v, -70, 0, 130, Math.PI/2, { habit: NOIRC, geste: 'photo', n: 8 }); personnage(v, -96, 0, 176, Math.PI/2, { habit: ARD, n: 17 }); arbreVoute(v, 176, -178, 250); v.lampes.push([176,200,-178,190]);
    // les pierres d'un quatrième arc flottent, puis prennent leur place, puis s'envolent encore
    v.pose(52, 0, -84, () => { const P = brise(96, 0, 150, 96, 5), pose = t => cycle(t, 16, .22); for (const x of [90, 240]) v.couleur(BL, () => v.boite(x-4,0,184,20,14,32)); for (let k = 0; k < 5; k++) for (const x of [92, 238]) v.mobile({ pivot: [x+8,24+k*18,200], a: t => (1-pose(t-k*.3))*(k+1)*.5, d: t => { const f = 1-pose(t-k*.3); return [f*(x < 100 ? 12 : 26)*(k%2+.6), f*(30+k*16)+f*5*Math.sin(t+k), f*24*Math.sin(k*2)]; } }, () => v.couleur(k % 2 ? RO2 : BL, () => v.boite(x,14.5+k*18,188,16,17,24)));
      P.slice(0,-1).forEach(([x, y], k) => { const [X, Y] = P[k+1], g = Math.atan2(Y-y, X-x), l = Math.hypot(X-x, Y-y), cx = (x+X)/2+4, cy = (y+Y)/2+12; v.mobile({ pivot: [cx,cy,200], axe: [.3,1,.2], a: t => (1-pose(t-1.6-k*.18))*(1.2+k*.3), d: t => { const f = 1-pose(t-1.6-k*.18); return [f*(20+k*9), f*(22+(k%3)*16)+f*6*Math.sin(t*1.1+k), f*(-30+26*Math.cos(k*1.7))]; } }, () => v.repere([cx,cy,200],[Math.cos(g),Math.sin(g),0],[-Math.sin(g),Math.cos(g),0],[0,0,1], () => v.couleur(k % 2 ? BL : RO2, () => v.boite(-l/2,-8,-12,l-.8,16,24)))); }); });
    ilot(v, -250, -200, 250, 58, 3, () => { v.couleur(BL, () => { v.boite(-13,0,-13,26,14,26); v.tour(0,14,0,[[9,0],[7,6],[7,60],[12,66],[14,70]],8); for (const [a, b] of [[-9,-9],[9,-9],[9,9],[-9,9]]) v.tige([a,70,b],[a,104,b],1.7,5); v.tour(0,104,0,[[16,0],[16,4],[9,10],[2,48],[4,52],[0,62]],8); }); v.lumiere(FEU, () => v.tour(0,72,0,[[0,0],[6,4],[8,14],[4,24],[0,30]],8,false)); });
    for (let k = 0; k < 3; k++) oiseau(v, { ...ronde(330, -.3, k*.4, 280+k*16), ph: k*.3, k: .85 }); })); g.mobiles.push(...v.mobiles.slice(m0)); }
  // 4. la bibliothèque : un livre manque, des feuilles se sont envolées
  ile(3, () => {
    v.pose(-180, 0, -252, () => armoire(v, 0, 360, 290, 3));
    v.couleur(BOIS, () => { for (const k of [0, 32]) v.tige([96+k,0,-120],[96+k,262,-206],2.6,6); for (let i = 1; i < 8; i++) v.tige([96,i*32,-120-i*10.5],[128,i*32,-120-i*10.5],1.8,5); });
    v.pose(-180, 290, -226, () => v.couleur(BOIS2, () => { for (let k = 0; k < 3; k++) { v.face([[k*120+4,0,0],[k*120+116,0,0],[k*120+60,62,0]]); v.tige([k*120+4,0,2],[k*120+60,64,2],2.6,5); v.tige([k*120+116,0,2],[k*120+60,64,2],2.6,5); pinacle(v, k*120+60, 60, 0, 2.6, 22); } for (let k = 0; k < 4; k++) pinacle(v, k*120, 0, 0, 5, 74); })); v.pose(-180, 290, -226, () => { for (let k = 0; k < 3; k++) rose(v, k*120+60, 20, 1, 13, 8, .6); });
    for (let k = 0; k < 6; k++) livreAile(v, 0, 0, 0, { d: t => [Math.cos(t*.32+k*1.05)*(150+k%2*70), 210+k*17+16*Math.sin(t*.8+k*2), -40+Math.sin(t*.32+k*1.05)*(130+k%2*60)], a: t => -(t*.32+k*1.05) }, k*1.3, [BORD, ARD, BOIS, NOIRC][k%4]);
    chat(v, -166, 45, 104, 1.9);
    ilot(v, 240, -210, -240, 62, 4, () => { buisson(v, 0, 0, 165); oiseau(v, { x: 26, y: 4, z: 30, k: .6, vol: () => 0, a: t => 1+.4*Math.sin(t*.6), ph: .4 }); });
    v.mobile({ pivot: [-60,180,-214], d: t => [0, 3*Math.sin(t*.9), 58 + 6*Math.sin(t*.6)], axe: [1,0,0], a: t => .3 + .1*Math.sin(t*.7) }, () => { v.couleur(BORD, () => v.boite(-72,160,-226,14,40,28)); v.couleur(BL, () => v.boite(-70,161.5,-223,10,37,26)); });
    for (let k = 0; k < 9; k++) { const a = k*2.1, x = -40 + Math.cos(a)*(90+k*9), z = -60 + Math.sin(a)*(50+k*7); v.mobile({ pivot: [x,150,z], axe: [Math.cos(a),.3,Math.sin(a)], a: t => .3*Math.sin(t*.7 + a), d: t => [22*Math.sin(t*.33 + a), 60*Math.sin(t*.27 + k) + k*11 - 20, 22*Math.cos(t*.3 + a)] }, () => feuille(x, 150, z)); }
    personnage(v, 168, 0, -60, Math.PI*.9, { habit: ARD, geste: 'partition', robe: false, n: 6 }); personnage(v, -170, 0, -110, Math.PI, { habit: NOIRC, n: 19 });
    table(v, 90, 90, 130, 80, 76); v.couleur(NOIRC, () => v.tour(196,76,112,[[10,0],[10,3],[2,6],[2,34]],12)); v.lumiere(FEU, () => v.tour(196,108,112,[[17,0],[8,16],[0,16]],14)); v.lampes.push([190,108,120,190], [-20,150,-130,170]); feuilles(v, 140, 76.5, 128, 5); chaise(v, 152, 200, Math.PI);
    v.couleur(BL, () => { for (let k = 0; k < 4; k++) v.boite(-190+k*2,k*11,88-k,48,10,34); });
  });
  // 5. la boîte aux lettres : les lettres s'envolent
  ile(4, () => {
    v.pose(-150, 0, -40, () => { v.couleur(BL, () => { v.boite(-84,0,-70,168,12,140); v.boite(-72,12,-58,144,10,116); });
      v.couleur(BORD, () => { v.boite(-58,22,-44,116,170,88); v.boite(-64,186,-50,128,10,100); v.face([[-64,196,50],[64,196,50],[0,272,50]]); v.face([[-64,196,-50],[64,196,-50],[0,272,-50]]); for (const k of [-1, 1]) v.face([[k*64,196,-50],[k*64,196,50],[0,272,50],[0,272,-50]]); });
      v.couleur(BL, () => { for (const [x, z] of [[-60,46],[60,46],[60,-46],[-60,-46]]) v.tour(x,22,z,[[8,0],[8,176],[11,184],[7,196],[0,236]],8); v.boite(-34,136,44,68,20,5); v.boite(-38,48,44,76,66,3); v.tour(0,268,0,[[5,0],[5,10],[0,40]],6); });
      v.lumiere(FEU, () => v.boite(-27,142,49,54,8,1)); v.couleur(NOIRC, () => { v.ligne([-38,114,47.4],[0,76,47.4],[38,114,47.4]); }); v.couleur(ORANGE, () => v.repere([0,78,47],[1,0,0],[0,0,-1],[0,1,0], () => v.tour(0,0,0,[[9,0],[9,3],[0,3]],14)));
      v.repere([0,216,50],[1,0,0],[0,0,-1],[0,1,0], () => v.couleur(BL, () => { for (let k = 0; k < 6; k++) v.tour(Math.cos(k*Math.PI/3)*11,0,Math.sin(k*Math.PI/3)*11,[[6,0],[6,2],[0,2]],10); })); }, -Math.PI/2*.5);
    v.lampes.push([-96,140,14,240]);
    for (let k = 0; k < 7; k++) { const T = 15, q = t => ((t/T + k/7) % 1 + 1) % 1; v.mobile({ pivot: [-104,146,6], axe: [.4,1,.2], a: t => q(t)*5 + k, d: t => { const u = q(t), w = Math.sqrt(u); return [170*w + 80*Math.sin(u*6)*u, 190*u + 40*u*u, 60*w + 120*Math.cos(u*6)*u]; }, e: t => Math.max(.001, Math.min(1, q(t)*7, (1-q(t))*6)) }, () => { v.couleur(BL, () => v.boite(-124,146,-8,40,2,27)); v.ligne([-124,148.4,-8],[-104,148.4,8],[-84,148.4,-8]); v.couleur(BORD, () => v.boite(-107,148,5,6,1,6)); for (const s of [-1, 1]) v.mobile({ pivot: [-104+s*20,147,6], axe: [0,0,1], a: t => s*(.2+.75*Math.sin(t*8+k)) }, () => v.couleur(BL, () => { v.face([[-104+s*20,147,-4],[-104+s*42,147,-10],[-104+s*50,147,2],[-104+s*20,147,14]]); v.ligne([-104+s*30,147.4,-5],[-104+s*31,147.4,10]); })); }); }
    // un oiseau attend sur le toit, deux autres emportent le courrier
    for (let k = 0; k < 3; k++) oiseau(v, { ...ronde(300-k*24, .36, k*2.1, 270+k*26), ph: k*.35, porte: () => { v.couleur(BL, () => v.boite(-11,-11,8,22,14,1.2)); v.ligne([-11,3,9.4],[0,-5,9.4],[11,3,9.4]); } });
    [[60,-170,1],[96,-196,2.6],[34,-206,4.4],[-30,214,2]].forEach(([x, z, a], k) => oiseau(v, { x, y: 6, z, k: .55, ph: k*.3, m: k % 2 ? RO2 : BL, vol: () => 0, a: t => a+.5*Math.sin(t*.5+k), d: t => [0, 1.6*Math.max(0, Math.sin(t*2.2+k*2)), 0] }));
    ilot(v, -250, -210, 250, 62, 5, () => { v.couleur(BL, () => { v.tour(0,0,0,[[22,0],[22,6],[15,12],[13,96],[20,104],[20,110]],8); v.tour(0,140,0,[[20,0],[20,4],[10,14],[0,52]],8); for (let k = 0; k < 8; k++) { const a = k*Math.PI/4; v.tige([Math.cos(a)*15,110,Math.sin(a)*15],[Math.cos(a)*15,140,Math.sin(a)*15],1.3,5); } }); v.repere([0,0,14],[1,0,0],[0,1,0],[0,0,1], () => { baie(v, -5, 10, 10, 16, 1.4); baie(v, -4, 56, 8, 10, .6); }); v.lumiere(FEU, () => v.boule(0,125,0,9,12)); });
    buisson(v, 196, -110, 190);
    table(v, 120, 60, 90, 130, 76); chaise(v, 236, 126, Math.PI/2); personnage(v, 236, 0, 126, Math.PI/2, { habit: ARD, geste: 'dessin', siege: 48, n: 12 }); feuilles(v, 166, 76.5, 126, 3); v.couleur(NOIRC, () => v.tour(142,76,82,[[10,0],[10,3],[2,6],[2,34]],12)); v.lumiere(FEU, () => v.tour(142,108,82,[[17,0],[8,16],[0,16]],14)); v.lampes.push([148,110,92,180]);
  });
  for (let i = 0; i < 4; i++) pont(i);

  // ---------- le marcheur, sa lanterne, un peu de poussière dorée ----------
  { const m0 = v.mobiles.length, l0 = v.lampes.length;
    v.mobile({ a: () => cap, d: () => [0, 2.2*allure*Math.abs(Math.sin(pas*.042)), 0], e: () => Math.max(.001, entree*1.08) }, () => {
      for (const s of [-1, 1]) v.mobile({ pivot: [s*5,48,0], axe: [1,0,0], a: () => s*allure*.62*Math.sin(pas*.042) }, () => { v.couleur(NOIRC, () => { v.tige([s*5,50,0],[s*5,7,0],4,8); v.boite(s*5-4,1,-5,8,6,15); }); });
      v.couleur(BORD, () => v.tour(0,0,0,[[17,34],[18,37],[13,62],[11,84],[5,95]],12)); v.mobile({ pivot: [0,90,-6], axe: [1,0,0], a: t => .16 + .34*allure + .05*Math.sin(t*2.2) }, () => v.couleur(BORD, () => { v.face([[-11,90,-7],[11,90,-7],[19,30,-15],[-19,30,-15]]); v.ligne([-4,88,-7.4],[-7,31,-15.4]); v.ligne([4,88,-7.4],[7,31,-15.4]); }));
      v.couleur(BL, () => v.tour(0,90,0,[[8.5,0],[9,3],[6,7]],12)); v.couleur([.94,.76,.64], () => v.boule(0,103,0,8,14)); v.couleur(NOIRC, () => { v.tour(0,107,-.6,[[18,0],[17,2],[9,3],[8,12],[5,15],[0,15.6]],16); }); v.lumiere(OR, () => v.tour(0,110,-.6,[[9.2,0],[9,2.2]],14,false));
      v.couleur(BORD, () => { v.tige([10,86,1],[17,72,10],3.2,7); v.tige([17,72,10],[19,78,24],2.8,7); v.tige([-10,86,1],[-17,68,6],3.2,7); v.tige([-17,68,6],[-19,62,18],2.8,7); }); v.couleur(BOIS, () => v.tige([-19,2,20],[-19,112,18],1.5,6)); v.couleur(BOIS, () => anneau(v, -19, 117, 18, 5, 1.3, 9));
      v.mobile({ pivot: [19,78,24], axe: [1,0,0], a: t => .16*Math.sin(t*1.9) + allure*.2*Math.sin(pas*.042) }, () => { v.couleur(NOIRC, () => { v.tige([19,78,24],[19,68,24],.7,4); v.tour(19,60,24,[[7,0],[6,3],[2,8],[0,10]],6); v.tour(19,40,24,[[6.5,0],[6.5,2.4]],6); for (let k = 0; k < 6; k++) { const a = k*Math.PI/3; v.tige([19+Math.cos(a)*6,42,24+Math.sin(a)*6],[19+Math.cos(a)*6,60,24+Math.sin(a)*6],.6,4); } }); v.lumiere(FEU, () => v.tour(19,43,24,[[3.6,0],[4.6,6],[3,13],[0,17]],8,false)); }); });
    // un oiseau l'accompagne, des lanternes montent dans la nuit
    oiseau(v, { d: t => [150*Math.sin(t*.55), 205+18*Math.sin(t*1.3), 130*Math.cos(t*.55)], a: t => t*.55+Math.PI/2, ph: .1, k: .7 });
    for (let k = 0; k < 7; k++) { const T = 26, q = t => ((t/T + k/7) % 1 + 1) % 1, b = k*2.4, X = (k % 2 ? 1 : -1)*(335 + k*41 % 60), Z = -X*.9 + Math.sin(b*1.7)*120; v.mobile({ pivot: [X,0,Z], a: t => t*.2+k, d: t => [18*Math.sin(t*.3+k), -420+q(t)*900, 0], e: t => Math.max(.001, Math.min(1, q(t)*6, (1-q(t))*6)) }, () => { v.lumiere(k % 2 ? FEU : OR, () => v.tour(X,0,Z,[[7,0],[11,10],[11,22],[5,28]],8)); v.couleur(NOIRC, () => { v.tour(X,-2,Z,[[7.6,0],[7.6,2]],8); v.tour(X,28,Z,[[5.6,0],[0,8]],8); }); }); }
    poussieres(v, 0, 130, 0, 14, 330); v.lampes.push([14,60,14,190]); groupes.push({ i: null, mobiles: v.mobiles.slice(m0), lampes: v.lampes.splice(l0), C: null, k: () => entree }); }

  // ---------- défilement et affichage ----------
  section.classList.add('vivant');
  const toile = section.querySelector('canvas'), x2 = toile.getContext('2d'), textes = [...section.querySelectorAll('li')], points = [...section.querySelectorAll('.etapes i')];
  let vu = false, attente = false, avant = 0, qualite = 1, charge = 16, lentes = 0, perdu = false, souris = 0, lacet = 0;
  function lire() { const b = section.getBoundingClientRect(), q = borne(-b.top / (b.height - innerHeight)); but = -.35 + q*4.7; entree = Math.max(entree, doux01((innerHeight*.75 - b.top) / (innerHeight*.7))); }
  function image(now) {
    attente = false; if (perdu || !vu) return; const dt = Math.min(100, now - avant || 16); avant = now;
    charge += (dt - charge)*.08; if (charge > 40) { if (++lentes > 30) { lentes = 0; if (qualite > .5) { qualite *= .82; charge = 16; } else if (charge > 70) try { localStorage.setItem('3d-lente', Date.now()); } catch (e) {} } } else lentes = 0;   // 30 images par seconde suffisent (iPhone en économie d'énergie) ; on ne renonce qu'en dessous de 15
    lire(); p += (but - p) * (1 - Math.exp(-dt*.007)); lacet += (souris*.13 - lacet) * (1 - Math.exp(-dt*.004));
    const i = Math.floor(borne(p, 0, 3.999)), f = doux01((borne(p, 0, 4) - i - .28) / .5), A = CENTRES[i], B = CENTRES[i+1], c = [A[0]+(B[0]-A[0])*f, A[1]+(B[1]-A[1])*f]; { const dd = Math.hypot(c[0]-cam[0], c[1]-cam[1]); pas += dd; allure += (Math.min(1, dd/dt*4) - allure) * (1 - Math.exp(-dt*.01)); } cam = c; marche = (i+f)*PAS;
    const sens = B[0] > A[0] ? Math.PI/2 : 0, vise = p > 3.95 ? -Math.PI*.4 : sens; cap += (vise - cap) * (1 - Math.exp(-dt*.006));
    const la = groupes.filter(g => g.i === null || (g.i % 1 ? p > g.i - .45 && p < g.i + 1.15 : Math.abs(p - g.i) < 1.15)); v.mobiles = la.flatMap(g => g.mobiles);
    v.lampes = la.flatMap(g => { const k = g.k(), d = g.C ? [g.C[0]-cam[0], g.C[1]-cam[1]] : [0,0]; return k < .02 ? [] : g.lampes.map(l => [l[0]+d[0], l[1]*k, l[2]+d[1], l[3]*k, l[4]]); }).sort((a, b) => Math.hypot(a[0],a[2]) - Math.hypot(b[0],b[2])).slice(0, 8);
    const r = Math.min(devicePixelRatio || 1, 2)*qualite, w = Math.round(toile.clientWidth*r), h = Math.round(toile.clientHeight*r), t = now/1000, a = lacet + .1*Math.sin(t*.16), L = [.52,.62,.60];
    if (w && h) { GL.rendre(v, w, h, { lacet: lacet*.6 + .03*Math.sin(t*.24), t, soleil: unit([L[0]*Math.cos(a)+L[2]*Math.sin(a), L[1], L[2]*Math.cos(a)-L[0]*Math.sin(a)]) });
      if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; } x2.clearRect(0, 0, w, h); x2.drawImage(GL.toile, 0, GL.toile.height-h, w, h, 0, 0, w, h); }
    textes.forEach((e, n) => { const o = borne((.42 - Math.abs((n === 0 ? Math.max(p, 0) : n === 4 ? Math.min(p, 4) : p) - n)) / .12); e.style.opacity = o; e.style.translate = `0 ${(n - p)*46}px`; e.classList.toggle('la', o > .5); points[n]?.classList.toggle('la', o > .5); });
    demande();
  }
  function demande() { if (!attente) { attente = true; requestAnimationFrame(image); } }
  new IntersectionObserver(l => { vu = l[l.length-1].isIntersecting; if (vu) { avant = 0; demande(); } }).observe(section);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') souris = e.clientX/innerWidth*2 - 1; }, { passive: true });
  // au clavier : le lien d'une île amène à cette île
  section.addEventListener('focusin', e => { const n = textes.indexOf(e.target.closest('li')); if (n >= 0 && e.target.matches(':focus-visible')) scrollTo({ top: section.getBoundingClientRect().top + scrollY + (n + .35)/4.7*(section.offsetHeight - innerHeight) }); });
  GL.toile.addEventListener('webglcontextlost', () => { perdu = true; section.classList.remove('vivant'); textes.forEach(e => e.removeAttribute('style')); });
})();
