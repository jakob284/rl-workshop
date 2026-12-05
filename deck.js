// Basics introduction: slide deck. Slide view (default) or embedded website view.
// Keys: → / ← welcome ↔ presentation · ↓ ↑ (also PageDown/PageUp, Space) slides · M menu · F full screen.
const DK = document.querySelector(".dk");
const DK_SLIDES = [...document.querySelectorAll(".dk-slide")];  // [0] is the welcome slide
const DK_LAST = DK_SLIDES.length - 1;
let dkIndex = 0;

function dkShow(i) {
  dkIndex = Math.max(0, Math.min(DK_LAST, i));
  DK_SLIDES.forEach((s, j) => s.classList.toggle("on", j === dkIndex));
  document.querySelectorAll(".dk-dots button, .dk-toc button").forEach(b => b.classList.toggle("active", +b.dataset.i === dkIndex));
  document.getElementById("previous-view").disabled = dkIndex === 0;
  document.querySelector(".dk-count").textContent = dkIndex ? `Slide ${dkIndex} / ${DK_LAST} · ↑ ↓ keys` : "Welcome · press →";
}
// Called by the bottom pager (app.js, website view): returns true if the deck handled the step.
function deckMove(d) {
  const next = dkIndex + d;
  if (next < 0 || next > DK_LAST) return false;
  dkShow(next);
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
  const step = { ArrowRight: dkIndex === 0 ? 1 : 0, ArrowLeft: -dkIndex, ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 }[k];
  if (step === undefined) return;
  e.preventDefault();
  if (step) dkShow(dkIndex + step);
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
      if (s === START) c.className = "start";
      c.innerHTML = kind === "states" ? `s${s}` : kind === "policy" ? PI_STAR[s] : kind === "values" ? V_STAR[s].toFixed(2) : (s === START ? "<small>START</small>" : "");
    }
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
      const body = kind === "states" ? `s${i * 3 + j}` : kind === "policy" ? `→ ${F_BEST[i][j]}%` : F_VAL[i][j].toFixed(3);
      return `<div${pick}>${body}</div>`;
    }).join("")).join("");
});
}
// After app.js has loaded (setView): open in slide view on the welcome slide.
addEventListener("DOMContentLoaded", () => { dkShow(0); dkPresent(true); });
