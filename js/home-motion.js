/* =========================================================
   Home page only — extra motion
   Gold dust that drifts and shies away from the cursor, music notes
   rising from the TV, a marquee that leans with scroll speed,
   a staggered diary film strip and a gently moving record.
   Everything checks "Gentle fades" / reduced motion first.
   ========================================================= */
(() => {
  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.body.classList.contains("home") || calm()) return;
    const hero = document.querySelector(".hero");

    /* 1. Gold dust canvas behind the hero text and TV */
    if (hero) {
      const cv = document.createElement("canvas");
      cv.className = "hero-dust"; cv.setAttribute("aria-hidden", "true");
      hero.prepend(cv);
      const ctx = cv.getContext("2d");
      let W = 0, H = 0, dpr = 1, parts = [], run = false, mx = -999, my = -999;
      const sprite = document.createElement("canvas"); sprite.width = sprite.height = 32;
      const sg = sprite.getContext("2d"), grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255,230,170,1)"); grad.addColorStop(.35, "rgba(227,184,107,.55)"); grad.addColorStop(1, "rgba(227,184,107,0)");
      sg.fillStyle = grad; sg.fillRect(0, 0, 32, 32);
      const make = (initial) => ({ x: Math.random() * W, y: initial ? Math.random() * H : H + 10, r: 3 + Math.random() * 9, vy: -(.12 + Math.random() * .38), ph: Math.random() * 6.28, sp: .4 + Math.random() * 1.2, a: .25 + Math.random() * .6, vx: 0 });
      function size() {
        dpr = Math.min(2, devicePixelRatio || 1);
        W = hero.clientWidth; H = hero.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.round(Math.min(70, W / 22));
        parts = Array.from({ length: n }, () => make(true));
      }
      function frame(t) {
        if (!run) return;
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        for (const p of parts) {
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 14400) { const f = (1 - d2 / 14400) * .9, d = Math.sqrt(d2) || 1; p.vx += dx / d * f; }   // shy away from the cursor
          p.vx *= .94; p.x += p.vx + Math.sin(t / 1400 * p.sp + p.ph) * .25; p.y += p.vy;
          if (p.y < -12) Object.assign(p, make(false));
          const tw = .55 + .45 * Math.sin(t / 700 * p.sp + p.ph);
          ctx.globalAlpha = p.a * tw;
          ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        requestAnimationFrame(frame);
      }
      size(); addEventListener("resize", size);
      hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
      hero.addEventListener("pointerleave", () => { mx = my = -999; });
      new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(frame); } else if (!v) run = false; }, { threshold: 0 }).observe(hero);
    }

    /* 2. Music notes float up out of the TV */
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
