# sandeepmishra.ca

Static site: plain HTML, one stylesheet, one small script. No build step. GitHub Pages serves the `master`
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
| `personal/`, `music/` | outside work |
| `personal/projects/kitchen/` | household recipe applet; [Kitchen handoff and maintenance guide](personal/projects/kitchen/README.md) |
| `personal/projects/songbook/` | Songbook, the Tasty Shapes rehearsal app. The previous personal Bandstand URL forwards query and fragment links here. |

Songbook uses the shared theme and the existing sheet. Bump the shell version in songbook-sw.js when changing cached assets. Keep the song and show snapshot keys stable. The page is unlisted in search engines by request (noindex) and has no authentication.

## Shared parts

- `style.css`: colours (as role variables, light and dark), fonts and common layout. Pages link it as
  `/style.css?v=fold-1`; raise the number in every page when a change must bypass browser caches.
- `theme.js`: the light-bulb toggle and the Teaching disclosure. Each page's `<head>` sets the saved theme first, so colours never flash.
- `fonts/`: IBM Plex, self-hosted.
- **The header is copied into every page.** A change to the navigation or the Teaching menu goes into all of them;
  `aria-current="page"` marks the page you are on.

## Common changes

- **Publication:** in `research/index.html`, add an `<li>` under its year. `data-t` (topics) and `data-a`
  (applications) drive the filter chips; a `*` marks a student or postdoctoral collaborator. The entry count
  updates itself.
- **Course:** in `teaching/index.html`, update each course section, term, the CourseLink home URL, local schedules and study topic lists and lab anchors. Keep topic labels alphabetical within each coverage period. Match each link to a working Concept Library ID. The illustrations come from Decision Principles. CourseLink is the only resource link behind sign-in. Keep worksheets, full lecture decks, tests and keys private. Preserve the old /teaching/labs/ course fragments as shortcuts to the corresponding class lists. If the course lineup changes, update the Teaching menu in every shared header. Check touch, keyboard and pointer navigation.
- **Student:** in `lab/index.html`, add an `<li>` to the right section; wrap the name in a link if they have a page.
- **Music project:** `music/index.html` has a commented template.

## Preview

`python3 -m http.server` from the repo root, then open http://localhost:8000 (links are root-relative, so
opening files directly will not load the styles).


## In-page resources

Use a rounded control with a chevron when details open in place. Keep the parent visible and mark the active control in saffron. Use an ordinary link for a different page. Use native details for static sections. The teaching panels reuse the live schedule, topic list, lab directory and rubric. Keep those URLs and their plain links for printing, sharing and script-free access.

Decision Principles is the public name at /library/. A principle is the idea, a model is how a visitor explores it, and a lab is a class activity. Preserve existing model IDs and hash links.

### Navigation and controls
Teaching itself opens the list. The old arrow split one action into two small targets. Keep Teaching home first in the persistent Teaching menu, followed by both courses and Decision Principles. Removing the old course list had also hidden the only menu route to the overview. Preserve the original link when the label becomes a menu button. Omit secondary navigation rows and breadcrumbs. The Teaching home at /teaching/ introduces the instructor, both courses and three interactive examples. The schedules, rubrics and handouts belong inside each class. Pair the Mini-lecture button with Play or Measure in each lab and its inline preview. Keep #mcs4870 and #mcs4880 working. Check the logo, links and bulb on one centre line, including the compact More menu on phones.

Use soft rectangles for navigation, actions and expandable sections. Reserve pills for selectors that toggle a state, including Decision Principles filters. Keep the header words plain until active or hovered. Keep the homepage instructor shortcut and the home link on inner pages.

### Teaching and Decision Principles
Students should be able to open a principle from a class, explore it, and return to the same open resource. Both URLs use the same header and navigation code. Keep /library/ and its existing #/p/ links shareable. Load individual models on demand. Check each catalog ID against the simulation filename before publishing. The streaks model has a shorter filename. Verify Back, reload, theme, filters and ordinary clicks from both entry points.

Use the same IBM Plex hierarchy, ink, tinted controls and spacing throughout. Keep pills for stateful filters. Keep slideshow controls visible in their own row except when presenting in fullscreen.

### Lab directories
Show the same eight dated panels on the lab page and inside each course's Labs panel. The whole rectangle opens the activity. Keep the adjacent Mini-lecture link independent. Keep the mini-lecture illustrations for The Regulars and a different visual for each Discovery measure. Each 4870 lab has four private decisions, four short comparisons and one individual AI chat. Matching choices can hide different reasons. Keep the worksheets and chat samples private. Preserve the old /teaching/market-day/ bookmarks. Remove the detour through a sample exercise. Keep submission instructions, the schedule and the rubric within reach.
