// References are pages of the annotated B handout, independent of slide order.
(() => {
 const structure = [[], 'Opening sequence', 'Begin with A through policies and values, then use B.', 'B introduced the theory before solving the investment problem.', 'C solves both decisions first, uses A for the foundations and returns to B at dynamic programming.'];
 const transition = [[7], 'Regime probabilities', 'Use 0.6 and 0.4 in the second table.', 'B showed p = 1 for each month-six state and action.', 'We keep the conditional-mean model. The 60/40 probabilities describe reaching Good or Bad. Once observed, each action gives one modelled terminal wealth. A stochastic second return would need its own distribution.', 'Discuss'];
 const notes = {
  0:structure,1:structure,2:transition,3:structure,4:transition,5:structure,6:structure,7:structure,8:transition,
  9:[[9,12],'Policy values','Derive €396, €360 and the number of rules.','B used both values directly in the exploration example.','The portfolio example calculates both branches, the 90/10 mixture and the 32² rule pairs.'],
  10:[[10,11,12],'Discounting and infinite horizon','Show the expected rewards by regime and define the infinite-horizon value.','B wrote 0 + 0.9 × 294 without separating the two rewards.','C shows why the first mean is zero, discounts the second reward in each regime and states the assumptions for stationary optimal values.'],
  11:[[12],'Policy enumeration','Explain how the search space grows.','B quoted the policy counts before introducing DP.','The earlier examples derive 32² for the portfolio and the product of admissible choices for the grid.'],
  12:[[17],'Infinite horizon','Replace the stationary-limit argument and remove the date discussion.','B used a grid-specific horizon threshold and a box asking whether t drops out.','C states when V and Q are stationary and keeps the finite portfolio calculation separate.'],
  14:[[12,19],'Admissible moves','Label cells, define ↑, explain Markov transitions and check all four directions at s20.','B gave 55 pairs without the count and left the board unnumbered.','We keep ↑ and → at s20. The other directions leave the board. Allowing them as self-loops changes the model. Five cells have two moves and fifteen have three. (2⁵ × 3¹⁵)⁸ is about 1.98 × 10⁶⁹.', 'Discuss'],
  15:[[20,22],'Values by date','Calculate V₇ and V₆ and explain why one table suffices without a deadline.','B relied on the number of steps needed to reach an exit.','C calculates the near and far cases, then removes the deadline explicitly.'],
  16:[[23,26],'Learning and exploration','Explain the move, current estimates, target, TD error and action probabilities.','B showed the numbers and the sampling procedure.','The story starts in s22. C gives the probability of each action and explains how γ changes the objective.'],
  17:[[26],'Action selection','Formalize ε-greedy selection.','B described the draw verbally.','The preceding exploration panel gives the distribution, tie convention and 90/10 example.'],
  18:[[30],'First updates','Show initialization, arrows and several moves.','The live grid began at zero with no worked path.','The worked grid marks two actions and updates. Live arrows indicate greedy choices when estimates differ. We keep random tie-breaking, so the live path can differ.'],
  19:[[31,32],'Deadlines and learning','Remove the date-revealing case and distinguish Q-learning from DP.','The box showed exact values of 396 and 660.','C contrasts the 80-step cap with a deadline. The sampled path updates to 300 and 198, while DP averages the regimes and chooses 396 over 360.'],
  21:[[35,36,37],'Apple actions and penalty','Use a for the action and λ for the penalty.','The reward mixed w with a and put γ beside the penalty.','C uses a and the previous allocation throughout. λ = 0.5 penalizes losses and γ = 0.90 discounts future rewards.'],
  22:[[38,39],'Apple training','Start in cash twice and show the table filling.','The example started from assumed nonzero estimates.','A worked replay now precedes that example. The existing demo already resets holdings to cash and retains Q.'],
  23:[[39,40],'Frozen evaluation and estimated model','Show three test weeks and use consistent notation.','B mentioned 28 test weeks without a trajectory.','C uses the first three test returns and greedy choices after 500 training passes. The model uses a throughout.'],
  24:[[41],'Comparing the methods','Calculate steps before sweeping and explain the difference.','The two tables opened at zero.','C works through one state and two sampled updates first. The fitted averages and sample-based estimates can differ even on the same data.']
 };
 const modal=document.createElement('dialog');
 modal.id='review';
 modal.setAttribute('aria-labelledby','review-title');
 document.body.append(modal);
 modal.addEventListener('keydown',e=>e.stopPropagation());
 modal.addEventListener('click',e=>{if(e.target===modal && !modal.matches(':hover'))modal.close()});
 for(const slide of document.querySelectorAll('[data-review]')){
  const entry=notes[slide.dataset.review];
  if(!entry)continue;
  const [pages,title,request,before,after,status='Applied']=entry;
  const button=document.createElement('button');
  button.className='review-button';
  button.textContent='Zagst feedback · '+status;
  button.onclick=()=>{
   modal.innerHTML='<button aria-label="Close">×</button><h2 id="review-title"></h2>';
   modal.querySelector('button').onclick=()=>modal.close();
   modal.querySelector('h2').textContent=title;
   for(const [label,body] of [['Feedback',request],['Before · B',before],[status+' · C',after]]){
    const b=document.createElement('b'),p=document.createElement('p');
    b.textContent=label;p.textContent=body;modal.append(b,p);
   }
   for(const page of pages){
    const link=document.createElement('a');
    link.href='index-b.html?originalPage='+page+'#slides';
    link.target='_blank';link.rel='noopener';link.textContent='Deck B · p. '+page;
    modal.append(link);
   }
   modal.showModal();
  };
  slide.append(button);
 }
 const board=document.querySelector('[data-review="14"] .dk-board');
 [...board.children].forEach((cell,i)=>{
  if(cell.matches('.goal,.loss,.wall')){
   cell.style.fontSize='15px';
   cell.textContent='s'+i+' '+(cell.textContent||'■');
   if(cell.matches('.wall'))cell.style.color='white';
  }
 });
})();
