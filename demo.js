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
  var PARTS = ["Event Hub", "Functions", "Cosmos DB"];
  var MINUTES = 12;

  // Keyframes: [minute, [demand, capacity, backlog, latency, retries, cost, saturation]]
  var SCENARIOS = [
    {
      name: "Retry storm",
      text: "Cosmos DB slows down for a moment. Functions retry, the retries add load, and the slowdown feeds itself.",
      story: [
        "Quiet start.", "Traffic is steady.", "Traffic is steady.",
        "Cosmos DB starts to answer more slowly.", "Some calls time out and are tried again.",
        "The retries add to the load on Cosmos DB.", "Functions spend more time waiting than working.",
        "Retries now outnumber new work.", "Event Hub starts to fill up behind Functions.",
        "Cosmos DB is saturated. Every call is slow.", "The original slowdown has passed, but the retries remain.",
        "Pressure slowly drains once retries stop."
      ],
      parts: [
        [[0, [.30, .60, .05, .10, .05, .20, .20]], [4, [.35, .60, .15, .20, .10, .25, .30]], [7, [.60, .60, .45, .40, .40, .40, .55]], [9, [.70, .60, .70, .55, .60, .50, .70]], [11, [.40, .60, .50, .40, .30, .40, .45]]],
        [[0, [.30, .55, .05, .15, .05, .20, .30]], [4, [.35, .55, .10, .30, .20, .25, .40]], [7, [.65, .55, .30, .60, .70, .50, .80]], [9, [.80, .55, .35, .70, .90, .60, .90]], [11, [.50, .55, .20, .45, .50, .45, .60]]],
        [[0, [.25, .50, .02, .15, .03, .25, .25]], [3, [.30, .50, .05, .40, .10, .30, .45]], [6, [.55, .50, .10, .70, .40, .50, .80]], [9, [.85, .50, .15, .85, .70, .70, .95]], [11, [.50, .50, .10, .55, .35, .55, .65]]]
      ]
    },
    {
      name: "Hot partition",
      text: "Most traffic lands on one slice of Cosmos DB. The database looks fine overall, but that slice is overwhelmed.",
      story: [
        "Quiet start.", "Traffic grows and favors a few popular items.", "One slice of Cosmos DB takes most of the load.",
        "That slice slows down. The rest of the database is idle.", "Functions wait longer for each answer.",
        "More Functions run at once, which makes the hot slice worse.", "Cosmos DB is at its limit on that slice.",
        "Calls are rejected and tried again.", "The strain shows up in Functions as well.",
        "Traffic eases a little.", "The hot slice slowly recovers.", "Back to a calmer shape."
      ],
      parts: [
        [[0, [.35, .60, .03, .10, .03, .20, .20]], [6, [.55, .60, .10, .15, .05, .25, .30]], [9, [.60, .60, .30, .25, .10, .30, .40]], [11, [.40, .60, .15, .15, .05, .25, .25]]],
        [[0, [.35, .55, .03, .15, .03, .20, .25]], [4, [.45, .55, .08, .35, .10, .25, .40]], [7, [.65, .55, .20, .60, .35, .45, .70]], [11, [.45, .55, .10, .35, .15, .30, .40]]],
        [[0, [.30, .50, .02, .15, .03, .25, .25]], [3, [.40, .50, .05, .45, .10, .30, .60]], [6, [.50, .50, .10, .85, .35, .45, .95]], [9, [.55, .50, .10, .80, .45, .50, .95]], [11, [.35, .50, .05, .45, .15, .30, .55]]]
      ]
    },
    {
      name: "Cascade collapse",
      text: "A burst of traffic overwhelms Functions. Each part then pushes its trouble onto the next until nothing is healthy.",
      story: [
        "Quiet start.", "A burst of traffic arrives.", "Event Hub absorbs it, as designed.",
        "Functions can't keep up.", "Work piles up in Event Hub.", "Slow Functions begin to time out.",
        "Retries add to the burst.", "Cosmos DB takes the retried load.",
        "Cosmos DB slows, so Functions slow further.", "Every part is near its limit.",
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
      text: "A short burst passes, and the system looks recovered. Then the backed-up work reaches the database and a second, smaller wave of pressure follows.",
      story: [
        "Quiet start.", "Traffic begins to climb.", "The queue worker falls behind.",
        "Work is piling up in Event Hub.", "More Functions are added.", "Event Hub starts to drain.",
        "The drained work lands on Cosmos DB.", "The queue is nearly clear. Pressure is now in the database.",
        "Traffic eases, but Cosmos DB is still catching up.", "Cosmos DB is recovering.",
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
      out.push(Math.max.apply(null, scenario.rows.map(function (r) { return r[minute][i]; })));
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
  function radar(title, start, now, minute) {
    var svg = '<svg viewBox="0 0 380 290" font-size="15" role="img" aria-label="' + title +
      ": pressure shape at minute " + minute + '">';
    [1 / 3, 2 / 3, 1].forEach(function (ring) {
      svg += '<polygon points="' + points(AXES.map(function () { return ring; })) + '" fill="none" stroke="#2c2739"/>';
    });
    AXES.forEach(function (axis, i) {
      var end = point(i, 1), text = point(i, 1.17);
      var anchor = i === 0 ? "middle" : (i < 4 ? "start" : "end");
      svg += '<line x1="' + CX + '" y1="' + CY + '" x2="' + end[0] + '" y2="' + end[1] + '" stroke="#2c2739"/>';
      svg += '<text x="' + text[0] + '" y="' + (text[1] + 5) + '" text-anchor="' + anchor + '" fill="#aba6ba">' + axis[0] + "</text>";
    });
    svg += '<polygon points="' + points(start) + '" fill="none" stroke="#8d88a0" stroke-width="2" stroke-dasharray="6 5"/>';
    svg += '<polygon points="' + points(now) + '" fill="#a98cff" fill-opacity="0.18" stroke="#a98cff" stroke-width="2"/>';
    return svg + "</svg>";
  }

  var $ = function (sel) { return app.querySelector(sel); };
  var scenarioBox = $(".scenarios"), viewBox = $(".views"), smallBox = $(".small");
  var slider = $("input"), playBtn = $(".play"), clock = $(".clock");
  var state = { scenario: 0, view: 0, timer: null };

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
        state.scenario = i; stop(); slider.value = 0; buildControls(); show();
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
      html += '<li><span class="name">' + axis[0] + '</span><span class="track"><span class="fill" style="width:' + pct +
        '%"></span></span><span class="num">' + pct + '</span><p class="gloss">' + axis[1] + "</p></li>";
    });
    return html;
  }

  function show() {
    var scenario = SCENARIOS[state.scenario], minute = Number(slider.value);
    $(".scenario-text").textContent = scenario.text;
    clock.textContent = "Minute " + minute + " of " + (MINUTES - 1);
    $(".story").textContent = scenario.story[minute];

    var series = seriesFor(scenario, state.view), title = viewNames()[state.view];
    $(".big").innerHTML = radar(title, series[0], series[minute], minute);
    $(".readout").innerHTML = readout(series[minute], title + " at minute " + minute);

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
  }

  function stop() {
    clearInterval(state.timer);
    state.timer = null;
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
    playBtn.textContent = "Pause";
    state.timer = setInterval(function () {
      if (step(1) === MINUTES - 1) stop();
    }, 1100);
  });
  $(".step-forward").addEventListener("click", function () { stop(); step(1); });
  $(".step-back").addEventListener("click", function () { stop(); step(-1); });
  slider.addEventListener("input", function () { stop(); show(); });
  slider.max = MINUTES - 1;

  buildControls();
  show();
  app.hidden = false;
})();
