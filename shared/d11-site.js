/* Draft 11 behaviour: mobile menu, audience tabs, hero slides, ribbons-in-view, draft form notice.
   Every page is fully readable without this file. */
(function () {
  var d = document, de = d.documentElement;
  de.classList.add('js');
  var still = /[?&]still/.test(location.search); /* capture mode used for review screenshots */
  if (still) de.classList.add('still');
  var reduce = still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // mobile menu
  var nav = d.querySelector('.nav'), tg = d.querySelector('.nav-toggle');
  if (nav && tg) {
    tg.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      tg.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }

  // audience tabs
  var tabs = [].slice.call(d.querySelectorAll('.tab'));
  var panels = [].slice.call(d.querySelectorAll('.strip-panel'));
  function showTab(i) {
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach(function (p, k) { p.hidden = k !== i; });
  }
  if (tabs.length) {
    showTab(0);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { showTab(i); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
        if (n !== null) { e.preventDefault(); showTab(n); tabs[n].focus(); }
      });
    });
  }

  // hero slides
  var slides = [].slice.call(d.querySelectorAll('.slide'));
  var dots = [].slice.call(d.querySelectorAll('.dot'));
  var pp = d.querySelector('.pp');
  if (slides.length > 1) {
    var cur = 0, timer = null, paused = reduce;
    var go = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === cur); s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); s.inert = k !== cur; });
      dots.forEach(function (b, k) { b.setAttribute('aria-selected', k === cur ? 'true' : 'false'); });
    };
    var start = function () { stop(); if (!paused) timer = setInterval(function () { go(cur + 1); }, 7000); };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    go(0); start();
    dots.forEach(function (b, k) { b.addEventListener('click', function () { go(k); start(); }); });
    if (pp) {
      pp.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pp.addEventListener('click', function () {
        paused = !paused; pp.setAttribute('aria-pressed', paused ? 'true' : 'false');
        pp.setAttribute('aria-label', paused ? 'Play slides' : 'Pause slides'); start();
      });
    }
    var hero = d.querySelector('.hero');
    if (hero) {
      hero.addEventListener('focusin', stop); hero.addEventListener('focusout', start);
    }
  }

  // soft ribbons draw when scrolled into view (one moment)
  var rib = d.querySelector('.soft-rib');
  if (rib) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { rib.classList.add('in'); io.disconnect(); } });
      }, { threshold: .25 });
      io.observe(rib.parentNode);
    } else { rib.classList.add('in'); }
  }

  // draft form: nothing is sent
  var f = d.querySelector('form[data-draft]');
  if (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = d.getElementById('draft-note');
      if (n) { n.hidden = false; n.focus && n.focus(); n.scrollIntoView({ block: 'nearest' }); }
    });
  }
})();
