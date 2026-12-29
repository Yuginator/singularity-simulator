const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),{opening}=require('../site/checkpoints.js')
const C=D.cooperation
const demo=()=>opening(D,19)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function step(g,n=1){
 while(n--){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
 }
}
{
 const g=demo(),before=JSON.stringify(g)
 assert.equal(C.opinion(g,4).mood,'友好')
 assert.ok(C.options(g,4).some(o=>o.kind==='joint'))
 assert.equal(JSON.stringify(g),before)
 for(const args of [[4,'joint',0],[4,'joint',4],[0,'buy',6],[1,'bad',0],[-1,'sell',0]])
  assert.equal(C.sign(g,...args),false)
 assert.equal(JSON.stringify(g),before)
 const empty=D.fresh(1)
 empty.foes[1].portfolio=[]
 assert.equal(C.opinion(empty,1).mood,'观望')
 empty.ethos={version:2,active:[2],spent:1}
 assert.equal(C.opinion(empty,1).mood,'友好')
 const common=opening(D,18)
 common.foes[0].portfolio.splice(1)
 common.markets[3].share=0;common.markets[3].others=[0,0,100,0,0,0,0]
 common.foes[2].portfolio=[{id:0,lv:2}]
 Object.assign(common.markets[0],{share:18,others:[15,0,62,0,0,0,5],flow:null})
 assert.equal(C.opinion(common,0).mood,'友好')
 assert.ok(C.opinion(common,0).reasons.some(x=>x.includes('矩阵集团')))
 common.lines[0].price=0
 assert.equal(C.opinion(common,0).mood,'敌对')
 assert.equal(C.options(common,0).length,0)
}
{
 const g=demo(),rank=D.modelRank(g)
 const original=D.economic(g)
 assert.ok(C.sign(g,0,'buy',0))
 const alternate=reload(g)
 alternate.foes[1].skills.fill(75)
 assert.equal(C.sign(alternate,1,'buy',1),false)
 assert.ok(C.sign(g,4,'sell',3))
 assert.equal(C.sign(g,4,'joint',2),false)
 assert.equal(D.modelRank(g),rank)
 const {lines,f,overhead}=D.operations(g)
 assert.ok(f.outputs[0].board[0].best.strength>original.outputs[0].board[0].best.strength)
 assert.ok(f.outputs[2].board[5].best.strength>original.outputs[2].board[5].best.strength)
 assert.equal(lines[5].license,D.round(lines[5].income*.2))
 assert.ok(lines[5].license>0&&f.royalties>0)
 assert.equal(D.round(D.sum(lines.map(t=>t.net))+f.royalties-overhead),f.net)
 const next=reload(g)
 step(next)
 const [buyer,,,,seller]=next.foes
 assert.equal(buyer.business.last.cooperation.transfer,f.licenses)
 assert.equal(seller.business.last.cooperation.transfer,-f.royalties)
 for(const i of [0,4]){
  const b=next.foes[i].business
  assert.equal(b.cash,D.round(g.foes[i].business.cash+b.last.net))
 }
 assert.equal(C.renew(next,4),false)
 assert.ok(C.cancel(next,0))
 assert.equal(D.economic(next).licenses,0)
 assert.equal(C.options(next,0).length,0)
 assert.equal(next.foes[0].breachUntil,next.week+13)
 assert.ok(!C.cancel(next,0))
 const locked=g.foes[0].deal.model[0]
 g.foes[0].skills[0]+=6
 assert.equal(g.foes[0].deal.model[0],locked)
}
{
 const g=demo()
 g.lines[6].lv=2
 assert.ok(C.sign(g,0,'buy',0))
 const {f,lines}=D.operations(g)
 assert.ok(f.licenses<D.round(f.outputs[0].sales*.2))
 assert.equal(lines[11].license,0)
 assert.ok(D.pricing.change(g,0,0))
 assert.equal(D.economic(g).licenses,0)
}
{
 const g=demo()
 assert.ok(C.sign(g,4,'sell',3))
 step(g,22)
 const renewed=reload(g)
 assert.ok(C.renew(renewed,4))
 assert.equal(renewed.foes[4].deal.until,g.week+30)
 assert.equal(C.renew(renewed,4),false)
 g.foes[4].skills.fill(99)
 assert.ok(C.renewal(g,4))
 assert.equal(C.renew(g,4),false)
 step(g,4)
 assert.equal(g.foes[4].deal,undefined)
 assert.ok(g.foes[4].fulfilledUntil>g.week)
 assert.equal(D.economic(g).royalties,0)
}
{
 const g=demo(),start=g.cash,firm=g.foes[4].business.cash
 assert.ok(C.sign(g,4,'joint',1))
 assert.equal(D.round(start-g.cash),12)
 assert.equal(D.round(firm-g.foes[4].business.cash),12)
 assert.equal(C.cancel(g,4),false)
 assert.equal(D.start(g,1,3,5),false)
 const saved=reload(g)
 const {f,lines}=D.operations(saved)
 assert.equal(lines[1].dev,1.4)
 assert.equal(f.flows[0].amount,1.4)
 step(saved)
 assert.equal(saved.foes[4].business.last.cooperation.transfer,-1.4)
 step(saved,22)
 assert.equal(saved.foes[4].deal,undefined)
 assert.ok(saved.foes[4].moves.some(m=>m[1]==='ended'&&m[2]==='success'))
 assert.ok(saved.skills[1]>g.skills[1])
 assert.equal(saved.foes[4].power,D.researchScore(saved.foes[4]))
}
{
 const g=demo()
 g.cards=0
 const before=JSON.stringify(g)
 assert.ok(!C.sign(g,4,'joint',2))
 assert.equal(JSON.stringify(g),before)
 const samples=new Set()
 for(let n=0;n<24;n++){
  const test=demo()
  assert.ok(C.sign(test,4,'joint',2))
  test.seed=n*454451
  test.labs[2].p=.99
  const a=test.skills[2],b=test.foes[4].skills[2]
  step(test)
  assert.equal(test.foes[4].deal,undefined)
  assert.equal(test.skills[2]-a,test.foes[4].skills[2]-b)
  samples.add(test.skills[2]===a?'failed':'success')
 }
 assert.equal(samples.size,2)
}
{
 const g=demo(),r=g.foes[4]
 assert.ok(C.sign(g,4,'joint',1))
 r.business.cash=1;r.business.raised=1;r.portfolio[0].price=0
 step(g)
 assert.ok(r.business.closed)
 assert.equal(r.deal,undefined)
 assert.equal(D.operations(g).lines[1].dev,2.8)
 assert.ok(g.labs[1].run)
}
console.log('Interests, contracts, royalties, renewals, joint work, exits and reload passed')
