/* =========================================================
   Memory Lane — FAMILY page: one entrance for each section.
     banner  — a radio dial tunes in, then splits open
     card    — flies in spinning, then petals burst
     privacy — a keepsake envelope opens
   (The footer's entrance is in js/footer-launch.js, on every page.)
   Goes with css/family-launch.css. Loaded last.
   ========================================================= */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  if (still || !("IntersectionObserver" in window) || !Element.prototype.animate) return;

  /* banner: an old film countdown, then a circle opens onto the stage */
  const hall = document.querySelector(".gallery");
  if (hall) {
    // hold the banner's own opening until the circle starts to open
    const held = hall.getAnimations({ subtree: true }).filter((a) => /^hr-/.test(a.animationName || ""));
    held.forEach((a) => { a.pause(); a.currentTime = 0; });

    // the dial stops on the chosen listener's golden decade
    const person = ML.currentListener();
    const decade = person ? ML.goldenYears(person.birth).decade : 1960;
    const at = (year) => Math.max(3, Math.min(97, ((year - 1935) / 70) * 100));
    const years = [1940, 1950, 1960, 1970, 1980, 1990, 2000];
    const scale = years.map((y) => `<span class="la-year${y === decade ? " la-hit" : ""}" style="left:${at(y)}%">${y}</span>`).join("");
    const half = '<div class="la-half"></div>';

    const radio = document.createElement("div");
    radio.className = "la-radio";
    radio.setAttribute("aria-hidden", "true");
    radio.innerHTML = half + half +
      `<div class="la-set"><p>Turn the dial. Travel back in time.</p><div class="la-scale">${scale}<i class="la-needle"></i></div><b>the ${decade}s</b></div>`;
    hall.appendChild(radio);

    // needle hunts along the dial, overshoots, then settles
    const stop = (x) => ({ left: x + "%" });
    const hunt = radio.querySelector(".la-needle").animate(
      [stop(3), stop(94), stop(at(decade) - 9), stop(at(decade) + 4), stop(at(decade))],
      { duration: 1900, delay: 200, easing: "ease-in-out", fill: "both" });

    const open = () => {
      held.forEach((a) => a.play());
      const done = () => radio.remove();
      const slow = { duration: 1300, easing: "cubic-bezier(.75, 0, .2, 1)", fill: "forwards" };
      const [top, bottom] = radio.querySelectorAll(".la-half");
      radio.querySelector(".la-set").animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }], { duration: 450, fill: "forwards" });
      top.animate([{ translate: "0 0" }, { translate: "0 -102%" }], slow);
      bottom.animate([{ translate: "0 0" }, { translate: "0 102%" }], slow).finished.then(done, done);
    };

    // once the needle settles the decade lights up, then the set opens
    hunt.finished.then(() => {
      radio.classList.add("la-tuned");
      setTimeout(open, 800);
    }, open);
  }

  // hides the parts until the target scrolls into view, then plays once
  function launch(target, parts, play, margin = 8) {
    parts = parts.filter(Boolean);
    if (!target || !parts.length) return;
    parts.forEach((p) => p.classList.add("la-wait"));
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      parts.forEach((p) => p.classList.remove("la-wait"));
      play(parts);
    }, { rootMargin: `0px 0px -${margin}% 0px` });
    watch.observe(target);
  }

  // one entrance: starts at `from`, ends wherever the page already puts it
  const enter = (node, from, delay = 0, duration = 900, easing = "cubic-bezier(.2, 1.3, .35, 1)") =>
    node && node.animate([{ ...from, offset: 0 }], { delay, duration, easing, fill: "backwards" });

  // paper petals and gold flecks flung out from a point inside `host`
  function burst(host, x, y, count = 34) {
    const colors = ["#D9532C", "#E9BE62", "#A12A33", "#E58A92", "#6E7F3F", "#155A60"];
    for (let i = 0; i < count; i++) {
      const bit = document.createElement("i");
      bit.className = "la-petal";
      bit.setAttribute("aria-hidden", "true");
      bit.style.cssText = `left:${x}px; top:${y}px; background:${colors[i % colors.length]}`;
      host.appendChild(bit);
      const angle = (i / count) * Math.PI * 2 + Math.random() * .4;
      const reach = 110 + Math.random() * 190;
      const dx = Math.cos(angle) * reach, dy = Math.sin(angle) * reach * .75;
      const done = () => bit.remove();
      bit.animate([
        { translate: "0 0", rotate: "0deg", scale: .3, opacity: 1 },
        { translate: `${dx}px ${dy}px`, rotate: "260deg", scale: 1, opacity: 1, offset: .55 },
        { translate: `${dx * 1.15}px ${dy + 120}px`, rotate: "480deg", scale: .7, opacity: 0 }
      ], { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(.15, .7, .4, 1)", fill: "forwards" }).finished.then(done, done);
    }
  }

  /* listener card: the heading rises, the card flies in spinning, petals burst */
  const card = document.querySelector(".card-section");
  if (card) {
    const head = card.querySelector(".container");
    launch(head, [...head.querySelectorAll(".eyebrow, h2, .note")], (parts) =>
      parts.forEach((p, i) => enter(p, { opacity: 0, translate: "0 50px", scale: .8 }, i * 180)));

    const stage = card.querySelector(".card-stage");
    const q = (s) => card.querySelector(s);
    launch(stage, [stage, q(".mr-line"), q(".btn-row")], () => {
      enter(q("#card-form"), { opacity: 0, translate: "0 260px", scale: .35, transform: "perspective(1100px) rotateY(-360deg) rotateZ(-16deg)" }, 0, 1500, "cubic-bezier(.18, .9, .25, 1.12)");
      enter(q(".pocket"), { opacity: 0, translate: "0 180px" }, 500);
      enter(q(".fc-record"), { opacity: 0, translate: "-320px 0" }, 1000, 1100);
      enter(q(".clip-photo"), { opacity: 0, translate: "60px -240px", rotate: "40deg" }, 1250);
      enter(q(".stamp"), { opacity: 0, scale: 3.6 }, 1700, 450, "cubic-bezier(.6, 0, 1, .5)");
      enter(q(".mr-line"), { opacity: 0, scale: "0 1" }, 1600);
      enter(q(".btn-row"), { opacity: 0, translate: "0 40px" }, 1850);
      // as the card lands
      setTimeout(() => burst(stage, stage.clientWidth / 2, stage.clientHeight * .4), 1150);
    }, 30);
  }

  /* privacy: a sealed keepsake envelope that opens onto the promises */
  const privacy = document.querySelector(".privacy");
  if (privacy) {
    const q = (s) => privacy.querySelector(s);
    const envelope = document.createElement("div");
    envelope.className = "la-envelope";
    envelope.setAttribute("aria-hidden", "true");
    envelope.innerHTML = '<i class="la-bottom"></i><i class="la-leftflap"></i><i class="la-rightflap"></i><i class="la-top"></i>' +
      '<span class="la-stamp"><b>ML</b><small>Kept for family</small></span>';
    privacy.appendChild(envelope);

    launch(privacy, [envelope], () => {
      const part = (s) => envelope.querySelector(s);
      const away = (node, to, delay, duration = 900) =>
        node.animate([{ ...to, offset: 1 }], { delay, duration, easing: "cubic-bezier(.7, 0, .25, 1)", fill: "forwards" });
      // the seal beats twice, breaks, then the flaps fold back one by one
      part(".la-stamp").animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 900 });
      away(part(".la-stamp"), { scale: 2.2, rotate: "25deg", opacity: 0 }, 900, 500);
      away(part(".la-top"), { transform: "perspective(1200px) rotateX(100deg)", opacity: 0 }, 1150);
      away(part(".la-leftflap"), { translate: "-52% 0" }, 1600);
      away(part(".la-rightflap"), { translate: "52% 0" }, 1600);
      const last = away(part(".la-bottom"), { translate: "0 54%" }, 1850);
      const done = () => envelope.remove();
      last.finished.then(done, done);

      // what was inside rises out of it
      enter(q(".wax"), { opacity: 0, translate: "0 90px" }, 1800);
      enter(q("h2"), { opacity: 0, translate: "0 70px" }, 1950);
      privacy.querySelectorAll(".mr-promises li").forEach((li, i) =>
        enter(li, { translate: "0 130px", rotate: `${(i - 1) * 14}deg`, scale: .7 }, 2100 + i * 150));
      enter(q(".mr-promises"), { opacity: 0 }, 2100, 300, "linear");
      enter(q("p.note"), { opacity: 0, translate: "0 24px" }, 2600);
    }, 25);
    envelope.classList.remove("la-wait"); // stays shut, in sight, until it opens
  }
})();
