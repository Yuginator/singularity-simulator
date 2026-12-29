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
 [0, 53, "25bcb494881d1b22873ef04d54645b02f6e9587c2d4ab1f798d44d9fc682e815"],
 [1, 70, "37a84448dcadb4431487622d418cca4f626fb514a4e6fed2a7d5909884bbdb9d"],
 [2, 120, "fcb71b67ebf692db1fd603a5ef90d9c4cfc04af805301279204c2f5f01d60b75"],
 [8, 153, "3476ae3f40dace857cd4c80e6d531ef9335e9eabf193d36e89c43d46615cdffd"],
 [10, 197, "b7cee7834db9270ab8ba6b22369d00fe02008974112850371ba9da5f96c1f623"]
])
