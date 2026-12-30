// Parliament owns industry rules. A firm's scrutiny follows its own conduct.
// Market firm IDs: 0 is the player, 1..6 are rivals. No political currency.
function Parliament({cap,round,rng,log,bills,law,world,products,MARKET,tree,taxPositions,POWER,oversight,researchScore,recordMove}){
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
   if(!firm){
    risk+=g.markets.filter(m=>m.garrison).length*12+(g.breachWarning?25:0)
    risk+=(g.rights[POWER.SELF]?8:0)+(g.rights[POWER.STAFF]?5:0)
    risk+=Math.max(0,60-g.control)*.35-oversight(g)*3
    if(g.company.protocol==='review')risk-=5
    risk-=s.government*90
   }
   r.reg=round(cap(r.reg+.05*(cap(risk)-r.reg)-(law(g,2)?.6:0)))
  }
 }
 // Player and competitors pay from the same schedule, on product sales only.
 function fees(g,sales,score,exempt=false){
  return round((law(g,1)&&!exempt?2:0)+(law(g,3)?1.5:0)+
   (law(g,5)?sales*.08:0)+(law(g,6)&&score>=60?3:0))
 }
 const researchRate=(g,r)=>(law(g,1)?1.3:1)*(law(g,4)&&r.reg>=45?.75:1)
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
  const proposals=[
   [u>=9&&g.markets[MARKET.INDUSTRY].use>=25,45+u,jobs+'工会要求审查工厂裁员。',37+u],
   [g.stage>0||peak>=35&&gap>=18,34,gap>=18?'模型能力相差 '+gap+' 分，小型实验室要求开放公共机房。':'通用智能需要更多算力，研究机构要求开放公共机房。',38+gap*.35],
   [top>=65||sectors>=2,60+sectors,sectors>=2?dominant+'在 '+sectors+' 个行业的份额均 >50%。':leader+'在一个行业的份额达到 '+round(top)+'%。',30+top*.3+sectors*2],
   [u>=10,40+u,jobs+'工会要求企业出资培训失业者。',40+u],
   [world.billOpen(g,4),incident?105:56,incident?'AI 越权操作，议会要求复查模型安全。':'通用智能问世，议会要求统一安全测试。',42+(incident?22:0)+risk*.25],
   [u>=20,65+u,jobs+'越来越多家庭付不起订阅费。',25+u*1.2],
   [peak>=60&&(risk>=40||sectors>=2),70,'前沿模型已达 '+round(peak)+' 分，议员要求大型实验室持证运营。',33+risk*.36]
  ]
  return proposals.map(([ready,priority,reason,odds],id)=>{
   const repeal=law(g,id)
   // Emergency benefits can be wound down only after a sustained recovery.
   if(repeal){
    ready=(id===5||id===3)&&u<7&&g.recovery>=26
    reason='失业率连续 26 周 <7%，议会考虑停止征收专项费用。'
    priority=42;odds=62-u
   }
   return {id,ready,priority,reason,odds:cap(odds,25,78),repeal}
  })
 }
 function interest(g,r,i,id,benefit){
  const consumer=r.portfolio.some(t=>products[t.id][1]<=MARKET.EDUCATION)
  const industry=r.portfolio.some(t=>products[t.id][1]===MARKET.INDUSTRY)
  const large=r.size.tier>=2
  switch(id){
   case 0:return industry?[-1,'工业订单会缩水']:consumer?[1,'保住客户的工作']:null
   case 1:return r.power<45||r.business.pace<1?[1,'需要公共算力']:large?[-1,'保住算力优势']:null
   case 2:return dominance(g,i+1)?[-1,'主力产品会受限']:r.portfolio.length?[1,'争取大平台的客户']:null
   case 3:return consumer?[1,'客户重新就业后更容易续订']:industry?[-1,'反对固定缴费']:null
   case 4:return r.reg>=45?[-1,'研究会被拖慢']:large||r.power>=45?[1,'已能承担审查成本']:null
   case 5:return benefit>0?[1,'新增收入能抵掉税款']:benefit<0?[-1,'新增收入抵不上税款']:null
   case 6:return large&&r.business.cash>=500?[1,'牌照能挡住追赶者']:r.power>=45?[-1,'许可费会挤占研发预算']:null
  }
 }
 // Support and opposition use the same choices as the player's company.
 // Thin reserves and a direct competitive threat put the balance sheet first.
 const positions=[
  [[0,7,8],[1,9,5]], [[2,4,10],[3,11]], [[2,10],[3,11]],
  [[8,0],[1,5]], [[0,7,21],[1,9,20]], [[8,0,18],[1,5,19]], [[0,7],[2,9,20]]
 ]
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
  const urgent=r.business.pace<1||r.business.cash<13*Math.max(1,-(f?.net||0))
  const exposed=id===2&&dominance(g,i+1)||id===5&&Math.abs(benefit)>(f?.sales||0)*.06
  if(urgent||exposed||Math.abs(lean)<2)return [stake[0],stake[1]]
  return [dir,reason+' · 理念优先']
 }
 function begin(g){
  if(g.bill||g.week<g.nextBill)return
  let pick,highest=-Infinity
  for(const p of issues(g)){
   if(!p.ready||g.week<(g.revisit?.[p.id]||0))continue
   const priority=p.priority+rng(g)*12
   if(priority>highest){pick=p;highest=priority}
  }
  if(!pick)return
  const {id,repeal,reason}=pick
  const benefits=id===5?taxPositions(g):[]
  g.bill={id,repeal,reason,left:12,lobby:0,shift:0,work:0,industry:0,delegates:[]}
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
 function campaign(g,d){
  const r=g.foes[d.i],b=r.business
  const fee=r.size.tier>=2?1:.5
  const reserve=Math.max(5,-(b.last?.net||0)*4)
  if(b.closed||d.work>=8||b.cash<reserve+fee)return null
  return {fee,points:d.dir*(fee===1?.5:.3)}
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
 function vote(g){
  const b=g.bill
  const base=issues(g)[b.id].odds
  return cap(Math.round(base+b.shift+(b.industry||0)),3,97)
 }
 function close(g,pass){
  const b=g.bill
  if(pass)g.laws=b.repeal?g.laws.filter(i=>i!==b.id):g.laws.concat(b.id)
  const result=(b.repeal?'废止':'')+'《'+bills[b.id][0]+'》'+(pass?'获通过':'未通过')
  log(g,'议会',result)
  g.verdict={week:g.week,result}
  g.past.push([b.id,pass]);g.bill=null;g.nextBill=g.week+10
  g.revisit??={}
  g.revisit[b.id]=g.week+52
 }
 return {climate,scrutiny,fees,researchRate,begin,campaign,lobby,vote,close,issues}
}
if(typeof module!=='undefined')module.exports=Parliament
