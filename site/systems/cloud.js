// Existing leases are protected. Only additional demand competes for spot stock.
const CloudMarket=(()=>{
 const marketCards=[36,48,72,126,270,540,900],efficiency=skill=>Math.max(.25,1.2-skill/100)
 const lead=12,review=4,minimum=64,group=4
 const total=xs=>xs.reduce((a,b)=>a+b,0)
 const tenants=g=>[g,...g.foes]
 const rented=f=>f.business?.closed?0:Math.min(f.cards??Infinity,f.cloud||0)
 // Late scenarios may begin with established labs and existing leases.
 function initial(g){
  const installed=total(tenants(g).map(rented))
  const established=total(g.foes.map(r=>[4,16,90,220][r.stage||0]))
  return {stock:Math.max(174,Math.ceil((96+installed+established)/.82)),outside:96,prices:.3,samples:[],lots:[]}
 }
 const init=g=>g.supply??=initial(g)
 function view(g){
  const s=g.supply||initial(g)
  const used=s.outside+total(tenants(g).map(rented))
  const free=Math.max(0,s.stock-used)
  const held=g.cloudWindow?.week===g.week?g.cloudWindow.held:0
  return {used,stock:s.stock,free,available:Math.max(0,free-held),ratio:used/s.stock,next:s.lots[0]}
 }
 const rate=g=>g.supply?.prices??.3
 const fee=(f,spot)=>rented(f)*spot
 // Max-min fairness. Fill small requests first, then divide the balance.
 // Rotate integer ties among the companies that still need a card.
 function allot(requests,stock,week){
  const out=requests.map(()=>0)
  let ids=requests.map((_,i)=>i).filter(i=>requests[i]>0)
  while(stock>0&&ids.length){
   const n=Math.floor(stock/ids.length)
   if(!n){
    for(let j=0;j<stock;j++)out[ids[(week+j)%ids.length]]++
    break
   }
   for(const i of ids){
    const give=Math.min(n,requests[i]-out[i])
    stock-=give
    out[i]+=give
   }
   ids=ids.filter(i=>out[i]<requests[i])
  }
  return out
 }
 // Quote the largest request we could fill immediately. Keep the rival
 // share fixed across multiple clicks, project starts and save/reload.
 function open(g,wants){
  const {free}=view(g)
  const held=free-allot([free,...wants],free,g.week)[0]
  g.cloudWindow={week:g.week,base:rented(g),held}
 }
 function close(g,wants){
  const entered=g.cloudWindow?.week===g.week?Math.max(0,rented(g)-g.cloudWindow.base):0
  delete g.cloudWindow
  const {free}=view(g)
  // Keep the player's position in the rotation when they used their full allowance.
  // Repricing or a launch can change rival needs after the opening quote.
  const [ours,...grants]=allot([free+entered,...wants],free+entered,g.week)
  return ours===entered?grants:allot(wants,free,g.week)
 }
 const buildWeeks=batches=>2+Math.ceil(2*Math.sqrt(batches))
 function arrive(g){
  const s=g.supply
  if(!s)return
  for(const f of g.foes){
   if(f.rack?.order?.due<=g.week){
    f.rack.owned+=f.rack.order.count
    delete f.rack.order
   }
  }
  while(s.lots[0]?.due<=g.week)s.stock+=s.lots.shift().count
 }
 function sample(g){
  const s=init(g)
  s.samples.push(view(g).ratio)
  if(s.samples.length<review)return
  const use=total(s.samples)/review
  s.samples=[]
  s.prices=use>=.95?.45:use>=.85?.35:.3
  // Keep a slowly growing background sector. New orders respond to sustained
  // utilization with a twelve-week construction lag.
  s.outside+=Math.min(view(g).free,Math.ceil(s.outside*.025))
  const growth=use>=.95?.07:use>=.85?.04:use>=.75?.015:0
  if(growth)s.lots.push({due:g.week+lead,count:Math.ceil(s.stock*growth)})
 }
 return {marketCards,efficiency,view,init,fee,rate,rented,minimum,group,buildWeeks,allot,open,close,arrive,sample}
})()
if(typeof module!=='undefined')module.exports=CloudMarket
