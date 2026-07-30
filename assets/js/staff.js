/* ==========================================================================
   FOODLY ERP — staff.js
   Core runtime: icons, app shell rendering, navigation, theme, toasts,
   modals, ripples, animated counters, scroll reveal, page transitions.
   Vanilla JS, no dependencies, no sample business data.
   ========================================================================== */

(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- Icons */
  var ICONS = {
    dashboard: '<path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z"/>',
    kitchen: '<path d="M8 3v8a3 3 0 0 0 6 0V3"/><path d="M11 3v18"/><path d="M18 3c1.7 1.5 2.5 3.5 2.5 6S19.7 13 18 13v8"/>',
    tables: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20v-4M17 20v-4"/>',
    orders: '<path d="M9 4h6l1 3H8l1-3Z"/><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 12h6M9 16h4"/>',
    cashier: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/><path d="M7 13h4M7 17h8"/>',
    menu: '<path d="M4 5h16M4 12h16M4 19h10"/>',
    inventory: '<path d="M3 7 12 3l9 4-9 4-9-4Z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/>',
    customers: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3 3 0 0 1 0 5.5"/><path d="M18 20a5.5 5.5 0 0 0-3-4.6"/>',
    reservations: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    reports: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4Z"/>',
    detail: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 13 4 4L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trend_up: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    trend_down: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    euro: '<path d="M17 5a7 7 0 1 0 0 14"/><path d="M4 10h9M4 14h9"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 20V8"/><path d="m7 12 5-5 5 5"/><path d="M4 4h16"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-5 4 4 2-2 3 3"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    arrow_left: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    arrow_right: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    print: '<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>',
    phone: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z"/>',
    alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/>',
    box: '<path d="M4 8 12 4l8 4v8l-8 4-8-4V8Z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    calendar_check: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
    note: '<path d="M5 3h14v18l-4-3-3 3-3-3-4 3V3Z"/>',
    star: '<path d="m12 4 2.4 5 5.6.7-4 3.9 1 5.4-5-2.7-5 2.7 1-5.4-4-3.9 5.6-.7L12 4Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };

  function icon(name, size) {
    var path = ICONS[name] || ICONS.info;
    var s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      path + "</svg>"
    );
  }

  /* ------------------------------------------------------------ Navigation */
  var NAV = [
    {
      label: "Service",
      items: [
        { id: "dashboard", label: "Tableau de bord", href: "dashboard.html", icon: "dashboard" },
        { id: "kitchen", label: "Cuisine", href: "kitchen.html", icon: "kitchen" },
        { id: "tables", label: "Salle & tables", href: "tables.html", icon: "tables" },
        { id: "orders", label: "Commandes", href: "orders.html", icon: "orders" },
        { id: "cashier", label: "Caisse / POS", href: "cashier.html", icon: "cashier" }
      ]
    },
    {
      label: "Gestion",
      items: [
        { id: "menu-management", label: "Carte & menus", href: "menu-management.html", icon: "menu" },
        { id: "inventory", label: "Inventaire", href: "inventory.html", icon: "inventory" },
        { id: "customers", label: "Clients", href: "customers.html", icon: "customers" },
        { id: "reservations", label: "Réservations", href: "reservations.html", icon: "reservations" }
      ]
    },
    {
      label: "Pilotage",
      items: [
        { id: "reports", label: "Rapports", href: "reports.html", icon: "reports" },
        { id: "settings", label: "Paramètres", href: "settings.html", icon: "settings" }
      ]
    }
  ];

  /* ----------------------------------------------------------------- Theme */
  var THEME_KEY = "foodly.theme";
  var COLLAPSE_KEY = "foodly.sidebar.collapsed";

  function readStore(key, fallback) {
    try {
      var v = global.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function writeStore(key, value) {
    try { global.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    writeStore(THEME_KEY, theme);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.innerHTML = icon(theme === "light" ? "moon" : "sun", 18);
      btn.setAttribute("aria-label", theme === "light" ? "Activer le thème sombre" : "Activer le thème clair");
    });
    document.querySelectorAll("[data-theme-swatch]").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-theme-swatch") === theme);
    });
    document.dispatchEvent(new CustomEvent("foodly:themechange", { detail: { theme: theme } }));
  }

  function currentTheme() { return document.documentElement.getAttribute("data-theme") || "dark"; }
  function toggleTheme() { applyTheme(currentTheme() === "dark" ? "light" : "dark"); }

  /* ------------------------------------------------------------ App shell */
  function sidebarMarkup(activeId) {
    var groups = NAV.map(function (group) {
      var items = group.items.map(function (item) {
        var active = item.id === activeId ? " is-active" : "";
        var badge = item.badge ? '<em class="sidebar-item__badge">' + item.badge + "</em>" : "";
        return (
          '<li><a class="sidebar-item' + active + '" href="' + item.href + '" data-nav="' + item.id + '"' +
          (active ? ' aria-current="page"' : "") + ">" +
          icon(item.icon, 18) + "<span>" + item.label + "</span>" + badge + "</a></li>"
        );
      }).join("");
      return '<div class="nav-group"><p class="nav-group__label">' + group.label + "</p><ul>" + items + "</ul></div>";
    }).join("");

    return (
      '<aside class="sidebar" id="sidebar" aria-label="Navigation principale">' +
        '<a class="sidebar__brand" href="dashboard.html">' +
          '<span class="brand-mark" aria-hidden="true">F</span>' +
          '<span class="brand-text"><strong>FOODLY</strong><span>Staff ERP</span></span>' +
        "</a>" +
        '<nav class="sidebar__nav">' + groups + "</nav>" +
        '<div class="sidebar__footer">' +
          '<span class="avatar avatar--online" aria-hidden="true">—</span>' +
          '<span class="user-meta"><strong>Utilisateur</strong><span>Rôle non défini</span></span>' +
          '<button class="icon-btn" type="button" data-action="logout" aria-label="Se déconnecter" style="margin-left:auto">' +
            icon("logout", 17) +
          "</button>" +
        "</div>" +
      "</aside>"
    );
  }

  function headerMarkup(page) {
    var crumbs = (page.breadcrumb || []).map(function (c, i, arr) {
      var last = i === arr.length - 1;
      var node = last ? "<strong>" + c.label + "</strong>" : '<a href="' + (c.href || "#") + '">' + c.label + "</a>";
      return node + (last ? "" : '<span class="breadcrumb__sep">/</span>');
    }).join("");

    return (
      '<header class="header">' +
        '<button class="icon-btn sidebar-toggle--desktop" type="button" data-action="toggle-sidebar" aria-label="Replier la navigation">' +
          icon("panel", 18) +
        "</button>" +
        '<button class="icon-btn sidebar-toggle--mobile" type="button" data-action="toggle-mobile" aria-label="Ouvrir la navigation">' +
          icon("menu", 18) +
        "</button>" +
        '<nav class="breadcrumb" aria-label="Fil d\'Ariane">' + crumbs + "</nav>" +
        '<div class="header__spacer"></div>' +
        '<div class="search-field">' +
          icon("search", 16) +
          '<input type="search" placeholder="Rechercher…" aria-label="Recherche globale" data-global-search>' +
          "<kbd>⌘K</kbd>" +
        "</div>" +
        '<button class="icon-btn" type="button" data-theme-toggle aria-label="Changer de thème"></button>' +
        '<button class="icon-btn" type="button" data-action="notifications" aria-label="Notifications">' +
          icon("bell", 18) + '<span class="icon-btn__dot"></span>' +
        "</button>" +
        '<button class="user-chip" type="button" data-action="profile">' +
          '<span class="avatar" aria-hidden="true">—</span><span>Mon profil</span>' +
        "</button>" +
      "</header>"
    );
  }

  function mountShell() {
    var body = document.body;
    var pageId = body.getAttribute("data-page") || "dashboard";
    var title = body.getAttribute("data-page-title") || "";
    var parentLabel = body.getAttribute("data-page-parent") || "";
    var parentHref = body.getAttribute("data-page-parent-href") || "";

    var crumbs = [{ label: "FOODLY", href: "dashboard.html" }];
    if (parentLabel) crumbs.push({ label: parentLabel, href: parentHref });
    crumbs.push({ label: title });

    var app = document.querySelector(".app");
    if (!app) return;

    app.insertAdjacentHTML("afterbegin", sidebarMarkup(body.getAttribute("data-nav-active") || pageId));
    var main = app.querySelector(".main");
    if (main) main.insertAdjacentHTML("afterbegin", headerMarkup({ breadcrumb: crumbs }));
    app.insertAdjacentHTML("beforeend", '<div class="scrim" data-action="close-mobile"></div>');

    if (!document.querySelector(".toast-stack")) {
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div class="toast-stack" role="region" aria-live="polite" aria-label="Notifications"></div>'
      );
    }

    if (readStore(COLLAPSE_KEY, "0") === "1") app.classList.add("is-collapsed");
  }

  /* ---------------------------------------------------------------- Toasts */
  var TOAST_ICONS = { success: "check", danger: "alert", info: "info", default: "bell" };

  function toast(options) {
    var opts = typeof options === "string" ? { title: options } : (options || {});
    var stack = document.querySelector(".toast-stack");
    if (!stack) return null;

    var variant = opts.variant || "default";
    var el = document.createElement("div");
    el.className = "toast toast--" + variant;
    el.setAttribute("role", "status");
    el.innerHTML =
      '<span class="toast__icon">' + icon(TOAST_ICONS[variant] || TOAST_ICONS.default, 15) + "</span>" +
      '<span class="toast__content"><strong>' + (opts.title || "Notification") + "</strong>" +
      (opts.message ? "<span>" + opts.message + "</span>" : "") + "</span>" +
      '<button class="toast__close" type="button" aria-label="Fermer">' + icon("x", 14) + "</button>" +
      '<span class="toast__life"></span>';

    stack.appendChild(el);
    var timer = global.setTimeout(dismiss, opts.duration || 4000);
    el.querySelector(".toast__close").addEventListener("click", function () {
      global.clearTimeout(timer);
      dismiss();
    });

    function dismiss() {
      el.classList.add("is-leaving");
      el.addEventListener("animationend", function () { el.remove(); }, { once: true });
    }
    return el;
  }

  /* ---------------------------------------------------------------- Modals */
  function openModal(id) {
    var modal = typeof id === "string" ? document.getElementById(id) : id;
    if (!modal) return;
    modal.hidden = false;
    global.requestAnimationFrame(function () { modal.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
    var focusable = modal.querySelector("input, select, textarea, button");
    if (focusable) global.setTimeout(function () { focusable.focus(); }, 120);
  }

  function closeModal(id) {
    var modal = typeof id === "string" ? document.getElementById(id) : id;
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    global.setTimeout(function () { modal.hidden = true; }, 220);
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(closeModal);
  }

  /* -------------------------------------------------------------- Counters */
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = parseInt(el.getAttribute("data-duration") || "1100", 10);
    var start = null;

    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var value = target * easeOutExpo(p);
      el.textContent = prefix + value.toLocaleString("fr-FR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }) + suffix;
      if (p < 1) global.requestAnimationFrame(frame);
    }
    global.requestAnimationFrame(frame);
  }

  function initCounters(root) {
    (root || document).querySelectorAll("[data-count]").forEach(function (el) {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      animateCount(el);
    });
  }

  /* ---------------------------------------------------------- Progress bars */
  function initProgress(root) {
    (root || document).querySelectorAll(".progress__bar[data-value]").forEach(function (bar) {
      var v = Math.max(0, Math.min(100, parseFloat(bar.getAttribute("data-value")) || 0));
      global.setTimeout(function () { bar.style.width = v + "%"; }, 120);
    });
  }

  /* ------------------------------------------------------------- Stagger UI */
  function applyStagger(root) {
    (root || document).querySelectorAll("[data-stagger]").forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty("--i", i);
      });
    });
  }

  function initReveal(root) {
    var nodes = (root || document).querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in global)) {
      nodes.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty("--i", i);
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* --------------------------------------------------------------- Ripples */
  function initRipples() {
    document.addEventListener("pointerdown", function (e) {
      var target = e.target.closest(".btn, .keypad button, .quick-action, .icon-btn, .pos-tile");
      if (!target) return;
      var rect = target.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var span = document.createElement("span");
      span.className = "ripple";
      span.style.width = span.style.height = size + "px";
      span.style.left = e.clientX - rect.left - size / 2 + "px";
      span.style.top = e.clientY - rect.top - size / 2 + "px";
      target.appendChild(span);
      span.addEventListener("animationend", function () { span.remove(); });
    });
  }

  /* ------------------------------------------------------- Page transitions */
  function initPageTransitions() {
    var content = document.querySelector(".content");
    if (content) content.classList.add("page-enter");

    document.addEventListener("click", function (e) {
      var link = e.target.closest("a[href]");
      if (!link) return;
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) === "#" || link.target === "_blank" || e.metaKey || e.ctrlKey) return;
      if (!/\.html$/.test(href)) return;
      e.preventDefault();
      document.body.classList.add("is-navigating");
      global.setTimeout(function () { global.location.href = href; }, 170);
    });

    global.addEventListener("pageshow", function () { document.body.classList.remove("is-navigating"); });
  }

  /* ------------------------------------------------------- Global behaviour */
  function initGlobalActions() {
    var app = document.querySelector(".app");

    document.addEventListener("click", function (e) {
      var actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        var action = actionEl.getAttribute("data-action");
        switch (action) {
          case "toggle-sidebar":
            app.classList.toggle("is-collapsed");
            writeStore(COLLAPSE_KEY, app.classList.contains("is-collapsed") ? "1" : "0");
            break;
          case "toggle-mobile":
            app.classList.toggle("is-mobile-open");
            break;
          case "close-mobile":
            app.classList.remove("is-mobile-open");
            break;
          case "notifications":
            toast({ variant: "info", title: "Centre de notifications", message: "Aucune notification à afficher." });
            break;
          case "profile":
          case "logout":
            toast({ title: "Compte", message: "Module de session à connecter au backend." });
            break;
          default:
            break;
        }
      }

      var opener = e.target.closest("[data-modal-open]");
      if (opener) {
        e.preventDefault();
        openModal(opener.getAttribute("data-modal-open"));
      }
      var closer = e.target.closest("[data-modal-close]");
      if (closer) {
        e.preventDefault();
        var backdrop = closer.closest(".modal-backdrop");
        if (backdrop) closeModal(backdrop);
      }
      if (e.target.classList && e.target.classList.contains("modal-backdrop")) closeModal(e.target);

      var toastBtn = e.target.closest("[data-toast]");
      if (toastBtn) {
        toast({
          variant: toastBtn.getAttribute("data-toast-variant") || "default",
          title: toastBtn.getAttribute("data-toast"),
          message: toastBtn.getAttribute("data-toast-message") || ""
        });
      }
    });

    document.addEventListener("click", function (e) {
      var themeBtn = e.target.closest("[data-theme-toggle]");
      if (themeBtn) toggleTheme();
      var swatch = e.target.closest("[data-theme-swatch]");
      if (swatch) applyTheme(swatch.getAttribute("data-theme-swatch"));
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeAllModals();
        app.classList.remove("is-mobile-open");
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        var field = document.querySelector("[data-global-search]");
        if (field) field.focus();
      }
    });

    // Generic segmented / chip / tabs toggles
    document.addEventListener("click", function (e) {
      var seg = e.target.closest(".segmented button, .tabs button, .chip[data-filter], .pay-method, .settings-nav button");
      if (!seg) return;
      var group = seg.closest(".segmented, .tabs, [data-chip-group], .pay-methods, .settings-nav");
      if (!group) return;
      group.querySelectorAll("button, .chip").forEach(function (b) { b.classList.remove("is-active"); });
      seg.classList.add("is-active");
      var panelId = seg.getAttribute("data-panel");
      if (panelId) {
        var scope = document.querySelector(seg.getAttribute("data-panel-scope") || "body");
        scope.querySelectorAll("[data-panel-id]").forEach(function (p) {
          p.hidden = p.getAttribute("data-panel-id") !== panelId;
        });
      }
      document.dispatchEvent(new CustomEvent("foodly:segmentchange", { detail: { el: seg, group: group } }));
    });
  }

  /* ------------------------------------------------------- Table utilities */
  function initTableSearch() {
    document.querySelectorAll("[data-table-search]").forEach(function (input) {
      var table = document.querySelector(input.getAttribute("data-table-search"));
      if (!table) return;
      input.addEventListener("input", function () {
        var q = input.value.trim().toLowerCase();
        var visible = 0;
        table.querySelectorAll("tbody tr").forEach(function (row) {
          var match = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
          row.hidden = !match;
          if (match) visible++;
        });
        var empty = document.querySelector(input.getAttribute("data-empty-target") || "");
        if (empty) empty.hidden = visible !== 0;
      });
    });
  }

  /* ------------------------------------------------------------ Inline icons */
  function initIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (node) {
      if (node.dataset.iconDone === "1") return;
      node.dataset.iconDone = "1";
      node.innerHTML = icon(node.getAttribute("data-icon"), parseInt(node.getAttribute("data-icon-size") || "18", 10));
    });
  }

  /* ------------------------------------------------------------ Skeletons */
  function skeletonRows(count, cols) {
    var rows = "";
    for (var r = 0; r < count; r++) {
      var cells = "";
      for (var c = 0; c < cols; c++) {
        cells += '<td><div class="skeleton skeleton--text" style="width:' + (45 + ((r + c) % 4) * 12) + '%"></div></td>';
      }
      rows += "<tr>" + cells + "</tr>";
    }
    return rows;
  }

  /* ------------------------------------------------------------------ Boot */
  function boot() {
    applyTheme(readStore(THEME_KEY, "dark"));
    mountShell();
    initIcons(document);
    applyTheme(readStore(THEME_KEY, "dark")); // refresh toggle icon after shell mount
    applyStagger(document);
    initCounters(document);
    initProgress(document);
    initReveal(document);
    initRipples();
    initGlobalActions();
    initTableSearch();
    initPageTransitions();
    document.dispatchEvent(new CustomEvent("foodly:ready"));
  }

  var FOODLY = {
    icon: icon,
    ICONS: ICONS,
    NAV: NAV,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    initCounters: initCounters,
    initProgress: initProgress,
    initReveal: initReveal,
    applyStagger: applyStagger,
    skeletonRows: skeletonRows,
    initIcons: initIcons,
    formatMoney: function (v) {
      return (v || 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
    },
    pad: function (n) { return (n < 10 ? "0" : "") + n; }
  };

  global.FOODLY = FOODLY;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
