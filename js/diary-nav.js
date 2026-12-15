/* =========================================================
   Memory Lane — DIARY page turners: gentle motion.
     entrance  the buttons rise in one by one and the gold lines
               of the page count draw out from the middle
     turning   the page count inks in afresh on every turn
     press     a soft ink bloom spreads from where you press
   (Arrow nudges, the "New memory" ripple and the breathing
   "Next page" are in css/diary-nav.css.) To switch off,
   remove both lines from diary.html.
   ========================================================= */
(() => {
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.body.animate || !("IntersectionObserver" in window)) return;

  const setup = (nav) => {
    nav.classList.add("dn-on", "dn-wait");
    const count = nav.querySelector(".pg-count");

    /* entrance, the first time the row is seen */
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      [...nav.children].forEach((el, i) => el.animate(
        [{ opacity: 0, translate: "0 18px", filter: "blur(3px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }],
        { duration: 800, delay: i * 110, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" }));
      setTimeout(() => nav.classList.remove("dn-wait"), 350);
    }, { threshold: .5 }).observe(nav);

    /* the page count inks in afresh on each turn */
    if (count) {
      let last = count.textContent;
      new MutationObserver(() => {
        if (count.textContent === last) return;
        last = count.textContent;
        count.animate([
          { clipPath: "inset(-20% 100% -20% 0)", filter: "blur(2px)", opacity: .4 },
          { clipPath: "inset(-20% -5% -20% 0)", filter: "blur(0)", opacity: 1 }
        ], { duration: 900, easing: "ease-out" });
        nav.classList.add("dn-wait");
        requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.remove("dn-wait")));
      }).observe(count, { childList: true, characterData: true, subtree: true });
    }

    /* a soft ink bloom from where the button is pressed */
    nav.addEventListener("pointerdown", (ev) => {
      const btn = ev.target.closest("button");
      if (!btn || btn.disabled) return;
      const r = btn.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
      const ink = document.createElement("span");
      ink.className = "dn-ink"; ink.setAttribute("aria-hidden", "true");
      Object.assign(ink.style, { width: size + "px", height: size + "px", left: ev.clientX - r.left - size / 2 + "px", top: ev.clientY - r.top - size / 2 + "px" });
      btn.append(ink);
      ink.animate([{ transform: "scale(0)", opacity: 1 }, { transform: "scale(1)", opacity: 0 }], { duration: 750, easing: "ease-out" }).onfinish = () => ink.remove();
    });
  };

  /* the row is made by js/diary-pages.js, so wait for it */
  let tries = 0;
  const find = () => {
    const nav = document.querySelector(".pg-nav");
    if (nav) setup(nav); else if (++tries < 40) setTimeout(find, 250);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", find) : find();
})();
