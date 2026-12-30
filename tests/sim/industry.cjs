// node tests/sim/industry.cjs 300 [first seed] > runs.jsonl
// Same player strategy and horizon. Remove only rival preferences in a
// shadow vote / attitude query, without committing its results to the game.
const assert=require('node:assert/strict')
const D=require('../../site/genesis.js')
const play=require('./play.cjs')
const [, ,count='300',start='1']=process.argv
const begin=D.parliament.begin
let record
D.parliament.begin=g=>{
 const seed=g.seed,active=!g.bill
 begin(g)
 if(!active||!g.bill)return
 const shadow={...g,seed,bill:null,foes:g.foes.map(r=>({...r,ethos:{active:[]}}))}
 begin(shadow)
 assert.equal(shadow.bill.id,g.bill.id)
 const side=(b,i)=>b.delegates.find(d=>d.i===i)?.dir||0
 const votes=g.foes.filter(r=>!r.business.closed).map(r=>{
  const i=g.foes.indexOf(r)
  return [side(g.bill,i),side(shadow.bill,i)]
 })
 record.votes.push([g.bill.id,votes])
}
function snapshot(g){
 const live=g.foes.filter(r=>!r.business.closed)
 const model=live.sort((a,b)=>b.power-a.power)[0]
 const leaders=g.markets.map((m,j)=>{
  const list=live.filter(r=>r.portfolio.some(t=>D.products[t.id][1]===j))
  return g.foes.indexOf(list.sort((a,b)=>m.others[g.foes.indexOf(b)]-m.others[g.foes.indexOf(a)])[0])
 })
 const {outputs}=D.economic(g)
 const firms=g.foes.map((r,i)=>{
  const {ethos}=r
  const attitude=()=>D.pricing.stance(g,i,outputs).mood
  const mood=attitude()
  r.ethos={active:[]}
  const neutral=attitude()
  r.ethos=ethos
  return {style:r.profile.brand[2],root:ethos.active.filter(id=>id<6).sort().join(''),learned:ethos.history.length,
   power:r.power,products:r.portfolio.map(t=>t.id).sort((a,b)=>a-b),mood,neutral,tier:r.size.tier,
   closed:!!r.business.closed,fab:!!r.hardware?.H4,goal:r.direction,discount:r.portfolio.some(t=>D.pricing.tier(t)<3)}
 })
 return {firms,model:g.foes.indexOf(model),leaders}
}
for(let seed=+start;seed<+start + +count;seed++){
 record={seed,votes:[]}
 const [week,end]=play(seed,g=>{
  if(g.week===1)record.opening=snapshot(g)
  for(const id of [5,2,1])if(!D.tree.has(g,id))D.adopt(g,id)
 },g=>{
  if([53,105,209].includes(g.week))record[g.week]=snapshot(g)
 },0,208,false)
 console.log(JSON.stringify({...record,week,end}))
}
