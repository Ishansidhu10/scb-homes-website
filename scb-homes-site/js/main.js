// SCB Homes Inc. — shared site behavior + animation system

(function () {
  // Swap no-js -> js as early as possible (also set inline in <head>, this is a safety net)
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');
})();

document.addEventListener('DOMContentLoaded', function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------
     Mobile nav toggle
  --------------------------------------------- */
  var toggle = document.querySelector('.nav__toggle');
  var links = document.querySelector('.nav__links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('is-open');
      toggle.classList.toggle('is-active', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('is-open');
        toggle.classList.remove('is-active');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------------------------------
     Header: shrink + shadow on scroll
  --------------------------------------------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScrollHeader();
    window.addEventListener('scroll', onScrollHeader, { passive: true });
  }

  /* ---------------------------------------------
     Scroll-reveal via IntersectionObserver
  --------------------------------------------- */
  var revealTargets = document.querySelectorAll('.reveal, .reveal-stagger');
  if (revealTargets.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
      revealTargets.forEach(function (el) { io.observe(el); });
    } else {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* ---------------------------------------------
     Animated counters (elements with data-count-to)
  --------------------------------------------- */
  var counters = document.querySelectorAll('[data-count-to]');
  if (counters.length && !reduceMotion) {
    var animateCounter = function (el) {
      var target = el.getAttribute('data-count-to');
      var allNums = target.match(/\d+/g);
      if (!allNums || allNums.length > 1) {
        // Not a simple "number + suffix" shape (e.g. "1-2-5-10") — just reveal it as-is.
        el.textContent = target;
        return;
      }
      var numMatch = target.match(/[\d.]+/);
      if (!numMatch) return;
      var endNum = parseFloat(numMatch[0]);
      var prefix = target.slice(0, numMatch.index);
      var suffix = target.slice(numMatch.index + numMatch[0].length);
      var duration = 1400;
      var startTime = null;

      function step(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = endNum * eased;
        var display = Number.isInteger(endNum) ? Math.round(current) : current.toFixed(1);
        el.textContent = prefix + display + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target;
        }
      }
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      var counterIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { counterIo.observe(el); });
    } else {
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count-to'); });
    }
  } else if (counters.length) {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count-to'); });
  }

  /* ---------------------------------------------
     Card spotlight glow (cursor-follow via CSS vars)
  --------------------------------------------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      });
    });
  }

  /* ---------------------------------------------
     Hero parallax shapes (subtle mouse-follow depth)
  --------------------------------------------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    var heroBg = document.querySelector('.hero__bg');
    if (heroBg) {
      var shapes = heroBg.querySelectorAll('.shape');
      var heroSection = document.querySelector('.hero');
      var ticking = false;
      var lastX = 0, lastY = 0;
      heroSection.addEventListener('mousemove', function (e) {
        var rect = heroSection.getBoundingClientRect();
        lastX = (e.clientX - rect.left) / rect.width - 0.5;
        lastY = (e.clientY - rect.top) / rect.height - 0.5;
        if (!ticking) {
          requestAnimationFrame(function () {
            shapes.forEach(function (shape, i) {
              var depth = (i + 1) * 10;
              shape.style.transform = 'translate(' + (lastX * depth) + 'px,' + (lastY * depth) + 'px)';
            });
            ticking = false;
          });
          ticking = true;
        }
      });
    }
  }

  /* ---------------------------------------------
     Contact form: AJAX submit to Netlify
  --------------------------------------------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      })
        .then(function () {
          form.style.display = 'none';
          var success = document.getElementById('form-success');
          if (success) { success.style.display = 'block'; }
        })
        .catch(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
          alert('Something went wrong sending your message. Please try again, or email us directly.');
        });
    });
  }
});
