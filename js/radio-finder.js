/* =========================================================
   Memory Lane — RADIO page, Golden Years Finder.
   A two-column layout with a "dial of a life" beside the
   words: the listener's photo in the middle, a gold scale of
   the years 1920–2000 around it, a needle that swings to the
   birth year and a glowing arc over their golden years.
   It all launches in sequence each time you scroll to it.
   Goes with css/radio-finder.css. To switch off, remove both
   lines from radio.html.
   ========================================================= */
(() => {
  const section = document.querySelector(".finder"), head = section?.querySelector(".finder-head");
  if (!head || typeof ML === "undefined") return;
  section.classList.add("gf-on");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");

  /* ---------- the dial ---------- */
  const C = 150, FIRST = 1920, LAST = 2000;
  const angle = year => 135 + (Math.max(FIRST, Math.min(LAST, year)) - FIRST) / (LAST - FIRST) * 270;
  const at = (year, r) => { const a = angle(year) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const arc = (from, to, r) => {
    const [x1, y1] = at(from, r), [x2, y2] = at(to, r);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${angle(to) - angle(from) > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  let ticks = "";
  for (let y = FIRST; y <= LAST; y += 5) {
    const major = y % 10 === 0, [x1, y1] = at(y, major ? 116 : 120), [x2, y2] = at(y, 128);
    ticks += `<line class="gf-tick${major ? " is-major" : ""}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    if (major) { const [lx, ly] = at(y, 142); ticks += `<text class="gf-year" x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}">’${String(y).slice(2)}</text>`; }
  }
  const photo = document.getElementById("tl-photo");
  const dial = document.createElement("div");
  dial.className = "gf-dial";
  dial.setAttribute("aria-hidden", "true");
  dial.innerHTML = `
    <svg viewBox="-12 -12 324 324">
      <defs>
        <clipPath id="gf-face"><circle cx="${C}" cy="${C}" r="74"/></clipPath>
        <linearGradient id="gf-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1C8"/><stop offset=".5" stop-color="#F0C97A"/><stop offset="1" stop-color="#C98F3A"/></linearGradient>
        <filter id="gf-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle class="gf-halo" cx="${C}" cy="${C}" r="104"/>
      <circle class="gf-orbit" cx="${C}" cy="${C}" r="158"/>
      <path class="gf-scale" d="${arc(FIRST, LAST, 128)}" pathLength="1"/>
      <g class="gf-ticks">${ticks}</g>
      <path class="gf-band" pathLength="1" filter="url(#gf-glow)"/>
      <g class="gf-face">
        <circle cx="${C}" cy="${C}" r="80" class="gf-rim"/>
        <image class="gf-photo" href="${photo?.getAttribute("src") || ""}" x="${C - 74}" y="${C - 74}" width="148" height="148" preserveAspectRatio="xMidYMid slice" clip-path="url(#gf-face)"/>
        <circle cx="${C}" cy="${C}" r="74" class="gf-glass"/>
      </g>
      <g class="gf-needle"><path d="M${C + 84} ${C}L${C + 122} ${C - 4}L${C + 126} ${C}L${C + 122} ${C + 4}Z"/><circle cx="${C + 84}" cy="${C}" r="3.5"/></g>
      <g class="gf-sparks"></g>
      <text class="gf-born" x="${C}" y="${C + 112}"></text>
    </svg>
    <p class="gf-caption"><span>golden years</span><b></b></p>`;
  head.append(dial);
  const svg = dial.querySelector("svg"), band = dial.querySelector(".gf-band"), needle = dial.querySelector(".gf-needle");
  const born = dial.querySelector(".gf-born"), caption = dial.querySelector(".gf-caption b"), sparks = dial.querySelector(".gf-sparks");

  let gy = null;
  const read = () => {
    const year = Number((document.getElementById("tl-born")?.textContent.match(/\d{4}/) || [1948])[0]);
    gy = { year, ...ML.goldenYears(year) };
    band.setAttribute("d", arc(gy.start, gy.end, 128));
    needle.style.transform = `rotate(${angle(year)}deg)`;
    born.textContent = `born ${year}`;
    caption.textContent = `${gy.start} – ${gy.end}`;
    if (photo) dial.querySelector(".gf-photo").setAttribute("href", photo.getAttribute("src"));
  };
  read();
  const bornTag = document.getElementById("tl-born");
  if (bornTag) new MutationObserver(() => { read(); if (!calm) burst(); }).observe(bornTag, { childList: true, characterData: true, subtree: true });
  if (photo) new MutationObserver(read).observe(photo, { attributes: true, attributeFilter: ["src"] });

  /* a little burst of gold where the golden years end */
  const NS = "http://www.w3.org/2000/svg";
  const burst = () => {
    const [x, y] = at(gy.end, 128);
    for (let i = 0; i < 12; i++) {
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("r", 2.4);
      sparks.append(dot);
      const a = i / 12 * Math.PI * 2, far = 16 + Math.random() * 22;
      dot.animate([{ transform: "translate(0, 0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px)`, opacity: 0 }],
        { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2, .8, .3, 1)" }).onfinish = () => dot.remove();
    }
  };

  if (calm) return;

  /* ---------- the launch ---------- */
  const OUT = "cubic-bezier(.16, .84, .28, 1)";
  const words = [section.querySelector(".eyebrow"), ...head.querySelectorAll("h2, h3, .btn, .script")].filter(Boolean);
  const line = section.querySelector(".tl"), axis = line?.querySelector(".axis"), marks = [...(line?.querySelectorAll(".ticks span") || [])];
  words.forEach(el => el.removeAttribute("data-reveal"));
  const parts = () => [...words, dial, axis, ...marks].filter(Boolean);
  const run = (el, frames, delay, duration, easing = OUT) => {
    el.classList.remove("gf-wait");
    return el.animate(frames, { delay, duration, easing, fill: "backwards" });
  };
  let played = false;

  /* "Born in" and "Their golden years were" arrive letter by letter */
  const letterise = el => {
    if (!el) return [];
    const out = [];
    [...el.childNodes].forEach(node => {
      if (node.nodeType !== 3 || !node.textContent.trim()) return;
      const bits = node.textContent.split(/(\s+)/).map(word => {
        if (!word.trim()) return document.createTextNode(word);
        const w = document.createElement("span");
        w.className = "gf-word";
        w.setAttribute("aria-hidden", "true");
        [...word].forEach(ch => { const s = document.createElement("span"); s.className = "gf-ch"; s.textContent = ch; w.append(s); out.push(s); });
        return w;
      });
      node.replaceWith(...bits);
    });
    if (out.length) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    return out;
  };
  const titleLetters = letterise(head.querySelector("h2")), yearLetters = letterise(head.querySelector("h3"));

  /* time travel: stars rush out from the dial for a moment, as if the years are flying past */
  const warp = document.createElement("canvas");
  warp.className = "gf-warp";
  warp.setAttribute("aria-hidden", "true");
  section.append(warp);
  const flash = document.createElement("span");
  flash.className = "gf-flash";
  flash.setAttribute("aria-hidden", "true");
  section.append(flash);
  const rush = () => {
    const g = warp.getContext("2d"), w = warp.width = section.clientWidth, h = warp.height = section.clientHeight;
    const d = dial.getBoundingClientRect(), s = section.getBoundingClientRect();
    const cx = d.left - s.left + d.width / 2, cy = d.top - s.top + d.height / 2;
    const stars = Array.from({ length: 160 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * 40, v: 300 + Math.random() * 900 }));
    const start = performance.now();
    const frame = now => {
      const t = (now - start) / 1000, fade = t < .25 ? t / .25 : Math.max(0, 1 - (t - .9) / .6);
      g.clearRect(0, 0, w, h);
      if (fade <= 0 && t > 1) return;
      stars.forEach(st => {
        const speed = st.v * (1 + t * 2), r1 = st.r + speed * t, r2 = r1 + Math.min(120, speed * .09);
        g.strokeStyle = `rgba(255, 230, 180, ${(fade * .8).toFixed(3)})`;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(cx + Math.cos(st.a) * r1, cy + Math.sin(st.a) * r1);
        g.lineTo(cx + Math.cos(st.a) * r2, cy + Math.sin(st.a) * r2);
        g.stroke();
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  /* rings of light ripple out when the needle lands */
  const ripple = delay => {
    for (let i = 0; i < 3; i++) {
      const ring = document.createElement("span");
      ring.className = "gf-ring";
      dial.append(ring);
      ring.animate([{ transform: "scale(.45)", opacity: .9 }, { transform: "scale(1.5)", opacity: 0 }],
        { delay: delay + i * 220, duration: 1500, easing: "cubic-bezier(.2, .7, .3, 1)", fill: "both" }).onfinish = () => ring.remove();
    }
  };

  const launch = () => {
    played = true;
    rush();
    flash.animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: .25 }, { opacity: 0, transform: "scale(1.6)" }], { duration: 1400, easing: "ease-out" });
    titleLetters.forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(60%) rotateX(-90deg)" }, { opacity: 1, transform: "none" }],
      { delay: 250 + i * 60, duration: 700, easing: "cubic-bezier(.3, 1.4, .5, 1)", fill: "backwards" }));
    yearLetters.forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(.4em)" }, { opacity: 1, transform: "none" }],
      { delay: 520 + i * 22, duration: 500, easing: OUT, fill: "backwards" }));
    ripple(2400);
    const timeBand = document.getElementById("tl-band");
    timeBand?.animate([{ boxShadow: "0 0 0 0 rgba(255, 225, 160, 0)" }, { boxShadow: "0 0 40px 12px rgba(255, 225, 160, .85)", offset: .3 }, { boxShadow: "0 0 0 0 rgba(255, 225, 160, 0)" }], { delay: 3400, duration: 1600 });
    const [eyebrow, title, years, button, script] = [section.querySelector(".eyebrow"), head.querySelector("h2"), head.querySelector("h3"), head.querySelector(".btn"), head.querySelector(".script")];
    if (eyebrow) run(eyebrow, [{ opacity: 0, letterSpacing: "1em" }, { opacity: 1, letterSpacing: getComputedStyle(eyebrow).letterSpacing }], 0, 1100);
    if (title) run(title, [{ opacity: 0, translate: "0 46px", filter: "blur(10px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }], 150, 1100);
    if (years) run(years, [{ opacity: 0, translate: "0 30px", filter: "blur(8px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }], 420, 1000);
    if (button) run(button, [{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1.06, offset: .7 }, { opacity: 1, scale: 1 }], 700, 800);
    if (script) run(script, [{ opacity: 0, clipPath: "inset(-30% 100% -30% -2%)" }, { opacity: 1, clipPath: "inset(-30% -4% -30% -2%)" }], 1100, 1600);
    years?.querySelector("em")?.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0 0" }], { delay: 1300, duration: 1400, easing: "ease-in-out" });

    /* the dial: frame draws, ticks light up, the photo opens, the needle swings, the golden arc sweeps */
    run(dial, [{ opacity: 0, scale: .82, rotate: "-25deg" }, { opacity: 1, scale: 1, rotate: "0deg" }], 200, 1500);
    svg.querySelector(".gf-scale").animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: 300, duration: 1300, easing: OUT, fill: "backwards" });
    svg.querySelectorAll(".gf-tick, .gf-year").forEach((t, i) => t.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 400 + i * 45, duration: 400, fill: "backwards" }));
    svg.querySelector(".gf-face").animate([{ clipPath: `circle(0px at ${C}px ${C}px)` }, { clipPath: `circle(90px at ${C}px ${C}px)` }], { delay: 800, duration: 1100, easing: OUT, fill: "backwards" });
    svg.querySelector(".gf-photo").animate([{ transform: "scale(1.4)" }, { transform: "scale(1)" }], { delay: 800, duration: 1800, easing: OUT, fill: "backwards" });
    needle.animate([{ transform: `rotate(${angle(FIRST)}deg)` }, { transform: `rotate(${angle(gy.year) + 8}deg)`, offset: .75 }, { transform: `rotate(${angle(gy.year)}deg)` }],
      { delay: 1200, duration: 1500, easing: "cubic-bezier(.5, 0, .3, 1)", fill: "backwards" });
    band.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: 2300, duration: 1100, easing: OUT, fill: "backwards" }).onfinish = burst;
    born.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 2000, duration: 700, fill: "backwards" });
    dial.querySelector(".gf-caption").animate([{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], { delay: 2900, duration: 800, easing: OUT, fill: "backwards" });

    /* the timeline: a beam of light draws the line, then the decades rise */
    if (axis) run(axis, [{ transform: "scaleX(0)", boxShadow: "0 0 26px 3px rgba(255, 215, 140, .9)" }, { transform: "scaleX(1)" }], 500, 1600);
    marks.forEach((m, i) => run(m, [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], 700 + i * 120, 700));
  };
  const reset = () => {
    played = false;
    parts().forEach(el => { el.getAnimations({ subtree: true }).forEach(a => a.cancel()); el.classList.add("gf-wait"); });
    sparks.textContent = "";
    [...titleLetters, ...yearLetters].forEach(c => c.getAnimations().forEach(a => a.cancel()));
    dial.querySelectorAll(".gf-ring").forEach(r => r.remove());
  };
  reset();
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) reset();
    else if (!played && entry.intersectionRatio > .3) launch();
  }, { threshold: [0, .3, .5] }).observe(section);
})();
