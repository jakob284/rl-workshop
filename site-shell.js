// Keep the interactive demonstrations together with their evaluation controls.
function foldEvaluation(source, destination, title) {
  if (!source || !destination) return;
  const disclosure = document.createElement("details");
  disclosure.className = "training-disclosure evaluation-disclosure";
  const summary = document.createElement("summary");
  summary.textContent = title;
  disclosure.append(summary);
  while (source.firstChild) disclosure.append(source.firstChild);
  destination.append(disclosure);
}

if (document.getElementById("control-room")) {
  foldEvaluation(document.getElementById("evaluation"), document.getElementById("control-room"), "Evaluate the learned policy");
  // The slide view is full screen; website navigation stays visible elsewhere.
  document.querySelectorAll('.site-side-link[data-site-link="grid"], .site-side-link[data-site-link="slides"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      history.pushState(null, "", link.getAttribute("href"));
      const slides = link.dataset.siteLink === "slides";
      dkPresent(slides);
    });
  });
  const markGrid = () => {
    document.querySelectorAll(".site-side-link").forEach(link => link.classList.toggle("active", link.dataset.siteLink === "grid"));
  };
  document.querySelector('.site-side-link[data-site-link="grid"]').addEventListener("click", markGrid);
  if (location.hash === "#control-room") markGrid();
}

if (document.getElementById("finance-control-room")) {
  foldEvaluation(document.getElementById("finance-evaluation"), document.getElementById("finance-control-room"), "Evaluate the frozen policy");
  for (const id of ["finance-two-period", "finance-challenge", "finance-multi-asset"]) {
    const panel = document.getElementById(id);
    foldEvaluation(panel?.querySelector('.finance-stage[data-stage="3"]'), panel?.querySelector('.finance-stage[data-stage="2"]'), id === "finance-two-period" ? "Evaluate the contingent policy" : "Evaluate and compare");
  }
  document.querySelector('.site-side-link[data-site-link="finance"]').classList.add("active");
}

if (document.getElementById("coding-setup")) {
  document.querySelector('.site-side-link[data-site-link="coding"]').classList.add("active");
}
