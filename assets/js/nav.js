(function () {
  'use strict';

  var LINKS = [
    { href: '/',                     label: 'Accueil' },
    { href: '/histoire/',            label: 'Histoire' },
    { href: '/les-grandes-orgues/', label: 'Grandes Orgues' },
    { href: '/les-vitraux/',         label: 'Vitraux' },
    { href: '/les-cloches/',         label: 'Cloches' },
    { href: '/musee-virtuel/',       label: 'Musée virtuel' },
    { href: '/inventaire/',          label: 'Inventaire' },
    { href: '/inscriptions/',        label: 'Inscriptions' },
    { href: '/photos/',              label: 'Photos' },
    { href: '/horaires-douverture/', label: 'Horaires' },
    { href: '/questions-frequentes/', label: 'Questions' },
    { href: '/contact/',             label: 'Contact' },
  ];

  /* Menu mobile : 3 rubriques, une seule affichée à la fois */
  var MOBILE_GROUPS = [
    { title: 'Découvrir', links: [
      { href: '/histoire/',           label: 'Histoire' },
      { href: '/architecture/',       label: 'Architecture' },
      { href: '/les-grandes-orgues/', label: 'Grandes Orgues' },
      { href: '/les-vitraux/',        label: 'Vitraux' },
      { href: '/les-cloches/',        label: 'Cloches' },
      { href: '/musee-virtuel/',      label: 'Musée virtuel' },
      { href: '/inventaire/',         label: 'Inventaire' },
      { href: '/inscriptions/',       label: 'Inscriptions' },
      { href: '/photos/',             label: 'Photos' },
    ]},
    { title: 'Visiter', links: [
      { href: '/',                     label: 'Accueil' },
      { href: '/horaires-douverture/', label: "Horaires d'ouverture" },
      { href: '/carte/',               label: 'Carte' },
      { href: '/questions-frequentes/', label: 'Questions fréquentes' },
      { href: '/recherche/',           label: 'Recherche' },
      { href: '/contact/',             label: 'Contact' },
    ]},
    { title: 'Patrimoine', links: [
      { href: '/joseph-trouillet/',           label: 'Joseph Trouillet' },
      { href: '/joseph-trouillet/anecdotes-joseph-trouillet/', label: 'Anecdotes' },
      { href: '/chronologie/',                label: 'Chronologie' },
      { href: '/petites-histoires/',          label: 'Petites histoires' },
      { href: '/personnages/',                label: 'Personnages' },
      { href: '/images-anciennes/',           label: 'Images anciennes' },
      { href: '/planches/',                   label: 'Planches de 1890' },
      { href: '/basilique-3d/',               label: 'Saint-Epvre en 3D' },
      { href: '/1914-1918/',                  label: '1914 – 1918' },
      { href: '/registre-1914/',              label: 'Registre de 1914' },
      { href: '/scouts-5e-nancy/',            label: 'Scouts (5e Nancy)' },
      { href: '/sauvegarde-et-restauration/', label: 'Sauvegarde' },
      { href: '/presse/',                     label: 'Presse' },
      { href: '/bibliographie/',              label: 'Bibliographie' },
    ]},
  ];

  var path = window.location.pathname;

  function isActive(href) {
    if (href === '/') return path === '/' || path === '/index.html';
    return path.indexOf(href) === 0;
  }

  /* ── HTML ─────────────────────────────────────────────────────── */

  var desktopItems = LINKS.map(function (l) {
    var cls = isActive(l.href) ? ' class="active"' : '';
    return '<li><a href="' + l.href + '"' + cls + '>' + l.label + '</a></li>';
  }).join('');

  /* Le lien actif le plus précis gagne (/histoire/archives/ plutôt que /histoire/) */
  var activeHref = '';
  MOBILE_GROUPS.forEach(function (g) {
    g.links.forEach(function (l) {
      if (isActive(l.href) && l.href.length > activeHref.length) activeHref = l.href;
    });
  });
  /* Menu mobile : une seule liste, dans l'ordre des rubriques */
  var mobileItems = [];
  MOBILE_GROUPS.forEach(function (g) { g.links.forEach(function (l) { mobileItems.push(l); }); });
  mobileItems.sort(function (a, b) { return a.href === '/' ? -1 : b.href === '/' ? 1 : 0; });
  var mobileList = mobileItems.map(function (l, j) {
    var cls = l.href === activeHref ? ' class="active"' : '';
    return '<a href="' + l.href + '"' + cls + ' style="--k:' + j + '"><span>' + l.label + '</span></a>';
  }).join('');

  /* Police du site (Cabinet Grotesk), chargée une seule fois si la page ne l'a pas déjà */
  if (!document.querySelector('link[href*="polices.css"]')) {
    var lf = document.createElement('link'); lf.rel = 'stylesheet';
    lf.href = '/assets/css/polices.css?v=1';
    document.head.appendChild(lf);
  }

  /* Easter eggs (assets/js/oeufs.js), chargés une fois la page en place */
  function oeufs() { if (document.querySelector('script[src*="oeufs.js"]')) return; var so = document.createElement('script'); so.src = '/assets/js/oeufs.js?v=4'; so.async = true; document.body.appendChild(so);
    var oi = document.createElement('script'); oi.src = '/assets/js/oiseaux.js?v=2'; oi.async = true; document.body.appendChild(oi); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', oeufs); else oeufs();

  var closeSVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'
    + '<line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg>';
  var chevron = '<svg class="nm-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 8q8 0 8 9q0-9 8-9"/></svg>';
  var ext = '<svg class="nm-ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';

  /* Grandes rubriques : un titre géant qui déplie ses pages */
  var groupsHTML = MOBILE_GROUPS.map(function (g, i) {
    var sous = g.links.map(function (l) {
      return '<a href="' + l.href + '"' + (l.href === activeHref ? ' class="active"' : '') + '>' + l.label + '</a>';
    }).join('');
    return '<div class="nm-groupe" style="--k:' + i + '">'
      + '<button class="nm-titre" aria-expanded="false"><span>' + g.title + '</span>' + chevron + '</button>'
      + '<div class="nm-sous"><div>' + sous + '</div></div></div>';
  }).join('');

  var navHTML =
    '<nav class="nav" id="nav" aria-label="Navigation principale">'
    +   '<a href="/" class="nav-logo">Basilique Saint-Epvre</a>'
    +   '<span class="nav-sep" aria-hidden="true"></span>'
    +   '<ul class="nav-links" role="list">' + desktopItems + '</ul>'
    +   '<button class="nav-langue" id="navLangue" aria-label="Traduire la page" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/></svg></button>'
    +   '<button class="nav-burger" id="navBurger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="navFullscreen">'
    +     '<span></span><span></span><span></span>'
    +   '</button>'
    + '</nav>'
    + '<div class="nav-langues" id="navLangues" hidden><span>Traduire la page</span>'
    +   [['en','English'],['de','Deutsch'],['es','Español'],['it','Italiano'],['pl','Polski'],['nl','Nederlands']].map(function (l) {
          var pageLangue = location.pathname === '/' && (l[0] === 'en' || l[0] === 'de'); // l'accueil a ses propres pages /en/ et /de/
          return '<a href="' + (pageLangue ? '/' + l[0] + '/' : 'https://translate.google.com/translate?sl=fr&tl=' + l[0] + '&u=' + encodeURIComponent(location.href)) + '" rel="noopener">' + l[1] + '</a>';
        }).join('')
    + '</div>'
    + '<div class="nav-cherche" id="navCherche" hidden><form role="search" action="/recherche/"><input name="q" id="navQ" type="search" placeholder="Chercher dans le site…" autocomplete="off" aria-label="Chercher dans le site"></form><ul id="navRes"></ul></div>'
    + '<div class="nav-voile" id="navVoile" aria-hidden="true"></div>'
    + '<div class="nav-fullscreen" id="navFullscreen" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">'
    +   '<div class="nm-haut">'
    +     '<a class="nm-heure" href="/horaires-douverture/">Horaires <span>→</span></a>'
    +     '<a class="nm-logo" href="/"><span class="nm-rosace" aria-hidden="true"></span>Basilique<br>Saint-Epvre</a>'
    +     '<button class="nm-loupe" id="navLoupe" aria-label="Rechercher dans le site" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20.5 20.5"/></svg></button>'
    +     '<button class="nav-fullscreen-close" id="navClose" aria-label="Fermer le menu">' + closeSVG + '</button>'
    +   '</div>'
    +   '<nav class="nm-groupes" aria-label="Sommaire">' + groupsHTML + '</nav>'
    +   '<div class="nm-second"><a href="/contact/">Contact</a><a href="/carte/">Venir</a><a href="/bibliographie/">Bibliographie</a></div>'
    +   '<div class="nm-bas">'
    +     '<a href="https://www.oratoire-nancy.org/messes-et-offices-a-st-epvre/" target="_blank" rel="noopener">Messes et offices' + ext + '</a>'
    +     '<a href="https://www.oratoire-nancy.org/" target="_blank" rel="noopener">L\'Oratoire de Nancy' + ext + '</a>'
    +   '</div>'
    + '</div>';

  document.body.insertAdjacentHTML('afterbegin', navHTML);

  var nav      = document.getElementById('nav');
  var burger   = document.getElementById('navBurger');
  var menu     = document.getElementById('navFullscreen');
  var closeBtn = document.getElementById('navClose');
  var voile    = document.getElementById('navVoile');
  var hasHero  = !!document.querySelector('.hero');

  /* ── État initial ─────────────────────────────────────────────── */
  if (!hasHero) nav.classList.add('scrolled');

  /* ═══════════════════════════════════════════════════════════════
     SCROLL — 4 états déterministes : TOP / IDLE / DOWN / UP
     Règles :
       • scrollY = 0          → toujours visible (TOP)
       • direction = DOWN      → cacher (sauf menu ouvert)
       • direction = UP        → montrer
       • inactivité ≥ 800ms   → IDLE, garder dernier état (rien changer)
     ═══════════════════════════════════════════════════════════════ */

  /* ═══════════════════════════════════════════════════════════════
     SCROLL — compact ↔ étendu, jamais invisible
     • TOP PAGE        → étendu
     • Scroll DOWN     → compact
     • Scroll UP       → étendu
     • IDLE ≥ 800ms    → garder état courant
     ═══════════════════════════════════════════════════════════════ */

  var lastScrollY   = window.scrollY;
  var lastDirection = 'up';
  var idleTimer     = null;
  var ticking       = false;

  function compactNav() {
    nav.classList.add('compact');
  }

  function expandNav() {
    nav.classList.remove('compact');
  }

  function onScroll() {
    var currentY  = window.scrollY;
    var direction = currentY > lastScrollY ? 'down' : 'up';

    /* Fond opaque sur pages avec hero */
    if (hasHero) {
      nav.classList.toggle('scrolled', currentY > 60);
    }

    /* TOP PAGE → étendu absolu */
    if (currentY === 0) {
      expandNav();
      lastScrollY   = currentY;
      lastDirection = direction;
      ticking       = false;
      return;
    }

    /* Direction prime, sauf si menu ouvert */
    if (!menu.classList.contains('open')) {
      if (direction === 'down') {
        compactNav();
      } else if (direction === 'up') {
        expandNav();
      }
    }

    lastDirection = direction;
    lastScrollY   = currentY;
    ticking       = false;

    /* IDLE : conserver l'état sans rien changer */
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { /* état stable */ }, 800);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  /* ── Menu fullscreen ──────────────────────────────────────────── */
  // le cercle du menu part du bouton rond : position recalculée au chargement, au redimensionnement et au défilement
  function placeOrigine() {
    var r = burger.getBoundingClientRect();
    menu.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); menu.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
  }
  placeOrigine();
  window.addEventListener('resize', placeOrigine);
  window.addEventListener('scroll', function () { if (!menu.classList.contains('open')) placeOrigine(); }, { passive: true });

  function openMenu() {
    placeOrigine();
    menu.classList.add('open');
    voile.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var firstLink = menu.querySelector('.nm-titre');
    if (firstLink) setTimeout(function () { firstLink.focus(); }, 40);
  }

  function closeMenu() {
    menu.classList.remove('open');
    voile.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    burger.focus();
  }

  // Bouton Traduire : petite liste de langues (traduction automatique de Google Traduction)
  var lb = document.getElementById('navLangue'), lp = document.getElementById('navLangues');
  lb.addEventListener('click', function (e) {
    e.stopPropagation();
    var r = lb.getBoundingClientRect();
    lp.style.top = (r.bottom + 10) + 'px'; lp.style.right = Math.max(12, innerWidth - r.right - 40) + 'px';
    lp.hidden = !lp.hidden; lb.setAttribute('aria-expanded', !lp.hidden);
  });
  document.addEventListener('click', function (e) { if (!lp.hidden && !lp.contains(e.target)) { lp.hidden = true; lb.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lp.hidden = true; });


  // Loupe : recherche intégrée (mêmes données que la page /recherche/)
  (function () {
    var b = document.getElementById('navLoupe'), pn = document.getElementById('navCherche'), q = document.getElementById('navQ'), ul = document.getElementById('navRes'), D = null;
    var st = document.createElement('style');
    st.textContent = '.nav-cherche{position:fixed;z-index:400;top:76px;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 32px));box-sizing:border-box;background:#fbf9f5;color:#213448;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.25);padding:12px}'
      + '.nav-cherche input{width:100%;box-sizing:border-box;font:400 1.1rem "Cabinet Grotesk",sans-serif;padding:.75rem 1rem;border:1px solid rgba(33,52,72,.3);border-radius:999px;background:#fff;color:#213448}'
      + '.nav-cherche ul{list-style:none;margin:0;padding:0;max-height:min(60vh,460px);overflow-y:auto}'
      + '.nav-cherche li a{display:block;padding:.7rem .6rem;border-bottom:1px solid rgba(33,52,72,.1);text-decoration:none;color:#213448}'
      + '.nav-cherche li a:hover{background:rgba(74,21,24,.06)}'
      + '.nav-cherche .p{display:block;font:600 .72rem "Cabinet Grotesk",sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.6}'
      + '.nav-cherche .t{display:block;font:500 1.02rem/1.3 "Cabinet Grotesk",sans-serif;color:#4a1518}'
      + '.nm-loupe{position:absolute;right:70px;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:6px;border:0;background:none;color:#fff;cursor:pointer}.nm-loupe svg{width:100%;height:100%}.nm-haut{position:relative}'
      + '.nav-cherche .tout{font:600 .9rem "Cabinet Grotesk",sans-serif;color:#4a1518;border-bottom:0}';
    document.head.appendChild(st);
    function n(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').toLowerCase(); }
    function e(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function charge() { if (!D) fetch('/assets/data/recherche.json?v=10').then(function (r) { return r.json(); }).then(function (d) { D = d; cherche(); }); }
    function cherche() {
      var v = q.value.trim(); if (!D || !v) { ul.innerHTML = ''; return; }
      var m = n(v).split(/\s+/).filter(function (x) { return x.length > 1 || /\d/.test(x); }), r = [];
      D.forEach(function (d) { var h = n(d.h + ' ' + d.p), t = n(d.t), s = 0;
        for (var k = 0; k < m.length; k++) { var a = h.indexOf(m[k]) >= 0, b2 = t.indexOf(m[k]) >= 0; if (!a && !b2) return; s += (a ? 10 : 0) + (b2 ? 1 : 0); }
        r.push([s, d]); });
      r.sort(function (a, b2) { return b2[0] - a[0]; });
      ul.innerHTML = r.slice(0, 7).map(function (x) { var d = x[1]; return '<li><a href="' + d.u + '"><span class="p">' + e(d.u === '/' ? 'Accueil' : d.p) + '</span><span class="t">' + e(d.h || d.p) + '</span></a></li>'; }).join('')
        + '<li><a class="tout" href="/recherche/?q=' + encodeURIComponent(v) + '">' + (r.length ? 'Tous les résultats (' + r.length + ') →' : 'Aucun résultat') + '</a></li>';
    }
    var tm; q.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(cherche, 120); });
    b.addEventListener('click', function (ev) { ev.stopPropagation(); pn.hidden = !pn.hidden; b.setAttribute('aria-expanded', !pn.hidden); if (!pn.hidden) { charge(); q.focus(); } });
    document.addEventListener('click', function (ev) { if (!pn.hidden && !pn.contains(ev.target) && !b.contains(ev.target)) { pn.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') pn.hidden = true; });
  })();
  // Règle du site : jamais de rouge (bordeaux) sur du bleu. Tout texte rougeâtre posé sur un fond bleu sombre passe en blanc cassé.
  (function () {
    function rgb(v) { var m = v && v.match(/[\d.]+/g); return m ? m.map(Number) : null; }
    function fond(e) { while (e && e.nodeType === 1) { var b = rgb(getComputedStyle(e).backgroundColor); if (b && (b.length < 4 || b[3] > .5)) return b; e = e.parentNode; } return rgb(getComputedStyle(document.body).backgroundColor); }
    function rouge(c) { return c && c[0] > c[2] + 25 && c[0] > c[1] + 25 && (c.length < 4 || c[3] > .3); }
    function bleu(b) { return b && b[2] > b[0] + 15 && (0.299 * b[0] + 0.587 * b[1] + 0.114 * b[2]) < 120; }
    function corrige() {
      document.querySelectorAll('body *:not(script):not(style):not(svg *)').forEach(function (e) {
        var s = getComputedStyle(e), c = rgb(s.color), k = rgb(s.webkitTextStrokeColor);
        if (!rouge(c) && !rouge(k)) return;
        if (!bleu(fond(e))) return;
        if (rouge(c)) e.style.setProperty('color', '#fbf9f5', 'important');
        if (rouge(k) && s.webkitTextStrokeWidth !== '0px') e.style.setProperty('-webkit-text-stroke-color', 'rgba(251,249,245,.85)', 'important');
      });
    }
    if (document.readyState === 'complete') setTimeout(corrige, 50); else addEventListener('load', function () { setTimeout(corrige, 50); });
    setTimeout(corrige, 1500);
  })();

  // Bannière de traduction : seulement si la langue du navigateur n'est pas le français (pas de géolocalisation)
  (function () {
    var nl = (navigator.languages && navigator.languages[0]) || navigator.language || 'fr';
    var code = nl.toLowerCase().split('-')[0];
    if (code === 'fr' || /translate\.goog$/.test(location.hostname)) return;
    try { if (localStorage.getItem('se-trad-ferme')) return; } catch (e) {}
    var T = {
      en: ['This site is in French.', 'Read it in English'], de: ['Diese Seite ist auf Französisch.', 'Auf Deutsch lesen'],
      es: ['Este sitio está en francés.', 'Leer en español'], it: ['Questo sito è in francese.', 'Leggi in italiano'],
      pl: ['Ta strona jest po francusku.', 'Czytaj po polsku'], nl: ['Deze site is in het Frans.', 'Lees in het Nederlands'],
      pt: ['Este site está em francês.', 'Ler em português']
    };
    var t = T[code];
    if (!t) { var nom = code; try { nom = new Intl.DisplayNames([code], { type: 'language' }).of(code); } catch (e) {} t = ['This site is in French.', 'Translate (' + nom + ')']; }
    var tl = code === 'zh' ? (/tw|hk|hant/i.test(nl) ? 'zh-TW' : 'zh-CN') : code;
    var b = document.createElement('div');
    b.className = 'se-trad'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Translation');
    b.innerHTML = '<span>' + t[0] + '</span><a href="' + (location.pathname === '/' && (code === 'en' || code === 'de') ? '/' + code + '/' : 'https://translate.google.com/translate?sl=fr&tl=' + tl + '&u=' + encodeURIComponent(location.href)) + '" rel="noopener">' + t[1] + ' →</a><button type="button" aria-label="Close">×</button>';
    var st = document.createElement('style');
    st.textContent = '.se-trad{position:fixed;z-index:150;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1rem;padding:.75rem .8rem .75rem 1.1rem;background:#213448;color:#fbf9f5;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:500 .95rem/1.3 "Cabinet Grotesk","Helvetica Neue",Arial,sans-serif}'
      + '.se-trad a{color:#fbf9f5;font-weight:600;text-underline-offset:3px}'
      + '.se-trad button{margin-left:auto;width:32px;height:32px;border:0;border-radius:50%;background:rgba(251,249,245,.14);color:#fbf9f5;font-size:1.2rem;line-height:1;cursor:pointer}'
      + '@media (max-width:520px){.se-trad{border-radius:14px}}';
    document.head.appendChild(st); document.body.appendChild(b);
    b.querySelector('button').addEventListener('click', function () { b.remove(); try { localStorage.setItem('se-trad-ferme', '1'); } catch (e) {} });
  })();

  burger.addEventListener('click', function () {
    if (menu.classList.contains('open')) closeMenu(); else openMenu();
  });
  // Toucher en dehors de la liste la referme
  document.addEventListener('click', function (e) {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) closeMenu();
  });
  closeBtn.addEventListener('click', closeMenu);

  /* Rubriques dépliantes : une seule ouverte ; celle de la page en cours est ouverte d'office */
  var groupes = menu.querySelectorAll('.nm-groupe');
  groupes.forEach(function (g) {
    var b = g.querySelector('.nm-titre');
    if (g.querySelector('a.active')) { g.classList.add('ouvert'); b.setAttribute('aria-expanded', 'true'); }
    b.addEventListener('click', function () {
      var ouvrir = !g.classList.contains('ouvert');
      groupes.forEach(function (x) { x.classList.remove('ouvert'); x.querySelector('.nm-titre').setAttribute('aria-expanded', 'false'); });
      if (ouvrir) { g.classList.add('ouvert'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  /* Grande flèche de retour à l'accueil, juste avant le pied de page (toutes les pages sauf l'accueil) */
  (function () {
    var pied = document.querySelector('footer.pied');
    if (!pied || location.pathname === '/' || location.pathname === '/index.html') return;
    var st = document.createElement('style');
    st.textContent = [
      '.retour-accueil{display:block;max-width:1240px;margin:0 auto;padding:3.4rem max(22px,env(safe-area-inset-left,0px)) 4.4rem;text-decoration:none;color:#4a1518;font-family:"Cabinet Grotesk","Helvetica Neue",Arial,sans-serif}',
      '.retour-accueil .ra-filet{display:block;border-top:1px solid rgba(33,52,72,.18);margin-bottom:2.4rem}',
      '.retour-accueil .ra-lab{display:block;font-weight:600;font-size:.78rem;letter-spacing:.24em;text-transform:uppercase;color:#59626e;margin-bottom:1rem}',
      '.retour-accueil .ra-ligne{display:flex;align-items:center;gap:clamp(1rem,3vw,2.4rem)}',
      '.retour-accueil svg{flex:none;width:clamp(90px,16vw,230px);height:auto;overflow:visible;transition:transform .5s cubic-bezier(.22,1,.36,1)}',
      '.retour-accueil b{font-weight:500;font-size:clamp(2.4rem,7.5vw,6.2rem);line-height:.9;letter-spacing:-.045em;text-transform:uppercase}',
      '.retour-accueil:hover svg,.retour-accueil:focus-visible svg{transform:translateX(-14px)}',
      '.retour-accueil.sur-sombre{color:#fff}.retour-accueil.sur-sombre .ra-lab{color:rgba(255,255,255,.7)}.retour-accueil.sur-sombre .ra-filet{border-top-color:rgba(255,255,255,.25)}',
      '@media (prefers-reduced-motion:reduce){.retour-accueil svg{transition:none}}'
    ].join('');
    document.head.appendChild(st);
    var a = document.createElement('a');
    a.className = 'retour-accueil'; a.href = '/';
    a.innerHTML = '<span class="ra-filet" aria-hidden="true"></span><span class="ra-lab">Basilique Saint-Epvre</span>'
      + '<span class="ra-ligne"><svg viewBox="0 0 230 60" aria-hidden="true"><path d="M228 30H8M34 4 6 30l28 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square"/></svg><b>Retour à l’accueil</b></span>';
    var avant = document.querySelector('.cul-de-lampe') && document.querySelector('.cul-de-lampe').nextElementSibling === pied ? document.querySelector('.cul-de-lampe') : pied;
    pied.parentNode.insertBefore(a, avant);
    // Sur un fond sombre (bleu, bordeaux), le lien passe en blanc
    var el = a.parentNode, bg = '';
    while (el && el !== document.documentElement) { bg = getComputedStyle(el).backgroundColor; if (bg && !/rgba\(.*, 0\)|transparent/.test(bg)) break; el = el.parentNode; bg = ''; }
    if (!bg) bg = getComputedStyle(document.body).backgroundColor;
    var m = bg.match(/\d+(\.\d+)?/g);
    if (m && (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 110) a.classList.add('sur-sombre');
  })();

  /* Petite flèche de retour en haut à gauche : courte, épaisse, attirée par la souris */
  (function () {
    if (location.pathname === '/' || location.pathname === '/index.html' || /^\/carte\//.test(location.pathname)) return;
    var st = document.createElement('style');
    st.textContent = [
      '.retour-haut{position:absolute;z-index:60;top:calc(18px + env(safe-area-inset-top,0px));left:max(18px,env(safe-area-inset-left,0px));display:flex;align-items:center;gap:.55rem;padding:.55rem .7rem;text-decoration:none;font:600 .78rem/1 "Cabinet Grotesk","Helvetica Neue",Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#fff;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .3s}',
      '.retour-haut.clair{color:#4a1518}',
      '.retour-haut svg{width:34px;height:22px;overflow:visible}',
      '.retour-haut span{opacity:.85}',
      '@media (max-width:700px){.retour-haut span{display:none}.retour-haut{top:calc(22px + env(safe-area-inset-top,0px))}}'
    ].join('');
    document.head.appendChild(st);
    var a = document.createElement('a');
    a.className = 'retour-haut'; a.href = '/'; a.setAttribute('aria-label', 'Retour à l’accueil');
    a.innerHTML = '<svg viewBox="0 0 34 22" aria-hidden="true"><path d="M32 11H5M14 2 4 11l10 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg><span>Accueil</span>';
    document.body.appendChild(a);
    // couleur selon le fond derrière : blanc sur bordeaux ou bleu, bordeaux sur papier
    function teinte() {
      a.style.visibility = 'hidden'; var r = a.getBoundingClientRect(), el = document.elementFromPoint(r.left + 10, r.top + r.height / 2 + scrollY - scrollY); a.style.visibility = '';
      var bg = 'rgba(0, 0, 0, 0)'; while (el && (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) { bg = getComputedStyle(el).backgroundColor; el = el.parentElement; }
      var m = bg.match(/\d+/g) || [255, 255, 255], lum = (+m[0] * .3 + +m[1] * .59 + +m[2] * .11);
      a.classList.toggle('clair', lum > 160);
    }
    addEventListener('load', teinte); teinte();
    // attirée par la souris, sans jamais trop s'éloigner
    if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      addEventListener('mousemove', function (e) {
        var r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
        if (d < 150) { var f = (1 - d / 150) * .35; a.style.transform = 'translate(' + (dx * f).toFixed(1) + 'px,' + (dy * f).toFixed(1) + 'px)'; }
        else if (a.style.transform) a.style.transform = '';
      }, { passive: true });
    }
  })();
})();

/* Glossaire : un petit « i » après les mots difficiles, avec leur définition au survol ou au toucher */
(function () {
  'use strict';
  var G = [
    ['cappa magna', 'Grande chape à très longue traîne, portée par les évêques et certains prélats lors des cérémonies solennelles.'],
    ['amict', 'Linge de lin que le prêtre pose sur ses épaules et autour du cou, sous l’aube.'],
    ['aube', 'Longue tunique de lin blanc portée par le prêtre sous la chasuble.'],
    ['cingulum', 'Cordon qui serre l’aube à la taille.'],
    ['chasuble', 'Vêtement sans manches que le prêtre revêt par-dessus l’aube pour célébrer la messe.'],
    ['chape', 'Grand manteau liturgique en demi-cercle, porté pour les processions et les offices solennels.'],
    ['dalmatique', 'Vêtement à manches courtes porté par le diacre.'],
    ['étole', 'Longue bande d’étoffe que le prêtre porte autour du cou, insigne de son ministère.'],
    ['orfroi', 'Large bande brodée, souvent d’or, qui orne un vêtement liturgique.'],
    ['chaperon', 'Pièce en forme d’écusson cousue au dos d’une chape, souvent richement brodée.'],
    ['missel', 'Livre qui contient les prières et les lectures de la messe.'],
    ['marouflée', 'Peinte sur une toile, puis collée sur le mur.'],
    ['marouflées', 'Peintes sur une toile, puis collées sur le mur.'],
    ['abat-voix', 'Dais placé au-dessus de la chaire pour renvoyer la voix du prédicateur vers les fidèles.'],
    ['lutrin', 'Grand pupitre sur lequel on pose les livres de chant.'],
    ['stalles', 'Sièges de bois alignés dans le chœur, réservés au clergé.'],
    ['châsse', 'Coffre précieux qui renferme les reliques d’un saint.'],
    ['reliquaire', 'Objet d’orfèvrerie qui contient des reliques.'],
    ['ostensoir', 'Pièce d’orfèvrerie en forme de soleil où l’on présente l’hostie aux fidèles.'],
    ['ciboire', 'Vase sacré à couvercle où l’on conserve les hosties.'],
    ['burettes', 'Petits flacons qui contiennent l’eau et le vin de la messe.'],
    ['conseil de fabrique', 'Assemblée de paroissiens laïcs qui gérait les biens et l’argent de la paroisse.'],
    ['basilique mineure', 'Titre d’honneur donné par le pape à une église remarquable.'],
    ['transept', 'Nef transversale qui coupe la nef principale et donne à l’église son plan en croix.'],
    ['croisée', 'Endroit où le transept croise la nef principale.'],
    ['quadrilobe', 'Ornement formé de quatre arcs de cercle, comme un trèfle à quatre feuilles.'],
    ['remplages', 'Armature de pierre découpée qui divise une fenêtre gothique.'],
    ['pinacle', 'Petite pyramide de pierre élancée qui couronne un contrefort.'],
    ['clochetons', 'Petits clochers décoratifs, purement ornementaux.'],
    ['protonotaire', 'Titre de prélat d’honneur accordé par le pape, qui permet d’être appelé « Monseigneur ».'],
    ['prélat', 'Haut dignitaire de l’Église : évêque, abbé, ou prêtre honoré de ce titre.'],
    ['prélats', 'Hauts dignitaires de l’Église : évêques, abbés, ou prêtres honorés de ce titre.'],
    ['noces d’or', 'Ici, les cinquante ans de prêtrise.'],
    ['Concordat', 'Accord de 1801 entre Bonaparte et le pape, qui rétablit le culte catholique après la Révolution.'],
    ['indulgences', 'Remises de peine accordées par l’Église pour des péchés déjà pardonnés.'],
    ['bourdon', 'La plus grosse et la plus grave des cloches.'],
    ['montres', 'Tuyaux d’orgue placés en façade, visibles depuis la nef.'],
    ['machine Barker', 'Mécanisme à air comprimé, inventé par Charles Barker, qui allège le toucher des claviers de l’orgue.'],
    ['fonts baptismaux', 'Cuve de pierre qui contient l’eau du baptême.'],
    ['chanoine', 'Prêtre membre du chapitre d’une cathédrale ou d’une collégiale.'],
    ['épigraphie', 'Étude des inscriptions gravées.'],
    ['phylactère', 'Banderole portant une inscription, tenue par un personnage peint ou sculpté.'],
    ['ex-voto', 'Objet ou plaque offert en remerciement d’une grâce obtenue.'],
    ['nimbe', 'Cercle de lumière autour de la tête d’un saint.'],
    ['crosse', 'Bâton recourbé de l’évêque, signe du pasteur.'],
    ['mitre', 'Haute coiffure de l’évêque, en forme de bouclier pointu.'],
    ['vicaire', 'Prêtre qui assiste le curé de la paroisse.'],
    ['sacristie', 'Salle où l’on garde les vêtements et objets du culte, et où le prêtre se prépare.'],
    ['étayées', 'Soutenues provisoirement par des étais, c’est-à-dire des poutres ou des cadres de bois ou de métal, pour éviter qu’elles ne se déforment ou ne s’effondrent en attendant les travaux.'],
    ['défauts de maçonnerie', 'Erreurs dans la construction des murs : pierres mal posées ou mal choisies, joints de mortier insuffisants, assises qui n’ont pas eu le temps de sécher et de se tasser.'],
    ['vieillissement prématuré', 'Usure arrivée bien plus tôt que prévu : la pierre se dégrade, s’effrite ou se fissure après quelques décennies au lieu de plusieurs siècles.']
  ];
  var zone = document.querySelector('main') || document.body;
  if (!zone || document.body.dataset.glossaire === 'non') return;
  var st = document.createElement('style');
  st.textContent = [
    '.gl{white-space:nowrap}',
    '.gl-i{display:inline-grid;place-items:center;width:1.05em;height:1.05em;margin-left:.18em;vertical-align:.12em;border:1px solid currentColor;border-radius:50%;background:none;color:inherit;font:600 .62em/1 Georgia,serif;font-style:italic;cursor:help;opacity:.7;padding:0}',
    '.gl-i:hover,.gl-i:focus-visible,.gl-i[aria-expanded="true"]{opacity:1}',
    '.gl-bulle{position:fixed;z-index:200;max-width:min(300px,calc(100vw - 32px));padding:.75rem .9rem;background:#213448;color:#fbf9f5;border-radius:4px;font:400 .9rem/1.45 "Cabinet Grotesk","Helvetica Neue",Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);border:1px solid rgba(251,249,245,.25);white-space:normal;text-transform:none;letter-spacing:0;pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity .18s,transform .18s}',
    '.gl-bulle b{display:block;font:600 .72rem/1.2 "Cabinet Grotesk",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;opacity:.7;margin-bottom:.3rem}',
    '.gl-bulle.on{opacity:1;transform:none}'
  ].join('');
  document.head.appendChild(st);
  var bulle = document.createElement('div'); bulle.className = 'gl-bulle'; bulle.setAttribute('role', 'tooltip'); bulle.id = 'gl-bulle';
  document.body.appendChild(bulle);
  var ouvert = null;
  function montre(btn) {
    ouvert = btn; btn.setAttribute('aria-expanded', 'true');
    bulle.innerHTML = '<b>' + btn.dataset.t + '</b>' + btn.dataset.d;
    bulle.classList.add('on');
    var r = btn.getBoundingClientRect(), w = bulle.offsetWidth, h = bulle.offsetHeight;
    var x = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), innerWidth - w - 16);
    var y = r.top - h - 10; if (y < 12) y = r.bottom + 10;
    bulle.style.left = x + 'px'; bulle.style.top = y + 'px';
  }
  function cache() { if (ouvert) ouvert.setAttribute('aria-expanded', 'false'); ouvert = null; bulle.classList.remove('on'); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var fait = {};
  var exclus = 'a,button,script,style,h1,h2,nav,header .tete,.gl,.gl-bulle,summary,cite,figcaption,.kick,.num,[aria-hidden="true"],.lecture-texte,code,svg,h3,.no-gl';
  G.forEach(function (g) {
    var re = new RegExp('(^|[^\\p{L}\\-])(' + esc(g[0]) + ')(?![\\p{L}\\-])', 'iu');
    var w = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      if (!n.nodeValue.trim() || !n.parentElement || n.parentElement.closest(exclus)) return NodeFilter.FILTER_REJECT;
      return re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    } });
    var n = w.nextNode(); if (!n || fait[g[0].toLowerCase()]) return;
    fait[g[0].toLowerCase()] = 1;
    var m = n.nodeValue.match(re), i = m.index + m[1].length, mot = m[2];
    var apres = n.splitText(i); apres.nodeValue = apres.nodeValue.slice(mot.length);
    var s = document.createElement('span'); s.className = 'gl';
    s.appendChild(document.createTextNode(mot));
    var b = document.createElement('button'); b.type = 'button'; b.className = 'gl-i'; b.textContent = 'i';
    b.dataset.t = g[0]; b.dataset.d = g[1];
    b.setAttribute('aria-label', 'Définition : ' + g[0]); b.setAttribute('aria-describedby', 'gl-bulle'); b.setAttribute('aria-expanded', 'false');
    s.appendChild(b); n.parentNode.insertBefore(s, apres);
  });
  document.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('.gl-i'); if (b) montre(b); });
  document.addEventListener('mouseout', function (e) { var b = e.target.closest && e.target.closest('.gl-i'); if (b && matchMedia('(hover: hover)').matches) cache(); });
  document.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('gl-i')) montre(e.target); });
  document.addEventListener('focusout', function (e) { if (e.target.classList && e.target.classList.contains('gl-i')) cache(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.gl-i');
    if (b) { e.preventDefault(); e.stopPropagation(); if (ouvert === b) cache(); else montre(b); } else cache();
  });
  addEventListener('scroll', cache, { passive: true });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') cache(); });
})();

/* Images en cours de chargement : un petit message et une barre animée occupent la place
   au lieu d'un espace vide. N'apparaît que si l'image met plus d'un quart de seconde. */
(function () {
  'use strict';
  function suit(img) {
    if (img.dataset.chargeVu) return;
    img.dataset.chargeVu = '1';
    if (img.complete && img.naturalWidth) return;
    function fini() { img.classList.remove('img-charge'); }
    img.addEventListener('load', fini);
    img.addEventListener('error', fini);
    setTimeout(function () {
      if (img.complete && img.naturalWidth) return;
      var r = img.getBoundingClientRect();
      if (r.width && r.width < 60) return;
      img.classList.add('img-charge');
    }, 250);
  }
  function tout(racine) { (racine.querySelectorAll ? racine.querySelectorAll('img') : []).forEach(suit); }
  function demarre() {
    tout(document);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.tagName === 'IMG') suit(n); else tout(n); } });
        if (m.type === 'attributes' && m.target.tagName === 'IMG') { delete m.target.dataset.chargeVu; m.target.classList.remove('img-charge'); suit(m.target); }
      });
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarre); else demarre();
})();

/* ── Gravures et photos de fond chargées à l'approche de l'écran (règle « proche » dans nav.css) ── */
(function () {
  var SEL = '[style*="--src:url"]:not(.proche), [style*="background-image:url"]:not(.proche, .tard, i)';
  // on ne montre l'image qu'une fois prête ; si sa case est déjà à l'écran, elle se fond au lieu de surgir
  function montre(v) {
    if (v.__c) return; v.__c = 1; if (io) io.unobserve(v);
    var m = /url\(["']?([^"')]+)/.exec(v.getAttribute('style') || ''), im = new Image(), fait = false;
    function pose() { if (fait) return; fait = true; requestAnimationFrame(function () { var b = v.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) v.classList.add('fondu'); v.classList.add('proche'); }); }
    if (!m) { pose(); return; }
    im.src = m[1]; if (im.decode) im.decode().then(pose, pose); else { im.onload = im.onerror = pose; }
  }
  function charge(el) {
    // les voisins directs du même type (cartes d'un éventail) arrivent ensemble
    [].forEach.call(el.parentNode ? el.parentNode.children : [el], function (v) {
      if (v === el || (v.className === el.className && v.matches(SEL))) montre(v);
    });
  }
  var io = 'IntersectionObserver' in window && new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && !e.target.classList.contains('proche')) charge(e.target); });
  }, { rootMargin: '1600px 0px' });
  function suis(el) { if (io) io.observe(el); else el.classList.add('proche'); }
  function tout(r) { if (r.matches && r.matches(SEL)) suis(r); r.querySelectorAll(SEL).forEach(suis); }
  function demarre() {
    tout(document);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) tout(n); }); }); }).observe(document.body, { childList: true, subtree: true });
    // une fois la page ouverte, les gravures (légères) se préparent une par une, sans gêner le défilement ; pas en économie de données
    function suivante() { var v = document.querySelector('[style*="--src:url"]:not(.proche, .fil)'); if (!v) return; v.classList.add('fil'); var m = /url\(["']?([^"')]+)/.exec(v.getAttribute('style') || ''), im = new Image(), apres = function () { setTimeout(suivante, 60); }; if (!m) { apres(); return; } im.onload = im.onerror = apres; im.src = m[1]; }
    if (!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')))) { var lance = function () { setTimeout(suivante, 600); }; if (document.readyState === 'complete') lance(); else addEventListener('load', lance); }
    addEventListener('beforeprint', function () { document.querySelectorAll(SEL).forEach(function (e) { e.classList.add('proche'); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarre); else demarre();
})();
