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
 [0, 53, "ead151fa3a489bebcbb9a75b394dd15aead85007c7255fb4d1d510879ef12bc4"],
 [1, 70, "f56fb89314cb0d52ae09aa370c58aaf680ff69c6ec03393786df58d5e8cb0107"],
 [2, 120, "0ab1736edc260a97f0f8e62e522d3ad0190de538be1a3b2c14e4a1981340094e"],
 [8, 153, "0ae7d8e29528a0cd44e59a5660fd341ce196b5611b43573d3bdb91b70d91aad8"],
 [10, 197, "2ea63b97f9e5489af5eb4ec218c8849b3043df389fbb723699dd986ed0001242"]
])
