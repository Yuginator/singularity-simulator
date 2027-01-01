const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
for(const [people,cards,cash,stage,missing] of [
 [1,5,10,0,[2,0,0,0]],
 [3,1,10,0,[0,4,0,0]],
 [3,5,8.7,0,[0,0,1.3,0]],
 [1,2,7,0,[2,3,3,0]],
 [1,5,10,1,[0,4,0,4]],
 [1,9,10,1,[0,0,0,4]],
 [3,5,10,0,[0,0,0,0]]
]){
 const g=D.fresh(17)
 Object.assign(g,{people,cards,cash,stage})
 const before=structuredClone(g)
 const q=D.launchCheck(g,1)
 assert.deepEqual([q.people,q.cards,q.cash,q.extra],missing)
 assert.equal(q.required,5+missing[3])
 assert.deepEqual(g,before)
 assert.equal(!!q.reason,missing.slice(0,3).some(Boolean))
 assert.equal(D.start(g,1,3,5),!q.reason)
 if(q.reason)assert.deepEqual(g,before)
}
// An AI director, staff substitutes and the project itself all share the card pool.
{
 const g=D.fresh(7)
 Object.assign(g,{people:1,cards:5,stage:1})
 g.skills[2]=30;g.skills[3]=60;g.rights[1]=true
 assert.ok(D.assign(g,1,-2))
 assert.equal(D.launchCheck(g,1).extra,2)
 assert.equal(D.launchCheck(g,1).cards,4)
 g.cards+=4
 assert.ok(D.start(g,1,3,5))
 assert.equal(D.allocation(g).cards,0)
}
// A suspended job has already paid the launch fee.
{
 const g=D.fresh(7)
 Object.assign(g,{people:1,cards:1,cash:0})
 Object.assign(g.labs[1],{interrupted:true,wait:true})
 const q=D.launchCheck(g,1)
 assert.deepEqual([q.people,q.cards,q.cash],[2,4,0])
}
console.log('Launch requirements agree with human, mixed and interrupted projects.')
