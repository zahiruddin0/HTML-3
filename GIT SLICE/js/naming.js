/* GitSlice smart naming — decode once, slug to kebab-case, stay safe on every OS. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GS = root.GS || {};
    root.GS.naming = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var RESERVED_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  var DEFAULT_MAX = 80;

  function decodeSegment(segment) {
    if (typeof segment !== 'string') return '';
    try {
      return decodeURIComponent(segment);
    } catch (e) {
      return segment;
    }
  }

  function stripExt(name) {
    var s = String(name == null ? '' : name);
    var idx = s.lastIndexOf('.');
    if (idx > 0) return s.slice(0, idx);
    return s;
  }

  function truncatePoints(points, max) {
    if (points.length <= max) return points.join('');
    var cut = points.slice(0, max);
    var joined = cut.join('');
    var lastHyphen = joined.lastIndexOf('-');
    if (lastHyphen >= Math.floor(max / 2)) {
      joined = joined.slice(0, lastHyphen);
    }
    return joined.replace(/[-.]+$/g, '');
  }

  function sanitizeName(input, opts) {
    opts = opts || {};
    var max = Number(opts.max) > 0 ? Math.floor(Number(opts.max)) : DEFAULT_MAX;
    var lowercase = opts.lowercase === true;
    var fallback = opts.fallback || 'fail';

    var s = String(input == null ? '' : input);
    try {
      s = s.normalize('NFC');
    } catch (e) { /* very old engines */ }

    s = s.replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, ' ');
    s = s.replace(/[\s_]+/g, '-');
    s = s.replace(/[^\p{L}\p{N}._-]+/gu, '-');
    s = s.replace(/-{2,}/g, '-');
    s = s.replace(/\.{2,}/g, '.');
    s = s.replace(/^[-.]+|[-.]+$/g, '');
    if (lowercase) s = s.toLowerCase();
    s = truncatePoints(Array.from(s), max);
    s = s.replace(/^[-.]+|[-.]+$/g, '');

    if (!s) s = fallback;

    var dot = s.indexOf('.');
    var base = dot === -1 ? s : s.slice(0, dot);
    if (RESERVED_RE.test(base)) {
      s = base + '-fail' + (dot === -1 ? '' : s.slice(dot));
    }
    return s;
  }

  function suggestBase(parsed, opts) {
    opts = opts || {};
    if (!parsed) return 'muat-turun';
    var kind = parsed.kind || 'root';
    var tail = Array.isArray(parsed.tail) ? parsed.tail : [];
    var path = opts.path;
    var ref = opts.ref || '';
    var isFile = opts.isFile !== undefined ? !!opts.isFile : (kind === 'blob' || kind === 'raw');

    if (path == null) {
      if (kind === 'blob' && tail.length >= 2) {
        ref = ref || tail[0];
        path = tail.slice(1).join('/');
      } else if (kind === 'raw') {
        path = tail.length >= 2 ? tail.slice(1).join('/') : (tail[tail.length - 1] || '');
      } else if (kind === 'tree' && tail.length > 1) {
        ref = ref || tail[0];
        path = tail.slice(1).join('/');
      } else {
        path = '';
      }
    }

    var source;
    if (path) {
      var parts = String(path).split('/').filter(Boolean);
      var last = parts[parts.length - 1] || '';
      if (isFile) last = stripExt(last);
      source = last;
    } else {
      source = String(parsed.repo || '') + '-' + (ref || opts.defaultBranch || 'main');
    }

    return sanitizeName(source, { lowercase: true, max: DEFAULT_MAX, fallback: 'muat-turun' });
  }

  return {
    decodeSegment: decodeSegment,
    sanitizeName: sanitizeName,
    stripExt: stripExt,
    suggestBase: suggestBase,
    RESERVED_RE: RESERVED_RE
  };
});
