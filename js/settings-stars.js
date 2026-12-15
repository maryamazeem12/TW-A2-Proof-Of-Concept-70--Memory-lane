/* =========================================================
   Memory Lane — SETTINGS page: gold constellations.
   A midnight plum sky. Gold stars gather into a shape for the
   chosen setting (sun, letter A, note, heart, moon, waves),
   slow orbits circle the dial and a shooting star passes now
   and then. Goes with css/settings-stars.css.
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), dial = document.getElementById("dial"), centre = document.getElementById("centre");
  if (!page || !dial || !centre) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sg-sky";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-stars");
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2, N = 34;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const clamp = v => Math.max(0, Math.min(1, v));

  /* ---------- the shapes, drawn between -1 and 1 ---------- */
  const around = (n, r, from = 0, to = TAU, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => {
    const a = from + (to - from) * i / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const SHAPES = {
    "Screen stays awake": [around(16, .45), ...Array.from({ length: 8 }, (_, i) => {
      const a = i * TAU / 8;
      return [[.66 * Math.cos(a), .66 * Math.sin(a)], [Math.cos(a), Math.sin(a)]];
    })],
    "Big, clear text": [[[-.85, .9], [0, -.9], [.85, .9]], [[-.46, .2], [.46, .2]]],
    "Soft volume": [around(10, .3, 0, TAU, -.4, .65), [[-.1, .65], [-.1, -.7], [.75, -.92], [.75, .42]], around(10, .3, 0, TAU, .45, .42)],
    "Remember favourites": [Array.from({ length: 33 }, (_, i) => {
      const t = i / 32 * TAU;
      return [Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16];
    })],
    "High contrast": [around(22, .9), [[0, -.9], [0, .9]], around(10, .5, -Math.PI / 2, Math.PI / 2)],
    "Gentle fades": [-.55, 0, .55].map(y => Array.from({ length: 11 }, (_, i) => [-1 + i / 5, y + .2 * Math.sin(i / 10 * TAU * 1.5)]))
  };

  /* spread the same number of stars evenly along any shape */
  const spread = lines => {
    const seg = [];
    lines.forEach((l, n) => { for (let i = 1; i < l.length; i++) seg.push({ a: l[i - 1], b: l[i], n, d: Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) }); });
    const total = seg.reduce((s, g) => s + g.d, 0);
    let j = 0, before = 0, line = -1;
    return Array.from({ length: N }, (_, i) => {
      const at = total * i / (N - 1);
      while (j < seg.length - 1 && before + seg[j].d < at) before += seg[j++].d;
      const g = seg[j], f = g.d ? clamp((at - before) / g.d) : 0;
      const join = g.n === line;
      line = g.n;
      return { x: g.a[0] + (g.b[0] - g.a[0]) * f, y: g.a[1] + (g.b[1] - g.a[1]) * f, join };
    });
  };

  const title = () => {
    const t = centre.querySelector("h2")?.textContent;
    return t in SHAPES ? t : "Screen stays awake";
  };

  let shape = title(), from = null, to = spread(SHAPES[shape]), since = 0;
  let w = 0, h = 0, stars = [], sparks = [], comet = null, nextComet = 0, mouse = null, last = 0, dirty = true, visible = true;

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round(w * h / 4200) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .5 + Math.pow(Math.random(), 3) * 2.2,
      p: Math.random() * TAU, v: .6 + Math.random() * 1.6
    }));
    dirty = true;
  };

  const rel = el => {
    const r = el.getBoundingClientRect(), p = page.getBoundingClientRect();
    return { x: r.left - p.left + r.width / 2, y: r.top - p.top + r.height / 2, w: r.width, h: r.height };
  };

  /* where the big shapes sit: in the free sky either side of the title */
  const places = () => {
    const plate = rel(page.querySelector(".center")), gap = plate.x - plate.w / 2;
    if (gap < 170) return [{ x: w / 2, y: h * .5, r: w * .46, a: .4 }];
    const r = Math.min(105, gap * .3);
    return [{ x: gap * .52, y: plate.y + 14, r, a: 1 }, { x: w - gap * .52, y: plate.y + 14, r, a: 1 }];
  };

  const sparkle = (x, y, r, alpha) => {           /* a four point star */
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y);
    ctx.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
    ctx.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y);
    ctx.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r);
    ctx.fill();
  };
  const line = (ax, ay, bx, by, alpha, width = 1) => {
    ctx.globalAlpha = alpha; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  };

  const draw = (now, still) => {
    const t = still ? 0 : now / 1000;
    ctx.globalAlpha = 1;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#160A1F"); sky.addColorStop(.55, "#2A0F27"); sky.addColorStop(1, "#3A0A14");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    /* two slow clouds of colour */
    [["142, 47, 69", .2, .3, 9], ["168, 117, 47", .82, .68, 13]].forEach(([rgb, fx, fy, s]) => {
      const x = w * fx + Math.sin(t / s) * 70, y = h * fy + Math.cos(t / s) * 50, r = Math.max(w, h) * .38;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb}, .24)`); g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });

    ctx.strokeStyle = "#C99A3E";
    ctx.fillStyle = "#EFDFC0";
    for (const s of stars) {
      const a = still ? .6 : .25 + .7 * Math.abs(Math.sin(s.p + t * s.v));
      if (s.r > 1.7) sparkle(s.x, s.y, s.r * 3, a);
      else { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
      if (mouse) {                                  /* the pointer joins nearby stars */
        const d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
        if (d < 120) line(mouse.x, mouse.y, s.x, s.y, (1 - d / 120) * .7);
      }
    }

    /* orbits around the dial */
    const d = rel(dial);
    ctx.fillStyle = "#F4DDA6";
    [[d.w / 2 + 52, 1, [2, 9]], [d.w / 2 + 92, -1, []]].forEach(([r, way, dash], i) => {
      ctx.globalAlpha = .45; ctx.lineWidth = 1; ctx.setLineDash(dash); ctx.lineDashOffset = -t * 8 * way;
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3 + t * (.16 - i * .06) * way + i;
        sparkle(d.x + r * Math.cos(a), d.y + r * Math.sin(a), 8 - i * 2, .95);
      }
    });

    /* the constellation for the chosen setting */
    const age = still ? 1e6 : now - since;
    const fly = ease(clamp(age / 1300));
    const joined = clamp((age - 1100) / 1600) * N;
    for (const place of places()) {
      const points = to.map((p, i) => {
        const q = from ? from[i] : { x: Math.cos(i * 2.4) * 1.9, y: Math.sin(i * 2.4) * 1.9 };
        const bend = Math.sin(fly * Math.PI) * .35 * (i % 2 ? 1 : -1);
        return {
          x: place.x + (q.x + (p.x - q.x) * fly + bend * Math.cos(i)) * place.r,
          y: place.y + (q.y + (p.y - q.y) * fly + bend * Math.sin(i)) * place.r,
          join: p.join
        };
      });
      points.forEach((p, i) => {
        if (!p.join || i > joined) return;
        const a = points[i - 1], f = clamp(joined - i + 1);
        line(a.x, a.y, a.x + (p.x - a.x) * f, a.y + (p.y - a.y) * f, .85 * place.a, 1.4);
      });
      points.forEach((p, i) => {
        const big = i % 5 === 0, beat = still ? 1 : .8 + .2 * Math.sin(t * 2 + i);
        sparkle(p.x, p.y, (big ? 9 : 5) * beat, place.a);
      });
    }

    /* shooting star and tapped sparks */
    if (comet) {
      const k = (now - comet.t) / 1100;
      if (k >= 1) comet = null;
      else {
        const x = comet.x + 420 * k, y = comet.y + 170 * k;
        const tail = ctx.createLinearGradient(x - 130, y - 53, x, y);
        tail.addColorStop(0, "rgba(227, 184, 107, 0)"); tail.addColorStop(1, "rgba(244, 221, 166, .9)");
        ctx.strokeStyle = tail; line(x - 130, y - 53, x, y, Math.sin(Math.PI * k), 2);
        ctx.strokeStyle = "#C99A3E"; sparkle(x, y, 7, Math.sin(Math.PI * k));
      }
    }
    sparks = sparks.filter(s => now - s.t < 900);
    for (const s of sparks) {
      const k = (now - s.t) / 900, r = (1 - Math.pow(1 - k, 3)) * s.far;
      sparkle(s.x + Math.cos(s.a) * r, s.y + Math.sin(s.a) * r + k * k * 30, 8 * (1 - k) + 2, 1 - k);
    }
    ctx.globalAlpha = 1;
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                   /* a still sky, no movement */
      if (dirty) { dirty = false; mouse = comet = null; sparks = []; draw(now, true); }
      return;
    }
    dirty = true;
    if (now - last < 32) return;
    last = now;
    if (!since) { since = now; nextComet = now + 2500; }
    if (now > nextComet) {
      comet = { x: Math.random() * w * .6, y: Math.random() * h * .3, t: now };
      nextComet = now + 4500 + Math.random() * 3000;
    }
    draw(now, false);
  };

  new MutationObserver(() => {
    const next = title();
    if (next === shape) return;
    shape = next;
    from = to;
    to = spread(SHAPES[shape]);
    since = performance.now();
    dirty = true;
  }).observe(centre, { childList: true });

  const at = e => {
    const p = page.getBoundingClientRect();
    return { x: e.clientX - p.left, y: e.clientY - p.top };
  };
  page.addEventListener("pointermove", e => { if (e.pointerType === "mouse") mouse = at(e); });
  page.addEventListener("pointerleave", () => mouse = null);
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const { x, y } = at(e), t = performance.now();
    for (let i = 0; i < 14; i++) sparks.push({ x, y, t, a: i * TAU / 14, far: 40 + (i % 3) * 24 });
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
