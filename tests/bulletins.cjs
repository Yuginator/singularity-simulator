const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
{
 const g=D.fresh(91)
 Object.assign(g,{skills:[33,33,33,33,85],stage:1,week:18,people:25,cash:3000,cards:100,
  nextTalk:999,nextEvent:999,nextBill:999,request:999})
 D.discover(g,true)
 for(const i of [0,4,5,6]){
  assert.ok(D.start(g,i,3,6))
  D.all(g)[i].p=.999
 }
 g.lines[1].stop=true
 assert.ok(D.tick(g))
 assert.deepEqual(g.bulletins,[
  {week:18,i:6,level:1},{week:18,i:5,level:1},
  {week:18,i:0,before:33,after:g.skills[0]}
 ])
 assert.ok(g.skills[0]>33&&g.labs[4].run)
 assert.ok(g.lines[0].run&&!g.lines[1].run)
 const saved=D.restore(JSON.parse(JSON.stringify(g)))
 assert.ok(D.tick(saved))
 assert.deepEqual(saved.bulletins,g.bulletins)
 saved.lines[0].p=.999
 assert.ok(D.tick(saved))
 assert.deepEqual(saved.bulletins[0],{week:20,i:5,level:2})
 assert.equal(saved.bulletins.length,4)
}
{
 const g=D.fresh(1650)
 assert.ok(D.start(g,0,3,6))
 g.labs[0].p=.999
 assert.ok(D.tick(g))
 assert.deepEqual(g.bulletins,[{week:1,i:0,failed:true,retry:false}])
}
console.log('Simultaneous results, retry state, automatic continuation and saves passed')
