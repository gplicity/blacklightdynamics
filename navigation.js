(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const setOpen = open => toggle.setAttribute("aria-expanded", String(open));

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  function closeOutside(event) {
    if (isOpen() && !toggle.contains(event.target) && !nav.contains(event.target)) {
      setOpen(false);
    }
  }
  document.addEventListener("click", closeOutside);
  document.addEventListener("focusin", closeOutside);
  window.matchMedia("(max-width: 650px)").addEventListener("change", () => setOpen(false));
  toggle.hidden = false;
})();

(function () {
  const first = 2026;
  const last = new Date().getFullYear();
  const years = last > first ? first + "\u2013" + last : String(first);
  document.querySelectorAll("[data-copyright-years]").forEach(el => { el.textContent = years; });
})();

(function () {
  // Visitors who ask for reduced motion get the looking glass resting on the hot spot.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".glass svg").forEach(svg => svg.pauseAnimations());
})();

// Keep the full key available without JavaScript.
const chartKey = document.querySelector(".hero-chart details");
if (chartKey) {
  chartKey.open = !window.matchMedia("(max-width: 650px)").matches;
  document.querySelector("main").addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const placement = link.closest(".hero") ? "hero" : link.closest(".statement") ? "scenario" : "closing";
    console.count("Homepage " + placement + " → " + link.getAttribute("href"));
  });
}
