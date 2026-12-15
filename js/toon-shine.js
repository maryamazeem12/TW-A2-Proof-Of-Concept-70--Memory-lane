/* =========================================================
   Home hero — gives the cartoon girl and Grandma a rounded,
   "3D animated film" look: shading, glossy eyes, hair strands,
   fabric weave and a warm glow behind them.
   It only adds to the drawing in index.html, once, on load.
   Delete its <script> line to get the flat drawing back.
   ========================================================= */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";

  function start() {
    const svg = document.querySelector(".hero-toon .toon-svg");
    if (!svg || !svg.querySelector(".tn-girl")) return;
    const defs = svg.querySelector("defs");
    const gran = svg.querySelector(".tn-gran"), girl = svg.querySelector(".tn-girl");
    const make = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      if (parent) parent.appendChild(n);
      return n;
    };
    const after = (node, added) => node.parentNode.insertBefore(added, node.nextSibling);
    const all = (sel) => Array.from(svg.querySelectorAll(sel));
    let ids = 0, seed = 11;
    const rand = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

    const radial = (stops, at = {}) => {
      const id = "tn-3d-" + (++ids);
      const g = make("radialGradient", Object.assign({ id }, at), defs);
      stops.forEach(([o, c, a]) => make("stop", { offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a }, g));
      return `url(#${id})`;
    };
    const clipTo = (shape) => {
      const id = "tn-3dclip-" + (++ids);
      const copy = shape.cloneNode(false);
      copy.removeAttribute("class");
      make("clipPath", { id }, defs).appendChild(copy);
      return `url(#${id})`;
    };
    const softCache = {};
    const soft = (c) => softCache[c] || (softCache[c] = radial([[0, c, 1], [0.55, c, 0.55], [1, c, 0]]));
    const patch = (parent, [cx, cy, rx, ry, colour, opacity]) => make("ellipse", { cx, cy, rx, ry, fill: soft(colour), opacity }, parent);

    /* ---------- A warm golden glow behind the two of them ---------- */
    const halo = make("ellipse", { cx: 475, cy: 330, rx: 290, ry: 230, fill: radial([[0, "#ffdc9a", 0.6], [0.55, "#ffb45e", 0.22], [1, "#ffb45e", 0]]), "pointer-events": "none" });
    gran.parentNode.insertBefore(halo, gran);

    /* ---------- Shapes: lit from the upper left, darker towards the lower right ---------- */
    // flat colour in the drawing : [highlight, main, shadow]
    const LOOK = {
      "#fbd9c1": ["#ffe9d6", "#f8cbac", "#d98f74"], // Grandma's skin
      "#fcdcc2": ["#ffecda", "#fbcdae", "#e09577"], // girl's skin
      "#f4f1ee": ["#ffffff", "#ece7e3", "#a79d99"], // white curls
      "#7b4a2b": ["#b0713f", "#74401f", "#35180a"], // brown hair
      "#8a5532": ["#c4844d", "#85491f", "#4a230d"], // fringe
      "#8d6a9f": ["#b995cb", "#855c9a", "#4a2d5c"], // Grandma's dress
      "#f3c6bd": ["#ffe6df", "#f2b6ac", "#c4736d"], // shawl
      "#7fa7a0": ["#aed4cc", "#6f9d95", "#395f59"], // blanket
      "#f2d99b": ["#fff0c4", "#efcf7e", "#bb934a"], // blanket squares
      "#f2a65a": ["#ffcb86", "#f59a41", "#ba5b17"], // girl's dress
      "#c8504a": ["#ff8a7d", "#c63b37", "#751818"], // shoes
      "#e58f86": ["#ffbcb0", "#e2807a", "#a4443f"], // slippers
      "#e8707a": ["#ff9fa8", "#e65766", "#9d2638"], // bows
      "#d9a05b": ["#f6c981", "#d49043", "#8d561d"]  // cushion
    };
    Object.entries(LOOK).forEach(([flat, [light, mid, dark]]) => {
      const paint = radial([[0, light], [0.52, mid], [1, dark]], { cx: 0.36, cy: 0.3, r: 0.82 });
      all(`.tn-gran [fill="${flat}"], .tn-girl [fill="${flat}"]`).forEach((node) => {
        node.setAttribute("fill", paint);
        node.dataset.flat = flat;
        // hard outlines become a soft edge
        const edged = node.hasAttribute("stroke") ? node : node.parentNode.closest("g[stroke]");
        if (edged) { edged.setAttribute("stroke", dark); edged.setAttribute("stroke-opacity", "0.45"); edged.setAttribute("stroke-width", "1.2"); }
      });
    });
    const painted = (flat) => all(`[data-flat="${flat}"]`);
    const shapesIn = (flat) => painted(flat).flatMap((n) => (n.tagName === "g" ? Array.from(n.children) : [n]));

    /* ---------- Faces: soft shadows and highlights ---------- */
    function face(skin, patches) {
      if (!skin) return;
      const g = make("g", { "clip-path": clipTo(skin), "pointer-events": "none" });
      patches.forEach((p) => patch(g, p));
      after(skin, g);
    }
    face(gran.querySelector('ellipse[rx="52"]'), [
      [564, 183, 56, 20, "#9a5a45", 0.45], [618, 245, 24, 48, "#b8654c", 0.5], [564, 291, 36, 14, "#b8654c", 0.4],
      [546, 206, 24, 15, "#fff6ea", 0.75], [564, 245, 6, 10, "#fff6ea", 0.9], [533, 247, 12, 7, "#fff6ea", 0.6],
      [534, 253, 17, 13, "#f0736a", 0.35], [594, 253, 17, 13, "#f0736a", 0.35]
    ]);
    face(girl.querySelector('ellipse[rx="45"]'), [
      [371, 248, 50, 18, "#a85c43", 0.45], [415, 292, 20, 40, "#c06b4f", 0.45], [371, 332, 30, 11, "#c06b4f", 0.35],
      [353, 262, 20, 13, "#fff6ea", 0.75], [371, 295, 5, 8, "#fff6ea", 0.95], [350, 297, 11, 7, "#fff6ea", 0.55],
      [345, 302, 16, 11, "#f26f68", 0.4], [398, 302, 16, 11, "#f26f68", 0.4]
    ]);

    /* ---------- Hair ---------- */
    // little curls on each of Grandma's white puffs
    shapesIn("#f4f1ee").filter((n) => n.tagName === "circle").forEach((c) => {
      const cx = +c.getAttribute("cx"), cy = +c.getAttribute("cy"), r = +c.getAttribute("r");
      const g = make("g", { fill: "none", "stroke-linecap": "round", "pointer-events": "none" });
      for (let i = 0; i < 6; i++) {
        const rr = r * rand(0.35, 0.85), a = rand(0, 6.28), b = a + rand(1.2, 2.6);
        make("path", {
          d: `M${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}A${rr} ${rr} 0 0 1 ${cx + Math.cos(b) * rr} ${cy + Math.sin(b) * rr}`,
          stroke: i % 2 ? "#ffffff" : "#bcb2ad", "stroke-width": rand(0.8, 1.7).toFixed(1), opacity: 0.8
        }, g);
      }
      after(c, g);
    });
    // glossy strands in the girl's brown hair
    [...shapesIn("#7b4a2b"), ...shapesIn("#8a5532")].forEach((shape) => {
      const box = shape.getBBox();
      if (!box.width) return;
      const g = make("g", { "clip-path": clipTo(shape), fill: "none", "stroke-linecap": "round", "pointer-events": "none" });
      const mid = box.x + box.width / 2;
      for (let i = 0; i < 34; i++) {
        const side = i % 2 ? 1 : -1;
        const x0 = mid + rand(-0.18, 0.18) * box.width, y0 = box.y + rand(-0.05, 0.25) * box.height;
        const x1 = mid + side * rand(0.2, 0.55) * box.width, y1 = y0 + rand(0.3, 0.9) * box.height;
        make("path", { d: `M${x0} ${y0}Q${mid + side * box.width * rand(0.4, 0.6)} ${y0 + box.height * 0.12} ${x1} ${y1}`,
          stroke: ["#d99b62", "#b5743f", "#3d1c0a"][i % 3], "stroke-width": rand(0.6, 1.3).toFixed(1), opacity: rand(0.3, 0.65).toFixed(2) }, g);
      }
      patch(g, [box.x + box.width * 0.36, box.y + box.height * 0.2, box.width * 0.24, box.height * 0.09, "#ffe0b8", 0.7]); // shine
      after(shape, g);
    });

    /* ---------- Big glossy eyes ---------- */
    function eyes(root, iris, rim) {
      const paint = radial([[0, "#0c0503"], [0.45, "#160a05"], [0.6, iris], [0.86, rim], [1, "#1a0b04"]]);
      root.querySelectorAll(".tn-pupil").forEach((p) => {
        const ball = p.querySelector("circle");
        ball.setAttribute("fill", paint);
        const x = +ball.getAttribute("cx"), y = +ball.getAttribute("cy"), r = +ball.getAttribute("r");
        make("path", { d: `M${x - r * 0.55} ${y + r * 0.45}Q${x} ${y + r * 0.9} ${x + r * 0.55} ${y + r * 0.45}`, fill: "none", stroke: "#ffcf9a", "stroke-width": 1.1, opacity: 0.8, "stroke-linecap": "round" }, p);
      });
    }
    eyes(gran, "#6f8f9c", "#3c5663"); // soft blue-grey
    eyes(girl, "#a8662a", "#5e3411"); // warm hazel
    const girlOpen = girl.querySelector(".tn-girl-open");
    make("path", { d: "M347 279l-5-3M350 275l-3.500-4.500M355 272l-1.500-5M396 279l5-3M393 275l3.500-4.500M388 272l1.500-5", fill: "none", stroke: "#2d160a", "stroke-width": 1.6, "stroke-linecap": "round" }, girlOpen);

    // a shine on the lower lip
    const mouth = girl.querySelector(".tn-girl-mouth");
    if (mouth) make("path", { d: "M366 322q5 2.500 11 0", fill: "none", stroke: "#ffc0b5", "stroke-width": 2, "stroke-linecap": "round", opacity: 0.85 }, mouth);

    /* ---------- Fabric weave ---------- */
    const weave = make("pattern", { id: "tn-3d-weave", width: 6, height: 6, patternUnits: "userSpaceOnUse" }, defs);
    make("path", { d: "M0 1.500h3M3 4.500h3", stroke: "#fff", "stroke-width": 1, opacity: 0.16 }, weave);
    make("path", { d: "M3 1.500h3M0 4.500h3", stroke: "#3a1020", "stroke-width": 1, opacity: 0.16 }, weave);
    ["#8d6a9f", "#f3c6bd", "#7fa7a0", "#f2d99b", "#f2a65a", "#d9a05b"].forEach((flat) => {
      shapesIn(flat).forEach((shape) => {
        const copy = shape.cloneNode(false);
        copy.removeAttribute("class"); copy.removeAttribute("data-flat"); copy.removeAttribute("stroke");
        copy.setAttribute("fill", "url(#tn-3d-weave)");
        copy.setAttribute("pointer-events", "none");
        after(shape, copy);
      });
    });

    /* ---------- Sleeves get a rounded highlight ---------- */
    [["#8d6a9f", "#c3a2d4"], ["#f2a65a", "#ffd29a"]].forEach(([flat, light]) => {
      all(`.tn-gran path[stroke="${flat}"], .tn-girl path[stroke="${flat}"]`).forEach((arm) => {
        const shine = arm.cloneNode(false);
        shine.setAttribute("stroke", light);
        shine.setAttribute("stroke-width", "7");
        shine.setAttribute("opacity", "0.65");
        shine.setAttribute("transform", "translate(-2 -4)");
        after(arm, shine);
      });
    });

    /* ---------- A few sparkles in the air ---------- */
    [[262, 232, 9], [318, 178, 6], [468, 196, 7], [676, 214, 10], [702, 330, 6], [250, 352, 7]].forEach(([x, y, s], i) => {
      const star = make("path", { d: `M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`, class: "tn-spark", fill: "#ffe7ae" }, svg);
      star.style.animationDelay = (i * 0.55) + "s";
    });
  }

  document.addEventListener("DOMContentLoaded", start);
})();
