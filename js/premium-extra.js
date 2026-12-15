/* =========================================================
   Memory Lane — HOMEPAGE extra touches (GSAP + ScrollTrigger)

   Small, calm additions across the page. Runs after js/premium-motion.js
   and only if it is active (so not with reduced motion or "Gentle fades"
   off). Animation only: no new text, images or sections.

     dust      soft gold dust drifts up through the hero
     draw      the squiggle under "Three steps…" and the "start here!" arrow draw themselves
     numerals  I · II · III pop in on the step cards
     shimmer   "one dial." catches a soft gold light
     strip     the diary film strip builds in, centre outwards
     marquee   the scrolling strip slows when you hover it
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const safe = (name, fn) => { try { fn(); } catch (err) { console.warn("[premium-extra] " + name + " skipped:", err); } };

  function start() {
    if (!document.body.classList.contains("home") || !root.classList.contains("pm-on")) return;
    if (!window.gsap || !window.ScrollTrigger) return;
    const small = matchMedia("(max-width: 800px)").matches;
    const desktop = matchMedia("(hover: hover) and (pointer: fine)").matches && !small;

    safe("dust", () => dust(small));
    safe("draw", draw);
    safe("numerals", numerals);
    safe("shimmer", shimmer);
    safe("strip", strip);
    if (desktop) safe("marquee", marquee);
  }

  /* ---------- Gold dust drifting up through the hero ---------- */
  function dust(small) {
    const hero = $(".hero"); if (!hero) return;
    const box = document.createElement("div");
    box.className = "pm-dust"; box.setAttribute("aria-hidden", "true");
    hero.insertBefore(box, hero.firstChild);
    const n = small ? 7 : 16;
    for (let i = 0; i < n; i++) {
      const d = document.createElement("i");
      box.appendChild(d);
      const size = gsap.utils.random(2, 4.5);
      const place = () => gsap.set(d, { left: gsap.utils.random(2, 98) + "%", top: gsap.utils.random(55, 105) + "%", width: size, height: size, opacity: 0, scale: gsap.utils.random(0.7, 1.3) });
      place();
      const run = gsap.timeline({ repeat: -1, delay: gsap.utils.random(0, 8), onRepeat: place });
      const life = gsap.utils.random(7, 12);
      run.to(d, { y: () => -gsap.utils.random(160, 320), x: () => gsap.utils.random(-30, 30), duration: life, ease: "none" }, 0)
        .to(d, { opacity: gsap.utils.random(0.25, 0.6), duration: life * 0.3, ease: "sine.out" }, 0)
        .to(d, { opacity: 0, duration: life * 0.4, ease: "sine.in" }, life * 0.6);
    }
    // sleeps when the hero is off screen
    ScrollTrigger.create({ trigger: hero, start: "top bottom", end: "bottom top", onToggle: (self) => box.classList.toggle("is-paused", !self.isActive) });
  }

  /* ---------- Hand-drawn lines draw themselves ---------- */
  function draw() {
    const paths = [...$$(".steps-head .squiggle path"), ...$$(".start-here svg path")];
    paths.forEach((p, i) => {
      if (!p.getTotalLength) return;
      const len = Math.ceil(p.getTotalLength());
      const arrow = !!p.closest(".start-here");
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(p, {
        strokeDashoffset: 0, duration: arrow ? 1.1 : 1.6, delay: arrow ? (i % 2) * 0.5 : 0.5, ease: "power2.inOut",
        scrollTrigger: { trigger: arrow ? ".steps" : ".steps-head", start: "top 82%", once: true }
      });
    });
  }

  /* ---------- Step numerals pop in ---------- */
  function numerals() {
    $$(".arch-card .num").forEach((n, i) => {
      gsap.from(n, {
        scale: 0.35, opacity: 0, rotation: -14, duration: 1.1, delay: 0.3 + i * 0.05, ease: "back.out(2.2)", clearProps: "transform,opacity",
        scrollTrigger: { trigger: n.closest(".arch-card"), start: "top 84%", once: true }
      });
    });
  }

  /* ---------- "one dial." catches a soft gold light, once ---------- */
  function shimmer() {
    const em = $(".home-cream h2.split em"); if (!em) return;
    const words = $$(".w > span", em); if (!words.length) return;
    ScrollTrigger.create({
      trigger: em, start: "top 80%", once: true,
      onEnter: () => gsap.to(words, {
        color: "#C9993F", textShadow: "0 0 16px rgba(227, 184, 107, .85)", duration: 0.7, delay: 1.3, stagger: 0.18,
        yoyo: true, repeat: 1, ease: "sine.inOut", clearProps: "color,textShadow"
      })
    });
  }

  /* ---------- Diary film strip builds in from the middle ---------- */
  function strip() {
    const slices = $$(".diary-preview .slices .slice"); if (!slices.length) return;
    gsap.from(slices, {
      y: 46, opacity: 0, duration: 1.1, ease: "power3.out", stagger: { each: 0.07, from: "center" }, clearProps: "opacity",
      scrollTrigger: { trigger: ".diary-preview .slices", start: "top 85%", once: true }
    });
  }

  /* ---------- The scrolling strip slows when you rest the mouse on it ---------- */
  function marquee() {
    const track = $(".marquee .marquee-track"), mq = track && track.parentElement;
    if (!track) return;
    const loop = () => gsap.getTweensOf(track).find((t) => t.repeat() === -1);
    mq.addEventListener("pointerenter", () => { const l = loop(); if (l) gsap.to(l, { timeScale: 0.2 * (Math.sign(l.timeScale()) || 1), duration: 0.8, ease: "power2.out", overwrite: true }); });
    mq.addEventListener("pointerleave", () => { const l = loop(); if (l) gsap.to(l, { timeScale: Math.sign(l.timeScale()) || 1, duration: 1.2, ease: "power2.inOut", overwrite: true }); });
  }

  document.addEventListener("DOMContentLoaded", start);
})();
