const assert=require('node:assert/strict')
const D=require('../site/genesis.js')

// Check each adjacent pair, even where the weekly settlement date is identical.
for(const skill of [18,36,50,65,78,90]){
 const g=D.fresh(21)
 g.skills[0]=skill
 for(const i of [0,5]){
  const t=D.project(g,i),l=D.requirements(g,i)
  for(t.h=l.h;t.h<=l.maxH;t.h++){
   for(t.c=l.c;t.c<=l.maxC;t.c++){
    const time=D.workWeeks(g,i)
    assert.ok(time>0)
    if(t.h<l.maxH){
     t.h++
     assert.ok(D.workWeeks(g,i)<time)
     t.h--
    }
    if(t.c<l.maxC){
     t.c++
     assert.ok(D.workWeeks(g,i)<time)
     t.c--
    }
   }
  }
 }
}
function run(cards){
 const g=D.fresh(21)
 g.nextBill=g.nextEvent=g.nextTalk=g.request=9999
 assert.ok(D.start(g,0,4,cards))
 assert.ok(D.toggleRenewal(g,0))
 const time=D.workWeeks(g,0)
 const whole=D.eta(g,0)-1
 for(let i=0;i<whole;i++){
  assert.equal(D.researchBill(g,0),D.weekly(g,0))
  assert.ok(D.tick(g))
 }
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 assert.equal(D.workWeeks(copy,0),D.workWeeks(g,0))
 assert.ok(Math.abs(D.workWeeks(g,0)-(time-whole))<1e-8)
 const last=D.researchBill(g,0)
 assert.equal(D.operations(g).lines[0].dev,D.economic(g).dev)
 assert.equal(D.economic(g).dev,D.round(last))
 assert.ok(last>0&&last<D.weekly(g,0))
 assert.ok(D.tick(g))
 assert.equal(g.labs[0].run,false)
 assert.equal(D.researchBill(g,0),0)
 return time
}
assert.ok(run(7)<run(6))
console.log('Resource steps, weekly settlement and partial final fees passed')
