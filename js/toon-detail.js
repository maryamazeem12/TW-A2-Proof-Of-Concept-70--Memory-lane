/* =========================================================
   Home hero — finishing touches that make the drawing look more
   lifelike: strands of hair, soft light and shadow on the faces,
   deeper eyes and lips, creases and weave in the clothes.
   It only adds to the picture in index.html, once, on load.
   ========================================================= */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";

  function start() {
    const svg = document.querySelector(".hero-toon .toon-svg");
    if (!svg) return;
    const defs = svg.querySelector("defs");
    const $ = (s) => svg.querySelector(s);
    const make = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      if (parent) parent.appendChild(n);
      return n;
    };
    const after = (node, added) => node.parentNode.insertBefore(added, node.nextSibling);

    // the same "random" every visit
    let seed = 7;
    const rand = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

    let ids = 0;
    const clipTo = (shape) => {
      const id = "tn-clip-" + (++ids);
      const copy = shape.cloneNode(false);
      copy.removeAttribute("class");
      make("clipPath", { id }, defs).appendChild(copy);
      return `url(#${id})`;
    };
    // a soft round patch of colour, used for shadows and highlights
    const soft = {};
    const soften = (colour) => {
      if (!soft[colour]) {
        const id = "tn-soft-" + (++ids);
        const g = make("radialGradient", { id }, defs);
        [[0, 1], [0.55, 0.55], [1, 0]].forEach(([o, a]) => make("stop", { offset: o, "stop-color": colour, "stop-opacity": a }, g));
        soft[colour] = `url(#${id})`;
      }
      return soft[colour];
    };
    const patch = (parent, [cx, cy, rx, ry, colour, opacity, turn]) =>
      make("ellipse", Object.assign({ cx, cy, rx, ry, fill: soften(colour), opacity }, turn ? { transform: `rotate(${turn} ${cx} ${cy})` } : {}), parent);

    /* ---------- Skin: light from the lamp on the left, shadow on the right ---------- */
    function shadeFace(fill, patches) {
      const skin = $(`path[fill="url(#${fill})"]`);
      if (!skin) return;
      const g = make("g", { "clip-path": clipTo(skin), "pointer-events": "none" });
      patches.forEach((p) => patch(g, p));
      after(skin, g);
    }
    const DARK = "#8a4a32", LIGHT = "#fff0dc", ROSE = "#d0685a";
    shadeFace("tn-skin-g", [
      [603, 232, 28, 62, DARK, 0.6], [561, 281, 34, 16, DARK, 0.45], [561, 172, 52, 20, DARK, 0.5], // sides, jaw, under the hair
      [545, 218, 15, 11, DARK, 0.34], [577, 218, 15, 11, DARK, 0.34],                           // eye sockets
      [567, 238, 6, 15, DARK, 0.36], [561, 249, 11, 4, DARK, 0.4], [561, 272, 12, 4, DARK, 0.35], // nose and under the lip
      [551, 193, 26, 13, LIGHT, 0.6], [559, 232, 3.5, 15, LIGHT, 0.75], [536, 233, 13, 7, LIGHT, 0.55, -18], [560, 275, 9, 5, LIGHT, 0.4],
      [538, 243, 14, 10, ROSE, 0.28], [585, 243, 12, 10, ROSE, 0.22]
    ]);
    shadeFace("tn-skin-k", [
      [406, 280, 22, 50, DARK, 0.5], [372, 322, 28, 11, DARK, 0.35], [372, 230, 42, 17, DARK, 0.45],
      [357, 270, 13, 10, DARK, 0.26], [388, 270, 13, 10, DARK, 0.26],
      [377, 285, 4.5, 11, DARK, 0.28], [372, 294, 9, 3.5, DARK, 0.3], [372, 313, 10, 3.5, DARK, 0.3],
      [362, 248, 20, 12, LIGHT, 0.6], [371, 281, 3, 12, LIGHT, 0.8], [351, 285, 11, 6, LIGHT, 0.55, -18], [372, 315, 7, 4, LIGHT, 0.4]
    ]);
    // the chin casts a shadow on the neck
    svg.querySelectorAll('path[fill="url(#tn-neck)"]').forEach((neck) => {
      const b = neck.getBBox();
      const g = make("g", { "clip-path": clipTo(neck) });
      patch(g, [b.x + b.width / 2, b.y + b.height * 0.36, b.width * 0.8, b.height * 0.36, "#5e2c1c", 0.75]);
      after(neck, g);
    });

    /* ---------- Hair, strand by strand ---------- */
    function strands(shape, count, colours, strength = 1) {
      const b = shape.getBBox();
      if (!b.width) return;
      const g = make("g", { "clip-path": clipTo(shape), fill: "none", "stroke-linecap": "round", "pointer-events": "none" });
      const mid = b.x + b.width * 0.5;
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        const x0 = mid + rand(-0.2, 0.2) * b.width, y0 = b.y + rand(-0.06, 0.28) * b.height;
        const x1 = mid + side * rand(0.18, 0.56) * b.width, y1 = y0 + rand(0.25, 0.85) * b.height;
        const cx = mid + side * rand(0.3, 0.62) * b.width, cy = y0 + rand(-0.04, 0.2) * b.height;
        const wave = side * rand(-7, 7);
        make("path", {
          d: `M${x0} ${y0}C${cx} ${cy} ${x1 + wave} ${(cy + y1) / 2} ${x1} ${y1}`,
          stroke: colours[Math.floor(rand(0, colours.length))],
          "stroke-width": rand(0.4, 1).toFixed(2), opacity: (rand(0.3, 0.75) * strength).toFixed(2)
        }, g);
      }
      after(shape, g);
    }
    Array.from(svg.querySelectorAll('[fill="url(#tn-silver)"]')).forEach((s) => strands(s, s.tagName === "ellipse" ? 24 : 70, ["#ffffff", "#ffffff", "#b9b1aa", "#8e857f"]));
    Array.from(svg.querySelectorAll('[fill="url(#tn-brown)"]')).forEach((s) => strands(s, 60, ["#b07a4c", "#8e5a32", "#3a1c0b", "#2a1307"], 0.7));

    /* ---------- Eyes and lips ---------- */
    const eyeGrad = (id, inner, outer) => {
      const g = make("radialGradient", { id }, defs);
      [[0, inner], [0.7, inner], [1, outer]].forEach(([o, c]) => make("stop", { offset: o, "stop-color": c }, g));
    };
    eyeGrad("tn-iris-g", "#7d6150", "#2b1a10");
    eyeGrad("tn-iris-k", "#8a5528", "#2a1405");
    svg.querySelectorAll('circle[fill="#5a3a24"]').forEach((c) => c.setAttribute("fill", "url(#tn-iris-g)"));
    svg.querySelectorAll('circle[fill="#6b4224"]').forEach((c) => c.setAttribute("fill", "url(#tn-iris-k)"));

    const girlEyes = $(".tn-girl-open"), granEyes = $(".tn-gran-open");
    if (girlEyes) {
      // eyelid crease and lashes
      make("path", { d: "M349 265.500q9-6 17-.5M379 265q9-5.500 17 .5", fill: "none", stroke: "#a8644a", "stroke-width": 1, opacity: 0.75, "stroke-linecap": "round" }, girlEyes);
      make("path", { d: "M348 271.500l-3.500-2.500M350.500 268.500l-2.500-3.500M354 266.500l-1.500-3.500M396.500 271.500l3.500-2.500M394 268l2.500-3.500M390.500 266l1.500-3.500", fill: "none", stroke: "#2d160a", "stroke-width": 1, "stroke-linecap": "round" }, girlEyes);
      make("path", { d: "M351 275.500q7 3.500 13 0M381 275.500q7 3.500 13 0", fill: "none", stroke: "#a8644a", "stroke-width": 0.8, opacity: 0.7 }, girlEyes);
    }
    if (granEyes) make("path", { d: "M537 213q8-5 15-.5M570 212.500q8-4.500 15 .5", fill: "none", stroke: "#99624a", "stroke-width": 1.1, opacity: 0.75, "stroke-linecap": "round" }, granEyes);

    const lips = $(".tn-girl-mouth");
    if (lips) make("path", { d: "M365 308.500q7 3 14 0", fill: "none", stroke: "#f0a79a", "stroke-width": 1.6, opacity: 0.75, "stroke-linecap": "round" }, lips);

    /* ---------- Clothes: weave, then creases ---------- */
    const weave = make("pattern", { id: "tn-weave", width: 5, height: 5, patternUnits: "userSpaceOnUse" }, defs);
    make("path", { d: "M0 1h2.500M2.500 3.500H5", stroke: "#fff", "stroke-width": 0.9, opacity: 0.13 }, weave);
    make("path", { d: "M2.500 1H5M0 3.500h2.500", stroke: "#000", "stroke-width": 0.9, opacity: 0.2 }, weave);
    ["tn-cardigan", "tn-sweater", "tn-skirt", "tn-jeans"].forEach((fill) => {
      svg.querySelectorAll(`path[fill="url(#${fill})"]`).forEach((cloth) => {
        const copy = cloth.cloneNode(false);
        copy.removeAttribute("class");
        copy.setAttribute("fill", "url(#tn-weave)");
        after(cloth, copy);
      });
    });

    function creases(selector, patches) {
      const base = $(selector);
      if (!base) return;
      const g = make("g", { "clip-path": clipTo(base), "pointer-events": "none" });
      patches.forEach((p) => patch(g, p));
      after(base.nextSibling || base, g);
    }
    creases('.tn-girl-top path[fill="url(#tn-sweater)"]', [
      [418, 420, 28, 75, "#4a2804", 0.65], [372, 356, 40, 16, "#4a2804", 0.55], [352, 430, 8, 36, "#4a2804", 0.45, 24], [344, 385, 18, 34, "#ffe2a8", 0.55, 12]
    ]);
    creases('.tn-gran-top path[fill="url(#tn-cardigan)"]', [
      [632, 420, 30, 85, "#22040a", 0.7], [563, 462, 70, 18, "#22040a", 0.6], [505, 385, 18, 55, "#e0798a", 0.4, 12]
    ]);
    creases(".tn-shawl > path:nth-of-type(2)", [
      [640, 370, 32, 65, "#3d2a12", 0.35], [562, 320, 24, 55, "#3d2a12", 0.2], [505, 345, 22, 55, "#fff3da", 0.5, 28], [530, 395, 8, 30, "#3d2a12", 0.22, -35], [600, 380, 7, 36, "#3d2a12", 0.22, 30]
    ]);
  }

  document.addEventListener("DOMContentLoaded", start);
})();
