// Petit moteur 3D au trait (WebGL2), en vue isométrique : aplats doux, arêtes fines, ombres portées nettes.
// Un seul contexte dessine tous les cubes ; chaque cube est ensuite copié dans son propre canvas.
const GL = (() => {
  const toile = document.createElement('canvas'), gl = toile.getContext('webgl2', { antialias: true, alpha: true }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
  const VS = `layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in vec2 uv;uniform mat4 P,M;uniform float pousse,horizon;out float va;invariant gl_Position;out vec3 vp,vn;out vec4 vc;out vec2 vu;
    void main(){vec4 w=M*vec4(p,1.);if(w.y>1.5){float k=clamp(pousse*1.15-clamp((w.x+w.z)/1000.,0.,1.)*.15,0.,1.);k=k*k*k*(k*(k*6.-15.)+10.);w.y=w.y*k-(1.-k)*3.;}va=1.;if(horizon>=0.){float r=clamp(horizon*1.9-length(w.xz-250.)/900.*.9,0.,1.);r=r*r*(3.-2.*r);va=r;if(w.y>.9)w.y=w.y*r-(1.-r)*5.;}vp=w.xyz;vn=mat3(M)*n;vc=c;vu=uv;gl_Position=P*w;}`;
  const MASQUE = `uniform float horizon;uniform vec2 taille,bords;in float va;float voile(){if(horizon<0.)return 1.;vec2 q=gl_FragCoord.xy/taille*2.-1.;q.y*=q.y>0.?bords.x:bords.y;float m=va*(1.-smoothstep(.6,1.,length(q)));vec2 g=floor(gl_FragCoord.xy/1.6);float b=fract(sin(dot(g,vec2(41.32,289.17)))*24634.63);return smoothstep(-.22,.22,m-.04-b*.86)*smoothstep(0.,.12,m);}`;   // le décor se fond dans la page
  const plein = prog(VS, MASQUE + `in vec3 vp,vn;in vec4 vc;in vec2 vu;uniform mat4 O;uniform vec3 L,oeil,LUM,OMB,ENC;uniform sampler2DShadow S;uniform vec4 lampes[8];uniform vec3 teinte;uniform int nl;uniform float lueur;out vec4 o;
    float g1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){float k=1.,gris=dot(vc.rgb,vec3(.3,.55,.15));vec3 feu=mix(vec3(.93,.36,.06),vec3(1.,.64,.27),smoothstep(.25,1.,gris));
      float a=voile();if(a<.004)discard;if(lueur>.5){o=vc.a>.5?vec4(feu*a,1.):vec4(0.,0.,0.,1.);return;}
      vec3 g=normalize(cross(dFdx(vp),dFdy(vp)));if(dot(g,oeil-vp)<0.)g=-g;vec3 n=normalize(vn);if(dot(n,g)<0.)n=-n;
      vec3 q=(O*vec4(vp+g*1.6,1.)).xyz*.5+.5;float s=1.;
      if(all(greaterThan(q,vec3(.001)))&&all(lessThan(q,vec3(.999)))){s=0.;vec2 e=1./vec2(textureSize(S,0));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(S,vec3(q.xy+vec2(i,j)*e*.8,q.z-.0006));s=smoothstep(.3,.7,s/9.);}
      float f=dot(n,L),w=fwidth(f)+.001;s*=smoothstep(-w,w,f-.03);
      vec3 b=vc.a>.5?feu:vec3(1.,.988,.97)*mix(.74,1.,smoothstep(.2,.9,gris)),t=vc.a>.5?b:b*mix(OMB,LUM,s)*(1.-.05*abs(n.x));
      if(vc.a<.5){float m=0.;for(int i=0;i<nl;i++){vec3 v=lampes[i].xyz-vp;float d=length(v),q=max(0.,1.-d/lampes[i].w);m+=q*q*(.45+.55*max(0.,dot(n,v/d)));}m=1.-exp(-1.7*m);t=mix(t,b*teinte,m);
        if(gris<0.){float r=pow(1.-abs(dot(n,normalize(oeil-vp))),2.2);t=mix(vec3(.17,.115,.12)*mix(.8,1.,s),vec3(1.,.70,.42),clamp(r*(.22+.75*m),0.,1.));}}   // silhouettes (teinte négative) : sombres, à contre-jour, un liseré du côté des lampes
      
      vec2 e=gl_FragCoord.xy/taille;if(vc.a<.5)t=mix(t,vec3(.93,.92,.90),.10*smoothstep(.55,1.5,e.x+e.y*.8));t+=(g1(floor(gl_FragCoord.xy/1.5))-.5)*.045;o=vec4(mix(ENC,t,k)*a,a);}`);
  const ombre = prog(VS, `in vec3 vp,vn;in vec4 vc;in vec2 vu;out vec4 o;void main(){o=vec4(1.);}`);
  const trait = prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 m;uniform mat4 P,M;uniform float pousse,horizon;uniform vec3 oeil;out float d,va;
    void main(){vec4 w=M*vec4(p,1.);if(w.y>1.5){float k=clamp(pousse*1.15-clamp((w.x+w.z)/1000.,0.,1.)*.15,0.,1.);k=k*k*k*(k*(k*6.-15.)+10.);w.y=w.y*k-(1.-k)*3.;}va=1.;if(horizon>=0.){float r=clamp(horizon*1.9-length(w.xz-250.)/900.*.9,0.,1.);r=r*r*(3.-2.*r);va=r;if(w.y>.9)w.y=w.y*r-(1.-r)*5.;}vec3 v=oeil-w.xyz;d=length(v);if(dot(n,n)>0.&&dot(mat3(M)*n,oeil)*dot(mat3(M)*m,oeil)>0.){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=P*w;gl_Position.z-=.0007;}`,
    MASQUE + `in float d;uniform vec3 ENC;out vec4 o;void main(){o=vec4(ENC*.86,.86)*voile()+d*0.;}`);
  const T = matchMedia('(pointer:coarse)').matches ? 2048 : 4096, carte = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, carte); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, T, T);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const cible = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, cible); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, carte, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const N = 288, toiles = [0,1,2,3].map(i => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (!i) { const z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, N, N); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f }; });
  const ECRAN = `out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}`, vide = gl.createVertexArray();
  const flou = prog(ECRAN, `in vec2 q;uniform sampler2D A;uniform vec2 pas;out vec4 o;void main(){vec3 c=vec3(0.);float z=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/30.);c+=texture(A,q+pas*float(i)).rgb*g;z+=g;}o=vec4(c/z,1.);}`);
  const pose = prog(ECRAN, `in vec2 q;uniform sampler2D A,B;uniform float force;out vec4 o;float g1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=(texture(A,q).rgb*.7+texture(B,q).rgb*2.3)*force*vec3(1.,.70,.42);c=1.-exp(-c);c=max(vec3(0.),c*(1.+(g1(gl_FragCoord.xy)-.5)*.12)-.002);o=vec4(c,max(c.r,max(c.g,c.b)));}`);
  function rayonner(force, w, h, zoom) {
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vide); gl.viewport(0, 0, N, N); gl.useProgram(flou.p); gl.uniform1i(flou.u.A, 1); gl.activeTexture(gl.TEXTURE1);
    for (const [de, vers, x, y] of [[0,1,1/N,0],[1,2,0,1/N],[2,1,3.4/N,0],[1,3,0,3.4/N]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, toiles[vers].f); gl.bindTexture(gl.TEXTURE_2D, toiles[de].t); gl.uniform2f(flou.u.pas, x/zoom, y/zoom); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(pose.p); gl.uniform1i(pose.u.A, 1); gl.uniform1i(pose.u.B, 2); gl.uniform1f(pose.u.force, force); gl.bindTexture(gl.TEXTURE_2D, toiles[2].t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, toiles[3].t);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
  }
  const lot = (v, tailles) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const pas = tailles.reduce((x, y) => x + y) * 4; let o = 0; tailles.forEach((t, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, t, gl.FLOAT, false, pas, o); o += t*4; }); gl.bindVertexArray(null); return { a, n: v.length * 4 / pas }; };
  const ID = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1], envoie = s => { s.gpu = { plein: lot(s.plein, [3,3,4,2]), coque: lot(s.coque, [3,3,4,2]), masque: lot(s.masque, [3,3,4,2]), seg: lot(s.seg, [3,3,3]) }; s.plein = s.coque = s.masque = s.seg = null; };
  const trace = (l, m = gl.TRIANGLES) => { if (l.n) { gl.bindVertexArray(l.a); gl.drawArrays(m, 0, l.n); } };
  function matriceOmbre(L, [a, b]) {                          // vue orthographique depuis le soleil
    const n = v => { const l = Math.hypot(...v); return v.map(x => x/l); }, x = (p, q) => [p[1]*q[2]-p[2]*q[1], p[2]*q[0]-p[0]*q[2], p[0]*q[1]-p[1]*q[0]], u = n(x([0,1,0], L)), v = x(L, u), ax = [u, v, L.map(k => -k)], mi = [1e9,1e9,1e9], ma = [-1e9,-1e9,-1e9];
    for (let i = 0; i < 8; i++) { const p = [i&1 ? a[0] : b[0], i&2 ? a[1] : b[1], i&4 ? a[2] : b[2]]; ax.forEach((e, j) => { const d = e[0]*p[0] + e[1]*p[1] + e[2]*p[2]; mi[j] = Math.min(mi[j], d); ma[j] = Math.max(ma[j], d); }); }
    const m = new Array(16).fill(0); m[15] = 1; ax.forEach((e, j) => { const k = 2/(ma[j]-mi[j]); m[j] = e[0]*k; m[4+j] = e[1]*k; m[8+j] = e[2]*k; m[12+j] = -(ma[j]+mi[j])/(ma[j]-mi[j]); }); return m;
  }
  function iso(s, w, h, lacet, zoom) {                              // cadre le cube dans son image
    const a = Math.PI/4 + lacet, p = .58, D = [Math.cos(p)*Math.sin(a), Math.sin(p), Math.cos(p)*Math.cos(a)], R = [Math.cos(a), 0, -Math.sin(a)], U = [-Math.sin(p)*Math.sin(a), Math.cos(p), -Math.sin(p)*Math.cos(a)], dot = (u, v) => u[0]*v[0] + u[1]*v[1] + u[2]*v[2], [A, B] = s.tour3, a0 = Math.PI/4, R0 = [Math.cos(a0), 0, -Math.sin(a0)], U0 = [-Math.sin(p)*Math.sin(a0), Math.cos(p), -Math.sin(p)*Math.cos(a0)];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { const q = [i&1 ? A[0] : B[0], i&2 ? A[1] : B[1], i&4 ? A[2] : B[2]], x = dot(R0, q), y = dot(U0, q); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const m = [(A[0]+B[0])/2, 0, (A[2]+B[2])/2], k = 2 * .95 / zoom / Math.max((x1-x0)/w, (y1-y0)/h), kx = k/w, ky = k/h, cx = dot(R, m), cv = (y0+y1)/2 - dot(U0, m) + dot(U, m), F = 2500;
    return { P: [R[0]*kx, U[0]*ky, -D[0]/F, 0, R[1]*kx, U[1]*ky, -D[1]/F, 0, R[2]*kx, U[2]*ky, -D[2]/F, 0, -cx*kx, -cv*ky, 0, 1], oeil: D.map(q => q*60000) };
  }
  const LUM = [.985, .97, .95], OMB = [.43, .405, .40], ENC = [.25, .20, .19];
  let grandVu = 0;
  function rendre(s, w, h, { lacet = 0, soleil = s.soleil, pousse = 1, t = 0, zoom = 1, horizon = 0, bords = [1, 1] } = {}) {
    const vantaux = s.mobiles.map(m => [m, m.bouge(t)]), fond = [0, 0, 0], efface = true, lampes = s.lampes.map((l, i) => [l[0], l[1], l[2], l[3] * pousse * pousse * (l[4] ? l[4](t) : 1 + .03*Math.sin(t*6.3 + i*2) + .02*Math.sin(t*11.7 + i))]).filter(l => l[3] > 1), teinte = [1.10, .60, .24], tons = [LUM, OMB, ENC];
    if (!s.gpu) envoie(s); for (const [m] of vantaux) if (!m.gpu) { m.gpu = { plein: lot(m.plein, [3,3,4,2]), seg: lot(m.seg, [3,3,3]) }; m.plein = m.seg = null; }
    // la toile garde la plus grande taille utile : la redimensionner à chaque cube coûte cher
    if (w*h*1.6 >= toile.width*toile.height) grandVu = performance.now(); if (w > toile.width || h > toile.height) { toile.width = Math.max(w, toile.width); toile.height = Math.max(h, toile.height); } else if (performance.now() - grandVu > 1500) { toile.width = w; toile.height = h; grandVu = performance.now(); }
    const D = horizon > 0 && s.autour, loin = D ? D.mobiles.map(m => [m, m.bouge(t)]) : []; if (D && !D.gpu) { envoie(D); for (const [m] of loin) { m.gpu = { plein: lot(m.plein, [3,3,4,2]), seg: lot(m.seg, [3,3,3]) }; m.plein = m.seg = null; } }
    const g = Math.min(1, horizon*2), O = matriceOmbre(soleil, D ? [s.bornes[0].map((q, i) => i === 1 ? q : q - 240*g), s.bornes[1].map((q, i) => i === 1 ? q : q + 380*g)] : s.bornes), { P: pr, oeil } = iso(s, w, h, lacet, zoom);
    const decor = (u, f) => { gl.uniform1f(u.horizon, horizon); f(D, ID); for (const [v, m] of loin) f(v, m); gl.uniform1f(u.horizon, -1); };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.useProgram(ombre.p); gl.bindFramebuffer(gl.FRAMEBUFFER, cible); gl.viewport(0, 0, T, T); gl.clear(gl.DEPTH_BUFFER_BIT); gl.polygonOffset(1.5, 2); gl.uniformMatrix4fv(ombre.u.P, false, O); gl.uniform1f(ombre.u.horizon, -1); gl.uniform1f(ombre.u.pousse, pousse); gl.uniformMatrix4fv(ombre.u.M, false, ID);
    trace(s.gpu.plein); trace(s.gpu.masque); for (const [v, m] of vantaux) { gl.uniformMatrix4fv(ombre.u.M, false, m); trace(v.gpu.plein); }
    if (D) decor(ombre.u, (v, m) => { gl.uniformMatrix4fv(ombre.u.M, false, m); trace(v.gpu.plein); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.DEPTH_BUFFER_BIT | (efface ? gl.COLOR_BUFFER_BIT : 0)); gl.polygonOffset(1, 1.5);
    const p = plein, u = p.u; gl.useProgram(p.p); gl.uniformMatrix4fv(u.P, false, pr); gl.uniform1f(u.pousse, pousse); gl.uniformMatrix4fv(u.O, false, O); gl.uniformMatrix4fv(u.M, false, ID); gl.uniform3fv(u.L, soleil); gl.uniform2f(u.taille, N, N); gl.uniform2f(u.bords, ...bords); gl.uniform1f(u.horizon, -1); gl.uniform3f(u.oeil, ...oeil); gl.uniform3fv(u.LUM, tons[0]); gl.uniform3fv(u.OMB, tons[1]); gl.uniform3fv(u.ENC, tons[2]); gl.uniform3fv(u.teinte, teinte);
    gl.uniform1i(u.S, 0); gl.uniform1i(u.nl, lampes.length); if (lampes.length) gl.uniform4fv(u.lampes, lampes.flat()); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, carte);
    const tout = () => { gl.uniformMatrix4fv(u.M, false, ID); trace(s.gpu.coque); trace(s.gpu.plein); for (const [v, m] of vantaux) { gl.uniformMatrix4fv(u.M, false, m); trace(v.gpu.plein); } };
    gl.uniform1f(u.lueur, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, toiles[0].f); gl.viewport(0, 0, N, N); gl.clearColor(0, 0, 0, 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); tout(); const pan = (v, m) => { gl.uniformMatrix4fv(u.M, false, m); if (v.gpu.coque) trace(v.gpu.coque); trace(v.gpu.plein); }; if (D) decor(u, pan); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.uniform2f(u.taille, w, h); gl.uniform1f(u.lueur, 0); tout();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(trait.p); gl.uniformMatrix4fv(trait.u.P, false, pr); gl.uniform1f(trait.u.horizon, -1); gl.uniform2f(trait.u.taille, w, h); gl.uniform2f(trait.u.bords, ...bords); gl.uniform1f(trait.u.pousse, pousse); gl.uniformMatrix4fv(trait.u.M, false, ID); gl.uniform3f(trait.u.oeil, ...oeil); gl.uniform3fv(trait.u.ENC, tons[2]);
    trace(s.gpu.seg, gl.LINES); for (const [v, m] of vantaux) { gl.uniformMatrix4fv(trait.u.M, false, m); trace(v.gpu.seg, gl.LINES); }
    if (D) {                                                   // le décor : la profondeur d'abord, puis les aplats et les traits, fondus sur la page
      gl.colorMask(false, false, false, false); gl.useProgram(ombre.p); gl.uniformMatrix4fv(ombre.u.P, false, pr); decor(ombre.u, (v, m) => { gl.uniformMatrix4fv(ombre.u.M, false, m); if (v.gpu.coque) trace(v.gpu.coque); trace(v.gpu.plein); });
      gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.useProgram(plein.p); decor(u, pan); gl.useProgram(trait.p); decor(trait.u, (v, m) => { gl.uniformMatrix4fv(trait.u.M, false, m); trace(v.gpu.seg, gl.LINES); }); gl.depthFunc(gl.LESS);
    }
    rayonner((s.force || 1) * pousse, w, h, zoom);
  }
  return { toile, rendre };
})();

// ---------- construire en volumes ----------
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; }, croix = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], moins = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
class Volume {
  constructor(cadre, soleil = [.34, .72, .6]) { this.plein = []; this.coque = []; this.masque = []; this.seg = []; this.lampes = []; this.mobiles = []; this.parent = null; this.ou = 'plein'; this.soleil = unit(soleil); this.tour3 = cadre; this.bornes = [[-60, -60, -60], [620, 720, 620]]; this.r = [[0,0,0],[1,0,0],[0,1,0],[0,0,1]]; this.mat = [1,1,1,0]; }
  pt(x, y, z) { const [o, a, b, d] = this.r; return [o[0]+a[0]*x+b[0]*y+d[0]*z, o[1]+a[1]*x+b[1]*y+d[1]*z, o[2]+a[2]*x+b[2]*y+d[2]*z]; }
  dir(v) { return moins(this.pt(...v), this.r[0]); }
  repere(o, x, y, z, fn) { const g = this.r; this.r = [this.pt(...o), this.dir(x), this.dir(y), this.dir(z)]; fn(this); this.r = g; return this; }
  pose(x, y, z, fn, ry = 0, rz = 0, e = 1) { const a = Math.cos(ry)*e, b = Math.sin(ry)*e, p = Math.cos(rz), q = Math.sin(rz); return this.repere([x, y, z], [a*p, q*e, b*p], [-a*q, p*e, -b*q], [-b, 0, a], fn); }
  // élément mobile : a(t) angle autour de l'axe, d(t) déplacement, e(t) échelle (nombre ou [x, y, z]) ; repère local, pivot compris
  mobile({ pivot = [0,0,0], axe = [0,1,0], a, d, e }, fn) {
    const p = this.pt(...pivot), n = unit(this.dir(axe)), base = this.r.slice(1).map(q => q.slice()), u = base.map(unit), parent = this.parent, m = { plein: [], seg: [], M: null }, garde = [this.plein, this.seg];
    m.bouge = t => {
      const g = a ? a(t) : 0, c = Math.cos(g), q = Math.sin(g), k = 1 - c, [x, y, z] = n, R = [[c+x*x*k, x*y*k-z*q, x*z*k+y*q], [y*x*k+z*q, c+y*y*k, y*z*k-x*q], [z*x*k-y*q, z*y*k+x*q, c+z*z*k]];
      let A = R; if (e) { const v = e(t), f = Array.isArray(v) ? v : [v, v, v], S = [0,1,2].map(i => [0,1,2].map(j => u.reduce((o, w, l) => o + Math.max(f[l], 1e-4)*w[i]*w[j], 0))); A = R.map(l => [0,1,2].map(j => l[0]*S[0][j] + l[1]*S[1][j] + l[2]*S[2][j])); }
      const w = d ? d(t) : [0,0,0], T = [0,1,2].map(i => p[i] + base[0][i]*w[0] + base[1][i]*w[1] + base[2][i]*w[2] - A[i][0]*p[0] - A[i][1]*p[1] - A[i][2]*p[2]);
      let M = [A[0][0],A[1][0],A[2][0],0, A[0][1],A[1][1],A[2][1],0, A[0][2],A[1][2],A[2][2],0, ...T,1];
      if (parent) { const P = parent.M, o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i*4+j] = P[j]*M[i*4] + P[4+j]*M[i*4+1] + P[8+j]*M[i*4+2] + P[12+j]*M[i*4+3]; M = o; }
      return m.M = M; };
    this.mobiles.push(m); this.plein = m.plein; this.seg = m.seg; this.parent = m; fn(this); [this.plein, this.seg] = garde; this.parent = parent; return this; }
  dans(ou, fn) { const g = this.ou; this.ou = ou; fn(this); this.ou = g; return this; }
  tri(pts, ns, uvs, cible = this[this.ou]) { for (let i = 1; i + 1 < pts.length; i++) for (const j of [0, i, i+1]) cible.push(...pts[j], ...(ns.length > 1 ? ns[j] : ns[0]), ...this.mat, ...(uvs ? uvs[j] : [0, 0])); }
  face(l, bord = true) { const p = l.map(q => this.pt(...q)); this.tri(p, [unit(croix(moins(p[1], p[0]), moins(p[2], p[0])))]); if (bord && this.ou !== 'masque') p.forEach((q, i) => this.seg.push(...q, 0,0,0,0,0,0, ...p[(i+1) % p.length], 0,0,0,0,0,0)); return this; }
  ligne(...l) { if (this.ou !== 'masque') for (let i = 0; i + 1 < l.length; i++) this.seg.push(...this.pt(...l[i]), 0,0,0,0,0,0, ...this.pt(...l[i+1]), 0,0,0,0,0,0); return this; }
  monde(s) { for (let i = 0; i < s.length; i += 6) this.seg.push(s[i], s[i+1]+.3, s[i+2], 0,0,0,0,0,0, s[i+3], s[i+4]+.3, s[i+5], 0,0,0,0,0,0); return this; }
  boite(x, y, z, w, h, d) { const X = x+w, Y = y+h, Z = z+d, f = (...l) => this.face(l, false); f([x,y,z],[X,y,z],[X,Y,z],[x,Y,z]); f([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]); f([x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z]); f([X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]); f([x,y,z],[X,y,z],[X,y,Z],[x,y,Z]); f([x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
    for (const a of [y, Y]) this.ligne([x,a,z],[X,a,z],[X,a,Z],[x,a,Z],[x,a,z]); for (const [a, b] of [[x,z],[X,z],[X,Z],[x,Z]]) this.ligne([a,y,b],[a,Y,b]); return this; }
  cadre(x, y, w, h, e = 5, p = 3, z = 0) { return this.boite(x, y, z, w, e, p).boite(x, y+h-e, z, w, e, p).boite(x, y+e, z, e, h-2*e, p).boite(x+w-e, y+e, z, e, h-2*e, p); }
  panneau(x, y, w, h) { this.cadre(x, y, w, h, 5, 4); if (Math.min(w, h) > 34) { this.cadre(x+9, y+9, w-18, h-18, 2.5, 2); this.boite(x+17, y+17, 0, w-34, h-34, 2.4); } return this; }
  tour(x, y, z, prof, n = 22, vif = true) {                   // profil tourné autour d'un axe vertical : [[rayon, hauteur]…]
    const u = i => [Math.cos(i/n*2*Math.PI), Math.sin(i/n*2*Math.PI)];
    for (let j = 0; j + 1 < prof.length; j++) { const [r, a] = prof[j], [s, b] = prof[j+1], l = Math.hypot(b-a, s-r) || 1, N = i => { const [k, q] = u(i); return unit(this.dir([k*(b-a)/l, (r-s)/l, q*(b-a)/l])); };
      for (let i = 0; i < n; i++) { const [c0, s0] = u(i), [c1, s1] = u(i+1), P = [[x+c0*r, y+a, z+s0*r], [x+c1*r, y+a, z+s1*r], [x+c1*s, y+b, z+s1*s], [x+c0*s, y+b, z+s0*s]].map(q => this.pt(...q)); this.tri(P, [N(i), N(i+1), N(i+1), N(i)]);
        if (this.ou !== 'masque') this.seg.push(...P[0], ...N(i-.5), ...N(i+.5), ...P[3], ...N(i-.5), ...N(i+.5)); } }
    if (vif && this.ou !== 'masque') for (const [r, a] of prof) if (r > .4) for (let i = 0; i < n; i++) { const [c0, s0] = u(i), [c1, s1] = u(i+1); this.ligne([x+c0*r, y+a, z+s0*r], [x+c1*r, y+a, z+s1*r]); } return this; }
  tige(a, b, r = 1.5, n = 7) { const d = moins(b, a), l = Math.hypot(...d), y = unit(d), x = unit(croix(Math.abs(y[1]) > .9 ? [1,0,0] : [0,1,0], y)); return this.repere(a, x, y, croix(x, y), v => v.tour(0, 0, 0, [[0, 0], [r, 0], [r, l], [0, l]], n, false)); }
  tuyau(pts, r = 1.2, n = 6) { for (let i = 0; i + 1 < pts.length; i++) this.tige(pts[i], pts[i+1], r, n); return this; }
  boule(x, y, z, r, n = 18) { const p = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI/2 + i/12*Math.PI; p.push([Math.cos(a)*r, Math.sin(a)*r]); } return this.tour(x, y, z, p, n, false); }
  arc(x0, x1, y0, fleche, haut, d, z = 0) {                   // pan de mur au-dessus d'un arc, épais de d
    const n = 18, a = (x0+x1)/2, R = (x1-x0)/2, P = i => { const t = Math.PI*(1 - i/n); return [a + Math.cos(t)*R, y0 + Math.sin(t)*fleche]; };
    for (let i = 0; i < n; i++) { const [p, q] = P(i), [s, t] = P(i+1); for (const k of d ? [z, z+d] : [z]) { this.face([[p, q, k], [s, t, k], [s, haut, k], [p, haut, k]], false); this.ligne([p, q, k], [s, t, k]); } if (d) this.face([[p, q, z], [s, t, z], [s, t, z+d], [p, q, z+d]], false); } return this; }
  baies(x0, x1, larg, pile, bas, nais, haut) { return this.dans('masque', () => { for (let x = x0; x < x1; x += larg + pile) { this.face([[x, -20, 0], [x+pile, -20, 0], [x+pile, haut, 0], [x, haut, 0]]); const a = x+pile, b = a+larg; this.face([[a, -20, 0], [b, -20, 0], [b, bas, 0], [a, bas, 0]]); this.arc(a, b, nais, larg/2, haut, 0); this.boite(a+larg/2-3, bas, -3, 6, haut-bas, 6); for (let y = bas+90; y < nais+larg/2; y += 90) this.boite(a, y-2, -3, larg, 4, 6); } }); }
  pointille(a, b, p = 7) { const d = moins(b, a), l = Math.hypot(...d); for (let t = 0; t < l; t += p) { const u = t/l, w = Math.min(1, (t + p*.55)/l); this.ligne(a.map((q, i) => q + d[i]*u), a.map((q, i) => q + d[i]*w)); } return this; }
  couleur(m, fn) { const g = this.mat; this.mat = [...m, 0]; fn(this); this.mat = g; return this; }
  lumiere(m, fn) { const g = this.mat; this.mat = [...m, 1]; fn(this); this.mat = g; return this; }
}
