/* =========================================================
   Home page only — extra motion
   Music notes
   rising from the TV, a marquee that leans with scroll speed,
   a staggered diary film strip and a gently moving record.
   Everything checks "Gentle fades" / reduced motion first.
   ========================================================= */
(() => {
  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.body.classList.contains("home") || calm()) return;
    const hero = document.querySelector(".hero");

    /* 1. Music notes float up out of the TV */
    const tv = document.querySelector(".tv");
    if (tv) {
      let alive = true;
      new IntersectionObserver(es => { alive = es[0].isIntersecting; }).observe(tv);
      setInterval(() => {
        if (!alive || document.hidden) return;
        const n = document.createElement("span");
        n.className = "tv-note"; n.textContent = ["♪", "♫", "♩", "♬"][Math.floor(Math.random() * 4)];
        n.style.setProperty("--x", (14 + Math.random() * 72) + "%");
        n.style.setProperty("--dx", (Math.random() * 90 - 45) + "px");
        n.style.setProperty("--r", (Math.random() * 50 - 25) + "deg");
        n.style.fontSize = (1.1 + Math.random() * 1.1) + "rem";
        tv.appendChild(n); setTimeout(() => n.remove(), 3600);
      }, 1100);
    }

    /* 3. Marquee leans with the scroll speed */
    const mq = document.querySelector(".marquee");
    if (mq) {
      let last = scrollY, skew = 0, tgt = 0;
      addEventListener("scroll", () => { tgt = Math.max(-14, Math.min(14, (scrollY - last) * .7)); last = scrollY; }, { passive: true });
      (function loop() { skew += (tgt - skew) * .15; tgt *= .85; mq.style.setProperty("--skew", skew.toFixed(2) + "deg"); requestAnimationFrame(loop); })();
    }

    /* 4. Diary film strip: each slice gets its place in the wave */
    document.querySelectorAll(".slices > *").forEach((el, i) => el.style.setProperty("--i", i));

    /* 5. Giant record in the last band: gentle parallax without losing its centring */
    const cv2 = document.querySelector(".cta-vinyl"), band = document.querySelector(".cta-band");
    if (cv2 && band) {
      const upd = () => { const r = band.getBoundingClientRect(); const off = (r.top + r.height / 2 - innerHeight / 2) * -.08; band.style.setProperty("--py", off.toFixed(1) + "px"); };
      addEventListener("scroll", upd, { passive: true }); upd();
    }
  });
})();
