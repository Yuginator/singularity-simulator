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
 [0, 53, "9928fa9d7092f2a8fe23e13d447910b16e02b8e8807bdcaf0a3391bc8b9c7a76"],
 [1, 70, "c418c2b07d1ea2f636f4c71d2be69b83dc43fe3e271089ba2c6d613145fb1048"],
 [2, 120, "3d4749074da48cbd10d2a2c591de3e763d266a62f3a150dbb84bc2f48ed79d87"],
 [8, 153, "d0a15ead37754793c39cf267b0d5ec84c988651b9bf1efe93c04de7894d1f370"],
 [10, 197, "c51db69cc1caac8e194d8c44cdf2bd85833cb781d817a66bfc6f0af3b2b674e3"]
])
