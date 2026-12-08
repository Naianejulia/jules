(function () {
  'use strict';

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  var closeBtn = menu.querySelector('.menu__close');
  var desktop = window.matchMedia('(min-width: 860px)');

  function openMenu() {
    menu.hidden = false;
    document.body.style.overflow = 'hidden';
    menuBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }

  function closeMenu(restoreFocus) {
    if (menu.hidden) return;
    menu.hidden = true;
    document.body.style.overflow = '';
    menuBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus !== false) menuBtn.focus({ preventScroll: true });
  }

  menuBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) {
    // Num link, o foco segue o destino da âncora (o próximo Tab continua a partir da seção)
    if (e.target.closest('a')) closeMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') {
      // Mantém o foco dentro do menu enquanto ele está aberto
      var items = menu.querySelectorAll('a, button');
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  desktop.addEventListener('change', function (e) { if (e.matches) closeMenu(); });

  /* ---------- Vídeos dos apps ---------- */
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));

  function play(v) {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    if (v.paused) {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  videos.forEach(play);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) play(en.target); else en.target.pause();
      });
    }, { threshold: 0.15 });
    videos.forEach(function (v) { io.observe(v); });
  }

  /* ---------- Fotografia: abas + carrossel ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var prevBtn = document.querySelector('.arrow[data-dir="-1"]');
  var nextBtn = document.querySelector('.arrow[data-dir="1"]');

  function activePanel() {
    return document.querySelector('.gallery:not([hidden])');
  }

  function updateArrows() {
    var g = activePanel();
    if (!g) return;
    var max = g.scrollWidth - g.clientWidth - 2;
    prevBtn.disabled = g.scrollLeft <= 2;
    nextBtn.disabled = g.scrollLeft >= max;
  }

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) panel.scrollLeft = 0;
    });
    if (focus) tab.focus();
    updateArrows();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var n = tabs.length, j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % n;
      else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });

  function slide(dir) {
    var g = activePanel();
    if (!g) return;
    var fig = g.querySelector('figure');
    var step = fig ? fig.getBoundingClientRect().width + 12 : g.clientWidth * 0.7;
    var count = Math.max(1, Math.floor(g.clientWidth * 0.8 / step));
    g.scrollBy({ left: dir * step * count, behavior: 'smooth' });
  }

  prevBtn.addEventListener('click', function () { slide(-1); });
  nextBtn.addEventListener('click', function () { slide(1); });

  document.querySelectorAll('.gallery').forEach(function (g) {
    g.addEventListener('scroll', updateArrows, { passive: true });
  });
  window.addEventListener('resize', updateArrows);
  window.addEventListener('load', updateArrows);
  updateArrows();
})();
