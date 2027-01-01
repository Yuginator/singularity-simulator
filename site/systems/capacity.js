// g.cards is the whole schedulable pool. Deliveries add owned cards only.
// Leases survive idle weeks, job completion, deliveries and save/load.
function Capacity({hearing,factions,all,allocation,workerCards,unlocked,leadCards,selfCards,labCount,releaseStalled,log,sum,forecastMarkets,intensity}){
 const {worldSpecs,worldById,PRODUCT,products}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const cloud=typeof module!=='undefined'?require('./cloud.js'):CloudMarket
 const offer=g=>cloud.offer(g,g,hearing.rent(g))
 const reserve=(g,n,auto=false)=>cloud.book(g,g,n,hearing.rent(g),auto)
 const policies=['研发优先','均衡分配','用户优先']
 const rent=.3,maintenance=.1
 const upkeepRate=g=>maintenance*(unlocked(g,'R4')?.65:unlocked(g,'R2')?.9:1)
 const leased=g=>Math.min(g.cards,g.cloud||0)
 const online=g=>({policy:g.compute?.policy??1})
 // Record a real shortage only at command/week boundaries, never while quoting.
 function discover(g,load){
  if(g.compute)return
  load??=snapshot(g)
  if(load.short)g.compute=load.settings
 }
 function configure(g,policy){
  if(g.end||g.queue.length||!Number.isInteger(policy)||!policies[policy])return false
  g.compute={policy}
  return true
 }
 function lease(g,delta,signing=false){
  const count=leased(g)+delta
  const bundled=signing&&delta>0&&g.queue[0]?.kind==='outreach'
  if(g.end||g.queue.length&&!bundled||!Number.isSafeInteger(delta)||!delta||count<0||count>1000000&&delta>0)return false
  if(delta<0&&hearing.total(g)+delta<factions.reserved(g))return false
  if(delta>cloud.view(g).free||-delta>cloud.flexible(g))return false
  const pool=cloud.init(g)
  if(delta<0)pool.managed=Math.max(0,(pool.managed||0)+delta)
  if(hearing.total(g)+delta<factions.reserved(g)+selfCards(g))g.selfPaused=true
  g.cloud=count
  g.cards+=delta
  log(g,'算力',(delta>0?'租用 ':'退租 ')+Math.abs(delta)+' 卡，云端共 '+count+' 卡。')
  if(delta>0&&g.selfPaused&&!bundled)releaseStalled(g)
  if(delta<0&&allocation(g).cards<0){
   releaseStalled(g)
   // Only an active AI manager or self-improvement can still hold cards.
   for(const [i,t] of all(g).entries()){
    if(allocation(g).cards>=0)break
    if(!leadCards(t,i))continue
    t.lead=-1;delete t.autoLead
    log(g,'算力','退租后算力不足，AI 卸任「'+products[i-labCount][0]+'」负责人。')
   }
  }
  return true
 }
 // Use continuous shares for progress and revenue. Round only the displayed split.
 function split(owned,staff,work,users,settings,rented=0){
  const demand=staff+work+users
  const total=owned+rented,free=Math.max(0,total-demand),short=Math.max(0,demand-total)
  const pool=Math.max(0,total-staff-free)
  const ratio=pool/(users+work||1)
  const served=settings.policy===0?Math.max(0,pool-work):settings.policy===2?Math.min(pool,users):
   ratio*users
  const service=users?(settings.policy===1?ratio:served/users):1
  const pace=work?(settings.policy===1?ratio:(pool-served)/work):1
  return {demand,owned,total,upkeep:owned*maintenance,staff,work,users,free,short,rented,fee:rented*rent,
   service,pace,served:Math.round(served),running:pool-Math.round(served)}
 }
 const efficiency=cloud.efficiency
 // Card demand for a full market, by product tier. Efficient models and
 // inference chips help every workload, including completed world projects.
 const marketCards=cloud.marketCards
 const servingFactor=g=>efficiency(g.skills[3])*(unlocked(g,'H2')?.7:1)
 const worldRate=85 // weekly operation per served card in $10k units
 function operation(g,id){
  const base=worldById.get(id)?.cards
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
  for(const {id} of worldSpecs){
   if(g.lines[id].lv)inference[id]=operation(g,id)
  }
  const users=Math.ceil(Math.round(sum(inference)*10)/10)
  const settings=online(g)
  const contract=factions.reserved(g)
  const load=split(hearing.total(g)-leased(g),workers+leaders+contract,lab+product,users,settings,leased(g))
  load.held=hearing.held(g)
  load.owned+=load.held
  load.reservedFee=load.held*upkeepRate(g)
  load.upkeep=load.owned*upkeepRate(g)
  load.fee=cloud.fee(g,hearing.rent(g))
  for(const {id} of worldSpecs){
   worldFees[id]=inference[id]*load.service*worldRate
  }
  return {...load,contract,worldFees,settings,workers,leaders,self,
   lab,product,fixed,inference,engineers:g.people-a.people,available:a.people,bots:a.bots}
 }
 // Orders placed in the same week are priced separately but share a single deadline.
 function order(g,kind,count){
  const hiring=kind===0,prev=g.orders?.find(o=>o.kind===kind&&o.start===g.week)
  const n=(prev?.count||0)+count
  const org=Math.max(0,...g.team.map(k=>g.candidates[k][1][3]))
  const weeks=hiring?Math.ceil(1.4*Math.sqrt(n)-.4):2+Math.ceil(2*Math.sqrt(n))
  const duration=kind===7?20:kind===6?weeks+4:kind===2&&hearing.permit(g)?Math.ceil(weeks*1.5):hiring?Math.max(1,Math.ceil(weeks*(1-org*.0035))):weeks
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
    g.people+=o.count;log(g,'招聘',o.count+' 名工程师到岗。')
   }else{
    g.cards+=4*o.count
    log(g,'机房',(o.kind===6?'代工交付':'数据中心投用')+'，算力 +'+4*o.count+'。')
   }
   return false
  })
  if(!g.orders.length)delete g.orders
 }
 function dismiss(g,count){
  if(g.end||g.queue.length||!Number.isInteger(count)||count<1||count>allocation(g).people)return false
  g.people-=count
  log(g,'团队','裁撤了 '+count+' 名空闲工程师。')
  return true
 }
 function production(g){
  const lines=unlocked(g,'H4')?1+(g.expansions||0):0
  const potential=12*lines,cost=Math.round(potential*4)/10
  const running=!g.fabPaused&&g.cash>=cost
  const delivered=running?hearing.delivery(g,potential):0
  return {lines,potential,cost,output:running?potential-delivered:0,fee:running?cost:0,...(delivered?{delivered}:{})}
 }
 function toggleFab(g){
  if(g.end||g.queue.length||!unlocked(g,'H4'))return false
  delete g.plan.pausedFab
  g.fabPaused=!g.fabPaused
  if(hearing.law(g)===3)releaseStalled(g)
  return true
 }
 return {cloud,offer,reserve,discover,worldRate,operation,production,toggleFab,policies,rent,maintenance,upkeepRate,leased,lease,online,configure,split,snapshot,order,schedule,arrive,dismiss,efficiency}
}
if(typeof module!=='undefined')module.exports=Capacity
