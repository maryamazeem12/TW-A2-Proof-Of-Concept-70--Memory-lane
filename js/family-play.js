/* =========================================================
   Memory Lane — FAMILY page: click a portrait, hear music.
   Plays a radio station from that listener's golden years
   (Radio Browser API, as on the Radio page). If none can be
   reached, the site's own tune plays instead.
   Goes with css/family-play.css. Loaded after js/family.js.
   ========================================================= */
(() => {
  const frames = document.getElementById("frames");
  if (!frames) return;

  const bar = document.createElement("div");
  bar.className = "pp-bar";
  bar.hidden = true;
  bar.innerHTML = '<button type="button" class="pp-toggle" aria-label="Pause"><svg class="ico ic-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg></button>' +
    '<span class="pp-text" aria-live="polite"><b></b><small></small></span>' +
    '<span class="pp-beat" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    '<button type="button" class="pp-close" aria-label="Stop the music">&times;</button>';
  document.body.appendChild(bar);
  const toggle = bar.querySelector(".pp-toggle"), title = bar.querySelector("b"), sub = bar.querySelector("small");

  // Adapted from: "API.radio-browser.info docs" — https://api.radio-browser.info/ (station search endpoint and server mirrors)
  const MIRRORS = ["https://de1.api.radio-browser.info", "https://nl1.api.radio-browser.info", "https://at1.api.radio-browser.info"];
  const found = new Map(); // decade → stations
  function stations(decade) {
    if (!found.has(decade)) {
      found.set(decade, (async () => {
        const params = new URLSearchParams({ tagList: String(decade).slice(2) + "s", order: "votes", reverse: "true", hidebroken: "true", limit: "20" });
        for (const base of MIRRORS) {
          try {
            const res = await fetch(`${base}/json/stations/search?${params}`, { signal: AbortSignal.timeout(4000) });
            if (res.ok) {
              // stations named for this decade first; mixed "70s 80s 90s" ones last
              const tag = String(decade).slice(2);
              const rank = (s) => {
                const named = (s.name.match(/[5-9]0(?=['’]?s)/gi) || []);
                return !named.length ? 1 : !named.includes(tag) ? 3 : named.length === 1 ? 0 : 2;
              };
              return (await res.json()).filter((s) => s.url_resolved && s.url_resolved.startsWith("https")).sort((a, b) => rank(a) - rank(b));
            }
          } catch (err) { console.warn("Mirror failed:", base, err.message); }
        }
        found.delete(decade); // try again next time
        return [];
      })());
    }
    return found.get(decade);
  }

  const audio = new Audio();
  let who = "", playing = false, request = 0;

  function show(on, detail) {
    playing = on;
    bar.classList.toggle("pp-on", on);
    toggle.innerHTML = on ? "<svg class='ico ic-pause' viewBox='0 0 24 24' aria-hidden='true'><rect x='6' y='5' width='4' height='14' rx='1' fill='currentColor'/><rect x='14' y='5' width='4' height='14' rx='1' fill='currentColor'/></svg>" : "<svg class='ico ic-play' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 4.5v15L19.5 12z' fill='currentColor'/></svg>";
    toggle.setAttribute("aria-label", on ? "Pause" : "Play");
    if (detail) sub.textContent = detail;
  }

  // true once the music is really playing; gives up on a silent station
  function attempt(url) {
    audio.src = url;
    return new Promise((resolve) => {
      const give = setTimeout(() => resolve(false), 6000);
      audio.play().then(() => { clearTimeout(give); resolve(true); }, () => { clearTimeout(give); resolve(false); });
    });
  }

  async function play(id) {
    const listener = ML.listeners().find((l) => l.id === id);
    if (!listener) return;
    const decade = ML.goldenYears(listener.birth).decade, mine = ++request;
    who = id;
    audio.pause();
    audio.loop = false;
    audio.volume = ML.settings().softVolume / 100;
    bar.hidden = false;
    title.textContent = `${listener.name} · the ${decade}s`;
    show(true, "Finding a song…");
    const list = await stations(decade);
    for (const station of list.slice(0, 4)) {
      if (mine !== request) return;
      if (await attempt(station.url_resolved)) {
        if (mine === request) show(true, station.name.trim());
        return;
      }
    }
    if (mine !== request) return;
    audio.loop = true;
    const ok = await attempt(audio.canPlayType("audio/ogg; codecs=opus") ? "audio/hero-music.ogg" : "audio/hero-music.mp3");
    if (mine === request) show(ok, ok ? "Radio unavailable — playing our own tune" : "Could not play — press play to try again");
  }

  function pause() {
    request++;
    audio.pause();
    show(false, "Paused");
  }
  function close() {
    pause();
    who = "";
    bar.hidden = true;
  }

  // a portrait: play that person's music
  frames.addEventListener("click", (e) => {
    const frame = e.target.closest(".frame-btn[data-id]");
    if (!frame || (playing && frame.dataset.id === who)) return;
    play(frame.dataset.id);
  });
  toggle.addEventListener("click", () => (playing ? pause() : play(who)));
  bar.querySelector(".pp-close").addEventListener("click", close);
  // stop if that listener is deleted
  new MutationObserver(() => { if (who && !ML.listeners().some((l) => l.id === who)) close(); }).observe(frames, { childList: true });
})();
