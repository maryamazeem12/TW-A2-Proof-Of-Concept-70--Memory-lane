/* =========================================================
   Memory Lane — MEMORY DIARY: the writing diary's gold
   silk bookmark. Goes with css/diary-book.css.
   ========================================================= */
(() => {
  const book = document.querySelector(".scrapbook"), form = document.getElementById("memory-form");
  if (!book || !form) return;

  const mark = document.createElement("span");
  mark.className = "bk-mark";
  mark.setAttribute("aria-hidden", "true");
  book.appendChild(mark);

  const done = new Set();
  function show() {
    mark.textContent = done.size === 5 ? "♥︎" : `${done.size}/5`;
    mark.style.height = 86 + done.size * 30 + "px";
    mark.classList.toggle("bk-full", done.size === 5);
  }
  function set(step, filled) {
    if (filled) done.add(step); else done.delete(step);
    show();
  }
  ["f-who", "f-decade", "f-feel"].forEach((id) => document.getElementById(id).addEventListener("click", (e) => { if (e.target.closest("[data-v]")) set(id, true); }));
  ["f-song", "f-text"].forEach((id) => document.getElementById(id).addEventListener("input", (e) => set(id, e.target.value.trim() !== "")));
  form.addEventListener("reset", () => { done.clear(); show(); }); // after a memory is saved
  show();
})();
