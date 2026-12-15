/* =========================================================
   Memory Lane — ABOUT page: the newspaper has more pages.
   The back pages peek out on both sides; click one and it
   turns to the front. Goes with
   css/about-pages.css. To switch off, remove both lines from
   about.html.
   ========================================================= */
(() => {
  const front = document.querySelector(".gazette");
  if (!front) return;

  const page = (number, kicker, headline, leftTitle, left, photo, alt, caption, rightTitle, right, note, stamp) => {
    const article = document.createElement("article");
    article.className = "gazette is-in";
    article.innerHTML = `
      <div class="mast"><span>VOL. 2 · EST. 2026</span><span>A RADIO FOR EVERY GENERATION</span><span>PAGE ${number}</span></div>
      <h2>The <em>Memory Lane</em> Gazette</h2>
      <div class="rule"></div>
      <p class="kicker">${kicker}</p>
      <h3>${headline}</h3>
      <div class="cols">
        <div><h4>${leftTitle}</h4><p>${left}</p></div>
        <figure style="margin:0"><img src="images/${photo}" alt="${alt}"><figcaption>${caption}</figcaption></figure>
        <div><h4>${rightTitle}</h4><p>${right}</p><p class="note">${note}</p></div>
      </div>
      <span class="extra-stamp" aria-hidden="true">${stamp}</span>`;
    return article;
  };

  const pages = [front,
    page(2, "THE FAMILY PAGE &mdash; AT THE KITCHEN TABLE", "One old song, and Sunday tea lasts all afternoon.",
      "THE MOMENT", "A familiar tune comes on while the baking is under way. Someone hums, then remembers who used to sing it, and the whole table leans in to listen.",
      "mem-baking.jpg", "A family baking together in the kitchen", "Above: stories arrive when hands are busy and the wireless is on.",
      "KEEP IT", "Write the story down in the Memory Diary while it is fresh, so the grandchildren can read it and add their own.",
      "Small stories, safely kept.", "FAMILY"),
    page(3, "MUSIC &amp; DANCING &mdash; TONIGHT&rsquo;S WIRELESS", "A turn of the dial, and the front room becomes a dance floor.",
      "THE DIAL", "Pick the decade they grew up in, from the 1950s to the 1990s. Real radio stations from that era begin to play, with no menus to get lost in.",
      "mem-dance.jpg", "A family dancing together at home", "Above: nobody needs to know the steps.",
      "THE EVENING", "Turn it up, clear the rug and let them choose the next one. The screen stays awake, so the music carries on.",
      "Dance first, remember after.", "ENCORE!")
  ];
  const NAMES = ["Front page", "Family page", "Music page"];

  const stack = document.createElement("div");
  stack.className = "np-stack";
  front.before(stack);
  pages.forEach((p, i) => {
    p.classList.add("np-page");
    p.insertAdjacentHTML("beforeend", `<span class="np-tab" aria-hidden="true">${NAMES[i]}</span>`);
    stack.append(p);
  });

  let current = 0, busy = false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("no-motion");

  /* the page in front lies flat; the next one peeks out on the right, the other on the left */
  const lay = () => {
    pages.forEach((p, i) => {
      const place = (i - current + pages.length) % pages.length;
      p.classList.toggle("is-front", place === 0);
      p.classList.toggle("is-right", place === 1);
      p.classList.toggle("is-left", place === 2);
      p.setAttribute("aria-hidden", place === 0 ? "false" : "true");
      p.title = place === 0 ? "" : `Read the ${NAMES[i].toLowerCase()}`;
      p.tabIndex = place === 0 ? -1 : 0;                  /* back pages can be reached with the keyboard */
    });
  };

  const turn = next => {
    next = (next + pages.length) % pages.length;
    if (busy || next === current) return;
    const old = pages[current], fresh = pages[next];
    const settle = () => {
      current = next;
      lay();
      busy = false;
    };
    if (calm || !old.animate) return settle();
    busy = true;
    /* the front sheet lifts from its left edge and swings over */
    old.classList.add("is-turning");
    old.animate([
      { transform: "perspective(1800px) rotateY(0deg)", filter: "brightness(1)" },
      { transform: "perspective(1800px) rotateY(-96deg)", filter: "brightness(.72)" }
    ], { duration: 620, easing: "cubic-bezier(.55, 0, .7, .4)" }).onfinish = () => {
      old.classList.remove("is-turning");
      settle();
      old.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
      fresh.querySelectorAll(".kicker, h3, .cols > div > *, .cols figure").forEach((el, i) =>
        el.animate([{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 600, delay: i * 70, easing: "ease-out", fill: "backwards" }));
    };
  };

  /* click a back page to bring it forward. On small screens they only just
     peek out, so tapping the page in front turns to the next one. */
  const narrow = matchMedia("(max-width: 1100px)");
  pages.forEach((p, i) => {
    p.addEventListener("click", () => {
      if (i !== current) turn(i);
      else if (narrow.matches) turn(current + 1);
    });
    p.addEventListener("keydown", e => {
      if (i !== current && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); turn(i); }
    });
  });
  lay();
})();
