const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const P=D.parliament
function recess(){
 const g=D.fresh(16,true)
 g.nextBill=1
 return g
}
function step(g,n=1){
 for(let j=0;j<n;j++){
  while(g.queue.length)assert.ok(D.choose(g,0))
  assert.ok(D.tick(g))
 }
}
{
 const g=recess()
 const seed=g.seed
 P.begin(g)
 assert.equal(g.bill,null)
 assert.equal(g.seed,seed)
 g.unemployment=13
 P.begin(g)
 assert.equal(g.bill.id,3)
 assert.match(g.bill.reason,/13%/)
 assert.equal(P.climate(g),'自由发展')
 P.close(g,true)
 assert.equal(P.climate(g),'有限监管')
 g.week+=52
 P.begin(g)
 assert.equal(g.bill,null)
 g.unemployment=5;g.recovery=25
 P.begin(g);assert.equal(g.bill,null)
 g.recovery++
 P.begin(g);assert.equal(g.bill.repeal,true)
 P.close(g,true)
 assert.deepEqual(g.laws,[])
 g.week+=12;g.unemployment=12
 P.begin(g);assert.equal(g.bill,null)
}
{
 const g=recess(),m=g.markets[0]
 m.use=70;m.others=[0,80,15,0,0,0,5]
 P.begin(g)
 assert.equal(g.bill.id,2)
 assert.ok(g.bill.reason.includes(g.foes[1].profile.brand[0]))
 assert.equal(g.bill.delegates.find(d=>d.i===1).dir,-1)
 const interest=()=>D.economic(g).outputs[0].board[2].interest
 const baseline=interest()
 g.reg=99
 assert.equal(interest(),baseline)
 g.foes[1].reg=80
 assert.ok(interest()<baseline)
 g.laws=[2]
 assert.ok(interest()<baseline*.5)
 const climate=P.climate(g)
 g.reg=0;g.foes[1].reg=0
 assert.equal(P.climate(g),climate)
 assert.equal(interest(),baseline*.5)
}
{
 const g=recess()
 g.breachWarning=true
 P.begin(g);assert.equal(g.bill.id,4)
 const h=recess()
 h.foes[0].power=65;h.foes[0].reg=63
 P.begin(h);assert.equal(h.bill.id,6)
 h.laws=[1,3,4,5,6]
 assert.equal(P.fees(h,100,60),14.5)
 assert.equal(P.fees(h,100,59),11.5)
 assert.equal(P.fees(h,100,60,true),12.5)
 assert.ok(P.researchRate(h,h.foes[0])<1)
 assert.equal(P.researchRate(h,h.foes[1]),1.3)
}
{
 const g=opening(D,25)
 const b=g.bill
 assert.equal(b.id,5)
 assert.equal(b.left,12)
 assert.equal(b.delegates.filter(d=>d.dir===1).length,4)
 assert.equal(b.delegates.filter(d=>d.dir===-1).length,2)
 const frozen=JSON.stringify(g)
 const odds=D.vote(g)
 const f=D.economic(g)
 assert.equal(JSON.stringify(g),frozen)
 const h=structuredClone(g)
 h.bill.delegates=[]
 const cash=g.foes[0].business.cash
 assert.equal(D.enterprise.lobby(g,1),true)
 assert.equal(D.vote(g),odds)
 assert.equal(D.economic(g).expense,D.round(f.expense+1))
 step(g);step(h)
 const firm=g.foes[0].business
 assert.equal(firm.last.lobby,1)
 assert.equal(firm.cash,D.round(cash+firm.last.net))
 assert.equal(firm.cash,D.round(h.foes[0].business.cash-1))
 assert.equal(b.industry,1)
 assert.ok(D.vote(g)>D.vote(h))
 assert.ok(D.enterprise.lobby(g,1))
 const shift=b.shift
 step(g);assert.equal(b.shift,shift)
 assert.equal(b.industry,2)
 assert.equal(D.economic(g).lobby,0)
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 step(g,6);step(copy,6)
 assert.deepEqual(copy.bill,g.bill)
 assert.equal(b.industry,8)
 step(g);assert.equal(firm.last.lobby,0)
 assert.equal(b.industry,8)
 step(g,3);step(copy,4)
 assert.equal(g.bill,null)
 assert.deepEqual(copy.laws,g.laws)
 assert.equal(g.past.length,1)
 assert.equal(g.verdict.week,112)
}
{
 const g=opening(D,25),d=g.bill.delegates[0],r=g.foes[d.i]
 r.business.closed=1
 assert.equal(P.campaign(g,d),null)
 delete r.business.closed
 r.business.cash=1
 assert.equal(P.campaign(g,d),null)
 r.business.cash=1000
 g.bill.left=1
 const fee=P.campaign(g,d).fee
 step(g)
 assert.equal(g.bill,null)
 assert.equal(r.business.last.lobby,fee)
 assert.equal(d.work,1)
}
{
 for(const direction of [-1,1]){
  const g=opening(D,25)
  assert.ok(D.enterprise.lobby(g,direction))
  step(g,12)
  assert.equal(D.law(g,5),direction===1)
  const f=D.economic(g)
  assert.equal(f.compliance,direction===1?D.round((f.income-f.royalties)*.08):0)
  step(g)
  for(const {business:{last}} of g.foes)
   assert.equal(last.compliance,direction===1?D.round(last.sales*.08):0)
 }
}
console.log('Dynamic proposals, recess, recovery, shared laws, scrutiny, lobbying, saved hearings and votes passed')
