const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const {ENTERTAINMENT:ent,INFORMATION:info,GOVERNMENT:gov,INDUSTRY:biz}=D.MARKET
const {CHAT,VIDEO,VR,CINEMA,DEFENSE,GOVERNMENT:enterprise}=D.PRODUCT
const lines=i=>D.products.flatMap((p,id)=>p[1]===i&&!D.nonCommercial(id)?[id]:[])
assert.deepEqual(lines(ent),[VR,VIDEO,CINEMA])
assert.deepEqual(lines(gov),[DEFENSE,D.PRODUCT.SECURITY,D.PRODUCT.RESCUE])
assert.ok(lines(biz).includes(enterprise))
const g=opening(D,28)
const before=D.operations(g)
assert.ok(D.pricing.change(g,VIDEO,0))
const after=D.operations(g)
assert.equal(after.f.load.service,1)
assert.equal(after.lines[D.productJob(CHAT)].income,before.lines[D.productJob(CHAT)].income)
assert.ok(after.f.outputs[ent].sales<before.f.outputs[ent].sales)
assert.equal(after.f.outputs[info].sales,before.f.outputs[info].sales)
for(const share of [50,50.1]){
 const m=g.markets[ent]
 m.share=share
 const out=D.economic(g).outputs[ent],row=out.board[0]
 const base=D.pricing.inference(row,ent,m.use*row.billable/10000*out.service,D.researchScore(g),g.skills[3])
 assert.ok(base>0)
 assert.equal(out.inference,base*(share>50?.85:1))
}
// Six-market saves should split a mixed portfolio only once, for both sides.
const old=opening(D,8)
delete old.schema // untagged release
old.markets.pop()
old.firstMarkets.pop()
const migrated=D.restore(JSON.parse(JSON.stringify(old)))
assert.equal(migrated.markets.length,7)
assert.ok(migrated.markets[info].share>0&&migrated.markets[info].share<old.markets[info].share)
assert.ok(migrated.markets[ent].share>0&&migrated.markets[ent].others[1]>0)
assert.ok(migrated.markets[gov].share>0&&migrated.markets[gov].share<old.markets[gov].share)
assert.ok(migrated.markets[biz].share>old.markets[biz].share)
for(const m of migrated.markets)assert.equal(Math.round(m.others.reduce((sum,x)=>sum+x,m.share)*10),1000)
assert.deepEqual(D.restore(JSON.parse(JSON.stringify(migrated))).markets,migrated.markets)
