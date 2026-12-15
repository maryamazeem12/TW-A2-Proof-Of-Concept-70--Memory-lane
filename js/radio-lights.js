/* =========================================================
   Memory Lane — RADIO banner, fairy lights.
   Goes with css/radio-lights.css. To switch off, remove both
   lines from radio.html.
   ========================================================= */
(() => {
  const room = document.querySelector(".room");
  const table = document.getElementById("turntable");
  if (!room || !table) return;
  const still = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const make = (cls, parent) => {
    const el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    parent.appendChild(el);
    return el;
  };
  room.classList.add("rl-on");
  if (still) room.classList.add("rl-still");

  make("rl-dusk", room); // evening falls when the music starts
  const layer = make("rl-lights", room);
  const NS = "http://www.w3.org/2000/svg";
  const COLOURS = ["#FFE9A8", "#FFB45C", "#FF8F8F", "#FFE9A8", "#9FE3D0"];
  let count = 0;

  function bulb(x, y, parent) {
    const b = make("rl-bulb", parent);
    b.style.left = x + "px";
    b.style.top = y + "px";
    b.style.setProperty("--c", COLOURS[count % COLOURS.length]);
    b.style.setProperty("--n", count);
    b.style.setProperty("--k", count % 3);
    count++;
  }

  function hang() {
    const w = room.clientWidth;
    const phone = w < 700;
    layer.textContent = "";
    count = 0;
    const svg = document.createElementNS(NS, "svg");
    layer.appendChild(svg);
    const wire = (d) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    };

    // swags across the top
    const swags = phone ? 2 : 4;
    const span = w / swags, sag = phone ? 26 : 44;
    for (let s = 0; s < swags; s++) {
      const x0 = s * span;
      wire(`M ${x0} 2 Q ${x0 + span / 2} ${2 + sag * 2} ${x0 + span} 2`);
      const n = phone ? 6 : 9;
      for (let i = 1; i < n; i++) {
        const t = i / n;
        bulb(x0 + t * span, 2 + 4 * sag * t * (1 - t), layer);
      }
    }

    // strands hanging down both sides, where there is room beside the cassette
    const side = (w - 700) / 2;
    if (side > 90) {
      [[0.2, 250], [0.5, 370], [0.8, 190]].forEach(([at, length], i) => {
        [side * at, w - side * at].forEach((x) => {
          const strand = make("rl-strand", layer);
          strand.style.left = x + "px";
          strand.style.height = length + "px";
          strand.style.animationDelay = -i * 1.3 - (x > w / 2 ? 0.8 : 0) + "s";
          for (let y = 46; y <= length; y += 40) bulb(0, y, strand);
        });
      });
    }
  }

  let width = 0;
  new ResizeObserver(() => {
    if (room.clientWidth !== width) { width = room.clientWidth; hang(); }
  }).observe(room);

  new MutationObserver(() => room.classList.toggle("rl-live", table.classList.contains("playing")))
    .observe(table, { attributes: true, attributeFilter: ["class"] });
})();
