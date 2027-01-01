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
  r.cloud=Math.max(cloud.locked(r),Math.min(r.cloud||0,target))
  return Math.max(0,target-r.cloud)
 }
 function procure(g,r,tight,spot){
  const a=r.rack,b=r.business
  const room=b.cash-Math.max(0,-rules.recurring(b.last))*8
  const gap=Math.max(0,a.need-a.owned-(r.cloudDeal?.count||0)-(a.order?.count||0))
  if(!gap||room<100||b.pace<1)return
  if(tight&&!r.cloudDeal&&gap>=8){
   const count=Math.min(cloud.offer(g,r,spot).max,Math.ceil(gap/2))
   if(count&&room>count*spot*cloud.term*2&&cloud.book(g,r,count,spot,true))return
  }
  if(a.order||r.hardware?.H4||!(a.short||spot>.3&&gap>=20))return
  const n=Math.min(100,Math.floor(room/32),Math.ceil((a.short||gap*.3)/4),Math.ceil(gap/4))
  if(!n)return
  const oem=r.hardware?.H1&&n>=5
  a.order={count:n*4,due:g.week+2+Math.ceil(2*Math.sqrt(n))+(oem?4:0)}
  a.capex=n*(oem?10.4:16)
 }
 return function allocate(g,outputs){
  cloud.init(g)
  const wants=g.foes.map((r,i)=>demand(g,r,i,outputs))
  const grants=cloud.allot(wants,cloud.view(g).free,g.week)
  const market=cloud.view(g)
  const tight=market.used+wants.reduce((a,b)=>a+b,0)>=market.stock*.8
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
}
if(typeof module!=='undefined')module.exports=RivalCloud
