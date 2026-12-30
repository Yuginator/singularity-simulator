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
 [0, 53, "cec260757586582f7852149dbc0f4eb6349bf17c885285fe9c7e7fda387700e4"],
 [1, 70, "ab7244066a240b7961287d833d7da91b31c25d64dd514f1525c1c7f65b48ae07"],
 [2, 120, "dc8c071f3fe59b13dba8e7b16d13cc06d6b3030bf96c4b834a52fd87903985c8"],
 [8, 153, "2c13dc971d1c9128ddc41a5583fac8109be67ba42f19e45c4a3632918eeac3d4"],
 [10, 197, "06e00bee81d88b453835b4c7cb4dd205dd46189a7ed581892dd5f85138314a5a"]
])
