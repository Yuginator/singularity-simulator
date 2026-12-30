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
 [0, 53, "d910f7a3bb97ed4d8ea1a923b02646afbf46801eb04d23bf93197dfe12f617ed"],
 [1, 70, "aca949a411521daf7b03e85fa406bd3bcb3791a2c9d00dddb684280e02e3bf1d"],
 [2, 120, "c8d29062d6856c95d650a298cfb2d3dc2d30a714a27218dd55b90c56168183be"],
 [8, 153, "925fe831ef06b8a58eb6ab1b708112611ca490d59b009ac00efdade4e157a702"],
 [10, 197, "6a9ed72809e719015c148355c7443d73537a217cb7a13c25c9567ee6e5f8f538"]
])
