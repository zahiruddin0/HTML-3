/* GitSlice smooth scroll — enjin smoothEngine (kalendar V4 Mercury).
   Roda tetikus disasarkan pada window/documentElement sahaja; tiada toggle, tiada nested handling. */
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
    if (document.querySelector('dialog[open]')) return;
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
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
  if (!link) return;
  if (link.target && link.target !== '_self') return;
  const href = link.getAttribute('href');
  if (!href || href.charAt(0) !== '#') return;
  let id = href.slice(1);
  try { id = decodeURIComponent(id); } catch (err) { /* guna id asal */ }
  const el = id ? document.getElementById(id) : null;
  if (!el) return;
  e.preventDefault();
  if (reduceMotion.matches) {
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
  } else {
    smoothScrollTo(targetScrollTop(el));
  }
  const hash = '#' + id;
  try {
    window.history.replaceState(null, '', hash);
  } catch (err) {
    window.location.hash = hash;
  }
});
