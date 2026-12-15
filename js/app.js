/* =========================================================
   Memory Lane — shared code used on every page
   - Web Storage API: saves settings, listeners, diary, favourites
   - Screen Wake Lock API: shared manager (main MDN API)
   - View Transition API: helper for gentle animated updates
   ========================================================= */

const ML = (() => {
  /* ---------- Web Storage (localStorage) ---------- */
  // Detect: localStorage can be blocked (private mode, browser settings)
  const storageOK = (() => {
    // Adapted from: "Using the Web Storage API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API (storage check + saving settings)
    try { localStorage.setItem("__ml", "1"); localStorage.removeItem("__ml"); return true; }
    catch (e) { return false; }
  })();
  const memory = {}; // fallback if storage is blocked

  function get(key, fallback) {
    try {
      const raw = storageOK ? localStorage.getItem("ml-" + key) : memory[key];
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function set(key, value) {
    const raw = JSON.stringify(value);
    try { storageOK ? localStorage.setItem("ml-" + key, raw) : (memory[key] = raw); return true; }
    catch (e) { console.warn("Could not save", key, e); return false; } // e.g. storage full
  }
  function clearAll() {
    if (!storageOK) return;
    Object.keys(localStorage).filter(k => k.startsWith("ml-")).forEach(k => localStorage.removeItem(k));
  }

  /* ---------- Settings ---------- */
  const DEFAULT_SETTINGS = { wakeLock: true, textSize: "M", transitions: true, softVolume: 70, contrast: false, remember: true };
  function settings() { return { ...DEFAULT_SETTINGS, ...get("settings", {}) }; }
  function saveSettings(patch) { const s = { ...settings(), ...patch }; set("settings", s); applySettings(s); return s; }
  function applySettings(s = settings()) {
    const root = document.documentElement;
    root.dataset.text = s.textSize;
    root.classList.toggle("high-contrast", !!s.contrast);
    root.classList.toggle("no-motion", !s.transitions);
  }

  /* ---------- Listeners + Golden years ---------- */
  const DEFAULT_LISTENERS = [
    { id: "grandma", name: "Grandma", birth: 1948, from: "Lahore", loves: ["Soul", "Film songs"], language: "English", photo: "images/portrait-grandma.jpg" },
    { id: "grandpa", name: "Grandpa", birth: 1938, from: "Manchester", loves: ["Jazz"], language: "English", photo: "images/portrait-grandpa.jpg" },
    { id: "mum", name: "Mum", birth: 1969, from: "London", loves: ["Pop"], language: "English", photo: "images/portrait-mum.jpg" }
  ];
  function listeners() { return get("listeners", DEFAULT_LISTENERS); }
  function saveListeners(list) { set("listeners", list); }
  function currentListener() {
    const list = listeners();
    return list.find(l => l.id === get("current", "grandma")) || list[0];
  }
  // Plain JavaScript (not an API): songs heard aged 15–30 stay with us the longest
  function goldenYears(birth) {
    const start = Number(birth) + 15, end = Number(birth) + 30;
    let decade = Math.floor((start + 5) / 10) * 10;
    decade = Math.min(1990, Math.max(1950, decade)); // the radio covers 1950s–1990s
    return { start, end, decade };
  }

  /* ---------- View Transition API helper ---------- */
  function transition(update) {
    // Detect support + respect the "Gentle fades" setting
    // Adapted from: "View Transition API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API (page/theme change wrapped in a view transition)
    if (!document.startViewTransition || !settings().transitions) { update(); return; }
    document.startViewTransition(update);
  }

  // Adapted from: "Screen Wake Lock API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API (requesting and re-acquiring the screen wake lock)
  /* ---------- Screen Wake Lock API (main MDN API) ---------- */
  const wake = {
    supported: "wakeLock" in navigator,           // Step 1: Detect
    secure: window.isSecureContext,               // needs https or localhost
    sentinel: null,
    wanted: false,
    listeners: [],
    onChange(fn) { this.listeners.push(fn); },
    emit(state, detail) { this.listeners.forEach(fn => fn(state, detail)); },

    async request() {                             // Step 3: Ask
      this.wanted = true;
      if (!settings().wakeLock) { this.emit("off"); return; }
      if (!this.secure) { this.emit("insecure"); return; }
      if (!this.supported) { this.emit("unsupported"); return; }
      try {
        this.sentinel = await navigator.wakeLock.request("screen");
        this.sentinel.addEventListener("release", () => {  // Step 4: Handle release
          this.sentinel = null;
          this.emit(this.wanted ? "paused" : "released");
        });
        this.emit("active");                      // Step 5: Update the page
      } catch (err) {                             // Step 4: Handle errors (e.g. low battery)
        this.emit("error", err.message);
      }
    },
    async release() {
      this.wanted = false;
      if (this.sentinel) { await this.sentinel.release(); this.sentinel = null; }
      this.emit("released");
    }
  };
  // The browser releases the lock when the tab is hidden — ask again when it comes back
  document.addEventListener("visibilitychange", () => {
    if (wake.wanted && document.visibilityState === "visible" && !wake.sentinel) wake.request();
  });

  function wakeText(state, detail) {
    return {
      active: "Screen will stay awake",
      paused: "Screen lock paused — tab hidden",
      released: "Screen may sleep",
      off: "Keep-awake is switched off in Settings",
      insecure: "Needs https or localhost",
      unsupported: "Wake Lock not supported in this browser",
      error: "Could not keep screen awake" + (detail ? " (" + detail + ")" : "")
    }[state] || state;
  }

  /* ---------- Animation engine ---------- */
  // Split headings into words so each word can rise in one after another
  function splitWords(root) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !["INPUT", "LABEL", "BUTTON", "SVG"].includes(n.tagName.toUpperCase())) {
          walk(n);
        }
      });
    };
    walk(root);
  }
  let observer = null;
  function reveal(scope = document) {
    const items = scope.querySelectorAll("[data-reveal]:not(.is-in), .split:not(.is-in)");
    if (!("IntersectionObserver" in window)) { items.forEach(el => el.classList.add("is-in")); return; }
    // Adapted from: "Intersection Observer API - Web APIs | MDN" — https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API (scroll reveal)
    observer = observer || new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); observer.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(el => observer.observe(el));
  }

  /* ---------- Page setup ---------- */
  applySettings();
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-split]").forEach(splitWords);
    reveal();
    // Gold scroll-progress bar at the top of the page
    const bar = document.querySelector(".scroll-progress");
    if (bar) {
      const update = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      };
      addEventListener("scroll", update, { passive: true }); update();
    }
    // Mark the current page in the navigation
    const page = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".main-nav a, .gear-btn").forEach(a => {
      if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
    });
    // Phone menu: the hamburger button opens and closes the navigation
    const tg = document.getElementById("nav-toggle"), nav = document.getElementById("main-nav");
    if (tg && nav) {
      const set = (open) => { document.body.classList.toggle("nav-open", open); tg.setAttribute("aria-expanded", String(open)); tg.setAttribute("aria-label", open ? "Close the menu" : "Open the menu"); };
      tg.addEventListener("click", () => set(!document.body.classList.contains("nav-open")));
      nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
      matchMedia("(min-width: 821px)").addEventListener("change", () => set(false));
    }
    const yr = document.querySelector("[data-year]");
    if (yr) yr.textContent = new Date().getFullYear();
  });

  return { reveal, get, set, clearAll, storageOK, settings, saveSettings, applySettings, listeners, saveListeners, currentListener, goldenYears, transition, wake, wakeText };
})();
