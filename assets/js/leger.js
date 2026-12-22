// Version allégée de l'accueil (image fixe à la place de la vidéo) sur les appareils anciens ou les connexions lentes.
// Safari ne dit rien de la connexion ni de la mémoire : on y juge sur le délai de réponse du site.
(function () {
  var h = document.documentElement, n = navigator, c = n.connection || {}, p, lent = 0, raison = '';
  h.classList.add('js');
  try { p = performance.getEntriesByType('navigation')[0]; lent = p ? p.responseStart - p.requestStart : 0; } catch (e) {}
  if (c.saveData) raison = 'économie de données';
  else if (/(^|-)[23]g$/.test(c.effectiveType || '') || lent > 1800) raison = 'connexion lente';
  else if (n.deviceMemory <= 2 || n.hardwareConcurrency <= 2) raison = 'appareil ancien';
  if (raison) { h.classList.add('leger'); h.dataset.leger = raison; }
})();
