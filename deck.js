// Basics introduction: slide deck. Slide view (default) or embedded website view.
// Keys: → / ← welcome ↔ presentation · ↓ ↑ (also PageDown/PageUp, Space) slides · M menu · F full screen.
const DK = document.querySelector(".dk");
const DK_SLIDES = [...document.querySelectorAll(".dk-slide")];  // [0] is the welcome slide
const DK_LAST = DK_SLIDES.length - 1;
let dkIndex = 0, dkStep = 0;
let dkPreviousTheory = 1;
const dkPortfolioStart = DK_SLIDES.findIndex(s => s.hasAttribute("data-two-period-slide"));
const dkSteps = i => DK_SLIDES[i].querySelectorAll(".dk-ex > .dk-st").length || 1;

// step < 0 opens the slide on its last step (used when moving backwards).
function dkShow(i, step = 0) {
  dkIndex = Math.max(0, Math.min(DK_LAST, i));
  dkStep = step < 0 ? dkSteps(dkIndex) - 1 : step;
  DK_SLIDES.forEach((s, j) => s.classList.toggle("on", j === dkIndex));
  const sl = DK_SLIDES[dkIndex];
  const portfolio = sl.hasAttribute("data-two-period-slide");
  if (!portfolio && dkIndex > 0 && dkIndex < dkPortfolioStart) dkPreviousTheory = dkIndex;
  document.querySelectorAll("[data-two-period-jump]").forEach(b => { b.classList.toggle("active", portfolio); b.setAttribute("aria-pressed", String(portfolio)); });
  document.querySelectorAll("[data-ex-btn]").forEach(b => { b.classList.toggle("active", !portfolio && b.dataset.exBtn === DK.dataset.ex); b.setAttribute("aria-pressed", String(!portfolio && b.dataset.exBtn === DK.dataset.ex)); });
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
        e.querySelectorAll(`:scope > .${t} > :not(.dk-board):not(.dk-fboard):not(.dk-acc)`).forEach(d => item.appendChild(d.cloneNode(true)));
        acc.appendChild(item);
      });
      box.appendChild(acc);
    });
  }
  document.querySelectorAll(".dk-dots button, .dk-toc button").forEach(b => b.classList.toggle("active", +b.dataset.i === dkIndex));
  document.getElementById("previous-view").disabled = dkIndex === 0 && dkStep === 0;
  const n = dkSteps(dkIndex);
  document.querySelector(".dk-count").textContent = dkIndex ? `Slide ${dkIndex} / ${DK_LAST}${n > 1 ? ` · step ${dkStep + 1} / ${n}` : ""} · ↑ ↓ keys` : "Welcome · press →";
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
  if (on) setView(0);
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
document.querySelectorAll("[data-ex-btn]").forEach(b => b.addEventListener("click", () => {
  DK.dataset.ex = b.dataset.exBtn;
  if (DK_SLIDES[dkIndex].hasAttribute("data-two-period-slide")) dkShow(dkPreviousTheory);
  else document.querySelectorAll("[data-ex-btn]").forEach(x => { x.classList.toggle("active", x.dataset.exBtn === b.dataset.exBtn); x.setAttribute("aria-pressed", String(x.dataset.exBtn === b.dataset.exBtn)); });
}));
document.querySelectorAll("[data-two-period-jump]").forEach(b => b.addEventListener("click", () => { if (dkPortfolioStart >= 0) dkShow(dkPortfolioStart); dkMenu(false); }));
document.querySelectorAll("[data-view-mode]").forEach(b => b.addEventListener("click", () => dkPresent(b.dataset.viewMode === "present")));
document.querySelectorAll("[data-menu]").forEach(b => b.addEventListener("click", () => dkMenu(!dkMenuOpen())));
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
// Exact Q* per cell (↑ → ↓ ←), null for walls and terminals; V* = max Q*.
const Q_STAR = [[0.57,0.67,0.49,0.57],[0.67,0.77,0.57,0.57],[0.77,0.88,0.77,0.67],[0.88,1,0.77,0.77],null,[0.57,0.57,0.41,0.49],[0.67,0.57,0.49,0.49],null,[0.88,0.88,0.67,0.77],[1,0.88,-1,0.77],[0.49,0.49,0.34,0.41],[0.57,0.49,0.41,0.41],null,[0.77,-1,0.57,0.67],null,[0.41,0.41,0.27,0.34],[0.49,0.41,0.34,0.34],null,[0.67,0.49,0.49,0.57],[-1,0.49,0.41,0.57],[0.34,0.34,0.27,0.27],[0.41,0.41,0.34,0.27],[0.41,0.49,0.41,0.34],[0.57,0.41,0.49,0.41],[0.49,0.41,0.41,0.49]];
const V_STAR = Q_STAR.map(q => q && Math.max(...q));
const qCell = (q, best) => ["u","r","d","l"].map((k, i) => `<span class="q-${k}${best && q[i] === Math.max(...q) ? " qb" : ""}">${q[i].toFixed(2)}</span>`).join("");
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
// Finance: Q-table learned on the 64 Apple training weeks (asset_agent.py defaults, seed 17).
const F_ROWS = ["4w ↓ · 12w ↓", "4w ↓ · 12w ↑", "4w ↑ · 12w ↓", "4w ↑ · 12w ↑"];
const F_Q = [[0.021,0,0.002],[0.019,0.003,-0.005],[0.022,0.015,-0.007],[0.027,0.011,0.001],[0.024,0.01,0.002],[0.031,0.008,-0.001],[0.023,0.039,0.03],[0.036,0.064,0.078],[0.042,0.083,0.071],[0.009,0.009,0.048],[0.024,0.008,0.006],[0.043,0.019,0.022]];
const F_BEST = [0,1,2,3].map(i => [0,1,2].map(j => [0,50,100][F_Q[i*3+j].indexOf(Math.max(...F_Q[i*3+j]))]));
const F_VAL = [0,1,2,3].map(i => [0,1,2].map(j => Math.max(...F_Q[i*3+j])));
document.querySelectorAll("[data-fboard]").forEach(el => {
  const kind = el.dataset.fboard;
  el.innerHTML = '<div class="lab">signals \\ holding</div>' + ["0%", "50%", "100%"].map(h => `<div class="lab">${h}</div>`).join("") +
    F_ROWS.map((r, i) => `<div class="lab">${r}</div>` + [0, 1, 2].map(j => {
      const pick = kind === "values" && i === 2 && j === 1 ? ' class="pick"' : "";
      const mark = kind === "marks" && JSON.parse(el.dataset.marks)[i * 3 + j];
      if (mark) return `<div class="mk-${mark[0]}"><span class="mk-l">${mark[1]}</span></div>`;
      const q = F_Q[i * 3 + j], mx = Math.max(...q);
      if (kind === "q" || kind === "qbest") return `<div class="fq">${q.map((v, k) => `<span${kind === "qbest" && v === mx ? ' class="qb"' : ""}>${["0%","50%","100%"][k]} ${v.toFixed(3)}</span>`).join("")}</div>`;
      const body = kind === "states" ? `s${i * 3 + j}` : kind === "policy" ? `→ ${F_BEST[i][j]}%` : kind === "values" ? F_VAL[i][j].toFixed(3) : "";
      return `<div${pick}>${body}</div>`;
    }).join("")).join("");
});
}
// After app.js has loaded (setView): open in slide view on the welcome slide.
addEventListener("DOMContentLoaded", () => { dkShow(0); dkPresent(true); });
