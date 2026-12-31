/* Le mobilier : chaises, chaire, stalles, autels, orgue. Relevé sur les vues à 360° et les planches de 1890.
   Les objets du culte sont montrés tels quels, immobiles. */
import { M, PI, cos, sin, hypot, pose, arc, ogive, rect, rond, lobes, lancette, boudin, crochets, fleuron, pinacle, balustrade, feuille, colonnette } from './outils.js';
import { X1, X2, PAS, XT, travees, chap, pan } from './plan.js';
import { croixFer } from './dehors.js';
import { passant } from './ile.js';
import { maitreAutel, orgueChoeur, grilleChoeur } from './autel.js';
import { grandOrgue, stations } from './orgue.js';
import { tableau, pose3 } from './sculptures.js';
import { applique, lustre, grille, grilleGerbes, vantaux, crochet } from './fer.js';
import { ecrit } from './ecrits.js';
import { consoleGO } from './console.js';
import { confessionnal, barriere, benitier, porteSacristie, cadreLobe, lambris, fonts, autelMorts, autelTour, autelPeuple, ambon, siege, tabouret, console_, escalierVis, portillon, tambourTour } from './chene.js';
import { chaire, stalles, autelLateral, tambour } from './chaire.js';
const S = .5; // hauteur du sanctuaire

/* chaise de nef : prie-Dieu paillé, large accoudoir, trois traverses, tablette sous le siège */
const chaise = g => g.en(M.CHAISE, () => { const l = .205, dos = [[0,-.23],[.40,-.185],[.62,-.215],[.93,-.300]], Z = y => { for (let i = 1; i < 4; i++) if (y <= dos[i][0]) { const [a, b] = [dos[i-1], dos[i]]; return b[1]+(a[1]-b[1])*(b[0]-y)/(b[0]-a[0]); } return dos[3][1]; };
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) g.tige([s*l*.94, dos[i][0], dos[i][1]], [s*l*.94, dos[i+1][0], dos[i+1][1]], .021, 5); g.tige([s*l*1.05, 0, .235], [s*l*1.05, .435, .215], .021, 5, .023); for (const y of [.13, .27]) g.tige([s*l, y, .225], [s*l*.94, y, Z(y)], .0105, 4); }
  /* assise paillée, bombée, à quatre pentes */ const A = [[-l*1.10,.24],[l*1.10,.24],[l*.98,-.19],[-l*.98,-.19]], b = .455; g.prisme(A, .405, .440); for (let i = 0; i < 4; i++) { const p = A[i], q = A[(i+1)%4]; g.tri([p[0], .440, p[1]], [0, b, .02], [q[0], .440, q[1]]); }
  for (const y of [.15, .30]) g.tige([-l,y,.228],[l,y,.228],.0105,4); g.tige([-l,.16,Z(.16)],[l,.16,Z(.16)],.0105,4); g.boite(-l*.95, .215, -.17, l*.95, .228, .13);
  for (const y of [.535, .655, .775]) { const n = 4; for (let i = 0; i < n; i++) { const c = t => -.022*(1-t*t), a = -1+2*i/n, d = -1+2*(i+1)/n, z = Z(y+.02); g.prisme([[a*l*.94, z+c(a)-.007], [d*l*.94, z+c(d)-.007], [d*l*.94, z+c(d)+.007], [a*l*.94, z+c(a)+.007]], y, y+.045); } }
  /* accoudoir galbé */ g.prisme([[-l*1.32,-.375],[-l*.6,-.352],[l*.6,-.352],[l*1.32,-.375],[l*1.36,-.300],[l*1.22,-.245],[l*.5,-.262],[-l*.5,-.262],[-l*1.22,-.245],[-l*1.36,-.300]], .925, .955); });
/* chaise de transept : dossier à deux traverses galbées, assise évasée */
const chaiseT = g => g.en(M.CHAISE, () => { const l = .20; for (const s of [-1, 1]) { g.tige([s*l*1.12,0,.215],[s*l*1.12,.45,.205],.016,4,.023); g.tige([s*l*.9,0,-.26],[s*l*.9,.44,-.19],.018,4,.022); g.tige([s*l*.9,.44,-.19],[s*l*.98,.90,-.30],.022,4,.018); g.tige([s*l*1.1,.20,.21],[s*l*.9,.20,-.225],.0105,4); } g.tige([-l,.20,0],[l,.20,0],.0105,4);
  const A = [[-l*1.24,.225],[0,.245],[l*1.24,.225],[l*.98,-.19],[-l*.98,-.19]]; g.prisme(A, .415, .455); for (let i = 0; i < 5; i++) { const p = A[i], q = A[(i+1)%5]; g.tri([p[0]*.93,.4551,p[1]*.93], [0,.470,.02], [q[0]*.93,.4551,q[1]*.93]); }
  for (const [y0, y1, m] of [[.775, .895, .030], [.575, .615, .022]]) { const n = 6, z = y => -.19-(y-.44)*.239, c = t => -.030*(1-t*t), h = t => m*(1-t*t); for (let i = 0; i < n; i++) { const a = -1+2*i/n, d = -1+2*(i+1)/n, w = l*(.9+.08*(y0-.44)/.46), pt = (t, y, e) => [t*w, y+h(t), z(y)+c(t)+e]; for (const e of [-.009, .009]) { const q = [pt(a,y0,e), pt(d,y0,e), pt(d,y1,e), pt(a,y1,e)]; e > 0 ? g.quad(...q) : g.quad(...q.reverse()); } g.quad(pt(a,y1,-.009), pt(a,y1,.009), pt(d,y1,.009), pt(d,y1,-.009)); g.quad(pt(a,y0,.009), pt(a,y0,-.009), pt(d,y0,-.009), pt(d,y0,.009)); } } });
const cierge = (g, x, y, z, h, pied = .5) => { g.en(M.METAL, () => g.tour([[.1,0],[.1,.03],[.03,.1],[.045,pied*.5],[.025,pied*.6],[.03,pied*.92],[.075,pied]], 7, x, y, z)); g.tige([x,y+pied,z], [x,y+pied+h,z], .028, 6); g.en(28, () => g.tour([[.004,0],[.012,.02],[.009,.04],[0,.075]], 5, x, y+pied+h+.008, z)); };

export function mobilier(mod) {
  const g = mod.lots.int, C = 'int';
  /* chaises : deux blocs dans la nef, un dans chaque bras */
  for (const s of [-1, 1]) {
    for (let r = 0; r < 30; r++) { const z = 6.9 + r*.98; if (r === 14 || r === 15) continue; for (let i = 0; i < 6; i++) mod.place('chaise', C, pose(s*(1.15+i*.58), 0, z, PI + (Math.sin(r*7.1+i*3.3+s)*.05)), chaise); }
    for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) mod.place('chaise-t', C, pose(s*(7.4+r*.98), 0, -2.08+i*.56, -s*PI/2 + Math.sin(r*5+i*2.7)*.05), chaiseT);
    g.en(M.TAPIS, () => { g.boite(s > 0 ? .85 : -4.35, 0, 6.2, s > 0 ? 4.35 : -.85, .015, 19.9); g.boite(s > 0 ? 6.9 : -14, 0, -2.9, s > 0 ? 14 : -6.9, .015, 2.9); });
    /* barrières de chêne : une travée close, une travée à passage ; deux ailes à l'entrée du déambulatoire. Rien au fond de la nef. */
    mod.place('barriere', C, pose(s*X1, 0, travees[3], PI/2), g => barriere(g, 3.62)); for (const q of [-1, 1]) mod.place('barriere-c', C, pose(s*X1, 0, travees[2]+q*1.16, PI/2), g => barriere(g, 1.34));
    mod.place('barriere-c', C, pose(s*7.25, 0, -5.15, 0), g => barriere(g, 1.34)); mod.place('barriere-p', C, pose(s*7.90, 0, -5.60, PI/2), g => barriere(g, .78)); mod.place('barriere-p', C, pose(s*10.65, 0, -5.15, 0), g => barriere(g, .78));
    /* grilles de chauffage au sol */ for (const [x, z, a, b] of [[9.1, -7.5, .8, .65], [8.9, 39.2, .55, .6]]) { g.en(M.NOIR, () => g.boite(s*x-a, 0, z-b, s*x+a, .006, z+b)); g.en(M.CHAISE, () => { for (let i = 0; i <= 14; i++) g.boite(s*x-a+i*a/7-.012, .006, z-b, s*x-a+i*a/7+.012, .010, z+b); for (let i = 0; i <= 6; i++) g.boite(s*x-a, .006, z-b+i*b/3-.012, s*x+a, .011, z-b+i*b/3+.012); }); }
    /* confessionnaux des bas-côtés, panneaux peints, bénitiers, portes des sacristies */
    for (const k of [0, 2, 4]) mod.place('confessionnal', C, pose(s*11.54, 0, travees[k], -s*PI/2), confessionnal);
    for (let k = 0; k < 6; k++) for (const q of [-1, 1]) mod.place('panneau-peint', C, pose(s*11.71, .61, travees[k]+q*1.98, -s*PI/2), lambris);
    mod.place('benitier', C, pose(s*16.4, 0, 1.2, .4), benitier); g.dans(pose(s*11.41, 0, -7.15, -s*PI/2), () => porteSacristie(mod, g));
    /* vis de pierre des tourelles : elle monte à la tribune de l'orgue */ escalierVis(mod, g, s); for (const y of [0, 12.2]) mod.place('portillon', C, pose(s*6.3, y, 47.66, s*PI/2), portillon);
    /* suspensions des bas-côtés */
    for (const z of travees) mod.place('lampe', C, pose(s*8.8, 0, z), g => { g.en(M.METAL, () => g.tige([0,8.3,0],[0,11,0],.012,4)); g.tour([[.05,8.35],[.09,8.25],[.13,8.05],[.27,7.9],[.25,7.88]], 10); });
    /* lustres du transept */
    g.dans(pose(s*12.1, 0, 0), () => lustre(mod, g, 4.7, 22.8));
    /* appliques des bas-côtés, une à chaque pile engagée ; à l'entrée du déambulatoire ; crochets de fer sur les piles de la nef */
    for (let k = 1; k < 7; k++) mod.place('applique', C, pose(s*11.19, 2.35, 5.5+k*PAS, -s*PI/2), applique);
    for (const [x, z, f] of [[5.56+.92, -5.5, PI/2], [12.15-.95, 5.56, -PI/2]]) mod.place('applique', C, pose(s*x, 2.7, z, s*f), applique);
    for (let k = 1; k < 7; k++) mod.place('crochet', C, pose(s*(X1-.80), 3.6, 5.5+k*PAS, -s*PI/2), crochet);
    /* autels latéraux du transept, sous leurs statues */
    g.dans(pose(s*15.6, 0, -4.7), () => { autelLateral(mod, g, 2.3, s < 0 ? 'vierge' : 'epvre'); for (const q of [-1, 1]) g.dans(pose(q*1.18, 0, 1.75), () => grille(mod, g, 1.24, 0, 1.12, 4)); vantaux(mod, g, 1.02, 1.75, 1.12, 4, 0); for (const q of [-1, 1]) g.dans(pose(q*1.8, 0, .52, PI/2), () => grille(mod, g, 2.42, 0, 1.12, 4)); });
    /* stalles */
    for (const [z, l] of [[-8.25, 4], [-13.45, 3.5]]) g.dans(pose(s*5.35, S, z, -s*PI/2), () => stalles(mod, g, l, z > -10));
  }
  nefMobilier(mod, g); sanctuaire(mod, g); chapelles(mod, g); g.dans(pose(0, 0, 44.6), () => lustre(mod, g, 4.4, 10.2, .72)); monumentTrouillet(mod, g); plaques(mod, g); grandOrgue(mod, g); g.dans(pose(0, 12.2, 39.25), () => consoleGO(mod, g)); stations(mod, g, travees); tambour(mod, g);
  const gens = [[-8.6,21.5,2.6],[8.9,30.5,-1.9],[-9.3,-8.2,.3],[9.0,8.2,PI],[8.4,8.6,2.6]]; gens.forEach(([x, z, r], i) => mod.place('fidele'+i%3, C, pose(x, 0, z, r, .96+(i%3)*.03), g => g.en(M.NOIR, () => passant(g, 1.7, i%3))));
}

/* monument de Mgr Trouillet, bras ouest, contre le mur côté nef : tombeau à deux arcades (planche de 1890), statue de Bussière */
/* Socle relevé sur la lithographie de Rougieux (album de 1890) : panneau de l'inscription en retrait entre deux massifs à niche trilobée,
   frise de feuilles, dalle en talus ; la figure est posée sur son bloc arrondi, tournée vers la droite. */
function monumentTrouillet(mod, g) { g.dans(pose(15.4, 0, 4.55, PI), () => {
    g.boite(-1.60, 0, -.75, 1.60, .15, .92); g.tronc(-1.60, .15, -.75, 1.60, .19, .92, .035); g.boite(-1.19, .19, -.6, 1.19, .36, .44); g.boite(-1.15, .36, -.6, 1.15, 1.07, .40);
    for (const s of [-1, 1]) g.dans(pose(s*.86, 0, 0), () => { g.boite(-.33, .19, .40, .33, .33, .64); g.tronc(-.33, .33, .40, .33, .36, .64, .03, .03);
      g.decoupe(rect(-.29, .36, .29, 1.07), [lancette(0, .36, .78, .165)], .40, .59); g.boite(-.17, .36, .402, .17, 1.05, .408); g.moulure(lancette(0, .36, .78, .185), boudin(0, .592, .012, 5));
      for (const q of [-1, 1]) { colonnette(g, q*.195, .612, .36, .79, .017); g.moulure(rect(q*.255-.024, .40, q*.255+.024, 1.03), boudin(0, .59, .006, 4), 0, true); g.boule(q*.255, .70, .592, .015, 6); }
      g.tronc(-.31, 1.07, .30, .31, 1.105, .61, -.02); });
    g.tronc(-1.17, 1.07, -.6, 1.17, 1.105, .41, -.02); g.boite(-1.20, 1.105, -.6, 1.20, 1.19, .45); for (const s of [-1, 1]) g.boite(s*.86-.33, 1.105, .40, s*.86+.33, 1.19, .635);
    const feuilles = (a, b, z) => { const n = Math.round((b-a)/.095), p = (b-a)/n; for (let k = 0; k < n; k++) for (const q of [-1, 0, 1]) feuille(g, [a+(k+.5)*p+q*.014, 1.112, z], [q*.9, .3, .55], [0, 1, 0], q ? .030 : .040); }; feuilles(-.53, .53, .452); for (const s of [-1, 1]) feuilles(s*.86-.33, s*.86+.33, .637);
    g.boite(-1.25, 1.19, -.62, 1.25, 1.235, .50); g.tronc(-1.25, 1.235, -.62, 1.25, 1.325, .50, .13); for (const s of [-1, 1]) { g.boite(s*.88-.37, 1.19, .40, s*.88+.37, 1.235, .69); g.tronc(s*.88-.37, 1.235, .30, s*.88+.37, 1.325, .69, .13); } g.boite(-1.10, 1.325, -.55, 1.10, 1.40, .54);
    g.boite(-1.04, 1.40, -.475, .56, 1.545, .475); g.tour([[0,0],[.475,0],[.475,.145],[0,.145]], 28, .56, 1.40, 0);
    g.moulure(rect(-.50, .44, .50, 1.02), boudin(0, .405, .016, 5), 0, true); g.moulure(rect(-.46, .48, .46, .98), boudin(0, .402, .006, 4), 0, true); ecrit(mod, g.r.clone().multiply(pose(0, 0, .404)), 'trouillet', 0, .73, .62, .48);
    g.dans(pose(.41, 0, 0), () => pose3(mod, 'int', g, 'trouillet', 2.0, 0, 1.543, 0, PI/2, 0)); grilleGerbes(mod, g, 3.9, 1.22); for (const q of [-1, 1]) g.dans(pose(q*1.95, 0, .28, -q*PI/2), () => grilleGerbes(mod, g, 1.88, 0)); });
}
/* plaques de marbre et tableaux : voir la page « Inscriptions » */
const cadreOak = (g, w, h) => g.en(M.BOIS, () => { g.moulure(rect(-w/2, -h/2, w/2, h/2), [[-.06,0],[.09,0],[.09,.05],[.05,.08],[0,.05],[-.05,.05]], 0, true); for (const s of [-1, 1]) { g.boite(s*(w/2+.05)-.05, -h/2-.12, 0, s*(w/2+.05)+.05, h/2+.22, .10); g.dans(pose(s*(w/2+.05), h/2+.22, .05), () => g.tour([[.06,0],[.06,.04],[.02,.09],[.045,.14],[0,.24]], 6)); } g.boite(-w/2-.12, h/2+.10, 0, w/2+.12, h/2+.16, .12); for (let i = 0; i < 9; i++) g.dans(pose(-w/2+(i+.5)*w/9, h/2+.16, .06), () => g.tour([[.03,0],[.05,.05],[0,.13]], 5)); g.boite(-w/2-.12, -h/2-.14, 0, w/2+.12, -h/2-.08, .10); });
function plaques(mod, g) { const met = (x, y, z, ry, nom, w, h, cadre) => g.dans(pose(x, y, z, ry), () => { cadre(g, w, h); ecrit(mod, g.r.clone().multiply(pose(0, 0, cadre === cadreLobe ? .062 : .035)), nom, 0, 0, w, h); });
  met(11.38, 1.80, -9.2, -PI/2, 'empereur', .74, .925, cadreLobe); met(-11.38, 1.80, -9.2, PI/2, 'ossa', .74, .925, cadreLobe);
  met(-11.28, 1.95, 42.2, PI/2, 'cures', .80, 1.00, cadreOak); }

/* de gauche à droite dans le tour du chœur : Saint-Michel, la Vierge, le Sacré-Cœur, Saint-Joseph, les Âmes du Purgatoire */
const TITRES = ['marie', 'thomas', 'sacrecoeur', 'vierge', 'ange'];
function chapelles(mod, g) { for (const [i, c] of chap.entries()) { const m = [(c[0][0]+c[3][0])/2, (c[0][1]+c[3][1])/2], b = [(c[1][0]+c[2][0])/2, (c[1][1]+c[2][1])/2], d = hypot(b[0]-m[0], b[1]-m[1]), n = [(b[0]-m[0])/d, (b[1]-m[1])/d]; g.dans(pose(b[0]-n[0]*1.0, 0, b[1]-n[1]*1.0, Math.atan2(-n[0], -n[1])), () => autelLateral(mod, g, 2.0, TITRES[i])); g.dans(pose(m[0]+n[0]*.1, 0, m[1]+n[1]*.1, Math.atan2(n[0], n[1])), () => { const l = hypot(c[0][0]-c[3][0], c[0][1]-c[3][1])-1.4, W = 1.24, p = (l-W-.09)/2; g.en(M.DALLES, () => { g.boite(-l/2-.1, 0, -.18, l/2+.1, .14, .18); }); g.dans(pose(0, .14, 0), () => { for (const q of [-1, 1]) g.dans(pose(q*(W/2+.045+p/2), 0, 0), () => grille(mod, g, p, 0, 2.05, 5)); vantaux(mod, g, W, 0, 2.05, 5, i === 1 || i === 3 ? 1.05 : 0); }); }); } }

function nefMobilier(mod, g) {
  /* chaire à prêcher, contre l'arcade de gauche */
  g.dans(pose(-X1+.55, 0, 13.1), () => chaire(mod, g));
  /* banc d'œuvre, en face */
  g.dans(pose(X1-.1, 0, 13.1, -PI/2), () => g.en(M.BOIS, () => { g.boite(-1.7, 0, -.35, 1.7, .5, .25); g.en(M.BOISC, () => g.boite(-1.75, .5, -.4, 1.75, 2.3, -.25)); for (let i = 0; i < 6; i++) g.decoupe(rect(-1.7+i*.567, .6, -1.7+(i+1)*.567, 2.3), [lancette(-1.42+i*.567, .8, 1.75, .2)], -.25, -.18); g.boite(-1.85, 2.3, -.45, 1.85, 2.5, .15); for (let i = 0; i < 7; i++) fleuron(g, -1.7+i*.567, 2.48, 0, .4); g.boite(-1.7, 0, .9, 1.7, .95, 1.05); g.boite(-1.75, .95, .85, 1.75, 1.02, 1.15); for (const x of [-1.7, 1.7]) g.boite(x-.06, 0, -.4, x+.06, 1.3, 1.0); }));
  /* près de l'entrée : à gauche la chapelle des fonts, à droite l'autel des morts de 1914-1918 ; autel de la travée de la tour */
  g.dans(pose(-11.54, 0, travees[6]-.05, PI/2), () => fonts(mod, g)); g.dans(pose(11.54, 0, travees[6]-.05, -PI/2), () => autelMorts(mod, g)); g.dans(pose(-11.28, 0, 45.1, PI/2), () => autelTour(g)); g.dans(pose(11.28, 0, 45.1, -PI/2), () => tambourTour(g)); for (const s of [-1, 1]) g.dans(pose(s*4.65, 12.2, 42.05, PI), () => portillon(g));
  /* pupitres à missel de part et d'autre de l'entrée */ for (const s of [-1, 1]) g.dans(pose(s*1.7, 0, 37.6), () => { g.en(M.BOIS, () => { g.tour([[.05,.14],[.05,1.0],[.10,1.04]], 6); for (let k = 0; k < 3; k++) g.dans(pose(0, 0, 0, k*2*PI/3), () => g.decoupe([[0,.30],[.02,0],[.24,0],[.24,.20],[.17,.12],[.10,.30]], [], -.018, .018)); g.boite(-.22, 1.04, -.16, .22, 1.08, .16); for (const q of [-1, 1]) { g.boite(q*.22-.012, 1.04, -.16, q*.22+.012, 1.16, .16); g.boite(-.22, 1.04, q*.16-.012, .22, 1.16, q*.16+.012); } }); });
}

function sanctuaire(mod, g) {
  /* trois degrés à pans */
  for (let i = 0; i < 3; i++) { const e = (2-i)*.42, y = (i+1)*S/3; g.en(M.DALLES, () => g.prisme([[-4.75-e, -6.4], [-4.75-e, -4.6+e*.4], [-2.5-e*.6, -2.2+e], [2.5+e*.6, -2.2+e], [4.75+e, -4.6+e*.4], [4.75+e, -6.4]], y-S/3, y)); }
  g.en(M.DALLES, () => g.prisme([[-5.0,-6.3],[5.0,-6.3],[5.0,-15.9],[4.0,-19.2],[1.5,-21],[-1.5,-21],[-4.0,-19.2],[-5.0,-15.9]], 0, S));
  g.en(M.TAPIS, () => { g.boite(-1.35, S, -4.0, 1.35, S+.015, -2.2); for (let i = 0; i < 2; i++) g.boite(-1.35, 0, -2.2+i*.42, 1.35, S-(i+1)*S/3+.015, -1.78+i*.42+.012); g.boite(-1.35, 0, -1.4, 1.35, .015, -.6); g.boite(-1.5, S, -10.6, 1.5, S+.015, -7.4); });
  /* autel face au peuple, ambon à gauche, pupitre, siège du célébrant et tabourets à droite (vues à 360° de la croisée et du bras ouest) */
  g.dans(pose(0, S, -5.1), () => { autelPeuple(g); for (const x of [-1.22,-.98,-.74,.74,.98,1.22]) cierge(g, x, 1.032, -.28, .20, .12); g.en(M.METAL, () => { g.tour([[.09,0],[.09,.02],[.03,.08],[.02,.16]], 6, 0, 1.032, -.28); g.boite(-.014, 1.19, -.294, .014, 1.62, -.266); g.boite(-.12, 1.45, -.294, .12, 1.48, -.266); }); });
  g.dans(pose(-2.75, S, -3.55), () => { g.en(M.TAPIS, () => g.boite(-.55, 0, -1.0, .55, .012, .42)); ambon(g); }); g.dans(pose(3.05, S, -3.75, -.12), () => ambon(g, false));
  g.dans(pose(4.05, S, -5.05, -.55), () => siege(g)); g.dans(pose(4.62, S, -4.15, -.55), () => tabouret(g)); g.dans(pose(3.35, S, -5.75, -.55), () => tabouret(g));
  /* maître-autel de Klem et orgue de chœur adossé (autel.js) */
  g.dans(pose(0, S, -12.9), () => maitreAutel(mod, g)); g.dans(pose(0, S, -15.85, PI), () => orgueChoeur(mod, g));
  g.dans(pose(-5.3, 4.2, -4.72, .5), () => { g.en(M.BOIS, () => g.boite(-.6, 0, -.05, .6, 1.9, 0)); g.en(M.PEINT, () => g.boite(-.53, .07, 0, .53, 1.83, .02)); tableau(mod, 'int', g, 'epvre', 1.45, 0, .22, .04, 0); });
  /* ombrellino */
  g.dans(pose(-4.35, S, -10.9), () => { g.en(M.METAL, () => g.tige([0,0,0],[0,4.3,0],.025,5)); for (let i = 0; i < 12; i++) { const a = i/12*2*PI, b = (i+1)/12*2*PI, m = i%2 ? M.BLANC : M.TAPIS, P = (t, r, y) => [cos(t)*r, y, sin(t)*r]; g.en(m, () => { g.quad(P(a,.42,2.7), P(b,.42,2.7), P(b,.1,4.1), P(a,.1,4.1)); g.quad(P(a,.43,2.45), P(b,.43,2.45), P(b,.42,2.7), P(a,.42,2.7)); }); } });
}

