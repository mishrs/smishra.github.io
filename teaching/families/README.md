# Decision families

An HTML presenter for the decision-family animations. Each family is one everyday scenario drawn as dots around a threshold, stepped through as a short sequence of slides.

## Using it

- Open `index.html` in a browser. It runs offline: the fonts are in `fonts/`, and nothing loads from the internet.
- **→**, space or a click on the slide: next step. **←**: back. **↓ / ↑**: next or previous family. The buttons under the slide do the same.
- **⛶ full screen** (bottom left, or the **f** key) fills the screen with the slide; Esc leaves it.
- The bowtie at the top switches between casual mode (the everyday question, e.g. "was it an accident, or on purpose?") and formal mode (the theory name, e.g. *signal detection*). The choice is remembered in the browser.
- Link straight to a step with `index.html?f=3&s=6` (family 4, step 7; both count from 0).

## Files

| File | What it holds | Edit it when |
|---|---|---|
| `data.js` | Every word: scenarios, pills, titles, theory names, conclusions, cautious and trigger-happy settings | you change any text |
| `engine.js` | Where every dot and line goes at every step, family by family | you change what an animation shows |
| `render.js` | Drawing, transitions, navigation, the bowtie toggle | you change how things look or behave |
| `index.html` | Page layout, styles, font loading | you change the page around the slide |
| `fonts/` | IBM Plex Sans (400, 600) and IBM Plex Serif (400, italic), SIL Open Font License | never |

## The visual grammar

Every family uses the same marks:

- **Dots.** Each dot is one countable everyday case; the grey caption above the dots says what one dot is.
- **Grey until known.** Dots take their colour (cyan or pink, the two pills) only once the truth is revealed.
- **Ring = confirmed.** The judgment held.
- **Dark outline and yellow halo = mistake.** The judgment failed.
- **One solid line = your rule.** Cases on one side are treated one way, cases on the other side the other way.
- **Motion.** Dots and lines move between steps when the situation changes: clouds pull apart, people respond, and in some games the truth itself changes because of what you or everyone else does.
- **At most one signature element per family**, labelled where it sits: the cost bar (look first?, learning), the friends' dashed lines (aggregation), the window (calibration), the favourite's dashed level (how much of each?), the "your call" zone (hand it off?), the payoff bars (me or us?), their dashed line (how do I come across?).

The legend always has exactly two entries: confirmed and mistake.

## The step sequence

Most families run ten steps (`KIND10` in `engine.js`):

| Step | Kind | What happens |
|---|---|---|
| 1 | abstract | the two possibilities in general terms; grey dots |
| 2 | scenario | the everyday case; grey dots |
| 3 | claim0 | always assume the left pill; only the confirmations show |
| 4 | poke0 | the truth is revealed; mistakes pop; "doubt if" |
| 5 | claim1 | always assume the right pill |
| 6 | poke1 | its mistakes pop |
| 7 | conclude | the reasoned line; conclude, because, watch for |
| 8 | cautious | the line shifts one way: more of one mistake, fewer of the other |
| 9 | trigger | the line shifts the other way |
| 10 | see | the two crowds pull apart: fewer of both mistakes |

Learning, aggregation, calibration and the beauty contest stop at step 7. What's really driving it? has its own seven steps (`split` reveals the hidden third factor; `see` randomizes the seats). The minority game adds a step where everyone uses the same rule and it defeats itself. Worth it? uses "need less" and "need more" in place of cautious and trigger-happy, because need moves the line.

## Adding or changing a family

1. Add or edit its entry in `data.js` (copy a similar family). `part` sets the side-band colour: state (blue), evidence (cyan), judge (apricot), stakes (mint), timing (yellow), model (purple), social (coral), crowd (pink, for games where the crowd sets the line itself or selects your mistakes). A family with its own step sequence also gives `titleMap`.
2. If it is a plain two-crowd family, add its code to the `for (const c of [...]) B[c] = ...` line in `engine.js` and give it a crowd size and seed in the set-up block at the bottom. Otherwise write a builder `B.X = (f, kind) => {...}` returning `{dots, lines, acts}` plus any signature element.
3. Open the page in a browser and run `validate()` in the console: it lists any step that is missing a title, theory name or setting.
