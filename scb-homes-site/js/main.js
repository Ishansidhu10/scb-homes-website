// SCB Homes: front page picture, step-by-step estimate form, contact form.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var KIND = 'scb-kind';
  function remember(v) { try { sessionStorage.setItem(KIND, v); } catch (e) {} }
  function recall() { try { return sessionStorage.getItem(KIND); } catch (e) { return null; } }

  // Front page: the basement in the picture follows the visitor's choice
  var hero = document.querySelector('.hero');
  if (hero) {
    var picks = hero.querySelectorAll('.opt');
    var touched = false;
    picks.forEach(function (b) {
      b.addEventListener('click', function () {
        touched = true;
        picks.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        hero.dataset.scene = b.dataset.scene;
        choose(b.dataset.kind);
      });
    });
    setTimeout(function () { if (!touched) hero.dataset.scene = 'suite'; }, 1100);
  }

  // Estimate form
  var form = document.getElementById('estimate-form');
  var step = 0, sets, bar, count, back, next, err;
  function choose(kind) {
    remember(kind);
    if (!form) return;
    form.querySelectorAll('[name=project]').forEach(function (r) { r.checked = r.value === kind; });
  }
  function show(n, focus) {
    step = n;
    sets.forEach(function (s, i) { s.hidden = i !== n; });
    var last = n === sets.length - 1;
    count.textContent = 'Step ' + (n + 1) + ' of ' + sets.length;
    bar.style.width = (n + 1) / sets.length * 100 + '%';
    back.hidden = n === 0;
    next.textContent = last ? 'Send my request' : 'Next';
    err.textContent = '';
    if (focus) {
      var t = sets[n].querySelector('input:checked') || sets[n].querySelector('input');
      if (t) t.focus({ preventScroll: true });
    }
  }
  function problem() {
    var s = sets[step];
    var radio = s.querySelector('[type=radio]');
    if (radio) return s.querySelector(':checked') ? null : [radio, 'Choose the closest answer to continue.'];
    var g = function (n) { return form.elements[n]; };
    if (!g('name').value.trim()) return [g('name'), 'Enter your name.'];
    if (g('phone').value.replace(/\D/g, '').length < 10) return [g('phone'), 'Enter a 10-digit phone number.'];
    if (!/^\S+@\S+\.\S+$/.test(g('email').value.trim())) return [g('email'), 'Enter an email address like name@example.com.'];
    if (!g('neighbourhood').value.trim()) return [g('neighbourhood'), 'Enter your neighbourhood.'];
    return null;
  }

  // Sends to Netlify Forms. Only a real "OK" from the server counts as sent.
  function send(f, button, errorEl) {
    var label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending';
    errorEl.textContent = '';
    return fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(f)).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      try { sessionStorage.removeItem(KIND); } catch (e) {}
      location.href = '/thank-you';
    }).catch(function () {
      button.disabled = false;
      button.textContent = label;
      errorEl.textContent = 'Your request was not sent. Check your connection and try again, or call 780-263-8610.';
    });
  }

  if (form) {
    sets = Array.prototype.slice.call(form.querySelectorAll('fieldset'));
    var top = form.querySelector('.progress');
    top.hidden = false;
    count = top.querySelector('span'); bar = top.querySelector('i');
    err = form.querySelector('.err'); back = form.querySelector('.back'); next = form.querySelector('.next');
    form.noValidate = true;
    form.elements.page.value = location.pathname;
    var known = recall();
    if (known) choose(known);
    back.addEventListener('click', function () { show(step - 1, true); });
    form.addEventListener('change', function () { err.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = problem();
      if (p) { err.textContent = p[1]; p[0].focus(); return; }
      if (step < sets.length - 1) return show(step + 1, true);
      form.elements.subject.value = 'New estimate request: ' + form.elements.project.value + ', ' + form.elements.neighbourhood.value;
      send(form, next, err);
    });
    show(0);
    // A choice already made on the page counts as step one
    document.querySelectorAll('a[href="#estimate"], a[data-kind]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (a.dataset.kind) choose(a.dataset.kind);
        if (step === 0 && form.querySelector('[name=project]:checked')) show(1);
      });
    });
  }
  document.querySelectorAll('a[data-kind]').forEach(function (a) {
    a.addEventListener('click', function () { remember(a.dataset.kind); });
  });

  var contact = document.getElementById('contact-form');
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    send(contact, contact.querySelector('button'), contact.querySelector('.err'));
  });
})();
