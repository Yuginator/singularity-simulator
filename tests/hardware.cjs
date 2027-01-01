const assert=require('node:assert/strict')
const D=require('../site/genesis'),{opening,createCheckpoint}=require('../site/checkpoints')
const {rivalGoal,rivalBill}=require('../site/systems/hardware')
function tick(g){
 while(g.queue.length)assert.ok([0,1,2,3].some(i=>D.choose(g,i)))
 assert.ok(D.tick(g))
}
const full=[2,3,4]
const forecast=g=>D.forecast(g,full,100,10,1)
{
 const g=createCheckpoint(D,1)
 assert.ok(!D.setPlan(g,full,100,10,1))
 assert.ok(!D.forecast(g,[2,3],100,10,1).orders)
}
{
 const g=opening(D,30)
 assert.equal(D.starPlan(g).focus,'H4')
 assert.ok(!D.forecast(g,[2,3],100,10,1).orders)
 const low=structuredClone(g)
 low.cash=100
 assert.ok(!forecast(low).orders)
 assert.notEqual(D.starPlan(low).focus,'H4')
 const rush=structuredClone(g)
 rush.cards=40
 const immediate=forecast(rush)
 assert.ok(immediate.cloud>0)
 assert.equal(immediate.orders[0].kind,6)
 const market=D.capacity.cloud
 market.init(rush).stock=market.view(rush).used
 const urgent=forecast(rush)
 assert.equal(urgent.cloud,0)
 assert.equal(urgent.orders[0].kind,2)
 assert.ok(urgent.orders[0].count>=16)
 const extra=structuredClone(g)
 extra.cards=600
 assert.ok(!forecast(extra).orders)
 const manual=structuredClone(g)
 manual.lines[D.PRODUCT.FAB].manual=true
 assert.notEqual(D.starPlan(manual).focus,'H4')
 tick(g)
 const r=g.foes[2]
 assert.ok(r.business.last.chips>0&&r.hardware.H4)
 assert.ok(!r.portfolio.some(t=>D.isChip(t.id)))
 assert.equal(r.moves[0][1],'hardware')
 assert.equal(g.orders[0].kind,6)
 assert.ok(g.orders[0].count>=5)
 const reloaded=D.restore(JSON.parse(JSON.stringify(g)))
 tick(reloaded)
 assert.deepEqual(reloaded.orders,g.orders)
 // Test the first autonomous shutdown before demand can rebound or rivals trigger a finale.
 for(let j=0;j<70&&!reloaded.plan.pausedFab;j++)tick(reloaded)
 assert.ok(D.unlocked(reloaded,'H4'))
 assert.ok(reloaded.fabPaused&&reloaded.plan.pausedFab)
}
{
 const g=opening(D,29)
 tick(g)
 g.cards=500
 const stopped=D.forecast(g,[4],100,10,1)
 assert.ok(stopped.fabPaused&&stopped.plan.pausedFab)
 stopped.cards=5
 assert.ok(!D.forecast(stopped,[4],100,10,1).fabPaused)
 assert.ok(D.capacity.toggleFab(stopped)&&D.capacity.toggleFab(stopped))
 assert.ok(D.forecast(stopped,[4],100,10,1).fabPaused)
}
{
 const r={...D.fresh(2,true).foes[2],business:{pace:1,cash:1e6,last:{cost:20000,net:20,usage:15000,research:100}},power:85}
 assert.equal(rivalGoal(r,2),'H4')
 r.business.cash=5
 assert.ok(!rivalGoal(r,2))
 r.hardware={H2:1,H3:1,H4:1}
 const {usage,research,fab}=rivalBill(r,1000,100)
 assert.deepEqual([usage,research,fab],[690,80,4.8])
 assert.equal(rivalBill(r,10,100).fab,0)
}
console.log('Hardware planning, financing, delivery, production and rival accounts passed')
