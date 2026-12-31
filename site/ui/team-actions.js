// Only invoked by respond() after recovery, modal and game-over guards.
const teamActions={
 pool(i){
   return pool(i)
 },
 profile(i,k){
   return profile(i,k)
 },
 lead(i){
   if(i>=0&&page===(i<D.labCount?1:2)&&selectedWork[page]!==i){selectedWork[page]=i;render()}
   return pickLead(i)
 },
 followPromise(i){
   const p=D.commitments.active(g,i)
   if(!p)return
   return post(g,i)===p.job?projectForm(p.job,dialog.dataset.layer==='signed'&&draft?.i===p.job?draft:undefined):profile(i,p.job)
 },
 interview(i,k){
   return interview(i,k)
 },
 pledge(i){
   if(!D.careers.pledge(g,i))return toast('岗位已变化')
   return done(g.candidates[i][0]+'将带完本轮研发')
 },
 careerNote(i){
   return careerNote(i)
 },
 talkrole(i,k,j,act){
   const entry=Number(dialog.dataset.entry)
   if(D.interviews.answer(g,i,act.slice(4),k,entry))return interview(i,entry)
   return
 },
 talkpay(...args){return teamActions.talkrole(...args)},
 revisitRole(i){
   if(D.interviews.revisitRole(g,i))return interview(i,Number(dialog.dataset.entry))
   return
 },
 bid(i,k){
   return interview(i,Number(dialog.dataset.entry),k)
 },
 offerStock(i,k){
   return interview(i,Number(dialog.dataset.entry),undefined,k)
 },
 signDeal(i,k,j){
   if(!D.interviews.sign(g,i,k,j))return toast('签约条件已变化')
   const job=post(g,i),name=g.candidates[i][0]
   save();render()
   const pledged=D.commitments.active(g,i)
   const link=job<0?B('jobs '+i,'安排岗位','primary wide'):B('openSigned '+job+' '+k,'查看'+title(job)+' ›','primary wide')
   const terms=pledged?.job===job?noteLine('入职承诺 · '+promiseText(pledged)):promiseRow(i)
   parentView=null
   draft=trail.findLast(view=>view.project===String(job))?.draft
   popup('签约成功','<section class="signedWelcome">'+portrait(i,78)+'<h2>'+name+' 加入公司</h2>'+
    '<div>'+positionName(i)+'　·　周薪 '+money(g.partners[i][2])+'</div>'+moraleTag(i)+'</section>'+
    terms+link+B('close','返回公司','link wide gap'))
   dialog.dataset.layer='signed';trail=[];windowBar(false,false)
   return
 },
 openSigned(i){
   dialog.close();return projectForm(i,draft?.i===i?draft:undefined)
 },
 retire(i){
   return popup('卸任负责人',order('assign '+i+' -1','卸任'+title(i),'tower','项目继续。',retireStats(project(g,i),i)))
 },
 assign(i,k){
   if(!D.assign(g,i,k))return;return returnToProject(i)
 },
 jobs(i){
   return jobs(i)
 },
 move(i,k){
   if(!D.move(g,k,i))return;return returnToProject(k)
 },
 fire(i){
   if(D.investor(g,i))return;return popup('解除合作',backing(false,i)+order('leave '+i,'确认解约','exit',g.candidates[i][0]+'将离开公司，保留已归属股份。其余董事满意度 −6。',dismissal(i),0,D.shareholderVote(g,false,i).passed?'':'股东支持未过半')+B('back','取消','primary wide'))
 },
 leave(i){
   D.leave(g,i);return finishAction()
 },
}
