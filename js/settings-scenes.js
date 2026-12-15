/* =========================================================
   Memory Lane — SETTINGS page: a living picture for each
   setting. It follows the dial, and shows whether the setting
   is on, how big the text is and how loud the volume is.
   Goes with css/settings-scenes.css. Loaded after js/settings.js.
   ========================================================= */
(() => {
  const stage = document.querySelector(".dial-layout > div:first-child"), centre = document.getElementById("centre");
  if (!stage || !centre) return;
  stage.classList.add("sc-stage");
  stage.innerHTML = '<div class="sc-window" aria-hidden="true"></div><p class="sc-caption"></p>';
  const view = stage.querySelector(".sc-window"), caption = stage.querySelector(".sc-caption");

  const line = (d, delay = 0) => `<path class="sc-line" pathLength="1" style="animation-delay:${delay}s" d="${d}"/>`;
  const heart = "M0 10C-18 -2-14 -16-5 -14C-2 -13 0 -10 0 -8C0 -10 2 -13 5 -14C14 -16 18 -2 0 10z";
  const star = (x, y, s, delay) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="sc-gold sc-a-star" style="animation-delay:${delay}s" d="M0-9L2.4-2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4-2.4z"/></g>`;
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, p = (r) => `${(120 + r * Math.cos(a)).toFixed(1)} ${(128 + r * Math.sin(a)).toFixed(1)}`;
    return `M${p(52)}L${p(i % 2 ? 66 : 76)}`;
  }).join("");
  const hills = line("M0 214C50 184 90 196 130 212S200 226 240 196", .2) + line("M0 244C60 222 120 232 170 246S220 250 240 236", .4);

  // one picture per setting: (settings) => [drawing, caption]
  const SCENES = {
    "Screen stays awake": (s) => s.wakeLock
      ? [`<g class="sc-a-sun"><g class="sc-a-rays">${line(rays, .5)}</g><circle class="sc-gold" cx="120" cy="128" r="40"/></g>` +
         star(50, 70, 1, 0) + star(196, 90, .7, -1) + star(170, 44, .9, -2) + hills, "The sun stays up, so the screen does too."]
      : [`<g class="sc-a-sun"><path class="sc-cream" d="M140 84a46 46 0 1 0 18 76a38 38 0 0 1-18-76z"/></g>` +
         [0, 1, 2].map((i) => `<text class="sc-cream sc-a-zed" x="150" y="108" font-size="22" style="animation-delay:${i * 1.2}s">z</text>`).join("") +
         star(54, 60, 1, 0) + star(196, 148, .7, -1.3) + star(70, 150, .6, -2) + hills, "Off: the screen may doze."],

    "Big, clear text": (s) => {
      const size = { S: 46, M: 62, L: 78, XL: 94 }[s.textSize] || 62;
      return [`<g class="sc-a-letters"><text class="sc-cream" x="120" y="${128 + size / 3}" text-anchor="middle" font-size="${size}">Aa</text></g>` +
        `<g class="sc-a-glass">${line("M118 74a58 58 0 1 0 .1 0", .2)}${line("M159 173l34 36", 1)}</g>` +
        line("M44 232H196", .4) + star(46, 62, .8, 0) + star(200, 80, 1, -1), `Text size ${s.textSize}, big enough to read with ease.`];
    },

    "Soft volume": (s) => {
      const loud = s.softVolume / 100, notes = Math.max(1, Math.round(loud * 5));
      return [`<circle class="sc-a-disc sc-line" pathLength="1" cx="92" cy="196" r="24" style="animation:sc-turn 4s linear infinite; stroke-dasharray:.3 .08"/>` +
        line("M50 222H150V244H50z", .2) + line("M92 196C92 170 100 156 118 146", .4) +
        line("M118 146C130 104 156 76 196 66C214 96 200 150 150 168C140 160 128 152 118 146z", .7) +
        Array.from({ length: notes }, (_, i) => `<g transform="translate(${150 + (i % 3) * 14} ${112 - (i % 2) * 14}) scale(${.7 + loud * .6})"><text class="sc-gold sc-a-note" font-size="26" style="animation-delay:${(i * .65).toFixed(2)}s">${i % 2 ? "♫" : "♪"}</text></g>`).join(""),
        `Fades in gently to ${s.softVolume}%.`];
    },

    "Remember favourites": (s) => [line("M80 78H160M86 78V96C62 108 58 124 58 142V218Q58 238 80 238H160Q182 238 182 218V142C182 124 178 108 154 96V78", .1) +
      (s.remember
        ? [[94, 214, "sc-rose", 0], [142, 218, "sc-gold", .9], [118, 196, "sc-cream", 1.8], [100, 174, "sc-gold", 2.7], [146, 178, "sc-rose", 3.4]]
          .map(([x, y, c, d]) => `<g transform="translate(${x} ${y}) scale(1.15)"><path class="${c} sc-a-heart" style="animation-delay:${d}s" d="${heart}"/></g>`).join("")
        : "") + star(52, 76, .8, 0) + star(194, 104, 1, -1.4), s.remember ? "Favourite songs, safe in the jar." : "Off: the jar stays empty."],

    "High contrast": (s) => [`<g class="sc-a-halves"><circle cx="120" cy="140" r="66" fill="${s.contrast ? "#FFFFFF" : "#B98E78"}"/><path fill="${s.contrast ? "#000000" : "#6E3B3F"}" d="M120 74a66 66 0 0 1 0 132z"/></g>` +
      line("M120 60a80 80 0 1 0 .1 0", .3) + star(52, 56, .9, 0) + star(192, 232, .8, -1), s.contrast ? "Crisp light and deep dark." : "Soft colours, easy on the eyes."],

    "Gentle fades": (s) => [[[88, 126, "#E3B86B", 0], [152, 126, "#D9707A", -2], [120, 180, "#F4E6C8", -4]]
      .map(([x, y, c, d]) => `<circle class="${s.transitions ? "sc-a-melt" : ""}" cx="${x}" cy="${y}" r="48" fill="${c}" opacity=".6" style="animation-delay:${d}s"/>`).join("") +
      line("M44 232C80 216 100 248 120 232S160 216 196 232", .3) + star(56, 60, .8, 0) + star(188, 68, 1, -1),
      s.transitions ? "One page melts into the next." : "Off: pages change at once."]
  };

  let shown = "";
  function paint(override) {
    const title = centre.querySelector("h2");
    if (!title || !SCENES[title.textContent]) return;
    const [art, words] = SCENES[title.textContent]({ ...ML.settings(), ...override });
    if (art === shown) return;
    shown = art;
    view.innerHTML = `<svg viewBox="0 0 240 288">${art}</svg>`;
    caption.textContent = words;
    if (caption.animate && !document.documentElement.classList.contains("no-motion")) caption.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: "ease-out" });
  }
  const show = () => paint();
  new MutationObserver(show).observe(centre, { childList: true });
  // follow the volume slider while it is being dragged
  centre.addEventListener("input", (e) => { if (e.target.type === "range") paint({ softVolume: Number(e.target.value) }); });
  show();
})();
