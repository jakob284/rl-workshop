# Reinforcement Learning Workshop

Static workshop website for GitHub Pages. The three main areas are **Basics**, **Applied to finance**, and an initial **Coding** resource page. The grid-world simulation uses `app.js`; the finance page uses real Python in the browser through Pyodide 0.29.1 from jsDelivr. No Python server runs on GitHub Pages.

## Pages

- `index.html`: opens in slide view on a welcome slide (→ start, ↑/↓ or PageDown/PageUp/Space slides, M menu sidebar with the interactive grid-world pages, F full screen); the menu switches to the website view. The Introduction is an 11-slide deck (`deck.css`, `deck.js`): concepts on the left, the same example panel on the right for the grid world or the Apple case (switch above the slide); exact grid values (γ 0.92, no slip) and a Q-table trained with `asset_agent.py` defaults are hard-coded in `deck.js`. Then the interactive grid world, with training and diagnostics below the four live Q-learning boards and a separate frozen-policy evaluation page.
- `finance.html`: Apple, Microsoft, and SPY/TLT/cash scenarios. Each uses Introduction, Environment, Q-learning, and Evaluation. Finance Q-learning shows one state-action panel with the current policy and all action values, followed by a playback readout, progressive guided updates, and expandable training diagnostics.
- `finance-boards.js`: renders the finance state-action panel from live Python snapshots and provides one-week and ten-week playback controls.
- `coding.html`: two views in the Basics layout. **Libraries**: where each library sits in an RL project, then NumPy, pandas, Matplotlib (workshop stack) and Gymnasium, PyTorch, Stable-Baselines3 (deep RL stack), each with key functions and a copyable example. **Notebooks** (`coding.html#notebooks`): how to run in Colab, the guided and completed Apple notebooks, further examples and data. `coding.js` drives views, library selectors and copy buttons.

## Teaching flow and interface

The main navigation leads to Basics, Applied to finance, or Coding. Basics and each finance scenario use the same underlined page labels: Introduction, Environment, Q-learning, Evaluation. The boxed Apple, Microsoft, and Multi-asset selector changes the scenario, not the lesson stage.

| Stage | Basics | Applied to finance |
| --- | --- | --- |
| Introduction | Academic framing of the MDP | Allocation problem and chronological periods |
| Environment | Grid world and its rules | Portfolio state, actions, and reward |
| Q-learning | Four synchronized boards; guided step and playback; expandable training diagnostics below | One panel with 12 Apple or Microsoft states (24 multi-asset states), each displaying signals, previous allocation, current preferred action and all Q-values; guided step, fast step, ten weekly steps, Start and Pause; expandable diagnostics below |
| Evaluation | Frozen policy on fresh grid episodes | Frozen policy on later historical periods |

Keep detailed data, implementation, and notebooks in Coding. Training parameters and reward curves sit in an expandable section below the Q-learning panel. Guided step in both areas reveals one calculation at a time; the step bar at the top names every step and keeps each completed result in place. Finance holds the main board's Q-values steady during the walkthrough, then shows the update and repeats the selected state's final Q-values as a small result. The state panel contains every current Q-value, so the redundant Apple Q-table and Microsoft policy table were removed. The Bellman planning versus sampled-learning comparison is in Basics. Fast step advances one historical training week; 10 steps advances ten weeks, including the boundary between replay passes. One finance replay pass uses the same historical training weeks; it is not a new independent episode. Evaluation uses the current policy without Q updates, and finance validation and final holdout remain distinct from training. Methodological qualifications stay next to the claims they qualify.

The former top-level Training page was folded into Q-learning in both areas; no Python learning or evaluation functionality was removed. The finance introductions use the same numbered academic sections as Basics. The Apple and Microsoft 12-state panels remain immediately visible; the 24-state multi-asset extension uses the same components.

Serve the files locally with `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/`. The finance learning controls require internet access to load Pyodide. On restricted corporate networks, allow `cdn.jsdelivr.net/pyodide/v0.29.1/full/` or arrange a reviewed local runtime mirror before the workshop.

## Reproduction

The HTML embeds the exact content of `asset_agent.py`. If the Python engine changes, update the embedded copy and rerun the parity check before publishing. The notebooks import `asset_agent.py` and use the CSVs in `data/`; run them from the repository root or `notebooks/` with Python, NumPy, pandas and matplotlib installed. Each notebook also opens in Google Colab from the Coding page (`colab.research.google.com/github/jakob284/rl-workshop/blob/main/notebooks/<file>`); its first code cell clones this repository into `/content/rl-workshop` on Colab only and does nothing elsewhere. Keep that cell when editing notebooks. The website itself does not need those local packages.

The Apple normalized weekly data are from Plotly's bundled 2018–19 stock example. The SPY/TLT closes are derived from [m-khut/etf-analaysis](https://github.com/m-khut/etf-analaysis). The Microsoft CSV is a separate public historical collection; its adjustment quality has not been independently audited. ETF closes have not been independently verified as dividend-adjusted total returns. Cash yield, transaction costs, and portfolio accounting are simplified. Replaying historical weeks does not create new data, and the 2023–24 final period was viewed during development; it is an illustrative check, not untouched evidence of performance.

## Contributors

Kai designed and implemented the finance case study, Python agent, datasets, and notebooks. Jakob's workshop team integrated the scenarios with the site's navigation and teaching flow. A GitHub profile can be linked here when Kai provides the preferred handle.

CSS/JS links in `index.html` carry `?v=…`; bump it after changing those files so browsers don't serve a cached old version.

Q-learning page, Bellman mode (value iteration with the known model): no start marker; policy shows `·` where 3–4 actions tie and both arrows for 2-way ties; cells whose best action changed in the last sweep are outlined (values spread back from the goal); panel 04 lists the model p(s′, r | s, a) for all four actions of the selected state; quick slip buttons (shared with Q-learning); a Bellman-vs-Q-learning comparison under the convergence chart. Q-learning mode is unchanged.

## Two-period portfolio introduction

The portfolio divider and four portfolio slides follow the ten theory slides and precede the dedicated Apple case study. The example uses return G_t, random wealth W_t (realization z), market regimes Good/Bad, and time-indexed V_t^* for backward induction; k indexes value-iteration sweeps in the theory deck. KaTeX renders the same formulas on the slides and two-period website with HTML fallbacks. They appear in the existing slide sequence, menu and progress dots; Stefano’s presentation navigation is preserved. Applied to finance defaults to `finance.html#two-period-0`; existing `#apple-0`, `#microsoft-0`, and `#multi-0` links continue to work. The four stages are Introduction, Environment, Bellman optimization and Evaluation. This known-model teaching exercise is independent of Pyodide and uses two six-month periods, undiscounted euro wealth increments, and a terminal continuation of zero. It does not change the historical weekly training examples. Run `node tests/two-period.test.js` to check the model against all eight deterministic policies.
