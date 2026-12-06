/* =========================================================
   Memory Diary page
   - Web Storage API: diary entries saved in localStorage
   - View Transition API: new memories fade onto the wall
   - FileReader + canvas: shrink old photos before saving
   ========================================================= */

const $ = (s) => document.querySelector(s);
const DECADES = [1950, 1960, 1970, 1980, 1990];
const FEELINGS = ["Joyful", "Tearful", "Peaceful", "Laughing"];

const SAMPLE = [
  { id: "s1", who: "Grandma", decade: 1950, song: "Rock Around the Clock", text: "We danced until the band stopped playing.", feeling: "Joyful", photo: "images/mem-dance.jpg", caption: "First dance, 1957" },
  { id: "s2", who: "Grandpa", decade: 1950, song: "Unchained Melody", text: "The church bells and confetti — and that song in the hall afterwards.", feeling: "Tearful", photo: "images/mem-wedding.jpg", caption: "Our wedding day, 1958" },
  { id: "s3", who: "Grandma", decade: 1960, song: "My Girl", text: "Saturday nights we pushed the sofa back and danced in the living room.", feeling: "Laughing", photo: "images/mem-living.jpg", caption: "Saturday night, 1964" },
  { id: "s4", who: "Grandpa", decade: 1970, song: "Here Comes the Sun", text: "That little radio came everywhere with us.", feeling: "Peaceful", photo: "images/mem-picnic.jpg", caption: "Picnic radio, 1976" },
  { id: "s5", who: "Mum", decade: 1980, song: "Time After Time", text: "I was so nervous — Grandma sang along from the front row.", feeling: "Joyful", photo: "images/mem-concert.jpg", caption: "My school concert" },
  { id: "s6", who: "Mum", decade: 1990, song: "Wannabe", text: "Flour everywhere, radio on full blast.", feeling: "Laughing", photo: "images/mem-baking.jpg", caption: "Baking with Gran, 1996" }
];

function entries() { return ML.get("diary", SAMPLE); }
function save(list) { return ML.set("diary", list); }

const filters = { who: "All", decade: 0 };
const form = { who: ML.currentListener().name, decade: 1960, feeling: "Joyful", photo: null };

function esc(t) { return String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function chip(label, active, data) { return `<button type="button" class="chip" aria-pressed="${active}" ${data}>${esc(label)}</button>`; }

/* ---------- Memory wall ---------- */
function renderWall() {
  const list = entries().filter(e => (filters.who === "All" || e.who === filters.who) && (!filters.decade || e.decade === filters.decade));
  $("#wall").innerHTML = list.length ? list.map(e => `
    <article class="memory">
      <span class="peg" aria-hidden="true"></span>
      <span class="decade-tape">${e.decade}s</span>
      <figure class="polaroid">
        ${e.photo ? `<img src="${esc(e.photo)}" alt="Memory photo: ${esc(e.caption || e.text)}">` : `<div style="aspect-ratio:1;display:grid;place-items:center;background:var(--cream);font-family:var(--font-script);font-size:2rem;color:var(--burgundy)">${e.decade}s</div>`}
        <figcaption>${esc(e.caption || e.song || "A memory")}</figcaption>
        <small>${e.decade}s · ${esc(e.who)}</small>
      </figure>
      <div class="note-card">&ldquo;${esc(e.text)}&rdquo;
        <div class="row"><span>&#9834; ${esc(e.song || "—")} · ${esc(e.feeling)}</span><button class="del" data-del="${esc(e.id)}" aria-label="Delete this memory">Delete</button></div>
      </div>
    </article>`).join("") : '<p class="note" style="color:var(--cream)">No memories here yet — add the first one below.</p>';
  const all = entries();
  $("#stats").textContent = `${all.length} memories · ${new Set(all.map(e => e.who)).size} storytellers · ${new Set(all.map(e => e.decade)).size} decades · saved privately on this device`;
}

function renderFilters() {
  const people = ["All", ...new Set([...ML.listeners().map(l => l.name), ...entries().map(e => e.who)])];
  $("#filter-who").innerHTML = people.map(p => chip(p, filters.who === p, `data-who="${esc(p)}"`)).join("");
  $("#filter-decade").innerHTML = [0, ...DECADES].map(d => chip(d ? d + "s" : "All decades", filters.decade === d, `data-dec="${d}"`)).join("");
}
$("#filter-who").addEventListener("click", e => { const b = e.target.closest("[data-who]"); if (!b) return; filters.who = b.dataset.who; renderFilters(); ML.transition(renderWall); });
$("#filter-decade").addEventListener("click", e => { const b = e.target.closest("[data-dec]"); if (!b) return; filters.decade = Number(b.dataset.dec); renderFilters(); ML.transition(renderWall); });
$("#wall").addEventListener("click", e => {
  const b = e.target.closest("[data-del]");
  if (!b || !confirm("Delete this memory?")) return;
  save(entries().filter(x => x.id !== b.dataset.del));
  ML.transition(renderWall);
});

/* ---------- Write a new page ---------- */
function renderForm() {
  $("#f-who").innerHTML = ML.listeners().map(l => chip(l.name, form.who === l.name, `data-v="${esc(l.name)}"`)).join("");
  $("#f-decade").innerHTML = DECADES.map(d => chip(d + "s", form.decade === d, `data-v="${d}"`)).join("");
  $("#f-feel").innerHTML = FEELINGS.map(f => chip(f, form.feeling === f, `data-v="${f}"`)).join("");
  updatePreview();
}
function pick(id, key, num) {
  $(id).addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; form[key] = num ? Number(b.dataset.v) : b.dataset.v; renderForm(); });
}
pick("#f-who", "who"); pick("#f-decade", "decade", true); pick("#f-feel", "feeling");

function updatePreview() {
  const text = $("#f-text").value.trim();
  $("#p-caption").textContent = text ? text.slice(0, 40) + (text.length > 40 ? "…" : "") : "Your caption appears here";
  $("#p-meta").textContent = `${form.decade}s · ${form.who}`;
  $("#p-feel").textContent = form.feeling;
  $("#p-song").innerHTML = "&#9834; " + esc($("#f-song").value || "song appears here");
}
$("#f-text").addEventListener("input", updatePreview);
$("#f-song").addEventListener("input", updatePreview);

// Old photo → shrink with canvas so it fits in localStorage
$("#f-photo").addEventListener("change", () => {
  const file = $("#f-photo").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 600, scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      form.photo = c.toDataURL("image/jpeg", 0.72);
      $("#p-photo").innerHTML = `<img src="${form.photo}" alt="Your chosen photo">`;
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

$("#memory-form").addEventListener("submit", e => {
  e.preventDefault();
  const text = $("#f-text").value.trim();
  if (!text) { $("#form-msg").textContent = "Please write a few words about the memory."; return; }
  const entry = { id: "m" + Date.now(), who: form.who, decade: form.decade, song: $("#f-song").value.trim(), text, feeling: form.feeling, photo: form.photo, caption: text.slice(0, 32), date: new Date().toISOString() };
  const ok = save([entry, ...entries()]);
  if (!ok) { $("#form-msg").textContent = "This device's storage is full — try a smaller photo."; return; }
  $("#memory-form").reset(); form.photo = null;
  $("#p-photo").textContent = "+ add an old photo";
  $("#form-msg").textContent = "Saved! Your memory is on the wall.";
  filters.who = "All"; filters.decade = 0;
  renderFilters(); updatePreview();
  ML.transition(renderWall);
  document.querySelector("#wall").scrollIntoView({ behavior: "smooth" });
});

/* ---------- Export ---------- */
$("#export").addEventListener("click", () => {
  const lines = entries().map(e => `${e.decade}s — ${e.who}${e.song ? " — ♪ " + e.song : ""}\n“${e.text}” (${e.feeling})\n`);
  const blob = new Blob([`MEMORY LANE · FAMILY MEMORY DIARY\n\n${lines.join("\n")}`], { type: "text/plain" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "memory-diary.txt" });
  a.click(); URL.revokeObjectURL(a.href);
});

/* ---------- Start ---------- */
const np = ML.get("nowPlaying", null);
if (np) { $("#f-song").value = np.name; form.decade = np.decade; }
renderFilters(); renderWall(); renderForm();
