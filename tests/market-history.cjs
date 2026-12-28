// node tests/market-history.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
const g=D.fresh(1)
Object.assign(g,{cash:1e6,principle:0,request:999,nextTalk:999,nextBill:999,nextEvent:999})
g.lines[0].lv=2
const history=g.markets.map(()=>[])
for(let week=1;week<=70;week++){
 while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
 if(week===10){
  g.queue.push({kind:'ask',id:5})
  assert.equal(D.tick(g),false)
  const before=g.markets[0].share
  assert.ok(D.choose(g,0))
  assert.equal(g.markets[0].share,D.round(before+3))
 }
 for(const [i,output] of D.economic(g).outputs.entries()){
  const shares=output.board.map((row,id)=>{
   assert.equal(row.firm,id)
   return row.share
  })
  assert.equal(D.round(D.sum(shares)),100)
  history[i].push([week,...shares])
 }
 D.operations(g)
 assert.ok(D.tick(g))
 assert.deepEqual(g.markets.map(m=>m.shareHistory),history)
}
assert.deepEqual(reload(g).markets,g.markets)
const old=structuredClone(g)
for(const m of old.markets)delete m.shareHistory
const migrated=reload(old)
for(const [i,m] of migrated.markets.entries())assert.deepEqual(m.shareHistory,[history[i].at(-1)])
assert.deepEqual(reload(migrated).markets,migrated.markets)
for(const m of old.markets)delete m.flow
const older=reload(old)
assert.ok(older.markets.every(m=>!m.shareHistory?.length))
assert.ok(D.tick(older))
assert.ok(older.markets.every(m=>m.shareHistory.length===1&&m.shareHistory[0][0]===71))
console.log('Weekly shares, decisions, previews, reload and legacy migration passed')
