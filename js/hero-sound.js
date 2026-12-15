/* =========================================================
   Home hero — soundtrack + narration
   - A gentle vintage waltz plays with the hero video (HTML audio)
   - A warm voice narrates four lines in time with the video scenes
     using the Web Speech API (speechSynthesis) — built into the browser
   - Sound starts automatically on launch where the browser allows it;
     browsers that block sound until a click start it on the first click
   - The 🔊 button switches everything off/on; the choice is saved
   ========================================================= */
(() => {
  const video = document.getElementById("hero-video");
  const btn = document.getElementById("sound-btn");
  const hint = document.getElementById("sound-hint");
  const caption = document.getElementById("hero-caption");
  if (!video || !btn) return;

  // Gold speaker icons (drawn, not emoji, so they match the burgundy and gold theme)
  const ICON_ON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M3.5 9.5v5h3.8l4.7 4V5.5l-4.7 4H3.5z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><g class="waves" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path d="M18.4 6.6a8 8 0 0 1 0 10.8"/></g></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M3.5 9.5v5h3.8l4.7 4V5.5l-4.7 4H3.5z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';

  const music = new Audio();
  music.loop = true;
  music.preload = "auto";
  music.src = music.canPlayType("audio/ogg; codecs=opus") ? "audio/hero-music.ogg" : "audio/hero-music.mp3";
  const MUSIC_VOL = 0.45, DUCKED = 0.18;
  music.volume = MUSIC_VOL;

  // Narration lines, one per video scene (seconds into the 28s loop)
  const LINES = [
    { at: 0.6, text: "Every song holds a story." },
    { at: 7.4, text: "The music we loved when we were young stays with us for life." },
    { at: 14.2, text: "Turn the dial, and travel back to the songs that made you." },
    { at: 21.0, text: "Welcome to Memory Lane. A radio for every generation." }
  ];
  const speechOK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;   // Detect
  let voice = null;
  function pickVoice() {
    if (!speechOK) return;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    const prefer = ["Sonia", "Libby", "Hazel", "Susan", "Serena", "Kate", "Google UK English Female", "Samantha", "Aria", "Jenny", "Female"];
    voice = prefer.map(p => vs.find(v => v.name.includes(p))).find(Boolean) || vs.find(v => /GB/i.test(v.lang)) || vs[0] || null;
  }
  if (speechOK) { pickVoice(); speechSynthesis.addEventListener("voiceschanged", pickVoice); }

  let on = ML.get("sound", true);
  let started = false, lastLine = -1;

  function say(text) {
    if (caption) { caption.textContent = text; caption.classList.remove("show"); void caption.offsetWidth; caption.classList.add("show"); }
    if (!speechOK || !on) return;
    speechSynthesis.cancel();
    // Adapted from: "Using the Web Speech API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API (read-aloud with speechSynthesis)
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : "en-GB";
    u.rate = 0.88; u.pitch = 1.02; u.volume = 1;
    u.onstart = () => fadeTo(DUCKED, 300);          // lower the music while the voice speaks
    u.onend = () => fadeTo(MUSIC_VOL, 900);
    speechSynthesis.speak(u);
  }

  let fadeTimer = null;
  function fadeTo(target, ms) {
    clearInterval(fadeTimer);
    const start = music.volume, steps = 20; let i = 0;
    fadeTimer = setInterval(() => { i++; music.volume = Math.max(0, Math.min(1, start + (target - start) * i / steps)); if (i >= steps) clearInterval(fadeTimer); }, ms / steps);
  }

  // Keep music and narration in step with the video
  video.addEventListener("timeupdate", () => {
    const t = video.currentTime;
    const idx = LINES.reduce((acc, l, i) => (t >= l.at ? i : acc), -1);
    if (idx !== lastLine) { lastLine = idx; if (idx >= 0 && started) say(LINES[idx].text); }
    if (started && on && Math.abs(music.currentTime - t) > 0.4) music.currentTime = Math.min(t, music.duration || t);
  });

  function render() {
    btn.innerHTML = on ? ICON_ON : ICON_OFF;
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Sound on — click to turn the sound off" : "Sound off — click to turn the sound on");
    if (hint) hint.hidden = started || !on;
  }

  async function start() {
    if (!on) return;
    try {
      music.currentTime = video.currentTime % (music.duration || 28);
      fadeTo(MUSIC_VOL, 1);
      await music.play();
      started = true;
      lastLine = -1;                                  // speak the current scene's line now
    } catch (e) {
      started = false;                                // autoplay with sound was blocked
    }
    render();
  }

  function stop() {
    music.pause();
    if (speechOK) speechSynthesis.cancel();
    if (caption) caption.classList.remove("show");
    started = false;
    render();
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    // Sound is switched on but the browser was still waiting for a click: start it
    if (on && !started) { start(); return; }
    on = !on;
    ML.set("sound", on);
    on ? start() : stop();
  });

  // First tap / key anywhere starts the sound if the browser blocked it
  const firstGesture = () => { if (on && !started) start(); };
  ["pointerdown", "keydown", "touchstart"].forEach(ev => addEventListener(ev, firstGesture, { once: true, passive: true }));

  // Pause the sound when the tab is hidden or the hero scrolls far away
  document.addEventListener("visibilitychange", () => { if (document.hidden) { music.pause(); if (speechOK) speechSynthesis.cancel(); } else if (on && started) music.play().catch(() => {}); });

  render();
  start();   // try straight away — works if the browser allows sound
})();
