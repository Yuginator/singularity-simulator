// Keep the weekly list until the player dismisses it. Visiting a destination
// only records which rows were opened. Reloading returns to the list.
let guideEntries=[],guideVisit=null
const ideaGuides={culture:2,source:1,safety:0}
function syncGuides(load){
 guideEntries=Unlocks.entries(D,g,load)
 const known=g.guidance?.known.length
 Unlocks.track(g,guideEntries)
 const {pending}=g.guidance
 if(guideVisit&&(guideVisit.game!==g||g.end||!pending.length||g.guidance.known.length!==known))guideVisit=null
 const button=$('guideReturn')
 button.hidden=!guideVisit||guideVisit.modal||!!inspecting
 if(!button.hidden)button.innerHTML=I('back')+' 返回解锁清单 <span>'+guideProgress(guideItems())+'</span>'
}
function awaitingGuide(){
 return !guideVisit&&!inspecting&&!g.end&&g.guidance?.pending.length>0
}
function guideLink(item){
 return B('visitGuide '+item.id,item.place+' '+I('chevron'),'guideLink',false,'查看'+item.title+' · '+item.place)
}
// The choices are separate glossary entries, but belong to one tree.
function guideItems(){
 const rows=guideEntries.filter(x=>g.guidance.pending.includes(x.id))
 const ideas=rows.filter(x=>Object.hasOwn(ideaGuides,x.id))
 return rows.flatMap(item=>{
  if(!ideas.includes(item))return [item]
  if(item!==ideas[0])return []
  const branch=!ideas.some(x=>x.id==='culture')
  const impact=branch&&ideas.length>1?'现在可以决定是否公开模型，以及如何权衡安全和研发速度。':item.impact
  return [{...item,title:'文化与理念',icon:'culture',impact,branch,ids:ideas.map(x=>x.id)}]
 })
}
function seenGuide(item){
 return (item.ids||[item.id]).every(id=>g.guidance.viewed?.includes(id))
}
function guideProgress(items){
 return '已看 '+items.filter(seenGuide).length+' / '+items.length
}
function guideCards(){
 const groups=new Map()
 for(const item of guideItems()){
  if(!groups.has(item.reason))groups.set(item.reason,[])
  groups.get(item.reason).push(item)
 }
 return '<div class="unlockList">'+[...groups].map(([reason,items])=>
  '<section class="unlockGroup"><h3>'+I('goal')+reason+'</h3>'+
  items.map(item=>{
   const seen=seenGuide(item)
   const tag=seen?'✓ 已查看':item.intel?'新情报':item.id.startsWith('line')?'新方向':''
   return B('visitGuide '+item.id,art(item.icon,36)+
    '<span><span class="unlockTitle"><b>'+item.title+'</b>'+
    (tag?'<small class="'+(item.intel&&!seen?'intel':'')+'">'+tag+'</small>':'')+
    '<span class="guideLink">'+(item.place===item.title?'':item.place)+I('chevron')+'</span></span>'+
    '<span class="unlockImpact">'+item.impact+'</span></span>','unlockItem')
  }).join('')+'</section>').join('')+'</div>'
}
function guideFooter(action){
 return '<div class="guideFooter">'+B(action,'继续','primary wide')+'</div>'
}
function showGuides(){
 stop()
 const items=guideItems(),item=items[0]
 const title=item.id.startsWith('issue')?'新议题':item.branch?'理念树有了新选择':item.intel?'获得新情报':item.id.startsWith('line')?'发现产品方向':'解锁新功能'
 popup(items.length===1?title:items.some(seenGuide)?'解锁清单 · '+guideProgress(items):'本周解锁 · '+items.length+' 项',
  guideCards()+guideFooter('close'))
 dialog.dataset.layer='unlocks'
}
function returnGuides(){
 if(!guideVisit||inspecting||g.queue.length||g.end)return
 const {id,scroll}=guideVisit
 guideVisit=null
 $('guideReturn').hidden=true
 trail=[]
 showGuides()
 dialog.querySelector('[data-do="visitGuide '+id+'"]')?.focus({preventScroll:true})
 dialog.scrollTop=scroll
}
function acknowledgeGuides(){
 g.guidance.pending=[]
 delete g.guidance.viewed
 save()
}
function visitGuide(id){
 const item=guideEntries.find(x=>x.id===id)
 if(!item||inspecting)return
 if(g.queue.length){
  if(dialog.dataset.layer!=='unlockMilestone'||!D.choose(g,0))return
 }
 const [act,...args]=item.action.split(' ')
 const row=guideItems().find(x=>x.id===id)
 if(row&&awaitingGuide()){
  const ids=row.ids||[id]
  g.guidance.viewed=[...new Set([...(g.guidance.viewed||[]),...ids])]
  guideVisit={game:g,id,scroll:dialog.dataset.layer==='unlockMilestone'?0:dialog.scrollTop,modal:!['page','project','trends'].includes(act)}
 }
 dialog.dataset.layer=''
 dialog.close()
 render()
 if(g.end||g.queue.length||g.unreadQuarter||g.premieres?.length||g.launchNews?.length||awaitingGuide())return pending()
 if(act==='report'){
  operationsReport()
  const feedback=dialog.querySelector('[data-fold="offsite"]')
  feedback.open=true
  feedback.scrollIntoView({block:'center'})
  return
 }
 if(act==='trends'){
  showTrends=true
  return respond('page',3,1)
 }
 if(act==='project'){
  const job=Number(args[0])
  const target=job<D.labCount?1:2
  selectedWork[target]=job
  return respond('page',target)
 }
 respond(act,...args.map(Number))
 if(id.startsWith('issue')){
  document.querySelector('[data-issue="'+id.slice(5)+'"]')?.scrollIntoView({block:'center'})
 }
 if(Object.hasOwn(ideaGuides,id)){
  const target=id==='culture'?document.querySelector('.valueTree'):document.querySelector('.ideaPath[data-group="'+ideaGuides[id]+'"]')
  target?.scrollIntoView({block:'center'})
 }
 if(id==='compute')$('dispatchPolicy')?.scrollIntoView({block:'center'})
}
function guideDefinitions(){
 return guideEntries.map(item=>'<details><summary>'+item.title+'</summary><div>'+
  (Object.hasOwn(glossary,item.title)?helpBody(item.title):item.impact)+guideLink(item)+'</div></details>').join('')
}
