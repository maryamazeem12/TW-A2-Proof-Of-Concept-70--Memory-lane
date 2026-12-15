/* =========================================================
   Memory Lane — ABOUT page: "memory constellations" behind the
   family section. Stars drift and join with gold threads, a
   heart, a music note and a home draw themselves in the sky,
   and shooting stars cross. Goes with css/about-stars.css.
   To switch off, remove both lines from about.html.
   ========================================================= */
(() => {
  const who = document.querySelector(".section.who");
  if (!who) return;
  who.dataset.sky = "stars";             /* js/about-cinema.js leaves this section's sky to us */
  who.classList.add("st-who");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const rnd = (a, b) => a + Math.random() * (b - a);

  const canvas = document.createElement("canvas");
  canvas.className = "st-sky";
  canvas.setAttribute("aria-hidden", "true");
  who.prepend(canvas);
  const ctx = canvas.getContext("2d");

  /* a soft point of light, drawn once and reused */
  const light = rgb => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d"), fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, "rgba(255, 255, 255, 1)");
    fill.addColorStop(.16, `rgba(${rgb}, .9)`);
    fill.addColorStop(.45, `rgba(${rgb}, .2)`);
    fill.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 64, 64);
    return c;
  };
  const gold = light("255, 214, 140"), blue = light("170, 200, 255");
  const spot = (img, x, y, r, a) => { ctx.globalAlpha = a; ctx.drawImage(img, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; };

  const far = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.4, 1.5), p: rnd(0, 6.3), s: rnd(.5, 2.2) }));
  let near = [], falling = [], w = 0, h = 0, seen = false, running = false, last = 0, next = 1;
  const mouse = { x: -999, y: -999 };

  /* the pictures the stars make: points in a 100 × 100 box */
  const SHAPES = [
    [[50, 90], [18, 58], [8, 34], [20, 14], [38, 14], [50, 30], [62, 14], [80, 14], [92, 34], [82, 58], [50, 90]],                    /* heart */
    [[34, 78], [22, 88], [10, 80], [20, 68], [34, 72], [34, 20], [86, 8], [86, 66], [74, 76], [62, 68], [72, 56], [86, 60]],          /* music note */
    [[14, 90], [14, 46], [50, 14], [86, 46], [86, 90], [60, 90], [60, 62], [40, 62], [40, 90], [14, 90]]                              /* home */
  ];
  const figure = (t, shape, x, y, size, offset) => {
    const k = ((t + offset) % 15) / 15;                                     /* draw, hold, fade */
    const drawn = Math.min(k / .45, 1) * (shape.length - 1), fade = k > .8 ? 1 - (k - .8) / .2 : 1;
    const pts = shape.map(([px, py]) => [x + px / 100 * size, y + py / 100 * size + Math.sin(t * .5 + offset) * 7]);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(240, 201, 122, ${(.75 * fade).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (let i = 1; i <= Math.ceil(drawn) && i < pts.length; i++) {
      const part = Math.min(drawn - (i - 1), 1), [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      ctx.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part);
    }
    ctx.stroke();
    pts.forEach(([px, py], i) => { if (i <= drawn + .2) spot(gold, px, py, 10 + 3 * Math.sin(t * 2 + i), fade); });
  };

  const draw = t => {
    const dt = Math.min(Math.max(t - last, 0), .1);
    last = t;
    ctx.clearRect(0, 0, w, h);

    /* two slow clouds of colour, like a nebula */
    [[.22, .3, "118, 84, 190", .34, 0], [.8, .72, "36, 132, 150", .32, 2.4], [.55, .95, "190, 112, 90", .24, 4.1]].forEach(([x, y, rgb, a, p]) => {
      const cx = w * x + Math.sin(t * .09 + p) * w * .1, cy = h * y + Math.cos(t * .07 + p) * h * .1, r = Math.max(w, h) * .42;
      const fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      fill.addColorStop(0, `rgba(${rgb}, ${a})`);
      fill.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, w, h);
    });

    ctx.fillStyle = "#FFF3DC";
    far.forEach(s => {
      ctx.globalAlpha = .2 + .7 * Math.abs(Math.sin(t * s.s * .6 + s.p));
      ctx.fillRect((s.x * w + t * s.r * 2) % w, s.y * h, s.r, s.r);
    });
    ctx.globalAlpha = 1;

    /* the near stars drift, and join when they pass close by */
    near.forEach(s => {
      s.x = (s.x + s.vx * dt + w) % w;
      s.y = (s.y + s.vy * dt + h) % h;
    });
    const reach = w < 700 ? 90 : 128;
    ctx.lineWidth = .8;
    const join = (a, b, limit) => {
      const gap = Math.hypot(a.x - b.x, a.y - b.y);
      if (gap > limit) return;
      ctx.strokeStyle = `rgba(232, 190, 112, ${((1 - gap / limit) * .6).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    near.forEach((a, i) => {
      for (let j = i + 1; j < near.length; j++) join(a, near[j], reach);
      join(a, mouse, reach * 1.6);                                          /* the pointer gathers threads too */
    });
    near.forEach(s => spot(s.cool ? blue : gold, s.x, s.y, s.r * (1 + .25 * Math.sin(t * 2 + s.p)), .9));

    if (w > 1100) {
      const room = (w - 870) / 2, size = Math.min(room * .75, 150);
      figure(t, SHAPES[0], (room - size) / 2, h * .16, size, 4);
      figure(t, SHAPES[1], w - room + (room - size) / 2, h * .38, size, 9);
      figure(t, SHAPES[2], (room - size) / 2, h * .66, size, 14);
    } else {
      figure(t, SHAPES[0], 6, 24, 60, 4);
      figure(t, SHAPES[1], w - 66, h - 90, 60, 9);
    }

    if (t > next) {
      next = t + rnd(1.6, 3.6);
      const left = Math.random() < .5;
      falling.push({ x: left ? rnd(0, w * .5) : rnd(w * .5, w), y: rnd(-20, h * .45), vx: (left ? 1 : -1) * rnd(360, 620), vy: rnd(130, 260), age: 0 });
    }
    falling = falling.filter(f => f.age < 1.3);
    falling.forEach(f => {
      f.age += dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const fade = Math.max(0, Math.sin(Math.PI * Math.min(f.age / 1.3, 1)));
      const tail = ctx.createLinearGradient(f.x - f.vx * .22, f.y - f.vy * .22, f.x, f.y);
      tail.addColorStop(0, "rgba(255, 236, 200, 0)");
      tail.addColorStop(1, `rgba(255, 246, 225, ${fade.toFixed(3)})`);
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x - f.vx * .22, f.y - f.vy * .22);
      ctx.lineTo(f.x, f.y);
      ctx.stroke();
      spot(gold, f.x, f.y, 9, fade);
    });
  };

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = who.clientWidth; h = who.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    near = Array.from({ length: Math.round(Math.min(w * h / 12000, 100)) }, (_, i) => ({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-14, 14), vy: rnd(-11, 11), r: rnd(5, 12), p: rnd(0, 6.3), cool: i % 5 === 0 }));
    if (!running) draw(calm ? 6 : last || 6);       /* a still sky for people who prefer less motion */
  };
  new ResizeObserver(size).observe(who);
  size();
  if (calm) return;
  const loop = now => {
    if (!seen) { running = false; return; }
    draw(now / 1000);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen && !running) { running = true; next = 0; requestAnimationFrame(loop); }
  }).observe(who);
  who.addEventListener("pointermove", e => {
    const box = who.getBoundingClientRect();
    mouse.x = e.clientX - box.left; mouse.y = e.clientY - box.top;
  });
  who.addEventListener("pointerleave", () => mouse.x = mouse.y = -999);
})();
