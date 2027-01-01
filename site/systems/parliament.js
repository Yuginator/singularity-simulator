// Parliament owns industry rules. A firm's scrutiny follows its own conduct.
// Market firm IDs: 0 is the player, 1..6 are rivals. No political currency.
function Parliament({council,factions,hearing,cap,round,rng,log,bills,law,world,products,MARKET,tree,taxPositions,POWER,oversight,researchScore,recordMove}){
 const {LAW,IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const levels=['自由发展','有限监管','严格监管','高度管制','紧急状态']
 const weight=[2,1,1,1,1,2,2]
 function climate(g){
  const burden=g.laws.reduce((n,id)=>n+weight[id],0)
  return levels[burden>=8?4:burden>=5?3:burden>=3?2:burden?1:0]
 }
 const share=(m,firm)=>firm?m.others[firm-1]:m.share
 const dominance=(g,firm)=>g.markets.filter(m=>m.use>=20&&share(m,firm)>50).length
 function scrutiny(g,s){
  for(const [firm,r] of [g,...g.foes].entries()){
   if(r.business?.closed)continue
   const power=firm?r.power:researchScore(g)
   const dominanceRisk=dominance(g,firm)*10
   const jobs=s.byFirm[firm]
   const fallout=Math.min(35,jobs*2+Math.max(0,g.unemployment-8)*(1-s.covered)*jobs/Math.max(1,s.own+s.others))
   let risk=14+dominanceRisk+fallout+Math.max(0,power-45)*.25
   if(firm){
    risk+=(r.business.last?.ai?.self?8:0)+Math.max(0,60-(r.control??100))*.35
   }else{
    risk+=(g.breachWarning?25:0)
    risk+=(g.rights[POWER.SELF]?8:0)+(g.rights[POWER.STAFF]?5:0)
    risk+=Math.max(0,60-g.control)*.35-oversight(g)*3
    if(g.company.protocol==='review')risk-=5
    risk-=s.government*90
   }
   r.reg=round(cap(r.reg+.05*(cap(risk)-r.reg)-(law(g,LAW.FAIRNESS)?.6:0)))
  }
 }
 // Player and competitors pay from the same schedule, on product sales only.
 function fees(g,sales,score,exempt=false){
  return round((law(g,LAW.COMPUTE)&&!exempt?2:0)+(law(g,LAW.RETRAINING)?1.5:0)+
   (law(g,LAW.INCOME)?sales*.08:0)+(law(g,LAW.LICENCE)&&score>=60?Math.max(3,sales*.025):0))
 }
 const researchRate=(g,r)=>(1+(law(g,LAW.COMPUTE)?.3:0)+(g.openResearch||0)+tree.mod(r,'lab')/100)*(law(g,LAW.SAFETY)&&rules.review(r.alignment??84,r.reg)?.75:1)
 function conditions(g){
  const live=g.foes.filter(r=>!r.business.closed)
  const powers=[researchScore(g),...live.map(r=>r.power)]
  const peak=Math.max(...powers),gap=round(peak-Math.min(...powers))
  const majors=g.markets.filter(m=>m.use>=20)
  let top=0,leader='',sectors=0,dominant=''
  for(const [i,r] of [g,...g.foes].entries()){
   if(r.business?.closed)continue
   const firm=i?g.foes[i-1].profile.brand[0]:'你的公司'
   const max=Math.max(0,...majors.map(m=>share(m,i)))
   const count=dominance(g,i)
   if(max>top){top=max;leader=firm}
   if(count>sectors){sectors=count;dominant=firm}
  }
  const risk=cap(Math.max(g.reg,...live.map(r=>r.reg)))
  const incident=g.breachWarning||['pending','auto'].includes(g.company.protocol)
  return {peak,gap,top,leader,sectors,dominant,risk,incident,u:g.unemployment}
 }
 // Urgency decides which hearing opens. Vote odds remain sensitive to changes
 // during the hearing. No RNG is consumed by previews or by a recess.
 function issues(g){
  const {peak,gap,top,leader,sectors,dominant,risk,incident,u}=conditions(g)
  const jobs='失业率达到 '+round(u)+'%。'
  const proposals=[]
  proposals[LAW.AUTOMATION]=[u>=9&&g.markets[MARKET.INDUSTRY].use>=25,45+u,jobs+'工会要求审查工厂裁员。',37+u]
  proposals[LAW.COMPUTE]=[g.stage>0||peak>=35&&gap>=18,34,gap>=18?'模型能力相差 '+gap+' 分，小型实验室要求开放公共机房。':'通用智能需要更多算力，研究机构要求开放公共机房。',38+gap*.35]
  proposals[LAW.FAIRNESS]=[top>=65||sectors>=2,60+sectors,sectors>=2?dominant+'在 '+sectors+' 个行业的份额均 >50%。':leader+'在一个行业的份额达到 '+round(top)+'%。',30+top*.3+sectors*2]
  proposals[LAW.RETRAINING]=[u>=10,40+u,jobs+'工会要求企业出资培训失业者。',40+u]
  proposals[LAW.SAFETY]=[world.billOpen(g,LAW.SAFETY),incident?105:56,incident?'AI 越权操作，议会要求复查模型安全。':'通用智能问世，议会要求统一安全测试。',42+(incident?22:0)+risk*.25]
  proposals[LAW.INCOME]=[u>=20,65+u,jobs+'越来越多家庭付不起订阅费。',25+u*1.2]
  proposals[LAW.LICENCE]=[peak>=60&&(risk>=40||sectors>=2),70,'前沿模型已达 '+round(peak)+' 分，议员要求大型实验室持证运营。',33+risk*.36]
  return proposals.map(([ready,priority,reason,odds],id)=>{
   const repeal=law(g,id)
   // Emergency benefits can be wound down only after a sustained recovery.
   if(repeal){
    ready=(id===LAW.INCOME||id===LAW.RETRAINING)&&u<7&&g.recovery>=26
    reason='失业率连续 26 周 <7%，议会考虑停止征收专项费用。'
    priority=42;odds=62-u
   }
   return {id,ready,priority,reason,odds:cap(odds,25,78),repeal}
  })
 }
 function interest(g,r,i,id,benefit){
  const consumer=r.portfolio.some(t=>[MARKET.INFORMATION,MARKET.EDUCATION,MARKET.ENTERTAINMENT].includes(products[t.id][1]))
  const industry=r.portfolio.some(t=>products[t.id][1]===MARKET.INDUSTRY)
  const large=r.size.tier>=2
  switch(id){
   case LAW.AUTOMATION:return industry?[-1,'工业订单会缩水']:consumer?[1,'保住客户的工作']:null
   case LAW.COMPUTE:return r.power<45||r.business.pace<1?[1,'需要公共算力']:large?[-1,'保住算力优势']:null
   case LAW.FAIRNESS:return dominance(g,i+1)?[-1,'主力产品会受限']:r.portfolio.length?[1,'争取大平台的客户']:null
   case LAW.RETRAINING:return consumer?[1,'客户重新就业后更容易续订']:industry?[-1,'反对固定缴费']:null
   case LAW.SAFETY:return rules.review(r.alignment??84,r.reg)?[-1,'研究会被拖慢']:large||r.power>=45?[1,'已能承担审查成本']:null
   case LAW.INCOME:return benefit>0?[1,'新增收入能抵掉税款']:benefit<0?[-1,'新增收入抵不上税款']:null
   case LAW.LICENCE:return r.power>=60&&rules.recurring(r.business.last)<(r.business.last?.sales||0)*.025?[-1,'许可费会吃掉利润']:large&&r.business.cash>=500?[1,'牌照能挡住追赶者']:r.power>=45?[-1,'许可费会挤占研发预算']:null
  }
 }
 // Support and opposition use the same choices as the player's company.
 // Thin reserves and a direct competitive threat put the balance sheet first.
 const positions={
  [LAW.AUTOMATION]:[[IDEA.SAFETY, IDEA.HUMAN_FIRST, IDEA.ACCESS], [IDEA.OPTIMISM, IDEA.AUTONOMY, IDEA.PRODUCT]],
  [LAW.COMPUTE]:[[IDEA.OPEN, IDEA.RESEARCH, IDEA.INHERIT], [IDEA.CLOSED, IDEA.PRIVATE]],
  [LAW.FAIRNESS]:[[IDEA.OPEN, IDEA.INHERIT], [IDEA.CLOSED, IDEA.PRIVATE]],
  [LAW.RETRAINING]:[[IDEA.ACCESS, IDEA.SAFETY], [IDEA.OPTIMISM, IDEA.PRODUCT]],
  [LAW.SAFETY]:[[IDEA.SAFETY, IDEA.HUMAN_FIRST, IDEA.QUALITY], [IDEA.OPTIMISM, IDEA.AUTONOMY, IDEA.FIRST]],
  [LAW.INCOME]:[[IDEA.ACCESS, IDEA.SAFETY, IDEA.USERS], [IDEA.OPTIMISM, IDEA.PRODUCT, IDEA.LABS]],
  [LAW.LICENCE]:[[IDEA.SAFETY, IDEA.HUMAN_FIRST], [IDEA.OPEN, IDEA.AUTONOMY, IDEA.FIRST]],
 }
 function stance(g,r,i,id,benefit){
  const stake=interest(g,r,i,id,benefit)
  const [yes,no]=positions[id].map(ids=>ids.filter(k=>tree.has(r,k)))
  const lean=yes.length-no.length
  if(!lean)return stake
  const dir=Math.sign(lean),side=dir>0?yes:no
  const reason=side.map(k=>tree.nodes[k].name).join('、')
  if(!stake)return [dir,reason]
  if(dir===stake[0])return [dir,stake[1]+' · '+reason]
  const f=r.business.last
  const urgent=r.business.pace<1||r.business.cash<13*Math.max(1,-rules.recurring(f))
  const exposed=id===LAW.FAIRNESS&&dominance(g,i+1)||id===LAW.INCOME&&Math.abs(benefit)>(f?.sales||0)*.06
  if(urgent||exposed||Math.abs(lean)<2)return [stake[0],stake[1]]
  return [dir,reason+' · 理念优先']
 }
 // Remember an incident even when the floor is occupied. A single debate can
 // answer several simultaneous triggers, and a recovery cancels a stale crisis.
 function alerts(g){
  const incident=g.incidentWeek||g.breachWarning||['pending','auto','review'].includes(g.company.protocol)
  return [
   ['incident',law(g,LAW.SAFETY)?LAW.LICENCE:LAW.SAFETY,incident,'AI 越权调用外部服务，议会要求追查责任。'],
   ['jobs',LAW.INCOME,g.unemployment>=20,'失业率达到 '+round(g.unemployment)+'%。议会要求各公司就全民基本收入表态。'],
   ['agi',LAW.SAFETY,g.race?.[1]?.week>0,'全球首个 AGI 问世，议会要求统一安全测试。']
  ].filter(([key,id,ready])=>ready&&!g.debated?.[key]&&!law(g,id))
 }
 const ready=(g,p)=>g.week>=(g.revisit?.[p.id]||0)
 function sponsors(g,p){
  return factions.overview(g).filter(r=>council.opinion(r,p)>0)
   .sort((a,b)=>b.weight*council.opinion(b,p)-a.weight*council.opinion(a,p))
 }
 function proposals(g){
  if(g.end||g.bill||g.hearing?.left||hearing.ready(g)||!factions.visible(g)||g.week<g.nextBill-8||alerts(g).some(([,id])=>ready(g,{id})))return []
  const {u,peak,top}=conditions(g)
  const eligible={
   [LAW.AUTOMATION]:u>=6,[LAW.COMPUTE]:peak>=25,[LAW.FAIRNESS]:top>=40,
   [LAW.RETRAINING]:u>=7,[LAW.SAFETY]:world.billOpen(g,LAW.SAFETY),
   [LAW.INCOME]:u>=12,[LAW.LICENCE]:peak>=48
  }
  return issues(g).flatMap(p=>{
   if(!ready(g,p)||!(p.ready||!p.repeal&&eligible[p.id]))return []
   return sponsors(g,p).filter(r=>r.score>=20).map(r=>({id:p.id,repeal:p.repeal,sponsor:r.id,name:r.name}))
  })
 }
 function propose(g,id,i){
  if(g.queue.length)return false
  const p=proposals(g).find(x=>x.id===id&&x.sponsor===factions.groups[i]?.id)
  if(!p)return false
  open(g,p,'player',p.name+'接受了你的提议，愿意在议会牵头。')
  return true
 }
 function begin(g){
  if(g.bill||g.end||hearing.active(g)||hearing.ready(g)||g.week<g.nextBill)return
  const urgent=alerts(g).find(([,id])=>ready(g,{id}))
  if(urgent){
   const [,id,,reason]=urgent
   open(g,{id,repeal:false},'world',reason)
   return
  }
  let pick,highest=-Infinity
  for(const p of issues(g)){
   if(!p.ready||!ready(g,p))continue
   const priority=p.priority+rng(g)*12
   if(priority>highest){pick=p;highest=priority}
  }
  if(!pick)return
  // Group power matters, but the same bloc should not own every hearing.
  // Reuse the current seed without consuming an extra economy roll.
  const list=sponsors(g,pick)
  const pull=r=>r.weight*council.opinion(r,pick)
  let at=g.seed/4294967296*list.reduce((n,r)=>n+pull(r),0)
  const group=list.find(r=>(at-=pull(r))<=0)||list[0]
  open(g,{...pick,sponsor:group.id},'faction',pick.reason)
 }
 function open(g,{id,repeal,sponsor},source,reason){
  const benefits=id===LAW.INCOME?taxPositions(g):[]
  const b=g.bill={id,repeal,reason,left:12,lobby:0,shift:0,work:0,industry:0,delegates:[],source,side:source==='player'?1:0,deals:[]}
  if(sponsor)b.sponsor=sponsor
  if(source==='world'){
   for(const [key,i] of alerts(g))if(i===id)(g.debated??={})[key]=true
   g.queue.push({kind:'statement',id})
  }
  for(const [i,r] of g.foes.entries()){
   if(r.business.closed)continue
   const position=stance(g,r,i,id,benefits[i])
   if(!position)continue
   const [dir,why]=position
   g.bill.delegates.push({i,dir:repeal?-dir:dir,why:repeal?'原法案 · '+why:why,work:0})
  }
  log(g,'议会','开始审议'+(repeal?'废止':'')+'《'+bills[id][0]+'》。'+reason)
 }
 // Commit the same expense and influence on the same tick, including voting week.
 function fee(g){
  const sales=g.capital.sales.slice(-4)
  return Math.max(1,round(sales.reduce((s,n)=>s+n,0)/Math.max(1,sales.length)*.012))
 }
 function campaign(g,d){
  const r=g.foes[d.i],b=r.business
  const fee=Math.max(r.size.tier>=2?1:.5,round((b.last?.sales||0)*.012))
  const reserve=Math.max(5,-rules.recurring(b.last)*4)
  if(b.closed||d.work>=8||b.cash<reserve+fee)return null
  return {fee,points:d.dir*(r.size.tier>=2?.5:.3)}
 }
 function lobby(g){
  const b=g.bill,costs=[]
  for(const d of b?.delegates||[]){
   const action=campaign(g,d)
   if(!action)continue
   if(!d.work)recordMove(g,d.i,'lobby',b.id,d.dir,b.repeal)
   d.work++
   costs[d.i]=action.fee
   b.industry=round(b.industry+action.points)
  }
  return costs
 }
 function speak(g,side){
  const b=g.bill,q=g.queue[0]
  if(!b||b.spoken||b.source==='player'||g.end||![0,1,-1].includes(side))return false
  if(b.source==='world'){
   if(q?.kind!=='statement'||q.id!==b.id)return false
   g.queue.shift()
  }else if(q||!side)return false
  b.side=side;b.spoken=true
  return true
 }
 function ballot(g,roll=0,rivals=true){
  const b=g.bill
  const climate=cap(Math.round((issues(g)[b.id].odds-50)*.5),-10,10)
  const voice=(b.side||0)*(1+g.company.tier)
  const swing=climate+voice+cap(Math.round(b.shift*.65),-13,13)+(rivals?Math.round(b.industry):0)+roll
  return council.tally(g,b,swing)
 }
 const vote=g=>ballot(g).yes
 function close(g,override){
  const b=g.bill
  if(!b)return
  const roll=override==null?Math.floor(rng(g)*9)-4:0
  const {yes}=ballot(g,roll),pass=override??(yes>=51)
  const alone=ballot(g,roll,false).yes
  if(pass)g.laws=b.repeal?g.laws.filter(i=>i!==b.id):g.laws.concat(b.id)
  const title=(b.repeal?'废止':'')+'《'+bills[b.id][0]+'》'
  const result=title+(pass?'获通过':'未通过')+' · '+yes+' 票赞成'
  if(b.side*b.shift<0)council.position(g,{...b,side:-b.side},'游说方向与公开立场相反 · '+title)
  else council.position(g,b,(b.side===1?'支持':'反对')+title)
  council.settle(g,b,pass)
  log(g,'议会',result)
  g.verdict={week:g.week,result,source:b.source,yes,alone}
  g.past.push([b.id,pass]);g.bill=null;g.nextBill=g.week+10
  g.revisit??={}
  g.revisit[b.id]=g.week+52
 }
 return {alerts,fee,proposals,propose,speak,ballot,climate,scrutiny,fees,researchRate,begin,campaign,lobby,vote,close,issues}
}
if(typeof module!=='undefined')module.exports=Parliament
