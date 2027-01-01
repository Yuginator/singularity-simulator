const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const C=D.capacity
const tick=g=>{
 while(g.queue.length)assert.ok(D.choose(g,0))
 assert.ok(D.tick(g))
}
for(const [policy,[expectedUsers,expectedWork]] of [[45,45],[53,37],[65,25]].entries()){
 const load=C.split(100,10,45,65,{policy,auto:false})
 assert.deepEqual([load.staff,load.served,load.running,load.short],[10,expectedUsers,expectedWork,20])
 for(const rented of [0,10,20,30]){
  const c=C.split(100,10,45,65,{policy},rented)
  assert.equal(c.rented,rented)
  assert.equal(c.fee,rented*.3)
  assert.equal(c.staff+c.running+c.served+c.free,c.total)
  assert.equal(C.split(100,10,45,35,{policy},rented).fee,c.fee)
 }
}
assert.deepEqual([20,40,60,80,100].map(x=>Math.round(C.efficiency(x)*100)),[100,80,60,40,25])
const demo=()=>opening(D,23)
const results=[0,1,2].map(p=>{
 const g=demo(),a=D.allocation(g)
 assert.ok(C.configure(g,p,false,0))
 const f=D.economic(g)
 assert.equal(f.load.short,6)
 tick(g)
 assert.deepEqual(D.allocation(g),a)
 assert.equal(g.books.trend.at(-1),f.net)
 return [f.income,g.markets[0].share,-g.labs[0].p,-g.lines[0].p]
})
for(let i=0;i<4;i++)assert.ok(results[0][i]<results[1][i]&&results[1][i]<results[2][i])
{
 const g=demo()
 assert.equal(C.online(g).policy,1)
 assert.ok(!C.configure(g,3)&&!C.lease(g,-1)&&!C.lease(g,NaN))
 assert.ok(C.lease(g,6))
 const {f,lines,overhead}=D.operations(g)
 assert.equal(f.load.rented,6)
 assert.equal(f.load.pace,1)
 assert.equal(f.load.service,1)
 assert.equal(D.round(f.load.fee),1.8)
 assert.equal(Math.round((D.sum(lines.map(l=>l.cost))+overhead)*100),Math.round(f.expense*100))
 assert.equal(Math.round(D.sum(lines.map(l=>l.income))*100),Math.round(f.income*100))
 const saved=D.restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(saved.compute,g.compute)
 g.cards+=6
 assert.equal(C.snapshot(g).rented,6)
 assert.ok(C.lease(g,-6))
 assert.ok(Math.abs(f.power-D.economic(g).power-(1.8-.6*(1-f.saving)))<=.11)
 g.lines[0].price=3
 assert.ok(C.snapshot(g).users<f.load.users)
 g.skills[3]=100
 assert.ok(C.snapshot(g).users<f.load.users/2)
}
{
 const g=demo()
 g.cards=10
 g.rights[D.POWER.SELF]=true
 g.cards+=4
 C.configure(g,2,false,0)
 const before=D.allocation(g)
 assert.equal(D.eta(g,0),Infinity)
 assert.equal(D.economic(g).dev,0)
 tick(g)
 assert.equal(g.rec,0)
 assert.equal(g.labs[0].p,0)
 assert.deepEqual(D.allocation(g),before)
 assert.ok(C.lease(g,C.cloud.view(g).available))
 tick(g)
 assert.ok(g.labs[0].p>0&&g.rec>0)
}
{
 const g=D.fresh(1)
 assert.deepEqual([1,5,10,25,50].map(n=>C.order(g,0,n).due-g.week),[1,3,5,7,10])
 g.cash=2000
 for(let i=0;i<10;i++)assert.ok(D.purchase(g,0,1))
 assert.ok(D.purchase(g,2,16))
 assert.deepEqual(g.orders.map(o=>[o.kind,o.count,o.due]),[[0,10,6],[2,16,11]])
 const saved=D.restore(JSON.parse(JSON.stringify(g)))
 for(let j=1;j<=10;j++){
  tick(saved)
  assert.equal(saved.cards,j>=10?78:14)
  assert.equal(saved.people,j>=5?18:8)
 }
 assert.ok(!saved.orders)
}
{
 const g=demo(),free=D.allocation(g).people
 assert.ok(C.order(g,0,50).due-g.week<10)
 assert.ok(!C.dismiss(g,free+1))
 assert.ok(C.dismiss(g,free))
 assert.equal(D.allocation(g).people,0)
 assert.ok(!C.dismiss(g,1))
 g.rights[D.POWER.STAFF]=true
 assert.ok(D.assign(g,6,-2))
 const before=C.snapshot(g)
 assert.equal(before.leaders,2)
 assert.ok(D.start(g,1,2,4))
 const c=C.snapshot(g)
 assert.equal(c.staff,c.workers+2)
 assert.equal(c.workers,2*D.aiCost(g))
 assert.equal(c.work+c.staff,g.cards-D.allocation(g).cards)
}
console.log('Dispatch, load, rates, payroll, deliveries, cloud billing and reservations passed')
