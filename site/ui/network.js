// The workbench groups desks, not levels. A dependency may land halfway along another desk.
const workGroups=['基础产品','衍生与组合','文明项目']
const workGroup=id=>D.isWorld(id)?2:D.requires(id,0).length?1:0
function switchGroup(j){
 const ids=D.catalog(g).filter(id=>workGroup(id)===j)
 const id=ids.find(k=>g.lines[k].run||g.lines[k].wait)??ids[0]
 if(id!=null){selectedWork[2]=D.productJob(id);render()}
}
function productPicker(ids,current){
 if(ids.length<2)return ''
 const groups=workGroups.map((_,j)=>ids.filter(i=>workGroup(D.productId(i))===j))
 const index=workGroup(D.productId(current)),list=groups[index]
 const tabs=groups.filter(list=>list.length).length<2?'':'<div class="lineTabs">'+groups.map((arr,j)=>{
  if(!arr.length)return ''
  const active=arr.filter(i=>project(g,i).run).length
  const stuck=arr.some(i=>project(g,i).wait)
  return B('workGroup '+j,workGroups[j]+' <small>'+arr.length+'</small>'+(active?' <i>● '+active+'</i>':'')+(stuck?' <b>!</b>':''),index===j?'chosen':'')
 }).join('')+'</div>'
 return tabs+'<div class="stationPicker apps'+(list.length<=4?' few':'')+'" style="--lines:'+list.length+'">'+list.map(k=>productStation(k,current)).join('')+'</div>'
}
const shipped=p=>lv(g,p.id)>p.k
const related=p=>Object.values(D.owner).filter(q=>q.deps.includes(p.key))
function projectLinks(id,k){
 const node=D.step(id,k),parents=D.requires(id,k)
 const cross=parents.some(p=>p.id!==id)
 const children=shipped(node)||devMode?related(node).filter(p=>p.id!==id):[]
 const chip=p=>B('destination '+p.id,(shipped(p)?'✓ ':'')+p.name+' ›',shipped(p)?'met':'')
 return (cross?'<div class="connections">前置 '+parents.map(chip).join(' ＋ ')+'</div>':'')+
  (children.length?'<div class="connections">后续 '+children.map(chip).join('')+'</div>':'')
}
function comboPanel(id,k){
 const focus=D.routes[id]?.[k]
 const visible=p=>devMode||D.discovered(g,p.id)&&visibleStep(p.id,p.k)||p.deps.some(key=>shipped(D.owner[key]))
 const button=p=>{
  const t=g.lines[p.id],done=shipped(p),active=t.run&&t.lv===p.k
  return B('combos '+p.id+' '+p.k,appArt(p.id,20)+p.name+(done?' ✓':active?' ◷':''),'netNode '+(done?'built':active?'active':''))
 }
 if(focus){
  const parents=D.requires(id,k),next=related(focus).filter(visible)
  const known=D.discovered(g,id),t=g.lines[id]
  const act=known?(D.isWorld(id)&&t.lv?'goal':'destination '+id):'destination '+id
  const detail=known&&t.lv===k&&!t.run?gate(g,D.productJob(id)):''
  return popup(focus.name,noteLine(focus.lore)+
   (parents.length?'<div class="netRow">需要 '+parents.map(button).join(' ＋ ')+'</div>':'')+
   (next.length?'<div class="netRow">后续 '+next.map(button).join('')+'</div>':'')+
   (detail?noteLine(detail):'')+B(act,!known?'查看研发条件 ›':D.isWorld(id)&&t.lv?'决定世界走向 ›':'前往产品工坊 ›','primary wide gap')+B('combos','研发图谱','link wide gap'))
 }
 const seen=Object.values(D.owner).filter(visible)
 const roots=seen.filter(p=>!p.deps.length)
 const inLane=new Set()
 const lane=root=>{
  const nodes=[root]
  for(let next; (next=seen.find(p=>p.id===root.id&&p.k===nodes.length&&p.deps.length===1));)nodes.push(next)
  nodes.forEach(p=>inLane.add(p.key))
  return '<div class="netRow">'+nodes.map(button).join(' → ')+'</div>'
 }
 const row=p=>'<div class="netRow">'+D.requires(p.id,p.k).map(button).join(' ＋ ')+' → '+button(p)+'</div>'
 const group=(name,list,render)=>list.length?'<h3 class="gap">'+name+'</h3>'+list.map(render).join(''):''
 const perks=Object.entries(D.combos).filter(([key])=>D.linked(g,key))
 const base=group('基础产品',roots,lane)
 const branches=seen.filter(p=>!D.isWorld(p.id)&&!inLane.has(p.key))
 popup('研发图谱','<div class="networkMap">'+base+group('衍生与组合',branches,row)+
  group('文明项目',seen.filter(p=>D.isWorld(p.id)),row)+
  group('生效中的组合',perks,([,combo])=>rowEffect(combo[0],combo[5]))+'</div>')
}
function rowEffect(name,text){return '<div class="netRow"><b class="green">'+name+'</b> '+text+'</div>'}
