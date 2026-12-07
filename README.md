# Memory Lane — a radio for every generation

**CCO6010 Tomorrow's Web · Assessment 2 · Proof of Concept**

Memory Lane is a vintage-style web radio that plays real stations from the decade someone grew up in (1950s–1990s). It helps families and carers reconnect with older relatives — including people living with dementia — through the music of their youth, and lets them save the stories each song brings back in a private Memory Diary.

## Pages
| Page | What it does |
|---|---|
| `index.html` | Home — introduction, decade sleeves, diary preview |
| `about.html` | The story behind the project, who it is for, how it is built |
| `radio.html` | The radio: decade dial, stations by genre, visualiser, favourites, golden-years timeline |
| `diary.html` | Memory Diary: memory wall, filters, write a new page (with photo), export |
| `family.html` | Family listeners and the listener card (birth year → golden years) |
| `settings.html` | Comfort settings on a rotary dial (opens from the ⚙ icon) |

## APIs
| API | Type | Used for |
|---|---|---|
| **Screen Wake Lock API** ⭐ | Main MDN browser API | Keeps the screen awake while music plays (`js/app.js`, `js/radio.js`, `js/settings.js`) |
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
Every page adapts to desktop, tablet (≤ 900px) and phone (≤ 600px): the menu becomes a hamburger button, grids stack into one or two columns, and the Settings dial, diary book and radio shrink to fit. Tested at 1440×900, 768×1024 (iPad), 390×844 (iPhone) and 360×740 (small Android).

## Notes
- Plain HTML, CSS and JavaScript — no frameworks and no backend.
- Photos were AI-generated in Figma for the wireframes and reused here.
- Design: Figma wireframes for all six pages plus a UI-elements design system.
