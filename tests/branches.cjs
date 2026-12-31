const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {opening}=require('../site/checkpoints')
const {SECURITY,ENERGY,TRAINING_SCHOOL:school,RESCUE}=D.PRODUCT
const demo=()=>opening(D,47)
const score=(g,id)=>D.factions.overview(g).find(p=>p.id===id).score
const g=demo()
for(const id of [SECURITY,ENERGY,school,RESCUE]){
 assert.equal(D.gate(g,D.productJob(id)),'')
 assert.ok(D.discovered(g,id))
}
const old=demo()
delete old.schema // untagged release
old.lines.length=SECURITY
old.books.lines.length=SECURITY+D.labCount
const restored=D.restore(JSON.parse(JSON.stringify(old)))
assert.equal(restored.lines.length,g.lines.length)
assert.equal(restored.books.lines.length,g.books.lines.length)
assert.ok(Number.isFinite(D.operations(restored).f.net))
assert.deepEqual(D.owner.R3.deps,['R2','H1'])
assert.deepEqual(D.owner.R4.deps,['R3','F3'])
assert.deepEqual(D.owner.P4.deps,['P3','X2'])
assert.deepEqual(D.owner.N3.deps,['N2','B2'])
assert.deepEqual(D.owner.T3.deps,['T2','A3'])
{
 const before=score(g,'security'),trust=score(g,'civic')
 g.lines[SECURITY].lv=4
 assert.ok(score(g,'security')>before&&score(g,'civic')<trust)
 g.lines[RESCUE].lv=1
 g.lines[school].lv=2
 const interest=id=>D.economic(g).outputs[D.products[id][1]].board[0].items.find(p=>p.id===id).interest
 const base=interest(school)
 g.lines[RESCUE].lv=2
 assert.ok(D.linked(g,'drill'))
 assert.ok(Math.abs(interest(school)/base-1.15)<1e-8)
 const paid=D.economic(g).social
 assert.ok(D.pricing.change(g,school,0))
 const free=D.economic(g).social
 assert.ok(free.retraining>paid.retraining&&free.living>paid.living)
 assert.equal(D.hearing.publicLine(g),school)
}
{
 const g=demo()
 g.cloud=20
 const load=()=>D.economic(g).load
 const base=load()
 for(const [level,factor] of [[2,.9],[4,.65]]){
  g.lines[ENERGY].lv=level
  const actual=load()
  assert.ok(Math.abs(actual.upkeep-base.upkeep*factor)<1e-8)
  assert.equal(actual.fee,base.fee)
  assert.ok(Number.isFinite(actual.demand))
 }
}
