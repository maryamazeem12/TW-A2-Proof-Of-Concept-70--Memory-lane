/* =========================================================
   Memory Lane — section ambience used on several pages.
   Looks at each section's real background colour once:
     cream / paper sections  → a slow sweep of light
     burgundy / red sections → faint sound-wave rings
   Sections that already have their own animated background
   are listed in SKIP and left alone. Paused off screen.
   Goes with css/page-ambience.css. To switch off on a page,
   remove both lines from its HTML.
   ========================================================= */
(() => {
  const SKIP = ".finder, .crate-sec, .shelf-sec, .room, .who, .quote, .built, .about-intro, .diary-hero, .wall, .hero, .gallery, .settings-page, .cta-band";
  const kind = (section) => {
    const m = getComputedStyle(section).backgroundColor.match(/\d+(\.\d+)?/g);
    if (!m || (m[3] !== undefined && Number(m[3]) === 0)) return null;
    const [r, g, b] = m.map(Number);
    if (r > 220 && g > 200 && b > 170) return "cream";
    if (r > 60 && r < 160 && g < 50 && b < 60) return "red";
    return null;
  };
  const start = () => {
    const io = "IntersectionObserver" in window ? new IntersectionObserver((list) => list.forEach((e) => e.target._pa.classList.toggle("is-paused", !e.isIntersecting))) : null;
    document.querySelectorAll("main > section").forEach((section) => {
      if (section.matches(SKIP)) return;
      const type = kind(section);
      if (!type) return;
      const layer = document.createElement("span");
      layer.className = type === "cream" ? "pa-sweep" : "pa-rings";
      layer.setAttribute("aria-hidden", "true");
      if (type === "red") layer.innerHTML = "<i></i><i></i><i></i>";
      if (getComputedStyle(section).position === "static") section.style.position = "relative";
      section.prepend(layer);
      section._pa = layer;
      io?.observe(section);
    });
  };
  if (document.readyState === "complete") setTimeout(start, 300);
  else addEventListener("load", () => setTimeout(start, 300));
})();
