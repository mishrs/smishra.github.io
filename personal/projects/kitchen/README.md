# Kitchen — project handoff

**2026-12-21 · v8** — Continuous cooking view, sticky theme switch, Kitchen mark and direct Google editor. FI1 revision 3 adds 1 cup broth with the coconut milk.

- [Live applet](https://sandeepmishra.ca/personal/projects/kitchen/?v=8)
- [Master workbook](https://docs.google.com/spreadsheets/d/1vbsb2CxCRJ-p4iaImYpg3ZBvAX4oMWHJBoz9emrOetY/edit?gid=770001)
- [Cart](https://sandeepmishra.ca/personal/projects/kitchen/?v=8#planner)

## Intent and design decisions

A household recipe library and iterative recipe-improvement tool. The Google Sheet is the authoritative recipe data, not the website or the offline snapshot. Use the same visual language as the rest of sandeepmishra.ca: IBM Plex, shared light/dark theme, pill controls, sparse layout, comfortable text, and large touch targets. Cooking mode should prioritize reading at a distance and require minimal interaction. No external recipe images or unnecessary decorative content.

Workflow: choose a recipe → add batches to cart → buy ingredients → cook with one scrollable page and screen wake lock → evaluate the exact recipe version and suggest next-time quantities → review the feedback and revise the workbook. Feedback is a suggestion, never an automatic overwrite. Keep real user decisions separate from assumptions.

## Architecture

No framework, package install or build step. GitHub Pages publishes the repository's master branch. Serve the repo root when testing locally (`python3 -m http.server 8000`); Google API access may be restricted to the production origin. Use the live site to test integration.

| File | Responsibility |
| --- | --- |
| `index.html` | App shell, shared site header, sticky Kitchen/cart/wake-lock controls, view containers, asset version parameters. |
| `kitchen-v3.css` | Applet-only layout, responsive styling, status colours, accessible focus, cooking and feedback controls. Theme roles come from `/style.css`. |
| `kitchen-v3.js` | Collection browsing/filter/search/sort, hash routing, recipe detail, ingredient checklists, continuous cooking view, wake lock, large text, initial offline/cache handling. |
| `kitchen-connect.js` | Sheets public read, normalized schema parser, validation, refresh/cache, OAuth/Picker for editor access and feedback writes, revision snapshots/fingerprints and append logic. |
| `kitchen-editor.js` | Recipe dialog, grant check, stable ID lookup, conflict detection, changed-cell write and readback. |
| `kitchen-extras.js` | Local cart, shopping aggregation, pantry check-off, Zehrs searches, combined evaluation/quantity feedback, history. |
| `kitchen-nutrition.js` | Canadian Nutrient File lookups, heuristic generic food matching, edible-weight estimates and overrides, partial nutrient totals and serving selection. |
| `recipes.json` | Offline starter copy; 2026-12-19 snapshot with FI1 updated December 21. Live data takes precedence. |

Routing is hash-based: empty hash = recipe library; `#recipe/<id>`, `#cook/<id>`, `#feedback/<id>`, `#planner`. Recipe IDs are stable, not sheet row numbers. Existing IDs retain historical prefixes for saved carts/deep links; internal collection keys `v2`, `original`, `ideas` map to Recipes, Archive, Ideas.

## Workbook contract

The workbook is readable by anyone with the link. Only authorized editors can change it or submit feedback. The original source tabs (Sheet1, V2, Sheet2) are hidden, not deleted, and should not be edited as the active source. At handoff: **31 current recipes, 16 archived versions, 18 ideas; 65 entries in total**. Sixteen overlapping original recipes moved to Archive, and four original-only recipes were retained in Recipes. PK4's missing title was restored from the original. Eight ingredient strings received unambiguous package/unit typography normalization. No missing serving counts were invented.

All three recipe tabs share these exact headers (order can change; spelling should not):

```
Status | Meal | Code | Cuisine | Main | Format | Servings | Revision | Flavor | Ingredients | Prep | Cook | Finish | Method | Equipment | Notes | Favorite | Set | Time | Recipe ID
```

- Required fields per row: **Status, Meal, Code, Ingredients**. Blank rows are ignored. Invalid or duplicate ID/code rows are skipped and reported rather than causing the complete import to fail. Active recipe codes must be unique within Recipes (case-insensitive); permanent IDs must be unique across collections.
- Status dropdown choices: `Passed` (green), `Not tried` (white), `Blue (source)` (preserved ambiguity), `Idea` (grey). Conditional formatting controls the meal/status colours. Change the dropdown rather than manually painting cells. Ideas' former group colours were not approval statuses.
- Ingredient and flavor lists are separated by semicolons or newlines. Include quantities, units and package weights when known. The app deliberately does not guess unknown weights.
- Servings is the real batch yield; blank means **confirm**, not a default. Existing “4+” style yields are preserved, not treated as exact.
- Keep the Code and Recipe ID stable when editing. For new rows, a unique fallback ID is derived from the code if Recipe ID is blank; explicitly populate Recipe ID for durable links when possible.
- Before a substantial revision, copy the prior recipe to Archive and give the archived copy a distinct Recipe ID, retaining its Code and old Revision. Increment Revision in Recipes, then make changes. This is currently manual; there is no automatic archival trigger. A saved feedback snapshot remains exact even if a recipe is later edited.
- The parser reads named tabs and column headings, up to 5,000 rows per tab. The existing prepared grids have 500 rows and status validation/formatting through row 500; extend these if needed.

### Feedback tab

Exact headers:

```
Feedback ID | Date | Recipe code | Recipe title | Recipe version | Taste | Effort | Would cook again | Keep | Change | Notes | Recipe ID | Revision fingerprint | Recipe snapshot
```

One submission = one row, appended with RAW values. Feedback ID is a locally generated UUID used for retry deduplication. Date is ISO timestamp. Recipe snapshot is JSON of recipe fields; fingerprint is a revision-prefixed, deterministic non-cryptographic hash of the relevant recipe content. Multiple-choice responses cover taste, effort and whether to cook again. The Change cell records human-readable `original ingredient → suggested amount` lines plus other proposed changes; blank suggestions are omitted. Less/More choices are intentionally qualitative, or enter an exact amount/unit (0 = omit). Previous feedback is read from the same workbook. Keep feedback public-safe: the whole workbook, including Feedback, is readable by link.

## Google integration / operational notes

- Public read uses Sheets API with a website-referrer/API-restricted browser key. The existing Google Cloud Audio Lab project also serves Kitchen; Sheets, Drive and Picker APIs were enabled. The browser key is deliberately exposed in shipped JS and restricted to Sheets/Picker and approved website referrers. Do not add private API keys, client secrets, access tokens, or other credentials to GitHub, documentation, or localStorage.
- Google OAuth is only loaded on an explicit editor or feedback sign-in. Scope: `https://www.googleapis.com/auth/drive.file` (file-specific access), not broad Drive access. The Drive check and Picker select the exact Meal planning workbook. An editor grant is required; authorization for a public reader is insufficient. If Picker fails, verify the workbook selection, API enablement, authorized website origin and key referrers (including Google Picker's docs.google.com origin), then wait for Google configuration propagation.
- Read refresh on entry, manually using Refresh, every 60 seconds while visible, and on return to a stale tab. Cached recipes and starter snapshot are clearly fallback data; live state is shown in the library. Requests time out and retry. A refresh does not replace an open cooking/feedback recipe's in-memory content. Unchanged refreshes avoid rerendering; changed cart data preserves scroll position.
- Tokens are memory-only; on refresh/reload/expiry, sign in again to save. Reading recipes requires no sign-in. Failed feedback writes retain local drafts. Do not mark a save successful without an actual Sheets response.
- The cart, checkboxes and feedback drafts are local to this browser/device, not shared across devices or users. Saved feedback is shared through Sheets. Cart plus/minus counts entire recipe batches. Combining occurs only for matching descriptions and units (some safe unit aliases/conversions). Unknown/missing recipe entries are warned about; their ingredients cannot be included.
- Zehrs links are product searches, not a cart API. Select actual product/package sizes and add items manually on Zehrs. No account integration, automatic bulk cart, or purchase automation.
- Nutrition uses generic Health Canada Canadian Nutrient File data (public reference API; no key). Calculations use known gram weights or available CNF volume conversions, and user-reviewed overrides; stated weight ranges use their labelled midpoint. Brand-specific food matching, missing grams, or missing nutrient values can produce incomplete totals. Displays identify partial subtotals and distinguish whole batch vs selected portions. It is an estimate, not a nutritional label.

### Browser state keys

- `kitchen-master-cache-v8`: normalized recipe data and last refresh time.
- `kitchen-planner-v3`, `kitchen-pantry-v3`: saved cart and pantry checks.
- `kitchen-checks:<id>:<fingerprint>`: cooking checklist, revision-specific.
- `kitchen-feedback-draft:<id>:<fingerprint>`: incomplete evaluation, proposed amounts, and retry UUID.
- `kitchen-large`: large cooking text preference.
- `kitchen-nutrition:<id>`: ingredient-name-keyed food/gram overrides.
- Shared site theme key: `theme`.

Preserve existing local state keys and IDs on updates. Do not clear a user's local data during testing.

## Release checklist / verified baseline

On 2026-12-19, the actual deployed v7 applet was validated with an ordinary viewport and a 390×844 phone-size viewport. All 65 workbook rows were reconciled, with the normalized parser tested against reordered columns and duplicate rows. Live read succeeded without OAuth. All JS files passed syntax parsing; the browser reported no JavaScript errors during the final checked flow.

Re-run after changes:

1. Load library from fresh and existing device states; verify live count (currently 31/16/18) and that a network failure shows cached/starter data rather than silently pretending it is live.
2. Search/select a recipe and exercise status, protein, cuisine and sort controls. Confirm same code in Archive navigates to the alternate version. Preserve the four original-only active recipes.
3. Open cooking mode; scroll through all steps, switch themes, finish into feedback, test large text/checkbox and cart visibility. Confirm no horizontal overflow at phone size. Test screen wake lock on actual cooking device (OS/browser can deny it or release it when hidden).
4. Add one temporary batch, open sticky cart, check merged amounts and Zehrs search links, remove exactly that batch. Preserve pre-existing meals and pantry state. Test cart warnings for unavailable recipes and stable scroll after background refresh.
5. Test nutrition (Thai chile chicken was used: actual CNF response included 6 of 8 entries), select a serving count, review food/weight inputs, close or navigate while fetching. A partial result must not look like the whole recipe.
6. Open cooking feedback. Verify all three questions are required; Less/More toggle, exact replacement amount and other notes are retained across navigation. Save with an actual editor only when expressly submitting real feedback, confirm correct revision and a single row. **No artificial feedback row was submitted to the live workbook in the baseline QA.** To test writes, use a disposable authorized test workbook/context or an explicitly approved test record.
7. Read feedback history; verify that it links to the correct recipe revision. Ensure failed saves retain drafts and double click/retry does not intentionally append a second row.
8. Inspect console, mobile layout and theme. On deploy, increment version query strings for changed JS/CSS in index.html; a stale canonical page may temporarily receive old asset URLs. Use `?v=<new-short-commit>` to verify current deployment and leave the user on that verified page. Check live Sheets sync once published.

## Editing from Kitchen

Open a recipe → Edit recipe → Sign in with Google → select Meal planning if prompted → Save changes. Editors can also sign in from the library. Access follows the existing workbook editor list. No credentials are stored on the website. Feedback remains a separate append operation.

Verify that readers cannot save, Cancel leaves the workbook unchanged and an expired session keeps the open form. The editor matches a unique explicit Recipe ID and named headers, compares the original snapshot, batches changed cells as RAW values and checks the result. This detects stale edits but simultaneous changes between read and write can race. Numeric revisions advance for content edits. Status-only edits keep the revision. No automatic archiving. Code and ID stay fixed. Use the workbook for new rows, archive copies or structural changes.

Unresolved human/data tasks:
- Confirm remaining serving counts and ambiguous package amounts from actual cooking. Do not infer yields from other revisions.
- Clarify the meaning of the one blue source recipe before changing its status.
- Obtain the first real authenticated feedback submission from Xine; check editor permission/authorization if blocked.
- If requested later, evaluate shared cross-device cart, bulk shopping integration, structured recipe version comparison, meal planning, and a weekly nutrition view. These are possibilities, not promised features or current priorities.

