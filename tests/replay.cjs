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
 [0, 53, "aecf0b70320a4964a34a4cfdbab82445d7320b04bfdb7c774c920b0b0f61bf2a"],
 [1, 70, "a994d07f487f17e5e41412059db0538342aea849f88e3923d3c9e25b951518bf"],
 [2, 120, "95e78c644d1c4d364decdab7df72b5e298ad494a88632e8d7be7154fe86488fa"],
 [8, 153, "de239f617ee351ffface0734409c95d2ace569699fa5f184a92aa49a57843346"],
 [10, 197, "77a25179e40e5eb86d7c9ee9bfcff8bb997819e627034ccc62fd6d9f905f7a3f"]
])
