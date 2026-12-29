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
 [0, 53, "37ed78cd61fe00cc52dec3b8932785ec12372613993f87e736d74bcedfa34fbe"],
 [1, 70, "37890b6832f05a8bee1f03f1388fea815b16597ac38a28c5ad6ca6ef925a22e4"],
 [2, 120, "7056a02abd73665e38512614efafdd55f6fa9f9980f8f0e004fd0134baf0bade"],
 [8, 153, "20bb48a523590ea4b3f6ce3d0548ae107f7112ed8b426d917eab52ae57d2306d"],
 [10, 197, "550614fa6c233ead5969705d4554b3754a33f6019fc58ce11ef8224799e66e74"]
])
