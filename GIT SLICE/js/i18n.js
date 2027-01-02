/* GitSlice i18n — Bahasa Melayu (default) + English. No external requests. */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'gitslice.lang';
  var current = 'ms';
  var listeners = [];

  var DICT = {
    ms: {
      page_title: 'GitSlice — Muat turun folder GitHub sebagai ZIP bersih',
      meta_desc: 'Muat turun mana-mana folder, fail atau repo GitHub sebagai ZIP. Pilih fail, kecualikan corak, dan dapatkan nama fail bersih tanpa %20. Percuma, tanpa akaun untuk repo awam.',
      skip: 'Langkau ke alat',
      brand_aria: 'GitSlice — ke atas',
      nav_tool: 'Alat',
      nav_features: 'Ciri',
      nav_how: 'Cara guna',
      nav_faq: 'Soalan lazim',
      lang_aria: 'Pilih bahasa',
      lang_ms: 'BM',
      lang_en: 'EN',
      theme_aria: 'Tukar tema cerah atau gelap',
      token_aria: 'Tetapan token GitHub',

      hero_eyebrow: 'Alat muat turun folder GitHub',
      hero_title: 'Muat turun bahagian GitHub yang anda perlu sahaja.',
      hero_sub: 'Tampal pautan folder, fail atau repo. Pilih fail, kecualikan yang tak perlu, dan dapatkan ZIP dengan nama fail yang bersih — tiada %20, tiada kejutan.',
      url_label: 'Pautan GitHub',
      url_placeholder: 'Tampal pautan GitHub… contoh: github.com/pengguna/repo/tree/main/folder',
      paste: 'Tampal',
      check: 'Semak',
      meta_1: 'Tanpa akaun untuk repo awam',
      meta_2: 'Fail diproses dalam pelayar anda',
      meta_3: 'Sumber terbuka MIT',
      try_sample: 'Cuba contoh:',
      sample_aria: 'Cuba contoh repo MinhasKamal/DownGit folder app',

      tool_eyebrow: 'Alat',
      tool_title: 'Pilih apa yang perlu. Selebihnya tinggalkan.',
      tool_sub: 'Semak pautan dahulu. Tiada apa-apa dimuat turun sehingga anda tekan butang muat turun.',
      empty_title: 'Bersedia untuk mengiris repo?',
      empty_text: 'Tampal pautan folder, fail atau repo GitHub di atas. GitSlice akan membaca senarai fail, membiarkan anda pilih apa yang perlu, kemudian membungkusnya menjadi satu ZIP.',
      empty_step1: 'Tampal pautan GitHub, atau tekan “Cuba contoh”.',
      empty_step2: 'Semak fail, tapis corak yang tak perlu, dan edit nama ZIP.',
      empty_step3: 'Muat turun — ZIP dibina dalam pelayar anda.',
      loading_repo: 'Menyemak repositori…',
      loading_tree: 'Membaca senarai fail…',
      loading_sub: 'GitSlice sedang bercakap terus dengan API GitHub. Tiada apa-apa dimuat turun lagi.',
      loading_cancel: 'Batalkan',

      err_title: 'Tidak dapat meneruskan',
      err_empty_input: 'Masukkan pautan GitHub dahulu.',
      err_invalid_url: 'Pautan itu tidak dapat dibaca. Pastikan ia pautan GitHub yang lengkap.',
      err_invalid_host: 'Hanya pautan github.com dan raw.githubusercontent.com yang disokong.',
      err_unsupported_url: 'Pautan itu bukan folder, fail atau repo GitHub yang disokong. Guna pautan /tree/, /blob/ atau halaman repo sahaja.',
      err_repo_not_found: 'Repositori tidak dijumpai. Semak ejaan, atau tambah token jika ia repo persendirian.',
      err_not_found: 'Cabang, folder atau fail itu tidak dijumpai dalam repositori ini. Semak pautan atau cuba cabang lain.',
      err_empty_repo: 'Repositori ini kosong — tiada fail untuk dimuat turun.',
      err_rate_limit: 'Kuota API GitHub tanpa token sudah habis. Cuba lagi selepas {time}, atau tambah token GitHub untuk kuota 5,000 sejam.',
      err_rate_limit_token: 'Kuota API GitHub untuk token ini sudah habis. Cuba lagi selepas {time}.',
      err_bad_token: 'Token GitHub tidak sah atau sudah tamat. Kemas kini token anda untuk meneruskan.',
      err_forbidden: 'GitHub enggan memberikan akses kepada kandungan ini (akses terhad atau sekatan).',
      err_network: 'Rangkaian terganggu semasa menghubungi GitHub. Semak sambungan anda dan cuba lagi.',
      err_too_big: 'Repositori atau folder ini terlalu besar untuk disenaraikan tanpa had. Cuba pautan folder yang lebih kecil.',
      err_no_files: 'Tiada fail untuk dimuat turun.',
      err_lfs: 'Fail Git LFS ini tidak dapat diambil dari media.githubusercontent.com. Cuba lagi sebentar lagi.',
      err_generic: 'Ada sesuatu yang tidak kena. Cuba lagi.',
      err_zip: 'ZIP tidak dapat dibina. Cuba kurang fail atau muat turun semula fail yang gagal.',
      retry: 'Cuba lagi',
      add_token: 'Tambah token',

      repo_public: 'Repositori awam',
      repo_private: 'Repositori persendirian',
      repo_no_desc: 'Tiada penerangan untuk repositori ini.',
      repo_open: 'Buka di GitHub',
      target_label: 'Sasaran',
      target_root: 'seluruh repo',
      target_note_root: 'Akar repositori',
      target_note_dir: 'Folder',
      target_note_file: 'Fail tunggal',
      badge_private: 'Persendirian',
      badge_archived: 'Diarkibkan',
      stat_stars: 'Bintang',
      stat_branch: 'Cabang',
      stat_lang: 'Bahasa',
      stat_license: 'Lesen',

      search_label: 'Cari fail',
      search_placeholder: 'Tapis mengikut nama atau laluan…',
      exclude_label: 'Kecualikan corak',
      exclude_placeholder: 'cth. node_modules, *.min.js, docs/',
      exclude_hint: 'Tanpa “/”: sepadan di mana-mana. Dengan “/”: sepadan dari akar repo. Pisahkan dengan koma atau baris baharu.',
      select_all: 'Pilih semua',
      clear: 'Kosongkan',
      expand_all: 'Kembangkan semua',
      collapse_all: 'Runtutkan semua',
      copy_link: 'Salin pautan kongsi',
      copied: 'Pautan pratonton disalin. Membukanya akan memaparkan pratonton dahulu, bukan terus memuat turun.',
      copy_failed: 'Tidak dapat menyalin pautan. Salin dari bar alamat pelayar.',
      filter_note_excluded: '{n} fail disembunyikan oleh corak kecualian.',
      filter_note_excluded_one: '{n} fail disembunyikan oleh corak kecualian.',
      filter_note_trimmed: 'Menunjukkan {shown} daripada {total} padanan carian.',

      tree_col_name: 'Nama',
      tree_col_size: 'Saiz',
      no_matches_title: 'Tiada fail sepadan',
      no_matches_text: 'Cuba kata kunci lain, atau kosongkan carian dan corak kecualian.',
      no_files_title: 'Semua fail disembunyikan',
      no_files_text: 'Corak kecualian anda menapis semua fail dalam sasaran ini. Longgarkan corak untuk melihat fail semula.',
      submodule_badge: 'submodul',
      submodule_title: 'Submodul Git tidak disertakan dalam ZIP.',
      size_submodule: 'tidak disertakan',
      dir_meta: '{n} fail',
      dir_meta_one: '{n} fail',
      aria_expand: 'Kembangkan {name}',
      aria_collapse: 'Runtutkan {name}',
      aria_file_check: 'Pilih {name}',
      aria_dir_check: 'Pilih semua fail dalam {name}',

      filename_label: 'Nama fail ZIP',
      root_toggle: 'Bungkus dalam folder akar dalam ZIP',
      root_toggle_title: 'Jika ditanda, semua fail disimpan dalam satu folder bernama sama seperti fail ZIP.',
      fn_hint: 'Edit nama jika perlu. Ruang dan aksara tidak sah dibersihkan secara automatik.',
      sel_summary: '{selected} / {total} fail dipilih · {size}',
      sel_summary_one: '{selected} / {total} fail dipilih · {size}',
      sel_summary_none: 'Tiada fail dipilih',
      sel_warn: 'Pilihan melebihi 150 MB — mungkin lambat atau gagal pada peranti bermemori rendah.',
      download: 'Muat turun ZIP',
      confirm_big: 'Pilihan anda kira-kira {size}, melebihi 300 MB. Membina ZIP besar dalam pelayar mungkin perlahan atau kehabisan memori. Teruskan?',

      progress_prepare: 'Menyediakan…',
      progress_fetch: 'Memuat turun {done} / {total} fail',
      progress_fetch_one: 'Memuat turun {done} / {total} fail',
      progress_zip: 'Mengzip {n} fail…',
      progress_zip_one: 'Mengzip {n} fail…',
      again: 'Simpan semula ZIP',
      result_ok_title: 'ZIP sedia — {name}',
      result_ok_text: '{files} fail · {orig} asal → {zip} ZIP. Fail telah dihantar ke folder muat turun pelayar anda.',
      result_ok_text_one: '{files} fail · {orig} asal → {zip} ZIP. Fail telah dihantar ke folder muat turun pelayar anda.',
      result_fail_title: '{n} fail gagal dimuat turun',
      result_fail_title_one: '{n} fail gagal dimuat turun',
      result_fail_text: '{ok} fail berjaya dimuat turun. Cuba semula yang gagal, atau teruskan dengan fail yang sudah ada.',
      result_fail_text_one: '{ok} fail berjaya dimuat turun. Cuba semula yang gagal, atau teruskan dengan fail yang sudah ada.',
      retry_failed: 'Cuba semula {n} fail',
      continue_ok: 'Teruskan dengan {n} fail',
      continue_ok_one: 'Teruskan dengan {n} fail',
      result_cancel_title: 'Muat turun dibatalkan',
      result_cancel_text: 'Tiada fail disimpan. Pilihan anda masih ada — tekan “Muat turun ZIP” untuk cuba lagi.',

      token_title: 'Token akses GitHub',
      token_intro: 'Token diperlukan untuk repo persendirian dan menaikkan kuota API daripada 60 kepada 5,000 permintaan sejam. Untuk repo awam, ia pilihan sahaja.',
      token_step1: 'Buat fine-grained personal access token dengan kebenaran “Contents: Read-only” (atau classic token dengan skop repo).',
      token_step2: 'Tampal token di bawah dan tekan Simpan. GitSlice mengesahkannya terus dengan GitHub.',
      token_step3: 'Token disimpan dalam localStorage pelayar ini sahaja dan hanya dihantar ke api.github.com, raw.githubusercontent.com dan media.githubusercontent.com.',
      token_label: 'Personal access token',
      token_placeholder: 'github_pat_… atau ghp_…',
      token_placeholder_saved: 'Token disimpan — tampal token baharu untuk menggantikannya',
      token_show: 'Tunjukkan token',
      token_hide: 'Sembunyikan token',
      token_save: 'Simpan token',
      token_clear: 'Buang token',
      token_close: 'Tutup dialog token',
      token_status_none: 'Tiada token disimpan. Repo awam berfungsi tanpa token.',
      token_status_saved: 'Token disimpan dalam pelayar ini ({hint}).',
      token_status_checking: 'Mengesahkan token dengan GitHub…',
      token_status_valid: 'Token sah untuk @{login}. Disimpan dalam pelayar ini sahaja.',
      token_status_invalid: 'Token tidak sah atau sudah tamat (401). Token tidak disimpan.',
      token_status_network: 'Tidak dapat mengesahkan token kerana gangguan rangkaian. Token disimpan dan akan dicuba kemudian.',
      token_status_failed: 'Pengesahan gagal ({reason}). Token tidak disimpan.',
      token_status_removed: 'Token dibuang dari pelayar ini.',
      token_empty: 'Tampal token dahulu.',
      token_bad_format: 'Format token tidak sah. Token GitHub hanya mengandungi huruf, nombor dan garis bawah.',
      token_saved_toast: 'Token disimpan.',
      token_removed_toast: 'Token dibuang.',
      token_create: 'Cipta token GitHub',
      token_privacy: 'Token tidak pernah dihantar kepada kami — tiada pelayan GitSlice.',

      rate_anon: 'API GitHub tanpa token: {remaining}/{limit} baki · set semula {time}',
      rate_auth: 'API GitHub dengan token: {remaining}/{limit} baki · set semula {time}',
      rate_out_anon: 'Kuota API GitHub tanpa token habis · set semula {time}',
      rate_out_auth: 'Kuota API GitHub token habis · set semula {time}',
      paste_failed: 'Tidak dapat membaca papan klip. Tampal dengan Ctrl+V (⌘V pada Mac).',

      feat_eyebrow: 'Kenapa GitSlice',
      feat_title: 'Perkara kecil yang DownGit lupa.',
      feat_lead: 'Setiap keputusan dibina untuk satu tugas: mengambil sebahagian repo GitHub dengan cepat, bersih dan jujur tentang hadnya.',
      feat1_tag: '01 / Penamaan',
      feat1_title: 'Nama fail bersih, bukan %20',
      feat1_text: 'Setiap segmen URL disahkod sekali, ruang menjadi sengkang dan aksara haram dibuang. “Tugas%20Projek%20Python” menjadi tugas-projek-python.zip — selamat untuk Windows, macOS, Linux dan terminal.',
      feat2_tag: '02 / Pemilih fail',
      feat2_title: 'Pilih fail, bukan seluruh folder',
      feat2_text: 'Lihat pokok fail sebenar dengan saiz setiap fail. Tanda atau nyah tanda folder dengan kotak semak tiga keadaan, atau cari fail tertentu dahulu.',
      feat3_tag: '03 / Penapis',
      feat3_title: 'Kecualikan corak yang membazir',
      feat3_text: 'Buang node_modules, *.lock, *.min.js atau docs/ sebelum memuat turun. Fail yang sepadan disembunyikan dan tidak diminta dari GitHub, jadi ia lebih cepat dan lebih kecil.',
      feat4_tag: '04 / Akses',
      feat4_title: 'Repo awam terus jalan',
      feat4_text: 'Tiada akaun diperlukan untuk repo awam. Token GitHub pilihan membuka repo persendirian dan menaikkan kuota API daripada 60 kepada 5,000 permintaan sejam.',
      feat5_tag: '05 / Privasi',
      feat5_title: 'Tiada pelayan, tiada analitik',
      feat5_text: 'Semua pemprosesan berlaku dalam pelayar anda. Tiada CDN, tiada iklan, tiada pengesanan — pelayar bercakap terus dengan GitHub, dan token anda tidak pernah sampai kepada kami.',
      feat6_tag: '06 / Kongsi',
      feat6_title: 'Pautan kongsi yang beradab',
      feat6_text: 'Pautan kongsi membuka pratonton dahulu, bukan terus memuat turun secara senyap. Pilihan fail dan nama fail boleh disemak sebelum apa-apa disimpan.',

      how_eyebrow: 'Cara guna',
      how_title: 'Tiga langkah, tiada pemasangan.',
      how_lead: 'GitSlice ialah laman statik. Ia berfungsi di mana-mana hosting atau terus dari cakera — asalkan ada sambungan ke GitHub.',
      step1_title: 'Tampal pautan GitHub',
      step1_text: 'Salin pautan halaman repo, folder (/tree/) atau fail (/blob/) dari GitHub. Pautan mentah raw.githubusercontent.com juga diterima.',
      step2_title: 'Pilih dan kemaskan',
      step2_text: 'Semak senarai fail, tanda apa yang perlu, kecualikan corak yang tak berguna dan edit nama ZIP. Nama dicadangkan secara automatik tanpa %20.',
      step3_title: 'Muat turun ZIP',
      step3_text: 'GitSlice mengambil setiap fail yang dipilih, memampatkan yang boleh dimampatkan, dan menyimpan satu ZIP dengan folder akar yang kemas.',
      step_caption: 'Fail disimpan dalam folder akar yang sama namanya dengan ZIP (boleh dimatikan).',

      faq_eyebrow: 'Soalan lazim',
      faq_title: 'Jawapan jujur tentang had GitSlice.',
      faq_lead: 'Tiada janji ajaib. Ini yang anda perlu tahu sebelum bergantung pada GitSlice untuk kerja penting.',
      q1: 'Perlukah akaun atau token GitHub?',
      a1: 'Tidak untuk repo awam. Tanpa token, GitHub membenarkan 60 permintaan API sejam bagi setiap alamat IP; satu semakan biasanya menggunakan dua hingga empat permintaan. Token GitHub peribadi (disimpan dalam pelayar anda) menaikkan kuota kepada 5,000 sejam dan diperlukan untuk repo persendirian.',
      q2: 'Kenapa nama fail DownGit ada %20?',
      a2: 'URL mengekod ruang sebagai %20, dan alat lama terus menggunakan segmen URL itu sebagai nama fail. GitSlice menyahkod setiap segmen sekali sahaja, menukar ruang kepada sengkang, membuang aksara terlarang dan menyelamatkan nama terpelihara Windows seperti CON. Contohnya “Tugas%20Projek” menjadi tugas-projek.zip.',
      q3: 'Adakah fail saya dimuat naik ke pelayan GitSlice?',
      a3: 'Tidak. Tiada pelayan GitSlice dalam versi ini. Semua data diambil terus dari api.github.com, raw.githubusercontent.com dan media.githubusercontent.com ke dalam pelayar anda, kemudian ZIP dibina di peranti anda. Tiada analitik, iklan atau CDN pihak ketiga.',
      q4: 'Apakah had sebenar GitSlice?',
      a4: 'Repositori sangat besar yang senarai pokoknya dipotong oleh GitHub akan disemak melalui Contents API, terhad kepada kira-kira 40 folder. Jika masih terlalu besar, GitSlice berhenti dan memberitahu — ia tidak akan memuat turun senarai yang tidak lengkap secara senyap. Submodul dipaparkan tetapi tidak disertakan. Fail Git LFS diambil melalui media.githubusercontent.com. ZIP dibina dalam memori, jadi pilihan yang sangat besar terhad kepada memori peranti anda.',
      q5: 'Boleh guna untuk repo persendirian?',
      a5: 'Boleh, dengan token GitHub yang mempunyai akses baca kepada repo tersebut. Buat fine-grained token dengan kebenaran “Contents: Read-only”, atau classic token dengan skop repo. Token disimpan dalam localStorage dan hanya dihantar ke GitHub — tetapi ingat, sesiapa yang boleh menggunakan pelayar yang sama boleh melihatnya.',
      q6: 'Kenapa pautan kongsi tidak terus memuat turun?',
      a6: 'Pautan yang dimuat turun secara automatik boleh mengejutkan penerima dan menghabiskan kuota mereka tanpa persetujuan. Pautan kongsi GitSlice membuka pratonton berserta nama fail yang dicadangkan; penerima masih perlu menekan butang muat turun.',

      footer_tagline: 'Alat statik untuk mengambil sebahagian repo GitHub sebagai ZIP yang kemas. Tiada pelayan, tiada pengesanan, tiada %20.',
      footer_col_tool: 'Alat',
      footer_col_resources: 'Rujukan',
      footer_col_privacy: 'Privasi',
      footer_res_design: 'Sistem reka bentuk (DESIGN.md)',
      footer_res_fflate: 'fflate — pustaka ZIP',
      footer_res_font: 'Mona Sans oleh GitHub',
      footer_privacy_1: 'Tiada analitik atau iklan',
      footer_privacy_2: 'Tiada CDN masa jalan',
      footer_privacy_3: 'Token dalam pelayar anda sahaja',
      footer_legal: '© 2027 GitSlice · MIT · Tidak bergabung dengan GitHub, Inc.',
      footer_credit: 'Dibina dengan teliti oleh Zahiruddin'
    },

    en: {
      page_title: 'GitSlice — Download any GitHub folder as a clean ZIP',
      meta_desc: 'Download any GitHub folder, file or repo as a ZIP. Pick files, exclude patterns and get clean filenames without %20. Free, no account needed for public repos.',
      skip: 'Skip to tool',
      brand_aria: 'GitSlice — back to top',
      nav_tool: 'Tool',
      nav_features: 'Features',
      nav_how: 'How to',
      nav_faq: 'FAQ',
      lang_aria: 'Choose language',
      lang_ms: 'BM',
      lang_en: 'EN',
      theme_aria: 'Switch light or dark theme',
      token_aria: 'GitHub token settings',

      hero_eyebrow: 'GitHub folder downloader',
      hero_title: 'Download just the part of GitHub you need.',
      hero_sub: 'Paste a folder, file or repo link. Pick the files you want, exclude the noise and get a ZIP with a clean filename — no %20, no surprises.',
      url_label: 'GitHub link',
      url_placeholder: 'Paste a GitHub link… e.g. github.com/user/repo/tree/main/folder',
      paste: 'Paste',
      check: 'Check',
      meta_1: 'No account needed for public repos',
      meta_2: 'Files are processed in your browser',
      meta_3: 'MIT open source',
      try_sample: 'Try an example:',
      sample_aria: 'Try the MinhasKamal/DownGit app folder',

      tool_eyebrow: 'Tool',
      tool_title: 'Pick what you need. Leave the rest behind.',
      tool_sub: 'Check the link first. Nothing downloads until you press the download button.',
      empty_title: 'Ready to slice a repo?',
      empty_text: 'Paste a GitHub folder, file or repo link above. GitSlice reads the file list, lets you choose what matters, then packs it into one ZIP.',
      empty_step1: 'Paste a GitHub link, or press “Try an example”.',
      empty_step2: 'Review files, filter out noise and edit the ZIP name.',
      empty_step3: 'Download — the ZIP is built in your browser.',
      loading_repo: 'Checking the repository…',
      loading_tree: 'Reading the file list…',
      loading_sub: 'GitSlice is talking directly to the GitHub API. Nothing has been downloaded yet.',
      loading_cancel: 'Cancel',

      err_title: 'Could not continue',
      err_empty_input: 'Enter a GitHub link first.',
      err_invalid_url: 'That link could not be read. Make sure it is a complete GitHub link.',
      err_invalid_host: 'Only github.com and raw.githubusercontent.com links are supported.',
      err_unsupported_url: 'That link is not a supported GitHub folder, file or repo. Use /tree/, /blob/ or a repo page only.',
      err_repo_not_found: 'Repository not found. Check the spelling, or add a token if it is a private repo.',
      err_not_found: 'That branch, folder or file was not found in this repository. Check the link or try another branch.',
      err_empty_repo: 'This repository is empty — there are no files to download.',
      err_rate_limit: 'Your anonymous GitHub API quota is used up. Try again after {time}, or add a GitHub token for a 5,000/hour quota.',
      err_rate_limit_token: 'The GitHub API quota for this token is used up. Try again after {time}.',
      err_bad_token: 'The GitHub token is invalid or expired. Update your token to continue.',
      err_forbidden: 'GitHub refused access to this content (restricted access or a block).',
      err_network: 'The network dropped while contacting GitHub. Check your connection and try again.',
      err_too_big: 'This repository or folder is too large to list safely. Try a smaller folder link.',
      err_no_files: 'There are no files to download.',
      err_lfs: 'This Git LFS file could not be fetched from media.githubusercontent.com. Try again shortly.',
      err_generic: 'Something went wrong. Please try again.',
      err_zip: 'The ZIP could not be built. Try fewer files or download the failed ones again.',
      retry: 'Try again',
      add_token: 'Add token',

      repo_public: 'Public repository',
      repo_private: 'Private repository',
      repo_no_desc: 'No description for this repository.',
      repo_open: 'Open on GitHub',
      target_label: 'Target',
      target_root: 'whole repo',
      target_note_root: 'Repository root',
      target_note_dir: 'Folder',
      target_note_file: 'Single file',
      badge_private: 'Private',
      badge_archived: 'Archived',
      stat_stars: 'Stars',
      stat_branch: 'Branch',
      stat_lang: 'Language',
      stat_license: 'License',

      search_label: 'Search files',
      search_placeholder: 'Filter by name or path…',
      exclude_label: 'Exclude patterns',
      exclude_placeholder: 'e.g. node_modules, *.min.js, docs/',
      exclude_hint: 'Without “/”: matches anywhere. With “/”: matches from the repo root. Separate with commas or new lines.',
      select_all: 'Select all',
      clear: 'Clear',
      expand_all: 'Expand all',
      collapse_all: 'Collapse all',
      copy_link: 'Copy share link',
      copied: 'Preview link copied. Opening it shows a preview first, never an automatic download.',
      copy_failed: 'Could not copy the link. Copy it from the browser address bar.',
      filter_note_excluded: '{n} files hidden by exclude patterns.',
      filter_note_excluded_one: '{n} file hidden by exclude patterns.',
      filter_note_trimmed: 'Showing {shown} of {total} search matches.',

      tree_col_name: 'Name',
      tree_col_size: 'Size',
      no_matches_title: 'No matching files',
      no_matches_text: 'Try another keyword, or clear the search and exclude patterns.',
      no_files_title: 'All files are hidden',
      no_files_text: 'Your exclude patterns filter out every file in this target. Loosen the pattern to see files again.',
      submodule_badge: 'submodule',
      submodule_title: 'Git submodules are not included in the ZIP.',
      size_submodule: 'not included',
      dir_meta: '{n} files',
      dir_meta_one: '{n} file',
      aria_expand: 'Expand {name}',
      aria_collapse: 'Collapse {name}',
      aria_file_check: 'Select {name}',
      aria_dir_check: 'Select all files in {name}',

      filename_label: 'ZIP filename',
      root_toggle: 'Wrap files in a root folder inside the ZIP',
      root_toggle_title: 'When checked, every file is stored inside one folder named after the ZIP file.',
      fn_hint: 'Edit the name if you like. Spaces and invalid characters are cleaned automatically.',
      sel_summary: '{selected} / {total} files selected · {size}',
      sel_summary_one: '{selected} / {total} file selected · {size}',
      sel_summary_none: 'No files selected',
      sel_warn: 'Selection is over 150 MB — it may be slow or fail on low-memory devices.',
      download: 'Download ZIP',
      confirm_big: 'Your selection is about {size}, over 300 MB. Building a large ZIP in the browser can be slow or run out of memory. Continue?',

      progress_prepare: 'Preparing…',
      progress_fetch: 'Downloading {done} / {total} files',
      progress_fetch_one: 'Downloading {done} / {total} file',
      progress_zip: 'Zipping {n} files…',
      progress_zip_one: 'Zipping {n} file…',
      again: 'Save ZIP again',
      result_ok_title: 'ZIP ready — {name}',
      result_ok_text: '{files} files · {orig} original → {zip} ZIP. The file has been handed to your browser’s downloads folder.',
      result_ok_text_one: '{files} file · {orig} original → {zip} ZIP. The file has been handed to your browser’s downloads folder.',
      result_fail_title: '{n} files failed to download',
      result_fail_title_one: '{n} file failed to download',
      result_fail_text: '{ok} files downloaded successfully. Retry the failed ones, or continue with what already arrived.',
      result_fail_text_one: '{ok} file downloaded successfully. Retry the failed ones, or continue with what already arrived.',
      retry_failed: 'Retry {n} failed',
      continue_ok: 'Continue with {n} files',
      continue_ok_one: 'Continue with {n} file',
      result_cancel_title: 'Download cancelled',
      result_cancel_text: 'No file was saved. Your selection is still here — press “Download ZIP” to try again.',

      token_title: 'GitHub access token',
      token_intro: 'A token is needed for private repos and raises the API quota from 60 to 5,000 requests per hour. For public repos it is optional.',
      token_step1: 'Create a fine-grained personal access token with “Contents: Read-only” permission (or a classic token with the repo scope).',
      token_step2: 'Paste the token below and press Save. GitSlice verifies it directly with GitHub.',
      token_step3: 'The token is stored only in this browser’s localStorage and is sent only to api.github.com, raw.githubusercontent.com and media.githubusercontent.com.',
      token_label: 'Personal access token',
      token_placeholder: 'github_pat_… or ghp_…',
      token_placeholder_saved: 'Token saved — paste a new token to replace it',
      token_show: 'Show token',
      token_hide: 'Hide token',
      token_save: 'Save token',
      token_clear: 'Remove token',
      token_close: 'Close token dialog',
      token_status_none: 'No token saved. Public repos work without one.',
      token_status_saved: 'Token saved in this browser ({hint}).',
      token_status_checking: 'Verifying the token with GitHub…',
      token_status_valid: 'Token is valid for @{login}. Stored in this browser only.',
      token_status_invalid: 'Token is invalid or expired (401). The token was not saved.',
      token_status_network: 'Could not verify the token due to a network problem. The token was saved and will be tried later.',
      token_status_failed: 'Verification failed ({reason}). The token was not saved.',
      token_status_removed: 'Token removed from this browser.',
      token_empty: 'Paste a token first.',
      token_bad_format: 'Invalid token format. GitHub tokens contain only letters, digits and underscores.',
      token_saved_toast: 'Token saved.',
      token_removed_toast: 'Token removed.',
      token_create: 'Create a GitHub token',
      token_privacy: 'The token is never sent to us — there is no GitSlice server.',

      rate_anon: 'GitHub API without token: {remaining}/{limit} left · resets {time}',
      rate_auth: 'GitHub API with token: {remaining}/{limit} left · resets {time}',
      rate_out_anon: 'Anonymous GitHub API quota exhausted · resets {time}',
      rate_out_auth: 'Token GitHub API quota exhausted · resets {time}',
      paste_failed: 'Could not read the clipboard. Paste with Ctrl+V (⌘V on Mac).',

      feat_eyebrow: 'Why GitSlice',
      feat_title: 'The small things DownGit forgot.',
      feat_lead: 'Every choice serves one job: taking part of a GitHub repo quickly, cleanly and honestly about its limits.',
      feat1_tag: '01 / Naming',
      feat1_title: 'Clean filenames, not %20',
      feat1_text: 'Each URL segment is decoded once, spaces become hyphens and illegal characters are dropped. “Tugas%20Projek%20Python” becomes tugas-projek-python.zip — safe on Windows, macOS, Linux and in terminals.',
      feat2_tag: '02 / File picker',
      feat2_title: 'Pick files, not the whole folder',
      feat2_text: 'See the real file tree with each file’s size. Tick or untick folders through tri-state checkboxes, or search for a specific file first.',
      feat3_tag: '03 / Filters',
      feat3_title: 'Exclude patterns that waste time',
      feat3_text: 'Drop node_modules, *.lock, *.min.js or docs/ before downloading. Matching files disappear and are never requested from GitHub, so the download is faster and smaller.',
      feat4_tag: '04 / Access',
      feat4_title: 'Public repos just work',
      feat4_text: 'No account is needed for public repos. An optional GitHub token unlocks private repos and raises the API quota from 60 to 5,000 requests per hour.',
      feat5_tag: '05 / Privacy',
      feat5_title: 'No server, no analytics',
      feat5_text: 'Everything runs in your browser. No CDN, no ads, no tracking — your browser talks straight to GitHub, and your token never reaches us.',
      feat6_tag: '06 / Sharing',
      feat6_title: 'Share links with manners',
      feat6_text: 'A share link opens a preview first, never a silent automatic download. The file choices and filename can be reviewed before anything is saved.',

      how_eyebrow: 'How to',
      how_title: 'Three steps, nothing to install.',
      how_lead: 'GitSlice is a static site. It runs on any host or straight from disk — as long as GitHub is reachable.',
      step1_title: 'Paste a GitHub link',
      step1_text: 'Copy a repo, folder (/tree/) or file (/blob/) page link from GitHub. Raw raw.githubusercontent.com links also work.',
      step2_title: 'Select and tidy up',
      step2_text: 'Review the file list, tick what you need, exclude noise and edit the ZIP name. The suggested name is cleaned automatically, never %20.',
      step3_title: 'Download the ZIP',
      step3_text: 'GitSlice fetches each selected file, compresses what benefits from it, and saves one ZIP with a tidy root folder inside.',
      step_caption: 'Files are stored inside a root folder named after the ZIP (you can turn this off).',

      faq_eyebrow: 'FAQ',
      faq_title: 'Honest answers about GitSlice’s limits.',
      faq_lead: 'No magic promises. Here is what you should know before relying on GitSlice for important work.',
      q1: 'Do I need a GitHub account or token?',
      a1: 'Not for public repos. Without a token GitHub allows 60 API requests per hour per IP address; one check usually takes two to four requests. A personal GitHub token (stored in your browser) raises the quota to 5,000 per hour and is required for private repos.',
      q2: 'Why did DownGit filenames contain %20?',
      a2: 'URLs encode spaces as %20, and older tools copied that URL segment straight into the filename. GitSlice decodes each segment once, turns spaces into hyphens, drops illegal characters and rescues Windows reserved names such as CON. For example, “Tugas%20Projek” becomes tugas-projek.zip.',
      q3: 'Are my files uploaded to a GitSlice server?',
      a3: 'No. There is no GitSlice server in this version. Everything is fetched straight from api.github.com, raw.githubusercontent.com and media.githubusercontent.com into your browser, then the ZIP is built on your device. No analytics, ads or third-party CDNs.',
      q4: 'What are the real limits?',
      a4: 'Very large repositories whose tree listing GitHub truncates are checked through the Contents API, capped at about 40 folders. If that is still too large, GitSlice stops and tells you — it will not silently download an incomplete listing. Submodules are shown but not included. Git LFS files are fetched through media.githubusercontent.com. The ZIP is built in memory, so very large selections are limited by your device’s memory.',
      q5: 'Can I use it for private repos?',
      a5: 'Yes, with a GitHub token that can read the repo. Create a fine-grained token with “Contents: Read-only”, or a classic token with the repo scope. The token is kept in localStorage and sent only to GitHub — but remember, anyone who can use the same browser profile can see it.',
      q6: 'Why doesn’t a share link download immediately?',
      a6: 'Links that download automatically can surprise recipients and burn their quota without consent. A GitSlice share link opens a preview with the suggested filename; the recipient still has to press the download button.',

      footer_tagline: 'A static tool for taking part of a GitHub repo as a tidy ZIP. No server, no tracking, no %20.',
      footer_col_tool: 'Tool',
      footer_col_resources: 'References',
      footer_col_privacy: 'Privacy',
      footer_res_design: 'Design system (DESIGN.md)',
      footer_res_fflate: 'fflate — ZIP library',
      footer_res_font: 'Mona Sans by GitHub',
      footer_privacy_1: 'No analytics or ads',
      footer_privacy_2: 'No runtime CDN',
      footer_privacy_3: 'Token stays in your browser',
      footer_legal: '© 2027 GitSlice · MIT · Not affiliated with GitHub, Inc.',
      footer_credit: 'Crafted with care by Zahiruddin'
    }
  };

  function normalize(lang) {
    return lang && /^en/i.test(String(lang)) ? 'en' : 'ms';
  }

  function detect() {
    try {
      var saved = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      if (saved === 'ms' || saved === 'en') return saved;
    } catch (e) { /* storage may be blocked */ }
    var nav = (root.navigator && (root.navigator.language || (root.navigator.languages && root.navigator.languages[0]))) || 'ms';
    return /^ms/i.test(String(nav)) ? 'ms' : 'en';
  }

  function t(key, vars) {
    var table = DICT[current] || DICT.ms;
    var value = table[key];
    if (value == null) value = DICT.en[key];
    if (value == null) value = DICT.ms[key];
    if (value == null) return String(key);
    if (!vars) return value;
    return value.replace(/\{(\w+)\}/g, function (m, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m;
    });
  }

  function apply(rootEl) {
    var scope = rootEl || root.document;
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var spec = el.getAttribute('data-i18n-attr') || '';
      spec.split(',').forEach(function (pair) {
        var bits = pair.split(':');
        if (bits.length < 2) return;
        var attr = bits[0].trim();
        var key = bits.slice(1).join(':').trim();
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
  }

  function setLang(lang) {
    current = normalize(lang);
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, current);
    } catch (e) { /* ignore */ }
    if (root.document && root.document.documentElement) {
      root.document.documentElement.lang = current;
    }
    apply(root.document);
    listeners.forEach(function (fn) {
      try { fn(current); } catch (e) { /* keep listeners isolated */ }
    });
    return current;
  }

  function init() {
    current = detect();
    if (root.document && root.document.documentElement) {
      root.document.documentElement.lang = current;
    }
    apply(root.document);
    return current;
  }

  function getLang() {
    return current;
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  root.GS = root.GS || {};
  root.GS.i18n = {
    DICT: DICT,
    init: init,
    setLang: setLang,
    getLang: getLang,
    t: t,
    apply: apply,
    onChange: onChange,
    normalize: normalize
  };
})(typeof window !== 'undefined' ? window : globalThis);
