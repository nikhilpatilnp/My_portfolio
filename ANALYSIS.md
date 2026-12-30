# Portfolio analysis and integration notes

- **Structure:** static site, no build step. `index.html` (hero, about, work, toolkit, journey, contact) and
  `projects.html` (two case studies with workflows, roadmap) share `style.css` and `script.js`.
- **Design system:** background #090a14, panels #111427/#171b33, red #ff2e4c, cyan #22c7ff, yellow #ffd23f.
  Fonts: Bangers (headings), Manrope (body), DM Mono (labels). Comic panels with hard shadows.
  Breakpoints: 850px and 600px.
- **Behaviour in script.js:** mobile menu, reveal on scroll, progress bar, back to top, active nav link,
  web background, cursor, click bursts, card tilt, effects switch.
- **Reused by the new page:** header, footer, buttons, section labels, all of style.css and script.js.
- **Added:** `study-material.html`, `.css`, `.js`, and one nav link in `index.html` and `projects.html`.
- **Compatibility:** diagrams load Mermaid 11.4.1 from jsDelivr, so they need internet (without it the diagram
  source is shown). Progress is stored in the visitor's browser only.
- **Content check:** `projects.html` and the home page say Project 1 uses FlashRank. Its public code re-ranks with
  Nomic embedding similarity. LangGraph is listed in its requirements and README but no source file imports it.
