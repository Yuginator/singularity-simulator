// Firm 0 is the player. Everyone races on the same industrial market.
// Only this project can enter the finale. A public bid is reversible until launch.
function Civilization({PRODUCT:P,MARKET,cap,log,spend,law,council,factions,endings}){
 const notice=8,span=24,buildWeeks=24
 const init=g=>g.civil??={progress:[0,...g.foes.map(()=>0)]}
 const name=(g,i)=>i?g.foes[i-1].profile.brand[0]:g.company.name
 function status(g,i=0){
  const r=g.foes[i-1],m=g.markets[MARKET.INDUSTRY]
  const level=id=>r?r.portfolio.find(t=>t.id===id)?.lv||0:g.lines[id].lv
  const closed=!!r?.business.closed,stage=r?r.stage:g.stage
  const built=r?r.integration>=buildWeeks:!!level(P.ECONOMY)
  const factory=level(P.FACTORY)>0,enterprise=level(P.GOVERNMENT)>=2
  // The race panel reads the same gates and weekly modifiers as settlement.
  const [limit,need,nextLimit]=level(P.CODE)<3?[0,'推出 AI 员工',20]:
   !factory&&!enterprise?[20,'建成无人工厂或推出 AI 自主经营企业',40]:
   !factory||!enterprise?[40,factory?'推出 AI 自主经营企业':'建成无人工厂',65]:
   !built?[65,'完成「全自动经济」',stage<3?85:100]:stage<3?[85,'模型达到奇点',100]:[100,'',100]
  const share=r?m.others[i-1]:m.share,coverage=share*m.use/100
  const progress=g.civil?.progress[i]||0
  const pressure=(r?r.reg:g.reg)>=70
  const limited=law(g,0),reach=coverage<1?-1:1+Number(coverage>=6)+Number(coverage>=15)
  const rate=closed||!limit?-4:reach<0?reach:reach-Number(pressure)-Number(limited)
  const delta=cap(progress+rate,0,limit)-progress
  const reason=closed?'已停运':coverage<1?'工商业覆盖率不足 1%':progress>=limit&&need?need:
   pressure||law(g,0)?[pressure?'监管压力高':'',law(g,0)?'自动化受限':''].filter(Boolean).join('、'):'工商业覆盖越广，推广越快'
  return {i,limit,need,nextLimit,factory,enterprise,share,use:m.use,coverage,pressure,limited,reach,progress,delta,reason,closed,stage,built,ready:!closed&&progress===100&&limit===100&&coverage>=1}
 }
 // Macro firms pay the integration team through their regular research ledger.
 function investment(g,r,sales){
  if(g.civil?.final||r.integration>=buildWeeks||r.stage<2||r.skills[3]<82||!r.business.pace)return 0
  const has=(id,n)=>r.portfolio.some(t=>t.id===id&&t.lv>=n)
  if(!has(P.FACTORY,1)||!has(P.GOVERNMENT,2))return 0
  const cost=Math.max(100,Math.round(sales*.12))
  return r.business.cash>=cost*4?cost:0
 }
 const leaders=g=>g.foes.map((_,i)=>status(g,i+1)).filter(r=>!r.closed&&r.progress)
  .sort((a,b)=>b.progress-a.progress||b.coverage-a.coverage)
 function blocked(g){
  const s=status(g)
  return g.end?'本局已结束':g.civil?.final?'终局已开始':g.queue.length?'请先处理当前事件':
   g.cash<0?'资金不足':g.control<=0?'已失去控制权':s.need||(s.ready?'':s.progress<100?'文明进度未满 100%':s.reason)
 }
 function start(g,firm){
  const c=init(g)
  const shared=!!firm&&(g.foes[firm-1].ethos.active.includes(2)||law(g,5))
  c.final={firm,start:g.week,shared,choices:[]}
  delete c.bid
  g.queue.push({kind:'civil',act:0})
  log(g,'终局',name(g,firm)+'启动了全自动经济。24 周后，议会决定谁能接管供应。')
 }
 function launch(g){
  if(blocked(g))return false
  start(g,0)
  return true
 }
 function weekly(g){
  if(g.end||g.civil?.last===g.week)return
  const f=g.civil?.final
  if(f){
   g.civil.last=g.week
   if(f.firm)g.civil.progress[0]+=status(g).delta
   const elapsed=g.week-f.start
   if(elapsed>=span)return finish(g)
   if(elapsed===8||elapsed===16)g.queue.push({kind:'civil',act:elapsed/8})
   return
  }
  if(!g.civil&&g.lines[P.CODE].lv<3&&!g.foes.some(r=>r.portfolio.some(t=>t.id===P.CODE&&t.lv>=3)))return
  const c=init(g)
  c.last=g.week
  for(const r of g.foes)if(!r.business.closed&&r.business.last?.integration)r.integration=(r.integration||0)+1
  c.progress=c.progress.map((p,i)=>p+status(g,i).delta)
  const ready=s=>s.ready&&g.foes[s.i-1].business.cash>0&&g.week>=(g.foes[s.i-1].rebid||0)
  if(c.bid&&!ready(status(g,c.bid.i))){
   log(g,'终局',name(g,c.bid.i)+'撤回接管申请。')
   g.foes[c.bid.i-1].rebid=g.week+notice
   delete c.bid
  }
  if(c.bid&&g.week>=c.bid.due)return start(g,c.bid.i)
  const first=!c.bid&&leaders(g).find(ready)
  if(first){
   c.bid={i:first.i,due:g.week+notice}
   log(g,'终局',name(g,first.i)+'将在 8 周后启动全自动经济。')
   g.queue.push({kind:'civil',notice:'bid'})
  }
  const threshold=c.progress[0]>=100?100:c.progress[0]>=80?80:0
  if(threshold>(c.seen||0)){
   c.seen=threshold
   if(!first)g.queue.push({kind:'civil',notice:threshold})
  }
 }
 // All three acts use the same queue as hearings. Option zero is always affordable.
 function scene(g){
  const f=g.civil.final,rival=f.firm,n=name(g,rival),act=f.choices.length
  const option=(title,detail,changes={},cost=0,why='')=>({title,detail,changes,cost,why:why||(cost>g.cash?'资金不足':'')})
  const fund=Math.max(500,Math.round(g.cash*.08))
  if(!act)return rival?{
   title:'最后一张采购单',story:n+'要把全国的采购单交给自家模型。老客户打来电话，问你能不能保住第二条供货渠道。',
   options:[option('要求公开采购记录','争取公民和安全派支持，阻止独家接管。',{civic:20,safety:14,business:-10}),
    option('接下备用订单','为独立供货做准备。最终竞标仍需奇点和全自动经济。',{business:18,security:14},fund),
    option('接入对方的供应网','替对方承接订单，争取共同经营。',{business:12,labour:-8})]
  }:{
   title:'最后一张采购单',story:'第一批商店交出了采购权。仓库能在一夜之间换成无人值守，工会要求你给夜班工人留条退路。',
   options:[option('一夜换班','加快接管，失业率上升，工会将反对。',{business:22,labour:-28,civic:-10}),
    option('出资安置工人','保留人工交接，缓解失业，争取工会支持。',{labour:24,civic:12,business:-10},fund)]
  }
  if(act===1)return rival?{
   title:'谁来签收',story:n+(f.shared?'答应免费供应基本物资。':'打算把食品和用电绑进同一份付费合约。')+'议会要求你提交证词。',
   options:[option('公布断供风险','要求保留独立供应商，削弱对手的提案。',{safety:18,civic:14,business:-10}),
    option('为对手担保','共同承担保供责任，提高对方的通过率。',{business:18,security:12,labour:-10}),
    option('开放自家调度系统','争取独立竞标的支持，分流对手订单。',{research:24,civic:15},fund)]
  }:{
   title:'第一张零元账单',story:'一座城的仓库已经装满，失去工资的人却买不起晚饭。今晚的配送车该开去哪儿？',
   options:[option('按合同配送','优先付费客户，争取商业联盟支持。失业越高，反对越强。',{business:22,security:10,labour:-16}),
    option('免费供应基本物资','公司承担配送费。工会支持普惠供应，商业联盟反对。',{labour:24,civic:20,business:-20},fund)]
  }
  const why=blockedBid(g)
  return rival?{
   title:'最后的经营权',story:'议会只会批准一份方案。你可以继续阻止对手，也可以拿出自己的供应方案。',
   options:[option('要求否决','若对手未获 51 席，保住独立经营权。',{safety:12,civic:10}),
    option('签署共同经营协议','转而支持对手。通过后保留席位，交出定价权。',{business:12}),
    option('提交替代方案','沿用对方的分配方式，改用自家模型。票数须过半且领先。',{research:10},0,why)]
  }:{
   title:'谁能按下暂停键',story:'最后一座人工调度中心即将关闭。议会要求在合同里写清，一旦系统出错，谁能让它停下来？',
   options:[option('只交给星核','争取独立接管。未拿到 51 席，接管就会失败。',{business:10,safety:-18}),
    option('保留公共否决权','更容易通过。即使成功，也须与议会共同治理。',{safety:22,civic:18})]
  }
 }
 function blockedBid(g){
  const s=status(g)
  return s.need|| (s.progress<80?'文明进度需达到 80%':s.coverage<1?'工商业覆盖率需达到 1%':'')
 }
 function answer(g,k){
  const q=g.queue[0]
  if(q?.kind!=='civil'||g.end)return false
  if(q.notice){
   if(k!==0)return false
   g.queue.shift()
   return true
  }
  const f=g.civil.final
  if(q.act!==f.choices.length)return false
  if(!Number.isInteger(k))return false
  const o=scene(g).options[k]
  if(!o||o.why)return false
  g.queue.shift()
  if(o.cost)spend(g,o.cost)
  f.choices.push(k)
  if(!f.firm&&q.act===1)f.shared=k===1
  if(!q.act&&!f.firm)g.unemployment=cap(g.unemployment+(k===0?4:-2),2,85)
  if(q.act===1&&!f.firm)g.support=cap(g.support+(k===1?8:-5))
  factions.record(g,{week:g.week,type:'memory',label:o.title,changes:o.changes})
  log(g,'终局',o.title)
  return true
 }
 // Project the same 100 seats for each side of the proposed transfer.
 function forecast(g){
  const f=g.civil.final,[first,second,last]=f.choices
  const rival=f.firm,shared=f.shared
  const positions=shared?{business:-2,labour:2,civic:1,research:1,safety:0,security:-1}:
   {business:2,labour:-2,civic:-1,research:0,safety:-1,security:1}
  const seats=factions.overview(g)
  const trust=groups=>Math.round(seats.reduce((v,r)=>v+(groups.includes(r.id)?r.score*r.weight/200:0),0))
  const ally=trust(shared?['labour','civic','research']:['business','security','research'])
  const opposition=trust(['safety','civic','labour'])
  const s=status(g,rival)
  const access=cap(Math.round(s.coverage/3),0,8)-3
  const hardship=Math.round(Math.max(0,g.unemployment-10)*(law(g,5)?.15:.4))
  const policy=shared?(law(g,5)?4:0)+(law(g,3)?2:0):-hardship-(law(g,0)?4:0)
  const mandate=cap(Math.round((g.support-50)/6),-7,7)
  const influence=rival?(first===0?-4:first===2?4:0)+(second===1?6:second===0?-5:second===2?-3:0)+
   (last===1?7:last===0?-4:0)-opposition-Math.round(g.foes[rival-1].reg/15):
   ally+mandate+(first===0?3:0)+(last===1?2:-7)-Math.round(g.reg/15)
  const ballot=council.tally(g,{positions},access+policy+influence)
  const yes=s.closed||s.coverage<1?0:ballot.yes
  // A counterbid first has to displace the incumbent, then win ratification.
  const counter=rival&&!blockedBid(g)?council.tally(g,{positions},
   mandate+ally+cap(Math.round(status(g).coverage/3),0,8)-14+policy+(first===1?7:0)+(second===2?6:0)).yes:0
  return {yes,counter,shared,access,policy,influence,coverage:s.coverage,closed:s.closed}
 }
 // A last-week bridge round has priority over ratification.
 function finish(g){
  if(g.end||g.cash<0||!g.civil?.final||g.week-g.civil.final.start<span)return

  const f=g.civil.final,[,,last]=f.choices,{yes,counter,shared}=forecast(g)
  let kind
  if(f.firm&&last===2&&counter>=51&&counter>yes)kind='takeover'
  else if(yes>=51)kind=last===1?'joint':f.firm?'defeat':'takeover'
  else if(f.firm&&last===0)kind='independent'
  else kind=yes<40?'collapse':'deadlock'
  f.result={kind,yes,counter}
  if(kind==='takeover'){
   g.ending=Number(shared)
   g.control=0
   g.end='won'
  }else g.end=kind
  g.queue=[]
  log(g,'终局',kind==='takeover'?endings[g.ending][0]:'接管提案获 '+yes+' 席。')
 }
 return {init,status,name,leaders,blocked,launch,finish,weekly,scene,answer,forecast,investment,notice,span}
}
if(typeof module!=='undefined')module.exports=Civilization
