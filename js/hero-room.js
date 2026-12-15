/* =========================================================
   Home hero — "the living room"
   The photo of Grandma and her granddaughter fills the banner.
     - the girl picks a song on her phone, then looks up at Grandma;
       Grandma enjoys it with her eyes closed and peeks back once
     - move the mouse and their eyes follow it
     - the room moves gently with the mouse, the lamp glows
     - the song plays; the sound bars, lamp and notes move with it
   Respects "Gentle fades" off and reduced motion.
   ========================================================= */
(() => {
  "use strict";

  const IW = 1440, IH = 960;                       // size of images/hero.jpg
  const BOX = { x: 340, y: 150, w: 380, h: 240 };  // the part of the photo holding both faces

  // Each eye: its two corners (in photo pixels), how far the lids open above / below that line
  const EYES = [
    // granddaughter
    { a: [383, 332], b: [418, 340.5], up: 6.2, dn: 4.8, r: 5.6, who: "girl" },
    { a: [450.5, 346.5], b: [473.5, 355], up: 5, dn: 4, r: 4.7, who: "girl" },
    // grandma
    { a: [587, 237], b: [618, 221], up: 6, dn: 4.6, r: 5.4, who: "gran" },
    { a: [657, 202.5], b: [688, 193], up: 5.6, dn: 4.4, r: 5.2, who: "gran" }
  ];

  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function start() {
    const hero = document.querySelector(".hero-room");
    if (!hero) return;
    const scene = hero.querySelector(".room-scene");
    const stage = hero.querySelector(".room-stage");
    const canvas = hero.querySelector(".room-eyes");
    const still = calm();

    /* ---------- Fit the photo to the banner, keeping the faces in view ---------- */
    let scale = 1, baseX = 0, baseY = 0, W = 0, H = 0;
    function fit() {
      W = scene.clientWidth; H = scene.clientHeight;
      const narrow = W < 700;
      scale = Math.max(W / IW, H / IH) * 1.04;
      const focusX = narrow ? 500 : 720;
      baseX = clamp(W / 2 - focusX * scale, W - IW * scale, 0);
      baseY = clamp(H * 0.36 - 270 * scale, H - IH * scale, 0);
      place(0, 0);
    }
    function place(px, py) {
      const x = clamp(baseX + px, W - IW * scale, 0), y = clamp(baseY + py, H - IH * scale, 0);
      stage.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    }
    fit();
    addEventListener("resize", fit);

    const song = music(hero, still);
    if (still) return;

    /* ---------- Eyes ---------- */
    const RES = 3;
    canvas.width = BOX.w * RES; canvas.height = BOX.h * RES;
    const g = canvas.getContext("2d");

    let mx = 0, my = 0, lastMove = -1e9, inside = false;
    const point = (e) => { mx = e.clientX; my = e.clientY; inside = true; lastMove = performance.now(); };
    // capture phase: premium-motion.js stops pointermove from bubbling on this page
    addEventListener("pointermove", point, { capture: true, passive: true });
    addEventListener("pointerdown", point, { capture: true, passive: true });

    const open = { gran: 0, girl: 0 };
    const back = { x: 415, y: 340 };
    let gx = 0, gy = 0, px = 0, py = 0, blinkAt = performance.now() + 3000, visible = true;
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(hero);

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const r = scene.getBoundingClientRect();
      const awake = inside && now - lastMove < 3500;

      // the room leans a little towards the mouse
      const tx = awake ? clamp((mx - r.left) / r.width - 0.5, -0.5, 0.5) : 0;
      const ty = awake ? clamp((my - r.top) / r.height - 0.5, -0.5, 0.5) : 0;
      px += (tx - px) * 0.04; py += (ty - py) * 0.04;
      place(-px * 22, -py * 14);

      // the lamp-light follows the mouse
      hero.style.setProperty("--mx", (awake ? mx - r.left : r.width * 0.45) + "px");
      hero.style.setProperty("--my", (awake ? my - r.top : r.height * 0.35) + "px");

      // where the mouse is, in photo pixels
      const s = stage.getBoundingClientRect();
      const ix = (mx - s.left) / scale, iy = (my - s.top) / scale;

      // after choosing a song she looks up at Grandma, who peeks back for a moment
      const t = song.since(now);
      const glance = t > 2.2 && t < 8;
      const peek = t > 4.2 && t < 6.8;
      gx += ((awake ? ix : 640) - gx) * 0.14;
      gy += ((awake ? iy : 215) - gy) * 0.14;
      back.x += ((awake ? ix : 415) - back.x) * 0.14;
      back.y += ((awake ? iy : 340) - back.y) * 0.14;

      const girlUp = awake || glance, granUp = awake || peek;
      open.girl += ((girlUp ? 1 : 0) - open.girl) * (girlUp ? 0.1 : 0.05);
      open.gran += ((granUp ? 1 : 0) - open.gran) * (granUp ? 0.065 : 0.03);

      // a blink now and then
      let blink = 1;
      if (now > blinkAt) {
        const t = (now - blinkAt) / 180;
        if (t >= 1) blinkAt = now + 2200 + Math.random() * 3500;
        else blink = Math.abs(t * 2 - 1);
      }

      g.setTransform(RES, 0, 0, RES, -BOX.x * RES, -BOX.y * RES);
      g.clearRect(BOX.x, BOX.y, BOX.w, BOX.h);
      EYES.forEach((eye) => {
        const look = eye.who === "girl" || awake ? { x: gx, y: gy } : back;
        drawEye(g, eye, open[eye.who] * blink, look.x, look.y);
      });

      song.tick(now);
    }
    requestAnimationFrame(frame);
  }

  /* One open eye, painted over the photo. `o` is 0 (photo as it is) to 1 (wide open). */
  function drawEye(g, eye, o, lookX, lookY) {
    if (o < 0.03) return;
    const [ax, ay] = eye.a, [bx, by] = eye.b;
    const cx = (ax + bx) / 2, cy = (ay + by) / 2;
    const w = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
    const up = eye.up * o, dn = eye.dn * (0.45 + 0.55 * o), h = w / 2;

    // gaze direction, turned into this eye's own (tilted) frame
    const dx = lookX - cx, dy = lookY - cy;
    const lx = dx * Math.cos(ang) + dy * Math.sin(ang);
    const ly = -dx * Math.sin(ang) + dy * Math.cos(ang);
    const irisX = (lx / (Math.abs(lx) + 140)) * w * 0.27;
    const irisY = (ly / (Math.abs(ly) + 140)) * 3.2;

    const almond = () => {
      g.beginPath();
      g.moveTo(-h, 0);
      g.bezierCurveTo(-h * 0.5, -up * 1.35, h * 0.45, -up * 1.35, h, 0);
      g.bezierCurveTo(h * 0.45, dn * 1.3, -h * 0.5, dn * 1.3, -h, 0);
      g.closePath();
    };

    g.save();
    g.translate(cx, cy); g.rotate(ang);
    g.globalAlpha = clamp(o * 2.2, 0, 1);

    // soft skin-shadow around the opening so it sits in the face
    g.save();
    g.shadowColor = "rgba(70, 32, 18, .75)"; g.shadowBlur = 7;
    almond(); g.fillStyle = "#6d4132"; g.fill();
    g.restore();

    g.save();
    almond(); g.clip();
    const white = g.createLinearGradient(-h, 0, h, 0);
    white.addColorStop(0, "#744b3d"); white.addColorStop(0.3, "#b8978a"); white.addColorStop(0.7, "#b39183"); white.addColorStop(1, "#6e4537");
    g.fillStyle = white; g.fillRect(-h, -12, w, 24);

    const iris = g.createRadialGradient(irisX, irisY, 0.5, irisX, irisY, eye.r);
    iris.addColorStop(0, "#0d0604"); iris.addColorStop(0.42, "#150a05"); iris.addColorStop(0.55, "#4a2714"); iris.addColorStop(0.86, "#35190c"); iris.addColorStop(1, "rgba(30, 14, 8, .55)");
    g.fillStyle = iris; g.beginPath(); g.arc(irisX, irisY, eye.r, 0, 7); g.fill();

    // the lamp reflected in the eye
    g.fillStyle = "rgba(255, 238, 205, .95)"; g.beginPath(); g.arc(irisX + eye.r * 0.36, irisY - eye.r * 0.3, 1.15, 0, 7); g.fill();
    g.fillStyle = "rgba(255, 225, 190, .45)"; g.beginPath(); g.arc(irisX - eye.r * 0.4, irisY + eye.r * 0.32, 0.6, 0, 7); g.fill();

    // shade cast by the upper lid
    const shade = g.createLinearGradient(0, -up, 0, up * 0.35);
    shade.addColorStop(0, "rgba(35, 14, 7, .75)"); shade.addColorStop(1, "rgba(35, 14, 7, 0)");
    g.fillStyle = shade; g.fillRect(-h, -12, w, 24);
    g.restore();

    // lashes (upper lid), lower rim and the fold above
    g.lineCap = "round";
    g.beginPath(); g.moveTo(-h - 0.8, 0.5); g.bezierCurveTo(-h * 0.5, -up * 1.35, h * 0.45, -up * 1.35, h + 1, 0);
    g.strokeStyle = "rgba(38, 17, 9, .92)"; g.lineWidth = eye.who === "girl" ? 2.1 : 1.8; g.stroke();
    g.beginPath(); g.moveTo(h, 0.4); g.bezierCurveTo(h * 0.45, dn * 1.3, -h * 0.5, dn * 1.3, -h, 0.4);
    g.strokeStyle = "rgba(100, 52, 35, .6)"; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.moveTo(-h * 0.85, -up * 0.75 - 1.5); g.quadraticCurveTo(0, -up * 1.5 - 4, h * 0.85, -up * 0.7 - 1.5);
    g.strokeStyle = "rgba(90, 43, 28, .5)"; g.lineWidth = 1.3; g.stroke();
    g.restore();
  }

  /* ---------- The songs ---------- */
  // The first is the site's own recording; the other two are little original
  // melodies the browser plays note by note (MIDI numbers, 0 = rest).
  const SONGS = [
    { name: "Moonlight Waltz", era: "1950s", file: true },
    { name: "Sunny Side Swing", era: "1960s", bpm: 116, wave: "triangle",
      tune: [72, 0, 76, 79, 81, 79, 76, 0, 74, 0, 77, 81, 79, 0, 76, 0, 72, 74, 76, 79, 84, 0, 81, 79, 77, 76, 74, 71, 72, 0, 0, 0],
      bass: [48, 52, 55, 52, 50, 53, 57, 53, 45, 48, 52, 48, 43, 47, 50, 47] },
    { name: "Dancing Lights", era: "1970s", bpm: 104, wave: "triangle",
      tune: [69, 72, 76, 72, 69, 0, 76, 74, 67, 71, 74, 71, 67, 0, 74, 72, 65, 69, 72, 69, 77, 76, 74, 72, 71, 0, 74, 0, 76, 0, 0, 0],
      bass: [45, 57, 45, 57, 43, 55, 43, 55, 41, 53, 41, 53, 40, 52, 40, 52] }
  ];

  function music(hero, still) {
    const btn = hero.querySelector(".room-play");
    const label = btn.querySelector(".room-play-label");
    const nextBtn = hero.querySelector(".room-next");
    const card = hero.querySelector(".room-now");
    const tap = hero.querySelector(".room-tap");
    const bars = Array.from(hero.querySelectorAll(".room-bars i"));
    const notes = hero.querySelector(".room-notes");

    const audio = new Audio();
    audio.loop = true; audio.preload = "auto";
    audio.src = audio.canPlayType("audio/ogg; codecs=opus") ? "audio/hero-music.ogg" : "audio/hero-music.mp3";
    audio.volume = 0.6;

    const store = typeof ML !== "undefined" ? ML : null;
    let wanted = store ? store.get("sound", true) : true;
    let index = 0, playing = false, visible = true, switching = false;
    let ctx = null, master = null, timer = null, step = 0, nextTime = 0;
    let storyAt = performance.now(), songAt = storyAt;

    function wake() {
      // Adapted from: "Using the Web Audio API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_Web_Audio_API (oscillator + gain tones)
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      ctx.resume();
    }
    function synthNote(midi, when, len, type, vol) {
      if (!midi) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + len);
      o.connect(g); g.connect(master); o.start(when); o.stop(when + len + 0.05);
    }
    function synthStart(song) {
      wake();
      if (!ctx) return false;
      master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination);
      step = 0; nextTime = ctx.currentTime + 0.08;
      const half = 30 / song.bpm;
      timer = setInterval(() => {
        while (nextTime < ctx.currentTime + 0.25) {
          synthNote(song.tune[step % song.tune.length], nextTime, half * 1.7, song.wave, 0.13);
          if (step % 2 === 0) synthNote(song.bass[(step / 2) % song.bass.length], nextTime, half * 1.8, "sine", 0.2);
          step++; nextTime += half;
        }
      }, 60);
      return true;
    }
    function silence() {
      audio.pause();
      clearInterval(timer); timer = null;
      if (master) { master.disconnect(); master = null; }
    }

    const render = () => {
      hero.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      label.textContent = playing ? "Pause the song" : "Play their song";
    };
    // `byUser` is true after a click, which is what browsers need before they allow sound
    function play(byUser) {
      silence();
      const song = SONGS[index];
      if (song.file) {
        audio.play().then(() => { playing = true; render(); }).catch(() => { playing = false; render(); });
      } else if (byUser || (ctx && ctx.state === "running")) {
        playing = synthStart(song); render();
      }
    }
    function pause() { silence(); playing = false; render(); }

    // she taps her phone, then the next song starts
    function nextSong(byUser) {
      if (switching) return;
      switching = true;
      if (byUser) wake();
      storyAt = performance.now();
      tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go");
      setTimeout(() => {
        switching = false;
        index = (index + 1) % SONGS.length;
        songAt = performance.now();
        hero.querySelector(".room-era").textContent = SONGS[index].era;
        hero.querySelector(".room-song").textContent = SONGS[index].name;
        card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
        if (SONGS[index].file) audio.currentTime = 0;
        if (playing || byUser) { wanted = true; play(byUser); }
      }, 900);
    }

    nextBtn.addEventListener("click", () => nextSong(true));
    btn.addEventListener("click", () => {
      wanted = !playing;
      if (store) store.set("sound", wanted);
      if (wanted) { storyAt = songAt = performance.now(); play(true); } else pause();
    });

    // Browsers block sound until a click, so the first click or key anywhere starts it
    const first = (e) => {
      if (e.target && e.target.closest && e.target.closest(".room-actions, a")) return;
      removeEventListener("pointerdown", first); removeEventListener("keydown", first);
      if (wanted && !playing && visible) play(true);
    };
    addEventListener("pointerdown", first); addEventListener("keydown", first);
    if (wanted) play(false); // works straight away where the browser allows it

    let resume = false;
    const away = (gone) => {
      if (gone && playing) { resume = true; pause(); }
      else if (!gone && resume) { resume = false; play(false); }
    };
    document.addEventListener("visibilitychange", () => away(document.hidden));
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; away(!visible); }, { threshold: 0.1 }).observe(hero);
    render();

    let nextNote = 0, side = 0;
    return {
      since: (now) => (now - storyAt) / 1000, // seconds since she last picked a song
      tick(now) {
        if (playing && !switching && now - songAt > 20000) nextSong(false);
        let level = 0;
        bars.forEach((b, i) => {
          const v = playing ? 0.35 + 0.3 * Math.sin(now / 190 + i * 0.9) * Math.sin(now / 430 + i * 0.4) : 0.08;
          level += v;
          b.style.transform = `scaleY(${clamp(v, 0.08, 1)})`;
        });
        hero.style.setProperty("--beat", playing ? (level / bars.length).toFixed(3) : "0");

        // notes float out of the phone and the old radio while the song plays
        if (playing && !still && now > nextNote) {
          nextNote = now + 1300;
          const n = document.createElement("span");
          n.textContent = ["♪", "♫", "♩", "♬"][Math.floor(Math.random() * 4)];
          const from = side++ % 2 ? [1245, 330] : [600, 545];
          n.style.left = from[0] + Math.random() * 60 - 30 + "px";
          n.style.top = from[1] + "px";
          n.style.setProperty("--dx", Math.random() * 180 - 70 + "px");
          n.style.fontSize = 30 + Math.random() * 24 + "px";
          notes.appendChild(n);
          setTimeout(() => n.remove(), 3800);
        }
      }
    };
  }
  document.addEventListener("DOMContentLoaded", start);
})();
