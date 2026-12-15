# Memory Lane — a radio for every generation

**CCO6010 Tomorrow's Web · Assessment 2 · Proof of Concept**

Memory Lane is a vintage-style web radio that plays real stations from the decade someone grew up in (1950s–1990s). It helps families and carers reconnect with older relatives — including people living with dementia — through the music of their youth, and lets them save the stories each song brings back in a private Memory Diary.

## Pages
| Page | What it does |
|---|---|
| `index.html` | Home — illustrated living-room hero with music, "Three steps back in time", the five decade record sleeves, a Memory Diary preview and a "Ready to turn the dial?" call to action |
| `about.html` | The story behind the project as a newspaper "Gazette", who it is for ("Made for the whole family"), the numbers, the doorway scene and "How it's built" on cassette cards |
| `radio.html` | Cassette-player radio with decade tabs, a record shelf of decades, stations by genre, a "Born in…" golden-years finder with dial and timeline, and your record crate of favourites |
| `diary.html` | Memory Diary: an open memory book, the memory wall of polaroids, decade/mood filters, and "Write a new page" (song, story, mood and photo) |
| `family.html` | "Who's listening today?" listener portraits, the listener card (birth year → golden years) and the privacy promise — memories never leave the device |
| `settings.html` | "Dial up comfort": comfort settings on a rotary phone dial (opens from the ⚙ icon or the menu) |

**Menu:** a small "Menu" tag hangs in the top corner of every page. It opens a polaroid menu pinned to a string, with links to all six pages.

## APIs
| API | Type | Used for |
|---|---|---|
| **Screen Wake Lock API** ⭐ | Main MDN browser API | Keeps the screen awake while music plays (`js/app.js`, with the switch in `js/settings.js`) |
| View Transition API | Browser API | Gentle animated decade/page changes |
| Web Audio API | Browser API | Visualiser ring + soft volume fade-in |
| Web Storage API | Browser API | Settings, listeners, favourites and diary saved on the device |
| Web Speech API (speechSynthesis) | Browser API | Warm narration over the home-page video, with on-screen captions |
| [Radio Browser API](https://api.radio-browser.info) | External API | Real radio stations by decade, genre and name |

Each API follows the same pattern: **Detect → Set up → Ask → Handle → Update**, with a friendly message when a browser does not support it.

## Run it locally
The Screen Wake Lock API only works on **https or localhost**, so do not open the files by double-clicking.

- VS Code: install **Live Server**, right-click `index.html` → *Open with Live Server*, or
- Terminal: `python -m http.server 8000` then open http://localhost:8000

## Responsive design
Every page adapts to desktop, tablet (≤ 900px) and phone (≤ 600px): grids stack into one or two columns, the record sleeves sit two to a row, and the Settings dial, diary book and radio shrink to fit. Nothing is wider than the screen, so phones never scroll sideways. Tested at 1440×900, 768×1024 (iPad), 390×844 (iPhone) and 360×740 (small Android).

## Animation
Motion is gentle and decorative: records spin, lanterns glow, photos develop, and sections drift in as you scroll. Everything calms down when the visitor's device asks for reduced motion.

| Library | Used on | For |
|---|---|---|
| [GSAP](https://gsap.com) + ScrollTrigger | Home, About | Scroll-linked scenes and entrances |
| GSAP SplitText | Home | Letter-by-letter headings |
| [Lenis](https://lenis.darkroom.engineering) | Home, About | Smooth scrolling |
| [Three.js](https://threejs.org) | Home | A WebGL shader effect on the hero video and images |

## Notes
- Plain HTML, CSS and JavaScript — no frameworks and no backend. The animation libraries above load from public CDNs, and fonts come from Google Fonts.
- Photos were AI-generated in Figma for the wireframes and reused here.
- Design: Figma wireframes for all six pages and the open menu, at desktop (1440px) and mobile (390px) sizes. Each comes in a clean version and one with animation notes, plus a UI-elements design system board.
