// The workbench groups desks, not levels. A dependency may land halfway along another desk.
const workGroups=['基础产品','衍生与组合','文明项目','自研芯片']
const workGroup=id=>D.isChip(id)?3:D.isWorld(id)?2:D.requires(id,0).length?1:0
function productPicker(ids,current){
 if(ids.length<2)return ''
 const sections=workGroups.map((name,j)=>{
  const group=ids.filter(i=>workGroup(D.productId(i))===j)
  return group.length?'<section><h3>'+name+' <small>'+group.length+'</small></h3>'+
   group.map(i=>productStation(i,current)).join('')+'</section>':''
 })
 return '<nav class="productRail" aria-label="产品线">'+sections.join('')+'</nav>'
}
function positionRail(previous){
 const rail=document.querySelector('.productRail')
 if(!rail)return
 const tile=rail.querySelector('[aria-pressed=true]')
 rail.scrollTop=previous
 const top=tile.offsetTop
 if(top<rail.scrollTop+32)rail.scrollTop=Math.max(0,top-32)
 else if(top+tile.offsetHeight>rail.scrollTop+rail.clientHeight)rail.scrollTop=top+tile.offsetHeight-rail.clientHeight
}
const shipped=p=>lv(g,p.id)>p.k
const related=p=>Object.values(D.owner).filter(q=>q.deps.includes(p.key))
function projectLinks(id,k){
 const node=D.step(id,k),parents=D.requires(id,k).filter(p=>visibleStep(p.id,p.k))
 const cross=parents.some(p=>p.id!==id)
 const children=shipped(node)||devMode?related(node).filter(p=>p.id!==id&&visibleStep(p.id,p.k)):[]
 const chip=p=>B('destination '+p.id,(shipped(p)?'✓ ':'')+p.name+' ›',shipped(p)?'met':'')
 return (cross?'<div class="connections">前置 '+parents.map(chip).join(' ＋ ')+'</div>':'')+
  (children.length?'<div class="connections">后续 '+children.map(chip).join('')+'</div>':'')
}

// All lanes share one surface. Tracing follows logical dependencies, never line crossings.
function comboPanel(mode=0){
 const {pos,rows,lanes,path,extras,bounds}=NetworkLayout
 if(!devMode)mode=0
 const nodes={...D.owner,...extras},all=Object.values(nodes)
 const known=new Set(all.filter(p=>p.combo?D.linked(g,p.key):!p.action&&knownStep(p.id,p.k)).map(p=>p.key))
 const perks=Object.entries(D.combos).filter(([key])=>D.linked(g,key))
 const bonuses=perks.length?'<details class="netPerks"><summary>组合效果 · '+perks.length+'</summary><div>'+
  perks.map(([,c])=>'<p><b>'+c[0]+'</b> '+c[5]+'</p>').join('')+'</div></details>':''
 const toolbar='<div class="netTools"><div class="netModes">'+(devMode?['本局进度','全部产品','结局预览'].map((name,n)=>
  '<button data-mode="'+n+'">'+name+'</button>').join(''):'<strong>本局进度</strong>')+'</div>'+bonuses+
  '<div class="netZoom"><button data-scale="-1" aria-label="缩小">−</button><button data-scale="0">全图</button><button data-scale="1" aria-label="放大">＋</button></div></div>'
 popup('研发图谱','<div class="networkMap">'+toolbar+
  '<div class="netViewport"><div class="netStage"></div></div><div class="netDetail" aria-live="polite"></div></div>')
 const root=dialog.querySelector('.networkMap'),viewport=root.querySelector('.netViewport'),stage=root.querySelector('.netStage'),info=root.querySelector('.netDetail')
 let zoom=1,selected,drag
 const available=p=>p.action?mode===2:mode>0||known.has(p.key)
 function status(p){
  if(p.action)return '结局'
  if(p.combo)return D.linked(g,p.key)?'已生效':'自动组合'
  if(shipped(p))return '已完成'
  const t=g.lines[p.id]
  if(t.lv===p.k&&t.run)return '研发中'
  if(t.lv===p.k&&t.wait)return '待续研'
  if(!D.discovered(g,p.id)||t.lv!==p.k)return '未解锁'
  if(gate(g,D.productJob(p.id)))return '已发现'
  return '可研发'
 }
 function edge(from,to){
  const {d,x,y,angle}=path(from,to)
  const choice=nodes[to].action||nodes[to].combo
  return '<g data-from="'+from+'" data-to="'+to+'" color="'+pos[from][4]+'" class="wire">'+
   '<path d="'+d+'" stroke="#0c1427" stroke-width="11"/><path d="'+d+'" stroke="currentColor" stroke-width="3.5" '+(choice?'stroke-dasharray="7 6"':'')+'/>'+
   '<path transform="translate('+x+' '+y+') rotate('+angle+')" d="M0 0l-13 -7v14z" fill="currentColor"/></g>'
 }
 function paint(){
  const {top,height}=bounds,width=mode===2?bounds.full:bounds.width
  const place=([x,y,w,h,c])=>'style="left:'+(x-w/2)/width*100+'%;top:'+(y-h/2-top)/height*100+'%;width:'+w/width*100+'%;height:'+h/height*100+'%;--ink:'+c+'"'
  const list=all.filter(available)
  const wires=list.map(p=>p.deps.filter(key=>available(nodes[key])).map(key=>edge(key,p.key)).join('')).join('')
  const headings=lanes.map(([title,c,,prefix],i)=>!available(nodes[prefix+'1'])?'':'<div class="netLane" '+place([77,rows[i],140,120,c])+'>'+
   appArt(nodes[lanes[i][3]+'1'].id,30)+title+'</div>').join('')
  const simple=!mode&&list.every(p=>!p.combo&&lanes.some(l=>l[3]===p.key[0]&&l[2].length>=+p.key[1])&&
   p.deps.every(key=>nodes[key].id===p.id&&available(nodes[key])))
  const tiles=list.map(p=>{
   const key=p.key,box=simple?'style="--ink:'+pos[key][4]+'"':place(pos[key])
   const state=status(p),world=key[0]==='W'
   const badge=g.plan.priority===p.key?'★':state==='已完成'||state==='已生效'?'✓':state==='研发中'?'▶':state==='待续研'?'Ⅱ':''
   const type=p.combo?'effect':p.action?'choice':world?'civil':key[0]==='X'?'cross':'base'
   return '<button data-key="'+key+'" '+box+' aria-label="'+p.name+' · '+state+'" aria-pressed="false" class="netNode '+type+
    (state==='研发中'?' running':'')+'">'+(p.action?'<small>'+p.action+'</small>':'')+
    '<span>'+(p.combo?'✧ ':'')+p.name.split(' · ')[0]+'</span>'+(badge?'<i>'+badge+'</i>':'')+'</button>'
  })
  // Without junctions, use short rows instead of an almost empty world map.
  stage.classList.toggle('simple',simple)
  if(simple){
   dialog.style.setProperty('--depth',Math.max(...list.map(p=>p.k+1)))
   dialog.style.setProperty('--rows',new Set(list.map(p=>p.key[0])).size)
   stage.innerHTML=lanes.map(([title,c,,prefix])=>{
    const row=list.filter(p=>p.key[0]===prefix).sort((a,b)=>a.k-b.k)
    if(!row.length)return ''
    return '<div class="netRow"><div class="netLane" style="--ink:'+c+'">'+appArt(row[0].id,30)+title+'</div>'+
     row.map(p=>tiles[list.indexOf(p)]).join('<span class="wire" aria-hidden="true">→</span>')+'</div>'
   }).join('')
  }else stage.innerHTML='<svg aria-hidden="true" viewBox="0 '+top+' '+width+' '+height+'" preserveAspectRatio="none" fill="none">'+wires+'</svg>'+headings+tiles.join('')
  stage.style.setProperty('--base',Math.max(1150,width*.49)+'px')
  stage.style.setProperty('--unit',mode===2?'.88cqw':'1.05cqw')
  draw(stage)
  root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===mode))
  if(selected&&!available(nodes[selected]))selected=null
  trace(selected)
  detail()
 }
 function trace(key){
  const lit=new Set()
  function walk(id,up){
   if(lit.has(id)||!available(nodes[id]))return
   lit.add(id)
   const links=up?nodes[id].deps:all.filter(p=>p.deps.includes(id)).map(p=>p.key)
   for(const next of links)walk(next,up)
  }
  if(key){walk(key,true);lit.delete(key);walk(key,false)}
  for(const el of stage.querySelectorAll('[data-key]')){
   el.classList.toggle('dim',!!key&&!lit.has(el.dataset.key))
   el.classList.toggle('traced',key===el.dataset.key)
   el.setAttribute('aria-pressed',el.dataset.key===selected)
  }
  for(const el of stage.querySelectorAll('.wire')){
   const on=el.dataset.from?lit.has(el.dataset.from)&&lit.has(el.dataset.to):lit.has(el.nextElementSibling.dataset.key)
   el.classList.toggle('dim',!!key&&!on)
   el.classList.toggle('lit',on)
  }
 }
 function detail(){
  const p=nodes[selected]
  if(!p){
   const legend=[['.cross','跨线研发'],['.effect','自动组合'],['.civil','文明项目']].map(([type,text])=>
    stage.querySelector(type)?'<b class="'+type.slice(1)+'">'+text+'</b>':'').join('')
   info.innerHTML='<div class="netLegend"><b>✓ 已完成</b><b>▶ 研发中</b>'+legend+'</div><small>点击项目查看详情</small>'
   return
  }
  const {id,k}=p,t=g.lines[id],state=status(p),done=D.isWorld(id)&&t.lv
  if(p.combo){
   info.innerHTML='<button class="netClear" aria-label="取消选中">×</button><div class="netCopy"><b>'+p.name+'</b> '+state+
    ' · '+p.deps.map(key=>nodes[key].name+(shipped(nodes[key])?' ✓':'')).join(' ＋ ')+'<p>'+p.lore+'</p></div>'
   return
  }
  const need=p.deps.filter(key=>!shipped(nodes[key]))
  const reason=need.length&&mode?'还缺 '+need.map(key=>nodes[key].name).join('、'):
   !p.action&&t.lv===k&&!t.run?gate(g,D.productJob(id)):''
  const pinned=g.plan.priority===p.key
  const blocked=!pinned&&D.priorityBlock(g,p.key)
  const why=blocked&&!devMode&&need.length?'前置研发未完成':blocked
  const button=(!p.action&&!D.isWorld(id)&&!shipped(p)&&g.rights[D.POWER.PRODUCT]&&!inspecting&&!g.end)?
   '<button class="btn netTarget" data-priority="'+p.key+'" '+(why?'disabled':'')+'>'+(pinned?'★ 取消优先':why||'让星核优先研发')+'</button>':''
  const action=done?'goal':'destination '+id
  info.innerHTML='<button class="netClear" aria-label="取消选中">×</button><div class="netCopy"><b>'+p.name+'</b> <span>'+state+'</span> '+
   (reason?'<em>'+reason+'</em>':'')+'<p>'+(p.action?p.lore:stageCopy(id,k)[1])+'</p></div>'+button+
   B(action,done?'查看目标 ›':D.discovered(g,id)?'前往工坊 ›':'研发条件 ›','btn')
 }
 function select(key){
  selected=key===selected?null:key
  trace(selected)
  detail()
 }
 function scale(value,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
  const u=(viewport.scrollLeft+x)/stage.offsetWidth,v=(viewport.scrollTop+y)/stage.offsetHeight
  const fit=Math.min(1,viewport.clientWidth/stage.offsetWidth*zoom,viewport.clientHeight/stage.offsetHeight*zoom)
  zoom=Math.max(stage.classList.contains('simple')?Math.max(.65,Math.min(1,viewport.clientWidth/stage.scrollWidth*zoom)):fit,Math.min(3,value))
  stage.style.setProperty('--zoom',zoom)
  viewport.scrollTo(u*stage.offsetWidth-x,v*stage.offsetHeight-y)
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!e.target.closest('details'))root.querySelector('details')?.removeAttribute('open')
  if(b?.dataset.priority){
   if(!inspecting&&D.prioritize(g,b.dataset.priority)){save();paint()}
  }else if(devMode&&b?.hasAttribute('data-mode')){
   mode=+b.dataset.mode
   paint()
   scale(1)
   viewport.scrollTo(0,0)
  }else if(b?.hasAttribute('data-scale')){
   const step=+b.dataset.scale
   scale(step?zoom*1.25**step:0)
  }else if(b?.dataset.key)select(b.dataset.key)
  else if(b?.classList.contains('netClear')||e.target===stage)select(null)
 })
 stage.addEventListener('pointerover',e=>{
  if(!selected&&!drag&&e.pointerType==='mouse')trace(e.target.closest('[data-key]')?.dataset.key)
 })
 stage.addEventListener('pointerleave',()=>trace(selected))
 stage.addEventListener('focusin',e=>{if(!selected)trace(e.target.dataset.key)})
 stage.addEventListener('focusout',()=>trace(selected))
 viewport.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return
  e.preventDefault()
  const r=viewport.getBoundingClientRect()
  scale(zoom*1.15**-Math.sign(e.deltaY),e.clientX-r.left,e.clientY-r.top)
 },{passive:false})
 viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button)return
  drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}
 })
 viewport.addEventListener('pointermove',e=>{
  if(!drag||!e.buttons)return
  const x=drag.x-e.clientX,y=drag.y-e.clientY
  if(!viewport.hasPointerCapture(e.pointerId)&&Math.hypot(x,y)<5)return
  viewport.setPointerCapture(e.pointerId)
  viewport.scrollTo(drag.left+x,drag.top+y)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture','pointerleave'])viewport.addEventListener(type,()=>{drag=null})
 paint()
}
