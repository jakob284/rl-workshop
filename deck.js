// Basics introduction: slide deck. Slide view (default) or embedded website view.
// Keys: → / ← welcome ↔ presentation · ↓ ↑ (also PageDown/PageUp, Space) slides · M menu · F full screen.
const DK = document.querySelector(".dk");
const DK_SLIDES = [...document.querySelectorAll(".dk-slide")];  // [0] is the welcome slide
const DK_LAST = DK_SLIDES.length - 1;
let dkIndex = 0, dkStep = 0;
const dkSteps = i => DK_SLIDES[i].querySelectorAll(".dk-left > .dk-st").length || 1;

// step < 0 opens the slide on its last step (used when moving backwards).
function dkShow(i, step = 0) {
  dkIndex = Math.max(0, Math.min(DK_LAST, i));
  dkStep = step < 0 ? dkSteps(dkIndex) - 1 : step;
  DK_SLIDES.forEach((s, j) => s.classList.toggle("on", j === dkIndex));
  DK_SLIDES[dkIndex].querySelectorAll(".dk-st").forEach(e => e.classList.toggle("on", +e.dataset.s === dkStep));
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
  document.querySelectorAll("[data-ex-btn]").forEach(x => x.classList.toggle("active", x.dataset.exBtn === b.dataset.exBtn));
}));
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
const V_STAR = [.67,.77,.88,1.00,null, .57,.67,null,.88,1.00, .49,.57,null,.77,null, .41,.49,null,.67,.57, .34,.41,.49,.57,.49];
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
      c.innerHTML = kind === "states" ? `s${s}` : kind === "policy" ? PI_STAR[s] : kind === "values" ? V_STAR[s].toFixed(2) : kind === "marks" ? "" : (s === START ? "<small>START</small>" : "");
    }
    const mark = kind === "marks" && JSON.parse(el.dataset.marks)[s];
    if (mark) { c.classList.add(`mk-${mark[0]}`); c.innerHTML = `<span class="mk-l">${mark[1]}</span>`; }
    el.appendChild(c);
  }
});
// Finance: Q-table learned on the 64 Apple training weeks (asset_agent.py defaults, seed 17).
const F_ROWS = ["4w ↓ · 12w ↓", "4w ↓ · 12w ↑", "4w ↑ · 12w ↓", "4w ↑ · 12w ↑"];
const F_BEST = [[0,0,0],[0,0,0],[50,100,50],[100,0,0]];
const F_VAL = [[.021,.019,.022],[.027,.024,.031],[.039,.078,.083],[.049,.024,.043]];
document.querySelectorAll("[data-fboard]").forEach(el => {
  const kind = el.dataset.fboard;
  el.innerHTML = '<div class="lab">signals \\ holding</div>' + ["0%", "50%", "100%"].map(h => `<div class="lab">${h}</div>`).join("") +
    F_ROWS.map((r, i) => `<div class="lab">${r}</div>` + [0, 1, 2].map(j => {
      const pick = kind === "values" && i === 2 && j === 1 ? ' class="pick"' : "";
      const mark = kind === "marks" && JSON.parse(el.dataset.marks)[i * 3 + j];
      if (mark) return `<div class="mk-${mark[0]}"><span class="mk-l">${mark[1]}</span></div>`;
      const body = kind === "states" ? `s${i * 3 + j}` : kind === "policy" ? `→ ${F_BEST[i][j]}%` : kind === "values" ? F_VAL[i][j].toFixed(3) : "";
      return `<div${pick}>${body}</div>`;
    }).join("")).join("");
});
}
// After app.js has loaded (setView): open in slide view on the welcome slide.
addEventListener("DOMContentLoaded", () => { dkShow(0); dkPresent(true); });
