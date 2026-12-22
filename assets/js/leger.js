// Versions allégées, décidées avant l'affichage :
// - « leger » : image fixe à la place de la vidéo d'accueil (lourde), dès que la connexion est moyenne ou l'appareil ancien ;
// - « sans-3d » : liste simple à la place des îles de la page Contact (environ 25 Ko), seulement si l'appareil ne suit pas ou si la connexion est vraiment mauvaise.
// Safari ne dit rien de la connexion ni de la mémoire : on y juge sur le délai de réponse du site.
(function () {
  var h = document.documentElement, n = navigator, c = n.connection || {}, p, lent = 0, type = c.effectiveType || '', appareil = '', reseau = '';
  h.classList.add('js');
  try { p = performance.getEntriesByType('navigation')[0]; lent = p ? p.responseStart - p.requestStart : 0; } catch (e) {}
  if (n.deviceMemory <= 2 || n.hardwareConcurrency <= 2) appareil = 'appareil ancien';
  else try { if (Date.now() - localStorage.getItem('cases-lentes') < 7 * 864e5) appareil = 'appareil trop lent'; } catch (e) {}
  if (c.saveData) reseau = 'économie de données';
  else if (/2g$/.test(type)) reseau = 'connexion très lente';
  if (appareil || reseau) h.classList.add('sans-3d');
  if (appareil || reseau || type === '3g' || lent > 1800) { h.classList.add('leger'); h.dataset.leger = appareil || reseau || 'connexion lente'; }
})();
