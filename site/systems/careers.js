// A wish is optional. Only a signed role commitment reserves a position.
function Careers({tree,founders,post,labCount,products,nonCommercial,modelRank,react,log,project,gate,title,limit,PRODUCT,commitments,pricing,reputation,step,discovered,milestones}){
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const goals={
  signature:['成名作','带队开发并主持一次新品发布',[5]],
  industry:['行业第一','带队经营 7 周，从对手手中夺得行业第一',[5,3]],
  fame:['独当一面','独立带队完成一版产品',[5,2]],
  profit:['扭亏为盈','接手亏损产品，带队至少半季并实现季度盈利',[5,3]],
  weak:['补齐短板','带队突破当前最弱的能力',[4,1]],
  project:['科研理想','带队完成想做的技术',[4]],
  model:['追上第一名','带队取得突破，让模型登上榜首',[4,1]],
  open:['知识共享','亲自取得研究突破，并公开模型权重',[2,4]],
  public:['免费课堂','负责私人导师，连续免费开放 4 周',[0,2]],
  safe:['安全第一','在下次智能晋级前，带领安全团队满 13 周',[0]],
  last:['让我做完这一版','在星核接手前完成当前版本',[0,5]],
  handoff:['交给星核','亲手完成一版产品，再交给星核负责',[1,5]]
 }
 const traits={'野心勃勃':'signature','开源支持者':'open','AI 安全主义者':'safe','人道主义者':'public','技术加速主义者':'handoff'}
 const fields=[['model','weak','open'],['project','signature','fame'],['profit','industry','signature'],['fame','profit','weak'],['safe','public','open']]
 function identity(g,k){
  const personId=personKey.id(g,k),specialty=g.candidates[k][5],tags=g.partners[k][3]
  const preferred=tags.find(t=>traits[t])
  const key=preferred?traits[preferred]:fields[specialty??personId%5][Math.floor(personId/7)%3]
  const style=personId%5===0?'forming':personId%3===0?'direct':'private'
  return {personId,key,style}
 }
 function record(g,k){
  const r=g.careers?.[k]
  return r&&Number.isInteger(r.job)&&personKey.matches(g,k,r)&&goals[r.key]?r:null
 }
 const commercial=i=>i>=labCount&&!nonCommercial(i-labCount)
 const market=(g,i)=>g.markets[products[i-labCount][1]]
 const first=m=>m.share>Math.max(...m.others)
 function target(g,k,key,hint){
  const i=hint??commitments.active(g,k)?.job??post(g,k)
  const labs=[0,1,2,3].filter(j=>g.skills[j]<100).sort((a,b)=>g.skills[a]-g.skills[b])
  const list=g.lines.flatMap((t,id)=>discovered(g,id)?[id+labCount]:[])
  const pick=choices=>choices.includes(i)?i:g.candidates[k][5]===1&&choices.includes(labCount+PRODUCT.CODE)?labCount+PRODUCT.CODE:choices.length?choices[personKey.id(g,k)%choices.length]:-1
  const ready=list.filter(j=>(!gate(g,j)||project(g,j).run)&&project(g,j).p<=.5)
  const sales=ready.filter(commercial)
  switch(key){
   case 'safe':return g.stage<3&&!gate(g,4)?4:-1
   case 'weak':return labs[0]??-1
   case 'model':return modelRank(g)>1?pick(labs):-1
   case 'open':return tree.has(g,IDEA.CLOSED)?-1:pick(labs)
   case 'public':return list.includes(PRODUCT.TUTOR+labCount)?PRODUCT.TUTOR+labCount:-1
   case 'project':return pick(ready)
   case 'profit':return pick((g.reports?.[0]?.lines||[]).filter(l=>l.net<0&&!nonCommercial(l.id)).map(l=>l.id+labCount))
   case 'industry':return pick(list.filter(j=>commercial(j)&&project(g,j).lv&&!first(market(g,j))))
   case 'handoff':return g.stage?pick(sales):-1
   case 'last':return g.rights[1]&&commercial(i)&&project(g,i).run&&project(g,i).p<=.5?i:-1
   case 'signature':return pick(sales.filter(j=>milestones[j-labCount].includes(project(g,j).lv+1)))
   default:return pick(sales)
  }
 }
 function disclose(g,k,key,reason,hint){
  if(record(g,k))return
  let job
  for(const choice of [key,'fame','weak','project','industry']){
   job=target(g,k,choice,hint)
   if(job>=0){key=choice;break}
  }
  if(job<0)return
  const r={key,job,personId:personKey.id(g,k),week:g.week,reason,stage:g.stage,work:0}
  if(job>=labCount)r.level=project(g,job).lv
  ;(g.careers??={})[k]=r
  if(reason!=='面试')note(g,k,r,false)
 }
 function description(r){
  const topic=r.key==='project'?step(r.job-labCount,r.level).name:title(r.job)
  return topic+' · '+goals[r.key][1]
 }
 function note(g,k,r,done){
  log(g,'目标',g.candidates[k][0]+(done?'完成了':'想要实现')+'「'+goals[r.key][0]+'」')
  ;(g.careerNews??={})[k]={personId:personKey.ref(r),done}
 }
 function finish(g,k,r){
  if(r.done)return
  r.done=g.week
  react(g,'achieved',[k],8)
  reputation.credit(g,k,r.job,5,'实现个人目标')
  note(g,k,r,true)
 }
 function work(g,k,i,share){
  const r=record(g,k)
  if(!r||r.done||r.job!==i)return
  if(!project(g,i).p)r.effort=0
  r.effort=(r.effort||0)+share
  r.work++
 }
 function delivery(g,k,i){
  const r=k>=0&&record(g,k)
  if(!r||r.done||r.job!==i||!(r.effort>=.5-1e-8))return
  if(r.level!=null&&r.level+1!==project(g,i).lv)return
  r.delivered=true
  if(['fame','project','weak','last','safe'].includes(r.key)||r.key==='model'&&modelRank(g)===1)finish(g,k,r)
 }
 function handoff(g,k,i){
  const r=record(g,k)
  if(r?.key!=='handoff'||r.done||r.job!==i||!r.delivered)return false
  finish(g,k,r)
  return true
 }
 function canPledge(g,k){
  const r=record(g,k)
  return !!(r&&!r.done&&!r.pledged&&!r.delivered&&project(g,r.job).p<=.5&&post(g,k)===r.job&&project(g,r.job).run&&
   !commitments.active(g,k)&&commitments.owner(g,r.job)==null&&!g.end&&!g.queue.length)
 }
 function pledge(g,k){
  if(!canPledge(g,k))return false
  const r=record(g,k)
  if(!commitments.issue(g,k,r.job,'goal'))return false
  r.pledged=true
  return true
 }
 function weekly(g){
  const w=g.week-1,q=g.reports?.[0]?.week===w?g.reports[0]:null
  for(const k of founders(g)){
   const age=g.week-(g.morale[k].joined||1)
   if(age<1)continue
   const i=post(g,k),t=i>=0&&project(g,i)
   let r=record(g,k)
   if(!r){
    const {key,style}=identity(g,k)
    const takeover=g.rights[1]&&commercial(i)&&t.run&&t.p<=.5
    const topic=takeover?(key==='handoff'?'handoff':'last'):style==='forming'&&g.unemployment>=7?'public':key
    const reason=takeover?'星核获准接管团队':topic==='public'&&g.unemployment>=7?'失业率上升':
     t&&t.run&&age>=2?'一起工作':q&&t?'查看季报':age>=13?'入职满一季':''
    if(!reason)continue
    disclose(g,k,topic,reason)
    r=record(g,k)
   }
   if(!r||r.done)continue
   const on=i===r.job
   const live=on&&commercial(i)&&t.lv>0
   if(live)r.weeks=(r.weeks||0)+1
   if(r.key==='public')r.free=live&&pricing.tier(t)===0?(r.free||0)+1:0
   const launch=g.lines[r.job-labCount]?.premiere
   if(r.key==='public'&&r.free>=4||
      r.key==='industry'&&live&&r.weeks>=7&&first(market(g,i))||
      r.key==='profit'&&q?.lines.some(l=>l.id===r.job-labCount&&l.net>0&&l.owner?.k===k&&l.owner.weeks>=7)||
      r.key==='signature'&&r.delivered&&launch?.host.k===k&&personKey.ref(launch.host)===personKey.ref(r)&&launch.level===r.level+1&&launch.start>=r.week||
      r.key==='open'&&r.delivered&&tree.has(g,IDEA.OPEN))finish(g,k,r)
   // Retire a missed opportunity quietly. It must not attach to a later version.
   if(!r.done&&(r.key==='safe'&&g.stage>r.stage||
      !r.delivered&&r.level!=null&&project(g,r.job).lv>r.level&&['project','signature','fame','last','handoff'].includes(r.key))){
    delete g.careers[k]
    if(g.careerNews)delete g.careerNews[k]
   }
  }
 }
 return {goals,identity,record,disclose,weekly,work,delivery,handoff,canPledge,pledge,description,target}
}
if(typeof module!=='undefined')module.exports=Careers
