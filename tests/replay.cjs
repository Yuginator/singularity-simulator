// Full-state regression fingerprints including personal goals and launch histories.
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
 [1, 70, "a52c402c0da49a91ca5cb66dacb9fb30b8b753f87dbe82ae1542eaed7f0f5a43"],
 [2, 120, "e0288dba19b6a20c5e8e98f47b8af5b23c9f4ac1db460772e553a749bc48d426"],
 [8, 153, "69cb6d047c9406d98f11256b348ef0ffc38d8e6c4f3e79108d9a53086d6a6aa0"],
 [10, 197, "1de0a8a291e781dec2e420c9f98c688ecf076fe35a884c73b73238b60e386ab9"]
])
