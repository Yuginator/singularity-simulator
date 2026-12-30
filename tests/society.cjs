const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const {outlook,terms}=D.labour
const base=()=>{
 const g=D.fresh(502)
 g.foes.forEach(r=>r.portfolio=[])
 g.cards=300
 return g
}
const at=u=>outlook({...base(),unemployment:u})
for(const [u,power] of [[2,100],[5,100],[10,95],[15,87],[20,75],[30,50],[40,30],[50,15]]){
 assert.equal(at(u).power,power)
}
{
 const dip=at(15),crash=at(35)
 assert.ok(dip.demand[3]>0&&crash.demand[3]<0)
 assert.ok(crash.demand[0]<crash.demand[1]&&crash.demand[1]<crash.demand[4]&&crash.demand[4]<crash.demand[2]&&crash.demand[5]>0)
 assert.ok(terms(crash,0,0).appeal>terms(crash,0,2).appeal)
 assert.ok(terms(crash,0,2).volume>terms(crash,0,3).volume&&terms(crash,0,3).volume>terms(crash,0,4).volume)
}
{
 // Even if we never ship a product, competitors can displace workers.
 const g=base(),m=g.markets[3]
 g.foes[0].portfolio=[{id:7,lv:3,progress:0}]
 m.use=70;m.others=[100,0,0,0,0,0,0]
 const before=D.economic(g).social
 assert.ok(before.others>0&&before.own===0)
 const copy=structuredClone(g)
 copy.foes[0].portfolio[0].lv=1
 assert.ok(D.economic(copy).social.change<before.change)
 D.tick(g);D.tick(copy)
 assert.ok(g.unemployment>copy.unemployment)
 g.unemployment=38
 assert.ok(D.economic(g).social.change<0)
}
{
 const g=base()
 g.lines[1].lv=4;g.lines[7].lv=3
 assert.equal(D.economic(g).social.own,0)
 g.markets[3].share=g.markets[3].use=100
 const f=D.economic(g)
 assert.ok(f.social.own>29*.65*.35&&f.social.own<29*.95*.57)
 g.laws=[0]
 assert.ok(Math.abs(D.economic(g).social.change-f.social.change*.5)<1e-9)
 g.laws=[]
 g.unemployment=25
 const old=D.economic(g).social
 g.lines[2].lv=2
 g.markets[1].share=g.markets[1].use=55
 const trained=D.economic(g).social
 assert.ok(trained.retraining>0&&trained.approval>old.approval)
 g.laws=[3]
 const fund=D.economic(g).social
 assert.ok(fund.power>trained.power&&fund.change<trained.change)
}
{
 // The same recession, with a paid consumer product on each side.
 const steady=base()
 steady.lines[0].lv=2
 steady.markets[0].use=55
 steady.markets[0].share=50
 steady.markets[0].others=[50,0,0,0,0,0,0]
 steady.foes[0].portfolio=[{id:0,lv:4,progress:0}]
 const crash=structuredClone(steady)
 crash.unemployment=35
 const free=structuredClone(crash)
 free.lines[0].price=0
 const [a,b,c]=[steady,crash,free].map(g=>D.economic(g))
 assert.ok(b.income<a.income&&c.income===0)
 assert.ok(c.load.users>b.load.users&&c.social.approval>b.social.approval)
 assert.ok(c.outputs[0].board[0].choice>b.outputs[0].board[0].choice)
 D.tick(steady);D.tick(crash);D.tick(free)
 assert.ok(crash.markets[0].flow.outgoing>steady.markets[0].flow.outgoing)
 assert.ok(free.support>crash.support)
 assert.ok(crash.foes[0].business.last.sales<steady.foes[0].business.last.sales)
 assert.ok(crash.foes[0].business.cash<steady.foes[0].business.cash)
}
{
 const g=opening(D,24)
 const saved=JSON.stringify(g)
 const {lines,f}=D.operations(g)
 assert.equal(JSON.stringify(g),saved)
 assert.equal(f.social.power,62.5)
 for(const [m,out] of f.outputs.entries()){
  const revenue=D.sum(lines.slice(D.labCount).map((l,id)=>D.products[id][1]===m?l.income:0))
  assert.equal(Math.round(revenue*100),Math.round(out.sales*100))
 }
 const copy=D.restore(JSON.parse(saved))
 assert.deepEqual(D.economic(copy).social,f.social)
 assert.ok(D.tick(g)&&D.tick(copy))
 assert.equal(g.unemployment,copy.unemployment)
 assert.equal(g.bill.left,9)
}
{
 // A second product in the information market shouldn't make a price cut
 // look worse just because usage shifts away from the companion.
 const approvals=[4,3,2,0].map(price=>{
  const g=opening(D,24)
  if(price!==4)assert.ok(D.pricing.change(g,0,price))
  return D.economic(g).social.approval
 })
 for(let j=1;j<approvals.length;j++)assert.ok(approvals[j]>approvals[j-1])
 const g=base()
 g.support=10
 g.lines[D.PRODUCT.MEDICINE].lv=5
 D.tick(g)
 assert.ok(g.support<60)
}
console.log('Employment, recovery, consumption, company support, rival finances and pricing passed')
