/* =========================================================
   Home hero — a girl plays old songs for her Grandma
     1. she looks down at her phone and taps a song
     2. she looks up at Grandma and smiles
     3. Grandma smiles, opens her eyes to her for a moment,
        then closes them and quietly enjoys the music
   A new song comes by itself every little while, or when you press
   "Next song" / tap the phone. Rest the mouse on the picture and
   their eyes follow it.
   Respects "Gentle fades" off and reduced motion.
   ========================================================= */
(() => {
  "use strict";

  const calm = () => document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const NS = "http://www.w3.org/2000/svg";

  /* Three tunes. The first is the site's own recording; the other two are
     little original melodies the browser plays note by note (MIDI numbers, 0 = rest). */
  const SONGS = [
    { name: "Moonlight Waltz", era: "1950s", bpm: 84, screen: "#8fd0c8", file: true },
    { name: "Sunny Side Swing", era: "1960s", bpm: 116, screen: "#ffd36b", wave: "triangle",
      tune: [72, 0, 76, 79, 81, 79, 76, 0, 74, 0, 77, 81, 79, 0, 76, 0, 72, 74, 76, 79, 84, 0, 81, 79, 77, 76, 74, 71, 72, 0, 0, 0],
      bass: [48, 52, 55, 52, 50, 53, 57, 53, 45, 48, 52, 48, 43, 47, 50, 47] },
    { name: "Dancing Lights", era: "1970s", bpm: 126, screen: "#f29ac0", wave: "square",
      tune: [69, 72, 76, 72, 69, 0, 76, 74, 67, 71, 74, 71, 67, 0, 74, 72, 65, 69, 72, 69, 77, 76, 74, 72, 71, 0, 74, 0, 76, 0, 0, 0],
      bass: [45, 57, 45, 57, 43, 55, 43, 55, 41, 53, 41, 53, 40, 52, 40, 52] }
  ];

  function start() {
    const hero = document.querySelector(".hero-toon");
    if (!hero) return;
    const $ = (s) => hero.querySelector(s);
    const still = calm();
    const svg = $(".toon-svg");
    const playBtn = $(".toon-play"), nextBtn = $(".toon-next"), card = $(".toon-now");

    /* ---------- Close up on the two of them, then zoom out as you scroll ---------- */
    const CLOSE = [280, 130, 480, 390], ROOM = [0, 0, 900, 640];
    const table = $(".tn-sidetable");
    function framing(p) { // 0 = close up, 1 = the whole room
      svg.setAttribute("viewBox", CLOSE.map((v, i) => (v + (ROOM[i] - v) * p).toFixed(1)).join(" "));
      // the radio would sit behind the words when close up, so it arrives with the zoom
      if (table) table.style.opacity = clamp((p - 0.45) * 2.2, 0, 1);
    }
    const wide = matchMedia("(min-width: 801px)");
    if (!still && window.gsap && window.ScrollTrigger) {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 801px)", () => {
        const view = { p: 0 };
        const header = document.querySelector(".site-header");
        framing(0);
        gsap.to(view, {
          p: 1, ease: "power1.inOut", onUpdate: () => framing(view.p),
          scrollTrigger: {
            trigger: hero, start: () => "top " + (header ? header.offsetHeight : 0), end: "+=90%",
            pin: true, scrub: 0.5, refreshPriority: 10, invalidateOnRefresh: true
          }
        });
      });
      mm.add("(max-width: 800px)", () => framing(1)); // phones always see the whole room
      ScrollTrigger.sort();
      addEventListener("load", () => ScrollTrigger.refresh());
    } else {
      const rest = () => framing(wide.matches ? 0 : 1);
      rest();
      wide.addEventListener("change", rest);
    }

    /* ---------- Sound ---------- */
    const audio = new Audio();
    audio.loop = true; audio.preload = "auto"; audio.volume = 0.6;
    audio.src = audio.canPlayType("audio/ogg; codecs=opus") ? "audio/hero-music.ogg" : "audio/hero-music.mp3";
    const store = typeof ML !== "undefined" ? ML : null;
    let wanted = store ? store.get("sound", true) : true;
    let index = 0, playing = false, visible = true;
    let ctx = null, master = null, timer = null, step = 0, nextTime = 0;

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
      // Adapted from: "Using the Web Audio API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_Web_Audio_API (oscillator + gain tones)
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!ctx) ctx = new AC();
      ctx.resume();
      master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination);
      step = 0; nextTime = ctx.currentTime + 0.08;
      const half = 30 / song.bpm; // length of one eighth note
      timer = setInterval(() => {
        while (nextTime < ctx.currentTime + 0.25) {
          synthNote(song.tune[step % song.tune.length], nextTime, half * 1.7, song.wave, song.wave === "square" ? 0.05 : 0.14);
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

    function render() {
      hero.classList.toggle("is-playing", playing);
      playBtn.innerHTML = playing ? "<svg class='ico ic-pause' viewBox='0 0 24 24' aria-hidden='true'><rect x='6' y='5' width='4' height='14' rx='1' fill='currentColor'/><rect x='14' y='5' width='4' height='14' rx='1' fill='currentColor'/></svg> Pause" : "<svg class='ico ic-play' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 4.5v15L19.5 12z' fill='currentColor'/></svg> Play";
      playBtn.setAttribute("aria-pressed", String(playing));
    }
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

    function showSong() {
      const song = SONGS[index];
      $(".toon-era").textContent = song.era;
      $(".toon-song").textContent = song.name;
      const screen = $(".tn-screen"); if (screen) screen.setAttribute("fill", song.screen);
      card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
    }

    /* ---------- The girl changes the song ---------- */
    let storyAt = performance.now(), switched = true, songSince = performance.now();
    function pickSong(byUser) {
      if (!switched) return;
      storyAt = performance.now(); switched = false;
      // she taps first, then the music changes
      setTimeout(() => { switched = true; switchSong(byUser); }, 1000);
    }
    function switchSong(byUser) {
      index = (index + 1) % SONGS.length;
      songSince = performance.now();
      showSong();
      if (SONGS[index].file) audio.currentTime = 0;
      if (playing || byUser) { wanted = true; play(byUser); }
    }
    function changeSong() {
      if (!switched) return;
      // wake the sound system while we still have the click
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { if (!ctx) ctx = new AC(); ctx.resume(); }
      if (still) { switchSong(true); return; }
      pickSong(true);
    }
    nextBtn.addEventListener("click", changeSong);
    const phone = $(".tn-phone");
    if (phone) phone.addEventListener("click", changeSong);
    if (phone) phone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); changeSong(); } });

    playBtn.addEventListener("click", () => {
      wanted = !playing;
      if (store) store.set("sound", wanted);
      if (wanted) { songSince = storyAt = performance.now(); play(true); } else pause();
    });

    const first = (e) => {
      if (e.target && e.target.closest && e.target.closest(".toon-actions, .tn-phone, a, .hl-launch")) return; // the needle-drop opening starts the music itself
      removeEventListener("pointerdown", first); removeEventListener("keydown", first);
      if (wanted && !playing && visible) play(true);
    };
    addEventListener("pointerdown", first); addEventListener("keydown", first);
    // hero-launch.js calls this the moment the visitor drops the needle (a real click, so sound is allowed)
    window.__heroMusicStart = () => {
      removeEventListener("pointerdown", first); removeEventListener("keydown", first);
      wanted = true; if (store) store.set("sound", true); // dropping the needle = "play me music" ("Enter quietly" is the no-music choice)
      if (!playing) { songSince = storyAt = performance.now(); play(true); }
    };
    if (wanted && !document.querySelector(".hl-launch")) play(false); // starts straight away where the browser allows it
    render();

    let resume = false;
    const away = (gone) => {
      if (gone && playing) { resume = true; pause(); }
      else if (!gone && resume) { resume = false; play(false); }
    };
    document.addEventListener("visibilitychange", () => away(document.hidden));
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; away(!visible); }, { threshold: 0.1 }).observe(hero);

    // the painted picture has nothing to pose: it only needs a new song now and then
    if (!$(".tn-girl")) {
      setInterval(() => { if (playing && switched && visible && performance.now() - songSince > 20000) pickSong(false); }, 1000);
      return;
    }
    if (still) return;

    /* ---------- Movement: calm and slow, no dancing ---------- */
    const el = {
      gran: $(".tn-gran-top"), granHead: $(".tn-gran-head"), granFace: $(".tn-gran-face"), smile: $(".tn-gran-smile"), mouth: $(".tn-gran-mouth"), cheeks: $(".tn-gran-cheeks"),
      girl: $(".tn-girl-top"), girlHead: $(".tn-girl-head"), girlFace: $(".tn-girl-face"), grin: $(".tn-girl-mouth"), calmMouth: $(".tn-girl-calm"),
      tap: $(".tn-tap"), ripple: $(".tn-ripple"), lamp: $(".tn-lampglow"),
      granOpen: $(".tn-gran-open"), granShut: $(".tn-gran-shut"), girlOpen: $(".tn-girl-open"), girlShut: $(".tn-girl-shut"),
      notes: $(".tn-notes")
    };
    const scene = $(".toon-scene");
    const pupils = Array.from(hero.querySelectorAll(".tn-pupil")).map((p) => ({ p, x: +p.dataset.x, y: +p.dataset.y, dx: 0, dy: 0 }));
    const set = (node, value) => node.setAttribute("transform", value);
    // rises 0 → 1 between a and b, holds, falls back between c and d (seconds)
    const during = (t, a, b, c, d) => {
      const v = clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
      return v * v * (3 - 2 * v);
    };

    let mx = 0, my = 0, lastMove = -1e9;
    const point = (e) => { mx = e.clientX; my = e.clientY; lastMove = performance.now(); };
    // capture phase: premium-motion.js stops pointermove from bubbling on this page
    addEventListener("pointermove", point, { capture: true, passive: true });
    addEventListener("pointerdown", point, { capture: true, passive: true });

    let blinkAt = performance.now() + 2500, nextNote = 0, side = 0;
    const now0 = { phone: 0, joy: 0, turn: 0 }; // eased values, so nothing ever jumps

    function note() {
      const t = document.createElementNS(NS, "text");
      const from = side++ % 2 ? [836, 370] : [440, 355];
      t.textContent = ["♪", "♫", "♩", "♬"][Math.floor(Math.random() * 4)];
      t.setAttribute("x", from[0] + Math.random() * 40 - 20);
      t.setAttribute("y", from[1]);
      t.setAttribute("font-size", 24 + Math.random() * 14);
      t.setAttribute("fill", SONGS[index].screen);
      t.style.setProperty("--dx", Math.random() * 130 - 40 + "px");
      el.notes.appendChild(t);
      setTimeout(() => t.remove(), 3400);
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;

      // a new song every 20 seconds
      if (playing && switched && now - songSince > 20000) pickSong(false);

      const t = (now - storyAt) / 1000;
      const choosing = during(t, 0, 0.6, 1.7, 2.5);          // girl busy with her phone
      const press = during(t, 0.65, 0.95, 1.05, 1.35);       // finger on the screen
      const shared = during(t, 3.6, 4.5, 6.6, 7.8);          // Grandma looks back at her
      const heard = playing && t > 2.4;

      now0.phone += (choosing - now0.phone) * 0.12;
      now0.joy += ((heard ? 1 : 0) - now0.joy) * 0.035;      // Grandma's smile grows slowly
      now0.turn += (shared - now0.turn) * 0.07;
      const P = now0.phone, J = now0.joy, S = now0.turn;
      const look = 1 - P;                                    // girl watching Grandma
      const breathe = Math.sin(now / 1100);
      const slow = Math.sin(now / 2100) * J * (1 - S);       // a very gentle tilt while she enjoys it

      // the girl: bends to the phone, then lifts her head and turns to Grandma
      set(el.girl, `translate(0 ${breathe * 0.8}) rotate(${look * 3.5} 370 465)`);
      set(el.girlHead, `translate(0 ${P * 4}) rotate(${look * 8 + P * 3 + Math.sin(now / 2600) * 1.2} 371 325)`);
      set(el.girlFace, `translate(${look * 2 + P} ${P * 6 - look})`);
      const smiling = look > 0.6;
      el.grin.style.display = smiling ? "" : "none";
      el.calmMouth.style.display = smiling ? "none" : "";

      // her finger reaches over and taps the screen
      set(el.tap, `translate(${-press * 14} ${-press * 18}) rotate(${press * -8} 408 372)`);
      const ring = (t - 0.95) / 0.7;
      const ringing = ring > 0 && ring < 1;
      el.ripple.setAttribute("opacity", ringing ? 1 - ring : 0);
      el.ripple.setAttribute("r", ringing ? 6 + ring * 38 : 6);

      // Grandma: sits still, breathes, smiles, and leans her head back a little in pleasure
      set(el.gran, `translate(0 ${breathe * 1.1})`);
      set(el.granHead, `translate(0 ${5 - J * 3 * (1 - S)}) rotate(${-3 + slow * 3 + J * 2.5 * (1 - S) - S * 8} 560 290)`);
      set(el.granFace, `translate(${-S * 5} ${S * 1.5 - J * (1 - S) * 1.5})`);
      el.smile.setAttribute("opacity", J);
      el.mouth.setAttribute("opacity", 1 - J);
      el.cheeks.setAttribute("opacity", 0.55 + J * 0.45);

      el.lamp.setAttribute("opacity", 0.85 + Math.sin(now / 1700) * 0.1);

      // eyes
      const box = scene.getBoundingClientRect();
      const watching = now - lastMove < 3000 && mx > box.left && mx < box.right && my > box.top && my < box.bottom;
      let blink = false;
      if (now > blinkAt) { blink = true; if (now > blinkAt + 140) blinkAt = now + 2600 + Math.random() * 3000; }
      const granEyes = !blink && (!heard || S > 0.35 || watching);
      el.granOpen.style.display = granEyes ? "" : "none";
      el.granShut.style.display = granEyes ? "none" : "";
      el.girlOpen.style.display = blink ? "none" : "";
      el.girlShut.style.display = blink ? "" : "none";

      const ctm = svg.getScreenCTM();
      if (ctm) {
        const m = new DOMPoint(mx, my).matrixTransform(ctm.inverse());
        pupils.forEach((q, i) => {
          const girls = i >= 2;
          let tx = girls ? 565 : 370, ty = girls ? 225 : 285;   // at each other
          if (watching) { tx = m.x; ty = m.y; }
          if (girls && P > 0.35) { tx = 430; ty = 410; }        // at her phone
          const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy) || 1;
          const r = Math.min(girls ? 3.4 : 3, d / 20);
          q.dx += (dx / d * r - q.dx) * 0.15; q.dy += (dy / d * r - q.dy) * 0.15;
          set(q.p, `translate(${q.dx} ${q.dy})`);
        });
      }

      if (heard && now > nextNote) { nextNote = now + 1700; note(); }
    }
    requestAnimationFrame(frame);
  }
  document.addEventListener("DOMContentLoaded", start);
})();
