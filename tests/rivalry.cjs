const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const demo=()=>opening(D,18)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const step=(g,n=1)=>{
 while(n--){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
  for(const m of g.markets){
   assert.equal(D.round(D.sum(m.others)+m.share),100)
   assert.ok([m.share,...m.others].every(n=>n>=0&&n<=100))
   const f=m.flow
   assert.ok(Math.abs(f.fresh+f.incoming-f.outgoing+(f.event||0)-f.net)<.21)
   assert.ok(Math.abs(f.incoming-f.outgoing-D.sum(f.exchanges))<.45)
  }
 }
}
const race=D.rivalry
{
 const g=demo(),k=g.lines[0].lead
 const out=D.economic(g).outputs[0],prior=structuredClone(g)
 assert.equal(g.candidates[k][6],2)
 const bonus=race.quote(g,0,2,3,out)
 assert.deepEqual(g,prior)
 g.candidates[k][6]=0
 assert.equal(bonus.left-race.quote(g,0,2,3,out).left,5)
 g.candidates[k][6]=2
 for(const args of [[0,0,1],[0,3,1],[3,2,1],[0,7,2],[0,2,4],[0,2,0]])assert.ok(!race.begin(g,...args))
 g.queue.push({kind:'event',id:1})
 assert.ok(!race.begin(g,0,2,1))
 g.queue=[]
 assert.deepEqual(g,prior)
 const demoOnly=demo(),cheap=demo(),idle=demo()
 assert.ok(race.begin(g,0,2,3))
 assert.ok(!race.begin(g,0,1,2))
 assert.ok(race.begin(demoOnly,0,2,1))
 assert.ok(race.begin(cheap,0,2,2))
 assert.equal(D.economic(cheap).outputs[0].sales,D.round(out.sales*.75))
 assert.equal(D.economic(cheap).outputs[3].sales,D.economic(g).outputs[3].sales)
 step(g,3)
 assert.ok(g.contest.rallied)
 const copy=reload(g)
 step(g,3);step(copy,3)
 assert.deepEqual(copy,g)
 step(demoOnly,6);step(cheap,6);step(idle,6)
 assert.ok(!g.contest&&g.lastContest.net>0&&demoOnly.lastContest.net<0)
 assert.ok(g.markets[0].share>demoOnly.markets[0].share)
 assert.ok(g.markets[0].others[1]<demoOnly.markets[0].others[1])
 assert.ok(D.economic(g).income>D.economic(demoOnly).income)
 assert.equal(g.lastContest.winner,g.candidates[k][0])
 assert.equal(g.candidates[k][1][4],prior.candidates[k][1][4]+3)
 assert.equal(g.morale[k].value,87)
 assert.equal(g.morale[k].contributions.length,2)
 assert.equal(g.lastContest.rounds.length,6)
 assert.ok(idle.contest.attack&&idle.contest.plan===3)
 assert.ok(idle.cash>=cheap.cash)
 assert.equal(g.lastContest.startShare,31)
 assert.equal(g.lastContest.endShare,g.markets[0].share)
 const cooldown=reload(g)
 cooldown.foes[0].portfolio[0].ad={id:1,left:8}
 race.challenge(cooldown)
 assert.ok(!cooldown.contest)
 const income=D.economic(g).outputs[0].sales
 assert.ok(race.begin(g,0,2,2))
 step(g)
 assert.ok(race.switchPlan(g,1))
 assert.ok(!race.switchPlan(g,2))
 assert.equal(race.discount(g,0),1)
 assert.ok(income>0)
}
{
 const g=demo(),k=g.lines[0].lead
 assert.ok(race.begin(g,0,2,3))
 step(g,2);D.leave(g,k)
 step(g,4)
 assert.equal(g.lastContest.winner,undefined)
 assert.equal(g.lastContest.rounds.at(-1).plan,0)
 assert.ok(!race.begin(g,0,2,3))
 const idle=demo()
 D.assign(idle,5,-1)
 step(idle)
 assert.ok(idle.contest.attack&&!idle.contest.plan)
 assert.ok(race.switchPlan(idle,2))
}
{
 const g=demo()
 D.assign(g,5,-1)
 g.lines[0].lv=1
 g.lines[6].lv=D.maxLevel
 g.lines[6].faithful=1e5
 assert.ok(race.begin(g,0,2,1))
 step(g)
 assert.ok(g.contest.rounds[0].gap<0)
 assert.ok(!g.contest.rounds[0].shift)
}
{
 const g=demo(),k=g.lines[0].lead
 step(g,4)
 const t=g.lines[0],copy=structuredClone(g)
 delete copy.lines[0].referral
 assert.equal(t.referral.through,g.week+3)
 assert.ok(D.economic(g).growth[0]>D.economic(copy).growth[0])
 step(g,4)
 assert.ok(t.referral.through<g.week)
 assert.equal(g.morale[k].contributions.filter(n=>n.headline.includes('介绍')).length,1)
}
{
 const g=D.fresh(2)
 assert.ok(D.hire(g,0))
 const lab=g.labs[0]
 D.assign(g,0,0);D.start(g,0,2,3)
 step(g,2)
 lab.p=.999;g.seed=1900
 const fee=g.books.lines[0].opening
 step(g)
 assert.equal(lab.p,.75)
 assert.ok(lab.run&&lab.retry&&g.bulletins[0].rescued)
 assert.equal(g.books.lines[0].opening,fee)
 assert.equal(g.morale[0].value,75)
 assert.equal(reload(g).labs[0].p,.75)
 lab.p=.999;g.seed=1900
 step(g)
 assert.ok(!lab.run&&!lab.retry)
}
{
 const g=D.fresh(40)
 D.hire(g,0);g.cash=1000
 step(g,13)
 assert.equal(g.powerDeal.through,17)
 const normal=structuredClone(g)
 delete normal.powerDeal
 assert.ok(D.economic(g).power<D.economic(normal).power)
 step(g,4)
 assert.ok(g.week>g.powerDeal.through)
}
{
 const old=demo()
 old.candidates[0].length=6
 old.candidates[0][2]='飞鸟算法审计员'
 const g=reload(old)
 assert.equal(g.candidates[0][2],'AI 合规顾问')
 assert.equal(g.candidates[0][6],undefined)
 assert.deepEqual(g,reload(g))
}
console.log('Contests, real transfers, switching, defense, alumni, partner support and legacy saves passed')
