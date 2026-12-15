/* =========================================================
   Memory Lane — ABOUT page animations (GSAP + ScrollTrigger + Lenis)
   Adds motion only: no new text, images or sections.
   One calm, cinematic style: slow reveals, thin gold lines,
   soft light and rings. No bouncing or confetti.
   Does nothing if "Gentle fades" is off, the visitor prefers
   reduced motion, or the libraries fail to load.
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  const calm = () => root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = matchMedia("(hover: hover) and (pointer: fine)").matches && matchMedia("(min-width: 801px)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const make = (tag, cls, parent) => {
    const el = document.createElement(tag);
    el.className = cls; el.setAttribute("aria-hidden", "true");
    (parent || document.body).appendChild(el);
    return el;
  };
  const once = (trigger, start = "top 72%") => gsap.timeline({ scrollTrigger: { trigger, start, once: true }, defaults: { ease: "expo.out" } });

  // runs after app.js and motion.js have set the page up
  document.addEventListener("DOMContentLoaded", () => {
    if (calm() || !window.gsap || !window.ScrollTrigger) { root.classList.remove("am-pre"); return; }
    // Adapted from: "ScrollTrigger - GSAP Docs" — https://gsap.com/docs/v3/Plugins/ScrollTrigger/ (plugin setup and ScrollTrigger.create())
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add("am-on");
    if (desktop) root.classList.add("am-desktop");

    smoothScroll();
    // photos on this page stay sharp (no blurry "developing" effect)
    $$("main img.develop").forEach((img) => img.classList.remove("develop"));

    // top banner
    title();
    filmDeal();
    printGlow();
    // the sections below
    gazette();
    curtains();
    record();
    lightUpWords();
    family();
    numbers();
    quote();
    cassettes();
    footer();

    dialBar();
    if (desktop) { cursor(); make("div", "am-grain"); }

    addEventListener("load", () => ScrollTrigger.refresh());
  });

  function smoothScroll() {
    if (!window.Lenis || !desktop) return;
    // Adapted from: "GitHub - darkroomengineering/lenis: Smooth scroll as it should be" — https://github.com/darkroomengineering/lenis (Lenis smooth scroll synced with ScrollTrigger)
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Top banner ---------- */

  /* Title letters rise from behind a mask, then the script line types in */
  function title() {
    const h1 = $(".about-intro h1");
    const script = $(".about-intro p.script");
    const tl = gsap.timeline({ delay: 0.95 }); // starts as the projector flicker clears

    if (h1) {
      h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
      const words = $$(".w > span", h1);
      const originals = words.map((w) => w.textContent);
      h1.classList.remove("split");
      const letters = [];
      words.forEach((word, i) => {
        word.parentElement.setAttribute("aria-hidden", "true");
        word.classList.add("am-splitting");
        word.textContent = "";
        [...originals[i]].forEach((ch) => {
          const s = document.createElement("span");
          s.className = "am-ch"; s.textContent = ch;
          word.appendChild(s); letters.push(s);
        });
      });
      tl.from(letters, {
        yPercent: 130, duration: 0.8, stagger: 0.045, ease: "power3.out",
        // put the whole words back so the gold shimmer works again
        onComplete: () => words.forEach((w, i) => { w.textContent = originals[i]; w.classList.remove("am-splitting"); })
      }, 0);
    }

    if (script) {
      script.removeAttribute("data-reveal");
      script.classList.add("am-type");
      const steps = script.textContent.trim().length;
      tl.fromTo(script, { clipPath: "inset(-20% 100% -20% 0%)" },
        { clipPath: "inset(-20% 0% -20% 0%)", duration: 2, ease: `steps(${steps})`, clearProps: "clipPath", onComplete: () => script.classList.remove("am-type") }, 1);
    }
  }

  /* Film strip: the photos are dealt out from a pile */
  function filmDeal() {
    const strip = $(".film-strip"), frames = $$(".film-frames figure");
    if (!strip || !frames.length) return;
    const mid = (frames.length - 1) / 2;
    const tilt = [-24, 16, -6, 20, -15];
    // "from" so every photo ends exactly where the page design puts it (the middle one keeps its tilt)
    gsap.from(frames, {
      x: (i) => (mid - i) * frames[0].offsetWidth * 0.9,
      y: (i) => (i % 2 ? 30 : -24),
      rotation: (i) => tilt[i % tilt.length],
      duration: 1.3, delay: 1.7, stagger: { each: 0.14, from: "center" }, ease: "back.out(1.4)",
      scrollTrigger: { trigger: strip, start: "top 95%", once: true },
      onComplete: () => snapshot()
    });
  }

  /* "Grandpa & Sam": a camera finds them, flashes, and the print swings on its tape */
  function snapshot() {
    const figure = $(".film-frames .main");
    if (!figure) return;
    const finder = make("span", "am-finder", figure);
    for (let i = 0; i < 4; i++) make("i", "", finder);
    const flash = make("span", "am-flash", figure);
    const base = Number(gsap.getProperty(figure, "rotation")) || 0;

    gsap.timeline()
      .fromTo(finder, { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" })
      .to(finder, { scale: 0.93, duration: 0.14, yoyo: true, repeat: 1 }, "+=0.25")
      .fromTo(flash, { opacity: 0 }, { opacity: 0.85, duration: 0.08 })
      .to(flash, { opacity: 0, duration: 0.7, ease: "power2.out" })
      .to(finder, { opacity: 0, duration: 0.4 }, "<")
      .to(figure, { rotation: base + 9, duration: 0.25, ease: "power2.out" }, "<")
      .to(figure, { rotation: base, duration: 1.8, ease: "elastic.out(1.1, 0.25)" });
  }

  /* Hovering "Grandpa & Sam": a gold frame draws around the print and warm light glides over it */
  function printGlow() {
    const figure = $(".film-frames .main");
    if (!figure) return;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "am-trace"); svg.setAttribute("aria-hidden", "true");
    const r = document.createElementNS(NS, "rect");
    r.setAttribute("x", "0"); r.setAttribute("y", "0"); r.setAttribute("width", "100%"); r.setAttribute("height", "100%");
    r.setAttribute("pathLength", "100");
    svg.appendChild(r); figure.appendChild(svg);
    make("span", "am-leak", figure);
  }

  /* ---------- Newspaper: opens from the fold, then prints itself ---------- */
  function gazette() {
    const paper = $(".gazette");
    if (!paper) return;
    paper.removeAttribute("data-reveal");
    const img = $("img", paper);
    const heads = $$(".mast, h2, .kicker", paper); // the h3 headline is typed instead
    const cols = $$(".cols > div > *, .cols figcaption", paper);
    const tl = once(paper.closest("section"), "top 66%");

    tl.fromTo(paper, { clipPath: "inset(-4% 50% -4% 50%)" },
      { clipPath: "inset(-4% -4% -4% -4%)", duration: 1.7, ease: "expo.inOut", clearProps: "clipPath" }, 0);
    tl.from($(".rule", paper), { scaleX: 0, duration: 1.4 }, 1);
    tl.from(heads, { y: 34, opacity: 0, duration: 1.2, stagger: 0.13, clearProps: "transform,opacity" }, 0.9);
    if (img) {
      // the photo rises into its frame while slowly pulling back; it stays sharp throughout
      tl.fromTo(img, { clipPath: "inset(100% 10% 10% 10%)", scale: 1.25 },
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 2.2, ease: "expo.inOut", clearProps: "clipPath,transform,scale" }, 0.9);
    }
    tl.from(cols, { y: 22, opacity: 0, duration: 1.1, stagger: 0.12, clearProps: "transform,opacity" }, 1.5);
    const stamp = $(".extra-stamp", paper);
    if (stamp) tl.from(stamp, { rotation: -140, scale: 0.5, opacity: 0, duration: 1.8 }, 2);

    paperStack(paper, tl);
    printingRoller(paper, tl);
    typeHeadline(paper, tl);
    magnifier(paper, tl);
  }

  /* Two older editions slide out from behind the front page */
  function paperStack(paper, tl) {
    const holder = paper.parentElement;
    holder.style.position = "relative";
    paper.style.position = "relative"; paper.style.zIndex = "1";
    const sheets = [-2.6, 2.2].map((angle) => {
      const sheet = document.createElement("span");
      sheet.className = "am-sheet"; sheet.setAttribute("aria-hidden", "true");
      holder.insertBefore(sheet, paper);
      return { sheet, angle };
    });
    const fit = () => sheets.forEach(({ sheet }) => Object.assign(sheet.style, {
      left: paper.offsetLeft + "px", top: paper.offsetTop + "px", width: paper.offsetWidth + "px", height: paper.offsetHeight + "px"
    }));
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);
    sheets.forEach(({ sheet, angle }, i) => {
      tl.fromTo(sheet, { rotation: 0, opacity: 0 }, { rotation: angle, opacity: 1, duration: 1.6, ease: "back.out(1.6)" }, 1.6 + i * 0.25);
    });
  }

  /* An inked roller travels down the page, as if it is being printed */
  function printingRoller(paper, tl) {
    const roller = make("span", "am-roller", paper);
    tl.fromTo(roller, { top: "0%", opacity: 1 }, { top: "100%", duration: 2.4, ease: "power1.inOut" }, 0.7)
      .to(roller, { opacity: 0, duration: 0.3 }, 2.9)
      .add(() => roller.remove(), 3.25);
  }

  /* The headline is typed on an old typewriter, then marked with a gold highlighter */
  function typeHeadline(paper, tl) {
    const h3 = $("h3", paper);
    if (!h3) return;
    const text = h3.textContent.trim();
    h3.setAttribute("aria-label", text);
    h3.textContent = "";
    const marker = document.createElement("span");
    marker.className = "am-marker"; marker.setAttribute("aria-hidden", "true");
    h3.appendChild(marker);
    const letters = [];
    text.split(" ").forEach((word, i) => {
      if (i) marker.appendChild(document.createTextNode(" "));
      const w = document.createElement("span");
      w.style.whiteSpace = "nowrap";
      [...word].forEach((ch) => {
        const s = document.createElement("span");
        s.className = "am-key"; s.textContent = ch;
        w.appendChild(s); letters.push(s);
      });
      marker.appendChild(w);
    });
    const START = 1.5, EACH = 0.045;
    letters.forEach((s, i) => {
      tl.add(() => {
        if (i) letters[i - 1].classList.remove("is-caret");
        s.classList.add("is-typed", "is-caret");
      }, START + i * EACH);
    });
    const done = START + letters.length * EACH;
    tl.add(() => { marker.textContent = text; }, done + 0.7)
      .add(() => marker.classList.add("is-on"), done + 0.8);
  }

  /* A brass magnifying glass wanders over the photo, warming the memory into sepia.
     Move the mouse (or a finger) over the photo to hold it yourself. */
  function magnifier(paper, tl) {
    const img = $("img", paper);
    if (!img) return;
    const figure = img.parentElement;
    figure.style.position = "relative";
    const lens = make("span", "am-lens", figure);
    const glass = make("span", "am-lens-glass", lens);
    glass.style.backgroundImage = `url("${img.getAttribute("src")}")`;
    const ZOOM = 2.1, at = { x: 0.5, y: 0.45 };
    const paint = () => {
      const w = img.offsetWidth, h = img.offsetHeight, size = lens.offsetWidth;
      if (!w || !size) return;
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.6;
      const fullW = Math.max(w, h * ratio), fullH = fullW / ratio; // how "object-fit: cover" sizes the photo
      const x = at.x * w, y = at.y * h, inner = glass.offsetWidth;
      lens.style.transform = `translate(${(img.offsetLeft + x - size / 2).toFixed(1)}px, ${(img.offsetTop + y - size / 2).toFixed(1)}px)`;
      glass.style.backgroundSize = `${fullW * ZOOM}px ${fullH * ZOOM}px`;
      glass.style.backgroundPosition = `${(inner / 2 - (x + (fullW - w) / 2) * ZOOM).toFixed(1)}px ${(inner / 2 - (y + (fullH - h) / 2) * ZOOM).toFixed(1)}px`;
    };

    const path = { t: 0 };
    const wander = gsap.to(path, {
      t: Math.PI * 2, duration: 11, ease: "none", repeat: -1, paused: true,
      onUpdate: () => { at.x = 0.5 + Math.sin(path.t) * 0.3; at.y = 0.48 + Math.sin(path.t * 2) * 0.2; paint(); }
    });
    let ready = false, inView = false, held = false;
    const sync = () => (ready && inView && !held ? wander.play() : wander.pause());
    ScrollTrigger.create({ trigger: figure, start: "top 90%", end: "bottom 10%", onToggle: (st) => { inView = st.isActive; sync(); } });
    tl.add(() => { ready = true; paint(); lens.classList.add("is-on"); sync(); }, 3.2);

    const follow = (e) => {
      if (!ready) return;
      held = true; sync();
      const r = img.getBoundingClientRect();
      gsap.to(at, {
        x: gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width),
        y: gsap.utils.clamp(0, 1, (e.clientY - r.top) / r.height),
        duration: 0.35, ease: "power2.out", overwrite: true, onUpdate: paint
      });
    };
    img.addEventListener("pointermove", follow);
    img.addEventListener("pointerdown", follow);
    img.addEventListener("pointerleave", () => { gsap.killTweensOf(at); held = false; sync(); });
  }

  /* ---------- Why it matters: velvet theatre curtains open... ---------- */
  function curtains() {
    const card = $(".why-card");
    if (!card) return;
    card.style.position = "relative"; card.style.overflow = "hidden";
    const left = make("span", "am-curtain am-curtain-l", card), right = make("span", "am-curtain am-curtain-r", card);
    gsap.timeline({
      scrollTrigger: { trigger: card, start: "top 70%", once: true },
      onComplete: () => { left.remove(); right.remove(); card.style.overflow = ""; }
    })
      .to(left, { xPercent: -102, scaleX: 0.55, duration: 1.8, ease: "power3.inOut" }, 0.25)
      .to(right, { xPercent: 102, scaleX: 0.55, duration: 1.8, ease: "power3.inOut" }, 0.25);
  }

  /* ---------- ...then the card turns 3D: the circle zooms out at you, words flip up,
     and every layer floats at its own depth ---------- */
  function record() {
    const card = $(".why-card"), orbit = card && $(".orbit", card), img = orbit && $("img", orbit);
    if (!img) return;
    const copy = orbit.nextElementSibling, ring = $(".ring", orbit);
    card.removeAttribute("data-reveal");
    card.style.transition = "none"; img.style.transition = "none";
    copy.classList.add("am-copy");
    const waves = [0, 1, 2].map((i) => { const w = make("span", "am-wave", orbit); w.style.animationDelay = i * 1.1 + "s"; return w; });
    const shocks = [make("span", "am-shock", orbit), make("span", "am-shock", orbit)];
    make("span", "am-glare", card);

    const tl = once(card, "top 70%");
    // the card swings upright while the curtains open
    tl.from(card, { rotationX: 32, y: 90, scale: 0.88, transformPerspective: 1100, transformOrigin: "50% 100%", duration: 2, clearProps: "transform,transformOrigin" }, 0);
    // the circle spins up from far away, overshoots towards you, then settles
    tl.fromTo(img, { scale: 0.1, rotation: -360, opacity: 0 },
      { scale: 1.35, rotation: 0, opacity: 1, duration: 1.4, ease: "power3.out" }, 1.5)
      .to(img, { scale: 1, duration: 1.2, ease: "elastic.out(1, 0.45)", clearProps: "transform,opacity" }, 2.9)
      .add(() => shocks.forEach((s) => s.classList.add("is-on")), 2.7)
      .add(() => waves.forEach((w) => w.classList.add("is-on")), 3.4);
    if (ring) tl.from(ring, { opacity: 0, duration: 1 }, 2.9);
    // the headline flips up word by word, the rest flies in from the side
    tl.from($$("h2 .w > span", card), { rotationX: -100, y: 44, transformPerspective: 600, transformOrigin: "50% 100%", duration: 1.3, stagger: 0.15, clearProps: "transform,transformOrigin" }, 1.7)
      .from($$(":scope > p, :scope > .btn-row", copy), { x: 110, opacity: 0, duration: 1.4, stagger: 0.16, clearProps: "transform,opacity" }, 1.8);

    // then it becomes a 3D card
    const tilt = { x: 0, y: 0 };
    const paint = () => {
      card.style.setProperty("--ry", (tilt.x * 14).toFixed(2) + "deg");
      card.style.setProperty("--rx", (tilt.y * -12).toFixed(2) + "deg");
      card.style.setProperty("--lx", ((tilt.x + 0.5) * 100).toFixed(1) + "%");
      card.style.setProperty("--ly", ((tilt.y + 0.5) * 100).toFixed(1) + "%");
    };
    const lean = (x, y) => gsap.to(tilt, { x, y, duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: paint });
    tl.add(() => {
      card.classList.add("am-3d");
      if (!desktop) gsap.fromTo(tilt, { x: -0.2 }, { x: 0.2, duration: 4, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: paint });
    }, 4.2);
    if (desktop) {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      });
      card.addEventListener("pointerleave", () => lean(0, 0));
    }

    // the circle keeps zooming as you scroll past
    gsap.fromTo(orbit, { "--zoom": 0.9 }, { "--zoom": 1.1, ease: "none", scrollTrigger: { trigger: card, start: "top 70%", end: "bottom 25%", scrub: 0.6 } });
  }

  function lightUpWords() {
    const h2 = $(".why-card h2");
    if (!h2) return;
    const words = $$(".w > span", h2);
    h2.classList.remove("split");
    gsap.fromTo(words, { opacity: 0.18 }, {
      opacity: 1, stagger: 0.5, ease: "none",
      scrollTrigger: { trigger: h2, start: "top 82%", end: "top 40%", scrub: 0.6 }
    });
  }

  /* Each photo starts close up and zooms out as you scroll down (and back in when you scroll up).
     The picture is trimmed by the same amount it grows, so it never spills out of its frame. */
  function zoomOut(img) {
    img.style.transition = "none";
    const zoom = { s: 1.7 };
    const paint = () => {
      img.style.transform = `scale(${zoom.s.toFixed(4)})`;
      img.style.clipPath = `inset(${((1 - 1 / zoom.s) * 50).toFixed(3)}% round ${(22 / zoom.s).toFixed(2)}px)`;
    };
    paint();
    gsap.to(zoom, {
      s: 1, ease: "none", onUpdate: paint,
      scrollTrigger: { trigger: ".who-grid", start: "top 85%", end: "center 42%", scrub: 0.6 }
    });
  }

  /* ---------- The whole family: photos rise in and zoom out, gold frame slides out, gentle depth ---------- */
  function family() {
    const cards = $$(".who-grid figure");
    if (!cards.length || $(".who.la-who")) return;   // js/about-launch.js animates it instead
    const tl = once(".who-grid", "top 76%");
    cards.forEach((card, i) => {
      card.removeAttribute("data-reveal");
      const pic = $(".pic", card), img = $("img", card);
      make("span", "am-sweep", pic);
      zoomOut(img);
      const at = i * 0.28;
      tl.from(pic, { y: 70, opacity: 0, duration: 1.6, clearProps: "transform,opacity" }, at)
        .add(() => pic.classList.add("am-framed"), at + 1.25)
        .from($$(".num, h3, .note", card), { y: 26, opacity: 0, duration: 1.1, stagger: 0.12, clearProps: "transform,opacity" }, at + 1);
    });
    // the three photos drift at slightly different speeds as you scroll
    if (desktop) {
      cards.forEach((card, i) => gsap.fromTo(card, { y: [30, 75, 45][i % 3] }, {
        y: [-8, -26, -14][i % 3], ease: "none",
        scrollTrigger: { trigger: ".who-grid", start: "top bottom", end: "bottom top", scrub: 1 }
      }));
    }
  }

  /* ---------- By the numbers: each figure fills up from below, split by fine gold lines ---------- */
  function numbers() {
    const cells = $$(".numbers-grid > div");
    if (!cells.length) return;
    const tl = once(".numbers-grid", "top 80%");
    cells.forEach((cell, i) => {
      cell.removeAttribute("data-reveal");
      cell.classList.add("am-column");
      const old = $(".big-num", cell);
      const num = old.cloneNode(true); // a fresh copy, so the older count-up doesn't change it
      old.replaceWith(num);
      const line = i ? make("span", "am-divider", cell) : null;
      const bar = make("span", "am-underline", cell);
      num.after(bar);
      const at = i * 0.22;
      if (line) tl.fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: "expo.inOut" }, at);
      // each number rolls through the digits like an old meter while it spins into place
      const final = num.textContent.trim(), meter = { n: 0 }, turns = 14 + i * 5;
      tl.fromTo(meter, { n: 0 }, {
        n: turns, duration: 2 + i * 0.25, ease: "power2.out",
        onUpdate: () => { const left = turns - Math.round(meter.n); num.textContent = left ? String((((Number(final) || 0) - left) % 10 + 10) % 10) : final; },
        onComplete: () => { num.textContent = final; }
      }, at + 0.2);
      tl.fromTo(num, { clipPath: "inset(100% -15% -5% -15%)", y: 70, rotationY: -540, scale: 0.5, transformPerspective: 700 },
        { clipPath: "inset(-10% -15% -5% -15%)", y: 0, rotationY: 0, scale: 1, duration: 2, clearProps: "clipPath,transform" }, at + 0.2)
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, at + 0.6)
        .from($$("p, small", cell), { y: 18, opacity: 0, duration: 1, stagger: 0.12, clearProps: "transform,opacity" }, at + 0.9);
    });
    radioTuner(cells, tl);
  }

  /* A radio dial above the numbers: the red needle tunes to each one in turn,
     and that number lights up with dancing sound bars */
  function radioTuner(cells, tl) {
    const grid = $(".numbers-grid");
    const tuner = document.createElement("div");
    tuner.className = "am-tuner"; tuner.setAttribute("aria-hidden", "true");
    grid.before(tuner);
    const needle = make("span", "am-needle", tuner);
    cells.forEach((cell) => {
      const bars = make("span", "am-eq-bars", cell);
      for (let k = 0; k < 9; k++) make("i", "", bars).style.animationDelay = -((k * 37) % 9) / 10 + "s";
    });

    let current = -1, timer = null, ready = false, inView = false, held = false;
    const tune = (i) => {
      current = i;
      cells.forEach((c, k) => c.classList.toggle("am-tuned", k === i));
      grid.classList.add("am-tuning");
      needle.style.left = ((i + 0.5) / cells.length) * 100 + "%";
    };
    const run = () => {
      clearInterval(timer);
      if (!ready || !inView || held) return;
      tune((current + 1) % cells.length);
      timer = setInterval(() => tune((current + 1) % cells.length), 2600);
    };
    cells.forEach((cell, i) => {
      cell.addEventListener("pointerenter", () => { if (!ready) return; held = true; clearInterval(timer); tune(i); });
      cell.addEventListener("pointerleave", (e) => { if (e.pointerType === "touch") return; held = false; run(); });
    });
    ScrollTrigger.create({ trigger: grid, start: "top 85%", end: "bottom 15%", onToggle: (st) => { inView = st.isActive; run(); } });
    tl.from(tuner, { clipPath: "inset(-20px 100% -20px 0)", duration: 1.8, ease: "power2.inOut", clearProps: "clipPath" }, 0)
      .add(() => { ready = true; run(); }, 3);
  }

  /* ---------- Quote: gold rings spread out behind it while the words settle into focus ---------- */
  function quote() {
    const section = $(".quote"), block = $(".quote blockquote");
    if (!section || !block) return;
    if (section.classList.contains("dw-night")) return;   // js/about-doorway.js animates it instead
    const rings = make("span", "am-rings", section);
    for (let i = 0; i < 4; i++) make("i", "", rings);
    const words = $$(".w > span", block);
    block.classList.remove("split");
    const mark = $(".quote-mark", section), path = $(".swoosh path", section), by = $("p.script", section);
    [mark, by, path && path.closest("[data-reveal]")].forEach((el) => el && el.removeAttribute("data-reveal"));

    const tl = once(section, "top 68%");
    tl.add(() => rings.classList.add("is-on"), 0);
    if (mark) tl.from(mark, { scale: 2.4, opacity: 0, duration: 1.8 }, 0);

    // the five music lines sweep in from the left first
    $$(".staff path", section).forEach((line, i) => {
      const length = line.getTotalLength() * 1.6; // the lines are stretched to the screen width
      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
      tl.to(line, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, i * 0.1);
    });

    const landed = flowIn(section, block, words, tl);
    if (path) {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(path, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, landed - 0.4);
    }
    if (by) tl.from(by, { x: -120, opacity: 0, duration: 1.4 }, landed);

    // once it has arrived, a soft wave keeps rolling through the words, like a melody
    const wave = gsap.timeline({ repeat: -1, repeatDelay: 2.2, paused: true })
      .to(words, { y: -11, duration: 0.45, ease: "sine.out", stagger: 0.11 }, 0)
      .to(words, { y: 0, duration: 0.65, ease: "sine.inOut", stagger: 0.11 }, 0.45);
    let ready = false, inView = false;
    const sync = () => (ready && inView ? wave.play() : wave.pause());
    ScrollTrigger.create({ trigger: section, start: "top 80%", end: "bottom 20%", onToggle: (st) => { inView = st.isActive; sync(); } });
    tl.add(() => { ready = true; sync(); }, landed + 2);
  }

  /* The letters stream in from the left, riding a wave, with music notes flowing past.
     Returns the time (in the timeline) when the last letter has landed. */
  function flowIn(section, block, words, tl) {
    section.style.overflow = "clip";
    block.setAttribute("aria-label", block.textContent.replace(/\s+/g, " ").trim());
    const originals = words.map((w) => w.textContent);
    const letters = [];
    words.forEach((word, i) => {
      word.parentElement.setAttribute("aria-hidden", "true");
      word.textContent = "";
      [...originals[i]].forEach((ch) => {
        const s = document.createElement("span");
        s.className = "am-ch"; s.textContent = ch;
        word.appendChild(s); letters.push(s);
      });
    });

    const far = Math.min(innerWidth, 1400) * 0.85;
    const START = 0.5, EACH = 0.04, TRAVEL = 1.7;
    // p goes from 0 (off to the left, high on the wave) to 1 (in its place)
    const ride = (el, p) => {
      const left = 1 - p, swing = left * Math.PI * 3.5;
      el.style.transform = p >= 1 ? "" : `translate(${(-far * left).toFixed(1)}px, ${(Math.sin(swing) * 90 * Math.min(1, left * 1.6)).toFixed(1)}px) rotate(${(Math.cos(swing) * 28 * left).toFixed(1)}deg) scale(${(1 + left * 0.35).toFixed(3)})`;
      el.style.opacity = Math.min(1, p * 3.5);
    };
    letters.forEach((el, i) => {
      const state = { p: 0 };
      ride(el, 0);
      // the last letter sets off first, so the sentence arrives like one ribbon
      tl.to(state, { p: 1, duration: TRAVEL, ease: "power2.out", onUpdate: () => ride(el, state.p) }, START + (letters.length - 1 - i) * EACH);
    });
    const landed = START + (letters.length - 1) * EACH + TRAVEL;
    // put the whole words back so the spacing is exactly as designed
    tl.add(() => words.forEach((w, i) => { w.textContent = originals[i]; }), landed + 0.05);

    // music notes ride the same wave right across the section
    const count = desktop ? 14 : 7;
    for (let i = 0; i < count; i++) {
      const n = make("span", "am-flow-note", section);
      n.textContent = i % 2 ? "♫" : "♪";
      n.style.fontSize = 18 + ((i * 11) % 22) + "px";
      const state = { p: 0 };
      tl.fromTo(state, { p: 0 }, {
        p: 1, duration: 3.2, ease: "none", immediateRender: false,
        onUpdate: () => {
          const x = -60 + state.p * (section.offsetWidth + 120);
          const y = section.offsetHeight * 0.56 + Math.sin(state.p * Math.PI * 4 + i * 0.5) * 60 + ((i % 3) - 1) * 22;
          n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(Math.cos(state.p * Math.PI * 4 + i) * 20).toFixed(1)}deg)`;
          n.style.opacity = Math.min(1, state.p * 8, (1 - state.p) * 8);
        }
      }, 0.3 + i * 0.17);
    }
    return landed;
  }

  /* ---------- How it's built: the tapes swing in from the sides in 3D, a gold ribbon of tape
     threads between them, and then they take turns "playing" ---------- */
  function cassettes() {
    const grid = $(".cassettes"), tapes = $$(".cassette");
    if (!grid || !tapes.length) return;
    $(".built").style.overflowX = "clip";
    tapeRibbon(grid, tapes);

    tapes.forEach((tape) => {
      tape.removeAttribute("data-reveal");
      make("span", "am-gleam", tape);
      make("span", "am-signal", $(".label", tape));
      // paused while they fly in; the stylesheet's gentle bobbing returns afterwards
      tape.style.animation = "none"; tape.style.transition = "none";
    });

    // one tape plays at a time; pointing at (or tapping) a tape plays that one
    let current = -1, timer = null, inView = false, held = false, ready = false;
    const play = (i) => {
      current = i;
      tapes.forEach((t, k) => t.classList.toggle("am-playing", k === i));
      grid.classList.add("am-listening");
    };
    const run = () => {
      clearInterval(timer);
      if (!ready || !inView || held) return;
      play((current + 1) % tapes.length);
      timer = setInterval(() => play((current + 1) % tapes.length), 3200);
    };
    tapes.forEach((t, i) => {
      t.addEventListener("pointerenter", () => { if (!ready) return; held = true; clearInterval(timer); play(i); });
      t.addEventListener("pointerleave", (e) => { if (!ready || e.pointerType === "touch") return; held = false; current = i; run(); });
    });
    ScrollTrigger.create({
      trigger: grid, start: "top 85%", end: "bottom 15%",
      onToggle: (st) => { inView = st.isActive; run(); }
    });

    const tl = once(grid, "top 78%");
    tapes.forEach((tape, i) => {
      const side = i % 2 ? 1 : -1;
      const at = i * 0.26;
      tl.from(tape, { x: side * 340, y: 90, rotationY: side * -75, rotationZ: side * 14, scale: 0.7, opacity: 0, transformPerspective: 1100, duration: 1.8 }, at)
        .from($$("header, h3, p, .n", tape), { x: -26, opacity: 0, duration: 1, stagger: 0.09, clearProps: "transform,opacity" }, at + 0.7)
        .add(() => $(".am-gleam", tape).classList.add("is-on"), at + 1)
        .add(() => $(".am-gleam", tape).classList.remove("is-on"), at + 2.6);
    });
    tl.add(() => {
      tapes.forEach((t) => gsap.set(t, { clearProps: "all" }));
      ready = true; run();
    });
  }

  /* A gold ribbon of cassette tape that unwinds from one tape to the next as you scroll */
  function tapeRibbon(grid, tapes) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "am-ribbon"); svg.setAttribute("aria-hidden", "true");
    const paths = ["am-ribbon-base", "am-ribbon-flow"].map((cls) => {
      const p = document.createElementNS(NS, "path"); p.setAttribute("class", cls); svg.appendChild(p); return p;
    });
    const mask = document.createElementNS(NS, "mask"), reveal = document.createElementNS(NS, "path");
    mask.id = "am-ribbon-mask"; mask.setAttribute("maskUnits", "userSpaceOnUse");
    ["x", "y"].forEach((a) => mask.setAttribute(a, "-600")); ["width", "height"].forEach((a) => mask.setAttribute(a, "4000"));
    reveal.setAttribute("class", "am-ribbon-reveal"); reveal.setAttribute("pathLength", "100");
    mask.appendChild(reveal);
    const group = document.createElementNS(NS, "g");
    group.setAttribute("mask", "url(#am-ribbon-mask)");
    paths.forEach((p) => group.appendChild(p));
    svg.append(mask, group);
    grid.style.position = "relative";
    grid.appendChild(svg); // added last, so the cassettes keep their alternating tilt

    const draw = () => {
      // offset positions ignore the fly-in movement, so the ribbon always lands correctly
      const pts = tapes.map((t) => ({ x: t.offsetLeft + t.offsetWidth / 2, y: t.offsetTop + t.offsetHeight / 2 }));
      const w = grid.offsetWidth;
      let d = `M ${-160} ${pts[0].y - 90} C ${-40} ${pts[0].y + 60}, ${pts[0].x - 120} ${pts[0].y - 40}, ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], sameRow = Math.abs(a.y - b.y) < 20;
        d += sameRow
          ? ` C ${a.x + (b.x - a.x) * 0.35} ${a.y - 110}, ${a.x + (b.x - a.x) * 0.65} ${b.y + 110}, ${b.x} ${b.y}`
          : ` C ${a.x + (a.x > w / 2 ? w * 0.4 : 90)} ${a.y + 40}, ${b.x - 90} ${b.y - 150}, ${b.x} ${b.y}`;
      }
      const z = pts[pts.length - 1];
      d += ` C ${z.x + 160} ${z.y + 40}, ${w + 40} ${z.y - 80}, ${w + 170} ${z.y + 60}`;
      [...paths, reveal].forEach((p) => p.setAttribute("d", d));
    };
    draw();
    ScrollTrigger.addEventListener("refreshInit", draw);
    gsap.fromTo(reveal, { strokeDashoffset: 100 }, {
      strokeDashoffset: 0, ease: "none",
      scrollTrigger: { trigger: grid, start: "top 85%", end: "bottom 75%", scrub: 0.8 }
    });
  }

  /* ---------- Footer: the same as the homepage — soft fade-in, and "Memory Lane" writes itself ---------- */
  function footer() {
    const note = $(".site-footer .gentle-note");
    if (note) {
      note.removeAttribute("data-reveal");
      gsap.from($$("p", note), { opacity: 0, y: 10, filter: "blur(4px)", duration: 1.8, stagger: 0.35, ease: "power2.out", clearProps: "filter,transform", scrollTrigger: { trigger: note, start: "top 96%", once: true } });
    }

    const name = $(".site-footer .brand-name"), host = name && name.parentElement;
    if (!name || !host) return;
    name.style.opacity = "0"; // revealed by the writing below (restored on any problem)
    const restore = () => { name.style.opacity = ""; };
    ScrollTrigger.create({
      trigger: host, start: "top 96%", once: true,
      onEnter() {
        (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => write(name, host, restore), restore);
      }
    });
  }

  function write(name, host, restore) {
    try {
      const NS = "http://www.w3.org/2000/svg";
      const cs = getComputedStyle(name), fs = parseFloat(cs.fontSize), text = name.textContent;
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(text), A = m.fontBoundingBoxAscent || fs * 0.9, D = m.fontBoundingBoxDescent || fs * 0.4;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      const hr = host.getBoundingClientRect(), nr = name.getBoundingClientRect();
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "pm-write"); svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("width", nr.width + 16); svg.setAttribute("height", A + D + 16);
      svg.style.left = nr.left - hr.left + "px"; svg.style.top = nr.top - hr.top + "px";
      const dash = Math.round(fs * 5), letters = [];
      [...text].forEach((ch, i) => {
        if (/\s/.test(ch)) return;
        const t = document.createElementNS(NS, "text");
        t.textContent = ch;
        t.setAttribute("x", ctx.measureText(text.slice(0, i)).width); t.setAttribute("y", A);
        Object.assign(t.style, { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontStyle: cs.fontStyle, fontWeight: cs.fontWeight, letterSpacing: cs.letterSpacing });
        t.setAttribute("fill", cs.color); t.setAttribute("fill-opacity", "0");
        t.setAttribute("stroke", cs.color); t.setAttribute("stroke-width", "1.1"); t.setAttribute("stroke-linejoin", "round"); t.setAttribute("stroke-linecap", "round");
        t.setAttribute("stroke-dasharray", dash); t.setAttribute("stroke-dashoffset", dash);
        svg.appendChild(t); letters.push(t);
      });
      host.appendChild(svg);
      gsap.timeline({ onComplete() { restore(); svg.remove(); } })
        .to(letters, { strokeDashoffset: 0, duration: 0.85, stagger: 0.2, ease: "power1.inOut" }, 0)
        .to(letters, { fillOpacity: 1, duration: 0.8, ease: "power1.in" }, letters.length * 0.2 + 0.3);
    } catch (err) { console.warn("[about-motion] footer writing skipped:", err); restore(); }
  }

  /* ---------- Whole page ---------- */

  /* Gold radio-dial progress bar */
  function dialBar() {
    const dial = make("div", "am-dial");
    const fill = make("i", "am-dial-fill", dial);
    const needle = make("b", "am-dial-needle", dial);
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (st) => {
        fill.style.transform = `scaleX(${st.progress})`;
        needle.style.left = st.progress * 100 + "%";
      }
    });
  }

  /* The same ring cursor as the homepage */
  function cursor() {
    const ring = make("div", "pm-cursor");
    const label = make("span", "pm-cursor-label", ring);
    label.textContent = "View";
    gsap.set(ring, { xPercent: -50, yPercent: -50, width: 18, height: 18 });
    gsap.set(label, { opacity: 0 });
    const x = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3.out" });
    const y = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3.out" });
    let state = "";
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      ring.classList.add("is-visible");
      x(e.clientX); y(e.clientY);
      const t = e.target.closest ? e.target : document.body;
      const next = t.closest("a, button, input, select, label") ? "link" : t.closest("img") && !t.closest(".film-frames") ? "image" : ""; // stays small on the film strip so faces show
      if (next === state) return;
      state = next;
      const size = next === "image" ? 92 : next === "link" ? 62 : 18;
      gsap.to(ring, { width: size, height: size, duration: 0.6, ease: "expo.out", overwrite: "auto" });
      gsap.to(label, { opacity: next === "image" ? 1 : 0, duration: 0.4, overwrite: "auto" });
      ring.classList.toggle("is-image", next === "image");
    }, { passive: true });
    root.addEventListener("pointerleave", () => ring.classList.remove("is-visible"));
  }
})();
