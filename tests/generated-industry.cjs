const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const world=require('../site/systems/industry.js')
const {opening}=require('../site/checkpoints.js')
const axes=[[0,1],[2,3],[4,5],...D.tree.issues.map(n=>n.choices)]
const tick=g=>{
 while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
 assert.ok(D.tick(g))
}
const populations=new Set(),specialties=new Set()
for(let seed=1;seed<=300;seed++){
 const firms=world.generate(seed)
 for(const select of [f=>f.profile.logo,f=>f.profile.brand[0],f=>f.profile.brand[1]]){
  assert.equal(new Set(firms.map(select)).size,6)
 }
 assert.ok(new Set(firms.map(r=>r.profile.brand[2])).size>=4)
 for(const r of firms){
  assert.ok([1,2].includes(r.ethos.active.length))
  assert.ok(r.profile.goals.every(key=>D.owner[key]&&!D.nonCommercial(D.owner[key].id)))
  const [,,style,home]=r.profile.brand
  if(style==='数字娱乐')assert.equal(home,D.MARKET.ENTERTAINMENT)
  if(style==='企业服务')assert.equal(home,D.MARKET.INDUSTRY)
  if(style==='国防科技')assert.equal(home,D.MARKET.GOVERNMENT)
  specialties.add(style)
 }
 populations.add(firms.map(r=>r.profile.brand[2]).sort().join())
}
assert.equal(specialties.size,9)
assert.ok(populations.size>100)
{
 const g=D.founding(295)
 assert.deepEqual(g.foes,D.founding(295).foes)
 assert.notDeepEqual(g.foes,D.founding(296).foes)
 const original=g.foes.map(r=>r.profile.brand[0])
 for(let i=0;i<6;i++)assert.equal(D.firmName(g,i+1),original[i])
 g.cash=1e6
 for(let w=0;w<41;w++)tick(g)
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 for(let w=0;w<50;w++){tick(g);tick(copy)}
 assert.deepEqual(copy.foes,g.foes)
 for(const r of copy.foes){
  assert.ok(r.ethos.history.length>0)
  for(const axis of axes)assert.ok(axis.filter(k=>D.tree.has(r,k)).length<=1)
  const {history}=r.ethos
  assert.ok(history.every((h,i)=>h.reason&&(!i||h.week>=history[i-1].week+6)))
 }
}
// Isolate policy from skill, cash, competition and timing.
{
 const g=D.fresh(7),r=g.foes[0]
 r.ethos.active=[4]
 const lab=D.rivalRate(g,r)
 r.ethos.active=[5]
 assert.ok(D.rivalRate(g,r)<lab)
 g.ethos={active:[5]}
 r.portfolio=[]
 const stance=()=>D.pricing.stance(g,0,D.economic(g).outputs)
 assert.equal(stance().mood,'友好')
 r.ethos.active=[4]
 assert.notEqual(stance().mood,'友好')
 r.skills.fill(95);g.lines[0].lv=1
 const purchases=()=>D.cooperation.options(g,0).filter(t=>t.kind==='buy')
 assert.ok(purchases().length)
 r.ethos.active=[3,11]
 assert.equal(purchases().length,0)
}
{
 const g=D.fresh(11),r=g.foes[0]
 g.nextBill=1;g.unemployment=13
 r.portfolio=[{id:D.PRODUCT.CODE,lv:1}]
 function vote(choices){
  g.bill=null;r.ethos.active=choices
  D.parliament.begin(g)
  assert.equal(g.bill.id,3)
  return g.bill.delegates.find(d=>d.i===0)
 }
 assert.equal(vote([1,5]).dir,-1)
 assert.equal(vote([0,4,8]).dir,1)
 assert.match(vote([0,4,8]).why,/理念优先/)
 r.business.cash=1
 assert.equal(vote([0,4,8]).dir,-1)
}
// Fixed training cases have the original identities. A new random trial
// simulates a live industry, with no changes to the main save.
assert.equal(opening(D,25).foes[0].profile.brand[0],'顶峰实验室')
const demo=opening(D,32)
assert.equal(demo.week,67)
assert.ok(demo.foes.every(r=>r.profile.logo&&r.ethos.history.length))
console.log('Generated competitors, policy tradeoffs, diplomatic access, votes and save replay passed')
