// Compile the graph once. Strategies name destinations, never a second copy of the edges.
const ResearchPlanner=(()=>{
 const {owner,products,paths,stageFor,world}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const routes=new Map(),visiting=new Set()
 function ancestors(key){
  if(routes.has(key))return routes.get(key)
  if(visiting.has(key)||!owner[key])throw Error('Invalid research dependency: '+key)
  visiting.add(key)
  const node=owner[key],path=[...new Set(node.deps.flatMap(ancestors)),node]
  visiting.delete(key)
  routes.set(key,path)
  return path
 }
 Object.keys(owner).forEach(ancestors)
 function requirements(p){
  const primary=products[p.id][2]
  return p.k?[[primary,p.skill]]:[...paths[p.id],[primary,p.skill]]
 }
 // A frontier contains every independent next step, including parallel branches.
 function plan(goals,level,skills,needs=requirements,skip=()=>false){
  const done=p=>level(p.id)>p.k
  const seen=new Set(),front=[]
  for(const goal of goals){
   if(world(owner[goal].id)||done(owner[goal]))continue
   const path=routes.get(goal)
   if(path.some(p=>!done(p)&&skip(p)))continue
   for(const p of path){
    if(seen.has(p)||done(p)||!p.deps.every(key=>done(owner[key])))continue
    seen.add(p)
    const gaps=new Set()
    for(const [key,n] of needs(p))if(skills[key]<n)gaps.add(key)
    const floor=30*stageFor(p.id,p.k)
    for(let j=0;j<4;j++)if(skills[j]<floor)gaps.add(j)
    front.push({goal,node:p,gaps:[...gaps]})
   }
  }
  return {front}
 }
 function blocked(key,level,skip){
  return routes.get(key)?.find(p=>level(p.id)<=p.k&&skip(p))
 }
 return {plan,blocked}
})()
if(typeof module!=='undefined')module.exports=ResearchPlanner
