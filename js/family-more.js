/* =========================================================
   Memory Lane — FAMILY page: art-deco corners, the golden
   years timeline and the privacy promises. Goes with
   css/family-more.css. Loaded after js/family.js.
   ========================================================= */
(() => {
  const hall = document.querySelector(".gallery"), card = document.getElementById("card-form");
  const stage = document.querySelector(".card-stage"), privacy = document.querySelector(".privacy");

  // adds .mr-on the first time something scrolls into view
  const whenSeen = (node) => {
    if (!("IntersectionObserver" in window)) return node.classList.add("mr-on");
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); node.classList.add("mr-on"); } }, { threshold: .25 });
    watch.observe(node);
  };

  function fans(node, edge, bottom = edge) {
    const art = '<path pathLength="1" d="M2 60V2h58"/><path pathLength="1" d="M2 20C12 20 20 12 20 2"/><path pathLength="1" d="M2 34C20 34 34 20 34 2"/><path pathLength="1" d="M2 2L26 26"/>';
    [[edge, "", edge, "", "1 1"], ["", edge, edge, "", "-1 1"], [edge, "", "", bottom, "1 -1"], ["", edge, "", bottom, "-1 -1"]].forEach(([l, r, t, b, flip]) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "mr-fan");
      svg.setAttribute("viewBox", "0 0 62 62");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = art;
      svg.style.cssText = `--flip:${flip};` + [["--l", l], ["--r", r], ["--t", t], ["--b", b]].filter(([, v]) => v).map(([k, v]) => k + ":" + v).join(";");
      node.appendChild(svg);
    });
    whenSeen(node);
  }

  if (hall) fans(hall, "20px", "38px");

  /* the listener card */
  if (card && stage) {
    fans(card, "8px");

    const FROM = 1930, TO = 2010;
    const at = (year) => Math.max(0, Math.min(100, ((year - FROM) / (TO - FROM)) * 100));
    const line = document.createElement("div");
    line.className = "mr-line";
    line.setAttribute("role", "img");
    line.innerHTML = '<span class="mr-track"></span>' +
      [1940, 1950, 1960, 1970, 1980, 1990, 2000].map((y) => `<span class="mr-tick" style="left:${at(y)}%"><span>${y}</span></span>`).join("") +
      '<span class="mr-band"></span><span class="mr-disc"></span><span class="mr-label"></span>';
    stage.after(line);
    const band = line.querySelector(".mr-band"), disc = line.querySelector(".mr-disc"), label = line.querySelector(".mr-label");
    const range = document.getElementById("s-range");
    function move() {
      const birth = Number(document.getElementById("c-birth").value);
      if (!birth) return;
      const gy = ML.goldenYears(birth), middle = at((gy.start + gy.end) / 2);
      band.style.left = at(gy.start) + "%";
      band.style.width = Math.max(0, at(gy.end) - at(gy.start)) + "%";
      disc.style.left = middle + "%";
      label.style.left = Math.max(16, Math.min(84, middle)) + "%";
      label.textContent = `Golden years ${gy.start} – ${gy.end}`;
      line.setAttribute("aria-label", label.textContent);
    }
    new MutationObserver(move).observe(range, { childList: true, characterData: true, subtree: true });
    move();
    whenSeen(line);
  }

  /* the privacy promises */
  if (privacy) {
    const box = privacy.querySelector(".container"), said = box.querySelector(".eyebrow");
    const ICONS = [
      ["No accounts", '<circle pathLength="1" cx="23" cy="16" r="8"/><path pathLength="1" d="M8 40c2-10 9-14 15-14s13 4 15 14"/><path pathLength="1" d="M7 7l32 32"/>'],
      ["No uploads", '<path pathLength="1" d="M13 32a9 9 0 0 1 1-18a11 11 0 0 1 21 3a7.5 7.5 0 0 1-1 15z"/><path pathLength="1" d="M23 39V23M17 29l6-6l6 6"/><path pathLength="1" d="M7 7l32 32"/>'],
      ["No tracking", '<path pathLength="1" d="M4 23c6-9 12-13 19-13s13 4 19 13c-6 9-12 13-19 13S10 32 4 23z"/><circle pathLength="1" cx="23" cy="23" r="6"/><path pathLength="1" d="M7 7l32 32"/>']
    ];
    const list = document.createElement("ul");
    list.className = "mr-promises";
    list.innerHTML = ICONS.map(([name, art]) => `<li><svg viewBox="0 0 46 46" aria-hidden="true">${art}</svg><b>${name}</b></li>`).join("");
    if (said) { said.after(list); said.classList.add("mr-said"); } // the cards now say it
    else box.appendChild(list);
    const never = box.querySelector("h2 em");
    const sign = () => never && !never.querySelector(".mr-swash") && never.insertAdjacentHTML("beforeend", '<svg class="mr-swash" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M4 22C60 6 130 4 190 14S270 26 296 6"/></svg>');
    // after the heading has been split into words
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(sign, 0)); else sign();
    whenSeen(box);
  }
})();
