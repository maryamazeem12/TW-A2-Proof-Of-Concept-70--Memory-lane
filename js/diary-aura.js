/* =========================================================
   Memory Lane — MEMORY DIARY: "ribbon of memories".
   Silk threads of gold light flow behind the open book like a
   song, with pearls of light travelling along them and gold
   dust rising from the pages. Goes with css/diary-aura.css.
   To switch off, remove both lines from diary.html.
   ========================================================= */
(() => {
  const hero = document.querySelector(".diary-hero");
  const book = hero && hero.querySelector(".book");
  if (!book) return;
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "da-canvas";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const rand = (a, b) => a + Math.random() * (b - a);
  const small = () => innerWidth < 700;

  let w = 0, h = 0, box = { x: 0, y: 0, w: 0, h: 0 };
  function measure() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = hero.getBoundingClientRect(), b = book.getBoundingClientRect();
    // offsets ignore the book's zoom-in entrance closely enough
    box = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
  }

  // the threads: [colour, width, height of the wave, speed, phase, offset]
  const THREADS = [
    ["201,154,74", 2.4, 54, .55, 0, -14],
    ["227,184,107", 1.3, 70, .42, 1.3, 8],
    ["123,30,36", 1.1, 46, .66, 2.4, 22],
    ["201,154,74", .8, 88, .33, 3.6, -30],
    ["227,184,107", .7, 62, .5, 4.7, 40]
  ];
  let mouseX = -999, mouseY = -999, pull = 0;
  hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); mouseX = e.clientX - r.left; mouseY = e.clientY - r.top; pull = 1; });
  hero.addEventListener("pointerleave", () => { pull = 0; });
  let ease = 0;

  function yAt(x, th, t) {
    const [, , amp, speed, phase, off] = th;
    const k = x / w;
    const a = small() ? amp * .6 : amp;
    let y = box.y + box.h * .56 + off
      + Math.sin(k * 7 - t * speed + phase) * a
      + Math.sin(k * 3.1 + t * speed * .6 + phase * 2) * a * .5;
    // threads bend gently towards the pointer
    const near = Math.exp(-((x - mouseX) ** 2) / 26000);
    y += (mouseY - y) * near * ease * .35;
    return y;
  }

  const dust = [];
  function newDust() {
    return { x: box.x + box.w * .5 + rand(-box.w * .42, box.w * .42), y: box.y + rand(0, box.h * .35), vy: rand(-22, -9), vx: rand(-6, 6), r: rand(.8, 2.6), life: 0, max: rand(3, 6), tw: rand(0, 6.28) };
  }

  function draw(t, dt) {
    ctx.clearRect(0, 0, w, h);
    ease += (pull - ease) * .06;

    // warm light glowing out from behind the book, breathing slowly
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const glow = ctx.createRadialGradient(cx, cy, box.w * .15, cx, cy, box.w * .78);
    const a = .07 + Math.sin(t * .8) * .02;
    glow.addColorStop(0, `rgba(238,196,112,${a})`);
    glow.addColorStop(1, "rgba(238,196,112,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // silk threads, drawn in from the left when the page opens
    const reveal = Math.min(1, t / 2.6);
    const end = w * (1 - (1 - reveal) ** 3);
    ctx.lineCap = "round";
    THREADS.forEach((th, i) => {
      const fade = ctx.createLinearGradient(0, 0, w, 0);
      fade.addColorStop(0, `rgba(${th[0]},0)`);
      fade.addColorStop(.14, `rgba(${th[0]},.7)`);
      fade.addColorStop(.86, `rgba(${th[0]},.7)`);
      fade.addColorStop(1, `rgba(${th[0]},0)`);
      ctx.strokeStyle = fade;
      ctx.lineWidth = th[1];
      ctx.beginPath();
      for (let x = 0; x <= end; x += 8) x ? ctx.lineTo(x, yAt(x, th, t)) : ctx.moveTo(x, yAt(x, th, t));
      ctx.stroke();

      // a pearl of light sliding along the thread, with a short tail
      const p = ((t * (.055 + i * .012) + i * .23) % 1) * w;
      if (reveal < 1) return;
      for (let j = 9; j >= 0; j--) {
        const x = p - j * 9;
        if (x < 0) continue;
        ctx.fillStyle = `rgba(255,${214 - j * 6},${130 - j * 6},${(1 - j / 10) * .9})`;
        ctx.beginPath(); ctx.arc(x, yAt(x, th, t), Math.max(.6, 3.4 - j * .3), 0, 6.283); ctx.fill();
      }
      const px = p, py = yAt(px, th, t);
      const halo = ctx.createRadialGradient(px, py, 0, px, py, 16);
      halo.addColorStop(0, "rgba(255,220,140,.75)");
      halo.addColorStop(1, "rgba(255,220,140,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(px, py, 16, 0, 6.283); ctx.fill();
    });

    // gold dust lifting off the pages
    const want = small() ? 26 : 64;
    if (dust.length < want && Math.random() < .5) dust.push(newDust());
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.life += dt; d.x += (d.vx + Math.sin(t * 1.4 + d.tw) * 8) * dt; d.y += d.vy * dt;
      if (d.life > d.max) { dust.splice(i, 1); continue; }
      const alpha = Math.sin((d.life / d.max) * Math.PI) * (.55 + .45 * Math.sin(t * 5 + d.tw));
      ctx.fillStyle = `rgba(184,137,62,${Math.max(0, alpha)})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
      if (d.r > 2.1) { // the bigger grains twinkle as little four-point stars
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = .8;
        ctx.beginPath(); ctx.moveTo(d.x - d.r * 3, d.y); ctx.lineTo(d.x + d.r * 3, d.y); ctx.moveTo(d.x, d.y - d.r * 3); ctx.lineTo(d.x, d.y + d.r * 3); ctx.stroke();
      }
    }
  }

  measure();
  new ResizeObserver(() => { measure(); if (calm) draw(3, 0); }).observe(hero);
  setTimeout(measure, 1400); // again once the book has finished arriving

  if (calm) { draw(3, 0); return; }

  let raf = 0, seen = true, start = null, last = 0;
  function frame(now) {
    start = start ?? now;
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    last = now;
    draw((now - start) / 1000, dt);
    raf = seen ? requestAnimationFrame(frame) : 0;
  }
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); }).observe(hero);
  raf = requestAnimationFrame(frame);

  // a soft shine crosses each photograph on the memory wall as it comes into view
  const wall = document.getElementById("wall");
  if (!wall) return;
  const shown = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const id = e.target.closest(".memory").dataset.id;
    const i = shown.size; shown.add(id);
    const shine = document.createElement("span");
    shine.className = "da-shine"; shine.setAttribute("aria-hidden", "true");
    shine.style.setProperty("--wait", (i % 4) * .18 + .5 + "s");
    e.target.appendChild(shine);
  }), { threshold: .5 });
  const watch = () => wall.querySelectorAll(".memory .polaroid").forEach((p) => { if (!shown.has(p.closest(".memory").dataset.id)) io.observe(p); });
  watch();
  new MutationObserver(watch).observe(wall, { childList: true });
})();
