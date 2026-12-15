/* =========================================================
   Memory Lane — SETTINGS page: the picture window as a pop-up
   storybook. Each setting has its own page; the paper folds
   away, the page turns and the next scene stands up. Takes the
   place of js/settings-real.js and js/settings-mist.js (keep
   css/settings-scenes.css for the window). Goes with
   css/settings-popup.css.
   ========================================================= */
(() => {
  const stage = document.querySelector(".dial-layout > div:first-child"), centre = document.getElementById("centre");
  if (!stage || !centre) return;
  stage.classList.add("sc-stage");
  stage.innerHTML = '<div class="sc-window" aria-hidden="true"></div><p class="sc-caption"></p>';
  const view = stage.querySelector(".sc-window"), caption = stage.querySelector(".sc-caption");
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");

  /* a piece of paper standing on the page: it rises from (x, y), and nearer pieces shift more */
  const up = (x, y, depth, delay, art) => `<g class="pb-shift" style="--depth:${depth}"><g class="pb-up" style="transform-origin:${x}px ${y}px; --delay:${delay}s">${art}</g></g>`;
  const paper = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="#FFF4DC" stroke-width="1.6" stroke-linejoin="round" ${extra}/>`;
  const disc = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#FFF4DC" stroke-width="1.6" ${extra}/>`;
  const sway = (x, y, seconds, art) => `<g class="pb-sway" style="transform-origin:${x}px ${y}px; animation-duration:${seconds}s">${art}</g>`;
  const heart = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})">${paper("M0 9C-3 6-12 1-12-5C-12-12-3-13 0-7C3-13 12-12 12-5C12 1 3 6 0 9Z", fill)}<path d="M-8-6Q-6-10-2-7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".65"/></g>`;
  const star = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="pb-twinkle" style="animation-delay:-${d}s" d="M0-9Q0 0 9 0Q0 0 0 9Q0 0-9 0Q0 0 0-9Z" fill="#FFF0BE"/></g>`;

  /* fine detail is drawn on top of each cut-out; positions are fixed so a redraw looks the same */
  const line = (d, colour, width, opacity = 1) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
  const scatter = i => (Math.sin(i * 91.7) * 43758.5) % 1;

  /* a tree: forked trunk and a crown built from many small leaves, lit from the upper left */
  const tree = (x, y, s, fill) => {
    const leaves = times(150, i => {
      const reach = Math.sqrt((i + .5) / 150), turn = i * 2.39996;
      const dx = Math.cos(turn) * reach * 24, dy = Math.sin(turn) * reach * 22;
      const lx = (x + dx * s).toFixed(1), ly = (y - (47 - dy) * s).toFixed(1), lit = -dx - dy + scatter(i) * 14;
      const tint = lit > 10 ? "#FFF3C4" : lit < -8 ? "#1C0618" : fill;
      return `<ellipse cx="${lx}" cy="${ly}" rx="${(3.6 * s).toFixed(1)}" ry="${(1.9 * s).toFixed(1)}" transform="rotate(${(i * 67) % 180} ${lx} ${ly})" fill="${tint}" opacity="${tint === fill ? 1 : .38}"/>`;
    });
    return paper(`M${x - 4.5 * s} ${y}Q${x - 2 * s} ${y - 14 * s} ${x - 2.5 * s} ${y - 34 * s}H${x + 2.5 * s}Q${x + 2 * s} ${y - 14 * s} ${x + 4.5 * s} ${y}Z`, "#5B3620") +
      line(`M${x} ${y - 24 * s}Q${x - 9 * s} ${y - 32 * s} ${x - 13 * s} ${y - 44 * s}M${x} ${y - 28 * s}Q${x + 8 * s} ${y - 36 * s} ${x + 12 * s} ${y - 46 * s}`, "#5B3620", 2.2 * s) +
      line(`M${x - s} ${y - 3 * s}Q${x - s} ${y - 16 * s} ${x - .5 * s} ${y - 30 * s}`, "#C99A6A", .8 * s, .7) +
      paper(`M${x} ${y - 69 * s}C${x + 34 * s} ${y - 68 * s} ${x + 33 * s} ${y - 24 * s} ${x} ${y - 25 * s}C${x - 33 * s} ${y - 24 * s} ${x - 34 * s} ${y - 68 * s} ${x} ${y - 69 * s}Z`, fill) + leaves;
  };

  /* people with real proportions: coats, folds in the dress, hair, shoes */
  const person = (x, y, s, fill, dress) => {
    const p = (dx, dy) => `${(x + dx * s).toFixed(1)} ${(y - dy * s).toFixed(1)}`;
    const head = `<ellipse cx="${x}" cy="${y - 47 * s}" rx="${4.4 * s}" ry="${5.4 * s}" fill="#E8B996"/>` +
      `<path d="M${p(-1.6, 43)}h${3.2 * s}v${3.4 * s}h${-3.2 * s}Z" fill="#D9A582"/>`;
    const shoes = `<path d="M${p(-6, 0)}q${p(0, 0) && ""}${3 * s} ${-3 * s} ${5.4 * s} 0ZM${p(.8, 0)}q${3 * s} ${-3 * s} ${5.4 * s} 0Z" fill="#1E0D10"/>`;
    if (dress) return paper(`M${p(-3.4, 14)}L${p(-2.8, 1)}H${x - .8 * s}L${p(-.6, 14)}ZM${p(.8, 14)}L${p(1, 1)}H${x + 3 * s}L${p(3.6, 14)}Z`, "#D9A582") + shoes +
      paper(`M${p(-3.6, 41)}Q${p(0, 39)} ${p(3.6, 41)}L${p(3, 29)}Q${p(8, 20)} ${p(11.5, 10)}Q${p(5, 7)} ${p(0, 10)}Q${p(-5, 7)} ${p(-11.5, 10)}Q${p(-8, 20)} ${p(-3, 29)}Z`, fill) +
      line(`M${p(-2, 27)}Q${p(-4, 19)} ${p(-6.5, 10)}M${p(1, 28)}Q${p(2, 18)} ${p(1.5, 10)}M${p(2.5, 26)}Q${p(6, 18)} ${p(7.5, 11)}`, "#1C0618", .9 * s, .35) +
      line(`M${p(-3, 29.5)}H${x + 3 * s}`, "#F2D49A", 1.4 * s) + line(`M${p(-3.4, 39)}Q${p(-7, 31)} ${p(-6, 24)}`, "#E8B996", 1.8 * s) +
      head + paper(`M${p(-5, 45)}Q${p(-7, 55)} ${p(1, 54)}Q${p(8, 53)} ${p(5.6, 44)}Q${p(8, 40)} ${p(4, 39)}Q${p(5, 46)} ${p(3, 49)}Q${p(-1, 49)} ${p(-4.4, 48)}Z`, "#3A1C12") +
      line(`M${p(-3, 52)}Q${p(1, 53.5)} ${p(4, 51)}`, "#B5764E", .9 * s, .8);
    return paper(`M${p(-5, 22)}L${p(-4.4, 1.5)}H${x - .9 * s}L${p(0, 20)}L${p(.9, 1.5)}H${x + 4.4 * s}L${p(5, 22)}Z`, "#26222E") + shoes +
      paper(`M${p(-6.6, 39)}Q${p(-3, 42.5)} ${p(0, 41)}Q${p(3, 42.5)} ${p(6.6, 39)}L${p(8, 24)}L${p(6, 23)}L${p(6.6, 18)}Q${p(0, 16)} ${p(-6.6, 18)}L${p(-6, 23)}L${p(-8, 24)}Z`, fill) +
      `<path d="M${p(-2, 41)}L${p(0, 33)}L${p(2, 41)}Z" fill="#F4EEDF"/>` + line(`M${p(0, 39)}V${y - 33 * s}`, "#8B1E2E", 1.2 * s) +
      line(`M${p(-2.6, 41)}L${p(0, 31)}L${p(2.6, 41)}M${p(0, 31)}V${y - 18 * s}M${p(-4.8, 36)}Q${p(-5.4, 30)} ${p(-4.8, 24)}M${p(4.8, 36)}Q${p(5.4, 30)} ${p(4.8, 24)}`, "#10131E", .8 * s, .55) +
      head + paper(`M${p(-4.8, 47)}Q${p(-5.6, 54.5)} ${p(1, 53.6)}Q${p(6.4, 53)} ${p(4.8, 47)}Q${p(3, 51)} ${p(-1, 50.4)}Q${p(-4, 50)} ${p(-4.8, 47)}Z`, "#2C1A14");
  };
  const couple = (x, y, s = 1) => person(x - 8 * s, y, s, "#2F4466") + person(x + 9 * s, y, s * .95, "#9C3550", true);

  /* a brick cottage with a tiled roof and framed windows */
  const house = (x, y, lit) => {
    const courses = times(8, row => line(`M${x - 30} ${y - 4 - row * 4.6}H${x + 30}` + times(7, i => `M${x - 27 + i * 9 + (row % 2) * 4.5} ${y - 4 - row * 4.6}v-4.6`), "#7A4A34", .5, .5));
    const tiles = times(5, row => {
      const ry = y - 42 - row * 5, half = 32 - row * 6.4;
      return line(`M${x - half} ${ry}` + times(Math.round(half / 3), () => `q${(half / Math.round(half / 3)).toFixed(2)} 3.4 ${(2 * half / Math.round(half / 3)).toFixed(2)} 0`), "#24070E", .8, .55);
    });
    const window = dx => paper(`M${x + dx} ${y - 32}h13v15h-13Z`, lit ? "url(#pb-glow)" : "#232042", lit ? 'class="pb-lamp"' : "") +
      line(`M${x + dx + 6.5} ${y - 32}v15M${x + dx} ${y - 24.5}h13`, "#4A2416", 1.1) + line(`M${x + dx - 1.5} ${y - 16}h16`, "#F6E6C4", 2);
    return paper(`M${x - 30} ${y}V${y - 40}H${x + 30}V${y}Z`, lit ? "#D9A878" : "#6D6488") + courses +
      paper(`M${x + 14} ${y - 50}V${y - 70}H${x + 23}V${y - 44}Z`, "#8A4636") + paper(`M${x + 12.5} ${y - 69}h12v-3.6h-12Z`, "#5A2C22") +
      paper(`M${x - 39} ${y - 37}L${x} ${y - 69}L${x + 39} ${y - 37}Z`, lit ? "#8E2F38" : "#3E2440") + tiles +
      line(`M${x - 39} ${y - 37}L${x} ${y - 69}L${x + 39} ${y - 37}`, "#F6E6C4", 1.6, .8) +
      window(-22) + window(9) +
      paper(`M${x - 6} ${y}v-18q6-7 12 0v18Z`, "#4E2718") + line(`M${x - 2} ${y - 2}v-18M${x + 2} ${y - 2}v-18`, "#2A120A", .7) +
      `<circle cx="${x + 3.4}" cy="${y - 9}" r="1.1" fill="#E9C36A"/>` +
      times(9, i => `<circle cx="${x - 33 + i * 3 + (i > 4 ? 45 : 0)}" cy="${y - 2 - (i % 3) * 2.4}" r="${3.4 - (i % 2)}" fill="${i % 3 ? "#3F6B3C" : "#5C8A4A"}"/>`);
  };

  /* land with soft shading and blades of grass, kept inside its own outline */
  const hill = (d, fill) => {
    const id = "pb-h" + [...d].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 99991, 7);
    const grass = times(220, i => {
      const gx = 14 + ((i * 47.3) % 212), gy = 168 + ((i * 29.7) % 66);
      return line(`M${gx.toFixed(1)} ${gy.toFixed(1)}q${i % 2 ? 1 : -1} -3 ${i % 2 ? 2.4 : -2.4} -5`, i % 3 ? "#1C0618" : "#FFF3C4", .8, i % 3 ? .28 : .34);
    });
    return paper(d, fill) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${grass}<path d="M0 232Q120 196 240 232V240H0Z" fill="#1C0618" opacity=".22"/></g>`;
  };

  const scenes = {
    "Screen stays awake": s => {
      const on = s.wakeLock;
      return [on ? "The sun stays up, so the screen does too." : "Off: the screen may doze.",
        up(120, 232, 2, 0, hill("M14 232C40 176 74 172 108 204C140 160 190 164 226 232Z", on ? "#6E8F5A" : "#35385E")) +
        up(178, 232, 3, .12, sway(178, 232, 7, `<path d="M178 232V96" stroke="#C9A259" stroke-width="2"/>` +
          (on ? `<g class="pb-rays" style="transform-origin:178px 86px">${times(12, i => `<path d="M178 58V48" transform="rotate(${i * 30} 178 86)" stroke="#FFD36E" stroke-width="3" stroke-linecap="round" opacity=".55"/>`)}</g>${disc(178, 86, 22, "url(#pb-sun)")}`
            : paper("M186 62C160 66 158 106 190 110C176 98 174 76 186 62Z", "#F4E6C8")))) +
        (on ? "" : up(60, 232, 3, .18, star(44, 92, .8, 0) + star(78, 66, 1, 1) + star(122, 88, .6, 2) + star(208, 132, .7, .5))) +
        up(92, 240, 6, .24, house(92, 240, on) + (on ? times(3, i => `<circle class="pb-smoke" cx="110" cy="166" r="${4 + i}" fill="#F4E6C8" style="animation-delay:-${i * 1.3}s"/>`) : `<text x="112" y="164" class="pb-zed" font-size="17" fill="#F4E6C8">z z</text>`)) +
        up(196, 244, 9, .34, sway(196, 244, 4.5, tree(196, 244, 1, on ? "#C8692F" : "#3E3A68"))) +
        (on ? up(152, 252, 12, .44, couple(152, 252)) : "") +
        (on ? `<path class="pb-bird" d="M40 84q6-6 10 0q4-6 10 0M62 100q4-4 8 0q4-4 8 0" fill="none" stroke="#F4E6C8" stroke-width="1.6" stroke-linecap="round"/>` : "")];
    },
    "Big, clear text": s => {
      const size = { S: 44, M: 58, L: 72, XL: 86 }[s.textSize] || 58;
      return [`Text size ${s.textSize}, big enough to read with ease.`,
        up(120, 232, 2, 0, paper("M34 232V92Q120 70 206 92V232Z", "#F4E3BC") + times(5, i => `<path d="M50 ${110 + i * 14}Q120 ${96 + i * 14} 190 ${110 + i * 14}" fill="none" stroke="#B79A70" stroke-opacity=".5" stroke-width="2"/>`)) +
        up(120, 238, 7, .2, sway(120, 238, 6, `<text x="120" y="230" text-anchor="middle" font-size="${size}" class="pb-letters">Aa</text>`)) +
        up(52, 248, 10, .34, person(52, 248, 1.05, "#B7415A", true)) +
        up(188, 250, 11, .42, paper("M164 250h48v-9h-48Z", "#3E5A78") + paper("M168 241h42v-9h-42Z", "#A93B47") + paper("M166 232h44v-8h-44Z", "#6E8F5A")) +
        star(48, 62, 1, 0) + star(198, 58, .8, 1.4)];
    },
    "Soft volume": s => {
      const loud = s.softVolume / 100, notes = Math.max(1, Math.round(loud * 6));
      return [`Fades in gently to ${s.softVolume}%.`,
        up(120, 232, 2, 0, paper("M20 232V112Q20 80 52 80H188Q220 80 220 112V232Z", "#7A2A3C") + times(9, i => `<path d="M${34 + i * 21.5} 86V232" stroke="#5A1626" stroke-width="5"/>`)) +
        up(64, 242, 7, .2, paper("M40 242h50v-28h-50Z", "#8A5630") + `<path d="M76 214C78 196 72 190 64 188" fill="none" stroke="#C9A259" stroke-width="4"/>` +
          paper("M64 194C58 170 68 148 100 134L120 186C98 176 80 180 72 192Z", "#D9A93F") + `<ellipse cx="111" cy="160" rx="10" ry="28" transform="rotate(-22 111 160)" fill="#6E4C17" stroke="#FBEBBE" stroke-width="2.4"/>`) +
        up(166, 252, 11, .34, `<g class="pb-dance" style="transform-origin:166px 252px; animation-duration:${(3.4 - loud * 1.8).toFixed(2)}s">${couple(166, 252, 1.1)}</g>`) +
        times(notes, i => `<g transform="translate(${112 + (i * 37) % 92} ${150 - (i % 3) * 16})"><text class="pb-note" font-size="${14 + loud * 12}" fill="#FFE3A0" style="animation-delay:-${(i * .6).toFixed(1)}s">${i % 2 ? "♫" : "♪"}</text></g>`)];
    },
    "Remember favourites": s => {
      const keep = s.remember;
      return [keep ? "Favourite songs, safe in the jar." : "Off: the jar stays empty.",
        up(120, 232, 2, 0, hill("M14 232C52 190 96 196 126 214C158 184 198 186 226 232Z", "#6A3A62")) +
        up(92, 240, 6, .18, paper("M68 136V148C54 152 46 162 46 178V226Q46 240 60 240H124Q138 240 138 226V178C138 162 130 152 116 148V136Z", "#BFDCEB", 'fill-opacity=".28"') +
          (keep ? heart(70, 226, 1, "#C9283E") + heart(96, 229, 1.1, "#DC9A2C") + heart(120, 225, 1, "#F4E6C8") + heart(82, 208, .95, "#DC9A2C") + heart(108, 207, 1, "#C9283E") + heart(94, 189, .9, "#F4E6C8") : "") +
          paper("M64 136h56v-10h-56Z", "#C9A259") + `<path d="M56 182V224" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`) +
        up(182, 250, 11, .34, couple(182, 250, 1.15)) +
        (keep ? times(5, i => `<g transform="translate(${66 + (i * 29) % 116} 124)"><g class="pb-rise" style="animation-delay:-${(i * 1.1).toFixed(1)}s">${heart(0, 0, .55, ["#E58A92", "#FFD36E", "#F4E6C8"][i % 3])}</g></g>`) : "")];
    },
    "High contrast": s => {
      const c = s.contrast ? { sky: "#05010A", moon: "#FFFFFF", far: "#3A3A52", near: "#FFFFFF", lamp: "#FFF27A" } : { sky: "#5A3A66", moon: "#F4E6C8", far: "#8A6488", near: "#D9B89C", lamp: "#F2B96B" };
      return [s.contrast ? "Crisp light and deep dark." : "Soft colours, easy on the eyes.",
        up(120, 232, 2, 0, paper("M22 232V104Q120 46 218 104V232Z", c.sky) + disc(166, 112, 18, c.moon)) +
        up(92, 238, 6, .18, paper("M28 238V188H48V166H68V194H92V150H112V188H132V172H156V238Z", c.far) + times(8, i => `<path d="M${36 + i * 15} ${200 + (i % 3) * 8}h5v7h-5Z" fill="${c.lamp}" class="pb-lamp"/>`)) +
        up(186, 250, 10, .32, paper("M184 250V150h5v100Z", c.near) + paper("M172 150L186 132L201 150Z", c.near) + `<circle class="pb-halo" cx="187" cy="156" r="20" fill="${c.lamp}" opacity=".3"/>` + disc(187, 154, 6, c.lamp)) +
        up(76, 252, 12, .42, paper("M58 252C56 232 66 224 74 226L70 212L78 218L86 212L84 228C96 234 96 244 92 252Z", c.near) + `<path class="pb-tail" d="M92 250C108 250 108 232 100 228" fill="none" stroke="${c.near}" stroke-width="5" stroke-linecap="round" style="transform-origin:92px 250px"/>`)];
    },
    "Gentle fades": s => {
      const season = (i, art) => `<g class="${s.transitions ? "pb-season" : ""}" style="animation-delay:-${i * 3}s" opacity="${!s.transitions && i ? 0 : 1}">${art}</g>`;
      const year = [["#7FA65C", "#F0A8B8", "#FFF4DC"], ["#4E7A48", "#3F7D4A", "#FFD36E"], ["#B0703A", "#D2642A", "#F29B5A"]];
      return [s.transitions ? "One page melts into the next." : "Off: pages change at once.",
        year.map(([ground, leaves, sun], i) => season(i,
          up(120, 232, 2, 0, disc(174, 92, 18, sun) + hill("M14 232C44 180 86 178 116 208C150 170 196 176 226 232Z", ground)) +
          up(68, 242, 7, .2, sway(68, 242, 5, tree(68, 242, 1.6, leaves))) +
          up(180, 244, 9, .3, sway(180, 244, 4, tree(180, 244, 1.05, leaves))) +
          times(7, n => `<g transform="translate(${30 + (n * 31) % 180} 0)"><ellipse class="pb-fall" cx="0" cy="110" rx="4" ry="2.4" fill="${leaves}" style="animation-delay:-${(n * .9).toFixed(1)}s"/></g>`))).join("") +
        up(128, 252, 12, .42, couple(128, 252))];
    }
  };

  /* the room and the open book stay; only the paper scene changes */
  view.innerHTML = `<svg viewBox="0 0 240 288">
    <defs><radialGradient id="pb-sun" cx=".4" cy=".36" r=".7"><stop offset="0" stop-color="#FFF8DC"/><stop offset=".55" stop-color="#FFCE5C"/><stop offset="1" stop-color="#E78A34"/></radialGradient>
      <linearGradient id="pb-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset="1" stop-color="#F2A23C"/></linearGradient>
      <linearGradient id="pb-room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0B2A"/><stop offset=".65" stop-color="#3A1838"/><stop offset="1" stop-color="#5A2A2C"/></linearGradient>
      <linearGradient id="pb-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FBF1D8"/><stop offset=".85" stop-color="#EBD9B2"/><stop offset="1" stop-color="#B99A6C"/></linearGradient>
      <linearGradient id="pb-right" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B99A6C"/><stop offset=".15" stop-color="#EBD9B2"/><stop offset="1" stop-color="#FBF1D8"/></linearGradient></defs>
    <rect width="240" height="288" fill="url(#pb-room)"/>
    <ellipse cx="120" cy="272" rx="112" ry="10" fill="#000" opacity=".4"/>
    <path d="M6 262L22 226Q70 216 120 232Q170 216 218 226L234 262Q178 254 120 274Q62 254 6 262Z" fill="#7A2233" stroke="#C9A259" stroke-width="1.6"/>
    <path d="M12 256L26 224Q74 216 120 232V266Q68 248 12 256Z" fill="url(#pb-left)"/>
    <path d="M228 256L214 224Q166 216 120 232V266Q172 248 228 256Z" fill="url(#pb-right)"/>
    <g class="pb-scene"></g>
    <path class="pb-page" d="M120 232Q166 216 214 224L228 256Q172 248 120 266Z" fill="url(#pb-right)" stroke="#B99A6C"/>
    <path d="M20 250Q70 244 120 262Q170 244 220 250" fill="none" stroke="#B99A6C" stroke-opacity=".6"/>
  </svg>`;
  const scene = view.querySelector(".pb-scene"), page = view.querySelector(".pb-page");

  let shownTitle = "", shownArt = "", waiting = 0;
  const say = words => {
    if (caption.textContent === words) return;
    caption.textContent = words;
    if (caption.animate && !calm()) caption.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: "ease-out" });
  };
  const stand = (art, rise) => {
    scene.classList.toggle("pb-still", !rise);
    scene.classList.remove("pb-fold");
    scene.innerHTML = art;
  };
  /* fold the old scene flat, turn the page, stand the new one up */
  const turn = art => {
    clearTimeout(waiting);
    if (calm()) return stand(art, false);
    scene.classList.add("pb-fold");
    waiting = setTimeout(() => {
      scene.innerHTML = "";
      page.animate([{ scale: "1 1", opacity: 1 }, { scale: ".04 1.12", opacity: 1, offset: .5 }, { scale: "-1 1", opacity: 1, offset: .94 }, { scale: "-1 1", opacity: 0 }], { duration: 620, easing: "ease-in-out" });
      waiting = setTimeout(() => stand(art, true), 430);
    }, 330);
  };

  function paint(override, quiet) {
    const title = centre.querySelector("h2")?.textContent;
    if (!title || !scenes[title]) return;
    const [words, art] = scenes[title]({ ...ML.settings(), ...override });
    const drawing = Array.isArray(art) ? art.join("") : art;
    if (drawing === shownArt) return;
    const first = !shownTitle;
    shownTitle = title;
    shownArt = drawing;
    say(words);
    if (quiet) stand(drawing, false);
    else if (first) stand(drawing, !calm());
    else turn(drawing);
  }
  new MutationObserver(() => paint()).observe(centre, { childList: true });
  // follow the volume slider while it is being dragged
  centre.addEventListener("input", e => { if (e.target.type === "range") paint({ softVolume: Number(e.target.value) }, true); });

  /* tap the book to fold it and open it again */
  view.addEventListener("click", () => turn(shownArt));
  /* the paper layers shift as the pointer moves, so the scene has depth */
  stage.addEventListener("pointermove", e => {
    if (calm() || e.pointerType !== "mouse") return;
    const box = view.getBoundingClientRect();
    view.style.setProperty("--look", ((e.clientX - box.left) / box.width - .5).toFixed(3));
  });
  stage.addEventListener("pointerleave", () => view.style.removeProperty("--look"));
  paint();
})();
