// Only owned cards can be locked into a project. A burst of traffic must
// never make an engineer or a committed card available to another team.
function Capacity({all,allocation,workerCards,unlocked,leadCards,selfCards,labCount,robots,log,sum,forecastMarkets,intensity}){
 const {worlds,PRODUCT,products}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const policies=['研发优先','均衡分配','用户优先']
 const rent=.5 // $5,000 per card-week
 const defaults=()=>({policy:1,auto:false,budget:10})
 const online=g=>g.compute||defaults()
 function configure(g,policy,auto,budget){
  if(g.end||g.queue.length||!Number.isInteger(policy)||!policies[policy]||typeof auto!=='boolean'||
     !Number.isInteger(budget/rent)||budget<0||budget>500)return false
  g.compute={policy,auto,budget}
  return true
 }
 // Use continuous shares for progress and revenue. Round only the displayed split.
 function split(owned,staff,work,users,settings){
  const demand=staff+work+users
  const rented=settings.auto?Math.min(Math.max(0,demand-owned),Math.floor(settings.budget/rent)):0
  const total=owned+rented,free=Math.max(0,total-demand),short=Math.max(0,demand-total)
  const pool=Math.max(0,total-staff-free)
  const ratio=pool/(users+work||1)
  const served=settings.policy===0?Math.max(0,pool-work):settings.policy===2?Math.min(pool,users):
   ratio*users
  const service=users?(settings.policy===1?ratio:served/users):1
  const pace=work?(settings.policy===1?ratio:(pool-served)/work):1
  return {demand,owned,total,staff,work,users,free,short,rented,fee:rented*rent,
   service,pace,served:Math.round(served),running:pool-Math.round(served)}
 }
 const efficiency=skill=>Math.max(.25,1.2-skill/100)
 // Card demand for a full market, by product tier. Efficient models and
 // inference chips help every workload, including completed world projects.
 const marketCards=[36,48,72,126,270,540]
 const servingFactor=g=>efficiency(g.skills[3])*(unlocked(g,'H2')?.7:1)
 const worldRate=85 // weekly operation per served card in $10k units
 const worldCards=[320,240,440,600,480,280]
 function operation(g,id){
  const base=worldCards[id-PRODUCT.ECONOMY]
  if(!base)return 0
  const m=g.markets[products[id][1]]
  return Math.ceil(base*(1+m.use*m.share/10000)*servingFactor(g))
 }
 function snapshot(g,outputs=forecastMarkets(g).outputs){
  const a=allocation(g),jobs=all(g),self=selfCards(g)
  const workers=sum(a.used.map(u=>workerCards(g,u.bots))),leaders=sum(jobs.map(leadCards))
  const fixed=a.used.map(u=>u.cards-workerCards(g,u.bots))
  const lab=sum(fixed.slice(0,labCount))+self,product=sum(fixed.slice(labCount))
  const inference=g.lines.map(()=>0)
  // Split each market's installed base once, including free users.
  for(const [m,o] of outputs.entries()){
   const row=o.board[0]
   if(!row.interest)continue
   const audience=g.markets[m].use*row.billable/10000
   for(const p of row.items){
    const load=audience*(p.interest/row.interest)*intensity(p)*marketCards[(p.depth??p.lv)-1]*servingFactor(g)
    inference[p.id]=Math.round(load*10)/10
   }
  }
  // Internal operations use the same dispatch pool, without acquiring
  // subscribers or billing the market a second time.
  const worldFees=g.lines.map(()=>0)
  for(let j=0;j<worlds.length;j++){
   const id=PRODUCT.ECONOMY+j
   if(g.lines[id].lv)inference[id]=operation(g,id)
  }
  const users=Math.ceil(Math.round(sum(inference)*10)/10)
  const settings=online(g)
  const load=split(g.cards,workers+leaders,lab+product,users,settings)
  for(let j=0;j<worlds.length;j++){
   const id=PRODUCT.ECONOMY+j
   worldFees[id]=inference[id]*load.service*worldRate
  }
  return {...load,worldFees,settings,workers,leaders,self,
   lab,product,fixed,inference,engineers:g.people-a.people,available:a.people,bots:a.bots}
 }
 // Orders placed in the same week are priced separately but share a single deadline.
 function order(g,kind,count){
  const hiring=kind===0,prev=g.orders?.find(o=>o.kind===kind&&o.start===g.week)
  const n=(prev?.count||0)+count
  const org=Math.max(0,...g.team.map(k=>g.candidates[k][1][3]))
  const weeks=hiring?Math.ceil(1.4*Math.sqrt(n)-.4):Math.ceil(2*Math.sqrt(n))
  const duration=kind===7?20:kind===6?weeks+4:hiring?Math.max(1,Math.ceil(weeks*(1-org*.0035))):weeks
  return {kind,count:n,start:g.week,due:g.week+duration}
 }
 function schedule(g,kind,count){
  const next=order(g,kind,count)
  const orders=g.orders??=[]
  const same=orders.find(o=>o.kind===kind&&o.start===g.week)
  if(same)Object.assign(same,next)
  else orders.push(next)
 }
 function arrive(g){
  if(!g.orders)return
  g.orders=g.orders.filter(o=>{
   if(o.due>g.week)return true
   if(o.kind===7){
    g.expansions=(g.expansions||0)+1
    log(g,'机房','晶圆厂扩建完成，每周可多生产 12 卡。')
   }else if(o.kind===0){
    if(!robots(g)){g.people+=o.count;log(g,'招聘',o.count+' 名工程师到岗。')}
   }else{
    g.cards+=4*o.count
    log(g,'机房',(o.kind===6?'代工交付':'数据中心投用')+'，算力 +'+4*o.count+'。')
   }
   return false
  })
  if(!g.orders.length)delete g.orders
 }
 function dismiss(g,count){
  if(g.end||g.queue.length||robots(g)||!Number.isInteger(count)||count<1||count>allocation(g).people)return false
  g.people-=count
  log(g,'团队','裁撤了 '+count+' 名空闲工程师。')
  return true
 }
 function production(g){
  const lines=unlocked(g,'H4')?1+(g.expansions||0):0
  const potential=12*lines,cost=Math.round(potential*4)/10
  const running=!g.fabPaused&&g.cash>=cost
  return {lines,potential,cost,output:running?potential:0,fee:running?cost:0}
 }
 function toggleFab(g){
  if(g.end||g.queue.length||!unlocked(g,'H4'))return false
  delete g.plan.pausedFab
  g.fabPaused=!g.fabPaused
  return true
 }
 return {worldRate,operation,production,toggleFab,policies,rent,online,configure,split,snapshot,order,schedule,arrive,dismiss,efficiency}
}
if(typeof module!=='undefined')module.exports=Capacity
