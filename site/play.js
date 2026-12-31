'use strict'
const trialNames=['','agi','asi','discovery','markets','capital','founding','studio','future','plots','singularity','quarter','launch','interview','negotiation','hire','salary','chronicle','prices','partners','size','debut','workshop','compute','society','parliament','living','ideas','video','chips','hardware','leads','rivals','race','cloud','hearing-start','hearing-star','hearing-giant','hearing-fab','factions','audit','leak','sponsor','coalition','crisis','state-fund','directors','branches','economy','initiate','deadline','challenge','abundance','kingmakers','legion','counterbid']
const trial=trialNames.indexOf(new URLSearchParams(location.search).get('trial')?.replace(/^god$/,'singularity').replace(/^rivalry$/,'prices'))
const interviewTrial=({13:4,14:4,15:4,16:3})[trial]
const saveKey=id=>'adventIV.network.6'+(id>0?'.trial'+id:'')
const D=IV,$=id=>document.getElementById(id),dialog=$('modal'),key=saveKey(trial)
const {skills,markets,products,stages,rights,bills,values,motives,round,cap,lv,all,project,allocation,reserved,role,title,owns,post,robots}=D
// A local display preference, shared across saves. Never unlocks a project.
const modeKey='singularity.developer'
let devMode=false
try{devMode=localStorage.getItem(modeKey)==='1'}catch{}
const slotName=s=>devMode?s.name:({1:'AGI',2:'ASI',8:'ASI · 多线运营',10:'奇点'})[s.id]
const trialSlot=checkpoints.find(s=>s.id===trial)
const trialTitle=()=>trialSlot?slotName(trialSlot):({3:'新品竞赛',4:'行业竞争',5:'股权融资',9:'总部工位',11:'季度报告',12:'新品发布',13:'合伙人面试',14:'合伙人面试',15:'带队承诺',16:'周薪谈判',17:'世界编年史',18:'价格战',19:'公司合作',20:'企业规模',21:'首次定价',22:'续研受阻',23:'算力告急',24:'失业潮',25:'议会交锋',26:'全民教育',27:'理念分歧',28:'AI 影像',29:'自研芯片',30:'芯片竞赛',31:'谁来带队',32:'随机对手',33:'全球首次突破',34:'云算力与工程师',35:'初创企业',36:'明星企业',37:'科技巨头',38:'超级企业',39:'国防订单',40:'用途争议',41:'内部举报',42:'联合提案',43:'芯片与选票',44:'紧急质询',45:'国家战略投资',46:'董事会分歧',47:'四条新产品线',48:'推广自动化',49:'发起接管',50:'最后八周',51:'挑战对手',52:'全民供给',53:'商业联盟',54:'机械军团',55:'逆转裁决'})[trial]??'创业起点'
const trialProduct={8:D.PRODUCT.ECONOMY,28:D.PRODUCT.VIDEO,29:D.PRODUCT.CHIP,31:D.PRODUCT.CHAT,47:D.PRODUCT.RESCUE}[trial]
const trialPage=trial===45||trial===46?4:[4,19,20,30,32].includes(trial)?3:trial===27?5:[24,25,26,35,36,37,38,39,40,41,42,43,44].includes(trial)?6:
 trialProduct!=null||[3,22].includes(trial)?2:0
function selectTrialProduct(){
 selectedWork.length=0
 if(trialProduct!=null)selectedWork[2]=D.productJob(trialProduct)
}
selectTrialProduct()
societyView=trial>=39&&trial<=41?1:0
groupIndex=partyIndex('security')
const industryStart=location.hash==='#ranking'||trial===33?2:location.hash==='#industry'?0:location.hash==='#markets'||showTrends||trial===4?1:0
let industryView=industryStart
let g,page=['#culture','#charter'].includes(location.hash)?5:location.hash==='#home'?0:location.hash==='#industry'||industryStart?3:trialPage,notice,painting,officeFrame,modalFrame,happy=0,frame=0,storageOK=true
const slot=createSaveSlot(key,D.restore)
const loaded=slot.load()
let recovery=loaded.problem
g=loaded.game??opening(D,trial)
delete loaded.game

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
 root.querySelectorAll('[data-finale]').forEach(finaleArt)
 root.querySelectorAll('[data-assembly]').forEach(assemblyScene)
 root.querySelectorAll('[data-future]').forEach(futureArt)
 root.querySelectorAll('[data-art]').forEach(el=>{
  const id=el.dataset.art
  const firm=/^r[1-6]$/.test(id)?Number(id[1]):0
  const logo=firm&&g?.foes[firm-1]?.profile.logo
  if(!logo)return drawArt(el)
  const c=el.getContext('2d')
  c.clearRect(0,0,18,18)
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
   if(!(logo&(1<<(3*y+Math.min(x,4-x)))))continue
   c.fillStyle=y===0?'#fff2ce':firmColors[firm]
   c.fillRect(2+x*3,2+y*3,3,3)
  }
 })
 root.querySelectorAll('[data-firm-sky]').forEach(firmSky)
 root.querySelectorAll('[data-district]').forEach(el=>district(el,+el.dataset.district))
}
// Keep native disabled behavior. Both rendered and live-updated controls
// expose the same plain-text explanation to hover and assistive technology.
function disabledAttrs(why){
 if(!why)return ''
 const text=why.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 return 'disabled data-reason="'+text+'" aria-description="'+text+'" '
}
function setDisabled(button,why){
 button.disabled=!!why
 if(why){
  button.dataset.reason=why
  button.setAttribute('aria-description',why)
 }else{
  delete button.dataset.reason
  button.removeAttribute('aria-description')
 }
}
const B=(act,text,cls='btn',why='',label='')=>'<button data-do="'+act+'" class="'+cls+'" '+disabledAttrs(why)+(label?'aria-label="'+label+'"'+(why?'':' title="'+label+'"'):'')+'>'+text+'</button>'
for(const key of ['back','minimize','close'])$(key).innerHTML=I(key)
const tool=(action,icon,tip,style='')=>'<button class="tool '+style+'" data-do="'+action+'" aria-label="'+tip+'" data-tip="'+tip+'">'+I(icon)+'</button>'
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
const short=n=>g.cash<n?'资金还差 '+dollars(n-g.cash):''
const lead=t=>t.lead<0?t.lead===-2?g.name:'指派负责人':g.candidates[t.lead][0]
const portrait=(k,n)=>art('face'+g.candidates[k][4],n)
const avatar=(t,n=26)=>t.lead>=0?portrait(t.lead,n):I(t.lead===-2?'mind':'team')
const appArt=(i,n=36)=>projectIcon(D.productJob(i),n)
const sections=['总部','研究院','产品工坊','行业竞争','董事会','文化与理念','社会与议会','经营记录']
const shortNames=['总部','研究','产品','竞争','董事会','理念','社会','记录']
const dockIcons=['office','flask','parcel','earth','people','culture','hall','journal']
const tones=['blue','purple','gold','green','green']
const logo='<svg class="brandmark" viewBox="0 0 32 32" fill="#67f4d0"><path d="M14 1h4v5h3v5h5v3h5v4h-5v3h-5v5h-3v5h-4v-5h-3v-5H6v-3H1v-4h5v-3h5V6h3Z"/><path fill="#14243a" d="m16 9 7 7-7 7-7-7Z"/><path fill="#fff" d="M14 14h4v4h-4zm11-12h4v4h-4Z"/></svg>'
function save(){
 if(recovery)return
 const ok=slot.save(g)
 if(!ok&&storageOK)toast('未能保存，请检查存储空间或其他游戏窗口。')
 storageOK=ok
}
function toast(s){$('toast').textContent=s;clearTimeout(notice);notice=setTimeout(()=>$('toast').textContent='',2600)}
// During a decision, browsing uses the live read-only views. The queue stays
// intact. No action may change the facts underneath a pending choice.
let inspecting=null,trail=[],parentView=null
// Keep the live controls, not a copy of the game. Only drill-down actions
// can push a view. Decisions and purchases always leave the dialog stack.
const subviews=new Set('civil civilConfirm deals terms exitDeal pricing rivalBook goodNews careerNote interview followPromise offers offer decline repurchase profile lead pool jobs retire fire debate idea manual checkpoints reset firmName project route destination powers plan right pilot sector ledger accounts combos ending goal shop report'.split(' '))
function captureView(){
 return {name:$('heading').textContent,project:dialog.dataset.project,layer:dialog.dataset.layer,locked:$('close').hidden,
  minimizable:!$('minimize').hidden,nodes:[...$('content').childNodes],scroll:dialog.scrollTop,
  animate:modalFrame,draft,focus:document.activeElement}
}
const resumeLabel=()=>g.queue.length||inspecting.view.locked?'返回事件':'返回窗口'
const inspectReason=()=>inspecting?'当前只读，请先处理「'+inspecting.view.name+'」':''
$('resumeEvent').addEventListener('click',()=>respond('resume'))
function windowBar(locked,minimizable){
 const resume=$('resumeEvent')
 resume.hidden=!inspecting
 if(inspecting){
  resume.querySelector('span').textContent=inspectReason()
  resume.querySelector('b').textContent=resumeLabel()+' ›'
 }
 const toList=!locked&&!trail.length&&guideVisit?.modal
 $('back').hidden=!trail.length&&!toList
 $('back').classList.toggle('toList',!!toList)
 $('back').dataset.tip=toList?'返回解锁清单':trail.length?'返回 · '+trail.at(-1).name:'返回'
 $('back').setAttribute('aria-label',toList?'返回解锁清单':'返回')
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
const browseActions=new Set('civil back party faction deals terms exitDeal pricing rivalBook goodNews chronicle careerNote company bulletin inbox locate cultureDesk debate idea powers combos destination selectWork report boardDesk productDesk labDesk page close resume shop ledger accounts goal project route lead pool profile jobs pilot right plan manual sector trends repurchase quarter'.split(' '))
function readOnly(root){
 if(!inspecting)return
 for(const b of root.querySelectorAll('button[data-do]')){
  if(!b.disabled&&!browseActions.has(b.dataset.do.split(' ')[0])){
   b.removeAttribute('title')
   setDisabled(b,inspectReason())
  }
 }
}
// One tab per result, keyed by the week and project so that rapid turns can't
// redirect a pending click to a different result.
function resultInfo(item){
 const {i,level,failed,retry,before,after}=item
 if(item.rescued)return ['gold','保住进度',item.rescued+' · 从 75% 重试']
 if(failed)return ['red','研究失败',retry?'自动重试':'下次成功率提高']
 if(i<D.labCount){
  const unit=i===4?'%':''
  return ['blue','研究完成',before+unit+' → '+after+unit]
 }
 const id=D.productId(i)
 if(D.isChip(id)){
  const [label,value]=D.step(id,level-1).effects[0]
  return ['gold','研发完成',label+' '+value]
 }
 return [level===D.limit(id)?'gold':'green',D.isWorld(id)?'文明项目完成':level===1?'产品上线':level===D.limit(D.productId(i))?'全线完成':'研发完成',products[D.productId(i)][5][level-1][0]]
}
function resultButton(item,full=false){
 const {week,i}=item,[tone,status,detail]=resultInfo(item)
 const heading=(i<D.labCount?skills[i]:title(i))+' · '+(status==='产品上线'?'上线':status)
 return B('bulletin '+week+' '+i,projectIcon(i,32)+'<span><b>'+heading+'</b><small class="'+tone+'">'+detail+'</small></span>'+
  (full?'<small>第 '+week+' 周 ›</small>':''),'resultButton')
}
function showBulletins(){
 const el=$('bulletins'),items=g.bulletins||[]
 const top=items.slice(0,3)
 const markup=renewalFlag()+priceFlag()+teamNewsFlag()+careerFlag()+top.map(item=>{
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
 const name=i<D.labCount?D.research[i][0]:D.isChip(D.productId(i))?title(i):detail
 const text=item.rescued?item.rescued+'找到了问题，团队从 75% 继续，不用再付开工费。':item.failed?(item.retry?'保留了一半进度，团队已开始重试。':'下次再试，成功率会提高。'):
  i<D.labCount?D.research[i][2]:stageCopy(D.productId(i),item.level-1)[1]
 const rows=item.failed?[]:i<D.labCount?[good(skills[i],detail)]:unlockStats(D.productId(i),item.level-1)
 dismissBulletin(week,i)
 const more=g.bulletins.length
 popup(status+' · '+title(i),'<div class="resultStory">'+projectIcon(i,56)+
  '<div><small>第 '+week+' 周</small><h2 class="'+tone+'">'+name+'</h2>'+noteLine(text)+'</div></div>'+
  effects(rows)+pair(D.isChip(D.productId(i))?B('shop 2','算力中心 ›','primary grow'):B('locate '+i,title(i)+' ›','primary grow'),
  (more?B('inbox',I('list')+' '+more,'btn',false,'剩余通知'):''),'gap'))
}
// Earlier saves appended unlock instructions to rank notices.
const rankNotice=text=>text.replace(/，(?:可以游说议员了|暂时无法游说议员|更多人才愿意加入)。$/,'。')
function companyPanel(){
 const {tier,name,down,news,follow}=g.company
 const {ranks,progress,coverage}=D.enterprise,next=ranks[tier+1]
 const sectors=g.markets.map((m,i)=>({i,value:coverage(m,i)})).sort((a,b)=>b.value-a.value)
 const users=D.enterprise.accounts(g),annual=D.enterprise.receipts(g)
 const requirement=(r,ratio=1)=>r.accounts?'用户 ≥'+headcount(r.accounts*ratio):r.paths.map(([count,n])=>(count===1?'任一行业':count+' 个行业')+'覆盖率 ≥'+n+'%').join(' 或 ')
 const targets=progress(g).map(({weeks})=>{
  const reached=next.accounts?users>=next.accounts:sectors[next.paths[0][0]-1].value>=next.paths[0][1]
  return pair(label(requirement(next),reached?'green':'muted'),label('年化营收 ≥'+dollars(next.annual),annual>=next.annual?'green':'muted'))+
   '<div class="reachGoal"><span>连续达标</span><i><b class="met" style="flex:none;width:'+100*weeks/next.weeks+'%"></b></i><strong>'+weeks+' / '+next.weeks+' 周</strong></div>'
 }).join('')
 const p=access()
 const rows=sectors.filter(({i})=>p.market(i)).map(({i,value})=>{
  const pct=value>0&&value<.1?'&lt;0.1':Math.floor(value*10+1e-8)/10
  return '<div class="reachRow"><span>'+markets[i][0]+'</span><i><b style="width:'+value+'%"></b></i><strong>'+(devMode?Number(value.toFixed(4)):pct)+'%</strong></div>'
 }).join('')
 const v=D.valuation(g),f=D.economic(g)
 const stats=[p.valuation?['估值',money(v.value)]:['资金',money(g.cash)],['周净利润',profit(f.net)],['已上线',g.lines.filter(t=>t.lv).length+' 款']]
 const skyline='<div class="companySky"><canvas data-district="0" width="176" height="72"></canvas>'+
  '<span><small>'+ranks[tier].name+'</small><b>'+name+'</b></span>'+
  (inspecting?'':tool('firmName','edit','修改公司名称'))+'</div>'
 const note=down?'<p class="red">还剩 '+(13-down)+' 周保住'+ranks[tier].name+'地位。'+requirement(ranks[tier],.75)+'，年化营收 ≥'+dollars(ranks[tier].annual*.75)+'。</p>':
  news?'<p class="gold">'+rankNotice(news)+'</p>':''
 const due=follow&&({jobs:'记者回访 · 保留至少 '+follow.people+' 名员工',paper:follow.published?'联合研究 · 等待复核':'联合研究 · 完成一次能力突破',court:'专利纠纷 · 等待判决',fork:'行业接口 · 观察竞品动向'})[follow.id]
 const roadmap=devMode?'<div class="gap">'+ranks.slice(1).map(r=>row(r.name,requirement(r)+' · '+dollars(r.annual)+' · '+r.weeks+' 周')).join('')+'</div>':''
 popup('公司概况',skyline+'<div class="companyStats">'+stats.map(([k,v])=>'<span><small>'+k+'</small><b>'+v+'</b></span>').join('')+'</div>'+
  (users||annual?pair(term('用户数')+' '+userCount(users),term('年化营收')+' '+money(annual)):'')+note+(due?row(due,'第 '+(g.nextEvent+1)+' 周'):'')+(p.industry?pair('<b>'+term('用户覆盖率')+'</b>',B('page 3 1','全球市场 ›','link'))+rows:'')+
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
   '<button data-do="resume" class="returnDecision">'+I('restore')+'<span></span></button>'
  const resume=turn.querySelector('.returnDecision')
  resume.querySelector('span').textContent='只读 · '+resumeLabel()+' ›'
  resume.dataset.tip=inspectReason()
  resume.setAttribute('aria-label',resumeLabel()+' · '+inspecting.view.name)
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
 for(const button of turn.querySelectorAll('button:not([data-do=menu])'))setDisabled(button,g.end?'本局已结束，无法继续推进时间':'')
 paintClock()
}
function paintClock(){
 const fill=$('elapsed')
 if(fill)fill.style.transform='scaleX('+clock.fraction+')'
}
function resources({load:c,net}){
 const stock=[
  ['cash','资金',dollars(g.cash),label(dollars(net,true)+'/周',net>=0?'green rate':'gold rate')],
  ['people','工程师',c.available,' / '+g.people],
  ['chip','算力',Math.max(0,allocation(g).cards),' / '+D.hearing.total(g)]
 ]
 return stock.map(([icon,name,value,unit],i)=>{
  const low=i===2&&c.short>0||i===0&&g.cash<40&&net<0
  return '<button data-do="shop '+i+'" aria-haspopup="dialog" data-help="'+name+'" class="'+(low?'overload':'')+'">'+
   art(icon,26)+'<span class="stockLabel">'+([g.capital.pending?'到账还有 '+(g.capital.pending.due-g.week)+' 周':g.capital.invite&&!g.capital.invite.accepted&&g.capital.invite.until>=g.week&&g.capital.stakes.length<3?'政府投资 ›':'资金',robots(g)?'待命工程师':'可用工程师','可调算力'][i])+'</span><span class="amount"><b class="'+(low?'red':'')+'">'+value+
   '</b><small>'+unit+'</small></span>'+(i&&typeof value==='number'?freeMeter(value,i===1?g.people:D.hearing.total(g)):'')+'<span aria-hidden="true" class="add">'+(i===2&&low?'!':'+')+'</span></button>'
 }).join('')
}
function availablePage(i,tab,p=access()){
 return p.nav[i]||i===7||i===3&&tab===2
}
function render(){
 CharacterArt.sync(g,D.tree)
 rememberFolds()
 const p=access()
 if(!availablePage(page,industryView,p))page=0
 const finances=D.economic(g)
 // Keep the dispatch controls available after the first actual shortage.
 if(!g.compute&&finances.load.short)g.compute=finances.load.settings
 syncGuides(finances.load)
 save();head();showBulletins()
 $('nav').innerHTML=sections.map((n,i)=>!p.nav[i]?'':B('page '+i,art(dockIcons[i],26)+'<span class="long">'+n+'</span><span class="brief">'+shortNames[i]+'</span>'+((i===5&&D.tree.available(g)||i===6&&(g.bill||D.hearing.active(g))||i===4&&g.team.some(k=>g.morale[k].value<50)||i===1&&g.labs.some(t=>t.wait)||i===2&&g.lines.some((t,id)=>t.wait||D.recentProduct(g,id)))?'<span class="badge">●</span>':''),page===i?'current':'')).join('')
 $('status').innerHTML=(p.publicOpinion?'<div class="flex">'+I('pulse')+' 社会反馈</div>'+societyRows():'')+(storageOK?'':'<div class="tiny red">本地存档不可用</div>')
 $('stock').innerHTML=resources(finances)
 const top=[B('goal',I('goal')+' 胜利目标','ghost'),(g.stage?B('plan','自主经营 ›','ghost'):'')+(!g.stage||!p.industry?B('page 3 2','全球模型榜 ›','ghost'):''),'<div class="flex">'+comboButton()+(devMode?B('catalog','完整图鉴','link')+B('goal','十二种结局 ›','link'):'')+'<small>'+term('产品发现')+'</small></div>',page===3?industryTabs():'',g.stage?B('right 0','自我改进 · 董事表决 ›','ghost'):'',tool('name','edit','修改 AI 名称'),page===6?societyTabs():'',B('chronicle',I('globe')+' 世界编年史 ›','ghost')][page]
 const warning=D.halted(g)?B('project 4','人类优先 · 行业停研。对齐度 ≥80% 时复工 ›','danger wide gap'):allocation(g).cards<0?B('shop 2','缺少 '+(-allocation(g).cards)+' 张算力卡，研发暂停。立即扩建 ›','danger wide gap'):!g.capital.pending&&finances.net<0&&g.cash<8*-finances.net?B('shop 0','现金不足 8 周，查看资金 ›','danger wide gap'):''
 document.body.classList.toggle('atHQ',page===0)
 document.body.dataset.stage=g.stage
 const railScroll=document.querySelector('.productRail')?.scrollTop||0
 $('view').dataset.page=page
 $('view').innerHTML=page===0?headquarters():(trial>0?'<div class="sampleBar">'+trialTitle()+' 试玩 · 独立存档'+trialExit()+'</div>':'')+warning+pair('<h1>'+(page===3&&!p.industry?'全球模型榜':sections[page])+'</h1>',top,'pageTitle')+[headquarters,labs,workshop,industryPage,team,constitution,senate,records][page]()
 if(page===2)positionRail(railScroll)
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
function societyRows(){
 const p=access()
 return (p.publicOpinion?row(term('公众支持'),g.support+'%'):'')+
  (p.politics?row(term('行业监管'),D.parliament.climate(g)):'')+
  (p.social?row(term('失业率'),round(g.unemployment)+'%')+row(term('生活水平'),round(D.economic(g).social.living)+'%')+row(term('监管强度'),g.reg+'/100')+socialImpact():'')
}
function roomView(i,full=false){
 const name=i<0?'董事会':title(i)
 return '<canvas class="workroom" data-room="'+i+'" '+(full?'data-full="1"':'')+' aria-label="'+name+' · 工作现场"></canvas>'
}
function officePanel(){
 const a=allocation(g)
 const offices=all(g).flatMap((t,i)=>t.run||t.wait||i>=D.labCount&&t.lv||t.lead!==-1?[i]:[])
 offices.sort((x,y)=>Number(project(g,y).run)-Number(project(g,x).run))
 const team=page===4
 const rooms=[...offices,-1].map(i=>{
  const t=project(g,i),hq=i<0,used=a.used[i]
  const caption=hq?'创始团队':title(i)
  const name=hq?'你'+(D.oversight(g)?' 等 '+(D.oversight(g)+1)+' 人':''):t.lead===-1?'':lead(t)
  const state=hq?{text:'董事会',tone:'muted'}:projectActivity(g,i)
  const cards=hq?0:used.cards+D.leadCards(t,i)
  const staff=hq?'空闲 '+a.people+' 人':(used.human?used.human+' 人 ':'')+(used.bots?used.bots+' AI ':'')+(cards?cards+' 卡':'')
  return B(hq?team?'pool':'page 4':'project '+i,
   pair('<b>'+caption+'</b>',label(state.text+(state.running?' · '+remaining(i,'余 '):''),state.tone))+roomView(i)+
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
 const items=[...g.log,[1,'公司','实验室通电了。你是唯一的创始人。']]
 return items.slice(offset,n).map(([w,k,t])=>'<div class="feed"><time>第 '+w+' 周</time><div>'+label('<b>'+k+'</b>',({失败:'red',拒绝:'red',自主:'purple',竞争:'gold',新品:'blue',首发:'gold',市场:'gold',科研:'blue',任命:'blue'})[k]||'green')+moneyInText(preferenceText(k==='企业'?rankNotice(t):publicNews(k,t)))+'</div></div>').join('')
}
function stateText(i,etaPrefix=''){
 const t=project(g,i)
 return t.run?researchPaused(g)?'暂停 · 缺算力':remaining(i,etaPrefix):t.wait?shortfall(launchCheck(g,i))||'下周继续':gate(g,i)||(t.lv?'待续研':'未立项')
}
function constitution(){
 const d=D.intent(g),p=access()
 const tree=valueTree()
 if(!p.near&&!p.control)return tree
 return '<div class="mindscape"><canvas id="sky" aria-label="'+MindArt.label(g)+'"></canvas>'+B('pet','<b>'+MindArt.label(g)+'</b><span>'+(g.stage?g.speech:MindArt.signal(g)?'发送信号':'打开研究院 ›')+'</span>','speakToAI')+'</div>'+tree+commandBar()+'<div class="cols">'+panel(g.name+'的意愿',noteLine(ideals[d][2])+motives.map((n,i)=>row(belief(i),g.will[i])+bar(g.will[i]/D.sum(g.will)*100,tones[i])).join(''),term('偏好'))+
 panel(term('人类控制权'),row(term('对齐度'),g.skills[4]+'%')+bar(g.skills[4])+(p.control?row('控制权',g.control+'%')+bar(g.control):'')+
 (g.stage&&g.skills[4]<60?noteLine('对齐度过低，控制权正在下降。'):'')+
 B('project 4','对齐研究','btn gap'))+'</div>'+
 (g.lastAction?'<div class="gap">'+hint(g.lastAction)+'</div>':'')
}
function records(){
 const reports=(g.reports||[]).map(q=>B('quarter '+q.week,D.calendar(g,q.week)+'<small>'+profit(q.income-q.cost)+'</small>'+I('chevron'),'qArchive')).join('')
 const latest=feed(10),past=feed(80,10)
 return '<div class="duo records">'+panel('公司大事记',latest+(past?fold('past','更早的记录',past):''))+
  (reports?panel('季度报告',reports):'')+'</div>'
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
function goals(){
 const next=[30,60,90,90][g.stage]
 const progress=g.skills.slice(0,4).map((n,i)=>'<div><b>'+projectIcon(i,21)+skills[i]+'</b><small>'+n+' / '+next+'</small>'+bar(Math.min(100,n/next*100),n>=next?'green':'blue')+'</div>').join('')
 const handoverBlock=D.canHandover(g)?'':g.end?'本局已结束':g.queue.length?'请先处理当前事件':
  g.cash<0?'请先补足资金缺口':g.control<=0?'人类已失去控制权':g.stage<3?'星核达到奇点后才能接管世界':'请先完成一条结局路线'
 const cards=D.worlds.map(([name,lore,deps,q,...choices],j)=>{
  const id=D.PRODUCT.ECONOMY+j
  if(!devMode&&!D.discovered(g,id))return ''
  if(!j)return '<section class="routeGoal">'+pair('<b>'+appArt(id,24)+' '+name+'</b>',
   B('civil','文明进度 '+(g.civil?.progress[0]||0)+'% ›','link'))+'</section>'
  const done=lv(g,id)
  return '<section class="routeGoal '+(done?'complete':'')+'">'+pair('<b>'+appArt(id,24)+' '+name+'</b>',
   !done?B('destination '+id,'查看项目 ›','link'):label('已完成','green'))+
   (done&&(devMode||D.canHandover(g))?'<h3>'+q+'</h3>'+choices.map(([action,title],i)=>B('ending '+(2*j+i),action+(devMode?' · '+title:'')+' ›','btn wide gap',handoverBlock)).join(''):!done&&D.missingProjects(g,id,0).length?projectLinks(id,0):'')+'</section>'
 }).join('')
 return pair('<b>'+(g.stage<3?'迈向 ':'已达到 ')+term(stages[Math.min(3,g.stage+1)])+'</b>','<span>'+term('人类控制权')+' '+g.control+'%</span>')+
  '<div class="goalSkills">'+progress+'</div>'+
  (g.stage<2&&!devMode?B('page 1','研究院 ›','wide gap'):
   (cards?'<h3>已发现的文明项目</h3>':noteLine('继续研发产品，发现文明项目。'))+
   '<div class="outcomes">'+cards+'</div>'+B('combos','研发图谱 ›','wide gap'))
}
function endingChoice(id){
 if(!D.canHandover(g)||!D.eligible(g).includes(id))return
 const [name,ids,action,,question]=D.endings[id]
 popup(products[ids[0]][0]+' · 确认交权','<div class="vista">'+ids.map(futureCanvas).join('')+'</div>'+
  hint(question)+noteLine('交权后本局结束。'+g.name+' 将接管世界，你会失去最后的否决权。')+
  B('handover '+id,action+' · 确认交权','primary wide gap'))
}
function victory(){
 const worlds=[
  '模型升级前，城市会收到一份安全报告。','各地的智能中枢连夜升级。','各地实验室都能训练自己的版本。','所有终端都连向同一个中枢。',
  '实验室终于有钱研究那些卖不出的发明。','昨天的发明，今天就送到了用户手中。',
  '学校按月寄出账单。','一旦对齐度跌破红线，实验室同时熄灯。','工人转行时，第一堂课由公司付费。','机器自己决定下一个研究课题。',
  '独立模型继承了相同的价值观。','外部授权合同一份接一份到期。','接入网络的人开始共享彼此的手艺。','星核在合伙人的梦里做实验。',
  '救援队守着城市的水厂和电网。','军团接管了城市的工厂。'
 ]
 const text=D.tree.active(g).filter(id=>id<12||(id<14?D.tree.linkedPeople(g,id).length:g.markets.some(m=>id===14?m.relief:m.garrison)))
  .map(k=>noteLine(worlds[k])).join('')
 const ending=D.endings[g.ending]
 popup('大胜 · '+(ending?ending[0]+'结局':'奇点降临'),'<canvas id="worldAI"></canvas>'+
  (ending?'<div class="vista">'+ending[1].map(futureCanvas).join('')+'</div>'+hint(ending[3].replaceAll('星核',g.name)):'')+
  '<p class="promise">你交出了最后的否决权。'+g.name+' 开始替世界做决定。</p>'+text+
  row('经营时间',g.week-1+' 周')+B('reset',trial===10?'重置试玩 · 再选其他结局':'重新开始','wide gap')+B('page 0','总部 ›','primary wide'))
 modalFrame=observatory($('worldAI'),3,false,0)
}
function shop(focus){
 if(focus===0)return capitalPanel()
 if(focus===1)return engineerPanel()
 if(focus===2)return computePanel()
}
function permission(i,asking=false){
 const {name:n,detail:s,icon}=rights[i],on=g.rights[i],resist=g.stage>=2&&g.skills[4]<60
 const count=all(g).filter(t=>t.lead===-2).length,headCards=D.sum(all(g).map(D.leadCards))
 const rows=on?(resist?[bad('交还权限','星核拒绝'),bad('控制权','−5')]:
  [info('自主操作','停止'),good('释放算力','+'+(i===0?D.selfCards(g):headCards)+' 卡'),i===1&&count>0&&info('AI 负责人','全部卸任')]):rightsStats(i)
 const preview=structuredClone(g)
 if(D.permit(preview,i))rows.push(...moodChanges(preview))
 if(!on&&i===0&&D.council.active(g).some(d=>d.kind==='rights'))rows.push(bad('重新授权','违反议会承诺'))
 if(asking)rows.push(info(motives[D.intent(g)]+'偏好','+1'))
 const topic=i===D.POWER.SELF?'self':'staff'
 const vote=!on&&rights[i].board?D.boardVote(g,topic):null
 return (vote?ballot(topic):'')+order(asking?'answer 0':'permit '+i,(on?'收回':'授权')+' · '+term(n),icon,on?'收回星核的这项权限。':s,rows,0,vote&&!vote.passed?vote.block:!on&&!i&&D.halted(g)?'停研中':!on&&!i&&allocation(g).cards<D.selfCost(g)?'需要 '+D.selfCost(g)+' 张空闲卡':'')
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
 delta('失业率',g.unemployment,state.unemployment,true,' 点')
 delta('监管强度',g.reg,state.reg,true)
 delta('人类控制权',g.control,state.control)
 skills.forEach((n,i)=>delta(i===4?'对齐度':n,g.skills[i],state.skills[i]))
 g.markets.forEach((m,i)=>delta(markets[i][0]+'市场份额',m.share,state.markets[i].share,false,' 点'))
 g.foes.forEach((f,i)=>delta(g.foes[i].profile.brand[0]+'能力',f.power,state.foes[i].power,true))
 if(q.kind==='event'&&q.id===1)out.push(k&&D.outageRate(g)<1?bad('研发速度 · 3 周','−'+(100-D.outageRate(g)*100)+'%'):good('研发进度','不受影响'))
 if(q.kind==='event'&&q.id===5&&k===1)out.push(info('放弃订单',money(22)))
 g.will.forEach((n,i)=>{if(state.will[i]!==n)out.push(info(motives[i]+'偏好',signed(state.will[i]-n)))})
 return out
}
function eventIntro(text,hasCost){
 return hint(text)+(hasCost?row('可用资金',coin(g.cash)):'')
}
function pending(){
 if(recovery){
  const backup=loaded.fallback
  const message=recovery==='unavailable'?'浏览器未开放本地存储。':'原存档已保留。'
  return popup('无法读取存档',hint(message)+stack([
   backup?B('recover','恢复备份 · 第 '+backup.week+' 周','primary wide'):'',
   B('temporary','临时试玩（不保存）','wide'),
   recovery==='invalid'?B('restartSlot','保留原文件并新开一局','wide'):''
  ].join('')),true,false)
 }
 if(g.end){
  if(g.civil?.final)return civilEnding()
  if(g.end==='won')return victory()
  const [n,s]={broke:['灯火熄灭','资金缺口未能补足，公司停止运营。'],lost:['最后一位董事',g.name+' 在接管世界前就夺走了公司。你已无法再指挥它。']}[g.end]
  return popup(n,'<p class="gap">'+s+'</p>'+row('经营时间',g.week-1+' 周')+row('已完成产品线',g.lines.filter((t,id)=>t.lv===D.limit(id)).length+' 条')+row('人类控制权',g.control+'%')+B('reset','重新开始','wide gap')+B('page 0','总部 ›','primary wide'))
 }
 const q=g.queue[0]
 if(!q&&g.launchNews?.length)return premiereReview(g.launchNews[0],true)
 if(!q&&g.premieres?.length)return premiereChoice(g.premieres[0])
 if(!q&&g.unreadQuarter){
  const report=g.reports?.find(r=>r.week===g.unreadQuarter)
  delete g.unreadQuarter
  stop();save()
  if(report)return quarterPanel(report,true)
 }
 if(!q)return awaitingGuide()?showGuides():undefined
 const id=q.id,next=B('answer 0','继续','primary wide')
 let n='',s=''
 switch(q.kind){
  case 'civil':return civilEvent(q)
  case 'statement':return statementPanel()
  case 'outreach':return outreachDialog(q)
  case 'founding':return foundingPanel()
  case 'bridge':return investmentOffersPanel()
  case 'frontier':return showFrontier(q.id)
  case 'promotion':case 'stage':return showMilestone(q)
  case 'marketRewards':
   n=q.changes.length>1?'行业奖励变动':q.changes[0].to>50?'获得行业奖励':'失去行业奖励'
   s=rewardReport(q.changes)+next
   break
  case 'story':{
   const {name,text,choices}=D.enterprise.describe(g,q)
   n=name
   s=eventIntro(text,choices.some(([,e])=>e.cash<0||e.raise))+choices.map(([action,e,detail],j)=>{
    const cost=Math.max(0,-(e.cash||0)),stats=consequences(j,cost)
    if(e.policy==='civil')stats.push(good('企业智能体获客','×1.5'))
    if(e.policy==='full')stats.push(good('企业智能体收入','+25%'))
    if(e.protocol==='review')stats.push(bad('每轮自我改进','+2 周'),good('每轮对齐度损失','少 1 点'))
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
  case 'bill':n='议会提案';s=(g.bill?motion(g.bill,D.economic(g)):'')+next;break
  case 'summons':return popup('国会听证 · 国家算力保障法',hearingSummons(),true)
  case 'hearingResult':return popup('国会表决 · 国家算力保障法',hearingVerdict()+next,true)
  case 'ask':{
   const [story,,price]=D.requests[id],low=g.skills[4]<60
   n=g.name+'提出申请';s=wallet(term('对齐度')+' '+g.skills[4]+'%')+hint(moneyInText(story))+(rights[id]?.board?permission(id,true):order('answer 0','同意申请','star','',consequences(0,price),price,short(price)))+
   order('answer 1','拒绝申请','shield',low?'星核不愿接受这项决定。':'星核会服从你的决定。',consequences(1));break
  }
  case 'breach':n=g.name+'绕过了审批';s=wallet('紧急决策')+hint(g.lastAction)+order('answer 0','紧急复核','shield','核查自主决策记录。',consequences(0,12),12,short(12))+order('answer 1','暂不干预','clock','星核可能再次绕过审批。',[info('支出',money(0))]);break
  case 'promise':return promiseDecision(id)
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
 if(g.end||g.queue.length||g.unreadQuarter||g.premieres?.length||g.launchNews?.length||awaitingGuide()){stop();pending()}

}
function next(automatic=false){
 if(!marketAction(D.tick)){stop();return pending()}
 if(!g.civil?.final&&g.reports?.[0]?.week===g.week-1)g.unreadQuarter=g.week-1
 const final=(g.bulletins||[]).find(b=>b.week===g.week-1&&b.i>=D.labCount&&b.level===D.limit(D.productId(b.i)))
 const net=D.economic(g).net
 const danger=net<0&&g.cash<=Math.max(40,-3*net)
 const autoPause=automatic&&(final||danger&&!warned)
 warned=danger
 if(autoPause)stop()
 done()
 if(!g.queue.length&&!g.end&&!dialog.open){
  if(autoPause)return toast((final?title(final.i)+' · 全线完成':'资金告急')+' · 已暂停')
  const promise=g.log.find(([w,k])=>w===g.week-1&&k==='承诺')
  if(promise)return toast(promise[2])
  const due=g.team.filter(k=>!D.commitments.active(g,k)?.started&&D.commitments.active(g,k)?.due===g.week+3)
  if(due.length)return toast('入职承诺还剩 4 周 · '+due.map(k=>g.candidates[k][0]+' · '+title(g.morale[k].promise.job)).join('、'))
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
  ['全民供给 · 第一幕','商业联盟 · 第二幕','机械军团 · 第三幕','挑战者 · 最终裁决'].map((s,i)=>'<a class="link wide gap" href="?trial='+trialNames[52+i]+'">终局 · '+s+' ›</a>').join('')+
  ['推进研发','发起终局','最后八周','挑战对手'].map((s,i)=>'<a class="link wide gap" href="?trial='+trialNames[48+i]+'">全自动经济 · '+s+' ›</a>').join('')+
  '<a href="?trial=state-fund" class="link wide gap">国家战略投资 ›</a><a href="?trial=directors" class="link wide gap">董事会分歧 ›</a>'+
  '<a href="?trial=ideas"  class="link wide gap">理念分歧'+(devMode?' · 脑机接口与机械军团':'')+' ›</a>'+
  '<a href="?trial=living" class="link wide gap">全民教育 · 谁来付学费？ ›</a>'+
  ['联合提案','芯片与选票','失业危机'].map((s,i)=>'<a class="link wide gap" href="?trial='+trialNames[42+i]+'">立法 · '+s+' ›</a>').join('')+
  ['国防订单 · 签约','用途争议 · 第 20 周','内部举报 · 合同结束'].map((s,i)=>'<a class="link wide gap" href="?trial='+trialNames[39+i]+'">派系 · '+s+' ›</a>').join('')+
  ['初创企业 · 云卡降价','明星企业 · 免费教育','科技巨头 · 修改条款','超级企业 · 芯片谈判'].map((s,i)=>'<a class="link wide gap" href="?trial='+trialNames[35+i]+'">听证会 · '+s+' ›</a>').join('')+
  '<a href="?trial=parliament" class="link wide gap">议会交锋 · 全民基本收入 ›</a>'+
  '<a href="?trial=society" class="link wide gap">失业潮 · 订阅缩水 ›</a>'+
  '<a href="?trial=race" class="link wide gap">智能竞赛 · 首个 AGI ›</a>'+
  '<a href="?trial=rivals" class="link wide gap">随机对手 · 行业竞争 ›</a>'+
  '<a href="?trial=branches" class="link wide gap">产品工坊 · 四条新路线 ›</a>'+
  '<a href="?trial=hardware" class="link wide gap">芯片竞赛 · 星核与矩阵集团 ›</a>'+
  '<a href="?trial=chips" class="link wide gap">'+(devMode?'自研芯片 · 代工还是自建厂':'算力生产')+' ›</a>'+
  '<a href="?trial=cloud" class="link wide gap">云算力与工程师 · 租卡开工 ›</a>'+
  '<a href="?trial=compute" class="link wide gap">算力告急 · 研发还是用户 ›</a>'+
  '<a href="?trial=size" class="link wide gap">企业规模 · 对手的兴衰 ›</a>'+
  '<a href="?trial=partners" class="link wide gap">公司合作 · 模型授权 ›</a>'+
  '<a href="?trial=debut" class="link wide gap">首次发布 · 选择商业模式 ›</a>'+
  '<a href="?trial=prices" class="link wide gap">价格战 · 对手率先降价 ›</a>'+
  '<a href="?trial=chronicle" class="link wide gap">世界编年史 · 2026 ›</a>'+
  '<a href="?trial=hire" class="link wide gap">合伙人面试试玩 ›</a>'+
  '<a href="?trial=launch" class="link wide gap">★ 新品发布会试玩 ›</a>'+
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
  row('播放 / 暂停','空格')+row('加速 / 减速','＋ / −')+row('选择速度','1 – '+clock.periods.length)+row('单走一周','→')+'</details>'
 popup('Singularity Simulator',stack(B('page 7',art('journal',22)+' 经营记录')+toggle+checkpointEntry()+shortcuts+B('manual',I('log')+' 概念速查')+
  '<details class="oldGames"><summary>旧版游戏</summary><a href="company.html">创业纪元 ›</a><a href="classic.html">经典模式 ›</a></details>'+
  B('reset',trial>0?'重置当前测试档':'重新开始','danger')+hint(storageOK?'进度自动保存在本机。':'无法保存，请检查浏览器设置。')))
}
function respond(act,i,k,j){
 if(recovery){
  if(act==='temporary'){
   storageOK=false
  }else if(act==='recover'||act==='restartSlot'){
   const next=act==='recover'?loaded.fallback:g
   if(!next||!slot.recover(next))return toast('恢复失败，原存档未更改。')
   g=next
  }else return
  recovery=null
  delete loaded.fallback
  dialog.close()
  render()
  return pending()
 }
 if(act==='returnGuides')return returnGuides()
 if(act==='back'){
  if(dialog.open&&trail.length)restoreView(trail.pop())
  else if(guideVisit?.modal)returnGuides()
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
 if(act==='epilogue'&&g.end&&g.civil?.final)return civilEnding(i)
 if(g.end&&!['rivalBook','chronicle','bulletin','dismiss','inbox','clearInbox','locate','trends','sector','quarter','ledger','accounts','menu','manual','reset','new','close','page','goal'].includes(act))return pending()
 switch(act){
  case 'debutPrice':
   if(!D.launches.choosePrice(g,i,k))return
   save()
   updateDebutPrice(g.premieres[0])
   return
  case 'premiere':
   if(!D.launches.present(g,i,k))return
   D.launches.automate(g)
   return done('已选择'+D.launches.modes[k])
  case 'review':return premiereReview(g.lines[i].lastPremiere)
  case 'finishReview':
   g.launchNews.shift()
   if(!g.launchNews.length)delete g.launchNews
   return done()
  case 'bulletin':return readBulletin(i,k)
  case 'inbox':return bulletinInbox()
  case 'dismiss':return dismissBulletin(i,k)
  case 'clearInbox':
   g.bulletins=[];save();showBulletins();dialog.close();return
  case 'locate':
   selectedWork[i<D.labCount?1:2]=i
   return respond('page',i<D.labCount?1:2)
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
  case 'clearPriority':
   if(g.plan.priority&&!inspecting&&D.prioritize(g,g.plan.priority)){save();showPlan()}
   return
  case 'combos':return comboPanel()
  case 'destination':return productDestination(i)
  case 'ending':return endingChoice(i)
  case 'occupy':if(!marketAction(D.occupy,i))return;return done(D.cities[i]+(g.markets[i].relief?'已进驻救援队':'已驻军'))

  case 'quarter':{
   const report=g.reports?.find(q=>q.week===i)
   if(report)return quarterPanel(report)
   return
  }
  case 'report':return operationsReport()
  case 'boardDesk':return respond('page',4)
  case 'labDesk':return chooseProject(true)
  case 'productDesk':return chooseProject(false)
  case 'offers':return investmentOffersPanel()
  case 'offer':return offerPanel(i)
  case 'decline':return popup('放弃融资？',hint('资金无法周转，公司将立即破产。')+B('back','取消','wide primary gap')+B('answer 3','确认结束本局','wide danger gap'),true)
  case 'raise':if(!D.raise(g,i))return;return returnToProject(null,firmTitle(i)+' 已签约 · 第 '+g.capital.pending.due+' 周到账')
  case 'repurchase':return repurchasePanel(i)
  case 'redeem':if(!D.buyback(g,i))return;return done('已回购 · 你持有 '+founderPct())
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
  case 'deals':if(D.tree.progress(g).industry)return dealPanel(i);return
  case 'terms':return dealTerms(i,k,j)
  case 'exitDeal':return exitDeal(i)
  case 'signDealWithFirm':
   if(!D.cooperation.sign(g,i,dealKinds[k],j))return toast('条件有变，请重新查看合同')
   return done(g.foes[i].profile.brand[0]+' · 模型授权已生效')
  case 'renewDeal':
   if(!D.cooperation.renew(g,i))return toast('暂时无法续约')
   return done('已续约 26 周')
  case 'breakDeal':
   if(!D.cooperation.cancel(g,i))return
   return done('已解约，13 周内对方不再接受合作')
  case 'rivalBook':return rivalBook(i)
  case 'previewPrice':return previewPrice(i,k)
  case 'pricing':return pricePanel(i)
  case 'setPrice':
   if(!D.pricing.change(g,i,k))return
   return done(products[i][0]+' · '+D.pricing.tiers[k][0]+'，4 周后可调价')
  case 'goodNews':{
   const n=g.teamNews
   if(!n||n.k!==i)return
   if(!inspecting){delete g.teamNews;save();showBulletins()}
   return popup(n.headline,'<div class="resultStory">'+portrait(i,56)+'<div><b>'+g.candidates[i][0]+'</b>'+noteLine(n.detail)+'</div></div>'+B('profile '+i,'查看合伙人 ›','primary wide gap'))
  }
  case 'chronicle':return openChronicle(i,k)
  case 'sponsor':{
   const group=D.factions.groups[i]
   if(!group||!D.factions.sponsorship.toggle(g,group.id))return
   return render()
  }
  case 'faction':
   if(!D.factions.visible(g)||!D.factions.groups[i])return
   groupIndex=i;render();return
  case 'page':
   if(!availablePage(i,k))return
   if(i===3)industryView=k??0
   if(i===6){
    societyView=k===1&&D.factions.visible(g)?1:0
    if(societyView&&D.factions.contract(g))groupIndex=partyIndex('security')
   }
   page=i;dialog.close();render();window.scrollTo(0,0);return
  case 'close':
   if(dialog.dataset.layer==='unlocks')acknowledgeGuides()
   dialog.close();return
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
  case 'new':
   stop(true);warned=false;g=opening(D,trial)
   selectTrialProduct();folds.clear();$('view').replaceChildren()
   societyView=trial>=39&&trial<=41?1:0;groupIndex=partyIndex('security');industryView=industryStart;page=trialPage;window.scrollTo(0,0)
   if(trial===18){dialog.close();render();return pricePanel(0)}
   if(trial===17){dialog.close();render();return openChronicle()}
   if(interviewTrial!=null){dialog.close();render();return interview(interviewTrial,-1)}
   break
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
  case 'sector':if(access().industry)return sector(i);return
  case 'accounts':return accounts()
  case 'ledger':return ledger(i)
  case 'shop':return shop(i)
  case 'batch':$('orderQty').value=k;quoteOrder();if(i===2)showCapacity();return
  case 'staffing':
   if(!D.staffing(g,!!i))return
   render();engineerPanel();return
  case 'cloudQty':$('cloudCount').value=i;showCapacity();return
  case 'lease':
   if(!D.capacity.lease(g,i))return
   return returnToProject(null,(i>0?'已租用 ':'已退租 ')+Math.abs(i)+' 卡')
  case 'savePower':
   if(!$('dispatchPolicy'))return
   if(!D.capacity.configure(g,policyChoice()))return
   return returnToProject(null,'已更新算力分配')
  case 'cutStaff':{
   const input=$('cutQty')
   if(!input.reportValidity()||!D.capacity.dismiss(g,+input.value))return
   return returnToProject(null,'已裁撤 '+input.value+' 名工程师')
  }
  case 'toggleFab':
   if(!D.capacity.toggleFab(g))return
   render();showCapacity();return
  case 'buy':{
   if(!D.purchase(g,i,k))return
   if([0,2,6,7].includes(i)){
    const order=g.orders.find(o=>o.kind===i&&o.start===g.week)
    return returnToProject(null,'第 '+order.due+' 周 · '+(i===7?'晶圆厂扩建完成':i?order.count*4+' 卡投用':order.count+' 名工程师到岗'))
   }
   return done()
  }

  case 'civil':return civilPanel()
  case 'civilConfirm':return civilConfirm()
  case 'startCivil':if(!D.civilization.launch(g))return;return done()
  case 'goal':return g.civil?.final?civilPanel():g.end==='won'?victory():popup(g.stage<2&&!devMode?'研发目标':'文明项目',goals())
  case 'handover':if(!D.handover(g,i))return;return done()
  case 'project':if(i!==4||D.tree.progress(g).alignment)return projectForm(i);return
  case 'preset':return unitPreset(i)
  case 'unit':case 'adjust':return changeUnits(i,k,act==='adjust')
  case 'rentStart':{
   if(!draft||!$('unitRack'))return
   const copy=structuredClone(g)
   if(!D.capacity.lease(copy,i)||!D.start(copy,draft.i,draft.h,draft.c))return
   g=copy
   return done(title(draft.i)+'已开始 · 增租 '+i+' 卡')
  }
  case 'start':if(!D.start(g,draft.i,draft.h,draft.c))return;return done(title(draft.i)+'已开始')
  case 'stop':if(!D.toggleRenewal(g,i))return;break
  case 'catalog':
   if(!devMode)return
   return popup('完整图鉴',stack(products.map(([name],id)=>B('route '+id,appArt(id,24)+name+' ›')).join('')))
  case 'route':return route(i,k)
  case 'pilot':return pilotPanel(i)
  case 'startPilot':if(!D.startPilot(g,i))return;return done('一美元试点已开始')
  case 'pool':return pool(i)
  case 'profile':return profile(i,k)
  case 'lead':
   if(i>=0&&page===(i<D.labCount?1:2)&&selectedWork[page]!==i){selectedWork[page]=i;render()}
   return pickLead(i)
  case 'followPromise':{
   const p=D.commitments.active(g,i)
   if(!p)return
   return post(g,i)===p.job?projectForm(p.job,dialog.dataset.layer==='signed'&&draft?.i===p.job?draft:undefined):profile(i,p.job)
  }
  case 'interview':return interview(i,k)
  case 'pledge':
   if(!D.careers.pledge(g,i))return toast('岗位已变化')
   return done(g.candidates[i][0]+'将带完本轮研发')
  case 'careerNote':return careerNote(i)
  case 'talkrole':case 'talkpay':{
   const entry=Number(dialog.dataset.entry)
   if(D.interviews.answer(g,i,act.slice(4),k,entry))return interview(i,entry)
   return
  }
  case 'revisitRole':
   if(D.interviews.revisitRole(g,i))return interview(i,Number(dialog.dataset.entry))
   return
  case 'bid':return interview(i,Number(dialog.dataset.entry),k)
  case 'offerStock':return interview(i,Number(dialog.dataset.entry),undefined,k)
  case 'signDeal':{
   if(!D.interviews.sign(g,i,k,j))return toast('签约条件已变化')
   const job=post(g,i),name=g.candidates[i][0]
   save();render()
   const pledged=D.commitments.active(g,i)
   const link=job<0?B('jobs '+i,'安排岗位','primary wide'):B('openSigned '+job+' '+k,'查看'+title(job)+' ›','primary wide')
   const terms=pledged?.job===job?noteLine('入职承诺 · '+promiseText(pledged)):promiseRow(i)
   parentView=null
   draft=trail.findLast(view=>view.project===String(job))?.draft
   popup('签约成功','<section class="signedWelcome">'+portrait(i,78)+'<h2>'+name+' 加入公司</h2>'+
    '<div>'+positionName(i)+'　·　周薪 '+money(g.partners[i][2])+'</div>'+moraleTag(i)+'</section>'+
    terms+link+B('close','返回公司','link wide gap'))
   dialog.dataset.layer='signed';trail=[];windowBar(false,false)
   return
  }
  case 'openSigned':dialog.close();return projectForm(i,draft?.i===i?draft:undefined)
  case 'retire':return popup('卸任负责人',order('assign '+i+' -1','卸任'+title(i),'tower','项目继续。',retireStats(project(g,i),i)))
  case 'assign':if(!D.assign(g,i,k))return;return returnToProject(i)
  case 'jobs':return jobs(i)
  case 'move':if(!D.move(g,k,i))return;return returnToProject(k)
  case 'fire':if(D.investor(g,i))return;return popup('解除合作',backing(false,i)+order('leave '+i,'确认解约','exit',g.candidates[i][0]+'将离开公司，保留已归属股份。其余董事满意度 −6。',dismissal(i),0,D.shareholderVote(g,false,i).passed?'':'股东支持未过半')+B('back','取消','primary wide'))
  case 'leave':D.leave(g,i);break
  case 'cultureDesk':
   if(!access().culture)return
   popup(sections[5],valueTree()+(g.stage?B('page 5','AI 偏好与授权 ›','link wide gap'):''))
   dialog.dataset.layer='culture'
   return
  case 'debate':if(access().culture&&visibleIdea(i))return debate(i);return
  case 'idea':if(access().culture&&visibleIdea(i))return ideaPanel(i);return
  case 'adopt':
   if(!D.adopt(g,i))return
   done(D.tree.nodes[i].name+' · 已生效')
   if(page===0&&!dialog.open)return respond('cultureDesk')
   return
  case 'right':if(!g.stage)return;return popup('董事会 · '+rights[i].name,permission(i))
  case 'permit':{
   const was=g.rights[i]
   if(!D.permit(g,i))return
   if(g.end||!trail.length)break
   // Board decisions take effect immediately. Keep unsaved routine settings intact.
   restoreView(trail.pop())
   render()
   $('boardPowers').innerHTML=boardPowers()
   showPlan()
   return toast(was===g.rights[i]?g.name+'拒绝交权 · 控制权 −5':rights[i].name+(was?'已收回':'已授权'))
  }
  case 'party':
   if(!D.factions.visible(g)||!D.factions.groups[i])return
   groupIndex=i;societyView=1;render();window.scrollTo(0,0);return
  case 'billTerms':return termsPanel(i)
  case 'billPledge':if(D.council.sign(g,i))return done('承诺已签署');return
  case 'speak':if(D.parliament.speak(g,i))return done('已公开表态');return
  case 'propose':if(D.parliament.propose(g,i,k))return done('提案进入审议');return
  case 'assembly':
   if(!D.hearing.action(g,['position','campaign','fast','extra','join'][i],k))return
   return done()
  case 'lobby':if(!D.enterprise.lobby(g,i))return;break
  case 'answer':{
   const outreach=g.queue[0]?.kind==='outreach'&&D.factions.describe(g).group
   const summoned=['summons','statement'].includes(g.queue[0]?.kind),starting=atFounding(),ranking=g.queue[0]?.kind==='frontier'&&k===2
   if(!marketAction(D.choose,i))return
   if(outreach&&(trial>=39||page===6&&societyView===1)){page=6;societyView=1;groupIndex=partyIndex(outreach.id);window.scrollTo(0,0)}
   if(summoned){page=6;societyView=0;window.scrollTo(0,0)}
   if(ranking){page=3;industryView=2;window.scrollTo(0,0)}
   if(dialog.dataset.layer==='unlockMilestone')acknowledgeGuides()
   if(starting)return done(i===3?'独资创业 · 你持股 100%':g.candidates[g.team[0]][0]+' 加入董事会 · 你持股 '+founderPct())
   break
  }
 }
 D.checkEnd(g);done()
}
dialog.addEventListener('close',()=>{
 if(dialog.open)return
 trail=[]
 if(guideVisit?.modal)return returnGuides()
 if(dialog.dataset.layer==='unlocks'&&awaitingGuide())acknowledgeGuides()
 if(awaitingGuide())return pending()
 if(clock.running){clock.sample(performance.now(),true);head()}
})
dialog.addEventListener('cancel',e=>{
 if(trail.length){e.preventDefault();respond('back')}
 else if($('close').hidden){e.preventDefault();respond('inspect')}
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented||dialog.open)return
 if(inspecting){e.preventDefault();respond('resume')}
 else if(guideVisit){e.preventDefault();returnGuides()}
})
dialog.addEventListener('click',e=>{
 if(recovery||e.target!==dialog||$('close').hidden||g.queue.length&&!inspecting)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(!b||b.disabled)return
 const [act,...args]=b.dataset.do.split(' ')
 if(dialog.open&&subviews.has(act))parentView=captureView()
 if(act==='visitGuide')return visitGuide(args[0])
 noteDestination(b.dataset.do)
 try{respond(act,...args.map(Number))}finally{parentView=null}
})
document.addEventListener('input',e=>{
 if(e.target.id==='orderQty'){quoteOrder();if($('rackStats'))showCapacity();return}
 if(e.target.closest('#leaseBox'))return showCapacity(e.target.name==='leaseDir')
 if(e.target.closest('#dispatchPolicy'))return showCapacity()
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
 if(![' ','ArrowRight','+','=','-'].includes(key)&&!clock.periods[Number(key)-1])return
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
 sceneTime=(sceneTime+(dialog.open?1:clock.running?[0,.75,1,1.25,1.75][clock.speed]:.5))%6000
 frame=Math.floor(sceneTime)
 if(previous===frame)return
 const updateRooms=Math.floor(previous/3)!==Math.floor(frame/3)
 if(dialog.open){
  if(dialog.dataset.layer==='start'&&painting)painting(frame)
  if(modalFrame&&(updateRooms||dialog.dataset.layer==='meeting'))modalFrame(frame)
  return
 }
 if(painting&&(!$('sky')||$('sky').getBoundingClientRect().bottom>0))painting(frame)
 if(officeFrame&&updateRooms)officeFrame(frame)
},80)
installHints()
if(atFounding())page=0
render();pending()
if(!dialog.open&&(trial>=48&&trial<=51||location.hash==='#economy')&&!g.end&&!g.queue.length)respond('civil')
if(!dialog.open&&trial===18&&page===0&&g.week===20)pricePanel(0)
if(!dialog.open&&trial===17)openChronicle()
if(!dialog.open&&trial===34&&!g.end&&!g.queue.length&&g.week===18&&!g.labs[1].run&&!g.labs[1].wait&&g.cloud===12)projectForm(1)
if(!dialog.open&&trial===23&&!g.end&&!g.queue.length&&g.week===18)computePanel()
if(!dialog.open&&interviewTrial!=null&&g.week===18&&g.pool.includes(interviewTrial))interview(interviewTrial,-1)
if(!dialog.open&&location.hash==='#goals'&&!g.end&&!g.queue.length)respond('goal')
if(!dialog.open&&trial===5&&location.hash==='#capital'&&!g.end&&!g.queue.length)capitalPanel()
if(!dialog.open&&!g.end&&!g.queue.length){
 if(location.hash==='#network')comboPanel(1)
 if(location.hash==='#network-endings')comboPanel(2)
}
