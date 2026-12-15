/* ==========================================================================
   Home hero launch — "Drop the needle"
   The page waits for the visitor to start it, like putting on a record.
   Act 1  A lamp flickers on in the dark; dust floats in the warm light.
   Act 2  A record spins up. Its label winds back through the decades
          1990 → 1950 like a dial, then lands on "Memory Lane".
   Wait   The brass tonearm sits parked with a glowing grip. The visitor drags it
          onto the record (or taps the record, the button, or presses Enter/Space).
   Act 3  The needle drops: gold sound rings, music notes spiral off the record,
          "Side A — now playing", and the hero music starts (it's a real click,
          so browsers allow the sound).
   Act 4  A breath in, then the record's centre opens like a camera iris and the
          living room appears; Grandma and the girl pop onto the sofa.
   "Enter quietly" (or Esc) goes straight in without music.
   Skipped completely for reduced motion or when "Gentle fades" is off in Settings.
   premium-motion.js waits for window.__heroLaunchSkip() before the page intro plays.
   ========================================================================== */
// Adapted from: "Timeline - GSAP Docs" — https://gsap.com/docs/v3/GSAP/Timeline/ (sequencing tweens on one timeline)
// Adapted from: "mask-image - CSS | MDN" — https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image (radial-gradient mask for the iris opening)
// Adapted from: "Pointer events - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events (dragging the tonearm with mouse, touch or pen)
(() => {
  "use strict";
  const root = document.documentElement;
  if (!document.body.classList.contains("home")) return;
  if (root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.gsap || !document.querySelector(".hero-toon")) return;

  window.__heroLaunch = "wait";     // premium-motion.js holds the page intro until the needle drops

  const PARKED = -32, ON_RECORD = 16, CATCH = 6; // tonearm angles (degrees)
  const rand = (a, b) => a + Math.random() * (b - a);
  // photos that fly out of the record in the time tunnel: newest first, travelling back in time
  const MEMORIES = [["film-1994.jpg", "1994"], ["roadtrip.jpg", "1988"], ["mem-picnic.jpg", "1984"], ["mem-concert.jpg", "1979"], ["mem-dance.jpg", "1972"],
    ["wedding-dance.jpg", "1968"], ["film-1962.jpg", "1962"], ["portrait-grandma.jpg", "1955"], ["film-1948.jpg", "1948"]];
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5l11-2v12.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.4" cy="17.6" rx="3" ry="2.3" fill="currentColor"/><ellipse cx="17.4" cy="15.6" rx="3" ry="2.3" fill="currentColor"/></svg>';
  const NOTE1 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V3.5q4 1 6 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><ellipse cx="9.2" cy="18.2" rx="3.2" ry="2.4" fill="currentColor"/></svg>';

  /* ---------- build the overlay ---------- */
  const ov = document.createElement("div");
  ov.className = "hl-launch";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", "Welcome to Memory Lane. Drop the needle to enter.");
  const caption = "SIDE A — NOW PLAYING";
  let dust = "", rings = "", notes = "";
  for (let i = 0; i < 26; i++) dust += '<i class="hl-mote" style="left:' + rand(8, 92).toFixed(1) + "%;top:" + rand(8, 92).toFixed(1) + "%;--s:" + rand(1.5, 4).toFixed(1) + 'px"></i>';
  for (let i = 0; i < 4; i++) rings += '<span class="hl-ring"></span>';
  for (let i = 0; i < 10; i++) notes += '<span class="hl-note">' + (i % 3 ? NOTE : NOTE1) + "</span>";
  ov.innerHTML =
    '<div class="hl-glow" aria-hidden="true"></div>' +
    '<div class="hl-dust" aria-hidden="true">' + dust + "</div>" +
    '<div class="hl-warp" aria-hidden="true"></div>' +
    '<div class="hl-tunnel" aria-hidden="true">' + MEMORIES.map((m) =>
      '<figure class="hl-photo"><img src="images/' + m[0] + '" alt="" decoding="async"><figcaption>' + m[1] + "</figcaption></figure>").join("") + "</div>" +
    '<div class="hl-stage">' +
      '<div aria-hidden="true">' + rings + "</div>" +
      '<div class="hl-disc" aria-hidden="true"><div class="hl-label"><b class="hl-name">Memory Lane</b><small>33⅓ · SIDE A</small></div></div>' +
      '<div class="hl-shine" aria-hidden="true"></div>' +
      '<div class="hl-yearbox" aria-hidden="true"><span class="hl-year">1990</span></div>' +
      '<div class="hl-pulse" aria-hidden="true"></div>' +
      '<div class="hl-notes" aria-hidden="true">' + notes + "</div>" +
      '<svg class="hl-guide" viewBox="0 0 200 200" aria-hidden="true"><path d="M182 175 A 149 149 0 0 1 86 160" fill="none" stroke="#f0cd8c" stroke-width="2.2" stroke-dasharray="3 7" stroke-linecap="round"/><path d="M97 150 L86 160 L100 166" fill="none" stroke="#f0cd8c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<svg class="hl-arm" viewBox="0 0 200 200" aria-hidden="true">' +
        '<defs><linearGradient id="hl-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2d594"/><stop offset=".5" stop-color="#b58a42"/><stop offset="1" stop-color="#6e4e1f"/></linearGradient></defs>' +
        '<circle cx="156" cy="28" r="20" fill="#2a1810" stroke="url(#hl-brass)" stroke-width="3"/>' +
        '<circle cx="156" cy="28" r="8" fill="url(#hl-brass)"/>' +
        '<path d="M156 28 L150 120 Q148 150 118 172" fill="none" stroke="url(#hl-brass)" stroke-width="6" stroke-linecap="round"/>' +
        '<circle class="hl-grip" cx="116" cy="174" r="17" fill="rgba(240,205,140,.18)" stroke="#f0cd8c" stroke-width="1.5"/>' +
        '<path d="M104 166 l20 -6 l8 22 l-20 6 z" fill="#2a1810" stroke="url(#hl-brass)" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="113" cy="186" r="2.6" fill="#f2d594"/>' +
        '<path class="hl-hit" d="M156 28 L150 120 Q148 150 118 172" fill="none" stroke="transparent" stroke-width="40" stroke-linecap="round"/>' +
      "</svg>" +
      '<p class="hl-caption" aria-hidden="true">' + caption.split("").map((c) => "<span>" + (c === " " ? "&nbsp;" : c) + "</span>").join("") + "</p>" +
      '<div class="hl-cta">' +
        '<button type="button" class="hl-drop"><span class="hl-drop-dot" aria-hidden="true"></span>Drop the needle</button>' +
        '<p class="hl-tip">or drag the brass arm onto the record</p>' +
      "</div>" +
    "</div>" +
    '<button type="button" class="hl-quiet">Enter quietly</button>';
  const rim = document.createElement("div");
  rim.className = "hl-rim"; rim.setAttribute("aria-hidden", "true");
  const flash = document.createElement("div"); // sits above the iris so the whole screen glows
  flash.className = "hl-flash"; flash.setAttribute("aria-hidden", "true");
  document.body.append(ov, rim, flash);
  const lockScroll = (e) => e.preventDefault();
  ov.addEventListener("wheel", lockScroll, { passive: false });
  ov.addEventListener("touchmove", lockScroll, { passive: false });

  const q = (s) => ov.querySelector(s), qa = (s) => ov.querySelectorAll(s);
  const stage = q(".hl-stage"), disc = q(".hl-disc"), arm = q(".hl-arm"), pulse = q(".hl-pulse"), guide = q(".hl-guide");
  const glow = q(".hl-glow"), motes = qa(".hl-mote"), ringEls = qa(".hl-ring"), noteEls = qa(".hl-note");
  const year = q(".hl-year"), name = q(".hl-name"), letters = qa(".hl-caption span");
  const cta = q(".hl-cta"), dropBtn = q(".hl-drop"), quietBtn = q(".hl-quiet"), grip = q(".hl-grip");
  const warp = q(".hl-warp"), tunnel = q(".hl-tunnel"), photos = qa(".hl-photo");

  /* ---------- vinyl crackle + the soft thump of the needle landing (made in the browser, no sound file) ---------- */
  // Adapted from: "AudioBuffer - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer (filling a buffer with noise samples)
  let actx = null;
  function wakeAudio() { // called inside the visitor's click, so the browser lets the sound play
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || actx) return;
    try { actx = new AC(); actx.resume(); } catch (e) { actx = null; }
  }
  function crackle(delay) {
    if (!actx) return;
    const t0 = actx.currentTime + delay, sr = actx.sampleRate, len = Math.floor(sr * 1.6);
    const buf = actx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      let s = (Math.random() * 2 - 1) * 0.018;                          // the hiss of the groove
      if (Math.random() < 0.0009) s += (Math.random() < 0.5 ? -1 : 1) * rand(0.25, 0.7); // pops and clicks
      d[i] = s;
    }
    const src = actx.createBufferSource(), lp = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = buf; lp.type = "lowpass"; lp.frequency.value = 3800;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
    src.connect(lp); lp.connect(g); g.connect(actx.destination); src.start(t0); src.stop(t0 + 1.65);
    const o = actx.createOscillator(), og = actx.createGain();           // thump
    o.type = "sine"; o.frequency.setValueAtTime(90, t0); o.frequency.exponentialRampToValueAtTime(40, t0 + 0.18);
    og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(0.35, t0 + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
    o.connect(og); og.connect(actx.destination); o.start(t0); o.stop(t0 + 0.3);
  }

  /* ---------- while it waits, the record tilts towards the mouse and the light slides over the grooves ---------- */
  const tiltOK = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const tiltX = gsap.quickTo(stage, "rotationX", { duration: 0.7, ease: "power3.out" });
  const tiltY = gsap.quickTo(stage, "rotationY", { duration: 0.7, ease: "power3.out" });
  const shineTurn = gsap.quickTo(q(".hl-shine"), "rotation", { duration: 0.9, ease: "power3.out" });
  gsap.set(stage, { transformPerspective: 900 });
  ov.addEventListener("pointermove", (e) => {
    if (!tiltOK || !ov.classList.contains("is-waiting") || ov.classList.contains("is-dragging")) return;
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    tiltY(nx * 22); tiltX(-ny * 22); shineTurn(nx * 70);
  });
  const untilt = () => { tiltX(0); tiltY(0); };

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
  gsap.set(arm, { rotation: PARKED - 14, opacity: 0 });
  gsap.set([name, cta, guide, quietBtn], { opacity: 0 });
  gsap.set(name, { scale: 0.7 });
  gsap.set(ringEls, { opacity: 0 });
  gsap.set(noteEls, { opacity: 0, scale: 0.3 });
  motes.forEach((m) => gsap.to(m, { x: rand(-40, 40), y: rand(-60, -10), duration: rand(3, 5), ease: "sine.inOut", repeat: -1, yoyo: true }));

  /* ---------- Acts 1 + 2: plays by itself, then waits for the visitor ---------- */
  const intro = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: invite });
  intro.to(glow, { keyframes: [{ opacity: 0.55, duration: 0.07 }, { opacity: 0.08, duration: 0.09 }, { opacity: 0.8, duration: 0.06 }, { opacity: 0.3, duration: 0.12 }, { opacity: 1, duration: 0.3 }], ease: "none" }, 0.1)
    .to(motes, { opacity: () => rand(0.35, 0.9), duration: 0.8, stagger: 0.02 }, 0.35)
    .to(stage, { scale: 1, opacity: 1, rotation: 0, y: 0, duration: 1.1, ease: "expo.out" }, 0.6)
    .to(spin, { timeScale: 1.6, duration: 0.9, ease: "power2.in" }, 0.6);
  ["1990", "1980", "1970", "1960", "1950"].forEach((yr, i) => {
    const at = 0.85 + i * 0.2;
    intro.call(() => { year.textContent = yr; }, null, at)
      .fromTo(year, { yPercent: -60, opacity: 0, filter: "blur(3px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.16, ease: "power2.out", immediateRender: false }, at);
  });
  intro.to(year, { scale: 1.5, opacity: 0, duration: 0.35, ease: "power2.in" }, 1.95)
    .to(name, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(2)" }, 2.05)
    .to(spin, { timeScale: 0.55, duration: 0.8, ease: "power2.out" }, 1.9)   // slows to an idle turn while it waits
    .to(arm, { opacity: 1, rotation: PARKED, duration: 0.7, ease: "back.out(1.6)" }, 2.1)
    .to(quietBtn, { opacity: 1, duration: 0.5 }, 2.4);

  // the waiting moment: the grip glows, the dotted path shows where to drag, the button appears
  let waiting = false, hintLoop = null;
  function invite() {
    if (dropped) return;
    waiting = true;
    ov.classList.add("is-waiting");
    gsap.to(cta, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" });
    gsap.to(guide, { opacity: 0.85, duration: 0.6 });
    hintLoop = gsap.timeline({ repeat: -1, repeatDelay: 1.1 })
      .to(arm, { rotation: PARKED + 9, duration: 0.45, ease: "power2.out" })            // a little nudge: "move me"
      .to(arm, { rotation: PARKED, duration: 0.7, ease: "elastic.out(1, 0.45)" });
    gsap.fromTo(grip, { scale: 0.8, transformOrigin: "50% 50%" }, { scale: 1.25, opacity: 0.25, duration: 1, repeat: -1, yoyo: true, ease: "sine.inOut" });
    dropBtn.focus({ preventScroll: true });
  }

  /* ---------- dragging the tonearm ---------- */
  // The arm turns around its base (78% across, 14% down its own box). Work that point out
  // from the stage's layout, not the rotated box, so the maths stays steady while it turns.
  function pivot() {
    const r = stage.getBoundingClientRect(), w = r.width, armW = w * 0.62;
    return { x: r.left + w * 0.12 + armW * 0.78, y: r.top - w * 0.12 + armW * 0.14 };
  }
  const angleAt = (e, p) => Math.atan2(e.clientY - p.y, e.clientX - p.x) * 180 / Math.PI;
  let dragging = false, startAngle = 0, startRot = 0, piv = null;
  arm.addEventListener("pointerdown", (e) => {
    if (dropped || !waiting) return;
    e.preventDefault();
    untilt(); gsap.set(stage, { rotationX: 0, rotationY: 0 });
    if (hintLoop) { hintLoop.kill(); hintLoop = null; }
    startAngle = angleAt(e, piv); startRot = gsap.getProperty(arm, "rotation");
    try { arm.setPointerCapture(e.pointerId); } catch (err) { /* keep going without capture */ }
    ov.classList.add("is-dragging");
    gsap.to(guide, { opacity: 0.35, duration: 0.3 });
  });
  arm.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    let rot = startRot + (angleAt(e, piv) - startAngle);
    rot = Math.max(PARKED - 6, Math.min(ON_RECORD + 2, rot));
    gsap.set(arm, { rotation: rot });
    if (rot >= CATCH) { dragging = false; drop(true); }   // it's over the grooves: let it fall
  });
  const release = () => {
    if (!dragging) return;
    dragging = false; ov.classList.remove("is-dragging");
    gsap.to(arm, { rotation: PARKED, duration: 0.8, ease: "elastic.out(1, 0.5)" }); // not far enough: it springs back
    gsap.to(guide, { opacity: 0.85, duration: 0.3 });
  };
  arm.addEventListener("pointerup", release);
  arm.addEventListener("pointercancel", release);

  // tapping the record or the button swings the arm over for you
  disc.addEventListener("click", () => { if (waiting) drop(true); });
  dropBtn.addEventListener("click", () => drop(true));
  quietBtn.addEventListener("click", () => drop(false));
  ov.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); drop(false); }
    if ((e.key === "Enter" || e.key === " ") && e.target === ov) { e.preventDefault(); drop(true); }
  });

  /* ---------- Acts 3 + 4: the needle drops, then the room opens up ---------- */
  let dropped = false;
  function drop(withMusic) {
    if (dropped) return;
    dropped = true; waiting = false;
    if (withMusic) { wakeAudio(); if (window.__heroMusicStart) window.__heroMusicStart(); } // still inside the visitor's click: sound is allowed
    intro.progress(1, true);
    if (hintLoop) hintLoop.kill();
    gsap.killTweensOf([grip, arm]);
    ov.classList.remove("is-waiting", "is-dragging");
    gsap.set(year, { opacity: 0 }); gsap.set(name, { opacity: 1, scale: 1 });

    const quick = !withMusic;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
    tl.to([cta, guide, quietBtn, q(".hl-dust")], { opacity: 0, duration: 0.3 }, 0)
      .to(arm, { rotation: ON_RECORD, duration: quick ? 0.3 : 0.45, ease: "power2.inOut" }, 0)
      .to(spin, { timeScale: 1.2, duration: 0.5 }, 0);
    let at = quick ? 0.3 : 0.45;
    if (!quick) {
      tl.to(arm, { y: 3, scale: 0.985, duration: 0.1, ease: "power1.in", yoyo: true, repeat: 1 }, at)
        .fromTo(pulse, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.4, duration: 0.8, ease: "power2.out" }, at + 0.05)
        .to(stage, { scale: 1.04, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, at + 0.05)
        .to(glow, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power1.out" }, at + 0.05)
        .fromTo(ringEls, { opacity: 0.85, scale: 0.42 }, { opacity: 0, scale: 1.9, duration: 1.3, stagger: 0.22, ease: "power1.out" }, at + 0.1);
      noteEls.forEach((n, i) => {
        const ang = (i / noteEls.length) * Math.PI * 2 + rand(-0.25, 0.25), dist = rand(0.62, 0.95);
        tl.fromTo(n,
          { opacity: 0, scale: 0.3, x: 0, y: 0, rotation: rand(-30, 30) },
          { opacity: 1, scale: rand(0.8, 1.25), x: () => Math.cos(ang) * stage.offsetWidth * dist, y: () => Math.sin(ang) * stage.offsetWidth * dist - 20,
            rotation: rand(-25, 25), duration: 1.05, ease: "power2.out" }, at + 0.15 + i * 0.045)
          .to(n, { opacity: 0, y: "-=26", duration: 0.45, ease: "power1.in" }, at + 0.8 + i * 0.03);
      });
      tl.to(letters, { opacity: 1, duration: 0.05, stagger: 0.026, ease: "none" }, at + 0.15);
      crackle(at);
      at += 1.2;

      /* The time tunnel: dive into the spinning label while gold streaks rush past
         and old family photos fly out of the record towards you, newest to oldest. */
      const T = at, DIVE = 1.7;
      tl.to(q(".hl-caption"), { opacity: 0, y: 12, duration: 0.3, ease: "power2.in" }, T)
        .to(arm, { rotation: -10, opacity: 0, duration: 0.4, ease: "power2.in" }, T)
        .to(stage, { scale: 0.92, duration: 0.25, ease: "power2.inOut" }, T)                       // a breath in...
        .to(stage, { scale: 7, rotation: "+=200", duration: DIVE, ease: "power3.in" }, T + 0.25)  // ...then fall into the record
        .to(spin, { timeScale: 5, duration: DIVE, ease: "power2.in" }, T + 0.25)
        .to(stage, { opacity: 0, duration: 0.5, ease: "power1.in" }, T + DIVE - 0.25)
        .fromTo(warp, { opacity: 0, scale: 0.35, rotation: 0 }, { opacity: 1, scale: 2.4, rotation: 70, duration: DIVE + 0.2, ease: "power2.in" }, T + 0.3)
        .to(glow, { scale: 1.6, opacity: 1, duration: DIVE, ease: "power2.in" }, T + 0.3);
      photos.forEach((p, i) => {
        const ang = rand(0, Math.PI * 2), far = Math.max(innerWidth, innerHeight) * rand(0.62, 0.85);
        tl.fromTo(p,
          { opacity: 0, scale: 0.06, x: 0, y: 0, rotation: rand(-60, 60), filter: "sepia(1) brightness(1.3)" },
          { opacity: 1, scale: rand(1.3, 1.9), x: Math.cos(ang) * far, y: Math.sin(ang) * far, rotation: rand(-18, 18), filter: "sepia(.35) brightness(1)",
            duration: 1.05, ease: "power3.in" }, T + 0.4 + i * 0.12)
          .to(p, { opacity: 0, duration: 0.25, ease: "power1.in" }, T + 0.4 + i * 0.12 + 0.82);
      });
      at = T + DIVE + 0.15;
      tl.to(flash, { opacity: 1, duration: 0.22, ease: "power2.in" }, at - 0.2)                 // a burst of warm light...
        .set([warp, tunnel], { opacity: 0 }, at)
        .to(flash, { opacity: 0, duration: 0.9, ease: "power2.out" }, at + 0.05);              // ...and the room is there
    } else {
      tl.to(stage, { scale: 0.93, duration: 0.3, ease: "power2.inOut" }, at - 0.3)
        .to(q(".hl-caption"), { opacity: 0, duration: 0.3 }, at)
        .to(arm, { rotation: -20, opacity: 0, duration: 0.45, ease: "power2.in" }, at)
        .to(stage, { scale: 2.6, rotation: 40, opacity: 0, duration: 0.95, ease: "power2.in" }, at);
    }
    // the iris opens and the page intro starts underneath
    tl.add("reveal", at)
      .call(() => { if (window.__heroLaunchSkip) window.__heroLaunchSkip(); }, null, "reveal")
      .set(rim, { opacity: 1 }, "reveal")
      .to(iris, { r: () => maxR(), duration: quick ? 1.15 : 0.95, ease: quick ? "power3.inOut" : "power3.out", onUpdate: paintIris }, "reveal")
      .to(rim, { opacity: 0, duration: 0.35, ease: "power1.in" }, quick ? "reveal+=0.8" : "reveal+=0.6");

    // the room settles in as it is revealed
    const scene = document.querySelector(".hero-toon .toon-scene");
    const people = [".hero-toon .tn-girl", ".hero-toon .tn-gran"].map((s) => document.querySelector(s)).filter(Boolean);
    if (scene) tl.from(scene, { scale: 1.16, transformOrigin: "50% 62%", duration: 1.7, ease: "expo.out", clearProps: "transform" }, at + 0.15);
    if (people.length) tl.from(people, { y: 46, opacity: 0, duration: 0.95, ease: "back.out(1.7)", stagger: 0.14, clearProps: "transform,opacity" }, at + 0.35);
    window.__heroLaunchTl = tl;
  }
  window.__heroLaunchTl = intro; // handy for checking a single frame in the browser console

  function finish() {
    spin.kill(); gsap.killTweensOf(motes);
    ov.remove(); rim.remove(); flash.remove();
  }
})();
