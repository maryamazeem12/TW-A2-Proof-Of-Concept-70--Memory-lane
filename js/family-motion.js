/* =========================================================
   Memory Lane — FAMILY page top banner: gold animations.
   Goes with css/family-motion.css.
   ========================================================= */
(() => {
  const hall = document.querySelector(".gallery"), frames = document.getElementById("frames");
  const word = hall && hall.querySelector("h1 em");
  if (!hall || !frames || !word) return;

  /* the signature under "listening" (added once the heading has been split into words) */
  function sign() {
    if (word.querySelector(".mo-swash")) return;
    word.insertAdjacentHTML("beforeend", '<svg class="mo-swash" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M4 22C60 6 130 4 190 14S270 26 296 6"/></svg>');
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(sign, 0)); else sign();

  if (document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return;

  /* twinkling stars, kept out of the middle where the faces are */
  [[7, 16, 16], [17, 34, 10], [27, 10, 12], [72, 12, 14], [83, 32, 11], [93, 18, 17], [5, 58, 11], [95, 60, 13], [33, 36, 9], [67, 38, 9]].forEach(([x, y, size], i) => {
    const star = document.createElement("span");
    star.className = "mo-star";
    star.setAttribute("aria-hidden", "true");
    star.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${(i * 1.3) % 4}s`;
    hall.appendChild(star);
  });

  /* rings from the chosen portrait */
  frames.addEventListener("click", (e) => {
    const frame = e.target.closest(".frame-btn[data-id]");
    if (!frame) return;
    const r = frame.querySelector(".pic").getBoundingClientRect();
    [0, 180, 360].forEach((delay) => {
      const ring = document.createElement("span");
      ring.className = "mo-ring";
      ring.setAttribute("aria-hidden", "true");
      ring.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      document.body.appendChild(ring);
      ring.animate([{ scale: "1", opacity: .9 }, { scale: "1.7", opacity: 0 }], { duration: 1100, delay, easing: "cubic-bezier(.2, .7, .3, 1)", fill: "both" }).onfinish = () => ring.remove();
    });
  });

  /* depth: the heading and sunburst drift a little with the pointer */
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const head = hall.querySelector(".head-split");
  const move = (x, y) => {
    head.style.translate = `${x * 14}px ${y * 8}px`;
    const sun = hall.querySelector(".st-sun");
    if (sun) sun.style.translate = `${x * -30}px ${y * -18}px`;
  };
  hall.addEventListener("pointermove", (e) => {
    const r = hall.getBoundingClientRect();
    move((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
  });
  hall.addEventListener("pointerleave", () => move(0, 0));
})();
