// node tests/project-leads.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
// This fixture needs a settled cap table without moving markets or the clock.
function invest(g,i){
 const o=D.offers(g)[i]
 if(!o)return false
 g.queue.unshift({kind:'founding'})
 return D.choose(g,i)
}
function company(){
 const g=D.fresh(91)
 Object.assign(g,{skills:[33,33,33,33,85],stage:1,week:18,people:25,cash:3000,cards:100,
  nextTalk:999,nextEvent:999,nextBill:999,request:999})
 D.discover(g,true)
 return g
}
{
 const g=company(),k=g.pool[0]
 g.partners[k][3]=['科研天才','商业奇才','完美主义者']
 assert.ok(D.assign(g,0,k))
 assert.ok(D.start(g,0,3,6)&&D.start(g,5,2,3))
 const before=structuredClone(g)
 assert.ok(!D.assign(g,5,k))
 assert.deepEqual(g,before)
 assert.ok(D.move(g,5,k))
 assert.equal(g.labs[0].lead,-1)
 assert.equal(g.lines[0].lead,k)
 assert.ok(g.labs[0].run&&g.lines[0].run)
 assert.equal(g.morale[k].value,75)
 assert.equal(D.economic(g).wage,D.economic(before).wage)
 const {lines}=D.operations(g)
 assert.equal(lines[5].salary,lines[5].human*.46+g.partners[k][2])
 assert.equal(lines[0].salary,lines[0].human*.46)
 assert.ok(D.assign(g,5,-1))
 assert.equal(D.oversight(g),1)
 assert.equal(g.morale[k].value,67)
}
for(const running of [false,true]){
 const g=company(),k=g.pool[0]
 assert.ok(D.assign(g,0,k))
 if(running)assert.ok(D.start(g,0,3,6))
 assert.ok(D.start(g,5,2,3))
 g.lines[0].p=.55
 g.lines[0].lead=k // a saved company from the two-post version
 const restored=D.restore(structuredClone(g))
 assert.equal(D.post(restored,k),running?0:5)
 assert.equal(D.all(restored).filter(t=>t.lead===k).length,1)
 assert.equal(restored.lines[0].p,.55)
 assert.ok(restored.lines[0].run)
 assert.equal(restored.morale[k].value,75)
 assert.equal(restored.cash,g.cash)
 assert.deepEqual(D.restore(structuredClone(restored)),restored)
}
{
 const g=company()
 assert.ok(invest(g,0))
 const k=g.capital.stakes[0].k
 assert.ok(D.assign(g,1,k)&&!D.assign(g,5,k))
 g.week+=13
 g.cash=10000
 assert.ok(D.buyback(g,k))
 assert.equal(D.post(g,k),-1)
}
{
 const g=company()
 assert.ok(D.permit(g,1))
 assert.ok(D.assign(g,0,-2)&&!D.assign(g,1,-2))
 g.skills[2]=45
 assert.ok(D.assign(g,1,-2)&&!D.assign(g,2,-2))
 g.stage=2;g.skills.fill(60)
 assert.ok(D.assign(g,2,-2)&&!D.assign(g,3,-2))
 assert.ok(D.restore(g).labs.slice(0,3).every(t=>t.lead===-2))
 g.stage=3;g.skills.fill(90)
 assert.ok(D.assign(g,3,-2))
}
assert.deepEqual(D.products[0][5].map(step=>step[0]),['聊天机器人','个人助理'])
assert.equal(D.products[4][5][2][0],'航天材料')
console.log('Exclusive posts, transfers, migration and departures passed')
