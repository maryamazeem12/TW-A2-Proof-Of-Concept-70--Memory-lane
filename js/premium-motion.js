/* =========================================================
   Memory Lane — HOMEPAGE premium motion (GSAP + ScrollTrigger + Lenis)

   Only runs on the home page (<body class="home">). It adds animation
   and nothing else: no new sections, text, images or features.

   If "Gentle fades" is off, the visitor prefers reduced motion, or the
   libraries fail to load, nothing here runs and the page shows normally.
   On phones the cursor, mouse tilt and smooth scroll
   are off; simple scroll reveals stay.

   Extra effects (WebGL photo + TV ripple, image trail, marquee, skew,
   outline fill, 3D sleeves, pinned photo, background colour) live in
   js/premium-fx.js. The TV shatter and headline scramble/fall are here.

   Sections
     1. Smooth scroll (Lenis)                      desktop
     2. Page-load intro + hero headline            all
     3. Headings, paragraphs, key line             all
     4. Image wipe / zoom-out / parallax           all (parallax: desktop)
     5. Mouse effects: cursor, hero depth + tilt,
        headline letters,
        image hover zoom + tilt                    desktop only
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  const calm = () => root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => matchMedia("(max-width: 800px)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function start() {
    if (!document.body.classList.contains("home")) return;
    if (calm() || !window.gsap || !window.ScrollTrigger) {
      root.classList.remove("pm-pre"); root.classList.add("pm-off"); return;
    }
    try { build(); }
    catch (err) {
      console.error("[premium-motion] switched off:", err);
      gsap.globalTimeline.clear(); ScrollTrigger.getAll().forEach((t) => t.kill());
      gsap.set(["main", ".site-header", ".hero > .container"], { clearProps: "all" });
      root.classList.remove("pm-pre", "pm-on"); root.classList.add("pm-off");
    }
  }

  function webglOK() {
    try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); }
    catch (e) { return false; }
  }

  /* A letter flickers through random characters, then locks onto the real one */
  const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=?";
  function scramble(el, dur, done) {
    const final = el.textContent, lock = 0.45 + Math.random() * 0.5, o = { p: 0 };
    el.textContent = SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
    return gsap.to(o, {
      p: 1, duration: dur, ease: "none",
      onUpdate() { el.textContent = o.p >= lock ? final : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]; },
      onComplete() { el.textContent = final; if (done) done(); }
    });
  }

  /* The TV picture breaks into tiles that fly in from all directions and reassemble,
     then the real video shows through. Uses the same poster photo the video starts with. */
  function shatter(tv) {
    const frame = $(".video-frame", tv); if (!frame) return;
    const img = new Image();
    let ran = false;
    const run = () => {
      if (ran) return; ran = true;
      const fr = frame.getBoundingClientRect(), tr = tv.getBoundingClientRect();
      const w = fr.width, h = fr.height; if (!w || !h || !img.naturalWidth) { ran = false; return; }
      const cols = 8, rows = 6, tw = w / cols, th = h / rows;
      const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight), bw = img.naturalWidth * sc, bh = img.naturalHeight * sc;
      const ox = (w - bw) * 0.32, oy = (h - bh) * 0.5; // same crop as the video (object-position 32% centre)
      const box = document.createElement("div");
      box.className = "pm-shards"; box.setAttribute("aria-hidden", "true");
      Object.assign(box.style, { left: fr.left - tr.left + "px", top: fr.top - tr.top + "px", width: w + "px", height: h + "px" });
      const tiles = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const t = document.createElement("i");
        Object.assign(t.style, {
          left: c * tw + "px", top: r * th + "px", width: tw + 1 + "px", height: th + 1 + "px",
          backgroundImage: "url(images/hero.jpg)", backgroundSize: bw + "px " + bh + "px", backgroundPosition: ox - c * tw + "px " + (oy - r * th) + "px"
        });
        box.appendChild(t); tiles.push(t);
      }
      tv.appendChild(box);
      gsap.set(tiles, { opacity: 0, x: () => gsap.utils.random(-650, 650), y: () => gsap.utils.random(-520, 520), rotation: () => gsap.utils.random(-150, 150), scale: () => gsap.utils.random(0.25, 1.6) });
      gsap.timeline({ delay: 0.2, onComplete: () => box.remove() })
        .to(tiles, { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 1.1, ease: "expo.out", stagger: { each: 0.008, from: "random" } }, 0)
        .set(box, { clipPath: "inset(0px round 44px / 38px)" }, 1.15)
        .to(box, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, 1.25);
    };
    img.onload = run; img.onerror = () => {};
    img.src = "images/hero.jpg";
    if (img.complete && img.naturalWidth) run();
  }

  function build() {
    // Adapted from: "ScrollTrigger - GSAP Docs" — https://gsap.com/docs/v3/Plugins/ScrollTrigger/ (plugin setup and ScrollTrigger.create())
    gsap.registerPlugin(...[window.ScrollTrigger, window.SplitText].filter(Boolean));
    const canSplit = !!window.SplitText;
    const small = isSmall();
    const desktop = finePointer && !small;
    const glCapable = desktop && !!window.THREE && webglOK();
    window.__pmGL = glCapable; // premium-fx.js reads this
    root.classList.add("pm-on");
    if (small) root.classList.add("pm-small");

    /* ---------- 1. Smooth scroll ---------- */
    if (window.Lenis && desktop) {
      const scrollable = (node) => {
        for (let el = node; el && el !== document.body; el = el.parentElement) {
          if (el.nodeType !== 1) continue;
          if (/^(TEXTAREA|SELECT|INPUT)$/.test(el.tagName)) return true;
          const cs = getComputedStyle(el);
          if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
        }
        return false;
      };
      // Adapted from: "GitHub - darkroomengineering/lenis: Smooth scroll as it should be" — https://github.com/darkroomengineering/lenis (Lenis smooth scroll synced with ScrollTrigger)
      const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, anchors: true, prevent: scrollable });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    /* ---------- 2. Page-load intro, then the hero headline ---------- */
    const main = $("main"), header = $(".site-header"), heroInner = $(".hero > .container");
    gsap.set(main, { opacity: 0 });
    if (header) gsap.set(header, { opacity: 0, y: -18 });
    if (heroInner) gsap.set(heroInner, { y: 34 });
    root.classList.remove("pm-pre"); // the CSS hold is replaced by the inline values above

    // hero-launch.js (the needle-drop opening) sets __heroLaunch: wait for the record to open first
    const intro = gsap.timeline({ defaults: { ease: "power3.out" }, paused: !!window.__heroLaunch });
    if (window.__heroLaunch) {
      // a number = start after that many seconds; "wait" = start when the visitor drops the needle
      const go = typeof window.__heroLaunch === "number" ? gsap.delayedCall(window.__heroLaunch, () => intro.play()) : null;
      window.__heroLaunchSkip = () => { if (go) go.kill(); intro.play(); };
    }
    intro.to(main, { opacity: 1, duration: window.__heroLaunch ? 0.05 : 0.8, clearProps: "opacity" }, 0); // after the needle drop the iris does the reveal
    if (window.__heroLaunch) gsap.set(main, { opacity: 1 }); // the opening covers the page, so it can sit ready underneath
    if (header) intro.to(header, { opacity: 1, y: 0, duration: 0.8, clearProps: "opacity,transform" }, 0.1);
    if (heroInner) intro.to(heroInner, { y: 0, duration: 1.1, ease: "expo.out", clearProps: "transform" }, 0.1);

    // Hero letters, for the mouse-repel effect below
    const repelTargets = [];
    let heroReady = false;
    const title = $(".neon-title");
    if (title && canSplit) {
      title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim()); // screen readers get the real words, not the scramble
      const walk = $(".walk", title), neon = $("em.neon", title);
      if (walk) {
        walk.removeAttribute("data-reveal"); // GSAP takes over this line's entrance
        // Adapted from: "SplitText - GSAP Docs" — https://gsap.com/docs/v3/Plugins/SplitText/ (splitting headings into chars/words)
        const s = new SplitText(walk, { type: "chars", mask: "chars" });
        // Each letter rises from behind its mask while it decodes from random characters
        const slots = s.chars.map((c) => c.offsetWidth); // fixed slot widths so the layout doesn't jitter
        s.chars.forEach((c, i) => {
          if (/\s/.test(c.textContent)) return;
          c.style.display = "inline-block"; c.style.width = slots[i] + "px"; c.style.textAlign = "center";
        });
        intro.from(s.chars, { yPercent: 115, duration: 0.7, stagger: 0.04, ease: "power3.out" }, 0.4);
        s.chars.forEach((c, i) => {
          if (/\s/.test(c.textContent)) return;
          intro.add(scramble(c, 0.55 + Math.random() * 0.3, () => { c.style.width = ""; c.style.textAlign = ""; }), 0.4 + i * 0.04);
        });
        (s.masks || []).forEach((m) => repelTargets.push(m, "walk"));
      }
      if (neon) {
        // Words, not letters: the script font joins its letters together.
        // They fall from above and bounce into place.
        const s = new SplitText(neon, { type: "words" });
        intro.from(s.words, {
          opacity: 0, duration: 0.2, stagger: 0.18, ease: "none"
        }, 0.7);
        intro.from(s.words, {
          y: -170, rotation: (i) => (i % 2 ? 7 : -7), duration: 1.05, stagger: 0.18, ease: "bounce.out"
        }, 0.7);
        s.words.forEach((w) => repelTargets.push(w, "neon"));
      }
    }
    // The TV screen breaks into pieces and reassembles
    if (desktop) { const tvCard = $(".hero .tv"); if (tvCard) shatter(tvCard); }
    intro.eventCallback("onComplete", () => {
      heroReady = true;
      const tvEl = $(".hero .tv");
      if (tvEl) tvEl.style.transition = "none"; // the older CSS fade is done; stop it lagging the 3D tilt
      ScrollTrigger.refresh();
    });

    /* ---------- 3. Headings, paragraphs, key line ---------- */
    // Headings: words slide up and fade in on scroll
    $$(".split").forEach((h) => {
      // In the "Ready to turn the dial?" band, premium-cta.js tunes the italic part in itself
      const words = $$(".w > span", h).filter((w) => !(h.closest(".cta-band") && w.closest("em")));
      if (!words.length || h.closest(".neon-title")) return;
      h.classList.add("pm-split"); // CSS switches off the older CSS-only word animation
      gsap.set(words, { yPercent: 110, opacity: 0 });
      ScrollTrigger.create({
        trigger: h, start: "top 88%", once: true,
        onEnter: () => gsap.to(words, { yPercent: 0, opacity: 1, duration: small ? 0.8 : 1.1, stagger: small ? 0.05 : 0.08, ease: "power3.out" })
      });
    });

    // Small text: soft fade-up, line by line. The key line is handled separately.
    const keyLine = $(".home-cream p.lead");
    const paragraphs = $$(".arch-card p:not(.num)");
    const retro = $(".retro-title");
    [...paragraphs, keyLine, retro].filter(Boolean).forEach((el) => el.classList.add("pm-hold")); // hidden until split: no flash

    const textReady = () => {
      if (canSplit) {
        paragraphs.forEach((p) => {
          SplitText.create(p, {
            type: "lines", autoSplit: true, linesClass: "pm-line",
            onSplit(self) {
              p.removeAttribute("data-reveal");
              p.classList.remove("pm-hold");
              return gsap.from(self.lines, {
                opacity: 0, y: 18, duration: 1.1, stagger: 0.12, ease: "power3.out",
                scrollTrigger: { trigger: p, start: "top 92%", once: true }
              });
            }
          });
        });

        // The key line: words light up from grey to full colour as you scroll
        if (keyLine) {
          const full = getComputedStyle(keyLine).color;
          keyLine.removeAttribute("data-reveal");
          const s = new SplitText(keyLine, { type: "words", wordsClass: "pm-word" });
          keyLine.classList.remove("pm-hold");
          gsap.fromTo(s.words, { color: "#BDB1A0" }, {
            color: full, ease: "none", stagger: 0.18,
            scrollTrigger: { trigger: keyLine, start: "top 82%", end: "bottom 50%", scrub: 0.5 }
          });
        }

        // "The Memory Diary": words rise in
        if (retro) {
          retro.removeAttribute("data-reveal");
          const s = new SplitText(retro, { type: "words", wordsClass: "pm-word" });
          retro.classList.remove("pm-hold");
          gsap.from(s.words, {
            opacity: 0, y: 46, duration: 1.1, stagger: 0.14, ease: "power3.out",
            scrollTrigger: { trigger: retro, start: "top 88%", once: true }
          });
        }
      } else {
        [...paragraphs, keyLine, retro].filter(Boolean).forEach((el) => el.classList.remove("pm-hold"));
      }
      ScrollTrigger.refresh();
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(textReady, textReady);

    /* ---------- 4. Images: curtain wipe, zoom-out, parallax ---------- */
    const hoverImgs = []; // { frame, crop, img } for the hover effects
    $$(".diary-preview .polaroid img").forEach((img) => {
      // A crop frame around the photo, so it can zoom and move inside the polaroid
      const crop = document.createElement("span");
      crop.className = "pm-crop";
      img.parentNode.insertBefore(crop, img); crop.appendChild(img);

      gsap.set(img, { scale: 1.35 });
      const trig = { trigger: crop, start: "top 88%", once: true };
      if (glCapable) img.style.opacity = "0"; // premium-fx.js paints this photo with WebGL (noise dissolve) and gives it back if that fails
      else gsap.fromTo(crop, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.out", clearProps: "clipPath", scrollTrigger: trig });
      gsap.to(img, { scale: 1.12, duration: 2.4, ease: "power3.out", scrollTrigger: trig });
      if (!small) {
        gsap.fromTo(img, { yPercent: -6 }, {
          yPercent: 6, ease: "none",
          scrollTrigger: { trigger: crop, start: "top bottom", end: "bottom top", scrub: 0.7 }
        });
      }
      hoverImgs.push({ frame: crop.closest(".polaroid"), crop, img });
    });

    // The diary film strip: its photo slices drift at different speeds
    if (!small) {
      $$(".slices .slice").forEach((sl, i) => {
        const speed = [0.6, 1, 1.4][i % 3];
        gsap.fromTo(sl, { backgroundPositionY: 22 - 6 * speed + "%" }, {
          backgroundPositionY: 22 + 24 * speed + "%", ease: "none",
          scrollTrigger: { trigger: sl, start: "top bottom", end: "bottom top", scrub: 0.8 }
        });
      });
    }

    /* ---------- 5. Mouse effects (desktop only) ---------- */
    if (desktop) mouseEffects({ repelTargets, hoverImgs, isHeroReady: () => heroReady });

    /* ---------- Keep trigger positions right when the page changes height ---------- */
    let lastRefresh = 0, timer;
    ScrollTrigger.addEventListener("refresh", () => { lastRefresh = Date.now(); });
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        if (Date.now() - lastRefresh < 700) return;
        clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 300);
      }).observe(document.body);
    }
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* =========================================================
     Mouse effects. The older motion.js listens to pointer movement
     for its own tilt, magnetic buttons and cursor glow. On the home
     page this single handler owns all of that instead (it runs first
     and keeps the event from reaching the older listeners), so the two
     never fight. The golden glow is kept and driven from here.
     ========================================================= */
  function mouseEffects({ repelTargets, hoverImgs, isHeroReady }) {
    let mx = innerWidth / 2, my = innerHeight / 2, target = document.body, moved = false;

    /* Cursor: a round ring that trails the mouse; bigger over links, "View" over images */
    const cursor = document.createElement("div");
    cursor.className = "pm-cursor"; cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<span class="pm-cursor-label">View</span>';
    document.body.appendChild(cursor);
    const label = $(".pm-cursor-label", cursor);
    gsap.set(cursor, { xPercent: -50, yPercent: -50, width: 18, height: 18 });
    const cx = gsap.quickTo(cursor, "x", { duration: 0.55, ease: "power3.out" });
    const cy = gsap.quickTo(cursor, "y", { duration: 0.55, ease: "power3.out" });
    let cursorState = "";
    const setCursor = (state) => {
      if (state === cursorState) return; cursorState = state;
      const size = state === "image" ? 92 : state === "link" ? 62 : state === "media" ? 54 : 18;
      gsap.to(cursor, { width: size, height: size, duration: 0.6, ease: "expo.out", overwrite: "auto" });
      gsap.to(label, { opacity: state === "image" ? 1 : 0, scale: state === "image" ? 1 : 0.6, duration: 0.4, ease: "power3.out", overwrite: "auto" });
      cursor.classList.toggle("is-image", state === "image");
    };
    gsap.set(label, { opacity: 0, scale: 0.6 });

    /* The older golden glow, still following the mouse */
    const glow = $(".cursor-glow");

    /* Hero depth: different layers move different amounts, and the TV tilts in 3D */
    const hero = $(".hero"), tv = $(".hero .tv"), copy = $(".hero .hero-copy"), staff = $(".hero .staff-bg");
    const quick = (el, prop, d = 1.2) => el ? gsap.quickTo(el, prop, { duration: d, ease: "power3.out" }) : () => {};
    if (tv) gsap.set(tv, { transformPerspective: 1100 });
    const tvRX = quick(tv, "rotationX"), tvRY = quick(tv, "rotationY"), tvX = quick(tv, "x"), tvY = quick(tv, "y");
    const cpX = quick(copy, "x"), cpY = quick(copy, "y");
    const stX = quick(staff, "x", 1.6), stY = quick(staff, "y", 1.6);

    /* Headline letters shift away from the cursor */
    const letters = [];
    for (let i = 0; i < repelTargets.length; i += 2) {
      const el = repelTargets[i], kind = repelTargets[i + 1];
      letters.push({ el, max: kind === "walk" ? 16 : 9, qx: gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" }), qy: gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" }) });
    }

    /* Hover: cards and photos tilt towards the mouse; photos also zoom inside their frame */
    const tiltSel = ".arch-card, .sleeve .cover, .pm-crop";
    let tilted = null;
    const releaseTilt = (el) => {
      if (!el) return;
      el.classList.remove("is-tilting");
      gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.9, ease: "expo.out", overwrite: "auto" });
    };
    const imgFor = (el) => { const h = hoverImgs.find((x) => x.crop === el); return h && h.img; };
    let zoomed = null;

    /* Pointer handling: record the position, do the work once per frame */
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      e.stopPropagation(); // see the comment above: this handler replaces motion.js's pointer-follow effects
      mx = e.clientX; my = e.clientY; target = e.target; moved = true;
      cursor.classList.add("is-visible");
    }, { capture: true, passive: true });
    document.documentElement.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
    addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    addEventListener("pointerup", () => cursor.classList.remove("is-down"));

    gsap.ticker.add(() => {
      if (!moved) return;
      moved = false;

      // cursor + glow
      cx(mx); cy(my);
      if (glow) glow.style.transform = `translate(${mx - 150}px, ${my - 150}px)`;
      const t = target && target.closest ? target : document.body;
      const onImage = t.closest("img, .polaroid, .slice, .pm-crop");
      const onLink = t.closest("a, button, [role='button'], label, summary, select, input, .btn, .neon-btn");
      setCursor(onLink ? "link" : onImage ? "image" : t.closest(".video-frame") ? "media" : "");

      // hero depth (only while the hero is on screen)
      if (hero && hero.getBoundingClientRect().bottom > 0) {
        const nx = mx / innerWidth - 0.5, ny = my / innerHeight - 0.5;
        tvRY(nx * 9); tvRX(-ny * 7); tvX(nx * -14); tvY(ny * -9);
        cpX(nx * 10); cpY(ny * 7);
        stX(nx * -30); stY(ny * -12);
      }

      // headline letters shift away from the cursor
      if (isHeroReady()) {
        const R = 170;
        letters.forEach((L) => {
          const r = L.el.getBoundingClientRect();
          const cxL = r.left + r.width / 2 - (gsap.getProperty(L.el, "x") || 0);
          const cyL = r.top + r.height / 2 - (gsap.getProperty(L.el, "y") || 0);
          const dx = cxL - mx, dy = cyL - my, d = Math.hypot(dx, dy) || 1;
          const f = d < R ? Math.pow(1 - d / R, 2) * L.max : 0;
          L.qx((dx / d) * f); L.qy((dy / d) * f);
        });
      }

      // card / photo tilt, and photo zoom inside its frame
      const el = t.closest(tiltSel);
      if (el !== tilted) {
        releaseTilt(tilted);
        const z = zoomed; if (z) gsap.to(z, { scale: 1.12, duration: 1, ease: "power3.out", overwrite: "auto" });
        zoomed = null; tilted = el;
        const im = el && imgFor(el);
        if (im) { zoomed = im; gsap.to(im, { scale: 1.26, duration: 1.1, ease: "power3.out", overwrite: "auto" }); }
      }
      if (el) {
        const r = el.getBoundingClientRect(), x = (mx - r.left) / r.width - 0.5, y = (my - r.top) / r.height - 0.5;
        const max = r.width > 500 ? 3 : 9;
        el.classList.add("is-tilting");
        el.style.setProperty("--gx", (x + 0.5) * 100 + "%"); el.style.setProperty("--gy", (y + 0.5) * 100 + "%");
        gsap.to(el, { rotationY: x * max, rotationX: -y * max, transformPerspective: 900, duration: 0.7, ease: "power3.out", overwrite: "auto" });
      }
    });

    // Leaving the page: everything settles back
    document.documentElement.addEventListener("pointerleave", () => {
      releaseTilt(tilted); tilted = null;
      if (zoomed) { gsap.to(zoomed, { scale: 1.12, duration: 1, ease: "power3.out", overwrite: "auto" }); zoomed = null; }
      tvRX(0); tvRY(0); tvX(0); tvY(0); cpX(0); cpY(0); stX(0); stY(0);
      letters.forEach((L) => { L.qx(0); L.qy(0); });
    });
  }

  document.addEventListener("DOMContentLoaded", start);
})();
