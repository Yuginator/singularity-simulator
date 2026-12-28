// Company overview. The same commands and project forms are used on department pages.
let showAllProducts=false
const amount=n=>Number(n.toFixed(2)).toString().replace('-','−')
const profit=n=>label((n>0?'+':'')+amount(n),n>0?'green':n<0?'red':'muted')
const totalOf=(lines,k)=>Math.round(D.sum(lines.map(l=>l[k]))*100)/100
function profitGraph(){
 const data=g.books?.trend||[]
 if(data.length<2)return '<small>近 13 周净利<br>暂无走势</small>'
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
function departmentCosts({f,lines,overhead}){
 const groups=[['产品支出',totalOf(lines.slice(5),'cost'),'productsHome'],['研究投入',totalOf(lines.slice(0,5),'cost'),'researchHome'],['公共开支',overhead,'accounts']]
 return '<div class="costMix">'+groups.map(([n,v,action])=>B(action,'<i></i>'+n+' <b>'+amount(v)+'</b> '+(action==='accounts'?'›':'↓'),'jump')).join('')+
  '<div class="mixBar">'+groups.map(([,v])=>'<i style="width:'+v/Math.max(f.expense,.01)*100+'%"></i>').join('')+'</div>'+
  '<small>点金额查看项目账单</small></div>'
}
function overviewHeader({f}){
 const ai='<div class="hqAI"><div class="scene"><canvas id="sky" aria-label="星核"></canvas><button class="pet" data-do="pet" aria-label="摸摸头"></button></div>'+
  '<div class="mindBrief"><div class="identity"><b>'+g.name+'</b>'+chip(term(stages[g.stage]),'green')+'</div>'+
  '<div class="say">'+g.speech+'</div><small>'+term('对齐度')+' '+g.skills[4]+'%　'+term('人类控制权','控制权')+' '+g.control+'%</small></div></div>'
 const figures=[['周收入',amount(f.income)],['周支出',amount(f.expense)],['周净利',profit(f.net)]]
 return '<section class="overviewHead">'+ai+B('accounts',figures.map(([k,v])=>'<span><small>'+k+'</small><b>'+v+'</b></span>').join('')+
  '<span class="trendWrap">'+profitGraph()+'</span><span class="more">›</span>','figures',false,'查看全公司收支明细')+'</section>'
}
function teamState(i,shortage){
 const t=project(g,i),lab=i<5
 if(t.run){
  const weeks=D.eta(g,i)
  const text=shortage?'缺算力 · 暂停':(t.stop?'结束后停':lab?'研究中':'研发中')+' · '+weeks+' 周'
  return label(text,shortage||t.stop?'gold':'green')+bar(t.p*100,shortage?'gold':'green')
 }
 if(t.wait)return label(D.block(g,i)||'下周续研','gold')
 if(!lab&&t.lv===5)return label('运营中 · 已完成','green')
 const lock=gate(g,i)
 return label(lock||(lab?'待立项':t.lv?'已上线 · 待续研':'待开发'),lock?'gold':t.lv&&!lab?'blue':'muted')
}
function teamRow(l,a){
 const {i,human,bots,cards,income,cost,net}=l,t=project(g,i),lab=i<5,id=i-5
 const icon=lab?label(I(skillIcons[i]),tones[i]):appArt(id,30)
 const detail=lab?(i===4?'人类监督':D.research[i][0]):markets[products[id][1]][0]+' · '+t.lv+'/5'
 const leadName=t.lead===-1?'指派':t.lead===-2?'AI · '+g.name:lead(t)
 const persons=(human?human+'人':'')+(bots?(human?' + ':'')+bots+'AI':'')
 const name=B(lab?'project '+i:'route '+id,icon+'<span><b>'+title(i)+'</b><small>'+detail+'</small></span>','lineName')
 const owner=B('lead '+i,avatar(t,24)+'<span>'+leadName+'</span>','owner'+(t.lead===-1?' vacant':''),false,title(i)+' · '+leadName+'，调整负责人')
 const effort='<div class="effort">'+(persons||cards?'<span>'+persons+'</span><span>'+cards+'卡</span>':'—')+'</div>'
 const stat=lab?'<span class="attribute">'+term(i===4?'对齐度':skills[i],skills[i])+' <b>'+g.skills[i]+(i===4?'%':'')+'</b></span>':''
 const fresh=!lab&&!reserved(t)&&!t.lv&&t.lead===-1&&!g.books?.lines[i].opening
 const state=B('project '+i,fresh&&!gate(g,i)?label('待开发 · '+D.cost(g,i)+' 万','muted'):teamState(i,a.cards<0),'workState',false,title(i)+' · '+stateText(i)+'，配置项目')
 const price=lab?'<span><small>周投入 </small>'+amount(cost)+'</span>':
  '<span><small>收入 </small>'+amount(income)+'</span><span><small>成本 </small>'+amount(cost)+'</span><span><small>净利 </small>'+profit(net)+'</span>'
 const cash=B('ledger '+i,price,'lineCash',false,title(i)+' · 查看投入和收支')
 const odds=lab?'<span class="chance"><small>成功率 </small>'+D.odds(g,i)+'%</span>':''
 const setup=t.wait?'处理':reserved(t)?'调度':gate(g,i)?'条件':t.lv?'续研':lab?'立项':'开发'
 const action=(!lab&&t.lv===5?'':B('project '+i,setup,'compact btn'))+
  (!lab&&t.lv?B('ad '+id,t.ad?'推广 '+t.ad.left+'周':'营销','compact btn '+(t.ad?'activeAd':'')):'')
 return '<div class="opRow'+(fresh?' unopened':'')+'" data-project="'+i+'">'+name+owner+state+effort+stat+odds+cash+'<div class="actions">'+action+'</div></div>'
}
function department(report,a,lab){
 const lines=lab?report.lines.slice(0,5):report.lines.slice(5)
 const open=showAllProducts,busy=[],idle=[]
 for(const l of lines){
  const t=project(g,l.i)
  const relevant=reserved(t)||t.lead!==-1||t.lv>0||g.books?.lines[l.i].opening>0
  if(lab||relevant)busy.push(l)
  else idle.push(l)
 }
 if(!busy.length)busy.push(...idle.splice(0,2))
 const rows=open?lines:busy
 const running=lines.filter(l=>project(g,l.i).run).length
 const live=g.lines.filter(t=>t.lv).length
 const waiting=g.lines.filter(t=>t.wait).length
 const subtitle=(lab?'':live+' 款上线 · ')+running+(a.cards<0?' 项暂停':' 项在研')+(!lab&&waiting?' · '+waiting+' 项受阻':'')
 const total=lab?'周投入 <b>'+amount(totalOf(lines,'cost'))+' 万</b>':'周净利 <b>'+profit(totalOf(lines,'net'))+' 万</b>'
 const head='<div class="opHead"><h2>'+I(lab?'lab':'box')+(lab?'研究院':'产品工坊')+'</h2><small>'+subtitle+'</small>'+B('accounts',total+' ›','deptTotal')+'</div>'
 const columns=['项目','负责人','状态 / 剩余','人力 · 算力',...(lab?['当前能力',term('成功率'),term('周投入')]:[term('周收入'),term('周成本'),term('周净利')]),'操作']
 const labels='<div class="opLabels">'+columns.map(s=>'<span>'+s+'</span>').join('')+'</div>'
 const rest=idle.length?'<div class="opMore">'+B('expand',open?'收起未开发产品 ▴':'展开其余 '+idle.length+' 条产品线 ▾','link')+
  (open?'':idle.map(l=>B('project '+l.i,appArt(l.i-5,18)+title(l.i),'shortcut')).join(''))+'</div>':''
 const goal=lab&&g.stage<3?'<div class="milestoneGoal">'+stages.map((s,i)=>'<span class="'+(g.stage>=i?'green':'')+'">'+term(s)+'</span>').join(' › ')+
  '<small>四项能力达到 '+(g.stage+1)*30+' 点可晋级</small></div>':''
 return '<section class="department '+(lab?'research':'products')+'">'+head+labels+rows.map(l=>teamRow(l,a)).join('')+rest+goal+'</section>'
}
function home(){
 const report=D.operations(g),a=allocation(g)
 return overviewHeader(report)+departmentCosts(report)+department(report,a,false)+department(report,a,true)+
 '<div class="duo gap">'+officePanel()+panel(I('globe')+' 世界动态',feed(4),B('page 7','全部 ›','link'))+'</div>'
}

function splitNote(){
 return noteLine('同一市场的产品按当周争取新客户的能力分摊收入和推理费。分摊结果只用于看账。')
}
function accounts(){
 const {f,lines,overhead,idleWage,sharedPower}=D.operations(g)
 const labs=lines.slice(0,5),apps=lines.slice(5)
 popup('公司收支 · 本周预计',wallet('经营净利 '+profit(f.net)+' 万')+
  row('产品收入 · 已扣分成',amount(f.income)+' 万')+row('产品线成本',amount(totalOf(apps,'cost'))+' 万')+
  row('研究院投入',amount(totalOf(labs,'cost'))+' 万')+
  row(term('公共开支'),amount(overhead)+' 万')+
  '<details><summary>公共开支明细</summary>'+row('待命员工和董事薪酬',amount(idleWage)+' 万')+
  row('未分配算力和自我改进',amount(sharedPower)+' 万')+row('运营、法案和游说',amount(f.other)+' 万')+'</details>'+
  noteLine('每周收支不含开工、营销、签约等一次性费用。各项目累计账单另列开工费和营销费。')+
  (g.books?.trend.length?'<div class="historyPlot">近 '+g.books.trend.length+' 周经营净利'+profitGraph()+'</div>':'')+
  splitNote()+B('shop 0','采购与融资','wide gap'))
}
function ledger(i){
 const t=project(g,i),l=D.operations(g).lines[i],lab=i<5
 const past=g.books?.lines[i],history=past||{income:0,cost:0,opening:0,marketing:0}
 const invested=history.cost+history.opening+history.marketing
 const sharing=!lab&&t.lv&&g.lines.some((other,id)=>other!==t&&other.lv&&products[id][1]===products[i-5][1])
 const margin=l.income?' · 利润率 '+amount(Math.round(l.net/l.income*1000)/10)+'%':''
 popup(title(i)+' · 项目账单',
  '<h3>本周预计</h3>'+
  (lab?'':row(term('周收入'),amount(l.income)+' 万')+
   (sharing?noteLine('分得'+markets[products[i-5][1]][0]+'市场收入的 '+round(l.fraction*100)+'%。')+splitNote():''))+
  row('员工和负责人薪酬',amount(l.wage)+' 万')+row(lab?'算力费':'算力和推理费',amount(l.power)+' 万')+row('研发费',amount(l.dev)+' 万')+
  row(term(lab?'周投入':'周成本'),amount(l.cost)+' 万')+(lab?'':row(term('周净利'),profit(l.net)+' 万'+margin))+
  '<h3 class="gap">累计收支 <small>从第 '+(g.books?.since??g.week)+' 周起</small></h3>'+
  row('已结算周成本',amount(history.cost)+' 万')+row('开工费',amount(history.opening)+' 万')+
  (lab?'':row('营销费',amount(history.marketing)+' 万')+row('累计收入',amount(history.income)+' 万'))+
  row('累计投入',amount(invested)+' 万')+(lab?'':row('累计盈亏',profit(history.income-invested)+' 万'))+
  (g.books?.since>1||!g.books&&g.week>1?noteLine('仅统计开始记账后的投入和收入。'):'')+
  pair(B('project '+i,lab?'查看研究':'查看产品','btn grow'),B('lead '+i,'安排负责人','btn grow'),'gap'))
}
