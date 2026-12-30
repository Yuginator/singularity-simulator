const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {createCheckpoint}=require('../site/checkpoints')
const {ECONOMY,SPACE,LEGION,INFERENCE,MEDICINE}=D.PRODUCT
function mature(){
 const g=createCheckpoint(D,10)
 g.fabPaused=true
 return g
}
{
 const g=mature()
 const {f,lines,overhead}=D.operations(g)
 assert.equal(f.load.short,0)
 for(let id=ECONOMY;id<=SPACE;id++){
  const line=lines[D.productJob(id)],cards=D.capacity.operation(g,id)
  assert.ok(cards>0&&line.power>0)
  assert.equal(line.income,0)
  assert.equal(f.load.inference[id],cards)
  assert.equal(line.usage,cards*D.capacity.worldRate)
  g.lines[id].lv=0
  const off=D.economic(g)
  assert.equal(off.load.inference[id],0)
  assert.equal(off.load.users+cards,f.load.users)
  assert.ok(off.power<f.power)
  g.lines[id].lv=1
 }
 assert.equal(D.round(D.sum(lines.map(l=>l.cost))+overhead),f.expense)
 g.lines[INFERENCE].lv=0
 const noChip=D.economic(g)
 assert.ok(noChip.load.short>0&&noChip.income<f.income)
 for(let i=ECONOMY;i<=SPACE;i++){
  assert.ok(noChip.load.inference[i]>f.load.inference[i])
  assert.equal(noChip.load.worldFees[i],noChip.load.inference[i]*noChip.load.service*D.capacity.worldRate)
 }
 g.skills[3]=60
 assert.ok(D.economic(g).load.users>noChip.load.users)
}
{
 const g=mature()
 const load=()=>D.capacity.snapshot(g).inference[MEDICINE]
 const high=load()
 g.lines[MEDICINE].lv=1
 assert.ok(high>load()*8)
 // Both industrial products contribute 15% of the same base.
 const row=D.economic(g).outputs[3],own=row.board[0]
 const base=D.pricing.revenue(own,3,g.markets[3].use*own.billable/10000,row.discount)
 assert.ok(base>0)
 assert.equal(row.sales,D.round(base*1.30))
 const i=D.productJob(MEDICINE)
 assert.equal(D.weekly(g,i),Math.round(D.requirements(g,i).weekly*.65*100)/100)
}
for(const army of [0,1]){
 const g=mature(),cards=g.cards
 g.lines[LEGION].lv=army
 for(let w=0;w<13;w++){
  while(g.queue.length)assert.ok([0,1,2,3].some(i=>D.choose(g,i)))
  assert.ok(D.tick(g))
  assert.equal(g.cards,cards)
 }
 assert.ok(D.capacity.toggleFab(g))
 assert.equal(D.capacity.production(g).output,12)
}
console.log('Late service loads, world operations, discounts and paid supply passed')
