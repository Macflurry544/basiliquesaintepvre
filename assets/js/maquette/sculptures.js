/* Les sculptures modelées dans l'atelier (docs/maquette-atelier) : lecture du fichier et mise en place */
import * as THREE from 'three';
const S = new Map(); let gros = 1;
export async function chargeSculptures(leger = false) {
  if (S.size) return; gros = leger ? 1.5 : 1; await lire(`/assets/3d/figures${leger ? '-leger' : ''}.bin.gz?v=6`);
}
/* silhouettes de la visite libre : chargées seulement quand on y entre */
export const chargeFantomes = () => S.has('morey') ? Promise.resolve() : lire('/assets/3d/fantomes.bin.gz?v=1');
async function lire(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('sculptures'); let b = await r.arrayBuffer(); const u = new Uint8Array(b);
  if (u[0] === 31 && u[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4+n;
  for (const { n: nom, nv, ni, lo, hi } of T) {
    const q = new Uint8Array(b, o, 6*nv); o += 6*nv; const x = new Uint8Array(b, o, 3*ni); o += 3*ni; const m = new Uint8Array(b, o, nv); o += nv; const c = new Uint8Array(b.slice(o, o+nv)); o += nv;
    const p = new Float32Array(3*nv), N = new Float32Array(3*nv), k = new Int8Array(4*nv), I = new Uint32Array(ni);
    for (let a = 0; a < 3; a++) { let v = 0; const e = (hi[a]-lo[a])/8191; for (let i = 0; i < nv; i++) { const d = q[2*a*nv+i] | q[(2*a+1)*nv+i] << 8; v += d & 1 ? -(d+1)/2 : d/2; p[3*i+a] = lo[a]+v*e; } }
    let h = 0; for (let i = 0; i < ni; i++) { const d = x[i] | x[ni+i] << 8 | x[2*ni+i] << 16; I[i] = h-d; if (!d) h++; }
    for (let i = 0; i < ni; i += 3) { const A = 3*I[i], B = 3*I[i+1], C = 3*I[i+2], ux = p[B]-p[A], uy = p[B+1]-p[A+1], uz = p[B+2]-p[A+2], wx = p[C]-p[A], wy = p[C+1]-p[A+1], wz = p[C+2]-p[A+2], nx = uy*wz-uz*wy, ny = uz*wx-ux*wz, nz = ux*wy-uy*wx; for (const j of [A, B, C]) { N[j] += nx; N[j+1] += ny; N[j+2] += nz; } }
    for (let i = 0; i < nv; i++) { const l = 127/(Math.hypot(N[3*i], N[3*i+1], N[3*i+2]) || 1); k[4*i] = N[3*i]*l; k[4*i+1] = N[3*i+1]*l; k[4*i+2] = N[3*i+2]*l; k[4*i+3] = m[i]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('nm', new THREE.BufferAttribute(k, 4, false)); g.setAttribute('creux', new THREE.BufferAttribute(c, 1, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); S.set(nom, g);
  }
}
export const sculpture = nom => S.get(nom);
/* version regroupée (pas = finesse) et teintée d'une sculpture : 25 bronze, 26 chêne, 30 peinture à plat */
export function variante(nom, pas = 0, teinte = 0) {
  if (pas > .03) pas *= 1.5; pas *= gros; /* petites figures vues de loin */ if (!pas && !teinte) return S.get(nom); const cle = `${nom}@${pas}#${teinte}`; if (S.has(cle)) return S.get(cle); const s = S.get(nom); if (!s) return;
  const p = s.attributes.position.array, n = s.attributes.nm.array, c = s.attributes.creux.array, I = s.index.array, nv = n.length/4, R = new Uint32Array(nv), cl = new Map(), A = []; let m = 0;
  for (let i = 0; i < nv; i++) { const k = pas ? (Math.round(p[3*i]/pas)+512) + (Math.round(p[3*i+1]/pas)+512)*1024 + (Math.round(p[3*i+2]/pas)+512)*1048576 + (n[4*i] > 40 ? 1 : n[4*i] < -40 ? 2 : 0)*1073741824 + (n[4*i+2] < -20 ? 1 : 0)*4294967296 : i; let j = cl.get(k); if (j === undefined) { cl.set(k, j = m++); A.push([0,0,0,0,0,0,0,0,0]); } R[i] = j; const a = A[j]; for (let q = 0; q < 3; q++) { a[q] += p[3*i+q]; a[3+q] += n[4*i+q]; } a[6] += c[i]; a[7]++; a[8] = teinte && teinte !== 30 ? teinte : n[4*i+3]; }
  const P = new Float32Array(3*m), N = new Int8Array(4*m), C = new Uint8Array(m), J = []; A.forEach((a, j) => { if (teinte === 30) a[5] *= 9; const l = 127/(Math.hypot(a[3], a[4], a[5]) || 1); for (let q = 0; q < 3; q++) { P[3*j+q] = a[q]/a[7]; N[4*j+q] = a[3+q]*l; } N[4*j+3] = a[8]; C[j] = a[6]/a[7]; }); for (let i = 0; i < I.length; i += 3) { const x = R[I[i]], y = R[I[i+1]], z = R[I[i+2]]; if (x !== y && y !== z && x !== z) J.push(x, y, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('nm', new THREE.BufferAttribute(N, 4, false)); g.setAttribute('creux', new THREE.BufferAttribute(C, 1, true)); g.setIndex(J); g.computeBoundingSphere(); S.set(cle, g); return g;
}
/* place une sculpture dans le repère courant du lot g : repère libre, ou hauteur h, position et orientation */
export function poseM(mod, groupe, g, nom, m, pas = 0, teinte = 0) { const s = variante(nom, pas, teinte); if (s) mod.pose(groupe, `${nom}@${pas}#${teinte}`, s, g.r.clone().multiply(m)); return !!s; }
export const pose3 = (mod, groupe, g, nom, h, x = 0, y = 0, z = 0, ry = 0, pas = 0, teinte = 0) => poseM(mod, groupe, g, nom, new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(h, h, h)).setPosition(x, y, z), pas, teinte);
/* figure peinte sur un mur : la sculpture ramenée presque à plat, ses ombres gardées */
export const tableau = (mod, groupe, g, nom, h, x = 0, y = 0, z = 0, ry = 0) => poseM(mod, groupe, g, nom, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(h, h, h*.11)).multiply(new THREE.Matrix4().makeRotationY(ry)), .024, 30);
