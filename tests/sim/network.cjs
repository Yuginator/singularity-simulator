// Run from either checkout with identical seeds and a different world project each game.
const D=require(process.cwd()+'/site/genesis.js'),play=require(process.cwd()+'/tests/sim/play.cjs')
const U=require(process.cwd()+'/site/core/unlocks.js')
let discoveries=0,falseReady=0
const nodes=Object.values(D.owner).filter(p=>!D.isWorld(p.id))
const count=Number(process.argv[2]||300), hits=Object.fromEntries(nodes.map(p=>[p.key,0]))
const ends={},weeks=[],routes=D.worlds.map(()=>[]),breadth=[]
for(let n=0;n<count;n++){
 let final
 const discovered=new Set([0])
 const [week,end]=play(n+1,undefined,g=>{
  final=g
  const fresh=D.catalog(g).filter(id=>!discovered.has(id))
  if(!fresh.length)return
  const entries=U.entries(D,g,D.capacity.snapshot(g))
  for(const id of fresh){
   discovered.add(id)
   discoveries++
   const t=g.lines[id],item=entries.find(x=>x.id==='line'+id)
   if(!t.lv&&!t.run&&D.gate(g,D.productJob(id))&&/^可以/.test(item.impact))falseReady++
  }
 },n%6)
 ends[end||'timeout']=(ends[end||'timeout']||0)+1
 weeks.push(week)
 routes[n%6].push(week)
 const seen=new Set()
 for(const r of final.foes){
  const lv=id=>r.portfolio.find(t=>t.id===id)?.lv||0
  const done=p=>lv(p.id)>p.k
  const reached=nodes.filter(done)
  breadth.push(reached.length)
  for(const p of reached){
   seen.add(p.key)
   if(!p.deps.every(k=>done(D.owner[k])))throw Error(n+' invalid '+p.key)
  }
 }
 for(const key of seen)hits[key]++
}
const avg=a=>+(a.reduce((s,v)=>s+v,0)/a.length).toFixed(2)
console.log(JSON.stringify({count,ends,discoveries,falseReady,week:avg(weeks),routes:routes.map(avg),perRival:avg(breadth),hits}))
