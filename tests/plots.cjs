// node tests/plots.cjs
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const D=require('../site/genesis.js')
const {floorPlots:plots,wingLayout}=vm.runInNewContext(fs.readFileSync(require.resolve('../site/plots.js'),'utf8')+'\n;({floorPlots,wingLayout})',
 {D,project:D.project,gate:D.gate})
const g=D.fresh(41)
const lab=()=>Array.from(plots(g,true)),workshop=()=>Array.from(plots(g,false))
assert.deepEqual(lab(),[null])
assert.deepEqual(workshop(),[null])
assert.ok(D.start(g,5,2,3))
assert.deepEqual(workshop(),[5],'no empty pad for an undiscovered product')
assert.ok(D.start(g,3,2,3))
assert.deepEqual(lab(),[3,null])
assert.ok(D.start(g,0,2,3))
assert.deepEqual(lab(),[3,0,null],'a new topic fills the open slot')
Object.assign(g.labs[3],{run:false,wait:true,interrupted:true,p:.67})
assert.deepEqual(lab(),[3,0,null],'a blocked project keeps its pad')
g.labs[3].wait=false
assert.deepEqual(lab(),[null,0])
g.skills.fill(90)
D.discover(g,true)
for(const job of D.all(g))job.run=true
const before=structuredClone(g)
assert.deepEqual([...lab(),...workshop()].sort((a,b)=>a-b),[0,1,2,3,4,...D.catalog(g).map(D.productJob)])
assert.deepEqual(g,before,'rendering pads leaves the save intact')
g.lines.forEach((job,id)=>Object.assign(job,{run:false,lv:D.limit(id)}))
assert.deepEqual(workshop(),[],'no vacant pad when all lines are complete')
// Open the later-listed topic first. A manager with no active project must not take a desk.
for(const lab of [true,false]){
 const state=D.fresh(2)
 Object.assign(state,{skills:[45,45,45,45,80],stage:1,cash:4000,cards:60,people:20})
 D.discover(state,true)
 const [idle,second,first]=lab?[0,1,3]:[5,6,8]
 for(const i of [idle,second,first])assert.ok(D.assign(state,i,state.pool[0]))
 const layout=()=>wingLayout(state,lab,D.allocation(state))
 assert.ok(D.start(state,first,3,6))
 const center=layout()[0]
 assert.equal(center.i,first)
 assert.ok(D.start(state,second,3,6))
 const seats=layout()
 assert.equal(seats[0].v,center.v)
 for(const [k,i] of [first,second].entries()){
  const t=D.project(state,i)
  assert.equal(seats[k].i,i)
  assert.equal(seats[k].worker,state.candidates[t.lead][4])
 }
 assert.equal(seats[2].worker,null)
 D.project(state,first).lead=-2
 assert.equal(layout()[0].worker,-1)
 D.project(state,second).lead=-1
 assert.equal(layout()[1].worker,1300+second*1769)
 assert.ok(D.start(state,idle,3,6))
 assert.ok(layout().every(slot=>slot.compact))
 assert.equal(layout().find(slot=>slot.i===idle).worker,state.candidates[D.project(state,idle).lead][4])
}
console.log('Project pads and matching research and product desks passed')
