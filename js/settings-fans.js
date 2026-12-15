/* =========================================================
   Memory Lane — SETTINGS page: living art deco fans.
   The fans open out from the dial, then waves of colour roll
   across them. Choosing a setting, or tapping the background,
   sends an extra wave. Goes with css/settings-fans.css.
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), dial = document.getElementById("dial");
  if (!page || !dial) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sf-fans";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-fans");
  const ctx = canvas.getContext("2d");

  const R = 40, TAU = Math.PI * 2;
  const BASE = [15, 61, 62];                      /* teal */
  const GOLD = "201, 154, 62";
  const COLOURS = {                               /* the wave takes the chosen setting's colour */
    "Screen stays awake": [178, 112, 32],         /* amber */
    "Big, clear text": [34, 128, 134],            /* turquoise */
    "Soft volume": [112, 52, 134],                /* plum */
    "Remember favourites": [162, 40, 76],         /* rose */
    "High contrast": [8, 20, 24],                 /* ink */
    "Gentle fades": [46, 124, 82]                 /* green */
  };

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const chosen = () => COLOURS[document.querySelector("#centre h2")?.textContent] || COLOURS["Screen stays awake"];

  let w = 0, h = 0, born = 0, lastAuto = 0, last = 0, visible = true;
  let waves = [];

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    last = 0;
  };

  /* the middle of the dial, measured inside the banner */
  const hub = () => {
    const d = dial.getBoundingClientRect(), p = page.getBoundingClientRect();
    return { x: d.left + d.width / 2 - p.left, y: d.top + d.height / 2 - p.top };
  };

  const send = (x, y, now, strength = 1) => {
    waves.push({ x, y, t: now, colour: chosen(), strength });
    if (waves.length > 5) waves.shift();
  };

  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;

  const fan = (x, y, open, lit, colour, shine) => {
    if (open <= 0) return;
    const r = R * open;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = lit > .01 ? mix(BASE, colour, lit) : `rgb(${BASE})`;
    ctx.fill();

    const gold = Math.min(1, .55 + lit * .45 + shine * .4);
    ctx.lineWidth = 1.3 + lit * .9 + shine * .5;
    ctx.strokeStyle = `rgba(${GOLD}, ${gold})`;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${GOLD}, ${gold * .6})`;
    for (const q of [.7, .4]) { ctx.beginPath(); ctx.arc(x, y, r * q, 0, TAU); ctx.stroke(); }

    /* ribs spread open like a hand fan while the wave passes */
    if (lit > .05) {
      ctx.strokeStyle = `rgba(244, 213, 141, ${lit * .85})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = -3; i <= 3; i++) {
        const a = -Math.PI / 2 + i * .29 * Math.min(1, lit * 1.4);
        ctx.moveTo(x + Math.cos(a) * r * .16, y + Math.sin(a) * r * .16);
        ctx.lineTo(x + Math.cos(a) * r * (.4 + .55 * lit), y + Math.sin(a) * r * (.4 + .55 * lit));
      }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - r * .12, 3 * lit, 0, TAU);
      ctx.fillStyle = "#F4D58D"; ctx.fill();
    }
  };

  const draw = (now, still) => {
    const c = hub(), reach = Math.hypot(w, h);
    ctx.fillStyle = `rgb(${BASE})`;
    ctx.fillRect(0, 0, w, h);

    waves = waves.filter(v => (now - v.t) * .26 < reach + 160);
    const sweep = ((now * .09) % (w + h + 900)) - 450;       /* slow diagonal gold shimmer */

    for (let row = 0, y = 0; y < h + R * 2; row++, y += R) {
      for (let x = (row % 2) * R; x < w + R; x += R * 2) {
        let open = 1, lit = 0, shine = 0, colour = BASE;
        if (!still) {
          const delay = Math.hypot(x - c.x, y - c.y) * 1.3;
          const k = Math.min(1, Math.max(0, (now - born - delay) / 600));
          open = k < 1 ? 1 - Math.pow(1 - k, 3) : 1;
          for (const v of waves) {
            const gap = Math.abs(Math.hypot(x - v.x, y - v.y) - (now - v.t) * .26);
            if (gap < 90) {
              const l = Math.pow(1 - gap / 90, 1.6) * v.strength;
              if (l > lit) { lit = l; colour = v.colour; }
            }
          }
          shine = Math.max(0, 1 - Math.abs(x + y - sweep) / 130);
        }
        fan(x, y, open, lit, colour, shine);
      }
    }
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                  /* one still picture, no movement */
      if (now - last > 800) { last = now; waves = []; draw(now, true); }
      return;
    }
    if (now - last < 32) return;                   /* about 30 pictures a second */
    last = now;
    if (!born) { born = now; lastAuto = now - 2600; }
    if (now - lastAuto > 4600) { const c = hub(); send(c.x, c.y, now); lastAuto = now; }
    draw(now, false);
  };

  /* choosing a setting sends its colour out from the dial */
  dial.addEventListener("click", e => {
    if (!e.target.closest(".hole") || calm()) return;
    setTimeout(() => { const c = hub(), now = performance.now(); send(c.x, c.y, now); lastAuto = now; }, 60);
  });
  /* tapping the background ripples from the finger */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const p = page.getBoundingClientRect();
    send(e.clientX - p.left, e.clientY - p.top, performance.now());
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
