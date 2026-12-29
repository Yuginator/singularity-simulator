// Full-state regression fingerprints including rival scale, attitudes and product pricing.
// No wall clock, browser, or external fixtures. Replay all five companies on save/reload.
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const D=require('../site/genesis.js')
const {createCheckpoint:create}=require('../site/checkpoints.js')
function replay(id){
 let g=id?create(D,id):D.founding(319)
 if(!id){
  assert.ok(D.choose(g,0))
  D.assign(g,5,g.team[0])
  D.start(g,5,2,3)
  D.start(g,0,3,6)
 }else D.setPlan(g,[2,3],100,10,0)
 const hash=createHash('sha256')
 for(let i=0;i<52&&!g.end;i++){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  if(i%7===0)g=D.restore(JSON.parse(JSON.stringify(g)))
  assert.ok(D.tick(g))
  hash.update(JSON.stringify(g))
 }
 return [id,g.week,hash.digest('hex')]
}
const actual=[0,1,2,8,10].map(replay)
assert.deepEqual(actual,[
 [0, 53, "fd48cb97a300b0b637a08719b26cc8b82810983c6b57cfd424890d5ac370e56c"],
 [1, 70, "a5fd9cb9dd04b35693d3eff943fa65f2d26d08d0168b648777f2d676968a69cd"],
 [2, 120, "264182cc10fd31c075f682ad85ff01e3567d93e5cc8ada70b92a8664d8565b40"],
 [8, 153, "0e1c8e9742411209a778971592ed2cdf0bf0bc779f083b6f34a73c344dfe1620"],
 [10, 197, "c52346899a5b931f0af12a5204a961bdd758feb439f3bd3f5837ade5462ef6a8"]
])
