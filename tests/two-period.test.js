// Run with: node tests/two-period.test.js
const assert = require("node:assert/strict");
const {evaluate,optimal}=require("../two-period.js");
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+" != "+b);
const opt=optimal();
assert.equal(opt.action,1);
assert.deepEqual(opt.continuation,[1,0]);
close(opt.candidates[0].profit,360);
close(opt.candidates[1].profit,396);
close(opt.expectedWealth,10396);
const all=[];
for(const a of [0,1])for(const g of [0,1])for(const b of [0,1])all.push(evaluate(a,g,b).profit);
close(Math.max(...all),396);
close(evaluate(0,0,0).profit,0);
close(evaluate(1,0,0).profit,0);
assert.throws(()=>evaluate(2,0,0),TypeError);
console.log("Two-period checks passed (all eight deterministic policies).");
