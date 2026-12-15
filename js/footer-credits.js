/* =========================================================
   Memory Lane — footer "end credits", on every page.
   Animation only: no text, colour or layout changes.
     entrance   a warm cinema glow rises; the red scallop edge
                above the footer unrolls left to right
     lights     the wire draws itself, bulbs switch on one by
                one, then twinkle at random; near the cursor
                they brighten, swing and drop gold sparkles
     name       "Memory Lane" is traced by a gold pen, then
                filled; a shimmer passes every few seconds;
                letters lift in a wave on hover
     small text the note inks in line by line, the tagline
                tunes in through radio static, "Made by"
                comes last like a final credit
     film       holes travel with the film, it speeds up with
                scrolling, slows on hover, grain and a beam
     music      the "Play music" button breathes when idle and
                leans gently toward the cursor
   Rests while the footer is off screen. Goes with
   css/footer-credits.css. To switch off, remove both lines.
   ========================================================= */
(() => {
  const start = () => {
    const foot = document.querySelector(".site-footer");
    const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!foot || calm || !foot.animate || !("IntersectionObserver" in window)) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const $ = (s, r = foot) => r.querySelector(s);
    const SOFT = "cubic-bezier(.22, 1, .36, 1)";
    foot.classList.add("fc-on");
    if (getComputedStyle(foot).position === "static") foot.style.position = "relative";

    const glow = document.createElement("div");
    glow.className = "fc-glow"; glow.setAttribute("aria-hidden", "true");
    foot.prepend(glow);

    /* ---------- the name: letters, plus a pen layer on top ---------- */
    const name = $(".brand-name");
    let pen = null;
    if (name) {
      const text = name.textContent;
      name.textContent = "";
      [...text].forEach((ch, i) => {
        if (ch === " ") { name.append(" "); return; }
        const s = document.createElement("span");
        s.className = "fc-l"; s.textContent = ch;
        s.style.transitionDelay = i * 35 + "ms";
        name.append(s);
      });
      /* find the baseline so the pen layer sits exactly on the letters */
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      name.append(probe);
      const base = probe.getBoundingClientRect().top - name.getBoundingClientRect().top;
      probe.remove();
      const w = name.offsetWidth, h = name.offsetHeight;
      const NS = "http://www.w3.org/2000/svg";
      pen = document.createElementNS(NS, "svg");
      pen.setAttribute("class", "fc-pen"); pen.setAttribute("aria-hidden", "true");
      pen.setAttribute("width", w); pen.setAttribute("height", h);
      pen.innerHTML = `<defs><linearGradient id="fc-shine-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w * .35}" y2="0">
          <stop offset="0" stop-color="#FFF4D6" stop-opacity="0"/><stop offset=".5" stop-color="#FFF4D6" stop-opacity=".85"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/>
          <animateTransform attributeName="gradientTransform" type="translate" values="${-w * .4} 0; ${w * 1.1} 0; ${w * 1.1} 0" keyTimes="0; .28; 1" dur="6s" begin="indefinite" repeatCount="indefinite"/>
        </linearGradient></defs>
        <text class="fc-shine" x="0" y="${base}" opacity="0">${text}</text>
        <text class="fc-ink" x="0" y="${base}" opacity="0">${text}</text>`;
      name.append(pen);
    }

    /* ---------- the tagline: one span per word, for the static ---------- */
    const tag = [...foot.querySelectorAll(".container .note")].find((p) => /dial/i.test(p.textContent));
    const words = [];
    if (tag) {
      const t = tag.textContent;
      tag.textContent = "";
      t.split(/(\s+)/).forEach((part) => {
        if (/^\s+$/.test(part) || !part) { tag.append(part); return; }
        const s = document.createElement("span");
        s.style.display = "inline-block"; s.textContent = part;
        tag.append(s); words.push(s);
      });
    }

    /* ---------- film: moving holes, grain and a projector beam ---------- */
    const strip = $(".fm-strip"), reel = $(".fm-reel");
    if (strip) {
      ["fc-grain", "fc-beam"].forEach((c) => { const d = document.createElement("span"); d.className = c; d.setAttribute("aria-hidden", "true"); strip.append(d); });
    }

    /* ---------- the entrance, once ---------- */
    const bulbs = [...foot.querySelectorAll(".ft-bulb")].sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left));
    bulbs.forEach((b) => { // twinkle at random rather than in step
      b.style.animationDuration = `${2.4 + Math.random() * 2.4}s, ${3.8 + Math.random() * 1.6}s`;
      b.style.animationDelay = `${-Math.random() * 5}s, ${-Math.random() * 5}s`;
    });

    const entrance = () => {
      foot.classList.add("fc-lit");
      /* the red scallop edge above the footer unrolls left to right */
      const edge = foot.previousElementSibling?.matches("main") ? [...foot.previousElementSibling.children].filter((s) => s.matches("section")).pop() : null;
      if (edge && getComputedStyle(edge, "::after").content !== "none") {
        try { edge.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1800, easing: SOFT, pseudoElement: "::after", fill: "backwards" }); } catch (e) {}
      }
      /* wire draws, then the bulbs switch on one by one */
      const wire = $(".ft-lights svg");
      wire?.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1600, delay: 300, easing: "ease-in-out", fill: "backwards" });
      bulbs.forEach((b, i) => b.animate([
        { opacity: 0, boxShadow: "0 0 0 0 rgba(255, 220, 150, 0)" },
        { opacity: 1, boxShadow: "0 0 18px 7px rgba(255, 220, 150, .85)", filter: "brightness(1.6)", offset: .35 },
        { opacity: 1, boxShadow: "0 0 8px 2px rgba(243, 206, 126, .35)", filter: "brightness(1)" }
      ], { duration: 900, delay: 700 + i * (1500 / bulbs.length), easing: "ease-out", fill: "backwards" }));

      /* the gentle note inks in, line by line */
      foot.querySelectorAll(".gentle-note > *").forEach((line, i) => line.animate([
        { opacity: 0, filter: "blur(4px)", clipPath: "inset(-20% 100% -20% 0)" },
        { opacity: 1, filter: "blur(0)", clipPath: "inset(-20% -5% -20% 0)" }
      ], { duration: 1600, delay: 1200 + i * 600, easing: "ease-out", fill: "backwards" }));

      /* the pen traces the name, then the ink fills and the shimmer begins */
      if (name && pen) {
        const ink = pen.querySelector(".fc-ink"), shine = pen.querySelector(".fc-shine");
        const PEN = 1700, DRAW = 2600;
        ink.style.strokeDasharray = "180"; ink.style.strokeDashoffset = "180";
        ink.animate([{ opacity: 1, strokeDashoffset: 180 }, { opacity: 1, strokeDashoffset: 0, offset: .85 }, { opacity: 0, strokeDashoffset: 0 }],
          { duration: DRAW + 900, delay: PEN, easing: "ease-in-out" });
        pen.animate([{ clipPath: "inset(-40% 100% -40% -5%)" }, { clipPath: "inset(-40% -5% -40% -5%)" }], { duration: DRAW, delay: PEN, easing: "ease-in-out", fill: "backwards" });
        name.animate([{ color: "transparent" }, { color: "transparent", offset: .6 }, {}], { duration: DRAW + 900, delay: PEN, easing: "ease-out", fill: "backwards" });
        setTimeout(() => { shine.setAttribute("opacity", "1"); pen.querySelector("animateTransform")?.beginElement?.(); }, PEN + DRAW + 900);
      }

      /* the tagline tunes in like a radio */
      words.forEach((wd, i) => wd.animate([
        { opacity: 0, filter: "blur(3px)", translate: "-2px 0" },
        { opacity: .7, filter: "blur(1px)", translate: "2px 0", offset: .2 },
        { opacity: .15, filter: "blur(2px)", translate: "-1px 0", offset: .35 },
        { opacity: .9, filter: "blur(.5px)", translate: "1px 0", offset: .55 },
        { opacity: .4, offset: .7 },
        { opacity: 1, filter: "blur(0)", translate: "0 0" }
      ], { duration: 900, delay: 4300 + i * 160, easing: "steps(12, end)", fill: "backwards" }));

      /* "Made by" is the final credit */
      const credit = $(".container > small");
      credit?.animate([{ opacity: 0, filter: "blur(3px)", translate: "0 10px" }, { opacity: 1, filter: "blur(0)", translate: "0 0" }],
        { duration: 1800, delay: 5600, easing: SOFT, fill: "backwards" });
    };

    /* ---------- on/off screen ---------- */
    let visible = false, entered = false;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      foot.classList.toggle("fc-idle", !visible);
      if (pen) visible ? pen.unpauseAnimations?.() : pen.pauseAnimations?.();
      if (visible && !entered) { entered = true; entrance(); }
      if (visible) { film.last = 0; requestAnimationFrame(film); }
    }, { rootMargin: "0px 0px -40px 0px" }).observe(foot);

    /* ---------- film speed: a little faster with scrolling, slow on hover ---------- */
    let boost = 0, hover = false, rate = 1, lastY = scrollY;
    let roll = null;
    addEventListener("scroll", () => { if (visible) boost = Math.min(2.5, boost + Math.abs(scrollY - lastY) * .012); lastY = scrollY; }, { passive: true });
    if (strip && fine) { strip.addEventListener("mouseenter", () => hover = true); strip.addEventListener("mouseleave", () => hover = false); }
    function film() {
      if (!visible || !reel) return;
      if (!roll || roll.playState === "idle") roll = reel.getAnimations?.().find((a) => a.animationName === "fm-roll");
      if (!roll) { setTimeout(() => requestAnimationFrame(film), 500); return; }
      const now = performance.now(), dt = Math.min(.1, (now - (film.last || now)) / 1000);
      film.last = now;
      boost *= Math.pow(.08, dt);                       // fades back within a second or so
      const target = hover ? .25 : 1 + boost;
      rate += (target - rate) * Math.min(1, dt * 3.5);
      if (Math.abs(roll.playbackRate - rate) > .005) roll.updatePlaybackRate ? roll.updatePlaybackRate(rate) : (roll.playbackRate = rate);
      requestAnimationFrame(film);
    }

    /* ---------- the cursor near the lights (computer only) ---------- */
    if (fine && bulbs.length) {
      const lastSpark = new WeakMap();
      foot.addEventListener("mousemove", (ev) => {
        const fr = foot.getBoundingClientRect();
        bulbs.forEach((b) => {
          const r = b.getBoundingClientRect();
          const d = Math.hypot(ev.clientX - (r.left + r.width / 2), ev.clientY - (r.top + r.height / 2));
          const near = d < 90;
          if (near && !b.classList.contains("fc-near")) {
            b.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(14deg)" }, { transform: "rotate(-8deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(0deg)" }],
              { duration: 1600, easing: "ease-in-out", composite: "add" });
          }
          b.classList.toggle("fc-near", near);
          const now = performance.now();
          if (near && now - (lastSpark.get(b) || 0) > 450) {
            lastSpark.set(b, now);
            const s = document.createElement("span");
            s.className = "fc-spark"; s.setAttribute("aria-hidden", "true");
            s.style.left = r.left - fr.left + r.width / 2 - 2 + "px";
            s.style.top = r.bottom - fr.top + "px";
            foot.append(s);
            const sway = (Math.random() - .5) * 24;
            s.animate([{ opacity: 0, transform: "translate(0, 0) scale(.5)" }, { opacity: 1, transform: `translate(${sway * .3}px, 8px) scale(1)`, offset: .2 },
              { opacity: 0, transform: `translate(${sway}px, ${36 + Math.random() * 26}px) scale(.5)` }], { duration: 1500 + Math.random() * 700, easing: "ease-in" })
              .onfinish = () => s.remove();
          }
        });
      }, { passive: true });
      foot.addEventListener("mouseleave", () => bulbs.forEach((b) => b.classList.remove("fc-near")));
    }

    /* ---------- the "Play music" button ---------- */
    const music = () => {
      const btn = document.querySelector(".am-music");
      if (!btn) return false;
      document.documentElement.classList.add("fc-music");
      if (fine) {
        addEventListener("mousemove", (ev) => {
          const r = btn.getBoundingClientRect();
          const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          btn.style.translate = d < 110 ? `${Math.max(-8, Math.min(8, dx * .16))}px ${Math.max(-8, Math.min(8, dy * .16))}px` : "";
        }, { passive: true });
      }
      return true;
    };
    if (!music()) setTimeout(music, 1500);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(start, 50)) : setTimeout(start, 50);
})();
