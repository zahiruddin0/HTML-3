/* ============================================
   Dokumen PTA — tema + pratonton + smooth scroll
   Smooth scroll: smoothEngine gaya kalendar V4 Mercury.
   ============================================ */

(function () {
  'use strict';

  /* ---------- Smooth scroll engine (kalendar V4 Mercury) ---------- */

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const smoothEngine = (function () {
    if (reduceMotion.matches) return null;
    document.documentElement.style.scrollBehavior = 'auto';
    const html = document.documentElement;
    const LERP = 0.1;
    const WHEEL_LINE = 100 / 6;
    let target = window.pageYOffset;
    let animated = target;
    let raf = 0;
    let time = 0;
    let running = false;

    function limit() { return Math.max(0, html.scrollHeight - window.innerHeight); }
    function clamp(y) { return Math.max(0, Math.min(limit(), y)); }
    function actual() { return window.pageYOffset; }

    function frame(now) {
      raf = 0;
      const dt = time ? Math.max(0, (now - time) / 1000) : 0;
      time = now;
      if (running) {
        animated += (target - animated) * (1 - Math.exp(-LERP * 60 * dt));
        if (Math.round(animated) === Math.round(target)) {
          animated = target;
          running = false;
        }
        window.scrollTo(0, animated);
      }
      if (running) raf = window.requestAnimationFrame(frame);
      else time = 0;
    }
    function wake() {
      if (!raf) { time = 0; raf = window.requestAnimationFrame(frame); }
    }

    function scrollTo(y, opts) {
      target = clamp(y);
      if (opts && opts.immediate) {
        animated = target;
        window.scrollTo(0, target);
        running = false;
        return;
      }
      running = true;
      wake();
    }

    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden') return;
      const mult = e.deltaMode === 1 ? WHEEL_LINE : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * mult;
      if (!dy) return;
      if (e.cancelable) e.preventDefault();
      target = clamp((running ? target : actual()) + dy);
      running = true;
      wake();
    }, { passive: false });

    window.addEventListener('scroll', function () {
      if (!running) {
        const y = actual();
        animated = y;
        target = y;
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      target = clamp(target);
      animated = clamp(animated);
    });

    return { scrollTo, clamp, actual };
  })();
  window.__smoothEngine = smoothEngine;

  function scrollBehavior() {
    return reduceMotion.matches ? 'auto' : 'smooth';
  }
  function smoothScrollTo(top) {
    if (smoothEngine) { smoothEngine.scrollTo(top); return; }
    window.scrollTo({ top: top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }
  function targetScrollTop(target) {
    const margin = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
    const top = window.scrollY + target.getBoundingClientRect().top - margin;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.round(Math.min(Math.max(0, top), max));
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest && e.target.closest('a[href^="#"]');
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const id = decodeURIComponent(href.slice(1));
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const top = targetScrollTop(el);
    if (reduceMotion.matches) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else {
      smoothScrollTo(top);
    }
    try {
      history.replaceState(null, '', '#' + id);
    } catch (err) {
      location.hash = '#' + id;
    }
  });

  /* ---------- Tema ---------- */

  var STORAGE_KEY = 'pta-theme';
  var root = document.documentElement;
  var toggle = document.getElementById('themeToggle');
  var toggleLabel = document.getElementById('themeToggleLabel');
  var systemLight = window.matchMedia('(prefers-color-scheme: light)');

  function readSaved() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function save(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* storan tidak tersedia — tema masih berfungsi untuk sesi ini */
    }
  }

  function applyTheme(theme) {
    var isLight = theme === 'light';
    root.dataset.theme = isLight ? 'light' : 'dark';
    toggleLabel.textContent = isLight ? 'Tukar kepada tema gelap' : 'Tukar kepada tema cerah';
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isLight ? '#f5f5f7' : '#000000');
    }
  }

  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');

  toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    save(next);
  });

  systemLight.addEventListener('change', function (event) {
    if (!readSaved()) {
      applyTheme(event.matches ? 'light' : 'dark');
    }
  });

  /* ---------- Pratonton dokumen ---------- */

  var PREVIEW_TIMEOUT = 20000;
  var CLOSE_ANIM_MS = 220;
  var triggers = document.querySelectorAll('[data-preview]');

  /*
   * Pratonton dibuka inline (panel di bawah baris) pada semua saiz skrin.
   * Pautan "Buka dalam tab baharu" kekal ada sebagai pilihan jika bingkai
   * Office Online rasa sempit pada telefon.
   */
  function useInlinePreview() {
    return true;
  }

  function setExpanded(trigger, expanded) {
    trigger.setAttribute('aria-expanded', String(expanded));
    var label = trigger.querySelector('.btn-label');
    if (label) {
      label.textContent = expanded ? 'Tutup' : 'Pratonton';
    }
  }

  function finishClose(panel) {
    if (!panel) {
      return;
    }
    if (panel._closeTimer) {
      window.clearTimeout(panel._closeTimer);
      panel._closeTimer = null;
    }
    if (panel._onCloseEnd) {
      panel.removeEventListener('animationend', panel._onCloseEnd);
      panel._onCloseEnd = null;
    }
    panel.classList.remove('is-closing');
    panel.removeAttribute('inert');
    panel.hidden = true;
  }

  function cancelClose(panel) {
    if (!panel || !panel.classList.contains('is-closing')) {
      return;
    }
    if (panel._closeTimer) {
      window.clearTimeout(panel._closeTimer);
      panel._closeTimer = null;
    }
    if (panel._onCloseEnd) {
      panel.removeEventListener('animationend', panel._onCloseEnd);
      panel._onCloseEnd = null;
    }
    panel.classList.remove('is-closing');
    panel.removeAttribute('inert');
  }

  /*
   * Tutup dengan fade ringkas. `hidden` hanya dipasang selepas animasi
   * tamat supaya panel tidak hilang mendadak. `inert` menghalang fokus
   * masuk ke dalam panel semasa 160ms itu.
   */
  function closePanel(panel) {
    if (!panel || panel.hidden || panel.classList.contains('is-closing')) {
      return;
    }

    var trigger = document.querySelector('[data-preview="' + panel.id + '"]');
    if (trigger) {
      setExpanded(trigger, false);
    }

    panel.classList.add('is-closing');
    panel.setAttribute('inert', '');

    panel._onCloseEnd = function (event) {
      if (event.target !== panel) {
        return;
      }
      finishClose(panel);
    };
    panel.addEventListener('animationend', panel._onCloseEnd);

    panel._closeTimer = window.setTimeout(function () {
      finishClose(panel);
    }, CLOSE_ANIM_MS);
  }

  /* Tutup semua panel (kecuali yang dikecualikan). */
  function closeAllPanels(except) {
    Array.prototype.forEach.call(document.querySelectorAll('.doc-panel:not([hidden])'), function (panel) {
      if (panel !== except) {
        closePanel(panel);
      }
    });
  }

  /* Pastikan aria-expanded/controls sentiasa sepadan dengan keadaan panel. */
  function syncPreviewSemantics() {
    Array.prototype.forEach.call(triggers, function (trigger) {
      var panel = document.getElementById(trigger.getAttribute('data-preview'));
      trigger.setAttribute('aria-controls', trigger.getAttribute('data-preview'));
      setExpanded(trigger, panel ? (!panel.hidden && !panel.classList.contains('is-closing')) : false);
    });
  }

  function failFrame(frame, status) {
    frame.dataset.state = 'error';
    frame.setAttribute('aria-busy', 'false');
    var skeleton = frame.querySelector('.skeleton');
    if (skeleton) {
      skeleton.remove();
    }
    if (!frame.querySelector('.frame-error')) {
      var note = document.createElement('p');
      note.className = 'frame-error';
      note.textContent = 'Pratonton tidak dapat dimuatkan. Gunakan pautan “Buka dalam tab baharu” di bawah.';
      frame.appendChild(note);
    }
    status.textContent = 'Pratonton gagal dimuatkan.';
  }

  function mountPreview(trigger, panel) {
    if (panel.querySelector('iframe')) {
      return;
    }

    var frame = panel.querySelector('.frame');
    var status = panel.querySelector('.frame-status');
    var doc = panel.closest('.doc');
    var heading = doc ? doc.querySelector('h2') : null;

    var iframe = document.createElement('iframe');
    iframe.src = panel.getAttribute('data-src');
    iframe.title = 'Pratonton ' + (heading ? heading.textContent : 'dokumen');
    iframe.setAttribute('loading', 'eager');

    frame.dataset.state = 'loading';
    frame.setAttribute('aria-busy', 'true');
    status.textContent = 'Memuatkan pratonton ' + (heading ? heading.textContent : 'dokumen') + '…';
    frame.insertBefore(iframe, frame.firstChild);

    var settled = false;

    var timer = window.setTimeout(function () {
      if (!settled) {
        settled = true;
        failFrame(frame, status);
      }
    }, PREVIEW_TIMEOUT);

    iframe.addEventListener('load', function () {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(timer);
      frame.dataset.state = 'ready';
      frame.setAttribute('aria-busy', 'false');
      status.textContent = 'Pratonton sedia.';
    });
  }

  Array.prototype.forEach.call(triggers, function (trigger) {
    trigger.addEventListener('click', function (event) {
      /* Biar pelayar buka tab baharu untuk klik dengan pengubah. */
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }

      var panel = document.getElementById(trigger.getAttribute('data-preview'));
      if (!panel || !useInlinePreview()) {
        return;
      }

      event.preventDefault();

      if (!panel.hidden) {
        if (panel.classList.contains('is-closing')) {
          cancelClose(panel);
          setExpanded(trigger, true);
        } else {
          closePanel(panel);
        }
        return;
      }

      cancelClose(panel);
      mountPreview(trigger, panel);
      panel.hidden = false;
      setExpanded(trigger, true);
      panel.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
    });
  });

  syncPreviewSemantics();

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') {
      return;
    }

    var openPanels = document.querySelectorAll('.doc-panel:not([hidden])');
    if (!openPanels.length) {
      return;
    }

    var last = openPanels[openPanels.length - 1];
    var trigger = document.querySelector('[data-preview="' + last.id + '"]');
    closeAllPanels(null);
    if (trigger) {
      trigger.focus();
    }
  });
})();
