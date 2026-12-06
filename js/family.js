/* =========================================================
   Family page
   - Web Storage API: listener cards + current listener
   - Golden years (plain JavaScript): birth year + 15 → + 30
   - View Transition API: switching listener animates gently
   ========================================================= */

const $ = (s) => document.querySelector(s);
const GENRES = ["Soul", "Film songs", "Jazz", "Pop", "Rock", "Folk", "Classical"];
let selected = ML.currentListener().id;

function esc(t) { return String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

function renderFrames() {
  const list = ML.listeners();
  $("#frames").innerHTML = list.map(l => {
    const gy = ML.goldenYears(l.birth);
    return `<button class="frame-btn" data-id="${esc(l.id)}" aria-pressed="${l.id === selected}">
      <div class="pic">${l.photo ? `<img src="${esc(l.photo)}" alt="Young photo of ${esc(l.name)}">` : `<span style="display:grid;place-items:center;height:100%;font-family:var(--font-script);font-size:2.4rem;color:var(--burgundy);background:var(--cream);border-radius:inherit">${esc(l.name[0] || "?")}</span>`}</div>
      <span class="plaque"><b>${esc(l.name)}</b><small>BORN ${l.birth} · THE ${gy.decade}S</small></span>
      ${l.id === selected ? '<p class="tag on" style="margin-top:12px">&#9834; NOW LISTENING</p>' : ""}
    </button>`;
  }).join("") + `<button class="frame-btn add" id="add"><div class="pic">+ add a listener</div></button>`;
}

function renderCard() {
  const list = ML.listeners();
  const l = list.find(x => x.id === selected) || list[0];
  const i = list.indexOf(l);
  $("#card-title").textContent = l.name;
  $("#card-no").textContent = "No. " + String(i + 1).padStart(2, "0");
  $("#c-name").value = l.name;
  $("#c-birth").value = l.birth;
  $("#c-from").value = l.from || "";
  $("#c-lang").value = l.language || "";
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
  const st = $("#stamp"); st.classList.add("pop"); setTimeout(() => st.classList.remove("pop"), 250);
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
    $("#c-name").focus(); $("#c-name").select();
    return;
  }
  const b = e.target.closest("[data-id]");
  if (b) select(b.dataset.id);
});

$("#c-loves").addEventListener("click", e => {
  const b = e.target.closest("[data-g]");
  if (b) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
});
$("#c-birth").addEventListener("input", updateStamp);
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
