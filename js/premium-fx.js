/* =========================================================
   Memory Lane — HOMEPAGE extra effects (GSAP + ScrollTrigger + Three.js)

   Runs after js/premium-motion.js, and only if that script is active
   (so not with reduced motion, "Gentle fades" off, or missing libraries).
   Adds animation only: no new sections, text or images.
   Each effect is wrapped so one failing never takes the others down.

     marquee    strip speeds up / reverses with scroll speed     all
     outline    giant "1960s" fills with gold as you scroll       desktop (hidden on phones by the stylesheet)
     background page tint shifts between sections                 all
     skew       headings + film strip lean with scroll speed      desktop
     trail      small photos follow the cursor across the hero    desktop
     carousel   decade sleeves curve into a 3D arc that turns     desktop
     webgl      diary photo: noise dissolve, ripple, RGB split    desktop + WebGL
                TV screen: water ripple on hover                  desktop + WebGL
     pin        diary photo grows to full screen while pinned     desktop
   ========================================================= */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const safe = (name, fn) => { try { fn(); } catch (err) { console.warn("[premium-fx] " + name + " skipped:", err); } };

  const pointer = { x: innerWidth / 2, y: innerHeight / 2, target: document.body, moved: false, speed: 0 };
  let diary = null; // the WebGL diary photo, if it started (the pinned grow raises its resolution)

  function start() {
    if (!document.body.classList.contains("home") || !root.classList.contains("pm-on")) return;
    if (!window.gsap || !window.ScrollTrigger) return;
    const small = matchMedia("(max-width: 800px)").matches;
    const desktop = matchMedia("(hover: hover) and (pointer: fine)").matches && !small;

    safe("marquee", marquee);
    safe("outline", outline);
    safe("background", background);
    if (desktop) {
      addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        pointer.speed = Math.max(pointer.speed, Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 55));
        pointer.x = e.clientX; pointer.y = e.clientY; pointer.target = e.target; pointer.moved = true;
      }, { capture: true, passive: true });
      safe("skew", skew);
      safe("trail", trail);
      safe("carousel", carousel);
      if (window.__pmGL && window.THREE) safe("webgl", webgl);
      safe("pin", pin);
    }
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------- Marquee: speed and direction follow the scroll ---------- */
  function marquee() {
    const track = $(".marquee .marquee-track"); if (!track) return;
    root.classList.add("pm-fx-marquee"); // switches the CSS-only loop off
    const loop = gsap.to(track, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      onUpdate(self) {
        const v = self.getVelocity();
        if (Math.abs(v) < 40) return;
        const dir = v < 0 ? -1 : 1, boost = 1 + Math.min(Math.abs(v) / 320, 7);
        gsap.killTweensOf(loop);
        gsap.timeline().to(loop, { timeScale: dir * boost, duration: 0.25, ease: "power2.out" })
          .to(loop, { timeScale: dir, duration: 1.4, ease: "power3.out" });
      }
    });
  }

  /* ---------- Giant outlined "1960s" fills with colour as the hero scrolls away ---------- */
  function outline() {
    const ghost = $(".hero .ghost-decade"); if (!ghost) return;
    ghost.style.setProperty("--fill", "0%");
    gsap.to(ghost, { "--fill": "100%", ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 20%", scrub: 0.6 } });
  }

  /* ---------- Smooth colour change of the page between sections ---------- */
  function background() {
    const section = $(".home-cream"); if (!section) return;
    const base = getComputedStyle(section).backgroundColor;
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: section, start: "top 70%", end: "bottom 60%", scrub: 1 } })
      .fromTo(section, { backgroundColor: base }, { backgroundColor: "#F2E0C6", duration: 1 })
      .to(section, { backgroundColor: "#EFD5C4", duration: 1 })
      .to(section, { backgroundColor: "#F1DEC4", duration: 1 });
  }

  /* ---------- Headings and the film strip lean with scroll speed, then settle ---------- */
  function skew() {
    const els = $$(".home-cream .split, .cta-band .split, .retro-title, .slices .slice"); if (!els.length) return;
    const proxy = { s: 0 }, clamp = gsap.utils.clamp(-3.2, 3.2);
    const apply = () => gsap.set(els, { skewY: proxy.s, scaleY: 1 + Math.abs(proxy.s) * 0.006 });
    ScrollTrigger.create({
      onUpdate(self) {
        const s = clamp(self.getVelocity() / -420);
        if (Math.abs(s) > Math.abs(proxy.s)) {
          proxy.s = s;
          gsap.to(proxy, { s: 0, duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: apply });
        }
      }
    });
  }

  /* ---------- Hero image trail: small photos appear along the cursor path ---------- */
  function trail() {
    const hero = $(".hero"); if (!hero) return;
    const srcs = ["mem-dance", "mem-picnic", "mem-wedding", "wedding-dance"].map((n) => `images/${n}.jpg`); // just a few, so it stays a light touch
    const box = document.createElement("div");
    box.className = "pm-trail"; box.setAttribute("aria-hidden", "true");
    const pool = srcs.map((s) => { const i = new Image(); i.src = s; i.alt = ""; i.decoding = "async"; box.appendChild(i); return i; });
    hero.insertBefore(box, hero.firstChild);

    let n = 0, lx = null, ly = null;
    gsap.ticker.add(() => {
      if (!pointer.moved) return;
      pointer.moved = false;
      const hr = hero.getBoundingClientRect();
      if (hr.bottom < 0 || hr.top > innerHeight) { lx = null; return; }
      const x = pointer.x - hr.left, y = pointer.y - hr.top;
      if (x < 0 || y < 70 || x > hr.width || y > hr.height) { lx = null; return; } // not up by the nav
      if (lx === null) { lx = x; ly = y; return; }
      if (Math.hypot(x - lx, y - ly) < 300) return; // a photo only every ~300px of travel
      const ang = Math.atan2(y - ly, x - lx);
      lx = x; ly = y;
      const el = pool[n++ % pool.length];
      gsap.killTweensOf(el);
      gsap.timeline()
        .set(el, { x: x - 42, y: y - 53, rotation: gsap.utils.random(-10, 10), scale: 0.6, opacity: 0 })
        .to(el, { opacity: 0.8, scale: 1, duration: 0.5, ease: "expo.out" }, 0)
        .to(el, { x: x - 42 + Math.cos(ang) * 24, y: y - 53 + Math.sin(ang) * 24, duration: 1.1, ease: "power2.out" }, 0)
        .to(el, { opacity: 0, scale: 0.9, duration: 0.6, ease: "power2.in" }, 0.45);
    });
  }

  /* ---------- Decade sleeves: a curved 3D arc that turns as you scroll ---------- */
  function carousel() {
    const wrap = $(".sleeves"); const items = $$(".sleeve", wrap || document);
    if (!wrap || items.length < 3) return;
    items.forEach((i) => i.removeAttribute("data-reveal")); // the CSS drop-in would fight these transforms
    wrap.classList.add("pm-arc");
    const mid = (items.length - 1) / 2;
    items.forEach((el, i) => {
      const o = i - mid;
      gsap.set(el, { rotationY: -o * 13, z: o * o * -26 + 70, transformOrigin: "50% 60%" });
    });
    gsap.set(wrap, { transformPerspective: 1300, transformOrigin: "50% 50%", rotationY: 16 });
    gsap.from(items, { opacity: 0, y: -70, duration: 1.1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: wrap, start: "top 88%", once: true } });
    gsap.fromTo(wrap, { rotationY: 16 }, { rotationY: -16, ease: "none", scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: 0.8 } });
  }

  /* ---------- WebGL: the diary photo and the TV screen ---------- */
  const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const FRAG = `
    varying vec2 vUv;
    uniform sampler2D uTex; uniform vec2 uRes; uniform float uTexAspect; uniform vec2 uObjPos;
    uniform float uZoom, uOffY, uTime, uReveal, uVel, uHover, uSplit; uniform vec2 uMouse;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fbm(vec2 p){ return noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15; }
    vec2 cover(vec2 uv){ float ca = uRes.x / uRes.y; vec2 s = ca > uTexAspect ? vec2(1.0, uTexAspect / ca) : vec2(ca / uTexAspect, 1.0); return (uv - uObjPos) * s + uObjPos; }
    void main(){
      vec2 p = vUv;
      vec2 asp = vec2(uRes.x / uRes.y, 1.0);
      vec2 d = (p - uMouse) * asp; float dist = length(d); vec2 dir = d / (dist + 0.0001);
      // water ripple that follows the cursor (strength comes from how fast it moves)
      float wave = sin(dist * 34.0 - uTime * 5.5) * exp(-dist * 4.2) * uVel;
      p += dir * wave * 0.03;
      // dissolve reveal: noise + a slow diagonal wave
      float n = fbm(p * 3.4 + vec2(uTime * 0.04, 0.0));
      float wv = sin(p.x * 6.0 + p.y * 4.0) * 0.07;
      float t = uReveal * 1.55 - 0.25;
      float a = uReveal >= 1.0 ? 1.0 : smoothstep(0.0, 0.16, t - (n * 0.55 + (1.0 - p.y) * 0.45 + wv));
      p += (1.0 - a) * vec2(sin(p.y * 9.0), cos(p.x * 9.0)) * 0.025;
      vec2 uv = (p - 0.5) / uZoom + 0.5; uv.y += uOffY; uv = cover(uv);
      // subtle RGB split: while hovering, and when the cursor is moving fast
      vec2 off = dir * (uSplit * uHover + 0.012 * uVel * exp(-dist * 3.0));
      vec3 col = vec3(texture2D(uTex, uv + off).r, texture2D(uTex, uv).g, texture2D(uTex, uv - off).b);
      gl_FragColor = vec4(col * a, a);
    }`;

  function glPlane(host, texture, opts = {}) {
    const THREE = window.THREE;
    const canvas = document.createElement("canvas");
    canvas.className = "pm-gl";
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 0);
    const u = {
      uTex: { value: texture }, uRes: { value: new THREE.Vector2(1, 1) }, uTexAspect: { value: 1 },
      uObjPos: { value: new THREE.Vector2(opts.objX ?? 0.5, opts.objY ?? 0.5) },
      uZoom: { value: 1 }, uOffY: { value: 0 }, uTime: { value: 0 }, uReveal: { value: opts.reveal ?? 1 },
      uVel: { value: 0 }, uHover: { value: 0 }, uSplit: { value: opts.split ?? 0.004 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }
    };
    // Adapted from: "ShaderMaterial - three.js docs" — https://threejs.org/docs/#api/en/materials/ShaderMaterial (full-screen shader on the hero video/images)
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
    const scene = new THREE.Scene(), cam = new THREE.Camera();
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    host.appendChild(canvas);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let mult = 1;
    const size = () => {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      const k = Math.min(dpr * mult, 2048 / Math.max(w, h));
      renderer.setSize(Math.round(w * k), Math.round(h * k), false);
      u.uRes.value.set(w, h);
    };
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(host);
    return {
      canvas, u, size,
      setMult(m) { if (Math.abs(m - mult) > 0.08) { mult = m; size(); } },
      render(time) { u.uTime.value = time; renderer.render(scene, cam); }
    };
  }

  function webgl() {
    const THREE = window.THREE;
    const live = []; // { plane, active() } rendered once per frame
    const mouse = { x: 0.5, y: 0.5 };

    /* -- The diary photo -- */
    const crop = $(".diary-preview .pm-crop"), img = crop && $("img", crop);
    if (crop && img) {
      const restore = () => { img.style.opacity = ""; };
      const loader = new THREE.TextureLoader();
      loader.load(img.currentSrc || img.src, (tex) => {
        try {
          tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
          const plane = glPlane(crop, tex, { reveal: 0, split: 0.0045 });
          plane.u.uTexAspect.value = tex.image.width / tex.image.height;
          diary = plane;
          let inView = false;
          if (window.IntersectionObserver) new IntersectionObserver((e) => { inView = e[0].isIntersecting; }, { rootMargin: "120px" }).observe(crop);
          else inView = true;
          gsap.to(plane.u.uReveal, { value: 1, duration: 2.4, ease: "power2.inOut", scrollTrigger: { trigger: crop, start: "top 88%", once: true } });
          const hover = { v: 0 };
          live.push({
            plane, active: () => inView,
            update() {
              const over = pointer.target && pointer.target.closest && pointer.target.closest(".pm-crop") === crop;
              hover.v += ((over ? 1 : 0) - hover.v) * 0.08;
              plane.u.uHover.value = hover.v;
              const r = crop.getBoundingClientRect();
              if (over && r.width) { plane.u.uMouse.value.set((pointer.x - r.left) / r.width, 1 - (pointer.y - r.top) / r.height); }
              plane.u.uVel.value = over ? pointer.speed : plane.u.uVel.value * 0.9;
              // the photo's own zoom / drift (set by premium-motion.js on the hidden <img>) drives the shader
              const sc = gsap.getProperty(img, "scale") || 1;
              plane.u.uZoom.value = sc;
              plane.u.uOffY.value = (gsap.getProperty(img, "yPercent") || 0) / 100 / sc;
            }
          });
        } catch (err) { console.warn("[premium-fx] diary WebGL skipped:", err); restore(); }
      }, undefined, restore);
    }

    /* -- The TV screen: water ripple while the cursor is over it -- */
    const frame = $(".hero .video-frame"), video = frame && $("video", frame);
    if (frame && video) {
      const vt = new THREE.VideoTexture(video);
      vt.colorSpace = THREE.NoColorSpace; vt.minFilter = THREE.LinearFilter; vt.generateMipmaps = false;
      const plane = glPlane(frame, vt, { objX: 0.32, objY: 0.5, split: 0.002 });
      plane.canvas.classList.add("pm-tvgl");
      video.insertAdjacentElement("afterend", plane.canvas);
      gsap.set(plane.canvas, { opacity: 0 });
      let shown = false;
      const sync = () => { if (video.videoWidth) plane.u.uTexAspect.value = video.videoWidth / video.videoHeight; };
      video.addEventListener("loadedmetadata", sync); sync();
      frame.addEventListener("pointerenter", (e) => { if (e.pointerType === "touch") return; shown = true; gsap.to(plane.canvas, { opacity: 1, duration: 0.5, ease: "power2.out", overwrite: true }); });
      frame.addEventListener("pointerleave", () => { gsap.to(plane.canvas, { opacity: 0, duration: 0.6, ease: "power2.inOut", overwrite: true, onComplete: () => { shown = false; } }); });
      const hover = { v: 0 };
      live.push({
        plane, active: () => shown && video.readyState >= 2,
        update() {
          const over = pointer.target && pointer.target.closest && pointer.target.closest(".video-frame") === frame;
          hover.v += ((over ? 1 : 0) - hover.v) * 0.08;
          plane.u.uHover.value = hover.v;
          const r = frame.getBoundingClientRect();
          if (over && r.width) plane.u.uMouse.value.set((pointer.x - r.left) / r.width, 1 - (pointer.y - r.top) / r.height);
          plane.u.uVel.value = over ? Math.max(pointer.speed, 0.12) : plane.u.uVel.value * 0.9; // a gentle constant swell while hovering
          sync();
        }
      });
      root.classList.add("pm-fx-tvgl");
    }

    gsap.ticker.add((time) => {
      pointer.speed *= 0.93;
      for (const L of live) { if (!L.active()) continue; L.update(); L.plane.render(time); }
    });
  }

  /* ---------- Pinned: the diary photo grows from small to full screen, then settles back ---------- */
  function pin() {
    const prev = $(".diary-preview"), crop = prev && $(".pm-crop", prev), pol = prev && $(".polaroid", prev);
    if (!prev || !crop || !pol) return;
    const fade = [$(".retro-title", prev), $(".btn-row", prev), $(".badge-week", prev), ...$$(".slice", prev)].filter(Boolean);
    const caption = $$("figcaption, small", pol);
    gsap.set(pol, { zIndex: 5 });
    gsap.set(crop, { transformOrigin: "50% 50%" });

    const S = () => Math.max(innerWidth / crop.offsetWidth, innerHeight / crop.offsetHeight) * 1.14;
    const top = () => innerHeight * 0.12;
    // Measured while the photo is untransformed: how far its centre is from the screen centre once pinned
    const dX = () => { const r = crop.getBoundingClientRect(); return innerWidth / 2 - (r.left + r.width / 2); };
    const dY = () => { const r = crop.getBoundingClientRect(), t = prev.getBoundingClientRect(); return innerHeight / 2 - (top() + (r.top - t.top + r.height / 2)); };

    const grown = { v: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: prev, start: () => "top " + top(), end: () => "+=" + innerHeight * 1.7, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onRefreshInit() { gsap.set(crop, { x: 0, y: 0, scale: 1, rotation: 0, rotationX: 0, rotationY: 0 }); },
        onUpdate() { if (diary) diary.setMult(Math.min(1 + ((gsap.getProperty(crop, "scale") || 1) - 1) * 0.5, 3)); }
      }
    });
    // On a wide screen the square photo is cropped top and bottom. Slide it down so the top of the
    // picture stays in view: that is where the bride's and groom's faces are.
    const faceShift = () => Math.max(0, (S() * crop.offsetHeight - innerHeight) / 2) * 0.78;
    tl.to(crop, { x: dX, y: () => dY() + faceShift(), scale: S, rotation: 2, duration: 4, ease: "power2.inOut" }, 0)
      .to(fade, { opacity: 0, duration: 2.2, ease: "power1.out" }, 0)
      .to(caption, { opacity: 0, duration: 1.5 }, 0)
      .to(grown, { v: 1, duration: 2 }, 4) // hold, full screen
      .to(crop, { x: 0, y: 0, scale: 1, rotation: 0, duration: 4, ease: "power2.inOut" }, 6)
      .to(fade, { opacity: 1, duration: 2.4, ease: "power1.in" }, 7.4)
      .to(caption, { opacity: 1, duration: 1.6 }, 8.4);
  }

  document.addEventListener("DOMContentLoaded", start);
})();
