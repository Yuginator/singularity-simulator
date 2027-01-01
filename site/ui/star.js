// The star and the victory panel use the same two requirements.
function nextBenchmark(){
 const id=Math.min(g.stage+1,3),[avg,min]=D.model.thresholds[id]
 const list=[['综合智能',D.researchScore(g),avg],['最低单项',D.model.weakest(g.skills),min]]
 return '<div class="benchmarks">'+list.map(([k,n,goal])=>'<div>'+pair('<span>'+k+'</span>','<b>'+n+' / '+goal+'</b>')+
  bar(Math.min(100,100*n/goal),n>=goal?'green':'blue')+'</div>').join('')+'</div>'
}
function starTabs(){
 return '<div class="industryTabs starTabs" role="group" aria-label="模型与研发">'+
  ['模型属性','研究院'].map((name,i)=>'<button data-do="page 1 '+i+'" aria-pressed="'+(researchView===!!i)+'">'+name+
   (i&&g.labs.some(t=>t.wait)?' · 待处理':'')+'</button>').join('')+'</div>'
}
function attributes(){
 const ids=wingProjects(g,true)
 return '<div class="attributes">'+ids.map(i=>{
  const value=g.skills[i],desc=i===4?'安全团队持续投入，维持对齐度':D.research[i][2]
  const effect=i===4?'预计稳定在 '+D.safety(g).stable+'%':abilitySummary(i)+(!g.stage&&(i===1||i===2)?' · AGI 后生效':'')
  return B('selectWork '+i,projectIcon(i,30)+'<span class="attributeMeter">'+
   pair('<b>'+skills[i]+'</b>','<strong>'+value+(i===4?'%':'')+'</strong>')+bar(value,'blue')+'</span>'+
   '<span class="attributeEffect">'+effect+'<small>'+desc+'</small></span><span class="attributeLink">'+(i===4?'安全投入':value>=100?'查看':'研究')+' ›</span>','attribute')
 }).join('')+'</div>'
}
function labs(){
 if(researchView)return workbench(true)
 const p=access()
 const meta=[p.near||p.control?belief(D.intent(g)):'',p.control?term('人类控制权')+' '+g.control+'%':''].filter(Boolean)
 const heading=pair('<b class="gold">'+stages[g.stage]+(g.stage<3?'　→　'+stages[g.stage+1]:'')+'</b>','<span>'+meta.join('　')+'</span>')
 const portrait='<div class="starBanner"><canvas id="sky" aria-label="'+MindArt.label(g)+'"></canvas><div>'+heading+nextBenchmark()+
  '<small>综合智能取推理、感知、执行的平均值。三项都需达到单项门槛。</small></div></div>'
 const mind=meta.length?'<details class="starWill"><summary>'+g.name+'的偏好</summary>'+noteLine(ideals[D.intent(g)][2])+
  motives.map((n,i)=>row(belief(i),g.will[i])+bar(g.will[i]/D.sum(g.will)*100,tones[i])).join('')+'</details>':''
 return portrait+attributes()+commandBar()+mind+(!g.stage||!p.industry?B('page 3 2','全球模型榜 ›','link gap'):'')
}
function abilitySummary(i,state=g){
 const slots=D.model.seats(state.skills)
 return ['其他实验提速 +'+D.model.boost(state.skills)+'%','AI 负责人商业能力 '+D.leadership(state).business,slots?'带队上限 '+(slots===Infinity?'不限':slots+' 组'):'执行 30 可带队',
  '推理算力 −'+Math.round(100*(1-D.capacity.efficiency(state.skills[3])/D.capacity.efficiency(0)))+'%',
  state.labs[4].run?'维护中':'未投入'][i]
}
function safetyEffects(state=g){
 const s=D.safety(state)
 return effects([info('安全需求',Math.ceil(s.need)+' 岗'),info('当前投入',state.labs[4].run?state.labs[4].h+' 岗 · '+state.labs[4].c+' 卡':'未投入'),
  info('稳定对齐度',s.stable+'%'),s.change&&(s.change>0?good:bad)('下周变化',signed(s.change)+'%')])
}
function researchEffects(i,state=g){
 const current=state.skills[i],extra=D.fieldBonus(state,i),rate=D.world.labRate(state,i)
 const bonus=D.bonus(state,'X9','gain')+D.tree.mod(state,'gain')
 const max=Math.min(20+bonus,100-current),min=Math.min(3+bonus,max)
 const benefit=['其他方向实验提速 '+D.model.boost(state.skills)+'% · 本方向减半','AI 负责人商业能力 '+D.leadership(state).business,
  abilitySummary(i,state)+(state.stage?'':' · AGI 后生效'),abilitySummary(i,state)][i]
 return [info(skills[i]+' '+current,benefit),
  max>0&&good('成功后提升','+'+min+(max>min?' 至 +'+max:'')+' 点'),
  extra>0&&good(['个人助理','深空探测器','','火星基地'][i]+' · 研发速度','+'+extra+'%'),
  rate!==1&&(rate>1?good:bad)('安全法 · 研发速度',signed(Math.round((rate-1)*100))+'%'),
  D.unlocked(state,'X9')&&good('火星基地 · '+skills[D.weakestOther(state,i)],'最多 +'+D.bonus(state,'X9','secondary'))]
}
function safetyPanel(){
 draft=null
 const t=g.labs[4],h=t.run||t.wait?t.h:0
 popup('AI 安全团队',pair(headBtn(4),'<b>对齐度 '+g.skills[4]+'%</b>')+
  '<div class="gap">'+bar(g.skills[4])+'</div>'+noteLine('模型越强，维护对齐度所需的团队越大。自我改进运行时需求增加 35%。')+
  '<label class="safetyRange">安全投入 <output id="safetyValue"></output><input type="range" id="safetyBudget" min="0" max="40" value="'+h+'"></label>'+
  '<div id="safetyProjection"></div>'+B('fundSafety','确认投入','primary wide gap'))
 dialog.dataset.project='4'
 $('safetyBudget').oninput=previewSafety
 previewSafety()
}
function previewSafety(){
 const h=+$('safetyBudget').value,copy=structuredClone(g)
 const ok=D.setSafety(copy,h),s=D.safety(copy)
 $('safetyValue').textContent=h?h+' 岗 · '+D.model.safetyCards(h)+' 卡':'停止投入'
 const button=dialog.querySelector('[data-do=fundSafety]')
 const reason=!ok?'可调人手或算力不足':''
 setDisabled(button,inspectReason()||reason)
 button.textContent=reason||(h?'确认投入':'停止投入')
 $('safetyProjection').innerHTML=!ok?noteLine('请调低投入，或先补充资源。')+B('shop 2','算力中心 ›','link'):
  effects([info('安全需求',Math.ceil(s.need)+' 岗'),info('下周对齐度',s.next+'%'),info('长期稳定在',s.stable+'%'),
   info('每周维护费',money(-D.weekly(copy,4)*(h?1:0))),info('公司周净利',money(D.economic(copy).net,true))])+
  noteLine('每累计提升 12 点能力，按期间平均对齐度检查一次。目前异常概率约 '+s.risk+'%，异常仅记入经营记录。')
}
function labTarget(i){
 const min=Math.floor(g.skills[i])+1
 if(min>100)return ''
 return '<label class="labTarget">持续研究至 <input required id="labTarget" type="number" min="'+min+'" max="100" value="'+(draft.target??100)+'"> 点</label>'+
  noteLine('每轮支付开工费，失败后重试。续研前预留本轮研发费，资源不足时等待。')
}
function startDraft(state){
 const {i,h,c}=draft,input=$('labTarget')
 if(input&&(!input.value||!input.reportValidity()))return false
 if(!D.start(state,i,h,c))return false
 if(i<4)state.labs[i].target=input?+input.value:100
 return true
}
