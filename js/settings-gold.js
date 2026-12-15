/* =========================================================
   Memory Lane — SETTINGS page: endless gold portraits.
   Every face is invented on the spot, drawn in fine gold
   lines. Its lines then stream across the sky like shooting
   stars and settle as somebody new. Uses
   css/settings-sketch.css (and css/settings-stars.css).
   To go back, load js/settings-sketch.js instead.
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
  const TAU = Math.PI * 2, N = 44, TURN = 10500, FLIGHT = 3000;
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

  /* ---------- where the portraits sit ---------- */
  let w = 0, h = 0, spots = [], sky = [], comets = [], mouse = null;
  let dirty = true, visible = true;
  const backdrop = document.createElement("canvas");

  let person = invent(), side = 0, since = 0;
  let from = null;                  /* where each line was on screen when the change began */
  let shown = [];                   /* where each line is on screen now */

  /* a shooting star that passes through the spot that was clicked */
  const star = (cx, cy, t) => {
    const way = cx > w / 2 ? -1 : 1;                    /* it heads towards the middle of the page */
    const angle = rnd(.42, .68), dx = way * Math.cos(angle), dy = Math.sin(angle), dist = rnd(400, 520);
    return {
      t, dx, dy, dist, x: cx - dx * dist * .475, y: cy - dy * dist * .475, len: rnd(170, 250),
      sparks: Array.from({ length: 16 }, () => ({ at: rnd(.2, .92), off: rnd(-4, 4), fall: rnd(5, 18), r: rnd(.5, 1.3) }))
    };
  };
  const FLY = 1150, LINGER = 800;

  const meteor = (c, now) => {
    const age = now - c.t, k = clamp(age / FLY), after = clamp((age - FLY) / LINGER);
    const run = c.dist * (k * .7 + k * k * .3);                        /* gathers speed as it falls */
    const at = d => [c.x + c.dx * d, c.y + c.dy * d];
    const flare = Math.pow(Math.max(0, Math.sin(Math.PI * k)), .6);
    const [hx, hy] = at(run);
    const ramp = (x1, y1, x2, y2, stops) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      stops.forEach(([p, colour]) => g.addColorStop(p, colour));
      return g;
    };

    /* the faint trail it leaves in the sky */
    if (run > 2) {
      ctx.globalAlpha = .28 * (1 - after); ctx.lineWidth = .8;
      ctx.strokeStyle = ramp(c.x, c.y, hx, hy, [[0, "rgba(229, 188, 106, 0)"], [1, "rgba(229, 188, 106, 1)"]]);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(hx, hy); ctx.stroke();
    }

    /* sparks breaking off behind it */
    ctx.fillStyle = GOLD;
    for (const s of c.sparks) {
      const d = s.at * c.dist;
      if (d > run) continue;
      const old = clamp((run - d) / (c.dist * .35) + after);
      const [x, y] = at(d);
      ctx.globalAlpha = (1 - old) * .8;
      ctx.beginPath(); ctx.arc(x - c.dy * s.off, y + c.dx * s.off + s.fall * old, s.r, 0, TAU); ctx.fill();
    }

    if (k >= 1) return;
    const tail = Math.min(run, c.len * flare);
    if (tail < 2) return;
    const [tx, ty] = at(run - tail), wide = 2.1 * flare + .3, angle = Math.atan2(c.dy, c.dx);
    ctx.globalAlpha = flare;                                            /* a tail that tapers to nothing */
    ctx.fillStyle = ramp(tx, ty, hx, hy, [[0, "rgba(201, 154, 72, 0)"], [.65, "rgba(229, 188, 106, .65)"], [1, "rgba(248, 227, 170, 1)"]]);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.arc(hx, hy, wide, angle - Math.PI / 2, angle + Math.PI / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#FFF1C9";
    ctx.beginPath(); ctx.arc(hx, hy, wide * .8, 0, TAU); ctx.fill();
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
    sky = Array.from({ length: Math.round(w * h / 11000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: .4 + Math.random() * .9, p: Math.random() * TAU, v: .3 + Math.random() * .7
    }));

    if (w >= 900) {                                            /* left of the title, then right */
      const r = Math.min(150, w * .114), x = Math.max(r * 1.05, w * .12);
      spots = [{ x, y: 262, r, tilt: -.11 }, { x: w - x, y: 262, r, tilt: .11 }];
    } else {
      const r = Math.min(125, w * .29);
      spots = [{ x: w / 2, y: h - 185, r, tilt: -.07 }, { x: w / 2, y: h - 185, r, tilt: .07 }];
    }
    dirty = true;
  };

  const path = pts => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.stroke(); };
  /* a shooting star: a tail that thickens and brightens to a tiny head */
  const streak = (pts, alpha, scale = 1) => {
    const n = pts.length;
    if (n < 2 || alpha <= .02) return;
    ctx.strokeStyle = LIGHT;
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = alpha * (.14 + i * .28); ctx.lineWidth = (.5 + i * .6) * scale;
      path(pts.slice(Math.floor(n * i / 4), Math.floor(n * (i + 1) / 4) + 1));
    }
    const [x, y] = pts[n - 1];
    ctx.fillStyle = LIGHT;
    ctx.globalAlpha = alpha * .2; ctx.beginPath(); ctx.arc(x, y, 6 * scale, 0, TAU); ctx.fill();
    ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(x, y, 1.9 * scale, 0, TAU); ctx.fill();
  };

  const portrait = (now, still) => {
    const age = still ? TURN / 2 : now - since, t = now / 1000;
    const spot = spots[side];
    const r = spot.r * (still ? 1 : 1 + Math.sin(t * .8) * .01);
    const tilt = spot.tilt + person.tilt + (still ? 0 : Math.sin(t * .42) * .03);
    const lean = still ? 0 : mouse ? clamp((mouse.x - spot.x) / 800 + .5) - .5 : Math.sin(t * .31) * .24;
    const nod = still ? 0 : Math.sin(t * .72) * 5;
    const cos = Math.cos(tilt), sin = Math.sin(tilt), unit = r / 145;
    /* the middle of the face moves more than the edges, like a head gently turning */
    const map = ([x, y], hair) => {
      if (hair && !still) x += Math.sin(t * 1.15 + y * 3.4) * .024 * Math.max(0, y + .55);
      x += lean * .075 * Math.max(0, 1 - x * x * 2.4);
      return [spot.x + (x * cos - y * sin) * r, spot.y + nod + (x * sin + y * cos) * r];
    };
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    const count = person.strokes.length;
    shown = person.strokes.map((s, i) => {
      const home = s.pts.map(p => map(p, s.hair));
      const old = from?.lines[i];
      /* each line leaves a moment after the one before it, head first */
      const q = still ? 1 : clamp((age - (i / count) * 1100) / (FLIGHT - 1100));
      let pts = home, flying = 0;
      if (q < 1) {
        const a = i * 2.39996;
        pts = home.map((p, n) => {
          const k = smooth(clamp(q * 1.35 - (1 - n / (N - 1)) * .35));
          const away = (1 - k) * 34 * unit;          /* each line curls in gently from close by */
          return [p[0] + Math.cos(a + n * .09 + k * 2.5) * away, p[1] + Math.sin(a + n * .09 + k * 2.5) * away];
        });
        flying = Math.sin(Math.PI * q);
      }

      const alpha = s.alpha * smooth(q);
      return { pts, alpha, flying, s };
    });

    /* the face before softly lets go, right where it was */
    if (!still && from && age < 1600) {
      const e = smooth(age / 1600);
      from.lines.forEach((l, i) => {
        if (l.alpha <= .02) return;
        const a = i * 2.39996, style = person.strokes[i];
        ctx.globalAlpha = l.alpha * (1 - e);
        ctx.strokeStyle = style.colour;
        ctx.lineWidth = style.width * 1.4 * unit * (1 - e * .4);
        path(l.pts.map(([px, py], n) => [px + Math.cos(a + n * .09) * e * 20 * unit, py + (Math.sin(a + n * .09) * 20 - 16) * e * unit]));
      });
    }

    shown.forEach(({ pts, alpha, flying, s }, i) => {
      if (alpha <= .02) return;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.colour;
      ctx.lineWidth = s.width * 1.4 * unit;
      path(pts);
      if (flying > .05 && i % 7 === 0) streak(pts, flying * alpha * .6, unit);          /* comets while travelling */
      else if (!still && !flying && i % 11 === 0) {                                  /* light gliding afterwards */
        const run = ((t * .28 + i * .173) % 2.8);
        if (run < 1.4) {
          const end = clamp(run - .2) * (N - 1), start = clamp(run - .6) * (N - 1);
          streak(pts.slice(Math.floor(start), Math.ceil(end) + 1), Math.sin(Math.PI * run / 1.4) * .5 * alpha, unit);
        }
      }
    });

    /* a soft band of light drifts down the face */
    if (!still) {
      const band = spot.y + (((t * .17) % 2.4) - .7) * r * 2.6, half = r * .55;
      const light = ctx.createLinearGradient(spot.x - half * .45, band - half, spot.x + half * .45, band + half);
      light.addColorStop(0, "rgba(255, 246, 214, 0)");
      light.addColorStop(.5, "rgba(255, 246, 214, .85)");
      light.addColorStop(1, "rgba(255, 246, 214, 0)");
      ctx.strokeStyle = light;
      for (const { pts, alpha, flying, s } of shown) {
        if (flying || alpha <= .02) continue;
        ctx.globalAlpha = alpha; ctx.lineWidth = s.width * 1.8 * unit;
        path(pts);
      }
    }

    /* eyes open as the lines arrive; they blink and follow the pointer */
    const show = still ? 1 : smooth(clamp((age - FLIGHT * .72) / 900));
    const fading = still || !from ? 0 : 1 - smooth(clamp(age / 500));
    const blink = still ? 0 : Math.pow(Math.max(0, 1 - Math.abs((t % 4.1) - .24) / .24), 1.6);
    const gaze = mouse && !still ? [clamp((mouse.x - spot.x) / 500 + .5) - .5, clamp((mouse.y - spot.y) / 500 + .5) - .5] : [lean * .8, 0];
    if (fading > 0 && from.eyeScreen) from.eyeScreen.forEach(pts => { ctx.globalAlpha = fading; ctx.strokeStyle = LIGHT; ctx.lineWidth = 2 * unit; path(pts); });

    const eyeLines = [];
    for (const e of person.eyes) {
      const open = Math.max(blink, 1 - show);
      const lid = between(e.upper, e.lower, open).map(p => map(p)), low = e.lower.map(p => map(p));
      eyeLines.push(lid, low);
      if (show <= 0) continue;
      ctx.globalAlpha = show; ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.3 * unit; path(lid);
      ctx.globalAlpha = show * .75; ctx.lineWidth = 1.1 * unit; path(low);
      ctx.globalAlpha = show * person.lashes; ctx.lineWidth = 1.1 * unit;
      for (let k = 0; k < 4; k++) {
        const p = lid[N - 3 - k * 5];
        path([p, [p[0] + e.side * (r * .034 - k * unit), p[1] - r * (.03 - blink * .05)]]);
      }
      if (open < .75) {                                          /* the iris stays inside the eye */
        ctx.save();
        ctx.beginPath(); [...lid, ...[...low].reverse()].forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.clip();
        const [x, y] = map([e.x + gaze[0] * .06, e.y + gaze[1] * .025]);
        const ir = r * .038 * person.size;
        ctx.globalAlpha = show;
        ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4 * unit; ctx.beginPath(); ctx.arc(x, y, ir, 0, TAU); ctx.stroke();
        ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, ir * .5, 0, TAU); ctx.fill();
        ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.arc(x + ir * .34, y - ir * .34, ir * .22, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    shown.eyeScreen = eyeLines;
  };

  const draw = (now, still) => {
    const t = still ? 0 : now / 1000;
    ctx.globalAlpha = 1;
    ctx.drawImage(backdrop, 0, 0, w, h);
    ctx.fillStyle = GOLD;
    for (const s of sky) {
      ctx.globalAlpha = still ? .35 : .15 + .45 * (.5 + .5 * Math.sin(s.p + t * s.v * 2));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }
    ctx.lineCap = "round";
    /* one shooting star, when the background is clicked */
    comets = comets.filter(c => now - c.t < FLY + LINGER);
    comets.forEach(c => meteor(c, now));
    portrait(now, still);
    ctx.globalAlpha = 1;
  };

  /* keep the lines and eyes as they are, to start the next change from */
  const next = now => {
    const eyeScreen = shown.eyeScreen;
    from = shown.length ? { lines: shown.map(v => ({ pts: v.pts, alpha: v.alpha })), eyeScreen } : null;
    person = invent();
    side = 1 - side;
    since = now;
  };

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (calm()) {                                              /* one still portrait, no movement */
      if (dirty) { dirty = false; comets = []; mouse = null; draw(now, true); }
      return;
    }
    dirty = true;
    if (!since) since = now;
    if (now - since >= TURN) next(now);
    draw(now, false);
  };

  /* a new setting brings somebody new */
  let chosen = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    dirty = true;
    const title = centre.querySelector("h2")?.textContent;
    if (title === chosen) return;
    chosen = title;
    if (!calm()) next(performance.now());
  }).observe(centre, { childList: true });

  const at = e => { const b = page.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  page.addEventListener("pointermove", e => { if (e.pointerType === "mouse") mouse = at(e); });
  page.addEventListener("pointerleave", () => mouse = null);
  /* tap the portrait to meet someone new */
  page.addEventListener("pointerdown", e => {
    if (calm() || e.target.closest("a, button, .dial, .center, .sc-window")) return;
    const { x, y } = at(e), spot = spots[side];
    if (Math.hypot(x - spot.x, y - spot.y) < spot.r * 1.2) next(performance.now());
  });

  /* click or tap the background to send one shooting star through that spot */
  page.addEventListener("click", e => {
    if (calm() || e.target.closest("a, button, input, .dial-wrap, .center, .sc-window")) return;
    const { x, y } = at(e);
    comets = [star(x, y, performance.now())];
  });

  new ResizeObserver(size).observe(page);
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(page);
  size();
  requestAnimationFrame(frame);
})();
