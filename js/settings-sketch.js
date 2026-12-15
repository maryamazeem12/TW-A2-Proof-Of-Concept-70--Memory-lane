/* =========================================================
   Memory Lane — SETTINGS page: fine line portraits drawn by
   shooting stars. One lifelike face at a time (Grandma,
   Grandpa, Mum, Dad): streaks fly in and trace it, it comes
   alive, then its lines shoot away and the next arrives.
   Goes with css/settings-sketch.css (and settings-stars.css).
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), centre = document.getElementById("centre");
  if (!page || !centre) return;

  const canvas = document.createElement("canvas");
  canvas.className = "sg-sky";
  canvas.setAttribute("aria-hidden", "true");
  page.prepend(canvas);
  page.classList.add("has-stars", "has-sketch");
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2, TURN = 12000, LEAVE = 10400;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

  /* ---------- drawing tools ---------- */
  const curve = (pts, steps = 8) => {                          /* smooth line through points */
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
  const between = (a, b, k) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]);

  const SKIN = "#E9C68C", SOFT = "#C99A68", LIP = "#E3928A", SILVER = "#DCD6DC", AUBURN = "#D79A62", BROWN = "#C8955C";

  /* ---------- the four faces (x -1..1, y down) ---------- */
  const build = name => {
    const lines = [];
    const man = name === "grandpa" || name === "dad", old = name === "grandpa" || name === "grandma";
    const hair = old ? SILVER : name === "mum" ? AUBURN : BROWN;
    const add = (pts, colour = SKIN, width = 1, alpha = .9, raw = false) => lines.push({ pts: raw ? pts : curve(pts), colour, width, alpha, hair: colour === hair });
    const both = (pts, colour, width, alpha, raw) => { add(pts, colour, width, alpha, raw); add(flip(pts), colour, width, alpha, raw); };

    /* face, ears, neck, shoulders */
    add(man
      ? [[-.47, -.34], [-.48, -.02], [-.44, .27], [-.3, .48], [-.13, .59], [0, .605], [.13, .59], [.3, .48], [.44, .27], [.48, -.02], [.47, -.34]]
      : [[-.45, -.34], [-.45, -.04], [-.39, .23], [-.24, .45], [-.09, .57], [0, .585], [.09, .57], [.24, .45], [.39, .23], [.45, -.04], [.45, -.34]], SKIN, 1.25);
    if (name !== "mum") {
      both([[-.47, -.12], [-.555, -.15], [-.575, -.03], [-.53, .1], [-.465, .13]]);
      both([[-.5, -.08], [-.53, -.04], [-.5, .04], [-.515, .07]], SOFT, .7, .7);
    }
    both(man ? [[-.25, .52], [-.26, .7], [-.34, .84]] : [[-.19, .53], [-.18, .72], [-.29, .86]]);
    both(man ? [[-.34, .84], [-.68, .95], [-.93, 1.13], [-1.03, 1.36]] : [[-.29, .86], [-.57, .95], [-.82, 1.12], [-.92, 1.36]]);

    /* brows, lids and lashes */
    const eyes = [-1, 1].map(side => {
      const m = p => p.map(([x, y]) => [x * -side, y]);
      add(m([[-.335, -.215], [-.24, -.262], [-.085, -.232]]), hair, man ? 1.5 : 1);
      add(m([[-.325, -.21], [-.23, -.246], [-.1, -.226]]), hair, .7, .7);
      add(m([[-.29, -.17], [-.19, -.205], [-.1, -.168]]), SOFT, .7, .65);
      add(m([[-.3, -.06], [-.2, -.042], [-.11, -.062]]), SOFT, .6, .4);
      return { x: .19 * side, y: -.113, side,
        upper: curve(m([[-.292, -.108], [-.23, -.155], [-.16, -.158], [-.09, -.11]])),
        lower: curve(m([[-.292, -.108], [-.22, -.078], [-.15, -.076], [-.09, -.11]])) };
    });

    /* nose and mouth */
    add([[-.042, -.15], [-.05, .02], [-.082, .13], [-.095, .175], [-.055, .2], [0, .215], [.055, .2], [.095, .175], [.082, .13]]);
    both([[-.06, .17], [-.045, .162], [-.028, .178]], SOFT, .8, .8);
    both([[-.018, .235], [-.028, .28]], SOFT, .6, .45);
    add([[-.165, .332], [-.075, .292], [-.022, .306], [0, .312], [.022, .306], [.075, .292], [.165, .332]], LIP, 1);
    add([[-.165, .332], [-.06, .348], [0, .34], [.06, .348], [.165, .332]], LIP, .9);
    add([[-.125, .352], [-.065, .402], [0, .414], [.065, .402], [.125, .352]], LIP, 1);
    add([[-.05, .455], [0, .462], [.05, .455]], SOFT, .6, .5);

    if (old) {                                                /* gentle lines of a long life */
      both([[-.12, .175], [-.215, .27], [-.22, .39]], SOFT, .7, .6);
      both([[-.33, -.11], [-.385, -.14]], SOFT, .6, .6);
      both([[-.33, -.085], [-.39, -.062]], SOFT, .6, .6);
      add([[-.23, -.37], [-.08, -.398], [.08, -.386], [.23, -.368]], SOFT, .6, .5);
      add([[-.17, -.445], [0, -.466], [.17, -.445]], SOFT, .6, .4);
    }

    if (name === "grandma") {
      const rim = [[-.46, -.02], [-.565, -.3], [-.5, -.6], [-.29, -.77], [0, -.815], [.29, -.77], [.5, -.6], [.565, -.3], [.46, -.02]];
      const line = [[-.435, -.14], [-.42, -.36], [-.3, -.5], [-.08, -.565], [.12, -.53], [.29, -.47], [.41, -.36], [.45, -.24], [.435, -.14]];
      for (let i = 0; i <= 7; i++) add(between(line, rim, i / 7), hair, i === 7 ? 1.2 : .8, i === 7 ? .95 : .4 + (i % 3) * .18);
      add(oval(0, -.945, .215, .165), hair, 1.1, .9, true);
      for (let i = 0; i < 4; i++) add([[-.17 + i * .03, -.9 - i * .015], [-.07, -1.07 + i * .025], [.11 - i * .02, -1.03 + i * .025], [.13 - i * .03, -.91], [0, -.86 - i * .02]], hair, .7, .55);
      both(oval(-.19, -.11, .158, .122), "#F4DDA6", .9, .85, true);
      add([[-.033, -.13], [0, -.152], [.033, -.13]], "#F4DDA6", .9);
      both([[-.348, -.12], [-.47, -.14]], "#F4DDA6", .8, .7);
      for (let i = 0; i < 13; i++) { const a = (.17 + .66 * i / 12) * Math.PI; add(oval(.33 * Math.cos(a), .62 + .31 * Math.sin(a), .024), "#F7EBD2", .8, .9, true); }
      both([[-.31, .87], [-.19, 1.06], [-.04, 1.36]], SKIN, .9, .7);
      both([[-.57, .95], [-.3, 1.12], [-.2, 1.36]], SOFT, .7, .5);
    } else if (name === "grandpa") {
      add([[-.47, -.34], [-.45, -.6], [-.27, -.77], [0, -.825], [.27, -.77], [.45, -.6], [.47, -.34]], SKIN, 1.2);
      for (let i = 0; i < 9; i++) {                           /* white hair over the ears */
        const d = i * .019;
        both([[-.42 - d * .5, -.47 + d * 1.7], [-.54 - d * .35, -.38 + d * 2], [-.58 - d * .15, -.2 + d * 2], [-.48 - d * .3, -.07 + d * 2]], hair, .7, .4 + (i % 3) * .2);
      }
      both(oval(-.19, -.105, .152, .112), "#F4DDA6", 1.2, .9, true);
      add([[-.038, -.13], [0, -.157], [.038, -.13]], "#F4DDA6", 1.1);
      both([[-.342, -.115], [-.48, -.13]], "#F4DDA6", .9, .7);
      for (let i = 0; i < 8; i++) both([[-.006, .23 + i * .008], [-.085, .235 + i * .012], [-.17 - i * .004, .262 + i * .013], [-.25 + i * .006, .33 + i * .007]], hair, .7, .85 - i * .06);
      both([[-.3, .83], [-.17, 1.04], [-.02, .88]]);
      add([[-.06, .93], [0, .9], [.06, .93], [.035, 1.01], [-.035, 1.01], [-.06, .93]], LIP, 1);
      both([[-.035, 1.01], [-.085, 1.24], [-.075, 1.36]], LIP, .9, .85);
    } else if (name === "mum") {
      for (const side of [-1, 1]) {                           /* long waves of hair */
        const m = p => p.map(([x, y]) => [x * -side + (y < -.55 ? -.06 : 0), y]);
        const rim = m([[0, -.81], [-.34, -.79], [-.57, -.55], [-.62, -.22], [-.6, .06], [-.73, .34], [-.65, .6], [-.79, .88], [-.62, 1.12]]);
        const inner = m([[-.01, -.6], [-.24, -.53], [-.39, -.36], [-.455, -.12], [-.46, .14], [-.52, .4], [-.4, .66], [-.49, .9], [-.34, 1.08]]);
        for (let i = 0; i <= 10; i++) add(between(inner, rim, i / 10), hair, i === 10 ? 1.2 : .7, i === 10 ? .95 : .32 + (i % 3) * .2);
        add(oval(.475 * side, .15, .022), "#F7EBD2", .8, .9, true);
        add(oval(.49 * side, .215, .034), "#F7EBD2", .9, .95, true);
      }
      add([[-.29, .86], [-.12, 1.07], [0, 1.16], [.12, 1.07], [.29, .86]], SKIN, .9, .75);
      add([[-.15, .83], [-.06, .94], [0, .97], [.06, .94], [.15, .83]], "#F4DDA6", .7, .7);
      add(oval(0, .995, .03), "#F7EBD2", .9, .95, true);
    } else {
      const rim = [[-.475, -.13], [-.54, -.42], [-.44, -.69], [-.14, -.87], [.21, -.87], [.47, -.7], [.55, -.42], [.51, -.26], [.475, -.13]];
      const line = [[-.44, -.19], [-.43, -.4], [-.3, -.49], [-.08, -.5], [.14, -.56], [.3, -.52], [.41, -.4], [.43, -.28], [.445, -.19]];
      add(rim, hair, 1.2);
      add(line, hair, .9, .75);
      for (let i = 0; i < 24; i++) {                          /* swept to one side */
        const x = -.41 + i * .033, y = -.455 - .065 * Math.sin(i / 23 * Math.PI);
        add([[x, y], [x + .05, y - .19], [x + .19, y - .3 + Math.abs(i - 10) * .008]], hair, .7, .3 + (i % 4) * .16);
      }
      for (let i = 0; i < 46; i++) {                          /* short beard, stroke by stroke */
        const x = -.36 + i / 45 * .72, low = .57 - x * x * 1.55, high = Math.abs(x) < .18 ? .47 : .24 + (.36 - Math.abs(x)) * .45;
        const y = high + ((i * 7) % 10) / 10 * Math.max(0, low - high);
        add([[x, y], [x * 1.04, y + .04]], hair, .6, .65);
      }
      both([[-.14, .268], [-.07, .248], [-.01, .262]], hair, .7, .7);
      both([[-.33, .82], [-.2, 1.03], [-.03, .89]]);
      both([[-.2, 1.03], [-.3, 1.16], [-.33, 1.36]], SOFT, .7, .6);
      add([[0, .89], [0, 1.36]], SOFT, .7, .55);
    }

    /* when each line's shooting star sets off */
    lines.forEach((l, i) => {
      l.start = 300 + (i / lines.length) * 2100 + (i % 5) * 90;
      l.time = 550 + Math.min(500, l.pts.length * 6);
      const a = i * 2.39996;
      l.from = [Math.cos(a) * 2.3, Math.sin(a) * 2.3 - .2];       /* where the streak flies in from */
      const tip = l.pts[l.pts.length - 1], d = Math.hypot(tip[0], tip[1] + .1) || 1;
      l.away = [tip[0] / d, (tip[1] + .1) / d];                   /* where it shoots off to */
    });
    return { lines, eyes };
  };

  const faces = ["grandma", "grandpa", "mum", "dad"].map(build);

  let w = 0, h = 0, sky = [], spots = [], comets = [], nextComet = 0, mouse = null;
  let index = 0, since = 0, happyAt = -1e5, last = 0, dirty = true, visible = true;

  const size = () => {
    /* narrow screens get room under the buttons for the portrait */
    page.classList.toggle("sg-below", page.clientWidth < 900);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky = Array.from({ length: Math.round(w * h / 10000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .4 + Math.random() * .9, p: Math.random() * TAU, v: .4 + Math.random()
    }));
    if (w >= 900) {                                            /* left of the title, then right */
      const r = Math.min(150, w * .114), x = Math.max(r * 1.05, w * .12);
      spots = [{ x, y: 262, r, tilt: -.12 }, { x: w - x, y: 262, r, tilt: .12 }];
    } else {
      const r = Math.min(125, w * .29);
      spots = [{ x: w / 2, y: h - 185, r, tilt: -.09 }, { x: w / 2, y: h - 185, r, tilt: .09 }];
    }
    dirty = true;
  };

  /* part of a line, between two fractions of it */
  const part = (pts, a, b) => {
    const n = pts.length - 1, at = f => {
      const k = f * n, i = Math.min(n - 1, Math.floor(k)), r = k - i;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
    };
    const list = [at(a)];
    for (let i = Math.floor(a * n) + 1; i < b * n; i++) list.push(pts[i]);
    list.push(at(b));
    return list;
  };
  const stroke = (pts, colour, width, alpha) => {
    ctx.globalAlpha = clamp(alpha); ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.stroke();
  };
  /* a shooting star: a tail that thickens and brightens to a tiny head */
  const streak = (pts, alpha) => {
    const n = pts.length;
    for (let i = 0; i < 4; i++) stroke(pts.slice(Math.floor(n * i / 4), Math.floor(n * (i + 1) / 4) + 1), "#FFF2D2", .5 + i * .55, alpha * (.18 + i * .26));
    const [x, y] = pts[n - 1];
    ctx.fillStyle = "#FFF6E0";
    ctx.globalAlpha = alpha * .22; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
    ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill();
  };

  const face = (now, still) => {
    const f = faces[index], spot = spots[index % 2];
    const age = still ? 6000 : now - since, t = now / 1000;
    const happy = still ? 0 : Math.max(0, 1 - (now - happyAt) / 1800);
    const breathe = still ? 1 : 1 + Math.sin(t * 1.1) * .012 + clamp(age / TURN) * .05;
    const tilt = spot.tilt + (still ? 0 : Math.sin(t * .5) * .035);
    const lean = !still && mouse ? clamp((mouse.x - spot.x) / 700 + .5) - .5 : still ? 0 : Math.sin(t * .37) * .22;
    const r = spot.r * breathe, cos = Math.cos(tilt), sin = Math.sin(tilt), thin = r / 140;
    const map = ([x, y]) => [spot.x + (x * cos - y * sin) * r, spot.y + (x * sin + y * cos) * r];
    /* a slight turn of the head: the middle of the face moves more than the edges */
    const turn = ([x, y]) => [x + lean * .07 * Math.max(0, 1 - x * x * 2.6), y];
    const sway = ([x, y]) => [x + Math.sin(t * 1.4 + y * 4) * .022 * Math.max(0, y + .6), y];
    const place = l => p => map(turn(l.hair && !still ? sway(p) : p));

    ctx.lineCap = "round"; ctx.lineJoin = "round";

    f.lines.forEach((l, i) => {
      const drawn = still ? 1 : ease(clamp((age - l.start) / l.time));
      const go = still ? 0 : clamp((age - LEAVE - (i % 12) * 45) / 800);
      const put = place(l);

      if (!still && age < l.start) {                              /* the star flying in */
        const k = clamp((age - (l.start - 420)) / 420);
        if (k <= 0 || i % 2) return;
        const a = l.from, b = l.pts[0];
        const flight = Array.from({ length: 9 }, (_, n) => {
          const q = clamp(k - .3 + .3 * n / 8);
          return map([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(Math.PI * q) * .35]);
        });
        return streak(flight, .9);
      }

      if (go > 0) {                                               /* shooting away */
        if (go >= 1) return;
        const e = go * go, rest = part(l.pts, Math.min(.98, e * 1.3), 1);
        const moved = rest.map(([x, y], n) => [x + l.away[0] * e * 1.5 * (n / rest.length), y + l.away[1] * e * 1.5 * (n / rest.length)]).map(put);
        return streak(moved, 1 - e);
      }

      if (drawn <= 0) return;
      const pts = part(l.pts, 0, drawn).map(put);
      stroke(pts, l.colour, l.width * 1.15 * thin, l.alpha);
      if (drawn < 1) streak(part(l.pts, Math.max(0, drawn - .3), drawn).map(put), 1);
      else if (!still && l.pts.length > 30) {                     /* stars keep running along the lines */
        const run = ((t * .34 + i * .137) % 2.4);
        if (run < 1.25) streak(part(l.pts, clamp(run - .25), clamp(run)).map(put), Math.sin(Math.PI * clamp(run / 1.25)) * (.75 + happy * .25));
      }
    });

    /* living eyes: they blink and follow you */
    const show = still ? 1 : clamp((age - 2300) / 700) * (1 - clamp((age - LEAVE) / 400));
    if (show > 0) {
      const blink = still ? 0 : Math.max(0, 1 - Math.abs((t % 3.8) - .16) / .16);
      const gaze = mouse && !still ? [clamp((mouse.x - spot.x) / 500 + .5) - .5, clamp((mouse.y - spot.y) / 500 + .5) - .5] : [lean * .7, 0];
      for (const e of f.eyes) {
        const lid = between(e.upper, e.lower, blink);
        const put = p => map(turn(p));
        stroke(lid.map(put), "#F6DDA8", 1.9 * thin, show);
        stroke(e.lower.map(put), SOFT, .9 * thin, show * .8);
        for (let k = 0; k < 4; k++) {                             /* lashes at the outer corner */
          const p = lid[e.side < 0 ? 2 + k * 2 : lid.length - 3 - k * 2];
          stroke([p, [p[0] + e.side * (.035 - k * .006), p[1] - .028 + blink * .05]].map(put), "#F6DDA8", .8 * thin, show * .85);
        }
        if (blink < .5) {
          const c = [e.x + gaze[0] * .07, e.y + gaze[1] * .025];
          const [x, y] = put(c);
          ctx.globalAlpha = show;
          ctx.strokeStyle = "#E2B26A"; ctx.lineWidth = 1.2 * thin; ctx.beginPath(); ctx.arc(x, y, r * .033, 0, TAU); ctx.stroke();
          ctx.fillStyle = "#E2B26A"; ctx.beginPath(); ctx.arc(x, y, r * .014, 0, TAU); ctx.fill();
          ctx.fillStyle = "#FFF6E0"; ctx.beginPath(); ctx.arc(x + r * .013, y - r * .013, r * .009, 0, TAU); ctx.fill();
        }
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
      ctx.globalAlpha = still ? .35 : .12 + .45 * Math.abs(Math.sin(s.p + t * s.v));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }

    ctx.lineCap = "round";
    comets = comets.filter(c => now - c.t < 1200);                /* real shooting stars in the sky */
    for (const c of comets) {
      const k = (now - c.t) / 1200;
      streak(Array.from({ length: 10 }, (_, n) => {
        const q = k - .22 + .22 * n / 9;
        return [c.x + c.way * 440 * q, c.y + 180 * q];
      }), Math.sin(Math.PI * k));
    }

    face(now, still);
    ctx.globalAlpha = 1;
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                                 /* one still portrait, no movement */
      if (dirty) { dirty = false; comets = []; mouse = null; draw(now, true); }
      return;
    }
    dirty = true;
    if (now - last < 30) return;
    last = now;
    if (!since) { since = now; nextComet = now + 1800; }
    if (now - since >= TURN) { index = (index + 1) % faces.length; since = now; }
    if (now > nextComet) {
      comets.push({ x: Math.random() * w, y: Math.random() * h * .45, t: now, way: Math.random() < .5 ? -1 : 1 });
      nextComet = now + 1600 + Math.random() * 2200;
    }
    draw(now, false);
  };

  /* a new setting sends a burst of shooting stars across the sky */
  let chosen = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    dirty = true;
    const next = centre.querySelector("h2")?.textContent;
    if (next === chosen) return;
    chosen = next;
    const now = performance.now();
    happyAt = now;
    for (let i = 0; i < 6; i++) comets.push({ x: Math.random() * w, y: Math.random() * h * .5, t: now + i * 90, way: i % 2 ? -1 : 1 });
  }).observe(centre, { childList: true });

  const at = e => { const b = page.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  page.addEventListener("pointermove", e => { if (e.pointerType === "mouse") mouse = at(e); });
  page.addEventListener("pointerleave", () => mouse = null);
  /* tap the portrait to meet the next one */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const { x, y } = at(e), spot = spots[index % 2];
    if (Math.hypot(x - spot.x, y - spot.y) > spot.r) return;
    index = (index + 1) % faces.length;
    since = performance.now();
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
