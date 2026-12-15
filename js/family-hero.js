/* =========================================================
   Memory Lane — FAMILY top banner ("Who's listening today?").
     sway       the hanging frames sway gently on their cords
     spotlight  a warm stage light follows whoever is in front,
                with a pool of light beneath
     motes      golden motes drift up from the record like sound,
                brighter where they cross the spotlight
     ripples    soft rings of sound spread across the record
     shimmer    a slow gold shimmer crosses "listening"
   Rests while off screen. Goes with css/family-hero.css.
   To switch off, remove both lines from family.html.
   ========================================================= */
(() => {
  const start = () => {
    const hero = document.querySelector(".gallery");
    const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hero || calm || !hero.animate) return;
    if (getComputedStyle(hero).position === "static") hero.style.position = "relative";
    const make = (tag, cls) => { const el = document.createElement(tag); el.className = cls; el.setAttribute("aria-hidden", "true"); hero.prepend(el); return el; };

    /* shimmer on "listening" */
    hero.querySelector("h1 em .w > span")?.classList.add("fh-shine");

    /* layers (prepended, so they sit behind the frames) */
    const canvas = make("canvas", "fh-motes");
    const pool = make("span", "fh-pool");
    const beam = make("span", "fh-beam");
    const g = canvas.getContext("2d");

    /* sway: each frame swings softly from its top (frames are moved by the carousel; this only adds a turn) */
    const sways = [];
    const swayAll = () => hero.querySelectorAll(".frame-btn").forEach((f, i) => {
      if (f.dataset.fhSway) return;
      f.dataset.fhSway = "1";
      sways.push(f.animate([{ rotate: "-1.6deg" }, { rotate: "1.6deg" }],
        { duration: 4200 + i * 700, delay: -i * 1300, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add" }));
    });
    swayAll();

    /* sound ripples on the record */
    const ripples = [0, 1, 2].map(() => make("span", "fh-ripple"));
    const ripAnims = ripples.map((r, i) => r.animate(
      [{ transform: "scale(.15)", opacity: 0 }, { opacity: .9, offset: .15 }, { transform: "scale(1)", opacity: 0 }],
      { duration: 4800, delay: i * 1600, iterations: Infinity, easing: "cubic-bezier(.2, .6, .4, 1)" }));

    /* sizes */
    let w = 0, h = 0, dpr = 1, record = null;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ring = hero.querySelector(".fcw-ring"), hb = hero.getBoundingClientRect();
      if (ring) {
        const r = ring.getBoundingClientRect();
        record = { x: r.left - hb.left + r.width / 2, y: r.top - hb.top + r.height / 2, rw: r.width, rh: r.height };
        ripples.forEach((el) => Object.assign(el.style, { left: record.x - record.rw * .45 + "px", top: record.y - record.rh * .45 + "px", width: record.rw * .9 + "px", height: record.rh * .9 + "px" }));
      }
      swayAll();
    };
    new ResizeObserver(size).observe(hero);

    /* motes */
    const motes = Array.from({ length: innerWidth < 700 ? 16 : 34 }, () => ({}));
    const reset = (m, fresh) => {
      const cx = record ? record.x : w / 2, spread = record ? record.rw * .45 : w * .35;
      m.x = cx + (Math.random() * 2 - 1) * spread;
      m.y = fresh ? Math.random() * h : (record ? record.y : h * .8) + Math.random() * 10;
      m.v = 10 + Math.random() * 18; m.r = .6 + Math.random() * 1.4; m.p = Math.random() * 6.28; m.life = 0;
    };
    motes.forEach((m) => reset(m, true));

    /* follow the front frame with the spotlight */
    let beamX = null;
    const follow = (dt) => {
      const front = hero.querySelector(".frame-btn.fcw-front") || hero.querySelector(".frame-btn");
      if (!front) return;
      const hb = hero.getBoundingClientRect(), fr = front.getBoundingClientRect();
      const target = fr.left - hb.left + fr.width / 2;
      beamX = beamX === null ? target : beamX + (target - beamX) * Math.min(1, dt * 3);
      const bottom = fr.bottom - hb.top;
      beam.style.left = beamX - 180 + "px";
      beam.style.height = Math.max(120, bottom - 10) + "px";
      pool.style.left = beamX + "px";
      pool.style.top = bottom - 40 + "px";
    };

    let running = false, last = 0, t = 0;
    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      last = now; t += dt;
      follow(dt);
      g.clearRect(0, 0, w, h);
      motes.forEach((m) => {
        m.y -= m.v * dt; m.life += dt;
        if (m.y < h * .05) reset(m, false);
        const x = m.x + Math.sin(t * .8 + m.p) * 10;
        const fade = Math.min(1, m.life / 1.5) * Math.min(1, (m.y - h * .05) / (h * .3));
        const inBeam = beamX !== null && Math.abs(x - beamX) < 60 + (m.y / h) * 120 ? 1 : 0;
        g.globalAlpha = Math.max(0, fade * (.35 + .25 * Math.sin(t * 2 + m.p) + inBeam * .35));
        g.fillStyle = inBeam ? "#FFF2CC" : "#F6C870";
        g.beginPath(); g.arc(x, m.y, m.r * (inBeam ? 1.3 : 1), 0, 6.29); g.fill();
      });
      g.globalAlpha = 1;
      requestAnimationFrame(loop);
    };

    new IntersectionObserver(([e]) => {
      hero.classList.toggle("fh-idle", !e.isIntersecting);
      [...sways, ...ripAnims].forEach((a) => e.isIntersecting ? a.play() : a.pause());
      if (e.isIntersecting && !running) { running = true; last = 0; requestAnimationFrame(loop); }
      if (!e.isIntersecting) running = false;
    }).observe(hero);
    setTimeout(() => hero.classList.add("fh-lit"), 1200);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(start, 300)) : setTimeout(start, 300);
})();
