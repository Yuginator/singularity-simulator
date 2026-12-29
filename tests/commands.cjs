const assert = require('node:assert/strict')
const D = require('../site/genesis.js')
const g = D.fresh(19)
for (const id of Object.values(D.PRODUCT)) {
  const job = D.productJob(id)
  assert.equal(D.productId(job), id)
  assert.equal(D.project(g, job), g.lines[id])
  assert.equal(D.title(job), D.products[id][0])
}
const id = D.PRODUCT.CHAT
const job = D.productJob(id)
assert.equal(D.toggleRenewal(g, job), false)
assert.ok(D.start(g, job, 2, 3))
assert.ok(D.toggleRenewal(g, job))
assert.ok(g.lines[id].stop)
assert.ok(D.toggleRenewal(g, job))
assert.equal(g.lines[id].stop, false)
assert.ok(D.toggleRenewal(g, job))
g.lines[id].p = .999
assert.ok(D.tick(g))
assert.equal(g.lines[id].lv, 1)
assert.ok(!g.lines[id].wait && !g.lines[id].run)
const t = g.lines[id]
t.wait = t.managed = true
assert.ok(D.toggleRenewal(g, job))
assert.ok(!t.wait && !t.managed)
Object.assign(g,{stage:2,cash:1000,control:40,unemployment:20})
const before=structuredClone(g)
for(const id of [4,6])assert.equal(D.purchase(g,id),false)
assert.deepEqual(g,before)
