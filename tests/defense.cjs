const assert=require('node:assert/strict')
const D=require('../site/genesis'),{opening}=require('../site/checkpoints')
const film=require('../site/content/defense-epilogues')
const C=D.civilization,d=C.defense,A=D.IDEA
const load=g=>D.restore(JSON.parse(JSON.stringify(g)))
const trial=id=>opening(D,id)
function settle(g){
 for(let i=0;i<60&&!g.end;i++){
  const q=g.queue[0]
  if(!q)assert.ok(D.tick(g))
  else if(q.kind==='civil'&&!q.notice)return
  else assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
 }
 assert.ok(g.end)
}
{
 const g=trial(56),market=D.MARKET.GOVERNMENT
 assert.ok(!d.launch(g)&&D.factions.bid(g))
 assert.ok(!D.factions.bid(g))
 assert.ok(D.choose(g,2))
 assert.ok(!D.factions.contract(g)&&D.factions.bid(g))
 const before=D.economic(g).income
 assert.ok(D.choose(g,1))
 const {pay,cards}=D.factions.contract(g)
 assert.equal(D.economic(g).income,D.round(before+pay))
 assert.equal(D.factions.reserved(g),cards)
 assert.ok(!D.factions.bid(g))
 assert.equal(D.tree.plan(g,A.PEACE).reason,'巡防合同履行中')
 g.markets[market].share=0
 assert.equal(d.status(g).ready,false)
 const copy=load(g)
 for(let week=0;week<16;week++){
  while(copy.queue.length)assert.ok(D.choose(copy,0))
  assert.ok(!d.status(copy).mode)
  assert.ok(D.tick(copy))
 }
 assert.equal(d.status(copy).mode,'patrol')
 assert.deepEqual(copy.factions.stories.defense.receipt,{paid:pay*16,cards,week:g.week+15})
 assert.ok(!D.factions.contract(copy)&&!D.factions.bid(copy))
 assert.equal(D.factions.reserved(copy),0)
 assert.equal(copy.factions.journal.filter(e=>e.paid===pay*16).length,1)
 assert.ok(!d.launch(copy))
}
{
 const g=trial(56)
 g.ethos.active=[A.PEACE]
 assert.ok(D.factions.bid(g))
 assert.ok(!D.choose(g,1))
 assert.ok(D.choose(g,0))
 assert.equal(D.factions.contract(g).mode,'rescue')
}
{
 const g=trial(57)
 assert.ok(!D.handover(g,2)&&!D.handover(g,3))
 assert.ok(d.launch(g)&&!d.launch(g)&&!C.launch(g))
 const m=D.MARKET.GOVERNMENT,original=D.economic(g).outputs[m].sales
 assert.ok(original>0&&D.choose(g,2))
 assert.equal(D.economic(g).outputs[m].sales,D.round(original*.5))
 assert.ok(!D.adopt(g,A.AUTO_DEFENSE))
 assert.ok(!D.handover(g,4))
}
{
 const g=trial(40)
 assert.equal(g.queue[0].chapter,'audit')
 for(const [i,key] of [[2,'public'],[3,'sealed']]){
  const copy=load(g)
  assert.ok(D.choose(copy,i))
  assert.equal(load(copy).factions.stories.logistics.evidence,key)
 }
}
const endings=new Set()
let paths=0
function walk(g){
 if(g.end){
  assert.equal(g.week-g.civil.final.start,12)
  assert.equal(g.civil.final.choices.length,3)
  const saved=load(g)
  const ep=film(saved)
  assert.equal(ep.shots.length,2)
  assert.ok(ep.records.some(text=>text.includes('启动时的防务方针')))
  assert.doesNotMatch(JSON.stringify(ep),/undefined|NaN/)
  assert.ok(saved.civil.final.backing.some(r=>r.id==='security'&&Number.isFinite(r.from)))
  assert.deepEqual(film(g),ep)
  assert.ok(!D.tick(saved))
  assert.ok(!D.choose(saved,0))
  paths++
  endings.add(ep.key)
  return
 }
 const f=g.civil.final,act=f.choices.length
 assert.equal(g.week-f.start,d.timeline[act])
 const before=JSON.stringify(g),options=C.scene(g).options
 assert.equal(JSON.stringify(g),before)
 assert.ok(options.length<=3&&options.filter(o=>!o.why).length>=2)
 if(act===2)assert.equal(new Set(options.map(o=>o.outcome)).size,options.length)
 for(const [k,o] of options.entries()){
  const copy=load(g),cash=copy.cash
  if(o.why){
   const snap=JSON.stringify(copy)
   assert.ok(!D.choose(copy,k))
   assert.equal(JSON.stringify(copy),snap)
   continue
  }
  assert.ok(D.choose(copy,k))
  assert.equal(copy.cash,D.round(cash-(o.cost||0)))
  assert.ok(!D.choose(copy,k))
  assert.equal(copy.civil.final.choices.at(-1).id,o.id)
  settle(copy)
  walk(copy)
 }
}
for(const id of [57,58,59,60,61]){
 const g=trial(id)
 if(id===57)assert.ok(d.launch(g))
 walk(g)
}
const care=trial(58)
care.civil.final.assets.aim=1
walk(care)
for(const key of ['machine','watchdog','refuge','pax','lab','deep','maintenance','seized','compact'])assert.ok(endings.has(key),key)
console.log('Defense contracts, handover, save/reload and '+paths+' paths, '+endings.size+' outcomes passed')

// Last-order trial slots reach all nine outcomes through normal settlement.
const routes=new Set()
for(let id=86;id<=92;id++){
 const start=trial(id)
 assert.equal(start.queue[0].act,2)
 const f=start.civil.final
 assert.equal(start.week-f.start,8)
 for(const [i,option] of d.scene(start).options.entries()){
  const g=load(start)
  assert.ok(D.choose(g,i))
  settle(g)
  const ep=film(g)
  assert.equal(ep.key,option.outcome)
  routes.add(ep.key)
  assert.ok(g.civil.final.backing.some(r=>r.id==='security'))
  if(id===89&&ep.key==='watchdog')assert.match(ep.shots[0][2],/封存的货单/)
  if(id===87&&ep.key==='machine')assert.match(ep.shots[0][2],/买断供应合同/)
  if(id===92&&ep.key==='watchdog')assert.match(ep.shots[0][2],/和平主义/)
  // Subsequent changes to current relations cannot rewrite the signed deal.
  D.factions.record(g,{week:g.week,label:'事后',type:'lasting',changes:{security:-100}})
  assert.deepEqual(film(g),ep)
  delete g.civil.final.backing
  delete g.civil.final.assets.ideas
  assert.doesNotMatch(JSON.stringify(film(g)),/undefined|NaN/)
 }
}
assert.deepEqual(routes,endings)
