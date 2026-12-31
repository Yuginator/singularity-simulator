const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const P=D.parliament,L=D.council,F=D.factions,H=D.hearing
const start=i=>require('../site/checkpoints.js').opening(D,i)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function step(g,n){
 for(let i=0;i<n;i++){
  while(g.queue.length)assert([0,1,2,3].some(k=>D.choose(g,k)))
  assert(D.tick(g))
 }
}
{
 const g=start(42)
 const original=structuredClone(g)
 assert(P.proposals(g).length)
 assert(!P.propose(g,3,0))
 assert.deepEqual(g,original)
 assert(P.propose(g,3,3))
 assert(!P.propose(g,3,3))
 assert.equal(g.bill.source,'player')
 const before=JSON.stringify(g)
 const {rows,yes}=P.ballot(g)
 assert.equal(rows.reduce((s,r)=>s+r.total,0),100)
 assert.equal(yes,P.vote(g))
 assert.equal(JSON.stringify(g),before)
 const cards=D.allocation(g).cards
 assert(L.sign(g,1))
 assert(!L.sign(g,1)&&!L.sign(g,5))
 assert.equal(D.allocation(g).cards,cards)
 const b=g.bill,d=b.deals[0]
 const failed=reload(g)
 P.close(failed,false)
 assert.equal(F.reserved(failed),0)
 assert.equal(L.active(failed).length,0)
 P.close(g,true)
 assert.equal(D.allocation(g).cards,cards-d.cards)
 L.settle(g,b,true);P.close(g,true)
 assert.equal(g.pledges.length,1)
 assert.equal(g.past.length,1)
 assert(!D.capacity.lease({...g,cloud:g.cards},-g.cards))
 const h=reload(g)
 h.week=d.due
 L.weekly(h,D.economic(h))
 assert.equal(F.reserved(h),0)
 assert.equal(h.pledges[0].status,'kept')
 const count=h.factions.records.length
 L.weekly(h,D.economic(h))
 assert.equal(h.factions.records.length,count)
}
{
 const g=start(43)
 assert.equal(g.bill.source,'faction')
 F.record(g,{week:g.week,type:'lasting',changes:{research:100},label:'test'})
 assert.equal(P.ballot(g).rows[1].dir,-2)
 assert(!L.sign(g,1))
 for(const i of [0,2,3,5])assert(L.sign(g,i))
 assert(!P.speak(g,-1))
 const p=g.bill.deals.find(d=>d.kind==='license')
 const copy=reload(g)
 copy.foes[p.firm].hardware={H2:copy.week}
 P.close(copy,true)
 assert(!copy.pledges.some(x=>x.kind==='license'))
 assert(!copy.factions.records.some(r=>r.label.includes('失约')))
 P.close(g,true)
 assert.equal(g.foes[p.firm].chipUntil,p.due+1)
 assert.equal(D.capacity.production(g).output,36)
 assert.equal(g.rights[D.POWER.SELF],false)
 assert.equal(g.lines[D.PRODUCT.CODE].price,0)
 const broken=reload(g)
 assert(D.capacity.toggleFab(broken))
 step(broken,1)
 assert.equal(broken.pledges.find(d=>d.kind==='chips').status,'broken')
 assert(broken.factions.records.some(r=>r.changes.security===-35&&r.type==='lasting'))
 step(g,25)
 assert.equal(g.lines[D.PRODUCT.CODE].price,3)
 assert(g.pledges.every(d=>d.status==='kept'))
 assert.equal(D.capacity.production(g).output,48)
}
{
 const g=start(44)
 assert(!D.tick(g)&&!D.choose(g,9))
 P.begin(g)
 assert.equal(g.queue.length,1)
 assert(D.choose(g,2))
 assert(!P.speak(g,1))
 assert(!L.sign(g,1))
 step(g,12)
 assert.equal(g.past.length,1)
 assert.equal(g.past[0][1],g.verdict.yes>=51)
 assert(g.debated.jobs)
}
{
 const g=D.fresh(58)
 g.race[1]={week:10,firms:[1]}
 g.week=18
 P.begin(g)
 assert.equal(g.queue[0].kind,'statement')
 assert(D.choose(g,1))
 P.close(g,true)
 g.week+=12;g.breachWarning=true
 P.begin(g)
 assert.equal(g.bill.id,6)
 assert(D.choose(g,0))
 assert(g.debated.agi&&g.debated.incident)
}
{
 const g=start(38)
 assert(D.choose(g,0))
 assert(L.sign(g,5))
 assert(H.action(g,'position',3))
 assert.equal(g.hearing.deals.length,0)
 assert.equal(H.ballot(g).rows.length,6)
 assert(L.offer(g,H.ballot(g).rows[5])?.kind!=='chips')
}
{
 const g=D.fresh(2023)
 const small=D.enterprise.eventCash(g,-10)
 g.capital.sales=[10000,10000,10000,10000]
 assert(D.enterprise.eventCash(g,-10)<small*50)
 assert.equal(D.enterprise.eventCash(g,-10),-D.enterprise.eventCash(g,10))
 g.laws=[6]
 assert.equal(P.fees(g,10000,60),250)
 assert.equal(P.fees(g,10000,59),0)
}
console.log('Three sources, five exchange types, seat count, non-negotiable interests, save/load, breaches and money scale passed')
