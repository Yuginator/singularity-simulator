// Each shard runs 100 identical openings to the industry audit. Pass 1, 101
// and 201 for the four-year snapshots or 0 for the full-game control policy.
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const assert=require('node:assert/strict')
const start=Number(process.argv[2]||1),full=start===0
for(let j=0;j<100;j++){
 const seed=(start||1)+j,player=[],foe=[],announced=new Set()
 let firms,parallel=0,aiBill=0,staff=0
 const [week,end]=play(seed,g=>{
  if(!full)for(const id of [5,2,1])if(!D.tree.has(g,id))D.adopt(g,id)
 },g=>{
  const w=g.week-1
  for(let l=0;l<D.stage(g);l++)player[l]??=w
  for(const r of g.foes){
   if(r.business.closed)continue
   assert.equal(r.stage,D.stage(r))
   for(let l=0;l<r.stage;l++)foe[l]??=w
   const ai=r.business.last.ai
   if(ai){aiBill+=ai.compute;staff+=ai.staff}
   if(r.expansion&&r.build&&ai?.team)parallel++
   const owned=r.portfolio.map(t=>t.id)
   if(r.build)owned.push(r.build.id)
   if(r.expansion)owned.push(r.expansion.id)
   assert.equal(owned.length,new Set(owned).size)
  }
  for(const q of g.queue){
   if(q.kind!=='frontier'&&q.kind!=='stage')continue
   if(q.kind==='stage'&&g.race[q.id].week!==w)continue
   assert.ok(!announced.has(q.id))
   assert.equal(g.race[q.id].week,w)
   announced.add(q.id)
  }
  for(let l=0;l<Math.max(foe.length,player.length);l++){
   assert.equal(g.race[l+1].week,Math.min(foe[l]??Infinity,player[l]??Infinity))
   if(!g.end)assert.ok(announced.has(l+1))
  }
  firms=g.foes.map(r=>({closed:!!r.business.closed,power:r.power,products:r.portfolio.length,rewrites:r.rewrites||0,diversified:!!r.diversified}))
 },0,full?520:208,full)
 console.log(JSON.stringify({seed,week,end,player,foe,firms,parallel,staff:D.round(staff),aiBill:D.round(aiBill)}))
}
