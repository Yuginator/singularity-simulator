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
 [0, 53, "e24dc08b2610a365ad56f4bd4dd0e37b5c53e1668003bef98f8d31dc1cfc3f69"],
 [1, 70, "80d9b1d4d428d2f98ce5c841a8bb79d78aa403aea6fb3018759300045a2ac872"],
 [2, 120, "b8b31c7d00815f349f2554bd90afaf6e2a315d6d63dd4b15d71b7ac1fda360c5"],
 [8, 153, "63eac78a12d4810aaad87c2e7d21503660538e60ca16332cdb794c59bb1918fa"],
 [10, 197, "10e6cb1eca7a7bd072cae3363ad3a0f581144e4c64705c7136ee3b390cc5e8fb"]
])
