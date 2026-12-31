/* Cotes de Saint-Epvre, en mètres, relevées sur les planches de Prosper Morey (1890) et recoupées avec le nuage LiDAR de l'IGN.
   Y = 0 au pavé de la nef ; X à droite en regardant le chœur ; Z vers la façade ; origine à la croisée. */
import * as THREE from 'three';
export const SOL = -1.9, PAS = 5.03, X1 = 5.56, X2 = 12.2, ZF = 49.4, XT = 19.3;
export const pilesNef = Array.from({ length: 8 }, (_, k) => 5.5 + k*PAS);
export const travees = Array.from({ length: 7 }, (_, k) => 5.5 + (k+.5)*PAS);
/* rond-point : piles du chœur puis colonnes de l'abside (côté droit) */
export const absD = [[5.56, -5.5], [5.56, -11], [5.56, -15.9], [4.5, -19.5], [1.65, -21.6]];
export const abside = [...absD, ...absD.slice().reverse().map(([x, z]) => [-x, z])];
/* déambulatoire et chapelles */
export const chap = [
  [[12.3, -16.1], [15.5, -19.15], [14.4, -22.9], [10.25, -23.6]],
  [[10.25, -23.6], [10.7, -27.8], [7.7, -30], [3.8, -28.1]],
  [[3.8, -28.1], [2, -31.7], [-2, -31.7], [-3.8, -28.1]],
  [[-3.8, -28.1], [-7.7, -30], [-10.7, -27.8], [-10.25, -23.6]],
  [[-10.25, -23.6], [-14.4, -22.9], [-15.5, -19.15], [-12.3, -16.1]]
];
/* repère d'un pan de mur allant de a à b (x, z), sa face +z locale tournée à l'opposé de c */
export function pan(a, b, c = [0, -12]) {
  const mx = (a[0]+b[0])/2, mz = (a[1]+b[1])/2, L = Math.hypot(b[0]-a[0], b[1]-a[1]); let nx = -(b[1]-a[1])/L, nz = (b[0]-a[0])/L;
  if (nx*(mx-c[0]) + nz*(mz-c[1]) < 0) { nx = -nx; nz = -nz; }
  return { m: new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(mx, 0, mz), L, nx, nz, mx, mz };
}
export const decale = (c, d, o = [0, -15]) => c.map(([x, z]) => { const l = Math.hypot(x-o[0], z-o[1]) || 1; return [x+(x-o[0])/l*d, z+(z-o[1])/l*d]; });
