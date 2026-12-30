const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const race=require('../site/systems/intelligence.js')
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function advance(g){
 while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
 assert.ok(D.tick(g))
}
function setModel(r,score){
 r.skills=Array(4).fill(score)
 r.power=score
 r.next=999
}
{
 const g=D.fresh(1)
 assert.equal(race.stage({skills:[89,90,100,100]}),2)
 assert.equal(race.stage({skills:[99,99,99,29.9]}),0)
 for(const r of g.foes.slice(0,2))setModel(r,30)
 g.skills=[30,30,30,30,85]
 advance(g)
 assert.deepEqual(g.race[1],{week:1,firms:[0,1,2]})
 assert.equal(g.queue.filter(q=>q.kind==='stage').length,1)
 assert.ok(!g.queue.some(q=>q.kind==='frontier'))
 assert.equal(g.foes[0].business.last.ai,undefined)
 const saved=reload(g)
 assert.deepEqual(saved.race,g.race)
 for(let i=0;i<6;i++)advance(saved)
 const r=saved.foes[0]
 assert.ok(r.business.last.ai.compute>0)
 assert.equal(r.rewrites,1)
 assert.equal(r.power,30.4)
 assert.deepEqual(r.skills,[31.6,30,30,30])
 delete saved.race
 assert.deepEqual(reload(saved).race[1],{week:0,firms:[]})
}
{
 const g=D.fresh(2)
 const [a,b]=g.foes
 setModel(a,30)
 advance(g)
 assert.deepEqual(g.queue.filter(q=>q.kind==='frontier'),[{kind:'frontier',id:1}])
 assert.equal(D.tick(g),false)
 setModel(b,30)
 advance(g)
 assert.ok(!g.queue.some(q=>q.kind==='frontier'))
 assert.deepEqual(g.race[1].firms,[1])
 setModel(a,60)
 advance(g)
 assert.deepEqual(g.race[2],{week:3,firms:[1]})
 assert.ok(g.queue.some(q=>q.kind==='frontier'&&q.id===2))
 a.business.last.net=12
 const project=race.expansion(g,a,id=>a.portfolio.find(t=>t.id===id)?.lv||0)
 assert.ok(project)
 assert.notEqual(project.id,a.build?.id)
 a.expansion={...project,left:.1}
 advance(g)
 assert.ok(a.business.last.ai.team)
 assert.ok(a.portfolio.some(t=>t.id===project.id))
 assert.equal(a.moves.filter(m=>m[1]==='launch'&&m[2]===project.id).length,1)
 setModel(a,90)
 advance(g)
 assert.deepEqual(g.race[3],{week:5,firms:[1]})
 assert.ok(!g.end)
}
{
 const r={stage:2,skills:[61,62,68,60],expansion:{id:1},business:{cash:500,pace:1,last:{net:-10}}}
 const plan=race.operatingPlan(r,20,false)
 assert.ok(plan.self&&plan.team&&plan.compute>0&&plan.staff>0)
 assert.ok(!race.operatingPlan(r,20,true).self)
 r.business.cash=79
 const low=race.operatingPlan(r,20,false)
 assert.ok(!low.self&&!low.team&&low.compute<plan.compute)
 r.business.last.ai=low
 r.rec=5
 race.improve(r)
 assert.equal(r.rec,5)
 r.business.last.ai=plan
 race.improve(r)
 assert.deepEqual(r.skills,[61,62,68,60.8])
}
console.log('Stage boundaries, firsts, ties, funded upgrades, parallel delivery and saves passed')
