// Public influence and company relations are distinct inputs to political decisions.
function SocialFactions({eventCash,PRODUCT:P,productJob,POWER,tree,log,react,spend,cap,allocation,lease}){
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const cloud=typeof module!=='undefined'?require('./cloud.js'):CloudMarket
 const stories=typeof module!=='undefined'?require('../content/faction-stories.js'):FactionStories
 const groups=[
  ['business','商业联盟','cash','#ffcb79','让企业买得起、用得上自动化工具'],
  ['research','科研共同体','flask','#81ceff','开放模型，让大学也能做前沿研究'],
  ['safety','AI 安全联盟','project4','#71e6c9','让人类能叫停危险实验'],
  ['labour','劳工联盟','people','#ff967e','保住岗位，让失业者有机会转行'],
  ['civic','公民权益联盟','earth','#d6adff','保护隐私，让每个人有权拒绝 AI'],
  ['security','国家安全集团','hall','#97aaff','确保本土芯片供应和关键设施安全']
 ].map(([id,name,icon,color,goal])=>({id,name,icon,color,goal}))
 const bands=[[80,'盟友'],[50,'支持'],[20,'友好'],[-19,'中立'],[-49,'警惕'],[-79,'敌对'],[-100,'死敌']]
 const visible=g=>!!g.factions||Math.max(g.company.tier,g.company.skyline||0)>=1||!!g.race?.[1]?.firms.includes(0)
 const initial=()=>({records:[],stories:{},journal:[]})
 const state=g=>g.factions??=initial()
 const sponsorship=(typeof module!=='undefined'?require('./sponsorship.js'):Sponsorship)({groups,state,visible,log})
 // Uncapped history matters at ±100. Use the same scale for previews and settlement.
 function relation(records,delta=0){
  const score=cap(records.reduce((n,r)=>n+r.value,delta),-100,100)
  return {score,stance:bands.find(([min])=>score>=min)[1]}
 }
 const level=(g,id)=>g.lines[id].lv
 const free=(g,id)=>level(g,id)&&g.lines[id].price===0
 // Largest remainders keep the displayed whole percentages at 100.
 function influence(g){
  const chip=level(g,P.FAB)||g.foes.some(f=>!f.business.closed&&f.hardware?.H4)
  const stage=Math.max(g.stage,...g.foes.filter(r=>!r.business.closed).map(r=>r.stage||0))
  const incident=g.breachWarning||g.company.protocol==='auto'
  const use=g.markets.reduce((v,m)=>v+m.use,0)/g.markets.length
  const u=Math.max(0,g.unemployment-5)
  const causes={
   business:[26+use*.22,'各行业 AI 普及程度'],
   research:[17+stage*2+g.markets[4].use*.12,'科研市场与前沿突破'],
   safety:[8+stage*6+(incident?22:0),incident?'AI 越权争议':'全球智能阶段'],
   labour:[18+Math.min(55,u*1.6),'失业率 '+Math.round(g.unemployment*10)/10+'%'],
   civic:[15+Math.max(0,55-g.support)*.45+g.reg*.12,'公众反对与监管压力'],
   security:[16+(chip?9:0)+(g.hearing?.left?10:0)+stage*2,g.hearing?.left?'国家算力听证会':chip?'芯片供应自主化':'关键技术竞争']
  }
  const weights=groups.map(group=>causes[group.id]||[1,group.goal])
  const total=weights.reduce((n,[v])=>n+v,0)
  const parts=weights.map(([v,reason],i)=>({i,reason,n:100*v/total,weight:Math.floor(100*v/total)}))
  const extra=100-parts.reduce((n,p)=>n+p.weight,0)
  const sorted=parts.slice().sort((a,b)=>(b.n-b.weight)-(a.n-a.weight))
  for(let i=0;i<extra;i++)sorted[i].weight++
  return parts
 }
 // A position contributes exactly once while held. Closing a position
 // preserves its dates in the ledger without leaving any residual penalty.
 function positions(g){
  const rows=[]
  const when=(active,label,changes)=>{if(active)rows.push({label,changes})}
  when(g.capital?.stakes.some(s=>s.firm===7),'接受国家战略投资',{security:12,civic:-6})
  when(tree.has(g,IDEA.OPEN),'开放模型权重',{research:22,civic:8,security:-12})
  when(tree.has(g,IDEA.CLOSED),'模型闭源',{security:8,research:-12,business:8})
  when(tree.has(g,IDEA.SAFETY),'优先保障 AI 安全',{safety:20,civic:6})
  when(tree.has(g,IDEA.PEACE),'仅限救援用途',{civic:14,security:-8})
  when(tree.has(g,IDEA.AUTO_DEFENSE),'自主防御',{security:12,safety:-16})
  when(tree.has(g,IDEA.HUMAN_COMMAND),'人类授权',{safety:12})
  when(tree.has(g,IDEA.STATE),'政府保管指挥密钥',{security:10})
  when(tree.has(g,IDEA.AUTONOMOUS),'拒绝移交指挥密钥',{security:-8,business:12})
  when(tree.has(g,IDEA.OPTIMISM),'优先推进技术突破',{research:10,business:8,safety:-10})
  when(g.rights[POWER.SELF],'授权自主改进',{research:12,safety:-20})
  when(g.rights[POWER.STAFF],'授权 AI 任免负责人',{labour:-12,safety:-8,business:8})
  when(level(g,P.CODE)>=3,'推出 AI 员工',{business:14,labour:-15})
  when(level(g,P.FACTORY),'投产无人工厂',{business:18,labour:-20})
  when(level(g,P.CHIP),'自研芯片',{research:8,security:12})
  when(level(g,P.FAB)&&!g.fabPaused,'自有晶圆厂开工',{security:18,business:8})
  when(level(g,P.SCIENCE)>=2,'建成自动实验室',{research:12})
  when(level(g,P.SECURITY)>=2,'上线人脸识别',{security:10,civic:-12})
  when(level(g,P.SECURITY)>=4,'推行全民监控',{security:16,civic:-26,safety:-12})
  when(level(g,P.RESCUE)>=3,'部署无人救援队',{civic:12})
  when(free(g,P.TRAINING_SCHOOL),'免费开放职业教育',{labour:16,civic:6})
  when(free(g,P.TUTOR),'免费开放私人导师',{labour:18,civic:12,research:6})
  when(free(g,P.MEDICINE),'免费提供医疗服务',{civic:18,labour:10})
  when(g.company.protocol==='review','自我改进由人复核',{safety:18})
  when(g.company.protocol==='auto','越权后仍自动放行',{safety:-24,civic:-10})
  when(g.lines[P.GOVERNMENT].pilot==='full','取消政府合同用途限制',{civic:-18,security:10})
  return rows
 }
 function sync(g){
  const data=state(g),current=positions(g)
  const active=data.records.filter(r=>r.type==='position'&&!r.end)
  for(const r of active)if(!current.some(p=>p.label===r.label))r.end=g.week
  for(const p of current)if(!active.some(r=>r.label===p.label))
   data.records.push({...p,type:'position',week:g.week})
 }
 function overview(g){
  const weights=influence(g),rows=g.factions?.records||[],current=positions(g)
  const history=rows.filter(r=>r.type!=='position'||r.end).concat(current.map(p=>{
   const old=rows.find(r=>r.type==='position'&&!r.end&&r.label===p.label)
   return {...p,type:'position',week:old?.week??g.week}
  })).reverse().sort((a,b)=>(b.end||b.week)-(a.end||a.week))
  return groups.map((group,i)=>{
   const records=history.filter(r=>r.changes[group.id]).map(r=>{
    const original=r.changes[group.id]
    const fraction=r.type==='memory'?Math.max(0,1-(g.week-r.week)/104):1
    return {...r,original,value:r.end?0:Math.sign(original)*Math.round(Math.abs(original)*fraction)}
   })
   const grant=sponsorship.account(g,group.id)
   if(grant?.bonus)records.unshift({type:'funding',label:grant.active?'持续资助':'已停止资助',original:grant.bonus,value:grant.bonus})
   const {weight,reason}=weights[i]
   return {...group,...relation(records),weight,reason,records}
  })
 }
 const contract=g=>g.factions?.contract
 const record=(g,r)=>state(g).records.push(r)
 const reserved=g=>(contract(g)?.cards||0)+(g.pledges?.find(p=>p.status==='active'&&p.kind==='capacity')?.cards||0)
 function journal(g,story,label,paid=0,partner=story.group){
  state(g).journal.unshift({week:g.week,group:story.group,partner,label,paid})
  log(g,'派系',label)
 }
 function bidBlock(g){
  const data=g.factions
  if(g.end||g.civil?.final)return '终局已开始'
  if(!g.lines[P.DEFENSE].lv||g.premieres?.some(t=>t.id===P.DEFENSE))return '先发布军用机器人'
  if(!tree.has(g,IDEA.PEACE)&&!tree.has(g,IDEA.NEUTRAL))return '先确定国防订单方针'
  if(data?.stories.defense?.completed)return '防务合同已履行'
  if(contract(g))return '专用算力合同还有 '+contract(g).left+' 周'
  if(['delivery','leak','tender'].includes(data?.stories.logistics?.chapter))return '等待后勤合同续约决定'
  if(g.queue.length)return '请先处理当前事件'
  return ''
 }
 function bid(g){
  if(bidBlock(g))return false
  const story=stories.find(s=>s.id==='defense')
  state(g).stories.defense={chapter:story.first,due:g.week,lots:story.lots(g)}
  g.queue.push({kind:'outreach',id:story.id,chapter:story.first})
  return true
 }
 const contractTitle=deal=>stories.find(s=>s.id===deal?.id)?.title||'国防后勤合同'
 function settle(g){
  sponsorship.settle(g)
  const deal=contract(g)
  if(!deal)return
  deal.received+=deal.pay
  if(--deal.left)return
  const story=stories.find(s=>s.id===deal.id)
  const run=g.factions.stories[deal.id]
  if(run)run.completed=deal.mode||true
  if(run&&deal.id==='defense')run.receipt={week:g.week,paid:deal.received,cards:deal.cards}
  journal(g,story,story.title+'到期，算力已归还',deal.received)
  delete g.factions.contract
 }
 function weekly(g){
  if(!visible(g)||g.end)return
  sync(g)
  const data=g.factions
  const liveWeeks=id=>g.books?.lines[productJob(id)]?.recentIncome?.length||0
  for(const story of stories){
   let run=data.stories[story.id]
   if(!run){
    if(g.civil?.final)continue
    // New invitations wait for a quiet week. Existing obligations keep their dates.
    if(g.queue.length||g.bill||g.verdict?.week===g.week-1||g.hearing?.left||g.hearing?.due>=g.week)continue
    if(g.company.tier<1&&!g.race?.[1]?.firms.includes(0))continue
    const score=id=>overview(g).find(r=>r.id===id).score
    if(!story.eligible(g,{product:P,liveWeeks,score,bidBlock}))continue
    run=data.stories[story.id]={chapter:story.first,due:g.week,lots:story.lots?.(g)||1}
   }
   if(!run.chapter||run.due>g.week||g.queue.some(q=>q.kind==='outreach'&&q.id===story.id))continue
   const chapter=story.chapters[run.chapter]
   if(chapter.minScore!=null&&overview(g).find(x=>x.id===story.group).score<chapter.minScore){
    journal(g,story,chapter.blocked)
    run.chapter=null
    continue
   }
   g.queue.push({kind:'outreach',id:story.id,chapter:run.chapter})
   break
  }
 }
 const concerned=g=>g.team.filter(k=>g.partners[k][3].some(t=>['人道主义者','AI 安全主义者'].includes(t)))
 function describe(g,q=g.queue[0]){
  const story=stories.find(s=>s.id===q?.id)
  const chapter=story?.chapters[q.chapter]
  if(!chapter)return
  const parties=overview(g),group=parties.find(p=>p.id===(chapter.group||story.group))
  const civic=parties.find(p=>p.id==='civic')
  const lots=g.factions.stories[story.id].lots
  const free=cloud.view(g).available
  const options=chapter.options.map(o=>{
   const contract=o.contract?.map((n,i)=>i===2?n:n*lots)
   const extra=contract?Math.max(0,contract[1]-(g.factions.contract?.cards||0)-allocation(g).cards):0
   // Public reaction scales with the reach of consumer advocates.
   const support=o.support?Math.round(o.support*cap(civic.weight/15,.65,1.6)):0
   const morale=o.morale&&concerned(g).length?o.morale:0
   const why=extra>free?'云端余量不足，还需腾出 '+(extra-free)+' 卡':o.mode==='patrol'&&!tree.has(g,IDEA.NEUTRAL)?'和平主义仅允许救援合同':''
   return {...o,why,...(o.cash?{cash:eventCash(g,o.cash)}:{}),contract,extra,support,morale}
  })
  return {...chapter,story,group,options,lots}
 }
 function answer(g,k){
  const q=g.queue[0]
  if(g.end||q?.kind!=='outreach'||!Number.isInteger(k))return false
  const run=g.factions?.stories[q.id]
  if(!run||run.chapter!==q.chapter||run.due>g.week)return false
  const {story,options,title,group}=describe(g,q),o=options[k]
  if(!o||o.why||o.cash<0&&g.cash<-o.cash||o.contract&&contract(g)&&contract(g).id!==story.id)return false
  if(o.extra&&!lease(g,o.extra))return false
  const paid=o.cancel?contract(g)?.received:0
  if(o.contract){
   const [pay,cards,left]=o.contract
   g.factions.contract={id:story.id,...(o.mode?{mode:o.mode}:{}),pay,cards,left,received:contract(g)?.received||0}
  }else if(o.cancel)delete g.factions.contract
  if(o.relations)g.factions.records.push({week:g.week,label:o.label,type:o.permanent?'lasting':'memory',changes:o.relations})
  if(o.cash)spend(g,-o.cash)
  if(o.support)g.support=cap(g.support+o.support)
  if(o.reg)g.reg=cap(g.reg+o.reg)
  if(o.morale)react(g,'outreach',concerned(g),o.morale,o.label)
  journal(g,story,title+' · '+o.label,paid,group.id)
  if(o.evidence)run.evidence=o.evidence
  run.chapter=o.next||null
  run.due=g.week+(o.delay||0)
  g.queue.shift()
  return true
 }
 return {bid,bidBlock,contractTitle,sponsorship,relation,record,visible,groups,overview,weekly,settle,contract,reserved,answer,describe}
}
if(typeof module!=='undefined')module.exports=SocialFactions
