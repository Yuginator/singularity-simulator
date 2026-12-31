// node tests/sim/legislature.cjs [worker] [workers] [seed count]
// Each seed plays the same product route with four levels of participation.
const assert=require('node:assert/strict')
const play=require('./play.cjs'),D=require('../../site/genesis.js')
const [worker=0,workers=1,count=102]=process.argv.slice(2).map(Number)
const P=D.parliament,L=D.council,H=D.hearing
function run(seed,route,mode,hardware){
 const votes=[],seen={},deals=[],alerts={},profile={},proposals=[]
 let final,turn=0
 const decide=(g,q)=>{
  if(['statement','summons','hearingResult','outreach'].includes(q.kind))alerts[q.kind]=(alerts[q.kind]||0)+1
  if(q.kind==='statement')return D.choose(g,mode===0?0:mode===1||mode===3?1:[0,3,5,6].includes(q.id)?2:1)
  if(q.kind==='summons')return D.choose(g,mode===2?1:0)
  return false
 }
 function policy(g){
  assert(g.week>turn);turn=g.week
  if(!g.bill&&!H.active(g)&&g.week>=g.nextBill-8){
   const list=P.proposals(g)
   if(list.length){
    proposals.push(g.week)
    const p=mode===3?list.find(x=>[1,3,5].includes(x.id)):mode===2?list.find(x=>x.id===1||x.id===2):list[0]
    if(mode&&p)assert(P.propose(g,p.id,D.factions.groups.findIndex(r=>r.id===p.sponsor)))
   }
  }
  const b=g.bill||(H.active(g)?g.hearing:null)
  if(!b)return
  const session=g.bill?P:H
  if(b.left===12){
   const rows=session.ballot(g).rows
   assert.equal(rows.reduce((n,r)=>n+r.total,0),100)
   votes.push({id:b.id??7,source:b.source,week:g.week,tier:g.company.tier,sponsor:b.sponsor,initial:session.ballot(g).yes})
   for(const r of rows)(profile[r.id]??=[]).push([r.total,r.score,r.dir])
   if(mode&&g.bill&&b.source==='faction')P.speak(g,mode===2&&[0,3,5,6].includes(b.id)?-1:1)
   if(mode&&g.bill&&g.company.tier>=2&&(mode===1||Math.abs(P.vote(g)-51)<=12))D.enterprise.lobby(g,b.side||1)
   if(mode===2&&!g.bill)H.action(g,'campaign')
   for(const [i,r] of rows.entries()){
    const d=L.offer(g,r)
    if(!d)continue
    seen[d.kind]=(seen[d.kind]||0)+1
    const targeted=mode===3&&session.ballot(g).yes<53&&d.duration<=16&&
     (d.kind!=='service'||D.economic(g).net>D.operations(g).lines[D.productJob(d.product)].income)
    if(mode===1||targeted||mode===2&&b.side>0&&P.vote(g)<=51&&d.kind==='capacity'){
     assert(L.sign(g,i));deals.push([d.kind,d.group])
    }
   }
  }
 }
 function observe(g){
  final=g
  const active=L.active(g)
  assert.equal(new Set(active.map(d=>d.kind==='service'?d.product:d.kind)).size,active.length)
  assert(Number.isFinite(g.cash)&&D.factions.reserved(g)<=D.hearing.total(g))
  const last=votes.at(-1)
  if(!last||last.yes!=null)return
  if(g.verdict?.week===g.week-1)Object.assign(last,{yes:g.verdict.yes,alone:g.verdict.alone})
  if(last.id===7&&g.hearing.left===0)last.yes=g.hearing.yes
 }
 const [weeks,end,stage,,,cash]=play(seed,policy,observe,route,520,true,null,decide,hardware)
 return {seed,mode,route,hardware,weeks,end,stage,cash,alerts,votes,profile,proposals,seen,deals,pledges:final.pledges?.map(d=>[d.kind,d.status])||[]}
}

// For the route comparison keep politics, starting company and hardware policy fixed.
for(let n=worker;n<count;n+=workers){
 const seed=13081+n
 if(process.argv[5]==='routes'){
  for(let route=0;route<6;route++)console.log(JSON.stringify(run(seed,route,0,false)))
 }else{
  for(let mode=0;mode<4;mode++)console.log(JSON.stringify(run(seed,n%D.worldSpecs.length,mode,Math.floor(n/D.worldSpecs.length)%3===0)))
 }
}
