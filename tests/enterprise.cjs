const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),E=D.enterprise
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function run(g,weeks,...reach){
 g.markets.forEach((m,i)=>Object.assign(m,{use:100,share:reach[i]||0}))
 for(let i=0;i<weeks;i++){
  const before=g.company.tier
  E.settle(g)
  if(g.company.tier>before){
   assert.equal(g.queue.length,1)
   assert.equal(g.queue[0].kind,'promotion')
   assert.equal(g.queue[0].id,before+1)
   assert.ok(D.choose(g,0))
  }else assert.equal(g.queue.length,0)
 }
}
function answer(g,id,k=0,extra={}){
 g.queue.push({kind:'story',id,...extra})
 assert.ok(D.choose(g,k),id)
 assert.ok(!D.choose(g,k))
}
{
 let g=D.fresh(17)
 assert.equal(E.coverage({use:25,share:20}),5)
 assert.ok(E.rename(g,'远行 AI'))
 assert.ok(!E.rename(g,'<script>'))
 g.stage=3
 g.cash=1e9
 run(g,26,90) // Funding and free users cannot replace sales.
 g.capital.sales=[1000/52]
 run(g,13,.04) // 800K users
 run(g,4,.05)
 assert.equal(g.company.tier,0)
 assert.equal(E.progress(g)[0].weeks,4)
 g=reload(g)
 assert.equal(g.company.name,'远行 AI')
 run(g,9,.05);assert.equal(g.company.tier,1)
 run(g,26,20);assert.equal(g.company.tier,1)
 g.capital.sales=[1e7]
 run(g,13,10);run(g,25,0,10)
 assert.equal(g.company.tier,1)
 run(g,1,0,10);assert.equal(g.company.tier,2)
 run(g,26,30,30);assert.equal(g.company.tier,3)
 run(g,51,50,50,50);assert.equal(g.company.tier,3)
 run(g,1,50,50,50);assert.equal(g.company.tier,4)
 run(g,12);run(g,1,60,60,60);run(g,12)
 assert.equal(g.company.tier,4)
 run(g,1);assert.equal(g.company.tier,3)
 assert.equal(g.company.skyline,4)
 run(g,52,60,60,60)
 assert.equal(g.company.tier,4)
 assert.equal(g.stage,3)
 assert.equal(g.end,'')
}
{
 const g=D.fresh(33)
 g.bill={id:2,left:12,work:0,lobby:0,shift:0}
 const normal=D.economic(g).other
 assert.ok(!E.lobby(g,1))
 g.capital.sales=[2000]
 run(g,13,20)
 assert.ok(!E.lobby(g,1))
 run(g,26,20)
 assert.equal(g.company.tier,2)
 assert.ok(E.lobby(g,-1))
 assert.equal(g.bill.shift,0)
 assert.equal(D.economic(g).other,normal+24)
 g.bill.shift=-3
 run(g,13)
 assert.equal(g.bill.lobby,0)
 assert.equal(g.bill.shift,-3)
 assert.equal(D.economic(g).other,normal)
 assert.ok(!E.lobby(g,-1))
 delete g.company
 g.markets[0].use=50;g.markets[0].share=40
 const migrated=reload(g)
 assert.equal(migrated.company.tier,0)
 assert.equal(migrated.company.history.length,0)
 assert.deepEqual(reload(migrated),migrated)
}
{
 const g=D.fresh(99),k=g.pool[0]
 assert.ok(D.assign(g,0,k))
 const salary=g.partners[k][2]
 answer(g,'poach',0,{k})
 assert.equal(g.morale[k].value,93)
 assert.equal(g.partners[k][2],Math.round((salary+.35)*100)/100)
 answer(g,'poach',2,{k})
 assert.ok(!g.team.includes(k))
 assert.equal(g.labs[0].lead,-1)
 assert.ok(!E.cases.poach[5](g))
}
{
 const g=D.fresh(5)
 answer(g,'press')
 const saved=reload(g)
 for(const company of [g,saved]){
  if(company===saved)company.people=0
  const before=company.support,q=E.draw(company)
  assert.equal(q.follow.id,'jobs')
  company.queue.push(q)
  assert.ok(D.choose(company,0))
  assert.equal(company.support-before,company===saved?-2:5)
  assert.equal(company.company.follow,undefined)
 }
 answer(g,'lab')
 assert.ok(D.start(g,0,3,5))
 g.labs[0].p=.999;g.labs[0].retry=true
 assert.ok(D.tick(g))
 assert.ok(g.company.follow.published)
 assert.equal(E.describe(g,E.draw(g)).name,'研究通过复核')
}
{
 const g=D.fresh(31)
 assert.equal(E.draw(g),null)
 g.company.tier=2
 const k=g.pool[0]
 assert.ok(D.assign(g,0,k))
 for(const id of Object.keys(E.cases)){
  const q={kind:'story',id,k},choices=E.describe(g,q).choices
  assert.ok(choices.slice(0,2).some(([,e])=>!e.cash||e.cash>0),id)
  for(const [index,[,e]] of choices.entries()){
   const copy=structuredClone(g)
   copy.queue.push(q)
   if(e.cash<0){
    copy.cash=0
    const before=structuredClone(copy)
    assert.ok(!D.choose(copy,index))
    assert.deepEqual(copy,before)
    copy.cash=Math.max(200,-e.cash)
   }
   const result=reload(copy)
   assert.ok(D.choose(result,index),id)
   assert.ok(Number.isFinite(D.economic(result).net))
   assert.ok(!result.queue.length)
   if(e.follow){
    result.queue.push(E.draw(result))
    const pending=reload(result)
    assert.deepEqual(E.describe(result,result.queue[0]),E.describe(pending,pending.queue[0]))
    assert.ok(D.choose(pending,1))
   }
  }
 }
}

{
 const g=D.fresh(90)
 g.lines[0].lv=2
 g.nextEvent=g.week
 g.skills=[30,30,30,30,80]
 g.request=100
 g.capital.sales=[250]
 run(g,12,10)
 assert.ok(D.tick(g))
 assert.deepEqual(g.queue.slice(0,2),[{kind:'stage',id:1},{kind:'promotion',id:1,sectors:[],threshold:0}])
 assert.equal(g.queue.length,2)
 assert.ok(D.choose(g,0))
 const saved=reload(g)
 assert.equal(saved.queue[0].kind,'promotion')
 assert.ok(!D.tick(saved))
 assert.ok(!D.choose(saved,1))
 assert.ok(D.choose(saved,0))
 assert.deepEqual(saved.queue,g.queue.slice(1))
 assert.equal(saved.company.news,undefined)
 assert.equal(saved.company.tier,1)
 assert.equal(saved.cash,g.cash)
 assert.equal(saved.queue.length,0)
 assert.ok(D.tick(saved))
 assert.ok(!saved.queue.some(q=>q.kind==='promotion'))
}
console.log('Company reach, promotions, lobby access, migration and event choices passed.')
