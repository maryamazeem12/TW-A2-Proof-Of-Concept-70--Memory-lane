/* The "scrapbook" navigation (styles in css/nav-dial.css). */
(() => {
  function start() {
    const header = document.querySelector(".site-header");
    const list = header && header.querySelector(".main-nav ul");
    if (!list) return;
    const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

    // wrap each name so the little heart can sit after the current page
    const links = [...list.querySelectorAll("a")];
    links.forEach((a) => {
      const word = document.createElement("span");
      word.className = "nd-word";
      word.textContent = a.textContent.trim();
      a.textContent = "";
      a.append(word);
    });
    const doodles = ["\u2302", "\u273F", "\u266B", "\u270E", "\u2665"];
    links.forEach((a, i) => a.insertAdjacentHTML("beforeend", '<i class="nd-doodle" aria-hidden="true">' + doodles[i % doodles.length] + "</i>"));

    // little equaliser next to the logo
    const brand = header.querySelector(".brand");
    if (brand) brand.insertAdjacentHTML("beforeend", '<span class="nd-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');

    // music notes flutter out of the card you point at
    function notes(a) {
      if (calm()) return;
      const r = a.getBoundingClientRect();
      ["\u266A", "\u2665", "\u266B"].forEach((ch, i) => {
        const n = document.createElement("span");
        n.className = "nd-note";
        n.setAttribute("aria-hidden", "true");
        n.textContent = ch;
        n.style.left = r.left + r.width * (0.15 + i * 0.3) + "px";
        n.style.top = r.bottom - 6 + "px";
        n.style.setProperty("--dx", (i - 1) * 22 + "px");
        n.style.animationDelay = i * 90 + "ms";
        n.style.opacity = 0;
        document.body.appendChild(n);
        setTimeout(() => n.remove(), 1500);
      });
    }

    // the bar lifts into a floating capsule once the page is scrolled
    const float = () => header.classList.toggle("is-floating", scrollY > 40);
    addEventListener("scroll", float, { passive: true });
    float();
  }

  if (document.readyState === "complete") start();
  else document.addEventListener("DOMContentLoaded", start);
})();