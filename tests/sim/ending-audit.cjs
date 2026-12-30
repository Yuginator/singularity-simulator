// Same expansion player, opposing stances. Probe both choices before handing over.
const assert=require('node:assert/strict')
const D=require('../../site/genesis'),play=require('./play.cjs')
const count=Number(process.argv[2]||10)
for(let seed=1;seed<=count;seed++)for(let world=0;world<6;world++)for(let side=0;side<2;side++){
 const ideas=side?[5,1,3,6,9,11,13,15]:[4,0,2,8,7,10,12,14]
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
 console.log(JSON.stringify({...row,week,end,points:D.tree.points(last),picks:D.tree.active(last)}))
}
