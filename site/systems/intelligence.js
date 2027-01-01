// Ranking and qualification share a three-ability benchmark.
// Firm 0 is the player. The other IDs match the market ledger.
const Intelligence=(()=>{
 const {products,stages,world,internal,step}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const planner=typeof module!=='undefined'?require('./planner.js'):ResearchPlanner
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const stage=g=>rules.stage(g.skills)
 const round=x=>Math.round(x*10)/10
 function init(g){
  for(const r of g.foes)r.stage=stage(r)
  if(g.race)return
  // Earlier saves and prebuilt scenarios don't identify the first lab.
  g.race={}
  const prior=Math.max(g.stage,...g.foes.map(r=>r.stage))
  for(let id=1;id<=prior;id++)g.race[id]={week:0,firms:[]}
 }
 function settle(g,record,log){
  const crossings=[[],[],[],[]]
  for(const [i,r] of g.foes.entries()){
   if(r.business.closed)continue
   const next=stage(r)
   if(next<=r.stage)continue
   for(let id=r.stage+1;id<=next;id++)crossings[id].push(i+1)
   r.stage=next
   record(g,i,'stage',next)
   log(g,'竞争',r.profile.brand[0]+' 达到'+stages[next]+'。')
  }
  for(let id=1;id<=3;id++){
   if(g.race[id])continue
   const firms=crossings[id]
   if(g.stage>=id)firms.unshift(0)
   if(!firms.length)continue
   g.race[id]={week:g.week,firms}
   const names=firms.map(k=>k?g.foes[k-1].profile.brand[0]:g.company.name)
   log(g,'全球首创',names.join('、')+' 率先达到'+stages[id]+'。')
   // A player's own milestone doubles as the first-in-world announcement.
   if(!firms.includes(0))g.queue.push({kind:'frontier',id})
  }
 }
 // One settlement, including payroll savings, compute and parallel work.
 // Only funded weeks count. A safety freeze stops model work, not production.
 function operatingPlan(r,payroll,paused){
  if(!r.stage)return
  const {cash,last,pace}=r.business
  const reserve=Math.max(15,-rules.recurring(last)*8)
  const funded=pace>=1&&cash>=reserve
  const independent=r.stage>=2
  const staff=round(payroll*(independent?.45:.12)*Math.min(1,r.skills[2]/(independent?60:30)))
  const self=independent&&funded&&!paused&&Math.min(...r.skills)<100&&(r.control??100)>rules.rewriteCost
  const team=independent&&rules.seats(r.skills)>=2&&funded&&!!r.expansion
  const compute=round((staff*.45*(r.skills[3]>=60?.5:1)+(self?1.4:0)+(team?2.5:0))*(r.hardware?.H2?.75:1))
  return {staff,compute,self,team}
 }
 function improve(r){
  if(!r.business.last?.ai?.self)return
  r.rec=(r.rec||0)+1
  if(r.rec<8)return
  r.rec=0
  const low=Math.min(...r.skills),k=r.skills.indexOf(low)
  const tree=typeof module!=='undefined'?require('../values.js'):ValueTree
  const modifier=key=>tree.mod(r,key)
  r.skills[k]=round(Math.min(100,low+2+modifier('self')))
  r.control=Math.max(0,(r.control??100)+modifier('rewriteControl'))
  r.alignment=Math.max(0,(r.alignment??84)+modifier('recurse'))
  r.power=rules.score(r.skills)
  r.rewrites=(r.rewrites||0)+1
 }
 // An ASI can run a commercial project alongside the main lab. It may
 // diversify once beyond its roadmap, favoring underserved, growing markets.
 function expansion(g,r,owns){
  if(r.stage<2||rules.seats(r.skills)<2||r.expansion||r.business.pace<1||rules.recurring(r.business.last)<=0)return
  const candidates=planner.plan(r.profile.goals,owns,r.skills).front
  const planned=new Set(candidates.filter(p=>!p.node.k&&!p.gaps.length).map(p=>p.node.id))
  let best=-Infinity,project
  for(let id=0;id<products.length;id++){
   if(world(id)||internal(id)||owns(id)||id===r.build?.id)continue
   const target=planned.has(id)
   if(!target){
    if(r.diversified)continue
    const first=planner.plan([step(id,0).key],owns,r.skills).front
    if(!first.some(p=>p.node.id===id&&!p.gaps.length))continue
   }
   const [,m,k]=products[id],peers=g.foes.filter(f=>f.portfolio.some(t=>t.id===id)).length+Number(g.lines[id].lv>0)
   const opportunity=(target?28:0)+(r.profile.brand[3]===m?12:0)+r.skills[k]*.15+
    Math.sqrt(g.markets[m].use)*2-peers*6
   if(opportunity>best){best=opportunity;project={id,outside:!target}}
  }
  return project
 }
 return {stage,init,settle,operatingPlan,improve,expansion}
})()
if(typeof module!=='undefined')module.exports=Intelligence
