// Hypothetical, price-taking, two-period model. Values are euro profits.
(function(root) {
  "use strict";
  const W0 = 10000;
  const regimes = Object.freeze([
    Object.freeze({name:"Good", p:0.6, first:0.10, secondMean:0.06}),
    Object.freeze({name:"Bad", p:0.4, first:-0.15, secondMean:-0.03})
  ]);
  function evaluate(initial, good, bad) {
    if (![initial,good,bad].every(a => a === 0 || a === 1)) throw new TypeError("Actions must be 0 or 1");
    const branches = regimes.map((m,i) => {
      const firstProfit = W0*initial*m.first;
      const wealth = W0+firstProfit;
      const secondProfit = wealth*[good,bad][i]*m.secondMean;
      return {regime:m.name,p:m.p,firstProfit,wealth,secondProfit,finalWealth:wealth+secondProfit};
    });
    const profit=branches.reduce((sum,b)=>sum+b.p*(b.firstProfit+b.secondProfit),0);
    return {branches,profit,expectedWealth:W0+profit};
  }
  const optimal = () => {
    const continuation=regimes.map(m=>m.secondMean>0?1:0);
    const candidates=[0,1].map(a=>evaluate(a,...continuation));
    const action=candidates[1].profit>candidates[0].profit?1:0;
    return {action,continuation,candidates,...candidates[action]};
  };
  if (typeof module !== "undefined" && module.exports) module.exports={evaluate,optimal};
  if (typeof document === "undefined") return;
  const $=id=>document.getElementById(id);
  const a=id=>Number($(id).value);
  const euros=v=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR",minimumFractionDigits:0,maximumFractionDigits:2}).format(v);
  const opt=optimal();
  $("tp-check-last").addEventListener("click",()=>{
    const good=a("tp-guess-good"),bad=a("tp-guess-bad");
    $("tp-last-feedback").textContent=(good===opt.continuation[0]&&bad===opt.continuation[1])?"Correct: stocks in Good, cash in Bad.":"Compare the two expected rewards in each regime. The optimal decisions are shown below.";
    $("tp-last-solution").hidden=false;
  });
  $("tp-check-initial").addEventListener("click",()=>{
    $("tp-initial-feedback").textContent=a("tp-guess-initial")===opt.action?"Correct: stocks maximize the full-horizon expected profit.":"Cash is not optimal here. Look at the expected continuation values below.";
    $("tp-initial-solution").hidden=false;
  });
  $("tp-evaluate").addEventListener("click",()=>{
    const result=evaluate(a("tp-policy-initial"),a("tp-policy-good"),a("tp-policy-bad"));
    const gap=Math.max(0,opt.profit-result.profit);
    const rows=result.branches.map(b=>"<tr><th scope='row'>"+b.regime+" ("+Math.round(b.p*100)+"%)</th><td>"+euros(b.wealth)+"</td><td>"+euros(b.secondProfit)+"</td><td>"+euros(b.finalWealth)+"</td></tr>").join("");
    $("tp-evaluation").innerHTML="<table class='tp-table'><thead><tr><th scope='col'>Regime</th><th scope='col'>Month 6 wealth</th><th scope='col'>Expected R₂</th><th scope='col'>Expected final wealth given regime</th></tr></thead><tbody>"+rows+"</tbody></table><p><strong>Your expected profit: "+euros(result.profit)+"</strong> · Expected terminal wealth: "+euros(result.expectedWealth)+"</p><p>Bellman optimum: "+euros(opt.expectedWealth)+" · Expected wealth shortfall: "+euros(gap)+". "+(gap<1e-8?"Your policy is optimal under this toy model.":"Try changing your initial allocation or the contingent rebalancing decisions.")+"</p>";
  });
  $("tp-reset").addEventListener("click",()=>{
    ["tp-policy-initial","tp-policy-good","tp-policy-bad"].forEach(id=>$(id).value="0");
    $("tp-evaluation").textContent="";
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
