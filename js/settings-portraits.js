/* =========================================================
   Memory Lane — SETTINGS page: the family in the stars.
   Stardust gathers into Grandma, Grandpa, Mum and Dad, a
   star pen traces each face, then they float, blink and send
   each other hearts. Choosing a setting makes them beam; tap
   a face to scatter and redraw it. Goes with
   css/settings-portraits.css (and css/settings-stars.css).
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), centre = document.getElementById("centre");
  if (!page || !centre) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sg-sky";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-stars", "has-portraits");
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const clamp = v => Math.max(0, Math.min(1, v));
  const out = k => 1 - Math.pow(1 - k, 3);

  /* ---------- four faces, drawn between -1 and 1 ---------- */
  const arc = (cx, cy, rx, ry, a = 0, b = 1, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
    const t = (a + (b - a) * i / n) * TAU;                    /* turns: 0 right, .25 down */
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  });
  const P = (...v) => v.reduce((l, x, i) => (i % 2 ? l : l.concat([[x, v[i + 1]]])), []);

  const FAMILY = [
    { name: "Grandma", eyes: -.16, smile: .12, lines: [
      arc(0, -.12, .4, .46),
      arc(0, -.77, .22, .19),                                  /* bun */
      arc(0, -.16, .52, .52, .47, 1.03),                       /* curls */
      arc(-.17, -.16, .13, .12), arc(.17, -.16, .13, .12), P(-.04, -.17, .04, -.17),
      P(-.86, .95, -.66, .58, -.22, .42, 0, .5, .22, .42, .66, .58, .86, .95),
      arc(0, .34, .27, .3, .08, .42, 8)                        /* pearls */
    ] },
    { name: "Grandpa", eyes: -.18, smile: .25, lines: [
      arc(0, -.14, .42, .5),
      P(-.41, -.27, -.56, -.18, -.47, -.08, -.57, .02, -.42, .08),
      P(.41, -.27, .56, -.18, .47, -.08, .57, .02, .42, .08),
      P(-.3, -.27, -.05, -.27, -.07, -.08, -.28, -.08, -.3, -.27), P(.05, -.27, .3, -.27, .28, -.08, .07, -.08, .05, -.27), P(-.05, -.21, .05, -.21),
      P(0, .08, -.12, .04, -.3, .16, -.14, .19, 0, .12, .14, .19, .3, .16, .12, .04, 0, .08), /* moustache */
      P(0, .46, -.2, .37, -.2, .57, 0, .46, .2, .37, .2, .57, 0, .46),                         /* bow tie */
      P(-.88, .95, -.7, .6, -.24, .42), P(.24, .42, .7, .6, .88, .95)
    ] },
    { name: "Mum", eyes: -.14, smile: .13, lines: [
      arc(0, -.12, .38, .46, .0, .5),                          /* chin */
      P(-.38, -.12, -.34, -.4, -.12, -.5, .1, -.34, .38, -.26, .38, -.12),
      P(-.38, -.3, -.5, -.56, -.2, -.76, .22, -.76, .52, -.52, .56, -.14, .5, .14, .66, .36, .46, .52),
      P(-.38, -.3, -.56, -.1, -.5, .16, -.66, .36, -.46, .52),
      P(-.82, .95, -.6, .6, -.2, .42, 0, .72, .2, .42, .6, .6, .82, .95)
    ] },
    { name: "Dad", eyes: -.18, smile: .1, lines: [
      arc(0, -.12, .42, .5),
      P(-.41, -.22, -.47, -.54, -.22, -.72, .05, -.66, .26, -.8, .46, -.56, .42, -.22),
      P(-.42, -.3, -.2, -.44, .06, -.4, .3, -.5, .42, -.3),
      P(-.4, .06, -.3, .3, 0, .42, .3, .3, .4, .06),           /* beard */
      P(-.28, -.29, -.09, -.3), P(.09, -.3, .28, -.29),
      P(-.9, .95, -.72, .6, -.24, .44, 0, .66, .24, .44, .72, .6, .9, .95),
      P(-.24, .44, -.3, .66, 0, .66, .3, .66, .24, .44)        /* collar */
    ] }
  ];

  /* measure each face and pick where its stars sit */
  FAMILY.forEach(f => {
    f.total = 0;
    f.stars = [];
    f.segs = [];
    for (const l of f.lines) {
      let run = .2;
      for (let i = 1; i < l.length; i++) {
        const a = l[i - 1], b = l[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        f.segs.push({ a, b, d, at: f.total });
        for (; run <= d; run += .23) {
          const k = run / d;
          f.stars.push({ x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, big: f.stars.length % 6 === 0 });
        }
        run -= d;
        f.total += d;
      }
    }
    f.stars.forEach(s => { const t = Math.random() * TAU, r = 1.6 + Math.random() * 2.2; s.fx = Math.cos(t) * r; s.fy = Math.sin(t) * r; });
  });

  let w = 0, h = 0, sky = [], places = [], hearts = [], sparks = [], comet = null;
  let nextComet = 0, nextHeart = 0, happyAt = -1e5, last = 0, dirty = true, visible = true, started = false;
  let font = "Georgia, serif";

  const size = () => {
    /* narrow screens have no room beside the title, so the family sits underneath */
    page.classList.toggle("sg-below", page.clientWidth < 1100);
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky = Array.from({ length: Math.round(w * h / 9000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .5 + Math.random() * 1.1, p: Math.random() * TAU, v: .4 + Math.random()
    }));
    font = getComputedStyle(page.querySelector(".sc-caption") || page).fontFamily;

    let spots;
    if (w >= 1100) {
      const plate = page.querySelector(".center").getBoundingClientRect(), box = page.getBoundingClientRect();
      const gap = plate.left - box.left, y = plate.top - box.top + plate.height * .5, r = Math.min(78, gap * .17);
      spots = [gap * .27, gap * .73, w - gap * .73, w - gap * .27].map(x => ({ x, y, r }));
    } else if (w >= 640) {
      spots = [1, 3, 5, 7].map(i => ({ x: w * i / 8, y: h - 130, r: Math.min(68, w / 12) }));
    } else {
      const r = Math.min(64, w * .17);
      spots = [0, 1, 2, 3].map(i => ({ x: w * (i % 2 ? .73 : .27), y: h - 310 + Math.floor(i / 2) * 185, r }));
    }
    places = spots.map((s, i) => ({ ...s, born: places[i]?.born ?? null }));
    dirty = true;
  };

  const sparkle = (x, y, r, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y);
    ctx.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
    ctx.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y);
    ctx.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r);
    ctx.fill();
  };
  const heart = (x, y, s, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x, y + s * .8);
    ctx.bezierCurveTo(x - s * 1.6, y - s * .3, x - s * .5, y - s * 1.3, x, y - s * .4);
    ctx.bezierCurveTo(x + s * .5, y - s * 1.3, x + s * 1.6, y - s * .3, x, y + s * .8);
    ctx.fill();
  };

  const portrait = (f, place, i, now, still) => {
    const t = now / 1000, age = still ? 1e6 : now - place.born;
    if (age < 0) return;
    const gather = out(clamp(age / 1100));                    /* stardust flies in */
    const traced = clamp((age - 900) / 2400) * f.total;       /* then the pen traces */
    const happy = still ? 0 : Math.max(0, 1 - (now - happyAt) / 1800);
    const bob = still ? 0 : Math.sin(t * .9 + i * 1.7) * 5 - Math.sin(Math.PI * happy) * 9;
    const tilt = still ? 0 : Math.sin(t * .55 + i * 2.1) * .05;
    const r = place.r, cos = Math.cos(tilt), sin = Math.sin(tilt);
    const map = (x, y) => [place.x + (x * cos - y * sin) * r, place.y + bob + (x * sin + y * cos) * r];

    ctx.strokeStyle = "#D4A44C";
    ctx.lineWidth = 1.3; ctx.lineCap = "round";
    ctx.globalAlpha = .8;
    ctx.beginPath();
    let tip = null;
    for (const s of f.segs) {
      if (traced <= s.at) break;
      const k = clamp((traced - s.at) / s.d), a = map(...s.a), b = map(...s.b);
      const end = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      ctx.moveTo(...a); ctx.lineTo(...end);
      tip = end;
    }
    ctx.stroke();

    ctx.fillStyle = "#F4DDA6";
    f.stars.forEach((s, n) => {
      const [x, y] = map(s.fx + (s.x - s.fx) * gather, s.fy + (s.y - s.fy) * gather);
      const twinkle = still ? 1 : .75 + .25 * Math.sin(t * 2.4 + n);
      sparkle(x, y, (s.big ? 6 : 3) * twinkle, .9 * clamp(age / 500));
    });
    if (tip && traced < f.total) sparkle(...tip, 13, 1);

    /* eyes that blink, and a smile that widens */
    if (traced > f.total * .5) {
      const blink = still ? 1 : Math.min(1, Math.abs(((t + i * 1.3) % 4.2) - .12) / .12);
      for (const side of [-.17, .17]) {
        const [x, y] = map(side, f.eyes);
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.ellipse(x, y, r * .04, r * .05 * blink + .6, 0, 0, TAU); ctx.fill();
      }
      const curve = .1 + .09 * happy, wide = .16 + .05 * happy;
      ctx.globalAlpha = .95; ctx.lineWidth = 2; ctx.strokeStyle = "#F4DDA6";
      ctx.beginPath();
      ctx.moveTo(...map(-wide, f.smile));
      ctx.quadraticCurveTo(...map(0, f.smile + curve * 1.6), ...map(wide, f.smile));
      ctx.stroke();
    }

    ctx.globalAlpha = still ? 1 : clamp((age - 2600) / 800);
    ctx.font = `italic ${Math.max(14, r * .24)}px ${font}`;
    ctx.textAlign = "center"; ctx.fillStyle = "#EFDFC0";
    ctx.fillText(f.name, place.x, place.y + r * 1.32);
  };

  const draw = (now, still) => {
    const t = still ? 0 : now / 1000;
    ctx.globalAlpha = 1;
    const back = ctx.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, "#160A1F"); back.addColorStop(.6, "#2A0F27"); back.addColorStop(1, "#3A0A14");
    ctx.fillStyle = back; ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#EFDFC0";
    for (const s of sky) {
      ctx.globalAlpha = still ? .4 : .15 + .5 * Math.abs(Math.sin(s.p + t * s.v));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }

    FAMILY.forEach((f, i) => portrait(f, places[i], i, now, still));

    /* hearts passing between each couple, or floating up */
    ctx.fillStyle = "#D9707A";
    hearts = hearts.filter(v => now - v.t < v.life);
    for (const v of hearts) {
      const k = clamp((now - v.t) / v.life);
      heart(v.x + (v.tx - v.x) * k, v.y + (v.ty - v.y) * k - Math.sin(Math.PI * k) * v.lift, v.s, Math.sin(Math.PI * k));
    }

    ctx.fillStyle = "#F4DDA6";
    sparks = sparks.filter(s => now - s.t < 900);
    for (const s of sparks) {
      const k = (now - s.t) / 900, r = out(k) * s.far;
      sparkle(s.x + Math.cos(s.a) * r, s.y + Math.sin(s.a) * r + k * k * 30, 7 * (1 - k) + 2, 1 - k);
    }

    if (comet) {
      const k = (now - comet.t) / 1100;
      if (k >= 1) comet = null;
      else {
        const x = comet.x + 420 * k, y = comet.y + 150 * k;
        const tail = ctx.createLinearGradient(x - 130, y - 46, x, y);
        tail.addColorStop(0, "rgba(227, 184, 107, 0)"); tail.addColorStop(1, "rgba(244, 221, 166, .9)");
        ctx.globalAlpha = Math.sin(Math.PI * k); ctx.strokeStyle = tail; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 130, y - 46); ctx.lineTo(x, y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                              /* still portraits, no movement */
      if (dirty) { dirty = false; hearts = []; sparks = []; comet = null; draw(now, true); }
      return;
    }
    dirty = true;
    if (now - last < 32) return;
    last = now;
    if (!started) { started = true; nextComet = now + 5000; nextHeart = now + 4500; }
    places.forEach((p, i) => { if (p.born === null) p.born = now + i * 800; });
    if (now > nextComet) {
      comet = { x: Math.random() * w * .6, y: Math.random() * h * .25, t: now };
      nextComet = now + 6000 + Math.random() * 3000;
    }
    if (now > nextHeart) {                                     /* Grandma and Grandpa, Mum and Dad */
      for (const [a, b] of [[0, 1], [3, 2]]) {
        const from = places[a], to = places[b];
        hearts.push({ x: from.x, y: from.y - from.r, tx: to.x, ty: to.y - to.r, lift: 26, s: 7, t: now, life: 2200 });
      }
      nextHeart = now + 5200;
    }
    draw(now, false);
  };

  /* a new setting: everyone beams and sends up hearts */
  let chosen = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    dirty = true;
    const next = centre.querySelector("h2")?.textContent;
    if (next === chosen) return;
    chosen = next;
    if (calm()) return;
    const now = performance.now();
    happyAt = now;
    for (const p of places) for (let i = 0; i < 3; i++) {
      const x = p.x + (i - 1) * p.r * .6;
      hearts.push({ x, y: p.y - p.r * .5, tx: x + (i - 1) * 12, ty: p.y - p.r * 1.7, lift: 0, s: 5 + i % 2 * 3, t: now + i * 160, life: 1400 });
    }
  }).observe(centre, { childList: true });

  /* tap a face to scatter it into stardust and draw it again */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const box = page.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, now = performance.now();
    const face = places.find(p => Math.hypot(x - p.x, y - p.y) < p.r * 1.2);
    if (face) face.born = now;
    for (let i = 0; i < 12; i++) sparks.push({ x, y, t: now, a: i * TAU / 12, far: 36 + (i % 3) * 22 });
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
