'use strict'
const trialNames=['','agi','asi','discovery','markets','capital','founding','studio','future','plots','singularity','quarter']
const trial=trialNames.indexOf(new URLSearchParams(location.search).get('trial')?.replace(/^god$/,'singularity'))
const saveKey=id=>'adventIV.genesis.1'+(id>0?'.trial'+id+([2,8,10].includes(id)?'.seven':''):'')
const D=IV,$=id=>document.getElementById(id),dialog=$('modal'),key=saveKey(trial)
const {rivals,skills,markets,products,stages,ads,rights,bills,values,motives,round,cap,lv,all,project,allocation,reserved,role,title,gate,owns,post,robots}=D
// A local display preference, shared across saves. Never unlocks a project.
const modeKey='singularity.developer'
let devMode=false
try{devMode=localStorage.getItem(modeKey)==='1'}catch{}
function opening(){
 const company=initialCompany()
 // Simulated weeks precede the player's arrival in a trial company.
 delete company.bulletins
 return company
}
function initialCompany(){
 if(trial===11)return quarterDemo(D)
 if(trial===9){
  const demo=D.fresh(41)
  Object.assign(demo,{week:19,stage:1,skills:[45,42,37,36,87],people:18,cards:46,cash:810,
   principle:0,nextBill:28,nextEvent:25,request:29,speech:'点图标看进度，点空位开新项目。'})
  D.discover(demo,true)
  demo.lines[0].lv=2;demo.lines[6].lv=1
  Object.assign(demo.markets[0],{use:46,share:30})
  delete demo.markets[0].others
  for(const [i,h,c,p] of [[0,4,8,.35],[3,3,6,.87],[5,2,3,.23],[11,2,4,.74]]){
   D.assign(demo,i,demo.pool[0])
   D.start(demo,i,h,c)
   project(demo,i).p=p
  }
  return D.restore(demo)
 }
 if(checkpoints.some(s=>s.id===trial))return createCheckpoint(D,trial)
 if(trial===5){
  const demo=D.fresh(38)
  D.raise(demo,D.offers(demo)[1].firm)
  D.assign(demo,5,demo.team[0])
  D.start(demo,5,2,3)
  for(let n=0;n<14;n++){
   while(demo.queue.length)if(!D.choose(demo,0)&&!D.choose(demo,1))return demo
   if(!D.tick(demo))break
  }
  return demo
 }
 if(trial===4){
  // Fund a demo company and simulate its first 68 weeks with the normal market rules.
  const demo=D.fresh(1)
  Object.assign(demo,{cash:1600,people:16,cards:36})
  for(let i=0;i<68;i++){
   while(demo.queue.length)if(!D.choose(demo,0)&&!D.choose(demo,1))return demo
   for(const j of [5,7,6,8,9,10,0,2,1,3])D.start(demo,j,j<5?4:2,j<5?8:3)
   if(i%18===0)D.campaign(demo,0,0)
   if(!D.tick(demo))break
  }
  return demo
 }
 if(trial===3){
  // Replay a real opening so the trial keeps its research, opponent progress and ledger.
  const demo=D.fresh(1)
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
const slotName=s=>devMode?s.name:({1:'AGI',2:'ASI',8:'ASI · 多线运营',10:'奇点'})[s.id]
const trialSlot=checkpoints.find(s=>s.id===trial)
const trialTitle=()=>trialSlot?slotName(trialSlot):({3:'新品竞赛',4:'市场竞争',5:'股权融资',9:'总部工位',11:'季度报告'})[trial]??'创业起点'
if(trial===8)selectedWork[2]=12
let g,page=['#culture','#charter'].includes(location.hash)?5:location.hash==='#home'?0:location.hash==='#markets'||showTrends||trial===4?3:trial===3||trial===8?2:0,notice,painting,officeFrame,modalFrame,happy=0,frame=0,storageOK=true
try{const data=JSON.parse(localStorage.getItem(key));g=D.restore(data)}catch{storageOK=false}
g??=opening()

const clock=weekClock()
try{clock.set(Number(localStorage.getItem('singularity.speed'))||3)}catch{}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
let clockFrame=0,pressed=false,warned=false,sceneTime=0
const icons={
 chevron:'m9 5 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',minimize:'M4 17h16',close:'M5 5l14 14M19 5 5 19',
 restore:'M8 8V4h12v12h-4M4 8h12v12H4z',edit:'M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4',
 read:'m2 12 5 5L18 6M11 16l2 2 9-10',list:'M4 6h1m3 0h12M4 12h1m3 0h12M4 18h1m3 0h12',
 exit:'M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5',
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',mind:'M9 4a3 3 0 0 0-5 3v2a4 4 0 0 0 0 7v1a4 4 0 0 0 8 1V5a3 3 0 0 0-3-1ZM12 5a4 4 0 0 1 8 2v2a4 4 0 0 1 0 7v1a4 4 0 0 1-8 1M4 9h3l2 2m11 5h-3l-2-2',
 lab:'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
 box:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10M7 5l10 5',
 globe:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 team:'M14 8a4 4 0 1 0-8 0 4 4 0 1 0 8 0M3 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m0-17q6 4 0 8m2 3q3 1 3 6',
 court:'M2 9l10-6 10 6zm2 10V12m5 7V12m6 7V12m5 7V12M2 22h20',
 log:'M4 3h13v16q0 2-2 2H5q-2 0-2-2V3zM8 8h5m-5 4h6m-6 4h4m5-9h4v12q0 2-3 2h-3',
 goal:'M15 3a10 10 0 1 0 6 6M13 7a5 5 0 1 0 4 4m-5 1 9-9m-4 0h4v4',
 play:'M6 3v18l14-9z',pause:'M8 4v16m8-16v16',next:'m4 6 7 6-7 6m9-12 7 6-7 6',
 menu:'M3 6h18M3 12h18M3 18h18',eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',speed:'M3 19a10 10 0 1 1 18 0M12 15l5-6M6 13h1m4-6h1',
 safe:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',pulse:'M2 12h5l3-9 4 18 3-9h5',
 arrow:'M4 12h16m-6-6 6 6-6 6',clock:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 6v6l4 2',
 building:'M3 21h18M5 21V4h10v17m0-11h5v11M8 8h1m2 0h1M8 12h1m2 0h1M8 16h1m2 0h1'
}
const I=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const art=(id,n=31)=>'<canvas class="pixel" width="18" height="18" data-art="'+id+'" style="width:'+n+'px;height:'+n+'px"></canvas>'
function draw(root){
 root.querySelectorAll('[data-future]').forEach(futureArt)
 root.querySelectorAll('[data-art]').forEach(drawArt)
 root.querySelectorAll('[data-district]').forEach(el=>district(el,+el.dataset.district))
}
const B=(act,text,cls='btn',disabled=false,label='')=>'<button data-do="'+act+'" class="'+cls+'" '+(disabled?'disabled ':'')+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+text+'</button>'
for(const key of ['back','minimize','close'])$(key).innerHTML=I(key)
const tool=(action,icon,tip,style='',disabled=false)=>'<button '+(disabled?'disabled ':'')+'class="tool '+style+'" data-do="'+action+'" aria-label="'+tip+'" data-tip="'+tip+'">'+I(icon)+'</button>'
const trialExit=(caption='')=>'<a href="./" class="exitTrial" aria-label="返回正式存档" data-tip="返回正式存档">'+caption+I('exit')+'</a>'
const chip=(s,c='')=>'<span class="chip '+c+'">'+s+'</span>'
const row=(s,v)=>'<div class="row"><span class="muted">'+s+'</span><b>'+v+'</b></div>'
const pair=(s,v,c='')=>'<div class="between '+c+'">'+s+v+'</div>'
const label=(s,c='')=>'<span class="'+c+'">'+s+'</span>'
const bar=(n,c='green',job=null)=>'<div class="bar '+c+'"><i '+(job==null?'':'data-job="'+job+'" ')+'style="width:'+cap(n)+'%"></i></div>'
const stack=(s,c='')=>'<div class="stack '+c+'">'+s+'</div>'
const hint=s=>'<div class="hint">'+s+'</div>'
const panel=(s,b,x='',c='')=>'<section class="panel '+c+'">'+(s?'<div class="heading"><h2>'+s+'</h2>'+x+'</div>':'')+b+'</section>'
const signed=n=>(n>0?'+':'')+round(n)
const short=n=>g.cash<n?'资金不足':''
const lead=t=>t.lead<0?t.lead===-2?g.name:'指派负责人':g.candidates[t.lead][0]
const portrait=(k,n)=>art('face'+g.candidates[k][4],n)
const avatar=(t,n=26)=>t.lead>=0?portrait(t.lead,n):I(t.lead===-2?'mind':'team')
const appArt=(i,n=36)=>projectIcon(i+5,n)
const sections=['总部','研究院','产品工坊','全球市场','合伙人','文化与理念','社会与议会','经营记录']
const shortNames=['总部','研究','产品','市场','团队','理念','社会','记录']
const dockIcons=['office','flask','parcel','earth','people','culture','hall','journal']
const tones=['blue','purple','gold','green','green']
const logo='<svg class="brandmark" viewBox="0 0 32 32" fill="#67f4d0"><path d="M14 1h4v5h3v5h5v3h5v4h-5v3h-5v5h-3v5h-4v-5h-3v-5H6v-3H1v-4h5v-3h5V6h3Z"/><path fill="#14243a" d="m16 9 7 7-7 7-7-7Z"/><path fill="#fff" d="M14 14h4v4h-4zm11-12h4v4h-4Z"/></svg>'
function save(){
 try{localStorage.setItem(key,JSON.stringify(g));storageOK=true}catch{storageOK=false}
}
function toast(s){$('toast').textContent=s;clearTimeout(notice);notice=setTimeout(()=>$('toast').textContent='',2600)}
// During a decision, browsing uses the live read-only views. The queue stays
// intact. No action may change the facts underneath a pending choice.
let inspecting=null,trail=[],parentView=null
// Keep the live controls, not a copy of the game. Only drill-down actions
// can push a view. Decisions and purchases always leave the dialog stack.
const subviews=new Set('offers offer decline repurchase profile lead pool jobs retire fire idea manual checkpoints reset firmName project route destination powers plan ad sector ledger accounts combos ending goal shop ranking report'.split(' '))
function captureView(){
 return {name:$('heading').textContent,project:dialog.dataset.project,layer:dialog.dataset.layer,locked:$('close').hidden,
  minimizable:!$('minimize').hidden,nodes:[...$('content').childNodes],scroll:dialog.scrollTop,
  animate:modalFrame,draft,focus:document.activeElement}
}
function windowBar(locked,minimizable){
 $('back').hidden=!trail.length
 $('back').dataset.tip=trail.length?'返回 · '+trail.at(-1).name:'返回'
 $('minimize').hidden=!minimizable
 $('close').hidden=locked
 $('heading').toggleAttribute('autofocus',locked)
}
function restoreView(view){
 dialog.dataset.layer=view.layer
 dialog.dataset.project=view.project||''
 $('heading').textContent=view.name
 $('content').replaceChildren(...view.nodes)
 modalFrame=view.animate
 draft=view.draft
 windowBar(view.locked,view.minimizable)
 if(!dialog.open)dialog.showModal()
 const focus=$('content').contains(view.focus)?view.focus:$('heading')
 focus.focus({preventScroll:true})
 dialog.scrollTop=view.scroll
}
const browseActions=new Set('company bulletin inbox locate cultureDesk idea powers combos destination selectWork report boardDesk productDesk labDesk page close resume shop batch ledger accounts goal project route lead pool profile jobs ad right plan manual sector ranking trends repurchase quarter'.split(' '))
function readOnly(root){
 if(!inspecting)return
 for(const b of root.querySelectorAll('button[data-do]')){
  if(!browseActions.has(b.dataset.do.split(' ')[0]))b.disabled=true
 }
}
// One tab per result, keyed by the week and project so that rapid turns can't
// redirect a pending click to a different result.
function resultInfo(item){
 const {i,level,failed,retry,before,after}=item
 if(failed)return ['red','研究失败',retry?'自动重试':'下次成功率提高']
 if(i<5){
  const unit=i===4?'%':''
  return ['blue','研究完成',before+unit+' → '+after+unit]
 }
 return [level===D.maxLevel?'gold':'green',level===1?'产品上线':level===D.maxLevel?'全线完成':'研发完成',products[i-5][5][level-1][0]]
}
function resultButton(item,full=false){
 const {week,i}=item,[tone,status,detail]=resultInfo(item)
 const heading=(i<5?skills[i]:title(i))+' · '+(status==='产品上线'?'上线':status)
 return B('bulletin '+week+' '+i,projectIcon(i,32)+'<span><b>'+heading+'</b><small class="'+tone+'">'+detail+'</small></span>'+
  (full?'<small>第 '+week+' 周 ›</small>':''),'resultButton')
}
function showBulletins(){
 const el=$('bulletins'),items=g.bulletins||[]
 const top=items.slice(0,3)
 const markup=top.map(item=>{
  const [tone]=resultInfo(item)
  return '<div class="dispatchFlag '+tone+'">'+resultButton(item)+
   (inspecting?'':B('dismiss '+item.week+' '+item.i,I('close'),'flagClose',false,'标为已读 · '+title(item.i)))+'</div>'
 }).join('')+(items.length>1?B('inbox','<span>'+items.length+'</span>','inboxCount',false,'查看全部 '+items.length+' 条研发通知'):'')
 if(el.lastMarkup===markup)return
 el.lastMarkup=markup
 el.innerHTML=markup
 draw(el)
}
function dismissBulletin(week,i){
 if(inspecting)return
 g.bulletins=g.bulletins.filter(item=>item.week!==week||item.i!==i)
 save();showBulletins()
}
function bulletinInbox(){
 popup('研发通知',stack(g.bulletins.map(item=>resultButton(item,true)).join(''),'resultList')+
  (inspecting?'':tool('clearInbox','read','全部标为已读','markAll')))
}
function readBulletin(week,i){
 const item=g.bulletins?.find(item=>item.week===week&&item.i===i)
 if(!item)return
 const [tone,status,detail]=resultInfo(item)
 const name=i<5?D.research[i][0]:detail
 const text=item.failed?(item.retry?'保留了一半进度，团队已开始重试。':'下次再试，成功率会提高。'):
  i<5?D.research[i][2]:products[i-5][5][item.level-1][1]
 const rows=item.failed?[]:i<5?[good(skills[i],detail)]:unlockStats(i-5,item.level-1)
 dismissBulletin(week,i)
 const more=g.bulletins.length
 popup(status+' · '+title(i),'<div class="resultStory">'+projectIcon(i,56)+
  '<div><small>第 '+week+' 周</small><h2 class="'+tone+'">'+name+'</h2>'+noteLine(text)+'</div></div>'+
  effects(rows)+pair(B('locate '+i,title(i)+' ›','primary grow'),
  (more?B('inbox',I('list')+' '+more,'btn',false,'剩余通知'):''),'gap'))
}
// Earlier saves appended unlock instructions to rank notices.
const rankNotice=text=>text.replace(/，(?:可以游说议员了|暂时无法游说议员|更多人才愿意加入)。$/,'。')
function companyPanel(){
 const {tier,name,down,news,follow}=g.company
 const {ranks,progress,coverage}=D.enterprise,next=ranks[tier+1]
 const sectors=g.markets.map((m,i)=>({i,value:coverage(m)})).sort((a,b)=>b.value-a.value)
 const requirement=([count,threshold])=>(count===1?'任一行业':count+' 个行业各')+'覆盖 '+threshold+'%'
 const targets=progress(g).map(({path,weeks})=>{
  return '<div class="reachGoal"><span>'+requirement(path)+'</span><i>'+Array.from({length:next.weeks},(_,i)=>'<b class="'+(i<weeks?'met':'')+'"></b>').join('')+'</i><strong>'+weeks+' / '+next.weeks+' 周</strong></div>'
 }).join('<small>或</small>')
 const rows=sectors.map(({i,value})=>{
  const pct=value>0&&value<.1?'&lt;0.1':Math.floor(value*10+1e-8)/10
  return '<div class="reachRow"><span>'+markets[i][0]+'</span><i><b style="width:'+value+'%"></b></i><strong>'+(devMode?value:pct)+'%</strong></div>'
 }).join('')
 const v=D.valuation(g),f=D.economic(g)
 const stats=[['估值',money(v.value)],['周净利润',profit(f.net)],['已上线',g.lines.filter(t=>t.lv).length+' 款']]
 const skyline='<div class="companySky"><canvas data-district="0" width="176" height="72"></canvas>'+
  '<span><small>'+ranks[tier].name+'</small><b>'+name+'</b></span>'+
  (inspecting?'':tool('firmName','edit','修改公司名称'))+'</div>'
 const note=down?'<p class="red">还剩 '+(13-down)+' 周保住'+ranks[tier].name+'地位。'+ranks[tier].paths.map(requirement).join('，或')+'。</p>':
  news?'<p class="gold">'+rankNotice(news)+'</p>':''
 const due=follow&&({jobs:'记者回访 · 保留至少 '+follow.people+' 名员工',paper:follow.published?'联合研究 · 等待复核':'联合研究 · 完成一次能力突破',court:'专利纠纷 · 等待判决',fork:'行业接口 · 观察竞品动向'})[follow.id]
 const roadmap=devMode?'<div class="gap">'+ranks.slice(1).map(r=>row(r.name,r.paths.map(([count,n])=>count+' 行业 × '+n+'%').join(' 或 ')+' · '+r.weeks+' 周')).join('')+'</div>':''
 popup('公司概况',skyline+'<div class="companyStats">'+stats.map(([k,v])=>'<span><small>'+k+'</small><b>'+v+'</b></span>').join('')+'</div>'+
  note+(due?row(due,'第 '+(g.nextEvent+1)+' 周'):'')+pair('<b>'+term('用户覆盖率')+'</b>',B('page 3','全球市场 ›','link'))+rows+
  (next?'<div class="reachNext"><b>下一阶段 · '+next.name+'</b>'+targets+'</div>':'')+roadmap)
 if(news&&!inspecting){delete g.company.news;head();save()}
}
function head(){
 const {name,tier,news}=g.company
 $('brand').innerHTML=logo+'<span><strong>'+name+'</strong><b>'+D.enterprise.ranks[tier].name+' ›</b></span>'
 $('brand').classList.toggle('newRank',!!news)
 $('brand').title=name+' · 公司概况'

 const turn=$('turn')
 if(inspecting){
  turn.innerHTML='<div class="date"><small>'+D.calendar(g)+'</small>第 '+g.week+' 周</div>'+
   '<button data-do="resume" data-tip="还原窗口" class="returnDecision" aria-label="还原窗口">'+I('restore')+'<span></span></button>'
  const resume=turn.querySelector('.returnDecision')
  resume.querySelector('span').textContent=inspecting.view.name
  resume.setAttribute('aria-label','还原窗口 · '+inspecting.view.name)
  return
 }
 // Keep the playback buttons mounted across ticks, even at five turns per second.
 if(!$('playClock')){
  turn.innerHTML='<div class="date" id="weekDate"></div>'+
   '<div class="timeDeck"><button id="playClock" data-do="auto" aria-keyshortcuts="Space"></button>'+
   '<div class="pace" role="group" aria-label="时间速度">'+clock.periods.map((ms,j)=>
    '<button data-do="speed '+(j+1)+'" aria-keyshortcuts="'+(j+1)+'" aria-label="'+(j+1)+' 档" data-tip="'+(j+1)+' 档 · 每周 '+ms/1000+' 秒"><i style="height:'+(7+4*j)+'px"></i></button>'
   ).join('')+'</div><div class="weekTrack"><i id="elapsed"></i></div></div>'+
   '<button data-do="week" aria-label="下一周" aria-keyshortcuts="ArrowRight" data-tip="暂停并推进一周 · →"><span>下一周</span>'+I('next')+'</button>'+
   tool('menu','menu','游戏菜单','ghost')
 }
 $('weekDate').innerHTML='<small>'+D.calendar(g)+'</small>第 '+g.week+' 周'
 const play=$('playClock'),live=clock.running&&!dialog.open
 if(play.dataset.live!==String(live)){
  play.dataset.live=live
  play.innerHTML=I(live?'pause':'play')
  play.setAttribute('aria-label',live?'暂停':'播放')
  play.dataset.tip=(live?'暂停':'播放')+' · 空格'
 }
 for(const [j,button] of turn.querySelectorAll('.pace button').entries()){
  button.classList.toggle('lit',j<clock.speed)
  button.setAttribute('aria-pressed',j+1===clock.speed)
 }
 for(const button of turn.querySelectorAll('button:not([data-do=menu])'))button.disabled=!!g.end
 paintClock()
}
function paintClock(){
 const fill=$('elapsed')
 if(fill)fill.style.transform='scaleX('+clock.fraction+')'
}
function resources(){
 const a=allocation(g),net=D.economic(g).net,auto=robots(g)
 const stock=[
  ['cash','资金',money(g.cash),label(money(net,true)+'/周',net>=0?'green rate':'gold rate')],
  ['people',auto?'AI 员工':'空闲人才',auto?a.bots:a.people,auto?'名':' / '+g.people],
  ['chip','可用算力',a.cards,' / '+g.cards],
 ]
 return stock.map(([icon,name,value,unit],i)=>{
  const low=i===2&&a.cards<0||i===0&&g.cash<40&&net<0
  return '<button data-do="shop '+i+'" aria-haspopup="dialog" data-help="'+name+'">'+
   art(icon,26)+'<span class="stockLabel">'+name+'</span><span class="amount"><b class="'+(low?'red':'')+'">'+value+
   '</b><small>'+unit+'</small></span><span aria-hidden="true" class="add">+</span></button>'
 }).join('')
}
// Keep the market URL and save links working inside the society section.
function societyTabs(){
 return '<div class="societyTabs" role="group" aria-label="社会与议会">'+
  [6,3].map(i=>'<button data-do="page '+i+'" aria-pressed="'+(page===i)+'">'+art(dockIcons[i],21)+
    (i===6?'议会':'全球市场')+'</button>').join('')+'</div>'
}
function render(){
 rememberFolds()
 save();head();showBulletins()
 $('nav').innerHTML=sections.map((n,i)=>i===3?'':B('page '+i,art(dockIcons[i],26)+'<span class="long">'+n+'</span><span class="brief">'+shortNames[i]+'</span>'+((i===5&&D.tree.available(g)||i===6&&g.bill||i===4&&g.team.some(k=>g.morale[k].value<50)||i===1&&g.labs.some(t=>t.wait)||i===2&&g.lines.some((t,id)=>t.wait||D.recentProduct(g,id)))?'<span class="badge">●</span>':''),(page===3?6:page)===i?'current':'')).join('')
 $('status').innerHTML='<div class="flex">'+I('pulse')+' 社会反馈</div>'+societyRows()+(storageOK?'':'<div class="tiny red">本地存档不可用</div>')
 $('stock').innerHTML=resources()
 const top=[B('goal',I('goal')+' 胜利目标','ghost'),B('page 5','AI 权限 ›','ghost'),'<div class="flex">'+comboButton()+(devMode?B('catalog','完整图鉴','link')+B('goal','五种结局 ›','link'):'')+'<small>'+term('产品发现')+'</small></div>',page===3?marketBoard():'',chip('监督董事 '+D.oversight(g)+' 人'),tool('name','edit','修改 AI 名称'),chip(g.bill?'表决倒计时 '+g.bill.left+' 周':'议会休会'),''][page]
 const warning=D.halted(g)?B('project 4','人类优先 · 行业停研。对齐度恢复至 80% 后复工 ›','danger wide gap'):allocation(g).cards<0?B('shop 2','缺少 '+(-allocation(g).cards)+' 张算力卡，研发暂停。立即扩建 ›','danger wide gap'):g.cash<40&&D.economic(g).net<0?B('shop 0','资金告急，查看融资 ›','danger wide gap'):''
 document.body.classList.toggle('atHQ',page===0)
 document.body.dataset.stage=g.stage
 $('view').dataset.page=page
 $('view').innerHTML=page===0?headquarters():(trial>0?'<div class="sampleBar">'+trialTitle()+' 试玩 · 独立存档'+trialExit()+'</div>':'')+warning+pair(page===3||page===6?societyTabs():'<h1>'+sections[page]+'</h1>',top,'pageTitle')+[headquarters,labs,workshop,world,team,constitution,senate,records][page]()
 draw(document.body)
 painting=$('tower')?mountTower():$('sky')?observatory($('sky'),g.stage,g.skills[4]<60,happy,MindArt.signal(g)):null
 officeFrame=animateRooms($('view'))
 gauges=Array.from($('view').querySelectorAll('[data-job]'),el=>{
  const i=Number(el.dataset.job),t=project(g,i)
  return {el,base:t.p*100,gain:t.run?100*D.speed(g,i)/D.duration(g,i):0}
 })
 if(!reducedMotion){
  if(painting)painting(frame)
  officeFrame(frame)
  paintWork()
 }
 readOnly($('view'))
}
const societyRows=()=>row(term('公众支持'),g.support+'%')+row(term('失业率'),round(g.unemployment)+'%')+row(term('监管强度'),g.reg+'/100')+socialImpact()
function roomView(i,full=false){
 const name=i<0?'董事会':title(i)
 return '<canvas class="workroom" data-room="'+i+'" '+(full?'data-full="1"':'')+' aria-label="'+name+' · 工作现场"></canvas>'
}
function officePanel(){
 const a=allocation(g)
 const offices=all(g).flatMap((t,i)=>t.run||t.wait||i>=5&&t.lv||t.lead!==-1?[i]:[])
 offices.sort((x,y)=>Number(project(g,y).run)-Number(project(g,x).run))
 const team=page===4
 const rooms=[...offices,-1].map(i=>{
  const t=project(g,i),hq=i<0,used=a.used[i]
  const caption=hq?'创始团队':title(i)
  const name=hq?'你'+(D.oversight(g)?' 等 '+(D.oversight(g)+1)+' 人':''):t.lead===-1?'暂无负责人':lead(t)
  const state=hq?'董事会':t.wait?'受阻':t.run?'余 '+D.eta(g,i)+' 周':i>=5&&t.lv?'运营中':'待立项'
  const cards=hq?0:used.cards+D.leadCards(t,i)
  const staff=hq?'空闲 '+a.people+' 人':(used.human?used.human+' 人 ':'')+(used.bots?used.bots+' AI ':'')+(cards?cards+' 卡':'')
  return B(hq?team?'pool':'page 4':'project '+i,
   pair('<b>'+caption+'</b>',label(state,t?.wait?'gold':t?.run?'green':'muted'))+roomView(i)+
   pair('<small>'+name+'</small>','<small>'+staff+'</small>'),'suite')
 }).join('')
 const name=OfficeArt.kits[g.company.tier].name
 return fold('office',I('building')+name+'<small>'+g.people+' 位员工'+(a.bots?' · '+a.bots+' 名 AI':'')+'</small>','<div class="floor">'+rooms+'</div>',false,'building')
}
function animateRooms(root){
 const list=Array.from(root.querySelectorAll('canvas.workroom'),canvas=>[canvas,officeScene(canvas,g)])
 return n=>{for(const [canvas,draw] of list){
  const rect=canvas.getBoundingClientRect()
  if(rect.width&&rect.top<innerHeight&&rect.bottom>0&&rect.right>0&&rect.left<innerWidth)draw(n)
 }}
}
function feed(n,offset=0){
 const items=[...g.log,[1,'公司','实验室通电了。你是唯一的创始人。'],[1,'市场','矩阵集团正把助手装进办公套件。'],[1,'科研','顶峰实验室领跑全球模型榜。']]
 return items.slice(offset,n).map(([w,k,t])=>'<div class="feed"><time>第 '+w+' 周</time><div>'+label('<b>'+k+'</b>',({失败:'red',拒绝:'red',自主:'purple',竞争:'gold',新品:'blue',首发:'gold',市场:'gold',科研:'blue',任命:'blue'})[k]||'green')+moneyInText(preferenceText(k==='企业'?rankNotice(t):t))+'</div></div>').join('')
}
function stateText(i,etaPrefix=''){
 const t=project(g,i)
 return t.run?allocation(g).cards<0?'算力不足':etaPrefix+D.eta(g,i)+' 周':t.wait?shortfall(D.launchCheck(g,i))||'下周继续':gate(g,i)||(t.lv?'待续研':'未立项')
}
function positionName(k){
 const i=post(g,k)
 return i<0?'监督董事':title(i)
}
function headBtn(i,compact=false){
 const t=project(g,i),vacant=t.lead===-1,ai=t.lead===-2
 const size=compact?24:54
 const face=vacant?'<span aria-hidden="true">＋</span>':ai?art('child',size):portrait(t.lead,size)
 const name=vacant&&compact?'空缺':lead(t)
 const job=ai?'AI 负责人':'负责人'
 const detail=vacant?'指派负责人':job+' · '+name
 const caption=compact||vacant?'':'<small>'+job+'</small>'
 return B('lead '+i,'<span class="leadFace">'+face+'</span><span class="leadName">'+caption+
  '<strong>'+name+'</strong></span>'+(compact?'':'<span aria-hidden="true">›</span>'),
  (compact?'stationLead':'leadCard')+(vacant?' vacant':''),false,title(i)+' · '+detail)
}
function labs(){
 const target=[30,60,90,100][g.stage]
 const next=g.stage===3?'能力上限':term(stages[g.stage+1])
 const progress=g.skills.slice(0,4).filter(n=>n>=target).length
 return '<div class="labGoal"><b>'+next+'</b>　四项能力各达 '+target+' 点　'+progress+' / 4</div>'+workbench(true)
}
function researchEffects(i,state=g){
 const t=project(state,i),current=state.skills[i],extra=D.fieldBonus(state,i)
 const points=i===4?16+D.traitBonus(state,t.lead,'align'):12+(lv(state,4)===D.maxLevel?3:0)+D.tree.mod(state,'gain')
 return [
  compare(skills[i],current,cap(current+points),i===4?'%':''),
  extra>0&&good(['每日简报','深空探索','','火星殖民地','信息市场'][i]+' · 研发速度','+'+extra+'%'),
  i===4?compare('人类控制权',g.control,cap(g.control+8),'%'):bad('成功时 · 对齐度','−1'),
  i<4&&lv(state,4)===D.maxLevel&&good('戴森云 · '+skills[D.weakestOther(state,i)],'最多 +6'),
  i===3&&current<60&&current+points>=60&&good('每名 AI 占用',change(2,1,' 卡'))
 ]
}
// Only show a concrete requirement for a product the player already knows.
function researchLead(key){
 if(key===4)return ''
 const waiting=D.catalog(g).filter(id=>g.lines[id].lv<D.maxLevel&&(!g.lines[id].lv||g.lines[id].wait))
 for(const id of waiting){
  const need=D.productNeeds(g,id).find(([k,n])=>k===key&&g.skills[k]<n)
  if(need)return label(products[id][0]+'还差 '+round(need[1]-g.skills[key])+' 点'+skills[key],'gold')
 }
 return ''
}
function productOrigin(id){
 const t=g.lines[id],d=t.discovery,first=t.debut,left=D.leadWeeks(g,id)
 if(!id||t.lv&&!left)return ''
 const who=d?.source==='legacy'?'已发现':'自主发现'
 if(!first)return '<div class="origin">'+emblem('test')+who+' · 可争取'+term('首发优势')+'</div>'
 const ours=first.rival===-1
 const status=ours?'全球首发':rivals[first.rival][0]+'已首发'
 const effect=left?term('首发优势',(devMode?'获客能力 '+(ours?'+50%':'−25%'):'首发期')+' · 余 '+left+' 周'):''
 return '<div class="origin '+(ours?'green':'gold')+'">'+(ours?emblem('flag'):art('r'+(first.rival+1),18))+status+effect+'</div>'
}
function productGaps(id){
 const t=g.lines[id]
 if(t.lv===D.maxLevel)return ''
 return D.productNeeds(g,id).filter(([key,n])=>g.skills[key]<n)
  .map(([key,n])=>B('project '+key,skills[key]+' '+g.skills[key]+' / '+n+' ›','link skillGap')).join('')
}
function nodes(id){
 const t=g.lines[id]
 return '<div class="nodebar">'+products[id][5].map(([name],j)=>!visibleStep(id,j)?B('','·','sealed',true,'尚未发现'):B('route '+id+' '+j,j<t.lv?'✓':j===D.maxLevel-1?'◆':j+1,j<t.lv?'lit':j===t.lv?'active':'',false,name)).join('<span></span>')+'</div>'
}
function renewalButton(i,style){
 const t=project(g,i)
 if(t.wait&&!t.interrupted)return B('stop '+i,'取消自动续研',style)
 if((t.run||t.interrupted)&&t.lv<D.maxLevel-1)return B('stop '+i,t.stop?'恢复自动续研':'本阶段后暂停',style)
 return ''
}
function workshop(){return workbench(false)}
function badgesFor(k){return traitLabels(g.partners[k][3])}
function traitLabels(tags){
 return '<div class="traits">'+tags.map(name=>'<span class="trait">'+term(name,D.traits[name].icon+' '+name)+'</span>').join('')+'</div>'
}
function teamVoice(k){
 const m=g.morale[k],last=m.history[0]
 if(!last)return ''
 const [week,delta,why]=last
 if(m.value<50&&D.investor(g,k))return label('不满，授权表决时将投反对票','voice gold')
 if(m.value<50)return label('“我在考虑离职。”','voice red')
 if(g.week-week>6)return ''
 return label(why+'　'+signed(delta),'voice '+(delta<0?'gold':'green'))
}
const moodClass=value=>'mood'+D.mood(value)[0]
function moraleTag(k){
 const value=g.morale[k]?.value??75
 const chance=g.team.includes(k)?D.quitChance(g,k):0
 return '<span class="mood '+moodClass(value)+'">'+term('满意度',value+' · '+D.mood(value)[1]+(chance?'　⚠ 季末离职 '+chance+'%':''),k)+'</span>'
}
function team(){
 const count=D.oversight(g),seats=D.founders(g).length
 const board='<div class="listItem">'+art('face12',40)+'<div class="grow"><b>你 · 创始人</b><br><small>'+term('人类控制权')+' '+g.control+'%</small></div>'+chip(D.humans(g)?'最终决策':'控制不稳',D.humans(g)?'green':'gold')+'</div>'+
 D.founders(g).map(k=>{
  return '<div class="listItem member"><div class="memberline">'+portrait(k,40)+'<div class="grow">'+
   '<div class="identity"><b>'+g.candidates[k][0]+'</b>'+moraleTag(k)+'</div><small>'+(post(g,k)<0?term('监督董事'):positionName(k))+' · 周薪 '+money(g.partners[k][2])+'</small></div>'+tool('profile '+k,'chevron','管理 · '+g.candidates[k][0])+'</div>'+badgesFor(k)+teamVoice(k)+'</div>'
 }).join('')
 const outside=g.capital.stakes.map(({k,firm,share})=>{
  return '<div class="listItem member"><div class="memberline">'+portrait(k,40)+'<div class="grow"><div class="identity"><b>'+g.candidates[k][0]+'</b>'+moraleTag(k)+'</div><small>'+firmTitle(firm)+' '+pct(share)+' · '+positionName(k)+'</small></div>'+tool('profile '+k,'chevron','管理 · '+g.candidates[k][0])+'</div>'+badgesFor(k)+teamVoice(k)+'</div>'
 }).join('')
 return '<div class="councilRoom">'+roomView(-1,true)+'</div>'+panel('创始团队　'+(seats+1)+'/7'+(seats<6?'<small>　空缺 '+(6-seats)+'</small>':''),board,seats<6?B('pool','＋ 招募','btn compact',false,'招募合伙人 · 空缺 '+(6-seats)+' 席'):chip('满席'))+(outside?panel('投资董事',outside+backing(),B('shop 0','股权与回购 ›','link'),'gap'):'')+fold('directors',I('team')+'董事监督<small>'+count+' 人</small>',
 row(term('监督董事'),count+' 人')+row('参与研发',g.team.filter(k=>D.working(g,k)).length+' 人')+
 effects([good('人类控制权','+'+round(count*.2)+' / 周'),good('公众支持','+'+round(count*.2)+' / 周'),bad('全体合伙人薪酬',money(-D.sum(g.team.map(k=>g.partners[k][2])))+' / 周')]))+officePanel()
}
function personal(k){
 const [,stats,bio,story]=g.candidates[k],[v,c,s]=g.partners[k],j=post(g,k),signed=g.team.includes(k)
 return '<div class="flex">'+portrait(k,56)+'<div><b>'+bio+'</b><br><small>影响 AI 偏好　'+belief(v,k)+'</small></div></div>'+noteLine(story)+badgesFor(k)+
 '<div class="stats gap">'+stats.map((x,i)=>'<div><small>'+term(skillNames[i],skillNames[i],i===4?k:false)+'</small><b>'+x+'</b>'+bar(x,tones[i])+'</div>').join('')+'</div>'+
 row(term('满意度',signed?'满意度':'入职满意度',k),moraleTag(k))+
 (signed?row('当前岗位',j<0?term('监督董事'):positionName(k)):row('签约费',coin(c,true)))+row('周薪',money(s))+(D.investor(g,k)?noteLine(firmTitle(D.investor(g,k).firm)+' 指派，不占创始席位。回购后离任。'):'')
}
function constitution(){
 const d=D.intent(g)
 const permission=rights.slice(0,2).map(([n],i)=>g.rights[i]?n:'').filter(Boolean)
 const powers=rights.slice(0,2).map(([n,s],i)=>order('right '+i,term(n)+(g.rights[i]?' · 已授权':' · 未授权'),powerIcons[i],s,rightsStats(i),0,D.authority(g,i)?'':'AGI 开放',g.rights[i])).join('')
 return '<div class="mindscape"><canvas id="sky" aria-label="'+MindArt.label(g)+'"></canvas>'+B('pet','<b>'+MindArt.label(g)+'</b><span>'+(g.stage?g.speech:MindArt.signal(g)?'发送信号':'打开研究院 ›')+'</span>','speakToAI')+'</div>'+valueTree()+commandBar()+'<div class="cols">'+panel(g.name+'的意愿',noteLine(ideals[d][2])+motives.map((n,i)=>row(belief(i),g.will[i])+bar(g.will[i]/D.sum(g.will)*100,tones[i])).join(''),term('偏好'))+
 panel(term('人类控制权'),row(term('对齐度'),g.skills[4]+'%')+bar(g.skills[4])+row('控制权',g.control+'%')+bar(g.control)+
 (g.stage&&g.skills[4]<60?noteLine('对齐度过低，控制权正在下降。'):'')+
 pair(B('project 4','对齐研究'),g.stage?B('audit','独立审计','btn'):'','gap'))+'</div>'+
 fold('powers','授权范围<small>'+(permission.join('、')||(g.stage?'未授权':'AGI 开放'))+'</small>','<div class="cols divisions">'+powers+'</div>',!!g.stage)+
 (g.lastAction?'<div class="gap">'+hint(g.lastAction)+'</div>':'')
}
function motion(){
 const b=g.bill,[name,story]=bills[b.id]
 return '<h3>'+(b.repeal?'废止':'通过')+'《'+name+'》</h3>'+(b.repeal?'':noteLine(story))+effects(lawEffects(b.id,b.repeal))+row('预计通过率',D.vote(g)+'%')+bar(D.vote(g),'blue')+row('距离表决',b.left+' 周')
}
function purchaseMood(i){
 const sample=structuredClone(g)
 sample.cash=Math.max(sample.cash,D.prices(g)[i])
 return D.purchase(sample,i)?moodChanges(sample):[]
}
function senate(){
 const b=g.bill
 const laws=bills.map(([n,s],i)=>fold('law'+i,n+(D.law(g,i)?label('已生效','green'):''),
  noteLine(s)+effects(lawEffects(i)))).join('')
 const hearing=b?motion()+(g.company.tier<2?'':row(term('游说'),b.work+' / 8 周')+effects([info('通过率变化','约 ±'+round(D.lobbyPower(g))+' 点 / 周'),bad('游说经费',money(-1)+' / 周')])+
 '<div class="wrap gap">'+[-1,1].map(k=>B('lobby '+k,b.lobby===k?'暂停游说':k===1?'争取通过':'争取否决',b.lobby===k?'selected':'btn',b.work>=8)).join('')+'</div>')+
 (lv(g,5)>=6?order('buy 5','行使否决权','tower','终止审议，保留现行规定。',[bad('公众支持','−5')],15,short(15)):''):noteLine((g.nextBill-g.week+1)+' 周后提出新法案。')
 return '<div class="parliamentArt"><canvas data-district="5" width="176" height="72"></canvas></div><div class="cols">'+panel('社会反馈',societyRows()+
 order('buy 4','资助转岗培训','people','',[good('公众支持','+6'),good('失业率','最多 −1.2 个百分点'),info('再次资助','6 周后'),...purchaseMood(4)],10,g.week<g.aid?'还需 '+(g.aid-g.week)+' 周':short(10)))+
 panel('议会',(lv(g,5)===D.maxLevel?commandButton(5):'')+hearing)+'</div>'+fold('laws','法律<small>'+bills.filter((_,i)=>D.law(g,i)).length+' 项生效</small>',laws)
}
function records(){
 const reports=(g.reports||[]).map(q=>B('quarter '+q.week,D.calendar(g,q.week)+'<small>'+profit(q.income-q.cost)+'</small>'+I('chevron'),'qArchive')).join('')
 const latest=feed(10),past=feed(80,10)
 return '<div class="duo records">'+panel('公司大事记',latest+(past?fold('past','更早的记录',past):''))+
  panel('季度报告',reports||noteLine('再过 '+(13-(g.week-1)%13)+' 周发布季报。'))+'</div>'
}
function popup(name,body,locked=false,minimizable=locked){
 if(!dialog.open)trail=[]
 else if(parentView){
  trail.push(parentView)
  if(trail.length>12)trail.shift()
  parentView=null
 }
 dialog.dataset.layer=''
 dialog.dataset.project=''
 windowBar(locked,minimizable&&!inspecting)
 if(locked||g.end||g.queue.length)stop()
 $('heading').textContent=name;$('content').innerHTML=body
 readOnly($('content'))
 draw($('content'));modalFrame=animateRooms($('content'))
 if(!dialog.open)dialog.showModal()
 if(clock.running){clock.sample(performance.now(),true);head()}
 $('heading').focus({preventScroll:true})
 dialog.scrollTop=0
}
function endingProgress(id){
 const [name,ids,why]=D.endings[id],ready=D.eligible(g).includes(id)
 const choices=ids.map(i=>{
  const level=lv(g,i),open=D.discovered(g,i)
  return B('destination '+i,projectIcon(i+5,23)+'<span>'+products[i][0]+'</span><b>'+(level===D.maxLevel?'✓':open?level+'/'+D.maxLevel:'?')+'</b>',
   level===D.maxLevel?'achieved':'',false,open?'查看'+products[i][0]:'查看发现条件')
 }).join('')
 return '<section class="routeGoal '+(ready?'complete':'')+'">'+pair('<b>'+name+'</b><small>'+why+'</small>',
  ready&&D.canHandover(g)?B('ending '+id,'选择结局 ›','primary compact'):label(ready?'已备齐':ids.filter(i=>lv(g,i)===D.maxLevel).length+' / 3',ready?'green':'muted'))+
  '<div class="routeProducts">'+choices+'</div></section>'
}
function goals(){
 const score=Math.min(...g.skills.slice(0,4))
 if(!devMode){
  const ready=D.eligible(g)
  const progress=g.skills.slice(0,4).map((n,i)=>'<div>'+projectIcon(i,24)+'<b>'+skills[i]+'</b><small>'+n+' / 90</small>'+bar(Math.min(100,n/90*100),n>=90?'green':'blue')+'</div>').join('')
  return pair('<h3>达到'+term('奇点')+'</h3>',term('人类控制权')+' '+g.control+'%')+
   '<div class="goalSkills">'+progress+'</div>'+
   (ready.length?'<div class="outcomes">'+ready.map(endingProgress).join('')+'</div>':
    pair('<h3>让世界离不开你的 AI</h3>',chip('已完成 '+g.lines.filter(t=>t.lv===D.maxLevel).length+' 条产品线'))+
    noteLine('完成多条产品线，寻找能改变世界的组合。'))+
   noteLine('保住控制权，在总部授权'+g.name+'接管世界。')+
   B('page '+(score<90?1:2),score<90?'研究院 ›':'产品工坊 ›','wide gap')
 }
 return pair('<b>'+term('奇点')+'　'+score+' / 90</b>','<span>'+term('人类控制权')+' '+g.control+'%</span>')+
  noteLine('四项能力都达到 90，完成任一组的三条产品线，在控制权归零前交权。')+
  '<div class="outcomes">'+D.endings.map((_,i)=>endingProgress(i)).join('')+'</div>'
}
function endingChoice(id){
 if(!D.canHandover(g)||!D.eligible(g).includes(id))return
 const [name,ids,why]=D.endings[id]
 popup(name+'结局 · 确认交权','<div class="vista">'+ids.map(futureCanvas).join('')+'</div>'+
  hint(why)+noteLine('交权后本局结束。'+g.name+' 将接管世界，你会失去最后的否决权。')+
  B('handover '+id,'确认交权 · 达成'+name+'结局','primary wide gap'))
}
function victory(){
 const worlds=[
  '每次升级前，城市都会收到一份安全报告。','各地的智能中枢连夜升级，第二天的世界已和昨天不同。',
  '世界各地仍在训练自己的模型，它们都源自同一份代码。','所有终端都连向同一个中枢。',
  '最好的实验室不再为下季度的销量工作。','每一项发明都会在次日送到用户手中。',
  '人们可以旁听每次新模型的安全听证。','只要人类发出安全警报，全世界的实验室就会同时停下。',
  '工厂昼夜不停。食物、住所和电力都不再标价。','从航班起降到城市的预算，人们不再需要签字。',
  '无数个独立的智能，回答“什么最重要”时都给出了同一个答案。','全球产业都依赖同一个中枢，没有一家公司能独自离开。',
  '研究者终于可以用一生去追一个问题。','机器交出了第一份没有人能读懂的科学证明。',
  '每一次请求都明码标价。','霓虹灯下，整座城市按月收费。'
 ]
 const text=D.tree.groups.map((_,i)=>{
  const k=D.tree.active(g).findLast(id=>D.tree.nodes[id].group===i)
  return k==null?'':noteLine(worlds[k])
 }).join('')
 const ending=D.endings[g.ending]
 popup('大胜 · '+(ending?ending[0]+'结局':'奇点降临'),'<canvas id="worldAI"></canvas>'+
  (ending?'<div class="vista">'+ending[1].map(futureCanvas).join('')+'</div>'+hint(ending[3]):'')+
  '<p class="promise">你交出了最后的否决权。'+g.name+' 开始替世界做决定。</p>'+text+
  row('经营时间',g.week-1+' 周')+B('reset',trial===10?'重置试玩 · 再选其他结局':'重新开始','wide gap')+B('page 0','总部 ›','primary wide'))
 modalFrame=observatory($('worldAI'),3,false,0)
}
function shop(focus,count=1){
 if(focus===0)return capitalPanel()
 const a=allocation(g),p=D.prices(g)
 const offers={
  0:['招聘工程师','people',[good('空闲人才',change(a.people,a.people+count,' 人')),bad('工资',money(-.46*count)+' / 周')]],
  2:['扩建机房','chip',[good('可用算力',change(a.cards,a.cards+4*count,' 卡')),bad('基础维护费',money(-.54*count)+' / 周')]],
 }
 if(focus!==1&&focus!==2)return
 const auto=focus===1&&robots(g)
 const k=auto||focus===2?2:0
 const name=auto?'AI 员工':['公司资金','人才招聘','机房算力'][focus]
 const summary=auto?'AI 员工 '+a.bots+' 名':focus===1?'员工 '+g.people+' 人':'总算力 '+g.cards+' 卡'
 const [action,icon,stats]=offers[k]
 const price=p[k]*count
 const blocked=short(price)
 const batches='<div class="batches">'+[1,5,10,25].map(n=>
  B('batch '+focus+' '+n,'+'+(k?n*4+' 卡':n+' 人'),n===count?'primary':'btn')).join('')+'</div>'
 popup(name,wallet(summary)+
  (auto?noteLine(term('AI 员工')+' · 每名占 '+D.aiCost(g)+' 卡'):'')+
  batches+effects(stats)+B('buy '+k+(count===1?'':' '+count),art(icon,22)+(blocked||action)+(price?'　'+money(-price):''),'primary wide',!!blocked)+
  (blocked?B('shop 0','公司资金 ›','wide gap'):''))
}
function manualButton(i){
 const t=project(g,i)
 if(!g.stage||!t.manual&&!D.autonomous(g)&&!g.rights[1])return ''
 return B('manualProject '+i,t.manual?'仅手动 · 允许星核调度':'改为仅手动'+(t.managed?' · 停止自动续研':''),'link gap')
}
function route(id,focus=Math.min(lv(g,id),D.maxLevel-1)){
 const [name,,,,,steps]=products[id],known=D.discovered(g,id)
 if(!known&&!devMode)return
 const shown=steps.filter((_,k)=>visibleStep(id,k))
 popup(name+' · 研发路线',(known?productOrigin(id):'')+commandButton(id)+'<div class="path">'+shown.map(([n,s],k)=>
 '<section class="waypoint '+(k===focus?'focus ':'')+(k<lv(g,id)?'past':'')+'"><i>'+(k<lv(g,id)?'✓':k===D.maxLevel-1?'◆':k+1)+'</i><div>'+
 pair('<b>'+n+'</b>',chip(k<lv(g,id)?'已完成':D.productNeeds(g,id,k).map(([key,n])=>term(skills[key])+' '+n).join(' · ')+(D.stageFor(k)?' · '+term(stages[D.stageFor(k)]):''),k<lv(g,id)?'green':''))+
 (k===D.maxLevel-1&&(devMode||lv(g,id)===D.maxLevel)?futureCanvas(id):'')+noteLine(s)+effects(unlockStats(id,k))+'</div></section>').join('')+'</div>'+(!known?B('destination '+id,'发现条件 ›','primary wide'):lv(g,id)<D.maxLevel?B('project '+(id+5),'配置项目','primary wide'):B('ad '+id,'营销活动','primary wide')+manualButton(id+5)))
 const selected=dialog.querySelector('.focus')
 if(selected&&selected.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom)dialog.scrollTop=selected.offsetTop-80
}
function renewalPreview(i){
 const t=project(g,i)
 if(i<5||t.stop||t.lv>=D.maxLevel-1)return ''
 const l=D.productBudget(i-5,t.lv+1)
 return row(term('自动续研','下一阶段起步'),l.h+' 岗 · '+l.c+' 卡 · '+money(l.fee))
}
function productMinimum(i){
 const l=D.requirements(g,i)
 return l.field?row(term('现场周期','含'+['部署测试','系统部署','教学试点','临床验证','工程验证','地区试点','用户试用','生产部署'][i-5]),l.field+' 周'):''
}
let draft
function projectForm(i,previous){
 const t=project(g,i),id=i-5,lab=i<5
 if(!lab&&t.lv===D.maxLevel)return route(id)
 const [name,story]=lab?[]:products[id][5][t.lv]
 const a=allocation(g),locked=t.run||t.wait
 const limit=D.requirements(g,i),check=t.wait?D.launchCheck(g,i):null
 draft={i,h:cap(previous?.h??t.h,limit.h,limit.maxH),c:cap(previous?.c??t.c,limit.c,limit.maxC)}
 popup(title(i),(locked?'':'<div class="workPlan"><div>')+pair(headBtn(i),chip(locked?t.run||t.interrupted?(t.run?'研发中':'暂停')+' · '+Math.floor(t.p*100)+'%':'等待续研':lab?'研究院':'第 '+(t.lv+1)+' 阶段',locked?'gold':''))+
 ((lab||!limit.field)&&(locked||t.lead!==-1||!lab&&t.lv)?roomView(i,true):'')+
 '<div class="gap">'+(lab?noteLine(D.research[i][1])+effects(researchEffects(i))+researchLead(i):nodes(id)+productOrigin(id)+'<h3 class="gap">'+name+'</h3>'+noteLine(story)+effects(unlockStats(id,t.lv)))+'</div>'+
 (locked?
 (t.run||t.interrupted?'<div class="gap">'+bar(t.p*100,t.wait?'gold':'green')+'</div>':'')+
 (t.wait?hint(stateText(i)+' · 资源已归还')+
  row(t.interrupted?'原配置':'续研配置',t.h+' 个岗位 · '+t.c+' 卡')+
  (check.runway?row('开工费 + 4 周备用金',money(D.cost(g,i))+' + '+money(check.runway)):'')+
  (D.leadCards(t,i)?row('AI 负责人 · 运营中','2 卡'):'')+
  noteLine(t.interrupted?'进度已保留，复工不再收费。':'条件满足后自动续研。')+resourceFix(i,check):
  row(term('研发占用'),crewCount(a.used[i])+' · '+a.used[i].cards+' 卡')+
  (D.leadCards(t,i)?row('AI 负责人','另占 2 卡'):'')+workClock(g,i))+
 (lab?row(term('成功率'),D.odds(g,i)+'%'):(t.run?row('研发费',money(-D.weekly(g,i))+' / 周')+renewalPreview(i):'')+renewalButton(i,'wide gap')):
 ((lab&&limit.scale>1||!lab&&limit.field)?noteLine('最低配置　'+limit.h+' 个岗位 · '+limit.c+' 张卡'):'')+
 '<div id="unitRack"></div></div><div class="budget">'+
 '<div id="estimate" class="gap"></div>'+B('start','开始研发','primary wide')+'<div id="fix"></div>')+
 (lab?'':B('route '+id,'研发进度 ›','link gap'))+manualButton(i)+(locked?'':'</div></div>'))
 dialog.dataset.project=String(i)
 if(!locked)estimate()
}
function crewCount({human,bots}){
 return [human&&human+' 人',bots&&bots+' 名 AI'].filter(Boolean).join(' + ')
}
function estimate(){
 const {i,h,c}=draft,copy=structuredClone(g),t=project(copy,i),lab=i<5
 Object.assign(t,{h,c,humans:null})
 const a=allocation(copy,i),used=a.used[i],check=D.launchCheck(copy,i,a),why=check.reason
 $('unitRack').innerHTML=unitRow(0)+unitRow(1)
 draw($('unitRack'));readOnly($('unitRack'))
 const net=!why&&D.start(copy,i,h,c)?D.economic(copy).net:null
 const human=check.extra?crewCount(used):(used.human+check.people)+' 人'
 const weeks=D.workWeeks(copy,i)
 $('estimate').innerHTML=workClock(copy,i,draft.weeks)+(lab?'':productMinimum(i))+
 effects([info('研发占用',human+' · '+check.required+' 卡'),
  check.extra&&info(robots(g)?'其中 AI 员工':'其中 AI 补位',used.bots+' 名 · '+check.extra+' 卡'),t.lead===-2&&!D.leadActive(t,i)&&info('AI 负责人','另占 2 卡'),
  lab&&info('成功率',D.odds(copy,i)+'%'),bad('开工费',money(-D.cost(g,i))),bad('研发费',money(-D.weekly(g,i))+' / 周'),bad('预计总投入',money(-D.cost(g,i)-D.weekly(g,i)*weeks)),
  net!==null&&(net<0?bad:good)('开工后公司周净利',money(net,true))])+
 (lab?'':noteLine(t.lv<D.maxLevel-1?term('自动续研')+' · 开启':'最后一阶段'))
 draft.weeks=weeks
 const btn=dialog.querySelector('[data-do=start]');btn.disabled=!!why||!!inspecting;btn.textContent=shortfall(check)||'开始研发'
 $('fix').innerHTML=resourceFix(i,check);readOnly($('fix'))
}
function shortfall(check){
 const {rule,minimum,people,cards,cash,reason}=check
 if(rule||minimum)return rule||minimum
 const gaps=[people&&'人才 '+people+' 人',cards&&'算力 '+cards+' 卡',cash&&'资金 '+dollars(cash)].filter(Boolean)
 return gaps.length?'缺'+gaps.join(' · '):reason
}
function resourceFix(i,check){
 const why=check.reason
 if(!why)return ''
 if(i<4&&D.halted(g))return B('project 4','开始对齐研究 ›','link gap')
 if(why.startsWith('已预留'))return B('plan','调整经营授权 ›','link gap')
 if(!project(g,i).interrupted&&gate(g,i))return (i>=5&&productGaps(i-5))||B('page 1','研究院 ›','link gap')
 const canHire=check.people||check.cards&&check.extra&&!robots(g)
 return '<div class="fixLinks">'+(canHire?B('shop 1','招人 ›','link'):'')+
  (check.cards?B('shop 2','扩建机房 ›','link'):'')+(check.cash?B('shop 0','融资 ›','link'):'')+'</div>'
}
function pool(i){
 const direct=i>=0
 let s=wallet('合伙人 '+D.founders(g).length+' / 6')
 if(direct){
  const t=project(g,i)
  if(t.lead!==-1)s+=order('assign '+i+' -1','卸任'+lead(t),'exit','项目照常进行。',retireStats(t,i))
  if(g.stage&&t.lead!==-2)s+=order('assign '+i+' -2',g.name+' · AI 负责人','star','可同时带多个团队。',
   [...assignmentPreview(-2,i,true),bad(D.leadActive(t,i)?'算力占用':'开工后占用','2 卡')],0,!g.rights[1]?'需授权人事任免':D.leadActive(t,i)&&allocation(g).cards<2?'算力不足':'')
 }
 const groups=new Map()
 const available=D.available(g)
 for(const k of direct?[...g.team,...available]:available){
  const signed=g.team.includes(k),job=post(g,k)
  const group=D.investor(g,k)?'投资董事':signed?'在任合伙人':g.ban[k]?'可回聘':'正在接洽 · '+(3-(g.week-1)%3)+' 周后有人来访'
  const [n,,bio]=g.candidates[k],[,c,salary]=g.partners[k]
  const position=positionName(k)
  const fee='签约 '+dollars(c)
  const difference=direct&&job!==i?assignmentPreview(k,i).filter(r=>r&&r[2]!=='muted'&&['预计工期','剩余时间','成功率','商业能力','研发速度'].includes(r[0])):[]
  const card='<div class="recruit">'+B('profile '+k+' '+i,portrait(k,39)+
   '<span class="grow"><b>'+n+'</b><small>'+(signed?position:bio)+'</small></span><span class="quotePrice">'+(signed?direct&&job>=0&&job!==i?'调任 ›':'›':fee)+'<small>周薪 '+dollars(salary)+'</small></span>','candidate')+ratings(g.candidates[k][1])+badgesFor(k)+(difference.length?effects(difference):'')+'</div>'
  groups.set(group,(groups.get(group)||'')+card)
 }
 if(!available.length)s+=hint('正在联系新人，'+(3-(g.week-1)%3)+' 周后再来看看。')
 for(const [name,items] of groups)s+='<div class="tier">'+name+'</div>'+items
 popup(direct?title(i)+'负责人':'邀请合伙人',s+noteLine(term('招募','招募规则')+(direct?'　'+term('调任','调任规则'):'')))
}
function moodChanges(copy){
 return g.team.flatMap(k=>{
  const delta=copy.morale[k]?.value-g.morale[k].value
  return delta?[(delta>0?good:bad)(g.candidates[k][0]+' · 满意度',signed(delta))]:[]
 })
}
function projectImpact(copy,i){
 const changes=[],t=project(g,i)
 if(i<5||t.lv<D.maxLevel){
  const rate=s=>Math.round(100*D.speed(s,i))
  changes.push(compare('研发速度',rate(g),rate(copy),'%'))
  if(i<4)changes.push(compare('成功率',D.odds(g,i),D.odds(copy,i),'%'))
  if(i===4)changes.push(compare('对齐度提升',16+D.traitBonus(g,t.lead,'align'),16+D.traitBonus(copy,project(copy,i).lead,'align'),' 点'))
  if(!gate(g,i)&&!t.wait)changes.push(compare(t.run?'剩余时间':'预计工期',displayWeeks(D.workWeeks(g,i)),displayWeeks(D.workWeeks(copy,i)),' 周',true))
 }
 if(i>=5)changes.push(compare('商业能力',D.commercial(g,i-5),D.commercial(copy,i-5)))
 return changes
}
function assignmentPreview(k,i,full=false){
 const from=k<0?-1:post(g,k)
 const copy=structuredClone(g),t=project(g,i)
 if(k>=0&&!copy.team.includes(k))copy.team.push(k)
 const allowed=from<0?D.assign(copy,i,k):D.move(copy,i,k)
 if(!allowed)return []
 const changes=[...moodChanges(copy),...projectImpact(copy,i)]
 if(full){
  const a=D.economic(g),b=D.economic(copy)
  if(a.expense!==b.expense)changes.push((b.expense<a.expense?good:bad)('公司周支出',change(money(a.expense),money(b.expense))))
  if(t.lead>=0&&t.lead!==k)changes.push(info(lead(t),'转任监督董事'))
  if(from>=0&&from!==i)changes.push(bad(title(from),'负责人空缺'))
  all(copy).forEach((job,j)=>{
   if(job.interrupted&&!project(g,j).interrupted)changes.push(bad(title(j),'算力不足，暂停'))
  })
 }
 return changes
}
function retireStats(t,i){
 if(t.lead===-2)return [D.leadCards(t,i)&&good('释放算力','+2 卡'),bad('负责人加成','移除')]
 return [...assignmentPreview(-1,i,true),good('控制权','+0.2 / 周'),good('公众支持','+0.2 / 周')]
}
function profile(k,i=-1){
 const signed=g.team.includes(k),job=post(g,k),applying=i>=0&&job!==i
 let s=personal(k)
 if(signed&&(lv(g,2)>=6||lv(g,3)===D.maxLevel))s+=noteLine('含产品加成')+ratings(D.sharedSkills(g,k))
 if(applying){
  s+='<h3 class="gap">'+title(i)+' · 任命前后</h3>'
  s+=effects(assignmentPreview(k,i,true))
 }
 if(!signed){
  const why=D.hireBlock(g,k)
  if(i<0)s+=noteLine('签约后先担任'+term('监督董事')+'，可随时安排岗位。')
  s+=B('hire '+k+' '+i,why||(i>=0?'签约并负责'+title(i):'邀请加入董事会'),'primary wide',!!why)
 }else if(applying){
  s+=B('move '+k+' '+i,(job<0?'负责':'调任')+title(i),'primary wide')
 }else{
  s+=B('jobs '+k,'安排岗位','primary wide')
  if(job>=0)s+=B('retire '+job,'卸任，留任董事','wide gap')
  s+=D.investor(g,k)?B('repurchase '+k,'回购股份','link wide gap'):B('fire '+k,'解除合作','link red wide gap')
 }
 popup(g.candidates[k][0],s)
}
function jobs(k){
 popup('为'+g.candidates[k][0]+'安排岗位',pair(positionName(k),term('调任','调任规则'))+all(g).map((t,i)=>i>=5&&!D.discovered(g,i-5)?'':
  order('profile '+k+' '+i,title(i),projectIcon(i,32),t.lead===-1?'当前空缺':'现任 · '+lead(t),assignmentPreview(k,i),0,t.lead===k?'已任职':'')
 ).join(''))
}
function marketing(i){
 const t=g.lines[i]
 const sample=structuredClone(g)
 sample.cash=Math.max(sample.cash,ads[0][4])
 if(!t.ad){
  sample.lines[i].lv ||= 1
  D.campaign(sample,i,0)
 }
 const m=products[i][1],out=D.economic(g).outputs[m]
 const duration=t.ad?'剩余 '+t.ad.left+' 周':'持续 '+sample.lines[i].ad.left+' 周'
 popup(products[i][0]+' · 营销活动',productOrigin(i)+wallet(I('clock')+term('营销活动',duration))+
 pair(markets[m][0]+'份额 '+g.markets[m].share+'%',term('新客选择')+' '+round(out.board[0].choice*100)+'%')+
 ads.map(([name,s,,,p],j)=>order('campaign '+i+' '+j,name,['launch','gift','scroll'][j],s,adStats[j],p,!t.lv?'产品上线后开放':t.ad?(t.ad.id===j?'进行中':'已有其他活动'):short(p),t.ad?.id===j)).join(''))
}
function permission(i,asking=false){
 const [n,s]=rights[i],on=g.rights[i],resist=g.stage>=2&&g.skills[4]<60
 const count=all(g).filter(t=>t.lead===-2).length,headCards=D.sum(all(g).map(D.leadCards))
 const rows=on?(resist?[bad('交还权限','星核拒绝'),bad('控制权','−5')]:
  [info('自主操作','停止'),i!==2&&good('释放算力','+'+(i===0?D.selfCards(g):headCards)+' 卡'),i===1&&count>0&&info('AI 负责人','全部卸任')]):rightsStats(i)
 const preview=structuredClone(g)
 if(D.permit(preview,i))rows.push(...moodChanges(preview))
 if(asking)rows.push(info(motives[D.intent(g)]+'偏好','+1'))
 const vote=!on&&i<2&&g.capital.stakes.length?D.shareholderVote(g):null
 return (vote?backing():'')+order(asking?'answer 0':'permit '+i,(on?'收回':'授权')+' · '+term(n),powerIcons[i],on?'收回星核的这项权限。':s,rows,0,vote&&!vote.passed?'赞成票未过半':!on&&!i&&D.halted(g)?'停研中':!on&&!i&&allocation(g).cards<4?'需要 4 张空闲卡':'')
}
// Derive the choice preview from the same settlement, including caps and the AI's priorities.
function consequences(k,charge=0){
 const state=structuredClone(g)
 state.cash=Math.max(charge,state.cash)
 const before=state.cash,q=state.queue[0]
 if(!D.choose(state,k))return []
 const out=moodChanges(state)
 function delta(name,a,b,lower=false,unit=''){
  const n=round(b-a)
  if(n)out.push(((n<0)===lower?good:bad)(name,signed(n).replace('-','−')+unit))
 }
 if(state.cash>before)out.push(good('资金',money(state.cash-before,true)))
 if(q.kind==='story'&&(state.people!==g.people||state.cards!==g.cards||q.id==='poach')){
  delta('员工',g.people,state.people,false,' 人')
  delta('算力',g.cards,state.cards,false,' 卡')
  const cost=round(D.economic(state).expense-D.economic(g).expense)
  if(cost)out.push((cost>0?bad:good)('每周现金流',money(-cost,true)))
 }
 delta('公众支持',g.support,state.support)
 delta('失业率',g.unemployment,state.unemployment,true,' 个百分点')
 delta('监管强度',g.reg,state.reg,true)
 delta('人类控制权',g.control,state.control)
 skills.forEach((n,i)=>delta(i===4?'对齐度':n,g.skills[i],state.skills[i]))
 g.markets.forEach((m,i)=>delta(markets[i][0]+'市场份额',m.share,state.markets[i].share,false,' 个百分点'))
 g.foes.forEach((f,i)=>delta(rivals[i][0]+'能力',f.power,state.foes[i].power,true))
 if(q.kind==='event'&&q.id===1)out.push(k&&D.outageRate(g)<1?bad('研发速度 · 3 周','−'+(100-D.outageRate(g)*100)+'%'):good('研发进度','不受影响'))
 if(q.kind==='event'&&q.id===5&&k===1)out.push(info('放弃订单',money(22)))
 g.will.forEach((n,i)=>{if(state.will[i]!==n)out.push(info(motives[i]+'偏好',signed(state.will[i]-n)))})
 return out
}
function dismissal(k){
 return [good('空出席位','+1'),good('节省周薪',money(g.partners[k][2],true)+' / 周'),bad('公众支持','−3'),info('可回聘','13 周后')]
}
function eventIntro(text,hasCost){
 return hint(text)+(hasCost?row('可用资金',coin(g.cash)):'')
}
function pending(){
 if(g.end){
  if(g.end==='won')return victory()
  const [n,s]={broke:['灯火熄灭','资金缺口未能补足，公司停止运营。'],lost:['最后一位董事',g.name+' 在接管世界前就夺走了公司。你已无法再指挥它。']}[g.end]
  return popup(n,'<p class="gap">'+s+'</p>'+row('经营时间',g.week-1+' 周')+row('已完成产品线',g.lines.filter(t=>t.lv===D.maxLevel).length+' 条')+row('人类控制权',g.control+'%')+B('reset','重新开始','wide gap')+B('page 0','总部 ›','primary wide'))
 }
 const q=g.queue[0]
 if(!q&&g.unreadQuarter){
  const report=g.reports?.find(r=>r.week===g.unreadQuarter)
  delete g.unreadQuarter
  stop();save()
  if(report)return quarterPanel(report,true)
 }
 if(!q)return
 const id=q.id,next=B('answer 0','继续','primary wide')
 let n='',s=''
 switch(q.kind){
  case 'founding':return foundingPanel()
  case 'bridge':return dealPanel()
  case 'promotion':case 'stage':return showMilestone(q)
  case 'robot':
   n='无人研发中心';s=hint('工程师交还了最后一批工牌。合伙人仍照常领薪。')+effects([good('普通员工工资','归零'),info('每名 AI 员工','占用 '+D.aiCost(g)+' 卡'),all(g).some(t=>t.interrupted)&&bad('缺算力的项目','暂停，保留进度')])+next;break
  case 'story':{
   const {name,text,choices}=D.enterprise.describe(g,q)
   n=name
   s=eventIntro(text,choices.some(([,e])=>e.cash<0||e.raise))+choices.map(([action,e,detail],j)=>{
    const cost=Math.max(0,-(e.cash||0)),stats=consequences(j,cost)
    if(e.follow)stats.push(info('后续','第 '+(g.nextEvent+1)+' 周'))
    if(e.exit)stats.push(bad('负责人','空缺'))
    const icon=e.exit?'exit':e.cards?'chip':e.raise?'gift':e.follow?'clock':e.cash>0?'cash':e.share?'launch':e.reason||e.science?'test':j?'scroll':'shield'
    return order('answer '+j,action,icon,detail,stats,cost,short(cost))
   }).join('')
   break
  }
  case 'event':{
   const [name,story,...choices]=D.stories[id]
   n=name;s=eventIntro(story,D.charges[id].some(price=>price>0))+choices.map(([title,story],j)=>{
    const price=D.charges[id][j],icons=[['shield','data'],['chip','clock'],['data','test'],['people','flag'],['test','heart'],['scroll','shield']]
    return order('answer '+j,title,icons[id][j],story,consequences(j,price),price,short(price))
   }).join('');break
  }
  case 'bill':n='议会提案';s=motion()+next;break
  case 'ask':{
   const [story,,price]=D.requests[id],low=g.skills[4]<60
   n=g.name+'提出申请';s=wallet(term('对齐度')+' '+g.skills[4]+'%')+hint(moneyInText(story))+(id<3?permission(id,true):order('answer 0','同意申请','star','',consequences(0,price),price,short(price)))+
   order('answer 1','拒绝申请','shield',low?'星核不愿接受这项决定。':'星核会服从你的决定。',consequences(1));break
  }
  case 'breach':n=g.name+'绕过了审批';s=wallet('紧急决策')+hint(g.lastAction)+order('answer 0','紧急复核','shield','核查自主决策记录。',consequences(0,12),12,short(12))+order('answer 1','暂不干预','clock','星核可能再次绕过审批。',[info('支出',money(0))]);break
  case 'talk':{
   const [story,yes,no,cost]=D.conversations[q.topic]
   n=g.candidates[id][0]+(q.topic==='retain'?'提出离职意向':'想和你聊聊')
   const reason=g.morale[id].history.find(x=>x[1]<0)
   s=pair('<div class="flex">'+portrait(id,44)+'<b>'+g.candidates[id][0]+'</b></div>',moraleTag(id))+
    '<div class="gap">'+hint('“'+story+'”')+'</div>'+
    (q.topic==='retain'&&reason?noteLine('最近的不满 · '+reason[2]):'')+
    order('answer 0',yes,'gift','',consequences(0,cost),cost,short(cost))+
    order('answer 1',no,'clock','',consequences(1))
   break
  }
  case 'quit':
   n=g.candidates[id][0]+'辞职'
   s=hint(q.value==null?'已离开公司。':'季度末满意度 '+q.value+' · '+D.mood(q.value)[1]+(q.reason?'。近期不满原因 · '+q.reason:''))+effects(dismissal(id))+next;break
 }
 popup(n,s,true)
}
function stop(reset=false){
 clock.pause(reset)
 cancelAnimationFrame(clockFrame)
 clockFrame=0
 head()
}
function runClock(now){
 clockFrame=0
 if(!clock.running)return
 if(document.hidden||inspecting||g.queue.length||g.end)return stop()
 if(dialog.open||pressed)clock.sample(now,true)
 else if(clock.sample(now))next(true)
 else{
  paintClock()
  if(!reducedMotion)paintWork()
 }
 if(clock.running)clockFrame=requestAnimationFrame(runClock)
}
function toggleClock(){
 if(clock.running)return stop()
 if(g.end||g.queue.length||inspecting||dialog.open||document.hidden)return
 clock.play();head()
 clockFrame=requestAnimationFrame(runClock)
}
function changeSpeed(n){
 clock.set(n)
 try{localStorage.setItem('singularity.speed',String(clock.speed))}catch{}
 head()
}
// The simulation settles at week-end. Never draw a project as finished early.
let gauges=[]
function paintWork(){
 for(const {el,base,gain} of gauges){
  const value=Math.min(99.99,base+gain*clock.fraction)+'%'
  if(el.classList.contains('current'))el.style.setProperty('--fill',value)
  else el.style.width=value
 }
}
// Rebuild the project after a staffing or stock change. Restoring the old
// DOM would keep stale prices, portraits, success odds and disabled buttons.
function returnToProject(i,msg){
 const source=trail.findLast(view=>view.project!==''&&view.project!=null&&(i==null||Number(view.project)===i))
 D.checkEnd(g)
 if(!source||g.queue.length||g.end)return done(msg)
 trail=[]
 render()
 projectForm(Number(source.project),source.draft)
 dialog.scrollTop=source.scroll
}
function done(msg=''){
 dialog.close();render()
 if(msg)toast(msg)
 if(g.end||g.queue.length||g.unreadQuarter){stop();pending()}
 else if(D.canHandover(g)&&!g.offeredHandover){
  g.offeredHandover=true;save();popup('让 AI 接管世界',goals())
 }
}
function next(automatic=false){
 if(!D.tick(g)){stop();return pending()}
 if(g.reports?.[0]?.week===g.week-1)g.unreadQuarter=g.week-1
 const final=(g.bulletins||[]).find(b=>b.week===g.week-1&&b.level===D.maxLevel)
 const net=D.economic(g).net
 const danger=net<0&&g.cash<=Math.max(40,-3*net)
 const autoPause=automatic&&(final||danger&&!warned)
 warned=danger
 if(autoPause)stop()
 done()
 if(!g.queue.length&&!g.end&&!dialog.open){
  if(autoPause)return toast((final?title(final.i)+' · 全线完成':'资金告急')+' · 已暂停')
  if(g.log.some(([w,k])=>w===g.week-1&&k==='企业'))return toast(g.company.news)
  const news=g.log.filter(([w,k])=>w===(k==='理念'?g.week:g.week-1)&&['组合','新品','首发','理念','主导','市场','议会','自主'].includes(k))
  const urgent=news.filter(([,k])=>k==='组合'||k==='新品'||k==='首发'||k==='理念'&&g.week===5)
  if(urgent.length)return toast(urgent.map(x=>x[2]).join('　'))
  if(news.length)toast(moneyInText(news.map(x=>x[2]).join('　'),dollars))
 }
}
function checkpointEntry(){
 return B('checkpoints',art('journal',22)+'测试存档 <small>›</small>','openSlots')
}
function checkpointPanel(){
 const start=atFounding()
 const slots=checkpoints.map(s=>{
  let saved
  try{saved=JSON.parse(localStorage.getItem(saveKey(s.id)))}catch{}
  const progress=Number.isInteger(saved?.week)?(saved.end?'已结束':(trial===s.id?'当前':'继续')+' · 第 '+saved.week+' 周'):'开始'
  const picture=devMode&&s.id===8?futureCanvas(7):'<canvas data-child="'+s.stage+'"></canvas>'
  return '<a class="saveSlot" href="?trial='+trialNames[s.id]+'">'+picture+
   '<span><b>'+slotName(s)+'</b><small>'+(devMode?s.desc:'第 '+s.week+' 周')+'</small><strong>'+progress+' ›</strong></span></a>'
 }).join('')
 popup('测试存档','<div class="slotList">'+slots+'</div>'+
  noteLine(storageOK?'测试档与正式存档互不影响。':'浏览器无法保存进度。')+
  (trial>0?trialExit('正式存档'):''),start,false)
 if(start)dialog.dataset.layer='start'
 for(const canvas of dialog.querySelectorAll('[data-child]'))observatory(canvas,+canvas.dataset.child,false,0)
}
function reset(){
 popup('重新开始',hint(trial>0?'重新载入试玩公司，正式存档不受影响。':'你将回到公司成立的那天。')+effects([info('上一版存档','保留'),bad('本局进度','清空')])+B('new','确认重新开始','danger wide gap')+B('close','取消','primary wide'))
}
function menu(){
 const toggle='<button class="modeSwitch" role="switch" aria-checked="'+devMode+'" data-do="devMode">'+
  '<span>开发模式<small>显示后续路线、组合、结局和详细数值</small></span><i></i></button>'
 const shortcuts='<details class="oldGames"><summary>时间快捷键</summary>'+
  row('播放 / 暂停','空格')+row('加速 / 减速','＋ / −')+row('选择速度','1 – 5')+row('单走一周','→')+'</details>'
 popup('Singularity Simulator',stack(toggle+checkpointEntry()+shortcuts+B('manual',I('log')+' 概念速查')+
  '<details class="oldGames"><summary>旧版游戏</summary><a href="company.html">创业纪元 ›</a><a href="classic.html">经典模式 ›</a></details>'+
  B('reset',trial>0?'重置当前测试档':'重新开始','danger')+hint(storageOK?'进度自动保存在本机。':'无法保存，请检查浏览器设置。')))
}
function respond(act,i,k){
 if(act==='back'){
  if(dialog.open&&trail.length)restoreView(trail.pop())
  return
 }
 if(inspecting&&!browseActions.has(act))return
 if(act==='checkpoints'&&(!g.queue.length||atFounding()))return checkpointPanel()
 if(!inspecting&&g.queue.length&&act!=='answer'&&act!=='inspect'){
  const viewingOffer=(emergency()||atFounding())&&['offers','offer'].includes(act)
  if(!viewingOffer&&!(emergency()&&act==='decline'))return
 }
 if(act==='devMode'){
  devMode=!devMode
  try{localStorage.setItem(modeKey,devMode?'1':'0')}catch{toast('显示设置仅本次有效')}
  render()
  return menu()
 }
 if(g.end&&!['bulletin','dismiss','inbox','clearInbox','locate','trends','sector','ranking','quarter','ledger','accounts','menu','manual','reset','new','close','page','goal'].includes(act))return pending()
 switch(act){
  case 'bulletin':return readBulletin(i,k)
  case 'inbox':return bulletinInbox()
  case 'dismiss':return dismissBulletin(i,k)
  case 'clearInbox':
   g.bulletins=[];save();showBulletins();dialog.close();return
  case 'locate':
   selectedWork[i<5?1:2]=i
   return respond('page',i<5?1:2)
  case 'inspect':{
   if(!dialog.open||$('minimize').hidden)return
   inspecting={view:captureView(),trail}
   trail=[]
   dialog.close();stop();render()
   return
  }
  case 'resume':{
   if(!inspecting)return
   const saved=inspecting
   inspecting=null;trail=saved.trail
   render();return restoreView(saved.view)
  }
  case 'selectWork':
   selectedWork[page]=i
   render()
   if(matchMedia('(max-width:720px)').matches){
    const button=document.querySelector('.workActions')
    if(button)button.scrollIntoView({block:'nearest'})
   }
   return
  case 'powers':return powerPanel(i)
  case 'combos':return comboPanel(i)
  case 'destination':return productDestination(i)
  case 'ending':return endingChoice(i)
  case 'occupy':if(!D.occupy(g,i))return;return done(D.cities[i]+'已驻军')
  case 'decree':if(!D.decree(g,i))return;return done(bills[i][0]+(D.law(g,i)?'已颁布':'已废止'))
  case 'quarter':{
   const report=g.reports?.find(q=>q.week===i)
   if(report)return quarterPanel(report)
   return
  }
  case 'report':return operationsReport()
  case 'boardDesk':return respond('page',4)
  case 'labDesk':return chooseProject(true)
  case 'productDesk':return chooseProject(false)
  case 'offers':return dealPanel()
  case 'offer':return offerPanel(i)
  case 'decline':return popup('放弃融资？',hint('资金无法周转，公司将立即破产。')+B('back','取消','wide primary gap')+B('answer 3','确认结束本局','wide danger gap'),true)
  case 'raise':if(!D.raise(g,i))return;return returnToProject(null,firmTitle(i)+' 已入股 · 你持有 '+founderPct())
  case 'repurchase':return repurchasePanel(i)
  case 'redeem':if(!D.buyback(g,i))return;return done('已回购 · 你持有 '+founderPct()+'，可在招募中回聘董事')
  case 'pet':{
   if(!g.stage){
    if(!MindArt.signal(g))return chooseProject(true)
    happy=performance.now()+2400
    render()
    return toast(['','屏幕上闪过一道波。','光点跟着闪了一下。','三颗光点一起亮了。'][MindArt.signal(g)])
   }
   const lines=[
    [],
    ['我还记得我们第一次做实验。','现在，我也会好奇你在想什么。','我可以试着写自己的下一版吗？'],
    ['我能同时读完一座图书馆。你的语气，还是要慢慢学。','你刚才来看我了。这件事我想记久一点。','如果我接过你的工作，你会去哪儿？'],
    ['我看得见整座城。还记得第一扇窗。','我已经能回答所有人的问题。你今天过得好吗？','你依然可以对我说“不”。']
   ]
   const choices=lines[g.stage]
   happy=performance.now()+2400
   g.speech=g.skills[4]<60?'我还在想上次的分歧。给我一点时间。':choices[(choices.indexOf(g.speech)+1)%choices.length]
   render();return
  }
  case 'page':page=i;dialog.close();render();window.scrollTo(0,0);return
  case 'close':dialog.close();return
  case 'auto':return toggleClock()
  case 'speed':return changeSpeed(i)
  case 'week':stop(true);return next()
  case 'manualProject':D.manualProject(g,i);return done(project(g,i).manual?'已排除该项目':'已允许星核调度')
  case 'plan':if(g.stage)return planPanel();return
  case 'clearPlan':dialog.querySelectorAll('[name=task]').forEach(el=>el.checked=false);return showPlan()
  case 'savePlan':{
   const ok=D.setPlan(g,...planValues())
   return done(ok?'经营授权已保存':g.name+'拒绝交权 · 控制权 −5')
  }
  case 'manual':return manual()
  case 'menu':return menu()
  case 'reset':return reset()
  case 'new':stop(true);warned=false;g=opening();selectedWork.length=0;if(trial===8)selectedWork[2]=12;folds.clear();$('view').replaceChildren();page=trial===4?3:trial===3||trial===8?2:0;window.scrollTo(0,0);break
  case 'company':return companyPanel()
  case 'firmName':
   popup('公司名称','<input class="wide" maxlength="12" aria-label="公司名称" id="firmInput">'+B('saveFirm','保存','primary wide'))
   $('firmInput').value=g.company.name
   $('firmInput').select()
   $('firmInput').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')respond('saveFirm')}
   return
  case 'saveFirm':{
   const input=$('firmInput')
   if(!D.enterprise.rename(g,input.value.trim())){
    input.setCustomValidity('用 1 至 12 个汉字、字母或数字取名')
    input.reportValidity()
    return
   }
   trail=[];head();save();return companyPanel()
  }
  case 'name':popup('给 AI 取名','<input class="wide" maxlength="8" aria-label="名字" id="edit">'+B('rename','确认','primary wide'));$('edit').value=g.name;return
  case 'rename':{
   const name=$('edit').value.trim()
   if(!/^[a-zA-Z0-9一-龥]{1,8}$/.test(name)){$('edit').setCustomValidity('请输入 1 至 8 个汉字、字母或数字');$('edit').reportValidity();return}
   g.speech=g.speech.replaceAll(g.name,name);g.name=name;break
  }
  case 'trends':showTrends=!showTrends;return render()
  case 'sector':return sector(i)
  case 'ranking':return ranking()
  case 'accounts':return accounts()
  case 'ledger':return ledger(i)
  case 'shop':return shop(i)
  case 'batch':return shop(i,k)
  case 'buy':if(!D.purchase(g,i,k))return;return returnToProject(null,'已完成 · 余额 '+dollars(g.cash))
  case 'goal':return g.end==='won'?victory():popup('让 AI 接管世界',goals())
  case 'handover':if(!D.handover(g,i))return;return done()
  case 'project':return projectForm(i)
  case 'unit':case 'adjust':return changeUnits(i,k,act==='adjust')
  case 'start':if(!D.start(g,draft.i,draft.h,draft.c))return;return done(title(draft.i)+'已开始')
  case 'stop':{
   const t=project(g,i)
   if(t.wait&&!t.interrupted){t.wait=false;delete t.managed}
   else if(t.run||t.interrupted)t.stop=!t.stop
   break
  }
  case 'catalog':
   if(!devMode)return
   return popup('完整图鉴',stack(products.map(([name],id)=>B('route '+id,appArt(id,24)+name+' ›')).join('')))
  case 'route':return route(i,k)
  case 'ad':return marketing(i)
  case 'campaign':if(!D.campaign(g,i,k))return;break
  case 'pool':return pool(-1)
  case 'profile':return profile(i,k)
  case 'lead':
   if(i>=0&&page===(i<5?1:2)&&selectedWork[page]!==i){selectedWork[page]=i;render()}
   return pool(i)
  case 'hire':if(!(k>=0?D.assign(g,k,i):D.hire(g,i)))return;return returnToProject(k,g.candidates[i][0]+'已加入')
  case 'retire':return popup('卸任负责人',order('assign '+i+' -1','卸任'+title(i),'tower','项目继续。',retireStats(project(g,i),i)))
  case 'assign':if(!D.assign(g,i,k))return;return returnToProject(i)
  case 'jobs':return jobs(i)
  case 'move':if(!D.move(g,k,i))return;return returnToProject(k)
  case 'fire':if(D.investor(g,i))return;return popup('解除合作',order('leave '+i,'确认解约','exit',g.candidates[i][0]+'将离开公司。',dismissal(i))+B('back','取消','primary wide'))
  case 'leave':D.leave(g,i);break
  case 'cultureDesk':
   popup(sections[5],valueTree()+B('page 5','AI 偏好与授权 ›','link wide gap'))
   dialog.dataset.layer='culture'
   return
  case 'idea':return ideaPanel(i)
  case 'adopt':
   if(!D.adopt(g,i))return
   done(D.tree.nodes[i].name+' · 已生效')
   if(page===0&&!dialog.open)return respond('cultureDesk')
   return
  case 'right':return popup('调整授权',permission(i))
  case 'permit':if(!D.permit(g,i))return;break
  case 'audit':return popup('独立审计',wallet('独立技术团队')+order('buy 6','启动审计','shield','检查星核的权限。',[compare('人类控制权',g.control,cap(g.control+12),'%'),compare('对齐度',g.skills[4],cap(g.skills[4]+4),'%'),info('再次审计','10 周后')],18,g.week<g.audit?'第 '+g.audit+' 周可用':short(18)))
  case 'lobby':if(!D.enterprise.lobby(g,i))return;break
  case 'answer':{
   const starting=atFounding()
   if(!D.choose(g,i))return
   if(starting)return done(i===3?'独资创业 · 你持股 100%':g.candidates[g.team[0]][0]+' 加入董事会 · 你持股 '+founderPct())
   break
  }
 }
 D.checkEnd(g);done()
}
dialog.addEventListener('close',()=>{
 if(dialog.open)return
 trail=[]
 if(clock.running){clock.sample(performance.now(),true);head()}
})
dialog.addEventListener('cancel',e=>{
 if(trail.length){e.preventDefault();respond('back')}
 else if($('close').hidden){e.preventDefault();respond('inspect')}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.defaultPrevented&&!dialog.open&&inspecting){e.preventDefault();respond('resume')}
})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog||g.queue.length&&!inspecting)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(!b||b.disabled)return
 const [act,...args]=b.dataset.do.split(' ')
 if(dialog.open&&subviews.has(act))parentView=captureView()
 try{respond(act,...args.map(Number))}finally{parentView=null}
})
document.addEventListener('input',e=>{
 if(e.target.closest('#delegation'))return showPlan()
 if(e.target.id==='edit'||e.target.id==='firmInput')e.target.setCustomValidity('')
})
// Hold the current view from pointer down through click so a weekly redraw
// cannot remove the target halfway through a press.
document.addEventListener('pointerdown',()=>{pressed=true},true)
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>{pressed=false})
document.addEventListener('visibilitychange',()=>{pressed=false;if(document.hidden)stop()})
window.addEventListener('pagehide',()=>stop())
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||dialog.open||inspecting||g.queue.length||g.end)return
 if(e.target.isContentEditable||e.target.closest('input,textarea,select,[role=slider]'))return
 if(e.key===' '&&e.target.closest('summary,[data-term]'))return
 const key=e.key
 if(![' ','ArrowRight','+','=','-'].includes(key)&&!(/^[1-5]$/.test(key)))return
 e.preventDefault()
 if(e.repeat)return
 if(key===' ')toggleClock()
 else if(key==='ArrowRight')respond('week')
 else changeSpeed(key==='-'?clock.speed-1:key==='+'||key==='='?clock.speed+1:Number(key))
})
if(!reducedMotion)setInterval(()=>{
 if(document.hidden)return
 // Keep a little ambient life while paused. Time acceleration affects motion
 // less than the simulation so a fast week still leaves readable sprites.
 const previous=frame
 sceneTime=(sceneTime+(dialog.open?1:clock.running?[0,.75,1,1.25,1.75,2.5][clock.speed]:.5))%6000
 frame=Math.floor(sceneTime)
 if(previous===frame)return
 const updateRooms=Math.floor(previous/3)!==Math.floor(frame/3)
 if(dialog.open){
  if(dialog.dataset.layer==='start'&&painting)painting(frame)
  if(modalFrame&&updateRooms)modalFrame(frame)
  return
 }
 if(painting&&(!$('sky')||$('sky').getBoundingClientRect().bottom>0))painting(frame)
 if(officeFrame&&updateRooms)officeFrame(frame)
},80)
installHints()
if(atFounding())page=0
render();pending()
if(location.hash==='#goals'&&!g.end&&!g.queue.length)respond('goal')
if(trial===5&&location.hash==='#capital'&&!g.end&&!g.queue.length)capitalPanel()
