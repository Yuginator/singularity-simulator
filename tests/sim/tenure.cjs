// Controlled comparison: an equivalent replacement every eight active weeks.
// Keep the same individual to isolate team familiarity from skills and morale.
const D=require('../../site/genesis.js'),assert=require('node:assert/strict')
const count=Number(process.argv[2]||60)
for(let seed=1;seed<=count;seed++){
 const start=D.fresh(seed)
 const k=start.pool.find(k=>start.candidates[k][5]===0)
 assert.ok(D.assign(start,0,k)&&D.start(start,0,3,5))
 start.cash=5000
 const rates=[0,8].map(interval=>{
  const g=structuredClone(start),t=g.labs[0]
  let weeks=0,work=0
  // Compare the same lab, staffing and ability over 26 weeks of work.
  // Freeze the task to exclude random success and changes in tier.
  for(;weeks<26;weeks++){
   t.tenure=Math.min(20,interval?weeks%interval:weeks)
   work+=D.speed(g,0,1)
  }
  return work
 })
 assert.ok(rates[0]>rates[1])
 console.log(JSON.stringify({seed,continuous:rates[0],handover:rates[1],loss:100*(1-rates[1]/rates[0])}))
}
