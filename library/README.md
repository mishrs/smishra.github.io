# Concept library

Where we are, what is next and the standing rules live in one place: the **roadmap** tab of the Concept library sheet.
This file only explains how the code is organized.

The library of timeless, mathematically modelled principles, as a website: a map of every principle, three rows of
chips that light up what they match, and one page per principle with its simulation.

Open `index.html` (live at sandeepmishra.ca/library). This folder in the website repo is the only copy of the code. Routes: `#/` is the map (`#/?course=MCS*3620&problem=weigh%20costs` filters it); `#/p/<id>` is a principle.

## Files

| file | what it holds |
|---|---|
| `data/library.csv` | the sheet's library tab (source of truth is the sheet) |
| `data/principles.js` | generated from the CSV: never edit by hand |
| `data/taxonomy.js` | the three families, the chip rows, and how a principle is sorted into each |
| `js/core.js` | namespace, palette, helpers |
| `js/stage.js` | the player: beats, play and explore, drag, lever, counters; scales as one picture |
| `sims/<id>.js` | one simulation each, keyed by the principle's id |
| `js/covers.js` | one cover drawing per principle id: add one with each new principle |
| `js/map.js` | the home map and chip filter |
| `js/page.js` | a principle's page |
| `js/app.js` | routing and the casual/formal bowtie |
| `js/kit.js` | drawing parts the simulations share: axes, handle, curves, dot crowds |
| `css/site.css` | the library's own styles; colours and fonts come from `/style.css` |
| `tools/build_data.py` | CSV to `data/principles.js` |
| `tools/sim_tags.py` | rewrites the simulation `<script>` tags in `index.html` from `sims/` |
| `tools/check_steps.py` | plays every simulation and reports broken steps and script errors |
| `tools/shoot_site.py` | screenshots of the map and sample pages, with a drag and filter smoke test |
| `tools/references.csv` | reference list kept with the library |

## Rules

The standing rules are in the sheet's roadmap tab. The player enforces the one-change rule (see Steps below).

## Common changes

- **Edit or add principles:** change the sheet, download the library tab as CSV to `data/library.csv`, run
  `python3 tools/build_data.py`. Rows with status `simulated` or `admit` appear; ids come from the name, without the parenthesis.
- **Add a simulation:** copy a file in `sims/`, name it `<id>.js`, register it as `LIB.sims['<id>']`, and run
  `python3 tools/sim_tags.py`. It needs `counters`, `lever`, `init`, `beats`, `track` (`x0`, `x1`, `fromX`),
  `build(svg)` and `render(state)` returning `{counts, show, total}`; optionally `resolve(state)` for computed positions
  (`x: 'best'`) and `tick(state, dt)` for a crowd that responds over time. The drawing area is the SVG viewBox
  `0 72 1000 345`; mark the draggable element with class `handle`. The slider shows once a step sets `slider: true`.
- **Steps:** as many as the explanation needs. Each step is `{set: {oneKey: newValue}, cap: '…'}`: exactly one thing
  changes, and the caption says what that change shows, picking up from the step before. Consequences of that one
  change (counters, a crowd responding, a best line that moves with the lever) are allowed. The last step is
  `{explore: true, cap: '…'}` and changes nothing. The player checks this on load and says so in the caption if a step
  breaks it.
- **Change chips:** edit `data/taxonomy.js`. The discipline, application and course chips read the
  sheet's columns of the same names.
