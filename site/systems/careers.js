// Direction is the candidate's answer to "what should this company build?"
// Roots refer to the three pairs in the company value tree.
function Careers({tree,founders,post,labCount,products,modelRank,react,log}){
 const goals={
  model:['世界第一','带队研究时，模型登上全球榜首',0,[4,1]],
  singularity:['见证奇点','和公司一起走到奇点',0,[1,4]],
  signature:['传世之作','亲自发布一款现象级产品',1,[5]],
  industry:['行业第一','负责的产品占据过半市场',1,[5,3]],
  profit:['商业帝国','带队至少半季，拿下产品季度利润第一',3,[5,3]],
  fame:['行业传奇','个人声望达到 95',1,[5,2]],
  giant:['缔造巨头','见证公司晋升科技巨头',3,[3,5]],
  safe:['人类至上','实现 ASI，对齐度和人类控制权都达到 90%',2,[0]],
  open:['技术共享','公司公开模型，走完开源路线',0,[2,4]],
  public:['共同繁荣','实现 ASI，失业率不超过 6%，公众支持达到 70%',2,[0,2]]
 }
 const traits={'野心勃勃':'fame','开源支持者':'open','AI 安全主义者':'safe','人道主义者':'public','技术加速主义者':'singularity'}
 const fields=[['model','singularity','open'],['signature','industry','fame'],['profit','industry','giant'],['giant','profit','model'],['safe','public','open']]
 function identity(g,k){
  const [,,,,face,specialty]=g.candidates[k],tags=g.partners[k][3]
  const preferred=tags.find(t=>traits[t])
  const key=preferred?traits[preferred]:fields[specialty??face%5][Math.floor(face/7)%3]
  // Some have an opinion immediately. Others prefer to keep it private
  // or find a direction after experiencing a company milestone.
  const style=face%5===0?'forming':face%3===0?'direct':'private'
  return {face,key,style}
 }
 function record(g,k){
  const r=g.careers?.[k]
  return r&&r.face===g.candidates[k]?.[4]?r:null
 }
 function disclose(g,k,key,reason){
  if(record(g,k))return
  const r={key,face:g.candidates[k][4],week:g.week,reason}
  ;(g.careers??={})[k]=r
  if(reason!=='面试')note(g,k,r,false)
 }
 function note(g,k,r,done){
  const name=g.candidates[k][0],goal=goals[r.key][0]
  log(g,'目标',name+(done?'完成了个人目标':'想要实现')+'「'+goal+'」')
  // Single, non-blocking personal message. The profile retains the full history.
  ;(g.careerNews??={})[k]={face:r.face,done}
 }
 function weekly(g){
  const w=g.week-1,q=g.reports?.[0]?.week===w?g.reports[0]:null
  const rank=modelRank(g),open=tree.active(g).includes(10)
  for(const k of founders(g)){
   const age=g.week-(g.morale[k].joined||1)
   if(age<1)continue
   const i=post(g,k),lab=i>=0&&i<labCount,t=i>=labCount?g.lines[i-labCount]:null
   const market=t?.lv?g.markets[products[i-labCount][1]]:null
   const review=g.lines.find(l=>l.lastPremiere?.week===w&&l.lastPremiere.host.k===k)?.lastPremiere
   const experiment=lab&&g.bulletins?.some(b=>b.week===w&&b.i===i&&!b.failed)
   const release=g.lines.some(l=>l.premiere?.host.k===k&&l.premiere.start===w)
   const achieved={
    model:experiment&&rank===1,singularity:g.stage===3,signature:review?.grade===5,
    industry:market?.share>50,profit:q?.lines.some(l=>l.top&&l.owner?.k===k&&l.owner.weeks>=7),
    fame:g.candidates[k][1][4]>=95,giant:g.company.tier>=2,safe:g.stage>=2&&g.skills[4]>=90&&g.control>=90,
    open,public:g.stage>=2&&g.unemployment<=6&&g.support>=70
   }
   let r=record(g,k)
   if(!r){
    const {key,style}=identity(g,k)
    const events={
     model:experiment&&'实验结束',singularity:g.stage&&'通用智能诞生',signature:review&&'发布成绩公布',
     industry:market&&age>=4&&'同行竞争',profit:q&&t&&'查看季报',fame:(release||review)&&'新品发布',
     giant:q&&'查看季报',safe:g.rights.some(Boolean)&&'AI 获得授权',open:tree.active(g).some(id=>id===2||id===3)&&'讨论开源',
     public:g.unemployment>=7&&'失业率上升'
    }
    const formed=style==='forming'
    const target=formed?(review?'signature':experiment?'model':g.unemployment>=7?'public':q&&t?'profit':key):key
    const reason=events[target]||(!formed&&achieved[target]?'共同经历':age>=13?'入职满一季':'')
    if(!reason)continue
    disclose(g,k,target,reason)
    r=record(g,k)
   }
   if(!r.done&&achieved[r.key]){
    r.done=w
    react(g,'achieved',[k],8)
    note(g,k,r,true)
   }
  }
 }
 return {goals,identity,record,disclose,weekly}
}
if(typeof module!=='undefined')module.exports=Careers
