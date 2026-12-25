// Info bubbles: a small "i" on each icon opens a short plain-language explanation.
// The wording lives in bubbles.json, one entry per icon label. Edit it there, not here.
// Progressive enhancement: without JavaScript, or if bubbles.json cannot load, the icons stay plain.
(() => {
  let TEXT = {};

  const MARGIN = 12;
  let current = null;
  let serial = 0;

  function close() {
    if (!current) return;
    current.button.setAttribute("aria-expanded", "false");
    current.bubble.hidden = true;
    current.host.classList.remove("bubble-open");
    current = null;
  }

  function place(entry) {
    const { host, button, bubble, below } = entry;
    bubble.style.left = "";
    const hostBox = host.getBoundingClientRect();
    const reach = below ? host.offsetHeight : button.offsetTop + button.offsetHeight;
    bubble.style.top = reach + 14 + "px";
    const box = bubble.getBoundingClientRect();
    const maxRight = document.documentElement.clientWidth - MARGIN;
    let shift = 0;
    if (box.right > maxRight) shift = maxRight - box.right;
    if (box.left + shift < MARGIN) shift = MARGIN - box.left;
    bubble.style.left = (box.left - hostBox.left + shift) + "px";
    const anchor = button.getBoundingClientRect();
    const arrow = anchor.left + Math.min(anchor.width, 44) / 2 - (box.left + shift) - 6;
    bubble.style.setProperty("--arrow", Math.max(14, Math.min(arrow, box.width - 26)) + "px");
  }

  function open(entry) {
    close();
    entry.bubble.hidden = false;
    entry.button.setAttribute("aria-expanded", "true");
    entry.host.classList.add("bubble-open");
    current = entry;
    place(entry);
  }

  function toggle(entry) {
    if (current === entry) close(); else open(entry);
  }

  function badge() {
    const mark = document.createElement("span");
    mark.className = "bubble-i";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "i";
    return mark;
  }

  function makeBubble(label, id) {
    const [foot, body] = TEXT[label];
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.id = id;
    bubble.hidden = true;
    bubble.setAttribute("role", "note");
    const text = document.createElement("p");
    text.textContent = body;
    const note = document.createElement("p");
    note.className = "bubble-foot";
    note.textContent = foot;
    bubble.append(text, note);
    return bubble;
  }

  function wire(host, button, label, below) {
    const id = "bubble-" + (++serial);
    const bubble = makeBubble(label, id);
    host.append(bubble);
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", id);
    const entry = { host, button, bubble, below };
    button.addEventListener("click", event => { event.stopPropagation(); toggle(entry); });
    return entry;
  }

  // Cards and contact topics: the icon becomes the button.
  function wireIcon(host, label) {
    const icon = host.querySelector(".icon");
    if (!icon || !TEXT[label]) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = icon.className + " bubble-trigger";
    button.setAttribute("aria-label", "More about: " + label);
    button.append(...icon.childNodes, badge());
    icon.replaceWith(button);
    wire(host, button, label, false);
  }

  // Home page legend: the whole row opens the bubble; the icon and label are the button.
  function wireRow(row) {
    const term = row.querySelector("dt");
    const svg = term && term.querySelector("svg");
    if (!svg) return;
    const label = term.textContent.trim();
    if (!TEXT[label]) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bubble-trigger bubble-term";
    button.setAttribute("aria-label", "More about " + label);
    const frame = document.createElement("span");
    frame.className = "bubble-frame";
    frame.append(svg, badge());
    button.append(frame, label);
    term.replaceChildren(button);
    row.classList.add("bubble-row");
    const entry = wire(row, button, label, true);
    row.addEventListener("click", () => toggle(entry));
  }

  function wireAll() {
    document.querySelectorAll(".principles:not([data-no-info]) article").forEach(card => {
      const heading = card.querySelector("h3");
      if (heading) wireIcon(card, heading.textContent.trim());
    });
    document.querySelectorAll(".contact-topics li").forEach(item => wireIcon(item, item.textContent.trim()));
    document.querySelectorAll(".chart-key:not([data-no-info]) dl > div").forEach(wireRow);
  }

  document.addEventListener("click", event => {
    if (current && !current.bubble.contains(event.target)) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && current) {
      const button = current.button;
      close();
      button.focus();
    }
  });
  window.addEventListener("resize", () => { if (current) place(current); });

  fetch("bubbles.json")
    .then(response => response.ok ? response.json() : Promise.reject(new Error(response.status)))
    .then(data => {
      for (const entry of data.bubbles) TEXT[entry.label] = [data.footers[entry.footer], entry.text];
      wireAll();
    })
    .catch(() => {});
})();
