// Paired openings, same expansion player. Run with node tests/sim/capacity.cjs [seed count].
const D=require('../../site/genesis.js')
const play=require('./play.cjs')
const runs=Number(process.argv[2]||100)
const variants=[false,true].flatMap(cloud=>D.capacity.policies.map((name,p)=>({name,p,cloud})))
variants.push({name:'均衡分配 + 首次可负担时自建 64 卡',p:1,cloud:false,build:true})
for(const {name,p,cloud,build} of variants){
 const result={name,cloud,runs,agi:0,asi:0}
 const endings=require('./outcomes')()
 for(let seed=1;seed<=runs;seed++){
  const [,end,stage]=play(seed,g=>{
   if(build&&!g.orders?.some(o=>o.kind===2)&&!D.capacity.snapshot(g).owned)D.purchase(g,2,16)
   if(g.week!==1)return
   D.capacity.configure(g,p)
   if(cloud)D.capacity.lease(g,4)
  })
  if(stage>=1)result.agi++
  if(stage>=2)result.asi++
  endings.add(end)
 }
 console.log(JSON.stringify({...result,...endings.report(runs)}))
}
