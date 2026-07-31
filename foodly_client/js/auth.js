/* FOODLY — auth.js : session client (localStorage), garde d'accès et helpers.
   Chargé en tête de page (sans defer) pour bloquer l'affichage des pages protégées. */
(function (global) {
  "use strict";

  var KEY = "foodly.session.v1";
  var USERS = "foodly.users.v1";
  var PUBLIC_PAGES = ["index.html", "login.html", "register.html", "/"];

  function read(key, fallback) {
    try {
      return JSON.parse(global.localStorage.getItem(key) || "null") || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* stockage indisponible */
    }
  }

  var Auth = {
    session: function () {
      return read(KEY, null);
    },
    isAuthenticated: function () {
      var s = read(KEY, null);
      return !!(s && s.email);
    },
    register: function (data) {
      var users = read(USERS, []);
      var exists = users.some(function (u) {
        return u.email.toLowerCase() === String(data.email).toLowerCase();
      });
      if (exists) return { ok: false, error: "Un compte existe déjà avec cet e-mail." };
      var user = {
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email,
        phone: data.phone || "",
        password: data.password,
        createdAt: Date.now(),
      };
      users.push(user);
      write(USERS, users);
      Auth.start(user);
      return { ok: true, user: user };
    },
    login: function (email, password) {
      var users = read(USERS, []);
      var user = users.filter(function (u) {
        return u.email.toLowerCase() === String(email).toLowerCase();
      })[0];
      if (!user) return { ok: false, error: "Aucun compte trouvé avec cet e-mail." };
      if (user.password !== password) return { ok: false, error: "Mot de passe incorrect." };
      Auth.start(user);
      return { ok: true, user: user };
    },
    start: function (user) {
      write(KEY, {
        email: user.email,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        since: Date.now(),
      });
    },
    logout: function () {
      try {
        global.localStorage.removeItem(KEY);
      } catch (e) {
        /* noop */
      }
    },
    displayName: function () {
      var s = Auth.session();
      if (!s) return "";
      return (s.firstName || s.email.split("@")[0] || "Client").trim();
    },
    initials: function () {
      var s = Auth.session();
      if (!s) return "?";
      var a = (s.firstName || s.email || "?").charAt(0);
      var b = (s.lastName || "").charAt(0);
      return (a + b).toUpperCase();
    },
    pageName: function () {
      var parts = global.location.pathname.split("/");
      return parts[parts.length - 1] || "index.html";
    },
    isPublicPage: function (path) {
      return PUBLIC_PAGES.indexOf(path) !== -1;
    },
    nextUrl: function () {
      return Auth.pageName() + global.location.search;
    },
    requireAuth: function () {
      var path = Auth.pageName();
      if (Auth.isPublicPage(path) || Auth.isAuthenticated()) return true;
      global.location.replace("login.html?next=" + encodeURIComponent(Auth.nextUrl()));
      return false;
    },
  };

  global.FoodlyAuth = Auth;

  /* Garde immédiate : exécutée dès le chargement du script en <head>. */
  if (global.document && global.document.documentElement.hasAttribute("data-protected")) {
    Auth.requireAuth();
  }
})(window);
