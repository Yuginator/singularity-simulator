// node tests/values.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),V=D.tree
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function ready(){
 const g=D.fresh(77,true)
 Object.assign(g,{cash:20000,week:145,stage:2,skills:[72,72,72,72,85],cards:120,people:33,
  nextTalk:199,nextEvent:199,nextBill:199,request:199})
 D.discover(g,true)
 return g
}
function take(g,...ids){
 for(const id of ids){
  assert.ok(D.adopt(g,id),id+' '+V.plan(g,id).reason)
  assert.equal(V.has(g,id),true)
  assert.equal(D.adopt(g,id),false)
 }
}
const demo=()=>require('../site/checkpoints.js').opening(D,27)
const reveal=g=>V.discover(g,()=>{})
assert.equal(V.nodes.length,28)
{
 const g=D.fresh(5)
 assert.ok(!V.available(g)&&!D.adopt(g,4))
 g.week=5
 g.skills[0]=g.skills[1]=30
 assert.equal(V.pending(g),3)
 take(g,4,2,0)
 assert.equal(V.pending(g),0)
 assert.equal(g.week,5)
 assert.ok(!('spent' in g.ethos))
 g.ethos.spent=99
 const copy=reload(g)
 assert.ok(!('spent' in copy.ethos))
 assert.deepEqual(V.active(copy),[4,2,0])
 take(copy,5)
 assert.equal(copy.amend,18)
 assert.ok(!D.adopt(copy,3))
}
assert.equal(V.issues.length,11)
for(const group of [0,1,2]){
 assert.equal(V.nodes.filter(n=>n.group===group&&!n.issue).length,2)
}
{
 const g=D.fresh(5)
 assert.ok(!D.adopt(g,0))
 for(let i=0;i<4;i++)assert.ok(D.tick(g))
 assert.equal(V.pending(g),1)
 assert.ok(V.available(g))
 assert.ok(!D.adopt(g,0))
 g.skills[0]=g.skills[1]=30
 take(g,0)
 g.week=40
 for(let id=6;id<V.nodes.length;id++)assert.ok(!D.adopt(g,id))
 g.stage=1;reveal(g)
 assert.ok(!D.adopt(g,7))
 g.labs[4].lv=1;reveal(g)
 const first=structuredClone(g.ethos.issues.limits)
 g.week++;g.skills[4]=72;reveal(g)
 assert.deepEqual(g.ethos.issues.limits,first)
 take(g,7)
 assert.ok(!D.adopt(g,12))
 g.lines[2].lv=2;g.lines[D.PRODUCT.NEURAL].lv=1;reveal(g)
 take(g,12)
 assert.deepEqual(V.active(reload(g)),[0,7,12])
}
{
 const g=ready()
 take(g,1,2,4)
 reveal(g)
 take(g,9)
 assert.ok(D.setPlan(g,[],100,10,3))
 const cash=g.cash
 take(g,7)
 assert.equal(g.plan.focus,0)
 assert.deepEqual(V.active(g),[1,2,4,7])
 assert.equal(g.cash,cash-8)
 assert.ok(!D.adopt(g,3))
 g.week+=13
 take(g,3)
 assert.deepEqual(V.active(g),[1,4,7,3])
}
{
 // A safety stop pauses only frontier work. Paid jobs resume for free.
 const g=ready()
 g.rights[0]=true
 assert.ok(D.start(g,0,6,12))
 g.labs[0].p=.45
 const paid=g.books.lines[0].opening
 g.skills[4]=72
 take(g,0);reveal(g);take(g,7)
 assert.ok(D.halted(g))
 assert.equal(D.allocation(g).cards,g.cards)
 assert.ok(g.labs[0].interrupted)
 assert.equal(D.researchBill(g,0),0)
 assert.ok(!D.start(g,1,6,12))
 assert.ok(D.setSafety(g,14))
 assert.ok(D.start(g,5,2,3))
 g.labs[4].p=.99
 const r=g.foes[0],gen=r.gen
 r.next=g.week-1;r.pity=100
 assert.ok(D.tick(g))
 assert.equal(r.gen,gen+1) // Our own charter cannot freeze another firm.
 assert.equal(g.labs[0].p,.45)
 assert.ok(g.lines[0].p>0)
 assert.equal(g.rec,0)
 for(let j=0;j<20&&D.halted(g);j++){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
 }
 assert.ok(!D.halted(g))
 assert.ok(D.tick(g))
 assert.ok(r.gen>gen||r.failures>0)
 assert.ok(g.labs[0].p>.45)
 assert.equal(g.books.lines[0].opening,paid)
}
{
 const open=ready(),closed=ready()
 for(const g of [open,closed]){
  g.lines[0].lv=2
  // Isolate the open-weight benefit on a successful release.
  for(const r of g.foes){r.gen=3;r.next=g.week-1;r.pity=100}
 }
 take(open,2);take(closed,3);reveal(open);reveal(closed);take(open,10);take(closed,11)
 assert.ok(D.economic(open).growth[0]>D.economic(closed).growth[0])
 assert.ok(V.mod(closed,'guard')>0)
 assert.ok(D.tick(open)&&D.tick(closed))
 for(const i of [1,5])assert.ok(open.foes[i].power>closed.foes[i].power)
 assert.equal(D.echoes(open),6)
 assert.equal(D.echoes(closed),0)
 const copy=reload(open)
 copy.foes.forEach(r=>delete r.inherited)
 assert.ok(D.economic(open).growth[0]>D.economic(copy).growth[0])
}
{
 const sci=ready(),sales=ready()
 take(sci,1,4);take(sales,1,5)
 reveal(sci);take(sci,9)
 assert.ok(D.speed(sci,0)>D.speed(sales,0))
 assert.ok(D.speed(sci,5)<D.speed(sales,5))
 assert.ok(D.improvement(sci)>D.improvement(sales))
 assert.ok(!D.setPlan(sales,[],100,10,3))
}
{
 const g=demo()
 g.lines[2].reprice=g.week+3
 const pending=structuredClone(g)
 assert.ok(!D.adopt(g,8))
 assert.deepEqual(g,pending)
 g.week+=3
 take(g,8)
 assert.equal(g.lines[2].price,0)
 assert.equal(D.pricing.wait(g,g.lines[2]),4)
 g.week+=8
 assert.equal(D.enterprise.draw(g).id,'nightSchool')
 assert.notEqual(D.enterprise.draw(reload(g))?.id,'nightSchool')
 take(g,6)
 assert.equal(g.lines[2].price,3)
}
{
 const g=demo()
 g.foes[0].deal={kind:'sell',until:g.week+3}
 take(g,11)
 assert.ok(g.foes[0].deal)
 assert.match(D.cooperation.renewal(g,0),/停止/)
}
{
 const g=demo()
 g.morale[0].value=g.morale[1].value=70
 take(g,13)
 assert.deepEqual(V.linkedPeople(g,13),[0,2])
 assert.equal(g.morale[0].value,80)
 assert.equal(g.morale[1].value,60)
 const copy=reload(g)
 assert.deepEqual(copy.morale[1].history,g.morale[1].history)
 assert.ok(!D.adopt(copy,13))
 assert.equal(copy.morale[1].value,60)
 const solo=demo()
 for(const run of [solo,copy]){
  run.rights[0]=true;run.rec=D.cycle(run)-1
  const before=run.skills.slice(0,4)
  assert.ok(D.tick(run))
  assert.equal(before.filter((v,i)=>v<run.skills[i]).length,run===copy?2:1)
 }
 assert.ok(copy.control<solo.control)
 assert.equal(D.enterprise.draw(copy).id,'dream')
}
{
 const g=demo()
 g.partners[0][3]=['人道主义者','科研天才']
 g.labs[0].lead=1
 const speed=D.role(g,0)[0]
 take(g,12)
 assert.ok(D.role(g,0)[0]>speed)
}
for(const id of [14,15]){
 const g=demo()
 take(g,id)
 reveal(g)
 assert.ok(V.evidence(g,V.nodes[D.IDEA.STATE].issue))
 assert.ok(!D.occupy)
 assert.equal(D.civilization.defense.status(g).ideas[1],id)
}
// Priorities do not confer an operating permission. Manual projects stay manual.
for(const id of [6,8]){
 const g=demo()
 take(g,id)
 const med=g.lines[D.PRODUCT.MEDICINE]
 med.lv=1
 D.launches.queue(g,D.PRODUCT.MEDICINE)
 D.launches.automate(g)
 assert.equal(g.premieres.length,1)
 g.rights[D.POWER.PRODUCT]=true;med.manual=true
 D.launches.automate(g)
 assert.equal(g.premieres.length,1)
 med.manual=false
 D.launches.automate(g)
 assert.equal(med.price,id===8?0:4)
}
{
 const g=demo()
 assert.equal(D.forecast(g,[2],0,0,0).labs[4].run,false)
 take(g,7)
 assert.ok(D.forecast(g,[2],0,0,0).labs[4].run)
 assert.ok(!g.labs[4].run)
}
// All 4096 paths remain playable, including non-obvious compromises.
for(let mask=0;mask<4096;mask++){
 const g=ready()
 g.week=201;g.lines.forEach((t,id)=>t.lv=D.limit(id));g.foes[0].gen=3
 for(const [i,pair] of [[0,1],[2,3],[4,5],...V.issues.map(x=>x.choices)].entries()){
  reveal(g)
  take(g,pair[(mask>>i)&1])
 }
 const copy=reload(g)
 assert.deepEqual(V.active(copy),V.active(g))
 assert.equal(V.pending(copy),0)
 assert.ok(D.tick(copy))
 assert.ok([copy.cash,copy.control,copy.support,copy.reg,copy.unemployment,...copy.skills].every(Number.isFinite))
 assert.ok(!D.handover(g))
 g.stage=3;g.skills=[90,90,90,90,78]
 assert.ok(D.handover(g,D.eligible(g)[0]))
 assert.equal(g.end,'won')
}
{
 const g=ready()
 g.ethos={active:[4,26,28,49,46],spent:9}
 g.amend=200;g.queue=[{kind:'charter'},{kind:'event',id:2}]
 const copy=reload(g)
 assert.deepEqual(V.active(copy),[])
 assert.equal(copy.ethos,undefined)
 assert.equal(copy.queue.length,1)
 assert.deepEqual(reload(copy),copy)
}
console.log('4096 paths, staged dilemmas, stances, automatic research, prices, deployments and endings passed')
