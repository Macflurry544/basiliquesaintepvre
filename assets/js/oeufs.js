/* ══ Easter eggs de Saint-Epvre ══════════════════════════════════════
   Chargé sur toutes les pages par nav.js.

   Au clavier (n'importe où, hors champs de saisie) :
     · « ding »              les cloches sonnent la volée
     · « merklin » ou « bruckner »   le grand orgue joue quelques accords
     · « vitrail »           la lumière des verrières traverse la page
     · « morey »             la façade de Morey se dresse en bas de l'écran
     · « gigout »            un mot sur le perdant du concours de 1862
     · « ilots »             les îlots de Saint-Epvre, à visiter en défilant (ceux du site sur la page Contact)
     · code Konami           la carte de visite de Mgr Trouillet
   Au doigt ou à la souris :
     · 5 touches rapides sur le grand titre : cloches (Cloches), orgue (Grandes orgues),
       vitrail (Vitraux), Trouillet (Trouillet), îlots (Architecture et Contact), façade (Formes), sinon cloches
     · 7 touches sur la rosace du pied de page : elle tourne, et Morey compte en nombres impairs
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__oeufs) return; window.__oeufs = true;

  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  /* ── Styles, aux couleurs du site ── */
  var css = el('style');
  css.textContent = [
    '.oe-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:300;transform:translate(-50%,16px);max-width:min(560px,calc(100vw - 32px));padding:.85rem 1.3rem;border-radius:999px;background:#4a1518;color:#fbf9f5;font:500 1rem/1.35 "Cabinet Grotesk","Helvetica Neue",Arial,sans-serif;text-align:center;box-shadow:0 14px 34px -14px rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .35s,transform .45s cubic-bezier(.22,1,.36,1)}',
    '.oe-toast.on{opacity:1;transform:translate(-50%,0)}',
    '@keyframes oe-swing{0%,100%{rotate:0deg}25%{rotate:-7deg}75%{rotate:7deg}}',
    '.oe-swing{transform-origin:50% 0;animation:oe-swing .9s ease-in-out 3}',
    '.oe-lumiere{position:fixed;inset:0;z-index:290;pointer-events:none;mix-blend-mode:multiply;opacity:0;transition:opacity 1.4s ease}',
    '.oe-lumiere.on{opacity:1}',
    '.oe-lumiere i{position:absolute;width:40vmax;height:40vmax;border-radius:50%;filter:blur(70px);opacity:.32;animation:oe-drift 9s ease-in-out infinite alternate}',
    '@keyframes oe-drift{to{transform:translate(16vw,20vh) scale(1.2)}}',
    '.oe-orgue{position:fixed;left:50%;bottom:0;z-index:290;transform:translateX(-50%);display:flex;align-items:flex-end;gap:7px;pointer-events:none;padding-bottom:env(safe-area-inset-bottom,0px)}',
    '.oe-orgue i{display:block;width:16px;border-radius:8px 8px 0 0;background:#4a1518;box-shadow:inset 0 0 0 2px rgba(251,249,245,.35);transform:scaleY(0);transform-origin:bottom;transition:transform .55s cubic-bezier(.22,1,.36,1),background .25s}',
    '.oe-orgue.on i{transform:scaleY(1)}',
    '.oe-orgue i.joue{background:#213448}',
    '.oe-facade{position:fixed;left:50%;bottom:0;z-index:290;width:min(46vh,70vw);aspect-ratio:1253/1976;background:#213448;-webkit-mask:url(/assets/ornements/facade.svg?v=1) center bottom/contain no-repeat;mask:url(/assets/ornements/facade.svg?v=1) center bottom/contain no-repeat;transform:translate(-50%,105%);transition:transform 1.6s cubic-bezier(.22,1,.36,1);pointer-events:none}',
    '.oe-facade.on{transform:translate(-50%,8%)}',
    '@keyframes oe-tour{to{rotate:1080deg}}',
    '.oe-tourne{animation:oe-tour 2.4s cubic-bezier(.45,0,.2,1)}',
    '.oe-carte{position:fixed;inset:0;z-index:310;display:grid;place-items:center;padding:24px;background:rgba(20,14,16,.62);opacity:0;pointer-events:none;transition:opacity .35s}',
    '.oe-carte.on{opacity:1;pointer-events:auto}',
    '.oe-carte>div{max-width:460px;padding:2.4rem 2rem 2rem;border-radius:22px;background:#fbf9f5;color:#213448;text-align:center;transform:translateY(14px) scale(.98);transition:transform .45s cubic-bezier(.22,1,.36,1);font-family:"Cabinet Grotesk","Helvetica Neue",Arial,sans-serif}',
    '.oe-carte.on>div{transform:none}',
    '.oe-carte .oe-orn{width:58px;height:84px;margin:0 auto 1rem;background:#4a1518;-webkit-mask:url(/assets/ornements/applique.svg?v=1) center/contain no-repeat;mask:url(/assets/ornements/applique.svg?v=1) center/contain no-repeat}',
    '.oe-carte small{display:block;font:600 .75rem/1 "Cabinet Grotesk",sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#4a1518}',
    '.oe-carte h3{margin:.6rem 0 .8rem;font:500 2rem/1 "Cabinet Grotesk",sans-serif;letter-spacing:-.03em;text-transform:uppercase}',
    '.oe-carte p{margin:0 0 1.4rem;font-size:1.06rem;line-height:1.6}',
    '.oe-carte button{font:600 .95rem "Cabinet Grotesk",sans-serif;padding:.8rem 1.4rem;border:0;border-radius:999px;background:#4a1518;color:#fbf9f5;cursor:pointer}',
    '@media (prefers-reduced-motion:reduce){.oe-swing,.oe-tourne,.oe-lumiere i{animation:none}.oe-facade,.oe-orgue i,.oe-toast,.oe-carte>div{transition:none}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── Petit message en bas de l'écran ── */
  var toast = el('div', 'oe-toast'); toast.setAttribute('role', 'status'); body.appendChild(toast);
  var toastT;
  function annoncer(txt, duree) {
    toast.textContent = txt; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, duree || 4200);
  }

  /* ── Son : tout est synthétisé, rien à télécharger ── */
  var audio = null;
  function ctx() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    if (!audio) audio = new AC();
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }
  // Une cloche de bronze : partiels inharmoniques (bourdon, fondamentale, tierce mineure, quinte, octave…)
  function cloche(freq, quand) {
    var c = ctx(); if (!c) return;
    var t = c.currentTime + (quand || 0), sortie = c.createGain(); sortie.gain.value = .2; sortie.connect(c.destination);
    [[.5, .9, 9], [1, 1, 6], [1.183, .55, 4.5], [1.506, .45, 3.5], [2, .5, 3], [2.514, .25, 2], [3.011, .18, 1.6], [4.166, .1, 1.1]].forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[1], t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + p[2]);
      o.connect(g); g.connect(sortie); o.start(t); o.stop(t + p[2] + .1);
    });
  }

  /* ── Les œufs ── */
  var h1 = document.querySelector('h1');

  function cloches() {
    [[196, 0], [261.6, .7], [329.6, 1.25], [196, 1.9], [261.6, 2.5]].forEach(function (n) { cloche(n[0], n[1]); });
    if (h1 && !reduit) { h1.classList.remove('oe-swing'); void h1.offsetWidth; h1.classList.add('oe-swing'); }
    annoncer('Les cloches de Saint-Epvre sonnent la volée');
  }

  function orgue() {
    var c = ctx(); if (!c || document.querySelector('.oe-orgue')) return;
    var tuyaux = el('div', 'oe-orgue');
    [70, 96, 128, 160, 196, 230, 196, 160, 128, 96, 70].forEach(function (h) { var i = el('i'); i.style.height = h + 'px'; tuyaux.appendChild(i); });
    body.appendChild(tuyaux);
    requestAnimationFrame(function () { tuyaux.classList.add('on'); });
    var accords = [[130.8, 164.8, 196, 261.6], [110, 130.8, 164.8, 220], [116.5, 146.8, 174.6, 233.1], [130.8, 164.8, 196, 261.6]];
    var sortie = c.createGain(); sortie.gain.value = .055; sortie.connect(c.destination);
    var trem = c.createOscillator(), tremG = c.createGain();
    trem.frequency.value = 5.2; tremG.gain.value = .01; trem.connect(tremG); tremG.connect(sortie.gain); trem.start();
    var t0 = c.currentTime + .05, d = 1.6;
    accords.forEach(function (acc, k) {
      var t = t0 + k * d;
      acc.forEach(function (f) {
        [1, 2, 4].forEach(function (mult, m) {
          var o = c.createOscillator(), g = c.createGain(), v = [1, .45, .2][m];
          o.type = m === 0 ? 'triangle' : 'sine'; o.frequency.value = f * mult;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .08);
          g.gain.setValueAtTime(v, t + d - .05); g.gain.linearRampToValueAtTime(0, t + d + (k === accords.length - 1 ? 1.4 : .05));
          o.connect(g); g.connect(sortie); o.start(t); o.stop(t + d + 1.5);
        });
      });
      setTimeout(function () { [].forEach.call(tuyaux.children, function (p, n) { p.classList.toggle('joue', (n + k) % 3 === 0); }); }, (t - c.currentTime) * 1000);
    });
    var fin = (accords.length * d + 1.6) * 1000;
    setTimeout(function () { tuyaux.classList.remove('on'); trem.stop(); }, fin);
    setTimeout(function () { tuyaux.remove(); }, fin + 800);
    annoncer('Le grand orgue Merklin, inauguré par Bruckner en 1869, vous salue', 6000);
  }

  var lumiereEnCours = false;
  function vitrail() {
    annoncer('La lumière des vitraux de Geyling traverse la nef', 5000);
    if (lumiereEnCours) return; lumiereEnCours = true;
    var l = el('div', 'oe-lumiere');
    ['#1d4fa0', '#b3261e', '#e6b422', '#2f7d4a', '#6b2fa0'].forEach(function (c, i) {
      var t = el('i'); t.style.background = c; t.style.left = (i * 19 - 10) + 'vw'; t.style.top = ((i * 37) % 70 - 10) + 'vh'; t.style.animationDelay = (-i * 1.7) + 's';
      l.appendChild(t);
    });
    body.appendChild(l);
    requestAnimationFrame(function () { l.classList.add('on'); });
    setTimeout(function () { l.classList.remove('on'); }, 9000);
    setTimeout(function () { l.remove(); lumiereEnCours = false; }, 10600);
  }

  function facade() {
    if (document.querySelector('.oe-facade')) return;
    var f = el('div', 'oe-facade'); f.setAttribute('aria-hidden', 'true'); body.appendChild(f);
    requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add('on'); }); });
    annoncer('Prosper Morey, 1863 : 84 mètres de tour pour 84 mètres d’église', 6000);
    setTimeout(function () { f.classList.remove('on'); }, 6500);
    setTimeout(function () { f.remove(); }, 8300);
  }

  function gigout() {
    annoncer('Léopold Gigout, médaille d’or en 1862… et toujours pas le chantier. Il s’en plaindra en 205 pages, en 1891.', 7000);
  }

  function trouillet() {
    if (document.querySelector('.oe-carte')) return;
    var carte = el('div', 'oe-carte',
      '<div role="dialog" aria-modal="true" aria-label="Mgr Joseph Trouillet"><div class="oe-orn" aria-hidden="true"></div>'
      + '<small>Vous l’avez trouvé</small><h3>Mgr Trouillet</h3>'
      + '<p>Le curé bâtisseur. À partir de 1865, il quête dans toute l’Europe pour sa nouvelle église : Napoléon III, l’empereur François-Joseph et le pape Pie IX comptent parmi les donateurs.</p>'
      + '<button type="button">Refermer</button></div>');
    body.appendChild(carte);
    requestAnimationFrame(function () { carte.classList.add('on'); });
    var avant = document.activeElement;
    function fermer() { carte.classList.remove('on'); document.removeEventListener('keydown', echap); setTimeout(function () { carte.remove(); if (avant && avant.focus) avant.focus(); }, 400); }
    function echap(e) { if (e.key === 'Escape') fermer(); }
    document.addEventListener('keydown', echap);
    carte.querySelector('button').addEventListener('click', fermer);
    carte.addEventListener('click', function (e) { if (e.target === carte) fermer(); });
    carte.querySelector('button').focus();
  }

  // Pages cachées : sans 3D possible (ou animations réduites), l'œuf d'avant prend le relais
  function ilots(sinon) {
    var ok = false; try { ok = !reduit && !!document.createElement('canvas').getContext('webgl2'); } catch (e) {}
    if (ok) location.href = /contact/.test(location.pathname) ? '/ilots/contact/' : '/ilots/architecture/'; else sinon();
  }

  function rosace(r) {
    if (!reduit) { r.classList.remove('oe-tourne'); void r.offsetWidth; r.classList.add('oe-tourne'); }
    annoncer('7 travées, 5 chapelles, 3 travées de chœur : Morey ne comptait qu’en nombres impairs', 6000);
  }

  /* ── Déclencheurs au clavier ── */
  var tape = '', touches = [], KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    touches.push(e.key.length === 1 ? e.key.toLowerCase() : e.key); touches = touches.slice(-10);
    if (touches.join(' ') === KONAMI) { touches = []; trouillet(); return; }
    if (e.key.length !== 1) return;
    tape = (tape + e.key.toLowerCase()).slice(-12);
    var mots = { ding: cloches, merklin: orgue, bruckner: orgue, vitrail: vitrail, morey: facade, gigout: gigout, ilots: function () { ilots(facade); }, 'îlots': function () { ilots(facade); } };
    for (var m in mots) if (tape.slice(-m.length) === m) { tape = ''; mots[m](); break; }
  });

  /* ── Déclencheurs au doigt ── */
  function touchesRepetees(cible, nombre, action) {
    var n = 0, t;
    cible.addEventListener('click', function () {
      n++; clearTimeout(t); t = setTimeout(function () { n = 0; }, 900);
      if (n >= nombre) { n = 0; action(); }
    });
  }
  var page = location.pathname;
  if (h1) touchesRepetees(h1, 5,
    /orgues/.test(page) ? orgue : /vitraux/.test(page) ? vitrail : /trouillet/.test(page) ? trouillet : /architecture/.test(page) ? function () { ilots(facade); } : /contact/.test(page) ? function () { ilots(cloches); } : /formes/.test(page) ? facade : cloches);
  var r = document.querySelector('.pied .rosace-pied, .pied .rosace, .pied .orn');
  if (r) touchesRepetees(r, 7, function () { rosace(r); });

  /* ── Pour les curieux qui ouvrent la console ── */
  try {
    console.log('%cSaint-Epvre%c\nVous regardez sous la voûte ? Essayez de taper « ding », « merklin », « vitrail », « morey » ou « ilots » sur la page.',
      'font:600 28px "Cabinet Grotesk",sans-serif;color:#4a1518;text-transform:uppercase', 'font:14px "Cabinet Grotesk",sans-serif;color:#213448');
  } catch (e) {}
})();
