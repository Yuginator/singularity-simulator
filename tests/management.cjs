const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening}=require('../site/checkpoints')
const scene=()=>opening(D,31)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function deliver(g){
 for(let n=0;n<24&&g.lines[0].run;n++){
  while(g.queue.length)assert.ok([0,1,2,3].some(a=>D.choose(g,a)))
  assert.ok(D.tick(g))
 }
 assert.equal(g.lines[0].lv,2)
}
{
 const g=scene()
 for(const [skill,stage,limit,speed,success,business] of [[30,1,1,10,3,55],[45,1,2,20,6,65],[60,2,3,35,10,75],[90,3,Infinity,50,14,85]]){
  g.stage=stage;g.skills.fill(skill)
  assert.deepEqual(D.leadership(g),{limit,speed,success,business})
 }
 g.candidates[0][1]=[15,95,50,30,20]
 assert.ok(D.role(g,0)[0]<0)
 assert.ok(D.move(g,6,0))
 assert.ok(D.role(g,6)[0]>0)
}
{
 const g=scene(),k=g.lines[0].lead,before=D.workWeeks(g,5)
 assert.ok(D.careers.pledge(g,k))
 assert.ok(!D.careers.pledge(g,k))
 assert.ok(D.workWeeks(g,5)<before)
 const a=reload(g)
 deliver(a)
 assert.ok(a.careers[k].done)
 assert.equal(a.morale[k].promise.status,'kept')
 assert.equal(a.reputation[k].events.filter(x=>x.reason==='实现个人目标').length,1)
 const old=g.morale[k].value
 assert.ok(D.assign(g,5,-2))
 assert.equal(g.morale[k].promise.status,'broken')
 assert.equal(g.morale[k].value,old-30)
 assert.ok(D.assign(g,5,k))
 assert.ok(!D.careers.pledge(g,k))
 const late=scene()
 late.lines[0].p=.99
 assert.ok(!D.careers.pledge(late,k))
 deliver(late)
 assert.ok(!D.careers.record(late,k)?.done)
}
{
 const g=scene(),k=g.lines[0].lead
 delete g.careers[k]
 D.careers.disclose(g,k,'handoff','一起工作',5)
 deliver(g)
 assert.ok(!g.careers[k].done)
 assert.ok(D.assign(g,5,-2))
 assert.ok(g.careers[k].done)
}
{
 const g=opening(D,27)
 for(const [id,policy] of [[18,2],[19,0]]){
  const a=structuredClone(g)
  D.adopt(a,10)
  a.compute={policy:1,auto:true,budget:40}
  D.tree.discover(a,()=>{})
  assert.ok(D.adopt(a,id))
  assert.deepEqual(a.compute,{policy,auto:true,budget:40})
 }
}
console.log('Leadership, mismatches, promises, late swaps, handoffs and dispatch passed')
