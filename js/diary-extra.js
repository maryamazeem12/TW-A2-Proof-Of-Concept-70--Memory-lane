/* =========================================================
   Memory Lane — MEMORY DIARY, extra animations (part 2).
   Goes with css/diary-extra.css. To switch off, remove both
   lines from diary.html.
   ========================================================= */
(() => {
  if (document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!Element.prototype.animate) return;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const once = (el, fn, threshold = 0.3) => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };
  document.documentElement.classList.add("dx-on");

  /* ---------- 1. the desk drifts as you move the mouse ---------- */
  const hero = $(".diary-hero");
  if (hero && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const layers = [[".book", 6], [".ticket", -16], [".cassette-prop", -14], [".stamp-prop", -10], [".leaf-prop", -20]]
      .map(([sel, depth]) => [$(sel), depth]).filter(([el]) => el);
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    const step = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach(([el, d]) => { el.style.translate = `${cx * d}px ${cy * d * 0.7}px`; });
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(step); else running = false;
    };
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!running) { running = true; requestAnimationFrame(step); } });
  }

  /* ---------- 2. the numbers under the book count up ---------- */
  const stats = $("#stats");
  once(stats, () => {
    const final = stats.textContent;
    const nums = final.match(/\d+/g);
    if (!nums) return;
    const t0 = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(1 - p, 3);
      let i = 0;
      stats.textContent = final.replace(/\d+/g, (n) => String(Math.round(Number(nums[i++]) * e)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }, 0.6);

  /* ---------- 3. a warm beam of light passes slowly over the memory wall ---------- */
  const wallBox = $(".wall .container");
  if (wallBox) {
    wallBox.classList.add("dx-wallbox");
    const clip = document.createElement("span");
    clip.className = "dx-beam-clip";
    clip.setAttribute("aria-hidden", "true");
    clip.innerHTML = '<span class="dx-beam"></span>';
    wallBox.appendChild(clip);
  }

  /* ---------- 4. the new-page form builds itself ---------- */
  const book = $(".scrapbook");
  once(book, () => {
    $$("#memory-form > div").forEach((row, i) => {
      row.animate([{ opacity: 0, translate: "-26px 0" }, { opacity: 1, translate: "0 0" }], { duration: 650, delay: 250 + i * 190, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      const n = row.querySelector(".step-label b");
      if (n) n.animate([{ scale: 0 }, { scale: 1.5, offset: 0.6 }, { scale: 1 }], { duration: 520, delay: 450 + i * 190, easing: "ease-out", fill: "backwards" });
    });
    const stitch = $(".scrapbook .stitch");
    if (stitch) stitch.animate([{ clipPath: "inset(0 100% 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1800, easing: "ease-in-out" });
    const pre = $(".preview .polaroid");
    if (pre) pre.animate([{ translate: "0 -90px", opacity: 0 }, { translate: "0 8px", opacity: 1, offset: 0.7 }, { translate: "0 0" }], { duration: 900, delay: 900, easing: "ease-out", fill: "backwards" });
  }, 0.25);

  /* ---------- 5. the pen scribbles while you are writing ---------- */
  const pen = $(".write .pen");
  const text = $("#f-text");
  if (pen && text) {
    let scribble = null;
    text.addEventListener("focus", () => {
      scribble = pen.animate(
        [{ translate: "0 0", rotate: "0deg" }, { translate: "-26px -4px", rotate: "-3deg" }, { translate: "-6px 3px", rotate: "1deg" }, { translate: "-30px 0", rotate: "-2deg" }, { translate: "0 0", rotate: "0deg" }],
        { duration: 1400, iterations: Infinity, easing: "ease-in-out" }
      );
    });
    text.addEventListener("blur", () => { if (scribble) scribble.cancel(); scribble = null; });
  }
})();
