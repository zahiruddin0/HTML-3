'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const util = require('../js/util.js');
const github = require('../js/github.js');

const API = 'https://api.github.com';
const REPO = API + '/repos/octo/demo';
const TREE_MAIN = REPO + '/git/trees/main?recursive=1';

function rateHeaders(remaining = 58, limit = 60, reset = 1700003600) {
  return {
    'x-ratelimit-limit': String(limit),
    'x-ratelimit-remaining': String(remaining),
    'x-ratelimit-reset': String(reset),
    'x-ratelimit-resource': 'core'
  };
}

function makeRes(status, body, headers, raw) {
  const h = {};
  Object.keys(headers || {}).forEach((k) => { h[k.toLowerCase()] = String(headers[k]); });
  const encoder = new TextEncoder();
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get(name) { const v = h[String(name).toLowerCase()]; return v === undefined ? null : v; } },
    async json() { return typeof body === 'string' ? JSON.parse(body) : body; },
    async text() { return raw !== undefined ? '' : (typeof body === 'string' ? body : JSON.stringify(body)); },
    async arrayBuffer() {
      if (raw !== undefined) {
        const u = raw instanceof Uint8Array ? raw : encoder.encode(String(raw));
        return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength);
      }
      const s = typeof body === 'string' ? body : JSON.stringify(body);
      const u = encoder.encode(s);
      return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength);
    }
  };
}

function repoJson(overrides = {}) {
  return Object.assign({
    name: 'demo',
    full_name: 'octo/demo',
    description: 'A test repo',
    stargazers_count: 42,
    language: 'JavaScript',
    license: { spdx_id: 'MIT', name: 'MIT License' },
    default_branch: 'main',
    private: false,
    archived: false,
    size: 123,
    html_url: 'https://github.com/octo/demo',
    owner: { login: 'octo', avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4' }
  }, overrides);
}

function createMock(handler) {
  const calls = [];
  async function fetchImpl(url, init) {
    const u = String(url);
    calls.push({ url: u, init: init || {}, headers: (init && init.headers) || {} });
    return handler(u, init || {}, calls.length - 1);
  }
  return { fetchImpl, calls };
}

function parsed(url) {
  const p = util.parseGithubUrl(url);
  assert.equal(p.ok, true, 'fixture URL should parse: ' + url);
  return p;
}

test('resolveTarget resolves a repo root, normalises info and emits rate updates', async () => {
  const mock = createMock((url) => {
    if (url === REPO) return makeRes(200, repoJson(), rateHeaders(59));
    if (url === TREE_MAIN) {
      return makeRes(200, {
        sha: 'root',
        truncated: false,
        tree: [
          { path: 'README.md', type: 'blob', size: 12, sha: '1' },
          { path: 'src', type: 'tree', sha: '2' },
          { path: 'src/a.js', type: 'blob', size: 34, sha: '3' },
          { path: 'src/sub', type: 'tree', sha: '4' },
          { path: 'src/sub/b.txt', type: 'blob', size: 5, sha: '5' },
          { path: 'vendor/mod', type: 'commit', sha: '6' }
        ]
      }, rateHeaders(57));
    }
    throw new Error('unexpected ' + url);
  });
  const rates = [];
  const stages = [];
  const client = github.createClient({
    fetchImpl: mock.fetchImpl,
    onRate: (rate, meta) => rates.push({ rate, meta })
  });

  const result = await client.resolveTarget(parsed('https://github.com/octo/demo'), {
    onStage: (s) => stages.push(s)
  });

  assert.deepEqual(stages, ['repo', 'tree']);
  assert.equal(result.owner, 'octo');
  assert.equal(result.repo, 'demo');
  assert.equal(result.ref, 'main');
  assert.equal(result.path, '');
  assert.equal(result.kind, 'root');
  assert.equal(result.isFile, false);
  assert.equal(result.viaContents, false);
  assert.deepEqual(result.entries.map((e) => [e.rel, e.path, e.type, e.size]), [
    ['README.md', 'README.md', 'blob', 12],
    ['src/a.js', 'src/a.js', 'blob', 34],
    ['src/sub/b.txt', 'src/sub/b.txt', 'blob', 5],
    ['vendor/mod', 'vendor/mod', 'commit', 0]
  ]);
  assert.equal(result.info.fullName, 'octo/demo');
  assert.equal(result.info.description, 'A test repo');
  assert.equal(result.info.stars, 42);
  assert.equal(result.info.language, 'JavaScript');
  assert.equal(result.info.license, 'MIT');
  assert.equal(result.info.defaultBranch, 'main');
  assert.equal(result.info.private, false);
  assert.equal(result.info.archived, false);
  assert.equal(result.info.avatar, 'https://avatars.githubusercontent.com/u/1?v=4');
  assert.equal(result.info.htmlUrl, 'https://github.com/octo/demo');
  assert.equal(result.info.sizeKB, 123);

  assert.equal(mock.calls.length, 2);
  assert.equal(mock.calls[0].url, REPO);
  assert.equal(mock.calls[1].url, TREE_MAIN);
  assert.equal(mock.calls[0].headers.Authorization, undefined);
  assert.equal(mock.calls[0].headers.Accept, 'application/vnd.github+json');
  assert.equal(mock.calls[0].headers['X-GitHub-Api-Version'], '2022-11-28');

  assert.equal(rates.length, 2);
  assert.deepEqual(rates[0].rate, { limit: 60, remaining: 59, reset: 1700003600 });
  assert.equal(rates[0].meta.authenticated, false);
  assert.deepEqual(client.getRate(), { limit: 60, remaining: 57, reset: 1700003600 });
  client.clearRate();
  assert.equal(client.getRate(), null);
});

test('ignore non-core rate headers', async () => {
  const mock = createMock((url) => makeRes(200, repoJson(), {
    'x-ratelimit-limit': '30',
    'x-ratelimit-remaining': '29',
    'x-ratelimit-reset': '1700003600',
    'x-ratelimit-resource': 'search'
  }));
  const rates = [];
  const client = github.createClient({ fetchImpl: mock.fetchImpl, onRate: (r) => rates.push(r) });
  await client.fetchRepoInfo('octo', 'demo');
  assert.equal(rates.length, 0);
  assert.equal(client.getRate(), null);
});

test('resolveTarget picks the longest ref candidate for slash branches and encodes the ref', async () => {
  const treeBranch = REPO + '/git/trees/feature%2Fx?recursive=1';
  const treeShort = REPO + '/git/trees/feature?recursive=1';
  const mock = createMock((url) => {
    if (url === REPO) return makeRes(200, repoJson());
    if (url === treeShort) return makeRes(404, { message: 'Not Found' });
    if (url === treeBranch) {
      return makeRes(200, {
        sha: 'x',
        truncated: false,
        tree: [
          { path: 'folder one', type: 'tree', sha: 'd' },
          { path: 'folder one/a.txt', type: 'blob', size: 3, sha: 'a' },
          { path: 'folder one/deep', type: 'tree', sha: 'e' },
          { path: 'folder one/deep/b.txt', type: 'blob', size: 4, sha: 'b' },
          { path: 'other/c.txt', type: 'blob', size: 5, sha: 'c' }
        ]
      });
    }
    throw new Error('unexpected ' + url);
  });
  const client = github.createClient({ fetchImpl: mock.fetchImpl });
  const result = await client.resolveTarget(parsed('https://github.com/octo/demo/tree/feature/x/folder%20one'));

  assert.equal(result.ref, 'feature/x');
  assert.equal(result.path, 'folder one');
  assert.equal(result.kind, 'tree');
  assert.equal(result.isFile, false);
  assert.equal(result.viaContents, false);
  assert.deepEqual(result.entries.map((e) => [e.rel, e.path, e.size]), [
    ['a.txt', 'folder one/a.txt', 3],
    ['deep/b.txt', 'folder one/deep/b.txt', 4]
  ]);
  assert.deepEqual(mock.calls.map((c) => c.url), [REPO, treeShort, treeBranch]);
});

test('resolveTarget finds blobs for /blob/ and raw URLs', async () => {
  const tree = {
    sha: 'x',
    truncated: false,
    tree: [
      { path: 'src', type: 'tree', sha: 'd' },
      { path: 'src/a b.js', type: 'blob', size: 9, sha: 'a' }
    ]
  };
  const mock = createMock((url) => {
    if (url === REPO) return makeRes(200, repoJson());
    if (url === TREE_MAIN) return makeRes(200, tree);
    throw new Error('unexpected ' + url);
  });
  const client = github.createClient({ fetchImpl: mock.fetchImpl });

  const blob = await client.resolveTarget(parsed('https://github.com/octo/demo/blob/main/src/a%20b.js'));
  assert.equal(blob.isFile, true);
  assert.equal(blob.kind, 'blob');
  assert.equal(blob.ref, 'main');
  assert.equal(blob.path, 'src/a b.js');
  assert.deepEqual(blob.entries.map((e) => [e.rel, e.path, e.type, e.size]), [['a b.js', 'src/a b.js', 'blob', 9]]);

  const raw = await client.resolveTarget(parsed('https://raw.githubusercontent.com/octo/demo/main/src/a%20b.js'));
  assert.equal(raw.isFile, true);
  assert.equal(raw.kind, 'raw');
  assert.deepEqual(raw.entries.map((e) => e.rel), ['a b.js']);
});

test('resolveTarget maps repository, path, empty, auth and network errors', async () => {
  async function rejectsWith(handler, url, code, extra) {
    const mock = createMock(handler);
    const client = github.createClient({ fetchImpl: mock.fetchImpl, token: extra && extra.token });
    await assert.rejects(
      () => client.resolveTarget(parsed(url || 'https://github.com/octo/demo')),
      (err) => {
        assert.equal(err.name, 'GithubError');
        assert.equal(err.code, code);
        if (extra && extra.check) extra.check(err);
        return true;
      }
    );
    return mock;
  }

  await rejectsWith(() => makeRes(404, { message: 'Not Found' }), null, 'REPO_NOT_FOUND');
  await rejectsWith(
    (u) => (u === REPO ? makeRes(200, repoJson()) : makeRes(404, { message: 'Not Found' })),
    'https://github.com/octo/demo/tree/main/nope',
    'NOT_FOUND'
  );
  await rejectsWith(
    (u) => (u === REPO ? makeRes(200, repoJson()) : makeRes(409, { message: 'Git Repository is empty.' })),
    null,
    'EMPTY_REPO'
  );
  await rejectsWith(
    () => makeRes(403, { message: 'API rate limit exceeded' }, {
      'x-ratelimit-limit': '60', 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1700009999'
    }),
    null,
    'RATE_LIMIT',
    { check: (err) => { assert.equal(err.reset, 1700009999); assert.equal(err.authenticated, false); } }
  );
  await rejectsWith(() => makeRes(401, { message: 'Bad credentials' }), null, 'BAD_TOKEN', { token: 'ghp_bad' });
  await rejectsWith(
    () => makeRes(403, { message: 'Forbidden' }, { 'x-ratelimit-remaining': '10' }),
    null,
    'FORBIDDEN'
  );
  await rejectsWith(() => makeRes(500, { message: 'Oops' }), null, 'NETWORK', {
    check: (err) => assert.equal(err.retryable, true)
  });
});

test('truncated folder tree falls back to the Contents API and walks nested folders', async () => {
  const mock = createMock((url) => {
    if (url === REPO) return makeRes(200, repoJson());
    if (url === TREE_MAIN) {
      return makeRes(200, { sha: 'x', truncated: true, tree: [{ path: 'folder', type: 'tree', sha: 'd' }] });
    }
    if (url === REPO + '/contents/folder?ref=main') {
      return makeRes(200, [
        { name: 'a.txt', path: 'folder/a.txt', type: 'file', size: 10, sha: 'a' },
        { name: 'deep', path: 'folder/deep', type: 'dir', size: 0, sha: 'd1' },
        { name: 'submod', path: 'folder/submod', type: 'submodule', sha: 's' }
      ]);
    }
    if (url === REPO + '/contents/folder/deep?ref=main') {
      return makeRes(200, [{ name: 'b.txt', path: 'folder/deep/b.txt', type: 'file', size: 20, sha: 'b' }]);
    }
    throw new Error('unexpected ' + url);
  });
  const client = github.createClient({ fetchImpl: mock.fetchImpl });
  const result = await client.resolveTarget(parsed('https://github.com/octo/demo/tree/main/folder'));

  assert.equal(result.viaContents, true);
  assert.equal(result.ref, 'main');
  assert.equal(result.path, 'folder');
  assert.equal(result.isFile, false);
  assert.deepEqual(result.entries.map((e) => [e.rel, e.path, e.type, e.size]), [
    ['a.txt', 'folder/a.txt', 'blob', 10],
    ['deep/b.txt', 'folder/deep/b.txt', 'blob', 20],
    ['submod', 'folder/submod', 'commit', 0]
  ]);
  assert.deepEqual(mock.calls.map((c) => c.url), [
    REPO,
    TREE_MAIN,
    REPO + '/contents/folder?ref=main',
    REPO + '/contents/folder/deep?ref=main'
  ]);
});

test('truncated root tree falls back to the Contents API', async () => {
  const mock = createMock((url) => {
    if (url === REPO) return makeRes(200, repoJson());
    if (url === TREE_MAIN) return makeRes(200, { sha: 'x', truncated: true, tree: [] });
    if (url === REPO + '/contents?ref=main') {
      return makeRes(200, [
        { name: 'README.md', path: 'README.md', type: 'file', size: 7, sha: 'r' },
        { name: 'src', path: 'src', type: 'dir', size: 0, sha: 's' }
      ]);
    }
    if (url === REPO + '/contents/src?ref=main') {
      return makeRes(200, [{ name: 'main.ts', path: 'src/main.ts', type: 'file', size: 8, sha: 'm' }]);
    }
    throw new Error('unexpected ' + url);
  });
  const client = github.createClient({ fetchImpl: mock.fetchImpl });
  const result = await client.resolveTarget(parsed('https://github.com/octo/demo'));
  assert.equal(result.viaContents, true);
  assert.equal(result.ref, 'main');
  assert.equal(result.path, '');
  assert.equal(result.kind, 'root');
  assert.deepEqual(result.entries.map((e) => [e.rel, e.size]), [['README.md', 7], ['src/main.ts', 8]]);
});

test('Contents fallback refuses oversized listings', async () => {
  async function rejectsTooBig(handler, opts) {
    const mock = createMock(handler);
    const client = github.createClient({ fetchImpl: mock.fetchImpl });
    await assert.rejects(
      () => client.resolveTarget(parsed('https://github.com/octo/demo'), opts),
      (err) => err.code === 'TOO_BIG'
    );
    return mock;
  }
  const repoAndTruncated = (contentsUrl, contentsBody) => (url) => {
    if (url === REPO) return makeRes(200, repoJson());
    if (url === TREE_MAIN) return makeRes(200, { sha: 'x', truncated: true, tree: [] });
    if (url === contentsUrl) return makeRes(200, contentsBody);
    throw new Error('unexpected ' + url);
  };

  const many = [];
  for (let i = 0; i < 1000; i += 1) many.push({ name: 'f' + i, path: 'f' + i, type: 'file', size: 1, sha: 's' });
  await rejectsTooBig(repoAndTruncated(REPO + '/contents?ref=main', many));

  const threeDirs = ['d1', 'd2', 'd3'].map((n) => ({ name: n, path: n, type: 'dir', size: 0, sha: n }));
  const m1 = await rejectsTooBig((url) => {
    if (url === REPO) return makeRes(200, repoJson());
    if (url === TREE_MAIN) return makeRes(200, { sha: 'x', truncated: true, tree: [] });
    if (url === REPO + '/contents?ref=main') return makeRes(200, threeDirs);
    if (url === REPO + '/contents/d1?ref=main') {
      return makeRes(200, [{ name: 'a.txt', path: 'd1/a.txt', type: 'file', size: 1, sha: 'a' }]);
    }
    throw new Error('unexpected ' + url);
  }, { maxDirs: 2 });
  assert.ok(m1.calls.some((c) => c.url === REPO + '/contents/d1?ref=main'));
  assert.ok(!m1.calls.some((c) => c.url.includes('/contents/d2')));

  const threeFiles = ['a.txt', 'b.txt', 'c.txt'].map((n) => ({ name: n, path: n, type: 'file', size: 1, sha: n }));
  await rejectsTooBig(repoAndTruncated(REPO + '/contents?ref=main', threeFiles), { maxEntries: 2 });
});

test('fetchFile reads raw bytes and follows Git LFS pointers to media.githubusercontent.com', async () => {
  const pointer = new TextEncoder().encode(
    'version https://git-lfs.github.com/spec/v1\n' +
    'oid sha256:' + 'a'.repeat(64) + '\n' +
    'size 5\n'
  );
  const media = new Uint8Array([1, 2, 3, 4, 5]);
  const mock = createMock((url, init) => {
    if (url === 'https://raw.githubusercontent.com/octo/demo/main/big.bin') return makeRes(200, null, {}, pointer);
    if (url === 'https://media.githubusercontent.com/media/octo/demo/main/big.bin') return makeRes(200, null, {}, media);
    if (url === 'https://raw.githubusercontent.com/octo/demo/main/plain.txt') {
      return makeRes(200, null, {}, new TextEncoder().encode('hello world'));
    }
    throw new Error('unexpected ' + url);
  });
  const rates = [];
  const client = github.createClient({ fetchImpl: mock.fetchImpl, onRate: (r) => rates.push(r) });

  const result = await client.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'big.bin' });
  assert.deepEqual(Array.from(result), [1, 2, 3, 4, 5]);
  assert.equal(mock.calls.length, 2);
  assert.equal(mock.calls[0].url, 'https://raw.githubusercontent.com/octo/demo/main/big.bin');
  assert.equal(mock.calls[1].url, 'https://media.githubusercontent.com/media/octo/demo/main/big.bin');
  assert.equal(rates.length, 0);

  const plain = await client.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'plain.txt' });
  assert.equal(new TextDecoder().decode(plain), 'hello world');

  assert.equal(client.isLfsPointer(pointer), true);
  assert.equal(client.isLfsPointer(new TextEncoder().encode('version https://git-lfs.github.com/spec/v1\n')), false);
  assert.equal(client.isLfsPointer(new TextEncoder().encode('hello')), false);
});

test('fetchFile marks failed LFS media fetches as retryable LFS errors', async () => {
  const pointer = new TextEncoder().encode(
    'version https://git-lfs.github.com/spec/v1\noid sha256:' + 'b'.repeat(64) + '\nsize 5\n'
  );
  const mock = createMock((url) => {
    if (url.startsWith('https://raw.githubusercontent.com/')) return makeRes(200, null, {}, pointer);
    if (url.startsWith('https://media.githubusercontent.com/')) return makeRes(500, { message: 'boom' });
    throw new Error('unexpected ' + url);
  });
  const client = github.createClient({ fetchImpl: mock.fetchImpl });
  await assert.rejects(
    () => client.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'big.bin' }),
    (err) => err.code === 'LFS' && err.retryable === true
  );
});

test('fetchFile falls back to the Contents raw API only when allowed', async () => {
  const bytes = new Uint8Array([9, 8, 7]);

  // Anonymous + simple ref: 404 is final, no fallback.
  const anon = createMock(() => makeRes(404, { message: 'Not Found' }));
  const anonClient = github.createClient({ fetchImpl: anon.fetchImpl });
  await assert.rejects(
    () => anonClient.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'src/private.txt' }),
    (err) => err.code === 'NOT_FOUND'
  );
  assert.equal(anon.calls.length, 1);

  // Token present: fallback uses the Contents API with raw Accept and auth headers.
  const withToken = createMock((url) => {
    if (url.startsWith('https://raw.githubusercontent.com/')) return makeRes(404, { message: 'Not Found' });
    if (url === REPO + '/contents/src/private.txt?ref=main') return makeRes(200, null, {}, bytes);
    throw new Error('unexpected ' + url);
  });
  const tokenClient = github.createClient({ fetchImpl: withToken.fetchImpl, token: 'tok' });
  const got = await tokenClient.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'src/private.txt' });
  assert.deepEqual(Array.from(got), [9, 8, 7]);
  assert.equal(withToken.calls.length, 2);
  assert.equal(withToken.calls[0].headers.Authorization, 'Bearer tok');
  assert.equal(withToken.calls[1].headers.Authorization, 'Bearer tok');
  assert.equal(withToken.calls[1].headers.Accept, 'application/vnd.github.raw+json');
  assert.equal(got.buffer.byteLength, 3);

  // Slash ref allows fallback even without a token.
  const slash = createMock((url) => {
    if (url === 'https://raw.githubusercontent.com/octo/demo/feature/x/src/a.txt') return makeRes(404, { message: 'Not Found' });
    if (url === REPO + '/contents/src/a.txt?ref=feature%2Fx') return makeRes(200, null, {}, bytes);
    throw new Error('unexpected ' + url);
  });
  const slashClient = github.createClient({ fetchImpl: slash.fetchImpl });
  const got2 = await slashClient.fetchFile({ owner: 'octo', repo: 'demo', ref: 'feature/x', path: 'src/a.txt' });
  assert.deepEqual(Array.from(got2), [9, 8, 7]);

  // Non-retryable raw statuses without fallback.
  const forbidden = createMock(() => makeRes(403, { message: 'Forbidden' }));
  const forbiddenClient = github.createClient({ fetchImpl: forbidden.fetchImpl });
  await assert.rejects(
    () => forbiddenClient.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'a.txt' }),
    (err) => err.code === 'FORBIDDEN'
  );
  const server = createMock(() => makeRes(503, { message: 'down' }));
  const serverClient = github.createClient({ fetchImpl: server.fetchImpl });
  await assert.rejects(
    () => serverClient.fetchFile({ owner: 'octo', repo: 'demo', ref: 'main', path: 'a.txt' }),
    (err) => err.code === 'NETWORK' && err.retryable === true
  );
});

test('verifyToken checks /user without mutating the client; setRate emits authenticated rate', async () => {
  const mock = createMock((url, init) => {
    if (url === API + '/user' && init.headers.Authorization === 'Bearer ghp_candidate') {
      return makeRes(200, { login: 'octocat' }, rateHeaders(4999, 5000, 1700007200));
    }
    if (url === API + '/user') return makeRes(401, { message: 'Bad credentials' });
    throw new Error('unexpected ' + url);
  });
  const rates = [];
  const client = github.createClient({ fetchImpl: mock.fetchImpl, token: 'ghp_old', onRate: (r, m) => rates.push({ r, m }) });

  const verified = await client.verifyToken('ghp_candidate');
  assert.equal(verified.login, 'octocat');
  assert.deepEqual(verified.rate, { limit: 5000, remaining: 4999, reset: 1700007200 });
  assert.equal(rates.length, 0);
  assert.equal(client.getToken(), 'ghp_old');
  assert.equal(client.getRate(), null);

  client.setToken('ghp_candidate');
  assert.equal(client.getToken(), 'ghp_candidate');
  client.setRate(verified.rate);
  assert.equal(rates.length, 1);
  assert.equal(rates[0].m.authenticated, true);
  assert.equal(rates[0].r.remaining, 4999);

  await assert.rejects(() => client.verifyToken('ghp_bad'), (err) => err.code === 'BAD_TOKEN');
  await assert.rejects(() => client.verifyToken('   '), (err) => err.code === 'BAD_TOKEN');
});

test('aborted signals surface as AbortError, not network errors', async () => {
  const aborted = createMock(() => { throw new DOMException('The operation was aborted.', 'AbortError'); });
  const client = github.createClient({ fetchImpl: aborted.fetchImpl });
  await assert.rejects(() => client.fetchRepoInfo('octo', 'demo'), (err) => err.name === 'AbortError');

  const controller = new AbortController();
  controller.abort();
  let called = 0;
  const client2 = github.createClient({ fetchImpl: async () => { called += 1; return makeRes(200, repoJson()); } });
  await assert.rejects(
    () => client2.resolveTarget(parsed('https://github.com/octo/demo'), { signal: controller.signal }),
    (err) => err.name === 'AbortError'
  );
  assert.equal(called, 0);
});
