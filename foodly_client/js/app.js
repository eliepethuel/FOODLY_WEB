/* FOODLY — app.js : catalogue, chrome (header/footer), rendu et logique des pages
   Chargé en `defer` : le DOM est prêt à l'exécution. */
(function (global) {
  "use strict";

  var doc = document;
  var Cart = global.FoodlyCart;

  /* =========================================================
     1. Catalogue (source unique — remplaçable par une API Django)
     ========================================================= */
  var IMG = "img/";

  var CATEGORIES = [
    { id: "signature", name: "Signatures", emoji: "🔥" },
    { id: "burgers", name: "Burgers", emoji: "🍔" },
    { id: "pizzas", name: "Pizzas", emoji: "🍕" },
    { id: "sushi", name: "Sushi", emoji: "🍣" },
    { id: "bowls", name: "Bowls", emoji: "🥗" },
    { id: "desserts", name: "Desserts", emoji: "🍫" },
    { id: "boissons", name: "Boissons", emoji: "🍹" },
  ];

  var PRODUCTS = [
    {
      id: "smash-signature",
      name: "Smash Signature",
      category: "burgers",
      tags: ["signature"],
      price: 14.5,
      oldPrice: 17.0,
      rating: 4.9,
      reviews: 412,
      time: 18,
      kcal: 780,
      image: IMG + "burger.jpg",
      short: "Double bœuf maturé 45 jours, cheddar affiné, sauce fumée maison.",
      description:
        "Deux galettes de bœuf maturé écrasées sur plancha brûlante, cheddar affiné 12 mois, oignons caramélisés au thym et notre sauce fumée maison. Servi dans un pain brioché beurre noisette.",
      allergens: ["Gluten", "Lait", "Œuf", "Moutarde"],
      sizes: [
        { label: "Simple", delta: 0 },
        { label: "Double", delta: 3.5 },
        { label: "Triple", delta: 6.5 },
      ],
      extras: [
        { label: "Cheddar supplémentaire", delta: 1.2 },
        { label: "Bacon fumé", delta: 1.8 },
        { label: "Oignons frits", delta: 1 },
      ],
      nutrition: { kcal: 780, protein: 42, carbs: 46, fat: 38 },
    },
    {
      id: "truffle-burger",
      name: "Burger Truffe Noire",
      category: "burgers",
      tags: [],
      price: 18.9,
      rating: 4.8,
      reviews: 268,
      time: 21,
      kcal: 840,
      image: IMG + "burger.jpg",
      short: "Bœuf Black Angus, crème de truffe noire, comté 18 mois.",
      description:
        "Bœuf Black Angus grillé au charbon, crème de truffe noire du Périgord, comté affiné 18 mois et roquette fraîche dans un pain au levain.",
      allergens: ["Gluten", "Lait"],
      sizes: [
        { label: "Simple", delta: 0 },
        { label: "Double", delta: 4 },
      ],
      extras: [
        { label: "Copeaux de truffe", delta: 3.5 },
        { label: "Œuf au plat", delta: 1.5 },
      ],
      nutrition: { kcal: 840, protein: 45, carbs: 48, fat: 43 },
    },
    {
      id: "margherita-dop",
      name: "Margherita DOP",
      category: "pizzas",
      tags: ["signature"],
      price: 13.9,
      rating: 4.9,
      reviews: 531,
      time: 15,
      kcal: 690,
      image: IMG + "pizza.jpg",
      short: "Pâte 72 h, San Marzano DOP, mozzarella di bufala, basilic.",
      description:
        "Pâte maturée 72 heures cuite au feu de bois, tomates San Marzano DOP, mozzarella di bufala campana, basilic frais et huile d'olive extra vierge première pression.",
      allergens: ["Gluten", "Lait"],
      sizes: [
        { label: "26 cm", delta: 0 },
        { label: "33 cm", delta: 3 },
        { label: "40 cm", delta: 6 },
      ],
      extras: [
        { label: "Burrata entière", delta: 4 },
        { label: "Jambon de Parme", delta: 3.2 },
      ],
      nutrition: { kcal: 690, protein: 28, carbs: 82, fat: 24 },
    },
    {
      id: "diavola",
      name: "Diavola Piccante",
      category: "pizzas",
      tags: ["epice"],
      price: 15.5,
      rating: 4.7,
      reviews: 214,
      time: 16,
      kcal: 810,
      image: IMG + "pizza.jpg",
      short: "Nduja de Calabre, spianata piccante, miel de piment.",
      description:
        "Nduja de Calabre, spianata piccante, mozzarella fiordilatte et un filet de miel de piment pour l'équilibre sucré-brûlant.",
      allergens: ["Gluten", "Lait"],
      sizes: [
        { label: "26 cm", delta: 0 },
        { label: "33 cm", delta: 3 },
      ],
      extras: [{ label: "Piment frais", delta: 0.8 }],
      nutrition: { kcal: 810, protein: 32, carbs: 84, fat: 34 },
    },
    {
      id: "omakase-12",
      name: "Omakase 12 pièces",
      category: "sushi",
      tags: ["signature"],
      price: 24.9,
      oldPrice: 29.0,
      rating: 5,
      reviews: 187,
      time: 24,
      kcal: 520,
      image: IMG + "sushi.jpg",
      short: "Sélection du chef : saumon, thon rouge, hamachi, riz vinaigré.",
      description:
        "Douze pièces choisies chaque matin par le chef selon l'arrivage : saumon d'Écosse, thon rouge, hamachi et crevette obsiblue, riz vinaigré au vinaigre de riz rouge.",
      allergens: ["Poisson", "Crustacés", "Soja", "Sésame"],
      sizes: [
        { label: "12 pièces", delta: 0 },
        { label: "18 pièces", delta: 9 },
        { label: "24 pièces", delta: 17 },
      ],
      extras: [
        { label: "Wasabi frais râpé", delta: 2 },
        { label: "Gingembre maison", delta: 1 },
      ],
      nutrition: { kcal: 520, protein: 34, carbs: 62, fat: 12 },
    },
    {
      id: "spicy-tuna-roll",
      name: "Spicy Tuna Roll",
      category: "sushi",
      tags: ["epice"],
      price: 12.9,
      rating: 4.6,
      reviews: 143,
      time: 17,
      kcal: 430,
      image: IMG + "sushi.jpg",
      short: "Thon rouge, sriracha maison, avocat, sésame torréfié.",
      description:
        "Thon rouge taillé au couteau, sriracha maison fermentée, avocat crémeux et sésame torréfié, roulé minute par nos sushi chefs.",
      allergens: ["Poisson", "Soja", "Sésame"],
      sizes: [
        { label: "6 pièces", delta: 0 },
        { label: "12 pièces", delta: 8 },
      ],
      extras: [{ label: "Sauce spicy extra", delta: 0.9 }],
      nutrition: { kcal: 430, protein: 26, carbs: 48, fat: 14 },
    },
    {
      id: "poke-saumon",
      name: "Poke Saumon Avocat",
      category: "bowls",
      tags: ["healthy"],
      price: 15.9,
      rating: 4.8,
      reviews: 322,
      time: 12,
      kcal: 610,
      image: IMG + "poke.jpg",
      short: "Saumon mariné yuzu, avocat, edamame, riz vinaigré.",
      description:
        "Saumon mariné au yuzu et sauce soja légère, avocat, edamame, oignons nouveaux et graines de sésame sur un lit de riz vinaigré tiède.",
      allergens: ["Poisson", "Soja", "Sésame"],
      sizes: [
        { label: "Regular", delta: 0 },
        { label: "Large", delta: 3.5 },
      ],
      extras: [
        { label: "Double saumon", delta: 4.5 },
        { label: "Avocat supplémentaire", delta: 2 },
      ],
      nutrition: { kcal: 610, protein: 36, carbs: 64, fat: 21 },
    },
    {
      id: "bowl-veggie",
      name: "Bowl Veggie Grillé",
      category: "bowls",
      tags: ["healthy", "vegan"],
      price: 13.5,
      rating: 4.6,
      reviews: 176,
      time: 11,
      kcal: 480,
      image: IMG + "poke.jpg",
      short: "Légumes rôtis, quinoa, houmous citronné, graines torréfiées.",
      description:
        "Légumes de saison rôtis au four à bois, quinoa tricolore, houmous citronné, pousses d'épinards et mélange de graines torréfiées.",
      allergens: ["Sésame"],
      sizes: [
        { label: "Regular", delta: 0 },
        { label: "Large", delta: 3 },
      ],
      extras: [{ label: "Falafels maison", delta: 2.5 }],
      nutrition: { kcal: 480, protein: 18, carbs: 66, fat: 16 },
    },
    {
      id: "fondant-or",
      name: "Fondant Chocolat Or",
      category: "desserts",
      tags: ["signature"],
      price: 8.9,
      rating: 4.9,
      reviews: 298,
      time: 9,
      kcal: 420,
      image: IMG + "dessert.jpg",
      short: "Chocolat grand cru 72 %, cœur coulant, feuille d'or.",
      description:
        "Fondant au chocolat grand cru 72 % du Vénézuela, cœur coulant, éclats de fève de cacao et feuille d'or comestible.",
      allergens: ["Gluten", "Lait", "Œuf"],
      sizes: [{ label: "Individuel", delta: 0 }],
      extras: [
        { label: "Glace vanille Bourbon", delta: 2.5 },
        { label: "Crème anglaise", delta: 1.5 },
      ],
      nutrition: { kcal: 420, protein: 7, carbs: 46, fat: 23 },
    },
    {
      id: "cheesecake-yuzu",
      name: "Cheesecake Yuzu",
      category: "desserts",
      tags: [],
      price: 7.5,
      rating: 4.7,
      reviews: 154,
      time: 8,
      kcal: 380,
      image: IMG + "dessert.jpg",
      short: "Crème fouettée yuzu, base sablé breton, zestes confits.",
      description:
        "Crème fouettée au yuzu du Japon sur base de sablé breton, zestes d'agrumes confits et coulis de citron vert.",
      allergens: ["Gluten", "Lait", "Œuf"],
      sizes: [{ label: "Part", delta: 0 }],
      extras: [{ label: "Coulis fruits rouges", delta: 1.2 }],
      nutrition: { kcal: 380, protein: 8, carbs: 42, fat: 19 },
    },
    {
      id: "citrus-spritz",
      name: "Citrus Spritz Maison",
      category: "boissons",
      tags: ["sans-alcool"],
      price: 6.5,
      rating: 4.7,
      reviews: 121,
      time: 5,
      kcal: 140,
      image: IMG + "drink.jpg",
      short: "Orange sanguine pressée, romarin, eau pétillante.",
      description:
        "Orange sanguine pressée minute, sirop de romarin infusé à froid et eau pétillante finement gazéifiée, servi sur glace claire.",
      allergens: [],
      sizes: [
        { label: "33 cl", delta: 0 },
        { label: "50 cl", delta: 2 },
      ],
      extras: [{ label: "Glace pilée", delta: 0 }],
      nutrition: { kcal: 140, protein: 1, carbs: 32, fat: 0 },
    },
    {
      id: "cold-brew",
      name: "Cold Brew Signature",
      category: "boissons",
      tags: [],
      price: 5.5,
      rating: 4.8,
      reviews: 96,
      time: 4,
      kcal: 60,
      image: IMG + "drink.jpg",
      short: "Infusion à froid 18 h, arabica éthiopien, notes d'agrumes.",
      description:
        "Arabica éthiopien Yirgacheffe infusé à froid pendant 18 heures, notes d'agrumes et de fleurs blanches, servi sur glace.",
      allergens: [],
      sizes: [
        { label: "25 cl", delta: 0 },
        { label: "40 cl", delta: 1.5 },
      ],
      extras: [{ label: "Lait d'avoine", delta: 0.8 }],
      nutrition: { kcal: 60, protein: 1, carbs: 12, fat: 0 },
    },
  ];

  var CATALOG = {
    categories: CATEGORIES,
    products: PRODUCTS,
    byId: function (id) {
      return PRODUCTS.filter(function (p) {
        return p.id === id;
      })[0];
    },
    popular: function (n) {
      return PRODUCTS.slice()
        .sort(function (a, b) {
          return b.rating * b.reviews - a.rating * a.reviews;
        })
        .slice(0, n || 6);
    },
    countIn: function (catId) {
      return PRODUCTS.filter(function (p) {
        return p.category === catId || p.tags.indexOf(catId) > -1;
      }).length;
    },
  };

  /* =========================================================
     2. Utilitaires
     ========================================================= */
  function euro(n) {
    return (Math.round(n * 100) / 100).toFixed(2).replace(".", ",") + " €";
  }

  function el(html) {
    var t = doc.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function qs(sel, root) {
    return (root || doc).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || doc).querySelectorAll(sel));
  }

  function param(name) {
    return new URLSearchParams(global.location.search).get(name);
  }

  function stars(rating) {
    var full = Math.round(rating);
    var out = "";
    for (var i = 0; i < 5; i++) out += i < full ? "★" : "☆";
    return out;
  }

  function toast(message, icon) {
    var stack = qs(".toast-stack");
    if (!stack) {
      stack = el('<div class="toast-stack" role="status" aria-live="polite"></div>');
      doc.body.appendChild(stack);
    }
    var node = el(
      '<div class="toast"><span class="toast-icon">' +
        (icon || "✓") +
        "</span><span>" +
        message +
        "</span></div>"
    );
    stack.appendChild(node);
    setTimeout(function () {
      node.classList.add("is-out");
      setTimeout(function () {
        node.remove();
      }, 320);
    }, 2600);
  }

  /* =========================================================
     3. Chrome : header + footer
     ========================================================= */
  var NAV = [
    { href: "index.html", label: "Accueil" },
    { href: "menu.html", label: "Menu" },
    { href: "tracking.html", label: "Suivi" },
    { href: "orders-history.html", label: "Commandes" },
    { href: "profile.html", label: "Profil" },
  ];

  function currentPath() {
    var parts = global.location.pathname.split("/");
    return parts[parts.length - 1] || "index.html";
  }

  function navLinks(active) {
    return NAV.map(function (n) {
      return (
        '<a href="' +
        n.href +
        '"' +
        (n.href === active ? ' class="is-active" aria-current="page"' : "") +
        ">" +
        n.label +
        "</a>"
      );
    }).join("");
  }

  function mountHeader() {
    var host = qs("[data-header]");
    if (!host) return;
    var Auth = global.FoodlyAuth;
    var logged = Auth && Auth.isAuthenticated();
    var active = currentPath();
    var accountHtml = logged
      ? '<a class="btn btn-glass btn-sm btn-desktop" href="profile.html">' +
        Auth.displayName() +
        "</a>" +
        '<button class="btn btn-ghost btn-sm btn-desktop" type="button" data-logout>Déconnexion</button>'
      : '<a class="btn btn-ghost btn-sm btn-desktop" href="login.html">Se connecter</a>' +
        '<a class="btn btn-primary btn-sm btn-desktop" href="register.html">Créer un compte</a>';
    var header = el(
      '<header class="site-header">' +
        '<div class="container">' +
        '<a class="brand" href="index.html" aria-label="FOODLY, accueil">' +
        '<span class="brand-mark" aria-hidden="true">🍽️</span><span>FOODLY</span></a>' +
        '<nav class="nav" aria-label="Navigation principale">' +
        navLinks(active) +
        "</nav>" +
        '<div class="header-actions">' +
        accountHtml +
        '<a class="icon-btn" href="cart.html" data-cart-icon aria-label="Voir le panier">🛒' +
        '<span class="cart-count" data-cart-count hidden>0</span></a>' +
        '<button class="icon-btn burger" type="button" data-burger aria-label="Ouvrir le menu" aria-expanded="false">☰</button>' +
        "</div></div></header>"
    );
    var drawer = el(
      '<div class="mobile-nav" data-mobile-nav>' +
        navLinks(active) +
        (logged
          ? '<a href="profile.html">Mon compte</a><a href="#" data-logout>Déconnexion</a>'
          : '<a href="login.html">Se connecter</a><a href="register.html">Créer un compte</a>') +
        "</div>"
    );
    host.replaceWith(header);
    header.after(drawer);

    var burger = qs("[data-burger]", header);
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.textContent = open ? "✕" : "☰";
      doc.body.style.overflow = open ? "hidden" : "";
    });
    qsa("a", drawer).forEach(function (a) {
      a.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        doc.body.style.overflow = "";
      });
    });

    qsa("[data-logout]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        if (global.FoodlyAuth) global.FoodlyAuth.logout();
        toast("Vous êtes déconnecté", "👋");
        setTimeout(function () {
          global.location.href = "index.html";
        }, 600);
      });
    });
  }

  function mountFooter() {
    var host = qs("[data-footer]");
    if (!host) return;
    var year = new Date().getFullYear();
    var footer = el(
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer-grid">' +
        '<div class="footer-col">' +
        '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">🍽️</span><span>FOODLY</span></a>' +
        '<p class="muted" style="margin-top:14px;max-width:34ch">Cuisine de chef, livrée chaude en moins de 30 minutes. Produits sourcés chaque matin auprès de producteurs sélectionnés.</p>' +
        "</div>" +
        '<div class="footer-col"><h4>Commander</h4>' +
        '<a href="menu.html">Carte complète</a><a href="menu.html?cat=signature">Signatures</a><a href="cart.html">Mon panier</a><a href="tracking.html">Suivre ma commande</a></div>' +
        '<div class="footer-col"><h4>Compte</h4>' +
        '<a href="login.html">Connexion</a><a href="register.html">Inscription</a><a href="profile.html">Mon profil</a><a href="orders-history.html">Historique</a></div>' +
        '<div class="footer-col"><h4>Maison FOODLY</h4>' +
        '<a href="index.html#histoire">Notre histoire</a><a href="index.html#avis">Avis clients</a><a href="index.html#promotions">Offres du moment</a><a href="index.html#chiffres">Nos chiffres</a></div>' +
        "</div>" +
        '<div class="footer-bottom"><span>© ' +
        year +
        " FOODLY — 18 rue des Halles, 75001 Paris</span><span>Ouvert 7j/7 · 11h00 – 23h30</span></div>" +
        "</div></footer>"
    );
    host.replaceWith(footer);
  }

  function syncCartBadge() {
    if (!Cart) return;
    Cart.onChange(function () {
      var n = Cart.count();
      qsa("[data-cart-count]").forEach(function (b) {
        b.hidden = n === 0;
        b.textContent = String(n);
      });
      qsa("[data-cart-total]").forEach(function (t) {
        t.textContent = euro(Cart.totals().total);
      });
    });
  }

  /* =========================================================
     4. Carte produit
     ========================================================= */
  function productCard(p) {
    var tag = p.oldPrice
      ? '<span class="badge badge-orange">Promo</span>'
      : p.tags.indexOf("healthy") > -1
        ? '<span class="badge badge-success">Healthy</span>'
        : p.tags.indexOf("signature") > -1
          ? '<span class="badge badge-orange">Signature</span>'
          : "";

    return el(
      '<article class="product-card glow-hover shine" data-tilt="7" data-product="' +
        p.id +
        '">' +
        '<div class="pc-media">' +
        '<div class="pc-tags">' +
        tag +
        '<button class="pc-fav" type="button" aria-label="Ajouter ' +
        p.name +
        ' aux favoris" data-fav>♡</button></div>' +
        '<a href="food-detail.html?id=' +
        p.id +
        '" aria-label="Voir ' +
        p.name +
        '"><img src="' +
        p.image +
        '" alt="' +
        p.name +
        '" loading="lazy" width="768" height="576"></a>' +
        "</div>" +
        '<div class="pc-body">' +
        '<h3 class="pc-title"><a href="food-detail.html?id=' +
        p.id +
        '">' +
        p.name +
        "</a></h3>" +
        '<p class="pc-desc">' +
        p.short +
        "</p>" +
        '<div class="pc-meta"><span class="rating"><span class="stars">' +
        stars(p.rating) +
        "</span>" +
        p.rating.toFixed(1) +
        "</span><span>·</span><span>" +
        p.time +
        " min</span><span>·</span><span>" +
        p.kcal +
        " kcal</span></div>" +
        '<div class="pc-foot"><p class="price num">' +
        euro(p.price) +
        (p.oldPrice ? '<span class="price-old">' + euro(p.oldPrice) + "</span>" : "") +
        "</p>" +
        '<button class="add-btn" type="button" data-add="' +
        p.id +
        '" aria-label="Ajouter ' +
        p.name +
        ' au panier">+</button></div>' +
        "</div></article>"
    );
  }

  function renderProducts(container, list, opts) {
    opts = opts || {};
    container.innerHTML = "";
    if (!list.length) {
      container.appendChild(
        el(
          '<div class="empty" style="grid-column:1/-1"><span class="empty-emoji">🍽️</span><h3 class="h3">Aucun plat ne correspond</h3><p class="muted">Essayez un autre mot-clé ou réinitialisez les filtres.</p></div>'
        )
      );
      return;
    }
    list.forEach(function (p, i) {
      var card = productCard(p);
      card.setAttribute("data-reveal", "");
      card.style.setProperty("--delay", Math.min(i, 8) * 70 + "ms");
      container.appendChild(card);
    });
    if (global.FoodlyMotion) global.FoodlyMotion.refresh(container);
    if (opts.after) opts.after();
  }

  function withSkeletons(container, n, done) {
    container.innerHTML = "";
    for (var i = 0; i < n; i++) {
      container.appendChild(
        el(
          '<div class="card" aria-hidden="true"><div class="skeleton skeleton-card" style="border-radius:0;height:200px"></div><div class="card-pad stack"><div class="skeleton skeleton-line" style="width:70%"></div><div class="skeleton skeleton-line" style="width:95%"></div><div class="skeleton skeleton-line" style="width:40%"></div></div></div>'
        )
      );
    }
    setTimeout(done, 420);
  }

  /* Ajout au panier délégué */
  doc.addEventListener("click", function (e) {
    var favBtn = e.target.closest ? e.target.closest("[data-fav]") : null;
    if (favBtn) {
      var on = favBtn.classList.toggle("is-active");
      favBtn.textContent = on ? "♥" : "♡";
      toast(on ? "Ajouté à vos favoris" : "Retiré de vos favoris", on ? "♥" : "♡");
      return;
    }
    var btn = e.target.closest ? e.target.closest("[data-add]") : null;
    if (!btn) return;
    var p = CATALOG.byId(btn.getAttribute("data-add"));
    if (!p) return;
    Cart.add(p, 1);
    btn.classList.add("is-added");
    setTimeout(function () {
      btn.classList.remove("is-added");
    }, 750);
    if (global.FoodlyMotion) global.FoodlyMotion.flyToCart(btn);
    toast(p.name + " ajouté au panier", "🛒");
  });

  /* =========================================================
     5. Pages
     ========================================================= */
  var Pages = {};

  /* ---------- Accueil ---------- */
  Pages.home = function () {
    var catHost = qs("[data-categories]");
    if (catHost) {
      CATEGORIES.forEach(function (c) {
        catHost.appendChild(
          el(
            '<a class="cat-card glow-hover" href="menu.html?cat=' +
              c.id +
              '"><span class="cat-emoji" aria-hidden="true">' +
              c.emoji +
              '</span><span class="cat-name">' +
              c.name +
              '</span><span class="cat-count">' +
              CATALOG.countIn(c.id) +
              " plats</span></a>"
          )
        );
      });
      if (global.FoodlyMotion) global.FoodlyMotion.refresh(catHost);
    }

    var popHost = qs("[data-popular]");
    if (popHost) {
      withSkeletons(popHost, 6, function () {
        renderProducts(popHost, CATALOG.popular(6));
      });
    }

    var heroSearch = qs("[data-hero-search]");
    if (heroSearch) {
      heroSearch.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = qs("input", heroSearch).value.trim();
        global.location.href = "menu.html" + (v ? "?q=" + encodeURIComponent(v) : "");
      });
    }
  };

  /* ---------- Menu ---------- */
  Pages.menu = function () {
    var grid = qs("[data-menu-grid]");
    if (!grid) return;
    var chipHost = qs("[data-menu-chips]");
    var searchInput = qs("[data-menu-search]");
    var sortSelect = qs("[data-menu-sort]");
    var resultCount = qs("[data-result-count]");

    var state = {
      cat: param("cat") || "all",
      q: param("q") || "",
      sort: "popular",
    };
    if (searchInput) searchInput.value = state.q;

    var chips = [{ id: "all", name: "Tout", emoji: "✨" }].concat(CATEGORIES);
    chips.forEach(function (c) {
      var b = el(
        '<button class="chip" type="button" data-chip="' +
          c.id +
          '">' +
          c.emoji +
          " " +
          c.name +
          "</button>"
      );
      if (c.id === state.cat) b.classList.add("is-active");
      b.addEventListener("click", function () {
        state.cat = c.id;
        qsa("[data-chip]", chipHost).forEach(function (x) {
          x.classList.toggle("is-active", x === b);
        });
        apply();
      });
      chipHost.appendChild(b);
    });

    function filtered() {
      var list = PRODUCTS.filter(function (p) {
        var okCat =
          state.cat === "all" || p.category === state.cat || p.tags.indexOf(state.cat) > -1;
        var q = state.q.toLowerCase();
        var okQ =
          !q ||
          p.name.toLowerCase().indexOf(q) > -1 ||
          p.short.toLowerCase().indexOf(q) > -1 ||
          p.category.indexOf(q) > -1;
        return okCat && okQ;
      });
      if (state.sort === "price-asc")
        list.sort(function (a, b) {
          return a.price - b.price;
        });
      else if (state.sort === "price-desc")
        list.sort(function (a, b) {
          return b.price - a.price;
        });
      else if (state.sort === "rating")
        list.sort(function (a, b) {
          return b.rating - a.rating;
        });
      else if (state.sort === "time")
        list.sort(function (a, b) {
          return a.time - b.time;
        });
      else
        list.sort(function (a, b) {
          return b.rating * b.reviews - a.rating * a.reviews;
        });
      return list;
    }

    function apply() {
      var list = filtered();
      withSkeletons(grid, Math.min(6, Math.max(3, list.length || 3)), function () {
        renderProducts(grid, list);
        if (resultCount)
          resultCount.textContent =
            list.length + (list.length > 1 ? " plats disponibles" : " plat disponible");
      });
    }

    if (searchInput) {
      var timer;
      searchInput.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = searchInput.value.trim();
          apply();
        }, 220);
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        apply();
      });
    }
    apply();
  };

  /* ---------- Détail produit ---------- */
  Pages.detail = function () {
    var root = qs("[data-detail]");
    if (!root) return;
    var p = CATALOG.byId(param("id")) || PRODUCTS[0];
    var qty = 1;
    var size = p.sizes[0];
    var chosenExtras = [];

    function unitPrice() {
      return (
        p.price +
        size.delta +
        chosenExtras.reduce(function (s, x) {
          return s + x.delta;
        }, 0)
      );
    }

    doc.title = p.name + " — FOODLY";
    qs("[data-d-name]").textContent = p.name;
    qs("[data-d-desc]").textContent = p.description;
    qs("[data-d-rating]").innerHTML =
      '<span class="stars">' + stars(p.rating) + "</span>" + p.rating.toFixed(1) +
      ' <span class="dim">(' + p.reviews + " avis)</span>";
    qs("[data-d-time]").textContent = p.time + " min";
    qs("[data-d-cat]").textContent =
      (CATEGORIES.filter(function (c) {
        return c.id === p.category;
      })[0] || { name: "Carte" }).name;
    qs("[data-d-allergens]").textContent = p.allergens.length
      ? p.allergens.join(" · ")
      : "Aucun allergène majeur";

    var nutHost = qs("[data-d-nutrition]");
    [
      ["Calories", p.nutrition.kcal + " kcal"],
      ["Protéines", p.nutrition.protein + " g"],
      ["Glucides", p.nutrition.carbs + " g"],
      ["Lipides", p.nutrition.fat + " g"],
    ].forEach(function (n) {
      nutHost.appendChild(
        el('<div class="nut-cell"><b>' + n[1] + "</b><span>" + n[0] + "</span></div>")
      );
    });

    /* Galerie */
    var mainImg = qs("[data-d-image]");
    var thumbHost = qs("[data-d-thumbs]");
    var gallery = [p.image, IMG + "hero.jpg", p.image];
    mainImg.src = gallery[0];
    mainImg.alt = p.name;
    gallery.forEach(function (src, i) {
      var t = el(
        '<button class="thumb' +
          (i === 0 ? " is-active" : "") +
          '" type="button" aria-label="Photo ' +
          (i + 1) +
          '"><img src="' +
          src +
          '" alt="" loading="lazy"></button>'
      );
      t.addEventListener("click", function () {
        mainImg.style.opacity = "0";
        setTimeout(function () {
          mainImg.src = src;
          mainImg.style.opacity = "1";
        }, 180);
        qsa(".thumb", thumbHost).forEach(function (x) {
          x.classList.toggle("is-active", x === t);
        });
      });
      thumbHost.appendChild(t);
    });

    /* Tailles */
    var sizeHost = qs("[data-d-sizes]");
    p.sizes.forEach(function (s, i) {
      var b = el(
        '<button class="opt' +
          (i === 0 ? " is-active" : "") +
          '" type="button">' +
          s.label +
          (s.delta ? " · +" + euro(s.delta) : "") +
          "</button>"
      );
      b.addEventListener("click", function () {
        size = s;
        qsa(".opt", sizeHost).forEach(function (x) {
          x.classList.toggle("is-active", x === b);
        });
        refreshPrice();
      });
      sizeHost.appendChild(b);
    });

    /* Suppléments */
    var extraHost = qs("[data-d-extras]");
    p.extras.forEach(function (x) {
      var b = el(
        '<button class="opt" type="button">' +
          x.label +
          (x.delta ? " · +" + euro(x.delta) : " · offert") +
          "</button>"
      );
      b.addEventListener("click", function () {
        var on = b.classList.toggle("is-active");
        if (on) chosenExtras.push(x);
        else
          chosenExtras = chosenExtras.filter(function (y) {
            return y !== x;
          });
        refreshPrice();
      });
      extraHost.appendChild(b);
    });

    /* Quantité */
    var qtyOut = qs("[data-d-qty]");
    qs("[data-qty-minus]").addEventListener("click", function () {
      qty = Math.max(1, qty - 1);
      qtyOut.textContent = qty;
      refreshPrice();
    });
    qs("[data-qty-plus]").addEventListener("click", function () {
      qty = Math.min(20, qty + 1);
      qtyOut.textContent = qty;
      refreshPrice();
    });

    function refreshPrice() {
      var total = unitPrice() * qty;
      qsa("[data-d-price]").forEach(function (n) {
        n.textContent = euro(total);
      });
    }
    refreshPrice();

    function addToCart(origin) {
      Cart.add(
        {
          id: p.id,
          name: p.name + (size.delta ? " · " + size.label : ""),
          price: unitPrice(),
          image: p.image,
        },
        qty,
        { size: size.label + (chosenExtras.length ? "+" + chosenExtras.length : "") }
      );
      if (global.FoodlyMotion) global.FoodlyMotion.flyToCart(origin);
      toast(qty + " × " + p.name + " ajouté au panier", "🛒");
    }

    qsa("[data-d-add]").forEach(function (b) {
      b.addEventListener("click", function () {
        addToCart(b);
      });
    });

    /* CTA flottant */
    var floating = qs(".floating-cta");
    var anchor = qs("[data-cta-anchor]");
    if (floating && anchor && "IntersectionObserver" in global) {
      new IntersectionObserver(
        function (entries) {
          floating.classList.toggle("is-visible", !entries[0].isIntersecting);
        },
        { threshold: 0 }
      ).observe(anchor);
    }

    /* Suggestions */
    var sugg = qs("[data-suggestions]");
    if (sugg) {
      renderProducts(
        sugg,
        PRODUCTS.filter(function (x) {
          return x.id !== p.id;
        }).slice(0, 3)
      );
    }
  };

  /* ---------- Panier ---------- */
  Pages.cart = function () {
    var list = qs("[data-cart-list]");
    if (!list) return;
    var summary = qs("[data-cart-summary]");
    var checkoutBtn = qs("[data-checkout-btn]");

    qsa("[data-mode]").forEach(function (card) {
      card.classList.toggle("is-active", card.getAttribute("data-mode") === Cart.mode());
      card.addEventListener("click", function () {
        Cart.mode(card.getAttribute("data-mode"));
        qsa("[data-mode]").forEach(function (c) {
          c.classList.toggle("is-active", c === card);
        });
        render();
      });
    });

    function animateTotal(node, value) {
      var from = parseFloat(node.getAttribute("data-value") || "0");
      var start = performance.now();
      node.setAttribute("data-value", value);
      function frame(now) {
        var t = Math.min(1, (now - start) / 600);
        var eased = 1 - Math.pow(1 - t, 3);
        node.textContent = euro(from + (value - from) * eased);
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    function render() {
      var items = Cart.items();
      list.innerHTML = "";
      if (!items.length) {
        list.appendChild(
          el(
            '<div class="empty"><span class="empty-emoji">🛒</span><h2 class="h3">Votre panier est vide</h2><p class="muted">Parcourez la carte et composez votre commande.</p><a class="btn btn-primary" href="menu.html">Découvrir le menu</a></div>'
          )
        );
      }
      items.forEach(function (i, idx) {
        var line = el(
          '<article class="cart-line" data-reveal style="--delay:' +
            idx * 60 +
            'ms"><img src="' +
            i.image +
            '" alt="' +
            i.name +
            '" loading="lazy">' +
            '<div class="cart-line-main"><div class="cart-line-top"><div><h3 class="pc-title">' +
            i.name +
            "</h3>" +
            (i.size ? '<p class="dim" style="font-size:.83rem">Format ' + i.size + "</p>" : "") +
            '</div><p class="price num">' +
            euro(i.price * i.qty) +
            "</p></div>" +
            '<div class="row-between"><div class="qty"><button type="button" data-minus aria-label="Réduire la quantité">−</button><output>' +
            i.qty +
            '</output><button type="button" data-plus aria-label="Augmenter la quantité">+</button></div>' +
            '<button class="link-danger" type="button" data-remove>Retirer</button></div></div></article>'
        );
        qs("[data-minus]", line).addEventListener("click", function () {
          Cart.setQty(i.key, i.qty - 1);
        });
        qs("[data-plus]", line).addEventListener("click", function () {
          Cart.setQty(i.key, i.qty + 1);
        });
        qs("[data-remove]", line).addEventListener("click", function () {
          line.classList.add("is-removing");
          setTimeout(function () {
            Cart.remove(i.key);
            toast("Article retiré du panier", "🗑️");
          }, 260);
        });
        list.appendChild(line);
      });

      var t = Cart.totals();
      summary.innerHTML =
        '<div class="sum-row"><span>Sous-total</span><span class="num">' +
        euro(t.subtotal) +
        "</span></div>" +
        '<div class="sum-row"><span>Frais de service (5 %)</span><span class="num">' +
        euro(t.service) +
        "</span></div>" +
        '<div class="sum-row"><span>' +
        (t.mode === "delivery" ? "Livraison" : t.mode === "pickup" ? "À emporter" : "Sur place") +
        "</span><span class=\"num\">" +
        (t.mode === "delivery" ? (t.delivery ? euro(t.delivery) : "Offerte") : "Gratuit") +
        "</span></div>" +
        '<div class="sum-row total"><span>Total</span><span class="num" data-animated-total>' +
        euro(t.total) +
        "</span></div>";
      animateTotal(qs("[data-animated-total]", summary), t.total);

      if (checkoutBtn) checkoutBtn.classList.toggle("is-disabled", t.count === 0);
      var progress = qs("[data-free-progress]");
      if (progress) {
        var pct = Math.min(100, (t.subtotal / Cart.FREE_DELIVERY_FROM) * 100);
        qs("span", progress).style.width = pct + "%";
        qs("[data-free-label]").textContent =
          t.subtotal >= Cart.FREE_DELIVERY_FROM
            ? "Livraison offerte débloquée 🎉"
            : "Plus que " +
              euro(Cart.FREE_DELIVERY_FROM - t.subtotal) +
              " pour la livraison offerte";
      }
      if (global.FoodlyMotion) global.FoodlyMotion.observeReveals(list);
    }

    Cart.onChange(render);
  };

  /* ---------- Checkout ---------- */
  Pages.checkout = function () {
    var form = qs("[data-checkout-form]");
    if (!form) return;
    var recap = qs("[data-checkout-recap]");

    qsa("[data-mode]").forEach(function (card) {
      card.classList.toggle("is-active", card.getAttribute("data-mode") === Cart.mode());
      card.addEventListener("click", function () {
        Cart.mode(card.getAttribute("data-mode"));
        qsa("[data-mode]").forEach(function (c) {
          c.classList.toggle("is-active", c === card);
        });
        renderRecap();
        qsa("[data-delivery-only]").forEach(function (n) {
          n.hidden = Cart.mode() !== "delivery";
        });
      });
    });
    qsa("[data-delivery-only]").forEach(function (n) {
      n.hidden = Cart.mode() !== "delivery";
    });

    function renderRecap() {
      var items = Cart.items();
      var t = Cart.totals();
      recap.innerHTML =
        (items.length
          ? items
              .map(function (i) {
                return (
                  '<div class="sum-row"><span>' +
                  i.qty +
                  " × " +
                  i.name +
                  '</span><span class="num">' +
                  euro(i.price * i.qty) +
                  "</span></div>"
                );
              })
              .join("")
          : '<p class="muted">Votre panier est vide. <a href="menu.html" style="color:var(--orange-light)">Ajouter des plats</a></p>') +
        '<div class="divider"></div>' +
        '<div class="sum-row"><span>Frais de service</span><span class="num">' +
        euro(t.service) +
        "</span></div>" +
        '<div class="sum-row"><span>' +
        (t.mode === "delivery" ? "Livraison" : "Retrait") +
        '</span><span class="num">' +
        (t.mode === "delivery" ? (t.delivery ? euro(t.delivery) : "Offerte") : "Gratuit") +
        "</span></div>" +
        '<div class="sum-row total"><span>Total</span><span class="num">' +
        euro(t.total) +
        "</span></div>";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!Cart.count()) {
        toast("Ajoutez au moins un plat avant de continuer", "⚠️");
        return;
      }
      var data = {};
      new FormData(form).forEach(function (v, k) {
        data[k] = v;
      });
      try {
        global.localStorage.setItem("foodly.checkout.v1", JSON.stringify(data));
      } catch (err) {}
      toast("Informations enregistrées", "✓");
      setTimeout(function () {
        global.location.href = "payment.html";
      }, 420);
    });

    Cart.onChange(renderRecap);
  };

  /* ---------- Paiement ---------- */
  Pages.payment = function () {
    var host = qs("[data-payment]");
    if (!host) return;
    var overlay = qs("[data-confirm]");
    var payBtn = qs("[data-pay-btn]");
    var cardFields = qs("[data-card-fields]");

    qsa("[data-method]").forEach(function (card) {
      card.addEventListener("click", function () {
        qsa("[data-method]").forEach(function (c) {
          c.classList.toggle("is-active", c === card);
        });
        if (cardFields) cardFields.hidden = card.getAttribute("data-method") !== "card";
      });
    });

    var totalNode = qs("[data-pay-total]");
    Cart.onChange(function () {
      if (totalNode) totalNode.textContent = euro(Cart.totals().total);
    });

    var numberInput = qs("[data-card-number]");
    if (numberInput) {
      numberInput.addEventListener("input", function () {
        var v = numberInput.value.replace(/\D/g, "").slice(0, 16);
        numberInput.value = v.replace(/(.{4})/g, "$1 ").trim();
      });
    }
    var expInput = qs("[data-card-exp]");
    if (expInput) {
      expInput.addEventListener("input", function () {
        var v = expInput.value.replace(/\D/g, "").slice(0, 4);
        expInput.value = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v;
      });
    }

    qs("[data-pay-form]").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!Cart.count()) {
        toast("Votre panier est vide", "⚠️");
        return;
      }
      payBtn.classList.add("is-disabled");
      payBtn.textContent = "Traitement sécurisé…";
      setTimeout(function () {
        var ref = "FD-" + String(Date.now()).slice(-6);
        try {
          global.localStorage.setItem(
            "foodly.lastOrder.v1",
            JSON.stringify({
              ref: ref,
              total: Cart.totals().total,
              items: Cart.items(),
              mode: Cart.mode(),
              placedAt: Date.now(),
            })
          );
        } catch (err) {}
        qs("[data-confirm-ref]").textContent = ref;
        overlay.classList.add("is-open");
        Cart.clear();
        setTimeout(function () {
          global.location.href = "tracking.html";
        }, 2600);
      }, 1500);
    });
  };

  /* ---------- Historique ---------- */
  Pages.orders = function () {
    var host = qs("[data-orders]");
    if (!host) return;

    var orders = [];
    try {
      var last = JSON.parse(global.localStorage.getItem("foodly.lastOrder.v1") || "null");
      if (last && last.items && last.items.length) {
        orders.push({
          ref: last.ref,
          date: new Date(last.placedAt),
          status: "En cours",
          total: last.total,
          mode: last.mode,
          items: last.items,
        });
      }
    } catch (e) {}

    withSkeletons(host, orders.length ? orders.length : 2, function () {
      host.innerHTML = "";
      if (!orders.length) {
        host.appendChild(
          el(
            '<div class="empty"><span class="empty-emoji">🧾</span><h2 class="h3">Aucune commande pour le moment</h2><p class="muted">Vos commandes validées apparaîtront ici avec leur facture.</p><a class="btn btn-primary" href="menu.html">Commander maintenant</a></div>'
          )
        );
        return;
      }
      orders.forEach(function (o, idx) {
        var card = el(
          '<article class="order-card" data-reveal style="--delay:' +
            idx * 80 +
            'ms">' +
            '<div class="row-between"><div><h3 class="h3">Commande ' +
            o.ref +
            '</h3><p class="dim" style="font-size:.85rem">' +
            o.date.toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }) +
            " · " +
            (o.mode === "delivery" ? "Livraison" : o.mode === "pickup" ? "À emporter" : "Sur place") +
            '</p></div><span class="badge badge-orange"><span class="dot"></span>' +
            o.status +
            "</span></div>" +
            '<div class="order-items">' +
            o.items
              .map(function (i) {
                return '<img class="mini-thumb" src="' + i.image + '" alt="' + i.name + '" loading="lazy">';
              })
              .join("") +
            "</div>" +
            '<div class="row-between"><p class="price num">' +
            euro(o.total) +
            '</p><div class="order-actions">' +
            '<button class="btn btn-sm btn-ghost" type="button" data-invoice>Facture</button>' +
            '<a class="btn btn-sm btn-glass" href="tracking.html">Suivre</a>' +
            '<button class="btn btn-sm btn-primary" type="button" data-reorder>Recommander</button>' +
            "</div></div></article>"
        );
        qs("[data-reorder]", card).addEventListener("click", function (e) {
          o.items.forEach(function (i) {
            Cart.add(i, i.qty, { size: i.size });
          });
          if (global.FoodlyMotion) global.FoodlyMotion.flyToCart(e.currentTarget);
          toast("Commande ajoutée à votre panier", "🛒");
        });
        qs("[data-invoice]", card).addEventListener("click", function () {
          toast("Facture " + o.ref + " prête au téléchargement", "🧾");
        });
        host.appendChild(card);
      });
      if (global.FoodlyMotion) global.FoodlyMotion.refresh(host);
    });
  };

  /* ---------- Profil ---------- */
  Pages.profile = function () {
    var nav = qs("[data-profile-nav]");
    if (!nav) return;
    qsa("button", nav).forEach(function (b) {
      b.addEventListener("click", function () {
        var target = b.getAttribute("data-panel");
        qsa("button", nav).forEach(function (x) {
          x.classList.toggle("is-active", x === b);
        });
        qsa("[data-panel-content]").forEach(function (p) {
          p.hidden = p.getAttribute("data-panel-content") !== target;
        });
        if (global.FoodlyMotion) global.FoodlyMotion.refresh(doc);
      });
    });

    qsa(".switch").forEach(function (s) {
      s.addEventListener("click", function () {
        var on = s.classList.toggle("is-on");
        s.setAttribute("aria-checked", String(on));
        toast(s.getAttribute("data-switch-label") + (on ? " activé" : " désactivé"), "⚙️");
      });
      s.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          s.click();
        }
      });
    });

    var favHost = qs("[data-favorites]");
    if (favHost) renderProducts(favHost, CATALOG.popular(3));

    var form = qs("[data-profile-form]");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        toast("Informations mises à jour", "✓");
      });
    }
  };

  /* ---------- Auth ---------- */
  Pages.auth = function () {
    var form = qs("[data-auth-form]");
    if (!form) return;
    var Auth = global.FoodlyAuth;
    var mode = form.getAttribute("data-auth-form");

    var params = new URLSearchParams(global.location.search);
    var next = params.get("next") || "menu.html";
    if (params.get("next")) {
      form.insertBefore(
        el('<p class="dim" style="font-size:.85rem">Connectez-vous pour accéder à cette page.</p>'),
        form.children[1] || null
      );
    }

    if (Auth && Auth.isAuthenticated()) {
      global.location.replace(next);
      return;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = {};
      new FormData(form).forEach(function (v, k) {
        data[k] = v;
      });

      var btn = qs('button[type="submit"]', form);
      btn.classList.add("is-disabled");
      var label = btn.textContent;
      btn.textContent = "Un instant…";

      setTimeout(function () {
        var res =
          mode === "register"
            ? Auth.register(data)
            : Auth.login(data.email, data.password);
        btn.classList.remove("is-disabled");
        btn.textContent = label;
        if (!res.ok) {
          toast(res.error, "⚠️");
          return;
        }
        toast(mode === "register" ? "Compte créé, bienvenue !" : "Connexion réussie", "✓");
        setTimeout(function () {
          global.location.href = next;
        }, 700);
      }, 800);
    });


    qsa("[data-toggle-pass]").forEach(function (b) {
      b.addEventListener("click", function () {
        var input = qs(b.getAttribute("data-toggle-pass"));
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        b.textContent = show ? "Masquer" : "Afficher";
      });
    });
  };

  /* =========================================================
     6. Boot
     ========================================================= */
  mountHeader();
  mountFooter();
  syncCartBadge();

  var page = doc.body.getAttribute("data-page");
  if (Pages[page]) Pages[page]();

  global.FOODLY = {
    catalog: CATALOG,
    euro: euro,
    toast: toast,
    stars: stars,
    renderProducts: renderProducts,
    el: el,
    qs: qs,
    qsa: qsa,
  };
})(window);
