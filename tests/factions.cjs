const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening}=require('../site/checkpoints')
const F=D.factions
const demo=id=>opening(D,id)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const party=(g,id)=>F.overview(g).find(p=>p.id===id)
function drain(g){
 while(g.queue.length&&g.queue[0].kind!=='outreach')assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
}
function wait(g,n){
 for(let i=0;i<n;i++){
  drain(g)
  assert.ok(D.tick(g),'Unexpected stop at '+g.week+' '+JSON.stringify(g.queue))
  const rows=F.overview(g)
  assert.equal(rows.reduce((a,p)=>a+p.weight,0),100)
  assert.ok(rows.every(p=>p.score>=-100&&p.score<=100))
 }
 drain(g)
}
function answer(g,chapter,n){
 assert.equal(g.queue[0]?.chapter,chapter)
 assert.ok(!D.tick(g))
 const before=structuredClone(g)
 F.describe(g)
 assert.ok(!D.choose(g,27))
 assert.deepEqual(g,before)
 assert.ok(D.choose(g,n))
}
{
 const g=D.fresh(55)
 assert.ok(!F.visible(g))
 g.race[1]={firms:[0],week:55}
 assert.ok(F.visible(g))
 F.weekly(g)
 const old=party(g,'labour').weight
 g.unemployment=36
 assert.ok(party(g,'labour').weight>old)
 const safety=party(g,'safety').weight
 g.company.protocol='auto'
 assert.ok(party(g,'safety').weight>safety)
 g.rights[0]=true
 F.weekly(g)
 const n=party(g,'safety').score
 for(let i=0;i<10;i++){g.week++;F.weekly(g)}
 assert.equal(party(g,'safety').score,n)
 g.rights[0]=false;F.weekly(g)
 assert.equal(party(g,'safety').score,n+20)
 assert.ok(party(g,'safety').records.some(r=>r.end&&r.value===0))
 assert.equal(g.queue.length,0)
}
{
 const g=demo(39)
 assert.equal(F.overview(g).length,6)
 const net=D.economic(g).net
 assert.ok(net<0)
 answer(g,'offer',0)
 assert.ok(!F.answer(g,0))
 assert.equal(D.allocation(g).cards,28)
 assert.equal(D.economic(g).load.contract,12)
 assert.equal(D.economic(g).net,D.round(net+12))
 assert.ok(D.economic(g).net>0)
 wait(g,19)
 const h=reload(g)
 wait(h,1)
 assert.equal(F.contract(h).received,240)
 assert.equal(F.contract(h).left,32)
 answer(h,'audit',0)
 assert.equal(F.reserved(h),6)
 wait(h,32)
 assert.equal(F.reserved(h),0)
 assert.equal(h.factions.journal[0].paid,432)
 answer(h,'delivery',0)
 wait(h,4)
 answer(h,'tender',0)
 wait(h,26)
 assert.equal(F.reserved(h),0)
 assert.equal(h.factions.journal[0].paid,390)
 assert.equal(h.factions.stories.logistics.chapter,null)
}
{
 const g=demo(39)
 answer(g,'offer',1)
 wait(g,52)
 assert.equal(g.factions.journal[0].paid,312)
 answer(g,'delivery',0)
 g.factions.records.push({week:g.week,type:'lasting',changes:{security:-90},label:'test'})
 wait(g,4)
 assert.equal(g.factions.stories.logistics.chapter,null)
 assert.equal(g.queue.length,0)
}
{
 const g=demo(39)
 answer(g,'offer',2)
 wait(g,60)
 assert.ok(!F.contract(g))
 assert.equal(g.factions.journal.length,1)
}
{
 const g=demo(39)
 g.cards=5;g.cloud=5
 assert.equal(F.describe(g).options[0].extra,7)
 answer(g,'offer',0)
 assert.equal(D.allocation(g).cards,0)
 assert.equal(g.cloud,12)
 assert.ok(!D.capacity.lease(g,-1))
 wait(g,20)
 answer(g,'audit',1)
 assert.equal(D.economic(g).contractPay,0)
 assert.equal(g.cloud,12)
 assert.ok(D.capacity.lease(g,-7))
 wait(g,8)
 answer(g,'notice',0)
}
{
 const g=reload(demo(40))
 answer(g,'audit',2)
 assert.equal(g.factions.journal[0].paid,240)
 assert.equal(F.reserved(g),0)
 assert.ok(party(g,'security').score<=-50)
 assert.ok(party(g,'civic').score>20)
 wait(g,8)
 assert.equal(F.describe(g).group.id,'civic')
 answer(g,'testimony',0)
 g.week+=110
 assert.equal(party(g,'security').score,-65)
 assert.equal(party(g,'civic').score,38)
}
{
 const g=demo(40)
 const k=g.team[0]
 g.partners[k][3]=['人道主义者']
 const mood=g.morale[k].value
 answer(g,'audit',3)
 assert.equal(g.morale[k].value,mood-12)
 wait(g,32)
 assert.equal(g.factions.journal[0].paid,624)
 const copy=reload(g)
 answer(copy,'leak',1)
 wait(copy,4)
 answer(copy,'tender',1)
 const h=demo(41),cash=h.cash
 const fine=D.factions.describe(h).options[0].cash
 assert.ok(fine < -80)
 answer(h,'leak',0)
 assert.equal(h.cash,D.round(cash+fine))
 assert.equal(h.factions.stories.logistics.chapter,null)
}
console.log('Six factions, history, branching decisions, invoices, expiry, disclosure, lease and reload passed')
