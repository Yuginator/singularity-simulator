// The floor is the normal play surface. Financial and scheduling detail stays
// available as a separate, explicit view without changing the weekly simulation.
function headquarters(){
 const {f}=D.operations(g)
 const target=[30,60,90,100][g.stage]
 const ready=g.skills.slice(0,4).filter(n=>n>=target).length
 const objective=g.stage<3?'迈向 '+stages[g.stage+1]+'　'+ready+'/4':'主导市场　'+D.dominates(g)+'/4'
 const alert=allocation(g).cards<0?['shop 2','算力不足']:g.cash<40&&f.net<0?['shop 0','资金告急']:null
 function place(action,id,name,small,style){
  return B(action,'<b>'+I(id)+name+'</b>'+(small?'<small>'+small+'</small>':''),'pin '+style)
 }
 function wing(lab){
  const list=lab?g.labs:D.catalog(g).map(i=>g.lines[i])
  const running=list.filter(t=>t.run)
  const paused=list.filter(t=>t.wait)
  const first=(paused[0]||running[0])
  const i=first?all(g).indexOf(first):lab?0:5
  const meter=running.length===1?'<progress aria-label="研发进度" value="'+first.p+'" max="1"></progress>':''
  const progress=paused.length?label(paused.length+' 项受阻','gold'):running.length?
   (running.length===1?title(i)+' · '+D.eta(g,i)+' 周':running.length+' 项在研')+meter:''
  return place(lab?'labDesk':'productDesk',lab?'lab':'box',lab?'研究院':'产品工坊',
   progress||(!lab&&list.some(t=>t.lv)?'运营中':lab?'选择课题':'开发产品'),lab?'labPin':'productPin')
 }
 const board=g.team.length?'董事会':'招募合伙人'
 const trialLink=!storageOK?'<span class="saveWarning" role="alert">无法保存进度，请检查浏览器存储权限</span>':trial>0?'<a class="trialTag" href="./">试玩存档 · 返回正式局 ›</a>':''
 const story=g.log.find(([w,k])=>w>=g.week-2&&['授权','新品','首发','突破','失败','升级','上线','主导','市场','议会','自主','世界','融资','回购','教团','军团'].includes(k))
 const news=story?moneyInText(preferenceText(story[2]),dollars):''
 return '<section class="skyline" aria-label="公司总部">'+
  '<div class="worldTools">'+B('goal',I('goal')+objective,'skyLink')+
  (g.stage?B('plan',I('mind')+(D.autonomous(g)?D.priorities[g.plan.focus]:'自主经营'),'skyLink'):'')+
  (alert?B(alert[0],alert[1],'skyLink risk'):'')+'</div>'+
  '<div class="tower"><canvas id="tower" aria-label="星核与创业团队的办公室"></canvas>'+
   wing(true)+wing(false)+place('boardDesk','team',board,'','teamPin')+
   place('accounts','pulse','周净利',shortProfit(f.net),'financePin')+
   B('pet','<span>'+g.name+' · '+stages[g.stage]+'</span>','starTouch',false,'摸摸'+g.name)+
   B('shop 2','<span>机房 ＋</span>','rackTouch',false,'机房 · 扩充算力')+
   '<span class="stationHint" hidden></span>'+
  '</div>'+
  '<div class="worldTools rightTools">'+B('report',I('log')+'项目一览','skyLink')+
  B('page 5',term('对齐度')+' '+g.skills[4]+'%　'+term('人类控制权','控制权')+' '+g.control+'%','skyLink trust')+'</div>'+
  '<div class="hello">'+B('pet','<b>'+g.name+'</b><span>'+moneyInText(g.speech,dollars)+'</span>','speech')+'</div>'+
  (news?B('page 7',I('pulse')+news,'dispatchNews'):'')+trialLink+'</section>'
}
function mountTower(){
 const canvas=$('tower'),tower=drawTower(canvas,g)
 const hint=canvas.parentElement.querySelector('.stationHint')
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
  hint.textContent=[title(desk.i),t.lead!==-1?lead(t):'暂无负责人',t.lv===5&&desk.i>=5?'已完成':stateText(desk.i)].join(' · ')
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
function operationsReport(){
 const report=D.operations(g),a=allocation(g)
 popup('项目一览',B('accounts','本周净利　'+shortProfit(report.f.net)+' ›','link')+
  '<div class="departments">'+department(report,a,false)+department(report,a,true)+'</div>'+
  fold('offsite',I('pulse')+'社会反馈',societyRows())+fold('news',I('globe')+'世界动态',feed(4)+B('page 7','全部记录 ›','link')))
 dialog.dataset.layer='report'
}

// Keep the selected team between turns but never write UI state into a save.
const selectedWork=[]
function workbench(lab){
 const ids=lab?[0,1,2,3,4]:D.catalog(g).map(id=>id+5)
 const i=ids.includes(selectedWork[page])?selectedWork[page]:
  ids.find(k=>project(g,k).wait)??ids.find(k=>project(g,k).run)??ids[0]
 selectedWork[page]=i
 const id=i-5,t=project(g,i),report=D.operations(g).lines[i]
 const choices=ids.map(k=>{
  const job=project(g,k)
  const icon=lab?I(skillIcons[k]):appArt(k-5,26)
  const tag=!lab&&job.lv===5?'◆ '+products[k-5][5][4][0]:job.wait?'受阻':job.run?'余 '+D.eta(g,k)+' 周':lab?g.skills[k]+(k===4?'%':' 点'):job.lv?job.lv+'/5':D.recentProduct(g,k-5)?'新方向':'待开发'
  return '<button class="station '+(job.wait?'waiting':!lab&&job.lv===5?'finished':'')+'" data-do="selectWork '+k+'" aria-pressed="'+(k===i)+'">'+
   icon+'<b>'+(lab?skills[k]:title(k))+'</b><small>'+tag+'</small>'+
   (job.run||job.interrupted?bar(job.p*100,job.wait?'gold':'green'):'')+'</button>'
 }).join('')
 const selector=ids.length>1?'<div class="stationPicker '+(lab?'topics':'apps')+'">'+choices+'</div>':''
 const j=Math.min(t.lv,4),routeInfo=lab?null:products[id][5][j]
 const complete=!lab&&t.lv===5
 const why=t.wait?stateText(i):!t.run&&!complete?gate(g,i):''
 const current=t.run?(allocation(g).cards<0?'缺算力':(t.stop?'阶段后暂停 · ':'')+'还需 '+D.eta(g,i)+' 周'):why|| (complete?'已完成':D.eta(g,i)+' 周')
 const action=complete?'查看路线':t.wait?'查看阻碍':t.run?'项目调度':why?'查看条件':lab?'启动实验':t.lv?'继续研发':'开发产品'
 const next=complete&&(id===5||id===7)?commandButton(id):B(complete?'route '+id:'project '+i,action+' ›','primary grow')
 const focus=lab?D.research[i][0]:routeInfo[0]
 const effect=lab?researchEffects(i):unlockStats(id,j)
 const clue=lab?researchLead(i):productGaps(id)
 const stats=lab?'周投入 '+dollars(report.cost):'周净利 '+shortProfit(report.net)
 const ad=!lab&&t.lv?B('ad '+id,t.ad?'营销余 '+t.ad.left+' 周':'营销','btn'):''
 const meta=lab?D.research[i][2].replace('推理开销',term('推理费')):routeInfo[1]
 return selector+'<section class="bench"><div class="workScene">'+
  pair('<h2>'+title(i)+'</h2>',label(current,why?'gold':'muted'))+
  B('project '+i,!lab&&id>=2&&j===4?futureCanvas(id):roomView(i),'zoomRoom',false,'查看'+title(i)+(complete?'路线':'工位和资源'))+
  (t.run||t.interrupted?bar(t.p*100,why?'gold':'green'):'')+
  pair(headBtn(i),B('ledger '+i,stats+' ›','link'),'crew')+'</div>'+
  '<div class="workInfo">'+(lab?'':nodes(id)+productOrigin(id))+
  '<h3>'+focus+'</h3>'+noteLine(meta)+
  effects([...effect,lab&&info('成功率',D.odds(g,i)+'%')])+
  (!lab?futureStatus(id):'')+
  (clue?'<div class="clues">'+clue+'</div>':'')+
  (t.wait?noteLine('资源已释放，条件满足后自动继续。'):'')+
  '<div class="flex gap workActions">'+next+ad+'</div>'+
  (lab||complete&&id!==5&&id!==7?'':pair(B('route '+id,complete?'完整路线 ›':'终点 · '+products[id][5][4][0]+' ›','link'),renewalButton(i,'ghost compact'),'gap'))+'</div></section>'
}

function commandButton(id){
 if(lv(g,id)!==5||![5,7].includes(id))return ''
 const caption=id===5?'直接立法':'调遣军团 · '+D.brigades(g)+' 支待命'
 return B('powers '+id,caption+' ›','primary grow powerAction')
}
function socialImpact(){
 const med=lv(g,3)
 return (med>=3?row(med===3?'绝症治疗':term('延寿覆盖'),D.patients(g)+' 人 / 万人'):'')+
  (lv(g,6)===5?row(term('教团信徒'),D.faithful(g)+' 人 / 万人'):'')+
  (lv(g,7)===5?row(term('直属军团'),D.brigades(g)+' 支待命'):'')
}
function futureStatus(id){
 const level=lv(g,id)
 let body=''
 if(id===3&&level>=3)body=['绝症治疗','延寿至 150 岁','接受永生治疗'][level-3]+' · 每万人中 '+D.patients(g)+' 人'
 if(level===5){
  if(id===2)body=g.team.length?term('蜂巢心智')+' · 共享能力'+ratings(D.sharedSkills(g,g.team[0])):'招募合伙人后共享能力'
  if(id===5)body=D.decreeWait(g)?'还需 '+D.decreeWait(g)+' 周才能直接立法':'你现在可以改写一条法律'
  if(id===6)body=term('教团信徒')+' '+D.faithful(g)+' 人 / 万人　游说 +'+D.influence(g)+' 点 / 周'
  if(id===7)body='驻军 '+g.markets.filter(m=>m.garrison).length+' 城 · '+(3-(g.lines[7].weeks||0)%3)+' 周后增编'
 }
 return body?'<div class="powerReadout">'+body+'</div>':''
}
function powerPanel(id){
 if(lv(g,id)!==5)return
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
    return order('decree '+i,(repeal?'废止':'颁布')+'《'+name+'》','tower','',repeal?repealStats[i]:billStats[i],0,wait?'还需 '+wait+' 周':'')
   }).join(''))
 }
}
