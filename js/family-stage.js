/* =========================================================
   Memory Lane — FAMILY page top banner: the 70s record poster.
   Goes with css/family-stage.css.
   ========================================================= */
(() => {
  const hall = document.querySelector(".gallery"), frames = document.getElementById("frames");
  const head = hall && hall.querySelector(".head-split");
  if (!hall || !frames || !head) return;
  const add = (tag, cls, html = "", parent = hall) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = html;
    parent.appendChild(node);
    return node;
  };
  head.querySelectorAll(".note br").forEach((br) => br.before(" ")); // the line break is hidden here

  const sun = add("div", "st-sun");

  /* sound rings rippling out from behind the front portrait */
  const waves = add("div", "st-waves", "<i></i><i></i><i></i><i></i>");

  /* records hanging on strings, swaying like a mobile */
  [["st-left", 4, 150, 92], ["st-left", 14, 70, 66], ["st-right", 14, 110, 70], ["st-right", 4, 210, 90]].forEach(([side, edge, drop, size], i) => {
    const hang = add("div", "st-hang", `<b style="height:${drop}px"></b><i style="width:${size}px;height:${size}px"></i>`);
    hang.style.cssText = `${side === "st-left" ? "left" : "right"}:${edge}%;animation-duration:${3.6 + i * .5}s;animation-delay:${-i * .9}s`;
  });

  /* music notes floating up from the record */
  const marks = ["♪", "♫", "♩", "♬"];
  const notes = [8, 17, 25, 73, 82, 91].map((left, i) => {
    const note = add("span", "st-note", marks[i % 4]);
    note.style.cssText = `left:${left}%;animation-duration:${5 + (i % 3) * 1.3}s;animation-delay:${1.5 + i * .8}s`;
    return note;
  });

  /* the needle arm lowers onto the record */
  const arm = document.createElement("span");
  arm.className = "st-arm";
  arm.setAttribute("aria-hidden", "true");
  arm.innerHTML = '<svg width="160" height="140" viewBox="0 0 160 140"><g class="st-reach"><path d="M128 24L112 70L34 108" fill="none" stroke="#FFF1D6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="14" y="100" width="30" height="18" rx="4" fill="#D9532C" transform="rotate(-26 29 109)"/><circle cx="142" cy="11" r="11" fill="#F6B93B"/></g><circle cx="128" cy="24" r="20" fill="#F6B93B" stroke="#0C383C" stroke-width="4"/><circle cx="128" cy="24" r="7" fill="#0C383C"/></svg>';

  function place() {
    let top = 0;
    for (let n = frames; n && n !== hall; n = n.offsetParent) top += n.offsetTop;
    const height = frames.offsetHeight;
    sun.style.top = top + height - 40 + "px";
    waves.style.top = top + height * .42 + "px";
    notes.forEach((note) => { note.style.top = top + height - 70 + "px"; });
    // family.js redraws the portraits from scratch, so put the arm back if needed
    const ring = frames.querySelector(".fcw-ring");
    if (!ring) return;
    if (arm.parentNode !== frames) frames.appendChild(arm);
    arm.style.left = ring.offsetLeft + ring.offsetWidth * .86 - 29 + "px"; // needle on the record's right side
    arm.style.top = ring.offsetTop + ring.offsetHeight * .62 - 109 + "px";
  }
  new MutationObserver(() => { if (arm.parentNode !== frames) requestAnimationFrame(place); }).observe(frames, { childList: true });

  /* music bars in the lower corners */
  ["st-left", "st-right"].forEach((side, s) => {
    const bars = add("div", "st-bars " + side);
    bars.innerHTML = [0, 1, 2, 3, 4].map((i) => `<i style="animation-duration:${.55 + ((i * 3 + s) % 5) * .14}s;animation-delay:${-i * .23}s"></i>`).join("");
  });

  // once the carousel has taken its size
  requestAnimationFrame(() => requestAnimationFrame(place));
  addEventListener("load", place);
  addEventListener("resize", () => setTimeout(place, 100));
  new ResizeObserver(place).observe(frames);
})();
