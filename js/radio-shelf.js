/* =========================================================
   Memory Lane — RADIO page, "Pick a decade" section only:
   a late-night record lounge. A giant record of light turns
   behind the shelf, a spotlight glides to the sleeve you point
   at (or the one playing), warm lamps drift and music notes
   rise like smoke. Goes with css/radio-shelf.css. To switch
   off, remove both lines from radio.html.
   ========================================================= */
(() => {
  const section = document.querySelector(".shelf-sec");
  if (!section) return;
  section.classList.add("rs-night");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const rnd = (a, b) => a + Math.random() * (b - a);

  const canvas = document.createElement("canvas");
  canvas.className = "rs-lounge";
  canvas.setAttribute("aria-hidden", "true");
  section.prepend(canvas);
  const ctx = canvas.getContext("2d");

  /* a soft round lamp, drawn once and reused */
  const lamp = rgb => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d"), f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, `rgba(${rgb}, .9)`);
    f.addColorStop(.55, `rgba(${rgb}, .35)`);
    f.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 64);
    return c;
  };
  const LAMPS = [lamp("255, 196, 110"), lamp("255, 130, 100"), lamp("120, 220, 190")];
  const NOTES = ["♪", "♫", "♩", "♬"];
  let w = 0, h = 0, seen = false, running = false, last = 0, clock = 4;
  let bokeh = [], notes = [];
  const spot = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
  let pointed = null;

  const target = () => {
    const album = pointed || section.querySelector('.album[aria-pressed="true"]');
    if (!album) { spot.ton = 0; return; }
    const a = album.querySelector(".art").getBoundingClientRect(), b = section.getBoundingClientRect();
    spot.tx = a.left - b.left + a.width / 2;
    spot.ty = a.top - b.top + a.height * .6;
    spot.ton = pointed ? 1 : .75;
  };

  const record = (t, cx, cy, r) => {
    /* fine grooves */
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const rr = r * (.3 + i / 24 * .7);
      ctx.strokeStyle = `rgba(240, 201, 122, ${(.035 + (i % 6 === 0 ? .04 : 0)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    /* two bands of light turning with the record */
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * .25);
    for (let k = 0; k < 2; k++) {
      const sheen = ctx.createConicGradient ? ctx.createConicGradient(k * Math.PI, 0, 0) : null;
      if (!sheen) break;
      sheen.addColorStop(0, "rgba(255, 226, 160, 0)");
      sheen.addColorStop(.06, "rgba(255, 226, 160, .1)");
      sheen.addColorStop(.12, "rgba(255, 226, 160, 0)");
      sheen.addColorStop(1, "rgba(255, 226, 160, 0)");
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.arc(0, 0, r * .3, 0, Math.PI * 2, true);
      ctx.fill();
    }
    /* the label, with a gold ring and a little mark so you can see it turn */
    const label = ctx.createRadialGradient(0, 0, 0, 0, 0, r * .28);
    label.addColorStop(0, "#C0473F");
    label.addColorStop(1, "#7B1E24");
    ctx.fillStyle = label;
    ctx.beginPath();
    ctx.arc(0, 0, r * .28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(240, 201, 122, .8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * .22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#F0C97A";
    ctx.font = `italic ${Math.round(r * .07)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("Memory Lane", 0, -r * .1);
    ctx.fillStyle = "#0E2A26";
    ctx.beginPath();
    ctx.arc(0, 0, r * .025, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const draw = dt => {
    const t = clock;
    ctx.clearRect(0, 0, w, h);

    /* one big record, half off the right-hand side */
    record(t, w * .98, h * .2, Math.min(w * .42, 560));

    /* warm lamps drifting upwards */
    bokeh.forEach(b => {
      const y = ((b.y - t * b.v) % 1 + 1) % 1, x = b.x * w + Math.sin(t * .3 + b.p) * 30;
      ctx.globalAlpha = .18 * (.55 + .45 * Math.sin(t * .9 + b.p));
      ctx.drawImage(b.img, x - b.r, y * (h + 120) - 60 - b.r, b.r * 2, b.r * 2);
    });
    ctx.globalAlpha = 1;

    /* the spotlight glides to the sleeve you're on */
    target();
    const ease = Math.min(dt * 4, 1);
    if (!spot.x) { spot.x = spot.tx; spot.y = spot.ty; }
    spot.x += (spot.tx - spot.x) * ease;
    spot.y += (spot.ty - spot.y) * ease;
    spot.on += (spot.ton - spot.on) * ease;
    if (spot.on > .01) {
      ctx.globalCompositeOperation = "lighter";
      const top = spot.x + (w / 2 - spot.x) * .35, spread = 130;
      const cone = ctx.createLinearGradient(0, 0, 0, spot.y + 120);
      cone.addColorStop(0, `rgba(255, 226, 160, ${(.02 * spot.on).toFixed(3)})`);
      cone.addColorStop(1, `rgba(255, 214, 140, ${(.2 * spot.on).toFixed(3)})`);
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(top - 14, 0);
      ctx.lineTo(top + 14, 0);
      ctx.lineTo(spot.x + spread, spot.y + 120);
      ctx.lineTo(spot.x - spread, spot.y + 120);
      ctx.fill();
      const pool = ctx.createRadialGradient(spot.x, spot.y + 110, 0, spot.x, spot.y + 110, 190);
      pool.addColorStop(0, `rgba(255, 210, 140, ${(.3 * spot.on).toFixed(3)})`);
      pool.addColorStop(1, "rgba(255, 210, 140, 0)");
      ctx.fillStyle = pool;
      ctx.fillRect(spot.x - 200, spot.y - 90, 400, 400);
      ctx.globalCompositeOperation = "source-over";
    }

    /* music notes rising like smoke, swaying as they go */
    if (Math.random() < dt * (w < 700 ? .25 : .45)) {
      notes.push({ x: rnd(.04, .96) * w, y: h + 20, v: rnd(26, 46), s: rnd(16, 30), p: rnd(0, 6.3), c: NOTES[Math.floor(rnd(0, 4))], age: 0 });
    }
    ctx.textAlign = "center";
    notes = notes.filter(n => n.y > -40);
    notes.forEach(n => {
      n.age += dt;
      n.y -= n.v * dt;
      const life = 1 - n.y / h;
      ctx.globalAlpha = Math.max(0, Math.min(n.age, 1) * (1 - life) * .35);
      ctx.fillStyle = "#F0C97A";
      ctx.font = `${n.s}px Georgia, serif`;
      ctx.save();
      ctx.translate(n.x + Math.sin(t * 1.1 + n.p) * 18, n.y);
      ctx.rotate(Math.sin(t * .9 + n.p) * .3);
      ctx.fillText(n.c, 0, 0);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  };

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = section.clientWidth; h = section.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bokeh = Array.from({ length: Math.round(Math.min(w * h / 90000, 10)) }, (_, i) => ({ x: Math.random(), y: Math.random(), r: rnd(14, 52), v: rnd(.006, .018), p: rnd(0, 6.3), img: LAMPS[i % 3] }));
    if (!running) draw(0);
  };
  new ResizeObserver(size).observe(section);
  size();
  if (calm) return;

  section.querySelectorAll(".album").forEach(album => {
    album.addEventListener("pointerenter", () => pointed = album);
    album.addEventListener("pointerleave", () => { if (pointed === album) pointed = null; });
    album.addEventListener("focus", () => pointed = album);
    album.addEventListener("blur", () => { if (pointed === album) pointed = null; });
  });
  const loop = now => {
    if (!seen) { running = false; return; }
    const dt = Math.min((now - (last || now)) / 1000, .1);
    last = now;
    clock += dt;
    draw(dt);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen && !running) { running = true; last = 0; requestAnimationFrame(loop); }
  }).observe(section);
})();
