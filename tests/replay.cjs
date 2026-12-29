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
 [0, 53, "e7e2fb36fc436fe74f5627d05d2e002913238c40abf48400833dca32b4eb372d"],
 [1, 70, "270624eb83d50ea16616b061c11494c7a078d90f43db27bfc39cf85de62ac423"],
 [2, 120, "238fbe2bca3fc3e30b0afbeb9cba6d0042db2b19e9fa9eefbde7818b4f0c93e5"],
 [8, 153, "24cb7002f4fd926ef44afb64673b2c7761a32cadcb00b0d9423e713efe824fcc"],
 [10, 197, "c22dfb76b684af7093c4fc46eba9fd7701163464b8ca39edfdf77deed3d4bc9c"]
])
