/* =========================================================
   Memory Lane — FAMILY page top banner: the portraits turn
   slowly on a gold ring. Goes with css/family-wheel.css.
   Loaded after js/family.js and js/family-remove.js.
   ========================================================= */
(() => {
  const frames = document.getElementById("frames");
  if (!frames || document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  frames.classList.add("fcw");

  const TURN = Math.PI * 2;
  let angle = 0;          // how far the ring has turned
  let target = null;      // where it is heading, when someone was chosen
  let holdUntil = 0;      // stay still until this time
  let hovering = false, seen = true, running = false, last = 0;

  const items = () => [...frames.querySelectorAll(".frame-btn")];

  // turn the shortest way until this portrait is at the front
  function bringForward(frame) {
    const list = items(), i = list.indexOf(frame);
    if (i < 0) return;
    const wanted = -(i / list.length) * TURN;
    target = angle + Math.atan2(Math.sin(wanted - angle), Math.cos(wanted - angle));
  }

  function layout() {
    const list = items();
    if (!list.length) return;
    let ring = frames.querySelector(".fcw-ring");
    if (!ring) { ring = document.createElement("span"); ring.className = "fcw-ring"; ring.setAttribute("aria-hidden", "true"); frames.appendChild(ring); }

    const width = frames.clientWidth, phone = width < 600;
    const widest = Math.max(...list.map((f) => f.offsetWidth)), tallest = Math.max(...list.map((f) => f.offsetHeight));
    const rx = Math.max(80, Math.min(440, width / 2 - widest * (phone ? .36 : .52)));
    const ry = phone ? 42 : 58;
    // the hidden cords above each portrait take no room on the ring
    const cords = list[0].querySelector(".pic").offsetTop;
    const height = (tallest - cords) * 1.06 + 40;
    const floor = height - 14 - ry; // the middle of the ring
    frames.style.height = height + "px";
    ring.style.cssText = `left:${width / 2 - rx}px;top:${floor - ry}px;width:${rx * 2}px;height:${ry * 2}px`;

    let front = null, best = -2;
    list.forEach((frame, i) => {
      const a = angle + (i / list.length) * TURN;
      const depth = Math.cos(a), near = (depth + 1) / 2; // 1 at the front, 0 at the back
      const x = width / 2 + Math.sin(a) * rx, y = floor + depth * ry;
      const size = (phone ? .5 : .62) + near * (phone ? .5 : .44);
      frame.style.left = x - frame.offsetWidth / 2 + "px";
      frame.style.top = y - frame.offsetHeight + "px";
      frame.style.scale = size;
      frame.style.zIndex = Math.round(near * 100) + 1;
      frame.style.filter = near > .9 ? "" : `saturate(${.55 + near * .45}) opacity(${.5 + near * .5})`;
      if (depth > best) { best = depth; front = frame; }

      // the delete button rides along with its portrait
      const drop = frame.dataset.id && frames.querySelector(`.fr-drop[data-drop="${frame.dataset.id}"]`);
      if (!drop) return;
      const pic = frame.querySelector(".pic");
      drop.style.left = x + (pic.offsetLeft + pic.offsetWidth - frame.offsetWidth / 2) * size - 30 + "px";
      drop.style.top = y + (pic.offsetTop - frame.offsetHeight) * size - 8 + "px";
      drop.style.zIndex = Math.round(near * 100) + 2;
      drop.style.visibility = depth > .2 ? "" : "hidden";
    });
    list.forEach((f) => f.classList.toggle("fcw-front", f === front));
  }

  function step(time) {
    if (!seen) { running = false; return; }
    const passed = Math.min(64, time - last || 16);
    last = time;
    if (target !== null) {
      angle += (target - angle) * Math.min(1, passed / 220);
      if (Math.abs(target - angle) < .002) { angle = target; target = null; holdUntil = time + 6000; }
    } else if (!hovering && time > holdUntil) {
      angle -= (passed / 32000) * TURN; // one full turn in 32 seconds
    }
    layout();
    requestAnimationFrame(step);
  }
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } };

  // family.js redraws the portraits from scratch after a change: keep the chosen one in front
  let chosen = "";
  function settle() {
    const frame = frames.querySelector('.frame-btn[aria-pressed="true"]');
    layout();
    if (!frame || frame.dataset.id === chosen) return;
    chosen = frame.dataset.id;
    bringForward(frame);
  }
  new MutationObserver((changes) => {
    if (changes.some((c) => [...c.addedNodes].some((n) => n.classList && n.classList.contains("frame-btn")))) settle();
  }).observe(frames, { childList: true });

  // hold still while someone is pointing or tabbing around
  frames.addEventListener("pointerover", (e) => { hovering = !!e.target.closest(".frame-btn, .fr-drop"); });
  frames.addEventListener("pointerleave", () => { hovering = false; });
  frames.addEventListener("focusin", (e) => { const f = e.target.closest(".frame-btn"); if (f && f.matches(":focus-visible")) bringForward(f); });
  frames.addEventListener("click", (e) => { const f = e.target.closest(".frame-btn[data-id]"); if (f) bringForward(f); });

  chosen = (frames.querySelector('.frame-btn[aria-pressed="true"]') || {}).dataset?.id || "";
  const first = frames.querySelector('.frame-btn[aria-pressed="true"]');
  if (first) { bringForward(first); angle = target; target = null; }
  holdUntil = performance.now() + 5000;
  layout();
  addEventListener("load", layout);
  addEventListener("resize", () => setTimeout(layout, 0));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); }).observe(frames);
})();
