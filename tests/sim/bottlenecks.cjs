// Matched ASI scenarios. Starting lines have a queued next step but lack a whole branch.
// Give the scheduler a finite runway and no purchasing power. Measure completion, not victory.
const D=require(process.cwd()+'/site/genesis.js'),assert=require('node:assert/strict')
const samples=Number(process.argv[2]||30)
for(const key of ['X9','X10','X14']){
 const goal=D.owner[key],weeks=[]
 let first=0
 for(let n=0;n<samples;n++){
  const g=D.fresh(500+n)
  Object.assign(g,{skills:[80,80,80,80,92],stage:2,cash:800000,cards:36+n%8,people:10})
  const own=k=>{
   const p=D.owner[k],t=g.lines[p.id]
   if(t.lv>p.k)return
   p.deps.forEach(own)
   t.lv=p.k+1
  }
  own(goal.deps[0])
  if(D.robots(g))g.people=0
  const t=g.lines[goal.id]
  Object.assign(t,{wait:true,managed:true,h:9,c:22})
  D.discover(g,true)
  const before=g.lines.map(t=>t.lv)
  assert.ok(D.setPlan(g,[3],100,0,n%3))
  for(let i=0;i<150&&!g.end&&t.lv<=goal.k;i++){
   while(g.queue.length)assert.ok([0,1,2,3].some(j=>D.choose(g,j)))
   if(g.end)break
   assert.ok(D.tick(g))
   for(const [id,s] of g.lines.entries())if(s.run||s.lv>before[id]){
    assert.ok(!D.isWorld(id))
    assert.equal(D.missingProjects(g,id,s.run?s.lv:s.lv-1).length,0)
   }
   if(!i){
    const firstJob=g.plan.history.findLast(([,text])=>text.startsWith('启动'))?.[1]||''
    const branch=key==='X10'?[3,8]:key==='X14'?[10]:[1,7]
    if(branch.some(id=>firstJob.startsWith('启动'+D.step(id,0).name+' ·')||firstJob.startsWith('启动'+D.title(D.productJob(id))+' ·')))first++
   }
  }
  if(t.lv>goal.k)weeks.push(g.week-1)
 }
 console.log(key,{samples,first,completed:weeks.length,mean:weeks.length?Math.round(weeks.reduce((x,y)=>x+y)/weeks.length):null})
}
