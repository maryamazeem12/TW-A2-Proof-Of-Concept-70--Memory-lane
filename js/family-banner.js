/* =========================================================
   Memory Lane — FAMILY page top banner animations.
   Goes with css/family-banner.css. Loaded after js/family.js.
   ========================================================= */
(() => {
  const hall = document.querySelector(".gallery"), frames = document.getElementById("frames");
  if (!hall || !frames || document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !hall.animate || !("IntersectionObserver" in window)) return;

  /* ---------- 1. the banner opens in a widening circle ---------- */
  const far = Math.ceil(Math.hypot(hall.offsetWidth, hall.offsetHeight) / 2) + 20;
  const easing = "cubic-bezier(.6, 0, .25, 1)";
  hall.animate([{ clipPath: "circle(0px at 50% 50%)" }, { clipPath: `circle(${far}px at 50% 50%)` }], { duration: 1500, easing, fill: "backwards" });
  const ring = document.createElement("span");
  ring.className = "fb-ring";
  ring.setAttribute("aria-hidden", "true");
  hall.appendChild(ring);
  const size = (r) => ({ width: r * 2 + "px", height: r * 2 + "px", left: hall.offsetWidth / 2 - r + "px", top: hall.offsetHeight / 2 - r + "px" });
  ring.animate([size(0), size(far)], { duration: 1500, easing, fill: "both" }).onfinish = () => ring.remove();

  /* ---------- 2. records behind the portraits ---------- */
  function records() {
    frames.querySelectorAll(".frame-btn[data-id]").forEach((frame) => {
      if (frame.querySelector(".fb-record")) return;
      const pic = frame.querySelector(".pic");
      const d = Math.min(pic.offsetWidth, pic.offsetHeight) * .96;
      const record = document.createElement("span");
      record.className = "fb-record";
      record.setAttribute("aria-hidden", "true");
      record.innerHTML = "<i></i>";
      record.style.cssText = `width:${d}px;height:${d}px;left:${pic.offsetLeft + (pic.offsetWidth - d) / 2}px;top:${pic.offsetTop + (pic.offsetHeight - d) / 2}px`;
      frame.insertBefore(record, pic);
    });
  }
  setTimeout(records, 1400); // slide out once the banner has opened
  new MutationObserver(records).observe(frames, { childList: true });

  /* ---------- 3. a ribbon of music with notes gliding along it ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const staff = document.createElementNS(NS, "svg");
  staff.setAttribute("class", "fb-staff");
  staff.setAttribute("aria-hidden", "true");
  hall.appendChild(staff);
  const notes = ["♪", "♫", "♩", "♬", "♪", "♫"].map((mark, i) => {
    const note = document.createElement("span");
    note.className = "fb-note";
    note.setAttribute("aria-hidden", "true");
    note.textContent = mark;
    note.style.color = ["#7B1E24", "#9A6E22", "#B3434C"][i % 3];
    hall.appendChild(note);
    return note;
  });
  let guide, length = 0;
  function draw() {
    const pic = frames.querySelector(".pic");
    if (!pic) return;
    const w = hall.offsetWidth;
    // level with the middle of the portraits
    const top = pic.getBoundingClientRect().top - hall.getBoundingClientRect().top + pic.offsetHeight / 2 - 95;
    staff.style.top = top + "px";
    const wave = (lift) => `M -20 ${110 + lift} C ${w * .18} ${10 + lift} ${w * .34} ${180 + lift} ${w * .52} ${92 + lift} S ${w * .84} ${20 + lift} ${w + 20} ${96 + lift}`;
    staff.innerHTML = [-18, -9, 0, 9, 18].map((lift) => `<path pathLength="1" d="${wave(lift)}"/>`).join("");
    guide = document.createElementNS(NS, "path");
    guide.setAttribute("d", wave(0));
    length = guide.getTotalLength();
  }
  let running = false, seen = true;
  function glide(time) {
    if (!seen) { running = false; return; }
    const top = parseFloat(staff.style.top) || 0;
    notes.forEach((note, i) => {
      const at = ((time / 16000 + i / notes.length) % 1) * length;
      const p = guide.getPointAtLength(at);
      note.style.transform = `translate(${p.x - 8}px, ${top + p.y - 24 + Math.sin(time / 260 + i) * 6}px) rotate(${Math.sin(time / 400 + i * 2) * 14}deg)`;
    });
    requestAnimationFrame(glide);
  }
  const start = () => { if (!running && guide) { running = true; requestAnimationFrame(glide); } };
  setTimeout(() => {
    draw();
    if (!guide) return;
    staff.getBoundingClientRect();
    staff.classList.add("fb-drawn");
    notes.forEach((n, i) => setTimeout(() => n.classList.add("fb-on"), 900 + i * 200));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); }).observe(hall);
    start();
    let wait;
    addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(draw, 250); });
  }, 1600);
})();
