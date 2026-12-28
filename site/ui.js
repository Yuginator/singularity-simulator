const $=id=>document.getElementById(id)
const modal=$('modal'),key='adventIV.company.1'
let page=0,view='',arg=0,timer,notifyTimer
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.res)g=saved}catch{}
migrateProjects()
migratePrinciples()
g.civic??=civicState()
expandCompany()
const names=['人才','数据','算力'],units=['人','份','卡']
const icons={
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 civic:'M2 8l10-6 10 6H2zm2 3v7m5-7v7m6-7v7m5-7v7M2 21h20',
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 lab:'M8 3h8M10 3v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8',
 product:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
 team:'M16 21v-3a4 4 0 00-4-4H6a4 4 0 00-4 4v3M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4q6 3 0 6M18 14q4 1 4 6',
 idea:'M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM12 17v-6l3-3M12 11L9 8',
 rank:'M8 21H3v-9h5m8 9H8V4h8zm0-12h5v12h-5',report:'M5 2h10l4 4v16H5zM9 11h6M9 15h6M9 7h2',
 right:'M9 5l7 7-7 7',next:'M4 5l7 7-7 7M13 5l7 7-7 7',edit:'M4 15L16 3l5 5L9 20l-6 1zM13 6l5 5',
 help:'M12 2a10 10 0 100 20 10 10 0 100-20M9 9a3 3 0 116 0c0 2-3 2-3 5m0 3v.2',
 ops:'M3 5h5m4 0h9M3 12h11m4 0h3M3 19h5m4 0h9M8 3h4v4H8zm6 7h4v4h-4zm-6 7h4v4H8z',
 news:'M3 9h5l12-5v16L8 15H3zM7 15l2 6h3l-2-5M8 9v6',plus:'M5 12h14M12 5v14',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8z',close:'M6 6l12 12M18 6L6 18'
}
const I=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
const art=k=>'<canvas aria-hidden="true" class="pixel" width="18" height="18" data-art="'+k+'"></canvas>'
const paint=root=>root.querySelectorAll('[data-art]').forEach(drawArt)
const B=(a,t,c='',off=false,label='')=>'<button data-a="'+a+'" class="'+c+'" '+(off?'disabled':'')+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+t+'</button>'
const row=(a,b)=>'<div class="line"><span class="dim">'+a+'</span><b>'+b+'</b></div>'
const block=(title,body,action='')=>'<section class="panel"><div class="between"><h3>'+title+'</h3>'+action+'</div><div class="gap">'+body+'</div></section>'
const bar=(ratio,cls='')=>'<div class="bar '+cls+'"><i style="width:'+clamp(ratio*100,0,100)+'%"></i></div>'
const note=s=>'<div class="note">'+s+'</div>'
function option(action,title,story,gain,cost,blocked='',cls=''){
 return B(action,'<b>'+title+'</b>'+decision(story,gain,cost)+(blocked?'<span class="blockedChoice">'+blocked+'</span>':''),'choose wide '+cls,!!blocked)
}
const combine=(...parts)=>parts.filter(Boolean).join('。')
const payment=n=>n?'支付 '+wan(n):''
const shortCash=n=>g.cash<n?'资金不足':''
const choose=(a,t,d,off=false,cls='')=>B(a,t+'<span class="consequences">'+d+'</span>','choose wide '+cls,off)
const fmt=n=>Math.round(n).toLocaleString('en-US')
const sign=n=>(round(n)>0?'+':'')+round(n)
const delta=n=>'<span class="'+(n<0?'bad':'gold')+'">'+sign(n)+' 万</span>'
const wan=n=>round(n)+' 万'
const organization=f=>f.id?opponents[f.id-1][0]:g.name
const model=f=>(f.id?opponents[f.id-1][1]:'星核')+' '+f.gen+'.0'
const date=w=>(2027+Math.floor((w-1)/52))+' Q'+(Math.floor((w-1)/13)%4+1)
const staff=i=>g.team.flatMap((k,j)=>k>=0&&g.jobs[j]===i?[candidates[k][0]]:[])
const slotName=i=>g.team[i]<0?'空缺':candidates[g.team[i]][0]
const lineName=(i,id)=>isProduct(i)?catalog[id][0]:modelLabel(i,g.lines[i].target)
const productOrder=[0,1,6,2,3,4,5]
const productShort=['助手','编程','影像','质检','仓储','家务','伴侣']
const tabs=['总部','团队','理念','模型榜','季报','动态','议会','产品']
function save(){
 try{localStorage.setItem(key,JSON.stringify(g));$('saved').textContent='✓ 本地已保存'}
 catch{$('saved').textContent='无法存档，关闭页面将丢失进度'}
}
function toast(msg){$('toast').textContent=msg;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('toast').textContent='',2600)}
const emblem='<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><g fill="#ff824d">'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 20 20)" d="M18 1h4l-1 12h-2z"/>').join('')+'</g><path fill="#ffdda7" d="M20 13l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></svg>'
Object.assign(icons,{
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 data:'M4 6a8 3 0 1016 0 8 3 0 10-16 0M4 6v12a8 3 0 0016 0V6M4 12a8 3 0 0016 0',
 cash:'M4 6h16v15H4a2 2 0 01-2-2V6a2 2 0 012-2l13-2v4M22 11h-6a2 2 0 000 5h6zM17 13.5h.1',
 flag:'M5 22V3m0 1c5-4 9 4 16 0v10c-7 4-11-4-16 0',
 time:'M12 2a10 10 0 100 20 10 10 0 100-20m0 5v6l4 2',
 arrow:'M3 12h17m-7-7 7 7-7 7'
})
function render(){
 const f=finance(),w=g.week
 $('head').innerHTML='<div class="brand flex">'+emblem+'<span style="line-height:1.05;font-size:15px">Singularity<br>Simulator</span></div><nav id="nav">'+
 (g.civic.open?[0,7,1,2,6,3,4,5]:[0,7,1,2,3,4,5]).map(i=>B('tab '+i,tabs[i]+(i===6&&g.civic.bill||i===2&&!g.programs[0]&&policies.some((_,k)=>!has(k)&&!brief('idea',k).reason)?'<i class="dot"></i>':''),page===i?'active':'')).join('')+
 '</nav><div class="clock flex"><div class="date">'+date(w)+'<b>第 '+((w-1)%52+1)+' 周</b></div>'+
 B(timer?'auto':'autoStart',I(timer?'pause':'play'),'square',g.ended,timer?'暂停':'自动推进')+
 B('tick',g.ended?'已清算':'下一周 '+I('next'),'primary next',g.ended)+B('help',I('help'),'flat',false,'游戏菜单')+'</div>'
 $('hero').hidden=page!==0
 if(!page){
  const season=Math.floor((w-1)/13)%4
  if($('city').dataset.season!==String(season)){
   $('city').innerHTML=campus(season)
   $('city').dataset.season=season
  }
  $('identity').innerHTML='<div class="cover"><div class="phase"><i></i>'+(g.ended?'已清算':g.won?'行业领袖':g.apps.length?'成长期':'初创期')+'</div><h1 class="flex">'+g.name+B('rename',I('edit'),'flat dim',false,'公司改名')+'</h1><div class="stats">'+
  [['模型智力',g.iq],['活跃用户',fmt(users())],['声誉',round(g.rep)]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div></div>'
 }
 $('resourceBar').innerHTML=supply();paint($('resourceBar'))
 $('body').innerHTML=[overview,team,ideas,ranking,reports,news,publicPage,productFloor][page]()
 paint($('body'));save()
}
const firstBusy=(start,end)=>g.lines.findIndex((l,i)=>i>=start&&i<end&&(l.staged||l.id>=0))
let bays=[Math.max(0,firstBusy(0,3)),Math.max(3,firstBusy(3,officeBay))],held='',dragUnit=''
const tokens=['people','data','chip']
const unitIcon=j=>art(tokens[j])
function budget(){
 const f=finance()
 if(g.civic.bill)f.net=round(f.net-.5*Math.min(activeTalks(g.civic.bill).length,outreachCapacity()))
 return f
}
function supply(){
 const free=available(),f=budget()
 return '<div class="supply">'+B('ops',art('cash')+'<span>'+wan(g.cash)+'<small>'+delta(f.net)+'/周</small></span>','funds flat')+
 free.map((v,j)=>!j&&autonomous()?'<div class="stock autoStaff">'+art('app1')+'<span>无人研发<small>免普通员工薪资</small></span></div>':'<button class="stock '+(held===String(j)?'picked':'')+'" data-a="grab '+j+'" draggable="'+(v>0)+'" data-unit="'+j+'" aria-label="'+names[j]+'剩余'+v+'">'+unitIcon(j)+'<span>'+names[j]+' <b>'+v+'</b><small> / '+g.res[j]+'</small><span class="meter" style="--used:'+100*v/Math.max(1,g.res[j])+'%"></span></span></button>').join('')+
 B('ops',I('plus')+' 扩充','ops')+'</div>'
}
function socketRow(i,j){
 const office=i>=officeBay,l=g.lines[i],a=office?g.benches[i-officeBay]:l.resources,v=a[j]
 if(!j&&autonomous()&&!v)return '<div class="socketLine u0"><span class="unitName">人才</span><small class="blue">'+I('chip')+' 智能体接管</small></div>'
 const needed=office?2:minimum(i,choiceId(i))[j]
 const locked=office?!!g.programs[i-officeBay]:l.id>=0&&j!==1
 const count=Math.min(6,Math.max(needed,v)),total=Math.max(needed,v)
 let slots=''
 for(let k=0;k<count;k++){
  const full=k<v
  const n=k===5&&total>6?'<small>'+(full?'×'+(v-5):'+'+(total-5))+'</small>':''
  slots+='<button class="socket '+(full?'full':'empty')+'" data-a="unit '+i+'" data-j="'+j+'" data-take="'+(+full)+'" aria-label="'+(full?'移出':'分配')+names[j]+'" '+(locked?'disabled':'')+'>'+(full?unitIcon(j):I(['team','data','chip'][j]))+n+'</button>'
 }
 return '<div class="socketLine u'+j+(held===String(j)?' target':'')+'" data-bay="'+i+'" data-j="'+j+'"><span class="unitName">'+names[j]+'</span>'+slots+
 '<span class="tally">'+v+(office||v<needed?'/'+needed:'')+'</span>'+
 (locked?'<span class="padlock">'+I('lock')+'</span>':B('more '+(i*3+j),I('plus'),'flat more',!available()[j]||office&&v>=2,'增加'+names[j]))+'</div>'
}
function boss(job){
 const crew=staff(job)
 return '<button data-a="staff '+job+'" class="boss" data-lead="'+job+'">'+(crew.length?art('face'+(g.team[g.jobs.indexOf(job)]+1))+crew[0]+(crew.length>1?' +'+(crew.length-1):''):I('plus')+' 负责人')+'</button>'
}
function laneSwitch(product){
 const i=bays[+product],buttons=product?productOrder.slice(0,3).map(productBay):[0,1,2]
 if(product&&!buttons.includes(i))buttons[2]=i
 return '<div class="switches">'+buttons.map(b=>{
  const l=g.lines[b],value=product?productShort[choiceId(b)]:series[b][1]
  const gen=product?0:modelState(b).gen
  const status=l.id>=0?eta(b):l.staged?waitingFor(b)?'等待':'就绪':product?level(choiceId(b))+'/5':gen?gen+'.0':'未发布'
  return B('lane '+b,value+'<small>'+status+'</small>',(b===i?'selected ':'')+(l.id>=0?'working':''))
 }).join('')+(product?B('tab 7','全部 ›','flat link'):'')+'</div>'
}
function pathNodes(id){
 const i=productBay(id),l=g.lines[i],step=level(id)
 return '<div class="route">'+routes[id].map(([name,effect,story,risk],k)=>{
  const cls=k<step?'lit':k===step?l.id>=0?'current':gate(id)||waitingFor(i)?'blocked':'nextStep':''
  return B('stage '+(id*10+k),'<i>'+(k<step?'✓':k===4?'◆':k+1)+'</i><small>'+name+'</small>',cls+(k===4?' ultimate':''),false,name+' · '+combine(effect,risk))
 }).join('')+'</div>'
}
function productBench(id){
 const i=productBay(id),l=g.lines[i],a=app(id),active=l.id>=0,end=complete(id)
 const step=level(id),action='project '+i,ready=prepared(i)
 const reason=end||active?'':gate(id)||waitingFor(i)
 const finalStage=step===routes[id].length-1
 const status=end?'已完成':active?'研发中':reason||(ready?'下周开工':l.saved&&!l.staged?'已暂停':'待分配')
 const pace=projectSpeed(i,proposal(i).resources)
 const duration=active?eta(i):end||reason?'':pace?Math.ceil(need(i,id)/pace)+' 周':'资源不足'
 let detail=a?fmt(a.users)+' 用户':catalog[id][4]+' 元 / 人 / 周'
 if(l.staged&&reason)detail=step?'保留资源，满足条件后自动继续':'待补齐资源'
 else if(active||ready)detail=finalStage?'完成后归还资源':l.stopAfter?'本阶段完成后暂停':'自动续研'
 else if(l.saved)detail='已暂停 · 配置已保存'
 if(reason&&gate(id)&&!l.staged&&!l.saved)detail='当前能力 '+visualIQ(id)
 return '<div class="workbench">'+
 '<div class="between">'+B('route '+id,art('app'+id)+'<span>'+catalog[id][0]+' ›<small>'+detail+'</small></span>','flat productName')+
 '<div class="endText"><b class="'+(reason?'gold':'blue')+'">'+status+'</b><small>'+duration+'</small></div></div>'+
 pathNodes(id)+(active?bar(l.done/need(i),'gold'):'')+
 (end?'<div class="perk"><b>'+I('flag')+' '+routes[id].at(-1)[0]+'</b>'+stageCopy(id,step-1)+'</div>':
 '<div class="between milestone">'+stageCopy(id,step,false)+(gate(id)&&!active?B('project '+(visualProduct(id)?2:0),'研究院 ›','flat link'):active||l.staged||l.saved?B(action,active?'调配 ›':l.saved&&!l.staged?'重配 ›':'配置 ›','flat link'):B('route '+id,'路线 ›','flat link'))+'</div>'+
 ((!reason||l.staged||active)?'<div class="sockets">'+[0,1,2].map(j=>socketRow(i,j)).join('')+'</div>':''))+
 '<div class="between controls">'+(end?B('route '+id,'全部能力 ›','flat link'):
 active?finalStage?'<small>最终阶段</small>':B('stopAfter '+i,l.stopAfter?'取消暂停计划':'本阶段完成后暂停',l.stopAfter?'selected':''):
 l.staged?B('pauseLine '+i,step?'暂停并归还资源':'撤回资源','flat dim'):
 reason?B('route '+id,'查看路线 ›','flat link'):
 l.saved?B('resumeLine '+i,'按原分配继续','launch primary'):B(action,'开始研发','launch primary'))+
 (a?B('channel '+id,wan(sales(a))+'/周 ›','flat link'):'<small>'+wan(fee(i,id))+' / 周</small>')+'</div></div>'
}
function productFloor(){
 const busy=g.lines.filter((l,i)=>isProduct(i)&&(l.id>=0||l.staged)).length
 return '<div class="between"><h2>产品工坊</h2><small>'+busy+' 条已分配 · '+g.apps.length+' 款上线</small></div>'+
 '<div class="portfolio gap">'+productOrder.map(id=>{
  const l=g.lines[productBay(id)]
  return '<section class="room productCard"><div class="roomTitle between"><h3>'+I('product')+' '+(complete(id)?'运营中':l.id>=0?'第 '+(level(id)+1)+' 阶段':level(id)+'/5')+'</h3>'+boss(lineJob(id))+'</div>'+productBench(id)+'</section>'
 }).join('')+'</div>'
}
function stageCopy(id,step,full=true){
 const [,gain,story,risk]=routes[id][step]
 return decision(full?story:'',id===6&&step===4?'所有产品都生效。'+gain:gain,risk)
}
function routeDetails(id,focus=Math.min(level(id),routes[id].length-1)){
 const i=productBay(id),l=g.lines[i],a=app(id)
 const {speed,reach}=leaderBoost(id)
 const info=staff(lineJob(id)).length?'研发 +'+speed+'% · 获客 +'+reach+'%':'可不设负责人'
 const visual=visualProduct(id)
 show(catalog[id][0],'<div class="between">'+boss(lineJob(id))+'<small>'+info+'</small></div>'+
 '<div class="timeline gap">'+routes[id].map(([name],k)=>{
  const state=k<level(id)?'已完成':level(id)===k&&l.id>=0?'研发中':gate(id,k)||(k===level(id)&&waitingFor(i))||'第 '+(k+1)+' 阶段'
  return '<div class="'+(k===focus?'focus ':'')+(k<level(id)?'lit':'')+'"><i>'+(k===4?'◆':k+1)+'</i><div class="grow"><div class="between"><b>'+name+'</b><small>'+state+'</small></div>'+stageCopy(id,k)+'</div></div>'
 }).join('')+'</div>'+
 row(visual?'旗舰智力 + 视觉':'旗舰智力',visual?g.iq+' + '+modelState(2).score+' = '+visualIQ(id):g.iq)+
 (a?row('活跃用户',fmt(a.users))+row('认同者 / 信徒',fmt(a.sym||0)+' / '+fmt(a.loyal||0))+row('周收入',wan(sales(a)))+row('当前市场',commercial(id,a.channel)):'')+
 (complete(id)?B('channel '+id,'发行方案','wide gap'):B('project '+i,'配置工位 ›','wide primary gap')))
}
function payoff(i,id,bonus=0){
 const gain=modelGain(i,id,bonus)
 if(i===0)return '旗舰智力 '+g.iq+' → '+(g.iq+gain)
 if(i===1)return '推理成本 '+Math.round(100*inferenceRate())+'% → '+Math.round(10000/(100+modelState(1).score+gain))+'%'
 return '视觉 '+modelState(2).score+' → '+(modelState(2).score+gain)
}
function modelEffect(i){
 return ['旗舰智力 '+g.iq,'推理成本 −'+round(100*(1-inferenceRate()))+'%','视觉 +'+g.models[1].score][i]
}
function labBench(i){
 const l=g.lines[i],id=choiceId(i),active=l.id>=0,ready=prepared(i),rate=active?l.done/need(i):0
 const a=proposal(i),action='project '+i,pace=projectSpeed(i,a.resources)
 const duration=active?eta(i):blockReason(i,a)||(!pace?'资源不足':Math.ceil(need(i,id)/pace)+' 周')
 const phase=active?stepsLab[labStage(rate)]:waitingFor(i)||(ready?'下周开工':'待分配')
 const off=!active&&has(40)
 return '<div class="workbench"><div class="between">'+B(action,lineName(i,id)+' ›','flat jobName')+'<b class="duration">'+duration+'</b></div>'+
 '<div class="between signals"><small>'+payoff(i,id,l.bonus)+'</small><small>突破率 '+(active?odds(l):chance(id,skill(0),i,a.resources))+'%</small></div>'+
 '<div class="stages">'+stepsLab.map((s,j)=>'<span class="'+(active&&j<=labStage(rate)?'done':'')+'">'+s+'</span>').join('')+'</div>'+bar(rate)+
 '<div class="sockets">'+[0,1,2].map(j=>socketRow(i,j)).join('')+'</div>'+
 '<div class="between controls">'+(off?B('unseal','封存中 · 修订条款','flat link'):B(action,active?'调配数据':ready?'调整分配':'配置实验',active||ready?'':'primary'))+
 (l.staged?'<small>'+phase+'</small>'+B('clearBay '+i,'撤回资源','flat link'):'<small>'+(active?phase+' · ':'')+wan(fee(i,id))+'/周</small>')+'</div></div>'
}
function room(k){
 const office=k>=2,slot=k-2,i=office?officeBay+slot:bays[k],l=g.lines[i],t=g.programs[slot]
 const job=k===1?lineJob(choiceId(i)):[0,1,2,4][k]
 const a=office?g.benches[slot]:l.resources
 const active=office?!!t:l.id>=0,n=a[0]+staff(job).length
 const action=slot?'campaigns':'tab 2'
 const title='<div class="roomTitle between"><h3>'+I(['lab','product','idea','flag'][k])+' '+['研究院','产品工坊','文化部','公关部'][k]+'</h3>'+boss(job)+'</div>'
 const scene='<div class="scene"><canvas aria-hidden="true" width="240" height="84" data-art="scene" data-shop="'+k+'" data-count="'+n+'" data-live="'+(+active)+'"></canvas><i></i></div>'
 let bench
 if(!office)bench=laneSwitch(k)+(k?productBench(choiceId(i)):labBench(i))
 else bench='<div class="workbench"><div class="between">'+B(action,(t?.name||(slot?'宣传活动':'理念树'))+' ›','flat jobName')+'<b class="duration">'+(active?officeETA(t)+' 周':'')+'</b></div>'+
 '<div class="between signals"><small>'+(active?t.type==='contest'?'等候发布':'筹备中':'增援可选')+'</small>'+(active?'<span class="grow">'+bar(t.done/t.weeks)+'</span>':'')+'<small>'+(t?.type==='contest'?'锁定至发布':'效率 '+Math.round(officeSpeed(slot)*100)+'%')+'</small></div>'+
 '<div class="sockets">'+[0,1].map(j=>socketRow(i,j)).join('')+'</div>'+
 '<div class="between"><small>'+(slot?['shield','roadshow','bundle','discount'].flatMap((key,j)=>liveCampaign(key)?[['回访','路演','预装','折扣'][j]+' '+(g.market[key]-g.week+1)+' 周']:[]).join(' · ')||'拉新 +'+Math.round(skill(4)*35)+'%':g.points+' 点 · 每周 +'+(2+Math.round(skill(2)*2)))+'</small>'+B(action,slot?'策划 ›':'起草 ›','flat link')+'</div></div>'
 return '<section class="room room'+k+(active?' running':'')+'">'+title+scene+bench+'</section>'
}
function workFloor(){
 return '<div class="roster">'+B('tab 1',I('team')+' 合伙人','flat link')+g.team.map((k,j)=>k<0?B('seat '+j,I('plus'),'vacant',false,'招募合伙人'):'<button class="member" data-unit="p'+j+'" draggable="true" data-a="seat '+j+'" title="'+slotName(j)+'">'+art('face'+(k+1))+'<small>'+(roles[g.jobs[j]]||'待定')+'</small></button>').join('')+B('ledger','贡献 ›','flat dim')+'</div>'+
 '<div class="floor">'+[0,1,2,3].map(room).join('')+'</div>'
}
function put(i,j,n){
 if(!shiftResource(i,j,n))return toast(n>0?'资源不足或已锁定':'项目进行中，无法移出')
 held='';render()
}
function dropUnit(el,key){
 if(!key||g.ended||modal.open)return
 const leader=el.closest('[data-lead]'),target=el.closest('[data-bay]')
 if(key.startsWith('p')&&leader){
  const j=+key.slice(1)
  if(occupied(+leader.dataset.lead,j))return toast('该产品已有负责人，请先调岗')
  if(g.team[j]>=0){appoint(j,g.team[j],+leader.dataset.lead,g.titles[j]);render()}
 }else if(target&&target.dataset.j===key)put(+target.dataset.bay,+key,1)
 else toast('请放入对应的槽位')
}
// On touch screens the same targets support taps and a direct drag.
let finger
document.addEventListener('touchstart',e=>{
 const el=e.target.closest('[data-unit][draggable="true"]')
 if(!el||(page&&page!==7)||g.ended||modal.open||e.touches.length!==1)return
 const {clientX:x,clientY:y}=e.touches[0]
 finger={key:el.dataset.unit,x,y}
},{passive:true})
document.addEventListener('touchmove',e=>{
 if(!finger)return
 const {clientX:x,clientY:y}=e.touches[0]
 if(!finger.ghost&&Math.hypot(x-finger.x,y-finger.y)<10)return
 e.preventDefault()
 if(!finger.ghost){
  stop()
  const ghost=finger.ghost=document.createElement('div')
  ghost.className='carry'
  ghost.innerHTML=finger.key.startsWith('p')?art('face'+(g.team[+finger.key.slice(1)]+1)):unitIcon(+finger.key)
  document.body.append(ghost);paint(ghost)
 }
 finger.ghost.style.transform='translate('+(x-20)+'px,'+(y-38)+'px)'
},{passive:false})
function endTouch(e){
 const drag=finger;finger=null
 if(!drag?.ghost)return
 drag.ghost.remove()
 if(e.type==='touchcancel')return
 e.preventDefault()
 const {clientX:x,clientY:y}=e.changedTouches[0]
 dropUnit(document.elementFromPoint(x,y)||document.body,drag.key)
}
document.addEventListener('touchend',endTouch,{passive:false})
document.addEventListener('touchcancel',endTouch)
document.addEventListener('dragstart',e=>{
 const item=e.target.closest('[data-unit]')
 if(finger){e.preventDefault();return}
 if(!item||item.draggable===false||g.ended||page!==0&&page!==7)return
 stop();dragUnit=item.dataset.unit;e.dataTransfer.setData('text/plain',dragUnit)
 document.querySelectorAll(dragUnit.startsWith('p')?'[data-lead]':'[data-bay][data-j="'+dragUnit+'"]').forEach(n=>n.classList.add('target'))
})
document.addEventListener('dragover',e=>{if(dragUnit&&e.target.closest('[data-bay],[data-lead]'))e.preventDefault()})
document.addEventListener('drop',e=>{if(dragUnit){e.preventDefault();const key=dragUnit;dragUnit='';dropUnit(e.target,key)}})
document.addEventListener('dragend',()=>{dragUnit='';document.querySelectorAll('.target').forEach(n=>n.classList.remove('target'))})

function seats(){
 return '<div class="seats">'+[-2,...g.team].map((k,j)=>{
  const label=j?g.titles[j-1]||roles[g.jobs[j-1]]||'待定':'创始人'
  return B(j?'seat '+(j-1):'rename',k===-1?I('plus'):art('face'+(k+1<0?0:k+1))+'<span>'+(j?slotName(j-1):'你')+'</span>','slot '+(k===-1?'':'filled'),false,k===-1?'邀请合伙人':label)
 }).join('')+'</div>'
}
function ranks(list=board(),detail=false,historic=false){
 return '<div class="rank rankhead"><small>#</small><small>'+(detail?'模型 / 公司':'模型')+'</small><small>智力</small></div>'+list.map((f,i)=>{
  if(!detail&&i>=3&&f.id)return ''
  const body='<b class="'+(i===0?'gold':'dim')+'">'+(i+1)+'</b><div class="flex">'+art('r'+f.id)+'<div class="grow"><b>'+model(f)+(f.id&&!historic&&has(46)?' · 异端':'')+'</b><small>'+organization(f)+(f.id?'':' · 你')+(detail?'　'+fmt(f.users)+' 用户':'')+'</small></div></div><div class="score">'+f.iq+(f.delta?'<small><em>↑ '+f.delta+'</em></small>':'')+'</div>'
  return historic?'<div class="rank">'+body+'</div>':B('rival '+f.id,body,'rowbtn rank '+(f.id?'':'me'))
 }).join('')
}
function commercial(id,channel=0){
 const e=policyEffect(id,channel)
 return e.reach===0?'<span class="bad">暂停新增销售</span>':'获客 ×'+e.reach.toFixed(2)+' · 单价 ×'+e.pay.toFixed(2)
}
function civicStrip(){
 const c=g.civic,b=c.bill
 if(!c.open)return g.ideas.length?'<div class="publicStrip between"><b>认同者 '+fmt(sympathizers())+'</b>'+B('tab 2','信徒 '+fmt(believers())+'　'+sign(c.lastFaith||0)+' ›','flat purple')+'</div>':''
 return '<div class="publicStrip between wraprow"><div class="flex wraprow"><b class="gold">'+I('civic')+'　社会动态</b><span>失业 '+round(g.job)+'%</span><span>反对度 <b class="bad">'+c.opposition+'%</b></span>'+B('tab 2','信徒 '+fmt(believers())+' ›','flat purple')+'</div>'+
 B('tab 6',b?laws[b.id][0]+' · '+b.left+' 周后表决 ›':'法规 '+c.laws.length+' 条 ›','flat gold')+'</div>'
}
function miniTrend(values){
 if(values.length<2)return ''
 const max=Math.max(...values,1)
 return '<div class="faithChart" aria-label="近 '+values.length+' 周">'+values.map(v=>'<i title="'+fmt(v)+'" style="height:'+Math.max(4,100*v/max)+'%"></i>').join('')+'</div>'
}
function following(){
 const c=g.civic,all=users(),loyal=believers(),sym=sympathizers(),boost=c.trustUntil>=g.week
 const signals=[c.doubt>=g.week?'每周约 1.5% 的信徒会变回普通用户，还剩 '+(c.doubt-g.week+1)+' 周':'',boost?(c.trust>1?'履约口碑':'失信影响')+' · '+(c.trustUntil-g.week+1)+' 周':'',c.campaign?'巡讲 · '+c.campaign+' 周':''].filter(Boolean)
 return '<div class="community gap"><div><small>普通用户</small><b>'+fmt(all-sym-loyal)+'</b></div>'+I('arrow')+
 '<div><small>认同者</small><b>'+fmt(sym)+'</b></div>'+I('arrow')+
 '<div><small>信徒　'+sign(c.lastFaith||0)+'</small><b>'+fmt(loyal)+'</b></div>'+miniTrend(c.faithHistory||[])+'</div>'+
 (signals.length?'<small class="gold">'+signals.join('　')+'</small>':'')+
 (c.charter<0?'':'<div class="gap">'+decision('巡讲团到各地解释宪章。','4 周内，认同者成为信徒的速度提高 45%','每次巡讲花费 6 万')+'</div><div class="between gap wraprow">'+B('charter '+c.charter,'▤ '+charters[c.charter][2]+' ›','flat link')+B('promote',c.campaign?'巡讲中':'巡讲 4 周 · 6 万','',c.campaign>0||g.cash<6)+'</div>')
}
const faithLoss='接下来 4 周，每周约 1.5% 的信徒变回普通用户'
function constitution(id){
 const c=g.civic,[anchor,kind,name,motto]=charters[id],t=brief('charter',id)
 const path=lineage(anchor),current=c.charter===id
 const extra=!current&&c.charter>=0?combine('取代《'+charters[c.charter][2]+'》',faithLoss,has(46)&&'异端裁决失效'):''
 const origin=current&&!has(anchor)?'<small>旧版存档 · 沿用原宪章</small>':path.map((k,j)=>'<p><small>第'+['一','二','三'][j]+'条　'+policies[k][0]+'</small><br>'+policies[k][1]+'</p>').join('')
 const [gain,cost]=charterBenefits[kind]
 show(name,decision(motto,gain,combine(cost,!current&&'起草消耗 30 点理念',extra))+
 '<details class="gap"><summary>查看宪章条文</summary><article class="document">'+origin+'</article></details>'+
 (current?'':row(policies[anchor][0],has(anchor)?'✓ 已通过':'未通过')+row('信徒',fmt(believers())+' / 100')+row('文化部',officeETA(t)+' 周')+
 B('ordercharter '+id,t.reason||'起草宪章 · 30 点','wide primary gap',!!t.reason))+
 (!has(anchor)&&!current?B('idea '+anchor,'查看前置理念 ›','wide gap'):''))
}
function scrollLeaf(anchor){
 const id=charters.findIndex(x=>x[0]===anchor)
 if(id<0)return ''
 const live=g.civic.charter===id,writing=g.programs[0]?.type==='charter'&&g.programs[0].id===id
 return '<div class="fork single"><div class="twig">'+B('charter '+id,'<b>▤ '+charters[id][2]+'</b><small>'+(live?'已颁布':writing?'起草中':!has(anchor)?'宪章':!g.civic.open?'第二季度':believers()<100?fmt(believers())+' / 100 名信徒':'30 点')+'</small>','leaf parchment '+(live?'chosen':writing?'drafting':has(anchor)?'available':'future'))+'</div></div>'
}
function coalition(b,f){
 const active=activeTalks(b).length,limit=outreachCapacity()
 return '<div class="between gap"><h3>各方支持率</h3>'+B('staff 3','政务 '+active+' / '+limit+' ›','flat link')+'</div>'+
 decision('政务团队会逐一拜访你选的团体。','每周争取更多'+(b.dir>0?'赞成票':'反对票')+'，暂停后保留进度','每个团体每周花费 0.5 万，最多 8 周')+
 constituencies.map((v,j)=>{
  const t=b.talks?.[j],w=t?.weeks||0,reason=lobbyReason(j)
  const swing=b.lastSwing?.[j]||0,ours=b.lastDelta?.[j]||0
  const history=ours?'游说 '+sign(ours)+(swing!==ours?' · 形势 '+sign(swing-ours):''):swing?'形势 '+sign(swing):''
  const status=w>=8?'已陈述':t?.active?w<2?'接洽':w<6?'磋商':'听证':w?'已暂停':''
  return '<div class="line forum"><div class="grow"><div class="between"><b>'+v+'</b><b>'+f.scores[j]+'%</b></div>'+
   bar(f.scores[j]/100,f.scores[j]>=50?'blue':'gold')+
   '<div class="between wraprow"><small>'+status+(t?.active||w?' '+w+'/8':'')+'</small><small>'+history+'</small></div></div>'+
   B('lobby '+j,t?.active?'暂停':w>=8?'完成':w?'继续':'接洽',t?.active?'selected':'',!!reason,reason||'切换与'+v+'的接洽')+'</div>'
 }).join('')+(active?'<small>每周支出 '+wan(active*.5)+' · '+(b.dir>0?'争取赞成票':'争取反对票')+'</small>':'')
}
function chamber(probability){
 let dots='',seat=0
 for(let j=0;j<5;j++){
  const r=64+j*16,n=14+j*3
  for(let k=0;k<n;k++){
   const angle=Math.PI*k/(n-1)
   dots+='<circle cx="'+(140-Math.cos(angle)*r)+'" cy="'+(138-Math.sin(angle)*r)+'" r="5" fill="'+(seat++<probability?'#168578':'#d8d9ce')+'"/>'
  }
 }
 return '<svg viewBox="0 0 280 151" style="width:100%;max-width:330px;margin:auto;display:block" aria-label="动议通过率 '+probability+'%">'+dots+'<text x="140" y="113" fill="#11766c" text-anchor="middle" font-size="25" font-weight="bold">'+probability+'%</text><text x="140" y="135" fill="#4b6068" text-anchor="middle" font-size="12">动议通过率</text></svg>'
}
function hearing(){
 const c=g.civic,b=c.bill
 if(!b)return block('议会休会',note(reservedSession()?'政府将在 '+Math.max(1,c.nextVote-g.week+1)+' 周内提案。':'提案或废止法规需 5 万，12 周后表决。')+
  row('多数党',c.party?'创新党':'劳动党')+row('生效法规',c.laws.length+' 条')+row('政策与宪章支出',wan(civicCost())+'/周'))
 const f=voteForecast(b)
 return block((b.government?'政府提案':'我方动议')+' · '+b.left+' 周后表决',
 bar(1-b.left/12)+'<h2 class="gap">'+motionName(b)+'</h2>'+lawDetail(b.id,b.repeal)+chamber(f.probability)+
 note('我方立场　<b class="'+(b.dir===1?'blue':'gold')+'">'+(b.dir===1?'推动通过':'争取否决')+'</b>　·　'+(c.party?'创新党':'劳动党')+'占多数')+
 row('信徒动员',sign(f.loyal*b.dir)+' 个百分点')+row('反对者动员',sign(-f.resistance*b.dir)+' 个百分点')+row('政务团队',sign(f.administration)+' 个百分点')+
 coalition(b,f))
}
function publicPage(){
 const c=g.civic
 return '<div class="grid two"><div class="grid" style="align-content:start">'+hearing()+
 block('议会记录',c.history.slice(0,10).map(v=>row('W'+v.week+' · '+v.result,v.dice+' / '+v.probability)).join('')||note('暂无表决记录'))+
 '</div><div class="grid" style="align-content:start">'+block('就业与民意',
 row('失业率',round(g.job)+'%')+row('反对度',c.opposition+'%')+row('信徒 / 活跃用户',fmt(believers())+' / '+fmt(users()))+
 '<h3 class="gap">转岗培训</h3>'+decision('帮失业工人学一门新手艺。','失业率最多降低 1.2 个百分点，反对度降低 6 点','支付 10 万，5 周后才能再次培训')+
 '<div class="flex gap wraprow">'+B('retrain',g.week<c.training?'再等 '+(c.training-g.week)+' 周':'转岗培训 · 10 万','',g.cash<10||g.week<c.training)+B('tab 2','理念树 ›','flat purple')+'</div>')+
 block('销售限制',catalog.map(([name],i)=>row(name+(displacement(i)>=.8?' · 高自动化':''),commercial(i,app(i)?.channel))).join('')+
 '<small>新品按个人订阅估算。停售后仍可续费。</small>')+'</div></div>'+
 '<h2 class="gap">法规与提案</h2><div class="grid three gap">'+laws.map(([name,desc],i)=>{
  if(i===6&&!has(28)&&!enacted(6))return ''
  const active=enacted(i),ready=active||i>=3,inVote=c.bill?.id===i
  return block(name,lawDetail(i)+B('bill '+i,inVote?'审议中':!ready?'由政府提出':c.bill?'等待表决':reservedSession()?'政府优先排期':(active?'申请废止':'提出法案')+' · 5 万','gap wide',!ready||!!c.bill||reservedSession()||g.cash<5),
  '<span class="pill '+(active?'gold':'dim')+'">'+(active?'已生效':'未生效')+'</span>')
 }).join('')+'</div>'
}

function eventOption(id,j,action,price){
 const [story,gain,risk]=events[id][j+2][1]()
 const blocked=refused(id,j+2)?has(45)?'客户在拒绝名单上':'独立伦理庭已否决':shortCash(price)
 return option('respond '+(j+2),action,story,gain,combine(payment(price),risk),blocked)
}
function lawDetail(i,repeal=false){
 return decision(...lawTerms(i,repeal))
}
function lead(j){return B('staff '+j,staff(j).join('、')||'＋ 指派','flat link')}
function office(slot,inline=false){
 const t=g.programs[slot],j=slot?4:2
 const campaign=['shield','roadshow'].map((key,i)=>liveCampaign(key)?'<small>'+campaigns[i][0]+' · 余 '+(g.market[key]-g.week+1)+' 周</small>':'').join(' ')
 const summary=slot?campaign||'拉新 +'+Math.round(skill(4)*35)+'%':g.points+' 点 · 每周 +'+(2+Math.round(skill(2)*2))
 return '<div class="office"><div class="between"><h3>'+I(slot?'flag':'idea')+' '+(slot?'公关部':'文化部')+'</h3>'+lead(j)+'</div>'+
 (t?'<div class="between gap"><b>'+t.name+'</b><em>'+officeETA(t)+' 周</em></div>'+bar(t.done/t.weeks):'')+
 (inline?'':'<div class="between gap wraprow"><span class="dim">'+summary+'</span>'+B(slot?'campaigns':'tab 2',slot?'宣传活动 ›':'公司理念 ›','flat link')+'</div>')+'</div>'
}
function campaignCopy(id){
 const [, ,price,story]=campaigns[id]
 return decision(story,campaignText(id),payment(price)+'，公关部需筹备 '+officeETA(brief('pr',id))+' 周')
}
function campaignForm(id){
 const t=brief('pr',id)
 show(t.name,campaignCopy(id)+(id<2?row('生效期','第 '+(g.week+officeETA(t))+'–'+(g.week+officeETA(t)+3)+' 周'):'')+
 row('公关部',staff(4).join('、')||'暂无负责人')+B('orderpr '+id,t.reason||'筹备 · '+t.cost+' 万','wide primary gap',!!t.reason))
}
function impactRows(hits){
 const sum=k=>hits.reduce((n,x)=>n+(x[k]||0),0)
 return row('老用户转投',fmt(sum('lost'))+' 人')+row('新客被截走',fmt(sum('diverted'))+' 人')+row('预计少收 / 周（挽留前）','<span class="bad">'+wan(sum('revenue'))+'</span>')+(sum('returned')?row('已挽回',fmt(sum('returned'))+' 人'):'')
}
function rivalry(){
 if(monopoly())return block('独家训练权',note(has(46)?'六家实验室被列为异端。':'六家实验室暂停训练。')+row('复审',g.civic.bill?.id===6?'审议中':'第 '+g.civic.review+' 周')+B('tab 6','前往议会 ›','wide gap'))

 const {id,due,last}=g.market,o=opponents[id-1],t=tactics[id-1]
 return '<section class="panel rivalry"><div class="between"><h3>发布预告</h3><span class="pill gold">'+(due===g.week?'本周':(due-g.week)+' 周后')+'</span></div>'+
 '<div class="flex gap">'+art('r'+id)+'<div><b>'+o[0]+' · '+t[0]+'</b><br><small>'+t[2].map(i=>catalog[i][0]).join('、')+'</small></div></div>'+
 (last?.hits.length?'<div class="gap"><b>上周 · '+last.hits.map(r=>opponents[r.id-1][0]).join('、')+'</b>'+impactRows(last.hits)+'</div>':'')+
 '<div class="gap">'+B('preempt',I('flag')+' '+(g.market.plan?'已部署 · ':'')+preparations[id-1][0]+' ›','wide')+'</div>'+
 '<div class="between gap">'+B('market','争夺记录 ›','flat dim')+B('campaigns','宣传活动','flat link')+'</div></section>'
}
function teamLedger(){
 const f=finance(),last=g.market.last
 const gross=f.payroll+f.infra+f.dev+f.extra
 const salesLift=g.apps.reduce((n,a)=>n+sales(a),0)*(1-1/(1+.25*skill(6)))
 const detail=[
  '突破率 +'+Math.round(20*skill(0))+' 个百分点',null,
  '起草速度 +'+Math.round(115*skill(2))+'% · 每周 +'+Math.round(2*skill(2))+' 点',
  '订单 +'+wan(1.5*skill(3))+'/周 · 表决优势 '+round(skill(3)*6)+' 个百分点',
  '拉新 +'+Math.round(35*skill(4))+'% · 筹备速度 +'+Math.round(115*skill(4))+'%',
  '节省 '+wan(gross*.18*skill(5))+'/周','增收 '+wan(salesLift)+'/周 · 客户流失减少 '+Math.round(22*skill(6))+'%'
 ]
 catalog.forEach((_,id)=>{
  const {speed,reach}=leaderBoost(id)
  detail[lineJob(id)]='研发 +'+speed+'% · 获客 +'+reach+'%'
 })
 return '<div class="departments">'+roles.map((r,j)=>B('staff '+j,'<span class="between">'+r+'<em>'+(staff(j).join('、')||'＋ 指派')+'</em></span><small>'+detail[j]+'</small>','choose')).join('')+'</div>'+
 (last?note('上周公关多带来 '+fmt(last.extra)+' 名新客，公关与商业化合计守住 '+fmt(last.saved)+' 名客户。'):'')
}
function overview(){
 const notices=[]
 if(g.pledge)notices.push(B('tab 2',pledges[g.pledge.id][0]+' · 还剩 '+(g.pledge.due-g.week+1)+' 周 ›','flat link'))
 if(g.crisis&&level(3)<4)notices.push('机房抢修 · 还剩 '+g.crisis+' 周')
 if(g.boost)notices.push('研发加速 · 还剩 '+g.boost+' 周')
 if(g.cash+budget().net*3<0)notices.push(B('ops','现金告急　融资 ›','flat bad'))
 if(g.ended)notices.push(B('reset','重新创业 ›','flat bad'))
 const waiting=productOrder.filter(id=>waitingFor(productBay(id)))
 if(waiting.length)notices.push(B('tab 7',waiting.map(id=>productShort[id]+' · '+waitingFor(productBay(id))).join('　')+' ›','flat gold'))
 const goal=[position()===1,users()>=50000,g.income>g.cost].filter(Boolean).length
 return civicStrip()+(notices.length?'<div class="note alert flex wraprow">'+notices.join('　')+'</div>':'')+
 '<div class="grid factory"><div class="grid">'+
 '<div class="between heading"><h2>生产调度</h2>'+B('goals',I('flag')+' 季末目标　'+goal+'/3 '+I('right'),'flat dim')+'</div>'+
 workFloor()+
 (g.apps.length?block('已上线',apps(),B('ops','运营 ›','flat link')):'')+
 '</div><aside class="grid">'+rivalry()+'<div class="between heading"><h2>模型榜</h2>'+B('tab 3','全部 '+I('right'),'flat dim')+'</div>'+
 '<section class="panel scorecard"><div class="between"><b>第 <em>'+position()+'</em> 名</b><span class="dim">'+(gap()?'距榜首 '+gap()+' 分':position()===1?'领跑':'并列最高分')+'</span></div>'+ranks()+'</section>'+
 block('动态',journal(g.log.slice(0,3)),B('tab 5','更多 '+I('right'),'flat link'))+
 '</aside></div>'
}
function apps(){
 return g.apps.length?g.apps.map(a=>row(catalog[a.id][0]+' v'+a.lv+'<br><small>'+fmt(a.users)+' 用户 · '+wan(sales(a))+'/周</small>'+(g.civic.open?'<br><small>'+commercial(a.id,a.channel)+'</small>':''),B('channel '+a.id,channels[a.channel||0][0]+' ›'))).join(''):note('暂无上线产品')
}
function person(k){
 const [name,,title]=candidates[k]
 return '<div class="founder flex">'+art('face'+(k+1))+'<div><h3>'+name+'</h3><small>'+title+'</small></div></div>'
}
function profile(k){
 const c=candidates[k]
 return person(k)+'<p class="bio">'+c[3]+'</p>'+statBars(k)
}
function statBars(k){
 return '<div class="scores">'+traits.map((name,j)=>{
  const v=candidates[k][1][j]
  return '<div class="attribute"><small>'+name+'</small><b class="'+(v>=95?'gold':'')+'">'+v+'</b>'+bar(v/100,v>=95?'gold':'blue')+'</div>'
 }).join('')+'</div>'
}
let sortBy=-1
function talentOrder(){
 const list=candidates.map((_,k)=>k).filter(k=>!g.team.includes(k))
 return sortBy<0?list:list.sort((a,b)=>candidates[b][1][sortBy]-candidates[a][1][sortBy])
}
function team(){
 const empty=g.team.indexOf(-1)
 return '<div class="grid">'+block('创始团队 · '+(1+g.team.filter(k=>k>=0).length)+' / 7',seats()+
 '<div class="gap">'+teamLedger()+'</div>')+
 '<div class="between gap wraprow"><h2>候选人</h2><small>签约 10 万 · 周薪 0.55 万</small></div>'+
 '<div class="flex wraprow">'+['默认顺序',...traits].map((v,i)=>B('sort '+(i-1),v+(i&&sortBy===i-1?' ↓':''),sortBy===i-1?'selected':'')).join('')+'</div>'+
 '<div class="grid three">'+talentOrder().map(k=>'<section class="panel dossier">'+profile(k)+B('join '+k,empty<0?'席位已满':'洽谈 ›','wide gap',empty<0)+'</section>').join('')+'</div></div>'
}
function promiseTerms(id,accepted=false){
 const [,goal,,,reward]=pledges[id]
 return decision('你向公众承诺，8 周内'+goal+'。','兑现后'+reward+'。接下来 6 周，用户更快认同理念，认同者也更快成为信徒',
  combine(!accepted&&'消耗 12 点理念','未达标或撤销理念，声誉降低 8 点，两种转化都会放慢 6 周'))
}
function promisePanel(){
 const t=g.pledge
 if(t){
  const [name,goal,target,,reward]=pledges[t.id]
  return block(name,row(goal,(t.id===8?pledgeValue()+'%':fmt(pledgeValue())+' / '+fmt(target)))+promiseTerms(t.id,true),'<small>还剩 '+(t.due-g.week+1)+' 周</small>')
 }
 if(!g.ideas.length)return ''
 return block('公开承诺','<div class="grid three">'+g.ideas.map(id=>{
  const [name,goal,,,reward]=pledges[id]
  return B('pledge '+id,name+decision('8 周内'+goal+'。',reward,'没做到或撤销理念，声誉降低 8 点'),'choose wide')
 }).join('')+'</div>','<small>8 周 · 12 点</small>')
}
const treeOrder=[[4,3,5],[7,8,6],[0,1,2]]
let treePage=0,focusRoot=4
const childrenOf=id=>branches.flatMap(([p],i)=>p===id?[i+9]:[])
function treeNode(id){
 const kids=childrenOf(id),t=brief('idea',id),active=has(id)
 const drafting=g.programs[0]?.type==='idea'&&g.programs[0].id===id
 const state=drafting?'drafting':active?'chosen':doctrineGate(id)?'future':'available'
 const label=drafting?'起草中':active?'✓ 生效':state==='future'?'未解锁':t.cost+' 点'
 return '<div class="twig">'+B('idea '+id,'<b>'+policies[id][0]+'</b><small>'+label+'</small>','leaf '+state,false,policies[id][0]+' · '+label)+
 scrollLeaf(id)+(kids.length?'<div class="fork '+(kids.length===1?'single':'')+'">'+kids.map(treeNode).join('')+'</div>':'')+'</div>'
}
function treeDetail(id){
 const t=brief('idea',id),removed=superseded(id),active=has(id)
 const path=lineage(id),gate=doctrineGate(id)
 const label=active?'回退至本层':removed.length?'改订':'起草'
 const retire=removed.includes(charters[g.civic.charter]?.[0])
 const risk=removed.length?combine('撤销「'+removed.map(k=>policies[k][0]).join('、')+'」',retire&&'现行宪章失效',faithLoss,g.pledge&&removed.includes(g.pledge.id)&&'公开承诺失效，声誉降低 8 点'):''
 const gain=combine(policies[id][3],id===5&&!active&&!removed.length&&'首次采用时声誉立即提高 15 点')
 let related=''
 if(id===28&&has(28)||id===46&&has(28)&&!monopoly())related=B('tab 6','独家训练法 · 前往议会 ›','wide gap')
 if(id===46&&monopoly()&&g.civic.charter!==2)related=B('charter 2','查看星核启示录 ›','wide gap')
 if(id>=9&&!has(parentOf(id)))related=B('idea '+parentOf(id),'查看前置理念 ›','wide gap')
 show(policies[id][0],'<small>'+[groups[policies[id][2]],...path.slice(0,-1).map(k=>policies[k][0])].join(' › ')+'</small>'+
 decision(policies[id][1],gain,combine(policies[id][4],!gate&&'消耗 '+t.cost+' 点理念',risk))+
 (gate?note(gate):row('文化部',staff(2).join('、')||'暂无负责人')+row('预计用时',officeETA(t)+' 周')+
 B('orderidea '+id,t.reason||(label+' · '+t.cost+' 点'),'wide primary gap',!!t.reason))+related)
}
function ideas(){
 const roots=treeOrder[treePage],writing=g.programs[0],known=[...g.ideas,...(g.doctrines||[])]
 return '<div class="stack"><section class="panel doctrine"><div class="between wraprow"><h2>理念树</h2><div><b class="gold">'+g.points+' 点</b>　<small>每周 +'+(2+Math.round(2*skill(2)))+'</small></div></div>'+
 following()+'<div class="themes gap">'+treeOrder.map(([id],i)=>{
  const current=known.filter(k=>policies[k][2]===policies[id][2]).at(-1)
  return B('theme '+i,groups[policies[id][2]]+'<small>'+(current==null?'未选择':policies[current][0])+'</small>',treePage===i?'selected':'')
 }).join('')+'</div>'+
 '<div class="rootPick gap">'+roots.map(id=>B('focusRoot '+id,policies[id][0],focusRoot===id?'selected':'')).join('')+'</div>'+
 '<div class="grove">'+roots.map((id,i)=>'<div class="trunk '+(id===focusRoot?'focused':'')+'"><div class="seal">'+I(['flag','idea','lab'][i])+'</div>'+treeNode(id)+'</div>').join('')+'</div>'+
 '<div class="between wraprow"><small>三级理念通向宪章 · 点上层可回退</small>'+lead(2)+'</div>'+
 (writing?'<div class="note gap">'+writing.name+' · 还剩 '+officeETA(writing)+' 周'+bar(writing.done/writing.weeks)+'</div>':'')+
 '</section>'+promisePanel()+'</div>'
}
function ranking(){
 return '<div class="grid two">'+block('全球模型榜 · 第 '+position()+' 名',ranks(board(),true))+
 '<div class="grid">'+block('前沿差距 · '+gap()+' 分',trend()+row('失业率',round(g.job)+'%')+row('用户总数',fmt(board().reduce((s,f)=>s+f.users,0))))+
 block('自研模型',series.map(([name],i)=>row(modelState(i).gen?modelLabel(i,modelState(i).gen):name+' · 未发布',modelEffect(i))).join(''))+
 block('竞品动态',journal(g.log.filter(x=>x[1]==='竞品').slice(0,5)))+'</div></div>'
}
function trend(){
 const h=[...(g.reports[0]?.history||[]),...g.history].slice(-13)
 if(h.length<2)return note('暂无走势')
 const lo=Math.min(...h.map(x=>x.iq))-2,hi=Math.max(...h.map(x=>x.top))+2
 return '<svg class="chart" viewBox="0 0 320 84" preserveAspectRatio="none">'+['top','iq'].map((k,i)=>'<polyline fill="none" stroke="'+(i?'#148175':'#d35e30')+'" stroke-width="2" points="'+h.map((v,j)=>[j*320/(h.length-1),80-76*(v[k]-lo)/(hi-lo)].join(',')).join(' ')+'"/>').join('')+'</svg><div class="between"><small>最近 '+h.length+' 周</small><span><em>━ 星核</em>　<span class="gold">━ 前沿</span></span></div>'
}
function summary(q){
 const prev=g.reports.find(r=>r.week===q.week-13)
 const change=prev?row('利润变化',delta(q.profit-prev.profit))+row('排名变化',q.rank===prev.rank?'持平':(q.rank<prev.rank?'上升 ':'下降 ')+Math.abs(prev.rank-q.rank)+' 名'):''
 return '<div class="note between"><div>季度利润<br><strong>'+delta(q.profit)+'</strong></div><div>净增用户<br><strong>'+(q.growth>=0?'+':'')+fmt(q.growth)+'</strong></div></div>'+
 row('营业收入 / 支出',wan(q.income)+' / '+wan(q.cost))+row('期末资金',wan(q.cash))+row('活跃用户',fmt(q.users))+row('智力 / 排名',q.iq+' 分 · 第 '+q.rank+' 名')+row('距行业前沿',q.gap+' 分')+change+(q.public?row('失业率 / 反对度',q.public.job+'% / '+q.public.opposition+'%')+row('信徒 / 法规',fmt(q.public.loyal)+' 人 / '+q.public.laws+' 条'):'')+
 (q.hits?.length?row('转投对手 / 新客流失',fmt(q.hits.reduce((n,r)=>n+r.lost,0))+' / '+fmt(q.hits.reduce((n,r)=>n+r.diverted,0))):'')+ranks(q.board,true,true)
}
function reports(){
 return '<div class="grid two"><div class="grid">'+block(date(g.week)+' · 本季经营',bar((g.week-1)%13/13,'blue')+row('距离结算',13-(g.week-1)%13+' 周')+row('收入 / 支出',wan(g.income)+' / '+wan(g.cost))+row('利润',delta(g.income-g.cost))+row('净增用户',fmt(users()-g.startUsers))+row('模型排名',position()+' / 7')+trend())+block('往期季报',g.reports.map((q,i)=>choose('report '+i,date(q.week)+'　'+delta(q.profit),'排名 #'+q.rank+' · '+fmt(q.users)+' 用户')).join('')||note('暂无季报'))+'</div>'+block('最近一期季报',g.reports.length?summary(g.reports[0]):'第 13 周结算')+'</div>'
}
function journal(list){
 return list.map(([w,t,s])=>'<div class="line journal"><small>W'+w+'</small><span class="pill gold">'+t+'</span><span class="grow">'+s+'</span></div>').join('')||note('暂无新消息。')
}
function news(){return block('动态',journal(g.log),' <small>最近 120 条</small>')}
function purchase(i){
 const [title,story,gain,cost]=[
  ['招募工程师','新工程师可以加入研究院或产品团队。','人才增加 1 人','每周多付 0.52 万工资'],
  ['采购授权语料','作者同意把作品用于训练。','获得 3 份可重复使用的数据','每周多付 0.15 万存储费'],
  ['扩建集群','新服务器接入机房。','增加 2 张算力卡','每周多付 0.32 万维护费'],
  ['股权融资','投资人愿意出钱换取分成。','立即获得 80 万','永久让出产品收入的 10%，最多融资 3 次']
 ][i]
 if(i===0&&autonomous())return note('智能体已接管研发，无需招聘。')
 return option('buy '+i,title,story,gain,combine(payment(price(i)),cost),i===3&&g.fund>=3?'已融资 3 次':shortCash(price(i)))
}
function ops(){
 const f=budget()
 return note('可用资金 <b class="gold">'+wan(g.cash)+'</b>　'+(f.net<0?'可维持 '+Math.floor(g.cash/-f.net)+' 周':'收支平衡或有结余'))+
 row('产品与其他收入',wan(f.income))+row('薪资 / 基建与推理',wan(f.payroll)+' / '+wan(f.infra))+row('研发 / 理念与政策',wan(f.dev)+' / '+wan(f.extra))+row('游说预算 / 周',wan(g.civic.bill?activeTalks(g.civic.bill).length*.5:0))+row('每周净收益',delta(f.net))+
 row('已融资',g.fund+' / 3 轮')+'<small>现金为负时自动融资，三轮用完再透支就会清算。</small>'+
 '<div class="stack gap">'+[0,1,2,3].map(purchase).join('')+
 B('tab 0','项目管理 ›')+B('ledger','部门贡献 ›')+'</div><div class="gap">'+apps()+'</div>'
}
let draft
function preview(){
 const i=arg,l=g.lines[i],id=draft.id,reason=blockReason(i,draft)
 $('title').textContent=lineName(i,id)
 $('content').querySelectorAll('[data-chance]').forEach(el=>el.textContent=chance(+el.dataset.chance,skill(0),i,draft.resources))
 $('content').querySelector('[data-a="apply"]').disabled=!!reason
 if(reason){
  $('estimate').innerHTML=note('<b class="gold">'+reason+'</b> · 最低投入 '+minimum(i,id).map((n,j)=>n+units[j]).join(' '))+
   (isProduct(i)&&gate(id)?B('project '+(visualProduct(id)?2:0),'前往研究院 ›','flat link'):B('ops','扩充资源 ›','flat link'))
  return
 }
 const left=available().map((n,j)=>(n+alloc(i)[j]-draft.resources[j])+units[j])
 const expected=isProduct(i)?'研发费 '+wan(fee(i,id))+'/周':'突破率 '+odds(draft,i)+'% · '+gainText(i,modelGain(i,id,draft.bonus))
 const weeks=Math.ceil((need(i,id)-l.done)/projectSpeed(i,draft.resources)-1e-8)
 $('estimate').innerHTML=note('<div class="between"><b>'+weeks+' 周</b><em>'+expected+'</em></div>'+
 (isProduct(i)?'':row(payoff(i,id,draft.bonus),wan(fee(i,id))+' / 周'))+'<small>剩余资源　'+left.join('　')+'</small>')
}
function projectForm(i){
 const l=g.lines[i],active=l.id>=0,free=available()
 draft=proposal(i)
 const product=isProduct(i),id=draft.id,step=product?level(id):0
 const intro=product?pathNodes(id)+'<div class="milestone"><b>'+routes[id][step][0]+'</b>'+stageCopy(id,step)+'</div>'+
 row('负责人',lead(lineJob(id)))+row('阶段结束',step===4?'归还资源':l.stopAfter?'暂停并归还资源':'用同样的资源继续研发'):
 decision(['研究院要挑战全球模型榜首。','让同一张卡能同时回答更多人的问题。','让模型看懂图像，指挥机器。'][i],
  combine(['旗舰智力提高后，能开发更高级的产品','降低所有产品的推理成本','视觉分和智力分相加，能更早开发影像、质检和机器人产品'][i],
   labBoost(i)&&'借用旗舰成果，训练加快 '+Math.round(labBoost(i)*100)+'%',
   complete(3)&&!l.retried&&'首次失败会保留一半进度，自动重试一次'),
  '训练可能失败。已付的研发费不退'+(complete(3)&&!l.retried?'，重试也要付费':''))+
  '<small>每失败一次，本系列下次成功率提高 12 个百分点，最多累计提高 40 个百分点。</small><br>'+
  '<small>每多投 1 人、1 份数据或 1 张卡，成功率提高 2 个百分点，最多提高 10 个百分点。</small>'
 return intro+names.map((n,j)=>{
  const max=free[j]+alloc(i)[j],locked=active&&j!==1
  if(j===0&&autonomous()&&!alloc(i)[j])return row('人才','智能体接管')
  return '<div class="flex gap">'+I(['team','data','chip'][j])+'<b>'+n+'</b><input aria-label="'+n+'" class="grow" type="range" min="'+Math.min(minimum(i,id)[j],max)+'" max="'+max+'" value="'+draft.resources[j]+'" data-index="'+j+'" '+(locked||!max?'disabled':'')+'><b id="left'+j+'">'+draft.resources[j]+'</b><small>'+(locked?'已锁定':'/ '+max+units[j])+'</small></div>'
 }).join('')+
 decision('','','开工后，'+(autonomous()&&!alloc(i)[0]?'算力':'人才和算力')+'要等'+(product?'本阶段':'实验')+'结束才能调走')+
 (active||product||!researchChoices()?'':'<h3 class="gap">研究策略</h3><div class="stack gap">'+
 plans.map((p,k)=>option('pick '+k,p[0],['小步改进现有架构。','沿用团队熟悉的训练流程。','从头设计模型架构。'][k],
  '<span data-chance="'+k+'">'+chance(k,skill(0),i,draft.resources)+'</span>% 成功，'+gainText(i,modelGain(i,k)),
  '每周花费 '+wan(fee(i,k))+'，基础工期 '+need(i,k)+' 周','',k===id?'selected':'')).join('')+'</div>')+
 '<div style="position:sticky;bottom:0;background:var(--paper);padding:10px 0"><div id="estimate"></div>'+B('apply',active?'保存分配':'确认分配，下周开工','wide primary gap')+'</div>'
}
let selectedSeat,selectedJob,selectedCandidate
function pool(){
 return '<p class="dim">签约 10 万 · 周薪 0.55 万</p><div class="stack gap">'+talentOrder().map(k=>B('candidate '+k,person(k)+statBars(k),'choose wide')).join('')+'</div>'
}
const metricNames=['旗舰突破率',null,'每周理念点','每周公共订单','新用户人数','每周节省的开支','产品收入']
function impact(j,value){
 const l=proposal(0)
 const probability=clamp(chance(l.id,value,0,l.resources)+(l.adjust||0)+(l.paper||0),5,98)
 return [probability+'%',null,2+Math.round(value*2)+' 点',round(value*1.5)+' 万',round(100+value*35)+'%',round(value*18)+'%',round(100+value*25)+'%'][j]
}
function updateContribution(k){
 const j=selectedJob
 const old=g.jobs[selectedSeat],gains=[],losses=[],unchanged=[]
 const team=g.team.map((x,i)=>i===selectedSeat?k:x)
 const jobs=g.jobs.map((x,i)=>i===selectedSeat?j:x)
 const projected=role=>teamEffect(role,team,jobs)
 function compare(name,before,after,lowerBetter=false){
  if(before===after){unchanged.push(row(name,after+'（不变）'));return}
  const improves=lowerBetter?parseFloat(after)<parseFloat(before):parseFloat(after)>parseFloat(before)
  const list=improves?gains:losses
  list.push(name+' '+before+' → '+after)
 }
 for(const role of new Set([old,j])){
  if(role<0)continue
  if(productJob(role)){
   const id=catalog.findIndex((_,k)=>lineJob(k)===role)
   const from=leaderBoost(id),to=leaderBoost(id,team[jobs.indexOf(role)]??-1)
   compare(roles[role]+' · 研发加成',from.speed+'%',to.speed+'%')
   compare(roles[role]+' · 新用户加成',from.reach+'%',to.reach+'%')
   continue
  }
  const before=skill(role),after=projected(role)
  compare(metricNames[role],impact(role,before),impact(role,after))
  if(role===2||role===4){
   const slot=role===4?1:0,t=g.programs[slot]
   const measure=x=>t?.type==='contest'?'发布日':t?Math.ceil((t.weeks-t.done)/(officeSpeed(slot)+1.15*(x-before)))+' 周':Math.round(100+115*x)+'%'
   compare(t?t.name:slot?'筹备速度':'起草速度',measure(before),measure(after),t&&t.type!=='contest')
  }
  if(role===3)compare('表决优势',round(before*6)+' 个百分点',round(after*6)+' 个百分点')
 }
 if([old,j].some(v=>v===4||v===6)){
  const protection=fn=>Math.round(100*marketDefense(fn))+'%'
  compare('对手抢客时能留住的比例',protection(skill),protection(projected))
 }
 const signed=g.team[selectedSeat]>=0
 if(!signed)losses.push('签约支付 10 万，此后每周支付 0.55 万工资')
 const story=candidates[k][0]+(j<0?'暂不分工，照常领薪。':'将负责'+roles[j]+'。')
 $('contribution').innerHTML=decision(story,combine(...gains),combine(...losses))+unchanged.join('')
}
function member(i,k,job){
 if(occupied(job,i))job=-1
 selectedSeat=i;selectedJob=job;selectedCandidate=k
 const signed=g.team[i]>=0
 show(signed?'调整分工':'邀请联合创始人',profile(k)+
 '<div class="between gap"><b>分工</b><small>可随时调岗</small></div><div class="jobgrid">'+
 [...roles,'待定'].map((name,j)=>{
  const task=j===roles.length?-1:j
  return B('job '+task,name+(occupied(task,i)?' · 已任命':''),task===job?'selected':'',occupied(task,i))
 }).join('')+'</div><div id="contribution" class="note gap"></div>'+
 '<label class="flex gap"><small>自定头衔</small><input class="grow" id="jobTitle" maxlength="6" placeholder="选填，例如首席科学家"></label>'+
 '<div class="confirm">'+B('hire '+k,signed?'保存分工':g.cash<10?'资金不足':'邀请加入 · 10 万 / 周薪 0.55 万','primary wide',!signed&&g.cash<10)+'</div>'+
 (signed?B('leave '+i,'协商离任','flat bad'):B('seat '+i,'‹ 返回人才池','flat dim')))
 $('jobTitle').value=g.titles[i];updateContribution(k)
}
function assignment(j){
 const empty=g.team.indexOf(-1)
 if(productJob(j)&&g.jobs.includes(j)){
  const i=g.jobs.indexOf(j)
  return profile(g.team[i])+B('move '+i,'调整分工 ›','wide gap')+option('unassign '+i,'卸任','合伙人保留席位，产品项目照常进行。','可以换一位负责人','失去这位负责人的加成，仍要支付周薪','','gap')
 }
 const sorted=candidates.map((_,k)=>k).filter(k=>g.team.includes(k)||empty>=0).sort((a,b)=>fit(b,j)-fit(a,j))
 return '<div class="stack">'+sorted.map(k=>{
  const i=g.team.indexOf(k)
  return B(i>=0?'move '+i:'recruit '+k,person(k)+statBars(k)+'<small>'+(i>=0?'现任 · '+(roles[g.jobs[i]]||'待定'):'可邀请')+'</small>','choose wide')
 }).join('')+'</div>'
}
function openClassic(){
 const frame=document.createElement('iframe')
 frame.title='经典模式'
 frame.style.cssText='border:0;width:100%;height:100%;display:block'
 frame.src='classic.html'
 const back=document.createElement('button')
 back.textContent='‹ 返回创业纪元'
 back.onclick=()=>location.reload()
 document.body.style.cssText='display:grid;height:100dvh;grid-template-rows:auto minmax(0,1fr);overflow:hidden'
 document.body.replaceChildren(back,frame)
}
function stop(){clearInterval(timer);timer=null}
function show(t,s,lock=false){
 if(timer){stop();render()}
 $('title').textContent=t;$('content').innerHTML=s;$('close').hidden=lock
 $('close').style.display=lock?'none':'flex'
 paint($('content'));if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function responseOptions(q){
 const start=(q.duel-1)*2
 return [start,start+1].map(k=>{
  const [name,gain,price,action,,story,risk]=countermoves[k]
  const benefit=action==='price'&&returnOffer(q)?'挽回 '+fmt(offers(q,.8).reduce((n,x)=>n+x[1],0))+' 名老用户':gain
  return option('counter '+k,name,story,benefit,combine(payment(price),risk,action==='hire'&&!autonomous()&&'每周多付 1.04 万工资'),counterReason(k))
 }).join('')
}
function pending(){
 const q=g.queue[0]
 if(!q)return
 stop();view='pending'
 const ok=B('ok','继续经营','primary wide gap')
 if(q.end)show('公司清算',note('三轮融资已用完。你经营了 '+g.week+' 周，发布 '+g.gen+' 代模型，服务 '+fmt(users())+' 位用户。')+B('reset','重新创业','primary wide gap')+B('ok','查看经营记录','wide gap'),true)
 else if(q.review!=null){
  const l=g.lines[q.review],p=odds(l)
  show('中期评审 · '+series[q.review][1],'<div class="stack">'+note(lineName(q.review,l.id)+'　'+eta(q.review)+' · 突破率 '+p+'%')+
   option('review 0','继续训练','按原计划完成实验。','无需追加预算，成功率维持在 '+p+'%')+
   option('review 1','补做验证','用另一批数据核对结果。','成功率 '+p+'% → '+odds({...l,adjust:14},q.review)+'%','支付 8 万，预计多花 '+(Math.ceil((need(q.review)-l.done+3)/speed(q.review))-Math.ceil((need(q.review)-l.done)/speed(q.review)))+' 周',shortCash(8))+
   option('review 2','扩大参数','试试更大的模型。','成功时额外获得 '+gainText(q.review,5*series[q.review][6]),'成功率 '+p+'% → '+odds({...l,adjust:-10},q.review)+'%')+'</div>',true)
 }
 else if(q.duel){
  const o=opponents[q.duel-1],rec=returnOffer(q)
  show(o[0]+' · '+o[1]+' '+q.gen+'.0 · 智力 '+q.iq,'<p>'+tactics[q.duel-1][1]+'</p>'+
   (q.plan?note('已执行 · '+preparations[q.plan-1][0]):'')+(q.hit?impactRows([q.hit]):note('现有客户未受影响。'))+
   '<div class="stack gap">'+responseOptions(q)+
   (rec?option('recover','挽回老客户','派客服逐一联系离开的用户。','挽回 '+fmt(rec)+' 名老用户','支付 3 万',shortCash(3)):'')+
   option('ok','不跟进','让团队继续手上的工作。','不花钱',rec?'放弃这次挽回用户的机会':'')+'</div>',true)
 }
 else if(q.idea)show('可选新理念',decision('团队在等你定下公司的方向。','现在有 '+g.points+' 点理念，可以选择长期加成','起草一项新理念需要 20 点')+B('readIdeas','选择理念','primary wide gap')+B('ok','稍后决定','wide gap'),true)
 else if(q.report)show(date(g.reports[0].week)+' 季度报告',summary(g.reports[0])+ok,true)
 else if(q.event!=null){
  const e=events[q.event]
  show(e[0],'<p>'+e[1]+'</p>'+
  (e.length>2?'<div class="gap stack">'+e.slice(2).map(([a,b,n],j)=>eventOption(q.event,j,a,n)).join('')+'</div>':ok),true)
 }else show(q.tag,(q.dice?'<div class="note center spin"><strong class="'+(q.ok?'':'bad')+'">'+q.dice+'</strong> / 100　掷出 ≤ '+q.p+(q.vote?' 动议通过':' 即成功')+'</div>':'')+'<p class="gap">'+q.msg+'</p>'+ok,true)
}
function finish(){modal.close();view='';render();pending()}
function advance(){
 held=''
 const before=g.apps.reduce((n,a)=>n+a.lv,0)
 tick()
 if(before!==g.apps.reduce((n,a)=>n+a.lv,0))toast(g.log.filter(([w,t])=>w===g.week-1&&['上线','全线完成'].includes(t)).map(([,t,s])=>t+' · '+s.split('。')[0]).join('　'))
 if(g.queue.length)stop()
 render();pending()
}
function openPanel(a,i){
 view=a;arg=i
 switch(a){
 case 'ops':show('公司运营',ops());break
 case 'project':
  if(isProduct(i)&&complete(choiceId(i)))return routeDetails(choiceId(i))
  show('项目配置',projectForm(i));preview();break
 case 'route':routeDetails(i);break
 case 'stage':routeDetails(Math.floor(i/10),i%10);break
 case 'channel':{
  const current=app(i)
  show(catalog[i][0]+' · 发行方案',note('下方收入按更换后留下的用户估算。')+
   '<div class="stack gap">'+channels.map(([name,reach,price,text],k)=>{
    const same=k===current.channel
    const remaining=same?current.users:Math.round(current.users*Math.min(.95,reach/channels[current.channel][1]))
    const income=sales({...current,users:remaining,channel:k})
    const policy=policyEffect(i,k)
    const benefits=[k===1?'同等条件下，比个人订阅多吸引 65% 的新用户':k===2?'基础单价是个人订阅的 2.1 倍':'每周向个人用户收费']
    const costs=[k===1?'基础单价比个人订阅低 52%':k===2?'同等条件下，比个人订阅少吸引 46% 的新用户':'']
    if(!same)costs.push('支付 3 万'+(remaining<current.users?'，失去 '+fmt(current.users-remaining)+' 名用户':''))
    if(!policy.reach)costs.push('法规禁止新增销售')
    const title=name+'<em>'+wan(income)+'/周</em>'
    return option('distribute '+k,title,text,combine(...benefits),combine(...costs),same?'当前方案':shortCash(3),same?'selected':'')
   }).join('')+'</div>');break
 }
 case 'seat':
  selectedSeat=i
  if(g.team[i]<0)show('邀请合伙人',pool())
  else member(i,g.team[i],g.jobs[i])
  break
 case 'staff':show(roles[i]+'负责人',assignment(i));break
 case 'join':member(g.team.indexOf(-1),i,recommended(i));break
 case 'goals':show('创业目标',note(g.won?'已获胜，可继续经营。':'季末同时达成三项目标即可获胜。')+row('全球模型第一','第 '+position()+' 名')+row('活跃用户 ≥ 50,000',fmt(users()))+row('当季实现盈利',delta(g.income-g.cost))+B('tab 4','查看经营报表','wide gap'));break
 case 'idea':treeDetail(i);break
 case 'ledger':show('部门贡献',teamLedger());break
 case 'market':show('近 13 周 · 客户争夺',g.market.history.flatMap(h=>h.hits.map(r=>'<div class="gap"><b>第 '+h.week+' 周　'+opponents[r.id-1][0]+'</b>'+impactRows([r])+'</div>')).join('')||note('暂无客户争夺记录'));break
 case 'preempt':{
  const m=g.market,[name,desc,cost]=preparations[m.id-1]
  show(name,decision(tactics[m.id-1][1],desc,payment(cost)+'，到第 '+m.due+' 周发布前，公关部不能做其他工作')+
  '<div class="sockets">'+socketRow(officeBay+1,0)+socketRow(officeBay+1,1)+'</div>'+B('prepare',planBlock()||'提前部署 · '+cost+' 万','wide primary gap',!!planBlock()))
  break
 }
 case 'campaigns':show('宣传活动',office(1,true)+'<div class="stack gap">'+campaigns.map(([name],k)=>B('pr '+k,name+campaignCopy(k),'choose wide',!!g.programs[1])).join('')+'</div>');break
 case 'pr':campaignForm(i);break
 case 'rival':{
  const f=board().find(v=>v.id===i),o=opponents[i-1]
  show(organization(f),note(i?o[4]+' · '+o[5]:'你的公司 · '+([...g.ideas,...(g.doctrines||[])].map(k=>policies[k][0]).join(' / ')||'尚未选择理念'))+row('旗舰模型',model(f))+row('模型智力',f.iq)+row('相对星核',sign(f.iq-g.iq))+row('活跃用户',fmt(f.users))+(i?row('市场策略',tactics[i-1][0])+row('主攻产品',tactics[i-1][2].map(k=>catalog[k][0]).join('、'))+(g.market.id===i?row('预定发布','第 '+g.market.due+' 周'):''):B('project 0','规划下一代模型','wide gap')));break
 }
 case 'report':show(date(g.reports[i].week)+' 季报',summary(g.reports[i]));break
 case 'rename':show('为公司命名','<input class="wide" id="company" maxlength="8" aria-label="公司名">'+B('name','确认名称','wide primary gap')+'<small>限 1–8 个汉字、字母或数字</small>');$('company').value=g.name;break
 case 'reset':show('重新创业',decision('你将回到公司成立的第一周。','可以重新选择团队和路线，经典模式存档保留','当前公司的全部进度会被覆盖')+B('restart','确认重新开始','wide gap')+B('close','返回','wide primary gap'),!!g.queue.length);break
 case 'help':show('游戏菜单','<div class="stack">'+B('goals','季末目标')+
 [['开局','拖动上方资源到同色槽，或点空槽。填满后下周开工，点实心槽可撤回。合伙人可拖到负责人位置。按「下一周」推进，播放键可自动推进。'],
 ['项目','每个模型系列、每款产品各有一个工位。人才与算力锁定到阶段结束。产品逐级续研，条件不足时保留资源，满足后自动开工。暂停可归还资源，已上线版本继续收款。'],
 ['科研','掷点不超过突破率即成功。中期评审决定是否追加验证。每次失败为本系列累积 12 个百分点，最多 40。星核 4.0 解锁研究策略。'],
 ['团队','六名合伙人可自由分工。每条产品线限一位负责人，调岗后项目继续。其他部门可由多人负责。'],
 ['理念','用户先认同理念，之后逐周成为信徒。三级理念通向宪章，第二季度起，满 100 名信徒可起草。撤销理念或更换宪章后，部分信徒会变回普通用户。'],
 ['模型榜','先比智力，同分比用户数。竞品会争抢新老用户，信徒不受影响。提前安排回访可减少损失。'],
 ['议会','法案审议 12 周。接洽、磋商和听证逐周改变支持率。派合伙人负责政务可同时接洽两方。'],
 ['财务','每 13 周结算一次。采购与签约计入成本，融资不计利润。现金为负时自动融资，三轮用尽后再透支就会清算。']].map(([k,v])=>'<details><summary>'+k+'</summary><p>'+v+'</p></details>').join('')+
 B('hideGuide',g.hideGuide?'开启开局提示':'关闭开局提示')+B('rename','公司改名')+B('classic','经典模式')+B('reset','重新创业','bad')+'</div>');break
 }
}
document.addEventListener('input',e=>{
 if(e.target.dataset.index==null)return
 const j=+e.target.dataset.index,v=+e.target.value
 draft.resources[j]=v;$('left'+j).textContent=v;preview()
})
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-a]')
 if(!btn||btn.disabled)return
 const [a,n]=btn.dataset.a.split(' '),i=Number(n)
 if(a!=='unit'&&a!=='more'&&a!=='grab')held=''
 if(g.ended&&!['tab','reset','restart','ok','close','help','classic','report','rival','goals'].includes(a))return toast('公司已清算，请重新创业。')
 switch(a){
 case 'prepare':planLaunch();break
 case 'counter':counter(i);break
 case 'review':reviewLab(i);break
 case 'lane':bays[+isProduct(i)]=i;render();return
 case 'stopAfter':{
  const l=g.lines[i]
  if(isProduct(i)&&l.id>=0)l.stopAfter=!l.stopAfter
  render();return
 }
 case 'pauseLine':pauseLine(i);render();return
 case 'resumeLine':
  if(!resumeLine(i))return toast('空闲资源不足，可重新配置')
  bays[1]=i;render();return
 case 'unassign':appoint(i,g.team[i],-1,g.titles[i]);break
 case 'clearBay':if(g.lines[i].id<0)g.lines[i]=idle(g.lines[i].next);render();return
 case 'grab':if(page!==0&&page!==7){openPanel('ops');return}stop();held=held===n?'':n;render();return
 case 'unit':case 'more':{
  stop()
  const bay=a==='unit'?i:Math.floor(i/3),j=a==='unit'?+btn.dataset.j:i%3
  if(held&&held!==String(j)){held='';toast('选择已取消');render();return}
  put(bay,j,!held&&+btn.dataset.take?-1:1);if(modal.open&&view==='preempt')openPanel('preempt');return
 }
 case 'pledge':{
  const [name,goal,,,reward]=pledges[i]
  show(name,row('依据',policies[i][0])+promiseTerms(i)+B('accept '+i,g.points>=12?'公开承诺 · 12 点':'理念点不足','wide primary gap',g.points<12))
  return
 }
 case 'accept':pledge(i);break
 case 'charter':constitution(i);return
 case 'unseal':page=2;treePage=1;focusRoot=7;finish();treeDetail(38);return
 case 'theme':treePage=i;focusRoot=currentIdea(treeOrder[i][0])??treeOrder[i][0];render();return
 case 'focusRoot':focusRoot=i;render();return
 case 'orderidea':case 'orderpr':case 'ordercharter':commission(a.slice(5),i);break
 case 'promote':promote();break
 case 'lobby':lobby(i);break
 case 'retrain':retrain();break
 case 'bill':{
  const b=motion(i)
  show(motionName(b),lawDetail(i,b.repeal)+decision('','','提交花费 5 万，未通过也不退款')+row('12 周后表决 · 预计通过率',voteForecast(b).probability+'%')+B('file '+i,'提交议会 · 5 万','primary wide gap'));return
 }
 case 'file':fileBill(i);finish();window.scrollTo(0,0);return
 case 'sort':sortBy=i;render();return
 case 'hideGuide':g.hideGuide=!g.hideGuide;break
 case 'auto':
  stop()
  render();return
 case 'tick':case 'autoStart':
  if(!g.apps.length&&g.lines.every((l,i)=>l.id<0&&!prepared(i))&&!g.programs.some(Boolean)&&!g.hideGuide){
   show('尚未立项',decision('目前没有项目能开工。','可以先开发对话助手，开始赚取订阅费','直接过周仍要付工资和机房费')+B('project 3','开发对话助手','wide primary gap')+B('skipWeek','直接过周','wide gap'));return
  }
  if(a==='autoStart'){timer=setInterval(advance,1500);render();return}
  stop();advance();return
 case 'skipWeek':modal.close();stop();advance();return
 case 'tab':held='';toast('');stop();page=i;finish();window.scrollTo(0,0);return
 case 'close':finish();return
 case 'buy':buy(i);render();openPanel('ops');return
 case 'distribute':distribute(arg,i);break
 case 'recruit':member(g.team.indexOf(-1),i,arg);return
 case 'move':member(i,g.team[i],arg);return
 case 'candidate':member(selectedSeat,i,recommended(i));return
 case 'job':
  selectedJob=i
  $('content').querySelectorAll('[data-a^="job "]').forEach(b=>b.classList.toggle('selected',b===btn));updateContribution(selectedCandidate);return
 case 'hire':{
  const title=$('jobTitle').value.trim().replace(/[^a-zA-Z0-9\u3400-\u9fff ]/g,'').slice(0,6)
  appoint(selectedSeat,i,selectedJob,title);break
 }
 case 'leave':show('确认离任',decision(slotName(i)+' 将离开创始团队。','空出一个席位，每周少付 0.55 万工资','失去这位合伙人的加成。签约费不退，回聘还要花 10 万')+B('release '+i,'确认离任','wide gap bad'));return
 case 'release':release(i);break
 case 'pick':draft.id=i;
  document.querySelectorAll('#content [data-index]').forEach(el=>{
   const j=+el.dataset.index
   el.min=Math.min(+el.max,minimum(arg,i)[j]);draft.resources[j]=+el.value;$('left'+j).textContent=el.value
  })
  $('content').querySelectorAll('[data-a^="pick "]').forEach(b=>b.classList.toggle('selected',b===btn));preview();return
 case 'apply':
  if(!validProject(arg,draft))return
  const line=g.lines[arg]
  if(line.id>=0)commitProject(arg,draft)
  else{line.next=draft.id;line.resources=[...draft.resources];line.staged=true;bays[+isProduct(arg)]=arg}
  toast(line.id>=0?'已保存项目分配':waitingFor(arg)||'工位已就绪，下一周开工');break
 case 'readIdeas':page=2;g.queue.shift();finish();window.scrollTo(0,0);return
 case 'recover':recover();break
 case 'ok':g.queue.shift();break
 case 'respond':{
  const id=g.queue[0].event
  if(!resolveEvent(id,i))return
  g.queue.shift();toast(eventResult(events[id][i]));break
 }
 case 'name':{
  const v=$('company').value.trim()
  if(!/^[a-zA-Z0-9\u3400-\u9fff]{1,8}$/.test(v)){$('company').value='';$('company').placeholder='请输入 1–8 个汉字、字母或数字';return}
  g.name=v;log('公司','更名为「'+v+'」。');break
 }
 case 'restart':g=fresh();bays=[0,3];held='';sortBy=-1;page=0;break
 case 'classic':openClassic();return
 default:openPanel(a,i);return
 }
 finish()
})
modal.addEventListener('cancel',e=>{e.preventDefault();if(!g.queue.length)finish()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();render()}})
render();pending()
