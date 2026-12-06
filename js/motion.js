/* =========================================================
   Memory Lane — extra motion & life
   Every effect checks the "Gentle fades" setting and the
   reduced-motion preference first, so it can be switched off.
   ========================================================= */
(() => {
  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.addEventListener("DOMContentLoaded", () => {
    if (calm()) return;

    /* 1. Photos "develop" like old film: sepia + blur → full colour */
    document.querySelectorAll("main img").forEach(img => img.classList.add("develop"));
    const devObs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("developed"); devObs.unobserve(e.target); }
    }), { threshold: 0.2 });
    document.querySelectorAll("img.develop").forEach(i => devObs.observe(i));
    // Images added later (diary wall, crate) develop too
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      n.querySelectorAll && n.querySelectorAll("img:not(.develop)").forEach(i => { i.classList.add("develop"); devObs.observe(i); });
    }))).observe(document.querySelector("main"), { childList: true, subtree: true });

    /* 2. Typewriter eyebrows: small labels type themselves in */
    const twObs = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, full = el.dataset.full;
      let i = 0; el.textContent = "";
      const t = setInterval(() => { el.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); el.classList.add("typed"); } }, 32);
      twObs.unobserve(el);
    }), { threshold: 0.6 });
    document.querySelectorAll(".eyebrow").forEach(el => {
      if (el.children.length) return;
      el.dataset.full = el.textContent; el.style.minHeight = "1em"; el.classList.add("typing");
      twObs.observe(el);
    });

    /* 3. Numbers count up (About page "by the numbers") */
    document.querySelectorAll(".big-num").forEach(el => {
      const n = parseInt(el.textContent, 10);
      if (isNaN(n) || n === 0) return;
      const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect();
        let v = 0; const t = setInterval(() => { el.textContent = ++v; if (v >= n) clearInterval(t); }, 160); el.textContent = 0; });
      o.observe(el);
    });

    /* 4. Parallax: decorative layers drift at different speeds while scrolling */
    const par = [...document.querySelectorAll(".ghost-decade, .cta-vinyl, .dear, .leaf, .staff")];
    par.forEach((el, i) => el.dataset.speed = el.dataset.speed || (i % 2 ? 0.05 : -0.04));
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        par.forEach(el => { const r = el.getBoundingClientRect(); const off = (r.top + r.height / 2 - innerHeight / 2) * el.dataset.speed; el.style.translate = `0 ${off.toFixed(1)}px`; });
        ticking = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();

    if (!finePointer) return;

    /* 5. 3D tilt on cards, photos and covers — follows the mouse */
    const tiltSel = ".arch-card, .polaroid, .cassette, .who-grid .pic, .album .art, .frame-btn .pic, .library-card, .gazette, .why-card, .video-frame, .book, .sleeve .cover, .crate-item, .scrapbook";
    document.addEventListener("pointermove", e => {
      const el = e.target.closest(tiltSel);
      document.querySelectorAll(".is-tilting").forEach(x => { if (x !== el) { x.classList.remove("is-tilting"); x.style.transform = ""; } });
      if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      const max = r.width > 500 ? 3 : 9;
      el.classList.add("is-tilting");
      el.style.transform = `perspective(900px) rotateY(${(x * max).toFixed(2)}deg) rotateX(${(-y * max).toFixed(2)}deg) translateZ(0)`;
      el.style.setProperty("--gx", (x + .5) * 100 + "%"); el.style.setProperty("--gy", (y + .5) * 100 + "%");
    });

    /* 6. Magnetic buttons: they lean towards the cursor */
    document.querySelectorAll(".btn, .ctrl, .gear-btn, .link-arrow span, .hole").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .25).toFixed(1)}px`; });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });

    /* 7. Golden glow that follows the cursor */
    const glow = document.createElement("div"); glow.className = "cursor-glow"; document.body.appendChild(glow);
    addEventListener("pointermove", e => { glow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`; }, { passive: true });

    /* 8. Click sparkle burst ✦ */
    addEventListener("pointerdown", e => {
      for (let i = 0; i < 8; i++) {
        const s = document.createElement("span"); s.className = "burst"; s.textContent = i % 3 ? "✦" : "♪";
        const a = (i / 8) * Math.PI * 2, d = 34 + Math.random() * 26;
        s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
        s.style.setProperty("--tx", Math.cos(a) * d + "px"); s.style.setProperty("--ty", Math.sin(a) * d + "px");
        document.body.appendChild(s); setTimeout(() => s.remove(), 750);
      }
    });
  });

  /* 9. Music notes float up from the turntable while a song plays */
  window.MLNotes = function startNotes(origin) {
    if (calm() || !origin) return () => {};
    const id = setInterval(() => {
      const n = document.createElement("span"); n.className = "float-up"; n.textContent = ["♪", "♫", "♩", "♬"][Math.floor(Math.random() * 4)];
      n.style.left = 20 + Math.random() * 60 + "%"; n.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      origin.appendChild(n); setTimeout(() => n.remove(), 3200);
    }, 520);
    return () => clearInterval(id);
  };

  /* 10. Confetti of notes & stars (used when a memory or card is saved) */
  window.MLCelebrate = function (x = innerWidth / 2, y = innerHeight / 2) {
    if (calm()) return;
    const colours = ["#7B1E24", "#E3B86B", "#B8893E", "#5C6638", "#C77B7B"];
    for (let i = 0; i < 36; i++) {
      const c = document.createElement("span"); c.className = "confetti"; c.textContent = ["✦", "♪", "❤", "★"][i % 4];
      c.style.left = x + "px"; c.style.top = y + "px"; c.style.color = colours[i % colours.length];
      c.style.setProperty("--tx", (Math.random() * 600 - 300) + "px"); c.style.setProperty("--ty", (Math.random() * -380 - 80) + "px");
      c.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      document.body.appendChild(c); setTimeout(() => c.remove(), 1600);
    }
  };
})();
