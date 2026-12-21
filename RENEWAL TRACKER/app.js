(() => {
  "use strict";

  // ---------- Utilities ----------
  const STORAGE_KEY = "renewal_tracker_v1";
  const THEME_KEY = "renewal_tracker_theme";
  const API_CFG_KEY = "renewal_tracker_api_cfg";

  const $ = (id) => document.getElementById(id);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function parseISODate(str) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(str || ""))) return null;
    const [y, m, d] = str.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function formatDateMY(str) {
    const dt = parseISODate(str);
    if (!dt) return "-";
    return dt.toLocaleDateString("ms-MY", { day: "2-digit", month: "short", year: "numeric" });
  }

  function daysUntil(dateStr) {
    const dt = parseISODate(dateStr);
    if (!dt) return null;
    const now = parseISODate(todayISO());
    const diffMs = dt.setHours(0,0,0,0) - now.setHours(0,0,0,0);
    return Math.round(diffMs / 86400000);
  }

  function addCycle(dateStr, cycleType, cycleDays) {
    const dt = parseISODate(dateStr);
    if (!dt) return dateStr;
    if (cycleType === "monthly") {
      const day = dt.getDate();
      dt.setDate(1);
      dt.setMonth(dt.getMonth() + 1);
      const lastDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
      dt.setDate(Math.min(day, lastDay));
    } else if (cycleType === "yearly") {
      const day = dt.getDate();
      const month = dt.getMonth();
      dt.setFullYear(dt.getFullYear() + 1);
      // Feb 29 handling
      if (month === 1 && day === 29 && dt.getMonth() === 2) {
        dt.setDate(0);
      }
    } else {
      dt.setDate(dt.getDate() + Number(cycleDays || 0));
    }
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function cycleLabel(item) {
    if (item.cycle_type === "monthly") return "Bulanan";
    if (item.cycle_type === "yearly") return "Tahunan";
    const n = Number(item.cycle_days || 0);
    return n ? `Setiap ${n} hari` : "Custom";
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  function downloadJSON(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ---------- State ----------
  const state = {
    items: [],
    categories: [],
    settings: {
      reminder_days_1: "30",
      reminder_days_2: "7",
    },
    view: "dashboard",
    filter: { search: "", category: "all", status: "all" },
    api: { url: "", key: "" },
    lastSync: null,
  };

  function defaultData() {
    const now = new Date().toISOString();
    return {
      items: [],
      categories: [
        { id: "cat_sim", name: "SIM", sort_order: 1, created_at: now },
        { id: "cat_google", name: "Google", sort_order: 2, created_at: now },
        { id: "cat_lain", name: "Lain-lain", sort_order: 3, created_at: now },
      ],
      settings: {
        reminder_days_1: "30",
        reminder_days_2: "7",
      },
    };
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      const base = defaultData();
      return {
        items: Array.isArray(parsed.items) ? parsed.items : base.items,
        categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : base.categories,
        settings: { ...base.settings, ...(parsed.settings || {}) },
      };
    } catch {
      return defaultData();
    }
  }

  function saveLocal() {
    const payload = {
      items: state.items,
      categories: state.categories,
      settings: state.settings,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  function loadApiCfg() {
    try {
      const raw = localStorage.getItem(API_CFG_KEY);
      if (!raw) return { url: "", key: "" };
      const parsed = JSON.parse(raw);
      return { url: String(parsed.url || "").trim(), key: String(parsed.key || "").trim() };
    } catch {
      return { url: "", key: "" };
    }
  }

  function saveApiCfg(cfg) {
    localStorage.setItem(API_CFG_KEY, JSON.stringify({ url: cfg.url || "", key: cfg.key || "" }));
  }

  function isApiMode() {
    return Boolean(state.api.url && state.api.key);
  }

  async function apiFetch(path, options = {}) {
    const base = state.api.url.replace(/\/+$/, "");
    const res = await fetch(base + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": state.api.key,
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `Ralat API (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  async function bootstrap() {
    if (isApiMode()) {
      const data = await apiFetch("/api/bootstrap", { method: "GET" });
      state.categories = Array.isArray(data.categories) ? data.categories : [];
      state.items = Array.isArray(data.items) ? data.items : [];
      state.settings = { ...defaultData().settings, ...(data.settings || {}) };
      state.lastSync = new Date();
    } else {
      const data = loadLocal();
      state.categories = data.categories;
      state.items = data.items;
      state.settings = data.settings;
      state.lastSync = null;
    }
  }
  // ---------- Derived ----------
  function getCategoryName(id) {
    const c = state.categories.find((x) => x.id === id);
    return c ? c.name : "Tanpa kategori";
  }

  function getReminderDays() {
    const d1 = Math.max(1, Number(state.settings.reminder_days_1 || 30));
    const d2 = Math.max(1, Number(state.settings.reminder_days_2 || 7));
    // ensure d1 >= d2 for display logic; but keep both as configured
    return { early: d1, critical: d2 };
  }

  function getStatus(item) {
    const days = daysUntil(item.next_renewal_date);
    const { early, critical } = getReminderDays();
    if (days === null) return { key: "unknown", label: "Tarikh tidak sah", badge: "badge-muted", days: null };
    if (days < 0) return { key: "overdue", label: `Overdue ${Math.abs(days)} hari`, badge: "badge-danger", days };
    if (days === 0) return { key: "overdue", label: "Due hari ini", badge: "badge-danger", days };
    if (days <= critical) return { key: "soon7", label: `Due dalam ${days} hari`, badge: "badge-warn", days };
    if (days <= early) return { key: "soon30", label: `Due dalam ${days} hari`, badge: "badge-warn", days };
    return { key: "ok", label: `Dalam ${days} hari`, badge: "badge-ok", days };
  }

  function filteredItems() {
    const search = state.filter.search.trim().toLowerCase();
    const { category, status } = state.filter;
    return state.items
      .filter((item) => item.active !== 0 && item.active !== false)
      .filter((item) => {
        if (category !== "all" && item.category_id !== category) return false;
        const st = getStatus(item);
        if (status === "overdue" && st.key !== "overdue") return false;
        if (status === "soon7") {
          const days = st.days;
          const { critical } = getReminderDays();
          if (days === null || days <= 0 || days > critical) return false;
        }
        if (status === "soon30") {
          const days = st.days;
          const { early, critical } = getReminderDays();
          if (days === null || days < 0 || days <= critical || days > early) return false;
        }
        if (status === "ok") {
          const days = st.days;
          const { early } = getReminderDays();
          if (days === null || days <= early) return false;
        }
        if (!search) return true;
        const hay = `${item.name} ${getCategoryName(item.category_id)} ${item.notes || ""} ${item.cost || ""}`.toLowerCase();
        return hay.includes(search);
      })
      .sort((a, b) => {
        const da = a.next_renewal_date || "9999-12-31";
        const db = b.next_renewal_date || "9999-12-31";
        if (da !== db) return da < db ? -1 : 1;
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
  }

  // ---------- Rendering ----------
  function renderStats() {
    const active = state.items.filter((i) => i.active !== 0 && i.active !== false);
    const { early, critical } = getReminderDays();
    let overdue = 0, soon7 = 0, soon30 = 0;
    for (const item of active) {
      const days = daysUntil(item.next_renewal_date);
      if (days === null) continue;
      if (days <= 0) overdue++;
      else if (days <= critical) soon7++;
      else if (days <= early) soon30++;
    }
    $("statOverdue").textContent = String(overdue);
    $("statSoon7").textContent = String(soon7);
    $("statSoon30").textContent = String(soon30);
    $("statTotal").textContent = String(active.length);
  }

  function renderCategoryOptions() {
    const filter = $("categoryFilter");
    const itemCat = $("itemCategory");
    const currentFilter = state.filter.category;
    const cats = [...state.categories].sort((a,b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name));

    filter.innerHTML = `<option value="all">Semua kategori</option>` +
      cats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join("");
    filter.value = cats.some(c => c.id === currentFilter) ? currentFilter : "all";
    state.filter.category = filter.value;

    itemCat.innerHTML = `<option value="">Tanpa kategori</option>` +
      cats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join("");
  }

  function renderItems() {
    const container = $("itemsContainer");
    const items = filteredItems();
    $("emptyState").hidden = items.length !== 0;
    container.innerHTML = items.map((item) => {
      const st = getStatus(item);
      const cat = getCategoryName(item.category_id);
      const date = formatDateMY(item.next_renewal_date);
      const time = item.renewal_time ? `, ${escapeHtml(item.renewal_time)}` : "";
      const note = item.notes ? escapeHtml(item.notes) : "Tiada nota";
      const cost = item.cost ? escapeHtml(item.cost) : "-";
      return `
        <article class="item-row" data-id="${escapeHtml(item.id)}">
          <div class="item-name-wrap item-cell">
            <p class="item-meta-label">Item</p>
            <p class="item-name">${escapeHtml(item.name)}</p>
            <p class="item-note" title="${escapeHtml(item.notes || "")}">${note}</p>
          </div>
          <div class="item-cell">
            <p class="item-meta-label">Kategori</p>
            <span class="category-pill">${escapeHtml(cat)}</span>
          </div>
          <div class="item-cell">
            <p class="item-meta-label">Tarikh renew</p>
            <p class="item-date">${date}${time}</p>
            <p class="item-sub">${escapeHtml(cycleLabel(item))}</p>
          </div>
          <div class="item-cell">
            <p class="item-meta-label">Status / Kos</p>
            <span class="badge ${st.badge}">${escapeHtml(st.label)}</span>
            <p class="item-sub">Kos: ${cost}</p>
          </div>
          <div class="item-actions">
            <button class="action-btn action-btn-primary" data-action="renew" data-id="${escapeHtml(item.id)}" type="button">Sudah renew</button>
            <button class="action-btn" data-action="edit" data-id="${escapeHtml(item.id)}" type="button">Edit</button>
            <button class="action-btn action-btn-danger" data-action="delete" data-id="${escapeHtml(item.id)}" type="button">Padam</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderCategoryManager() {
    const root = $("categoryManagerList");
    const cats = [...state.categories].sort((a,b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name));
    root.innerHTML = cats.map((c) => `
      <div class="category-manage-item" data-cat-id="${escapeHtml(c.id)}">
        <input class="category-manage-input" data-cat-name-input="${escapeHtml(c.id)}" value="${escapeHtml(c.name)}" />
        <button class="action-btn" data-action="save-cat" data-id="${escapeHtml(c.id)}" type="button">Simpan</button>
        <button class="action-btn action-btn-danger" data-action="delete-cat" data-id="${escapeHtml(c.id)}" type="button">Padam</button>
      </div>
    `).join("") || `<p class="muted-text">Tiada kategori.</p>`;
  }

  function renderSettings() {
    $("settingReminder30").value = String(state.settings.reminder_days_1 || 30);
    $("settingReminder7").value = String(state.settings.reminder_days_2 || 7);
    $("settingApiUrl").value = state.api.url || "";
    $("settingApiKey").value = state.api.key || "";
    updateStorageLabel();
    renderCategoryManager();
  }

  function updateStorageLabel() {
    const el = $("storageModeLabel");
    const sync = $("lastSyncLabel");
    if (isApiMode()) {
      el.textContent = "Cloudflare D1 (API)";
      sync.textContent = state.lastSync ? `Sync: ${state.lastSync.toLocaleString("ms-MY")}` : "Belum disegerakkan";
    } else {
      el.textContent = "Local (peranti ini)";
      sync.textContent = "Mod local (localStorage)";
    }
  }

  function renderAll() {
    renderStats();
    renderCategoryOptions();
    renderItems();
    renderSettings();
    updateStorageLabel();
  }
  // ---------- CRUD ----------
  async function createItem(payload) {
    if (isApiMode()) {
      const created = await apiFetch("/api/items", { method: "POST", body: JSON.stringify(payload) });
      state.items.push(created);
    } else {
      const item = { ...payload, id: uid("item"), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      state.items.push(item);
      saveLocal();
    }
  }

  async function updateItem(id, payload) {
    if (isApiMode()) {
      const updated = await apiFetch(`/api/items/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
      state.items = state.items.map((i) => i.id === id ? updated : i);
    } else {
      state.items = state.items.map((i) => i.id === id ? { ...i, ...payload, id, updated_at: new Date().toISOString() } : i);
      saveLocal();
    }
  }

  async function deleteItem(id) {
    if (isApiMode()) {
      await apiFetch(`/api/items/${encodeURIComponent(id)}`, { method: "DELETE" });
      state.items = state.items.filter((i) => i.id !== id);
    } else {
      state.items = state.items.filter((i) => i.id !== id);
      saveLocal();
    }
  }

  async function renewItem(id) {
    if (isApiMode()) {
      const updated = await apiFetch(`/api/items/${encodeURIComponent(id)}/renew`, { method: "POST" });
      state.items = state.items.map((i) => i.id === id ? updated : i);
    } else {
      state.items = state.items.map((i) => {
        if (i.id !== id) return i;
        return { ...i, next_renewal_date: addCycle(i.next_renewal_date, i.cycle_type, i.cycle_days), updated_at: new Date().toISOString() };
      });
      saveLocal();
    }
  }

  async function createCategory(name) {
    if (isApiMode()) {
      const created = await apiFetch("/api/categories", { method: "POST", body: JSON.stringify({ name, sort_order: state.categories.length + 1 }) });
      state.categories.push(created);
    } else {
      state.categories.push({ id: uid("cat"), name, sort_order: state.categories.length + 1, created_at: new Date().toISOString() });
      saveLocal();
    }
  }

  async function updateCategory(id, name) {
    if (isApiMode()) {
      const updated = await apiFetch(`/api/categories/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ name }) });
      state.categories = state.categories.map((c) => c.id === id ? updated : c);
    } else {
      state.categories = state.categories.map((c) => c.id === id ? { ...c, name } : c);
      saveLocal();
    }
  }

  async function deleteCategory(id) {
    if (isApiMode()) {
      await apiFetch(`/api/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
      state.categories = state.categories.filter((c) => c.id !== id);
      state.items = state.items.map((i) => i.category_id === id ? { ...i, category_id: null } : i);
    } else {
      state.categories = state.categories.filter((c) => c.id !== id);
      state.items = state.items.map((i) => i.category_id === id ? { ...i, category_id: null } : i);
      saveLocal();
    }
  }

  async function saveSetting(key, value) {
    if (isApiMode()) {
      await apiFetch(`/api/settings/${encodeURIComponent(key)}`, { method: "PUT", body: JSON.stringify({ value: String(value) }) });
      state.settings[key] = String(value);
    } else {
      state.settings[key] = String(value);
      saveLocal();
    }
  }

  // ---------- Modal / Form ----------
  function openModal() {
    const modal = $("itemModal");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }
  function closeModal() {
    const modal = $("itemModal");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    $("itemForm").reset();
    $("itemId").value = "";
    $("itemFormError").textContent = "";
    $("cycleDaysField").hidden = true;
  }

  function openAddItem() {
    $("itemModalTitle").textContent = "Tambah item";
    $("itemForm").reset();
    $("itemId").value = "";
    $("itemDate").value = todayISO();
    $("itemCycleType").value = "yearly";
    $("cycleDaysField").hidden = true;
    $("itemFormError").textContent = "";
    renderCategoryOptions();
    openModal();
    $("itemName").focus();
  }

  function openEditItem(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    $("itemModalTitle").textContent = "Edit item";
    $("itemId").value = item.id;
    $("itemName").value = item.name || "";
    renderCategoryOptions();
    $("itemCategory").value = item.category_id || "";
    $("itemCycleType").value = item.cycle_type || "yearly";
    $("itemDate").value = item.next_renewal_date || todayISO();
    $("itemTime").value = item.renewal_time || "";
    $("itemCycleDays").value = item.cycle_days || "";
    $("itemCost").value = item.cost || "";
    $("itemNotes").value = item.notes || "";
    $("cycleDaysField").hidden = $("itemCycleType").value !== "custom";
    $("itemFormError").textContent = "";
    openModal();
    $("itemName").focus();
  }

  function readItemForm() {
    const payload = {
      name: $("itemName").value.trim(),
      category_id: $("itemCategory").value || null,
      cycle_type: $("itemCycleType").value,
      next_renewal_date: $("itemDate").value,
      renewal_time: $("itemTime").value || null,
      cycle_days: $("itemCycleType").value === "custom" ? Number($("itemCycleDays").value) : null,
      cost: $("itemCost").value.trim() || null,
      notes: $("itemNotes").value.trim() || null,
      active: 1,
    };
    if (!payload.name) return { error: "Nama diperlukan." };
    if (!payload.next_renewal_date) return { error: "Tarikh renew diperlukan." };
    if (payload.cycle_type === "custom") {
      if (!Number.isFinite(payload.cycle_days) || payload.cycle_days < 1) return { error: "Isi bilangan hari untuk kitaran custom." };
      payload.cycle_days = Math.floor(payload.cycle_days);
    }
    return { value: payload };
  }

  // ---------- View / Theme ----------
  function showView(view) {
    state.view = view;
    $("dashboardPanel").hidden = view === "settings";
    $("settingsPanel").hidden = view !== "settings";
    qsa(".nav-item").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.view === view));
    if (view === "settings") renderSettings();
  }

  function applyTheme(theme) {
    // theme: "light" | "dark" | "system"
    const root = document.documentElement;
    if (theme === "light" || theme === "dark") root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
    localStorage.setItem(THEME_KEY, theme);
    const icon = $("themeToggleIcon");
    const text = $("themeToggleText");
    if (theme === "dark") { icon.textContent = "☾"; text.textContent = "Gelap"; }
    else if (theme === "light") { icon.textContent = "☀"; text.textContent = "Cerah"; }
    else { icon.textContent = "◐"; text.textContent = "Auto"; }
  }

  function cycleTheme() {
    const current = localStorage.getItem(THEME_KEY) || "system";
    const next = current === "system" ? "dark" : current === "dark" ? "light" : "system";
    applyTheme(next);
    toast(next === "system" ? "Tema: ikut sistem" : next === "dark" ? "Tema: gelap" : "Tema: cerah");
  }
  // ---------- Events ----------
  function openSidebar() {
    $("sidebar").classList.add("is-open");
    $("sidebarOverlay").classList.add("is-open");
    $("menuBtn").setAttribute("aria-expanded", "true");
  }
  function closeSidebar() {
    $("sidebar").classList.remove("is-open");
    $("sidebarOverlay").classList.remove("is-open");
    $("menuBtn").setAttribute("aria-expanded", "false");
  }

  function bindEvents() {
    // Sidebar drawer
    $("menuBtn").addEventListener("click", openSidebar);
    $("closeSidebarBtn").addEventListener("click", closeSidebar);
    $("sidebarOverlay").addEventListener("click", closeSidebar);

    // Nav
    qsa(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        if (view === "items") {
          showView("dashboard");
          closeSidebar();
          $("searchInput").focus();
          return;
        }
        showView(view);
        closeSidebar();
      });
    });

    // Theme
    $("themeToggle").addEventListener("click", cycleTheme);

    // Add
    $("addItemBtn").addEventListener("click", openAddItem);
    $("emptyAddBtn").addEventListener("click", openAddItem);

    // Modal close
    qsa("[data-close-modal]").forEach((el) => el.addEventListener("click", closeModal));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if ($("itemModal").classList.contains("is-open")) closeModal();
        closeSidebar();
      }
    });

    // Cycle type toggle
    $("itemCycleType").addEventListener("change", () => {
      $("cycleDaysField").hidden = $("itemCycleType").value !== "custom";
    });

    // Form submit
    $("itemForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const parsed = readItemForm();
      if (parsed.error) {
        $("itemFormError").textContent = parsed.error;
        return;
      }
      const id = $("itemId").value;
      const btn = $("saveItemBtn");
      btn.disabled = true;
      try {
        if (id) {
          await updateItem(id, parsed.value);
          toast("Item dikemas kini.");
        } else {
          await createItem(parsed.value);
          toast("Item ditambah.");
        }
        closeModal();
        renderAll();
      } catch (err) {
        $("itemFormError").textContent = err.message || "Ralat semasa menyimpan.";
      } finally {
        btn.disabled = false;
      }
    });

    // Item actions (delegate)
    $("itemsContainer").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === "edit") {
        openEditItem(id);
        return;
      }
      if (action === "delete") {
        const item = state.items.find((i) => i.id === id);
        const name = item ? item.name : "item ini";
        if (!confirm(`Padam "${name}"? Tindakan ini tak boleh diundur.`)) return;
        try {
          await deleteItem(id);
          toast("Item dipadam.");
          renderAll();
        } catch (err) {
          toast(err.message || "Ralat semasa memadam.");
        }
        return;
      }
      if (action === "renew") {
        try {
          await renewItem(id);
          toast("Tarikh renew dikemas kini.");
          renderAll();
        } catch (err) {
          toast(err.message || "Ralat semasa kemas kini.");
        }
      }
    });

    // Filters
    $("searchInput").addEventListener("input", (e) => { state.filter.search = e.target.value; renderItems(); });
    $("categoryFilter").addEventListener("change", (e) => { state.filter.category = e.target.value; renderItems(); });
    $("statusFilter").addEventListener("change", (e) => { state.filter.status = e.target.value; renderItems(); });

    // Settings: reminders
    $("saveSettingsBtn").addEventListener("click", async () => {
      const d1 = Math.max(1, Math.min(365, Number($("settingReminder30").value || 30)));
      const d2 = Math.max(1, Math.min(365, Number($("settingReminder7").value || 7)));
      try {
        await saveSetting("reminder_days_1", String(d1));
        await saveSetting("reminder_days_2", String(d2));
        renderAll();
        toast("Tetapan reminder disimpan.");
      } catch (err) {
        toast(err.message || "Ralat simpan tetapan.");
      }
    });

    // Category add
    $("addCategoryBtn").addEventListener("click", async () => {
      const input = $("newCategoryName");
      const name = input.value.trim();
      if (!name) return;
      try {
        await createCategory(name);
        input.value = "";
        renderAll();
        toast("Kategori ditambah.");
      } catch (err) {
        toast(err.message || "Ralat tambah kategori.");
      }
    });

    // Category manager actions
    $("categoryManagerList").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === "save-cat") {
        const input = document.querySelector(`[data-cat-name-input="${CSS.escape(id)}"]`);
        const name = input ? input.value.trim() : "";
        if (!name) { toast("Nama kategori tak boleh kosong."); return; }
        try {
          await updateCategory(id, name);
          renderAll();
          toast("Kategori dikemas kini.");
        } catch (err) {
          toast(err.message || "Ralat kemas kini kategori.");
        }
      }
      if (action === "delete-cat") {
        const cat = state.categories.find((c) => c.id === id);
        const name = cat ? cat.name : "kategori ini";
        if (!confirm(`Padam kategori "${name}"? Item yang guna kategori ni akan jadi "Tanpa kategori".`)) return;
        try {
          await deleteCategory(id);
          renderAll();
          toast("Kategori dipadam.");
        } catch (err) {
          toast(err.message || "Ralat padam kategori.");
        }
      }
    });

    // API settings
    $("saveApiBtn").addEventListener("click", async () => {
      state.api.url = $("settingApiUrl").value.trim();
      state.api.key = $("settingApiKey").value.trim();
      saveApiCfg(state.api);
      updateStorageLabel();
      try {
        await bootstrap();
        renderAll();
        $("apiStatusText").textContent = isApiMode() ? "Sambungan disimpan. Data dimuat dari API." : "API dikosongkan. Mod local digunakan.";
        toast("Tetapan sambungan disimpan.");
      } catch (err) {
        $("apiStatusText").textContent = "Sambungan disimpan, tapi gagal muat data: " + (err.message || "ralat");
        toast("Simpan ok, tapi gagal sync.");
      }
    });

    $("testApiBtn").addEventListener("click", async () => {
      const url = $("settingApiUrl").value.trim().replace(/\/+$/, "");
      const key = $("settingApiKey").value.trim();
      if (!url || !key) { $("apiStatusText").textContent = "Isi API URL dan API Key dulu."; return; }
      $("apiStatusText").textContent = "Menguji sambungan...";
      try {
        const res = await fetch(url + "/api/health", { headers: { "x-api-key": key } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        $("apiStatusText").textContent = "Sambungan OK. API boleh dihubungi.";
        toast("Sambungan OK.");
      } catch (err) {
        $("apiStatusText").textContent = "Gagal sambung: " + (err.message || "ralat");
      }
    });

    $("clearApiBtn").addEventListener("click", async () => {
      state.api = { url: "", key: "" };
      saveApiCfg(state.api);
      $("settingApiUrl").value = "";
      $("settingApiKey").value = "";
      $("apiStatusText").textContent = "Mod local digunakan.";
      await bootstrap();
      renderAll();
      toast("Beralih ke mod local.");
    });

    // Export / Import
    $("exportBtn").addEventListener("click", () => {
      const payload = {
        exported_at: new Date().toISOString(),
        app: "renewal-tracker",
        version: 1,
        data: {
          items: state.items,
          categories: state.categories,
          settings: state.settings,
        },
      };
      const date = todayISO();
      downloadJSON(`renewal-tracker-backup-${date}.json`, payload);
      toast("Backup JSON diexport.");
    });

    $("importBtn").addEventListener("click", () => $("importFileInput").click());
    $("importFileInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const data = parsed.data || parsed; // support both shapes
        const incomingItems = Array.isArray(data.items) ? data.items : [];
        const incomingCats = Array.isArray(data.categories) ? data.categories : [];
        const incomingSettings = data.settings && typeof data.settings === "object" ? data.settings : {};

        if (!incomingItems.length && !incomingCats.length && !Object.keys(incomingSettings).length) {
          throw new Error("Fail JSON tak mengandungi data yang sah.");
        }

        if (isApiMode()) {
          // Simple strategy: push items/categories/settings via API one by one.
          // For categories: update if exists else create with same id by creating then? API creates new id.
          // Easier: import into local then tell user to use local mode for import, or handle carefully.
          // We'll do a safe merge by checking existing IDs.
          const existingCatIds = new Set(state.categories.map(c => c.id));
          for (const c of incomingCats) {
            if (!c.name) continue;
            if (c.id && existingCatIds.has(c.id)) {
              await updateCategory(c.id, c.name);
            } else {
              // create via API (gets new id) - only if no matching name
              const nameExists = state.categories.some(x => x.name.toLowerCase() === String(c.name).toLowerCase());
              if (!nameExists) await createCategory(c.name);
            }
          }
          await bootstrap(); // refresh categories to map names
          const catByName = new Map(state.categories.map(c => [c.name.toLowerCase(), c.id]));
          const existingItemIds = new Set(state.items.map(i => i.id));
          for (const it of incomingItems) {
            if (!it.name || !it.next_renewal_date) continue;
            // map category by id or name
            let category_id = it.category_id && state.categories.some(c => c.id === it.category_id) ? it.category_id : null;
            if (!category_id && it.category_name) {
              category_id = catByName.get(String(it.category_name).toLowerCase()) || null;
            }
            const payload = {
              name: it.name,
              category_id,
              next_renewal_date: it.next_renewal_date,
              renewal_time: it.renewal_time || null,
              cycle_type: it.cycle_type || "yearly",
              cycle_days: it.cycle_days ?? null,
              cost: it.cost || null,
              notes: it.notes || null,
              active: it.active === 0 ? 0 : 1,
            };
            if (it.id && existingItemIds.has(it.id)) {
              await updateItem(it.id, payload);
            } else {
              await createItem(payload);
            }
          }
          for (const [k, v] of Object.entries(incomingSettings)) {
            if (v !== undefined && v !== null && String(v).trim() !== "") await saveSetting(k, String(v));
          }
          await bootstrap();
        } else {
          // Local merge
          const catById = new Map(state.categories.map(c => [c.id, c]));
          for (const c of incomingCats) {
            if (!c.id || !c.name) continue;
            catById.set(c.id, { ...catById.get(c.id), ...c });
          }
          // also ensure categories referenced by items exist minimally
          state.categories = Array.from(catById.values());

          const itemById = new Map(state.items.map(i => [i.id, i]));
          for (const it of incomingItems) {
            if (!it.name || !it.next_renewal_date) continue;
            const id = it.id || uid("item");
            itemById.set(id, { ...itemById.get(id), ...it, id });
          }
          state.items = Array.from(itemById.values());
          state.settings = { ...state.settings, ...incomingSettings };
          saveLocal();
        }

        renderAll();
        toast("Import berjaya.");
      } catch (err) {
        console.error(err);
        toast("Gagal import: " + (err.message || "ralat"));
      } finally {
        e.target.value = "";
      }
    });
  }

  // ---------- Init ----------
  async function init() {
    state.api = loadApiCfg();
    applyTheme(localStorage.getItem(THEME_KEY) || "system");
    bindEvents();
    showView("dashboard");

    try {
      await bootstrap();
      renderAll();
    } catch (err) {
      console.error(err);
      // fallback to local if API fails
      if (isApiMode()) {
        $("apiStatusText").textContent = "Gagal muat dari API. Semak URL/key. Data local tidak diubah.";
        toast("Gagal sambung API. Semak tetapan.");
        // Load local as fallback view so app still usable
        const local = loadLocal();
        // Don't overwrite state.items from local silently; just show message.
        // But better to show empty/local? keep state as-is (empty) and show error.
        renderAll();
      } else {
        const local = loadLocal();
        state.items = local.items;
        state.categories = local.categories;
        state.settings = local.settings;
        renderAll();
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
