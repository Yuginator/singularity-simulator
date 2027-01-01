// node tests/sim/cloud.cjs cloud|build|bridge|contract|star|rotate 60
// Compare the same product path, launches, hiring and seeds for each policy.
const assert=require('node:assert/strict')
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const [policy='cloud',count=60]=process.argv.slice(2)
assert.ok(['cloud','build','bridge','contract','star','rotate'].includes(policy))
for(let seed=1;seed<=+count;seed++)for(const replace of [false,true]){
 let agi,asi,switched,week52,bill156,short156,capital=0,rent=0,upkeep=0,salaries=0,short=0,low=Infinity
 const market=D.capacity.cloud
 let denials=0,orders=0,delivered=0,asked=0,rivalTerms=0,rivalOrders=0,pressure=0,rivalShort=0,starRent=0,first,handovers=0
 function supply(g){
  if(policy==='star'&&D.authority(g,D.POWER.FINANCE)){
   if(!g.rights[D.POWER.FINANCE])D.permit(g,D.POWER.FINANCE)
   if(g.rights[D.POWER.FINANCE]){staff(g);return}
  }
  // Same person and resources, with repeated handovers between two labs.
  if(policy==='rotate'&&g.week%8===0){
   const i=g.labs[0].lead>=0?0:1,k=g.labs[i].lead
   if(k>=0&&D.move(g,1-i,k))handovers++
  }
  const f=D.economic(g),load=f.load
  // Cover current customers and a research reserve. Expand only when the
  // same operating cash buffer is available to each policy.
  const scale=Math.max(...[0,1,2,3].map(i=>D.requirements(g,i).scale))
  const target=Math.ceil(Math.max(14,scale*16,load.demand,load.users+(g.stage?32:16)+(replace&&D.canBot(g)?g.people*D.aiCost(g):0))/4)*4
  const spare=Math.max(0,g.cash-100),price=D.prices(g)[2]
  if(['build','bridge'].includes(policy)&&!g.orders?.some(o=>o.kind===2)){
   const batches=Math.min(10,Math.floor(spare/price),Math.ceil((target-load.owned)/4))
   if(batches>0&&D.purchase(g,2,batches))capital+=price*batches
  }
  const q=D.capacity.offer(g)
  if(policy==='contract'&&q.max&&target>=16&&spare>100){
   const n=Math.min(q.max,Math.ceil(target/2),Math.floor(spare/(2*q.price*q.term)))
   if(n>0)assert.ok(D.capacity.reserve(g,n))
  }
  const delta=Math.max(-market.flexible(g),-load.free,Math.min(target-g.cards,Math.floor(Math.max(0,g.cash-100)/3)))
  if(delta<0||policy!=='build'){
   const available=Math.min(delta,market.view(g).free)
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
 const [week,end,stage,,skills,cash]=play(seed,g=>{
  const f=D.economic(g),l=f.load
  assert.equal(l.total,l.owned+l.rented-l.held)
  assert.ok(l.free>=0&&l.owned>=0&&D.allocation(g).cards>=0)
  rent+=l.fee;upkeep+=l.upkeep;salaries+=g.people*.46;short+=Number(l.short>0)
  low=Math.min(low,g.cash)
 },g=>{
  const v=market.view(g)
  assert.ok(v.used<=v.stock)
  pressure+=Number(v.ratio>=.95)
  if(g.cloudDeal?.until===g.week+market.term){
   if(first!==g.cloudDeal.due){orders++;asked+=g.cloudDeal.requested;first=g.cloudDeal.due}
   delivered+=g.cloudDeal.count
  }
  if(g.cloudDeal&&!g.cloudDeal.until&&first!==g.cloudDeal.due){orders++;asked+=g.cloudDeal.count;first=g.cloudDeal.due}
  if(g.supply.managed)starRent++
  for(const r of g.foes)if(!r.business.closed){
   if(r.cloudDeal?.until===g.week+market.term)rivalTerms++
   if(r.rack?.capex)rivalOrders++
   if(r.rack?.short)rivalShort++
  }
  if(g.stage>=1)agi??=g.week-1
  if(g.stage>=2)asi??=g.week-1
  if(g.week===53)week52=g.cash
  if(g.week===157){bill156=capital+rent+upkeep+salaries;short156=short}
 },0,260,true,supply)
 console.log(JSON.stringify({policy,seed,replace,week,end,stage,cash,denials,orders,delivered,asked,rivalTerms,rivalOrders,pressure,rivalShort,starRent,handovers,agi,asi,switched,week52,bill156,short156,capital,rent,upkeep,salaries,short,low}))
}
