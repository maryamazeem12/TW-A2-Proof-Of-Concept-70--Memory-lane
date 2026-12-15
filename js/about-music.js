/* =========================================================
   Memory Lane — ABOUT page background music.
   A very slow, soft lullaby made in the browser (no audio file).
   Browsers only allow sound after a click, tap or key press,
   so it fades in on the first one. The button turns it off,
   and that choice is remembered.
   ========================================================= */
(() => {
  "use strict";

  // Adapted from: "Using the Web Audio API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_Web_Audio_API (oscillator + gain tones)
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  const BEAT = 1.25;                 // seconds per beat: very slow
  const BAR = BEAT * 4;
  // each bar: a soft chord, and a few melody notes as [beat, note]
  const SONG = [
    { chord: [48, 55, 64], tune: [[0, 76], [2, 79], [3, 76]] },
    { chord: [45, 52, 60], tune: [[0, 72], [2, 76]] },
    { chord: [41, 48, 57], tune: [[0, 77], [1.5, 76], [2.5, 72]] },
    { chord: [43, 50, 59], tune: [[0, 74]] },
    { chord: [48, 55, 64], tune: [[0, 76], [2, 79], [3, 84]] },
    { chord: [40, 47, 55], tune: [[0, 83], [2, 79]] },
    { chord: [41, 48, 57], tune: [[0, 81], [1.5, 79], [2.5, 76]] },
    { chord: [43, 50, 59], tune: [[0, 74], [2, 71]] }
  ];

  const read = (k, d) => (typeof ML !== "undefined" ? ML.get(k, d) : d);
  const loudness = () => ((typeof ML !== "undefined" ? ML.settings().softVolume : 70) / 100) * 0.6;

  let ctx = null, master = null, input = null, timer = null, bar = 0, nextBar = 0;
  let wanted = read("aboutMusic", true), playing = false, button = null;

  function build() {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 2200; warm.connect(master);
    // a gentle echo, like a big quiet room
    const echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain();
    echo.delayTime.value = 0.46; back.gain.value = 0.38; wet.gain.value = 0.35;
    echo.connect(back); back.connect(echo); echo.connect(wet); wet.connect(warm);
    input = ctx.createGain(); input.connect(warm); input.connect(echo);
  }

  function note(midi, when, length, volume, attack) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(volume, when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    gain.connect(input);
    // the note itself plus a faint octave above, which makes it ring like a music box
    [[1, 1], [2, 0.18]].forEach(([times, share]) => {
      const osc = ctx.createOscillator(), mix = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12) * times;
      mix.gain.value = share;
      osc.connect(mix); mix.connect(gain);
      osc.start(when); osc.stop(when + length + 0.1);
    });
  }

  function schedule() {
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.1;
    while (nextBar < ctx.currentTime + 1.5) {
      const part = SONG[bar % SONG.length];
      part.chord.forEach((m, i) => note(m, nextBar + i * 0.22, BAR * 1.15, 0.09, 1.1));
      part.tune.forEach(([beat, m]) => note(m, nextBar + beat * BEAT, 3.6, 0.15, 0.04));
      bar++; nextBar += BAR;
    }
  }

  function fadeTo(value, seconds) {
    const g = master.gain, now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(value, now + seconds);
  }

  let sleep = null;
  function start() {
    if (!ctx) build();
    clearTimeout(sleep);
    ctx.resume().then(() => {
      if (!wanted || document.hidden || playing || others.size) return;
      playing = true;
      schedule(); timer = setInterval(schedule, 300);
      fadeTo(loudness(), 3);
      render();
    });
  }

  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    fadeTo(0, 0.6);
    sleep = setTimeout(() => ctx.suspend(), 700);
    render();
  }

  /* The radio and other songs come first: the lullaby steps aside while
     any of them is playing, and returns when they stop. */
  const others = new Set();
  const mediaPlay = HTMLMediaElement.prototype.play;
  const watched = new WeakSet();
  const quiet = (media) => {
    if (!others.delete(media)) return;
    if (!others.size && wanted && ctx && !document.hidden) start();
  };
  HTMLMediaElement.prototype.play = function (...args) {
    if (!watched.has(this)) {
      watched.add(this);
      // silent videos and muted warm-up streams don't count until they are unmuted
      ["playing", "volumechange"].forEach((type) => this.addEventListener(type, () => {
        if (this.paused || this.muted) return;
        others.add(this);
        stop();
      }));
      ["pause", "ended", "emptied", "error"].forEach((type) => this.addEventListener(type, () => quiet(this)));
    }
    return mediaPlay.apply(this, args);
  };

  function render() {
    button.classList.toggle("is-playing", playing);
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on");
    button.querySelector(".am-music-text").textContent = playing ? "Music on" : "Play music";
  }

  document.addEventListener("DOMContentLoaded", () => {
    button = document.createElement("button");
    button.type = "button";
    button.className = "am-music";
    button.innerHTML = '<span class="am-music-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="am-music-text"></span>';
    document.body.appendChild(button);
    render();

    button.addEventListener("click", () => {
      wanted = !playing;
      if (typeof ML !== "undefined") ML.set("aboutMusic", wanted);
      // asking for this music switches the other song off
      if (wanted) { others.forEach((media) => media.pause()); others.clear(); start(); } else stop();
    });

    // the first click, tap or key press anywhere starts the music
    const first = (e) => {
      if (e.target && e.target.closest && e.target.closest(".am-music, a")) return;
      removeEventListener("pointerup", first); removeEventListener("keydown", first);
      if (wanted) start();
    };
    addEventListener("pointerup", first); addEventListener("keydown", first);

    // some browsers allow it straight away
    if (wanted && navigator.userActivation && navigator.userActivation.hasBeenActive) start();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop(); else if (wanted && ctx) start();
    });
  });
})();
