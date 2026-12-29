// Full-state regression fingerprints with launch histories and opt-in publishing.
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
 [0, 53, "950ad9e423b631f2f45ececb9a39e12c44ed1043d63207702760caeccbc3e396"],
 [1, 70, "e486bf78bffaa70ca005e0039fab6bd94efd37c873a7e02d08d74d66dbc656f7"],
 [2, 120, "8042a1680ff1d07a8e6af9f7e87fbcb830f0a4e01ffd2790f540227fd46bc8e4"],
 [8, 153, "e5fc7c1799ba1537bc61c68faf2c1a8a5e1af077ce3cd20f893284247d10d1c7"],
 [10, 197, "61f3378ad329fc84b68506546a1f182310d88307d7126baab2710acf25a09855"]
])
