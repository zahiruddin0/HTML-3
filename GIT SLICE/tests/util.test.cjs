'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const util = require('../js/util.js');

test('parseGithubUrl accepts repo roots, scheme-less and .git links', () => {
  assert.deepEqual(util.parseGithubUrl('https://github.com/Owner/Repo.git/'), {
    ok: true, kind: 'root', owner: 'Owner', repo: 'Repo', tail: [], isFile: false, host: 'github.com'
  });
  const noScheme = util.parseGithubUrl('github.com/a/b');
  assert.equal(noScheme.ok, true);
  assert.equal(noScheme.kind, 'root');
  const www = util.parseGithubUrl('https://www.github.com/a/b');
  assert.equal(www.ok, true);
  assert.equal(www.host, 'github.com');
});

test('parseGithubUrl parses tree and blob paths, decoding once', () => {
  const tree = util.parseGithubUrl('https://github.com/a/b/tree/main/Tugas%20Projek?tab=readme#top');
  assert.equal(tree.ok, true);
  assert.equal(tree.kind, 'tree');
  assert.deepEqual(tree.tail, ['main', 'Tugas Projek']);
  assert.equal(tree.isFile, false);

  const blob = util.parseGithubUrl('https://github.com/a/b/blob/feature/x/src/a%20b.js');
  assert.equal(blob.kind, 'blob');
  assert.deepEqual(blob.tail, ['feature', 'x', 'src', 'a b.js']);
  assert.equal(blob.isFile, true);

  const once = util.parseGithubUrl('https://github.com/a/b/tree/main/A%2520B');
  assert.deepEqual(once.tail, ['main', 'A%20B']);
});

test('parseGithubUrl parses raw.githubusercontent.com links', () => {
  const raw = util.parseGithubUrl('https://raw.githubusercontent.com/a/b/main/src/a%20b.txt');
  assert.equal(raw.ok, true);
  assert.equal(raw.kind, 'raw');
  assert.equal(raw.owner, 'a');
  assert.equal(raw.repo, 'b');
  assert.deepEqual(raw.tail, ['main', 'src', 'a b.txt']);
  assert.equal(raw.isFile, true);
  assert.equal(util.parseGithubUrl('https://raw.githubusercontent.com/a/b/main').ok, false);
});

test('parseGithubUrl reports precise error codes', () => {
  assert.equal(util.parseGithubUrl('').error, 'EMPTY');
  assert.equal(util.parseGithubUrl('   ').error, 'EMPTY');
  assert.equal(util.parseGithubUrl('not a url').error, 'INVALID_URL');
  assert.equal(util.parseGithubUrl('https://gitlab.com/a/b').error, 'INVALID_HOST');
  assert.equal(util.parseGithubUrl('https://github.com/a').error, 'INVALID');
  assert.equal(util.parseGithubUrl('https://github.com/a/b/issues/12').error, 'UNSUPPORTED');
  assert.equal(util.parseGithubUrl('https://github.com/a/b/tree').error, 'UNSUPPORTED');
  assert.equal(util.parseGithubUrl('https://github.com/a/b/blob/main').error, 'UNSUPPORTED');
  assert.equal(util.parseGithubUrl('https://github.com/bad_owner/b').error, 'INVALID');
});

test('URL builders encode refs and paths without double encoding', () => {
  assert.equal(util.githubUrl({ owner: 'a', repo: 'r', kind: 'root', ref: 'main', path: '', isFile: false }), 'https://github.com/a/r');
  assert.equal(
    util.githubUrl({ owner: 'a', repo: 'r', kind: 'tree', ref: 'feature/x', path: 'folder name/é#1', isFile: false }),
    'https://github.com/a/r/tree/feature/x/folder%20name/%C3%A9%231'
  );
  assert.equal(
    util.githubUrl({ owner: 'a', repo: 'r', kind: 'blob', ref: 'main', path: 'src/a b.js', isFile: true }),
    'https://github.com/a/r/blob/main/src/a%20b.js'
  );
  assert.equal(
    util.rawUrl('a', 'r', 'feature/x', 'folder name/é#1.txt'),
    'https://raw.githubusercontent.com/a/r/feature/x/folder%20name/%C3%A9%231.txt'
  );
  assert.equal(
    util.mediaUrl('a', 'r', 'main', 'big file.bin'),
    'https://media.githubusercontent.com/media/a/r/main/big%20file.bin'
  );
  assert.equal(util.encodePath('/a//b c/'), 'a/b%20c');
  assert.equal(util.encodeRef('feature/x'), 'feature/x');
});

test('formatting helpers behave sensibly at boundaries', () => {
  assert.equal(util.formatBytes(0), '0 B');
  assert.equal(util.formatBytes(1023), '1023 B');
  assert.equal(util.formatBytes(1024), '1 KB');
  assert.equal(util.formatBytes(1536), '1.5 KB');
  assert.equal(util.formatBytes(10 * 1024), '10 KB');
  assert.equal(util.formatBytes(100 * 1024), '100 KB');
  assert.equal(util.formatBytes(1048576), '1 MB');
  assert.equal(util.formatBytes(150 * 1024 * 1024), '150 MB');
  assert.equal(util.formatBytes(1024 * 1024 * 1024), '1 GB');
  assert.equal(util.formatBytes(-1), '—');
  assert.equal(util.formatBytes('nope'), '—');

  assert.equal(util.formatNumber(1234, 'en'), '1,234');
  assert.equal(util.formatNumber(NaN, 'en'), '—');
  assert.equal(util.formatTime(0), '—');
  assert.match(util.formatTime(1700000000, 'en'), /^\d{2}:\d{2}$/);
});

test('escapeHtml escapes all special characters', () => {
  assert.equal(util.escapeHtml('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  assert.equal(util.escapeHtml(null), '');
});

test('fileCategory recognises common families', () => {
  assert.equal(util.fileCategory('Dockerfile'), 'config');
  assert.equal(util.fileCategory('README'), 'doc');
  assert.equal(util.fileCategory('LICENSE'), 'doc');
  assert.equal(util.fileCategory('index.ts'), 'code');
  assert.equal(util.fileCategory('styles.scss'), 'code');
  assert.equal(util.fileCategory('photo.JPG'), 'image');
  assert.equal(util.fileCategory('archive.tar.gz'), 'archive');
  assert.equal(util.fileCategory('song.mp3'), 'media');
  assert.equal(util.fileCategory('font.woff2'), 'font');
  assert.equal(util.fileCategory('data.json'), 'config');
  assert.equal(util.fileCategory('blob.xyz'), 'file');
});

test('parseExcludeList splits commas and new lines', () => {
  assert.deepEqual(util.parseExcludeList(' node_modules, *.min.js\n docs/ ,, '), ['node_modules', '*.min.js', 'docs/']);
  assert.deepEqual(util.parseExcludeList(['a', ' b ', '']), ['a', 'b']);
  assert.deepEqual(util.parseExcludeList(null), []);
});

test('exclude globs match basenames, anchored paths, trailing folders and globstar', () => {
  function excluded(patterns, rel) {
    return util.isExcluded(rel, util.compileExcludes(patterns).regexes);
  }
  assert.equal(excluded('node_modules', 'node_modules/x.js'), true);
  assert.equal(excluded('node_modules', 'packages/web/node_modules/y.js'), true);
  assert.equal(excluded('node_modules', 'my_node_modules/x.js'), false);
  assert.equal(excluded('*.min.js', 'dist/app.min.js'), true);
  assert.equal(excluded('*.min.js', 'app.min.js'), true);
  assert.equal(excluded('*.min.js', 'app.js'), false);
  assert.equal(excluded('docs/', 'docs/a.md'), true);
  assert.equal(excluded('docs/', 'docs/sub/b.md'), true);
  assert.equal(excluded('docs/', 'packages/docs/a.md'), false);
  assert.equal(excluded('/README.md', 'README.md'), true);
  assert.equal(excluded('/README.md', 'sub/README.md'), false);
  assert.equal(excluded('src/*.js', 'src/a.js'), true);
  assert.equal(excluded('src/*.js', 'src/sub/a.js'), false);
  assert.equal(excluded('**/*.test.js', 'a.test.js'), true);
  assert.equal(excluded('**/*.test.js', 'test/deep/a.test.js'), true);
  assert.equal(excluded('**/*.test.js', 'test/a.js'), false);
  assert.equal(excluded('*.PNG', 'pics/photo.png'), true);
  assert.equal(excluded('', 'anything.txt'), false);
  assert.equal(excluded('   ', 'anything.txt'), false);
  assert.equal(util.compileExcludes('').regexes.length, 0);
});

test('buildFileTree sorts dirs first and rolls up counts and sizes', () => {
  const entries = [
    { rel: 'README.md', size: 10, type: 'blob' },
    { rel: 'src/b.js', size: 20, type: 'blob' },
    { rel: 'src/a.js', size: 30, type: 'blob' },
    { rel: 'src/lib/util.js', size: 5, type: 'blob' },
    { rel: 'assets/logo.png', size: 50, type: 'blob' },
    { rel: 'vendor/sub', size: 0, type: 'commit' },
    { rel: 'empty/note.txt', size: 0, type: 'blob' },
    { rel: 'src/a.js', size: 30, type: 'blob' },
    { rel: '', size: 99, type: 'blob' }
  ];
  const tree = util.buildFileTree(entries);
  assert.deepEqual(tree.map(n => n.name), ['assets', 'empty', 'src', 'vendor', 'README.md']);
  assert.equal(tree[0].type, 'dir');
  assert.equal(tree[4].type, 'file');
  assert.equal(tree[4].size, 10);

  const src = tree[2];
  assert.deepEqual(src.children.map(n => n.name), ['lib', 'a.js', 'b.js']);
  assert.equal(src.fileCount, 3);
  assert.equal(src.dirSize, 55);
  assert.equal(src.children[0].fileCount, 1);
  assert.equal(src.children[0].dirSize, 5);

  const vendor = tree[3];
  assert.equal(vendor.children[0].type, 'commit');
  assert.equal(vendor.fileCount, 0);
  assert.equal(vendor.dirSize, 0);

  assert.equal(util.buildFileTree(entries).length, 5, 'duplicate and empty rels are dropped');
  let totalFiles = 0;
  let totalSize = 0;
  tree.forEach((n) => { totalFiles += n.fileCount; totalSize += n.dirSize; });
  assert.equal(totalFiles, 6);
  assert.equal(totalSize, 115);
  assert.deepEqual(util.collectDirRels(tree), ['assets', 'empty', 'src', 'src/lib', 'vendor']);
});

test('buildFileTree handles empty input', () => {
  assert.deepEqual(util.buildFileTree([]), []);
  assert.deepEqual(util.buildFileTree(null), []);
  assert.deepEqual(util.collectDirRels([]), []);
});
