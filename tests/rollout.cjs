// node tests/rollout.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function setup(seed=15){
 const g=D.fresh(seed,true)
 Object.assign(g,{cash:10000,nextEvent:999,nextBill:999,request:999,nextTalk:999,principle:0})
 return g
}
function step(g,n=1){
 while(n--){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
 }
}
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
// The first 13 weeks span Q4. The report belongs to the quarter just closed.
{
 const g=setup()
 assert.equal(D.calendar(g),'2022 Q4')
 step(g,13)
 assert.equal(D.calendar(g,g.reports[0].week),'2022 Q4')
 assert.equal(D.calendar(reload(g)),'2023 Q1')
 assert.equal(D.calendar(g,52),'2023 Q3')
 assert.equal(D.calendar(g,53),'2023 Q4')
 assert.equal(D.calendar(g,66),'2024 Q1')
 const old=D.founding(9)
 old.startYear=2020
 delete old.startQuarter
 assert.equal(D.calendar(reload(old)),'2022 Q4')
 assert.ok(D.choose(old,3))
 assert.equal(D.calendar(reload(old)),'2020 Q1')
 assert.equal(D.calendar(reload(old),53),'2021 Q1')
}
// Time alone cannot reveal products. A hidden job is inaccessible even to a delegated CEO.
{
 const g=setup()
 g.foes.forEach(f=>{f.skills=[1,1,1,1];f.power=1;f.next=999})
 step(g,52)
 assert.deepEqual(D.catalog(g),[0])
 for(let id=1;id<8;id++){
  assert.equal(D.gate(g,id+5),'尚未开放')
  assert.equal(D.start(g,id+5,2,3),false)
  assert.equal(D.assign(g,id+5,g.pool[0]),false)
 }
 g.stage=1
 const preview=D.forecast(g,[3],100,10,2)
 assert.deepEqual(preview.lines.map(t=>t.run),D.products.map((_,id)=>!id))
 assert.deepEqual(reload(g),g)
}
// Research and decision gains reveal only qualified directions. No duplicate news on reload.
{
 const g=setup()
 g.skills[0]=27;g.skills[2]=22
 g.queue=[{kind:'event',id:4}]
 assert.ok(D.choose(g,0))
 assert.deepEqual(D.catalog(g),[0,1])
 assert.ok(D.recentProduct(g,1))
 assert.equal(g.lines[1].discovery.source,'lab')
 assert.equal(D.gate(g,6),'')
 assert.deepEqual(reload(g),g)
 step(g,4)
 assert.ok(!D.recentProduct(g,1))
 assert.equal(g.log.filter(([,kind])=>kind==='新品').length,1)
}
// A lab result gives a head start, not an automatic win. Completing a product wins the race.
{
 const g=setup(1)
 g.lines[0].lv=2
 g.skills[0]=23
 g.labs[0].pity=50
 assert.ok(D.start(g,0,4,8))
 step(g,D.eta(g,0))
 assert.equal(g.lines[2].discovery.source,'network')
 assert.ok(!D.discovered(g,1))
 assert.equal(g.lines[2].debut,undefined)
 assert.ok(D.start(g,7,3,5))
 const pending=reload(g)
 step(pending,D.eta(pending,7));step(g,D.eta(g,7))
 assert.deepEqual(pending,g)
 assert.equal(g.lines[2].debut.rival,-1)
 assert.equal(D.leadWeeks(g,2),13)
 const base=structuredClone(g)
 delete base.lines[2].debut
 assert.ok(Math.abs(D.economic(g).growth[2]-D.economic(base).growth[2]*1.5)<1e-10)
 assert.ok(D.economic(g).outputs[1].board[0].choice>D.economic(base).outputs[1].board[0].choice)
 step(g,12);assert.equal(D.leadWeeks(g,2),1)
 step(g);assert.equal(D.leadWeeks(g,2),0)
 assert.equal(g.log.filter(([,k])=>k==='首发').length,1)
}
// A qualified rival has to build first. Following lowers the entry bar but does not waive it.
{
 const g=setup(1)
 step(g)
 assert.equal(g.foes[0].build.id,1)
 assert.ok(!D.discovered(g,1))
 const saved=reload(g)
 step(g,g.foes[0].build.left);step(saved,saved.foes[0].build.left)
 assert.deepEqual(saved,g)
 assert.equal(g.lines[1].discovery.source,'market')
 assert.equal(g.lines[1].debut.rival,0)
 assert.match(D.gate(g,6),/推理 20、执行 16/)
 assert.ok(!D.start(g,6,2,3))
 g.skills[0]=20;g.skills[2]=16
 assert.ok(D.start(g,6,2,3))
 step(g,D.eta(g,6))
 assert.equal(g.lines[1].debut.rival,0)
 const base=structuredClone(g);delete base.lines[1].debut
 assert.equal(D.economic(g).growth[1],D.economic(base).growth[1]*.75)
 assert.equal(g.log.filter(([,k,t])=>k==='新品'&&t.includes(D.products[1][0])).length,1)
}
// Migration preserves both known directions and early appointments, without new launch awards.
{
 const old=setup()
 old.week=8;delete old.startYear
 delete old.lines[0].discovery
 old.lines[3].run=true;old.lines[3].p=.4;old.lines[3].humans=2
 assert.ok(D.hire(old,0));old.lines[6].lead=0
 old.foes.forEach(f=>{delete f.skills;delete f.seed})
 const game=reload(old)
 assert.equal(game.startYear,2027)
 assert.equal(D.calendar(game),'2027 Q1')
 assert.deepEqual(D.catalog(game),[0,1,2,3,6])
 assert.ok(D.assign(game,11,-1))
 assert.ok(D.discovered(game,6))
 assert.ok(game.foes.every(r=>r.skills.length===4))
 assert.deepEqual(reload(game),game)
 step(game);assert.ok(game.lines[3].p>.4)
}
// Rival specializations produce different launch orders and keep the global ranking meaningful.
{
 const orders=new Set()
 for(let seed=1;seed<=12;seed++){
  const g=setup(seed)
  step(g,120)
  assert.ok(D.catalog(g).length>=6&&D.catalog(g).every(i=>!D.isWorld(i)))
  orders.add(D.catalog(g).join(','))
  for(const f of g.foes){
   assert.equal(D.researchScore(f),f.power)
   assert.ok(f.skills.every(n=>n>=0&&n<=100))
  }
 }
 assert.ok(orders.size>1)
}
console.log('Discovery, rival launches, first-mover effects, delegation and migration passed')
