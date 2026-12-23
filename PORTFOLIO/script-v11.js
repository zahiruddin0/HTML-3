/* =========================================================
   ZAHIRUDDIN — interaction layer
   Vanilla JS, classic script. Tiada fetch, tiada module,
   tiada dependency luar. Semua sesuai untuk file://.
   ========================================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PROJEK = [
    { tajuk: "CALENDER 2026", kategori: "Kalendar", grup: "Kalendar", desc: "Laman kalendar Malaysia untuk tahun 2026 — rujukan tarikh yang mudah dibaca.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://malaysia-calender-2026.vercel.app/" },
    { tajuk: "RADIO MALAYSIA VERSI GELAP", kategori: "Radio", grup: "Radio", desc: "Laman radio Malaysia versi gelap, selesa dilihat lama.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://radio-malaysia-dark.vercel.app/" },
    { tajuk: "WAKTU SOLAT MALAYSIA 2026", kategori: "Waktu", grup: "Islam", desc: "Jadual waktu solat Malaysia 2026 untuk rujukan harian.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://waktu-solat-malaysia-2026.vercel.app/" },
    { tajuk: "PASSWORD GENERATOR", kategori: "Alat", grup: "Alat", desc: "Penjana kata laluan yang menghasilkan kombinasi rawak dengan cepat.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://password-generator-zahir.vercel.app/" },
    { tajuk: "RADIO MALAYSIA VERSI TERANG", kategori: "Radio", grup: "Radio", desc: "Laman radio Malaysia dalam versi terang — sama tujuan, nada yang lebih cerah.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://radio-malaysia.vercel.app/" },
    { tajuk: "MILLAGE MINYAK", kategori: "Kira", grup: "Kira", desc: "Laman kiraan penggunaan minyak berdasarkan perjalanan.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://millage-minyak.vercel.app/" },
    { tajuk: "JADUAL BERBUKA PUASA 2026", kategori: "Jadual", grup: "Islam", desc: "Jadual waktu berbuka puasa 2026 untuk rujukan sepanjang bulan Ramadan.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://jadual-berbuka-puasa.vercel.app/" },
    { tajuk: "PASSPORT MALAYSIA", kategori: "Alat", grup: "Alat", desc: "Alat ringkas berkaitan pasport Malaysia.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://passport-malaysia.vercel.app/" },
    { tajuk: "HARI RAYA", kategori: "Laman", grup: "Laman", desc: "Laman bertema Hari Raya dengan paparan ringkas dan sesuai dikongsi.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://hari-raya.vercel.app/" },
    { tajuk: "MALAYSIA CALENDER 2025", kategori: "Kalendar", grup: "Kalendar", desc: "Laman kalendar Malaysia untuk tahun 2025.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://malaysia-calender-2025.vercel.app/" },
    { tajuk: "GET CODE", kategori: "Alat", grup: "Alat", desc: "Alat ringkas untuk mendapatkan kod dengan pantas.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://get-code-1.vercel.app/" },
    { tajuk: "MALAYSIA CALENDER 2022", kategori: "Kalendar", grup: "Kalendar", desc: "Laman kalendar Malaysia untuk tahun 2022.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://malaysia-calender-2022.vercel.app/" },
    { tajuk: "MALAYSIA CALENDER 2023", kategori: "Kalendar", grup: "Kalendar", desc: "Laman kalendar Malaysia untuk tahun 2023.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://malaysia-calender-2023.vercel.app/" },
    { tajuk: "PRAMLEE INFLASI", kategori: "Kira", grup: "Kira", desc: "Laman kiraan kadar inflasi dan perubahan nilai wang.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://pramlee-inflasi.vercel.app/" },
    { tajuk: "SS WEB", kategori: "Laman", grup: "Laman", desc: "Laman web ringkas yang dibina sebagai eksperimen antara muka.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://ss-web-1.vercel.app/" },
    { tajuk: "TEMP STORY IG", kategori: "Alat", grup: "Alat", desc: "Alat untuk sediakan story Instagram sementara.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://temp-story-ig.vercel.app/" },
    { tajuk: "WINRATE CALCULATOR ML", kategori: "Kira", grup: "Kira", desc: "Kalkulator kadar kemenangan untuk Mobile Legends.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://winrate-calculator-ml.vercel.app/" },
    { tajuk: "START PAGE", kategori: "Laman", grup: "Laman", desc: "Halaman mula peribadi dengan susunan pautan yang mudah dicapai.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://start-page-zahir.vercel.app/" },
    { tajuk: "MALAYSIA CALENDER 2027", kategori: "Kalendar", grup: "Kalendar", desc: "Laman kalendar Malaysia untuk tahun 2027.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://malaysia-calender-2027.vercel.app/" },
    { tajuk: "PTA", kategori: "Laman", grup: "Laman", desc: "Laman PTA yang dibina sebagai eksperimen antara muka.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Vercel"], url: "https://pta7.vercel.app/" },
    { tajuk: "PRINT", kategori: "Alat", grup: "Alat", desc: "Laman cetak buku yang dijalankan melalui Cloudflare Workers.", ciri: ["Laman sebenar, dibuka melalui pautan","Dibina untuk suka-suka"], stack: ["Cloudflare Workers"], url: "https://print-book.zahiruddin.workers.dev/" },
  ];
  var LOGOS = [
    { c: "#d4af37", d: "<rect x=\"28\" y=\"28\" width=\"40\" height=\"40\" rx=\"6\"/><path d=\"M28 40h40M38 22v12M58 22v12\"/><path d=\"M37 50h4M47 50h4M57 50h4M37 60h4M47 60h4\"/>" },
    { c: "#b388ff", d: "<rect x=\"22\" y=\"40\" width=\"52\" height=\"30\" rx=\"6\"/><circle cx=\"42\" cy=\"55\" r=\"8\"/><path d=\"M62 48h7M62 60h7M70 40 80 26\"/><circle cx=\"80\" cy=\"26\" r=\"2\"/>" },
    { c: "#4dd0e1", d: "<circle cx=\"48\" cy=\"48\" r=\"20\"/><path d=\"M48 34v15l10 6M48 16v6M48 74v6M16 48h6M74 48h6\"/>" },
    { c: "#ffb74d", d: "<circle cx=\"36\" cy=\"38\" r=\"12\"/><path d=\"M45 47 72 74M64 66l7-7M58 60l7-7\"/>" },
    { c: "#ffd54f", d: "<rect x=\"24\" y=\"42\" width=\"44\" height=\"26\" rx=\"6\"/><circle cx=\"40\" cy=\"55\" r=\"7\"/><path d=\"M60 50h5M60 60h5M76 38a22 22 0 0 1 0 34M82 30a32 32 0 0 1 0 50\"/>" },
    { c: "#81c784", d: "<path d=\"M48 20c8 12 18 22 18 34a18 18 0 0 1-36 0c0-12 10-22 18-34z\"/><path d=\"M36 56h24M48 44v24\"/>" },
    { c: "#4db6ac", d: "<path d=\"M52 22A20 20 0 1 0 52 62A16 16 0 1 1 52 22Z\"/><path d=\"M24 68h48M24 76h32M24 84h40\"/>" },
    { c: "#64b5f6", d: "<rect x=\"28\" y=\"20\" width=\"40\" height=\"56\" rx=\"6\"/><path d=\"M36 34h24M36 44h24M36 54h16\"/><circle cx=\"56\" cy=\"64\" r=\"4\"/>" },
    { c: "#f06292", d: "<path d=\"M52 18A18 18 0 1 0 52 54A14 14 0 1 1 52 18Z\"/><path d=\"M48 56 60 72 48 86 36 72Z\"/>" },
    { c: "#e0b64a", d: "<rect x=\"24\" y=\"26\" width=\"40\" height=\"40\" rx=\"6\"/><path d=\"M32 18h36a6 6 0 0 1 6 6v36\"/><path d=\"M24 40h40M34 50h4M44 50h4M54 50h4\"/>" },
    { c: "#90a4ae", d: "<path d=\"M36 32 20 48l16 16M60 32l16 16-16 16M54 26 42 70\"/>" },
    { c: "#ba68c8", d: "<rect x=\"26\" y=\"26\" width=\"44\" height=\"44\" rx=\"6\"/><path d=\"M26 40h44M36 20v12M60 20v12\"/><circle cx=\"48\" cy=\"56\" r=\"7\"/>" },
    { c: "#7986cb", d: "<rect x=\"26\" y=\"26\" width=\"44\" height=\"44\" rx=\"6\"/><path d=\"M26 40h44M36 20v12M60 20v12\"/><path d=\"M36 52h8M36 62h8M52 52h8M52 62h8\"/>" },
    { c: "#ff8a65", d: "<path d=\"M24 72V52M40 72V42M56 72V34M72 72V26\"/><path d=\"M24 32 44 22 60 28 76 14\"/><path d=\"M68 14h8v8\"/>" },
    { c: "#26c6da", d: "<rect x=\"20\" y=\"26\" width=\"56\" height=\"44\" rx=\"6\"/><path d=\"M20 40h56\"/><circle cx=\"30\" cy=\"33\" r=\"2\"/><circle cx=\"38\" cy=\"33\" r=\"2\"/><circle cx=\"46\" cy=\"33\" r=\"2\"/><path d=\"M32 52h32M32 60h20\"/>" },
    { c: "#e57373", d: "<rect x=\"30\" y=\"16\" width=\"36\" height=\"64\" rx=\"10\"/><circle cx=\"48\" cy=\"38\" r=\"8\"/><path d=\"M38 60h20M38 68h12M72 20v8M68 24h8\"/>" },
    { c: "#9575cd", d: "<circle cx=\"48\" cy=\"48\" r=\"22\"/><circle cx=\"48\" cy=\"48\" r=\"12\"/><circle cx=\"48\" cy=\"48\" r=\"3\" fill=\"currentColor\"/><path d=\"M64 32 78 18M70 18h8v8\"/>" },
    { c: "#ffd54f", d: "<rect x=\"24\" y=\"24\" width=\"20\" height=\"20\" rx=\"4\"/><rect x=\"52\" y=\"24\" width=\"20\" height=\"20\" rx=\"4\"/><rect x=\"24\" y=\"52\" width=\"20\" height=\"20\" rx=\"4\"/><rect x=\"52\" y=\"52\" width=\"20\" height=\"20\" rx=\"4\" fill=\"currentColor\" opacity=\".65\"/>" },
    { c: "#d4af37", d: "<rect x=\"26\" y=\"26\" width=\"44\" height=\"44\" rx=\"6\"/><path d=\"M26 40h44M36 20v12M60 20v12\"/><rect x=\"42\" y=\"48\" width=\"12\" height=\"12\" rx=\"3\" fill=\"currentColor\" opacity=\".7\"/>" },
    { c: "#a5d6a7", d: "<circle cx=\"24\" cy=\"34\" r=\"8\"/><circle cx=\"72\" cy=\"34\" r=\"8\"/><circle cx=\"48\" cy=\"66\" r=\"8\"/><path d=\"M31 39 42 60M65 39 54 60M32 34h32\"/>" },
    { c: "#b0bec5", d: "<path d=\"M30 34V20h36v14\"/><rect x=\"20\" y=\"34\" width=\"56\" height=\"28\" rx=\"6\"/><path d=\"M30 56h36v18H30z\"/><circle cx=\"68\" cy=\"43\" r=\"2\" fill=\"currentColor\"/>" },
  ];

  function logoFor(p, size) {
    var i = PROJEK.indexOf(p);
    var L = LOGOS[i < 0 ? 0 : i];
    var s = size || 112;
    return '<span aria-hidden="true" style="display:grid;place-items:center;flex:none;color:' + L.c + '">' +
      '<svg viewBox="0 0 96 96" width="' + s + '" height="' + s + '" focusable="false">' +
      '<rect x="8" y="8" width="80" height="80" rx="22" fill="currentColor" opacity=".12"/>' +
      '<rect x="8" y="8" width="80" height="80" rx="22" fill="none" stroke="currentColor" opacity=".5" stroke-width="2"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + L.d + '</g>' +
      '</svg></span>';
  }
  var KEMAHIRAN_A = ["HTML", "CSS", "JavaScript", "Antara Muka", "Reka Bentuk UI", "Animasi", "Responsif"];
  var KEMAHIRAN_B = ["Accessibility", "Sistem Reka Bentuk", "LocalStorage", "SVG", "Git", "GitHub", "Offline-first"];
  var TEK = [
    { id: "hadapan", label: "Hadapan", items: [
      ["React", "react"], ["JavaScript", "javascript"], ["HTML5", "html5"],
      ["CSS3", "css3"], ["Font Awesome", "fontawesome"],
      ["Three.js", "threejs"], ["Canvas API", "canvas2d"]
    ] },
    { id: "belakang", label: "Belakang & Data", items: [
      ["Python", "python"], ["PHP", "php"], ["MySQL", "mysql"],
      ["Supabase", "supabase"], ["Firebase", "firebase"], ["XAMPP", "xampp"],
      ["Cloudflare Workers", "cloudflare"]
    ] },
    { id: "alat", label: "Alat & DevOps", items: [
      ["Git", "git"], ["GitHub", "github"], ["Vite", "vite"], ["Vercel", "vercel"],
      ["Node.js", "nodejs"], ["Chrome DevTools", "cdp"]
    ] }
  ];

  /* ---- Tech stack tambahan: 5 betul + 5 "sedang diteroka" ---- */
  var TEK_EXPLORE = [
    { id: "diteroka", label: "Sedang diteroka", items: [
      ["TypeScript", "typescript"], ["Tailwind CSS", "tailwind"],
      ["PostgreSQL", "postgresql"], ["Docker", "docker"],
      ["GitHub Actions", "actions"], ["Figma", "figma"],
      ["Playwright", "playwright"], ["ESLint", "eslint"]
    ] }
  ];
  var TEK_INLINE = {
    threejs: { c: "#7B7FD4", d: '<path d="M32 8 10 48 54 48Z"/><path d="M32 8v32M10 48l22-8 22 8"/>' },
    canvas2d: { c: "#66BB6A", d: '<rect x="9" y="9" width="46" height="46" rx="7"/><path d="M9 24h46M9 39h46M24 9v46M39 9v46"/><circle cx="42" cy="42" r="3" fill="currentColor" stroke="none"/>' },
    cloudflare: { c: "#F6821F", d: '<path d="M18 44h28a10 10 0 0 0 1-20 14 14 0 0 0-26-3 11 11 0 0 0-3 23Z"/><path d="m35 29-9 15h8l-4 12 12-17h-8z" fill="currentColor" stroke="none"/>' },
    nodejs: { c: "#68A063", d: '<path d="M32 6 54 19v26L32 58 10 45V19Z"/><path d="M24 25v15c0 4 8 4 8 0v-3"/><path d="M38 25h6v15M38 33h6"/>' },
    cdp: { c: "#4285F4", d: '<circle cx="32" cy="32" r="9"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M20 44l-6 6"/>' },
    typescript: { c: "#3178C6", d: '<rect x="7" y="7" width="50" height="50" rx="8"/><path d="M18 26h14M25 26v18"/><path d="M36 26h12M42 26v18"/>' },
    tailwind: { c: "#38BDF8", d: '<path d="M14 30c4-10 10-15 18-15 12 0 12 13 20 13 4 0 7-2 9-6-4 10-10 15-18 15-12 0-12-13-20-13-4 0-7 2-9 6Z"/><path d="M8 42c4-10 10-15 18-15 12 0 12 13 20 13 4 0 7-2 9-6-4 10-10 15-18 15-12 0-12-13-20-13-4 0-7 2-9 6Z"/>' },
    postgresql: { c: "#336791", d: '<ellipse cx="32" cy="18" rx="19" ry="7"/><path d="M13 18v28c0 4 9 7 19 7s19-3 19-7V18"/><path d="M13 32c0 4 9 7 19 7s19-3 19-7"/>' },
    docker: { c: "#2496ED", d: '<rect x="10" y="30" width="12" height="12" rx="2"/><rect x="26" y="30" width="12" height="12" rx="2"/><rect x="42" y="30" width="12" height="12" rx="2"/><rect x="26" y="16" width="12" height="12" rx="2"/><path d="M6 47c8 6 44 6 52 0"/>' },
    actions: { c: "#2088FF", d: '<circle cx="23" cy="23" r="8"/><path d="M23 9v4M23 33v4M9 23h4M33 23h4M13 13l3 3M30 30l3 3M33 13l-3 3M16 30l-3 3"/><rect x="36" y="36" width="20" height="20" rx="4"/><path d="m42 41 9 5-9 5z" fill="currentColor" stroke="none"/>' }
    , figma: { c: "#F24E1E", d: '<path d="M27 8h10v14H27a7 7 0 1 1 0-14Z"/><path d="M37 8h10a7 7 0 1 1 0 14H37z"/><path d="M27 22h10v14H27a7 7 0 1 1 0-14Z"/><circle cx="44" cy="29" r="7"/><path d="M27 36h10v7a7 7 0 1 1-10-7Z"/>' }
    , playwright: { c: "#45BA4B", d: '<circle cx="32" cy="32" r="18"/><path d="M26 22 44 32 26 42z" fill="currentColor" stroke="none"/><path d="M32 8v8M32 48v8M8 32h8M48 32h8"/>' }
    , eslint: { c: "#4B32C3", d: '<path d="M32 7 55 19v26L32 57 9 45V19Z"/><path d="M23 26h4v9h-4zM37 26h4v9h-4z"/><path d="M23 42h18v4H23z"/>' }
  };

  function byId(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------------- SFX WebAudio (lokal, tiada dependency) ---------------- */
  var Sound = (function () {
    var ctx = null;
    var muted = false;
    try { muted = localStorage.getItem("z_sound") === "off"; } catch (e) {}
    function ac() {
      if (!ctx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        try { ctx = new C(); } catch (e) { return null; }
      }
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      return ctx;
    }
    function tone(freq, dur, type, gain) {
      if (muted) return;
      var c = ac();
      if (!c) return;
      try {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = type || "sine";
        o.frequency.value = freq;
        var t = c.currentTime;
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(gain || .04, t + .012);
        g.gain.exponentialRampToValueAtTime(.0001, t + (dur || .12));
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + (dur || .12) + .03);
      } catch (e) {}
    }
    return {
      click: function () { tone(660, .075, "triangle", .03); },
      theme: function () { tone(420, .13, "sine", .028); },
      success: function () {
        tone(523, .11, "sine", .035);
        window.setTimeout(function () { tone(784, .17, "sine", .035); }, 95);
      },
      isMuted: function () { return muted; },
      setMuted: function (v) {
        muted = !!v;
        try { localStorage.setItem("z_sound", muted ? "off" : "on"); } catch (e) {}
      }
    };
  })();

  /* ---------------- THEME ---------------- */
  function initTheme() {
    var btn = byId("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var root = document.documentElement;
      var apply = function () {
        var dark = root.classList.toggle("dark");
        try { localStorage.setItem("z_theme", dark ? "dark" : "light"); } catch (e) {}
        Sound.theme();
      };
      if (document.startViewTransition && !reduceMotion) {
        var x = window.innerWidth / 2;
        var r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(36, window.innerHeight - 36));
        var t = document.startViewTransition(apply);
        t.ready.then(function () {
          root.animate(
            { clipPath: ["circle(0px at " + x + "px 36px)", "circle(" + r + "px at " + x + "px 36px)"] },
            { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(function () {});
      } else {
        apply();
      }
    });
  }

  /* ---------------- MOBILE MENU ---------------- */
  function initMenu() {
    var btn = byId("menu-btn");
    var menu = byId("mobile-menu");
    if (!btn || !menu) return;
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });
    all("a", menu).forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------- SMOOTH SCROLL (mini-Lenis 1.3.28) ---------------- */
  function initSmoothScroll() {
    if (reduceMotion) return;

    var html = document.documentElement;
    var LERP = .1;
    var WHEEL_LINE = 100 / 6;
    var targetScroll = window.pageYOffset;
    var animatedScroll = targetScroll;
    var velocity = 0;
    var lastVelocity = 0;
    var direction = 0;
    var isScrolling = false;
    var time = 0;
    var raf = 0;
    var preventNextNative = false;
    var nativeTimer = 0;
    var lastNative = window.pageYOffset;
    var animate = { running: false, value: animatedScroll, to: animatedScroll, lerp: LERP, onUpdate: null };

    function limit() { return Math.max(0, html.scrollHeight - window.innerHeight); }
    function clamp(y) { return Math.max(0, Math.min(limit(), y)); }
    function actual() { return window.pageYOffset; }
    function setScroll(y) { window.scrollTo(0, y); }
    function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
    function sign(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }

    function updateClass() {
      html.classList.remove("lenis", "lenis-scrolling", "lenis-smooth");
      html.classList.add("lenis");
      if (isScrolling) html.classList.add("lenis-scrolling");
      if (isScrolling === "smooth") html.classList.add("lenis-smooth");
    }

    function preventNextNativeScrollEvent() {
      preventNextNative = true;
      window.requestAnimationFrame(function () { preventNextNative = false; });
    }

    function reset() {
      animate.running = false;
      isScrolling = false;
      animatedScroll = actual();
      targetScroll = animatedScroll;
      lastVelocity = velocity = 0;
      direction = 0;
      updateClass();
    }

    function advance(dt) {
      if (!animate.running) return;
      var done = false;
      if (animate.lerp) {
        animate.value += (animate.to - animate.value) * (1 - Math.exp(-animate.lerp * 60 * dt));
        if (Math.round(animate.value) === Math.round(animate.to)) {
          animate.value = animate.to;
          done = true;
        }
      } else {
        animate.value = animate.to;
        done = true;
      }
      if (done) animate.running = false;
      if (animate.onUpdate) animate.onUpdate(animate.value, done);
    }

    function frame(now) {
      raf = 0;
      var dt = time ? Math.max(0, (now - time) / 1000) : 0;
      time = now;
      advance(dt);
      if (animate.running) raf = window.requestAnimationFrame(frame);
      else time = 0;
    }

    function wake() {
      if (!raf) {
        time = 0;
        raf = window.requestAnimationFrame(frame);
      }
    }

    function scrollTo(input, opts) {
      opts = opts || {};
      var programmatic = opts.programmatic !== false;
      var y = input;

      function fromElement(el) {
        var r = el.getBoundingClientRect();
        var own = window.getComputedStyle(el);
        var root = window.getComputedStyle(html);
        return r.top + animatedScroll - num(own.scrollMarginTop) - num(root.scrollPaddingTop);
      }

      if (typeof input === "string") {
        if (input === "top" || input === "left" || input === "start" || input === "#") y = 0;
        else if (input === "bottom" || input === "right" || input === "end") y = limit();
        else {
          var found = input.charAt(0) === "#" ? document.getElementById(input.slice(1)) : document.querySelector(input);
          y = found ? fromElement(found) : null;
        }
      } else if (input && input.nodeType === 1) {
        y = fromElement(input);
      }

      if (typeof y !== "number") return;
      y = clamp(y + num(opts.offset));

      if (y === targetScroll) {
        if (opts.onComplete) opts.onComplete();
        return;
      }

      if (opts.immediate) {
        animatedScroll = targetScroll = y;
        setScroll(y);
        reset();
        preventNextNativeScrollEvent();
        if (opts.onComplete) opts.onComplete();
        return;
      }

      if (!programmatic) targetScroll = y;

      animate.running = true;
      animate.value = animatedScroll;
      animate.to = y;
      animate.lerp = opts.lerp == null ? LERP : opts.lerp;
      animate.onUpdate = function (value, completed) {
        var previous = animatedScroll;
        lastVelocity = velocity;
        velocity = value - previous;
        direction = sign(velocity);
        animatedScroll = value;
        setScroll(animatedScroll);
        if (programmatic) targetScroll = animatedScroll;
        if (completed) {
          reset();
          preventNextNativeScrollEvent();
          if (opts.onComplete) opts.onComplete();
        }
      };

      isScrolling = "smooth";
      updateClass();
      if (opts.onStart) opts.onStart();
      wake();
    }

    function blocked(e) {
      var path = e.composedPath ? e.composedPath() : [];
      for (var i = 0; i < path.length; i++) {
        var el = path[i];
        if (el && el.nodeType === 1 && el.hasAttribute && (
          el.hasAttribute("data-lenis-prevent") ||
          el.hasAttribute("data-lenis-prevent-wheel") ||
          el.hasAttribute("data-lenis-prevent-vertical")
        )) return true;
      }
      return false;
    }

    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.lenisStopPropagation || e.defaultPrevented || blocked(e)) return;
      if (document.body.style.overflow === "hidden") return;
      var mult = e.deltaMode === 1 ? WHEEL_LINE : e.deltaMode === 2 ? window.innerHeight : 1;
      var dy = e.deltaY * mult;
      if (!dy) return;
      if (e.cancelable) e.preventDefault();
      scrollTo(targetScroll + dy, { programmatic: false, lerp: LERP });
    }, { passive: false });

    window.addEventListener("scroll", function () {
      var y = actual();
      if (preventNextNative) {
        preventNextNative = false;
        lastNative = y;
        return;
      }
      if (isScrolling === false || isScrolling === "native") {
        var delta = y - lastNative;
        lastNative = y;
        animatedScroll = targetScroll = y;
        lastVelocity = velocity;
        velocity = delta;
        direction = sign(velocity);
        isScrolling = "native";
        updateClass();
        if (nativeTimer) window.clearTimeout(nativeTimer);
        nativeTimer = window.setTimeout(function () {
          lastVelocity = velocity;
          velocity = 0;
          isScrolling = false;
          updateClass();
        }, 400);
      } else {
        lastNative = y;
      }
    }, { passive: true });

    window.addEventListener("resize", function () {
      targetScroll = animatedScroll = actual();
    });

    function focusTarget(el) {
      try {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      } catch (e) {
        try { el.focus(); } catch (f) {}
      }
    }

    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var path = e.composedPath ? e.composedPath() : [e.target];
      var link = null;
      for (var i = 0; i < path.length; i++) {
        if (path[i] && path[i].tagName === "A" && path[i].href) { link = path[i]; break; }
      }
      if (!link || link.target || link.hasAttribute("download")) return;

      var url, here;
      try {
        url = new URL(link.href, location.href);
        here = new URL(location.href);
      } catch (err) { return; }
      if (!url.hash || url.hash === "#" || url.href.split("#")[0] !== here.href.split("#")[0]) return;

      var id = decodeURIComponent(url.hash.slice(1));
      var dest = id ? document.getElementById(id) : document.body;
      if (!dest) return;

      e.preventDefault();
      scrollTo(dest, { onComplete: function () { focusTarget(dest); } });
      try { history.replaceState(null, "", url.hash); } catch (err2) {}
    });

    updateClass();
  }

  /* ---------------- NAV SOUND (wav lokal + tone WebAudio) ---------------- */
  function initSound() {
    var host = document.querySelector("header, nav, [data-navbar]");
    if (!host) return;
    var audio = null;
    var last = 0;
    function play() {
      if (Sound.isMuted()) return;
      var now = Date.now();
      if (now - last < 140) return;
      last = now;
      try {
        if (!audio) audio = new Audio("assets/sound/button.wav");
        audio.volume = .16;
        audio.currentTime = 0;
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
    function maybe(e) {
      if (e.target && e.target.closest && e.target.closest("header, nav, [data-navbar]")) play();
    }
    document.addEventListener("pointerover", maybe, true);
    document.addEventListener("touchstart", maybe, { capture: true, passive: true });
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("a, button, [role='button'], .drift-wall__tile")) Sound.click();
    }, true);
  }

  function initSoundToggle() {
    var btn = byId("sound-toggle");
    if (!btn) return;
    function sync() {
      var muted = Sound.isMuted();
      btn.classList.toggle("is-muted", muted);
      btn.setAttribute("aria-pressed", muted ? "false" : "true");
      btn.setAttribute("aria-label", muted ? "Nyalakan bunyi" : "Matikan bunyi");
      btn.title = muted ? "Bunyi dimatikan" : "Bunyi dihidupkan";
    }
    sync();
    btn.addEventListener("click", function () {
      Sound.setMuted(!Sound.isMuted());
      sync();
      if (!Sound.isMuted()) Sound.click();
    });
  }

  /* ---------------- HERO REVEAL (masa relatif ke load) ---------------- */
  function swingLanyardCard() {
    var canvas = document.querySelector("#z-lanyard-root .lanyard-canvas");
    if (!canvas || reduceMotion || !window.PointerEvent) return;
    var desktop = window.matchMedia("(min-width: 1024px)");
    if (!desktop.matches) return;
    var r = canvas.getBoundingClientRect();
    if (r.width < 100 || r.height < 100) return;

    var sx = Math.round(r.left + r.width * .69);
    var sy = Math.round(r.top + r.height * .44);
    var ex = Math.round(r.left + r.width * .86);
    var ey = Math.round(r.top + r.height * .18);

    function send(type, x, y, buttons) {
      document.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true,
        clientX: x, clientY: y,
        pointerId: 7, pointerType: "mouse", isPrimary: true,
        button: 0, buttons: buttons
      }));
    }

    send("pointerdown", sx, sy, 1);
    var step = 0;
    var steps = 8;
    function pull() {
      step++;
      var t = step / steps;
      send("pointermove", Math.round(sx + (ex - sx) * t), Math.round(sy + (ey - sy) * t), 1);
      if (step < steps) window.setTimeout(pull, 28);
      else window.setTimeout(function () { send("pointerup", ex, ey, 0); }, 110);
    }
    window.setTimeout(pull, 60);
  }

  function revealHero() {
    all("[data-hero-name], [data-hero-lanyard], [data-social]").forEach(function (el) { el.classList.add("is-in"); });
    swingLanyardCard();
  }
  window.setTimeout(revealHero, reduceMotion ? 0 : 1150);

  /* ---------------- POINTER GLOW (permukaan alfari) ---------------- */
  function initGlowCards() {
    var seen = [];
    all(".note-card, .rail-card, .project-card, .stat-card, [data-glow]").forEach(function (card) {
      if (seen.indexOf(card) > -1) return;
      seen.push(card);
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var b = card.getBoundingClientRect();
        card.style.setProperty("--mx", (((e.clientX - b.left) / b.width) * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (((e.clientY - b.top) / b.height) * 100).toFixed(1) + "%");
      });
    });
  }

  /* ---------------- LOADER (progress aset lokal + retry) ---------------- */
  function initLoader() {
    var loader = byId("loader");
    if (!loader) return;

    var skip = false;
    try { skip = sessionStorage.getItem("z_intro") === "true"; } catch (e) {}
    var q = new URLSearchParams ? new URLSearchParams(window.location.search) : null;
    if ((q && q.get("skipIntro") === "true") || skip || reduceMotion || navigator.webdriver) {
      document.documentElement.classList.add("intro-skipped");
      revealHero();
      return;
    }

    var name = byId("loader-name");
    var fill = byId("loader-fill");
    var pct = byId("loader-pct");
    var offsets = [
      [-120, 0], [0, -100], [0, 100], [120, 0], [-100, -80], [0, 120], [100, -80], [0, 0],
      [-120, 60], [0, -100], [120, 80], [-80, 100], [0, -100], [120, 0]
    ];
    var html = "";
    "ZAHIRUDDIN".split("").forEach(function (ch, i) {
      var o = offsets[i % offsets.length];
      html += '<span style="--x:' + o[0] + 'px;--y:' + o[1] + 'px;--i:' + i + '">' + ch + "</span>";
    });
    if (name) name.innerHTML = html;

    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { if (name) name.classList.add("is-in"); });
    });

    var ASSETS = [
      "assets/ZAHIRUDDIN.jpg",
      "assets/fonts/inter-latin.woff2",
      "assets/fonts/caveat-latin.woff2",
      "assets/sound/button.wav",
      "assets/tiles/t01.svg",
      "assets/tiles/t07.svg"
    ];
    var failedAssets = [];
    var assetDone = 0;
    var assetSettled = false;
    var failedCount = 0;
    var finished = false;
    var timeDone = false;
    var warnTimer = 0;

    function loadOne(src, done) {
      var settled = false;
      function ok() { if (settled) return; settled = true; done(true); }
      function bad() { if (settled) return; settled = true; done(false); }
      var safety = window.setTimeout(ok, 1600);
      function settle(state) { window.clearTimeout(safety); state ? ok() : bad(); }
      if (/\.(woff2?|ttf)$/i.test(src) && document.fonts && document.fonts.load) {
        var family = src.indexOf("caveat") > -1 ? "Caveat Local" : "Inter Local";
        document.fonts.load('16px "' + family + '"').then(function () { settle(true); }, function () { settle(false); });
      } else if (/\.(wav|mp3|ogg)$/i.test(src)) {
        var a = new Audio();
        a.preload = "auto";
        a.oncanplaythrough = function () { settle(true); };
        a.onloadeddata = function () { settle(true); };
        a.onerror = function () { settle(false); };
        a.src = src;
      } else {
        var img = new Image();
        img.onload = function () { settle(true); };
        img.onerror = function () { settle(false); };
        img.src = src;
      }
    }
    function preload(list, done) {
      var total = list.length;
      if (!total) { done(0); return; }
      var count = 0, bad = 0;
      list.forEach(function (src) {
        loadOne(src, function (ok) {
          count++;
          assetDone++;
          if (!ok) {
            bad++;
            if (failedAssets.indexOf(src) === -1) failedAssets.push(src);
          }
          if (count === total) done(bad);
        });
      });
    }

    var duration = window.innerWidth < 768 ? 1100 : 2200;
    var start = Date.now();
    var failSafe = window.setTimeout(finish, duration + 1600);

    function maybeFinish() {
      if (finished || !timeDone || !assetSettled || warnTimer) return;
      if (failedCount > 0) {
        loader.classList.add("has-warning");
        warnTimer = window.setTimeout(finish, 1400);
      } else {
        finish();
      }
    }
    function tick() {
      if (finished) return;
      var timeRatio = Math.min((Date.now() - start) / duration, 1);
      var eased = timeRatio < .5 ? 2 * timeRatio * timeRatio : 1 - Math.pow(-2 * timeRatio + 2, 2) / 2;
      var ratio = assetSettled ? 1 : Math.min(assetDone / ASSETS.length, .92);
      var value = Math.round(100 * Math.min(eased, .25 + ratio * .75));
      if (fill) fill.style.width = value + "%";
      if (pct) pct.textContent = "MEMUAT " + value + "%";
      if (timeRatio < 1) {
        window.setTimeout(tick, 16);
      } else {
        timeDone = true;
        maybeFinish();
      }
    }
    function finish() {
      if (finished) return;
      finished = true;
      window.clearTimeout(failSafe);
      window.clearTimeout(warnTimer);
      if (fill) fill.style.width = "100%";
      if (pct) pct.textContent = "MEMUAT 100%";
      loader.classList.add("is-out");
      window.setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
        document.body.style.overflow = "";
        document.documentElement.classList.add("intro-skipped");
        try { sessionStorage.setItem("z_intro", "true"); } catch (e) {}
        revealHero();
      }, 650);
    }

    preload(ASSETS, function (bad) {
      assetSettled = true;
      failedCount = bad;
      if (bad) loader.classList.add("has-warning");
      maybeFinish();
    });
    window.setTimeout(tick, 16);

    var retry = byId("loader-retry");
    if (retry) retry.addEventListener("click", function () {
      var list = failedAssets.slice();
      failedAssets = [];
      failedCount = 0;
      loader.classList.remove("has-warning");
      window.clearTimeout(warnTimer);
      warnTimer = 0;
      if (!list.length) { finish(); return; }
      assetSettled = false;
      assetDone = 0;
      preload(list, function (bad) {
        assetSettled = true;
        failedCount = bad;
        if (bad) loader.classList.add("has-warning");
        maybeFinish();
      });
    });
    var cont = byId("loader-continue");
    if (cont) cont.addEventListener("click", finish);
  }

  /* ---------------- PIXEL FIELD ----------------
     Port dari komponen canvas faliq-offline, dengan sel lebih besar:
     grid 36px condong 58deg, hala 'down', spotlight tetikus,
     click cascade, intro radial dan mask tepi.           */
  function initPixels() {
    var host = byId("pixel-field");
    var canvas = byId("pixel-canvas");
    if (!host || !canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var DIRS = {
      right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1],
      diagonal: [Math.SQRT1_2, -Math.SQRT1_2], none: [0, 0]
    };
    function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }
    function smoothstep(a, b, x) {
      var t = clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    }
    function ease5(x) { return x * x * x * (x * (6 * x - 15) + 10); }
    function fadeMask(fade) {
      if (fade <= 0) return "none";
      var span = 26 * fade, stops = [];
      for (var i = 0; i <= 8; i++) {
        var t = i / 8;
        stops.push("rgba(0, 0, 0, " + ease5(t).toFixed(3) + ") " + (t * span).toFixed(2) + "%");
      }
      var rev = stops.slice().reverse().map(function (s) {
        return s.replace(/ ([\d.]+)%$/, function (m, n) { return " " + (100 - parseFloat(n)).toFixed(2) + "%"; });
      });
      function grad(dir) { return "linear-gradient(" + dir + ", " + stops.join(", ") + ", " + rev.join(", ") + ")"; }
      return grad("to right") + ", " + grad("to bottom");
    }
    function multiply(a, b) {
      var out = [];
      for (var i = 0; i < 9; i++) {
        var row = i - i % 3, col = i % 3;
        out[i] = a[row] * b[col] + a[row + 1] * b[col + 3] + a[row + 2] * b[col + 6];
      }
      return out;
    }
    function invert(m) {
      var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8];
      var A = e * i - f * h, B = f * g - d * i, C = d * h - e * g;
      var det = a * A + b * B + c * C;
      if (!det) return null;
      return [
        A, c * h - b * i, b * f - c * e,
        B, a * i - c * g, c * d - a * f,
        C, b * g - a * h, a * e - b * d
      ].map(function (v) { return v / det; });
    }
    function apply(m, x, y) {
      var w = m[6] * x + m[7] * y + m[8];
      return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
    }
    function plainView(w, h) {
      return { x0: 0, y0: 0, width: w, height: h, inverse: null, transform: "none", mist: null, far: 2.5, reach: Math.hypot(w, h) / 2 };
    }
    function tiltedView(tx, ty, w, h, cell) {
      if (!tx && !ty) return plainView(w, h);
      var ax = tx * Math.PI / 180, ay = ty * Math.PI / 180;
      var maxSize = 1.25 * Math.max(w, h), hw = w / 2, hh = h / 2;
      var mat = multiply(
        multiply(
          [1, 0, hw, 0, 1, hh, 0, 0, 1],
          [Math.cos(ay), 0, 0, Math.sin(ax) * Math.sin(ay), Math.cos(ax), 0, Math.sin(ay) * Math.cos(ax) / maxSize, -Math.sin(ax) / maxSize, 1]
        ),
        [1, 0, -hw, 0, 1, -hh, 0, 0, 1]
      );
      var inv = invert(mat);
      if (!inv) return plainView(w, h);
      var cos = Math.cos(ax) * Math.cos(ay);
      var far = clamp(Math.sqrt(cos * cell / 5), 1.15, 2.5);
      var near = Math.min(Math.sqrt(cos * cell / 14), far - .35);
      function denom(x, y) { return inv[6] * x + inv[7] * y + inv[8] - 1 / far; }
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      function sample(x, y) {
        var p = apply(inv, x, y);
        minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
      }
      var corners = [[0, 0], [w, 0], [w, h], [0, h]];
      for (var k = 0; k < corners.length; k++) {
        var p = corners[k], q = corners[(k + 1) % corners.length];
        var dp = denom(p[0], p[1]), dq = denom(q[0], q[1]);
        if (dp >= 0) sample(p[0], p[1]);
        if ((dp >= 0) !== (dq >= 0)) {
          var t = dp / (dp - dq);
          sample(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t);
        }
      }
      if (!(maxX > minX && maxY > minY)) return plainView(w, h);
      minX = 16 * Math.floor(minX / 16); minY = 16 * Math.floor(minY / 16);
      maxX = 16 * Math.ceil(maxX / 16); maxY = 16 * Math.ceil(maxY / 16);
      var T = multiply(mat, [1, 0, minX, 0, 1, minY, 0, 0, 1]);
      var transform = "matrix3d(" + [
        T[0], T[3], 0, T[6], T[1], T[4], 0, T[7],
        0, 0, 1, 0, T[2], T[5], 0, T[8]
      ].join(", ") + ")";
      var px = inv[6], py = inv[7], len = Math.hypot(px, py);
      var mist = len > 1e-9 ? [
        hw + px / len * ((near - 1) / len), hh + py / len * ((near - 1) / len),
        hw + px / len * ((far - 1) / len), hh + py / len * ((far - 1) / len)
      ] : null;
      var reach = Math.max(
        Math.hypot(minX - hw, minY - hh), Math.hypot(maxX - hw, minY - hh),
        Math.hypot(maxX - hw, maxY - hh), Math.hypot(minX - hw, maxY - hh)
      );
      return { x0: minX, y0: minY, width: maxX - minX, height: maxY - minY, inverse: inv, transform: transform, mist: mist, far: far, reach: reach };
    }
    function cellCenter(i, j) {
      return [(i + .5) * cfg.cellSize, (j + .5) * cfg.cellSize];
    }
    function cellKey(i, j) { return (i + 32768) * 65536 + (j + 32768); }
    function drawSquare(c, size, pad, x, y) {
      var half = size / 2 - pad;
      c.rect(x - half, y - half, half * 2, half * 2);
    }

    var calm = reduceMotion;
    var bot = !!navigator.webdriver;
    var cfg = {
      cellSize: 36, lineWidth: .8, direction: "down",
      speed: bot ? 0 : .38, lineColor: "#e4e4e7", hoverColor: "#18181b",
      hoverFillColor: "#18181b", fillOpacity: .15, radius: 1.6,
      trail: .9, glow: .45, fade: 1, clickCascade: true,
      intro: true, tiltX: 58, tiltY: 0, paused: false
    };
    var state = {
      raf: 0, last: 0, time: 0, visible: true, width: 1, height: 1, ratio: 1,
      view: plainView(1, 1), offsetX: 0, offsetY: 0, started: false, startedAt: 0,
      inside: false, pointerX: 0, pointerY: 0, spotX: 0, spotY: 0, spotVX: 0, spotVY: 0,
      spotPower: 0, lit: new Map(), hues: new Map(), cascades: [], cascadeHue: 0,
      pixelFade: 1
    };
    var alive = true;
    var cardDragging = false;
    var cardTouched = false;
    var DRAG_FRAME_MS = 1000 / 24;

    function syncColors() {
      var dark = document.documentElement.classList.contains("dark");
      cfg.lineColor = dark ? "#2a2734" : "#e4e4e7";
      cfg.hoverColor = dark ? "#ffffff" : "#18181b";
      cfg.hoverFillColor = cfg.hoverColor;
    }
    syncColors();
    var mask = fadeMask(cfg.fade);
    host.style.maskImage = mask;
    host.style.webkitMaskImage = mask;
    host.style.maskComposite = "intersect";
    host.style.webkitMaskComposite = "source-in";

    function resize() {
      var w = Math.max(1, host.clientWidth);
      var h = Math.max(1, host.clientHeight);
      var view = tiltedView(cfg.tiltX, cfg.tiltY, w, h, cfg.cellSize);
      var ratio = window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      var total = view.width * view.height * ratio * ratio;
      if (total > 8e6) ratio *= Math.sqrt(8e6 / total);
      state.width = w; state.height = h; state.ratio = ratio; state.view = view;
      var cw = Math.max(1, Math.round(view.width * ratio));
      var ch = Math.max(1, Math.round(view.height * ratio));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      canvas.style.width = view.width + "px";
      canvas.style.height = view.height + "px";
      canvas.style.transform = view.transform;
    }

    function toView(e) {
      var box = host.getBoundingClientRect();
      var x = e.clientX - box.left, y = e.clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) return null;
      var inv = state.view.inverse;
      if (!inv) return [x, y];
      if (inv[6] * x + inv[7] * y + inv[8] < 1 / state.view.far) return null;
      return apply(inv, x, y);
    }

    function gridBounds() {
      var v = state.view, s = cfg.cellSize;
      return [
        Math.floor((state.offsetX + v.x0 - s) / s) - 1,
        Math.ceil((state.offsetX + v.x0 + v.width + s) / s) + 1,
        Math.floor((state.offsetY + v.y0 - s) / s) - 1,
        Math.ceil((state.offsetY + v.y0 + v.height + s) / s) + 1
      ];
    }
    function nearestCell(x, y) {
      var ci = Math.round(x / cfg.cellSize), cj = Math.round(y / cfg.cellSize);
      var best = Infinity, bi = ci, bj = cj;
      for (var i = ci - 2; i <= ci + 2; i++) {
        for (var j = cj - 2; j <= cj + 2; j++) {
          var p = cellCenter(i, j);
          var d = Math.pow(p[0] - x, 2) + Math.pow(p[1] - y, 2);
          if (d < best) { best = d; bi = i; bj = j; }
        }
      }
      return [bi, bj];
    }
    function decayAndLight(dt) {
      var decay = Math.exp(-dt / cfg.trail);
      state.lit.forEach(function (v, k) {
        var nv = v * decay;
        if (nv < .004) { state.lit.delete(k); state.hues.delete(k); }
        else state.lit.set(k, nv);
      });
      if (state.spotPower < .01) return;
      var ax = state.spotX + state.offsetX, ay = state.spotY + state.offsetY;
      var size = Math.max(cfg.radius, .5) * cfg.cellSize;
      var center = nearestCell(ax, ay);
      var fi = Math.ceil(size / cfg.cellSize) + 2;
      var hue = 120 * state.time;
      for (var i = center[0] - fi; i <= center[0] + fi; i++) {
        for (var j = center[1] - fi; j <= center[1] + fi; j++) {
          var p = cellCenter(i, j);
          var dist = Math.hypot(p[0] - ax, p[1] - ay);
          var v = smoothstep(size, .15 * size, dist);
          if (i === center[0] && j === center[1]) v = Math.max(v, 1);
          v *= state.spotPower;
          if (v <= .004) continue;
          var key = cellKey(i, j);
          if (v > (state.lit.get(key) || 0)) {
            state.lit.set(key, v);
            state.hues.set(key, hue + (p[0] + p[1]) / cfg.cellSize * 12);
          }
        }
      }
    }
    function cascadePower(x, y) {
      var best = 0;
      for (var i = 0; i < state.cascades.length; i++) {
        var c = state.cascades[i];
        var ring = Math.round(Math.hypot(x - c.x, y - c.y) / cfg.cellSize);
        var age = state.time - c.time - .055 * ring;
        if (age < 0) continue;
        var v = Math.exp(-Math.pow(age / .085, 2)) * c.power * Math.max(0, 1 - ring / c.reach);
        if (v > best) { best = v; state.cascadeHue = c.hue + 16 * ring; }
      }
      return best;
    }

    function draw() {
      var view = state.view, ratio = state.ratio;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(ratio, 0, 0, ratio, -view.x0 * ratio, -view.y0 * ratio);

      var minI, maxI, minJ, maxJ, bounds = gridBounds();
      minI = bounds[0]; maxI = bounds[1]; minJ = bounds[2]; maxJ = bounds[3];
      var x0 = view.x0, y0 = view.y0, x1 = x0 + view.width, y1 = y0 + view.height;
      var size = cfg.cellSize;

      ctx.lineWidth = cfg.lineWidth;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = cfg.lineColor;
      ctx.fillStyle = cfg.lineColor;
      ctx.beginPath();
      for (var i = minI; i <= maxI; i++) {
        var gx = i * size - state.offsetX;
        ctx.moveTo(gx, y0 - size); ctx.lineTo(gx, y1 + size);
      }
      for (var j = minJ; j <= maxJ; j++) {
        var gy = j * size - state.offsetY;
        ctx.moveTo(x0 - size, gy); ctx.lineTo(x1 + size, gy);
      }
      ctx.stroke();

      var intro = cfg.intro && !calm ? (state.time - state.startedAt) * view.reach * 1.8 : Infinity;
      if (intro !== Infinity) {
        var cx = state.width / 2, cy = state.height / 2;
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, intro));
        g.addColorStop(0, "rgba(0, 0, 0, 1)");
        g.addColorStop(.82, "rgba(0, 0, 0, 1)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = g;
        ctx.fillRect(x0, y0, view.width, view.height);
        ctx.globalCompositeOperation = "source-over";
      }

      var glow = cfg.glow > 0;
      var ex = state.width / 2 + state.offsetX, ey = state.height / 2 + state.offsetY;
      for (var ii = minI; ii <= maxI; ii++) {
        for (var jj = minJ; jj <= maxJ; jj++) {
          var p = cellCenter(ii, jj);
          var key = cellKey(ii, jj);
          var v = state.lit.get(key) || 0;
          var hue = state.hues.get(key) || 0;
          if (state.cascades.length) {
            var cv = cascadePower(p[0], p[1]);
            if (cv > v) { v = cv; hue = state.cascadeHue; }
          }
          if (intro !== Infinity) {
            var d = intro - Math.hypot(p[0] - ex, p[1] - ey);
            if (d < 0) continue;
            var iv = .85 * Math.exp(-Math.pow(d / (1.4 * size), 2));
            if (iv > v) {
              v = iv;
              hue = 180 * Math.atan2(p[1] - ey, p[0] - ex) / Math.PI + 120 * state.time;
            }
          }
          if (v <= .01 || state.pixelFade <= .01) continue;
          var color = cfg.hoverColor;
          var px = p[0] - state.offsetX, py = p[1] - state.offsetY;
          ctx.beginPath();
          drawSquare(ctx, size, 0, px, py);
          if (cfg.fillOpacity > 0) {
            ctx.globalAlpha = Math.min(1, v) * cfg.fillOpacity * state.pixelFade;
            ctx.fillStyle = cfg.hoverFillColor;
            ctx.fill();
          }
          ctx.globalAlpha = .85 * Math.min(1, v) * state.pixelFade;
          if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 16 * cfg.glow * v * state.pixelFade; }
          ctx.strokeStyle = color;
          ctx.lineWidth = cfg.lineWidth;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }
      ctx.globalAlpha = 1;

      if (view.mist) {
        var grad = ctx.createLinearGradient(view.mist[0], view.mist[1], view.mist[2], view.mist[3]);
        for (var k = 0; k <= 8; k++) {
          var t = k / 8;
          grad.addColorStop(t, "rgba(0, 0, 0, " + (1 - ease5(t)).toFixed(3) + ")");
        }
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = grad;
        ctx.fillRect(x0, y0, view.width, view.height);
        ctx.globalCompositeOperation = "source-over";
      }
    }

    function frame(ts) {
      state.raf = 0;
      if (!alive) return;
      /* Semasa kad ditarik, grid masih hidup tapi diperlahan ke ~24fps
         supaya dua canvas tak berebut CPU. Yang pudar bukan canvas —
         cuma petak-petak bercahaya (state.pixelFade). */
      if (cardDragging && state.last && ts - state.last < DRAG_FRAME_MS) {
        state.raf = window.requestAnimationFrame(frame);
        return;
      }
      var dt = state.last ? Math.min(.05, (ts - state.last) / 1000) : 1 / 60;
      state.last = ts;
      resize();
      if (!state.started) { state.started = true; state.startedAt = state.time; }
      if (!cfg.paused) {
        state.time += dt;
        if (!calm) {
          var dir = DIRS[cfg.direction];
          state.offsetX -= dir[0] * cfg.speed * 60 * dt;
          state.offsetY -= dir[1] * cfg.speed * 60 * dt;
        }
        var target = state.inside ? 1 : 0;
        state.spotPower += (target - state.spotPower) * (1 - Math.exp(-(target ? 10 : 5) * dt));
        /* Sama ada disentuh atau ditarik: petak bercahaya pudar dengan
           kadar yang sama (~0.77s pudar, ~0.51s pulih). */
        var cardQuiet = cardDragging || cardTouched;
        var fadeTarget = cardQuiet ? 0 : 1;
        var fadeRate = cardQuiet ? 6 : 9;
        state.pixelFade += (fadeTarget - state.pixelFade) * (1 - Math.exp(-fadeRate * dt));
        var spring = 2 * Math.sqrt(220) * .85;
        state.spotVX += (220 * (state.pointerX - state.spotX) - spring * state.spotVX) * dt;
        state.spotVY += (220 * (state.pointerY - state.spotY) - spring * state.spotVY) * dt;
        state.spotX += state.spotVX * dt;
        state.spotY += state.spotVY * dt;
        decayAndLight(dt);
        state.cascades = state.cascades.filter(function (c) { return state.time - c.time < .055 * c.reach + .4; });
      }
      draw();
      var stop = cfg.paused ||
        ((cfg.speed === 0 || cfg.direction === "none" || calm) &&
          state.lit.size === 0 && state.cascades.length === 0 &&
          state.spotPower < .005 && state.pixelFade > .005 &&
          state.time - state.startedAt > 3);
      if (!stop && state.visible) state.raf = window.requestAnimationFrame(frame);
      else state.last = 0;
    }
    function wake() {
      if (alive && state.visible && !state.raf) state.raf = window.requestAnimationFrame(frame);
    }
    function setCardDragging(on) {
      cardDragging = !!on;
      if (cardDragging) state.inside = false; else state.last = 0;
      wake();
    }
    function setCardTouched(on) {
      cardTouched = !!on;
      if (cardTouched) state.inside = false; else state.last = 0;
      wake();
    }

    function onMove(e) {
      if (cardDragging || cardTouched || e.pointerType === "touch") return;
      var p = toView(e);
      if (p && !state.inside && state.spotPower < .02) {
        state.spotX = p[0]; state.spotY = p[1]; state.spotVX = 0; state.spotVY = 0;
      }
      state.inside = p !== null;
      if (p) { state.pointerX = p[0]; state.pointerY = p[1]; wake(); }
    }
    function onDown(e) {
      if (cardDragging || cardTouched || !cfg.clickCascade) return;
      var p = toView(e);
      if (!p) return;
      state.cascades.push({
        x: p[0] + state.offsetX, y: p[1] + state.offsetY, time: state.time,
        power: 1, reach: Math.hypot(state.view.width, state.view.height) / cfg.cellSize, hue: 120 * state.time
      });
      if (state.cascades.length > 6) state.cascades.shift();
      wake();
    }
    function onLeave() { if (cardDragging || cardTouched) return; state.inside = false; wake(); }

    window.addEventListener("z-card-dragstart", function () { setCardDragging(true); });
    window.addEventListener("z-card-dragend", function () { setCardDragging(false); });
    /* Sentuh / hover kad lanyard juga memudarkan petak — kadar sama seperti drag. */
    var cardRoot = byId("z-lanyard-root");
    if (cardRoot) {
      cardRoot.addEventListener("pointerenter", function () { setCardTouched(true); });
      cardRoot.addEventListener("pointerleave", function () { setCardTouched(false); });
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", function () {
      onLeave(); setCardDragging(false); setCardTouched(false);
    });
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { resize(); draw(); wake(); }).observe(host);
    } else {
      window.addEventListener("resize", function () { resize(); draw(); wake(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        state.visible = entries.some(function (e) { return e.isIntersecting; });
        if (state.visible) wake();
      }).observe(host);
    }
    if ("MutationObserver" in window) {
      new MutationObserver(function () { syncColors(); draw(); wake(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    }

    resize();
    draw();
    wake();
  }

  /* ---------------- REVEAL ---------------- */
  function initReveal() {
    var items = all("[data-reveal]");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { obs.observe(el); });
  }

  /* ---------------- PROJEK ---------------- */
  function cardMarkup(p, index) {
    var grup = p.grup || p.kategori;
    var card = document.createElement("button");
    card.type = "button";
    card.className = "project-card";
    card.setAttribute("data-project", String(index));
    card.setAttribute("data-kategori", grup);
    card.innerHTML =
      '<div class="project-thumb" data-cat="' + p.kategori + '">' + logoFor(p, 112) + "</div>" +
      '<div class="project-body"><h3>' + p.tajuk + "</h3><p>" + p.desc + "</p></div>";
    return card;
  }

  function staggerCards(target) {
    var cards = all(".project-card", target);
    var canAnimate = !reduceMotion && "IntersectionObserver" in window && cards[0] && cards[0].animate;
    if (!canAnimate) {
      if (target._cardObserver) { target._cardObserver.disconnect(); target._cardObserver = null; }
      cards.forEach(function (card) {
        card.style.opacity = ""; card.style.transform = ""; card.removeAttribute("data-revealed");
      });
      return;
    }
    if (!target._cardObserver) {
      target._cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var card = entry.target;
          if (!entry.isIntersecting || card.hidden || card.getAttribute("data-revealed") === "1") return;
          card.setAttribute("data-revealed", "1");
          target._cardObserver.unobserve(card);
          if (card.getAnimations) card.getAnimations().forEach(function (a) { a.cancel(); });
          var i = Number(card.getAttribute("data-project")) || 0;
          card.animate(
            [{ opacity: 0, transform: "translateY(18px) scale(.97)" }, { opacity: 1, transform: "none" }],
            { duration: 460, delay: (i % 4) * 70, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
          );
          card.style.opacity = "";
          card.style.transform = "";
        });
      }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    }
    cards.forEach(function (card) {
      target._cardObserver.unobserve(card);
      card.removeAttribute("data-revealed");
      if (card.getAnimations) card.getAnimations().forEach(function (a) { a.cancel(); });
      if (card.hidden) {
        card.style.opacity = ""; card.style.transform = "";
        return;
      }
      card.style.opacity = "0";
      card.style.transform = "translateY(18px)";
      target._cardObserver.observe(card);
    });
  }

  function cancelModalAnims(modal) {
    try {
      if (modal.getAnimations) modal.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    } catch (e) {
      [modal, byId("modal-body"), byId("modal-close")].forEach(function (el) {
        if (el && el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); });
      });
    }
  }

  function animateModalOpen(modal) {
    if (reduceMotion || !modal.animate) return;
    cancelModalAnims(modal);
    var box = byId("modal-body");
    var closeBtn = byId("modal-close");
    var link = box ? box.querySelector('a.btn[href^="http"]') : null;
    modal.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    if (box && box.animate) {
      box.animate(
        [{ opacity: 0, transform: "translateY(20px) scale(.96)" }, { opacity: 1, transform: "none" }],
        { duration: 420, delay: 60, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      );
      var parts = [].slice.call(box.children);
      parts.forEach(function (part, i) {
        if (part === link || !part.animate) return;
        part.animate(
          [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
          { duration: 360, delay: 140 + i * 70, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
        );
      });
    }
    if (link && link.animate) {
      var n = box ? box.children.length : 1;
      link.animate(
        [{ opacity: 0, transform: "translateY(12px) scale(.92)" }, { opacity: 1, transform: "none" }],
        { duration: 440, delay: 140 + Math.max(0, n - 1) * 70, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      );
    }
    if (closeBtn && closeBtn.animate) {
      closeBtn.animate(
        [{ opacity: 0, transform: "scale(.7) rotate(-20deg)" }, { opacity: 1, transform: "none" }],
        { duration: 360, delay: 180, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      );
    }
  }

  function initProjects() {
    var preview = byId("project-preview");
    var grid = byId("project-grid");
    var target = grid || preview;
    if (!target) return;

    PROJEK.forEach(function (p, i) {
      if (!grid && i >= 4) return;
      target.appendChild(cardMarkup(p, i));
    });
    staggerCards(target);

    var filterWrap = byId("project-filters");
    if (filterWrap) {
      var cats = ["Semua"];
      PROJEK.forEach(function (p) {
        var grup = p.grup || p.kategori;
        if (cats.indexOf(grup) === -1) cats.push(grup);
      });
      cats.forEach(function (cat, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "filter-btn" + (i === 0 ? " is-active" : "");
        b.textContent = cat;
        b.addEventListener("click", function () {
          all(".filter-btn", filterWrap).forEach(function (x) { x.classList.remove("is-active"); });
          b.classList.add("is-active");
          all(".project-card", target).forEach(function (card) {
            card.hidden = !(cat === "Semua" || card.getAttribute("data-kategori") === cat);
          });
          staggerCards(target);
        });
        filterWrap.appendChild(b);
      });
    }

    var modal = byId("project-modal");
    if (modal) {
      var lastFocus = null;
      function closeModal() {
        if (!modal.classList.contains("is-open")) return;
        cancelModalAnims(modal);
        var done = function () {
          modal.classList.remove("is-open");
          document.body.style.overflow = "";
          if (lastFocus && lastFocus.focus) lastFocus.focus();
        };
        if (reduceMotion || !modal.animate) { done(); return; }
        var box = byId("modal-body");
        var anims = [];
        if (box && box.animate) anims.push(box.animate(
          [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(10px) scale(.98)" }],
          { duration: 180, easing: "ease-in", fill: "forwards" }
        ));
        anims.push(modal.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 180, easing: "ease-in", fill: "forwards" }
        ));
        var waited = false;
        var finish = function () { if (!waited) { waited = true; done(); } };
        if (anims[0].finished && anims[0].finished.then) anims[0].finished.then(finish, finish);
        else anims[0].onfinish = finish;
      }
      document.addEventListener("click", function (e) {
        var card = e.target.closest ? e.target.closest("[data-project]") : null;
        if (!card) return;
        var p = PROJEK[Number(card.getAttribute("data-project"))];
        if (!p) return;
        lastFocus = document.activeElement;
        var body = byId("modal-body");
        if (body) {
          body.innerHTML =
            '<div style="display:flex;align-items:center;gap:18px;margin-bottom:20px">' + logoFor(p, 72) +
              '<div><p class="kicker">' + p.kategori + " / " + (p.grup || p.kategori) + "</p><h3>" + p.tajuk + "</h3></div>" +
            "</div><p>" + p.desc + "</p>" +
            "<ul>" + p.ciri.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
            '<p style="font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;color:var(--gold-deep);margin-top:22px">' + p.stack.join(" · ") + "</p>" +
            (p.url ? '<a class="btn" style="margin-top:18px;display:inline-flex" href="' + p.url + '" target="_blank" rel="noopener">Buka laman <span aria-hidden="true">↗</span></a>' : "");
        }
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
        animateModalOpen(modal);
        var closeBtn = byId("modal-close");
        if (closeBtn) closeBtn.focus();
      });
      var close = byId("modal-close");
      if (close) close.addEventListener("click", closeModal);
      modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
      });
    }
  }

  /* ---------------- SKILLS ---------------- */
  function initSkills() {
    [["skill-row-a", KEMAHIRAN_A], ["skill-row-b", KEMAHIRAN_B]].forEach(function (pair) {
      var row = byId(pair[0]);
      if (!row) return;
      var html = "";
      for (var pass = 0; pass < 2; pass++) {
        pair[1].forEach(function (s) {
          html += '<span class="skill-chip"><b></b>' + s + "</span>";
        });
      }
      row.innerHTML = html;
    });
  }

  /* ---------------- TECH STACK ----------------
     Kad logo ala alfari, tapi semua SVG disimpan lokal di assets\tech\
     dan kategori dipaparkan. Tiga tab: Semua / kumpulan.        */
  function initTechStack() {
    var tabs = byId("tech-tabs"), host = byId("tech-stack");
    if (!tabs || !host) return;
    var lightLogos = { github: 1, vercel: 1 };
    var tabHtml = '<button class="tech-tab" type="button" role="tab" aria-selected="true" tabindex="0" aria-controls="tech-stack" data-tech="semua">Semua</button>';
    var GROUPS = TEK.concat(TEK_EXPLORE);
    GROUPS.forEach(function (g) {
      tabHtml += '<button class="tech-tab" type="button" role="tab" aria-selected="false" tabindex="-1" aria-controls="tech-stack" data-tech="' + g.id + '">' + g.label + "</button>";
    });
    tabs.innerHTML = tabHtml;

    var groupHtml = "";
    var number = 0;
    GROUPS.forEach(function (g, gi) {
      groupHtml += '<section class="tech-group" data-group="' + g.id + '">';
      groupHtml += '<h3 class="tech-group-title">' + g.label + "</h3>";
      groupHtml += '<div class="tech-grid">';
      g.items.forEach(function (item, ii) {
        number++;
        var cls = "tech-logo" + (lightLogos[item[1]] ? " is-light" : "");
        groupHtml += '<article class="tech-card" style="--delay:' + (gi * 70 + ii * 40) + 'ms">';
        groupHtml += '<span class="tech-index">' + (number < 10 ? "0" + number : number) + "</span>";
        var inline = TEK_INLINE[item[1]];
        if (inline) {
          groupHtml += '<span class="tech-logo tech-logo-inline" style="color:' + inline.c + '">' +
            '<svg viewBox="0 0 64 64" width="56" height="56" focusable="false" aria-hidden="true">' +
            '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + inline.d + '</g></svg></span>';
        } else {
          groupHtml += '<img class="' + cls + '" src="assets/tech/' + item[1] + '.svg" alt="" loading="lazy">';
        }
        if (g.id === "diteroka") groupHtml += '<span class="tech-badge">diteroka</span>';
        groupHtml += '<span class="tech-name">' + item[0] + "</span></article>";
      });
      groupHtml += "</div></section>";
    });
    host.innerHTML = groupHtml;

    var counter = byId("tech-count");
    function selectTech(btn, moveFocus) {
      if (!btn) return;
      var key = btn.getAttribute("data-tech");
      Array.prototype.forEach.call(tabs.querySelectorAll(".tech-tab"), function (b) {
        var on = b === btn;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
      });
      var shown = 0;
      Array.prototype.forEach.call(host.querySelectorAll(".tech-group"), function (g) {
        var visible = key === "semua" || g.getAttribute("data-group") === key;
        g.hidden = !visible;
        if (visible) shown += g.querySelectorAll(".tech-card").length;
      });
      if (counter) counter.textContent = "Memaparkan " + shown + " kad untuk " + (btn.textContent || key) + ".";
      if (moveFocus) btn.focus();
    }
    tabs.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".tech-tab") : null;
      if (btn && tabs.contains(btn)) selectTech(btn, false);
    });
    tabs.addEventListener("keydown", function (e) {
      var btn = e.target.closest ? e.target.closest(".tech-tab") : null;
      if (!btn || !tabs.contains(btn)) return;
      if (["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(e.key) === -1) return;
      e.preventDefault();
      var buttons = tabs.querySelectorAll(".tech-tab");
      var i = Array.prototype.indexOf.call(buttons, btn), next = i;
      if (e.key === "ArrowLeft") next = (i - 1 + buttons.length) % buttons.length;
      if (e.key === "ArrowRight") next = (i + 1) % buttons.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = buttons.length - 1;
      selectTech(buttons[next], true);
    });

    host.addEventListener("pointermove", function (e) {
      var card = e.target.closest ? e.target.closest(".tech-card") : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--tx", ((e.clientX - r.left) / r.width * 100) + "%");
      card.style.setProperty("--ty", ((e.clientY - r.top) / r.height * 100) + "%");
    });
  }

  /* ---------------- DRIFT WALL ---------------- */
  function initWall() {
    var wall = byId("drift-wall");
    if (!wall) return;
    var cfg = window.innerWidth < 640
      ? { cols: 4, w: 86, h: 58, gap: 10, speed: 22, tilt: 10 }
      : window.innerWidth < 1024
        ? { cols: 5, w: 150, h: 100, gap: 16, speed: 30, tilt: 12 }
        : { cols: 7, w: 240, h: 155, gap: 24, speed: 38, tilt: 14 };

    wall.style.setProperty("--dw-tile-w", cfg.w + "px");
    wall.style.setProperty("--dw-tile-h", cfg.h + "px");
    wall.style.setProperty("--dw-gap", cfg.gap + "px");
    wall.style.setProperty("--dw-edge", "88%");

    var plane = document.createElement("div");
    plane.className = "drift-wall__plane";
    var tracks = [];
    var labels = ["CALENDER 2026", "RADIO GELAP", "WAKTU SOLAT", "PASSWORD GEN", "RADIO TERANG", "MILLAGE MINYAK", "BERBUKA PUASA", "PASSPORT MY", "HARI RAYA", "CALENDER 2025", "GET CODE", "CALENDER 2027"];

    for (var c = 0; c < cfg.cols; c++) {
      var col = document.createElement("div");
      col.className = "drift-wall__col";
      var track = document.createElement("div");
      track.className = "drift-wall__track";
      for (var pass = 0; pass < 2; pass++) {
        for (var i = 0; i < 12; i++) {
          var n = String(((i + c) % 12) + 1);
          if (n.length < 2) n = "0" + n;
          var tile = document.createElement("div");
          tile.className = "drift-wall__tile";
          tile.tabIndex = 0;
          tile.setAttribute("data-label", labels[(i + c) % 12]);
          tile.innerHTML =
            '<div class="drift-wall__inner"><img class="skeleton-image is-loading" src="assets/tiles/t' + n + '.svg" alt="" draggable="false">' +
            '<div class="drift-wall__overlay"></div><div class="drift-wall__label">' + labels[(i + c) % 12] + "</div></div>";
          (function (im) {
            if (!im) return;
            function imgReady() { im.classList.remove("is-loading", "skeleton-image"); }
            if (im.complete) imgReady();
            else { im.addEventListener("load", imgReady); im.addEventListener("error", imgReady); }
          })(tile.querySelector("img"));
          track.appendChild(tile);
        }
      }
      col.appendChild(track);
      plane.appendChild(col);
      tracks.push(track);
    }
    wall.appendChild(plane);

    var activeTile = null, mx = -1, my = -1, inside = false, tick = 0, lastHitAt = 0;
    function setActive(tile) {
      if (activeTile === tile) return;
      if (activeTile) activeTile.classList.remove("is-active");
      activeTile = tile;
      if (activeTile) activeTile.classList.add("is-active");
    }
    function tileAt(e) {
      return e && e.target && e.target.closest ? e.target.closest(".drift-wall__tile") : null;
    }
    function tileAtPoint(x, y) {
      var el = document.elementFromPoint(x, y);
      return el && wall.contains(el) && el.closest ? el.closest(".drift-wall__tile") : null;
    }
    function trackHit(tile) {
      if (tile) { lastHitAt = performance.now(); setActive(tile); }
    }
    wall.addEventListener("pointerover", function (e) { trackHit(tileAt(e) || tileAtPoint(e.clientX, e.clientY)); });
    wall.addEventListener("focusin", function (e) { setActive(tileAt(e)); });
    wall.addEventListener("pointerleave", function () {
      inside = false;
      if (!document.activeElement || !wall.contains(document.activeElement)) setActive(null);
    });

    if (reduceMotion) return;
    var last = performance.now();
    var shift = 0;
    var px = 0, py = 0;
    wall.addEventListener("pointermove", function (e) {
      var b = wall.getBoundingClientRect();
      px = (e.clientX - b.left) / b.width - .5;
      py = (e.clientY - b.top) / b.height - .5;
      mx = e.clientX; my = e.clientY; inside = true;
      trackHit(tileAt(e) || tileAtPoint(mx, my));
    });
    function frame(now) {
      var dt = Math.min((now - last) / 1000, .05);
      last = now;
      shift += cfg.speed * dt;
      var half = tracks.length ? tracks[0].scrollHeight / 2 : 1;
      if (half > 0 && shift >= half) shift -= half;
      tracks.forEach(function (t) { t.style.transform = "translate3d(0," + -shift + "px,0)"; });
      plane.style.transform = "translate(-50%,-50%) rotateY(" + (px * cfg.tilt) + "deg) rotateX(" + (-py * cfg.tilt) + "deg) scale(1.45)";
      if (inside && (++tick % 4) === 0) {
        var tile = tileAtPoint(mx, my);
        if (tile) trackHit(tile);
        else if (now - lastHitAt > 140) setActive(null);
      }
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  /* ---------------- SLIDE TO COMMIT ---------------- */
  function initSlide() {
    var slider = byId("slide-commit");
    if (!slider) return;
    var track = byId("slide-track");
    var capsule = byId("slide-capsule");
    var arrows = byId("slide-arrows");
    var spinner = byId("slide-spinner");
    var done = byId("slide-done");
    if (!track || !capsule) return;

    var grip = capsule.offsetWidth;
    var pad = 4;
    var dragging = false;
    var startX = 0;
    var offset = 0;
    var max = 0;

    function measure() { max = Math.max(0, track.clientWidth - grip - pad * 2); }
    measure();
    window.addEventListener("resize", measure);

    function move(x) {
      offset = Math.max(0, Math.min(max, x));
      capsule.style.transform = "translateX(" + offset + "px)";
      var p = max ? offset / max : 0;
      if (arrows) arrows.style.opacity = String(1 - p);
    }
    function reset() {
      move(0);
      slider.setAttribute("data-phase", "idle");
      if (done) done.style.display = "none";
      if (spinner) spinner.style.display = "none";
      if (arrows) arrows.style.display = "";
    }
    function setPhase(phase) {
      slider.setAttribute("data-phase", phase);
      if (arrows) arrows.style.display = phase === "pending" || phase === "done" ? "none" : "";
      if (spinner) spinner.style.display = phase === "pending" ? "" : "none";
      if (done) done.style.display = phase === "done" ? "" : "none";
    }

    track.addEventListener("pointerdown", function (e) {
      if (slider.getAttribute("data-phase") === "pending" || slider.getAttribute("data-phase") === "done") return;
      dragging = true;
      measure();
      startX = e.clientX - offset;
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      move(e.clientX - startX);
    });
    track.addEventListener("pointerup", function (e) {
      if (!dragging) return;
      dragging = false;
      if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
      var form = byId("contact-form");
      var valid = true;
      if (form) {
        valid = validateContact(form);
      }
      var arrived = max > 0 && offset / max > .82;
      if (!arrived) { reset(); return; }
      if (!valid) {
        setPhase("error");
        var st = byId("form-status");
        if (st) { st.textContent = "Isi Nama, Emel dan Mesej dahulu sebelum menggeser."; st.className = "form-status is-error"; }
        window.setTimeout(reset, 1400);
        return;
      }
      setPhase("pending");
      var status = byId("form-status");
      if (status) { status.textContent = "Sedang diproses…"; status.className = "form-status"; }
      window.setTimeout(function () {
        setPhase("done");
        Sound.success();
        if (status) { status.textContent = "Mesej diterima. Terima kasih — ini demo luar talian, tiada data dihantar."; status.className = "form-status is-ok"; }
        if (form) form.reset();
      }, 1100);
    });
    track.addEventListener("pointercancel", reset);

    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { move(offset + 30); e.preventDefault(); }
      if (e.key === "ArrowLeft") { move(offset - 30); e.preventDefault(); }
      if (e.key === "Enter" || e.key === " ") { move(max); track.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); }
    });
  }

  function validateContact(form) {
    var nama = form.querySelector("#nama");
    var email = form.querySelector("#email");
    var mesej = form.querySelector("#mesej");
    if (!nama || !email || !mesej) return true;
    var badN = !nama.value.trim();
    var badE = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    var badM = !mesej.value.trim();
    [["nama", badN], ["email", badE], ["mesej", badM]].forEach(function (pair) {
      var field = document.querySelector("[data-field='" + pair[0] + "']");
      if (field) field.classList.toggle("has-error", pair[1]);
    });
    var st = byId("form-status");
    if ((badN || badE || badM) && st) {
      st.textContent = "Ada ruang yang belum diisi dengan betul.";
      st.className = "form-status is-error";
    }
    return !(badN || badE || badM);
  }

  function initContactForm() {
    var form = byId("contact-form");
    if (!form) return;
    all("input, textarea", form).forEach(function (input) {
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field) field.classList.remove("has-error");
      });
    });
  }

  /* ---------------- AI ASSISTANT (luar talian) ---------------- */
  function initAssistant() {
    var log = byId("chat-log");
    var input = byId("chat-input");
    var send = byId("chat-send");
    if (!log || !input || !send) return;

    function bubble(text, who) {
      var el = document.createElement("div");
      el.className = "bubble " + who;
      el.textContent = text;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }
    function answer(q) {
      var s = q.toLowerCase();
      if (/kemahiran|skills|teknolog|stack/.test(s)) return "Kemahiran utama: HTML, CSS, JavaScript, reka bentuk antara muka, animasi ringan, accessibility, dan amalan offline-first. Semua dibina tanpa dependency luar.";
      if (/karya|projek|project|best/.test(s)) return "Antara karya saya: CALENDER 2026, RADIO MALAYSIA VERSI GELAP, WAKTU SOLAT MALAYSIA 2026, MILLAGE MINYAK dan PASSWORD GENERATOR. Buka halaman Karya untuk 21 laman dan pautannya.";
      if (/pengalaman|experience|kerja|eksperimen/.test(s)) return "Ini portfolio hobi: tiada pengalaman rasmi atau sijil. Yang ada ialah eksperimen frontend, sistem visual kecil, dan laman yang berfungsi terus dari fail tempatan.";
      if (/reka|design|visual|warna/.test(s)) return "Saya bermula dari rujukan yang sengaja direka, kemudian menetapkan warna, ritma dan state secara konkrit — bukan sekadar meminta 'laman yang keren'.";
      if (/hubung|contact|emel/.test(s)) return "Buka halaman Hubungi untuk borang dan senarai saluran. Borang ini berfungsi sepenuhnya luar talian sebagai demo.";
      return "Saya demo asisten luar talian. Tanya tentang kemahiran, karya, eksperimen, log bina, reka bentuk atau cara hubungi Zahiruddin.";
    }
    function submit(text) {
      var q = (text || input.value || "").trim();
      if (!q) return;
      bubble(q, "me");
      input.value = "";
      send.disabled = true;
      var typing = bubble("Sedang berfikir…", "bot");
      window.setTimeout(function () {
        typing.textContent = answer(q);
        send.disabled = false;
        log.scrollTop = log.scrollHeight;
        Sound.click();
      }, 480);
    }
    send.addEventListener("click", function () { submit(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
    });
    input.addEventListener("input", function () { send.disabled = !input.value.trim(); });
    all("[data-suggest]").forEach(function (chip) {
      chip.addEventListener("click", function () { submit(chip.getAttribute("data-suggest")); });
    });
    var clear = byId("chat-clear");
    if (clear) clear.addEventListener("click", function () { log.innerHTML = ""; });
  }

  /* ---------------- KOMENTAR LOKAL (localStorage sahaja) ---------------- */
  function initComments() {
    var form = byId("comment-form");
    var list = byId("comment-list");
    if (!form || !list) return;
    var KEY = "z_komentar";
    var COOL = 30000;
    var data = [];
    try {
      var raw = localStorage.getItem(KEY);
      data = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(data)) data = [];
    } catch (e) { data = []; }
    var status = byId("comment-status");
    var clearAll = byId("comment-clear-all");
    var bar = byId("comment-cooldown");
    var fill = bar ? bar.querySelector("i") : null;

    function save() {
      try {
        if (data.length) localStorage.setItem(KEY, JSON.stringify(data.slice(0, 40)));
        else localStorage.removeItem(KEY);
      } catch (e) {}
    }

    function render() {
      list.innerHTML = "";
      if (clearAll) clearAll.disabled = !data.length;
      if (!data.length) {
        var empty = document.createElement("p");
        empty.className = "comment-empty";
        empty.textContent = "Belum ada nota. Jadilah yang pertama.";
        list.appendChild(empty);
        return;
      }
      data.slice().reverse().slice(0, 12).forEach(function (item, ri) {
        var idx = data.length - 1 - ri;
        var el = document.createElement("article");
        el.className = "comment-item";
        var head = document.createElement("div");
        head.className = "comment-item__head";
        var b = document.createElement("b");
        b.textContent = String(item.nama || "Tanpa nama");
        var t = document.createElement("time");
        try {
          t.textContent = new Date(item.masa).toLocaleString("ms-MY", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
        } catch (e) { t.textContent = ""; }
        var del = document.createElement("button");
        del.type = "button";
        del.className = "comment-del";
        del.textContent = "Padam";
        del.setAttribute("aria-label", "Padam nota daripada " + (item.nama || "Tanpa nama"));
        del.addEventListener("click", function () {
          data.splice(idx, 1);
          save();
          render();
          syncCooldown();
          if (status) { status.textContent = "Nota dipadam."; status.className = "form-status is-ok"; }
          Sound.success();
        });
        head.appendChild(b); head.appendChild(t); head.appendChild(del);
        var p = document.createElement("p");
        p.textContent = String(item.mesej || "");
        el.appendChild(head); el.appendChild(p);
        list.appendChild(el);
      });
    }
    function latest() {
      var last = 0;
      data.forEach(function (x) { if (x.masa > last) last = x.masa; });
      return last;
    }
    function left() { return Math.max(0, COOL - (Date.now() - latest())); }
    function syncCooldown() {
      if (!bar || !fill) return;
      var ms = left();
      if (ms <= 0) {
        bar.classList.remove("is-on");
        bar.setAttribute("aria-valuenow", "100");
        fill.style.transform = "scaleX(1)";
        return;
      }
      var ratio = 1 - ms / COOL;
      bar.classList.add("is-on");
      bar.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      fill.style.transform = "scaleX(" + ratio + ")";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var wait = left();
      if (wait > 0) {
        if (status) { status.textContent = "Tunggu " + Math.ceil(wait / 1000) + " saat lagi sebelum menambah nota."; status.className = "form-status is-error"; }
        syncCooldown();
        return;
      }
      var nama = byId("comment-name");
      var mesej = byId("comment-msg");
      var n = nama ? nama.value.trim() : "";
      var m = mesej ? mesej.value.trim() : "";
      [["comment-name", !n], ["comment-msg", !m]].forEach(function (pair) {
        var field = document.querySelector("[data-field='" + pair[0] + "']");
        if (field) field.classList.toggle("has-error", pair[1]);
      });
      if (!n || !m) {
        if (status) { status.textContent = "Isi nama dan nota ringkas dahulu."; status.className = "form-status is-error"; }
        return;
      }
      data.push({ nama: n.slice(0, 40), mesej: m.slice(0, 180), masa: Date.now() });
      save();
      if (nama) nama.value = "";
      if (mesej) mesej.value = "";
      if (status) { status.textContent = "Nota disimpan pada peranti ini sahaja."; status.className = "form-status is-ok"; }
      render();
      syncCooldown();
      Sound.success();
    });

    render();
    syncCooldown();
    if (clearAll) {
      clearAll.addEventListener("click", function () {
        if (!data.length) return;
        if (!window.confirm("Padam semua nota pada peranti ini?")) return;
        data = [];
        save();
        render();
        syncCooldown();
        if (status) { status.textContent = "Semua nota dipadam."; status.className = "form-status is-ok"; }
        Sound.success();
      });
    }
    if (!reduceMotion) window.setInterval(syncCooldown, 500);
  }

  /* ---------------- LANYARD DRAG (DESKTOP) ---------------- */
  function initHeroLanyardDrag() {
    var root = document.getElementById("z-lanyard-root");
    var desktop = window.matchMedia("(min-width: 1024px)");
    if (!root || !desktop.matches) return;

    var canvas = null;
    var dragging = false;

    function getCanvas() {
      if (canvas && canvas.isConnected) return canvas;
      canvas = root.querySelector(".lanyard-canvas");
      if (canvas) {
        canvas.setPointerCapture = function () {};
        canvas.releasePointerCapture = function () {};
      }
      return canvas;
    }
    function forward(type, e) {
      var c = getCanvas();
      if (!c) return;
      var sent = new PointerEvent(type, {
        bubbles: true, cancelable: true,
        clientX: e.clientX, clientY: e.clientY,
        pointerId: e.pointerId || 1, pointerType: e.pointerType || "mouse",
        button: e.button || 0, buttons: e.buttons || 0
      });
      sent.__zLanyardForward = true;
      c.dispatchEvent(sent);
    }

    document.addEventListener("pointerdown", function (e) {
      if (e.__zLanyardForward || !desktop.matches) return;
      forward("pointerdown", e);
      var c = getCanvas();
      if (c && c.style.cursor === "grabbing") {
        dragging = true;
        e.preventDefault();
      }
    }, true);
    document.addEventListener("pointermove", function (e) {
      if (e.__zLanyardForward || !desktop.matches) return;
      forward("pointermove", e);
    }, true);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
      document.addEventListener(type, function (e) {
        if (e.__zLanyardForward || !desktop.matches) return;
        forward(type, e);
        dragging = false;
      }, true);
    });
  }


  /* ---------------- EXPERIENCE RAIL ---------------- */
  function initExperienceRail() {
    var rail = byId("experience-rail");
    if (!rail) return;
    var prev = byId("rail-prev");
    var next = byId("rail-next");
    var count = byId("rail-count");
    var cards = all(".rail-card", rail);
    if (!cards.length) return;

    function pad2(n) { return n < 10 ? "0" + n : String(n); }
    function step() {
      var cs = getComputedStyle(rail);
      var gap = parseFloat(cs.columnGap || cs.gap) || 16;
      return cards[0].getBoundingClientRect().width + gap;
    }
    function current() {
      var max = rail.scrollWidth - rail.clientWidth;
      if (max <= 0) return 0;
      return Math.min(cards.length - 1, Math.max(0, Math.round(rail.scrollLeft / step())));
    }
    function sync() {
      var i = current();
      if (count) count.textContent = pad2(i + 1) + " / " + pad2(cards.length);
      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
    }
    function behavior() { return reduceMotion ? "auto" : "smooth"; }
    function go(dir) { rail.scrollBy({ left: dir * step(), behavior: behavior() }); }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    rail.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);

    rail.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    });

    var dragging = false, moved = false, startX = 0, startScroll = 0;
    rail.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      dragging = true; moved = false;
      startX = e.clientX; startScroll = rail.scrollLeft;
      rail.classList.add("is-dragging");
      try { rail.setPointerCapture(e.pointerId); } catch (err) {}
    });
    rail.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      rail.scrollLeft = startScroll - dx;
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove("is-dragging");
      try { rail.releasePointerCapture(e.pointerId); } catch (err) {}
      if (moved) rail.scrollTo({ left: current() * step(), behavior: behavior() });
      sync();
    }
    rail.addEventListener("pointerup", endDrag);
    rail.addEventListener("pointercancel", endDrag);

    sync();
  }

  /* ---------------- YEAR ---------------- */
  function initYear() {
    all("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* ---------------- COPY EMAIL (fallback untuk file://) ---------------- */
  function initCopyEmail() {
    var btn = document.querySelector('[data-copy-email]');
    if (!btn || !document.body) return;
    var toast = null, timer = 0;
    function show(msg) {
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'copy-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
      }
      toast.textContent = msg;
      toast.classList.add('is-on');
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
    }
    function fallback(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return ok;
    }
    btn.addEventListener('click', function () {
      var email = 'zahiruddin0@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { show('Emel disalin'); }, function () {
          show(fallback(email) ? 'Emel disalin' : 'Salin manual: ' + email);
        });
      } else {
        show(fallback(email) ? 'Emel disalin' : 'Salin manual: ' + email);
      }
    });
  }

  /* ---------------- PENJAGA KECIL (mesin keadaan ikut sumber asal) ---------------- */
  function initMascots() {
    var host = document.querySelector(".z-mascots");
    if (!host || !window.matchMedia || reduceMotion) return;
    var nodes = host.querySelectorAll(".z-mascot");
    if (nodes.length !== 2) return;
    var fine = window.matchMedia("(pointer: fine)");
    var coarse = window.matchMedia("(pointer: coarse)");
    var narrow = window.matchMedia("(max-width: 720px)");
    var mx = -9999, my = -9999, raf = 0, last = 0;
    var PHRASES = ["Hi! 👋", "Selamat datang! ✨", "Salam! 😊", "Jom tengok karya! 🚀",
      "Tinggalkan nota! ✍️", "Hubungi saya! 💬", "Klik projek! 🖱️", "Yay! 🎉",
      "Aku di sini! 🙌", "Jom explore! 🚀"];
    var pets = [
      { el: nodes[0], flip: nodes[0].querySelector("[data-mascot-flip]"), bubble: nodes[0].querySelector("[data-mascot-bubble]"),
        shadow: nodes[0].querySelector(".z-mascot-shadow"),
        x: -100, y: 0, vy: 0, rot: 0, vx: 0, target: window.innerWidth * .3,
        action: "walking", mood: "normal", timer: 100, talk: 0, face: 1, hi: "Hi! 👋" },
      { el: nodes[1], flip: nodes[1].querySelector("[data-mascot-flip]"), bubble: nodes[1].querySelector("[data-mascot-bubble]"),
        shadow: nodes[1].querySelector(".z-mascot-shadow"),
        x: window.innerWidth + 100, y: 0, vy: 0, rot: 0, vx: 0, target: window.innerWidth * .7,
        action: "walking", mood: "normal", timer: 150, talk: 0, face: -1, hi: "Selamat datang! ✨" }
    ];
    for (var k = 0; k < pets.length; k++) {
      var wave = document.createElement("i");
      wave.className = "z-mascot-wave";
      wave.textContent = "🖐️";
      var zzz = document.createElement("i");
      zzz.className = "z-mascot-zzz";
      zzz.textContent = "z Z";
      pets[k].el.appendChild(wave);
      pets[k].el.appendChild(zzz);
    }
    function canRun() { return fine.matches && !coarse.matches && !narrow.matches; }
    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
    function setState(p, action, mood, timer) {
      p.action = action; p.mood = mood; p.timer = timer;
      p.el.classList.toggle("is-running", action === "running");
      p.el.classList.toggle("is-waving", action === "waving");
      p.el.classList.toggle("is-sleeping", action === "sleeping");
      p.el.classList.toggle("is-happy", mood === "happy" && action !== "running");
      p.el.classList.toggle("is-dizzy", mood === "dizzy");
    }
    function say(p, frames, text) {
      if (!p.bubble) return;
      p.bubble.textContent = text || p.hi;
      p.talk = frames || 75;
      p.el.classList.add("is-talking");
    }
    function frame(now) {
      raf = window.requestAnimationFrame(frame);
      if (document.hidden || !last) { last = now; return; }
      var step = Math.min(3, (now - last) / 16.66);
      last = now;
      var w = window.innerWidth;
      for (var i = 0; i < pets.length; i++) {
        var p = pets[i];
        var cxp = p.x + 17, cyp = window.innerHeight - 61;
        var dx = mx - cxp, dy = my - cyp;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var spinRate = 0;
        if (dist < 150) spinRate = (150 - dist) / 90 * 4;
        if (dist <= 60) spinRate = 6 + (60 - Math.max(0, dist)) / 60 * 10;
        if (dist <= 60 && p.action !== "cornered") {
          setState(p, "cornered", "dizzy", 0);
          p.y = 0; p.vy = 0; p.vx = 0;
          say(p, 70, "Pening! 😵");
        }
        if (p.action === "cornered") {
          if (dist > 78) {
            setState(p, "idle", "normal", 40);
            p.rot = 0;
            p.el.classList.remove("is-talking");
            p.bubble.textContent = "";
          } else {
            p.rot = (p.rot + spinRate * step) % 360;
            p.el.style.transform = "translate3d(" + p.x.toFixed(1) + "px," + (p.y - 4).toFixed(1) + "px,0)";
            p.flip.style.transform = "scaleX(" + (p.face > 0 ? 1 : -1) + ") rotate(" + p.rot.toFixed(1) + "deg)";
            p.flip.style.transition = "none";
            continue;
          }
        }
        p.timer -= step;
        if (p.talk > 0) {
          p.talk -= step;
          if (p.talk <= 0) { p.el.classList.remove("is-talking"); p.bubble.textContent = ""; }
        }
        if (p.action === "flipping") {
          p.vy += .6 * step;
          p.y += p.vy * step;
          p.rot += 12 * step;
          if (p.y >= 0 && p.vy > 0) {
            p.y = 0; p.vy = 0; p.rot = 0;
            setState(p, "idle", "happy", Math.max(0, p.timer));
          }
        }
        if (p.action === "waving" && p.timer <= 0) setState(p, "idle", "normal", 80);
        var near = Math.abs(mx - p.x) < 150 && Math.abs(my - (window.innerHeight - 44)) < 150;
        if (p.action !== "flipping" && p.action !== "waving") {
          if (near) {
            setState(p, "running", "running", 50);
            p.target = mx > p.x ? clamp(p.x - 300, 20, w - 80) : clamp(p.x + 300, 20, w - 80);
          } else if (p.timer <= 0) {
            var r = Math.random();
            if (r < .15) setState(p, "idle", "normal", 100 + Math.random() * 100);
            else if (r < .22) setState(p, "sleeping", "normal", 150 + Math.random() * 100);
            else if (r < .32) {
              say(p, 75, PHRASES[Math.floor(Math.random() * PHRASES.length)]);
              setState(p, "waving", "happy", 85);
            } else {
              setState(p, "walking", Math.random() > .8 ? "happy" : "normal", 100 + Math.random() * 200);
              p.target = 50 + Math.random() * Math.max(60, w - 150);
            }
          }
        }
        if (p.action === "walking" || p.action === "running") {
          var d = p.target - p.x;
          var speed = p.action === "running" ? 6 : 1.5;
          var accel = p.action === "running" ? .4 : .05;
          p.vx += (d > 0 ? 1 : (d < 0 ? -1 : 0)) * accel * step;
          if (Math.abs(p.vx) > speed) p.vx = (p.vx > 0 ? 1 : -1) * speed;
          if (Math.abs(d) < 10) {
            p.vx *= .8;
            if (Math.abs(p.vx) < .5) {
              p.vx = 0;
              if (p.action !== "running") setState(p, "idle", p.mood, Math.max(20, p.timer));
            }
          }
          p.x += p.vx * step;
          if (p.vx > .5) p.face = -1;
          if (p.vx < -.5) p.face = 1;
        } else if (p.action !== "flipping" && p.action !== "waving") {
          p.vx *= .8;
          p.x += p.vx * step;
        }
        if (spinRate > 0 && p.action !== "flipping") {
          p.rot = (p.rot + spinRate * step) % 360;
        } else if (spinRate === 0 && p.rot !== 0 && p.action !== "flipping") {
          p.rot += (0 - p.rot) * Math.min(1, .15 * step);
          if (Math.abs(p.rot) < .5) p.rot = 0;
        }
        p.x = clamp(p.x, -50, w + 50);
        p.el.style.transform = "translate3d(" + p.x.toFixed(1) + "px," + (p.y - 4).toFixed(1) + "px,0)";
        p.flip.style.transform = "scaleX(" + (p.face > 0 ? 1 : -1) + ") rotate(" + p.rot.toFixed(1) + "deg)";
        p.flip.style.transition = p.action === "flipping" ? "none" : "transform 0.2s";
        if (p.shadow) {
          p.shadow.style.transform = "translateX(-50%) scale(" + (p.y < -5 ? .5 : 1) + ")";
          p.shadow.style.opacity = p.y < -5 ? ".3" : "1";
        }
      }
    }
    function onMove(e) { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; } }
    function onResize() {
      if (canRun()) {
        host.style.display = "";
        if (!raf) { last = 0; raf = window.requestAnimationFrame(frame); }
      } else {
        host.style.display = "none";
        if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      }
    }
    for (var j = 0; j < pets.length; j++) {
      (function (p) {
        p.el.addEventListener("click", function () {
          if (!canRun()) return;
          var r = Math.random();
          if (r < .35) {
            p.talk = 0;
            p.bubble.textContent = "";
            p.el.classList.remove("is-talking");
            setState(p, "flipping", "happy", 60);
            p.y = 0; p.vy = -12; p.rot = 0;
          } else if (r < .7) {
            say(p, 80, PHRASES[Math.floor(Math.random() * PHRASES.length)]);
            setState(p, "waving", "happy", 90);
          } else {
            say(p, 60, "Yay! 🎉");
            setState(p, "flipping", "happy", 40);
            p.y = 0; p.vy = -8; p.rot = 0;
          }
        });
      })(pets[j]);
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    onResize();
    window.setTimeout(function () { if (canRun()) say(pets[0], 90); }, 5000);
    window.setTimeout(function () { if (canRun()) say(pets[1], 90); }, 7000);
  }

  /* ---------------- BOOT ---------------- */
  /* ---------------- TARGET CURSOR (reticle + lerp) ---------------- */
  function initZTargetCursor() {
    var host = document.querySelector(".z-target-cursor");
    if (!host || !window.matchMedia || reduceMotion) return;
    var selector = "a, button, select, input, textarea, label, summary, .cursor-target, [data-cursor-target='true']";
    var raf = 0, visible = false, pressed = false, target = null;
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var x = mx, y = my, w = 34, h = 34;

    function canRun() {
      return window.matchMedia("(pointer: fine)").matches &&
        !window.matchMedia("(pointer: coarse)").matches &&
        !window.matchMedia("(max-width: 720px)").matches;
    }
    function pick(e) {
      var el = e.target instanceof Element ? e.target : null;
      var hit = el && el.closest ? el.closest(selector) : null;
      target = hit && hit instanceof HTMLElement &&
        !hit.hasAttribute("disabled") &&
        hit.getAttribute("aria-disabled") !== "true" &&
        !hit.closest("[aria-hidden='true']") ? hit : null;
    }
    function frame() {
      var r = target && target.getBoundingClientRect();
      if (r && r.width > 0 && r.height > 0) {
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        x += (cx + (mx - cx) * .08 - x) * .34;
        y += (cy + (my - cy) * .08 - y) * .34;
        w += (r.width + 20 - w) * .34;
        h += (r.height + 20 - h) * .34;
        host.classList.add("is-targeting");
      } else {
        x += (mx - x) * .24;
        y += (my - y) * .24;
        w += (34 - w) * .24;
        h += (34 - h) * .24;
        host.classList.remove("is-targeting");
      }
      host.classList.toggle("is-visible", visible);
      host.classList.toggle("is-pressed", pressed);
      host.style.width = w + "px";
      host.style.height = h + "px";
      host.style.transform = "translate3d(" + (x - w / 2) + "px, " + (y - h / 2) + "px, 0)";
      raf = window.requestAnimationFrame(frame);
    }
    function onMove(e) {
      if (e.pointerType !== "mouse") return;
      visible = true; mx = e.clientX; my = e.clientY; pick(e);
    }
    function onOver(e) { if (e.pointerType === "mouse") pick(e); }
    function onDown(e) { if (e.pointerType === "mouse") pressed = true; }
    function onUp() { pressed = false; }
    function onLeave() { visible = false; target = null; }
    function enable() {
      document.body.classList.add("z-cursor-active");
      host.classList.add("is-ready");
      if (!raf) raf = window.requestAnimationFrame(frame);
    }
    function disable() {
      visible = false; pressed = false; target = null;
      document.body.classList.remove("z-cursor-active");
      host.classList.remove("is-ready", "is-visible", "is-pressed", "is-targeting");
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }
    function check() { canRun() ? enable() : disable(); }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", check, { passive: true });
    check();
  }

  /* ---------------- HERO TYPEWRITER ---------------- */
  function initHeroTypewriter() {
    var nodes = all("[data-typewriter]");
    if (!nodes.length) return;
    var phrases = ["Bina laman", "Eksperimen UI", "Eksplorasi kod", "Buat seronok saja"];
    if (reduceMotion) {
      nodes.forEach(function (el) { el.textContent = phrases[0]; });
      return;
    }
    nodes.forEach(function (el, index) {
      var phrase = 0;
      var letter = 0;
      var deleting = false;
      function tick() {
        var word = phrases[phrase];
        if (!deleting) {
          letter++;
          el.textContent = word.slice(0, letter);
          if (letter >= word.length) {
            deleting = true;
            window.setTimeout(tick, 2000);
            return;
          }
          window.setTimeout(tick, 90);
        } else {
          letter--;
          el.textContent = word.slice(0, letter);
          if (letter <= 0) {
            deleting = false;
            phrase = (phrase + 1) % phrases.length;
            window.setTimeout(tick, 320);
            return;
          }
          window.setTimeout(tick, 45);
        }
      }
      window.setTimeout(tick, 260 + index * 40);
    });
  }
  function boot() {
    initTheme();
    initMenu();
    initSmoothScroll();
    initHeroLanyardDrag();
    initHeroTypewriter();
    initZTargetCursor();
    initMascots();
    initCopyEmail();
    initSound();
    initSoundToggle();
    initGlowCards();
    initLoader();
    initPixels();
    initReveal();
    initProjects();
    initSkills();
    initTechStack();
    initWall();
    initSlide();
    initContactForm();
    initComments();
    initExperienceRail();
    initAssistant();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
