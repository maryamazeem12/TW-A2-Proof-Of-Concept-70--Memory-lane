/* =========================================================
   Memory Lane — FAMILY page top banner: the golden-years seal
   and flowing sound waves. Goes with css/family-flow.css.
   ========================================================= */
(() => {
  const hall = document.querySelector(".gallery"), frames = document.getElementById("frames");
  if (!hall || !frames) return;
  const add = (cls, html) => {
    const node = document.createElement("div");
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = html;
    hall.appendChild(node);
    return node;
  };

  /* three waves, each one 400 units long so the roll repeats without a seam */
  const wave = (middle, height) => {
    let d = `M0 ${middle} q100 ${-height} 200 0`;
    for (let i = 1; i < 10; i++) d += " t200 0";
    return `<g><path d="${d}"/></g>`;
  };
  add("fl-waves", '<svg width="100%" height="100%" viewBox="0 0 1600 190" preserveAspectRatio="none">' + wave(95, 110) + wave(110, 80) + wave(80, 60) + "</svg>");

  /* the seal */
  const seal = add("fl-seal",
    '<svg viewBox="0 0 156 156"><defs><path id="fl-round" d="M78 78 m-63 0 a63 63 0 1 1 126 0 a63 63 0 1 1 -126 0"/></defs>' +
    '<circle cx="78" cy="78" r="76"/><circle cx="78" cy="78" r="50"/>' +
    '<text><textPath href="#fl-round" textLength="390">GOLDEN YEARS ✦ MEMORY LANE ✦</textPath></text></svg>' +
    '<span class="fl-core"><b></b><small></small></span>');
  const decade = seal.querySelector("b"), who = seal.querySelector("small"), core = seal.querySelector(".fl-core");
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  // show whoever is at the front of the carousel (or the chosen one)
  let shown = "";
  function update() {
    const front = frames.querySelector(".fcw-front[data-id]") || (!frames.classList.contains("fcw") && frames.querySelector('[aria-pressed="true"]'));
    if (!front) return;
    const listener = ML.listeners().find((l) => l.id === front.dataset.id);
    if (!listener) return;
    const text = ML.goldenYears(listener.birth).decade + "s", key = text + listener.name;
    if (key === shown) return;
    decade.textContent = text;
    who.textContent = listener.name.slice(0, 12).toUpperCase();
    if (shown && !calm && core.animate) core.animate([{ transform: "rotateY(90deg)" }, { transform: "rotateY(0deg)" }], { duration: 500, easing: "cubic-bezier(.3, 1.5, .4, 1)" });
    shown = key;
  }
  new MutationObserver(update).observe(frames, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  update();
})();
