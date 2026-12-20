// Basics introduction: slide deck. Slide view (default) or embedded website view.
// Keys: → / ← welcome ↔ presentation · ↓ ↑ (also PageDown/PageUp, Space) slides · M menu · F full screen.
const DK = document.querySelector(".dk");
const DK_SLIDES = [...document.querySelectorAll(".dk-slide")];  // [0] is the welcome slide
const DK_LAST = DK_SLIDES.length - 1;
let dkIndex = 0, dkStep = 0;
const dkSteps = i => DK_SLIDES[i].querySelectorAll(".dk-ex > .dk-st").length || 1;

// step < 0 opens the slide on its last step (used when moving backwards).
function dkShow(i, step = 0) {
  dkIndex = Math.max(0, Math.min(DK_LAST, i));
  dkStep = step < 0 ? dkSteps(dkIndex) - 1 : step;
  DK_SLIDES.forEach((s, j) => s.classList.toggle("on", j === dkIndex));
  const sl = DK_SLIDES[dkIndex];
  sl.querySelectorAll(".dk-st").forEach(e => e.classList.toggle("on", +e.dataset.s === dkStep));
  // Left track: show the panel holding this step; inside it, everything up to this step stays visible.
  sl.querySelectorAll(".dk-left [data-s]").forEach(e => e.classList.toggle("hid", +e.dataset.s > dkStep));
  const panels = [...sl.querySelectorAll(".dk-panel")];
  if (panels.length) {
    const p = panels.filter(x => +x.dataset.first <= dkStep).length - 1;
    sl.querySelector(".dk-track").style.transform = `translateX(${-100 * p}%)`;
    sl.querySelectorAll(".dk-pdots i").forEach((d, j) => d.classList.toggle("on", j === p));
    // Right side: the board shows this step; below it, the descriptions of all steps of this panel so far.
    const first = +panels[p].dataset.first, steps = [...sl.querySelectorAll(".dk-ex > .dk-st")];
    const cur = steps.find(e => +e.dataset.s === dkStep);
    ["dk-grid", "dk-fin"].forEach(t => {
      const box = cur && cur.querySelector(`:scope > .${t}`);
      if (!box) return;
      box.querySelector(".dk-acc")?.remove();
      const acc = document.createElement("div");
      acc.className = "dk-acc";
      steps.filter(e => +e.dataset.s >= first && +e.dataset.s <= dkStep).forEach(e => {
        const item = document.createElement("div");
        item.className = +e.dataset.s === dkStep ? "dk-acc-i now" : "dk-acc-i";
        e.querySelectorAll(`:scope > .${t} > :not(.dk-board):not(.dk-fboard):not(.dk-spark):not(.dk-table):not(.dk-fmodel):not(.dk-tbar):not(.dk-tmeta):not(.dk-acc)`).forEach(d => item.appendChild(d.cloneNode(true)));
        acc.appendChild(item);
      });
      box.appendChild(acc);
    });
  }
  document.querySelectorAll(".dk-dots button, .dk-toc button").forEach(b => b.classList.toggle("active", +b.dataset.i === dkIndex));
  document.getElementById("previous-view").disabled = dkIndex === 0 && dkStep === 0;
  const n = dkSteps(dkIndex);
  document.querySelector(".dk-count").textContent = dkIndex ? `Slide ${dkIndex} / ${DK_LAST}${n > 1 ? ` · step ${dkStep + 1} / ${n}` : ""} · ↑ ↓ keys` : "Welcome · press →";
  if (typeof window.__dkSyncS5 === "function" && sl.querySelector("#s5-vt-board")) {
    window.__dkSyncS5([7, 6, 0][dkStep] ?? 0);
  }
  if (typeof window.__dkSyncS6 === "function" && sl.querySelector("#s6-qt-board") && dkStep === 1) {
    window.__dkSyncS6(0);
  }
}
// One step forward/back: through a slide's steps first, then to the next/previous slide.
// Also called by the bottom pager (app.js, website view): returns true if the deck handled it.
function deckMove(d) {
  if (d > 0 && dkStep < dkSteps(dkIndex) - 1) { dkShow(dkIndex, dkStep + 1); return true; }
  if (d < 0 && dkStep > 0) { dkShow(dkIndex, dkStep - 1); return true; }
  const next = dkIndex + d;
  if (next < 0 || next > DK_LAST) return false;
  dkShow(next, d < 0 ? -1 : 0);
  return true;
}
function dkFit() {
  const frame = document.querySelector(".dk-frame"), stage = document.querySelector(".dk-stage");
  if (document.body.classList.contains("present")) {
    const q = Math.min(innerWidth / 1600, innerHeight / 900);
    frame.style.height = "";
    stage.style.transform = `translate(${(innerWidth - 1600 * q) / 2}px, ${(innerHeight - 900 * q) / 2}px) scale(${q})`;
    return;
  }
  const w = frame.clientWidth;
  if (!w) return;  // view hidden
  const q = Math.min(w / 1600, Math.max(320, innerHeight - frame.getBoundingClientRect().top - window.scrollY - 100) / 900);
  frame.style.height = `${900 * q}px`;
  stage.style.transform = `translateX(${(w - 1600 * q) / 2}px) scale(${q})`;
}
function dkPresent(on) {
  setView(on ? 0 : 2);
  document.body.classList.toggle("present", on);
  document.querySelectorAll("[data-view-mode]").forEach(b => b.classList.toggle("active", (b.dataset.viewMode === "present") === on));
  dkMenu(false);
  setTimeout(dkFit);
}
function dkMenu(open) {
  document.querySelector(".dk-side").hidden = !open;
}
const dkMenuOpen = () => !document.querySelector(".dk-side").hidden;

// Slide list in the menu and progress dots on the right edge (slide view).
DK_SLIDES.forEach((s, i) => {
  document.querySelector(".dk-toc").insertAdjacentHTML("beforeend", `<li><button type="button" data-i="${i}">${s.dataset.title}</button></li>`);
  document.querySelector(".dk-dots").insertAdjacentHTML("beforeend", `<button type="button" data-i="${i}" aria-label="${s.dataset.title}"></button>`);
});
document.querySelectorAll(".dk-dots button, .dk-toc button").forEach(b => b.addEventListener("click", () => { dkShow(+b.dataset.i); dkMenu(false); }));
document.querySelectorAll("[data-view-mode]").forEach(b => b.addEventListener("click", () => dkPresent(b.dataset.viewMode === "present")));
document.querySelectorAll("[data-menu]").forEach(b => b.addEventListener("click", () => dkMenu(!dkMenuOpen())));
// Switch between the three slide decks.
document.querySelectorAll("[data-deck]").forEach(b => b.addEventListener("click", () => { if (!b.classList.contains("active")) location.href = b.dataset.deck + "#slides"; }));
document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => { dkPresent(false); setView(+b.dataset.go); }));
const dkFullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
document.querySelector("[data-fullscreen]").addEventListener("click", dkFullscreen);

addEventListener("keydown", e => {
  if (!document.getElementById("overview").classList.contains("active") || e.target.closest("input, textarea, select") || e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === "m") return dkMenu(!dkMenuOpen());
  if (k === "Escape") return dkMenu(false);
  if (k === "f") return dkFullscreen();
  if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); if (k === "ArrowRight" && dkIndex === 0) dkShow(1); if (k === "ArrowLeft") dkShow(0); return; }
  const step = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 }[k];
  if (step === undefined) return;
  e.preventDefault();
  deckMove(step);
});
addEventListener("resize", dkFit);
document.querySelector(".basics-nav").addEventListener("click", () => setTimeout(dkFit));

{ // block scope: app.js declares the same grid constants globally
// Grid world, γ = 0.92, no slipping: exact V* and an optimal action per cell (row-major, 5×5).
// Exact Q* per cell (↑ → ↓ ←), null for walls, terminals, and blocked moves a ∉ C(i); V* = max_{a ∈ C(i)} Q*.
const Q_STAR = [[null,0.67,0.49,null],[null,0.77,0.57,0.57],[null,0.88,null,0.67],[null,1,0.77,0.77],null,[0.57,0.57,0.41,null],[0.67,null,0.49,0.49],null,[0.88,0.88,0.67,null],[1,null,-1,0.77],[0.49,0.49,0.34,null],[0.57,null,0.41,0.41],null,[0.77,-1,0.57,null],null,[0.41,0.41,0.27,null],[0.49,null,0.34,0.34],null,[0.67,0.49,0.49,null],[-1,null,0.41,0.57],[0.34,0.34,null,null],[0.41,0.41,null,0.27],[null,0.49,null,0.34],[0.57,0.41,null,0.41],[0.49,null,null,0.49]];
const V_STAR = Q_STAR.map(q => q && Math.max(...q.filter(v => v !== null)));
const qCell = (q, best) => {
  const mx = Math.max(...q.filter(v => v !== null));
  return ["u","r","d","l"].map((k, i) => q[i] === null ? "" : `<span class="q-${k}${best && q[i] === mx && mx > 0 ? " qb" : ""}">${q[i].toFixed(2)}</span>`).join("");
};
const PI_STAR = "→→→→ ↑↑ ↑↑↑↑ ↑ ↑↑ ↑←↑↑→↑↑";
const WALLS = [7, 12, 17], GOAL = 4, LOSS = 14, START = 20;
document.querySelectorAll("[data-board]").forEach(el => {
  const kind = el.dataset.board;
  for (let s = 0; s < 25; s++) {
    const c = document.createElement("div");
    if (WALLS.includes(s)) c.className = "wall";
    else if (s === GOAL) { c.className = "goal"; c.textContent = "+1"; }
    else if (s === LOSS) { c.className = "loss"; c.textContent = "−1"; }
    else {
      if (s === START && kind !== "marks") c.className = "start";
      c.innerHTML = kind === "states" ? `s${s}` : kind === "policy" ? PI_STAR[s] : kind === "values" ? V_STAR[s].toFixed(2) : kind === "q" || kind === "qbest" ? qCell(Q_STAR[s], kind === "qbest") : kind === "marks" ? "" : (s === START ? "<small>START</small>" : "");
      if (kind === "q" || kind === "qbest") c.classList.add("qc");
    }
    const mark = kind === "marks" && JSON.parse(el.dataset.marks)[s];
    if (mark) { c.classList.add(`mk-${mark[0]}`); c.innerHTML = `<span class="mk-l">${mark[1]}</span>`; }
    el.appendChild(c);
  }
});

// Slide 5 (V_t) & Slide 6 (Q_t): Shared exact finite-horizon DP tables for T = 8
const s5Board = document.getElementById("s5-vt-board");
const s5Slider = document.getElementById("s5-tslider");
const s5Badge = document.getElementById("s5-tbadge");
const s5Ticks = document.getElementById("s5-tticks");
const s5Meta = document.getElementById("s5-tmeta");
const s6Board = document.getElementById("s6-qt-board");
const s6Slider = document.getElementById("s6-tslider");
const s6Badge = document.getElementById("s6-tbadge");
const s6Ticks = document.getElementById("s6-tticks");
const s6Meta = document.getElementById("s6-tmeta");
if ((s5Board && s5Slider) || (s6Board && s6Slider)) {
  const T_HOR = 8, GAMMA_FH = 0.92, LIV_FH = -0.04;
  const DIRS_FH = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const ARROWS_FH = ["↑", "→", "↓", "←"];
  const WALL_SET = new Set(WALLS);
  const TERM_SET = new Set([GOAL, LOSS]);
  const FH_V = Array.from({ length: T_HOR + 1 }, () => Array(25).fill(0));
  const FH_Q = Array.from({ length: T_HOR }, () => Array.from({ length: 25 }, () => [null, null, null, null]));
  for (let t = T_HOR - 1; t >= 0; t--) {
    for (let s = 0; s < 25; s++) {
      if (WALL_SET.has(s) || TERM_SET.has(s)) continue;
      const r0 = Math.floor(s / 5), c0 = s % 5;
      let best = -Infinity;
      DIRS_FH.forEach(([dr, dc], a) => {
        const nr = r0 + dr, nc = c0 + dc;
        if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) return;
        const ns = nr * 5 + nc;
        if (WALL_SET.has(ns)) return;
        const rew = ns === GOAL ? 1 : ns === LOSS ? -1 : LIV_FH;
        const val = rew + GAMMA_FH * (TERM_SET.has(ns) ? 0 : FH_V[t + 1][ns]);
        FH_Q[t][s][a] = val;
        if (val > best) best = val;
      });
      FH_V[t][s] = best;
    }
  }
  const fmtFH = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
  const subT = t => ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈"][t] || String(t);

  if (s5Board && s5Slider && s5Meta) {
    let s5T = 7;
    function renderS5() {
      s5Slider.value = String(s5T);
      if (s5Badge) s5Badge.textContent = s5T === T_HOR ? `t = ${T_HOR} (T)` : `t = ${s5T}`;
      if (s5Ticks) {
        s5Ticks.querySelectorAll("[data-s5-t]").forEach(sp => {
          sp.classList.toggle("on", +sp.dataset.s5T === s5T);
        });
      }
      s5Board.innerHTML = "";
      let reachCount = 0;
      for (let s = 0; s < 25; s++) {
        const c = document.createElement("div");
        if (WALL_SET.has(s)) c.className = "wall";
        else if (s === GOAL) { c.className = "goal"; c.textContent = "+1"; }
        else if (s === LOSS) { c.className = "loss"; c.textContent = "−1"; }
        else if (s5T === T_HOR) {
          if (s === START) c.className = "start";
          c.classList.add("term-v");
          c.textContent = "0.00";
        } else {
          if (s === START) c.className = "start";
          const v = FH_V[s5T][s];
          const prevV = FH_V[s5T + 1][s];
          if (v > 0) {
            reachCount++;
            if (prevV <= 0) c.classList.add("mk-next");
          }
          const q = FH_Q[s5T][s];
          const bests = ARROWS_FH.filter((_, a) => q[a] !== null && Math.abs(q[a] - v) < 1e-6);
          const arr = v > 0 ? bests.slice(0, 2).join("") : "·";
          c.innerHTML = `<span class="vt-num">${v.toFixed(2)}</span><span class="vt-arr">${arr}</span>`;
        }
        s5Board.appendChild(c);
      }
      if (s5T === T_HOR) {
        s5Meta.textContent = `t = ${T_HOR} (terminal time T) · 0 steps remaining · V₈(i) = 0.00 for all i ∈ S`;
      } else {
        const rem = T_HOR - s5T;
        s5Meta.textContent = `t = ${s5T} · ${rem} step${rem === 1 ? "" : "s"} remaining · ${reachCount}/20 cells reach +1 · V${subT(s5T)}(s₂₀) = ${fmtFH(FH_V[s5T][START])}`;
      }
    }
    window.__dkSyncS5 = t => { s5T = t; renderS5(); };
    s5Slider.addEventListener("input", e => { s5T = +e.currentTarget.value; renderS5(); });
    s5Slider.addEventListener("pointerup", e => e.currentTarget.blur());
    if (s5Ticks) {
      s5Ticks.querySelectorAll("[data-s5-t]").forEach(sp => {
        sp.addEventListener("click", () => { s5T = +sp.dataset.s5T; renderS5(); });
      });
    }
    renderS5();
  }

  if (s6Board && s6Slider && s6Meta) {
    let s6T = 0;
    function renderS6() {
      s6Slider.value = String(s6T);
      if (s6Badge) s6Badge.textContent = s6T === T_HOR ? `t = ${T_HOR} (T)` : `t = ${s6T}`;
      if (s6Ticks) {
        s6Ticks.querySelectorAll("[data-s6-t]").forEach(sp => {
          sp.classList.toggle("on", +sp.dataset.s6T === s6T);
        });
      }
      s6Board.innerHTML = "";
      let reachCount = 0;
      for (let s = 0; s < 25; s++) {
        const c = document.createElement("div");
        if (WALL_SET.has(s)) c.className = "wall";
        else if (s === GOAL) { c.className = "goal"; c.textContent = "+1"; }
        else if (s === LOSS) { c.className = "loss"; c.textContent = "−1"; }
        else if (s6T === T_HOR) {
          if (s === START) c.className = "start";
          c.classList.add("term-v");
          c.textContent = "0.00";
        } else {
          if (s === START) c.className = "start";
          c.classList.add("qc");
          c.innerHTML = qCell(FH_Q[s6T][s], true);
          if (FH_V[s6T][s] > 0) reachCount++;
        }
        s6Board.appendChild(c);
      }
      if (s6T === T_HOR) {
        s6Meta.textContent = `t = ${T_HOR} (terminal time T) · 0 steps remaining · V₈(i) = 0.00 for all i ∈ S`;
      } else {
        const rem = T_HOR - s6T;
        s6Meta.textContent = `t = ${s6T} · ${rem} step${rem === 1 ? "" : "s"} remaining · ${reachCount}/20 cells reach +1 · V${subT(s6T)}(s₂₀) = ${fmtFH(FH_V[s6T][START])}`;
      }
    }
    window.__dkSyncS6 = t => { s6T = t; renderS6(); };
    s6Slider.addEventListener("input", e => { s6T = +e.currentTarget.value; renderS6(); });
    s6Slider.addEventListener("pointerup", e => e.currentTarget.blur());
    if (s6Ticks) {
      s6Ticks.querySelectorAll("[data-s6-t]").forEach(sp => {
        sp.addEventListener("click", () => { s6T = +sp.dataset.s6T; renderS6(); });
      });
    }
    renderS6();
  }
}
// Finance: Q-table learned on the 64 Apple training weeks (asset_agent.py defaults, seed 17).
const F_ROWS = ["4w ↓ · 12w ↓", "4w ↓ · 12w ↑", "4w ↑ · 12w ↓", "4w ↑ · 12w ↑"];
const F_Q = [[0.021,0,0.002],[0.019,0.003,-0.005],[0.022,0.015,-0.007],[0.027,0.011,0.001],[0.024,0.01,0.002],[0.031,0.008,-0.001],[0.023,0.039,0.03],[0.036,0.064,0.078],[0.042,0.083,0.071],[0.009,0.009,0.048],[0.024,0.008,0.006],[0.043,0.019,0.022]];
const F_BEST = [0,1,2,3].map(i => [0,1,2].map(j => [0,50,100][F_Q[i*3+j].indexOf(Math.max(...F_Q[i*3+j]))]));
const F_VAL = [0,1,2,3].map(i => [0,1,2].map(j => Math.max(...F_Q[i*3+j])));
document.querySelectorAll("[data-fboard]").forEach(el => {
  const kind = el.dataset.fboard;
  const table = el.dataset.values ? JSON.parse(el.dataset.values) : F_Q;
  el.innerHTML = '<div class="lab">signals \\ holding</div>' + ["0%", "50%", "100%"].map(h => `<div class="lab">${h}</div>`).join("") +
    F_ROWS.map((r, i) => `<div class="lab">${r}</div>` + [0, 1, 2].map(j => {
      const pick = kind === "values" && i === 2 && j === 1 ? ' class="pick"' : "";
      const mark = kind === "marks" && JSON.parse(el.dataset.marks)[i * 3 + j];
      if (mark) return `<div class="mk-${mark[0]}"><span class="mk-l">${mark[1]}</span></div>`;
      const q = table[i * 3 + j], mx = Math.max(...q);
      if (kind === "q" || kind === "qbest") return `<div class="fq">${q.map((v, k) => `<span${kind === "qbest" && v === mx ? ' class="qb"' : ""}>${["0%","50%","100%"][k]} ${v.toFixed(3)}</span>`).join("")}</div>`;
      const body = kind === "states" ? `s${i * 3 + j}` : kind === "policy" ? `→ ${F_BEST[i][j]}%` : kind === "values" ? F_VAL[i][j].toFixed(3) : "";
      return `<div${pick}>${body}</div>`;
    }).join("")).join("");
});
}
// Render LaTeX formulas seamlessly via KaTeX (preserves HTML fallback if offline).
function dkRenderMath() {
  if (typeof window.katex === "undefined") return;
  document.querySelectorAll("[data-tex]").forEach(el => {
    window.katex.render(el.dataset.tex, el, {
      displayMode: el.hasAttribute("data-tex-block"),
      throwOnError: false
    });
  });
}

{ // Slide 9: Interactive stationary Q-learning on Grid World with optional DP Bellman comparison
  const slideEl = document.getElementById("slide-fh-lab");
  const dpGridEl = document.getElementById("cmp-dp-grid");
  const rlGridEl = document.getElementById("cmp-rl-grid");
  const tInfoEl = document.getElementById("cmp-t-info");
  const toggleDpBtn = document.getElementById("cmp-toggle-dp");
  const rlErrWrap = document.getElementById("cmp-rl-err-wrap");
  if (slideEl && dpGridEl && rlGridEl) {
    const ROWS = 5, COLS = 5, N = 25;
    const START = 20, GOAL = 4, LOSS = 14;
    const WALLS = new Set([7, 12, 17]);
    const TERMINALS = new Set([GOAL, LOSS]);
    const GAMMA = 0.92, LIVING = -0.04, ALPHA = 0.30, EPSILON = 0.20;
    const ACTS = [
      { a: 0, arrow: "↑", dr: -1, dc: 0 },
      { a: 1, arrow: "→", dr: 0, dc: 1 },
      { a: 2, arrow: "↓", dr: 1, dc: 0 },
      { a: 3, arrow: "←", dr: 0, dc: -1 }
    ];
    const fmt = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
    const fmt3 = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(3);
    const isAdm = (s, act) => {
      if (WALLS.has(s) || TERMINALS.has(s)) return false;
      const r = Math.floor(s / COLS) + act.dr, c = (s % COLS) + act.dc;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
      return !WALLS.has(r * COLS + c);
    };
    const admActs = s => ACTS.filter(act => isAdm(s, act));
    const DEC_CELLS = Array.from({ length: N }, (_, s) => s).filter(s => !WALLS.has(s) && !TERMINALS.has(s));
    const stepDet = (s, act) => {
      if (TERMINALS.has(s)) return { ns: s, r: 0 };
      const r = Math.floor(s / COLS) + act.dr, c = (s % COLS) + act.dc;
      const ns = r * COLS + c;
      return { ns, r: ns === GOAL ? 1 : ns === LOSS ? -1 : LIVING };
    };

    // Exact V* reference (stationary limit, reached after 8 Bellman backups)
    const V_OPT = Array(N).fill(0);
    for (let it = 0; it < 20; it++) {
      const next = V_OPT.slice();
      for (const s of DEC_CELLS) {
        next[s] = Math.max(...admActs(s).map(act => {
          const { ns, r } = stepDet(s, act);
          return r + GAMMA * (TERMINALS.has(ns) ? 0 : V_OPT[ns]);
        }));
      }
      for (let s = 0; s < N; s++) V_OPT[s] = next[s];
    }

    let showDp = false;

    // DP reference state (hidden by default until Compare with DP is clicked)
    let dpV = Array(N).fill(0);
    let dpPrevV = Array(N).fill(0);
    let dpK = 0;
    let dpSel = 2;
    let dpWave = new Set();
    let dpDelta = 0;

    // Stationary Q-learning state: single table Q(i, a) over 55 admissible pairs + live walking agent A
    let rlQ = Array.from({ length: N }, () => [0, 0, 0, 0]);
    let rlPos = START;
    let rlSel = START;
    let rlSteps = 0;
    let rlEpisodes = 0;
    let rlEpSteps = 0;
    let rlTrail = [`s${START}`];
    let rlChanged = new Set();
    let rlView = { kind: "idle" };

    const dpCandidates = (s, baseV) => admActs(s).map(act => {
      const { ns, r } = stepDet(s, act);
      const nextV = TERMINALS.has(ns) ? 0 : baseV[ns];
      return { ...act, ns, r, nextV, val: r + GAMMA * nextV };
    });

    const dpMaxErr = () => Math.max(...DEC_CELLS.map(s => Math.abs(dpV[s] - V_OPT[s])));
    const rlCellMax = s => Math.max(...admActs(s).map(x => rlQ[s][x.a]));
    const rlMaxErr = () => Math.max(...DEC_CELLS.map(s => Math.abs(rlCellMax(s) - V_OPT[s])));

    function dpDoSweep() {
      dpPrevV = dpV.slice();
      const next = Array(N).fill(0);
      const wave = new Set();
      let maxDiff = 0;
      for (const s of DEC_CELLS) {
        const best = Math.max(...dpCandidates(s, dpPrevV).map(x => x.val));
        next[s] = best;
        const diff = Math.abs(best - dpPrevV[s]);
        if (diff > 1e-6) wave.add(s);
        if (diff > maxDiff) maxDiff = diff;
      }
      dpV = next;
      dpK += 1;
      dpWave = wave;
      dpDelta = maxDiff;
    }

    function rlDoOneStep(trackTrail = true) {
      if (TERMINALS.has(rlPos) || rlEpSteps >= 80) {
        rlPos = START;
        rlEpSteps = 0;
        rlTrail = [`s${START}`];
      }
      const s = rlPos;
      const row = rlQ[s];
      const adm = admActs(s);
      let act, explored = false;
      if (Math.random() < EPSILON) {
        act = adm[Math.floor(Math.random() * adm.length)];
        explored = true;
      } else {
        const mx = Math.max(...adm.map(x => row[x.a]));
        const ties = adm.filter(x => Math.abs(row[x.a] - mx) < 1e-9);
        act = ties[Math.floor(Math.random() * ties.length)];
      }
      const { ns, r } = stepDet(s, act);
      const oldQ = row[act.a];
      const hitTerm = TERMINALS.has(ns);
      const nextMax = hitTerm ? 0 : rlCellMax(ns);
      const target = r + GAMMA * nextMax;
      const tdErr = target - oldQ;
      const newQ = oldQ + ALPHA * tdErr;
      row[act.a] = newQ;

      rlPos = ns;
      rlSteps += 1;
      rlEpSteps += 1;
      if (trackTrail) rlTrail.push(`${act.arrow} s${ns}`);
      const epEnded = hitTerm || rlEpSteps >= 80;
      if (epEnded) rlEpisodes += 1;
      return { step: rlSteps, s, act, explored, ns, r, oldQ, nextMax, target, tdErr, newQ, term: hitTerm, epEnded };
    }

    function rlWalkStep() {
      const upd = rlDoOneStep(true);
      rlSel = upd.s;
      rlChanged = new Set([upd.s]);
      rlView = { kind: "step", upd, trail: rlTrail.slice() };
    }

    function rlRunEpisodes(count) {
      const before = DEC_CELLS.map(s => rlCellMax(s));
      let lastUpd = null;
      for (let i = 0; i < count; i++) {
        if (TERMINALS.has(rlPos) || rlEpSteps >= 80) {
          rlPos = START;
          rlEpSteps = 0;
          rlTrail = [`s${START}`];
        }
        let guard = 0;
        while (guard < 80) {
          lastUpd = rlDoOneStep(count === 1);
          guard++;
          if (TERMINALS.has(rlPos)) break;
        }
      }
      const changed = new Set();
      let maxDiff = 0;
      DEC_CELLS.forEach((s, idx) => {
        const diff = Math.abs(rlCellMax(s) - before[idx]);
        if (diff > 1e-4) changed.add(s);
        if (diff > maxDiff) maxDiff = diff;
      });
      rlChanged = changed;
      if (count === 1) {
        rlView = { kind: "episode", upd: lastUpd, trail: rlTrail.slice(), endS: rlPos, maxDiff };
      } else {
        rlPos = START;
        rlEpSteps = 0;
        rlTrail = [`s${START}`];
        rlView = { kind: "batch", count, changedCount: changed.size, maxDiff };
      }
    }

    function renderBar() {
      if (tInfoEl) {
        tInfoEl.textContent = `Q(i, a) · 55 pairs in C · α=0.30, γ=0.92, ε=0.20 · Agent A at s${rlPos} (step ${rlEpSteps})`;
      }
      slideEl.classList.toggle("dp-hidden", !showDp);
      const rlBadge = document.getElementById("cmp-rl-badge");
      if (rlBadge) {
        rlBadge.innerHTML = showDp ? "RL · Q-learning · max<sub>a∈C(i)</sub> Q(i, a)" : "RL · Q-learning · Q(i, a)";
      }
      if (toggleDpBtn) {
        toggleDpBtn.classList.toggle("on", showDp);
        toggleDpBtn.setAttribute("aria-pressed", String(showDp));
        toggleDpBtn.textContent = showDp ? "Hide DP" : "Compare with DP";
      }
      if (rlErrWrap) rlErrWrap.hidden = !showDp;
    }

    function dpRender() {
      document.getElementById("cmp-dp-k").textContent = String(dpK);
      document.getElementById("cmp-dp-err").textContent = dpMaxErr().toFixed(2);
      dpGridEl.innerHTML = "";
      for (let s = 0; s < N; s++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dk-cmp-cell";
        if (WALLS.has(s)) {
          b.classList.add("wall");
          b.disabled = true;
          b.setAttribute("aria-label", `Wall s${s}`);
        } else if (s === GOAL) {
          b.classList.add("goal");
          b.disabled = true;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>+1`;
        } else if (s === LOSS) {
          b.classList.add("loss");
          b.disabled = true;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>−1`;
        } else {
          if (dpWave.has(s)) b.classList.add("wave");
          if (s === dpSel) b.classList.add("selected");
          const cands = dpCandidates(s, dpK > 0 ? dpPrevV : dpV);
          const mx = Math.max(...cands.map(c => c.val));
          const bests = cands.filter(c => Math.abs(c.val - mx) < 1e-6);
          const arr = dpK === 0 || (bests.length === cands.length && mx < 0) ? "·" : bests.length <= 2 ? bests.map(c => c.arrow).join("") : "·";
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span><span class="dk-cmp-val">${dpV[s].toFixed(2)}</span><span class="dk-cmp-arr">${arr}</span>`;
          b.addEventListener("click", () => { dpSel = s; dpRender(); b.blur(); });
        }
        dpGridEl.appendChild(b);
      }

      const calc = document.getElementById("cmp-dp-calc");
      if (dpK === 0) {
        calc.innerHTML = `<div class="dk-cmp-empty"><b>V(i) = 0.00</b> for all 20 cells.<br>Click <b>1 Sweep</b> or <b>Solve (8)</b> to compute the exact Bellman reference <i>V*</i> using known <i>p, r</i>.</div>`;
        return;
      }
      const cands = dpCandidates(dpSel, dpPrevV);
      const bestVal = Math.max(...cands.map(c => c.val));
      const badge = dpDelta < 1e-6
        ? `<span class="dk-cmp-pill">Fixed point: V*</span>`
        : `<span class="dk-cmp-pill">Sweep ${dpK} · ${dpWave.size} updated</span>`;
      calc.innerHTML = `
        <div class="dk-cmp-calc-title"><span>Bellman backup at <b>s${dpSel}</b> (|C(s${dpSel})| = ${cands.length})</span>${badge}</div>
        <div class="dk-cmp-cands">
          ${cands.map(c => {
            const isBest = Math.abs(c.val - bestVal) < 1e-6;
            const termTxt = TERMINALS.has(c.ns) ? "0.00" : c.nextV.toFixed(2);
            return `<div class="dk-cmp-cand${isBest ? " best" : ""}">${c.arrow} s${c.ns}: ${fmt(c.r)} + 0.92·${termTxt} = ${fmt(c.val)}</div>`;
          }).join("")}
        </div>
        <div class="dk-cmp-res">V(s${dpSel}) = max{ ${cands.map(c => c.val.toFixed(2)).join(", ")} } = ${bestVal.toFixed(2)}</div>
      `;
    }

    function rlRenderCellActions(s) {
      const adm = admActs(s);
      const row = rlQ[s];
      const mx = Math.max(...adm.map(x => row[x.a]));
      const mn = Math.min(...adm.map(x => row[x.a]));
      return `
        <div class="dk-cmp-cands">
          ${adm.map(x => {
            const v = row[x.a];
            const isBest = (mx - mn) > 1e-6 && Math.abs(v - mx) < 1e-6;
            return `<div class="dk-cmp-cand${isBest ? " best" : ""}">Q(s${s}, ${x.arrow}) = ${fmt3(v)}</div>`;
          }).join("")}
        </div>
      `;
    }

    function rlRender() {
      document.getElementById("cmp-rl-steps").textContent = String(rlSteps);
      document.getElementById("cmp-rl-ep").textContent = String(rlEpisodes);
      document.getElementById("cmp-rl-err").textContent = rlMaxErr().toFixed(2);

      rlGridEl.innerHTML = "";
      for (let s = 0; s < N; s++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dk-cmp-cell";
        const isAgent = rlPos === s;
        if (WALLS.has(s)) {
          b.classList.add("wall");
          b.disabled = true;
          b.setAttribute("aria-label", `Wall s${s}`);
        } else if (s === GOAL) {
          b.classList.add("goal");
          b.disabled = true;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>+1${isAgent ? '<span class="dk-cmp-dot">A</span>' : ""}`;
        } else if (s === LOSS) {
          b.classList.add("loss");
          b.disabled = true;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>−1${isAgent ? '<span class="dk-cmp-dot">A</span>' : ""}`;
        } else {
          const row = rlQ[s];
          const adm = admActs(s);
          const admVals = adm.map(x => row[x.a]);
          const mx = Math.max(...admVals);
          const mn = Math.min(...admVals);
          const hasAny = admVals.some(v => Math.abs(v) > 1e-6);
          const bests = hasAny ? adm.filter(x => Math.abs(row[x.a] - mx) < 1e-6) : [];
          const showBest = hasAny && (mx > 0 || (mx - mn) > 1e-6);
          const arrTxt = showBest && bests.length <= 2 ? bests.map(x => x.arrow).join("") : "";
          if (isAgent) b.classList.add("agent");
          else if (s === rlSel) b.classList.add("selected");
          if (showDp) {
            b.innerHTML = `<span class="dk-cmp-id">s${s}</span>${isAgent ? '<span class="dk-cmp-dot">A</span>' : ""}<span class="dk-cmp-val">${mx.toFixed(2)}</span><span class="dk-cmp-arr">${arrTxt || "·"}</span>`;
          } else {
            const posKeys = ["u", "r", "d", "l"];
            const qHtml = adm.map(x => {
              const v = row[x.a];
              const bestCls = showBest && Math.abs(v - mx) < 1e-6 ? " qb" : "";
              return `<span class="q-${posKeys[x.a]}${bestCls}">${v.toFixed(2)}</span>`;
            }).join("");
            const arrHtml = arrTxt ? `<span class="q-best-arr${bests.length > 1 ? " tie" : ""}">${arrTxt}</span>` : "";
            b.classList.add("qc");
            b.innerHTML = `<span class="dk-cmp-id">s${s}</span>${isAgent ? '<span class="dk-cmp-dot">A</span>' : ""}${qHtml}${arrHtml}`;
          }
          b.addEventListener("click", () => { rlSel = s; rlView = { kind: "inspect" }; rlRender(); b.blur(); });
        }
        rlGridEl.appendChild(b);
      }

      const calc = document.getElementById("cmp-rl-calc");
      if (rlView.kind === "step" && rlView.upd) {
        const L = rlView.upd;
        const pill = L.epEnded
          ? `<span class="dk-cmp-pill">episode done · next 1 Step resets to s20</span>`
          : L.explored
            ? `<span class="dk-cmp-pill warn">explore · 1 of 55 pairs</span>`
            : `<span class="dk-cmp-pill">greedy · 1 of 55 pairs</span>`;
        const nextPart = L.term ? `0.00 (absorbing)` : `0.92·${L.nextMax.toFixed(2)}`;
        const shortTrail = rlView.trail.length > 9 ? "… " + rlView.trail.slice(-8).join(" ") : rlView.trail.join(" ");
        calc.innerHTML = `
          <div class="dk-cmp-calc-title"><span>Step #${L.step}: <b>s${L.s}</b> ${L.act.arrow} <b>s${L.ns}</b> (r = ${fmt(L.r)})</span>${pill}</div>
          <div class="dk-cmp-lines">
            <div>Trail: <b>${shortTrail}</b></div>
            <div>Target = ${fmt(L.r)} + ${nextPart} = <b>${fmt3(L.target)}</b> &nbsp;·&nbsp; δ = <b>${fmt3(L.tdErr)}</b></div>
            <div class="hi">Q(s${L.s}, ${L.act.arrow}) ← ${fmt3(L.oldQ)} + 0.30·(${fmt3(L.tdErr)}) = ${fmt3(L.newQ)}</div>
          </div>
          ${rlRenderCellActions(L.s)}
        `;
        return;
      }
      if (rlView.kind === "episode") {
        const endTxt = rlView.endS === GOAL ? "+1 reached" : rlView.endS === LOSS ? "−1 hit" : "max 80 steps";
        const shortTrail = rlView.trail.length > 10 ? rlView.trail.slice(0, 4).join(" ") + " … " + rlView.trail.slice(-4).join(" ") : rlView.trail.join(" ");
        calc.innerHTML = `
          <div class="dk-cmp-calc-title"><span>Episode #${rlEpisodes} finished (${rlView.trail.length - 1} steps)</span><span class="dk-cmp-pill">${endTxt}</span></div>
          <div class="dk-cmp-lines">
            <div>Trail: <b>${shortTrail}</b></div>
            <div class="hi">${rlChanged.size} cells updated · max Δ = ${rlView.maxDiff.toFixed(3)}</div>
          </div>
          ${rlRenderCellActions(rlSel)}
        `;
        return;
      }
      if (rlView.kind === "batch") {
        const pill = rlView.maxDiff < 0.01
          ? `<span class="dk-cmp-pill">stabilized · max Δ = ${rlView.maxDiff.toFixed(3)}</span>`
          : `<span class="dk-cmp-pill warn">${rlView.changedCount} cells updated · max Δ = ${rlView.maxDiff.toFixed(3)}</span>`;
        calc.innerHTML = `
          <div class="dk-cmp-calc-title"><span>Ran <b>+${rlView.count} episodes</b> from <b>s20</b> (inspecting <b>s${rlSel}</b>)</span>${pill}</div>
          ${rlRenderCellActions(rlSel)}
          <div class="dk-cmp-res">max<sub>a∈C(s${rlSel})</sub> Q(s${rlSel}, a) = ${rlCellMax(rlSel).toFixed(2)}</div>
        `;
        return;
      }
      calc.innerHTML = `
        <div class="dk-cmp-calc-title"><span>Agent <b>A</b> at <b>s${rlPos}</b> · Inspecting <b>s${rlSel}</b> (|C(s${rlSel})| = ${admActs(rlSel).length})</span><span class="dk-cmp-pill">55 pairs in C</span></div>
        ${rlRenderCellActions(rlSel)}
        <div class="dk-cmp-res">max<sub>a∈C(s${rlSel})</sub> Q(s${rlSel}, a) = ${rlCellMax(rlSel).toFixed(2)} &nbsp;·&nbsp; Use buttons above to step or train</div>
      `;
    }

    function renderAll() {
      renderBar();
      if (showDp) dpRender();
      rlRender();
    }

    if (toggleDpBtn) {
      toggleDpBtn.addEventListener("click", e => {
        showDp = !showDp;
        if (showDp && dpK === 0) {
          for (let i = 0; i < 15; i++) { dpDoSweep(); if (dpDelta < 1e-6) break; }
        }
        renderAll();
        e.currentTarget.blur();
      });
    }

    document.getElementById("cmp-dp-sweep").addEventListener("click", e => { dpDoSweep(); renderAll(); e.currentTarget.blur(); });
    document.getElementById("cmp-dp-conv").addEventListener("click", e => {
      for (let i = 0; i < 15; i++) { dpDoSweep(); if (dpDelta < 1e-6) break; }
      renderAll(); e.currentTarget.blur();
    });
    document.getElementById("cmp-dp-reset").addEventListener("click", e => {
      dpV = Array(N).fill(0); dpPrevV = Array(N).fill(0); dpK = 0; dpWave = new Set(); dpDelta = 0;
      renderAll(); e.currentTarget.blur();
    });

    document.getElementById("cmp-rl-step").addEventListener("click", e => { rlWalkStep(); renderAll(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-ep-btn").addEventListener("click", e => { rlRunEpisodes(1); renderAll(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-25").addEventListener("click", e => { rlRunEpisodes(25); renderAll(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-100").addEventListener("click", e => { rlRunEpisodes(100); renderAll(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-1000").addEventListener("click", e => { rlRunEpisodes(1000); renderAll(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-reset").addEventListener("click", e => {
      rlQ = Array.from({ length: N }, () => [0, 0, 0, 0]);
      rlPos = START; rlSel = START; rlSteps = 0; rlEpisodes = 0; rlEpSteps = 0;
      rlTrail = [`s${START}`]; rlChanged = new Set(); rlView = { kind: "idle" };
      renderAll(); e.currentTarget.blur();
    });

    renderAll();
  }
}

{ // Finance Slide 4: Interactive side-by-side DP vs. Q-learning on Apple (4×3)
  const fDpEl = document.getElementById("cmp-fin-dp-grid");
  const fRlEl = document.getElementById("cmp-fin-rl-grid");
  if (fDpEl && fRlEl) {
    const SIGS = ["4w ↓ · 12w ↓", "4w ↓ · 12w ↑", "4w ↑ · 12w ↓", "4w ↑ · 12w ↑"];
    const WEIGHTS = [0.0, 0.5, 1.0];
    const WLAB = ["0%", "50%", "100%"];
    const GAMMA = 0.90, COST = 0.0010, LAMBDA = 0.5, ALPHA = 0.15;
    const EPS_START = 0.25, EPS_END = 0.03, BUDGET = 500, SEED = 17;
    const mulberry32 = seed => {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), a | 1) >>> 0;
        t = (t ^ ((t + Math.imul(t ^ (t >>> 7), t | 61)) >>> 0)) >>> 0;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    // Exact empirical model from the 64 Apple training weeks (2018-2019 CSV)
    const ER = [-0.019473, 0.00754, 0.012993, 0.010152];
    const EL = [0.031703, 0.014679, 0.002931, 0.007229];
    const P = [
      [0.857143, 0.0, 0.142857, 0.0],
      [0.083333, 0.5, 0.0, 0.416667],
      [0.0, 0.142857, 0.714286, 0.142857],
      [0.0, 0.16129, 0.0, 0.83871]
    ];
    // Exact 64 historical Apple training weeks: [sig_t, sig_{t+1}, R_mkt]
    const WEEKS = [
      [0,0,0.003576151833],[0,0,0.037712259726],[0,2,-0.051565248991],[2,1,-0.020516490133],[1,3,0.132515973116],[3,3,0.025893459814],[3,3,-0.012089708088],[3,3,0.012184014676],
      [3,3,0.008802644684],[3,3,0.007674472853],[3,3,-0.014919147397],[3,1,-0.020758305117],[1,1,0.001027486224],[1,1,0.015450275491],[1,3,0.017875202089],[3,3,0.000574921594],
      [3,3,-0.002402876852],[3,3,0.089066965917],[3,3,-0.002211668785],[3,3,0.04842674932],[3,3,-0.00652633047],[3,3,0.053062555812],[3,3,-0.027808293459],[3,3,0.011477595829],
      [3,3,-0.027608971218],[3,1,0.037122125612],[1,3,-0.006423377395],[3,1,-0.009719518583],[1,3,-0.012606381874],[3,1,-0.013724840518],[1,0,-0.040776730732],[0,0,-0.014507397343],
      [0,0,-0.053504193311],[0,0,-0.109750455135],[0,0,0.036508257752],[0,0,-0.056501265144],[0,0,-0.01786461307],[0,0,-0.089134646555],[0,0,0.036489085877],[0,0,-0.051014534611],
      [0,0,0.02718196508],[0,2,0.029745979484],[2,2,0.005994056584],[2,2,0.055527437158],[2,2,0.023360555228],[2,2,0.000058648259],[2,2,0.014963054688],[2,3,0.011562697172],
      [3,3,-0.011773428201],[3,3,0.076398069152],[3,3,0.026488326756],[3,3,-0.005757687703],[3,3,0.037115054694],[3,3,0.009492355294],[3,3,0.025091799325],[3,3,0.002158356217],
      [3,3,0.036465964912],[3,1,-0.068807586777],[1,1,-0.041484906023],[1,1,-0.053068777778],[1,1,-0.021791328034],[1,1,0.086136891798],[1,3,0.01362089057],[3,3,0.031337519859]
    ];

    const fmt4 = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(4);
    const fmtPct = v => (v >= 0 ? "+" : "−") + (Math.abs(v) * 100).toFixed(2) + "%";
    const expReward = (sig, prevIdx, actIdx) => {
      const w = WEIGHTS[actIdx];
      const dw = Math.abs(w - WEIGHTS[prevIdx]);
      return w * (ER[sig] - LAMBDA * EL[sig]) - COST * dw;
    };
    const dpCands = (s, baseV) => {
      const sig = Math.floor(s / 3), prevIdx = s % 3;
      return [0, 1, 2].map(a => {
        const rBar = expReward(sig, prevIdx, a);
        let ev = 0;
        for (let ns = 0; ns < 4; ns++) ev += P[sig][ns] * baseV[ns * 3 + a];
        return { a, wLab: WLAB[a], rBar, ev, val: rBar + GAMMA * ev };
      });
    };

    // Exact V* reference under estimated model
    const V_OPT = Array(12).fill(0);
    for (let it = 0; it < 200; it++) {
      const nxt = V_OPT.slice();
      for (let s = 0; s < 12; s++) nxt[s] = Math.max(...dpCands(s, V_OPT).map(x => x.val));
      for (let s = 0; s < 12; s++) V_OPT[s] = nxt[s];
    }

    // DP state
    let dpV = Array(12).fill(0), dpPrevV = Array(12).fill(0);
    let dpK = 0, dpSel = 7, dpWave = new Set(), dpDelta = 0;

    // RL state (exact Mulberry32 seed=17 + linear ε decay matching asset_agent.py)
    let rlQ = Array.from({ length: 12 }, () => [0, 0, 0]);
    let rlWeek = 0, rlPrev = 0, rlSteps = 0, rlPasses = 0, rlLast = null;
    let rlRng = mulberry32(SEED);
    const rlEps = () => {
      const frac = Math.min(BUDGET - 1, rlPasses) / (BUDGET - 1);
      return EPS_START + (EPS_END - EPS_START) * frac;
    };

    const dpMaxErr = () => Math.max(...dpV.map((v, s) => Math.abs(v - V_OPT[s])));

    function dpDoSweep() {
      dpPrevV = dpV.slice();
      const nxt = Array(12).fill(0);
      const wave = new Set();
      let maxDiff = 0;
      for (let s = 0; s < 12; s++) {
        const best = Math.max(...dpCands(s, dpPrevV).map(x => x.val));
        nxt[s] = best;
        const diff = Math.abs(best - dpPrevV[s]);
        if (diff > 1e-6) wave.add(s);
        if (diff > maxDiff) maxDiff = diff;
      }
      dpV = nxt; dpK += 1; dpWave = wave; dpDelta = maxDiff;
    }

    function dpRender() {
      document.getElementById("cmp-fin-dp-k").textContent = String(dpK);
      document.getElementById("cmp-fin-dp-err").textContent = dpMaxErr().toFixed(4);
      fDpEl.innerHTML = '<div class="dk-cmp-flab">signals \\ hold</div>' + WLAB.map(w => `<div class="dk-cmp-flab">${w}</div>`).join("");
      for (let i = 0; i < 4; i++) {
        const rlab = document.createElement("div");
        rlab.className = "dk-cmp-flab row";
        rlab.textContent = SIGS[i];
        fDpEl.appendChild(rlab);
        for (let j = 0; j < 3; j++) {
          const s = i * 3 + j;
          const b = document.createElement("button");
          b.type = "button";
          b.className = "dk-cmp-fcell";
          if (dpWave.has(s)) b.classList.add("wave");
          if (s === dpSel) b.classList.add("selected");
          const cands = dpCands(s, dpK > 0 ? dpPrevV : dpV);
          const mx = Math.max(...cands.map(c => c.val));
          const best = cands.find(c => Math.abs(c.val - mx) < 1e-9);
          const actTxt = dpK === 0 ? "·" : `→ ${best.wLab}`;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span><span class="dk-cmp-fval">${dpV[s].toFixed(4)}</span><span class="dk-cmp-fact">${actTxt}</span>`;
          b.addEventListener("click", () => { dpSel = s; dpRender(); b.blur(); });
          fDpEl.appendChild(b);
        }
      }

      const calc = document.getElementById("cmp-fin-dp-calc");
      if (dpK === 0) {
        calc.innerHTML = `<div class="dk-cmp-empty"><b>V<sub>0</sub>(s) = 0.0000</b> across all 12 Apple states.<br>Click <b>1 Sweep</b> to apply Bellman's optimality backup simultaneously to all 12 states using the estimated model <b>(p̂, r̄)</b>.</div>`;
        return;
      }
      const cands = dpCands(dpSel, dpPrevV);
      const bestVal = Math.max(...cands.map(c => c.val));
      const converged = dpDelta < 5e-5;
      const sigTxt = SIGS[Math.floor(dpSel / 3)], holdTxt = WLAB[dpSel % 3];
      const badge = converged
        ? `<span class="dk-cmp-pill">Converged: V<sub>${dpK}</sub> ≈ V*</span>`
        : `<span class="dk-cmp-pill">12 states updated · Δ=${dpDelta.toFixed(4)}</span>`;
      calc.innerHTML = `
        <div class="dk-cmp-calc-title"><span>Sweep ${dpK} at <b>s${dpSel}</b> (${sigTxt}, ${holdTxt})</span>${badge}</div>
        <div class="dk-cmp-cands fin3">
          ${cands.map(c => {
            const isBest = Math.abs(c.val - bestVal) < 1e-9;
            return `<div class="dk-cmp-cand${isBest ? " best" : ""}">${document.querySelector("[data-review]") ? "a" : "w"}=${c.wLab.padStart(4," ")}: r̄ ${fmt4(c.rBar)} + 0.90·${c.ev.toFixed(4)} = ${fmt4(c.val)}</div>`;
          }).join("")}
        </div>
        <div class="dk-cmp-res">V<sub>${dpK}</sub>(s${dpSel}) = ${bestVal.toFixed(4)} &nbsp;(was ${dpPrevV[dpSel].toFixed(4)})</div>
      `;
    }

    function rlDoStep() {
      const [sig, nextSig, mktRet] = WEEKS[rlWeek];
      const s = sig * 3 + rlPrev;
      const row = rlQ[s];
      let aIdx, explored = false;
      if (rlRng() < rlEps()) {
        aIdx = Math.floor(rlRng() * 3);
        explored = true;
      } else {
        const mx = Math.max(...row);
        const ties = [0, 1, 2].filter(k => Math.abs(row[k] - mx) < 1e-12);
        aIdx = ties[Math.floor(rlRng() * ties.length)];
      }
      const w = WEIGHTS[aIdx];
      const gross = w * mktRet;
      const cost = COST * Math.abs(w - WEIGHTS[rlPrev]);
      const pen = LAMBDA * Math.max(-gross, 0);
      const r = gross - cost - pen;
      const term = rlWeek === WEEKS.length - 1;
      const ns = nextSig * 3 + aIdx;
      const oldQ = row[aIdx];
      // The last training week ends the data, not the investment: keep bootstrapping (truncation, not termination).
      const nextMax = Math.max(...rlQ[ns]);
      const target = r + GAMMA * nextMax;
      const tdErr = target - oldQ;
      const newQ = oldQ + ALPHA * tdErr;
      row[aIdx] = newQ;

      const weekNum = rlWeek + 1;
      rlSteps += 1;
      if (term) {
        rlPasses += 1;
        rlWeek = 0;
        rlPrev = 0;
      } else {
        rlWeek += 1;
        rlPrev = aIdx;
      }
      rlLast = { step: rlSteps, weekNum, s, aIdx, explored, ns, mktRet, r, oldQ, nextMax, target, tdErr, newQ, term };
    }

    function rlDoPasses(n) {
      for (let p = 0; p < n; p++) {
        const rem = WEEKS.length - rlWeek;
        for (let k = 0; k < rem; k++) rlDoStep();
      }
    }

    function rlRender() {
      document.getElementById("cmp-fin-rl-steps").textContent = String(rlSteps);
      document.getElementById("cmp-fin-rl-pass").textContent = String(rlPasses);
      const curState = WEEKS[rlWeek][0] * 3 + rlPrev;
      fRlEl.innerHTML = '<div class="dk-cmp-flab">signals \\ hold</div>' + WLAB.map(w => `<div class="dk-cmp-flab">${w}</div>`).join("");
      for (let i = 0; i < 4; i++) {
        const rlab = document.createElement("div");
        rlab.className = "dk-cmp-flab row";
        rlab.textContent = SIGS[i];
        fRlEl.appendChild(rlab);
        for (let j = 0; j < 3; j++) {
          const s = i * 3 + j;
          const b = document.createElement("button");
          b.type = "button";
          b.className = "dk-cmp-fcell";
          b.disabled = true;
          const row = rlQ[s];
          const mx = Math.max(...row), mn = Math.min(...row);
          const bestIdx = row.indexOf(mx);
          const actTxt = (mx - mn) < 1e-9 ? "·" : `→ ${WLAB[bestIdx]}`;
          if (rlLast && rlLast.s === s) b.classList.add("updated");
          if (s === curState) b.classList.add("agent");
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>${s === curState ? '<span class="dk-cmp-dot">A</span>' : ""}<span class="dk-cmp-fval">${mx.toFixed(4)}</span><span class="dk-cmp-fact">${actTxt}</span>`;
          fRlEl.appendChild(b);
        }
      }

      const calc = document.getElementById("cmp-fin-rl-calc");
      if (!rlLast) {
        calc.innerHTML = `<div class="dk-cmp-empty"><b>Q(s, ${document.querySelector("[data-review]") ? "a" : "w"}) = 0.0000</b> for all 36 state–action pairs. Pass starts at Week 1 in cash (<b>s0</b>).<br>Click <b>1 Week</b> to observe one real Apple week and update <b>only that single pair</b>.</div>`;
        return;
      }
      const L = rlLast;
      const modePill = L.explored
        ? `<span class="dk-cmp-pill warn">explore · 1 of 36 pairs</span>`
        : `<span class="dk-cmp-pill">greedy · 1 of 36 pairs</span>`;
      const nextPart = `0.90·${L.nextMax.toFixed(4)}${L.term ? " (end of data: still bootstrapped)" : ""}`;
      calc.innerHTML = `
        <div class="dk-cmp-calc-title"><span>Wk ${L.weekNum}/64: <b>s${L.s}</b> → ${WLAB[L.aIdx]} → <b>s${L.ns}</b> (AAPL ${fmtPct(L.mktRet)})</span>${modePill}</div>
        <div class="dk-cmp-lines">
          <div>r = ${fmt4(L.r)} · TD target = ${fmt4(L.r)} + ${nextPart} = <b>${fmt4(L.target)}</b></div>
          <div>TD error δ = ${fmt4(L.target)} − (${fmt4(L.oldQ)}) = <b>${fmt4(L.tdErr)}</b></div>
          <div class="hi">Q(s${L.s}, ${WLAB[L.aIdx]}) ← ${fmt4(L.oldQ)} + 0.15·(${fmt4(L.tdErr)}) = ${fmt4(L.newQ)}</div>
        </div>
      `;
    }

    document.getElementById("cmp-fin-dp-sweep").addEventListener("click", e => { dpDoSweep(); dpRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-fin-dp-conv").addEventListener("click", e => {
      for (let i = 0; i < 60; i++) { dpDoSweep(); if (dpDelta < 5e-5) break; }
      dpRender(); e.currentTarget.blur();
    });
    document.getElementById("cmp-fin-dp-reset").addEventListener("click", e => {
      dpV = Array(12).fill(0); dpPrevV = Array(12).fill(0); dpK = 0; dpWave = new Set(); dpDelta = 0;
      dpRender(); e.currentTarget.blur();
    });

    document.getElementById("cmp-fin-rl-step").addEventListener("click", e => { rlDoStep(); rlRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-fin-rl-pass-btn").addEventListener("click", e => { rlDoPasses(1); rlRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-fin-rl-25").addEventListener("click", e => { rlDoPasses(25); rlRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-fin-rl-reset").addEventListener("click", e => {
      rlQ = Array.from({ length: 12 }, () => [0, 0, 0]);
      rlWeek = 0; rlPrev = 0; rlSteps = 0; rlPasses = 0; rlLast = null;
      rlRng = mulberry32(SEED);
      rlRender(); e.currentTarget.blur();
    });

    dpRender();
    rlRender();
  }
}

// After app.js has loaded (setView): render math, then open in slide view on the welcome slide.
addEventListener("DOMContentLoaded", () => { dkRenderMath(); dkShow(0); dkPresent(location.hash !== "#control-room"); });

// Deck B was exported with one page per build step. Open that exact step from C.
if (document.querySelector('[data-deck="index-b.html"].active')) {
  addEventListener("DOMContentLoaded", () => {
    let page = Number(new URLSearchParams(location.search).get("originalPage"));
    if (!Number.isInteger(page) || page < 1) return;
    for (let i = 0; i <= DK_LAST; i++) {
      if (page <= dkSteps(i)) return dkShow(i, page - 1);
      page -= dkSteps(i);
    }
  });
}
