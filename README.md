# sandeepmishra.ca

Static site: plain HTML, one stylesheet, one small script. No build step. GitHub Pages serves the `master`
branch, so a push publishes. The concept library has its own notes in [library/README.md](library/README.md).

## Pages

| folder | page |
|---|---|
| `/` (`index.html`) | home |
| `research/` | publications, filterable by topic and application |
| `teaching/` | [MCS*4870](https://sandeepmishra.ca/teaching/#mcs4870) and [MCS*4880](https://sandeepmishra.ca/teaching/#mcs4880), course links and optional simulations by topic |
| `teaching/market-day/` and `teaching/discovery/` | classroom examples and the two lab directories |
| `library/` | concept library |
| `consulting/` | Adaptive Ventures Consulting |
| `lab/` | current and former students |
| `models/state-dependent-risk-taking/` | interactive version of the 2018 model |
| `personal/`, `music/` | outside work |
| `personal/projects/kitchen/` | household recipe applet; [Kitchen handoff and maintenance guide](personal/projects/kitchen/README.md) |
| `personal/projects/songbook/` | Songbook, the Tasty Shapes rehearsal app. The previous personal Bandstand URL forwards query and fragment links here. |

Songbook uses the shared theme and the existing sheet. Bump the shell version in songbook-sw.js when changing cached assets. Keep the song and show snapshot keys stable. The page is unlisted in search engines by request (noindex) and has no authentication.

## Shared parts

- `style.css`: colours (as role variables, light and dark), fonts and common layout. Pages link it as
  `/style.css?v=teaching-w27`; raise the number in every page when a change must bypass browser caches.
- `theme.js`: the light-bulb toggle and the Teaching disclosure. Each page's `<head>` sets the saved theme first, so colours never flash.
- `fonts/`: IBM Plex, self-hosted.
- **The header is copied into every page.** A change to the navigation or the Teaching menu goes into all of them;
  `aria-current="page"` marks the page you are on.

## Common changes

- **Publication:** in `research/index.html`, add an `<li>` under its year. `data-t` (topics) and `data-a`
  (applications) drive the filter chips; a `*` marks a student or postdoctoral collaborator. The entry count
  updates itself.
- **Course:** in `teaching/index.html`, update each course section, term, the CourseLink home URL, local schedules and study topic lists and lab anchors. Keep topic labels alphabetical within each coverage period. Match each link to a working Concept Library ID. The illustrations come from the library. CourseLink is the only resource link behind sign-in. Keep worksheets, full lecture decks, tests and keys private. Preserve the old /teaching/labs/ course fragments as shortcuts to the corresponding class lists. If the course lineup changes, update the Teaching menu in every shared header. Check touch, keyboard and pointer navigation.
- **Student:** in `lab/index.html`, add an `<li>` to the right section; wrap the name in a link if they have a page.
- **Music project:** `music/index.html` has a commented template.

## Preview

`python3 -m http.server` from the repo root, then open http://localhost:8000 (links are root-relative, so
opening files directly will not load the styles).
