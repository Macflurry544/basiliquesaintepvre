// Easter egg de la page Architecture : sept îlots à visiter, un par chapitre (même moteur qu'univers.js). On les traverse en faisant défiler, derrière un petit marcheur à la lanterne.
(() => {
  const section = document.querySelector('.univers'), html = document.documentElement;
  if (!section || !GL || html.classList.contains('sans-3d') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // sinon : la liste, telle quelle
  const PAS = 1300, R = 330, N = 7, CENTRES = [...Array(N)].map((_, i) => [Math.ceil(i/2)*PAS, Math.floor(i/2)*PAS]), borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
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

  const ARG = [.78,.81,.87], C = Math.cos, D = Math.sin, TAU = 2*Math.PI;
  const faceZ = (x, z, fn) => v.repere([x,0,z],[1,0,0],[0,1,0],[0,0,1], fn), faceX = (x, z, fn) => v.repere([x,0,z],[0,0,-1],[0,1,0],[1,0,0], fn);
  const quatre = (x, y, z, r, e) => { for (let k = 0; k < 4; k++) anneau(v, x+C(k*TAU/4)*r*.5, y+D(k*TAU/4)*r*.5, z, r*.48, e, 14); anneau(v, x, y, z, r*1.08, e*1.2, 24); };
  const crochets = (x, y, z, r, h, n, m = BL, e = 1.6) => v.couleur(m, () => { for (let k = 0; k < 8; k++) for (let j = 0; j < n; j++) { const u = (j+.5)/n, q = r*(1-u)+.8; v.boule(x+C(k*TAU/8)*q, y+u*h, z+D(k*TAU/8)*q, e, 5); } });
  const statue = (x, y, z, h, m = BL) => v.couleur(m, () => { v.tour(x,y,z,[[h*.17,0],[h*.13,h*.35],[h*.16,h*.68],[h*.06,h*.8]],9,false); v.boule(x,y+h*.88,z,h*.085,8); });
  const croix2 = (x, y, z, h, m = OR) => v.lumiere(m, () => { v.tige([x,y,z],[x,y+h,z],h*.045,5); v.tige([x-h*.25,y+h*.66,z],[x+h*.25,y+h*.66,z],h*.045,5); v.tige([x,y+h*.66,z-h*.25],[x,y+h*.66,z+h*.25],h*.045,5); });
  const dore = fn => { v.couleur = function (m, f) { return m === OR ? this.lumiere(OR, f) : Volume.prototype.couleur.call(this, m, f); }; fn(); delete v.couleur; };
  const gable = (x, y, w, h, z, m = BL, r = 1.6) => gableCrochets(v, x, y, w, h, z, m, r);

  // I. le plan : les murs de l'église sortent du sol, le marcheur est à la croisée, sous la voûte
  ile(0, () => {
    planMorey(v); v.lampes.push([-90,60,0,190], [180,60,0,170]);
    v.couleur(RO2, () => { v.boite(-190,.2,-34,480,1,68); v.boite(-32,.2,-112,64,1,224); });
    // les piliers ondulent comme un jeu d'orgue
    PLAN.piliers.forEach(P => { const [x, z] = PLAN.p(...P); v.mobile({ e: t => [1, 1+.18*D(t*1.1-x*.022), 1] }, () => v.couleur(BL, () => { v.tour(x,0,z,[[8,0],[8,4],[4.4,8],[4.4,44],[8,50],[8,54]],8); for (let k = 0; k < 4; k++) v.tour(x+C(k*TAU/4)*4.6,6,z+D(k*TAU/4)*4.6,[[1.5,0],[1.5,40]],6,false); })); });
    v.couleur(BL, () => PLAN.choeur.forEach(P => { const [x, z] = PLAN.p(...P); v.tour(x,0,z,[[7,0],[7,4],[4,8],[4,44],[7,50],[7,54]],8); }));
    // la croisée : quatre piliers, une voûte de lumière
    for (const a of [-1, 1]) for (const b of [-1, 1]) v.couleur(BL, () => { v.tour(a*33,0,b*33,[[10,0],[10,6],[6,11],[6,126],[10,134],[10,140]],8); for (let k = 0; k < 4; k++) v.tour(a*33+C(k*TAU/4)*6,10,b*33+D(k*TAU/4)*6,[[2,0],[2.6,118]],6,false); });
    for (const [A, B] of [[[-33,-33],[33,33]],[[-33,33],[33,-33]]]) v.lumiere(OR, () => v.tuyau([...Array(13)].map((_, k) => { const u = k/12; return [A[0]+(B[0]-A[0])*u, 140+64*D(u*Math.PI)**.8, A[1]+(B[1]-A[1])*u]; }), 2.4, 6));
    v.couleur(BL, () => { for (const s of [-1, 1]) { petits(s); } }); v.lumiere(FEU, () => v.boule(0,206,0,8,10)); v.lampes.push([0,170,0,230]);
    function petits(s) { const P = brise(-33, 136, 66, 0, 7); for (let i = 0; i+1 < P.length; i++) { const f = y => 136+(y-136)*.72; v.tige([P[i][0],f(P[i][1]),s*33],[P[i+1][0],f(P[i+1][1]),s*33],2.6,6); v.tige([s*33,f(P[i][1]),P[i][0]],[s*33,f(P[i+1][1]),P[i+1][0]],2.6,6); } }
    // le compas géant trace le chevet
    v.mobile({ pivot: [-100,0,0], a: t => t*.35 }, () => { v.couleur(ORANGE, () => { v.tige([-100,20,0],[-58,190,0],3,7); v.tige([-16,4,0],[-58,190,0],3,7); v.boule(-58,192,0,8,10); v.tige([-58,196,0],[-58,216,0],2.4,6); v.tige([-83,88,0],[-34,88,0],1.6,5); }); v.couleur(NOIRC, () => { v.tige([-100,20,0],[-101,6,0],1.4,5); v.tige([-16,4,0],[-15,1,0],1.4,5); }); });
    personnage(v, 146, 0, -176, 0, { habit: ARD, geste: 'partition', robe: false, n: 6 }); personnage(v, 196, 0, -158, -.4, { habit: NOIRC, n: 9 });
    ilot(v, -250, -210, 250, 62, 1, () => buisson(v, 0, 0, 150));
    for (let k = 0; k < 3; k++) oiseau(v, { ...ronde(315, .32, k*.4, 280+k*18), ph: k*.3, k: .85 });
  });

  // II. le flanc de l'église : la rose du transept, les arcs-boutants ; les alérions dorés de la crête s'envolent
  ile(1, () => {
    v.couleur(BL, () => { v.boite(-210,0,-206,420,8,80); v.boite(-72,8,-200,144,226,46); for (const s of [-1, 1]) { v.boite(s > 0 ? 72 : -206,8,-200,134,176,24); v.boite(s > 0 ? 72 : -206,184,-178,134,3,4); v.boite(s > 0 ? 72 : -206,198,-178,134,3,4); for (let x = 0; x < 134; x += 8) v.boite((s > 0 ? 73 : -205)+x,187,-177,2,11,2); } });
    v.couleur(ARD, () => { for (const x of [-206, 72]) { v.face([[x,190,-184],[x+134,190,-184],[x+134,262,-214],[x,262,-214]]); } v.face([[-66,236,-156],[0,330,-156],[0,330,-220],[-66,236,-220]]); v.face([[66,236,-156],[0,330,-156],[0,330,-220],[66,236,-220]]); });
    faceZ(0, -154, () => { roseTransept(v, 0, 148, 1, 52); v.couleur(BL, () => { petitArc(v, -60, 86, 120, 58, 3, 3.6); v.face([[-66,236,1],[66,236,1],[0,332,1]]); v.boite(-76,230,-2,152,6,9); }); rose(v, 0, 268, 2, 17, 8, .9); gable(-72, 236, 144, 104, 4, BL, 3.4);
      baie(v, -22, 12, 44, 34, 1.4, true, 2.4); v.couleur(BL, () => { petitArc(v, -28, 10, 56, 36, 5, 2.6); petitArc(v, -34, 10, 68, 36, 8, 2.8); for (const x of [-36, 30]) v.boite(x,8,2,6,46,9); }); gable(-42, 50, 84, 74, 9, BL, 2.4); statue(0, 336, -4, 30); for (const x of [-72, 72]) { v.couleur(BL, () => { v.boite(x-10,8,-8,20,228,20); pinacle(v, x, 236, 2, 9, 92); }); } });
    for (const x0 of [-198, -140, 88, 146]) faceZ(x0, -176, () => { verriere(v, 6, 92, 38, 46, 1, 1.2); gable(-1, 172, 52, 72, 3, BL, 2.2); verriere(v, 8, 18, 34, 38, 1, 1.1); });
    // contreforts à trois retraites et leurs doubles arcs
    for (const x of [-204, -143, -88, 88, 143, 204]) v.couleur(BL, () => { v.boite(x-8,0,-122,16,58,36); v.boite(x-7,58,-120,14,42,28); v.boite(x-6,100,-118,12,30,20); pinacle(v, x, 130, -108, 7, 74); for (const [y0, y1] of [[122,166],[92,136]]) { const P = [0,.25,.5,.75,1].map(u => [x, y0+(y1-y0)*(u+.28*D(u*Math.PI)), -112-u*64]); v.tuyau(P, 4, 6); } v.tige([x,132,-112],[x,184,-176],3,6); });
    v.lampes.push([0,150,-90,280], [-150,110,-130,190], [150,110,-130,190]);
    // la crête : fleurons fixes et alérions d'or
    v.lumiere(OR, () => { for (const x0 of [-204, 76]) for (let k = 0; k < 10; k++) { v.tige([x0+k*14,262,-214],[x0+k*14,276,-214],1.2,5); v.boule(x0+k*14,277,-214,2.6,6); } });
    dore(() => { for (let k = 0; k < 7; k++) { const T = 15, q = t => ((t/T+k/7) % 1+1) % 1, b = k*2.3, x = (k % 2 ? 1 : -1)*(90+k*15); oiseau(v, { x, y: 280, z: -214, k: .75, ph: k*.29, m: OR, vol: t => borne(q(t)*8-1), a: t => q(t)*5+b, d: t => { const u = borne((q(t)-.12)/.88), f = u*u*(3-2*u); return [170*D(f*5+b)-170*D(b), 60*f*(1-f)*2.4, 190*(1-C(f*TAU))*.7]; }, e: t => Math.max(.001, Math.min(1, q(t)*14, (1-q(t))*14)) }); } });
    personnage(v, 96, 0, 150, Math.PI, { habit: BORD, geste: 'photo', n: 8 }); personnage(v, 176, 0, 136, Math.PI*1.1, { habit: ARD, n: 17 }); chat(v, -150, 0, 130, 2.4); reverbere(v, 236, 70, 140); v.lampes.push([236,140,70,150]);
    ilot(v, 240, -210, -240, 62, 2, () => v.couleur(NOIRC, () => { v.tour(0,0,0,[[26,0],[26,6],[18,12],[18,60],[24,66],[13,76],[0,190]],8); for (let k = 0; k < 8; k++) { v.tour(C(k*TAU/8)*21,60,D(k*TAU/8)*21,[[3,0],[3,14],[0,40]],6,false); } }));
  });

  // III. la tour : la façade de Morey, à ses vraies proportions, de son perron à la croix d'or
  ile(2, () => {
    const X = -118, Z = 0;
    v.pose(-96, 19, 0, () => facadeMorey(v, .326, 70), -Math.PI/2);
    v.lampes.push([-30,70,60,200], [-50,180,50,190], [-70,320,50,190]);
    // des nuages passent autour de la flèche, des oiseaux montent en spirale
    for (let k = 0; k < 4; k++) { const b = k*TAU/4, w = .12; v.mobile({ d: t => [X+C(t*w+b)*(118+k*8), 318+k*24+5*D(t*.5+k), Z+D(t*w+b)*(118+k*8)] }, () => v.couleur(BL, () => { for (const [x, y, z, r] of [[0,0,0,13],[14,-2,3,10],[-14,-3,2,10],[25,-5,0,6],[-25,-5,1,6],[4,7,0,9]]) v.boule(x, y, z, r, 9); })); }
    for (let k = 0; k < 6; k++) { const b = k*TAU/6; oiseau(v, { d: t => { const u = ((t*.035+k/6) % 1+1) % 1; return [X+C(b+u*11)*(88-u*30), 90+u*330, Z+D(b+u*11)*(88-u*30)]; }, a: t => -(b+(((t*.035+k/6) % 1+1) % 1)*11), e: t => { const u = ((t*.035+k/6) % 1+1) % 1; return Math.max(.001, Math.min(1, u*10, (1-u)*10)); }, ph: k*.23, k: .6 }); }
    // la mire, graduée du sol à la croix
    v.couleur(NOIRC, () => { v.tige([-150,0,178],[-150,400,178],1.6,6); for (let k = 0; k <= 8; k++) v.tige([-150,k*50,178],[-150+(k % 2 ? 10 : 18),k*50,178],1.2,5); }); v.lumiere(OR, () => v.boule(-150,402,178,5,8));
    personnage(v, 120, 0, 120, -Math.PI*.75, { habit: ARD, n: 5 }); personnage(v, 150, 0, 96, -Math.PI*.7, { habit: NOIRC, geste: 'dessin', n: 12 }); personnage(v, -40, 0, 190, -Math.PI*.6, { habit: BORD, geste: 'photo', n: 8 });
    buisson(v, 190, -170, 130); buisson(v, 128, -206, 96);
    ilot(v, -250, -230, 250, 60, 3, () => { v.couleur(BL, () => { for (const x of [-34, 26]) v.boite(x,0,-8,8,70,16); petitArc(v, -30, 0, 60, 60, 0, 4); v.face([[-42,96,8],[42,96,8],[0,150,8]]); v.boite(-42,92,-9,84,5,18); }); cloche(v, 0, 90, 0, 1, 0); });
  });

  // IV. le chantier : une croisée d'ogives se monte pierre à pierre, la roue de levage tourne
  ile(3, () => {
    const xs = [-92, 92], zs = [-232, -92], y0 = 138, pose = t => cycle(t, 18, .2);
    v.couleur(BL, () => { for (const x of xs) for (const z of zs) { v.boite(x-17,0,z-17,34,12,34); v.tour(x,12,z,[[15,0],[15,5],[10,11],[10,y0-34],[15,y0-28],[17,y0-14],[17,y0-12]],8); for (let k = 0; k < 4; k++) v.tour(x+C(k*TAU/4)*10,16,z+D(k*TAU/4)*10,[[3,0],[3,y0-46]],6,false); } });
    const arc = (A, B, h, r) => v.couleur(BL, () => v.tuyau([...Array(11)].map((_, k) => { const u = k/10, w = 1-Math.abs(2*u-1); return [A[0]+(B[0]-A[0])*u, y0+h*Math.sqrt(1-(1-w)**1.7), A[1]+(B[1]-A[1])*u]; }), r, 6));
    for (const z of zs) arc([-92,z],[92,z],88,4); for (const x of xs) arc([x,-232],[x,-92],80,4);
    for (const [A, B] of [[[-92,-232],[92,-92]],[[-92,-92],[92,-232]]]) { const P = u => [A[0]+(B[0]-A[0])*u, y0+100*Math.sqrt(1-(1-(1-Math.abs(2*u-1)))**1.8), A[1]+(B[1]-A[1])*u], n = 12;
      for (let k = 0; k < n; k++) { if (k === 5 || k === 6) continue; const p0 = P(k/n), p1 = P((k+1)/n), c = p0.map((q, i) => (q+p1[i])/2), m = Math.min(k, n-1-k), f = t => 1-pose(t-m*.35), s = k < n/2 ? -1 : 1, b = k*2.1+A[1]; v.mobile({ pivot: c, axe: [.4,1,.3], a: t => f(t)*(1.5+k*.3), d: t => [f(t)*24*C(b), f(t)*(34+m*9)+f(t)*6*D(t+b), f(t)*26*D(b)] }, () => v.couleur(k % 2 ? RO2 : BL, () => v.tige(p0.map((q, i) => q+(c[i]-q)*.04), p1.map((q, i) => q+(c[i]-q)*.04), 7, 4))); } }
    // la clef de voûte descend, toute en lumière
    v.mobile({ pivot: [0,238,-162], a: t => t*.5, d: t => [0, (1-pose(t-2.6))*70+3*D(t), 0] }, () => { v.lumiere(OR, () => v.tour(0,226,-162,[[0,0],[13,5],[17,12],[17,20],[12,26],[0,26]],8)); v.couleur(BL, () => anneau(v, 0, 0, 0, .01, .01, 3)); }); v.lampes.push([0,215,-150,270], [120,90,-20,190]);
    // la grue : une grande roue de bois, un bloc qui monte
    v.pose(196, 0, -70, () => { v.couleur(BOIS, () => { for (const z of [-20, 20]) { v.tige([-34,0,z],[0,58,z],4,6); v.tige([34,0,z],[0,58,z],4,6); } v.tige([0,0,-34],[0,216,-34],6,8); v.tige([0,150,-34],[0,206,44],4,6); v.tige([0,214,-40],[0,214,70],4.4,6); });
      v.mobile({ pivot: [0,58,0], axe: [0,0,1], a: t => 1.2*D(t*.4) }, () => v.couleur(BOIS2, () => { for (const z of [-13, 13]) { anneau(v, 0, 58, z, 46, 3, 20); for (let k = 0; k < 4; k++) v.tige([C(k*TAU/8)*46,58+D(k*TAU/8)*46,z],[-C(k*TAU/8)*46,58-D(k*TAU/8)*46,z],2,5); } for (let k = 0; k < 20; k++) v.tige([C(k*TAU/20)*46,58+D(k*TAU/20)*46,-13],[C(k*TAU/20)*46,58+D(k*TAU/20)*46,13],1.8,5); }));
      const h = t => 100+58*D(t*.4); v.mobile({ pivot: [0,212,66], e: t => [1, h(t)/100, 1] }, () => v.couleur(NOIRC, () => v.tige([0,212,66],[0,112,66],1.1,5))); v.mobile({ d: t => [0, 100-h(t), 0] }, () => { v.couleur(BL, () => v.boite(-17,84,52,34,22,28)); v.couleur(NOIRC, () => { v.tige([-15,106,66],[0,113,66],1,4); v.tige([15,106,66],[0,113,66],1,4); }); }); });
    // les deux pierres, les tailleurs, une statue
    v.couleur(BL, () => { for (const [x, y, z] of [[90,0,112],[132,0,112],[90,0,150],[132,0,150],[100,22,120],[136,22,140],[112,44,130]]) v.boite(x,y,z,38,21,34); }); v.couleur(RO2, () => { for (const [x, y, z] of [[-236,0,64],[-236,0,98],[-196,0,64],[-226,20,76]]) v.boite(x,y,z,38,19,32); });
    v.couleur(BOIS, () => { for (const [x, z] of [[-150,150],[-108,150],[-150,180],[-108,180]]) v.boite(x,0,z,5,42,5); v.boite(-156,42,144,58,5,46); }); v.couleur(BL, () => { v.boite(-146,47,152,38,24,30); }); personnage(v, -166, 0, 168, -Math.PI/2, { habit: BORD, geste: 'dessin', n: 12 });
    v.couleur(BL, () => { v.boite(-116,0,66,34,30,34); v.boite(-120,30,62,42,5,42); }); statue(-99, 35, 83, 84); personnage(v, -146, 0, 96, -Math.PI*.4, { habit: ARD, n: 4 }); personnage(v, 178, 0, 178, Math.PI*.9, { habit: NOIRC, geste: 'partition', robe: false, n: 6 });
    for (let k = 0; k < 9; k++) { const q = t => ((t*.5+k/9) % 1+1) % 1; v.mobile({ d: t => [-104+q(t)*30*C(k*2), 74+q(t)*(18-q(t)*60), 164+q(t)*26*D(k*2)], e: t => Math.max(.001, 1-q(t)) }, () => v.couleur(BL, () => v.boite(-1.6,-1.6,-1.6,3.2,3.2,3.2))); }
    ilot(v, 240, -210, -240, 60, 4, () => { arbreVoute(v, 0, 0, 120); });
    for (let k = 0; k < 3; k++) oiseau(v, { ...ronde(300, -.3, k*.5, 300+k*14), ph: k*.3, k: .8 });
  });

  // V. l'atelier des frères Klem : le maître-autel, les stalles, la chaire ; des cierges allumés
  ile(4, () => {
    v.pose(-206, 0, 0, () => { autelKlem(v); for (const x of [-46, -36, 36, 46]) bougie(v, x, 60, 20, 18, .4); }, VERS_X);
    v.lampes.push([-110,150,0,280], [-110,60,130,170], [-110,60,-130,170]);
    for (const s of [-1, 1]) v.repere([-232,0,s > 0 ? 198 : -86],[0,0,-1],[0,1,0],[1,0,0], () => stallesMorey(v, 3));
    // la chaire et sa flèche
    v.pose(146, 0, -152, () => chaireMorey(v)); v.lampes.push([130,170,-110,190]);
    // un établi, une flèche en cours
    table(v, 84, 104, 110, 64, 62, BOIS2, false); v.couleur(BOIS, () => { v.tour(120,62,136,[[14,0],[14,6],[9,10],[9,28],[12,31],[0,84]],8); v.boite(156,62,118,28,6,30); v.tige([92,64,116],[92,82,116],1.4,5); }); personnage(v, 138, 0, 188, Math.PI, { habit: ARD, geste: 'dessin', n: 12 }); personnage(v, -30, 0, 176, Math.PI*.6, { habit: BORD, n: 4 }); chat(v, 196, 0, 150, 2.6);
    for (const z of [-104, 104]) v.pose(-104, 0, z, () => candelabreJacquot(v, .2, .4));
    ilot(v, -250, -215, 250, 60, 5, () => candelabreJacquot(v, .24, 0));
  });

  // VI. les mêmes formes, du plus grand au plus petit : des gâbles emboîtés, en pierre, en bois, en argent, en or
  ile(5, () => {
    const porte = (z, w, h, m, r, feu) => { const g = feu ? 'lumiere' : 'couleur'; v.repere([0,0,z],[1,0,0],[0,1,0],[0,0,1], () => { v[g](m, () => { const P = brise(-w/2, 0, w, h, 8).map(q => [...q, 0]); for (let i = 0; i+1 < P.length; i++) v.tige(P[i], P[i+1], r, 6); for (const s of [-1, 1]) { v.boite(s*w/2-r*1.6,0,-r*1.6,r*3.2,h,r*3.2); v.tige([s*(w/2+r*3),h*.86,0],[0,h+w*1.32,0],r*.9,6); for (let k = 1; k < 7; k++) v.boule(s*(w/2+r*3)*(1-k/7), h*.86+(h*.14+w*1.32)*k/7, 0, r*1.05, 6); } anneau(v, 0, h+w*1.0, 0, w*.085, r*.5, 12); }); v.couleur(feu ? BL : m, () => { for (const s of [-1, 1]) pinacle(v, s*(w/2+r*3), 0, 0, r*2, h*1.02+w*.62); }); }); };
    v.couleur(BL, () => { v.boite(-150,0,-262,300,8,176); v.boite(-128,8,-250,256,7,152); });
    [[-236,190,120,BL,5],[-200,144,92,BOIS,4],[-164,104,68,ARG,3.2],[-130,70,46,OR,2.4,true]].forEach(([z, w, h, m, r, feu], k) => v.mobile({ d: t => [0, 15+3*D(t*.8-k*.8)+3, 0] }, () => porte(z, w, h, m, r, feu))); v.lampes.push([0,90,-110,230], [0,190,-190,220]);
    // la même flèche, de pierre, de bois, d'argent
    [[-226,-100,1,BL],[-186,-60+0,.66,BOIS],[222,-110,1,BL],[186,-66,.66,ARG]].forEach(([x, z, k, m]) => v.pose(x, 0, z, () => { v.couleur(m, () => { v.boite(-20,0,-20,40,10,40); v.boite(-15,10,-15,30,70,30); v.boite(-18,78,-18,36,5,36); for (const a of [-15, 15]) for (const b of [-15, 15]) pinacle(v, a, 83, b, 3.4, 42); v.tour(0,83,0,[[13,0],[13,22],[15,25],[0,128]],8); }); crochets(0, 108, 0, 14, 98, 7, m, 1.7); const f = () => baie(v, -7, 24, 14, 26, .8, true, 1.4); faceZ(0, 15, f); faceX(15, 0, f); }, 0, 0, k));
    // les quatre-feuilles tournent dans l'air
    [[-120,300,-150,24,OR,1],[-52,322,-200,16,BL],[-214,300,-60,20,BOIS],[236,300,-40,24,ARG],[214,246,-20,15,OR,1],[-176,262,-90,15,BL]].forEach(([x, y, z, r, m, feu], k) => v.mobile({ pivot: [x,y,z], axe: [0,1,0], a: t => t*(.4+k*.05)+k, d: t => [0, 8*D(t*.6+k*1.3), 0] }, () => v[feu ? 'lumiere' : 'couleur'](m, () => quatre(x, y, z, r, r*.09))));
    // les pinacles, du plus petit au plus grand ; l'architecte et ses gabarits
    for (let k = 0; k < 5; k++) v.couleur([OR, ARG, BOIS, BL, BL][k], () => { const x = 76+k*34, h = 34+k*17; v.boite(x-8-k,0,150-k*8,16+2*k,10,16+2*k); pinacle(v, x, 10, 158-k*7, 4+k, h); });
    table(v, -210, 96, 110, 66, 72); v.couleur(BL, () => v.boite(-196,72.4,104,82,1,50)); v.couleur(NOIRC, () => v.repere([-155,74,130],[1,0,0],[0,0,-1],[0,1,0], () => { quatre(-20, 0, 0, 13, .5); v.tige([8,-16,0],[22,18,0],.6,4); v.tige([36,-16,0],[22,18,0],.6,4); })); personnage(v, -150, 0, 184, Math.PI, { habit: BORD, geste: 'dessin', n: 12 }); personnage(v, -100, 0, 176, Math.PI*.8, { habit: ARD, n: 5 });
    ilot(v, 240, -210, -240, 60, 6, () => v.mobile({ pivot: [0,64,0], a: t => t*.4 }, () => { rose(v, 0, 64, 0, 40, 10, 1.4); v.couleur(BL, () => anneau(v, 0, 64, 0, 44, 4, 24)); }));
    for (let k = 0; k < 3; k++) oiseau(v, { ...ronde(310, .3, k*.45, 270+k*14), ph: k*.3, k: .8 });
  });

  // VII. l'ostensoir, tour d'argent. Objet sacré : rien ne vole ni ne bouge autour de lui ; des cierges, des fidèles à genoux, le marcheur se découvre
  ile(6, () => {
    const X = -150, Z = -30, vers = (x, z) => Math.atan2(X-x, Z-z);
    v.couleur(BL, () => { v.tour(X,0,Z,[[104,0],[104,8],[92,8],[92,16],[80,16],[80,24]],8); });
    v.pose(X, 24, Z, () => ostensoirDaubree(v), -Math.PI*.25);
    v.lampes.push([X+60,205,Z+60,210], [X+50,90,Z+90,200], [130,60,110,190]);
    // les deux candélabres de Jacquot, les fidèles en demi-cercle
    for (const [x, z] of [[-66,-128],[-240,62]]) v.pose(x, 0, z, () => candelabreJacquot(v, .24, 90));
    const genoux = (x, z, m) => v.pose(x, 0, z, () => { v.couleur(m, () => { v.repere([0,9,4],[1,0,0],[0,0,-1],[0,1,0], () => v.tour(0,0,0,[[0,-6],[10,0],[11,14],[8,34],[0,40]],12,false)); v.tour(0,4,2,[[11,0],[11,12],[8.5,28],[10,46],[8,53],[3.4,58]],14,false); for (const k of [-1, 1]) { v.tige([k*9,54,2],[k*9,40,9],2.8,7); v.tige([k*9,40,9],[k*1.4,48,16],2.4,7); } }); v.couleur([.94,.76,.64], () => { v.tige([0,47,16],[0,54,18],2,6); v.boule(0,68,4,7.4,14); }); v.couleur(NOIRC, () => v.boule(0,69.6,2.4,7.6,14)); }, vers(x, z));
    [[-120,170,BORD],[-60,176,ARD],[0,166,NOIRC],[58,140,BORD],[104,100,ARD],[-30,222,NOIRC],[44,206,ARD],[112,164,BORD]].forEach(([x, z, m]) => genoux(x, z, m));
    // à l'écart, sur une table, les bijoux donnés par les paroissiennes
    table(v, 168, -76, 62, 84, 62); v.couleur(BOIS, () => { v.boite(182,62,-58,34,15,48); v.boite(182,77,-58,4,24,48); }); v.lumiere(OR, () => { for (let k = 0; k < 9; k++) v.boule(191+k*7 % 21, 78, -52+k*13 % 38, 2.6, 6); }); personnage(v, 214, 0, 40, Math.PI, { habit: BORD, robe: true, n: 15 });
    ilot(v, 240, -190, -240, 74, 7, () => v.pose(0, 0, 0, () => chasse(v), -Math.PI/4)); v.lampes.push([230,-100,-200,150]);
  });
  for (let i = 0; i < N-1; i++) pont(i);

  // ---------- le marcheur, sa lanterne, un peu de poussière dorée ----------
  { const m0 = v.mobiles.length, l0 = v.lampes.length;
    v.mobile({ a: () => cap, d: () => [0, 2.2*allure*Math.abs(Math.sin(pas*.042)), 0], e: () => Math.max(.001, entree*1.08) }, () => {
      for (const s of [-1, 1]) v.mobile({ pivot: [s*5,48,0], axe: [1,0,0], a: () => s*allure*.62*Math.sin(pas*.042) }, () => { v.couleur(NOIRC, () => { v.tige([s*5,50,0],[s*5,7,0],4,8); v.boite(s*5-4,1,-5,8,6,15); }); });
      v.couleur(BORD, () => v.tour(0,0,0,[[17,34],[18,37],[13,62],[11,84],[5,95]],12)); v.mobile({ pivot: [0,90,-6], axe: [1,0,0], a: t => .16 + .34*allure + .05*Math.sin(t*2.2) }, () => v.couleur(BORD, () => { v.face([[-11,90,-7],[11,90,-7],[19,30,-15],[-19,30,-15]]); v.ligne([-4,88,-7.4],[-7,31,-15.4]); v.ligne([4,88,-7.4],[7,31,-15.4]); }));
      v.couleur(BL, () => v.tour(0,90,0,[[8.5,0],[9,3],[6,7]],12)); v.couleur([.94,.76,.64], () => v.boule(0,103,0,8,14)); v.couleur(NOIRC, () => v.tour(0,103,-1.4,[[8.2,0],[8,4],[5,8],[0,9]],12)); { const nu = () => doux01((p - (N-1.45)) / .3); v.mobile({ pivot: [0,110,0], axe: [1,0,0], a: () => 1.25*nu(), d: () => [-8*nu(), -40*nu(), 22*nu()] }, () => { v.couleur(NOIRC, () => { v.tour(0,107,-.6,[[18,0],[17,2],[9,3],[8,12],[5,15],[0,15.6]],16); }); v.lumiere(OR, () => v.tour(0,110,-.6,[[9.2,0],[9,2.2]],14,false)); }); }
      v.couleur(BORD, () => { v.tige([10,86,1],[17,72,10],3.2,7); v.tige([17,72,10],[19,78,24],2.8,7); v.tige([-10,86,1],[-17,68,6],3.2,7); v.tige([-17,68,6],[-19,62,18],2.8,7); }); v.couleur(BOIS, () => v.tige([-19,2,20],[-19,112,18],1.5,6)); v.couleur(BOIS, () => anneau(v, -19, 117, 18, 5, 1.3, 9));
      v.mobile({ pivot: [19,78,24], axe: [1,0,0], a: t => .16*Math.sin(t*1.9) + allure*.2*Math.sin(pas*.042) }, () => { v.couleur(NOIRC, () => { v.tige([19,78,24],[19,68,24],.7,4); v.tour(19,60,24,[[7,0],[6,3],[2,8],[0,10]],6); v.tour(19,40,24,[[6.5,0],[6.5,2.4]],6); for (let k = 0; k < 6; k++) { const a = k*Math.PI/3; v.tige([19+Math.cos(a)*6,42,24+Math.sin(a)*6],[19+Math.cos(a)*6,60,24+Math.sin(a)*6],.6,4); } }); v.lumiere(FEU, () => v.tour(19,43,24,[[3.6,0],[4.6,6],[3,13],[0,17]],8,false)); }); });
    // un oiseau l'accompagne, des lanternes montent dans la nuit
    oiseau(v, { d: t => [150*Math.sin(t*.55), 205+18*Math.sin(t*1.3), 130*Math.cos(t*.55)], a: t => t*.55+Math.PI/2, ph: .1, k: .7, e: () => Math.max(.001, 1-doux01((p - (N-1.7)) / .3)) });
    for (let k = 0; k < 7; k++) { const T = 26, q = t => ((t/T + k/7) % 1 + 1) % 1, b = k*2.4, X = (k % 2 ? 1 : -1)*(335 + k*41 % 60), Z = -X*.9 + Math.sin(b*1.7)*120; v.mobile({ pivot: [X,0,Z], a: t => t*.2+k, d: t => [18*Math.sin(t*.3+k), -420+q(t)*900, 0], e: t => Math.max(.001, Math.min(1, q(t)*6, (1-q(t))*6)) }, () => { v.lumiere(k % 2 ? FEU : OR, () => v.tour(X,0,Z,[[7,0],[11,10],[11,22],[5,28]],8)); v.couleur(NOIRC, () => { v.tour(X,-2,Z,[[7.6,0],[7.6,2]],8); v.tour(X,28,Z,[[5.6,0],[0,8]],8); }); }); }
    poussieres(v, 0, 130, 0, 14, 330); v.lampes.push([14,60,14,190]); groupes.push({ i: null, mobiles: v.mobiles.slice(m0), lampes: v.lampes.splice(l0), C: null, k: () => entree }); }

  // ---------- défilement et affichage ----------
  section.classList.add('vivant');
  const toile = section.querySelector('canvas'), x2 = toile.getContext('2d'), textes = [...section.querySelectorAll('li')], points = [...section.querySelectorAll('.etapes i')];
  let vu = false, attente = false, avant = 0, qualite = 1, charge = 16, lentes = 0, perdu = false, souris = 0, lacet = 0;
  function lire() { const b = section.getBoundingClientRect(), q = borne(-b.top / (b.height - innerHeight)); but = -.35 + q*(N-.3); entree = Math.max(entree, doux01((innerHeight*.75 - b.top) / (innerHeight*.7))); }
  function image(now) {
    attente = false; if (perdu || !vu) return; const dt = Math.min(100, now - avant || 16); avant = now;
    charge += (dt - charge)*.08; if (charge > 40) { if (++lentes > 30) { lentes = 0; if (qualite > .5) { qualite *= .82; charge = 16; } else if (charge > 70) try { localStorage.setItem('3d-lente', Date.now()); } catch (e) {} } } else lentes = 0;   // 30 images par seconde suffisent (iPhone en économie d'énergie) ; on ne renonce qu'en dessous de 15
    lire(); p += (but - p) * (1 - Math.exp(-dt*.007)); lacet += (souris*.13 - lacet) * (1 - Math.exp(-dt*.004));
    const i = Math.floor(borne(p, 0, N-1.001)), f = doux01((borne(p, 0, N-1) - i - .28) / .5), A = CENTRES[i], B = CENTRES[i+1], c = [A[0]+(B[0]-A[0])*f, A[1]+(B[1]-A[1])*f]; { const dd = Math.hypot(c[0]-cam[0], c[1]-cam[1]); pas += dd; allure += (Math.min(1, dd/dt*4) - allure) * (1 - Math.exp(-dt*.01)); } cam = c; marche = (i+f)*PAS;
    const sens = B[0] > A[0] ? Math.PI/2 : 0, vise = p > N-1.05 ? -1.77 : sens; cap += (vise - cap) * (1 - Math.exp(-dt*.006));
    const la = groupes.filter(g => g.i === null || (g.i % 1 ? p > g.i - .45 && p < g.i + 1.15 : Math.abs(p - g.i) < 1.15)); v.mobiles = la.flatMap(g => g.mobiles);
    v.lampes = la.flatMap(g => { const k = g.k(), d = g.C ? [g.C[0]-cam[0], g.C[1]-cam[1]] : [0,0]; return k < .02 ? [] : g.lampes.map(l => [l[0]+d[0], l[1]*k, l[2]+d[1], l[3]*k, l[4]]); }).sort((a, b) => Math.hypot(a[0],a[2]) - Math.hypot(b[0],b[2])).slice(0, 8);
    const r = Math.min(devicePixelRatio || 1, 2)*qualite, w = Math.round(toile.clientWidth*r), h = Math.round(toile.clientHeight*r), t = now/1000, a = lacet + .1*Math.sin(t*.16), L = [.52,.62,.60];
    if (w && h) { GL.rendre(v, w, h, { lacet: lacet*.6 + .03*Math.sin(t*.24), t, soleil: unit([L[0]*Math.cos(a)+L[2]*Math.sin(a), L[1], L[2]*Math.cos(a)-L[0]*Math.sin(a)]) });
      if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; } x2.clearRect(0, 0, w, h); x2.drawImage(GL.toile, 0, GL.toile.height-h, w, h, 0, 0, w, h); }
    textes.forEach((e, n) => { const o = borne((.42 - Math.abs((n === 0 ? Math.max(p, 0) : n === N-1 ? Math.min(p, N-1) : p) - n)) / .12); e.style.opacity = o; e.style.translate = `0 ${(n - p)*46}px`; e.classList.toggle('la', o > .5); points[n]?.classList.toggle('la', o > .5); });
    demande();
  }
  function demande() { if (!attente) { attente = true; requestAnimationFrame(image); } }
  new IntersectionObserver(l => { vu = l[l.length-1].isIntersecting; if (vu) { avant = 0; demande(); } }).observe(section);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') souris = e.clientX/innerWidth*2 - 1; }, { passive: true });
  // au clavier : le lien d'une île amène à cette île
  section.addEventListener('focusin', e => { const n = textes.indexOf(e.target.closest('li')); if (n >= 0 && e.target.matches(':focus-visible')) scrollTo({ top: section.getBoundingClientRect().top + scrollY + (n + .35)/(N-.3)*(section.offsetHeight - innerHeight) }); });
  GL.toile.addEventListener('webglcontextlost', () => { perdu = true; section.classList.remove('vivant'); textes.forEach(e => e.removeAttribute('style')); });
})();
