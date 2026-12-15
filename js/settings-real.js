/* =========================================================
   Memory Lane — SETTINGS page: the picture window, painted
   realistically. One still life for each setting, on a wooden
   table. Takes the place of js/settings-scenes.js (keep
   css/settings-scenes.css for the window itself). To go back,
   load that script instead.
   ========================================================= */
(() => {
  const stage = document.querySelector(".dial-layout > div:first-child"), centre = document.getElementById("centre");
  if (!stage || !centre) return;
  stage.classList.add("sc-stage");
  stage.innerHTML = '<div class="sc-window" aria-hidden="true"></div><p class="sc-caption"></p>';
  const view = stage.querySelector(".sc-window"), caption = stage.querySelector(".sc-caption");

  const stops = list => list.map(([at, colour, o = 1]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${o}"/>`).join("");
  const linear = (id, list, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
  const radial = (id, list, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
  const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");

  const DEFS = `<defs>
    ${linear("rs-wall", [[0, "#170A24"], [.6, "#2C1232"], [1, "#46202C"]])}
    ${linear("rs-wood", [[0, "#7A4A28"], [.12, "#5A3319"], [1, "#2A160B"]])}
    ${linear("rs-brass", [[0, "#6E4C17"], [.22, "#C9A259"], [.4, "#FBEBBE"], [.62, "#B28A43"], [1, "#5C3E10"]], 1, 0)}
    ${linear("rs-glass", [[0, "#CFE4F2", .34], [.18, "#CFE4F2", .08], [.55, "#CFE4F2", .03], [.85, "#CFE4F2", .14], [1, "#CFE4F2", .4]], 1, 0)}
    ${radial("rs-ruby", [[0, "#FF9AA2"], [.45, "#C9283E"], [1, "#6A0A1C"]], .34, .28, .85)}
    ${radial("rs-amber", [[0, "#FFE9AE"], [.45, "#DC9A2C"], [1, "#7A4608"]], .34, .28, .85)}
    ${radial("rs-pearl", [[0, "#FFFFFF"], [.5, "#EBD9C4"], [1, "#9C7F6A"]], .34, .28, .85)}
    ${radial("rs-shadow", [[0, "#000", .6], [1, "#000", 0]])}
  </defs>`;

  /* the room every still life stands in */
  const table = `<rect y="232" width="240" height="56" fill="url(#rs-wood)"/>
    <path d="M0 232H240" stroke="#B98450" stroke-width="1.5" opacity=".7"/>
    <path d="M0 246C50 242 90 250 140 246S210 244 240 248M0 262C40 266 100 258 150 264S210 266 240 260M0 277C70 272 120 282 170 276S220 278 240 275" fill="none" stroke="#1E0F07" stroke-width="1" opacity=".55"/>`;
  const room = art => `<rect width="240" height="288" fill="url(#rs-wall)"/>${table}${art}
    <path d="M22 66L60 34L40 232L22 232Z" fill="#fff" opacity=".035"/>`;
  const shade = (cx, rx) => `<ellipse cx="${cx}" cy="245" rx="${rx}" ry="8" fill="url(#rs-shadow)"/>`;
  const motes = times(14, i => `<circle class="rs-mote" cx="${30 + (i * 53) % 182}" cy="${70 + (i * 37) % 150}" r="${.6 + (i % 3) * .4}" fill="#FFE7B0" style="animation-delay:-${(i * .9).toFixed(1)}s"/>`);

  const HEART = "M0 13C-4 9-17 1-17-7C-17-13-12-16-8-16C-4-16-1-13 0-10C1-13 4-16 8-16C12-16 17-13 17-7C17 1 4 9 0 13Z";
  const heart = (fill, size = 1) => `<g transform="scale(${size})"><path d="${HEART}" fill="url(#rs-${fill})"/>
    <path d="M-12-9C-11-13-7-14-4-12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g>`;

  const jar = full => {
    const BODY = "M88 92C88 104 62 106 62 134V224Q62 242 84 242H156Q178 242 178 224V134C178 106 152 104 152 92Z";
    const resting = [[86, 228, -24, "amber", .95], [118, 231, 8, "ruby", 1.05], [151, 227, 28, "pearl", .9], [101, 207, 16, "ruby", .9], [137, 208, -14, "amber", 1], [82, 196, -34, "pearl", .75], [119, 188, 4, "amber", .8], [155, 190, 30, "ruby", .75]];
    return shade(120, 76) +
      (full ? resting.map(([x, y, r, f, s]) => `<g transform="translate(${x} ${y}) rotate(${r})">${heart(f, s)}</g>`).join("") +
        [["ruby", 112, 0], ["amber", 128, -2.6]].map(([f, x, d]) => `<g transform="translate(${x} 0)"><g class="rs-drop" style="animation-delay:${d}s">${heart(f, .85)}</g></g>`).join("") : "") +
      `<path d="${BODY}" fill="url(#rs-glass)" stroke="#DCEBF5" stroke-opacity=".6" stroke-width="1.6"/>
       <ellipse cx="120" cy="234" rx="52" ry="6" fill="none" stroke="#DCEBF5" stroke-opacity=".35" stroke-width="2"/>
       <path d="M72 140C72 122 80 116 88 112M70 148V216" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".38"/>
       <path d="M168 138V222" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".3"/>
       <path d="M86 92V76H154V92" fill="url(#rs-glass)" stroke="#DCEBF5" stroke-opacity=".55"/>
       <path d="M86 82H154M86 87H154" stroke="#DCEBF5" stroke-opacity=".4"/>
       <ellipse cx="120" cy="76" rx="35" ry="6" fill="none" stroke="#E9F4FB" stroke-opacity=".8" stroke-width="2.4"/>
       <path d="M92 96C104 100 136 100 148 96" fill="none" stroke="#C9A26B" stroke-width="3"/>
       <path d="M146 98q12 6 8 20M146 98q18 2 20 12" fill="none" stroke="#C9A26B" stroke-width="1.6"/>` +
      (full ? "" : `<rect x="84" y="64" width="72" height="14" rx="3" fill="url(#rs-brass)"/><path d="M88 68H152" stroke="#FFF3D2" stroke-opacity=".6"/>`);
  };

  const sky = day => {
    const top = day
      ? `${linear("rs-sky", [[0, "#2B1B55"], [.45, "#A8456A"], [.8, "#F39A55"], [1, "#FFD58A"]])}${radial("rs-sun", [[0, "#FFFBE6"], [.6, "#FFD36E"], [1, "#F59A3C"]])}`
      : `${linear("rs-sky", [[0, "#050a1c"], [.6, "#14204A"], [1, "#3B3A68"]])}${radial("rs-sun", [[0, "#FFFDF2"], [.7, "#DCD6C4"], [1, "#9C968C"]], .38, .34, .72)}`;
    const cloud = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="rs-cloud" style="animation-delay:-${d}s" d="M-42 6C-40-4-26-4-20-2C-16-14 4-16 10-6C18-12 34-8 34 0C46 0 48 8 38 10H-34C-42 10-44 8-42 6Z" fill="${day ? "#FFD3B0" : "#8C8BB5"}" opacity="${day ? .55 : .3}"/></g>`;
    const sea = times(12, i => `<path class="rs-glint" style="animation-delay:-${(i * .37).toFixed(2)}s" d="M${120 - 8 - i * 3} ${210 + i * 6}h${16 + i * 6}" stroke="${day ? "#FFE3A0" : "#D9DDF5"}" stroke-width="1.6" stroke-linecap="round"/>`);
    return `<defs>${top}${linear("rs-sea", day ? [[0, "#B5616A"], [1, "#2A1740"]] : [[0, "#24305C"], [1, "#070B1C"]])}</defs>
      <rect width="240" height="206" fill="url(#rs-sky)"/>
      ${day ? "" : times(30, i => `<circle class="rs-mote" style="animation-delay:-${(i * .4).toFixed(1)}s" cx="${(i * 71) % 232 + 4}" cy="${(i * 43) % 160 + 14}" r="${.5 + (i % 4) * .25}" fill="#fff"/>`)}
      <g class="rs-rise"><circle cx="120" cy="${day ? 160 : 108}" r="${day ? 46 : 38}" fill="url(#rs-sun)" opacity=".16" transform="translate(120 ${day ? 160 : 108}) scale(1.35) translate(-120 -${day ? 160 : 108})"/>
        <circle cx="120" cy="${day ? 160 : 108}" r="${day ? 38 : 34}" fill="url(#rs-sun)"/>
        ${day ? "" : `<g fill="#8F897F" opacity=".4"><circle cx="108" cy="98" r="7"/><circle cx="132" cy="114" r="9"/><circle cx="112" cy="124" r="4"/><circle cx="134" cy="92" r="3.5"/></g>`}</g>
      ${cloud(62, 104, 1, 0)}${cloud(188, 78, .75, 9)}${cloud(176, 150, 1.1, 17)}
      <rect y="204" width="240" height="84" fill="url(#rs-sea)"/>${sea}
      <path d="M0 196C26 182 46 190 70 204H0ZM240 188C212 176 194 194 164 204H240Z" fill="${day ? "#3B1B3E" : "#0B1026"}"/>
      ${day ? `<path class="rs-bird" d="M58 66q7-7 12 0q5-7 12 0M84 84q5-5 9 0q4-5 9 0" fill="none" stroke="#2A1030" stroke-width="1.8" stroke-linecap="round"/>` : ""}
      <path d="M22 66L60 34L40 250L22 250Z" fill="#fff" opacity=".05"/>`;
  };

  const reading = size => {
    const letters = scale => `<text x="112" y="${190 + scale * .1}" text-anchor="middle" font-size="${scale}" fill="#2E1620">Aa</text>`;
    const lines = times(6, i => `<path d="M58 ${124 + i * 17}H${170 - (i % 3) * 14}" stroke="#8C6E55" stroke-opacity=".35" stroke-width="2"/>`);
    return `<defs>${linear("rs-page", [[0, "#FFF8E8"], [1, "#DDC79E"]], 1, 1)}<clipPath id="rs-lens"><circle cx="124" cy="160" r="49"/></clipPath></defs>
      ${shade(120, 90)}
      <path d="M44 96L190 90L200 240L38 244Z" fill="url(#rs-page)"/>
      <path d="M44 96L190 90" stroke="#fff" stroke-opacity=".7"/>${lines}${letters(size * .8)}
      <g class="rs-look">
        <path d="M160 196L206 244" stroke="#2A160B" stroke-width="17" stroke-linecap="round"/>
        <path d="M163 196L206 241" stroke="#8A5630" stroke-width="5" stroke-linecap="round" opacity=".8"/>
        <path d="M154 190L170 207" stroke="url(#rs-brass)" stroke-width="15"/>
        <g clip-path="url(#rs-lens)"><circle cx="124" cy="160" r="49" fill="#FFF9EC"/>${letters(size * 1.12)}</g>
        <circle cx="124" cy="160" r="49" fill="url(#rs-glass)"/>
        <circle cx="124" cy="160" r="52" fill="none" stroke="url(#rs-brass)" stroke-width="8"/>
        <path d="M90 140C96 126 108 118 122 116" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      </g>`;
  };

  const gramophone = level => {
    const loud = level / 100, notes = Math.max(1, Math.round(loud * 5));
    return `<defs>${linear("rs-horn", [[0, "#FBEBBE"], [.35, "#C39A4C"], [.7, "#8B6529"], [1, "#4A3208"]], 1, 1)}${radial("rs-throat", [[0, "#1A0D02"], [.6, "#5C3E10"], [1, "#C9A259"]])}</defs>
      ${shade(112, 84)}
      <path d="M52 214H172V244H52Z" fill="url(#rs-wood)"/><path d="M52 214H172L164 200H60Z" fill="#8A5630"/>
      <path d="M58 224H166M58 236H166" stroke="#C9A259" stroke-opacity=".55"/><circle cx="112" cy="230" r="4" fill="url(#rs-brass)"/>
      <ellipse cx="104" cy="204" rx="50" ry="13" fill="#0B0508"/>
      ${[42, 33, 24].map(r => `<ellipse cx="104" cy="204" rx="${r}" ry="${r * .26}" fill="none" stroke="#3A2A30"/>`).join("")}
      <path class="rs-groove" d="M64 204A40 10 0 0 1 104 194" fill="none" stroke="#fff" stroke-width="1.5" pathLength="1"/>
      <ellipse cx="104" cy="204" rx="14" ry="4" fill="#A3243A"/><circle cx="104" cy="202" r="2" fill="#FBEBBE"/>
      <path d="M166 204C170 168 158 148 134 146" fill="none" stroke="url(#rs-brass)" stroke-width="7"/>
      <path d="M134 146C118 144 108 176 112 196" fill="none" stroke="url(#rs-brass)" stroke-width="4"/>
      <path d="M130 150C124 116 138 84 188 62L214 148C180 132 152 138 140 156Z" fill="url(#rs-horn)"/>
      <path d="M136 140C142 112 160 90 190 70M140 148C156 126 176 112 200 104M142 152C164 138 186 136 208 140" fill="none" stroke="#FBEBBE" stroke-opacity=".5"/>
      <ellipse cx="201" cy="105" rx="21" ry="47" transform="rotate(-17 201 105)" fill="url(#rs-throat)" stroke="url(#rs-brass)" stroke-width="4"/>` +
      times(notes, i => `<g transform="translate(${150 + (i % 3) * 16} ${88 - (i % 2) * 14}) scale(${.65 + loud * .55})"><text class="rs-note" font-size="24" fill="#F3D690" style="animation-delay:${(i * .7).toFixed(2)}s">${i % 2 ? "♫" : "♪"}</text></g>`);
  };

  const lamp = crisp => `<defs>${linear("rs-shade", [[0, "#5C1220"], [.4, "#B7384A"], [1, "#4A0E18"]], 1, 0)}${linear("rs-beam", [[0, crisp ? "#FFF6D0" : "#F2B96B", crisp ? .7 : .34], [1, "#F2B96B", 0]])}</defs>
    <path d="M62 132L142 132L200 244L6 244Z" fill="url(#rs-beam)"/>
    ${shade(100, 52)}
    <ellipse cx="102" cy="236" rx="34" ry="8" fill="url(#rs-brass)"/>
    <path d="M97 132H107L106 226Q114 232 112 236H92Q90 232 98 226Z" fill="url(#rs-brass)"/>
    <ellipse cx="102" cy="178" rx="11" ry="7" fill="url(#rs-brass)"/>
    <path d="M72 74H132L158 134H46Z" fill="url(#rs-shade)"/>
    <ellipse cx="102" cy="134" rx="56" ry="7" fill="#FFE7B0" opacity="${crisp ? 1 : .65}"/>
    <path d="M72 74H132M46 134H158" stroke="url(#rs-brass)" stroke-width="3.5"/>
    <path d="M80 80L62 128" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>
    <path d="M130 214L202 208L212 252L136 260Z" fill="${crisp ? "#FFFFFF" : "#E4CFAE"}"/>
    ${times(5, i => `<path d="M${142 + i * 1.3} ${222 + i * 8}L${196 + i * 1.3 - (i % 2) * 10} ${218 + i * 8}" stroke="${crisp ? "#000000" : "#8C6E55"}" stroke-width="${crisp ? 2.8 : 1.6}" stroke-linecap="round"/>`)}
    ${motes}`;

  const photos = fading => {
    const pictures = [
      `<rect width="112" height="104" fill="#E9A866"/><circle cx="56" cy="50" r="19" fill="#FFF0B8"/><rect y="62" width="112" height="42" fill="#35557A"/><path d="M30 70h52M40 80h32M48 90h16" stroke="#FFE3A0" stroke-width="2" opacity=".7"/>`,
      `<rect width="112" height="104" fill="#BFD8E6"/><path d="M0 76C28 36 54 46 74 70C88 50 102 50 112 60V104H0Z" fill="#6E8A52"/><path d="M0 86C34 66 72 96 112 80V104H0Z" fill="#46603A"/><path d="M34 70V54L44 46L54 54V70Z" fill="#8C3A32"/>`,
      `<rect width="112" height="104" fill="#3A2350"/><circle cx="84" cy="22" r="10" fill="#FBF0CF"/><path d="M0 104V56H18V40H36V66H52V30H70V58H88V46H112V104Z" fill="#150A22"/>${times(18, i => `<rect x="${6 + (i * 19) % 100}" y="${66 + (i * 11) % 30}" width="3" height="4" fill="#FFD36E"/>`)}`
    ];
    return `${shade(120, 86)}
      <g transform="rotate(-9 90 160)"><rect x="34" y="84" width="128" height="140" rx="2" fill="#CDBBA0"/></g>
      <g transform="rotate(7 150 160)"><rect x="66" y="88" width="128" height="140" rx="2" fill="#E2D3B8"/></g>
      <g transform="rotate(-2 120 160)">
        <rect x="56" y="86" width="128" height="146" rx="2" fill="#FBF5E8"/>
        <svg x="64" y="94" width="112" height="104" viewBox="0 0 112 104">${pictures.map((art, i) => `<g class="${fading ? "rs-fade" : ""}" style="animation-delay:-${i * 3}s" opacity="${!fading && i ? 0 : 1}">${art}</g>`).join("")}</svg>
        <text x="120" y="219" text-anchor="middle" font-size="15" fill="#5A3A40" font-style="italic">summer, 1968</text>
        <rect x="100" y="78" width="42" height="15" fill="#E8D7A8" opacity=".75" transform="rotate(-4 120 86)"/>
      </g>${motes}`;
  };

  /* extra movement laid over each scene */
  const spark = (x, y, size, delay, colour = "#FFF6D6") => `<g transform="translate(${x} ${y}) scale(${size})"><path class="rs-spark" style="animation-delay:-${delay}s" d="M0-9Q0 0 9 0Q0 0 0 9Q0 0-9 0Q0 0 0-9Z" fill="${colour}"/></g>`;
  const extras = {
    sun: day => day
      ? `<g class="rs-rays">${times(16, i => `<path d="M120 112V${i % 2 ? 96 : 82}" transform="rotate(${i * 22.5} 120 160)" stroke="#FFE7A8" stroke-width="2" stroke-linecap="round" opacity=".55"/>`)}</g>
         <g class="rs-boat"><path d="M-14 226H14L8 233H-8Z" fill="#1C0B22"/><path d="M-1 224V198L13 222ZM-3 224V206L-13 222Z" fill="#2E1236"/></g>`
      : `<g class="rs-shoot"><path d="M0 0L34-20" stroke="#FFF6D6" stroke-width="1.6" stroke-linecap="round"/><circle r="1.8" fill="#fff"/></g>`,
    jar: full => spark(78, 108, .7, 0) + spark(172, 186, .55, 1.3) + spark(150, 70, .8, 2.4) + (full
      ? times(5, i => `<g transform="translate(${[96, 120, 146, 108, 134][i]} 0)"><g class="rs-rise-heart" style="animation-delay:-${i * 1.3}s"><path d="${HEART}" transform="translate(0 74) scale(.4)" fill="url(#rs-${["ruby", "amber", "pearl"][i % 3]})"/></g></g>`)
      : ""),
    reading: () => `<g class="rs-turnpage"><path d="M117 93L190 90L200 240L119 242Z" fill="url(#rs-page)" stroke="#B79A70" stroke-opacity=".6"/></g>` + spark(96, 126, 1, .4) + spark(158, 186, .6, 1.9),
    music: level => times(3, i => `<path class="rs-wave" style="animation-delay:-${i * .6}s" d="M205 74Q232 102 219 140" fill="none" stroke="#FFE3A0" stroke-width="2.4" stroke-linecap="round"/>`) +
      `<g class="rs-bars">${times(13, i => `<rect x="${40 + i * 13}" y="262" width="5" height="${8 + (i * 7) % 13}" rx="2.5" fill="#E3B86B" opacity=".75" style="animation-delay:-${(i * .17).toFixed(2)}s;animation-duration:${(1.5 - level / 140).toFixed(2)}s"/>`)}</g>`,
    lamp: () => `<g class="rs-chain"><path d="M140 136V170" stroke="#C9A259" stroke-width="1.6" stroke-dasharray="1.5 2.5"/><circle cx="140" cy="174" r="4" fill="url(#rs-brass)"/></g>
      <g class="rs-moth"><g class="rs-wing"><path d="M0 0C-9-9-13 1 0 3C13 1 9-9 0 0Z" fill="#F4E6C8"/></g></g>`,
    petals: () => times(9, i => `<g transform="translate(${18 + (i * 47) % 200} 0)"><ellipse class="rs-petal" style="animation-delay:-${(i * .85).toFixed(2)}s" cx="0" cy="30" rx="5.5" ry="3" fill="${["#E58A92", "#F3D690", "#F4E6C8"][i % 3]}"/></g>`)
  };

  // one picture per setting: (settings) => [drawing, caption]
  const SCENES = {
    "Screen stays awake": s => [sky(s.wakeLock) + extras.sun(s.wakeLock), s.wakeLock ? "The sun stays up, so the screen does too." : "Off: the screen may doze."],
    "Big, clear text": s => [room(reading({ S: 40, M: 52, L: 64, XL: 74 }[s.textSize] || 52) + motes + extras.reading()), `Text size ${s.textSize}, big enough to read with ease.`],
    "Soft volume": s => [room(gramophone(s.softVolume) + extras.music(s.softVolume) + motes), `Fades in gently to ${s.softVolume}%.`],
    "Remember favourites": s => [room(jar(s.remember) + extras.jar(s.remember) + motes), s.remember ? "Favourite songs, safe in the jar." : "Off: the jar stays empty."],
    "High contrast": s => [room(lamp(s.contrast) + extras.lamp()), s.contrast ? "Crisp light and deep dark." : "Soft colours, easy on the eyes."],
    "Gentle fades": s => [room(photos(s.transitions) + extras.petals()), s.transitions ? "One page melts into the next." : "Off: pages change at once."]
  };

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  let shown = "", drawn = "";
  function paint(override) {
    const title = centre.querySelector("h2");
    if (!title || !SCENES[title.textContent]) return;
    const [art, words] = SCENES[title.textContent]({ ...ML.settings(), ...override });
    if (art === shown) return;
    shown = art;
    view.innerHTML = `<svg viewBox="0 0 240 288">${DEFS}${art}</svg>`;
    /* velvet curtains part to show a newly chosen scene */
    if (title.textContent !== drawn && !calm()) view.insertAdjacentHTML("beforeend", '<span class="sc-curtain left"></span><span class="sc-curtain right"></span><span class="sc-pelmet"></span>');
    drawn = title.textContent;
    caption.textContent = words;
    if (caption.animate && !document.documentElement.classList.contains("no-motion")) caption.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: "ease-out" });
  }
  /* the window leans towards the pointer, like looking through real glass */
  stage.addEventListener("pointermove", e => {
    if (calm() || e.pointerType !== "mouse") return;
    const box = view.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - .5, y = (e.clientY - box.top) / box.height - .5;
    view.style.transform = `perspective(700px) rotateY(${(x * 11).toFixed(2)}deg) rotateX(${(-y * 9).toFixed(2)}deg)`;
  });
  stage.addEventListener("pointerleave", () => view.style.transform = "");

  new MutationObserver(() => paint()).observe(centre, { childList: true });
  // follow the volume slider while it is being dragged
  centre.addEventListener("input", e => { if (e.target.type === "range") paint({ softVolume: Number(e.target.value) }); });
  paint();
})();
