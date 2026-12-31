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
 [0, 53, "3e53d54605cc5c4987529d6a5ef44c5605cb76281d8f49b9a21b5e31eb7f0809"],
 [1, 70, "c8480c1d635af374df7cbeca0a3ed2f26dbedaf686703841b453720cc2f1e431"],
 [2, 120, "58d3d3a95107efbc6a5293a5f4d9bdf1ea2799b180fcf855cf07caf679918156"],
 [8, 153, "a7b14bd9a37b74ecb0173841fe7cb19290f1bc9d7edb9fa5fed4c22265b92390"],
 [10, 197, "2a28b220f7fd7a1454b0d9a177435cc8ee924995771657692c38541a90f98cc1"]
])
