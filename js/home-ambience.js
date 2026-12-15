/* =========================================================
   Memory Lane — HOME, ambience for "Three steps back in time":
   warm light spots breathe behind the section (paused when it
   is off screen). Goes with css/home-ambience.css.
   To switch off, remove both lines from index.html.
   ========================================================= */
(() => {
  const section = document.getElementById("how");
  if (!section) return;
  const glow = document.createElement("span");
  glow.className = "ha-glow";
  glow.setAttribute("aria-hidden", "true");
  glow.innerHTML = "<i></i><i></i><i></i>";
  section.prepend(glow);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([e]) => glow.classList.toggle("is-paused", !e.isIntersecting)).observe(section);
})();
