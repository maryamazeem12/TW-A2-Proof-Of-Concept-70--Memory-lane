/* =========================================================
   Memory Lane — ABOUT page: paper cranes folded from the
   morning edition drift past the newspaper. Goes with
   css/about-press.css. To switch off, remove both lines from
   about.html.
   ========================================================= */
(() => {
  const section = document.querySelector("main > .about-intro + .section");
  if (!section) return;
  section.classList.add("pr-press");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const rnd = (a, b) => a + Math.random() * (b - a);

  const make = cls => {
    const c = document.createElement("canvas");
    c.className = cls;
    c.setAttribute("aria-hidden", "true");
    section.append(c);
    return c;
  };
  const back = make("pr-back");
  const under = back.getContext("2d");
  let w = 0, h = 0, seen = false, running = false;

  /* ---------- paper cranes folded from the morning edition ---------- */
  const shape = (ctx, points, fill) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  };
  const crane = (ctx, x, y, size, dir, tilt, flap) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * size, size);
    ctx.rotate(tilt);
    ctx.strokeStyle = "#8A6A40";
    ctx.lineWidth = .7;
    ctx.lineJoin = "round";
    const tip = -38 * flap;
    ctx.shadowColor = "rgba(60, 30, 8, .35)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 12;
    shape(ctx, [[-3, 0], [14, 0], [13, tip * .85 - 4]], "#D8C49A");           /* far wing */
    shape(ctx, [[-13, 0], [-7, -2], [-34, -19]], "#EADBB6");                   /* tail */
    shape(ctx, [[9, 0], [17, -1], [31, -20]], "#F3E7C8");                      /* neck */
    shape(ctx, [[31, -20], [41, -13], [29, -14]], "#E3D0A6");                  /* head */
    shape(ctx, [[-14, 0], [17, -1], [0, 11]], "#EFE1BC");                      /* body */
    shape(ctx, [[-10, 1], [11, 0], [-7, tip]], "#FFF9EA");                     /* near wing */
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(58, 38, 24, .45)";
    for (let i = 1; i <= 4; i++) {                                              /* lines of print on the wing */
      const k = i / 6;
      ctx.beginPath();
      ctx.moveTo(-10 + 3 * k + 1, (tip) * k + 1);
      ctx.lineTo(11 - 18 * k - 2, tip * k);
      ctx.stroke();
    }
    ctx.restore();
  };
  const flock = [
    { offset: .05, speed: 66, dir: 1, at: 46, size: 1.25, p: 0 },
    { offset: .55, speed: 52, dir: -1, at: -44, size: 1, p: 2 },
    { offset: .8, speed: 78, dir: 1, at: -66, size: .72, p: 4 }
  ];
  const cranes = (ctx, t) => flock.forEach(c => {
    const span = w + 220, along = (c.offset * span + t * c.speed) % span;
    const x = c.dir > 0 ? along - 110 : w + 110 - along;
    const base = c.at > 0 ? c.at : h + c.at;
    const y = base + Math.sin(t * .9 + c.p) * 26;
    crane(ctx, x, y, w < 700 ? c.size * .7 : c.size, c.dir, Math.cos(t * .9 + c.p) * .14, Math.sin(t * 5.2 + c.p) * .75 + .2);
  });

  const draw = t => {
    under.clearRect(0, 0, w, h);
    cranes(under, t);
  };

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = section.clientWidth; h = section.clientHeight;
    [back].forEach(c => { c.width = w * dpr; c.height = h * dpr; c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0); });
    if (!running) draw(20);
  };
  new ResizeObserver(size).observe(section);
  size();
  if (calm) return;
  const loop = now => {
    if (!seen) { running = false; return; }
    draw(now / 1000 + 20);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen && !running) { running = true; requestAnimationFrame(loop); }
  }).observe(section);
})();
