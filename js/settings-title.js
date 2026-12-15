/* =========================================================
   Memory Lane — SETTINGS page: draws the frame round the
   heading. Goes with css/settings-title.css.
   ========================================================= */
(() => {
  const plate = document.querySelector(".settings-page .center"), chip = plate?.querySelector(".who-chip");
  if (!chip) return;

  chip.insertAdjacentHTML("beforebegin", '<div class="st-rule" aria-hidden="true"><i></i></div>');
  plate.insertAdjacentHTML("afterbegin", '<svg class="st-frame" aria-hidden="true"><path class="st-face"/><path class="st-inner"/><path class="st-glint" pathLength="1"/><path class="st-gem"/><path class="st-gem"/></svg>');
  const [face, inner, glint, top, bottom] = plate.querySelectorAll(".st-frame path");

  /* a rectangle with each corner scooped out; d moves it inwards */
  const scooped = (w, h, r, d) => {
    const R = r + d * .4;
    return `M${d + R} ${d} H${w - d - R} A${R} ${R} 0 0 0 ${w - d} ${d + R} V${h - d - R} A${R} ${R} 0 0 0 ${w - d - R} ${h - d} H${d + R} A${R} ${R} 0 0 0 ${d} ${h - d - R} V${d + R} A${R} ${R} 0 0 0 ${d + R} ${d} Z`;
  };
  const gem = (x, y) => `M${x} ${y - 7} L${x + 9} ${y} L${x} ${y + 7} L${x - 9} ${y} Z`;

  const fit = () => {
    const w = plate.offsetWidth, h = plate.offsetHeight, r = Math.min(28, h * .16);
    face.setAttribute("d", scooped(w, h, r, 0));
    glint.setAttribute("d", scooped(w, h, r, 0));
    inner.setAttribute("d", scooped(w, h, r, 7));
    top.setAttribute("d", gem(w / 2, 0));
    bottom.setAttribute("d", gem(w / 2, h));
  };
  new ResizeObserver(fit).observe(plate);
  fit();

  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion") || !face.animate) return;
  [face, inner].forEach((path, i) => {                     /* the frame draws itself */
    path.setAttribute("pathLength", "1");
    path.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], { delay: 200 + i * 300, duration: 1600, easing: "ease-in-out", fill: "backwards" });
  });
})();
