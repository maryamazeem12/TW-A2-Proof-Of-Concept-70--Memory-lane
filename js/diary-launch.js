/* =========================================================
   Memory Lane — MEMORY DIARY launch animations.
   Loaded in the <head>, so the cover is up before the page
   is first seen. Goes with css/diary-launch.css.
   ========================================================= */
(() => {
  const root = document.documentElement;
  if (root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  /* ---------- 1. the cover ---------- */
  const cover = document.createElement("div");
  cover.className = "ln-cover";
  cover.setAttribute("aria-hidden", "true");
  const bits = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2, far = 28 + (i % 3) * 11;
    return `<span class="ln-bit" style="--x:${(Math.cos(angle) * far).toFixed(1)}vw;--y:${(Math.sin(angle) * far).toFixed(1)}vh;--r:${i % 2 ? 160 : -160}deg">${["♪", "✿", "♫", "❀", "♥︎"][i % 5]}</span>`;
  }).join("");
  cover.innerHTML = '<div class="ln-board">' +
    '<svg class="ln-seal" viewBox="0 0 132 132"><circle pathLength="1" cx="66" cy="66" r="62"/><circle pathLength="1" cx="66" cy="66" r="48"/><path pathLength="1" d="M56 86V46l30-7v38M56 86c0 7-16 9-16 1s16-9 16-1M86 77c0 7-16 9-16 1s16-9 16-1"/></svg>' +
    '<p class="ln-title">Memory Diary</p><p class="ln-sub">Every song holds a story</p></div>' + bits;
  root.appendChild(cover);
  const end = setTimeout(() => cover.remove(), 3900);
  // a tap or a key press skips it
  const skip = () => { clearTimeout(end); cover.classList.add("ln-gone"); setTimeout(() => cover.remove(), 320); };
  cover.addEventListener("click", skip, { once: true });
  addEventListener("keydown", () => { if (cover.isConnected) skip(); }, { once: true });

  addEventListener("DOMContentLoaded", () => {
    /* the banner arrives as the cover swings away */
    const rise = (selector, delay, from) => {
      const node = document.querySelector(".diary-hero " + selector);
      if (node && node.animate) node.animate([from, { opacity: 1, translate: "0 0", scale: "1" }], { duration: 1100, delay, easing: "cubic-bezier(.2, 1.2, .35, 1)", fill: "backwards" });
    };
    rise(".eyebrow", 2350, { opacity: 0, translate: "0 -30px", scale: "1" });
    rise("h1", 2450, { opacity: 0, translate: "0 40px", scale: ".92" });
    rise(".lead", 2650, { opacity: 0, translate: "0 30px", scale: "1" });
    rise(".book-stage", 2800, { opacity: 0, translate: "0 90px", scale: ".7" });
    rise(".btn-row", 3100, { opacity: 0, translate: "0 30px", scale: ".9" });

    /* ---------- 2 and 3. the wall's drapes and the book's covers ---------- */
    const launch = (host, html, cls, margin, lasts) => {
      if (!host) return;
      const layer = document.createElement("div");
      layer.className = cls;
      layer.setAttribute("aria-hidden", "true");
      layer.innerHTML = html;
      host.appendChild(layer);
      const watch = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        layer.classList.add("ln-open");
        setTimeout(() => layer.remove(), lasts);
      }, { rootMargin: margin });
      watch.observe(host);
    };
    launch(document.querySelector(".wall"), '<span class="ln-drape"></span><span class="ln-drape"></span>', "ln-drapes", "0px 0px -40% 0px", 2600);
    launch(document.querySelector(".scrapbook"), '<span class="ln-door"></span><span class="ln-clasp">ML</span><span class="ln-door"></span>', "ln-doors", "0px 0px -35% 0px", 2300);
  });
})();
