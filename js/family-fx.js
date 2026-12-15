/* =========================================================
   Memory Lane — FAMILY page animations.
   Goes with css/family-fx.css. Loaded after js/family.js.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const frames = document.getElementById("frames");
  if (!frames || root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate || !("IntersectionObserver" in window)) return;

  const SPRING = "cubic-bezier(.2, 1.3, .35, 1)";
  const COLOURS = ["#9E2B32", "#D9707A", "#B9863A", "#7B1E24", "#E39A8F"];
  const flower = (size, colour) => `<svg class="fx-flower" width="${size}" height="${size}" viewBox="-12 -12 24 24" style="color:${colour}" aria-hidden="true">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="4.6" ry="6" transform="rotate(${a})"/>`).join("")}<circle r="3.4"/></svg>`;
  const leaf = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 20 20" aria-hidden="true"><path class="fx-leaf" d="M2 18C2 8 8 2 18 2c0 10-6 16-16 16z"/></svg>`;
  const once = (node, run, margin = "0px 0px -20% 0px") => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); run(); } }, { rootMargin: margin });
    watch.observe(node);
  };

  /* ---------- 1. a flower crown and notes on the chosen portrait ---------- */
  function crown() {
    const chosen = frames.querySelector('.frame-btn[aria-pressed="true"]');
    if (!chosen || chosen.querySelector(".fx-crown")) return;
    const pic = chosen.querySelector(".pic");
    const w = pic.offsetWidth, h = pic.offsetHeight;
    const wreath = document.createElement("span");
    wreath.className = "fx-crown";
    wreath.setAttribute("aria-hidden", "true");
    wreath.style.cssText = `left:${pic.offsetLeft}px;top:${pic.offsetTop}px;width:${w}px;height:${h}px`;
    const square = chosen.classList.contains("gilt");
    let html = "";
    for (let i = 0; i < 13; i++) {
      const a = (Math.PI * (168 + i * 17)) / 180; // the upper half, left to right
      let x = Math.cos(a), y = Math.sin(a);
      if (square) { const k = 1 / Math.max(Math.abs(x), Math.abs(y)); x *= k; y *= k; }
      const size = i % 2 ? 16 : i === 6 ? 32 : 24;
      const delay = .25 + Math.abs(6 - i) * .08; // blooms from the middle outwards
      html += `<span style="left:${(w / 2) * (1 + x) - size / 2}px;top:${(h / 2) * (1 + y) - size / 2}px;width:${size}px;height:${size}px;animation-delay:${delay}s, ${-i * .4}s">${i % 2 ? leaf(size) : flower(size, COLOURS[(i / 2) % COLOURS.length])}</span>`;
    }
    wreath.innerHTML = html;
    chosen.appendChild(wreath);
    [["♪", .02, "-22px"], ["♫", .84, "24px"], ["♩", .5, "8px"]].forEach(([note, at, drift], i) => {
      const n = document.createElement("span");
      n.className = "fx-note";
      n.setAttribute("aria-hidden", "true");
      n.textContent = note;
      n.style.cssText = `left:${pic.offsetLeft + w * at}px;top:${pic.offsetTop + h * .18}px;--x:${drift};animation-delay:${i * 1.2}s`;
      chosen.appendChild(n);
    });
  }

  /* ---------- 2. the portraits swing down on their cords ---------- */
  function swingIn() {
    frames.querySelectorAll(".frame-btn").forEach((frame, i) => {
      frame.style.transformOrigin = "50% 0";
      const side = i % 2 ? -1 : 1;
      frame.animate([
        { rotate: `${side * 22}deg`, translate: "0 -70px", opacity: 0 },
        { rotate: `${side * -11}deg`, translate: "0 0", opacity: 1, offset: .35 },
        { rotate: `${side * 6}deg`, offset: .55 },
        { rotate: `${side * -3}deg`, offset: .75 },
        { rotate: `${side * 1}deg`, offset: .9 },
        { rotate: "0deg", translate: "0 0", opacity: 1 }
      ], { duration: 2400, delay: 200 + i * 220, easing: "ease-in-out", fill: "backwards" });
    });
  }
  once(frames, () => { swingIn(); crown(); }, "0px");
  new MutationObserver(crown).observe(frames, { childList: true });

  /* ---------- 3. the listener card comes out of its pocket ---------- */
  const card = document.getElementById("card-form"), clip = document.getElementById("clip"), stamp = document.getElementById("stamp");
  function pullCard() {
    card.animate([{ translate: "0 130px", rotate: "-6deg", opacity: 0 }, { translate: "0 0", rotate: "0deg", opacity: 1 }], { duration: 950, easing: SPRING, fill: "backwards" });
    if (!clip.hidden) clip.animate([{ translate: "0 -90px", rotate: "-24deg", opacity: 0 }, { translate: "0 0", rotate: "0deg", opacity: 1 }], { duration: 900, delay: 450, easing: SPRING, fill: "backwards" });
    card.querySelectorAll(".card-row").forEach((row, i) => row.animate([{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% -5% -20% 0)" }], { duration: 650, delay: 350 + i * 170, easing: "ease-in-out", fill: "backwards" }));
    card.querySelectorAll("#c-loves .chip").forEach((chip, i) => chip.animate([{ scale: "0" }, { scale: "1" }], { duration: 500, delay: 900 + i * 110, easing: SPRING, fill: "backwards" }));
    setTimeout(slam, 1300);
  }
  // the golden-years stamp lands with an ink ring and a few petals
  function slam() {
    stamp.animate([{ scale: "2.3", rotate: "-24deg", opacity: 0 }, { scale: "1", rotate: "0deg", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.6, 0, 1, .6)", fill: "backwards" }).onfinish = () => {
      const size = Math.max(stamp.offsetWidth, stamp.offsetHeight);
      const x = stamp.offsetLeft + stamp.offsetWidth / 2, y = stamp.offsetTop + stamp.offsetHeight / 2;
      const bits = [];
      const ring = document.createElement("span");
      ring.className = "fx-ring";
      ring.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
      bits.push(ring);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, petal = document.createElement("span");
        petal.className = "fx-petal";
        petal.style.cssText = `left:${x}px;top:${y}px;background:${COLOURS[i % COLOURS.length]};--x:${Math.cos(a) * (size * .8)}px;--y:${Math.sin(a) * (size * .8) + 20}px`;
        bits.push(petal);
      }
      bits.forEach((b) => { b.setAttribute("aria-hidden", "true"); stamp.offsetParent.appendChild(b); setTimeout(() => b.remove(), 1400); });
    };
  }
  once(document.querySelector(".card-stage"), () => {
    pullCard();
    // a new listener: pull their card out; a new birth year: stamp it again
    const number = document.getElementById("card-no");
    let shown = number.textContent; // saving the same card again should not pull it out
    new MutationObserver(() => { if (number.textContent !== shown) { shown = number.textContent; pullCard(); } })
      .observe(document.getElementById("card-title"), { childList: true, characterData: true, subtree: true });
    ["minus", "plus"].forEach((id) => document.getElementById(id).addEventListener("click", slam));
    document.getElementById("c-birth").addEventListener("change", slam);
  });

  /* ---------- 4. vines grow and the wax seal is pressed ---------- */
  const privacy = document.querySelector(".privacy"), wax = privacy && privacy.querySelector(".wax");
  if (privacy) {
    // stem drawn in a 210 x 360 box, with blooms placed along it
    const STEMS = ["M0 360 C40 300 20 230 70 190 S130 120 96 40", "M38 290 C90 290 120 250 170 262", "M62 198 C40 160 46 120 14 100"];
    const BLOOMS = [[96, 40, 30], [170, 262, 26], [14, 100, 24], [70, 190, 34], [38, 292, 28], [112, 108, 20], [122, 262, 18], [44, 148, 16]];
    const LEAVES = [[30, 320], [52, 236], [104, 164], [140, 250], [30, 124], [112, 70]];
    const piece = ([x, y], inner, delay, i) => `<span style="left:${(x / 210) * 100}%;top:${(y / 360) * 100}%;margin:-14px 0 0 -14px;transition-delay:${delay}s;animation-delay:${-i * .5}s">${inner}</span>`;
    ["fx-left", "fx-right"].forEach((side) => {
      const vine = document.createElement("div");
      vine.className = "fx-vine " + side;
      vine.setAttribute("aria-hidden", "true");
      vine.innerHTML = `<svg class="fx-stems" viewBox="0 0 210 360" preserveAspectRatio="none">${STEMS.map((d) => `<path pathLength="1" d="${d}"/>`).join("")}</svg>` +
        LEAVES.map((p, i) => piece(p, leaf(22), .7 + i * .2, i)).join("") +
        BLOOMS.map((p, i) => piece(p, flower(p[2], COLOURS[i % COLOURS.length]), 1.2 + i * .22, i)).join("");
      privacy.appendChild(vine);
    });
    once(privacy, () => {
      privacy.querySelectorAll(".fx-vine").forEach((v) => v.classList.add("fx-grown"));
      if (!wax) return;
      wax.animate([{ scale: "2.6", rotate: "-40deg", opacity: 0 }, { scale: "1", rotate: "0deg", opacity: 1, offset: .8 }, { scale: ".9", offset: .9 }, { scale: "1" }], { duration: 850, delay: 300, easing: "ease-in", fill: "backwards" }).onfinish = () => {
        [0, 1].forEach((i) => {
          const wave = document.createElement("span");
          wave.className = "fx-wave";
          wave.setAttribute("aria-hidden", "true");
          wave.style.cssText = `left:${wax.offsetLeft}px;top:${wax.offsetTop}px;width:${wax.offsetWidth}px;height:${wax.offsetHeight}px;animation-delay:${i * 1.5}s`;
          wax.offsetParent.appendChild(wave);
        });
      };
    }, "0px 0px -35% 0px");
  }
})();
