// node tests/capital.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
// This fixture needs a settled cap table without moving markets or the clock.
function invest(g,i){
 const o=D.offers(g)[i]
 if(!o)return false
 g.queue.unshift({kind:'founding'})
 return D.choose(g,i)
}
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b)
function fund(g,i=0){
 const offers=D.offers(g)
 assert.equal(new Set(offers.map(o=>o.firm)).size,3)
 assert.equal(new Set(offers.map(o=>o.person[0])).size,3)
 assert.equal(new Set(offers.map(o=>o.share)).size,3)
 const o=offers[i],{cash,spent,rev}=g,owner=D.ownership(g)
 assert.ok(invest(g,i))
 assert.equal(g.cash,D.round(cash+o.amount))
 assert.equal(g.spent,spent)
 assert.equal(g.rev,rev)
 close(D.ownership(g),owner*(1-o.share))
 const {k}=g.capital.stakes.at(-1)
 assert.deepEqual(g.candidates[k],o.person)
 assert.deepEqual(g.partners[k],[o.terms[0],0,0,o.terms[3]])
 assert.ok(!D.raise(g,o.firm))
 return k
}
for(let n=0;n<30;n++){
 const g=D.fresh(n),before=structuredClone(g)
 const a=D.offers(g)
 assert.deepEqual(g,before)
 assert.deepEqual(a,D.offers(reload(g)))
 g.week=14
 assert.notDeepEqual(a,D.offers(g))
 const value=D.valuation(g).value
 g.skills[0]=90
 assert.ok(D.valuation(g).value>value)
 g.lines[0].lv=2
 g.markets[0].share=50
 D.restore(g)
 const income=D.economic(g).income
 assert.ok(income>0)
 for(let i=0;i<3;i++)fund(g,(n+i)%3)
 assert.deepEqual(D.offers(g),[])
 assert.equal(D.economic(g).income,income)
 assert.equal(D.oversight(g),3)
 assert.equal(D.founders(g).length,0)
 assert.deepEqual(reload(g),g)
}
{
 const g=D.fresh(44)
 const k=fund(g,1)
 const stake=D.investor(g,k)
 assert.equal(D.quitChance(g,k),0)
 assert.ok(!D.leave(g,k))
 assert.ok(D.assign(g,5,k))
 assert.ok(D.start(g,5,2,3))
 const next=fund(g,2)
 const other=D.investor(g,next).share
 close(stake.share,D.offers(D.fresh(44))[1].share*(1-other))
 g.week+=12
 assert.equal(D.repurchase(g,k).left,1)
 assert.ok(!D.buyback(g,k))
 g.week++
 g.cash=0
 const before=structuredClone(g)
 assert.equal(D.repurchase(g,k).why,'资金不足')
 assert.ok(!D.buyback(g,k))
 assert.deepEqual(g,before)
 g.cash=1000
 const q=D.repurchase(g,k),spent=g.spent
 assert.equal(q.price,D.round(q.value*stake.share*(1+stake.premium/100)))
 assert.ok(D.buyback(g,k))
 close(D.ownership(g),q.after)
 close(D.investor(g,next).share,other/(1-stake.share))
 assert.equal(g.cash,D.round(1000-q.price))
 assert.equal(g.spent,spent)
 assert.ok(!D.buyback(g,k))
 assert.equal(g.lines[0].lead,-1)
 assert.ok(g.lines[0].run)
 assert.ok(!g.team.includes(k)&&!g.morale[k])
 assert.ok(D.available(g).includes(k))
 assert.deepEqual(reload(g),g)
 assert.ok(D.hire(g,k))
 assert.ok(g.partners[k][2]>0)
 assert.equal(g.cash,D.round(1000-q.price-stake.fee))
 assert.ok(D.founders(g).includes(k))
 assert.equal(D.offers(g).length,3)
}
{
 const g=D.fresh(13)
 for(let j=0;j<3;j++)fund(g)
 for(const k of [...g.pool])assert.ok(D.hire(g,k))
 for(let i=0;i<3;i++)assert.ok(D.tick(g))
 assert.ok(D.hire(g,g.pool[0]))
 assert.equal(g.team.length,9)
 assert.equal(D.founders(g).length,6)
 assert.deepEqual(reload(g),g)
}
{
 const g=D.fresh(2)
 for(let i=0;i<3;i++)fund(g)
 g.stage=2
 for(const k of g.team)g.morale[k].value=0
 assert.ok(D.ownership(g)<.5)
 assert.ok(!D.boardVote(g,'self').passed)
 assert.ok(!D.permit(g,0)&&!D.permit(g,1))
 assert.ok(D.permit(g,3))
 g.queue.push({kind:'ask',id:0})
 assert.ok(!D.choose(g,0))
 assert.ok(D.choose(g,1))
 g.support=100;g.skills.fill(100);g.unemployment=3
 g.markets[0].share=65;g.lines[0].lv=4
 for(const k of g.team)g.morale[k].value=75
 assert.ok(D.shareholderVote(g).passed)
 assert.ok(D.permit(g,0))
 assert.equal(D.permit(g,1),!D.gov.binding(g,'staff'))
 for(const k of g.team)g.morale[k].value=20
 assert.ok(D.permit(g,0))
 if(g.rights[1])assert.ok(D.permit(g,1))
 assert.ok(!g.rights[0]&&!g.rights[1])
}
{
 const g=D.fresh(32)
 g.cash=-10;g.queue.push({kind:'event',id:0})
 D.checkEnd(g);D.checkEnd(g)
 assert.deepEqual(g.queue.map(q=>q.kind),['bridge','event'])
 const [offer]=D.offers(g)
 assert.ok(!D.tick(g)&&!D.raise(g,offer.firm))
 assert.deepEqual(reload(g),g)
 const declined=structuredClone(g)
 assert.ok(D.choose(declined,3))
 assert.equal(declined.end,'broke')
 assert.ok(D.choose(g,0))
 assert.equal(g.cash,D.round(offer.amount-10))
 assert.equal(g.queue.length,1)
 assert.equal(g.queue[0].kind,'event')
 assert.ok(D.choose(g,1))
 assert.ok(D.tick(g))
 const crisis=D.fresh(23)
 crisis.cash=-1000
 D.checkEnd(crisis)
 for(let j=0;j<3&&!crisis.end;j++)assert.ok(D.choose(crisis,0))
 assert.equal(crisis.end,'broke')
}
for(let loan=0;loan<=3;loan++){
 const g=D.fresh(41)
 assert.ok(D.assign(g,0,g.pool[0]))
 const {cash}=g
 delete g.capital;g.loan=loan
 const migrated=reload(g)
 assert.equal(migrated.cash,cash)
 assert.equal(migrated.capital.stakes.length,loan)
 assert.equal(migrated.labs[0].lead,g.labs[0].lead)
 close(D.ownership(migrated),1-loan*.1)
 for(const {k} of migrated.capital.stakes)assert.equal(D.repurchase(migrated,k).left,0)
 assert.deepEqual(reload(migrated),migrated)
}
console.log('Equity offers, dilution, director seats, buyback, voting, emergencies and migration passed')
{
 const start=D.founding(303)
 const bids=D.offers(start)
 assert.equal(start.cash,240)
 assert.equal(start.team.length,0)
 assert.equal(start.queue[0].kind,'founding')
 assert.ok(!D.tick(start)&&!D.raise(start,bids[0].firm))
 assert.ok(!D.choose(start,4))
 assert.deepEqual(reload(start),start)
 for(const i of [0,1,2,3]){
  const g=reload(start)
  assert.ok(D.choose(g,i))
  assert.ok(!D.choose(g,i))
  assert.equal(g.week,1)
  assert.equal(g.queue.length,0)
  assert.equal(g.cash,D.round(start.cash+(bids[i]?.amount||0)))
  assert.equal(g.rev,0)
  assert.equal(g.capital.round,i===3?0:1)
  assert.deepEqual(reload(g),g)
  if(i===3){
   assert.equal(g.team.length,0)
   assert.equal(D.ownership(g),1)
   assert.ok(D.raise(g,bids[1].firm))
  }else{
   assert.deepEqual(g.candidates[g.team[0]],bids[i].person)
   assert.equal(D.ownership(g),1-bids[i].share)
   assert.equal(D.repurchase(g,g.team[0]).left,13)
   assert.equal(D.founders(g).length,0)
  }
  assert.ok(D.tick(g))
 }
}
console.log('Founding, solo, three angel offers, reloading and later fundraising passed')
