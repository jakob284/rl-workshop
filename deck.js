// Basics introduction slide deck: example switch, slide stepping, scaling, boards.
const DK = document.querySelector(".dk");
const DK_SLIDES = [...document.querySelectorAll(".dk-slide")];
let dkIndex = 0;

function dkShow(i) {
  dkIndex = i;
  DK_SLIDES.forEach((s, j) => s.classList.toggle("on", j === i));
  document.getElementById("previous-view").disabled = i === 0;
  document.querySelector(".dk-count").textContent = `Slide ${i + 1} / ${DK_SLIDES.length} · ← → keys`;
}
// Called by the bottom pager (app.js): returns true if the deck handled the step.
function deckMove(d) {
  const next = dkIndex + d;
  if (next < 0 || next >= DK_SLIDES.length) return false;
  dkShow(next);
  return true;
}
function dkFit() {
  const frame = document.querySelector(".dk-frame"), w = frame.clientWidth;
  if (!w) return;  // view hidden
  const q = Math.min(w / 1600, Math.max(320, innerHeight - frame.getBoundingClientRect().top - window.scrollY - 100) / 900);
  frame.style.height = `${900 * q}px`;
  document.querySelector(".dk-stage").style.transform = `translateX(${(w - 1600 * q) / 2}px) scale(${q})`;
}
document.querySelectorAll("[data-ex-btn]").forEach(b => b.addEventListener("click", () => {
  DK.dataset.ex = b.dataset.exBtn;
  document.querySelectorAll("[data-ex-btn]").forEach(x => x.classList.toggle("active", x === b));
}));
addEventListener("keydown", e => {
  if (!document.getElementById("overview").classList.contains("active") || e.target.closest("input, textarea, select")) return;
  if (e.key === "ArrowRight") document.getElementById("next-view").click();
  if (e.key === "ArrowLeft") document.getElementById("previous-view").click();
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
dkShow(0);
dkFit();
