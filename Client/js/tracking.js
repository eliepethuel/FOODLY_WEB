/* FOODLY — tracking.js : timeline de suivi, progression animée, ETA */
(function (global) {
  "use strict";

  var doc = document;

  function init() {
    var root = doc.querySelector("[data-tracking]");
    if (!root) return;

    var STEPS = [
      { title: "Commande confirmée", sub: "Paiement accepté et transmis en cuisine" },
      { title: "En préparation", sub: "Nos chefs assemblent votre commande" },
      { title: "Prête", sub: "Emballage isotherme et contrôle qualité" },
      { title: "En route", sub: "Votre coursier a récupéré la commande" },
      { title: "Livrée", sub: "Bon appétit !" },
    ];

    var order = null;
    try {
      order = JSON.parse(global.localStorage.getItem("foodly.lastOrder.v1") || "null");
    } catch (e) {}

    var refNode = doc.querySelector("[data-track-ref]");
    var totalNode = doc.querySelector("[data-track-total]");
    var itemsNode = doc.querySelector("[data-track-items]");
    var emptyNode = doc.querySelector("[data-track-empty]");
    var panelNode = doc.querySelector("[data-track-panel]");

    if (!order || !order.items || !order.items.length) {
      if (emptyNode) emptyNode.hidden = false;
      if (panelNode) panelNode.hidden = true;
      return;
    }

    if (emptyNode) emptyNode.hidden = true;
    if (panelNode) panelNode.hidden = false;
    if (refNode) refNode.textContent = order.ref;
    if (totalNode && global.FOODLY) totalNode.textContent = global.FOODLY.euro(order.total);
    if (itemsNode) {
      itemsNode.innerHTML = order.items
        .map(function (i) {
          return (
            '<div class="sum-row"><span>' +
            i.qty +
            " × " +
            i.name +
            "</span><span class=\"num\">" +
            (global.FOODLY ? global.FOODLY.euro(i.price * i.qty) : i.price * i.qty) +
            "</span></div>"
          );
        })
        .join("");
    }

    /* Construction de la timeline */
    var tl = doc.querySelector("[data-timeline]");
    var fill = doc.createElement("span");
    fill.className = "timeline-fill";
    tl.appendChild(fill);

    STEPS.forEach(function (s, i) {
      tl.appendChild(
        (function () {
          var d = doc.createElement("div");
          d.className = "tl-step";
          d.setAttribute("data-step", String(i));
          d.innerHTML =
            '<p class="tl-title">' + s.title + '</p><p class="tl-sub">' + s.sub + "</p>";
          return d;
        })()
      );
    });

    var STEP_MS = 12000; // durée simulée d'une étape
    var progressBar = doc.querySelector("[data-track-progress] span");
    var etaNode = doc.querySelector("[data-track-eta]");
    var statusNode = doc.querySelector("[data-track-status]");
    var pin = doc.querySelector("[data-track-pin]");

    function update() {
      var elapsed = Date.now() - (order.placedAt || Date.now());
      var raw = elapsed / STEP_MS;
      var current = Math.min(STEPS.length - 1, Math.floor(raw));
      var within = Math.min(1, raw - current);
      var overall = Math.min(1, raw / (STEPS.length - 1));

      var steps = tl.querySelectorAll(".tl-step");
      Array.prototype.forEach.call(steps, function (s, i) {
        s.classList.toggle("is-done", i < current);
        s.classList.toggle("is-current", i === current);
      });

      var pct = ((current + within) / (STEPS.length - 1)) * 100;
      fill.style.height = Math.min(100, pct) + "%";
      if (progressBar) progressBar.style.width = Math.min(100, overall * 100) + "%";
      if (statusNode) statusNode.textContent = STEPS[current].title;

      var remaining = Math.max(0, Math.ceil(((STEPS.length - 1) * STEP_MS - elapsed) / 60000));
      if (etaNode)
        etaNode.textContent =
          current >= STEPS.length - 1 ? "Commande livrée" : "Arrivée estimée dans " + Math.max(1, remaining + 8) + " min";

      if (pin) {
        pin.style.left = 12 + Math.min(1, overall) * 70 + "%";
        pin.style.top = 62 - Math.sin(Math.min(1, overall) * Math.PI) * 26 + "%";
      }

      if (current < STEPS.length - 1) setTimeout(update, 1000);
    }

    setTimeout(update, 350);

    var helpBtn = doc.querySelector("[data-track-help]");
    if (helpBtn && global.FOODLY) {
      helpBtn.addEventListener("click", function () {
        global.FOODLY.toast("Un conseiller FOODLY vous rappelle sous 2 minutes", "📞");
      });
    }
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})(window);
