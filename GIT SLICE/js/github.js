/* GitSlice GitHub client — browser fetch, testable with mocked fetchImpl.
   Works anonymously for public repos; optional PAT for private repos / higher quota. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./util.js'));
  } else {
    root.GS = root.GS || {};
    root.GS.github = factory(root.GS.util);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (util) {
  'use strict';

  var API = 'https://api.github.com';
  var API_VERSION = '2022-11-28';
  var DEFAULT_MAX_DIRS = 40;
  var DEFAULT_MAX_ENTRIES = 20000;

  function makeError(code, message, extra) {
    var err = new Error(message || code);
    err.name = 'GithubError';
    err.code = code;
    if (extra) {
      Object.keys(extra).forEach(function (k) { err[k] = extra[k]; });
    }
    return err;
  }

  function abortError() {
    try {
      return new DOMException('The operation was aborted.', 'AbortError');
    } catch (e) {
      var err = new Error('The operation was aborted.');
      err.name = 'AbortError';
      return err;
    }
  }

  function isAbort(err) {
    return !!err && (err.name === 'AbortError' || err.code === 20);
  }

  function headerValue(res, name) {
    try {
      return res && res.headers && typeof res.headers.get === 'function' ? res.headers.get(name) : null;
    } catch (e) {
      return null;
    }
  }

  function readRateHeaders(res) {
    var limit = Number(headerValue(res, 'x-ratelimit-limit'));
    var remainingRaw = headerValue(res, 'x-ratelimit-remaining');
    var remaining = Number(remainingRaw);
    var reset = Number(headerValue(res, 'x-ratelimit-reset'));
    var resource = headerValue(res, 'x-ratelimit-resource');
    if (remainingRaw == null || remainingRaw === '' || !isFinite(remaining)) return null;
    if (resource && resource !== 'core') return null;
    return {
      limit: isFinite(limit) && limit > 0 ? limit : 60,
      remaining: remaining,
      reset: isFinite(reset) && reset > 0 ? reset : null
    };
  }

  function normalizeRepo(data, owner, repo) {
    var lic = data && data.license ? data.license : null;
    var licName = null;
    if (lic) {
      if (lic.spdx_id && lic.spdx_id !== 'NOASSERTION') licName = lic.spdx_id;
      else if (lic.name) licName = lic.name;
    }
    return {
      owner: (data && data.owner && data.owner.login) || owner,
      repo: (data && data.name) || repo,
      fullName: (data && data.full_name) || (owner + '/' + repo),
      description: (data && data.description) || '',
      stars: Number(data && data.stargazers_count) || 0,
      language: (data && data.language) || '',
      license: licName,
      defaultBranch: (data && data.default_branch) || '',
      private: !!(data && data.private),
      avatar: (data && data.owner && data.owner.avatar_url) || '',
      htmlUrl: (data && data.html_url) || ('https://github.com/' + owner + '/' + repo),
      sizeKB: Number(data && data.size) || 0,
      archived: !!(data && data.archived)
    };
  }

  function createClient(options) {
    options = options || {};
    var fetchImpl = options.fetchImpl || null;
    if (!fetchImpl && typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') {
      fetchImpl = globalThis.fetch.bind(globalThis);
    }
    var token = String(options.token || '').trim();
    var rate = null;
    var onRate = typeof options.onRate === 'function' ? options.onRate : null;

    function setToken(next) {
      token = String(next || '').trim();
    }

    function getToken() { return token; }
    function getRate() { return rate ? { limit: rate.limit, remaining: rate.remaining, reset: rate.reset } : null; }
    function clearRate() { rate = null; }

    function emitRate() {
      if (!rate || !onRate) return;
      try {
        onRate({ limit: rate.limit, remaining: rate.remaining, reset: rate.reset }, { authenticated: !!token });
      } catch (e) { /* UI callback must never break requests */ }
    }

    function setRate(next) {
      if (!next || !isFinite(Number(next.remaining))) return;
      rate = {
        limit: isFinite(Number(next.limit)) && Number(next.limit) > 0 ? Number(next.limit) : 60,
        remaining: Number(next.remaining),
        reset: isFinite(Number(next.reset)) && Number(next.reset) > 0 ? Number(next.reset) : null
      };
      emitRate();
    }

    function updateRate(res) {
      var parsed = readRateHeaders(res);
      if (!parsed) return;
      rate = parsed;
      emitRate();
    }

    async function doFetch(url, headers, signal, trackRate) {
      if (!fetchImpl) throw makeError('NETWORK', 'fetch is not available in this environment');
      if (signal && signal.aborted) throw abortError();
      var res;
      try {
        res = await fetchImpl(url, { method: 'GET', headers: headers, signal: signal });
      } catch (err) {
        if (isAbort(err)) throw abortError();
        throw makeError('NETWORK', (err && err.message) || 'Network request failed');
      }
      if (trackRate !== false) updateRate(res);
      return res;
    }

    function apiHeaders(accept) {
      var headers = {
        'Accept': accept || 'application/vnd.github+json',
        'X-GitHub-Api-Version': API_VERSION
      };
      if (token) headers.Authorization = 'Bearer ' + token;
      return headers;
    }

    async function readErrorBody(res) {
      var text = '';
      var data = null;
      try {
        text = await res.text();
        if (text) {
          try { data = JSON.parse(text); } catch (e) { data = null; }
        }
      } catch (e) { /* body unavailable */ }
      return { text: text, data: data, message: (data && data.message) ? String(data.message) : ('HTTP ' + res.status) };
    }

    async function throwApiError(res) {
      var info = await readErrorBody(res);
      var status = res.status;
      if (status === 401) throw makeError('BAD_TOKEN', info.message, { status: 401 });
      if (status === 403 || status === 429) {
        var remaining = headerValue(res, 'x-ratelimit-remaining');
        var isRate = status === 429 || remaining === '0' || /rate limit/i.test(info.message);
        if (isRate) {
          var reset = Number(headerValue(res, 'x-ratelimit-reset'));
          if (!isFinite(reset) || reset <= 0) reset = rate && rate.reset ? rate.reset : null;
          var limit = Number(headerValue(res, 'x-ratelimit-limit'));
          if (!isFinite(limit) || limit <= 0) limit = rate ? rate.limit : null;
          throw makeError('RATE_LIMIT', info.message, {
            status: status,
            reset: reset,
            limit: limit,
            authenticated: !!token
          });
        }
        throw makeError('FORBIDDEN', info.message, { status: 403 });
      }
      if (status === 404) throw makeError('NOT_FOUND', info.message, { status: 404 });
      if (status === 409) throw makeError('EMPTY_REPO', info.message, { status: 409 });
      if (status === 422) throw makeError('UNPROCESSABLE', info.message, { status: 422 });
      if (status >= 500) throw makeError('NETWORK', 'GitHub server error (' + status + ')', { status: status, retryable: true });
      throw makeError('HTTP', info.message, { status: status });
    }

    async function apiRequest(url, opts) {
      opts = opts || {};
      var res = await doFetch(url, apiHeaders(opts.accept), opts.signal, opts.trackRate !== false);
      if (!res.ok) await throwApiError(res);
      return res;
    }

    async function parseJson(res) {
      try {
        return await res.json();
      } catch (err) {
        if (isAbort(err)) throw abortError();
        throw makeError('NETWORK', 'GitHub returned an unreadable response');
      }
    }

    async function fetchRepoInfo(owner, repo, signal) {
      var url = API + '/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo);
      var res;
      try {
        res = await apiRequest(url, { signal: signal });
      } catch (err) {
        if (err.code === 'NOT_FOUND') throw makeError('REPO_NOT_FOUND', 'Repository not found', { status: 404 });
        throw err;
      }
      var data = await parseJson(res);
      return normalizeRepo(data, owner, repo);
    }

    async function fetchTree(owner, repo, ref, signal) {
      var url = API + '/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) +
        '/git/trees/' + encodeURIComponent(ref) + '?recursive=1';
      var res;
      try {
        res = await apiRequest(url, { signal: signal });
      } catch (err) {
        if (err.code === 'NOT_FOUND' || err.code === 'UNPROCESSABLE') {
          throw makeError('NOT_FOUND', err.message, { status: err.status || 404 });
        }
        throw err;
      }
      var data = await parseJson(res);
      return {
        sha: (data && data.sha) || '',
        tree: data && Array.isArray(data.tree) ? data.tree : [],
        truncated: !!(data && data.truncated)
      };
    }

    async function contentsGet(owner, repo, ref, path, signal) {
      var url = API + '/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents';
      if (path) url += '/' + util.encodePath(path);
      if (ref) url += '?ref=' + encodeURIComponent(ref);
      var res = await apiRequest(url, { signal: signal });
      var data = await parseJson(res);
      if (Array.isArray(data)) {
        if (data.length >= 1000) {
          throw makeError('TOO_BIG', 'A directory has 1,000 or more entries and the Contents API truncated it', { reason: 'contents-cap' });
        }
        return { kind: 'dir', items: data };
      }
      if (data && typeof data === 'object') {
        if (data.type === 'file' || data.type === 'symlink') return { kind: 'file', item: data };
        if (data.type === 'submodule' || data.type === 'commit') return { kind: 'submodule', item: data };
      }
      throw makeError('NOT_FOUND', 'Unexpected contents response', { status: 404 });
    }

    function contentsEntry(item, rel, fallbackPath) {
      var isCommit = item && (item.type === 'submodule' || item.type === 'commit');
      return {
        rel: rel || (item && (item.name || item.path)) || 'file',
        path: (item && item.path) || fallbackPath || rel,
        size: isCommit ? 0 : (Number(item && item.size) || 0),
        type: isCommit ? 'commit' : 'blob',
        sha: (item && item.sha) || ''
      };
    }

    async function contentsTree(owner, repo, ref, targetPath, signal, maxDirs, maxEntries) {
      var basePrefix = targetPath ? targetPath + '/' : '';
      var first = await contentsGet(owner, repo, ref, targetPath, signal);
      if (first.kind === 'file' || first.kind === 'submodule') {
        var rel = targetPath ? targetPath.split('/').pop() : ((first.item && first.item.name) || 'file');
        return {
          entries: [contentsEntry(first.item, rel, targetPath)],
          isFile: first.kind === 'file',
          topKind: first.kind
        };
      }
      var state = { dirs: 1, entries: [] };

      async function addItems(items) {
        for (var i = 0; i < items.length; i += 1) {
          var item = items[i] || {};
          if (state.entries.length >= maxEntries) {
            throw makeError('TOO_BIG', 'Too many files to list safely', { reason: 'entries' });
          }
          var itemPath = String(item.path || '');
          var rel = itemPath.indexOf(basePrefix) === 0 ? itemPath.slice(basePrefix.length) : (item.name || itemPath);
          if (item.type === 'dir') {
            if (state.dirs >= maxDirs) {
              throw makeError('TOO_BIG', 'Too many folders to list safely', { reason: 'dirs' });
            }
            state.dirs += 1;
            var sub = await contentsGet(owner, repo, ref, item.path, signal);
            if (sub.kind === 'dir') {
              await addItems(sub.items);
            } else {
              state.entries.push(contentsEntry(sub.item, rel, item.path));
            }
          } else if (item.type === 'file' || item.type === 'symlink' || item.type === 'submodule' || item.type === 'commit') {
            state.entries.push(contentsEntry(item, rel, itemPath));
          }
        }
      }

      await addItems(first.items);
      return { entries: state.entries, isFile: false, topKind: 'dir' };
    }

    function typeOfTreeEntry(t) {
      return t && (t.type === 'blob' || t.type === 'commit') ? t.type : null;
    }

    function toEntry(t, rel) {
      return {
        rel: rel,
        path: t.path,
        size: t.type === 'commit' ? 0 : (Number(t.size) || 0),
        type: t.type,
        sha: t.sha || ''
      };
    }

    function sortEntries(entries) {
      return entries.sort(function (a, b) {
        return a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0;
      });
    }

    function treeHasPath(tree, path) {
      var prefix = path + '/';
      for (var i = 0; i < tree.length; i += 1) {
        var p = tree[i] && tree[i].path;
        if (p === path || (typeof p === 'string' && p.indexOf(prefix) === 0)) return true;
      }
      return false;
    }

    function entriesFromTree(tree, path, kind) {
      var isFileKind = kind === 'blob' || kind === 'raw';
      if (!path) {
        var all = [];
        for (var i = 0; i < tree.length; i += 1) {
          var t = tree[i];
          if (!typeOfTreeEntry(t)) continue;
          all.push(toEntry(t, t.path));
        }
        return { entries: sortEntries(all), isFile: false, found: true };
      }
      var prefix = path + '/';
      var exact = null;
      var under = [];
      for (var j = 0; j < tree.length; j += 1) {
        var node = tree[j];
        if (!node || typeof node.path !== 'string') continue;
        if (node.path === path) exact = node;
        else if (node.path.indexOf(prefix) === 0 && typeOfTreeEntry(node)) {
          under.push(toEntry(node, node.path.slice(prefix.length)));
        }
      }
      if (isFileKind) {
        if (exact && exact.type === 'blob') {
          return { entries: [toEntry(exact, path.split('/').pop())], isFile: true, found: true };
        }
        return { entries: [], isFile: true, found: false };
      }
      if (under.length) {
        return { entries: sortEntries(under), isFile: false, found: true };
      }
      if (exact && exact.type === 'blob') {
        return { entries: [toEntry(exact, path.split('/').pop())], isFile: true, found: true };
      }
      if (exact && exact.type === 'commit') {
        return { entries: [toEntry(exact, path.split('/').pop())], isFile: false, found: true };
      }
      return { entries: [], isFile: false, found: false };
    }

    function makeResult(parsed, info, ref, path, isFile, entries, viaContents) {
      return {
        owner: parsed.owner,
        repo: parsed.repo,
        ref: ref,
        path: path,
        kind: parsed.kind,
        isFile: !!isFile,
        entries: sortEntries(entries),
        info: info,
        viaContents: !!viaContents
      };
    }

    async function resolveTarget(parsed, opts) {
      opts = opts || {};
      var signal = opts.signal;
      var onStage = typeof opts.onStage === 'function' ? opts.onStage : function () {};
      var maxDirs = Number(opts.maxDirs) > 0 ? Math.floor(Number(opts.maxDirs)) : DEFAULT_MAX_DIRS;
      var maxEntries = Number(opts.maxEntries) > 0 ? Math.floor(Number(opts.maxEntries)) : DEFAULT_MAX_ENTRIES;
      if (!parsed || !parsed.ok) throw makeError('INVALID', 'Invalid parsed URL');
      var owner = parsed.owner;
      var repo = parsed.repo;

      onStage('repo');
      var info = await fetchRepoInfo(owner, repo, signal);
      onStage('tree');

      if (parsed.kind === 'root') {
        var defaultRef = info.defaultBranch;
        if (!defaultRef) throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
        var rootTree;
        try {
          rootTree = await fetchTree(owner, repo, defaultRef, signal);
        } catch (err) {
          if (err.code === 'NOT_FOUND' || err.code === 'UNPROCESSABLE' || err.code === 'EMPTY_REPO') {
            throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
          }
          throw err;
        }
        if (rootTree.truncated) {
          var viaRoot = await contentsTree(owner, repo, defaultRef, '', signal, maxDirs, maxEntries);
          if (!viaRoot.entries.length) throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
          return makeResult(parsed, info, defaultRef, '', false, viaRoot.entries, true);
        }
        var rootBuilt = entriesFromTree(rootTree.tree, '', 'root');
        if (!rootBuilt.entries.length) throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
        return makeResult(parsed, info, defaultRef, '', false, rootBuilt.entries, false);
      }

      var tail = Array.isArray(parsed.tail) ? parsed.tail : [];
      var lastErr = null;
      for (var k = 1; k <= tail.length; k += 1) {
        var candRef = tail.slice(0, k).join('/');
        var candPath = tail.slice(k).join('/');
        var tree;
        try {
          tree = await fetchTree(owner, repo, candRef, signal);
        } catch (err) {
          if (err.code === 'NOT_FOUND' || err.code === 'UNPROCESSABLE' || err.code === 'EMPTY_REPO') {
            lastErr = err;
            continue;
          }
          throw err;
        }

        if (!candPath) {
          if (tree.truncated) {
            var viaRef = await contentsTree(owner, repo, candRef, '', signal, maxDirs, maxEntries);
            if (!viaRef.entries.length) throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
            return makeResult(parsed, info, candRef, '', false, viaRef.entries, true);
          }
          var atRef = entriesFromTree(tree.tree, '', parsed.kind);
          if (!atRef.entries.length) throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
          return makeResult(parsed, info, candRef, '', false, atRef.entries, false);
        }

        if (tree.truncated) {
          // The recursive tree was cut off, so only the Contents API can tell us
          // whether this candidate ref + path really exists and list it fully.
          try {
            var viaContents = await contentsTree(owner, repo, candRef, candPath, signal, maxDirs, maxEntries);
            if (!viaContents.entries.length) {
              lastErr = makeError('NOT_FOUND', 'Path not found', { status: 404 });
              continue;
            }
            var contentsIsFile = parsed.kind === 'blob' || parsed.kind === 'raw' ? viaContents.isFile : viaContents.isFile;
            return makeResult(parsed, info, candRef, candPath, contentsIsFile, viaContents.entries, true);
          } catch (err2) {
            if (err2.code === 'NOT_FOUND' || err2.code === 'EMPTY_REPO') {
              lastErr = err2;
              continue;
            }
            throw err2;
          }
        }

        if (!treeHasPath(tree.tree, candPath)) {
          lastErr = makeError('NOT_FOUND', 'Path not found', { status: 404 });
          continue;
        }
        var built = entriesFromTree(tree.tree, candPath, parsed.kind);
        if (!built.found) {
          lastErr = makeError('NOT_FOUND', 'Path not found', { status: 404 });
          continue;
        }
        return makeResult(parsed, info, candRef, candPath, built.isFile, built.entries, false);
      }

      if (lastErr && lastErr.code === 'EMPTY_REPO' && parsed.kind === 'tree' && tail.length === 1) {
        throw makeError('EMPTY_REPO', 'Repository is empty', { status: 409 });
      }
      throw makeError('NOT_FOUND', 'Branch, folder or file not found', { status: 404 });
    }

    function isLfsPointer(bytes) {
      if (!bytes || bytes.length < 100 || bytes.length > 400) return false;
      var text;
      try {
        text = new TextDecoder('utf-8').decode(bytes);
      } catch (e) {
        return false;
      }
      return /^version https:\/\/git-lfs\.github\.com\/spec\/v1\r?\n/.test(text) &&
        /(?:^|\n)oid sha256:[0-9a-f]{64}(?:\r?\n|$)/.test(text) &&
        /(?:^|\n)size \d+(?:\r?\n|$)/.test(text);
    }

    async function fetchBytesChecked(owner, repo, ref, path, signal, bytesOrPromise) {
      var bytes = await bytesOrPromise;
      if (!isLfsPointer(bytes)) return bytes;
      var headers = {};
      if (token) headers.Authorization = 'Bearer ' + token;
      var url = util.mediaUrl(owner, repo, ref, path);
      var res;
      try {
        res = await doFetch(url, headers, signal, false);
      } catch (err) {
        if (isAbort(err)) throw err;
        throw makeError('LFS', 'Git LFS media fetch failed', { retryable: true });
      }
      if (!res.ok) {
        throw makeError('LFS', 'Git LFS media fetch failed (HTTP ' + res.status + ')', {
          status: res.status,
          retryable: res.status >= 500 || res.status === 429
        });
      }
      try {
        return new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        if (isAbort(err)) throw abortError();
        throw makeError('LFS', 'Git LFS media response was interrupted', { retryable: true });
      }
    }

    async function fetchViaContentsRaw(owner, repo, ref, path, signal) {
      var url = API + '/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) +
        '/contents/' + util.encodePath(path) + '?ref=' + encodeURIComponent(ref);
      var res = await doFetch(url, apiHeaders('application/vnd.github.raw+json'), signal, true);
      if (!res.ok) await throwApiError(res);
      try {
        return new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        if (isAbort(err)) throw abortError();
        throw makeError('NETWORK', 'Could not read the file response', { retryable: true });
      }
    }

    async function fetchFile(params) {
      params = params || {};
      var owner = params.owner;
      var repo = params.repo;
      var ref = params.ref;
      var path = params.path;
      var signal = params.signal;
      var canFallback = !!token || String(ref).indexOf('/') !== -1;
      var rawHeaders = {};
      if (token) rawHeaders.Authorization = 'Bearer ' + token;

      var res;
      try {
        res = await doFetch(util.rawUrl(owner, repo, ref, path), rawHeaders, signal, false);
      } catch (err) {
        if (isAbort(err)) throw err;
        throw makeError('NETWORK', err.message || 'Network error while fetching ' + path, { retryable: true, path: path });
      }

      if (res.ok) {
        var bytes;
        try {
          bytes = new Uint8Array(await res.arrayBuffer());
        } catch (err) {
          if (isAbort(err)) throw abortError();
          throw makeError('NETWORK', 'File download was interrupted', { retryable: true, path: path });
        }
        return fetchBytesChecked(owner, repo, ref, path, signal, bytes);
      }

      if ((res.status === 401 || res.status === 403 || res.status === 404) && canFallback) {
        try {
          var fallbackBytes = await fetchViaContentsRaw(owner, repo, ref, path, signal);
          return await fetchBytesChecked(owner, repo, ref, path, signal, fallbackBytes);
        } catch (err) {
          if (err.code === 'NOT_FOUND') throw makeError('NOT_FOUND', 'File not found: ' + path, { status: 404, path: path });
          throw err;
        }
      }
      if (res.status === 404) throw makeError('NOT_FOUND', 'File not found: ' + path, { status: 404, path: path });
      if (res.status === 401 || res.status === 403) {
        throw makeError('FORBIDDEN', 'Access to file denied (HTTP ' + res.status + ')', { status: res.status, path: path });
      }
      throw makeError('NETWORK', 'File request failed (HTTP ' + res.status + ')', {
        status: res.status,
        path: path,
        retryable: res.status >= 500 || res.status === 429 || res.status === 408
      });
    }

    async function verifyToken(candidate, opts) {
      opts = opts || {};
      var value = String(candidate || '').trim();
      if (!value) throw makeError('BAD_TOKEN', 'Empty token', { status: 401 });
      var headers = {
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': API_VERSION,
        'Authorization': 'Bearer ' + value
      };
      var res = await doFetch(API + '/user', headers, opts.signal, false);
      if (!res.ok) await throwApiError(res);
      var data = await parseJson(res);
      return { login: (data && data.login) || '', rate: readRateHeaders(res) };
    }

    return {
      setToken: setToken,
      getToken: getToken,
      getRate: getRate,
      setRate: setRate,
      clearRate: clearRate,
      fetchRepoInfo: fetchRepoInfo,
      resolveTarget: resolveTarget,
      fetchFile: fetchFile,
      verifyToken: verifyToken,
      isLfsPointer: isLfsPointer,
      _internal: {
        readRateHeaders: readRateHeaders,
        entriesFromTree: entriesFromTree,
        treeHasPath: treeHasPath,
        normalizeRepo: normalizeRepo
      }
    };
  }

  return {
    createClient: createClient,
    makeError: makeError,
    normalizeRepo: normalizeRepo,
    API: API
  };
});
