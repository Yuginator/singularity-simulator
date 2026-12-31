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
 assert.ok(C.options(g,4).every(o=>['buy','sell'].includes(o.kind)))
 assert.equal(JSON.stringify(g),before)
 for(const args of [[4,'joint',0],[4,'joint',4],[0,'buy',6],[1,'bad',0],[-1,'sell',0]])
  assert.equal(C.sign(g,...args),false)
 assert.equal(JSON.stringify(g),before)
 const empty=D.fresh(1,true)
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
 // The buyer may now specialize in perception before the renewal. Test both sides of the cutoff.
 renewed.skills[1]=80
 assert.equal(C.renewal(renewed,4),'')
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
console.log('Interests, licenses, royalties, renewals, exits and reload passed')
