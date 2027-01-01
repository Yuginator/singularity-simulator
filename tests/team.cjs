const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const step=g=>{while(g.queue.length)assert.ok(D.choose(g,1)||D.choose(g,0));assert.ok(D.tick(g))}
assert.deepEqual(D.fresh(5),D.fresh(5))
assert.notDeepEqual(D.fresh(1).candidates,D.fresh(2).candidates)
let total=[0,0],special=[0,0]
for(let seed=1;seed<=60;seed++){
 const base=D.fresh(seed)
 assert.equal(new Set(base.pool.map(k=>base.candidates[k][0])).size,5)
 for(const big of [0,1]){
  const g=structuredClone(base)
  g.cash=4000;g.request=900;g.nextEvent=g.nextBill=999
  if(big){
   g.skills=[84,81,85,82,89];g.cards=140;g.people=36
   g.lines.forEach(t=>t.lv=4)
   g.markets.forEach(m=>{m.use=77;m.share=43})
  }
  const k=g.pool[0],person=structuredClone(g.candidates[k])
  assert.ok(D.hire(g,k))
  for(let week=0;week<16;week++)step(g)
  assert.deepEqual(g.candidates[k],person)
  assert.ok(!g.pool.includes(k))
  assert.deepEqual(g,D.restore(JSON.parse(JSON.stringify(g))))
  for(const j of g.pool){
   const [,points]=g.candidates[j],tags=g.partners[j][3]
   assert.equal(points.length,5);assert.ok(points.every(v=>v>0&&v<=100))
   assert.ok(tags.length>0&&tags.length<=3&&tags.every(t=>D.traits[t]))
   total[big]+=D.sum(points)/5
   special[big]+=tags.length
  }
 }
}
console.log('Average ability and traits across 300 applicants per group',total.map(n=>n/300),special.map(n=>n/300))
assert.ok(total[1]>total[0]+300*10&&special[1]>special[0])
{
 const g=D.fresh(888)
 g.cash=600;g.week=8;g.nextBill=g.nextEvent=99
 assert.ok(D.hire(g,0))
 g.foes.forEach(r=>r.next=99)
 g.morale[0].value=38
 step(g)
 assert.equal(g.queue[0].topic,'retain')
 const ignored=structuredClone(g)
 assert.ok(D.choose(g,0));assert.equal(g.morale[0].value,58)
 assert.ok(D.choose(ignored,1));assert.equal(ignored.morale[0].value,28)
 ignored.week=13;ignored.foes.forEach(f=>f.next=99);ignored.seed=2000
 step(ignored)
 assert.equal(ignored.team.length,0)
 assert.ok(ignored.queue.some(q=>q.kind==='quit'))
 assert.equal(g.team.length,1)
}
// A legacy signed lead, a rehire and a pending resignation keep their identities.
{
 const g=D.fresh(118)
 for(const key of ['pool','talentSeed','partners','candidates'])delete g[key]
 g.team=[0];g.morale={0:{value:62,history:[]}}
 g.labs[0].lead=0;g.ban={0:1,2:1,11:14}
 g.queue=[{kind:'quit',id:11}]
 const saved=D.restore(g)
 assert.equal(saved.candidates[0][0],'沈知微')
 assert.equal(saved.morale[0].value,62)
 assert.ok(!D.available(saved).includes(0))
 assert.ok(D.available(saved).includes(2))
 assert.equal(saved.candidates[2][0],'林朝')
 assert.equal(saved.candidates[11][4],11)
 assert.deepEqual(D.restore(JSON.parse(JSON.stringify(saved))),saved)
}
