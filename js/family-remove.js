/* =========================================================
   Memory Lane — FAMILY page: a delete button on each
   listener's portrait. Loaded after js/family.js, and uses
   its `selected`, select(), renderFrames() and renderCard().
   ========================================================= */
(() => {
  const frames = document.getElementById("frames");
  if (!frames) return;

  function place() {
    frames.querySelectorAll(".fr-drop").forEach((b) => b.remove());
    const people = frames.querySelectorAll(".frame-btn[data-id]");
    if (people.length < 2) return; // at least one listener always stays
    people.forEach((frame) => {
      const pic = frame.querySelector(".pic");
      const name = frame.querySelector(".plaque b").textContent;
      const drop = document.createElement("button");
      drop.type = "button";
      drop.className = "fr-drop";
      drop.dataset.drop = frame.dataset.id;
      drop.setAttribute("aria-label", "Delete " + name);
      drop.title = "Delete " + name;
      drop.innerHTML = "&times;";
      drop.style.left = frame.offsetLeft + pic.offsetLeft + pic.offsetWidth - 32 + "px";
      drop.style.top = frame.offsetTop + pic.offsetTop - 8 + "px";
      frames.appendChild(drop);
    });
  }

  frames.addEventListener("click", (e) => {
    const drop = e.target.closest(".fr-drop");
    if (!drop) return;
    const list = ML.listeners();
    const gone = list.find((l) => l.id === drop.dataset.drop);
    if (!gone || list.length < 2 || !confirm(`Delete ${gone.name}?`)) return;
    const rest = list.filter((l) => l.id !== gone.id);
    ML.saveListeners(rest);
    if (gone.id === selected) select(rest[0].id);
    else ML.transition(() => { renderFrames(); renderCard(); });
  });

  // family.js redraws the portraits from scratch, so put the buttons back each time
  new MutationObserver(() => { if (!frames.querySelector(".fr-drop")) place(); }).observe(frames, { childList: true });
  addEventListener("resize", place);
  addEventListener("load", place);
  place();
})();
