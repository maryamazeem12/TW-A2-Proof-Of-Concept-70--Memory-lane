/* =========================================================
   Memory Lane — MEMORY DIARY: turn the pages of the diary.
   Every saved memory is a page; the last page is blank, for
   writing a new one. Goes with css/diary-pages.css.
   ========================================================= */
(() => {
  const book = document.querySelector(".scrapbook");
  if (!book || typeof entries !== "function") return;
  const calm = document.documentElement.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate;

  const saved = document.createElement("div");
  saved.className = "pg-saved";
  saved.setAttribute("aria-live", "polite");
  book.appendChild(saved);

  const nav = document.createElement("div");
  nav.className = "pg-nav";
  nav.innerHTML = '<button type="button" data-go="-1"><i aria-hidden="true">&larr;</i>Earlier page</button><span class="pg-count"></span><button type="button" data-go="1">Next page<i aria-hidden="true">&rarr;</i></button><button type="button" class="pg-new"><i aria-hidden="true">+</i>New memory</button>';
  book.after(nav);
  const [back, forward, fresh] = nav.querySelectorAll("button");

  let page = entries().length; // start on the blank page
  let busy = false;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };

  function show() {
    const list = entries(), entry = list[page];
    book.classList.toggle("pg-on", !!entry);
    saved.textContent = "";
    if (entry) {
      const left = el("div", "pg-side"), right = el("div", "pg-side");
      if (entry.photo) {
        const img = el("img");
        img.src = entry.photo;
        img.alt = entry.caption || "A memory";
        left.appendChild(img);
      } else left.appendChild(el("div", "pg-blank", `${entry.decade}s`));
      left.appendChild(el("p", "pg-title", entry.caption || entry.song || "A memory"));
      right.append(
        el("p", "pg-kicker", `${entry.who} · ${entry.decade}s · felt ${String(entry.feeling || "happy").toLowerCase()}`),
        el("p", "pg-story", entry.text),
        el("p", "pg-song", `♫ ${entry.song || "A favourite song"}`)
      );
      saved.append(left, right);
    }
    nav.querySelector(".pg-count").textContent = entry ? `Page ${page + 1} of ${list.length + 1}` : "A blank new page";
    back.disabled = page <= 0;
    forward.disabled = page >= list.length;
  }

  function go(to) {
    const target = Math.max(0, Math.min(entries().length, to));
    if (target === page || busy) return;
    const ahead = target > page;
    page = target;
    if (book.getBoundingClientRect().top < 0) book.scrollIntoView({ block: "start" });
    if (calm) return show();

    // a leaf sweeps across: the new page appears while it is edge-on
    busy = true;
    const narrow = innerWidth <= 900;
    const leaf = el("span", "pg-leaf");
    leaf.setAttribute("aria-hidden", "true");
    book.appendChild(leaf);
    const turn = (deg) => `perspective(2000px) rotateY(${deg}deg)`;
    const frames = narrow ? (ahead ? [0, -90] : [-90, 0]) : (ahead ? [0, -180] : [-180, 0]);
    leaf.animate([{ transform: turn(frames[0]) }, { transform: turn(frames[1]) }], { duration: 850, easing: "cubic-bezier(.45, .05, .35, 1)", fill: "both" })
      .onfinish = () => { leaf.remove(); busy = false; };
    setTimeout(show, narrow ? (ahead ? 120 : 700) : 425);
  }

  back.addEventListener("click", () => go(page - 1));
  forward.addEventListener("click", () => go(page + 1));
  fresh.addEventListener("click", () => {
    if (page < entries().length) return go(entries().length);
    // already on the blank page: bring it into view, ready to write
    book.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    document.getElementById("f-song").focus({ preventScroll: true });
  });

  // scroll (or swipe) over a saved page or the page turner to leaf through;
  // at the first and last page the website scrolls as usual
  let wheeled = 0;
  function onWheel(e) {
    const step = (e.deltaY || e.deltaX) > 0 ? 1 : -1;
    const story = e.target.closest(".pg-story");
    if (story && story.scrollHeight > story.clientHeight) return;
    if (page + step < 0 || page + step > entries().length) return;
    e.preventDefault();
    if (Date.now() - wheeled > 900) { wheeled = Date.now(); go(page + step); }
  }
  saved.addEventListener("wheel", onWheel, { passive: false });
  nav.addEventListener("wheel", onWheel, { passive: false });
  let startX = null;
  book.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  book.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const moved = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(moved) > 70 && !e.target.closest("input, textarea")) go(page + (moved < 0 ? 1 : -1));
  }, { passive: true });

  // after a memory is saved, or one is deleted, stay on the blank page
  const blank = () => { page = entries().length; show(); };
  document.getElementById("memory-form").addEventListener("reset", () => setTimeout(blank, 0));
  document.getElementById("wall").addEventListener("click", (e) => { if (e.target.closest("[data-del]")) setTimeout(blank, 300); });
  show();
})();
