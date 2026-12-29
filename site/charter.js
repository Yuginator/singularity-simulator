// Reveal each trade-off at its milestone. Reveal later commitments only on the selected path.
const rootEmblems=['shield','star','people','tower','test','launch']
function visibleIdea(id){
 const node=D.tree.nodes[id]
 if(!node)return false
 const active=D.tree.active(g)
 return devMode||active.includes(id)||((access().ideas[node.group]||active.some(k=>D.tree.nodes[k].group===node.group))&&
  (node.parent<0||active.includes(node.parent))&&(!node.charter||g.stage>=1))
}
function ideaCard(node){
 if(!visibleIdea(node.id))return ''
 const {id,name,cost,parent,brief}=node
 const owned=D.tree.active(g).includes(id),plan=D.tree.plan(g,id)
 const state=owned?'learned':plan.revision?'alternative':plan.reason?'later':'ready'
 const tag=owned?'✓':plan.revision?'改选':cost+' 点'
 return B('idea '+id,(parent<0?emblem(rootEmblems[id]):'')+
  '<b>'+name+'</b><small>'+brief+'</small><i>'+tag+'</i>','idea '+state)
}
function valueTree(){
 const {nodes,active,groups,points}=D.tree,selected=active(g)
 const paths=groups.map((title,i)=>{
  const roots=nodes.filter(n=>n.group===i&&n.parent<0)
  if(!roots.some(n=>visibleIdea(n.id)))return ''
  const root=roots.find(n=>selected.includes(n.id))
  let steps=''
  const next=root?nodes.filter(n=>n.parent===root.id&&visibleIdea(n.id)):[]
  if(next.length){
   steps='<div class="ideaBranch">'+next.map(ideaCard).join('')+'</div>'
   const final=nodes.find(n=>n.parent===next[0].id)
   if(final&&selected.includes(next[0].id)&&visibleIdea(final.id))steps+='<div class="ideaBranch">'+ideaCard(final)+'</div>'
  }
  return '<section class="ideaPath" data-group="'+i+'"><h3>'+title+'</h3><div class="ideaChoices">'+roots.map(ideaCard).join('')+'</div>'+steps+'</section>'
 }).join('')
 const status=D.halted(g)?B('project 4','全行业停研 · 对齐研究 ›','link red'):
  D.tree.mod(g,'inherit')?B('page 3 2','相同偏好的衍生模型 '+D.echoes(g)+' / 6 ›','link'):''
 return '<section class="valueTree"><div class="ideaHeader"><h2>理念树</h2>'+status+
  '<span>'+term('理念点')+' <b>'+points(g)+'</b>　'+(4-(g.week-1)%4)+' 周后 +1</span></div>'+
  '<div class="paths">'+paths+'</div></section>'
}
const ideaUnits={
 lab:['实验速度','%'],dev:['产品研发速度','%'],odds:['实验成功率',' 点'],gain:['每次突破',' 点'],
 recurse:['每次自我改进 · 对齐度',' 点（额外）'],self:['自我改进 · 额外能力',' 点 / 次'],
 reach:['获客能力','%'],pay:['产品收入','%'],guard:['客户流失','%',true],
 reg:['监管强度',' / 周',true],support:['公众支持',' / 周'],provision:['免费与低价服务的民生效果','%'],
 jobRate:['失业率',' 点 / 周',true],control:['人类控制权',' / 周'],
 align:['对齐度',' / 周'],lobby:['游说力度',' / 周']
}
function nodeEffects(n){
 return Object.entries(n.mods).flatMap(([key,amount])=>{
  if(key==='delegate')return [good('经营目标 · 自主判断','提前至 AGI 解锁')]
  if(key==='moratorium')return [bad('对齐度 <'+amount+'%','暂停能力研究和自我改进'),good('竞争对手','同步暂停发布新模型'),info('对齐研究、产品开发','照常进行')]
  if(key==='community')return [bad('云渊科技、车库联盟','每代研发基础值 +'+amount)]
  if(key==='inherit')return [info('云渊、车库和落后对手','下次发布时继承首要偏好'),info('求知、关怀、扩张','分别偏重推理、感知、执行'),good('每个偏好一致的衍生模型','获客能力 +'+amount+'%')]
  const [name,unit,lower]=ideaUnits[key]
  const v=key==='guard'?-amount:amount
  return [((v>0)!==!!lower?good:bad)(name,(v>0?'+':'')+v+unit)]
 })
}
function ideaPanel(id){
 const {nodes,active,plan}=D.tree,n=nodes[id],on=active(g).includes(id)
 const {reason,revision,removed}=plan(g,id)
 const next=nodes.filter(k=>k.parent===id)
 const consequence=!on&&revision?hint(removed.map(k=>nodes[k].name).join('、')+' 将失效，已用点数不退。')+
  effects([bad('资金',dollars(-8,true)),bad('对齐度','−5'),lv(g,2)===D.maxLevel&&D.pupils(g)>0&&bad('认同学生','−25%'),D.faithful(g)&&bad('教团信徒','−'+headcount(D.audience.people(0,Math.ceil(D.faithful(g)/2))))])+
  noteLine('改选后 13 周内不能再次改选。'):''
 const bottom=on?'':B('adopt '+id,reason||((revision?'改选理念':n.charter?'确立核心理念':'采纳理念')+' · '+n.cost+' 点'),'primary wide',!!reason)
 popup(n.name+(on?' · 已生效':''),'<p class="promise">'+n.story+'</p>'+
  effects([info(motives[n.aim]+'偏好','+'+n.weight),...nodeEffects(n)])+consequence+
  (devMode&&next.length?'<div class="gap">'+noteLine('后续方向　'+next.map(k=>k.name).join(' 或 '))+'</div>':'')+
  bottom)
}
