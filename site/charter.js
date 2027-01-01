const ideaUnits={
 rewriteControl:['每次自我改进 · 人类控制权',' 点'],
 lab:['实验速度','%'],dev:['产品研发速度','%'],odds:['实验成功率',' 点'],gain:['每次突破',' 点'],
 recurse:['每次自我改进 · 对齐度',' 点（额外）'],self:['自我改进 · 额外能力',' 点 / 次'],
 reach:['获客能力','%'],pay:['产品收入','%'],guard:['客户流失','%',true],
 reg:['公司监管压力',' / 周',true],support:['公众支持',' / 周'],provision:['免费与低价服务的民生效果','%'],
 jobRate:['失业率',' 点 / 周',true],control:['人类控制权',' / 周'],
 align:['安全团队效能','%'],lobby:['游说力度',' / 周']
}
function nodeEffects(n){
 return Object.entries(n.mods).flatMap(([key,amount])=>{
  if(key==='displace')return []
  if(key==='delegate')return [good('经营目标 · 自主判断','提前至 AGI 解锁')]
  if(key==='moratorium')return [bad('对齐度 <'+amount+'%','暂停能力研究和自我改进'),info('安全团队、产品开发','照常进行')]
  if(key==='community')return [bad('开源同行','落后时更快追上你')]
  if(key==='inherit')return [info('开源或模型落后的对手','下次发布时继承首要偏好'),info('求知、关怀、扩张','分别偏重推理、感知、执行'),good('每个偏好一致的衍生模型','获客能力 +'+amount+'%')]
  const [name,unit,lower]=ideaUnits[key]
  const v=key==='guard'?-amount:key==='align'?amount*50:amount
  return [((v>0)!==!!lower?good:bad)(name,(v>0?'+':'')+v+unit)]
 })
}
const ideaIcons=['shield','star','people','tower','test','launch','tower','shield','heart','star','people','flag','people','star','heart','flag','people','star','heart','test','launch','shield','people','tower','heart','tower','shield','flag']
function visibleIdea(id){
 const n=D.tree.nodes[id]
 return !!n&&(devMode||D.tree.visible(g,n))
}
function ideaCard(id){
 const n=D.tree.nodes[id],owned=D.tree.has(g,id),p=D.tree.plan(g,id)
 const state=owned?'learned':p.revision?'alternative':p.reason?'later':'ready'
 const tag=owned?'✓':p.revision?'改选':'›'
 return B('idea '+id,emblem(ideaIcons[id])+'<b>'+n.name+'</b><small>'+n.brief+'</small><i>'+tag+'</i>','idea '+state)
}
// Every visible node represents a question. Its two stances live in a separate view.
function debate(id){
 const v=D.tree,n=v.nodes[id],issue=n.issue,ids=issue?.choices||v.rootChoices[n.group]
 const found=issue&&v.evidence(g,issue)
 const action=['legion','sovereignty','mandate'].includes(issue?.key)?B('defense','国家防务 ›','link wide gap'):
  issue?.key==='tuition'?B('pricing 2','查看定价 ›','link wide gap'):
  issue?.key==='link'&&v.has(g,D.IDEA.HIVE)&&!g.rights[D.POWER.SELF]?B('right '+D.POWER.SELF,'查看自我改进授权 ›','link wide gap'):''
 popup(issue?.title||v.roots[n.group],(found?'<p class="promise">'+found.reason+'</p>':'')+
  '<div class="ideaChoices">'+ids.map(ideaCard).join('')+'</div>'+(ids.some(i=>v.has(g,i))?action:''))
}
// Draw from the actual prerequisite, routing long edges through the gutters.
function ideaBranches(rows){
 if(!rows.length)return ''
 const depth=new Map()
 rows.forEach((row,i)=>row.forEach(node=>depth.set(node,i)))
 function edge(parent,x,i){
  const prev=parent?depth.get(parent)+1:0
  const from=parent?.x??50,start=prev*100,end=i*100
  const lane=from+x<=100?100/3:200/3
  const bridge=prev===i?'':' H'+lane+' V'+(end+13)
  return '<path d="M'+from+' '+start+' V'+(start+13)+bridge+' H'+x+' V'+(end+34)+'"/>'
 }
 const paths=rows.map((row,i)=>row.map(n=>(i?n.parents:[null]).map(p=>edge(p,n.x,i)).join('')).join('')).join('')
 const levels=rows.map(row=>'<div class="ideaLevel">'+row.map(n=>n.html).join('')+'</div>').join('')
 return '<div class="ideaBranches"><svg viewBox="0 0 100 '+rows.length*100+'" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'+levels+'</div>'
}
function valueTree(){
 const v=D.tree,rows=[[]]
 const pending=v.pending(g)
 function add(level,x,id,title,icon,attr,parents=[]){
  const n=v.nodes[id],selected=n.issue?n.issue.choices.find(i=>v.has(g,i)):v.root(g,n.group)
  const set=selected!=null,known=v.visible(g,n)
  const caption=set?v.nodes[selected].name:title
  const badge=set?'✓':known?'›':'…'
  const btn=B('debate '+id,art(icon,30)+'<b>'+caption+'</b><span>'+badge+'</span>','branchNode '+(set?'chosen':known?'pending':'hiddenIdea'))
  rows[level].push({x,set,group:n.group,key:n.issue?.key,parents,html:'<div class="ideaPath" style="--x:'+x+'%" '+attr+'>'+btn+'</div>'})
 }
 const groups=[2,0,1].filter(i=>visibleIdea(v.rootChoices[i][0]))
 groups.forEach((i,j)=>{
  const x=100*(j+.5)/groups.length
  add(0,x,v.rootChoices[i][0],['研究安全','模型开放','研发预算'][i],['project4','project6','cash'][i],'data-group="'+i+'"')
 })
 // Read placement from the issue, independent of discovery order.
 for(let level=1;level<=Math.max(...v.issues.map(q=>q.row));level++){
  const issues=v.issues.filter(q=>q.row===level).sort((a,b)=>a.column-b.column)
  rows.push([])
  for(const q of issues){
   if(!visibleIdea(q.choices[0]))continue
   const parents=q.parents?rows.slice(1,level).flat().filter(n=>q.parents.includes(n.key)&&(n.set||devMode)):
    rows[0].filter(n=>n.group===q.group)
   const x=level===1?parents[0]?.x:null
   add(level,x??(q.column+.5)*100/issues.length,q.choices[0],q.title,q.icon,'data-issue="'+q.key+'"',parents)
  }
 }
 const branches=ideaBranches(rows.filter(row=>row.length))
 const status=D.halted(g)?B('project 4','停研 · 前往安全团队 ›','link red'):
  v.has(g,10)?B('page 3 2','衍生模型 '+D.echoes(g)+' / 6 ›','link'):''
 return '<section class="valueTree"><div class="ideaHeader"><h2>'+(pending?'待讨论 · '+pending:'公司方针')+'</h2></div>'+
  '<div class="ideaMap">'+art('culture',32)+branches+'</div>'+status+'</section>'
}
function policyRules(id){
 const rules={
  6:[info('采纳时 · 私人导师','标准订阅'),info('AI 优先开发','编程与政务'),info('AI 首发医疗产品','高端服务')],
  7:[info('授权研发管理后','对齐度 <90% 优先做对齐')],
  8:[bad('采纳时 · 私人导师','免费，仍付推理费'),info('AI 优先开发','教育与医疗'),info('AI 首发医疗产品','免费开放')],
  9:[info('授权研发管理后','优先补齐最弱能力')],
  11:[bad('对外授权','不能新签或续约'),info('现有合同','履行到期')],
  12:[good('至少两人接入','共享实验速度、成功率和产品研发加成')],
  13:[good('有人接入且授权自我改进','每轮可同时提升两项能力'),bad('每次双重突破','控制权 −3')],
  14:[good('人类保留否决权','可争取军民共管'),bad('自主行动','不可用')],
  16:[good('星核自动任命','只接空岗，不撤换人类负责人')],
  17:[info('授权人事后','每周比较带队表现，尊重承诺和手动项目')],
  18:[info('算力调度','切到用户优先，可手动改回')],
  19:[info('算力调度','切到研发优先，可手动改回')],
  20:[info('星核自动发布','预算足够就办技术演示')],
  21:[info('星核自动发布','评分落后时低调上线')],
  22:[good('自家自动化产品造成的失业压力','−40%')],
  23:[bad('自家自动化产品造成的失业压力','+30%')],
  15:[info('自主行动','需技术中立并完成巡防合同')],
  24:[good('救援任务','可申请公共监督'),bad('武装巡防','无法签约')],
  25:[info('可选合同','救援或武装巡防')],
  26:[good('政府监督','可争取军民共管'),bad('独立运行','不可用')],
  27:[good('可独立运行','还需自有算力和晶圆厂'),bad('政府强制接管','可能引发对抗')]
 }
 const rows=rules[id]||[],fee=D.tree.tuition(g,id)
 if(id===12||id===13){
  const count=D.founders(g).filter(k=>D.tree.accepts(g,k,id)).length
  if(count<(id===12?2:1))rows.push(bad('暂不生效',count?'只有一人愿意接入':'还没有人愿意接入'))
  else if(id===13&&!g.rights[D.POWER.SELF])rows.push(info('自我改进','尚未授权'))
 }
 if(fee?.change&&!fee.block&&!D.tree.has(g,id)){
  const copy=structuredClone(g)
  if(D.pricing.change(copy,D.PRODUCT.TUTOR,fee.price)){
   rows.push(info('预计公司周净利',profit(D.economic(g).net)+' → '+profit(D.economic(copy).net)),info('调价后','锁定 4 周'))
  }
 }
 return rows
}
function issueVoices(id){
 const network=id===12||id===13
 const list=D.founders(g).map(k=>{
  const {sign,trait,delta,prefer}=D.tree.opinion(g,k,id)
  const why=trait||motives[g.partners[k][0]]
  const stance=sign>0?'支持':sign<0?'反对':'中立'
  const comment=network?(D.tree.accepts(g,k,id)?'愿意接入':'拒绝接入'):sign<0?'倾向「'+D.tree.nodes[prefer].name+'」':why
  const actual=Math.max(0,Math.min(100,g.morale[k].value+delta))-g.morale[k].value
  return '<div class="stanceRow">'+portrait(k,34)+'<span><b>'+g.candidates[k][0]+'</b><small>'+comment+'</small></span>'+
    label(stance+(actual?' · 满意度 '+signed(actual):''),sign<0?'red':sign>0?'green':'muted')+'</div>'
 }).join('')
 return list?'<div class="voices"><h3>合伙人意见</h3>'+list+'</div>':''
}
function ideaPanel(id){
 const v=D.tree,n=v.nodes[id],on=v.has(g,id),{reason,revision,removed}=v.plan(g,id)
 const consequence=!on&&revision?hint('取代「'+v.nodes[removed[0]].name+'」')+
  effects([bad('资金',dollars(-8,true)),bad('对齐度','−5'),lv(g,2)===D.limit(2)&&D.pupils(g)>0&&bad('认同学生','−25%'),D.faithful(g)&&bad('教团信徒','−'+headcount(D.audience.people(0,Math.ceil(D.faithful(g)/2))))])+
  noteLine('改选后 13 周内不能再次改选。'):''
 const blocked=reason||D.gov.ideaBlock(g,id)
 const bottom=on?'':B('adopt '+id,blocked||((revision?'改选':'采纳')+'「'+n.name+'」'),'primary wide',blocked)
 const week=g.ethos?.chosen?.[id]
 popup(n.name+(on?' · 已生效':''),(on&&week?noteLine('第 '+week+' 周采纳'):'')+'<p class="promise">'+n.story+'</p>'+
  effects([info(motives[n.aim]+'偏好','+'+n.weight),...nodeEffects(n),...policyRules(id)])+consequence+
  (on?'':issueVoices(id)+(D.gov.strategic(id)?ballot(id):'')+(id===17?backing(true):''))+bottom)
}
