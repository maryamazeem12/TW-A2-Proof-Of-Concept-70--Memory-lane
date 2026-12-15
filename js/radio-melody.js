/* =========================================================
   Memory Lane — RADIO page, "melody" animations.
   Goes with css/radio-melody.css. To switch off, remove both
   lines from radio.html.
   ========================================================= */
(() => {
  const root = document.documentElement;
  if (root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const make = (cls, parent, text) => {
    const el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  const NS = "http://www.w3.org/2000/svg";

  /* 1. a wavy music stave draws itself across each section, with notes gliding along it */
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    e.target.classList.toggle("rm-playstave", e.isIntersecting);
    if (e.isIntersecting) e.target.classList.add("rm-drawn");
  }));

  document.querySelectorAll(".shelf-sec, .finder, .crate-sec").forEach((section, s) => {
    section.classList.add("rml-host");
    const box = make("rml-stave", section);
    const svg = document.createElementNS(NS, "svg");
    box.appendChild(svg);
    const lines = Array.from({ length: 5 }, () => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("pathLength", "1");
      svg.appendChild(p);
      return p;
    });
    const notes = ["♪", "♫", "♩", "♬"].map((n, i) => {
      const note = make("rml-note", box, n);
      note.style.animationDelay = -i * 4 - s + "s";
      return note;
    });
    const shape = () => {
      const w = box.clientWidth;
      const wave = (y) => `M 0 ${y} C ${w * 0.2} ${y - 30}, ${w * 0.32} ${y + 30}, ${w * 0.5} ${y} S ${w * 0.8} ${y - 30}, ${w} ${y}`;
      svg.setAttribute("viewBox", `0 0 ${w} 80`);
      lines.forEach((p, i) => p.setAttribute("d", wave(24 + i * 8)));
      notes.forEach((note, i) => { note.style.offsetPath = `path("${wave(24 + ((i * 2) % 5) * 8)}")`; });
    };
    shape();
    new ResizeObserver(shape).observe(box);
    seen.observe(section);
  });

  /* 2. a pearly shine glides over the record sleeves, one after another */
  document.querySelectorAll(".shelf .album .art").forEach((art, i) => {
    make("rml-pearl", art).style.setProperty("--wait", i * 0.35 + "s");
  });

  /* 3. a ripple of warm light runs down the station list when it changes */
  const list = document.getElementById("stations");
  if (list) {
    let last = "";
    new MutationObserver(() => {
      const rows = [...list.children];
      const names = rows.map((r) => r.textContent.slice(0, 30)).join();
      if (names === last) return;
      last = names;
      rows.forEach((row, i) => row.animate(
        [{ filter: "brightness(1)" }, { filter: "brightness(1.12) drop-shadow(0 0 10px rgba(232,179,79,.9))", offset: 0.4 }, { filter: "brightness(1)" }],
        { duration: 900, delay: 350 + i * 110 }
      ));
    }).observe(list, { childList: true });
  }
})();
