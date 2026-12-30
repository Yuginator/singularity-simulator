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
 [0, 53, "aefd6f09aafe462effa97f2178b8b86b08306dd5e32882dcd405c8b21a7e5184"],
 [1, 70, "5db0ea842a450cb7e9fd2887d3ae35abcc9b850168a847a2d5238f2a098bea5f"],
 [2, 120, "587a3264322247d4c02550e94f5b17936f6218eb64591dd6ccf23ecaef8c1c0d"],
 [8, 153, "e353a62263703d28bf3dda42eda5d8e7755fc288b9fcfc8f45af3fb75bc5f1be"],
 [10, 197, "063ca09a612fc848313fb6801be4371879a30ac62e053e6fc071018d8989bb9a"]
])
