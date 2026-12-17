/* =========================================================
   Memory Lane — FAMILY page top banner: snapshots, flower
   burst and tilting portraits. Goes with
   css/family-snaps.css.
   ========================================================= */
(() => {
  const head = document.querySelector(".gallery .head-split"), frames = document.getElementById("frames");
  if (!head || !frames || !head.animate) return;
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. snapshots dealt beside the headline ---------- */
  const fan = document.createElement("div");
  fan.className = "fs-fan";
  fan.setAttribute("aria-hidden", "true");
  fan.innerHTML = [["mem-wedding", "1958", -12, -105], ["mem-dance", "1964", -4, -35], ["mem-picnic", "1976", 4, 35], ["mem-baking", "1996", 12, 105]]
    .map(([photo, year, tilt, shift], i) => `<span class="fs-snap" style="--tilt:${tilt}deg;--shift:${shift}px;animation-delay:${-i * 1.1}s"><img src="images/${photo}.jpg" alt=""><span>${year}</span></span>`).join("");
  head.insertBefore(fan, head.querySelector(".note"));
  if (calm) return;
  fan.querySelectorAll(".fs-snap").forEach((snap, i) => {
    // each one drops in and spins to rest within its own space
    snap.animate([{ scale: "0", rotate: "-200deg", opacity: 0 }, { opacity: 1, offset: .4 }, {}], { duration: 900, delay: 1300 + i * 220, easing: "cubic-bezier(.3, 1, .4, 1)", fill: "backwards" });
  });

  /* ---------- 2. a burst of flowers from the chosen portrait ---------- */
  frames.addEventListener("click", (e) => {
    const frame = e.target.closest(".frame-btn[data-id]");
    if (!frame) return;
    const r = frame.querySelector(".pic").getBoundingClientRect();
    for (let i = 0; i < 18; i++) {
      const bit = document.createElement("span");
      bit.className = "fs-bit";
      bit.setAttribute("aria-hidden", "true");
      bit.textContent = ["✿", "♥︎", "❀", "♪"][i % 4];
      bit.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;color:${["#9E2B32", "#D9707A", "#C9973F"][i % 3]};font-size:${1 + (i % 3) * .35}rem`;
      document.body.appendChild(bit);
      const a = (i / 18) * Math.PI * 2, far = r.width * (.65 + (i % 3) * .2);
      bit.animate([{ translate: "0 0", scale: ".3", opacity: 1 }, { translate: `${Math.cos(a) * far}px ${Math.sin(a) * far}px`, scale: "1.2", opacity: 1, offset: .65 }, { translate: `${Math.cos(a) * far}px ${Math.sin(a) * far + 50}px`, rotate: "200deg", opacity: 0 }],
        { duration: 1300, easing: "cubic-bezier(.15, .7, .4, 1)", fill: "forwards" }).onfinish = () => bit.remove();
    }
  });

  /* ---------- 3. portraits turn towards the pointer ---------- */
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const rest = (except) => frames.querySelectorAll(".pic").forEach((p) => { if (p !== except) p.style.transform = ""; });
  frames.addEventListener("pointermove", (e) => {
    const frame = e.target.closest(".frame-btn[data-id]");
    const pic = frame && frame.querySelector(".pic");
    rest(pic);
    if (!pic) return;
    const r = pic.getBoundingClientRect();
    pic.style.transform = `perspective(600px) rotateY(${((e.clientX - r.left) / r.width - .5) * 18}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg)`;
  });
  frames.addEventListener("pointerleave", () => rest());
})();
