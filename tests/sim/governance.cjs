// node tests/sim/governance.cjs [shard] [shards] [seeds]. Same worlds, six policies.
// The explorer works from revealed projects only. The other policies share the route planner.
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const [shard=0,threads=1,count=100]=process.argv.slice(2).map(Number)
for(let n=shard;n<count;n+=threads)for(let mode=0;mode<6;mode++){
 const seed=13081+n,route=n%D.worldSpecs.length
 const a={dissent:0,terms:0,replaced:0,stageWeeks:[0,0,0,0],losses:[0,0,0,0],seed,route,mode,rescue:0,early:0,red:0,lateLoss:0,late:0,no:0,gov:0,equity:0}
 const offer=(g,urgent)=>{
  const bids=D.offers(g).map((o,i)=>({...o,i})).filter(o=>!o.block)
  if(!bids.length)return
  if(D.offers(g).some(o=>o.block))a.dissent++
  const choice=mode===1?bids.at(-1):mode===4?bids.find(o=>!o.term)||bids[0]:bids[0]
  if(urgent?D.choose(g,choice.i):D.raise(g,choice.firm)){a[urgent?'rescue':'early']++;return true}
 }
 const decide=(g,q)=>{
  if(q.kind==='bridge')return offer(g,true)||D.choose(g,3)
  if(q.kind==='outreach'&&mode===2)return D.choose(g,0)
  return false
 }
 function hire(g,k,job){
  if(mode===5)return D.assign(g,job,k)
  const I=D.interviews
  if(!I.begin(g,k))return
  if(I.current(g,k).step==='role')I.answer(g,k,'role',-1,job)
  const options=I.packages?.(g,k)||[]
  const idx=[n%3,0,2,2,1][mode]
  const plan=process.env.CASH_ONLY?0:options[idx]?idx:0
  if(I.sign(g,k,job,plan)&&plan)a.equity++
 }
 const agent={
  init(g,k){
   hire(g,k,0)
   if(mode===2||mode===0&&n%3===0){
    D.purchase(g,0,4); D.capacity.lease(g,12)
   }
   if(mode===2||mode===4)hire(g,g.pool.find(x=>x!==k),5)
  },
  manage(g){
   const t=g.week
   if(mode!==5){
    const d=g.premieres?.[0]
    if(d?.level===1&&(mode===2||mode===0&&n%3===1))D.launches.choosePrice(g,d.id,2)
    if(t%4===1)g.lines.forEach((p,i)=>{
     if(p.price===2&&t>=p.reprice+(mode===2?9:22))D.pricing.change(g,i,3)
    })
    if(!g.capital.pending&&g.capital.stakes.length<3){
     const net=g.books?.trend.at(-1)??0
     if((mode===2&&t===1)||net<0&&g.cash/-net<[0,7,12,5,10][mode])offer(g,false)
     if(g.capital.invite&&!g.capital.pending&&!a.govAttempt&&mode!==1){
      const gov=D.offers(g).find(o=>o.firm===7)
      if(gov){a.govAttempt=1;a.gov=+D.raise(g,7)}
     }
    }
    if(t%4===1){
     for(const id of [mode===1?0:1,mode===3?4:5,mode===1?22:23]){
      if(!D.tree.has(g,id)&&!D.tree.plan(g,id).reason)D.adopt(g,id)
     }
    }
   }
   if(g.stage&&!g.rights[0]&&g.skills[4]>=70&&D.boardVote&&!D.boardVote(g,'self').passed){
    a.no++;a.firstBlock??=t
   }
   return mode!==0||(t-1)%4===0
  },
  products(g,order){
   if(mode===3&&g.week<=13)return []
   if(mode!==0)return order
   const ids=g.lines.map((_,i)=>i).filter(i=>D.discovered(g,i))
   const start=(seed+Math.floor(g.week/13))%ids.length
   return ids.slice(start).concat(ids.slice(0,start)).map(D.productJob)
  },
  done(g){Object.assign(a,{weeks:g.week,end:g.end||'timeout',share:D.ownership(g),cash:g.cash,round:g.capital.round,invite:g.capital.invite?.week||0,agi:a.agi||0,self:+g.rights[0],ideas:D.tree.active(g).length,products:g.lines.filter(t=>t.lv).length})}
 }
 function observe(g){
  const t=g.week-1,net=g.books.trend.at(-1)
  a.stageWeeks[g.stage]++
  if(net<0)a.losses[g.stage]++
  if(g.log.some(r=>r[0]===t&&r[1]==='董事会'&&r[2].includes('改派')))a.replaced++
  if(g.rights[0])a.approved??=t
  if(g.stage>=2)a.asi??=t
  if(g.stage===3)a.singularity??=t
  a.terms=Math.max(a.terms,g.capital.stakes.filter(s=>s.term).length)
  if(t<=52&&net<0&&g.cash<8*-net)a.red++
  if(g.stage&&!a.agi)a.agi=t
  if(t===52)a.net52=net
  if(t>104){a.late++;if(net<0)a.lateLoss++}
  if(t===156){a.net156=net;a.cash156=g.cash}
 }
 play(seed,undefined,observe,route,520,true,null,decide,Math.floor(n/D.worldSpecs.length)%3===0,agent)
 console.log(JSON.stringify(a))
}
