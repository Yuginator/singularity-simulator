const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const demo=()=>opening(D,18),P=D.pricing
assert.deepEqual(P.modes,[0,2,3,4])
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
 assert.equal(P.tier(g.foes[1].portfolio[0]),2)
 for(const bad of [-1,1,5,1.5,null,3])assert.equal(P.change(g,0,bad),false)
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
 const quoted=D.operations(saved)
 const row=quoted.f.outputs[0].board[0]
 assert.ok(row.billable>0&&row.billable<row.share)
 const copy=reload(saved)
 assert.deepEqual(D.operations(copy),quoted)
 delete copy.lines[0].renewal
 assert.ok(quoted.lines[5].income>0&&quoted.lines[5].income<D.operations(copy).lines[5].income)
 step(saved)
 const m=saved.markets[0]
 assert.ok(m.flow.cancelled>0)
 assert.equal(D.round(m.share+D.sum(m.others)),100)
 assert.equal(saved.books.lines[5].recentIncome.at(-1),quoted.lines[5].income)
 step(saved)
 assert.equal(m.flow.cancelled,undefined)
 assert.equal(saved.books.lines[5].recentIncome.length,5)
 // Two products serve one market. Free users cost money but contribute no sales.
 g.lines[6].lv=2
 const {lines,f,overhead}=D.operations(g)
 assert.equal(lines[5].income,0)
 assert.equal(lines[11].income,f.outputs[0].sales)
 assert.ok(lines[11].income>0)
 assert.equal(D.round(D.sum(lines.map(l=>l.net))-overhead),f.net)
 g.lines[5].lv=1;g.lines[5].pilotLeft=6
 assert.equal(P.change(g,5,1),false)
}
{
 const g=demo(),r=g.foes[3],b=r.business
 const initial=b.cash
 r.portfolio[0].price=0
 r.portfolio[0].reprice=g.week+4 // Cannot escape the loss by repricing next week.
 step(g)
 const f=b.last
 assert.ok(f.usage>0&&f.research>0&&f.payroll>0)
 assert.equal(f.sales,0)
 assert.equal(b.cash,D.round(initial-f.cost))
 assert.equal(f.cost,D.round(f.usage+f.research+f.payroll+f.ai.compute))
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
 Object.assign(g.markets[0],{use:2,others:[22,.1,0,25,0,0,21.9]})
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
{
 let g=opening(D,21)
 assert.equal(P.change(g,0,2),false)
 assert.equal(D.launches.choosePrice(g,0,1),false)
 assert.ok(D.launches.choosePrice(g,0,2))
 g=reload(g)
 const cash=g.cash
 g.cash=0
 assert.equal(D.launches.present(g,0,2),false)
 assert.equal(P.tier(g.lines[0]),3)
 assert.equal(P.wait(g,g.lines[0]),0)
 g.cash=cash
 assert.ok(D.launches.present(g,0,1))
 assert.equal(P.wait(g,g.lines[0]),4)
 assert.equal(P.tier(g.lines[0]),2)
 step(g,4)
 g.lines[0].lv=2
 D.launches.queue(g,0)
 assert.equal(D.launches.choosePrice(g,0,4),false)
 assert.ok(D.launches.present(g,0,0))
 assert.equal(P.tier(g.lines[0]),2)
 assert.equal(P.wait(g,g.lines[0]),0)
 const unattended=opening(D,21)
 step(unattended)
 assert.equal(unattended.lines[0].price,3)
}
{
 const g=demo()
 g.lines[0].price=g.priceNews.price=g.foes[1].portfolio[0].price=1
 const saved=reload(g)
 assert.equal(saved.lines[0].price,2)
 assert.equal(saved.priceNews.price,2)
 assert.equal(saved.foes[1].portfolio[0].price,2)
 assert.ok(!saved.lines[0].renewal)
 const chat=P.cancellations(0,3,4,2,0)
 assert.ok(chat>P.cancellations(3,3,4,2,0)&&chat>P.cancellations(0,3,4,2,20))
 const t=saved.foes[1].portfolio[0]
 t.price=4;t.renewal={week:saved.week,from:0}
 const rival=D.economic(saved).outputs[0].board[2]
 assert.ok(rival.billable<rival.share)
}
console.log('Pricing, mixed billing, financing, exits and save migration passed')
