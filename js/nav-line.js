/* The "photo clothesline" menu (styles in css/nav-line.css).
   The top bar is hidden; pulling the hanging photo tag drops the menu down. */
(() => {
  const ICONS = {
    "index.html": '<path d="M3 11l9-7 9 7M6 10v10h12V10M10 20v-6h4v6"/>',
    "about.html": '<path d="M12 20s-8-5-8-11a4.500 4.500 0 018-2.800A4.500 4.500 0 0120 9c0 6-8 11-8 11z"/>',
    "radio.html": '<rect x="3" y="9" width="18" height="11" rx="2"/><circle cx="9" cy="14.500" r="3"/><path d="M15 13h3M15 17h3M7 9l10-5"/>',
    "diary.html": '<path d="M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14"/>',
    "family.html": '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="10" r="2.500"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M15 15c4-1 7 1 7 5"/>'
  };
  const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";

  function start() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const page = location.pathname.split("/").pop() || "index.html";
    const current = (href) => (href === page ? ' aria-current="page"' : "");
    const cards = [...header.querySelectorAll(".main-nav a")].map((a, i) => {
      const href = a.getAttribute("href");
      return '<li style="--i:' + i + '"><a href="' + href + '"' + current(href) + '><span class="nl-pic">' + svg(ICONS[href] || ICONS["index.html"]) + '</span><span class="nl-name">' + a.textContent.trim() + "</span></a></li>";
    }).join("");

    document.body.insertAdjacentHTML("afterbegin",
      '<button type="button" class="nl-tag" aria-expanded="false" aria-controls="nl-menu" aria-label="Open the menu">' +
        '<span class="nl-cord" aria-hidden="true"></span><span class="nl-card" aria-hidden="true"><span class="nl-peg"></span><span class="nl-bars"><i></i><i></i><i></i></span><span class="nl-label">Menu</span></span>' +
      "</button>" +
      '<nav class="nl-menu" id="nl-menu" aria-label="Main">' +
        '<div class="nl-top"><a class="nl-brand" href="index.html">Memory Lane</a>' +
          '<span class="nl-tools"><a href="settings.html"' + current("settings.html") + '>Settings</a><a href="radio.html"><svg class="ico ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L19.5 12z" fill="currentColor"/></svg> Turn on the radio</a></span></div>' +
        '<div class="nl-line"><svg class="nl-string" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q50 52 100 4" vector-effect="non-scaling-stroke"/></svg><ul>' + cards + "</ul></div>" +
      "</nav>");
    document.documentElement.classList.add("nl-on");

    const tag = document.querySelector(".nl-tag"), menu = document.getElementById("nl-menu");
    let openedAt = 0;
    function set(open, giveFocusBack) {
      document.body.classList.toggle("nl-open", open);
      tag.setAttribute("aria-expanded", String(open));
      tag.setAttribute("aria-label", open ? "Close the menu" : "Open the menu");
      tag.querySelector(".nl-label").textContent = open ? "Close" : "Menu";
      openedAt = scrollY;
      if (!open && giveFocusBack) tag.focus({ preventScroll: true });
    }
    const isOpen = () => document.body.classList.contains("nl-open");
    tag.addEventListener("click", () => {
      tag.classList.remove("is-pulled");
      void tag.offsetWidth; // replay the tug
      tag.classList.add("is-pulled");
      set(!isOpen());
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) set(false, true); });
    // clicking anywhere else, or scrolling away, tucks it back up
    document.addEventListener("click", (e) => { if (isOpen() && !menu.contains(e.target) && !tag.contains(e.target)) set(false); });
    addEventListener("scroll", () => { if (isOpen() && Math.abs(scrollY - openedAt) > 120) set(false); }, { passive: true });

    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  if (document.readyState === "complete") start();
  else document.addEventListener("DOMContentLoaded", start);
})();
