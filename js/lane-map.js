/* The map of Memory Lane: an illustrated island under the hero. A winding lane joins seven places,
   one for each part of the site. First tap on a place flies the map in to it and opens a little card;
   a second tap (or "Visit") takes you there. Everything is drawn here in SVG, so it stays sharp when zoomed. */
(function () {
  const root = document.querySelector(".lane-map");
  if (!root) return;
  const view = root.querySelector(".mm-view"), world = root.querySelector(".mm-world"), svg = root.querySelector(".mm-svg");
  const pinsBox = root.querySelector(".mm-pins"), card = root.querySelector(".mm-card"), legend = root.querySelector(".mm-legend");
  const W = 1200, H = 760, NS = "http://www.w3.org/2000/svg";
  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PLACES = [
    { x: 250, y: 520, name: "Radio Tower", lift: 128, sub: "Turn on the radio", text: "Real stations from the 1950s to the 1990s, all on one big, friendly dial.", href: "radio.html", go: "Turn on the radio", draw: tower },
    { x: 400, y: 392, name: "Record Shop", lift: 92, sub: "Your record crate", text: "The songs you saved, kept safe on this device and ready to play again.", href: "radio.html#crate", go: "Open the crate", draw: shop },
    { x: 560, y: 545, name: "Family Cottage", lift: 104, sub: "Who's listening today?", text: "Make a listener card for Grandma or Grandpa and find their golden years.", href: "family.html", go: "Meet the family", draw: cottage },
    { x: 692, y: 330, name: "Diary Library", lift: 72, sub: "The memory wall", text: "Every song holds a story. Read the memories the family has pinned up.", href: "diary.html#wall", go: "Read the wall", draw: library },
    { x: 822, y: 492, name: "Post Box", lift: 76, sub: "Post a memory", text: "Write a new page for the Memory Diary while the song is still playing.", href: "diary.html#write", go: "Write a memory", draw: postbox },
    { x: 922, y: 250, name: "Gazette Tower", lift: 142, sub: "Our story", text: "Why Memory Lane exists, who it's for, and how it was made.", href: "about.html", go: "Read our story", draw: clocktower },
    { x: 1032, y: 412, name: "Comfort Garden", lift: 70, sub: "Dial up comfort", text: "Bigger text, calmer motion and softer sound, set just the way you like.", href: "settings.html", go: "Open settings", draw: garden }
  ];
  const COAST = [[110, 560], [86, 470], [138, 398], [126, 330], [206, 286], [298, 298], [330, 226], [420, 204], [500, 246], [560, 196], [640, 164], [722, 196], [782, 146], [872, 112], [962, 132], [1044, 176], [1112, 248], [1124, 330], [1082, 392], [1124, 452], [1094, 522], [1012, 548], [952, 604], [870, 604], [800, 644], [700, 622], [620, 664], [520, 642], [440, 684], [340, 664], [258, 694], [176, 654]];
  const LANE = [[158, 604], [250, 520], [330, 446], [400, 392], [482, 470], [560, 545], [632, 440], [692, 330], [760, 420], [822, 492], [884, 380], [922, 250], [992, 322], [1032, 412]];

  /* ---------- helpers ---------- */
  let seed = 7;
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

  /* ---------- the buildings: each drawn standing on (0,0) ---------- */
  const shadow = (w) => `<ellipse cx="0" cy="2" rx="${w}" ry="${w * 0.28}" fill="rgba(40,30,10,.28)"/>`;
  function tower() {
    return shadow(30) +
      `<rect x="-16" y="-14" width="32" height="14" rx="2" fill="#efe2c4" stroke="#6b4a2e" stroke-width="1.5"/><path d="M-19 -14 h38 l-4 -7 h-30z" fill="#7B1E24"/>` +
      `<g stroke="#5a3b22" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M-12 -14 L0 -86 L12 -14"/><path d="M-9 -34 L7 -50 M9 -34 L-7 -50 M-6 -56 L4 -68 M6 -56 L-4 -68 M-10 -30 H10 M-6 -52 H6 M-3 -70 H3"/></g>` +
      `<circle cx="0" cy="-89" r="4.5" fill="#e0483c" class="mm-blink"/>` +
      `<g class="mm-signal" fill="none" stroke="#e3b86b" stroke-width="2.4" stroke-linecap="round"><path d="M-12 -98 a16 16 0 0 1 24 0"/><path d="M-20 -106 a27 27 0 0 1 40 0"/><path d="M-28 -114 a38 38 0 0 1 56 0"/></g>`;
  }
  function shop() {
    return shadow(40) +
      `<rect x="-34" y="-38" width="68" height="38" fill="#f4e7c9" stroke="#6b4a2e" stroke-width="1.5"/>` +
      `<path d="M-38 -38 L-30 -54 H30 L38 -38Z" fill="#7B1E24" stroke="#4A0E13" stroke-width="1.5"/>` +
      `<g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${-36 + i * 9} -36 h9 v8 a4.5 4.5 0 0 1 -9 0z" fill="${i % 2 ? "#f5ecd9" : "#b5333a"}"/>`).join("")}</g>` +
      `<rect x="-26" y="-22" width="22" height="16" fill="#ffd98e" stroke="#6b4a2e" stroke-width="1.5"/><rect x="6" y="-24" width="16" height="24" fill="#5a3b22"/><circle cx="18" cy="-12" r="1.4" fill="#e3b86b"/>` +
      `<g transform="translate(0 -70)"><rect x="-1.5" y="4" width="3" height="14" fill="#5a3b22"/><g class="mm-spin"><circle r="17" fill="#1b1410" stroke="#3a2a20" stroke-width="1"/><circle r="12" fill="none" stroke="#3a2a20" stroke-width=".8"/><circle r="6.5" fill="#e3b86b"/><circle r="1.6" fill="#1b1410"/><path d="M-3 -13 a13 13 0 0 1 9 2" stroke="rgba(255,255,255,.35)" stroke-width="1.6" fill="none"/></g></g>`;
  }
  function cottage() {
    return shadow(38) +
      `<g class="mm-smoke" fill="#f6f1e6"><circle cx="18" cy="-72" r="5"/><circle cx="22" cy="-84" r="6.5"/><circle cx="17" cy="-98" r="8"/></g>` +
      `<rect x="12" y="-66" width="10" height="20" fill="#8a4a32" stroke="#4a2a1a" stroke-width="1.2"/>` +
      `<rect x="-30" y="-34" width="60" height="34" fill="#f3e3c3" stroke="#6b4a2e" stroke-width="1.5"/>` +
      `<path d="M-38 -32 L0 -66 L38 -32Z" fill="#9c3f2c" stroke="#5a2216" stroke-width="1.5"/><path d="M-30 -40 L0 -60 L30 -40" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.2"/>` +
      `<rect x="-22" y="-26" width="14" height="12" fill="#ffd98e" stroke="#6b4a2e" stroke-width="1.4" class="mm-lit"/><rect x="9" y="-26" width="14" height="12" fill="#ffd98e" stroke="#6b4a2e" stroke-width="1.4" class="mm-lit"/>` +
      `<path d="M-6 0 v-16 a6 6 0 0 1 12 0 v16z" fill="#5a3b22"/>` +
      `<g stroke="#f5ecd9" stroke-width="2"><path d="M-46 0 v-10 M-40 0 v-10 M-34 0 v-10 M-48 -6 H-32 M34 0 v-10 M40 0 v-10 M46 0 v-10 M32 -6 H48"/></g>` +
      `<g fill="#d9506a"><circle cx="-24" cy="-2" r="2.4"/><circle cx="24" cy="-2" r="2.4"/></g>`;
  }
  function library() {
    return shadow(44) +
      `<rect x="-44" y="-6" width="88" height="6" fill="#d9c6a3" stroke="#8a6d48" stroke-width="1"/><rect x="-40" y="-11" width="80" height="5" fill="#e8dbbd" stroke="#8a6d48" stroke-width="1"/>` +
      `<rect x="-36" y="-46" width="72" height="35" fill="#f3e9d2" stroke="#8a6d48" stroke-width="1.4"/>` +
      `${[-28, -14, 0, 14, 28].map((x) => `<rect x="${x - 3}" y="-46" width="6" height="35" fill="#fffaf0" stroke="#b8a27c" stroke-width="1"/>`).join("")}` +
      `<path d="M-42 -46 L0 -70 L42 -46Z" fill="#7B1E24" stroke="#4A0E13" stroke-width="1.5"/><rect x="-42" y="-50" width="84" height="5" fill="#e3b86b"/>` +
      `<g transform="translate(0 -57)" class="mm-book"><path d="M-9 -4 q4.5 -2.5 9 0 q4.5 -2.5 9 0 v9 q-4.5 -2.5 -9 0 q-4.5 -2.5 -9 0z" fill="#f5ecd9" stroke="#4A0E13" stroke-width="1"/><path d="M0 -4 v9" stroke="#4A0E13" stroke-width="1"/></g>`;
  }
  function postbox() {
    return shadow(24) +
      `<rect x="-12" y="-6" width="24" height="6" rx="1" fill="#4a2a1a"/>` +
      `<path d="M-11 -6 V-40 a11 11 0 0 1 22 0 V-6z" fill="#c8302f" stroke="#6a1414" stroke-width="1.5"/>` +
      `<rect x="-13" y="-44" width="26" height="5" rx="2" fill="#9b2222"/><rect x="-7" y="-34" width="14" height="3" rx="1.5" fill="#2a0f0f"/>` +
      `<text x="0" y="-18" text-anchor="middle" font-family="Gloock, serif" font-size="7" fill="#e3b86b">GR</text>` +
      `<g class="mm-letter"><rect x="10" y="-70" width="20" height="13" rx="1.5" fill="#fffaf0" stroke="#8a6d48" stroke-width="1"/><path d="M10 -70 l10 7 l10 -7" fill="none" stroke="#8a6d48" stroke-width="1"/><circle cx="20" cy="-63" r="2.2" fill="#c8302f"/></g>` +
      `<g transform="translate(-32 0)"><rect x="-14" y="-10" width="28" height="3" fill="#8a5a36"/><rect x="-14" y="-16" width="28" height="3" fill="#8a5a36"/><path d="M-11 -7 v7 M11 -7 v7" stroke="#4a2a1a" stroke-width="2"/></g>`;
  }
  function clocktower() {
    return shadow(40) +
      `<rect x="-38" y="-30" width="34" height="30" fill="#efe2c4" stroke="#6b4a2e" stroke-width="1.4"/><path d="M-41 -30 h40 l-4 -8 h-32z" fill="#5c6638"/>` +
      `<g stroke="#8a6d48" stroke-width="1"><path d="M-33 -22 h24 M-33 -17 h24 M-33 -12 h18"/></g>` +
      `<rect x="-6" y="-92" width="34" height="92" fill="#f3e7cd" stroke="#6b4a2e" stroke-width="1.5"/><path d="M-10 -92 L11 -122 L32 -92Z" fill="#7B1E24" stroke="#4A0E13" stroke-width="1.5"/>` +
      `<path d="M11 -122 v-14" stroke="#4a2a1a" stroke-width="1.6"/><path d="M11 -136 l14 4 l-14 4z" fill="#e3b86b" class="mm-flag"/>` +
      `<circle cx="11" cy="-70" r="11" fill="#fffaf0" stroke="#b8893e" stroke-width="2.4"/><path d="M11 -70 v-7" stroke="#3a2618" stroke-width="1.8" stroke-linecap="round"/><path d="M11 -70 h6" stroke="#3a2618" stroke-width="1.4" stroke-linecap="round" class="mm-hand"/>` +
      `<rect x="4" y="-44" width="14" height="18" fill="#ffd98e" stroke="#6b4a2e" stroke-width="1.2"/><path d="M5 0 v-16 a6 6 0 0 1 12 0 v16z" fill="#5a3b22"/>`;
  }
  function garden() {
    return shadow(42) +
      `${[-38, -30, -22, 22, 30, 38].map((x, i) => `<g transform="translate(${x} ${-2 - (i % 2) * 4})"><path d="M0 0 v-8" stroke="#3f6a2e" stroke-width="1.4"/><circle cy="-9" r="3.2" fill="${["#e8a0b4", "#f2d16b", "#d9506a", "#c9b6e8", "#f2d16b", "#e8a0b4"][i]}"/></g>`).join("")}` +
      `<path d="M-20 0 v-30 M20 0 v-30 M-8 0 v-30 M8 0 v-30" stroke="#fffaf0" stroke-width="3"/><path d="M-24 -30 h48" stroke="#e8dbbd" stroke-width="4"/>` +
      `<path d="M-28 -32 Q0 -66 28 -32Z" fill="#7B1E24" stroke="#4A0E13" stroke-width="1.5"/><circle cx="0" cy="-56" r="3" fill="#e3b86b"/>` +
      `<g transform="translate(46 0)"><path d="M0 0 v-40" stroke="#3a2618" stroke-width="2.4"/><circle cx="0" cy="-44" r="6" fill="#ffe6a6" class="mm-glow"/><path d="M-5 -48 h10 l-2 -4 h-6z" fill="#3a2618"/></g>`;
  }

  /* ---------- build the map ---------- */
  const laneD = smooth(LANE, false);
  const coastD = smooth(COAST, true);
  let s = `<defs>
      <radialGradient id="mm-sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#a9cbbf"/><stop offset=".7" stop-color="#8ab4a8"/><stop offset="1" stop-color="#6f9a8f"/></radialGradient>
      <radialGradient id="mm-grass" cx="55%" cy="40%" r="70%"><stop offset="0" stop-color="#bcc583"/><stop offset=".65" stop-color="#a3ae6c"/><stop offset="1" stop-color="#86924f"/></radialGradient>
      <linearGradient id="mm-cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6440"/><stop offset=".5" stop-color="#6b4a2e"/><stop offset="1" stop-color="#4a3020"/></linearGradient>
      <pattern id="mm-strata" width="40" height="10" patternUnits="userSpaceOnUse"><path d="M0 5 q10 -3 20 0 t20 0" fill="none" stroke="rgba(30,15,5,.25)" stroke-width="1.4"/></pattern>
      <pattern id="mm-tuft" width="34" height="30" patternUnits="userSpaceOnUse"><path d="M6 20 l2 -5 l2 5 M22 8 l1.6 -4 l1.6 4" stroke="rgba(70,90,40,.35)" stroke-width="1.2" fill="none"/></pattern>
      <filter id="mm-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      <mask id="mm-lane-mask"><path class="mm-lane-reveal" d="${laneD}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/></mask>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#mm-sea)"/>
    <g stroke="rgba(255,255,255,.16)" stroke-width="1">${[1, 2, 3, 4, 5].map((i) => `<path d="M${i * 200} 0 V${H}"/>`).join("")}${[1, 2, 3].map((i) => `<path d="M0 ${i * 190} H${W}"/>`).join("")}</g>
    <g class="mm-waves" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round">`;
  for (let i = 0; i < 46; i++) {
    let x, y; do { x = r(20, W - 20); y = r(20, H - 20); } while (inside(x, y) || inside(x, y - 40) || inside(x, y + 40) || inside(x - 40, y) || inside(x + 40, y));
    s += `<path class="mm-wave" style="--d:${r(0, 4).toFixed(2)}s" d="M${x.toFixed(0)} ${y.toFixed(0)} q6 -5 12 0 t12 0"/>`;
  }
  s += `</g>
    <path d="${coastD}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="44" class="mm-foam" transform="translate(0 14)"/>
    <g class="mm-land">
      <path d="${coastD}" fill="url(#mm-cliff)" stroke="#5a3b22" stroke-width="22" stroke-linejoin="round" transform="translate(0 30)"/>
      <path d="${coastD}" fill="url(#mm-strata)" stroke="url(#mm-strata)" stroke-width="22" stroke-linejoin="round" transform="translate(0 30)"/>
      <path d="${coastD}" fill="#e6cf9c" stroke="#e6cf9c" stroke-width="22" stroke-linejoin="round"/>
      <path d="${coastD}" fill="url(#mm-grass)"/>
      <path d="${coastD}" fill="url(#mm-tuft)"/>
      <ellipse cx="544" cy="318" rx="56" ry="27" fill="#e6cf9c"/><ellipse cx="544" cy="318" rx="50" ry="23" fill="#86b2a6"/><ellipse cx="536" cy="313" rx="30" ry="9" fill="rgba(255,255,255,.25)"/>
      <g fill="#93a05e" stroke="rgba(60,70,30,.35)" stroke-width="1.2"><path d="M600 214 q40 -52 84 0z"/><path d="M806 176 q34 -44 70 0z"/><path d="M196 340 q30 -38 62 0z"/></g>
      <path d="M622 196 l18 -22 l18 22z" fill="#f5ecd9" opacity=".7"/>
    </g>
    <g class="mm-lane">
      <path d="${laneD}" fill="none" stroke="#c9ad7c" stroke-width="15" stroke-linecap="round" mask="url(#mm-lane-mask)"/>
      <path d="${laneD}" fill="none" stroke="#f5ead0" stroke-width="10" stroke-linecap="round" mask="url(#mm-lane-mask)"/>
      <path d="${laneD}" fill="none" stroke="#b8893e" stroke-width="2" stroke-dasharray="7 9" stroke-linecap="round" mask="url(#mm-lane-mask)" class="mm-lane-dash"/>
    </g>
    <g class="mm-trees"></g>
    <g class="mm-places"></g>
    <g class="mm-start" transform="translate(150 612)"><path d="M0 0 v-30" stroke="#5a3b22" stroke-width="2.4"/><path d="M0 -30 h30 l6 5 l-6 5 h-30z" fill="#7B1E24"/><text x="15" y="-21.5" text-anchor="middle" font-family="Oswald, sans-serif" font-size="8" letter-spacing="1" fill="#f5ecd9">START</text></g>
    <g class="mm-boat" transform="translate(70 668)"><g class="mm-bob"><path d="M-26 0 h52 l-10 12 h-32z" fill="#7B1E24" stroke="#4A0E13" stroke-width="1.2"/><path d="M0 0 v-44" stroke="#4a2a1a" stroke-width="2"/><path d="M2 -42 q20 18 0 38z" fill="#fffaf0" stroke="#b8a27c"/><path d="M-2 -38 q-16 14 0 32z" fill="#f5ecd9" stroke="#b8a27c"/></g></g>
    <g class="mm-gulls" fill="none" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round"><path class="mm-gull" d="M300 120 q6 -6 12 0 q6 -6 12 0"/><path class="mm-gull" style="--d:.4s" d="M340 100 q5 -5 10 0 q5 -5 10 0"/><path class="mm-gull" style="--d:.8s" d="M1060 640 q6 -6 12 0 q6 -6 12 0"/></g>
    <g class="mm-compass" transform="translate(96 112)"><circle r="40" fill="rgba(251,245,232,.85)" stroke="#8a6d48" stroke-width="1.4"/><circle r="33" fill="none" stroke="#b8893e" stroke-width=".8" stroke-dasharray="2 3"/><g class="mm-needle"><path d="M0 -30 L6 0 L0 30 L-6 0Z" fill="#7B1E24"/><path d="M0 -30 L6 0 L-6 0Z" fill="#b5333a"/><path d="M-30 0 L0 5 L30 0 L0 -5Z" fill="#3a2618" opacity=".75"/></g><circle r="3" fill="#e3b86b"/><text y="-44" text-anchor="middle" font-family="Gloock, serif" font-size="12" fill="#3a2618">N</text></g>
    <g class="mm-ribbon" transform="translate(1028 690)"><path d="M-120 -16 h240 l-12 16 l12 16 h-240 l12 -16z" fill="#7B1E24"/><path d="M-120 -16 h240 v32 h-240z" fill="none"/><text y="5" text-anchor="middle" font-family="Gloock, serif" font-size="14" fill="#f5ecd9" letter-spacing="1">Memory Lane · est. 1950</text></g>
    <g class="mm-clouds"><g class="mm-cloud" transform="translate(240 170)"><ellipse rx="60" ry="18" fill="#fffaf0" opacity=".85"/><ellipse cx="-20" cy="-12" rx="28" ry="18" fill="#fffaf0" opacity=".85"/><ellipse cx="18" cy="-14" rx="32" ry="20" fill="#fffaf0" opacity=".85"/></g><g class="mm-cloud" transform="translate(860 560)"><ellipse rx="70" ry="20" fill="#fffaf0" opacity=".7"/><ellipse cx="16" cy="-14" rx="34" ry="20" fill="#fffaf0" opacity=".7"/></g></g>
    <g class="mm-roller"><circle r="9" fill="#1b1410"/><circle r="4" fill="#e3b86b"/><circle r="1.2" fill="#1b1410"/><path d="M-2 -7 a7 7 0 0 1 6 2" stroke="rgba(255,255,255,.45)" stroke-width="1.4" fill="none"/></g>`;
  svg.innerHTML = s;

  // trees: scattered over the land, never on the lane or a building
  const lane = svg.querySelector(".mm-lane path"), laneLen = lane.getTotalLength(), lanePts = [];
  for (let l = 0; l <= laneLen; l += 14) { const p = lane.getPointAtLength(l); lanePts.push([p.x, p.y]); }
  const clear = (x, y) => PLACES.every((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) > 78) && lanePts.every(([lx, ly]) => Math.hypot(lx - x, ly - y) > 26) &&
    Math.hypot((x - 544) / 70, (y - 318) / 40) > 1 && Math.hypot(150 - x, 600 - y) > 50;
  const trees = [];
  for (let tries = 0; trees.length < 120 && tries < 6000; tries++) {
    const x = r(90, 1120), y = r(130, 680);
    if (deepInside(x, y, 26) && clear(x, y) && trees.every((t) => Math.hypot(t[0] - x, t[1] - y) > 17)) trees.push([x, y]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  svg.querySelector(".mm-trees").innerHTML = trees.map(([x, y]) => {
    const k = r(0.8, 1.25), pine = rnd() < 0.35, c = ["#5f7d3a", "#6d8a42", "#567234", "#7a9448"][Math.floor(rnd() * 4)];
    return `<g class="mm-tree" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k.toFixed(2)})"><ellipse cx="3" cy="1" rx="11" ry="3.5" fill="rgba(40,30,10,.25)"/>` +
      (pine ? `<path d="M0 -30 L10 -4 H-10Z" fill="${c}"/><path d="M0 -30 L10 -4 H2Z" fill="rgba(0,0,0,.15)"/><rect x="-1.5" y="-4" width="3" height="5" fill="#5a3b22"/>`
        : `<rect x="-1.5" y="-8" width="3" height="9" fill="#5a3b22"/><circle cy="-16" r="10" fill="${c}"/><circle cx="3" cy="-13" r="7" fill="rgba(0,0,0,.12)"/><circle cx="-3" cy="-19" r="4" fill="rgba(255,255,255,.14)"/>`) + `</g>`;
  }).join("");

  // the seven places, drawn in order from back to front
  const placesG = svg.querySelector(".mm-places");
  PLACES.map((p, i) => [p, i]).sort((a, b) => a[0].y - b[0].y).forEach(([p, i]) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${p.x} ${p.y})`);
    g.setAttribute("class", "mm-place");
    g.dataset.i = i;
    g.innerHTML = `<g class="mm-bld">${p.draw()}</g>`;
    placesG.appendChild(g);
  });

  // pins and labels (HTML, so they are real links for keyboards and screen readers)
  pinsBox.innerHTML = PLACES.map((p, i) =>
    `<a class="mm-pin" href="${p.href}" data-i="${i}" style="left:${(p.x / W) * 100}%;top:${((p.y - p.lift) / H) * 100}%" aria-label="${p.name}: ${p.sub}. Press once to look closer, again to go there.">
      <span class="mm-label"><strong>${p.name}</strong><em>${p.sub}</em></span><span class="mm-marker"><b>${i + 1}</b></span></a>`).join("");
  legend.innerHTML = PLACES.map((p, i) => `<li><button type="button" data-i="${i}"><b>${i + 1}</b>${p.name}</button></li>`).join("");
  const pins = [...pinsBox.querySelectorAll(".mm-pin")], placeEls = [...placesG.children];
  // phones: the card lives under the map; wider screens: it floats over the map
  const narrow = matchMedia("(max-width: 760px)");
  const placeCard = () => { (narrow.matches ? root.querySelector(".mm-frame") : view).appendChild(card); };
  placeCard(); narrow.addEventListener("change", placeCard);

  /* ---------- zooming in and out ---------- */
  let active = -1, z = { s: 1, x: 0, y: 0 };
  const apply = () => { world.style.transform = `translate(${z.x}px, ${z.y}px) scale(${z.s})`; world.style.setProperty("--z", z.s); };
  function to(s, x, y, dur) {
    if (window.gsap && !calm()) gsap.to(z, { s, x, y, duration: dur, ease: "power3.inOut", onUpdate: apply, overwrite: true });
    else { Object.assign(z, { s, x, y }); apply(); }
  }
  function focus(i) {
    const p = PLACES[i], vw = view.clientWidth, vh = view.clientHeight, s = vw < 640 ? 2.8 : 2.3;
    const x = Math.min(0, Math.max(vw - vw * s, vw / 2 - (p.x / W) * vw * s));
    const y = Math.min(0, Math.max(vh - vh * s, vh * 0.42 - (p.y / H) * vh * s));
    active = i;
    root.classList.add("is-zoomed");
    pins.forEach((el, k) => { el.classList.toggle("is-active", k === i); });
    placeEls.forEach((el) => el.classList.toggle("is-active", +el.dataset.i === i));
    card.querySelector(".mm-card-num").textContent = i + 1;
    card.querySelector(".mm-card-step").textContent = `Stop ${i + 1} of ${PLACES.length}`;
    card.querySelector(".mm-card-title").textContent = p.name;
    card.querySelector(".mm-card-sub").textContent = p.sub;
    card.querySelector(".mm-card-text").textContent = p.text;
    const go = card.querySelector(".mm-go");
    go.href = p.href; go.firstChild.textContent = p.go + " ";
    card.hidden = false;
    to(s, x, y, 1.25);
    if (window.gsap && !calm()) {
      gsap.fromTo(card, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.55, ease: "power3.out", overwrite: true });
      const bld = placeEls.find((el) => +el.dataset.i === i).firstChild;
      gsap.fromTo(bld, { scaleY: 0.82, scaleX: 1.12 }, { scaleY: 1, scaleX: 1, duration: 0.9, delay: 0.9, ease: "elastic.out(1.1, 0.35)", transformOrigin: "50% 100%" });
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
    view.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
  });
  card.querySelector(".mm-close").addEventListener("click", unfocus);
  card.querySelector(".mm-prev").addEventListener("click", () => focus((active + PLACES.length - 1) % PLACES.length));
  card.querySelector(".mm-next").addEventListener("click", () => focus((active + 1) % PLACES.length));
  card.querySelector(".mm-go").addEventListener("click", (e) => { e.preventDefault(); visit(active, e.currentTarget); });
  root.querySelector(".mm-reset").addEventListener("click", unfocus);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && active >= 0) unfocus(); });
  addEventListener("resize", () => { if (active >= 0) focus(active); });
  // hovering a pin or a building lifts both
  const hover = (i, on) => { pins[i] && pins[i].classList.toggle("is-hover", on); const el = placeEls.find((p) => +p.dataset.i === i); el && el.classList.toggle("is-hover", on); };
  pins.forEach((p, i) => { p.addEventListener("pointerenter", () => hover(i, true)); p.addEventListener("pointerleave", () => hover(i, false)); });
  placeEls.forEach((p) => { p.addEventListener("pointerenter", () => hover(+p.dataset.i, true)); p.addEventListener("pointerleave", () => hover(+p.dataset.i, false)); });

  /* ---------- the entrance and the little record rolling down the lane ---------- */
  const roller = svg.querySelector(".mm-roller"), reveal = svg.querySelector(".mm-lane-reveal");
  const putRoller = (t) => { const L = t * laneLen, p = lane.getPointAtLength(L); roller.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - 8).toFixed(1)}) rotate(${(L * 6.4) % 360})`); };
  reveal.style.strokeDasharray = laneLen; reveal.style.strokeDashoffset = 0;
  if (!window.gsap || calm()) { putRoller(0.02); root.classList.add("is-in"); return; }

  const sorted = PLACES.map((p, i) => i);
  gsap.set(reveal, { strokeDashoffset: laneLen });
  gsap.set(".lane-map .mm-bld", { scale: 0, transformOrigin: "50% 100%" });
  gsap.set(".lane-map .mm-tree", { opacity: 0 });
  const pinParts = pins.map((p) => [...p.children]);
  gsap.set(pinParts.flat(), { opacity: 0, y: -40 });
  gsap.set(".lane-map .mm-land", { y: 40, opacity: 0 });
  gsap.set(roller, { opacity: 0 });
  const intro = gsap.timeline({ paused: true, defaults: { force3D: false } })
    .to(".lane-map .mm-land", { y: 0, opacity: 1, duration: 1.2, ease: "power3.out" })
    .to(".lane-map .mm-tree", { opacity: 1, duration: 0.5, stagger: { each: 0.006, from: "random" } }, 0.5)
    .to(reveal, { strokeDashoffset: 0, duration: 2.6, ease: "power1.inOut" }, 0.8);
  sorted.forEach((i) => {
    const t = 0.8 + 2.6 * (i / (PLACES.length - 1)) * 0.92;
    const bld = placeEls.find((el) => +el.dataset.i === i).firstChild;
    intro.to(bld, { scale: 1, duration: 0.8, ease: "back.out(2.4)" }, t)
      .to(pinParts[i], { opacity: 1, y: 0, duration: 0.7, ease: "bounce.out", stagger: 0.08 }, t + 0.25);
  });
  intro.to(roller, { opacity: 1, duration: 0.4 }, 3.4)
    .add(() => { root.classList.add("is-in"); rolling.play(); }, 3.4);
  const rollState = { t: 0 };
  const rolling = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 })
    .fromTo(rollState, { t: 0 }, { t: 1, duration: 22, ease: "none", onUpdate: () => putRoller(rollState.t) })
    .to(roller, { opacity: 0, duration: 0.5 }, 21.5).set(roller, { opacity: 1 }, 22.6);
  putRoller(0);
  if (window.ScrollTrigger) ScrollTrigger.create({ trigger: view, start: "top 78%", once: true, onEnter: () => intro.play() });
  else intro.play();
  // clouds drift slowly across
  svg.querySelectorAll(".mm-cloud").forEach((c, k) => {
    gsap.to(c, { x: k ? -220 : 260, duration: k ? 46 : 38, ease: "sine.inOut", yoyo: true, repeat: -1 });
  });
})();
