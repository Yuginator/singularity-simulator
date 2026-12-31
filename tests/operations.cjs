// node tests/operations.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
// This fixture needs a settled cap table without moving markets or the clock.
function invest(g,i){
 const o=D.offers(g)[i]
 if(!o)return false
 g.queue.unshift({kind:'founding'})
 return D.choose(g,i)
}
const cents=n=>Math.round(100*n)
const total=(lines,key)=>D.sum(lines.map(l=>cents(l[key])))
function reconcile(g){
 const before=structuredClone(g)
 const {lines,f,overhead,idleWage,sharedPower}=D.operations(g)
 assert.deepEqual(g,before,'opening the overview never mutates a save')
 assert.equal(lines.length,D.products.length+D.labCount)
 assert.equal(total(lines,'income'),cents(f.income))
 assert.equal(total(lines,'wage')+cents(idleWage),cents(f.wage))
 assert.equal(total(lines,'power')+cents(sharedPower),cents(f.power))
 assert.equal(total(lines,'dev'),cents(f.dev))
 assert.equal(total(lines,'cost')+cents(overhead),cents(f.expense))
 assert.equal(total(lines,'net')-cents(overhead),cents(f.net))
 assert.equal(D.sum(lines.map(l=>l.cards))+D.allocation(g).cards+D.selfCards(g),g.cards)
 for(const l of lines){
  assert.equal(cents(l.income)-cents(l.cost),cents(l.net))
  assert.ok(l.cost>=0&&l.income>=0)
  if(l.i<5||!g.lines[l.i-5].lv)assert.equal(l.income,0)
 }
 return lines
}
{
 const g=D.fresh(1)
 assert.equal(total(reconcile(g),'cost'),0)
 g.lines[0].lv=1
 g.markets[0].share=64;g.markets[0].use=60
 assert.equal(reconcile(g)[5].income,D.economic(g).income)
 g.lines[6].lv=2
 for(let i=0;i<2;i++)assert.ok(invest(g,0))
 const both=reconcile(g)
 assert.ok(both[5].income>0&&both[11].income>0)
 D.launches.queue(g,0)
 const fee=g.premieres[0].fees[1]
 assert.ok(D.launches.present(g,0,1))
 assert.ok(!D.launches.present(g,0,1))
 const after=reconcile(g)
 assert.ok(after[5].income>both[5].income)
 assert.equal(g.books.lines[5].releaseFees,fee)
 assert.ok(D.tick(g))
 assert.equal(g.books.lines[5].income,after[5].income)
 assert.equal(g.books.lines[5].cost,after[5].cost)
 assert.deepEqual(D.restore(JSON.parse(JSON.stringify(g))),g)
}
{
 const g=D.fresh(2)
 g.skills[0]=22;g.week=22;g.principle=2;g.nextEvent=g.nextBill=200
 assert.equal(D.restore(g).books,undefined)
 assert.ok(!D.start(g,0,5,10));assert.equal(g.books,undefined)
 assert.ok(D.start(g,5,2,4));assert.equal(g.books.since,22)
 assert.equal(g.books.lines[5].opening,4)
 g.lines[0].p=.99
 const forecast=reconcile(g)[5]
 assert.ok(D.tick(g));assert.equal(g.books.lines[5].opening,10)
 assert.equal(g.books.lines[5].cost,forecast.cost)
 assert.equal(g.books.lines[5].income,0)
 assert.ok(D.start(g,0,3,4))
 assert.equal(g.books.lines[0].opening,10)
 for(let i=0;i<15;i++){
  if(g.queue[0]?.kind==='frontier')assert.ok(D.choose(g,0))
  const f=D.economic(g)
  assert.ok(D.tick(g))
  assert.equal(g.books.trend.at(-1),f.net)
 }
 assert.equal(g.books.trend.length,13)
}
for(let n=0;n<120;n++){
 const g=D.fresh(n)
 g.week=15;g.cash=1000;g.stage=2;g.skills=[85,84,90,60,70]
 g.cards=130;g.people=5
 for(let i=0;i<n%4;i++)assert.ok(invest(g,0))
 g.principle=n%3
 if(n%3===1)g.laws=[0,1,2,3]
 g.lines.forEach((line,i)=>line.lv=(i+n)%(D.limit(i)+1))
 if(D.robots(g))g.people=0
 g.markets.forEach((m,i)=>{m.share=(n*5+i*3)%101;m.use=(n*7+i*13)%101})
 for(const k of [0,1,2])D.permit(g,k)
 D.assign(g,0,0);D.assign(g,5,1);D.assign(g,4,-2);D.hire(g,3)
 for(let i=0;i<13;i++)D.start(g,i,2,4)
 g.cards=n%2?9:125
 const lines=reconcile(g)
 assert.equal(lines[4].cards,D.allocation(g).used[4].cards+(g.labs[4].lead===-2?2:0))
 if(D.allocation(g).cards<0)assert.equal(total(lines,'dev'),0)
}
console.log('Operations, ledger and distribution checks passed')
