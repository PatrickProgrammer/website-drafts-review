/* Shared behaviour: mobile menu, anchor scrolling, sample schedule data. Plain JS, no dependencies. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.BB = window.BB || {};
  window.BB.reduceMotion = function () { return reduce.matches; };

  /* Sample data only: districts and days are placeholders that show how the lookup will work. */
  window.BB.sample = {
    patterns: {
      a: { days: [0, 3], label: 'Monday and Thursday', time: 'Morning, about 7:00 to 10:00', prep: 'Bins out by the evening before.' },
      b: { days: [1, 4], label: 'Tuesday and Friday', time: 'Morning, about 7:00 to 10:00', prep: 'Bins out by the evening before.' },
      c: { days: [2, 5], label: 'Wednesday and Saturday', time: 'Afternoon, about 13:00 to 16:00', prep: 'Bins out by mid-morning.' }
    },
    districts: [
      { name: 'Chanthabuly', p: 'a' },
      { name: 'Sikhottabong', p: 'b' },
      { name: 'Xaysetha', p: 'c' },
      { name: 'Sisattanak', p: 'a' }
    ],
    dayNames: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  };

  /* Menu toggle: <button data-nav-toggle aria-controls=ID> and the nav element with that id. */
  var btn = document.querySelector('[data-nav-toggle]');
  if (btn) {
    var nav = document.getElementById(btn.getAttribute('aria-controls'));
    var set = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('nav-open', open);
      btn.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
    });
  }

  /* Smooth anchor scrolling unless the visitor asked for less motion. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', a.getAttribute('href'));
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  /* Contact form is a prototype: it never sends anything. */
  document.querySelectorAll('form[data-prototype]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = f.querySelector('[data-form-note]');
      if (n) { n.hidden = false; n.focus(); }
    });
  });
})();
