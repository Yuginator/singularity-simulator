const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function company(seed=42){
 const g=D.fresh(seed)
 return Object.assign(g,{cash:1e5,nextEvent:999,nextTalk:999,nextBill:999,request:999})
}
function play(g,n){
 while(n--){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
 }
}
function totals(g){
 const line=g.books.lines[5]
 return [line.income,line.cost+line.opening+line.releaseFees]
}
function check(g,[income,cost]=[0,0]){
 const q=g.reports[0],item=q.lines.find(t=>t.id===0),[total,spent]=totals(g)
 assert.equal(q.weekly.length,13)
 assert.equal(item.income,+(total-income).toFixed(2))
 assert.equal(item.cost,+(spent-cost).toFixed(2))
 assert.equal(item.net,+(item.income-item.cost).toFixed(2))
 assert.equal(q.rank,1+g.foes.filter(f=>f.power>q.score).length)
 assert.equal(q.best,Math.max(...g.foes.map(f=>f.power)))
 assert.equal(q.cash,g.cash)
}
{
 const g=company(),k=g.pool[0]
 assert.ok(D.assign(g,5,k))
 g.candidates[k][1][4]=50
 const before=D.commercial(g,0)
 assert.ok(D.start(g,5,2,3))
 g.lines[0].p=.999
 play(g,1)
 assert.equal(g.candidates[k][1][4],51)
 assert.ok(D.commercial(g,0)>before)
 assert.ok(D.launches.choosePrice(g,0,2))
 play(g,6)
 const copy=reload(g)
 play(g,6);play(copy,6)
 assert.deepEqual(g.reports,copy.reports)
 check(g)
 const old=structuredClone(g.reports[0]),base=totals(g)
 assert.equal(old.lines[0].owner.name,g.candidates[k][0])
 assert.equal(old.people[0].after,g.candidates[k][1][4])
 assert.equal(D.calendar(g,old.week),'2022 Q4')
 assert.ok(D.pricing.change(g,0,3))
 play(g,13);check(g,base)
 assert.deepEqual(old,g.reports[1])
 assert.ok(D.leave(g,k))
 g.candidates[k][0]='替补'
 assert.deepEqual(old,g.reports[1])
 play(g,13*11)
 assert.equal(g.reports.length,12)
 assert.equal(g.reports.at(-1).week,26)
}
{
 // A late manager cannot take the quarterly profit award.
 const g=company()
 const [one,two]=g.pool
 g.lines[0].lv=3
 g.markets[0].use=70;g.markets[0].share=48
 assert.ok(D.assign(g,5,one))
 g.candidates[one][1][4]=30
 play(g,12)
 assert.ok(D.assign(g,5,two))
 play(g,1)
 const q=g.reports[0]
 assert.equal(q.lines[0].owner.k,one)
 assert.equal(q.lines[0].badge,'首次盈利')
 assert.ok(q.people.find(p=>p.k===one).events.some(e=>e.reason.includes('利润第一')))
 assert.ok(!q.people.find(p=>p.k===two))
}
{
 // Save with a legacy ledger loaded half way through the quarter.
 const g=company()
 g.lines[0].lv=2
 play(g,20)
 const old={week:13,income:1,cost:2,score:16,count:0}
 g.reports=[old];delete g.period
 const base=totals(g),copy=reload(g)
 play(copy,6)
 assert.deepEqual(copy.reports[1],old)
 const q=copy.reports[0]
 assert.equal(q.full,false)
 assert.equal(q.since,21)
 assert.equal(q.weekly.length,6)
 assert.equal(q.lines[0].income,+(totals(copy)[0]-base[0]).toFixed(2))
 assert.ok(!q.lines[0].top)
}
{
 const g=company(1900),k=g.pool[0]
 assert.ok(D.assign(g,0,k))
 assert.ok(D.start(g,0,3,6))
 g.labs[0].p=.999
 const before=g.candidates[k][1][4]
 play(g,1)
 assert.ok(g.bulletins[0].failed)
 assert.equal(g.candidates[k][1][4],before-1)
 assert.equal(reload(g).reputation[k].events.length,1)
}
{
 const g=company(),k=g.pool[0]
 g.skills[0]=30 // First breakthrough opens alignment research.
 assert.ok(D.assign(g,4,k))
 assert.ok(D.start(g,4,2,3))
 g.candidates[k][1][4]=99
 play(g,12)
 assert.equal(g.candidates[k][1][4],99)
 play(g,1)
 assert.equal(g.candidates[k][1][4],100)
 assert.equal(g.reputation[k].events[0].delta,1)
}
{
 const g=company()
 play(g,13)
 assert.equal(g.reports[0].people.length,0)
 assert.equal(g.reports[0].lines.length,0)
 assert.ok(!g.queue.length)
}
{
 // The research team which crosses an intelligence threshold is recognized once.
 const g=company(1),k=g.pool[0]
 g.skills=[18,30,30,30,84]
 assert.ok(D.assign(g,0,k))
 g.candidates[k][1][4]=48
 assert.ok(D.start(g,0,3,6))
 assert.ok(D.toggleRenewal(g,0))
 // The same scientist led the work represented by the fixture's initial progress.
 g.labs[0].p=.999
 g.labs[0].mix={skill:D.labSkill(g,0),gifted:Number(D.traitBonus(g,k,'lab')>=.3),odds:D.role(g,0)[2]}
 play(g,1)
 assert.equal(g.stage,1)
 assert.equal(g.candidates[k][1][4],58)
 assert.match(g.reputation[k].events[0].reason,/AGI/)
 play(g,12)
 assert.equal(g.reports[0].people[0].after,58)
 assert.equal(g.reports[0].people[0].events.length,1)
}
{
 // A global premiere retains its distinct award through a reload.
 const g=company(),k=g.pool[0]
 g.skills=[55,55,55,55,84];g.stage=1
 D.discover(g,true)
 assert.ok(D.assign(g,6,k))
 g.candidates[k][1][4]=26
 assert.ok(D.start(g,6,3,6))
 g.lines[1].p=.999
 play(g,1)
 assert.equal(reload(g).candidates[k][1][4],29)
 assert.match(g.reputation[k].events[0].reason,/全球首发/)
}
console.log('Quarterly ledger, history, reputation, recognition and migration passed')
