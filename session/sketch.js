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
    eraser: { label: "Eraser", width: function (p) { return 22 + p * 36; }, alpha: function () { return 1; }, erase: true, taper: 0 },
    // graphite: pressure darkens and widens, speed lightens, a lean shades wide
    pencil: { label: "Pencil", width: function (p, t, v) { return (1.4 + p * 2.8) * (1 + t * 7) * clamp(1.08 - v * 0.12, 0.8, 1.08); },
              alpha: function (p, t, v) { return clamp(0.55 + p * 0.45 - v * 0.08, 0.3, 0.95) * (1 - t * 0.45); }, grain: 0.45, taper: 8 },
    // fountain pen: big and round when slow, hairline when fast
    pen:    { label: "Fountain pen", width: function (p, t, v) { return (1.6 + 30 * Math.exp(-v * 1.25)) * (0.65 + 0.7 * p); },
              alpha: function () { return 1; }, taper: 26 },
    // fineliner: thin and even
    fine:   { label: "Fineliner", width: function (p) { return 2.4 + p * 1.2; }, alpha: function () { return 1; }, taper: 4 },
    // marker: thick, bright, nearly opaque, darker where it overlaps
    marker: { label: "Marker", width: function (p, t, v) { return (20 + p * 12) * clamp(1.08 - v * 0.07, 0.85, 1.08); }, alpha: function () { return 0.94; }, multiply: true, taper: 0 },
    // watercolor: blotchy stamps of pigment that pool where you slow down
    water:  { label: "Watercolor", width: function (p, t, v) { return (44 + p * 48) * clamp(1.15 - v * 0.12, 0.75, 1.15); }, stamp: true, multiply: true },
    // ruler: a perfectly straight line
    // paint roller: trace a shape to fill it with solid color; tap to color the whole page
    fill:   { label: "Paint roller", width: function () { return 2; }, alpha: function () { return 1; }, shape: true, taper: 0 },
    line:   { label: "Ruler line", width: function () { return 3.2; }, alpha: function () { return 1; }, taper: 0, straight: true },
  };
  var ORDER = ["eraser", "pencil", "pen", "fine", "marker", "water", "fill", "line"];
  var COLORS = [
    ["#1F2421", "Ink"], ["#2F49E8", "Blue"], ["#59D63E", "Green"], ["#E2379A", "Pink"],
    ["#AE6E57", "Clay"], ["#667D6B", "Sage"], ["#D6A54A", "Sun"], ["#6A1340", "Maroon"],
  ];

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Soft, blotchy pigment stamps for the watercolor brush.
  var BLOTS = (function () {
    var out = [];
    for (var v = 0; v < 4; v++) {
      var N = 128, c = document.createElement("canvas"); c.width = c.height = N;
      var g = c.getContext("2d"), im = g.createImageData(N, N), R = rng(17 + v * 31);
      var G = 9, grid = []; for (var i = 0; i < G * G; i++) grid.push(R());
      var noise = function (x, y) {
        var gx = x * (G - 1), gy = y * (G - 1), x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
        var at = function (a, b) { return grid[Math.min(G - 1, b) * G + Math.min(G - 1, a)]; };
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
      };
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var dx = x / N - 0.5, dy = y / N - 0.5, r = Math.sqrt(dx * dx + dy * dy) * 2;
        var n = noise(x / N, y / N), edge = 0.78 + (n - 0.5) * 0.42;           // ragged rim
        var a = r > edge ? 0 : Math.pow(1 - r / edge, 0.3) * (0.5 + 0.5 * n);
        im.data[(y * N + x) * 4 + 3] = Math.round(clamp(a, 0, 1) * 255);
      }
      g.putImageData(im, 0, 0); out.push(c);
    }
    return out;
  })();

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
  function drawStroke(ctx, scratch, s, k, bg) {
    var T = TOOLS[s.t] || TOOLS.pen, P = s.p;
    if (!P.length) return;
    var maxW = T.width(1, 1, 0) * k, b = bbox(s, 0), pad = maxW + 12 * k + 8;
    var bx = Math.max(0, Math.floor(b[0] * k - pad)), by = Math.max(0, Math.floor(b[1] * k - pad));
    var bw = Math.min(scratch.width - bx, Math.ceil((b[2] - b[0]) * k + 2 * pad));
    var bh = Math.min(scratch.height - by, Math.ceil((b[3] - b[1]) * k + 2 * pad));
    if (bw <= 0 || bh <= 0) return;
    var g = scratch.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none";
    g.clearRect(bx, by, bw, bh);
    var S = T.straight ? [P[0], P[P.length - 1]].map(function (q) { return [q[0], q[1], 0.5, 0, 0]; }) : resample(P);
    if (T.straight && S.length === 2) {           // a few points along the line so the outline has a direction
      var a0 = S[0], a1 = S[1]; S = []; for (var i = 0; i <= 8; i++) { var t = i / 8; S.push([a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t, 0.5, 0, 0]); }
    }
    var alpha = 1;
    if (T.shape) {
      g.fillStyle = s.c || "#000"; g.beginPath(); g.moveTo(P[0][0] * k, P[0][1] * k);
      for (var f = 1; f < P.length; f++) g.lineTo(P[f][0] * k, P[f][1] * k);
      g.closePath(); g.fill();
      // roller texture: fine speckles and a slightly soft, uneven edge
      g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.16; g.fillStyle = g.createPattern(grainTile, "repeat"); g.fillRect(bx, by, bw, bh);
      g.globalAlpha = 0.5; g.lineWidth = 1.2 * k; g.strokeStyle = g.createPattern(grainTile, "repeat"); g.stroke();
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = "blur(" + (0.6 * k).toFixed(2) + "px)";
      ctx.drawImage(scratch, bx, by, bw, bh, bx, by, bw, bh); ctx.restore();
      if (s.live) {   // while tracing, show the outline being drawn
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1.5 * k; ctx.setLineDash([6 * k, 5 * k]);
        ctx.beginPath(); ctx.moveTo(P[0][0] * k, P[0][1] * k); for (var q = 1; q < P.length; q++) ctx.lineTo(P[q][0] * k, P[q][1] * k); ctx.stroke(); ctx.restore();
      }
      return;
    }
    if (T.stamp) {
      // watercolor: pigment stamps, more of them (darker) where the stroke slowed
      var R = rng(Math.round(P[0][0] * 13 + P[0][1] * 7)), dist = 0, next = 0;
      for (var j = 0; j < S.length; j++) {
        if (j) dist += Math.hypot(S[j][0] - S[j - 1][0], S[j][1] - S[j - 1][1]);
        var w = T.width(S[j][2], S[j][3], S[j][4]);
        if (dist < next && j !== S.length - 1) continue;
        next = dist + Math.max(2.5, w * 0.09);
        var sz = w * k * (0.9 + R() * 0.3), ang = R() * Math.PI * 2;
        g.globalAlpha = clamp(0.07 + 0.2 * Math.exp(-S[j][4] * 0.9), 0.06, 0.27) * (0.75 + 0.45 * S[j][2]);
        g.save(); g.translate(S[j][0] * k + (R() - 0.5) * w * k * 0.08, S[j][1] * k + (R() - 0.5) * w * k * 0.08); g.rotate(ang);
        g.drawImage(BLOTS[Math.floor(R() * BLOTS.length)], -sz / 2, -sz / 2, sz, sz); g.restore();
      }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-in"; g.fillStyle = s.c || "#000"; g.fillRect(bx, by, bw, bh);
      g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.18; g.fillStyle = g.createPattern(grainTile, "repeat"); g.fillRect(bx, by, bw, bh);
      alpha = 0.96;
    } else {
      var o = outline(S, T, k);
      g.fillStyle = s.c || "#000"; g.strokeStyle = s.c || "#000"; g.lineJoin = "round"; g.lineCap = "round";
      fillOutline(g, S, o, k);
      if (T.grain) {
        var tl = 0; S.forEach(function (q) { tl += q[3]; }); tl /= S.length;
        g.globalCompositeOperation = "destination-out"; g.globalAlpha = Math.min(0.85, T.grain + tl * 0.3);
        g.fillStyle = g.createPattern(grainTile, "repeat"); g.fillRect(bx, by, bw, bh);
      }
      if (T.erase && bg) { g.globalCompositeOperation = "source-in"; g.globalAlpha = 1; g.fillStyle = bg; g.fillRect(bx, by, bw, bh); }
      var ap = 0, at = 0, av = 0; S.forEach(function (q) { ap += q[2]; at += q[3]; av += q[4]; });
      alpha = T.alpha(ap / S.length, at / S.length, av / S.length);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = T.erase ? (bg ? "source-over" : "destination-out") : T.multiply ? "multiply" : "source-over";
    if (T.stamp) ctx.filter = "blur(" + (0.35 * k).toFixed(2) + "px)";
    ctx.drawImage(scratch, bx, by, bw, bh, bx, by, bw, bh);
    ctx.restore();
  }

  // Only strokes after the last "clear" are on the page.
  function background(ops) {
    for (var i = ops.length - 1; i >= 0; i--) { if (ops[i].clear) return null; if (ops[i].bg) return ops[i].bg; }
    return null;
  }
  function visible(ops) {
    var start = 0;
    for (var i = ops.length - 1; i >= 0; i--) if (ops[i].clear) { start = i + 1; break; }
    return ops.slice(start).filter(function (o) { return o.p; });
  }

  function render(canvas, ops, k) {
    var g = canvas.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    var bg = background(ops); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height); }
    var scratch = document.createElement("canvas"); scratch.width = canvas.width; scratch.height = canvas.height;
    visible(ops).forEach(function (s) { drawStroke(g, scratch, s, k, bg); });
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

  function hasInk(ops) { return visible(ops || []).length > 0 || !!background(ops || []); }


  // Hand-drawn tool illustrations for the tray. --tip takes the current color.
  var ART = {
    eraser: '<svg viewBox="0 0 60 120"><rect x="6" y="14" width="48" height="26" rx="5" fill="#8C8C8A"/><rect x="6" y="36" width="48" height="84" rx="3" fill="#1B1B1B"/><rect x="6" y="36" width="48" height="6" fill="#2E2E2E"/></svg>',
    pencil: '<svg viewBox="0 0 60 120"><path d="M30 6 L19 40 H41 Z" fill="#E3C796"/><path d="M30 6 L26.5 17 H33.5 Z" fill="var(--tip)"/><rect x="19" y="40" width="22" height="80" fill="#B9C4BC"/><rect x="19" y="40" width="7" height="80" fill="#A2AFA6"/><rect x="34" y="40" width="7" height="80" fill="#CDD6CF"/></svg>',
    pen:    '<svg viewBox="0 0 60 120"><path d="M30 4 C37 18 41 30 41 44 H19 C19 30 23 18 30 4 Z" fill="#C9CCCC"/><path d="M30 4 L30 30" stroke="#6B6E6E" stroke-width="1.6"/><circle cx="30" cy="31" r="2.6" fill="#6B6E6E"/><path d="M30 4 L28 10 H32 Z" fill="var(--tip)"/><rect x="18" y="44" width="24" height="10" fill="#C9A24A"/><rect x="18" y="54" width="24" height="66" fill="#2A2C2B"/></svg>',
    fine:   '<svg viewBox="0 0 60 120"><rect x="28" y="6" width="4" height="12" rx="1" fill="var(--tip)"/><path d="M24 18 H36 L38 34 H22 Z" fill="#D9D9D6"/><rect x="21" y="34" width="18" height="86" rx="2" fill="#262626"/><rect x="21" y="60" width="18" height="10" fill="var(--tip)" opacity=".85"/></svg>',
    marker: '<svg viewBox="0 0 60 120"><path d="M24 8 L36 4 L38 22 H22 Z" fill="var(--tip)"/><rect x="14" y="22" width="32" height="14" rx="3" fill="#3B3B3B"/><rect x="11" y="36" width="38" height="84" rx="5" fill="#556B72"/><rect x="11" y="78" width="38" height="42" fill="#46595F"/></svg>',
    water:  '<svg viewBox="0 0 60 120"><path d="M30 2 C40 16 42 30 38 44 H22 C18 30 20 16 30 2 Z" fill="var(--tip)" opacity=".9"/><path d="M30 2 C33 18 34 30 33 44" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/><rect x="21" y="44" width="18" height="16" fill="#BDBFBF"/><rect x="23" y="60" width="14" height="60" rx="3" fill="#3B2F45"/></svg>',
    fill:   '<svg viewBox="0 0 60 120"><rect x="6" y="10" width="40" height="20" rx="4" fill="var(--tip)"/><rect x="6" y="10" width="40" height="6" rx="3" fill="#fff" opacity=".18"/><path d="M46 20 H52 V40 H30 V52" stroke="#9A9C9C" stroke-width="3.5" fill="none" stroke-linejoin="round"/><rect x="25" y="52" width="10" height="68" rx="3" fill="#3E4A57"/></svg>',
    line:   '<svg viewBox="0 0 60 120"><rect x="8" y="10" width="26" height="110" rx="2" fill="#E2DED2"/><g stroke="#8C877A" stroke-width="1.4">' +
            [16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 104].map(function (y, i) { return '<line x1="8" y1="' + y + '" x2="' + (i % 2 ? 15 : 20) + '" y2="' + y + '"/>'; }).join("") +
            '</g><rect x="38" y="20" width="12" height="100" rx="2" fill="#262626"/><path d="M41 20 L44 8 L47 20 Z" fill="var(--tip)"/></svg>',
  };

  function create(root, opts) {
    opts = opts || {};
    var ops = [], redo = [], tool = "pen", color = COLORS[1][0], penSeen = false, showSteps = false, custom = null;
    root.classList.add("sk");
    var colorDots = function () {
      var list = COLORS.slice(); if (custom) list.push([custom, "Your color"]);
      return list.map(function (c) { return '<button type="button" class="sk-dot" data-color="' + c[0] + '" aria-label="' + c[1] + '" title="' + c[1] + '" aria-pressed="' + (c[0] === color) + '" style="--c:' + c[0] + '"></button>'; }).join("");
    };
    root.innerHTML =
      '<div class="sk-stage"><div class="sk-page">' +
        '<canvas class="sk-ink"></canvas><canvas class="sk-live"></canvas><ol class="sk-steps" hidden></ol>' +
        '<div class="sk-top">' +
          '<button type="button" data-act="steps" aria-pressed="false" title="Show the steps you typed">Steps</button>' +
          '<button type="button" data-act="full" aria-pressed="false">Full screen</button>' +
          '<button type="button" class="sk-ico" data-act="undo" aria-label="Undo" title="Undo"><svg viewBox="0 0 24 24"><path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)"/></svg></button>' +
          '<button type="button" class="sk-ico" data-act="redo" aria-label="Redo" title="Redo"><svg viewBox="0 0 24 24"><path d="M15 7l5 5-5 5M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -3)"/></svg></button>' +
        "</div>" +
      "</div>" +
      '<div class="sk-tray">' +
        '<div class="sk-trayrow"><span></span><div class="sk-dots" role="group" aria-label="Colors">' + colorDots() + '</div>' +
          '<button type="button" class="sk-ico sk-trash" data-act="clear" aria-label="Clear the page" title="Clear the page"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v6M13.5 11v6"/></svg></button></div>' +
        '<div class="sk-shelf" role="toolbar" aria-label="Drawing tools">' +
          ORDER.map(function (t) { return '<button type="button" class="sk-tool" data-tool="' + t + '" aria-pressed="' + (t === tool) + '" aria-label="' + TOOLS[t].label + '" title="' + TOOLS[t].label + '">' + ART[t] + "</button>"; }).join("") +
          '<label class="sk-mixer" title="Mix a color"><input type="color" aria-label="Mix a color" value="#3A8FB7"><span></span></label>' +
        "</div>" +
      "</div></div>" +
      '<p class="sk-hint">Draw with Apple Pencil, a finger or a mouse. Two-finger tap to undo.</p>';
    var page = root.querySelector(".sk-page"), tray = root.querySelector(".sk-tray"), ink = root.querySelector(".sk-ink"), live = root.querySelector(".sk-live"), stepsEl = root.querySelector(".sk-steps");
    var k = 1, dpr = 1;
    var setTip = function () { root.style.setProperty("--tip", tool === "eraser" ? "#8C8C8A" : color); };
    setTip();

    function fit() {
      var stage = root.querySelector(".sk-stage"), r = stage.getBoundingClientRect();
      if (!r.width) return;
      var full = root.classList.contains("sk-full"), w = r.width, h = w * PH / PW;
      if (full) { var avail = window.innerHeight - 24; if (h > avail) { h = avail; w = h * PW / PH; } }
      page.style.width = w + "px"; page.style.height = h + "px"; tray.style.width = Math.min(w, full ? 900 : w) + "px";
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [ink, live].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      k = w * dpr / PW;
      render(ink, ops, k);
    }
    function changed() { if (opts.onChange) opts.onChange(ops.slice()); syncButtons(); }
    function syncButtons() {
      root.querySelector('[data-act="undo"]').disabled = !ops.length;
      root.querySelector('[data-act="redo"]').disabled = !redo.length;
    }
    function undo() { if (!ops.length) return; redo.push(ops.pop()); render(ink, ops, k); changed(); }
    function redoIt() { if (!redo.length) return; ops.push(redo.pop()); render(ink, ops, k); changed(); }
    function pickColor(c) {
      color = c; root.querySelectorAll(".sk-dot").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.color === c); });
      if (tool === "eraser") pickTool("pen"); setTip();
    }
    function pickTool(t) { tool = t; root.querySelectorAll(".sk-tool").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.tool === t); }); setTip(); }

    var mixer = root.querySelector(".sk-mixer input");
    mixer.addEventListener("input", function () {
      custom = mixer.value; root.querySelector(".sk-dots").innerHTML = colorDots(); pickColor(custom);
    });

    var sure = null;
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !root.contains(b)) return;
      if (b.dataset.tool) { pickTool(b.dataset.tool); return; }
      if (b.dataset.color) { pickColor(b.dataset.color); return; }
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
        if (sure !== b) { sure = b; b.classList.add("sure"); b.setAttribute("aria-label", "Tap again to clear"); b.title = "Tap again to clear";
          setTimeout(function () { if (sure === b) { sure = null; b.classList.remove("sure"); b.title = "Clear the page"; } }, 3000); return; }
        sure = null; b.classList.remove("sure"); ops.push({ clear: true }); redo = []; render(ink, ops, k); changed();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (!root.isConnected || !root.offsetParent) return;
      if (e.key === "Escape" && root.classList.contains("sk-full")) root.querySelector('[data-act="full"]').click();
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
      if (cur.t === "fill") cur.live = true;
      if (cur.t === "eraser") {
        // show the eraser's effect live by re-rendering the page without the erased area
        render(ink, ops.concat([cur]), k); return;
      }
      var scratch = drawLive.s || (drawLive.s = document.createElement("canvas"));
      if (scratch.width !== live.width || scratch.height !== live.height) { scratch.width = live.width; scratch.height = live.height; }
      drawStroke(g, scratch, cur, k);
    }
    function begin(e) {
      var first = pt(e); lastT = first.pop(); speed = 0.9; first[4] = 0.9;
      cur = { t: tool, c: color, p: [first] }; curId = e.pointerId; redo = [];
      try { live.setPointerCapture(e.pointerId); } catch (err) {}
      drawLive();
    }
    function end(commit) {
      if (!cur) return;
      var s = cur; cur = null; curId = null;
      live.getContext("2d").clearRect(0, 0, live.width, live.height);
      if (s.t === "fill") {
        delete s.live;
        var b = bbox(s, 0);
        if (commit && (s.p.length < 4 || (b[2] - b[0] < 14 && b[3] - b[1] < 14))) { ops.push({ bg: s.c }); render(ink, ops, k); changed(); return; }   // a tap colors the page
      }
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
        if (TOOLS[cur.t].straight) cur.p = [cur.p[0], q]; else cur.p.push(q);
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
