/* =========================================================
   Memory Lane — MEMORY DIARY top banner, extra animations.
   Goes with css/diary-hero.css. To switch off, remove both
   lines from diary.html.
   ========================================================= */
(() => {
  if (document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!Element.prototype.animate) return;

  const $ = (s) => document.querySelector(s);
  const hero = $(".diary-hero"), stage = $(".book-stage"), book = $(".book");
  if (!hero || !stage || !book) return;
  const make = (cls, parent, text) => {
    const el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 }).observe(stage);
  const active = () => visible && !document.hidden;
  hero.classList.add("dh-on");

  /* 1. window light that slowly drifts across the room */
  make("dh-window", hero);

  /* 2. the story writes itself onto the page, with a pen nib following */
  const lines = book.querySelector(".lines");
  if (lines) {
    const full = lines.textContent;
    lines.setAttribute("aria-label", full);
    lines.style.minHeight = lines.offsetHeight + "px"; // keep the page the same size while it types
    let timer = 0;
    const write = () => {
      clearInterval(timer);
      let i = 0;
      lines.textContent = "";
      const text = document.createTextNode("");
      const nib = make("dh-nib", lines, "✒");
      lines.insertBefore(text, nib);
      timer = setInterval(() => {
        i += 1;
        text.nodeValue = full.slice(0, i);
        if (i >= full.length) { clearInterval(timer); setTimeout(() => nib.remove(), 700); }
      }, 38);
    };
    setTimeout(write, 1700);
    book.addEventListener("click", () => setTimeout(write, 1300));
  }

  /* 3. the little chips and song tag pop in one by one */
  setTimeout(() => {
    book.querySelectorAll(".chip, .song-chip").forEach((chip, i) =>
      chip.animate([{ scale: 0, rotate: "-12deg" }, { scale: 1.25, rotate: "4deg", offset: 0.65 }, { scale: 1, rotate: "0deg" }], { duration: 600, delay: i * 180, easing: "ease-out", fill: "backwards" }));
  }, 2400);

  /* 4. music drifts out of the cassette */
  const cassette = $(".cassette-prop");
  function note() {
    if (!cassette || !active() || getComputedStyle(cassette).display === "none") return;
    const s = stage.getBoundingClientRect(), c = cassette.getBoundingClientRect();
    const n = make("dh-note", stage, ["♪", "♫", "♬", "♩"][Math.floor(rand(0, 4))]);
    n.style.left = c.left - s.left + rand(30, c.width - 30) + "px";
    n.style.top = c.top - s.top + "px";
    n.animate(
      [{ transform: "translate(0,0) scale(.4) rotate(0deg)", opacity: 0 }, { transform: `translate(${rand(-30, 30)}px,-60px) scale(1) rotate(${rand(-20, 20)}deg)`, opacity: 1, offset: 0.3 }, { transform: `translate(${rand(-60, 60)}px,-170px) scale(.8) rotate(${rand(-40, 40)}deg)`, opacity: 0 }],
      { duration: 3200, easing: "ease-out" }
    ).onfinish = () => n.remove();
  }
  setInterval(note, 1500);

  /* 5. the ticket is waved like it's being handed over */
  const ticket = $(".ticket");
  if (ticket) setInterval(() => {
    if (!active() || getComputedStyle(ticket).display === "none") return;
    ticket.animate([{ rotate: "-12deg" }, { rotate: "-20deg", offset: 0.25 }, { rotate: "-6deg", offset: 0.5 }, { rotate: "-16deg", offset: 0.75 }, { rotate: "-12deg" }], { duration: 1100, easing: "ease-in-out" });
  }, 6500);

  /* 6. a postmark is stamped on the corner of the book */
  const mark = make("dh-postmark", stage);
  mark.innerHTML = "<b>MEMORY LANE</b><i>★</i><b>1988</b>";
  function stamp() {
    if (!active()) return;
    mark.animate(
      [{ transform: "scale(2.8) rotate(-30deg)", opacity: 0 }, { transform: "scale(.92) rotate(-14deg)", opacity: 1, offset: 0.14 }, { transform: "scale(1) rotate(-14deg)", opacity: 0.85, offset: 0.2 }, { transform: "scale(1) rotate(-14deg)", opacity: 0.85, offset: 0.8 }, { transform: "scale(1) rotate(-14deg)", opacity: 0 }],
      { duration: 4200, easing: "ease-out" }
    );
  }
  setTimeout(stamp, 3200);
  setInterval(stamp, 9000);

  /* 7. the bookmark ribbon sways */
  const ribbon = $(".ribbon");
  if (ribbon) {
    ribbon.style.transformOrigin = "50% 0";
    ribbon.animate([{ rotate: "-4deg" }, { rotate: "5deg" }], { duration: 2600, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
  }

  /* 8. a page corner lifts when you point at the book */
  if (matchMedia("(hover: hover)").matches) {
    const corner = make("dh-curl", book);
    book.addEventListener("pointerenter", () => corner.classList.add("is-up"));
    book.addEventListener("pointerleave", () => corner.classList.remove("is-up"));
  }
})();
