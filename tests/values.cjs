// node tests/values.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),V=D.tree
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function ready(){
 const g=D.fresh(77)
 Object.assign(g,{cash:20000,week:145,stage:2,skills:[72,72,72,72,85],cards:120,people:33,data:120,
  nextTalk:199,nextEvent:199,nextBill:199,request:199})
 D.discover(g,true)
 return g
}
function take(g,...ids){
 for(const id of ids){
  const before=V.points(g)
  assert.ok(D.adopt(g,id),id+' '+V.plan(g,id).reason)
  assert.equal(V.points(g),before-V.nodes[id].cost)
  assert.equal(D.adopt(g,id),false)
 }
}
assert.equal(V.nodes.length,65)
assert.equal(V.nodes.filter(n=>n.charter).length,18)
for(const node of V.nodes){
 const g=ready(),path=[]
 for(let n=node;n;n=V.nodes[n.parent])path.unshift(n.id)
 if(node.parent>=0)assert.equal(D.adopt(g,node.id),false)
 take(g,...path)
 assert.deepEqual(V.active(g),path)
 const copy=reload(g)
 assert.deepEqual(V.active(copy),path)
 assert.equal(V.points(copy),V.points(g))
 assert.ok(D.tick(copy))
 assert.ok([copy.cash,copy.control,copy.support,copy.unemployment,copy.reg,...copy.skills,...copy.markets.map(m=>m.share)].every(Number.isFinite))
}
{
 const g=D.fresh(5)
 assert.equal(V.points(g),0)
 assert.equal(D.adopt(g,0),false)
 for(let i=0;i<4;i++)assert.ok(D.tick(g))
 assert.equal(V.points(g),1)
 assert.equal(g.queue.some(q=>q.kind==='charter'),false)
 take(g,0)
 assert.equal(V.mod(g,'odds'),6)
 assert.equal(D.adopt(g,9),false)
 g.week=40
 take(g,9,11)
 assert.equal(D.adopt(g,50),false)
 g.stage=1
 take(g,50)
 assert.equal(V.mod(g,'gain'),12)
 assert.equal(V.law(g),50)
}
{
 const g=ready()
 take(g,4,26,28,49,46,0,9,11,7,37,39)
 assert.equal(V.mod(g,'faith'),200)
 assert.equal(D.adopt(g,50),false)
 g.week+=13
 const cash=g.cash,align=g.skills[4]
 take(g,50)
 assert.equal(V.mod(g,'faith'),0)
 assert.ok(V.active(g).includes(28))
 assert.equal(V.law(g),50)
 assert.equal(g.cash,cash-8)
 assert.equal(g.skills[4],align-5)
 assert.equal(D.adopt(g,10),false)
 g.week+=13
 take(g,10)
 assert.equal(V.law(g),undefined)
 assert.deepEqual(V.active(g),[4,26,28,0,7,37,39,10])
 assert.equal(V.mod(g,'gain'),0)
}
{
 const g=ready()
 g.stage=1;g.week=5;g.queue=[{kind:'charter'},{kind:'event',id:3}]
 const pending=reload(g)
 assert.deepEqual(pending.queue,[{kind:'event',id:3}])
 assert.equal(V.points(pending),3)
 for(const [i,id] of [0,2,1].entries()){
  g.principle=i
  const copy=reload(g)
  assert.deepEqual(V.active(copy),[id])
  assert.deepEqual(reload(copy),copy)
 }
}
{
 const g=ready(),base=D.speed(g,0),dev=D.speed(g,5)
 take(g,0,9)
 assert.ok(D.speed(g,0)>base&&D.speed(g,5)<dev)
 take(g,3,21,23,7,37,39)
 const data=g.data
 assert.ok(D.tick(g))
 assert.equal(g.data,data+1)
 assert.ok(D.intent(g)===0)
}
console.log('47 values, 18 charters, progression, effects, revisions and migration passed')
