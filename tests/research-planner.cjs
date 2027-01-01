const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),U=require('../site/core/unlocks.js')
const {createCheckpoint}=require('../site/checkpoints.js')
const planner=require('../site/systems/planner.js')
const catalog=require('../site/content/catalog.js')
const rivalCompanies=require('../site/systems/rivals.js')
const levels=(...keys)=>{
 const map=new Map(keys.map(k=>[D.owner[k].id,D.owner[k].k+1]))
 return id=>map.get(id)||0
}
const hardware=require('../site/systems/hardware.js')
const scores=[80,80,80,80]
const next=(goals,...keys)=>planner.plan(goals,levels(...keys),scores).front.map(x=>x.node.key)
assert.deepEqual(next(['X9'],'F4'),['A1','B1'])
assert.deepEqual(next(['X9'],'F4','B2','A2'),['X1'])
assert.deepEqual(next(['X10'],'C2','C4'),['E1','D1'])
assert.deepEqual(next(['X10','X11'],'C2','C4','D2','E2'),['X6','F1'])
assert.deepEqual(next(['X14'],'X8','A4','B2'),['X1'])
assert.deepEqual(next(['W1','W2','W3','W4','W5','W6']),[])
assert.deepEqual(planner.plan(['X1'],levels('A2','B2'),[80,80,47,27]).front[0].gaps,[2])
// Every commercial destination can be reached. Check each step at the time of release.
{
 const g=D.fresh(3,true)
 const {rivalProducts}=rivalCompanies({...D,missing:catalog.missing,log:()=>{},debut:()=>{},rng:()=>0})
 for(const r of g.foes){r.skills.fill(100);r.stage=D.stage(r);r.business.pace=1;r.business.closed=false}
 g.foes[0].business.pace=0
 const initial=structuredClone(g.foes[0])
 rivalProducts(g)
 assert.deepEqual(g.foes[0],initial)
 g.foes[0].business.pace=1
 const seen=new Set()
 for(;g.week<650;g.week++){
  rivalProducts(g)
  for(const r of g.foes)r.business.last={ai:{team:true}}
  for(const r of g.foes)if(r.build&&D.isChip(r.build.id))r.business.last={...r.business.last,chipWork:1}
  for(const r of g.foes){
   const lv=id=>hardware.level(r,id)
   for(const t of r.portfolio){
    assert.ok(!D.nonCommercial(t.id))
    assert.deepEqual(catalog.missing(lv,t.id,t.lv-1),[])
    seen.add(D.step(t.id,t.lv-1).key)
   }
  }
 }
 assert.equal(seen.size,Object.values(D.owner).filter(p=>!D.nonCommercial(p.id)).length)
}
// A blocked line outranks other product launches. Manual control and the two mandates are independent.
{
 const g=D.fresh(8)
 Object.assign(g,{stage:2,skills:[80,80,80,80,90],cash:500000,cards:60})
 Object.assign(g.lines[4],{lv:4,wait:true,managed:true})
 D.discover(g,true)
 const copy=structuredClone(g)
 const preview=D.forecast(g,[3],100,10,2)
 assert.deepEqual(g,copy)
 assert.equal(preview.previewStep.goal,'X9')
 assert.deepEqual(preview.lines.flatMap((t,id)=>t.run?[id]:[]),[1,7])
 assert.ok(!preview.labs.some(t=>t.run))
 assert.ok(!D.forecast(g,[2],0,0,2).lines.some(t=>t.run))
 g.skills[2]=31
 assert.ok(D.forecast(g,[2,3],0,0,2).labs[2].run)
 g.skills[2]=80
 D.manualProject(g,D.productJob(1))
 assert.ok(!D.forecast(g,[3],0,0,2).lines[1].run)
 D.manualProject(g,D.productJob(1))
 Object.assign(g.lines[1],{lv:1,wait:true})
 D.toggleRenewal(g,D.productJob(1))
 assert.ok(!D.forecast(D.restore(structuredClone(g)),[3],0,0,2).lines[1].run)
 assert.ok(D.start(g,D.productJob(1),2,3))
 assert.ok(!g.lines[1].shelved)
}
{
 const g=createCheckpoint(D,8)
 g.skills[3]=78
 const message=id=>U.entries(D,g,D.capacity.snapshot(g)).find(i=>i.id==='line'+id).impact
 assert.match(message(13),/还差效率 4 点/)
 g.skills[3]=83;g.stage=1
 assert.match(message(13),/需要 ASI/)
 g.stage=2
 assert.match(message(13),/^可以立项/)
 const other=D.fresh(5)
 other.lines[10].discovery={week:1,source:'market'}
 other.lines[10].debut={week:1,rival:2}
 const info=U.entries(D,other,D.capacity.snapshot(other)).find(i=>i.id==='line10')
 assert.match(info.impact,/先研发Software Factory、人形机器人/)
}
// The trial changes reach, so the customer mix can change too. Check the contract multiplier per customer.
{
 const g=createCheckpoint(D,8)
 g.week=188
 function rates(){
  const {f,lines}=D.operations(g)
  const industry=f.outputs[D.MARKET.INDUSTRY],government=f.outputs[D.MARKET.GOVERNMENT]
  const sales=out=>D.round(D.sum(out.board[0].items.map(p=>lines[D.productJob(p.id)].income)))
  assert.equal(sales(industry),industry.sales)
  assert.equal(lines[D.productJob(D.PRODUCT.DEFENSE)].income,government.sales)
  assert.ok(government.sales>0)
  const rate=(out,id)=>{const t=out.board[0].items.find(p=>p.id===id);return t.paid/t.interest}
  return [rate(industry,D.PRODUCT.GOVERNMENT),rate(government,D.PRODUCT.DEFENSE)]
 }
 const [a,b]=rates()
 assert.ok(a>0&&b>0&&D.startPilot(g,5))
 assert.deepEqual(rates(),[0,b])
 Object.assign(g.lines[5],{pilotLeft:0,pilot:'full'})
 const [renewed,defense]=rates()
 assert.ok(Math.abs(renewed-a*1.25)<1e-9)
 assert.equal(defense,b)
}
{
 const g=createCheckpoint(D,8)
 const fee=id=>{
  g.premieres=[]
  g.lines[id].lv=D.limit(id)
  D.launches.queue(g,id)
  return g.premieres[0].fees[2]
 }
 assert.equal(fee(12),fee(4))
 assert.ok(fee(10)>fee(0))
 assert.equal(D.bonus(g,'X9','secondary'),6)
 assert.ok(D.owner.X9.effects.some(([k,v])=>v.includes('+6')))
}
console.log('Graph traversal, dispatch, commercial reachability, discovery and pilot accounting passed')
