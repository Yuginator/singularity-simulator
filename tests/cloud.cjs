const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),C=D.capacity
function tick(g){
 while(g.queue.length)assert.ok(D.choose(g,0))
 assert.ok(D.tick(g))
}
{
 const g=D.fresh(42)
 const {owned,rented,free}=C.snapshot(g)
 assert.deepEqual([owned,rented,free,D.economic(g).power],[0,14,14,4.2])
 for(const n of [-15,0,1.2,NaN,Infinity])assert.equal(C.lease(g,n),false)
 assert.equal(g.cards,14)
 assert.ok(C.lease(g,-14))
 assert.equal(D.economic(g).power,0)
 assert.ok(!D.start(g,1,3,5))
 assert.ok(C.lease(g,5)&&D.start(g,1,3,5))
 tick(g)
 const progress=g.labs[1].p
 assert.ok(progress>0&&C.lease(g,-5))
 assert.ok(g.labs[1].interrupted)
 assert.equal(g.labs[1].p,progress)
 assert.equal(D.allocation(g).people,g.people)
 const saved=D.restore(JSON.parse(JSON.stringify(g)))
 assert.ok(C.lease(saved,5))
 tick(saved)
 assert.ok(saved.labs[1].run&&saved.labs[1].p>=progress)
 assert.ok(D.toggleRenewal(saved,1))
 for(let i=0;i<20&&saved.labs[1].run;i++)tick(saved)
 assert.ok(!saved.labs[1].run)
 assert.equal(C.snapshot(saved).rented,5)
 assert.equal(D.economic(saved).power,1.5)
}
{
 const g=D.fresh(11)
 g.cash=2000
 const before=structuredClone(g)
 for(const n of [1,5,15])assert.ok(!D.purchase(g,2,n))
 assert.deepEqual(g,before)
 assert.ok(D.purchase(g,2,16))
 assert.equal(g.cash,before.cash-256)
 assert.equal(g.orders[0].due,11)
 for(let n=0;n<10;n++)tick(g)
 assert.deepEqual([g.cards,g.cloud,D.economic(g).power],[78,14,10.6])
 assert.ok(C.lease(g,-14))
 assert.ok(!C.lease(g,-1))
 assert.equal(D.economic(g).power,6.4)
}
{
 const g=D.fresh(42)
 assert.ok(!D.staffing(g,true))
 assert.ok(D.start(g,1,3,5)&&C.lease(g,-9))
 g.stage=1
 const before=structuredClone(g)
 assert.ok(!D.staffing(g,true))
 assert.deepEqual(g,before)
 assert.ok(C.lease(g,6))
 const wage=D.economic(g).wage
 assert.ok(D.staffing(g,true))
 assert.deepEqual([D.allocation(g).bots,D.allocation(g).people,D.economic(g).wage],[3,8,wage])
 assert.ok(D.staffing(g,false))
 assert.equal(D.allocation(g).bots,0)
 assert.ok(!C.dismiss(g,6))
 assert.ok(C.dismiss(g,5))
 assert.equal(g.people,3)
 assert.ok(D.economic(g).wage<wage)
}
{
 const g=D.fresh(42)
 g.rights[D.POWER.SELF]=true
 assert.ok(C.lease(g,-14))
 assert.equal(D.selfCards(g),0)
 assert.ok(C.lease(g,3)&&D.start(g,1,2,3))
 assert.ok(C.lease(g,1))
 assert.equal(D.selfCards(g),0)
 assert.ok(C.lease(g,3))
 assert.equal(D.selfCards(g),4)
 assert.ok(g.labs[1].run)
}
console.log('Persistent cloud, construction, suspension, staffing and dismissal passed')
