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
  const MEMORIES = [["film-1994.jpg", 1994], ["mem-living.jpg", 1991], ["roadtrip.jpg", 1988], ["mem-baking.jpg", 1985], ["mem-picnic.jpg", 1983], ["mem-concert.jpg", 1979],
    ["mem-bonfire.jpg", 1976], ["mem-dance.jpg", 1972], ["sunburst.jpg", 1969], ["wedding-dance.jpg", 1967], ["film-1962.jpg", 1962], ["mem-wedding.jpg", 1959],
    ["portrait-grandma.jpg", 1955], ["gazette.jpg", 1952], ["film-1948.jpg", 1948]];
  // the faint photo behind the record for each decade you spin through (1990s ... 1950s)
  const GHOSTS = ["film-1994.jpg", "roadtrip.jpg", "mem-dance.jpg", "film-1962.jpg", "portrait-grandma.jpg"];
  const FROM = new Date().getFullYear(), TO = 1950, TURNS = 720; // two full turns backwards takes you all the way back
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5l11-2v12.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.4" cy="17.6" rx="3" ry="2.3" fill="currentColor"/><ellipse cx="17.4" cy="15.6" rx="3" ry="2.3" fill="currentColor"/></svg>';
  const NOTE1 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V3.5q4 1 6 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><ellipse cx="9.2" cy="18.2" rx="3.2" ry="2.4" fill="currentColor"/></svg>';

  /* ---------- build the overlay ---------- */
  const ov = document.createElement("div");
  ov.className = "hl-launch";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", "Welcome to Memory Lane. Spin the record back to 1950 to enter.");
  const caption = "SIDE A — NOW PLAYING";
  let dust = "", rings = "", notes = "", bars = "";
  for (let i = 0; i < 56; i++) bars += '<i style="--a:' + (i * 360 / 56).toFixed(2) + 'deg"><b></b></i>'; // a ring of equalizer bars around the record
  for (let i = 0; i < 26; i++) dust += '<i class="hl-mote" style="left:' + rand(8, 92).toFixed(1) + "%;top:" + rand(8, 92).toFixed(1) + "%;--s:" + rand(1.5, 4).toFixed(1) + 'px"></i>';
  for (let i = 0; i < 4; i++) rings += '<span class="hl-ring"></span>';
  for (let i = 0; i < 10; i++) notes += '<span class="hl-note">' + (i % 3 ? NOTE : NOTE1) + "</span>";
  ov.innerHTML =
    '<div class="hl-glow" aria-hidden="true"></div>' +
    '<div class="hl-ghosts" aria-hidden="true">' + GHOSTS.map((g) => '<img src="images/' + g + '" alt="" decoding="async">').join("") + "</div>" +
    '<div class="hl-age" aria-hidden="true"></div>' +
    '<div class="hl-dust" aria-hidden="true">' + dust + "</div>" +
    '<div class="hl-warp" aria-hidden="true"></div>' +
    '<div class="hl-decades" aria-hidden="true">' + ["1990s", "1980s", "1970s", "1960s", "1950s"].map((d) => '<b class="hl-decade">' + d + "</b>").join("") + "</div>" +
    '<div class="hl-tunnel" aria-hidden="true">' + MEMORIES.map((m) =>
      '<figure class="hl-photo"><img src="images/' + m[0] + '" alt="" decoding="async"><figcaption>' + m[1] + "</figcaption></figure>").join("") + "</div>" +
    '<div class="hl-stage">' +
      '<div class="hl-when" aria-hidden="true"><span class="hl-when-yr">' + FROM + '</span><small>spin back to ' + TO + "</small></div>" +
      '<div class="hl-title" aria-hidden="true"><b>' + "Memory Lane".split("").map((c) => "<span>" + (c === " " ? "&nbsp;" : c) + "</span>").join("") + "</b><small>a record of us &middot; side a</small></div>" +
      '<div class="hl-eq" aria-hidden="true">' + bars + "</div>" +
      '<div aria-hidden="true">' + rings + "</div>" +
      '<svg class="hl-prog" viewBox="0 0 100 100" aria-hidden="true"><circle class="hl-prog-track" cx="50" cy="50" r="48"/><circle class="hl-prog-fill" cx="50" cy="50" r="48" pathLength="100"/></svg>' +
      '<div class="hl-disc" aria-hidden="true"><div class="hl-label"><b class="hl-name">Memory Lane</b><small>33⅓ · SIDE A</small></div></div>' +
      '<div class="hl-shine" aria-hidden="true"></div>' +
      '<div class="hl-yearbox" aria-hidden="true"><span class="hl-year">1990</span></div>' +
      '<div class="hl-pulse" aria-hidden="true"></div>' +
      '<div class="hl-notes" aria-hidden="true">' + notes + "</div>" +
      // a dotted arrow curving anticlockwise under the record: "spin me backwards"
      '<svg class="hl-guide" viewBox="0 0 100 100" aria-hidden="true"><path class="hl-guide-path" d="M20 84 A 46 46 0 0 0 80 84" fill="none" stroke="#f0cd8c" stroke-width="1.1" stroke-dasharray="1.6 3.4" stroke-linecap="round"/><path d="M73 86.5 L80.5 83.5 L80 91.5" fill="none" stroke="#f0cd8c" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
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
        '<p class="hl-tip">Grab the record and spin it backwards</p>' +
        '<button type="button" class="hl-drop"><span class="hl-drop-dot" aria-hidden="true"></span>or take me back to ' + TO + "</button>" +
      "</div>" +
    "</div>" +
    '<div class="hl-leader" aria-hidden="true"><div class="hl-leader-sweep"></div>' +
      '<svg class="hl-leader-marks" viewBox="0 0 200 200"><circle cx="100" cy="100" r="66"/><circle cx="100" cy="100" r="80"/><path d="M0 100H200M100 0V200"/></svg>' +
      '<b class="hl-leader-num">3</b><i class="hl-grain"></i><span class="hl-scratch"></span><span class="hl-scratch"></span><span class="hl-scratch"></span></div>' +
    '<button type="button" class="hl-quiet">Enter quietly</button>';
  const rim = document.createElement("div");
  rim.className = "hl-rim"; rim.setAttribute("aria-hidden", "true");
  const flash = document.createElement("div"); // sits above the iris so the whole screen glows
  flash.className = "hl-flash"; flash.setAttribute("aria-hidden", "true");
  // velvet stage curtains, closed over everything, that part to show the room
  const curtains = document.createElement("div");
  curtains.className = "hl-curtains"; curtains.setAttribute("aria-hidden", "true");
  const FOLDS = 13; // each curtain is built from separate velvet folds, so they can bunch up and swing like real fabric
  const foldHTML = '<span class="hl-fold"></span>'.repeat(FOLDS);
  curtains.innerHTML = '<div class="hl-curtain hl-curtain-l">' + foldHTML + '</div><div class="hl-curtain hl-curtain-r">' + foldHTML + "</div>" +
    '<div class="hl-spot"></div><div class="hl-valance"><i class="hl-tassel"></i><i class="hl-tassel"></i><i class="hl-tassel"></i><i class="hl-tassel"></i><i class="hl-tassel"></i></div><div class="hl-footlight"></div>';
  document.body.append(ov, rim, flash, curtains);
  const lockScroll = (e) => e.preventDefault();
  ov.addEventListener("wheel", lockScroll, { passive: false });
  ov.addEventListener("touchmove", lockScroll, { passive: false });

  const q = (s) => ov.querySelector(s), qa = (s) => ov.querySelectorAll(s);
  const stage = q(".hl-stage"), disc = q(".hl-disc"), arm = q(".hl-arm"), pulse = q(".hl-pulse"), guide = q(".hl-guide");
  const glow = q(".hl-glow"), motes = qa(".hl-mote"), ringEls = qa(".hl-ring"), noteEls = qa(".hl-note");
  const year = q(".hl-year"), name = q(".hl-name"), letters = qa(".hl-caption span");
  const cta = q(".hl-cta"), dropBtn = q(".hl-drop"), quietBtn = q(".hl-quiet"), grip = q(".hl-grip");
  const warp = q(".hl-warp"), tunnel = q(".hl-tunnel"), photos = qa(".hl-photo"), decades = qa(".hl-decade");
  const when = q(".hl-when"), whenYr = q(".hl-when-yr"), prog = q(".hl-prog"), progFill = q(".hl-prog-fill");
  const ghosts = qa(".hl-ghosts img"), age = q(".hl-age"), guidePath = q(".hl-guide-path");
  const barEls = qa(".hl-eq b"), title = q(".hl-title"), titleChars = qa(".hl-title b span"), titleSub = q(".hl-title small");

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
  // the "rewinding tape" scratch while you spin the record: looping noise whose loudness and pitch follow your hand
  let scr = null;
  function scratchStart() {
    if (!actx || scr) return;
    const len = actx.sampleRate * 2, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = buf; src.loop = true; bp.type = "bandpass"; bp.Q.value = 2.2; bp.frequency.value = 500; g.gain.value = 0;
    src.connect(bp); bp.connect(g); g.connect(actx.destination); src.start();
    scr = { src, bp, g };
  }
  function scratch(speed) { // speed in degrees per millisecond
    if (!scr) return;
    const t = actx.currentTime, s = Math.min(1, speed / 1.2);
    scr.g.gain.setTargetAtTime(s * 0.16, t, 0.03);
    scr.bp.frequency.setTargetAtTime(300 + s * 1900, t, 0.04);
  }
  function tick() { // a soft click each time you pass into a new decade
    if (!actx) return;
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.1);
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
  let spin = gsap.to(disc, { rotation: "+=360", duration: 1.8, ease: "none", repeat: -1 });
  spin.timeScale(0.15);
  function respin(ts) { // restart the idle spin from wherever the record is now
    spin.kill();
    spin = gsap.to(disc, { rotation: "+=360", duration: 1.8, ease: "none", repeat: -1 });
    spin.timeScale(ts);
  }
  gsap.set(glow, { opacity: 0 });
  gsap.set(motes, { opacity: 0 });
  gsap.set(stage, { x: () => -innerWidth * 0.75, rotation: -620, scale: 0.85, opacity: 1 }); // off-screen, ready to roll in
  gsap.set(arm, { rotation: PARKED - 14, opacity: 0 });
  gsap.set([name, cta, guide, quietBtn, when, prog, year], { opacity: 0 });
  gsap.set(name, { scale: 0.7 });
  gsap.set(ringEls, { opacity: 0 });
  gsap.set(noteEls, { opacity: 0, scale: 0.3 });
  gsap.set([warp, flash, ghosts, age, decades], { opacity: 0 }); gsap.set(photos, { opacity: 0 });
  gsap.set(progFill, { strokeDashoffset: 100 });
  motes.forEach((m) => gsap.to(m, { x: rand(-40, 40), y: rand(-60, -10), duration: rand(3, 5), ease: "sine.inOut", repeat: -1, yoyo: true }));

  /* ---------- Acts 1 + 2: the lamp flickers on, the record rolls in like a wheel, then it waits ---------- */
  const intro = gsap.timeline({ defaults: { ease: "power3.out", force3D: false }, onComplete: invite });
  intro.to(glow, { keyframes: [{ opacity: 0.55, duration: 0.07 }, { opacity: 0.08, duration: 0.09 }, { opacity: 0.8, duration: 0.06 }, { opacity: 0.3, duration: 0.12 }, { opacity: 1, duration: 0.3 }], ease: "none" }, 0.1)
    .to(motes, { opacity: () => rand(0.35, 0.9), duration: 0.8, stagger: 0.02 }, 0.35)
    .to(quietBtn, { opacity: 1, duration: 0.5 }, 1.2)                                    // "Enter quietly" is there early, for anyone in a hurry
    // Act 1: a long roll in from the left, overshooting, rocking back, two little bounces
    .to(stage, { x: 0, rotation: 0, scale: 1, duration: 2.6, ease: "back.out(1.2)" }, 0.5)
    .to(stage, { keyframes: [{ y: -18, duration: 0.2, ease: "power2.out" }, { y: 0, duration: 0.55, ease: "bounce.out" }] }, 2.85)
    .to(spin, { timeScale: 1.4, duration: 1.4, ease: "power2.in" }, 0.6)
    // Act 2: the gold ring of bars blooms round the record and dances to a beat while the record thumps,
    // and "Memory Lane" writes itself in gold above it, letter by letter
    .fromTo(barEls, { scaleY: 0 }, { scaleY: () => rand(0.35, 1), duration: 0.5, ease: "back.out(2.5)", stagger: { each: 0.016, from: "start" } }, 3.2)
    .to(barEls, { scaleY: () => rand(0.12, 1), duration: 0.18, ease: "sine.inOut", repeat: 17, repeatRefresh: true }, 4.1)   // ends at 7.34, just before the ring sinks
    .to(stage, { scale: 1.035, duration: 0.18, ease: "power1.out", yoyo: true, repeat: 15 }, 4.1)
    .fromTo(titleChars, { opacity: 0, y: -40, rotation: () => rand(-25, 25), scale: 1.6 },
      { opacity: 1, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: "back.out(2.2)", stagger: 0.1 }, 3.5)
    .fromTo(titleSub, { opacity: 0, letterSpacing: "0.9em" }, { opacity: 1, letterSpacing: "0.34em", duration: 1, ease: "power2.out" }, 4.8)
    .to(titleChars, { color: "#fffaf0", scale: 1.12, duration: 0.16, ease: "power1.out", yoyo: true, repeat: 1, stagger: 0.06 }, 5.3)   // a shimmer runs along the letters
    .to(titleChars, { color: "#fffaf0", scale: 1.12, duration: 0.16, ease: "power1.out", yoyo: true, repeat: 1, stagger: 0.06 }, 6.4)   // ...and again
    // Act 3: the ring sinks back, the title falls onto the label and becomes it
    .to(barEls, { scaleY: 0, duration: 0.45, ease: "power2.in", stagger: { each: 0.006, from: "end" } }, 7.4)
    .to(title, { y: () => stage.offsetWidth * 0.55, scale: 0.18, opacity: 0, duration: 0.7, ease: "power3.in" }, 7.4)
    .to(name, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2)" }, 8.05)
    .fromTo(pulse, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.5, duration: 0.9, ease: "power2.out" }, 8.05)
    .to(spin, { timeScale: 0.45, duration: 1, ease: "power2.out" }, 7.9)   // slows to an idle turn while it waits
    .to(arm, { opacity: 1, rotation: PARKED, duration: 0.8, ease: "back.out(1.6)" }, 8.2)
    .fromTo(when, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7 }, 8.4)
    .to(prog, { opacity: 1, duration: 0.7 }, 8.5);

  // the waiting moment: the arrow under the record flows anticlockwise, the record gives a little backwards wiggle
  let waiting = false, hintLoop = null, flowLoop = null;
  function invite() {
    if (dropped) return;
    waiting = true;
    ov.classList.add("is-waiting");
    gsap.fromTo(cta, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" });
    gsap.to(guide, { opacity: 0.9, duration: 0.6 });
    flowLoop = gsap.to(guidePath, { strokeDashoffset: -10, duration: 0.9, ease: "none", repeat: -1 });
    hintLoop = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 0.8 })
      .to(guide, { rotation: -16, transformOrigin: "50% 50%", duration: 0.4, ease: "power2.out" })   // the arrow swings round: "spin me this way"
      .to(guide, { rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
    dropBtn.focus({ preventScroll: true });
  }
  function stopHint() {
    if (hintLoop) { hintLoop.kill(); hintLoop = null; gsap.to(guide, { rotation: 0, duration: 0.2 }); }
  }

  /* ---------- the interaction: spin the record backwards to travel back in time ---------- */
  // Every degree you turn it anticlockwise moves the year back. Two full turns = today to 1950.
  let travel = 0, lastYr = FROM, lastGhost = -1, arrivedAt1950 = false;
  function setTravel(v) {
    if (arrivedAt1950) return;
    travel = Math.max(0, Math.min(1, v));
    const yr = Math.round(FROM - travel * (FROM - TO));
    if (yr !== lastYr) {
      whenYr.textContent = yr;
      if (Math.floor(yr / 10) !== Math.floor(lastYr / 10)) { // a new decade: click, pop, new photo behind
        tick();
        gsap.fromTo(whenYr, { scale: 1.22, color: "#fff4dc" }, { scale: 1, color: "#f0cd8c", duration: 0.45, ease: "back.out(3)", overwrite: true, force3D: false });
      }
      lastYr = yr;
    }
    gsap.set(progFill, { strokeDashoffset: 100 - travel * 100 });
    gsap.set(age, { opacity: travel * 0.85 });                         // the room turns sepia as you go back
    const gi = yr > 1999 ? -1 : Math.min(GHOSTS.length - 1, Math.floor((1999 - yr) / 10));
    if (gi !== lastGhost) {
      ghosts.forEach((g, i) => gsap.to(g, { opacity: i === gi ? 0.34 : 0, scale: i === gi ? 1 : 1.08, duration: 0.6, overwrite: true }));
      lastGhost = gi;
    }
    if (travel >= 1) arrive();
  }
  function arrive() { // 1950: the year flares, then the needle drops by itself
    arrivedAt1950 = true; spinning = false;
    if (scr) scr.g.gain.setTargetAtTime(0, actx.currentTime, 0.05);
    gsap.fromTo(whenYr, { scale: 1.6, textShadow: "0 0 30px rgba(255,214,140,.9)" }, { scale: 1, textShadow: "0 0 0 rgba(0,0,0,0)", duration: 0.7, ease: "expo.out", force3D: false });
    drop(true);
  }

  const centre = () => { const r = stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const angleAt = (e, c) => Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180 / Math.PI;
  let spinning = false, lastAng = 0, lastT = 0, c0 = null;
  disc.addEventListener("pointerdown", (e) => {
    if (dropped || !waiting) return;
    e.preventDefault();
    wakeAudio(); scratchStart();
    stopHint(); untilt(); gsap.set(stage, { rotationX: 0, rotationY: 0 });
    spin.pause();
    c0 = centre(); lastAng = angleAt(e, c0); lastT = performance.now();
    spinning = true; ov.classList.add("is-dragging");
    gsap.to(guide, { opacity: 0.35, duration: 0.3 });
    try { disc.setPointerCapture(e.pointerId); } catch (err) { /* keep going without capture */ }
  });
  disc.addEventListener("pointermove", (e) => {
    if (!spinning) return;
    const a = angleAt(e, c0);
    let d = a - lastAng;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    lastAng = a;
    const now = performance.now(), dt = Math.max(8, now - lastT); lastT = now;
    gsap.set(disc, { rotation: "+=" + d });
    scratch(Math.abs(d) / dt);
    setTravel(travel - d / TURNS);   // anticlockwise (negative) = back in time; clockwise brings you forward again
  });
  const letGo = () => {
    if (scr) scr.g.gain.setTargetAtTime(0, actx.currentTime, 0.06);
    if (dropped) { if (window.__heroMusicStart) window.__heroMusicStart(); return; } // a second chance for strict browsers: pointerup counts as a click
    if (!spinning) return;
    spinning = false; ov.classList.remove("is-dragging");
    respin(0.45);
    gsap.to(guide, { opacity: 0.9, duration: 0.3 });
  };
  disc.addEventListener("pointerup", letGo);
  disc.addEventListener("pointercancel", letGo);

  // the button / Enter: the record rewinds itself all the way back to 1950
  let autoTw = null;
  function autoRewind() {
    if (dropped || autoTw) return;
    wakeAudio(); scratchStart();
    stopHint(); untilt(); spin.pause();
    const from = travel, startRot = gsap.getProperty(disc, "rotation"), px = { v: from };
    let prevRot = startRot;
    autoTw = gsap.to(px, { v: 1, duration: 0.6 + 2.6 * (1 - from), ease: "power2.inOut",
      onUpdate() {
        const rot = startRot - (px.v - from) * TURNS * 1.5;
        scratch(Math.abs(rot - prevRot) / 16); prevRot = rot;
        gsap.set(disc, { rotation: rot });
        setTravel(px.v);
      } });
  }
  // mouse wheel / trackpad also turns it
  ov.addEventListener("wheel", (e) => {
    if (dropped || !waiting || autoTw) return;
    stopHint(); spin.pause();
    const d = Math.max(-40, Math.min(40, e.deltaY)) * 0.6;
    gsap.set(disc, { rotation: "-=" + d });
    setTravel(travel + d / TURNS);
    clearTimeout(ov._wheelRest); ov._wheelRest = setTimeout(() => { if (!dropped) respin(0.45); }, 400);
  }, { passive: true });

  dropBtn.addEventListener("click", autoRewind);
  quietBtn.addEventListener("click", () => drop(false));
  ov.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); drop(false); }
    if ((e.key === "ArrowLeft" || e.key === "ArrowDown") && waiting && !dropped) { // keyboard: each press goes back a few years
      e.preventDefault(); wakeAudio(); stopHint(); spin.pause();
      gsap.to(disc, { rotation: "-=" + TURNS * 0.08, duration: 0.3, ease: "power2.out" });
      setTravel(travel + 0.08);
    }
    if ((e.key === "Enter" || e.key === " ") && e.target === ov) { e.preventDefault(); autoRewind(); }
  });

  /* ---------- Acts 3 + 4: the needle drops, then the room opens up ---------- */
  let dropped = false;
  function drop(withMusic) {
    if (dropped) return;
    dropped = true; waiting = false;
    if (withMusic) { wakeAudio(); if (window.__heroMusicStart) window.__heroMusicStart(); } // still inside the visitor's click: sound is allowed
    intro.progress(1, true);
    if (hintLoop) hintLoop.kill();
    if (flowLoop) flowLoop.kill();
    if (autoTw && !arrivedAt1950) autoTw.kill();
    gsap.killTweensOf([grip, arm]);
    ov.classList.remove("is-waiting", "is-dragging");
    gsap.set(year, { opacity: 0 }); gsap.set(name, { opacity: 1, scale: 1 });
    if (spin.paused()) respin(0.6);

    const quick = !withMusic;
    // force3D:false keeps everything as flat 2D drawing, so the browser redraws it crisp at every size (no blurry stretched bitmap)
    gsap.set(stage, { rotationX: 0, rotationY: 0, transformPerspective: 0 });
    const tl = gsap.timeline({ defaults: { ease: "power3.out", force3D: false }, onComplete: finish });
    tl.to([cta, guide, quietBtn, q(".hl-dust"), title], { opacity: 0, duration: 0.3 }, 0)
      .to(stage, { rotation: 0, duration: 0.3 }, 0)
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
      at += 1.7;   // let the rings, notes and "now playing" breathe a little longer

      /* The time tunnel: dive into the spinning label while gold streaks rush past
         and old family photos fly out of the record towards you, newest to oldest. */
      const T = at, DIVE = 5;   // a longer fall through the decades
      tl.to([when, prog, ghosts, age], { opacity: 0, duration: 0.5, ease: "power1.in" }, T)
        .to(q(".hl-caption"), { opacity: 0, y: 12, duration: 0.3, ease: "power2.in" }, T)
        .to(arm, { rotation: -10, opacity: 0, duration: 0.4, ease: "power2.in" }, T)
        .to(stage, { scale: 0.92, duration: 0.25, ease: "power2.inOut" }, T)                       // a breath in...
        // ...then a long fall into the record: slow at first, faster and faster
        .to(stage, { scale: 8, rotation: "+=420", duration: DIVE, ease: "power2.in" }, T + 0.25)
        .to(spin, { timeScale: 6, duration: DIVE, ease: "power2.in" }, T + 0.25)
        .to(stage, { opacity: 0, duration: 0.6, ease: "power1.in" }, T + DIVE - 0.35)
        .fromTo(warp, { opacity: 0, scale: 0.3, rotation: 0 }, { opacity: 1, scale: 2.6, rotation: 160, duration: DIVE + 0.2, ease: "power1.in" }, T + 0.3)
        .to(glow, { scale: 1.7, opacity: 1, duration: DIVE, ease: "power2.in" }, T + 0.3);
      // each photo leaves the record when the tunnel passes its year, so you travel 1994 -> 1948
      const timeFor = (yr) => T + 0.5 + ((1996 - yr) / (1996 - 1946)) * (DIVE - 0.9);
      photos.forEach((p, i) => {
        const ang = (i * 2.4) + rand(-0.4, 0.4), far = Math.max(innerWidth, innerHeight) * rand(0.6, 0.85), t = timeFor(MEMORIES[i][1]);
        tl.fromTo(p,
          { opacity: 0, scale: 0.05, x: 0, y: 0, rotation: rand(-70, 70), filter: "sepia(1) brightness(1.2)" },
          { opacity: 1, scale: rand(0.95, 1.25), x: Math.cos(ang) * far, y: Math.sin(ang) * far, rotation: rand(-18, 18), filter: "sepia(.3) brightness(1)",
            duration: 1.6, ease: "power3.in" }, t)
          .to(p, { opacity: 0, duration: 0.35, ease: "power1.in" }, t + 1.25);
      });
      // big gold decade titles rush past in the middle: 1990s, 1980s ... 1950s
      decades.forEach((d, i) => {
        const t = timeFor(1995 - i * 10);
        tl.fromTo(d, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, t)   // one title at a time
          .to(d, { opacity: 0, scale: 1.6, duration: 0.3, ease: "power2.in" }, t + 0.45);
      });
      at = T + DIVE + 0.15;
      tl.to(flash, { opacity: 1, duration: 0.22, ease: "power2.in" }, at - 0.2)                 // a burst of warm light...
        .set([warp, tunnel], { opacity: 0 }, at)
        .to(flash, { opacity: 0, duration: 0.9, ease: "power2.out" }, at + 0.05);              // ...out of the light comes...

      /* Act 5: an old cinema film countdown, 3 - 2 - 1, sepia, scratchy, flickering */
      const leader = q(".hl-leader"), lnum = q(".hl-leader-num"), sweep = q(".hl-leader-sweep"), grain = q(".hl-grain"), scratches = qa(".hl-scratch");
      const C = at;
      tl.set(stage, { opacity: 0 }, C)
        .set(leader, { opacity: 1 }, C)
        .to(leader, { keyframes: [{ opacity: 0.75, duration: 0.05 }, { opacity: 1, duration: 0.06 }, { opacity: 0.85, duration: 0.05 }, { opacity: 1, duration: 0.08 }], repeat: 6, repeatDelay: 0.25, ease: "none" }, C + 0.2)
        .to(grain, { backgroundPosition: () => Math.round(rand(0, 200)) + "px " + Math.round(rand(0, 200)) + "px", duration: 0.06, ease: "steps(1)", repeat: 55, repeatRefresh: true }, C)
        .to(scratches, { x: () => rand(-innerWidth * 0.4, innerWidth * 0.4), opacity: () => rand(0.15, 0.6), duration: 0.12, ease: "steps(1)", repeat: 27, repeatRefresh: true }, C);
      ["3", "2", "1"].forEach((n, i) => {
        const c = C + 0.15 + i * 1.0;
        tl.call(() => { lnum.textContent = n; }, null, c)
          .fromTo(sweep, { "--sweep": "0deg" }, { "--sweep": "360deg", duration: 1.0, ease: "none", immediateRender: false }, c)
          .fromTo(lnum, { scale: 1.25, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.25, ease: "power2.out", immediateRender: false }, c);
      });
      at = C + 3.2;

      /* Act 6: velvet curtains. They swing shut over the last frame of film, settle with a sway,
         a ripple runs through the folds and the footlights come up... then they gather to the sides,
         each fold bunching up and the hem trailing behind like heavy fabric. */
      const curL = curtains.querySelector(".hl-curtain-l"), curR = curtains.querySelector(".hl-curtain-r");
      const foldsL = curL.querySelectorAll(".hl-fold"), foldsR = curR.querySelectorAll(".hl-fold");
      const valance = curtains.querySelector(".hl-valance"), foot = curtains.querySelector(".hl-footlight"), spot = curtains.querySelector(".hl-spot");
      const tassels = curtains.querySelectorAll(".hl-tassel");
      const S = at - 0.75;   // start closing while "1" is still on screen
      tl.set(curtains, { visibility: "visible" }, S)
        .fromTo([curL, curR], { width: "0vw" }, { width: "51vw", duration: 0.95, ease: "power3.out" }, S)
        .fromTo(curL, { skewX: -9 }, { skewX: 0, duration: 1.5, ease: "elastic.out(1, 0.35)" }, S)          // the hem trails, then swings back
        .fromTo(curR, { skewX: 9 }, { skewX: 0, duration: 1.5, ease: "elastic.out(1, 0.35)" }, S)
        .fromTo(valance, { yPercent: -100 }, { yPercent: 0, duration: 0.7, ease: "back.out(1.6)" }, S + 0.1)
        .fromTo(tassels, { rotation: 18 }, { rotation: 0, duration: 1.6, ease: "elastic.out(1.2, 0.25)", stagger: 0.05 }, S + 0.3)
        .set(ov, { autoAlpha: 0 }, S + 0.95)
        .fromTo(foot, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out" }, S + 0.9)
        .fromTo(spot, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, S + 1.1)
        // a ripple runs out from the middle through every fold: someone is moving behind the curtain
        .to([...foldsL].reverse(), { skewX: 4, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: 0.045 }, S + 1.45)
        .to(foldsR, { skewX: -4, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: 0.045 }, S + 1.45);
      const O = S + 2.3;   // ...and open
      tl.to(spot, { opacity: 0, duration: 0.6 }, O)
        // the curtains draw back to the sides, the folds nearest the middle gathering last
        .to([curL, curR], { width: "11vw", duration: 2.1, ease: "power3.inOut" }, O)
        .to(curL, { keyframes: [{ skewX: 7, duration: 0.9, ease: "power2.in" }, { skewX: 0, duration: 1.6, ease: "elastic.out(1, 0.4)" }] }, O)
        .to(curR, { keyframes: [{ skewX: -7, duration: 0.9, ease: "power2.in" }, { skewX: 0, duration: 1.6, ease: "elastic.out(1, 0.4)" }] }, O)
        .to(tassels, { rotation: () => rand(-22, 22), duration: 0.5, ease: "power2.out", yoyo: true, repeat: 3, stagger: 0.04 }, O)
        // once gathered, the curtains and pelmet slide away so the whole room shows
        .to(curL, { xPercent: -110, duration: 0.9, ease: "power2.in" }, O + 2.6)
        .to(curR, { xPercent: 110, duration: 0.9, ease: "power2.in" }, O + 2.6)
        .to(valance, { yPercent: -110, duration: 0.9, ease: "power2.in" }, O + 2.7)
        .to(foot, { opacity: 0, duration: 1.2, ease: "power1.out" }, O + 1.6);
      at = O + 0.4;   // the room starts settling in as the curtains begin to part
    } else {
      tl.to([when, prog, ghosts, age], { opacity: 0, duration: 0.4 }, 0)
        .to(stage, { scale: 0.93, duration: 0.3, ease: "power2.inOut" }, at - 0.3)
        .to(q(".hl-caption"), { opacity: 0, duration: 0.3 }, at)
        .to(arm, { rotation: -20, opacity: 0, duration: 0.45, ease: "power2.in" }, at)
        .to(stage, { scale: 2.6, rotation: 40, opacity: 0, duration: 0.95, ease: "power2.in" }, at);
    }
    // the iris opens and the page intro starts underneath
    tl.add("reveal", at)
      .call(() => { if (window.__heroLaunchSkip) window.__heroLaunchSkip(); }, null, "reveal");
    if (quick) tl.set(rim, { opacity: 1 }, "reveal")
      .to(iris, { r: () => maxR(), duration: quick ? 1.15 : 1.5, ease: quick ? "power3.inOut" : "power3.out", onUpdate: paintIris }, "reveal")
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
    ov.remove(); rim.remove(); flash.remove(); curtains.remove();
  }
})();