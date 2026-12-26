(function () {
  "use strict";

  /* ---------- Sidebar: menu, active section, search, progress ---------- */
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
    document.querySelectorAll("#sidebar nav a").forEach(a => {
      a.addEventListener("click", () => sidebar.classList.remove("open"));
    });
  }

  const navLinks = Array.from(document.querySelectorAll("#sidebar nav a[href^='#']"));
  const sections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
        }
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    sections.forEach(s => obs.observe(s));
  }

  const search = document.getElementById("navSearch");
  if (search) {
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      navLinks.forEach(a => {
        const hit = !q || a.textContent.toLowerCase().includes(q);
        a.classList.toggle("hidden", !hit);
      });
    });
  }

  const STORE_KEY = "calculus-guide-progress-v1";
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function refreshProgress() {
    const p = loadProgress();
    let done = 0;
    document.querySelectorAll(".complete-btn").forEach(btn => {
      const id = btn.dataset.topic;
      const isDone = !!p[id];
      btn.classList.toggle("is-done", isDone);
      btn.textContent = isDone ? "✓ Completed" : "Mark topic completed";
      const nav = document.querySelector("#sidebar nav a[href='#" + id + "']");
      if (nav) nav.classList.toggle("done", isDone);
      if (isDone) done++;
    });
    const total = 14;
    const bar = document.getElementById("progressBar");
    const label = document.getElementById("progressLabel");
    if (bar) bar.style.width = Math.round(100 * done / total) + "%";
    if (label) label.textContent = done + " / " + total + " topics completed";
  }
  document.querySelectorAll(".complete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = loadProgress();
      const id = btn.dataset.topic;
      p[id] = !p[id];
      saveProgress(p);
      refreshProgress();
    });
  });
  refreshProgress();

  /* ---------- Tiny canvas plotting library ---------- */
  function setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, rect.width || 600);
    const h = Math.max(220, rect.height || 320);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function makeMapper(w, h, xmin, xmax, ymin, ymax, pad) {
    pad = pad == null ? 34 : pad;
    const L = pad, R = w - 14, T = 14, B = h - pad;
    return {
      sx: x => L + (x - xmin) / (xmax - xmin) * (R - L),
      sy: y => B - (y - ymin) / (ymax - ymin) * (B - T),
      L, R, T, B, xmin, xmax, ymin, ymax
    };
  }

  function drawPlot(canvas, opts) {
    const { ctx, w, h } = setupCanvas(canvas);
    const o = Object.assign({ xmin: -5, xmax: 5, ymin: -4, ymax: 4, grid: true, axes: true, labels: true }, opts);
    const m = makeMapper(w, h, o.xmin, o.xmax, o.ymin, o.ymax, o.pad);
    const X = m.sx, Y = m.sy;

    // grid
    if (o.grid) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#efede6";
      const xstep = niceStep((o.xmax - o.xmin) / 8);
      const ystep = niceStep((o.ymax - o.ymin) / 6);
      for (let x = Math.ceil(o.xmin / xstep) * xstep; x <= o.xmax; x += xstep) {
        ctx.beginPath(); ctx.moveTo(X(x), m.T); ctx.lineTo(X(x), m.B); ctx.stroke();
      }
      for (let y = Math.ceil(o.ymin / ystep) * ystep; y <= o.ymax; y += ystep) {
        ctx.beginPath(); ctx.moveTo(m.L, Y(y)); ctx.lineTo(m.R, Y(y)); ctx.stroke();
      }
    }
    // axes
    if (o.axes) {
      ctx.strokeStyle = "#8e97a8";
      ctx.lineWidth = 1.4;
      const y0 = Math.min(m.B, Math.max(m.T, Y(0)));
      const x0 = Math.min(m.R, Math.max(m.L, X(0)));
      ctx.beginPath(); ctx.moveTo(m.L, y0); ctx.lineTo(m.R, y0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0, m.T); ctx.lineTo(x0, m.B); ctx.stroke();
      if (o.labels) {
        ctx.fillStyle = "#7c8596";
        ctx.font = "11px system-ui, sans-serif";
        const xstep = niceStep((o.xmax - o.xmin) / 8);
        const ystep = niceStep((o.ymax - o.ymin) / 6);
        for (let x = Math.ceil(o.xmin / xstep) * xstep; x <= o.xmax; x += xstep) {
          if (Math.abs(x) < 1e-9) continue;
          ctx.fillText(fmt(x), X(x) - 8, Math.min(m.B + 14, h - 8));
        }
        for (let y = Math.ceil(o.ymin / ystep) * ystep; y <= o.ymax; y += ystep) {
          if (Math.abs(y) < 1e-9) continue;
          ctx.fillText(fmt(y), Math.max(2, m.L - 30), Y(y) + 4);
        }
      }
    }

    // draw functions
    (o.fns || []).forEach(f => {
      const fn = f.fn || f;
      const color = f.color || "#34349b";
      const width = f.width || 2.4;
      const dash = f.dash || [];
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let started = false, prevFinite = false;
      const N = 700;
      for (let i = 0; i <= N; i++) {
        const x = o.xmin + (o.xmax - o.xmin) * i / N;
        let y;
        try { y = fn(x); } catch (e) { y = NaN; }
        const finite = Number.isFinite(y);
        if (!finite) { prevFinite = false; continue; }
        const clamped = Math.max(o.ymin - 2 * (o.ymax - o.ymin), Math.min(o.ymax + 2 * (o.ymax - o.ymin), y));
        if (!prevFinite) { ctx.moveTo(X(x), Y(clamped)); started = true; }
        else ctx.lineTo(X(x), Y(clamped));
        prevFinite = true;
      }
      ctx.stroke();
      ctx.restore();
    });

    // vertical asymptote lines
    (o.vlines || []).forEach(v => {
      ctx.save(); ctx.strokeStyle = v.color || "#c0c6d4"; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(X(v.x), m.T); ctx.lineTo(X(v.x), m.B); ctx.stroke(); ctx.restore();
    });

    // horizontal / arbitrary lines
    (o.lines || []).forEach(l => {
      ctx.save(); ctx.strokeStyle = l.color || "#0b6b62"; ctx.lineWidth = l.width || 1.6; ctx.setLineDash(l.dash || []);
      ctx.beginPath();
      const x1 = l.x1 == null ? o.xmin : l.x1, x2 = l.x2 == null ? o.xmax : l.x2;
      ctx.moveTo(X(x1), Y(l.y1 == null ? (l.y || 0) : l.y1));
      ctx.lineTo(X(x2), Y(l.y1 == null ? (l.y || 0) : l.y2));
      ctx.stroke(); ctx.restore();
    });

    // points
    (o.points || []).forEach(p => {
      ctx.save();
      ctx.fillStyle = p.color || "#a42b2b";
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r || 4.5, 0, Math.PI * 2); ctx.fill();
      if (p.label) {
        ctx.font = "12px system-ui, sans-serif";
        ctx.fillText(p.label, X(p.x) + 7, Y(p.y) - 7);
      }
      ctx.restore();
    });

    // vertical segments (MVT etc.)
    (o.segments || []).forEach(s => {
      ctx.save(); ctx.strokeStyle = s.color || "#a42b2b"; ctx.lineWidth = s.width || 1.4; ctx.setLineDash(s.dash || []);
      ctx.beginPath(); ctx.moveTo(X(s.x1), Y(s.y1)); ctx.lineTo(X(s.x2), Y(s.y2)); ctx.stroke(); ctx.restore();
    });

    if (o.title) {
      ctx.fillStyle = "#1c2333";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(o.title, m.L + 4, m.T + 12);
    }
    return { X, Y, m, ctx };
  }

  function niceStep(raw) {
    if (!Number.isFinite(raw) || raw <= 0) return 1;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const frac = raw / pow;
    const nice = frac < 1.5 ? 1 : frac < 3 ? 2 : frac < 7 ? 5 : 10;
    return nice * pow;
  }
  function fmt(v) {
    if (Math.abs(v) >= 1000) return String(Math.round(v));
    if (Math.abs(v) < 1e-6) return "0";
    return (Math.round(v * 100) / 100).toString().replace(/^(-?)0\./, "$1.");
  }

  // Replot all registered widgets on resize
  const widgets = [];
  function registerWidget(canvas, drawFn) {
    widgets.push(drawFn);
    drawFn();
  }
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => widgets.forEach(fn => { try { fn(); } catch (e) {} }), 120);
  });

  /* ---------- Widget 0: transformations explorer ---------- */
  (function () {
    const canvas = document.getElementById("plotTransform");
    if (!canvas) return;
    const a = document.getElementById("trA"), b = document.getElementById("trB"),
          h = document.getElementById("trH"), k = document.getElementById("trK"),
          sel = document.getElementById("trFn"), out = document.getElementById("trOut");
    const base = {
      sq: { f: x => x * x, label: "x²" },
      sin: { f: x => Math.sin(x), label: "sin x" },
      abs: { f: x => Math.abs(x), label: "|x|" },
      inv: { f: x => 1 / x, label: "1/x" }
    };
    function draw() {
      const av = +a.value / 10, bv = +b.value / 10, hv = +h.value / 10, kv = +k.value / 10;
      const B = base[sel.value];
      drawPlot(canvas, {
        xmin: -8, xmax: 8, ymin: -6, ymax: 6,
        fns: [
          { fn: B.f, color: "#b9bed0", width: 1.8, dash: [5, 5] },
          { fn: x => av * B.f(bv * (x - hv)) + kv, color: "#34349b" }
        ],
        title: "grey dashed: base y = " + B.label + "   |   blue: y = a·f(b(x−h)) + k"
      });
      if (out) out.textContent = `a=${av.toFixed(1)}, b=${bv.toFixed(1)}, h=${hv.toFixed(1)}, k=${kv.toFixed(1)}  →  y = ${av.toFixed(1)}·${B.label.replace("x", "(x)")} transformed`;
    }
    [a, b, h, k].forEach(el => el && el.addEventListener("input", draw));
    if (sel) sel.addEventListener("change", draw);
    registerWidget(canvas, draw);
  })();

  /* ---------- Widget: sequence convergence ---------- */
  (function () {
    const canvas = document.getElementById("plotSequence");
    if (!canvas) return;
    const sel = document.getElementById("seqFn"), nSlide = document.getElementById("seqN"), out = document.getElementById("seqOut");
    const seqs = {
      one: { f: n => 1 / n, L: 0, label: "a_n = 1/n", Llab: "0" },
      geom: { f: n => Math.pow(0.7, n), L: 0, label: "a_n = 0.7^n", Llab: "0" },
      arctan: { f: n => Math.atan(n) * 2 / Math.PI, L: 1, label: "a_n = (2/π) arctan n", Llab: "1" },
      nroot: { f: n => Math.pow(n, 1 / n), L: 1, label: "a_n = n^(1/n)", Llab: "1" },
      euler: { f: n => Math.pow(1 + 1 / n, n), L: Math.E, label: "a_n = (1+1/n)^n", Llab: "e" },
      alt: { f: n => (n % 2 ? 1 : -1), L: null, label: "a_n = (−1)^n", Llab: "no limit" }
    };
    function draw() {
      const S = seqs[sel ? sel.value : "one"];
      const N = nSlide ? +nSlide.value : 20;
      const pts = [];
      const ymax = S.L === null ? 1.4 : Math.max(1.5, S.L * 1.5);
      for (let n = 1; n <= N; n++) pts.push({ x: n, y: S.f(n), r: 3.5, color: "#34349b" });
      const opts = {
        xmin: 0, xmax: Math.max(10, N), ymin: S.L === null ? -1.5 : -0.2, ymax: ymax,
        fns: [], points: pts, grid: true,
        title: S.label + (S.L !== null ? "   →   limit = " + S.Llab : "   →   " + S.Llab)
      };
      if (S.L !== null) opts.lines = [{ y: S.L, color: "#0b6b62", dash: [6, 5] }];
      drawPlot(canvas, opts);
      if (out) out.textContent = `n = ${N}: a_${N} = ${S.f(N).toFixed(4)}`;
    }
    if (sel) sel.addEventListener("change", draw);
    if (nSlide) nSlide.addEventListener("input", draw);
    registerWidget(canvas, draw);
  })();

  /* ---------- Widget: secant to tangent ---------- */
  (function () {
    const canvas = document.getElementById("plotSecant");
    if (!canvas) return;
    const slide = document.getElementById("secH"), out = document.getElementById("secOut");
    const f = x => x * x; // f(x) = x^2 at a = 1
    const a = 1, fa = 1;
    function draw() {
      const h = slide ? +slide.value / 100 : 1;
      const x2 = a + h;
      const fy = f(x2);
      const slope = (fy - fa) / h;
      const secLine = x => fa + slope * (x - a);
      const tanLine = x => fa + 2 * a * (x - a);
      drawPlot(canvas, {
        xmin: -1, xmax: 3.6, ymin: -1.5, ymax: 6.5,
        fns: [
          { fn: f, color: "#34349b" },
          { fn: secLine, color: "#a42b2b", width: 1.7, dash: [6, 5] },
          { fn: tanLine, color: "#0b6b62", width: 1.9 }
        ],
        points: [
          { x: a, y: fa, color: "#0b6b62", label: "a = 1" },
          { x: x2, y: fy, color: "#a42b2b", label: "a+h" }
        ],
        segments: [{ x1: x2, y1: 0, x2: x2, y2: fy, color: "#c7a2a2", dash: [3, 3] }],
        title: "f(x) = x² at a = 1: secant slope = " + slope.toFixed(3) + "   →   tangent slope = 2"
      });
      if (out) out.textContent = `h = ${h.toFixed(2)}  |  (f(1+h) − f(1))/h = ${slope.toFixed(3)}`;
    }
    if (slide) slide.addEventListener("input", draw);
    registerWidget(canvas, draw);
  })();

  /* ---------- Widget: MVT explorer ---------- */
  (function () {
    const canvas = document.getElementById("plotMVT");
    if (!canvas) return;
    const slide = document.getElementById("mvtC"), out = document.getElementById("mvtOut");
    const f = x => -0.12 * Math.pow(x, 3) + 0.55 * x * x - 0.4 * x + 1.2;
    const A = 0, B = 4;
    const fa = f(A), fb = f(B), avg = (fb - fa) / (B - A);
    const df = x => -0.36 * x * x + 1.1 * x - 0.4;
    function draw() {
      const c = slide ? +slide.value / 100 : 1;
      const slope = df(c);
      const sec = x => fa + avg * (x - A);
      const tan = x => f(c) + slope * (x - c);
      drawPlot(canvas, {
        xmin: -0.5, xmax: 4.6, ymin: -1, ymax: 5,
        fns: [
          { fn: f, color: "#34349b" },
          { fn: sec, color: "#a42b2b", width: 1.7, dash: [6, 5] },
          { fn: tan, color: "#0b6b62", width: 1.8 }
        ],
        points: [
          { x: A, y: fa, color: "#a42b2b", label: "a" },
          { x: B, y: fb, color: "#a42b2b", label: "b" },
          { x: c, y: f(c), color: "#0b6b62", label: "c" }
        ],
        segments: [{ x1: A, y1: 0, x2: B, y2: 0, color: "#d5d9e4" }],
        title: `secant slope = ${avg.toFixed(3)}   |   f′(c) = ${slope.toFixed(3)}`
      });
      if (out) out.textContent = `c = ${c.toFixed(2)}  →  f′(c) = ${slope.toFixed(3)} (move c to the green point where f′(c) = average slope)`;
    }
    if (slide) slide.addEventListener("input", draw);
    registerWidget(canvas, draw);
  })();

  /* ---------- Widget: concavity explorer ---------- */
  (function () {
    const canvas = document.getElementById("plotConcavity");
    if (!canvas) return;
    const slide = document.getElementById("concB"), out = document.getElementById("concOut");
    // f(x) = x^3/3 + (b/2)x^2  -> f'' = 2x + b, inflection at x = -b/2
    function draw() {
      const b = slide ? +slide.value / 10 : 0;
      const f = x => x * x * x / 3 + b * x * x / 2;
      const d2 = x => 2 * x + b;
      const xinf = -b / 2;
      drawPlot(canvas, {
        xmin: -4.5, xmax: 4.5, ymin: -9, ymax: 9,
        fns: [
          { fn: f, color: "#34349b" },
          { fn: x => x * 0 + 0, color: "#fff" }
        ],
        points: [{ x: xinf, y: f(xinf), color: "#a42b2b", label: "inflection" }],
        vlines: [{ x: xinf }],
        title: `f(x) = x³/3 + ${b.toFixed(1)}x²/2   |   f″(x) = 2x + ${b.toFixed(1)}   →   inflection at x = ${xinf.toFixed(2)}`
      });
      if (out) out.textContent = `x < ${xinf.toFixed(2)}: f″ < 0 (concave down)   |   x > ${xinf.toFixed(2)}: f″ > 0 (concave up)`;
    }
    if (slide) slide.addEventListener("input", draw);
    registerWidget(canvas, draw);
  })();

  /* ---------- Widget: optimization rectangle under parabola ---------- */
  (function () {
    const canvas = document.getElementById("plotOpt");
    if (!canvas) return;
    const slide = document.getElementById("optT"), out = document.getElementById("optOut");
    // rectangle under f(x) = 4 - x^2, right vertex at t in (0,2), area = 2t(4-t^2)
    function draw() {
      const t = slide ? +slide.value / 100 : 1.15;
      const f = x => 4 - x * x;
      const h = f(t);
      drawPlot(canvas, {
        xmin: -2.6, xmax: 2.6, ymin: -0.6, ymax: 5,
        fns: [{ fn: f, color: "#34349b" }],
        points: [
          { x: -t, y: 0, color: "#0b6b62", r: 3.5 },
          { x: t, y: 0, color: "#0b6b62", r: 3.5 },
          { x: -t, y: h, color: "#0b6b62", r: 3.5 },
          { x: t, y: h, color: "#0b6b62", r: 3.5 },
          { x: t, y: h, color: "#34349b", r: 2.5 }
        ],
        segments: [
          { x1: -t, y1: 0, x2: t, y2: 0, color: "#0b6b62", width: 2 },
          { x1: -t, y1: h, x2: t, y2: h, color: "#0b6b62", width: 2 },
          { x1: -t, y1: 0, x2: -t, y2: h, color: "#0b6b62", width: 2 },
          { x1: t, y1: 0, x2: t, y2: h, color: "#0b6b62", width: 2 }
        ],
        title: `rectangle under y = 4 − x²: area A(t) = 2t(4 − t²) = ${(2 * t * h).toFixed(3)}`
      });
      if (out) out.textContent = `t = ${t.toFixed(2)}  →  width = ${(2 * t).toFixed(2)}, height = ${h.toFixed(2)}, area = ${(2 * t * h).toFixed(3)} (max at t = ${(2 / Math.sqrt(3)).toFixed(3)}, A = ${(32 / (3 * Math.sqrt(3))).toFixed(3)})`;
    }
    if (slide) slide.addEventListener("input", draw);
    registerWidget(canvas, draw);
  })();

  /* ---------- Widget: derivative graph explorer ---------- */
  (function () {
    const canvas = document.getElementById("plotDeriv");
    if (!canvas) return;
    const sel = document.getElementById("derivFn"), slide = document.getElementById("derivA"), out = document.getElementById("derivOut");
    const fns = {
      cubic: { f: x => x * x * x / 3 - x, df: x => x * x - 1, label: "f(x)=x³/3−x, f′(x)=x²−1" },
      sin: { f: x => Math.sin(x), df: x => Math.cos(x), label: "f(x)=sin x, f′(x)=cos x" },
      exp: { f: x => Math.exp(x) / 3, df: x => Math.exp(x) / 3, label: "f(x)=eˣ/3, f′(x)=eˣ/3" },
      abs: { f: x => Math.abs(x), df: x => x > 0 ? 1 : x < 0 ? -1 : NaN, label: "f(x)=|x| (not differentiable at 0)" }
    };
    function draw() {
      const S = fns[sel ? sel.value : "cubic"];
      const a = slide ? +slide.value / 100 : 0.5;
      const slope = S.df(a);
      const tan = x => S.f(a) + slope * (x - a);
      drawPlot(canvas, {
        xmin: -4, xmax: 4, ymin: -3, ymax: 3,
        fns: [
          { fn: S.f, color: "#34349b" },
          { fn: S.df, color: "#0b6b62", width: 1.7, dash: [5, 4] },
          { fn: tan, color: "#a42b2b", width: 1.5 }
        ],
        points: [{ x: a, y: S.f(a), color: "#a42b2b", label: "a" }],
        title: S.label + `   |   at a=${a.toFixed(2)}: f′(a)=${Number.isFinite(slope) ? slope.toFixed(3) : "—"}`
      });
      if (out) out.textContent = `a = ${a.toFixed(2)}  →  slope = ${Number.isFinite(slope) ? slope.toFixed(3) : "undefined"}`;
    }
    if (sel) sel.addEventListener("change", draw);
    if (slide) slide.addEventListener("input", draw);
    registerWidget(canvas, draw);
  })();
})();
