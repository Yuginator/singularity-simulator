// One non-interactive session. Select all replies once, settle a reply when
// it becomes public, and store exact scores for review after later changes.
function IndependentHearing({tree,IDEA:A,factions,intent,cap,log}){
 const questions=typeof module!=='undefined'?require('../content/testimony.js'):independentQuestions
 const day=2 // zero-based week offset
 function publish(g){
  const h=g.civil.final.testimony,q=h.rounds[h.page]
  if(q.reactions)return
  const groups=factions.overview(g)
  q.reactions=Object.entries(q.changes).map(([id,value])=>{
   const r=groups.find(x=>x.id===id)
   return {id,from:r.score,to:factions.relation(r.records,value).score}
  })
  const label=g.name+'作证 · '+groups.find(x=>x.id===q.group).name
  factions.record(g,{week:g.week,label,type:'lasting',changes:q.changes})
  q.before=g.support
  q.after=g.support=cap(g.support+q.support)
  log(g,'终局',label+' · '+q.effect)
 }
 function open(g){
  const f=g.civil.final
  if(f.testimony||g.week-f.start!==day||f.choices.length!==1)return
  const a=f.assets,military=f.route==='defense'
  const profile={military,aim:military?a.aim:intent(g),trust:military?a.trust:g.skills[4],
   human:a.human,state:military&&!a.company,rescue:a.mode==='rescue',archive:!!a.evidence,
   first:f.choices[0].id,open:tree.has(g,A.OPEN),safety:tree.has(g,A.SAFETY),
   challenger:!!f.firm,unemployed:g.unemployment>=15}
  f.testimony={page:0,aim:profile.aim,rounds:questions(profile)}
  g.queue.splice(g.queue[0]?.kind==='bridge'?1:0,0,{kind:'testimony'})
  publish(g)
 }
 function advance(g,k){
  const h=g.civil?.final?.testimony
  if(!h||k!==0||g.end||g.queue[0]?.kind!=='testimony')return false
  if(h.page+1<h.rounds.length){h.page++;publish(g)}
  else g.queue.shift()
  return true
 }
 return {day,open,advance}
}
if(typeof module!=='undefined')module.exports=IndependentHearing
