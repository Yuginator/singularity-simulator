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
 [0, 53, "f05832f37de90b2d04b3bfdc790effcded2b6de98c809d5b6d8c043555886948"],
 [1, 70, "5072f2b5ea7da3cae7893dc2ba1a5462ce226a122b9b222046d93e5ac95aca4e"],
 [2, 120, "688d86d40ae90c8320bc3bc158617bb09d09d353efe04bede4a505ebe4280361"],
 [8, 153, "7e321cfb60b21189a6fea2163a5c39a7245d649664a855b5a237ce3b0bf39365"],
 [10, 197, "723ab2bb0161aa63fdae4e084b6d02e2e16331b06f4920a906fa518adba7d9ec"]
])
