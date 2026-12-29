// Shared workbench and project setup for HQ and department views.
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
 const t=project(state,i),current=state.skills[i],extra=D.fieldBonus(state,i),rate=D.world.labRate(state,i)
 const points=i===4?16+D.traitBonus(state,t.lead,'align'):12+(lv(state,4)===D.maxLevel?3:0)+D.tree.mod(state,'gain')
 return [
  compare(skills[i],current,cap(current+points),i===4?'%':''),
  extra>0&&good(['每日简报','深空探索','','火星殖民地','信息市场'][i]+' · 研发速度','+'+extra+'%'),
  rate!==1&&(rate>1?good:bad)('安全法 · 研发速度',signed(Math.round((rate-1)*100))+'%'),
  i===4?state.control<100&&compare('人类控制权',state.control,cap(state.control+8),'%'):bad('成功时 · 对齐度','−1'),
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
 (k===D.maxLevel-1&&(devMode||lv(g,id)===D.maxLevel)?futureCanvas(id):'')+noteLine(s)+effects(unlockStats(id,k))+'</div></section>').join('')+'</div>'+(!known?B('destination '+id,'发现条件 ›','primary wide'):lv(g,id)<D.maxLevel?B('project '+(D.productJob(id)),'配置项目','primary wide'):B('ad '+id,'营销活动','primary wide')+manualButton(D.productJob(id))))
 const selected=dialog.querySelector('.focus')
 if(selected&&selected.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom)dialog.scrollTop=selected.offsetTop-80
}
function renewalPreview(i){
 const t=project(g,i)
 if(i<D.labCount||t.stop||t.lv>=D.maxLevel-1)return ''
 const l=D.productBudget(D.productId(i),t.lv+1)
 return row(term('自动续研','下一阶段起步'),l.h+' 岗 · '+l.c+' 卡 · '+money(l.fee))
}
// Show the resources the next launch will actually draw, after staff
// discounts and AI substitutes. The project's requested slots stay saved.
function restartLoad(i,check){
 const crew=allocation(g,i).used[i]
 const team=check.people?(crew.human+check.people)+' 人':crewCount(crew)
 return {team,cards:check.required,ai:crew.bots&&!crew.human&&!check.people}
}
function productMinimum(i){
 const l=D.requirements(g,i)
 return l.field?row(term('现场周期','含'+['部署测试','系统部署','教学试点','临床验证','工程验证','地区试点','用户试用','生产部署'][D.productId(i)]),l.field+' 周'):''
}
let draft
function projectForm(i,previous){
 const t=project(g,i),id=D.productId(i),lab=i<D.labCount
 if(!lab&&t.lv===D.maxLevel)return route(id)
 const [name,story]=lab?[]:products[id][5][t.lv]
 const a=allocation(g),locked=t.run||t.wait
 const limit=D.requirements(g,i),check=t.wait?D.launchCheck(g,i):null
 const restart=check&&restartLoad(i,check)
 draft={i,h:cap(previous?.h??t.h,limit.h,limit.maxH),c:cap(previous?.c??t.c,limit.c,limit.maxC)}
 popup(title(i),(locked?'':'<div class="workPlan"><div>')+pair(headBtn(i),chip(locked?t.run||t.interrupted?(t.run?'研发中':'暂停')+' · '+Math.floor(t.p*100)+'%':'等待续研':lab?'研究院':'第 '+(t.lv+1)+' 阶段',locked?'gold':''))+
 ((lab||!limit.field)&&(locked||t.lead!==-1||!lab&&t.lv)?roomView(i,true):'')+
 '<div class="gap">'+(lab?noteLine(D.research[i][1])+effects(researchEffects(i))+researchLead(i):nodes(id)+productOrigin(id)+'<h3 class="gap">'+name+'</h3>'+noteLine(story)+effects(unlockStats(id,t.lv)))+'</div>'+
 (locked?
 (t.run||t.interrupted?'<div class="gap">'+bar(t.p*100,t.wait?'gold':'green')+'</div>':'')+
 (t.wait?hint(stateText(i)+' · 资源已归还')+
  row(t.interrupted?'复工需要':'续研需要',restart.team+' · '+restart.cards+' 卡')+
  (check.runway?row('开工费 + 4 周备用金',money(D.cost(g,i))+' + '+money(check.runway)):'')+
  (D.leadCards(t,i)?row('AI 负责人 · 运营中','2 卡'):'')+
  noteLine(t.interrupted?'进度已保留，复工不再收费。':'条件满足后自动续研。')+resourceFix(i,check):
  row(term('研发占用'),crewCount(a.used[i])+' · '+a.used[i].cards+' 卡')+
  (D.leadCards(t,i)?row('AI 负责人','另占 2 卡'):'')+workClock(g,i))+
 (lab?row(term('成功率'),D.odds(g,i)+'%'):(t.run?row('研发费',money(-D.weekly(g,i))+' / 周')+renewalPreview(i):'')+renewalButton(i,'wide gap')):
 ((lab&&limit.scale>1||!lab&&limit.field)?noteLine('最低配置　'+limit.h+' 个岗位 · '+limit.c+' 张卡'):'')+
 '<div id="unitRack"></div></div><div class="budget">'+
 '<div id="estimate" class="gap"></div>'+B('start','开始研发','primary wide')+'<div id="fix"></div>')+
 projectDealLink(i)+(lab?'':B('route '+id,'研发进度 ›','link gap'))+manualButton(i)+(locked?'':'</div></div>'))
 dialog.dataset.project=String(i)
 if(!locked)estimate()
}
function crewCount({human,bots}){
 return [human&&human+' 人',bots&&bots+' 名 AI'].filter(Boolean).join(' + ')
}
function estimate(){
 const {i,h,c}=draft,copy=structuredClone(g),t=project(copy,i),lab=i<D.labCount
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
 if(!project(g,i).interrupted&&gate(g,i))return (i>=D.labCount&&productGaps(D.productId(i)))||B('page 1','研究院 ›','link gap')
 const canHire=check.people||check.cards&&check.extra&&!robots(g)
 return '<div class="fixLinks">'+(canHire?B('shop 1','招人 ›','link'):'')+
  (check.cards?B('shop 2','扩建机房 ›','link'):'')+(check.cash?B('shop 0','融资 ›','link'):'')+'</div>'
}
function marketing(i){
 const t=g.lines[i]
 const m=products[i][1],out=D.economic(g).outputs[m]
 const duration=t.ad?I('clock')+ads[t.ad.id][0]+' · 余 '+t.ad.left+' 周':markets[m][0]+'市场'
 const pilot=D.world.canPilot(g,i)||t.ad?.id===3
 const impact=t.pilot==='civil'?'民用合同 · 获客 ×1.5':t.pilot==='full'?'扩大采购 · 收入 +25%':''
 popup(products[i][0]+' · 营销活动',wallet(term('营销活动',duration))+
 pair(markets[m][0]+'份额 '+g.markets[m].share+'%',term('新客选择')+' '+round(out.board[0].choice*100)+'%')+
 (impact?noteLine(impact):'')+
  (t.ad?[t.ad.id]:pilot?[3,0,1,2]:[0,1,2]).map(j=>{
   const [name,s,,,p]=ads[j]
   const weeks=D.campaignWeeks(g,i,j)
   if(t.ad)return effects(adStats[j])
   return order('campaign '+i+' '+j,name+' · '+weeks+' 周',['launch','gift','scroll','tower'][j],s,adStats[j],p,!t.lv?'产品上线后开放':short(p))
  }).join(''))
}
