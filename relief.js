/* Animated heatmap for the "Why Cascade" statement: rows are components, columns are time,
   tint is pressure (same palette as the pressure radar). A cursor sweeps left to right.
   Adding workers relieves the queue but moves load onto the database. Illustration only.
   It sweeps on its own until the visitor uses the "Failure has a shape" player above; after that it
   follows the player's moment (0 to 10), and Play runs it at the player's pace (1.2s a moment). */
(function () {
  var grid = document.querySelector('.relief-grid');
  if (!grid) return;
  var COLS = 24, ADD = 8, STEP = 380, HOLD = 3600, PAUSE = 800;
  function ramp(t, from, len) { var k = Math.min(1, Math.max(0, (t - from) / len)); return k * k * (3 - 2 * k); }
  var rows = [
    { name: 'Gateway',  f: function (t) { return 0.14 + 0.04 * ramp(t, ADD, 8); } },
    { name: 'API',      f: function (t) { return 0.2 + 0.2 * ramp(t, ADD, 10); } },
    { name: 'Workers',  f: function (t) { return 0.22 + 0.5 * ramp(t, 2, 4) - 0.47 * ramp(t, ADD, 5); } },
    { name: 'Queue',    f: function (t) { return t < ADD ? 0.18 + 0.77 * ramp(t, 1, 7) : 0.95 - 0.8 * ramp(t, ADD, 7); } },
    { name: 'Database', f: function (t) { return t <= ADD + 7 ? 0.15 + 0.83 * ramp(t, ADD + 1, 6) : 0.98 - 0.58 * ramp(t, ADD + 7, 8); } },
    { name: 'Storage',  f: function (t) { return 0.1 + 0.45 * ramp(t, ADD + 4, 9); } },
    { name: 'Reports',  f: function (t) { return 0.1 + 0.35 * ramp(t, ADD + 6, 9); } }
  ];
  var says = [[0, 'Normal load'], [2, 'The queue is backing up'], [ADD, 'Workers are added'], [ADD + 3, 'The queue drains'], [ADD + 8, 'Relief became load on the database']];
  var STOPS = [[0, [29, 28, 39]], [.4, [142, 114, 255]], [.72, [233, 163, 186]], [1, [249, 149, 170]]];
  function color(v) {
    for (var i = 1; i < STOPS.length; i++) {
      if (v <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i], k = (v - a[0]) / (b[0] - a[0]);
        return 'rgb(' + [0, 1, 2].map(function (n) { return Math.round(a[1][n] + (b[1][n] - a[1][n]) * k); }).join(',') + ')';
      }
    }
    return 'rgb(' + STOPS[STOPS.length - 1][1].join(',') + ')';
  }
  var cells = rows.map(function (r) {
    var label = document.createElement('div'); label.className = 'relief-label'; label.textContent = r.name;
    var row = document.createElement('div'); row.className = 'relief-row';
    var list = [];
    for (var i = 0; i < COLS; i++) { var c = document.createElement('div'); c.className = 'relief-cell'; row.appendChild(c); list.push(c); }
    grid.appendChild(label); grid.appendChild(row);
    return list;
  });
  var ev = document.createElement('div'); ev.className = 'relief-event';
  var tag = document.createElement('span'); tag.textContent = '▲ workers added';
  tag.style.setProperty('--at', ((ADD + 0.5) / COLS * 100).toFixed(2) + '%');
  ev.appendChild(tag); grid.appendChild(document.createElement('div')); grid.appendChild(ev);
  var status = document.createElement('p'); status.className = 'relief-status'; status.setAttribute('aria-hidden', 'true');
  var fig = grid.parentNode; fig.insertBefore(status, fig.querySelector('figcaption'));

  function paint(upTo) {
    rows.forEach(function (r, i) {
      cells[i].forEach(function (c, t) {
        c.style.backgroundColor = t <= upTo ? color(r.f(t)) : '';
        c.classList.toggle('now', t === upTo && upTo < COLS - 1);
      });
    });
    tag.classList.toggle('on', upTo >= ADD);
    var say = says[0][1];
    says.forEach(function (s) { if (upTo >= s[0]) say = s[1]; });
    status.textContent = say;
  }
  var t = -1, timer = null, driven = false, playTimer = null, MOMENTS = 10, MOMENT_MS = 1200;
  function tick() {
    t++;
    if (t >= COLS) { t = -1; paint(-1); timer = setTimeout(tick, PAUSE); return; }
    paint(t);
    timer = setTimeout(tick, t === COLS - 1 ? HOLD : STEP);
  }
  function run() { if (!timer && !driven) tick(); }
  function stop() { clearTimeout(timer); timer = null; t = -1; paint(-1); }

  // Following the player: moment 0..10 maps to column 0..20, and the last moment to the final column.
  function column(m) { return m >= MOMENTS ? COLS - 1 : m * 2; }
  function follow(m) { paint(column(m)); }
  function halt() { clearInterval(playTimer); playTimer = null; }
  function sync() {
    var hash = location.hash, m = /^#m(\d+)$/.exec(hash);
    if (!m && hash !== '#play') return;
    driven = true; clearTimeout(timer); timer = null; halt();
    if (m) { follow(Math.min(MOMENTS, Number(m[1]))); return; }
    var at = 0; follow(0);
    playTimer = setInterval(function () { at++; follow(at); if (at >= MOMENTS) halt(); }, MOMENT_MS);
  }
  window.addEventListener('hashchange', sync);

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (/^#(m\d+|play)$/.test(location.hash)) { sync(); return; }
  if (still) { paint(COLS - 1); return; }
  paint(-1);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { if (driven) return; e[0].isIntersecting ? run() : stop(); }, { threshold: 0.3 }).observe(grid);
  } else { run(); }
})();

// The player's buttons are in-page links. Swap the history entry instead of adding one,
// so the browser's Back button leaves the page. replace() still updates :target.
document.addEventListener('click', function (e) {
  var link = e.target.closest('.pressure-player a[href^="#"]');
  if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  location.replace(link.getAttribute('href'));
});
