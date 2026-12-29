const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening}=require('../site/checkpoints')
const L=D.launches
const demo=()=>opening(D,12)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function play(g,n){
 while(n--){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  assert.ok(D.tick(g))
 }
}
{
 const g=reload(demo()),draft=g.premieres[0],k=draft.host.k
 assert.equal(draft.level,3)
 assert.equal(draft.host.fame,84)
 assert.ok(g.lines[1].run)
 const cash=g.cash,fee=draft.fees[2],cost=g.books.lines[6].marketing,markets=structuredClone(g.markets)
 L.queue(g,1)
 assert.equal(g.premieres.length,1)
 assert.ok(!L.present(g,0,2))
 assert.ok(!L.present(g,1,3))
 assert.ok(L.present(g,1,2))
 assert.ok(!L.present(g,1,2))
 assert.equal(g.cash,D.round(cash-fee))
 assert.equal(g.books.lines[6].marketing,cost+fee)
 assert.deepEqual(g.markets,markets)
 assert.equal(L.promotion(g,1,3,80),3.5)
 let last=4
 for(let i=0;i<3;i++){
  const reach=L.promotion(g,1,1,80)
  assert.ok(reach<last&&reach>1)
  last=reach
  play(g,1)
  assert.ok(!g.launchNews)
 }
 const restored=reload(g)
 play(g,1);play(restored,1)
 const r=g.launchNews[0]
 assert.deepEqual(r,restored.launchNews[0])
 assert.equal(r.delta,6)
 assert.equal(r.samples.length,4)
 assert.ok(r.signature)
 assert.equal(L.portfolio(g,k).works[1],1)
 assert.equal(L.fame(g.candidates[k][1][4]),'行业传奇')
 assert.equal(L.promotion(g,1,1,80),1)
 play(g,4)
 assert.deepEqual(g.reports[0].launches,[r])
 assert.equal(L.portfolio(g,k).shows,1)
 assert.ok(D.leave(g,k))
 assert.equal(L.promotion(g,1,1,80),.75)
 play(g,7)
 assert.equal(L.promotion(g,1,1,80),.75)
 play(g,1)
 assert.equal(L.promotion(g,1,1,80),1)
}
{
 const g=demo(),k=g.lines[1].lead
 g.skills=[5,5,5,5,88]
 g.foes[0].skills=[99,99,99,99]
 g.foes[0].portfolio.find(t=>t.id===1).lv=7
 assert.ok(L.preview(g,g.premieres[0]).gap<0)
 for(const mode of [0,1,2]){
  const s=structuredClone(g)
  assert.ok(L.present(s,1,mode))
  play(s,4)
  const r=s.lines[1].lastPremiere
  assert.equal(r.delta,[0,-4,-12][mode])
  assert.equal(r.support||0,mode===2?-4:0)
  assert.ok(!L.portfolio(s,k).works[1])
  assert.equal(!!s.launchNews,!!mode)
 }
}
{
 const g=demo(),k=g.lines[1].lead,replacement=g.pool[0]
 assert.ok(L.present(g,1,2))
 assert.ok(D.assign(g,6,replacement))
 play(g,4)
 assert.equal(g.launchNews[0].host.k,k)
 assert.equal(L.portfolio(g,k).shows,1)
 assert.equal(L.portfolio(g,replacement),null)
 const s=demo()
 assert.ok(L.present(s,1,2))
 assert.ok(D.leave(s,k))
 play(s,4)
 assert.equal(s.launchNews[0].delta,0)
 assert.equal(L.portfolio(s,k),null)
}
{
 const g=demo()
 g.cash=1
 assert.ok(!L.present(g,1,2))
 assert.equal(g.cash,1)
 assert.ok(L.present(g,1,0))
 assert.equal(g.cash,1)
 const old=demo()
 old.rights=[false,false,true,false,false,false,false,false]
 const upgraded=reload(old)
 L.automate(upgraded)
 assert.equal(upgraded.premieres.length,1)
 for(const [stage,spare,mode] of [[1,100,1],[2,100,2],[2,20,1],[2,1,0]]){
  const s=demo()
  s.stage=stage
  s.cash=100+spare
  assert.ok(D.setPlan(s,[8],100,10,0))
  L.automate(s)
  assert.equal(s.lines[1].premiere.mode,mode)
  assert.ok(s.cash>=100)
  play(s,4)
  assert.ok(!s.launchNews)
  assert.ok(s.lines[1].lastPremiere)
 }
}
{
 const g=demo()
 g.lines[0].lv=3
 L.queue(g,0)
 assert.equal(g.premieres.length,1)
 g.lines[0].lv=4
 L.queue(g,0)
 assert.equal(g.premieres.length,2)
 g.lines[1].manual=true
 D.setPlan(g,[8],100,10,0)
 L.automate(g)
 assert.equal(g.premieres.length,1)
 assert.ok(g.lines[0].premiere.auto)
 assert.ok(L.present(g,1,1))
 g.lines[1].lv=6
 L.queue(g,1)
 assert.ok(!g.premieres)
 play(g,4)
 assert.equal(g.premieres[0].level,6)
 assert.equal(g.launchNews[0].level,3)
}
{
 const s=demo()
 delete s.premieres
 s.lines[1].lead=-2
 L.queue(s,1)
 assert.equal(s.premieres[0].host.stage,1)
 assert.ok(!L.present(s,1,2))
 assert.ok(L.present(s,1,1))
 play(s,4)
 assert.equal(s.launchNews[0].delta,0)
}
{
 // Same hiring roll, different networks. Only the highest profile counts.
 const applicant=fame=>{
  const g=D.fresh(3)
  assert.ok(D.hire(g,g.pool[0]))
  g.candidates[g.team[0]][1][4]=fame
  play(g,3)
  return D.sum(g.candidates[g.pool.at(-1)][1])
 }
 assert.ok(applicant(70)>applicant(69))
 assert.equal(applicant(70),applicant(89))
 assert.ok(applicant(90)>applicant(89))
}
console.log('Milestones, launch fees, competitive reviews, delegation, credits, departures and saves passed')
