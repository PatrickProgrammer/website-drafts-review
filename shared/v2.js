/* Round 3 shared motion helpers. Plain JS. Everything below is progressive:
   with no script, or with reduced motion, every element stands in its final state. */
(function () {
  var d = document.documentElement;
  var still = /[?&]still/.test(location.search); /* ?still freezes everything, for screenshots only */
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || still;
  if (still) d.classList.add('still');

  /* Headline word masks: split [data-words] into masked words that rise one after another. */
  if (!rm) {
    [].forEach.call(document.querySelectorAll('[data-words]'), function (h) {
      var step = +(h.getAttribute('data-words') || 55);
      var i = 0;
      (function walk(n) {
        [].slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.nodeValue.split(/(\s+)/).forEach(function (t) {
              if (!t) return;
              if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'wm';
              var s = document.createElement('span'); s.textContent = t;
              s.style.setProperty('--d', Math.round(step * 1.4 * Math.pow(i++, 0.8)) + 'ms'); /* gaps shrink: a wave, not a metronome */
              w.appendChild(s); frag.appendChild(w);
            });
            n.replaceChild(frag, c);
          } else if (c.nodeType === 1 && !c.classList.contains('wm')) walk(c);
        });
      })(h);
      h.classList.add('split');
    });
  }

  /* Scroll reveal: [data-reveal] gets .in once it is on screen. */
  var els = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if (rm || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
    d.classList.add('js');
  }

  /* Parallax: [data-par="0.12"] drifts by that fraction of its distance from the viewport centre (transform only). */
  var par = [].slice.call(document.querySelectorAll('[data-par]'));
  if (par.length && !rm) {
    var tick = false;
    var run = function () {
      tick = false;
      var vh = window.innerHeight;
      par.forEach(function (p) {
        var host = p.parentNode.getBoundingClientRect();
        if (host.bottom < -100 || host.top > vh + 100) return;
        var f = (host.top + host.height / 2 - vh / 2) / vh;
        p.style.transform = 'translate3d(0,' + (f * -(+p.getAttribute('data-par')) * 100).toFixed(1) + 'px,0) scale(1.12)';
      });
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    window.addEventListener('resize', run);
    run();
  }

  /* Mobile menu */
  var btn = document.querySelector('[data-nav-toggle]');
  if (btn) {
    var nav = document.getElementById(btn.getAttribute('aria-controls'));
    var set = function (o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      d.classList.toggle('nav-open', o);
      var s = btn.querySelector('.sr'); if (s) s.textContent = o ? 'Close menu' : 'Open menu';
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  }
})();
