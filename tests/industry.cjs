const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),{opening}=require('../site/checkpoints.js')
const P=D.pricing
const stance=(g,i=0)=>P.stance(g,i,D.economic(g).outputs)
function market(share=32){
 const g=opening(D,18)
 g.foes[0].portfolio.splice(1)
 g.foes[0].business.cash=200000
 g.week=20
 for(const m of g.markets)m.share=0
 Object.assign(g.markets[0],{use:90,share,others:[52,0,0,0,0,0,48-share],flow:null})
 return g
}
{
 const g=market()
 const same=JSON.stringify(g)
 assert.equal(stance(g).mood,'竞争')
 assert.equal(stance(g,4).mood,'友好')
 assert.equal(JSON.stringify(g),same)
 assert.equal(stance(market(2)).mood,'轻视')
 const big=market()
 big.markets[3].use=95;big.markets[3].share=80
 assert.equal(stance(big).mood,'忌惮')
 const lost=market()
 lost.markets[0].flow={exchanges:[D.audience.people(0,90),0,0,0,0,0,0]}
 assert.equal(stance(lost).mood,'敌对')
 // Identical customer losses matter less to a diversified company.
 lost.foes[0].portfolio.push({id:2,lv:2})
 lost.markets[1].use=98;lost.markets[1].others=[80,0,0,0,0,0,20]
 assert.equal(stance(lost).mood,'竞争')
}
{
 const base=market(),cut=market(),locked=market(),poor=market()
 for(const g of [cut,locked,poor])assert.ok(P.change(g,0,2))
 locked.foes[0].portfolio[0].reprice=27
 poor.foes[0].business.cash=30
 assert.equal(stance(cut).mood,'敌对')
 const settle=g=>{
  P.settle(g,D.economic(g).outputs)
  return P.tier(g.foes[0].portfolio[0])
 }
 assert.notEqual(settle(base),2)
 assert.equal(settle(cut),2)
 assert.equal(settle(locked),3)
 assert.equal(settle(poor),3)
 assert.deepEqual(cut.foes[0].moves[0],[20,'price',0,3,2])
}
{
 const g=opening(D,4)
 for(const r of g.foes){
  assert.equal(r.moves.length,6)
  assert.ok(r.moves.every(([w],j)=>!j||w<=r.moves[j-1][0]))
 }
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(copy.foes,g.foes)
 for(const r of copy.foes)delete r.moves
 const legacy=D.restore(JSON.parse(JSON.stringify(copy)))
 // A restored history should collect the next actual public move.
 for(let j=0;j<13&&!legacy.foes.some(r=>r.moves);j++){
  while(legacy.queue.length)assert.ok(D.choose(legacy,0)||D.choose(legacy,1))
  assert.ok(D.tick(legacy))
 }
 assert.ok(legacy.foes.some(r=>r.moves?.length))
}
console.log('Rival attitudes, price reactions, funding limits and recent moves passed')
