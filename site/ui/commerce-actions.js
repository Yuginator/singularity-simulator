// Only invoked by respond() after recovery, modal and game-over guards.
const commerceActions={
 debutPrice(i,k){
   if(!D.launches.choosePrice(g,i,k))return
   save()
   updateDebutPrice(g.premieres[0])
   return
 },
 premiere(i,k){
   if(!D.launches.present(g,i,k))return
   D.launches.automate(g)
   return done('已选择'+D.launches.modes[k])
 },
 review(i){
   return premiereReview(g.lines[i].lastPremiere)
 },
 finishReview(){
   g.launchNews.shift()
   if(!g.launchNews.length)delete g.launchNews
   return done()
 },
 offers(){
   return investmentOffersPanel()
 },
 offer(i){
   return offerPanel(i)
 },
 decline(){
   return popup('放弃融资？',hint('资金无法周转，公司将立即破产。')+B('back','取消','wide primary gap')+B('answer 3','确认结束本局','wide danger gap'),true)
 },
 raise(i){
   if(!D.raise(g,i))return;return returnToProject(null,firmTitle(i)+' 已签约 · 第 '+g.capital.pending.due+' 周到账')
 },
 repurchase(i){
   return repurchasePanel(i)
 },
 redeem(i){
   if(!D.buyback(g,i))return;return done('已回购 · 你持有 '+founderPct())
 },
 deals(i){
   if(D.tree.progress(g).industry)return dealPanel(i);return
 },
 terms(i,k,j){
   return dealTerms(i,k,j)
 },
 exitDeal(i){
   return exitDeal(i)
 },
 signDealWithFirm(i,k,j){
   if(!D.cooperation.sign(g,i,dealKinds[k],j))return toast('条件有变，请重新查看合同')
   return done(g.foes[i].profile.brand[0]+' · 模型授权已生效')
 },
 renewDeal(i){
   if(!D.cooperation.renew(g,i))return toast('暂时无法续约')
   return done('已续约 26 周')
 },
 breakDeal(i){
   if(!D.cooperation.cancel(g,i))return
   return done('已解约，13 周内对方不再接受合作')
 },
 rivalBook(i){
   return rivalBook(i)
 },
 previewPrice(i,k){
   return previewPrice(i,k)
 },
 pricing(i){
   return pricePanel(i)
 },
 setPrice(i,k){
   if(!D.pricing.change(g,i,k))return
   return done(products[i][0]+' · '+D.pricing.tiers[k][0]+'，4 周后可调价')
 },
}
