// One funded batch per rival. Its teams share an outcome and split the gain.
// Freeze staffing and the price tier at launch, just as a player lab does.
const RivalResearch=(()=>{
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const {scales}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const round=n=>Math.round(n*10)/10
 function batch(r,teams){
  const tier=scales.findLastIndex(t=>t.skill<=r.power)
  const l=scales[tier],chip=!!r.hardware?.H3
  const weeks=rules.duration(l)
  // Research-led firms pay for additional staff instead of a free speed multiplier.
  const hires=r.ethos.active.includes(IDEA.RESEARCH)?3:2
  const slots=Math.ceil(l.scale*hires),gpus=Math.max(l.c,Math.ceil(l.scale*4))
  const cards=teams*(gpus-(chip?l.c-Math.round(l.c*.7):0))
  return {teams,tier,weeks,cards,jobs:teams*slots,pace:rules.throughput(slots,gpus,l.scale),weekly:teams*l.weekly*(chip?.8:1)}
 }
 const blocked=(r,rate)=>r.business.closed?'closed':r.skills.every(v=>v>=100)?'full':rules.hold(r)?'safety':!rate?'budget':''
 function quote(r,rate,rent,margin){
  const b=r.business
  const reason=blocked(r,rate)
  if(reason)return {reason,rate:0,cost:0,opening:0}
  const expand=b.pace>=1&&r.stage>0
  const count=r.training?.teams??(expand?2:1)
  for(let n=count;n>0;n--){
   const plan=r.training||batch(r,n)
   const opening=r.training?0:plan.teams*scales[plan.tier].fee
   const recurring=round(plan.weekly+plan.cards*rent+plan.jobs*.46)
   // A new batch needs four weeks of liquidity. A paid batch may resume
   // without paying twice, even if only one more week can be funded.
   if(b.cash-opening<Math.max(0,recurring-margin)*(r.training?1:4)){
    if(r.training)break
    continue
   }
   return {plan,rate,opening,cost:round(opening+recurring)}
  }
  return {reason:'cash',rate:0,cost:0,opening:0}
 }
 function outlook(g,r,rate){
  const last=r.business.last?.training
  const reason=blocked(r,rate)||(['cash','supply'].includes(last?.reason)?last.reason:'')
  const plan=r.training||batch(r,1)
  const left=Math.max(.01,r.next-g.week+1)
  return {reason,percent:r.training?Math.max(0,Math.min(99,Math.floor(100*(1-left/plan.weeks)))):0,
   weeks:reason?null:Math.ceil(left/(last?.rate||rate)-1e-9),plan:r.training}
 }
 return {batch,quote,outlook}
})()
if(typeof module!=='undefined')module.exports=RivalResearch
