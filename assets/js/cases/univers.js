// Page Contact : cinq îles gothiques en suspension, une par information. On les traverse en faisant défiler, derrière un petit marcheur à la lanterne.
(() => {
  const section = document.querySelector('.univers'), html = document.documentElement;
  if (!section || !GL || html.classList.contains('sans-3d') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // sinon : la liste, telle quelle
  const PAS = 1300, R = 330, CENTRES = [[0,0],[PAS,0],[PAS,PAS],[2*PAS,PAS],[2*PAS,2*PAS]], borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let p = -.35, but = -.35, entree = 0, cam = [0,0], pas = 0, cap = Math.PI/2;
  const v = new Volume([[-R,-290,-R],[R,320,R]], [.52,.62,.60]); v.bornes = [[-520,-460,-520],[520,470,520]]; v.force = .8;
  const groupes = [], leve = i => doux01((1 - Math.abs(p - i)) / .5) * (i ? 1 : entree);

  // ---------- les îles ----------
  function socle() {
    v.pose(0, 0, 0, () => { v.couleur(BL, () => v.tour(0,0,0,[[0,-450],[24,-424],[42,-386],[30,-372],[112,-296],[132,-270],[118,-258],[218,-158],[240,-134],[226,-122],[322,-42],[340,-24],[340,0],[0,0]],8)); }, Math.PI/8);
    for (let i = -5; i < 5; i++) for (let j = -5; j < 5; j++) { const x = i*60, z = j*60, h = q => Math.max(Math.abs(q), Math.abs(q+60)), a = h(x), b = h(z); if (a + b > 425) continue; v.couleur((i+j) & 1 ? RO2 : BL, () => v.face([[x,.8,z],[x+60,.8,z],[x+60,.8,z+60],[x,.8,z+60]])); }
  }
  function ile(i, fn) {
    const m0 = v.mobiles.length, l0 = v.lampes.length;
    v.mobile({ d: () => [CENTRES[i][0]-cam[0], 0, CENTRES[i][1]-cam[1]] }, () => { socle(); v.mobile({ e: () => [1, Math.max(.001, leve(i)), 1] }, () => fn(v)); });
    groupes.push({ i, mobiles: v.mobiles.slice(m0), lampes: v.lampes.splice(l0), C: CENTRES[i], k: () => leve(i) });
  }
  // un pont sur trois arcs brisés ; il s'allonge devant le marcheur
  function pont(i) {
    const enX = CENTRES[i+1][0] > CENTRES[i][0], m0 = v.mobiles.length, a = R-26, L = PAS - 2*a;
    v.mobile({ d: () => [CENTRES[i][0]-cam[0], 0, CENTRES[i][1]-cam[1]] }, () => v.repere([0,0,0], enX ? [1,0,0] : [0,0,1], [0,1,0], enX ? [0,0,1] : [1,0,0], () => v.mobile({ pivot: [a,0,0], e: () => { const k = Math.max(.001, doux01((p - i - .12) / .3)); return [k,1,1]; } }, () => {
      v.couleur(BL, () => { v.boite(a,-16,-50,L,16.5,100); for (const z of [-50, 44]) { v.boite(a+26,32,z,L-52,5,6); for (let x = a+30; x < a+L-30; x += 32) v.boite(x,0,z+1,4,32,4); } });
      const w = L/3; for (let k = 0; k < 3; k++) for (const z of [-46, 46]) v.couleur(BL, () => contour(v, a+k*w+8, -16-(w-16)*.866-26, w-16, 26, 5, z));
      for (let k = 1; k < 3; k++) v.couleur(BOIS2, () => v.tour(a+k*w,-262,0,[[0,-40],[10,-20],[26,0],[20,8],[44,34],[44,46]],8));
    })));
    groupes.push({ i: i+.5, mobiles: v.mobiles.slice(m0), lampes: [], C: CENTRES[i], k: () => 1 });
  }
  const feuille = (x, y, z, w = 26, h = 34) => { v.couleur(BL, () => v.face([[x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y+3,z+h/2],[x-w/2,y+3,z+h/2]])); for (let l = -h/2+7; l < h/2-4; l += 6) v.ligne([x-w/2+4,y+1.9+l*3/h,z+l],[x+w/2-4,y+1.9+l*3/h,z+l]); };
  const VERS_X = -Math.PI/2;                                   // tourné vers +x (vers +z : 0)

  // 1. l'atelier de l'amateur : sa table, sa lampe, la maquette de la basilique
  ile(0, () => {
    table(v, -200, -110, 104, 220, 76); chaise(v, -226, 0, VERS_X); personnage(v, -226, 0, 0, VERS_X, { habit: ARD, geste: 'dessin', siege: 48, n: 12 });
    feuilles(v, -146, 76.5, 4, 4); feuilles(v, -140, 76.5, 62, 2); v.couleur(NOIRC, () => v.tour(-160,76,-66,[[11,0],[11,3],[2,6],[2,40]],12)); v.lumiere(FEU, () => v.tour(-160,112,-66,[[20,0],[9,18],[0,18]],14)); v.lampes.push([-150,114,-50,230]);
    v.couleur(BORD, () => v.boite(-186,76,66,40,9,30)); v.couleur(ARD, () => v.boite(-183,85,68,34,8,26)); v.couleur(BL, () => v.boite(-184,93,69,32,7,24));
    v.couleur(BOIS2, () => { v.boite(-86,0,-262,250,60,150); v.boite(-94,60,-270,266,7,166); }); v.pose(30, 67, -187, () => eglise(v, 90, 0), 0, 0, .66);
    personnage(v, 180, 0, 150, Math.PI*.8, { habit: RO2, geste: 'photo', n: 5 });
    v.couleur(BL, () => { for (let k = 0; k < 5; k++) v.boite(-150+k*1.5,k*9,196-k,48,8,34); });
  });
  // 2. l'église et la communauté de l'Oratoire
  ile(1, () => {
    eglise(v, 172, -172); v.lampes.push([200,60,-160,190]);
    personnage(v, 150, 0, 116, VERS_X*.4, { habit: NOIRC, robe: true, geste: 'parle', n: 9 }); personnage(v, 196, 0, 150, Math.PI*.75, { habit: NOIRC, robe: true, n: 15 }); personnage(v, 118, 0, 168, Math.PI, { habit: BL, robe: true, geste: 'partition', n: 22 });
    lampadaire(v, 40, 262, 150); lampadaire(v, -230, -76, 150);
    personnage(v, -150, 0, 130, Math.PI, { habit: ARD, n: 31 });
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
  { const g = groupes[groupes.length-1], m0 = v.mobiles.length; v.mobile({ d: () => [CENTRES[2][0]-cam[0], 0, CENTRES[2][1]-cam[1]] }, () => v.mobile({ e: () => [1, Math.max(.001, leve(2)), 1] }, () => { personnage(v, -70, 0, 130, Math.PI/2, { habit: NOIRC, geste: 'photo', n: 8 }); personnage(v, -96, 0, 176, Math.PI/2, { habit: BORD, n: 17 }); chaise(v, 150, -150, Math.PI/2); })); g.mobiles.push(...v.mobiles.slice(m0)); }
  // 4. la bibliothèque : un livre manque, des feuilles se sont envolées
  ile(3, () => {
    v.pose(-180, 0, -252, () => armoire(v, 0, 360, 290, 3));
    v.couleur(BOIS, () => { for (const k of [0, 32]) v.tige([96+k,0,-120],[96+k,262,-206],2.6,6); for (let i = 1; i < 8; i++) v.tige([96,i*32,-120-i*10.5],[128,i*32,-120-i*10.5],1.8,5); });
    v.mobile({ pivot: [-60,180,-214], d: t => [0, 3*Math.sin(t*.9), 58 + 6*Math.sin(t*.6)], axe: [1,0,0], a: t => .3 + .1*Math.sin(t*.7) }, () => { v.couleur(BORD, () => v.boite(-72,160,-226,14,40,28)); v.couleur(BL, () => v.boite(-70,161.5,-223,10,37,26)); });
    for (let k = 0; k < 9; k++) { const a = k*2.1, x = -40 + Math.cos(a)*(90+k*9), z = -60 + Math.sin(a)*(50+k*7); v.mobile({ pivot: [x,150,z], axe: [Math.cos(a),.3,Math.sin(a)], a: t => .3*Math.sin(t*.7 + a), d: t => [22*Math.sin(t*.33 + a), 60*Math.sin(t*.27 + k) + k*11 - 20, 22*Math.cos(t*.3 + a)] }, () => feuille(x, 150, z)); }
    personnage(v, 168, 0, -60, Math.PI*.9, { habit: ARD, geste: 'partition', robe: false, n: 6 }); personnage(v, -170, 0, -110, Math.PI, { habit: NOIRC, n: 19 });
    table(v, 90, 90, 130, 80, 76); v.couleur(NOIRC, () => v.tour(196,76,112,[[10,0],[10,3],[2,6],[2,34]],12)); v.lumiere(FEU, () => v.tour(196,108,112,[[17,0],[8,16],[0,16]],14)); v.lampes.push([190,108,120,190], [-20,150,-130,170]); feuilles(v, 140, 76.5, 128, 5); chaise(v, 152, 200, Math.PI);
    v.couleur(BL, () => { for (let k = 0; k < 4; k++) v.boite(-190+k*2,k*9,120-k,46,8,34); });
  });
  // 5. la boîte aux lettres : les lettres s'envolent
  ile(4, () => {
    v.pose(-150, 0, -40, () => { v.couleur(BL, () => { v.boite(-84,0,-70,168,12,140); v.boite(-72,12,-58,144,10,116); });
      v.couleur(BORD, () => { v.boite(-58,22,-44,116,170,88); v.boite(-64,186,-50,128,10,100); v.face([[-64,196,50],[64,196,50],[0,272,50]]); v.face([[-64,196,-50],[64,196,-50],[0,272,-50]]); for (const k of [-1, 1]) v.face([[k*64,196,-50],[k*64,196,50],[0,272,50],[0,272,-50]]); });
      v.couleur(BL, () => { for (const [x, z] of [[-60,46],[60,46],[60,-46],[-60,-46]]) v.tour(x,22,z,[[8,0],[8,176],[11,184],[7,196],[0,236]],8); v.boite(-34,136,44,68,20,5); v.boite(-38,48,44,76,66,3); v.tour(0,268,0,[[5,0],[5,10],[0,40]],6); });
      v.lumiere(FEU, () => v.boite(-27,142,49,54,8,1)); v.couleur(NOIRC, () => { v.ligne([-38,114,47.4],[0,76,47.4],[38,114,47.4]); }); v.couleur(ORANGE, () => v.repere([0,78,47],[1,0,0],[0,0,-1],[0,1,0], () => v.tour(0,0,0,[[9,0],[9,3],[0,3]],14)));
      v.repere([0,216,50],[1,0,0],[0,0,-1],[0,1,0], () => v.couleur(BL, () => { for (let k = 0; k < 6; k++) v.tour(Math.cos(k*Math.PI/3)*11,0,Math.sin(k*Math.PI/3)*11,[[6,0],[6,2],[0,2]],10); })); }, -Math.PI/2*.5);
    v.lampes.push([-96,140,14,240]);
    for (let k = 0; k < 9; k++) { const T = 13, q = t => ((t/T + k/9) % 1 + 1) % 1; v.mobile({ pivot: [-104,146,6], axe: [.4,1,.2], a: t => q(t)*5 + k, d: t => { const u = q(t); return [90*u + 95*Math.sin(u*5 + k)*u, 230*u*u + 30*u, 70*u + 95*Math.cos(u*5 + k)*u]; }, e: t => Math.max(.001, Math.min(1, q(t)*7, (1-q(t))*6)) }, () => { v.couleur(BL, () => v.boite(-124,146,-8,40,2,27)); v.ligne([-124,148.4,-8],[-104,148.4,8],[-84,148.4,-8]); v.couleur(BORD, () => v.boite(-107,148,5,6,1,6)); }); }
    table(v, 120, 60, 90, 130, 76); chaise(v, 236, 126, Math.PI/2); personnage(v, 236, 0, 126, Math.PI/2, { habit: ARD, geste: 'dessin', siege: 48, n: 12 }); feuilles(v, 166, 76.5, 126, 3); v.couleur(NOIRC, () => v.tour(142,76,82,[[10,0],[10,3],[2,6],[2,34]],12)); v.lumiere(FEU, () => v.tour(142,108,82,[[17,0],[8,16],[0,16]],14)); v.lampes.push([148,110,92,180]);
  });
  for (let i = 0; i < 4; i++) pont(i);

  // ---------- le marcheur, sa lanterne, un peu de poussière dorée ----------
  { const m0 = v.mobiles.length, l0 = v.lampes.length;
    v.mobile({ a: () => cap, d: () => [0, 2.4*Math.abs(Math.sin(pas*.05)), 0], e: () => Math.max(.001, entree) }, () => { personnage(v, 0, 1, 0, 0, { habit: BORD, n: 3 }); v.couleur(NOIRC, () => { v.tige([10,84,2],[22,72,18],2.6,6); v.tige([22,72,18],[22,60,18],.8,4); v.tour(22,44,18,[[6,0],[6,2],[1,16],[0,18]],8); }); v.lumiere(FEU, () => v.boule(22,51,18,5.5,10)); });
    poussieres(v, 0, 130, 0, 16, 330); v.lampes.push([14,56,14,170]); groupes.push({ i: null, mobiles: v.mobiles.slice(m0), lampes: v.lampes.splice(l0), C: null, k: () => entree }); }

  // ---------- défilement et affichage ----------
  section.classList.add('vivant');
  const toile = section.querySelector('canvas'), x2 = toile.getContext('2d'), textes = [...section.querySelectorAll('li')], points = [...section.querySelectorAll('.etapes i')];
  let vu = false, attente = false, avant = 0, qualite = 1, charge = 16, lentes = 0, perdu = false, souris = 0, lacet = 0;
  function lire() { const b = section.getBoundingClientRect(), q = borne(-b.top / (b.height - innerHeight)); but = -.35 + q*4.7; entree = Math.max(entree, doux01((innerHeight*.75 - b.top) / (innerHeight*.7))); }
  function image(now) {
    attente = false; if (perdu || !vu) return; const dt = Math.min(100, now - avant || 16); avant = now;
    charge += (dt - charge)*.08; if (charge > 24) { if (++lentes > 30) { lentes = 0; charge = 16; if (qualite > .5) qualite *= .82; else try { localStorage.setItem('cases-lentes', Date.now()); } catch (e) {} } } else lentes = 0;
    lire(); p += (but - p) * (1 - Math.exp(-dt*.007)); lacet += (souris*.13 - lacet) * (1 - Math.exp(-dt*.004));
    const i = Math.floor(borne(p, 0, 3.999)), f = doux01((borne(p, 0, 4) - i - .28) / .5), A = CENTRES[i], B = CENTRES[i+1], c = [A[0]+(B[0]-A[0])*f, A[1]+(B[1]-A[1])*f]; pas += Math.hypot(c[0]-cam[0], c[1]-cam[1]); cam = c;
    const sens = B[0] > A[0] ? Math.PI/2 : 0, vise = p > 3.95 ? -Math.PI*.4 : sens; cap += (vise - cap) * (1 - Math.exp(-dt*.006));
    const la = groupes.filter(g => g.i === null || (g.i % 1 ? p > g.i - .36 && p < g.i + 1.15 : Math.abs(p - g.i) < 1.15)); v.mobiles = la.flatMap(g => g.mobiles);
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
