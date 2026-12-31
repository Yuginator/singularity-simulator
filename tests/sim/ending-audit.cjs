// Same expansion player, opposing stances. Probe both choices before handing over.
const assert=require('node:assert/strict')
const D=require('../../site/genesis'),play=require('./play.cjs')
const count=Number(process.argv[2]||10)
for(let seed=1;seed<=count;seed++)for(let world=0;world<D.worldSpecs.length;world++)for(let side=0;side<2;side++){
 const ideas=[...D.tree.rootChoices,...D.tree.issues.map(q=>q.choices)].map(pair=>pair[side])
 const row={seed,world,side}
 let last
 const [week,end]=play(seed,g=>{
  last=g
  for(const id of ideas)if(!D.tree.has(g,id)&&D.adopt(g,id))row.lastChoice=g.week
  if(g.stage===3)row.singularity??=g.week
  if(D.canHandover(g)){
   row.eligible=D.eligible(g)
   for(const id of row.eligible)assert.ok(D.handover(structuredClone(g),id))
   row.support=g.support
   row.faithful=D.faithful(g)
   row.colonists=D.colonists(g)
  }
 },()=>{},world)
 console.log(JSON.stringify({...row,week,end,picks:D.tree.active(last)}))
}
