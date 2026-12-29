// node tests/values.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),V=D.tree
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function ready(){
 const g=D.fresh(77)
 Object.assign(g,{cash:20000,week:145,stage:2,skills:[72,72,72,72,85],cards:120,people:33,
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
assert.equal(V.groups.length,3)
for(const group of [0,1,2]){
 assert.equal(V.nodes.filter(n=>n.group===group&&n.parent<0).length,2)
}
for(const n of V.nodes){
 const g=ready(),path=[]
 for(let k=n;k;k=V.nodes[k.parent])path.unshift(k.id)
 if(n.parent>=0)assert.equal(D.adopt(g,n.id),false)
 take(g,...path)
 const copy=reload(g)
 assert.deepEqual(V.active(copy),path)
 assert.equal(V.points(copy),V.points(g))
 assert.ok(D.tick(copy))
 assert.ok([copy.cash,copy.control,copy.support,copy.reg,copy.unemployment,...copy.skills].every(Number.isFinite))
}
{
 const g=D.fresh(5)
 assert.ok(!D.adopt(g,0))
 for(let i=0;i<4;i++)assert.ok(D.tick(g))
 assert.equal(V.points(g),1)
 assert.ok(V.available(g))
 assert.ok(!D.adopt(g,0))
 g.skills[0]=g.skills[1]=30
 take(g,0)
 g.week=40
 assert.ok(!D.adopt(g,6))
 g.stage=1
 take(g,6)
 const base=ready(),safe=structuredClone(base)
 take(safe,0,6)
 assert.ok(D.speed(safe,0)<D.speed(base,0))
 assert.ok(D.lobbyPower(safe)>D.lobbyPower(base))
 D.tick(base);D.tick(safe)
 assert.ok(safe.support>base.support)
}
{
 const g=ready()
 take(g,0,6,2,10,4,12,13)
 assert.equal(V.available(g),false)
 const cash=g.cash
 take(g,7)
 assert.deepEqual(V.active(g),[0,2,10,4,12,13,7])
 assert.equal(g.cash,cash-8)
 assert.ok(!D.adopt(g,3))
 g.week+=13
 take(g,3)
 assert.deepEqual(V.active(g),[0,4,12,13,7,3])
 assert.ok(!V.mod(g,'inherit'))
}
{
 // A safety stop pauses only frontier work. Paid jobs resume for free.
 const g=ready()
 g.rights[0]=true
 assert.ok(D.start(g,0,6,12))
 g.labs[0].p=.45
 const paid=g.books.lines[0].opening
 g.skills[4]=72
 take(g,0,7)
 assert.ok(D.halted(g))
 assert.equal(D.allocation(g).cards,g.cards)
 assert.ok(g.labs[0].interrupted)
 assert.equal(D.researchBill(g,0),0)
 assert.ok(!D.start(g,1,6,12))
 assert.ok(D.start(g,4,3,4))
 assert.ok(D.start(g,5,2,3))
 g.labs[4].p=.99
 const r=g.foes[0],gen=r.gen
 r.next=g.week
 assert.ok(D.tick(g))
 assert.equal(r.gen,gen)
 assert.equal(g.labs[0].p,.45)
 assert.ok(g.lines[0].p>0)
 assert.equal(g.rec,0)
 assert.ok(!D.halted(g))
 assert.ok(D.tick(g))
 assert.equal(r.gen,gen+1)
 assert.ok(g.labs[0].p>.45)
 assert.equal(g.books.lines[0].opening,paid)
}
{
 const open=ready(),closed=ready()
 for(const g of [open,closed]){
  g.lines[0].lv=3
  for(const r of g.foes)r.next=g.week
 }
 take(open,2,10);take(closed,3,11)
 assert.ok(D.economic(open).growth[0]>D.economic(closed).growth[0])
 assert.ok(V.mod(closed,'guard')>0)
 assert.ok(D.tick(open)&&D.tick(closed))
 for(const i of [1,5])assert.ok(open.foes[i].power>closed.foes[i].power)
 assert.equal(D.echoes(open),6)
 assert.equal(D.echoes(closed),0)
 const copy=reload(open)
 copy.foes.forEach(r=>delete r.inherited)
 assert.ok(D.economic(open).growth[0]>D.economic(copy).growth[0])
}
{
 const sci=ready(),sales=ready()
 take(sci,1,9,4,12,13)
 take(sales,1,8,5,14,15)
 assert.ok(D.speed(sci,0)>D.speed(sales,0))
 assert.ok(D.speed(sci,5)<D.speed(sales,5))
 assert.ok(D.improvement(sci)>D.improvement(sales))
 assert.ok(D.setPlan(sci,[],100,10,3))
 assert.equal(D.setPlan(sales,[],100,10,3),false)
 const change=reload(sci)
 take(change,8)
 assert.equal(change.plan.focus,0)
 for(const g of [sci,sales]){
  g.rights[0]=true;g.rec=D.cycle(g)-1
  assert.ok(D.tick(g))
 }
 assert.ok(sci.skills[4]<sales.skills[4]&&sci.control<sales.control)
 assert.ok(sales.unemployment>sci.unemployment)
}
// Any combination can finish the same main objective.
for(const a of [[0,6],[0,7],[1,8],[1,9]])for(const b of [[2,10],[3,11]])for(const c of [[4,12,13],[5,14,15]]){
 const g=ready()
 take(g,...a,...b,...c)
 for(const id of [0,2,5])g.lines[id].lv=7
 assert.ok(!D.handover(g))
 g.stage=3;g.skills=[90,90,90,90,78]
 assert.ok(D.handover(g))
 assert.equal(g.end,'won')
}
{
 const g=ready()
 g.ethos={active:[4,26,28,49,46],spent:9}
 g.amend=200;g.queue=[{kind:'charter'},{kind:'event',id:2}]
 const copy=reload(g)
 assert.deepEqual(V.active(copy),[])
 assert.equal(V.points(copy),40)
 assert.equal(copy.queue.length,1)
 assert.deepEqual(reload(copy),copy)
}
console.log('Three independent choices, 16 combinations, safety stops, forks and world handover passed')
