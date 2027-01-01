// Hardware is internal infrastructure. It never enters a product market.
const Hardware=(()=>{
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const {productBudget,owner,internal,step}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const buildCost=key=>{
  const l=productBudget(owner[key].id,0)
  return l.fee+l.weekly*l.weeks
 }
 // In the macro simulation, the supplier's margin is part of the running
 // compute bill. In-house supply replaces only that portion, never all usage.
 const margin=.08
 function rivalGoal(r,i){
  const {last:f,cash,closed,pace}=r.business
  if(closed||!f||pace<1||rules.recurring(f)<=0||r.power<35)return
  const h=r.hardware||{}
  const ideas=r.ethos.active
  const preferred=ideas.includes(IDEA.LABS)?'H3':ideas.includes(IDEA.USERS)?'H2':null
  const order=r.profile.hardware
  for(const key of preferred?[preferred,...order.filter(k=>k!==preferred)]:order){
   if(h[key])continue
   const design=h.H1?0:buildCost('H1')
   const cost=buildCost(key)+design
   // Conservative firms require a longer operating reserve. Large fabs
   // need sustained industrial demand and cash to finish construction.
   const spare=cash-(f.cost-(f.training?.opening||0))*(ideas.includes(IDEA.SAFETY)?18:10)
   if(spare<cost||key==='H4'&&(r.power<55||f.usage<(ideas.includes(IDEA.PRODUCT)?8500:11000)))continue
   const saving=key==='H4'?f.usage*margin-4.8:key==='H2'?f.usage*.25:(f.research-(f.training?.opening||0))*.2
   if(saving*(key==='H3'?180:52)>cost)return key
  }
 }
 function rivalBill(r,usage,research){
  const h=r.hardware||{},job=r.build
  if(h.H2)usage*=.75
  if(h.H3)research*=.8
  let fab=0,investment=0,work=0
  if(h.H4&&usage*margin>4.8){
   fab=4.8
   usage*=1-margin
  }
  if(job&&internal(job.id)){
   const l=productBudget(job.id,0)
   work=Math.min(job.left,r.business.pace)
   investment=work*(l.weekly+l.fee/l.weeks)
  }
  return {usage,research,investment,fab,work}
 }
 const level=(r,id)=>internal(id)?Number(!!r.hardware?.[step(id,0).key]):r.portfolio.find(t=>t.id===id)?.lv||0
 // A fab is a commitment. Count confirmed orders, not spare cards that
 // the scheduler can always pour into a running experiment.
 function starGoal(g,f,focus,groupPrice,devRate){
  const {cash,reserve}=g.plan
  const done=k=>g.lines[owner[k].id].lv
  const budget=g.cash-cash
  if(budget<buildCost('H1')||rules.recurring(f)<=0)return
  const design=done('H1')?0:buildCost('H1')
  const usage=f.outputs.reduce((n,o)=>n+o.inference,0)
  const recent=(g.plan.batches||[]).filter(([w])=>w>g.week-13)
  const volumes=recent.reduce((n,[,count])=>n+count,0)
  const needed=f.load.demand>(f.load.total??g.cards)*(.8-reserve/100)
  // Five years at the last quarter's buying rate. Rush orders cost
  // more than contract deliveries. Limit savings by current industry prices.
  const plant=productBudget(owner.H4.id,0)
  const cost=plant.fee+plant.weeks*devRate+design
  const average=recent.reduce((n,[,,paid])=>n+paid,0)/(volumes||1)
  const unit=Math.min(average,groupPrice/.65/4)
  const savings=Math.min(12*52,4*volumes)*5*(unit-.4)
  const pipeline=g.skills.slice(0,4).filter(v=>v<90).length>=2||g.lines.filter(t=>t.wait&&!t.manual).length>=2
  if(!done('H4')&&pipeline&&budget>cost&&
     (g.plan.fabUntil>=g.week||needed&&recent.length>=3&&savings>cost))return 'H4'
  const inference=!done('H2')&&usage*.25*52>buildCost('H2')+design
  const training=!done('H3')&&g.skills.slice(0,4).some(v=>v<90)&&
   (f.load.lab>=20||g.rights[0])
  if(budget>=buildCost('H2')+design){
   if(training&&focus===0)return 'H3'
   if(inference)return 'H2'
   if(training)return 'H3'
  }
  if(!done('H1')&&volumes>=60)return 'H1'
 }
 return {rivalGoal,rivalBill,level,starGoal}
})()
if(typeof module!=='undefined')module.exports=Hardware
