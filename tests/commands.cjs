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
assert.ok(D.auditQuote(g).reason)
assert.equal(D.purchase(g, 6), false)
Object.assign(g, {stage: 1, control: 95})
const before = g.cash
const q = D.auditQuote(g)
assert.ok(!q.reason)
assert.ok(D.purchase(g, 6))
assert.equal(g.control, q.control)
assert.equal(g.skills[D.SKILL.ALIGNMENT], q.alignment)
assert.equal(g.cash, D.round(before - q.price))
assert.equal(g.audit, g.week + q.cooldown)
assert.ok(D.auditQuote(g).reason)
assert.equal(D.purchase(g, 6), false)
