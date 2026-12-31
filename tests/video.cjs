const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const {VIDEO,CINEMA,VR,CHAT,COMPANION,TUTOR}=D.PRODUCT
const {plan}=require('../site/systems/planner.js')
assert.deepEqual(D.routes[VIDEO].map(n=>n.name),['AI 视频生成','AI 短视频','AI 影视制作','个性化影视'])
assert.deepEqual(D.owner.X15.deps,['G4','D2'])
assert.deepEqual(D.owner.D4.deps,['D3','X15'])
const g=opening(D,28)
const next=()=>plan(['D4'],id=>g.lines[id].lv,g.skills).front.map(f=>f.node.key)
assert.deepEqual(next(),['G3'])
assert.match(D.gate(g,D.productJob(VR)),/沉浸式影视/)
assert.ok(D.prioritize(g,'W4')===false)
for(const id of [VIDEO,CINEMA]){
 assert.equal(D.isWorld(id),false)
 assert.equal(D.products[id][1],D.MARKET.ENTERTAINMENT)
}
const item=id=>D.economic(g).outputs[D.products[id][1]].board[0].items.find(t=>t.id===id)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b)
const interest=id=>item(id).interest
const unit=()=>item(VIDEO).paid/interest(VIDEO)
const before=[COMPANION,TUTOR,CHAT].map(interest)
g.lines[VIDEO].lv=3
close(interest(COMPANION),before[0]*1.25)
const paid=unit()
g.lines[COMPANION].lv=2
close(unit(),paid*1.2)
assert.ok(D.pricing.change(g,VIDEO,0))
assert.equal(unit(),0)
g.lines[VIDEO].lv=4
close(interest(CHAT),before[2]*1.2)
close(interest(TUTOR),before[1]*1.25)
assert.deepEqual(next(),['X15'])
D.discover(g,true)
assert.equal(D.gate(g,D.productJob(CINEMA)),'')
g.lines[CINEMA].lv=1
assert.deepEqual(next(),['D4'])
const load=id=>D.pricing.intensity({id,price:3,lv:1})
assert.equal(load(VIDEO),load(CHAT)*2)
assert.equal(load(CINEMA),load(CHAT)*1.5)
const rival=g.foes[3]
rival.portfolio=[{id:VIDEO,lv:3}]
assert.equal(D.linked(g,'idol',4),false)
rival.portfolio.push({id:COMPANION,lv:2})
assert.ok(D.linked(g,'idol',4))
// A pre-video save can finish a quarter even if the books were already open.
const old=opening(D,8)
D.tick(old)
delete old.schema // untagged release
old.lines.length=VIDEO
old.period.lines.length=VIDEO
old.books.lines.length=D.productJob(VIDEO)
const restored=D.restore(JSON.parse(JSON.stringify(old)))
assert.equal(restored.lines[CINEMA].lv,1)
for(let i=0;i<14;i++){
 while(restored.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(restored,k)))
 assert.ok(D.tick(restored))
 assert.ok(Number.isFinite(restored.cash))
}
console.log('Video upgrades, VR path, synergies, inference load and previous quarter passed')
// Give the AI a single destination and let the real weekly loop resolve the dependencies.
const run=opening(D,28)
assert.ok(D.setPlan(run,[2,3],0,0,2))
assert.ok(D.prioritize(run,'D4'))
for(let n=0;n<180&&run.plan.priority&&!run.end;n++){
 while(run.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(run,k)))
 assert.ok(D.tick(run))
 if(run.lines[VR].lv===4)assert.ok(run.lines[CINEMA].lv)
 if(run.lines[CINEMA].lv)assert.equal(run.lines[VIDEO].lv,4)
}
assert.equal(run.lines[VR].lv,4)
assert.ok(!run.plan.priority)
console.log('Autonomous video to virtual world completed at week '+run.week)
