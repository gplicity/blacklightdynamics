// Time slider for the illustrative pressure shapes. All values are invented.
// Without this script the page keeps the still pictures inside .pressure-player.
(function () {
  var player = document.querySelector(".pressure-player");
  if (!player) return;

  var AXES = ["Demand", "Capacity", "Backlog", "Latency", "Retries", "Cost", "Saturation"];
  // One row per minute, in the order of AXES.
  var PARTS = [
    { title: "Queue worker", rows: [
      [.3,.3,.1,.15,.05,.2,.3], [.55,.3,.25,.25,.1,.2,.55], [.8,.3,.5,.45,.2,.25,.75], [.8,.3,.75,.65,.35,.3,.85],
      [.8,.55,.92,.8,.45,.35,.85], [.8,.78,.7,.65,.35,.5,.65], [.8,.78,.45,.45,.25,.5,.5], [.8,.78,.18,.25,.18,.5,.4],
      [.6,.78,.08,.18,.1,.45,.3], [.35,.78,.03,.15,.05,.4,.2], [.15,.78,0,.12,.03,.4,.1]
    ] },
    { title: "Database", rows: [
      [.15,.5,.05,.15,.03,.25,.15], [.2,.5,.08,.18,.05,.28,.2], [.25,.5,.12,.22,.1,.3,.3], [.25,.5,.18,.25,.15,.35,.35],
      [.45,.5,.2,.3,.2,.42,.55], [.65,.5,.22,.45,.4,.55,.75], [.8,.5,.28,.65,.6,.7,.9], [.82,.5,.3,.75,.8,.8,.95],
      [.65,.5,.45,.8,.75,.75,.95], [.45,.5,.35,.65,.55,.65,.7], [.25,.5,.2,.4,.3,.55,.45]
    ] }
  ];
  var STORY = [
    "Quiet start.",
    "Traffic begins to climb.",
    "The queue worker falls behind.",
    "Work is piling up in the queue.",
    "More workers are added.",
    "The queue starts to drain, and more calls reach the database.",
    "The database is getting busy.",
    "The queue is nearly clear. The pressure is now in the database.",
    "Traffic eases, but the database is still catching up.",
    "The database is recovering.",
    "Calmer, though not back to where it started."
  ];
  var CX = 190, CY = 150, R = 112;

  function point(i, value) {
    var angle = (-90 + 360 / AXES.length * i) * Math.PI / 180;
    return [CX + R * value * Math.cos(angle), CY + R * value * Math.sin(angle)];
  }

  function points(values) {
    return values.map(function (v, i) {
      var p = point(i, v);
      return p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join(" ");
  }

  function draw(part, minute) {
    var svg = '<svg viewBox="0 0 380 290" font-size="15" role="img" aria-label="' +
      part.title + ": pressure shape at minute " + minute + '">';
    [1 / 3, 2 / 3, 1].forEach(function (ring) {
      svg += '<polygon points="' + points(AXES.map(function () { return ring; })) + '" fill="none" stroke="#2c2739"/>';
    });
    AXES.forEach(function (label, i) {
      var end = point(i, 1), text = point(i, 1.17);
      var anchor = i === 0 ? "middle" : (i < 4 ? "start" : "end");
      svg += '<line x1="' + CX + '" y1="' + CY + '" x2="' + end[0] + '" y2="' + end[1] + '" stroke="#2c2739"/>';
      svg += '<text x="' + text[0] + '" y="' + (text[1] + 5) + '" text-anchor="' + anchor + '" fill="#aba6ba">' + label + "</text>";
    });
    svg += '<polygon points="' + points(part.rows[0]) + '" fill="none" stroke="#8d88a0" stroke-width="2" stroke-dasharray="6 5"/>';
    svg += '<polygon points="' + points(part.rows[minute]) + '" fill="#a98cff" fill-opacity="0.18" stroke="#a98cff" stroke-width="2"/>';
    return svg + "</svg>";
  }

  player.innerHTML =
    '<p class="clock"></p>' +
    '<div class="timebar"><button type="button">Play</button>' +
    '<input type="range" min="0" max="' + (STORY.length - 1) + '" step="1" value="0" aria-label="Minute"></div>' +
    '<p class="story" aria-live="polite"></p>' +
    '<p class="key"><span class="before"></span>At the start <span class="after"></span>At this minute</p>' +
    '<div class="radars">' + PARTS.map(function (part) {
      return "<figure><figcaption>" + part.title + '</figcaption><div class="shape"></div></figure>';
    }).join("") + "</div>";

  var time = player.querySelector("input");
  var play = player.querySelector("button");
  var shapes = player.querySelectorAll(".shape");
  var timer = null;

  function show() {
    var minute = Number(time.value);
    player.querySelector(".clock").textContent = "Minute " + minute;
    player.querySelector(".story").textContent = STORY[minute];
    PARTS.forEach(function (part, i) { shapes[i].innerHTML = draw(part, minute); });
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "Play";
  }

  play.addEventListener("click", function () {
    if (timer) { stop(); return; }
    if (time.value === time.max) time.value = 0;
    show();
    play.textContent = "Pause";
    timer = setInterval(function () {
      time.value = Number(time.value) + 1;
      show();
      if (time.value === time.max) stop();
    }, 1100);
  });
  time.addEventListener("input", function () { stop(); show(); });

  show();
})();
