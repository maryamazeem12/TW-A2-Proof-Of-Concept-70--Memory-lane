/* =========================================================
   Family page
   - Web Storage API: listener cards + current listener
   - Golden years (plain JavaScript): birth year + 15 → + 30
   - View Transition API: switching listener animates gently
   ========================================================= */

const $ = (s) => document.querySelector(s);
const GENRES = ["Soul", "Film songs", "Jazz", "Pop"];
const SHAPES = ["oval", "gilt", "pill"];
let selected = ML.currentListener().id;

function esc(t) { return String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
const CORDS = '<svg class="cords" viewBox="0 0 140 70" fill="none" aria-hidden="true"><path d="M10 70 L70 4 L130 70" stroke="#A88A55" stroke-width="1.6"/><circle cx="70" cy="5" r="5" fill="#D9A93F"/></svg>';

function renderFrames() {
  const list = ML.listeners();
  $("#frames").innerHTML = list.map((l, i) => {
    const gy = ML.goldenYears(l.birth);
    const on = l.id === selected;
    return `<button class="frame-btn ${SHAPES[i % 3]}" data-id="${esc(l.id)}" aria-pressed="${on}" style="animation-delay:${-i * 2}s">
      ${CORDS}
      <div class="pic">${l.photo ? `<img src="${esc(l.photo)}" alt="Young photo of ${esc(l.name)}">` : `<span class="init">${esc(l.name[0] || "?")}</span>`}</div>
      ${on ? '<span class="now-ribbon">&#9834; NOW LISTENING</span>' : ""}
      <span class="plaque"><b>${esc(l.name)}</b><small>BORN ${l.birth} · THE ${gy.decade}S</small></span>
    </button>`;
  }).join("") + `<button class="frame-btn add" id="add">${CORDS}<div class="pic">+<br>add a listener</div></button>`;
}

function renderCard() {
  const list = ML.listeners();
  const l = list.find(x => x.id === selected) || list[0];
  $("#card-title").textContent = l.name;
  $("#card-no").textContent = "No. " + String(list.indexOf(l) + 1).padStart(2, "0");
  $("#c-name").value = l.name;
  $("#c-birth").value = l.birth;
  $("#c-from").value = l.from || "";
  $("#c-lang").value = l.language || "";
  $("#clip").hidden = !l.photo;
  if (l.photo) $("#clip-img").src = l.photo;
  $("#c-loves").innerHTML = GENRES.map(g => `<button type="button" class="chip olive" aria-pressed="${(l.loves || []).includes(g)}" data-g="${g}">${g}</button>`).join("");
  updateStamp();
}

function updateStamp() {
  const birth = Number($("#c-birth").value) || 1948;
  const gy = ML.goldenYears(birth);
  $("#s-decade").textContent = gy.decade + "s";
  $("#s-range").textContent = `${gy.start} — ${gy.end}`;
  $("#tune").textContent = `Tune to the ${gy.decade}s`;
  $("#tune").href = `radio.html?decade=${gy.decade}`;
  // Re-stamp animation every time the year changes
  const st = $("#stamp"); st.classList.remove("pop"); void st.offsetWidth; st.classList.add("pop");
}

function select(id) {
  selected = id;
  ML.set("current", id);
  ML.transition(() => { renderFrames(); renderCard(); });
}

$("#frames").addEventListener("click", e => {
  if (e.target.closest("#add")) {
    const list = ML.listeners();
    const id = "l" + Date.now();
    list.push({ id, name: "New listener", birth: 1955, from: "", loves: [], language: "English", photo: "" });
    ML.saveListeners(list);
    select(id);
    $("#card-form").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => { $("#c-name").focus(); $("#c-name").select(); }, 500);
    return;
  }
  const b = e.target.closest("[data-id]");
  if (b) select(b.dataset.id);
});

$("#c-loves").addEventListener("click", e => {
  const b = e.target.closest("[data-g]");
  if (b) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
});
$("#c-birth").addEventListener("change", updateStamp);
$("#minus").addEventListener("click", () => { $("#c-birth").value = Number($("#c-birth").value) - 1; updateStamp(); });
$("#plus").addEventListener("click", () => { $("#c-birth").value = Number($("#c-birth").value) + 1; updateStamp(); });

$("#card-form").addEventListener("submit", e => {
  e.preventDefault();
  const birth = Number($("#c-birth").value);
  if (!birth || birth < 1920 || birth > 2010) { $("#card-msg").textContent = "Please enter a birth year between 1920 and 2010."; return; }
  const list = ML.listeners().map(l => l.id !== selected ? l : {
    ...l, name: $("#c-name").value.trim() || l.name, birth, from: $("#c-from").value.trim(), language: $("#c-lang").value.trim(),
    loves: [...document.querySelectorAll("#c-loves [aria-pressed='true']")].map(b => b.dataset.g)
  });
  ML.saveListeners(list);
  $("#card-msg").textContent = "Card saved on this device.";
  if (window.MLCelebrate) { const r = $("#stamp").getBoundingClientRect(); MLCelebrate(r.left + r.width / 2, r.top + r.height / 2); }
  ML.transition(() => { renderFrames(); renderCard(); });
});

$("#remove").addEventListener("click", () => {
  const list = ML.listeners();
  if (list.length <= 1) { $("#card-msg").textContent = "Keep at least one listener."; return; }
  if (!confirm("Remove this listener?")) return;
  const rest = list.filter(l => l.id !== selected);
  ML.saveListeners(rest);
  select(rest[0].id);
});

renderFrames();
renderCard();
