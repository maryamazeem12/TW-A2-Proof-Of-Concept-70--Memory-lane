/* =========================================================
   Memory Lane — Radio page
   APIs used here:
   - Radio Browser API (external): real stations by decade + genre
   - Screen Wake Lock API (main): screen stays on while music plays
   - Web Audio API: visualiser ring + gentle volume fade-in
   - View Transition API: smooth decade changes
   - Web Storage API: favourites, last decade, now playing
   ========================================================= */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const state = {
  decade: 1960,
  genre: "",
  query: "",
  stations: [],
  index: -1,
  playing: false
};

/* ---------- Status pills ---------- */
function pill(id, text, cls) {
  const el = $(id);
  el.textContent = text;
  el.className = "status-pill" + (cls ? " " + cls : "");
}

/* =========================================================
   1. Radio Browser API (external)
   Free, open directory — no API key. Several mirror servers,
   so if one fails we try the next.
   ========================================================= */
// Adapted from: "API.radio-browser.info docs" — https://api.radio-browser.info/ (station search endpoint and server mirrors)
const MIRRORS = ["https://de1.api.radio-browser.info", "https://nl1.api.radio-browser.info", "https://at1.api.radio-browser.info"];

async function fetchStations({ decade, genre, query }) {
  const tag = String(decade).slice(2) + "s"; // 1960 → "60s"
  const params = new URLSearchParams({
    tagList: genre ? `${tag},${genre}` : tag,
    order: "votes", reverse: "true", hidebroken: "true", limit: "40"
  });
  if (query) params.set("name", query);

  for (const base of MIRRORS) {
    try {
      const res = await fetch(`${base}/json/stations/search?${params}`);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      // The page is https, so only https streams can play (no mixed content)
      return data.filter(s => s.url_resolved && s.url_resolved.startsWith("https"))
                 .filter((s, i, arr) => arr.findIndex(x => x.name.trim() === s.name.trim()) === i)
                 .slice(0, 9);
    } catch (err) {
      console.warn("Mirror failed:", base, err.message);
    }
  }
  throw new Error("All Radio Browser servers are unreachable");
}

async function loadStations() {
  const list = $("#stations");
  list.innerHTML = '<li class="msg">Tuning in to the ' + state.decade + 's…</li>';
  pill("#pill-radio", "Radio Browser · loading…");
  try {
    let stations = await fetchStations(state);
    // If a genre is too narrow, fall back to the whole decade
    if (!stations.length && (state.genre || state.query)) {
      stations = await fetchStations({ decade: state.decade });
      if (stations.length) list.dataset.note = "No exact match — showing all " + state.decade + "s stations.";
    } else { delete list.dataset.note; }
    state.stations = stations;
    state.index = -1;
    renderStations();
    warmUp();
    pill("#pill-radio", "Radio Browser · " + stations.length + " stations", stations.length ? "ok" : "warn");
  } catch (err) {
    state.stations = [];
    list.innerHTML = '<li class="msg">Sorry — the radio directory could not be reached. Check your internet connection and try again.</li>';
    pill("#pill-radio", "Radio Browser · offline", "warn");
  }
}

/* ---------- Render ---------- */
const favourites = () => ML.get("favourites", []);
const isFav = (id) => favourites().some(f => f.id === id);

const LABELS = ["#7B1E24", "#E3B86B", "#C77B7B", "#5C6638", "#B8893E", "#8A3A50"];
function renderStations() {
  const list = $("#stations");
  $("#drawer-count").textContent = "· " + state.stations.length + " stations";
  if (!state.stations.length) { list.innerHTML = '<li class="msg">No stations found for this decade yet — try another genre.</li>'; return; }
  list.innerHTML = (list.dataset.note ? `<li class="msg">${list.dataset.note}</li>` : "") +
    state.stations.map((s, i) => `
      <li class="station ${i === state.index ? "is-playing" : ""}">
        <button class="disc vinyl" data-play="${i}" style="--c:${LABELS[i % LABELS.length]}" aria-label="Play ${escapeHtml(s.name)}"></button>
        <strong>${escapeHtml(s.name.trim())}</strong>
        <small>${escapeHtml(s.country || "Online")}</small>
        <div class="acts">
          <button class="p" data-play="${i}" aria-label="${i === state.index && state.playing ? "Pause" : "Play"} ${escapeHtml(s.name)}">${i === state.index && state.playing ? "<svg class='ico ic-pause' viewBox='0 0 24 24' aria-hidden='true'><rect x='6' y='5' width='4' height='14' rx='1' fill='currentColor'/><rect x='14' y='5' width='4' height='14' rx='1' fill='currentColor'/></svg>" : "<svg class='ico ic-play' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 4.5v15L19.5 12z' fill='currentColor'/></svg>"}</button>
          <button class="heart" data-fav="${i}" aria-pressed="${isFav(s.stationuuid)}" aria-label="Save ${escapeHtml(s.name)} to favourites">${isFav(s.stationuuid) ? "&#9829;" : "&#9825;"}</button>
        </div>
      </li>`).join("");
}

function escapeHtml(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

function setDecade(decade, { load = true } = {}) {
  state.decade = Number(decade);
  ML.set("lastDecade", state.decade);
  // View Transition API: the title, record and shelf animate gently
  ML.transition(() => {
    $("#decade-label").textContent = state.decade + "s";
    $("#drawer-decade").textContent = state.decade + "s";
    $$("[data-decade]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.decade) === state.decade)));
    const idx = [1950, 1960, 1970, 1980, 1990].indexOf(state.decade);
    $("#drawer").style.setProperty("--pointer", (8 + idx * 20) + "%");
  });
  if (load) loadStations();
}

/* =========================================================
   2. Playback + Web Audio API
   Many radio streams do not allow CORS. Web Audio can only
   read CORS-enabled audio, so we try that first and fall back
   to plain playback (music still plays, visualiser goes idle).

   To start instantly, the stations you are likely to press
   next are already playing silently. Pressing one just turns
   its sound on.
   ========================================================= */
let audio = null;           // the station you can hear
let stopNotes = null;
let ctx = null, analyser = null, gain = null, webAudioLive = false;
let muted = false;
let request = 0;            // the newest press wins
let loadedUrl = "";         // the stream that is ready to resume
const noCors = new Set();   // streams that only work as plain audio
const decks = new Map();    // url → a station that is loading or ready

function setupWebAudio() {
  if (ctx) return true;
  // Adapted from: "Visualizations with Web Audio API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API (AnalyserNode for the live level meter)
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;                                   // Detect
  ctx = new AC();                                          // Set up
  analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  gain = ctx.createGain();
  gain.connect(analyser); analyser.connect(ctx.destination);
  return true;
}

// One silent audio element; resolves true once the stream is really playing
function silentPlayer(url, cors) {
  const el = new Audio();
  if (cors) el.crossOrigin = "anonymous";
  el.muted = true;
  el.preload = "auto";
  el.src = url;
  // Also follow changes made outside the page, such as keyboard media keys
  el.addEventListener("playing", () => { if (el === audio && loadedUrl && !el.paused) showPlaying(true); });
  el.addEventListener("pause", () => { if (el === audio && loadedUrl && el.paused && state.playing) showPlaying(false); });
  return { el, ok: el.play().then(() => true, () => false) };
}

function unload(el) { el.pause(); el.removeAttribute("src"); el.load(); }

function openDeck(url) {
  let deck = decks.get(url);
  if (deck && !(deck.el && (deck.el.error || deck.el.ended))) return deck;
  if (deck) closeDeck(deck);
  deck = { url, el: null, cors: false, source: null, closed: false };
  decks.set(url, deck);

  const canAnalyse = !noCors.has(url) && !!(window.AudioContext || window.webkitAudioContext);
  deck.players = [];

  deck.ready = new Promise((resolve) => {
    let done = false;
    const pick = (player, cors) => {
      if (done) return;
      done = true;
      deck.players.forEach(p => { if (p !== player) unload(p.el); });
      if (deck.closed) { if (player) unload(player.el); return resolve(false); }
      if (!player) { decks.delete(url); return resolve(false); }
      deck.el = player.el; deck.cors = cors;
      resolve(true);
    };
    let waFailed = !canAnalyse, plain = null;
    const startPlain = () => {
      if (done || plain || deck.closed) return;
      plain = silentPlayer(url, false);
      deck.players.push(plain);
      plain.ok.then(ok => { if (ok) pick(plain, false); else if (waFailed) pick(null); });
    };
    if (!canAnalyse) { startPlain(); return; }
    // Attempt 1: CORS-enabled stream → Web Audio visualiser works
    const wa = silentPlayer(url, true);
    deck.players.push(wa);
    wa.ok.then(ok => {
      if (ok) return pick(wa, true);
      waFailed = true;
      if (done || deck.closed) return;
      noCors.add(url);
      // Attempt 2: plain playback (stream does not allow CORS)
      if (plain) plain.ok.then(fine => { if (!fine) pick(null); });
      else startPlain();
    });
    setTimeout(startPlain, 4000); // don't wait forever on the first attempt
  });
  return deck;
}

function closeDeck(deck) {
  deck.closed = true;
  decks.delete(deck.url);
  deck.players.forEach(p => unload(p.el));
  if (deck.source) deck.source.disconnect();
}

// Get the likely next presses ready: this station, the next and the previous
function warmUp() {
  const n = state.stations.length;
  if (!n || document.hidden || (navigator.connection && navigator.connection.saveData)) return;
  const i = Math.max(0, state.index);
  const wanted = new Set([i, (i + 1) % n, (i - 1 + n) % n].map(k => state.stations[k].url_resolved));
  decks.forEach(deck => { if (!wanted.has(deck.url) && !(audio && deck.el === audio)) closeDeck(deck); });
  wanted.forEach(openDeck);
}

// Silent stations are dropped while the page is in the background, to save data
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) { warmUp(); return; }
  decks.forEach(deck => { if (!(audio && deck.el === audio)) closeDeck(deck); });
});

function targetVolume() { return Number($("#volume").value) / 100; }

// Tiny fade-in: the music is heard straight away but doesn't click
let fadeTimer = null;
function fadeIn() {
  const seconds = ML.settings().transitions ? 0.12 : 0.05;
  clearInterval(fadeTimer);
  if (webAudioLive) {
    audio.volume = 1;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(targetVolume(), ctx.currentTime + seconds);
  } else {
    const el = audio, steps = 4, goal = targetVolume();
    let i = 0;
    el.volume = goal / steps;
    fadeTimer = setInterval(() => { i++; el.volume = Math.min(goal, goal * i / steps); if (i >= steps) clearInterval(fadeTimer); }, seconds * 1000 / steps);
  }
}

// Buttons and record react the moment you press, without waiting for the stream
function showPlaying(on) {
  const changed = state.playing !== on;
  state.playing = on;
  $("#turntable").classList.toggle("playing", on);
  $("#play").innerHTML = on ? "<svg class='ico ic-pause' viewBox='0 0 24 24' aria-hidden='true'><rect x='6' y='5' width='4' height='14' rx='1' fill='currentColor'/><rect x='14' y='5' width='4' height='14' rx='1' fill='currentColor'/></svg>" : "<svg class='ico ic-play' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 4.5v15L19.5 12z' fill='currentColor'/></svg>";
  $("#play").setAttribute("aria-label", on ? "Pause" : "Play");
  if (changed) {
    if (on) ML.wake.request(); // keep the screen on while music plays
    else ML.wake.release();
  }
  if (on && !stopNotes && window.MLNotes) stopNotes = MLNotes($("#turntable"));
  if (!on && stopNotes) { stopNotes(); stopNotes = null; }
  renderStations();
}

function setTuning(on) { $("#turntable").classList.toggle("tuning", on); }

async function playIndex(i) {
  const s = state.stations[i];
  if (!s) return;
  const mine = ++request;
  const url = s.url_resolved;
  state.index = i;
  loadedUrl = "";
  clearInterval(fadeTimer);
  if (audio) audio.muted = true;
  webAudioLive = false;
  setupWebAudio();
  if (ctx && ctx.state === "suspended") ctx.resume();

  $("#now-name").textContent = s.name.trim();
  $("#fav-now").setAttribute("aria-pressed", String(isFav(s.stationuuid)));
  $("#fav-now").innerHTML = isFav(s.stationuuid) ? "&#9829;" : "&#9825;";

  const deck = openDeck(url);
  if (!deck.el) {
    // Not loaded yet, so show that we are connecting
    $("#now-meta").textContent = "TUNING IN…";
    setTuning(true);
    showPlaying(true);
    const ok = await deck.ready;
    if (mine !== request) return; // another button was pressed meanwhile
    if (!ok) {
      setTuning(false);
      showPlaying(false);
      $("#now-name").textContent = "This station isn't broadcasting right now";
      $("#now-meta").textContent = "Try the next one →";
      return;
    }
  }

  audio = deck.el;
  webAudioLive = deck.cors && !!ctx;
  if (webAudioLive && !deck.source) {
    deck.source = ctx.createMediaElementSource(audio);
    deck.source.connect(gain);
  }
  fadeIn();
  audio.muted = muted;
  loadedUrl = url;
  if (audio.paused) audio.play().catch(() => {});
  setTuning(false);
  pill("#pill-audio", webAudioLive ? "Web Audio · visualiser live" : "Web Audio · basic mode (stream blocks analysis)", webAudioLive ? "ok" : "warn");
  ML.set("nowPlaying", { name: s.name.trim(), decade: state.decade });
  $("#now-meta").textContent = ((s.country || "Online") + " · " + (s.tags || "").split(",").slice(0, 3).join(" · ")).toUpperCase();
  showPlaying(true);
  setTimeout(() => { if (mine === request) warmUp(); }, 600);
}

function stopPlaying() {
  request++; // cancels a station that is still tuning in
  clearInterval(fadeTimer);
  if (audio) audio.pause();
  setTuning(false);
  if ($("#now-meta").textContent === "TUNING IN…") $("#now-meta").textContent = "PRESS PLAY TO START";
  showPlaying(false);
}

function resumePlaying() {
  const s = state.stations[state.index];
  if (!s) { playIndex(0); return; }
  if (!audio || loadedUrl !== s.url_resolved) { playIndex(state.index); return; }
  showPlaying(true);
  if (ctx && ctx.state === "suspended") ctx.resume();
  if (!webAudioLive) audio.volume = targetVolume();
  audio.muted = muted;
  audio.play().catch(() => { const d = decks.get(loadedUrl); if (d) closeDeck(d); playIndex(state.index); });
}

/* ---------- Screen Wake Lock status on this page ---------- */
ML.wake.onChange((st, detail) => {
  const ok = st === "active";
  pill("#pill-wake", "Screen Wake Lock · " + ML.wakeText(st, detail), ok ? "ok" : (st === "released" ? "" : "warn"));
});
if (!ML.wake.supported) pill("#pill-wake", "Screen Wake Lock · not supported in this browser", "warn");
else if (!ML.wake.secure) pill("#pill-wake", "Screen Wake Lock · needs https or localhost", "warn");

/* ---------- Visualiser (canvas ring around the record) ---------- */
const canvas = $("#visualiser"), g2 = canvas.getContext("2d");
const bins = new Uint8Array(128);
function draw(t) {
  const W = canvas.width, C = W / 2, R = W * 0.36, BARS = 96;
  g2.clearRect(0, 0, W, W);
  if (webAudioLive && state.playing) analyser.getByteFrequencyData(bins);
  for (let i = 0; i < BARS; i++) {
    let v;
    if (webAudioLive && state.playing) v = bins[i % 64] / 255;
    else if (state.playing) v = 0.25 + 0.2 * Math.sin(t / 300 + i * 0.5) * Math.sin(t / 700 + i); // gentle idle
    else v = 0.06;
    const a = (i / BARS) * Math.PI * 2, len = 10 + v * W * 0.12;
    g2.strokeStyle = `rgba(227,184,107,${0.35 + v * 0.65})`;
    g2.lineWidth = 6; g2.lineCap = "round";
    g2.beginPath();
    g2.moveTo(C + Math.cos(a) * R, C + Math.sin(a) * R);
    g2.lineTo(C + Math.cos(a) * (R + len), C + Math.sin(a) * (R + len));
    g2.stroke();
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

/* ---------- Controls ---------- */
$("#play").addEventListener("click", () => {
  if (state.playing) stopPlaying(); else resumePlaying();
});
$("#next").addEventListener("click", () => state.stations.length && playIndex((state.index + 1) % state.stations.length));
$("#prev").addEventListener("click", () => state.stations.length && playIndex((state.index - 1 + state.stations.length) % state.stations.length));
$("#volume").addEventListener("input", () => {
  const v = targetVolume();
  if (webAudioLive) gain.gain.setTargetAtTime(v, ctx.currentTime, 0.2); else if (audio) audio.volume = v;
  ML.saveSettings({ softVolume: Number($("#volume").value) });
});

["pointerover", "pointerdown"].forEach(type => $("#stations").addEventListener(type, (e) => {
  const p = e.target.closest("[data-play]");
  const s = p && state.stations[Number(p.dataset.play)];
  if (s) openDeck(s.url_resolved);
}));

$("#stations").addEventListener("click", (e) => {
  const p = e.target.closest("[data-play]"), f = e.target.closest("[data-fav]");
  if (p) {
    const i = Number(p.dataset.play);
    if (i !== state.index) playIndex(i); else if (state.playing) stopPlaying(); else resumePlaying();
  }
  if (f) toggleFav(state.stations[Number(f.dataset.fav)]);
});
$("#fav-now").addEventListener("click", () => state.index >= 0 && toggleFav(state.stations[state.index]));

$$("[data-decade]").forEach(b => b.addEventListener("click", () => setDecade(b.dataset.decade)));
$$("#genres .chip").forEach(c => c.addEventListener("click", () => {
  $$("#genres .chip").forEach(x => x.setAttribute("aria-pressed", String(x === c)));
  state.genre = c.dataset.genre;
  loadStations();
}));
$("#search-form").addEventListener("submit", (e) => { e.preventDefault(); state.query = $("#search").value.trim(); loadStations(); });

/* =========================================================
   3. Favourites (Web Storage API)
   ========================================================= */
function toggleFav(s) {
  if (!s) return;
  if (!ML.settings().remember) { alert("Favourites are switched off in Settings."); return; }
  let list = favourites();
  if (list.some(f => f.id === s.stationuuid)) list = list.filter(f => f.id !== s.stationuuid);
  else list.push({ id: s.stationuuid, name: s.name.trim(), url: s.url_resolved, decade: state.decade, tags: s.tags, country: s.country });
  ML.set("favourites", list);
  ML.transition(() => { renderStations(); renderCrate(); });
  if (state.index >= 0) {
    const on = isFav(state.stations[state.index].stationuuid);
    $("#fav-now").setAttribute("aria-pressed", String(on)); $("#fav-now").innerHTML = on ? "&#9829;" : "&#9825;";
  }
}

function renderCrate() {
  const list = favourites();
  $("#crate-count").textContent = list.length + " favourite station" + (list.length === 1 ? "" : "s");
  $("#crate").innerHTML = list.map((f, i) => `
    <button class="crate-item" data-crate="${i}" aria-label="Play ${escapeHtml(f.name)}">
      <span>${escapeHtml(f.name)}<small>${f.decade}s · ${escapeHtml((f.tags || "").split(",")[0] || "radio")}</small></span>
    </button>`).join("") + '<span class="crate-add">+ save a<br>station</span>';
}
$("#crate").addEventListener("click", (e) => {
  const b = e.target.closest("[data-crate]");
  if (!b) return;
  const f = favourites()[Number(b.dataset.crate)];
  // Turn the favourite into a station object and play it
  state.stations = [{ name: f.name, url_resolved: f.url, stationuuid: f.id, tags: f.tags, country: f.country }, ...state.stations.filter(s => s.stationuuid !== f.id)];
  setDecade(f.decade, { load: false });
  playIndex(0);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================================================
   4. Golden years timeline (current listener)
   ========================================================= */
function renderTimeline(birthOverride) {
  const l = ML.currentListener();
  const birth = Number(birthOverride || l.birth);
  const gy = ML.goldenYears(birth);
  const pct = (y) => Math.max(0, Math.min(100, (y - 1920) / 80 * 100));
  $("#birth").value = birth;
  $("#gy-range").textContent = `${gy.start} – ${gy.end}.`;
  $("#tl-band").style.left = pct(gy.start) + "%";
  $("#tl-band").style.width = (pct(gy.end) - pct(gy.start)) + "%";
  $("#tl-pin").style.left = Math.max(3, Math.min(92, pct(birth))) + "%";
  $("#tl-born").textContent = "Born · " + birth;
  if (l.photo) $("#tl-photo").src = l.photo;
  $("#tl-decade").textContent = gy.decade + "s";
  $("#tl-tune").textContent = `Tune to the ${gy.decade}s`;
  $("#tl-tune").onclick = () => { setDecade(gy.decade); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return gy;
}
// Typing a birth year updates the current listener's card (Web Storage)
$("#birth").addEventListener("change", () => {
  const y = Number($("#birth").value);
  if (!y || y < 1920 || y > 2010) return;
  const cur = ML.currentListener();
  ML.saveListeners(ML.listeners().map(l => l.id === cur.id ? { ...l, birth: y } : l));
  renderTimeline(y);
});
$("#mute").addEventListener("click", () => {
  const m = muted = !muted;
  if (audio) audio.muted = m;
  /* speaker line icon; when muted the sound waves become a small cross */
  $("#mute").innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/>' +
    (m ? '<path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
       : '<path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>') + "</svg>";
  $("#mute").setAttribute("aria-pressed", String(m));
});

/* ---------- Start ---------- */
$("#volume").value = ML.settings().softVolume;
renderCrate();
const gy = renderTimeline();
const fromUrl = Number(new URLSearchParams(location.search).get("decade"));
setDecade([1950, 1960, 1970, 1980, 1990].includes(fromUrl) ? fromUrl : (ML.get("lastDecade", gy.decade)));
