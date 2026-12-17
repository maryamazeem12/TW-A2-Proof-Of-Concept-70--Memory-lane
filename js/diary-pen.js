/* =========================================================
   Memory Lane — MEMORY DIARY: the pen writes your changes
   onto the right-hand page, plus a few more gentle touches.
   Goes with css/diary-pen.css. To switch off, remove both
   lines from diary.html.
   ========================================================= */
(() => {
  if (document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!Element.prototype.animate) return;

  const $ = (s) => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const form = $("#memory-form"), book = $(".scrapbook"), origPen = $(".write .pen");
  if (!form || !book) return;

  const make = (cls, parent, text) => {
    const el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  };

  /* ---------- 1. a pen that flies over and writes on the page ---------- */
  const pen = document.createElement("div");
  pen.className = "dp-pen";
  pen.setAttribute("aria-hidden", "true");
  pen.innerHTML = '<svg viewBox="0 0 300 40"><rect x="70" y="8" width="190" height="24" rx="12" fill="#2B1B10"/><rect x="200" y="8" width="14" height="24" fill="#B8893E"/><rect x="230" y="12" width="70" height="4" rx="2" fill="#B8893E"/><path d="M70 10 L20 20 L70 30Z" fill="#B8893E"/><path d="M28 18 L20 20 L28 22Z" fill="#5A1418"/></svg>';
  // the pen lives in a layer that clips it, so it can never make the page scroll sideways
  const layer = document.createElement("div");
  layer.className = "dp-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.appendChild(pen);
  document.body.appendChild(layer);
  const NIB = 16; // the tip sits 16px in from the pen's corner
  let writing = false, timer = 0, scribble = null, at = { x: 0, y: 0 };

  const nibOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX + r.width * rand(0.3, 0.7), y: r.top + scrollY + r.height * 0.72 };
  };
  const home = () => {
    // where the pen normally rests (the original, drawn on the corner of the book)
    if (origPen && getComputedStyle(origPen).display !== "none") {
      const r = origPen.getBoundingClientRect();
      return { x: r.left + scrollX + r.width / 2 - 97.7 * (r.width / 240), y: r.top + scrollY + r.height / 2 + 35.6 * (r.width / 240) };
    }
    return { x: scrollX + innerWidth - 150, y: at.y + 90 };
  };
  const place = (p, ms) => {
    at = p;
    pen.style.transitionDuration = ms + "ms";
    pen.style.translate = `${p.x - NIB}px ${p.y - NIB}px`;
  };

  function dot(p) {
    const d = make("dp-dot", document.body);
    d.style.left = p.x + "px";
    d.style.top = p.y + "px";
    d.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 0.85 }, { transform: "translate(-50%,-30%) scale(.3)", opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => d.remove();
  }

  function goHome() {
    writing = false;
    if (scribble) { scribble.cancel(); scribble = null; }
    place(home(), 800);
    setTimeout(() => {
      if (writing) return;
      pen.style.opacity = 0;
      pen.style.display = "none"; // out of the page, so it can never make it wider
      if (origPen) origPen.style.visibility = "";
    }, 820);
  }

  function writeOn(target, { reveal = true } = {}) {
    if (!target) return;
    clearTimeout(timer);
    layer.style.height = document.documentElement.scrollHeight + "px";
    const to = nibOf(target);
    if (!writing) {
      writing = true;
      const start = home();
      pen.style.display = "";
      pen.style.transition = "none";
      place(start, 0);
      pen.getBoundingClientRect(); // apply the start position before moving
      pen.style.transition = "";
      pen.style.opacity = 1;
      if (origPen) origPen.style.visibility = "hidden";
    }
    place(to, writing && pen.style.opacity === "1" ? 650 : 0);

    // the writing hand: small quick strokes
    if (scribble) scribble.cancel();
    scribble = pen.firstElementChild.animate(
      [{ translate: "0 0" }, { translate: "-10px 2px" }, { translate: "6px -2px" }, { translate: "-14px 1px" }, { translate: "4px 3px" }, { translate: "0 0" }],
      { duration: 520, delay: 650, iterations: Infinity, easing: "ease-in-out" }
    );
    const inkTimer = setInterval(() => { if (writing) dot({ x: at.x + rand(-26, 26), y: at.y + rand(-2, 5) }); else clearInterval(inkTimer); }, 130);

    // the words appear along the line as the pen passes
    if (reveal) target.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 750, delay: 600, easing: "ease-out", fill: "backwards" });
    target.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.25) drop-shadow(0 0 6px rgba(184,137,62,.8))", offset: 0.3 }, { filter: "brightness(1)" }], { duration: 1400, delay: 600 });

    timer = setTimeout(() => { clearInterval(inkTimer); goHome(); }, 2200);
  }

  const byId = (id) => document.getElementById(id);
  form.addEventListener("input", (e) => {
    const map = { "f-text": "p-caption", "f-song": "p-song" };
    if (map[e.target.id]) writeOn(byId(map[e.target.id]), { reveal: !writing });
  });
  ["f-who", "f-decade"].forEach((id) => byId(id).addEventListener("click", (e) => { if (e.target.closest("[data-v]")) writeOn(byId("p-meta")); }));
  byId("f-feel").addEventListener("click", (e) => { if (e.target.closest("[data-v]")) writeOn(byId("p-feel"), { reveal: false }); });
  byId("use-song").addEventListener("click", () => setTimeout(() => writeOn(byId("p-song")), 60));
  byId("f-photo").addEventListener("change", () => setTimeout(() => writeOn(byId("p-photo"), { reveal: false }), 400));

  /* ---------- 2. small hearts and notes rise when you point at a memory ---------- */
  const wall = $("#wall");
  if (wall && matchMedia("(hover: hover)").matches) {
    wall.addEventListener("pointerover", (e) => {
      const card = e.target.closest(".memory");
      if (!card || card.contains(e.relatedTarget)) return;
      const r = card.getBoundingClientRect();
      for (let i = 0; i < 4; i++) {
        const h = make("dp-heart", document.body, ["♥︎", "♪", "✦", "♥︎"][i]);
        h.style.left = r.left + scrollX + rand(0.15, 0.85) * r.width + "px";
        h.style.top = r.top + scrollY + r.height * 0.9 + "px";
        h.animate(
          [{ transform: "translate(0,0) scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${rand(-26, 26)}px,${-rand(90, 170)}px) scale(1.1) rotate(${rand(-30, 30)}deg)`, opacity: 0 }],
          { duration: rand(1400, 2100), delay: i * 130, easing: "ease-out", fill: "backwards" }
        ).onfinish = () => h.remove();
      }
    });
  }

  /* ---------- 3. the preview photo tilts towards your mouse ---------- */
  const polaroid = $(".preview .polaroid");
  if (polaroid && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const box = $(".preview");
    box.addEventListener("pointermove", (e) => {
      const r = polaroid.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      polaroid.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`;
    });
    box.addEventListener("pointerleave", () => { polaroid.style.transform = ""; });
  }

  /* ---------- 4. the wax seal is pressed down when you save ---------- */
  const wax = $(".write .wax");
  form.addEventListener("submit", () => {
    if (!wax) return;
    wax.animate([{ scale: 1 }, { scale: 0.65, offset: 0.35 }, { scale: 1.25, offset: 0.6 }, { scale: 1 }], { duration: 700, easing: "ease-out" });
    const r = wax.getBoundingClientRect();
    const ring = make("dp-press", document.body);
    ring.style.left = r.left + scrollX + r.width / 2 + "px";
    ring.style.top = r.top + scrollY + r.height / 2 + "px";
    ring.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(3.2)", opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => ring.remove();
  });
})();
