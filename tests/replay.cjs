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
 [1, 70, "b36e609695878953f1d02fd429380f0760fd12b78ebddb63155b5e093bdc0312"],
 [2, 120, "647daf3006e66b1a08fb862c8f89a281d7ab160f9f2453b0a94e7393b15d6890"],
 [8, 153, "08dfd5f72780d9a8c919a22b90335df30b2dd0822adffa8df8545afca2819c77"],
 [10, 197, "02d6f975b54c3906f6627d0ba830059d9eec71fc6ffb67c8e4209158b425849d"]
])
