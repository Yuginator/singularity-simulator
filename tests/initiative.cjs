const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const demo=()=>opening(D,1)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const step=(g,n=1)=>{
 while(n--){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
  for(const m of g.markets){
   assert.equal(D.round(D.sum(m.others)+m.share),100)
   assert.ok([m.share,...m.others].every(n=>n>=0&&n<=100))
   const f=m.flow
   assert.ok(Math.abs(f.fresh+f.incoming-f.outgoing+(f.event||0)-f.net)<.21)
   assert.ok(Math.abs(f.incoming-f.outgoing-D.sum(f.exchanges))<.45)
  }
 }
}
{
 const g=demo(),k=g.lines[0].lead
 step(g,4)
 const t=g.lines[0],copy=structuredClone(g)
 delete copy.lines[0].referral
 assert.equal(t.referral.through,g.week+3)
 assert.ok(D.economic(g).growth[0]>D.economic(copy).growth[0])
 step(g,4)
 assert.ok(t.referral.through<g.week)
 assert.equal(g.morale[k].contributions.filter(n=>n.headline.includes('介绍')).length,1)
}
{
 const g=D.fresh(2)
 assert.ok(D.hire(g,0))
 const lab=g.labs[0]
 D.assign(g,0,0);D.start(g,0,2,3)
 step(g,2)
 lab.p=.999;g.seed=1900
 const fee=g.books.lines[0].opening
 step(g)
 assert.equal(lab.p,.75)
 assert.ok(lab.run&&lab.retry&&g.bulletins[0].rescued)
 assert.equal(g.books.lines[0].opening,fee)
 assert.equal(g.morale[0].value,75)
 assert.equal(reload(g).labs[0].p,.75)
 lab.p=.999;g.seed=1900
 step(g)
 assert.ok(lab.run&&!lab.retry&&lab.p===0)
}
{
 const g=D.fresh(40)
 D.hire(g,0);g.cash=1000
 step(g,13)
 assert.equal(g.powerDeal.through,17)
 const normal=structuredClone(g)
 delete normal.powerDeal
 assert.ok(D.economic(g).power<D.economic(normal).power)
 step(g,4)
 assert.ok(g.week>g.powerDeal.through)
}
{
 const old=demo()
 old.candidates[0].length=6
 old.candidates[0][2]='飞鸟算法审计员'
 const g=reload(old)
 assert.equal(g.candidates[0][2],'AI 合规顾问')
 assert.equal(g.candidates[0][6],0) // no employer
 assert.deepEqual(g,reload(g))
}
console.log('Partner support and legacy saves passed')
