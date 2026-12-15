/* =========================================================
   Memory Lane — RADIO page, "Your record crate" background.
   A record shop at golden hour: warm light falls through a
   window blind in slanted stripes that slowly drift, dust
   floats and glints inside the light, a plant's shadow sways
   on the wall, soft sound ripples spread out across the floor
   from the crate, and little notes of light rise out of the
   crate, glowing as they drift through the sunbeams.
   Launch: each time you scroll to it, the blind opens, the
   light pours in and a puff of glinting dust rises.
   Goes with css/radio-crate.css. To switch off, remove both
   lines from radio.html.
   ========================================================= */
(() => {
  const section = document.querySelector(".crate-sec");
  if (!section) return;
  section.classList.add("cr-on");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");

  const canvas = document.createElement("canvas");
  canvas.className = "cr-light";
  canvas.setAttribute("aria-hidden", "true");
  section.prepend(canvas);
  const g = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, motes = [], notes = [], running = false, last = 0, t = 0, open = 1, openFrom = -1, noteClock = 0;

  const glint = document.createElement("canvas");
  glint.width = glint.height = 32;
  (() => {
    const c = glint.getContext("2d"), r = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, "rgba(255, 250, 235, 1)"); r.addColorStop(.35, "rgba(255, 224, 160, .55)"); r.addColorStop(1, "rgba(255, 210, 140, 0)");
    c.fillStyle = r; c.fillRect(0, 0, 32, 32);
  })();

  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = section.clientWidth; h = section.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(w * h / 9000, 90));
    motes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.6,
      vx: (Math.random() - .5) * 6, vy: -2 - Math.random() * 6, p: Math.random() * 6.28
    }));
    if (!running) draw(0);
  };

  const SLANT = .55;
  const beamLeft = () => w * .08 + Math.sin(t * .05) * w * .03;
  const beamWidth = () => Math.max(380, w * .42);
  const inBeam = (x, y) => {
    const u = (x - y * SLANT - beamLeft()) / beamWidth();
    return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI);
  };
  const crateCentre = () => {
    const box = section.querySelector(".crate-box");
    if (!box) return [w / 2, h * .8, 300];
    const b = box.getBoundingClientRect(), s = section.getBoundingClientRect();
    return [b.left - s.left + b.width / 2, b.top - s.top + b.height * .85, b.width / 2, b.top - s.top];
  };

  const NOTE_GLYPHS = ["♪", "♫", "♩", "♬"];
  const draw = (dt) => {
    g.clearRect(0, 0, w, h);
    const o = 1 - Math.pow(1 - open, 3);

    /* 1. the warm glow of the low sun */
    const sun = g.createRadialGradient(w * .05, -h * .1, 0, w * .05, -h * .1, Math.max(w, h) * .9);
    sun.addColorStop(0, `rgba(255, 196, 120, ${.42 * (.4 + .6 * o)})`); sun.addColorStop(.45, "rgba(255, 214, 160, .16)"); sun.addColorStop(1, "rgba(255, 230, 190, 0)");
    g.fillStyle = sun; g.fillRect(0, 0, w, h);

    /* 2. the window blind: slanted stripes of light that open, breathe and drift */
    const left = beamLeft(), bw = beamWidth(), slats = 7, gap = bw / slats;
    const breathe = .8 + Math.sin(t * .4) * .2;
    const slat = (x0, wide, colour) => {
      g.fillStyle = colour;
      g.beginPath();
      g.moveTo(x0, 0); g.lineTo(x0 + wide, 0);
      g.lineTo(x0 + wide + h * SLANT, h); g.lineTo(x0 + h * SLANT, h);
      g.closePath(); g.fill();
    };
    g.save();
    g.globalCompositeOperation = "multiply";
    for (let i = 0; i < slats; i++) {
      const edge = Math.sin((i + .5) / slats * Math.PI), a = (.11 + edge * .09) * breathe * o;
      const lg = g.createLinearGradient(0, 0, 0, h);
      lg.addColorStop(0, `rgba(255, 190, 110, ${a})`); lg.addColorStop(.7, `rgba(255, 205, 140, ${a * .55})`); lg.addColorStop(1, "rgba(255, 215, 160, 0)");
      slat(left + i * gap + gap * .31 * (1 - o), gap * .62 * o, lg);
    }
    g.restore();
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < slats; i++) {
      const edge = Math.sin((i + .5) / slats * Math.PI);
      slat(left + i * gap + gap * .1 + gap * .2 * (1 - o), gap * .4 * o, `rgba(255, 245, 220, ${(.05 + edge * .07) * breathe * o})`);
    }
    g.restore();

    /* 3. a houseplant's shadow sways on the wall, top right */
    g.save();
    g.translate(w * .9, -10);
    g.rotate(Math.sin(t * .6) * .05 + Math.sin(t * 1.3) * .015);
    g.fillStyle = "rgba(110, 70, 40, .07)";
    g.filter = "blur(5px)";
    for (let i = 0; i < 9; i++) {
      const a = -1.2 + i * .3 + Math.sin(t * .9 + i) * .04, len = 120 + (i % 3) * 45;
      g.save(); g.rotate(a);
      g.beginPath(); g.ellipse(len * .55, 0, len * .5, 13 + (i % 2) * 5, 0, 0, 6.28); g.fill();
      g.restore();
    }
    g.restore();
    g.filter = "none";

    /* 4. sound ripples spread out over the floor from the crate */
    const [cx, cy, half, top] = crateCentre();
    g.save();
    g.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const p = ((t * .16) + i / 4) % 1;
      const rx = half + 80 + p * Math.max(w * .55, 380), a = Math.sin(p * Math.PI) * .32 * o;
      g.strokeStyle = `rgba(196, 140, 60, ${a})`;
      g.beginPath(); g.ellipse(cx, cy, rx, rx * .16, 0, 0, 6.28); g.stroke();
    }
    g.restore();

    /* 5. notes of light float up out of the crate, brightest in the sunbeams */
    noteClock -= dt;
    if (dt && noteClock <= 0 && notes.length < 9) {
      noteClock = 1.1 + Math.random() * 1.2;
      notes.push({ x: cx + (Math.random() - .5) * half * 1.4, y: (top ?? cy) - 150 - Math.random() * 30, vy: -(26 + Math.random() * 18), sway: Math.random() * 6.28,
        size: 16 + Math.random() * 14, glyph: NOTE_GLYPHS[Math.floor(Math.random() * 4)], life: 0 });
    }
    g.save();
    g.textAlign = "center"; g.textBaseline = "middle";
    notes = notes.filter(n => {
      n.life += dt; n.y += n.vy * dt;
      const x = n.x + Math.sin(n.life * 1.3 + n.sway) * 22;
      const fade = Math.min(1, n.life / .8) * Math.max(0, 1 - n.life / 9);
      if (fade <= 0 || n.y < -30) return false;
      const lit = inBeam(x, n.y);
      g.font = `${n.size}px Georgia, serif`;
      g.shadowColor = "rgba(255, 200, 110, .9)"; g.shadowBlur = 6 + lit * 16;
      g.fillStyle = `rgba(${Math.round(190 + lit * 65)}, ${Math.round(130 + lit * 95)}, ${Math.round(55 + lit * 120)}, ${(.35 + lit * .5) * fade})`;
      g.save(); g.translate(x, n.y); g.rotate(Math.sin(n.life + n.sway) * .2);
      g.fillText(n.glyph, 0, 0);
      g.restore();
      return true;
    });
    g.restore();

    /* 6. dust floats everywhere but only glints in the light (a puff of it rises when the blind opens) */
    g.save();
    g.globalCompositeOperation = "lighter";
    const puff = 1 + (1 - o) * 5;
    motes.forEach(m => {
      m.x += (m.vx + Math.sin(t * .7 + m.p) * 4) * dt;
      m.y += m.vy * dt * puff;
      if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
      if (m.x < -10) m.x = w + 10; else if (m.x > w + 10) m.x = -10;
      const light = inBeam(m.x, m.y) * o;
      if (light < .05) return;
      const tw = .6 + Math.sin(t * 2.2 + m.p * 3) * .4, s = m.r * 4 * (.8 + light * .4);
      g.globalAlpha = light * tw * .9;
      g.drawImage(glint, m.x - s / 2, m.y - s / 2, s, s);
    });
    g.restore();
  };

  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000);
    last = now; t += dt;
    if (openFrom >= 0) { open = Math.min(1, (now - openFrom) / 2400); if (open >= 1) openFrom = -1; }
    draw(dt);
    requestAnimationFrame(loop);
  };

  new ResizeObserver(size).observe(section);
  if (calm) return;
  let shown = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = 0; requestAnimationFrame(loop); }
    if (!e.isIntersecting) { running = false; shown = false; notes = []; return; }
    if (!shown && e.intersectionRatio > .3) { shown = true; open = 0; openFrom = performance.now(); }
  }, { threshold: [0, .3] }).observe(section);
})();
