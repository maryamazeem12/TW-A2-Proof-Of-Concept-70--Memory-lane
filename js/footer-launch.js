/* =========================================================
   Memory Lane — footer launch, on every page: the footer
   unrolls from the middle between two gold edges, then its
   words rise. To switch off, remove the script line.
   ========================================================= */
(() => {
  const foot = document.querySelector(".site-footer");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  if (!foot || still || !("IntersectionObserver" in window) || !foot.animate) return;

  foot.style.opacity = "0"; // until it scrolls into view

  const watch = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    foot.style.opacity = "";
    const roll = { duration: 1500, easing: "cubic-bezier(.7, 0, .2, 1)", fill: "backwards" };
    foot.animate([{ clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0% 0 0%)" }], roll);

    // the two gold edges ride outwards with the opening
    if (getComputedStyle(foot).position === "static") foot.style.position = "relative";
    [["0", "calc(50% - 2px)"], ["calc(100% - 4px)", "calc(50% - 2px)"]].forEach(([to, from]) => {
      const edge = document.createElement("span");
      edge.setAttribute("aria-hidden", "true");
      edge.style.cssText = `position:absolute; top:0; bottom:0; width:4px; z-index:20; pointer-events:none; background:linear-gradient(#F6D58A, #C99A3E, #F6D58A); left:${to}`;
      foot.appendChild(edge);
      const done = () => edge.remove();
      edge.animate([{ left: from, opacity: 1 }, { opacity: 1, offset: .8 }, { left: to, opacity: 0 }], { duration: roll.duration, easing: roll.easing, fill: "both" }).finished.then(done, done);
    });

    [...foot.querySelectorAll(":scope > .container > *")].forEach((part, i) =>
      part.animate([{ opacity: 0, translate: "0 36px", offset: 0 }], { delay: 900 + i * 180, duration: 800, easing: "cubic-bezier(.2, 1.3, .35, 1)", fill: "backwards" }));
  }, { rootMargin: "0px 0px -40px 0px" });
  watch.observe(foot);
})();
