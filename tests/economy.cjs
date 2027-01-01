// node tests/economy.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
{
 const g=D.fresh(7)
 g.cash=1000
 for(const [i,count] of [[0,0],[1,-1],[2,1.25],[2,101],[3,2],[4,2]])assert.equal(D.purchase(g,i,count),false)
 assert.ok(D.purchase(g,0,10)&&!D.purchase(g,1,5)&&D.purchase(g,2,25))
 assert.deepEqual([g.cash,g.people,g.cards],[530,8,14])
 assert.deepEqual(g.orders.map(o=>[o.count,o.due]),[[10,6],[25,13]])
 const before=structuredClone(g)
 assert.ok(!D.purchase(g,0,100))
 assert.deepEqual(g,before)
 g.markets[3].share=55
 assert.ok(D.purchase(g,2,20))
 assert.equal(g.cash,338)
}
{
 let previous=[0,0,0,0]
 for(const skill of [20,36,50,65,78,90]){
  const g=D.fresh(8)
  g.skills[0]=skill
  const {h,c,fee,weekly}=D.requirements(g,0)
  const current=[h,c,fee,weekly]
  assert.ok(current.every((n,i)=>n>previous[i]))
  previous=current
  Object.assign(g,{cash:5e6,people:50,cards:100})
  assert.ok(!('data' in D.requirements(g,0)))
  assert.ok(!D.start(g,0,h-1,c)&&!D.start(g,0,h,c-1))
  assert.ok(D.start(g,0,h,c)&&!D.start(g,0,h,c))
  assert.equal(g.cash,5e6-fee)
  assert.equal(D.economic(g).dev,weekly)
  const line=D.operations(g).lines[0]
  assert.equal(line.cost,Math.round((line.dev+line.wage+line.power)*100)/100)
  const eta=D.eta(g,0)
  assert.ok(eta>=14)
  g.skills[0]=98
  const saved=D.restore(structuredClone(g))
  assert.equal(D.eta(saved,0),D.eta(g,0))
  assert.ok(D.eta(saved,0)<=eta)
  assert.equal(D.weekly(saved,0),weekly)
  assert.equal(D.cost(saved,0),fee)
  delete saved.labs[0].tier
  assert.equal(D.weekly(D.restore(saved),0),1.3)
 }
 console.log('Bulk purchase, scaled budgets, payroll and grandfathered experiments passed')
}
// Same product, same opponents and fixed rival prices. Only model ability changes.
function compete(skill,share=0){
 const g=D.fresh(112)
 Object.assign(g,{skills:[skill,skill,skill,skill,88],cards:100,cash:5000,week:5,nextBill:500,nextEvent:500,request:500})
 for(const r of g.foes){r.power=58;r.skills.fill(58);r.next=500;for(const t of r.portfolio)t.reprice=500}
 g.lines[0].lv=2
 Object.assign(g.markets[0],{use:35,share})
 const start=D.economic(g).outputs[0]
 for(let i=0;i<40;i++){
  while(g.queue.length)assert.ok(D.choose(g,0))
  assert.ok(D.tick(g))
 }
 return {initialInterest:start.board[0].choice,...g.markets[0],sales:D.economic(g).outputs[0].sales}
}
const weak=compete(22),strong=compete(73),old=compete(22,80)
assert.ok(weak.initialInterest<strong.initialInterest&&weak.share<10)
assert.ok(old.share<40&&old.share>weak.share)
assert.ok(strong.share>weak.share*5&&strong.share<50&&strong.sales>weak.sales*5)
assert.ok(weak.use<strong.use)
console.log('40 weeks, same prices. Weak vs strong share:',weak.share,strong.share,'legacy 80% falls to',old.share)
{
 const g=D.fresh(11)
 g.foes.forEach(f=>{f.power=95;f.skills.fill(95)})
 g.lines[0].lv=g.lines[6].lv=2
 const o=D.economic(g).outputs[0]
 g.markets[0].share=88
 g.queue=[{kind:'ask',id:5}]
 assert.ok(D.choose(g,0))
 assert.equal(g.markets[0].share,91)
 assert.equal(o.discount,42)
 assert.equal('limit' in o,false)
 assert.equal(D.round(D.sum(g.markets[0].others)),9)
}
// Late-stage autonomous purchasing must cover AI workers and preserve reserved cards.
{
 const g=D.fresh(35)
 g.stage=2;g.skills=[80,81,81,81,89]
 g.cards=g.cloud=10;g.people=0;g.lines[1].lv=3
 g.cash=22500
 const tasks=[2,4]
 const forecast=D.forecast(g,tasks,100,20,0)
 assert.equal(g.cards,10)
 assert.ok(forecast.cards>10)
 assert.equal(forecast.cards-10,forecast.supply.managed)
 assert.equal(forecast.orders[0].kind,2)
 assert.ok(forecast.orders[0].count>=16)
 assert.ok(!forecast.labs[0].run)
 assert.ok(D.allocation(forecast).cards>=D.buffer(forecast))
 assert.equal(forecast.cash,22500-forecast.orders[0].count*D.prices(g)[2])
 const reserved=D.forecast(g,tasks,600,20,0)
 assert.equal(reserved.cash,22500)
 assert.equal(reserved.cards,10)
 assert.ok(!reserved.labs.some(l=>l.run))
}
