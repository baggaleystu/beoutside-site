// Be Outside sketch pad: a small Paper-style drawing surface for the
// session walkthrough. Pencil, pen, marker, watercolor and eraser, with
// Apple Pencil pressure and tilt, palm rejection, undo/redo (buttons or a
// two-finger tap) and a full-screen mode. Strokes are kept as data, so the
// sketch saves with the session and can be re-drawn at any size for the
// plan and the client email.
(function () {
  "use strict";
  var PW = 1600, PH = 1000;                 // logical page size
  var PAPER = "#FBF8F1";
  // Each tool: width(pressure, tilt, speed) in page px, how it's laid down,
  // and how it blends. Speed is page px per millisecond (about 0–4).
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var TOOLS = {
    // graphite: pressure darkens and widens, speed lightens, a lean shades wide
    pencil: { label: "Pencil", width: function (p, t, v) { return (1.3 + p * 2.6) * (1 + t * 6) * clamp(1.08 - v * 0.12, 0.8, 1.08); },
              alpha: function (p, t, v) { return clamp(0.55 + p * 0.45 - v * 0.08, 0.3, 0.95) * (1 - t * 0.45); }, grain: 0.45, taper: 8 },
    // fountain pen: thick when slow, thin when fast, tapered ends
    pen:    { label: "Pen", width: function (p, t, v) { return (3 + p * 7) * clamp(1.3 - v * 0.42, 0.42, 1.3); },
              alpha: function () { return 1; }, taper: 22 },
    // felt marker: even width, see-through, darker where strokes overlap
    marker: { label: "Marker", width: function (p) { return 14 + p * 5; }, alpha: function () { return 0.5; }, multiply: true, taper: 0 },
    // watercolor: soft wash with a darker wet edge; slow strokes lay down more pigment
    water:  { label: "Watercolor", width: function (p, t, v) { return (26 + p * 38) * clamp(1.2 - v * 0.18, 0.75, 1.2); },
              alpha: function (p, t, v) { return clamp(0.2 + p * 0.08 - v * 0.03, 0.12, 0.3); }, multiply: true, wet: true, ragged: true, taper: 34 },
    eraser: { label: "Eraser", width: function (p) { return 20 + p * 34; }, alpha: function () { return 1; }, erase: true, taper: 0 },
  };
  var COLORS = [
    ["#3B3A36", "Graphite"], ["#1E2820", "Ink"], ["#2C3A35", "Forest"], ["#667D6B", "Sage"],
    ["#AE6E57", "Clay"], ["#D6A54A", "Sun"], ["#4F7FA8", "River"], ["#9C4A63", "Berry"],
  ];

  // A small paper-grain tile used to give the pencil its texture.
  var grainTile = (function () {
    var c = document.createElement("canvas"); c.width = c.height = 96;
    var g = c.getContext("2d"), im = g.createImageData(96, 96);
    for (var i = 0; i < im.data.length; i += 4) {
      var v = Math.random();
      im.data[i] = im.data[i + 1] = im.data[i + 2] = 0;
      im.data[i + 3] = v > 0.55 ? Math.round((v - 0.55) * 560) : 0;
    }
    g.putImageData(im, 0, 0); return c;
  })();

  function bbox(s, pad) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    s.p.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; });
    return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  }

  // Smooth the captured points with a Catmull-Rom spline, resampled every
  // ~1.5 page px, carrying pressure, tilt and speed along.
  function resample(P) {
    if (P.length < 3) return P.map(function (q) { return [q[0], q[1], q[2], q[3], q[4] == null ? 0.6 : q[4]]; });
    var out = [], g = function (i) { var q = P[Math.max(0, Math.min(P.length - 1, i))]; return [q[0], q[1], q[2], q[3], q[4] == null ? 0.6 : q[4]]; };
    for (var i = 0; i < P.length - 1; i++) {
      var p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      var n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 1.5));
      for (var j = 0; j < n; j++) {
        var t = j / n, t2 = t * t, t3 = t2 * t;
        var cr = function (a, b, c, d) { return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); };
        out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]),
          p1[2] + (p2[2] - p1[2]) * t, p1[3] + (p2[3] - p1[3]) * t, p1[4] + (p2[4] - p1[4]) * t]);
      }
    }
    out.push(g(P.length - 1));
    return out;
  }

  // Outline of a variable-width stroke as one closed shape (clean ink,
  // no beads at the joints), in device pixels.
  function outline(S, T, k) {
    var s0 = (S[0][0] * 7 + S[0][1] * 3) % 6.28;   // each wash wobbles a little differently
    var n = S.length, L = [], R = [], W = [];
    for (var i = 0; i < n; i++) {
      var w = T.width(S[i][2], S[i][3], S[i][4]) / 2;
      if (T.taper) { var e = Math.min(i, n - 1 - i) * 1.5; if (e < T.taper) w *= 0.3 + 0.7 * Math.sqrt(e / T.taper); }
      if (T.ragged) w *= 1 + 0.08 * Math.sin(i * 0.045 + (s0 || 0)) + 0.05 * Math.sin(i * 0.11 + 2 + (s0 || 0) * 1.7);
      W.push(w * k);
    }
    for (var m = 0; m < n; m++) {
      var a = S[Math.max(0, m - 1)], b = S[Math.min(n - 1, m + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len, x = S[m][0] * k, y = S[m][1] * k;
      L.push([x + nx * W[m], y + ny * W[m]]); R.push([x - nx * W[m], y - ny * W[m]]);
    }
    return { L: L, R: R, W: W };
  }

  // The full closed shape: left side, a rounded end, right side back, a rounded start.
  function shape(S, o, k) {
    var pts = o.L.slice(), n = S.length;
    var cap = function (i, from, sign) {
      var cx = S[i][0] * k, cy = S[i][1] * k, r = o.W[i], a0 = Math.atan2(from[1] - cy, from[0] - cx);
      for (var j = 1; j < 12; j++) { var a = a0 + sign * Math.PI * j / 12; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    };
    cap(n - 1, o.L[n - 1], -1);
    for (var j = n - 1; j >= 0; j--) pts.push(o.R[j]);
    cap(0, o.R[0], -1);
    return pts;
  }
  function tracePath(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function fillOutline(g, S, o, k) { tracePath(g, shape(S, o, k)); g.fill(); }

  // Draw one stroke onto ctx (sized for the PW×PH page at scale k).
  function drawStroke(ctx, scratch, s, k) {
    var T = TOOLS[s.t] || TOOLS.pen, P = s.p;
    if (!P.length) return;
    var maxW = T.width(1, 1, 0) * k, b = bbox(s, 0), pad = maxW + 12 * k + 8;
    var bx = Math.max(0, Math.floor(b[0] * k - pad)), by = Math.max(0, Math.floor(b[1] * k - pad));
    var bw = Math.min(scratch.width - bx, Math.ceil((b[2] - b[0]) * k + 2 * pad));
    var bh = Math.min(scratch.height - by, Math.ceil((b[3] - b[1]) * k + 2 * pad));
    if (bw <= 0 || bh <= 0) return;
    var S = resample(P), o = outline(S, T, k);
    var g = scratch.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none";
    g.clearRect(bx, by, bw, bh);
    g.fillStyle = s.c || "#000"; g.strokeStyle = s.c || "#000"; g.lineJoin = "round"; g.lineCap = "round";
    fillOutline(g, S, o, k);
    if (T.grain) {
      var tl = 0; S.forEach(function (q) { tl += q[3]; }); tl /= S.length;
      g.globalCompositeOperation = "destination-out"; g.globalAlpha = Math.min(0.85, T.grain + tl * 0.3);
      g.fillStyle = g.createPattern(grainTile, "repeat"); g.fillRect(bx, by, bw, bh);
    }
    var ap = 0, at = 0, av = 0; S.forEach(function (q) { ap += q[2]; at += q[3]; av += q[4]; });
    var alpha = T.alpha(ap / S.length, at / S.length, av / S.length);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = T.erase ? "destination-out" : T.multiply ? "multiply" : "source-over";
    if (T.wet) {
      // soft body…
      ctx.globalAlpha = alpha; ctx.filter = "blur(" + (2.6 * k).toFixed(2) + "px)";
      ctx.drawImage(scratch, bx, by, bw, bh, bx, by, bw, bh);
      // …and the darker wet edge where the pigment pools
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(bx, by, bw, bh);
      g.lineWidth = Math.max(1.2, 3.2 * k); tracePath(g, shape(S, o, k)); g.stroke();
      ctx.globalAlpha = Math.min(1, alpha * 1.6); ctx.filter = "blur(" + (0.9 * k).toFixed(2) + "px)";
      ctx.drawImage(scratch, bx, by, bw, bh, bx, by, bw, bh);
    } else {
      ctx.globalAlpha = alpha;
      ctx.drawImage(scratch, bx, by, bw, bh, bx, by, bw, bh);
    }
    ctx.restore();
  }

  // Only strokes after the last "clear" are on the page.
  function visible(ops) {
    var start = 0;
    for (var i = ops.length - 1; i >= 0; i--) if (ops[i].clear) { start = i + 1; break; }
    return ops.slice(start).filter(function (o) { return o.p; });
  }

  function render(canvas, ops, k) {
    var g = canvas.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    var scratch = document.createElement("canvas"); scratch.width = canvas.width; scratch.height = canvas.height;
    visible(ops).forEach(function (s) { drawStroke(g, scratch, s, k); });
  }

  // Render the sketch on paper as a JPEG data URL (for the plan and email).
  function exportJPEG(ops, width, quality) {
    width = width || 1600;
    var k = width / PW, c = document.createElement("canvas"); c.width = width; c.height = Math.round(PH * k);
    var ink = document.createElement("canvas"); ink.width = c.width; ink.height = c.height;
    render(ink, ops, k);
    var g = c.getContext("2d"); g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height); g.drawImage(ink, 0, 0);
    return c.toDataURL("image/jpeg", quality || 0.86);
  }

  function hasInk(ops) { return visible(ops || []).length > 0; }

  function create(root, opts) {
    opts = opts || {};
    var ops = [], redo = [], tool = "pen", color = COLORS[1][0], penSeen = false, showSteps = false;
    root.classList.add("sk");
    root.innerHTML =
      '<div class="sk-bar" role="toolbar" aria-label="Sketch tools">' +
        '<div class="sk-group sk-tools">' + Object.keys(TOOLS).map(function (t) {
          return '<button type="button" data-tool="' + t + '" aria-pressed="' + (t === tool) + '"><i class="nib nib-' + t + '"></i>' + TOOLS[t].label + "</button>";
        }).join("") + "</div>" +
        '<div class="sk-group sk-colors">' + COLORS.map(function (c) {
          return '<button type="button" data-color="' + c[0] + '" aria-label="' + c[1] + '" title="' + c[1] + '" aria-pressed="' + (c[0] === color) + '" style="--c:' + c[0] + '"></button>';
        }).join("") + "</div>" +
        '<div class="sk-group sk-acts">' +
          '<button type="button" data-act="undo" aria-label="Undo">↶</button><button type="button" data-act="redo" aria-label="Redo">↷</button>' +
          '<button type="button" data-act="steps" aria-pressed="false">Steps</button>' +
          '<button type="button" data-act="clear">Clear</button>' +
          '<button type="button" data-act="full" aria-pressed="false">Full screen</button>' +
        "</div>" +
      "</div>" +
      '<div class="sk-stage"><div class="sk-page"><canvas class="sk-ink"></canvas><canvas class="sk-live"></canvas><ol class="sk-steps" hidden></ol></div></div>' +
      '<p class="sk-hint">Draw with Apple Pencil, a finger or a mouse. Two-finger tap to undo.</p>';
    var bar = root.querySelector(".sk-bar"), page = root.querySelector(".sk-page"), ink = root.querySelector(".sk-ink"), live = root.querySelector(".sk-live"), stepsEl = root.querySelector(".sk-steps");
    var k = 1, dpr = 1;

    function fit() {
      var stage = root.querySelector(".sk-stage"), r = stage.getBoundingClientRect();
      if (!r.width) return;
      var w = r.width, h = w * PH / PW;
      if (root.classList.contains("sk-full")) { var avail = r.height; if (h > avail) { h = avail; w = h * PW / PH; } }
      page.style.width = w + "px"; page.style.height = h + "px";
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [ink, live].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      k = w * dpr / PW;
      render(ink, ops, k);
    }
    function changed() { if (opts.onChange) opts.onChange(ops.slice()); syncButtons(); }
    function syncButtons() {
      bar.querySelector('[data-act="undo"]').disabled = !ops.length;
      bar.querySelector('[data-act="redo"]').disabled = !redo.length;
    }
    function undo() { if (!ops.length) return; redo.push(ops.pop()); render(ink, ops, k); changed(); }
    function redoIt() { if (!redo.length) return; ops.push(redo.pop()); render(ink, ops, k); changed(); }

    var sure = null;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tool) { tool = b.dataset.tool; bar.querySelectorAll("[data-tool]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); return; }
      if (b.dataset.color) {
        color = b.dataset.color; bar.querySelectorAll("[data-color]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        if (tool === "eraser") { tool = "pen"; bar.querySelectorAll("[data-tool]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.tool === "pen"); }); }
        return;
      }
      var a = b.dataset.act;
      if (a === "undo") undo();
      if (a === "redo") redoIt();
      if (a === "steps") { showSteps = !showSteps; b.setAttribute("aria-pressed", showSteps); refreshSteps(); }
      if (a === "full") {
        var on = !root.classList.contains("sk-full"); root.classList.toggle("sk-full", on); b.setAttribute("aria-pressed", on);
        b.textContent = on ? "Done" : "Full screen"; document.documentElement.classList.toggle("sk-lock", on); requestAnimationFrame(fit);
      }
      if (a === "clear") {
        if (!hasInk(ops)) return;
        if (sure !== b) { sure = b; b.textContent = "Tap again to clear"; setTimeout(function () { if (sure === b) { sure = null; b.textContent = "Clear"; } }, 3000); return; }
        sure = null; b.textContent = "Clear"; ops.push({ clear: true }); redo = []; render(ink, ops, k); changed();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (!root.isConnected || !root.offsetParent) return;
      if (e.key === "Escape" && root.classList.contains("sk-full")) bar.querySelector('[data-act="full"]').click();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && document.activeElement && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); if (e.shiftKey) redoIt(); else undo();
      }
    });

    function refreshSteps() {
      var list = opts.getSteps ? opts.getSteps() : [];
      stepsEl.hidden = !showSteps || !list.length;
      stepsEl.innerHTML = list.map(function (t) { return "<li>" + String(t).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }) + "</li>"; }).join("");
    }

    // ── drawing ─────────────────────────────────────────────
    var cur = null, curId = null, lastT = 0, speed = 0, touches = {}, tapStart = 0, tapMoved = false, maxTouches = 0;
    function pt(e) {
      var r = live.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * PW, y = (e.clientY - r.top) / r.height * PH;
      var p = e.pointerType === "pen" ? (e.pressure || 0.5) : e.pointerType === "touch" ? 0.45 : 0.5;
      var tilt = 0;
      if (e.pointerType === "pen") {
        if (typeof e.altitudeAngle === "number") tilt = Math.max(0, 1 - e.altitudeAngle / (Math.PI / 2));
        else if (e.tiltX || e.tiltY) tilt = Math.min(1, Math.hypot(e.tiltX || 0, e.tiltY || 0) / 90);
        tilt = tilt < 0.35 ? 0 : (tilt - 0.35) / 0.65;   // only a real lean shades
      }
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(p * 100) / 100, Math.round(tilt * 100) / 100, 0, e.timeStamp || performance.now()];
    }
    function drawLive() {
      var g = live.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, live.width, live.height);
      if (!cur) return;
      if (cur.t === "eraser") {
        // show the eraser's effect live by re-rendering the page without the erased area
        render(ink, ops.concat([cur]), k); return;
      }
      var scratch = drawLive.s || (drawLive.s = document.createElement("canvas"));
      if (scratch.width !== live.width || scratch.height !== live.height) { scratch.width = live.width; scratch.height = live.height; }
      drawStroke(g, scratch, cur, k);
    }
    function begin(e) {
      var first = pt(e); lastT = first.pop(); speed = 0; first[4] = 0;
      cur = { t: tool, c: color, p: [first] }; curId = e.pointerId; redo = [];
      try { live.setPointerCapture(e.pointerId); } catch (err) {}
      drawLive();
    }
    function end(commit) {
      if (!cur) return;
      var s = cur; cur = null; curId = null;
      live.getContext("2d").clearRect(0, 0, live.width, live.height);
      if (commit && s.p.length) { ops.push(s); render(ink, ops, k); changed(); } else render(ink, ops, k);
    }
    live.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "pen") penSeen = true;
      if (e.pointerType === "touch") {
        touches[e.pointerId] = [e.clientX, e.clientY];
        var n = Object.keys(touches).length; maxTouches = Math.max(maxTouches, n);
        if (n === 1) { tapStart = performance.now(); tapMoved = false; }
        if (n >= 2) { if (cur && curId !== null && touches[curId]) end(false); return; }   // two fingers: a gesture, not a line
        if (penSeen) return;                                                                 // palm rejection once a Pencil is used
      }
      if (e.button > 0) return;
      e.preventDefault();
      if (!cur) begin(e);
    });
    live.addEventListener("pointermove", function (e) {
      if (touches[e.pointerId]) { var t = touches[e.pointerId]; if (Math.hypot(e.clientX - t[0], e.clientY - t[1]) > 12) tapMoved = true; }
      if (!cur || e.pointerId !== curId) return;
      e.preventDefault();
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      if (!list.length) list = [e];
      list.forEach(function (ev) {
        var q = pt(ev), ts = q.pop(), last = cur.p[cur.p.length - 1];
        var dist = Math.hypot(q[0] - last[0], q[1] - last[1]);
        if (dist < 1.2) return;
        var dt = Math.max(1, ts - lastT); lastT = ts;
        speed = speed * 0.72 + Math.min(6, dist / dt) * 0.28; q[4] = Math.round(speed * 100) / 100;
        // light smoothing keeps lines calm without lag
        q[0] = Math.round((last[0] * 0.35 + q[0] * 0.65) * 10) / 10; q[1] = Math.round((last[1] * 0.35 + q[1] * 0.65) * 10) / 10;
        cur.p.push(q);
      });
      if (cur.p.length > 4000) { end(true); return; }
      drawLive();
    });
    function up(e) {
      if (touches[e.pointerId]) {
        delete touches[e.pointerId];
        if (!Object.keys(touches).length) {
          if (maxTouches === 2 && !tapMoved && performance.now() - tapStart < 400) undo();
          maxTouches = 0;
        }
      }
      if (cur && e.pointerId === curId) end(e.type !== "pointercancel");
    }
    live.addEventListener("pointerup", up);
    live.addEventListener("pointercancel", up);
    live.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    var ro = new ResizeObserver(function () { fit(); }); ro.observe(root.querySelector(".sk-stage"));
    syncButtons();

    return {
      load: function (list) { ops = Array.isArray(list) ? list.slice() : []; redo = []; render(ink, ops, k); syncButtons(); refreshSteps(); },
      refreshSteps: refreshSteps,
      fit: fit,
      ops: function () { return ops.slice(); },
    };
  }

  window.BOSketch = { create: create, exportJPEG: exportJPEG, hasInk: hasInk };
})();
