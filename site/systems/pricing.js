// Prices are relative to each industry's going rate. Existing products and
// pre-pricing saves start at standard rates; reading a quote never edits a save.
function Pricing({civilization,audience,PRODUCT,products,nonCommercial,markets,cap,round,sum,log,law,rivalRate,recordMove,parliament,hearing,releaseStalled,relations}){
 const {IDEA,LAW}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 // Keep the shipped price IDs. Retire 1 (the old 25% subsidy) on load.
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const training=typeof module!=='undefined'?require('./research.js'):RivalResearch
 const {operatingPlan}=typeof module!=='undefined'?require('./intelligence.js'):Intelligence
 const {rivalBill}=typeof module!=='undefined'?require('./hardware.js'):Hardware
 const cloud=typeof module!=='undefined'?require('./cloud.js'):CloudMarket
 const allocateCloud=(typeof module!=='undefined'?require('./rival-cloud.js'):RivalCloud)({hearing,intensity:p=>intensity(p),rivalRate,rivalSafety})
 const tiers={
  0:['免费开放',0,40,1.65],2:['低价普及',.6,18,1.22],
  3:['标准订阅',1,0,1],4:['高端服务',1.6,-25,.68]
 }
 const modes=Object.keys(tiers).map(Number)
 const sensitivity={
  [PRODUCT.CHAT]:1.35,[PRODUCT.CODE]:.85,[PRODUCT.TUTOR]:1.15,[PRODUCT.MEDICINE]:.25,
  [PRODUCT.SCIENCE]:.5,[PRODUCT.GOVERNMENT]:.4,[PRODUCT.COMPANION]:.55,[PRODUCT.ROBOTICS]:.8,
  [PRODUCT.VIDEO]:1.2,[PRODUCT.CINEMA]:.85,[PRODUCT.VR]:1.1,[PRODUCT.PARTNER]:.65,[PRODUCT.FACTORY]:.7,[PRODUCT.NEURAL]:.35,[PRODUCT.DEFENSE]:.25,
  [PRODUCT.SECURITY]:.35,[PRODUCT.ENERGY]:.5,[PRODUCT.TRAINING_SCHOOL]:1.25,[PRODUCT.RESCUE]:.45
 }
 // One renewal decision at the new price, before the first bill. Even customers
 // who value quality highly may decline to go from free to paid.
 function cancellations(id,from,to,level,lead){
  if(from>=to)return 0
  const jump=tiers[to][1]-tiers[from][1]
  const resistance=cap(1-(level-1)*.06-lead*.009,.52,1.35)
  return cap((jump*(.12+.23*sensitivity[id])+(from===0?.28:0))*resistance,0,.94)
 }
 function set(t,p,week,lockWeeks){
  const old=tier(t)
  if(p>old)t.renewal={week,from:old}
  else delete t.renewal
  t.price=p
  t.reprice=week+lockWeeks
 }
 // Larger firms have more fixed overhead but commit more of their reserves
 // to price campaigns and expand research sooner when profitable.
 const overhead=[0,.5,1.5,3,5]
 const reserves=[20,16,14,12,10]
 const standard=3
 const tier=t=>t.price??standard
 const lock=t=>t.reprice??0
 const wait=(g,t)=>Math.max(0,lock(t)-g.week)
 function change(g,id,p){
  const t=g.lines[id]
  if(!Number.isInteger(id)||!t?.lv||nonCommercial(id)||g.end||g.queue.length||t.pilotLeft||
     !modes.includes(p)||p===tier(t)||wait(g,t)||g.premieres?.some(d=>d.id===id&&d.level===1))return false
  set(t,p,g.week,4)
  if(hearing.law(g)===2)releaseStalled(g)
  log(g,'定价',products[id][0]+'改为'+tiers[p][0]+'。')
  return true
 }
 // One cohort per company per sector. An offer's customer weight is also
 // used for inference, but a free offer has zero weight on the revenue side.
 function revenue(row,m,base,discount){
  if(!row.interest||!base)return 0
  const sector=audience.sectors[m]
  const unit=sector.size*base*sector.price*(1-discount/100)/10000
  return unit*(row.paidInterest/row.interest)
 }
 // Public deployments serve more requests per user, especially advanced services.
 const renderLoad=id=>id===PRODUCT.VIDEO?2:id===PRODUCT.CINEMA?1.5:1
 const intensity=p=>renderLoad(p.id)*({0:1.7,2:1.25,3:1,4:.8}[p.price]+Math.max(0,(p.depth??p.lv)-2)*(p.price===0?.26:p.price===2?.04:0))
 function inference(row,m,base,score,efficiency){
  if(!row.interest||!base)return 0
  const sector=audience.sectors[m]
  // More capable models process richer requests. Efficiency reduces the
  // inference bill even for free traffic, where sales are zero.
  const unit=sector.size*base*sector.cost*(1+score*.022)*(1-.006*efficiency)/10000
  return unit*sum(row.items.map(p=>p.interest*workload(p)))/row.interest
 }
 const workload=p=>intensity(p)*(1+.27*((p.depth??p.lv)-1)**2)
 const erosion=power=>Math.round(cap((power-40)*.78,0,42))
 // Opening funds, fixed payroll, research, outside weekly backing, financing limit.
 // Money uses the same $10k unit as the player. Backing ends after two years.
 function init(r,i){
  r.business??={cash:r.profile.funding[0],pace:1}
 }
 // Combine this week's settled accounts before deciding next week's moves.
 function sectorSale(g,i,m,o){
  const row=o.board[i+1]
  if(!row.items.length)return 0
  const base=g.markets[m].use*row.billable/10000
  const best=Math.max(0,...o.board.filter(x=>x!==row).map(x=>x.best?.strength||0))
  return revenue(row,m,base,erosion(best))*(m===3&&law(g,LAW.AUTOMATION)?.75:1)
 }
 function rivalSafety(g,r,pace){
  const level=r.power
  const policy=r.ethos.active.includes(IDEA.HUMAN_FIRST)?1.3:r.ethos.active.includes(IDEA.SAFETY)?1.15:r.ethos.active.includes(IDEA.OPTIMISM)?.72:1
  const h=level<22?0:Math.min(40,Math.ceil(rules.demand(level,r.stage>=2)*policy*pace))
  const c=rules.safetyCards(h)
  return {h,c,quality:(r.ethos.active.includes(IDEA.SAFETY)?1.15:1)*(law(g,LAW.SAFETY)?1.35:1),cost:round(h*(.46+.25))}
 }
 function statement(g,i,outputs,flow,lobby=0){
  const r=g.foes[i],b=r.business,[,fixed,budget,grant]=r.profile.funding
  let sales=0,usage=0
  for(const [m,o] of outputs.entries()){
   const row=o.board[i+1]
   if(!row.items.length)continue
   const base=g.markets[m].use*row.billable/10000
   sales+=sectorSale(g,i,m,o)
   usage+=inference(row,m,base,r.power,r.skills[3])
  }
  const a=r.rack
  sales*=a.ratio;usage*=a.ratio
  const wages=round(fixed+r.portfolio.length*.5+overhead[r.size.tier])
  const ai=operatingPlan(r,wages,rules.hold(r))
  const payroll=round(wages-(ai?.staff||0))
  let research=round((budget+r.portfolio.length*.65)*b.pace)
  const backing=g.week<=104?grant:0
  const hardware=rivalBill(r,usage,research)
  sales=round(sales);usage=round(hardware.usage*hearing.rivalFactor(g,i)*(r.chipUntil>g.week&&!r.hardware?.H2 ? .75 : 1));research=round(hardware.research)
  const safety=rivalSafety(g,r,b.pace)
  safety.c*=a.ratio
  const compute=round(cloud.fee(r,hearing.rent(g))+a.owned*.1)
  research=round(research+safety.cost+compute+a.capex)
  if(hardware.fab&&a.owned<a.need)a.owned+=hearing.law(g)===3?(g.hearing.extra?6:9):12
  const integration=civilization.investment(g,r,sales)
  research+=integration
  const chips=round(hardware.fab+hardware.investment)
  const transfer=flow?(flow.kind==='buy'?flow.amount:-flow.amount):0
  const compliance=parliament.fees(g,sales,r.power,r.portfolio.some(p=>p.id===PRODUCT.GOVERNMENT&&p.lv>=2))
  const other=round(payroll+research+usage+(ai?.compute||0)+chips+compliance+lobby-Math.min(0,transfer))
  const funded=training.quote(r,rivalRate(g,r),0,sales+backing+Math.max(0,transfer)-other)
  if(funded.plan){
   const fraction=Math.min(1,a.train*a.ratio/funded.plan.cards)
   if(!fraction)Object.assign(funded,{rate:0,reason:a.train?'supply':'cash',cost:0,opening:0})
   else funded.rate=Math.max(.1,round(funded.rate*fraction))
  }
  const cost=round(other+funded.cost)
  research=round(research+funded.cost)
  const net=round(sales+backing+Math.max(0,transfer)-cost)
  const report={training:funded,sales,usage,payroll,safety,research,backing,compliance,lobby,cost,net}
  report.compute=compute
  if(a.capex)report.infrastructure=a.capex
  if(integration)report.integration=integration
  if(ai)report.ai=ai
  if(chips)report.chips=chips
  if(hardware.work)report.chipWork=hardware.work
  if(flow)report.cooperation={kind:flow.kind,transfer}
  return report
 }
 // A firm's view of the player, using the same market snapshot as its price
 // decision. Weight by deployed customers, not by number of SKUs or cash.
 function stance(g,i,outputs){
  const shared=[]
  let ours=0,theirs=0,exposed=0
  for(const [m,{board}] of outputs.entries()){
   const player=board[0],firm=board[i+1],market=g.markets[m]
   const scale=market.use/100,base=scale*firm.share
   ours+=scale*player.share
   theirs+=base
   if(!player.items.length||!firm.items.length)continue
   exposed+=base
   const undercut=player.items.some(p=>firm.items.some(q=>q.id===p.id&&(p.pilotLeft?0:p.price)<q.price))
   const lost=(market.flow?.exchanges[i]||0)>audience.people(m,Math.max(1,base*1.5))
   const close=player.share>=8&&Math.abs(player.share-firm.share)<=10
   shared.push({m,base,share:player.share,undercut,lost,close})
  }
  shared.sort((a,b)=>b.base-a.base)
  const exposure=theirs?exposed/theirs:0
  const gap=g.company.tier-g.foes[i].size.tier
  // After catching up in size, a rival needs a bigger customer gap to fear us.
  const bigger=ours>theirs*(gap>=2 ? .75 : gap===1 ? 1.25 : 1.9)
  const minor=ours<theirs*(gap<=-2 ? .7 : gap===-1 ? .5 : .35)
  const pressure=shared.find(s=>s.share>=8&&(s.lost||s.undercut)&&s.base>=theirs*.2)
  const threat=shared.some(s=>s.share>=15||s.close)
  let mood='观望'
  if(g.foes[i].business.closed)mood='已停运'
  else if(shared.length){
   if(minor&&!threat&&!pressure)mood='轻视'
   else if(pressure&&exposure>=.45)mood='敌对'
   else if(bigger&&threat)mood='忌惮'
   else if(threat||pressure)mood='竞争'
  }
  return relations(g,i,outputs,{mood,gap,shared,ours,theirs,exposure,focus:pressure||shared[0]})
 }
 function reprice(g,i,t,out,urgent,attitude){
  if(wait(g,t)>1)return
  const r=g.foes[i],b=r.business,m=products[t.id][1],row=out.board[i+1]
  const item=row.items.find(x=>x.id===t.id)
  if(!item)return
  const peers=out.board.flatMap(x=>x===row?[]:x.items.filter(q=>q.id===t.id))
  // Ignore minor entrants' discounts. Defend a threatened core business
  // without granting extra financing or bypassing the normal price lock.
  const cheap=peers.some(x=>(x.firm||!['轻视','观望','友好'].includes(attitude.mood))&&(x.pilotLeft||x.price<standard))
  const defend=attitude.mood==='敌对'&&attitude.focus.m===m
  const ahead=!item.pressure&&item.score>=Math.max(0,...peers.map(x=>x.score))+6
  const falling=row.choice*100<row.share-3
  const old=tier(t)
  const ideas=r.ethos.active
  const expand=ideas.includes(IDEA.OPEN)||ideas.includes(IDEA.PRODUCT)
  let p=standard
  if(!urgent&&peers.length){
   // A subsidy is a campaign, never an endless default. Recovery is funded
   // by cash or by paying products; the firm cannot count its next raise.
   const runway=b.cash/Math.max(1,b.last.cost-b.last.backing)
   const reserve=reserves[r.size.tier]
   const push=(falling||row.share<20)&&runway>reserve&&g.markets[m].use>=18
   if(old===0||old===2&&rules.recurring(b.last)<0&&!falling)p=standard
   else if(ahead&&row.share>38&&!falling&&!defend&&old>=standard)p=4
   else if(push&&sensitivity[t.id]>=.7&&!r.portfolio.some(line=>tier(line)===0)&&g.week>=(t.nextSubsidy||0)&&expand){
    p=runway>reserve+11&&(ideas.includes(IDEA.PRODUCT)||cheap)?0:2
    t.nextSubsidy=g.week+48
   }else if(defend&&runway>reserve&&rules.recurring(b.last)>=0)p=2
   else if(sensitivity[t.id]>=.5&&(push||cheap&&row.share<28)&&runway>10&&(expand||ideas.includes(IDEA.FIRST)))p=2
  }else if(!urgent&&row.share>50)p=4
  if(!urgent&&t.id===PRODUCT.TUTOR&&ideas.includes(IDEA.ACCESS)&&rules.recurring(b.last)>=0)p=0
  if(t.id===PRODUCT.TUTOR&&ideas.includes(IDEA.TUITION))p=Math.max(standard,p)
  if(old===p)return
  recordMove(g,i,'price',t.id,old,p)
  set(t,p,g.week+1,p===0?8:4)
  if(g.lines[t.id].lv||g.lines[t.id].run){
   const name=g.foes[i].profile.brand[0],text=name+'的'+products[t.id][0]+'改为'+tiers[p][0]+'。'
   log(g,'定价',text)
   if(g.lines[t.id].lv&&p<old&&(!g.priceNews||g.priceNews.week!==g.week+1||g.priceNews.price>p)){
    g.priceNews={week:g.week+1,id:t.id,product:t.id,firm:i,price:p}
   }
  }
 }
 function settle(g,outputs,flows=[],lobby=[]){
  allocateCloud.allocate(g,outputs)
  // All firms use the same pre-switch market snapshot.
  for(const [i,r] of g.foes.entries()){
   const b=r.business
   if(b.closed)continue
   const f=statement(g,i,outputs,flows.find(x=>x.i===i),lobby[i])
   const name=g.foes[i].profile.brand[0]
   b.last=f
   b.cash=round(b.cash+f.net)
   // A launch fee is a one-off payment, not the ongoing burn rate.
   const recurring=rules.recurring(f)
   const bridge=r.profile.funding[4]
   if(bridge&&!b.raised&&b.cash<Math.max(0,-recurring*6)&&r.portfolio.length&&f.sales>0){
    b.raised=g.week;b.cash=round(b.cash+bridge)
    recordMove(g,i,'finance',bridge)
    log(g,'竞争',name+'获得过桥融资。')
   }
   if(b.cash<=0){
    b.closed=g.week;b.pace=0;r.cloud=0
    recordMove(g,i,'closed')
    r.portfolio=[];delete r.build;delete r.expansion;delete r.inherited
    log(g,'竞争',name+'资金耗尽，产品全部停运。')
    continue
   }
   const runway=recurring<0?b.cash/-recurring:Infinity
   if(g.week%13===0||runway<10){
    const pace=runway<5?0:runway<14 ? .5 : recurring>(f.cost-f.training.opening)*.3&&b.cash>(f.cost-f.training.opening)*(reserves[r.size.tier]+12)?1.08:1
    if(pace!==b.pace){
     recordMove(g,i,'pace',pace)
     log(g,'竞争',name+(pace===0?'暂停研发。':pace<1?'削减研发预算。':pace>1?'增加研发预算。':'恢复常规研发。'))
    }
    b.pace=pace
   }
   if((g.week+i)%4===0||runway<10){
    const attitude=stance(g,i,outputs)
    for(const t of r.portfolio)reprice(g,i,t,outputs[products[t.id][1]],runway<10||b.pace<1,attitude)
   }
  }
 }
 return {openCloud:allocateCloud.open,set,sectorSale,tiers,modes,standard,sensitivity,cancellations,tier,wait,change,stance,revenue,inference,intensity,workload,erosion,init,settle}
}
if(typeof module!=='undefined')module.exports=Pricing
