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

function foldFurtherResults(disclosure, anchor, title) {
  if (!disclosure || !anchor) return;
  const section = anchor.closest("section");
  const extra = document.createElement("div");
  extra.className = "evaluation-tab-panel evaluation-further";
  extra.hidden = true;
  while (anchor.nextSibling) extra.append(anchor.nextSibling);
  while (section.nextSibling) extra.append(section.nextSibling);
  disclosure.append(extra);

  const tabs = document.createElement("div");
  tabs.className = "evaluation-tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Evaluation views");
  const prefix = disclosure.closest(".finance-view")?.id || "finance";
  section.id = `${prefix}-evaluation-results`;
  extra.id = `${prefix}-evaluation-further`;
  section.setAttribute("role", "tabpanel");
  extra.setAttribute("role", "tabpanel");
  for (const [label, target] of [["Results", section], [title, extra]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "evaluation-tab";
    button.id = `${target.id}-tab`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", target.id);
    button.setAttribute("aria-selected", String(target === section));
    button.tabIndex = target === section ? 0 : -1;
    target.setAttribute("aria-labelledby", button.id);
    button.textContent = label;
    button.addEventListener("click", () => {
      section.hidden = target !== section;
      extra.hidden = target !== extra;
      tabs.querySelectorAll("button").forEach(tab => {
        tab.setAttribute("aria-selected", String(tab === button));
        tab.tabIndex = tab === button ? 0 : -1;
      });
    });
    tabs.append(button);
  }
  tabs.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const buttons = [...tabs.querySelectorAll("button")];
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const next = buttons[(buttons.indexOf(document.activeElement) + direction + buttons.length) % buttons.length];
    next.focus();
    next.click();
  });
  disclosure.insertBefore(tabs, section);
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
  for (const id of ["finance-challenge", "finance-multi-asset"]) {
    const panel = document.getElementById(id);
    foldEvaluation(panel?.querySelector('.finance-stage[data-stage="3"]'), panel?.querySelector('.finance-stage[data-stage="2"]'), "Evaluate the frozen policy");
  }
  foldFurtherResults(document.querySelector("#finance-control-room .evaluation-disclosure"), document.querySelector("#finance-control-room .evaluation-disclosure .finance-metric-row"), "Detailed comparison");
  foldFurtherResults(document.querySelector("#finance-challenge .evaluation-disclosure"), document.getElementById("ch-validation-results"), "Experiments and final period");
  foldFurtherResults(document.querySelector("#finance-multi-asset .evaluation-disclosure"), document.getElementById("ma-validation"), "Regimes and final period");
  const financeToggle = document.querySelector('.site-side-toggle[data-site-link="finance"]');
  const financeSubnav = document.getElementById("finance-scenarios");
  financeToggle.addEventListener("click", () => {
    const expanded = financeToggle.getAttribute("aria-expanded") !== "true";
    financeToggle.setAttribute("aria-expanded", String(expanded));
    financeSubnav.hidden = !expanded;
  });
}

if (document.getElementById("coding-setup")) {
  document.querySelector('.site-side-link[data-site-link="coding"]').classList.add("active");
}
