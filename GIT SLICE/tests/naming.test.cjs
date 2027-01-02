'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const naming = require('../js/naming.js');
const util = require('../js/util.js');

test('decodeSegment decodes exactly once and survives malformed input', () => {
  assert.equal(naming.decodeSegment('Tugas%20Projek'), 'Tugas Projek');
  assert.equal(naming.decodeSegment('A%2520B'), 'A%20B');
  assert.equal(naming.decodeSegment('100%25%20Siap'), '100% Siap');
  assert.equal(naming.decodeSegment('bad%ZZ'), 'bad%ZZ');
  assert.equal(naming.decodeSegment(null), '');
});

test('sanitizeName normalises spaces, underscores and illegal characters', () => {
  assert.equal(naming.sanitizeName('  Hello   World__Again  '), 'Hello-World-Again');
  assert.equal(naming.sanitizeName('  Hello   World__Again  ', { lowercase: true }), 'hello-world-again');
  assert.equal(naming.sanitizeName('a<b>c:d"e/f\\g|h?i*'), 'a-b-c-d-e-f-g-h-i');
  assert.equal(naming.sanitizeName('..foo..bar..'), 'foo.bar');
  assert.equal(naming.sanitizeName('---hello---'), 'hello');
});

test('sanitizeName keeps Unicode letters and drops emoji', () => {
  assert.equal(naming.sanitizeName('Résumé 日本語', { lowercase: true }), 'résumé-日本語');
  assert.equal(naming.sanitizeName('Projek 🚀 Siap 🎉'), 'Projek-Siap');
  assert.equal(naming.sanitizeName('Café_au_lait'), 'Café-au-lait');
});

test('sanitizeName rescues Windows reserved device names', () => {
  assert.equal(naming.sanitizeName('CON'), 'CON-fail');
  assert.equal(naming.sanitizeName('CON', { lowercase: true }), 'con-fail');
  assert.equal(naming.sanitizeName('con.txt', { lowercase: true }), 'con-fail.txt');
  assert.equal(naming.sanitizeName('LPT9.log'), 'LPT9-fail.log');
  assert.equal(naming.sanitizeName('COM1.tar.gz'), 'COM1-fail.tar.gz');
  assert.equal(naming.sanitizeName('COM0'), 'COM0');
  assert.equal(naming.sanitizeName('CONSOLE'), 'CONSOLE');
});

test('sanitizeName truncates safely and applies fallbacks', () => {
  assert.equal(naming.sanitizeName('abcdefghij-klmnopqrst', { max: 12 }), 'abcdefghij');
  assert.equal(naming.sanitizeName('abcdefghijkl-mnop', { max: 12 }), 'abcdefghijkl');
  const long = naming.sanitizeName('é'.repeat(60) + '-' + 'x'.repeat(60), { max: 80 });
  assert.ok(Array.from(long).length <= 80);
  assert.ok(!/[-.]$/.test(long));
  assert.equal(naming.sanitizeName('***'), 'fail');
  assert.equal(naming.sanitizeName('***', { fallback: 'muat-turun' }), 'muat-turun');
  assert.equal(naming.sanitizeName('', { fallback: 'app' }), 'app');
});

test('stripExt removes only the final extension', () => {
  assert.equal(naming.stripExt('archive.tar.gz'), 'archive.tar');
  assert.equal(naming.stripExt('.gitignore'), '.gitignore');
  assert.equal(naming.stripExt('README'), 'README');
  assert.equal(naming.stripExt(null), '');
});

test('suggestBase cleans percent-encoded folder names from parsed URLs', () => {
  const p = util.parseGithubUrl('https://github.com/user/repo/tree/main/Tugas%20Projek%20Python');
  assert.equal(p.ok, true);
  assert.equal(naming.suggestBase(p, { ref: 'main', path: 'Tugas Projek Python', isFile: false }), 'tugas-projek-python');
  assert.equal(naming.suggestBase(p), 'tugas-projek-python');
  assert.ok(!naming.suggestBase(p).includes('%20'));
});

test('suggestBase decodes once and never produces %20', () => {
  const cases = [
    ['https://github.com/u/r/tree/main/Tugas%2520Projek', 'tugas-20projek'],
    ['https://github.com/u/r/tree/main/100%25%20Siap', '100-siap'],
    ['https://github.com/u/r/tree/main/C%23%20Notes', 'c-notes'],
    ['https://github.com/u/r/tree/main/R%C3%A9sum%C3%A9', 'résumé'],
    ['https://github.com/u/r/tree/main/CON', 'con-fail']
  ];
  for (const [url, expected] of cases) {
    const parsed = util.parseGithubUrl(url);
    assert.equal(parsed.ok, true, url);
    const base = naming.suggestBase(parsed, { path: parsed.tail.slice(1).join('/'), ref: parsed.tail[0], isFile: false });
    assert.equal(base, expected);
    assert.ok(!base.includes('%20'), base);
  }
});

test('suggestBase handles files, raw links, repo roots and fallbacks', () => {
  const blob = util.parseGithubUrl('https://github.com/u/r/blob/main/src/C%23%20Notes.md');
  assert.equal(naming.suggestBase(blob, { ref: 'main', path: 'src/C# Notes.md', isFile: true }), 'c-notes');
  assert.equal(naming.suggestBase(blob), 'c-notes');

  const archive = util.parseGithubUrl('https://github.com/u/r/blob/main/archive.zip');
  assert.equal(naming.suggestBase(archive), 'archive');

  const raw = util.parseGithubUrl('https://raw.githubusercontent.com/u/r/main/docs/User%20Guide.pdf');
  assert.equal(naming.suggestBase(raw), 'user-guide');

  const root = util.parseGithubUrl('https://github.com/MyOrg/My.Repo');
  assert.equal(naming.suggestBase(root, { ref: 'feature/login' }), 'my.repo-feature-login');
  assert.equal(naming.suggestBase(root, { ref: 'main' }), 'my.repo-main');

  assert.equal(naming.suggestBase(null), 'muat-turun');
  assert.equal(naming.suggestBase(util.parseGithubUrl('https://github.com/u/r/tree/main/***')), 'muat-turun');
});
