/* =========================================================
   Memory Lane — SETTINGS page: makes the pop-up storybook look
   real. A bound book with thick pages and a ribbon, pages that
   curl as they turn, paper grain and light on every cut-out,
   shadows on the page, dust in the lamp light and paper pieces
   that flutter out. Loaded after js/settings-popup.js; goes with
   css/settings-popup-real.css. To switch off, remove both lines
   from settings.html.
   ========================================================= */
(() => {
  const view = document.querySelector(".sc-window"), svg = view?.querySelector("svg"), scene = svg?.querySelector(".pb-scene");
  if (!scene) return;
  const stage = view.parentNode;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
  const make = (tag, attrs) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    return node;
  };
  view.classList.add("rp");

  /* paper grain: a small tile of speckles and fibres */
  const tile = document.createElement("canvas");
  tile.width = tile.height = 96;
  const t = tile.getContext("2d");
  for (let i = 0; i < 1500; i++) {
    t.fillStyle = Math.random() < .5 ? `rgba(70,40,20,${rnd(.04, .2)})` : `rgba(255,252,240,${rnd(.06, .28)})`;
    t.fillRect(rnd(0, 96), rnd(0, 96), rnd(.6, 1.6), rnd(.6, 1.6));
  }
  for (let i = 0; i < 70; i++) {
    const x = rnd(0, 96), y = rnd(0, 96);
    t.strokeStyle = `rgba(90,60,30,${rnd(.05, .14)})`;
    t.beginPath(); t.moveTo(x, y); t.quadraticCurveTo(x + rnd(-5, 5), y + rnd(-5, 5), x + rnd(-9, 9), y + rnd(-9, 9)); t.stroke();
  }
  svg.querySelector("defs").insertAdjacentHTML("beforeend",
    `<pattern id="rp-grain" patternUnits="userSpaceOnUse" width="48" height="48"><image href="${tile.toDataURL()}" width="48" height="48"/></pattern>
     <linearGradient id="rp-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".34"/><stop offset=".45" stop-color="#FFF6DC" stop-opacity="0"/><stop offset="1" stop-color="#1C0618" stop-opacity=".34"/></linearGradient>
     <linearGradient id="rp-leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E2A3C"/><stop offset="1" stop-color="#420F1E"/></linearGradient>
     <linearGradient id="rp-beam" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#FFE6B0" stop-opacity=".2"/><stop offset="1" stop-color="#FFE6B0" stop-opacity="0"/></linearGradient>
     <radialGradient id="rp-vignette" cx=".5" cy=".52" r=".68"><stop offset=".55" stop-color="#0A0210" stop-opacity="0"/><stop offset="1" stop-color="#0A0210" stop-opacity=".62"/></radialGradient>`);

  /* the bound book: leather cover, a thick block of pages, printed lines and a ribbon */
  const lines = side => times(4, i => {
    const y = 236 + i * 6;
    return side < 0 ? `<path d="M${34 - i * 3} ${y - 3}Q70 ${y - 8} 108 ${y + 2}"/>` : `<path d="M132 ${y + 2}Q170 ${y - 8} ${206 + i * 3} ${y - 3}"/>`;
  });
  scene.insertAdjacentHTML("beforebegin",
    `<g class="rp-book">
       <path d="M0 252H240V288H0Z" fill="#4A2616"/>
       ${times(12, i => `<path d="M-6 ${254 + i * 3}Q${50 + (i * 37) % 90} ${251 + i * 3 + (i % 3) * 2} 130 ${255 + i * 3}T246 ${253 + i * 3}" fill="none" stroke="${i % 3 ? "#2A120A" : "#8A5230"}" stroke-width="${i % 4 ? .7 : 1.4}" opacity=".7"/>`)}
       <path d="M0 252H240" stroke="#B87A48" stroke-width="1.4" opacity=".7"/>
       <ellipse cx="124" cy="277" rx="116" ry="10" fill="#0C0306" opacity=".55"/>
       <path d="M2 266L19 227Q70 215 120 233Q170 215 221 227L238 266Q180 260 120 282Q60 260 2 266Z" fill="url(#rp-leather)" stroke="#2A0812" stroke-width="1"/>
       <path d="M8 265Q64 256 120 277Q176 256 232 265" fill="none" stroke="#D8AE5C" stroke-width="1" stroke-dasharray="4 2"/>
       <path d="M3 265l13-3-9-9ZM237 265l-13-3 9-9Z" fill="#D8AE5C"/>
       ${times(5, i => `<path d="M${12 - i * .8} ${258 + i * 2.2}Q68 ${249 + i * 2.2} 120 ${267 + i * 2.2}Q172 ${249 + i * 2.2} ${228 + i * .8} ${258 + i * 2.2}" fill="none" stroke="${i % 2 ? "#C9AE7C" : "#F3E3C0"}" stroke-width="1.6"/>`)}
       <path d="M12 256L26 224Q74 216 120 232V266Q68 248 12 256Z" fill="url(#pb-left)"/>
       <path d="M228 256L214 224Q166 216 120 232V266Q172 248 228 256Z" fill="url(#pb-right)"/>
       <path d="M12 256L26 224Q74 216 120 232V266Q68 248 12 256ZM228 256L214 224Q166 216 120 232V266Q172 248 228 256Z" fill="url(#rp-grain)"/>
       <g fill="none" stroke="#8C6E48" stroke-opacity=".38" stroke-width="1" stroke-dasharray="9 3 14 3 6 3">${lines(-1)}${lines(1)}</g>
       <path d="M120 232Q117 248 120 266" stroke="#5A3A22" stroke-opacity=".55" stroke-width="2.4" fill="none"/>
       <path class="rp-ribbon" d="M122 250Q134 262 130 274L134 286L129 282L125 287Q129 270 120 254Z" fill="#B8243C"/>
     </g>`);

  const burst = make("g", { class: "rp-burst" }), leaves = make("g", { class: "rp-leaves" });
  svg.append(leaves, burst);
  svg.insertAdjacentHTML("beforeend",
    `<g class="rp-air">
       <path class="rp-beam" d="M-10 -10H92L214 262H62Z" fill="url(#rp-beam)"/>
       ${times(16, i => `<circle class="rp-mote" cx="${(30 + i * 37) % 200 + 20}" cy="${(70 + i * 53) % 170 + 50}" r="${(.6 + (i % 3) * .4).toFixed(1)}" fill="#FFE9BC" style="animation-delay:-${(i * 1.3).toFixed(1)}s; animation-duration:${9 + (i % 5) * 2}s"/>`)}
       <rect width="240" height="288" fill="url(#rp-vignette)"/>
     </g>`);

  /* ---------- every cut-out gets grain, light, an edge and a shadow on the page ---------- */
  const cutouts = () => {
    scene.querySelectorAll('[stroke="#FFF4DC"]').forEach(shape => {
      shape.setAttribute("stroke", "#D8C096");
      shape.setAttribute("stroke-width", ".45");
      if (shape.hasAttribute("fill-opacity")) return;          /* the glass jar stays clear */
      let after = shape;
      ["url(#rp-light)", "url(#rp-grain)"].forEach(fill => {
        const skin = shape.cloneNode(false);
        ["stroke", "stroke-width", "class"].forEach(name => skin.removeAttribute(name));
        skin.setAttribute("fill", fill);
        after.after(skin);
        after = skin;
      });
    });
    scene.querySelectorAll(".pb-up").forEach(piece => {
      const base = parseFloat(piece.style.transformOrigin.split(" ")[1]), box = piece.getBBox();
      if (!box.width || base - (box.y + box.height) > 30) return;   /* things in the sky cast none */
      const shadow = make("ellipse", { class: "rp-shadow", cx: box.x + box.width / 2 + 4, cy: base + 1, rx: Math.min(92, box.width * .5), ry: 4.5, fill: "#2A1408" });
      shadow.style.animationDelay = piece.style.getPropertyValue("--delay");
      piece.before(shadow);
    });
  };

  /* ---------- pages that lift, curl and fall across the spine ---------- */
  const leafPath = (p, width, lift) => {
    const angle = Math.PI * p, tail = Math.max(0, angle - Math.sin(angle) * .75);   /* the loose edge lags behind */
    const x = 120 + Math.cos(tail) * width, mx = 120 + Math.cos(angle) * width * .55;
    const rise = Math.sin(tail) * lift, mid = Math.sin(angle) * lift * 1.15;
    return `M120 232Q${mx} ${220 - mid} ${x} ${224 - rise}L${x + Math.cos(tail) * 12} ${256 - rise}Q${mx} ${248 - mid} 120 266Z`;
  };
  const flip = (count, gap) => {
    if (calm()) return;
    const pages = Array.from({ length: count }, (_, i) => {
      const page = make("path", { stroke: "#B99A6C", "stroke-width": ".8" }), grain = make("path", { fill: "url(#rp-grain)" });
      leaves.append(page, grain);
      return { page, grain, delay: i * gap };
    });
    const began = performance.now();
    const step = () => {
      const now = performance.now();
      let busy = false;
      pages.forEach(({ page, grain, delay }) => {
        const k = Math.min(1, Math.max(0, (now - began - delay) / 620));
        if (k < 1) busy = true;
        const p = k * k * (3 - 2 * k), shape = k > 0 && k < 1 ? leafPath(p, 96, 92) : "";
        page.setAttribute("d", shape);
        grain.setAttribute("d", shape);
        page.setAttribute("fill", p < .5 ? "url(#pb-right)" : "url(#pb-left)");
        page.style.filter = `brightness(${(1 - Math.sin(Math.PI * p) * .22).toFixed(2)}) drop-shadow(${(Math.cos(Math.PI * p) * 7).toFixed(1)}px 6px 4px rgba(20, 6, 10, .45))`;
      });
      if (busy) requestAnimationFrame(step); else pages.forEach(({ page, grain }) => { page.remove(); grain.remove(); });
    };
    step();
  };

  /* ---------- little paper pieces flutter out of the book ---------- */
  const SCRAPS = ["#F4E6C8", "#E58A92", "#D9A93F", "#B7415A", "#8FAE74"];
  const flutter = () => {
    if (calm() || !burst.animate) return;
    for (let i = 0; i < 22; i++) {
      const w = rnd(3, 6.5);
      const scrap = make("path", { d: i % 4 ? `M0 0l${w} -1l${-w * .2} ${w * .75}l${-w * .8} -1Z` : `M0 ${w * .7}C${-w} 0 ${-w * .5} ${-w * .8} 0 ${-w * .25}C${w * .5} ${-w * .8} ${w} 0 0 ${w * .7}Z`, fill: SCRAPS[i % SCRAPS.length] });
      burst.append(scrap);
      const dx = rnd(-95, 95), top = rnd(-175, -60), at = (x, y, turn, tip) => `translate(${x}px, ${y}px) rotate(${turn}deg) scaleY(${tip})`;
      const spin = rnd(-400, 400), x = 120 + rnd(-30, 30);
      scrap.animate([
        { transform: at(x, 246, 0, 1), opacity: 0 },
        { transform: at(x + dx * .5, 246 + top, spin * .35, -.6), opacity: 1, offset: .3, easing: "ease-in" },
        { transform: at(x + dx * .85, 246 + top * .6, spin * .65, 1), opacity: 1, offset: .6 },
        { transform: at(x + dx, 246 + top * .05, spin, -.4), opacity: 0 }
      ], { duration: rnd(1600, 2800), delay: rnd(0, 250), easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" }).onfinish = () => scrap.remove();
    }
  };

  /* follow the storybook: turn pages when it folds, dress the new scene when it stands */
  let folding = false;
  new MutationObserver(() => {
    const now = scene.classList.contains("pb-fold");
    if (now && !folding) setTimeout(() => flip(3, 95), 240);
    folding = now;
  }).observe(scene, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(() => {
    if (!scene.children.length) return;
    cutouts();
    if (!scene.classList.contains("pb-still")) flutter();
  }).observe(scene, { childList: true });
  cutouts();
  flip(4, 120);
  setTimeout(flutter, 700);

  /* the whole window leans gently towards the pointer */
  stage.addEventListener("pointermove", e => {
    if (calm() || e.pointerType !== "mouse") return;
    const box = view.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - .5, y = (e.clientY - box.top) / box.height - .5;
    view.style.transform = `perspective(700px) rotateY(${(x * 9).toFixed(1)}deg) rotateX(${(-y * 7).toFixed(1)}deg)`;
  });
  stage.addEventListener("pointerleave", () => view.style.removeProperty("transform"));
})();
