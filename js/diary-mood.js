/* =========================================================
   Memory Lane — MEMORY DIARY: the "How did it feel?" row.
   Goes with css/diary-mood.css. To switch off, remove both
   lines from diary.html.
   ========================================================= */
(() => {
  const row = document.getElementById("f-feel");
  if (!row) return;
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  // give each card its feeling's colour, and a place for the falling tear
  const dress = () => row.querySelectorAll(".mood").forEach((card) => {
    const colour = card.querySelector("i") && card.querySelector("i").style.getPropertyValue("--c");
    if (colour) card.style.setProperty("--mc", colour);
    if (card.dataset.v === "Tearful" && !card.querySelector(".dmo-tear")) {
      const tear = document.createElement("span");
      tear.className = "dmo-tear";
      tear.setAttribute("aria-hidden", "true");
      card.appendChild(tear);
    }
  });
  dress();
  new MutationObserver(dress).observe(row, { childList: true });
  if (calm) return;

  // colourful confetti bursts from the badge you pick
  row.addEventListener("click", (e) => {
    const card = e.target.closest(".mood");
    if (!card) return;
    const badge = card.querySelector("i");
    const colour = (badge && badge.style.getPropertyValue("--c")) || "#E3B86B";
    const r = badge.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const bit = document.createElement("span");
      bit.className = "dmo-bit";
      bit.setAttribute("aria-hidden", "true");
      bit.style.left = r.left + r.width / 2 + "px";
      bit.style.top = r.top + r.height / 2 + "px";
      bit.style.background = colour;
      bit.style.borderRadius = i % 2 ? "50%" : "2px";
      document.body.appendChild(bit);
      const a = (i / 16) * Math.PI * 2 + rand(-0.2, 0.2), d = rand(40, 95);
      bit.animate(
        [{ transform: "translate(-50%,-50%) scale(1) rotate(0)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 24}px)) scale(.3) rotate(${rand(-200, 200)}deg)`, opacity: 0 }],
        { duration: rand(700, 1100), easing: "cubic-bezier(.2,.7,.3,1)" }
      ).onfinish = () => bit.remove();
    }
    // the badge squashes and springs
    if (badge) badge.animate([{ scale: "1" }, { scale: "1.5 .7", offset: 0.25 }, { scale: ".8 1.25", offset: 0.55 }, { scale: "1" }], { duration: 600, easing: "ease-out" });
  });
})();
