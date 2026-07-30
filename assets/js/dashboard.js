/* ==========================================================================
   FOODLY ERP — dashboard.js
   Dashboard behaviours: live clock, KPI refresh cycle, skeleton hand-off,
   quick actions. No sample business data is produced here.
   ========================================================================== */

(function (global) {
  "use strict";

  function initClock() {
    var node = document.querySelector("[data-clock]");
    if (!node) return;
    function tick() {
      var now = new Date();
      node.textContent = now.toLocaleDateString("fr-FR", {
        weekday: "long", day: "numeric", month: "long"
      }) + " · " + now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    }
    tick();
    global.setInterval(tick, 30000);
  }

  function releaseSkeletons() {
    // Skeletons stay visible until a data source is connected.
    // Reveal the prepared empty states after the first paint cycle.
    global.setTimeout(function () {
      document.querySelectorAll("[data-skeleton-group]").forEach(function (group) {
        group.querySelectorAll(".skeleton").forEach(function (s) { s.remove(); });
        var empty = group.querySelector("[data-empty]");
        if (empty) {
          empty.hidden = false;
          empty.classList.add("animate-fade-in");
        }
      });
    }, 900);
  }

  function initRefresh() {
    var btn = document.querySelector("[data-action='refresh-dashboard']");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var svg = btn.querySelector("svg");
      if (svg) svg.classList.add("animate-spin");
      document.querySelectorAll("[data-count]").forEach(function (el) { el.dataset.counted = "0"; });
      global.setTimeout(function () {
        if (svg) svg.classList.remove("animate-spin");
        global.FOODLY.initCounters(document);
        global.FoodlyCharts.renderAll(document);
        global.FOODLY.toast({ variant: "success", title: "Tableau de bord actualisé", message: "Aucune source de données connectée." });
      }, 900);
    });
  }

  document.addEventListener("foodly:ready", function () {
    if (document.body.getAttribute("data-page") !== "dashboard") return;
    initClock();
    releaseSkeletons();
    initRefresh();
  });
})(window);
