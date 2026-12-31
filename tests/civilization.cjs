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
{
 const g=trial(51)
 g.cash=3
 assert.equal(D.choose(g,1),false)
 assert.equal(g.cash,3)
 assert.equal(g.civil.final.choices.length,0)
 assert.ok(D.choose(g,0))
 g.stage=2
 g.civil.final.choices.push(1)
 g.queue.push({kind:'civil',act:2})
 assert.equal(D.choose(g,2),false)
 assert.ok(D.choose(g,0))
}
const outcomes=new Set()
for(const id of [49,51]){
 const n=id===49?2:3
 for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=0;c<n;c++){
  let g=trial(id)
  if(id===49)assert.ok(C.launch(g))
  const acts=[]
  for(let t=0;t<24;t++){
   if(t===8)g=reload(g)
   drain(g,[a,b,c],acts)
   assert.ok(D.tick(g))
  }
  assert.deepEqual(acts,[0,8,16])
  assert.deepEqual(g.civil.final.choices,[a,b,c])
  assert.ok(g.end&&g.civil.final.result)
  assert.equal(g.queue.length,0)
  assert.equal(D.tick(g),false)
  assert.deepEqual(reload(g).civil,g.civil)
  outcomes.add(g.end==='won'?g.ending:g.end)
 }
}
assert.deepEqual(outcomes,new Set([0,1,'joint','independent','deadlock','defeat','collapse']))
// A normal rival, with no injected project or countdown, must fund and launch its own bid.
{
 const g=D.fresh(149)
 g.cash=1e9
 let payments=0
 for(let t=0;t<480&&!g.civil?.final;t++){
  drain(g)
  assert.ok(D.tick(g))
  payments+=Number(!!g.foes[0].business.last?.integration)
 }
 assert.ok(g.civil.final.firm>0)
 assert.equal(payments,24)
}
console.log('Progress, two-way race, timeline, all 35 decision paths and 7 outcomes passed')
