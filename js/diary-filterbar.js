/* =========================================================
   Memory Lane — DIARY filter bar, vintage restyle (motion).
     needle   a red tuning needle glides to the chosen decade,
              with a moment of static on the dial
     stamp    the chosen listener ticket is stamped in
   Goes with css/diary-filterbar.css. To switch off, remove
   both lines from diary.html.
   ========================================================= */
(() => {
  const bar = document.querySelector(".diary-filters");
  if (!bar) return;
  bar.classList.add("fb-on");
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(bar).position === "static") bar.style.position = "relative";

  /* ---------- the tuning needle ---------- */
  const needle = document.createElement("span");
  needle.className = "fb-needle"; needle.setAttribute("aria-hidden", "true");
  bar.append(needle);
  let lastDec = null;
  const place = (tune) => {
    const dial = document.getElementById("filter-decade");
    const on = dial?.querySelector('.chip[aria-pressed="true"]');
    if (!dial || !on) { needle.style.opacity = "0"; return; }
    const b = bar.getBoundingClientRect(), d = dial.getBoundingClientRect(), c = on.getBoundingClientRect();
    needle.style.opacity = "1";
    needle.style.left = c.left - b.left + c.width / 2 + "px";
    needle.style.top = Math.max(d.top, c.top - 4) - b.top + 3 + "px";
    needle.style.height = Math.min(d.bottom - 6, c.bottom + 9) - Math.max(d.top, c.top - 4) - 3 + "px";
    const now = on.dataset.dec;
    if (tune && !calm && lastDec !== null && now !== lastDec) {
      dial.classList.remove("fb-tuning"); void dial.offsetWidth; dial.classList.add("fb-tuning");
      setTimeout(() => dial.classList.remove("fb-tuning"), 520);
    }
    lastDec = now;
  };

  /* ---------- the listener ticket is stamped in ---------- */
  let lastWho = null;
  const stamp = () => {
    const on = document.querySelector('#filter-who .chip[aria-pressed="true"]');
    const now = on?.dataset.who ?? null;
    if (on && !calm && on.animate && lastWho !== null && now !== lastWho) {
      on.animate([
        { transform: "scale(1.22) rotate(-5deg)", filter: "brightness(1.25)" },
        { transform: "scale(.94) rotate(1deg)", offset: .55 },
        { transform: "scale(1) rotate(0deg)", filter: "brightness(1)" }
      ], { duration: 520, easing: "cubic-bezier(.3, .7, .4, 1)" });
    }
    lastWho = now;
  };

  /* the diary redraws its chips on every choice, so watch the bar itself */
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; place(true); stamp(); });
  }).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
  addEventListener("resize", () => place(false));
  const settle = () => { place(false); stamp(); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(settle, 60)) : setTimeout(settle, 60);
  document.fonts?.ready.then(() => place(false));
  /* the bar animates in (and the page may still be settling), so check again shortly */
  [600, 1600, 3000].forEach((t) => setTimeout(() => place(false), t));
})();
