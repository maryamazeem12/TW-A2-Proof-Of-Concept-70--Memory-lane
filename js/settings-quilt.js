/* =========================================================
   Memory Lane — SETTINGS page: the memory quilt.
   Traditional patchwork in wine, gold and cream. The patches
   turn over into place, a gold thread sews along the seams,
   and choosing a setting turns the quilt to its colours.
   Goes with css/settings-quilt.css.
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), dial = document.getElementById("dial"), centre = document.getElementById("centre");
  if (!page || !dial || !centre) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sq-quilt";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-quilt");
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 1.5);

  /* each setting has its own cloth: [deep, rich, warm, pale] */
  const CLOTH = {
    "Screen stays awake": ["#3A0A10", "#7D1F26", "#A8752F", "#E6D2AC"],
    "Big, clear text": ["#132D30", "#24535A", "#A8752F", "#E6D2AC"],
    "Soft volume": ["#2A1028", "#57244F", "#A9696F", "#E6D2AC"],
    "Remember favourites": ["#3D0A1C", "#8E2F45", "#B9686A", "#EBCDBE"],
    "High contrast": ["#120C10", "#34262C", "#B88A3C", "#E9DCC0"],
    "Gentle fades": ["#1C2A20", "#44604C", "#A8752F", "#E6D2AC"]
  };
  const KINDS = 6;
  const title = () => centre.querySelector("h2")?.textContent in CLOTH ? centre.querySelector("h2").textContent : "Screen stays awake";
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");

  /* ---------- sewing one patch ---------- */
  const made = new Map();
  let S = 96;

  const patch = (mood, kind, alt) => {
    const key = `${mood}|${kind}|${alt}`;
    if (made.has(key)) return made.get(key);
    const c = document.createElement("canvas");
    c.width = c.height = Math.ceil(S * dpr);
    const g = c.getContext("2d");
    g.scale(c.width, c.height);                       /* draw in a 1 × 1 square */
    const [deep, rich, warm, pale] = CLOTH[mood];
    const base = alt ? rich : deep, mid = alt ? deep : rich;

    const shape = (colour, ...p) => {
      g.beginPath(); g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath(); g.fillStyle = colour; g.fill();
      g.lineWidth = .008; g.strokeStyle = "rgba(20, 4, 8, .45)"; g.stroke();
    };
    const square = (colour, x, y, w) => shape(colour, x, y, x + w, y, x + w, y + w, x, y + w);
    square(base, 0, 0, 1);

    if (kind === 0) {                                 /* eight point star */
      const a = 1 / 3, b = 2 / 3;
      shape(warm, a, a, .5, 0, b, a); shape(warm, b, a, 1, .5, b, b); shape(warm, b, b, .5, 1, a, b); shape(warm, a, b, 0, .5, a, a);
      square(mid, a, a, a);
      shape(pale, .5, a + .05, b - .05, .5, .5, b - .05, a + .05, .5);
    } else if (kind === 1) {                          /* log cabin */
      [[0, mid], [.1, warm], [.2, base], [.3, pale], [.4, mid]].forEach(([i, col]) => square(col, i, i, 1 - i * 2));
    } else if (kind === 2) {                          /* flying geese */
      for (let i = 0; i < 4; i++) shape([warm, pale, warm, mid][i], 0, (i + 1) / 4, .5, i / 4, 1, (i + 1) / 4);
    } else if (kind === 3) {                          /* pinwheel */
      shape(warm, .5, .5, 0, 0, .5, 0); shape(mid, .5, .5, 1, 0, 1, .5); shape(warm, .5, .5, 1, 1, .5, 1); shape(mid, .5, .5, 0, 1, 0, .5);
      shape(pale, .5, .42, .58, .5, .5, .58, .42, .5);
    } else if (kind === 4) {                          /* cathedral window */
      g.fillStyle = mid;
      for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { g.beginPath(); g.arc(x, y, .5, 0, Math.PI * 2); g.fill(); }
      g.lineWidth = .018; g.strokeStyle = warm;
      for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { g.beginPath(); g.arc(x, y, .5, 0, Math.PI * 2); g.stroke(); }
      shape(pale, .5, .34, .66, .5, .5, .66, .34, .5);
    } else {                                          /* diamond in a square */
      shape(mid, .5, .04, .96, .5, .5, .96, .04, .5);
      shape(warm, .26, .26, .74, .26, .74, .74, .26, .74);
      shape(base, .5, .3, .7, .5, .5, .7, .3, .5);
      shape(pale, .5, .43, .57, .5, .5, .57, .43, .5);
    }

    /* woven cloth, a padded look and hand stitching */
    g.lineWidth = .006;
    for (let i = .02; i < 1; i += .045) {
      g.strokeStyle = "rgba(255, 232, 190, .05)"; g.beginPath(); g.moveTo(0, i); g.lineTo(1, i); g.stroke();
      g.strokeStyle = "rgba(10, 0, 4, .09)"; g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1); g.stroke();
    }
    const puff = g.createRadialGradient(.45, .4, .1, .5, .5, .75);
    puff.addColorStop(0, "rgba(0, 0, 0, 0)"); puff.addColorStop(1, "rgba(14, 0, 4, .42)");
    g.fillStyle = puff; g.fillRect(0, 0, 1, 1);
    g.setLineDash([.045, .035]); g.lineWidth = .012; g.strokeStyle = "rgba(230, 210, 172, .5)";
    g.strokeRect(.06, .06, .88, .88);

    made.set(key, c);
    return c;
  };

  /* ---------- laying out the quilt ---------- */
  let w = 0, h = 0, cols = 0, cells = [], threads = [];
  let mood = title(), born = 0, last = 0, nextTurn = 0, nextThread = 0, dirty = true, visible = true;

  const hash = (x, y) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

  const size = () => {
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = w < 640 ? 76 : 100;
    if (s !== S) { S = s; made.clear(); }
    cols = Math.ceil(w / S) + 1;
    const rows = Math.ceil(h / S) + 1, left = (w - cols * S) / 2;
    cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      cells.push({ x: left + c * S, y: r * S, kind: Math.floor(hash(c, r) * KINDS), alt: (c + r) % 2, mood, next: mood, t: 0 });
    }
    threads = [];
    dirty = true;
  };

  const hub = () => {
    const d = dial.getBoundingClientRect(), p = page.getBoundingClientRect();
    return { x: d.left + d.width / 2 - p.left, y: d.top + d.height / 2 - p.top };
  };

  /* turn every patch over, spreading out from one spot */
  const turn = (x, y, to, now) => {
    for (const k of cells) {
      k.mood = k.next;
      k.next = to;
      k.t = now + Math.hypot(k.x + S / 2 - x, k.y + S / 2 - y) * 1.1;
    }
  };

  /* a needle starts somewhere on a seam and wanders, leaving gold stitches */
  const newThread = now => {
    const k = cells[Math.floor(Math.random() * cells.length)];
    let x = k.x, y = k.y, dir = Math.random() < .5 ? 0 : 1;
    const side = Math.random() < .5 ? 1 : -1, points = [[x, y]];
    for (let i = 0; i < 6; i++) {
      if (dir) y += S; else x += S * side;
      points.push([x, y]);
      dir = 1 - dir;
    }
    threads.push({ points, t: now });
  };

  const sew = now => {
    threads = threads.filter(t => now - t.t < 6000);
    ctx.lineCap = "round";
    for (const t of threads) {
      const age = now - t.t, done = Math.min(1, age / 2600) * (t.points.length - 1);
      ctx.globalAlpha = age < 4200 ? 1 : 1 - (age - 4200) / 1800;
      ctx.beginPath();
      ctx.moveTo(...t.points[0]);
      let tip = t.points[0];
      for (let i = 1; i < t.points.length && done > i - 1; i++) {
        const f = Math.min(1, done - i + 1), [ax, ay] = t.points[i - 1], [bx, by] = t.points[i];
        tip = [ax + (bx - ax) * f, ay + (by - ay) * f];
        ctx.lineTo(...tip);
      }
      ctx.setLineDash([9, 7]); ctx.lineWidth = 2.6; ctx.strokeStyle = "#E3B86B"; ctx.stroke();
      ctx.setLineDash([]);
      if (age < 2600) { ctx.beginPath(); ctx.arc(tip[0], tip[1], 4, 0, Math.PI * 2); ctx.fillStyle = "#F4DDA6"; ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  };

  const draw = (now, still) => {
    ctx.fillStyle = "#1E0509";
    ctx.fillRect(0, 0, w, h);
    const c = hub();

    for (const k of cells) {
      let p = still ? 1 : (now - k.t) / 800;
      p = Math.max(0, Math.min(1, p));
      if (p === 1) k.mood = k.next;
      let wide = Math.abs(Math.cos(Math.PI * p));
      if (!still) {                                   /* first appearance */
        const i = Math.max(0, Math.min(1, (now - born - Math.hypot(k.x + S / 2 - c.x, k.y + S / 2 - c.y) * 1.5) / 700));
        wide *= 1 - Math.pow(1 - i, 3);
      }
      if (wide <= .02) continue;
      const img = patch(p < .5 ? k.mood : k.next, k.kind, k.alt), pw = S * wide, px = k.x + (S - pw) / 2;
      ctx.drawImage(img, px, k.y, pw + .6, S + .6);
      if (wide < .98) { ctx.fillStyle = `rgba(14, 0, 4, ${(1 - wide) * .6})`; ctx.fillRect(px, k.y, pw, S); }
    }

    if (!still) {
      /* a slow band of warm lamplight */
      const sweep = ((now * .07) % (w + 700)) - 350;
      const lamp = ctx.createLinearGradient(sweep - 260, 0, sweep + 260, 160);
      lamp.addColorStop(0, "rgba(227, 184, 107, 0)");
      lamp.addColorStop(.5, "rgba(227, 184, 107, .14)");
      lamp.addColorStop(1, "rgba(227, 184, 107, 0)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
      sew(now);
    }

    /* darker towards the edges so the dial stands out */
    const shade = ctx.createRadialGradient(w / 2, h * .45, Math.min(w, h) * .25, w / 2, h * .45, Math.max(w, h) * .75);
    shade.addColorStop(0, "rgba(30, 5, 9, .08)");
    shade.addColorStop(1, "rgba(30, 5, 9, .62)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                     /* a still quilt, no movement */
      if (dirty) { dirty = false; draw(now, true); }
      return;
    }
    dirty = true;
    if (now - last < 32) return;
    last = now;
    if (!born) { born = now; nextTurn = now + 3500; nextThread = now + 900; }
    if (now > nextTurn) {                             /* one quiet patch turns by itself */
      const k = cells[Math.floor(Math.random() * cells.length)];
      if (now - k.t > 1200) { k.alt = 1 - k.alt; k.kind = (k.kind + 1) % KINDS; k.t = now - 400; }
      nextTurn = now + 700;
    }
    if (now > nextThread) { newThread(now); nextThread = now + 1400; }
    draw(now, false);
  };

  new MutationObserver(() => {
    const to = title();
    if (to === mood) return;
    mood = to;
    dirty = true;
    if (calm()) cells.forEach(k => k.mood = k.next = to);
    else { const c = hub(); turn(c.x, c.y, to, performance.now()); }
  }).observe(centre, { childList: true });

  /* tapping the quilt turns it over from the finger */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const p = page.getBoundingClientRect();
    turn(e.clientX - p.left, e.clientY - p.top, mood, performance.now());
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
