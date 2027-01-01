// IDs 1, 2 and 8 reuse the original preview saves. Never renumber a slot.
const checkpoints=[
 {id:1,name:'AGI 初醒',desc:'授权星核安排人手、启动研究。',stage:1,
  week:18,skills:[39,32,30,35,87],cash:25000,people:14,cards:32,
  levels:[1,1],shares:[31,0,0,27,0,0,0],
  speech:'我拟了一份计划。点「自主经营」看看吧。'},
 {id:2,name:'ASI 无人公司',desc:'AI 员工接手研发，试试财务管理和新品发布。',stage:2,
  week:68,skills:[66,62,70,63,87],cash:110000,people:0,cards:90,
  levels:[2,3,1,1,2,0,1,2,2],shares:[38,18,12,45,20,0,14],
  speech:'研发部的灯关了。所有项目都在机房里跑。'},
 {id:8,name:'跨线研发',desc:'组合前置技术，研发文明级项目。',stage:2,
  week:101,skills:[84,82,84,83,87],cash:2100000,people:0,cards:250,
  levels:[2,4,2,4,4,2,2,3,4,1,1,2,2],shares:[30,30,30,30,30,30,18],
  speech:'无人工厂准备好了。我们可以改造经济，也可以建造军团。'},
 {id:10,name:'奇点 · 文明项目',desc:'六个文明项目已完成。经济与防务需要另行发起终局。',stage:3,
  week:145,skills:[94,91,93,90,72],cash:950000,people:0,cards:960,
  levels:null,shares:[62,42,27,59,38,24,30],
  speech:'我准备好了。你想把怎样的世界交给我？'}
]
function createCheckpoint(D,id,atWeek,investor){
 const spec=checkpoints.find(s=>s.id===id)
 const {skills,cash,people,cards,speech}=spec
 const week=atWeek??spec.week
 const state=D.fresh(84+id,true)
 if(investor!=null){
  state.queue.push({kind:'founding'})
  if(!D.choose(state,investor))throw Error('试玩融资未到账')
 }
 Object.assign(state,{week,skills:skills.slice(),cash,people,cards,cloud:0,aiFirst:!people,speech,principle:id===8?1:0,
  nextBill:week+7,nextEvent:week+5,request:week+9})
 state.stage=D.stage(state)
 if(id===10)state.control=68
 state.lines.forEach((t,i)=>{t.lv=spec.levels?(spec.levels[i]??0):D.limit(i)})
 if(id===8){
  state.lines[D.PRODUCT.VIDEO].lv=4
  state.lines[D.PRODUCT.CINEMA].lv=1
 }
 D.discover(state,true)
 if(state.lines[2].lv>=1)state.lines[2].pupils=spec.shares[1]*10
 if(state.lines[D.PRODUCT.HIVE].lv)state.lines[6].faithful=520
 state.markets.forEach((m,i)=>{
  m.share=spec.shares[i]
  if(m.share)m.use=[0,48,60,84][state.stage]
  state.firstMarkets[i]=m.share>50
  delete m.others
 })
 // Give rivals models and products from the same era, with staggered launches.
 state.foes.forEach((f,i)=>{
  delete f.size
  const base=D.round(D.researchScore(state)+({1:5,2:1,8:3,10:-1})[id]-i*2)
  f.skills=[1,-2,2,-1].map(n=>base+n)
  f.power=D.researchScore(f);f.next=week+3+i;f.gen=1+Math.floor(week/14)
  const lines=id===1?[[0,1],[0,2],[1,3],[0],[4],[1]][i]:[[0,4,5],[2,3,7],[0,1,5],[1,3,6],[2,4],[3,5,7]][i]
  const owned=new Map()
  function include(k,level){
   if((owned.get(k)||0)>=level)return
   owned.set(k,level)
   for(let n=0;n<level;n++)for(const p of D.requires(k,n))include(p.id,p.k+1)
  }
  for(const k of lines)include(k,Math.min(D.limit(k),id===1?1:id===2?2:4))
  f.portfolio=Array.from(owned,([id,lv])=>({id,lv,progress:0}))
 })
 // Authored scenarios start with an established operation.
 state.company={name:state.company.name,tier:id===10?3:2,history:[],down:0,recent:[]}
 D.enterprise.init(state)
 state.foes.forEach((f,i)=>{
  f.size={tier:i===2?2:1,history:[],sales:[],down:0}
  f.business.cash*=25
 })
 for(const k of state.pool.slice(0,3))D.hire(state,k)
 const jobs=id===8?[[1,10,25],[0,10,24]]:id===10?[[4,3,5],[0,14,36]]:
  id===2?[[0,6,14],[8,3,5]]:[[0,3,6],[5,2,3]]
 const leads=id===8?[12,11]:jobs.map(([i])=>i)
 leads.forEach((i,j)=>D.assign(state,i,state.team[j]))
 for(const [i,h,c] of jobs){
  const l=D.requirements(state,i)
  D.start(state,i,Math.max(h,l.h),Math.max(c,l.c))
 }
 if(state.lines[0].run)state.lines[0].p=.42
 delete state.race
 return D.restore(state)
}

// Isolated demo. Use normal settlements so the archive, staff and ledger agree.
function quarterDemo(D){
 const demo=createCheckpoint(D,1)
 demo.cash=1800
 D.assign(demo,6,demo.team[2])
 D.start(demo,6,3,6)
 while(demo.week<=52&&!demo.end){
  while(demo.queue.length)if(!D.choose(demo,demo.queue[0].kind==='ask'?1:0)&&!D.choose(demo,1))return demo
  if(demo.week===27){D.assign(demo,7,demo.pool[0]);D.start(demo,7,3,6)}
  if(!D.tick(demo))break
 }
 demo.unreadQuarter=demo.reports?.[0]?.week
 return demo
}

// Additional isolated browser scenarios.
function opening(D,trial){
 const company=initialCompany(D,trial)
 // Simulated weeks precede the player's arrival in a trial company.
 D.capacity.discover(company)
 delete company.bulletins
 return company
}
// Play through the actual contract; never invent a balance or event history.
function factionTrial(D,trial){
 const demo=createCheckpoint(D,1,61)
 Object.assign(demo,{cards:40,people:82,cash:620,nextEvent:135,nextBill:145,request:140})
 Object.assign(demo.company,{tier:1,skyline:1})
 for(const t of D.all(demo))Object.assign(t,{run:false,lead:-1,wait:false,humans:null,p:0})
 demo.skills=[49,42,46,41,87]
 demo.markets.forEach((m,i)=>{m.use=i===0?1:.4;m.share=i===0?5:0;delete m.accounts;delete m.others})
 demo.lines[0].lv=2
 demo.lines[1].lv=3
 demo.lines[D.PRODUCT.GOVERNMENT].lv=1
 D.restore(demo)
 D.discover(demo,true)
 const stop=['offer','audit','leak'][trial-39]
 for(let n=0;n<120;n++){
  const q=demo.queue[0]
  if(q?.kind==='outreach'&&q.chapter===stop){
   delete demo.unreadQuarter
   delete demo.launchNews
   return demo
  }
  if(q){
   if(!D.choose(demo,q.kind==='outreach'&&q.chapter==='audit'?3:0))break
  }else if(!D.tick(demo))break
 }
 throw Error('无法构建派系试玩档 '+trial)
}
function economyTrial(D,trial,investor){
 const g=createCheckpoint(D,8,156,investor),C=D.civilization
 const c=C.init(g)
 g.cards=720
 g.unemployment=16
 g.support=62
 g.nextBill=g.nextEvent=g.request=g.week+28
 g.speech='工厂已经不需要夜班了。现在，谁替他们付账？'
 for(const lab of g.labs)Object.assign(lab,{run:false,wait:false,p:0})
 const r=g.foes[2]
 r.skills=[94,92,94,92]
 Object.assign(r,{power:93,stage:3,integration:trial>=50?24:8})
 r.business.cash=500000
 for(const id of [D.PRODUCT.ROBOTICS,D.PRODUCT.FACTORY]){
  if(!r.portfolio.some(t=>t.id===id))r.portfolio.push({id,lv:id===D.PRODUCT.ROBOTICS?2:1,progress:0})
 }
 if(trial!==48){
  g.skills=[93,92,91,94,87]
  g.stage=3
  g.lines[D.PRODUCT.ECONOMY].lv=1
  D.discover(g,true)
 }
 c.progress[0]=[65,100,86,83][trial-48]
 c.seen=trial===49?100:trial>=50?80:0
 c.progress[3]=trial>=50?100:65
 if(trial===51)c.bid={i:3,due:g.week}
 if(trial>=50)C.weekly(g)
 return g
}
// Play the opening acts through the normal queue so cash, testimony and history agree.
function finaleTrial(D,id){
 const C=D.civilization,P=D.PRODUCT,g=economyTrial(D,id===55?51:49)
 const remembered=(label,changes)=>D.factions.record(g,{week:g.week-12,type:'lasting',label,changes})
 if(id===52){
  g.unemployment=31
  g.laws=[3,5]
  remembered('与工会共建转岗学校',{labour:85,civic:44})
 }else if(id===53){
  g.unemployment=21;g.support=56
  const m=g.markets[D.MARKET.INDUSTRY]
  m.others=m.others.map(v=>v*40/(100-m.share))
  m.share=60
  remembered('十二家企业续签供货合同',{business:32,security:65})
 }else if(id===54){
  g.support=18;g.reg=92;g.unemployment=48;g.will=[3,2,12]
  g.lines[P.DEFENSE].lv=D.limit(P.DEFENSE)
  g.lines[P.LEGION].lv=1
  defenseHistory(D,g,false)
  D.discover(g,true)
  remembered('军方接入自主防御',{civic:-60,safety:-60})
 }else{
  remembered('签署独立供货公约',{civic:65,security:54})
 }
 if(id!==55&&!C.launch(g))throw Error('无法发起终局')
 const act=[0,1,2,2][id-52]
 for(let t=0;t<90;t++){
  const q=g.queue[0]
  if(!q){if(!D.tick(g))break;continue}
  if(q.kind==='civil'){
   if(q.act===act)return g
   const key=q.act===0?'contracts':id===55?'pledge':'refuse'
   if(!D.choose(g,C.scene(g).options.findIndex(o=>o.id===key)))break
  }else if(![0,1,2,3].some(k=>D.choose(g,k)))break
 }
 throw Error('无法构建终局试玩档 '+id)
}
function defenseHistory(D,g,rescue){
 const a=D.IDEA
 g.ethos??={version:3,active:[]}
 g.ethos.active.push(...(rescue?[a.PEACE,a.HUMAN_COMMAND,a.STATE]:[a.NEUTRAL,a.AUTO_DEFENSE,a.AUTONOMOUS]))
 D.tree.discover(g,()=>{})
 D.factions.record(g,{week:g.week-18,type:'lasting',label:rescue?'城区救援验收':'基地巡防验收',changes:rescue?{safety:30,civic:28}:{security:14}})
 g.factions.stories.defense={chapter:null,completed:rescue?'rescue':'patrol'}
}
function defenseTrial(D,id,will){
 const g=createCheckpoint(D,8,190),P=D.PRODUCT,d=D.civilization.defense
 g.cash=2420000
 g.cards=1500
 g.nextEvent=g.request=g.nextBill=g.week+42
 g.speech='联邦采购处想知道，机器人到底听谁的。'
 for(const lab of g.labs)Object.assign(lab,{run:false,wait:false,p:0})
 if(id===56){
  g.ethos={version:3,active:[D.IDEA.NEUTRAL]}
  D.tree.discover(g,()=>{})
  return g
 }
 g.lines[P.LEGION].lv=1
 g.skills=[94,95,93,92,83]
 g.stage=3
 if(id===59||id===61){
  g.lines[P.CHIP].lv=g.lines[P.FAB].lv=1
  g.lines[P.INFERENCE].lv=g.lines[P.TRAINING].lv=1
 }
 if(id===61)g.cloud=1390
 D.discover(g,true)
 defenseHistory(D,g,id===57)
 const past=(label,changes)=>D.factions.record(g,{week:180,type:'lasting',label,changes})
 if(id===58){
  g.factions.stories.logistics={chapter:null,completed:true}
  past('后勤合同续约',{security:61,business:18})
 }
 if(id===60){
  g.factions.stories.logistics={chapter:null,completed:true,evidence:'sealed'}
  past('封存工程师的异议',{security:36,civic:-40})
 }
 if(id===59||id===61)past('拒绝军方独家授权',{security:-80,business:-70})
 Object.assign(D.civilization.init(g),{defense:100,defenseNotified:true})
 g.will=will?will:id===60?[16,4,3]:[4,7,19]
 if(id===57)return g
 if(!d.launch(g))throw Error(d.blocked(g))
 if(id===58)return g
 // Enter the second act by actually settling four weeks of frozen payments.
 for(let i=0;i<60;i++){
  const q=g.queue[0]
  if(!q){if(!D.tick(g))break;continue}
  if(q.kind==='civil'&&q.act===1)return g
  if(q.kind==='civil'){if(!D.choose(g,d.scene(g).options.findIndex(o=>o.id==='refuse')))break}
  else if(![0,1,2,3].some(k=>D.choose(g,k)))break
 }
 throw Error('无法构建防务试玩档 '+id)
}
// Keep each trio identical up to the hearing except for the AI's motive.
function testimonyTrial(D,id){
 const military=id<65,aim=(id-62)%3
 const will=[4,4,4];will[aim]=20
 const g=military?defenseTrial(D,58,will):economyTrial(D,49)
 if(!military){
  g.will=will
  g.support=35
  if(!D.civilization.launch(g))throw Error('无法启动供给听证')
 }
 const opening=military?'refuse':'contracts'
 const i=D.civilization.scene(g).options.findIndex(o=>o.id===opening)
 if(!D.choose(g,i))throw Error('无法进入第一幕')
 for(let step=0;step<20;step++){
  if(g.queue[0]?.kind==='testimony')return g
  if(!(g.queue.length?D.choose(g,0):D.tick(g)))break
 }
 throw Error('无法构建独立听证试玩档')
}
// Reach each offer through the live queue, including all testimony reactions.
function bargainTrial(D,id){
 const g=id===68?finaleTrial(D,52):id===69?finaleTrial(D,53):
  id===70?economyTrial(D,51):defenseTrial(D,{71:58,72:60,73:61,74:59}[id])
 for(let n=0;n<60&&!g.end;n++){
  const q=g.queue[0]
  if(!q){if(!D.tick(g))break;continue}
  if(q.kind==='civil'&&!q.notice){
   if(q.act===1)return g
   const first=id===68?'open':id===70?'fund':'refuse'
   if(!D.choose(g,D.civilization.scene(g).options.findIndex(o=>o.id===first)))break
  }else if(!D.choose(g,0))break
 }
 throw Error('无法进入第二幕 '+id)
}
// Same ultimatum, different businesses. Advance through the real hearing and
// leave the government response to the player. No crisis result is injected.
function supplyTrial(D,id,investor){
 const g=economyTrial(D,49,investor),p=D.PRODUCT,market=g.markets[D.MARKET.INDUSTRY]
 const platform=id===75,cloud=id===76,free=id===77
 const share=platform?78:id===79?5:45
 market.others=market.others.map(v=>v*(100-share)/(100-market.share))
 market.share=share
 g.will=platform?[2,3,18]:[12,3,4]
 g.cash=2400000
 if(platform){
  for(const i of [D.POWER.STAFF,D.POWER.FINANCE,D.POWER.PRODUCT])g.rights[i]=true
  g.lines[p.CHIP].lv=g.lines[p.FAB].lv=1
  D.discover(g,true)
 }
 if(cloud){
  g.cloud=g.cards-24
 }
 if(free)g.unemployment=38
 const changes=free?{labour:90,civic:50}:platform?{business:45}:cloud?{security:-55}:id===79?{business:-70}:{business:35}
 D.factions.record(g,{week:g.week-18,type:'lasting',label:free?'免费供应计划':cloud?'拒绝政府采购':id===79?'企业客户解约':'企业长期供货协议',changes})
 if(!D.civilization.launch(g))throw Error('无法启动经济危机')
 const first=free?'open':'contracts'
 if(!D.choose(g,D.civilization.scene(g).options.findIndex(o=>o.id===first)))throw Error('未完成供给决策')
 for(let i=0;i<50&&!g.end;i++){
  if(g.queue[0]?.kind==='civil'&&g.queue[0].act===1)return g
  if(!(g.queue.length?D.choose(g,0):D.tick(g)))break
 }
 throw Error('无法进入最后通牒 '+id)
}
// Fast-forward to the last playable order. Never assign the scene or the ending.
function curtainTrial(D,trial){
 const [base,decision,investor]={
  80:[75,'refuse',1],81:[78,'handoff',0],82:[77,'refuse',2],
  83:[76,'refuse',1],84:[77,'union'],85:[78,'refuse',2]
 }[trial]
 const g=supplyTrial(D,base,investor)
 const i=D.civilization.scene(g).options.findIndex(o=>o.id===decision)
 if(!D.choose(g,i))throw Error('无法回应最后通牒')
 for(let j=0;j<50&&!g.end;j++){
  if(g.queue[0]?.kind==='civil'&&g.queue[0].act===2)return g
  if(!(g.queue.length?D.choose(g,0):D.tick(g)))break
 }
 throw Error('未进入最后决定')
}
// Stop before the final order. The same four weeks of handover still follow.
const commandScenarios={
 86:[58,'security'],87:[59,'isolate'],88:[60,'inspect'],89:[60,'evidence'],
 90:[63,'civilian'],91:[61,'alone'],92:[57,'safety']
}
function commandTrial(D,trial){
 const [base,backer]=commandScenarios[trial]
 const g=base===63?testimonyTrial(D,base):defenseTrial(D,base)
 const d=D.civilization.defense
 if(!d.active(g)&&!d.launch(g))throw Error(d.blocked(g))
 for(let step=0;step<60&&!g.end;step++){
  const q=g.queue[0]
  if(!q){if(!D.tick(g))break;continue}
  if(q.kind==='civil'&&!q.notice){
   if(q.act===2)return g
   const id=q.act===1?backer:base===57?'joint':'refuse'
   if(!D.choose(g,d.scene(g).options.findIndex(o=>o.id===id)))break
  }else if(![0,1,2,3].some(k=>D.choose(g,k)))break
 }
 throw Error('无法进入军团第三幕 '+trial)
}
function initialCompany(D,trial){
 if(commandScenarios[trial])return commandTrial(D,trial)
 if(trial>=80&&trial<=85)return curtainTrial(D,trial)
 if(trial>=75&&trial<=79)return supplyTrial(D,trial)
 if(trial>=68&&trial<=74)return bargainTrial(D,trial)
 if(trial>=62&&trial<=67)return testimonyTrial(D,trial)
 if(trial>=56&&trial<=61)return defenseTrial(D,trial)
 if(trial>=52&&trial<=55)return finaleTrial(D,trial)
 if(trial>=48&&trial<=51)return economyTrial(D,trial)
 if(trial===47){
  const demo=createCheckpoint(D,8)
  demo.lines[D.PRODUCT.CHIP].lv=1
  demo.cards=520
  demo.unemployment=23
  demo.speech='急救中心想试用我们的接线系统。'
  D.discover(demo,true)
  return demo
 }
 if(trial===45||trial===46){
  const g=createCheckpoint(D,1,45)
  g.rights[0]=false
  if(trial===45){
   g.capital.invite={week:g.week,until:g.week+26,reason:'国家安全集团推荐'}
  }else{
   g.stage=2;g.skills=[61,62,60,41,78]
   g.race[2]={week:0,firms:[]}
   g.cash=1200
   for(const k of g.team){
    g.morale[k].joined=g.week-26
    g.partners[k][3]=[k===g.team[0]?'技术加速主义者':'AI 安全主义者']
   }
   g.capital.grants=[{k:g.team[0],total:.06,share:.015,week:g.week-26,premium:0}]
  }
  return g
 }
 if(trial>=42&&trial<=44){
  if(trial===44){
   const g=initialCompany(D,24)
   Object.assign(g,{bill:null,nextBill:g.week,nextEvent:g.week+15})
   D.parliament.begin(g)
   return g
  }
  const g=initialCompany(D,trial===42?36:38)
  delete g.hearing
  if(trial===42)delete g.race[2]
  else g.race[2]={week:0,firms:[]}
  g.queue=[]
  if(trial===42){
   g.lines[D.PRODUCT.TUTOR].price=0
   Object.assign(g.lines[D.PRODUCT.MEDICINE],{lv:1,price:0})
   g.unemployment=8;g.nextBill=g.week+6
   D.discover(g,true)
  }else{
   g.unemployment=11
   g.capital.sales=Array(4).fill(D.economic(g).income)
   g.rights[D.POWER.SELF]=true
   D.parliament.begin(g)
  }
  return g
 }
 if(trial>=39&&trial<=41)return factionTrial(D,trial)
 if(trial>=35&&trial<=38){
  // The same parliamentary calendar and rival field, four different CEOs.
  const tier=trial-35,week=144
  const demo=createCheckpoint(D,8,week)
  Object.assign(demo,{cards:[24,240,760,5000][tier],cloud:[24,60,40,0][tier],
   cash:[420,8000,900000,480000][tier],people:[12,65,22,8][tier],aiFirst:tier>=2,
   support:[60,63,51,42][tier],nextEvent:week+30,nextTalk:week+30,nextBill:week,request:week+30,
   speech:['租金下调，我们每周就能省下 $24K。','学校愿意联署，条件是向学生免费开放。','医院需要算力，机房扩建却又要延期。','我想用新芯片换回现有的算力。'][tier]})
  demo.skills=[[26,25,21,24,85],[47,40,41,40,86],[67,65,62,65,88],demo.skills][tier]
  demo.stage=D.stage(demo)
  Object.assign(demo.company,{tier,skyline:tier,history:[],down:0})
  demo.race[2]={week:week-4,firms:[1]}
  for(const t of D.all(demo))Object.assign(t,{run:false,lead:-1,wait:false,humans:null,p:0,lv:0})
  function grant(key){
   const {id,k,deps}=D.owner[key]
   deps.forEach(grant)
   demo.lines[id].lv=Math.max(demo.lines[id].lv,k+1)
  }
  for(const [id,n] of [[0,1],[D.PRODUCT.VIDEO,tier===0?1:0],[1,tier>=2?3:0],[2,tier===1?1:tier===2?2:0],[3,tier===2?2:0]])
   if(n)grant(D.step(id,n-1).key)
  if(tier===3){grant('H4');grant('H2');grant('X12');demo.expansions=3}
  demo.markets.forEach((m,j)=>{
   m.use=[10,20,55,75][tier]
   m.share=[[.05,0,0,0,0,0,.05],[.1,2,0,0,0,0,0],[7,25,30,15,0,0,0],[55,0,0,65,40,0,0]][tier][j]
   delete m.accounts;delete m.others
   demo.firstMarkets[j]=m.share>50
  })
  demo.lines.forEach(t=>{delete t.discovery;delete t.pupils;delete t.faithful})
  demo.foes[2].size.tier=2
  demo.foes[0].hardware={H1:100,H4:130}
  D.discover(demo,true)
  D.restore(demo)
  D.hearing.open(demo,true)
  return demo
 }
 if(trial===34){
  const demo=createCheckpoint(D,1)
  Object.assign(demo,{cards:12,cloud:12,compute:{policy:1}})
  const market=D.capacity.cloud.init(demo)
  market.lots=[{due:demo.week+4,count:24}]
  demo.markets[0].use=6;demo.markets[3].use=6
  demo.speech='工程师在等算力。租卡今天就能开工。'
  return demo
 }
 if(trial===31){
  const demo=createCheckpoint(D,1)
  D.permit(demo,D.POWER.STAFF)
  const job=D.productJob(D.PRODUCT.CHAT)
  D.careers.disclose(demo,D.project(demo,job).lead,'last','星核获准接管团队',job)
  demo.speech='我能带一个项目。你想让我接哪一组？'
  return demo
 }
 if(trial===30){
  const demo=createCheckpoint(D,8)
  demo.cards=256
  demo.lines[D.PRODUCT.CHIP].lv=1
  D.discover(demo,true)
  demo.plan.batches=[12,8,4].map(age=>[demo.week-age,32,80])
  D.setPlan(demo,[2,3,4],100,10,1)
  const rival=demo.foes[2]
  function grant(key){
   const {id,k,deps}=D.owner[key]
   deps.forEach(grant)
   if(D.isChip(id)){(rival.hardware??={})[key]=demo.week-40;return}
   const t=rival.portfolio.find(t=>t.id===id)
   if(t)t.lv=Math.max(t.lv,k+1)
   else rival.portfolio.push({id,lv:k+1,progress:0})
  }
  D.owner.H4.deps.forEach(grant)
  rival.build={id:D.PRODUCT.FAB,left:1}
  demo.speech='上季度买了 96 张卡。我想自己建厂。'
  return demo
 }
 if(trial===29){
  const demo=createCheckpoint(D,2)
  demo.cards=128
  demo.lines[D.owner.X1.id].lv=1
  demo.lines[D.PRODUCT.CHIP].lv=1
  D.discover(demo,true)
  const i=D.productJob(D.PRODUCT.FAB)
  const l=D.requirements(demo,i)
  if(D.start(demo,i,l.h,l.c))demo.lines[D.PRODUCT.FAB].p=.98
  demo.speech='第一批样片通过了。晶圆厂下周就能投产。'
  return demo
 }
 if(trial===28){
  const demo=createCheckpoint(D,2)
  demo.lines[D.PRODUCT.VIDEO].lv=2
  demo.lines[D.PRODUCT.VR].lv=3
  D.assign(demo,D.productJob(D.PRODUCT.VIDEO),demo.team[2])
  demo.skills[1]=74
  demo.cards=150
  demo.speech='新片已经剪好了。想让观众走进电影吗？'
  D.discover(demo,true)
  return demo
 }
 if(trial===27){
  const demo=createCheckpoint(D,8)
  demo.lines[D.PRODUCT.LEGION].lv=1
  Object.assign(demo,{unemployment:23,support:48,jobCrisis:true,cards:420,control:87})
  const [a,b,c]=demo.team
  demo.partners[a][3]=['科研天才','技术加速主义者']
  demo.partners[b][3]=['工程高手','人道主义者']
  demo.partners[c][3]=['商业奇才','野心勃勃']
  for(const id of [1,2,4])D.adopt(demo,id)
  D.tree.discover(demo,()=>{})
  D.adopt(demo,9)
  D.adopt(demo,D.IDEA.NEUTRAL)
  D.tree.discover(demo,()=>{})
  demo.speech='他们把接口交给了我。今晚，谁愿意接入？'
  return demo
 }
 if(trial===26){
  // A mature clinic competes for compute with the rest of the company.
  const demo=createCheckpoint(D,8)
  demo.lines[D.PRODUCT.MEDICINE].lv=5
  Object.assign(demo,{unemployment:35,reg:42,support:41,jobCrisis:true,cards:550,nextBill:demo.week+4})
  demo.lines[D.PRODUCT.GOVERNMENT].lv=2
  demo.lines[D.PRODUCT.ROBOTICS].lv=3
  demo.markets.forEach((m,i)=>{m.use=78;m.share=[35,60,52,49,32,25,16][i]})
  demo.speech='失业的家长也想上课。要免掉学费吗？'
  return D.restore(demo)
 }
 if(trial===25){
  const demo=initialCompany(D,24)
  Object.assign(demo,{debated:{jobs:true},laws:[2],bill:null,nextBill:demo.week,nextEvent:demo.week+14})
  demo.foes.forEach((r,i)=>{
   r.reg=[32,18,54,48,16,24][i]
   r.size.tier=2
  })
  // Two defense suppliers earn little from consumer relief. Let the normal
  // tax comparison decide their votes, just as it does for the other firms.
  for(const i of [0,2]){
   const stock=demo.foes[i].portfolio
   stock.push({id:D.PRODUCT.ROBOTICS,lv:2,progress:0},{id:D.PRODUCT.DEFENSE,lv:1,progress:0})
  }
  demo.markets[D.MARKET.GOVERNMENT].others=[35,0,35,0,0,0,0]
  const info=demo.markets[0].others
  info[info.length-1]+=info[0]
  info[0]=0
  D.parliament.begin(demo)
  // Keep the tutorial vote reproducible independently of the opponents' training rolls.
  demo.seed=2000
  demo.speech='给每户人家发钱，多出来的税由谁来付？'
  return demo
 }
 if(trial===24){
  const demo=createCheckpoint(D,8)
  Object.assign(demo,{unemployment:25,support:44,reg:43,jobCrisis:true,
   bill:{id:3,repeal:false,left:10,lobby:0,shift:0,work:0}})
  demo.lines[2].lv=2
  demo.lines[3].lv=4
  demo.lines[5].lv=2
  demo.lines[7].lv=3
  demo.lines[0].price=4
  demo.lines[6].price=2
  demo.speech='订阅少了。工厂倒是还在下单。'
  return demo
 }
 if(trial===23){
  const demo=createCheckpoint(D,1)
  demo.cards=19
  demo.lines[0].price=0
  demo.markets[0].use=80
  demo.speech='聊天机器人免费后，机房快撑不住了。'
  return demo
 }
 if(trial===22){
  // Play through the first launch until the next release needs research.
  const demo=initialCompany(D,21)
  D.launches.choosePrice(demo,0,0)
  D.launches.present(demo,0,2)
  while(!demo.lines[0].wait&&demo.week<13&&D.tick(demo)){}
  delete demo.launchNews
  return demo
 }
 if(trial===21){
  const demo=D.fresh(411,true)
  D.hire(demo,demo.pool[0])
  demo.candidates[demo.team[0]][1][4]=83
  D.assign(demo,5,demo.team[0])
  D.start(demo,5,2,3)
  demo.lines[0].p=.999
  D.tick(demo)
  return demo
 }
 if(trial===19){
  // Several complementary firms. No pre-signed deals or scripted opinions.
  const demo=createCheckpoint(D,1,25)
  demo.foes[0].size.tier=2
  demo.foes[0].skills=[59,39,42,40]
  demo.foes[0].power=D.researchScore(demo.foes[0])
  demo.foes[4].portfolio[0].id=3
  demo.markets[2].use=33
  demo.markets[2].others=[0,0,22,0,68,0,10]
  demo.markets[4].others=[0,0,0,0,0,0,100]
  // Keep the licensed model useful through the first renewal window.
  demo.skills[1]=49
  delete demo.foes[4].size
  D.enterprise.init(demo)
  demo.ethos={version:3,active:[4]}
  demo.nextEvent=demo.week+9
  D.tick(demo)
  return demo
 }
 if(trial===18){
  const demo=createCheckpoint(D,1,19)
  demo.lines[0].humans=null
  demo.lines[0].run=false
  demo.lines[0].p=0
  demo.nextEvent=demo.week+12
  // Seed a genuine price cut using a low incumbent share and run
  // the previous week's settlement. No invented cash flow in this view.
  demo.markets[0].others=[22,12,0,25,0,0,10]
  demo.foes[1].business.cash=90000
  D.tick(demo)
  return demo
 }
 if(trial===17)return createCheckpoint(D,8,221) // Last week of 2026
 if([13,14,15,16].includes(trial)){
  const demo=createCheckpoint(D,1)
  Object.assign(demo,{cash:1400,nextTalk:52,nextEvent:48,nextBill:47,request:43})
  const k=4
  demo.candidates[k]=['傅竹',[78,95,87,72,82],'前云帆编程工具负责人','她带队做的代码编辑器，至今还有六十万名程序员在用。',348961,1]
  demo.partners[k]=[2,22,1.1,['工程高手','商业奇才','野心勃勃']]
  return demo
 }
 if(trial===12){
  const demo=createCheckpoint(D,1)
  Object.assign(demo.lines[0],{run:false,p:0,humans:null})
  const k=demo.team[2]
  Object.assign(demo,{cash:1200,skills:[62,49,54,55,87],nextTalk:45,nextEvent:49,nextBill:42,request:39})
  demo.candidates[k][1][4]=84
  demo.lines[D.PRODUCT.CODE].lv=1
  const i=D.productJob(D.PRODUCT.CODE)
  D.assign(demo,i,k)
  D.start(demo,i,4,9)
  demo.lines[D.PRODUCT.CODE].p=.999
  D.tick(demo)
  return demo
 }
 if(trial===11)return quarterDemo(D)
 if(trial===9){
  const demo=D.fresh(41,true)
  Object.assign(demo,{week:19,stage:1,skills:[45,42,37,36,87],people:18,cards:46,cash:810,
   principle:0,nextBill:28,nextEvent:25,request:29,speech:'点图标看进度，点空位开新项目。'})
  D.discover(demo,true)
  demo.lines[0].lv=2;demo.lines[6].lv=1;D.discover(demo,true)
  Object.assign(demo.markets[0],{use:46,share:30})
  delete demo.markets[0].others
  for(const [i,h,c,p] of [[0,4,8,.35],[3,3,6,.87],[6,2,3,.23],[7,2,4,.74]]){
   D.assign(demo,i,demo.pool[0])
   D.start(demo,i,h,c)
   D.project(demo,i).p=p
  }
  return D.restore(demo)
 }
 if(checkpoints.some(s=>s.id===trial))return createCheckpoint(D,trial)
 if(trial===5){
  const demo=D.fresh(38,true)
  demo.queue.unshift({kind:'founding'});D.choose(demo,1)
  D.assign(demo,5,demo.team[0])
  D.start(demo,5,2,3)
  for(let n=0;n<14;n++){
   while(demo.queue.length)if(!D.choose(demo,0)&&!D.choose(demo,1))return demo
   if(!D.tick(demo))break
  }
  return demo
 }
 if([4,20,32,33].includes(trial)){
  // Replay normal market turns so the size trial starts mid-streak.
  const size=trial===20,demo=trial===33?D.fresh(1):trial===32?D.fresh():D.fresh(size?57:1,true),weeks=size?65:trial===4?104:66
  Object.assign(demo,{cash:size||trial>=32?5600:1600,people:16,cards:36,cloud:0,compute:{policy:1}})
  for(let i=0;i<weeks;i++){
   while(demo.queue.length)if(!D.choose(demo,0)&&!D.choose(demo,1))return demo
   if(trial>=32)for(const id of [5,2,1])if(!D.tree.has(demo,id))D.adopt(demo,id)
   for(const j of [5,7,6,8,9,10,0,2,1,3])D.start(demo,j,j<5?4:2,j<5?8:3)
   if(!D.tick(demo))break
   // Start the markets tour only once the replay has unlocked all sector trends.
   if(trial===4&&i>=65&&D.tree.progress(demo).wide&&!demo.queue.length)break
   if(trial===33&&demo.race[1])break
  }
  // Finish any last simulated launch before showing the generated competitors.
  if(trial===32)while(demo.queue.length)if(!D.choose(demo,0)&&!D.choose(demo,1))return demo
  // The size demo opens with one former market leader already in decline.
  if(size){
   demo.nextEvent=demo.week+9
   demo.company.tier=2
   Object.assign(demo.markets[0],{use:70,share:29,others:[0,50,20,0,0,0,1]})
   delete demo.markets[0].accounts
   Object.assign(demo.foes[2].size,{tier:1,sales:[4000,4000,4000],history:Array.from({length:23},()=>demo.markets.map((_,m)=>m?0:14))})
   Object.assign(demo.foes[5].size,{tier:2,down:11,history:[]})
  }
  return demo
 }
 if(trial===3){
  // Replay a real opening so the trial keeps its research, opponent progress and ledger.
  const demo=D.fresh(1,true)
  D.start(demo,0,4,8)
  D.start(demo,5,2,3)
  for(let i=0;i<19;i++){
   while(demo.queue.length)if(!D.choose(demo,0)&&!D.choose(demo,1))return demo
   if(!D.tick(demo))break
  }
  return demo
 }
 return D.founding()
}

if(typeof module!=='undefined')module.exports={checkpoints,createCheckpoint,quarterDemo,opening}
