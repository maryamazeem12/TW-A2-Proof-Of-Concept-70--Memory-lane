/* =========================================================
   Memory Lane — RADIO page animations.
   One quiet, warm style: candle-like light, thin gold lines
   that flow like sound, and slow, soft entrances.
   Adds motion only and never touches the radio's own logic
   (it just watches the page for changes).
   Does nothing if "Gentle fades" is off or the visitor
   prefers reduced motion.
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  if (root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const small = matchMedia("(max-width: 800px)").matches;
  const make = (tag, cls, parent) => {
    const el = document.createElement(tag);
    el.className = cls; el.setAttribute("aria-hidden", "true");
    parent.appendChild(el);
    return el;
  };
  const whenSeen = (el, fn, amount = 0.25) => {
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { threshold: amount });
    io.observe(el);
  };
  const SOFT = "cubic-bezier(.16, 1, .3, 1)";
  const rise = (el, delay = 0, from = 28, duration = 1300) => el && el.animate(
    [{ translate: `0 ${from}px`, opacity: 0 }, { translate: "0 0", opacity: 1 }],
    { duration, delay, easing: SOFT, fill: "backwards" });

  root.classList.add("rm-on");
  [lightUp, studio, scratch, timeTravel, headings, shelf, stations, timeline, crate, turningGrooves,
    decadeMood, depth, inkTouch, ghostYear, starryNight, sunrise,
    songLines, rollingRecord, handwriting, crateRecords,
    finderGrow, drawerOpen, albumWave, birthSpin, footerRise,
    bouncingTitles, constellation, flyToCrate, albumSpin,
    aurora, broadcast, tiltRecord, slidingPick,
    torch, waveEdge, playBurst, dance, drawBack, yearExplorer,
    tuningRing, changeover, stopHush, playEqualiser].forEach((fn) => {
    try { fn(); } catch (err) { console.warn("[radio-motion] " + fn.name + " skipped:", err); }
  });

  /* 1. The room lights up slowly, like switching on a lamp */
  function lightUp() {
    const veil = make("div", "rm-veil", document.body);
    setTimeout(() => veil.remove(), 1900);
  }

  /* 2. The studio: a breathing lamp and a few fine ribbons of sound */
  function studio() {
    const room = $(".room"), table = $("#turntable");
    if (!room || !table) return;
    make("span", "rm-lamp", room);
    const canvas = make("canvas", "rm-air", room);
    const g = canvas.getContext("2d");
    let W = 0, H = 0, energy = 0, phase = 0, visible = true, last = performance.now();
    const size = () => {
      W = room.offsetWidth; H = room.offsetHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    new ResizeObserver(size).observe(room);
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(room);

    const draw = (now) => {
      requestAnimationFrame(draw);
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const playing = table.classList.contains("playing");
      energy += ((playing ? 1 : 0) - energy) * dt * 1.5; // eases in and out
      phase += dt * (0.55 + energy * 1.1);
      g.clearRect(0, 0, W, H);

      // fine ribbons of sound along the foot of the room
      const base = H - 74;
      for (let line = 0; line < 3; line++) {
        g.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const u = x / W;
          const swell = Math.sin(u * Math.PI); // calm at the edges, fuller in the middle
          const y = base + line * 3
            + Math.sin(u * 9 + phase * 1.3 + line * 0.55) * (6 + energy * 13) * swell
            + Math.sin(u * 23 - phase * 2 + line) * energy * 5 * swell;
          if (x) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.strokeStyle = `rgba(232, 194, 122, ${0.42 - line * 0.065})`;
        g.lineWidth = line ? 1 : 1.6;
        g.stroke();
      }
    };
    requestAnimationFrame(draw);

    // everything arrives softly
    rise($(".decade-title .live"), 700);
    rise($("#decade-heading"), 850, 40, 1600);
    rise($("#now-name"), 1100);
    rise($("#now-meta"), 1200);
    table.animate([{ scale: "0.9", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 1800, delay: 600, easing: SOFT, fill: "backwards" });
    $$(".preset").forEach((b, i) => b.animate([{ translate: "26px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }],
      { duration: 1100, delay: 1100 + i * 100, easing: SOFT, fill: "backwards" }));
    $$(".controls .ctrl").forEach((b, i) => rise(b, 1300 + i * 80, 18));
    $$(".status-pill").forEach((p, i) => rise(p, 1700 + i * 120, 12));

    // a new station name fades through
    const name = $("#now-name");
    if (name) new MutationObserver(() => {
      name.animate([{ opacity: 0, letterSpacing: ".08em", filter: "blur(4px)" }, { opacity: 1, letterSpacing: "normal", filter: "blur(0)" }], { duration: 900, easing: SOFT });
    }).observe(name, { childList: true });

    const sync = () => room.classList.toggle("rm-live", table.classList.contains("playing"));
    new MutationObserver(sync).observe(table, { attributes: true, attributeFilter: ["class"] });
    sync();
  }

  /* 3. Grab the record and spin it yourself */
  function scratch() {
    const table = $("#turntable"), vinyl = table && $(".vinyl", table);
    if (!vinyl) return;
    let angle = 0, last = null, speed = 0, frame = null;
    const at = (e) => {
      const r = table.getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
    };
    const paint = () => { vinyl.style.rotate = angle.toFixed(1) + "deg"; };
    const coast = () => {
      speed *= 0.95; angle += speed; paint();
      frame = Math.abs(speed) > 0.1 ? requestAnimationFrame(coast) : null;
    };
    vinyl.classList.add("rm-grab");
    vinyl.addEventListener("pointerdown", (e) => {
      cancelAnimationFrame(frame);
      last = at(e); speed = 0;
      vinyl.setPointerCapture(e.pointerId);
      table.classList.add("rm-held");
    });
    vinyl.addEventListener("pointermove", (e) => {
      if (last === null) return;
      const now = at(e);
      let step = now - last;
      if (step > 180) step -= 360; else if (step < -180) step += 360;
      angle += step; speed = step; last = now; paint();
    });
    const drop = () => {
      if (last === null) return;
      last = null; table.classList.remove("rm-held");
      frame = requestAnimationFrame(coast);
    };
    vinyl.addEventListener("pointerup", drop);
    vinyl.addEventListener("pointercancel", drop);
  }

  /* 4. Changing decade is gentle time travel: a ripple of light, and the years glide by */
  function timeTravel() {
    const label = $("#decade-label"), table = $("#turntable");
    if (!label || !table) return;
    const ripple = make("span", "rm-ripple", table);
    const year = make("span", "rm-year", table);
    let previous = parseInt(label.textContent, 10), settled = false, count = null;
    setTimeout(() => { settled = true; previous = parseInt(label.textContent, 10); }, 1500);

    new MutationObserver(() => {
      const next = parseInt(label.textContent, 10);
      if (!settled || !next || next === previous) { previous = next || previous; return; }
      const from = previous; previous = next;

      cancelAnimationFrame(count);
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1200);
        year.textContent = Math.round(from + (next - from) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) count = requestAnimationFrame(tick);
      };
      count = requestAnimationFrame(tick);
      year.getAnimations().forEach((a) => a.cancel());
      year.animate([
        { opacity: 0, translate: "0 18px" },
        { opacity: 1, translate: "0 0", offset: 0.25 },
        { opacity: 1, translate: "0 0", offset: 0.75 },
        { opacity: 0, translate: "0 -18px" }
      ], { duration: 2000, easing: "ease-in-out" });
      ripple.animate([{ scale: "0.4", opacity: 0.9 }, { scale: "1.7", opacity: 0 }], { duration: 1600, easing: SOFT });
      label.animate([{ opacity: 0, translate: "0 24px", filter: "blur(8px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }],
        { duration: 1100, easing: SOFT });
    }).observe(label, { childList: true, characterData: true, subtree: true });
  }

  /* 5. A fine gold line draws itself under each section title */
  function headings() {
    $$(".shelf-sec .head-split h2, .crate-sec .head-split h2, .finder-head h2").forEach((h) => {
      const line = document.createElement("span");
      line.className = "rm-line"; line.setAttribute("aria-hidden", "true");
      h.after(line);
      whenSeen(h, () => line.classList.add("is-on"), 0.8);
    });
  }

  /* 6. Record shelf: sleeves float up, a ribbon of light crosses each, a record peeks out */
  function shelf() {
    const albums = $$(".album");
    albums.forEach((album) => make("span", "rm-gleam", $(".art", album)));
    whenSeen($(".shelf"), () => albums.forEach((album, i) => {
      rise(album, i * 140, 60, 1500);
      setTimeout(() => album.classList.add("rm-shine"), 900 + i * 170);
      setTimeout(() => album.classList.remove("rm-shine"), 2600 + i * 170);
      const disc = $(".vinyl", album);
      if (disc && album.getAttribute("aria-pressed") !== "true") {
        disc.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -40px", rotate: "90deg", offset: 0.5 }, { translate: "0 0", rotate: "180deg" }],
          { duration: 2400, delay: 1300 + i * 170, easing: "ease-in-out" });
      }
    }));
  }

  /* 7. Stations appear one by one whenever a new list arrives */
  function stations() {
    const list = $("#stations");
    if (!list) return;
    let shown = "", seen = false;
    const arrive = () => {
      if (!seen) return;
      const items = $$(".station", list);
      const names = items.map((li) => $("strong", li).textContent).join("|");
      if (!items.length || names === shown) return;
      shown = names;
      items.forEach((li, i) => {
        rise(li, i * 90, 30, 1000);
        $(".disc", li).animate([{ rotate: "-120deg", scale: "0.8" }, { rotate: "0deg", scale: "1" }],
          { duration: 1300, delay: i * 90, easing: SOFT, fill: "backwards" });
      });
    };
    new MutationObserver(arrive).observe(list, { childList: true });
    whenSeen(list, () => { seen = true; arrive(); }, 0.1);
  }

  /* 8. Golden years: the photo glides along the timeline and the years count up */
  function timeline() {
    const line = $(".tl"), pin = $("#tl-pin"), band = $("#tl-band"), birth = $("#birth"), range = $("#gy-range");
    if (!line || !pin || !band) return;
    const trail = make("span", "rm-trail", line);
    const travel = () => {
      const to = pin.style.left, left = band.style.left, width = band.style.width;
      const glide = { duration: 2400, easing: "cubic-bezier(.45, 0, .2, 1)" };
      pin.animate([{ left: "0%" }, { left: to }], { ...glide, fill: "backwards" });
      trail.animate([{ width: "0%", opacity: 1 }, { width: to, opacity: 1, offset: 0.8 }, { width: to, opacity: 0 }], { ...glide, duration: 3000 });
      band.animate([{ left, width: "0%", opacity: 0 }, { left, width, opacity: 1 }], { duration: 1500, delay: 2000, easing: SOFT, fill: "backwards" });

      if (!range) return;
      const text = range.textContent, years = text.match(/\d{4}/g);
      if (!years || years.length < 2) return;
      const start = performance.now();
      let written = "";
      const tick = (now) => {
        if (written && range.textContent !== written) return; // the radio wrote a new value
        const p = Math.min(1, (now - start) / 1800), e = 1 - Math.pow(1 - p, 3);
        let n = 0;
        written = p < 1 ? text.replace(/\d{4}/g, () => Math.round(1920 + (years[n++] - 1920) * e)) : text;
        range.textContent = written;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    whenSeen(line, travel, 0.6);
    if (birth) birth.addEventListener("change", () => setTimeout(travel, 30));
  }

  /* 9. Saved records fan out of the crate like a hand of cards */
  function crate() {
    const box = $("#crate");
    if (!box) return;
    whenSeen($(".crate-wrap"), () => {
      const items = [...box.children], middle = (items.length - 1) / 2;
      items.forEach((item, i) => item.animate(
        [{ translate: `${(middle - i) * 120}px 90px`, opacity: 0 }, { translate: "0 0", opacity: 1 }],
        { duration: 1500, delay: i * 110, easing: SOFT, fill: "backwards" }));
      rise($(".crate-box"), 200, 50);
    });
  }

  /* 11. Every decade has its own colour of light, melting from one to the next */
  function decadeMood() {
    const room = $(".room"), label = $("#decade-label"), table = $("#turntable"), drawer = $("#drawer");
    if (!room || !label || !table) return;
    const MOODS = { 1950: "#FFB45E", 1960: "#FF8F7A", 1970: "#FF9A3D", 1980: "#D98BE0", 1990: "#6FD0C0" };
    let current = 0;
    const apply = () => {
      const d = parseInt(label.textContent, 10);
      if (!MOODS[d] || d === current) return;
      const first = !current; current = d;
      room.style.setProperty("--rm-tint", MOODS[d]);
      if (!first && drawer) drawer.animate([{ opacity: 0.2, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], { duration: 1100, easing: SOFT });
    };
    new MutationObserver(apply).observe(label, { childList: true, characterData: true, subtree: true });
    apply();
  }

  /* 12. The studio has depth: the layers drift gently as the mouse moves */
  function depth() {
    const room = $(".room");
    if (!room || small || !matchMedia("(pointer: fine)").matches) return;
    const layers = [[$(".decade-title", room), -14], [$("#turntable"), 20], [$(".presets", room), -10], [$(".rm-lamp", room), 70]];
    let x = 0, y = 0, tx = 0, ty = 0, running = false;
    const step = () => {
      x += (tx - x) * 0.05; y += (ty - y) * 0.05;
      layers.forEach(([el, d]) => { if (el) el.style.translate = el.classList.contains("rm-lamp")
        ? `calc(-50% + ${(x * d).toFixed(1)}px) calc(-50% + ${(y * d).toFixed(1)}px)`
        : `${(x * d).toFixed(1)}px ${(y * d).toFixed(1)}px`; });
      running = Math.abs(tx - x) + Math.abs(ty - y) > 0.002;
      if (running) requestAnimationFrame(step);
    };
    const aim = (nx, ny) => { tx = nx; ty = ny; if (!running) { running = true; requestAnimationFrame(step); } };
    room.addEventListener("pointermove", (e) => {
      if ($("#turntable").classList.contains("rm-held")) return;
      const r = room.getBoundingClientRect();
      aim((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    });
    room.addEventListener("pointerleave", () => aim(0, 0));
  }

  /* 13. Pressing a decade or genre button spreads a drop of gold ink */
  function inkTouch() {
    $$(".preset, .chip").forEach((button) => {
      button.classList.add("rm-inked");
      button.addEventListener("pointerdown", (e) => {
        const r = button.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.4;
        const ink = make("span", "rm-ink", button);
        ink.style.cssText = `left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px;width:${size}px;height:${size}px`;
        ink.animate([{ scale: "0", opacity: 0.7 }, { scale: "1", opacity: 0 }], { duration: 900, easing: SOFT }).onfinish = () => ink.remove();
      });
    });
  }

  /* 14. A large, faint year drifts behind the record shelf and follows your choice */
  function ghostYear() {
    const section = $(".shelf-sec"), albums = $$(".album");
    if (!section || !albums.length) return;
    const ghost = make("span", "rm-ghost", section);
    const show = (decade) => {
      if (ghost.textContent === decade) return;
      ghost.textContent = decade;
      ghost.animate([{ opacity: 0, translate: "60px 0" }, { opacity: 1, translate: "0 0" }], { duration: 1200, easing: SOFT });
    };
    const chosen = () => show(($('.album[aria-pressed="true"]') || albums[0]).dataset.decade + "s");
    albums.forEach((a) => {
      a.addEventListener("pointerenter", () => show(a.dataset.decade + "s"));
      a.addEventListener("pointerleave", chosen);
      new MutationObserver(chosen).observe(a, { attributes: true, attributeFilter: ["aria-pressed"] });
    });
    chosen();
  }

  /* 15. Golden years happen under a starry sky, with the odd shooting star */
  function starryNight() {
    const section = $(".finder");
    if (!section) return;
    const sky = make("div", "rm-sky", section);
    for (let i = 0; i < (small ? 22 : 48); i++) {
      const star = make("i", "", sky), size = 1.5 + ((i * 7) % 5) * 0.5;
      star.style.cssText = `left:${(i * 61.8) % 100}%;top:${(i * 37.3) % 96}%;width:${size}px;height:${size}px;animation-delay:${-((i * 13) % 40) / 10}s`;
    }
    make("b", "", sky); make("b", "", sky);
  }

  /* 16. A record rises like a sunset behind the footer */
  function sunrise() {
    const footer = $(".site-footer");
    if (!footer) return;
    footer.classList.add("rm-footer");
    const sun = make("span", "rm-sun", footer);
    whenSeen(footer, () => sun.classList.add("is-up"), 0.3);
  }

  /* 20. Between sections, three fine lines of "song" draw themselves as you scroll */
  function songLines() {
    const NS = "http://www.w3.org/2000/svg";
    const drawn = $$(".shelf-sec, .crate-sec").map((section) => {
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "rm-song"); svg.setAttribute("viewBox", "0 0 1440 60");
      svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
      const paths = [0, 1, 2].map((i) => {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", `M0 ${22 + i * 8} C 180 ${-6 + i * 8}, 360 ${56 + i * 6}, 600 ${28 + i * 7} S 1040 ${-4 + i * 9}, 1440 ${26 + i * 8}`);
        p.setAttribute("pathLength", "1");
        svg.appendChild(p);
        return p;
      });
      section.prepend(svg);
      return { svg, paths };
    });
    const update = () => drawn.forEach(({ svg, paths }) => {
      const p = Math.max(0, Math.min(1, (innerHeight - svg.getBoundingClientRect().top) / (innerHeight * 0.65)));
      paths.forEach((path, i) => { path.style.strokeDashoffset = (1 - Math.max(0, Math.min(1, p * 1.25 - i * 0.12))).toFixed(3); });
    });
    addEventListener("scroll", update, { passive: true });
    update();
  }

  /* 21. A little record rolls across the page as you scroll to your crate */
  function rollingRecord() {
    const section = $(".crate-sec"), head = section && $(".head-split", section);
    if (!head) return;
    const lane = make("div", "rm-lane", head.parentElement);
    head.after(lane);
    const disc = make("span", "rm-roller", lane);
    const roll = () => {
      const r = lane.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.9)));
      const x = p * Math.max(0, lane.offsetWidth - disc.offsetWidth);
      disc.style.translate = x.toFixed(1) + "px 0";
      disc.style.rotate = ((x / (Math.PI * disc.offsetWidth)) * 360).toFixed(1) + "deg";
    };
    addEventListener("scroll", roll, { passive: true });
    roll();
  }

  /* 22. The handwritten notes are written in, left to right */
  function handwriting() {
    $$(".shelf-sec .script, .finder .script, .crate-sec .script, .site-footer .script").forEach((el) => {
      el.removeAttribute("data-reveal");
      const pen = el.animate([{ clipPath: "inset(-30% 100% -30% -2%)" }, { clipPath: "inset(-30% -4% -30% -2%)" }],
        { duration: 2200, delay: 300, easing: "cubic-bezier(.45, .05, .4, 1)", fill: "both" });
      pen.pause();
      whenSeen(el, () => { pen.play(); pen.onfinish = () => pen.cancel(); }, 0.6);
    });
  }

  /* 23. Records peek up from behind your crate and bob */
  function crateRecords() {
    const wrap = $(".crate-wrap"), box = $(".crate-box");
    if (!wrap || !box) return;
    wrap.classList.add("rm-crate");
    const peek = make("div", "rm-peek", wrap);
    for (let i = 0; i < 4; i++) make("i", "", peek);
    whenSeen(wrap, () => peek.classList.add("is-up"), 0.4);
  }

  // 0 → 1 as an element travels up from the bottom of the screen
  function progress(el, span = 0.75) { return Math.max(0, Math.min(1, (innerHeight - el.getBoundingClientRect().top) / (innerHeight * span))); }
  function onScroll(fn) { addEventListener("scroll", () => requestAnimationFrame(fn), { passive: true }); fn(); }

  /* 24. The golden years section opens out from a rounded card to full width as you reach it */
  function finderGrow() {
    const section = $(".finder");
    if (!section) return;
    onScroll(() => {
      const left = 1 - progress(section, 0.8);
      section.style.clipPath = left > 0.002 ? `inset(0 ${(left * 9).toFixed(2)}% round ${(left * 90).toFixed(0)}px)` : "";
    });
  }

  /* 25. The station drawer opens in a widening circle, then its filters drop in */
  function drawerOpen() {
    const drawer = $("#drawer");
    whenSeen(drawer, () => {
      drawer.animate([{ clipPath: "circle(0% at 30% 0%)" }, { clipPath: "circle(160% at 30% 0%)" }], { duration: 1600, easing: "cubic-bezier(.6, 0, .25, 1)" });
      $$(".chip, .search", drawer).forEach((el, i) => el.animate(
        [{ translate: "0 -24px", opacity: 0 }, { translate: "0 0", opacity: 1 }],
        { duration: 900, delay: 700 + i * 110, easing: SOFT, fill: "backwards" }));
    }, 0.12);
  }

  /* 26. The record sleeves ride a wave as you scroll, then settle level */
  function albumWave() {
    const shelfEl = $(".shelf"), arts = $$(".album .meta");
    if (!shelfEl || small) return;
    onScroll(() => {
      const left = 1 - progress(shelfEl, 0.85);
      $$(".album", shelfEl).forEach((a, i) => { a.style.translate = `0 ${(Math.sin(i * 1.4 + left * 5) * left * 60).toFixed(1)}px`; });
      arts.forEach((m, i) => { m.style.opacity = Math.max(0, 1 - left * (1.2 + i * 0.15)).toFixed(2); });
    });
  }

  /* 27. "Born in" winds up to the year like a clock, and the button catches the light */
  function birthSpin() {
    const input = $("#birth"), button = $("#tl-tune");
    if (button) button.classList.add("rm-shimmer");
    if (!input) return;
    whenSeen(input, () => {
      const target = Number(input.value), start = performance.now();
      let written = String(target);
      const tick = (now) => {
        if (document.activeElement === input || (written !== String(target) && input.value !== written)) return;
        const p = Math.min(1, (now - start) / 1900);
        written = String(Math.round(1920 + (target - 1920) * (1 - Math.pow(1 - p, 3))));
        input.value = written;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 1);
  }

  /* 28. The footer lines rise into place one after another */
  function footerRise() {
    const footer = $(".site-footer");
    whenSeen(footer, () => $$(".gentle-note, .brand-name, .note, small", footer).forEach((el, i) => rise(el, i * 160, 34)), 0.3);
  }

  /* 30. Section titles jump in letter by letter, like equaliser bars (point at them to replay) */
  function bouncingTitles() {
    $$(".shelf-sec h2, .crate-sec h2").forEach((h) => {
      h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
      h.classList.remove("split");
      const letters = [];
      const walk = (node) => [...node.childNodes].forEach((child) => {
        if (child.nodeType === 1) { walk(child); return; }
        const parts = child.textContent.split(/(\s+)/).map((word) => {
          if (!word.trim()) return document.createTextNode(word);
          const w = document.createElement("span");
          w.className = "rm-word"; w.setAttribute("aria-hidden", "true");
          [...word].forEach((ch) => {
            const s = document.createElement("span");
            s.className = "rm-letter"; s.textContent = ch;
            w.appendChild(s); letters.push(s);
          });
          return w;
        });
        child.replaceWith(...parts);
      });
      walk(h);
      const jump = (first) => letters.forEach((l, i) => l.animate(
        first
          ? [{ translate: "0 60px", scale: "1 2.2", opacity: 0 }, { translate: "0 -14px", scale: "1 .85", opacity: 1, offset: 0.6 }, { translate: "0 0", scale: "1 1", opacity: 1 }]
          : [{ translate: "0 0", scale: "1 1" }, { translate: "0 -16px", scale: "1 1.2", offset: 0.4 }, { translate: "0 0", scale: "1 1" }],
        { duration: first ? 900 : 600, delay: i * 40, easing: "ease-out", fill: "backwards" }));
      whenSeen(h, () => jump(true), 0.8);
      h.addEventListener("pointerenter", () => jump(false));
    });
  }

  /* 31. The stars join up into a giant music note */
  function constellation() {
    const section = $(".finder");
    if (!section || small) return;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "rm-stars-note"); svg.setAttribute("viewBox", "0 0 200 190"); svg.setAttribute("aria-hidden", "true");
    const POINTS = [[34, 150], [58, 138], [74, 152], [60, 170], [36, 170], [74, 152], [74, 42], [168, 18], [168, 126], [150, 116], [128, 126], [130, 146], [154, 148], [168, 126], [168, 48], [74, 72]];
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M" + POINTS.map((p) => p.join(" ")).join(" L"));
    path.setAttribute("pathLength", "1");
    svg.appendChild(path);
    const dots = POINTS.filter((p, i) => POINTS.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i).map((p, i) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); c.setAttribute("r", i % 3 ? 2.6 : 4);
      c.style.animationDelay = -i * 0.37 + "s";
      svg.appendChild(c);
      return c;
    });
    section.appendChild(svg);
    whenSeen(svg, () => {
      svg.classList.add("is-on");
      dots.forEach((d, i) => d.animate([{ opacity: 0, r: "0px" }, { opacity: 1, r: "8px", offset: 0.5 }, { opacity: 1 }], { duration: 700, delay: 200 + i * 190, fill: "backwards" }));
    }, 0.6);
  }

  /* 32. Save a station and a little record flies off towards your crate */
  function flyToCrate() {
    document.addEventListener("click", (e) => {
      const button = e.target.closest && e.target.closest("[data-fav], #fav-now");
      if (!button || button.getAttribute("aria-pressed") === "true") return;
      if (button.id === "fav-now" && !$(".station.is-playing") && /Pick a station/.test($("#now-name").textContent)) return;
      const r = button.getBoundingClientRect();
      const disc = make("span", "rm-flying", document.body);
      disc.style.left = r.left + r.width / 2 - 28 + "px"; disc.style.top = r.top + r.height / 2 - 28 + "px";
      const dx = innerWidth / 2 - r.left, dy = innerHeight - r.top + 80;
      disc.animate([
        { translate: "0 0", scale: "0.3", rotate: "0deg" },
        { translate: `${dx * 0.35}px -170px`, scale: "1.5", rotate: "400deg", offset: 0.4 },
        { translate: `${dx}px ${dy}px`, scale: "0.6", rotate: "1080deg" }
      ], { duration: 1500, easing: "cubic-bezier(.45, 0, .55, 1)" }).onfinish = () => disc.remove();
    }, true); // runs before the radio saves it
  }

  /* 33. Choose a decade on the shelf: the sleeve spins round and sends out a shockwave */
  function albumSpin() {
    $$(".album").forEach((album) => album.addEventListener("click", () => {
      const art = $(".art", album);
      art.animate([{ rotate: "y 0deg", scale: "1" }, { rotate: "y 180deg", scale: "1.18" }, { rotate: "y 360deg", scale: "1" }],
        { duration: 1000, easing: "cubic-bezier(.45, 0, .2, 1)" });
      const wave = make("span", "rm-burst", art);
      wave.animate([{ scale: "0.9", opacity: 1 }, { scale: "1.9", opacity: 0 }], { duration: 900, delay: 300, easing: SOFT, fill: "both" }).onfinish = () => wave.remove();
    }));
  }

  /* 34. Banner: slow silk clouds of light drift in the colour of the decade */
  function aurora() {
    const room = $(".room");
    if (!room) return;
    const sky = make("div", "rm-aurora", room);
    for (let i = 0; i < 3; i++) make("i", "", sky);
  }

  /* 35. Banner: fine radio waves broadcast from both sides of the record */
  function broadcast() {
    const table = $("#turntable");
    if (!table) return;
    for (let i = 0; i < 3; i++) make("span", "rm-wave", table).style.animationDelay = i * 1.4 + "s";
  }

  /* 36. Banner: the record tips towards your mouse and catches the light */
  function tiltRecord() {
    const room = $(".room"), table = $("#turntable");
    if (!room || !table) return;
    const glare = make("span", "rm-glare", table);
    if (small || !matchMedia("(pointer: fine)").matches) return;
    room.addEventListener("pointermove", (e) => {
      if (table.classList.contains("rm-held")) return;
      const r = table.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width));
      const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
      table.style.transform = `perspective(900px) rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 16).toFixed(2)}deg)`;
      glare.style.setProperty("--gx", (50 + x * 45).toFixed(1) + "%");
      glare.style.setProperty("--gy", (50 + y * 45).toFixed(1) + "%");
    });
    room.addEventListener("pointerleave", () => { table.style.transform = ""; });
  }

  /* 37. Banner: a glowing gold light glides from one decade button to the next */
  function slidingPick() {
    const box = $("#presets"), buttons = $$(".preset", box || document);
    if (!box || !buttons.length) return;
    box.classList.add("rm-slides");
    const pick = make("span", "rm-pick", box);
    const move = () => {
      const on = buttons.find((b) => b.getAttribute("aria-pressed") === "true");
      pick.style.opacity = on ? 1 : 0;
      if (!on) return;
      pick.style.cssText = `opacity:1;left:${on.offsetLeft}px;top:${on.offsetTop}px;width:${on.offsetWidth}px;height:${on.offsetHeight}px`;
    };
    buttons.forEach((b) => new MutationObserver(move).observe(b, { attributes: true, attributeFilter: ["aria-pressed"] }));
    new ResizeObserver(move).observe(box);
    move();
  }

  /* 38. Banner: your mouse is a lantern that brings the old room back into view */
  function torch() {
    const room = $(".room");
    if (!room) return;
    const light = document.createElement("div");
    light.className = "rm-torch"; light.setAttribute("aria-hidden", "true");
    room.prepend(light);
    const at = { x: 0.25, y: 0.4 }, aim = { x: 0.25, y: 0.4 };
    let mouse = false;
    room.addEventListener("pointermove", (e) => {
      const r = room.getBoundingClientRect();
      mouse = e.pointerType !== "touch";
      aim.x = (e.clientX - r.left) / r.width; aim.y = (e.clientY - r.top) / r.height;
    });
    room.addEventListener("pointerleave", () => { mouse = false; });
    const move = (t) => {
      requestAnimationFrame(move);
      if (scrollY > room.offsetHeight) return;
      if (!mouse) { aim.x = 0.5 + Math.sin(t / 3400) * 0.38; aim.y = 0.45 + Math.sin(t / 2300) * 0.2; } // wanders by itself
      at.x += (aim.x - at.x) * 0.07; at.y += (aim.y - at.y) * 0.07;
      light.style.setProperty("--lx", (at.x * 100).toFixed(2) + "%");
      light.style.setProperty("--ly", (at.y * 100).toFixed(2) + "%");
    };
    requestAnimationFrame(move);
  }

  /* 39. Banner: its bottom edge flows into the page like a wave of sound */
  function waveEdge() {
    const room = $(".room");
    if (!room) return;
    const edge = make("div", "rm-edge", room);
    for (let i = 0; i < 3; i++) make("i", "", edge);
  }

  /* 40. Press play and the record bursts into gold light */
  function playBurst() {
    const table = $("#turntable");
    if (!table) return;
    let was = false;
    new MutationObserver(() => {
      const on = table.classList.contains("playing");
      if (on && !was) {
        const flash = make("span", "rm-flash", table);
        flash.animate([{ scale: "0.5", opacity: 1 }, { scale: "2.1", opacity: 0 }], { duration: 1400, easing: SOFT }).onfinish = () => flash.remove();
        for (let i = 0; i < 28; i++) {
          const ray = make("span", "rm-ray", table);
          const angle = (i / 28) * 360, far = 190 + (i % 3) * 55;
          ray.animate([
            { transform: `rotate(${angle}deg) translateY(-90px) scaleY(.3)`, opacity: 1 },
            { transform: `rotate(${angle + 14}deg) translateY(-${far}px) scaleY(1)`, opacity: 0 }
          ], { duration: 1100 + (i % 4) * 130, easing: SOFT, fill: "both" }).onfinish = () => ray.remove();
        }
      }
      was = on;
    }).observe(table, { attributes: true, attributeFilter: ["class"] });
  }

  /* 41. While music plays, the ring and play button thump to the beat */
  function dance() {
    const table = $("#turntable"), ring = $("#visualiser"), play = $("#play"), room = $(".room");
    if (!table || !ring || !play) return;
    const bins = new Uint8Array(128);
    let level = 0;
    const beat = (t) => {
      requestAnimationFrame(beat);
      let target = 0;
      if (table.classList.contains("playing")) {
        // use the real sound when the station allows it, otherwise a steady heartbeat
        if (typeof webAudioLive !== "undefined" && webAudioLive && analyser) {
          analyser.getByteFrequencyData(bins);
          let sum = 0; for (let i = 1; i < 9; i++) sum += bins[i];
          target = Math.pow(sum / 8 / 255, 3);
        } else target = Math.pow(Math.max(0, Math.sin(t / 1000 * Math.PI * 1.8)), 8) * 0.7;
      }
      level += (target - level) * (target > level ? 0.45 : 0.12);
      ring.style.scale = (1 + level * 0.13).toFixed(3);
      play.style.boxShadow = level > 0.02 ? `0 0 ${(20 + level * 60).toFixed(0)}px ${(level * 16).toFixed(0)}px rgba(255, 205, 120, .55)` : "";
      room.style.setProperty("--beat", level.toFixed(3));
    };
    requestAnimationFrame(beat);
  }

  /* 42. Scrolling down, the banner sinks back into the distance */
  function drawBack() {
    const room = $(".room"), inner = room && $(":scope > .container", room);
    if (!inner) return;
    onScroll(() => {
      const p = Math.max(0, Math.min(1, scrollY / room.offsetHeight));
      inner.style.transform = p > 0.002 ? `translateY(${(p * 130).toFixed(1)}px) scale(${(1 - p * 0.16).toFixed(3)})` : "";
      inner.style.opacity = p > 0.002 ? (1 - p * 0.75).toFixed(2) : "";
    });
  }

  /* 43. Slide along the timeline to explore any year */
  function yearExplorer() {
    const line = $(".tl");
    if (!line) return;
    const beam = make("span", "rm-beamline", line), tag = make("b", "", beam);
    const show = (e) => {
      const r = line.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      beam.style.left = f * 100 + "%";
      tag.textContent = Math.round(1920 + f * 80);
      beam.classList.add("is-on");
    };
    line.addEventListener("pointermove", show);
    line.addEventListener("pointerdown", show);
    line.addEventListener("pointerleave", () => beam.classList.remove("is-on"));
  }

  /* 44. While a station is tuning in, two gold comets race round the record */
  function tuningRing() {
    const table = $("#turntable");
    if (table) make("span", "rm-tuner-ring", table);
  }

  /* 45. New station: the old record spins away, a new one drops in and light sweeps the room */
  function changeover() {
    const name = $("#now-name"), table = $("#turntable"), room = $(".room");
    if (!name || !table || !room) return;
    let last = name.textContent;
    new MutationObserver(() => {
      const now = name.textContent;
      if (now === last) return;
      last = now;
      if (!table.classList.contains("tuning")) return;
      const record = $(".vinyl", table);
      if (record) record.animate([
        { translate: "0 0", scale: "1", opacity: 1 },
        { translate: "-70% 0", scale: ".7", opacity: 0, offset: 0.3 },
        { translate: "0 -60%", scale: "1.25", opacity: 0, offset: 0.31 },
        { translate: "0 0", scale: "1", opacity: 1 }
      ], { duration: 800, easing: "cubic-bezier(.3, .7, .3, 1)" });
      const sweep = make("span", "rm-sweep", room);
      sweep.animate([{ transform: "translateX(-120%) skewX(-18deg)" }, { transform: "translateX(420%) skewX(-18deg)" }],
        { duration: 900, easing: "cubic-bezier(.4, 0, .3, 1)" }).onfinish = () => sweep.remove();
    }).observe(name, { childList: true });
  }

  /* 46. Stop: rings of light fold back into the record and the room dims for a moment */
  function stopHush() {
    const table = $("#turntable"), room = $(".room");
    if (!table || !room) return;
    let was = false;
    new MutationObserver(() => {
      const on = table.classList.contains("playing");
      if (was && !on) {
        for (let i = 0; i < 3; i++) {
          const ring = make("span", "rm-fold", table);
          ring.animate([{ scale: String(1.8 + i * 0.25), opacity: 0 }, { opacity: 1, offset: 0.4 }, { scale: "0.55", opacity: 0 }],
            { duration: 700, delay: i * 110, easing: "cubic-bezier(.5, 0, .8, .5)", fill: "both" }).onfinish = () => ring.remove();
        }
        const dim = make("span", "rm-dim", room);
        dim.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 1300 }).onfinish = () => dim.remove();
      }
      was = on;
    }).observe(table, { attributes: true, attributeFilter: ["class"] });
  }

  /* 47. Little sound bars rise on both sides of the buttons while music plays */
  function playEqualiser() {
    const play = $("#play");
    const row = play && play.parentElement;
    if (!row) return;
    row.classList.add("rm-eqrow");
    ["left", "right"].forEach((side) => {
      const eq = make("span", "rm-eq rm-eq-" + side, row);
      for (let i = 0; i < 6; i++) make("i", "", eq).style.animationDelay = -((i * 0.37) % 1) + "s";
    });
  }

  /* 10. Faint record grooves in the background turn as you scroll */
  function turningGrooves() {
    const discs = [[".shelf-sec", "rm-groove-right"], [".finder", "rm-groove-left rm-groove-light"]]
      .map(([sel, cls]) => {
        const section = $(sel);
        if (!section) return null;
        section.classList.add("rm-grooved");
        return make("span", "rm-groove " + cls, section);
      }).filter(Boolean);
    let waiting = false;
    const turn = () => {
      waiting = false;
      discs.forEach((d, i) => { d.style.rotate = (scrollY * (i % 2 ? -0.09 : 0.09)).toFixed(1) + "deg"; });
    };
    addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(turn); } }, { passive: true });
    turn();
  }
})();
