/* =========================================================
   Memory Lane — SETTINGS page: a cute family in gold lines.
   One face at a time draws itself in the background, blinks,
   winks and bobs, then fades and the next one appears
   (Grandma, Grandpa, Mum, Dad). Goes with
   css/settings-cute.css (and css/settings-stars.css).
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), centre = document.getElementById("centre");
  if (!page || !centre) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sg-sky";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-stars", "has-cute");
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2, TURN = 7000;                        /* how long each face stays */
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

  /* ---------- drawing tools ---------- */
  const curve = (pts, steps = 9) => {                          /* smooth line through points */
    const list = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c;
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        list.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    list.push(pts[pts.length - 1]);
    return list;
  };
  const flip = pts => pts.map(([x, y]) => [-x, y]);
  const oval = (cx, cy, rx, ry = rx) => Array.from({ length: 33 }, (_, i) => [cx + rx * Math.cos(i / 32 * TAU - TAU / 4), cy + ry * Math.sin(i / 32 * TAU - TAU / 4)]);
  const bumps = (pts, size) => {                               /* a row of soft curls */
    const list = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
      for (let s = 0; s < 10; s++) {
        const k = s / 10, lift = Math.sin(Math.PI * k) * size;
        list.push([ax + dx * k + dy / d * lift, ay + dy * k - dx / d * lift]);
      }
    }
    list.push(pts[pts.length - 1]);
    return list;
  };

  /* ---------- the four faces (x -1..1, y down) ---------- */
  const build = name => {
    const lines = [];
    const add = (pts, colour = "#EBC987", width = 1, raw = false) => lines.push({ pts: raw ? pts : curve(pts), colour, width });
    const raw = (pts, colour, width) => add(pts, colour, width, true);
    const both = (pts, colour, width, isRaw) => { add(pts, colour, width, isRaw); add(flip(pts), colour, width, isRaw); };
    const hair = name === "grandma" || name === "grandpa" ? "#E8E0D6" : "#D9A45B";

    /* chubby cheeks and chin */
    add([[-.56, -.14], [-.57, .12], [-.46, .34], [-.24, .48], [0, .52], [.24, .48], [.46, .34], [.57, .12], [.56, -.14]]);

    if (name === "grandma") {
      raw(oval(0, -.82, .24, .2), hair);                       /* bun */
      add([[-.13, -.86], [.02, -.94], [.14, -.82], [.02, -.74], [-.06, -.81]], hair, .7);
      add([[.12, -.93], [.32, -1.04]], "#E58A8A", 1.2);        /* hairpin */
      raw(oval(.34, -1.055, .035), "#E58A8A");
      raw(bumps([[-.56, -.05], [-.66, -.28], [-.55, -.52], [-.3, -.66], [0, -.7], [.3, -.66], [.55, -.52], [.66, -.28], [.56, -.05]], .08), hair);
      add([[-.5, -.2], [-.34, -.42], [-.08, -.48], [.02, -.6]], hair);
      add([[.5, -.2], [.36, -.4], [.14, -.5], [.02, -.6]], hair);
      both([[-.56, .2], [-.6, .26], [-.56, .31]], "#EBC987", .8);
      both(oval(-.57, .36, .05), "#FFF1D6", 1, true);          /* pearl earrings */
    } else if (name === "grandpa") {
      add([[-.56, -.14], [-.55, -.46], [-.34, -.68], [0, -.75], [.34, -.68], [.55, -.46], [.56, -.14]]);
      add([[-.02, -.75], [-.06, -.92], [.08, -.99], [.17, -.9], [.08, -.86]], hair);  /* one brave curl */
      both(bumps([[-.52, -.4], [-.68, -.24], [-.7, -.02], [-.55, .1]], .09), hair, 1, true);
    } else if (name === "mum") {
      add([[0, -.76], [-.46, -.68], [-.7, -.34], [-.68, .08], [-.8, .42], [-.68, .72], [-.42, .76], [-.46, .52]], hair, 1.1);
      add([[0, -.76], [.46, -.68], [.7, -.34], [.68, .08], [.8, .42], [.68, .72], [.42, .76], [.46, .52]], hair, 1.1);
      add([[-.57, -.02], [-.44, -.28], [-.16, -.34], [.16, -.48], [.26, -.66]], hair); /* swept fringe */
      add([[.57, -.06], [.46, -.34], [.26, -.66]], hair);
      both([[-.6, .14], [-.64, .34], [-.58, .52], [-.66, .66]], hair, .7);
      for (let i = 0; i < 5; i++) {                            /* a flower in her hair */
        const a = i / 5 * TAU;
        raw(oval(.46 + Math.cos(a) * .09, -.52 + Math.sin(a) * .09, .062), "#E58A8A");
      }
      raw(oval(.46, -.52, .035), "#FFF1D6");
    } else {
      add([[-.56, -.1], [-.62, -.46], [-.42, -.72], [-.1, -.8], [.3, -.78], [.56, -.58], [.6, -.34], [.56, -.1]], hair, 1.1);
      add([[-.56, -.18], [-.46, -.4], [-.2, -.38], [.08, -.44], [.3, -.6], [.34, -.44], [.5, -.34], [.56, -.14]], hair);
      add([[-.08, -.8], [.02, -.98], [.22, -1.0], [.14, -.9], [.3, -.9]], hair);      /* cowlick */
      add([[-.3, -.56], [-.08, -.62], [.12, -.7]], hair, .7);
      both([[-.56, -.06], [-.68, -.08], [-.71, .08], [-.62, .18], [-.54, .14]]);      /* ears */
    }

    /* brows, a button nose and rosy cheeks */
    both([[-.3, -.2], [-.21, -.235], [-.12, -.205]], hair);
    add([[-.035, .08], [0, .11], [.045, .08]]);
    for (let i = 0; i < 3; i++) both([[-.43 + i * .06, .21], [-.39 + i * .06, .14]], "#E58A8A", .9);

    if (name === "grandma" || name === "grandpa") {            /* round glasses */
      both(oval(-.22, -.03, .165), "#F4DDA6", .9, true);
      add([[-.056, -.05], [0, -.08], [.056, -.05]], "#F4DDA6", .9);
      both([[-.385, -.05], [-.54, -.09]], "#F4DDA6", .8);
    }
    if (name === "grandpa") {                                  /* fluffy moustache */
      both([[0, .17], [-.1, .13], [-.22, .16], [-.3, .24], [-.37, .22], [-.34, .17]], hair, 1.2);
      both([[-.3, .25], [-.2, .3], [-.09, .27], [0, .22]], hair, 1.2);
    }

    /* little shoulders and clothes */
    both([[-.16, .52], [-.18, .63]]);
    both([[-.18, .63], [-.46, .72], [-.66, .9], [-.72, 1.14]]);
    if (name === "grandpa") {                                  /* bow tie */
      both([[0, .72], [-.2, .63], [-.23, .76], [-.2, .86], [0, .74]], "#E58A8A", 1.1);
      raw(oval(0, .735, .045), "#E58A8A");
      both([[-.14, .84], [-.1, 1.0], [-.09, 1.14]]);
    } else if (name === "grandma") {
      both([[0, .76], [-.1, .66], [-.24, .66], [-.3, .76], [-.18, .84], [0, .76]]);
      raw(oval(0, .77, .05), "#E58A8A");
      both([[-.04, .84], [-.1, 1.14]]);
    } else if (name === "mum") {
      both([[-.2, .64], [-.14, .8], [0, .84]]);
      add([[-.16, .7], [0, .93], [.16, .7]], "#F4DDA6", .7);
      raw(oval(0, .965, .045), "#E58A8A");
    } else {                                                   /* shirt and buttons */
      both([[-.18, .63], [-.24, .82], [-.07, .84], [0, .72]]);
      add([[0, .84], [0, 1.14]], "#EBC987", .7);
      raw(oval(0, .92, .022), "#F4DDA6"); raw(oval(0, 1.05, .022), "#F4DDA6");
    }

    let total = 0;
    for (const l of lines) {
      l.at = total;
      l.len = l.pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - l.pts[i - 1][0], p[1] - l.pts[i - 1][1]) : 0, 0);
      total += l.len;
    }
    return { lines, total };
  };

  const faces = ["grandma", "grandpa", "mum", "dad"].map(build);

  let w = 0, h = 0, sky = [], spots = [], comet = null, nextComet = 0;
  let index = 0, since = 0, happyAt = -1e5, last = 0, dirty = true, visible = true;

  const size = () => {
    /* narrow screens get a little room under the buttons for the face */
    page.classList.toggle("sg-below", page.clientWidth < 900);
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky = Array.from({ length: Math.round(w * h / 11000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .5 + Math.random() * 1.1, p: Math.random() * TAU, v: .4 + Math.random()
    }));
    if (w >= 900) {                                            /* turns about: left of the title, then right */
      const r = Math.min(122, w * .097), x = Math.max(r * 1.02, w * .12);
      spots = [{ x, y: 248, r, tilt: -.13 }, { x: w - x, y: 248, r, tilt: .13 }];
    } else {
      const r = Math.min(105, w * .24);
      spots = [{ x: w / 2, y: h - 150, r, tilt: -.11 }, { x: w / 2, y: h - 150, r, tilt: .11 }];
    }
    dirty = true;
  };

  const heart = (x, y, s, alpha) => {
    ctx.globalAlpha = alpha; ctx.strokeStyle = "#E58A8A"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + s * .8);
    ctx.bezierCurveTo(x - s * 1.6, y - s * .3, x - s * .5, y - s * 1.3, x, y - s * .4);
    ctx.bezierCurveTo(x + s * .5, y - s * 1.3, x + s * 1.6, y - s * .3, x, y + s * .8);
    ctx.stroke();
  };

  const face = (now, still) => {
    const f = faces[index], spot = spots[index % 2];
    const age = still ? 3000 : now - since, t = now / 1000;
    const drawn = still ? 1 : ease(clamp(age / 2000));         /* draws itself in ... */
    const gone = still ? 0 : ease(clamp((age - (TURN - 900)) / 900));   /* ... and fades away whole */
    const from = 0, to = drawn * f.total;

    const happy = still ? 0 : Math.max(0, 1 - (now - happyAt) / 1500);
    const hop = still ? 0 : -Math.abs(Math.sin(happy * Math.PI * 3)) * 16 * happy + Math.sin(t * 1.6) * 4;
    const pop = still ? 1 : 1 + Math.sin(clamp((age - 1900) / 500) * Math.PI) * .07;   /* a happy little bounce when finished */
    const tilt = spot.tilt + (still ? 0 : Math.sin(t * 1.1) * .06);
    const r = spot.r * pop, cos = Math.cos(tilt), sin = Math.sin(tilt);
    const map = (x, y) => [spot.x + (x * cos - y * sin) * r, spot.y + hop + (x * sin + y * cos) * r];

    ctx.lineCap = "round"; ctx.lineJoin = "round";
    let tip = null;
    for (const l of f.lines) {
      const a = Math.max(from, l.at), b = Math.min(to, l.at + l.len);
      if (b <= a) continue;
      ctx.beginPath();
      let run = l.at, started = false;
      for (let i = 1; i < l.pts.length; i++) {
        const p = l.pts[i - 1], q = l.pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (run + d >= a && run <= b && d) {
          const k0 = clamp((a - run) / d), k1 = clamp((b - run) / d);
          const s = map(p[0] + (q[0] - p[0]) * k0, p[1] + (q[1] - p[1]) * k0);
          const e = map(p[0] + (q[0] - p[0]) * k1, p[1] + (q[1] - p[1]) * k1);
          if (!started) { ctx.moveTo(...s); started = true; }
          ctx.lineTo(...e);
          if (b === to && to < f.total) tip = e;
        }
        run += d;
      }
      ctx.globalAlpha = .92 * (1 - gone);
      ctx.strokeStyle = l.colour;
      ctx.lineWidth = 2.5 * l.width * (r / 120);
      ctx.stroke();
    }
    if (tip) { ctx.globalAlpha = 1; ctx.fillStyle = "#FFF1D6"; ctx.beginPath(); ctx.arc(...tip, 4, 0, TAU); ctx.fill(); }

    /* big shiny eyes that blink, a wink, and a smile */
    const show = still ? 1 : clamp((age - 1200) / 400) * (1 - gone);
    if (show > 0) {
      const blink = still ? 0 : Math.max(0, 1 - Math.abs((t % 3.1) - .14) / .14);
      const winking = !still && ((age > 3400 && age < 3900) || happy > .35);
      for (const side of [-1, 1]) {
        const x = side * .22, y = -.025;
        ctx.globalAlpha = show;
        if (winking && side === 1) {
          ctx.strokeStyle = "#FFF1D6"; ctx.lineWidth = 3 * (r / 120);
          ctx.beginPath(); ctx.moveTo(...map(x - .08, y)); ctx.quadraticCurveTo(...map(x, y - .09), ...map(x + .08, y)); ctx.stroke();
          continue;
        }
        const tall = .085 * (1 - blink * .92);
        ctx.fillStyle = "#FFF1D6"; ctx.beginPath(); ctx.ellipse(...map(x, y), r * .062, r * tall, tilt, 0, TAU); ctx.fill();
        if (blink < .5) {
          ctx.fillStyle = "#3A1026"; ctx.beginPath(); ctx.arc(...map(x + .006, y + .012), r * .042, 0, TAU); ctx.fill();
          ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(...map(x + .024, y - .012), r * .016, 0, TAU); ctx.fill();
        }
      }
      const low = name => name === 1 ? .33 : .22;              /* Grandpa smiles under the moustache */
      const top = low(index), deep = .12 + .05 * happy;
      ctx.globalAlpha = show; ctx.strokeStyle = "#F09A94"; ctx.lineWidth = 3 * (r / 120);
      ctx.beginPath(); ctx.moveTo(...map(-.11, top)); ctx.quadraticCurveTo(...map(0, top + deep), ...map(.11, top)); ctx.stroke();
    }

    /* two little hearts drift up beside them */
    if (!still && age > 2000) {
      for (let i = 0; i < 2; i++) {
        const k = ((age - 2000) / 2200 + i * .5) % 1;
        heart(spot.x + (i ? 1 : -1) * r * (.85 + k * .15) + Math.sin(k * 6) * 5, spot.y - r * (.1 + k * .8), r * (.055 + i * .015), Math.sin(Math.PI * k) * (1 - gone));
      }
    }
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
    face(now, still);
    ctx.globalAlpha = 1;
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                              /* one still face, no movement */
      if (dirty) { dirty = false; comet = null; draw(now, true); }
      return;
    }
    dirty = true;
    if (now - last < 32) return;
    last = now;
    if (!since) { since = now; nextComet = now + 6000; }
    if (now - since >= TURN) { index = (index + 1) % faces.length; since = now; }
    if (now > nextComet) {
      comet = { x: Math.random() * w * .6, y: Math.random() * h * .25, t: now };
      nextComet = now + 7000 + Math.random() * 3000;
    }
    draw(now, false);
  };

  /* a new setting: the face on show hops and winks */
  let chosen = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    dirty = true;
    const next = centre.querySelector("h2")?.textContent;
    if (next === chosen) return;
    chosen = next;
    happyAt = performance.now();
  }).observe(centre, { childList: true });

  /* tap the face to meet the next one */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const box = page.getBoundingClientRect(), spot = spots[index % 2];
    if (Math.hypot(e.clientX - box.left - spot.x, e.clientY - box.top - spot.y) > spot.r) return;
    index = (index + 1) % faces.length;
    since = performance.now();
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
