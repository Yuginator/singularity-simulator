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
 [0, 53, "33854243ff2b5eb89b6b6ecc9a79d67cab5202f8a5e3b23f01fa038c74414aca"],
 [1, 70, "a199ff8b3a2559f90d2d70ac9e099bb58eeddf443204a416d2fb18ab3ec18ce2"],
 [2, 120, "e4a676e701eee3688040378f1b90f3d1545893237fa1cc72b7b81fa10a04032a"],
 [8, 153, "2adfb48660091eb6077b225dc305e9575ee22657ddec208640202886de9da9d6"],
 [10, 197, "52c1e44f97375a3c022711385e28e4e6191bbd77acd80aee40efe35ea66cf49f"]
])
