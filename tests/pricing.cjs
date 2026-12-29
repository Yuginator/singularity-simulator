const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const demo=()=>opening(D,18),P=D.pricing
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function step(g,n=1){
 while(n--){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
 }
}
{
 const g=demo(),before=JSON.stringify(g),normal=D.operations(g)
 assert.equal(JSON.stringify(g),before)
 assert.equal(g.priceNews.firm,1)
 assert.equal(P.tier(g.foes[1].portfolio[0]),1)
 for(const bad of [-1,5,1.5,null,3])assert.equal(P.change(g,0,bad),false)
 assert.equal(P.change(g,g.lines.findIndex(t=>!t.lv),2),false)
 assert.ok(P.change(g,0,0))
 const free=D.operations(g)
 assert.ok(free.f.outputs[0].board[0].choice>normal.f.outputs[0].board[0].choice)
 assert.equal(free.lines[5].income,0)
 assert.ok(free.lines[5].usage>0&&free.lines[5].net<0)
 const saved=reload(g)
 assert.equal(P.wait(saved,saved.lines[0]),4)
 step(saved,3)
 assert.equal(P.change(saved,0,4),false)
 step(saved)
 assert.equal(P.change(saved,0,4),true)
 assert.ok(D.operations(saved).lines[5].income>0)
 // Two products serve one market. Free users cost money but contribute no sales.
 g.lines[6].lv=2
 const {lines,f,overhead}=D.operations(g)
 assert.equal(lines[5].income,0)
 assert.equal(lines[11].income,f.outputs[0].sales)
 assert.ok(lines[11].income>0)
 assert.equal(D.round(D.sum(lines.map(l=>l.net))-overhead),f.net)
 g.lines[5].lv=1;g.lines[5].ad={id:3,left:6}
 assert.equal(P.change(g,5,1),false)
}
{
 const g=demo(),r=g.foes[3],b=r.business
 const initial=b.cash
 r.portfolio[0].price=0
 step(g)
 const f=b.last
 assert.ok(f.usage>0&&f.research>0&&f.payroll>0)
 assert.equal(f.sales,0)
 assert.equal(b.cash,D.round(initial-f.cost))
 assert.equal(f.cost,D.round(f.usage+f.research+f.payroll+f.marketing))
 // With no second bridge, closure freezes development and releases customers.
 b.cash=1;b.raised=g.week-1;r.power=100
 const rank=D.modelRank(g)
 step(g)
 assert.ok(b.closed)
 assert.equal(r.portfolio.length,0)
 assert.equal(D.modelRank(g),rank-1)
 const saved=reload(g)
 step(saved,14)
 assert.equal(saved.markets[0].others[3],0)
 assert.deepEqual(saved.foes[3],g.foes[3])
}
{
 const g=demo(),r=g.foes[1],b=r.business
 b.cash=1;r.portfolio.splice(1)
 step(g)
 assert.ok(b.raised&&!b.closed&&b.cash>0)
 assert.equal(b.cash,D.round(1+b.last.net+320))
 step(g,7)
 assert.ok(P.tier(r.portfolio[0])>=2)
}
{
 const g=demo()
 g.contest={left:4};g.lastContest={week:7}
 for(const r of g.foes)delete r.business
 const saved=reload(g)
 assert.ok(!('contest' in saved)&&!('lastContest' in saved))
 assert.equal(P.tier(saved.lines[0]),3)
 assert.ok(saved.foes.every(r=>r.business.cash>0))
 const copy=reload(saved)
 step(saved,12);step(copy,12)
 assert.deepEqual(saved,copy)
}
console.log('Pricing, mixed billing, financing, exits and save migration passed')
