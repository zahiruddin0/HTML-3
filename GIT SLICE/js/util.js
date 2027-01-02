/* GitSlice utilities: URL parsing, formatting, exclude globs, file tree. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GS = root.GS || {};
    root.GS.util = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
  var REPO_RE = /^[A-Za-z0-9._-]+$/;

  function decodeSegment(segment) {
    if (typeof segment !== 'string') return '';
    try {
      return decodeURIComponent(segment);
    } catch (e) {
      return segment;
    }
  }

  function encodePath(path) {
    return String(path == null ? '' : path)
      .split('/')
      .filter(function (s) { return s.length > 0; })
      .map(encodeURIComponent)
      .join('/');
  }

  function encodeRef(ref) {
    return String(ref == null ? '' : ref)
      .split('/')
      .filter(function (s) { return s.length > 0; })
      .map(encodeURIComponent)
      .join('/');
  }

  function fail(error, extra) {
    var out = { ok: false, error: error };
    if (extra) {
      Object.keys(extra).forEach(function (k) { out[k] = extra[k]; });
    }
    return out;
  }

  function parseGithubUrl(input) {
    if (typeof input !== 'string') return fail('EMPTY');
    var s = input.trim().replace(/^[<"'`]+|[<"'`]+$/g, '').trim();
    if (!s) return fail('EMPTY');
    if (s.indexOf('//') === 0) s = 'https:' + s;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;

    var u;
    try {
      u = new URL(s);
    } catch (e) {
      return fail('INVALID_URL');
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return fail('INVALID_URL');

    var host = u.hostname.toLowerCase();
    if (host.indexOf('www.') === 0) host = host.slice(4);
    var rawSegs = u.pathname.split('/').filter(function (part) { return part.length > 0; });

    if (host === 'raw.githubusercontent.com') {
      if (rawSegs.length < 2) return fail('INVALID');
      var rOwner = decodeSegment(rawSegs[0]);
      var rRepo = decodeSegment(rawSegs[1]).replace(/\.git$/i, '');
      if (!OWNER_RE.test(rOwner) || !REPO_RE.test(rRepo) || rRepo === '.' || rRepo === '..') return fail('INVALID');
      if (rawSegs.length < 4) return fail('INVALID');
      var rTail = rawSegs.slice(2).map(decodeSegment);
      return {
        ok: true,
        kind: 'raw',
        owner: rOwner,
        repo: rRepo,
        tail: rTail,
        isFile: true,
        host: host
      };
    }

    if (host !== 'github.com') return fail('INVALID_HOST');
    if (rawSegs.length === 0) return fail('EMPTY');
    if (rawSegs.length < 2) return fail('INVALID');

    var owner = decodeSegment(rawSegs[0]);
    var repo = decodeSegment(rawSegs[1]).replace(/\.git$/i, '');
    if (!OWNER_RE.test(owner) || !REPO_RE.test(repo) || repo === '.' || repo === '..') return fail('INVALID');

    if (rawSegs.length === 2) {
      return { ok: true, kind: 'root', owner: owner, repo: repo, tail: [], isFile: false, host: host };
    }

    var route = decodeSegment(rawSegs[2]).toLowerCase();
    if (route !== 'tree' && route !== 'blob') {
      return fail('UNSUPPORTED', { route: route });
    }
    var restRaw = rawSegs.slice(3);
    if (route === 'tree' && restRaw.length < 1) return fail('UNSUPPORTED');
    if (route === 'blob' && restRaw.length < 2) return fail('UNSUPPORTED');
    // Drop empty trailing/duplicate segments; keep decoded values (decode once).
    var tail = restRaw.map(decodeSegment).filter(function (part) { return part.length > 0; });
    if (tail.length < 1) return fail('UNSUPPORTED');
    if (route === 'blob' && tail.length < 2) return fail('UNSUPPORTED');
    return {
      ok: true,
      kind: route,
      owner: owner,
      repo: repo,
      tail: tail,
      isFile: route === 'blob',
      host: host
    };
  }

  function deepDecodeTail(parsed) {
    // Path/ref values in target objects from the resolver are already decoded.
    // This helper exists for canonical URLs built from parsed URLs only.
    if (!parsed || !parsed.tail) return [];
    return parsed.tail.slice();
  }

  function githubUrl(target) {
    var base = 'https://github.com/' + encodeURIComponent(target.owner) + '/' + encodeURIComponent(target.repo);
    var refPart = target.ref ? encodeRef(target.ref) : '';
    if (!target.path && target.kind === 'root') return base;
    var route = target.isFile ? 'blob' : 'tree';
    if (!refPart) return base;
    return base + '/' + route + '/' + refPart + (target.path ? '/' + encodePath(target.path) : '');
  }

  function rawUrl(owner, repo, ref, path) {
    return 'https://raw.githubusercontent.com/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) +
      '/' + encodeRef(ref) + '/' + encodePath(path);
  }

  function mediaUrl(owner, repo, ref, path) {
    return 'https://media.githubusercontent.com/media/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) +
      '/' + encodeRef(ref) + '/' + encodePath(path);
  }

  function formatBytes(bytes) {
    var n = Number(bytes);
    if (!isFinite(n) || n < 0) return '—';
    if (n < 1024) return Math.round(n) + ' B';
    var units = ['KB', 'MB', 'GB', 'TB'];
    var value = n;
    var unit = -1;
    do {
      value /= 1024;
      unit += 1;
    } while (value >= 1024 && unit < units.length - 1);
    var decimals = value >= 100 ? 0 : value >= 10 ? 1 : 2;
    var text = value.toFixed(decimals);
    if (decimals > 0) text = text.replace(/\.?0+$/, '');
    return text + ' ' + units[unit];
  }

  function formatNumber(n, lang) {
    var value = Number(n);
    if (!isFinite(value)) return '—';
    try {
      return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ms-MY').format(value);
    } catch (e) {
      return String(value);
    }
  }

  function formatTime(ts, lang) {
    var ms = Number(ts) * 1000;
    if (!isFinite(ms) || ms <= 0) return '—';
    try {
      return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).format(new Date(ms));
    } catch (e) {
      var d = new Date(ms);
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fileCategory(name) {
    var base = String(name || '').split('/').pop().toLowerCase();
    if (!base) return 'file';
    if (base === 'dockerfile' || base === 'makefile' || base === 'procfile' || base === 'cmakelists.txt') return 'config';
    if (base.indexOf('.') === -1) return base === 'license' || base === 'licence' || base === 'readme' || base === 'changelog' ? 'doc' : 'file';
    var ext = base.slice(base.lastIndexOf('.') + 1);
    var groups = {
      image: 'png jpg jpeg gif webp avif svg ico bmp tif tiff heic',
      archive: 'zip tar gz tgz bz2 xz 7z rar zst jar war apk dmg iso',
      media: 'mp3 mp4 m4a m4v wav ogg oga opus flac aac webm mov avi mkv wmv',
      font: 'woff woff2 ttf otf eot',
      doc: 'md mdx txt rst pdf doc docx xls xlsx ppt pptx csv tsv adoc org',
      config: 'json jsonc yaml yml toml xml ini cfg conf env properties lock gitignore gitattributes editorconfig npmrc nvmrc',
      code: 'js mjs cjs ts tsx jsx py rb php go rs java kt kts c h cpp cc hpp cs swift dart sh bash zsh ps1 bat sql html htm css scss sass less vue svelte astro lua r pl ex exs scala clj hs gradle'
    };
    var names = Object.keys(groups);
    for (var i = 0; i < names.length; i += 1) {
      if ((' ' + groups[names[i]] + ' ').indexOf(' ' + ext + ' ') !== -1) return names[i];
    }
    return 'file';
  }

  /* ---------- Exclude patterns ---------- */
  function parseExcludeList(text) {
    if (Array.isArray(text)) {
      return text.map(function (s) { return String(s).trim(); }).filter(Boolean);
    }
    return String(text == null ? '' : text)
      .split(/[\n,]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function globBody(pattern) {
    var out = '';
    for (var i = 0; i < pattern.length; i += 1) {
      var c = pattern.charAt(i);
      if (c === '*') {
        if (pattern.charAt(i + 1) === '*') {
          if (pattern.charAt(i + 2) === '/') {
            out += '(?:.*/)?';
            i += 2;
          } else {
            out += '.*';
            i += 1;
          }
        } else {
          out += '[^/]*';
        }
      } else if (c === '?') {
        out += '[^/]';
      } else if ('\\^$.|+()[]{}'.indexOf(c) !== -1) {
        out += '\\' + c;
      } else {
        out += c;
      }
    }
    return out;
  }

  function globToRegExp(pattern) {
    var raw = String(pattern == null ? '' : pattern).trim();
    if (!raw) return null;
    var anchored = false;
    var p = raw.replace(/\\/g, '/');
    if (p.charAt(0) === '/') {
      anchored = true;
      p = p.slice(1);
    }
    if (!p) return null;
    if (p.charAt(p.length - 1) === '/') {
      p += '**';
      anchored = true;
    }
    var body = globBody(p);
    var hasSlash = p.indexOf('/') !== -1 || p === '**';
    if (hasSlash || anchored) {
      return new RegExp('^' + body + '$', 'i');
    }
    return new RegExp('(?:^|/)' + body + '(?:/|$)', 'i');
  }

  function compileExcludes(text) {
    var patterns = parseExcludeList(text);
    var regexes = [];
    patterns.forEach(function (p) {
      var re = globToRegExp(p);
      if (re) regexes.push(re);
    });
    return { patterns: patterns, regexes: regexes };
  }

  function isExcluded(rel, regexes) {
    if (!regexes || !regexes.length) return false;
    for (var i = 0; i < regexes.length; i += 1) {
      if (regexes[i].test(rel)) return true;
    }
    return false;
  }

  /* ---------- File tree ---------- */
  function compareNames(a, b) {
    var aDir = a.type === 'dir';
    var bDir = b.type === 'dir';
    if (aDir !== bDir) return aDir ? -1 : 1;
    return String(a.name).localeCompare(String(b.name), undefined, { numeric: true, sensitivity: 'base' }) ||
      String(a.name).localeCompare(String(b.name));
  }

  function buildFileTree(entries) {
    var root = { name: '', rel: '', type: 'dir', children: [], fileCount: 0, dirSize: 0 };
    var dirMap = { '': root };
    var seen = {};
    (entries || []).forEach(function (entry) {
      if (!entry || typeof entry.rel !== 'string') return;
      var rel = entry.rel;
      if (!rel || seen[rel]) return;
      seen[rel] = true;
      var parts = rel.split('/').filter(Boolean);
      if (!parts.length) return;
      var parent = root;
      var prefix = '';
      for (var i = 0; i < parts.length - 1; i += 1) {
        prefix = prefix ? prefix + '/' + parts[i] : parts[i];
        var dir = dirMap[prefix];
        if (!dir) {
          dir = { name: parts[i], rel: prefix, type: 'dir', children: [], fileCount: 0, dirSize: 0 };
          dirMap[prefix] = dir;
          parent.children.push(dir);
        }
        parent = dir;
      }
      var type = entry.type === 'commit' ? 'commit' : 'file';
      parent.children.push({
        name: parts[parts.length - 1],
        rel: rel,
        type: type,
        size: type === 'file' ? Number(entry.size) || 0 : 0,
        entry: entry
      });
    });

    function finish(node) {
      if (node.type !== 'dir') {
        if (node.type === 'file') {
          node.fileCount = 1;
          node.dirSize = node.size;
        } else {
          node.fileCount = 0;
          node.dirSize = 0;
        }
        return node;
      }
      node.children.sort(compareNames);
      node.fileCount = 0;
      node.dirSize = 0;
      node.children.forEach(function (child) {
        finish(child);
        node.fileCount += child.fileCount;
        node.dirSize += child.dirSize;
      });
      return node;
    }

    finish(root);
    return root.children;
  }

  function collectDirRels(nodes, out) {
    var list = out || [];
    (nodes || []).forEach(function (node) {
      if (node.type === 'dir') {
        list.push(node.rel);
        collectDirRels(node.children, list);
      }
    });
    return list;
  }

  return {
    parseGithubUrl: parseGithubUrl,
    githubUrl: githubUrl,
    rawUrl: rawUrl,
    mediaUrl: mediaUrl,
    decodeSegment: decodeSegment,
    encodePath: encodePath,
    encodeRef: encodeRef,
    formatBytes: formatBytes,
    formatNumber: formatNumber,
    formatTime: formatTime,
    escapeHtml: escapeHtml,
    fileCategory: fileCategory,
    parseExcludeList: parseExcludeList,
    globToRegExp: globToRegExp,
    compileExcludes: compileExcludes,
    isExcluded: isExcluded,
    buildFileTree: buildFileTree,
    collectDirRels: collectDirRels,
    _deepDecodeTail: deepDecodeTail
  };
});
