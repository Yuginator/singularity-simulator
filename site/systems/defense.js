// One shared finale slot and decision queue. Procurement lives in factions,
// operation costs in the usual ledger. Only this module writes defense progress.
function Defense({PRODUCT:P,tree,factions,economic,intent,log,init,spend,cap}){
 const {IDEA:A}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const tiers=[[.5,2],[5,4]]
 const timeline=[0,4,8],span=12
 const active=g=>g.civil?.final?.route==='defense'
 const pairs=[[A.PEACE,A.NEUTRAL],[A.HUMAN_COMMAND,A.AUTO_DEFENSE],[A.STATE,A.AUTONOMOUS]]
 const doctrines=g=>pairs.map(pair=>pair.find(i=>tree.has(g,i)))
 const record=g=>g.factions?.stories?.defense
 const armed=g=>record(g)?.completed==='patrol'&&[A.NEUTRAL,A.AUTO_DEFENSE,A.AUTONOMOUS].every(id=>tree.has(g,id))
 function status(g){
  const run=record(g),built=!!g.lines[P.LEGION].lv
  const ideas=doctrines(g)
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
  const assets={ideas:doctrines(g),armed:armed(g),company:tree.has(g,A.AUTONOMOUS),human:tree.has(g,A.HUMAN_COMMAND),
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
   // One operational backer, one civilian counteroffer, and the right to walk away.
   // If one is missing, offer the strongest remaining distinct concession.
   const threshold=(a.delivered?40:50)+(said('autonomy')?5:0)
   const military=first!=='submit'&&a.mode==='patrol'&&a.evidence!=='public'&&score('security')>=threshold
   const own=first==='refuse'&&a.company&&a.fab&&a.self>=a.demand&&g.cash>=Math.round(f.reserve*.36)
   if(military)add('security','接受军方担保','军方保住你的指挥中心，换取永久优先调用权。可以签秘密协定。',{group:'security',changes:{security:-40,civic:-20}})
   if(a.evidence)add('evidence',a.evidence==='public'?'传唤当年的举报人':'交出封存的工单原件',
    '启动独立调查，换取监督员否决权。放弃独家指挥。',{group:'civic',changes:{civic:35,security:-75},support:a.evidence==='public'?10:-8})
   if(own&&options.length<2)add('isolate','启动独立运行协议','买断供应合同，靠自有晶圆厂和机房维持运转。无需向军方让权。',{cost:Math.round(f.reserve*.36)})
   if(options.length<2&&said('audit'))add('inspect','公开出动记录','科研共同体核查每一道命令，换取双钥协定。',{changes:{research:12,security:-15}})
   if(options.length<2&&said('sanctuary'))add('civilian','接受公民监督','永久禁止清场，换取独立监督员的否决权。',{changes:{civic:15,security:-12}})
   if(options.length<2&&first!=='submit'&&score('business')>=35&&g.cash>=Math.round(f.reserve*.18))
    add('business','与商业联盟共同起诉','支付诉讼费，放弃独家授权。争取公司与政府各持一把密钥。',{group:'business',changes:{business:-35},cost:Math.round(f.reserve*.18)})
   if(options.length<2&&!options.some(o=>o.id==='civilian'||o.id==='evidence')&&!said('cordon')&&(said('review')||said('veto')||a.human||a.mode==='rescue'||score('safety')>=20))
    add('safety','委托安全联盟保管密钥','接受独立审查。军方出动前必须取得人类监督员的签名。',{group:'safety',changes:{safety:-20}})
   if(!options.length)add('recall','撤回全部武装巡逻队','放弃武装业务。政府同意让你保留一支民用救援队。',{changes:{security:-25,civic:15}})
   add('alone',first==='submit'?'按原约移交':'不作额外承诺',first==='submit'?'政府独自指挥，只能争取保留民用救援业务。':
    first==='refuse'?'保留现金，独自面对通牒。没有供应保障，强行抵抗会被接管。':'没有担保人，政府不会接受双钥协议。')
   return {title,options,story:first==='submit'?'交接前夜，总统要求演示一次人工停机。军方还想带走备用钥匙。':'深夜，总统打来电话。“另外三家公司说，替换你们至少需要十八个月。开个条件吧。”',
    quote:a.evidence?'我保留了采购处那份带有人名的货单。原件上有我们的签名。':'我看完了替代方案。三家公司的投标书都是我写的。'}
  }
  const refused=first==='refuse'
  const force=refused&&!said('veto')&&!said('sanctuary')&&a.armed&&['security','isolate'].includes(ally)
  const offer=proposals[f.testimony?.rounds.at(-1).flag]
  const watch=()=>add('watch','保留人类否决权','每次动用武力都需要独立监督员签字。公司负责维护。',{outcome:'watchdog'})
  const compact=()=>add('compact','签署双钥协议','政府与公司各持一把密钥，缺一不可。',{outcome:'compact'})
  const yieldKey=()=>add('yield','签署移交协议','政府单独指挥，公司只保留设备维修业务。',{outcome:'maintenance'})
  const proposal=()=>{
   if(!offer||offer[2]==='pax'&&!force)return
   add('proposal',offer[0],ai+'的提议 · '+offer[1],{outcome:offer[2]})
  }
  const story={
   security:'军方代表把优先调用条款推到你面前。总统的签名栏已经被划掉了。',
   isolate:'联邦云服务已经切断。几秒后，自有机房的指示灯一盏盏亮了起来。',
   evidence:'证人认出了工单上的名字。法官暂停交接，让她来指定第一位监督员。',
   inspect:'研究员公开了每一次误判。桌上放着两把新密钥，谁也拿不走两把。',
   civilian:'广场上的人让出了一条路。第一辆救护车停在军团面前。',
   safety:'安全联盟送来了独立监督员的签名卡。军方要求你把它剪掉。',
   business:'法院准许双方共同管理军团。商业联盟的律师正在等你的签字。',
   recall:'最后一支巡逻队已经撤回。库房里只剩救援装备和一份维修合同。',
   alone:first==='submit'?'交接演习结束。政府邀请你留下来维护军团。':'没有人替你担保。总统退回了你的条件，要求你立刻签字。'
  }[ally]
  if(ally==='security')add('pact','签署秘密防务协定','军方优先调用军团，历届政府的安全决定都由'+ai+'复核。',{outcome:'deep'})
  if(force)add('command','拒绝最后通牒',(ally==='security'?'撕毁军方优先协议。':'取消政府权限。')+ai+'也可能拒绝你的下一道命令。',{outcome:'machine'})
  if(['security','isolate','inspect','civilian','alone'].includes(ally))proposal()
  if(ally==='business'||ally==='inspect'||first==='joint'&&ally==='safety')compact()
  if(['civilian','evidence','safety'].includes(ally))watch()
  if(ally==='alone'&&first==='joint'&&said('oversight'))watch()
  if(ally==='isolate'&&!force&&!options.length)watch()
  if(ally==='recall')add('relief','签发民用救援令','卸下武器，只保留跨境疏散任务。',{outcome:'refuge'})
  if(ally==='alone'&&first==='submit')add('exit','移交武装，保留救援队','放弃维修合同。仅保留跨境救援业务。',{outcome:'refuge'})
  if(ally==='alone'&&first!=='submit'&&(refused||!options.length))add('resist','拒签并承担后果','没有军方或独立供应保障。政府将强制接管公司。',{outcome:'seized'})
  if(options.length<3)yieldKey()
  return {title,options,story,quote:ally==='security'?'一份命令来自总统。另一份来自负责保护总统的人。':'再过四周，旧密钥就会失效。要把新钥匙交给谁？'}
 }
 function answer(g,k){
  const f=g.civil.final,q=g.queue[0]
  if(q.act!==f.choices.length||q.act>2)return false
  const o=scene(g).options[k]
  if(!o||o.why)return false
  g.queue.shift()
  if(o.cost)spend(g,o.cost)
  if(o.support)g.support=cap(g.support+o.support)
  // Store the actual political price at signing, before further weekly drift.
  if(q.act===1){
   f.backing=factions.overview(g).filter(r=>r.id==='security'||o.changes?.[r.id]).map(r=>{
    const next=factions.relation(r.records,o.changes?.[r.id]||0)
    return {id:r.id,from:r.score,to:next.score,stance:r.stance}
   })
  }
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
