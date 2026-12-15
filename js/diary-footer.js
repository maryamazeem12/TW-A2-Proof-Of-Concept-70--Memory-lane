/* =========================================================
   Memory Lane — MEMORY DIARY footer: string lights, rising
   notes and a handwritten name. Goes with css/diary-footer.css.
   ========================================================= */
(() => {
  const foot = document.querySelector(".site-footer");
  if (!foot) return;
  const phone = innerWidth < 600;

  // the string sags in equal swags; bulbs hang along each one
  const swags = phone ? 2 : 5, perSwag = phone ? 4 : 5;
  const path = "M0 8" + Array.from({ length: swags }, (_, i) => ` Q ${(i + .5) * 1000 / swags} 60 ${(i + 1) * 1000 / swags} 8`).join("");
  let bulbs = "";
  for (let s = 0; s < swags; s++) {
    for (let k = 0; k < perSwag; k++) {
      const u = (k + .5) / perSwag;
      const y = 8 + 104 * u * (1 - u); // the same curve as the string
      bulbs += `<span class="ft-bulb" style="left:${(s + u) / swags * 100}%;top:${y}px;animation-delay:${-(s * perSwag + k) * .35}s, ${-k * .7}s"></span>`;
    }
  }
  foot.insertAdjacentHTML("beforeend", `<div class="ft-lights" aria-hidden="true"><svg viewBox="0 0 1000 60" preserveAspectRatio="none"><path d="${path}"/></svg>${bulbs}</div>`);

  (phone ? [20, 55, 84] : [8, 22, 37, 52, 66, 79, 92]).forEach((x, i) => {
    foot.insertAdjacentHTML("beforeend", `<span class="ft-note" aria-hidden="true" style="left:${x}%;animation-delay:${i * 1.1}s">${["♪", "♫", "♩"][i % 3]}</span>`);
  });

  const name = foot.querySelector(".brand-name");
  if (!name) return;
  name.insertAdjacentHTML("afterend", '<svg class="ft-line" viewBox="0 0 210 14" aria-hidden="true"><path pathLength="1" d="M3 9 C 50 2 110 13 160 6 S 200 5 207 7"/></svg>');
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); name.classList.add("ft-written"); } }).observe(name.parentElement);
})();
