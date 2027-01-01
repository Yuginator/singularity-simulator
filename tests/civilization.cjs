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
 take(g,'speak')
 assert.equal(D.choose(g,index(g,'buyout')),false)
 take(g,'accept')
}
{
 const a=trial(53),b=reload(a),c=reload(a)
 take(a,'speak')
 assert.ok(!a.civil.final.vote.passed&&index(a,'strike')>=0)
 take(b,'ally-business')
 assert.ok(b.civil.final.vote.yes>a.civil.final.vote.yes)
 assert.deepEqual(C.scene(b).options.map(o=>o.id),['strike','publish'])
 assert.equal(b.civil.final.choices[1].term,'customers')
 take(c,'pledge')
 assert.ok(c.civil.final.vote.passed)
 assert.deepEqual(C.scene(c).options.map(o=>o.id),['price','publish'])
 take(b,'strike');take(c,'price')
 assert.equal(b.civil.final.result.kind,'takeover')
 assert.equal(c.civil.final.result.kind,'treaty')
 take(a,'strike')
 assert.equal(a.ending,0)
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
 g.support=10;g.unemployment=6
 take(g,'contracts')
 take(g,'speak')
 assert.ok(g.civil.final.vote.passed)
 assert.equal(index(g,'buyout'),-1)
 take(g,'accept')
 assert.equal(g.end,'defeat')
}
{
 const g=trial(49)
 assert.ok(C.launch(g))
 const base=C.forecast(g)
 g.laws.push(2)
 assert.ok(C.forecast(g).yes<base.yes)
 g.civil.final={start:g.week-8,firm:0,choices:[0]}
 g.queue[0].act=1
 const first=reload(g)
 assert.equal(first.queue[0].act,0)
 assert.equal(reload(first).queue.length,1)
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
 assert.equal(!!f.vote,act===2)
 const v=C.forecast(g)
 assert.equal(v.rows.reduce((n,r)=>n+r.total,0),100)
 assert.equal(v.passed,v.yes>=51)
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
for(const id of [49,51,52,53,54,55,65,66,67]){
 const g=trial(id)
 if(id===49)assert.ok(C.launch(g))
 if(id>=65)nextAct(g)
 explore(g)
}
for(const kind of ['takeover0','takeover1','sovereign0','independent','joint','treaty','nationalized','collapse'])assert.ok(outcomes.has(kind),kind)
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
