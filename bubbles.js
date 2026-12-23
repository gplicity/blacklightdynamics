// Info bubbles: a small "i" on each icon opens a short plain-language explanation.
// Progressive enhancement: without JavaScript the icons stay as plain decoration.
(() => {
  const NOTE = "Early engine, not yet checked against a real system.";
  const SHAPE = "Cascade keeps these seven as a shape rather than folding them into one score, because they have different units and affect each other.";

  // Text is keyed by the visible label of each icon.
  const TEXT = {
    // Home page: seven pressure measures
    "Demand": [SHAPE, "The work arriving at a component. A scenario sets it, and it can arrive steadily or in bursts."],
    "Capacity": [SHAPE, "What a component can really absorb, which isn\u2019t always the headline figure. A large total can hide a single partition that is already saturated."],
    "Backlog": [SHAPE, "Work that has arrived but isn\u2019t finished. Delayed, retried and unfinished work is never dropped. It stays visible as state or as work still to come."],
    "Latency": [SHAPE, "Delay building up. A growing backlog pushes latency up."],
    "Retries": [SHAPE, "Failures and repeated work. A retry policy can help one request while making the load on the whole architecture worse."],
    "Cost": [SHAPE, "Money spent under load. It moves with the other measures, and retries push it up too."],
    "Saturation": [SHAPE, "Behavior near the limit. Approaching a limit changes how much a component can effectively handle."],

    // Cascade page: how it works
    "Describe the system": [NOTE, "Pick the pieces that matter to your question, such as an API endpoint, a queue or a database. For each one, say how fast it can process work and what happens when it\u2019s overloaded."],
    "Choose a scenario": [NOTE, "The same total load can behave very differently depending on its shape. A million requests spread evenly across many Moments is a very different situation from the same million landing in just a few. A scenario states which one you mean."],
    "Review the run": [NOTE, "You get a record of what the simulated load did to the simulated system. It shows where work backed up, what absorbed it, what got worse, and what is still unknown because an input was missing."],

    // Cascade page: decisions to explore
    "What if demand doubles?": [NOTE, "Extra demand rarely stays where it arrives. A burst the front door accepts can turn up as pressure at a function or database further downstream. Cascade is designed to follow where that pressure goes, Moment by Moment."],
    "What if we change the architecture?": [NOTE, "Change the system in a second, alternate run, keeping the same load across the same Moments. Then compare how pressure forms, moves, builds and drains in each. The original run is never overwritten."],
    "What if we add capacity here?": [NOTE, "Relief in one place can move the load to another. More ingress capacity admits more of a spike, but the functions and database behind it then take more pressure. Local relief only counts once downstream and later effects have been checked."],
    "What if someone challenges the plan?": [NOTE, "Every run records its scenario, assumptions and evidence. Run again with the same inputs and you get the same trace. A changed assumption makes a new, separately identified run instead of rewriting the old one."],

    // Cascade page: why it matters
    "Surface hidden risk": [NOTE, "A locally healthy component can hide pressure building somewhere else. Relief in one place can simply move the load to another, so the path pressure takes matters as much as where it starts."],
    "Anticipate performance": [NOTE, "Demand can turn into delay, then a dependency throttling, then retries arriving in later Moments, until the total work and recovery time grow. No single step shows the whole chain."],
    "Understand cost exposure": [NOTE, "Cost is one of the seven pressure measures, not a separate topic. Retries, for example, affect demand, errors and cost together, so cost is read alongside reliability and delay."],
    "Make the case, repeatably": [NOTE, "A run records its scenario, assumptions and evidence. Run it again with the same inputs and you get the same trace, so your team can examine and challenge the same thing."],

    // About page
    "Specified before built": [NOTE, "Cascade\u2019s behavior is written down as a rule first. A result is meant to be traceable from the conclusion back to the inputs, facts and rules that produced it."],
    "Assumptions in plain sight": [NOTE, "Every value that affects a result is recorded as measured, calculated, inferred or assumed. Missing or unsupported inputs are never quietly turned into zero or certainty."],
    "Honest about limits": [NOTE, "Cascade\u2019s own tests show the engine follows its rules. They don\u2019t show it matches a real cloud. That match is a hypothesis still to be tested, and the early engine hasn\u2019t been checked against a real system."],

    // Contact page
    "How Cascade works, and where it is today": [NOTE, "Cascade is software in development. An early engine exists, but there is no product or interface yet, and its numbers have not been checked against a real system. Ask us about the method or about what has been built."],
    "An architecture you would like to see under pressure": [NOTE, "Tell us which components matter and what kind of pressure worries you, such as a burst of demand or growth over time. Today\u2019s early engine covers only a very small part of Azure."],
    "Partnerships, feedback, or just a first hello": [NOTE, "Questions, partnership ideas and early feedback are all welcome."]
  };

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

  document.querySelectorAll(".principles article").forEach(card => {
    const heading = card.querySelector("h3");
    if (heading) wireIcon(card, heading.textContent.trim());
  });
  document.querySelectorAll(".contact-topics li").forEach(item => wireIcon(item, item.textContent.trim()));
  document.querySelectorAll(".chart-key dl > div").forEach(wireRow);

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
})();
