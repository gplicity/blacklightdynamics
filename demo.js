// Pressure walkthrough. ILLUSTRATION ONLY: every value below is invented.
// Each scenario gives a few keyframes per part of the architecture; values between
// keyframes are filled in by straight-line interpolation, one row per minute.
(function () {
  var app = document.querySelector(".demo-app");
  if (!app) return;

  var AXES = [
    ["Demand", "How much work is arriving"],
    ["Capacity", "How much it can absorb"],
    ["Backlog", "Work waiting to be done"],
    ["Latency", "How long each piece takes"],
    ["Retries", "Work being tried again"],
    ["Cost", "What the load is costing"],
    ["Saturation", "How close to the limit"]
  ];
  var PARTS = ["Queue", "Workers", "Database"];
  var MINUTES = 12;
  var CAPACITY = 1; // index of the Capacity axis

  // Keyframes: [minute, [demand, capacity, backlog, latency, retries, cost, saturation]]
  var SCENARIOS = [
    {
      name: "Retry storm",
      text: "The database slows down for a moment. Workers retry, the retries add load, and the slowdown feeds itself.",
      story: [
        "Quiet start.", "Traffic is steady.", "Traffic is steady.",
        "The database starts to answer more slowly.", "Some calls time out and are tried again.",
        "The retries add to the load on the database.", "Workers spend more time waiting than working.",
        "Retries now outnumber new work.", "The queue starts to fill up behind the workers.",
        "The database is saturated. Every call is slow.", "The original slowdown has passed, but the retries remain.",
        "Pressure slowly drains once retries stop."
      ],
      parts: [
        [[0, [.30, .60, .05, .10, .05, .20, .20]], [4, [.30, .60, .15, .20, .10, .25, .30]], [7, [.30, .60, .45, .40, .40, .40, .55]], [9, [.30, .60, .70, .55, .60, .50, .70]], [11, [.30, .60, .50, .40, .30, .40, .45]]],
        [[0, [.30, .55, .05, .15, .05, .20, .30]], [4, [.35, .55, .10, .30, .20, .25, .40]], [7, [.65, .55, .30, .60, .70, .50, .80]], [9, [.80, .55, .35, .70, .90, .60, .90]], [11, [.50, .55, .20, .45, .50, .45, .60]]],
        [[0, [.25, .50, .02, .15, .03, .25, .25]], [3, [.30, .50, .05, .40, .10, .30, .45]], [6, [.55, .50, .10, .70, .40, .50, .80]], [9, [.85, .50, .15, .85, .70, .70, .95]], [11, [.50, .50, .10, .55, .35, .55, .65]]]
      ]
    },
    {
      name: "Hot partition",
      text: "Most traffic lands on one slice of the database. The database looks fine overall, but that slice is overwhelmed.",
      story: [
        "Quiet start.", "Traffic grows and favors a few popular items.", "One slice of the database takes most of the load.",
        "That slice slows down. The rest of the database is idle.", "Workers wait longer for each answer.",
        "Workers keep sending requests to the hot slice, which makes it worse.", "The database is at its limit on that slice.",
        "Calls are rejected and tried again.", "The strain shows up in the workers as well.",
        "Traffic eases a little.", "The hot slice slowly recovers.", "Back to a calmer shape."
      ],
      parts: [
        [[0, [.30, .60, .03, .10, .03, .20, .20]], [6, [.55, .60, .10, .15, .05, .25, .30]], [9, [.60, .60, .30, .25, .10, .30, .40]], [11, [.40, .60, .15, .15, .05, .25, .25]]],
        [[0, [.30, .55, .03, .15, .03, .20, .25]], [4, [.45, .55, .08, .35, .10, .25, .40]], [7, [.65, .55, .20, .60, .35, .45, .70]], [11, [.45, .55, .10, .35, .15, .30, .40]]],
        [[0, [.30, .50, .02, .15, .03, .25, .25]], [3, [.40, .50, .05, .45, .10, .30, .60]], [6, [.50, .50, .10, .85, .35, .45, .95]], [9, [.55, .50, .10, .80, .45, .50, .95]], [11, [.35, .50, .05, .45, .15, .30, .55]]]
      ]
    },
    {
      name: "Cascade collapse",
      text: "A burst of traffic overwhelms the workers. Each part then pushes its trouble onto the next until nothing is healthy.",
      story: [
        "Quiet start.", "A burst of traffic arrives.", "The queue absorbs it, as designed.",
        "Workers can't keep up.", "Work piles up in the queue.", "Slow workers begin to time out.",
        "Retries add to the burst.", "The database takes the retried load.",
        "The database slows, so workers slow further.", "Every part is near its limit.",
        "Nothing is recovering without help.", "Still saturated."
      ],
      parts: [
        [[0, [.30, .60, .05, .10, .05, .20, .20]], [2, [.80, .60, .25, .20, .05, .30, .55]], [5, [.90, .60, .65, .45, .20, .45, .80]], [8, [.95, .60, .90, .65, .40, .60, .95]], [11, [.95, .60, 1.0, .70, .50, .65, 1.0]]],
        [[0, [.30, .55, .05, .15, .05, .20, .30]], [3, [.70, .55, .30, .50, .20, .40, .85]], [6, [.85, .55, .55, .75, .65, .60, .95]], [9, [.90, .55, .70, .85, .85, .75, 1.0]], [11, [.90, .55, .75, .90, .90, .80, 1.0]]],
        [[0, [.25, .50, .02, .15, .03, .25, .25]], [4, [.30, .50, .05, .25, .08, .30, .35]], [7, [.65, .50, .20, .65, .40, .55, .85]], [9, [.85, .50, .35, .85, .70, .75, 1.0]], [11, [.90, .50, .45, .90, .80, .85, 1.0]]]
      ]
    },
    {
      name: "Recovery wave",
      text: "A short burst passes, and the system looks recovered. Then the backed-up work reaches the database and a second wave of pressure follows, this time in the database.",
      story: [
        "Quiet start.", "Traffic begins to climb.", "The workers fall behind.",
        "Work is piling up in the queue.", "More workers are added.", "The queue is as full as it gets. The extra workers are about to pay off.",
        "The drained work lands on the database.", "The queue is nearly clear. Pressure is now in the database.",
        "Traffic eases, but the database is still catching up.", "The database is at its worst.",
        "Calmer, though not back to the start.", "Calmer still."
      ],
      parts: [
        [[0, [.30, .60, .10, .15, .05, .20, .30]], [3, [.80, .60, .75, .65, .35, .30, .85]], [5, [.80, .75, .85, .75, .40, .40, .75]], [7, [.80, .75, .25, .30, .20, .45, .45]], [11, [.15, .75, .00, .12, .03, .40, .10]]],
        [[0, [.25, .50, .08, .15, .05, .20, .25]], [3, [.70, .50, .40, .55, .30, .35, .80]], [6, [.75, .70, .45, .50, .30, .45, .70]], [9, [.40, .70, .15, .25, .10, .40, .35]], [11, [.20, .70, .05, .15, .05, .35, .20]]],
        [[0, [.15, .50, .05, .15, .03, .25, .15]], [4, [.45, .50, .20, .30, .20, .42, .55]], [7, [.82, .50, .30, .75, .80, .80, .95]], [9, [.65, .50, .45, .80, .75, .75, .95]], [11, [.25, .50, .20, .40, .30, .55, .45]]]
      ]
    }
  ];

  var ROW = 7;
  var CX = 190, CY = 150, R = 112;

  // Fill in one row per minute from the keyframes.
  function rows(frames) {
    var out = [];
    for (var m = 0; m < MINUTES; m++) {
      var a = frames[0], b = frames[frames.length - 1];
      for (var k = 0; k < frames.length - 1; k++) {
        if (m >= frames[k][0] && m <= frames[k + 1][0]) { a = frames[k]; b = frames[k + 1]; break; }
      }
      var span = b[0] - a[0], t = span === 0 ? 0 : (m - a[0]) / span, row = [];
      for (var i = 0; i < ROW; i++) row.push(a[1][i] + (b[1][i] - a[1][i]) * t);
      out.push(row);
    }
    return out;
  }
  SCENARIOS.forEach(function (s) { s.rows = s.parts.map(rows); });

  function system(scenario, minute) {
    var out = [];
    for (var i = 0; i < ROW; i++) {
      var pick = i === CAPACITY ? Math.min : Math.max;
      out.push(pick.apply(null, scenario.rows.map(function (r) { return r[minute][i]; })));
    }
    return out;
  }
  function seriesFor(scenario, view) {
    if (view > 0) return scenario.rows[view - 1];
    var out = [];
    for (var m = 0; m < MINUTES; m++) out.push(system(scenario, m));
    return out;
  }

  function point(i, value) {
    var angle = (-90 + 360 / ROW * i) * Math.PI / 180;
    return [CX + R * value * Math.cos(angle), CY + R * value * Math.sin(angle)];
  }
  function points(values) {
    return values.map(function (v, i) {
      var p = point(i, v);
      return p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join(" ");
  }
  // The same violet-to-red stops as the home page radar. The gradients are anchored to the radar's
  // centre and radius, so the outline reddens where a value is pushed out toward the edge.
  // Axis labels warm from grey toward soft red as that axis nears the outer ring, matching the outline.
  function warm(v) {
    var t = Math.max(0, Math.min(1, (v - 0.7) / 0.25)), from = [171, 166, 186], to = [255, 143, 163];
    return "rgb(" + from.map(function (c, k) { return Math.round(c + (to[k] - c) * t); }).join(",") + ")";
  }
  var radarCount = 0;
  function gradients(id) {
    var at = ' gradientUnits="userSpaceOnUse" cx="' + CX + '" cy="' + CY + '" r="' + R + '">';
    return "<defs>" +
      '<radialGradient id="' + id + '-line"' + at +
        '<stop stop-color="#e0bcff"/><stop offset=".5" stop-color="#9972f4"/><stop offset=".74" stop-color="#b179e6"/>' +
        '<stop offset=".88" stop-color="#ff86a0"/><stop offset="1" stop-color="#ff5a6e"/></radialGradient>' +
      '<radialGradient id="' + id + '-glass"' + at +
        '<stop stop-color="#af7cf7" stop-opacity=".5"/><stop offset=".55" stop-color="#7030ff" stop-opacity=".26"/>' +
        '<stop offset=".8" stop-color="#c0407f" stop-opacity=".36"/><stop offset="1" stop-color="#ff5a6e" stop-opacity=".6"/></radialGradient>' +
      "</defs>";
  }
  function radar(title, start, now, minute) {
    var id = "demo-radar-" + (radarCount++);
    var svg = '<svg viewBox="0 0 380 290" font-size="15" role="img" aria-label="' + title +
      ": pressure shape at moment " + minute + '">' + gradients(id);
    [1 / 3, 2 / 3, 1].forEach(function (ring) {
      svg += '<polygon points="' + points(AXES.map(function () { return ring; })) + '" fill="none" stroke="#2c2739"/>';
    });
    AXES.forEach(function (axis, i) {
      var end = point(i, 1), text = point(i, 1.17);
      var anchor = i === 0 ? "middle" : (i < 4 ? "start" : "end");
      svg += '<line x1="' + CX + '" y1="' + CY + '" x2="' + end[0] + '" y2="' + end[1] + '" stroke="#2c2739"/>';
      svg += '<text x="' + text[0] + '" y="' + (text[1] + 5) + '" text-anchor="' + anchor + '" fill="' + warm(now[i]) + '">' + axis[0] + "</text>";
    });
    svg += '<polygon points="' + points(start) + '" fill="none" stroke="#8d88a0" stroke-width="2" stroke-dasharray="6 5"/>';
    svg += '<polygon points="' + points(now) + '" fill="url(#' + id + '-glass)" stroke="url(#' + id + '-line)" stroke-width="2" stroke-linejoin="round"/>';
    return svg + "</svg>";
  }

  var $ = function (sel) { return app.querySelector(sel); };
  var scenarioBox = $(".scenarios"), viewBox = $(".views"), smallBox = $(".small");
  var slider = $(".timebar input"), playBtn = $(".play"), clock = $(".clock");
  var state = { scenario: 0, view: 0, timer: null, breakpoints: [], seq: 0 };

  function button(label, pressed, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click", onClick);
    return b;
  }
  function viewNames() { return ["The whole architecture"].concat(PARTS); }

  function buildControls() {
    scenarioBox.innerHTML = "";
    SCENARIOS.forEach(function (s, i) {
      scenarioBox.appendChild(button(s.name, i === state.scenario, function () {
        state.scenario = i; stop(); slider.value = 0; scanAll(); renderEvents(); renderMarks(); buildControls(); show();
      }));
    });
    viewBox.innerHTML = "";
    viewNames().forEach(function (name, i) {
      viewBox.appendChild(button(name, i === state.view, function () { state.view = i; buildControls(); show(); }));
    });
  }

  function readout(values, title) {
    var html = '<li class="title">' + title + "</li>";
    AXES.forEach(function (axis, i) {
      var pct = Math.round(values[i] * 100);
      html += '<li><span class="name">' + axis[0] + '</span><span class="track"><span class="fill" style="width:' + pct + '%;--v:' + Math.max(pct, 1) +
        '"></span></span><span class="num">' + pct + '</span><p class="gloss">' + axis[1] + "</p></li>";
    });
    return html;
  }

  function show() {
    var scenario = SCENARIOS[state.scenario], minute = Number(slider.value);
    $(".scenario-text").textContent = scenario.text;
    clock.textContent = "Moment " + minute + " of " + (MINUTES - 1);
    $(".story").textContent = scenario.story[minute];

    var series = seriesFor(scenario, state.view), title = viewNames()[state.view];
    $(".big").innerHTML = radar(title, series[0], series[minute], minute);
    $(".readout").innerHTML = readout(series[minute], title + " at moment " + minute);
    ribbons(series);
    placeCursor(minute);

    smallBox.innerHTML = "";
    PARTS.forEach(function (part, i) {
      var rowsForPart = scenario.rows[i];
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-pressed", String(state.view === i + 1));
      b.innerHTML = "<span>" + part + "</span>" + radar(part, rowsForPart[0], rowsForPart[minute], minute);
      b.addEventListener("click", function () { state.view = i + 1; buildControls(); show(); });
      smallBox.appendChild(b);
    });
    updateLive(minute);
  }

  // ---- Pressure over time: one ribbon per measure, drawn from the same invented rows ----
  // Lanes are ordered so that measures that act on each other sit side by side. The couplings are the ones
  // the whitepaper names: backlog affects latency; retries affect demand and cost; saturation changes capacity.
  var LANES = [6, 1, 2, 3, 0, 4, 5];
  var BLEED = { 2: [3], 4: [0, 5], 6: [1] };
  var RW = 1200, RH = 56, RMAX = 34;
  var HEAT = [[0, [63, 92, 255]], [.3, [142, 114, 255]], [.55, [209, 83, 232]], [.78, [255, 122, 89]], [1, [255, 69, 96]]];
  var COOL = [[0, [27, 111, 134]], [1, [79, 227, 208]]];
  function ramp(stops, v) {
    v = Math.max(0, Math.min(1, v));
    for (var k = 0; k < stops.length - 1; k++) {
      if (v <= stops[k + 1][0]) {
        var t = (v - stops[k][0]) / (stops[k + 1][0] - stops[k][0]), a = stops[k][1], b = stops[k + 1][1];
        return "rgb(" + a.map(function (c, j) { return Math.round(c + (b[j] - c) * t); }).join(",") + ")";
      }
    }
    return "rgb(" + stops[stops.length - 1][1].join(",") + ")";
  }
  // A smooth line through the points (Catmull-Rom turned into cubic curves).
  function curve(pts, first) {
    var d = first ? "M" : "L";
    d += pts[0][0].toFixed(1) + "," + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + "," + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + "," + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " +
        p2[0].toFixed(1) + "," + p2[1].toFixed(1);
    }
    return d;
  }
  var rmap = $(".rmap"), rsvg = rmap.querySelector("svg"), rcursor = $(".rcursor"), rtag = $(".rtag");
  var rlabels = $(".rlabels"), rticks = $(".rticks");
  LANES.forEach(function (i) {
    var axis = AXES[i];
    var li = document.createElement("li");
    li.textContent = axis[0];
    if (i === CAPACITY) { li.className = "cap"; li.title = axis[1]; }
    rlabels.appendChild(li);
  });
  for (var tk = 0; tk < MINUTES; tk++) {
    var tick = document.createElement("span");
    tick.textContent = tk;
    rticks.appendChild(tick);
  }
  // Each measure is a bundle of fine strands. The bundle opens up and warms as the value rises,
  // and the strands weave more as the pressure grows. The values come from the same invented rows.
  var STRANDS = 24, SAMPLES = 150, SPILL = 9;
  function between(series, i, x) {
    var f = x * (MINUTES - 1), a = Math.floor(f), b = Math.min(MINUTES - 1, a + 1), t = f - a;
    t = (1 - Math.cos(t * Math.PI)) / 2;
    return series[a][i] + (series[b][i] - series[a][i]) * t;
  }
  var ribKey = "";
  function strand(series, i, row, f, k, target) {
    var cy = RH * row + RH / 2, pts = [];
    var ty = target === undefined ? cy : RH * LANES.indexOf(target) + RH / 2;
    for (var n = 0; n <= SAMPLES; n++) {
      var x = n / SAMPLES, v = between(series, i, x);
      var spread = f * (2 + (RMAX - 2) * v);
      var weave = v * 11 * Math.sin(x * Math.PI * 2 * (1.3 + (k % 6) * .3) + k * .9 + i * 1.3);
      // A coupled ribbon drifts toward the lane it affects, more as its own pressure rises.
      var drift = target === undefined ? 0 : (ty - cy) * Math.pow(v, 1.8) * 0.8;
      pts.push([x * RW, cy + spread * (target === undefined ? 1 : .55) + weave + drift]);
    }
    return '<path d="M' + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join("L") + '"/>';
  }
  function ribbons(series) {
    var key = state.scenario + "-" + state.view;
    if (key === ribKey) return;
    ribKey = key;
    var defs = "", strands = "", glow = "";
    LANES.forEach(function (i, row) {
      var stops = "", paths = "", bleeds = "";
      series.forEach(function (r, m) {
        stops += '<stop offset="' + (m / (MINUTES - 1)).toFixed(3) + '" stop-color="' + ramp(i === CAPACITY ? COOL : HEAT, r[i]) + '"/>';
      });
      defs += '<linearGradient id="rg' + i + '" gradientUnits="userSpaceOnUse" x1="0" x2="' + RW + '" y1="0" y2="0">' + stops + "</linearGradient>";
      for (var k = 0; k < STRANDS; k++) paths += strand(series, i, row, k / (STRANDS - 1) * 2 - 1, k);
      (BLEED[i] || []).forEach(function (target) {
        for (var q = 0; q < SPILL; q++) bleeds += strand(series, i, row, q / (SPILL - 1) * 2 - 1, q + 3, target);
      });
      strands += '<g stroke="url(#rg' + i + ')">' + paths + bleeds + "</g>";
      glow += '<g stroke="url(#rg' + i + ')">' + paths + bleeds + "</g>";
    });
    rsvg.innerHTML = "<defs>" + defs + '<filter id="rblur" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="10 6"/></filter></defs>' +
      '<g class="glow" fill="none" stroke-width="5" filter="url(#rblur)">' + glow + "</g>" +
      '<g class="strands" fill="none" stroke-width="1.2" stroke-opacity=".85" stroke-linejoin="round">' + strands + "</g>";
    var all = rsvg.querySelectorAll("path");
    for (var z = 0; z < all.length; z++) all[z].setAttribute("vector-effect", "non-scaling-stroke");
  }
  function placeCursor(minute) {
    rcursor.style.left = (100 * minute / (MINUTES - 1)) + "%";
    rtag.textContent = "Moment " + minute;
  }
  function fromPointer(e) {
    var box = rmap.getBoundingClientRect(), f = (e.clientX - box.left) / box.width;
    var m = Math.round(Math.max(0, Math.min(1, f)) * (MINUTES - 1));
    if (m !== Number(slider.value)) { stop(); slider.value = m; show(); }
  }
  rmap.addEventListener("pointerdown", function (e) {
    rmap.setPointerCapture(e.pointerId);
    fromPointer(e);
    rmap.addEventListener("pointermove", fromPointer);
  });
  function release(e) { rmap.removeEventListener("pointermove", fromPointer); }
  rmap.addEventListener("pointerup", release);
  rmap.addEventListener("pointercancel", release);

  function stop() {
    clearInterval(state.timer);
    state.timer = null;
    delete playBtn.dataset.playing;
    playBtn.textContent = "Play";
  }
  function step(delta) {
    var next = Math.min(MINUTES - 1, Math.max(0, Number(slider.value) + delta));
    slider.value = next;
    show();
    return next;
  }

  playBtn.addEventListener("click", function () {
    if (state.timer) { stop(); return; }
    if (Number(slider.value) === MINUTES - 1) { slider.value = 0; show(); }
    playBtn.dataset.playing = "";
    playBtn.textContent = "Pause";
    state.timer = setInterval(function () {
      var next = step(1);
      if (next === MINUTES - 1 || firedAt(next).length) stop();
    }, 1100);
  });
  $(".step-forward").addEventListener("click", function () { stop(); step(1); });
  $(".step-back").addEventListener("click", function () { stop(); step(-1); });
  slider.addEventListener("input", function () { stop(); show(); });
  slider.max = MINUTES - 1;

  // ---- Reading values: scope 0 is the whole architecture, 1..3 are the parts ----
  function valueAt(scenario, scope, axis, minute) {
    if (scope > 0) return scenario.rows[scope - 1][minute][axis];
    if (axis === CAPACITY) return Math.min.apply(null, scenario.rows.map(function (r) { return r[minute][axis]; }));
    return Math.max.apply(null, scenario.rows.map(function (r) { return r[minute][axis]; }));
  }
  // "Highest axis": the stand-in for an overall pressure score.
  // Capacity is what a part can absorb, not strain, so it is left out of "highest axis".
  function strainAxes() {
    var list = [];
    for (var i = 0; i < ROW; i++) if (i !== CAPACITY) list.push(i);
    return list;
  }
  function highest(scenario, scope, minute) {
    return Math.max.apply(null, strainAxes().map(function (i) { return valueAt(scenario, scope, i, minute); }));
  }
  function leadAxis(scenario, scope, minute) {
    return strainAxes().reduce(function (lead, i) {
      return valueAt(scenario, scope, i, minute) > valueAt(scenario, scope, lead, minute) ? i : lead;
    });
  }
  // Compare in whole percent, the way the page shows values.
  function percent(v) { return Math.round(v * 100); }
  function series(fn) {
    var out = [];
    for (var m = 0; m < MINUTES; m++) out.push(fn(m));
    return out;
  }
  function firstAtLeast(values, level) {
    for (var m = 0; m < values.length; m++) if (percent(values[m]) >= percent(level)) return m;
    return -1;
  }

  // ---- Where pressure starts ----
  function recoveryMinute(peaks) {
    var top = 0;
    for (var m = 1; m < peaks.length; m++) if (peaks[m] > peaks[top]) top = m;
    if (top > MINUTES - 3 || peaks[top] <= 0.45) return -1;
    for (var t = top + 2; t < peaks.length; t++) {
      if (peaks[t] < peaks[top] - 0.12 && peaks[t] < peaks[t - 1]) return t;
    }
    return -1;
  }
  function incidents(scenario) {
    var top = series(function (m) { return highest(scenario, 0, m); });
    function axis(i) { return series(function (m) { return valueAt(scenario, 0, i, m); }); }
    return [
      ["Pressure onset", "The highest axis reaches 40%", firstAtLeast(top, 0.40)],
      ["Backlog building", "Waiting work reaches 45%", firstAtLeast(axis(2), 0.45)],
      ["Amplification began", "Retries reach 30%", firstAtLeast(axis(4), 0.30)],
      ["Latency breach", "Latency reaches 70%", firstAtLeast(axis(3), 0.70)],
      ["Saturation emerged", "Saturation reaches 75%", firstAtLeast(axis(6), 0.75)],
      ["Critical pressure", "The highest axis reaches 80%", firstAtLeast(top, 0.80)],
      ["Recovery began", "Pressure has fallen well below its peak and is still falling", recoveryMinute(top)]
    ].sort(function (a, b) {
      if ((a[2] < 0) !== (b[2] < 0)) return a[2] < 0 ? 1 : -1;
      return a[2] - b[2];
    });
  }
  function spread(scenario) {
    return PARTS.map(function (part, i) {
      var minute = firstAtLeast(series(function (m) { return highest(scenario, i + 1, m); }), 0.40);
      return [part, minute, minute < 0 ? -1 : leadAxis(scenario, i + 1, minute)];
    }).sort(function (a, b) {
      if ((a[1] < 0) !== (b[1] < 0)) return a[1] < 0 ? 1 : -1;
      return a[1] - b[1];
    });
  }
  function jumpTo(minute) { stop(); slider.value = minute; show(); }

  function renderEvents() {
    var scenario = SCENARIOS[state.scenario], html = "";
    incidents(scenario).forEach(function (e) {
      html += e[2] < 0
        ? '<li class="none"><span>' + e[0] + '</span><em>not reached</em><p>' + e[1] + "</p></li>"
        : '<li><button type="button" data-minute="' + e[2] + '"><span>' + e[0] + "</span><em>moment " + e[2] + "</em></button><p>" + e[1] + "</p></li>";
    });
    $(".events").innerHTML = html;
    html = "";
    spread(scenario).forEach(function (p) {
      html += p[1] < 0
        ? '<li class="none"><span>' + p[0] + "</span><em>not reached</em></li>"
        : '<li><button type="button" data-minute="' + p[1] + '"><span>' + p[0] + "</span><em>moment " + p[1] +
          " &middot; " + AXES[p[2]][0] + " leads</em></button></li>";
    });
    $(".spread").innerHTML = html;
  }

  // ---- Breakpoints ----
  var SCOPES = ["Whole architecture"].concat(PARTS);
  var OPS = ["\u2265", "\u2264", ">", "<"];
  function holds(op, v, level) {
    v = percent(v); level = percent(level);
    return op === "\u2265" ? v >= level : op === "\u2264" ? v <= level : op === ">" ? v > level : v < level;
  }
  function scan(bp) {
    var scenario = SCENARIOS[state.scenario], fires = [], prev = false;
    for (var m = 0; m < MINUTES; m++) {
      var now = holds(bp.op, valueAt(scenario, bp.scope, bp.axis, m), bp.level);
      if (bp.trigger === "level" ? now : now && !prev) fires.push(m);
      prev = now;
    }
    bp.fires = fires;
  }
  function scanAll() { state.breakpoints.forEach(function (bp) { if (bp.enabled) scan(bp); else bp.fires = []; }); }
  function firedAt(minute) {
    return state.breakpoints.filter(function (bp) { return bp.enabled && bp.fires.indexOf(minute) !== -1; });
  }
  function describe(bp) {
    return SCOPES[bp.scope] + " \u00b7 " + AXES[bp.axis][0] + " " + bp.op + " " + Math.round(bp.level * 100) + "%";
  }
  function options(list, selected) {
    return list.map(function (label, i) {
      return '<option value="' + i + '"' + (i === selected ? " selected" : "") + ">" + label + "</option>";
    }).join("");
  }
  function renderBreakpoints() {
    var html = "";
    state.breakpoints.forEach(function (bp) {
      html += '<li data-id="' + bp.id + '"><label class="on"><input type="checkbox" data-f="enabled"' + (bp.enabled ? " checked" : "") +
        '><span>On</span></label>' +
        '<select data-f="scope" aria-label="Part">' + options(SCOPES, bp.scope) + "</select>" +
        '<select data-f="axis" aria-label="Axis">' + options(AXES.map(function (a) { return a[0]; }), bp.axis) + "</select>" +
        '<select data-f="op" aria-label="Condition">' + OPS.map(function (o) { return '<option' + (o === bp.op ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select>" +
        '<input type="number" data-f="level" min="0" max="100" step="5" value="' + Math.round(bp.level * 100) + '" aria-label="Level in percent"><span>%</span>' +
        '<select data-f="trigger" aria-label="When">' +
        '<option value="cross"' + (bp.trigger === "cross" ? " selected" : "") + '>the first time</option>' +
        '<option value="level"' + (bp.trigger === "level" ? " selected" : "") + '>every moment</option></select>' +
        '<span class="now"></span><button type="button" data-act="remove">Remove</button></li>';
    });
    $(".bps").innerHTML = html || '<li class="none">No breakpoints yet.</li>';
    renderMarks();
    updateLive(Number(slider.value));
  }
  function renderMarks() {
    var seen = {}, html = "";
    state.breakpoints.forEach(function (bp) {
      if (bp.enabled) bp.fires.forEach(function (m) { seen[m] = true; });
    });
    Object.keys(seen).forEach(function (m) {
      html += '<span style="left:calc(8px + (100% - 16px) * ' + (m / (MINUTES - 1)).toFixed(4) + ')"></span>';
    });
    $(".marks").innerHTML = html;
  }
  function updateLive(minute) {
    var scenario = SCENARIOS[state.scenario];
    var rows = app.querySelectorAll(".bps li[data-id]");
    state.breakpoints.forEach(function (bp, i) {
      var now = valueAt(scenario, bp.scope, bp.axis, minute);
      rows[i].querySelector(".now").textContent = "now " + Math.round(now * 100) + "%";
      rows[i].classList.toggle("met", bp.enabled && holds(bp.op, now, bp.level));
    });
    var fired = firedAt(minute), banner = $(".bp-banner");
    banner.hidden = fired.length === 0;
    banner.textContent = fired.length ? "Breakpoint at moment " + minute + ": " + fired.map(function (bp) {
      return describe(bp) + " (now " + Math.round(valueAt(scenario, bp.scope, bp.axis, minute) * 100) + "%)";
    }).join("; ") : "";
  }
  function addBreakpoint() {
    state.breakpoints.push({ id: ++state.seq, enabled: true, scope: 0, axis: 3, op: "\u2265", level: 0.70, trigger: "cross", fires: [] });
    scanAll();
    renderBreakpoints();
  }
  function editBreakpoint(id, field, control) {
    var bp = state.breakpoints.filter(function (b) { return b.id === id; })[0];
    if (!bp) return;
    if (field === "enabled") bp.enabled = control.checked;
    else if (field === "op" || field === "trigger") bp[field] = control.value;
    else if (field === "level") bp.level = Math.min(100, Math.max(0, Number(control.value) || 0)) / 100;
    else bp[field] = Number(control.value);
    scanAll();
    renderMarks();
    updateLive(Number(slider.value));
  }
  var bpList = $(".bps");
  bpList.addEventListener("change", function (event) {
    var row = event.target.closest("li[data-id]");
    if (row && event.target.dataset.f) editBreakpoint(Number(row.dataset.id), event.target.dataset.f, event.target);
  });
  bpList.addEventListener("click", function (event) {
    if (event.target.dataset.act !== "remove") return;
    var id = Number(event.target.closest("li").dataset.id);
    state.breakpoints = state.breakpoints.filter(function (b) { return b.id !== id; });
    renderBreakpoints();
  });
  $(".bp-add").addEventListener("click", addBreakpoint);
  app.addEventListener("click", function (event) {
    var jump = event.target.closest("[data-minute]");
    if (jump) jumpTo(Number(jump.dataset.minute));
  });

  renderBreakpoints();
  renderEvents();
  buildControls();
  show();
  app.hidden = false;
})();
