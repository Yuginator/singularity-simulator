const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),{opening}=require('../site/checkpoints.js')
const E=D.enterprise
{
 const g=D.fresh(1,true),r=g.foes[0]
 r.portfolio=[{id:0,lv:1},{id:2,lv:1},{id:3,lv:1}]
 for(const m of g.markets.slice(0,3)){
  m.use=90;m.others=[60,0,0,0,0,0,40]
 }
 const weeks=n=>{while(n--){E.settle(g);g.week++}}
 r.business.last={sales:0,backing:500}
 r.business.cash=1e6
 weeks(13)
 assert.equal(r.size.tier,0)
 r.business.last.cooperation={transfer:1e7}
 weeks(3) // Four-week average has included income since the first royalty payment.
 assert.equal(E.scaleProgress(r.size),3)
 weeks(10)
 assert.equal(r.size.tier,1)
 weeks(26+26+51)
 assert.equal(r.size.tier,3)
 weeks(1)
 assert.equal(r.size.tier,4)
 // A bad quarter costs one rank. Recovering starts a fresh promotion streak.
 g.markets[0].use=1
 weeks(12)
 assert.equal(r.size.tier,4)
 weeks(1)
 assert.equal(r.size.tier,3)
 g.markets[0].use=90
 weeks(52)
 assert.equal(r.size.tier,4)
 delete r.business.last.cooperation
 weeks(16)
 assert.equal(r.size.tier,3)
 assert.deepEqual(g.queue,[])
 assert.equal(r.moves[0][1],'scale')
}
{
 const g=opening(D,20)
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 for(let i=0;i<3;i++){
  assert.ok(D.tick(g));assert.ok(D.tick(copy))
  assert.deepEqual(g.foes,copy.foes)
 }
 assert.equal(g.foes[5].size.tier,1)
 const r=g.foes[2]
 assert.equal(r.size.tier,2)
 assert.equal(D.cooperation.opinion(g,2).mood,'友好')
 r.size.tier=1
 assert.equal(D.cooperation.opinion(g,2).mood,'忌惮')
 // Older saves have no history. Do not announce changes on load.
 for(const f of g.foes)delete f.size
 const old=D.restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(old.log,g.log)
 assert.ok(old.foes.every(f=>f.size.history.length===0&&!f.size.change))
 assert.ok(D.tick(old))
}
{
 function decision(tier,week,cash){
  const g=D.fresh(1,true),r=g.foes[1]
  g.week=week
  Object.assign(g.markets[0],{use:90,others:week===3?[0,14,75,0,0,0,11]:[0,68,20,0,0,0,12]})
  r.size.tier=tier;r.business.cash=cash
  D.pricing.settle(g,D.economic(g).outputs)
  return {price:D.pricing.tier(r.portfolio[0]),...r.business}
 }
 const small=decision(0,3,20000),big=decision(2,3,20000)
 assert.ok(big.last.payroll>small.last.payroll)
 assert.equal(small.price,3)
 assert.equal(big.price,2)
 assert.equal(decision(4,3,100).price,3)
 assert.equal(decision(0,13,170000).pace,1)
 assert.ok(decision(2,13,170000).pace>1)
}
console.log('Rival scale, rank reversals, migration, bargaining, subsidies and expansion passed')
