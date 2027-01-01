// Only invoked by respond() after recovery, modal and game-over guards.
const resourcesActions={
 fundSafety(){
  if($('safetyBudget')&&D.setSafety(g,+$('safetyBudget').value))return done('已更新安全投入')
 },
 pauseLab(i){
  if(!D.pauseLab(g,i))return
  save();render();projectForm(i)
 },
 accounts(){
   return accounts()
 },
 ledger(i){
   return ledger(i)
 },
 shop(i){
   return shop(i)
 },
 batch(i,k){
   $('orderQty').value=k;quoteOrder();if(i===2)showCapacity();return
 },
 staffing(i){
   if(!D.staffing(g,!!i))return
   render();engineerPanel();return
 },
 cloudQty(i){
   $('cloudCount').value=i;showCapacity();return
 },
 reserveCloud(i){
   if(!D.capacity.reserve(g,i))return
   return returnToProject(null,'已预订 '+i+' 卡 · 第 '+g.cloudDeal.due+' 周分配')
 },
 lease(i){
   if(!D.capacity.lease(g,i))return
   return returnToProject(null,(i>0?'已租用 ':'已退租 ')+Math.abs(i)+' 卡')
 },
 savePower(){
   if(!$('dispatchPolicy'))return
   if(!D.capacity.configure(g,policyChoice()))return
   return returnToProject(null,'已更新算力分配')
 },
 cutStaff(){
   const input=$('cutQty')
   if(!input.reportValidity()||!D.capacity.dismiss(g,+input.value))return
   return returnToProject(null,'已裁撤 '+input.value+' 名工程师')
 },
 toggleFab(){
   if(!D.capacity.toggleFab(g))return
   render();showCapacity();return
 },
 buy(i,k){
   if(!D.purchase(g,i,k))return
   if([0,2,6,7].includes(i)){
    const order=g.orders.find(o=>o.kind===i&&o.start===g.week)
    return returnToProject(null,'第 '+order.due+' 周 · '+(i===7?'晶圆厂扩建完成':i?order.count*4+' 卡投用':order.count+' 名工程师到岗'))
   }
   return done()
 },
 project(i){
   if(i!==4||D.tree.progress(g).alignment)return projectForm(i);return
 },
 preset(i){
   return unitPreset(i)
 },
 unit(i,k,j,act){
   return changeUnits(i,k,act==='adjust')
 },
 adjust(...args){return resourcesActions.unit(...args)},
 rentStart(i){
   if(!draft||!$('unitRack'))return
   const copy=structuredClone(g)
   if(!D.capacity.lease(copy,i)||!startDraft(copy))return
   g=copy
   return done(title(draft.i)+'已开始 · 增租 '+i+' 卡')
 },
 start(i){
   if(!startDraft(g))return;return done(title(draft.i)+'已开始')
 },
 stop(i){
   if(!D.toggleRenewal(g,i))return;return finishAction()
 },
 catalog(){
   if(!devMode)return
   return popup('完整图鉴',stack(products.map(([name],id)=>B('route '+id,appArt(id,24)+name+' ›')).join('')))
 },
 route(i,k){
   return route(i,k)
 },
 pilot(i){
   return pilotPanel(i)
 },
 startPilot(i){
   if(!D.startPilot(g,i))return;return done('一美元试点已开始')
 },
}
