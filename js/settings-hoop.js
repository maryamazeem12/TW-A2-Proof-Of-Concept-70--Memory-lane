/* =========================================================
   Memory Lane — SETTINGS page: the embroidery hoop.
   A needle stitches a new face in gold thread, little flowers
   bloom beneath it, then the stitches are unpicked and
   somebody new begins. Uses css/settings-sketch.css
   (and css/settings-stars.css). To go back, load
   js/settings-gold.js instead.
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
  const TAU = Math.PI * 2, N = 44, TURN = 9500, FLIGHT = 3200;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = k => k * k * k * (k * (k * 6 - 15) + 10);       /* very soft start and stop */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const maybe = p => Math.random() < p;

  /* shades of gold, nothing else */
  const LIGHT = "#F8E3AA", GOLD = "#E5BC6A", DEEP = "#C99A48", DIM = "#A98142";

  /* ---------- drawing tools ---------- */
  const curve = (pts, steps = 10) => {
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
  /* the same number of evenly spaced points on every line, so any line can become any other */
  const even = pts => {
    const d = [0];
    for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    let j = 1;
    return Array.from({ length: N }, (_, n) => {
      const at = d[d.length - 1] * n / (N - 1);
      while (j < pts.length - 1 && d[j] < at) j++;
      const f = d[j] > d[j - 1] ? clamp((at - d[j - 1]) / (d[j] - d[j - 1])) : 0;
      return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f];
    });
  };
  const flip = pts => pts.map(([x, y]) => [-x, y]);
  const oval = (cx, cy, rx, ry = rx, squareness = 1) => Array.from({ length: 41 }, (_, i) => {
    const a = i / 40 * TAU - TAU / 4, c = Math.cos(a), s = Math.sin(a);
    return [cx + rx * Math.sign(c) * Math.pow(Math.abs(c), squareness), cy + ry * Math.sign(s) * Math.pow(Math.abs(s), squareness)];
  });
  const between = (a, b, k) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]);

  /* hair: the inner and outer edge of the right-hand side */
  const HAIR = {
    long:  [[[0, -.6], [.24, -.54], [.39, -.37], [.455, -.12], [.46, .14], [.52, .4], [.42, .66], [.48, .9], [.36, 1.1]], [[0, -.84], [.36, -.81], [.59, -.56], [.65, -.22], [.63, .06], [.75, .34], [.67, .6], [.8, .88], [.64, 1.14]]],
    sleek: [[[0, -.6], [.24, -.55], [.4, -.36], [.455, -.1], [.46, .2], [.47, .5], [.48, .78], [.46, 1.02]], [[0, -.83], [.34, -.79], [.55, -.55], [.6, -.2], [.6, .2], [.62, .52], [.66, .8], [.68, 1.06]]],
    bob:   [[[0, -.58], [.26, -.52], [.4, -.36], [.45, -.12], [.45, .1], [.43, .26], [.37, .34]], [[0, -.85], [.37, -.81], [.61, -.55], [.68, -.2], [.68, .15], [.63, .38], [.46, .46]]],
    short: [[[0, -.56], [.2, -.54], [.36, -.46], [.43, -.32], [.445, -.22], [.455, -.16], [.46, -.1]], [[0, -.85], [.29, -.83], [.49, -.67], [.56, -.46], [.55, -.28], [.51, -.18], [.475, -.09]]],
    back:  [[[0, -.57], [.2, -.53], [.35, -.44], [.43, -.3], [.45, -.14]], [[0, -.82], [.31, -.78], [.5, -.6], [.56, -.32], [.47, -.02]]],
    sides: [[[.42, -.43], [.46, -.32], [.465, -.2], [.455, -.08]], [[.47, -.52], [.58, -.36], [.6, -.17], [.49, -.02]]]
  };

  /* ---------- inventing a person ---------- */
  const KINDS = ["grandma", "grandpa", "woman", "man", "girl", "boy"];
  let bag = [], lastKind = "";
  const nextKind = () => {
    if (!bag.length) bag = [...KINDS].sort(() => Math.random() - .5);
    if (bag[bag.length - 1] === lastKind) bag.unshift(bag.pop());
    return lastKind = bag.pop();
  };

  const invent = () => {
    const kind = nextKind();
    const elder = kind.startsWith("grand"), child = kind === "girl" || kind === "boy";
    const female = kind === "grandma" || kind === "woman" || kind === "girl";

    const style = kind === "grandma" ? pick(["back", "bob", "back"]) : kind === "grandpa" ? pick(["sides", "sides", "short", "back"])
      : kind === "woman" ? pick(["long", "sleek", "bob", "back"]) : kind === "girl" ? pick(["bob", "long", "sleek"]) : pick(["short", "short", "back"]);
    const curly = maybe(kind === "grandma" ? .55 : .25);
    const hairColour = elder ? LIGHT : pick([GOLD, DEEP]);

    const wide = rnd(.93, 1.07) * (child ? 1.05 : 1);                 /* face shape */
    const chin = rnd(.55, .63) - (child ? .07 : 0);
    const jaw = female || child ? rnd(.33, .41) : rnd(.42, .47);
    const smile = rnd(.004, .038);
    const eyeSize = child ? rnd(1.18, 1.3) : rnd(.9, 1.14), gap = rnd(.175, .205), slant = rnd(-.015, .02);
    const eyeY = child ? -.07 : -.113;
    const arch = rnd(.015, .065), browY = rnd(-.02, .015);
    const noseW = rnd(.07, .105) * (child ? .8 : 1), noseY = child ? .14 : rnd(.17, .21);
    const mouthY = child ? .3 : rnd(.325, .35), mouthW = rnd(.13, .18) * (child ? .85 : 1), full = rnd(.75, 1.3);
    const part = rnd(-.13, .13);
    const glasses = maybe(elder ? .75 : .28) ? pick([1, .55, .8]) : 0;
    const moustache = !female && !child && maybe(elder ? .65 : .3);
    const beard = !female && !child && maybe(.35);
    const earrings = female && maybe(child ? .25 : .75) ? pick([.025, .045, .065]) : 0;

    const strokes = [];
    const add = (pts, colour, width = 1, alpha = .92, hair = false) => strokes.push({ pts: even(pts), colour, width, alpha, hair });
    const line = (pts, ...rest) => add(curve(pts), ...rest);
    const none = (x, y) => add([[x, y], [x, y]], DIM, 1, 0);        /* a part this person does not have */
    const stretch = pts => pts.map(([x, y]) => [x * wide, y]);

    /* face, ears, neck, shoulders */
    const half = [[.465 * wide, -.34], [.465 * wide, -.02], [(jaw + .02) * wide, .25], [jaw * .66 * wide, chin - .13], [.12 * wide, chin - .012]];
    line([...flip(half), [0, chin], ...[...half].reverse()], GOLD, 1.25);
    const ears = stretch([[.465, -.12], [.55, -.15], [.575, -.03], [.53, .1], [.46, .13]]);
    const showEars = !(female && (style === "long" || style === "sleek" || style === "bob"));
    for (const e of [ears, flip(ears)]) line(e, GOLD, 1, showEars ? .9 : 0);
    const neck = female || child ? [[.18, chin - .05], [.17, .72], [.29, .86]] : [[.25, chin - .07], [.26, .7], [.35, .84]];
    line(neck, GOLD); line(flip(neck), GOLD);
    const body = child ? [[.29, .86], [.5, .96], [.68, 1.12], [.74, 1.36]] : female ? [[.29, .86], [.58, .95], [.84, 1.12], [.94, 1.36]] : [[.35, .84], [.7, .95], [.95, 1.13], [1.05, 1.36]];
    line(body, GOLD); line(flip(body), GOLD);

    /* brows, lids, nose, mouth */
    for (const side of [1, -1]) {
      const m = p => p.map(([x, y]) => [x * side, y]);
      line(m([[.085, -.232 + browY], [.22, -.232 - arch + browY], [.34, -.212 + browY]]), hairColour, female ? 1.1 : 1.7);
      line(m([[.1, eyeY - .055 * eyeSize], [gap, eyeY - .092 * eyeSize], [gap + .1, eyeY - .05 * eyeSize]]), DIM, .7, child ? 0 : .75);
    }
    line([[-.035, -.13], [-.045, noseY - .15], [-noseW * .9, noseY - .05], [-noseW, noseY - .012], [-noseW * .55, noseY + .012], [0, noseY + .025], [noseW * .55, noseY + .012], [noseW, noseY - .012], [noseW * .9, noseY - .05]], GOLD, 1);
    line([[-mouthW, mouthY - smile], [-mouthW * .45, mouthY - .04 * full], [-.02, mouthY - .026 * full], [0, mouthY - .02 * full], [.02, mouthY - .026 * full], [mouthW * .45, mouthY - .04 * full], [mouthW, mouthY - smile]], LIGHT, 1.1);
    line([[-mouthW, mouthY - smile], [-mouthW * .36, mouthY + .016], [0, mouthY + .008], [mouthW * .36, mouthY + .016], [mouthW, mouthY - smile]], LIGHT, 1);
    line([[-mouthW * .76, mouthY + .02], [-mouthW * .4, mouthY + .06 * full], [0, mouthY + .072 * full], [mouthW * .4, mouthY + .06 * full], [mouthW * .76, mouthY + .02]], LIGHT, 1.1);

    /* hair: eleven fine strands on each side */
    for (const side of [1, -1]) {
      const [inner, outer] = HAIR[style];
      const shift = y => y < -.5 && style !== "sides" ? part : 0;
      const m = p => p.map(([x, y]) => [x * side * wide + shift(y), y]);
      const a = m(inner), b = m(outer);
      for (let i = 0; i < 11; i++) {
        let strand = curve(between(a, b, i / 10));
        if (curly) strand = strand.map(([x, y], n) => [x + Math.sin(n * .75 + i * 1.7) * .022, y + Math.cos(n * .75 + i * 1.7) * .022]);
        add(strand, hairColour, i === 10 ? 1.2 : .75, i === 10 ? .95 : .34 + (i % 3) * .2, true);
      }
    }

    /* the crown: a bare head, a bun or a tuft */
    if (style === "sides") line(stretch([[-.465, -.34], [-.45, -.6], [-.27, -.77], [0, -.83], [.27, -.77], [.45, -.6], [.465, -.34]]), GOLD, 1.25);
    else if (style === "back" && female) add(oval(part, -.95, .22, .165), hairColour, 1.1, .95, true);
    else none(part, -.8);
    if (style === "back" && female) line([[part - .14, -.93], [part - .06, -1.06], [part + .11, -1.03], [part + .12, -.91], [part, -.87]], hairColour, .8, .6, true);
    else if (kind === "boy" || (kind === "man" && maybe(.4))) line([[part - .08, -.8], [part + .02, -.99], [part + .22, -1.01], [part + .14, -.9], [part + .3, -.89]], hairColour, 1.1, .95, true);
    else none(part, -.85);

    /* fringe swept across the forehead */
    const fringe = style !== "sides" && maybe(child ? .85 : .5);
    for (let i = 0; i < 4; i++) {
      const d = i * .035;
      if (fringe) line([[-.44 * wide, -.22 + d], [-.22, -.36 + d], [.06, -.43 + d * .7], [part, -.6 + d * .2]], hairColour, .75, .9 - i * .16, true);
      else none(part, -.55);
    }

    /* glasses */
    for (const side of [-1, 1]) glasses ? add(oval(side * (gap + .006), eyeY + .006, .155, .12, glasses), LIGHT, 1) : none(side * gap, eyeY);
    glasses ? line([[-.04, eyeY - .018], [0, eyeY - .045], [.04, eyeY - .018]], LIGHT, 1) : none(0, eyeY);

    /* moustache and beard */
    for (const side of [1, -1]) moustache
      ? line([[side * .006, noseY + .045], [side * .085, noseY + .04], [side * .17, noseY + .07], [side * .25, noseY + .14]], hairColour, 1.8, .9)
      : none(0, mouthY - .08);
    for (const drop of [0, .09]) beard
      ? line(stretch([[-.43, .14], [-.35, .38 + drop], [-.19, .55 + drop], [0, .63 + drop], [.19, .55 + drop], [.35, .38 + drop], [.43, .14]]), hairColour, 1, .85 - drop * 3)
      : none(0, chin);

    /* wrinkles, earrings, clothes */
    for (const side of [1, -1]) elder ? line([[side * .12, noseY], [side * .215, mouthY - .06], [side * .22, mouthY + .06]], DIM, .8, .8) : none(side * .16, mouthY);
    for (const side of [1, -1]) elder ? line([[side * .34 * wide, eyeY], [side * .39 * wide, eyeY - .025], [side * .36 * wide, eyeY + .012], [side * .4 * wide, eyeY + .045]], DIM, .7, .8) : none(side * .35, eyeY);
    elder ? line([[-.22, -.39], [-.08, -.42], [.08, -.405], [.22, -.39]], DIM, .7, .7) : none(0, -.4);
    for (const side of [1, -1]) earrings ? add(oval(side * .485 * wide, .15 + earrings, earrings), LIGHT, 1) : none(side * .47, .14);
    if (female && !child && maybe(.6)) {
      line([[-.29, .86], [-.15, 1.04], [0, 1.12], [.15, 1.04], [.29, .86]], LIGHT, .8, .85);
      add(oval(0, 1.16, .04), LIGHT, 1.1);
    } else if (female) {
      line([[-.3, .87], [-.14, 1.06], [0, .92], [.14, 1.06], [.3, .87]], LIGHT, 1.1);
      line([[-.56, .95], [-.3, 1.12], [-.2, 1.36]], DIM, .8, .8);
    } else {
      line([[-.33, .83], [-.19, 1.05], [0, .9], [.19, 1.05], [.33, .83]], LIGHT, 1.1);
      maybe(.5) ? line([[0, .9], [.075, .99], [0, 1.03], [-.075, .99], [0, .9]], LIGHT, 1) : line([[0, .9], [0, 1.36]], DIM, .8, .8);
    }

    const eyes = [-1, 1].map(side => {
      const m = p => p.map(([x, y]) => [x * side, y]);
      const w = .1 * eyeSize, tall = .05 * eyeSize;
      return {
        side, x: gap * side, y: eyeY,
        upper: even(curve(m([[gap - w, eyeY + .006], [gap - w * .4, eyeY - tall * .85], [gap + w * .35, eyeY - tall * .9], [gap + w, eyeY - slant]]))),
        lower: even(curve(m([[gap - w, eyeY + .006], [gap - w * .3, eyeY + tall * .68], [gap + w * .4, eyeY + tall * .65], [gap + w, eyeY - slant]])))
      };
    });
    return { strokes, eyes, size: eyeSize, lashes: female ? 1 : .35, tilt: rnd(-.07, .07) };
  };

  /* ---------- little stitched flowers under each portrait ---------- */
  const sprig = () => {
    const out = [];
    const add = (pts, colour, width) => out.push({ pts: even(curve(pts)), colour, width, alpha: .95, flower: true });
    for (const side of [-1, 1]) {
      add([[side * .12, 1.27], [side * .46, 1.24], [side * .76, 1.02], [side * .9, .74]], DEEP, .9);
      for (const [x, y, dx, dy] of [[.4, 1.245, .03, -.14], [.66, 1.12, .15, .04], [.84, .9, -.11, -.08]]) {
        add([[side * x, y], [side * (x + dx * .3 - dy * .45), y + dy * .3 + dx * .45], [side * (x + dx), y + dy], [side * (x + dx * .7 + dy * .45), y + dy * .7 - dx * .45], [side * x, y]], GOLD, .8);
      }
    }
    for (const [cx, cy, s] of [[0, 1.24, .105], [-.9, .72, .075], [.9, .72, .075]]) {
      for (let p = 0; p < 6; p++) {
        const a = p * TAU / 6 - TAU / 4, at = (d, turn) => [cx + Math.cos(a + turn) * s * d, cy + Math.sin(a + turn) * s * d];
        add([[cx, cy], at(.8, -.45), at(1.15, 0), at(.8, .45), [cx, cy]], LIGHT, .8);
      }
      add(oval(cx, cy, s * .2), GOLD, 1.4);
    }
    return out;
  };

  /* ---------- the hoop ---------- */
  let w = 0, h = 0, spot = { x: 0, y: 0, R: 100 }, sky = [], mouse = null, dirty = true, visible = true;
  const backdrop = document.createElement("canvas"), hoop = document.createElement("canvas");

  const threads = () => [...invent.last.strokes.filter(s => s.alpha > .05), ...sprig()];
  const fresh = () => { const person = invent(); invent.last = person; return { person, list: threads() }; };
  let work = fresh(), since = 0, leaveAt = 0, leaveTime = 1900;
  const needle = { x: 0, y: 0, a: 0 };
  const SEW = 6200, HOLD = 5200;

  /* linen and frame are painted once, then only copied */
  const paintHoop = dpr => {
    const R = spot.R, size = Math.ceil((R + 34) * 2), c = size / 2;
    hoop.width = hoop.height = size * dpr;
    const g = hoop.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ring = (r, fill, stroke, width) => {
      g.beginPath(); g.arc(c, c, r, 0, TAU);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
    };
    g.shadowColor = "rgba(0, 0, 0, .55)"; g.shadowBlur = 26; g.shadowOffsetY = 12;
    ring(R, "#2E1230");
    g.shadowColor = "transparent";

    g.save(); g.beginPath(); g.arc(c, c, R - 4, 0, TAU); g.clip();       /* the weave of the linen */
    g.lineWidth = 1;
    for (let i = -R; i < R; i += 3.4) {
      g.strokeStyle = `rgba(248, 227, 170, ${.035 + Math.random() * .03})`;
      g.beginPath(); g.moveTo(c + i, c - R); g.lineTo(c + i, c + R); g.stroke();
      g.strokeStyle = `rgba(10, 2, 14, ${.12 + Math.random() * .1})`;
      g.beginPath(); g.moveTo(c - R, c + i); g.lineTo(c + R, c + i); g.stroke();
    }
    const shade = g.createRadialGradient(c, c - R * .2, R * .2, c, c, R);
    shade.addColorStop(0, "rgba(0, 0, 0, 0)"); shade.addColorStop(1, "rgba(8, 0, 12, .55)");
    g.fillStyle = shade; g.fillRect(0, 0, size, size);
    g.restore();

    const brass = g.createLinearGradient(c - R, c - R, c + R, c + R);
    brass.addColorStop(0, "#F3D690"); brass.addColorStop(.35, "#A9782F"); brass.addColorStop(.65, "#E9C373"); brass.addColorStop(1, "#8C6226");
    ring(R + 3, null, brass, 11);
    ring(R - 4.5, null, "rgba(40, 12, 6, .55)", 2);
    ring(R + 3, null, "rgba(255, 240, 200, .35)", 1);
    ring(R + 12, null, "rgba(229, 188, 106, .4)", 1);

    g.fillStyle = brass;                                                   /* the screw at the top */
    g.fillRect(c - 17, c - R - 19, 11, 15); g.fillRect(c + 6, c - R - 19, 11, 15);
    g.fillRect(c - 25, c - R - 15, 50, 6);
    g.beginPath(); g.arc(c + 28, c - R - 12, 6.5, 0, TAU); g.fill();
  };

  const size = () => {
    page.classList.toggle("sg-below", page.clientWidth < 900);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = page.clientWidth; h = page.clientHeight;
    canvas.width = backdrop.width = w * dpr; canvas.height = backdrop.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const b = backdrop.getContext("2d");
    const back = b.createLinearGradient(0, 0, 0, backdrop.height);
    back.addColorStop(0, "#160A1F"); back.addColorStop(.6, "#2A0F27"); back.addColorStop(1, "#3A0A14");
    b.fillStyle = back; b.fillRect(0, 0, backdrop.width, backdrop.height);
    sky = Array.from({ length: Math.round(w * h / 13000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .4 + Math.random() * .9, p: Math.random() * TAU, v: .3 + Math.random() * .7
    }));

    if (w >= 900) {                                            /* top left, clear of the picture window */
      const R = Math.min(145, w * .114);
      spot = { x: R + 16, y: R + 100, R };
    } else {
      const R = Math.min(148, w * .39);
      spot = { x: w / 2, y: h - R - 40, R };
    }
    paintHoop(dpr);
    needle.x = spot.x + spot.R * .7; needle.y = spot.y + spot.R * .7;
    dirty = true;
  };

  const path = pts => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.stroke(); };
  const part = (pts, k) => {
    if (k >= 1) return pts;
    const at = k * (N - 1), n = Math.floor(at), f = at - n, a = pts[n], b = pts[n + 1];
    return [...pts.slice(0, n + 1), [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]];
  };

  const draw = (now, still) => {
    const t = still ? 0 : now / 1000;
    const age = still ? SEW + 1500 : now - since;
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    ctx.drawImage(backdrop, 0, 0, w, h);
    ctx.fillStyle = GOLD;
    for (const s of sky) {
      ctx.globalAlpha = still ? .35 : .15 + .4 * (.5 + .5 * Math.sin(s.p + t * s.v));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }

    /* how much is stitched: it grows while sewing, shrinks while unpicking */
    const leaving = still ? 0 : clamp((now - leaveAt) / leaveTime);
    const sewn = clamp((age - 500) / SEW) * (1 - smooth(leaving));

    const { x, y, R } = spot;
    const swing = still ? 0 : Math.sin(t * .7) * .022;          /* it hangs and sways a little */
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(x, y - R);
    ctx.rotate(swing);
    ctx.translate(-x, R - y);
    const half = hoop.width / (Math.min(devicePixelRatio || 1, 2) * 2);
    ctx.drawImage(hoop, x - half, y - half, half * 2, half * 2);

    const r = R / 1.34, unit = r / 110, cy = y - r * .1;
    const tilt = work.person.tilt * .5, cos = Math.cos(tilt), sin = Math.sin(tilt);
    const map = ([px, py]) => [x + (px * cos - py * sin) * r, cy + (px * sin + py * cos) * r];
    ctx.beginPath(); ctx.arc(x, y, R - 5, 0, TAU); ctx.clip();
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    /* stitches, one after another */
    const count = work.list.length;
    let tip = null;
    const done = [];
    work.list.forEach((s, i) => {
      const k = clamp((sewn * (count + 2) - i) / 3);
      if (k <= 0) return;
      const pts = part(s.pts.map(map), k);
      if (k < 1) tip = pts[pts.length - 1];
      else done.push({ s, pts });
      const thick = Math.max(1.1, s.width * 1.75 * unit);
      ctx.setLineDash([7 * unit, thick + 1.4 * unit]);
      ctx.globalAlpha = .5; ctx.strokeStyle = "#0C0210"; ctx.lineWidth = thick;    /* shadow under the thread */
      path(pts.map(([a, b]) => [a + 1.4 * unit, b + 1.8 * unit]));
      ctx.globalAlpha = Math.max(.55, s.alpha); ctx.strokeStyle = s.colour;
      path(pts);
    });

    /* a sheen travels over the finished thread */
    if (!still) {
      const at = y - R + (((t * .24) % 2.1) - .3) * R * 2;
      const light = ctx.createLinearGradient(x - R * .3, at - R * .45, x + R * .3, at + R * .45);
      light.addColorStop(0, "rgba(255, 246, 214, 0)");
      light.addColorStop(.5, "rgba(255, 246, 214, .95)");
      light.addColorStop(1, "rgba(255, 246, 214, 0)");
      ctx.strokeStyle = light;
      for (const { s, pts } of done) {
        const thick = Math.max(1.1, s.width * 1.75 * unit);
        ctx.setLineDash([7 * unit, thick + 1.4 * unit]);
        ctx.globalAlpha = .9; ctx.lineWidth = thick;
        path(pts);
      }
    }
    ctx.setLineDash([]);

    /* eyes: knots of thread that open once stitched, then blink */
    const show = smooth(clamp((sewn - .55) / .15));
    if (show > 0) {
      const person = work.person;
      const blink = still ? 0 : Math.pow(Math.max(0, 1 - Math.abs((t % 4.1) - .24) / .24), 1.6);
      const gaze = mouse && !still ? [clamp((mouse.x - x) / 500 + .5) - .5, clamp((mouse.y - y) / 500 + .5) - .5] : [still ? 0 : Math.sin(t * .4) * .2, 0];
      for (const e of person.eyes) {
        const lid = between(e.upper, e.lower, Math.max(blink, 1 - show)).map(map), low = e.lower.map(map);
        ctx.globalAlpha = show; ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.6 * unit; path(lid);
        ctx.globalAlpha = show * .75; ctx.lineWidth = 1.3 * unit; path(low);
        ctx.lineWidth = 1.2 * unit; ctx.globalAlpha = show * person.lashes;
        for (let k = 0; k < 4; k++) {
          const p = lid[N - 3 - k * 5];
          path([p, [p[0] + e.side * (r * .034 - k * unit), p[1] - r * (.03 - blink * .05)]]);
        }
        if (blink < .6 && show > .7) {
          const [a, b] = map([e.x + gaze[0] * .06, e.y + gaze[1] * .025]), ir = r * .036 * person.size;
          ctx.globalAlpha = show;
          ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(a, b, ir, 0, TAU); ctx.fill();
          ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.arc(a + ir * .32, b - ir * .32, ir * .3, 0, TAU); ctx.fill();
        }
      }
    }
    ctx.restore();

    if (still) return;
    /* the needle glides after the newest stitch, or rests at the edge */
    const rest = [x + R * .78, y + R * .74];
    const goal = tip || rest;
    needle.x += (goal[0] - needle.x) * .22;
    needle.y += (goal[1] - needle.y) * .22;
    needle.a += ((tip ? 1 : 0) - needle.a) * .1;
    const bob = Math.sin(t * 13) * 7 * needle.a;
    const nx = needle.x + 3, ny = needle.y - 3 - bob;
    const ex = nx + 34, ey = ny - 42;                            /* the eye of the needle */

    ctx.globalAlpha = .85; ctx.strokeStyle = DEEP; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(ex - 3, ey + 4);
    ctx.bezierCurveTo(ex + 50, ey - 20 + Math.sin(t * 2) * 14, x + R + 34, y + R * .1, x + R * .72, y + R * .72);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#FFF1CC"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(nx + 9, ny - 11); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 10, ny - 12); ctx.stroke();
    ctx.strokeStyle = "#3A1630"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(ex - 6, ey + 7); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
  };

  const begin = now => { work = fresh(); since = now; leaveTime = 1900; leaveAt = now + SEW + 500 + HOLD; };
  /* unpick quickly, then start somebody new */
  const hurry = now => {
    if (now >= leaveAt) return;
    leaveTime = 800; leaveAt = now;
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                              /* one finished piece, no movement */
      if (dirty) { dirty = false; mouse = null; draw(now, true); }
      return;
    }
    dirty = true;
    if (!since) { since = now; leaveAt = now + SEW + 500 + HOLD; }
    if (now >= leaveAt + leaveTime) begin(now);
    draw(now, false);
  };

  /* a new setting brings somebody new */
  let chosen = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    dirty = true;
    const title = centre.querySelector("h2")?.textContent;
    if (title === chosen) return;
    chosen = title;
    if (!calm()) hurry(performance.now());
  }).observe(centre, { childList: true });

  const at = e => { const b = page.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  page.addEventListener("pointermove", e => { if (e.pointerType === "mouse") mouse = at(e); });
  page.addEventListener("pointerleave", () => mouse = null);
  /* tap the hoop to meet someone new */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const { x, y } = at(e);
    if (Math.hypot(x - spot.x, y - spot.y) < spot.R) hurry(performance.now());
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
