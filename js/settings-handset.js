/* =========================================================
   Memory Lane — SETTINGS page: the telephone's handset.
   It rests on the dial. When a setting is chosen the phone
   rings; pick up the handset and it reads the setting aloud,
   with the words written on a card below. Goes with
   css/settings-handset.css.
   ========================================================= */
(() => {
  const wrap = document.querySelector(".dial-wrap"), dial = document.getElementById("dial"), centre = document.getElementById("centre");
  if (!wrap || !dial || !centre || typeof ML === "undefined") return;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");
  const voice = window.speechSynthesis;

  /* one end of the handset, drawn once and mirrored for the other */
  const cup = `<path d="M40 92C46 70 122 70 128 92L146 138C132 164 36 164 22 138Z" fill="url(#hs-body)"/>
    <path d="M22 138C36 164 132 164 146 138" fill="none" stroke="url(#hs-brass)" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 92C60 82 100 80 114 88" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>
    <path d="M42 100C60 110 108 110 126 100" fill="none" stroke="url(#hs-brass)" stroke-width="5"/>`;

  wrap.insertAdjacentHTML("beforeend", `
    <svg class="hs-cord" aria-hidden="true"><path class="hs-cord-back"/><path class="hs-cord-line"/><path class="hs-cord-shine"/></svg>
    <span class="hs-cradle" aria-hidden="true"><i></i><i></i></span>
    <button type="button" class="hs" aria-pressed="false" aria-label="Pick up the telephone to hear this setting">
      <svg viewBox="0 0 600 170" aria-hidden="true">
        <defs>
          <linearGradient id="hs-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A3A4A"/><stop offset=".3" stop-color="#2E121D"/><stop offset=".8" stop-color="#12050B"/><stop offset="1" stop-color="#2A101A"/></linearGradient>
          <linearGradient id="hs-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEBBE"/><stop offset=".45" stop-color="#C39A4C"/><stop offset="1" stop-color="#7A561F"/></linearGradient>
        </defs>
        <path d="M62 92C112 6 488 6 538 92L498 108C458 50 142 50 102 108Z" fill="url(#hs-body)"/>
        <path d="M92 72C160 26 440 26 508 72" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
        <path d="M112 54L136 92M488 54L464 92" stroke="url(#hs-brass)" stroke-width="10"/>
        ${cup}
        <g transform="matrix(-1 0 0 1 600 0)">${cup}</g>
        <circle class="hs-mouth" cx="540" cy="146" r="2" fill="none"/>
      </svg>
      <span class="hs-rings" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
    <span class="hs-tag" aria-hidden="true">Pick me up to listen</span>
    <p class="hs-card" role="status"></p>`);

  const hs = wrap.querySelector(".hs"), card = wrap.querySelector(".hs-card"), tag = wrap.querySelector(".hs-tag");
  const cordPaths = wrap.querySelectorAll(".hs-cord path"), mouth = wrap.querySelector(".hs-mouth");

  /* ---------- the curly cord from the mouthpiece to the telephone ---------- */
  const drawCord = () => {
    const box = wrap.getBoundingClientRect(), D = wrap.offsetWidth;
    if (!D || !box.width) return;
    const scale = box.width / D, m = mouth.getBoundingClientRect();
    const p0 = [(m.left + m.width / 2 - box.left) / scale, (m.top + m.height / 2 - box.top) / scale];
    const p3 = [D * .84, dial.offsetTop + D * .66];
    const p1 = [p0[0] + D * .13, p0[1] + D * .2], p2 = [D * 1.17, p3[1] - D * .04];
    const N = 900, TURNS = 34, pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, a = t * TURNS * Math.PI * 2;
      const [x, y] = [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
      pts.push(`${(x + 6 * Math.cos(a)).toFixed(1)} ${(y + 6 * Math.sin(a)).toFixed(1)}`);
    }
    cordPaths.forEach(path => path.setAttribute("d", "M" + pts.join("L")));
  };
  let until = 0, looping = false;
  const follow = ms => {                       /* redraw the cord while the handset moves */
    until = Math.max(until, performance.now() + ms);
    if (looping) return;
    looping = true;
    const step = now => {
      drawCord();
      if (now < until) requestAnimationFrame(step); else looping = false;
    };
    requestAnimationFrame(step);
  };

  /* ---------- what the telephone says ---------- */
  const words = () => {
    const s = ML.settings(), on = key => s[key] ? "on" : "off";
    return {
      wakeLock: `Screen stays awake is ${on("wakeLock")}. ${s.wakeLock ? "The screen will not go dark while you listen." : "The screen may go to sleep."}`,
      textSize: `The text size is ${{ S: "small", M: "medium", L: "large", XL: "extra large" }[s.textSize] || s.textSize}. Words are shown this big on every page.`,
      softVolume: `The volume is ${s.softVolume} percent. The music fades in gently.`,
      remember: `Remember favourites is ${on("remember")}. ${s.remember ? "The songs you love are saved." : "Favourite songs are not saved."}`,
      contrast: `High contrast is ${on("contrast")}. ${s.contrast ? "Colours are stronger, for tired eyes." : "Colours are soft and warm."}`,
      transitions: `Gentle fades are ${on("transitions")}. ${s.transitions ? "Pages change softly." : "Pages change straight away."}`
    }[selected];
  };

  let up = false, spoken = "", timers = [], run = 0;
  const hush = () => { run++; timers.forEach(clearTimeout); timers = []; voice?.cancel(); };
  const hangUp = () => {
    up = false;
    hush();
    hs.setAttribute("aria-pressed", "false");
    wrap.classList.remove("hs-up", "hs-talking");
    follow(900);
  };
  const say = () => {
    hush();
    const mine = run, text = words();
    spoken = text;
    wrap.classList.add("hs-talking");
    /* the words appear one by one on the card */
    card.innerHTML = text.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ");
    const read = text.split(" ").length * 420 + 1400;
    const done = () => { if (mine === run) { wrap.classList.remove("hs-talking"); timers.push(setTimeout(hangUp, 1800)); } };
    if (voice && window.SpeechSynthesisUtterance) {
      // Adapted from: "Using the Web Speech API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API (read-aloud with speechSynthesis)
      const line = new SpeechSynthesisUtterance(text);
      line.rate = .85;
      line.volume = Math.min(1, ML.settings().softVolume / 100);
      line.onend = done;
      voice.speak(line);
      timers.push(setTimeout(done, read + 4000));             /* in case the browser never reports the end */
    } else timers.push(setTimeout(done, read));
  };
  const pickUp = () => {
    up = true;
    hs.setAttribute("aria-pressed", "true");
    wrap.classList.remove("hs-ringing");
    wrap.classList.add("hs-up");
    follow(900);
    say();
  };
  hs.addEventListener("click", () => up ? hangUp() : pickUp());

  /* ---------- the ring ---------- */
  let ringTimer = 0;
  const ring = delay => {
    clearTimeout(ringTimer);
    ringTimer = setTimeout(() => {
      if (up) return;
      wrap.classList.add("hs-ringing");
      follow(2400);
      ringTimer = setTimeout(() => wrap.classList.remove("hs-ringing"), 2200);
    }, delay);
  };

  /* a new choice rings the phone, or is read out if the handset is up */
  let chosen = selected;
  new MutationObserver(() => {
    const changed = selected !== chosen;
    chosen = selected;
    if (up) { if (words() !== spoken) say(); }
    else if (changed) ring(still() ? 0 : 2300);             /* after the dial has run home */
  }).observe(centre, { childList: true });

  addEventListener("pagehide", hush);
  new ResizeObserver(() => follow(200)).observe(wrap);
  follow(2600);
  ring(3200);
})();
