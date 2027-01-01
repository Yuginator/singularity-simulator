const assert=require('node:assert/strict')
const D=require('../site/genesis'),C=D.civilization,{opening}=require('../site/checkpoints')
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function next(g){
 for(let i=0;i<50&&!g.end;i++){
  const q=g.queue[0]
  if(q?.kind==='civil')return
  if(!q)assert.ok(D.tick(g))
  else assert.ok(D.choose(g,0))
 }
 assert.ok(g.end)
}
function take(g,id){
 const k=C.scene(g).options.findIndex(o=>o.id===id)
 assert.ok(k>=0&&D.choose(g,k),id)
 next(g)
}
const scripts=[
 ['inspect','compact','compact'],['alone','proposal','refuge'],['security','proposal','pax'],
 ['refuse','publish','commons'],['refuse','safeguard','joint'],['refuse','hold','collapse']
]
for(const [i,[second,third,result]] of scripts.entries()){
 let g=opening(D,62+i)
 const start=g.civil.final.start
 assert.equal(g.week,start+2)
 const record=JSON.stringify(g.civil.final.testimony.rounds.map(r=>r.text))
 for(let page=0;page<3;page++){
  const f=g.civil.final,h=f.testimony
  assert.equal(f.choices.length,1)
  assert.equal(g.queue[0].kind,'testimony')
  assert.equal(h.page,page)
  assert.equal(h.aim,i%3)
  assert.equal(h.rounds.filter(r=>r.reactions).length,page+1)
  assert.equal(JSON.stringify(h.rounds.map(r=>r.text)),record)
  for(const {id,to} of h.rounds[page].reactions)assert.equal(to,D.factions.overview(g).find(p=>p.id===id).score)
  const before=JSON.stringify(g)
  C.weekly(g)
  assert.ok(!D.tick(g)&&!D.choose(g,1))
  assert.equal(JSON.stringify(g),before)
  g=reload(g)
  assert.equal(g.factions.records.filter(r=>r.label.includes('作证 · ')).length,page+1)
  assert.ok(D.choose(g,0))
 }
 next(g)
 assert.equal(g.week,start+(i<3?4:6))
 assert.ok(!C.scene(g).options.some(o=>o.id==='delegate'))
 const other=reload(g)
 take(g,second)
 assert.equal(g.week,start+(i<3?8:12))
 const enabled=C.scene(g).options.filter(o=>!o.why)
 assert.ok(enabled.length>=2&&enabled.every(o=>o.id!=='delegate'))
 take(g,third)
 assert.equal(g.week,start+12)
 assert.equal(g.civil.final.result.kind,result)
 assert.equal(g.factions.records.filter(r=>r.label.includes('作证 · ')).length,3)
 if(i===4){
  take(other,'handoff')
  assert.equal(other.civil.final.crisis.scene,'bonds')
  assert.deepEqual(C.scene(other).options.map(o=>o.id),['sell','safeguard'])
  take(other,'safeguard')
  assert.equal(other.civil.final.result.kind,'joint')
 }
}
const challenger=opening(D,51)
assert.ok(D.choose(challenger,0))
next(challenger)
assert.ok(challenger.civil.final.testimony.rounds[1].question.includes('对手'))
const peaceful=opening(D,57)
assert.ok(C.defense.launch(peaceful)&&D.choose(peaceful,0))
next(peaceful)
assert.equal(peaceful.civil.final.testimony.rounds[0].flag,'veto')
console.log('Independent hearing, 6 personalities/routes, challenger, testimony replay and government handoff passed')
