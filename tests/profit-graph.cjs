// node tests/profit-graph.cjs
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const D=require('../site/genesis.js')
const g=D.fresh(99)
const graph=vm.runInNewContext(fs.readFileSync(require.resolve('../site/operations.js'),'utf8')+'\nprofitGraph',
 {g,D,cap:D.cap,label:s=>s,...require('../site/currency.js')})
assert.doesNotMatch(graph([]),/<svg/)
assert.doesNotMatch(graph([1]),/<polyline/)
for(const data of [[0,0],[7,7],[-3,-2],[-4,1,-2,0,2]]){
 const html=graph(data)
 assert.doesNotMatch(html,/NaN|Infinity/)
 assert.match(html,/<polyline/)
}
assert.match(graph([-5,7]),/stroke="url\(#profitSign\)"/)
const settled=[]
g.nextEvent=g.nextBill=g.nextTalk=g.request=999
for(let i=1;i<=17;i++){
 while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
 if(i===6)assert.ok(D.start(g,0,4,6))
 settled.push(D.economic(g).net)
 assert.ok(D.tick(g))
 assert.deepEqual(g.books.trend,settled.slice(-13))
}
const save=JSON.stringify(g)
const html=graph(D.restore(JSON.parse(save)).books.trend)
assert.match(html,/aria-valuemin="5" aria-valuemax="17"/)
assert.match(html,/近 13 周平均/)
assert.equal(JSON.stringify(g),save)
console.log('Settled weekly profit chart passed')
