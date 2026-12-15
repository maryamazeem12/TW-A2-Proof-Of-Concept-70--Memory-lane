/* =========================================================
   Memory Lane — shared ambience, on every page.
     grain     very faint moving film grain + soft vignette
     dust      gold dust drifts slowly and moves away from the cursor
     progress  a thin gold line at the top shows how far you've scrolled
     headings  section titles rise word by word from a mask, and
               italic words glow gold once (only titles that have
               no entrance animation of their own)
   Animation only. Goes with css/site-ambience.css.
   To switch off on a page, remove both lines from its HTML.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const calm = () => root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const add = (cls, tag = "div") => {
    const el = document.createElement(tag);
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);
    return el;
  };

  const start = () => {
    /* ---------- scroll progress (shown even with gentle motion: it isn't movement for its own sake) ---------- */
    const bar = add("sa-progress");
    let queued = false;
    const progress = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0})`;
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(progress); } }, { passive: true });
    addEventListener("resize", progress);
    progress();

    if (calm()) return;
    add("sa-vignette");
    add("sa-grain");
    dust(add("sa-dust", "canvas"));
    headings();
  };

  /* ---------- floating gold dust ---------- */
  function dust(canvas) {
    const g = canvas.getContext("2d");
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 24;
    const s = sprite.getContext("2d"), r = s.createRadialGradient(12, 12, 0, 12, 12, 12);
    r.addColorStop(0, "rgba(255, 236, 190, 1)"); r.addColorStop(.35, "rgba(240, 196, 110, .55)"); r.addColorStop(1, "rgba(230, 180, 90, 0)");
    s.fillStyle = r; s.fillRect(0, 0, 24, 24);

    let w = 0, h = 0, dpr = 1, motes = [], mx = -999, my = -999, last = 0, t = 0;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(w * h / 26000, w < 700 ? 22 : 46));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 1.6 + Math.random() * 2.8,
        vx: (Math.random() - .5) * 5, vy: -3 - Math.random() * 7, p: Math.random() * 6.28, px: 0, py: 0
      }));
    };
    size();
    addEventListener("resize", size);
    if (fine) {
      addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
      document.addEventListener("pointerleave", () => { mx = my = -999; });
    }
    const loop = (now) => {
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      last = now; t += dt;
      g.clearRect(0, 0, w, h);
      motes.forEach((m) => {
        /* drift, sway, and ease away from the cursor */
        const dx = m.x - mx, dy = m.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 16000) { const d = Math.sqrt(d2) || 1, push = (1 - d / 126) * 90; m.px += (dx / d) * push * dt; m.py += (dy / d) * push * dt; }
        m.px *= .94; m.py *= .94;
        m.x += (m.vx + Math.sin(t * .6 + m.p) * 5 + m.px) * dt;
        m.y += (m.vy + m.py) * dt;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        if (m.x < -10) m.x = w + 10; else if (m.x > w + 10) m.x = -10;
        g.globalAlpha = .28 + .26 * Math.sin(t * 1.4 + m.p * 3);
        const z = m.r * 3;
        g.drawImage(sprite, m.x - z / 2, m.y - z / 2, z, z);
      });
      if (!document.hidden) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { last = 0; requestAnimationFrame(loop); } });
  }

  /* ---------- headings rise word by word ---------- */
  function headings() {
    if (!("IntersectionObserver" in window) || !document.body.animate) return;
    const busy = /split|letter|-ch\b|rm-|la-|gf-|sa-/;
    const quiet = [...document.querySelectorAll("main h2")].filter((h) =>
      !h.closest("[data-reveal]") && !h.hasAttribute("data-split") && !busy.test(h.className) &&
      [...h.children].every((c) => /^(EM|I|BR|B|STRONG)$/.test(c.tagName) && !c.children.length) &&
      h.textContent.trim().length > 0 && getComputedStyle(h).opacity !== "0");
    quiet.forEach((h) => {
      h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
      const words = [];
      [...h.childNodes].forEach((node) => {
        const holder = node.nodeType === 3 ? null : node;
        const text = node.textContent;
        const bits = text.split(/(\s+)/).map((word) => {
          if (!word.trim()) return document.createTextNode(word);
          const mask = document.createElement("span"), inner = document.createElement("span");
          mask.className = "sa-word"; mask.setAttribute("aria-hidden", "true");
          inner.textContent = word; mask.append(inner); words.push({ inner, italic: !!holder && /^(EM|I)$/.test(holder.tagName) });
          return mask;
        });
        if (node.nodeType === 3) node.replaceWith(...bits);
        else if (node.tagName !== "BR") { node.textContent = ""; node.append(...bits); }
      });
      words.forEach(({ inner }) => { inner.style.transform = "translateY(105%)"; });
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        words.forEach(({ inner, italic }, i) => {
          inner.animate([{ transform: "translateY(105%)" }, { transform: "translateY(0)" }],
            { duration: 900, delay: i * 90, easing: "cubic-bezier(.2, .8, .25, 1)", fill: "forwards" })
            .onfinish = () => { inner.style.transform = ""; };
          if (italic) inner.animate([{ textShadow: "0 0 0 rgba(240, 201, 122, 0)" }, { textShadow: "0 0 18px rgba(240, 201, 122, .9)", offset: .5 }, { textShadow: "0 0 0 rgba(240, 201, 122, 0)" }],
            { duration: 1800, delay: 700 + i * 90 });
        });
      }, { threshold: .4 });
      io.observe(h);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start, 400));
  else setTimeout(start, 400);
})();
