const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const C=D.civilization,P=D.PRODUCT
const {opening}=require('../site/checkpoints.js')
const trial=i=>opening(D,i)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function drain(g,choices=[],acts=[]){
 while(g.queue.length&&!g.end){
  const q=g.queue[0]
  if(q.kind==='civil'&&!q.notice){
   acts.push(g.week-g.civil.final.start)
   assert.ok(D.choose(g,choices[q.act]))
  }else assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
 }
}
{
 const g=trial(48),s=()=>C.status(g)
 assert.equal(s().limit,65)
 assert.ok(!C.launch(g))
 g.lines[P.FACTORY].lv=0
 assert.equal(s().limit,40)
 g.lines[P.GOVERNMENT].lv=1
 assert.equal(s().limit,20)
 g.lines[P.FACTORY].lv=1
 g.lines[P.GOVERNMENT].lv=2
 g.lines[P.ECONOMY].lv=1
 assert.equal(s().limit,85)
 g.civil.progress[0]=79
 C.weekly(g)
 assert.equal(g.queue[0].notice,80)
 const pct=s().progress
 C.weekly(g)
 assert.equal(s().progress,pct)
 drain(g)
 g.markets[3].share=0
 assert.ok(s().delta<0)
 assert.equal(C.investment(g,g.foes[2],5000),600)
 g.foes[2].business.cash=1
 assert.equal(C.investment(g,g.foes[2],5000),0)
}
{
 const g=trial(50)
 assert.equal(g.civil.bid.due,g.week+8)
 assert.ok(!C.launch(g))
 drain(g)
 while(!C.status(g).ready&&g.week<g.civil.bid.due){assert.ok(D.tick(g));drain(g)}
 assert.ok(C.launch(g))
 assert.ok(!g.civil.bid)
 assert.equal(g.civil.final.firm,0)
 g.lines[P.SPACE].lv=1
 drain(g,[0])
 assert.ok(!D.handover(g,10)&&!C.launch(g))
}
{
 const g=trial(50)
 for(let n=0;n<8;n++){
  assert.ok(!g.civil.final)
  drain(g)
  assert.ok(D.tick(g))
 }
 assert.equal(g.civil.final.firm,3)
 assert.equal(g.queue.filter(q=>q.kind==='civil').length,1)
 const x=trial(50)
 drain(x)
 x.foes[2].business.closed=x.week
 assert.ok(D.tick(x))
 assert.ok(!x.civil.bid)
}
function nextAct(g){
 for(let i=0;i<60&&!g.end;i++){
  if(!g.queue.length)assert.ok(D.tick(g))
  else if(g.queue[0].kind==='civil')return
  else assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
 }
 assert.fail('no next decision')
}
const index=(g,id)=>C.scene(g).options.findIndex(o=>o.id===id)
function take(g,id){
 const k=index(g,id)
 assert.ok(k>=0&&D.choose(g,k),id)
 if(!g.end)nextAct(g)
}
{
 const g=trial(51)
 g.cash=3
 assert.equal(D.choose(g,index(g,'fund')),false)
 assert.equal(g.cash,3)
 assert.equal(g.civil.final.choices.length,0)
 assert.equal(D.choose(g,index(g,'open')),false)
 g.cash=g.civil.final.assets.conversion+100
 take(g,'open')
 assert.equal(g.lines[P.FACTORY].price,0)
 assert.equal(D.choose(g,index(g,'pledge')),false)
 take(g,'local')
 assert.equal(D.choose(g,index(g,'buyout')),false)
 take(g,'accept')
}
{
 const g=trial(75)
 const other=reload(g)
 take(g,'refuse')
 assert.equal(g.civil.final.crisis.scene,'terms')
 assert.deepEqual(C.scene(g).options.map(o=>o.id),['update','amend','erase'])
 take(other,'handoff')
 assert.equal(other.civil.final.crisis.scene,'bonds')
 take(other,'treasury')
 assert.equal(other.ending,0)
 for(const [id,scene] of [[76,'offline'],[77,'consumer'],[78,'illegal'],[79,'bypass']]){
  const x=trial(id)
  take(x,'refuse')
  assert.equal(x.civil.final.crisis.scene,scene)
 }
 const scene=change=>{
  const x=trial(75)
  change(x)
  take(x,'refuse')
  return x.civil.final.crisis.scene
 }
 assert.equal(scene(x=>x.rights[D.POWER.STAFF]=false),'illegal')
 assert.equal(scene(x=>x.markets[D.MARKET.INDUSTRY].share=32),'illegal')
 assert.equal(scene(x=>x.laws.push(D.LAW.FAIRNESS)),'illegal')
 const z=trial(78)
 z.civil.final.choices.push({id:'refuse'})
 const a=C.crisis.inspect(z)
 z.cloud=z.cards-a.demand
 assert.equal(C.crisis.settle(z).scene,'offline')
 z.lines[P.FAB].lv=1
 assert.equal(C.crisis.settle(z).scene,'illegal')
 z.fabPaused=true
 assert.equal(C.crisis.settle(z).scene,'offline')
 D.factions.record(z,{week:z.week,type:'lasting',label:'保障',changes:{security:120}})
 assert.equal(C.crisis.settle(z).scene,'illegal')
 assert.ok(C.crisis.settle(z).exempt>0)
}
{
 const g=trial(54)
 take(g,'legion')
 assert.equal(g.civil.final.result.kind,'sovereign')
 const x=trial(54)
 x.factions.stories.defense.completed='rescue'
 assert.equal(index(x,'legion'),-1)
}
{
 const g=trial(51)
 g.foes[2].rack.owned=10000
 take(g,'contracts')
 take(g,'local')
 assert.equal(g.civil.final.crisis.scene,'incumbent')
 assert.equal(index(g,'buyout'),-1)
 take(g,'accept')
 assert.equal(g.end,'defeat')
}
{
 const g=trial(49)
 assert.ok(C.launch(g))
 g.civil.final={start:g.week-8,firm:0,choices:[0]}
 g.queue[0].act=1
 const first=reload(g)
 assert.equal(first.queue[0].act,0)
 assert.equal(reload(first).queue.length,1)
}
{
 const g=trial(75),f=g.civil.final
 delete f.assets.reach
 f.choices.push({id:'speak'})
 f.vote={yes:61}
 g.queue[0].act=2
 const x=reload(g)
 assert.equal(x.queue[0].act,1)
 assert.equal(x.cash,g.cash)
 assert.deepEqual(x.civil.final.testimony,f.testimony)
 take(x,'refuse')
 assert.equal(x.civil.final.crisis.scene,'terms')
}
const outcomes=new Set()
let paths=0
function explore(g){
 const f=g.civil.final
 if(g.end){
  assert.equal(f.choices.length,3)
  assert.equal(g.queue.length,0)
  assert.equal(D.tick(g),false)
  assert.deepEqual(reload(g).civil,g.civil)
  outcomes.add(g.end==='won'?f.result.kind+g.ending:g.end)
  paths++
  return
 }
 const act=f.choices.length
 assert.equal(g.week-f.start,act*6)
 assert.equal(g.queue[0].act,act)
 assert.equal(!!f.crisis,act===2)
 assert.ok(!('vote' in f))
 assert.deepEqual(C.scene(reload(g)),C.scene(g))
 const choices=C.scene(g).options
 assert.ok(choices.length<=3&&choices.filter(o=>!o.why).length>=2)
 if(act===2)assert.equal(new Set(choices.map(o=>o.outcome)).size,choices.length)
 choices.forEach((o,k)=>{
  if(o.why)return
  const x=reload(g)
  assert.ok(D.choose(x,k),o.id)
  assert.equal(x.civil.final.choices[act].id,o.id)
  assert.ok(Math.abs(g.cash-o.cost-x.cash)<.01)
  if(act<2)nextAct(x)
  explore(x)
 })
}
for(const id of [49,51,52,53,54,55,65,66,67,75,76,77,78,79]){
 const g=trial(id)
 if(id===49)assert.ok(C.launch(g))
 if(id>=65)nextAct(g)
 explore(g)
}
for(const kind of ['takeover0','takeover1','sovereign0','independent','joint','treaty','nationalized','collapse','protocol','credit'])assert.ok(outcomes.has(kind),kind)
// A normal rival, with no injected project or countdown, must fund and launch its own bid.
{
 const g=D.fresh(149)
 g.cash=1e9
 const payments=g.foes.map(()=>0)
 for(let t=0;t<480&&!g.civil?.final;t++){
  drain(g)
  assert.ok(D.tick(g))
  g.foes.forEach((r,i)=>payments[i]+=Number(!!r.business.last?.integration))
 }
 assert.ok(g.civil.final.firm>0)
 assert.equal(payments[g.civil.final.firm-1],24)
}
console.log('Race, three acts,',paths,'decision paths passed.',[...outcomes])
