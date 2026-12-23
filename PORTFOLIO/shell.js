/* Shared shell for the secondary pages.
   Dipanggil dengan document.write semasa parsing -> loader hadir sebelum paint. */
(function () {
  "use strict";

  var NAV = [
    ["utama", "index.html", "Utama"],
    ["profil", "about.html", "Profil"],
    ["karya", "projects.html", "Karya"],
    ["galeri", "gallery.html", "Galeri"],
    ["pengalaman", "experience.html", "Eksperimen"],
    ["hubungi", "contact.html", "Hubungi"],
    ["asisten", "ai-assistant.html", "Asisten"]
  ];

  function navList() {
    return NAV.map(function (item) {
      return '<li><a class="navbar-link-item' + (item[0] === window.__SHELL_ACTIVE ? " is-active" : "") +
        '"' + (item[0] === window.__SHELL_ACTIVE ? ' aria-current="page"' : '') +
        ' href="' + item[1] + '"><span class="navbar-active-pill"></span><span class="nav-label">' +
        item[2] + "</span></a></li>";
    }).join("");
  }

  function mobileList() {
    return NAV.map(function (item) {
      return '<a' + (item[0] === window.__SHELL_ACTIVE ? ' class="is-active" aria-current="page"' : "") +
        ' href="' + item[1] + '">' + item[2] + '<i class="navbar-mobile-indicator"></i></a>';
    }).join("") +
      '<a class="navbar-mobile-cta" href="contact.html">Hubungi saya <span aria-hidden="true">↗</span></a>';
  }

  var LOADER =
    '<div id="loader" aria-hidden="true">' +
      '<div class="loader-dots"></div>' +
      '<div class="loader-row"><span><i></i> PEMBANGUN WEB &nbsp; / &nbsp; REKA BENTUK UI &nbsp; / &nbsp; AUTOMASI</span>' +
      '<span><i class="bar"></i><i class="bar soft"></i></span></div>' +
      '<div class="loader-center">' +
        '<svg class="loader-art" viewBox="0 0 640 400" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="slab1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd2d6" stop-opacity=".9"/><stop offset=".45" stop-color="#e2e5e9" stop-opacity=".55"/><stop offset="1" stop-color="#f3f4f6" stop-opacity="0"/></linearGradient>' +
            '<linearGradient id="slab2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd2d6" stop-opacity=".92"/><stop offset=".4" stop-color="#e2e5e9" stop-opacity=".55"/><stop offset="1" stop-color="#f3f4f6" stop-opacity="0"/></linearGradient>' +
            '<linearGradient id="slab1d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#303030" stop-opacity=".85"/><stop offset=".45" stop-color="#222222" stop-opacity=".5"/><stop offset="1" stop-color="#141414" stop-opacity="0"/></linearGradient>' +
            '<linearGradient id="slab2d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#303030" stop-opacity=".9"/><stop offset=".4" stop-color="#222222" stop-opacity=".5"/><stop offset="1" stop-color="#141414" stop-opacity="0"/></linearGradient>' +
            '<filter id="artshadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="-4" dy="18" stdDeviation="22" flood-color="#000000" flood-opacity=".08"/></filter>' +
          '</defs>' +
          '<g filter="url(#artshadow)"><g class="art-light"><polygon points="248,96 342,96 244,300 178,300" fill="url(#slab1)"/><polygon points="356,122 422,122 338,306 272,306" fill="url(#slab2)"/></g>' +
          '<g class="art-dark"><polygon points="248,96 342,96 244,300 178,300" fill="url(#slab1d)"/><polygon points="356,122 422,122 338,306 272,306" fill="url(#slab2d)"/></g></g>' +
        '</svg>' +
        '<h2 class="loader-name" id="loader-name" aria-label="ZAHIRUDDIN"></h2>' +
        '<p class="loader-sub">PORTFOLIO</p>' +
        '<div class="loader-track"><div class="loader-fill" id="loader-fill"></div></div>' +
        '<p class="loader-pct" id="loader-pct">MEMUAT 0%</p>' +
        '<p class="loader-warn">Sebahagian aset tempatan gagal dimuat. Laman tetap boleh diteruskan.</p>' +
        '<div class="loader-actions"><button type="button" id="loader-retry"><span>Coba lagi</span></button>' +
        '<button type="button" id="loader-continue"><span>Lanjutkan</span></button></div>' +
      '</div>' +
      '<div class="loader-row"><span>BINA &nbsp; / &nbsp; HALUS &nbsp; / &nbsp; SIAP</span><span>EST. 2026</span></div>' +
    '</div>';

  function top(active) {
    window.__SHELL_ACTIVE = active;
    return '' +
      '<script type="application/ld+json">' +
      '{"@context":"https://schema.org","@type":"Person","name":"Zahiruddin","jobTitle":"Pembangun laman luar talian (suka-suka)","description":"Portfolio peribadi: antara muka jelas, interaksi jujur, kod yang boleh diubah sendiri.","knowsAbout":["Reka bentuk antara muka","HTML","CSS","JavaScript","Canvas API","Three.js","Node.js","Cloudflare Workers","Chrome DevTools"],"sameAs":["https://github.com/zahiruddin0"]}' +
      '</script>' +
      '<a class="skip" href="#kandungan">Lompat ke kandungan</a>' +
      '<div class="ambient" aria-hidden="true"><div class="orb orb-a"></div><div class="orb orb-b"></div><div class="orb orb-c"></div></div>' +
      LOADER +
      '<header class="site-head navbar-root" data-navbar="true">' +
        '<div class="nav-shell navbar-container glass-surface">' +
          '<div class="navbar-content">' +
            '<a class="navbar-brand" href="index.html" aria-label="Zahiruddin — ke utama">' +
              '<span class="navbar-logo-icon"><img src="assets/ZAHIRUDDIN.jpg" alt=""></span>' +
              '<span class="navbar-brand-name">ZAHIRUDDIN</span>' +
            '</a>' +
            '<nav class="navbar-links" aria-label="Navigasi utama"><ul class="navbar-list">' + navList() + '</ul></nav>' +
            '<div class="nav-tools navbar-actions">' +
              '<button class="nav-icon navbar-icon-btn sound-icon" id="sound-toggle" type="button" aria-label="Matikan bunyi" aria-pressed="true" title="Bunyi"><span class="ico-on">♪</span><span class="ico-off">×</span></button>' +
              '<button class="nav-icon navbar-icon-btn" id="theme-toggle" type="button" aria-label="Tukar tema gelap atau terang" title="Tukar tema">' +
                '<svg class="ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
                '<svg class="ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
              '</button>' +
              '<a class="navbar-cta-btn" href="contact.html">Hubungi <span aria-hidden="true">↗</span></a>' +
              '<button class="nav-icon navbar-icon-btn menu-btn navbar-mobile-toggle" id="menu-btn" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="mobile-menu"><i></i><i></i><i></i></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<nav class="mobile-menu navbar-mobile-menu" id="mobile-menu" aria-label="Menu mudah alih">' +
          '<div class="navbar-mobile-inner">' + mobileList() + '</div>' +
        '</nav>' +
      '</header>';
  }

  function bottom() {
    return '' +
      '<footer class="site-foot"><div class="wrap">' +
        '<div class="foot-top"><div>' +
          '<p class="kicker">HUBUNGI SAYA</p>' +
          '<h2 class="foot-title">Mahu berbual pasal laman, reka bentuk atau apa-apa? Saya suka mendengarnya.</h2>' +
          '<p class="foot-copy">Laman luar talian yang saya bina untuk suka-suka — antara muka jelas, interaksi jujur, kod yang boleh diubah sendiri.</p>' +
        '</div><div>' +
          '<a class="btn" href="contact.html">Hubungi saya <span aria-hidden="true">↗</span></a>' +
          '<div class="foot-socials">' +
            '<a class="foot-social" href="https://github.com/zahiruddin0" target="_blank" rel="noopener" aria-label="GitHub"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg><span class="tip">GitHub</span></a>' +
            '<a class="foot-social" href="https://www.instagram.com/zahiruddin0/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg><span class="tip">Instagram</span></a>' +
            '<a class="foot-social" href="https://www.tiktok.com/@zahiruddin0" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.7 2h-3.1v13.1a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .9.1V9.4a5.7 5.7 0 1 0 4.9 5.6V8.1a6.5 6.5 0 0 0 3.8 1.2V6.2a3.7 3.7 0 0 1-3.8-4.2Z"/></svg><span class="tip">TikTok</span></a>' +
            '<a class="foot-social" href="https://www.facebook.com/zahiruddin0" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.5-3.92 3.77-3.92 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z"/></svg><span class="tip">Facebook</span></a>' +
            '<a class="foot-social" href="https://www.youtube.com/@zahiruddin0" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4L16 12l-6.4 3.6Z"/></svg><span class="tip">YouTube</span></a>' +
            '<a class="foot-social" href="https://x.com/zahiruddin0" target="_blank" rel="noopener" aria-label="X (Twitter)"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.3 22H3.2l7.3-8.4L2.8 2h6.4l4.5 5.9L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z"/></svg><span class="tip">X (Twitter)</span></a>' +
            '<a class="foot-social" href="https://t.me/zahiruddin0" target="_blank" rel="noopener" aria-label="Telegram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></svg><span class="tip">Telegram</span></a>' +
            '<a class="foot-social" href="https://www.linkedin.com/in/zahiruddin0/" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.45 2H3.55C2.7 2 2 2.7 2 3.55v16.9c0 .85.7 1.55 1.55 1.55h16.9c.85 0 1.55-.7 1.55-1.55V3.55C22 2.7 21.3 2 20.45 2ZM8 19H5V9.5h3V19Zm-1.5-12a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-4.6c0-1.1 0-2.5-1.6-2.5s-1.8 1.2-1.8 2.4V19h-3V9.5h2.9v1.3h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.5 2 3.5 4.6V19Z"/></svg><span class="tip">LinkedIn</span></a>' +
            '<a class="foot-social" href="mailto:zahiruddin0@gmail.com" aria-label="Emel"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></svg><span class="tip">Emel</span></a>' +
            '<a class="foot-social" href="gallery.html" aria-label="Galeri"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><span class="tip">Galeri</span></a>' +
          '</div>' +
        '</div></div>' +
        '<div class="foot-bottom">' +
          '<span>© <span data-year>2026</span> Zahiruddin. All rights reserved.</span>' +
          '<span><b>Dibina dengan tangan</b>, disemak semula dengan mata.</span>' +
          '<a href="index.html">Kembali ke atas ↑</a>' +
        '</div>' +
      '</div></footer>' +
      '<div class="pro-ticker" role="status" aria-label="Status bina laman"><div class="pro-ticker-track">' +
        '<div class="pro-ticker-seg"><b>KEMAS KINI 01.12.2026</b><i>◆</i><b>BUILD 2026.11</b><i>◆</i>137 FAIL<i>◆</i>0 REQUEST LUAR<i>◆</i>SEMAK CHROME + EDGE<i>◆</i><b>21 KARYA</b><i>◆</i>7 HALAMAN<i>◆</i>0 KLIEN<i>◆</i>0 SIJIL<i>◆</i><b>✓ OFFLINE-FIRST</b><i>◆</i><b>✓ TIADA TRACKING</b><i>◆</i><b>✓ REDUCED-MOTION READY</b><i>◆</i></div>' +
        '<div class="pro-ticker-seg" aria-hidden="true"><b>KEMAS KINI 01.12.2026</b><i>◆</i><b>BUILD 2026.11</b><i>◆</i>137 FAIL<i>◆</i>0 REQUEST LUAR<i>◆</i>SEMAK CHROME + EDGE<i>◆</i><b>21 KARYA</b><i>◆</i>7 HALAMAN<i>◆</i>0 KLIEN<i>◆</i>0 SIJIL<i>◆</i><b>✓ OFFLINE-FIRST</b><i>◆</i><b>✓ TIADA TRACKING</b><i>◆</i><b>✓ REDUCED-MOTION READY</b><i>◆</i></div>' +
      '</div></div>' +
      '<div class="z-mascots" aria-hidden="true"><div class="z-mascot z-mascot-a" data-mascot="0"><span class="z-mascot-bubble" data-mascot-bubble></span><span class="z-mascot-inner" data-mascot-flip><span class="z-mascot-body"><i class="z-mascot-eye e1"></i><i class="z-mascot-eye e2"></i><i class="z-mascot-mark">◈</i></span><i class="z-mascot-leg l1"></i><i class="z-mascot-leg l2"></i></span><i class="z-mascot-shadow"></i><i class="z-mascot-alert">!</i></div><div class="z-mascot z-mascot-b" data-mascot="1"><span class="z-mascot-bubble" data-mascot-bubble></span><span class="z-mascot-inner" data-mascot-flip><span class="z-mascot-body"><i class="z-mascot-eye e1"></i><i class="z-mascot-eye e2"></i><i class="z-mascot-mark">✦</i></span><i class="z-mascot-leg l1"></i><i class="z-mascot-leg l2"></i></span><i class="z-mascot-shadow"></i><i class="z-mascot-alert">!</i></div></div>' +
      '<div class="z-target-cursor" aria-hidden="true"><div class="z-target-cursor-rotor"><span class="z-target-cursor-corner z-tl"></span><span class="z-target-cursor-corner z-tr"></span><span class="z-target-cursor-corner z-br"></span><span class="z-target-cursor-corner z-bl"></span></div><span class="z-target-cursor-dot"></span></div>' +
      '<script src="script-v11.js"></script>';
  }

  window.Shell = { top: top, bottom: bottom };
})();
