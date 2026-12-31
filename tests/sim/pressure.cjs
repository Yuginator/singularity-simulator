// Identical seeds and opening strategy. Inspect commercial performance before the endings.
const assert=require('node:assert/strict')
const D=require(process.cwd()+'/site/genesis.js'),play=require(process.cwd()+'/tests/sim/play.cjs')
const n=Number(process.argv[2]||60)
const stats={runs:n,win:0},snapshots=[],products=new Set()
const median=a=>a.length?a.sort((x,y)=>x-y)[Math.floor(a.length/2)]:null
for(let i=0;i<n;i++){
 let squeezed=0,close=0,checkpoint
 const [week,end]=play(i+1,undefined,g=>{
  if(g.week===157){
   const f=D.economic(g)
   checkpoint={net:f.net,cash:g.cash,share:g.markets[0].share}
   for(const m of g.markets)assert.equal(D.sum(m.accounts),D.audience.total(g.markets.indexOf(m),m.use))
   products.add(g.foes.map(r=>r.portfolio.map(p=>p.id).sort((a,b)=>a-b).join(',')).join('|'))
  }
  if(g.week>104&&g.week<=208){
   if(g.cash<1000)close++
   if(g.markets.some(m=>m.flow?.net<0))squeezed++
  }
 },i%D.worldSpecs.length)
 if(end==='won')stats.win++
 snapshots.push({week,squeezed,close,...checkpoint})
}
for(const k of ['week','cash','net','share','squeezed','close'])stats[k]=median(snapshots.map(t=>t[k]).filter(Number.isFinite))
stats.portfolios=products.size
console.log(stats)
