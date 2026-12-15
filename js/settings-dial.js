/* =========================================================
   Memory Lane — SETTINGS page: adds the pieces that
   css/settings-dial.css animates. Loaded after js/settings.js.
   ========================================================= */
(() => {
  const wrap = document.querySelector(".dial-wrap"), dial = document.getElementById("dial"), centre = document.getElementById("centre");
  if (!wrap || !dial || !centre) return;
  const make = (tag, cls, parent) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    parent.appendChild(node);
    return node;
  };

  make("span", "sd-sweep", wrap);
  make("span", "sd-sweep", wrap);

  const halo = make("span", "sd-halo", dial);
  make("i", "", halo);
  make("i", "", halo);
  const fit = () => halo.style.setProperty("--sd-size", centre.offsetWidth + 12 + "px");
  new ResizeObserver(fit).observe(centre);
  fit();

  /* lets every line of an icon be drawn from start to end */
  const prepare = () => dial.querySelectorAll(".hole svg *").forEach(shape => shape.setAttribute("pathLength", "1"));
  new MutationObserver(prepare).observe(dial, { childList: true });
  prepare();
})();
