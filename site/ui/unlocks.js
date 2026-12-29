// Present all discoveries from this turn together. A decision or a release
// must finish before a shortcut can take the player away from the dialog.
let guideEntries=[]
function syncGuides(load){
 guideEntries=Unlocks.entries(D,g,load)
 Unlocks.track(g,guideEntries)
}
function awaitingGuide(){
 return !inspecting&&!g.end&&g.guidance?.pending.length>0
}
function guideLink(item){
 return B('visitGuide '+item.id,item.place+' '+I('chevron'),'guideLink',false,'查看'+item.title+' · '+item.place)
}
function guideCards(){
 const groups=new Map()
 for(const item of guideEntries){
  if(!g.guidance.pending.includes(item.id))continue
  if(!groups.has(item.reason))groups.set(item.reason,[])
  groups.get(item.reason).push(item)
 }
 return '<div class="unlockList">'+[...groups].map(([reason,items])=>
  '<section class="unlockGroup"><h3>'+I('goal')+reason+'</h3>'+
  items.map(item=>'<div class="unlockItem">'+art(item.icon,38)+
   '<div><div class="unlockTitle"><b>'+item.title+'</b>'+
   (item.intel?'<span class="intel">新情报</span>':item.id.startsWith('line')?'<span>新方向</span>':'<span>新功能</span>')+
   guideLink(item)+'</div>'+
   '<p>'+item.impact+'</p></div></div>').join('')+'</section>').join('')+'</div>'
}
function guideFooter(action){
 return '<div class="guideFooter">'+B(action,'继续','primary wide')+'</div>'
}
function showGuides(){
 stop()
 const single=g.guidance.pending.length===1
 const item=guideEntries.find(x=>x.id===g.guidance.pending[0])
 popup(single?(item.intel?'获得新情报':item.id.startsWith('line')?'发现产品方向':'解锁新功能'):'本周解锁 · '+g.guidance.pending.length+' 项',
  guideCards()+guideFooter('close'))
 dialog.dataset.layer='unlocks'
}
function acknowledgeGuides(){
 g.guidance.pending=[]
 save()
}
function visitGuide(id){
 const item=guideEntries.find(x=>x.id===id)
 if(!item||inspecting)return
 if(g.queue.length){
  if(dialog.dataset.layer!=='unlockMilestone'||!D.choose(g,0))return
 }
 if(awaitingGuide())acknowledgeGuides()
 dialog.close()
 render()
 if(g.end||g.queue.length||g.unreadQuarter||g.premieres?.length||g.launchNews?.length||awaitingGuide())return pending()
 if(item.action==='report'){
  operationsReport()
  const feedback=dialog.querySelector('[data-fold="offsite"]')
  feedback.open=true
  feedback.scrollIntoView({block:'center'})
  return
 }
 if(item.action==='trends'){
  showTrends=true
  return respond('page',3,1)
 }
 const [act,...args]=item.action.split(' ')
 if(act==='project'){
  const job=Number(args[0])
  const target=job<D.labCount?1:2
  selectedWork[target]=job
  return respond('page',target)
 }
 respond(act,...args.map(Number))
}
function guideDefinitions(){
 return guideEntries.map(item=>'<details><summary>'+item.title+'</summary><div>'+
  (Object.hasOwn(glossary,item.title)?helpBody(item.title):item.impact)+guideLink(item)+'</div></details>').join('')
}
