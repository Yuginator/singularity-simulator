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
 [0, 53, "79080e4341f3aefde42074422c9c935bdf22ce6e4745521eb2d202131d72f5f0"],
 [1, 70, "b991b389463b09a956600a6b390a6c2537edbbdc817af81c05b39a87b0e931cb"],
 [2, 120, "f640623c76e516e5fae8b4f048035f8485d002ebf7338e81846f3347cc14b621"],
 [8, 153, "9c75be22b2b165e18e04af702adb595710b8f09011ebf93456d4274d2e43efa9"],
 [10, 197, "d252c4add335e4be399b170e9ae7800f2ba4fd7228c8e0321771348c9ed72b69"]
])
