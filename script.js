/**
 * Rezvi Islam Khan — Portfolio interactions
 * Vanilla JS, no dependencies.
 *  1. Theme toggle (View Transitions API circular reveal)
 *  2. Mobile menu
 *  3. Header state, scroll progress, active-section highlighting
 *  4. Scroll reveal + count-up stats
 *  5. Card spotlight (pointer-tracked glow)
 *  6. Wave-interference background field (canvas)
 *  7. Video reel controls (lazy-loaded)
 *  8. Local clock, copy email, footer year
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. Theme ---------- */
  var themeBtn = $('#theme-toggle');

  function setThemeLabel() {
    var t = root.getAttribute('data-theme');
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  function applyTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    setThemeLabel();
    if (field) field.refreshColors();
  }

  if (themeBtn) {
    setThemeLabel();
    themeBtn.addEventListener('click', function (e) {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || reduceMotion) { applyTheme(next); return; }

      var rect = themeBtn.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      var y = rect.top + rect.height / 2;
      var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      var vt = document.startViewTransition(function () { applyTheme(next); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    });
  }

  // Follow OS theme changes if the user never picked one manually
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) { root.setAttribute('data-theme', e.matches ? 'light' : 'dark'); setThemeLabel(); if (field) field.refreshColors(); }
  });

  /* ---------- 2. Mobile menu ---------- */
  var menuBtn = $('#menu-toggle');
  var nav = $('#site-nav');

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!document.body.classList.contains('menu-open'));
    });
  }
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', function (e) {
    if (document.body.classList.contains('menu-open') && !e.target.closest('#site-header')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); if (menuBtn) menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- 3. Header state & scroll progress ---------- */
  var header = $('#site-header');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    if (header) header.classList.toggle('is-scrolled', y > 20);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  // Active section highlighting
  var navLinks = $$('.nav-link');
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean)
    .filter(function (el, i, arr) { return arr.indexOf(el) === i; });

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 4. Reveal on scroll + count-up ---------- */
  var revealEls = $$('[data-reveal]');

  // Stagger siblings that share a grid parent
  revealEls.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-reveal'); });
    var idx = siblings.indexOf(el);
    if (siblings.length > 1) el.style.setProperty('--rd', Math.min(idx * 0.07, 0.5) + 's');
  });

  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (!target || reduceMotion) return;
    var start = null;
    var dur = 1200;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        $$('[data-count]', entry.target).forEach(countUp);
        revealer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.01 });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 5. Card spotlight ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.card');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- 6. Wave-interference field ----------
   * A grid of dots whose brightness follows the superposition of two
   * circular waves: one source drifts slowly, the other follows the cursor.
   * This is the classic double-source interference pattern.
   */
  var field = (function () {
    var canvas = $('#field');
    if (!canvas || !canvas.getContext) return null;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var W = 0, H = 0, cols = 0, rows = 0;
    var GAP = 30;
    var base = '255,255,255', accent = '255,110,70';
    var pointer = { x: 0.72, y: 0.32, tx: 0.72, ty: 0.32 };
    var running = false, visible = true, rafId = 0, last = 0;

    function readColor(name, fallback) {
      var v = getComputedStyle(root).getPropertyValue(name).trim();
      return v ? v.split(/\s+/).join(',') : fallback;
    }

    function refreshColors() {
      base = readColor('--field-rgb', base);
      accent = readColor('--field-accent-rgb', accent);
      if (!running) draw(performance.now());
    }

    function resize() {
      W = innerWidth; H = innerHeight;
      GAP = W < 640 ? 24 : 30;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / GAP) + 1;
      rows = Math.ceil(H / GAP) + 1;
      if (!running) draw(performance.now());
    }

    function draw(now) {
      var t = now * 0.001;
      ctx.clearRect(0, 0, W, H);

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      var s1x = pointer.x * W, s1y = pointer.y * H;
      var s2x = (0.25 + Math.sin(t * 0.13) * 0.12) * W;
      var s2y = (0.55 + Math.cos(t * 0.11) * 0.15) * H;
      var k = 0.045, w = 1.6;
      var offX = (W - (cols - 1) * GAP) / 2;
      var offY = (H - (rows - 1) * GAP) / 2;

      for (var j = 0; j < rows; j++) {
        var y = offY + j * GAP;
        for (var i = 0; i < cols; i++) {
          var x = offX + i * GAP;
          var d1 = Math.hypot(x - s1x, y - s1y);
          var d2 = Math.hypot(x - s2x, y - s2y);
          var a = Math.sin(d1 * k - t * w) + Math.sin(d2 * k - t * w);   // -2..2
          var v = (a + 2) * 0.25;                                          // 0..1
          var v2 = v * v;
          var size = 0.6 + v2 * 1.6;
          var near = Math.max(0, 1 - d1 / 320);
          ctx.fillStyle = near > 0.05 && v > 0.7
            ? 'rgba(' + accent + ',' + (0.12 + v2 * 0.55 * near + 0.05).toFixed(3) + ')'
            : 'rgba(' + base + ',' + (0.035 + v2 * 0.16).toFixed(3) + ')';
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
    }

    function loop(now) {
      if (!running) return;
      // Cap to ~40fps to stay light on battery
      if (now - last > 24) { draw(now); last = now; }
      rafId = requestAnimationFrame(loop);
    }

    function start() { if (running || reduceMotion || !visible) return; running = true; rafId = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(rafId); }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', function (e) {
      pointer.tx = e.clientX / W;
      pointer.ty = e.clientY / H;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      visible = !document.hidden;
      if (visible) start(); else stop();
    });

    // Only animate while the hero area is in view; it fades out further down anyway
    var hero = $('.hero');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start(); else stop();
      }).observe(hero);
    }

    base = readColor('--field-rgb', base);
    accent = readColor('--field-accent-rgb', accent);
    resize();
    start();

    return { refreshColors: refreshColors };
  })();

  /* ---------- 7. Video reel ---------- */
  var video = $('#reel-video');
  if (video) {
    var player = video.closest('.reel-player');
    var playBtn = $('#reel-play');
    var muteBtn = $('#reel-mute');
    var progress = $('#reel-progress');
    var loaded = false;
    var userPaused = false;

    function loadVideo() {
      if (loaded) return;
      var src = $('source[data-src]', video);
      if (src) { src.src = src.getAttribute('data-src'); video.load(); }
      loaded = true;
    }

    function sync() {
      player.classList.toggle('is-playing', !video.paused);
      player.classList.toggle('is-paused', video.paused);
      player.classList.toggle('is-muted', video.muted);
      playBtn.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
      muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
    }

    function play() { loadVideo(); var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    function toggle() {
      if (video.paused) { userPaused = false; play(); } else { userPaused = true; video.pause(); }
    }

    video.muted = true;
    sync();

    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    video.addEventListener('volumechange', sync);
    video.addEventListener('click', toggle);
    playBtn.addEventListener('click', toggle);
    muteBtn.addEventListener('click', function () {
      video.muted = !video.muted;
      if (!video.muted && video.paused) { userPaused = false; play(); }
    });

    video.addEventListener('timeupdate', function () {
      if (video.duration) {
        var p = video.currentTime / video.duration;
        progress.style.setProperty('--p', p.toFixed(4));
        progress.setAttribute('aria-valuenow', Math.round(p * 100));
      }
    });

    function seek(clientX) {
      if (!video.duration) return;
      var r = progress.getBoundingClientRect();
      video.currentTime = Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * video.duration;
    }
    var scrubbing = false;
    progress.addEventListener('pointerdown', function (e) { scrubbing = true; progress.setPointerCapture(e.pointerId); seek(e.clientX); });
    progress.addEventListener('pointermove', function (e) { if (scrubbing) seek(e.clientX); });
    progress.addEventListener('pointerup', function () { scrubbing = false; });
    progress.addEventListener('keydown', function (e) {
      if (!video.duration) return;
      if (e.key === 'ArrowRight') { video.currentTime = Math.min(video.duration, video.currentTime + 2); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { video.currentTime = Math.max(0, video.currentTime - 2); e.preventDefault(); }
    });

    // Autoplay (muted) only while on screen; never fight a manual pause
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var e = entries[0];
        if (e.isIntersecting) {
          loadVideo();
          if (!userPaused && !reduceMotion) play();
        } else if (!video.paused) {
          video.pause();
        }
      }, { threshold: 0.35, rootMargin: '200px 0px' }).observe(video);
    }
  }

  /* ---------- 8. Clock, copy email, year ---------- */
  var clocks = $$('[data-clock]');
  if (clocks.length) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
    } catch (e) { fmt = null; }
    var tick = function () {
      var s = fmt ? fmt.format(new Date()) : '';
      clocks.forEach(function (c) { c.textContent = s; });
    };
    tick();
    setInterval(tick, 30000);
  }

  var toast = $('#toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2200);
  }

  var copyBtn = $('#copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var done = function () {
        copyBtn.classList.add('is-copied');
        $('.copy-label', copyBtn).textContent = 'Copied';
        showToast('Email copied to clipboard');
        setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          $('.copy-label', copyBtn).textContent = 'Copy';
        }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, function () { showToast(email); });
      } else {
        showToast(email);
      }
    });
  }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
