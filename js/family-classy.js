/* =========================================================
   Memory Lane — FAMILY page: quiet gold details.
   Goes with css/family-classy.css.
   ========================================================= */
(() => {
  // adds .cl-on the first time something scrolls into view
  const whenSeen = (node, target = node) => {
    if (!("IntersectionObserver" in window)) return node.classList.add("cl-on");
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); node.classList.add("cl-on"); } }, { rootMargin: "0px 0px -12% 0px" });
    watch.observe(target);
  };
  const make = (cls, html = "") => {
    const node = document.createElement("div");
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = html;
    return node;
  };

  document.querySelectorAll(".card-section > .container:first-child, .privacy > .container").forEach((box) => {
    const rule = make("cl-rule", "<i></i><b></b><i></i>");
    box.prepend(rule);
    whenSeen(rule);
  });

  [["#card-form", "cl-edge"], [".card-stage .pocket", "cl-stitch"]].forEach(([where, cls]) => {
    const home = document.querySelector(where);
    if (!home) return;
    home.appendChild(make(cls));
    whenSeen(home);
  });

  const row = document.querySelector(".card-section .btn-row");
  if (row) { row.classList.add("cl-row"); whenSeen(row); }

  const privacy = document.querySelector(".privacy");
  if (privacy) privacy.prepend(make("cl-orbit"));
})();
