# Calculus I — Interactive Study Guide

A single-file, interactive HTML study guide for first-semester calculus (ICEF, 1st year), built from the course PDFs in `data/`.

## Open the guide

Open **`calculus-guide.html`** in a modern browser (Chrome, Safari, Firefox, Edge). There is no server or build step needed to use it, and no `index.html` — `calculus-guide.html` is the entry point.

- **Internet is recommended:** mathematical notation is typeset by KaTeX loaded from a CDN. Offline, the interactive graphs still work but formulas appear as raw LaTeX.
- The file is self-contained (CSS and JavaScript are inlined). Keep it in the repository root if you want the past-exam PDF links in the appendix to resolve; they point to `data/previous_years_exams/`.

## What's inside

- **Overview and study plan** — how to use the guide, the exam at a glance, a dependency roadmap, and a 14-day study plan.
- **14 topics**, each with:
  - a concise intro, key formulas/theorems, and a cheat sheet;
  - a short diagnostic warm-up with checks;
  - in-depth theory with analogies and geometric/physical meaning;
  - a large problem bank with full solutions, drawing on classwork, homework, and past exams;
  - a synthesis/connections section and optional video/article links.
- **Interactive graphs** embedded in relevant topics (function transformations, sequence behaviour, secant-to-tangent, derivative exploration, optimization, Mean Value Theorem, concavity/inflection).
- **Appendix** — one-page formula sheet, exam toolkit and presentation advice, index of past papers with PDF links, and a mixed 22-question multiple-choice + 4-question free-response simulation with solutions.

## How to use it

1. **Start on the overview** to see the roadmap and study plan. Each topic links to earlier and later topics.
2. **Do the warm-up first** for a topic. Click a problem to expand its check/solution. If you can solve most of them, skim the theory and go to the main problem set; otherwise read the theory carefully and retry the warm-up afterwards.
3. **Work the problem sets on paper** before revealing each solution. Problem labels (`core`, `standard`, `challenge`) indicate difficulty.
4. **Use the sidebar** to jump between topics, the formula sheet, past papers, and the mixed simulation. On narrow screens, use the **☰ Topics** button to open the sidebar.
5. **Search topics** with the sidebar search box to filter the navigation list.
6. **Track progress** with the *Mark topic completed* button at the end of each topic. Progress is saved in this browser's `localStorage` (key `calculus-guide-progress-v1`); the sidebar shows `n / 14 topics completed`. The appendix does not count toward the 14 topics. Clearing site data resets progress.
7. **Use standalone study sessions:** open a topic directly with its anchor, e.g. `calculus-guide.html#t12`; appendix sections are `#appendix`, `#past-papers`, and `#mixed-simulation`.
8. **Use the mixed simulation near exam time** as a timed dry run. Its solutions explain the reasoning and presentation, not just final answers.
9. **Interactive graphs:** drag the sliders or use the controls under each graph to see how parameters change the curve and the readouts. They work without internet.

## Notes and troubleshooting

- **Formulas show as raw LaTeX** → check your internet connection and reload; KaTeX is loaded from jsDelivr.
- **Past-paper links do not open** → make sure `calculus-guide.html` is opened from inside this repository so the relative `data/previous_years_exams/...` paths resolve.
- **Progress disappeared** → browser storage was cleared, or you opened the file from a different location/browser.
- **Printing/exporting:** use the browser's Print → Save as PDF. Expanded solutions print; collapsed `<details>` sections may need to be opened first depending on the browser.
- **Mobile layout:** the sidebar becomes a slide-out menu toggled by the ☰ button.

## Repository layout

```
calculus-guide.html      built single-file guide (the entry point)
guide/                   source fragments and build script
  build.py               assembles fragments into calculus-guide.html
  00_overview.html       homepage, roadmap, 14-day plan
  t01.html … t14.html    topic pages
  appendix.html          formula sheet, exam toolkit, past papers, simulation
  style.css              all styling
  app.js                 sidebar/search/progress + interactive canvas widgets
data/                    source PDFs, including data/previous_years_exams/
_extracted/              plain-text extraction of the source PDFs
```

## Editing and rebuilding

Edit the fragments in `guide/`, not `calculus-guide.html` directly (it is generated and overwritten). After any change, rebuild from the repository root:

```bash
python3 guide/build.py
node --check guide/app.js
```

The build needs only Python 3 (standard library). `guide/build.py` inlines `style.css` and `app.js` and writes `calculus-guide.html`.

Content conventions:

- Inline math uses `\(...\)`; display math uses `\[...\]`. Escape `<` as `&lt;` inside HTML attributes/text and avoid ambiguous raw `&` in aligned math.
- Sidebar links are generated from the `TOPICS` list in `guide/build.py`. Each topic page must have a matching `id` (`t01`…`t14`) and a `.complete-btn[data-topic="tNN"]` button; the progress total is fixed at 14.
- Canvas widgets rely on the IDs wired in `guide/app.js`; keep those IDs unchanged unless updating the JS too.
