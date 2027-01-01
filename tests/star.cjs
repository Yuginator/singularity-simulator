const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const M=D.model
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
for(const [s,id] of [[[65,14,40,100],0],[[45,30,15,0],1],[[100,40,40,0],2],[[100,100,74,100],2],[[100,95,75,1],3]]){
 assert.equal(D.stage({skills:s}),id)
 assert.equal(D.stage({skills:[...s.slice(0,3),99,25]}),id)
}
for(const [id] of D.products.entries())for(let lv=1;lv<=D.limit(id);lv++){
 assert.equal(D.sum(M.profile(id,lv)),100)
 assert.equal(M.quality([50,50,50,20],id,lv),50)
}
const a=[80,40,60,5],b=[40,80,60,99]
assert.equal(M.score(a),M.score(b))
assert.ok(M.quality(a,D.PRODUCT.CODE)>M.quality(b,D.PRODUCT.CODE))
assert.ok(M.quality(a,D.PRODUCT.VIDEO)<M.quality(b,D.PRODUCT.VIDEO))
assert.ok(M.risk(79)>M.risk(80)&&M.risk(80)>M.risk(85))
assert.ok(M.risk(60)-M.risk(80)>M.risk(80)-M.risk(85))
const x={},y={}
M.exposure(x,36,50,()=>.2)
for(let i=0;i<72;i++)M.exposure(y,.5,50,()=>.2)
assert.deepEqual(x,y)
assert.equal(x.safetyHistory.checks,3)
assert.ok(M.chance(a,0,0)<M.chance(b,0,0))
assert.ok(M.chance(a,0,0,16)>M.chance(a,0,0))
{
 const g=D.fresh(21)
 assert.ok(D.start(g,0,2,4))
 const t=g.labs[0]
 t.p=.999
 assert.ok(D.tick(g))
 assert.ok(t.run&&g.books.lines[0].opening===20)
 t.p=.34
 assert.ok(D.pauseLab(g,0))
 assert.ok(D.tick(g)&&!t.run&&t.p===.34)
 const saved=reload(g)
 assert.ok(D.start(saved,0,2,5))
 assert.equal(saved.books.lines[0].opening,20)
 assert.equal(saved.labs[0].p,.34)
 Object.assign(saved.labs[0],{p:.999,target:saved.skills[0]+1,pity:50})
 saved.seed=1
 assert.ok(D.tick(saved))
 assert.ok(!saved.labs[0].run&&!saved.labs[0].wait)
}
{
 const g=D.fresh(1650)
 assert.ok(D.start(g,0,3,6))
 g.labs[0].p=.999
 assert.ok(D.tick(g))
 assert.equal(g.labs[0].pity,16)
 assert.ok(g.labs[0].run)
}
{
 const g=D.fresh(3)
 Object.assign(g,{stage:2,skills:[60,60,60,60,72],cash:5000})
 const without=D.safety(g)
 assert.ok(D.setSafety(g,4))
 const forecast=D.safety(g)
 assert.ok(forecast.next>without.next)
 const before=structuredClone(g)
 assert.equal(D.setSafety(g,40),false)
 assert.deepEqual(g,before)
 assert.equal(D.allocation(g).cards,g.cards-M.safetyCards(4))
 assert.ok(D.tick(g))
 assert.equal(g.skills[4],forecast.next)
 assert.ok(D.setSafety(g,0))
 assert.equal(D.allocation(g).cards,g.cards)
 assert.equal(D.researchBill(g,4),0)
 for(let i=0;i<35;i++){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  assert.ok(D.tick(g))
  for(const r of g.foes){
   assert.equal(r.power,M.score(r.skills))
   assert.equal(r.stage,M.stage(r.skills))
   const team=r.business.last?.safety
   if(team)assert.equal(team.c,M.safetyCards(team.h))
  }
 }
}
