const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening,createCheckpoint}=require('../site/checkpoints')
const {CHIP,INFERENCE,TRAINING,FAB}=D.PRODUCT
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const lab=()=>createCheckpoint(D,8)
const tick=g=>assert.ok(D.tick(g))
const chips=()=>{const g=lab();g.lines[CHIP].lv=1;D.discover(g,true);return g}
assert.deepEqual(D.owner.H1.deps,['A2','F2'])
assert.deepEqual(D.owner.H4.deps,['H1','X1'])
for(const key of ['H2','H3'])assert.deepEqual(D.owner[key].deps,['H1'])
{
 const g=lab()
 assert.equal(D.purchase(g,6,5),false)
 assert.equal(D.purchase(g,7),false)
 assert.equal(D.capacity.toggleFab(g),false)
 const i=D.productJob(CHIP)
 assert.ok(D.start(g,i,3,6))
 g.lines[CHIP].p=.9999
 tick(g)
 assert.ok(D.unlocked(g,'H1'))
 assert.equal(g.lines[CHIP].debut,undefined)
 assert.ok(!g.premieres?.some(p=>p.id===CHIP))
 assert.ok(!D.economic(g).outputs.some(o=>o.board[0].items.some(p=>D.isChip(p.id))))
 assert.equal(D.purchase(g,6,4),false)
 const before=g.cash,owned=g.cards,w=g.week
 assert.ok(D.purchase(g,6,5))
 assert.ok(!D.purchase(g,2,5))
 assert.ok(D.purchase(g,2,16))
 assert.equal(g.cash,before-308)
 assert.equal(g.cards,owned)
 assert.equal(g.orders.find(o=>o.kind===6).due,w+11)
 const saved=reload(g)
 for(const [n,cards] of [[6,0],[7,0],[10,64],[11,84],[12,84]]){
  saved.week=w+n;D.capacity.arrive(saved)
  assert.equal(saved.cards,owned+cards)
 }
 assert.equal(saved.orders,undefined)
 saved.cash=32
 assert.equal(D.purchase(saved,6,5),false)
}
{
 const g=chips(),old=D.economic(g)
 g.lines[INFERENCE].lv=1
 const f=D.economic(g),a=D.allocation(g)
 assert.ok(f.load.users<old.load.users)
 assert.ok(f.load.workers<old.load.workers)
 assert.equal(f.load.demand+f.load.free,g.cards)
 assert.equal(f.load.workers+f.load.lab+f.load.product+f.load.leaders+a.cards,g.cards)
 assert.equal(f.income,old.income)
 for(const [m,o] of f.outputs.entries())assert.equal(o.inference,old.outputs[m].inference*.75)
 assert.equal(D.workerCards(g,10),7)
 assert.equal(D.workerCards(g,1),1)
}
{
 const g=chips(),old=D.requirements(g,2),active=D.requirements(g,0)
 assert.ok(g.labs[0].run)
 assert.equal(D.selfCost(g),4)
 g.lines[TRAINING].lv=1
 assert.equal(D.selfCost(g),2)
 assert.deepEqual(D.requirements(g,0),active)
 const l=D.requirements(g,2)
 assert.equal(l.c,Math.round(old.c*.7))
 assert.equal(l.weekly,old.weekly*.8)
 assert.ok(D.start(g,2,l.h,l.c))
 const saved=reload(g)
 assert.deepEqual(D.requirements(saved,2),l)
 assert.deepEqual(D.requirements(saved,0),active)
 assert.equal(D.requirements(saved,4).c,2)
}
{
 const g=opening(D,29),before=g.cards
 assert.equal(D.economic(g).fab.output,0)
 tick(g)
 assert.ok(D.unlocked(g,'H4'))
 assert.equal(g.cards,before)
 const running=D.economic(g)
 assert.equal(running.fab.output,12)
 assert.equal(running.fab.fee,4.8)
 assert.ok(D.capacity.toggleFab(g))
 const idle=D.economic(g)
 assert.equal(idle.fab.output,0)
 assert.equal(D.round(running.expense-idle.expense),4.8)
 tick(g)
 assert.equal(g.cards,before)
 assert.ok(D.capacity.toggleFab(g))
 tick(g)
 assert.equal(g.cards,before+12)
 assert.ok(D.purchase(g,7))
 assert.equal(D.purchase(g,7),false)
 const saved=reload(g)
 saved.week+=19;D.capacity.arrive(saved)
 assert.equal(D.capacity.production(saved).output,12)
 saved.week++;D.capacity.arrive(saved)
 assert.equal(D.capacity.production(saved).output,24)
 assert.equal(D.capacity.production(saved).fee,9.6)
 saved.cash=0
 assert.equal(D.capacity.production(saved).output,0)
 assert.equal(D.capacity.production(saved).fee,0)
}
{
 const g=lab()
 delete g.schema // untagged release
g.lines.length=CHIP
 g.books.lines.length=CHIP+D.labCount
 g.period.lines.length=CHIP
 const saved=reload(g)
 assert.equal(saved.lines.length,D.products.length)
 assert.ok(saved.lines.slice(CHIP).every(t=>!t.lv))
 assert.equal(saved.books.lines.length,D.all(saved).length)
 assert.equal(saved.period.lines.length,D.products.length)
 tick(saved)
}
console.log('Chip dependencies, procurement, operating cost, locked experiments, fab and save tests passed')
