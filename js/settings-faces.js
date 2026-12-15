/* =========================================================
   Memory Lane — SETTINGS page: four lifelike faces in the
   stars (two grandparents, two parents), large and tilted,
   behind everything. Stardust spirals in to form them; hair
   stirs in a breeze, eyes blink and follow the pointer, and a
   wave of light passes over them. Goes with
   css/settings-stars.css.
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), centre = document.getElementById("centre");
  if (!page || !centre) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sg-sky";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-stars");
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const clamp = v => Math.max(0, Math.min(1, v));
  const out = k => 1 - Math.pow(1 - k, 3);

  /* ---------- drawing tools ---------- */
  /* a smooth curve through the given points */
  const curve = (pts, steps = 7) => {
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
  const oval = (cx, cy, rx, ry) => Array.from({ length: 29 }, (_, i) => [cx + rx * Math.cos(i / 28 * TAU), cy + ry * Math.sin(i / 28 * TAU)]);
  const between = (a, b, k) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]);

  /* ---------- the four faces (x -1..1, y down) ---------- */
  const build = (name) => {
    const strokes = [], dots = [];
    const add = (pts, alpha = .8, width = 1.2, kind = "skin", raw = false) => strokes.push({ pts: raw ? pts : curve(pts), alpha, width, kind });
    const both = (pts, alpha, width, kind) => { add(pts, alpha, width, kind); add(flip(pts), alpha, width, kind); };
    const man = name === "grandpa" || name === "dad", old = name === "grandpa" || name === "grandma";

    /* jaw, ears, neck, shoulders */
    add(man
      ? [[-.47, -.34], [-.48, -.02], [-.44, .27], [-.3, .48], [-.13, .59], [0, .605], [.13, .59], [.3, .48], [.44, .27], [.48, -.02], [.47, -.34]]
      : [[-.45, -.34], [-.45, -.04], [-.39, .23], [-.24, .45], [-.09, .57], [0, .585], [.09, .57], [.24, .45], [.39, .23], [.45, -.04], [.45, -.34]], .9, 1.5);
    if (name !== "mum") both([[-.47, -.12], [-.555, -.15], [-.575, -.03], [-.53, .1], [-.465, .13]], .7);
    both(man ? [[-.25, .52], [-.26, .7], [-.34, .84]] : [[-.19, .53], [-.18, .72], [-.29, .86]], .75);
    both(man ? [[-.34, .84], [-.68, .95], [-.93, 1.13], [-1.03, 1.36]] : [[-.29, .86], [-.57, .95], [-.82, 1.12], [-.92, 1.36]], .75, 1.3);

    /* eyes and brows */
    const eyes = [-1, 1].map(side => {
      const m = p => p.map(([x, y]) => [x * -side, y]);
      add(m([[-.335, -.215], [-.24, -.262], [-.085, -.232]]), man ? .95 : .85, man ? 2.6 : 1.7);
      add(m([[-.29, -.17], [-.19, -.205], [-.1, -.168]]), .4, .9);
      return { x: .19 * side, y: -.113, upper: curve(m([[-.292, -.108], [-.23, -.155], [-.16, -.158], [-.09, -.11]])), lower: curve(m([[-.292, -.108], [-.22, -.078], [-.15, -.076], [-.09, -.11]])) };
    });

    /* nose and lips */
    add([[-.035, -.14], [-.048, .04], [-.082, .14], [-.092, .178], [-.05, .2], [0, .218], [.05, .2], [.092, .178], [.082, .14]], .7, 1.1);
    add([[-.165, .332], [-.075, .292], [-.022, .306], [0, .312], [.022, .306], [.075, .292], [.165, .332]], .95, 1.4, "lip");
    add([[-.165, .332], [-.06, .348], [0, .34], [.06, .348], [.165, .332]], .9, 1.2, "lip");
    add([[-.125, .352], [-.065, .402], [0, .414], [.065, .402], [.125, .352]], .8, 1.3, "lip");

    if (old) {                                                /* lines of a long life */
      both([[-.12, .175], [-.215, .27], [-.22, .39]], .45, .9);
      both([[-.33, -.11], [-.38, -.135]], .45, .8);
      both([[-.33, -.085], [-.385, -.065]], .45, .8);
      both([[-.27, -.03], [-.19, -.012], [-.11, -.035]], .35, .8);
      add([[-.23, -.37], [-.08, -.395], [.08, -.385], [.23, -.368]], .4, .9);
      add([[-.17, -.44], [0, -.462], [.17, -.44]], .3, .8);
    }

    if (name === "grandma") {
      const rim = [[-.46, -.02], [-.565, -.3], [-.5, -.6], [-.29, -.77], [0, -.815], [.29, -.77], [.5, -.6], [.565, -.3], [.46, -.02]];
      const line = [[-.435, -.14], [-.42, -.36], [-.3, -.5], [-.08, -.565], [.12, -.53], [.29, -.47], [.41, -.36], [.45, -.24], [.435, -.14]];
      add(rim, .9, 1.4, "hair");
      for (const k of [0, .25, .5, .75]) add(between(line, rim, k), .4 + k * .3, 1, "hair");
      add(oval(0, -.945, .215, .165), .9, 1.3, "hair", true);
      add([[-.17, -.93], [-.08, -1.06], [.1, -1.03], [.13, -.92], [.02, -.87], [-.07, -.93], [0, -.98]], .6, 1, "hair");
      add(oval(-.19, -.11, .155, .12), .7, 1.3, "skin", true);
      add(oval(.19, -.11, .155, .12), .7, 1.3, "skin", true);
      add([[-.038, -.13], [0, -.15], [.038, -.13]], .7, 1.2);
      both([[-.345, -.12], [-.47, -.14]], .55, 1);
      for (let i = 0; i < 17; i++) { const a = (.14 + .72 * i / 16) * Math.PI; dots.push({ x: .33 * Math.cos(a), y: .62 + .31 * Math.sin(a), r: 2.3, a: .95 }); }
      both([[-.31, .87], [-.19, 1.06], [-.04, 1.36]], .6, 1.1);
      both([[-.57, .95], [-.3, 1.12], [-.2, 1.36]], .4, .9);
    } else if (name === "grandpa") {
      add([[-.47, -.34], [-.45, -.6], [-.27, -.77], [0, -.825], [.27, -.77], [.45, -.6], [.47, -.34]], .85, 1.4);
      for (let i = 0; i < 6; i++) {                           /* white tufts over the ears */
        const d = i * .028;
        both([[-.43 - d * .5, -.45 + d * 1.7], [-.54 - d * .4, -.36 + d * 2], [-.57 - d * .2, -.19 + d * 2], [-.48 - d * .3, -.07 + d * 2]], .65, 1, "hair");
      }
      add(oval(-.19, -.105, .15, .11), .8, 1.7, "skin", true);
      add(oval(.19, -.105, .15, .11), .8, 1.7, "skin", true);
      add([[-.042, -.13], [0, -.155], [.042, -.13]], .8, 1.5);
      both([[-.34, -.115], [-.48, -.13]], .6, 1.2);
      for (let i = 0; i < 5; i++) both([[-.008, .232 + i * .012], [-.085, .24 + i * .016], [-.17, .27 + i * .017], [-.245, .335 + i * .008]], .7 - i * .08, 1.1, "hair");
      both([[-.3, .83], [-.17, 1.04], [-.02, .88]], .85, 1.3);
      add([[-.06, .93], [0, .9], [.06, .93], [.035, 1.01], [-.035, 1.01], [-.06, .93]], .8, 1.2);
      both([[-.035, 1.01], [-.085, 1.24], [-.075, 1.36]], .7, 1.1);
    } else if (name === "mum") {
      for (const side of [-1, 1]) {                           /* long waves of hair */
        const m = p => p.map(([x, y]) => [x * -side + (y < -.55 ? -.06 : 0), y]);
        const rim = m([[.0, -.81], [-.34, -.79], [-.57, -.55], [-.62, -.22], [-.6, .06], [-.73, .34], [-.65, .6], [-.79, .88], [-.62, 1.12]]);
        const inner = m([[-.01, -.6], [-.24, -.53], [-.39, -.36], [-.455, -.12], [-.46, .14], [-.52, .4], [-.4, .66], [-.49, .9], [-.34, 1.08]]);
        for (let i = 0; i <= 6; i++) add(between(inner, rim, i / 6), i === 6 ? .9 : .38 + (i % 2) * .28, i % 3 ? 1 : 1.4, "hair");
        dots.push({ x: .475 * side, y: .14, r: 2.6, a: 1 }, { x: .49 * side, y: .21, r: 3.6, a: 1 });
      }
      add([[-.29, .86], [-.12, 1.07], [0, 1.16], [.12, 1.07], [.29, .86]], .65, 1.1);
      add([[-.15, .83], [-.06, .94], [0, .97], [.06, .94], [.15, .83]], .5, .9);
      dots.push({ x: 0, y: .985, r: 3.4, a: 1 });
    } else {
      const rim = [[-.475, -.13], [-.54, -.42], [-.44, -.69], [-.14, -.87], [.21, -.87], [.47, -.7], [.55, -.42], [.51, -.26], [.475, -.13]];
      const line = [[-.44, -.19], [-.43, -.4], [-.3, -.49], [-.08, -.5], [.14, -.56], [.3, -.52], [.41, -.4], [.43, -.28], [.445, -.19]];
      add(rim, .9, 1.4, "hair");
      add(line, .65, 1.1, "hair");
      for (let i = 0; i < 12; i++) {                          /* swept to one side */
        const x = -.4 + i * .068, y = -.46 - .06 * Math.sin(i / 11 * Math.PI);
        add([[x, y], [x + .05, y - .19], [x + .2, y - .3 + Math.abs(i - 5) * .016]], .35 + (i % 3) * .18, 1, "hair");
      }
      for (let i = 0; i < 190; i++) {                         /* short beard */
        const x = (Math.random() - .5) * .76, low = .585 - x * x * 1.7, top = Math.abs(x) < .19 ? .45 : .2 + (.38 - Math.abs(x)) * .5;
        if (low > top) dots.push({ x, y: top + Math.random() * (low - top), r: .7 + Math.random() * .7, a: .55 });
      }
      both([[-.33, .82], [-.2, 1.03], [-.03, .89]], .85, 1.3);
      both([[-.2, 1.03], [-.3, 1.16], [-.33, 1.36]], .5, 1);
      add([[0, .89], [0, 1.36]], .45, .9);
    }

    /* stardust: along every line, and a soft shading over the face */
    for (const s of strokes) for (let i = 0; i < s.pts.length; i += 4) {
      dots.push({ x: s.pts[i][0] + (Math.random() - .5) * .07, y: s.pts[i][1] + (Math.random() - .5) * .07, r: .4 + Math.random() * .9, a: .25 + Math.random() * .4, hair: s.kind === "hair" });
    }
    for (let i = 0; i < 150; i++) {
      const a = Math.random() * TAU, d = .55 + .45 * Math.sqrt(Math.random());
      dots.push({ x: Math.cos(a) * d * .43, y: -.04 + Math.sin(a) * d * .58, r: .4 + Math.random() * .7, a: .2 });
    }
    const stars = [];
    strokes.filter(s => s.alpha > .7 && s.width >= 1.3).forEach(s => { for (let i = 6; i < s.pts.length; i += 13) stars.push({ x: s.pts[i][0], y: s.pts[i][1], hair: s.kind === "hair", big: stars.length % 7 === 0 }); });
    return { strokes, dots, stars, eyes };
  };

  const faces = ["grandma", "grandpa", "mum", "dad"].map(build);

  /* where each face floats: across, down and how far it leans */
  const WIDE = [[.135, .25, -.24], [.105, .73, .17], [.855, .28, .22], [.895, .75, -.15]];
  const SLIM = [[.14, .13, -.26], [.9, .39, .22], [.09, .64, .2], [.88, .88, -.18]];

  let w = 0, h = 0, sky = [], places = [], sparks = [], comet = null, mouse = null;
  let nextComet = 0, happyAt = -1e5, last = 0, dirty = true, visible = true;

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky = Array.from({ length: Math.round(w * h / 9000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .5 + Math.random() * 1.1, p: Math.random() * TAU, v: .4 + Math.random()
    }));
    const wide = w >= 900;
    const r = wide ? Math.min(148, w * .116) : Math.min(120, w * .24);
    places = (wide ? WIDE : SLIM).map(([x, y, tilt], i) => ({ x: x * w, y: y * h, r, tilt, fade: wide ? 1 : .62, born: places[i]?.born ?? null }));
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

  const face = (f, place, i, now, still) => {
    const t = now / 1000, age = still ? 1e6 : now - place.born;
    if (age < 0) return;
    const spiral = 1 - out(clamp(age / 2200));                /* 1 = still swirling */
    const reveal = clamp((age - 1300) / 2600);
    const happy = still ? 0 : Math.max(0, 1 - (now - happyAt) / 2200);
    const stir = Math.sin(Math.PI * happy);                   /* stardust breathes out and back */
    const breathe = still ? 1 : 1 + Math.sin(t * .8 + i) * .012;
    const tilt = place.tilt + (still ? 0 : Math.sin(t * .42 + i * 2) * .045);
    const r = place.r * breathe, cos = Math.cos(tilt), sin = Math.sin(tilt);
    const drift = still ? 0 : Math.sin(t * .6 + i * 1.6) * 7;
    const wave = still ? 9 : ((t * .42 + i * .9) % 4.6) - 1.5; /* the passing light, top to bottom */
    const lit = y => Math.max(0, 1 - Math.abs(y - wave) / .28);
    const breeze = (x, y) => still ? x : x + Math.sin(t * 1.5 + y * 4.5 + i) * .026 * Math.max(0, y + .65);
    const map = (x, y) => [place.x + (x * cos - y * sin) * r, place.y + drift + (x * sin + y * cos) * r];

    /* lines, drawn in as the dust arrives */
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const s of f.strokes) {
      const n = Math.floor((s.pts.length - 1) * reveal);
      if (n < 1) continue;
      const shine = lit(s.pts[s.pts.length >> 1][1]);
      ctx.globalAlpha = Math.min(1, s.alpha * .72 + shine * .3) * place.fade;
      ctx.strokeStyle = shine > .5 ? "#F6E3B0" : s.kind === "hair" ? (i < 2 ? "#D9CBB8" : "#C9933F") : s.kind === "lip" ? "#E59A8C" : "#DDAF5C";
      ctx.lineWidth = s.width * (r / 130);
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        let [x, y] = s.pts[k];
        if (s.kind === "hair") x = breeze(x, y);
        if (s.kind === "lip") y -= happy * .06 * Math.min(1, Math.abs(x) / .165);
        ctx[k ? "lineTo" : "moveTo"](...map(x, y));
      }
      ctx.stroke();
    }

    /* eyes: they blink, and look towards the pointer */
    if (reveal > .5) {
      const blink = still ? 0 : Math.max(0, 1 - Math.abs(((t + i * 1.7) % 4.6) - .16) / .16);
      const look = mouse ? [clamp((mouse.x - place.x) / 500 + .5) - .5, clamp((mouse.y - place.y) / 500 + .5) - .5] : [Math.sin(t * .5 + i) * .35, Math.sin(t * .33) * .2];
      ctx.strokeStyle = "#F4DDA6";
      for (const e of f.eyes) {
        const lid = between(e.upper, e.lower, blink);
        ctx.globalAlpha = place.fade; ctx.lineWidth = 1.8 * (r / 130);
        ctx.beginPath(); lid.forEach((p, k) => ctx[k ? "lineTo" : "moveTo"](...map(...p))); ctx.stroke();
        ctx.lineWidth = 1 * (r / 130); ctx.globalAlpha = .65 * place.fade;
        ctx.beginPath(); e.lower.forEach((p, k) => ctx[k ? "lineTo" : "moveTo"](...map(...p))); ctx.stroke();
        if (blink < .5) {
          const [x, y] = map(e.x + look[0] * .06, e.y + look[1] * .025);
          ctx.fillStyle = "#C98F3C"; ctx.beginPath(); ctx.arc(x, y, r * .032, 0, TAU); ctx.fill();
          ctx.fillStyle = "#FFF0C8"; ctx.beginPath(); ctx.arc(x + r * .011, y - r * .011, r * .011, 0, TAU); ctx.fill();
        }
      }
    }

    /* stardust and stars */
    const swirl = (x, y, n) => {
      if (spiral > 0) {
        const a = spiral * (3.5 + n % 5 * .4), far = 1 + spiral * (2 + n % 7 * .25), c = Math.cos(a), s = Math.sin(a);
        [x, y] = [(x * c - y * s) * far, (x * s + y * c) * far];
      }
      if (stir) { x += Math.sin(n * 7.3) * stir * .09; y += Math.cos(n * 4.1) * stir * .09; }
      return map(x, y);
    };
    ctx.fillStyle = "#EFD9A4";
    f.dots.forEach((d, n) => {
      const shine = lit(d.y), [x, y] = swirl(d.hair ? breeze(d.x, d.y) : d.x, d.y, n);
      ctx.globalAlpha = Math.min(1, d.a + shine * .6) * place.fade * clamp(age / 600);
      ctx.beginPath(); ctx.arc(x, y, d.r * (1 + shine * .7) * (r / 130), 0, TAU); ctx.fill();
    });
    ctx.fillStyle = "#F9E7B8";
    f.stars.forEach((s, n) => {
      const [x, y] = swirl(s.hair ? breeze(s.x, s.y) : s.x, s.y, n);
      const twinkle = still ? .7 : .35 + .65 * Math.abs(Math.sin(t * 1.3 + n * 2.1));
      sparkle(x, y, (s.big ? 8 : 4) * (r / 130) * (1 + lit(s.y) * .5), twinkle * place.fade * clamp(age / 600));
    });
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

    faces.forEach((f, i) => face(f, places[i], i, now, still));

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
    if (calm()) {                                              /* still faces, no movement */
      if (dirty) { dirty = false; mouse = comet = null; sparks = []; draw(now, true); }
      return;
    }
    dirty = true;
    if (now - last < 32) return;
    last = now;
    if (!nextComet) nextComet = now + 6000;
    places.forEach((p, i) => { if (p.born === null) p.born = now + i * 600; });
    if (now > nextComet) {
      comet = { x: Math.random() * w * .6, y: Math.random() * h * .25, t: now };
      nextComet = now + 6500 + Math.random() * 3000;
    }
    draw(now, false);
  };

  /* a new setting: the faces breathe out stardust and smile */
  let chosen = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    dirty = true;
    const next = centre.querySelector("h2")?.textContent;
    if (next === chosen) return;
    chosen = next;
    happyAt = performance.now();
  }).observe(centre, { childList: true });

  const at = e => { const b = page.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  page.addEventListener("pointermove", e => { if (e.pointerType === "mouse") mouse = at(e); });
  page.addEventListener("pointerleave", () => mouse = null);
  /* tap a face to send it swirling and let it form again */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const { x, y } = at(e), now = performance.now();
    const hit = places.find(p => Math.hypot(x - p.x, y - p.y) < p.r);
    if (hit) hit.born = now;
    for (let i = 0; i < 12; i++) sparks.push({ x, y, t: now, a: i * TAU / 12, far: 36 + (i % 3) * 22 });
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
