// Run from either checkout with identical seeds and a different world project each game.
const D=require(process.cwd()+'/site/genesis.js'),play=require(process.cwd()+'/tests/sim/play.cjs')
const U=require(process.cwd()+'/site/core/unlocks.js')
let discoveries=0,falseReady=0
const nodes=Object.values(D.owner).filter(p=>!D.isWorld(p.id))
const count=Number(process.argv[2]||300), hits=Object.fromEntries(nodes.map(p=>[p.key,0]))
const ends={},weeks=[],routes=D.worlds.map(()=>[]),breadth=[]
for(let n=0;n<count;n++){
 let final
 const seen=new Set()
 const discovered=new Set([0])
 const [week,end]=play(n+1,undefined,g=>{
  final=g
  for(const r of g.foes){
   const levels=new Map(r.portfolio.map(t=>[t.id,t.lv]))
   if(levels.size!==r.portfolio.length)throw Error(n+' duplicate line')
   for(const {id,lv} of r.portfolio){
    if(D.isWorld(id)||lv>D.limit(id))throw Error(n+' invalid line '+id)
    for(let k=0;k<lv;k++){
     const p=D.step(id,k)
     for(const dep of p.deps){
      const parent=D.owner[dep]
      if(!(levels.get(parent.id)>parent.k))throw Error(n+' invalid '+p.key)
     }
     seen.add(p.key)
    }
   }
  }
  const fresh=D.catalog(g).filter(id=>!discovered.has(id))
  if(!fresh.length)return
  const entries=U.entries(D,g,D.capacity.snapshot(g))
  for(const id of fresh){
   discovered.add(id)
   discoveries++
   const t=g.lines[id],item=entries.find(x=>x.id==='line'+id)
   if(!t.lv&&!t.run&&D.gate(g,D.productJob(id))&&/^可以/.test(item.impact))falseReady++
  }
 },n%D.worldSpecs.length)
 ends[end||'timeout']=(ends[end||'timeout']||0)+1
 weeks.push(week)
 routes[n%D.worldSpecs.length].push(week)
 for(const r of final.foes)breadth.push(D.sum(r.portfolio.map(t=>t.lv)))
 for(const key of seen)hits[key]++
}
const avg=a=>+(a.reduce((s,v)=>s+v,0)/a.length).toFixed(2)
console.log(JSON.stringify({count,ends,discoveries,falseReady,week:avg(weeks),routes:routes.map(avg),perRival:avg(breadth),hits}))
