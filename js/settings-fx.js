/* =========================================================
   Memory Lane — SETTINGS page: the rotary phone comes alive.
   Opening: the dial spins in, the cord and waves draw, the
   phone rings. Choosing a setting winds the dial and lets it
   spring back; switching one throws out stars.
   Goes with css/settings-fx.css. Loaded after js/settings.js.
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), wrap = document.querySelector(".dial-wrap"), dial = document.getElementById("dial");
  if (!page || !dial) return;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const make = (tag, cls, parent) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    parent.appendChild(node);
    return node;
  };

  /* bulbs round the dial */
  const bulbs = make("div", "se-bulbs", wrap);
  const COUNT = 42;
  for (let i = 0; i < COUNT; i++) {
    const a = (i / COUNT) * Math.PI * 2;
    make("i", "", bulbs).style.cssText = `left:${50 + 50 * Math.cos(a)}%; top:${50 + 50 * Math.sin(a)}%`;
  }

  /* drifting notes */
  const drift = make("div", "se-drift", page);
  ["♪", "♫", "✦", "♩", "♪", "✦", "♬", "♫", "✦", "♪", "♩", "✦"].forEach((mark, i) => {
    const note = make("span", "", drift);
    note.textContent = mark;
    // kept towards the two sides, clear of the dial
    const x = i % 2 ? 2 + (i * 7) % 24 : 74 + (i * 5) % 22;
    note.style.cssText = `left:${x}%; font-size:${16 + (i % 4) * 7}px; animation-duration:${11 + (i % 5) * 2}s; animation-delay:${-i * 1.7}s`;
  });

  if (still() || !dial.animate) return;

  /* rings of sound from the dial */
  function ring(times = 2) {
    for (let i = 0; i < times; i++) {
      const wave = make("span", "se-ring", wrap);
      const done = () => wave.remove();
      wave.animate([{ scale: 1, opacity: .85 }, { scale: 1.45, opacity: 0 }], { delay: i * 200, duration: 900, easing: "ease-out", fill: "both" }).finished.then(done, done);
    }
  }

  function stars(count = 24) {
    const colors = ["#FFD368", "#E3B86B", "#F4E6C8", "#E58A92"];
    for (let i = 0; i < count; i++) {
      const star = make("i", "se-star", wrap);
      star.style.background = colors[i % colors.length];
      const a = (i / count) * Math.PI * 2 + Math.random() * .3, far = dial.offsetWidth * (.42 + Math.random() * .3);
      const done = () => star.remove();
      star.animate([
        { translate: "0 0", rotate: "0deg", scale: .3, opacity: 1 },
        { translate: `${Math.cos(a) * far}px ${Math.sin(a) * far}px`, rotate: "220deg", scale: 1.2, opacity: 0 }
      ], { duration: 800 + Math.random() * 500, easing: "cubic-bezier(.15, .7, .4, 1)", fill: "forwards" }).finished.then(done, done);
    }
  }

  // wind the dial round and let it spring back, as on a real telephone
  function wind(turn) {
    const timing = { duration: 850, easing: "ease-in-out" };
    const turns = [0, turn, turn * -.1, 0];
    dial.animate(turns.map((t) => ({ rotate: t + "deg" })), timing);
    // the middle card and finger stop stay where they are
    const centre = dial.querySelector(".dial-centre");
    centre.animate(turns.map((t) => ({ rotate: -t + "deg" })), timing);
    const stop = dial.querySelector(".finger-stop");
    stop.style.transformOrigin = `${dial.offsetWidth / 2 - stop.offsetLeft}px ${dial.offsetHeight / 2 - stop.offsetTop}px`;
    stop.animate(turns.map((t) => ({ rotate: -t + "deg" })), timing);
  }

  dial.addEventListener("click", (e) => {
    const hole = e.target.closest(".hole");
    if (!hole) return;
    const angle = parseFloat(hole.style.getPropertyValue("--a")) || 0;
    // the further the hole is from the stop, the further the dial turns
    wind(20 + ((180 - angle + 360) % 360) / 8);
    setTimeout(() => ring(2), 500);
  });
  document.getElementById("centre").addEventListener("click", (e) => {
    if (!e.target.closest(".toggle, .seg button")) return;
    stars();
    ring(1);
  });

  /* ---------- the opening ---------- */
  const enter = (node, from, delay = 0, duration = 900, easing = "cubic-bezier(.2, 1.3, .35, 1)") =>
    node && node.animate([{ ...from, offset: 0 }], { delay, duration, easing, fill: "backwards" });

  enter(dial, { opacity: 0, rotate: "-540deg", scale: .15 }, 150, 1600, "cubic-bezier(.18, .9, .25, 1.08)");
  enter(bulbs, { opacity: 0, scale: 1.5 }, 1300);
  enter(document.querySelector(".side-notes"), { opacity: 0, translate: "90px 0" }, 1500);
  enter(document.querySelector(".settings-actions"), { opacity: 0, translate: "0 40px" }, 1700);

  const draw = (path, delay, duration) => {
    path.setAttribute("pathLength", "1");
    path.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], { delay, duration, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "backwards" });
  };
  const cord = document.getElementById("cordpath");
  if (cord) draw(cord, 1200, 2200);
  document.querySelectorAll(".stripes path").forEach((path, i) => draw(path, 300 + i * 220, 1800));

  // once the dial has landed, the telephone rings
  setTimeout(() => {
    wrap.querySelector(".dial").animate(["0deg", "-5deg", "5deg", "-4deg", "4deg", "-2deg", "0deg"].map((rotate) => ({ rotate })), { duration: 600 });
    ring(3);
    stars(30);
  }, 1800);

  // the flourish, after the heading has been split into words
  const sign = () => {
    const word = document.querySelector(".settings-page h1 em");
    if (!word || word.querySelector(".se-swash")) return;
    word.insertAdjacentHTML("beforeend", '<svg class="se-swash" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 22C60 6 130 4 190 14S270 26 296 6"/></svg>');
    word.querySelector(".se-swash").animate([{ clipPath: "inset(-50% 100% -50% 0)" }, { clipPath: "inset(-50% 0% -50% 0)" }], { delay: 1400, duration: 1100, easing: "ease-in-out", fill: "backwards" });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(sign, 0)); else setTimeout(sign, 0);
})();
