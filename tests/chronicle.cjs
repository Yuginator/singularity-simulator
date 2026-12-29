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
assert.equal(stories.length,192)
assert.equal(new Set(stories.map(s=>s.date+s.url)).size,stories.length)
assert.deepEqual([1,2,3].map(g=>stories.filter(s=>s.year>=2023&&s.group===g).length),[93,31,67])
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
