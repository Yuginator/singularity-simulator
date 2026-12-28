// Full-state regression fingerprints recorded before extraction at 771ba14.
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
 [0, 53, "a5f411df0369dd5286f58661508936250cb2c40324350f81d8a6291a33431070"],
 [1, 70, "a6035b99557b372498e87df59ec1542696d77a507f9bf0f31abf76a55c8787eb"],
 [2, 120, "7e48cb0fb0fbceaab27e44d5686173a5a3be6ce99ef88bdfc324fecefa30cb86"],
 [8, 153, "cd8da00f6f7af21402b74721a3651b9e0cd86ac0e669a4bf5d9e6ebdf30b4386"],
 [10, 197, "b4f6ae5efa2a40931c1c9f99c9d6d0df92a17d4831faf10b413be338f0a40014"]
])
