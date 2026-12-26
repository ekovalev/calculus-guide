#!/usr/bin/env python3
"""Assemble guide fragments into a single self-contained HTML study guide."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GUIDE = ROOT / "guide"
OUT = ROOT / "calculus-guide.html"

TOPICS = [
    ("t01", "Functions"),
    ("t02", "Equations &amp; inequalities"),
    ("t03", "Infinite sequences"),
    ("t04", "Limits of sequences"),
    ("t05", "Limits at infinity &amp; asymptotes"),
    ("t06", "Limits at a point &amp; special limits"),
    ("t07", "Continuity &amp; continuous functions"),
    ("t08", "The derivative: definition &amp; rules"),
    ("t09", "Differentiability, tangents &amp; normals"),
    ("t10", "Inverse &amp; implicit differentiation"),
    ("t11", "Related rates &amp; motion"),
    ("t12", "Maxima, minima &amp; optimization"),
    ("t13", "Rolle’s theorem &amp; the MVT"),
    ("t14", "Concavity, sketching &amp; Taylor"),
]

SIDEBAR = """<aside class="sidebar" id="sidebar">
  <div class="brand">
    <div class="brand-kicker">ICEF · 1st Year Calculus</div>
    <h1>Calculus I Study Guide</h1>
    <p>14 topics · theory · problems · interactive graphs</p>
  </div>
  <input class="nav-search" id="navSearch" type="search" placeholder="Search topics…" aria-label="Search topics">
  <div class="progress-wrap">
    <span id="progressLabel">0 / 14 topics completed</span>
    <div class="progress-bar"><span id="progressBar"></span></div>
  </div>
  <div class="nav-group-label">Start</div>
  <nav>
    <a href="#home"><span class="n">⌂</span> Overview &amp; study plan</a>
  </nav>
  <div class="nav-group-label">Topics</div>
  <nav>
    {topic_links}
  </nav>
  <div class="nav-group-label">Exam prep</div>
  <nav>
    <a href="#appendix"><span class="n">A</span> Formula sheet &amp; exam toolkit</a>
    <a href="#past-papers"><span class="n">▤</span> Past papers</a>
    <a href="#mixed-simulation"><span class="n">✎</span> Mixed simulation</a>
  </nav>
  <p class="footnote">Progress is saved in this browser. Math is typeset with KaTeX (internet required); interactive graphs work offline.</p>
</aside>"""


def build() -> Path:
    topic_links = "\n    ".join(
        f'<a href="#{tid}"><span class="n">{i:02d}</span> {title}</a>'
        for i, (tid, title) in enumerate(TOPICS, start=1)
    )
    sidebar = SIDEBAR.format(topic_links=topic_links)

    fragments = [GUIDE / "00_overview.html"] + [
        GUIDE / f"{tid}.html" for tid, _ in TOPICS
    ] + [GUIDE / "appendix.html"]
    body = "\n\n".join(p.read_text(encoding="utf-8").strip() for p in fragments)

    css = (GUIDE / "style.css").read_text(encoding="utf-8").strip()
    js = (GUIDE / "app.js").read_text(encoding="utf-8").strip()
    if "</script" in js.lower():
        raise ValueError("app.js contains a closing script tag")

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Calculus I — The Complete Study Guide</title>
  <meta name="description" content="Interactive first-semester calculus study guide: 14 topics with theory, cheat sheets, worked problems, exam prep, and interactive graphs.">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous">
  <style>
{css}
  </style>
</head>
<body>
<button class="menu-toggle" id="menuToggle" type="button" aria-label="Toggle navigation">☰ Topics</button>
{sidebar}
<main>
{body}
</main>
<script>
{js}
</script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" crossorigin="anonymous"></script>
<script>
  if (window.renderMathInElement) {{
    renderMathInElement(document.body, {{
      delimiters: [
        {{left: "\\\\[", right: "\\\\]", display: true}},
        {{left: "\\\\(", right: "\\\\)", display: false}}
      ],
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
      throwOnError: false
    }});
  }}
</script>
</body>
</html>
"""
    OUT.write_text(html, encoding="utf-8")
    return OUT


if __name__ == "__main__":
    out = build()
    print(f"Built {out} ({out.stat().st_size:,} bytes)")
