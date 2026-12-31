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
 [0, 53, "43dea2e5b338fd75d6374a2c57c9ef7998334f3feb66223b67bd2178549a1ec3"],
 [1, 70, "b1aec337e9165f90fd584c7dad3ecd67141145d1b3327713b09bfef4ba5ee414"],
 [2, 120, "505f2fd05c818d83e3ecc3ff955f5fdb0d8991be7f5e7ed8148ff826330574ca"],
 [8, 153, "25027c83afc508322daa5469339498784da3ce3f73a7a0607ca6618fb85656ce"],
 [10, 197, "21ff407e419f9dc13af0b45124565d55cca172da2f34ba92fcb7bb26dd610372"]
])
