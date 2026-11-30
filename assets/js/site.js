/* MY Edge Case Studio – small progressive enhancements. The site works fully without this file. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header gets a solid background once the page scrolls.
  var top = document.querySelector('.top');
  if (top) {
    var onScroll = function () { top.classList.toggle('solid', window.scrollY > 8); };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Reveal sections as they scroll into view.
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Hero tiles drift gently with the pointer (mouse/trackpad only).
  var tiles = document.querySelector('.tiles');
  if (tiles && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var raf = 0;
    addEventListener('pointermove', function (ev) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        tiles.style.setProperty('--mx', ((ev.clientX / innerWidth) - 0.5).toFixed(3));
        tiles.style.setProperty('--my', ((ev.clientY / innerHeight) - 0.5).toFixed(3));
      });
    }, { passive: true });
  }

  // Documents: highlight the section being read in the table of contents.
  var links = document.querySelectorAll('.toc a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var current = null;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          if (current) current.classList.remove('on');
          current = map[e.target.id];
          if (current) current.classList.add('on');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) spy.observe(h); });
    // On phones the contents list is folded: close it after a tap.
    links.forEach(function (a) {
      a.addEventListener('click', function () { var d = a.closest('details'); if (d && innerWidth <= 900) d.open = false; });
    });
  }

  doc.classList.add('ready');
})();
