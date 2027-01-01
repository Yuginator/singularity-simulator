const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const R=require('../site/systems/research.js')
const AI=require('../site/systems/intelligence.js')
const {scales}=require('../site/content/catalog.js')
const step=g=>assert.ok(D.tick(g))
{
 const g=D.fresh(33),r=g.foes[0],b=r.business
 b.cash=100000
 r.ethos.active=[]
 r.gen=2;b.last={net:100}
 assert.equal(R.quote(r,1,.3,0).plan.teams,1)
 const before=b.cash
 step(g)
 const first=b.last.training,plan=r.training
 assert.equal(first.opening,scales[0].fee)
 assert.equal(b.cash,D.round(before+b.last.net))
 assert.equal(D.model.recurring(b.last),b.last.net+first.opening)
 assert.ok(first.cost>first.opening)
 assert.equal(plan.weeks,D.duration(g,0))
 const progress=D.rivalOutlook(g,r)
 assert.ok(progress.percent>0&&progress.weeks>0)
 b.pace=0
 step(g)
 assert.equal(b.last.training.cost,0)
 assert.equal(D.rivalOutlook(g,r).percent,progress.percent)
 assert.equal(D.rivalOutlook(g,r).weeks,null)
 b.pace=1
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 step(g);step(copy)
 assert.deepEqual(copy.foes[0],r)
 assert.equal(b.last.training.opening,0)
 assert.ok(D.rivalOutlook(g,r).percent>progress.percent)
 r.next=g.week-1;r.seed=1900 // failed verification
 const gen=r.gen
 step(g)
 assert.equal(r.gen,gen)
 assert.equal(r.pity,16)
 assert.equal(r.released,undefined)
 assert.equal(r.training,undefined)
 assert.equal(r.next-g.week+1,plan.weeks)
 step(g)
 assert.equal(b.last.training.opening,scales[0].fee)
 assert.equal(r.training.weeks,plan.weeks)
 r.next=g.week-1;r.seed=1
 step(g)
 assert.equal(r.gen,gen+1)
 assert.equal(r.pity,0)
 assert.equal(r.released,g.week-1)
}
{
 const g=D.fresh(1),r=g.foes[0]
 r.skills=[78,78,78,78];r.power=78;r.stage=2
 const b=r.business
 b.cash=15000
 assert.equal(R.quote(r,1,.3,0).reason,'cash')
 b.cash=35000
 const single=R.quote(r,1,.3,0)
 assert.equal(single.plan.teams,1)
 b.cash=80000
 const both=R.quote(r,1,.3,0)
 assert.equal(both.plan.teams,2)
 assert.equal(both.opening,single.opening*2)
 r.hardware={H3:true}
 const chip=R.quote(r,1,.3,0)
 assert.ok(chip.plan.cards<both.plan.cards&&chip.cost<both.cost)
 r.training=both.plan
 b.cash=1
 assert.equal(R.quote(r,1,.3,0).rate,0)
 b.cash=80000
 assert.equal(R.quote(r,1,.3,0).opening,0)
}
{
 const g=D.fresh(9),r=g.foes[0]
 r.ethos.active=[]
 g.laws=[D.LAW.SAFETY]
 for(const [align,pressure] of [[74,14],[75,44],[90,45]]){
  g.skills[4]=r.alignment=align
  g.reg=r.reg=pressure
  assert.equal(D.parliament.researchRate(g,r),D.world.labRate(g,0))
 }
 r.ethos.active=[D.IDEA.HUMAN_FIRST]
 r.alignment=79
 assert.equal(D.rivalRate(g,r),0)
 assert.equal(D.rivalOutlook(g,r).reason,'safety')
 r.alignment=80
 assert.ok(D.rivalRate(g,r)>0)
 r.ethos.active=[D.IDEA.AUTONOMY,D.IDEA.OPTIMISM]
 r.skills=[65,62,60,67];r.stage=2
 r.business.last={ai:{self:true}}
 for(let i=0;i<7;i++)AI.improve(r)
 assert.equal(r.control??100,100)
 AI.improve(r)
 assert.deepEqual(r.skills,[65,62,67,67])
 assert.equal(r.control,95)
 assert.equal(r.alignment,78)
 r.control=5
 assert.equal(AI.operatingPlan(r,10,false).self,false)
}
{
 const g=D.fresh(45)
 Object.assign(g,{skills:[62,62,62,62,80],stage:2,control:88,ethos:{version:3,active:[D.IDEA.AUTONOMY]},cash:200000,cards:300,cloud:0})
 step(g)
 assert.equal(g.control,88)
 g.rights[D.POWER.SELF]=true
 g.rec=D.cycle(g)-1
 step(g)
 assert.equal(g.control,83)
 assert.equal(Math.max(...g.skills.slice(0,4)),69)
 step(g)
 assert.equal(g.control,83)
}
console.log('Funded training, retries, resumption, safety reviews and autonomy passed')
