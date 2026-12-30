// node tests/sim/cloud.cjs cloud|build|bridge 60
// Compare the same product path, launches, hiring and seeds for each policy.
const assert=require('node:assert/strict')
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const [policy='cloud',count=60]=process.argv.slice(2)
assert.ok(['cloud','build','bridge'].includes(policy))
for(let seed=1;seed<=+count;seed++)for(const replace of [false,true]){
 let agi,asi,switched,week52,bill156,short156,capital=0,rent=0,upkeep=0,salaries=0,short=0,low=Infinity
 function supply(g){
  const f=D.economic(g),load=f.load
  // Cover current customers and a research reserve. Expand only when the
  // same operating cash buffer is available to all three policies.
  const scale=Math.max(...[0,1,2,3].map(i=>D.requirements(g,i).scale))
  const target=Math.ceil(Math.max(14,scale*16,load.demand,load.users+(g.stage?32:16)+(replace&&D.canBot(g)?g.people*D.aiCost(g):0))/4)*4
  const spare=Math.max(0,g.cash-100),price=D.prices(g)[2]
  if(policy!=='cloud'&&!g.orders?.some(o=>o.kind===2)){
   const batches=Math.min(10,Math.floor(spare/price),Math.ceil((target-load.owned)/4))
   if(batches>0&&D.purchase(g,2,batches))capital+=price*batches
  }
  // Only this script elects to return idle cards. Gameplay never does it.
  const delta=Math.max(-load.rented,-load.free,Math.min(target-g.cards,Math.floor(Math.max(0,g.cash-100)/3)))
  if(delta&&(delta<0||policy!=='build'))assert.ok(D.capacity.lease(g,delta))
  if(replace&&D.canBot(g)){
   if(!D.robots(g)&&D.staffing(g,true))switched=g.week
   if(D.robots(g)&&g.people)assert.ok(D.capacity.dismiss(g,g.people))
  }
 }
 const [week,end,stage,,skills,cash]=play(seed,g=>{
  const f=D.economic(g),l=f.load
  assert.equal(l.total,l.owned+l.rented)
  assert.ok(l.free>=0&&l.owned>=0&&D.allocation(g).cards>=0)
  rent+=l.fee;upkeep+=l.upkeep;salaries+=g.people*.46;short+=Number(l.short>0)
  low=Math.min(low,g.cash)
 },g=>{
  if(g.stage>=1)agi??=g.week-1
  if(g.stage>=2)asi??=g.week-1
  if(g.week===53)week52=g.cash
  if(g.week===157){bill156=capital+rent+upkeep+salaries;short156=short}
 },0,260,true,supply)
 console.log(JSON.stringify({policy,seed,replace,week,end,stage,cash,agi,asi,switched,week52,bill156,short156,capital,rent,upkeep,salaries,short,low}))
}
