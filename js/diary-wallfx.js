/* =========================================================
   Memory Lane — MEMORY DIARY, memory wall extra animations.
   Goes with css/diary-wallfx.css.
   ========================================================= */
(() => {
  const wall = document.getElementById("wall");
  if (!wall || !Element.prototype.animate) return;
  if (document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ---------- 1. flowers bloom along each rope ---------- */
  const petals = (colour) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="23" cy="14" rx="6" ry="9" fill="${colour}" transform="rotate(${a} 23 23)"/>`).join("");
  const COLOURS = ["#D9737B", "#E8A0A0", "#C9545F"];
  const flower = (colour) => `<svg viewBox="0 0 46 46"><g fill="#93A066"><path d="M26 27 C 36 26 45 32 46 40 C 36 42 28 36 26 27Z"/><path d="M20 27 C 10 26 1 32 0 40 C 10 42 18 36 20 27Z"/></g>${petals(colour)}<circle cx="23" cy="23" r="5" fill="#E9BF6E"/></svg>`;

  const bloom = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("wf-bloomed");
    bloom.unobserve(e.target);
  }), { threshold: .2 });

  function plant(row) {
    const count = row.querySelectorAll(".bulb").length; // one flower between each pair of lights
    for (let i = 1; i < count; i++) {
      const x = i / count * 100, u = (x + 10) / 120;
      const el = document.createElement("span");
      el.className = "wf-flower";
      el.setAttribute("aria-hidden", "true");
      el.style.left = x + "%";
      el.style.top = 6 + 168 * u * (1 - u) + "px"; // the same curve as the twine
      el.style.setProperty("--wait", i * .22 + "s");
      el.innerHTML = flower(COLOURS[i % COLOURS.length]);
      row.appendChild(el);
    }
    bloom.observe(row);
  }

  /* ---------- 2 and 3. the photo turns over and a record slides out ---------- */
  let openId = null;

  function dress(card) {
    const entry = entries().find((e) => e.id === card.dataset.id);
    const photo = card.querySelector(".polaroid");
    if (!entry || !photo) return;
    const back = document.createElement("span");
    back.className = "wf-back";
    back.setAttribute("aria-hidden", "true");
    [["small", "The song was"], ["b", entry.song || "A favourite"], ["i", `felt ${String(entry.feeling || "happy").toLowerCase()}`], ["small", `${entry.who} · ${entry.decade}s`]].forEach(([tag, text]) => {
      const node = document.createElement(tag);
      node.textContent = text;
      back.appendChild(node);
    });
    photo.appendChild(back);
    const record = document.createElement("span");
    record.className = "wf-record";
    record.setAttribute("aria-hidden", "true");
    card.prepend(record);
    if (entry.id === openId) card.classList.add("wf-open", "wf-turned"); // the wall was redrawn
  }

  function turn(card, open) {
    card.classList.toggle("wf-open", open);
    card.querySelector(".polaroid").animate([{ scale: "1 1" }, { scale: "0 1.04", offset: .5 }, { scale: "1 1" }], { duration: 520, easing: "ease-in-out" });
    clearTimeout(card.wfTimer);
    card.wfTimer = setTimeout(() => card.classList.toggle("wf-turned", open), 260); // swap sides edge-on
  }

  function show(card) {
    const id = card ? card.dataset.id : null;
    if (id === openId) return;
    wall.querySelectorAll(".memory.wf-open").forEach((c) => turn(c, false));
    openId = id;
    if (card) turn(card, true);
  }

  document.addEventListener("pointerover", (e) => show(e.target.closest("#wall .memory")));
  // with a mouse, leaving the window turns the photo back too
  document.documentElement.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(null); });
  wall.addEventListener("focusin", (e) => show(e.target.closest(".memory")));

  function decorate() {
    wall.querySelectorAll(".rope-row").forEach((row) => { if (!row.querySelector(".wf-flower")) plant(row); });
    wall.querySelectorAll(".memory").forEach((card) => { if (!card.querySelector(".wf-back")) dress(card); });
  }
  decorate();
  new MutationObserver(decorate).observe(wall, { childList: true });
})();
