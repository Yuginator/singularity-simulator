const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function company(){
 const g=D.fresh(31)
 Object.assign(g,{cash:5e6,cards:500,people:60,skills:[95,95,95,95,90],stage:3,
  nextTalk:999,nextEvent:999,nextBill:999,request:999})
 D.discover(g,true)
 return g
}
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
// Every line grows. Even with a full crew and all speed bonuses the field work remains.
for(let id=0;id<D.products.length;id++){
 const g=company(),i=id+5,t=g.lines[id]
 g.lines[1].lv=4;g.lines[8].lv=3
 g.markets[1].share=65
 t.lead=-2;g.rights[1]=true
 for(let j=0;j<D.limit(id);j++){
  t.lv=j
  const l=D.requirements(g,i),prev=j&&D.productBudget(id,j-1)
  if(j&&l.field)
  for(const key of ['h','c','fee','weekly','weeks','field'])assert.ok(l[key]>prev[key])
  assert.ok(!D.start(g,i,l.h-1,l.c))
  assert.ok(!D.start(g,i,l.h,l.c-1))
  t.h=l.h;t.c=l.c
  const slow=D.workWeeks(g,i)
  t.h=l.maxH;t.c=l.maxC
  const fast=D.workWeeks(g,i)
  assert.ok(fast>l.field&&fast<slow)
  t.c--
  assert.ok(D.workWeeks(g,i)>fast)
  t.c++;t.h--
  assert.ok(D.workWeeks(g,i)>fast)
  if(D.isWorld(id))assert.ok(fast>=26&&D.weekly(g,i)>0)
 }
}
// Five simultaneous civilization builds compete for one shared pool.
{
 const g=company()
 g.people=0;g.cards=100
 g.lines.forEach((t,id)=>{if(!D.isWorld(id))t.lv=D.limit(id)})
 D.discover(g)
 for(let id=13;id<18;id++)Object.assign(g.lines[id],{wait:true})
 const state=reload(g)
 assert.ok(D.tick(state))
 const started=state.lines.filter(t=>t.run)
 assert.equal(started.length,2)
 assert.equal(state.lines.filter(t=>t.wait).length,3)
 assert.equal(D.allocation(state).cards,state.cards-D.sum(started.map(t=>D.workerCards(state,t.h-1)+t.c)))
 assert.equal(D.operations(state).lines[20].dev,0)
 assert.ok(D.launchCheck(state,20).cards>0)
 const before=state.cash
 assert.ok(D.purchase(state,2,25))
 assert.equal(state.cash,before-25*D.prices(state)[2])
 for(let n=0;n<11&&!state.lines[15].run;n++){
  while(state.queue.length)assert.ok(D.choose(state,0))
  assert.ok(D.tick(state))
 }
 assert.ok(state.lines[15].run)
}
// A late automatic renewal needs an operating reserve, not an advance payment.
{
 const g=company(),t=g.lines[8]
 g.lines[D.PRODUCT.VIDEO].lv=4;g.lines[D.PRODUCT.CINEMA].lv=1
 t.lv=2
 const l=D.requirements(g,13)
 assert.ok(D.start(g,13,l.h,l.c))
 t.p=.999;g.cash=D.weekly(g,13)+100
 assert.ok(D.tick(g))
 const next=D.requirements(g,13),check=D.launchCheck(g,13)
 assert.ok(t.wait&&!t.run&&check.cash>0)
 assert.equal(check.runway,D.round(4*D.weekly(g,13)))
 assert.equal(D.allocation(g).cards,g.cards)
 assert.equal(g.books.lines[13].opening,l.fee)
 g.cash=next.fee+check.runway+200
 const before=g.cash,net=D.economic(g).net
 assert.ok(D.tick(g))
 assert.ok(t.run)
 assert.equal(D.round(g.cash),D.round(before+net-next.fee))
 assert.equal(g.books.lines[13].opening,l.fee+next.fee)
 assert.equal(D.duration(g,13),40)
 assert.equal(D.eta(g,13),40)
 assert.equal(D.workWeeks(reload(g),13),D.workWeeks(g,13))
}

// Paid progress survives resource outages and reload without an extra opening fee.
{
 const g=company()
 const t=g.lines[4]
 t.lv=2
 assert.ok(D.start(g,9,3,6))
 t.p=.42
 g.cards=0
 const paused=reload(g)
 assert.ok(paused.lines[4].interrupted)
 paused.cards=100
 assert.ok(D.tick(paused))
 assert.equal(D.duration(paused,9),18)
 assert.equal(paused.books.lines[9].opening,D.productBudget(4,2).fee)
 paused.lines[4].p=.999
 assert.ok(D.tick(paused))
 assert.equal(D.duration(paused,9),27)
 assert.equal(paused.books.lines[9].opening,D.productBudget(4,2).fee+D.productBudget(4,3).fee)
}
console.log('Field time, rising budgets, contention, reserves and interrupted projects passed')
