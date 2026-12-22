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
