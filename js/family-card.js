/* =========================================================
   Memory Lane — FAMILY page listener card animations.
   Goes with css/family-card.css. Loaded after js/family.js.
   ========================================================= */
(() => {
  const stage = document.querySelector(".card-stage"), card = document.getElementById("card-form");
  if (!stage || !card || document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate || !("IntersectionObserver" in window)) return;
  const COLOURS = ["#9E2B32", "#D9707A", "#B9863A"];
  const make = (parent, cls, html = "") => {
    const node = document.createElement("span");
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = html;
    parent.appendChild(node);
    return node;
  };

  /* 1. the record, with the golden decade on its label */
  stage.classList.add("fc-stage");
  const decade = document.getElementById("s-decade");
  const record = make(stage, "fc-record", '<span class="fc-disc"><span class="fc-label"><b></b><small>GOLDEN</small></span></span>');
  const disc = record.querySelector(".fc-disc"), label = record.querySelector("b");
  label.textContent = decade.textContent;
  let shown = decade.textContent;
  new MutationObserver(() => {
    if (decade.textContent === shown) return;
    shown = label.textContent = decade.textContent;
    // the decade rolls over, and the record gives an extra twirl
    decade.animate([{ translate: "0 -18px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.2, 1.5, .4, 1)" });
    disc.animate([{ scale: "1" }, { scale: "1.14", offset: .4 }, { scale: "1" }], { duration: 700, easing: "ease-out" });
    disc.getAnimations().forEach((a) => { a.playbackRate = 5; setTimeout(() => { a.playbackRate = 1; }, 900); });
  }).observe(decade, { childList: true });

  /* 2. pressed flowers on two corners */
  const flower = (x, y, r, colour, delay) => `<g class="fc-bit" style="transform-origin:${x}px ${y}px;transition-delay:${delay}s" fill="${colour}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r * .6}" rx="${r * .48}" ry="${r * .62}" transform="rotate(${a} ${x} ${y})"/>`).join("")}<circle cx="${x}" cy="${y}" r="${r * .34}" fill="#F3CE7E"/></g>`;
  const leaf = (x, y, turn, delay) => `<g transform="rotate(${turn} ${x} ${y})"><path class="fc-bit" style="transform-origin:${x}px ${y}px;transition-delay:${delay}s" fill="#6B7A3A" d="M${x} ${y}c2-10 10-14 18-12c-2 9-9 14-18 12z"/></g>`;
  ["fc-top", "fc-low"].forEach((corner) => {
    make(card, "fc-sprig " + corner, '<svg width="92" height="92" viewBox="0 0 92 92">' +
      '<path class="fc-stem" pathLength="1" d="M24 24C44 14 62 16 84 8"/><path class="fc-stem" pathLength="1" d="M24 24C14 44 16 64 8 86"/>' +
      leaf(50, 17, -10, 1.3) + leaf(16, 52, 100, 1.4) + leaf(36, 30, 20, 1.2) +
      flower(24, 24, 14, COLOURS[0], 1.1) + flower(66, 13, 9, COLOURS[1], 1.6) + flower(13, 68, 9, COLOURS[2], 1.7) + "</svg>");
  });

  /* 3. the card is written out, line by line */
  function write() {
    card.querySelectorAll(".card-row").forEach((row, i) => {
      const nib = make(row, "fc-nib"), delay = 350 + i * 170;
      nib.animate([{ left: "0%", opacity: 1 }, { left: "100%", opacity: 0 }], { duration: 850, delay, easing: "ease-in-out", fill: "both" }).onfinish = () => nib.remove();
      row.animate([{ transform: "scaleX(0)", opacity: 1 }, { transform: "scaleX(1)", opacity: 1, offset: .55 }, { transform: "scaleX(1)", opacity: 0 }], { duration: 1500, delay, easing: "ease-in-out", pseudoElement: "::after" });
    });
    record.animate([{ translate: "70px 0", rotate: "-90deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 1100, delay: 200, easing: "cubic-bezier(.3, 1.3, .4, 1)" });
  }
  const watch = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    stage.classList.add("fc-out");
    write();
    // another listener's card: write it out again
    const number = document.getElementById("card-no");
    let current = number.textContent;
    new MutationObserver(() => { if (number.textContent !== current) { current = number.textContent; write(); } })
      .observe(document.getElementById("card-title"), { childList: true, characterData: true, subtree: true });
  }, { rootMargin: "0px 0px -25% 0px" });
  watch.observe(stage);

  /* 4. notes pop out when a favourite is picked */
  document.getElementById("c-loves").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-g]");
    if (!chip || chip.getAttribute("aria-pressed") !== "true") return;
    const c = chip.getBoundingClientRect(), k = card.getBoundingClientRect();
    ["♪", "♫", "♥︎", "♩", "✿"].forEach((mark, i) => {
      const note = make(card, "fc-note");
      note.textContent = mark;
      note.style.left = c.left - k.left + c.width / 2 - 6 + "px";
      note.style.top = c.top - k.top + "px";
      note.animate([{ translate: "0 0", scale: ".4", opacity: 1 }, { translate: `${(i - 2) * 26}px ${-46 - (i % 2) * 20}px`, scale: "1.2", rotate: `${(i - 2) * 18}deg`, opacity: 0 }], { duration: 950, easing: "cubic-bezier(.15, .7, .4, 1)", fill: "forwards" }).onfinish = () => note.remove();
    });
  });

  /* 5. a ribbon drops and the card tucks into its pocket when it is saved */
  const message = document.getElementById("card-msg");
  new MutationObserver(() => {
    if (!message.textContent.startsWith("Card saved") || card.querySelector(".fc-saved")) return;
    const ribbon = make(card, "fc-saved", "SAVED<br>&#10003;");
    card.animate([{ translate: "0 0" }, { translate: "0 46px", offset: .3 }, { translate: "0 46px", offset: .55 }, { translate: "0 -10px", offset: .8 }, { translate: "0 0" }], { duration: 1200, easing: "ease-in-out" });
    ribbon.animate([{ translate: "0 -100%", opacity: 0 }, { translate: "0 6px", opacity: 1, offset: .18 }, { translate: "0 0", opacity: 1, offset: .28 }, { translate: "0 0", opacity: 1, offset: .85 }, { translate: "0 -100%", opacity: 0 }], { duration: 2600, fill: "forwards" }).onfinish = () => ribbon.remove();
  }).observe(message, { childList: true });

  /* 6. the card tilts gently towards the pointer */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.transform = `perspective(1400px) rotateY(${((e.clientX - r.left) / r.width - .5) * 4}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 4}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  }
})();
