/* ==========================================================================
   FOODLY ERP — tables.js
   Interactive floor plan: table generation, state cycling, animated
   selection and contextual side panel. Table grid is configurable, no
   business data is embedded.
   ========================================================================== */

(function (global) {
  "use strict";

  var STATES = ["free", "busy", "reserved", "cleaning"];
  var STATE_LABEL = { free: "Libre", busy: "Occupée", reserved: "Réservée", cleaning: "Nettoyage" };
  var STATE_BADGE = { free: "ready", busy: "progress", reserved: "new", cleaning: "neutral" };

  function F() { return global.FOODLY; }

  function nodeMarkup(cfg) {
    return (
      '<button type="button" class="table-node table-node--' + cfg.state +
        (cfg.shape === "round" ? " table-node--round" : "") +
        '" data-table="' + cfg.id + '" data-state="' + cfg.state + '" data-seats="' + cfg.seats + '" data-zone="' + cfg.zone + '">' +
        '<span class="table-node__state" aria-hidden="true"></span>' +
        '<span class="table-node__num">' + cfg.id + "</span>" +
        '<span class="table-node__seats">' + F().icon("users", 11) + cfg.seats + "</span>" +
      "</button>"
    );
  }

  function buildPlan() {
    var plan = document.querySelector("[data-floor-plan]");
    if (!plan) return;
    var zones = JSON.parse(plan.getAttribute("data-zones") || "[]");
    var html = "";
    var counter = 0;

    zones.forEach(function (zone) {
      html += '<p class="floor-zone-label">' + zone.label + "</p>";
      for (var i = 0; i < zone.count; i++) {
        counter++;
        html += nodeMarkup({
          id: counter,
          seats: zone.seats || 2,
          state: "free",
          shape: zone.shape || "square",
          zone: zone.label
        });
      }
    });
    plan.innerHTML = html;
    updateStats();
  }

  function updateStats() {
    var counts = { free: 0, busy: 0, reserved: 0, cleaning: 0 };
    document.querySelectorAll(".table-node").forEach(function (n) {
      counts[n.getAttribute("data-state")]++;
    });
    Object.keys(counts).forEach(function (k) {
      var el = document.querySelector('[data-stat="' + k + '"]');
      if (el) el.textContent = counts[k];
    });
    var total = document.querySelectorAll(".table-node").length;
    var occ = total ? Math.round((counts.busy / total) * 100) : 0;
    var bar = document.querySelector('[data-occupancy-bar]');
    if (bar) bar.style.width = occ + "%";
    var val = document.querySelector("[data-occupancy-value]");
    if (val) val.textContent = occ + " %";
  }

  function select(node) {
    document.querySelectorAll(".table-node").forEach(function (n) { n.classList.remove("is-selected"); });
    node.classList.add("is-selected");

    var panel = document.querySelector("[data-table-panel]");
    if (!panel) return;
    var state = node.getAttribute("data-state");

    panel.querySelector("[data-panel-empty]").hidden = true;
    var detail = panel.querySelector("[data-panel-detail]");
    detail.hidden = false;
    detail.classList.remove("animate-slide-right");
    void detail.offsetWidth;
    detail.classList.add("animate-slide-right");

    detail.querySelector("[data-field='number']").textContent = "Table " + node.getAttribute("data-table");
    detail.querySelector("[data-field='zone']").textContent = node.getAttribute("data-zone");
    detail.querySelector("[data-field='seats']").textContent = node.getAttribute("data-seats") + " couverts";
    var badge = detail.querySelector("[data-field='state']");
    badge.className = "status-badge status-badge--" + STATE_BADGE[state];
    badge.textContent = STATE_LABEL[state];
    detail.setAttribute("data-current", node.getAttribute("data-table"));
  }

  function setState(node, state) {
    STATES.forEach(function (s) { node.classList.remove("table-node--" + s); });
    node.classList.add("table-node--" + state);
    node.setAttribute("data-state", state);
    updateStats();
    if (node.classList.contains("is-selected")) select(node);
    F().toast({ variant: "success", title: "Table " + node.getAttribute("data-table"), message: STATE_LABEL[state] });
  }

  function init() {
    buildPlan();

    var plan = document.querySelector("[data-floor-plan]");
    if (plan) {
      plan.addEventListener("click", function (e) {
        var node = e.target.closest(".table-node");
        if (node) select(node);
      });
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-set-state]");
      if (!btn) return;
      var detail = document.querySelector("[data-panel-detail]");
      var id = detail && detail.getAttribute("data-current");
      var node = id && document.querySelector('.table-node[data-table="' + id + '"]');
      if (!node) return;
      setState(node, btn.getAttribute("data-set-state"));
    });

    document.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-zone-filter]");
      if (!chip) return;
      var zone = chip.getAttribute("data-zone-filter");
      document.querySelectorAll(".table-node").forEach(function (n) {
        n.hidden = zone !== "all" && n.getAttribute("data-zone") !== zone;
      });
    });
  }

  document.addEventListener("foodly:ready", function () {
    if (document.body.getAttribute("data-page") !== "tables") return;
    init();
  });

  global.FoodlyTables = { setState: setState, updateStats: updateStats };
})(window);
