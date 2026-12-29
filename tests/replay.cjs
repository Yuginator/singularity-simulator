// Full-state regression fingerprints including rival actions, attitudes and product pricing.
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
 }else D.setPlan(g,[3,4,5,6],100,10,0)
 const hash=createHash('sha256')
 for(let i=0;i<52&&!g.end;i++){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  if(i%10===0)D.campaign(g,0,0)
  if(i%7===0)g=D.restore(JSON.parse(JSON.stringify(g)))
  assert.ok(D.tick(g))
  hash.update(JSON.stringify(g))
 }
 return [id,g.week,hash.digest('hex')]
}
const actual=[0,1,2,8,10].map(replay)
assert.deepEqual(actual,[
 [0, 53, "78c3ac1e8a83bf407ec3c0638bf35b69967aecfdd87a68fc40445075411eb9ef"],
 [1, 70, "5a4351ead16750575ff701de7dadf6d44fe652b057f534e65c9558fcae56b085"],
 [2, 120, "8acd6f7437d46db51e73be29bb4fe6e2c3692aecbaf589860867ece17960c01a"],
 [8, 153, "a9282d1c277f078b0644b456f719aa421ee54f7e97f01d26dabae80e5c9743b6"],
 [10, 197, "02ba3ba10142e924575f151e6a0cf3cf9d43855fb6dc3352ff8e5af6a54d1e2e"]
])
