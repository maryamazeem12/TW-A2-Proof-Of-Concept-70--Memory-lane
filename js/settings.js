/* =========================================================
   Settings page — the rotary comfort dial
   - Screen Wake Lock API (main): "Awake" setting + live test
   - View Transition API: "Fades" setting
   - Web Audio API: "Volume" setting (soft fade-in level)
   - Web Storage API: every setting is saved on the device
   ========================================================= */

const $ = (s) => document.querySelector(s);

const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  text: '<path d="M3 19L8.5 5l5.5 14M5 14.5h7M15 19l3-7.5 3 7.5M16 17h4"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  contrast: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  wave: '<path d="M3 10c3-5 6-5 9 0s6 5 9 0"/><path d="M3 16c3-4 6-4 9 0s6 4 9 0"/>'
};

// Six finger holes on the dial (angle from the top, clockwise)
const HOLES = [
  { key: "wakeLock", angle: -30, icon: "sun", label: "Awake", title: "Screen stays awake", api: "uses Screen Wake Lock", main: true, support: () => ("wakeLock" in navigator) ? (window.isSecureContext ? "Supported in this browser" : "Needs https or localhost") : "Not supported in this browser" },
  { key: "textSize", angle: 30, icon: "text", label: "Text size", title: "Big, clear text", api: "CSS · saved with Web Storage" },
  { key: "softVolume", angle: 90, icon: "vol", label: "Volume", title: "Soft volume", api: "uses Web Audio", support: () => (window.AudioContext || window.webkitAudioContext) ? "Supported in this browser" : "Not supported in this browser" },
  { key: "remember", angle: 150, icon: "heart", label: "Favourites", title: "Remember favourites", api: "uses Web Storage", support: () => ML.storageOK ? "Supported in this browser" : "Storage is blocked in this browser" },
  { key: "contrast", angle: -150, icon: "contrast", label: "Contrast", title: "High contrast", api: "stronger colours for tired eyes" },
  { key: "transitions", angle: -90, icon: "wave", label: "Fades", title: "Gentle fades", api: "uses View Transitions", support: () => document.startViewTransition ? "Supported in this browser" : "Not supported — pages change instantly" }
];

let selected = "wakeLock";

function tagText(h, s) {
  if (h.key === "textSize") return s.textSize;
  if (h.key === "softVolume") return s.softVolume + "%";
  return s[h.key] ? "ON" : "OFF";
}

function renderDial() {
  const s = ML.settings();
  const dial = $("#dial");
  dial.querySelectorAll(".hole").forEach(n => n.remove());
  HOLES.forEach(h => {
    const on = typeof s[h.key] === "boolean" ? s[h.key] : true;
    const b = document.createElement("button");
    b.className = "hole" + (on ? "" : " off") + (Math.abs(h.angle) > 90 ? " low" : "");
    b.style.setProperty("--a", h.angle + "deg");
    b.setAttribute("aria-pressed", String(h.key === selected));
    b.setAttribute("aria-label", `${h.title}: ${tagText(h, s)}`);
    b.innerHTML = `<span class="tag ${on ? "on" : ""}">${tagText(h, s)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[h.icon]}</svg>${h.label}`;
    b.addEventListener("click", () => { selected = h.key; ML.transition(render); });
    dial.appendChild(b);
  });
}

function renderCentre() {
  const s = ML.settings();
  const h = HOLES.find(x => x.key === selected);
  let control = "";
  if (typeof s[h.key] === "boolean") {
    control = `<button class="toggle" role="switch" aria-checked="${s[h.key]}" id="ctl" aria-label="${h.title}"></button>`;
  } else if (h.key === "textSize") {
    control = `<div class="seg" role="group" aria-label="Text size">${["S", "M", "L", "XL"].map(z => `<button aria-pressed="${s.textSize === z}" data-z="${z}">${z}</button>`).join("")}</div>`;
  } else if (h.key === "softVolume") {
    control = `<input type="range" min="10" max="100" value="${s.softVolume}" id="ctl" aria-label="Volume after fade-in">`;
  }
  $("#centre").innerHTML = `
    ${h.main ? '<span class="eyebrow" style="margin:0;color:var(--burgundy)">&#9733; Main API</span>' : ""}
    <h2>${h.title}</h2>
    <span class="api">${h.api}</span>
    ${control}
    <span class="support" id="support">${h.support ? h.support() : ""}</span>`;

  const ctl = $("#ctl");
  if (ctl && ctl.classList.contains("toggle")) {
    ctl.addEventListener("click", async () => {
      ML.saveSettings({ [h.key]: !s[h.key] });
      // Show the Wake Lock working right here when it is switched on
      if (h.key === "wakeLock") {
        if (!s.wakeLock) { await ML.wake.request(); } else { await ML.wake.release(); }
      }
      render();
    });
  }
  if (ctl && ctl.type === "range") ctl.addEventListener("change", () => { ML.saveSettings({ softVolume: Number(ctl.value) }); render(); });
  $("#centre").querySelectorAll("[data-z]").forEach(b => b.addEventListener("click", () => { ML.saveSettings({ textSize: b.dataset.z }); render(); }));
}

function renderSummary() {
  const s = ML.settings();
  const onCount = ["wakeLock", "transitions", "contrast", "remember"].filter(k => s[k]).length + 2;
  $("#summary").innerHTML = `<dd>TEXT SIZE · ${s.textSize}</dd><dd>VOLUME · ${s.softVolume}%</dd><dd>${onCount} OF 6 COMFORTS ON</dd>`;
  const l = ML.currentListener();
  $("#who-name").textContent = l.name; $("#who-name2").textContent = l.name;
  const img = $("#who-img");
  if (img) { img.hidden = !l.photo; if (l.photo) img.src = l.photo; }
}

function render() {
  renderDial(); renderCentre(); renderSummary();
  // Turn the dial's tick ring towards the chosen setting
  const h = HOLES.find(x => x.key === selected);
  $("#dial").style.setProperty("--dial-rot", h.angle + "deg");
}

ML.wake.onChange((state, detail) => {
  const el = $("#support");
  if (el && selected === "wakeLock") el.textContent = ML.wakeText(state, detail);
});

$("#clear").addEventListener("click", () => {
  if (!confirm("Delete all saved settings, listeners, favourites and diary memories on this device?")) return;
  ML.clearAll(); ML.applySettings(); render();
  alert("Everything has been cleared.");
});

// Curly phone cord: starts at the centre of the dial (hidden behind it) and curls out to the lower left
(function drawCord() {
  // The cord runs far off to the left (past the SVG box, which is allowed to overflow),
  // so it always reaches the edge of the screen, even on wide monitors.
  const pts = [], N = 4200, TURNS = 200;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = t * TURNS * Math.PI * 2;
    // cubic S-curve: dial centre (500,500) swings down, rises, then sags again towards (-2400,820)
    const u = 1 - t;
    const x = u ** 3 * 500 + 3 * u * u * t * 330 + 3 * u * t * t * -800 + t ** 3 * -2400;
    const y = u ** 3 * 500 + 3 * u * u * t * 1150 + 3 * u * t * t * 150 + t ** 3 * 820;
    pts.push(`${(x + 15 * Math.cos(a)).toFixed(1)} ${(y + 9 * Math.sin(a)).toFixed(1)}`);
  }
  document.getElementById("cordpath").setAttribute("d", "M" + pts.join(" L"));
})();

render();
