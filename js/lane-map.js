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
    { x: 250, y: 520, name: "Radio Tower", lift: 104, sub: "Turn on the radio", text: "Real stations from the 1950s to the 1990s, all on one big, friendly dial.", href: "radio.html", go: "Turn on the radio", draw: tower },
    { x: 400, y: 392, name: "Record Shop", lift: 76, sub: "Your record crate", text: "The songs you saved, kept safe on this device and ready to play again.", href: "radio.html#crate", go: "Open the crate", draw: shop },
    { x: 560, y: 545, name: "Family Cottage", lift: 85, sub: "Who's listening today?", text: "Make a listener card for Grandma or Grandpa and find their golden years.", href: "family.html", go: "Meet the family", draw: cottage },
    { x: 692, y: 330, name: "Diary Library", lift: 60, sub: "The memory wall", text: "Every song holds a story. Read the memories the family has pinned up.", href: "diary.html#wall", go: "Read the wall", draw: library },
    { x: 822, y: 492, name: "Post Box", lift: 63, sub: "Post a memory", text: "Write a new page for the Memory Diary while the song is still playing.", href: "diary.html#write", go: "Write a memory", draw: postbox },
    { x: 922, y: 250, name: "Gazette Tower", lift: 115, sub: "Our story", text: "Why Memory Lane exists, who it's for, and how it was made.", href: "about.html", go: "Read our story", draw: clocktower },
    { x: 1032, y: 412, name: "Comfort Garden", lift: 59, sub: "Dial up comfort", text: "Bigger text, calmer motion and softer sound, set just the way you like.", href: "settings.html", go: "Open settings", draw: garden }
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
  // contour lines in the water: a wide stroke of line colour with a slightly narrower stroke of water on top
  const depth = [[150, "#47696c", "#4b6e70"], [104, "#557a7a", "#5a7f7d"], [64, "#678b86", "#6d918b"], [32, "#83a69c", "#8aaca1"]];
  let s = `<defs>
      <radialGradient id="mm-sea" cx="50%" cy="48%" r="72%"><stop offset="0" stop-color="#4f7374"/><stop offset=".75" stop-color="#3d5f62"/><stop offset="1" stop-color="#2f4b4f"/></radialGradient>
      <linearGradient id="mm-cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e5a40"/><stop offset="1" stop-color="#3b2e22"/></linearGradient>
      <radialGradient id="mm-lake" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#7fa29a"/><stop offset="1" stop-color="#557975"/></radialGradient>
      <radialGradient id="mm-cloud-g"><stop offset="0" stop-color="#fffaf0" stop-opacity=".55"/><stop offset=".6" stop-color="#fffaf0" stop-opacity=".22"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>
      <radialGradient id="mm-shade-g"><stop offset="0" stop-color="#1e1a10" stop-opacity=".22"/><stop offset="1" stop-color="#1e1a10" stop-opacity="0"/></radialGradient>
      <clipPath id="mm-land-clip"><path d="${coastD}"/></clipPath>
      <mask id="mm-lane-mask"><path class="mm-lane-reveal" d="${laneD}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/></mask>
      <mask id="mm-land-mask"><circle class="mm-land-reveal" cx="600" cy="400" r="800" fill="#fff"/></mask>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#mm-sea)"/>
    <g class="mm-depth">${depth.map(([w, line, water]) => `<path d="${coastD}" fill="none" stroke="${line}" stroke-width="${w + 2}" stroke-linejoin="round"/><path d="${coastD}" fill="none" stroke="${water}" stroke-width="${w}" stroke-linejoin="round"/>`).join("")}</g>
    <g stroke="rgba(235,225,200,.12)" stroke-width="1">${[1, 2, 3, 4, 5].map((i) => `<path d="M${i * 200} 0 V${H}"/>`).join("")}${[1, 2, 3].map((i) => `<path d="M0 ${i * 190} H${W}"/>`).join("")}</g>
    <path d="${coastD}" fill="none" stroke="rgba(240,235,220,.5)" stroke-width="12" class="mm-foam"/>
    <g class="mm-land" mask="url(#mm-land-mask)">
      <path d="${coastD}" fill="url(#mm-cliff)" stroke="#3b2e22" stroke-width="10" stroke-linejoin="round" transform="translate(0 12)"/>
      <path d="${coastD}" fill="#cdbb8f" stroke="#cdbb8f" stroke-width="9" stroke-linejoin="round"/>
      <g clip-path="url(#mm-land-clip)"><rect width="${W}" height="${H}" fill="#919a6b"/><image class="mm-terrain" width="${W}" height="${H}" preserveAspectRatio="none"/></g>
      <ellipse cx="544" cy="318" rx="54" ry="25" fill="none" stroke="#c9b88e" stroke-width="5"/><ellipse cx="544" cy="318" rx="52" ry="23" fill="url(#mm-lake)"/>
      <ellipse cx="544" cy="318" rx="62" ry="31" fill="none" stroke="rgba(60,70,40,.35)" stroke-width="1" stroke-dasharray="2 3"/>
    </g>
    <path class="mm-ink" d="${coastD}" fill="none" stroke="#2b2116" stroke-width="1.6" stroke-linejoin="round"/>
    <g class="mm-lane">
      <path d="${laneD}" fill="none" stroke="#5b4a33" stroke-width="7" stroke-linecap="round" mask="url(#mm-lane-mask)" opacity=".85"/>
      <path d="${laneD}" fill="none" stroke="#e4d4ad" stroke-width="4.4" stroke-linecap="round" mask="url(#mm-lane-mask)"/>
      <path d="${laneD}" fill="none" stroke="rgba(120,90,50,.45)" stroke-width="1" stroke-dasharray="3 5" stroke-linecap="round" mask="url(#mm-lane-mask)" class="mm-lane-dash"/>
    </g>
    <g class="mm-trees"></g>
    <g class="mm-places"></g>
    <g class="mm-start" transform="translate(152 610)"><circle r="5" fill="#f1e6cc" stroke="#2b2116" stroke-width="1.4"/><circle r="2" fill="#7B1E24"/><text x="10" y="18" font-family="Instrument Serif, serif" font-style="italic" font-size="15" fill="#f1e6cc">start here</text></g>
    <g class="mm-boat" transform="translate(74 668)"><g class="mm-bob"><path class="mm-wake" d="M30 8 q30 4 60 0" fill="none" stroke="rgba(240,235,220,.5)" stroke-width="1.4"/><path d="M-20 0 h40 l-8 9 h-24z" fill="#4a3424"/><path d="M0 0 v-34" stroke="#2b2116" stroke-width="1.6"/><path d="M2 -32 q15 14 0 30z" fill="#e9dfc6"/><path d="M-2 -29 q-12 11 0 25z" fill="#d8cba9"/></g></g>
    <g class="mm-gulls" fill="none" stroke="#e9e1cc" stroke-width="1.3" stroke-linecap="round"><path class="mm-gull" d="M300 120 q5 -5 10 0 q5 -5 10 0"/><path class="mm-gull" style="--d:.6s" d="M334 104 q4 -4 8 0 q4 -4 8 0"/></g>
    <g class="mm-compass" transform="translate(98 112)">
      <circle r="44" fill="rgba(241,230,204,.9)" stroke="#2b2116" stroke-width="1"/><circle r="38" fill="none" stroke="#2b2116" stroke-width=".6"/>
      <g stroke="#2b2116" stroke-width=".6">${Array.from({ length: 32 }, (_, k) => `<path d="M0 -38 v${k % 4 ? 3 : 6}" transform="rotate(${k * 11.25})"/>`).join("")}</g>
      <g class="mm-needle">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M0 -32 L5 0 H0Z" fill="#2b2116"/><path d="M0 -32 L-5 0 H0Z" fill="#f1e6cc" stroke="#2b2116" stroke-width=".6"/></g>`).join("")}${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a})"><path d="M0 -20 L3.5 0 H0Z" fill="#7B1E24"/><path d="M0 -20 L-3.5 0 H0Z" fill="#f1e6cc" stroke="#7B1E24" stroke-width=".6"/></g>`).join("")}</g>
      <circle r="2.4" fill="#b8893e"/><text y="-50" text-anchor="middle" font-family="Gloock, serif" font-size="12" fill="#f1e6cc">N</text>
    </g>
    <g class="mm-cartouche" transform="translate(1032 694)"><rect x="-122" y="-22" width="244" height="44" fill="rgba(241,230,204,.92)" stroke="#2b2116" stroke-width="1"/><rect x="-117" y="-17" width="234" height="34" fill="none" stroke="#2b2116" stroke-width=".5"/>
      <text y="-1" text-anchor="middle" font-family="Gloock, serif" font-size="15" fill="#2b2116" letter-spacing="1">MEMORY LANE</text><text y="12" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="11" fill="#5a4630">surveyed in the year 1950</text></g>
    <g class="mm-scale" transform="translate(40 728)"><text y="-6" font-family="Instrument Serif, serif" font-style="italic" font-size="11" fill="#e9e1cc">a few songs</text>${[0, 1, 2, 3].map((k) => `<rect x="${k * 22}" width="22" height="5" fill="${k % 2 ? "#e9e1cc" : "#2b2116"}" stroke="#e9e1cc" stroke-width=".6"/>`).join("")}</g>
    <g class="mm-clouds">${[[240, 200, 120, 46], [820, 540, 150, 50], [980, 150, 110, 40]].map(([x, y, rx, ry]) => `<g class="mm-cloud" transform="translate(${x} ${y})"><ellipse cx="34" cy="46" rx="${rx}" ry="${ry}" fill="url(#mm-shade-g)"/><ellipse rx="${rx}" ry="${ry}" fill="url(#mm-cloud-g)"/><ellipse cx="${rx * 0.3}" cy="-8" rx="${rx * 0.6}" ry="${ry * 0.7}" fill="url(#mm-cloud-g)"/></g>`).join("")}</g>
    <g class="mm-roller"><circle r="6.5" fill="#1b1410"/><circle r="2.8" fill="#b8893e"/><circle r=".9" fill="#1b1410"/></g>
    <g class="mm-neat" fill="none">
      <rect x="6" y="6" width="${W - 12}" height="${H - 12}" stroke="#2b2116" stroke-width="2"/>
      ${Array.from({ length: 24 }, (_, k) => `<rect x="${12 + k * ((W - 24) / 24)}" y="10" width="${(W - 24) / 24}" height="5" fill="${k % 2 ? "#f1e6cc" : "#2b2116"}"/><rect x="${12 + k * ((W - 24) / 24)}" y="${H - 15}" width="${(W - 24) / 24}" height="5" fill="${k % 2 ? "#2b2116" : "#f1e6cc"}"/>`).join("")}
      ${Array.from({ length: 15 }, (_, k) => `<rect x="10" y="${15 + k * ((H - 30) / 15)}" width="5" height="${(H - 30) / 15}" fill="${k % 2 ? "#f1e6cc" : "#2b2116"}"/><rect x="${W - 15}" y="${15 + k * ((H - 30) / 15)}" width="5" height="${(H - 30) / 15}" fill="${k % 2 ? "#2b2116" : "#f1e6cc"}"/>`).join("")}
    </g>`;
  svg.innerHTML = s;

  /* Real-looking terrain: a height map from layered noise, with hills where the map has them,
     coloured like an old atlas and lit from the north-west. Painted once to a canvas. */
  function paintTerrain() {
    const cw = W, ch = H, perm = new Uint8Array(512);
    for (let i = 0; i < 256; i++) perm[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
    const grad = (h) => (h & 255) / 255;
    const fade = (t) => t * t * (3 - 2 * t);
    const vn = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const a = grad(perm[perm[X] + Y]), b = grad(perm[perm[X + 1] + Y]), c = grad(perm[perm[X] + Y + 1]), d = grad(perm[perm[X + 1] + Y + 1]);
      const u = fade(xf), v = fade(yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    const HILLS = [[650, 190, 95, 0.6], [850, 150, 85, 0.55], [226, 336, 70, 0.4], [990, 190, 70, 0.32], [470, 600, 80, 0.18], [930, 560, 70, 0.2]];
    const h = new Float32Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      let n = 0, amp = 0.5, f = 1 / 150;
      for (let o = 0; o < 5; o++) { n += amp * vn(x * f, y * f); amp *= 0.5; f *= 2.05; }
      for (const [hx, hy, hr, ha] of HILLS) { const d2 = (x - hx) ** 2 + (y - hy) ** 2; n += ha * Math.exp(-d2 / (2 * hr * hr)) * (0.7 + 0.6 * vn(x / 22, y / 22)); }
      h[y * cw + x] = n;
    }
    const RAMP = [[0.25, [124, 137, 92]], [0.45, [140, 149, 101]], [0.6, [163, 160, 112]], [0.78, [180, 164, 120]], [0.95, [196, 180, 140]], [1.2, [222, 212, 188]]];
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
      const col = colour(h[i]), lit = 0.5 + 0.85 * sh, grain = 0.97 + rnd() * 0.06;
      px[i * 4] = col[0] * lit * grain; px[i * 4 + 1] = col[1] * lit * grain; px[i * 4 + 2] = col[2] * lit * grain; px[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    svg.querySelector(".mm-terrain").setAttribute("href", c.toDataURL("image/jpeg", 0.9));
  }
  (window.requestIdleCallback || ((f) => setTimeout(f, 120)))(paintTerrain);

  // forests: trees grow in clusters, lit from the same north-west light as the hills
  const lane = svg.querySelector(".mm-lane path"), laneLen = lane.getTotalLength(), lanePts = [];
  for (let l = 0; l <= laneLen; l += 12) { const p = lane.getPointAtLength(l); lanePts.push([p.x, p.y]); }
  const clear = (x, y) => PLACES.every((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) > 62) && lanePts.every(([lx, ly]) => Math.hypot(lx - x, ly - y) > 16) &&
    Math.hypot((x - 544) / 66, (y - 318) / 36) > 1 && Math.hypot(152 - x, 610 - y) > 40;
  const GROVES = [[330, 560, 70], [460, 300, 60], [640, 600, 70], [760, 250, 60], [1000, 300, 55], [900, 440, 50], [190, 440, 55], [700, 470, 40], [1060, 500, 40], [380, 640, 40]];
  const trees = [];
  for (let tries = 0; trees.length < 260 && tries < 9000; tries++) {
    const [gx, gy, gr] = GROVES[Math.floor(rnd() * GROVES.length)], a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * gr * 1.2;
    const x = rnd() < 0.18 ? r(90, 1120) : gx + Math.cos(a) * d, y = rnd() < 0.18 ? r(130, 680) : gy + Math.sin(a) * d * 0.8;
    if (deepInside(x, y, 16) && clear(x, y) && trees.every((t) => Math.hypot(t[0] - x, t[1] - y) > 9)) trees.push([x, y]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  svg.querySelector(".mm-trees").innerHTML = trees.map(([x, y]) => {
    const k = r(0.7, 1.05), pine = rnd() < 0.3, c = ["#4f5f37", "#57683c", "#475631", "#5e6c40"][Math.floor(rnd() * 4)];
    return `<g class="mm-tree" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><ellipse cx="4" cy="0" rx="7" ry="2.6" fill="rgba(30,25,10,.32)"/>` +
      (pine ? `<path d="M0 -15 L5 -1 H-5Z" fill="${c}"/><path d="M0 -15 L5 -1 H1Z" fill="rgba(0,0,0,.22)"/>`
        : `<circle cy="-6" r="5.6" fill="${c}"/><circle cx="1.6" cy="-4.6" r="4" fill="rgba(0,0,0,.2)"/><circle cx="-1.8" cy="-8" r="2.2" fill="rgba(240,235,200,.18)"/>`) + `</g>`;
  }).join("");

  // the seven places, drawn in order from back to front
  const placesG = svg.querySelector(".mm-places");
  PLACES.map((p, i) => [p, i]).sort((a, b) => a[0].y - b[0].y).forEach(([p, i]) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${p.x} ${p.y})`);
    g.setAttribute("class", "mm-place");
    g.dataset.i = i;
    g.innerHTML = `<g transform="scale(.78)"><g class="mm-bld">${p.draw()}</g></g>`;
    placesG.appendChild(g);
  });

  // pins and labels (HTML, so they are real links for keyboards and screen readers)
  pinsBox.innerHTML = PLACES.map((p, i) =>
    `<a class="mm-pin" href="${p.href}" data-i="${i}" style="left:${(p.x / W) * 100}%;top:${((p.y - p.lift) / H) * 100}%" aria-label="${p.name}: ${p.sub}. Press once to look closer, again to go there.">
      <span class="mm-label"><strong>${p.name}</strong><em>${p.sub}</em></span><span class="mm-marker"><b>${i + 1}</b></span><span class="mm-stem"></span></a>`).join("");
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
    const p = PLACES[i], vw = view.clientWidth, vh = view.clientHeight, s = vw < 640 ? 2.1 : 1.7;
    const x = Math.min(0, Math.max(vw - vw * s, vw / 2 - (p.x / W) * vw * s));
    const y = Math.min(0, Math.max(vh - vh * s, vh * 0.45 - (p.y / H) * vh * s));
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
      const bld = placeEls.find((el) => +el.dataset.i === i).querySelector(".mm-bld");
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
    root.querySelector(".mm-frame").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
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
  const putRoller = (t) => { const L = t * laneLen, p = lane.getPointAtLength(L); roller.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - 5).toFixed(1)}) rotate(${(L * 8.8) % 360})`); };
  reveal.style.strokeDasharray = laneLen; reveal.style.strokeDashoffset = 0;
  if (!window.gsap || calm()) { putRoller(0.02); root.classList.add("is-in"); return; }

  /* The entrance: like a cartographer drawing the map. The ink coastline is traced first, the land
     washes in from the middle, the forests appear, the lane is drawn place by place, each building
     rises and its pin settles. Then clouds drift over with their shadows and a record rolls down the lane. */
  const ink = svg.querySelector(".mm-ink"), inkLen = ink.getTotalLength(), landReveal = svg.querySelector(".mm-land-reveal");
  const pinParts = pins.map((p) => [...p.children]);
  gsap.set(ink, { strokeDasharray: inkLen, strokeDashoffset: inkLen });
  gsap.set(reveal, { strokeDashoffset: laneLen });
  gsap.set(".lane-map .mm-bld", { scale: 0, transformOrigin: "50% 100%" });
  gsap.set(".lane-map .mm-tree", { opacity: 0 });
  gsap.set(pinParts.flat(), { opacity: 0, y: -18 });
  gsap.set(".lane-map .mm-depth, .lane-map .mm-foam", { opacity: 0 });
  gsap.set(".lane-map .mm-compass, .lane-map .mm-cartouche, .lane-map .mm-scale, .lane-map .mm-start", { opacity: 0 });
  gsap.set(roller, { opacity: 0 });
  const intro = gsap.timeline({ paused: true, defaults: { force3D: false } })
    .to(ink, { strokeDashoffset: 0, duration: 2.2, ease: "power1.inOut" })
    .to(".lane-map .mm-depth", { opacity: 1, duration: 1.4, ease: "sine.out" }, 0.4)
    .fromTo(landReveal, { attr: { r: 0 } }, { attr: { r: 760 }, duration: 2, ease: "power2.inOut" }, 0.9)
    .to(".lane-map .mm-foam", { opacity: 1, duration: 1 }, 1.6)
    .to(".lane-map .mm-compass", { opacity: 1, duration: 0.8 }, 1.2)
    .fromTo(".lane-map .mm-needle", { rotation: -160, svgOrigin: "0 0" }, { rotation: 0, svgOrigin: "0 0", duration: 2.4, ease: "elastic.out(1, 0.4)" }, 1.2)
    .to(".lane-map .mm-cartouche, .lane-map .mm-scale", { opacity: 1, duration: 0.8 }, 1.6)
    .to(".lane-map .mm-tree", { opacity: 1, duration: 0.6, stagger: { each: 0.004, from: "center", grid: "auto" } }, 1.8)
    .to(".lane-map .mm-start", { opacity: 1, duration: 0.5 }, 2.4)
    .to(reveal, { strokeDashoffset: 0, duration: 3, ease: "power1.inOut" }, 2.5);
  PLACES.forEach((p, i) => {
    const t = 2.5 + 3 * (i / (PLACES.length - 1)) * 0.92;
    const bld = placeEls.find((el) => +el.dataset.i === i).querySelector(".mm-bld");
    intro.fromTo(bld, { scale: 0, y: 6 }, { scale: 1, y: 0, duration: 0.9, ease: "power3.out" }, t)
      .to(pinParts[i], { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 }, t + 0.3);
  });
  intro.to(roller, { opacity: 1, duration: 0.6 }, 5.8)
    .add(() => { root.classList.add("is-in"); rolling.play(); }, 5.8);
  const rollState = { t: 0 };
  const rolling = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.5 })
    .fromTo(rollState, { t: 0 }, { t: 1, duration: 28, ease: "none", onUpdate: () => putRoller(rollState.t) })
    .to(roller, { opacity: 0, duration: 0.6 }, 27.4).set(roller, { opacity: 1 }, 29);
  putRoller(0);
  if (window.ScrollTrigger) ScrollTrigger.create({ trigger: view, start: "top 80%", once: true, onEnter: () => intro.play() });
  else intro.play();
  // clouds and their shadows drift slowly over the island
  svg.querySelectorAll(".mm-cloud").forEach((c, k) => {
    gsap.to(c, { x: [300, -260, 220][k], y: [20, -14, 30][k], duration: [60, 70, 52][k], ease: "sine.inOut", yoyo: true, repeat: -1 });
  });
  // the gulls wheel slowly around the sea
  gsap.to(".lane-map .mm-gulls", { x: 520, y: 60, duration: 40, ease: "sine.inOut", yoyo: true, repeat: -1 });
})();
