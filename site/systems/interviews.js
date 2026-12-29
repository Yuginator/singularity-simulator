// Candidate preferences are derived without consuming a simulation roll.
// A commitment lives on the employment record, never on a reusable roster slot.
function Interviews({labCount, project, title, gate, hireBlock, hire, assign, spend, log, react, portfolio}) {
 const weeks=13, work=4, extension=6, reward=12
 const active=(g,k)=>g.morale[k]?.promise?.status==='active'?g.morale[k].promise:null
 const owner=(g,i)=>g.team.find(k=>active(g,k)?.job===i)
 function offer(g,k){
  const candidate=g.candidates[k]
  if(!candidate||g.team.includes(k))return null
  const [,stats,,,face,specialty]=candidate
  const [,fee,,traits]=g.partners[k]
  const ambitious=traits.includes('野心勃勃')
  const works=portfolio(g,k)?.works||{}
  const prior=Object.keys(works).map(Number).filter(id=>!gate(g,labCount+id))
   .sort((a,b)=>works[b]-works[a])[0]
  if(prior==null&&stats[4]<70&&!ambitious&&face%3!==0)return null
  const lab=prior==null&&(specialty===0||specialty===3||specialty===4)
  const options=lab?g.labs.map((_,i)=>i):g.lines.map((_,id)=>id+labCount)
  const choices=options.filter(i=>!gate(g,i))
  if(!choices.length)return null
  const favorite=lab?(traits.includes('AI 安全主义者')?4:specialty===3?3:null):null
  const job=prior!=null?labCount+prior:choices.includes(favorite)?favorite:choices[face%choices.length]
  const conflict=owner(g,job)
  return {job,returning:prior!=null,fee,flex:fee+Math.ceil(fee*(ambitious?1:.5)),conflict,
   penalty:ambitious?50:40,delay:traits.includes('忠诚')?4:8}
 }
 // A project-specific hire retains the requested post. Board hires may take
 // a vacant promised post, but never silently displace an incumbent.
 function placement(g,entry,deal,commit){
  return entry>=0?entry:commit&&project(g,deal.job).lead===-1?deal.job:-1
 }
 function sign(g,k,entry,commit){
  const deal=offer(g,k)
  if(g.queue.length||g.end||!deal||hireBlock(g,k)||typeof commit!=='boolean'||
   !Number.isInteger(entry)||entry< -1||(commit?deal.conflict!=null:g.cash<deal.flex))return false
  const job=placement(g,entry,deal,commit)
  const hired=job>=0?assign(g,job,k):hire(g,k)
  if(!hired)return false
  if(!commit){
   spend(g,deal.flex-deal.fee)
   log(g,'团队',g.candidates[k][0]+'接受自由调岗，签约费 '+deal.flex+' 万。')
   return true
  }
  const p=g.morale[k].promise={job:deal.job,progress:0,due:g.week+weeks-1,status:'active',
   penalty:deal.penalty,delay:deal.delay}
  log(g,'承诺','答应让'+g.candidates[k][0]+'带队做'+title(p.job)+'，期限到第 '+p.due+' 周。')
  return true
 }
 function finish(g,k,p,kept){
  p.status=kept?'kept':'broken'
  const before=g.morale[k].value
  react(g,kept?'kept':'broken',[k],kept?reward:-p.penalty)
  const change=g.morale[k].value-before
  log(g,'承诺',g.candidates[k][0]+' · '+title(p.job)+(kept?'已兑现':'已失约')+' · 满意度 '+(change>0?'+':'')+change)
  if(!kept)g.morale[k].talk=g.week
 }
 // Called only after actual project progress, including the last week of
 // a short experiment. A failed experiment still counts as a chance to lead.
 function worked(g,i,leader,completed){
  const p=active(g,leader)
  if(!p||p.job!==i)return
  p.progress++
  if(completed||p.progress>=work)finish(g,leader,p,true)
 }
 function deadlines(g){
  for(const k of g.team){
   const p=active(g,k)
   if(!p||g.week<p.due)continue
   if(p.extended)finish(g,k,p,false)
   else g.queue.push({kind:'promise',id:k})
  }
 }
 function decide(g,k,choice){
  const p=active(g,k)
  if(!p||p.extended||g.week<=p.due||![0,1].includes(choice))return false
  if(choice===1)finish(g,k,p,false)
  else{
   p.extended=true
   p.due=g.week+extension-1
   react(g,'delayed',[k],-p.delay)
   log(g,'承诺',g.candidates[k][0]+'同意再等 '+extension+' 周 · '+title(p.job))
  }
  return true
 }
 return {weeks,work,extension,reward,active,owner,offer,placement,sign,worked,deadlines,decide}
}
if(typeof module!=='undefined')module.exports=Interviews
