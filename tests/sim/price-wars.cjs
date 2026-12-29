// Paired seeds. All runs use the same strategic bot and differ only in pricing.
const assert=require('node:assert/strict')
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const n=Number(process.argv[2]||100)
const policies={
 standard:()=>{},
 discount(g){
  for(const [id,t] of g.lines.entries()){
   if(!t.lv)continue
   const m=g.markets[D.products[id][1]]
   D.pricing.change(g,id,g.cash>100&&m.share<32?2:3)
  }
 },
 premium(g){
  for(const [id,t] of g.lines.entries()){
   if(!t.lv)continue
   const m=g.markets[D.products[id][1]]
   D.pricing.change(g,id,m.share>27?4:3)
  }
 }
}
for(const [name,policy] of Object.entries(policies)){
 const stats={name,n,ends:{},weeks:0,closed:[0,0,0,0,0,0],wiped:0,finance:0,cuts:0,free:0,longestFree:0,sole:0,topModel:0,years:{}}
 for(let seed=1;seed<=n;seed++){
  const free=new Map()
  let last,hit=false,first=false
  function observe(g){
   last=g;stats.weeks++
   if(g.markets.some(m=>m.share>50))hit=true
   if(!g.foes.some(r=>!r.business.closed&&r.power>D.researchScore(g)))first=true
   for(const m of g.markets){
    assert.equal(D.round(m.share+D.sum(m.others)),100)
    assert.ok(m.share>=0&&m.others.every(v=>v>=0))
   }
   for(const r of g.foes){
    const b=r.business
    assert.ok(Number.isFinite(b.cash)&&b.last.cost>=0&&b.last.sales>=0)
    if(b.closed)continue
    if(b.pace<1)stats.cuts++
    for(const t of r.portfolio){
     const duration=D.pricing.tier(t)===0?(free.get(t)||0)+1:0
     free.set(t,duration)
     if(duration===1)stats.free++
     stats.longestFree=Math.max(stats.longestFree,duration)
    }
   }
   if((g.week-1)%52===0){
    const y=(g.week-1)/52
    const x=stats.years[y]??={n:0,alive:0,share:0,net:0,peak:0}
    x.n++;x.alive+=g.foes.filter(r=>!r.business.closed).length
    x.share+=g.markets[0].share;x.net+=g.books.trend.at(-1)
    x.peak+=D.sum(g.markets.map(m=>Math.max(m.share,...m.others.slice(0,-1))))/6
   }
  }
  const [,end]=play(seed,policy,observe)
  stats.ends[end||'open']=(stats.ends[end||'open']||0)+1
  if(hit)stats.sole++
  if(first)stats.topModel++
  if(last.foes.every(r=>r.business.closed))stats.wiped++
  last.foes.forEach(({business:b},i)=>{
   if(b.closed)stats.closed[i]++
   if(b.raised)stats.finance++
  })
 }
 for(const x of Object.values(stats.years))for(const k of ['share','alive','net','peak'])x[k]=D.round(x[k]/x.n)
 console.log(JSON.stringify(stats))
}
