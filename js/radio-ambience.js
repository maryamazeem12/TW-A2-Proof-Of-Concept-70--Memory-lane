/* =========================================================
   Memory Lane — RADIO page, extra touches (animation only).
     coast      on pause the cassette reels and tape coast to a stop
     flap       the decade name flips like a split-flap board
     sunburst   the sleeve pattern turns slowly while pointed at
     develop    the finder portrait develops from blurry sepia
     sparkles   after the gold burst, sparkles drift slowly down
   (Needle shadow and the fluttering crate note are pure CSS.)
   Goes with css/radio-ambience.css. To switch off, remove both
   lines from radio.html.
   ========================================================= */
(() => {
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.body.animate) return;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- coast: the reels slow to a stop instead of halting ---------- */
  const table = $("#turntable");
  if (table) {
    let was = table.classList.contains("playing");
    new MutationObserver(() => {
      const now = table.classList.contains("playing");
      if (was && !now && !table.classList.contains("tuning")) {
        const ease = { duration: 1800, easing: "cubic-bezier(.15, .6, .35, 1)" };
        const reel = $(".vinyl", table);
        reel?.animate([{ rotate: "0deg" }, { rotate: "150deg" }], ease);
        try {
          table.animate([{ rotate: "0deg" }, { rotate: "150deg" }], { ...ease, pseudoElement: "::after" });
          table.animate([{ backgroundPosition: "0 0" }, { backgroundPosition: "14px 0" }], { ...ease, pseudoElement: "::before" });
        } catch (e) { /* older browsers: no coasting for the second reel */ }
      }
      was = now;
    }).observe(table, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- flap: split-flap decade name ---------- */
  const label = $("#decade-label");
  if (label) {
    let busy = false, last = label.textContent;
    new MutationObserver(() => {
      if (busy) return;
      const text = label.textContent;
      if (text === last) return;
      last = text;
      busy = true;
      label.textContent = "";
      [...text].forEach((ch, i) => {
        const s = document.createElement("span");
        s.className = "ra-flap"; s.textContent = ch;
        label.append(s);
        s.animate([
          { transform: "perspective(400px) rotateX(-90deg)", filter: "brightness(.6)" },
          { transform: "perspective(400px) rotateX(20deg)", filter: "brightness(1.15)", offset: .6 },
          { transform: "perspective(400px) rotateX(-8deg)", offset: .8 },
          { transform: "perspective(400px) rotateX(0deg)", filter: "brightness(1)" }
        ], { duration: 700, delay: i * 90, easing: "cubic-bezier(.3, .7, .4, 1)", fill: "backwards" });
      });
      queueMicrotask(() => { busy = false; });
    }).observe(label, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- sunburst: add the turning pattern layer to each sleeve ---------- */
  document.querySelectorAll(".album .art").forEach((art) => {
    const sun = document.createElement("span");
    sun.className = "ra-sun";
    sun.setAttribute("aria-hidden", "true");
    art.prepend(sun);
  });

  /* ---------- finder: the portrait develops, then sparkles drift down ---------- */
  const finder = $(".finder");
  if (finder && "IntersectionObserver" in window) {
    let shown = false, timers = [];
    const play = () => {
      const photo = $(".gf-photo", finder), dial = $(".gf-dial", finder);
      photo?.animate([
        { filter: "sepia(1) blur(6px) brightness(1.25) contrast(.8)" },
        { filter: "sepia(.7) blur(2px) brightness(1.1) contrast(.9)", offset: .5 },
        { filter: "sepia(.25) saturate(1.05)" }
      ], { duration: 2600, delay: 800, easing: "ease-out", fill: "backwards" });
      $("#tl-photo")?.animate([{ filter: "sepia(1) blur(4px) brightness(1.2)" }, { filter: "none" }], { duration: 2200, delay: 1200, easing: "ease-out", fill: "backwards" });
      if (!dial) return;
      timers.push(setTimeout(() => {
        for (let i = 0; i < 18; i++) {
          const s = document.createElement("span");
          s.className = "ra-spark";
          s.style.left = 30 + Math.random() * 40 + "%";
          s.style.top = 18 + Math.random() * 30 + "%";
          dial.append(s);
          const fall = 110 + Math.random() * 140, sway = (Math.random() - .5) * 60;
          s.animate([
            { transform: "translate(0, 0) scale(.4)", opacity: 0 },
            { transform: `translate(${sway * .3}px, ${fall * .2}px) scale(1)`, opacity: 1, offset: .15 },
            { transform: `translate(${sway}px, ${fall}px) scale(.6)`, opacity: 0 }
          ], { duration: 2600 + Math.random() * 1800, delay: Math.random() * 900, easing: "cubic-bezier(.3, .2, .5, 1)", fill: "backwards" })
            .onfinish = () => s.remove();
        }
      }, 3400));
    };
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { shown = false; timers.forEach(clearTimeout); timers = []; return; }
      if (!shown && e.intersectionRatio > .3) { shown = true; play(); }
    }, { threshold: [0, .3] }).observe(finder);
  }
})();
