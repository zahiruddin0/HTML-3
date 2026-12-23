/* ============================================================
   BAKAR SEMULA TEKSTUR KAD LANYARD (offline, tanpa server)
   ------------------------------------------------------------
   Nama pada kad bukan teks HTML — ia terukir dalam imej:
     kad-depan.png          -> depan  (Yy, dan Ky untuk mobile)
     kad-belakang.png       -> belakang (Jy, dan Zy untuk mobile)
     bandd-BJD7tjO5.webp    -> tali (Hm)

   Reka bentuk depan/belakang ada pada kad-depan.html dan
   kad-belakang.html. Render semula ke PNG guna Chrome:
     chrome --headless=new --hide-scrollbars --window-size=832,1285 ^
       --screenshot=assets\kad-depan.png kad-depan.html

   Chrome menyekat fail tempatan daripada jadi tekstur WebGL bila
   dibuka melalui file://. Sebab itu imej perlu dibakar sebagai
   data:image/<mime>;base64,... di dalam bundle.

   CARA:
   1. Sunting HTML kad / ganti PNG di folder ini.
   2. Jalankan:  node lanyard\bakar-kad.js
   3. Refresh index.html (bundle dikemas kini, cache lama selamat).
   ============================================================ */

const fs = require('fs');
const path = require('path');

const dir = __dirname;
const bundles = ['bundle.js', 'bundle-v5.js', 'bundle-v6.js', 'bundle-v7.js'];
const assets = [
  { file: 'assets/kad-depan.png', mime: 'image/png', label: 'depan' },
  { file: 'assets/kad-belakang.png', mime: 'image/png', label: 'belakang' },
  { file: 'assets/bandd-BJD7tjO5.webp', mime: 'image/webp', label: 'tali' }
];

const uris = assets.map(function (a) {
  const p = path.join(dir, a.file);
  if (!fs.existsSync(p)) throw new Error('Fail tidak wujud: ' + p);
  const buf = fs.readFileSync(p);
  if (buf.length < 100) throw new Error('Fail terlalu kecil: ' + p);
  const uri = 'data:' + a.mime + ';base64,' + buf.toString('base64');
  console.log(a.label.padEnd(10) + a.file + '  ' + buf.length + ' bait');
  return uri;
});

const re = /data:image\/(?:webp|png);base64,[A-Za-z0-9+/=]+/g;

bundles.forEach(function (name) {
  const p = path.join(dir, name);
  const text = fs.readFileSync(p, 'utf8');
  const found = text.match(re) || [];
  if (found.length !== 3) {
    throw new Error(name + ': dijangka 3 data URI, dapat ' + found.length);
  }
  let i = 0;
  const out = text.replace(re, function () { return uris[i++]; });
  fs.writeFileSync(p, out, 'utf8');
  console.log(name + ' -> 3 tekstur dibakar semula');
});

console.log('SIAP. Buka index.html dan refresh.');
