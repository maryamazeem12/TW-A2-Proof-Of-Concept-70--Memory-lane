/* =========================================================
   Memory Lane — SETTINGS page: the dial as a golden astrolabe.
   Engraved rings turn behind the settings, and a pointer of
   light swings round to the one you choose. Goes with
   css/settings-astro.css. To go back, load settings-dial.css
   and settings-dial.js instead.
   ========================================================= */
(() => {
  const dial = document.getElementById("dial"), centre = document.getElementById("centre");
  if (!dial || !centre) return;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const ring = (r, extra = "") => `<circle cx="250" cy="250" r="${r}" ${extra}/>`;
  const spoke = (i, of, from, to) => {
    const a = i / of * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
    return `M${(250 + x * from).toFixed(1)} ${(250 + y * from).toFixed(1)}L${(250 + x * to).toFixed(1)} ${(250 + y * to).toFixed(1)}`;
  };
  const ticks = Array.from({ length: 120 }, (_, i) => spoke(i, 120, i % 5 ? 231 : 224, 238)).join("");
  /* twelve overlapping circles make a slow-turning flower */
  const rosette = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2;
    return `<circle cx="${(250 + Math.cos(a) * 58).toFixed(1)}" cy="${(250 + Math.sin(a) * 58).toFixed(1)}" r="68"/>`;
  }).join("");
  const star = (x, y, s) => `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;

  /* a ring of sound round the rim, rising and falling like music */
  const waves = Array.from({ length: 84 }, (_, i) => {
    const reach = 272 + Math.round(9 * Math.abs(Math.sin(i * .9)) + 6 * Math.abs(Math.sin(i * .37)));
    return `<path pathLength="1" style="animation-delay:-${(i * .11 % 1.6).toFixed(2)}s" d="${spoke(i, 84, 262, reach)}"/>`;
  }).join("");

  dial.insertAdjacentHTML("afterbegin", `<svg class="as-face" viewBox="0 0 500 500" aria-hidden="true">
    <defs><linearGradient id="as-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F3D690" stop-opacity="0"/><stop offset="1" stop-color="#F3D690" stop-opacity=".5"/></linearGradient></defs>
    <g class="as-waves">${waves}</g>
    <g class="as-rosette">${rosette}</g>
    <path class="as-link" pathLength="1"/><path class="as-runner" pathLength="1"/>
    <g class="as-ticks"><path d="${ticks}"/></g>
    ${ring(241)}${ring(219, 'class="as-fine"')}
    <g class="as-dots">${ring(205)}</g>
    ${ring(167, 'class="as-fine"')}
    <g class="as-orbit"><path class="as-spark" d="${star(417, 250, 11)}"/><path class="as-spark" d="${star(83, 250, 7)}"/></g>
    <g class="as-hand"><path fill="url(#as-beam)" stroke="none" d="M250 250L200 36A219 219 0 0 1 300 36Z"/><path class="as-gem" d="M250 -12L261 4L250 20L239 4Z"/></g>
  </svg>`);

  const hand = dial.querySelector(".as-hand"), link = dial.querySelector(".as-link"), runner = dial.querySelector(".as-runner");

  /* the settings that are on are joined like a constellation */
  const join = () => {
    const points = [...dial.querySelectorAll(".hole:not(.off)")]
      .map(hole => (parseFloat(hole.style.getPropertyValue("--a")) || 0))
      .sort((a, b) => a - b)
      .map(a => `${(250 + Math.sin(a * Math.PI / 180) * 167).toFixed(1)} ${(250 - Math.cos(a * Math.PI / 180) * 167).toFixed(1)}`);
    const d = points.length > 1 ? `M${points.join("L")}Z` : "";
    if (link.getAttribute("d") === d) return;
    link.setAttribute("d", d);
    runner.setAttribute("d", d);
    if (!still() && link.animate) link.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], { duration: 1400, easing: "ease-in-out" });
  };

  /* signals run along the telephone cord into the dial */
  const cord = document.getElementById("cordpath");
  if (cord && cord.getAttribute("d")) {
    const signal = cord.cloneNode(false);
    signal.removeAttribute("id");
    signal.setAttribute("class", "as-signal");
    signal.setAttribute("pathLength", "1");
    cord.after(signal);
  }
  let turn = null;
  /* swing the pointer the short way round to the chosen setting */
  const aim = () => {
    const chosen = dial.querySelector('.hole[aria-pressed="true"]');
    if (!chosen) return;
    const angle = parseFloat(chosen.style.getPropertyValue("--a")) || 0;
    turn = turn === null ? angle : turn + ((angle - turn) % 360 + 540) % 360 - 180;
    hand.style.rotate = turn + "deg";
  };
  const prepare = () => {
    dial.querySelectorAll(".hole svg *").forEach(shape => shape.setAttribute("pathLength", "1"));
    aim();
    join();
  };
  new MutationObserver(prepare).observe(dial, { childList: true });
  prepare();

  /* the middle card turns over to show a new setting */
  let title = centre.querySelector("h2")?.textContent;
  new MutationObserver(() => {
    const now = centre.querySelector("h2")?.textContent;
    if (now === title) return;
    title = now;
    if (!still() && centre.animate) centre.animate([{ transform: "perspective(700px) rotateY(-90deg)" }, { transform: "perspective(700px) rotateY(0deg)" }], { duration: 650, easing: "cubic-bezier(.2, 1.3, .4, 1)" });
  }).observe(centre, { childList: true });
})();
