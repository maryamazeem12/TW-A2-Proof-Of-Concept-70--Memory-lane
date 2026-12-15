/* =========================================================
   Memory Lane — MEMORY DIARY banner: draws the flower
   branches. Goes with css/diary-branches.css.
   ========================================================= */
(() => {
  const hero = document.querySelector(".diary-hero");
  if (!hero) return;
  const NS = "http://www.w3.org/2000/svg";
  const make = (parent, tag, attrs) => {
    const node = document.createElementNS(NS, tag);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    parent.appendChild(node);
    return node;
  };

  const art = document.createElement("div");
  art.className = "dg-art";
  art.setAttribute("aria-hidden", "true");
  hero.prepend(art);

  // one branch, drawn twice (the right one is mirrored by the stylesheet)
  function branch(side, start) {
    const svg = make(art, "svg", { class: "dg-branch " + side, viewBox: "0 0 300 600" });
    const sway = make(svg, "g", { class: "dg-sway" });
    if (side === "right") sway.style.animationDelay = "-4s";
    const stems = [
      { d: "M 30 600 C 10 450 120 380 90 260 C 70 180 110 110 175 60", leaves: 13, size: 1, at: start },
      { d: "M 45 560 C 110 520 150 450 240 430 C 270 422 285 400 290 375", leaves: 7, size: .72, at: start + .7 },
      { d: "M 72 340 C 120 320 150 270 205 262", leaves: 5, size: .62, at: start + 1.3 }
    ];
    stems.forEach((s) => {
      const stem = make(sway, "path", { class: "dg-stem", d: s.d, pathLength: 1 });
      stem.style.animationDelay = s.at + "s";
      const total = stem.getTotalLength();
      for (let i = 0; i < s.leaves; i++) {
        const k = (i + 1) / (s.leaves + .6);
        const p = stem.getPointAtLength(total * k), q = stem.getPointAtLength(Math.min(total, total * k + 2));
        const angle = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + (i % 2 ? 46 : -46);
        const len = (46 - k * 20) * s.size;
        const holder = make(sway, "g", { transform: `translate(${p.x} ${p.y}) rotate(${angle})` });
        const leaf = make(holder, "path", { class: "dg-leaf", d: `M 0 0 C ${len * .3} ${-len * .34} ${len * .75} ${-len * .26} ${len} 0 C ${len * .75} ${len * .26} ${len * .3} ${len * .34} 0 0 M 2 0 H ${len * .8}` });
        leaf.style.animationDelay = s.at + .4 + k * 2.2 + "s";
      }
      const tip = stem.getPointAtLength(total);
      const holder = make(sway, "g", { transform: `translate(${tip.x} ${tip.y})` });
      [[0, 0, 4.5], [-9, 5, 3], [3, -9, 3]].forEach(([cx, cy, r], i) => {
        const bud = make(holder, "circle", { class: "dg-bud", cx, cy, r });
        bud.style.animationDelay = s.at + 2.8 + i * .15 + "s";
      });
    });
  }
  branch("left", .4);
  branch("right", .7);
})();
