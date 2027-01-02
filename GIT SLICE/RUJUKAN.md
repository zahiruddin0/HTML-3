# Rujukan & Proses — Dari Idea ke Hasil Akhir

Dokumen ini merekodkan dari mana idea GitSlice datang, laman web dan dokumentasi yang dijadikan rujukan, dan bagaimana setiap idea itu bertukar menjadi ciri dalam hasil akhir. Semua pautan disemak pada 2 Januari 2027.

> GitSlice tidak bergabung dengan mana-mana projek atau syarikat yang dirujuk di bawah.

---

## 1. Idea asal: celah yang ditinggalkan GitHub

GitHub hanya menyediakan butang **Download ZIP** untuk keseluruhan repositori — tiada cara rasmi untuk memuat turun satu folder sahaja. Tiga alat sedia ada dijadikan pembanding:

| Alatan | Pautan | Apa yang dipelajari | Apa GitSlice buat berbeza |
| --- | --- | --- | --- |
| **DownGit** | [github.com/MinhasKamal/DownGit](https://github.com/MinhasKamal/DownGit) · [minhaskamal.github.io/DownGit](https://minhaskamal.github.io/DownGit/) | Pautan kongsi mengandungi `url`, `fileName` dan `rootDirectory`; `rootDirectory=false` membuang folder akar daripada ZIP — asal idea pilihan "Bungkus dalam folder akar". | Pautan kongsi guna query biasa `?url=&name=&root=0` (bukan hash `#/home?…`) dan **membuka pratonton**, bukan terus memuat turun. Nama fail tidak pernah mengandungi `%20`. |
| **download-directory.github.io** | [github.com/download-directory/download-directory.github.io](https://github.com/download-directory/download-directory.github.io) · [download-directory.github.io](https://download-directory.github.io/) | Parameter `url` dan `filename`; alat alternatif kepada GitZip dan DownGit "tanpa kekok". | (1) Pautan kongsi tidak memulakan muat turun secara automatik; (2) penapisan senyap fail yang namanya sepadan corak malware/virus/trojan **tidak disalin** — semua fail disenaraikan; (3) token kekal pilihan untuk repo awam. |
| **GitZip** | [gitzip.org](https://gitzip.org/) · [github.com/KinoLien/gitzip](https://github.com/KinoLien/gitzip) · [demo](https://kinolien.github.io/gitzip/) | Pilih item → muat turun; papan pemuka kemajuan; token untuk menaikkan had kadar API. | Kekal laman web statik tanpa extension pelayar; pemilih fail berbentuk pokok dengan carian dan corak kecualian. |

Hasilnya: satu laman statik yang mengambil kekuatan ketiga-tiganya — tanpa pelayan, tanpa akaun, tanpa muat turun yang tidak dijangka.

**Bukti dalam repo:** repositori DownGit sendiri digunakan sebagai bahan ujian hujung-ke-hujung sebenar — `MinhasKamal/DownGit/tree/master/app` dimuat turun menjadi `app.zip` dengan 5 fail di bawah `app/` (`app.js`, `site.css`, `home/home.html`, `home/home.js`, `home/down-git.js`).

---

## 2. Rujukan reka bentuk visual: DESIGN.md GitHub

Reka bentuk GitSlice berpandukan **DESIGN.md — GitHub Analysis** daripada getdesign.md:

- Halaman analisis: [getdesign.md/github/design-md](https://getdesign.md/github/design-md)
- Koleksi sumber terbuka: [github.com/VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) → [`design-md/github/DESIGN.md`](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/github/DESIGN.md)
- Salinan dalam projek: [`DESIGN.md`](DESIGN.md) — baris `analyzedBy` dan `license` dikekalkan seperti yang diperlukan oleh lesennya ([getdesign.md/license](https://getdesign.md/license))
- Laman yang ditiru gaya visualnya: [github.com](https://github.com) — grid kertas graf, bingkai zarah halus, satu hijau untuk aksi utama

| Idea daripada DESIGN.md | Pelaksanaan dalam GitSlice | Di mana |
| --- | --- | --- |
| Satu hijau `#08872b` untuk setiap aksi utama | `--primary: #08872b` untuk butang utama sahaja; `--primary-wash` untuk latar status lembut; `--primary-bright: #5fed83` dalam tema gelap | `css/tokens.css`, `css/site.css` |
| Kanvas putih (cerah) / hitam tulen (gelap) | `--canvas: #ffffff` dan `[data-theme="dark"] --canvas: #000000`; tema ikut sistem, boleh ditukar dan diingati | `css/tokens.css` |
| Bingkai grid & garisan zarah | Sel grid bingkai 1px (`--hairline`, `--grid-line`, `--hairline-strong`); tiada bayang — kedalaman melalui garisan | `css/site.css` |
| Mona Sans + Mona Sans Mono | Dihoskan sendiri: `assets/fonts/MonaSansVF.woff2`, `MonaSansMonoVF.woff2`; `--font-sans`, `--font-mono` | `css/tokens.css` |
| Skala jejari: sel 0, butang 6px, borang 8px, petak ikon 12px, pil penuh | Token `--r-md: 6px`, `--r-lg: 8px`, `--r-xl: 12px`, `--r-full: 9999px`; sel grid tanpa jejari | `css/tokens.css` |
| Kursor blok hijau pada eyebrow / label | Eyebrow dan penunjuk langkah berasaskan blok hijau (`--cursor`) | `css/site.css` |
| Ikon garis ringkas | Sprite SVG sebaris `#i-*` dilukis sendiri dalam `index.html` — tiada emoji, tiada CDN ikon | `index.html` |
| Huruf Mona Sans oleh GitHub | [github.com/github/mona-sans](https://github.com/github/mona-sans) — SIL Open Font License 1.1 | `assets/fonts/MonaSans-LICENSE.txt` |

---

## 3. Rujukan teknikal: API GitHub, pustaka dan API pelayar

### 3.1 GitHub REST API & Git LFS

| Keperluan | Rujukan | Digunakan dalam |
| --- | --- | --- |
| Senarai fail repo (rekursif) | GitHub REST — Git trees: `GET /repos/{owner}/{repo}/git/trees/{tree_sha}?recursive=1` · [docs.github.com/en/rest/git/trees](https://docs.github.com/en/rest/git/trees) | `fetchTree()` dalam `js/github.js`; medan `truncated` mencetuskan sandaran Contents API |
| Metadata repo & cabang lalai | GitHub REST — Repositories: `GET /repos/{owner}/{repo}` · [docs.github.com/en/rest/repos/repos](https://docs.github.com/en/rest/repos/repos) | `fetchRepoInfo()` dalam `js/github.js` |
| Sandaran pokok, fail tunggal, fail mentah | GitHub REST — Repository contents · [docs.github.com/en/rest/repos/contents](https://docs.github.com/en/rest/repos/contents) | `contentsGet()`, `contentsTree()`, `fetchViaContentsRaw()` (`Accept: application/vnd.github.raw+json`) |
| Had kadar & masa set semula | GitHub Docs — Rate limits for the REST API · [docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) | Header `x-ratelimit-remaining`, `x-ratelimit-limit`, `x-ratelimit-reset` dibaca setiap respons (`updateRate()`); 401/403/429/404/409/422/5xx dipetakan kepada mesej jelas (`throwApiError()`) |
| Token GitHub peribadi | GitHub Docs — Managing your personal access tokens · [docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) | Token *fine-grained* (Contents: Read-only) atau klasik (`repo`); disimpan dalam `localStorage` kunci `gitslice.token` |
| Pengesahan token | GitHub REST — Users: `GET /user` · [docs.github.com/en/rest/users/users](https://docs.github.com/en/rest/users/users) | `verifyToken()` mengesahkan token sebelum disimpan; token palsu ditolak (401) |
| Fail Git LFS | Git LFS pointer spec · [github.com/git-lfs/git-lfs/blob/main/docs/spec.md](https://github.com/git-lfs/git-lfs/blob/main/docs/spec.md) · GitHub Docs — About Git LFS · [docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage) · REST — Git LFS · [docs.github.com/en/rest/repos/lfs](https://docs.github.com/en/rest/repos/lfs) | `isLfsPointer()` mengesan pointer (`version https://git-lfs.github.com/spec/v1`, `oid sha256:…`, `size …`); `fetchBytesChecked()` mengambil media sebenar dari `media.githubusercontent.com` (dengan `Authorization: Bearer` jika ada token) |
| Ambil fail mentah | `raw.githubusercontent.com` | `fetchFile()` dalam `js/github.js`; jatuh balik ke Contents API (`Accept: application/vnd.github.raw+json`) apabila 401/403/404 dan ada token atau `ref` mengandungi `/` |

### 3.2 Pustaka & fail vendor

| Keperluan | Rujukan | Digunakan dalam |
| --- | --- | --- |
| ZIP dalam pelayar | fflate 0.8.2 · [github.com/101arrowz/fflate](https://github.com/101arrowz/fflate) · [dokumentasi](https://101arrowz.github.io/fflate/) — MIT | `vendor/fflate.js`; `zipSync` dalam `finishZip()` (`js/app.js`); `zipLevelFor()` guna paras 0 (simpan) untuk imej, arkib, media, font dan binari, paras 6 untuk teks |

### 3.3 API pelayar (rujukan MDN)

| Keperluan | Rujukan | Digunakan dalam |
| --- | --- | --- |
| Ambil data & batal muat turun | [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) · [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) | Enjin muat turun dalam `js/app.js`; butang **Batal** |
| Tampal / salin pautan kongsi | [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) | Butang **Tampal** dan **Salin pautan kongsi**; perlu konteks selamat (`https://` atau `localhost`), jika tiada dipaparkan mesej jelas |
| Dialog token | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) | `showModal()` untuk dialog token; Escape menutup, fokus awal pada medan token |
| Jana fail ZIP & cetus muat turun | [Blob](https://developer.mozilla.org/en-US/docs/Web/API/Blob) · [`URL.createObjectURL()`](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static) | `saveBlob()` dalam `js/app.js` |
| Simpan pilihan setempat | [`Window.localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) | Kunci `gitslice.lang`, `gitslice.theme`, `gitslice.token`, `gitslice.root` |
| Tulis pautan kongsi & kemas URL | [`history.replaceState()`](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) | Menulis `?url=&name=&root=0`; membuang parameter kongsi pada penghantaran borang biasa |
| Tema & gerakan ikut sistem | [`matchMedia()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) · [`prefers-color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme) · [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) | Tema awal & perubahan langsung; gerakan dikurangkan bila diminta |
| Kesan bahasa awal BM/EN | [`navigator.language`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/language) | `js/i18n.js` — BM (`ms`) default, EN jika pelayar Inggeris |
| Format nombor & masa ikut bahasa | [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) · [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat) | `js/util.js` — `ms-MY` / `en-US` untuk saiz fail, baki kuota dan masa set semula |
| Konsep CORS | [MDN — CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) | Sebab arkib `codeload.github.com` tidak diambil terus dari pelayar; setiap fail diambil individu melalui `raw.githubusercontent.com` / API |

### 3.4 Rujukan untuk penambahbaikan cadangan (belum dilaksana)

| Cadangan | Rujukan |
| --- | --- |
| ZIP async dalam Web Worker (elak UI tersekat semasa `zipSync`) | [MDN — Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) · [dokumentasi fflate](https://101arrowz.github.io/fflate/) (fungsi `zip` berasaskan panggilan balik) |

---

## 4. Perjalanan dari idea ke hasil akhir

### Fasa 1 — Matlamat dan kekangan

- Laman **statik sepenuhnya**: tiada pelayan, tiada pangkalan data, tiada langkah bina, tiada `npm install`.
- Tiada CDN, tiada analitik, tiada iklan, tiada pengesanan; tiada emoji sebagai ikon.
- Dwibahasa **BM + EN**, tema **cerah + gelap**, nama fail **tidak pernah `%20`**.
- Pautan kongsi membuka **pratonton**, tidak pernah memuat turun secara automatik.
- Jujur tentang kegagalan dan had; tidak menyalin penapisan senyap fail.

### Fasa 2 — Reka bentuk mengikut DESIGN.md

- Token warna, jenis huruf, jejari dan garisan dipindahkan dari `DESIGN.md` ke `css/tokens.css`; komponen, grid bingkai dan tema gelap dalam `css/site.css`.
- Mona Sans dan Mona Sans Mono dihoskan sendiri dalam `assets/fonts/`; ikon sebagai sprite SVG sebaris dalam `index.html`.
- Skrip boot kecil dalam `<head>` menetapkan tema dan bahasa sebelum halaman dilukis supaya tiada kilat tema yang salah.

### Fasa 3 — Seni bina tanpa pelayan

- Skrip klasik dengan `defer` — berfungsi pada `file://` dan di mana-mana hosting statik.
- Lima modul JS: `i18n.js` (kamus BM + EN), `util.js` (URL, format, glob, pokok), `naming.js` (pembersihan nama fail), `github.js` (klien REST, penyelesai sasaran, LFS, token), `app.js` (pengawal UI, pokok fail, enjin muat turun, ZIP).
- `vendor/fflate.js` v0.8.2 untuk ZIP; tiada kebergantungan lain.

### Fasa 4 — Enjin muat turun yang jujur

- 8 muat turun serentak, 2 cubaan semula setiap fail (jeda 400 ms kemudian 1,200 ms), batal melalui `AbortController`.
- Progres berdasarkan **bait sebenar**, kelajuan, dan nama fail semasa; amaran 150 MB; pengesahan diperlukan melebihi 300 MB.
- Panel kegagalan separa: *Cuba semula yang gagal* atau *Teruskan dengan yang berjaya*; respons lama diabaikan melalui pengawal jujukan `dlSeq`.
- ZIP dibina dalam pelayar; pilihan "Bungkus dalam folder akar" (default aktif); nama fail boleh diedit dengan pratonton `.zip` langsung; nama dicuci daripada aksara haram OS dan nama peranti Windows (`CON`, `LPT1`, …).

### Fasa 5 — Ujian dan pembaikan

- **34 ujian unit** (`node --test tests/`): `naming.test.cjs`, `util.test.cjs`, `github.test.cjs` (klien GitHub dengan `fetch` olok-olok, cabang dengan `/`, sandaran Contents, LFS, pengesahan token, pembatalan).
- **Ujian hujung-ke-hujung Chrome headless sebenar** (CDP): pemuatan asas & `file://`; aliran penuh dengan muat turun ZIP sebenar (`MinhasKamal/DownGit/tree/master/app` → `app.zip`, 5 fail); pautan kongsi; kegagalan separa disuntik (2/5 fail gagal, cubaan semula, teruskan tanpa fail gagal, batal); mudah alih 390 px & 320 px tanpa limpahan mendatar; repo besar `github/gitignore` (326 fail, 18 folder); keadaan visual gelap.
- **Pembaikan yang ditemui semasa ujian:**
  - Klien GitHub menggunakan `globalThis.fetch.bind(globalThis)` untuk `fetch` lalai.
  - Pautan kongsi menentukan pilihan folder akar daripada parameter (`root=0`), mengatasi tetapan tersimpan; muatan biasa kekal guna tetapan tersimpan.
  - Borang biasa membuang parameter kongsi melalui `replaceState`; URL tidak sah membersihkan parameter kongsi sebelum menghurai.
  - Kunci i18n `_one` untuk ayat tunggal/jamak (contoh: "1 file failed to download").
  - Semakan statik: semua ID `cacheEls` wujud dalam `index.html`, tiada ID pendua, semua ikon wujud dalam sprite, kamus BM/EN sepadan (220 kunci setiap satu).

### Fasa 6 — Dokumentasi dan hasil akhir

- `README.md` (BM), `LICENSE` (MIT), `DESIGN.md` dengan atribusi dikekalkan, dan `RUJUKAN.md` ini.
- Hasil akhir: laman statik tanpa langkah bina; sifar permintaan luaran dan sifar ralat konsol semasa dimuatkan; 34/34 ujian unit lulus; semua senario E2E lulus; muat turun sebenar menghasilkan ZIP yang betul.

---

## 5. Keputusan utama dan sebabnya

| Keputusan GitSlice | Alternatif yang ditolak | Sebab |
| --- | --- | --- |
| Pautan kongsi membuka pratonton | Terus muat turun apabila dibuka (DownGit, download-directory) | Pengguna sempat menyemak fail dan nama; tiada muat turun yang tidak dijangka |
| Query `?url=&name=&root=0` | Hash `#/home?url=&fileName=&rootDirectory=` (DownGit) | URL bersih dan mudah dikongsi; `root=0` hanya ditulis bila kotak folder akar tidak ditanda |
| Ambil setiap fail dari `raw.githubusercontent.com` / API | Arkib `codeload.github.com` | CORS menyekat arkib; pemilihan fail dan corak kecualian memerlukan pengambilan per fail |
| Senaraikan semua fail | Tapis senyap fail bernama malware/virus/trojan (download-directory) | Ketelusan: pengguna nampak semua fail dan memilih sendiri |
| Token pilihan | Token diwajibkan atau aliran OAuth extension (GitZip) | Repo awam terus berfungsi tanpa akaun; token hanya untuk kuota lebih tinggi dan repo peribadi |
| ZIP dibina dalam pelayar | Pelayan proksi | Tiada pelayan, tiada fail dimuat naik, privasi terpelihara |
| Tiada CDN, analitik atau ikon emoji | CDN fon/ikon, analitik | Privasi, kelajuan, berfungsi pada `file://` |
| Had jelas (300 carian, had 1,000 entri Contents) | Memotong senarai secara senyap | Pengguna tahu apa yang dipaparkan dan dipilih |

---

## 6. Senarai rujukan penuh

**Pembanding & idea**
- [MinhasKamal/DownGit](https://github.com/MinhasKamal/DownGit) — [laman DownGit](https://minhaskamal.github.io/DownGit/)
- [download-directory/download-directory.github.io](https://github.com/download-directory/download-directory.github.io) — [laman download-directory](https://download-directory.github.io/)
- [KinoLien/gitzip](https://github.com/KinoLien/gitzip) — [gitzip.org](https://gitzip.org/) — [demo](https://kinolien.github.io/gitzip/)

**Reka bentuk & font**
- [getdesign.md — GitHub Analysis](https://getdesign.md/github/design-md) — [lesen](https://getdesign.md/license)
- [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) — [design-md/github/DESIGN.md](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/github/DESIGN.md)
- [github/mona-sans](https://github.com/github/mona-sans) — [github.com](https://github.com)

**GitHub API & LFS**
- [GitHub REST API](https://docs.github.com/en/rest)
- [Git trees](https://docs.github.com/en/rest/git/trees) — [Repositories](https://docs.github.com/en/rest/repos/repos) — [Repository contents](https://docs.github.com/en/rest/repos/contents) — [Users](https://docs.github.com/en/rest/users/users)
- [Rate limits for the REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)
- [Managing personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- [About Git LFS](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage) — [REST — Git LFS](https://docs.github.com/en/rest/repos/lfs) — [Git LFS pointer spec](https://github.com/git-lfs/git-lfs/blob/main/docs/spec.md)

**Pustaka**
- [101arrowz/fflate](https://github.com/101arrowz/fflate) — [dokumentasi fflate](https://101arrowz.github.io/fflate/)

**MDN**
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) — [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) — [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [Blob](https://developer.mozilla.org/en-US/docs/Web/API/Blob) — [`URL.createObjectURL()`](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static)
- [`Window.localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) — [`history.replaceState()`](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState)
- [`matchMedia()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) — [`prefers-color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme) — [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [`navigator.language`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/language) — [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) — [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) — [Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
