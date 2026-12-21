# sandeepmishra.ca

Static site: plain HTML, one stylesheet, one small script. No build step. GitHub Pages serves the `master`
branch, so a push publishes. The concept library has its own notes in [library/README.md](library/README.md).

## Pages

| folder | page |
|---|---|
| `/` (`index.html`) | home |
| `research/` | publications, filterable by topic and application |
| `teaching/` | courses; `teaching/families/` redirects to the library |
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
  `/style.css?v=3`; raise the number in every page when a change must bypass browser caches.
- `theme.js`: the light-bulb toggle. Each page's `<head>` sets the saved theme first, so colours never flash.
- `fonts/`: IBM Plex, self-hosted.
- **The header is copied into every page.** A change to the navigation or the Teaching menu goes into all of them;
  `aria-current="page"` marks the page you are on.

## Common changes

- **Publication:** in `research/index.html`, add an `<li>` under its year. `data-t` (topics) and `data-a`
  (applications) drive the filter chips; a `*` marks a student or postdoctoral collaborator. The entry count
  updates itself.
- **Course:** in `teaching/index.html`, copy a `<section class="project course">`, then add it to the Teaching
  menu in every header.
- **Student:** in `lab/index.html`, add an `<li>` to the right section; wrap the name in a link if they have a page.
- **Music project:** `music/index.html` has a commented template.

## Preview

`python3 -m http.server` from the repo root, then open http://localhost:8000 (links are root-relative, so
opening files directly will not load the styles).
