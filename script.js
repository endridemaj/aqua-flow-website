// Aqua Flow – site interactions
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* 1. Header shadow once the page scrolls */
  var header = document.querySelector('.hdr');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 700);
  }

  /* 2. Fade sections in as they scroll into view */
  var revealEls = document.querySelectorAll(
    'section h2, #services article, #about > div > div, figure, #contact form, #contact a.lift'
  );
  if (hasIO && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          revealObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      revealObs.observe(el);
    });
  }

  /* 3. Count the stats up when they appear */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var fmt = el.hasAttribute('data-plain') ? function (n) { return String(n); } : function (n) { return n.toLocaleString('en-GB'); };
    if (reduceMotion) { el.textContent = fmt(target) + suffix; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (hasIO) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); countObs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { countObs.observe(c); });
  }

  /* 4. Highlight the current section in the menu */
  var navLinks = document.querySelectorAll('.hdr nav a[href^="#"]');
  if (hasIO) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'services', 'about', 'contact'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) navObs.observe(s);
    });
  }

  /* 5. Send the quote form without leaving the page */
  var form = document.querySelector('#contact form');
  if (form && window.fetch) {
    var status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.className = 'form-status';
    form.appendChild(status);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });

      btn.disabled = true;
      btn.textContent = 'Sending…';
      status.textContent = '';
      status.className = 'form-status';

      fetch('https://formsubmit.co/ajax/samuelkurtaj@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function () {
          form.reset();
          status.textContent = 'Thanks! Your request has been sent — we’ll be in touch shortly.';
          status.classList.add('ok');
        })
        .catch(function () {
          status.textContent = 'Sorry, that didn’t send. Please call us on 07427 593083.';
          status.classList.add('err');
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = 'Send my request';
        });
    });
  }

  /* 6. Floating call button (phones) and back-to-top button */
  var call = document.createElement('a');
  call.href = 'tel:+447427593083';
  call.className = 'fab-call';
  call.setAttribute('aria-label', 'Call Aqua Flow on 07427 593083');
  call.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg><span>Call now</span>';
  document.body.appendChild(call);

  var toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  document.body.appendChild(toTop);

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 7. Keep the footer year current */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
