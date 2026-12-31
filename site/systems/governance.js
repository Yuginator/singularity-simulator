// A seat belongs to a person. An investment and its covenants belong to the fund.
// Unvested shares stay with the founder and carry no separate votes.
function Governance({funds,investor,tree,log,sum}){
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const grants=g=>g.capital.grants||[]
 const ownership=g=>1-sum(g.capital.stakes.map(s=>s.share))-sum(grants(g).map(s=>s.share))
 const reservedEquity=g=>sum(grants(g).map(s=>s.total-s.share))
 const terms={
  safety:'对齐度 ≥90% 才能授权自我改进',
  human:'人事任免须由人类负责',
  jobs:'失业率 >10% 时不得优先使用 AI 或全面自动化',
  private:'不得改为开源',
  public:'不得改为闭源',
  strategic:'不得新增或续签对外模型授权'
 }
 function condition(g,key,topic){
  switch(key){
   case 'safety':return topic==='self'&&g.skills[4]<90
   case 'human':return topic==='staff'||topic===17
   case 'jobs':return (topic==='automation'||topic===23)&&g.unemployment>10
   case 'private':return topic===2
   case 'public':return topic===3
   case 'strategic':return topic==='sell'
   default:return false
  }
 }
 function binding(g,topic){
  const s=[...g.capital.stakes,g.capital.pending].find(s=>s?.term&&condition(g,s.term,topic))
  return s?funds[s.firm][0]+' · '+terms[s.term]:''
 }
 function conflict(g,term){
  return term==='private'&&(tree.has(g,IDEA.OPEN)||g.capital.stakes.some(s=>s.term==='public'))||
   term==='public'&&(tree.has(g,IDEA.CLOSED)||g.capital.stakes.some(s=>s.term==='private'))||
   term==='human'&&(g.rights[1]||tree.has(g,IDEA.MERIT))||term==='safety'&&g.rights[0]&&g.skills[4]<90||
   term==='jobs'&&(g.aiFirst||tree.has(g,IDEA.AUTOMATION))&&g.unemployment>10
 }
 const strategic=id=>[9,13,IDEA.AUTO_DEFENSE,17,23,IDEA.AUTONOMOUS].includes(id)
 function director(g,k,topic,term){
  const s=investor(g,k),tags=g.partners[k][3],m=g.morale[k].value
  const name=g.candidates[k][0]+(s?' · '+funds[s.firm][0]:'')
  const say=(yes,rule)=>({k,name,yes,rule})
  const has=t=>tags.includes(t)
  if(topic==='fund'){
   if(m<30)return say(false,'不信任管理层')
   if(g.cash>=0&&has('开源支持者')&&term==='private')return say(false,'反对承诺闭源')
   if(g.cash<0)return say(true,'先保住公司')
   if(term==='strategic'&&(has('开源支持者')||has('商业奇才'))&&g.foes.some(r=>r.deal?.kind==='sell'))return say(false,'不愿放弃模型续约收入')
   if(term==='human'&&has('技术加速主义者'))return say(false,'希望保留 AI 任免权')
   return has('野心勃勃')&&m<70?say(false,'担心新股东干预经营，满意度需 ≥70'):say(true,'支持引入资金')
  }
  if(s&&!funds[s.firm][6](g))return say(false,funds[s.firm][5])
  if(typeof topic==='number'){
   const o=tree.opinion(g,k,topic)
   if(o.sign)return say(o.sign>0,o.trait||'个人理念')
  }
  if(topic==='self'&&has('技术加速主义者'))return say(true,'希望加快研发')
  if(has('AI 安全主义者')&&g.skills[4]<90)return say(false,'要求对齐度 ≥90%')
  if((topic==='staff'||topic==='automation')&&has('人道主义者')&&g.unemployment>8)return say(false,'失业率需 ≤8%')
  if(m<50)return say(false,'满意度 <50')
  return say(true,s?'符合机构要求':'信任管理层')
 }
 function boardVote(g,topic,term){
  // No signing a supporter, voting, then dismissing them on the same turn.
  const votes=g.team.filter(k=>investor(g,k)||g.week-(g.morale[k].joined??0)>=4).map(k=>director(g,k,topic,term))
  const support=1+votes.filter(v=>v.yes).length,total=1+votes.length
  const block=binding(g,topic)||(support*2<=total?'董事会未过半':'')
  return {votes,support,total,passed:!block,block}
 }
 function shareholderVote(g,major=false,exclude=-1){
  const votes=g.capital.stakes.map(s=>{
   const [name,,,,,rule,test]=funds[s.firm]
   return {name,rule,share:s.share,yes:test(g)}
  })
  for(const s of grants(g))if(s.share>0){
   const active=g.team.includes(s.k)
   votes.push({name:g.candidates[s.k][0],rule:active?'满意度 ≥60 且不涉及本人':'已离职，保留股份并弃权',share:s.share,
    yes:active&&s.k!==exclude&&g.morale[s.k].value>=60})
  }
  const support=ownership(g)+sum(votes.filter(v=>v.yes).map(v=>v.share))
  return {votes,support,major,passed:major?support>=2/3-1e-10:support>.5+1e-10}
 }
 function ideaBlock(g,id){
  if(binding(g,id))return binding(g,id)
  if(!strategic(id))return ''
  const vote=boardVote(g,id)
  if(vote.block)return vote.block
  return id===17&&!shareholderVote(g,true).passed?'股东支持不足 ⅔':''
 }
 function grant(g,k,total){
  if(!total)return
  ;(g.capital.grants??=[]).push({k,week:g.week,total,share:0,premium:0})
  log(g,'股权',g.candidates[k][0]+' 获授 '+ +(total*100).toFixed(2)+'% 股份，满半年开始归属。')
 }
 function vest(g){
  for(const s of grants(g)){
   if(s.total===s.share)continue
   const q=Math.min(8,Math.floor((g.week-s.week)/13))
   if(q<2)continue
   const next=s.total*q/8
   if(next-s.share<1e-10)continue
   s.share=next
   log(g,'股权',g.candidates[s.k][0]+' 现持有 '+ +(next*100).toFixed(2)+'% 股份。')
  }
 }
 function exit(g,k){
  const s=grants(g).find(s=>s.k===k)
  if(!s)return
  s.total=s.share
  if(!s.share)g.capital.grants=grants(g).filter(t=>t!==s)
 }
 return {grants,ownership,reservedEquity,terms,binding,conflict,strategic,boardVote,shareholderVote,ideaBlock,grant,vest,exit}
}
if(typeof module!=='undefined')module.exports=Governance
