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
 [0, 53, "3e0e2732df55865feb97f23fbe49dae7fb8ee03c6085f4fdfee8d1f6b4a9db33"],
 [1, 70, "aa2a9cc8e4741af9c1713c614f6cbe3a5d7dd6e92fb0b0a53e5ac78cddd898c9"],
 [2, 120, "43260151fcb8dca6a0c74cdee0330d891cb058244886908723ea1bccd2ce0a83"],
 [8, 153, "4ac142526a9db4c7fcf02f105bb4f4870e22f21b23543a642a7c2ab3ad918ad3"],
 [10, 197, "32a47fd036cb828ca80326ce9b2ba8bef9775122c9630d8020f95b737aa241f9"]
])
