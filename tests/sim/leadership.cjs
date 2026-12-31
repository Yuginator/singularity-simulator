// Matched strategy pairs, rotating across all six endings. The underlying
// expansion bot funds the same projects and buys the same resource batches.
const assert=require('node:assert/strict')
const D=require('../../site/genesis'),play=require('./play.cjs')
const count=Number(process.argv[2]||150),start=Number(process.argv[3]||0)
for(let j=start;j<start+count;j++)for(const support of [false,true]){
 const s={j,support,goals:0,done:0,pledged:0,kept:0,broken:0,low:0,staff:0,early:0,late:0,asi:0,max:0,issues:0}
 const seen=new Set(),goals=new Set(),deals=new Map()
 const seed=1+Math.floor(j/D.worldSpecs.length),world=j%D.worldSpecs.length
 function policy(g){
  if(g.stage&&!g.rights[1])D.permit(g,1)
  if(g.week%4===1){
   const options=D.tree.nodes.filter(n=>!D.tree.plan(g,n.id).reason&&!D.tree.plan(g,n.id).revision)
   if(options.length&&D.adopt(g,options[(seed+world)%options.length].id))s.issues++
  }
  if(g.team.length<4&&g.cash>500&&g.week%5===0&&g.pool.length){
   const free=D.all(g).findIndex(t=>t.run&&t.lead===-1)
   if(free>=0){
    const best=g.pool.slice().sort((a,b)=>g.candidates[b][1][+(free>=5)]-g.candidates[a][1][+(free>=5)])[0]
    D.assign(g,free,best)
   }
  }
  for(const k of D.founders(g)){
   const r=D.careers.record(g,k)
   if(!r)continue
   goals.add(r)
   if(!support||r.done)continue
   const t=D.project(g,r.job)
   if(t.run&&t.lead===-1&&!D.commitments.active(g,k)&&!D.commitments.owner(g,r.job)&&!D.project(g,D.post(g,k))?.run)
    D.move(g,r.job,k)
   if(D.careers.pledge(g,k))deals.set(r,g.morale[k].promise)
  }
 }
 function observe(g){
  const n=D.aiCount(g)
  assert.ok(n<=D.leadership(g).limit&&Number.isFinite(g.cash))
  s.max=Math.max(s.max,n)
  if(n)s.staff++
  if(g.stage===1&&D.leadership(g).limit===1)s.early=Math.max(s.early,n)
  if(g.stage===1)s.late=Math.max(s.late,n)
  if(g.stage===2)s.asi=Math.max(s.asi,n)
  D.all(g).forEach((t,i)=>{
   if(t.lead>=0&&t.run&&D.role(g,i)[0]<0)s.low++
   const owner=D.commitments.owner(g,i)
   if(owner!=null&&D.commitments.active(g,owner).started)assert.equal(t.lead,owner)
  })
  for(const k of g.team)seen.add(g.candidates[k][4])
 }
 const [week,end]=play(seed,policy,observe,world)
 s.goals=goals.size;s.done=[...goals].filter(r=>r.done).length
 for(const p of deals.values()){s.pledged++;if(p.status!=='active')s[p.status]++}
 console.log(JSON.stringify({...s,week,end,people:seen.size}))
}
