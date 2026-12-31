// Interviews reserve a role for a quarter. In-project pledges last one attempt.
function Commitments({project,title,react,log}){
 const weeks=13,extension=6,reward=12
 const active=(g,k)=>g.morale[k]?.promise?.status==='active'?g.morale[k].promise:null
 const owner=(g,i)=>g.team.find(k=>active(g,k)?.job===i)
 function issue(g,k,job,source='interview'){
  if(!g.team.includes(k)||!project(g,job)||active(g,k)||owner(g,job)!=null)return false
  if(source==='goal'){
   const t=project(g,job)
   if(t.lead!==k||!t.run||t.p>.5)return false
   g.morale[k].promise={kind:'delivery',source,job,status:'active',started:g.week,progress:0,penalty:30}
   log(g,'承诺',g.candidates[k][0]+'将带完本轮'+title(job)+'。')
   return true
  }
  const tags=g.partners[k][3]
  g.morale[k].promise={kind:'lead',source:'interview',job,status:'active',progress:0,
   due:g.week+weeks-1,penalty:tags.includes('野心勃勃')?50:40,delay:tags.includes('忠诚')?4:8}
  log(g,'承诺',g.candidates[k][0]+'将负责'+title(job)+'，第 '+(g.week+weeks-1)+' 周前开工。')
  return true
 }
 // Political and personal promises have different obligations, but settlement
 // is final for both. Always transition before applying relationship changes.
 function resolve(p,kept){
  if(p.status!=='active')return false
  p.status=kept?'kept':'broken'
  return true
 }
 function finish(g,k,p,kept){
  if(!resolve(p,kept))return
  const before=g.morale[k].value
  react(g,kept?'kept':'broken',[k],kept?reward:-p.penalty,p.kind==='delivery'?(kept?'兑现带队承诺':'未兑现带队承诺'):undefined)
  const delta=g.morale[k].value-before
  log(g,'承诺',g.candidates[k][0]+' · '+title(p.job)+(kept?'已兑现':'已失约')+' · 满意度 '+(delta>0?'+':'')+delta)
  if(!kept)g.morale[k].talk=g.week
 }
 // Once real work begins the lead must stay for both the current delivery
 // and a full quarter. A failed research attempt still counts as delivery.
 function worked(g,i,k,completed){
  const p=active(g,k)
  if(!p||p.job!==i)return
  p.progress++
  if(p.kind==='delivery'){if(completed)finish(g,k,p,true);return}
  if(!p.kind){
   if(completed||p.progress>=4)finish(g,k,p,true)
   return
  }
  if(!p.started){p.started=g.week;p.due=g.week+weeks-1}
  if(completed)p.delivered=true
 }
 function removed(g,k,i){
  const p=active(g,k)
  if(!p?.started||p.job!==i)return false
  finish(g,k,p,false)
  return true
 }
 function deadlines(g){
  for(const k of g.team){
   const p=active(g,k)
   if(!p)continue
   if(p.started){
    if(project(g,p.job).lead!==k)removed(g,k,p.job)
    else if(p.delivered&&g.week>=p.due)finish(g,k,p,true)
   }else if(g.week>=p.due){
    if(p.extended)finish(g,k,p,false)
    else g.queue.push({kind:'promise',id:k})
   }
  }
 }
 function decide(g,k,choice){
  const p=active(g,k)
  if(!p||p.started||p.extended||g.week<=p.due||![0,1].includes(choice))return false
  if(choice===1)finish(g,k,p,false)
  else{
   p.extended=true
   p.due=g.week+extension-1
   react(g,'delayed',[k],-p.delay)
   log(g,'承诺',g.candidates[k][0]+'同意再等 '+extension+' 周 · '+title(p.job))
  }
  return true
 }
 return {resolve,weeks,extension,reward,active,owner,issue,worked,removed,deadlines,decide}
}
if(typeof module!=='undefined')module.exports=Commitments
