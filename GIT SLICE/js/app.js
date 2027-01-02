/* GitSlice app controller — UI, tree picker, download engine, token dialog. */
(function () {
  'use strict';

  var root = window;
  var doc = document;
  var i18n = root.GS.i18n;
  var util = root.GS.util;
  var naming = root.GS.naming;
  var github = root.GS.github;

  var FLAT_CAP = 300;
  var CONCURRENCY = 8;
  var WARN_BYTES = 150 * 1024 * 1024;
  var CONFIRM_BYTES = 300 * 1024 * 1024;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var STORE_THEME = 'gitslice.theme';
  var STORE_LANG = 'gitslice.lang';
  var STORE_TOKEN = 'gitslice.token';
  var STORE_ROOT = 'gitslice.root';

  var state = {
    lang: 'ms',
    token: '',
    tokenHint: '',
    tokenBusy: false,
    tokenSeq: 0,
    tokenStatus: { key: 'token_status_none', vars: null, cls: '' },
    rate: null,
    rateAuth: false,
    target: null,
    parsed: null,
    suggestedBase: '',
    filenameBase: '',
    presetName: null,
    entries: [],
    blobByRel: Object.create(null),
    activeEntries: [],
    activeFiles: [],
    excludedCount: 0,
    tree: [],
    dirs: [],
    dirFiles: Object.create(null),
    selected: new Set(),
    collapsed: new Set(),
    query: '',
    flatMode: false,
    flatTotal: 0,
    flatMatches: [],
    view: 'empty',
    alert: null,
    lastAttempt: null,
    loadingStage: null,
    loadingAbort: null,
    loadSeq: 0,
    busy: false,
    downloadAbort: null,
    dlSeq: 0,
    progress: null,
    result: null,
    pending: null,
    lastZip: null
  };

  var els = {};

  function $(id) { return doc.getElementById(id); }

  function cacheEls() {
    [
      'theme-color', 'theme-btn', 'token-btn', 'url-form', 'url-input', 'paste-btn', 'sample-btn',
      'alat', 'tool-empty', 'alert', 'loading', 'loading-title', 'loading-cancel-btn', 'app',
      'repo-avatar', 'repo-eyebrow', 'repo-badge-archived', 'repo-fullname', 'repo-link', 'repo-desc',
      'repo-open', 'stat-stars', 'stat-branch', 'stat-lang', 'stat-license', 'target-ref', 'target-sep',
      'target-path', 'target-note', 'file-search', 'exclude-input', 'select-all-btn', 'clear-btn',
      'expand-btn', 'expand-btn-label', 'copy-link-btn', 'filter-note', 'tree', 'tree-empty',
      'tree-empty-title', 'tree-empty-text', 'filename-input', 'root-toggle', 'sel-summary', 'sel-warn',
      'download-btn', 'progress', 'progress-label', 'progress-pct', 'progress-bar-wrap', 'progress-bar',
      'progress-current', 'progress-speed', 'cancel-btn', 'result', 'rate-line', 'token-dialog',
      'token-close-btn', 'token-input', 'token-vis-btn', 'token-status', 'token-save-btn',
      'token-clear-btn', 'toast'
    ].forEach(function (id) {
      els[toCamel(id)] = $(id);
    });
  }

  function toCamel(id) {
    return id.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
  }

  /* ---------- Small helpers ---------- */

  function storageGet(key) {
    try { return root.localStorage.getItem(key); } catch (e) { return null; }
  }

  function storageSet(key, value) {
    try { root.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function storageRemove(key) {
    try { root.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function makeIcon(id, cls) {
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', cls || 'ico');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = doc.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  function appendText(parent, tag, cls, text) {
    var el = doc.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function reducedMotion() {
    return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function scrollToTool() {
    if (!els.alat || typeof els.alat.scrollIntoView !== 'function') return;
    try {
      els.alat.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    } catch (e) {
      els.alat.scrollIntoView();
    }
  }

  function abortError() {
    try { return new DOMException('The operation was aborted.', 'AbortError'); }
    catch (e) {
      var err = new Error('The operation was aborted.');
      err.name = 'AbortError';
      return err;
    }
  }

  function isAbort(err) {
    return !!err && (err.name === 'AbortError' || err.code === 20);
  }

  function nextFrame() {
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        resolve();
      }
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(function () { root.setTimeout(finish, 0); });
      }
      root.setTimeout(finish, 140);
    });
  }

  function abortableSleep(ms, signal) {
    return new Promise(function (resolve, reject) {
      if (signal && signal.aborted) { reject(abortError()); return; }
      var timer = root.setTimeout(function () {
        if (signal) signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      function onAbort() {
        root.clearTimeout(timer);
        reject(abortError());
      }
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
    });
  }

  /* ---------- Theme ---------- */

  function currentTheme() {
    return doc.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    doc.documentElement.setAttribute('data-theme', next);
    if (els.themeColor) els.themeColor.setAttribute('content', next === 'dark' ? '#000000' : '#ffffff');
    if (persist) storageSet(STORE_THEME, next);
  }

  function toggleTheme() {
    setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  }

  function onSystemThemeChange(e) {
    var saved = storageGet(STORE_THEME);
    if (saved !== 'light' && saved !== 'dark' && e && e.matches !== undefined) {
      setTheme(e.matches ? 'dark' : 'light', false);
    }
  }

  /* ---------- Language ---------- */

  function syncLangButtons() {
    doc.querySelectorAll('.seg button[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === state.lang ? 'true' : 'false');
    });
  }

  function refreshDynamicText() {
    syncLangButtons();
    if (state.loadingStage) els.loadingTitle.textContent = i18n.t(state.loadingStage);
    renderAlert();
    updateExpandButtonLabel();
    renderTokenTexts();
    renderRateLine();
    if (state.target) {
      renderRepoCard();
      renderTargetBar();
      renderTree();
      updateFilterNote();
      updateSelectionUI();
    }
    if (state.progress) renderProgress();
    renderResult();
  }

  /* ---------- Alert ---------- */

  function clearAlert() {
    state.alert = null;
    els.alert.hidden = true;
    els.alert.className = 'alert';
    els.alert.textContent = '';
  }

  function renderAlert() {
    var cfg = state.alert;
    if (!cfg) {
      els.alert.hidden = true;
      els.alert.textContent = '';
      return;
    }
    var box = els.alert;
    box.textContent = '';
    box.className = 'alert' + (cfg.type === 'info' ? ' is-info' : cfg.type === 'warn' ? ' is-warn' : '');
    box.hidden = false;

    var iconWrap = doc.createElement('span');
    iconWrap.className = 'alert-icon';
    iconWrap.appendChild(makeIcon(cfg.type === 'info' ? 'i-info' : 'i-alert'));
    box.appendChild(iconWrap);

    var body = doc.createElement('div');
    body.className = 'alert-body';
    appendText(body, 'div', 'alert-title', i18n.t(cfg.titleKey || 'err_title'));
    if (cfg.msgKey) {
      appendText(body, 'div', 'alert-msg', i18n.t(cfg.msgKey, cfg.vars));
    }

    if (cfg.actions && cfg.actions.length) {
      var row = doc.createElement('div');
      row.className = 'alert-actions';
      cfg.actions.forEach(function (a) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm ' + (a.primary ? 'btn-primary' : 'btn-secondary');
        btn.setAttribute('data-action', a.action);
        btn.appendChild(makeIcon(a.icon));
        appendText(btn, 'span', '', i18n.t(a.labelKey));
        row.appendChild(btn);
      });
      body.appendChild(row);
    }
    box.appendChild(body);
  }

  function parseErrorKey(code) {
    if (code === 'EMPTY') return 'err_empty_input';
    if (code === 'INVALID_HOST') return 'err_invalid_host';
    if (code === 'UNSUPPORTED') return 'err_unsupported_url';
    return 'err_invalid_url';
  }

  function errorToAlert(err) {
    var code = (err && err.code) || 'UNKNOWN';
    var usingToken = !!(err && err.authenticated !== undefined ? err.authenticated : state.token);
    var msgKey = 'err_generic';
    var vars = null;
    var addToken = false;
    var retry = true;

    if (code === 'REPO_NOT_FOUND') {
      msgKey = 'err_repo_not_found';
      addToken = true;
    } else if (code === 'NOT_FOUND' || code === 'UNPROCESSABLE') {
      msgKey = 'err_not_found';
    } else if (code === 'EMPTY_REPO') {
      msgKey = 'err_empty_repo';
      retry = false;
    } else if (code === 'RATE_LIMIT') {
      msgKey = usingToken ? 'err_rate_limit_token' : 'err_rate_limit';
      vars = { time: util.formatTime(err && err.reset, state.lang) };
      addToken = !usingToken;
    } else if (code === 'BAD_TOKEN') {
      msgKey = 'err_bad_token';
      addToken = true;
    } else if (code === 'FORBIDDEN') {
      msgKey = 'err_forbidden';
      addToken = true;
    } else if (code === 'NETWORK') {
      msgKey = 'err_network';
    } else if (code === 'TOO_BIG') {
      msgKey = 'err_too_big';
      retry = false;
    }

    var actions = [];
    if (addToken) actions.push({ labelKey: 'add_token', action: 'token', icon: 'i-key', primary: true });
    if (retry) actions.push({ labelKey: 'retry', action: 'retry', icon: 'i-refresh', primary: !addToken });
    return { type: 'error', titleKey: 'err_title', msgKey: msgKey, vars: vars, actions: actions };
  }

  /* ---------- View + loading ---------- */

  function setView(view) {
    state.view = view;
    els.toolEmpty.hidden = view !== 'empty';
    els.loading.hidden = view !== 'loading';
    els.app.hidden = view !== 'app';
  }

  function setLoadingStage(stage) {
    state.loadingStage = stage === 'tree' ? 'loading_tree' : 'loading_repo';
    els.loadingTitle.textContent = i18n.t(state.loadingStage);
  }

  function cancelLoading() {
    if (!state.loadingAbort) return;
    els.loadingCancelBtn.disabled = true;
    try { state.loadingAbort.abort(); } catch (e) { /* ignore */ }
  }

  function clearShareParamsFromAddress() {
    if (!root.history || typeof root.history.replaceState !== 'function') return;
    if (!/[?&](url|name|root)=/.test(root.location.search)) return;
    try {
      var base = root.location.href.split('#')[0].split('?')[0];
      root.history.replaceState(null, '', base + root.location.hash);
    } catch (e) { /* ignore */ }
  }

  async function loadUrl(raw, opts) {
    opts = opts || {};
    var seq = ++state.loadSeq;
    if (state.loadingAbort) {
      try { state.loadingAbort.abort(); } catch (e) { /* ignore */ }
    }
    cancelDownloadSilently();
    clearAlert();
    clearCurrentTarget();
    if (!opts.fromShare) clearShareParamsFromAddress();
    state.presetName = (opts.presetName != null && String(opts.presetName).trim()) ? String(opts.presetName) : null;
    // Share links force the checkbox from their own param; normal loads follow the saved preference.
    var rootChecked = opts.root !== undefined ? !!opts.root : (storageGet(STORE_ROOT) !== '0');
    els.rootToggle.checked = rootChecked;
    state.rootWrap = rootChecked;

    var parsed = util.parseGithubUrl(raw);
    if (!parsed.ok) {
      state.loadingAbort = null;
      state.loadingStage = null;
      state.alert = { type: 'error', titleKey: 'err_title', msgKey: parseErrorKey(parsed.error) };
      renderAlert();
      setView('empty');
      if (opts.focusInput) { try { els.urlInput.focus(); } catch (e) { /* ignore */ } }
      if (opts.scroll !== false) scrollToTool();
      return false;
    }

    setView('loading');
    els.loadingCancelBtn.disabled = false;
    setLoadingStage('repo');
    var controller = new AbortController();
    state.loadingAbort = controller;
    if (opts.scroll !== false) scrollToTool();

    var attempt = { raw: raw, opts: { presetName: state.presetName, root: opts.root } };

    try {
      var result = await state.client.resolveTarget(parsed, {
        signal: controller.signal,
        onStage: function (stage) {
          if (seq !== state.loadSeq) return;
          setLoadingStage(stage);
        }
      });
      if (seq !== state.loadSeq) return false;
      state.loadingAbort = null;
      state.loadingStage = null;
      state.lastAttempt = null;
      applyTarget(parsed, result, { presetName: state.presetName });
      return true;
    } catch (err) {
      if (seq !== state.loadSeq) return false;
      state.loadingAbort = null;
      state.loadingStage = null;
      els.loadingCancelBtn.disabled = false;
      setView('empty');
      if (isAbort(err) || (controller.signal && controller.signal.aborted)) return false;
      state.lastAttempt = attempt;
      state.alert = errorToAlert(err);
      renderAlert();
      if (opts.scroll !== false) scrollToTool();
      return false;
    }
  }

  /* ---------- Target lifecycle ---------- */

  function clearCurrentTarget() {
    state.target = null;
    state.parsed = null;
    state.suggestedBase = '';
    state.filenameBase = '';
    state.presetName = null;
    state.lastAttempt = null;
    state.entries = [];
    state.blobByRel = Object.create(null);
    state.activeEntries = [];
    state.activeFiles = [];
    state.excludedCount = 0;
    state.tree = [];
    state.dirs = [];
    state.dirFiles = Object.create(null);
    state.selected = new Set();
    state.collapsed = new Set();
    state.query = '';
    state.flatMode = false;
    state.flatTotal = 0;
    state.flatMatches = [];
    state.progress = null;
    state.result = null;
    state.pending = null;
    state.lastZip = null;

    els.tree.textContent = '';
    els.tree.hidden = false;
    els.treeEmpty.hidden = true;
    els.treeEmptyTitle.textContent = '';
    els.treeEmptyText.textContent = '';
    els.filterNote.hidden = true;
    els.filterNote.textContent = '';
    els.fileSearch.value = '';
    els.excludeInput.value = '';
    els.filenameInput.value = '';
    els.selSummary.textContent = '—';
    els.selWarn.hidden = true;
    els.downloadBtn.disabled = true;
    els.expandBtn.disabled = true;
    els.copyLinkBtn.disabled = true;
    els.progress.hidden = true;
    els.progressBar.style.width = '0%';
    els.result.hidden = true;
    els.result.className = 'result-panel';
    els.result.textContent = '';
  }

  function applyTarget(parsed, result, opts) {
    opts = opts || {};
    state.parsed = parsed;
    state.target = result;
    state.entries = result.entries.slice();
    state.blobByRel = Object.create(null);
    state.entries.forEach(function (e) {
      if (e.type === 'blob') state.blobByRel[e.rel] = e;
    });

    els.fileSearch.value = '';
    els.excludeInput.value = '';
    state.query = '';
    state.flatMode = false;
    state.flatTotal = 0;
    state.flatMatches = [];

    var suggested = naming.suggestBase(parsed, {
      ref: result.ref,
      path: result.path,
      isFile: result.isFile,
      defaultBranch: result.info && result.info.defaultBranch
    });
    suggested = String(suggested).replace(/(?:\.zip)+$/i, '') || 'muat-turun';
    state.suggestedBase = suggested;
    var base = opts.presetName ? cleanBaseName(opts.presetName, state.suggestedBase) : state.suggestedBase;
    state.filenameBase = base;
    els.filenameInput.value = base;

    state.selected = new Set(state.entries.filter(function (e) { return e.type === 'blob'; }).map(function (e) { return e.rel; }));
    recomputeActive();
    state.collapsed = state.activeFiles.length > 40 ? new Set(state.dirs) : new Set();

    state.progress = null;
    state.result = null;
    state.pending = null;
    state.lastZip = null;
    els.progress.hidden = true;
    els.result.hidden = true;
    els.result.textContent = '';
    els.copyLinkBtn.disabled = false;

    clearAlert();
    renderRepoCard();
    renderTargetBar();
    renderTree();
    updateFilterNote();
    updateSelectionUI();
    updateExpandButtonLabel();
    setView('app');
  }

  function renderRepoCard() {
    var t = state.target;
    if (!t) return;
    var info = t.info || {};
    var avatar = info.avatar || 'assets/favicon.svg';
    els.repoAvatar.onerror = function () {
      this.onerror = null;
      this.src = 'assets/favicon.svg';
    };
    els.repoAvatar.src = avatar;
    els.repoAvatar.alt = '';

    els.repoEyebrow.textContent = info.private ? i18n.t('repo_private') : i18n.t('repo_public');
    els.repoBadgeArchived.hidden = !info.archived;

    var fullName = info.fullName || ((t.owner || '') + '/' + (t.repo || ''));
    var htmlUrl = info.htmlUrl || ('https://github.com/' + (t.owner || '') + '/' + (t.repo || ''));
    els.repoLink.textContent = fullName;
    els.repoLink.href = htmlUrl;
    els.repoOpen.href = htmlUrl;
    els.repoDesc.textContent = info.description || i18n.t('repo_no_desc');

    els.statStars.textContent = util.formatNumber(info.stars || 0, state.lang);
    els.statBranch.textContent = t.ref || info.defaultBranch || '—';
    els.statBranch.title = t.ref || info.defaultBranch || '';
    els.statLang.textContent = info.language || '—';
    els.statLicense.textContent = info.license || '—';
    els.statLicense.title = info.license || '';
  }

  function renderTargetBar() {
    var t = state.target;
    if (!t) return;
    els.targetRef.textContent = t.ref || '—';
    els.targetRef.title = t.ref || '';
    if (t.path) {
      els.targetSep.hidden = false;
      els.targetPath.textContent = t.path;
      els.targetPath.title = t.path;
      els.targetNote.textContent = i18n.t(t.isFile ? 'target_note_file' : 'target_note_dir');
    } else {
      els.targetSep.hidden = true;
      els.targetPath.textContent = i18n.t('target_root');
      els.targetPath.title = '';
      els.targetNote.textContent = i18n.t('target_note_root');
    }
  }

  /* ---------- Active entries, filters and tree ---------- */

  function recomputeActive() {
    var compiled = util.compileExcludes(els.excludeInput.value);
    var active = [];
    var excluded = 0;
    state.entries.forEach(function (entry) {
      var hit = util.isExcluded(entry.rel, compiled.regexes);
      if (entry.type === 'blob') {
        if (hit) excluded += 1;
        else active.push(entry);
      } else if (!hit) {
        active.push(entry);
      }
    });
    state.excludedCount = excluded;
    state.activeEntries = active;
    state.activeFiles = active.filter(function (e) { return e.type === 'blob'; });
    state.tree = util.buildFileTree(active);
    state.dirs = util.collectDirRels(state.tree);
    state.dirFiles = Object.create(null);
    indexDirFiles(state.tree, state.dirFiles);
  }

  function indexDirFiles(nodes, map) {
    var files = [];
    nodes.forEach(function (node) {
      if (node.type === 'dir') {
        var sub = indexDirFiles(node.children, map);
        map[node.rel] = sub;
        files = files.concat(sub);
      } else if (node.type === 'file') {
        files.push(node.rel);
      }
    });
    return files;
  }

  function hasCollapsedAncestor(rel) {
    var idx = rel.lastIndexOf('/');
    while (idx > 0) {
      var anc = rel.slice(0, idx);
      if (state.collapsed.has(anc)) return true;
      idx = anc.lastIndexOf('/');
    }
    return false;
  }

  function fileIconId(name) {
    var cat = util.fileCategory(name);
    if (cat === 'code') return 'i-file-code';
    if (cat === 'config') return 'i-file-config';
    if (cat === 'image') return 'i-file-image';
    if (cat === 'archive') return 'i-file-archive';
    if (cat === 'media') return 'i-file-media';
    if (cat === 'font') return 'i-file-font';
    if (cat === 'doc') return 'i-file-text';
    return 'i-file';
  }

  function makeFileRow(entry, depth, flat) {
    var isCommit = entry.type === 'commit';
    var row = doc.createElement('div');
    row.className = 'tree-row ' + (isCommit ? 'is-commit' : 'is-file') + (flat ? ' flat' : '');
    row.setAttribute('data-rel', entry.rel);
    row.setAttribute('data-kind', isCommit ? 'commit' : 'file');
    row.style.setProperty('--d', String(depth));
    if (!flat && hasCollapsedAncestor(entry.rel)) row.hidden = true;

    var col = doc.createElement('div');
    col.className = 'col-name';
    var spacer = doc.createElement('span');
    spacer.className = 'twisty-spacer';
    col.appendChild(spacer);

    var cb = doc.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'cb';
    cb.setAttribute('data-act', isCommit ? 'commit' : 'file');
    if (isCommit) {
      cb.disabled = true;
      cb.title = i18n.t('submodule_title');
    } else {
      cb.checked = state.selected.has(entry.rel);
    }
    cb.setAttribute('aria-label', i18n.t('aria_file_check', { name: entry.rel }));
    col.appendChild(cb);

    var ico = doc.createElement('span');
    ico.className = 'node-ico';
    ico.appendChild(makeIcon(isCommit ? 'i-branch' : fileIconId(entry.rel)));
    col.appendChild(ico);

    var label = doc.createElement('span');
    label.className = 'node-label';
    var parts = String(entry.rel).split('/');
    var baseName = parts.pop();
    var nameEl = appendText(label, 'span', 'node-name', baseName);
    nameEl.title = entry.rel;
    if (flat && parts.length) {
      appendText(label, 'span', 'node-path', parts.join('/'));
    }
    col.appendChild(label);

    if (isCommit) {
      var badge = appendText(col, 'span', 'badge badge-sub', i18n.t('submodule_badge'));
      badge.title = i18n.t('submodule_title');
    }
    row.appendChild(col);

    var size = doc.createElement('span');
    size.className = 'col-size';
    if (isCommit) size.textContent = i18n.t('size_submodule');
    else size.textContent = util.formatBytes(Number(entry.size) || 0);
    row.appendChild(size);
    row.title = entry.rel;
    return row;
  }

  function makeDirRow(node, depth) {
    var expanded = !state.collapsed.has(node.rel);
    var row = doc.createElement('div');
    row.className = 'tree-row is-dir';
    row.setAttribute('data-rel', node.rel);
    row.setAttribute('data-kind', 'dir');
    row.style.setProperty('--d', String(depth));
    if (hasCollapsedAncestor(node.rel)) row.hidden = true;

    var col = doc.createElement('div');
    col.className = 'col-name';

    var twisty = doc.createElement('button');
    twisty.type = 'button';
    twisty.className = 'twisty';
    twisty.setAttribute('data-act', 'toggle-dir');
    twisty.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    twisty.setAttribute('aria-label', i18n.t(expanded ? 'aria_collapse' : 'aria_expand', { name: node.name }));
    twisty.appendChild(makeIcon('i-chevron'));
    col.appendChild(twisty);

    var cb = doc.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'cb';
    cb.setAttribute('data-act', 'dir');
    cb.setAttribute('aria-label', i18n.t('aria_dir_check', { name: node.rel }));
    col.appendChild(cb);

    var ico = doc.createElement('span');
    ico.className = 'node-ico';
    ico.appendChild(makeIcon(expanded ? 'i-folder-open' : 'i-folder'));
    col.appendChild(ico);

    var label = doc.createElement('span');
    label.className = 'node-label';
    var nameEl = appendText(label, 'span', 'node-name', node.name);
    nameEl.title = node.rel;
    col.appendChild(label);
    row.appendChild(col);
    row.title = node.rel;

    var size = doc.createElement('span');
    size.className = 'col-size';
    size.appendChild(doc.createTextNode(util.formatBytes(node.dirSize || 0)));
    appendText(size, 'span', 'sz-note', i18n.t(node.fileCount === 1 ? 'dir_meta_one' : 'dir_meta', { n: util.formatNumber(node.fileCount || 0, state.lang) }));
    row.appendChild(size);
    return row;
  }

  function appendTreeNodes(nodes, depth, frag) {
    nodes.forEach(function (node) {
      if (node.type === 'dir') {
        frag.appendChild(makeDirRow(node, depth));
        appendTreeNodes(node.children, depth + 1, frag);
      } else {
        frag.appendChild(makeFileRow(node, depth, false));
      }
    });
  }

  function showTreeEmpty(titleKey, textKey) {
    els.tree.textContent = '';
    els.tree.hidden = true;
    els.treeEmpty.hidden = false;
    els.treeEmptyTitle.textContent = i18n.t(titleKey);
    els.treeEmptyText.textContent = i18n.t(textKey);
  }

  function renderTree() {
    var query = state.query.trim().toLowerCase();
    var flatMode = query.length > 0;
    state.flatMode = flatMode;
    state.flatMatches = [];
    state.flatTotal = 0;
    els.tree.textContent = '';

    if (!state.activeEntries.length) {
      showTreeEmpty('no_files_title', 'no_files_text');
      return;
    }

    var frag = doc.createDocumentFragment();
    if (flatMode) {
      var matches = state.activeEntries.filter(function (e) {
        return e.rel.toLowerCase().indexOf(query) !== -1;
      });
      state.flatMatches = matches;
      state.flatTotal = matches.length;
      if (!matches.length) {
        showTreeEmpty('no_matches_title', 'no_matches_text');
        return;
      }
      matches.slice(0, FLAT_CAP).forEach(function (entry) {
        frag.appendChild(makeFileRow(entry, 0, true));
      });
    } else {
      appendTreeNodes(state.tree, 0, frag);
    }

    els.tree.appendChild(frag);
    els.tree.hidden = false;
    els.treeEmpty.hidden = true;
    els.treeEmptyTitle.textContent = '';
    els.treeEmptyText.textContent = '';
  }

  function updateDirRowControls(row) {
    var rel = row.getAttribute('data-rel') || '';
    var expanded = !state.collapsed.has(rel);
    var name = rel.split('/').pop();
    var twisty = row.querySelector('.twisty');
    if (twisty) {
      twisty.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      twisty.setAttribute('aria-label', i18n.t(expanded ? 'aria_collapse' : 'aria_expand', { name: name }));
      var chevron = twisty.querySelector('use');
      if (chevron) chevron.setAttribute('href', '#i-chevron');
    }
    var folderUse = row.querySelector('.node-ico use');
    if (folderUse) folderUse.setAttribute('href', expanded ? '#i-folder-open' : '#i-folder');
  }

  function updateTreeVisibility() {
    if (state.flatMode) return;
    var rows = els.tree.querySelectorAll('.tree-row');
    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      var rel = row.getAttribute('data-rel') || '';
      row.hidden = hasCollapsedAncestor(rel);
      if (row.getAttribute('data-kind') === 'dir') updateDirRowControls(row);
    }
  }

  function toggleDir(rel) {
    if (!rel) return;
    if (state.collapsed.has(rel)) state.collapsed.delete(rel);
    else state.collapsed.add(rel);
    updateTreeVisibility();
    updateExpandButtonLabel();
  }

  function updateExpandButtonLabel() {
    if (!els.expandBtn) return;
    var hasDirs = state.dirs.length > 0;
    var queryActive = state.query.trim().length > 0;
    els.expandBtn.disabled = !hasDirs || queryActive;
    var anyCollapsed = state.dirs.some(function (d) { return state.collapsed.has(d); });
    els.expandBtnLabel.textContent = i18n.t(anyCollapsed ? 'expand_all' : 'collapse_all');
  }

  function expandCollapseAll() {
    if (!state.dirs.length || state.query.trim()) return;
    var anyCollapsed = state.dirs.some(function (d) { return state.collapsed.has(d); });
    if (anyCollapsed) state.collapsed.clear();
    else state.dirs.forEach(function (d) { state.collapsed.add(d); });
    updateTreeVisibility();
    updateExpandButtonLabel();
  }

  function updateFilterNote() {
    var parts = [];
    if (state.excludedCount > 0) {
      parts.push(i18n.t(state.excludedCount === 1 ? 'filter_note_excluded_one' : 'filter_note_excluded', { n: util.formatNumber(state.excludedCount, state.lang) }));
    }
    if (state.flatTotal > FLAT_CAP) {
      parts.push(i18n.t('filter_note_trimmed', {
        shown: util.formatNumber(FLAT_CAP, state.lang),
        total: util.formatNumber(state.flatTotal, state.lang)
      }));
    }
    if (parts.length) {
      els.filterNote.hidden = false;
      els.filterNote.textContent = parts.join(' · ');
    } else {
      els.filterNote.hidden = true;
      els.filterNote.textContent = '';
    }
  }

  function updateSelectionUI() {
    var selectedCount = 0;
    var totalBytes = 0;
    state.activeFiles.forEach(function (e) {
      if (state.selected.has(e.rel)) {
        selectedCount += 1;
        totalBytes += Number(e.size) || 0;
      }
    });
    state.selectedCount = selectedCount;
    state.selectedBytes = totalBytes;

    if (selectedCount === 0) {
      els.selSummary.textContent = i18n.t('sel_summary_none');
    } else {
      els.selSummary.textContent = i18n.t(state.activeFiles.length === 1 ? 'sel_summary_one' : 'sel_summary', {
        selected: util.formatNumber(selectedCount, state.lang),
        total: util.formatNumber(state.activeFiles.length, state.lang),
        size: util.formatBytes(totalBytes)
      });
    }
    els.selWarn.hidden = !(totalBytes > WARN_BYTES);
    els.downloadBtn.disabled = state.busy || selectedCount === 0;

    var rows = els.tree.querySelectorAll('.tree-row');
    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      var kind = row.getAttribute('data-kind');
      var rel = row.getAttribute('data-rel') || '';
      if (kind === 'file') {
        var fileCb = row.querySelector('input.cb');
        if (fileCb) fileCb.checked = state.selected.has(rel);
      } else if (kind === 'dir') {
        var dirCb = row.querySelector('input.cb');
        if (!dirCb) continue;
        var list = state.dirFiles[rel] || [];
        var sel = 0;
        for (var j = 0; j < list.length; j += 1) {
          if (state.selected.has(list[j])) sel += 1;
        }
        dirCb.disabled = list.length === 0;
        dirCb.checked = list.length > 0 && sel === list.length;
        dirCb.indeterminate = sel > 0 && sel < list.length;
      }
    }
  }

  /* ---------- Filename + share link ---------- */

  function cleanBaseName(input, fallback) {
    var raw = String(input == null ? '' : input).trim();
    raw = raw.replace(/(?:\.zip)+$/i, '');
    var fb = fallback && String(fallback).trim() ? String(fallback) : 'muat-turun';
    return naming.sanitizeName(raw, { lowercase: false, max: 80, fallback: fb });
  }

  function commitFilenameInput() {
    if (!state.target) return;
    var base = cleanBaseName(els.filenameInput.value, state.suggestedBase || 'muat-turun');
    state.filenameBase = base;
    els.filenameInput.value = base;
  }

  function buildShareUrl() {
    if (!state.target) return '';
    var base = cleanBaseName(els.filenameInput.value, state.suggestedBase || 'muat-turun');
    var params = new URLSearchParams();
    params.set('url', util.githubUrl(state.target));
    params.set('name', base);
    if (!els.rootToggle.checked) params.set('root', '0');
    return root.location.href.split('#')[0].split('?')[0] + '?' + params.toString();
  }

  async function copyText(text) {
    if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
      try {
        await root.navigator.clipboard.writeText(text);
        return true;
      } catch (e) { /* try the legacy path */ }
    }
    try {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      var ok = doc.execCommand('copy');
      ta.remove();
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  async function copyShareLink() {
    if (!state.target) return;
    commitFilenameInput();
    var share = buildShareUrl();
    if (!share) return;
    var ok = await copyText(share);
    if (ok) {
      showToast(i18n.t('copied'));
      return;
    }
    try { root.history.replaceState(null, '', share); } catch (e) { /* ignore */ }
    showToast(i18n.t('copy_failed'));
  }

  /* ---------- Download engine ---------- */

  var STORE_EXT = Object.create(null);
  ('jpg jpeg png gif webp avif ico bmp tif tiff heic heif zip gz tgz bz2 xz 7z rar zst jar war apk dmg iso ' +
   'mp3 mp4 m4a m4v wav ogg oga opus flac aac webm mov avi mkv wmv woff woff2 ' +
   'docx xlsx pptx odt ods odp epub exe dll so dylib bin class pyc wasm pdf br').split(' ')
    .forEach(function (ext) { STORE_EXT[ext] = true; });

  function zipLevelFor(rel) {
    var base = String(rel || '').split('/').pop().toLowerCase();
    var idx = base.lastIndexOf('.');
    if (idx <= 0) return 6;
    return STORE_EXT[base.slice(idx + 1)] ? 0 : 6;
  }

  function getNow() {
    return (root.performance && typeof root.performance.now === 'function') ? root.performance.now() : Date.now();
  }

  function saveBlob(blob, filename) {
    var url = root.URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    doc.body.appendChild(a);
    a.click();
    root.setTimeout(function () {
      try { a.remove(); } catch (e) { /* ignore */ }
      try { root.URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
    }, 5000);
  }

  async function fetchFileWithRetry(params, signal) {
    var attempt = 0;
    while (true) {
      try {
        return await state.client.fetchFile(params);
      } catch (err) {
        if (isAbort(err) || (signal && signal.aborted)) throw abortError();
        var retryable = !!(err && (err.retryable || err.code === 'NETWORK' || err.code === 'LFS'));
        if (!retryable || attempt >= 2) throw err;
        await abortableSleep(attempt === 0 ? 400 : 1200, signal);
        attempt += 1;
      }
    }
  }

  function cancelDownloadSilently() {
    if (state.downloadAbort) {
      try { state.downloadAbort.abort(); } catch (e) { /* ignore */ }
    }
    state.downloadAbort = null;
    if (state.busy) {
      state.busy = false;
      state.dlSeq += 1;
    }
    state.progress = null;
    state.pending = null;
  }

  function cancelActiveDownload() {
    if (!state.downloadAbort) return;
    if (state.progress) {
      state.progress.canCancel = false;
      renderProgress();
    }
    try { state.downloadAbort.abort(); } catch (e) { /* ignore */ }
  }

  function startDownload() {
    if (state.busy || !state.target) return;
    commitFilenameInput();
    var base = state.filenameBase || state.suggestedBase || 'muat-turun';
    var rootWrap = !!els.rootToggle.checked;
    state.rootWrap = rootWrap;

    var items = [];
    var totalBytes = 0;
    state.activeFiles.forEach(function (entry) {
      if (state.selected.has(entry.rel)) {
        items.push(entry);
        totalBytes += Number(entry.size) || 0;
      }
    });
    if (!items.length) {
      updateSelectionUI();
      return;
    }
    if (totalBytes > CONFIRM_BYTES) {
      var ok = root.confirm(i18n.t('confirm_big', { size: util.formatBytes(totalBytes) }));
      if (!ok) return;
    }
    runDownload({
      entries: items,
      existingOk: [],
      base: base,
      rootWrap: rootWrap,
      owner: state.target.owner,
      repo: state.target.repo,
      ref: state.target.ref
    });
  }

  async function runDownload(ctx) {
    if (state.busy) return;
    var seq = ++state.dlSeq;
    state.busy = true;
    state.downloadAbort = new AbortController();
    var signal = state.downloadAbort.signal;
    state.result = null;
    state.lastZip = null;
    renderResult();
    updateSelectionUI();

    var entries = ctx.entries.slice();
    var total = entries.length;
    var started = getNow();
    var totalBytes = 0;
    entries.forEach(function (e) { totalBytes += Number(e.size) || 0; });
    var done = 0;
    var downloadedBytes = 0;
    var doneWeight = 0;
    var results = new Array(total);
    var nextIndex = 0;

    function paint(currentRel) {
      var elapsed = Math.max(0.001, (getNow() - started) / 1000);
      var pct = totalBytes > 0
        ? Math.min(100, (doneWeight / totalBytes) * 100)
        : (total > 0 ? (done / total) * 100 : 0);
      state.progress = {
        labelKey: total === 1 ? 'progress_fetch_one' : 'progress_fetch',
        labelVars: { done: String(done), total: String(total) },
        pct: pct,
        current: currentRel || '',
        speedBps: elapsed > 0.25 ? downloadedBytes / elapsed : 0,
        canCancel: true
      };
      renderProgress();
    }

    async function worker() {
      while (true) {
        if (signal.aborted) throw abortError();
        var index = nextIndex;
        nextIndex += 1;
        if (index >= total) return;
        var entry = entries[index];
        paint(entry.rel);
        try {
          var bytes = await fetchFileWithRetry({
            owner: ctx.owner,
            repo: ctx.repo,
            ref: ctx.ref,
            path: entry.path || entry.rel,
            signal: signal
          }, signal);
          results[index] = { entry: entry, bytes: bytes, ok: true };
          done += 1;
          doneWeight += Math.max(Number(entry.size) || 0, bytes.length);
          downloadedBytes += bytes.length;
        } catch (err) {
          if (isAbort(err) || signal.aborted) throw abortError();
          results[index] = { entry: entry, bytes: null, ok: false, error: err };
          done += 1;
          doneWeight += Number(entry.size) || 0;
        }
        paint(entry.rel);
      }
    }

    try {
      paint('');
      var workers = [];
      var poolSize = Math.min(CONCURRENCY, total);
      for (var w = 0; w < poolSize; w += 1) workers.push(worker());
      await Promise.all(workers);
      if (seq !== state.dlSeq) return;

      var newOk = results.filter(function (r) { return r && r.ok; });
      var failed = results.filter(function (r) { return r && !r.ok; });
      var okAll = ctx.existingOk.concat(newOk);

      if (failed.length) {
        state.busy = false;
        state.downloadAbort = null;
        state.pending = {
          owner: ctx.owner,
          repo: ctx.repo,
          ref: ctx.ref,
          base: ctx.base,
          rootWrap: ctx.rootWrap,
          existingOk: okAll,
          failedEntries: failed.map(function (r) { return r.entry; })
        };
        state.progress = null;
        els.progress.hidden = true;
        state.result = { kind: 'fail', failedCount: failed.length, okCount: okAll.length };
        updateSelectionUI();
        renderResult();
        return;
      }

      state.pending = null;
      await finishZip(okAll, ctx.base, ctx.rootWrap, seq);
    } catch (err) {
      if (seq !== state.dlSeq) return;
      state.busy = false;
      state.downloadAbort = null;
      state.pending = null;
      state.progress = null;
      els.progress.hidden = true;
      if (isAbort(err) || signal.aborted) {
        state.result = { kind: 'cancelled' };
      } else {
        state.result = { kind: 'error', msgKey: 'err_generic' };
      }
      updateSelectionUI();
      renderResult();
    }
  }

  function retryPendingFailed() {
    var p = state.pending;
    if (!p || state.busy || !p.failedEntries || !p.failedEntries.length) return;
    runDownload({
      entries: p.failedEntries.slice(),
      existingOk: p.existingOk,
      base: p.base,
      rootWrap: p.rootWrap,
      owner: p.owner,
      repo: p.repo,
      ref: p.ref
    });
  }

  async function continuePendingOk() {
    var p = state.pending;
    if (!p || state.busy || !p.existingOk || !p.existingOk.length) return;
    var seq = ++state.dlSeq;
    state.busy = true;
    state.downloadAbort = null;
    state.pending = null;
    state.result = null;
    state.lastZip = null;
    renderResult();
    updateSelectionUI();
    await finishZip(p.existingOk, p.base, p.rootWrap, seq);
  }

  async function finishZip(okResults, base, rootWrap, seq) {
    state.progress = {
      labelKey: okResults.length === 1 ? 'progress_zip_one' : 'progress_zip',
      labelVars: { n: String(okResults.length) },
      pct: 100,
      current: '',
      speedBps: 0,
      canCancel: false
    };
    renderProgress();
    await nextFrame();
    if (seq !== state.dlSeq) return;

    try {
      var fflate = root.fflate;
      if (!fflate || typeof fflate.zipSync !== 'function') throw new Error('fflate is not available');
      var input = {};
      var origBytes = 0;
      for (var i = 0; i < okResults.length; i += 1) {
        var r = okResults[i];
        if (!r || !r.bytes) continue;
        var rel = rootWrap ? (base + '/' + r.entry.rel) : r.entry.rel;
        input[rel] = [r.bytes, { level: zipLevelFor(r.entry.rel) }];
        origBytes += r.bytes.length;
      }
      var zipped = fflate.zipSync(input, { level: 6 });
      if (seq !== state.dlSeq) return;
      var blob = new Blob([zipped], { type: 'application/zip' });
      var zipName = base + '.zip';
      saveBlob(blob, zipName);
      state.lastZip = { blob: blob, name: zipName };
      state.result = {
        kind: 'ok',
        name: zipName,
        files: okResults.length,
        origBytes: origBytes,
        zipBytes: blob.size
      };
    } catch (err) {
      if (seq !== state.dlSeq) return;
      state.result = { kind: 'error', msgKey: 'err_zip' };
    }

    state.busy = false;
    state.downloadAbort = null;
    state.pending = null;
    state.progress = null;
    els.progress.hidden = true;
    updateSelectionUI();
    renderResult();
  }

  /* ---------- Progress + result panels ---------- */

  function renderProgress() {
    var p = state.progress;
    if (!p) {
      els.progress.hidden = true;
      return;
    }
    var pct = Math.max(0, Math.min(100, Math.round(Number(p.pct) || 0)));
    els.progress.hidden = false;
    els.progressLabel.textContent = i18n.t(p.labelKey, p.labelVars || null);
    els.progressPct.textContent = pct + '%';
    els.progressBar.style.width = pct + '%';
    els.progressBarWrap.setAttribute('aria-valuenow', String(pct));
    els.progressBarWrap.setAttribute('aria-valuetext', pct + '%');
    els.progressCurrent.textContent = p.current || '';
    els.progressCurrent.title = p.current || '';
    els.progressSpeed.textContent = p.speedBps > 0 ? (util.formatBytes(p.speedBps) + '/s') : '';
    els.cancelBtn.hidden = !p.canCancel;
    els.cancelBtn.disabled = !p.canCancel;
  }

  function addResultAction(row, label, action, icon, primary) {
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm ' + (primary ? 'btn-primary' : 'btn-secondary');
    btn.setAttribute('data-action', action);
    btn.appendChild(makeIcon(icon));
    appendText(btn, 'span', '', label);
    row.appendChild(btn);
  }

  function renderResult() {
    var r = state.result;
    var box = els.result;
    if (!r) {
      box.hidden = true;
      box.className = 'result-panel';
      box.textContent = '';
      return;
    }
    box.textContent = '';
    box.hidden = false;

    var cls = 'result-panel';
    var iconId = 'i-info';
    var title = '';
    var text = '';
    var actions = [];

    if (r.kind === 'ok') {
      cls += ' is-ok';
      iconId = 'i-check';
      title = i18n.t('result_ok_title', { name: r.name });
      text = i18n.t(r.files === 1 ? 'result_ok_text_one' : 'result_ok_text', {
        files: util.formatNumber(r.files, state.lang),
        orig: util.formatBytes(r.origBytes),
        zip: util.formatBytes(r.zipBytes)
      });
      actions.push({ label: i18n.t('again'), action: 'again', icon: 'i-refresh', primary: false });
    } else if (r.kind === 'fail') {
      cls += r.okCount > 0 ? ' is-warn' : ' is-error';
      iconId = 'i-alert';
      var failedText = util.formatNumber(r.failedCount, state.lang);
      var okText = util.formatNumber(r.okCount, state.lang);
      title = i18n.t(r.failedCount === 1 ? 'result_fail_title_one' : 'result_fail_title', { n: failedText });
      text = i18n.t(r.okCount === 1 ? 'result_fail_text_one' : 'result_fail_text', { ok: okText });
      actions.push({
        label: i18n.t('retry_failed', { n: failedText }),
        action: 'retry-failed',
        icon: 'i-refresh',
        primary: true
      });
      if (r.okCount > 0) {
        actions.push({
          label: i18n.t(r.okCount === 1 ? 'continue_ok_one' : 'continue_ok', { n: okText }),
          action: 'continue-ok',
          icon: 'i-download',
          primary: false
        });
      }
    } else if (r.kind === 'cancelled') {
      cls += ' is-info';
      iconId = 'i-info';
      title = i18n.t('result_cancel_title');
      text = i18n.t('result_cancel_text');
    } else {
      cls += ' is-error';
      iconId = 'i-alert';
      title = i18n.t('err_title');
      text = i18n.t(r.msgKey || 'err_generic');
    }

    box.className = cls;
    var iconWrap = doc.createElement('span');
    iconWrap.className = 'result-icon';
    iconWrap.appendChild(makeIcon(iconId));
    box.appendChild(iconWrap);

    var body = doc.createElement('div');
    body.className = 'result-body';
    appendText(body, 'div', 'result-title', title);
    appendText(body, 'div', 'result-text', text);
    if (actions.length) {
      var row = doc.createElement('div');
      row.className = 'result-actions';
      actions.forEach(function (a) {
        addResultAction(row, a.label, a.action, a.icon, a.primary);
      });
      body.appendChild(row);
    }
    box.appendChild(body);
  }

  /* ---------- Rate limit line + toast ---------- */

  var toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    if (toastTimer) root.clearTimeout(toastTimer);
    toastTimer = root.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 3600);
  }

  function handleRate(rate, meta) {
    state.rate = rate || null;
    state.rateAuth = !!(meta && meta.authenticated);
    renderRateLine();
  }

  function renderRateLine() {
    var rate = state.rate;
    if (!rate) {
      els.rateLine.hidden = true;
      els.rateLine.className = 'rate-line mono';
      els.rateLine.textContent = '';
      return;
    }
    var remaining = Math.max(0, Number(rate.remaining) || 0);
    var limit = Number(rate.limit) || 60;
    var authed = !!state.rateAuth;
    var key;
    if (remaining <= 0) key = authed ? 'rate_out_auth' : 'rate_out_anon';
    else key = authed ? 'rate_auth' : 'rate_anon';
    var text = i18n.t(key, {
      remaining: util.formatNumber(remaining, state.lang),
      limit: util.formatNumber(limit, state.lang),
      time: util.formatTime(rate.reset, state.lang)
    });
    els.rateLine.hidden = false;
    els.rateLine.className = 'rate-line mono' +
      (remaining <= 0 ? ' is-out' : (remaining <= Math.max(1, Math.floor(limit * 0.1)) ? ' is-low' : ''));
    els.rateLine.textContent = '';
    var dot = doc.createElement('span');
    dot.className = 'rate-dot';
    dot.setAttribute('aria-hidden', 'true');
    els.rateLine.appendChild(dot);
    els.rateLine.appendChild(doc.createTextNode(text));
  }

  /* ---------- Token dialog ---------- */

  function tokenHint(token) {
    if (!token) return '';
    if (token.length <= 10) return '••••';
    return token.slice(0, 4) + '…' + token.slice(-4);
  }

  function syncTokenButton() {
    if (!state.client) return;
    var has = !!state.client.getToken();
    els.tokenBtn.classList.toggle('has-token', has);
    els.tokenClearBtn.disabled = state.tokenBusy || !has;
    els.tokenSaveBtn.disabled = state.tokenBusy;
  }

  function renderTokenStatus() {
    var s = state.tokenStatus || { key: 'token_status_none', vars: null, cls: '' };
    els.tokenStatus.textContent = i18n.t(s.key, s.vars || null);
    els.tokenStatus.className = 'token-status' + (s.cls ? ' ' + s.cls : '');
  }

  function setTokenStatus(key, vars, cls) {
    state.tokenStatus = { key: key, vars: vars || null, cls: cls || '' };
    renderTokenStatus();
  }

  function updateTokenVisLabel() {
    var pressed = els.tokenVisBtn.getAttribute('aria-pressed') === 'true';
    var label = i18n.t(pressed ? 'token_hide' : 'token_show');
    els.tokenVisBtn.setAttribute('aria-label', label);
    els.tokenVisBtn.setAttribute('title', label);
  }

  function renderTokenTexts() {
    var saved = !!(state.client && state.client.getToken());
    els.tokenInput.placeholder = i18n.t(saved ? 'token_placeholder_saved' : 'token_placeholder');
    updateTokenVisLabel();
    renderTokenStatus();
  }

  function resetTokenInputVisibility() {
    els.tokenInput.type = 'password';
    els.tokenVisBtn.setAttribute('aria-pressed', 'false');
    updateTokenVisLabel();
  }

  function resetTokenSession() {
    state.tokenSeq += 1;
    state.tokenBusy = false;
    syncTokenButton();
    resetTokenInputVisibility();
  }

  function openTokenDialog() {
    resetTokenSession();
    els.tokenInput.value = '';
    var token = state.client.getToken();
    if (token) state.tokenStatus = { key: 'token_status_saved', vars: { hint: tokenHint(token) }, cls: '' };
    else state.tokenStatus = { key: 'token_status_none', vars: null, cls: '' };
    renderTokenTexts();
    try {
      if (typeof els.tokenDialog.showModal === 'function') {
        if (!els.tokenDialog.open) els.tokenDialog.showModal();
      } else {
        els.tokenDialog.setAttribute('open', '');
      }
    } catch (e) {
      els.tokenDialog.setAttribute('open', '');
    }
    root.setTimeout(function () {
      try { if (els.tokenDialog.open) els.tokenInput.focus(); } catch (e) { /* ignore */ }
    }, 30);
  }

  function closeTokenDialog() {
    state.tokenSeq += 1;
    state.tokenBusy = false;
    resetTokenInputVisibility();
    if (typeof els.tokenDialog.close === 'function' && els.tokenDialog.open) els.tokenDialog.close();
    else els.tokenDialog.removeAttribute('open');
    syncTokenButton();
  }

  function toggleTokenVisibility() {
    var pressed = els.tokenVisBtn.getAttribute('aria-pressed') === 'true';
    var next = !pressed;
    els.tokenVisBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
    els.tokenInput.type = next ? 'text' : 'password';
    updateTokenVisLabel();
  }

  async function saveToken() {
    if (state.tokenBusy) return;
    var candidate = els.tokenInput.value.trim();
    if (!candidate) {
      setTokenStatus('token_empty', null, 'is-error');
      try { els.tokenInput.focus(); } catch (e) { /* ignore */ }
      return;
    }
    if (!/^[A-Za-z0-9_]+$/.test(candidate)) {
      setTokenStatus('token_bad_format', null, 'is-error');
      try { els.tokenInput.focus(); } catch (e) { /* ignore */ }
      return;
    }
    var seq = ++state.tokenSeq;
    state.tokenBusy = true;
    syncTokenButton();
    setTokenStatus('token_status_checking', null, '');
    try {
      var result = await state.client.verifyToken(candidate);
      if (seq !== state.tokenSeq) return;
      state.client.setToken(candidate);
      state.client.clearRate();
      state.rate = null;
      state.rateAuth = true;
      if (result && result.rate) state.client.setRate(result.rate);
      else renderRateLine();
      state.token = candidate;
      state.tokenHint = tokenHint(candidate);
      storageSet(STORE_TOKEN, candidate);
      els.tokenInput.value = '';
      resetTokenInputVisibility();
      state.tokenStatus = {
        key: 'token_status_valid',
        vars: { login: (result && result.login) || '—' },
        cls: 'is-ok'
      };
      showToast(i18n.t('token_saved_toast'));
    } catch (err) {
      if (seq !== state.tokenSeq) return;
      if (err && err.code === 'BAD_TOKEN') {
        setTokenStatus('token_status_invalid', null, 'is-error');
      } else if (err && err.code === 'NETWORK') {
        state.client.setToken(candidate);
        state.client.clearRate();
        state.rate = null;
        state.rateAuth = true;
        state.token = candidate;
        state.tokenHint = tokenHint(candidate);
        storageSet(STORE_TOKEN, candidate);
        els.tokenInput.value = '';
        resetTokenInputVisibility();
        state.tokenStatus = { key: 'token_status_network', vars: null, cls: 'is-warn' };
        renderRateLine();
        showToast(i18n.t('token_saved_toast'));
      } else {
        var reason = (err && (err.status ? ('HTTP ' + err.status) : err.code)) || 'error';
        setTokenStatus('token_status_failed', { reason: reason }, 'is-error');
      }
    } finally {
      if (seq === state.tokenSeq) {
        state.tokenBusy = false;
        syncTokenButton();
        renderTokenTexts();
      }
    }
  }

  function clearToken() {
    state.tokenSeq += 1;
    state.tokenBusy = false;
    state.client.setToken('');
    state.client.clearRate();
    state.rate = null;
    state.rateAuth = false;
    state.token = '';
    state.tokenHint = '';
    storageRemove(STORE_TOKEN);
    els.tokenInput.value = '';
    resetTokenInputVisibility();
    state.tokenStatus = { key: 'token_status_removed', vars: null, cls: '' };
    syncTokenButton();
    renderTokenTexts();
    renderRateLine();
    showToast(i18n.t('token_removed_toast'));
  }

  /* ---------- Event handlers ---------- */

  function selectAllVisible() {
    if (!state.target) return;
    var source = state.flatMode ? state.flatMatches : state.activeEntries;
    source.forEach(function (entry) {
      if (entry.type === 'blob') state.selected.add(entry.rel);
    });
    updateSelectionUI();
  }

  function clearSelection() {
    if (!state.target) return;
    state.selected.clear();
    updateSelectionUI();
  }

  function toggleFileSelection(rel) {
    if (!state.target || !(rel in state.blobByRel)) return;
    if (state.selected.has(rel)) state.selected.delete(rel);
    else state.selected.add(rel);
    updateSelectionUI();
  }

  function handleTreeClick(e) {
    var target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    var row = target.closest('.tree-row');
    if (!row) return;
    if (target.closest('input')) return;
    var kind = row.getAttribute('data-kind');
    var rel = row.getAttribute('data-rel') || '';
    if (kind === 'dir') {
      toggleDir(rel);
    } else if (kind === 'file') {
      toggleFileSelection(rel);
    }
  }

  function handleTreeChange(e) {
    var input = e.target;
    if (!input || input.tagName !== 'INPUT' || input.type !== 'checkbox') return;
    var act = input.getAttribute('data-act');
    var row = input.closest ? input.closest('.tree-row') : null;
    if (!row || !act) return;
    var rel = row.getAttribute('data-rel') || '';
    if (act === 'file') {
      if (input.checked) state.selected.add(rel);
      else state.selected.delete(rel);
      updateSelectionUI();
    } else if (act === 'dir') {
      var list = state.dirFiles[rel] || [];
      for (var i = 0; i < list.length; i += 1) {
        if (input.checked) state.selected.add(list[i]);
        else state.selected.delete(list[i]);
      }
      updateSelectionUI();
    }
  }

  function handleSearchInput() {
    if (!state.target) return;
    state.query = els.fileSearch.value;
    renderTree();
    updateFilterNote();
    updateSelectionUI();
    updateExpandButtonLabel();
  }

  function handleExcludeInput() {
    if (!state.target) return;
    recomputeActive();
    renderTree();
    updateFilterNote();
    updateSelectionUI();
    updateExpandButtonLabel();
  }

  function handleAlertClick(e) {
    var target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    var btn = target.closest('button[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'token') {
      openTokenDialog();
    } else if (action === 'retry') {
      var attempt = state.lastAttempt;
      if (!attempt) return;
      loadUrl(attempt.raw, {
        presetName: attempt.opts ? attempt.opts.presetName : null,
        root: attempt.opts ? attempt.opts.root : undefined,
        scroll: true,
        focusInput: true
      });
    }
  }

  function handleResultClick(e) {
    var target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    var btn = target.closest('button[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'again') {
      if (state.lastZip) saveBlob(state.lastZip.blob, state.lastZip.name);
    } else if (action === 'retry-failed') {
      retryPendingFailed();
    } else if (action === 'continue-ok') {
      continuePendingOk();
    }
  }

  async function handlePaste() {
    try {
      if (!root.navigator.clipboard || typeof root.navigator.clipboard.readText !== 'function') {
        throw new Error('clipboard unavailable');
      }
      var text = await root.navigator.clipboard.readText();
      if (text) {
        els.urlInput.value = text.trim();
        els.urlInput.focus();
      }
    } catch (e) {
      showToast(i18n.t('paste_failed'));
      try { els.urlInput.focus(); } catch (e2) { /* ignore */ }
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    loadUrl(els.urlInput.value, { scroll: true, focusInput: true });
  }

  function handleSample() {
    var sample = 'https://github.com/MinhasKamal/DownGit/tree/master/app';
    els.urlInput.value = sample;
    loadUrl(sample, { scroll: true, focusInput: false });
  }

  function handleFilenameKeydown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitFilenameInput();
      try { els.filenameInput.blur(); } catch (err) { /* ignore */ }
    }
  }

  function bindEvents() {
    els.themeBtn.addEventListener('click', toggleTheme);
    if (root.matchMedia) {
      var mq = root.matchMedia('(prefers-color-scheme: dark)');
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onSystemThemeChange);
      else if (typeof mq.addListener === 'function') mq.addListener(onSystemThemeChange);
    }

    doc.querySelectorAll('.seg button[data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        if (lang && lang !== state.lang) i18n.setLang(lang);
      });
    });

    els.urlForm.addEventListener('submit', handleFormSubmit);
    els.pasteBtn.addEventListener('click', handlePaste);
    els.sampleBtn.addEventListener('click', handleSample);
    els.loadingCancelBtn.addEventListener('click', cancelLoading);
    els.alert.addEventListener('click', handleAlertClick);

    els.fileSearch.addEventListener('input', handleSearchInput);
    els.excludeInput.addEventListener('input', handleExcludeInput);
    els.selectAllBtn.addEventListener('click', selectAllVisible);
    els.clearBtn.addEventListener('click', clearSelection);
    els.expandBtn.addEventListener('click', expandCollapseAll);
    els.copyLinkBtn.addEventListener('click', copyShareLink);

    els.tree.addEventListener('click', handleTreeClick);
    els.tree.addEventListener('change', handleTreeChange);

    els.filenameInput.addEventListener('input', function () {
      state.filenameBase = els.filenameInput.value;
    });
    els.filenameInput.addEventListener('blur', commitFilenameInput);
    els.filenameInput.addEventListener('keydown', handleFilenameKeydown);
    els.rootToggle.addEventListener('change', function () {
      state.rootWrap = !!els.rootToggle.checked;
      storageSet(STORE_ROOT, state.rootWrap ? '1' : '0');
    });

    els.downloadBtn.addEventListener('click', startDownload);
    els.cancelBtn.addEventListener('click', cancelActiveDownload);
    els.result.addEventListener('click', handleResultClick);

    els.tokenBtn.addEventListener('click', openTokenDialog);
    els.tokenCloseBtn.addEventListener('click', closeTokenDialog);
    els.tokenSaveBtn.addEventListener('click', saveToken);
    els.tokenClearBtn.addEventListener('click', clearToken);
    els.tokenVisBtn.addEventListener('click', toggleTokenVisibility);
    els.tokenInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveToken();
      }
    });
    els.tokenDialog.addEventListener('click', function (e) {
      if (e.target === els.tokenDialog) closeTokenDialog();
    });
    els.tokenDialog.addEventListener('close', resetTokenSession);
    els.tokenDialog.addEventListener('cancel', function () {
      state.tokenSeq += 1;
      state.tokenBusy = false;
    });
  }

  /* ---------- Init ---------- */

  function init() {
    cacheEls();
    i18n.init();
    state.lang = i18n.getLang();
    i18n.onChange(function (lang) {
      state.lang = lang;
      refreshDynamicText();
    });
    syncLangButtons();
    if (els.themeColor) els.themeColor.setAttribute('content', currentTheme() === 'dark' ? '#000000' : '#ffffff');

    var savedToken = storageGet(STORE_TOKEN);
    state.token = savedToken ? String(savedToken).trim() : '';
    state.tokenHint = tokenHint(state.token);
    state.tokenStatus = state.token
      ? { key: 'token_status_saved', vars: { hint: state.tokenHint }, cls: '' }
      : { key: 'token_status_none', vars: null, cls: '' };

    state.client = github.createClient({ token: state.token, onRate: handleRate });

    var params = null;
    try { params = new URLSearchParams(root.location.search); } catch (e) { params = null; }
    var shareUrl = params ? params.get('url') : null;
    var shareName = params ? params.get('name') : null;
    var shareRoot = params ? params.get('root') : null;
    var hasShare = !!(shareUrl && shareUrl.trim());

    var rootPref = storageGet(STORE_ROOT);
    var rootChecked = rootPref !== '0';
    if (hasShare) rootChecked = shareRoot !== '0';
    els.rootToggle.checked = rootChecked;
    state.rootWrap = rootChecked;

    bindEvents();
    clearCurrentTarget();
    setView('empty');
    syncTokenButton();
    renderTokenTexts();
    renderRateLine();
    updateExpandButtonLabel();

    if (hasShare) {
      els.urlInput.value = shareUrl.trim();
      loadUrl(shareUrl.trim(), {
        fromShare: true,
        scroll: false,
        presetName: shareName || null,
        root: rootChecked
      });
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
