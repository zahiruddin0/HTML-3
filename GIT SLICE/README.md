# GitSlice

**Muat turun mana-mana folder, fail atau repo GitHub sebagai ZIP yang bersih.**

GitSlice ialah laman web statik (tanpa pelayan, tanpa pangkalan data) yang membolehkan anda mengambil sebahagian GitHub sahaja — bukan keseluruhan repo — dan membungkusnya menjadi satu ZIP dengan nama fail yang kemas: tiada `%20`, tiada `Tugas%20Projek%20(1).zip`.

Alat ini ialah alternatif kepada DownGit dengan pemilih fail berbentuk pokok, corak kecualian, nama fail pintar, dwibahasa (BM/EN), tema cerah/gelap dan reka bentuk mengikut sistem reka bentuk GitHub.

> GitSlice tidak bergabung dengan GitHub, Inc.

---

## Ciri-ciri

- **Folder, fail atau repo penuh** — tampal pautan `/tree/`, `/blob/`, halaman repo, atau pautan mentah `raw.githubusercontent.com`.
- **Pemilih fail berbentuk pokok** — kotak semak tiga keadaan untuk folder, saiz setiap fail, kembang/runtut semua, carian rata (had paparan 300 padanan).
- **Corak kecualian** — contoh: `node_modules, *.min.js, docs/, /README.md, **/*.test.js`. Fail yang sepadan tidak diminta langsung daripada GitHub.
- **Nama fail pintar** — segmen URL dinyahkod sekali, ruang menjadi sengkang, huruf Unicode dikekalkan, aksara haram OS dan nama peranti Windows (`CON`, `LPT1`, …) diselamatkan. Nama boleh diedit dengan pratonton `.zip` langsung.
- **Folder akar dalam ZIP** — pilihan (default aktif) untuk membungkus semua fail dalam satu folder bernama sama seperti ZIP.
- **ZIP tulen dalam pelayar** — setiap fail diambil terus dari GitHub dan dizip menggunakan [fflate](https://github.com/101arrowz/fflate) (dimasukkan dalam `vendor/`). Tiada pelayan GitSlice.
- **Muat turun yang jujur** — 8 muat turun serentak, cubaan semula dengan jeda, progres berdasarkan bait sebenar, kelajuan, fail semasa, batal, dan panel keputusan dengan pilihan *cuba semula yang gagal* atau *teruskan dengan yang berjaya*.
- **Pautan kongsi** — membuka pratonton dahulu, **tidak pernah** memuat turun secara automatik.
- **Token GitHub pilihan** — untuk repo persendirian dan kuota API 5,000/jam. Disimpan dalam `localStorage` pelayar anda sahaja.
- **Dwibahasa & tema** — BM (default) dan EN, cerah/gelap mengikut sistem, boleh ditukar dan diingati.
- **Boleh dipasang (PWA)** — `manifest.json`, service worker dan ikon PNG sebenar; boleh dipasang sebagai aplikasi standalone dan membuka app shell asas secara offline (pengambilan fail GitHub tetap perlukan internet).
- **Tiada CDN, tiada analitik, tiada iklan, tiada pengesanan** — font Mona Sans dan Mona Sans Mono, serta ikon SVG, semuanya tempatan.

---

## Mula pantas

Tiada langkah bina. Tiada `npm install`. Tiada pemboleh ubah persekitaran.

### 1. Buka terus dari cakera

Buka `index.html` dalam pelayar moden (Chrome, Edge, Firefox, Safari). Semua skrip ialah skrip klasik dengan `defer`, jadi ia berfungsi pada `file://`. (Jika pelayar anda menyekat font tempatan pada `file://`, senarai font sistem digunakan.)

### 2. Atau jalankan pelayan statik tempatan

```powershell
# Dari folder git-slice
python -m http.server 8080
# atau
npx serve .
```

Kemudian buka `http://localhost:8080`.

> Clipboard API (butang **Tampal** dan **Salin pautan kongsi**) memerlukan konteks selamat — `https://` atau `localhost`. Jika tidak tersedia, GitSlice memaparkan mesej yang jelas dan anda boleh menampal dengan Ctrl+V.

---

## Deploy

GitSlice ialah laman statik sepenuhnya. Muat naik folder `git-slice/` (kecuali `tests/` jika anda mahu) ke mana-mana hosting statik:

- GitHub Pages
- Cloudflare Pages
- Netlify / Vercel (tanpa fungsi pelayan)
- Amazon S3 + CloudFront
- Firebase Hosting
- mana-mana pelayan web biasa (Nginx, Apache, Caddy)

Tiada konfigurasi khas diperlukan. HTTPS diperlukan untuk pemasangan PWA dan service worker (GitHub Pages, Vercel dan Cloudflare Pages menyediakannya automatik); HTTPS juga disyorkan supaya API clipboard berfungsi. Semua path adalah relatif, jadi laman boleh dihoskan pada akar domain atau dalam mana-mana subfolder.

**Fail yang perlu dihoskan:**

```
index.html
manifest.json
sw.js
icon-192.png
icon-512.png
icon-maskable-192.png
icon-maskable-512.png
apple-touch-icon.png
css/tokens.css
css/site.css
js/i18n.js
js/util.js
js/naming.js
js/github.js
js/smooth.js
js/app.js
vendor/fflate.js
assets/favicon.svg
assets/fonts/MonaSansVF.woff2
assets/fonts/MonaSansMonoVF.woff2
```

### Pasang sebagai aplikasi (PWA)

- **Android Chrome:** buka URL HTTPS dalam Chrome, tunggu service worker aktif, kemudian menu ⋮ → **Install app / Pasang aplikasi** (bukan sekadar *Add to Home screen*).
- **iPhone/iPad Safari:** Share → **Add to Home Screen**.
- **Desktop Chrome/Edge:** ikon install di hujung kanan address bar, atau menu → *Install GitSlice*.
- Bila dibuka dari ikon, aplikasi berjalan dalam mod `standalone` (tiada address bar atau bar pelayar).
- Untuk mengemas kini app shell yang di-cache selepas mengubah fail, naikkan `CACHE_NAME` dalam `sw.js` (contoh `gitslice-v2`).

---

## Cara guna

1. **Tampal pautan GitHub.** Contoh:
   - Folder: `https://github.com/pengguna/repo/tree/main/folder`
   - Fail: `https://github.com/pengguna/repo/blob/main/src/fail.py`
   - Repo penuh: `https://github.com/pengguna/repo`
   - Mentah: `https://raw.githubusercontent.com/pengguna/repo/main/folder/fail.txt`
2. **Pilih apa yang perlu.** Tanda/nyah-tanda fail atau folder, atau gunakan carian. Corak kecualian membuang fail yang tidak diingini sebelum ia diminta.
3. **Edit nama ZIP jika perlu.** Nama dicadangkan secara automatik tanpa `%20`; ruang dan aksara tidak sah dibersihkan.
4. **Muat turun ZIP.** ZIP dibina dalam pelayar dan dihantar ke folder muat turun anda.

### Corak kecualian

| Corak | Padanan |
| --- | --- |
| `node_modules` | mana-mana folder atau fail bernama `node_modules` pada mana-mana kedalaman |
| `*.min.js` | fail yang berakhir dengan `.min.js` di mana-mana |
| `docs/` | folder `docs` di akar repo sahaja |
| `/README.md` | `README.md` di akar repo sahaja |
| `src/*.js` | fail `.js` terus di dalam `src/` (bukan subfolder) |
| `**/*.test.js` | fail ujian pada mana-mana kedalaman |

Pisahkan corak dengan koma atau baris baharu. Padanan tidak sensitif huruf besar/kecil.

### Pautan kongsi

Butang **Salin pautan kongsi** menghasilkan:

```
https://laman-anda/?url=<pautan GitHub>&name=<nama-asas-zip>
```

- `name` — nama asas ZIP (tanpa `.zip`). Dibersihkan semula apabila dibuka.
- `root=0` — ditambah hanya apabila pilihan "Bungkus dalam folder akar" **tidak** ditanda. Jika tiada, nilai `true` digunakan.
- Membuka pautan kongsi hanya memuatkan pratonton; tiada muat turun automatik.
- Pautan kongsi tidak mengandungi token anda.

### Pilihan token GitHub

Token diperlukan untuk repo persendirian dan menaikkan kuota API daripada 60 kepada 5,000 permintaan sejam.

- Buat token *fine-grained* dengan kebenaran **Contents: Read-only**, atau token klasik dengan skop `repo`.
- Klik ikon kunci dalam pengepala, tampal token, tekan **Simpan token**. GitSlice mengesahkannya dengan `GET /user` sebelum menyimpan.
- Token disimpan dalam `localStorage` di bawah kunci `gitslice.token` dan hanya dihantar ke `api.github.com`, `raw.githubusercontent.com` dan `media.githubusercontent.com`.
- Sesiapa yang boleh menggunakan profil pelayar yang sama boleh melihat token itu. Kosongkan dengan **Buang token** selepas digunakan pada peranti bersama.

---

## Privasi & keselamatan

- **Tiada pelayan GitSlice.** Semua permintaan pergi terus dari pelayar anda ke GitHub.
- **Tiada analitik, iklan, pengesanan atau CDN.** Halaman dimuatkan tanpa sebarang permintaan luaran sehingga anda menekan **Semak** atau membuka pautan kongsi.
- **Tiada token dalam URL atau pautan kongsi.**
- **Pilihan anda disimpan setempat sahaja:** `gitslice.lang`, `gitslice.theme`, `gitslice.token`, `gitslice.root`.
- **ZIP dibina dalam memori pelayar** dan tidak pernah dimuat naik ke mana-mana pelayan.
- **Submodul Git tidak disertakan** dalam ZIP dan ditanda dengan jelas dalam senarai fail.
- **Fail LFS** diambil melalui `media.githubusercontent.com`.

---

## Had dan tingkah laku yang perlu diketahui

- **Kuota API GitHub:** 60 permintaan/jam tanpa token (setiap IP), 5,000/jam dengan token. Baris kuota di bawah alat menunjukkan baki dan masa set semula. Menyemak satu sasaran biasanya mengambil 2–4 permintaan.
- **Repositori sangat besar:** jika senarai pokok GitHub dipotong (`truncated`), GitSlice menggunakan Contents API sebagai sandaran, dihadkan sekitar 40 folder. Jika masih terlalu besar, ia berhenti dengan mesej yang jelas dan tidak memuat turun senarai yang tidak lengkap.
- **Carian:** paparan rata dihadkan kepada 300 padanan pertama dengan nota yang menerangkan jumlah sebenar; **Pilih semua** semasa carian aktif memilih semua padanan, bukan hanya 300 yang dipaparkan.
- **Auto-runtuh:** folder diruntutkan secara automatik apabila sasaran mempunyai lebih 40 fail aktif.
- **Saiz besar:** amaran pada 150 MB; pengesahan diperlukan melebihi 300 MB. ZIP dibina dalam memori, jadi had sebenar bergantung pada peranti anda.
- **Had muat turun:** 8 fail serentak, 2 cubaan semula setiap fail (jeda 400 ms kemudian 1,200 ms).
- **Arkib `codeload.github.com`/zipball tidak digunakan** kerana CORS; setiap fail diambil secara individu supaya pemilihan berfungsi.
- **Pelayar:** Chrome, Edge, Firefox dan Safari versi moden (perlu `fetch`, `AbortController`, `Dialog`, `URL.createObjectURL`).

---

## Ujian

Ujian unit menggunakan runner terbina dalam Node (disyorkan Node 20+):

```powershell
node --test tests/
```

Liputan semasa (34 ujian):

- `tests/naming.test.cjs` — pembersihan nama fail: nyahkod sekali, kebab-case, Unicode, emoji, aksara haram Windows, nama peranti terpelihara, pemotongan panjang, cadangan nama untuk folder/fail/akar.
- `tests/util.test.cjs` — penghurai URL GitHub, pembina URL, pemformatan saiz/masa, glob kecualian, pembinaan pokok fail.
- `tests/github.test.cjs` — klien GitHub dengan `fetch` olok-olok: penyelesaian sasaran akar/tree/blob/mentah, cabang dengan `/`, sandaran Contents apabila tree dipotong, had saiz, LFS, peraturan sandaran `fetchFile`, pengesahan token, pembatalan.

Ujian hujung-ke-hujung (pelayar sebenar, muat turun sebenar, kegagalan separa, batal, pautan kongsi, mudah alih) dijalankan secara manual terhadap API GitHub sebenar dan tidak disertakan dalam repo.

---

## Struktur projek

```
git-slice/
├─ index.html              # Halaman tunggal: hero, alat, ciri, cara guna, FAQ, footer
├─ manifest.json           # Manifest PWA (standalone, ikon, tema)
├─ sw.js                   # Service worker: app shell offline (cache gitslice-v1)
├─ icon-192.png            # Ikon PWA 192×192 (any)
├─ icon-512.png            # Ikon PWA 512×512 (any)
├─ icon-maskable-192.png   # Ikon maskable 192×192 (safe zone Android)
├─ icon-maskable-512.png   # Ikon maskable 512×512 (safe zone Android)
├─ apple-touch-icon.png    # Ikon iOS 180×180 (opaque)
├─ css/
│  ├─ tokens.css           # Token reka bentuk + @font-face Mona Sans (tempatan)
│  └─ site.css             # Susun atur, komponen, responsif, tema gelap
├─ js/
│  ├─ i18n.js              # Kamus BM + EN, atribut data-i18n, ganti bahasa
│  ├─ util.js              # URL GitHub, format, glob, pokok fail
│  ├─ naming.js            # Pembersihan nama fail pintar
│  ├─ github.js            # Klien REST GitHub, penyelesai sasaran, LFS, token
│  ├─ smooth.js            # Enjin smooth scroll roda (smoothEngine) + anchor
│  └─ app.js               # Pengawal UI, pokok fail, enjin muat turun, ZIP
├─ vendor/
│  ├─ fflate.js            # fflate 0.8.2 (MIT)
│  └─ fflate-LICENSE.txt
├─ assets/
│  ├─ favicon.svg
│  └─ fonts/               # Mona Sans VF + Mona Sans Mono VF (OFL 1.1) + lesen
├─ tests/                  # Ujian unit Node
├─ DESIGN.md               # Analisis reka bentuk GitHub (atribusi dikekalkan)
├─ RUJUKAN.md              # Rujukan, idea & perjalanan dari idea ke hasil akhir
├─ LICENSE                 # MIT
└─ README.md
```

---

## Peta jalan Fasa 2 (belum dibina)

Fasa 1 sengaja kekal statik sepenuhnya. Jika had kuota atau saiz menjadi masalah, Fasa 2 boleh menambah **Cloudflare Worker** pilihan sebagai proksi nipis:

| Titik akhir | Fungsi |
| --- | --- |
| `GET /tree?owner=&repo=&ref=&path=` | Senarai fail tanpa had 40 folder Contents API; cache di tepi. |
| `GET /file?owner=&repo=&ref=&path=` | Aliran fail (termasuk LFS) dengan sokongan `Range`. |
| `GET /archive?owner=&repo=&ref=&path=` | Strim arkib melalui `codeload.github.com` di pihak pelayan, kemudian tapis kepada folder yang dipilih. |

Faedah: had kadar yang lebih tinggi, repo persendirian tanpa mendedahkan token kepada pelayar (token disimpan sebagai rahsia Worker), dan muat turun satu permintaan untuk repo besar. Kos: perlu dihoskan, dasar privasi berubah kerana fail melalui pelayan, dan token Pengguna perlu diurus dengan teliti. Tiada satu baris pun kod Fasa 2 dimasukkan dalam repo ini.

---

## Rujukan & proses

[Dokumen rujukan penuh](RUJUKAN.md) merekodkan dari mana idea GitSlice datang dan bagaimana ia menjadi hasil sekarang:

- **Pembanding:** [DownGit](https://github.com/MinhasKamal/DownGit), [download-directory.github.io](https://github.com/download-directory/download-directory.github.io) dan [GitZip](https://gitzip.org/) — apa yang diambil, diubah dan sengaja ditolak (contoh: penapisan senyap fail tidak disalin; pautan kongsi membuka pratonton).
- **Reka bentuk:** [DESIGN.md — GitHub Analysis](https://getdesign.md/github/design-md) daripada getdesign.md; salinan dalam projek mengekalkan baris `analyzedBy` dan `license`.
- **Teknikal:** dokumentasi GitHub REST API, Git LFS, fflate, Mona Sans dan MDN untuk setiap API pelayar yang digunakan.
- **Perjalanan:** enam fasa dari idea, reka bentuk, seni bina, enjin muat turun, ujian (34 ujian unit + E2E Chrome headless) hingga dokumentasi.

---

## Kredit & lesen

- **Kod GitSlice:** MIT — lihat [LICENSE](LICENSE).
- **fflate** oleh Arjun Barrett: MIT — `vendor/fflate-LICENSE.txt`.
- **Mona Sans & Mona Sans Mono** oleh GitHub: SIL Open Font License 1.1 — `assets/fonts/MonaSans-LICENSE.txt`.
- **DESIGN.md:** analisis sistem reka bentuk GitHub daripada [getdesign.md](https://getdesign.md/github/design-md) (koleksi [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md)); baris `analyzedBy` dan `license` dikekalkan seperti yang diperlukan. GitSlice tidak bergabung dengan GitHub.
- Ikon: SVG sebaris yang dilukis sendiri dalam `index.html` (sprite `#i-*`).

Dibina dengan teliti oleh **Zahiruddin**, 2027.
