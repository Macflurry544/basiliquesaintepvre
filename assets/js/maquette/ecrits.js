/* Les inscriptions de la basilique, relevées dans la monographie de 1890 (chap. du Trésor) et présentées à la page « Inscriptions ».
   Elles sont composées sur une seule planche, au chargement. Une case = 512 × 640. */
import * as THREE from 'three';
import { decorOrgue } from './peinture.js';
export const COL = 4, LIG = 6, CW = 512, CH = 640;
const T = {
  empereur: ['1867', 'En l’an de grâce mil huit cent soixante-sept, le vingt-deuxième jour d’octobre, à quatre heures après-midi, Sa Majesté Impériale, Royale, Apostolique', 'FRANÇOIS-JOSEPH', 'empereur d’Autriche et roi de Hongrie, pendant le séjour qu’elle a fait à Nancy, a daigné visiter l’église en construction de la paroisse Saint-Epvre…'],
  ossa: ['✝', 'OSSA INSIGNIA', 'in hujus ecclesiæ fundamentis inventa et pie recollecta hic deposuit', 'JOSEPHUS TROUILLET', 'rector.'],
  consecration: ['✝', 'Cette insigne église', 'SAINT-EPVRE DE NANCY', 'érigée sur l’emplacement d’une très antique église tombant en ruines, enrichie des privilèges de basilique romaine par N. S. Père le pape Pie IX, a été solennellement consacrée par notre révérendissime seigneur Joseph-Alfred, évêque de Nancy et de Toul… le 7 juillet, l’an de grâce', '1875'],
  pays: ['NOMINA EORUM', 'in perpetuum vivent', 'FRANCE — AUTRICHE — ITALIE — ALLEMAGNE — BELGIQUE — LUXEMBOURG — ALSACE — HOLLANDE — LORRAINE — SUISSE — IRLANDE — HONGRIE — SAVOIE', 'et apud Dominum est merces eorum'],
  cures: ['LES CURÉS', 'de Saint-Epvre', '1594', 'Jean Frottier', '…', '1865', 'Mgr Joseph Trouillet', 'Ô vous dont la mémoire est en bénédiction, souvenez-vous de votre troupeau'],
  sacristie: ['Sacristie'],
  morts: ['1914 — 1918'],
  trouillet: ['MONSEIGNEUR', 'TROUILLET', 'Protonotaire apostolique', 'curé de Saint-Epvre'],
  merklin: ['SOCIÉTÉ ANONYME', 'MERKLIN — SCHÜTZE']
};
/* les quarante-quatre tirants du grand orgue, dans l'ordre de la console (photographies de l'Inventaire des orgues) ; * : positif */
const JEUX = ['*Salicional|8', '*Principal|8', '*Flûte|harm.|4', '*Rohrflûte|8', '*Bourdon|16', 'Bourdon|16', 'Dulciana|8', 'Flûte|octaviante|4', 'Flûte|harm.|8', 'Montre|8', 'Principal|16', 'Flûte|harm.|8', 'Voix céleste|8', 'Bourdon|8', 'Flûte|octaviante|4', 'Gambe|8', 'Bourdon|8', 'Grosse|flûte|16', 'Soubasse|16', 'Octave|basse|8', 'Flûte|4', 'Violoncelle|8',
  'Quinte flûte|3', '*Gambe|8', '*Prestant|4', '*Clochette', '*Clarinette|8', '*Trompette|8', 'Gambe|8', 'Gd cornet', 'Fourniture', 'Clairon|4', 'Trompette|8', 'Bombarde|16', 'Prestant|4', 'Flageolet|2', 'Basson|et|hautbois|8', 'Trompette|harm.|8', 'Basson|16', 'Voix humaine|8', 'Trompette|8', 'Clairon|4', 'Bombarde|16', 'Soubasse|32'];
const PEDALES = ['Trémolo', 'Réunion|du récit|au positif', 'Réunion|du positif|au pédalier', 'Réunion|du gd orgue|au pédalier', 'Réunion|du récit|au pédalier', 'Réunion|du positif|au gd orgue', 'Réunion|du gd orgue|à la machine', 'Réunion|du récit|au gd orgue', 'Réunion|du récit|octave grave', 'Appel des|combinaisons|positif', 'Appel des|combinaisons|gd orgue', 'Appel des|combinaisons|récit', 'Appel des|combinaisons|pédalier', 'Pédale de|forte général'];
/* repères dans la planche : (a, b) de −½ à ½ autour du centre de l'étiquette */
export const uvJeu = (i, a, b) => [((i%11+.5)*2048/11+a*150)/2048, 1-(3+((i/11|0)+.5)/4-b*150/CH)/LIG];
export const uvPedale = (i, a, b) => [(2+(i%2+.5+a*.94)/2)/COL, 1-(2+((i/2|0)+.5-b*.9)/7)/LIG];
/* décor peint : il occupe les deux derniers rangs, sur fond transparent (voir rendu.js) */
export const uvDecor = (u, v) => [u, 1-(4+v*2)/LIG];
export const ECRITS = Object.keys(T);
/* hauteur utile de la case, en fraction : les cartels allongés n'en prennent qu'une bande */
const BANDE = { merklin: .32, sacristie: .267, morts: .075, trouillet: .622 };
export function planche() {
  const c = document.createElement('canvas'); c.width = COL*CW; c.height = LIG*CH; const x = c.getContext('2d'); x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, c.width, c.height);
  ECRITS.forEach((k, i) => { const X = i%COL*CW, Y = (i/COL|0)*CH, L = T[k], sombre = k === 'merklin', Hb = CH*(BANDE[k] || 1), nu = Hb < CH*.3; x.fillStyle = sombre ? '#262626' : '#f4f4f4'; x.fillRect(X, Y, CW, CH); x.strokeStyle = x.fillStyle = sombre ? '#e8e8e8' : '#1c1c1c'; x.lineWidth = 4; if (!nu) x.strokeRect(X+20, Y+20, CW-40, Hb-40); x.lineWidth = 1.5; if (!nu) x.strokeRect(X+30, Y+30, CW-60, Hb-60); x.textAlign = 'center'; x.textBaseline = 'middle';
    /* la plus grande taille qui tient dans la case */
    let e = 1.5, R; do { e -= .05; R = []; for (const t of L) { const grand = t.length < 26 && (t === t.toUpperCase() || t.length < 3), s = (grand ? 46 : 33)*e; x.font = `${grand ? 600 : 400} ${s}px Georgia, "Times New Roman", serif`; let l = ''; for (const m of t.split(' ')) { if (l && x.measureText(l+' '+m).width > CW-96) { R.push([l, s, grand]); l = m; } else l = l ? l+' '+m : m; } R.push([l, s, grand]); R.push(['', s*.28, false]); } R.pop(); } while (e > .4 && (R.reduce((a, r) => a+r[1]*1.24, 0) > (nu ? Hb*1.25 : Hb-100) || R.some(r => { x.font = `${r[2] ? 600 : 400} ${r[1]}px Georgia, serif`; return x.measureText(r[0]).width > CW-84; })));
    let y = Y+Hb/2-R.reduce((a, r) => a+r[1]*1.24, 0)/2; for (const [l, s, g] of R) { y += s*.62; if (l) { x.font = `${g ? 600 : 400} ${s}px Georgia, "Times New Roman", serif`; x.fillText(l, X+CW/2, y); } y += s*.62; } });
  x.fillStyle = '#ffffff'; x.fillRect(0, 3*CH, 2048, 3*CH); x.textAlign = 'center'; x.textBaseline = 'middle';
  const lignes = (L, X, Y, lmax, h) => { let s = h; do { s -= 1; x.font = `700 ${s}px Georgia, "Times New Roman", serif`; } while (L.some(l => x.measureText(l).width > lmax) || L.length*s*1.02 > h*2.3); L.forEach((l, i) => x.fillText(l, X, Y+(i-(L.length-1)/2)*s*1.04)); };
  JEUX.forEach((n, i) => { const p = n[0] === '*', X = (i%11+.5)*2048/11, Y = 3*CH+((i/11|0)+.5)*CH/4; x.fillStyle = p ? '#c4c4c4' : '#f8f8f8'; x.fillRect(X-90, Y-79, 180, 158); x.fillStyle = '#161616'; lignes(n.replace('*', '').toUpperCase().split('|'), X, Y+4, 122, 46); });
  PEDALES.forEach((n, i) => { const X = (2+(i%2+.5)/2)*CW, Y = (2+((i/2|0)+.5)/7)*CH; x.fillStyle = '#f8f8f8'; x.fillRect(X-128, Y-45, 256, 90); x.fillStyle = '#161616'; lignes(n.toUpperCase().split('|'), X, Y, 178, 29); });
  decorOrgue(x, 0, 4*CH, 2048);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
}
/* pose une inscription : mat = repère du mur, centre (x, y), largeur w ; hauteur = 1,25 w (ou h) */
export function ecrit(mod, mat, nom, x, y, w, h = w*CH/CW) { const i = ECRITS.indexOf(nom), X = i%COL, Y = i/COL|0; if (i < 0) return; mod.vitre(mat, [[x-w/2, y-h/2], [x+w/2, y-h/2], [x+w/2, y+h/2], [x-w/2, y+h/2]], (a, b) => [(X+(a-x)/w+.5)/COL, 1-(Y+(.5-(b-y)/h)*(BANDE[nom] || 1))/LIG], 27); }
