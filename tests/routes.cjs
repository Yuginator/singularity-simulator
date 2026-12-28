const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function world(level=0){
 const g=D.fresh(111)
 Object.assign(g,{week:40,cash:50000,people:40,cards:300,skills:[95,95,95,95,95],stage:3,
  nextTalk:999,nextEvent:999,nextBill:999,request:999})
 D.discover(g,true)
 g.lines.forEach(t=>t.lv=level)
 return g
}
function tick(g){
 while(g.queue.length)assert.ok(D.choose(g,0))
 assert.ok(D.tick(g))
}
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
assert.equal(D.stages[3],'奇点')
assert.equal(D.maxLevel,7)
assert.equal(D.products.length,8)
assert.equal(Object.keys(D.combos).length,7)
assert.deepEqual(D.endings.map(([name,ids])=>[name,ids]),[
 ['仁爱',[6,3,2]],['资本',[1,7,0]],['思想',[0,2,5]],['武力',[7,1,4]],['飞升',[4,3,7]]
])
// A dominant position alone cannot win. A single missing product also blocks the route.
for(const [id,[,ids]] of D.endings.entries()){
 const g=world()
 g.markets.forEach(m=>m.share=100)
 for(const k of ids)g.lines[k].lv=7
 g.lines[ids[1]].lv=6
 assert.ok(!D.canHandover(g))
 g.lines[ids[1]].lv=7
 g.markets.forEach(m=>m.share=0)
 assert.deepEqual(D.eligible(g),[id])
 for(const invalid of [{stage:2},{control:0},{cash:-1},{queue:[{kind:'event',id:1}]}]){
  assert.ok(!D.handover({...g,...invalid},id))
 }
 assert.ok(!D.handover(g,(id+1)%5))
 assert.ok(D.handover(g,id))
 assert.equal(reload(g).ending,id)
 assert.ok(!D.handover(g,id))
}
{
 const g=world(7)
 assert.equal(D.eligible(g).length,5)
 assert.ok(!D.handover(g),'do not silently pick one of several endings')
 assert.ok(D.handover(g,0))
}
// Old completed lines retain all benefits. An unfinished project keeps the original allocation.
{
 const g=world(5)
 delete g.productStages
 Object.assign(g.lines[0],{lv:4,h:2,c:3,run:true,p:.56,humans:2})
 g.foes[1].portfolio[0].lv=5
 const copy=reload(g)
 assert.deepEqual(copy.lines[0],g.lines[0])
 assert.ok(copy.lines.slice(1).every(t=>t.lv===7))
 assert.equal(copy.foes[1].portfolio[0].lv,7)
 assert.deepEqual(reload(world(5)).lines.map(t=>t.lv),Array(8).fill(5))
}
// Real weekly completion and auto-renewal, with one locked team through all seven stages.
for(const id of D.catalog(world())){
 const g=world(),i=id+5,t=g.lines[id]
 assert.equal(D.products[id][5].length,7)
 assert.ok(D.assign(g,i,g.pool[0]))
 const lead=t.lead
 assert.ok(D.start(g,i,3,6))
 let notices=0,fees=0,h=3,c=6
 for(let j=0;j<7;j++){
  assert.ok(t.run)
  const limit=D.productBudget(id,j)
  h=Math.max(h,limit.h);c=Math.max(c,limit.c);fees+=limit.fee
  assert.deepEqual([t.lv,t.h,t.c,t.lead],[j,h,c,lead])
  t.p=.999
  tick(g)
  notices+=g.queue.filter(q=>q.kind==='robot').length
 }
 assert.ok(!t.run&&!t.wait&&t.lv===7)
 assert.equal(D.start(g,i,3,6),false)
 assert.equal(g.books.lines[i].opening,fees)
 assert.equal(notices,id===1?1:0)
}
for(const [key,[name,a,x,b,y]] of Object.entries(D.combos)){
 const g=world()
 g.lines[a].lv=x
 g.lines[b].lv=y-1
 assert.ok(!D.linked(g,key))
 const {h,c}=D.requirements(g,b+5)
 assert.ok(D.start(g,b+5,h,c))
 g.lines[b].p=.999
 tick(g)
 assert.ok(D.linked(g,key))
 const restored=reload(g)
 tick(restored)
 assert.equal(restored.log.filter(([,k,v])=>k==='组合'&&v.startsWith(name)).length,1)
}
{
 const g=world()
 g.lines[2].lv=4
 Object.assign(g.markets[1],{share:50,use:60})
 const also=structuredClone(g)
 also.lines[0].lv=4
 tick(g);tick(also)
 assert.ok(Math.abs(also.lines[2].pupils-2*g.lines[2].pupils)<.01)
 g.lines[6].lv=7;g.lines[6].faithful=500
 Object.assign(g.markets[0],{share:50,use:60})
 assert.equal(D.influence(g),1)
 g.lines[5].lv=6
 assert.equal(D.influence(g),2)
 g.lines[1].lv=6
 assert.ok(D.weekly(g,5)>0)
 g.lines[7].lv=4
 assert.equal(D.weekly(g,5),0)
 assert.ok(D.weekly(g,0)>0)
 g.lines[2].lv=6
 const k=g.pool[0],before=D.sharedSkills(g,k)
 g.lines[3].lv=5
 assert.deepEqual(D.sharedSkills(g,k),before.map(n=>Math.min(n+10,100)))
}
{
 const g=world()
 g.lines[4].lv=5;g.lines[7].lv=5
 tick(g)
 assert.equal(g.cards,306)
 g.lines[4].lv=6;g.lines[4].weeks=12
 g.lines[3].lv=5
 assert.equal(D.fieldBonus(g,3),1)
 tick(g)
 assert.equal(D.colonists(g),400)
 assert.equal(D.fieldBonus(g,3),4)
 g.lines[7].lv=g.lines[5].lv=7
 assert.ok(D.decree(g,0))
 assert.equal(D.decreeWait(g),13)
 assert.ok(D.occupy(g,3))
 assert.equal(D.decreeWait(g),0)
}
console.log('Seven-stage lines, all combinations, migration and five independent endings passed')
