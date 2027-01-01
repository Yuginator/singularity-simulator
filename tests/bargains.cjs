// Exercise actual checkpoints, not just a list of hand-picked terminal orders.
const assert=require('node:assert/strict')
const D=require('../site/genesis'),C=D.civilization
const {opening}=require('../site/checkpoints')
const trials=require('../site/content/trials')
const restore=g=>D.restore(JSON.parse(JSON.stringify(g)))
const active=g=>C.scene(g).options.filter(o=>!o.why)
function check(g){
 const choices=C.scene(g).options
 assert.ok(choices.length<=3)
 assert.ok(active(g).length>=2)
 assert.equal(new Set(choices.map(o=>o.id)).size,choices.length)
}
function choose(g,id){
 const k=C.scene(g).options.findIndex(o=>o.id===id)
 assert.ok(k>=0&&D.choose(g,k),id)
 for(let i=0;i<50&&!g.end;i++){
  if(!g.queue.length)assert.ok(D.tick(g))
  else if(g.queue[0].kind==='civil')break
  else assert.ok(D.choose(g,0))
 }
 return g
}
let routes=0
const slots=new Set()
for(const slug of ['factory-trust','supply-deal','backup-fleet','priority-call','old-orders','recall','off-grid']){
 const {id}=trials.find(slug),g=opening(D,id)
 slots.add(trials.storageKey(id))
 assert.equal(g.civil.final.choices.length,1)
 assert.equal(g.civil.final.testimony.rounds.length,3)
 check(g)
 const endings=new Set()
 for(const deal of active(g)){
  const h=restore(choose(restore(g),deal.id))
  check(h)
  assert.equal(h.civil.final.choices[1].id,deal.id)
  const options=active(h)
  const set=options.map(o=>o.outcome).sort().join()
  assert.ok(!endings.has(set),slug+' has interchangeable deals: '+set)
  endings.add(set)
  for(const o of options){
   const final=choose(restore(h),o.id)
   assert.equal(final.civil.final.result.kind,o.outcome)
   assert.equal(final.week-final.civil.final.start,12)
   assert.ok(final.end)
   routes++
  }
 }
}
assert.equal(slots.size,7)
// A guarantee must cost real money exactly once. A challenger can use the
// paid amount toward the buyout only after the rival's motion fails.
{
 const g=opening(D,70),cost=active(g).find(o=>o.id==='pledge').cost
 const a=choose(restore(g),'speak'),b=choose(restore(g),'pledge')
 const price=x=>active(x).find(o=>o.id==='buyout').cost
 assert.equal(price(a),price(b)+cost)
 assert.equal(b.civil.final.choices[1].cost,cost)
}
{
 const g=opening(D,69)
 g.cash=0
 g.team.forEach(k=>g.morale[k].value=0)
 check(g)
 assert.ok(!active(g).some(o=>o.id==='pledge'||o.id==='witness'))
 g.factions.records.push({type:'lasting',week:g.week,changes:Object.fromEntries(D.factions.groups.map(r=>[r.id,-200]))})
 check(g)
 assert.ok(active(g).some(o=>o.id==='release'))
}
console.log('Seven unique trial slots and '+routes+' second-act branches verified')
// Synthetic decision snapshots, separate from the real 12-week playthroughs.
// Compare the attainable outcome sets at the same verdict, even when the
// treasury is empty or every bloc except one has become hostile.
let snapshots=0
for(const trial of trials.entries.filter(t=>t.bargain)){
 const base=opening(D,trial.id)
 for(const cash of [0,4000000])for(const score of [-200,0,200])for(const available of [false,true])for(const selected of D.factions.groups){
  const g=structuredClone(base),f=g.civil.final,defense=C.defense.active(g)
  g.cash=cash
  const changes=Object.fromEntries(D.factions.groups.map(r=>[r.id,r===selected?score:-score]))
  g.factions.records.push({type:'lasting',week:g.week,changes})
  if(defense)Object.assign(f.assets,{self:available?8000:0,fab:available,evidence:selected.id==='research'?'public':f.assets.evidence})
  else f.assets.bid=available
  check(g)
  snapshots++
  const results=new Set()
  for(const deal of active(g)){
   const x=structuredClone(g)
   x.civil.final.choices.push(deal)
   if(!defense)x.civil.final.vote={yes:available?53:46,passed:available}
   check(x)
   snapshots++
   const outcomes=active(x).map(o=>o.outcome)
   assert.equal(new Set(outcomes).size,outcomes.length)
   const signature=outcomes.sort().join()
   assert.ok(!results.has(signature),[trial.slug,deal.id,cash,score,available,selected.id,signature].join(' '))
   results.add(signature)
  }
 }
}
console.log(snapshots+' synthetic offer and verdict snapshots verified')
