const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening}=require('../site/checkpoints')
const demo=()=>opening(D,15)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const I=D.interviews,C=D.commitments,k=4,job=6
function play(g,n){
 while(n--){
  while(g.queue.length)assert.ok([0,1,2,3].some(a=>D.choose(g,a)))
  assert.ok(D.tick(g))
 }
}
function negotiate(g,role=job){
 assert.ok(I.begin(g,k))
 assert.equal(I.current(g,k).step,'role')
 assert.ok(I.answer(g,k,'role',role))
 return I.current(g,k)
}
function sign(g,entry=-1,role=job){
 negotiate(g,role)
 assert.ok(I.sign(g,k,entry))
}
{
 const g=demo(),before=structuredClone(g)
 const o=I.offer(g,k)
 assert.deepEqual([o.job,o.low,o.high],[job,8,18])
 assert.deepEqual(o,I.offer(reload(g),k))
 assert.deepEqual(g,before)
 assert.ok(!I.sign(g,k,-1))
 const d=negotiate(g,-1)
 assert.equal(d.ask,14)
 assert.ok(!I.answer(g,k,'pay',19))
 assert.ok(I.answer(g,k,'pay',d.low))
 const copy=reload(g)
 assert.ok(I.begin(copy,k))
 assert.equal(I.current(copy,k).step,'declined')
 assert.ok(!I.answer(copy,k,'pay',17))
 assert.ok(!I.sign(copy,k,-1))
 assert.equal(g.cash,before.cash)
 assert.ok(!g.team.includes(k))
}
{
 const g=demo(),d=negotiate(g,-1)
 assert.equal(d.ask,14)
 assert.ok(I.answer(g,k,'pay',d.high))
 g.cash=d.fee-1
 assert.ok(!I.sign(g,k,-1))
 assert.ok(!g.team.includes(k))
 g.cash=d.fee
 assert.ok(I.sign(g,k,-1))
 assert.equal(g.cash,0)
 assert.equal(g.morale[k].promise,undefined)
 assert.equal(g.morale[k].value,83)
 assert.equal(D.post(g,k),-1)
 assert.ok(!I.sign(g,k,-1))
 assert.equal(g.partners[k][2],1.8)
 assert.ok(D.leave(g,k))
 assert.equal(g.partners[k][2],1.1)
}
{
 const g=demo(),good=demo(),poor=demo()
 good.ethos={version:2,active:[5]}
 poor.ethos={version:2,active:[4]}
 assert.equal(negotiate(g).ask,11)
 assert.equal(negotiate(good).ask,9)
 assert.equal(negotiate(poor).ask,13)
 assert.ok(I.answer(g,k,'pay',8))
 const copy=reload(g)
 assert.equal(I.current(copy,k).step,'counter')
 assert.equal(I.current(copy,k).pay,10)
 assert.ok(!I.revisitRole(copy,k))
 assert.ok(!I.answer(copy,k,'pay',9))
 assert.ok(I.sign(copy,k,-1))
 assert.equal(reload(copy).partners[k][2],1)
 assert.equal(copy.morale[k].value,72)
 assert.equal(C.active(copy,k).source,'interview')
}
{
 // Handing off the day after delivery, or after four weeks, is a breach.
 const g=demo(),cash=g.cash
 sign(g)
 assert.equal(g.cash,cash-22)
 assert.equal(D.post(g,k),job)
 assert.equal(g.morale[k].value,75)
 play(g,2)
 assert.equal(C.active(g,k).progress,0)
 assert.ok(D.start(g,job,2,3))
 g.lines[1].p=.999
 play(g,1)
 assert.equal(C.active(g,k).delivered,true)
 for(const n of [0,3]){
  const a=reload(g)
  play(a,n)
  const before=a.morale[k].value
  assert.ok(n?D.move(a,1,k):D.assign(a,job,-1))
  assert.equal(a.morale[k].value,before-50)
  assert.equal(a.morale[k].promise.status,'broken')
  play(a,1)
  assert.equal(a.morale[k].value,before-50)
 }
 play(g,11)
 assert.ok(C.active(g,k))
 play(g,1)
 assert.equal(g.morale[k].promise.status,'kept')
 play(g,2)
 assert.equal(g.morale[k].history.filter(h=>h[2]==='兑现入职承诺').length,1)
 assert.ok(!g.queue.some(q=>q.kind==='promise'))
}
{
 const g=demo()
 assert.ok(D.assign(g,job,g.team[2]))
 sign(g)
 assert.equal(D.post(g,k),-1)
 assert.equal(g.lines[1].lead,g.team[2])
 assert.equal(C.owner(g,job),k)
 assert.match(I.blocked(g,g.pool[0],job),/傅竹/)
 assert.ok(D.start(g,job,2,3))
 play(g,1)
 assert.equal(C.active(g,k).progress,0)
 assert.ok(D.move(g,job,k))
 play(g,1)
 assert.equal(C.active(g,k).progress,1)
 assert.ok(D.leave(g,k))
 assert.equal(C.owner(g,job),undefined)
 play(g,11)
 assert.ok(!g.queue.some(q=>q.kind==='promise'))
}
{
 const g=demo()
 sign(g)
 play(g,12)
 assert.ok(!g.queue.length)
 const last=reload(g)
 assert.ok(D.start(last,job,2,3))
 play(last,1)
 assert.ok(C.active(last,k).started)
 assert.ok(!last.queue.some(q=>q.kind==='promise'))
 play(g,1)
 const a=reload(g),b=reload(g),c=reload(g)
 assert.equal(a.queue[0].kind,'promise')
 const before=a.morale[k].value
 assert.ok(!D.choose(a,2))
 assert.ok(D.choose(a,0))
 assert.equal(a.morale[k].value,before-8)
 assert.equal(C.active(a,k).due,a.week+5)
 assert.ok(D.start(a,job,2,3))
 play(a,13)
 assert.equal(a.morale[k].promise.status,'kept')
 assert.ok(D.choose(b,1))
 assert.equal(b.morale[k].value,before-50)
 assert.ok(D.quitChance(b,k)>0)
 assert.ok(D.choose(c,0))
 play(c,6)
 assert.equal(c.morale[k].promise.status,'broken')
 assert.equal(c.morale[k].history.filter(h=>h[2]==='未兑现入职承诺').length,1)
 assert.ok(!c.queue.some(q=>q.kind==='promise'))
 const d=reload(c)
 d.week=39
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
 // Long work also has to ship. A short experiment does not release the lead early.
 const g=demo()
 g.partners[k][3]=['AI 安全主义者','忠诚']
 assert.equal(I.offer(g,k).job,4)
 sign(g,-1,4)
 assert.ok(D.start(g,4,2,3))
 const a=reload(g)
 for(let i=0;i<13;i++){a.labs[4].p=0;play(a,1)}
 assert.ok(C.active(a,k))
 a.labs[4].p=.999
 play(a,1)
 assert.equal(a.morale[k].promise.status,'kept')
 g.labs[4].p=.999
 play(g,1)
 assert.ok(C.active(g,k))
 play(g,12)
 assert.equal(g.morale[k].promise.status,'kept')
}
{
 const g=demo()
 sign(g,1)
 assert.equal(D.post(g,k),1)
 assert.equal(C.active(g,k).job,6)
 assert.ok(D.start(g,job,2,3))
 assert.ok(D.permit(g,1))
 play(g,1)
 assert.equal(g.lines[1].lead,-1)
}
{
 const g=demo()
 assert.ok(D.assign(g,job,k))
 g.morale[k].promise={job,progress:3,due:g.week+3,status:'active',penalty:50,delay:8}
 const old=reload(g)
 assert.ok(D.start(old,job,2,3))
 play(old,1)
 assert.equal(old.morale[k].promise.status,'kept')
}
{
 const g=demo()
 sign(g)
 assert.equal(D.careers.record(g,k),null)
 assert.ok(D.start(g,6,2,3))
 play(g,2)
 assert.equal(D.careers.record(g,k).key,'signature')
 assert.ok(g.careerNews[k])
 g.candidates[k][1][4]=95
 play(g,2)
 assert.ok(!D.careers.record(g,k).done)
 while(g.lines[1].lv===1&&g.week<60)play(g,1)
 assert.ok(D.launches.present(g,1,0))
 play(g,1)
 assert.ok(D.careers.record(g,k).done)
 assert.equal(g.morale[k].history.filter(h=>h[2]==='达成个人目标').length,1)
 const a=demo()
 a.candidates[k][7]=a.candidates[k][4]=348972
 assert.ok(!D.careers.record(a,k))
 assert.ok(I.begin(a,k))
 assert.equal(D.careers.record(reload(a),k).reason,'面试')
 a.credits={[k]:{face:a.candidates[k][4],works:{1:1},shows:1,hits:1}}
 assert.equal(I.offer(a,k).job,6)
 assert.ok(I.offer(a,k).returning)
 a.candidates[k][7]=a.candidates[k][4]=348975
 assert.ok(!I.offer(a,k).returning)
 assert.ok(!I.current(a,k))
 assert.ok(!D.careers.record(a,k))
 sign(a,-1,-1)
 a.lines[0].lv=2;D.discover(a,true)
 a.unemployment=10
 play(a,1)
 assert.equal(D.careers.record(a,k).key,'public')
 assert.ok(!C.active(a,k))
}
{
 // Flexible candidates can sign immediately. Appointing one still does not
 // bind the company to a quarter-long promise.
 for(const entry of [-1,6]){
  const g=opening(D,16)
  assert.ok(I.begin(g,3))
  const d=I.current(g,3)
  assert.deepEqual([d.step,d.ask,d.job],['pay',9,-1])
  assert.ok(!I.answer(g,3,'role',job))
  assert.ok(!I.revisitRole(g,3))
  assert.ok(I.sign(g,3,entry))
  assert.equal(D.post(g,3),entry)
  assert.equal(g.partners[3][2],.9)
  assert.equal(g.morale[3].value,75)
  assert.ok(!C.active(g,3))
 }
}
{
 const g=demo()
 assert.ok(I.begin(g,k))
 const alt=I.roleOptions(g,k,-1)[1]
 const d=I.current(g,k)
 assert.deepEqual([job,alt,-1].map(i=>I.quote(d,i)),[11,13,14])
 assert.ok(!I.answer(g,k,'vision',1))
 assert.ok(!I.answer(g,k,'question',1))
 assert.ok(I.answer(g,k,'role',alt))
 assert.equal(d.ask,13)
 assert.ok(I.revisitRole(g,k))
 assert.ok(I.answer(g,k,'role',job))
 assert.ok(I.answer(g,k,'pay',10))
 assert.equal(I.current(g,k).step,'agreed')
 assert.ok(!I.revisitRole(g,k))
 assert.ok(!C.active(g,k))
 assert.ok(I.sign(g,k,-1))
 assert.equal(C.active(g,k).job,job)
}
{
 // A half-finished old interview skips the removed questions. Existing
 // prices, accepted counteroffers, rejections and signed deals stand.
 for(const step of ['question','vision','role','pay','counter','agreed','declined']){
  const g=demo()
  g.talks={[k]:{...I.offer(g,k),step,fit:{score:0,shared:[],clashes:[],aim:1},
   topic:0,match:false,ask:17,role:-1}}
  if(['counter','agreed'].includes(step))g.talks[k].pay=16
  const a=reload(g)
  assert.ok(I.begin(a,k))
  if(['question','vision','role'].includes(step)){
   assert.equal(I.current(a,k).step,'role')
   assert.ok(!I.sign(a,k,-1))
  }else if(step==='declined')assert.ok(!I.sign(a,k,-1))
  else{
   assert.ok(I.sign(a,k,-1))
   assert.equal(a.partners[k][2],step==='pay'?1.7:1.6)
  }
 }
}
console.log('Interview pay, personal goals, commitments, transfers, deadlines and legacy agreements passed')
