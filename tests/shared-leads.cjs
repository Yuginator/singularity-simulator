// node tests/shared-leads.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function company(){
 const g=D.fresh(91)
 Object.assign(g,{skills:[33,33,33,33,85],stage:1,week:18,people:25,cash:3000,cards:100,data:36,
  nextTalk:999,nextEvent:999,nextBill:999,request:999})
 D.discover(g,true)
 return g
}
{
 const g=company(),k=g.pool[0]
 g.partners[k][3]=['科研天才','商业奇才','完美主义者']
 assert.ok(D.assign(g,0,k))
 const product=structuredClone(g)
 assert.ok(D.move(product,5,k))
 const labRole=D.role(g,0),productRole=D.role(product,5)
 assert.ok(D.start(g,0,3,6))
 assert.ok(D.start(g,5,2,3))
 const before=D.economic(g).wage,fast=D.workWeeks(g,0),slow=D.workWeeks(g,5)
 assert.ok(D.assign(g,5,k))
 assert.deepEqual(D.posts(g,k),[0,5])
 assert.deepEqual(D.role(g,0),labRole.map(x=>x/2))
 assert.deepEqual(D.role(g,5),productRole.map(x=>x/2))
 assert.ok(D.workWeeks(g,0)>fast&&D.workWeeks(g,5)<slow)
 assert.equal(D.leadBonus(g,k,'sales'),.25)
 assert.equal(D.leadBonus(g,k,'ad'),2)
 assert.equal(D.oversight(g),0)
 const {lines,f}=D.operations(g)
 assert.equal(f.wage,before)
 for(const i of [0,5])assert.equal(lines[i].salary,lines[i].human*.46+g.partners[k][2]/2)
 const saved=structuredClone(g)
 assert.ok(!D.assign(g,2,k))
 assert.ok(!D.move(g,2,k))
 assert.ok(!D.move(g,2,k,4))
 assert.deepEqual(g,saved)
 const reloaded=D.restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(D.posts(reloaded,k),[0,5])
 assert.deepEqual(D.role(reloaded,0),D.role(g,0))
 assert.ok(D.move(g,2,k,0))
 assert.deepEqual(D.posts(g,k),[2,5])
 assert.equal(g.labs[0].lead,-1)
 assert.ok(g.labs[0].run)
 assert.ok(D.assign(g,2,-1))
 assert.deepEqual(D.role(g,5),productRole)
 assert.equal(g.morale[k].value,75)
 assert.ok(!g.boardOnly.includes(k))
 assert.ok(D.assign(g,5,-1))
 assert.equal(D.oversight(g),1)
 assert.ok(g.boardOnly.includes(k))
 assert.equal(g.morale[k].value,67)
}
{
 const g=company(),k=g.pool[0]
 g.partners[k][3]=['精打细算','AI 安全主义者','开源支持者']
 for(const i of [0,4]){
  assert.ok(D.assign(g,i,k))
  assert.ok(D.start(g,i,3,6))
 }
 assert.equal(D.leadBonus(g,k,'align'),4)
 assert.equal(D.allocation(g).cards,89)
 g.week=20
 const data=g.data
 assert.ok(D.tick(g))
 assert.equal(g.data,data+2)
 assert.ok(D.leave(g,k))
 assert.deepEqual(D.posts(g,k),[])
 assert.equal(D.allocation(g).cards,88)
}
{
 const g=company()
 assert.ok(D.raise(g,D.offers(g)[0].firm))
 const k=g.capital.stakes[0].k
 assert.ok(D.assign(g,1,k)&&D.assign(g,5,k))
 g.week+=13
 g.cash=10000
 assert.ok(D.buyback(g,k))
 assert.deepEqual(D.posts(g,k),[])
}
{
 const g=company(),k=g.pool[0]
 assert.ok(D.assign(g,1,k)&&D.assign(g,5,k))
 assert.ok(D.permit(g,1))
 for(const i of [0,1,2])assert.ok(D.assign(g,i,-2))
 assert.deepEqual(D.posts(g,k),[5])
 assert.equal(D.leadShare(g,k),1)
 assert.equal(D.leadShare(g,-2),1)
}
assert.deepEqual(D.products[0][5].slice(3).map(step=>step[0]),['个人助理','AI 操作系统','智能硬件','外接大脑'])
assert.equal(D.products[4][5][2][0],'芯片设计')
console.log('Shared leadership, pay, handoff, traits, saves and departures passed')
