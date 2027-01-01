// node tests/sim/cloud.cjs cloud|build|bridge|star 36 fixed|rotate|strategic|team [firstSeed]
// Compare the same product path, launches, hiring and seeds for each policy.
const assert=require('node:assert/strict')
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const {staffing}=require('./research-leads.cjs')
const [policy='cloud',count=36,leads=policy==='rotate'?'rotate':'fixed',first=1]=process.argv.slice(2)
assert.ok(['cloud','build','bridge','star','rotate'].includes(policy))
for(let seed=+first;seed<+first+(+count);seed++)for(const replace of [false,true]){
 const researchers=staffing(leads)
 let agi,asi,singularity,switched,week52,bill156,short156,capital=0,rent=0,upkeep=0,salaries=0,short=0,low=Infinity
 const market=D.capacity.cloud
 let exhausted=0,starWeeks=0,starShort=0,denials=0,rivalOrders=0,pressure=0,rivalShort=0,starRent=0
 const blocked=new Map()
 let blockedWeeks=0,slowWeeks=0,workLost=0,serviceWeeks=0,serviceLost=0,missedCards=0,builds=0,heldWeeks=0,preASIShort=0
 let lastOrder=0,retry=0
 function supply(g){
  researchers.manage(g)
  if(policy==='star'&&D.authority(g,D.POWER.FINANCE)){
   if(!g.rights[D.POWER.FINANCE])D.permit(g,D.POWER.FINANCE)
   if(g.rights[D.POWER.FINANCE]){starWeeks++;staff(g);return}
  }
  const f=D.economic(g),load=f.load
  // Cover current customers and a research reserve. Expand only when the
  // same operating cash buffer is available to each policy.
  const scale=Math.max(...[0,1,2,3].map(i=>D.requirements(g,i).scale))
  const target=Math.ceil(Math.max(14,scale*16,retry,load.demand,load.users+(g.stage?32:16)+(replace&&D.canBot(g)?g.people*D.aiCost(g):0))/4)*4
  const spare=Math.max(0,g.cash-100),price=D.prices(g)[2]
  const owned=load.owned-load.held
  const gap=target-owned
  const min=market.minimum/market.group
  const builder=policy==='build'||policy==='bridge'
  // Build early vs. wait for sustained scale and bridge construction with spot.
  if(builder&&gap>=(policy==='build'?1:market.minimum*.75)&&!g.orders?.some(o=>o.kind===2)){
   const batches=Math.min(100,Math.floor(spare/price),Math.max(min,Math.ceil(gap/market.group)))
   if(batches>=min)assert.ok(D.purchase(g,2,batches))
  }
  const delta=Math.max(-load.rented,-load.free,Math.min(target-load.total,Math.floor(Math.max(0,g.cash-100)/(10*D.hearing.rent(g)))))
  // Until the first site goes online everyone starts on cloud.
  if(delta<0||policy!=='build'||!load.owned){
   const available=Math.min(delta,market.view(g).available)
   if(available<delta)denials++
   if(available)assert.ok(D.capacity.lease(g,available))
  }
  staff(g)
 }
 function staff(g){
  if(replace&&D.canBot(g)){
   if(!D.robots(g)&&D.staffing(g,true))switched=g.week
   if(D.robots(g)&&g.people)assert.ok(D.capacity.dismiss(g,g.people))
  }
 }
 const trace={
  calendar:true,
  blocked:(i,cards)=>blocked.set(i,cards),
  settle(g,f){
   const l=f.load
   researchers.settle(g,l)
   if(!market.view(g).available)exhausted++
   assert.equal(l.total,l.owned+l.rented-l.held)
   assert.ok(l.free>=0&&l.owned>=0&&D.allocation(g).cards>=0)
   assert.ok(l.pace>=0&&l.pace<=1&&l.service>=0&&l.service<=1)
   retry=0
   const labBlocked=i=>{
    if(g.labs[i].run)return false
    let cards=blocked.get(i)
    if(g.labs[i].wait){
     const q=D.launchCheck(g,i)
     if(!q.rule&&!q.minimum&&!q.people&&!q.cash&&!q.reserve)cards=q.cards
    }
    // Retry the largest rejected job next week; it did not enter load.demand.
    if(!cards)return false
    retry=Math.max(retry,l.demand+cards)
    return true
   }
   blockedWeeks+=Number([0,1,2,3].filter(labBlocked).length>0)
   blocked.clear()
   rent+=l.fee;upkeep+=l.upkeep;salaries+=g.people*.46
   if(l.short){
    short++;missedCards+=l.short
    if(starWeeks)starShort++
    if(g.stage<2)preASIShort++
    if(l.held>=l.short)heldWeeks++
   }
   if(l.work&&l.pace<1){slowWeeks++;workLost+=1-l.pace}
   if(l.users&&l.service<1){serviceWeeks++;serviceLost+=1-l.service}
   low=Math.min(low,g.cash)
  }
 }
 const [week,end,stage,,skills,cash]=play(seed,()=>{},g=>{
  const v=market.view(g)
  assert.ok(v.used<=v.stock)
  pressure+=Number(v.ratio>=.95)
  for(const [w,,paid] of g.plan.batches||[])if(w>lastOrder){
   capital+=paid;builds++;lastOrder=w
  }
  if(g.stage>=3)singularity??=g.week-1
  if(g.supply.managed)starRent++
  for(const r of g.foes)if(!r.business.closed){
   if(r.rack?.capex)rivalOrders++
   if(r.rack?.short)rivalShort++
  }
  if(g.stage>=1)agi??=g.week-1
  if(g.stage>=2)asi??=g.week-1
  if(g.week===53)week52=g.cash
  if(g.week===157){bill156=capital+rent+upkeep+salaries;short156=short}
 },0,260,true,supply,null,false,null,trace)
 console.log(JSON.stringify({policy,seed,replace,week,end,stage,cash,exhausted,denials,builds,singularity,blockedWeeks,slowWeeks,workLost,serviceWeeks,serviceLost,heldWeeks,missedCards,preASIShort,rivalOrders,pressure,rivalShort,starRent,starWeeks,starShort,leads,...researchers.stats,agi,asi,switched,week52,bill156,short156,capital,rent,upkeep,salaries,short,low}))
}
