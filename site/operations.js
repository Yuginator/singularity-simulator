// Company overview. The same commands and project forms are used on department pages.
const profitTone=n=>n>0?'green':n<0?'red':'muted'
const profit=n=>label(money(n,true),profitTone(n))
const shortProfit=n=>label(dollars(n,true),profitTone(n))
const totalOf=(lines,k)=>Math.round(D.sum(lines.map(l=>l[k]))*100)/100
function profitGraph(){
 const data=g.books?.trend||[]
 if(data.length<2)return ''
 const low=Math.min(0,...data),high=Math.max(0,...data)
 const y=v=>35-31*(v-low)/(high-low||1)
 const points=data.map((v,i)=>[3+124*i/(data.length-1),y(v)])
 const [x,last]=points.at(-1)
 const color=data.at(-1)>=0?'green':'red'
 return '<svg class="trend '+color+'" viewBox="0 0 130 40" aria-label="近 '+data.length+' 周经营净利走势">'+
  '<path d="M0 '+y(0)+'H130" stroke="#8295b3" stroke-dasharray="3 4"/>'+
  '<polygon points="3,38 '+points.join(' ')+' 127,38" fill="currentColor" opacity=".10"/>'+
  '<polyline points="'+points.join(' ')+'" fill="none" stroke="currentColor" stroke-width="2"/>'+
  '<circle cx="'+x+'" cy="'+last+'" r="3" fill="currentColor"/></svg>'
}
function overviewHeader({f}){
 const ai='<div class="hqAI"><div class="scene"><canvas id="sky" aria-label="星核"></canvas><button class="pet" data-do="pet" aria-label="摸摸头"></button></div>'+
  '<div class="mindBrief"><div class="identity"><b>'+g.name+'</b>'+chip(term(stages[g.stage]),'green')+'</div>'+
  '<div class="say">'+g.speech+'</div><small>'+term('对齐度')+' '+g.skills[4]+'%　'+term('人类控制权','控制权')+' '+g.control+'%</small></div></div>'
 const figures=[['周收入',dollars(f.income)],['周支出',dollars(f.expense)],['周净利',shortProfit(f.net)]]
 return '<section class="overviewHead">'+ai+B('accounts',figures.map(([k,v])=>'<span><small>'+k+'</small><b>'+v+'</b></span>').join('')+
  '<span class="trendWrap">'+profitGraph()+'</span><span class="more">›</span>','figures',false,'查看全公司收支明细')+'</section>'
}
// Disclosure state belongs to this browser tab, never to the simulation.
const folds=new Map()
function fold(key,heading,body,open=false,style=''){
 return '<details class="fold '+style+'" data-fold="'+key+'"'+((folds.get(key)??open)?' open':'')+'><summary>'+heading+'</summary>'+body+'</details>'
}
function rememberFolds(){
 for(const group of $('view').querySelectorAll('[data-fold]'))folds.set(group.dataset.fold,group.open)
}
function teamRow(l,a){
 const {i,human,bots,cards,cost,net}=l,t=project(g,i),lab=i<5,id=i-5
 const icon=lab?label(I(skillIcons[i]),'blue'):appArt(id,26)
 const level=lab?g.skills[i]+(i===4?'%':''):t.lv?t.lv+'/5':''
 const name=B(lab?'project '+i:'route '+id,icon+'<b>'+title(i)+'</b><small>'+level+'</small>','lineName')
 const owner=B('lead '+i,avatar(t,21)+'<span>'+lead(t)+'</span>','owner'+(t.lead===-1?' vacant':''),false,title(i)+' · '+lead(t)+'，调整负责人')
 const effort=[human&&human+' 人',bots&&bots+' AI',cards&&cards+' 卡'].filter(Boolean).join(' · ')
 const current=!!(t.run||t.wait||!lab&&t.lv||cost||g.books?.lines[i].opening)
 const status=t.wait?label(stateText(i),'gold'):t.run?
  label(a.cards<0?'缺算力':(t.stop?'结束后停 · ':'')+'余 '+D.eta(g,i)+' 周',a.cards<0||t.stop?'gold':'muted'):
  !lab&&t.lv===5?'已完成':gate(g,i)||(!lab&&t.lv?'待续研':lab?'成功率 '+D.odds(g,i)+'%':D.recentProduct(g,id)?'新产品':'待开发')
 const metric=lab&&!cost?'账单':lab?dollars(cost):shortProfit(net)
 const amount=current?B('ledger '+i,metric+' ›','lineCash',false,title(i)+' · 查看项目账单'):
  '<small class="openingCost">开工费 '+money(D.cost(g,i))+'</small>'
 const setup=t.wait?'查看':reserved(t)?'调度':gate(g,i)?'条件':lab?'立项':t.lv?'续研':'开发'
 const action=!lab&&t.lv===5?'':B('project '+i,setup+' ›','opAction')
 const ad=!lab&&t.lv?B('ad '+id,t.ad?'推广 '+t.ad.left+' 周':'营销','adLink'):''
 return '<div class="opRow" data-project="'+i+'">'+pair(name,amount)+
  '<div class="opMeta">'+owner+label(status,'workState')+(effort?label(effort,'effort'):'')+
  (t.manual?'<small>手动</small>':'')+ad+action+'</div>'+
  (t.run||t.interrupted?bar(t.p*100,t.wait||t.stop?'gold':'green'):'')+'</div>'
}
function department(report,a,lab){
 const lines=lab?report.lines.slice(0,5):D.catalog(g).map(id=>report.lines[id+5])
 const active=[],idle=[]
 for(const l of lines){
  const t=project(g,l.i)
  const relevant=t.run||t.wait||t.lead!==-1||!lab&&(t.lv>0||D.recentProduct(g,l.i-5))
  if(relevant)active.push(l)
  else idle.push(l)
 }
 const running=lines.filter(l=>project(g,l.i).run).length
 const waiting=lines.filter(l=>project(g,l.i).wait).length
 const summary=[running&&running+(a.cards<0?' 项暂停':' 项在研'),waiting&&label(waiting+' 项受阻','gold')].filter(Boolean).join(' · ')
 const total=lab?'周投入 <b>'+dollars(totalOf(lines,'cost'))+'</b>':'周净利 <b>'+shortProfit(totalOf(lines,'net'))+'</b>'
 const head='<h2>'+I(lab?'lab':'box')+(lab?'研究院':'产品工坊')+'</h2><small>'+summary+'</small><span class="deptTotal">'+total+'</span>'
 const rows=items=>items.map(l=>teamRow(l,a)).join('')
 const rest=idle.length&&active.length?fold(lab?'idleLabs':'idleProducts',(lab?'待立项':'待开发')+' · '+idle.length,rows(idle),false,'idle'):rows(idle)
 const first=!lab&&lines.length===1&&!active.length?'<div class="firstOffice">'+roomView(5)+'<div><b>'+products[0][5][0][0]+'</b>'+noteLine('进入信息市场，收取订阅费。')+'</div></div>':''
 return fold(lab?'labs':'products',head,first+rows(active)+rest,true,'department '+(lab?'research':'products'))
}
function home(){
 const report=D.operations(g),a=allocation(g)
 const offices=g.team.length||all(g).some(t=>t.run||t.lv||t.wait||t.lead!==-1)
 return overviewHeader(report)+commandBar()+'<div class="departments">'+department(report,a,false)+department(report,a,true)+'</div>'+
  (offices?officePanel():'')+fold('news',I('globe')+'世界动态',feed(4)+B('page 7','全部记录 ›','link'))
}
function splitNote(){
 return noteLine('同一市场的产品按当周争取新客户的能力分摊收入和推理费。分摊结果只用于看账。')
}
function accounts(){
 const {f,lines,overhead,idleWage,sharedPower}=D.operations(g)
 const labs=lines.slice(0,5),apps=lines.slice(5)
 popup('公司收支 · 本周预计',wallet('经营净利 '+profit(f.net))+
  row('产品收入 · 已扣分成',money(f.income))+row('产品线成本',money(totalOf(apps,'cost')))+
  row('研究院投入',money(totalOf(labs,'cost')))+
  row(term('公共开支'),money(overhead))+
  '<details><summary>公共开支明细</summary>'+row('待命员工和董事薪酬',money(idleWage))+
  row('未分配算力和自我改进',money(sharedPower))+row('运营、法案和游说',money(f.other))+'</details>'+
  noteLine('每周收支不含开工、营销、签约等一次性费用。各项目累计账单另列开工费和营销费。')+
  (g.books?.trend.length?'<div class="historyPlot">近 '+g.books.trend.length+' 周经营净利'+profitGraph()+'</div>':'')+
  splitNote())
}
function ledger(i){
 const t=project(g,i),l=D.operations(g).lines[i],lab=i<5
 const past=g.books?.lines[i],history=past||{income:0,cost:0,opening:0,marketing:0}
 const invested=history.cost+history.opening+history.marketing
 const sharing=!lab&&t.lv&&g.lines.some((other,id)=>other!==t&&other.lv&&products[id][1]===products[i-5][1])
 const margin=l.income?' · 利润率 '+String(round(l.net/l.income*100)).replace('-','−')+'%':''
 popup(title(i)+' · 项目账单',
  '<h3>本周预计</h3>'+
  (lab?'':row(term('周收入'),money(l.income))+
   (sharing?noteLine('分得'+markets[products[i-5][1]][0]+'市场收入的 '+round(l.fraction*100)+'%。')+splitNote():''))+
  row('员工和负责人薪酬',money(l.wage))+row(lab?'算力费':'算力和推理费',money(l.power))+row('研发费',money(l.dev))+
  row(term(lab?'周投入':'周成本'),money(l.cost))+(lab?'':row(term('周净利'),profit(l.net)+margin))+
  '<h3 class="gap">累计收支 <small>从第 '+(g.books?.since??g.week)+' 周起</small></h3>'+
  row('已结算周成本',money(history.cost))+row('开工费',money(history.opening))+
  (lab?'':row('营销费',money(history.marketing))+row('累计收入',money(history.income)))+
  row('累计投入',money(invested))+(lab?'':row('累计盈亏',profit(history.income-invested)))+
  (g.books?.since>1||!g.books&&g.week>1?noteLine('仅统计开始记账后的投入和收入。'):'')+
  pair(B('project '+i,lab?'查看研究':'查看产品','btn grow'),B('lead '+i,'安排负责人','btn grow'),'gap'))
}

// Delegation preview uses the weekly scheduler on a copy, without advancing the clock.
function commandBar(){
 if(!g.stage)return ''
 const active=D.autonomous(g)
 const status=active?g.plan.status||'下周开始调度':''
 return B('plan',I('mind')+'<b>自主经营</b><span>'+moneyInText(status)+'</span><strong>'+(active?D.priorities[g.plan.focus]:'设置授权')+' ›</strong>','commandBar'+(active?' enabled':''))
}
function planPanel(){
 const {cash,reserve,focus,history}=g.plan
 const options=D.tasks.map(([i,n,detail,icon])=>{
  const available=D.authority(g,i)
  return '<label class="mandate">'+(icon==='cash'||icon==='chip'?art(icon,23):icon==='launch'?emblem(icon):I(icon))+
   '<span><b>'+n+'</b><small>'+moneyInText(detail)+'</small></span>'+
   (available?'<input type="checkbox" name="task" aria-label="'+n+'" value="'+i+'" '+(g.rights[i]?'checked':'')+'>':'<small class="gold">ASI</small>')+'</label>'
 }).join('')
 const slider=(id,name,value,max,step)=>'<label class="planSlider"><span>'+name+'</span><input type="range" aria-label="'+name+'" id="'+id+'" min="0" max="'+max+'" step="'+step+'" value="'+value+'"><b id="'+id+'Value"></b></label>'
 const goals=D.priorities.map((s,i)=>i===3&&g.stage<3?'':'<label><input type="radio" name="priority" value="'+i+'" '+(focus===i?'checked':'')+'>'+s+'</label>').join('')
 popup(g.name+' · 自主经营','<div id="delegation"><div><div class="between"><h3>每周授权</h3>'+B('clearPlan','全部关闭','link')+'</div>'+options+'</div>'+
 '<div class="strategy"><h3>经营目标</h3><div class="objectives">'+goals+'</div><small id="aimNote"></small>'+
 slider('savings','保留现金',cash,1000,10)+slider('capacity','预留算力',reserve,80,5)+
 '<small>只限制 AI 新增投入。工资、维护费和手动项目照常结算。</small>'+
 '<div class="simulation"><b>按当前资源试排</b><div id="trialPlan"></div></div></div></div>'+
 (history.length?'<details class="recent"><summary>最近调度记录</summary>'+history.map(([w,s])=>'<div><small>第 '+w+' 周</small> '+moneyInText(s)+'</div>').join('')+'</details>':'')+
 '<div class="planFooter"><small id="planRisk"></small>'+B('savePlan','保存授权','primary')+'</div>')
 showPlan()
}
function planValues(){
 return [Array.from(dialog.querySelectorAll('[name=task]:checked'),el=>+el.value),+$('savings').value,+$('capacity').value,+dialog.querySelector('[name=priority]:checked').value]
}
function showPlan(){
 const [tasks,cash,reserve,focus]=planValues()
 $('savingsValue').innerHTML=money(cash)
 $('savings').setAttribute('aria-valuetext',dollars(cash,false,exactUSD))
 $('capacityValue').textContent=reserve+'%'
 $('aimNote').textContent=['先研究薄弱能力，解锁更多产品。','优先高收入市场和盈利产品。','优先进入新行业，争取过半份额。','星核按自己的偏好选方向。当前偏好为'+motives[D.intent(g)]+'。'][focus]
 const preview=D.forecast(g,tasks,cash,reserve,focus)
 const warning=g.skills[4]<60&&g.stage>=2
 $('planRisk').innerHTML=!preview?label('星核将拒绝交权，控制权 −5。','red'):
  warning?label('对齐度低于 60%，星核可能拒绝交权。','gold'):
  g.rights[6]&&!tasks.includes(6)?'已开工的产品将在本阶段结束后停止。':'下周生效。AI 亲自接管需在宪章另行授权。'
 const btn=dialog.querySelector('[data-do=savePlan]')
 btn.textContent=preview?'保存授权':'尝试收回'
 if(!preview){$('trialPlan').innerHTML=noteLine('先做对齐研究，或发起独立审计。');return}
 const a=allocation(preview)
 const entries=preview.plan.history.filter(([w])=>w===g.week)
 const net=D.economic(preview).net
 const stats=effects([info('剩余现金',money(preview.cash)),(net<0?bad:good)('调度后公司周净利',money(net,true)),info('空闲人手 / 算力',a.people+' 人 / '+a.cards+' 卡'),...moodChanges(preview)])
 $('trialPlan').innerHTML=stats+(entries.length?entries.reverse().map(([,s])=>'<div>'+moneyInText(s)+'</div>').join(''):noteLine(tasks.length?preview.plan.status:'经营决策由你负责。'))
}
