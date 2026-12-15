/* =========================================================
   Memory Lane — MEMORY DIARY footer film strip.
   Goes with css/diary-film.css.
   ========================================================= */
(() => {
  const foot = document.querySelector(".site-footer");
  if (!foot) return;
  const PHOTOS = [["mem-wedding", "1958"], ["mem-dance", "1957"], ["mem-living", "1964"], ["mem-picnic", "1976"], ["mem-bonfire", "1979"], ["mem-concert", "1980s"], ["roadtrip", "1988"], ["mem-baking", "1996"]];
  const frames = PHOTOS.map(([name, year]) => `<div class="fm-frame"><img src="images/${name}.jpg" alt="" loading="lazy"><span>${year}</span></div>`).join("");
  // the photos appear twice over, so the strip can loop without a gap
  foot.insertAdjacentHTML("beforeend", `<div class="fm-strip" aria-hidden="true"><div class="fm-reel">${frames}${frames}${frames}${frames}</div></div>`);
})();
