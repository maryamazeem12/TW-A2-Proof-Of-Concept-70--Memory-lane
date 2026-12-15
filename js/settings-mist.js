/* =========================================================
   Memory Lane — SETTINGS page: misted glass over the picture
   window. A hand wipes it clear, raindrops run down, and you
   can wipe it yourself with the pointer or a finger. Goes with
   css/settings-mist.css. Loaded after js/settings-real.js.
   To switch off, remove both lines from settings.html.
   ========================================================= */
(() => {
  const view = document.querySelector(".sc-window"), centre = document.getElementById("centre");
  if (!view || !centre) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion")) return;

  const make = (tag, cls) => { const node = document.createElement(tag); node.className = cls; node.setAttribute("aria-hidden", "true"); return node; };
  const glass = make("canvas", "mg-fog"), rain = make("canvas", "mg-rain"), hint = make("span", "mg-hint");
  hint.textContent = "Wipe the glass";
  const fresh = document.createElement("canvas");
  const fog = glass.getContext("2d"), wet = rain.getContext("2d");
  const rnd = (a, b) => a + Math.random() * (b - a);
  let w = 0, h = 0, dpr = 1, drops = [], visible = true;

  /* condensation: a pale veil crowded with tiny beads of water */
  const condense = () => {
    const c = fresh.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const veil = c.createLinearGradient(0, 0, 0, h);
    veil.addColorStop(0, "rgba(168, 176, 204, .72)");
    veil.addColorStop(1, "rgba(206, 210, 228, .84)");
    c.fillStyle = veil;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {                        /* uneven patches */
      const x = rnd(0, w), y = rnd(0, h), r = rnd(18, 62);
      const patch = c.createRadialGradient(x, y, 0, x, y, r);
      patch.addColorStop(0, `rgba(238, 240, 250, ${rnd(.08, .22).toFixed(2)})`);
      patch.addColorStop(1, "rgba(238, 240, 250, 0)");
      c.fillStyle = patch;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < w * h / 55; i++) {
      const x = rnd(0, w), y = rnd(0, h), r = rnd(.35, 1.5);
      c.fillStyle = "rgba(70, 74, 110, .3)";
      c.beginPath(); c.arc(x, y + r * .45, r, 0, 7); c.fill();
      c.fillStyle = "rgba(255, 255, 255, .6)";
      c.beginPath(); c.arc(x, y - r * .2, r * .7, 0, 7); c.fill();
    }
  };
  const mist = alpha => {
    fog.globalCompositeOperation = "source-over";
    fog.globalAlpha = alpha;
    fog.drawImage(fresh, 0, 0, w, h);
    fog.globalAlpha = 1;
  };

  /* rub a soft mark from one point to the next */
  const wipe = (from, to, r, strength = .9) => {
    fog.globalCompositeOperation = "destination-out";
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (r * .3)));
    for (let i = 1; i <= steps; i++) {
      const x = from.x + (to.x - from.x) * i / steps, y = from.y + (to.y - from.y) * i / steps;
      const soft = fog.createRadialGradient(x, y, r * .25, x, y, r);
      soft.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      soft.addColorStop(1, "rgba(0, 0, 0, 0)");
      fog.fillStyle = soft;
      fog.beginPath(); fog.arc(x, y, r, 0, 7); fog.fill();
    }
  };

  /* the hand that wipes by itself: broad sweeps from top to bottom */
  const ROUTE = [[.08, .3], [.55, .12], [.92, .26], [.5, .4], [.08, .52], [.5, .6], [.93, .56], [.55, .76], [.1, .8], [.5, .9], [.9, .84]];
  const onRoute = k => {
    const at = Math.min(k, .9999) * (ROUTE.length - 1), i = Math.floor(at), f = at - i;
    return { x: w * (ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * f), y: h * (ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * f) };
  };
  let sweep = null, nextSweep = 0, touched = 0, last = null;

  const start = now => {                                   /* a new picture begins behind fresh mist */
    fog.clearRect(0, 0, w, h);
    mist(1);
    sweep = null;
    nextSweep = now + 800;
  };

  const size = () => {
    const nw = view.clientWidth, nh = view.clientHeight;
    if (!nw || (nw === w && nh === h)) return;
    w = nw; h = nh; dpr = Math.min(devicePixelRatio || 1, 2);
    [glass, rain, fresh].forEach(c => { c.width = w * dpr; c.height = h * dpr; });
    fog.setTransform(dpr, 0, 0, dpr, 0, 0);
    wet.setTransform(dpr, 0, 0, dpr, 0, 0);
    condense();
    start(performance.now());
  };

  /* ---------- raindrops ---------- */
  const newDrop = () => ({ x: rnd(w * .06, w * .94), y: rnd(-10, h * .5), r: rnd(2.6, 4.6), v: 0, wait: rnd(0, 2.5) });
  const fall = (d, dt) => {
    if (d.wait > 0) { d.wait -= dt; return; }
    d.v = Math.random() < .03 ? rnd(0, 12) : Math.min(95, d.v + dt * rnd(20, 110));   /* it sticks, then runs */
    const from = { x: d.x, y: d.y };
    d.y += d.v * dt;
    d.x += rnd(-.35, .35);
    wipe(from, d, d.r * .95, .75);
    if (d.y > h + 8) Object.assign(d, newDrop(), { y: -8 });
  };
  const bead = d => {
    const body = wet.createRadialGradient(d.x - d.r * .3, d.y - d.r * .4, .5, d.x, d.y, d.r * 1.3);
    body.addColorStop(0, "rgba(255, 255, 255, .95)");
    body.addColorStop(.35, "rgba(200, 215, 240, .35)");
    body.addColorStop(1, "rgba(30, 30, 70, .5)");
    wet.fillStyle = body;
    wet.beginPath(); wet.ellipse(d.x, d.y, d.r * .82, d.r * 1.15, 0, 0, 7); wet.fill();
  };

  let before = 0, haze = 0;
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - before) / 1000 || 0);
    before = now;
    if (!visible || !w) return;

    if (!sweep && now > nextSweep && now - touched > 5000) sweep = { t: now, at: onRoute(0) };
    if (sweep) {
      const k = (now - sweep.t) / 2400, to = onRoute(k * k * (3 - 2 * k));
      wipe(sweep.at, to, w * .17, .85);
      sweep.at = to;
      if (k >= 1) { sweep = null; nextSweep = now + 14000; }
    }
    if ((haze += dt) > .25) { haze = 0; mist(.012); }      /* the mist slowly creeps back */

    wet.clearRect(0, 0, w, h);
    if (drops.length < 6) drops.push(newDrop());
    drops.forEach(d => { fall(d, dt); if (d.x < w && d.y < h) bead(d); });
  };

  /* wiping it yourself */
  const point = e => {
    const box = glass.getBoundingClientRect();
    return { x: (e.clientX - box.left) * w / box.width, y: (e.clientY - box.top) * h / box.height };
  };
  glass.addEventListener("pointermove", e => {
    const p = point(e), now = performance.now();
    wipe(last && now - touched < 150 ? last : p, p, w * .13);
    last = p; touched = now; sweep = null; nextSweep = now + 9000;
    hint.classList.add("gone");
  });
  glass.addEventListener("pointerdown", e => { const p = point(e); wipe(p, p, w * .15); last = p; touched = performance.now(); hint.classList.add("gone"); });

  /* the picture is redrawn for each setting: lay the glass back over it */
  let title = centre.querySelector("h2")?.textContent;
  const lay = () => {
    if (glass.parentNode === view) return;
    view.append(glass, rain, hint);
    const now = centre.querySelector("h2")?.textContent;
    if (now !== title) { title = now; start(performance.now()); }
  };
  new MutationObserver(lay).observe(view, { childList: true });
  lay();

  new ResizeObserver(size).observe(view);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(view);
  size();
  requestAnimationFrame(frame);
})();
