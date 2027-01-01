// Company overview. The same commands and project forms are used on department pages.
const profitTone=n=>n>0?'green':n<0?'red':'muted'
const profit=n=>label(money(n,true),profitTone(n))
const shortProfit=n=>label(dollars(n,true),profitTone(n))
const totalOf=(lines,k)=>Math.round(D.sum(lines.map(l=>l[k]))*100)/100
// The book ends with the last settled week. This week's estimate is separate from the chart.
function profitGraph(data){
 const n=data.length,first=g.week-n
 if(!n)return '<div class="profitEmpty">周净利走势 · 结算第一周后开始记录</div>'
 const header='<div class="profitReadout"><div id="weekProfit"></div>'+
  (n>1?'<span>近 '+n+' 周平均 '+profit(D.sum(data)/n)+'</span>':'')+'</div>'
 if(n===1)return header
 const min=Math.min(...data),max=Math.max(...data)
 // Zoom in on small changes, keeping zero in the plot whenever profits cross it.
 const pad=(max-min)*.12||Math.max(1,Math.abs(max)*.2)
 const low=min-pad,high=max+pad
 const x=i=>72+390*i/(n-1),y=v=>10+116*(high-v)/(high-low)
 const base=y(cap(0,low,high))
 const points=data.map((v,i)=>x(i)+','+y(v)).join(' ')
 const levels=min===max?[min]:[max,min]
 if(min<0&&max>0)levels.push(0)
 const grid=levels.map(v=>{
  const zero=v===0
  const show=zero||!levels.includes(0)||Math.abs(y(v)-base)>16
  return '<g transform="translate(0 '+y(v)+')"><line x1="72" x2="462" stroke="'+(zero?'#9099b8':'#353c5b')+'" stroke-dasharray="'+(zero?'4 4':'2 4')+'"/>'+
   (show?'<text x="62" y="4" text-anchor="end">'+dollars(v)+'</text>':'')+'</g>'
 }).join('')
 const intervals=Math.min(4,n-1)
 const ticks=Array.from({length:intervals+1},(_,k)=>{
  const i=Math.round(k*(n-1)/intervals)
  return '<text x="'+x(i)+'" y="149" text-anchor="middle">'+(first+i)+'周</text>'
 }).join('')
 const offset=(base-10)/116
 const tint=max<=0?(min<0?'var(--red)':'var(--pale)'):min>=0?'var(--mint)':'url(#profitSign)'
 return header+'<svg class="profitPlot" viewBox="0 0 490 156" tabindex="0" role="slider" aria-label="每周经营净利" aria-valuemin="'+first+'" aria-valuemax="'+(g.week-1)+'">'+
  '<defs><linearGradient id="profitSign" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="126">'+
  '<stop offset="'+offset+'" stop-color="var(--mint)"/><stop offset="'+offset+'" stop-color="var(--red)"/></linearGradient></defs>'+
  grid+ticks+'<polygon points="72,'+base+' '+points+' 462,'+base+'" fill="'+tint+'" opacity=".12"/>'+
  '<polyline points="'+points+'" stroke="'+tint+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'+
  data.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="'+tint+'" stroke="#161a30"/>').join('')+
  '<g class="profitCursor"><line y1="6" y2="130" stroke="#bfc6dd" stroke-dasharray="2 3"/><circle r="5" stroke="#fff" stroke-width="2"/></g></svg>'
}
function browseProfit(data){
 if(!data.length)return
 const plot=dialog.querySelector('.profitPlot'),first=g.week-data.length,last=data.length-1
 const points=plot?.querySelectorAll(':scope > circle')
 let index
 function select(i){
  i=cap(i,0,last)
  if(index===i)return
  index=i
  const week='第 '+(first+i)+' 周'
  $('weekProfit').innerHTML=week+' 净利 <b>'+profit(data[i])+'</b>'
  if(!plot)return
  const point=points[i],cursor=plot.querySelector('.profitCursor')
  cursor.setAttribute('transform','translate('+point.getAttribute('cx')+' 0)')
  cursor.querySelector('circle').setAttribute('cy',point.getAttribute('cy'))
  cursor.setAttribute('fill',point.getAttribute('fill'))
  plot.setAttribute('aria-valuenow',first+i)
  plot.setAttribute('aria-valuetext',week+' 净利 '+dollars(data[i],true,exactUSD))
 }
 select(last)
 if(!plot)return
 plot.onpointermove=e=>{
  const {x}=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
  const left=points[0].cx.baseVal.value,right=points[last].cx.baseVal.value
  select(Math.round((x-left)/(right-left)*last))
 }
 plot.onpointerleave=()=>select(last)
 plot.onkeydown=e=>{
  const move={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}
  if(!Object.hasOwn(move,e.key))return
  e.preventDefault()
  select(move[e.key])
 }
}
// Disclosure state belongs to this browser tab, never to the simulation.
const folds=new Map()
function fold(key,heading,body,open=false,style=''){
 return '<details class="fold '+style+'" data-fold="'+key+'"'+((folds.get(key)??open)?' open':'')+'><summary>'+heading+'</summary>'+body+'</details>'
}
function rememberFolds(){
 for(const group of $('view').querySelectorAll('[data-fold]'))folds.set(group.dataset.fold,group.open)
}
function teamRow(l,paused){
 const {i,human,bots,cards,cost,net}=l,t=project(g,i),lab=i<D.labCount,id=D.productId(i)
 const icon=projectIcon(i,26)
 const level=lab?g.skills[i]+(i===4?'%':''):t.lv?t.lv+'/'+D.limit(id):''
 const name=B(lab?'project '+i:'route '+id,icon+'<b>'+title(i)+'</b><small>'+level+'</small>','lineName')
 const owner=D.isChip(id)&&t.lv?B('shop 2','算力中心 ›','link'):B('lead '+i,avatar(t,21)+'<span>'+lead(t)+'</span>','owner'+(t.lead===-1?' vacant':''),false,title(i)+' · '+lead(t)+'，调整负责人')
 const effort=[human&&human+' 人',bots&&bots+' AI',cards&&cards+' 卡'].filter(Boolean).join(' · ')
 const current=!!(t.run||t.wait||!lab&&t.lv||cost||g.books?.lines[i].opening)
 const status=t.paused?label('已暂停','muted'):i===4&&!t.wait?label(t.run?'维护中':'未投入','muted'):t.wait?label(stateText(i),'gold'):t.run?
  label(paused?'暂停 · 缺算力':(t.stop?'结束后停 · ':'')+remaining(i, '余 '),paused||t.stop?'gold':'muted'):
  t.lead!==-1?projectActivity(g,i,paused).text:!lab&&t.lv===D.limit(id)?'已完成':gate(g,i)||(!lab&&t.lv?'待续研':lab?'成功率 '+D.odds(g,i)+'%':D.recentProduct(g,id)?'新产品':'待开发')
 const metric=lab||D.isChip(id)?cost?dollars(cost):'账单':shortProfit(net)
 const amount=current?B('ledger '+i,metric+' ›','lineCash',false,title(i)+' · 查看项目账单'):
  '<small class="openingCost">开工费 '+money(D.cost(g,i))+'</small>'
 const setup=i===4?'调整':t.paused?'继续':t.wait?'查看':reserved(t)?'调度':gate(g,i)?'条件':lab?'立项':t.lv?'续研':'开发'
 const action=!lab&&t.lv===D.limit(id)?'':B('project '+i,setup+' ›','opAction')
 const pilot=lab?'':pilotLink(id,'pilotAction')
 return '<div class="opRow" data-project="'+i+'">'+pair(name,amount)+
  '<div class="opMeta">'+owner+label(status,'workState')+(effort?label(effort,'effort'):'')+
  (t.manual?'<small>手动</small>':'')+pilot+action+'</div>'+
  (i!==4&&(t.run||t.interrupted)?bar(t.p*100,t.wait||t.stop?'gold':'green'):'')+'</div>'
}
function department(report,lab){
 const lines=lab?report.lines.slice(0,D.labCount).filter(l=>l.i!==4||D.tree.progress(g).alignment):D.catalog(g).map(id=>report.lines[D.productJob(id)])
 const active=[],idle=[]
 for(const l of lines){
  const t=project(g,l.i)
  const relevant=t.run||t.wait||t.lead!==-1||!lab&&(t.lv>0||D.recentProduct(g,D.productId(l.i)))
  if(relevant)active.push(l)
  else idle.push(l)
 }
 const paused=researchPaused(g,report.f.load)
 const running=lines.filter(l=>project(g,l.i).run).length
 const waiting=lines.filter(l=>project(g,l.i).wait).length
 const summary=[running&&running+(paused?' 项暂停':' 项在研'),waiting&&label(waiting+' 项受阻','gold')].filter(Boolean).join(' · ')
 const total=lab?'周投入 <b>'+dollars(totalOf(lines,'cost'))+'</b>':'周净利 <b>'+shortProfit(totalOf(lines,'net'))+'</b>'
 const head='<h2>'+I(lab?'lab':'box')+(lab?'研究院':'产品工坊')+'</h2><small>'+summary+'</small><span class="deptTotal">'+total+'</span>'
 const rows=items=>items.map(l=>teamRow(l,paused)).join('')
 const rest=idle.length&&active.length?fold(lab?'idleLabs':'idleProducts',(lab?'待立项':'待开发')+' · '+idle.length,rows(idle),false,'idle'):rows(idle)
 const first=!lab&&lines.length===1&&!active.length?'<div class="firstOffice">'+roomView(5)+'<div><b>'+products[0][5][0][0]+'</b>'+noteLine('按订阅收费。')+'</div></div>':''
 return fold(lab?'labs':'products',head,first+rows(active)+rest,true,'department '+(lab?'research':'products'))
}
function splitNote(){
 return noteLine(term('分摊规则'))
}
// Rank independent sources on each side of the weekly settlement. Department
// totals already include wages, compute and licenses, so keep them separate.
function weeklyBreakdown({f,lines}){
 const rank=items=>items.filter(x=>x.amount>0).sort((a,b)=>b.amount-a.amount)
 const income=rank([
  {name:D.factions.contractTitle(D.factions.contract(g)),icon:'hall',amount:f.contractPay,act:'page 6 1'},
  ...lines.slice(D.labCount).map(l=>({name:title(l.i),icon:'project'+l.i,amount:l.income,act:'ledger '+l.i})),
  ...f.flows.filter(x=>x.kind==='sell').map(x=>({name:g.foes[x.i].profile.brand[0]+'授权费',icon:'r'+(x.i+1),amount:x.amount,act:'deals '+x.i}))
 ])
 const purchase=f.flows.find(x=>x.kind==='buy')
 const expense=rank([
  {name:'人员薪酬',icon:'people',amount:f.wage},
  {name:'算力与推理',icon:'chip',amount:f.power},
  {name:'晶圆厂生产',icon:'chip',amount:f.fab.fee},
  {name:'研发费',icon:'flask',amount:f.dev},
  {name:'模型授权费',icon:'cash',amount:f.licenses,act:purchase&&'deals '+purchase.i},
  {name:'派系资助',icon:'hall',amount:f.funding},
  {name:'运营与合规',icon:'office',amount:f.other}
 ])
 return [{side:'收入',sign:1,total:f.income,items:income},{side:'支出',sign:-1,total:f.expense,items:expense}]
}
// The HUD preview and both finance panels use the same sorted weekly ledger.
function weeklyRanking(groups,interactive=false){
 const singleSide=groups.some(group=>!group.items.length)
 return '<div class="cashRanks'+(singleSide?' singleSide':'')+'">'+groups.map(({side,sign,total,items})=>{
  function entry({name,icon,act,amount}){
   const link=interactive&&act&&(!g.end||act.startsWith('ledger '))
   const bar=singleSide?'<span class="costTrack"><i style="width:'+100*amount/total+'%"></i></span>':''
   const text=art(icon,21)+'<span class="cashName">'+name+(link?' ›':'')+'</span>'+bar+
    '<b>'+(interactive?money(sign*amount,true):dollars(sign*amount,true))+'</b>'
   return '<li>'+(link?B(act,text,'cashItem'):'<div class="cashItem">'+text+'</div>')+'</li>'
  }
  const more=items.length-5
  const rest=more<=0?'':!interactive?'<small>另有 '+more+' 项</small>':
   '<details><summary>其余 '+more+' 项</summary><ol start="6">'+
   items.slice(5).map(entry).join('')+'</ol></details>'
  return '<section class="cashList '+(sign>0?'inflow':'outflow')+'">'+
   '<div class="cashTotal">周'+side+'<b>'+dollars(sign*total,true)+'</b></div>'+
   (items.length?'<ol>'+items.slice(0,5).map(entry).join('')+'</ol>':'')+rest+'</section>'
 }).join('')+'</div>'
}
function accounts(){
 const report=D.operations(g),{f,lines,overhead,idleWage,sharedPower}=report
 const labs=lines.slice(0,D.labCount),apps=lines.slice(D.labCount)
 const history=g.books?.trend||[],groups=weeklyBreakdown(report)
 popup('公司收支',weeklyRanking(groups,true)+
  '<details><summary>按部门看支出</summary>'+
  row('产品线成本',money(totalOf(apps,'cost')))+row('研究院投入',money(totalOf(labs,'cost')))+
  row(term('公共开支'),money(overhead))+
  '<details><summary>公共开支明细</summary>'+row('待命员工和董事薪酬',money(idleWage))+
  (f.fab.fee?row('晶圆厂生产',money(f.fab.fee)):'')+row('未分配算力和自我改进',money(sharedPower))+row('日常运营',money(round(f.other-f.compliance-f.lobby)))+
  (f.compliance?row('法定缴费',money(f.compliance)):'')+(f.lobby?row('游说经费',money(f.lobby)):'')+(f.funding?row('派系资助',money(f.funding)):'')+'</details></details>'+
  (g.powerDeal?.through>=g.week?row('机房折扣 · 余 '+(g.powerDeal.through-g.week+1)+' 周',label('算力费 −'+g.powerDeal.discount+'%','green')):'')+
  '<div class="cashHistory">'+profitGraph(history)+'</div>'+noteLine('不含一次性支出。'))
 browseProfit(history)
}
function ledger(i){
 const t=project(g,i),l=D.operations(g).lines[i],lab=i<D.labCount||D.isChip(D.productId(i))
 const past=g.books?.lines[i],history=past||{income:0,cost:0,opening:0,releaseFees:0}
 const invested=history.cost+history.opening+history.releaseFees
 const charge=(label,n)=>n?row(label,money(n)):''
 const sharing=!lab&&t.lv&&g.lines.some((other,id)=>other!==t&&!D.nonCommercial(id)&&other.lv&&products[id][1]===products[D.productId(i)][1])
 const margin=l.income?' · 利润率 '+String(round(l.net/l.income*100)).replace('-','−')+'%':''
 popup(title(i)+' · 项目账单',
  '<h3>本周预计</h3>'+
  (lab?'':row(term('周收入'),money(l.income))+
   (t.lv?row(sharing?'分摊用户':'当前用户',userCount(Math.round(D.audience.count(g.markets[products[D.productId(i)][1]],products[D.productId(i)][1])*l.fraction))):'')+
   (sharing?noteLine('占'+markets[products[D.productId(i)][1]][0]+'市场公司客户的 '+round(l.fraction*100)+'%。')+splitNote():''))+
  charge('员工和负责人薪酬',l.wage)+charge(lab?'算力费':'算力和推理费',l.power)+charge('研发费',l.dev)+charge('模型授权费',l.license)+
  row(term(lab?'周投入':'周成本'),money(l.cost))+(lab?'':row(term('周净利'),profit(l.net)+margin))+
  (invested||history.income?'<h3 class="gap">累计收支 <small>从第 '+(g.books?.since??g.week)+' 周起</small></h3>'+
  charge('已结算周成本',history.cost)+charge('开工费',history.opening)+
  (lab?'':charge('发布费',history.releaseFees)+row('累计收入',money(history.income)))+
  row('累计投入',money(invested))+(lab?'':row('累计盈亏',profit(history.income-invested))):'')+
  pair(B('project '+i,lab?'研究项目 ›':'产品项目 ›','btn grow'),B('lead '+i,'安排负责人','btn grow'),'gap'))
}

// Delegation preview uses the weekly scheduler on a copy, without advancing the clock.
function commandBar(){
 if(!g.stage)return ''
 const active=D.autonomous(g)
 const status=active?g.plan.status||'下周开始调度':''
 return B('plan',I('mind')+'<b>自主经营</b><span>'+moneyInText(status)+'</span><strong>'+(active?D.priorities[g.plan.focus]:'设置授权')+' ›</strong>','commandBar'+(active?' enabled':''))
}
function boardPowers(){
 return [D.POWER.STAFF,D.POWER.SELF].filter(i=>D.authority(g,i)).map(i=>B('right '+i,emblem(rights[i].icon)+
  '<span><b>'+rights[i].name+'</b><small>'+rights[i].detail+'</small></span>'+
  (g.rights[i]?'<strong class="green">已授权 ›</strong>':'<strong class="gold">提请表决 ›</strong>'),'mandate boardPower')).join('')
}
function planPanel(){
 const {cash,reserve,focus,history}=g.plan
 const options=D.tasks.filter(i=>devMode||D.authority(g,i)).map(i=>{
  const {name:n,detail,icon}=rights[i]
  const available=D.authority(g,i)
  return '<label class="mandate">'+(icon==='cash'?art(icon,23):I(icon))+
   '<span><b>'+n+'</b><small>'+moneyInText(detail)+'</small></span>'+
   (available?'<input type="checkbox" name="task" aria-label="'+n+'" value="'+i+'" '+(g.rights[i]?'checked':'')+'>':'<small class="gold">ASI</small>')+'</label>'
 }).join('')
 const slider=(id,name,value,max,step)=>'<label class="planSlider"><span>'+name+'</span><input type="range" aria-label="'+name+'" id="'+id+'" min="0" max="'+max+'" step="'+step+'" value="'+value+'"><b id="'+id+'Value"></b></label>'
 const goals=D.priorities.map((s,i)=>i===3&&!D.canDelegate(g)?'':'<label><input type="radio" name="priority" value="'+i+'" '+(focus===i?'checked':'')+'>'+s+'</label>').join('')
 popup(g.name+' · 自主经营','<div id="delegation"><div><div class="between"><h3>日常经营</h3>'+B('clearPlan','全部关闭','link')+'</div>'+options+'<h3 class="gap">董事会表决</h3><div id="boardPowers">'+boardPowers()+'</div></div>'+
 '<div class="strategy"><h3>经营目标</h3><div class="objectives">'+goals+'</div><small id="aimNote"></small>'+
 slider('savings','保留现金',cash,1000,10)+slider('capacity','预留算力',reserve,80,5)+
 '<small>'+term('预留资源','预留规则')+'</small>'+
 '<div class="simulation"><b>下周安排</b><div id="trialPlan"></div></div></div></div>'+
 (history.length?'<details class="recent"><summary>最近调度记录</summary>'+history.map(([w,s])=>'<div><small>第 '+w+' 周</small> '+moneyInText(s)+'</div>').join('')+'</details>':'')+
 '<div class="planFooter"><small id="planRisk"></small>'+B('savePlan','保存经营计划','primary')+'</div>')
 showPlan()
}
function planValues(){
 return [Array.from(dialog.querySelectorAll('[name=task]:checked'),el=>+el.value),+$('savings').value,+$('capacity').value,+dialog.querySelector('[name=priority]:checked').value]
}
function routePreview(preview){
 const known=p=>visibleStep(p.id,p.k)
 const pin=preview.plan.priority
 if(pin&&!known(D.owner[pin]))return noteLine('已指定优先路线。'+B('clearPriority','取消优先','link'))
 if(pin&&D.priorityBlock(preview,pin))return noteLine('★ '+D.owner[pin].name+' · '+D.priorityBlock(preview,pin))
 const next=preview.previewStep
 if(!next)return ''
 const {node,gaps}=next,goal=D.owner[next.goal]
 const aim=pin===next.goal||known(goal)?goal.name:known(node)?D.products[node.id][0]:''
 if(!aim)return ''
 const via=gaps.length?'需要提升'+gaps.map(i=>D.skills[i]).join('、'):
  known(node)&&node.name!==aim?'先研发'+node.name:''
 return noteLine((pin===next.goal?'★ 优先研发 · ':'研发目标 · ')+aim+(via?'　'+via:''))
}
function showPlan(){
 const [tasks,cash,reserve,focus]=planValues()
 $('savingsValue').innerHTML=money(cash)
 $('savings').setAttribute('aria-valuetext',dollars(cash,false,exactUSD))
 $('capacityValue').textContent=reserve+'%'
 $('aimNote').textContent=['先提升最弱的能力。','优先高收入市场和盈利产品。','优先进入新行业，目标份额 >50%。','星核按自己的偏好选方向。当前偏好为'+motives[D.intent(g)]+'。'][focus]
 const preview=D.forecast(g,tasks,cash,reserve,focus)
 const warning=g.skills[4]<60&&g.stage>=2
 $('planRisk').innerHTML=!preview?label('星核将拒绝交权，控制权 −5。','red'):
  warning?label('对齐度 <60%，星核可能拒绝交权。','gold'):
  g.rights[D.POWER.PRODUCT]&&!tasks.includes(D.POWER.PRODUCT)?'AI 启动的产品将于本阶段结束后停研。':'日常经营从下周开始执行。'
 const btn=dialog.querySelector('[data-do=savePlan]')
 btn.textContent=preview?'保存经营计划':'尝试收回'
 if(!preview){$('trialPlan').innerHTML=noteLine('先增加安全投入，把对齐度提高到 60%。');return}
 const a=allocation(preview)
 const entries=preview.plan.history.filter(([w])=>w===g.week)
 const {net,load}=D.economic(preview)
 const stats=effects([info('剩余现金',money(preview.cash)),(net<0?bad:good)('调度后公司周净利',money(net,true)),info('空闲工程师',a.people+' 人'),load.short?bad('算力缺口',load.short+' 卡'):info('空闲算力',load.free+' 卡'),...moodChanges(preview)])
 $('trialPlan').innerHTML=routePreview(preview)+stats+(entries.length?entries.reverse().map(([,s])=>'<div>'+moneyInText(s)+'</div>').join(''):noteLine(D.autonomous(preview)?preview.plan.status:'经营决策由你负责。'))
 readOnly($('trialPlan'))
}
