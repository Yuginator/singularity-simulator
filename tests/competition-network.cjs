const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const running=g=>g.lines.flatMap((t,i)=>t.run?[i]:[])
function laboratory(){
 const g=D.fresh(42)
 Object.assign(g,{skills:[80,80,80,80,92],stage:2,cash:800000,cards:40,people:10})
 D.discover(g,true)
 return g
}
{
 const g=laboratory()
 assert.equal(D.prioritize(g,'X9'),false)
 assert.ok(D.setPlan(g,[3],0,0,0))
 assert.equal(D.prioritize(g,'W1'),false)
 assert.ok(D.prioritize(g,'X9'))
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 assert.equal(copy.plan.priority,'X9')
 assert.deepEqual(running(D.forecast(copy,[3],0,0,0)),[1,4,7])
 assert.deepEqual(running(copy),[])
 D.manualProject(g,D.productJob(7))
 assert.match(D.priorityBlock(g,'X9'),/手动/)
 assert.ok(!running(D.forecast(g,[3],0,0,0)).includes(7))
 assert.ok(D.prioritize(g,'X9')) // cancelling a blocked target must still work
 assert.ok(!g.plan.priority)
 assert.equal(D.prioritize(g,'X9'),false)
 D.manualProject(g,D.productJob(7))
 assert.ok(D.prioritize(g,'X9'))
 assert.ok(D.setPlan(g,[2],0,0,0))
 assert.ok(!g.plan.priority)
}
// Research-only permission should improve the model for a queued product, never start one.
{
 const g=laboratory()
 g.skills=[40,34,36,30,80];g.stage=1
 Object.assign(g.lines[1],{lv:2,wait:true,h:3,c:6})
 const plan=D.forecast(g,[2],0,0,0)
 assert.equal(plan.previewStep.goal,'A3')
 assert.deepEqual(plan.labs.map(t=>t.run),[true,false,false,false,false])
 assert.deepEqual(running(plan),[])
}
// Technology pressure must not leak across different offers that share a market.
{
 const g=D.fresh(7)
 g.skills=[65,65,65,65,80]
 g.lines[0].lv=1
 Object.assign(g.markets[0],{use:60,share:40,others:[0,60,0,0,0,0,0]})
 g.foes.forEach(r=>r.portfolio=[])
 const r=g.foes[1]
 r.skills=g.skills.slice(0,4)
 r.portfolio=[{id:0,lv:2,price:3}]
 const quote=()=>D.operations(g)
 const own=report=>report.f.outputs[0].board[0].items.find(p=>p.id===0)
 const unit=p=>p.paid/p.interest
 const base=quote()
 assert.deepEqual(base.lines[D.productJob(0)].pressure,{firm:2,lv:2,gap:7})
 g.lines[0].price=2
 assert.ok(!own(quote()).pressure)
 g.lines[0].price=3
 r.portfolio=[{id:8,lv:4,price:0}]
 const direct=own(quote())
 assert.ok(!direct.pressure)
 assert.ok(unit(direct)>unit(own(base)))
 Object.assign(g.lines[8],{lv:4,price:0})
 assert.equal(unit(own(quote())),unit(direct))
 assert.equal(quote().lines[D.productJob(8)].income,0)
 r.portfolio=[{id:0,lv:1,price:3}]
 g.lines[0].lv=2
 assert.equal(quote().f.outputs[0].board[2].items[0].pressure.firm,0)
}
// Transferring to an already delivered world project must not vacate the old post.
{
 const g=laboratory(),i=D.productJob(D.owner.W1.id),k=g.pool[0]
 g.lines[D.owner.W1.id].lv=1
 assert.ok(D.assign(g,0,k))
 assert.ok(D.retiredPost(g,i))
 assert.equal(D.move(g,i,k),false)
 assert.equal(g.labs[0].lead,k)
}
