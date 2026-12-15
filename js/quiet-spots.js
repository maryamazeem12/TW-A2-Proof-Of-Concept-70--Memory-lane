/* =========================================================
   Memory Lane — gentle life for the quieter spots.
     Home    the step icons float (the record turns), the roman
             numerals glow in turn, light crosses the step cards
             and decade sleeves, the "new every week" seal rocks
     About   the Gazette: pressed-flower corners sway, the
             stamps rock and catch the light, the side tabs
             peek out, a band of light crosses the paper and
             the magnifying glass glints
     Family  the listener card: the clipped photo sways on its
             clip, the "1960s" stamp rocks and gleams, the
             flower sprigs sway, light crosses card and pocket
     Diary   the filter bar: a gold thread of light runs along
             its edge, filters settle in one by one, the chosen
             filter glows and a soft ring answers each tap
   Every effect rests while its section is off screen.
   Goes with css/quiet-spots.css. To switch off on a page,
   remove both lines from its HTML.
   ========================================================= */
(() => {
  const start = () => {
    const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !document.body.animate || !("IntersectionObserver" in window)) return;

    /* helpers */
    const watch = (sec, anims) => {
      new IntersectionObserver(([e]) => {
        sec.classList.toggle("qs-idle", !e.isIntersecting);
        anims.forEach((a) => e.isIntersecting ? a.play() : a.pause());
      }).observe(sec);
    };
    // a gentle back-and-forth that adds to whatever turn the element already has
    const rock = (el, deg, dur, offset = 0) => el.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }],
      { duration: dur, delay: -offset, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add" });
    const gleam = (el, every, wait, round) => {
      if (!el || getComputedStyle(el).position === "static") return;
      const g = document.createElement("span");
      g.className = "qs-gleam" + (round ? " qs-round" : "");
      g.setAttribute("aria-hidden", "true");
      g.style.setProperty("--qs-every", every + "s");
      g.style.setProperty("--qs-wait", wait + "s");
      el.append(g);
    };

    /* ---------- Home: the three steps, the "new every week" seal, the decade sleeves ---------- */
    const steps = document.querySelector(".steps");
    if (steps) {
      const anims = [];
      steps.querySelectorAll(".arch-card").forEach((card, i) => {
        const icon = card.querySelector(".icon");
        if (icon) anims.push(icon.animate([{ translate: "0 0" }, { translate: "0 -5px" }],
          { duration: 3200, delay: -i * 1100, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add" }));
        const disc = card.querySelector(".icon .vinyl");
        if (disc) anims.push(disc.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 14000, iterations: Infinity, composite: "add" }));
        card.querySelector(".num")?.classList.add("qs-num");
        gleam(card, 14, 3 + i * 1.6);
      });
      watch(steps, anims);
    }
    const sleeves = document.querySelector(".sleeves");
    if (sleeves) {
      const anims = [];
      sleeves.querySelectorAll(".cover").forEach((c, i) => gleam(c, 16, 2 + i * 1.3));
      const badge = document.querySelector(".badge-week");
      if (badge) { anims.push(rock(badge, 4, 5600)); gleam(badge, 9, 4, true); }
      watch(sleeves.parentElement, anims);
    }

    /* ---------- About: the Gazette ---------- */
    const press = document.querySelector("section.pr-press");
    if (press) {
      const anims = [];
      press.querySelectorAll(".album-corner").forEach((c, i) => anims.push(rock(c, 1.6, 5200, i * 1800)));
      press.querySelectorAll(".extra-stamp").forEach((s, i) => { anims.push(rock(s, 2.5, 6400, i * 1500)); gleam(s, 9, 3 + i * 2, true); });
      press.querySelectorAll(".np-tab").forEach((t, i) => anims.push(t.animate(
        [{ translate: "0 0" }, { translate: "0 0", offset: .8 }, { translate: `${i % 2 ? 5 : -5}px 0`, offset: .88 }, { translate: "0 0" }],
        { duration: 7000, delay: -i * 2500, iterations: Infinity, easing: "ease-in-out", composite: "add" })));
      press.querySelectorAll(".np-page").forEach((p) => gleam(p, 13, 4));
      press.querySelectorAll(".am-lens").forEach((l) => gleam(l, 8, 1.5, true));
      watch(press, anims);
    }

    /* ---------- Family: the listener card ---------- */
    const cardSec = document.querySelector(".card-section");
    if (cardSec) {
      const anims = [];
      const photo = cardSec.querySelector(".clip-photo");
      if (photo) anims.push(rock(photo, 1.3, 4800));
      const stamp = cardSec.querySelector(".stamp");
      if (stamp) { anims.push(rock(stamp, 2.2, 7000, 2000)); gleam(stamp, 10, 5, true); }
      cardSec.querySelectorAll(".fc-sprig").forEach((s, i) => anims.push(rock(s, 3.5, 4200, i * 1400)));
      gleam(cardSec.querySelector(".library-card"), 14, 3);
      gleam(cardSec.querySelector(".pocket"), 14, 4.2);
      watch(cardSec, anims);
    }

    /* ---------- Diary: the filter bar ---------- */
    const bar = document.querySelector(".diary-filters");
    if (bar) {
      bar.classList.add("qs-on");
      if (getComputedStyle(bar).position === "static") bar.style.position = "relative";
      const thread = document.createElement("span");
      thread.className = "qs-thread"; thread.setAttribute("aria-hidden", "true");
      bar.append(thread);
      gleam(bar, 12, 5);
      watch(bar, []);
      /* "Showing" is handwritten in, then the filters settle in one by one */
      const word = bar.querySelector(".container > .script");
      const parts = [...bar.querySelectorAll(".chip, .search")];
      new IntersectionObserver(([e], io) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        word?.animate([{ clipPath: "inset(-30% 100% -30% -5%)" }, { clipPath: "inset(-30% -5% -30% -5%)" }], { duration: 1300, easing: "ease-in-out", fill: "backwards" });
        parts.forEach((p, i) => p.animate([{ opacity: 0, translate: "0 10px", filter: "blur(3px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }],
          { duration: 700, delay: 500 + i * 55, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" }));
      }, { threshold: .6 }).observe(bar);

      /* choosing a filter: the dark pill glides from the old choice to the new one */
      /* (the diary redraws its chips on each choice, so positions are noted before the click) */
      let from = null;
      bar.addEventListener("pointerdown", (ev) => {
        const chip = ev.target.closest(".chip"), group = chip?.parentElement;
        const was = group?.querySelector('.chip[aria-pressed="true"]');
        from = was && was !== chip ? { group, rect: was.getBoundingClientRect() } : null;
      }, true);
      bar.addEventListener("click", (ev) => {
        const old = from; from = null;
        if (!ev.target.closest(".chip") || !old || bar.classList.contains("fb-on")) return; // the vintage bar has its own needle and stamp
        requestAnimationFrame(() => {
          const group = old.group.isConnected ? old.group : (old.group.id && document.getElementById(old.group.id));
          const chip = group?.querySelector('.chip[aria-pressed="true"]');
          if (!chip) return;
          const b = bar.getBoundingClientRect(), a = old.rect, n = chip.getBoundingClientRect();
          if (Math.abs(a.left - n.left) < 2) return;
          const pill = document.createElement("span");
          pill.className = "qs-pill"; pill.setAttribute("aria-hidden", "true");
          const bg = getComputedStyle(chip).backgroundColor;
          Object.assign(pill.style, { left: n.left - b.left + "px", top: n.top - b.top + "px", width: n.width + "px", height: n.height + "px", background: bg === "rgba(0, 0, 0, 0)" ? "#7B1E24" : bg });
          bar.append(pill);
          const dx = a.left + a.width / 2 - (n.left + n.width / 2);
          pill.animate([
            { transform: `translateX(${dx}px) scaleX(${a.width / n.width})` },
            { transform: `translateX(${dx * .4}px) scaleX(${1.15 * Math.max(1, a.width / n.width)}) scaleY(.9)`, offset: .45 },
            { transform: "none" }
          ], { duration: 520, easing: "cubic-bezier(.5, 0, .2, 1)" }).onfinish = () => pill.remove();
          chip.animate([{ backgroundColor: "transparent" }, { backgroundColor: "transparent", offset: .85 }, {}], { duration: 520 });
        });
      });

      /* search: the magnifier gives a little turn as you type, and on each search */
      const lens = bar.querySelector(".search button svg");
      if (lens) {
        let last = 0;
        const turn = () => lens.animate([{ rotate: "0deg" }, { rotate: "-18deg" }, { rotate: "10deg" }, { rotate: "0deg" }], { duration: 600, easing: "ease-in-out", composite: "add" });
        bar.querySelector(".search input")?.addEventListener("input", () => { const t = performance.now(); if (t - last > 700) { last = t; turn(); } });
        bar.querySelector(".search")?.addEventListener("submit", turn);
      }
    }

    /* a soft ring answers each tap on a filter (Diary bar and the Family card) */
    document.addEventListener("click", (ev) => {
      const chip = ev.target.closest?.(".diary-filters .chip, .card-section .chip");
      if (!chip) return;
      const r = chip.getBoundingClientRect(), ring = document.createElement("span");
      ring.className = "qs-ring"; ring.setAttribute("aria-hidden", "true");
      Object.assign(ring.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: getComputedStyle(chip).borderRadius });
      document.body.append(ring);
      ring.animate([{ opacity: .9, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.35, 1.7)" }], { duration: 700, easing: "ease-out" }).onfinish = () => ring.remove();
    });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(start, 120)) : setTimeout(start, 120);
})();
