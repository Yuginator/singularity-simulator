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
for(let id=0;id<8;id++){
 const g=company(),i=id+5,t=g.lines[id]
 g.lines[1].lv=6;g.lines[7].lv=5
 g.markets[1].share=65
 t.lead=-2;g.rights[1]=true
 for(let j=2;j<7;j++){
  t.lv=j
  const l=D.requirements(g,i),prev=D.productBudget(id,j-1)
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
  if(j===6)assert.ok(fast>=26&&D.weekly(g,i)>0)
 }
}
// Five pending launches draw from one machine pool. AI seats also need cards.
{
 const g=company()
 g.people=0;g.cards=140
 g.lines[1].lv=6
 for(const id of [0,2,3,4,7])Object.assign(g.lines[id],{lv:6,wait:true})
 const state=reload(g)
 assert.ok(D.tick(state))
 const started=state.lines.filter(t=>t.run)
 assert.equal(started.length,2)
 assert.equal(state.lines.filter(t=>t.wait).length,3)
 assert.equal(D.allocation(state).cards,140-D.sum(started.map(t=>t.h-1+t.c)))
 assert.equal(D.operations(state).lines[12].dev,0)
 assert.ok(D.launchCheck(state,12).cards>0)
 const before=state.cash
 assert.ok(D.purchase(state,2,25))
 assert.equal(state.cash,before-25*D.prices(state)[2])
 for(let n=0;n<11&&!state.lines[3].run;n++){
  while(state.queue.length)assert.ok(D.choose(state,0))
  assert.ok(D.tick(state))
 }
 assert.ok(state.lines[3].run)
}
// A late automatic renewal needs an operating reserve, not an advance payment.
{
 const g=company(),t=g.lines[7]
 t.lv=5
 const l=D.requirements(g,12)
 assert.ok(D.start(g,12,l.h,l.c))
 t.p=.999;g.cash=D.weekly(g,12)+100
 assert.ok(D.tick(g))
 const next=D.requirements(g,12),check=D.launchCheck(g,12)
 assert.ok(t.wait&&!t.run&&check.cash>0)
 assert.equal(check.runway,D.round(4*D.weekly(g,12)))
 assert.equal(D.allocation(g).cards,g.cards)
 assert.equal(g.books.lines[12].opening,l.fee)
 g.cash=next.fee+check.runway+200
 const before=g.cash,net=D.economic(g).net
 assert.ok(D.tick(g))
 assert.ok(t.run)
 assert.equal(D.round(g.cash),D.round(before+net-next.fee))
 assert.equal(g.books.lines[12].opening,l.fee+next.fee)
 assert.equal(D.duration(g,12),84)
 assert.equal(D.eta(g,12),80) // Blackout-free factory bonus already active.
 assert.equal(D.workWeeks(reload(g),12),D.workWeeks(g,12))
}
// Existing paid work resumes without retroactive costs or slower progress.
{
 const g=company()
 Object.assign(g.lines[4],{lv:5,h:3,c:6,run:true,humans:3,p:.42})
 const old=reload(g)
 assert.equal(D.weekly(old,9),.65)
 assert.equal(D.duration(old,9),15)
 old.cards=0
 const paused=reload(old)
 assert.ok(paused.lines[4].interrupted)
 paused.cards=100
 assert.ok(D.tick(paused))
 assert.equal(D.duration(paused,9),15)
 assert.equal(paused.books.lines[9].opening,0)
 paused.lines[4].p=.999
 assert.ok(D.tick(paused))
 assert.equal(D.duration(paused,9),98)
 assert.equal(paused.books.lines[9].opening,D.productBudget(4,6).fee)
}
console.log('Field time, rising budgets, contention, reserve and existing contracts passed.')
