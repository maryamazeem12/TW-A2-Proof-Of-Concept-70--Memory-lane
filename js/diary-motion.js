/* =========================================================
   Memory Lane — MEMORY DIARY animations.
   Goes with css/diary-motion.css. To switch off, remove both
   lines from diary.html.
   ========================================================= */
(() => {
  if (document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!Element.prototype.animate) return;

  const $ = (s) => document.querySelector(s);
  const make = (cls, parent, text) => {
    const el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const once = (el, fn, threshold = 0.3) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };
  document.documentElement.classList.add("dm-on");

  /* ---------- 1. the diary flips through its pages ---------- */
  const book = $(".book"), stage = $(".book-stage"), hero = $(".diary-hero");
  hero.classList.add("dm-hero");

  function flip(delay) {
    if (innerWidth <= 600) return; // the book is a single column on phones
    const page = make("dm-page", book);
    page.animate(
      [
        { transform: "perspective(1400px) rotateY(0deg)", filter: "brightness(1)" },
        { transform: "perspective(1400px) rotateY(-90deg)", filter: "brightness(.82)", offset: 0.5 },
        { transform: "perspective(1400px) rotateY(-180deg)", filter: "brightness(1)" },
      ],
      { duration: 1000, delay, easing: "ease-in-out", fill: "backwards" }
    ).onfinish = () => page.remove();
  }

  /* ---------- 2. memories fly up out of the book ---------- */
  const PHOTOS = ["mem-wedding", "mem-dance", "mem-living", "mem-picnic", "mem-bonfire", "mem-concert", "mem-baking"];
  let next = 0;
  function flyOut(delay) {
    const snap = make("dm-snap", stage);
    const img = new Image();
    img.src = `images/${PHOTOS[next++ % PHOTOS.length]}.jpg`;
    img.alt = "";
    snap.appendChild(img);
    const side = next % 2 ? -1 : 1;
    // out to the sides, so the headline stays readable
    const far = side * rand(0.52, 0.8) * stage.clientWidth;
    const up = rand(40, 150);
    snap.animate(
      [
        { transform: "translate(0,0) scale(.1) rotate(0deg)", opacity: 0 },
        { transform: `translate(${far * 0.6}px,${-up}px) scale(1) rotate(${side * 14}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${far * 0.85}px,${-up - 20}px) scale(1) rotate(${side * 6}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(${far}px,${-up - 90}px) scale(.85) rotate(${side * 22}deg)`, opacity: 0 },
      ],
      { duration: 3600, delay, easing: "ease-out", fill: "both" }
    ).onfinish = () => snap.remove();
  }
  const burst = () => { flip(0); flip(220); flip(440); for (let i = 0; i < 5; i++) flyOut(300 + i * 220); };

  let heroSeen = true;
  new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; }, { threshold: 0.3 }).observe(stage);
  setTimeout(burst, 900);
  setInterval(() => { if (heroSeen && !document.hidden) { flip(0); flyOut(350); } }, 4200);
  book.addEventListener("click", burst);

  /* ---------- 3. snapshots drop onto the line, flash, and develop ---------- */
  const shown = new Set();
  let order = 0, reset;
  const wallWatch = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const card = e.target;
    wallWatch.unobserve(card);
    shown.add(card.dataset.id);
    card.classList.remove("dm-waiting");
    const wait = order++ * 260;
    clearTimeout(reset);
    reset = setTimeout(() => { order = 0; }, 200);

    card.animate(
      [{ translate: "0 -120px", opacity: 0 }, { translate: "0 14px", opacity: 1, offset: 0.65 }, { translate: "0 -6px", offset: 0.82 }, { translate: "0 0", opacity: 1 }],
      { duration: 900, delay: wait, easing: "ease-out", fill: "backwards" }
    );
  }), { threshold: 0.35 });

  const wall = $("#wall");
  const hangUp = () => wall.querySelectorAll(".memory").forEach((card) => {
    if (shown.has(card.dataset.id)) return;
    card.classList.add("dm-waiting");
    wallWatch.observe(card);
  });
  hangUp();
  new MutationObserver(hangUp).observe(wall, { childList: true });

  /* ---------- 4. "Dear diary…" writes itself ---------- */
  const dear = $(".write .dear");
  if (dear) {
    dear.classList.add("dm-ink");
    once($(".write"), () => dear.classList.add("dm-written"), 0.15);
  }

  /* ---------- 5. the page you are writing comes alive ---------- */
  const preview = $(".preview .polaroid"), sticker = $("#p-feel"), pen = $(".write .pen");

  function sparks(from, symbols, count) {
    const r = from.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const s = make("dm-spark", document.body, symbols[i % symbols.length]);
      s.style.left = r.left + r.width / 2 + "px";
      s.style.top = r.top + r.height / 2 + "px";
      const a = rand(0, Math.PI * 2), d = rand(50, 130);
      s.animate(
        [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.3) rotate(${rand(-90, 90)}deg)`, opacity: 0 }],
        { duration: rand(700, 1200), easing: "cubic-bezier(.2,.7,.3,1)" }
      ).onfinish = () => s.remove();
    }
  }

  let lastInk = 0;
  $("#memory-form").addEventListener("input", () => {
    if (Date.now() - lastInk < 220) return;
    lastInk = Date.now();
    sparks($("#p-caption"), ["✦", "♪", "♥︎"], 2);
    if (pen) pen.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "-14px -7px", rotate: "-4deg" }, { translate: "8px 0", rotate: "2deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 300 });
  });

  const FEEL = { Joyful: ["☀", "✦"], Tearful: ["✧"], Peaceful: ["❀", "✿"], Laughing: ["♪", "✦"] };
  $("#f-feel").addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    // the mood sticker is stamped onto the page
    sticker.animate([{ scale: 2.6, opacity: 0 }, { scale: 0.85, opacity: 1, offset: 0.6 }, { scale: 1 }], { duration: 480, easing: "ease-in" });
    setTimeout(() => sparks(sticker, FEEL[b.dataset.v] || ["✦"], 12), 290);
  });

  const spin = () => preview.animate(
    [{ transform: "perspective(900px) rotateY(0deg)" }, { transform: "perspective(900px) rotateY(360deg)" }],
    { duration: 800, easing: "cubic-bezier(.3,.7,.2,1)" }
  );
  ["#f-decade", "#f-who"].forEach((id) => $(id).addEventListener("click", (e) => { if (e.target.closest("[data-v]")) spin(); }));
})();
