/* ==========================================================================
   Home hero launch — "Needle drop: back in time" (about 5 seconds)
   Act 1  A lamp flickers on in the dark; dust floats in the warm light.
   Act 2  A record spins up. Its label winds back through the decades
          1990 → 1980 → 1970 → 1960 → 1950 like a dial, then lands on "Memory Lane".
   Act 3  The tonearm swings over and drops: gold sound rings ripple out of the grooves
          and music notes spiral off the record. "Side A — now playing" types in.
   Act 4  A breath in (the record pulls back), then its centre opens like a camera iris,
          a gold ring rushes outwards and the living room appears.
   Act 5  The room settles and Grandma and the girl pop onto the sofa.
   Click, tap or press any key to skip. Skipped completely for reduced motion
   or when "Gentle fades" is switched off in Settings.
   Runs before premium-motion.js, which waits window.__heroLaunch seconds
   before it starts the page intro, so the headline animates as the iris opens.
   ========================================================================== */
// Adapted from: "Timeline - GSAP Docs" — https://gsap.com/docs/v3/GSAP/Timeline/ (sequencing tweens on one timeline)
// Adapted from: "mask-image - CSS | MDN" — https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image (radial-gradient mask for the iris opening)
(() => {
  "use strict";
  const root = document.documentElement;
  if (!document.body.classList.contains("home")) return;
  if (root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.gsap || !document.querySelector(".hero-toon")) return;

  const REVEAL_AT = 3.75;           // seconds until the iris starts to open (whole show ≈ 5s)
  window.__heroLaunch = REVEAL_AT;  // premium-motion.js delays the page intro by this much

  const rand = (a, b) => a + Math.random() * (b - a);
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5l11-2v12.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.4" cy="17.6" rx="3" ry="2.3" fill="currentColor"/><ellipse cx="17.4" cy="15.6" rx="3" ry="2.3" fill="currentColor"/></svg>';
  const NOTE1 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V3.5q4 1 6 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><ellipse cx="9.2" cy="18.2" rx="3.2" ry="2.4" fill="currentColor"/></svg>';

  /* ---------- build the overlay ---------- */
  const ov = document.createElement("div");
  ov.className = "hl-launch";
  ov.setAttribute("aria-hidden", "true");
  const caption = "SIDE A — NOW PLAYING";
  let dust = "";
  for (let i = 0; i < 26; i++) dust += '<i class="hl-mote" style="left:' + rand(8, 92).toFixed(1) + "%;top:" + rand(8, 92).toFixed(1) + "%;--s:" + rand(1.5, 4).toFixed(1) + 'px"></i>';
  let rings = "";
  for (let i = 0; i < 4; i++) rings += '<span class="hl-ring"></span>';
  let notes = "";
  for (let i = 0; i < 10; i++) notes += '<span class="hl-note">' + (i % 3 ? NOTE : NOTE1) + "</span>";
  ov.innerHTML =
    '<div class="hl-glow"></div>' +
    '<div class="hl-dust">' + dust + "</div>" +
    '<div class="hl-stage">' +
      rings +
      '<div class="hl-disc"><div class="hl-label">' +
        '<b class="hl-name">Memory Lane</b>' +
        '<small>33⅓ · SIDE A</small>' +
      "</div></div>" +
      '<div class="hl-shine"></div>' +
      '<div class="hl-yearbox"><span class="hl-year">1990</span></div>' +
      '<div class="hl-pulse"></div>' +
      '<div class="hl-notes">' + notes + "</div>" +
      '<svg class="hl-arm" viewBox="0 0 200 200" aria-hidden="true">' +
        '<defs><linearGradient id="hl-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2d594"/><stop offset=".5" stop-color="#b58a42"/><stop offset="1" stop-color="#6e4e1f"/></linearGradient></defs>' +
        '<circle cx="156" cy="28" r="20" fill="#2a1810" stroke="url(#hl-brass)" stroke-width="3"/>' +
        '<circle cx="156" cy="28" r="8" fill="url(#hl-brass)"/>' +
        '<path d="M156 28 L150 120 Q148 150 118 172" fill="none" stroke="url(#hl-brass)" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M104 166 l20 -6 l8 22 l-20 6 z" fill="#2a1810" stroke="url(#hl-brass)" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="113" cy="186" r="2.6" fill="#f2d594"/>' +
      "</svg>" +
      '<p class="hl-caption">' + caption.split("").map((c) => "<span>" + (c === " " ? "&nbsp;" : c) + "</span>").join("") + "</p>" +
    "</div>" +
    '<span class="hl-skip">tap to skip</span>';
  const rim = document.createElement("div");
  rim.className = "hl-rim"; rim.setAttribute("aria-hidden", "true");
  document.body.append(ov, rim);

  const q = (s) => ov.querySelector(s), qa = (s) => ov.querySelectorAll(s);
  const stage = q(".hl-stage"), disc = q(".hl-disc"), arm = q(".hl-arm"), pulse = q(".hl-pulse");
  const glow = q(".hl-glow"), motes = qa(".hl-mote"), ringEls = qa(".hl-ring"), noteEls = qa(".hl-note");
  const year = q(".hl-year"), name = q(".hl-name"), letters = qa(".hl-caption span"), skip = q(".hl-skip");

  /* ---------- the iris: a hole in the overlay that grows from the record's centre ---------- */
  const iris = { r: 0 };
  const maxR = () => Math.hypot(innerWidth, innerHeight) / 2 + 40;
  const paintIris = () => {
    const m = iris.r <= 0 ? "none" : "radial-gradient(circle at 50% 50%, transparent " + iris.r + "px, #000 " + (iris.r + 1.5) + "px)";
    ov.style.webkitMaskImage = m; ov.style.maskImage = m;
    rim.style.width = rim.style.height = iris.r * 2 + "px";
  };

  /* ---------- set the scene ---------- */
  const spin = gsap.to(disc, { rotation: "+=360", duration: 1.8, ease: "none", repeat: -1 });
  spin.timeScale(0.15);
  gsap.set(glow, { opacity: 0 });
  gsap.set(motes, { opacity: 0 });
  gsap.set(stage, { scale: 0.5, opacity: 0, rotation: -18, y: 30 });
  gsap.set(arm, { rotation: -30, opacity: 0 });
  gsap.set(name, { opacity: 0, scale: 0.7 });
  gsap.set(ringEls, { opacity: 0, scale: 1 });
  gsap.set(noteEls, { opacity: 0, scale: 0.3, x: 0, y: 0 });

  // dust drifts the whole time
  motes.forEach((m) => gsap.to(m, { x: rand(-40, 40), y: rand(-60, -10), duration: rand(3, 5), ease: "sine.inOut", repeat: -1, yoyo: true }));

  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });

  /* Act 1 — the lamp flickers on (0 – 0.8s) */
  tl.to(glow, { keyframes: [{ opacity: 0.55, duration: 0.07 }, { opacity: 0.08, duration: 0.09 }, { opacity: 0.8, duration: 0.06 }, { opacity: 0.3, duration: 0.12 }, { opacity: 1, duration: 0.3 }], ease: "none" }, 0.1)
    .to(motes, { opacity: () => rand(0.35, 0.9), duration: 0.8, stagger: 0.02 }, 0.35);

  /* Act 2 — the record arrives and winds back through the decades (0.6 – 2.1s) */
  tl.to(stage, { scale: 1, opacity: 1, rotation: 0, y: 0, duration: 1.1, ease: "expo.out" }, 0.6)
    .to(spin, { timeScale: 1.6, duration: 0.9, ease: "power2.in" }, 0.6);
  ["1990", "1980", "1970", "1960", "1950"].forEach((yr, i) => {
    const at = 0.85 + i * 0.2;
    tl.call(() => { year.textContent = yr; }, null, at)
      .fromTo(year, { yPercent: -60, opacity: 0, filter: "blur(3px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.16, ease: "power2.out" }, at);
  });
  tl.to(year, { scale: 1.5, opacity: 0, duration: 0.35, ease: "power2.in" }, 1.95)
    .to(name, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(2)" }, 2.05)
    .to(spin, { timeScale: 1, duration: 0.6, ease: "power2.out" }, 1.9);

  /* Act 3 — needle drop: rings, notes and the caption (2.0 – 3.5s) */
  tl.to(arm, { opacity: 1, duration: 0.2 }, 1.95)
    .to(arm, { rotation: 16, duration: 0.6, ease: "power2.inOut" }, 1.95)
    .to(arm, { y: 3, scale: 0.985, duration: 0.1, ease: "power1.in", yoyo: true, repeat: 1 }, 2.55)
    .fromTo(pulse, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.4, duration: 0.8, ease: "power2.out" }, 2.6)
    .to(stage, { scale: 1.04, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, 2.6)
    .to(glow, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power1.out" }, 2.6)
    .fromTo(ringEls, { opacity: 0.85, scale: 0.42 }, { opacity: 0, scale: 1.9, duration: 1.3, stagger: 0.22, ease: "power1.out" }, 2.65);
  noteEls.forEach((n, i) => {
    const ang = (i / noteEls.length) * Math.PI * 2 + rand(-0.25, 0.25), dist = rand(0.62, 0.95);
    tl.fromTo(n,
      { opacity: 0, scale: 0.3, x: 0, y: 0, rotation: rand(-30, 30) },
      { opacity: 1, scale: rand(0.8, 1.25), xPercent: 0, x: () => Math.cos(ang) * stage.offsetWidth * dist, y: () => Math.sin(ang) * stage.offsetWidth * dist - 20,
        rotation: rand(-25, 25), duration: 1.05, ease: "power2.out" }, 2.7 + i * 0.045)
      .to(n, { opacity: 0, y: "-=26", duration: 0.45, ease: "power1.in" }, 3.35 + i * 0.03);
  });
  tl.to(letters, { opacity: 1, duration: 0.05, stagger: 0.026, ease: "none" }, 2.7);

  /* Act 4 — a breath in, then the iris opens (3.45 – 4.9s) */
  tl.to(stage, { scale: 0.93, duration: 0.3, ease: "power2.inOut" }, REVEAL_AT - 0.3)
    .add("reveal", REVEAL_AT)
    .to([skip, q(".hl-dust")], { opacity: 0, duration: 0.3 }, "reveal")
    .to(q(".hl-caption"), { opacity: 0, y: 12, duration: 0.35, ease: "power2.in" }, "reveal")
    .to(arm, { rotation: -20, opacity: 0, duration: 0.45, ease: "power2.in" }, "reveal")
    .set(rim, { opacity: 1 }, "reveal")
    .to(iris, { r: () => maxR(), duration: 1.15, ease: "power3.inOut", onUpdate: paintIris }, "reveal")
    .to(stage, { scale: 2.6, rotation: 40, opacity: 0, duration: 0.95, ease: "power2.in" }, "reveal")
    .to(rim, { opacity: 0, duration: 0.35, ease: "power1.in" }, "reveal+=0.8");

  window.__heroLaunchTl = tl; // handy for checking a single frame in the browser console

  /* Act 5 — the scene settles in as it is revealed */
  const scene = document.querySelector(".hero-toon .toon-scene");
  const people = [".hero-toon .tn-girl", ".hero-toon .tn-gran"].map((s) => document.querySelector(s)).filter(Boolean);
  if (scene) tl.from(scene, { scale: 1.16, transformOrigin: "50% 62%", duration: 1.7, ease: "expo.out", clearProps: "transform" }, REVEAL_AT + 0.15);
  if (people.length) tl.from(people, { y: 46, opacity: 0, duration: 0.95, ease: "back.out(1.7)", stagger: 0.14, clearProps: "transform,opacity" }, REVEAL_AT + 0.35);

  /* ---------- skip ---------- */
  let skipped = false;
  function skipNow() {
    if (skipped || tl.time() >= REVEAL_AT - 0.3) return;
    skipped = true;
    tl.timeScale(1.8).seek(REVEAL_AT - 0.3);
    gsap.set(name, { opacity: 1, scale: 1 }); gsap.set(year, { opacity: 0 });
    window.__heroLaunchSkip && window.__heroLaunchSkip();
  }
  ov.addEventListener("pointerdown", skipNow);
  addEventListener("keydown", skipNow, { once: true });

  function finish() {
    spin.kill(); gsap.killTweensOf(motes);
    ov.remove(); rim.remove();
    removeEventListener("keydown", skipNow);
  }
  // safety net: never leave the overlay up
  setTimeout(() => { if (ov.isConnected) finish(); }, 10000);
})();
