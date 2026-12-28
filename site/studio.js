// The floor is the normal play surface. Financial and scheduling detail stays
// available as a separate, explicit view without changing the weekly simulation.
function industryPanel(){
 const list=modelStandings(),me=list.find(entry=>entry.i===-1)
 const gap=round(list[0].power-me.power)
 const lead=round(me.power-list[1].power)
 const margin=gap?'落后 '+gap+' 分':lead?'领先 '+lead+' 分':'并列第一'
 const head=art('r0',18)+'<b>模型 #'+me.rank+'</b><span>'+margin+'</span>'+
  '<strong>主导 '+D.dominates(g)+' 个市场</strong>'
 const rankRows=list.map(({i,rank,name,power})=>
  '<span class="standing'+(i<0?' mine':'')+'"><small>'+rank+'</small>'+art('r'+(i+1),17)+
  '<span>'+(i<0?g.name:name)+'</span><b>'+power+'</b></span>').join('')
 const shares=g.markets.map((m,i)=>B('sector '+i,
  '<span>'+markets[i][0]+'</span><i><em style="width:'+m.share+'%"></em></i><b>'+m.share+'%</b>'+
  '<small class="'+profitTone(m.delta)+'">'+(m.delta?signed(m.delta):'—')+'</small>',
  'hqShare'+(owns(g,i)?' dominant':''),false,markets[i][0]+'市场份额 '+m.share+'%，本周变化 '+signed(m.delta)+' 个百分点')).join('')
 const open=folds.get('industry')??matchMedia('(min-width: 1280px) and (min-aspect-ratio: 161/100) and (min-height: 720px)').matches
 return '<details class="industry" data-fold="industry"'+(open?' open':'')+'><summary>'+head+'</summary>'+
  '<div class="industryBody">'+B('ranking','<span class="hqCaption">全球模型榜 <small>能力分 ›</small></span>'+rankRows,'hqRanks')+
  '<div class="hqCaption">市场份额 <small>周变化 · 百分点</small></div>'+shares+'</div></details>'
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
   const caption=g.candidates[k][0]+' · 满意度 '+value+' · '+D.mood(value)[1]+(chance?' · 季末离职概率 '+chance+'%':'')
   return B('profile '+k,portrait(k,25)+(chance?'<i>!</i>':'')+'<small>'+value+'</small>','seat '+moodClass(value)+(chance?' atRisk':''),false,caption)
  }).join('')+
  Array.from({length:free},(_,j)=>B('pool','＋','seat free',false,'招募合伙人 · 空位 '+(j+1))).join('')
 return '<div class="boardDock">'+title+'<div class="seatRow">'+seats+'</div></div>'
}
function headquarters(){
 const {f}=D.operations(g)
 const target=[30,60,90,100][g.stage]
 const ready=g.skills.slice(0,4).filter(n=>n>=target).length
 const objective=g.end==='won'?'大胜 · '+(D.endings[g.ending]?.[0]||'奇点'):D.canHandover(g)?'接管世界 ›':g.stage<3?'迈向 '+stages[g.stage+1]+'　'+ready+'/4':'结局进度　'+Math.max(...D.endings.map((_,i)=>D.endingProgress(g,i)))+'/'+(3*D.maxLevel)
 const alert=D.halted(g)?['project 4','行业停研 · 对齐研究']:allocation(g).cards<0?['shop 2','算力不足']:g.cash<40&&f.net<0?['shop 0','资金告急']:null
 function place(action,id,name,small,style){
  return B(action,'<b>'+I(id)+name+'</b>'+(small?'<small>'+small+'</small>':''),'pin '+style)
 }
 function wing(lab){
  const action=lab?'labDesk':'productDesk'
  const name=lab?'研究院':'产品工坊'
  const icon=lab?'flask':'parcel'
  return B(action,art(icon,21)+name,'wingSign '+(lab?'labPin':'productPin'))
 }
 const supplies=[['people',robots(g)?'AI 员工':'招聘人才'],['chip','扩建机房'],['data','购买数据']]
 const supplyBar='<div class="supplies" role="group" aria-label="公司资源">'+supplies.map(([icon,name],j)=>
  B('shop '+(j+1),art(icon,25)+'<i aria-hidden="true">+</i>','supply',false,name)).join('')+'</div>'
 const trialLink=!storageOK?'<span class="saveWarning" role="alert">无法保存进度，请检查浏览器存储权限</span>':trial>0?'<a class="trialTag" href="./">'+trialTitle+' · 返回正式局 ›</a>':''
 const story=g.log.find(([w,k])=>w>=g.week-2&&['组合','授权','新品','首发','突破','失败','升级','上线','主导','市场','议会','自主','世界','融资','回购','教团','军团'].includes(k))
 const news=story?moneyInText(preferenceText(story[2]),dollars):''
 return '<section class="skyline" aria-label="公司总部">'+
  '<div class="worldTools">'+B('goal',I('goal')+objective,'skyLink')+
  (g.stage?B('plan',I('mind')+(D.autonomous(g)?D.priorities[g.plan.focus]:'自主经营'),'skyLink'):'')+
  (alert?B(alert[0],alert[1],'skyLink risk'):'')+'</div>'+
  '<div class="tower"><canvas id="tower" aria-label="星核与创业团队的办公室"></canvas>'+
   wing(true)+wing(false)+boardSeats()+
   place('accounts','pulse','周净利',shortProfit(f.net),'financePin')+
   B('pet','<span>'+g.name+' · '+stages[g.stage]+'</span>','starTouch',false,'摸摸'+g.name)+
   supplyBar+
   '<span class="stationHint" hidden></span>'+
  '</div>'+
  '<div class="worldTools rightTools">'+B('report',I('log')+'项目一览','skyLink')+
  B('page 5',term('对齐度')+' '+g.skills[4]+'%　'+term('人类控制权','控制权')+' '+g.control+'%','skyLink trust')+'</div>'+
  industryPanel()+
  '<div class="hello">'+B('pet','<b>'+g.name+'</b><span>'+moneyInText(g.speech,dollars)+'</span>','speech')+'</div>'+
  (news?B('page 7',I('pulse')+news,'dispatchNews'):'')+trialLink+'</section>'
}
function mountTower(){
 const canvas=$('tower'),tower=drawTower(canvas,g)
 const hint=canvas.parentElement.querySelector('.stationHint')
 for(const {x,y,i,lab,compact} of tower.plots){
  const button=document.createElement('button')
  const empty=i===null
  button.className='plotHit'+(compact?' dense':'')+(empty?' vacant':'')
  button.dataset.do=empty?(lab?'labDesk':'productDesk'):'project '+i
  button.style.left=x*100/544+'%'
  button.style.top=(y-(empty?7:21))*100/338+'%'
  const t=empty?null:project(g,i)
  const caption=empty?(lab?'选择研究课题':'选择产品'):
   [title(i),Math.floor(t.p*100)+'%',stateText(i,'还需 '),
    t.stop?'阶段后暂停':'',t.lead===-1?'':lead(t)].filter(Boolean).join(' · ')
  button.setAttribute('aria-label',caption)
  button.setAttribute('aria-haspopup','dialog')
  const show=()=>{
   hint.textContent=caption
   const left=button.offsetLeft
   const bounds=canvas.parentElement.getBoundingClientRect()
   const half=hint.offsetWidth/2+5
   hint.style.left=Math.min(innerWidth-half-bounds.left,Math.max(half-bounds.left,left))+'px'
   hint.style.top=button.offsetTop-button.offsetHeight/2-4+'px'
  }
  const hide=()=>hint.hidden=true
  button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hint.hidden=false;show()}})
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible')){hint.hidden=false;show()}})
  button.addEventListener('pointerleave',hide)
  button.addEventListener('blur',hide)
  button.addEventListener('click',hide)
  canvas.parentElement.append(button)
 }
 function locate(event){
  const rect=canvas.getBoundingClientRect()
  const x=(event.clientX-rect.left)*canvas.width/rect.width
  const y=(event.clientY-rect.top)*canvas.height/rect.height
  const desk=tower.points.find(pt=>Math.abs(x-pt.x)<13&&Math.abs(y-pt.y)<15)
  return {desk,x,y}
 }
 canvas.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch')return
  const {desk}=locate(event)
  hint.hidden=!desk
  if(!desk)return
  const t=project(g,desk.i)
  hint.textContent=[title(desk.i),t.lead!==-1?lead(t):'暂无负责人',t.lv===D.maxLevel&&desk.i>=5?'已完成':stateText(desk.i)].join(' · ')
  hint.style.left='clamp(110px,'+desk.x*100/canvas.width+'%,calc(100% - 110px))'
  hint.style.top=(desk.y-14)*100/338+'%'
 })
 canvas.addEventListener('pointerleave',()=>hint.hidden=true)
 canvas.addEventListener('click',event=>{
  const {x,y,desk}=locate(event)
  if(desk)return respond('project',desk.i)
  const u=(y-78+(x-272)/2)/2,v=y-78-u
  if(Math.max(u,v)>130||Math.min(u,v)<-22)return
  if(Math.max(u,v)<38)return respond('shop',2)
  if(Math.min(u,v)>72)return respond('accounts')
  if(Math.min(u,v)>40&&Math.max(u,v)>80)return respond('boardDesk')
  if(Math.abs(x-272)<52&&y<225)return respond('pet')
  respond(u<v?'labDesk':'productDesk')
 })
 return tower.draw
}
// Both signs and vacant pads use the same picker, even with a single product.
function chooseProject(lab){
 const ids=wingProjects(g,lab)
 const choices=ids.map(i=>{
  const t=project(g,i),complete=!lab&&t.lv===D.maxLevel
  const status=t.wait||t.run?stateText(i,'还需 '):
   complete?'已完成':gate(g,i)||('开工 '+money(D.cost(g,i)))
  const next=lab?skills[i]+' '+g.skills[i]+(i===4?'%':' 点'):products[i-5][5][Math.min(t.lv,D.maxLevel-1)][0]
  return B('project '+i,projectIcon(i,40)+'<span class="deskName"><b>'+title(i)+'</b><small>'+next+'</small></span>'+
   '<span class="deskStatus">'+status+((t.run||t.interrupted)?bar(t.p*100,t.wait?'gold':'green'):'')+'</span>',
   'deskPick'+(t.wait?' blocked':t.run?' working':''))
 }).join('')
 popup(lab?'研究院':'产品工坊','<div class="deskList">'+choices+'</div>')
 dialog.dataset.layer='pick'
}
function operationsReport(){
 const report=D.operations(g),a=allocation(g)
 popup('项目一览',B('accounts','本周净利　'+shortProfit(report.f.net)+' ›','link')+
  '<div class="departments">'+department(report,a,false)+department(report,a,true)+'</div>'+
  fold('offsite',I('pulse')+'社会反馈',societyRows())+fold('news',I('globe')+'世界动态',feed(4)+B('page 7','全部记录 ›','link')))
 dialog.dataset.layer='report'
}

// Keep the selected team between turns but never write UI state into a save.
const selectedWork=[]
// A filled segment is a shipped stage. The current one shows actual work, even while paused.
function productStation(i,selected){
 const id=i-5,t=g.lines[id],[name,,,,,steps]=products[id],done=t.lv===steps.length
 const blocked=t.wait?D.block(g,i):!done&&!t.run?gate(g,i):''
 const status=done?'◆ '+steps.at(-1)[0]:blocked?blocked.replace('需要','需').replace('缺少','缺'):
  t.wait?'等待复工':t.run?(t.stop?'将暂停':'研发中')+' · '+D.eta(g,i)+' 周':
  t.lv?'待续研':D.recentProduct(g,id)?'新方向':'待开发'
 const progress=steps.map((_,k)=>{
  const current=k===t.lv&&(t.run||t.interrupted)
  const fill=k<t.lv?100:current?Math.floor(t.p*100):0
  return '<i class="'+(current?'current':'')+'" style="--fill:'+fill+'%"></i>'
 }).join('')
 return '<button class="station productTile '+(blocked?'waiting':done?'finished':t.run?'working':'')+
  '" data-do="selectWork '+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+name+'，完成 '+t.lv+' 个阶段，'+status+'">'+
  '<span class="tileArt" aria-hidden="true">'+futureCanvas(id)+projectIcon(i,24)+'</span>'+
  '<b>'+name+'</b><small>'+status+'</small><span class="tileProgress">'+progress+'</span></button>'
}
function productPath(id){
 const t=g.lines[id]
 return '<div class="productPath" role="group" aria-label="七个研发阶段">'+products[id][5].map(([name],k)=>{
  const done=k<t.lv,current=k===t.lv,final=k===D.maxLevel-1
  const state=done?'已完成':current?t.run?'研发中':t.wait?'等待续研':'下一阶段':'未解锁'
  return B('route '+id+' '+k,'<i>'+(done?'✓':final?'◆':k+1)+'</i><span>'+name+'</span>',
   done?'shipped':current?'upcoming':'',false,name+' · '+state+'，查看路线')
 }).join('')+'</div>'
}
function comboButton(id){
 const keys=Object.keys(D.combos).filter(k=>id==null||[D.combos[k][1],D.combos[k][3]].includes(id))
 const active=keys.filter(k=>D.linked(g,k))
 const title=id==null?'产品组合':'相关组合'
 return B('combos'+(id==null?'':' '+id),'<span>✦</span> '+title+'　'+active.length+'/'+keys.length+' ›','comboLink'+(active.length?' lit':''))
}
function comboPanel(id){
 const list=Object.entries(D.combos).filter(([,a])=>id==null||a[1]===id||a[3]===id)
 const item=(i,need)=>{
  const ready=lv(g,i)>=need
  return B('destination '+i,projectIcon(i+5,28)+'<span>'+products[i][0]+'<small>'+products[i][5][need-1][0]+'</small></span>'+
    '<b>'+(ready?'✓':lv(g,i)+'/'+need)+'</b>',ready?'achieved':'')
 }
 const rows=list.map(([key,[name,a,x,b,y,benefit]])=>{
  const active=D.linked(g,key)
  return '<section class="routeGoal '+(active?'complete':'')+'">'+pair('<b>✦ '+name+'</b>',label(active?'已生效':'待解锁',active?'green':'muted'))+
   '<div class="routeProducts pairProducts">'+item(a,x)+'<i>+</i>'+item(b,y)+'</div>'+noteLine(benefit)+'</section>'
 }).join('')
 popup(id==null?'产品组合':products[id][0]+' · 产品组合',noteLine('两项技术都完成后自动生效。点击产品查看研发进度。')+
  '<div class="outcomes">'+rows+'</div>'+(id==null?'':B('combos','全部组合 ›','link wide gap'))+B('goal','查看五种结局 ›','link wide gap'))
}
function productDestination(id){
 if(D.discovered(g,id)){
  selectedWork[2]=id+5
  return respond('page',2)
 }
 const need=D.paths[id].map(([k,n])=>B('project '+k,skills[k]+'　'+g.skills[k]+' / '+n+' ›','btn wide gap')).join('')
 popup(products[id][0]+' · 未发现',hint('满足以下研究条件，或等待其他公司推出同类产品。')+need+B('goal','查看结局 ›','link wide gap'))
}
function productBench(i,line){
 const id=i-5,t=g.lines[id],[name,m,,,,steps]=products[id],done=t.lv===steps.length
 const j=Math.min(t.lv,steps.length-1),[stage,story]=steps[j]
 const market=B('sector '+m,markets[m][0]+'市场 · 公司份额 '+g.markets[m].share+'% ›','link')
 const status=done?'终极能力':t.run?'研发中':t.wait?t.interrupted?'暂停中':'待续研':'下一阶段'
 const why=done||t.run?'':t.wait?D.block(g,i):gate(g,i)
 const duration=done?'':t.run||t.interrupted?'还需 '+D.eta(g,i)+' 周':why?'':'工期 '+workTime(D.workWeeks(g,i))
 const caption=t.wait?why?'查看阻碍':'查看配置':t.run?'项目调度':why?'查看条件':t.lv?'继续研发':'开发产品'
 const primary=done?commandButton(id)||B('route '+id,'查看完整路线 ›','primary grow'):B('project '+i,caption+' ›','primary grow')
 const ad=t.lv?B('ad '+id,t.ad?'营销余 '+t.ad.left+' 周':'营销','btn'):''
 const goal=comboButton(id)
 const control=renewalButton(i,'link')
 const preview=done||j===D.maxLevel-1&&!t.run&&!t.wait
 const media=B('project '+i,preview?futureCanvas(id):roomView(i),'zoomRoom',false,'查看'+name+(done?'路线':'工位和资源'))
 const clue=productGaps(id)
 return '<section class="bench productBench"><div class="workScene">'+pair('<h2>'+name+'</h2>'+goal,market,'productHeadline')+media+
  pair(headBtn(i),B('ledger '+i,'周净利 '+shortProfit(line.net)+' ›','link'),'crew')+'</div>'+
  '<div class="workInfo">'+productPath(id)+productOrigin(id)+
  pair('<h3>'+stage+'</h3>',label(status+(duration?' · <b>'+duration+'</b>':''),t.run?'green':t.wait?'gold':'muted'),'stageHead')+
  (t.run||t.interrupted?bar(t.p*100,t.wait?'gold':'green'):'')+
  noteLine(story)+effects(unlockStats(id,j))+futureStatus(id)+
  (why||t.wait?'<div class="productBlock">'+(clue||why||'下周自动续研')+
    (t.wait?'<small>资源已释放，条件满足后自动继续。</small>':'')+'</div>':'')+
  '<div class="flex workActions">'+primary+ad+'</div>'+
  (control?pair(label(t.stop?'已预约暂停':t.wait?'等待复工':'自动续研',t.stop?'gold':'muted'),control,'routeActions'):'')+'</div></section>'
}
function workbench(lab){
 const ids=wingProjects(g,lab)
 const i=ids.includes(selectedWork[page])?selectedWork[page]:
  ids.find(k=>project(g,k).wait)??ids.find(k=>project(g,k).run)??ids[0]
 selectedWork[page]=i
 const t=project(g,i),report=D.operations(g).lines[i]
 if(!lab){
  const picker=ids.length>1?'<div class="stationPicker apps'+(ids.length<=4?' few':'')+'" style="--lines:'+ids.length+'">'+ids.map(k=>productStation(k,i)).join('')+'</div>':''
  return picker+productBench(i,report)
 }
 const choices=ids.map(k=>{
  const job=project(g,k)
  const tag=job.wait?'受阻':job.run?'余 '+D.eta(g,k)+' 周':g.skills[k]+(k===4?'%':' 点')
  return '<button class="station '+(job.wait?'waiting':'')+'" data-do="selectWork '+k+'" aria-pressed="'+(k===i)+'">'+
   projectIcon(k,26)+'<b>'+skills[k]+'</b><small>'+tag+'</small>'+
   (job.run||job.interrupted?bar(job.p*100,job.wait?'gold':'green'):'')+'</button>'
 }).join('')
 const why=t.wait?stateText(i):!t.run?gate(g,i):''
 const current=t.run?(allocation(g).cards<0?'缺算力':'还需 '+D.eta(g,i)+' 周'):why||D.eta(g,i)+' 周'
 const action=t.wait?why?'查看阻碍':'查看配置':t.run?'项目调度':why?'查看条件':'启动实验'
 const clue=researchLead(i)
 return '<div class="stationPicker topics">'+choices+'</div><section class="bench"><div class="workScene">'+
  pair('<h2>'+title(i)+'</h2>',label(current,why?'gold':'muted'))+
  B('project '+i,roomView(i),'zoomRoom',false,'查看'+title(i)+'工位和资源')+
  (t.run||t.interrupted?bar(t.p*100,why?'gold':'green'):'')+
  pair(headBtn(i),B('ledger '+i,'周投入 '+dollars(report.cost)+' ›','link'),'crew')+'</div>'+
  '<div class="workInfo"><h3>'+D.research[i][0]+'</h3>'+noteLine(D.research[i][2].replace('推理开销',term('推理费')))+
  effects([...researchEffects(i),info('成功率',D.odds(g,i)+'%')])+
  (clue?'<div class="clues">'+clue+'</div>':'')+
  (t.wait?noteLine('资源已释放，条件满足后自动继续。'):'')+
  '<div class="flex gap workActions">'+B('project '+i,action+' ›','primary grow')+'</div></div></section>'
}

function commandButton(id){
 if(lv(g,id)!==D.maxLevel||![5,7].includes(id))return ''
 const caption=id===5?'直接立法':'调遣军团 · '+D.brigades(g)+' 支待命'
 return B('powers '+id,caption+' ›','primary grow powerAction')
}
function socialImpact(){
 const med=lv(g,3)
 return (med>=4?row(med===4?'绝症治疗':term('延寿覆盖'),D.patients(g)+' 人 / 万人'):'')+
  (lv(g,6)>=6?row(term('教团信徒'),D.faithful(g)+' 人 / 万人'):'')+
  (lv(g,7)===D.maxLevel?row(term('直属军团'),D.brigades(g)+' 支待命'):'')
}
function futureStatus(id){
 const level=lv(g,id)
 let body=''
 if(id===0&&level>=6)body='其他行业获客 +'+D.referrals(g)+'%'+(level===7&&owns(g,0)?' · 竞品获客 −30%':'')
 if(id===1&&level===7)body='每 4 周获得 '+Math.floor(g.markets[3].share/10)+' 卡'
 if(id===2&&level>=3){
  const aim=D.intent(g)
  body=term('认同学生')+' '+D.pupils(g)+' 人 / 万人'
  if(level===7)body+=' · '+belief(aim)+' · '+['实验速度 +','失业冲击 −','全线获客 +'][aim]+D.teaching(g,aim)+'%'
 }
 if(id===3&&level>=4)body=['绝症治疗','延寿至 150 岁','停止衰老','人类强化'][level-4]+' · 每万人中 '+D.patients(g)+' 人'
 if(id===4&&level>=6)body='火星 '+D.colonists(g)+' 人 · '+D.supplyWeeks(g)+' 周后移民 +'+D.arrivals(g)+' 人'
 if(id===5&&level===7)body=D.decreeWait(g)?'还需 '+D.decreeWait(g)+' 周才能直接立法':'你现在可以改写一条法律'
 if(id===6&&level>=6)body=term('教团信徒')+' '+D.faithful(g)+' 人 / 万人　游说 +'+D.influence(g)+' 点 / 周'
 if(id===7&&level===7)body='驻军 '+g.markets.filter(m=>m.garrison).length+' 城 · '+(3-(g.lines[7].weeks||0)%3)+' 周后增编'
 return body?'<div class="powerReadout">'+body+'</div>':''
}
function powerPanel(id){
 if(lv(g,id)!==D.maxLevel)return
 if(id===7){
  const orders=markets.map(([name],i)=>{
   const deployed=D.garrisoned(g,i)
   const open=g.lines.some((t,j)=>t.lv&&products[j][1]===i)
   const why=deployed?'已驻军':!open?'尚未进入该市场':!D.brigades(g)?'没有待命军团':''
   const share=g.markets[i].share
   return order('occupy '+i,(deployed?'驻守':'占领')+D.cities[i]+' · '+name,'flag','',
    why?[]:[compare('市场份额',share,round(cap(share+10)),'%')],0,why)
  }).join('')
  popup('私人机械军团',pair(term('直属军团'),D.brigades(g)+' 支待命')+
   noteLine('选一座城市永久驻军。对应行业不再受监管限售或《市场公平法》限制。')+
   effects([bad('每次占领','驻军 1 支 · 支持 −10 · 监管 +8')])+orders)
 }else if(id===5){
  const wait=D.decreeWait(g)
  popup('机器主权',noteLine('每 13 周可直接改写一条法律，公众支持 −8。若议会正在审议这条法律，立即结束表决。')+
   bills.map(([name],i)=>{
    const repeal=D.law(g,i)
    return order('decree '+i,(repeal?'废止':'颁布')+'《'+name+'》','tower','',lawEffects(i,repeal),0,wait?'还需 '+wait+' 周':'')
   }).join(''))
 }
}
