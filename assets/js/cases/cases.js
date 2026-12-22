// Ouvrir une case : elle porte le même nom sur l'accueil et sur sa page, le navigateur la fait grossir de l'une à l'autre.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, chemin = u => u && new URL(u, location.href).pathname;
  const grande = document.querySelector('.alveole'), vignette = url => [...document.querySelectorAll('a canvas[data-piece]')].find(k => chemin(k.closest('a').href) === chemin(url));
  const nomme = (el, transition) => { if (!el) return; el.style.viewTransitionName = 'case'; transition.finished.finally(() => { el.style.viewTransitionName = ''; }); };
  addEventListener('pageswap', e => { if (e.viewTransition) nomme(grande || vignette(e.activation?.entry?.url), e.viewTransition); });
  addEventListener('pagereveal', e => {
    const t = e.viewTransition; if (!t) return;
    const el = grande || vignette(window.navigation?.activation?.from?.url); if (!el) return;
    nomme(el, t); Cubes.poser(document);        // déjà montées : elles ne ressortent pas de terre
    if (!grande || calme) return;
    const o = { duration: 900, fill: 'backwards', easing: 'cubic-bezier(.19,.75,.2,1)' };
    [...document.querySelectorAll('.avec-case .col > *, .avec-case .mur-texte > *')].forEach((x, i) => x.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { ...o, delay: 420 + i*70 }));
  });
})();

// Si l'appareil rame malgré la baisse de définition du moteur : les cases s'arrêtent sur leur image, et les pages suivantes passent en version allégée.
(() => {
  const toiles = [...document.querySelectorAll('canvas[data-piece]')], visible = k => { const b = k.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
  let debut = 0, images = 0, mauvais = 0;
  const image = t => {
    if (document.hidden || !document.hasFocus() || !toiles.some(visible)) { debut = 0; mauvais = 0; return setTimeout(() => requestAnimationFrame(image), 400); }
    if (!debut) { debut = t; images = 0; }
    images++;
    if (t - debut > 1500) {
      mauvais = images / (t - debut) * 1000 < 22 ? mauvais + 1 : 0; debut = 0;
      if (mauvais === 3) { Cubes.figer(); try { localStorage.setItem('cases-lentes', Date.now()); } catch (e) {} return; }
    }
    requestAnimationFrame(image);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('load', () => setTimeout(() => requestAnimationFrame(image), 2500));
})();
