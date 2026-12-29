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
 [0, 53, "2963cd8b4d7f24be234743468a0d42b27094b52ba4b41f9161fed639cf93a839"],
 [1, 70, "356e06a949ab0b6fc8ab1a4945c7f8b9b5bfca7c520f1cd643d4e53b18b5ca42"],
 [2, 120, "005fcbaae79b4f55155400bb209db72c2f9b49ec12cfe4753d2412b8ac38caec"],
 [8, 153, "cd5b018c6694704e9004dc116e5ff63bc09174ac847a4720c4a1845b29b9c18a"],
 [10, 197, "89ecfa105135dd6250f4e0d143628524abb2af0ec297b8c4d6beb2f4f2d108a9"]
])
