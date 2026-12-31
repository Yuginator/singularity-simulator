// Cross-module contracts. Run this before adding catalog/charter content.
const assert=require('node:assert/strict')
const D=require('../site/genesis')
const layout=require('../site/ui/network-layout')
const schema=require('../site/core/schema')
const trials=require('../site/content/trials')
const {positions}=require('../site/content/policy')
const {opening}=require('../site/checkpoints')
const people=require('../site/core/people')
const ids=table=>Object.values(table).sort((a,b)=>a-b)
const range=n=>Array.from({length:n},(_,i)=>i)
for(const [keys,rows] of [[D.PRODUCT,D.products],[D.MARKET,D.markets],[D.IDEA,D.tree.nodes],[D.LAW,D.bills]]){
 assert.deepEqual(ids(keys),range(rows.length))
 for(const i of range(rows.length))assert.ok(rows[i],Object.keys(keys)[i])
}
assert.deepEqual(schema.shape,{lines:D.products.length,markets:D.markets.length,rights:D.rights.length})
assert.equal(D.audience.sectors.length,D.markets.length)
assert.deepEqual(layout.missing,[])
for(const [key,node] of Object.entries({...D.owner,...layout.extras})){
 assert.ok(layout.pos[key]?.slice(0,4).every(Number.isFinite),key)
 for(const dep of node.deps)assert.ok(D.owner[dep]||layout.extras[dep],key+' requires '+dep)
}
const visited=new Set(),stack=new Set()
function visit(key){
 if(visited.has(key))return
 assert.ok(!stack.has(key),'Cyclic dependency at '+key)
 stack.add(key)
 for(const dep of D.owner[key].deps)visit(dep)
 stack.delete(key)
 visited.add(key)
}
Object.keys(D.owner).forEach(visit)
for(const [id,p] of D.products.entries()){
 assert.ok(D.markets[p[1]],p[0])
 assert.ok(D.routes[id].length,p[0])
}
assert.equal(D.worldById.size,D.worldSpecs.length)
assert.deepEqual(D.worldSpecs.flatMap(w=>w.endingIds).sort((a,b)=>a-b),range(D.endings.length))
for(const w of D.worldSpecs){
 assert.equal(D.owner[w.key].id,w.id)
 assert.ok(w.cards>0)
 assert.equal(w.endingIds.length,w.story.length-4)
 assert.ok(['handover','crisis','defense'].includes(w.flow))
 for(const i of w.endingIds)assert.deepEqual(D.endings[i][1],[w.id])
}
const issues=D.tree.issues
assert.deepEqual([...D.tree.rootChoices,...issues.map(q=>q.choices)].flat().sort((a,b)=>a-b),ids(D.IDEA))
for(const q of issues)for(const key of q.parents||[])assert.ok(issues.some(o=>o.key===key),q.key+' requires '+key)
for(const id of ids(D.LAW))for(const group of D.factions.groups)
 assert.ok([-2,-1,0,1,2].includes(positions[id][group.id]),D.bills[id][0]+' / '+group.id)
const slots=new Set([trials.storageKey(0)])
for(const t of trials.entries){
 assert.equal(trials.find(t.slug),t)
 const key=trials.storageKey(t.id)
 assert.ok(!slots.has(key),key)
 slots.add(key)
 const g=opening(D,t.id)
 assert.ok(D.restore(JSON.parse(JSON.stringify(g))),t.slug)
 if(t.product)assert.ok(D.products[D.PRODUCT[t.product]],t.slug)
}
assert.equal(trials.find('god'),trials.find('singularity'))
assert.equal(trials.find('unknown'),undefined)
assert.throws(()=>trials.storageKey(-1))
{
 const g=D.fresh(42),k=g.pool[0]
 const identity=D.careers.identity(g,k)
 D.careers.disclose(g,k,'weak','面试')
 const goal=D.careers.record(g,k)
 assert.ok(goal)
 const snapshot=people.snapshot(g,k)
 g.candidates[k][4]++
 assert.deepEqual(D.careers.identity(g,k),identity)
 assert.ok(people.matches(g,k,snapshot))
 const saved=D.restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(D.careers.record(saved,k),goal)
 saved.candidates[k][7]++
 assert.equal(D.careers.record(saved,k),null)
 assert.ok(!people.matches(saved,k,snapshot))
}
{
 const g=opening(D,23)
 delete g.compute
 g.ethos={version:3,active:[D.IDEA.OPEN,D.IDEA.INHERIT]}
 assert.ok(D.economic(g).load.short)
 assert.equal(g.compute,undefined)
 assert.ok(D.tick(g))
 assert.equal(g.compute.policy,1)
 assert.equal(g.ethos.issues.capacity.week,g.week)
 const old=D.fresh(42)
 delete old.schema
 for(const person of old.candidates)person.length=7
 assert.ok(schema.accepts(old))
 assert.equal(D.restore(old).schema,schema.current)
 old.lines.length=25
 assert.equal(D.restore(old),null)
 assert.equal(D.restore({...g,schema:schema.current+1}),null)
}
const counts=require('./sim/outcomes')()
for(const status of ['nationalized','independent','independent','newEnding',null])counts.add(status)
assert.equal(counts.report(5).independent,2)
assert.equal(counts.report(5).newEnding,1)
assert.throws(()=>counts.report(4))
console.log('Catalog, laws, trial slots, identity, schema, unlocks and simulation accounting passed')
for(const row of new Set(issues.map(q=>q.row))){
 const cells=issues.filter(q=>q.row===row)
 assert.deepEqual(cells.map(q=>q.column).sort((a,b)=>a-b),range(cells.length))
 for(const q of cells)for(const parent of q.parents||[])
  assert.ok(issues.find(x=>x.key===parent).row<row,q.key+' needs an earlier parent')
}
