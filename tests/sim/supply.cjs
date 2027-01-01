// node tests/sim/supply.cjs [count] [first seed]
// Same seeds and final choices, starting from ordinary companies. The prepared
// policy changes financing, delegation and purchases via normal player actions.
const D=require('../../site/genesis')
const play=require('./play.cjs')
const route=D.worldSpecs.findIndex(w=>w.flow==='crisis')
function prepare(g){
 if(g.civil?.final)return
 const advanced=g.civil?.progress[0]>=65
 const {STAFF,PRODUCT,FINANCE}=D.POWER
 if(g.stage&&!g.rights[STAFF])D.permit(g,STAFF)
 if(!advanced)return
 for(const id of [FINANCE,PRODUCT])if(!g.rights[id])D.permit(g,id)
 if(g.orders?.some(o=>o.kind===2))return
 // Budget for growth through the construction delay and the embargo.
 const {load}=D.economic(g),market=D.capacity.cloud
 const gap=1.6*(load.staff+load.users)-load.owned+load.held
 if(gap<=0)return
 const n=Math.min(100,Math.ceil(Math.max(market.minimum,gap)/market.group))
 if(g.cash>1000+D.prices(g)[2]*n)D.purchase(g,2,n)
}
function financing(g,q){
 if(q.kind!=='founding'&&q.kind!=='bridge')return false
 const i=D.offers(g).findIndex(o=>!o.block&&o.term!=='human')
 return i>=0&&D.choose(g,i)
}
function run(seed,prepared=true){
 let last
 const [week,end]=play(seed,g=>{
  last=g
  if(prepared)prepare(g)
 },undefined,route,520,true,null,prepared?financing:null)
 const f=last.civil?.final
 return {seed,prepared,week,end,firm:f?.firm,scene:f?.crisis?.scene,order:f?.choices[2]?.id}
}
if(require.main===module){
 const count=Number(process.argv[2]||8),first=Number(process.argv[3]||1)
 for(let seed=first;seed<first+count;seed++)for(const mode of [false,true])console.log(JSON.stringify(run(seed,mode)))
}
module.exports=run
