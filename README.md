# sandeepmishra.ca

Static site: plain HTML with shared styles and navigation. No build step. GitHub Pages serves the `master`
branch, so a push publishes. See the Decision Principles notes in [library/README.md](library/README.md).

## Pages

| folder | page |
|---|---|
| `/` (`index.html`) | home |
| `research/` | publications, filterable by topic and application |
| `teaching/` | [MCS*4870](https://sandeepmishra.ca/teaching/#mcs4870) and [MCS*4880](https://sandeepmishra.ca/teaching/#mcs4880), course links and optional simulations by topic |
| `teaching/regulars/` and `teaching/discovery/` | classroom examples and the two lab directories |
| `library/` | Decision Principles |
| `consulting/` | Adaptive Ventures Consulting |
| `lab/` | current and former students |
| `models/state-dependent-risk-taking/` | interactive version of the 2018 model |
| `personal/` | outside work, including links to Model Collapse and Tasty Shapes |
| `music/`, `model-collapse/`, `model-collapse/sessions.html` | Legacy links to https://modelcollapse.ca/ and its Imprints player |
| `personal/projects/kitchen/` | household recipe applet; [Kitchen handoff and maintenance guide](personal/projects/kitchen/README.md) |
| `personal/projects/songbook/` | Legacy redirects to the Tasty Shapes Songbook. Preserve query strings, fragments and the Google sign-in callback. |

Maintain the rehearsal app in `mishrs/tastyshapes` under `public/songbook/`. The old service workers here retire cached shells while preserving local charts and backups.

## Shared parts

- `style.css`: colours (as role variables, light and dark), fonts and common layout. Pages link it as
  `/style.css?v=square-3`; raise the number in every page when a change must bypass browser caches.
- `theme.js`: the round theme switch and the compact More menu. Each page's `<head>` sets the saved theme first, so colours never flash.
- `fonts/`: IBM Plex, self-hosted.
- **Shared header.** Keep the same HTML in the public pages and classroom header in `theme.js`. Run `python3 tools/check_navigation.py` after edits. On each main page,
  `aria-current="page"` marks the page you are on.

## Common changes

- **Publication:** in `research/index.html`, add an `<li>` under its year. `data-t` (topics) and `data-a`
  (applications) drive the filter chips; a `*` marks a student or postdoctoral collaborator. The entry count
  updates itself.
- **Course:** in `teaching/index.html`, update each course section, term, the CourseLink home URL, local schedules and study topic lists and lab anchors. Keep topic labels alphabetical within each coverage period. Match each link to a working Concept Library ID. The illustrations come from Decision Principles. CourseLink is the only resource link behind sign-in. Keep worksheets, full lecture decks, tests and keys private. Preserve the old /teaching/labs/ course fragments as shortcuts to the corresponding class lists. If the course lineup changes, update the Teaching overview. Check touch, keyboard and pointer navigation.
- **Student:** in `lab/index.html`, add an `<li>` to the right section; wrap the name in a link if they have a page.
- **Music project** lives in `mishrs/tastyshapes` under `modelcollapse/public/` on a separate Cloudflare Worker. Update `rooms.json` there. Keep Tasty Shapes rehearsals in the band’s `public/room/` only.

## Preview

`python3 -m http.server` from the repo root, then open http://localhost:8000 (links are root-relative, so
opening files directly will not load the styles).


## In-page resources

Use square corners for every rectangular element, including selected navigation items, project names, filters, cards and controls. Keep circular symbols and data markers round. Omit dropdown arrows when details open in place. Keep the parent visible. Use an ordinary link for a different page. Use native details for static sections. The teaching panels reuse the live schedule, topic list, lab directory and rubric. Keep those URLs and their plain links for printing, sharing and script-free access.

Decision Principles is the public name at /library/. A principle is the idea, a model is how a visitor explores it, and a lab is a class activity. Preserve existing model IDs and hash links.

### Navigation and controls
Teaching links directly to the overview. Keep course links there. Give all navigation labels the same weight and distinguish the current page with colour. The shared stylesheet draws the Home icon. Keep the accessible name on the link and omit the tooltip. Lectures run from downloaded files. Omit secondary navigation rows and breadcrumbs. The Teaching home at /teaching/ introduces the instructor, both courses and three interactive examples. The schedules, rubrics and handouts belong inside each class. Pair the Mini-lecture button with Play or Measure in each lab and its inline preview. Keep #mcs4870 and #mcs4880 working. Check the house, links and theme switch on one centre line, including the compact More menu on phones.

Use soft rectangles for navigation, actions and expandable sections. Keep the active navigation item red and the filters compact. Keep the header words plain until active or hovered. Use the same header on every page, including the homepage.

### Teaching and Decision Principles
Students should be able to open a principle from a class, explore it, and return to the same open resource. Both URLs use the same header and navigation code. Keep /library/ and its existing #/p/ links shareable. Load individual models on demand. Check each catalog ID against the simulation filename before publishing. The streaks model has a shorter filename. Verify Back, reload, theme, filters and ordinary clicks from both entry points.

Use the same IBM Plex hierarchy, ink, tinted controls and spacing throughout. Keep pills for stateful filters. Keep slideshow controls visible in their own row except when presenting in fullscreen.

### Lab directories
Show the same eight dated panels in each lab directory and course panel. Each card opens a public activity. Post only the eight Judgment Lab stories and eight Discovery measures. Both sets of mini-lectures, class charts, blank worksheets, instructor copies and sample chats stay off the website, including unlinked files. Keep existing bookmarks, submission instructions, schedules and rubrics. Each 4870 story has three private decisions with partner discussions and a fourth discussion with AI.
