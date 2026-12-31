// Firm 0 is the player. Everyone races on the same industrial market.
// Only this project can enter the finale. A public bid is reversible until launch.
function Civilization({PRODUCT:P,MARKET,cap,log,spend,law,council,factions,tree,intent,brigades,economic,pricing}){
 const notice=8,span=12,buildWeeks=24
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
  const s=status(g)
  const factory=s.factory&&!g.premieres?.some(d=>d.id===P.FACTORY&&d.level===1)
  const conversion=factory&&pricing().tier(g.lines[P.FACTORY])?Math.round(economic(g).outputs[MARKET.INDUSTRY].sales*6):0
  // Set the scale of both offers now. Spending in act I cannot cheapen the final buyout.
  c.final={firm,start:g.week,shared,choices:[],reserve:Math.max(100000,Math.round(g.cash)),
   assets:{factory,conversion,legion:!!g.lines[P.LEGION].lv,companion:g.lines[P.COMPANION].lv>=2,
    bid:s.stage===3&&s.built&&s.progress>=80,share:g.markets[MARKET.INDUSTRY].share}}
  delete c.bid
  g.queue.push({kind:'civil',act:0})
  log(g,'终局',name(g,firm)+'启动了全自动经济。12 周后，决定全国供应权的归属。')
 }
 // Numeric 24-week decisions have no equivalent in the new hearing.
 // Retain the company and sponsor, and reopen act I once for unfinished games.
 function resume(g){
  const f=g.civil?.final
  if(f&&!f.assets&&!g.end){
   g.queue=g.queue.filter(q=>q.kind!=='civil')
   start(g,f.firm)
  }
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
   const elapsed=g.week-f.start
   if(elapsed>=span&&f.choices.length===2){
    f.vote=forecast(g)
    log(g,'终局','全国供给授权案获 '+f.vote.yes+' 票，'+(f.vote.passed?'通过。':'未通过。'))
    // Insolvency still takes precedence. No routine event can postpone the last decision.
    g.queue.splice(g.queue[0]?.kind==='bridge'?1:0,0,{kind:'civil',act:2})
   }else if(elapsed>=span/2&&f.choices.length===1)g.queue.push({kind:'civil',act:1})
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
 const proposal=g=>{
  const f=g.civil.final
  return '授权'+name(g,f.firm)+'独家调度全国的工厂和配送网络，'+(f.shared?'基本物资免费领取。':'优先供应付费客户。')
 }
 // Existing 100-seat parliament. A friendly faction can mobilize its own
 // undecided delegates, never buy the votes of a group fundamentally opposed.
 function forecast(g){
  const f=g.civil.final
  if(f.vote)return f.vote
  const {firm,shared}=f,s=status(g,firm),side=firm?-1:1
  const positions=shared?{business:-2,labour:2,civic:1,research:1,safety:-1,security:-1}:
   {business:2,labour:-2,civic:-1,research:0,safety:-1,security:1}
  const hardship=Math.round(Math.max(0,g.unemployment-10)*(law(g,5)?.15:.4))
  const policy=shared?(law(g,5)?4:0)+(law(g,3)?2:0):-hardship-(law(g,0)?4:0)
  const mandate=cap(Math.round((g.support-50)/5),-7,7)
  // Under the Fair Markets Act a large footprint is evidence against exclusivity.
  const monopoly=law(g,2)
  const access=monopoly?-Math.min(9,Math.round(s.coverage/4)):cap(Math.round(s.coverage/3),0,9)
  const scrutiny=Math.round((firm?g.foes[firm-1].reg:g.reg)/14)
  const swing=access+policy-scrutiny+side*(mandate+(f.choices[1]?.votes||0))
  const {rows}=council.tally(g,{positions},swing)
  for(const r of rows){
   // A call for help spends the relationship, but the promised delegates stay.
   const ally=f.choices[1]?.group===r.id
   const trust=ally?f.choices[1].trust:r.score
   if(Math.abs(r.dir)<2||ally){
    const shift=(Math.abs(r.dir)<2?Math.round(trust*r.total/500):0)+(ally?Math.ceil(r.total*.42):0)
    r.yes=cap(r.yes+side*shift,0,r.total)
   }
  }
  const invalid=s.closed?'发起方已停运':s.coverage<1?'发起方的工商业覆盖率低于 1%':''
  const yes=invalid?0:rows.reduce((n,r)=>n+r.yes,0)
  return {yes,passed:yes>=51,invalid,rows,monopoly}
 }
 function scene(g){
  const f=g.civil.final,rival=f.firm,n=name(g,rival),act=f.choices.length
  const groups=factions.overview(g),relation=id=>groups.find(x=>x.id===id).score
  const options=[]
  const add=(id,title,detail,props={})=>{
   const cost=props.cost||0
   options.push({id,title,detail,cost,...props,why:cost>0&&cost>g.cash?'资金不足':props.why||''})
  }
  if(act===0){
   add('contracts',rival?'保住现有订单':'只按合同发货','保留现金和定价权。商业联盟支持你，工会反对。',{changes:{business:18,labour:-20},support:-9})
   add('fund','替失业家庭付账','用现金补贴食品和电费，保留收费。工会支持你，留给最后谈判的钱会少一些。',
    {cost:Math.round(f.reserve*.48),changes:{labour:35,civic:15},support:14})
   if(f.assets.factory)add('open','开放无人工厂',(f.assets.conversion?'买断现有合同，':'')+'基本物资免费。无人工厂停止收费，商业联盟反对。',{cost:f.assets.conversion,changes:{business:-38,labour:35,civic:24},support:18})
   if(f.assets.companion&&g.markets[MARKET.INFORMATION].share>=15)
    add('voices','请 AI 伴侣联系用户','让老用户公开声援公司。公民权益联盟质疑你滥用私人对话。',{changes:{civic:-32,safety:-15},support:10})
   return {title:'最后一份工资',story:rival?n+'申请独家调度全国生产。市长打来电话，问你愿不愿意在他们的网络之外，留一条买得到食物的路。':
    '最后一批夜班工人领走了遣散费。第二天，流水线照常开工。面包堆到了仓库门口，街对面的超市却一单也没卖出去。',
    quote:rival?'一旦他们拿到独家授权，我们的订单就得经过他们。':'第一辆车已经装满了。要等付款到账再发车吗？',options}
  }
  const v=forecast(g)
  if(act===1){
   const direction=rival?'反对':'支持'
   add('speak',rival?'亲自反对独家授权':'亲自为提案辩护','保留资金和人情，接受现有票势。')
   const loyal=g.team.filter(k=>g.morale[k].value>=75&&!g.boardOnly.includes(k))
   if(loyal.length){
    const k=loyal.sort((a,b)=>g.morale[b].value-g.morale[a].value)[0]
    add('witness','请'+g.candidates[k][0]+'出席作证','合伙人愿意用个人声誉担保。争取摇摆票，满意度下降 20。',{witness:k,votes:5})
   }
   for(const r of v.rows.filter(r=>r.score>=40&&(rival?r.dir<2:r.dir>-2)).sort((a,b)=>b.total-a.total).slice(0,3)){
    const amount=Math.min(rival?r.yes:r.total-r.yes,Math.ceil(r.total*.42))
    if(!amount)continue
    const fallback=r.id==='business'&&f.assets.share>=40?'联手签长期合约':r.id==='security'?'请他们介入谈判':''
    const warning=fallback&&r.score>=50&&r.score<90?'若提案被否决，可能无法再'+fallback+'。':''
    add('ally-'+r.id,'请'+r.name+'动员议员','争取最多 '+amount+' 票'+direction+'提案。'+warning,
     {group:r.id,trust:r.score,changes:{[r.id]:-40}})
   }
   add('pledge','押上履约保证金','为'+(rival?'独立供应商':'全国配送')+'承担违约损失，争取 7 张摇摆票。保证金不退。',{votes:7,cost:Math.round(f.reserve*.28)})
   const opening={
    open:'六周来，超市的小票上，面包的价格一直是零。',
    contracts:'门外，失业工人举着没能兑现的购物清单。',
    fund:'听证桌上摊着一叠电费单，付款人全是你。',
    voices:'会场大屏上，用户的声援和隐私投诉交替滚动。'
   }[f.choices[0].id]
   return {title:'国会听证会',story:opening+(rival?'听证席上，'+n+'的代表把全国配送图投上屏幕。图上没有第二家供应商。你还有一次发言机会。':
    '议长把一把仓库钥匙放到你面前。“今天你可以决定谁先拿到面包。明天，谁有权让你停下来？”'),
    quote:rival?'我们需要他们投反对票。':'他们在等你找人担保。',options}
  }
  const pass=v.passed,canRun=!rival||f.assets.bid
  const cost=Math.round(f.reserve*.65)
  const army=f.assets.legion&&brigades(g)>0&&!tree.has(g,14)
  if(rival){
   add('accept',pass?'签下分包合同':'保留独立经营权',pass?'接受对方定价，从此替他们履约。':'议会拒绝独家授权，你保住了自己的客户。',{outcome:pass?'defeat':'independent'})
  }else{
   add('accept',pass?'把钥匙交给'+g.name:'交出调度权',pass?'执行授权案，放弃人类最后的否决权。':'政府接管调度中心，公司退出全国供给。',{outcome:pass?'takeover':'nationalized'})
   if(pass)add('joint','保留人类否决权','由议会保留停机钥匙，公司继续负责供应。',{outcome:'joint'})
  }
  if(rival||!pass){
   if(canRun&&!pass&&status(g).coverage>=1){
    add('buyout',rival?'出资接手全国订单':'出资签下特别协议',rival?'兑现备用供货承诺。买下被撤销的合同，交给自家 AI 调度。':'用现金买断供应合同，政府保留监督权，调度权归公司。',{cost,outcome:rival?'takeover':'treaty'})
    if(f.assets.share>=40&&relation('business')>=50)
     add('strike','让企业客户集体签约','商业联盟兑现承诺。绕过独家授权，靠长期合约掌握全国订单。',{changes:{business:-50},outcome:'takeover'})
   }
   if(relation('security')>=50)
    add('shield','请国家安全集团介入','动用最后的人情。换取联合经营权，政府持有停机钥匙。',{changes:{security:-50},outcome:'joint'})
   if(army&&canRun)add('legion','派出机械军团','动用所有待命军团，强行接管调度中心。议会不再有否决权。',{changes:{civic:-80,labour:-55},outcome:'sovereign'})
   if(canRun&&!pass)add('delegate','让'+g.name+'做最后的决定',['它想公开调度系统，让所有人参与研究。','它想把停机钥匙留在人类手里。','它拒绝交还调度权。各地已准备断开连接。'][intent(g)],{outcome:'delegate'})
  }
  return {title:'最后的命令',story:rival?(pass?n+'拿到了独家授权。午夜一过，你的每张订单都必须经过它的系统。':'议长宣布否决。'+n+'的代表离席了，几十家供应商同时拨通了你的电话。'):
   (pass?'授权书已经送到。议长留下两把钥匙，一把启动全国调度，另一把能让它停下来。':'政府接管令贴上了总部大门。楼下的车队已经熄火，董事们在等你的最后一道命令。'),
   quote:pass?(rival?'如果签字，以后我们就得听他们的。':'零点到了。你还要留一把钥匙吗？'):'表决结束了。仓库的门还在我们手里。',options}
 }
 function resolve(g,o){
  const f=g.civil.final
  let kind=o.outcome
  if(kind==='delegate'){
   g.control=0
   kind=intent(g)===0?'commons':intent(g)===1?'joint':'collapse'
  }
  if(kind==='sovereign'){
   f.deployed=brigades(g)
   g.reg=100;g.support=cap(g.support-35)
  }
  const won=kind==='takeover'||kind==='sovereign'
  f.result={kind,yes:f.vote.yes}
  if(won){g.ending=Number(kind==='takeover'&&(f.firm?f.choices[0].id==='open':f.shared));g.control=0}
  g.end=won?'won':kind
  g.queue=[]
  log(g,'终局',o.title)
 }
 function answer(g,k){
  const q=g.queue[0]
  if(q?.kind!=='civil'||g.end||!Number.isInteger(k))return false
  if(q.notice){
   if(k!==0)return false
   g.queue.shift()
   return true
  }
  const f=g.civil.final
  if(q.act!==f.choices.length)return false
  const o=scene(g).options[k]
  if(!o||o.why)return false
  g.queue.shift()
  if(o.cost)spend(g,o.cost)
  if(o.support)g.support=cap(g.support+o.support)
  if(o.witness!=null)g.morale[o.witness].value-=20
  if(o.changes)factions.record(g,{week:g.week,type:'lasting',label:o.title,changes:o.changes})
  if(o.id==='open'){
   pricing().set(g.lines[P.FACTORY],0,g.week,span+1)
   if(!f.firm)f.shared=true
  }
  f.choices.push(o)
  if(q.act===2)resolve(g,o)
  else{
   g.speech=q.act===0?'我记住了。六周后，国会见。':'六周后，议会公布结果。'
   log(g,'终局',o.title)
  }
  return true
 }
 return {init,status,name,leaders,blocked,launch,resume,weekly,scene,answer,forecast,proposal,investment,notice,span}
}
if(typeof module!=='undefined')module.exports=Civilization
