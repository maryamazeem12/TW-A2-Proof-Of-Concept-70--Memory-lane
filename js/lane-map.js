/* The map of Memory Lane, in 3D: a block of land cut out of the world, with snowy mountains at the back,
   a green valley, a river and a lake, and a glowing dashed lane joining seven little buildings, one for each
   part of the site. Made with three.js. Tap a pin to fly the camera to that place (the corner panel tells
   you about it), tap it again to go there. Drag sideways to turn the model a little. */
(function () {
  const root = document.querySelector(".lane-map");
  if (!root) return;
  const stage = root.querySelector(".mm-stage"), canvas = root.querySelector(".mm-canvas"), pinsBox = root.querySelector(".mm-pins");
  const panel = root.querySelector(".mm-panel"), route = root.querySelector(".mm-route");
  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PLACES = [
    { x: 250, y: 520, name: "Radio Tower", sub: "Turn on the radio", text: "Real stations from the 1950s to the 1990s, all on one big, friendly dial.", href: "radio.html", go: "Turn on the radio", build: tower },
    { x: 400, y: 392, name: "Record Shop", sub: "Your record crate", text: "The songs you saved, kept safe on this device and ready to play again.", href: "radio.html#crate", go: "Open the crate", build: shop },
    { x: 560, y: 545, name: "Family Cottage", sub: "Who's listening today?", text: "Make a listener card for Grandma or Grandpa and find their golden years.", href: "family.html", go: "Meet the family", build: cottage },
    { x: 692, y: 330, name: "Diary Library", sub: "The memory wall", text: "Every song holds a story. Read the memories the family has pinned up.", href: "diary.html#wall", go: "Read the wall", build: library },
    { x: 822, y: 492, name: "Post Office", sub: "Post a memory", text: "Write a new page for the Memory Diary while the song is still playing.", href: "diary.html#write", go: "Write a memory", build: postoffice },
    { x: 922, y: 262, name: "Gazette Tower", sub: "Our story", text: "Why Memory Lane exists, who it's for, and how it was made.", href: "about.html", go: "Read our story", build: clocktower },
    { x: 1032, y: 412, name: "Comfort Garden", sub: "Dial up comfort", text: "Bigger text, calmer motion and softer sound, set just the way you like.", href: "settings.html", go: "Open settings", build: garden }
  ];
  const LANE = [[182, 604], [250, 520], [330, 446], [400, 392], [482, 470], [560, 545], [632, 440], [692, 330], [760, 420], [822, 492], [884, 380], [922, 262], [992, 322], [1032, 412]];
  const RIVER = [[[-900, -900], [-901, -901]], [[560, 332], [598, 400], [640, 462], [690, 522], [730, 592], [768, 680], [786, 790]]];
  const pad = (n) => String(n).padStart(2, "0");
  const ICONS = [
    '<path d="M12 3v3M7.5 7.5a6 6 0 0 1 9 0M5 5a9.5 9.5 0 0 1 14 0"/><path d="M12 9l-4 12M12 9l4 12M9.3 17h5.4"/>',
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" opacity=".45"/><circle cx="12" cy="12" r="1.8"/>',
    '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>',
    '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    '<path d="M12 20v-7"/><path d="M12 13c-3.5 0-5-2.2-5-5 2.8 0 5 1.5 5 5zM12 11c0-3.2 1.8-5.5 5-5.5 0 3-1.8 5.5-5 5.5z"/><path d="M7 20h10"/>'
  ];

  /* ---------- the corner panel and its route of seven stops (works even without 3D) ---------- */
  route.innerHTML = PLACES.map((p, i) => `<li><button type="button" data-i="${i}" aria-label="Stop ${i + 1}: ${p.name}"><span>${pad(i + 1)}</span><em>${p.name}</em></button></li>`).join("");
  const routeBtns = [...route.querySelectorAll("button")];
  let shown = 0;
  function show(i) {
    const p = PLACES[i];
    shown = i;
    panel.querySelector(".mm-num").textContent = pad(i + 1);
    panel.querySelector(".mm-title").textContent = p.name;
    panel.querySelector(".mm-sub").textContent = p.sub;
    panel.querySelector(".mm-text").textContent = p.text;
    panel.querySelector(".mm-icon").innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[i]}</svg>`;
    route.style.setProperty("--p", i / (PLACES.length - 1));
    const go = panel.querySelector(".mm-go");
    go.href = p.href; go.querySelector("span").textContent = p.go;
    routeBtns.forEach((b, k) => { b.classList.toggle("is-on", k === i); b.classList.toggle("is-past", k < i); });
    if (window.gsap && !calm()) gsap.fromTo(panel.querySelectorAll(".mm-title, .mm-sub, .mm-text"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: "power3.out", overwrite: true });
  }
  show(0);
  // going in: the camera walks up to the place, steps through the door, looks round the room inside, then the page opens
  let entering = false, inside = false, room3d = null;
  function visit(i) {
    const href = PLACES[i].href;
    if (calm() || !window.gsap || !room3d || entering) { if (!entering) location.href = href; return; }
    entering = true;
    if (active !== i) { active = i; show(i); pins.forEach((p, k) => p.classList.toggle("is-active", k === i)); }
    root.classList.add("is-zoomed", "is-entering");
    const g = placeGroups[i], shade = document.createElement("div"), cap = document.createElement("div");
    shade.className = "mm-door"; document.body.appendChild(shade);
    cap.className = "mm-inside-cap"; cap.innerHTML = `<span>Stepping inside</span><b>${PLACES[i].name}</b>`; stage.appendChild(cap);
    rig.az += drag; drag = 0;
    const cam = room3d.cam, look = room3d.look;
    gsap.timeline({ onUpdate: () => { need = true; } })
      .to([panel, pinsBox, root.querySelector(".mm-drag")], { opacity: 0, duration: 0.6, ease: "power1.out" }, 0)
      // walk up the lane to the front of the place
      .to(rig, { tx: g.position.x, ty: g.position.y + 0.9, tz: g.position.z, r: 20, pol: 1.02, duration: 2.1, ease: "power2.inOut", overwrite: true }, 0)
      .to(rig, { r: 4.6, pol: 1.28, duration: 1.5, ease: "power2.in" }, 2.0)
      // through the doorway: a short dark moment, then the room
      .to(shade, { opacity: 1, duration: 0.45, ease: "power1.in" }, 3.15)
      .add(() => { room3d.build(i); inside = true; cam.position.set(0, 1.65, 4.6); look.set(-0.6, 1.5, -4); need = true; }, 3.62)
      .to(shade, { opacity: 0, duration: 0.9, ease: "power1.out" }, 3.7)
      // a slow look round the room
      .to(cam.position, { z: 1.2, x: 0.3, y: 1.55, duration: 3.6, ease: "sine.inOut" }, 3.7)
      .to(look, { x: 0.8, y: 1.35, duration: 3.6, ease: "sine.inOut" }, 3.7)
      .fromTo(cap, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 4.2)
      // and the page opens
      .to(shade, { opacity: 1, duration: 0.7, ease: "power1.in" }, 6.7)
      .add(() => { location.href = href; }, 7.45);
  }
  addEventListener("pageshow", () => {
    document.querySelectorAll(".mm-door, .mm-leave, .mm-inside-cap").forEach((d) => d.remove());
    if (entering) { entering = false; inside = false; root.classList.remove("is-entering"); if (window.gsap) gsap.set([panel, pinsBox, root.querySelector(".mm-drag")], { opacity: 1 }); unfocus(); }
  });  panel.querySelector(".mm-go").addEventListener("click", (e) => { e.preventDefault(); visit(shown); });

  const T = window.THREE;
  let gl = null;
  const glOpts = { antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: /[?&]conv=/.test(location.search) };
  try { gl = T && (canvas.getContext("webgl2", glOpts) || canvas.getContext("webgl", glOpts)); } catch (e) { gl = null; }
  if (!gl) {
    root.classList.add("no-3d");
    route.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(+b.dataset.i); });
    panel.querySelector(".mm-prev").addEventListener("click", () => show((shown + 6) % 7));
    panel.querySelector(".mm-next").addEventListener("click", () => show((shown + 1) % 7));
    return;
  }

  /* ---------- the land: one height function used for everything ---------- */
  const W = 120, D = 76, WATER = 0.55, BASE = -7;
  const toX = (px) => (px - 600) / 10, toZ = (py) => (py - 380) / 10;
  const perm = new Uint8Array(512);
  { let sd = 9; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 256; i++) perm[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let i = 0; i < 256; i++) perm[i + 256] = perm[i]; }
  const fade = (t) => t * t * (3 - 2 * t);
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = fade(x - xi), v = fade(y - yi), X = xi & 255, Y = yi & 255;
    const a = perm[perm[X] + Y] / 255, b = perm[perm[X + 1] + Y] / 255, c = perm[perm[X] + Y + 1] / 255, d = perm[perm[X + 1] + Y + 1] / 255;
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, o) => { let n = 0, a = 0.5, f = 1; for (let k = 0; k < o; k++) { n += a * vn(x * f, y * f); a *= 0.5; f *= 2.03; } return n; };
  const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // sample a polyline smoothly (Catmull-Rom) into dense points, in map pixels
  const dense = (pts, step) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const laneD = dense(LANE, 6), riverD = RIVER.map((r) => dense(r, 6));
  const COAST0 = [[110, 560], [86, 470], [138, 398], [126, 330], [206, 286], [298, 298], [330, 226], [420, 204], [500, 246], [560, 196], [640, 164], [722, 196], [782, 146], [872, 112], [962, 132], [1044, 176], [1112, 248], [1124, 330], [1082, 392], [1124, 452], [1094, 522], [1012, 548], [952, 604], [870, 604], [800, 644], [700, 622], [620, 664], [520, 642], [440, 684], [340, 664], [258, 694], [176, 654]].map(([x, y]) => [600 + (x - 600) * 1.05, 400 + (y - 400) * 1.06]);
  const COAST = (() => {
    const n = COAST0.length, ring = dense([COAST0[n - 1], ...COAST0, COAST0[0], COAST0[1]], 5);
    const a = ring.findIndex((p) => Math.hypot(p[0] - COAST0[0][0], p[1] - COAST0[0][1]) < 0.01), b = ring.length - 1 - [...ring].reverse().findIndex((p) => Math.hypot(p[0] - COAST0[0][0], p[1] - COAST0[0][1]) < 0.01);
    const loop = ring.slice(a, b);
    return loop.map((p, k) => {
      const q = loop[(k + 1) % loop.length], o = loop[(k - 1 + loop.length) % loop.length];
      const tx = q[0] - o[0], ty = q[1] - o[1], l = Math.hypot(tx, ty) || 1;
      const wob = (fbm(p[0] / 40, p[1] / 40, 3) - 0.5) * 34 + (vn(p[0] / 9, p[1] / 9) - 0.5) * 7;
      return [p[0] + (ty / l) * wob, p[1] - (tx / l) * wob];
    });
  })();
  const TRACK = (() => { const cx = 600, cy = 410; return COAST0.map(([x, y]) => [cx + (x - cx) * 0.88, cy + (y - cy) * 0.86]); })();
  const trackD = dense([TRACK[TRACK.length - 1], ...TRACK, TRACK[0], TRACK[1]], 6);
  const insideC = (x, y) => {
    let ok = false;
    for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
      const [xi, yi] = COAST[i], [xj, yj] = COAST[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  };
  const nearestC = (x, y) => {
    let best = null, m = 1e18;
    for (let i = 0; i < COAST.length; i++) {
      const [ax, ay] = COAST[i], [bx, by] = COAST[(i + 1) % COAST.length], dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), cx = ax + dx * t, cy = ay + dy * t, d = (cx - x) ** 2 + (cy - y) ** 2;
      if (d < m) { m = d; best = [cx, cy]; }
    }
    return best;
  };
  const distTo = (pts, x, y) => { let m = 1e9; for (let i = 0; i < pts.length; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
  const PEAKS = [[812, 178, 62, 10], [760, 150, 90, 3], [430, 250, 90, 3], [290, 340, 80, 2.6], [1010, 250, 90, 3.6], [660, 210, 80, 2.6], [420, 610, 90, 1.6], [960, 560, 90, 2]];
  function height(px, py) {
    const n = fbm(px / 170, py / 170, 5);
    const base = 1.3 + n * 2.2;
    const ridged = 1 - Math.abs(2 * fbm(px / 70 + 30, py / 70 + 30, 4) - 1);
    let h = base;
    for (const [x, y, r, a] of PEAKS) h += a * Math.exp(-((px - x) ** 2 + (py - y) ** 2) / (2 * r * r)) * (0.7 + 0.45 * ridged);
    const dc = insideC(px, py) ? Math.sqrt(distTo(COAST, px, py) ** 2) : 0;
    h = 1.7 + (h - 1.7) * smoothstep(0, 70, dc);                              // land slopes down to the shore
    const dl = distTo(laneD, px, py);
    h -= (h - base * 0.8) * 0.65 * (1 - smoothstep(18, 80, dl));               // the lane keeps to gentle ground
    h -= (h - base * 0.75) * 0.85 * (1 - smoothstep(10, 46, distTo(trackD, px, py)));   // and so does the railway
    for (const p of PLACES) { const d = Math.hypot(p.x - px, p.y - py); if (d < 60) h += (base * 0.85 - h) * (1 - smoothstep(18, 60, d)) * 0.8; }
    const dr = Math.min(distTo(riverD[0], px, py), distTo(riverD[1], px, py));
    const lake = Math.hypot((px - 544) / 62, (py - 318) / 32);
    const carve = Math.min(smoothstep(8, 44, dr), smoothstep(0.8, 1.6, lake));
    return 0.05 + (h - 0.05) * carve * carve * (3 - 2 * carve);
  }

  /* ---------- renderer, scene, camera, light ---------- */
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: /[?&]conv=/.test(location.search) });   // keep the picture readable when the wireframe exporter snapshots the page
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  let frames = 0;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0x2a0e14, 200, 380);
  const camera = new T.PerspectiveCamera(30, 2, 1, 900);
  scene.add(new T.HemisphereLight(0xdfeaff, 0x40301c, 0.4));
  {
    const sky = new T.Scene(), sg2 = new T.SphereGeometry(50, 32, 16), col = [], p = sg2.attributes.position, c = new T.Color();
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k) / 50;
      if (y > 0) c.setRGB(0.55 + 0.25 * (1 - y), 0.68 + 0.18 * (1 - y), 0.9); else c.setRGB(0.32, 0.3, 0.25);
      if (y > -0.05 && y < 0.25 && p.getX(k) < 0) c.lerp(new T.Color(1.6, 1.25, 0.85), 0.5 * (1 - Math.abs(y - 0.1) / 0.15));   // a warm low sun
      col.push(c.r, c.g, c.b);
    }
    sg2.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    sky.add(new T.Mesh(sg2, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(sky, 0.04).texture;
    pm.dispose();
  }
  const sun = new T.DirectionalLight(0xffdcae, 2.9);
  sun.position.set(-70, 58, 34); sun.castShadow = true;
  sun.shadow.mapSize.set(innerWidth > 900 ? 4096 : 2048, innerWidth > 900 ? 4096 : 2048);
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 55, bottom: -55, near: 10, far: 260 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun);
  const rim = new T.DirectionalLight(0xffb59a, 0.45); rim.position.set(60, 30, -60); scene.add(rim);
  const world = new T.Group(); scene.add(world);

  // terrain mesh
  const SX = 300, SZ = 190;
  const geo = new T.PlaneGeometry(W, D, SX, SZ); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, H = new Float32Array((SX + 1) * (SZ + 1));
  for (let i = 0; i < pos.count; i++) {
    let px = pos.getX(i) * 10 + 600, py = pos.getZ(i) * 10 + 380;
    if (!insideC(px, py)) { [px, py] = nearestC(px, py); pos.setX(i, (px - 600) / 10); pos.setZ(i, (py - 380) / 10); }
    H[i] = height(px, py); pos.setY(i, H[i]);
  }
  geo.computeVertexNormals();
  const hAt = (x, z) => {   // bilinear height from the grid, in world units
    const gx = Math.max(0, Math.min(SX - 0.001, (x + W / 2) / W * SX)), gz = Math.max(0, Math.min(SZ - 0.001, (z + D / 2) / D * SZ));
    const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, r = SX + 1;
    const a = H[iz * r + ix], b = H[iz * r + ix + 1], c = H[(iz + 1) * r + ix], d = H[(iz + 1) * r + ix + 1];
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
  };

  // painted colour for the land: fields, forests, rock and snow, with fine detail
  const TW = 1600, TH = 1014;
  const tc = document.createElement("canvas"); tc.width = TW; tc.height = TH;
  const tctx = tc.getContext("2d"), img = tctx.createImageData(TW, TH), px = img.data;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const wx = x / TW * W - W / 2, wz = y / TH * D - D / 2, h = hAt(wx, wz);
    const s = Math.hypot(hAt(wx + 0.4, wz) - hAt(wx - 0.4, wz), hAt(wx, wz + 0.4) - hAt(wx, wz - 0.4)) / 0.8;
    const mx = x * 0.75, my = y * 0.75;
    const field = vn(mx / 14, my / 9), patch = vn(mx / 55 + 9, my / 55 + 9), fine = vn(mx / 2.2, my / 2.2), grain = vn(x / 1.1, y / 1.1);
    const tint = vn(mx / 30 + 50, my / 30 + 50);
    let c = mix([62, 124, 42], [100, 158, 56], field);                                        // meadow, varying softly
    c = mix(c, [138, 160, 74], smoothstep(0.62, 0.82, tint) * 0.35);                           // dry, golden patches
    c = mix(c, [44, 102, 36], smoothstep(0.32, 0.12, tint) * 0.5);                              // lush, damp hollows
    c = mix(c, [c[0] * 0.92, c[1] * 0.95, c[2] * 0.9], vn(mx / 1.4, my / 1.4) * 0.6);          // grass tufts
    c = mix(c, [62, 90, 44], smoothstep(0.45, 0.78, patch));                                 // darker woods

    c = mix(c, [74, 86, 52], smoothstep(0.35, 1.1, s) * 0.35);                                 // shaded slopes
    c = mix(c, [78, 118, 54], smoothstep(4, 7, h) * 0.6);                                      // higher meadows
    c = mix(c, mix([124, 116, 104], [92, 86, 78], vn(x / 3, y / 12)), smoothstep(0.6, 1.3, s) * smoothstep(2.5, 5, h));   // rock faces with strata
    c = mix(c, [150, 140, 122], smoothstep(5.5, 7.5, h) * 0.6);
    c = mix(c, [236, 240, 244], smoothstep(7, 9, h + fine * 1.6) * (1 - smoothstep(1.6, 2.6, s) * 0.5));   // snow
    c = mix(c, [176, 160, 120], smoothstep(WATER + 0.9, WATER + 0.2, h));                      // sandy banks
    const g = 0.86 + fine * 0.16 + grain * 0.1, i = (y * TW + x) * 4;
    px[i] = c[0] * g; px[i + 1] = c[1] * g; px[i + 2] = c[2] * g; px[i + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);
  // the dirt path under the glowing lane
  tctx.setTransform(TW / 1200, 0, 0, TH / 760, 0, 0);
  tctx.lineCap = tctx.lineJoin = "round";
  [[10, "rgba(70,62,54,.55)"], [6, "rgba(128,118,104,.9)"]].forEach(([w, col]) => {
    tctx.beginPath(); trackD.forEach(([a, b], k) => { k ? tctx.lineTo(a, b) : tctx.moveTo(a, b); }); tctx.closePath(); tctx.lineWidth = w; tctx.strokeStyle = col; tctx.stroke();
  });
  [[11, "rgba(120,100,62,.55)"], [6, "rgba(214,196,150,.85)"]].forEach(([w, col]) => {
    tctx.beginPath(); laneD.forEach(([a, b], k) => { k ? tctx.lineTo(a, b) : tctx.moveTo(a, b); }); tctx.lineWidth = w; tctx.strokeStyle = col; tctx.stroke();
  });
  const landTex = new T.CanvasTexture(tc); landTex.colorSpace = T.SRGBColorSpace; landTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const NB = 256, nb = document.createElement("canvas"); nb.width = nb.height = NB;
  { const c = nb.getContext("2d"), d = c.createImageData(NB, NB), hh = new Float32Array(NB * NB);
    const tv = (x, y, cells) => {   // value noise that wraps around the tile
      const s = NB / cells, gx = x / s, gy = y / s, xi = Math.floor(gx), yi = Math.floor(gy), u = fade(gx - xi), v = fade(gy - yi);
      const at = (a, b) => perm[perm[(a % cells + cells) % cells] + ((b % cells + cells) % cells)] / 255;
      const a = at(xi, yi), b = at(xi + 1, yi), cc = at(xi, yi + 1), dd = at(xi + 1, yi + 1);
      return a + (b - a) * u + (cc - a) * v + (a - b - cc + dd) * u * v;
    };
    for (let y = 0; y < NB; y++) for (let x = 0; x < NB; x++) hh[y * NB + x] = tv(x, y, 16) * 0.5 + tv(x, y, 32) * 0.3 + tv(x, y, 64) * 0.2;
    for (let y = 0; y < NB; y++) for (let x = 0; x < NB; x++) {
      const l = hh[y * NB + ((x + NB - 1) % NB)], r = hh[y * NB + ((x + 1) % NB)], u = hh[((y + NB - 1) % NB) * NB + x], w = hh[((y + 1) % NB) * NB + x];
      let nx = (l - r) * 6, ny = (u - w) * 6, nz = 1; const len = Math.hypot(nx, ny, nz); const i = (y * NB + x) * 4;
      d.data[i] = (nx / len * 0.5 + 0.5) * 255; d.data[i + 1] = (ny / len * 0.5 + 0.5) * 255; d.data[i + 2] = (nz / len * 0.5 + 0.5) * 255; d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0); }
  const bumpTex = new T.CanvasTexture(nb); bumpTex.wrapS = bumpTex.wrapT = T.RepeatWrapping; bumpTex.repeat.set(30, 19);
  const land = new T.Mesh(geo, new T.MeshStandardMaterial({ map: landTex, normalMap: bumpTex, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.95, metalness: 0 }));
  land.castShadow = land.receiveShadow = true;
  world.add(land);

  // the island's cut sides: grass lip, then earth and rock streaked by rain
  const sc = document.createElement("canvas"); sc.width = 512; sc.height = 256;
  { const c = sc.getContext("2d"), g2 = c.createLinearGradient(0, 0, 0, 256);
    g2.addColorStop(0, "#4f6a2c"); g2.addColorStop(0.05, "#3c4f22"); g2.addColorStop(0.09, "#5b4330"); g2.addColorStop(0.45, "#3a2a1f"); g2.addColorStop(1, "#161010");
    c.fillStyle = g2; c.fillRect(0, 0, 512, 256);
    for (let k = 0; k < 420; k++) { const x = Math.random() * 512, y = 18 + Math.random() * 200, l = 10 + Math.random() * 60; c.fillStyle = `rgba(${Math.random() < 0.5 ? "0,0,0" : "190,150,110"},${0.05 + Math.random() * 0.1})`; c.fillRect(x, y, 1 + Math.random() * 3, l); }
    for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(140,120,100,${0.15 + Math.random() * 0.2})`; c.beginPath(); c.ellipse(Math.random() * 512, 40 + Math.random() * 190, 2 + Math.random() * 6, 2 + Math.random() * 4, 0, 0, 7); c.fill(); }
    for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(70,96,40,${0.4 + Math.random() * 0.4})`; c.fillRect(Math.random() * 512, 8 + Math.random() * 10, 2, 2 + Math.random() * 10); } }
  const sideTex = new T.CanvasTexture(sc); sideTex.colorSpace = T.SRGBColorSpace; sideTex.wrapS = T.RepeatWrapping;
  const sideMat = new T.MeshStandardMaterial({ map: sideTex, roughness: 1, side: T.DoubleSide });
  {
    const v = [], uv = [], idx = [], ring = [...COAST, COAST[0]];
    let run = 0;
    ring.forEach(([px, py], k) => {
      if (k) run += Math.hypot(px - ring[k - 1][0], py - ring[k - 1][1]);
      const x = (px - 600) / 10, z = (py - 380) / 10, h = Math.max(height(px, py), WATER) + 0.02;
      const bottomY = BASE + (fbm(px / 30, py / 30, 2) - 0.5) * 3;
      v.push(x, h, z, x, bottomY, z);
      uv.push(run / 160, 0, run / 160, 1);
      if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, sideMat); m.castShadow = true; m.receiveShadow = true; world.add(m);
  }
  const coastShape = (flip) => new T.Shape(COAST.map(([px, py]) => new T.Vector2((px - 600) / 10, flip * (py - 380) / 10)));
  const bottomGeo = new T.ShapeGeometry(coastShape(1)); bottomGeo.rotateX(Math.PI / 2);
  const bottom = new T.Mesh(bottomGeo, new T.MeshBasicMaterial({ color: 0x120c09, side: T.DoubleSide })); bottom.position.y = BASE - 1.5; world.add(bottom);
  // a soft shadow far below, as if the island floats
  const shc = document.createElement("canvas"); shc.width = 600; shc.height = 400;
  { const c = shc.getContext("2d"); c.filter = "blur(22px)"; c.fillStyle = "#000"; c.beginPath();
    COAST.forEach(([px, py], k) => { const x = 60 + px * 0.4, y = 48 + py * 0.4; k ? c.lineTo(x, y) : c.moveTo(x, y); }); c.fill(); }
  const shadowPlane = new T.Mesh(new T.PlaneGeometry(150, 100), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shc), transparent: true, opacity: 0.6, depthWrite: false }));
  shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.set(5, BASE - 9, 6); world.add(shadowPlane);

  // water: river and lake, glassy and moving, only inside the island
  const waterGeo = new T.ShapeGeometry(coastShape(-1)); waterGeo.rotateX(-Math.PI / 2);
  const water = new T.Mesh(waterGeo, new T.MeshStandardMaterial({ color: 0x1f5d70, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.94, envMapIntensity: 1.4 }));
  water.position.y = WATER; water.receiveShadow = true; world.add(water);
  const wc = document.createElement("canvas"); wc.width = wc.height = 256;
  { const c = wc.getContext("2d"); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineCap = "round";
    for (let k = 0; k < 70; k++) { const x = Math.random() * 256, y = Math.random() * 256, l = 6 + Math.random() * 16; c.lineWidth = 0.8 + Math.random(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2, x + l, y); c.stroke(); } }
  const ripTex = new T.CanvasTexture(wc); ripTex.wrapS = ripTex.wrapT = T.RepeatWrapping; ripTex.repeat.set(0.12, 0.12);
  const ripples = new T.Mesh(waterGeo, new T.MeshBasicMaterial({ map: ripTex, transparent: true, opacity: 0.35, depthWrite: false }));
  ripples.position.y = WATER + 0.02; world.add(ripples);
  /* ---------- little buildings ---------- */
  const mats = {};
  const M = (c, e) => mats[c + "_" + (e || 0)] || (mats[c + "_" + (e || 0)] = new T.MeshStandardMaterial({ color: c, roughness: 0.75, emissive: e ? c : 0x000000, emissiveIntensity: e || 0 }));
  const add = (g, mesh, x, y, z, ry) => { mesh.position.set(x, y, z); if (ry) mesh.rotation.y = ry; mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh; };
  const box = (g, w, h, d, c, x = 0, y = 0, z = 0) => add(g, new T.Mesh(new T.BoxGeometry(w, h, d), M(c)), x, y + h / 2, z);
  const roof = (g, w, h, d, c, x = 0, y = 0, z = 0) => {
    const s = new T.Shape(); s.moveTo(-w / 2 - 0.15, 0); s.lineTo(0, h); s.lineTo(w / 2 + 0.15, 0); s.closePath();
    return add(g, new T.Mesh(new T.ExtrudeGeometry(s, { depth: d + 0.3, bevelEnabled: false }), M(c)), x, y, z - (d + 0.3) / 2);
  };
  const windows = (g, w, h, z, y0, n) => { for (let k = 0; k < n; k++) add(g, new T.Mesh(new T.BoxGeometry(0.32, 0.42, 0.06), M(0xffcf7a, 1.4)), -w / 2 + (w / (n + 1)) * (k + 1), y0 + h, z); };
  const house = (g, w, h, d, wall, rc) => { box(g, w, h, d, wall); roof(g, w, h * 0.75, d, rc, 0, h); windows(g, w, h * 0.5, d / 2 + 0.02, 0, 2); box(g, 0.45, 0.8, 0.06, 0x4a2f1c, 0, 0, d / 2 + 0.02); };
  const anim = [];
  function tower(g) {
    house(g, 1.8, 1.1, 1.4, 0xeadcbd, 0xb4583b);
    const t = new T.Mesh(new T.CylinderGeometry(0.12, 1.0, 7, 4, 7, true), new T.MeshBasicMaterial({ color: 0x2b2116, wireframe: true }));
    add(g, t, 1.9, 3.5, -0.6, Math.PI / 4);
    const light = add(g, new T.Mesh(new T.SphereGeometry(0.22, 12, 8), new T.MeshStandardMaterial({ color: 0xff4433, emissive: 0xff2211, emissiveIntensity: 2 })), 1.9, 7.1, -0.6);
    anim.push((t2) => { light.material.emissiveIntensity = Math.sin(t2 * 3) > 0.2 ? 3 : 0.2; });
    return 7.6;
  }
  function shop(g) {
    house(g, 2.8, 1.6, 2, 0xf1e6cc, 0x9e2f34);
    for (let k = 0; k < 6; k++) box(g, 0.47, 0.12, 0.5, k % 2 ? 0xf3ead6 : 0x9e2f34, -1.17 + k * 0.47, 1.05, 1.2);
    box(g, 0.08, 1.2, 0.08, 0x2b2116, 1.0, 2.6, 0);
    const rec = add(g, new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.06, 32), M(0x141010)), 1.0, 4.0, 0);
    rec.rotation.x = Math.PI / 2; add(rec, new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.07, 20), M(0xd9a54e)), 0, 0, 0);
    anim.push((t2) => { rec.rotation.z = t2 * 1.6; });
    return 4.8;
  }
  function cottage(g) {
    house(g, 2.4, 1.4, 1.9, 0xf3ead6, 0x8a3a28);
    [-0.9, 0, 0.9].forEach((x) => box(g, 0.08, 1.4, 0.04, 0x4b3220, x, 0, 0.97));
    box(g, 0.34, 1.0, 0.34, 0x7a3a26, 0.7, 1.9, -0.3);
    const puffs = [0, 1, 2].map(() => add(g, new T.Mesh(new T.SphereGeometry(0.28, 10, 8), new T.MeshStandardMaterial({ color: 0xf6f1e6, transparent: true, opacity: 0.7, roughness: 1 })), 0.7, 3, -0.3));
    anim.push((t2) => puffs.forEach((p, k) => { const f = (t2 * 0.35 + k / 3) % 1; p.position.set(0.7 + f * 0.6, 3.1 + f * 2, -0.3); p.scale.setScalar(0.6 + f * 1.6); p.material.opacity = 0.75 * (1 - f); }));
    [-1.8, 1.8].forEach((x) => add(g, new T.Mesh(new T.SphereGeometry(0.45, 10, 8), M(0x4e7a34)), x, 0.4, 0.6));
    return 3.4;
  }
  function library(g) {
    box(g, 4.2, 0.25, 2.8, 0xd9cba8);
    box(g, 3.8, 1.8, 2.4, 0xefe6d0, 0, 0.25);
    for (let k = 0; k < 6; k++) add(g, new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 1.8, 10), M(0xfffaf0)), -1.6 + k * 0.64, 1.15, 1.35);
    box(g, 4.0, 0.25, 2.7, 0xd6b06a, 0, 2.05);
    roof(g, 4.0, 0.7, 2.4, 0x5d6772, 0, 2.3);
    add(g, new T.Mesh(new T.SphereGeometry(0.8, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x5d6772)), 0, 2.9, -0.3);
    windows(g, 3.8, 0.7, 1.22, 0.4, 3);
    return 3.9;
  }
  function postoffice(g) {
    house(g, 2.2, 1.3, 1.7, 0xeadcbd, 0x3f6b55);
    box(g, 1.6, 0.3, 0.06, 0x7b1e24, 0, 1.0, 0.88);
    add(g, new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.9, 16), M(0xc8302f)), -1.6, 0.45, 0.8);
    add(g, new T.Mesh(new T.SphereGeometry(0.24, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x8f1f1f)), -1.6, 0.9, 0.8);
    const letter = box(g, 0.6, 0.4, 0.04, 0xfffaf0, 0.6, 3.2, 0);
    anim.push((t2) => { letter.position.y = 3.4 + Math.sin(t2 * 1.5) * 0.25; letter.rotation.y = Math.sin(t2 * 0.8) * 0.6; });
    return 3.8;
  }
  function clocktower(g) {
    const sub = new T.Group(); sub.position.set(-1.6, 0, 0.3); g.add(sub); house(sub, 2, 1.2, 1.6, 0xeadcbd, 0xb4583b);
    box(g, 1.3, 5.4, 1.3, 0xe2c393);
    const cap = add(g, new T.Mesh(new T.ConeGeometry(1.15, 2.0, 4), M(0x4d555d)), 0, 6.4, 0); cap.rotation.y = Math.PI / 4;
    add(g, new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.06, 24), M(0xfffaf0)), 0, 4.5, 0.66).rotation.x = Math.PI / 2;
    const hand = new T.Mesh(new T.BoxGeometry(0.05, 0.34, 0.03), M(0x2b2116)); hand.geometry.translate(0, 0.17, 0); add(g, hand, 0, 4.5, 0.71);
    anim.push((t2) => { hand.rotation.z = -t2 * 0.5; });
    box(g, 0.05, 1.0, 0.05, 0x2b2116, 0, 7.3, 0);
    const flag = new T.Mesh(new T.BoxGeometry(0.7, 0.4, 0.03), M(0xd6b06a)); flag.geometry.translate(0.35, 0, 0); add(g, flag, 0.03, 8.05, 0);
    anim.push((t2) => { flag.rotation.y = Math.sin(t2 * 2.4) * 0.35; });
    windows(g, 1.3, 2.4, 0.66, 0, 1);
    return 8.4;
  }
  function garden(g) {
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; add(g, new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.5, 8), M(0xfffaf0)), Math.cos(a) * 0.9, 0.75, Math.sin(a) * 0.9); }
    box(g, 2.2, 0.12, 2.2, 0xd9cba8);
    add(g, new T.Mesh(new T.ConeGeometry(1.3, 1.0, 6), M(0xb4583b)), 0, 2.0, 0);
    [0xe8a0b4, 0xf2d16b, 0xd9506a, 0xc9b6e8, 0xf2d16b, 0xe8a0b4, 0xd9506a, 0xf0e6ff].forEach((c, k) => {
      const a = k / 8 * Math.PI * 2 + 0.3, r = 2.0 + (k % 2) * 0.5;
      add(g, new T.Mesh(new T.SphereGeometry(0.42, 10, 8), M(0x4e7a34)), Math.cos(a) * r, 0.35, Math.sin(a) * r);
      add(g, new T.Mesh(new T.SphereGeometry(0.14, 8, 6), M(c)), Math.cos(a) * r, 0.75, Math.sin(a) * r);
    });
    box(g, 0.06, 1.6, 0.06, 0x2b2116, 2.6, 0, 1.2);
    add(g, new T.Mesh(new T.SphereGeometry(0.18, 12, 8), M(0xffe6a6, 2.2)), 2.6, 1.75, 1.2);
    return 3.0;
  }
  const SCALE = 1.15;
  const placeGroups = PLACES.map((p, i) => {
    const g = new T.Group(), x = toX(p.x), z = toZ(p.y);
    g.position.set(x, hAt(x, z) - 0.05, z);
    g.scale.setScalar(SCALE);
    p.top = p.build(g) * SCALE;
    g.rotation.y = -0.25 + (i % 3) * 0.12;
    g.traverse((o) => { o.userData.place = i; });
    world.add(g);
    return g;
  });

  /* ---------- forests ---------- */
  let seed = 21;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const spots = [];
  for (let tries = 0; spots.length < 1900 && tries < 40000; tries++) {
    const px2 = 20 + rnd() * 1160, py2 = 10 + rnd() * 740, x = toX(px2), z = toZ(py2), h = hAt(x, z);
    const s = Math.hypot(hAt(x + 0.5, z) - hAt(x - 0.5, z), hAt(x, z + 0.5) - hAt(x, z - 0.5));
    if (!insideC(px2, py2) || distTo(COAST, px2, py2) < 14 || distTo(trackD, px2, py2) < 14) continue;
    if (h < WATER + 0.5 || h > 6.2 || s > 1.4) continue;
    if (fbm(px2 / 110 + 5, py2 / 110 + 5, 3) < 0.52 && rnd() > 0.04) continue;
    if (distTo(laneD, px2, py2) < 18) continue;
    if (PLACES.some((p) => Math.hypot(p.x - px2, p.y - py2) < 55)) continue;
    spots.push([x, h, z]);
  }
  const pineGeo = new T.LatheGeometry([[0, 0.05], [0.12, 0.05], [0.12, 0.22], [0.52, 0.3], [0.2, 0.62], [0.42, 0.66], [0.15, 1.0], [0.3, 1.03], [0.0, 1.75]].map(([a, b]) => new T.Vector2(a, b)), 7);
  const roundGeo = new T.IcosahedronGeometry(0.52, 2); { const p = roundGeo.attributes.position; for (let k = 0; k < p.count; k++) { const j = 0.88 + ((k * 7919) % 13) / 13 * 0.24; p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 1.08, p.getZ(k) * j); } roundGeo.computeVertexNormals(); } roundGeo.translate(0, 0.82, 0);
  const forest = (geo2, list, cols) => {
    const m = new T.InstancedMesh(geo2, new T.MeshStandardMaterial({ roughness: 0.85, flatShading: geo2 === pineGeo }), list.length);
    const o = new T.Object3D(), c = new T.Color();
    list.forEach(([x, h, z], k) => {
      const s = 0.7 + rnd() * 0.75;
      o.position.set(x, h - 0.1, z); o.scale.set(s, s * (0.9 + rnd() * 0.5), s); o.rotation.y = rnd() * 6; o.updateMatrix();
      m.setMatrixAt(k, o.matrix); m.setColorAt(k, c.set(cols[Math.floor(rnd() * cols.length)]).multiplyScalar((0.82 + rnd() * 0.3) * (h > 5 ? 0.85 : 1)));
    });
    m.castShadow = m.receiveShadow = true; world.add(m); return m;
  };
  forest(pineGeo, spots.filter((_, k) => k % 3), ["#2b4d27", "#244422", "#30552b", "#38602f"]);
  forest(roundGeo, spots.filter((_, k) => !(k % 3)), ["#4a6e30", "#587a36", "#3d6229", "#6d8238", "#7a8a3e"]);
  tctx.setTransform(TW / 1200, 0, 0, TH / 760, 0, 0);
  spots.forEach(([x, , z]) => {
    const px2 = x * 10 + 600 + 3, py2 = z * 10 + 380 - 2, g3 = tctx.createRadialGradient(px2, py2, 0, px2, py2, 10);
    g3.addColorStop(0, "rgba(20,30,10,.38)"); g3.addColorStop(1, "rgba(20,30,10,0)"); tctx.fillStyle = g3; tctx.fillRect(px2 - 10, py2 - 10, 20, 20);
  });
  landTex.needsUpdate = true;

  /* ---------- the lane: a glowing dashed line on the land, with bridges over the river ---------- */
  const lanePts = dense(LANE, 3).map(([a, b]) => { const x = toX(a), z = toZ(b); return new T.Vector3(x, Math.max(hAt(x, z), WATER + 0.5) + 0.18, z); });
  const laneCurve = new T.CatmullRomCurve3(lanePts), laneLen = laneCurve.getLength();
  const dc = document.createElement("canvas"); dc.width = 64; dc.height = 4;
  { const c = dc.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, 38, 4); }
  const dashTex = new T.CanvasTexture(dc); dashTex.wrapS = T.RepeatWrapping; dashTex.repeat.set(laneLen / 1.3, 1);
  const laneGeo = new T.TubeGeometry(laneCurve, 900, 0.13, 6, false);
  world.add(new T.Mesh(laneGeo, new T.MeshBasicMaterial({ color: 0xfff4d6, map: dashTex, transparent: true, alphaTest: 0.4 })));
  const glowGeo = new T.TubeGeometry(laneCurve, 900, 0.34, 6, false);
  world.add(new T.Mesh(glowGeo, new T.MeshBasicMaterial({ color: 0xffc66e, transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending })));
  for (let k = 1; k < lanePts.length; k++) {   // a stone bridge where the lane meets the river
    const p = lanePts[k];
    if (hAt(p.x, p.z) < WATER && hAt(lanePts[k - 1].x, lanePts[k - 1].z) >= WATER) {
      const q = lanePts[Math.min(lanePts.length - 1, k + 8)], o = lanePts[Math.max(0, k - 4)];
      const b = new T.Mesh(new T.BoxGeometry(1.4, 0.35, 5.2), M(0xb9a684));
      b.position.set((o.x + q.x) / 2, WATER + 0.3, (o.z + q.z) / 2); b.lookAt(q.x, WATER + 0.3, q.z); b.castShadow = b.receiveShadow = true; world.add(b);
    }
  }
  // a little light travelling along the lane
  const gc = document.createElement("canvas"); gc.width = gc.height = 64;
  { const c = gc.getContext("2d"), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,250,230,1)"); r.addColorStop(0.25, "rgba(255,210,120,.7)"); r.addColorStop(1, "rgba(255,180,80,0)"); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }
  const traveller = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gc), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  traveller.scale.setScalar(2.6); traveller.visible = false; world.add(traveller);

  // grandma: soft rounded shapes, cardigan, pleated skirt, curly white hair, glasses and a cane
  const gran = new T.Group(), body = new T.Group(); gran.add(body);
  const GM = {};
  const gm = (c, r = 0.8, extra) => GM[c + "" + r] || (GM[c + "" + r] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, extra)));
  const gp = (parent, geo, mat, x, y, z, sx, sy, sz) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (sx) m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; };
  const lathe = (pts, seg = 28) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg);
  const SKIN = gm(0xeac0a0, 0.65), WOOL = gm(0x7b2a32, 0.95), SKIRT = gm(0x3e4a5c, 0.9), HAIR = gm(0xf1efea, 0.9), SHOE = gm(0x2b211c, 0.5);
  // legs: stockings and low shoes, hinged at the hip
  const leg = (x) => { const g = new T.Group(); g.position.set(x, 0.5, 0);
    gp(g, new T.CylinderGeometry(0.055, 0.045, 0.46, 14), gm(0xc9a892, 0.7), 0, -0.24, 0);
    gp(g, new T.SphereGeometry(0.07, 14, 10), SHOE, 0, -0.47, 0.035, 0.9, 0.55, 1.5);
    body.add(g); return g; };
  const legL = leg(-0.075), legR = leg(0.075);
  // skirt: a soft pleated bell to just below the knee
  const skirtGeo = lathe([[0, 0.98], [0.17, 0.98], [0.2, 0.9], [0.25, 0.7], [0.29, 0.5], [0.3, 0.44], [0, 0.44]], 36);
  { const p = skirtGeo.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), y = p.getY(k), a = Math.atan2(z, x), f = 1 + 0.035 * Math.sin(a * 14) * (1 - (y - 0.44) / 0.54); p.setX(k, x * f); p.setZ(k, z * f); } skirtGeo.computeVertexNormals(); }
  gp(body, skirtGeo, SKIRT, 0, 0, 0);
  // cardigan: rounded torso, a slight stoop, buttons, collar and pockets
  const torso = new T.Group(); torso.position.y = 0.96; torso.rotation.x = 0.12; body.add(torso);
  gp(torso, lathe([[0, 0], [0.2, 0], [0.21, 0.12], [0.2, 0.26], [0.17, 0.36], [0.1, 0.42], [0, 0.43]]), WOOL, 0, 0, 0, 1, 1, 0.82);
  gp(torso, new T.TorusGeometry(0.075, 0.03, 8, 20), gm(0xf3ead6, 0.9), 0, 0.41, 0.01, 1, 1, 0.9).rotation.x = Math.PI / 2;   // lace collar
  gp(torso, lathe([[0.1, 0.43], [0.16, 0.4], [0.23, 0.32], [0.26, 0.22], [0.265, 0.17], [0.25, 0.16]], 32), gm(0xd8c3a0, 0.95, { side: T.DoubleSide }), 0, 0, 0, 1, 1, 0.86);   // knitted shawl
  for (let k = 0; k < 4; k++) gp(torso, new T.SphereGeometry(0.018, 8, 6), gm(0xc9a24a, 0.4, { metalness: 0.6 }), 0, 0.06 + k * 0.08, 0.17);
  [-0.11, 0.11].forEach((x) => gp(torso, new T.BoxGeometry(0.08, 0.06, 0.01), gm(0x744a58, 0.95), x, 0.08, 0.165));
  gp(torso, new T.SphereGeometry(0.012, 6, 6), gm(0x9b2c34, 0.5), 0.1, 0.3, 0.15);   // little brooch
  // arms: sleeve, forearm and hand, hinged at the shoulder
  const arm = (x) => { const g = new T.Group(); g.position.set(x, 0.33, 0); torso.add(g);
    gp(g, new T.CapsuleGeometry(0.05, 0.2, 6, 12), WOOL, 0, -0.14, 0);
    const fore = new T.Group(); fore.position.y = -0.27; fore.rotation.x = -0.35; g.add(fore);
    gp(fore, new T.CapsuleGeometry(0.044, 0.16, 6, 12), WOOL, 0, -0.1, 0);
    gp(fore, new T.SphereGeometry(0.042, 12, 10), SKIN, 0, -0.23, 0.01, 0.9, 1.1, 0.8);
    g.userData.fore = fore; return g; };
  const armL = arm(-0.22), armR = arm(0.22);
  // a walking cane with a crook handle, in her right hand
  const cane = new T.Group(); cane.position.set(0, -0.23, 0.02); cane.rotation.x = 0.35; armR.userData.fore.add(cane);
  gp(cane, new T.CylinderGeometry(0.014, 0.012, 0.66, 8), gm(0x5b3a22, 0.45), 0, -0.33, 0);
  gp(cane, new T.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), gm(0x5b3a22, 0.45), 0.045, 0.0, 0).rotation.z = 0;
  // a handbag over the left arm
  const bag = new T.Group(); bag.position.set(0, -0.12, 0.02); armL.userData.fore.add(bag);
  gp(bag, new T.BoxGeometry(0.15, 0.11, 0.06), gm(0x6b2a22, 0.5), 0, -0.1, 0.03);
  gp(bag, new T.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), gm(0x6b2a22, 0.5), 0, -0.045, 0.03);
  gp(bag, new T.BoxGeometry(0.03, 0.02, 0.01), gm(0xc9a24a, 0.4, { metalness: 0.6 }), 0, -0.07, 0.062);
  // head: face, nose, ears, rosy cheeks, glasses, curly hair set in a bun
  const head = new T.Group(); head.position.set(0, 0.5, 0.03); torso.add(head);
  gp(head, new T.CylinderGeometry(0.045, 0.055, 0.08, 12), SKIN, 0, -0.06, 0);
  gp(head, new T.SphereGeometry(0.12, 24, 18), SKIN, 0, 0.06, 0, 0.95, 1.05, 1);
  gp(head, new T.SphereGeometry(0.022, 10, 8), gm(0xe0ac8a, 0.6), 0, 0.045, 0.118, 1, 0.9, 1.1);          // nose
  [-1, 1].forEach((s) => {
    gp(head, new T.SphereGeometry(0.026, 10, 8), SKIN, s * 0.115, 0.05, -0.005, 0.5, 1, 0.8);              // ears
    gp(head, new T.SphereGeometry(0.03, 10, 8), gm(0xe9a093, 0.7), s * 0.065, 0.02, 0.095, 1, 0.7, 0.5);  // cheeks
    gp(head, new T.SphereGeometry(0.011, 8, 6), gm(0x2a1f1a, 0.3), s * 0.042, 0.08, 0.108);               // eyes
    const lens = gp(head, new T.TorusGeometry(0.03, 0.005, 6, 18), gm(0xb08a4a, 0.3, { metalness: 0.7 }), s * 0.043, 0.08, 0.118); lens.rotation.y = s * 0.15;
  });
  gp(head, new T.CylinderGeometry(0.004, 0.004, 0.025, 4), gm(0xb08a4a, 0.3, { metalness: 0.7 }), 0, 0.08, 0.12).rotation.z = Math.PI / 2;
  gp(head, new T.TorusGeometry(0.018, 0.004, 4, 10, Math.PI), gm(0x9a5a50, 0.6), 0, 0.005, 0.105).rotation.z = Math.PI;   // a small smile
  for (let k = 0; k < 26; k++) {   // soft white curls over the crown
    const a = (k / 26) * Math.PI * 2 * 2.3, rr = 0.04 + (k / 26) * 0.08, y = 0.17 - (k / 26) * 0.09;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr - 0.01;
    if (z > 0.06 && y < 0.12) continue;   // keep the face clear
    gp(head, new T.SphereGeometry(0.04 + (k % 3) * 0.006, 10, 8), HAIR, x, y, z);
  }
  gp(head, new T.SphereGeometry(0.06, 14, 10), HAIR, 0, 0.14, -0.1);   // bun
  body.rotation.x = 0.04;  gran.scale.setScalar(2.6); world.add(gran);
  // where each place sits along the lane (0..1)
  const placeU = PLACES.map((p) => { const x = toX(p.x), z = toZ(p.y); let best = 0, m = 1e9; for (let k = 0; k <= 600; k++) { const q = laneCurve.getPointAt(k / 600), d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < m) { m = d; best = k / 600; } } return best; });
  const walker = { u: placeU[0] - 0.03, step: 0, going: 0, face: 0 };
  const gTan = new T.Vector3();
  function walkTo(i) {
    const back = walker.u <= placeU[i] ? -1 : 1, to = Math.min(0.995, Math.max(0.005, placeU[i] + back * 0.022)), dist = Math.abs(to - walker.u);   // stop on the lane just before the door
    if (dist < 0.002) return;
    if (!window.gsap || calm()) { walker.u = to; need = true; return; }
    walker.going = Math.sign(to - walker.u);
    gsap.to(walker, { u: to, duration: Math.min(5, 1.4 + dist * 9), ease: "sine.inOut", overwrite: true, onComplete: () => { walker.going = 0; } });
  }
  function placeGran(dt) {
    const u = Math.min(0.999, Math.max(0.001, walker.u)), p = laneCurve.getPointAt(u);
    laneCurve.getTangentAt(u, gTan);
    const dir = walker.going || 1, side = 0.55;   // keep to the edge of the lane
    gran.position.set(p.x - gTan.z * side * dir, p.y - 0.14, p.z + gTan.x * side * dir);
    const yaw = Math.atan2(gTan.x * dir, gTan.z * dir);
    let dy = yaw - gran.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); gran.rotation.y += dy * Math.min(1, dt * 8);
    if (walker.going) walker.step += dt * 7.5; else walker.step += (Math.round(walker.step / Math.PI) * Math.PI - walker.step) * Math.min(1, dt * 6);
    const s = Math.sin(walker.step), amp = walker.going ? 0.55 : 0;
    legL.rotation.x = s * amp; legR.rotation.x = -s * amp;
    armL.rotation.x = -s * amp * 0.45 + 0.05; armR.rotation.x = s * amp * 0.35 - 0.2; armL.rotation.z = -0.12; armR.rotation.z = 0.1;
    head.rotation.y = walker.going ? 0 : Math.sin(clock * 0.6) * 0.25; head.rotation.x = walker.going ? 0.08 : 0;
    const bob = walker.going ? Math.abs(Math.cos(walker.step)) * 0.04 : 0;
    gran.position.y += bob; gran.rotation.z = walker.going ? s * 0.04 : 0;
  }

  /* ---------- inside each place: a small furnished room ---------- */
  {
    const rs = new T.Scene(), cam = new T.PerspectiveCamera(55, 2, 0.05, 60), look = new T.Vector3(), spin = [];
    rs.background = new T.Color(0x1a0f0c);
    rs.add(new T.HemisphereLight(0xfff0d8, 0x3a2418, 0.9));
    const lampL = new T.PointLight(0xffc98a, 30, 0, 1.6); lampL.position.set(0, 4.2, -1); rs.add(lampL);
    const winL = new T.DirectionalLight(0xdfeaff, 1.2); winL.position.set(-2, 4, -6); rs.add(winL);
    const cv = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; };
    const wallTex = cv(256, 256, (c, w, h) => { c.fillStyle = "#e8d9bd"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = "rgba(123,30,36,.10)"; c.fillRect(x, 0, 12, h); }
      for (let y = 20; y < h; y += 48) for (let x = 16; x < w; x += 32) { c.fillStyle = "rgba(160,120,60,.22)"; c.beginPath(); c.arc(x + (y % 96 ? 16 : 0), y, 3, 0, 7); c.fill(); } });
    wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping; wallTex.repeat.set(3, 1.4);
    const floorTex = cv(256, 256, (c, w, h) => { for (let y = 0; y < h; y += 32) { c.fillStyle = `hsl(25,${38 + Math.random() * 10}%,${26 + Math.random() * 8}%)`; c.fillRect(0, y, w, 31); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, y + 31, w, 1); c.fillRect((y * 37) % w, y, 1, 32); } });
    floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(3, 3);
    const shell = new T.Group(); rs.add(shell);
    const W2 = 10, H2 = 4.6, D2 = 10;
    const wall = new T.Mesh(new T.BoxGeometry(W2, H2, D2), new T.MeshStandardMaterial({ map: wallTex, side: T.BackSide, roughness: 0.95 })); wall.position.y = H2 / 2; shell.add(wall);
    const floor = new T.Mesh(new T.PlaneGeometry(W2, D2), new T.MeshStandardMaterial({ map: floorTex, roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; shell.add(floor);
    const bx = (p, w, h, d, col, x, y, z, ry) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(col)); m.position.set(x, y, z); if (ry) m.rotation.y = ry; p.add(m); return m; };
    const cy = (p, r1, r2, h, col, x, y, z, seg = 20) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), M(col)); m.position.set(x, y, z); p.add(m); return m; };
    const glow = (p, geo, col, x, y, z) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); p.add(m); return m; };
    bx(shell, W2, 0.9, 0.06, 0x5a3a26, 0, 0.45, -D2 / 2 + 0.04);   // wainscot
    bx(shell, 0.06, 0.9, D2, 0x5a3a26, -W2 / 2 + 0.04, 0.45, 0); bx(shell, 0.06, 0.9, D2, 0x5a3a26, W2 / 2 - 0.04, 0.45, 0);
    // a window on the back wall with soft daylight
    glow(shell, new T.PlaneGeometry(1.8, 1.6), 0xcfe3f0, -2.6, 2.6, -D2 / 2 + 0.05);
    [[0, 0.82, 1.9, 0.08], [0, -0.82, 1.9, 0.08], [-0.92, 0, 0.08, 1.7], [0.92, 0, 0.08, 1.7], [0, 0, 0.05, 1.6], [0, 0, 1.8, 0.05]].forEach(([x, y, w, h]) => bx(shell, w, h, 0.06, 0xf3ead6, -2.6 + x, 2.6 + y, -D2 / 2 + 0.08));
    // a ceiling lamp and a round rug
    cy(shell, 0.01, 0.01, 0.6, 0x222222, 0, 4.3, -1); glow(shell, new T.SphereGeometry(0.14, 12, 10), 0xffe2a8, 0, 3.95, -1); cy(shell, 0.05, 0.42, 0.32, 0x7b1e24, 0, 4.05, -1, 24);
    cy(shell, 2.2, 2.2, 0.02, 0x7b1e24, 0, 0.02, -0.6, 40); cy(shell, 1.9, 1.9, 0.025, 0xc9a24a, 0, 0.02, -0.6, 40); cy(shell, 1.7, 1.7, 0.03, 0x8e2a30, 0, 0.02, -0.6, 40);
    const props = new T.Group(); rs.add(props);
    const table = (x, z, w = 2, d = 1, h = 1) => { bx(props, w, 0.08, d, 0x6b4428, x, h, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(props, 0.08, h, 0.08, 0x5a3a22, x + a * (w / 2 - 0.1), h / 2, z + b * (d / 2 - 0.1))); };
    const shelf = (x, z, ry, fill) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; props.add(g);
      bx(g, 3, 3.4, 0.5, 0x4e321f, 0, 1.7, 0); for (let r = 0; r < 4; r++) { bx(g, 2.9, 0.06, 0.5, 0x6b4428, 0, 0.35 + r * 0.8, 0.02); fill(g, 0.38 + r * 0.8); } return g; };
    const books = (g, y) => { let x = -1.35; while (x < 1.3) { const w = 0.06 + Math.random() * 0.08, h = 0.45 + Math.random() * 0.22; bx(g, w, h, 0.36, [0x7b1e24, 0x1f4d3a, 0x2c3e5c, 0xc9a24a, 0x6b2a22, 0x3d2a1e][Math.floor(Math.random() * 6)], x + w / 2, y + h / 2, 0.1); x += w + 0.01; } };
    const armchair = (x, z, ry, col) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; props.add(g);
      bx(g, 1.1, 0.45, 1, col, 0, 0.35, 0); bx(g, 1.1, 0.9, 0.22, col, 0, 0.8, -0.42); bx(g, 0.18, 0.6, 1, col, -0.5, 0.6, 0); bx(g, 0.18, 0.6, 1, col, 0.5, 0.6, 0); bx(g, 0.9, 0.12, 0.8, 0xf3ead6, 0, 0.62, 0.05); };
    const frame = (x, y, z, w, h, col) => { bx(props, w + 0.12, h + 0.12, 0.05, 0xc9a24a, x, y, z); bx(props, w, h, 0.06, col, x, y, z + 0.01); };
    const plant = (x, z, s = 1) => { cy(props, 0.22 * s, 0.16 * s, 0.4 * s, 0xb5643a, x, 0.2 * s, z); for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.SphereGeometry(0.2 * s, 10, 8), M(0x3f7a36)); m.position.set(x + Math.cos(k) * 0.15 * s, 0.55 * s + (k % 3) * 0.14 * s, z + Math.sin(k) * 0.15 * s); props.add(m); } };
    const BUILD = [
      () => { table(0.6, -3, 2.4, 1); const r = bx(props, 1.6, 1, 0.7, 0x6b3f22, 0.6, 1.54, -3.1); cy(props, 0.3, 0.3, 0.04, 0xf3ead6, 0.25, 1.6, -2.74).rotation.x = Math.PI / 2;
        glow(props, new T.PlaneGeometry(0.6, 0.22), 0xffb347, 1.0, 1.72, -2.74); bx(props, 0.02, 0.2, 0.01, 0x7b1e24, 0.95, 1.72, -2.73); cy(props, 0.008, 0.008, 1.4, 0x777777, 1.25, 2.6, -3.2);
        armchair(-2.4, -1.6, 0.6, 0x7b1e24); frame(2.8, 2.6, -4.94, 1.2, 0.9, 0x2c3e5c); plant(3.6, -3.6); },
      () => { shelf(-3.6, -2, Math.PI / 2, (g, y) => { for (let x = -1.3; x < 1.3; x += 0.06) bx(g, 0.04, 0.5, 0.42, [0x7b1e24, 0xc9a24a, 0x1f4d3a, 0x2c3e5c, 0xe8c27a, 0x111111][Math.floor(Math.random() * 6)], x, y + 0.25, 0.08); });
        shelf(3.6, -2, -Math.PI / 2, (g, y) => { for (let x = -1.3; x < 1.3; x += 0.06) bx(g, 0.04, 0.5, 0.42, [0x7b1e24, 0xc9a24a, 0x1f4d3a, 0x2c3e5c, 0xe8c27a][Math.floor(Math.random() * 5)], x, y + 0.25, 0.08); });
        bx(props, 2.6, 1.05, 0.9, 0x5a3a22, 0.4, 0.52, -3.2); bx(props, 0.9, 0.14, 0.7, 0x2a2a2a, 0.4, 1.12, -3.2);
        const rec = cy(props, 0.3, 0.3, 0.02, 0x111111, 0.4, 1.21, -3.2, 32); spin.push(rec); cy(props, 0.1, 0.1, 0.022, 0x7b1e24, 0.4, 1.215, -3.2).userData.s = 1; spin.push(props.children[props.children.length - 1]);
        frame(0.4, 2.9, -4.94, 1.6, 1, 0xc9a24a); },
      () => { const fp = new T.Group(); fp.position.set(0, 0, -4.6); props.add(fp); bx(fp, 2.6, 2.2, 0.7, 0xb8a68a, 0, 1.1, 0); bx(fp, 1.4, 1.1, 0.72, 0x1a0e0a, 0, 0.75, 0.01); bx(fp, 3, 0.16, 0.9, 0x6b4428, 0, 2.25, 0.05);
        const fire = glow(fp, new T.ConeGeometry(0.35, 0.7, 8), 0xff9a3a, 0, 0.6, 0.15); spin.push(Object.assign(fire, { userData: { flick: 1 } }));
        const fl = new T.PointLight(0xff8a3a, 12, 0, 1.8); fl.position.set(0, 0.9, -3.8); props.add(fl); spin.push(Object.assign(fl, { userData: { flickL: 1 } }));
        const sofa = new T.Group(); sofa.position.set(-3.3, 0, -2); sofa.rotation.y = Math.PI / 2; props.add(sofa);
        bx(sofa, 2.6, 0.5, 1, 0x7d9c86, 0, 0.35, 0); bx(sofa, 2.6, 0.9, 0.25, 0x7d9c86, 0, 0.8, -0.42); bx(sofa, 0.25, 0.65, 1, 0x7d9c86, -1.25, 0.6, 0); bx(sofa, 0.25, 0.65, 1, 0x7d9c86, 1.25, 0.6, 0);
        frame(-1, 3, -4.94, 0.7, 0.9, 0x8a6a4a); frame(0.2, 3.2, -4.94, 0.9, 0.7, 0x5a6a7a); frame(1.4, 2.95, -4.94, 0.6, 0.8, 0x7a5a5a); plant(-3.4, -3.8); armchair(2.6, -2.4, -0.7, 0x7b1e24); },
      () => { shelf(-3.6, -2.2, Math.PI / 2, books); shelf(3.6, -2.2, -Math.PI / 2, books); shelf(1.2, -4.6, 0, books);
        table(-1.4, -2.6, 1.8, 1); bx(props, 0.5, 0.02, 0.36, 0xf6efe0, -1.65, 1.06, -2.6, 0.1); bx(props, 0.5, 0.02, 0.36, 0xf6efe0, -1.15, 1.06, -2.6, -0.1);
        cy(props, 0.02, 0.02, 0.5, 0xc9a24a, -0.75, 1.3, -2.9); cy(props, 0.06, 0.2, 0.18, 0x1f4d3a, -0.75, 1.6, -2.9); },
      () => { bx(props, 5, 1.1, 0.9, 0x5a3a22, 0, 0.55, -2.4); bx(props, 5.1, 0.08, 1, 0x7b5a3a, 0, 1.12, -2.4);
        const ph = new T.Group(); ph.position.set(0, 1.4, -4.9); props.add(ph); bx(ph, 4.4, 2.4, 0.4, 0x4e321f, 0, 0.9, 0);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { bx(ph, 0.48, 0.5, 0.04, 0x2e1d12, -1.9 + c * 0.54, 0.1 + r * 0.56, 0.2); if (Math.random() > 0.35) bx(ph, 0.36, 0.24, 0.05, 0xf6efe0, -1.9 + c * 0.54, 0.02 + r * 0.56, 0.24); }
        cy(props, 0.32, 0.32, 1.3, 0xb01e24, 3.3, 0.65, -3.4); const dome = new T.Mesh(new T.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xb01e24)); dome.position.set(3.3, 1.3, -3.4); props.add(dome); bx(props, 0.4, 0.05, 0.05, 0x111111, 3.3, 1.05, -3.08);
        for (let k = 0; k < 6; k++) bx(props, 0.4, 0.02, 0.26, 0xf6efe0, -1.5 + k * 0.22, 1.18 + k * 0.01, -2.3, k * 0.3); },
      () => { const ck = new T.Group(); ck.position.set(1.4, 2.9, -4.92); props.add(ck); const face = cy(ck, 0.9, 0.9, 0.08, 0xf3ead6, 0, 0, 0, 40); face.rotation.x = Math.PI / 2; const rim2 = cy(ck, 0.98, 0.98, 0.06, 0xc9a24a, 0, 0, -0.02, 40); rim2.rotation.x = Math.PI / 2;
        const hh = bx(ck, 0.06, 0.5, 0.02, 0x1a1a1a, 0, 0.22, 0.06), mh = bx(ck, 0.04, 0.75, 0.02, 0x1a1a1a, 0, 0.34, 0.07); hh.geometry.translate(0, 0, 0); spin.push(Object.assign(mh, { userData: { hand: 1 } }));
        table(-1.2, -2.8, 2.6, 1.1); bx(props, 0.6, 0.3, 0.45, 0x222222, -1.8, 1.2, -2.8); for (let k = 0; k < 4; k++) bx(props, 0.55, 0.12, 0.4, 0xeee6d4, -0.6, 1.1 + k * 0.12, -2.8, k * 0.15);
        for (let k = 0; k < 7; k++) bx(props, 0.6, 0.1, 0.42, 0xeee6d4, 2.8, 0.05 + k * 0.1, -2.2, k * 0.12); plant(-3.6, -4); },
      () => { wall.material.color.set(0xdfe9d4); for (let k = 0; k < 9; k++) plant(-3.6 + (k % 3) * 0.6 + (k > 5 ? 6.6 : 0), -4.2 + Math.floor(k / 3) * 1.1 * (k > 5 ? 0 : 1), 1 + (k % 2) * 0.4);
        const bench = new T.Group(); bench.position.set(0, 0, -3.6); props.add(bench); for (let k = 0; k < 4; k++) bx(bench, 2.4, 0.06, 0.14, 0x8a5a32, 0, 0.6, -0.2 + k * 0.16); bx(bench, 2.4, 0.5, 0.06, 0x8a5a32, 0, 0.95, -0.32); [-1, 1].forEach((s) => bx(bench, 0.08, 0.6, 0.5, 0x2a2a2a, s * 1.1, 0.3, 0));
        for (let k = 0; k < 30; k++) { const m = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), M([0xe85a7a, 0xf3c94a, 0xf6efe0, 0xc06ad0][k % 4])); m.position.set(-4 + Math.random() * 8, 0.5 + Math.random() * 0.6, -4.4 + Math.random() * 0.5); props.add(m); } },
    ];
    room3d = {
      cam, look,
      build(i) { spin.length = 0; props.clear(); wall.material.color.set(0xffffff); BUILD[i](); },
      render(dt, now) {
        spin.forEach((m) => { if (m.userData.flick) m.scale.y = 0.85 + Math.sin(now * 0.02) * 0.1 + Math.random() * 0.08; else if (m.userData.flickL) m.intensity = 10 + Math.random() * 4; else if (m.userData.hand) m.rotation.z -= dt * 0.4; else m.rotation.y += dt * 3; });
        cam.aspect = canvas.clientWidth / canvas.clientHeight; cam.updateProjectionMatrix(); cam.lookAt(look);
        renderer.render(rs, cam);
      },
    };
  }

  /* ---------- the railway and its little steam train ---------- */
  const NT = 900, railPts = [], railTan = [];
  { const base = new T.CatmullRomCurve3(TRACK.map(([a, b]) => new T.Vector3(toX(a), 0, toZ(b))), true, "centripetal");
    for (let k = 0; k < NT; k++) { const p = base.getPointAt(k / NT); p.userData = hAt(p.x, p.z) < WATER + 0.25; p.y = Math.max(hAt(p.x, p.z), WATER + 0.75) + 0.08; railPts.push(p); } }
  const railCurve = new T.CatmullRomCurve3(railPts, true), railLen = railCurve.getLength();
  for (let k = 0; k < NT; k++) railTan.push(railCurve.getTangentAt(k / NT));
  const steel = new T.MeshStandardMaterial({ color: 0x8a8580, metalness: 0.8, roughness: 0.35 });
  [-0.24, 0.24].forEach((o) => {
    const pts = railPts.map((p, k) => new T.Vector3(p.x - railTan[k].z * o, p.y + 0.1, p.z + railTan[k].x * o));
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), NT * 2, 0.035, 5, true), steel); m.castShadow = true; world.add(m);
  });
  { const n = Math.floor(railLen / 0.42), sl = new T.InstancedMesh(new T.BoxGeometry(0.78, 0.08, 0.16), M(0x5a4030), n), o = new T.Object3D();
    const deckList = [];
    for (let k = 0; k < n; k++) { const u = k / n, p = railCurve.getPointAt(u), tg = railCurve.getTangentAt(u); o.position.set(p.x, p.y + 0.04, p.z); o.rotation.set(0, Math.atan2(tg.x, tg.z), 0); o.updateMatrix(); sl.setMatrixAt(k, o.matrix); if (hAt(p.x, p.z) < WATER + 0.25) deckList.push(o.matrix.clone()); }
    sl.castShadow = sl.receiveShadow = true; world.add(sl);
    if (deckList.length) {   // a stone viaduct where the line crosses the river
      const dk = new T.InstancedMesh(new T.BoxGeometry(1.3, 0.5, 0.44), M(0xb5a58a), deckList.length);
      deckList.forEach((mx, k) => { const m2 = mx.clone(); m2.multiply(new T.Matrix4().makeTranslation(0, -0.3, 0)); dk.setMatrixAt(k, m2); });
      dk.castShadow = dk.receiveShadow = true; world.add(dk);
      [0.2, 0.5, 0.8].forEach((f) => { const mx = deckList[Math.floor(deckList.length * f)], pp = new T.Vector3().setFromMatrixPosition(mx);
        const pier = new T.Mesh(new T.CylinderGeometry(0.32, 0.4, pp.y - WATER + 0.6, 10), M(0xa8977c)); pier.position.set(pp.x, (pp.y + WATER) / 2 - 0.5, pp.z); pier.castShadow = true; world.add(pier); });
    }
  }
  const tpart = (g, geo, col, x, y, z, rx) => { const m = new T.Mesh(geo, M(col)); m.position.set(x, y, z); if (rx) m.rotation.x = rx; m.castShadow = true; g.add(m); return m; };
  const wheels = (g, zs, col) => zs.forEach((z) => [-0.3, 0.3].forEach((x) => { const w = tpart(g, new T.CylinderGeometry(0.17, 0.17, 0.07, 14), col, x, 0.2, z); w.rotation.z = Math.PI / 2; }));
  const loco = new T.Group();
  tpart(loco, new T.BoxGeometry(0.62, 0.14, 1.9), 0x1c1c1e, 0, 0.32, 0);                               // frame
  tpart(loco, new T.CylinderGeometry(0.3, 0.3, 1.15, 18), 0x1f4d3a, 0, 0.66, 0.3, Math.PI / 2);         // green boiler
  tpart(loco, new T.CylinderGeometry(0.31, 0.31, 0.12, 18), 0xc9a24a, 0, 0.66, 0.5, Math.PI / 2);       // brass bands
  tpart(loco, new T.CylinderGeometry(0.31, 0.31, 0.12, 18), 0xc9a24a, 0, 0.66, 0.05, Math.PI / 2);
  tpart(loco, new T.CylinderGeometry(0.32, 0.32, 0.16, 18), 0x222224, 0, 0.66, 0.9, Math.PI / 2);       // smokebox
  const chimney = tpart(loco, new T.CylinderGeometry(0.1, 0.07, 0.42, 12), 0x222224, 0, 1.1, 0.72);
  tpart(loco, new T.CylinderGeometry(0.14, 0.14, 0.06, 12), 0x222224, 0, 1.32, 0.72);
  tpart(loco, new T.SphereGeometry(0.11, 12, 8), 0xc9a24a, 0, 0.98, 0.28);                             // dome
  tpart(loco, new T.BoxGeometry(0.66, 0.7, 0.6), 0x7b1e24, 0, 0.82, -0.55);                            // burgundy cab
  tpart(loco, new T.BoxGeometry(0.76, 0.06, 0.72), 0x222224, 0, 1.2, -0.55);                           // cab roof
  tpart(loco, new T.BoxGeometry(0.3, 0.22, 0.02), 0xffe7b0, 0, 0.95, -0.24).material = new T.MeshBasicMaterial({ color: 0xffe2a0 });   // warm cab window
  const lamp = tpart(loco, new T.SphereGeometry(0.07, 10, 8), 0xffe9b8, 0, 0.62, 0.99); lamp.material = new T.MeshBasicMaterial({ color: 0xfff1c8 });
  tpart(loco, new T.ConeGeometry(0.3, 0.3, 4), 0x7b1e24, 0, 0.32, 1.02, Math.PI / 2).rotation.y = Math.PI / 4;   // cow-catcher
  wheels(loco, [0.55, 0.05, -0.5], 0x7b1e24);
  const car = (body) => { const g = new T.Group();
    tpart(g, new T.BoxGeometry(0.6, 0.12, 1.5), 0x1c1c1e, 0, 0.32, 0);
    tpart(g, new T.BoxGeometry(0.62, 0.55, 1.42), body, 0, 0.66, 0);
    tpart(g, new T.BoxGeometry(0.64, 0.12, 1.5), 0xf3ead6, 0, 0.98, 0);
    for (let k = -2; k <= 2; k++) [-0.315, 0.315].forEach((x) => { const w = tpart(g, new T.BoxGeometry(0.02, 0.2, 0.18), 0xffe2a0, x, 0.72, k * 0.26); w.material = new T.MeshBasicMaterial({ color: 0xffe2a0 }); });
    wheels(g, [0.45, -0.45], 0x2a2a2c); return g; };
  const trainCars = [loco, car(0x7b1e24), car(0x1f4d3a)];
  const TS = 1.05, gaps = [0, 1.95, 3.6];
  trainCars.forEach((g) => { g.scale.setScalar(TS); world.add(g); });
  const sc2 = document.createElement("canvas"); sc2.width = sc2.height = 64;
  { const c = sc2.getContext("2d"), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(0.5, "rgba(236,236,236,.55)"); r.addColorStop(1, "rgba(230,230,230,0)"); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }
  const smokeTex = new T.CanvasTexture(sc2);
  const puffs = Array.from({ length: 22 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0, color: 0xe9e6e2 })); s.userData.life = 1; world.add(s); return s; });
  let trainD = railLen * 0.62, puffClock = 0, puffI = 0;
  const cpos = new T.Vector3();
  function runTrain(dt) {
    trainD = (trainD + dt * 3.2) % railLen;
    trainCars.forEach((g, k) => {
      const u = (((trainD - gaps[k] * TS) % railLen) + railLen) % railLen / railLen, p = railCurve.getPointAt(u), tg = railCurve.getTangentAt(u);
      g.position.set(p.x, p.y - 0.02, p.z); g.rotation.set(-Math.asin(Math.max(-1, Math.min(1, tg.y))) * 0.9, Math.atan2(tg.x, tg.z), 0, "YXZ");
    });
    puffClock += dt;
    if (puffClock > 0.16) {
      puffClock = 0; const s = puffs[puffI++ % puffs.length];
      chimney.getWorldPosition(cpos); world.worldToLocal(cpos);
      s.position.set(cpos.x, cpos.y + 0.35, cpos.z); s.userData.life = 0; s.userData.vx = (Math.random() - 0.5) * 0.3; s.userData.vz = (Math.random() - 0.5) * 0.3;
    }
    puffs.forEach((s) => { const d = s.userData; if (d.life >= 1) { s.material.opacity = 0; return; }
      d.life = Math.min(1, d.life + dt / 2.6); s.position.x += (d.vx + 0.35) * dt; s.position.z += d.vz * dt; s.position.y += dt * (1.1 - d.life * 0.6);
      s.scale.setScalar(0.45 + d.life * 2.1); s.material.opacity = 0.85 * Math.sin(Math.min(1, d.life * 1.15) * Math.PI) * (1 - d.life * 0.4); });
  }
  runTrain(0);

  /* ---------- clouds ---------- */
  const cc = document.createElement("canvas"); cc.width = 256; cc.height = 160;
  { const c = cc.getContext("2d");
    for (let k = 0; k < 22; k++) { const x = 40 + Math.random() * 176, y = 60 + Math.random() * 50 - Math.abs(x - 128) * 0.15, r = 18 + Math.random() * 30;
      const g2 = c.createRadialGradient(x, y, 0, x, y, r); g2.addColorStop(0, "rgba(255,255,255,.9)"); g2.addColorStop(0.6, "rgba(240,244,248,.5)"); g2.addColorStop(1, "rgba(230,236,242,0)"); c.fillStyle = g2; c.fillRect(0, 0, 256, 160); } }
  const cloudTex = new T.CanvasTexture(cc); cloudTex.colorSpace = T.SRGBColorSpace;
  const clouds = [[22, 15, -21, 13], [-6, 10, -7, 8], [-34, 12, 12, 9]].map(([x, y, z, s], k) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.85 }));
    sp.position.set(x, y, z); sp.scale.set(s, s * 0.62, 1); sp.userData.x = x; world.add(sp); return sp;
  });

  /* ---------- pins (HTML, so they're real links) ---------- */
  pinsBox.innerHTML = PLACES.map((p, i) => `<a class="mm-pin" href="${p.href}" data-i="${i}" aria-label="${p.name}: ${p.sub}. Press once to fly there, again to go in.">
      <span class="mm-pin-label">${p.name}</span>
      <svg class="mm-pin-head" viewBox="0 0 32 42" aria-hidden="true"><path d="M16 41C16 41 3 25.5 3 15.5A13 13 0 0 1 29 15.5C29 25.5 16 41 16 41Z"/><circle cx="16" cy="15.5" r="5.2"/></svg></a>`).join("");
  const pins = [...pinsBox.querySelectorAll(".mm-pin")];
  const pinWorld = PLACES.map((p, i) => new T.Vector3(placeGroups[i].position.x, placeGroups[i].position.y + p.top + 0.6, placeGroups[i].position.z));

  /* ---------- camera rig ---------- */
  const rig = { tx: 0, ty: 3, tz: 0, r: 120, pol: 0.82, az: 0.3 };
  const home = { tx: 0, ty: 3, tz: 0, r: 120, pol: 0.82, az: 0.3 };
  let drag = 0, active = -1, need = true, visible = false, clock = 0, last = performance.now(), travel = 0, down = null;
  // fit the whole model (mountain tops, pins and the bottom of the block) inside the view, clear of the panel
  const fitPts = [];
  for (let i = 0; i < pos.count; i += 7) fitPts.push(new T.Vector3(pos.getX(i), Math.max(pos.getY(i), WATER), pos.getZ(i)));
  COAST.forEach(([px, py], k) => { if (!(k % 6)) fitPts.push(new T.Vector3((px - 600) / 10, BASE - 1.5, (py - 380) / 10)); });
  pinWorld.forEach((p) => fitPts.push(p.clone().add(new T.Vector3(0, 3, 0))));
  const fv = new T.Vector3(), right = new T.Vector3(), upv = new T.Vector3();
  function bounds(s) {
    const sp = Math.sin(s.pol), cp = Math.cos(s.pol);
    camera.position.set(s.tx + s.r * sp * Math.sin(s.az), s.ty + s.r * cp, s.tz + s.r * sp * Math.cos(s.az));
    camera.lookAt(s.tx, s.ty, s.tz); camera.updateMatrixWorld();
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of fitPts) { fv.copy(p).project(camera); a = Math.min(a, fv.x); b = Math.max(b, fv.x); c = Math.min(c, fv.y); d = Math.max(d, fv.y); }
    return [a, b, c, d];
  }
  function fitHome(L, TOPB) {
    const R = 0.99, B = -0.97;
    Object.assign(home, { tx: 0, ty: 3, tz: 0 });
    for (let it = 0; it < 5; it++) {
      let lo = 30, hi = 700;
      for (let k = 0; k < 26; k++) { home.r = (lo + hi) / 2; const [a, b, c, d] = bounds(home); if (a >= L && b <= R && c >= B && d <= TOPB) hi = home.r; else lo = home.r; }
      home.r = hi;
      const [a, b, c, d] = bounds(home);
      const cx = (a + b) / 2 - (L + R) / 2, cy = (c + d) / 2 - (B + TOPB) / 2;
      const halfH = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * home.r, halfW = halfH * camera.aspect;
      right.setFromMatrixColumn(camera.matrixWorld, 0); upv.setFromMatrixColumn(camera.matrixWorld, 1);
      home.tx += right.x * cx * halfW + upv.x * cy * halfH; home.ty += right.y * cx * halfW + upv.y * cy * halfH; home.tz += right.z * cx * halfW + upv.z * cy * halfH;
    }
    home.r *= 1.01;   // a little room for the gentle sway
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix();
    let L = -0.97;
    if (getComputedStyle(panel).position === "absolute") L = -1 + 2 * (panel.getBoundingClientRect().right - canvas.getBoundingClientRect().left - 10) / w;
    let TOPB = 0.95;   // keep the whole island below the heading when it sits over the map
    const head = root.querySelector(".mm-head");
    if (head && getComputedStyle(head).position === "absolute") TOPB = Math.min(0.95, 1 - 2 * (head.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 8) / h);
    fitHome(L, TOPB);
    if (active < 0) { const keep = { pol: rig.pol, az: rig.az, r: rig.r }; Object.assign(rig, home); if (introOn) Object.assign(rig, keep); }
    need = true;
  }  const tmp = new T.Vector3();
  function place() {
    const az = rig.az + drag + (calm() ? 0 : Math.sin(clock * 0.12) * 0.05);
    const sp = Math.sin(rig.pol), cp = Math.cos(rig.pol);
    camera.position.set(rig.tx + rig.r * sp * Math.sin(az), rig.ty + rig.r * cp, rig.tz + rig.r * sp * Math.cos(az));
    camera.lookAt(rig.tx, rig.ty, rig.tz);
    camera.updateMatrixWorld();
  }
  function placePins() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    pins.forEach((pin, i) => {
      tmp.copy(pinWorld[i]); tmp.y = tmp.y * world.scale.y + world.position.y;
      tmp.project(camera);
      pin.style.transform = `translate(${((tmp.x + 1) / 2 * w).toFixed(1)}px, ${((1 - tmp.y) / 2 * h).toFixed(1)}px)`;
    });
  }

  function focus(i) {
    const g = placeGroups[i];
    active = i;
    root.classList.add("is-zoomed");
    panel.querySelector(".mm-overview").hidden = false;
    pins.forEach((p, k) => p.classList.toggle("is-active", k === i));
    show(i); walkTo(i);
    rig.az += drag; drag = 0;
    const to = { tx: g.position.x, ty: g.position.y + 1.5, tz: g.position.z, r: canvas.clientWidth < 640 ? 48 : 42, pol: 0.86, az: 0.3 + (g.position.x / W) * 0.4 };
    if (window.gsap && !calm()) gsap.to(rig, { ...to, duration: 1.7, ease: "power3.inOut", overwrite: true });
    else Object.assign(rig, to);
    need = true; loop();
  }
  function unfocus() {
    active = -1;
    root.classList.remove("is-zoomed");
    panel.querySelector(".mm-overview").hidden = true;
    pins.forEach((p) => p.classList.remove("is-active"));
    rig.az += drag; drag = 0;
    if (window.gsap && !calm()) gsap.to(rig, { ...home, duration: 1.5, ease: "power3.inOut", overwrite: true });
    else Object.assign(rig, home);
    need = true; loop();
  }
  const pick = (i, from) => { if (active === i) visit(i, from); else focus(i); };
  pinsBox.addEventListener("click", (e) => { const p = e.target.closest(".mm-pin"); if (!p) return; e.preventDefault(); pick(+p.dataset.i, p); });
  route.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) focus(+b.dataset.i); });
  panel.querySelector(".mm-prev").addEventListener("click", () => focus(active < 0 ? shown : (active + 6) % 7));
  panel.querySelector(".mm-next").addEventListener("click", () => focus(active < 0 ? shown : (active + 1) % 7));
  panel.querySelector(".mm-overview").addEventListener("click", unfocus);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && active >= 0) unfocus(); });
  pins.forEach((p, i) => {
    p.addEventListener("pointerenter", () => { placeGroups[i].userData.hover = 1; });
    p.addEventListener("pointerleave", () => { placeGroups[i].userData.hover = 0; });
  });

  // drag sideways to turn the model; a tap on a building works like its pin
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, d: drag, moved: false }; });
  canvas.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 6) down.moved = true;
    if (down.moved) { drag = Math.max(-0.7, Math.min(0.7, down.d - dx / canvas.clientWidth * 1.6)); root.classList.add("has-dragged"); need = true; loop(); }
  });
  const up = (e) => {
    if (down && !down.moved && e.type === "pointerup") {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(placeGroups, true)[0];
      if (hit) pick(hit.object.userData.place, pins[hit.object.userData.place]);
      else if (active >= 0) unfocus();
    }
    down = null;
  };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", up);

  /* ---------- running: only while the map is on screen ---------- */
  let raf = 0;
  const ticker = window.gsap && gsap.ticker;
  function loop() { if (ticker) { need = true; return; } if (!raf && visible) raf = requestAnimationFrame(frame); }
  const onScreen = () => { const r = stage.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; };
  if (ticker) ticker.add(() => { if ((need || introOn || drag || walker.going || !calm()) && onScreen()) frame(performance.now()); });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = performance.now(); loop(); }, { rootMargin: "120px" }).observe(stage);
  addEventListener("resize", () => { resize(); if (active >= 0) focus(active); else loop(); });
  let introOn = false;
  function frame(now) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    const moving = !calm();
    if (moving) {
      clock += dt;
      dashTex.offset.x -= dt * 0.9;
      ripTex.offset.x += dt * 0.012; ripTex.offset.y += dt * 0.006;
      travel = (travel + dt / 26) % 1;
      const p = laneCurve.getPointAt(travel); traveller.position.set(p.x, p.y + 0.35, p.z);
      traveller.material.opacity = Math.min(1, Math.min(travel, 1 - travel) * 20);
      clouds.forEach((c, k) => { c.position.x = c.userData.x + Math.sin(clock * 0.05 + k * 1.7) * 6; });
      anim.forEach((f) => f(clock)); runTrain(dt);
      placeGroups.forEach((g) => { const pop = g.userData.pop === undefined ? 1 : g.userData.pop, s = SCALE * pop * (g.userData.hover ? 1.14 : 1); g.scale.setScalar(introOn ? s : g.scale.x + (s - g.scale.x) * 0.15); });
    }
    if (drag && active < 0 && !down) { drag *= 0.99; if (Math.abs(drag) < 0.002) drag = 0; }
    placeGran(dt); place(); placePins();
    renderer.shadowMap.needsUpdate = introOn || frames++ % 30 === 0;
    if (inside) room3d.render(dt, now); else renderer.render(scene, camera);
    need = false;
    if (moving || introOn || drag) loop();
  }

  /* ---------- the entrance: the block rises, the mountains grow, the lane is drawn ---------- */
  if (/[?&]conv=/.test(location.search)) window.__mmRender = () => { need = true; frame(performance.now()); return 1; };   // used by the wireframe exporter
  resize(); Object.assign(rig, home);
  if (window.gsap && !calm()) {
    const fullIdx = laneGeo.index.count, glowIdx = glowGeo.index.count, lp = { t: 0 };
    const heads = pins.map((p) => p.querySelector(".mm-pin-head")), labels = pins.map((p) => p.querySelector(".mm-pin-label")).filter(Boolean);
    const cards = [".mm-panel-top", ".mm-title", ".mm-sub", ".mm-text"].map((s) => panel.querySelector(s));
    const bars = [...route.querySelectorAll("button")], goDot = panel.querySelector(".mm-go svg"), goText = panel.querySelector(".mm-go span"), nav = panel.querySelector(".mm-nav");
    const how = root.querySelector(".mm-how");
    // the starting pose: the island is sunk and flat, seen from high up and turned away
    world.scale.y = 0.02; world.position.y = -16;
    laneGeo.setDrawRange(0, 0); glowGeo.setDrawRange(0, 0);
    placeGroups.forEach((g) => { g.userData.pop = 0; });
    gran.visible = false;
    clouds.forEach((c) => { c.userData.op = c.material.opacity; c.material.opacity = 0; });
    gsap.set(pins, { opacity: 0 });
    gsap.set(panel, { opacity: 0, y: 40, clipPath: "inset(100% 0% 0% 0% round 20px)" });
    gsap.set(cards, { opacity: 0, y: 16, filter: "blur(6px)" });
    gsap.set(bars, { scaleX: 0, transformOrigin: "0 50%" });
    gsap.set([goText, nav], { opacity: 0, x: -10 }); gsap.set(goDot, { scale: 0 });
    if (how) gsap.set(how, { opacity: 0, y: 10, filter: "blur(4px)" });
    rig.r = home.r * 1.75; rig.pol = 0.38; rig.az = home.az - 1.9;
    const intro = gsap.timeline({ paused: true, onStart: () => { introOn = true; root.classList.add("mm-live"); loop(); }, onComplete: () => { introOn = false; } })
      // the camera sweeps round and down while the island rises out of the dusk
      .to(rig, { r: () => home.r, pol: home.pol, az: home.az, duration: 3.8, ease: "power3.inOut" }, 0)
      .to(world.position, { y: 0, duration: 2.2, ease: "expo.out" }, 0.15)
      .to(world.scale, { y: 1, duration: 2.4, ease: "elastic.out(1, 0.75)" }, 0.5)
      .to(clouds.map((c) => c.material), { opacity: (k) => clouds[k].userData.op, duration: 2, stagger: 0.3 }, 1.2)
      .to(how || {}, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "power3.out" }, 0.4)
      // the seven places pop up one after another along the lane
      .to(placeGroups.map((g) => g.userData), { pop: 1, duration: 0.8, stagger: 0.22, ease: "back.out(2.6)" }, 1.7)
      // the lane draws itself from the first stop to the last, pins dropping as it passes
      .to(lp, { t: 1, duration: 2.2, ease: "power1.inOut", onUpdate: () => { laneGeo.setDrawRange(0, Math.floor(fullIdx * lp.t / 3) * 3); glowGeo.setDrawRange(0, Math.floor(glowIdx * lp.t / 3) * 3); } }, 2.1)
      .to(pins, { opacity: 1, duration: 0.4, stagger: 0.3 }, 2.2)
      .fromTo(heads, { y: -40, scale: 0.4 }, { y: 0, scale: 1, duration: 0.9, stagger: 0.3, ease: "bounce.out" }, 2.2)
      .fromTo(labels, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.3 }, 2.5)
      // grandma pops out onto the lane with a little hop
      .add(() => { gran.visible = true; }, 3.7)
      .fromTo(gran.scale, { x: 0, y: 0, z: 0 }, { x: 2.6, y: 2.6, z: 2.6, duration: 0.7, ease: "back.out(3)" }, 3.7)
      // the guide card unfolds, then fills in line by line
      .to(panel, { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.1, ease: "expo.out" }, 2.6)
      .to(cards, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, stagger: 0.09, ease: "power3.out" }, 2.9)
      .to(bars, { scaleX: 1, duration: 0.45, stagger: 0.07, ease: "power2.out" }, 3.3)
      .to(goDot, { scale: 1, duration: 0.6, ease: "back.out(3)" }, 3.7)
      .to([goText, nav], { opacity: 1, x: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, 3.75)
      .add(() => { gsap.set([panel, ...cards], { clearProps: "clipPath,filter" }); });
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger: stage, start: "top 75%", once: true, onEnter: () => intro.play() });
    else intro.play();
  } else root.classList.add("mm-live");  loop();
})();
