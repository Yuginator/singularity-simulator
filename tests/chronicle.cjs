const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {archive,cutoff}=require('../site/content/chronicle.js')
const {opening}=require('../site/checkpoints.js')
const start=D.fresh(17)
const calendar=week=>({...start,week})
const demo=opening(D,17)
assert.equal(cutoff(demo),'2026-12-31')
assert.equal(cutoff(calendar(0)),'2022-09-30')
assert.equal(archive(start).length,0)
assert.equal(archive(calendar(13)).length,1)
assert.equal(archive(calendar(18))[0].date,'2023-02-03')
assert.equal(archive(calendar(19))[0].date,'2023-02-07')
const stories=archive(demo)
assert.equal(stories.length,130)
assert.equal(new Set(stories.map(s=>s.date+s.url)).size,stories.length)
assert.deepEqual([2023,2024,2025,2026].map(y=>stories.filter(s=>s.year===y).length),[31,28,31,39])
assert.deepEqual(stories.filter(s=>s.key).map(s=>s.key),['incident','contract','pilot','review'])
assert.ok(stories.every(s=>/^[apis]+$/.test(s.tags)))
for(const s of stories){
 assert.equal(new URL(s.url).protocol,'https:')
 assert.equal(new Date(s.date).toISOString().slice(0,10),s.date)
 assert.ok(s.title&&s.body&&s.source)
}
for(let week=1;week<=221;week++){
 const g=calendar(week),before=JSON.stringify(g)
 const items=archive(g)
 assert.deepEqual(items,stories.filter(s=>s.date<=cutoff(g)).sort((a,b)=>b.date.localeCompare(a.date)))
 assert.ok(cutoff(g)>cutoff(calendar(week-1)))
 assert.equal(JSON.stringify(g),before)
}
for(let year=2023;year<=2026;year++){
 const g=calendar(13+52*(year-2022))
 assert.equal(cutoff(g),year+'-12-31')
 assert.deepEqual(archive(D.restore(JSON.parse(JSON.stringify(g)))),archive(g))
}
assert.equal(archive({...start,startYear:2027,startQuarter:1}).length,stories.length)
{
 const g=D.fresh(17)
 Object.assign(g,{skills:[40,40,40,40,90],stage:1,cash:10000})
 assert.ok(D.hire(g,g.pool[0]))
 for(let i=0;i<52;i++){
  assert.ok(D.tick(g))
  while(g.queue.length){
   assert.ok(!['ask','event','bill','talk','story'].includes(g.queue[0].kind),g.queue[0].kind)
   assert.ok(D.choose(g,0))
  }
 }
 assert.ok(g.past.length)
 g.morale[g.team[0]].value=75 // Hold director support constant for this archive check.
 g.stage=2;g.skills=[62,60,61,40,90]
 assert.ok(!g.rights[0]&&D.permit(g,0)&&g.rights[0])
}
{
 const g=D.fresh(21),k=g.pool[0]
 assert.ok(D.hire(g,k))
 g.morale[k].value=45
 g.week=8
 D.tick(g)
 assert.equal(g.queue[0].topic,'retain')
 assert.ok(D.choose(g,1))
 assert.ok(g.morale[k].value<50)
 for(let i=0;i<10;i++){
  assert.ok(D.tick(g))
  while(g.queue.length){
   assert.notEqual(g.queue[0].kind,'talk')
   assert.ok(D.choose(g,0))
  }
 }
}
{
 const g=D.fresh(42),k=g.pool[0],E=D.enterprise
 assert.ok(D.hire(g,k)&&D.assign(g,0,k))
 g.company.tier=1
 g.candidates[k][1][4]=70
 g.week=13
 assert.equal(E.draw(g),null)
 g.week++
 const offer=E.draw(g),pay=g.partners[k][2]
 assert.equal(offer.id,'poach')
 assert.ok(E.resolve(g,offer,0))
 assert.ok(g.partners[k][2]>pay)
 assert.equal(E.draw(g),null)
 g.company.tier=2
 Object.assign(g.markets[0],{use:50,share:39})
 assert.equal(E.draw(g),null)
 g.markets[0].share=40
 const standard=E.draw(g)
 assert.equal(standard.id,'standard')
 assert.ok(E.resolve(g,standard,0))
 const reload=D.restore(JSON.parse(JSON.stringify(g)))
 assert.equal(E.draw(reload).follow.id,'fork')
 assert.equal(E.draw(reload),null)
}

// The public date only unlocks an opportunity. No reading or clicking required.
const DATES=require('../site/content/chronicle.js')
const at=key=>{
 const g=D.fresh(507)
 while(!DATES.reached(g,key))g.week++
 Object.assign(g,{cash:10000,skills:[65,65,65,65,84],stage:2})
 g.nextEvent=1
 return g
}
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
{
 const g=at('review')
 g.lines[5].lv=D.limit(5)
 g.week--
 assert.equal(D.world.billOpen(g,4),false)
 assert.equal(D.parliament.issues(g)[4].ready,false)
 g.week++
 assert.ok(D.parliament.issues(g)[4].ready)
 g.nextBill=g.week
 assert.ok(D.tick(g))
 assert.equal(g.bill.id,4)
 assert.equal(g.bill.left,12)
 assert.equal(g.laws.length,0)
 const baseline=[0,4,5].map(i=>D.speed(g,i))
 g.bill.shift=100
 g.seed=1
 for(let j=0;j<12;j++){
  while(g.queue.length)assert.ok(D.choose(g,0))
  assert.ok(D.tick(g))
 }
 assert.ok(D.law(g,4))
 g.skills[4]=85
 assert.equal(D.speed(g,0),baseline[0])
 assert.ok(Math.abs(D.speed(g,4)/baseline[1]-1.35)<1e-6)
 g.skills[4]=74
 assert.ok(Math.abs(D.speed(g,0)/baseline[0]-.75)<1e-6)
 assert.equal(D.speed(g,5),baseline[2])
 assert.ok(!D.parliament.issues(g)[4].ready)// Enactment no longer schedules repeal.
}
{
 let g=at('pilot')
 assert.ok(!D.startPilot(g,5))
 g.lines[5].lv=2
 g.lines[0].lv=1
 g.week--
 assert.ok(!D.startPilot(g,5))
 g.week++
 assert.ok(!D.startPilot(g,0))
 const before=D.economic(g).growth[5]
 assert.ok(D.startPilot(g,5))
 assert.equal(D.economic(g).growth[5],before*4)
 assert.ok(!D.startPilot(g,5))
 for(let j=0;j<13;j++){
  assert.equal(D.economic(g).outputs[D.MARKET.INDUSTRY].sales,0)
  assert.ok(D.tick(g))
  while(g.queue.length)assert.ok(D.choose(g,0))
  if(j===6)g=reload(g)
 }
 assert.ok(!g.lines[5].pilotLeft&&D.economic(g).outputs[D.MARKET.INDUSTRY].sales>0)
 assert.ok(!D.startPilot(g,5))
 assert.equal(D.world.decision(g),undefined)
 g.week=at('contract').week
 assert.ok(D.tick(g))
 assert.equal(g.queue[0].id,'renewal')
 const civil=reload(g),full=reload(g)
 assert.ok(D.choose(civil,0)&&D.choose(full,1))
 assert.ok(civil.support>full.support)
 assert.ok(D.economic(civil).growth[5]>D.economic(full).growth[5])
 assert.ok(D.economic(civil).income<D.economic(full).income)
 assert.ok(!D.world.decision(reload(full))&&!D.world.decision(reload(civil)))
}
{
 const g=at('incident')
 g.stage=2;g.skills=[62,60,61,40,90]
 g.skills[4]=69
 g.rec=D.cycle(g)-1
 const safe=reload(g)
 safe.rights[0]=true
 safe.skills[4]=90
 assert.ok(D.tick(safe)&&!safe.company.protocol)
 assert.ok(D.tick(g)&&!g.company.protocol)
 assert.ok(D.permit(g,0))
 assert.ok(D.tick(g))
 assert.equal(g.queue[0].id,'evaluation')
 const auto=reload(g)
 assert.ok(D.choose(auto,1)&&D.choose(g,0))
 assert.equal(D.cycle(g),D.cycle(auto)+2)
 assert.ok(D.recursionEffect(g)>=D.recursionEffect(auto))
 assert.ok(!D.world.decision(reload(g))&&!D.world.decision(reload(auto)))
}
