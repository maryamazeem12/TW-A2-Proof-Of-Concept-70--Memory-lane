/* =========================================================
   Memory Lane — HOMEPAGE "Ready to turn the dial?" band + footer (GSAP)

   Runs after js/premium-motion.js and only if it is active (so not with
   reduced motion, "Gentle fades" off, or missing libraries). Animation
   only: no text, colour, font or layout changes.

     vinyl      slow constant spin, speeds up with scroll, drag to scratch   (drag: desktop only)
     tonearm    needle arm swings in and drops on the record                  desktop / tablet
     headline   "Ready to" slides up (premium-motion.js); "turn the dial?"
                tunes in from static, then a gold glow passes once
     stars      the sparkle twinkles at random, a few more fade in and out
     footer     "A gentle note" fades in; "Memory Lane" writes itself
   The small label above the headline already types itself in (js/motion.js).
   Button glow + equalizer, the scalloped wave, the shine and the floating
   cursor ring are in css/premium-cta.css.
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const safe = (name, fn) => { try { fn(); } catch (err) { console.warn("[premium-cta] " + name + " skipped:", err); } };
  const rand = gsap => gsap.utils.random;

  function start() {
    if (!document.body.classList.contains("home") || !root.classList.contains("pm-on")) return;
    if (!window.gsap || !window.ScrollTrigger) return;
    const small = matchMedia("(max-width: 800px)").matches;
    const desktop = matchMedia("(hover: hover) and (pointer: fine)").matches && !small;
    const band = $(".cta-band");

    if (band) {
      safe("vinyl", () => vinyl(band, desktop));
      if (!small) safe("tonearm", () => tonearm(band));
      safe("headline", () => headline(band));
      safe("stars", () => stars(band, small));
    }
    safe("footer", footer);
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------- Vinyl: spin, scroll boost, scratch ---------- */
  function vinyl(band, desktop) {
    const rec = $(".cta-vinyl", band); if (!rec) return;
    root.classList.add("pm-cta-spin"); // switches the CSS-only spin off
    const BASE = 22; // degrees per second: a slow, steady turn
    let rot = 0, extra = 0, dragging = false, visible = true;
    // The stylesheet centres the record with the CSS "translate" property; GSAP writes "transform",
    // so hand that centring to GSAP too (on tablet/phone the stylesheet uses no translate)
    const cssCentred = () => !matchMedia("(max-width: 900px)").matches;
    rec.style.translate = "none";
    const centre0 = () => gsap.set(rec, { yPercent: cssCentred() ? -50 : 0 });
    gsap.set(rec, { rotation: 0, transformOrigin: "50% 50%" }); centre0();
    addEventListener("resize", centre0);
    if (window.IntersectionObserver) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: "200px" }).observe(band);

    // Scrolling spins it faster, and it eases back down on its own
    ScrollTrigger.create({
      onUpdate(self) {
        const target = Math.min(Math.abs(self.getVelocity()) / 6, 420);
        if (target > extra) extra += (target - extra) * 0.2;
      }
    });

    gsap.ticker.add((_, ms) => {
      const s = Math.min(ms / 1000, 0.1);
      if (!dragging) { rot += (BASE + extra) * s; extra *= Math.exp(-s * 1.5); }
      if (visible) gsap.set(rec, { rotation: rot });
    });

    if (!desktop) return;
    // Grab and drag the record to scratch it; let go and it keeps turning
    const centre = () => { const r = rec.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, R: rec.offsetWidth / 2 }; };
    const onDisc = (e) => { const c = centre(); return Math.hypot(e.clientX - c.x, e.clientY - c.y) <= c.R; };
    let last = 0, vel = 0, lastT = 0;
    const end = () => {
      if (!dragging) return;
      dragging = false; root.classList.remove("pm-cta-drag");
      extra = gsap.utils.clamp(-900, 900, vel - BASE); // carry the flick, then settle back to the slow turn
      band.style.cursor = "";
    };
    addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.pointerType === "touch" || !band.contains(e.target)) return;
      if (e.target.closest("a, button, input, textarea, select, label") || !onDisc(e)) return;
      const c = centre(); last = Math.atan2(e.clientY - c.y, e.clientX - c.x); vel = 0; lastT = performance.now();
      dragging = true; root.classList.add("pm-cta-drag"); band.style.cursor = "grabbing";
      e.preventDefault();
    }, { capture: true });
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      if (dragging) {
        const c = centre(), a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
        let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        const deg = d * 180 / Math.PI, now = performance.now(), dt = Math.max(now - lastT, 8);
        rot += deg; vel += ((deg / dt * 1000) - vel) * 0.5; last = a; lastT = now;
      } else if (band.contains(e.target) && !e.target.closest("a, button")) {
        band.style.cursor = onDisc(e) ? "grab" : "";
      }
    }, { capture: true, passive: true });
    addEventListener("pointerup", end, { capture: true });
    addEventListener("pointercancel", end, { capture: true });
    addEventListener("blur", end);
  }

  /* ---------- Tonearm: swings in and drops onto the record ---------- */
  function tonearm(band) {
    const rec = $(".cta-vinyl", band); if (!rec) return;
    if (getComputedStyle(band).position === "static") band.style.position = "relative";
    const NS = "http://www.w3.org/2000/svg";
    let arm = null, landed = false, phi = 0, drift = null;

    const build = () => {
      const b = band.getBoundingClientRect(), r = rec.getBoundingClientRect(), R = rec.offsetWidth / 2;
      const C = { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
      const P = { x: C.x + R * 0.36, y: C.y - R * 0.92 };          // pivot, just above and right of the record
      const T = { x: C.x - R * 0.42, y: C.y - R * 0.46 };          // where the needle rests on the grooves
      const L = Math.hypot(T.x - P.x, T.y - P.y), beta = Math.atan2(T.y - P.y, T.x - P.x) * 180 / Math.PI;
      phi = beta - 180;
      if (!arm) {
        arm = document.createElementNS(NS, "svg");
        arm.setAttribute("class", "pm-tonearm"); arm.setAttribute("aria-hidden", "true");
        band.appendChild(arm);
      }
      const W = L + 90, H = 90, px = L + 44, py = H / 2;
      arm.setAttribute("width", W); arm.setAttribute("height", H); arm.setAttribute("viewBox", `0 0 ${W} ${H}`);
      arm.innerHTML = `
        <circle cx="${px}" cy="${py}" r="21" fill="#2A1810" stroke="#E3B86B" stroke-width="2.5"/>
        <circle cx="${px}" cy="${py}" r="8" fill="#7B1E24" stroke="#E3B86B" stroke-width="1.5"/>
        <line x1="${px}" y1="${py}" x2="${px + 34}" y2="${py}" stroke="#C9A877" stroke-width="7" stroke-linecap="round"/>
        <circle cx="${px + 38}" cy="${py}" r="9" fill="#B8893E" stroke="#2A1810" stroke-width="2"/>
        <line x1="${px}" y1="${py}" x2="${px - L + 26}" y2="${py}" stroke="#E3B86B" stroke-width="5" stroke-linecap="round"/>
        <line x1="${px}" y1="${py - 1.5}" x2="${px - L + 26}" y2="${py - 1.5}" stroke="rgba(255,244,214,.55)" stroke-width="1.4" stroke-linecap="round"/>
        <g transform="translate(${px - L + 26} ${py}) rotate(14)">
          <rect x="-24" y="-7" width="26" height="14" rx="3" fill="#2A1810" stroke="#E3B86B" stroke-width="2"/>
          <line x1="-22" y1="7" x2="-26" y2="15" stroke="#F5ECD9" stroke-width="2" stroke-linecap="round"/>
        </g>`;
      gsap.set(arm, { left: P.x - px, top: P.y - py, transformOrigin: `${px}px ${py}px`, rotation: landed ? phi : phi + 34, opacity: landed ? 1 : 0 });
    };
    build();

    ScrollTrigger.create({
      trigger: band, start: "top 62%", once: true,
      onEnter() {
        landed = true;
        gsap.timeline()
          .to(arm, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0)
          .to(arm, { rotation: phi, duration: 2.1, ease: "power3.inOut" }, 0.15)
          .to(arm, { rotation: phi - 0.9, duration: 0.35, ease: "sine.out" })      // a small settle as the needle touches down
          .to(arm, { rotation: phi, duration: 0.5, ease: "sine.inOut" })
          .add(() => { drift = gsap.to(arm, { rotation: phi + 0.35, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 }); }); // the needle rides the groove
      }
    });
    let t;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (drift) drift.kill(); build(); if (landed) drift = gsap.to(arm, { rotation: phi + 0.35, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 }); }, 250); });
  }

  /* ---------- Headline: "turn the dial?" tunes in from static ---------- */
  function headline(band) {
    const h2 = $("h2.split", band), em = h2 && $("em", h2); if (!em) return;
    const spans = $$(".w > span", em); if (!spans.length) return;
    h2.setAttribute("aria-label", h2.textContent.replace(/\s+/g, " ").trim());
    const pool = "abcdefghkmnoprstuvwxz#*+=";
    const chars = [];
    spans.forEach((sp) => {
      const txt = sp.textContent; sp.textContent = "";
      [...txt].forEach((ch) => {
        const c = document.createElement("span");
        c.textContent = ch; c.style.display = "inline-block"; sp.appendChild(c);
        chars.push({ el: c, ch });
      });
    });
    // Fixed slots, so the line doesn't jump about while letters change
    chars.forEach((o) => { o.w = o.el.getBoundingClientRect().width; });
    chars.forEach((o) => { o.el.style.width = o.w + "px"; o.el.style.textAlign = "center"; });
    gsap.set(em, { opacity: 0 });

    const tl = gsap.timeline({
      paused: true,
      onComplete() {
        chars.forEach((o) => { o.el.style.width = ""; o.el.style.textAlign = ""; });
        spans.forEach((sp) => { sp.textContent = sp.textContent; }); // back to plain text, exactly as before
      }
    });
    // a quick flicker, like a dial between stations
    tl.to(em, { keyframes: [{ opacity: 0.85, duration: 0.07 }, { opacity: 0.15, duration: 0.07 }, { opacity: 1, duration: 0.09 }, { opacity: 0.4, duration: 0.07 }, { opacity: 1, duration: 0.12 }], ease: "none" }, 0);
    // then each letter locks onto the real one, left to right
    chars.forEach((o, i) => {
      if (/\s/.test(o.ch)) return;
      const st = { p: 0 }, lock = 0.5 + Math.random() * 0.45;
      o.el.textContent = pool[(Math.random() * pool.length) | 0];
      tl.to(st, {
        p: 1, duration: 0.55 + Math.random() * 0.25, ease: "none",
        onUpdate() { o.el.textContent = st.p >= lock ? o.ch : pool[(Math.random() * pool.length) | 0]; },
        onComplete() { o.el.textContent = o.ch; }
      }, 0.1 + i * 0.05);
    });
    const lockedAt = 0.1 + chars.length * 0.05 + 0.9;
    // one soft gold glow travels across the letters
    tl.to(chars.map((o) => o.el), {
      color: "#FFF1C9", textShadow: "0 0 20px rgba(227, 184, 107, .9)",
      duration: 0.5, stagger: 0.06, yoyo: true, repeat: 1, ease: "sine.inOut", clearProps: "color,textShadow"
    }, lockedAt);

    ScrollTrigger.create({ trigger: h2, start: "top 80%", once: true, onEnter: () => tl.play() });
  }

  /* ---------- Gold stars: the sparkle twinkles at random; a few more come and go ---------- */
  function stars(band, small) {
    const main = $(".sparkle", band);
    if (main) {
      root.classList.add("pm-cta-spark");
      gsap.set(main, { scale: 0.7, opacity: 0.55 });
      gsap.to(main, { scale: () => gsap.utils.random(0.6, 1.25), rotation: "+=45", opacity: () => gsap.utils.random(0.45, 1), duration: () => gsap.utils.random(1.8, 3.2), ease: "sine.inOut", yoyo: true, repeat: -1, repeatRefresh: true });
    }
    const count = small ? 2 : 5;
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "sparkle light sm pm-star"; s.setAttribute("aria-hidden", "true");
      s.style.animation = "none";
      band.appendChild(s);
      const place = () => gsap.set(s, { left: gsap.utils.random(40, 94) + "%", top: gsap.utils.random(8, 88) + "%", scale: 0.4, rotation: gsap.utils.random(0, 45) });
      place();
      const loop = gsap.timeline({ repeat: -1, delay: i * 1.3 + gsap.utils.random(0, 2), repeatDelay: gsap.utils.random(0.5, 2.5), onRepeat: place });
      loop.to(s, { opacity: gsap.utils.random(0.6, 1), scale: gsap.utils.random(0.8, 1.2), rotation: "+=40", duration: 1.6, ease: "sine.out" })
        .to(s, { opacity: 0, scale: 0.3, rotation: "+=40", duration: 1.8, ease: "sine.in" });
    }
  }

  /* ---------- Footer: soft fade-in, and "Memory Lane" writes itself ---------- */
  function footer() {
    const note = $(".site-footer .gentle-note");
    if (note) {
      note.removeAttribute("data-reveal");
      const parts = $$("p", note);
      gsap.set(note, { clearProps: "all" });
      gsap.from(parts, { opacity: 0, y: 10, filter: "blur(4px)", duration: 1.8, stagger: 0.35, ease: "power2.out", clearProps: "filter,transform", scrollTrigger: { trigger: note, start: "top 96%", once: true } });
    }

    const name = $(".site-footer .brand-name"), host = name && name.parentElement;
    if (!name || !host) return;
    name.style.opacity = "0"; // revealed by the writing below (restored on any problem)
    const restore = () => { name.style.opacity = ""; };
    ScrollTrigger.create({
      trigger: host, start: "top 96%", once: true,
      onEnter() {
        try {
          (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => write(name, host, restore), restore);
        } catch (e) { restore(); }
      }
    });
  }

  function write(name, host, restore) {
    try {
      const NS = "http://www.w3.org/2000/svg";
      const cs = getComputedStyle(name), fs = parseFloat(cs.fontSize), text = name.textContent;
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(text), A = m.fontBoundingBoxAscent || fs * 0.9, D = m.fontBoundingBoxDescent || fs * 0.4;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      const hr = host.getBoundingClientRect(), nr = name.getBoundingClientRect();
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "pm-write"); svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("width", nr.width + 16); svg.setAttribute("height", A + D + 16);
      svg.style.left = nr.left - hr.left + "px"; svg.style.top = nr.top - hr.top + "px";
      const dash = Math.round(fs * 5), letters = [];
      [...text].forEach((ch, i) => {
        if (/\s/.test(ch)) return;
        const t = document.createElementNS(NS, "text");
        t.textContent = ch;
        t.setAttribute("x", ctx.measureText(text.slice(0, i)).width); t.setAttribute("y", A);
        Object.assign(t.style, { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontStyle: cs.fontStyle, fontWeight: cs.fontWeight, letterSpacing: cs.letterSpacing });
        t.setAttribute("fill", cs.color); t.setAttribute("fill-opacity", "0");
        t.setAttribute("stroke", cs.color); t.setAttribute("stroke-width", "1.1"); t.setAttribute("stroke-linejoin", "round"); t.setAttribute("stroke-linecap", "round");
        t.setAttribute("stroke-dasharray", dash); t.setAttribute("stroke-dashoffset", dash);
        svg.appendChild(t); letters.push(t);
      });
      host.appendChild(svg);
      const tl = gsap.timeline({ onComplete() { restore(); svg.remove(); } });
      tl.to(letters, { strokeDashoffset: 0, duration: 0.85, stagger: 0.2, ease: "power1.inOut" }, 0)
        .to(letters, { fillOpacity: 1, duration: 0.8, ease: "power1.in" }, letters.length * 0.2 + 0.3);
    } catch (err) { console.warn("[premium-cta] footer writing skipped:", err); restore(); }
  }

  document.addEventListener("DOMContentLoaded", start);
})();
