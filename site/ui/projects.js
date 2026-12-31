// Shared workbench and project setup for HQ and department views.
function headBtn(i,compact=false){
 const t=project(g,i),vacant=t.lead===-1,ai=t.lead===-2
 if(D.retiredPost(g,i)&&vacant)return chip('已建成','green')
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
 return '<div class="labGoal"><b>'+next+'</b>　四项能力均 ≥'+target+'　'+progress+' / 4</div>'+workbench(true)
}
function researchEffects(i,state=g){
 const t=project(state,i),current=state.skills[i],extra=D.fieldBonus(state,i),rate=D.world.labRate(state,i)
 const points=i===4?16+D.traitBonus(state,t.lead,'align'):12+D.bonus(state,'X9','gain')+D.tree.mod(state,'gain')
 return [
  compare(skills[i],current,cap(current+points),i===4?'%':''),
  extra>0&&good(['个人助理','深空探测器','','火星基地','信息市场'][i]+' · 研发速度','+'+extra+'%'),
  rate!==1&&(rate>1?good:bad)('安全法 · 研发速度',signed(Math.round((rate-1)*100))+'%'),
  i===4?state.control<100&&compare('人类控制权',state.control,cap(state.control+8),'%'):bad('成功时 · 对齐度','−1'),
  i<4&&D.unlocked(state,'X9')&&good('火星基地 · '+skills[D.weakestOther(state,i)],'最多 +'+D.bonus(state,'X9','secondary')),
  i===3&&current<95&&good('单次推理算力','−'+Math.round(100*(1-D.capacity.efficiency(cap(current+points))/D.capacity.efficiency(current)))+'%'),
  i===3&&current<60&&current+points>=60&&good('每名 AI 占用',change(2,1,' 卡'))
 ]
}
// Only show a concrete requirement for a product the player already knows.
function researchLead(key){
 if(key===4)return ''
 const waiting=D.catalog(g).filter(id=>g.lines[id].lv<D.limit(id)&&(!g.lines[id].lv||g.lines[id].wait))
 for(const id of waiting){
  const need=D.productNeeds(g,id).find(([k,n])=>k===key&&g.skills[k]<n)
  if(need)return label(products[id][0]+'还差 '+round(need[1]-g.skills[key])+' 点'+skills[key],'gold')
 }
 return ''
}
function productOrigin(id){
 const t=g.lines[id],d=t.discovery,first=t.debut,left=D.leadWeeks(g,id)
 if(!id||D.nonCommercial(id)||t.lv&&!left)return ''
 const who=d?.source==='legacy'?'已发现':'自主发现'
 if(!first)return '<div class="origin">'+emblem('test')+who+' · 可争取'+term('首发优势')+'</div>'
 const ours=first.rival===-1
 const status=ours?'全球首发':g.foes[first.rival].profile.brand[0]+'已首发'
 const effect=left?term('首发优势',(devMode?'获客能力 '+(ours?'+50%':'−25%'):'首发期')+' · 余 '+left+' 周'):''
 return '<div class="origin '+(ours?'green':'gold')+'">'+(ours?emblem('flag'):art('r'+(first.rival+1),18))+status+effect+'</div>'
}
function productGaps(id){
 const t=g.lines[id]
 if(t.lv===D.limit(id))return ''
 const parents=D.missingProjects(g,id)
 if(parents.length)return nextInputs(id).map(p=>B('destination '+p.id,'先研发'+p.name+' ›','link gap')).join('')||B('combos','研发图谱 ›','link gap')
 const needStage=D.stageFor(id,t.lv)
 if(g.stage<needStage)return B('page 1','需要 '+stages[needStage]+' ›','link gap')
 return D.productNeeds(g,id).filter(([key,n])=>g.skills[key]<n)
  .map(([key,n])=>B('project '+key,skills[key]+' '+g.skills[key]+' / '+n+' ›','link skillGap')).join('')
}
function nodes(id){
 const t=g.lines[id]
 return '<div class="nodebar">'+products[id][5].map(([name],j)=>!visibleStep(id,j)?B('','·','sealed','完成前置研发后才能查看','尚未发现'):B('route '+id+' '+j,j<t.lv?'✓':j===D.limit(id)-1?'◆':j+1,j<t.lv?'lit':j===t.lv?'active':'',false,name)).join('<span></span>')+'</div>'
}
function renewalButton(i,style){
 const t=project(g,i)
 if(t.wait&&!t.interrupted)return B('stop '+i,'取消自动续研',style)
 if((t.run||t.interrupted)&&t.lv<D.limit(D.productId(i))-1)return B('stop '+i,t.stop?'恢复自动续研':'本阶段后暂停',style)
 return ''
}
function workshop(){return workbench(false)}
function manualButton(i){
 const t=project(g,i)
 if(!g.stage||!t.manual&&!D.autonomous(g))return ''
 return B('manualProject '+i,t.manual?'仅手动 · 允许星核调度':'改为仅手动'+(t.managed?' · 停止自动续研':''),'link gap')
}
function route(id,focus=Math.min(lv(g,id),D.limit(id)-1)){
 const [name,,,,,steps]=products[id],known=D.discovered(g,id)
 if(!known&&!devMode)return
 const shown=steps.filter((_,k)=>visibleStep(id,k))
 popup(name+' · 研发路线',(known?productOrigin(id):'')+commandButton(id)+'<div class="path">'+shown.map(([n],k)=>
 '<section class="waypoint '+(k===focus?'focus ':'')+(k<lv(g,id)?'past':'')+'"><i>'+(k<lv(g,id)?'✓':k===D.limit(id)-1?'◆':k+1)+'</i><div>'+
 pair('<b>'+n+'</b>',chip(k<lv(g,id)?'已完成':D.productNeeds(g,id,k).map(([key,n])=>term(skills[key])+' '+n).join(' · ')+(D.stageFor(id,k)?' · '+term(stages[D.stageFor(id,k)]):''),k<lv(g,id)?'green':''))+
 (k===D.limit(id)-1&&(devMode||lv(g,id)===D.limit(id))?futureCanvas(id):'')+noteLine(stageCopy(id,k)[1])+projectLinks(id,k)+effects(unlockStats(id,k,true))+'</div></section>').join('')+'</div>'+(!known?B('destination '+id,'发现条件 ›','primary wide'):lv(g,id)<D.limit(id)?B('project '+(D.productJob(id)),'配置项目','primary wide'):pilotLink(id,'primary wide')+manualButton(D.productJob(id))))
 const selected=dialog.querySelector('.focus')
 if(selected&&selected.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom)dialog.scrollTop=selected.offsetTop-80
}
function renewalPreview(i){
 const t=project(g,i)
 if(i<D.labCount||t.stop||t.lv>=D.limit(D.productId(i))-1)return ''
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
 return l.field?row(term('现场周期','含'+(['部署测试','系统部署','教学试点','临床验证','工程验证','地区试点','用户试用','生产部署'][D.productId(i)]||'现场验证')),l.field+' 周'):''
}
let draft
function projectForm(i,previous){
 const t=project(g,i),id=D.productId(i),lab=i<D.labCount
 if(!lab&&t.lv===D.limit(id))return route(id)
 const [name,story]=lab?[]:stageCopy(id,t.lv)
 const a=allocation(g),locked=t.run||t.wait,paused=t.run&&researchPaused(g)
 const limit=D.requirements(g,i),check=t.wait?launchCheck(g,i):null
 const restart=check&&restartLoad(i,check)
 draft={i,h:cap(previous?.h??t.h,limit.h,limit.maxH),c:cap(previous?.c??t.c,limit.c,limit.maxC)}
 popup(title(i),(locked?'':'<div class="workPlan"><div>')+pair(headBtn(i),chip(locked?t.run||t.interrupted?(t.run&&!paused?'研发中':'暂停')+' · '+Math.floor(t.p*100)+'%':'等待续研':lab?'研究院':'第 '+(t.lv+1)+' 阶段',locked?'gold':''))+
 leadWish(i)+(locked?roomView(i,true):'')+
 '<div class="gap">'+(lab?noteLine(D.research[i][1])+effects(researchEffects(i))+researchLead(i):nodes(id)+productOrigin(id)+'<h3 class="gap">'+name+'</h3>'+noteLine(story)+projectLinks(id,t.lv)+(visibleStep(id,t.lv)?effects(unlockStats(id,t.lv)):''))+'</div>'+
 (locked?
 (t.run||t.interrupted?'<div class="gap">'+bar(t.p*100,t.wait||paused?'gold':'green')+'</div>':'')+
 (t.wait?hint(stateText(i)+' · 资源已归还')+
  row(t.interrupted?'复工需要':'续研需要',restart.team+' · '+restart.cards+' 卡')+
  (check.runway?row('开工费 + 4 周备用金',money(D.cost(g,i))+' + '+money(check.runway)):'')+
  (D.leadCards(t,i)?row('AI 负责人 · 运营中','2 卡'):'')+
  noteLine(t.interrupted?'进度已保留，复工不再收费。':'条件满足后自动续研。')+resourceFix(i,check):
  row(term('研发占用'),crewCount(a.used[i])+' · '+a.used[i].cards+' 卡')+
  (D.leadCards(t,i)?row('AI 负责人','另占 2 卡'):'')+workClock(g,i))+
 (lab?row(term('成功率'),D.odds(g,i)+'%'):(t.run?row('本周研发费',money(-D.operations(g).lines[i].dev))+renewalPreview(i):'')+renewalButton(i,'wide gap')):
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
 const a=allocation(copy,i),used=a.used[i],check=launchCheck(copy,i,a),why=check.reason
 $('unitRack').innerHTML='<div class="presets"><small>快速分配</small>'+['最低','均衡','最大'].map((v,j)=>B('preset '+j,v,'btn compact')).join('')+'</div>'+unitRow(0)+unitRow(1)
 draw($('unitRack'));readOnly($('unitRack'))
 const rent=check.cards&&!check.people&&!check.cash&&!check.rule&&!check.minimum&&!check.reserve?check.cards:0
 const net=(!why||rent&&D.capacity.lease(copy,rent))&&D.start(copy,i,h,c)?D.economic(copy).net:null
 const human=check.extra?crewCount(used):(used.human+check.people)+' 人'
 const weeks=D.workWeeks(copy,i)
 const load=D.capacity.snapshot(copy),before=D.capacity.snapshot(g)
 const extraLead=t.lead===-2&&!D.leadActive(project(g,i),i)?2:0
 $('estimate').innerHTML=workClock(copy,i,draft.weeks)+(lab?'':productMinimum(i))+
 effects([info('开工需调入',human+' · '+(check.required+extraLead)+' 卡'),net!=null&&load.service<before.service&&bad('服务率',utilization(before.service)+' → '+utilization(load.service)),
  check.extra&&info(robots(g)?'其中 AI 员工':'其中 AI 补位',used.bots+' 名 · '+check.extra+' 卡'),extraLead>0&&info('含 AI 负责人','2 卡'),
  lab&&info('成功率',D.odds(copy,i)+'%'),bad('开工费',money(-D.cost(g,i))),bad('满速研发费',money(-D.weekly(g,i))+' / 周'),Number.isFinite(weeks)&&bad('预计总投入',money(-D.cost(g,i)-D.weekly(g,i)*D.workWeeks(copy,i,1))),
  rent&&bad('云算力 · 持续至退租',money(-rent*D.hearing.rent(g),true)+' / 周'),
  net!==null&&(net<0?bad:good)('开工后公司周净利',money(net,true))])+
 (lab?'':noteLine(t.lv<D.limit(D.productId(i))-1?term('自动续研')+' · 开启':'最后一阶段'))
 draft.weeks=weeks
 const btn=dialog.querySelector('[data-do=start]'),gap=shortfall(check)
 setDisabled(btn,inspectReason()||gap)
 btn.textContent=gap||'开始研发'
 btn.hidden=!!rent&&net!==null
 $('fix').innerHTML=(btn.hidden?B('rentStart '+rent,'租 '+rent+' 卡并开工　'+money(-rent*D.hearing.rent(g),true)+' / 周','primary wide',inspectReason()):'')+resourceFix(i,check)
 readOnly($('fix'))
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
  (check.cards?B('shop 2','算力中心 ›','link'):'')+(check.cash?B('shop 0','融资 ›','link'):'')+'</div>'
}
function pilotLink(id,style='btn compact'){
 const t=g.lines[id]
 if(!t.pilot&&!D.world.canPilot(g,id))return ''
 return B('pilot '+id,t.pilotLeft?'试点余 '+t.pilotLeft+' 周':t.pilot?'政府合同':'一美元试点',style)
}
function pilotPanel(id){
 const t=g.lines[id]
 const results=[good('企业智能体获客','×4'),bad('企业智能体收入','−100%')]
 const contract=t.pilot==='civil'?'民用合同 · 获客 ×1.5':t.pilot==='full'?'扩大采购 · 收入 +25%':'试点结束，已恢复收费。'
 popup('企业智能体 · 政府合同',t.pilotLeft?wallet('一美元试点 · 余 '+t.pilotLeft+' 周')+effects(results):
  t.pilot?hint(contract):order('startPilot '+id,'一美元试点 · 13 周','tower','向政府部门开放一季度。续约时，采购方可能提出新条件。',results))
}
