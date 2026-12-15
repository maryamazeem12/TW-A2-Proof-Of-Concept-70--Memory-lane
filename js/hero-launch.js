/* ==========================================================================
   Home hero launch — "Needle drop"
   1. A record spins up out of the dark (the label says Memory Lane).
   2. The tonearm swings across and drops onto it: a gold pulse, "Side A — now playing".
   3. The centre of the record opens like a camera iris, a gold ring rushes outwards,
      and the living room is revealed behind it while Grandma and the girl pop into place.
   Click, tap or press any key to skip. Skipped completely for reduced motion
   or when "Gentle fades" is switched off in Settings.
   Runs before premium-motion.js, which waits for window.__heroLaunch seconds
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

  const REVEAL_AT = 1.75;           // seconds until the iris starts to open
  window.__heroLaunch = REVEAL_AT;  // premium-motion.js delays the page intro by this much

  /* ---------- build the overlay ---------- */
  const ov = document.createElement("div");
  ov.className = "hl-launch";
  ov.setAttribute("aria-hidden", "true");
  const caption = "SIDE A — NOW PLAYING";
  ov.innerHTML =
    '<div class="hl-stage">' +
      '<div class="hl-disc"><div class="hl-label"><b>Memory Lane</b><small>33⅓ · SIDE A</small></div></div>' +
      '<div class="hl-shine"></div>' +
      '<div class="hl-pulse"></div>' +
      '<svg class="hl-arm" viewBox="0 0 200 200" aria-hidden="true">' +
        '<defs><linearGradient id="hl-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2d594"/><stop offset=".5" stop-color="#b58a42"/><stop offset="1" stop-color="#6e4e1f"/></linearGradient></defs>' +
        '<circle cx="156" cy="28" r="20" fill="#2a1810" stroke="url(#hl-brass)" stroke-width="3"/>' +
        '<circle cx="156" cy="28" r="8" fill="url(#hl-brass)"/>' +
        '<path d="M156 28 L150 120 Q148 150 118 172" fill="none" stroke="url(#hl-brass)" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M104 166 l20 -6 l8 22 l-20 6 z" fill="#2a1810" stroke="url(#hl-brass)" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="113" cy="186" r="2.6" fill="#f2d594"/>' +
      '</svg>' +
      '<p class="hl-caption">' + caption.split("").map((c) => "<span>" + (c === " " ? "&nbsp;" : c) + "</span>").join("") + "</p>" +
    "</div>" +
    '<span class="hl-skip">tap to skip</span>';
  const rim = document.createElement("div");
  rim.className = "hl-rim"; rim.setAttribute("aria-hidden", "true");
  document.body.append(ov, rim);

  const q = (s) => ov.querySelector(s);
  const stage = q(".hl-stage"), disc = q(".hl-disc"), arm = q(".hl-arm"), pulse = q(".hl-pulse");
  const letters = ov.querySelectorAll(".hl-caption span"), skip = q(".hl-skip");

  /* ---------- the iris: a hole in the overlay that grows from the record's centre ---------- */
  const iris = { r: 0 };
  const maxR = () => Math.hypot(innerWidth, innerHeight) / 2 + 40;
  const paintIris = () => {
    const m = iris.r <= 0 ? "none" : "radial-gradient(circle at 50% 50%, transparent " + iris.r + "px, #000 " + (iris.r + 1.5) + "px)";
    ov.style.webkitMaskImage = m; ov.style.maskImage = m;
    rim.style.width = rim.style.height = iris.r * 2 + "px";
  };

  /* ---------- timeline ---------- */
  const spin = gsap.to(disc, { rotation: "+=360", duration: 1.8, ease: "none", repeat: -1 });
  spin.timeScale(0.25);

  gsap.set(stage, { scale: 0.55, opacity: 0, rotation: -14 });
  gsap.set(arm, { rotation: -30 });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
  tl.to(stage, { scale: 1, opacity: 1, rotation: 0, duration: 0.9, ease: "expo.out" }, 0.05)
    .to(spin, { timeScale: 1, duration: 0.9, ease: "power2.in" }, 0.05)             // the turntable gets up to speed
    .to(arm, { rotation: 16, duration: 0.65, ease: "power2.inOut" }, 0.55)            // tonearm swings over the record
    .to(arm, { y: 3, scale: 0.985, duration: 0.12, ease: "power1.in", yoyo: true, repeat: 1 }, 1.2) // needle drops
    .fromTo(pulse, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.35, duration: 0.8, ease: "power2.out" }, 1.24)
    .to(stage, { scale: 1.03, duration: 0.14, yoyo: true, repeat: 1, ease: "power1.out" }, 1.24)
    .to(letters, { opacity: 1, duration: 0.05, stagger: 0.028, ease: "none" }, 1.22)
    // the record opens and the room appears
    .add("reveal", REVEAL_AT)
    .to(skip, { opacity: 0, duration: 0.3 }, "reveal")
    .to(q(".hl-caption"), { opacity: 0, y: 12, duration: 0.35, ease: "power2.in" }, "reveal")
    .to(arm, { rotation: -20, opacity: 0, duration: 0.45, ease: "power2.in" }, "reveal")
    .set(rim, { opacity: 1 }, "reveal")
    .to(iris, { r: () => maxR(), duration: 1.15, ease: "power3.inOut", onUpdate: paintIris }, "reveal")
    .to(stage, { scale: 2.4, opacity: 0, duration: 0.95, ease: "power2.in" }, "reveal")
    .to(rim, { opacity: 0, duration: 0.35, ease: "power1.in" }, "reveal+=0.8");

  window.__heroLaunchTl = tl; // handy for checking a single frame in the browser console

  /* ---------- the scene settles in as it is revealed ---------- */
  const scene = document.querySelector(".hero-toon .toon-scene");
  const people = [".hero-toon .tn-girl", ".hero-toon .tn-gran"].map((s) => document.querySelector(s)).filter(Boolean);
  if (scene) tl.from(scene, { scale: 1.14, transformOrigin: "50% 62%", duration: 1.7, ease: "expo.out", clearProps: "transform" }, REVEAL_AT + 0.15);
  if (people.length) tl.from(people, { y: 46, opacity: 0, duration: 0.95, ease: "back.out(1.7)", stagger: 0.14, clearProps: "transform,opacity" }, REVEAL_AT + 0.35);

  /* ---------- skip ---------- */
  let skipped = false;
  function skipNow() {
    if (skipped || tl.time() >= REVEAL_AT) return;
    skipped = true;
    tl.timeScale(1.8).seek(REVEAL_AT - 0.01);
    window.__heroLaunchSkip && window.__heroLaunchSkip();
  }
  ov.addEventListener("pointerdown", skipNow);
  addEventListener("keydown", skipNow, { once: true });

  function finish() {
    spin.kill();
    ov.remove(); rim.remove();
    removeEventListener("keydown", skipNow);
  }
  // safety net: never leave the overlay up
  setTimeout(() => { if (ov.isConnected) finish(); }, 7000);
})();
