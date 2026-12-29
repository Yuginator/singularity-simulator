// node tests/genesis.cjs — runs without the DOM, remote services or timers.
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function game(){
 const g=D.fresh(42)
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
 step(g,6)
 assert.equal(g.morale[1].value,35)
 assert.equal(D.post(g,1),-1)
 assert.deepEqual(g.morale[1].history.map(([,n])=>n),[-36,4,-8])
}
{
 const g=game()
 g.stage=1;g.skills=[32,32,32,32,80]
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
 assert.ok(D.purchase(g,4));assert.equal(g.morale[10].value,66)
 assert.ok(!D.purchase(g,4));assert.equal(g.morale[10].value,66)
 g.lines[0].lv=1
 D.assign(g,5,8)
 g.skills[0]=35 // competitive enough to cross 50%
 g.markets[0].share=50
 step(g,2)
 assert.equal(g.morale[8].value,100)
 assert.equal(g.morale[8].history.length,1)
 assert.ok(D.campaign(g,0,0));assert.equal(g.lines[0].ad.left,12)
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
 assert.ok(Math.abs(D.role(g,0)[0]-.85)<1e-8)
 assert.equal(D.odds(g,0),96)
 g.skills=[60,60,60,60,80]
 step(g)
 assert.equal(g.morale[0].value,85)
 g.lines[0].lv=1;assert.ok(D.assign(g,4,2))
 assert.ok(D.start(g,4,2,4))
 g.labs[4].p=.99;g.skills[4]=50;step(g)
 assert.equal(g.skills[4],74)
 D.permit(g,2);assert.equal(g.morale[2].value,67)
 g.skills[4]=40
 D.permit(g,2);assert.equal(g.morale[2].value,67)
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
 g.lines[1].discovery={source:"legacy",week:0} // Existing project before the discovery rules.
 assert.ok(D.assign(g,6,6))
 assert.ok(D.start(g,6,2,3))
 assert.ok(!D.start(g,6,4,4))
 assert.ok(D.start(g,0,3,5))
 assert.ok(!D.start(g,1,5,6))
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
 step(g,D.eta(g,6))
 assert.ok(!D.reserved(t))
 assert.equal(t.lead,6)
 assert.equal(t.lv,3)
 const restored=JSON.parse(JSON.stringify(g))
 step(g);step(restored);assert.deepEqual(g,restored)
}
{
 const g=game()
 g.skills=[60,60,60,60,80];g.stage=2;g.lines[1].lv=5
 // An existing small crew finishing its paid pre-expansion contract.
 Object.assign(g.lines[1],{run:true,stop:true,p:.99,humans:2})
 assert.ok(D.start(g,0,4,6))
 g.cards=9
 step(g)
 assert.ok(D.robots(g))
 assert.equal(D.allocation(g).bots,0)
 assert.equal(D.allocation(g).cards,9)
 assert.ok(g.labs[0].interrupted&&g.labs[0].wait&&!D.reserved(g.labs[0]))
 assert.equal(D.block(g,0),'缺少 1 张算力卡')
 assert.equal(D.operations(g).lines[0].dev,0)
 const opening=g.books.lines[0].opening
 assert.equal(D.economic(g).wage,0)
 const p=g.labs[0].p
 step(g)
 assert.equal(g.labs[0].p,p)
 D.purchase(g,2);step(g)
 assert.ok(g.labs[0].p>p)
 assert.equal(g.books.lines[0].opening,opening)
 assert.equal(D.allocation(g).bots,4)
 assert.equal(D.purchase(g,0),false)
}
{
 const g=game()
 g.stage=1;g.skills=[31,37,32,33,87];g.people=2;g.cards=40
 D.start(g,6,2,3);D.start(g,1,3,6)
 assert.equal(D.allocation(g).used[6].human,2)
 assert.equal(D.allocation(g).used[1].bots,3)
 D.permit(g,0);D.permit(g,1);step(g,4)
 assert.equal(g.skills[0],36)
 assert.equal(g.lines[1].lead,-2)
 assert.equal(g.skills[4],85)
 assert.ok(D.permit(g,1));assert.equal(g.lines[1].lead,-1)
 g.stage=2;g.skills=[75,67,78,68,40];g.control=40
 D.permit(g,2);D.permit(g,2)
 assert.ok(g.rights[2]);assert.equal(g.control,35)
 g.control=1;step(g);assert.equal(g.end,'lost')
}
{
 const g=game()
 g.lines[0].lv=1;g.nextBill=g.week
 const comparison=structuredClone(g)
 D.campaign(g,0,0)
 assert.ok(!D.campaign(g,0,1))
 step(g);step(comparison)
 assert.ok(g.markets[0].share>comparison.markets[0].share)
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
 assert.equal(g.lines[0].ad,null)
}
{
 const g=game()
 g.stage=3;g.skills=[95,98,99,94,59]
 g.markets.slice(0,4).forEach(m=>m.share=51)
 D.checkEnd(g);assert.ok(!g.end)
 g.skills[4]=75;g.control=59;D.checkEnd(g);assert.ok(!g.end)
 assert.ok(!D.canHandover(g))
 g.markets.forEach(m=>m.share=0)
 for(const id of [6,3,2])g.lines[id].lv=7
 assert.ok(D.canHandover(g))
 g.queue.push({kind:'stage',id:3});assert.equal(D.handover(g),false)
 g.queue=[];assert.ok(D.handover(g));assert.equal(g.end,'won')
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
 assert.equal(D.block(g,5),'需要推理 15 点')
 assert.ok(t.wait&&!D.reserved(t))
 assert.deepEqual([t.lead,t.h,t.c,t.humans],[6,2,4,null])
 assert.deepEqual([D.allocation(g).people,D.allocation(g).cards],[2,4])
 assert.equal(D.operations(g).lines[5].dev,0)
 const old=structuredClone(g)
 old.lines[0].humans=2
 assert.deepEqual(D.restore(old),g)
 g.skills[0]=15
 assert.ok(D.start(g,4,2,4))
 assert.equal(D.block(g,5),'缺少人手')
 step(g,2)
 assert.ok(t.wait&&g.labs[4].run)
 assert.equal(g.books.lines[5].opening,4)
 g.labs[4].p=.99;step(g)
 assert.ok(t.run&&!t.wait)
 assert.equal(g.books.lines[5].opening,10)
 assert.deepEqual([t.lead,t.h,t.c,t.humans],[6,2,4,2])
 step(g);assert.equal(g.books.lines[5].opening,10)
}
// Only one of two pending renewals fits. Insufficient cash never reserves a team.
{
 const g=game()
 g.lines[1].discovery={source:"legacy",week:0}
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
 g.stage=1;g.rights[1]=true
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
function play(seed){
 const g=D.fresh(seed)
 assert.ok(D.assign(g,0,g.pool.find(k=>g.candidates[k][5]===0)))
 const order=[5,6,7,8,9,10]
 function buy(i){if(g.cash>D.prices(g)[i]+22)D.purchase(g,i)}
 function act(){
  while(g.queue.length){
   if(!D.choose(g,0)&&!D.choose(g,1))throw Error('stuck')
  }
  if(g.end)return
  // Grant self-improvement from the permissions panel once we trust the AI.
  if(g.stage&&!g.rights[0]&&g.skills[4]>=70)D.permit(g,0)
  if(D.allocation(g).cards<0)buy(2)
  if(D.economic(g).net>10&&g.cash>200){
   if(g.cards<40)buy(2)
   if(g.people<15&&!g.stage)buy(0)
  }
  if(g.skills[4]<75)D.start(g,4,2,4)
  for(let i of order){
   const t=D.project(g,i)
   if(!D.reserved(t)&&!D.gate(g,i)){
    const l=D.requirements(g,i)
    D.start(g,i,Math.max(2,l.h),Math.max(3,l.c))
   }
   if(t.wait&&D.block(g,i).includes('算力'))buy(2)
   if(t.lv&&!t.ad&&!D.owns(g,D.products[i-5][1])&&g.cash>100)D.campaign(g,i-5,0)
  }
  for(const i of [0,1,2,3].sort((a,b)=>g.skills[a]-g.skills[b])){
   if(g.skills[i]>=90||g.labs[i].run)continue
   const {h,c,fee,scale}=D.requirements(g,i)
   if(scale>1&&g.cash<fee*1.4+65)continue
   if(scale>1&&g.cards<scale*16)D.purchase(g,2,Math.ceil((scale*16-g.cards)/4))
   D.start(g,i,Math.ceil(3*scale),Math.ceil(5*scale))||D.start(g,i,Math.max(3,h),Math.max(5,c))
  }
 }
 // Allow up to ten years for multi-year deployments. Track the original five-year split too.
 for(let j=0;j<520&&!g.end;j++){
  act();if(!D.handover(g,D.eligible(g)[0]))D.tick(g)
 }
 return [g.week,g.end,g.stage,g.capital.round,g.skills,g.cash]
}
const runs=Array.from({length:100},(_,n)=>play(n+1))
const wins=runs.filter(x=>x[1]==='won')
console.log('Full runs:',runs.length,'wins at 5 years:',wins.filter(x=>x[0]<=261).length,'wins at 10 years:',wins.length,'win weeks:',Math.min(...wins.map(x=>x[0])),Math.max(...wins.map(x=>x[0])))
assert.ok(wins.length>0)
console.log('Genesis checks passed')
