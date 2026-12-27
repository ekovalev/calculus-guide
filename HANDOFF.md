# HANDOFF — Calculus I Study Guide

Cross-session memory for the interactive calculus study guide. Read this before continuing work.

_Last updated: 2026-12-27._

## Current status (short version)

- **Main deliverable:** `calculus-guide.html` at repo root (630,682 bytes, generated; no `index.html`).
- **Source fragments:** `guide/00_overview.html`, `guide/t01.html`–`guide/t14.html`, `guide/appendix.html`, `guide/style.css`, `guide/app.js`.
- **Build:** `python3 guide/build.py` assembles the single HTML file; latest build was rerun after all current edits and is up to date.
- **User docs:** `README.md` contains the user guide and rebuild notes. This file replaces any earlier informal handoff notes.
- **Git:** changes are uncommitted; the user handles staging/committing. Do not push or rewrite history.
- **Content is complete and mathematically audited** for all 14 topics plus appendix. Browser interaction tests remain pending (see TODOs below).

## Project objective and scope

Build one comprehensive, interactive first-semester calculus study guide from the PDFs in `data/`:

- 14 topics: (1) Functions; (2) Equations & inequalities; (3) Infinite sequences; (4) Limits of sequences; (5) Limits of functions at infinity & asymptotes; (6) Limits at a point & special limits; (7) Continuity & properties of continuous functions; (8) Derivative definition, rules, chain rule; (9) Differentiability, tangent & normal lines; (10) Inverse & implicit differentiation; (11) Related rates & motion; (12) Maxima, minima & optimization; (13) Rolle's theorem & Mean Value Theorem; (14) Concavity, inflection, curve sketching & Taylor.
- Per topic: concise intro + theorems + cheat sheet, small diagnostic warm-up, in-depth theory with analogies and geometric/physical meaning, large precise problem bank (drawing heavily on classwork/homework, paraphrased/similar), overview of connections to earlier/later topics, optional videos/articles.
- Interactive HTML5 graphs where useful; KaTeX typesetting acceptable (internet needed).

## Build and validation commands

Run from `/Users/eugene/workspace/calculus-exam`:

```bash
python3 guide/build.py          # rebuild calculus-guide.html from guide/
node --check guide/app.js       # JS syntax check
```

Headless Chrome rendering check (loads CDN, check `.katex` / `.katex-error` counts, canvases, widget readouts):

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-sandbox --allow-file-access-from-files --virtual-time-budget=15000 --dump-dom "file:///Users/eugene/workspace/calculus-exam/calculus-guide.html"
```

Previous custom Python validation checked: unique IDs, balanced HTML parser stack, internal anchors resolve, PDF links exist, all widget canvases/controls exist once, 14 completion buttons, balanced math delimiters per fragment. Re-run/extend these checks after content or JS edits.

Latest validation results after the final audit edits and rebuild:

- KaTeX rendered 10,681 `.katex` elements, 0 `.katex-error`, 148 `.katex-display`.
- All 7 canvases had size 658×340 and populated readouts.
- Structural checks passed: 51 unique IDs, 0 duplicates, all internal anchors resolved, 4 PDF links exist, no broken local links, all `ol.prob-list` numbering starts verified, 14 completion buttons.

## Architecture and conventions

- **Build:** `guide/build.py` has `TOPICS` list, a `SIDEBAR` template (generated topic links), concatenates fragments, inlines `style.css` and `app.js`, and loads KaTeX 0.16.11 from jsDelivr with auto-render delimiters `\[...\]` (display) and `\(...\)` (inline), `throwOnError: false`, ignored tags `script,noscript,style,textarea,pre,code,option`.
- **Edit sources only:** edit `guide/*.html`, `guide/style.css`, `guide/app.js`, then rebuild. Never hand-edit generated `calculus-guide.html`.
- **Math/HTML:** use `\(...\)` and `\[...\]`; escape `<` as `&lt;`; avoid raw ambiguous `&` in aligned math; cleaning OCR artifacts for mathematical correctness is preferred over verbatim copying.
- **Sidebar/JS contract:** expects `#sidebar`, `#menuToggle`, `#navSearch`, `#progressBar`, `#progressLabel`, `.complete-btn[data-topic]`, nav anchors `#home`, `#t01`–`#t14`, `#appendix`, `#past-papers`, `#mixed-simulation`. Appendix intentionally has no completion button; progress label/bar stay hardcoded to 14 topics.
- **Progress persistence:** `localStorage` key `calculus-guide-progress-v1`; object maps topic ID to boolean. Toggle button updates classes and label. Search filters sidebar nav links only.
- **Problem lists:** `ol.prob-list` restarts numbering per list; continuation lists use `start` plus `style="counter-reset: prob N"`. Collapsible solutions use `<details><summary>Solution|Check|Answer</summary>`.
- **Interactive widgets (7):**
  - t01: `plotTransform` / `trFn,trA,trB,trH,trK,trOut`
  - t03: `plotSequence` / `seqFn,seqN,seqOut`
  - t08: `plotSecant` / `secH,secOut`
  - t09: `plotDeriv` / `derivFn,derivA,derivOut`
  - t12: `plotOpt` / `optT,optOut`
  - t13: `plotMVT` / `mvtC,mvtOut`
  - t14: `plotConcavity` / `concB,concOut`
- **README:** written as the user-facing guide (entry point, features, usage, troubleshooting, layout, rebuild).
- **Appendix PDF links:** relative paths like `data/previous_years_exams/ms_FR_January_2025_Calculus.pdf` — require opening the HTML from the repo root (or preserving the repo folder structure).

## Source material and extraction

- 43 course PDFs were extracted to `_extracted/` using a transient `pypdf` install. Useful sources for future edits/reference:
  - `_extracted/home_assignments__HA_13_Concavity_and_Inflection_Points.txt`
  - `_extracted/class_work__Calc2026_Class14.txt`
  - `_extracted/lectures__Lecture_14_2026_27_AB.txt`
  - `_extracted/previous_years_exams__ms_FR_December_2023_Calculus.txt`
  - `_extracted/previous_years_exams__ms_FR_January_2025_Calculus.txt`
  - Other `_extracted/` files cover classes, home assignments, lectures, and MC answer keys.
- Original past papers live in `data/previous_years_exams/` (4 PDFs: Dec 2023 MC + FR, Jan 2025 MC + FR).
- Earlier verified exam facts already embedded in pages: FR 2023 Q2 min segment length, Q3 implicit curve, Q4 f′ graph, Q5 table/IVT/inverse; FR 2025 Q1–Q4 and Q5 implicit curves. Check extracted sources before changing exam-derived solutions.

## Completed work

- All 14 topic pages `guide/t01.html`–`guide/t14.html` written, with `data-topic` and completion button.
- Comprehensive mathematical audit completed across `guide/00_overview.html`, `guide/t01.html`–`guide/t14.html`, and `guide/appendix.html`:
  - Worked examples, warm-up checks, theory statements, problem solutions, MC choices, and source answer keys were re-derived rather than trusted. Tricky algebra, limits, root counts, extrema, and branch values were checked with SymPy/mpmath and the extracted PDFs where needed.
  - Topic 3 limit proofs were rewritten to begin from the explicit ε-N definition: arbitrary ε>0, construct N(ε), then verify the definition (with analogous ε-δ/ε-M proofs elsewhere).
  - Corrected missing hypotheses/domain/continuity issues (Inverse Function Theorem, inverse second derivative, EVT/continuity uses, endpoint/extremum conventions, Rolle/MVT, implicit point classification), sign charts and extrema, Lambert-W branch value `W_{-1}(-\ln2/2)=-\ln4`, optimization endpoints/suprema, root-count tables, and MC options/answer labels.
  - Fixed stale counts and problem numbering; removed stream-of-consciousness leftovers, dangling options, and stray punctuation.
- Selected concrete fixes:
  - `t12`: Problem 5(c) sign chart; Problem 7 non-strict behavior at `x=1`; Problem 8 endpoint extrema; Problem 12 even/odd critical-point sketch; Problems 20–21 extrema and root table; Problem 32 wire supremum; Problem 35 continuity hypothesis; Problem 36 MC answer `(d)` local maximum at `0`; Problem 41 non-simple zeros of `f'` can give no extrema.
  - `t10`: Inverse Function Theorem hypotheses/proof; Lambert-W derivative; Problem 6 `f'≠0`; Problem 7 point checks; Problem 46(b) implicit differentiation.
  - `t11`: Problem 31 EVT/Fermat proof (`II and III only`); Problem 45 exact distance `6+8√3/9`; missing MC options restored.
  - `t13`: MC 14 answer `(a) α=β`; MVT proof and wording.
  - `t14`: monotonicity, concavity, branch/domain, T/F, and numbering corrections.
  - `appendix`: formula-sheet, mixed-simulation, and explanation corrections; simulation clearly labelled 22 MC + 4 FR (real exam 30 MC/90 min).
- `guide/build.py`, `guide/style.css`, `guide/app.js`; `node --check guide/app.js` passes.
- `calculus-guide.html` rebuilt (630,682 bytes).
- `README.md` user guide written; `HANDOFF.md` (this file) maintained.
- Latest headless Chrome render and structural checks passed (see counts above).

## TODOs / next steps

### 1. Optional wording polish (not mathematical errors)

The main editorial scan is complete. Remaining informal but acceptable phrases include:

- `guide/t14.html`: arccos sketch says "Second-derivative analysis is messy; ... enough for the main shape" (could state concavity explicitly: left branch concave down, right branch concave up).
- `guide/t03.html`: parenthetical "Any valid N is acceptable; a geometric bound is enough."

### 2. Browser interaction tests (not yet done)

- Click completion buttons, reload, confirm `localStorage` persistence, progress text/bar, sidebar `.done` markers; click again to unmark.
- Search box filtering (case-insensitive), clearing search restores all links.
- Mobile menu toggle and link-click auto-close.
- Anchor navigation / active-section highlighting; appendix anchors.
- Change each widget control (sliders/selects) and verify readout/canvas updates without JS errors.
- Take screenshots to check layout/overflow, especially long display math and mobile width.
- Re-run headless Chrome KaTeX check after final edits (expect 0 `.katex-error`).

### 3. Optional quality improvements

- `plotConcavity` uses fixed y-range `[-9,9]`, which clips the outer graph for larger `|b|`; central inflection remains visible. Optional: dynamically scale y-range to keep more of the curve in view. Do not redesign CSS.
- Re-verify the exact source/options for t14 MC 13 (`x²+2026x+2 sin x`) if you want to keep the exam-derived label; mathematically the answer (infinitely many inflections at `kπ`) is confirmed.
- Consider adding a brief validation script (outside `guide/` or documented in handoff) if repeated verification becomes frequent; none currently committed.

### 4. After any edits

Rebuild (`python3 guide/build.py`), run `node --check guide/app.js`, re-run structural/headless checks, and update this handoff's status/TODOs. Leave git staging/commits to the user.

## Gotchas

- Do not run `@opus-review` automatically; only if user explicitly asks.
- `tidy` is an old HTML4 parser and reports false errors on HTML5 tags; use Python HTMLParser-based structural check or browser DOM instead.
- Extra `\[` in a delimiter-balance check may be LaTeX line-break spacing `\\[2pt]`, not a math delimiter error.
- Progress total hardcoded to 14 in JS; appendix intentionally uncounted.
- `guide/app.js` runs immediately at end of body; KaTeX auto-render runs after CDN scripts load. If offline, raw `\(...\)` text remains.
- Random/transient Python installs: project has `.venv` via `uv` (`pyproject.toml`, `uv.lock`); no runtime Python dependency for the guide or build script.
