/* Modelage en volume : champs de distance, puis peau en facettes (« surface nets »). Unité : la hauteur du personnage. */
export const { PI, cos, sin, abs, min, max, sqrt, hypot, exp, pow, floor, atan2 } = Math;
export const borne = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, pas = (a, b, x) => { const t = borne((x-a)/(b-a)); return t*t*(3-2*t); }, mel = (a, b, t) => a+(b-a)*t;
export const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], add = (a, b, k = 1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k], dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], long = a => hypot(a[0], a[1], a[2]), uni = a => { const l = long(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }, vec = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
/* unions et creux adoucis */
export const joint = (a, b, k) => { const h = max(k-abs(a-b), 0)/k; return min(a, b)-h*h*k*.25; }, creuse = (a, b, k) => -joint(a, -b, k), coupe = (a, b, k = .004) => -joint(-a, -b, k);
/* hasard fixe */
export const alea = n => { const s = sin(n*127.1+311.7)*43758.5453; return s-floor(s); };
export const bruit = x => { const i = floor(x), f = x-i, u = f*f*(3-2*f); return mel(alea(i), alea(i+1), u); };
/* formes : (x, y, z) → distance */
export const bille = (c, r) => (x, y, z) => hypot(x-c[0], y-c[1], z-c[2])-r;
export const oeuf = (c, r, ax = null) => { const q = min(r[0], r[1], r[2]); return (x, y, z) => { let a = x-c[0], b = y-c[1], d = z-c[2]; if (ax) { const p = [a, b, d]; a = dot(p, ax[0]); b = dot(p, ax[1]); d = dot(p, ax[2]); } const k0 = hypot(a/r[0], b/r[1], d/r[2]), k1 = hypot(a/(r[0]*r[0]), b/(r[1]*r[1]), d/(r[2]*r[2])); return k1 < 1e-9 ? -q : k0*(k0-1)/k1; }; };
export const os = (a, b, r0, r1 = r0) => { const u = sub(b, a), l2 = dot(u, u) || 1e-9; return (x, y, z) => { const t = borne(((x-a[0])*u[0]+(y-a[1])*u[1]+(z-a[2])*u[2])/l2); return hypot(x-a[0]-u[0]*t, y-a[1]-u[1]*t, z-a[2]-u[2]*t)-mel(r0, r1, t); }; };
export const pave = (c, d, ax = [[1,0,0],[0,1,0],[0,0,1]], r = .002) => (x, y, z) => { const p = [x-c[0], y-c[1], z-c[2]], a = abs(dot(p, ax[0]))-d[0]+r, b = abs(dot(p, ax[1]))-d[1]+r, e = abs(dot(p, ax[2]))-d[2]+r; return hypot(max(a,0), max(b,0), max(e,0))+min(max(a, b, e), 0)-r; };
export const tore = (c, n, R, r) => { n = uni(n); return (x, y, z) => { const p = [x-c[0], y-c[1], z-c[2]], h = dot(p, n), q = sqrt(max(0, dot(p, p)-h*h)); return hypot(q-R, h)-r; }; };
export const uniond = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = k ? joint(d, f[i](x, y, z), k) : min(d, f[i](x, y, z)); return d; };
/* repère : axe principal d, sens avant n */
export const base = (d, n) => { const y = uni(d); let x = uni(vec(y, n)); const z = vec(x, y); return [x, y, z]; };
/* fil souple passant par des points */
export const lien = (pts, r, r1 = r) => { const n = pts.length-1, o = []; for (let i = 0; i < n; i++) o.push(os(pts[i], pts[i+1], mel(r, r1, i/n), mel(r, r1, (i+1)/n))); return uniond(0, ...o); };
export const souple = (p, k = 6) => { const n = p.length, o = []; for (let i = 0; i < n-1; i++) { const q = j => p[max(0, min(n-1, j))], [a, b, c, d] = [q(i-1), q(i), q(i+1), q(i+2)]; for (let j = 0; j < k; j++) { const t = j/k; o.push([0,1,2].map(m => .5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t))); } } o.push(p[n-1]); return o; };

/* peau du volume f dans la boîte [lo, hi], maille e */
export function peau(f, lo, hi, e) {
  const N = [0,1,2].map(i => Math.ceil((hi[i]-lo[i])/e)+1), [nx, ny, nz] = N, sx = nx, sxy = nx*ny, D = new Float32Array(nx*ny*nz).fill(9), B = 5;
  /* par blocs : on ne calcule finement que près de la surface */
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(lo[0]+(i+B/2)*e, lo[1]+(j+B/2)*e, lo[2]+(k+B/2)*e), loin = abs(c) > B*e*2.8;
    for (let c2 = k; c2 < min(nz, k+B); c2++) for (let b = j; b < min(ny, j+B); b++) for (let a = i; a < min(nx, i+B); a++) D[a+b*sx+c2*sxy] = loin ? c : f(lo[0]+a*e, lo[1]+b*e, lo[2]+c2*e);
  }
  const V = [], I = [], id = new Int32Array(nx*ny*nz).fill(-1), co = [0, 1, sx, sx+1, sxy, sxy+1, sxy+sx, sxy+sx+1], ar = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for (let k = 0; k < nz-1; k++) for (let j = 0; j < ny-1; j++) for (let i = 0; i < nx-1; i++) {
    const o = i+j*sx+k*sxy; let m = 0; for (let c = 0; c < 8; c++) if (D[o+co[c]] < 0) m |= 1<<c; if (!m || m === 255) continue;
    let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of ar) { const da = D[o+co[a]], db = D[o+co[b]]; if ((da < 0) === (db < 0)) continue; const t = da/(da-db); X += (a&1)+((b&1)-(a&1))*t; Y += (a>>1&1)+((b>>1&1)-(a>>1&1))*t; Z += (a>>2)+((b>>2)-(a>>2))*t; n++; }
    id[o] = V.length/3; V.push(lo[0]+(i+X/n)*e, lo[1]+(j+Y/n)*e, lo[2]+(k+Z/n)*e);
  }
  const q = (a, b, c, d, s) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz-1; k++) for (let j = 1; j < ny-1; j++) for (let i = 1; i < nx-1; i++) { const o = i+j*sx+k*sxy, s = D[o] < 0;
    if (s !== D[o+1] < 0) q(id[o], id[o-sx], id[o-sx-sxy], id[o-sxy], s); if (s !== D[o+sx] < 0) q(id[o], id[o-sxy], id[o-1-sxy], id[o-1], s); if (s !== D[o+sxy] < 0) q(id[o], id[o-1], id[o-1-sx], id[o-sx], s); }
  return { V, I };
}

/* amincir un personnage : le corps se resserre, la tête, les mains et les objets (ancre a) se déplacent sans se déformer */
export const mince = (L, k = .84, kz = .92) => L.map(o => { if (o.a !== undefined) { const d = o.a*(k-1), w = (o.b || 0)*(kz-1); return { ...o, f: (x, y, z) => o.f(x-d, y, z-w), lo: [o.lo[0]+d, o.lo[1], o.lo[2]+w], hi: [o.hi[0]+d, o.hi[1], o.hi[2]+w] }; } return { ...o, f: (x, y, z) => o.f(x/k, y, z/kz)*k, lo: [o.lo[0]*k, o.lo[1], o.lo[2]*kz], hi: [o.hi[0]*k, o.hi[1], o.hi[2]*kz] }; });
