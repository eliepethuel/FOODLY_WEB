/* FOODLY — cart.js : panier persistant (localStorage), 100% vanilla */
(function (global) {
  "use strict";

  var KEY = "foodly.cart.v1";
  var MODE_KEY = "foodly.mode.v1";
  var listeners = [];

  var DELIVERY_FEE = 2.9;
  var SERVICE_RATE = 0.05;
  var FREE_DELIVERY_FROM = 35;

  function read() {
    try {
      var raw = global.localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function write(items) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) {
      /* stockage indisponible : le panier reste en mémoire de page */
    }
    emit();
  }

  function emit() {
    var snapshot = Cart.items();
    listeners.forEach(function (fn) {
      try {
        fn(snapshot);
      } catch (e) {
        console.error(e);
      }
    });
  }

  var Cart = {
    DELIVERY_FEE: DELIVERY_FEE,
    SERVICE_RATE: SERVICE_RATE,
    FREE_DELIVERY_FROM: FREE_DELIVERY_FROM,

    items: function () {
      return read();
    },

    count: function () {
      return read().reduce(function (n, i) {
        return n + i.qty;
      }, 0);
    },

    add: function (product, qty, options) {
      qty = qty || 1;
      var items = read();
      var key = product.id + (options && options.size ? "|" + options.size : "");
      var found = items.filter(function (i) {
        return i.key === key;
      })[0];
      if (found) {
        found.qty += qty;
      } else {
        items.push({
          key: key,
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size: (options && options.size) || null,
          qty: qty,
        });
      }
      write(items);
      return key;
    },

    setQty: function (key, qty) {
      var items = read()
        .map(function (i) {
          if (i.key === key) i.qty = Math.max(0, qty);
          return i;
        })
        .filter(function (i) {
          return i.qty > 0;
        });
      write(items);
    },

    remove: function (key) {
      write(
        read().filter(function (i) {
          return i.key !== key;
        })
      );
    },

    clear: function () {
      write([]);
    },

    mode: function (value) {
      if (typeof value === "string") {
        try {
          global.localStorage.setItem(MODE_KEY, value);
        } catch (e) {}
        emit();
        return value;
      }
      try {
        return global.localStorage.getItem(MODE_KEY) || "delivery";
      } catch (e) {
        return "delivery";
      }
    },

    totals: function () {
      var items = read();
      var subtotal = items.reduce(function (s, i) {
        return s + i.price * i.qty;
      }, 0);
      var mode = Cart.mode();
      var delivery =
        mode === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
      var service = subtotal > 0 ? Math.round(subtotal * SERVICE_RATE * 100) / 100 : 0;
      var total = subtotal + delivery + service;
      return {
        count: items.reduce(function (n, i) {
          return n + i.qty;
        }, 0),
        subtotal: subtotal,
        delivery: delivery,
        service: service,
        total: total,
        mode: mode,
      };
    },

    onChange: function (fn) {
      listeners.push(fn);
      fn(Cart.items());
    },
  };

  global.addEventListener("storage", function (e) {
    if (e.key === KEY || e.key === MODE_KEY) emit();
  });

  global.FoodlyCart = Cart;
})(window);
