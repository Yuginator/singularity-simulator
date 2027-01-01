// node tests/genesis.cjs — runs without the DOM, remote services or timers.
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function game(){
 const g=D.fresh(42,true)
 // Known people from the legacy roster keep trait-specific assertions deterministic.
 delete g.pool
 g.ban=Object.fromEntries(Array.from({length:12},(_,k)=>[k,1]))
 D.restore(g)
 g.week=5;g.nextTalk=999;g.nextBill=g.nextEvent=g.request=999;g.cash=5000
 return g
}
function step(g,n=1){
 for(let j=0;j<n;j++){
  while(g.queue.length)assert.ok(D.choose(g,0))
  assert.ok(D.tick(g))
 }
}
// Six seats, independent jobs and a rehire cooldown.
{
 const g=game()
 assert.deepEqual(g.team,[])
 assert.equal(Object.keys(D.traits).length,12)
 for(let k=0;k<6;k++){
  const cash=g.cash
  assert.ok(D.hire(g,k))
  assert.equal(g.cash,cash-g.partners[k][1])
  assert.equal(g.morale[k].value,75)
  assert.equal(D.hire(g,k),false)
 }
 assert.equal(D.hire(g,6),false)
 assert.equal(D.oversight(g),6)
 assert.ok(D.assign(g,5,1))
 assert.equal(D.assign(g,7,1),false)
 assert.ok(D.start(g,5,2,3))
 const speed=D.speed(g,5),salary=D.economic(g).wage,will=g.will[2]
 step(g)
 assert.ok(g.will[2]>will)
 assert.ok(D.assign(g,5,-1))
 assert.ok(D.speed(g,5)<speed)
 assert.equal(D.economic(g).wage,salary)
 assert.equal(D.oversight(g),6)
 assert.equal(g.morale[1].value,62)
 assert.ok(D.leave(g,1))
 assert.ok(D.economic(g).wage<salary)
 assert.equal(D.hire(g,1),false)
 g.week+=13
 assert.ok(D.hire(g,1));assert.equal(g.morale[1].value,75)
}
{
 const g=game()
 g.support=50;g.control=50;g.skills=[35,35,35,35,65];g.stage=1
 const bare=structuredClone(g)
 D.hire(g,1);step(g);step(bare)
 assert.ok(g.support>bare.support&&g.control>bare.control)
 // Disagreement itself never drains satisfaction, even on an active assignment.
 g.principle=1
 D.assign(g,6,1)
 assert.ok(D.start(g,6,1,2))
 step(g,5);assert.equal(g.morale[1].value,75)
 D.permit(g,1)
 step(g,7) // Initial handover delays the first launch by a week.
 assert.equal(g.morale[1].value,79)
 assert.equal(D.post(g,1),6)
 assert.deepEqual(g.morale[1].history.map(([,n])=>n),[4,8,-8])
 assert.ok(D.assign(g,6,-2))
 assert.ok(g.morale[1].value<79)

}
{
 const g=game()
 g.stage=2;g.skills=[62,62,62,62,80]
 D.assign(g,1,0)
 assert.ok(D.permit(g,0));assert.equal(g.morale[0].value,85)
 step(g,4)
 assert.equal(g.morale[0].history.length,1)
 assert.ok(D.permit(g,0));assert.equal(g.morale[0].value,75)
 assert.ok(D.move(g,2,0))
 assert.equal(g.morale[0].value,75)
 assert.equal(D.post(g,0),2)
 assert.ok(!D.assign(g,2,-2));assert.equal(g.morale[0].value,75)
 assert.ok(D.permit(g,1));assert.ok(D.assign(g,2,-2))
 assert.equal(g.morale[0].value,49)
 assert.ok(D.assign(g,2,-2));assert.equal(g.morale[0].value,49)
 assert.deepEqual(D.restore(JSON.parse(JSON.stringify(g))),g)
}
{
 const g=game()
 g.stage=1;g.skills=[30,30,30,30,80]
 assert.ok(D.hire(g,10))
 g.unemployment=12
 step(g,3);assert.equal(g.morale[10].value,60)
 g.lines[0].lv=1
 D.assign(g,5,8)
 g.skills[0]=35 // competitive enough to cross 50%
 g.markets[0].share=50
 step(g,2)
 assert.equal(g.morale[8].value,100)
 assert.equal(g.morale[8].history.length,1)
 g.markets[0].share=49;step(g,2);assert.equal(g.morale[8].history.length,1)
}
{
 const g=game()
 D.hire(g,1);D.hire(g,3)
 for(const [v,name,p] of [[100,'忠心耿耿',0],[90,'忠心耿耿',0],[89,'满意',0],[70,'满意',0],[69,'一般',0],[50,'一般',0],[49,'不满',12],[30,'不满',12],[29,'非常不满',35],[10,'非常不满',35],[9,'心灰意冷',70],[0,'心灰意冷',70]]){
  g.morale[1].value=g.morale[3].value=v
  assert.equal(D.mood(v)[1],name)
  assert.equal(D.quitChance(g,1),p);assert.equal(D.quitChance(g,3),p/2)
 }
 g.morale[3].value=75
 D.assign(g,1,1);step(g,8)
 assert.equal(g.week,13);assert.equal(D.post(g,1),1)
 g.seed=1
 step(g)
 assert.deepEqual(g.team,[3])
 assert.equal(g.queue.at(-1).kind,'quit')
 assert.equal(g.labs[1].lead,-1);assert.equal(g.morale[1],undefined)
}
{
 const g=game()
 g.stage=1;g.skills=[32,32,32,32,80]
 assert.ok(D.assign(g,0,0))
 assert.ok(Math.abs(D.role(g,0)[0]-.425)<1e-8)
 assert.equal(D.odds(g,0),D.model.chance(g.skills,0,D.role(g,0)[2]))
 g.skills=[60,60,60,60,80]
 step(g)
 assert.equal(g.morale[0].value,85)
 g.lines[0].lv=1;assert.ok(D.assign(g,4,2))
 assert.ok(D.start(g,4,2,4))
 g.labs[4].p=.99;g.skills[4]=50
 const projection=D.safety(g)
 step(g)
 assert.equal(g.skills[4],projection.next)
 D.permit(g,4);assert.equal(g.morale[2].value,63)
 g.skills[4]=40
 D.permit(g,4);assert.equal(g.morale[2].value,63)
}
{
 const old=game()
 old.version=1;old.team=[0,2];old.labs[0].lead=0
 old.tension={0:11,2:7};old.warned={0:true,2:true}
 old.queue=[{kind:'conflict',id:0},{kind:'event',id:0}]
 delete old.morale;delete old.firstMarkets;delete old.jobCrisis
 assert.ok(D.start(old,0,2,4));old.labs[0].p=.45
 const g=D.restore(JSON.parse(JSON.stringify(old)))
 assert.deepEqual(g.queue,[{kind:'event',id:0}])
 assert.equal(g.morale[0].value,75);assert.equal(g.morale[2].value,75)
 assert.equal(g.tension,undefined);assert.equal(g.warned,undefined)
 assert.equal(g.labs[0].p,.45);assert.equal(g.labs[0].lead,0)
 assert.deepEqual(D.restore(structuredClone(g)),g)
 step(g);assert.ok(g.labs[0].p>.45)
}
{
 const g=game()
 g.skills[0]=35;g.lines[1].discovery={source:"legacy",week:0} // Existing project before the discovery rules.
 assert.ok(D.assign(g,6,6))
 assert.ok(D.start(g,6,2,3))
 assert.ok(!D.start(g,6,4,4))
 assert.ok(D.start(g,0,3,5))
 assert.ok(!D.start(g,1,5,6))
 assert.ok(D.pauseLab(g,0)) // Keep reasoning below the third product tier until explicitly raised.
 const t=g.lines[1],h=t.humans
 step(g,D.eta(g,6))
 assert.equal(t.lv,1)
 assert.equal(t.run,true)
 assert.deepEqual([t.lead,t.h,t.c,t.humans],[6,2,3,h])
 step(g,D.eta(g,6))
 assert.ok(t.wait&&!t.run)
 g.skills[0]=60
 step(g)
 assert.ok(t.run)
 t.stop=true
 for(let n=0;n<60&&t.run;n++)step(g)
 assert.ok(!D.reserved(t))
 assert.equal(t.lead,6)
 assert.equal(t.lv,3)
 const restored=JSON.parse(JSON.stringify(g))
 step(g);step(restored);assert.deepEqual(g,restored)
}
{
 const g=game()
 g.skills=[60,60,60,60,80];g.stage=2;g.lines[1].lv=2
 // An existing small crew finishing its paid pre-expansion contract.
 Object.assign(g.lines[1],{run:true,stop:true,p:.99,humans:2})
 assert.ok(D.start(g,0,4,6))
 g.cards=9
 const workers=g.people
 assert.ok(D.purchase(g,0,2))
 step(g)
 assert.ok(D.unlocked(g,'A3')&&!D.robots(g))
 assert.ok(g.people>=workers&&g.labs[0].run)
 assert.equal(D.allocation(g).bots,0)
 assert.equal(D.allocation(g).cards,3)
 const opening=g.books.lines[0].opening
 assert.ok(!D.staffing(g,true)) // Cannot silently overload the lab.
 assert.ok(D.capacity.lease(g,1)&&D.staffing(g,true))
 assert.equal(D.allocation(g).bots,4)
 assert.equal(D.allocation(g).people,g.people)
 assert.ok(D.economic(g).wage>0)
 const p=g.labs[0].p
 step(g,2)
 assert.equal(g.people,workers+2)
 assert.ok(g.labs[0].p>p)
 assert.equal(g.books.lines[0].opening,opening)
 assert.ok(D.staffing(g,false))
 assert.equal(D.allocation(g).used[0].human,4)
 assert.ok(D.purchase(g,0))
}
{
 const g=game()
 g.stage=1;g.skills=[31,37,32,33,87];g.people=2;g.cards=40
 D.start(g,6,2,3);D.start(g,1,3,6)
 assert.equal(D.allocation(g).used[6].human,2)
 assert.equal(D.allocation(g).used[1].bots,3)
 assert.ok(!D.permit(g,0));D.permit(g,1);step(g,4)
 assert.equal(g.skills[0],31)
 assert.equal(g.lines[1].lead,-2)
 assert.ok(g.skills[4]<87)
 assert.ok(D.permit(g,1));assert.equal(g.lines[1].lead,-1)
 g.stage=2;g.skills=[75,67,78,68,40];g.control=40
 D.permit(g,4);D.permit(g,4)
 assert.ok(g.rights[4]);assert.equal(g.control,35)
 g.control=1;step(g);assert.ok(!g.end);D.permit(g,4);assert.equal(g.end,'lost')
}
{
 const g=game()
 g.lines[0].lv=1;g.nextBill=g.week;g.unemployment=14
 const comparison=structuredClone(g)
 assert.ok(D.pricing.change(g,0,2))
 step(g);step(comparison)
 assert.ok(g.markets[0].accounts[0]>comparison.markets[0].accounts[0])
 assert.ok(g.bill)
 while(g.queue.length)assert.ok(D.choose(g,0))
 assert.ok(!D.enterprise.lobby(g,1))
 g.company.tier=2
 assert.ok(D.enterprise.lobby(g,1));assert.equal(g.bill.shift,0)
 step(g);assert.ok(D.enterprise.lobby(g,1))
 const shift=g.bill.shift
 assert.ok(shift>0);step(g);assert.equal(g.bill.shift,shift)
 assert.ok(D.enterprise.lobby(g,-1));step(g,10)
 assert.equal(g.bill,null)
}
{
 const g=game()
 g.stage=3;g.skills=[95,98,99,94,59]
 g.markets.slice(0,4).forEach(m=>m.share=51)
 D.checkEnd(g);assert.ok(!g.end)
 g.skills[4]=75;g.control=59;D.checkEnd(g);assert.ok(!g.end)
 assert.ok(!D.canHandover(g))
 g.markets.forEach(m=>m.share=0)
 g.lines[D.PRODUCT.HIVE].lv=1
 assert.ok(D.canHandover(g))
 g.queue.push({kind:'stage',id:3});assert.equal(D.handover(g),false)
 g.queue=[];assert.ok(D.handover(g,4));assert.equal(g.end,'won')
 assert.equal(g.control,0);assert.ok(!D.handover(g))
 assert.equal(D.restore(structuredClone(g)).end,'won')
 const bad=D.fresh();delete bad.capital;bad.cash=0;bad.loan=3;D.restore(bad)
 step(bad);assert.equal(bad.end,'broke')
}
// A blocked renewal gives its team back, without losing its setup or double billing.
{
 const g=game(),t=g.lines[0]
 g.people=2;g.cards=4;g.skills[0]=10
 assert.ok(D.assign(g,5,6))
 assert.ok(D.start(g,5,2,4))
 t.p=.99;step(g)
 assert.equal(D.block(g,5),'需要推理 22 点')
 assert.ok(t.wait&&!D.reserved(t))
 assert.deepEqual([t.lead,t.h,t.c,t.humans],[6,2,4,null])
 assert.deepEqual([D.allocation(g).people,D.allocation(g).cards],[2,4])
 assert.equal(D.operations(g).lines[5].dev,0)
 const old=structuredClone(g)
 old.lines[0].humans=2
 assert.deepEqual(D.restore(old),g)
 g.skills[0]=22
 assert.ok(D.start(g,4,2,4))
 assert.equal(D.block(g,5),'缺少人手')
 step(g,2)
 assert.ok(t.wait&&g.labs[4].run)
 assert.equal(g.books.lines[5].opening,4)
 assert.ok(D.setSafety(g,0));step(g)
 assert.ok(t.run&&!t.wait)
 assert.equal(g.books.lines[5].opening,10)
 assert.deepEqual([t.lead,t.h,t.c,t.humans],[6,2,4,2])
 step(g);assert.equal(g.books.lines[5].opening,10)
}
// Only one of two pending renewals fits. Insufficient cash never reserves a team.
{
 const g=game()
 g.skills[0]=35;g.lines[1].discovery={source:"legacy",week:0}
 for(const i of [5,6]){assert.ok(D.start(g,i,2,3));D.project(g,i).p=.99}
 g.cash=12
 step(g)
 assert.equal(D.block(g,5),'资金不足')
 assert.equal(D.allocation(g).cards,g.cards)
 assert.equal(D.allocation(g).people,g.people)
 g.cards=3;g.cash=50
 step(g)
 assert.ok(g.lines[0].run&&g.lines[1].wait)
 assert.equal(D.block(g,6),'缺少 3 张算力卡')
 assert.equal(D.allocation(g).cards,0)
 assert.equal(D.allocation(g).people,6)
 g.cards+=3;step(g)
 assert.ok(g.lines[1].run)
 assert.equal(D.allocation(g).cards,0)
}
// Old overloaded saves release only the necessary jobs and keep paid progress.
{
 const g=game()
 g.stage=1;g.skills[2]=30;g.rights[1]=true
 assert.ok(D.assign(g,0,-2))
 assert.equal(D.allocation(g).cards,14)
 assert.ok(D.start(g,0,3,5));assert.ok(D.start(g,1,2,4))
 g.cards=6;g.labs[0].p=.44
 const restored=D.restore(structuredClone(g))
 const [a,b]=restored.labs
 assert.ok(a.interrupted&&b.run)
 assert.equal(D.allocation(restored).cards,2)
 assert.equal(D.allocation(restored).people,6)
 assert.equal(D.operations(restored).lines[0].cards,0)
 assert.deepEqual(D.restore(structuredClone(restored)),restored)
 step(restored)
 assert.equal(a.p,.44);assert.ok(b.p>0)
 restored.cards=11
 step(restored)
 assert.ok(a.p>.44&&a.run&&!a.wait)
 assert.equal(restored.books.lines[0].opening,10)
 assert.equal(D.allocation(restored).cards,0)
}
// A player pursuing sole control must keep delegation rights and invest in
// independent capacity. The unprepared strategy remains in sim/supply.cjs.
const supply=require('./sim/supply.cjs')
const runs=Array.from({length:100},(_,n)=>supply(n+1))
const wins=runs.filter(x=>x.end==='won')
console.log('Full runs:',runs.length,'wins at 5 years:',wins.filter(x=>x.week<=261).length,'wins at 10 years:',wins.length)
console.log('Third acts:',Object.fromEntries(Object.entries(Object.groupBy(runs,x=>x.scene||'none')).map(([k,v])=>[k,v.length])))
assert.ok(wins.length>0)
assert.ok(wins.some(x=>x.scene==='terms'&&x.order==='update'))
console.log('Genesis checks passed')
