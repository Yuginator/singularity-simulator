const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const all=Object.values(D.owner)
assert.equal(all.length,64)
assert.equal(all.filter(p=>!p.deps.length).length,7)
assert.equal(D.endings.length,12)
assert.deepEqual(D.products[1][5].map(s=>s[0]),['Coding Agent','Software Factory','AI 员工','AI 管理层'])
assert.deepEqual(D.products[D.PRODUCT.VR][5].map(s=>s[0]),['AR 眼镜','VR 头盔','元宇宙游戏','虚拟世界'])
assert.deepEqual(D.owner.C4.deps,['C2'])
assert.deepEqual(D.owner.X1.deps,['A2','B2'])
assert.deepEqual(D.owner.X14.deps,['X8','X1'])
assert.deepEqual(D.owner.X13.deps,['X7'])
assert.deepEqual(D.owner.C5.deps,['C3'])
assert.deepEqual(D.worlds.map(w=>w[2]),[['X12','X1'],['X14'],['X10','X3'],['X11','D4'],['X11','C5'],['X9','X13']])
const reached=new Set()
function visit(key,parents=[]){
 assert.ok(!parents.includes(key),'cycle '+key)
 const p=D.owner[key]
 assert.ok(p,key)
 if(p.k)assert.ok(p.deps.includes(D.routes[p.id][p.k-1].key))
 for(const dep of p.deps)visit(dep,[...parents,key])
 reached.add(key)
}
for(const p of all.filter(p=>D.isWorld(p.id)||["H2","H3","H4","P4","R4","T3","N3"].includes(p.key)))visit(p.key)
assert.equal(reached.size,all.length,'every project leads to a world, hardware or service endpoint')
function lab(){
 const g=D.fresh(111)
 Object.assign(g,{week:40,cash:5e7,people:80,cards:500,skills:[95,95,95,95,95],stage:3,
  nextTalk:999,nextEvent:999,nextBill:999,request:999})
 D.discover(g,true)
 return g
}
function tick(g){
 while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
 assert.ok(D.tick(g))
 assert.ok(Number.isFinite(D.economic(g).net))
}
// No missing prerequisite may be skipped by a competitor's launch, even with a perfect model.
for(const p of all){
 const {id,k}=p,i=D.productJob(id),g=lab(),t=g.lines[id]
 t.discovery={source:'market',week:g.week}
 for(const parent of D.requires(id,k))g.lines[parent.id].lv=parent.k+1
 t.lv=k
 const l=D.requirements(g,i)
 for(const parent of D.requires(id,k).filter(dep=>dep.id!==id)){
  const copy=structuredClone(g)
  copy.lines[parent.id].lv=parent.k
  assert.ok(D.gate(copy,i).includes(parent.name),p.key)
  assert.ok(!D.start(copy,i,l.h,l.c))
  assert.deepEqual(D.allocation(copy).used[i],{human:0,bots:0,cards:0})
 }
 assert.ok(D.start(g,i,l.h,l.c),p.key)
 assert.ok(!D.start(g,i,l.h,l.c))
 t.p=.9999
 const state=reload(g)
 assert.equal(state.lines[id].p,.9999)
 tick(state)
 assert.equal(state.lines[id].lv,k+1,p.key)
 if(k+1===D.limit(id)){
  assert.ok(!state.lines[id].run&&!state.lines[id].wait)
  assert.equal(D.gate(state,i),'路线已完成')
 }
}
for(let j=0;j<6;j++){
 const g=lab(),id=D.PRODUCT.ECONOMY+j
 g.markets.forEach(m=>m.share=100)
 assert.ok(!D.canHandover(g))
 for(const key of D.worlds[j][2]){
  const p=D.owner[key]
  g.lines[p.id].lv=p.k+1
 }
 D.discover(g)
 assert.ok(!D.canHandover(g))
 assert.ok(!D.forecast(g,[3],0,0,2).lines[id].run)
 const i=D.productJob(id),l=D.requirements(g,i)
 assert.ok(D.start(g,i,l.h,l.c))
 g.lines[id].p=.9999
 tick(g)
 assert.ok(!g.premieres?.some(p=>p.id===id))
 assert.equal(D.pricing.change(g,id,0),false)
 g.markets.forEach(m=>m.share=0)
 tick(g)
 assert.equal(D.operations(g).lines[i].income,0)
 assert.deepEqual(D.eligible(g),D.worldSpecs[j].flow==='handover'?[j*2,j*2+1]:[])
 if(j<2)assert.ok(!D.handover(g,2*j)&&!D.handover(g,2*j+1))
 for(const invalid of [{stage:2},{control:0},{cash:-1},{queue:[{kind:'event',id:1}]}]){
  assert.ok(!D.handover({...g,...invalid},j*2))
 }
 assert.ok(!D.handover(g)&&!D.handover(g,(j*2+2)%12))
 for(const choice of D.eligible(g)){
  const copy=reload(g)
  assert.ok(D.handover(copy,choice))
  assert.equal(reload(copy).ending,choice)
  assert.ok(!D.handover(copy,choice))
 }
}
// The clinic waits for another team, holds no resources and restarts on the same tick.
{
 const g=lab(),t=g.lines[3]
 t.lv=2
 assert.ok(D.assign(g,8,g.pool[0]))
 const lead=t.lead
 assert.ok(D.start(g,8,6,10))
 t.p=.9999;tick(g)
 assert.equal(D.gate(g,8),'先研发自动实验室')
 assert.ok(t.wait&&!t.run)
 assert.deepEqual(D.allocation(g).used[8],{human:0,bots:0,cards:0})
 g.lines[4].lv=1
 assert.ok(D.start(g,9,3,6))
 g.lines[4].p=.9999
 const copy=reload(g)
 tick(copy)
 const next=copy.lines[3]
 assert.ok(next.run&&!next.wait)
 assert.deepEqual([next.lead,next.h,next.c],[lead,6,12])
 const opening=copy.books.lines[8].opening
 tick(copy)
 assert.equal(copy.books.lines[8].opening,opening)
}
for(const [key,[,a,x,b,y]] of Object.entries(D.combos)){
 const g=lab()
 g.lines[a].lv=x;g.lines[b].lv=y-1
 assert.ok(!D.linked(g,key))
 g.lines[b].lv++
 assert.ok(D.linked(reload(g),key))
}
console.log('64 projects, independent gates, cross-line renewal, 6 worlds and 12 choices passed')
