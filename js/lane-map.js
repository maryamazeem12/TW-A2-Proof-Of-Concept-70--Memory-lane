/* The map of Memory Lane: a painted parchment map lying on a wooden desk. A glowing lane joins seven
   places, one for each part of the site. First tap on a place flies the map in to it and opens a card;
   a second tap (or "Visit") takes you there. It is all drawn here in SVG (plus one painted terrain
   layer), so it stays sharp when it zooms, and it is full of small living things: ships, a train,
   a lighthouse, a storm out at sea, drifting fog. */
(function () {
  const root = document.querySelector(".lane-map");
  if (!root) return;
  const view = root.querySelector(".mm-view"), world = root.querySelector(".mm-world"), svg = root.querySelector(".mm-svg");
  const pinsBox = root.querySelector(".mm-pins"), card = root.querySelector(".mm-card"), legend = root.querySelector(".mm-legend");
  const W = 1200, H = 760, NS = "http://www.w3.org/2000/svg";
  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PLACES = [
    { x: 250, y: 520, name: "Radio Tower", sub: "Turn on the radio", text: "Real stations from the 1950s to the 1990s, all on one big, friendly dial.", href: "radio.html", go: "Turn on the radio", draw: tower },
    { x: 400, y: 392, name: "Record Shop", sub: "Your record crate", text: "The songs you saved, kept safe on this device and ready to play again.", href: "radio.html#crate", go: "Open the crate", draw: shop },
    { x: 560, y: 545, name: "Family Cottage", sub: "Who's listening today?", text: "Make a listener card for Grandma or Grandpa and find their golden years.", href: "family.html", go: "Meet the family", draw: cottage },
    { x: 692, y: 330, name: "Diary Library", sub: "The memory wall", text: "Every song holds a story. Read the memories the family has pinned up.", href: "diary.html#wall", go: "Read the wall", draw: library },
    { x: 822, y: 492, name: "Post Office", sub: "Post a memory", text: "Write a new page for the Memory Diary while the song is still playing.", href: "diary.html#write", go: "Write a memory", draw: postoffice },
    { x: 922, y: 250, name: "Gazette Tower", sub: "Our story", text: "Why Memory Lane exists, who it's for, and how it was made.", href: "about.html", go: "Read our story", draw: clocktower },
    { x: 1032, y: 412, name: "Comfort Garden", sub: "Dial up comfort", text: "Bigger text, calmer motion and softer sound, set just the way you like.", href: "settings.html", go: "Open settings", draw: garden }
  ];
  const COAST = [[110, 560], [86, 470], [138, 398], [126, 330], [206, 286], [298, 298], [330, 226], [420, 204], [500, 246], [560, 196], [640, 164], [722, 196], [782, 146], [872, 112], [962, 132], [1044, 176], [1112, 248], [1124, 330], [1082, 392], [1124, 452], [1094, 522], [1012, 548], [952, 604], [870, 604], [800, 644], [700, 622], [620, 664], [520, 642], [440, 684], [340, 664], [258, 694], [176, 654]];
  const LANE = [[158, 604], [250, 520], [330, 446], [400, 392], [482, 470], [560, 545], [632, 440], [692, 330], [760, 420], [822, 492], [884, 380], [922, 250], [992, 322], [1032, 412]];
  const RIVER = [[566, 334], [592, 380], [618, 428], [656, 476], [700, 520], [736, 580], [764, 640], [790, 720]];
  const RIVER2 = [[610, 110], [604, 190], [578, 252], [556, 298]];
  const RAIL = [[300, 640], [420, 616], [520, 606], [640, 604], [760, 584], [880, 566], [970, 520]];

  /* ---------- helpers ---------- */
  let seed = 11;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = (a, b) => a + rnd() * (b - a);
  function smooth(pts, closed) {
    const n = pts.length, at = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = "M" + pts[0].join(" ");
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return d + (closed ? " Z" : "");
  }
  function inside(x, y) {
    let ok = false;
    for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
      const [xi, yi] = COAST[i], [xj, yj] = COAST[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  }
  const deepInside = (x, y, m) => inside(x, y) && inside(x - m, y) && inside(x + m, y) && inside(x, y - m) && inside(x, y + m);

  /* ---------- miniature buildings, seen from above and to the front, lit from the top left ---------- */
  const C = { wall: "#eadcbd", wallD: "#bfa983", beam: "#4b3220", roof: "#b4583b", roofD: "#86392a", roofL: "#c86d4d", slate: "#5d6772", slateD: "#454d57", glass: "#ffd98e" };
  // a house: front wall, side wall going back to the right, gable roof. (0,0) is the front-middle of its footprint.
  function house({ w, d, h, rh, wall = C.wall, wallD = C.wallD, roof = C.roof, roofD = C.roofD, beams = false, win = 2, door = true, flat = false }) {
    const dx = d * 0.62, dy = d * 0.42, L = -w / 2, R = w / 2;
    let s = `<path d="M${L + 2} 0 L${R} 0 L${R + dx} ${-dy} L${R + dx + h * 0.75} ${-dy + h * 0.2} L${R + h * 0.75} ${h * 0.2} L${L + 2 + h * 0.6} ${h * 0.2}Z" fill="rgba(25,15,5,.3)"/>`;
    if (!flat) s += `<path d="M0 ${-h - rh} L${dx} ${-h - rh - dy} L${L - 3 + dx} ${-h - dy + 1} L${L - 3} ${-h + 1}Z" fill="${roof}"/>`;
    s += `<path d="M${R} 0 L${R + dx} ${-dy} L${R + dx} ${-h - dy} L${R} ${-h}Z" fill="${wallD}"/>`;
    s += `<rect x="${L}" y="${-h}" width="${w}" height="${h}" fill="${wall}"/>`;
    if (flat) s += `<path d="M${L - 2} ${-h} L${R + 2} ${-h} L${R + 2 + dx} ${-h - dy} L${L - 2 + dx} ${-h - dy}Z" fill="${roof}"/><path d="M${L - 2} ${-h} H${R + 2}" stroke="${roofD}" stroke-width="2"/>`;
    else s += `<path d="M${L} ${-h} L0 ${-h - rh} L${R} ${-h}Z" fill="${wall}"/><path d="M0 ${-h - rh} L${dx} ${-h - rh - dy} L${R + 3 + dx} ${-h - dy + 1} L${R + 3} ${-h + 1}Z" fill="${roofD}"/>` +
      `<path d="M${L - 3} ${-h + 1} L0 ${-h - rh} L${R + 3} ${-h + 1}" fill="none" stroke="${roof}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (beams) s += `<g stroke="${C.beam}" stroke-width="1.6" fill="none"><rect x="${L}" y="${-h}" width="${w}" height="${h}"/><path d="M${L} ${-h / 2} H${R} M${L + w / 3} ${-h} V0 M${R - w / 3} ${-h} V0 M${L} ${-h} L${L + w / 3} ${-h / 2} M${R} ${-h} L${R - w / 3} ${-h / 2}"/><path d="M${L} ${-h} L0 ${-h - rh} L${R} ${-h}"/><path d="M0 ${-h} V${-h - rh * 0.8}"/></g>`;
    const ww = Math.min(9, w / (win * 2.4)), wh = Math.min(10, h * 0.32);
    for (let k = 0; k < win; k++) {
      const x = L + (w / (win + 1)) * (k + 1) - ww / 2;
      s += `<rect class="mm-lit" x="${x.toFixed(1)}" y="${(-h * 0.78).toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}" fill="${C.glass}" stroke="${C.beam}" stroke-width="1"/>`;
    }
    s += `<path class="mm-lit" d="M${R + dx * 0.3} ${-h * 0.72 - dy * 0.3} l${dx * 0.3} ${-dy * 0.3} v${wh} l${-dx * 0.3} ${dy * 0.3}z" fill="#e8c27a" stroke="${C.beam}" stroke-width=".8"/>`;
    if (door) s += `<path d="M-4 0 v-12 a4 4 0 0 1 8 0 v12z" fill="#5a3b22"/>`;
    return s;
  }
  function tower() {
    return `<path d="M-14 0 L60 22 L74 16 L0 -4Z" fill="rgba(25,15,5,.22)"/>` + house({ w: 30, d: 22, h: 16, rh: 9, win: 1, door: false }) +
      `<g stroke="#3a2a1c" stroke-width="2" fill="none" stroke-linecap="round"><path d="M-13 -24 L2 -112 L17 -24"/><path d="M-10 -40 L13 -58 M14 -40 L-8 -58 M-6 -64 L10 -80 M10 -64 L-4 -80 M-3 -86 L7 -98 M7 -86 L-1 -98 M-11 -34 H15 M-6 -60 H10 M-2 -84 H6"/></g>` +
      `<circle cx="2" cy="-115" r="4.5" fill="#e0483c" class="mm-blink"/>` +
      `<g class="mm-signal" fill="none" stroke="#ffe2a0" stroke-width="2.2" stroke-linecap="round"><path d="M-10 -124 a16 16 0 0 1 24 0"/><path d="M-18 -132 a27 27 0 0 1 40 0"/><path d="M-26 -140 a38 38 0 0 1 56 0"/></g>`;
  }
  function shop() {
    return house({ w: 58, d: 38, h: 34, rh: 20, win: 2 }) +
      `<g>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-29 + i * 9.7} -22 h9.7 v7 a4.85 4.85 0 0 1 -9.7 0z" fill="${i % 2 ? "#f3ead6" : "#9e2f34"}"/>`).join("")}</g>` +
      `<g transform="translate(20 -78)"><rect x="-1.5" y="6" width="3" height="20" fill="#3a2a1c"/><g class="mm-spin"><circle r="14" fill="#1b1410"/><circle r="10" fill="none" stroke="#3a2a20" stroke-width=".8"/><circle r="5.5" fill="#d9a54e"/><circle r="1.4" fill="#1b1410"/></g></g>`;
  }
  function cottage() {
    return house({ w: 52, d: 40, h: 30, rh: 26, beams: true, win: 2 }) +
      `<path d="M14 -40 l9 -6 v-14 h-9z" fill="#8a4a32"/><path d="M23 -46 l5 -3 v-14 l-5 3z" fill="#5e2f20"/><path d="M14 -60 l9 -6 l5 3 l-9 0z" fill="#3a2a1c"/>` +
      `<g class="mm-smoke" fill="#f6f1e6"><circle cx="20" cy="-70" r="5"/><circle cx="24" cy="-82" r="6.5"/><circle cx="19" cy="-96" r="8"/></g>` +
      `<g stroke="#efe4c8" stroke-width="1.8"><path d="M-46 8 v-9 M-40 8 v-9 M-34 8 v-9 M-48 3 H-30 M32 8 v-9 M38 8 v-9 M44 8 v-9 M30 3 H46"/></g>` +
      `<g fill="#d9506a"><circle cx="-22" cy="4" r="2.6"/><circle cx="-14" cy="5" r="2.2" fill="#f2d16b"/><circle cx="22" cy="4" r="2.6"/></g>`;
  }
  function library() {
    return house({ w: 84, d: 46, h: 40, rh: 16, wall: "#efe6d0", wallD: "#c8b994", roof: C.slate, roofD: C.slateD, win: 0, door: false }) +
      `${[-32, -19, -6, 7, 20, 33].map((x) => `<rect x="${x - 3}" y="-36" width="6" height="34" fill="#fffaf0"/><rect x="${x + 1}" y="-36" width="2" height="34" fill="rgba(0,0,0,.12)"/>`).join("")}` +
      `<rect x="-44" y="-40" width="88" height="5" fill="#d6b06a"/><rect x="-46" y="-2" width="92" height="4" fill="#d9cba8"/>` +
      `<g transform="translate(10 -68)"><ellipse cx="0" cy="6" rx="15" ry="5" fill="${C.slateD}"/><path d="M-15 6 a15 15 0 0 1 30 0z" fill="${C.slate}"/><path d="M-6 -6 a15 15 0 0 1 11 -2" stroke="rgba(255,255,255,.3)" stroke-width="2" fill="none"/><path d="M0 -9 v-7" stroke="#d6b06a" stroke-width="1.6"/></g>` +
      `<g transform="translate(-18 -66)" class="mm-book"><path d="M-9 -4 q4.5 -2.5 9 0 q4.5 -2.5 9 0 v9 q-4.5 -2.5 -9 0 q-4.5 -2.5 -9 0z" fill="#f5ecd9" stroke="#4A0E13" stroke-width="1"/><path d="M0 -4 v9" stroke="#4A0E13" stroke-width="1"/></g>`;
  }
  function postoffice() {
    return house({ w: 46, d: 32, h: 28, rh: 15, roof: "#4f6b5a", roofD: "#3a5144", win: 2 }) +
      `<rect x="-20" y="-31" width="40" height="7" fill="#7B1E24"/><text x="0" y="-25.5" text-anchor="middle" font-family="Oswald, sans-serif" font-size="5.5" letter-spacing=".6" fill="#f1e6cc">POST</text>` +
      `<g transform="translate(-34 8)"><path d="M-6 0 L14 6 L18 4 L-2 -2Z" fill="rgba(25,15,5,.3)"/><path d="M-6 0 V-24 a6 6 0 0 1 12 0 V0z" fill="#c8302f"/><path d="M2 0 V-24 a6 6 0 0 0 -2 -4.5 a6 6 0 0 1 6 4.5 V0z" fill="#8f1f1f"/><rect x="-7" y="-27" width="14" height="3" rx="1" fill="#8f1f1f"/><rect x="-3.5" y="-19" width="7" height="2" fill="#2a0f0f"/></g>` +
      `<g class="mm-letter"><rect x="14" y="-74" width="20" height="13" rx="1.5" fill="#fffaf0" stroke="#8a6d48" stroke-width="1"/><path d="M14 -74 l10 7 l10 -7" fill="none" stroke="#8a6d48" stroke-width="1"/><circle cx="24" cy="-67" r="2.2" fill="#c8302f"/></g>`;
  }
  function clocktower() {
    const t = 28, dx = t * 0.62, dy = t * 0.42, h = 96;
    return `<g transform="translate(-34 6)">${house({ w: 44, d: 34, h: 28, rh: 18, beams: true, win: 2 })}</g>` +
      `<path d="M14 0 L90 26 L106 18 L${14 + dx} ${-dy}Z" fill="rgba(25,15,5,.28)"/>` +
      `<path d="M${t / 2} 0 L${t / 2 + dx} ${-dy} V${-h - dy} L${t / 2} ${-h}Z" fill="#bf9d6c"/><rect x="${-t / 2}" y="${-h}" width="${t}" height="${h}" fill="#e2c393"/>` +
      `<g stroke="rgba(90,60,30,.35)" stroke-width="1">${[1, 2, 3, 4, 5, 6, 7].map((k) => `<path d="M${-t / 2} ${-k * 12} H${t / 2}"/>`).join("")}</g>` +
      `<path d="M${-t / 2 - 2} ${-h} L${dx / 2} ${-h - 48} L${t / 2 + 2} ${-h}Z" fill="${C.slate}"/><path d="M${dx / 2} ${-h - 48} L${t / 2 + 2 + dx} ${-h - dy} L${t / 2 + 2} ${-h}Z" fill="${C.slateD}"/>` +
      `<path d="M${dx / 2} ${-h - 48} v-12" stroke="#3a2a1c" stroke-width="1.4"/><path d="M${dx / 2} ${-h - 60} l13 4 l-13 4z" fill="#d6b06a" class="mm-flag"/>` +
      `<circle cx="0" cy="${-h + 22}" r="9.5" fill="#fffaf0" stroke="#b8893e" stroke-width="2.2"/><path d="M0 ${-h + 22} v-6" stroke="#3a2618" stroke-width="1.6" stroke-linecap="round"/><path class="mm-hand" d="M0 ${-h + 22} h5" stroke="#3a2618" stroke-width="1.3" stroke-linecap="round"/>` +
      `<rect class="mm-lit" x="-5" y="${-h + 42}" width="10" height="14" rx="5" fill="${C.glass}" stroke="#4b3220"/><rect class="mm-lit" x="-5" y="${-h + 66}" width="10" height="14" rx="5" fill="${C.glass}" stroke="#4b3220"/>`;
  }
  function garden() {
    return `<ellipse cx="6" cy="2" rx="50" ry="16" fill="rgba(25,15,5,.18)"/>` +
      `${[[-42, -2], [-34, 6], [-24, 10], [26, 10], [36, 4], [44, -4]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="7" fill="#556b35"/><circle cx="-2" cy="-2" r="4" fill="#6f8a45"/><circle cx="2" cy="-3" r="1.8" fill="${["#e8a0b4", "#f2d16b", "#d9506a", "#c9b6e8", "#f2d16b", "#e8a0b4"][i]}"/></g>`).join("")}` +
      `<path d="M-20 0 L40 18 L52 12 L-6 -4Z" fill="rgba(25,15,5,.25)"/>` +
      `<path d="M-20 0 v-30 M20 0 v-30 M-8 2 v-30 M8 2 v-30" stroke="#fffaf0" stroke-width="3"/><path d="M-24 -30 h48" stroke="#e8dbbd" stroke-width="4"/>` +
      `<path d="M-28 -32 Q0 -66 28 -32Z" fill="${C.roof}"/><path d="M0 -60 Q14 -50 28 -32 L6 -32Z" fill="${C.roofD}"/><circle cx="0" cy="-58" r="3" fill="#d6b06a"/>` +
      `<g transform="translate(48 2)"><path d="M0 0 v-40" stroke="#2b2116" stroke-width="2.4"/><circle cx="0" cy="-44" r="6" fill="#ffe6a6" class="mm-glow"/><path d="M-5 -48 h10 l-2 -4 h-6z" fill="#2b2116"/></g>`;
  }
  function lighthouse() {
    return `<path d="M-10 0 L44 18 L56 12 L6 -4Z" fill="rgba(25,15,5,.3)"/><ellipse cx="0" cy="0" rx="18" ry="6" fill="#8a7a62"/>` +
      `<path d="M-11 0 L-7 -64 H7 L11 0Z" fill="#efe6d0"/><path d="M2 0 L4 -64 H7 L11 0Z" fill="#c8b994"/>` +
      `${[-14, -36].map((y) => `<path d="M${-11 + (-y / 64) * 4} ${y} L${-10 + (-(y - 10) / 64) * 4} ${y - 10} H${10 - (-(y - 10) / 64) * 4} L${11 - (-y / 64) * 4} ${y}Z" fill="#9e2f34"/>`).join("")}` +
      `<rect x="-9" y="-66" width="18" height="3" fill="#2b2116"/><rect x="-6" y="-78" width="12" height="12" fill="#ffe08a" class="mm-glow"/><path d="M-8 -78 L0 -88 L8 -78Z" fill="#2b2116"/>` +
      `<g class="mm-beam" transform="translate(0 -72)"><path d="M0 0 L220 -26 L220 26Z" fill="url(#mm-beam-g)"/><path d="M0 0 L-220 -26 L-220 26Z" fill="url(#mm-beam-g2)"/></g>`;
  }
  function ship(k) {
    return `<g class="mm-ship" data-k="${k}"><path d="M-34 4 q34 10 68 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4" class="mm-wake"/>` +
      `<g class="mm-bob"><path d="M-28 -2 h56 l-9 11 h-38z" fill="#5a3b22"/><path d="M-28 -2 h56 l-2 3 h-52z" fill="#7a5233"/>` +
      `<path d="M-8 -2 v-46 M10 -2 v-40" stroke="#2b2116" stroke-width="1.6"/><path d="M-6 -46 q14 10 0 22z M-6 -22 q16 8 0 18z" fill="#f1e8d2"/><path d="M12 -40 q13 9 0 19z M12 -18 q14 7 0 14z" fill="#e5d9bd"/>` +
      `<path d="M-8 -48 l9 3 l-9 3z" fill="#9e2f34"/></g></g>`;
  }

  /* ---------- the map itself ---------- */
  const laneD = smooth(LANE, false), coastD = smooth(COAST, true), railD = smooth(RAIL, false), riverD = smooth(RIVER, false), riverD2 = smooth(RIVER2, false);
  const depth = [[170, "#2a5f71", "#2b6274"], [136, "#2f6879", "#30697b"], [104, "#367282", "#387484"], [76, "#3f7e8c", "#418090"], [50, "#4b8c97", "#4e8f9a"], [26, "#5e9ea6", "#62a2a9"]];
  let s = `<defs>
      <radialGradient id="mm-sea" cx="45%" cy="50%" r="75%"><stop offset="0" stop-color="#2f6577"/><stop offset=".7" stop-color="#204e60"/><stop offset="1" stop-color="#163a4a"/></radialGradient>
      <linearGradient id="mm-cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c7a52"/><stop offset="1" stop-color="#5a4230"/></linearGradient>
      <radialGradient id="mm-lake" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#6fb0b6"/><stop offset="1" stop-color="#3d7f8c"/></radialGradient>
      <radialGradient id="mm-sun" cx="0" cy="1" r="1"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset=".35" stop-color="#f3a35a" stop-opacity=".32"/><stop offset="1" stop-color="#f3a35a" stop-opacity="0"/></radialGradient>
      <radialGradient id="mm-fog"><stop offset="0" stop-color="#fbf6ea" stop-opacity=".7"/><stop offset=".6" stop-color="#fbf6ea" stop-opacity=".25"/><stop offset="1" stop-color="#fbf6ea" stop-opacity="0"/></radialGradient>
      <radialGradient id="mm-storm" cx="40%" cy="35%"><stop offset="0" stop-color="#d9dde2"/><stop offset=".5" stop-color="#8e979f"/><stop offset=".85" stop-color="#5e6770" stop-opacity=".7"/><stop offset="1" stop-color="#5e6770" stop-opacity="0"/></radialGradient>
      <radialGradient id="mm-shade-g"><stop offset="0" stop-color="#10161a" stop-opacity=".28"/><stop offset="1" stop-color="#10161a" stop-opacity="0"/></radialGradient>
      <linearGradient id="mm-beam-g" x1="0" x2="1"><stop offset="0" stop-color="#fff2c0" stop-opacity=".75"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0"/></linearGradient>
      <linearGradient id="mm-beam-g2" x1="1" x2="0"><stop offset="0" stop-color="#fff2c0" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0"/></linearGradient>
      <clipPath id="mm-land-clip"><path d="${coastD}"/></clipPath>
      <mask id="mm-lane-mask"><path class="mm-lane-reveal" d="${laneD}" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/></mask>
      <mask id="mm-land-mask"><circle class="mm-land-reveal" cx="600" cy="400" r="800" fill="#fff"/></mask>
    </defs>
    <g class="mm-parch" fill="none" stroke="rgba(90,60,30,.22)" stroke-width="1.2" stroke-linecap="round">
      <path d="M0 210 C80 190 120 240 60 300 S 10 420 70 470" stroke-dasharray="6 5"/><path d="M1200 520 C1140 560 1170 640 1100 700 S 1010 740 980 760" stroke-dasharray="6 5"/>
      <path d="M300 0 C330 60 400 80 380 140"/><path d="M1160 80 C1120 120 1150 170 1190 190"/>
      <g stroke="rgba(90,60,30,.3)">${Array.from({ length: 9 }, (_, k) => `<path d="M${30 + k * 16} ${700 - k * 4} l10 -22 l10 22"/>`).join("")}${Array.from({ length: 7 }, (_, k) => `<path d="M${1110 + (k % 3) * 22} ${120 + Math.floor(k / 3) * 26} l10 -20 l10 20"/>`).join("")}</g>
    </g>
    <g class="mm-land" mask="url(#mm-land-mask)">
      <path d="${coastD}" fill="none" stroke="rgba(120,140,80,.28)" stroke-width="26" stroke-linejoin="round"/>
      <path d="${coastD}" fill="none" stroke="rgba(120,140,80,.35)" stroke-width="10" stroke-linejoin="round"/>
      <g clip-path="url(#mm-land-clip)"><rect width="${W}" height="${H}" fill="#c2c08c"/><image class="mm-terrain" width="${W}" height="${H}" preserveAspectRatio="none"/>
        <g class="mm-river" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="${riverD}" stroke="#d9cfa8" stroke-width="34"/><path d="${riverD2}" stroke="#d9cfa8" stroke-width="18"/>
          <path d="${riverD}" stroke="#5f97a8" stroke-width="28"/><path d="${riverD2}" stroke="#5f97a8" stroke-width="13"/>
          <path d="${riverD}" stroke="#7fb3bf" stroke-width="18"/><path d="${riverD2}" stroke="#7fb3bf" stroke-width="7"/>
          <path class="mm-flow" d="${riverD}" stroke="rgba(240,250,250,.55)" stroke-width="1.4" stroke-dasharray="10 26"/>
          <path class="mm-flow mm-flow2" d="${riverD}" stroke="rgba(240,250,250,.35)" stroke-width="1" stroke-dasharray="6 40" transform="translate(5 2)"/>
        </g>
      </g>
      <ellipse cx="544" cy="318" rx="56" ry="27" fill="#d9cfa8"/><ellipse cx="544" cy="318" rx="51" ry="23" fill="url(#mm-lake)"/><ellipse cx="532" cy="312" rx="24" ry="6" fill="rgba(255,255,255,.28)" class="mm-glint"/>
    </g>
    <path class="mm-ink" d="${coastD}" fill="none" stroke="#3a2a1a" stroke-width="1.4" stroke-linejoin="round" opacity=".75"/>
    <g class="mm-rail"><path d="${railD}" fill="none" stroke="#5a4430" stroke-width="7" stroke-dasharray="2 4"/><path d="${railD}" fill="none" stroke="#3a2a1c" stroke-width="5.2"/><path d="${railD}" fill="none" stroke="#d7c49a" stroke-width="2.6"/></g>
    <g class="mm-lane" mask="url(#mm-lane-mask)">
      <path d="${laneD}" fill="none" stroke="#ffcf6e" stroke-width="16" stroke-linecap="round" opacity=".16"/>
      <path d="${laneD}" fill="none" stroke="#ffd98a" stroke-width="8" stroke-linecap="round" opacity=".35"/>
      <path d="${laneD}" fill="none" stroke="#c9ab74" stroke-width="5" stroke-linecap="round"/>
      <path d="${laneD}" fill="none" stroke="#fff2cc" stroke-width="2.2" stroke-linecap="round"/>
      <path d="${laneD}" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="2 90" class="mm-spark"/>
      <path d="${laneD}" fill="none" stroke="#ffe7a8" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1.5 140" class="mm-spark mm-spark2"/>
    </g>
    <g class="mm-trees"></g>
    <g class="mm-places"></g>
    <g class="mm-train"><g class="mm-car" data-c="0"><rect x="-11" y="-9" width="22" height="9" rx="1.5" fill="#7B1E24"/><rect x="-11" y="-11" width="22" height="3" rx="1" fill="#4A0E13"/><rect x="-8" y="-7" width="4" height="3" fill="#ffd98e"/><rect x="-1" y="-7" width="4" height="3" fill="#ffd98e"/><rect x="6" y="-7" width="3" height="3" fill="#ffd98e"/></g>
      <g class="mm-car" data-c="1"><rect x="-11" y="-9" width="22" height="9" rx="1.5" fill="#5c6638"/><rect x="-11" y="-11" width="22" height="3" rx="1" fill="#2f3321"/><rect x="-8" y="-7" width="4" height="3" fill="#ffd98e"/><rect x="-1" y="-7" width="4" height="3" fill="#ffd98e"/><rect x="6" y="-7" width="3" height="3" fill="#ffd98e"/></g>
      <g class="mm-car" data-c="2"><rect x="-12" y="-10" width="18" height="10" rx="2" fill="#1f1a16"/><rect x="2" y="-15" width="10" height="15" rx="1.5" fill="#2b2420"/><rect x="-9" y="-15" width="4" height="6" fill="#1f1a16"/><circle cx="-7" cy="0" r="3" fill="#4a3a2c"/><circle cx="4" cy="0" r="3" fill="#4a3a2c"/><rect x="4" y="-13" width="5" height="4" fill="#ffd98e"/></g></g>
    <g class="mm-steam"></g>
    <g class="mm-bridges"></g>
    <g class="mm-steamer"><path d="M-14 -4 h26 l4 4 l-4 4 h-26z" fill="#f1e6cc" stroke="#3a2a1a" stroke-width=".8"/><rect x="-8" y="-3" width="12" height="6" fill="#7B1E24"/><rect x="-2" y="-9" width="4" height="7" fill="#2b2116"/><circle cx="-11" cy="0" r="3" fill="#5a3b22"/></g>
    <g class="mm-start" transform="translate(158 604)"><circle r="5" fill="#fff2cc" stroke="#3a2a1a" stroke-width="1.4"/><circle r="2" fill="#7B1E24"/><text x="10" y="18" font-family="Instrument Serif, serif" font-style="italic" font-size="15" fill="#2b2116" stroke="#efe3c2" stroke-width="3" paint-order="stroke">start here</text></g>
    <g class="mm-fogs">${[[720, 210, 140, 46], [980, 330, 120, 40], [420, 560, 150, 44], [880, 640, 130, 36]].map(([x, y, rx, ry]) => `<ellipse class="mm-fog" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#mm-fog)"/>`).join("")}</g>
    <g class="mm-gulls" fill="none" stroke="#3a2a1a" stroke-width="1.2" stroke-linecap="round"><path class="mm-gull" d="M640 90 q5 -5 10 0 q5 -5 10 0"/><path class="mm-gull" style="--d:.6s" d="M672 76 q4 -4 8 0 q4 -4 8 0"/></g>
    <g class="mm-compass" transform="translate(88 92)">
      <circle r="44" fill="rgba(244,234,208,.92)" stroke="#3a2a1a" stroke-width="1"/><circle r="38" fill="none" stroke="#3a2a1a" stroke-width=".6"/>
      <g stroke="#3a2a1a" stroke-width=".6">${Array.from({ length: 32 }, (_, k) => `<path d="M0 -38 v${k % 4 ? 3 : 6}" transform="rotate(${k * 11.25})"/>`).join("")}</g>
      <g class="mm-needle">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M0 -32 L5 0 H0Z" fill="#3a2a1a"/><path d="M0 -32 L-5 0 H0Z" fill="#f4ead0" stroke="#3a2a1a" stroke-width=".6"/></g>`).join("")}${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a})"><path d="M0 -20 L3.5 0 H0Z" fill="#7B1E24"/><path d="M0 -20 L-3.5 0 H0Z" fill="#f4ead0" stroke="#7B1E24" stroke-width=".6"/></g>`).join("")}</g>
      <circle r="2.4" fill="#b8893e"/>
    </g>
    <g class="mm-cartouche" transform="translate(660 62)"><text y="0" text-anchor="middle" font-family="Gloock, serif" font-size="24" fill="#2b2116" letter-spacing="2" transform="rotate(-3)">MEMORY LANE</text><text y="20" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="14" fill="#5a4630" transform="rotate(-3)">in the golden years</text><path d="M-60 32 h120" stroke="#2b2116" stroke-width="1" transform="rotate(-3)"/></g>
    <g class="mm-roller"><circle r="6.5" fill="#1b1410"/><circle r="2.8" fill="#d9a54e"/><circle r=".9" fill="#1b1410"/></g>`;
  svg.innerHTML = s;

  /* Painted terrain: a height map from layered noise, hills where the map has them, parchment-coloured
     lowlands with soft green meadows, lit from the north-west. Painted once to a canvas. */
  function paintTerrain() {
    const cw = W, ch = H, perm = new Uint8Array(512);
    let sd = 5; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 256; i++) perm[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
    const fade = (t) => t * t * (3 - 2 * t);
    const vn = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), u = fade(x - xi), v = fade(y - yi), X = xi & 255, Y = yi & 255;
      const a = perm[perm[X] + Y] / 255, b = perm[perm[X + 1] + Y] / 255, c = perm[perm[X] + Y + 1] / 255, d = perm[perm[X + 1] + Y + 1] / 255;
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    const HILLS = [[650, 196, 95, 0.62], [850, 156, 85, 0.58], [226, 340, 70, 0.42], [995, 200, 70, 0.34], [470, 600, 80, 0.16], [940, 580, 70, 0.18]];
    const h = new Float32Array(cw * ch), veg = new Float32Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      let n = 0, amp = 0.5, f = 1 / 150;
      for (let o = 0; o < 5; o++) { n += amp * vn(x * f, y * f); amp *= 0.5; f *= 2.05; }
      for (const [hx, hy, hr, ha] of HILLS) { const d2 = (x - hx) ** 2 + (y - hy) ** 2; n += ha * Math.exp(-d2 / (2 * hr * hr)) * (0.7 + 0.6 * vn(x / 22, y / 22)); }
      const i = y * cw + x; h[i] = n; veg[i] = vn(x / 90 + 40, y / 90 + 40) * 0.7 + vn(x / 30, y / 30) * 0.3;
    }
    const RAMP = [[0.3, [196, 196, 148]], [0.5, [184, 188, 134]], [0.66, [176, 168, 122]], [0.82, [160, 140, 104]], [0.98, [150, 130, 102]], [1.25, [232, 226, 214]]];
    const colour = (v) => {
      if (v <= RAMP[0][0]) return RAMP[0][1];
      for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) {
        const [a0, c0] = RAMP[i - 1], [a1, c1] = RAMP[i], t = (v - a0) / (a1 - a0);
        return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
      }
      return RAMP[RAMP.length - 1][1];
    };
    const c = document.createElement("canvas"); c.width = cw; c.height = ch;
    const ctx = c.getContext("2d"), img = ctx.createImageData(cw, ch), px = img.data;
    const L = [-0.6, -0.65, 0.48], k = 26;
    for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
      const i = y * cw + x, dx = (h[i + 1] - h[i - 1]) * k, dy = (h[i + cw] - h[i - cw]) * k;
      const len = Math.hypot(dx, dy, 1), sh = Math.max(0, (-dx * L[0] - dy * L[1] + L[2]) / len);
      let col = colour(h[i]);
      const g = Math.max(0, Math.min(1, (veg[i] - 0.5) * 3.2)) * (h[i] < 0.8 ? 1 : 0.2);   // meadows
      col = [col[0] + (132 - col[0]) * g * 0.6, col[1] + (156 - col[1]) * g * 0.6, col[2] + (88 - col[2]) * g * 0.6];
      const lit = 0.55 + 0.75 * sh, grain = 0.96 + rr() * 0.08;
      px[i * 4] = col[0] * lit * grain; px[i * 4 + 1] = col[1] * lit * grain; px[i * 4 + 2] = col[2] * lit * grain; px[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    svg.querySelector(".mm-terrain").setAttribute("href", c.toDataURL("image/jpeg", 0.9));
  }
  (window.requestIdleCallback || ((f) => setTimeout(f, 120)))(paintTerrain);

  // forests: dense groves of round trees and pines, lit like the hills
  const lane = svg.querySelector(".mm-lane path"), laneLen = lane.getTotalLength(), rail = svg.querySelector(".mm-rail path"), railLen = rail.getTotalLength();
  const near = [];
  for (let l = 0; l <= laneLen; l += 12) { const p = lane.getPointAtLength(l); near.push([p.x, p.y, 18]); }
  for (let l = 0; l <= railLen; l += 12) { const p = rail.getPointAtLength(l); near.push([p.x, p.y, 16]); }
  const river = svg.querySelector(".mm-river path"), riverLen = river.getTotalLength(), river2 = svg.querySelectorAll(".mm-river path")[1];
  for (let l = 0; l <= riverLen; l += 10) { const p = river.getPointAtLength(l); near.push([p.x, p.y, 24]); }
  for (let l = 0; l <= river2.getTotalLength(); l += 10) { const p = river2.getPointAtLength(l); near.push([p.x, p.y, 16]); }
  // stone bridges wherever the lane or the railway crosses the river
  const crossings = (a, aLen, b, bLen) => {
    const out = [], bp = [];
    for (let l = 0; l <= bLen; l += 3) { const p = b.getPointAtLength(l); bp.push([p.x, p.y]); }
    for (let l = 0; l <= aLen; l += 3) {
      const p = a.getPointAtLength(l);
      if (bp.some(([x, y]) => Math.hypot(x - p.x, y - p.y) < 3) && out.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > 40)) {
        const q = a.getPointAtLength(Math.min(aLen, l + 4)), o = a.getPointAtLength(Math.max(0, l - 4));
        out.push({ x: p.x, y: p.y, ang: Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI });
      }
    }
    return out;
  };
  svg.querySelector(".mm-bridges").innerHTML = crossings(lane, laneLen, river, riverLen).concat(crossings(rail, railLen, river, riverLen)).map(({ x, y, ang }) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="-24" y="-8" width="48" height="16" rx="2" fill="rgba(20,15,5,.3)" transform="translate(2 4)"/><rect x="-24" y="-7" width="48" height="14" rx="2" fill="#cdbb95"/><rect x="-24" y="-7" width="48" height="3" fill="#a8946c"/><rect x="-24" y="4" width="48" height="3" fill="#a8946c"/>${[-16, -5, 6, 17].map((bx) => `<rect x="${bx - 1.5}" y="-9" width="3" height="3" fill="#8a7650"/><rect x="${bx - 1.5}" y="6" width="3" height="3" fill="#8a7650"/>`).join("")}</g>`).join("");
  const clear = (x, y) => PLACES.every((p) => Math.hypot(p.x - x, (p.y - y) * 1.2) > 70) && near.every(([lx, ly, m]) => Math.hypot(lx - x, ly - y) > m) &&
    Math.hypot((x - 544) / 70, (y - 318) / 38) > 1 && Math.hypot(158 - x, 604 - y) > 40 ;
  const GROVES = [[330, 560, 70], [460, 290, 60], [640, 560, 50], [770, 250, 55], [1010, 300, 55], [900, 440, 50], [190, 430, 50], [700, 470, 40], [1060, 500, 40], [380, 650, 30], [300, 360, 40]];
  const trees = [];
  for (let tries = 0; trees.length < 300 && tries < 12000; tries++) {
    const [gx, gy, gr] = GROVES[Math.floor(rnd() * GROVES.length)], a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * gr * 1.2;
    const stray = rnd() < 0.15, x = stray ? r(90, 1120) : gx + Math.cos(a) * d, y = stray ? r(130, 680) : gy + Math.sin(a) * d * 0.8;
    if (deepInside(x, y, 16) && clear(x, y) && trees.every((t) => Math.hypot(t[0] - x, t[1] - y) > 9.5)) trees.push([x, y]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  svg.querySelector(".mm-trees").innerHTML = trees.map(([x, y]) => {
    const k = r(0.85, 1.25), pine = rnd() < 0.42, c = ["#3f5a2c", "#4a6632", "#36502a", "#56703a"][Math.floor(rnd() * 4)];
    return `<g class="mm-tree" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><ellipse cx="6" cy="1" rx="9" ry="3" fill="rgba(20,15,5,.35)"/>` +
      (pine ? `<path d="M0 -20 L6.5 -1 H-6.5Z" fill="${c}"/><path d="M0 -20 L6.5 -1 H1Z" fill="rgba(0,0,0,.25)"/><path d="M0 -20 L-3 -10 L0 -11Z" fill="rgba(255,255,220,.15)"/>`
        : `<rect x="-1" y="-5" width="2" height="5" fill="#4a3220"/><circle cy="-9" r="6.5" fill="${c}"/><circle cx="2" cy="-7.5" r="4.8" fill="rgba(0,0,0,.22)"/><circle cx="-2.2" cy="-11.5" r="2.6" fill="rgba(240,240,200,.2)"/>`) + `</g>`;
  }).join("");

  // the seven places, back to front
  const placesG = svg.querySelector(".mm-places");
  PLACES.map((p, i) => [p, i]).sort((a, b) => a[0].y - b[0].y).forEach(([p, i]) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${p.x} ${p.y})`);
    g.setAttribute("class", "mm-place");
    g.dataset.i = i;
    g.innerHTML = `<g class="mm-bld">${p.draw()}</g>`;
    placesG.appendChild(g);
    const b = g.firstChild.getBBox();
    p.lift = Math.max(40, -b.y + 6);
  });

  // pins and labels (HTML, so they are real links for keyboards and screen readers)
  pinsBox.innerHTML = PLACES.map((p, i) =>
    `<a class="mm-pin" href="${p.href}" data-i="${i}" style="left:${(p.x / W) * 100}%;top:${((p.y - p.lift) / H) * 100}%" aria-label="${p.name}: ${p.sub}. Press once to look closer, again to go there.">
      <span class="mm-label"><strong>${p.name}</strong><em>${p.sub}</em></span><span class="mm-marker"><b>${i + 1}</b></span><span class="mm-stem"></span></a>`).join("");
  legend.innerHTML = PLACES.map((p, i) => `<li><button type="button" data-i="${i}"><b>${i + 1}</b>${p.name}</button></li>`).join("");
  const pins = [...pinsBox.querySelectorAll(".mm-pin")], placeEls = [...placesG.children];
  const bldOf = (i) => placeEls.find((el) => +el.dataset.i === i).querySelector(".mm-bld");
  // phones: the card lives under the map; wider screens: it floats over the map
  const narrow = matchMedia("(max-width: 760px)");
  const placeCard = () => { (narrow.matches ? root.querySelector(".mm-frame") : view).appendChild(card); };
  placeCard(); narrow.addEventListener("change", placeCard);

  /* ---------- zooming in and out ---------- */
  let active = -1;
  const z = { s: 1, x: 0, y: 0 };
  const apply = () => { world.style.transform = `translate(${z.x}px, ${z.y}px) scale(${z.s})`; world.style.setProperty("--z", z.s); };
  function to(s, x, y, dur) {
    if (window.gsap && !calm()) gsap.to(z, { s, x, y, duration: dur, ease: "power3.inOut", onUpdate: apply, overwrite: true });
    else { Object.assign(z, { s, x, y }); apply(); }
  }
  function focus(i) {
    const p = PLACES[i], vw = view.clientWidth, vh = view.clientHeight, s = vw < 640 ? 2.1 : 1.7;
    const x = Math.min(0, Math.max(vw - vw * s, vw / 2 - (p.x / W) * vw * s));
    const y = Math.min(0, Math.max(vh - vh * s, vh * 0.48 - ((p.y - 30) / H) * vh * s));
    active = i;
    root.classList.add("is-zoomed");
    pins.forEach((el, k) => el.classList.toggle("is-active", k === i));
    placeEls.forEach((el) => el.classList.toggle("is-active", +el.dataset.i === i));
    card.querySelector(".mm-card-num").textContent = i + 1;
    card.querySelector(".mm-card-step").textContent = `Stop ${i + 1} of ${PLACES.length}`;
    card.querySelector(".mm-card-title").textContent = p.name;
    card.querySelector(".mm-card-sub").textContent = p.sub;
    card.querySelector(".mm-card-text").textContent = p.text;
    const go = card.querySelector(".mm-go");
    go.href = p.href; go.firstChild.textContent = p.go + " ";
    card.hidden = false;
    to(s, x, y, 1.3);
    if (window.gsap && !calm()) {
      gsap.fromTo(card, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.55, ease: "power3.out", overwrite: true });
      gsap.fromTo(bldOf(i), { scaleY: 0.86, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.9, delay: 0.95, ease: "elastic.out(1.1, 0.4)", transformOrigin: "50% 100%" });
    }
  }
  function unfocus() {
    if (active < 0) return;
    active = -1;
    root.classList.remove("is-zoomed");
    pins.forEach((el) => el.classList.remove("is-active"));
    placeEls.forEach((el) => el.classList.remove("is-active"));
    if (window.gsap && !calm()) gsap.to(card, { y: 20, opacity: 0, duration: 0.3, ease: "power2.in", onComplete: () => { card.hidden = true; } });
    else card.hidden = true;
    to(1, 0, 0, 1.1);
  }
  function visit(i, from) {
    const href = PLACES[i].href;
    if (calm() || !window.gsap) { location.href = href; return; }
    const b = (from || pins[i]).getBoundingClientRect(), dot = document.createElement("div");
    dot.className = "mm-leave";
    dot.style.left = b.left + b.width / 2 + "px"; dot.style.top = b.top + b.height / 2 + "px";
    document.body.appendChild(dot);
    const R = Math.hypot(innerWidth, innerHeight) / 10;
    gsap.timeline({ onComplete: () => { location.href = href; } })
      .to(pins[i].querySelector(".mm-marker"), { scale: 1.35, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" })
      .fromTo(dot, { scale: 0 }, { scale: R, duration: 0.7, ease: "power3.in" }, 0.1);
  }
  addEventListener("pageshow", () => document.querySelectorAll(".mm-leave").forEach((d) => d.remove()));

  pinsBox.addEventListener("click", (e) => {
    const pin = e.target.closest(".mm-pin"); if (!pin) return;
    e.preventDefault();
    const i = +pin.dataset.i;
    if (active === i) visit(i); else focus(i);
  });
  svg.addEventListener("click", (e) => {
    const pl = e.target.closest(".mm-place");
    if (pl) { const i = +pl.dataset.i; if (active === i) visit(i); else focus(i); }
    else unfocus();
  });
  legend.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    focus(+b.dataset.i);
    root.querySelector(".mm-frame").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
  });
  card.querySelector(".mm-close").addEventListener("click", unfocus);
  card.querySelector(".mm-prev").addEventListener("click", () => focus((active + PLACES.length - 1) % PLACES.length));
  card.querySelector(".mm-next").addEventListener("click", () => focus((active + 1) % PLACES.length));
  card.querySelector(".mm-go").addEventListener("click", (e) => { e.preventDefault(); visit(active, e.currentTarget); });
  root.querySelector(".mm-reset").addEventListener("click", unfocus);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && active >= 0) unfocus(); });
  addEventListener("resize", () => { if (active >= 0) focus(active); });
  const hover = (i, on) => { pins[i] && pins[i].classList.toggle("is-hover", on); const el = placeEls.find((p) => +p.dataset.i === i); el && el.classList.toggle("is-hover", on); };
  pins.forEach((p, i) => { p.addEventListener("pointerenter", () => hover(i, true)); p.addEventListener("pointerleave", () => hover(i, false)); });
  placeEls.forEach((p) => { p.addEventListener("pointerenter", () => hover(+p.dataset.i, true)); p.addEventListener("pointerleave", () => hover(+p.dataset.i, false)); });

  /* ---------- things that move along paths: the rolling record, the train ---------- */
  const roller = svg.querySelector(".mm-roller"), reveal = svg.querySelector(".mm-lane-reveal");
  const putRoller = (t) => { const L = t * laneLen, p = lane.getPointAtLength(L); roller.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - 5).toFixed(1)}) rotate(${(L * 8.8) % 360})`); };
  const cars = [...svg.querySelectorAll(".mm-car")], steamG = svg.querySelector(".mm-steam");
  const putTrain = (t, dir) => {
    cars.forEach((car, k) => {
      const off = (dir > 0 ? k : 2 - k) * 25, L = Math.max(0, Math.min(railLen, t * (railLen - 60) + off));
      const a = rail.getPointAtLength(Math.max(0, L - 2)), b = rail.getPointAtLength(Math.min(railLen, L + 2)), p = rail.getPointAtLength(L);
      let ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      car.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y + 1).toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${dir > 0 ? 1 : -1} 1)`);
    });
  };
  reveal.style.strokeDasharray = laneLen; reveal.style.strokeDashoffset = 0;
  if (!window.gsap || calm()) { putRoller(0.02); putTrain(0.3, 1); root.classList.add("is-in"); return; }

  /* ---------- the entrance: the map is drawn in like a cartographer at work ---------- */
  const ink = svg.querySelector(".mm-ink"), inkLen = ink.getTotalLength(), landReveal = svg.querySelector(".mm-land-reveal");
  const pinParts = pins.map((p) => [...p.children]);
  gsap.set(ink, { strokeDasharray: inkLen, strokeDashoffset: inkLen });
  gsap.set(reveal, { strokeDashoffset: laneLen });
  gsap.set(".lane-map .mm-bld", { scale: 0, transformOrigin: "50% 100%" });
  gsap.set(".lane-map .mm-tree", { opacity: 0 });
  gsap.set(pinParts.flat(), { opacity: 0, y: -18 });
  gsap.set(".lane-map .mm-parch, .lane-map .mm-rail, .lane-map .mm-train, .lane-map .mm-bridges, .lane-map .mm-steamer, .lane-map .mm-fogs", { opacity: 0 });
  gsap.set(".lane-map .mm-compass, .lane-map .mm-cartouche, .lane-map .mm-start", { opacity: 0 });
  gsap.set(roller, { opacity: 0 });
  const intro = gsap.timeline({ paused: true, defaults: { force3D: false } })
    .to(ink, { strokeDashoffset: 0, duration: 2, ease: "power1.inOut" })
    .to(".lane-map .mm-parch", { opacity: 1, duration: 1.4, ease: "sine.out" }, 0.3)
    .fromTo(landReveal, { attr: { r: 0 } }, { attr: { r: 760 }, duration: 1.9, ease: "power2.inOut" }, 0.8)
    .to(".lane-map .mm-compass", { opacity: 1, duration: 0.8 }, 1)
    .fromTo(".lane-map .mm-needle", { rotation: -160, svgOrigin: "0 0" }, { rotation: 0, svgOrigin: "0 0", duration: 2.4, ease: "elastic.out(1, 0.4)" }, 1)
    .to(".lane-map .mm-cartouche", { opacity: 1, duration: 0.8 }, 1.4)
    .to(".lane-map .mm-tree", { opacity: 1, duration: 0.6, stagger: { each: 0.0035, from: "random" } }, 1.6)
    .to(".lane-map .mm-rail, .lane-map .mm-bridges, .lane-map .mm-steamer", { opacity: 1, duration: 0.8 }, 2)
    .to(".lane-map .mm-fogs", { opacity: 1, duration: 1.6 }, 2.2)
    .to(".lane-map .mm-start", { opacity: 1, duration: 0.5 }, 2.3)
    .to(reveal, { strokeDashoffset: 0, duration: 3, ease: "power1.inOut" }, 2.4);
  PLACES.forEach((p, i) => {
    const t = 2.4 + 3 * (i / (PLACES.length - 1)) * 0.92;
    intro.fromTo(bldOf(i), { scale: 0, y: 6 }, { scale: 1, y: 0, duration: 0.9, ease: "back.out(1.7)" }, t)
      .to(pinParts[i], { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 }, t + 0.3);
  });
  intro.to(".lane-map .mm-train", { opacity: 1, duration: 0.6 }, 3)
    .to(roller, { opacity: 1, duration: 0.6 }, 5.6)
    .add(() => { root.classList.add("is-in"); rolling.play(); trainRun.play(); }, 5.6);

  const rollState = { t: 0 };
  const rolling = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.5 })
    .fromTo(rollState, { t: 0 }, { t: 1, duration: 28, ease: "none", onUpdate: () => putRoller(rollState.t) })
    .to(roller, { opacity: 0, duration: 0.6 }, 27.4).set(roller, { opacity: 1 }, 29);
  putRoller(0);

  // the little train runs along the south shore and back, puffing steam
  const tr = { t: 0, dir: 1 };
  let lastPuff = 0;
  const puff = () => {
    const engine = cars[2].transform.baseVal.consolidate(); if (!engine) return;
    const m = engine.matrix, c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", (m.e + m.a * 7).toFixed(1)); c.setAttribute("cy", (m.f + m.b * 7 - 17).toFixed(1)); c.setAttribute("r", 3); c.setAttribute("fill", "#f6f1e6");
    steamG.appendChild(c);
    gsap.to(c, { attr: { r: 9, cy: "-=22", cx: `+=${-6 * tr.dir}` }, opacity: 0, duration: 2.2, ease: "power1.out", onComplete: () => c.remove() });
  };
  const trainStep = () => { putTrain(tr.t, tr.dir); const now = performance.now(); if (now - lastPuff > 380) { lastPuff = now; puff(); } };
  const trainRun = gsap.timeline({ paused: true, repeat: -1 })
    .set(tr, { dir: 1 }).fromTo(tr, { t: 0 }, { t: 1, duration: 16, ease: "sine.inOut", onUpdate: trainStep })
    .set(tr, { dir: -1 }, "+=1.6").fromTo(tr, { t: 1 }, { t: 0, duration: 16, ease: "sine.inOut", onUpdate: trainStep, immediateRender: false })
    .to({}, { duration: 1.6 });
  putTrain(0, 1);

  if (window.ScrollTrigger) ScrollTrigger.create({ trigger: view, start: "top 80%", once: true, onEnter: () => intro.play() });
  else intro.play();

  // a little steamer paddles down the river and back
  const steamer = svg.querySelector(".mm-steamer"), boat = { t: 0 };
  const putBoat = () => { const L = 10 + boat.t * (riverLen * 0.82), p = river.getPointAtLength(L), q = river.getPointAtLength(L + 3); steamer.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(1)}) scale(${boat.dir || 1} 1)`); };
  putBoat();
  gsap.timeline({ repeat: -1 }).set(boat, { dir: 1 }).to(boat, { t: 1, duration: 26, ease: "sine.inOut", onUpdate: putBoat }).set(boat, { dir: -1 }, "+=1").to(boat, { t: 0, duration: 26, ease: "sine.inOut", onUpdate: putBoat }).to({}, { duration: 1 });
  // fog banks and the storm drift; the lighthouse turns
  svg.querySelectorAll(".mm-fog").forEach((f, k) => gsap.to(f, { x: [90, -80, 70, -60][k], opacity: [0.6, 0.9, 0.7, 0.8][k], duration: [22, 26, 24, 20][k], ease: "sine.inOut", yoyo: true, repeat: -1 }));
  gsap.to(".lane-map .mm-gulls", { x: 300, y: 40, duration: 36, ease: "sine.inOut", yoyo: true, repeat: -1 });
})();
