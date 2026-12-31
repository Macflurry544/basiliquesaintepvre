#!/usr/bin/env python3
"""Verrières de la maquette : recale chaque photographie de Denis Krieger sur le remplage du modèle,
puis la redessine en quelques gris cernés de noir. Dépendances : numpy, Pillow.
usage : vitraux.py zones.json dossier_photos travail [numéros] ; puis : vitraux.py zones.json dossier_photos travail atlas assets/3d/verrieres"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from multiprocessing import Pool
PI = math.pi
def lancette(cx, y0, ys, a):
    g = [(-a, 0)]
    for i in range(1, 5): t = PI-i/4*1.36; g.append((-.25*a+.75*a*math.cos(t), .75*a*math.sin(t)))
    A, B, C = g[-1], (-.58*a, 1.18*a), (0, 1.72*a)
    for i in range(1, 6): t = i/5; g.append(tuple((1-t)**2*A[k]+2*t*(1-t)*B[k]+t*t*C[k] for k in (0, 1)))
    return [(cx-a, y0)]+[(cx+x, ys+y) for x, y in g]+[(cx-x, ys+y) for x, y in g[:-1][::-1]]+[(cx+a, y0)]
def lobes(cx, cy, n, d, r, ph=PI/2, k=6):
    b = math.asin(min(1, d*math.sin(PI/n)/r)); f = PI/n+b
    return [(cx+math.cos(ph+i*2*PI/n)*d+math.cos(ph+i*2*PI/n-f+2*f*j/k)*r, cy+math.sin(ph+i*2*PI/n)*d+math.sin(ph+i*2*PI/n-f+2*f*j/k)*r) for i in range(n) for j in range(k)]
def jours(w, y0, S, n):
    Y = lambda k: S-k*w; j = []
    if n == 4:
        j += [lancette(x*w, y0, Y(.93), .107*w) for x in (-.379, -.14, .14, .379)]
        for s in (-1, 1): j += [lobes(s*.259*w, Y(.63), 4, .070*w, .069*w), [(s*.425*w, Y(.70)), (s*.462*w, Y(.80)), (s*.39*w, Y(.755))], [(s*.372*w, Y(.462)), (s*.302*w, Y(.31)), (s*.297*w, Y(.462))]]
        j += [lobes(0, Y(.318), 6, .152*w, .090*w), [(0, Y(.71)), (.05*w, Y(.59)), (-.05*w, Y(.59))]]
    else:
        j += [lancette(x*w, y0, Y(.98), .141*w) for x in (-.322, 0, .322)]+[lobes(0, Y(.405), 6, .168*w, .102*w)]
        for s in (-1, 1): j += [[(s*.435*w, Y(.735)), (s*.365*w, Y(.63)), (s*.31*w, Y(.675))], [(s*.161*w, Y(.67)), (s*.20*w, Y(.74)), (s*.122*w, Y(.74))]]
    return j
G = {'nb': (3.35, 2.75, 11, 4), 'nh': (3.7, 14.75, 22.6, 4), 'ch': (3.5, 14.75, 22.6, 4), 'cb': (3, 2.9, 11, 4), 'tb': (3.35, 2.75, 11, 4), 'cp': (2.35, 3.3, 10.7, 3), 'ab': (2.3, 14.75, 22.6, 3)}
def genre(n):
    if n <= 10 or 30 <= n <= 39: return 'nb'
    if n in (11, 12, 28, 29): return 'cb'
    if 13 <= n <= 27: return 'cp'
    if 40 <= n <= 50 or 60 <= n <= 70: return 'nh'
    if n in (51, 52, 58, 59): return 'ch'
    return 'ab'
W, H = 320, 768
DEPART = {'11': [-.02,.02, 1.02,.02, .98,.99, -.06,.99]}
def masque(k, wp, hp, flou=0, un=None):
    w, y0, S, n = G[k]; m = Image.new('L', (wp*3, hp*3)); d = ImageDraw.Draw(m); L = jours(w, y0+.12, S, n)
    for i, j in enumerate(L):
        if un is None or i == un: d.polygon([((x/w+.5)*wp*3, (S-y)/(S-y0)*hp*3) for x, y in j], fill=255)
    m = m.resize((wp, hp), Image.BOX); return m.filter(ImageFilter.GaussianBlur(flou)) if flou else m
def bil(im, x, y):
    h, w = im.shape[:2]; ok = (x >= 0) & (x < w-1) & (y >= 0) & (y < h-1); x = np.clip(x, 0, w-1.001); y = np.clip(y, 0, h-1.001); i = x.astype(int); j = y.astype(int); a = x-i; b = y-j
    if im.ndim == 3: a = a[..., None]; b = b[..., None]
    v = im[j, i]*(1-a)*(1-b)+im[j, i+1]*a*(1-b)+im[j+1, i]*(1-a)*b+im[j+1, i+1]*a*b; return v, ok
def coins(p, X, Y):  # p : décalages des quatre coins (homographie) en coordonnées photo normalisées
    s = np.array([[0,0],[1,0],[1,1],[0,1]], float); d = p.reshape(4, 2); A = []; b = []
    for (x, y), (u, v) in zip(s, d): A += [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; b += [u, v]
    h = np.linalg.solve(np.array(A), np.array(b)); q = h[6]*X+h[7]*Y+1; return (h[0]*X+h[1]*Y+h[2])/q, (h[3]*X+h[4]*Y+h[5])/q
def nm(f, x0, pas, it):
    n = len(x0); S = [np.array(x0, float)]+[np.array(x0, float)+np.eye(n)[i]*pas[i] for i in range(n)]; F = [f(s) for s in S]
    for _ in range(it):
        o = np.argsort(F); S = [S[i] for i in o]; F = [F[i] for i in o]; c = np.mean(S[:-1], 0); r = c+(c-S[-1]); fr = f(r)
        if fr < F[0]:
            e = c+2*(c-S[-1]); fe = f(e); S[-1], F[-1] = (e, fe) if fe < fr else (r, fr)
        elif fr < F[-2]: S[-1], F[-1] = r, fr
        else:
            k = c+.5*(S[-1]-c); fk = f(k)
            if fk < F[-1]: S[-1], F[-1] = k, fk
            else: S = [S[0]]+[S[0]+.5*(s-S[0]) for s in S[1:]]; F = [F[0]]+[f(s) for s in S[1:]]
    i = int(np.argmin(F)); return S[i], F[i]
def cor(a, b): a = a-a.mean(); b = b-b.mean(); return float((a*b).sum()/(math.sqrt((a*a).sum()*(b*b).sum())+1e-9))
def recale(rgb, k, p0=None):
    h, w = rgb.shape[:2]; I = np.sqrt(rgb.max(2)); best = None
    pr = np.percentile(I[:, int(w*.08):int(w*.92)], 70, axis=1); pr = np.convolve(pr, np.ones(9)/9, 'same'); se = .42*np.median(pr[int(h*.45):int(h*.65)]); bas = np.nonzero(pr > se)[0].max()/h  # dernière rangée de verre
    if bas > .955: bas = .985
    def garde(p):  # la verrière reste droite : peu de fuite, pas de torsion
        a = .9*((p[1]-p[3])**2+(p[5]-p[7])**2)+.10*((p[0]-p[6])**2+(p[2]-p[4])**2)+.35*((p[0]-p[6])+(p[2]-p[4]))**2; return a*4+1.6*abs((p[5]+p[7])/2-bas-.004)
    for wp, hp, fl, it in ((48, 116, 2.2, 260), (96, 232, 1.4, 420)):
        e = wp/w*1.15; J = np.asarray(Image.fromarray((I*255).astype('uint8')).resize((max(8, int(w*e)), max(8, int(h*e))), Image.BOX).filter(ImageFilter.GaussianBlur(fl*.6)), float)/255; hj, wj = J.shape
        M = np.asarray(masque(k, wp, hp, fl), float)/255; Y, X = np.mgrid[0:hp, 0:wp]; X = (X+.5)/wp; Y = (Y+.5)/hp
        def f(p): u, v = coins(p, X, Y); g, ok = bil(J, u*wj-.5, v*hj-.5); g = np.where(ok, g, 0); return -cor(g, M)+.4*max(0, .8-ok.mean())+garde(p)
        if p0 is not None: best = nm(f, p0 if best is None else best[0], [.02 if best is None else .008]*8, it)
        elif best is None:
            c = [];
            for x0 in (-.06, 0, .06):
                for x1 in (.94, 1, 1.06):
                    for yb in (.72, .8, .86, .92, .97, 1.02, 1.08):
                        for yt in (-.02, .02):
                            for kg in (0, .10, .20):
                                for kd in (0, .10, .20): p = np.array([x0+kg,yt,x1-kd,yt,x1,yb,x0,yb]); c.append((f(p), tuple(p)))
            c.sort(); best = min((nm(f, p, [.03]*8, it) for _, p in c[:40:5]), key=lambda t: t[1])
        else: best = nm(f, best[0], [.012]*8, it)
    return best
def flou(a, s):
    r = max(1, int(3*s)); k = np.exp(-np.arange(-r, r+1)**2/(2*s*s)); k /= k.sum(); a = np.pad(a, r, mode='edge'); a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, a); return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, a)
def mediane(a, r=1): s = np.stack([np.roll(np.roll(a, i, 0), j, 1) for i in range(-r, r+1) for j in range(-r, r+1)]); return np.median(s, 0)
def dessin(c, M):
    """couleur → quelques gris doux, cernés d'un trait noir"""
    L = (c*np.array([.42, .46, .12])).sum(2); L = np.sqrt(np.clip(L, 0, 1)); V = np.sqrt(np.clip(c.max(2), 0, 1)); L = .62*L+.38*V
    m = M > .5; mo = flou(np.where(m, L, 0), 26)/(flou(m.astype(float), 26)+1e-3); L = L*(.52/(mo+.06))**.72; l = mediane(L); D = flou(l, .8)-.985*flou(l, 2.0); t = flou(l, 1.1); q = np.clip(t, 0, 1)
    P = np.array([.17, .29, .41, .54, .69]); N = np.array([.26, .44, .62, .78, .91, .99]); o = np.full(q.shape, N[0])
    for i, p in enumerate(P): o = o+(N[i+1]-N[i])/(1+np.exp(-(q-p)*60))
    ink = np.clip((D+.010)*26+1, 0, 1); return np.clip(o*(.20+.80*ink), 0, 1)
def traite(a):
    cle, img, k = a[:3]; rgb = np.asarray(Image.open(img).convert('RGB'), float)/255; p, sc = recale(rgb, k, np.array(DEPART[cle], float) if cle in DEPART else None); h, w = rgb.shape[:2]
    K = 2; Y, X = np.mgrid[0:H*K, 0:W*K]; X = (X+.5)/(W*K); Y = (Y+.5)/(H*K); gw, y0, S, n = G[k]; out = np.zeros((H*K, W*K, 3)); pris = np.zeros((H*K, W*K), bool); I = np.sqrt(rgb.max(2))
    for i, j in enumerate(jours(gw, y0+.12, S, n)):  # ajustement propre à chaque jour du remplage
        xs = [x/gw+.5 for x, _ in j]; ys = [(S-y)/(S-y0) for _, y in j]; cx, cy = (min(xs)+max(xs))/2, (min(ys)+max(ys))/2; rx, ry = (max(xs)-min(xs))/2, (max(ys)-min(ys))/2
        s = np.linspace(-1.25, 1.25, 34); t = np.linspace(-1.12 if ry > .2 else -1.25, 1.12 if ry > .2 else 1.25, 90 if ry > .2 else 34); T, Sx = np.meshgrid(t, s, indexing='ij'); m = Image.new('L', (len(s)*4, len(t)*4)); ImageDraw.Draw(m).polygon([(((x-cx)/rx/1.25*.5+.5)*len(s)*4, ((y-cy)/ry/t[-1]*.5+.5)*len(t)*4) for x, y in zip(xs, ys)], fill=255); m = np.asarray(m.resize((len(s), len(t)), Image.BOX).filter(ImageFilter.GaussianBlur(.8)), float)/255
        def f(q): u, v = coins(p, cx+q[0]*rx+Sx*rx*q[2], cy+q[1]*min(ry, .05)+T*ry*q[3]); g, ok = bil(I, u*w-.5, v*h-.5); return -cor(np.where(ok, g, 0), m)+.6*((q[2]-1)**2+(q[3]-1)**2*4)+.05*(q[0]**2+q[1]**2)
        q, _ = nm(f, [0, 0, 1, 1], [.15, .15, .06, .02], 70); d = Image.new('L', (W*K, H*K)); ImageDraw.Draw(d).polygon([(x*W*K, y*H*K) for x, y in zip(xs, ys)], fill=255); d = np.asarray(d.filter(ImageFilter.MaxFilter(9))) > 0; d &= ~pris; pris |= d
        u, v = coins(p, cx+q[0]*rx+(X[d]-cx)*q[2]*.97, cy+q[1]*min(ry, .05)+(Y[d]-cy)*q[3]); g, ok = bil(rgb, u*w-.5, v*h-.5); out[d] = np.where(ok[:, None], g, 0)
    return cle, sc, out, k
def jours_rose():  # roses du transept, rayon 1 : cœur à huit lobes, seize pétales, douze quatre-feuilles
    j = [lobes(0, 0, 8, .125, .055)]; P = lambda t, r, d: (math.cos(t)*r-math.sin(t)*d, math.sin(t)*r+math.cos(t)*d)
    for i in range(16):
        t = (i+.5)*PI/8; j.append([P(t, .268, -.030), P(t, .54, -.083), P(t, .565, -.060), P(t, .60, -.018)]+[P(t, .645+.036*math.cos(a), .040*math.sin(a)) for a in (-2.4, -1.5, -.7)]+[P(t, .715, 0)]+[P(t, .645+.036*math.cos(a), .040*math.sin(a)) for a in (.7, 1.5, 2.4)]+[P(t, .60, .018), P(t, .565, .060), P(t, .54, .083), P(t, .268, .030)])
    for i in range(12):
        t = i*PI/6; j.append(lobes(math.cos(t)*.812, math.sin(t)*.812, 4, .072, .060, t)); u = t+PI/12; j.append([P(u, .972, -.075), P(u, .905, -.028), P(u, .865, 0), P(u, .905, .028), P(u, .972, .075)])
    return j
def rosace(img, cx, cy, R):
    rgb = np.asarray(Image.open(img).convert('RGB'), float)/255; h, w = rgb.shape[:2]; I = np.sqrt(rgb.max(2)); n = 200; m = Image.new('L', (n*3, n*3)); d = ImageDraw.Draw(m)
    for j in jours_rose(): d.polygon([((x*.5+.5)*n*3, (.5-y*.5)*n*3) for x, y in j], fill=255)
    M = np.asarray(m.resize((n, n), Image.BOX).filter(ImageFilter.GaussianBlur(1.2)), float)/255; Y, X = np.mgrid[0:n, 0:n]; X = (X+.5)/n; Y = (Y+.5)/n; J = flou(I[::2, ::2], 1.5)
    def f(p): u, v = coins(p, X, Y); g, ok = bil(J, u*w/2-.5, v*h/2-.5); return -cor(np.where(ok, g, 0), M)
    a, b, c, e = (cx-R)/w, (cx+R)/w, (cy-R)/h, (cy+R)/h; p, sc = nm(f, [a,c,b,c,b,e,a,e], [.012]*8, 500); N = 1280; Y, X = np.mgrid[0:N, 0:N]; u, v = coins(p, (X+.5)/N, (Y+.5)/N); g, ok = bil(rgb, u*w-.5, v*h-.5); print('rose', round(-sc, 3)); m = Image.new('L', (N, N)); d = ImageDraw.Draw(m)
    for j in jours_rose(): d.polygon([((x*.5+.5)*N, (.5-y*.5)*N) for x, y in j], fill=255)
    return g, np.asarray(m, float)/255
def saints(img, cx, xs, y0, y1, l):  # les huit saints sous la rose
    im = Image.open(img).convert('RGB'); return [np.asarray(im.crop((int(x-l), int(y0), int(x+l), int(y1))).resize((160, 768), 3), float)/255 for x in xs]
def ornement(o, k, deQui, i0=0):  # baie sans photographie : grisaille sans figure, prise au vitrail voisin
    a = np.load(deQui); gw, y0, S, n = G[k]; J = jours(gw, y0+.12, S, n); b = a.copy(); K = 2; q = lambda j: (int((min(x for x, _ in j)/gw+.5)*W*K), int((max(x for x, _ in j)/gw+.5)*W*K)); s0, s1 = q(J[i0])
    for i in range(n): c0, c1 = q(J[i]); yt = int((S-max(y for _, y in J[0]))/(S-y0)*H*K)-3; b[yt:, c0-4:c1+4] = np.asarray(Image.fromarray(a[yt:, s0-4:s1+4] if i < 2 else a[yt:, s0-4:s1+4][:, ::-1]).resize((c1-c0+8, a.shape[0]-yt), 3))
    return b
# parties cachées par un échafaudage ou un pilier : (baie, jour, source, jour source, miroir, haut, bas, haut source, bas source)
REPRISES = [(5, 0, 5, 0, 0, .52, .80, .34, .52), (35, 0, 35, 1, 1, .52, .80, .40, .54), (11, 0, 11, 3, 1, 0, 1, 0, 1), (58, 3, 58, 0, 1, 0, 1, 0, 1), (53, 0, 24, 0, 0, 0, 1, 0, 1)]
def reprend(a, n, D):
    for (b, j, sb, sj, mi, h0, h1, s0, s1) in REPRISES:
        if b != n: continue
        o = a.copy() if sb == n else np.load(f'{D}/{sb:02d}.npy'); q = []
        for kk, i in ((genre(n), j), (genre(sb), sj)): gw, y0, S, m = G[kk]; J = jours(gw, y0+.12, S, m)[i]; q.append((int((min(x for x, _ in J)/gw+.5)*W*2)-4, int((max(x for x, _ in J)/gw+.5)*W*2)+4, (S-max(y for _, y in J))/(S-y0)*H*2-4))
        (a0, a1, at), (c0, c1, ct) = q; Hh = H*2; f = lambda t, u: int(t+(Hh-t)*u); src = o[f(ct, s0):f(ct, s1), c0:c1]; src = src[:, ::-1] if mi else src; ya, yb = f(at, h0), f(at, h1); L = max(8, int((s1-s0)*(Hh-at))); src = np.asarray(Image.fromarray(src).resize((a1-a0, L), 3)); a[ya:yb, a0:a1] = np.tile(src, (-(-(yb-ya)//L), 1, 1))[:yb-ya]
    return a
def atlas(D, R, Z, sortie):
    A = np.full((7*H, 12*W), 255, 'uint8'); met = lambda i, im: A.__setitem__((slice(i//12*H, i//12*H+im.shape[0]), slice(i%12*W, i%12*W+im.shape[1])), im); red = lambda d, w, h: np.asarray(Image.fromarray((d*255).astype('uint8')).resize((w, h), Image.LANCZOS)); T = []
    sub = {10: '09', 21: '19', 46: '47', 52: '50', 55: '24', 56: '24', 77: '40'}
    for n in list(range(1, 71))+[77]:
        k = 'nh' if n == 77 else genre(n); f = f'{D}/{n:02d}.npy'
        if os.path.exists(f): T.append((n, reprend(np.load(f), n, D), k))
        elif n in sub: T.append((n, ornement(None, k, f'{D}/{sub[n]}.npy'), k))
    with Pool(8) as po:
        for n, d in po.imap_unordered(_dess, T): met(n-1, red(d, W, H))
    im = {v['n']: os.path.join(R, v['img']+'.jpg') for z in Z for v in z['v'] if v.get('img')}
    for c, nom, cx, cy, r, xs, b in ((70, 'Rosace Est', 556, 541, 535, [62, 175, 284, 394, 722, 832, 942, 1050], (1140, 1380)), (72, 'Rosace Ouest', 556, 550, 523, [52, 164, 273, 386, 725, 834, 946, 1058], (1140, 1380))):
        g, m = rosace(im[nom], cx, cy, r); met(c, red(dessin(g, m), 640, 768))
        for i, s in enumerate(saints(im[nom], cx, xs, b[0], b[1], 34)): d = red(dessin(s, np.ones(s.shape[:2])), 80, 384); j = 74+(c == 72); A[j//12*H+(i//4)*384:j//12*H+(i//4)*384+384, j%12*W+(i%4)*80:j%12*W+(i%4)*80+80] = d
    I = Image.fromarray(A); I.save(sortie+'.webp', quality=48, method=6); I.resize((6*W, 7*H//2), Image.LANCZOS).save(sortie+'-leger.webp', quality=55, method=6); return I
def _dess(t): n, a, k = t; return n, dessin(a.astype(float)/255, np.asarray(masque(k, W*2, H*2), float)/255)
def main():
    Z = json.load(open(sys.argv[1])); R = sys.argv[2]; S = sys.argv[3]
    if len(sys.argv) > 4 and sys.argv[4] == 'atlas': atlas(S, R, Z, sys.argv[5]); return
    os.makedirs(S, exist_ok=True); T = []; choix = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
    for z in Z:
        for v in z['v']:
            p = os.path.join(R, (v.get('img') or '-')+'.jpg')
            if v['n'].isdigit() and os.path.exists(p) and (not choix or v['n'] in choix): T.append((v['n'], p, genre(int(v['n']))))
    with Pool(8) as po:
        for cle, sc, o, k in po.imap_unordered(traite, T): np.save(f'{S}/{cle}.npy', (o*255).astype('uint8')); print(cle, k, round(-sc, 3), flush=True)
if __name__ == '__main__': main()
