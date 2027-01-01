// The floor is the normal play surface. Financial and scheduling detail stays
// available as a separate, explicit view without changing the weekly simulation.
function industryPanel(lines,shortage){
 if(!access().industry)return ''
 const ids=D.catalog(g)
 const running=shortage?0:g.lines.filter(t=>t.run).length
 const list=modelStandings(),me=list.find(entry=>entry.i===-1)
 const gap=round(list[0].power-me.power)
 const lead=round(me.power-(list[1]?.power||0))
 const margin=gap?'落后 '+gap+' 分':lead?'领先 '+lead+' 分':'并列第一'
 const head=art('r0',18)+'<b>模型 #'+me.rank+'</b><span>'+margin+'</span>'+
  '<strong>产品在研 '+running+' / '+ids.length+'</strong>'
 const rankRows=list.filter(x=>devMode||x.rank<=3||x.i===-1).map(({i,rank,name,power})=>
  '<span class="standing'+(i<0?' mine':'')+'"><small>'+rank+'</small>'+art('r'+(i+1),17)+
  '<span>'+(i<0?g.name:name)+'</span>'+stageTag(i<0?g.stage:g.foes[i].stage)+'<b>'+power+'</b></span>').join('')
 const teams=ids.map(id=>{
  const t=g.lines[id],net=lines[D.productJob(id)].net
  const blocked=t.wait||t.run&&shortage
  const status=blocked?'受阻':t.run?remaining(D.productJob(id), '余 '):t.lv===D.limit(id)?'完成':t.lv?'待续研':'未开发'
  return B('project '+(D.productJob(id)),appArt(id,18)+'<span>'+products[id][0]+'</span>'+
   label(status,blocked?'gold':t.run?'blue':'muted')+'<b>'+(t.lv||net?shortProfit(net):'—')+'</b>','hqLine')
 }).join('')
 const open=folds.get('industry')??matchMedia('(min-width: 1280px) and (min-aspect-ratio: 161/100) and (min-height: 720px)').matches
 return '<details class="industry" data-fold="industry"'+(open?' open':'')+'><summary>'+head+'</summary>'+
  '<div class="industryBody">'+B('page 3 2','<span class="hqCaption">全球模型榜 <small>能力分 ›</small></span>'+rankRows,'hqRanks')+
  '<div class="hqCaption">产品线 <small>周净利</small></div>'+teams+'</div></details>'
}
function boardSeats(){
 const partners=D.founders(g),free=6-partners.length
 const count=partners.length+1
 const investors=g.capital.stakes.length
 const title=B('boardDesk',I('team')+'董事会 '+count+'/7 <small>'+(free?'空缺 '+free:'满席')+
  (investors?' · 外派 '+investors:'')+'</small>','teamPin')
 const seats=B('boardDesk',art('face12',25),'seat founder',false,'你 · 创始人')+
  partners.map(k=>{
   const {value}=g.morale[k],chance=D.quitChance(g,k)
   const p=D.commitments.active(g,k),urgent=p&&!p.started&&p.due-g.week<4
   const caption=g.candidates[k][0]+(p?' · '+promiseText(p):'')+' · 满意度 '+value+' · '+D.mood(value)[1]+(chance?' · 季末离职概率 '+chance+'%':'')
   return B('profile '+k,portrait(k,25)+(chance||urgent?'<i>!</i>':'')+'<small>'+value+'</small>','seat '+moodClass(value)+(chance?' atRisk':urgent?' promised':''),false,caption)
  }).join('')+
  Array.from({length:free},(_,j)=>B('pool','＋','seat free',false,'招募合伙人 · 空位 '+(j+1))).join('')
 return '<div class="boardDock">'+title+'<div class="seatRow">'+seats+'</div></div>'
}
function culturePin(){
 if(!access().culture)return ''
 const pending=D.tree.pending(g)
 return B('cultureDesk','<b>'+art('culture',20)+sections[5]+'</b>'+(pending?'<small>待讨论 · '+pending+'</small>':''),
  'pin culturePin'+(pending?' ready':''))
}
function headquarters(){
 const {f,lines}=D.operations(g)
 const p=access()
 const target=[30,60,90,100][g.stage]
 const ready=D.researchScore(g)
 const objective=g.civil?.final?(D.civilization.defense.active(g)?'国家防务 ›':'全自动经济 ›'):g.end==='won'?'大胜 · '+(D.endings[g.ending]?.[0]||'奇点'):D.canHandover(g)?'接管世界 ›':g.stage<3?'迈向 '+stages[g.stage+1]+'　'+ready+'/'+target:'胜利目标 ›'
 const alert=D.halted(g)?['project 4','行业停研 · 安全团队']:f.load.short?['shop 2','算力缺口 '+f.load.short+' 卡']:g.cash<40&&f.net<0?['shop 0','资金告急']:null
 const paused=researchPaused(g,f.load)
 function wing(lab){
  const action=lab?'page 1 1':'productDesk'
  const name=lab?'研究院':'产品工坊'
  const icon=lab?'flask':'parcel'
  const jobs=wingProjects(g,lab).map(i=>projectActivity(g,i,paused))
  const count=(key,text,tone)=>{
   const n=jobs.filter(job=>job[key]).length
   return n?label(text+' '+n,tone):''
  }
  const counts=count('running','在研','green')+count('held','等待','gold')+count('assigned','待开工','muted')
  return B(action,'<span>'+art(icon,21)+name+'</span>'+(counts?'<small>'+counts+'</small>':''),'wingSign '+(lab?'labPin':'productPin'))
 }
 const supplies=[['people','工程师'],['chip','算力中心']]
 const supplyBar='<div class="supplies" role="group" aria-label="公司资源">'+supplies.map(([icon,name],j)=>
  B('shop '+(j+1),art(icon,25)+'<i aria-hidden="true">+</i>','supply',false,name)).join('')+'</div>'
 const trialLink=!storageOK?'<span class="saveWarning" role="alert">无法保存进度，请检查浏览器存储权限</span>':trial>0?'<span class="trialTag">'+trialTitle()+' 试玩'+trialExit()+'</span>':''
 const story=g.log.find(([w,k])=>w>=g.week-2&&['组合','授权','新品','首发','主导','市场','议会','自主','世界','融资','回购','教团','军团'].includes(k))
 const news=story?moneyInText(preferenceText(publicNews(story[1],story[2])),dollars):''
 return '<section class="skyline" aria-label="公司总部"><canvas id="city" aria-hidden="true"></canvas>'+
  '<div class="worldTools">'+(g.civil?.final&&!g.end?'':B('goal',I('goal')+objective,'skyLink'))+civilShortcut()+
  (g.stage?B('plan',I('mind')+(D.autonomous(g)?D.priorities[g.plan.focus]:'自主经营'),'skyLink'):'')+
  (alert?B(alert[0],alert[1],'skyLink risk'):'')+'</div>'+
  '<div class="tower"><canvas id="tower" aria-label="公司办公室"></canvas>'+
   wing(true)+wing(false)+boardSeats()+culturePin()+
   B('page 1','<span>'+MindArt.label(g)+'</span>','starTouch',false,'打开'+g.name)+
   supplyBar+
   '<span class="stationHint" hidden></span>'+
  '</div>'+
  '<div class="worldTools rightTools">'+B('report',I('log')+'项目一览','skyLink')+
  (p.culture&&(p.near||p.control)?B('page 1',term('对齐度')+' '+g.skills[4]+'%'+(p.control?'　'+term('人类控制权','控制权')+' '+g.control+'%':''),'skyLink trust'):'')+'</div>'+
  industryPanel(lines,paused)+
  (g.stage?'<div class="hello">'+B('pet','<b>'+g.name+'</b><span>'+moneyInText(g.speech,dollars)+'</span>','speech')+'</div>':'')+
  worldWire(news,story?.[1])+trialLink+'</section>'
}
function mountTower(){
 const city=CityArt.mount($('city'),g.company.skyline)
 const canvas=$('tower'),tower=drawTower(canvas,g)
 const hint=canvas.parentElement.querySelector('.stationHint')
 for(const {x,y,i,lab,compact,seat,packed} of tower.plots){
  const button=document.createElement('button')
  const empty=i===null
  button.className='plotHit'+(packed?' packed':compact?' dense':'')+(empty?' vacant':'')
  button.dataset.do=empty?(lab?'labDesk':'productDesk'):'project '+i
  button.style.left=x*100/544+'%'
  button.style.top=(y-(packed?10:empty?7:21))*100/338+'%'
  const t=empty?null:project(g,i)
  const caption=empty?(lab?'选择研究课题':'选择产品'):
   [title(i),Math.floor(t.p*100)+'%',stateText(i,'还需 '),
    t.stop?'阶段后暂停':'',t.lead===-1?'':lead(t)].filter(Boolean).join(' · ')
  button.setAttribute('aria-label',caption)
  button.setAttribute('aria-haspopup','dialog')
  const targets=[button]
  if(seat&&!empty){
   const desk=button.cloneNode(false)
   desk.className='deskHit'
   desk.tabIndex=-1
   desk.style.left=seat.x*100/544+'%'
   desk.style.top=seat.y*100/338+'%'
   targets.push(desk)
  }
  for(const target of targets){
   const show=()=>{
    hint.hidden=false
    hint.textContent=caption
    const bounds=canvas.parentElement.getBoundingClientRect()
    const half=hint.offsetWidth/2+5
    const sidebar=canvas.closest('.skyline').querySelector('.industry[open]')
    const edge=sidebar&&innerWidth>=1120?sidebar.getBoundingClientRect().left:innerWidth
    hint.style.left=Math.min(edge-half-bounds.left,Math.max(half-bounds.left,target.offsetLeft))+'px'
    hint.style.top=Math.min(...targets.map(el=>el.offsetTop-el.offsetHeight/2))-4+'px'
    targets.forEach(el=>el.classList.add('paired'))
   }
   const hide=()=>{
    hint.hidden=true
    targets.forEach(el=>el.classList.remove('paired'))
   }
   target.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')show()})
   target.addEventListener('focus',()=>{if(target.matches(':focus-visible'))show()})
   target.addEventListener('pointerleave',hide)
   target.addEventListener('blur',hide)
   target.addEventListener('click',hide)
   canvas.parentElement.append(target)
  }
 }
 canvas.addEventListener('click',event=>{
  const rect=canvas.getBoundingClientRect()
  const x=(event.clientX-rect.left)*canvas.width/rect.width
  const y=(event.clientY-rect.top)*canvas.height/rect.height
  const u=(y-78+(x-272)/2)/2,v=y-78-u
  if(Math.max(u,v)>130||Math.min(u,v)<-22)return
  if(Math.max(u,v)<38)return respond('shop',2)
  if(access().culture&&Math.abs(x-274)<32&&y>=241&&y<=285)return respond('cultureDesk')
  if(Math.min(u,v)>72)return respond('accounts')
  if(Math.min(u,v)>40&&Math.max(u,v)>80)return respond('boardDesk')
  if(Math.abs(x-272)<52&&y<225)return respond('pet')
  respond(u<v?'labDesk':'productDesk')
 })
 return n=>{city(n);tower.draw(n,clock.fraction)}
}
// Both signs and vacant pads use the same picker, even with a single product.
function chooseProject(lab){
 const ids=wingProjects(g,lab)
 const paused=researchPaused(g)
 const choices=ids.map(i=>{
  const t=project(g,i),complete=!lab&&t.lv===D.limit(D.productId(i))
  const state=projectActivity(g,i,paused)
  const status=state.running?'在研 · '+remaining(i,'余 '):state.held?stateText(i):complete?'已完成':
   gate(g,i)||(t.lead!==-1?state.text:'开工 '+money(D.cost(g,i)))
  const next=lab?skills[i]+' '+g.skills[i]+(i===4?'%':' 点'):stageCopy(D.productId(i),Math.min(t.lv,D.limit(D.productId(i))-1))[0]
  return B('project '+i,projectIcon(i,40)+'<span class="deskName"><b>'+title(i)+'</b><small>'+(t.lead!==-1?lead(t)+' · ':t.run?'无负责人 · ':'')+next+'</small></span>'+
   '<span class="deskStatus">'+status+((t.run||t.interrupted)?bar(t.p*100,state.held?'gold':'green'):'')+'</span>',
   'deskPick'+(state.held?' blocked':state.running?' working':''))
 }).join('')
 popup(lab?'研究院':'产品工坊','<div class="deskList">'+choices+'</div>')
 dialog.dataset.layer='pick'
}
function operationsReport(){
 const report=D.operations(g)
 popup('项目一览',B('accounts','本周净利　'+shortProfit(report.f.net)+' ›','link')+
  '<div class="departments">'+department(report,false)+department(report,true)+'</div>'+
  (access().publicOpinion?fold('offsite',I('pulse')+'社会反馈',societyRows()):'')+fold('news',I('globe')+'世界动态',feed(4)+B('page 7','全部记录 ›','link')))
 dialog.dataset.layer='report'
}

// Keep the selected team between turns but never write UI state into a save.
const selectedWork=[]
// A filled segment is a shipped stage. The current one shows actual work, even while paused.
// Make the project and its lead separate buttons, including for empty seats.
function stationSlot(i,button){
 return '<div class="stationSlot">'+button+headBtn(i,true)+'</div>'
}
function productStation(i,selected){
 const id=D.productId(i),t=g.lines[id],[name,,,,,steps]=products[id],done=t.lv===steps.length
 const blocked=t.run&&researchPaused(g)?'暂停 · 缺算力':t.wait?shortfall(launchCheck(g,i)):!done&&!t.run?gate(g,i):''
 const chipStatus=D.isChip(id)&&done?['委托代工','推理费 −25%','实验周费 −20%',g.fabPaused?'已停产':'+'+D.capacity.production(g).output+' 卡 / 周'][id-D.PRODUCT.CHIP]:''
 const status=chipStatus|| (done?(name===steps.at(-1)[0]?'已完成':'◆ '+steps.at(-1)[0]):blocked?blocked.replace('需要','需').replace('缺少','缺'):
  t.wait?'等待复工':t.run?(t.stop?'将暂停':'研发中')+' · '+remaining(i):
  t.lv?'待续研':D.recentProduct(g,id)?'新方向':'待开发')
 const progress=steps.map((_,k)=>{
  const current=k===t.lv&&(t.run||t.interrupted)
  const fill=k<t.lv?100:current?Math.floor(t.p*100):0
  return '<i class="'+(current?'current':'')+'" '+(current?'data-job="'+i+'" ':'')+'style="--fill:'+fill+'%"></i>'
 }).join('')
 return '<button class="productTile '+(blocked?'waiting':done?'finished':t.run?'working':'')+
  '" data-do="selectWork '+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+name+'，完成 '+t.lv+' 个阶段，'+status+'">'+
  projectIcon(i,26)+'<b>'+name+'</b><small>'+status+'</small><span class="tileProgress">'+progress+'</span></button>'
}
// Level counts completed stages. The next stage is visible for planning.
function knownStep(id,k){
 const t=g.lines[id]
 return !!t&&(k<t.lv||k===t.lv&&k<D.limit(id)&&D.discovered(g,id)&&
  (!k||t.run||!D.missingProjects(g,id,k).length))
}
function visibleStep(id,k){return devMode||knownStep(id,k)}
// Follow locked junctions back to a step the player can actually see.
function nextInputs(id){
 const found=new Map(),visited=new Set()
 function visit(p){
  if(visited.has(p.key)||p.k<lv(g,p.id))return
  visited.add(p.key)
  if(visibleStep(p.id,p.k))found.set(p.key,p)
  else D.requires(p.id,p.k).forEach(visit)
 }
 D.missingProjects(g,id).forEach(visit)
 return [...found.values()]
}
function visibleRule(i,rule){
 if(devMode||!rule||i<D.labCount)return rule
 const id=D.productId(i)
 if(!D.missingProjects(g,id).length)return rule
 const inputs=nextInputs(id)
 return inputs.length?'先研发'+inputs.map(p=>p.name).join('、'):'尚未发现所需技术'
}
function gate(state,i,relative){return visibleRule(i,D.gate(state,i,relative))}
function launchCheck(state,i,a){
 const check=D.launchCheck(state,i,a)
 const rule=visibleRule(i,check.rule)
 return rule===check.rule?check:{...check,rule,reason:rule}
}
function stageCopy(id,k){
 if(!visibleStep(id,k))return ['后续研发','需要其他产品的技术。']
 const node=D.step(id,k)
 if(devMode)return [node.name,node.lore]
 if(node.deps.some(key=>!knownStep(D.owner[key].id,D.owner[key].k)))return [node.name,'已有同行推出同类产品。']
 // Describe the invention without narrating either outcome.
 const brief={
  W1:'从接单到分配商品，整条供应链都交给 AI 调度。',
  W2:'履行联邦防务合同，决定谁有权指挥星核。',
  W3:'通过脑机接口，人们可以互相分享记忆和感受。',
  W4:'让上传的意识在虚拟世界里生活。',
  W5:'用数字分身延续一个人的记忆和性格。',
  W6:'让第一批移民在火星安家，建立永久聚居地。'
 }
 return [node.name,brief[node.key]||node.lore]
}
function productPath(id){
 const t=g.lines[id]
 if(D.limit(id)===1)return ''
 return '<div class="productPath" role="group" aria-label="研发阶段" style="--steps:'+D.limit(id)+'">'+products[id][5].map(([name],k)=>{
  if(!visibleStep(id,k))return B('','<i></i>','sealed','完成前置研发后才能查看','尚未发现')
  const done=k<t.lv,current=k===t.lv
  const state=done?'已完成':current?t.run?'研发中':t.wait?'等待续研':'下一阶段':'未解锁'
  return B('route '+id+' '+k,'<i>'+(done?'✓':current?'◆':k+1)+'</i><span>'+(current?'第 '+(k+1)+' 阶段':name)+'</span>',
   done?'shipped':current?'upcoming':'',false,name+' · '+state+'，查看路线')
 }).join('')+'</div>'
}
function comboButton(id){
 if(id!=null)return ''
 return B('combos','✦ 研发图谱 ›','ghost')
}
function productDestination(id){
 if(!visibleStep(id,0))return
 if(D.discovered(g,id)){
  selectedWork[2]=D.productJob(id)
  return respond('page',2)
 }
 const need=D.paths[id].map(([k,n])=>B('project '+k,skills[k]+'　'+g.skills[k]+' / '+n+' ›','btn wide gap')).join('')
 popup(products[id][0]+' · 研发条件',projectLinks(id,0)+need)

}
// Keep the live product on the left, the next release on the right.
function productOffice(i,line){
 const id=D.productId(i),t=g.lines[id],[name,m]=products[id]
 const finished=t.lv===D.limit(id)
 const preview=finished||devMode&&t.lv===D.limit(id)-1&&!t.run&&!t.wait
 const room='<div class="productArt">'+(preview?futureCanvas(id):roomView(i))+'</div>'
 const market=D.isChip(id)?chip('内部研发','blue'):D.isWorld(id)?chip('文明级项目','gold'):access().industry&&access().market(m)?B('sector '+m,markets[m][0]+'市场 · 公司用户 '+headcount(D.audience.count(g.markets[m],m))+' ›','link'):''
 const identity='<h2>'+appArt(id,32)+name+'</h2>'+comboButton(id)
 const header=pair(identity,headBtn(i),'productHeadline')
 const ledger=B('ledger '+i,D.isChip(id)?'项目账单 ›':line.net||t.lv?'<span>周净利</span>'+shortProfit(line.net)+' ›':'项目账单 ›','lineProfit')

 const actions=t.lv&&!D.nonCommercial(id)?priceLink(id,line.pressure)+pilotLink(id):''
 const refer=t.referral
 const referral=refer?.through>=g.week?label(refer.name+'推荐 · 获客 +'+refer.boost+'% · 余 '+(refer.through-g.week+1)+' 周','green'):''
 return '<div class="workScene">'+header+room+
  '<div class="lineBusiness">'+ledger+actions+'</div>'+
  '<div class="lineNews">'+leadWish(i)+market+premiereStatus(id)+productOrigin(id)+projectDealLink(i)+referral+'</div></div>'
}

// Make the next useful action the primary button. Never spend money or
// change a research assignment until the player confirms in the usual dialog.
function productBarrier(i,check){
 const id=D.productId(i),t=g.lines[id]
 const fix=(act,name)=>B(act,name+' ›','primary')
 const notice=(icon,text,action)=>'<div class="workHold">'+icon+'<div>'+text+'</div>'+action+'</div>'
 if(check.rule){
  const parent=nextInputs(id)[0]
  if(parent)return notice(appArt(parent.id,36),check.rule,fix('destination '+parent.id,'查看前置'))
  if(D.missingProjects(g,id).length)return notice(art('flask',30),check.rule,fix('combos','研发图谱'))
  const gaps=D.productNeeds(g,id).filter(([k,n])=>g.skills[k]<n)
  if(!gaps.length)return notice(art('flask',30),check.rule,fix('page 1 1','去研究院'))
  return gaps.map(([k,n])=>{
   const name=skills[k],lab=g.labs[k]
   const status=lab.run?remaining(k, '研究中 · 还需 '):lab.wait?'研究暂停':''
   const number='<small>'+g.skills[k]+' / '+n+'</small>'
   const progress='<span class="needMeter"><i style="width:'+100*g.skills[k]/n+'%"></i></span>'
   return notice(projectIcon(k,36),'<b>'+name+'还差 '+round(n-g.skills[k])+' 点</b>'+number+
    (status?'<small class="labStatus">'+status+'</small>':progress),
    fix('project '+k,lab.run||lab.wait?'查看研究':'去研究院'))
  }).join('')
 }
 if(check.minimum)return notice(art('people',28),check.minimum,fix('project '+i,'调整配置'))
 const missing=[[check.people,'people','还缺 '+check.people+' 人','shop 1','招聘工程师'],
  [check.cards,'chip','还缺 '+check.cards+' 张算力卡','shop 2','租卡或自建'],
  [check.cash,'cash','还缺 '+money(check.cash),'shop 0','查看资金']].filter(([amount])=>amount)
 if(missing.length)return missing.map(([,icon,text,act,name])=>notice(art(icon,28),text,fix(act,name))).join('')
 if(check.reserve)return notice(art('child',28),check.reserve,fix('plan','调整授权'))
 return notice(art('parcel',28),t.interrupted?'下周自动复工':'下周自动续研',fix('project '+i,'项目配置'))
}
function workResources(i,line,check){
 const t=project(g,i),limit=D.requirements(g,i)
 const amount=(key,text)=>'<span>'+art(key,19)+text+'</span>'
 const {team,cards,ai}=t.wait?restartLoad(i,check):t.run?
  {team:crewCount(line),cards:line.cards,ai:line.bots&&!line.human}:
  {team:limit.h+' 岗',cards:limit.c}
 const fee=t.interrupted?'':amount('cash',t.run?dollars(D.weekly(g,i))+'/周':dollars(D.cost(g,i)))
 const caption=t.run?'研发占用':t.interrupted?'复工需要':t.wait?'续研需要':'最低配置'
 return B('project '+i,'<small>'+caption+'</small>'+amount(ai?'child':'people',team)+amount('chip',cards+' 卡')+fee+I('chevron'),'workResources')
}
function productBench(i,line){
 const id=D.productId(i),t=g.lines[id],steps=products[id][5],done=t.lv===steps.length
 const j=Math.min(t.lv,steps.length-1),[stage,story]=stageCopy(id,j)
 const check=!done&&!t.run&&(t.wait||gate(g,i))?launchCheck(g,i):null
 const duration=t.run?remaining(i, '还需 '):!check&&!done?'预计 '+workTime(D.workWeeks(g,i)):''
 const paused=t.run&&researchPaused(g)
 const tag=done?'已完成':paused?'暂停':t.run?'研发中':check?.reason?'研发受阻':t.wait?'待复工':t.lv?'已暂停':'待开发'
 const state=label(tag,paused?'gold':done||t.run?'green':check?.reason?'gold':'muted')
 const heading=pair('<h3>'+stage+'</h3>'+state,duration?'<strong>'+duration+'</strong>':'','stageHead')
 const progress=t.run||t.interrupted?bar(t.p*100,t.wait||paused?'gold':'green',i):''
 const primary=done&&D.isChip(id)?B('shop 2','算力中心 ›','primary grow'):done&&id===D.PRODUCT.ECONOMY?B('civil','文明进度 ›','primary grow'):done&&id===D.PRODUCT.LEGION?commandButton(id):done&&D.isWorld(id)?B('goal',g.stage===3?'决定世界走向 ›':'查看奇点进度 ›','primary grow'):done?commandButton(id)||B('route '+id,'查看研发路线 ›','btn grow'):
  check?productBarrier(i,check):B('project '+i,(t.run?'管理项目':t.lv?'继续研发':'开发产品')+' ›','primary grow')
 const control=renewalButton(i,'link')
 const auto=t.wait&&!t.interrupted?'条件满足后自动续研':t.stop?'本阶段后暂停':'自动续研已开启'
 return '<section class="bench productBench">'+productOffice(i,line)+
  '<div class="workInfo">'+productPath(id)+heading+progress+noteLine(story)+
  projectLinks(id,j)+(visibleStep(id,j)?effects(unlockStats(id,j)):'')+futureStatus(id)+(done?'':workResources(i,line,check))+
  '<div class="workActions">'+primary+'</div>'+
  (control?pair(term('自动续研',auto),control,'routeActions'):'')+'</div></section>'
}
function workbench(lab){
 const ids=wingProjects(g,lab)
 const i=ids.includes(selectedWork[page])?selectedWork[page]:
  ids.find(k=>project(g,k).wait)??ids.find(k=>project(g,k).run)??ids[0]
 selectedWork[page]=i
 const t=project(g,i),report=D.operations(g).lines[i]
 if(!lab){
  const picker=productPicker(ids,i)
  return picker?'<div class="productWorkspace">'+picker+productBench(i,report)+'</div>':productBench(i,report)
 }
 const paused=researchPaused(g)
 const choices=ids.map(k=>{
  const job=project(g,k)
  const tag=job.wait?'受阻':k===4?(job.run?'维护中':'待配置'):g.skills[k]>=100?'已完成':job.paused||job.run&&paused?'暂停':job.run?remaining(k,'余 '):gate(g,k)?'受阻':'待启动'
  return stationSlot(k,'<button class="station '+(job.wait||job.run&&paused?'waiting':'')+'" data-do="selectWork '+k+'" aria-pressed="'+(k===i)+'">'+
   '<b>'+projectIcon(k,24)+(k===4?'安全':skills[k])+'</b><em>'+(k===4?job.run?job.h+' 岗':'—':g.skills[k]>=100?'✓':job.run||job.interrupted?Math.floor(job.p*100)+'%':'—')+'</em><small>'+tag+'</small>'+
   (k!==4&&(job.run||job.interrupted)?bar(job.p*100,job.wait||paused?'gold':'green',k):'')+'</button>')
 }).join('')
 const picker='<div class="stationPicker topics">'+choices+'</div>'
 if(i===4)return picker+'<section class="bench"><div class="workScene"><h2>AI 安全团队</h2>'+roomView(i)+headBtn(i)+'</div><div class="workInfo">'+noteLine('持续投入岗位和算力，对齐度会逐周接近稳定值。')+safetyEffects()+(t.wait?hint(stateText(4)):'')+'<div class="workActions">'+B('project 4','调整安全投入 ›','primary wide gap')+'</div></div></section>'
 const why=t.wait?stateText(i):!t.run?gate(g,i):''
 const current=t.run?(paused?'缺算力':remaining(i, '还需 ')):why||(t.paused?'已暂停':'待启动')
 const action=g.skills[i]>=100?'查看项目':t.wait?why?'查看原因':'项目配置':t.run?'管理团队':why?'查看条件':t.interrupted?'恢复研究':'启动研究'
 const clue=researchLead(i),used=allocation(g).used[i]
 const experiment=t.run||t.interrupted
 const plan=t.stop?'本轮后停止':'持续至 '+(t.target||100)+' 点'
 const details=g.skills[i]>=100?noteLine('该方向已达上限，可调任负责人。'):
  effects([info('当前能力',skills[i]+' '+g.skills[i]),experiment&&info('本轮进度',Math.floor(t.p*100)+'%'),
   info('预计成功率',D.odds(g,i)+'%'),t.run&&info('研发占用',crewCount(used)+' · '+used.cards+' 卡'),
   (experiment||t.wait)&&info('研究计划',plan),!experiment&&!t.wait&&info('最低配置',D.requirements(g,i).h+' 岗 · '+D.requirements(g,i).c+' 卡')])
 return picker+'<section class="bench"><div class="workScene">'+
  pair('<h2>'+title(i)+'</h2>',label(current,why?'gold':'muted'))+
  B('project '+i,roomView(i),'zoomRoom',false,'查看'+title(i)+'工位和资源')+
  (t.run||t.interrupted?bar(t.p*100,why?'gold':'green',i):'')+
  pair(headBtn(i),B('ledger '+i,report.cost?'周投入 '+dollars(report.cost)+' ›':'项目账单 ›','link'),'crew')+'</div>'+
  '<div class="workInfo"><h3>'+D.research[i][0]+'</h3>'+details+leadExperience(i)+
  projectDealLink(i)+(clue?'<div class="clues">'+clue+'</div>':'')+
  (t.wait?noteLine('资源已归还，满足条件后自动复工。'):'')+
  '<div class="flex gap workActions">'+B('project '+i,action+' ›','primary grow')+'</div></div></section>'
}

function commandButton(id){
 if(!lv(g,id)||![D.PRODUCT.DEFENSE,D.PRODUCT.LEGION].includes(id))return ''
 return B('defense','国家防务 · '+(g.civil?.defense||0)+'% ›','primary grow powerAction')
}
function socialImpact(social){
 const med=lv(g,D.PRODUCT.MEDICINE)
 return (med>=2?row(med<5?'精准治疗':term('延寿覆盖'),headcount(D.audience.people(2,D.patients(g,social)))):'')+
  (lv(g,D.PRODUCT.HIVE)?row(term('教团信徒'),headcount(D.audience.people(0,D.faithful(g)))):'')
}
function futureStatus(id){
 const level=lv(g,id)
 let body=''
 if(id===D.PRODUCT.CHAT&&level>=2)body='其他行业获客 +'+D.referrals(g)+'%'+(lv(g,D.PRODUCT.PARTNER)&&owns(g,D.MARKET.INFORMATION)?' · 竞品获客 −30%':'')
 if(id===D.PRODUCT.TUTOR&&level>=1){
  const aim=D.intent(g)
  body=term('认同学生','认同 AI 的学生')+' '+headcount(D.audience.people(1,D.pupils(g)))
  if(level===D.limit(id))body+=' · '+belief(aim)+' · '+['实验速度 +','失业冲击 −','全线获客 +'][aim]+D.teaching(g,aim)+'%'
 }
 if(id===D.PRODUCT.MEDICINE&&level>=2)body=products[id][5][level-1][0]+' · '+headcount(D.audience.people(2,D.patients(g)))
 if(id===D.PRODUCT.SCIENCE&&level>=5)body='火星 '+headcount(D.colonists(g))+' 人 · '+D.supplyWeeks(g)+' 周后移民 +'+headcount(D.arrivals(g))+' 人'
 if(id===D.PRODUCT.HIVE&&level)body=term('教团信徒')+' '+headcount(D.audience.people(0,D.faithful(g)))+'　游说 +'+D.influence(g)+' 点 / 周'
 if(id===D.PRODUCT.LEGION&&level)body='指挥权交接 · '+(g.civil?.defense||0)+'%'
 return body?'<div class="powerReadout">'+body+'</div>':''
}
