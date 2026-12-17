// VB Safety · téléphone : menu déroulant, liens du site dans le menu des outils, listes longues repliées.
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').indexOf('en') === 0;
  var T = EN ? { menu: 'Menu', more: 'Show more ({n})', less: 'Show less', other: 'VB Safety' } : { menu: 'Menu', more: 'Voir plus ({n})', less: 'Voir moins', other: 'Autres pages VB Safety' };

  // 1. En-tête .top : bouton Menu, panneau déroulant par-dessus la page
  var top = document.querySelector('header.top'), ong = top && top.querySelector('.onglets');
  if (top && ong) {
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'mm-btn'; btn.setAttribute('aria-expanded', 'false');
    if (!ong.id) ong.id = 'onglets'; btn.setAttribute('aria-controls', ong.id);
    btn.innerHTML = '<span class="mm-ico" aria-hidden="true"></span><span>' + T.menu + '</span>';
    top.querySelector('.wrap').appendChild(btn);
    var cta = top.querySelector('.ecrire');
    if (cta) { var c = cta.cloneNode(true); c.className = 'mm-cta'; ong.appendChild(c); }
    var set = function (o) { top.classList.toggle('mm-open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    btn.addEventListener('click', function () { set(!top.classList.contains('mm-open')); });
    ong.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('mm-open')) { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (top.classList.contains('mm-open') && !top.contains(e.target)) set(false); });
  }

  // 3. « Voir plus » : sur téléphone, une liste plus haute qu'un écran ne montre que ses premiers éléments
  var SEL = '.grille-3, .offres, .etapes, .res-grille, .autres, .feat-grid, .ob-grid, .cd-grid, .pillars4, .pillars, .roles, .hier, .reg-list, .ev-sources, .ev-method';
  var mq = window.matchMedia('(max-width: 700px)');
  function plier() {
    if (!mq.matches) return;
    Array.prototype.forEach.call(document.querySelectorAll(SEL), function (grid) {
      if (grid.dataset.vp) return;
      var items = Array.prototype.filter.call(grid.children, function (x) { return !x.classList.contains('vp-btn'); });
      var vh = window.innerHeight || 800;
      if (items.length < 3 || grid.offsetHeight < vh * 0.9) return;
      var keep = 0, cum = 0;
      while (keep < items.length && (keep === 0 || cum + items[keep].offsetHeight <= vh * 0.6)) { cum += items[keep].offsetHeight; keep++; }
      var hidden = items.slice(keep);
      if (!hidden.length) return;
      grid.dataset.vp = '1';
      hidden.forEach(function (x) { x.classList.add('vp-cache'); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'vp-btn'; b.setAttribute('aria-expanded', 'false');
      b.textContent = T.more.replace('{n}', hidden.length);
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') !== 'true';
        hidden.forEach(function (x) { x.classList.toggle('vp-cache', !open); });
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        b.textContent = open ? T.less : T.more.replace('{n}', hidden.length);
        if (!open) grid.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
      grid.insertAdjacentElement('afterend', b);
    });
  }
  plier(); if (mq.addEventListener) mq.addEventListener('change', plier);

  // 4. Téléphone et ordinateur : bouton « Demander une démo » fixé en bas, comme sur l'accueil
  (function () {
    var chemin = location.pathname;
    // Pas de bouton dans les outils eux-mêmes (VB CMR sapeurs-pompiers, VB CMR industrie, DUERP) ni sur les statistiques et le devis
    if (/^\/(en\/)?(stats|devis|duerp)\//.test(chemin) || /^\/(collectivites\/demande|en\/municipalities\/request)\//.test(chemin) || /^\/cmr-(pompier|industrie)\//.test(chemin) || document.querySelector('.barre-action')) return;
    // Pages métier : le bouton mène à l'outil CMR du métier ; ailleurs : « Demander une démo »
    var OUTILS = { '/sapeurs-pompiers/': ['/cmr-pompier/', "Accéder à l'outil CMR sapeurs-pompiers"], '/industrie/': ['/cmr-industrie/', "Accéder à l'outil CMR industrie"], '/btp/': ['/cmr-industrie/', "Accéder à l'outil CMR BTP"],
      '/en/firefighters/': ['/cmr-pompier/en/', 'Open the firefighter CMR tool'], '/en/industry/': ['/cmr-industrie/', 'Open the industry CMR tool'], '/en/construction/': ['/cmr-industrie/', 'Open the construction CMR tool'] };
    var cible = OUTILS[chemin]; if (/^\/collectivites\//.test(chemin)) cible = ['/collectivites/demande/', 'Demander une présentation']; if (/^\/en\/municipalities\//.test(chemin)) cible = ['/en/municipalities/request/', 'Request a demo'];
    var bar = document.createElement('div'); bar.className = 'barre-action barre-demo'; bar.setAttribute('aria-hidden', 'true'); bar.setAttribute('data-no-i18n', '');
    var a = document.createElement('a'); a.className = 'principal'; a.href = cible ? cible[0] : (EN ? '/en/#contact' : '/#contact'); a.tabIndex = -1;
    a.textContent = cible ? cible[1] : (EN ? 'Request a demo' : 'Demander une démo');
    bar.appendChild(a); document.body.appendChild(bar); document.body.classList.add('a-barre');
    var bas = false, formulaires = 0;
    function etat() {
      var v = bas && formulaires === 0;
      bar.classList.toggle('visible', v); bar.setAttribute('aria-hidden', v ? 'false' : 'true'); a.tabIndex = v ? 0 : -1;
    }
    function defile() { var b = window.scrollY > (window.innerHeight || 700) * 0.6; if (b !== bas) { bas = b; etat(); } }
    window.addEventListener('scroll', defile, { passive: true }); defile();
    // Masqué quand un formulaire est à l'écran, pour ne pas le recouvrir
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { formulaires += e.isIntersecting ? 1 : (e.target._vu ? -1 : 0); e.target._vu = e.isIntersecting; }); formulaires = Math.max(0, formulaires); etat(); }, { threshold: 0.05 });
      Array.prototype.forEach.call(document.querySelectorAll('form, .site-footer, footer, ol.etapes, .fr-pin'), function (f) { io.observe(f); });
    }
    if (mq.addEventListener) mq.addEventListener('change', etat);
  })();

  // 5. Téléphone : « Ce que disent les textes » en cartes qui défilent de côté, avec points de position
  Array.prototype.forEach.call(document.querySelectorAll('ol.textes'), function (ol) {
    var items = Array.prototype.slice.call(ol.children); if (items.length < 2) return;
    ol.classList.add('rail-textes');
    var dots = document.createElement('div'); dots.className = 'rail-points'; dots.setAttribute('aria-hidden', 'true');
    items.forEach(function () { dots.appendChild(document.createElement('span')); });
    ol.insertAdjacentElement('afterend', dots);
    var raf = 0;
    function maj() {
      raf = 0; var x = ol.scrollLeft, best = 0, d = Infinity;
      items.forEach(function (it, i) { var dd = Math.abs(it.offsetLeft - items[0].offsetLeft - x); if (dd < d) { d = dd; best = i; } });
      Array.prototype.forEach.call(dots.children, function (s, i) { s.classList.toggle('actif', i === best); });
    }
    ol.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true }); maj();
  });
})();

/* ---- Pages de section : fond photo du hero et entrée des blocs ---- */
(function () {
  var PHOTOS = {
    '/sapeurs-pompiers/': 'pompier.jpg', '/en/firefighters/': 'pompier.jpg',
    '/industrie/': 'soudage.jpg', '/en/industry/': 'soudage.jpg',
    '/btp/': 'enrobe.jpg', '/en/construction/': 'enrobe.jpg',
    '/collectivites/': 'enrobe.jpg', '/en/municipalities/': 'enrobe.jpg'
  };
  var hero = document.querySelector('.hero');
  var photo = PHOTOS[location.pathname];
  // Le hero utilise déjà ::before pour sa lueur orange : le fond passe par un
  // vrai élément plutôt que par un second pseudo-élément.
  if (hero && photo) {
    var f = document.createElement('span');
    f.className = 'hero-photo'; f.setAttribute('aria-hidden', 'true');
    f.style.setProperty('--img', 'url(/static/img/' + photo + ')');
    hero.insertBefore(f, hero.firstChild);
    hero.classList.add('a-photo');
  }

  if (!('IntersectionObserver' in window)) return;
  var doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cibles = [].slice.call(document.querySelectorAll('.bref > div, .hero .ariane, .hero .chapeau, .hero .cta'));
  if (!cibles.length) return;
  cibles.forEach(function (e, i) { e.classList.add('entree'); e.style.setProperty('--rang', i % 3); });
  if (!doux) { cibles.forEach(function (e) { e.classList.add('vu'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('vu'); io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .2 });
  cibles.forEach(function (e) { io.observe(e); });
})();

/* ---- « En bref » : une affirmation à la fois, qui défile toute seule ---- */
(function () {
  var bref = document.querySelector('.bref');
  if (!bref) return;
  var cases = [].slice.call(bref.children).filter(function (e) { return e.tagName === 'DIV'; });
  if (cases.length < 2) return;

  var piste = document.createElement('div'); piste.className = 'bref-piste';
  cases[0].parentNode.insertBefore(piste, cases[0]);
  cases.forEach(function (c) { piste.appendChild(c); });

  var pager = document.createElement('div'); pager.className = 'bref-puces';
  pager.setAttribute('aria-hidden', 'true');
  cases.forEach(function () { pager.appendChild(document.createElement('i')); });
  bref.appendChild(pager);

  var n = 0, minuteur = 0;
  var doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function montre(i) {
    n = (i + cases.length) % cases.length;
    cases.forEach(function (c, k) { c.classList.toggle('on', k === n); });
    [].forEach.call(pager.children, function (p, k) { p.classList.toggle('on', k === n); });
  }
  function relance() { clearInterval(minuteur); if (doux) minuteur = setInterval(function () { montre(n + 1); }, 5200); }
  [].forEach.call(pager.children, function (p, k) {
    p.addEventListener('click', function () { montre(k); relance(); });
  });
  bref.addEventListener('mouseenter', function () { clearInterval(minuteur); });
  bref.addEventListener('mouseleave', relance);
  // Glissement au doigt
  var x0 = null;
  bref.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; clearInterval(minuteur); }, { passive: true });
  bref.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var d = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(d) > 40) montre(n + (d < 0 ? 1 : -1));
    relance();
  }, { passive: true });

  montre(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es[0].isIntersecting ? relance() : clearInterval(minuteur);
    }, { threshold: .3 }).observe(bref);
  } else relance();
  bref.classList.add('bref-auto');
})();
