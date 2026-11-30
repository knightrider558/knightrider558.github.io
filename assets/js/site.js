/* MY Edge Case Studio – small progressive enhancements. The site works fully without this file. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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

  // Hero: the italic words cycle through edge cases; the gold tile skips to the next one.
  var rot = document.querySelector('.rot');
  var tile = document.querySelector('button.chiptile');
  if (rot) {
    var words = Array.prototype.slice.call(rot.querySelectorAll('.w'));
    var i = 0, timer = 0;
    var fit = function () { rot.style.width = words[i].offsetWidth + 'px'; };
    var show = function (n) {
      var old = words[i];
      old.classList.remove('on'); old.classList.add('out');
      setTimeout(function () { old.classList.remove('out'); }, 700);
      i = (n + words.length) % words.length;
      words[i].classList.add('on');
      fit();
    };
    var loop = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(i + 1); }, 2600); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { fit(); loop(); });
    addEventListener('resize', fit);
    if (tile) tile.addEventListener('click', function () {
      show(i + 1); loop();
      tile.classList.add('used');
      if (!reduce) { tile.classList.remove('flip'); void tile.offsetWidth; tile.classList.add('flip'); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else loop(); });
  }

  // Posters lean a little towards the mouse, with a soft light following it.
  if (!reduce && finePointer) {
    document.querySelectorAll('a.poster .art').forEach(function (art) {
      art.addEventListener('pointermove', function (ev) {
        var r = art.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        art.style.setProperty('--ry', ((x - 0.5) * 5).toFixed(2) + 'deg');
        art.style.setProperty('--rx', ((0.5 - y) * 4).toFixed(2) + 'deg');
        art.style.setProperty('--sx', (x * 100).toFixed(1) + '%');
        art.style.setProperty('--sy', (y * 100).toFixed(1) + '%');
      });
      art.addEventListener('pointerleave', function () {
        art.style.setProperty('--rx', '0deg'); art.style.setProperty('--ry', '0deg');
      });
    });
  }

  // "So far" numbers count up the first time they are seen.
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = performance.now(), dur = 1400;
        var tick = function (t) {
          var k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = v;
          if (k < 1) requestAnimationFrame(tick);
        };
        el.textContent = 0;
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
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
    links.forEach(function (a) {
      a.addEventListener('click', function () { var d = a.closest('details'); if (d && innerWidth <= 900) d.open = false; });
    });
  }

  requestAnimationFrame(function () { doc.classList.add('ready'); });
})();
