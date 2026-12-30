const D=require('../site/genesis.js')
const assert=require("node:assert/strict")
for(const p of Object.values(D.owner).filter(p=>!D.isWorld(p.id))){
 const g=D.fresh(42)
 Object.assign(g,{skills:[93,91,93,91,92],stage:3,cash:800000,cards:52,people:12})
 D.discover(g,true)
 D.setPlan(g,[3],0,0,0)
 assert.ok(D.prioritize(g,p.key))
 for(;g.week<400&&!g.end&&g.plan.priority;){
  while(g.queue.length)if(![0,1,2,3].some(i=>D.choose(g,i)))throw Error('stuck')
  if(g.end||!D.tick(g))break
 }
 assert.ok(!g.plan.priority&&g.lines[p.id].lv>p.k,p.key+" not completed")
}
