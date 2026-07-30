/* ==========================================================================
   FOODLY ERP — kitchen.js
   Kanban board (Nouvelles / Préparation / Prêtes / Servies):
   drag & drop, visual timers, priorities, ticket creation.
   Board starts empty — tickets come from the form or from a future backend.
   ========================================================================== */

(function (global) {
  "use strict";

  var STAGES = ["new", "prep", "ready", "served"];
  var STAGE_LABEL = { new: "Nouvelle", prep: "En préparation", ready: "Prête", served: "Servie" };
  var STAGE_BADGE = { new: "new", prep: "progress", ready: "ready", served: "neutral" };
  var seq = 0;
  var dragged = null;

  function F() { return global.FOODLY; }

  function columnBody(stage) {
    return document.querySelector('.kanban-col[data-stage="' + stage + '"] .kanban-col__body');
  }

  function refreshCounts() {
    STAGES.forEach(function (stage) {
      var col = document.querySelector('.kanban-col[data-stage="' + stage + '"]');
      if (!col) return;
      var cards = col.querySelectorAll(".order-card").length;
      col.querySelector(".kanban-col__count").textContent = cards;
      var empty = col.querySelector("[data-empty]");
      if (empty) empty.hidden = cards !== 0;
    });
  }

  function ticketMarkup(ticket) {
    var items = ticket.items.map(function (i) {
      return '<span class="order-card__item"><b>' + i.qty + "×</b> " + i.name + "</span>";
    }).join("");
    var priorityClass = ticket.priority === "high" ? " order-card--priority" : (ticket.priority === "medium" ? " order-card--warning" : "");
    var nextLabel = { new: "Démarrer", prep: "Marquer prête", ready: "Servir", served: "Archiver" }[ticket.stage];

    return (
      '<article class="order-card animate-scale-in' + priorityClass + '" draggable="true" data-ticket="' + ticket.id + '" data-started="' + ticket.started + '">' +
        '<div class="order-card__top">' +
          '<span class="order-card__ref">#' + ticket.ref + "</span>" +
          '<span class="status-badge status-badge--' + STAGE_BADGE[ticket.stage] + (ticket.stage === "prep" ? " status-badge--live" : "") + '">' +
            STAGE_LABEL[ticket.stage] + "</span>" +
        "</div>" +
        '<h3 class="order-card__title">' + ticket.target + "</h3>" +
        '<div class="order-card__items">' + items + "</div>" +
        (ticket.note ? '<p class="faint" style="font-size:12px">' + ticket.note + "</p>" : "") +
        '<div class="order-card__foot">' +
          '<span class="timer" data-timer>' + F().icon("clock", 12) + "<span>00:00</span></span>" +
          '<button class="btn btn-secondary btn--sm" type="button" data-advance>' + nextLabel + "</button>" +
        "</div>" +
      "</article>"
    );
  }

  function addTicket(data) {
    seq++;
    var ticket = {
      id: "t" + Date.now() + seq,
      ref: data.ref || String(1000 + seq),
      target: data.target || "Sans destination",
      items: data.items && data.items.length ? data.items : [{ qty: 1, name: "Article à préciser" }],
      note: data.note || "",
      priority: data.priority || "normal",
      stage: data.stage || "new",
      started: Date.now()
    };
    var body = columnBody(ticket.stage);
    if (!body) return null;
    body.insertAdjacentHTML("afterbegin", ticketMarkup(ticket));
    refreshCounts();
    return ticket;
  }

  function advance(card) {
    var col = card.closest(".kanban-col");
    var idx = STAGES.indexOf(col.getAttribute("data-stage"));
    if (idx === -1) return;
    if (idx === STAGES.length - 1) {
      card.style.transition = "opacity 220ms ease, transform 220ms ease";
      card.style.opacity = "0";
      card.style.transform = "scale(.96)";
      global.setTimeout(function () { card.remove(); refreshCounts(); }, 220);
      F().toast({ variant: "success", title: "Ticket archivé" });
      return;
    }
    move(card, STAGES[idx + 1]);
  }

  function move(card, stage) {
    var body = columnBody(stage);
    if (!body) return;
    body.prepend(card);
    card.classList.remove("animate-scale-in");
    void card.offsetWidth;
    card.classList.add("animate-scale-in");

    var badge = card.querySelector(".status-badge");
    badge.className = "status-badge status-badge--" + STAGE_BADGE[stage] + (stage === "prep" ? " status-badge--live" : "");
    badge.textContent = STAGE_LABEL[stage];

    var btn = card.querySelector("[data-advance]");
    if (btn) btn.textContent = { new: "Démarrer", prep: "Marquer prête", ready: "Servir", served: "Archiver" }[stage];

    if (stage === "prep") card.setAttribute("data-started", Date.now());
    refreshCounts();
    F().toast({ variant: "success", title: "Ticket déplacé", message: STAGE_LABEL[stage] });
  }

  function tickTimers() {
    document.querySelectorAll(".order-card[data-started]").forEach(function (card) {
      var el = card.querySelector("[data-timer] span");
      if (!el) return;
      var elapsed = Math.floor((Date.now() - Number(card.getAttribute("data-started"))) / 1000);
      var m = Math.floor(elapsed / 60);
      var s = elapsed % 60;
      el.textContent = F().pad(m) + ":" + F().pad(s);
      var timer = card.querySelector("[data-timer]");
      timer.classList.remove("timer--ok", "timer--warn", "timer--late");
      timer.classList.add(m >= 15 ? "timer--late" : m >= 8 ? "timer--warn" : "timer--ok");
    });
  }

  function initDragDrop() {
    var board = document.querySelector(".kanban");
    if (!board) return;

    board.addEventListener("dragstart", function (e) {
      var card = e.target.closest(".order-card");
      if (!card) return;
      dragged = card;
      card.classList.add("is-dragging");
      e.dataTransfer.effectAllowed = "move";
      try { e.dataTransfer.setData("text/plain", card.getAttribute("data-ticket")); } catch (err) { /* noop */ }
    });

    board.addEventListener("dragend", function () {
      if (dragged) dragged.classList.remove("is-dragging");
      document.querySelectorAll(".kanban-col").forEach(function (c) { c.classList.remove("is-drop-target"); });
      dragged = null;
    });

    board.addEventListener("dragover", function (e) {
      var col = e.target.closest(".kanban-col");
      if (!col || !dragged) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      document.querySelectorAll(".kanban-col").forEach(function (c) { c.classList.toggle("is-drop-target", c === col); });
    });

    board.addEventListener("drop", function (e) {
      var col = e.target.closest(".kanban-col");
      if (!col || !dragged) return;
      e.preventDefault();
      col.classList.remove("is-drop-target");
      move(dragged, col.getAttribute("data-stage"));
    });

    board.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-advance]");
      if (!btn) return;
      advance(btn.closest(".order-card"));
    });
  }

  function initTicketForm() {
    var form = document.getElementById("ticket-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var lines = String(data.get("items") || "")
        .split("\n")
        .map(function (l) { return l.trim(); })
        .filter(Boolean)
        .map(function (l) {
          var m = l.match(/^(\d+)\s*[x×]?\s*(.+)$/i);
          return m ? { qty: Number(m[1]), name: m[2] } : { qty: 1, name: l };
        });

      addTicket({
        ref: String(data.get("ref") || "").trim(),
        target: String(data.get("target") || "").trim(),
        items: lines,
        note: String(data.get("note") || "").trim(),
        priority: String(data.get("priority") || "normal"),
        stage: "new"
      });
      form.reset();
      F().closeModal("modal-ticket");
      F().toast({ variant: "success", title: "Ticket envoyé en cuisine" });
    });
  }

  document.addEventListener("foodly:ready", function () {
    if (document.body.getAttribute("data-page") !== "kitchen") return;
    initDragDrop();
    initTicketForm();
    refreshCounts();
    global.setInterval(tickTimers, 1000);
  });

  global.FoodlyKitchen = { addTicket: addTicket, move: move, refreshCounts: refreshCounts };
})(window);
