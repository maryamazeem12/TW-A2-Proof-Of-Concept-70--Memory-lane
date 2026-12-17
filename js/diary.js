/* =========================================================
   Memory Diary page
   - Web Storage API: diary entries saved in localStorage
   - View Transition API: memories fade onto the wall
   - FileReader + canvas: shrink old photos before saving
   ========================================================= */

const $ = (s) => document.querySelector(s);
const DECADES = [1950, 1960, 1970, 1980, 1990];
const FEELINGS = [["Joyful", "#E3B86B"], ["Tearful", "#9FB0BF"], ["Peaceful", "#9CA770"], ["Laughing", "#DB9C9C"]];

const SAMPLE = [
  { id: "s1", who: "Grandma", decade: 1950, song: "Unchained Melody", text: "The church bells, the confetti — and that song in the hall afterwards.", feeling: "Tearful", photo: "images/mem-wedding.jpg", caption: "Our wedding day, 1958" },
  { id: "s2", who: "Grandma", decade: 1950, song: "Rock Around the Clock", text: "We danced until the band stopped playing.", feeling: "Joyful", photo: "images/mem-dance.jpg", caption: "First dance, 1957" },
  { id: "s3", who: "Grandma", decade: 1960, song: "My Girl", text: "Saturday nights we pushed the sofa back and danced in the living room.", feeling: "Laughing", photo: "images/mem-living.jpg", caption: "Saturday night, 1964" },
  { id: "s4", who: "Grandpa", decade: 1970, song: "Here Comes the Sun", text: "That little radio came everywhere with us.", feeling: "Peaceful", photo: "images/mem-picnic.jpg", caption: "Picnic radio, 1976" },
  { id: "s5", who: "Grandpa", decade: 1970, song: "Dust in the Wind", text: "Guitar, a bonfire and the whole beach singing along.", feeling: "Peaceful", photo: "images/mem-bonfire.jpg", caption: "Beach songs, 1979" },
  { id: "s6", who: "Mum", decade: 1980, song: "Time After Time", text: "I was so nervous — Grandma sang along from the front row.", feeling: "Joyful", photo: "images/mem-concert.jpg", caption: "My school concert" },
  { id: "s7", who: "Mum", decade: 1990, song: "Wannabe", text: "Flour everywhere, radio on full blast.", feeling: "Laughing", photo: "images/mem-baking.jpg", caption: "Baking with Gran, 1996" }
];

function entries() { return ML.get("diary", SAMPLE); }
function save(list) { return ML.set("diary", list); }

const filters = { who: "All", decade: 0, q: "" };
const form = { who: ML.currentListener().name, decade: 1960, feeling: "Joyful", photo: null };
let selected = "s2";

function esc(t) { return String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function chip(label, active, data) { return `<button type="button" class="chip" aria-pressed="${active}" ${data}>${esc(label)}</button>`; }

/* ---------- Memory wall: polaroids hanging on ropes with fairy lights ---------- */
function rope(count) {
  const bulbs = Array.from({ length: count + 1 }, (_, i) => {
    const x = (i + 0.5) / (count + 1) * 100;
    return `<span class="bulb" style="left:${x}%;top:${18 + 26 * Math.sin(Math.PI * x / 100)}px;animation-delay:${-i * 0.6}s"></span>`;
  }).join("");
  return `<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q 500 90 1000 6" stroke="#C9A877" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"/></svg>${bulbs}`;
}

function memoryCard(e) {
  return `<article class="memory ${e.id === selected ? "selected" : ""}" data-id="${esc(e.id)}" tabindex="0" aria-label="Memory: ${esc(e.caption || e.text)}">
    <span class="peg" aria-hidden="true"></span>
    <span class="decade-tape">${e.decade}s</span>
    <figure class="polaroid">
      ${e.photo ? `<img src="${esc(e.photo)}" alt="${esc(e.caption || e.text)}" loading="lazy">` : `<div style="aspect-ratio:1;display:grid;place-items:center;background:var(--cream);font-family:var(--f-script);font-size:2rem;color:var(--burgundy)">${e.decade}s</div>`}
      <figcaption>${esc(e.caption || e.song || "A memory")}</figcaption>
      <small>${e.decade}s · ${esc(e.who)}</small>
    </figure>
    <div class="note-card">&ldquo;${esc(e.text)}&rdquo;
      <div class="row"><span class="who"><b>${esc((e.who || "?")[0])}</b>&mdash; ${esc(e.who)}</span><span>&#9834; ${esc(e.song || "—")}</span></div>
      <div class="row"><a class="btn btn-primary" style="min-height:28px;padding:3px 12px;font-size:.68rem" href="radio.html?decade=${e.decade}"><svg class='ico ic-play' viewBox='0 0 24 24' aria-hidden='true'><path d='M7 4.5v15L19.5 12z' fill='currentColor'/></svg> Play their song</a><button class="del" data-del="${esc(e.id)}">Delete</button></div>
    </div>
  </article>`;
}

function renderWall() {
  const q = filters.q.toLowerCase();
  const list = entries().filter(e => (filters.who === "All" || e.who === filters.who) && (!filters.decade || e.decade === filters.decade) &&
    (!q || [e.text, e.song, e.caption, e.who].join(" ").toLowerCase().includes(q)));
  const rows = [];
  for (let i = 0; i < list.length; i += 4) rows.push(list.slice(i, i + 4));
  if (!rows.length || rows[rows.length - 1].length === 4) rows.push([]);
  $("#wall").innerHTML = list.length ? rows.map((row, r) => `
    <div class="rope-row">${rope(Math.max(row.length, 3))}
      ${row.map(memoryCard).join("")}
      ${r === rows.length - 1 ? '<a class="pin-new" href="#write">+<br>pin a new<br>memory</a>' : ""}
    </div>`).join("") : `<div class="rope-row">${rope(3)}<p class="note" style="color:var(--cream)">No memories match — try another filter.</p><a class="pin-new" href="#write">+<br>pin a new<br>memory</a></div>`;
  const all = entries();
  $("#stats").textContent = `${all.length} memories · ${new Set(all.map(e => e.who)).size} storytellers · ${new Set(all.map(e => e.decade)).size} decades · saved privately on this device`;
  $("#page-no").textContent = all.length + 1;
}

function renderFilters() {
  const people = ["All", ...new Set([...ML.listeners().map(l => l.name), ...entries().map(e => e.who)])];
  $("#filter-who").innerHTML = people.map(p => chip(p, filters.who === p, `data-who="${esc(p)}"`)).join("");
  $("#filter-decade").innerHTML = [0, ...DECADES].map(d => chip(d ? String(d).slice(2) + "s" : "All decades", filters.decade === d, `data-dec="${d}"`)).join("");
}
$("#filter-who").addEventListener("click", e => { const b = e.target.closest("[data-who]"); if (!b) return; filters.who = b.dataset.who; renderFilters(); ML.transition(renderWall); });
$("#filter-decade").addEventListener("click", e => { const b = e.target.closest("[data-dec]"); if (!b) return; filters.decade = Number(b.dataset.dec); renderFilters(); ML.transition(renderWall); });
$("#mem-search").addEventListener("submit", e => { e.preventDefault(); filters.q = $("#mem-q").value.trim(); ML.transition(renderWall); });
$("#mem-q").addEventListener("input", () => { filters.q = $("#mem-q").value.trim(); renderWall(); });

$("#wall").addEventListener("click", e => {
  const del = e.target.closest("[data-del]");
  if (del) {
    e.stopPropagation();
    if (!confirm("Delete this memory?")) return;
    save(entries().filter(x => x.id !== del.dataset.del));
    ML.transition(renderWall);
    return;
  }
  if (e.target.closest("a")) return;
  const card = e.target.closest(".memory");
  if (card) { selected = selected === card.dataset.id ? "" : card.dataset.id; ML.transition(renderWall); }
});
$("#wall").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("memory")) e.target.click(); });

/* ---------- Write a new page ---------- */
function renderForm() {
  $("#f-who").innerHTML = ML.listeners().map(l => chip(l.name, form.who === l.name, `data-v="${esc(l.name)}"`)).join("");
  $("#f-decade").innerHTML = DECADES.map(d => `<button type="button" aria-pressed="${form.decade === d}" data-v="${d}">${d}s</button>`).join("");
  $("#f-feel").innerHTML = FEELINGS.map(([f, c]) => `<button type="button" class="mood" aria-pressed="${form.feeling === f}" data-v="${f}"><i style="--c:${c}"></i>${f}</button>`).join("");
  updatePreview();
}
function pick(id, key, num) {
  $(id).addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; form[key] = num ? Number(b.dataset.v) : b.dataset.v; renderForm(); });
}
pick("#f-who", "who"); pick("#f-decade", "decade", true); pick("#f-feel", "feeling");

function updatePreview() {
  const text = $("#f-text").value.trim();
  $("#p-caption").textContent = text ? text.slice(0, 34) + (text.length > 34 ? "…" : "") : "Your caption appears here";
  $("#p-meta").textContent = `${form.decade}s · ${form.who}`;
  $("#p-feel").textContent = form.feeling;
  $("#p-feel").style.background = (FEELINGS.find(f => f[0] === form.feeling) || FEELINGS[0])[1];
  $("#p-song").textContent = $("#f-song").value || "[Song title] · [Station]";
}
$("#f-text").addEventListener("input", updatePreview);
$("#f-song").addEventListener("input", updatePreview);
$("#use-song").addEventListener("click", () => {
  const np = ML.get("nowPlaying", null);
  if (np) { $("#f-song").value = np.name; form.decade = np.decade; renderForm(); }
  else $("#form-msg").textContent = "Play a station on the Radio page first.";
});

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
  if (!text) { $("#form-msg").textContent = "Please write a few words about the memory."; $("#f-text").focus(); return; }
  const entry = { id: "m" + Date.now(), who: form.who, decade: form.decade, song: $("#f-song").value.trim(), text, feeling: form.feeling, photo: form.photo, caption: text.slice(0, 30), date: new Date().toISOString() };
  const ok = save([...entries(), entry]);
  if (!ok) { $("#form-msg").textContent = "This device's storage is full — try a smaller photo."; return; }
  $("#memory-form").reset(); form.photo = null;
  $("#p-photo").innerHTML = '<span><svg class="ico cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h3.2L9 6h6l1.8 2.5H20V18H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><br>+ add an old photo</span>';
  $("#form-msg").textContent = "Sealed! Your memory is pinned on the wall.";
  if (window.MLCelebrate) { const r = document.querySelector(".wax").getBoundingClientRect(); MLCelebrate(r.left + r.width / 2, r.top); }
  filters.who = "All"; filters.decade = 0; filters.q = ""; selected = entry.id;
  renderFilters(); updatePreview();
  ML.transition(renderWall);
  $("#wall").scrollIntoView({ behavior: "smooth" });
});

/* ---------- Export ---------- */
$("#export").addEventListener("click", () => {
  const lines = entries().map(e => `${e.decade}s — ${e.who}${e.song ? " — ♪ " + e.song : ""}\n“${e.text}” (${e.feeling})\n`);
  const blob = new Blob([`MEMORY LANE · FAMILY MEMORY DIARY\n\n${lines.join("\n")}`], { type: "text/plain" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "memory-diary.txt" });
  a.click(); URL.revokeObjectURL(a.href);
});

/* ---------- Start ---------- */
renderFilters(); renderWall(); renderForm();
