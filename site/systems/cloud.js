// A single physical market. Spot cards are delivered now. Reservations only
// compete for one future shipment, and never evict an existing tenant.
const CloudMarket=(()=>{
 const marketCards=[36,48,72,126,270,540,900],efficiency=skill=>Math.max(.25,1.2-skill/100)
 const term=26,lead=12,review=4
 const total=xs=>xs.reduce((a,b)=>a+b,0)
 const tenants=g=>[g,...g.foes]
 const rented=f=>f.business?.closed?0:Math.min(f.cards??Infinity,f.cloud||0)
 const locked=f=>f.cloudDeal?.until?f.cloudDeal.count:0
 const flexible=f=>Math.max(0,rented(f)-locked(f))
 // Late scenarios may begin with established labs and existing leases.
 function initial(g){
  const installed=total(tenants(g).map(rented))
  const established=total(g.foes.map(r=>[4,16,90,220][r.stage||0]))
  return {stock:Math.max(210,Math.ceil((96+installed+established)/.65)),outside:96,prices:.3,samples:[],lots:[],peak:0}
 }
 const init=g=>g.supply??=initial(g)
 function view(g){
  const s=g.supply||initial(g)
  const used=s.outside+total(tenants(g).map(rented))
  return {used,stock:s.stock,free:Math.max(0,s.stock-used),ratio:used/s.stock,next:s.lots[0]}
 }
 const rate=g=>g.supply?.prices??.3
 const fee=(f,spot)=>flexible(f)*spot+locked(f)*Math.min(spot,f.cloudDeal?.price??spot)
 // Largest remainders, rotating equal ties. Independent of iteration order.
 function allot(requests,stock,week){
  const demand=total(requests)
  if(demand<=stock)return requests.slice()
  const raw=requests.map(n=>stock*n/demand),out=raw.map(Math.floor)
  const priority=i=>(i+week)%requests.length
  const ids=raw.map((_,i)=>i).sort((a,b)=>(raw[b]-out[b])-(raw[a]-out[a])||priority(a)-priority(b))
  const totalFloor=total(out)
  for(let j=0;j<stock-totalFloor;j++)out[ids[j]]++
  return out
 }
 function offer(g,f,spot){
  const s=g.supply,lot=s?.lots[0]
  const demand=f===g?Math.max(14,s?.peak||0):f.rack?.need||0
  const max=!lot||f.cloudDeal?0:Math.min(lot.count,Math.max(4,Math.ceil(demand*.75)))
  const pending=lot?total(tenants(g).map(x=>x.cloudDeal?.due===lot.due&&!x.cloudDeal.until?x.cloudDeal.count:0)):0
  return {max,lot,pending,price:Math.min(spot,.27),term}
 }
 function book(g,f,count,spot,auto=false){
  const q=offer(g,f,spot)
  if(g.end||(f===g&&g.queue.length)||f.business?.closed||!Number.isSafeInteger(count)||count<1||count>q.max)return false
  f.cloudDeal={count,price:q.price,due:q.lot.due,auto}
  return true
 }
 function arrive(g,log){
  const s=g.supply
  if(!s)return
  const firms=tenants(g)
  for(const f of firms){
   if(f.business?.closed){delete f.cloudDeal;continue}
   if(f.cloudDeal?.until<=g.week){
    if(f===g&&f.cloudDeal.auto)s.managed=(s.managed||0)+f.cloudDeal.count
    if(f===g)log(g,'算力','长约到期，'+f.cloudDeal.count+' 卡转为按周租用，可随时退租。')
    delete f.cloudDeal
   }
   if(f.rack?.order?.due<=g.week){
    f.rack.owned+=f.rack.order.count
    delete f.rack.order
   }
  }
  while(s.lots[0]?.due<=g.week){
   const lot=s.lots.shift()
   s.stock+=lot.count
   const wanted=firms.map(f=>f.cloudDeal?.due===lot.due&&!f.cloudDeal.until?f.cloudDeal.count:0)
   const grants=allot(wanted,lot.count,g.week)
   firms.forEach((f,i)=>{
    if(!wanted[i])return
    const d=f.cloudDeal,n=grants[i]
    if(f===g)log(g,'算力','长约获配 '+n+' / '+d.count+' 卡。'+(n?'即日起计费 '+term+' 周。':'本次未扣费。'))
    if(!n){delete f.cloudDeal;return}
    d.requested=d.count;d.count=n;d.until=g.week+term
    f.cloud=(f.cloud||0)+n
    if(f===g)g.cards+=n
   })
  }
 }
 function sample(g,demand){
  const s=init(g)
  s.peak=Math.max(demand,Math.floor(s.peak*.95))
  s.samples.push(view(g).ratio)
  if(s.samples.length<review)return
  const use=total(s.samples)/review
  s.samples=[]
  s.prices=use>=.95?.4:use>=.85?.35:.3
  // Keep a slowly growing background sector. New orders respond to sustained
  // utilization with a twelve-week construction lag.
  s.outside+=Math.min(view(g).free,Math.ceil(s.outside*.025))
  const growth=use>=.9?.085:use>=.8?.05:use>=.6?.02:0
  if(growth)s.lots.push({due:g.week+lead,count:Math.ceil(s.stock*growth)})
 }
 return {marketCards,efficiency,view,init,fee,rate,rented,flexible,locked,term,allot,offer,book,arrive,sample}
})()
if(typeof module!=='undefined')module.exports=CloudMarket
