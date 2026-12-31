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
 [1, 70, "3e6e4eed7a072884fa89323cfb46b9b3c918a93b578c515bfc1a6c911d2b4d91"],
 [2, 120, "12ef18bd5914c064afe7306de8e1b94d44dce06ae71afdd764b9d966bfcf8181"],
 [8, 153, "f9d3a1890caa78de7989cac17e2d4ccac45144a8614c6a213a633997b4d36e81"],
 [10, 197, "a6ab853fe2a72afab936b4c6a9e696ac1beceea9ff4165dbcc91af792967aeb2"]
])
