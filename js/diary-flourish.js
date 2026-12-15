/* =========================================================
   Memory Lane — MEMORY DIARY: writing section
   animations. Goes with css/diary-flourish.css.
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  const blossom = (x, y, r, colour) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .65}" ry="${r}" fill="${colour}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#E9BF6E"/>`;

  /* ---------- 1. flower vines grow around the writing book ---------- */
  const book = $(".scrapbook");
  if (book) {
    const leaf = (x, y, a, i) => `<g transform="translate(${x} ${y}) rotate(${a})"><path class="fl-leaf" style="--wait:${.3 + i * .16}s" d="M0 0 C 7 -10 19 -9 25 0 C 19 9 7 10 0 0Z"/></g>`;
    const flower = (x, y, r, colour, i) => `<g class="fl-bloom" style="--wait:${1.2 + i * .3}s">${blossom(x, y, r, colour)}</g>`;
    const vine = `<g>
      <path class="fl-stem" pathLength="1" d="M26 170 C 8 110 14 50 52 30 C 88 10 130 22 170 14"/>
      ${[[15, 132, -30], [14, 100, -150], [21, 66, -15], [30, 50, -175], [78, 20, -60], [102, 17, 60], [132, 18, -45], [150, 17, 50]].map((l, i) => leaf(l[0], l[1], l[2], i)).join("")}
      ${flower(46, 34, 11, "#D9737B", 0)}${flower(114, 17, 8, "#E8A0A0", 1)}${flower(17, 84, 7, "#C9545F", 2)}
    </g>`;
    ["a", "b"].forEach((corner) => book.insertAdjacentHTML("beforeend", `<svg class="fl-vine ${corner}" viewBox="0 0 170 170" aria-hidden="true">${vine}</svg>`));
    if (calm) book.classList.add("fl-grown");
    else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); book.classList.add("fl-grown"); } }, { threshold: .2 }).observe(book);
  }

  /* ---------- 2. each step turns gold when you fill it in ---------- */
  const form = $("#memory-form");
  if (form) {
    const row = (sel) => $(sel).closest("#memory-form > div");
    ["#f-who", "#f-decade", "#f-feel"].forEach((sel) => $(sel).addEventListener("click", (e) => { if (e.target.closest("[data-v]")) row(sel).classList.add("fl-done"); }));
    ["#f-song", "#f-text"].forEach((sel) => $(sel).addEventListener("input", (e) => row(sel).classList.toggle("fl-done", e.target.value.trim() !== "")));
  }

  if (calm || !Element.prototype.animate) return;

  /* ---------- 3. notes rise as you type the song, petals as you type the memory ---------- */
  function float(from, html) {
    const r = from.getBoundingClientRect(), bit = document.createElement("span");
    bit.className = "fl-bit";
    bit.setAttribute("aria-hidden", "true");
    bit.innerHTML = html;
    bit.style.left = r.left + rand(20, r.width - 30) + "px";
    bit.style.top = r.top + "px";
    document.body.appendChild(bit);
    bit.animate([{ opacity: 0, scale: .4 }, { opacity: 1, scale: 1, offset: .25 }, { opacity: 0, translate: `${rand(-30, 30)}px -80px`, rotate: `${rand(-90, 90)}deg` }], { duration: 1500, easing: "ease-out" }).onfinish = () => bit.remove();
  }
  let last = 0;
  const throttled = (fn) => () => { if (Date.now() - last > 260) { last = Date.now(); fn(); } };
  const petal = (c) => `<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 0C14 3 14 11 8 16C2 11 2 3 8 0Z" fill="${c}"/></svg>`;
  if (form) {
    $("#f-song").addEventListener("input", throttled(() => float($("#f-song"), `<span style="color:#7B1E24">${["♪", "♫", "♬"][Math.floor(rand(0, 3))]}</span>`)));
    $("#f-text").addEventListener("input", throttled(() => float($("#f-text"), petal(["#D9737B", "#E8A0A0", "#C9545F"][Math.floor(rand(0, 3))]))));

    /* ---------- 4. a paper plane carries the saved memory up to the wall ---------- */
    form.addEventListener("submit", () => {
      if (!$("#form-msg").textContent.startsWith("Sealed")) return; // nothing was saved
      const from = $(".seal-row .btn").getBoundingClientRect();
      const x = from.left + from.width / 2, y = from.top;
      const plane = document.createElement("span");
      plane.className = "fl-plane";
      plane.setAttribute("aria-hidden", "true");
      plane.innerHTML = '<svg width="64" height="48" viewBox="0 0 64 48"><path d="M2 24 L62 2 L40 46 L30 30 Z" fill="#F3DDB5" stroke="#7B1E24" stroke-width="2" stroke-linejoin="round"/><path d="M30 30 L62 2" stroke="#7B1E24" stroke-width="2"/></svg>';
      document.body.appendChild(plane);
      plane.animate(
        [
          { translate: `${x}px ${y}px`, scale: .4, rotate: "0deg" },
          { translate: `${x - 180}px ${y - 120}px`, scale: 1.2, rotate: "-50deg", offset: .35 },
          { translate: `${x + 90}px ${y - 260}px`, scale: 1.1, rotate: "20deg", offset: .65 },
          { translate: `${innerWidth / 2}px -80px`, scale: .7, rotate: "-20deg" }
        ],
        { duration: 1900, easing: "ease-in-out", fill: "both" }
      ).onfinish = () => plane.remove();
    });
  }
})();
