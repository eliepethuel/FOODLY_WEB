/* ==========================================================================
   FOODLY ERP — charts.js
   Dependency-free animated SVG charts.
   No sample data: every chart renders an animated empty grid until a
   dataset is injected via FoodlyCharts.render(el, { series }) by the backend.
   ========================================================================== */

(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";

  function el(name, attrs) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function emptyLabel(svg, w, h, text) {
    var g = el("g", { class: "chart-empty" });
    var t = el("text", {
      x: w / 2, y: h / 2 + 4, "text-anchor": "middle", class: "chart-axis-label"
    });
    t.textContent = text;
    g.appendChild(t);
    svg.appendChild(g);
  }

  function baseGrid(svg, w, h, rows, pad) {
    for (var i = 0; i <= rows; i++) {
      var y = pad.t + ((h - pad.t - pad.b) / rows) * i;
      svg.appendChild(el("line", { x1: pad.l, x2: w - pad.r, y1: y, y2: y, class: "chart-grid-line" }));
    }
  }

  function axisLabels(svg, labels, w, h, pad) {
    if (!labels || !labels.length) return;
    var step = (w - pad.l - pad.r) / Math.max(labels.length - 1, 1);
    labels.forEach(function (label, i) {
      var t = el("text", {
        x: pad.l + step * i, y: h - 6, "text-anchor": "middle", class: "chart-axis-label"
      });
      t.textContent = label;
      svg.appendChild(t);
    });
  }

  /* ---------------------------------------------------------- Line / area */
  function line(container, config) {
    var cfg = config || {};
    var w = container.clientWidth || 600;
    var h = container.clientHeight || 260;
    var pad = { t: 14, r: 12, b: 24, l: 12 };
    var svg = el("svg", { class: "chart-frame", viewBox: "0 0 " + w + " " + h, preserveAspectRatio: "none" });
    clear(container);

    baseGrid(svg, w, h, 4, pad);
    axisLabels(svg, cfg.labels, w, h, pad);

    var series = cfg.series || [];
    if (!series.length) {
      emptyLabel(svg, w, h, cfg.emptyText || "En attente de données");
      container.appendChild(svg);
      return svg;
    }

    var all = series.reduce(function (acc, s) { return acc.concat(s.values); }, []);
    var max = Math.max.apply(null, all) || 1;
    var innerW = w - pad.l - pad.r;
    var innerH = h - pad.t - pad.b;

    series.forEach(function (s, si) {
      var step = innerW / Math.max(s.values.length - 1, 1);
      var pts = s.values.map(function (v, i) {
        return [pad.l + step * i, pad.t + innerH - (v / max) * innerH];
      });
      var d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
      var color = s.color || (si === 0 ? "#ff6b00" : "#4d9cff");

      var gradId = "grad-" + Math.random().toString(36).slice(2, 8);
      var defs = el("defs", {});
      var lg = el("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
      lg.appendChild(el("stop", { offset: "0%", "stop-color": color, "stop-opacity": "0.34" }));
      lg.appendChild(el("stop", { offset: "100%", "stop-color": color, "stop-opacity": "0" }));
      defs.appendChild(lg);
      svg.appendChild(defs);

      svg.appendChild(el("path", {
        d: d + " L" + (pad.l + innerW) + " " + (pad.t + innerH) + " L" + pad.l + " " + (pad.t + innerH) + " Z",
        fill: "url(#" + gradId + ")", class: "chart-area"
      }));
      svg.appendChild(el("path", {
        d: d, fill: "none", stroke: color, "stroke-width": "2.2",
        "stroke-linecap": "round", "stroke-linejoin": "round", class: "chart-line"
      }));
    });

    container.appendChild(svg);
    return svg;
  }

  /* ----------------------------------------------------------------- Bars */
  function bars(container, config) {
    var cfg = config || {};
    var w = container.clientWidth || 600;
    var h = container.clientHeight || 260;
    var pad = { t: 14, r: 8, b: 24, l: 8 };
    var svg = el("svg", { class: "chart-frame", viewBox: "0 0 " + w + " " + h });
    clear(container);

    baseGrid(svg, w, h, 4, pad);
    var values = cfg.values || [];
    if (!values.length) {
      axisLabels(svg, cfg.labels, w, h, pad);
      emptyLabel(svg, w, h, cfg.emptyText || "En attente de données");
      container.appendChild(svg);
      return svg;
    }

    var innerW = w - pad.l - pad.r;
    var innerH = h - pad.t - pad.b;
    var max = Math.max.apply(null, values) || 1;
    var slot = innerW / values.length;
    var bw = Math.min(slot * 0.55, 34);

    values.forEach(function (v, i) {
      var bh = (v / max) * innerH;
      var rect = el("rect", {
        x: pad.l + slot * i + (slot - bw) / 2,
        y: pad.t + innerH - bh,
        width: bw, height: Math.max(bh, 2), rx: 6,
        fill: cfg.color || "#ff6b00", class: "chart-bar"
      });
      rect.style.animationDelay = i * 55 + "ms";
      svg.appendChild(rect);
    });

    axisLabels(svg, cfg.labels, w, h, pad);
    container.appendChild(svg);
    return svg;
  }

  /* ---------------------------------------------------------------- Donut */
  function donut(container, config) {
    var cfg = config || {};
    var size = Math.min(container.clientWidth || 180, container.clientHeight || 180) || 180;
    var svg = el("svg", { class: "chart-frame", viewBox: "0 0 " + size + " " + size });
    clear(container);

    var cx = size / 2, cy = size / 2, r = size / 2 - 12, sw = 16;
    svg.appendChild(el("circle", {
      cx: cx, cy: cy, r: r, fill: "none", stroke: "currentColor",
      "stroke-opacity": "0.12", "stroke-width": sw
    }));

    var slices = cfg.slices || [];
    var total = slices.reduce(function (a, s) { return a + s.value; }, 0);
    var circ = 2 * Math.PI * r;
    var offset = 0;

    slices.forEach(function (s, i) {
      var frac = total ? s.value / total : 0;
      var arc = el("circle", {
        cx: cx, cy: cy, r: r, fill: "none",
        stroke: s.color || "#ff6b00", "stroke-width": sw, "stroke-linecap": "round",
        "stroke-dasharray": circ * frac + " " + circ,
        "stroke-dashoffset": -offset,
        transform: "rotate(-90 " + cx + " " + cy + ")"
      });
      arc.style.opacity = "0";
      arc.style.animation = "fade-in 500ms ease " + i * 90 + "ms forwards";
      svg.appendChild(arc);
      offset += circ * frac;
    });

    var center = el("text", { x: cx, y: cy + 2, "text-anchor": "middle", class: "donut-center" });
    center.textContent = cfg.centerLabel || "—";
    var sub = el("text", { x: cx, y: cy + 18, "text-anchor": "middle", class: "donut-sub" });
    sub.textContent = cfg.centerSub || (total ? "" : "aucune donnée");
    svg.appendChild(center);
    svg.appendChild(sub);

    container.appendChild(svg);
    return svg;
  }

  /* -------------------------------------------------------------- Sparkline */
  function spark(container, config) {
    var cfg = config || {};
    var w = container.clientWidth || 220;
    var h = container.clientHeight || 40;
    var svg = el("svg", { class: "chart-frame", viewBox: "0 0 " + w + " " + h, preserveAspectRatio: "none" });
    clear(container);

    var values = cfg.values || [];
    var color = cfg.color || "#ff6b00";
    if (!values.length) {
      svg.appendChild(el("line", {
        x1: 0, x2: w, y1: h - 6, y2: h - 6,
        stroke: color, "stroke-opacity": "0.35", "stroke-width": "2",
        "stroke-dasharray": "4 6", "stroke-linecap": "round"
      }));
      container.appendChild(svg);
      return svg;
    }

    var max = Math.max.apply(null, values) || 1;
    var step = w / Math.max(values.length - 1, 1);
    var d = values.map(function (v, i) {
      return (i ? "L" : "M") + (step * i).toFixed(1) + " " + (h - 4 - (v / max) * (h - 10)).toFixed(1);
    }).join(" ");
    svg.appendChild(el("path", { d: d, fill: "none", stroke: color, "stroke-width": "2", class: "chart-line" }));
    container.appendChild(svg);
    return svg;
  }

  var TYPES = { line: line, bars: bars, donut: donut, spark: spark };

  function render(container, config) {
    var cfg = config || {};
    var type = cfg.type || container.getAttribute("data-chart") || "line";
    var fn = TYPES[type] || line;
    var svg = fn(container, cfg);
    container.__foodlyChart = cfg;
    return svg;
  }

  function renderAll(root) {
    (root || document).querySelectorAll("[data-chart]").forEach(function (node) {
      var labels = node.getAttribute("data-labels");
      render(node, {
        type: node.getAttribute("data-chart"),
        labels: labels ? labels.split(",") : null,
        emptyText: node.getAttribute("data-empty-text") || undefined,
        centerLabel: node.getAttribute("data-center") || undefined,
        centerSub: node.getAttribute("data-center-sub") || undefined
      });
    });
  }

  var resizeTimer = null;
  global.addEventListener("resize", function () {
    global.clearTimeout(resizeTimer);
    resizeTimer = global.setTimeout(function () {
      document.querySelectorAll("[data-chart]").forEach(function (node) {
        if (node.__foodlyChart) render(node, node.__foodlyChart);
      });
    }, 180);
  });

  document.addEventListener("foodly:ready", function () { renderAll(document); });
  document.addEventListener("foodly:themechange", function () {
    document.querySelectorAll("[data-chart]").forEach(function (node) {
      if (node.__foodlyChart) render(node, node.__foodlyChart);
    });
  });

  global.FoodlyCharts = { render: render, renderAll: renderAll, line: line, bars: bars, donut: donut, spark: spark };
})(window);
