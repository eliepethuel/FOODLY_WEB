/* FOODLY — animations.js : scroll reveal, parallax, tilt 3D, magnétisme, ripple */
(function (global) {
  "use strict";

  var reduced =
    global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal + stagger ---------- */
  function observeReveals(root) {
    root = root || document;
    var targets = root.querySelectorAll("[data-reveal]:not(.is-visible), [data-stagger]:not(.is-visible)");
    if (!targets.length) return;

    if (reduced || !("IntersectionObserver" in global)) {
      Array.prototype.forEach.call(targets, function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          if (el.hasAttribute("data-stagger")) {
            var step = parseInt(el.getAttribute("data-stagger"), 10) || 80;
            Array.prototype.forEach.call(el.children, function (child, i) {
              child.style.transitionDelay = i * step + "ms";
            });
          }
          el.classList.add("is-visible");
          io.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );

    Array.prototype.forEach.call(targets, function (el) {
      io.observe(el);
    });
  }

  /* ---------- Compteurs animés ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
    var start = performance.now();
    var duration = 1600;

    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function observeCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    if (reduced || !("IntersectionObserver" in global)) {
      Array.prototype.forEach.call(els, function (el) {
        el.textContent =
          parseFloat(el.getAttribute("data-count")).toFixed(
            parseInt(el.getAttribute("data-decimals"), 10) || 0
          ) + (el.getAttribute("data-suffix") || "");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            countUp(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    Array.prototype.forEach.call(els, function (el) {
      io.observe(el);
    });
  }

  /* ---------- Parallax (rAF, 60 FPS) ---------- */
  function initParallax() {
    var layers = document.querySelectorAll("[data-parallax]");
    if (!layers.length || reduced) return;
    var ticking = false;

    function update() {
      var y = global.scrollY || global.pageYOffset;
      Array.prototype.forEach.call(layers, function (el) {
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0.2;
        el.style.transform = "translate3d(0," + (y * speed).toFixed(2) + "px,0)";
      });
      ticking = false;
    }

    global.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------- Tilt 3D au survol ---------- */
  function initTilt(root) {
    if (reduced) return;
    root = root || document;
    var cards = root.querySelectorAll("[data-tilt]:not([data-tilt-ready])");
    Array.prototype.forEach.call(cards, function (card) {
      card.setAttribute("data-tilt-ready", "1");
      var max = parseFloat(card.getAttribute("data-tilt")) || 8;
      var frame = null;

      card.addEventListener("pointermove", function (e) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          card.style.setProperty("--mx", px * 100 + "%");
          card.style.setProperty("--my", py * 100 + "%");
          card.style.transform =
            "perspective(900px) rotateX(" +
            ((0.5 - py) * max).toFixed(2) +
            "deg) rotateY(" +
            ((px - 0.5) * max).toFixed(2) +
            "deg) translate3d(0,-6px,0) scale(1.012)";
        });
      });

      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Lueur suiveuse ---------- */
  function initGlow(root) {
    root = root || document;
    var els = root.querySelectorAll(".glow-hover:not([data-glow-ready])");
    Array.prototype.forEach.call(els, function (el) {
      el.setAttribute("data-glow-ready", "1");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  /* ---------- Boutons magnétiques ---------- */
  function initMagnetic(root) {
    if (reduced) return;
    root = root || document;
    if (global.matchMedia && global.matchMedia("(hover: none)").matches) return;
    var els = root.querySelectorAll("[data-magnetic]:not([data-mag-ready])");
    Array.prototype.forEach.call(els, function (el) {
      el.setAttribute("data-mag-ready", "1");
      var strength = parseFloat(el.getAttribute("data-magnetic")) || 0.32;

      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        el.style.transform =
          "translate3d(" + x * strength + "px," + y * strength + "px,0)";
      });

      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Ripple sur les boutons ---------- */
  function initRipple() {
    document.addEventListener("pointerdown", function (e) {
      var btn = e.target.closest ? e.target.closest(".btn") : null;
      if (!btn) return;
      var r = btn.getBoundingClientRect();
      var size = Math.max(r.width, r.height);
      var span = document.createElement("span");
      span.className = "ripple";
      span.style.width = span.style.height = size + "px";
      span.style.left = e.clientX - r.left - size / 2 + "px";
      span.style.top = e.clientY - r.top - size / 2 + "px";
      btn.appendChild(span);
      setTimeout(function () {
        span.remove();
      }, 620);
    });
  }

  /* ---------- Titre : mots animés ---------- */
  function initWords() {
    var els = document.querySelectorAll("[data-words]");
    Array.prototype.forEach.call(els, function (el) {
      var delay = parseInt(el.getAttribute("data-words"), 10) || 90;
      var html = el.innerHTML.split(/\s+/).filter(Boolean);
      var i = 0;
      el.innerHTML = html
        .map(function (w) {
          var out =
            '<span class="word" style="--delay:' + i * delay + 'ms">' + w + "</span>";
          i++;
          return out;
        })
        .join(" ");
    });
  }

  /* ---------- Header sticky ---------- */
  function initHeaderState() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("is-stuck", (global.scrollY || 0) > 12);
    }
    global.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Animation vol vers le panier ---------- */
  function flyToCart(originEl) {
    if (reduced || !originEl) return;
    var target = document.querySelector("[data-cart-icon]");
    if (!target) return;
    var a = originEl.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    var dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.style.left = a.left + a.width / 2 - 26 + "px";
    dot.style.top = a.top + a.height / 2 - 26 + "px";
    dot.style.setProperty("--fly-x", b.left + b.width / 2 - (a.left + a.width / 2) + "px");
    dot.style.setProperty("--fly-y", b.top + b.height / 2 - (a.top + a.height / 2) + "px");
    document.body.appendChild(dot);
    setTimeout(function () {
      dot.remove();
      target.classList.add("cart-bump");
      setTimeout(function () {
        target.classList.remove("cart-bump");
      }, 460);
    }, 720);
  }

  function refresh(root) {
    observeReveals(root);
    initTilt(root);
    initMagnetic(root);
    initGlow(root);
  }

  function init() {
    initWords();
    observeReveals();
    observeCounters();
    initParallax();
    initTilt();
    initMagnetic();
    initGlow();
    initRipple();
    initHeaderState();
  }

  global.FoodlyMotion = {
    init: init,
    refresh: refresh,
    flyToCart: flyToCart,
    observeReveals: observeReveals,
    reduced: reduced,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
