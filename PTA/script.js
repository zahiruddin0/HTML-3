/* ============================================
   Dokumen PTA — tema + pratonton
   Tiada loading palsu: skeleton hanya semasa iframe
   benar-benar memuatkan.
   ============================================ */

(function () {
  'use strict';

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
  var triggers = document.querySelectorAll('[data-preview]');
  var smallScreen = window.matchMedia('(max-width: 640px)');

  /*
   * Di telefon, bingkai Office Online sempit dan susah diskrol.
   * Jadi pautan Pratonton dibiarkan membuka paparan penuh dalam tab baharu
   * (perilaku asal <a target="_blank">), bukan panel dalam halaman.
   */
  function useInlinePreview() {
    return !smallScreen.matches;
  }

  function setExpanded(trigger, expanded) {
    trigger.setAttribute('aria-expanded', String(expanded));
    var label = trigger.querySelector('.btn-label');
    if (label) {
      label.textContent = expanded ? 'Tutup' : 'Pratonton';
    }
  }

  function failFrame(frame, status) {
    frame.dataset.state = 'error';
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
        panel.hidden = true;
        setExpanded(trigger, false);
        return;
      }

      mountPreview(trigger, panel);
      panel.hidden = false;
      setExpanded(trigger, true);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') {
      return;
    }

    var open = document.querySelector('.doc-panel:not([hidden])');
    if (!open) {
      return;
    }

    var trigger = document.querySelector('[data-preview="' + open.id + '"]');
    open.hidden = true;
    if (trigger) {
      setExpanded(trigger, false);
      trigger.focus();
    }
  });
})();
