const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const A=D.audience
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function step(g){
 while(g.queue.length)assert.ok([0,1,2,3].some(i=>D.choose(g,i)))
 assert.ok(D.tick(g))
}
// A tiny share can round to zero and still be billable. Save/reload must
// preserve both people and flows, including switches within the active pool.
{
 let g=D.fresh(13)
 g.cash=1e6
 for(const [id,line] of g.lines.entries())if(!D.nonCommercial(id))line.lv=1
 for(let week=0;week<32;week++){
  const previous=g.markets.map((m,i)=>A.count(m,i))
  step(g)
  if(!week){
   assert.ok(!g.markets[0].share&&A.count(g.markets[0],0)>0)
   assert.ok(D.economic(g).outputs[0].sales>0)
  }
  for(const [i,m] of g.markets.entries()){
   assert.equal(D.sum(m.accounts),A.total(i,m.use))
   assert.ok(m.accounts.every(n=>Number.isSafeInteger(n)&&n>=0))
   const f=m.flow
   assert.equal(f.net,f.fresh+f.incoming-f.outgoing)
   assert.equal(f.net,m.accounts[0]-previous[i])
   if(week<4)assert.ok(m.share<1)
  }
  const copy=reload(g)
  assert.deepEqual(copy.markets,g.markets)
  assert.equal(D.enterprise.accounts(copy),D.sum(g.markets.map(m=>m.accounts[0])))
  g=copy
 }
}
// At fixed quality and service, twice the user base pays and costs twice as much.
// A free product still incurs inference costs. Efficiency cuts that bill.
{
 const g=D.fresh(1),m=g.markets[0]
 g.cards=100
 g.lines[0].lv=1
 Object.assign(m,{use:10,share:10})
 const quote=()=>D.economic(g).outputs[0]
 const a=quote()
 m.share=20
 const b=quote()
 assert.equal(b.board[0].users,4e7)
 assert.ok(Math.abs(b.inference-2*a.inference)<.01)
 assert.ok(Math.abs(b.sales-2*a.sales)<.11)
 g.lines[0].price=0
 const free=quote()
 assert.ok(!free.sales&&free.inference>b.inference)
 g.skills[3]=95
 assert.ok(quote().inference<free.inference)
 g.lines[6].lv=1
 assert.equal(D.enterprise.accounts(g),4e7)
}
// A displayed 10% rounded up from below must not grant a promotion.
{
 const g=D.fresh(1),m=g.markets[0]
 Object.assign(m,{use:100,share:10,accounts:[199999999,0,0,0,0,0,0,1800000001]})
 g.company.tier=1
 g.capital.sales=[2000]
 D.enterprise.settle(g)
 assert.equal(D.enterprise.progress(g)[0].weeks,0)
 m.accounts[0]++;m.accounts[7]--
 D.enterprise.settle(g)
 assert.equal(D.enterprise.progress(g)[0].weeks,1)
}
console.log('Account conservation, small launches, user billing, efficiency and precise reach passed')
