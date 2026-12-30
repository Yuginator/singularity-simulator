// Compare checkouts with identical scenarios. Each row is a new game, not a win-rate sample.
const assert=require('node:assert/strict')
const path=require('node:path')
const root=process.env.SIM_SITE||path.resolve(__dirname,'../../site')
const D=require(root+'/genesis'),{createCheckpoint}=require(root+'/checkpoints')
const count=Number(process.argv[2]||300),start=Number(process.argv[3]||0)
for(let n=start;n<start+count;n++){
 const stage=n%3===0?1:2,g=createCheckpoint(D,stage)
 g.seed=2401+n
 g.foes.forEach((r,i)=>r.seed=(g.seed*101+i*17)>>>0)
 let s=Math.imul(n+1,2654435761)
 const rng=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296
 const focus=Math.floor(n/3)%3,reserve=[5,15,25][Math.floor(n/9)%3]
 g.cards=Math.ceil(stage===1?28+rng()*50:n%3===1?36+rng()*84:160+rng()*320)
 g.cash=Math.ceil((.15+rng())*(stage===1?25000:125000))
 const row={n,stage,focus,initial:g.cards,buy:0,contract:0,expand:0,stops:0,resumes:0,short:0,rent:0}
 D.capacity.configure(g,1,true,5)
 for(let j=0;j<208&&!g.end;j++){
  while(g.queue.length&&!g.end)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  if(g.end)break
  if(!g.rights[2]||g.stage>=2&&!g.rights[4])assert.ok(D.setPlan(g,g.stage>=2?[2,3,4]:[2,3],100,reserve,focus))
  const before=!!g.fabPaused
  const load=D.capacity.snapshot(g)
  if(load.short)row.short++
  if(load.rented)row.rent++
  assert.ok(D.tick(g))
  if(before!==!!g.fabPaused)row[g.fabPaused?'stops':'resumes']++
  for(const o of g.orders||[])if(o.start===g.week-1&&o.kind)row[({2:'buy',6:'contract',7:'expand'})[o.kind]]+=o.count*(o.kind===7?1:4)
  if(g.stage>=2)row.asi??=j+1
  if(g.stage===3)row.singularity??=j+1
  for(const k of ['H1','H2','H3','H4'])if(D.unlocked(g,k))row[k]??=j+1
  assert.ok(Number.isFinite(g.cash)&&g.foes.every(r=>Number.isFinite(r.business.cash)&&!r.portfolio.some(t=>D.isChip(t.id))))
 }
 Object.assign(row,{end:g.end,cards:g.cards,cash:g.cash,points:D.tree.points(g),unlocked:D.eligible(g).length,
  rivals:g.foes.map(r=>r.hardware||{}),closed:g.foes.filter(r=>r.business.closed).length})
 console.log(JSON.stringify(row))
}
