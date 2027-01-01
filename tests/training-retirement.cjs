// node tests/training-retirement.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')

// A funded legacy experiment keeps its progress. A previously gated renewal
// starts on the next weekly tick, paying its normal opening fee exactly once.
{
 const g=D.fresh(171)
 assert.ok(!('data' in g))
 assert.ok(D.start(g,0,3,5))
 g.labs[0].p=.4
 g.skills[0]=22
 Object.assign(g.lines[0],{lv:1,wait:true})
 const legacy={...structuredClone(g),data:0}
 const loaded=D.restore(legacy)
 assert.ok(!('data' in loaded))
 assert.equal(loaded.cash,g.cash)
 assert.deepEqual(loaded.labs,g.labs)
 assert.equal(D.block(loaded,5),'')
 assert.ok(D.tick(loaded)&&loaded.lines[0].run)
 assert.equal(loaded.books.lines[5].opening,6)
 assert.ok(D.tick(loaded))
 assert.equal(loaded.books.lines[5].opening,6)
 const before=structuredClone(loaded)
 assert.equal(D.purchase(loaded,1),false)
 assert.deepEqual(loaded,before)
}
{
 const g=D.fresh(12)
 const old=D.speed(g,0)
 Object.assign(g.markets[0],{use:50,share:40})
 assert.equal(D.fieldBonus(g,0),0)
 g.lines[0].lv=3
 assert.equal(D.fieldBonus(g,0),7)
 assert.ok(D.speed(g,0)>old)
 g.markets[0].share=60
 assert.equal(D.fieldBonus(g,0),8)
 assert.equal(D.fieldBonus(g,4),20)
 g.lines[4].lv=4
 Object.assign(g.markets[4],{share:100,use:100})
 assert.equal(D.fieldBonus(g,1),15)
 g.lines[4].lv=6;g.lines[4].settlers=1900
 assert.equal(D.fieldBonus(g,3),10)
 const k=g.pool[0]
 g.partners[k][3]=[]
 assert.ok(D.assign(g,0,k))
 const role=D.role(g,0)
 g.partners[k][3]=['开源支持者']
 assert.equal(D.role(g,0)[0],role[0]+.05)
}
{
 const g=D.fresh(41)
 g.queue.push({kind:'event',id:0},{kind:'event',id:2},{kind:'ask',id:3})
 assert.ok(D.choose(g,1))
 assert.equal(g.skills[1],17)
 assert.ok(D.choose(g,0))
 assert.equal(g.skills[0],20)
 const before=g.cash
 assert.ok(D.choose(g,0))
 assert.equal(g.cash,before-6)
 assert.ok(!('data' in g))
}
console.log('No training inventory, legacy renewal, research feedback and events passed')
