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
  var navBackdrop = document.querySelector('.nav__backdrop');
  if (toggle && links) {
    var setMenuOpen = function (isOpen) {
      links.classList.toggle('is-open', isOpen);
      toggle.classList.toggle('is-active', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      if (navBackdrop) { navBackdrop.classList.toggle('is-visible', isOpen); }
      document.body.classList.toggle('nav-open', isOpen);
    };
    toggle.addEventListener('click', function () {
      setMenuOpen(!links.classList.contains('is-open'));
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenuOpen(false); });
    });
    if (navBackdrop) {
      navBackdrop.addEventListener('click', function () { setMenuOpen(false); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setMenuOpen(false); }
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
     Odometer-style digit counters (elements with data-count-to)
  --------------------------------------------- */
  var counters = document.querySelectorAll('[data-count-to]');
  if (counters.length) {
    var buildOdometer = function (el) {
      var target = el.getAttribute('data-count-to');
      var m = target.match(/^(\D*)(\d+)(\D*)$/);
      if (!m) { el.textContent = target; return; }
      var allNums = target.match(/\d+/g);
      if (!allNums || allNums.length > 1) {
        // Not a simple "prefix + digits + suffix" shape (e.g. "1-2-5-10") — just reveal it as-is.
        el.textContent = target;
        return;
      }
      var prefix = m[1], digitsStr = m[2], suffix = m[3];
      el.innerHTML = '';
      if (prefix) el.appendChild(document.createTextNode(prefix));

      var strips = [];
      digitsStr.split('').forEach(function (d) {
        var col = document.createElement('span');
        col.className = 'odo-col';
        var strip = document.createElement('span');
        strip.className = 'odo-strip';
        for (var n = 0; n <= 9; n++) {
          var digitSpan = document.createElement('span');
          digitSpan.className = 'odo-digit';
          digitSpan.textContent = String(n);
          strip.appendChild(digitSpan);
        }
        col.appendChild(strip);
        el.appendChild(col);
        strips.push({ strip: strip, target: parseInt(d, 10) });
      });
      if (suffix) el.appendChild(document.createTextNode(suffix));

      if (reduceMotion) {
        strips.forEach(function (s) { s.strip.style.transition = 'none'; s.strip.style.transform = 'translateY(-' + (s.target * 10) + '%)'; });
        return;
      }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          strips.forEach(function (s, i) {
            s.strip.style.transitionDelay = (i * 0.08) + 's';
            s.strip.style.transform = 'translateY(-' + (s.target * 10) + '%)';
          });
        });
      });
    };

    if ('IntersectionObserver' in window) {
      var counterIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            buildOdometer(entry.target);
            counterIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { counterIo.observe(el); });
    } else {
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count-to'); });
    }
  }

  /* ---------------------------------------------
     Text scramble reveal (elements with class "scramble")
  --------------------------------------------- */
  var scrambleEls = document.querySelectorAll('.scramble');
  if (scrambleEls.length) {
    var scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var runScramble = function (el) {
      var target = el.textContent;
      if (reduceMotion) return;
      var duration = 900;
      var startTime = null;
      function step(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var revealCount = Math.floor(progress * target.length);
        var out = '';
        for (var i = 0; i < target.length; i++) {
          var ch = target[i];
          if (!/[a-zA-Z]/.test(ch) || i < revealCount) { out += ch; }
          else { out += scrambleChars[Math.floor(Math.random() * scrambleChars.length)]; }
        }
        el.textContent = out;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    };
    scrambleEls.forEach(function (el) {
      setTimeout(function () { runScramble(el); }, 350);
    });
  }

  /* ---------------------------------------------
     Card spotlight glow + 3D tilt (cursor-follow via CSS vars)
  --------------------------------------------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');

        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tilt-y', (px * 10) + 'deg');
        card.style.setProperty('--tilt-x', (py * -10) + 'deg');
        card.style.setProperty('--tilt-lift', '-6px');
      });
      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
        card.style.setProperty('--tilt-lift', '0px');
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
      var successEl = document.getElementById('form-success');
      var errorEl = document.getElementById('form-error');
      if (successEl) { successEl.style.display = 'none'; }
      if (errorEl) { errorEl.style.display = 'none'; }
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      })
        .then(function () {
          form.style.display = 'none';
          if (successEl) { successEl.style.display = 'block'; }
        })
        .catch(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
          if (errorEl) { errorEl.style.display = 'block'; }
        });
    });
  }
});
