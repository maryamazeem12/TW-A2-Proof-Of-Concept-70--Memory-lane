/* =========================================================
   Memory Lane — ABOUT page: the quote becomes an evening lane.
   A front door swings open onto a warm hallway, with lamps, a
   cobbled path, stars, drifting leaves and music from inside.
   Goes with css/about-doorway.css. To switch off, remove both
   lines from about.html.
   ========================================================= */
(() => {
  const section = document.querySelector(".section.quote");
  if (!section) return;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
  const scatter = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;   /* fixed "random" places */

  /* the sky: stars, one shooting star and leaves drifting down */
  const sky = `<div class="dw-sky" aria-hidden="true">
    ${times(70, i => `<i class="dw-star" style="left:${(scatter(i) * 100).toFixed(1)}%;top:${(scatter(i + 90) * 62).toFixed(1)}%;--s:${(1 + scatter(i + 7) * 1.8).toFixed(1)}px;animation-delay:-${(scatter(i + 3) * 5).toFixed(1)}s"></i>`)}
    <i class="dw-shoot"></i>
    ${times(14, i => `<i class="dw-leaf" style="left:${(scatter(i + 200) * 100).toFixed(1)}%;--t:${(9 + scatter(i + 5) * 8).toFixed(1)}s;--x:${(scatter(i + 11) * 160 - 80).toFixed(0)}px;--c:${["#C9793A", "#A8482F", "#D9A441"][i % 3]};animation-delay:-${(scatter(i + 33) * 14).toFixed(1)}s"></i>`)}
  </div>`;

  /* the house front */
  const bricks = times(10, row => times(14, col => {
    const x = 350 + col * 22 + (row % 2) * 11, y = 74 + row * 20;
    return `<rect x="${x}" y="${y}" width="20" height="18" rx="1.5" fill="${["#5A2C2C", "#663230", "#4E2628"][(row + col * 2) % 3]}"/>`;
  }));
  const arch = times(11, i => `<path d="M435 122A65 65 0 0 1 447 122" transform="rotate(${-90 + i * 18} 500 150)" fill="none"/>`);
  const stonework = times(11, i => {
    const a = (180 + i * 16.36) * Math.PI / 180, b = (180 + (i + .9) * 16.36) * Math.PI / 180;
    const p = (r, t) => `${(500 + Math.cos(t) * r).toFixed(1)} ${(150 + Math.sin(t) * r).toFixed(1)}`;
    return `<path d="M${p(62, a)}L${p(82, a)}A82 82 0 0 1 ${p(82, b)}L${p(62, b)}Z" fill="${i % 2 ? "#D8C6A4" : "#C4AF8B"}"/>`;
  });
  const lantern = x => `<g class="dw-lamp"><circle class="dw-halo" cx="${x}" cy="158" r="34" fill="url(#dw-halo)"/>
    <path d="M${x} 134v8M${x - 9} 142h18" stroke="#B8934E" stroke-width="3" fill="none"/>
    <path d="M${x - 9} 144h18l-4 28h-10Z" fill="url(#dw-glass)" stroke="#2A1A10" stroke-width="2"/>
    <path d="M${x} 144v28" stroke="#2A1A10" stroke-width="1.4"/><path d="M${x - 7} 174h14" stroke="#B8934E" stroke-width="3"/></g>`;
  const vine = (x, side) => `<g class="dw-vine" style="transform-origin:${x}px 250px">
    <path d="M${x} 252C${x - side * 26} 200 ${x + side * 14} 160 ${x - side * 4} 116S${x + side * 10} 82 ${x + side * 30} 72" fill="none" stroke="#3E5232" stroke-width="3"/>
    ${times(46, i => { const t = i / 46, y = 250 - t * 178, px = x + Math.sin(t * 8) * 10 * side + (t > .8 ? (t - .8) * 130 * side : 0) + (scatter(i) - .5) * 24;
      return `<ellipse cx="${px.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="3.4" transform="rotate(${(i * 71) % 180} ${px.toFixed(1)} ${y.toFixed(1)})" fill="${["#48633A", "#5C7A46", "#35492C"][i % 3]}"/>` + (i % 7 === 3 ? `<circle cx="${(px + 4).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="4" fill="#C9586E"/><circle cx="${(px + 4).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="1.5" fill="#F4C7A8"/>` : ""); })}
  </g>`;
  const cobbles = times(6, row => {
    const y = 262 + row * 8 + row * row * .9, half = 70 + row * 34, n = 6 + row;
    return times(n, i => `<ellipse cx="${(500 - half + (i + .5) * (2 * half / n) + (row % 2) * 6).toFixed(1)}" cy="${y.toFixed(1)}" rx="${(half / n * .9).toFixed(1)}" ry="${(3 + row * .9).toFixed(1)}" fill="${["#4C4658", "#5A5266", "#3E394A"][(i + row) % 3]}"/>`);
  });
  const skyline = (x, w, h) => `<path d="M${x} 262V${262 - h}l${w / 2} -26l${w / 2} 26V262Z" fill="#171330"/>` +
    times(2, i => `<rect class="dw-window" x="${x + 14 + i * (w - 40)}" y="${272 - h}" width="12" height="15" fill="#F2B95C" style="animation-delay:-${(scatter(x + i) * 6).toFixed(1)}s"/>`);

  const door = `<div class="dw-street" aria-hidden="true">
  <svg viewBox="0 0 1000 310" preserveAspectRatio="xMidYMax meet">
    <defs>
      <linearGradient id="dw-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#173F3C"/><stop offset=".45" stop-color="#2C6A61"/><stop offset="1" stop-color="#1B4A45"/></linearGradient>
      <linearGradient id="dw-hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3A8"/><stop offset=".6" stop-color="#EBA75A"/><stop offset="1" stop-color="#9A5A30"/></linearGradient>
      <linearGradient id="dw-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC978" stop-opacity=".5"/><stop offset="1" stop-color="#FFC978" stop-opacity="0"/></linearGradient>
      <linearGradient id="dw-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0BE"/><stop offset="1" stop-color="#E89A3A"/></linearGradient>
      <radialGradient id="dw-halo"><stop offset="0" stop-color="#FFC978" stop-opacity=".38"/><stop offset="1" stop-color="#FFC978" stop-opacity="0"/></radialGradient>
    </defs>
    ${skyline(20, 92, 66)}${skyline(128, 74, 92)}${skyline(232, 88, 52)}${skyline(690, 80, 60)}${skyline(786, 96, 96)}${skyline(900, 84, 56)}
    ${[-440, -330, -212, -110, 1010, 1122, 1240, 1346].map((x, i) => skyline(x, 74 + (i % 3) * 11, 54 + (i * 37) % 48)).join("")}
    <path d="M-900 262H1900V310H-900Z" fill="#221C34"/>
    <g>${bricks}</g>
    <path d="M336 76L500 22L664 76Z" fill="#2E2236"/>
    <path d="M336 76L500 22L664 76" fill="none" stroke="#B89A6A" stroke-width="4"/>
    <g>${stonework}</g>
    <path d="M426 150H438V252H426ZM562 150H574V252H562Z" fill="#CDB995"/>

    <g class="dw-inside">
      <path d="M438 252V150A62 62 0 0 1 562 150V252Z" fill="url(#dw-hall)"/>
      <path d="M470 252L482 204H530L546 252Z" fill="#8A3E36"/><path d="M482 252L490 206H522L532 252Z" fill="none" stroke="#E3B86B" stroke-width="1.4"/>
      <rect x="520" y="140" width="22" height="28" fill="#FBF1DC" stroke="#7A4A22" stroke-width="3"/><circle cx="531" cy="150" r="5" fill="#7A5A48"/><path d="M524 166q7-14 14 0Z" fill="#7A5A48"/>
      <rect x="497" y="128" width="16" height="20" fill="#FBF1DC" stroke="#7A4A22" stroke-width="2.4"/>
      <path d="M492 204H548V210H492ZM498 210V236M542 210V236" fill="#6A3A1E" stroke="#6A3A1E" stroke-width="3"/>
      <rect x="504" y="178" width="34" height="26" rx="10" fill="#5A2C1C"/><circle cx="515" cy="191" r="7" fill="#C9A259"/><path d="M525 186h9M525 191h9M525 196h9" stroke="#E3B86B" stroke-width="1.6"/>
    </g>

    <g class="dw-door">
      <path d="M438 252V150A62 62 0 0 1 562 150V252Z" fill="url(#dw-wood)"/>
      <path d="M459 252V97M479 252V89M500 252V88M521 252V89M541 252V97" stroke="#0E2A28" stroke-width="1.4" opacity=".7"/>
      <path d="M452 160h40v34h-40ZM508 160h40v34h-40ZM452 204h40v36h-40ZM508 204h40v36h-40Z" fill="none" stroke="#86B3A4" stroke-width="2" opacity=".55"/>
      <path d="M460 142A40 40 0 0 1 540 142Z" fill="url(#dw-glass)" stroke="#D8C6A4" stroke-width="3"/><path d="M500 142V102M500 142L472 114M500 142L528 114" stroke="#8A6A3A" stroke-width="2"/>
      <circle cx="540" cy="200" r="5" fill="#E3B86B"/><rect x="486" y="150" width="28" height="6" rx="2" fill="#C9A259"/>
    </g>

    <path d="M420 252H580L586 262H414Z" fill="#CDB995"/><path d="M414 262H586V268H414Z" fill="#8E7C60"/>
    <g>${cobbles}</g>
    <path class="dw-spill" d="M438 262H562L660 310H340Z" fill="url(#dw-spill)"/>
    ${vine(386, 1)}${vine(614, -1)}
    ${lantern(404)}${lantern(596)}
    <g class="dw-notes">${times(9, i => `<g transform="translate(${482 + (i % 3) * 18} 182)"><text class="dw-note" style="--x:${(i % 2 ? 1 : -1) * (60 + scatter(i) * 150)}px;--y:${-70 - scatter(i + 4) * 90}px;animation-delay:${(.9 + i * .65).toFixed(2)}s" font-size="${18 + (i % 3) * 5}">${i % 2 ? "♫" : "♪"}</text></g>`)}</g>
    ${times(16, i => `<circle class="dw-fly" cx="${(180 + scatter(i + 60) * 640).toFixed(0)}" cy="${(150 + scatter(i + 61) * 140).toFixed(0)}" r="1.8" fill="#FFE59A" style="animation-delay:-${(scatter(i) * 7).toFixed(1)}s;animation-duration:${(5 + scatter(i + 2) * 5).toFixed(1)}s"/>`)}
  </svg></div>`;

  section.insertAdjacentHTML("afterbegin", sky);
  section.insertAdjacentHTML("beforeend", door);
  section.classList.add("dw-night");

  /* ---------- the words come out of the door ---------- */
  const street = section.querySelector(".dw-street"), inside = section.querySelector(".dw-inside");
  const block = section.querySelector("blockquote");
  const extras = [".quote-mark", ".swoosh", "p.script"].map(s => section.querySelector(s)).filter(Boolean);
  if (!block || calm() || !window.IntersectionObserver || !block.animate) return section.classList.add("dw-open");

  /* take over from the page's usual reveals */
  [block, ...extras, ...extras.map(e => e.closest("[data-reveal]"))].forEach(e => e?.removeAttribute("data-reveal"));
  block.removeAttribute("data-split");
  block.classList.remove("split");
  const spoken = block.textContent.replace(/\s+/g, " ").trim();
  block.setAttribute("aria-label", spoken);
  const words = [];
  const wrap = (node, into) => node.childNodes.forEach(child => {
    if (child.nodeType !== 3) { const copy = child.cloneNode(false); into.append(copy); return wrap(child, copy); }
    child.textContent.split(/(\s+)/).forEach(part => {
      if (!part.trim()) return into.append(part && " ");
      const word = document.createElement("span");
      word.className = "dw-word";
      word.setAttribute("aria-hidden", "true");
      word.textContent = part;
      into.append(word);
      words.push(word);
    });
  });
  const rebuilt = document.createDocumentFragment();
  wrap(block, rebuilt);
  block.replaceChildren(rebuilt);
  section.classList.add("dw-hide");

  let running = [];
  const shut = () => {
    section.classList.remove("dw-open");
    running.forEach(a => a.cancel());
    running = [];
  };
  const open = () => {
    shut();
    section.classList.add("dw-open");
    const door = inside.getBoundingClientRect();
    const from = { x: door.left + door.width / 2, y: door.top + door.height * .55 };
    words.forEach((word, i) => {
      const box = word.getBoundingClientRect();
      const x = from.x - (box.left + box.width / 2), y = from.y - (box.top + box.height / 2);
      const side = i % 2 ? 1 : -1;
      running.push(word.animate([
        { translate: `${x}px ${y}px`, scale: .08, rotate: `${side * 16}deg`, opacity: 0, textShadow: "0 0 14px #FFD58A" },
        { opacity: 1, offset: .18 },
        { translate: `${x * .45 + side * 70}px ${y * .62}px`, scale: .7, rotate: `${-side * 8}deg`, textShadow: "0 0 18px #FFC56A", offset: .55 },
        { translate: "0px -6px", scale: 1.06, rotate: "0deg", offset: .86 },
        { translate: "0px 0px", scale: 1, rotate: "0deg", opacity: 1, textShadow: "0 2px 12px rgba(5, 8, 24, .7)" }
      ], { duration: 1700, delay: 900 + i * 170, easing: "cubic-bezier(.3, .6, .3, 1)", fill: "both" }));
    });
    const landed = 900 + words.length * 170 + 1300;
    extras.forEach((el, i) => running.push(el.animate([{ opacity: 0, translate: "0 16px" }, { opacity: 1, translate: "0 0" }], { duration: 900, delay: landed + i * 180, easing: "ease-out", fill: "both" })));
  };

  /* it plays each time the section comes into view; a click on the house shuts or reopens the door */
  let inView = false;
  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio > .55 && !inView) { inView = true; open(); }
    else if (!entry.isIntersecting && inView) { inView = false; shut(); }
  }, { threshold: [0, .55] }).observe(section);
  street.addEventListener("click", () => section.classList.contains("dw-open") ? shut() : open());
})();
