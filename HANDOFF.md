# HANDOFF — Calculus I Study Guide

Cross-session memory for the interactive calculus study guide. Read this before continuing work.

_Last updated: 2026-12-26._

## Current status (short version)

- **Main deliverable:** `calculus-guide.html` at repo root (~603 KB, generated; no `index.html`).
- **Source fragments:** `guide/00_overview.html`, `guide/t01.html`–`guide/t14.html`, `guide/appendix.html`, `guide/style.css`, `guide/app.js`.
- **Build:** `python3 guide/build.py` assembles the single HTML file; latest build was rerun after all current edits and is up to date.
- **User docs:** `README.md` contains the user guide and rebuild notes. This file replaces any earlier informal handoff notes.
- **Git:** changes are uncommitted; the user handles staging/committing. Do not push or rewrite history.
- **Content is complete** for all 14 topics plus appendix, but there are a few editorial cleanups and browser interaction tests still pending (see TODOs below).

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

Known validation results before the latest small text edits:

- KaTeX rendered 31,253 `.katex` elements, 0 `.katex-error`, 104 `.katex-display`.
- All 7 canvases had size 658×340 and populated readouts.
- Structural checks passed: 56 unique IDs, 0 duplicates, 39 internal anchors resolved, 4 PDF links exist.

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
- `guide/t14.html`: 64 problems spanning concavity, graphs/tables, sketch list, Taylor expansions, Taylor limits, exam FR Q1-style problems. Corrections already applied:
  - Problem 19 (`y=sqrt(1-e^{-x^2})`): corrected to concave down on `(-∞,0)` and `(0,∞)`, no inflection, V-shaped corner at 0.
  - Problem 16a coefficient corrected to `-209/1728`.
  - Problem 6 (HA13 Q2a) clarified removable discontinuity / continuous extension at `x=1`.
  - Problem 17 asymptote-side wording cleaned (`5/(2x)+O(x^{-2})`; above for `x→+∞`, below for `x→-∞`).
  - True/false (d) (concave-up local max) rewritten with strict vs non-strict caveat and proof.
  - Flat-tangent/monotonicity wording corrected for `sin(π/(1+x⁴))` and quartic sketch; trig branch asymptote wording cleaned.
  - MC item 13 (`x²+2026x+2 sin x`) solution: infinitely many inflections at `x=kπ`; still verify original MCQ options if retaining exam attribution.
  - Taylor expansion checks across all t14 Taylor problems were done manually and match.
- `guide/appendix.html`: formula sheet, exam toolkit, top mistakes, past-paper index, 22 MC + 4 FR mixed simulation; duplicated MC option fixed earlier. Mathematical audit of the mixed simulation done (answers and computations verified).
- `guide/build.py`, `guide/style.css`, `guide/app.js` written; `node --check guide/app.js` passes.
- `calculus-guide.html` rebuilt (current size ~603 KB) after latest t14/t04/t03 edits.
- `README.md` user guide written; `HANDOFF.md` (this file) created.
- Earlier headless Chrome check confirmed KaTeX and widgets render.

## TODOs / next steps

### 1. Editorial cleanup of stream-of-consciousness leftovers (low risk, high polish)

Several solutions still contain informal self-talk or stray punctuation. Search with:

```bash
grep -RniE "wait|let's|actually|hmm|probably|not sure|simpler:|careful:|messy|infinite\?|acceptable" guide/*.html
```

Known spots seen at last scan (line numbers approximate, may shift):

- `guide/t01.html` ~255–259: multiple-choice solution has `if k?` and `a=-3/2? At tangent slopes...` stream wording.
- `guide/t04.html` ~155: "cleanest proof ... after taking n-th roots? Actually ..." cleanup.
- `guide/t05.html` ~233, ~264: "Set slope 1=2? Impossible", `k=lim f/x=0? More directly` meta wording.
- `guide/t07.html` ~97: `e^{1/x}` at 0 `?` wording.
- `guide/t08.html` ~86: `\frac{1/h}{h}? precisely,` stray artifact; ~109 and ~134 have `?` rhetorical/self-correction wording; also "makes the Chain Rule looks like cancellation" grammar.
- `guide/t09.html` ~207: "(but infinite? finite)"; ~245: "at a=2? 8-6=2≠-2" wording.
- `guide/t10.html` ~62, ~183: punctuation/self-talk (`(the point (1,-1)? ...`, `decreases? simpler:`).
- `guide/t13.html` ~217: "take p(x)=x^3-x on [-2,2]? There p(-2)=p(2); better take..." cleanup.
- `guide/t14.html` ~461: "Second-derivative analysis is messy; ... enough for the main shape" meta wording (acceptable but could be tightened).
- `guide/appendix.html`:
  - MC 9 explanation: remove awkward "the domain of values is [f(0),f(2)]-ish, not needed".
  - FR Q3(b): classification wording says "nothing special ... If the question is ..." — state clearly: `y'(1)=-4/5≠0`, so neither local max nor min as `y(x)`.
  - FR Q4(a): rewrite stream-of-consciousness global extrema paragraph cleanly (global min `-2` at `x=1` and `x=-2`; global max `2` at `x=-1` and `x=2`).
- Also consider removing "Any valid N is acceptable" meta phrasing in `t03` solution if desired (not necessary).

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
