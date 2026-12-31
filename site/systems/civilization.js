// Firm 0 is the player. Everyone races on the same industrial market.
// Defense shares the irreversible final slot. A public bid is reversible until launch.
// Race and vote live here. economy-acts.js builds the available choices without
// mutation. Store IDs, never translated titles or button indexes, for branching.
// resolve() freezes the result consumed by content/epilogues.js. To verify all
// playable paths run node tests/civilization.cjs from the repo root.
function Civilization({PRODUCT:P,MARKET,cap,log,spend,law,council,factions,tree,intent,economic,pricing}){
 const {LAW,IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const notice=8,span=12,buildWeeks=24
 const timeline=[0,span/2,span]
 const mobilize=seats=>Math.ceil(seats*.42)
 // Order follows the three AI motives. Preview and resolution use the same entry.
 const plans=[
  {kind:'commons',detail:'它想公开调度系统，让所有人参与研究。'},
  {kind:'joint',detail:'它想把停机钥匙留在人类手里。'},
  {kind:'collapse',detail:'它拒绝交还调度权。各地已准备断开连接。'}
 ]
 const delegatePlan=g=>plans[intent(g)]
 const init=g=>g.civil??={progress:[0,...g.foes.map(()=>0)]}
 const name=(g,i)=>i?g.foes[i-1].profile.brand[0]:g.company.name
 const defense=(typeof module!=='undefined'?require('./defense.js'):Defense)({PRODUCT:P,tree,factions,economic,intent,log,init,spend,cap})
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
  const limited=law(g,LAW.AUTOMATION),reach=coverage<1?-1:1+Number(coverage>=6)+Number(coverage>=15)
  const rate=closed||!limit?-4:reach<0?reach:reach-Number(pressure)-Number(limited)
  const delta=cap(progress+rate,0,limit)-progress
  const reason=closed?'已停运':coverage<1?'工商业覆盖率不足 1%':progress>=limit&&need?need:
   pressure||law(g,LAW.AUTOMATION)?[pressure?'监管压力高':'',law(g,LAW.AUTOMATION)?'自动化受限':''].filter(Boolean).join('、'):'工商业覆盖越广，推广越快'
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
  const shared=!!firm&&(g.foes[firm-1].ethos.active.includes(IDEA.OPEN)||law(g,LAW.INCOME))
  const s=status(g)
  const factory=s.factory&&!g.premieres?.some(d=>d.id===P.FACTORY&&d.level===1)
  const conversion=factory&&pricing().tier(g.lines[P.FACTORY])?Math.round(economic(g).outputs[MARKET.INDUSTRY].sales*6):0
  // Set the scale of both offers now. Spending in act I cannot cheapen the final buyout.
  c.final={firm,start:g.week,shared,choices:[],reserve:Math.max(100000,Math.round(g.cash)),
   assets:{factory,conversion,legion:!!g.lines[P.LEGION].lv,companion:g.lines[P.COMPANION].lv>=2,
    bid:s.stage===3&&s.built&&s.progress>=80,share:g.markets[MARKET.INDUSTRY].share}}
  delete c.bid
  g.queue.push({kind:'civil',act:0})
  log(g,'终局',name(g,firm)+'启动了全自动经济。'+span+' 周后，决定全国供应权的归属。')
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
  if(!f)defense.weekly(g)
  if(f){
   g.civil.last=g.week
   if(defense.active(g))return defense.weekly(g)
   const elapsed=g.week-f.start
   if(elapsed>=span&&f.choices.length===2){
    f.vote=forecast(g)
    log(g,'终局','全国供给授权案获 '+f.vote.yes+' 票，'+(f.vote.passed?'通过。':'未通过。'))
    // Insolvency still takes precedence. No routine event can postpone the last decision.
    g.queue.splice(g.queue[0]?.kind==='bridge'?1:0,0,{kind:'civil',act:2})
   }else if(elapsed>=timeline[1]&&f.choices.length===1)g.queue.push({kind:'civil',act:1})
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
  const hardship=Math.round(Math.max(0,g.unemployment-10)*(law(g,LAW.INCOME)?.15:.4))
  const policy=shared?(law(g,LAW.INCOME)?4:0)+(law(g,LAW.RETRAINING)?2:0):-hardship-(law(g,LAW.AUTOMATION)?4:0)
  const mandate=cap(Math.round((g.support-50)/5),-7,7)
  // Under the Fair Markets Act a large footprint is evidence against exclusivity.
  const monopoly=law(g,LAW.FAIRNESS)
  const access=monopoly?-Math.min(9,Math.round(s.coverage/4)):cap(Math.round(s.coverage/3),0,9)
  const scrutiny=Math.round((firm?g.foes[firm-1].reg:g.reg)/14)
  const swing=access+policy-scrutiny+side*(mandate+(f.choices[1]?.votes||0))
  const {rows}=council.tally(g,{positions},swing)
  for(const r of rows){
   // A call for help spends the relationship, but the promised delegates stay.
   const ally=f.choices[1]?.group===r.id
   const trust=ally?f.choices[1].trust:r.score
   if(Math.abs(r.dir)<2||ally){
    const shift=(Math.abs(r.dir)<2?Math.round(trust*r.total/500):0)+(ally?mobilize(r.total):0)
    r.yes=cap(r.yes+side*shift,0,r.total)
   }
  }
  const invalid=s.closed?'发起方已停运':s.coverage<1?'发起方的工商业覆盖率低于 1%':''
  const yes=invalid?0:rows.reduce((n,r)=>n+r.yes,0)
  return {yes,passed:yes>=51,invalid,rows,monopoly}
 }
 const economyScene=(typeof module!=='undefined'?require('./economy-acts.js'):EconomyActs)({
  name,status,forecast,MARKET,factions,armed:defense.armed,delegatePlan,mobilize
 })
 const scene=g=>defense.active(g)?defense.scene(g):economyScene(g)
 function resolve(g,o){
  const f=g.civil.final
  let kind=o.outcome
  if(kind==='delegate'){
   g.control=0
   kind=delegatePlan(g).kind
  }
  if(kind==='sovereign'){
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
  if(defense.active(g))return defense.answer(g,k)
  if(q.act!==f.choices.length)return false
  const o=scene(g).options[k]
  if(!o||o.why)return false
  g.queue.shift()
  if(o.cost)spend(g,o.cost)
  if(o.support)g.support=cap(g.support+o.support)
  if(o.witness!=null)g.morale[o.witness].value-=o.moraleCost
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
 return {defense,init,status,name,leaders,blocked,launch,resume,weekly,scene,answer,forecast,proposal,investment,notice,span,timeline}
}
if(typeof module!=='undefined')module.exports=Civilization
