const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening}=require('../site/checkpoints')
const demo=()=>opening(D,13)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const I=D.interviews,k=4,job=6
const sign=g=>assert.ok(I.sign(g,k,-1,true))
function play(g,n){
 while(n--){
  while(g.queue.length)assert.ok([0,1,2,3].some(a=>D.choose(g,a)))
  assert.ok(D.tick(g))
 }
}
{
 const g=demo(),before=structuredClone(g)
 const o=I.offer(g,k)
 assert.equal(o.job,job)
 assert.deepEqual(o,I.offer(reload(g),k))
 assert.deepEqual(g,before)
 g.cash=o.flex-1
 assert.ok(!I.sign(g,k,-1,false))
 assert.ok(!g.team.includes(k))
 g.cash=o.flex
 assert.ok(I.sign(g,k,-1,false))
 assert.equal(g.cash,0)
 assert.equal(g.morale[k].promise,undefined)
 assert.equal(D.post(g,k),-1)
 assert.ok(!I.sign(g,k,-1,true))
}
{
 const g=demo(),cash=g.cash
 sign(g)
 assert.equal(g.cash,cash-22)
 assert.equal(D.post(g,k),job)
 assert.equal(g.morale[k].value,75)
 play(g,2)
 assert.equal(I.active(g,k).progress,0)
 assert.ok(D.start(g,job,2,3))
 play(g,2)
 assert.equal(I.active(g,k).progress,2)
 const copy=reload(g)
 play(copy,2)
 assert.equal(copy.morale[k].promise.status,'kept')
 assert.equal(copy.morale[k].value,87)
 play(copy,10)
 assert.equal(copy.morale[k].history.filter(h=>h[2]==='兑现入职承诺').length,1)
 assert.ok(!copy.queue.some(q=>q.kind==='promise'))
}
{
 const g=demo()
 assert.ok(D.assign(g,job,g.team[2]))
 sign(g)
 assert.equal(D.post(g,k),-1)
 assert.equal(g.lines[1].lead,g.team[2])
 const other=g.pool[0]
 g.candidates[other][1][4]=90
 g.candidates[other][5]=1
 g.candidates[other][4]=g.candidates[k][4]+5
 assert.equal(I.offer(g,other).conflict,k)
 assert.ok(!I.sign(g,other,-1,true))
 assert.ok(D.start(g,job,2,3))
 play(g,1)
 assert.equal(I.active(g,k).progress,0)
 assert.ok(D.move(g,job,k))
 play(g,1)
 assert.equal(I.active(g,k).progress,1)
 assert.ok(D.move(g,1,k))
 play(g,1)
 assert.equal(I.active(g,k).progress,1)
 assert.ok(D.leave(g,k))
 assert.equal(I.owner(g,job),undefined)
 play(g,11)
 assert.ok(!g.queue.some(q=>q.kind==='promise'))
}
{
 const g=demo()
 sign(g)
 play(g,12)
 assert.ok(!g.queue.length)
 assert.ok(D.start(g,job,2,3))
 play(g,1)
 const a=reload(g),b=reload(g),c=reload(g)
 assert.equal(a.queue[0].kind,'promise')
 assert.equal(I.active(a,k).progress,1)
 const before=a.morale[k].value
 assert.ok(!D.choose(a,2))
 assert.ok(D.choose(a,0))
 assert.equal(a.morale[k].value,before-8)
 assert.equal(I.active(a,k).due,a.week+5)
 play(a,3)
 assert.equal(a.morale[k].promise.status,'kept')
 assert.ok(D.choose(b,1))
 assert.equal(b.morale[k].value,before-50)
 assert.ok(D.quitChance(b,k)>0)
 assert.ok(D.choose(c,0))
 D.assign(c,job,-1)
 play(c,6)
 assert.equal(c.morale[k].promise.status,'broken')
 assert.equal(c.morale[k].history.filter(h=>h[2]==='未兑现入职承诺').length,1)
 assert.ok(!c.queue.some(q=>q.kind==='promise'))
 // A genuinely unhappy partner can leave at the normal quarterly review.
 const d=reload(c)
 d.week=39;d.seed=1972
 let left=false
 for(let seed=0;seed<100&&!left;seed++){
  const copy=structuredClone(d)
  copy.seed=seed*65423
  play(copy,1)
  left=copy.queue.some(q=>q.kind==='quit'&&q.id===k)&&!copy.team.includes(k)
 }
 assert.ok(left)
}
{
 const g=demo()
 sign(g)
 play(g,9)
 assert.ok(D.start(g,job,2,3))
 play(g,4)
 assert.equal(g.morale[k].promise.status,'kept')
 assert.ok(!g.queue.some(q=>q.kind==='promise'))
}
{
 const g=demo()
 g.candidates[k][5]=0
 g.partners[k][3]=['AI 安全主义者','忠诚']
 assert.equal(I.offer(g,k).job,4)
 sign(g)
 assert.ok(D.start(g,4,2,3))
 g.labs[4].p=.999
 play(g,1)
 assert.equal(g.morale[k].promise.status,'kept')
}
{
 const g=demo()
 assert.ok(I.sign(g,k,1,true))
 assert.equal(D.post(g,k),1)
 assert.equal(I.active(g,k).job,6)
 assert.ok(D.start(g,job,2,3))
 D.setPlan(g,[3],100,10,0)
 play(g,1)
 assert.equal(g.lines[1].lead,-1)
}
{
 // Rehired partners remember their work. A newly generated person
 // occupying a recycled candidate ID must never inherit the preference.
 const g=demo()
 g.candidates[k][5]=0
 g.credits={[k]:{face:g.candidates[k][4],works:{1:1},shows:1,hits:1}}
 assert.equal(I.offer(g,k).job,6)
 assert.ok(I.offer(g,k).returning)
 g.candidates[k][4]++
 assert.ok(!I.offer(g,k).returning)
 assert.ok(I.offer(g,k).job<D.labCount)
}
console.log('Interviews, sign-on fees, roles, deadlines, reloading, remedies and resignations passed')
