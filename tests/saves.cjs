const assert = require('node:assert/strict')
const D = require('../site/genesis.js')
const create = require('../site/core/saves.js')
const data = new Map()
let full = false
const store = {
  getItem: k => data.get(k) ?? null,
  setItem(k, v) {
    if (full) throw Error('Storage full')
    data.set(k, v)
  }
}
const slot = () => create('main', D.restore, () => store)
const game = D.fresh(42)
const main = slot()
assert.equal(main.load().game, null)
assert.ok(main.save(game))
const original = data.get('main')
assert.ok(D.tick(game))
assert.ok(main.save(game))
assert.ok(main.save(game))
assert.equal(data.get('main.backup'), original)
assert.equal(slot().load().game.week, 2)
full = true
assert.ok(D.tick(game))
assert.equal(main.save(game), false)
assert.equal(slot().load().game.week, 2)
full = false
const other = slot()
other.load()
assert.ok(main.save(game))
assert.equal(other.save(D.fresh()), false)
assert.equal(slot().load().game.week, 3)
const truncated = {...D.fresh(42), lines: []}
for (const raw of [JSON.stringify(truncated), '{"version":2,', '{"version":99,"week":105}', '{"version":2}', 'null']) {
  data.set('main', raw)
  const s = slot()
  const {problem, fallback} = s.load()
  assert.equal(problem, 'invalid')
  assert.equal(fallback.week, 2)
  assert.equal(s.save(D.founding()), false)
  assert.equal(data.get('main'), raw)
  full = true
  assert.equal(s.recover(fallback), false)
  assert.equal(data.get('main'), raw)
  full = false
  assert.ok(s.recover(fallback))
  assert.equal(data.get('main.unreadable'), raw)
  assert.equal(slot().load().game.week, 2)
}
data.delete('main.backup')
data.set('main','bad')
const broken = slot()
assert.equal(broken.load().fallback, null)
assert.ok(broken.recover(D.founding()))
assert.equal(data.get('main.unreadable'), 'bad')
const blocked = create('main',D.restore,()=>{throw Error('denied')})
assert.equal(blocked.load().problem,'unavailable')
assert.equal(blocked.save(game),false)
