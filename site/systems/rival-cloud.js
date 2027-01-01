// Reserve installed workloads before allocating new spot capacity. All rivals
// submit simultaneous requests, then account for the cards they actually get.
function RivalCloud({hearing,intensity,rivalRate,rivalSafety}){
 const cloud=typeof module!=='undefined'?require('./cloud.js'):CloudMarket
 const training=typeof module!=='undefined'?require('./research.js'):RivalResearch
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 function demand(g,r,i,outputs){
  if(r.business.closed)return 0
  const rack=r.rack??={owned:0}
  const factor=cloud.efficiency(r.skills[3])*(r.hardware?.H2?.7:1)
  let load=0
  for(const [m,o] of outputs.entries()){
   const row=o.board[i+1]
   if(!row.interest)continue
   const base=g.markets[m].use*row.billable/10000
   for(const p of row.items){
    load+=Math.round(10*base*p.interest/row.interest*intensity(p)*cloud.marketCards[(p.depth??p.lv)-1]*factor)/10
   }
  }
  const safety=rivalSafety(g,r,r.business.pace)
  const quote=training.quote(r,rivalRate(g,r),hearing.rent(g),rules.recurring(r.business.last))
  rack.users=Math.ceil(Math.round(load*10)/10)
  rack.train=quote.plan?.cards||0
  rack.need=rack.users+safety.c+rack.train
  const target=Math.max(0,rack.need-rack.owned)
  r.cloud=Math.min(r.cloud||0,target)
  return Math.max(0,target-r.cloud)
 }
 function procure(g,r,tight,spot){
  const a=r.rack,b=r.business
  const room=b.cash-Math.max(0,-rules.recurring(b.last))*8
  const gap=Math.max(0,a.need-a.owned)
  // A full site needs sustained utilization. Outsourced chips can be
  // ordered in smaller runs after the firm designs its own hardware.
  if(a.order||room<100||b.pace<1||r.hardware?.H4&&gap<=12)return
  const oem=r.hardware?.H1&&gap>=20
  const min=oem?5:cloud.minimum/cloud.group
  if(gap<(oem?20:cloud.minimum*((tight||a.short) ? .5 : .8)))return
  const cost=oem?10.4:16
  const n=Math.min(100,Math.floor(room/(cost*1.5)),Math.max(min,Math.ceil(gap/cloud.group)))
  if(n<min||!a.short&&gap*spot<=n*cloud.group*.1)return
  a.order={oem:!!oem,count:n*cloud.group,due:g.week+cloud.buildWeeks(n)+(oem?4:0)}
  a.capex=n*cost
 }
 const requests=(g,outputs)=>g.foes.map((r,i)=>demand(g,r,i,outputs))
 function open(g,outputs){
  cloud.open(g,requests(g,outputs))
 }
 function allocate(g,outputs){
  cloud.init(g)
  const wants=requests(g,outputs)
  // Include the player's unused allowance. Re-quote after midweek changes.
  const market=cloud.view(g)
  const grants=cloud.close(g,wants)
  const tight=market.used+wants.reduce((a,b)=>a+b,0)>=market.stock*.9
  g.foes.forEach((r,i)=>{
   if(r.business.closed)return
   const a=r.rack
   r.cloud+=grants[i]
   a.short=wants[i]-grants[i]
   a.ratio=a.need?1-a.short/a.need:1
   a.capex=0
   procure(g,r,tight,hearing.rent(g))
  })
 }
 return {open,allocate}
}
if(typeof module!=='undefined')module.exports=RivalCloud
