// Les oiseaux : rarement, quand le défilement s'arrête, un vol traverse la page (repris du portfolio). Chargé par nav.js.
// Pas de vol sur les pages consacrées aux morts de la guerre, ni avec les animations réduites ou l'économie de données.
if (!/1914/.test(location.pathname) && !(navigator.connection && navigator.connection.saveData)) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)'), REPOS = 700, PAUSE = 15*60000, CHANCE = .08;   // rare : un arrêt de défilement sur douze environ, et un quart d'heure au moins entre deux vols
  let toile, c, vol = null, minuterie, dernier = 0;
  try { dernier = Number(localStorage.getItem('oiseaux')) || 0; } catch (e) {}   // la pause vaut d'une page à l'autre
  const h = (a, b) => a + Math.random() * (b - a);

  function envol() {
    if (vol || calme.matches || document.hidden) return;
    if (!toile) { toile = document.createElement('canvas'); toile.className = 'oiseaux'; toile.setAttribute('aria-hidden', 'true'); toile.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:150;pointer-events:none'; document.body.append(toile); c = toile.getContext('2d'); }
    const L = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); toile.width = L * d; toile.height = H * d; toile.style.display = ''; c.setTransform(d, 0, 0, d, 0, 0);
    const sens = Math.random() < .5 ? 1 : -1, n = Math.round(L < 700 ? h(6, 10) : h(9, 16)), t = L < 700 ? .72 : 1, y = h(.2, .62) * H;
    // une formation en V un peu défaite : le meneur devant, les autres en retrait sur deux branches
    const oiseaux = Array.from({ length: n }, (_, i) => { const r = Math.ceil(i / 2), k = i % 2 ? 1 : -1; return { x: -r * 38 * t + h(-9, 9), y: k * r * 21 * t + h(-8, 8), e: h(8.5, 13) * t, f: h(7.5, 9.5), p: h(0, 6.3), o: h(.4, .8) }; });
    vol = { sens, y, H, L, oiseaux, pente: h(-.16, -.04), courbe: h(18, 46), v: h(150, 200) * (L < 700 ? .8 : 1.1), fond: Math.ceil(n / 2) * 38 * t + 40, debut: performance.now(), haut: scrollY };
    dernier = Date.now(); try { localStorage.setItem('oiseaux', dernier); } catch (e) {} requestAnimationFrame(vole);
  }

  function vole(now) {
    const { sens, y, L, H, oiseaux, pente, courbe, v, fond, debut } = vol, s = (now - debut) / 1000, tete = s * v - 30;
    const glisse = vol.haut - scrollY;                         // le vol tient à la page : il défile avec elle
    c.clearRect(0, 0, L, H);
    if (tete - fond > L || Math.abs(glisse) > H * 1.4) { vol = null; toile.style.display = 'none'; return; }
    for (const b of oiseaux) {
      const a = tete + b.x + 7 * Math.sin(s * b.o + b.p); if (a < -30 || a > L + 30) continue;
      const Y = glisse + y + b.y + a * pente + courbe * Math.sin(a / L * 4.2) + 6 * Math.sin(s * b.o * 2 + b.p);
      // quelques battements, puis on plane
      const plane = Math.min(1, Math.max(0, 1.6 * Math.sin(s * b.o + b.p * 2) + .9)), aile = .28 + plane * .85 * Math.sin(s * b.f + b.p);
      oiseau(sens > 0 ? a : L - a, Y - aile * b.e * .16, b.e, aile, sens, (pente + courbe * 4.2 / L * Math.cos(a / L * 4.2)) * sens);
    }
    requestAnimationFrame(vole);
  }

  function oiseau(x, y, e, aile, sens, angle) {               // vu de trois quarts : un corps en fuseau, deux ailes en faux
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(sens * e / 10, e / 10); c.beginPath();
    c.moveTo(8, -.4); c.quadraticCurveTo(3, -2.1, -4, -.6); c.lineTo(-9, -1.6); c.lineTo(-7.6, .2); c.lineTo(-9, 1.4); c.lineTo(-3.6, 1); c.quadraticCurveTo(3, 2, 8, -.4);
    for (const [k, q] of [[1, 1], [.8, -.45]]) { const u = -aile * 13 * k; c.moveTo(3.4, -.4); c.quadraticCurveTo(3 + q, u * .8 - 1.5, -3.5 + q * 3.4, u * 1.25 - 1); c.quadraticCurveTo(-1 + q, u * .5, -2.4, .2); c.closePath(); }
    c.lineWidth = 1.5; c.strokeStyle = '#4a1518'; c.stroke(); c.fillStyle = '#fbf9f5'; c.fill(); c.restore();   // le liseré bordeaux les garde lisibles sur les pages claires
  }

  addEventListener('scroll', () => {
    clearTimeout(minuterie);
    minuterie = setTimeout(() => { if (Date.now() - dernier < PAUSE || Math.random() >= CHANCE) return; envol(); }, REPOS);
  }, { passive: true });
}
