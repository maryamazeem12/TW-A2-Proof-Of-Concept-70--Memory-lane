/* =========================================================
   Memory Lane — footer sky lanterns, on every page.
   Warm paper lanterns drift slowly up the footer, swaying a
   little, their flames flickering. Near ones are larger and
   brighter; far ones are small and soft. They rise from
   behind the film strip and fade before the string lights.
   Launch: each time you scroll to the footer, a whole group
   is released together and floats up, then they settle to
   a slow, calm drift. Paused when the footer is off screen.
   Goes with css/footer-lanterns.css. To switch off on a
   page, remove both lines from its HTML.
   ========================================================= */
(() => {
  const foot = document.querySelector(".site-footer");
  if (!foot) return;
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "fl-sky";
  canvas.setAttribute("aria-hidden", "true");
  foot.prepend(canvas);
  const g = canvas.getContext("2d");

  /* one lantern drawn once (glow, paper body, flame), then scaled */
  const SPRITE = (() => {
    const c = document.createElement("canvas"), W = 120, H = 150;
    c.width = W; c.height = H;
    const x = c.getContext("2d"), cx = W / 2, cy = 82;
    const halo = x.createRadialGradient(cx, cy, 0, cx, cy, 60);
    halo.addColorStop(0, "rgba(255, 190, 110, .55)"); halo.addColorStop(.5, "rgba(255, 160, 80, .16)"); halo.addColorStop(1, "rgba(255, 150, 70, 0)");
    x.fillStyle = halo; x.fillRect(0, 0, W, H);
    /* paper body: wider at the top, a little rounded */
    const body = x.createLinearGradient(0, cy - 30, 0, cy + 26);
    body.addColorStop(0, "#F6A65A"); body.addColorStop(.55, "#FFD08A"); body.addColorStop(1, "#FFF1C8");
    x.fillStyle = body;
    x.beginPath();
    x.moveTo(cx - 20, cy - 30);
    x.quadraticCurveTo(cx, cy - 36, cx + 20, cy - 30);
    x.lineTo(cx + 14, cy + 24);
    x.quadraticCurveTo(cx, cy + 28, cx - 14, cy + 24);
    x.closePath(); x.fill();
    /* faint ribs in the paper */
    x.strokeStyle = "rgba(170, 80, 30, .25)"; x.lineWidth = 1;
    [-8, 0, 8].forEach((o) => { x.beginPath(); x.moveTo(cx + o * 1.2, cy - 32); x.lineTo(cx + o * .85, cy + 25); x.stroke(); });
    /* the flame glowing at the base */
    const flame = x.createRadialGradient(cx, cy + 20, 0, cx, cy + 20, 14);
    flame.addColorStop(0, "rgba(255, 255, 235, 1)"); flame.addColorStop(.4, "rgba(255, 220, 140, .8)"); flame.addColorStop(1, "rgba(255, 200, 110, 0)");
    x.fillStyle = flame; x.fillRect(cx - 14, cy + 6, 28, 28);
    return c;
  })();

  let w = 0, h = 0, dpr = 1, lanterns = [], running = false, last = 0, t = 0, boost = 0;
  const make = (fresh) => {
    const depth = Math.random();                       // 0 far … 1 near
    return {
      x: Math.random() * w, y: fresh ? Math.random() * h : h + 40 + Math.random() * h * .6,
      s: .3 + depth * .45, v: 9 + depth * 14, a: .35 + depth * .55,
      sway: Math.random() * 6.28, spin: (Math.random() - .5) * .12, flick: Math.random() * 6.28
    };
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = foot.clientWidth; h = foot.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 700 ? 7 : 14;
    lanterns = Array.from({ length: count }, () => make(true)).sort((p, q) => p.s - q.s);
    dust = Array.from({ length: w < 700 ? 10 : 22 }, () => mote(true));
    if (!running) draw(0);
  };

  /* tiny gold dust floating up, like light in a cinema */
  let dust = [];
  const mote = (fresh) => ({ x: Math.random() * w, y: fresh ? Math.random() * h : h + 10, v: 6 + Math.random() * 10, r: .6 + Math.random() * 1.2, p: Math.random() * 6.28 });

  const draw = (dt) => {
    g.clearRect(0, 0, w, h);
    dust.forEach((m, i) => {
      m.y -= m.v * dt;
      if (m.y < 30) dust[i] = m = mote(false);
      const a = Math.min(1, (h - m.y) / 80) * Math.min(1, (m.y - 30) / 80) * (.35 + .3 * Math.sin(t * 1.6 + m.p));
      g.globalAlpha = Math.max(0, a);
      g.fillStyle = "#FFE3A6";
      g.beginPath(); g.arc(m.x + Math.sin(t * .6 + m.p) * 8, m.y, m.r, 0, 6.29); g.fill();
    });
    g.globalAlpha = 1;
    const lift = 1 + boost * 4;
    lanterns.forEach((L, i) => {
      L.y -= L.v * lift * dt;
      if (L.y < -60) { Object.assign(L, make(false)); L.y = h + 40 + Math.random() * 60; }
      const x = L.x + Math.sin(t * .5 + L.sway) * 16;
      /* fade in from the bottom, fade out near the top (under the string lights) */
      const fadeIn = Math.min(1, (h + 40 - L.y) / 90), fadeOut = Math.min(1, Math.max(0, (L.y - 40) / (h * .3)));
      const flicker = .88 + Math.sin(t * 9 + L.flick) * .06 + Math.sin(t * 13.7 + L.flick * 2) * .05;
      g.save();
      g.globalAlpha = L.a * fadeIn * fadeOut * flicker;
      g.translate(x, L.y);
      g.rotate(Math.sin(t * .7 + L.sway) * .06 + L.spin);
      g.scale(L.s, L.s);
      g.drawImage(SPRITE, -60, -82);
      g.restore();
    });
    boost *= Math.pow(.35, dt);                          // the release slows to a calm drift
  };

  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000);
    last = now; t += dt;
    draw(dt);
    requestAnimationFrame(loop);
  };

  new ResizeObserver(size).observe(foot);
  if (calm) return;
  let shown = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = 0; requestAnimationFrame(loop); }
    if (!e.isIntersecting) { running = false; shown = false; return; }
    if (!shown && e.intersectionRatio > .25) {
      shown = true;
      /* launch: release the whole group from the bottom together */
      lanterns.forEach((L, i) => { L.y = h + 30 + (i % 5) * 26 + Math.random() * 40; L.x = (i + .5) / lanterns.length * w + (Math.random() - .5) * 60; });
      boost = 1;
    }
  }, { threshold: [0, .25] }).observe(foot);
})();
