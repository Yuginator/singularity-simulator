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
 [0, 53, "9d33b3acaaa8168f460c44b334fcafe82531c320247e3b441de534ec53b4e680"],
 [1, 70, "468e46b0ad1f54fccf0685350c3e7be763f258c842aae287a453e079dba4e993"],
 [2, 120, "02b1eb93a1cc01e8df9f4423cd3ee33bac1428d9c804fbd1a9c0d8bbc3797e73"],
 [8, 153, "7494691854e34a20636cfc73aa2b8290c2fa987c47dff8f28222da99f0470465"],
 [10, 197, "8a7f3358993e58527bbb17486b95f605c7cac96aab17f8a42be43e8ae7f9417a"]
])
