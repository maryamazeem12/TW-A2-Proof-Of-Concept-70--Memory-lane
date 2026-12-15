/* =========================================================
   Memory Lane — ABOUT page: cinematic backgrounds for the top
   banner and the family section. Silk ribbons of light, soft
   out-of-focus lamps, fine gold dust and slow sunbeams, drawn
   on a canvas behind the words. Goes with css/about-cinema.css.
   To switch off, remove both lines from about.html.
   ========================================================= */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* a soft round light, drawn once and reused */
  const glow = rgb => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d"), fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    fill.addColorStop(0, `rgba(${rgb}, .9)`);
    fill.addColorStop(.62, `rgba(${rgb}, .45)`);
    fill.addColorStop(.72, `rgba(${rgb}, .22)`);
    fill.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 128, 128);
    return c;
  };

  const scene = (section, look) => {
    if (!section || section.dataset.sky) return;   // js/about-stars.js may own this sky
    const canvas = document.createElement("canvas");
    canvas.className = "ac-canvas";
    canvas.setAttribute("aria-hidden", "true");
    section.prepend(canvas);
    const ctx = canvas.getContext("2d");
    const lamps = look.lamps.map(glow), spark = glow(look.spark);
    const bokeh = Array.from({ length: look.bokeh }, (_, i) => ({ x: Math.random(), y: Math.random(), r: rnd(8, 46), v: rnd(.004, .016), p: rnd(0, 6.3), img: lamps[i % lamps.length] }));
    const dust = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.3, 1), v: rnd(.006, .022), p: rnd(0, 6.3) }));
    let w = 0, h = 0, seen = false, running = false, px = 0, py = 0, tx = 0, ty = 0;

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = section.clientWidth; h = section.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) draw(8);
    };

    /* broad shafts of light that breathe and swing very slowly */
    const beams = t => {
      for (let i = 0; i < 4; i++) {
        const angle = Math.PI / 2 + (i - 1.5) * .42 + Math.sin(t * .11 + i * 2) * .09, spread = .07 + .03 * Math.sin(t * .2 + i);
        const reach = Math.hypot(w, h);
        const fade = ctx.createLinearGradient(w / 2, -60, w / 2 + Math.cos(angle) * reach * .7, Math.sin(angle) * reach * .7);
        fade.addColorStop(0, `rgba(${look.beam}, ${(look.beamAlpha * (.7 + .3 * Math.sin(t * .4 + i * 1.7))).toFixed(3)})`);
        fade.addColorStop(1, `rgba(${look.beam}, 0)`);
        ctx.fillStyle = fade;
        ctx.beginPath();
        ctx.moveTo(w / 2, -60);
        ctx.lineTo(w / 2 + Math.cos(angle - spread) * reach, Math.sin(angle - spread) * reach);
        ctx.lineTo(w / 2 + Math.cos(angle + spread) * reach, Math.sin(angle + spread) * reach);
        ctx.fill();
      }
    };

    /* ribbons of fine threads, like sound made visible */
    const ribbon = (t, r) => {
      const stroke = ctx.createLinearGradient(0, 0, w, 0);
      [[0, .9], [.24, .55], [.5, look.middle], [.76, .55], [1, .9]].forEach(([at, a]) => stroke.addColorStop(at, `rgba(${r.rgb}, ${(a * r.alpha).toFixed(3)})`));
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      for (let i = 0; i < 22; i++) {
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 14) {
          const k = x / w;
          const y = h * r.y + Math.sin(k * r.waves + t * r.speed + i * .085) * r.height + Math.sin(k * r.waves * 2.3 - t * r.speed * 1.4 + i * .19) * r.height * .34
            + (i - 11) * 2.4 * Math.sin(k * 3.6 + t * .35) + py * 14;
          x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      px += (tx - px) * .05; py += (ty - py) * .05;
      beams(t);
      look.ribbons.forEach(r => ribbon(t, r));
      bokeh.forEach(b => {
        const y = ((b.y - t * b.v) % 1 + 1) % 1, x = b.x * w + Math.sin(t * .25 + b.p) * 24 + px * b.r;
        ctx.globalAlpha = look.bokehAlpha * (.6 + .4 * Math.sin(t * .8 + b.p));
        ctx.drawImage(b.img, x - b.r, y * (h + 100) - 50 - b.r, b.r * 2, b.r * 2);
      });
      dust.forEach(d => {
        const y = ((d.y - t * d.v) % 1 + 1) % 1, x = d.x * w + Math.sin(t * .6 + d.p) * 16 * d.z + px * 40 * d.z, r = 1.2 + d.z * 3;
        ctx.globalAlpha = Math.max(0, .35 + .65 * Math.sin(t * 1.6 * d.z + d.p)) * d.z;
        ctx.drawImage(spark, x - r, y * h - r + py * 22 * d.z, r * 2, r * 2);
      });
      ctx.globalAlpha = 1;
    };

    const loop = now => {
      if (!seen) { running = false; return; }
      draw(now / 1000);
      requestAnimationFrame(loop);
    };
    new ResizeObserver(size).observe(section);
    size();
    if (calm) return;
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !running) { running = true; requestAnimationFrame(loop); }
    }).observe(section);
    section.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const box = section.getBoundingClientRect();
      tx = (e.clientX - box.left) / box.width - .5; ty = (e.clientY - box.top) / box.height - .5;
    });
    section.addEventListener("pointerleave", () => { tx = ty = 0; });
  };

  const intro = document.querySelector(".about-intro"), who = document.querySelector(".section.who");
  intro?.classList.add("ac-intro");
  who?.classList.add("ac-who");

  scene(intro, {
    beam: "255, 236, 188", beamAlpha: .6, lamps: ["232, 170, 74", "196, 96, 86", "255, 214, 140"], bokeh: 30, bokehAlpha: .4, spark: "176, 118, 30", middle: .12,
    ribbons: [
      { y: .2, height: 58, waves: 5.2, speed: .42, rgb: "176, 126, 46", alpha: .5 },
      { y: .84, height: 70, waves: 4.1, speed: -.34, rgb: "123, 30, 36", alpha: .3 }
    ]
  });
  scene(who, {
    beam: "255, 214, 150", beamAlpha: .2, lamps: ["255, 184, 92", "214, 112, 92", "120, 190, 178"], bokeh: 34, bokehAlpha: .34, spark: "255, 222, 160", middle: .35,
    ribbons: [
      { y: .3, height: 64, waves: 4.4, speed: .36, rgb: "232, 190, 110", alpha: .5 },
      { y: .72, height: 82, waves: 3.6, speed: -.28, rgb: "126, 196, 182", alpha: .34 }
    ]
  });
})();
