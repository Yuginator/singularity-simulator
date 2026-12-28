// Each of the three questions can have a path. Only one charter is binding.
let valueRoot=0
const questions=['智能为谁服务？','谁拥有智能？','谁做最后决定？']
const rootEmblems=['test','launch','heart','star','tower','shield','flag','shield','people']
function ideaCard(node){
 const {id,name,charter,cost,parent,root}=node
 const owned=D.tree.active(g).includes(id)
 const locked=parent>=0&&!D.tree.active(g).includes(parent)
 const ready=!D.tree.plan(g,id).reason
 const icon=parent<0?emblem(rootEmblems[root]):charter?emblem('scroll'):''
 return B('idea '+id,icon+'<span>'+name+'</span><small>'+(owned?'✓':cost+'点')+'</small>',
  'idea'+(owned?' learned':ready?' ready':locked?' later':'')+(charter?' lawNode':''))
}
function valueTree(){
 const {nodes,active,points,law}=D.tree,selected=active(g),current=law(g)
 const group=nodes[valueRoot].group
 const roots=nodes.slice(group*3,group*3+3)
 const tabs=questions.map((name,i)=>{
  const root=selected.find(k=>k<9&&nodes[k].group===i)
  return B('question '+i,name+'<small>'+(root==null?'未选择':nodes[root].name)+'</small>',group===i?'chosen':'')
 }).join('')
 const pick=roots.map(r=>B('root '+r.id,r.name,valueRoot===r.id?'chosen':'')).join('')
 function branch(n){
  const next=nodes.find(other=>other.parent===n.id)
  return '<div class="twig">'+ideaCard(n)+(next?branch(next):'')+'</div>'
 }
 const paths=roots.map(root=>'<div class="ideaPath'+(root.id===valueRoot?' viewing':'')+'">'+ideaCard(root)+
  '<div class="fork">'+nodes.filter(n=>n.parent===root.id).map(branch).join('')+'</div></div>').join('')
 const charter=current==null?'':B('idea '+current,'《'+nodes[current].name+'》 ›','link')
 return '<section class="valueTree"><div class="ideaHeader"><h2>理念树</h2>'+charter+
  '<span>'+term('理念点')+' <b>'+points(g)+'</b>　'+(4-(g.week-1)%4)+' 周后 +1</span></div>'+
  (selected.length?'':noteLine('每个问题选一条路线。沿线效果叠加，最终可颁布一份宪章。'))+
  '<div class="questions">'+tabs+'</div><div class="rootPick">'+pick+'</div><div class="paths">'+paths+'</div></section>'
}
// Labels and numbers are read directly from the same modifiers used in weekly settlement.
const ideaUnits={
 lab:['实验速度','%'],dev:['产品研发速度','%'],odds:['实验成功率',' 个百分点'],gain:['能力突破',' 点'],
 recurse:['自我改进 · 对齐度',' / 次'],self:['自我改进 · 能力',' 点 / 次'],failure:['实验失败 · 数据',' 份'],
 reach:['获客吸引力','%'],personal:['信息、教育 · 获客','%'],b2b:['其余四个市场 · 获客','%'],
 pay:['全部产品收入','%'],retail:['信息、教育 · 收入','%'],firm:['其余四个市场 · 收入','%'],
 guard:['客户流失','%',true],reg:['监管强度',' / 周',true],support:['公众支持',' / 周'],faith:['信徒转化速度','%'],
 rival:['对手研发基础增量',' 点 / 代',true],jobs:['自动化新增失业','%',true],
 jobRate:['失业率',' 个百分点 / 周',true],cost:['资金',''],control:['人类控制权',' / 周'],
 data:['训练数据',' 份 / 周'],dataCost:['训练数据',' 份 / 4 周'],align:['对齐度',' / 周'],lobby:['游说力度',' / 周']
}
function nodeEffects(n){
 return Object.entries(n.mods).map(([key,amount])=>{
  const [name,unit,lower]=ideaUnits[key]
  if(key==='cost')return bad(name,dollars(-amount,true)+' / 周')
  const v=['dataCost','guard'].includes(key)?-amount:amount
  return ((v>0)!==!!lower?good:bad)(name,(v>0?'+':'')+v+unit)
 })
}
function ideaPanel(id){
 const {nodes,active,plan}=D.tree,n=nodes[id],on=active(g).includes(id)
 const {reason,revision,removed}=plan(g,id)
 const path=[]
 for(let k=n.parent;k>=0;k=nodes[k].parent)path.unshift(nodes[k].name)
 const consequence=!on&&revision&&(n.parent<0||active(g).includes(n.parent))?hint(removed.map(k=>nodes[k].name).join('、')+' 将失效，已用点数不退。')+
  effects([bad('资金',dollars(-8,true)),bad('对齐度','−5'),D.faithful(g)&&bad('教团信徒','−'+Math.ceil(D.faithful(g)/2))]):''
 const bottom=on?B('close','已生效','wide ghost'):B('adopt '+id,reason||((n.charter?'颁布宪章':revision?'改选理念':'采纳理念')+' · '+n.cost+' 点'),'primary wide',!!reason)
 popup(n.charter?'《'+n.name+'》':n.name,
  (path.length?'<small>'+path.join(' › ')+'</small>':'')+
  '<p class="promise">'+n.story+'</p>'+
  effects([info(motives[n.aim]+'偏好','+'+n.weight),...nodeEffects(n)])+consequence+
  (!on&&(n.charter||revision)?noteLine('生效后 13 周内不能改选，仍可继续点亮新节点。'):'')+
  bottom+(on?'':B('close','返回理念树','link gap')))
}
