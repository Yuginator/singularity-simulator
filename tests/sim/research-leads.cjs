// One independent staffing policy per game. Never let a queued event cause
// a second transfer in the same week. Use real hiring costs and vacancies.
const D=require('../../site/genesis.js')
const policies=['fixed','rotate','strategic','team']
function staffing(policy){
 if(!policies.includes(policy))throw Error('Unknown staffing policy '+policy)
 const stats={handovers:0,hires:0,ledWeeks:0,idleWeeks:0}
 let last,founder
 function manage(g){
  if(last===g.week)return
  last=g.week
  founder??=g.labs[0].lead
  if(policy==='team'){
   for(const i of [1,2,3]){
    if(g.labs[i].lead!==-1||g.skills[i]>=100)continue
    const fit=k=>D.model.fit(i,g.candidates[k][1])
    const k=D.available(g).filter(k=>!D.hireBlock(g,k)).sort((a,b)=>fit(b)-fit(a))[0]
    if(k!=null&&D.assign(g,i,k))stats.hires++
   }
   return
  }
  const from=g.labs.findIndex(t=>t.lead===founder)
  if(founder<0||from<0)return
  let to=from
  if(policy==='rotate'&&g.week%8===0&&from<2)to=1-from
  if(policy==='strategic'&&g.skills[from]>=90){
   const min=D.model.weakest(g.skills)
   if(min<90)to=g.skills.indexOf(min)
  }
  if(to!==from&&g.labs[to].lead===-1&&D.move(g,to,founder))stats.handovers++
 }
 function settle(g,load){
  for(const t of g.labs.slice(0,4))if(t.lead>=0){
   if(t.run&&load.pace>0)stats.ledWeeks++
   else stats.idleWeeks++
  }
 }
 return {manage,settle,stats}
}
module.exports={policies,staffing}
