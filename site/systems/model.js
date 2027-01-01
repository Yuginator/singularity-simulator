// Pure rules shared by both sides of the race, the product market and forecasts.
// Capability indices are SKILL indices. Efficiency buys throughput, never intelligence.
const ModelRules=(()=>{
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const {PRODUCT:P}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const round=x=>Math.round(x*10)/10
 const thresholds=[[0,0],[30,15],[60,40],[90,75]]
 const total=s=>Math.round((s[0]+s[1]+s[2])*10)/10
 const score=s=>round(total(s)/3)
 const weakest=s=>Math.min(s[0],s[1],s[2])
 const stage=s=>thresholds.findLastIndex(([mean,min])=>total(s)>=3*mean&&weakest(s)>=min)
 function gaps(s,id){
  const [mean,min]=thresholds[id],keys=[0,1,2].filter(i=>s[i]<min)
  if(!keys.length&&total(s)<3*mean)keys.push(s.indexOf(weakest(s)))
  return keys
 }
 const benchmarks=id=>'综合智能 ≥'+thresholds[id][0]+' · 推理、感知、执行各 ≥'+thresholds[id][1]
 const weights={
  CHAT:[60,35,5],CODE:[70,10,20],TUTOR:[50,45,5],MEDICINE:[35,60,5],SCIENCE:[85,10,5],
  GOVERNMENT:[30,15,55],COMPANION:[15,80,5],ROBOTICS:[15,35,50],VR:[20,65,15],
  PARTNER:[25,65,10],FACTORY:[15,10,75],NEURAL:[35,50,15],DEFENSE:[20,30,50],
  ECONOMY:[30,10,60],LEGION:[20,30,50],HIVE:[40,45,15],MATRIX:[20,65,15],
  IMMORTALITY:[50,40,10],SPACE:[55,15,30],VIDEO:[15,80,5],CINEMA:[20,70,10],
  CHIP:[80,5,15],INFERENCE:[80,5,15],TRAINING:[80,5,15],FAB:[20,10,70],
  SECURITY:[20,50,30],ENERGY:[70,15,15],TRAINING_SCHOOL:[40,35,25],RESCUE:[25,35,40]
 }
 const byProduct=Object.fromEntries(Object.entries(weights).map(([name,w])=>[P[name],w]))
 const variants={[P.CHAT]:{2:[40,25,35]},[P.CODE]:{2:[45,5,50],3:[30,10,60],4:[40,15,45]}}
 const profile=(id,lv=1)=>variants[id]?.[lv]||byProduct[id]
 function quality(s,id,lv){
  const [a,b,c]=profile(id,lv)
  return round((s[0]*a+s[1]*b+s[2]*c)/100)
 }
 const seats=s=>s[2]>=100?Infinity:s[2]>=90?8:s[2]>=75?5:s[2]>=60?3:s[2]>=45?2:s[2]>=30?1:0
 const boost=s=>round(.12*s[0]+.001*s[0]**2)
 const fitWeights=[[70,20,10],[55,30,15],[35,50,15],[25,65,10],[50,20,30]]
 function fit(i,[research,engineering,,organization]){
  const [a,b,c]=fitWeights[i]
  return (a*research+b*engineering+c*organization)/100
 }
 function chance(s,i,bonus,pity=0){
  const base=83-.21*s[i]-.0034*s[i]**2
  return Math.min(98,Math.max(25,Math.round(base+Math.min(24,bonus)+s[0]*.08))+pity)
 }
 // A lead shifts the distribution, but neither the grade nor the exact gain is guaranteed.
 function result(rng,skill,gifted=false){
  const roll=rng(),top=.015+skill*.0006+(gifted?.08:0)
  const [low,high]=roll<top?[15,20]:roll<.22+skill*.004?[10,14]:roll<.74+skill*.002?[6,9]:[3,5]
  return low+Math.floor(rng()*(high-low+1))
 }
 const safetyCards=h=>h?Math.ceil(h*(1.3+.18*h)):0
 const throughput=(h,c,scale)=>Math.pow((h*.19+c*.085)/scale,.72)
 const duration=l=>15+Math.floor(l.skill/25)
 const recurring=f=>(f?.net||0)+(f?.training?.opening||0)+(f?.infrastructure||0)
 const hold=r=>(r.alignment??84)<80&&r.ethos?.active?.includes(IDEA.HUMAN_FIRST)
 const review=(alignment,reg)=>alignment<75||reg>=45
 const rewriteCost=5
 const demand=(level,self=false)=>Math.max(.8,Math.pow(2,(level-26)/15))*(self?1.35:1)
 const risk=a=>round(1+39*(1-a/100)**2)
 function safety(s,current,people,cards,quality,self){
  const level=score(s)
  const need=demand(level,self)
  const effective=Math.min(people,cards/(1.3+.18*people))*quality
  const base=Math.max(22,84-Math.max(0,level-16)*2)
  const stable=round(Math.min(100,base+(100-base)*(1-1/(1+3*(effective/need)**2))))
  const change=(stable-current)*(stable>=current?.05:.08)
  const next=Math.abs(change)<.05?stable:round(current+change)
  return {stable,next,change:round(next-current),risk:risk(current),need}
 }
 // Growth-weighted exposure: splitting an experiment or reloading cannot change check frequency.
 function exposure(firm,gain,alignment,rng){
  if(gain<=0)return
  const record=firm.safetyHistory??={points:0,weighted:0,checks:0,flags:0}
  let left=Math.round(gain*10)
  while(left>0){
   const n=Math.min(120-record.points,left)
   record.points+=n;record.weighted+=n*alignment;left-=n
   if(record.points===120){
    record.checks++
    if(rng()*100<risk(record.weighted/120))record.flags++
    record.points=record.weighted=0
   }
  }
 }
 return {recurring,throughput,duration,review,rewriteCost,thresholds,score,weakest,stage,gaps,benchmarks,quality,profile,seats,boost,fit,chance,result,safetyCards,hold,demand,safety,risk,exposure}
})()
if(typeof module!=='undefined')module.exports=ModelRules
