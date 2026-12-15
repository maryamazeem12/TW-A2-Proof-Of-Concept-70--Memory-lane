/* =========================================================
   Memory Lane — SETTINGS page: a real rotary telephone dial.
   Choosing a setting pulls its finger hole round to the metal
   stop; the wheel then runs back at a steady pace, as a real
   one does. The cord is shaded and sways. Goes with
   css/settings-phone.css. To go back, load settings-astro.css
   and settings-astro.js instead.
   ========================================================= */
(() => {
  const dial = document.getElementById("dial");
  if (!dial) return;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const STOP = 102;                              /* where a finger hole comes to rest, clockwise from the top */

  const at = (deg, r) => [250 + Math.sin(deg * Math.PI / 180) * r, 250 - Math.cos(deg * Math.PI / 180) * r];
  const screw = (deg, r) => {
    const [x, y] = at(deg, r).map(v => +v.toFixed(1));
    return `<circle cx="${x}" cy="${y}" r="6.5" fill="url(#ph-metal)" stroke="#3B2708" stroke-width="1"/><path d="M${x - 3.6} ${y - 2}L${x + 3.6} ${y + 2}" stroke="#3B2708" stroke-width="1.6" stroke-linecap="round"/>`;
  };
  const brush = Array.from({ length: 22 }, (_, i) => `<circle cx="250" cy="250" r="${112 + i * 5}" opacity="${i % 3 ? .1 : .22}"/>`).join("");

  /* under the settings: the brass finger wheel */
  dial.insertAdjacentHTML("afterbegin", `<span class="ph-brass" aria-hidden="true"></span>
    <svg class="ph-turn" viewBox="0 0 500 500" aria-hidden="true">
      <defs><linearGradient id="ph-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEBBE"/><stop offset=".45" stop-color="#C39A4C"/><stop offset="1" stop-color="#6E4C17"/></linearGradient></defs>
      <g fill="none" stroke="#4A3410" stroke-width="1">${brush}</g>
      ${[0, 60, 180, 240, 300].map(a => screw(a, 204)).join("")}
    </svg>`);

  /* above them: the engraved rim and the finger stop, which never move */
  dial.insertAdjacentHTML("beforeend", `<svg class="ph-top" viewBox="0 0 500 500" aria-hidden="true">
      <path id="ph-arc" d="M46 250A204 204 0 0 0 454 250" fill="none" transform="translate(250 250) scale(1.165) translate(-250 -250)"/>
      <text class="ph-name"><textPath href="#ph-arc" startOffset="50%" text-anchor="middle">MEMORY · LANE</textPath></text>
      <g transform="rotate(123 250 250)"><g class="ph-stop">
        <path d="M237 6C237 -3 263 -3 263 6C264 34 259 62 256 80C254 92 243 92 242 80C241 58 236 32 237 6Z" fill="url(#ph-metal)" stroke="#3B2708" stroke-width="1.2"/>
        <path d="M245 14C245 40 247 62 248 78" fill="none" stroke="#FFF3D2" stroke-width="2" stroke-linecap="round" opacity=".7"/>
        ${screw(0, 242)}
      </g></g>
    </svg>`);
  const wheel = dial.querySelector(".ph-turn"), stop = dial.querySelector(".ph-stop");

  /* ---------- the cord ---------- */
  const cord = document.getElementById("cordpath");
  let strands = [];
  if (cord && cord.getAttribute("d")) {
    const strand = name => {
      const copy = cord.cloneNode(false);
      copy.removeAttribute("id");
      copy.removeAttribute("pathLength");
      copy.setAttribute("class", name);
      return copy;
    };
    const shade = strand("ph-cord-shade"), shine = strand("ph-cord-shine");
    cord.before(shade);
    cord.after(shine);
    strands = [shade, cord, shine];
  }
  const cordBox = dial.parentElement.querySelector(".cord");
  /* the whole cord moves as one piece, which stays smooth */
  const tug = delay => cordBox?.animate(["0deg", ".5deg", "-.28deg", ".12deg", "0deg"].map(rotate => ({ rotate })),
    { duration: 1500, delay, easing: "ease-in-out", composite: "add" });

  /* ---------- winding the dial ---------- */
  let pending = null, running = [];
  const spin = (turn, from = 0) => {
    running.forEach(a => a.cancel());
    const pull = 340 + turn * 2.1, rest = 150, back = 260 + turn * 2.9, settle = 420, total = pull + rest + back + settle;
    const ramp = .14;                                    /* the share of the way home spent getting up to speed */
    const angleAt = ms => {
      if (ms < pull) {                                   /* the finger starts gently and slows into the stop */
        const k = ms / pull, e = k * k * k * (k * (k * 6 - 15) + 10);
        return from + (turn - from) * e;
      }
      if (ms < pull + rest) return turn;
      if (ms < pull + rest + back) {                     /* quickly up to speed, then perfectly steady */
        const k = (ms - pull - rest) / back;
        return turn * (1 - (k < ramp ? k * k / (2 * ramp) : k - ramp / 2) / (1 - ramp / 2));
      }
      const k = (ms - pull - rest - back) / settle;      /* it knocks home and quivers to a halt */
      return -2.6 * Math.exp(-4.5 * k) * Math.sin(k * Math.PI * 3) * (1 - k);
    };
    const steps = Math.ceil(total / 16);
    const angles = Array.from({ length: steps + 1 }, (_, i) => angleAt(total * i / steps));
    const timing = { duration: total, easing: "linear" };
    running = [wheel.animate(angles.map(a => ({ rotate: a + "deg" })), timing)];
    dial.querySelectorAll(".hole").forEach(hole => {
      const m = new DOMMatrixReadOnly(getComputedStyle(hole).transform), x = m.e, y = m.f;
      running.push(hole.animate(angles.map(deg => {
        const a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
        return { translate: `${(x * cos - y * sin - x).toFixed(2)}px ${(x * sin + y * cos - y).toFixed(2)}px` };
      }), timing));
    });
    const start = document.timeline.currentTime;         /* wheel and holes move as one */
    running.forEach(a => a.startTime = start);
    /* the chosen hole gives a little under the finger */
    dial.querySelector('.hole[aria-pressed="true"]')?.animate([{ scale: 1 }, { scale: .95, offset: .12 }, { scale: .95, offset: .85 }, { scale: 1 }], { duration: pull + rest, easing: "ease-in-out" });
    stop.animate([{ rotate: "0deg" }, { rotate: "2.4deg" }, { rotate: "-.9deg" }, { rotate: ".3deg" }, { rotate: "0deg" }], { delay: pull - 50, duration: 380, easing: "ease-out" });
    tug(pull - 50);
  };  const turnFor = hole => (STOP - (parseFloat(hole.style.getPropertyValue("--a")) || 0) + 720) % 360;

  /* lets every line of an icon be drawn from start to end */
  const prepare = () => dial.querySelectorAll(".hole svg *").forEach(shape => shape.setAttribute("pathLength", "1"));
  /* the page redraws the buttons when one is chosen; wind the new ones */
  dial.addEventListener("click", e => {
    const hole = e.target.closest(".hole");
    if (!hole || still() || !dial.animate) return;
    const from = parseFloat(getComputedStyle(wheel).rotate) || 0;          /* carry on from where it is */
    pending = { turn: turnFor(hole), from };
    /* no page cross-fade for this redraw: it would hide the start of the turn */
    if (window.ML?.transition || typeof ML !== "undefined") {
      const fade = ML.transition;
      ML.transition = draw => { ML.transition = fade; draw(); };
    }
  }, true);
  new MutationObserver(() => {
    prepare();
    if (pending === null || !dial.querySelector(".hole")) return;
    const { turn, from } = pending;
    pending = null;
    spin(turn, from);
  }).observe(dial, { childList: true });
  prepare();

  /* one turn as the page opens, to show that it is a real dial */
  if (!still() && dial.animate) setTimeout(() => { if (!running.length) spin(132); }, 1400);
})();
