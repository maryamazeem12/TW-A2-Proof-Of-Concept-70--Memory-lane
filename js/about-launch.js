/* =========================================================
   Memory Lane — ABOUT page: the family section's launch.
   A comet climbs the sky and bursts into light, the heading
   rises out of it letter by letter, and three sparks fly down
   to open the portraits. Plays each time you come back to the
   section. Goes with css/about-launch.css. To switch off,
   remove both lines from about.html.
   ========================================================= */
(() => {
  const who = document.querySelector(".section.who"), grid = who?.querySelector(".who-grid");
  if (!grid || !Element.prototype.animate) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion")) return;
  who.classList.add("la-who");                       /* js/about-motion.js leaves the portraits to us */

  const eyebrow = who.querySelector(".eyebrow"), title = who.querySelector("h2");
  const cards = [...grid.querySelectorAll("figure")];
  [eyebrow, title, ...cards].forEach(el => el?.removeAttribute("data-reveal"));
  title.removeAttribute("data-split");
  title.classList.remove("split");

  /* one span per letter, keeping the gold italic words */
  const letters = text => text.split(" ").map(word => `<span class="la-word">${[...word].map(c => `<span class="la-ch">${c}</span>`).join("")}</span>`).join(" ");
  const em = title.querySelector("em")?.textContent.trim() || "", plain = title.textContent.replace(em, "").trim();
  title.setAttribute("aria-label", title.textContent.trim().replace(/\s+/g, " "));
  title.innerHTML = `<span aria-hidden="true">${letters(plain)} <em>${letters(em)}</em></span>`;
  const chars = [...title.querySelectorAll(".la-ch")];

  const stage = document.createElement("div");
  stage.className = "la-stage";
  stage.setAttribute("aria-hidden", "true");
  who.append(stage);

  const OUT = "cubic-bezier(.16, .84, .28, 1)";
  const parts = card => [card.querySelector(".pic"), card.querySelector(".num"), card.querySelector("h3"), card.querySelector(".note")];
  const everything = () => [eyebrow, ...chars, ...cards.flatMap(parts)].filter(Boolean);
  const run = (el, frames, delay, duration, easing = OUT) => {
    el.classList.remove("la-hide");
    el.animate(frames, { delay, duration, easing, fill: "backwards" });
  };
  const place = el => {
    const a = el.getBoundingClientRect(), b = who.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
  };

  /* temporary lights: each removes itself when its animation ends */
  const spark = (cls, frames, options) => {
    const dot = document.createElement("i");
    dot.className = cls;
    stage.append(dot);
    dot.animate(frames, { fill: "both", ...options }).onfinish = () => dot.remove();
  };
  /* a comet flies along a gentle curve, leaving a tail of fading embers */
  const comet = (from, to, delay, duration) => {
    const bend = { x: (from.x + to.x) / 2 - (to.y - from.y) * .28, y: (from.y + to.y) / 2 + (to.x - from.x) * .18 };
    const at = k => ({ x: (1 - k) ** 2 * from.x + 2 * (1 - k) * k * bend.x + k * k * to.x, y: (1 - k) ** 2 * from.y + 2 * (1 - k) * k * bend.y + k * k * to.y });
    for (let tail = 0; tail < 12; tail++) {
      const size = 1 - tail / 14;
      const frames = Array.from({ length: 13 }, (_, i) => {
        const p = at(i / 12);
        return { transform: `translate(${p.x}px, ${p.y}px) scale(${size})`, opacity: i === 0 || i === 12 ? 0 : 1 - tail / 13 };
      });
      spark("la-comet", frames, { delay: delay + tail * 22, duration, easing: "cubic-bezier(.5, 0, .3, 1)" });
    }
  };
  const burst = (at, delay, count, reach) => {
    const here = `translate(${at.x}px, ${at.y}px)`;
    spark("la-flash", [{ transform: `${here} scale(.1)`, opacity: 1 }, { transform: `${here} scale(1)`, opacity: 0 }], { delay, duration: 1100, easing: OUT });
    for (let i = 0; i < 3; i++) spark("la-ring", [{ transform: `${here} scale(.05)`, opacity: .9 }, { transform: `${here} scale(${1 + i * .45})`, opacity: 0 }], { delay: delay + i * 150, duration: 1500, easing: OUT });
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2 + Math.random() * .3, far = reach * (.35 + Math.random() * .65);
      const x = at.x + Math.cos(angle) * far, y = at.y + Math.sin(angle) * far * .65;
      spark("la-ember", [
        { transform: `${here} scale(1.4)`, opacity: 1 },
        { transform: `translate(${x}px, ${y}px) scale(.8)`, opacity: .85, offset: .7 },
        { transform: `translate(${x}px, ${y + 30}px) scale(0)`, opacity: 0 }
      ], { delay, duration: 1100 + Math.random() * 800, easing: OUT });
    }
  };

  /* a portrait opens upwards out of the light */
  const openCard = (card, delay) => {
    const [pic, num, name, note] = parts(card);
    run(pic, [{ clipPath: "inset(100% -20px -20px -20px)", transform: "translateY(50px)", filter: "brightness(2.6) saturate(.3)" },
      { clipPath: "inset(-20px -20px -20px -20px)", transform: "translateY(0)", filter: "brightness(1) saturate(1)" }], delay, 1300);
    const img = pic.querySelector("img");
    img.animate([{ scale: 1.4 }, { scale: 1 }], { delay, duration: 2000, easing: OUT, fill: "backwards" });
    run(num, [{ opacity: 0, scale: 0, rotate: "-180deg" }, { opacity: 1, scale: 1, rotate: "0deg" }], delay + 700, 800, "cubic-bezier(.3, 1.6, .5, 1)");
    run(name, [{ opacity: 0, translate: "0 24px", letterSpacing: ".3em" }, { opacity: 1, translate: "0 0", letterSpacing: "0em" }], delay + 850, 900);
    run(note, [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], delay + 1050, 800);
  };

  const ORDER = [1, 0, 2];                            /* the middle portrait first */
  const narrow = matchMedia("(max-width: 800px)");
  let played = false, waiting = null;
  const launch = () => {
    played = true;
    const centre = place(title), w = who.clientWidth;
    comet({ x: w * .06, y: Math.min(who.clientHeight, innerHeight) * .95 }, centre, 0, 900);
    burst(centre, 880, w < 700 ? 36 : 70, Math.min(w * .5, 520));
    if (eyebrow) run(eyebrow, [{ opacity: 0, letterSpacing: "1.4em" }, { opacity: 1, letterSpacing: ".5em" }], 1000, 1000);
    chars.forEach((c, i) => run(c, [
      { opacity: 0, translate: "0 40px", rotate: "14deg", textShadow: "0 0 30px #FFE3A6" },
      { opacity: 1, translate: "0 0", rotate: "0deg", textShadow: "0 0 22px #FFE3A6", offset: .65 },
      { opacity: 1, translate: "0 0", rotate: "0deg", textShadow: "0 0 0 transparent" }
    ], 1000 + i * 45, 900));
    if (narrow.matches) {
      /* on a phone the portraits are stacked, so each opens as it arrives on screen */
      waiting = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        waiting.unobserve(entry.target);
        openCard(entry.target, 300);
      }), { threshold: .2 });
      setTimeout(() => cards.forEach(card => waiting?.observe(card)), 1200);
      return;
    }
    ORDER.forEach((n, step) => {
      const card = cards[n];
      if (!card) return;
      const start = 1700 + step * 260;
      comet(centre, place(card.querySelector(".pic")), start - 250, 650);
      burst(place(card.querySelector(".pic")), start + 380, 18, 190);
      openCard(card, start + 300);
    });
  };
  const reset = () => {
    played = false;
    waiting?.disconnect();
    waiting = null;
    stage.textContent = "";
    everything().forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.classList.add("la-hide"); });
  };

  reset();
  new IntersectionObserver(([entry]) => {
    const share = entry.intersectionRect.height / Math.min(innerHeight, entry.boundingClientRect.height);
    if (!entry.isIntersecting) reset();
    else if (!played && share > .55) launch();
  }, { threshold: Array.from({ length: 41 }, (_, i) => i / 40) }).observe(who);
})();
