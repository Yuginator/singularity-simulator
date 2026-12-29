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
 [0, 53, "7d8ae1004a2076542386e0a0410ce18fb6a443171fc663c414d6c7d7531bad05"],
 [1, 70, "40d7c30fcf8a8290c732818cfb03fe87cd3d55a8ad425bc7e2c47868b8aef998"],
 [2, 120, "f413c7a7723ac1d4f6a2efa1b870131438e53326b490fab8aaa917d4bdc7e75a"],
 [8, 153, "cbe7ecb4f58558256cb0bfd70218e00eae7b0ea167a7c66fd1ca7aa9b4f39aa6"],
 [10, 197, "827d65245d7046001ad20951c1644adc9c7d7cb3e8893913ca37aabbe09f0e72"]
])
