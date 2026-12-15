/* =========================================================
   Memory Lane — SETTINGS page: the realistic finish. A papered
   wall in lamp light, a wooden table, a solid bakelite body
   under the dial on a lace doily, gloss on the telephone and a
   glossier coiled cord. Goes with css/settings-finish.css. To
   switch off, remove both lines from settings.html.
   ========================================================= */
(() => {
  const page = document.querySelector(".settings-page"), layout = page?.querySelector(".dial-layout");
  const wrap = layout?.querySelector(".dial-wrap");
  if (!wrap) return;
  page.classList.add("sf");

  /* the wall */
  page.insertAdjacentHTML("beforeend", '<div class="sf-wall" aria-hidden="true"></div>');

  /* the telephone's body, standing on a lace doily */
  wrap.insertAdjacentHTML("afterbegin", `<svg class="sf-base" viewBox="0 0 500 540" aria-hidden="true">
    <defs>
      <linearGradient id="sf-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#12050A"/><stop offset=".16" stop-color="#5A2C3A"/><stop offset=".3" stop-color="#220C15"/><stop offset=".74" stop-color="#1A0810"/><stop offset=".86" stop-color="#47222E"/><stop offset="1" stop-color="#0C0307"/></linearGradient>
      <linearGradient id="sf-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E4C17"/><stop offset=".22" stop-color="#F8E6B2"/><stop offset=".5" stop-color="#A57D38"/><stop offset=".8" stop-color="#EFD99F"/><stop offset="1" stop-color="#6E4C17"/></linearGradient>
      <radialGradient id="sf-shade"><stop offset=".3" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="sf-doily">
      <ellipse cx="250" cy="508" rx="276" ry="30" fill="#EFE3C8" opacity=".9"/>
      <ellipse cx="250" cy="508" rx="276" ry="30" fill="none" stroke="#EFE3C8" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 14"/>
      <ellipse cx="250" cy="508" rx="258" ry="25" fill="none" stroke="#8A6A48" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 11" opacity=".6"/>
      <ellipse cx="250" cy="508" rx="236" ry="20" fill="none" stroke="#8A6A48" stroke-width="1" stroke-dasharray="6 5" opacity=".5"/>
    </g>
    <ellipse cx="250" cy="510" rx="262" ry="22" fill="url(#sf-shade)"/>
    <path d="M62 494h54v12q-27 8-54 0ZM384 494h54v12q-27 8-54 0Z" fill="#0B0306"/>
    <path d="M98 250C86 330 36 424 28 470Q22 498 58 500H442Q478 498 472 470C464 424 414 330 402 250Z" fill="url(#sf-body)"/>
    <path d="M94 300C76 370 48 430 46 468" fill="none" stroke="#FFE7D0" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>
    <path d="M410 310C426 376 452 430 456 462" fill="none" stroke="#FFE7D0" stroke-opacity=".16" stroke-width="4" stroke-linecap="round"/>
    <path d="M33 470Q250 494 467 470" fill="none" stroke="url(#sf-brass)" stroke-width="7"/>
    <path d="M36 486Q250 508 464 486" fill="none" stroke="url(#sf-brass)" stroke-width="2.5" opacity=".75"/>
  </svg>`);
  wrap.insertAdjacentHTML("beforeend", '<span class="sf-gloss" aria-hidden="true"></span>');

  /* reflections along the handset */
  wrap.querySelector(".hs svg .hs-mouth")?.insertAdjacentHTML("beforebegin",
    `<path d="M118 62C190 30 270 28 330 30" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
     <path d="M360 32C400 34 440 40 470 54" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
     <path d="M110 104C160 62 440 62 490 104" fill="none" stroke="#C9806A" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>`);

  /* glints along the coiled cord, kept in step with it */
  const cord = document.getElementById("cordpath"), shine = wrap.querySelector(".ph-cord-shine");
  if (cord && shine) {
    const glint = cord.cloneNode(false);
    glint.removeAttribute("id");
    glint.removeAttribute("pathLength");
    glint.setAttribute("class", "sf-glint");
    shine.after(glint);
    const match = () => glint.setAttribute("d", cord.getAttribute("d") || "");
    new MutationObserver(match).observe(cord, { attributes: true, attributeFilter: ["d"] });
    match();
  }

  /* the wooden table: one long top when the two stand side by side, a shelf each when stacked */
  const tables = [0, 1].map(() => {
    const table = document.createElement("div");
    table.className = "sf-table";
    table.setAttribute("aria-hidden", "true");
    layout.append(table);
    return table;
  });
  const set = (table, left, top, width, height) => Object.assign(table.style, { display: "block", left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
  const arrange = () => {
    const stage = layout.querySelector(".sc-stage"), view = stage?.querySelector(".sc-window");
    if (!view) return;
    const bookFoot = stage.offsetTop + view.offsetTop + view.offsetHeight;
    const phoneFoot = wrap.offsetTop + wrap.offsetHeight;
    if (Math.abs(stage.offsetTop - wrap.offsetTop) < wrap.offsetHeight * .6) {
      const left = Math.min(stage.offsetLeft, wrap.offsetLeft) - 70;
      const right = Math.max(stage.offsetLeft + stage.offsetWidth, wrap.offsetLeft + wrap.offsetWidth) + 70;
      const top = Math.min(bookFoot, phoneFoot) - 14;
      set(tables[0], left, top, right - left, Math.max(bookFoot, phoneFoot) - top + 22);
      tables[1].style.display = "none";
    } else {
      [[view.offsetWidth, stage.offsetLeft + view.offsetLeft, bookFoot], [wrap.offsetWidth, wrap.offsetLeft, phoneFoot]].forEach(([width, left, foot], i) =>
        set(tables[i], left - 12, foot - 14, width + 24, 34));
    }
  };
  const watch = new ResizeObserver(arrange);
  [layout, wrap, layout.querySelector(".sc-stage")].forEach(node => node && watch.observe(node));
  arrange();
})();
