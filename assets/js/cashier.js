/* ==========================================================================
   FOODLY ERP — cashier.js
   POS runtime: ticket lines, numeric keypad, payment methods, change
   calculation, animated confirmation and receipt preview.
   The catalog is empty until a menu source is connected.
   ========================================================================== */

(function (global) {
  "use strict";

  var VAT_RATE = 0.1;
  var state = { lines: [], keypad: "", method: "card" };

  function F() { return global.FOODLY; }
  function money(v) { return F().formatMoney(v); }

  function subtotal() {
    return state.lines.reduce(function (sum, l) { return sum + l.qty * l.price; }, 0);
  }

  function renderTicket() {
    var wrap = document.querySelector("[data-ticket-lines]");
    if (!wrap) return;

    if (!state.lines.length) {
      wrap.innerHTML =
        '<div class="empty-state"><span class="empty-state__icon">' + F().icon("cart", 22) + "</span>" +
        "<strong>Ticket vide</strong><p>Ajoutez un article depuis le catalogue ou saisissez une ligne manuelle.</p></div>";
    } else {
      wrap.innerHTML = state.lines.map(function (l, i) {
        return (
          '<div class="ticket-line">' +
            '<span class="ticket-line__qty">' + l.qty + "</span>" +
            '<span class="list-row__main"><strong>' + l.name + "</strong><span>" + money(l.price) + " / unité</span></span>" +
            '<span class="mono">' + money(l.qty * l.price) + "</span>" +
            '<button class="icon-btn" type="button" data-remove-line="' + i + '" aria-label="Retirer la ligne" style="width:30px;height:30px">' +
              F().icon("x", 14) + "</button>" +
          "</div>"
        );
      }).join("");
    }

    var sub = subtotal();
    var vat = sub * VAT_RATE;
    setText("[data-total-sub]", money(sub));
    setText("[data-total-vat]", money(vat));
    setText("[data-total-all]", money(sub + vat));
    setText("[data-line-count]", String(state.lines.length));

    var payBtn = document.querySelector("[data-action='pay']");
    if (payBtn) payBtn.disabled = state.lines.length === 0;
    updateChange();
  }

  function setText(sel, value) {
    var el = document.querySelector(sel);
    if (el) el.textContent = value;
  }

  function addLine(line) {
    var existing = state.lines.find(function (l) { return l.name === line.name && l.price === line.price; });
    if (existing) existing.qty += line.qty || 1;
    else state.lines.push({ name: line.name, price: line.price, qty: line.qty || 1 });
    renderTicket();
  }

  function updateChange() {
    var tendered = parseFloat(state.keypad || "0") || 0;
    var total = subtotal() * (1 + VAT_RATE);
    var change = tendered - total;
    setText("[data-change]", change >= 0 ? money(change) : "—");
  }

  function renderKeypad() {
    var display = document.querySelector("[data-keypad-display]");
    if (display) display.textContent = state.keypad ? state.keypad + " €" : "0,00 €";
    updateChange();
  }

  function initKeypad() {
    var pad = document.querySelector("[data-keypad]");
    if (!pad) return;
    pad.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-key]");
      if (!btn) return;
      var key = btn.getAttribute("data-key");
      if (key === "clear") state.keypad = "";
      else if (key === "back") state.keypad = state.keypad.slice(0, -1);
      else if (key === "." ) { if (state.keypad.indexOf(".") === -1) state.keypad += state.keypad ? "." : "0."; }
      else state.keypad += key;
      renderKeypad();
    });
  }

  function initCatalog() {
    var catalog = document.querySelector("[data-pos-catalog]");
    if (!catalog) return;
    catalog.addEventListener("click", function (e) {
      var tile = e.target.closest(".pos-tile");
      if (!tile) return;
      addLine({ name: tile.getAttribute("data-name"), price: parseFloat(tile.getAttribute("data-price")) || 0, qty: 1 });
    });
  }

  function initManualLine() {
    var form = document.getElementById("manual-line-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      if (!name) return;
      addLine({
        name: name,
        price: parseFloat(String(data.get("price")).replace(",", ".")) || 0,
        qty: parseInt(data.get("qty"), 10) || 1
      });
      form.reset();
      F().closeModal("modal-line");
      F().toast({ variant: "success", title: "Ligne ajoutée au ticket" });
    });
  }

  function initPayment() {
    document.addEventListener("click", function (e) {
      var method = e.target.closest(".pay-method");
      if (method) state.method = method.getAttribute("data-method");

      var remove = e.target.closest("[data-remove-line]");
      if (remove) {
        state.lines.splice(parseInt(remove.getAttribute("data-remove-line"), 10), 1);
        renderTicket();
      }

      var clearBtn = e.target.closest("[data-action='clear-ticket']");
      if (clearBtn) {
        state.lines = [];
        state.keypad = "";
        renderKeypad();
        renderTicket();
        F().toast({ title: "Ticket réinitialisé" });
      }

      var pay = e.target.closest("[data-action='pay']");
      if (pay) confirmPayment();

      var newSale = e.target.closest("[data-action='new-sale']");
      if (newSale) {
        state.lines = [];
        state.keypad = "";
        renderKeypad();
        renderTicket();
        F().closeModal("modal-payment");
      }
    });
  }

  function confirmPayment() {
    var total = subtotal() * (1 + VAT_RATE);
    var tendered = parseFloat(state.keypad || "0") || 0;
    var methodLabel = { card: "Carte bancaire", cash: "Espèces", meal: "Titre-restaurant", split: "Paiement partagé" }[state.method] || "Carte bancaire";

    setText("[data-receipt-total]", money(total));
    setText("[data-receipt-method]", methodLabel);
    setText("[data-receipt-tendered]", tendered ? money(tendered) : money(total));
    setText("[data-receipt-change]", tendered > total ? money(tendered - total) : money(0));
    setText("[data-receipt-lines]", String(state.lines.length));
    setText("[data-receipt-date]", new Date().toLocaleString("fr-FR"));

    F().openModal("modal-payment");
    F().toast({ variant: "success", title: "Paiement confirmé", message: methodLabel + " · " + money(total) });
  }

  document.addEventListener("foodly:ready", function () {
    if (document.body.getAttribute("data-page") !== "cashier") return;
    initKeypad();
    initCatalog();
    initManualLine();
    initPayment();
    renderKeypad();
    renderTicket();
  });

  global.FoodlyPOS = { addLine: addLine, state: state, render: renderTicket };
})(window);
