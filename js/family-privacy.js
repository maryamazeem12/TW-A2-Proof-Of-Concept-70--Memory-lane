/* =========================================================
   Memory Lane — FAMILY page, privacy section: extra touches.
     seal      a soft glint sweeps across the wax seal
     ornament  gold light runs outward from the diamond
     cards     icons float; every few seconds a warm light
               passes from card to card; on hover a sheen
               crosses the arch and the icon redraws itself
     never     the gold stroke under "never" redraws now and then
     Play      the last word glows softly
   Rests while off screen. Goes with css/family-privacy.css.
   To switch off, remove both lines from family.html.
   ========================================================= */
(() => {
  const start = () => {
    const sec = document.querySelector(".privacy");
    const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!sec || calm || !sec.animate) return;
    sec.classList.add("pv-on");

    const wax = sec.querySelector(".wax");
    if (wax) { const g = document.createElement("span"); g.className = "pv-glint"; g.setAttribute("aria-hidden", "true"); wax.append(g); }

    /* "Play." — wrap only that word so it can glow */
    const note = sec.querySelector(".container > .note");
    if (note && note.lastChild?.nodeType === 3) {
      const t = note.lastChild.textContent, at = t.lastIndexOf("Play");
      if (at >= 0) {
        const s = document.createElement("span");
        s.className = "pv-play"; s.textContent = "Play";
        note.lastChild.textContent = t.slice(0, at);
        note.append(s, t.slice(at + 4));
      }
    }

    /* the cards appear a little later (made by another script), so wait for them */
    let cards = [];
    const setup = () => {
      cards = [...sec.querySelectorAll(".mr-promises li")];
      if (!cards.length) return false;
      cards.forEach((li) => {
        const sh = document.createElement("span");
        sh.className = "pv-sheen"; sh.setAttribute("aria-hidden", "true");
        li.append(sh);
        li.addEventListener("mouseenter", () => li.querySelectorAll("svg *").forEach((p, i) =>
          p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: i * 120, easing: "ease-in-out", fill: "backwards" })));
      });
      return true;
    };
    if (!setup()) { let n = 0; const t = setInterval(() => { if (setup() || ++n > 20) clearInterval(t); }, 300); }

    /* a warm light passes from card to card, and "never" is re-underlined */
    const passLight = () => {
      cards.forEach((li, i) => {
        if (li.matches(":hover")) return;
        li.animate([
          {},
          { boxShadow: "inset 0 0 0 4px #FFF8E8, inset 0 0 0 5px rgba(201, 154, 62, 1), 0 10px 18px rgba(58, 38, 24, .12), 0 0 24px 3px rgba(233, 191, 110, .45)" },
          {}
        ], { duration: 1600, delay: i * 450, easing: "ease-in-out" });
        const sh = li.querySelector(".pv-sheen");
        if (sh) try { sh.animate([{ translate: "-180% 0" }, { translate: "360% 0" }], { duration: 1300, delay: i * 450 + 200, easing: "ease-out", pseudoElement: "::before" }); } catch (e) {}
      });
    };
    const reSwash = () => sec.querySelector(".mr-swash path")?.animate(
      [{ strokeDashoffset: 0 }, { strokeDashoffset: -100, offset: .45 }, { strokeDashoffset: -200 }], { duration: 2600, easing: "ease-in-out" });

    let visible = false, timer = null, tick = 0;
    const loop = () => {
      if (!visible) return;
      tick++;
      passLight();
      if (tick % 2 === 0) reSwash();
      timer = setTimeout(loop, 9000);
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sec.classList.toggle("pv-idle", !visible);
      clearTimeout(timer);
      if (visible) timer = setTimeout(loop, 6000);
    }).observe(sec);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(start, 80)) : setTimeout(start, 80);
})();
