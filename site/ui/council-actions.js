// Only invoked by respond() after recovery, modal and game-over guards.
const councilActions={
 cultureDesk(){
   if(!access().culture)return
   popup(sections[5],valueTree()+(g.stage?B('page 1','AI 偏好与授权 ›','link wide gap'):''))
   dialog.dataset.layer='culture'
   return
 },
 debate(i){
   if(access().culture&&visibleIdea(i))return debate(i);return
 },
 idea(i){
   if(access().culture&&visibleIdea(i))return ideaPanel(i);return
 },
 adopt(i){
   if(!D.adopt(g,i))return
   done(D.tree.nodes[i].name+' · 已生效')
   if(page===0&&!dialog.open)return respond('cultureDesk')
   return
 },
 right(i){
   if(!g.stage)return;return popup('董事会 · '+rights[i].name,permission(i))
 },
 permit(i){
   const was=g.rights[i]
   if(!D.permit(g,i))return
   if(g.end||!trail.length)return finishAction()
   // Board decisions take effect immediately. Keep unsaved routine settings intact.
   restoreView(trail.pop())
   render()
   $('boardPowers').innerHTML=boardPowers()
   showPlan()
   return toast(was===g.rights[i]?g.name+'拒绝交权 · 控制权 −5':rights[i].name+(was?'已收回':'已授权'))
 },
 party(i){
   if(!D.factions.visible(g)||!D.factions.groups[i])return
   groupIndex=i;societyView=1;render();window.scrollTo(0,0);return
 },
 billTerms(i){
   return termsPanel(i)
 },
 billPledge(i){
   if(D.council.sign(g,i))return done('承诺已签署');return
 },
 speak(i){
   if(D.parliament.speak(g,i))return done('已公开表态');return
 },
 propose(i,k){
   if(D.parliament.propose(g,i,k))return done('提案进入审议');return
 },
 assembly(i,k){
   if(!D.hearing.action(g,['position','campaign','fast','extra','join'][i],k))return
   return done()
 },
 lobby(i){
   if(!D.enterprise.lobby(g,i))return;return finishAction()
 },
 sponsor(i){
   const group=D.factions.groups[i]
   if(!group||!D.factions.sponsorship.toggle(g,group.id))return
   return render()
 },
 faction(i){
   if(!D.factions.visible(g)||!D.factions.groups[i])return
   groupIndex=i;render();return
 },
}
