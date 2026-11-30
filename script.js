/* ═══════════════ TATO COLLECTIVE — vanilla JS ═══════════════ */
(function () {
  'use strict';

  /* ── Lenis smooth scroll ── */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    var rafLoop = function (time) {
      lenis.raf(time);
      requestAnimationFrame(rafLoop);
    };
    requestAnimationFrame(rafLoop);
  }

  /* ── Live UTC clock ── */
  var clock = document.getElementById('utc-clock');
  function tickClock() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    clock.textContent = 'UTC ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds());
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ── Web Audio blips ── */
  var audioCtx = null;
  var soundOn = false;
  var soundBtn = document.getElementById('sound-toggle');

  function blip(freq, dur, gain) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (e) { /* noop */ }
  }

  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? 'SOUND: ON' : 'SOUND: OFF';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    blip(soundOn ? 660 : 330, 0.12, 0.05);
  });

  /* ── Timeline accordion ── */
  var dropBtns = Array.prototype.slice.call(document.querySelectorAll('.drop-btn'));

  function closeDrawer(btn) {
    var drawer = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('is-open');
  }

  function openDrawer(btn) {
    var drawer = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', 'true');
    drawer.classList.add('is-open');
  }

  dropBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      dropBtns.forEach(closeDrawer);
      if (!isOpen) {
        openDrawer(btn);
        blip(520, 0.1, 0.04);
      } else {
        blip(240, 0.1, 0.04);
      }
    });
    btn.addEventListener('mouseenter', function () { blip(880, 0.04, 0.015); });
  });

  /* ── Carousels ── */
  document.querySelectorAll('.carousel').forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.slide'));
    var dotsWrap = carousel.querySelector('.car-dots');
    var count = carousel.querySelector('.car-count');
    var idx = 0;

    var dots = slides.map(function (_, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', 'Go to image ' + (i + 1));
      d.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(d);
      return d;
    });

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
      count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      blip(700, 0.05, 0.02);
    }

    carousel.querySelector('.car-prev').addEventListener('click', function () { go(idx - 1); });
    carousel.querySelector('.car-next').addEventListener('click', function () { go(idx + 1); });

    // touch swipe
    var startX = null;
    carousel.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });

    go(0);
  });

  /* ── Manifesto modal ── */
  var modal = document.getElementById('manifesto-modal');
  document.getElementById('manifesto-trigger').addEventListener('click', function () {
    modal.hidden = false;
    blip(440, 0.12, 0.05);
  });
  modal.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', function () {
      modal.hidden = true;
      blip(220, 0.12, 0.05);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) modal.hidden = true;
  });

  /* ── Back to top ── */
  document.getElementById('back-to-top').addEventListener('click', function () {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ── Custom cursor ── */
  var fine = window.matchMedia('(pointer: fine)').matches;
  if (fine) {
    var dot = document.querySelector('.cursor-dot');
    var ring = document.querySelector('.cursor-ring');
    var mx = -100, my = -100, rx = -100, ry = -100;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + (mx - 3) + 'px,' + (my - 3) + 'px)';
    });

    (function follow() {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      var s = ring.classList.contains('is-hover') ? 28 : 17;
      ring.style.transform = 'translate(' + (rx - s) + 'px,' + (ry - s) + 'px)';
      requestAnimationFrame(follow);
    })();

    document.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('is-hover'); });
    });
  }
})();
