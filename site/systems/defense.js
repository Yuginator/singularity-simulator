// One shared finale slot and decision queue. Procurement lives in factions,
// operation costs in the usual ledger. Only this module writes defense progress.
function Defense({PRODUCT:P,tree,factions,economic,intent,log,init,spend,cap}){
 const {IDEA:A}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const tiers=[[.5,2],[5,4]]
 const timeline=[0,4,8],span=12
 const active=g=>g.civil?.final?.route==='defense'
 const pairs=[[A.PEACE,A.NEUTRAL],[A.HUMAN_COMMAND,A.AUTO_DEFENSE],[A.STATE,A.AUTONOMOUS]]
 const record=g=>g.factions?.stories?.defense
 const armed=g=>record(g)?.completed==='patrol'&&[A.NEUTRAL,A.AUTO_DEFENSE,A.AUTONOMOUS].every(id=>tree.has(g,id))
 function status(g){
  const run=record(g),built=!!g.lines[P.LEGION].lv
  const ideas=pairs.map(pair=>pair.find(i=>tree.has(g,i)))
  const coverage=g.lines[P.DEFENSE].lv?100*economic(g).social.coverage[P.DEFENSE]:0
  const progress=g.civil?.defense||0
  const delivering=g.factions?.contract?.id==='defense'
  const [limit,need]=!g.lines[P.DEFENSE].lv?[0,'发布军用机器人']:
   !run?.completed?[60,delivering?'完成正在履行的合同':'签署并履行联邦防务合同']:
   !built?[75,'完成机械军团']:ideas.includes(undefined)?[85,'确定三项防务方针']:
   g.stage<3?[95,'模型达到奇点']:[100,'']
  // A contract supplies a floor for actual use, not permanent national reach.
  const reach=tiers.findLast(([min])=>coverage>=min)?.[1]??-1
  const contractRate=delivering?4:0,rate=contractRate+reach
  const delta=cap(progress+rate,0,limit)-progress
  const reason=need||(coverage<.5?'军用机器人覆盖率需 ≥0.5%':progress<100?'继续运营军用机器人':'')
  return {progress,limit,need,reason,coverage,tiers,reach,rate,contractRate,delta,ideas,delivering,mode:run?.completed,ready:!reason}
 }
 function blocked(g){
  return g.end?'本局已结束':g.civil?.final?'已有终局进行中':g.queue.length?'请先处理当前事件':
   g.cash<0?'资金不足':g.control<=0?'人类已失去控制权':status(g).reason
 }
 function supply(g){
  const load=economic(g).load
  return {fab:!!g.lines[P.FAB].lv&&!g.fabPaused,self:Math.max(0,load.owned-load.held),demand:Math.ceil(load.staff+load.users)}
 }
 function launch(g){
  if(blocked(g))return false
  const c=init(g),logistics=g.factions.stories.logistics
  // Freeze prerequisites before act I. Delivery during the crisis cannot unlock a new offer.
  const assets={armed:armed(g),company:tree.has(g,A.AUTONOMOUS),human:tree.has(g,A.HUMAN_COMMAND),
   mode:record(g).completed,evidence:logistics?.evidence,delivered:!!logistics?.completed,
   ...supply(g),trust:g.skills[4],aim:intent(g)}
  c.final={route:'defense',start:g.week,assets,choices:[],reserve:Math.round(g.cash)}
  delete c.bid
  delete g.unreadQuarter
  g.queue.push({kind:'civil',act:0})
  log(g,'终局','全国自主防御计划启动。12 周后，旧指挥密钥失效。')
  return true
 }
 const proposals={
  observatory:['批准改建天文台','拆除武装，交由科研机构使用。','lab'],
  relief:['批准跨境救援计划','取消军事巡防，允许军团跨境疏散平民。','refuge'],
  disarm:['授权永久解除人类指挥权','所有军队都将失去开战权。你也无法撤销这道命令。','pax']
 }
 const acts=['谁在指挥军队？','总统的电话','最后一道命令']
 function scene(g){
  const f=g.civil.final,a=f.assets,act=f.choices.length,first=f.choices[0]?.id,ally=f.choices[1]?.id
  const said=id=>f.testimony?.rounds.some(r=>r.flag===id)
  const options=[],groups=factions.overview(g)
  const score=id=>groups.find(x=>x.id===id).score
  function add(id,title,detail,extra={}){
   const o={id,title,detail,...extra}
   if(!o.why&&o.cost>g.cash)o.why='现金不足'
   options.push(o)
  }
  const title=acts[act],ai=g.name
  if(act===0){
   add('submit','接受国家监督','交出最高密钥，保留维护合同。此后不能单方面指挥。',{changes:{security:12,safety:10}})
   add('joint','提出双重授权','要求政府和公司同时签字。下一幕需要找到担保人。',{changes:{safety:8,business:-8}})
   add('refuse','拒绝移交','即日起政府市场收入减半，直到终局结束。仍需承担全部服务成本。',{changes:{security:-12,business:12},support:-8})
   return {title,options,story:'国会听证厅。参议员把两张指令放在桌上。“总统要求停机，贵公司却要求继续值班。昨晚那台机器人听了谁的？”',
    quote:a.human?'它在等第二个人签字。到现在还在等。':'根据服务协议第 17.3 条，它听我的。需要我念出这一条吗？'}
  }
  if(act===1){
   const military=a.mode==='patrol'&&a.evidence!=='public'
   const threshold=(a.delivered?40:50)+(said('autonomy')?5:0)
   if(first!=='submit')add('security','请国家安全集团出面','军方保证服务不中断，换取永久优先调用权。'+(a.delivered?'后勤履约记录降低了门槛。':''),{
    group:'security',changes:{security:-40,civic:-20},why:!military?a.evidence==='public'?'你曾公开采购处的违规记录':'需要巡防履约记录':score('security')<threshold?'国家安全集团关系需 ≥'+threshold:''})
   if(first!=='submit')add('business','联合商业联盟提起诉讼','支付诉讼费，用非独家授权换取保留企业经营权。',{
    group:'business',changes:{business:-35},cost:Math.round(f.reserve*.18),why:score('business')<35?'商业联盟关系需 ≥35':''})
   if(a.evidence)add('evidence',a.evidence==='public'?'传唤当年的举报人':'交出封存的工单原件',
    '独立调查取代行政接管，交换条件是放弃独家指挥权。',{group:'civic',changes:{civic:35,security:-75},support:a.evidence==='public'?10:-8})
   if(first==='refuse')add('isolate','启动独立运行协议','买断供应合同。自有晶圆厂和机房将维持防务服务。',{
    cost:Math.round(f.reserve*.36),why:!a.company?'需要企业自治方针':!a.fab?'发起前需投产自动化晶圆厂':a.self<a.demand?'自有可用算力 '+a.self+' / '+a.demand+' 卡':''})
   if(said('audit'))add('inspect','邀请科研共同体核查','公开历次出动记录，换取双钥协议的独立见证。',{changes:{research:12,security:-15}})
   if(said('sanctuary'))add('civilian','请公民代表监督交接','签署禁止清场条款，交出最高密钥，保留人类否决权。',{changes:{civic:15,security:-12}})
   if(!said('cordon')&&(first!=='refuse'||a.mode==='rescue'||said('review')||said('veto')))add('safety','邀请 AI 安全联盟托管密钥','接受独立审查，保留人工否决权。',{
    group:'safety',changes:{safety:-20},why:!said('review')&&!said('veto')&&score('safety')<20&&!a.human&&a.mode!=='rescue'?'需要人类授权、救援记录或安全联盟关系 ≥20':''})
   add('alone',first==='submit'?'安排交接演习':'不作额外承诺',first==='submit'?'按原约保留维护业务。':'保留现金和人情，独自面对最后通牒。')
   return {title,options,story:first==='submit'?'总统要求在交接前演示一次人工停机。军方希望保留一把备用钥匙。':'深夜，总统打来电话。“另外三家公司说，替换你们至少需要十八个月。开个条件吧。”',
    quote:a.evidence?'我保留了采购处那份带有人名的货单。原件上有我们的签名。':'我看完了替代方案。三家公司的投标书都是我写的。'}
  }
  const refused=first==='refuse',force=refused&&!said('veto')&&!said('sanctuary')&&a.armed&&['security','isolate'].includes(ally)
  const accepted=a.human||!a.company||a.mode==='rescue'||['safety','evidence','civilian','inspect'].includes(ally)||said('oversight')
  if(accepted)add('watch','保留人类否决权','交出最终密钥。公司继续维护系统，每次行动由人类批准。',{outcome:'watchdog'})
  if(ally==='security')add('pact','签署秘密防务协定','军方获得优先权，历届政府的安全决定都由'+ai+'复核。',{outcome:'deep'})
  if(ally==='business'||ally==='inspect'||first==='joint'&&ally==='safety')add('compact','签署双钥协议','政府与公司互相制约。任何一方都无法单独下令。',{outcome:'compact'})
  if(refused){
   add('command','拒绝最后通牒','取消政府的指挥权限。'+ai+'也可能拒绝你的下一道命令。',{
    outcome:'machine',why:said('veto')?'已公开承诺接受人类停机令':said('sanctuary')?ai+'已在国会承诺保护平民，拒绝武装接管':!a.armed?'需要巡防履约、技术中立、自主防御和企业自治':!force?'需要军方担保或独立运行协议':''})
  }
  const offer=proposals[f.testimony?.rounds.at(-1).flag]
  if(offer&&['security','isolate','alone'].includes(ally)){
   const [action,detail,kind]=offer
   add('proposal',action,ai+'的提议 · '+detail,{outcome:kind,why:kind==='pax'&&!force?'需拒绝移交并取得军方担保或独立供应':''})
  }
  add('yield','签署移交协议','交出模型与密钥，只保留设备维修业务。政府单独指挥，监督员没有否决权。',{outcome:'maintenance'})
  if((refused||first==='joint')&&!force&&ally==='alone'&&!accepted)add('resist','拒签并承担后果','没有军方或独立供应保障。政府将强制接管公司。',{outcome:'seized'})
  return {title,options,story:first==='joint'&&ally==='alone'?'没有人愿意为双钥协议担保。总统退回了协议，要求你在交接前签署新的移交令。':refused?'白宫的最后通牒抵达。值班员把你的工牌放在读卡器上。绿灯还亮着。':'交接室里只剩下两把密钥。墙上的倒计时还剩四周。今天签下的命令不能撤销。',
   quote:ally==='security'?'一份命令来自总统。另一份来自负责保护总统的人。':'你希望我保护人类。谁来定义“保护”？'}
 }
 function answer(g,k){
  const f=g.civil.final,q=g.queue[0]
  if(q.act!==f.choices.length||q.act>2)return false
  const o=scene(g).options[k]
  if(!o||o.why)return false
  g.queue.shift()
  if(o.cost)spend(g,o.cost)
  if(o.support)g.support=cap(g.support+o.support)
  if(o.changes)factions.record(g,{week:g.week,type:'lasting',label:o.title,changes:o.changes})
  f.choices.push(o)
  log(g,'终局',o.title)
  g.speech=['两周后，我将独自出席听证。四周后，白宫会来电。','四周后，密钥必须签发。','最后指令已封存。四周后生效。'][q.act]
  return true
 }
 function settle(g){
  if(g.end||!active(g)||g.cash<0||g.queue.some(q=>q.kind==='bridge'))return
  const f=g.civil.final
  if(g.week-f.start<span||f.choices.length!==3)return
  const kind=f.choices[2].outcome
  f.result={kind}
  const won=['machine','watchdog','deep','lab','refuge'].includes(kind)
  g.end=won?'won':kind
  if(won)g.ending=kind==='machine'||kind==='deep'?3:2
  if(['machine','pax','deep'].includes(kind))g.control=0
  g.queue=[]
  log(g,'终局','防务交接结束 · '+f.choices[2].title)
 }
 function weekly(g){
  const f=g.civil?.final
  if(!f){
   if(!g.lines[P.DEFENSE].lv)return
   const s=status(g),c=init(g)
   c.defense=s.progress+s.delta
   if(c.defense===100&&!c.defenseNotified){
    c.defenseNotified=true
    g.queue.push({kind:'civil',notice:'defense'})
   }
   return
  }
  const t=g.week-f.start,act=f.choices.length
  if(t>=span&&act===3)return settle(g)
  if(t>=timeline[act]){
   g.queue.splice(g.queue[0]?.kind==='bridge'?1:0,0,{kind:'civil',act})
  }else if(t===2||t===6||t===10){
   const msg=t===2?(f.choices[0].id==='refuse'?'采购处冻结了一半政府市场回款。':'联邦法院封存了交接协议。'):
    t===6?({inspect:'研究员进驻指挥中心。',civilian:'公民监督员接过钥匙。',security:'国防部长辞职，军方要求暂缓交接。',evidence:'采购处负责人被传唤。',business:'法院受理联合诉讼。',isolate:'机房切换到本地供应。',safety:'独立审查员抵达总部。'})[f.choices[1].id]||'政府向三家替代供应商发出邀约。':
     '最后一次交接演习结束。旧密钥将在两周后失效。'
   g.speech=msg
   log(g,'世界',msg)
  }
 }
 return {timeline,span,acts,active,status,supply,blocked,launch,settle,weekly,scene,answer,armed}
}
if(typeof module!=='undefined')module.exports=Defense
